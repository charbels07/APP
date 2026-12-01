/**
 * The list of activity boards, or of sequences, before one is opened (owner's request,
 * 1 December 2026): folders and names only; a touch on a folder shows what it holds, a touch on a
 * board or a sequence opens it. In caregiver mode: new folder, rename, delete (what it held stays),
 * and "Put in a folder" on each item. Pure part: src/lib/boardFolders.ts.
 */
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
    if (made) onFolder(made);
  };
  const movingItem = moving ? byId.get(moving) : undefined;

  return (
    <View style={{ flex: 1, gap: 8 }}>
      <View style={[styles.top, rtl && { flexDirection: 'row-reverse' }]}>
        {open ? (
          <>
            <Pressable onPress={() => onFolder(null)} style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]} accessibilityRole="button" accessibilityLabel={t.back}>
              <Icon name="chevronLeft" size={26} />
              <Text style={styles.backText}>{t.back}</Text>
            </Pressable>
            <Icon name="grid" size={24} color={C.textMuted} />
            <Text style={styles.title} numberOfLines={1}>
              {open.folder.name}
            </Text>
          </>
        ) : (
          <View style={{ flex: 1 }} />
        )}
        <View style={styles.actions}>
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
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.tiles}>
        {!open &&
          folders.map(({ folder: fo, items: inside }) => (
            <Pressable
              key={fo.id}
              onPress={() => onFolder(fo.id)}
              style={({ pressed }) => [styles.tile, styles.folderTile, pressed && { opacity: 0.7 }]}
              accessibilityRole="button"
              accessibilityLabel={`${f.folder} : ${fo.name}`}
            >
              <View style={styles.folderTab} />
              <Icon name="grid" size={44} color={C.accent} />
              <Text style={styles.tileText} numberOfLines={2}>
                {fo.name}
              </Text>
              <Text style={styles.count}>{inside.length}</Text>
            </Pressable>
          ))}
        {shown.map((item) => (
          <View key={item.id} style={styles.tileWrap}>
            <Pressable onPress={() => onOpen(item.id)} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.7 }]} accessibilityRole="button" accessibilityLabel={item.title}>
              <SymbolView symbol={item.symbol} size={64} />
              <Text style={styles.tileText} numberOfLines={2}>
                {item.title}
              </Text>
            </Pressable>
            {editMode && folders.length > 0 && <Btn small icon="grid" label={f.putIn} onPress={() => setMoving(item.id)} />}
          </View>
        ))}
        {!shown.length && (open || !folders.length) && <Text style={styles.empty}>{open ? f.emptyFolder : empty}</Text>}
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
  folderTab: { position: 'absolute', top: -2, left: 14, width: 52, height: 8, borderTopLeftRadius: 6, borderTopRightRadius: 6, backgroundColor: C.accent },
  tileText: { fontSize: 17, fontWeight: '800', color: C.text, textAlign: 'center' },
  count: { position: 'absolute', top: 8, right: 10, fontSize: 13, fontWeight: '800', color: C.accent },
  empty: { fontSize: 17, color: C.textMuted, padding: 16 },
});
