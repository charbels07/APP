/**
 * The list of activity boards, or of sequences, before one is opened (owner's request,
 * 1 December 2026): folders and names only; a touch on a folder shows what it holds, a touch on a
 * board or a sequence opens it. In caregiver mode: new folder, rename, delete (what it held stays),
 * a picture for the folder, and two ways to put an item away: hold it and slide it onto a folder,
 * or "Put in a folder" under it (the way without sliding). Pure part: src/lib/boardFolders.ts.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { folderStrings } from '../i18n/folders';
import { addFolder, arrange, folderOf, putInFolder, removeFolder, renameFolder, type FolderKind } from '../lib/boardFolders';
import type { SymbolRef } from '../model/types';
import { useApp } from '../state/AppState';
import { Btn, Field, useNavRtl } from './common';
import { Icon } from './Icon';
import { SymbolView } from './SymbolView';
import { C, radius } from './theme';

export interface FolderItem {
  id: string;
  title: string;
  symbol: SymbolRef;
}

export function FolderList({
  kind,
  items,
  onOpen,
  folder,
  onFolder,
  actions,
  empty,
}: {
  kind: FolderKind;
  items: FolderItem[];
  onOpen: (id: string) => void;
  /** The folder whose content is shown (null: the first page, folders and what is in none). */
  folder: string | null;
  onFolder: (id: string | null) => void;
  /** Buttons at the end of the top row ("New board", "New sequence"). */
  actions?: React.ReactNode;
  /** Said when there is nothing at all. */
  empty: string;
}) {
  const app = useApp();
  const { profile, t, editMode } = app;
  const f = folderStrings(profile.settings.uiLang);
  const rtl = useNavRtl();
  const { folders, loose } = arrange(profile.settings, kind, items.map((x) => x.id));
  const open = folder ? folders.find((x) => x.folder.id === folder) : undefined;
  const byId = new Map(items.map((x) => [x.id, x]));
  const shown = (open ? open.items : loose).map((id) => byId.get(id)!).filter(Boolean);
  // Caregiver mode: the name of a new folder or of the one being renamed; the item being put away.
  const [naming, setNaming] = useState<{ id?: string; name: string } | null>(null);
  const [moving, setMoving] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const saveName = () => {
    if (!naming?.name.trim()) return;
    let made: string | null = null;
    app.update((d) => {
      if (naming.id) renameFolder(d.settings, naming.id, naming.name);
      else made = addFolder(d.settings, kind, naming.name);
    });
    setNaming(null);
    if (made) {
      onFolder(made);
      // A new folder: its picture is offered at once (closing the window keeps the folder without one).
      app.setOverlay({ kind: 'folderPicture', id: made });
    }
  };
  const movingItem = moving ? byId.get(moving) : undefined;

  // ── Caregiver mode: hold a card, then slide it onto a folder ──
  const places = useRef(new Map<string, { x: number; y: number; w: number; h: number }>()).current;
  const [drag, setDrag] = useState<{ id: string; over: string | null } | null>(null);
  const dragRef = useRef<{ id: string; over: string | null; moving: boolean } | null>(null);
  const dragXY = useRef(new Animated.ValueXY()).current;
  const area = useRef<React.ComponentRef<typeof View>>(null);
  const endDrag = useCallback(
    (drop: boolean) => {
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      dragXY.setValue({ x: 0, y: 0 });
      if (d && drop && d.moving && d.over) {
        const { id, over } = d;
        app.update((p) => putInFolder(p.settings, kind, id, over));
      }
    },
    [app, dragXY, kind],
  );
  const pan = useMemo(
    () =>
      PanResponder.create({
        // Takes the touch from the card only once a long press armed the slide.
        onMoveShouldSetPanResponderCapture: () => {
          if (!dragRef.current) return false;
          dragRef.current.moving = true;
          return true;
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderMove: (_e, g) => {
          const d = dragRef.current;
          const from = d && places.get(`i:${d.id}`);
          if (!d || !from) return;
          dragXY.setValue({ x: g.dx, y: g.dy });
          const cx = from.x + from.w / 2 + g.dx;
          const cy = from.y + from.h / 2 + g.dy;
          let over: string | null = null;
          for (const [key, r] of places) if (key.startsWith('f:') && cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h) over = key.slice(2);
          if (over !== d.over) {
            d.over = over;
            setDrag({ id: d.id, over });
          }
        },
        onPanResponderRelease: () => endDrag(true),
        onPanResponderTerminate: () => endDrag(false),
      }),
    [dragXY, endDrag, places],
  );
  const hold = (id: string) => {
    if (!editMode || !folders.length || open) return;
    dragRef.current = { id, over: null, moving: false };
    dragXY.setValue({ x: 0, y: 0 });
    setDrag({ id, over: null });
  };
  // Released without sliding: nothing happens.
  const letGo = () => {
    if (dragRef.current && !dragRef.current.moving) endDrag(false);
  };
  // Browser: while a card is held the page must not scroll, nor open its own menu on a long press.
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = area.current as unknown as HTMLElement | null;
    if (!node?.addEventListener) return;
    const keepStill = (e: Event) => {
      if (dragRef.current) e.preventDefault();
    };
    const noMenu = (e: Event) => e.preventDefault();
    node.addEventListener('touchmove', keepStill, { passive: false });
    node.addEventListener('contextmenu', noMenu);
    node.style.setProperty('-webkit-touch-callout', 'none');
    node.style.setProperty('-webkit-user-select', 'none');
    node.style.setProperty('user-select', 'none');
    return () => {
      node.removeEventListener('touchmove', keepStill);
      node.removeEventListener('contextmenu', noMenu);
    };
  }, []);

  return (
    <View style={{ flex: 1, gap: 8 }}>
      <View style={[styles.top, rtl && { flexDirection: 'row-reverse' }]}>
        {open ? (
          <>
            <Pressable onPress={() => onFolder(null)} style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]} accessibilityRole="button" accessibilityLabel={t.back}>
              <Icon name="chevronLeft" size={26} />
              <Text style={styles.backText}>{t.back}</Text>
            </Pressable>
            {open.folder.image ? <SymbolView symbol={open.folder.image} size={34} /> : <Icon name="grid" size={24} color={C.textMuted} />}
            <Text style={styles.title} numberOfLines={1}>
              {open.folder.name}
            </Text>
          </>
        ) : (
          <View style={{ flex: 1 }} />
        )}
        <View style={styles.actions}>
          {editMode && open && <Btn small icon="image" label={f.picture} onPress={() => app.setOverlay({ kind: 'folderPicture', id: open.folder.id })} />}
          {editMode && open && <Btn small icon="pencil" label={f.rename} onPress={() => setNaming({ id: open.folder.id, name: open.folder.name })} />}
          {editMode && open && (
            <Btn
              small
              kind="danger"
              icon="trash"
              label={confirm ? '?' : undefined}
              accessibilityLabel={f.deleteFolder}
              onPress={() => {
                if (!confirm) {
                  setConfirm(true);
                  setTimeout(() => setConfirm(false), 4000);
                  return;
                }
                setConfirm(false);
                const id = open.folder.id;
                onFolder(null);
                app.update((d) => removeFolder(d.settings, id));
              }}
            />
          )}
          {editMode && !open && <Btn small icon="plus" label={f.newFolder} onPress={() => setNaming({ name: '' })} />}
          {actions}
        </View>
      </View>
      {confirm && <Text style={styles.note}>{f.deleteNote}</Text>}
      {editMode && naming && (
        <View style={styles.row}>
          <View style={{ flex: 1, minWidth: 180 }}>
            <Field label={f.folderName} value={naming.name} onChangeText={(name) => setNaming({ ...naming, name })} onSubmitEditing={saveName} autoFocus />
          </View>
          <Btn kind="primary" icon="check" label={naming.id ? t.save : f.create} disabled={!naming.name.trim()} onPress={saveName} />
          <Btn label={t.cancel} onPress={() => setNaming(null)} />
        </View>
      )}
      {editMode && movingItem && (
        <View style={styles.moveBox}>
          <Text style={styles.moveTitle}>{f.putInTitle(movingItem.title)}</Text>
          <View style={styles.row}>
            {[{ id: null as string | null, name: f.noFolder }, ...folders.map((x) => ({ id: x.folder.id as string | null, name: x.folder.name }))].map((choice) => (
              <Btn
                key={choice.id ?? 'none'}
                small
                kind={(folderOf(profile.settings, kind, movingItem.id)?.id ?? null) === choice.id ? 'primary' : 'secondary'}
                label={choice.name}
                onPress={() => {
                  const item = movingItem.id;
                  app.update((d) => putInFolder(d.settings, kind, item, choice.id));
                  setMoving(null);
                }}
              />
            ))}
            <Btn small kind="ghost" label={t.cancel} onPress={() => setMoving(null)} />
          </View>
        </View>
      )}
      {editMode && !open && folders.length > 0 && shown.length > 0 && <Text style={styles.note}>{f.dragHint}</Text>}
      <ScrollView style={{ flex: 1 }} scrollEnabled={!drag}>
       <View ref={area} style={styles.tiles} {...pan.panHandlers}>
        {!open &&
          folders.map(({ folder: fo, items: inside }) => (
            <Pressable
              key={fo.id}
              onPress={() => onFolder(fo.id)}
              onLayout={(e) => {
                const { x, y, width, height } = e.nativeEvent.layout;
                places.set(`f:${fo.id}`, { x, y, w: width, h: height });
              }}
              style={({ pressed }) => [styles.tile, styles.folderTile, drag?.over === fo.id && styles.folderOver, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
              accessibilityLabel={`${f.folder} : ${fo.name}`}
            >
              <View style={styles.folderTab} />
              {fo.image ? <SymbolView symbol={fo.image} size={64} /> : <Icon name="grid" size={44} color={C.accent} />}
              <Text style={styles.tileText} numberOfLines={2}>
                {fo.name}
              </Text>
              <Text style={styles.count}>{inside.length}</Text>
            </Pressable>
          ))}
        {shown.map((item) => (
          <Animated.View
            key={item.id}
            style={[styles.tileWrap, drag?.id === item.id && styles.held, drag?.id === item.id && { transform: [...dragXY.getTranslateTransform(), { scale: 1.05 }] }]}
            onLayout={(e) => {
              const { x, y, width, height } = e.nativeEvent.layout;
              places.set(`i:${item.id}`, { x, y, w: width, h: height });
            }}
          >
            <Pressable
              onPress={() => onOpen(item.id)}
              onLongPress={() => hold(item.id)}
              onPressOut={letGo}
              delayLongPress={350}
              style={({ pressed }) => [styles.tile, drag?.id === item.id && styles.tileHeld, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
              accessibilityLabel={item.title}
            >
              <SymbolView symbol={item.symbol} size={64} />
              <Text style={styles.tileText} numberOfLines={2}>
                {item.title}
              </Text>
            </Pressable>
            {editMode && folders.length > 0 && !drag && <Btn small icon="grid" label={f.putIn} onPress={() => setMoving(item.id)} />}
          </Animated.View>
        ))}
        {!shown.length && (open || !folders.length) && <Text style={styles.empty}>{open ? f.emptyFolder : empty}</Text>}
       </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  actions: { flexDirection: 'row', gap: 6, marginLeft: 'auto', flexWrap: 'wrap', justifyContent: 'flex-end' },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    height: 48,
    paddingLeft: 6,
    paddingRight: 14,
    borderRadius: radius.md,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.border,
  },
  backText: { fontSize: 17, fontWeight: '700', color: C.text },
  title: { fontSize: 20, fontWeight: '800', color: C.text, flexShrink: 1 },
  note: { fontSize: 13, color: C.textMuted },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' },
  moveBox: { gap: 8, padding: 10, borderRadius: radius.md, backgroundColor: C.editSoft },
  moveTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: 8 },
  tileWrap: { gap: 6, alignItems: 'stretch', width: 168 },
  tile: {
    width: 168,
    minHeight: 136,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 10,
    borderRadius: radius.lg,
    backgroundColor: C.surface,
    borderWidth: 2,
    borderColor: C.border,
  },
  folderTile: { borderColor: C.accent, backgroundColor: C.accentSoft },
  folderOver: { borderWidth: 5, borderColor: C.highlight },
  held: { zIndex: 10 },
  tileHeld: { borderColor: C.accent, borderStyle: 'dashed' },
  folderTab: { position: 'absolute', top: -2, left: 14, width: 52, height: 8, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: C.accent },
  tileText: { fontSize: 17, fontWeight: '800', color: C.text, textAlign: 'center' },
  count: { position: 'absolute', top: 8, right: 10, fontSize: 13, fontWeight: '800', color: C.accent },
  empty: { fontSize: 17, color: C.textMuted, padding: 16 },
});
