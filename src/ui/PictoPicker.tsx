import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { PICTO_LIBRARIES } from '../data/pictoLibraries';
import { daltArt, daltKey, daltSymbol, distinctFor, isDaltKey } from '../lib/dalt';
import { daltExact, daltSure, daltIndexNow, daltItem, searchDalt, shownArt, type DaltFilter, type DaltHit } from '../lib/daltSearch';
import { loadPictoLibrary, pictoImageUri, pictoKeyNow } from '../lib/pictoLibrary';
import { daltStrings } from '../i18n/dalt';
import { libraryOf, PICTO_AMBIGUOUS, PICTO_AR_AUTO, PICTO_FR_AUTO, searchPictosAndGuess, type PreparedIndex } from '../lib/pictoSearch';
import { boardToolsStrings } from '../i18n/boardTools';
import { reportProblem } from '../lib/product';
import { normalize } from '../lib/search';
import type { Lang } from '../model/types';
import { useApp, useAppMaybe } from '../state/AppState';
import { SymbolView } from './SymbolView';
import { Btn } from './common';
import { Icon } from './Icon';
import { SearchBox } from './SearchBox';
import { C, radius } from './theme';
import { checked, expanded } from './a11y';

/** Loads the offline library once; `null` while loading, `false` if unavailable. */
export function usePictoLibrary(): PreparedIndex | null | false {
  const [lib, setLib] = useState<PreparedIndex | null | false>(null);
  useEffect(() => {
    let alive = true;
    loadPictoLibrary()
      .then((l) => alive && setLib(l))
      .catch((e) => {
        reportProblem('picto', e);
        if (alive) setLib(false);
      });
    return () => {
      alive = false;
    };
  }, []);
  return lib;
}

export const PictoThumb = React.memo(function PictoThumb({
  id,
  size = 64,
  selected,
  onPress,
  caption,
  removable,
  wide,
  hold,
}: {
  id: number;
  size?: number;
  selected?: boolean;
  onPress?: () => void;
  caption?: string;
  removable?: boolean;
  /** Search results: room for the word and the library's name. */
  wide?: boolean;
  /** Makes the chip holdable (hold then slide to move it): see Reorderable. */
  hold?: { onLongPress: () => void; onPressOut: () => void; delayLongPress: number };
}) {
  const [uri, setUri] = useState<string>();
  // A Dālt drawing is shown with the child's character.
  const settings = useAppMaybe()?.profile.settings;
  const key = daltItem(id) ? pictoKeyNow(id) : undefined;
  useEffect(() => {
    let alive = true;
    if (daltItem(id)) return;
    pictoImageUri(id)
      .then((u) => alive && setUri(u))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [id]);
  return (
    <Pressable
      onPress={onPress}
      {...hold}
      accessibilityRole="button"
      accessibilityLabel={caption?.replace('\n', ', ')}
      style={({ pressed }) => [
        styles.thumb,
        { width: wide ? Math.max(size + 14, 104) : size + 14 },
        selected && styles.selected,
        pressed && { opacity: 0.6 },
      ]}
    >
      {isDaltKey(key) ? (
        <SymbolView symbol={daltSymbol(settings ?? {}, key)} size={size} />
      ) : uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} resizeMode="contain" />
      ) : (
        <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator accessibilityLabel={caption?.split('\n')[0] || '…'} color={C.textMuted} />
        </View>
      )}
      {caption ? (
        <Text style={styles.caption} numberOfLines={wide ? 3 : 2}>
          {caption.split('\n')[0]}
          {caption.includes('\n') ? <Text style={styles.source}>{`\n${caption.split('\n')[1]}`}</Text> : null}
        </Text>
      ) : null}
      {removable && (
        <View style={styles.remove}>
          <Icon name="x" size={14} color="#fff" strokeWidth={3} />
        </View>
      )}
      {selected && (
        <View style={styles.check}>
          <Icon name="check" size={14} color="#fff" strokeWidth={3} />
        </View>
      )}
    </Pressable>
  );
});

const LIBRARY_NAMES: Record<string, string> = Object.fromEntries(PICTO_LIBRARIES.map((l) => [l.id, l.name]));

/**
 * Search box + results: the Dālt pictograms first (the four languages at once, one result per
 * meaning, drawn with the child's character), then the other offline libraries, all or one of them. Each result shows the word found in the person's language and the library it comes from;
 * a small mark warns when that word was translated automatically.
 */
export function PictoSearch({
  initialQuery,
  query: controlledQuery,
  onPick,
  selectedId,
  max = 18,
  lang,
  showInput = true,
  onResults,
  onGuess,
}: {
  initialQuery?: string;
  /** When given, the search follows this text (e.g. the word being typed). */
  query?: string;
  onPick: (id: number) => void;
  selectedId?: number;
  max?: number;
  lang?: Lang;
  showInput?: boolean;
  onResults?: (ids: number[]) => void;
  /**
   * What was typed is not a word of the library: the spelling it probably meant, chosen by the
   * person ("Did you mean « trottinette »?"). Given when the text is typed elsewhere (`query`).
   */
  onGuess?: (spelling: string) => void;
}) {
  const app = useApp();
  const { t } = app;
  const lib = usePictoLibrary();
  const [own, setOwn] = useState(initialQuery ?? '');
  const query = controlledQuery ?? own;
  const [debounced, setDebounced] = useState(query);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(query), 250);
    return () => clearTimeout(id);
  }, [query]);
  const [ids, setIds] = useState<number[]>([]);
  const [hits, setHits] = useState<DaltHit[]>([]);
  const [filter, setFilter] = useState<DaltFilter>('all');
  // The word whose variants are open, and the other banks (closed while a Dālt picture fits).
  const [open, setOpen] = useState<string | null>(null);
  const [others, setOthers] = useState(false);
  /** A Dālt picture is this very word in the person's language. */
  const [sure, setSure] = useState(false);
  const [guess, setGuess] = useState<string | undefined>();
  const [only, setOnly] = useState<string | undefined>();
  const l = lang ?? app.profile.settings.uiLang;
  const { arabic } = app.profile.settings;
  useEffect(() => {
    setOpen(null);
    setOthers(false);
  }, [debounced]);
  useEffect(() => {
    if (lib === null) return;
    const dalt = daltIndexNow();
    const mine = lib && dalt ? searchDalt(dalt, debounced, l, arabic, filter, showInput ? 18 : 8) : [];
    const found = lib ? searchPictosAndGuess(lib, debounced, l, max * 2, only) : { ids: [] as number[] };
    const rest = found.ids.filter((id) => !daltItem(id)).slice(0, max);
    setHits(mine);
    setIds(rest);
    setGuess(daltExact(mine).length > 0 ? undefined : found.guess);
    // What is chosen by itself: the one Dālt word written like this. Two senses: the person chooses.
    // None: another bank's picture, never a Dālt neighbour.
    const own = dalt ? daltSure(dalt, mine, debounced, l) : [];
    setSure(own.length > 0);
    const first = lib && own.length ? lib.byKey.get(daltKey(shownArt(own[0], filter))) : undefined;
    onResults?.(own.length > 1 ? [] : first !== undefined ? [first, ...rest] : rest);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lib, debounced, l, max, only, filter, arabic]);
  const slot = l === 'fr' ? 4 : l === 'ar' ? 6 : 5;
  const captionOf = (id: number) => {
    const it = lib ? lib.byId.get(id) : undefined;
    if (!it) return undefined;
    // The word that matches what was typed (e.g. the family's own Arabic), else the first one.
    const q = normalize(debounced);
    const words = it[slot] as string[];
    const word = (q ? words.find((w) => normalize(w).includes(q)) : undefined) ?? words[0] ?? it[5][0];
    const auto = (it[8] ?? 0) & ((l === 'fr' ? PICTO_FR_AUTO : l === 'ar' ? PICTO_AR_AUTO : 0) | PICTO_AMBIGUOUS);
    return `${word}${auto ? ' *' : ''}\n${LIBRARY_NAMES[libraryOf(lib as PreparedIndex, id) ?? ''] ?? ''}`;
  };
  const anyAuto = !!lib && ids.some((id) => (lib.byId.get(id)?.[8] ?? 0) & ((l === 'fr' ? PICTO_FR_AUTO : l === 'ar' ? PICTO_AR_AUTO : 0) | PICTO_AMBIGUOUS));

  const ui = app.profile.settings.uiLang;
  const variantsOf = (h: DaltHit) => {
    const kept = new Set(distinctFor(app.profile.settings, h.variants.map((a) => a.id)));
    return h.variants.filter((a) => kept.has(a.id));
  };
  const x = daltStrings(ui);
  const exact = daltExact(hits).length;
  const fits = exact > 0;
  const several = exact > 1;
  const opened = hits.find((h) => h.id === open);
  // The other banks: shown at once when no Dālt picture fits (or when one of them is the one chosen).
  const showOthers = others || !sure || (selectedId !== undefined && !daltItem(selectedId) && ids.includes(selectedId));

  return (
    <View style={{ gap: 8 }}>
      {/* The same ways in as the home search: type the word, or say it. */}
      {showInput && <SearchBox value={own} onChange={setOwn} placeholder={t.pictoLibrary} lang={l} />}
      {lib === null && <Text style={styles.note}>{t.pictoLoading}</Text>}
      {lib === false && <Text style={styles.note}>{t.pictoOffline}</Text>}
      {guess && (showInput || onGuess) ? (
        <View style={styles.guess}>
          <Text style={styles.guessText}>{boardToolsStrings(app.profile.settings.uiLang).didYouMean}</Text>
          <Btn
            small
            kind="primary"
            label={app.profile.settings.uiLang === 'fr' ? `« ${guess} » ?` : app.profile.settings.uiLang === 'ar' ? `«${guess}»؟` : `“${guess}”?`}
            onPress={() => {
              if (controlledQuery === undefined) setOwn(guess);
              onGuess?.(guess);
            }}
          />
        </View>
      ) : null}
      {lib && !!debounced.trim() && (
        <>
          <Text style={styles.bank}>{x.bank}</Text>
          {showInput && (
            <View style={styles.libs} accessibilityRole="radiogroup">
              {(['all', 'neutral', 'person', 'object', 'symbol'] as DaltFilter[]).map((f) => (
                <Pressable key={f} onPress={() => setFilter(f)} accessibilityRole="radio" {...checked(filter === f)} style={[styles.lib, filter === f && styles.libOn]}>
                  <Text style={[styles.libText, filter === f && { color: '#fff' }]}>{x.filters[f]}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {!hits.length ? <Text style={styles.note}>{x.none}</Text> : !fits ? <Text style={styles.note}>{x.nearOnly}</Text> : several ? <Text style={styles.note}>{x.several}</Text> : null}
          <View style={styles.grid}>
            {hits.map((h) => {
              const id = lib.byKey.get(daltKey(shownArt(h, filter)));
              if (id === undefined) return null;
              return (
                <View key={h.id} style={{ gap: 4, alignItems: 'center' }}>
                  <PictoThumb id={id} selected={id === selectedId} onPress={() => onPick(id)} caption={h.label} wide />
                  {variantsOf(h).length > 1 && (
                    <Pressable
                      onPress={() => setOpen(open === h.id ? null : h.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`${open === h.id ? x.hideVariants : x.variants(variantsOf(h).length)}, ${h.label}`}
                      {...expanded(open === h.id)}
                      style={styles.more}
                    >
                      <Text style={styles.moreText}>{open === h.id ? x.hideVariants : x.variants(variantsOf(h).length)}</Text>
                    </Pressable>
                  )}
                </View>
              );
            })}
          </View>
          {opened && (
            <View style={[styles.grid, styles.variants]}>
              {variantsOf(opened).map((a) => {
                const id = lib.byKey.get(daltKey(a.id));
                return id === undefined ? null : <PictoThumb key={a.id} id={id} selected={id === selectedId} onPress={() => onPick(id)} caption={daltArt(a.id)?.name && opened.variants.length > variantsOf(opened).length ? opened.label : a.caption[ui]} wide />;
              })}
            </View>
          )}
          {showOthers ? <Text style={styles.bank}>{x.others}</Text> : ids.length > 0 ? <Btn small icon="chevronDown" label={x.othersOpen(ids.length)} onPress={() => setOthers(true)} style={{ alignSelf: 'flex-start' }} /> : null}
        </>
      )}
      {showInput && lib && showOthers && (
        <View style={styles.libs} accessibilityRole="radiogroup">
          {[undefined, ...(lib.raw.libs ?? []).filter((x) => x !== 'dalt')].map((id) => (
            <Pressable
              key={id ?? 'all'}
              onPress={() => setOnly(id)}
              accessibilityRole="radio"
              {...checked(only === id)}
              style={[styles.lib, only === id && styles.libOn]}
            >
              <Text style={[styles.libText, only === id && { color: '#fff' }]}>{id ? LIBRARY_NAMES[id] ?? id : t.pictoAllLibraries}</Text>
            </Pressable>
          ))}
        </View>
      )}
      {lib && showOthers && debounced.trim() && !ids.length ? <Text style={styles.note}>{t.pictoNone}</Text> : null}
      {showOthers && (
        <View style={styles.grid}>
          {ids.map((id) => (
            <PictoThumb key={id} id={id} selected={id === selectedId} onPress={() => onPick(id)} caption={showInput ? captionOf(id) : undefined} wide={showInput} />
          ))}
        </View>
      )}
      {showInput && showOthers && anyAuto && <Text style={styles.note}>* {t.pictoToReview}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  note: { fontSize: 13, color: C.textMuted },
  guess: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  guessText: { fontSize: 14, fontWeight: '700', color: C.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  thumb: {
    alignItems: 'center',
    padding: 6,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: C.border,
    backgroundColor: '#fff',
    gap: 2,
  },
  selected: { borderColor: C.success, borderWidth: 3, backgroundColor: C.successSoft },
  caption: { fontSize: 12, fontWeight: '600', color: C.text, textAlign: 'center' },
  source: { fontSize: 10, fontWeight: '400', color: C.textMuted },
  bank: { fontSize: 14, fontWeight: '800', color: C.text },
  more: { minHeight: 28, justifyContent: 'center', paddingHorizontal: 4, maxWidth: 104 },
  moreText: { fontSize: 12, fontWeight: '700', color: C.accent, textAlign: 'center', textDecorationLine: 'underline' },
  variants: { padding: 8, borderRadius: radius.md, backgroundColor: C.surfaceAlt, borderWidth: 1, borderColor: C.border },
  libs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  lib: { paddingVertical: 5, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.surface },
  libOn: { backgroundColor: C.accent, borderColor: C.accent },
  libText: { fontSize: 12, fontWeight: '600', color: C.text },
  remove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.help,
    alignItems: 'center',
    justifyContent: 'center',
  },
  check: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: C.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
