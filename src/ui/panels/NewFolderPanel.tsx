/**
 * "Create a new folder" (owner's request, 1 December 2026): from an empty card of the main board,
 * in caregiver mode. The family writes the folder's name; words that go with it are suggested
 * (src/lib/folderPlan.ts) and the family keeps them, removes some or adds its own by writing them.
 * No search on this page, on purpose. Saving puts the folder card in the empty place that was
 * touched: no other card moves.
 */
import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FOLDER_WORDS, folderPlan, folderWord } from '../../lib/folderPlan';
import { pictoCredit, pictoRef } from '../../lib/pictoLibrary';
import type { PlanItem } from '../../lib/tlaPlanner';
import type { Board, Cell } from '../../model/types';
import { useApp, useBack } from '../../state/AppState';
import { Btn, Field, Panel } from '../common';
import { PictoSearch, PictoThumb, usePictoLibrary } from '../PictoPicker';
import { folderStrings } from '../../i18n/folders';
import { deleteMedia } from '../../lib/media';
import { pickPhoto } from '../../lib/photos';
import { MediaThumb, OwnLibrary, PictureSources, type PictureSource } from './CaregiverPanels';
import { C } from '../theme';
import { conceptMaker, planCaption } from './NewTlaPanel';

export function NewFolderPanel({ board, index }: { board: string; index: number }) {
  const app = useApp();
  const onBack = useBack();
  const { t, profile, lang } = app;
  const ui = profile.settings.uiLang;
  const lib = usePictoLibrary();
  const [name, setName] = useState('');
  // The suggestions follow the name as it is typed; what the family removed or added is kept.
  const later = useDeferredValue(name);
  const suggested = useMemo(() => {
    if (!lib) return [];
    const inBoardLang = folderPlan(lib, later, lang);
    return inBoardLang.length || ui === lang ? inBoardLang : folderPlan(lib, later, ui);
  }, [lib, later, lang, ui]);
  const [removed, setRemoved] = useState<number[]>([]);
  const [added, setAdded] = useState<PlanItem[]>([]);
  const [word, setWord] = useState('');
  const [noPicture, setNoPicture] = useState(false);
  const [busy, setBusy] = useState(false);
  // The folder's own picture: the pictogram of its name is suggested, another one can be chosen, or
  // a picture of the family's ("Your library").
  const f = folderStrings(ui);
  const [source, setSource] = useState<PictureSource>('pictos');
  const [picto, setPicto] = useState<number | undefined>();
  const [pictoTouched, setPictoTouched] = useState(false);
  const [photo, setPhoto] = useState<string | undefined>();
  const kept = useRef(false);
  const photoRef = useRef(photo);
  photoRef.current = photo;
  // A photo chosen for a folder that was not made in the end is not left on the device.
  useEffect(
    () => () => {
      if (photoRef.current && !kept.current) deleteMedia(photoRef.current);
    },
    [],
  );
  const words = useMemo(
    () => [...suggested.filter((x) => !removed.includes(x.id) && !added.some((a) => a.id === x.id)), ...added].slice(0, FOLDER_WORDS),
    [suggested, removed, added],
  );

  const remove = (id: number) => {
    setAdded((cur) => cur.filter((x) => x.id !== id));
    setRemoved((cur) => (cur.includes(id) ? cur : [...cur, id]));
  };
  const addWord = () => {
    if (!lib || !word.trim()) return;
    const item = folderWord(lib, word, lang);
    if (!item) return setNoPicture(true);
    setNoPicture(false);
    setRemoved((cur) => cur.filter((id) => id !== item.id));
    setAdded((cur) => [...cur.filter((x) => x.id !== item.id), item]);
    setWord('');
  };

  const create = async () => {
    const title = name.trim();
    if (!lib || !title) return;
    setBusy(true);
    const stamp = Date.now().toString(36);
    const folderId = `folder_${stamp}`;
    const conceptId = `c_folder_${stamp}`;
    const { conceptFor, apply } = conceptMaker(lib, profile, stamp);
    const concepts: string[] = [];
    for (const item of words) {
      const cid = await conceptFor(item);
      if (cid && !concepts.includes(cid)) concepts.push(cid);
    }
    // The folder's own picture: the family's photo, else the pictogram chosen (or suggested) for its name.
    const symbol = photo ? ({ kind: 'media', name: photo } as const) : picto !== undefined ? await pictoRef(picto).catch(() => undefined) : undefined;
    const credit = !photo && symbol && picto !== undefined ? await pictoCredit(picto).catch(() => undefined) : undefined;
    const cols = concepts.length > 12 ? 6 : 4;
    const rows = Math.max(3, Math.ceil(concepts.length / cols));
    const cells: (Cell | null)[] = Array.from({ length: rows * cols }, (_, i) => (concepts[i] ? { concept: concepts[i] } : null));
    const made: Board = { id: folderId, kind: 'folder', concept: conceptId, rows, cols, cells };
    app.update((d) => {
      const target = d.boards[board];
      // The place that was touched, if it is still empty (never over another card).
      if (!target || target.cells[index] !== null) return;
      apply(d);
      d.customConcepts[conceptId] = { id: conceptId, cls: 'folder', labels: { fr: title, en: title, ar: title }, emoji: '📁', custom: true };
      if (symbol) d.overrides[conceptId] = { symbol, ...(credit ? { credit } : {}) };
      d.boards[folderId] = made;
      target.cells[index] = { concept: conceptId, folder: folderId, ...(target.kind === 'core' ? { level: 1 as const } : {}) };
    });
    kept.current = true;
    setBusy(false);
    app.setOverlay(null);
  };

  return (
    <Panel title={t.createFolder} onClose={() => app.setOverlay(null)} onBack={onBack} tone="edit" maxWidth={900}>
      <Field label={t.folderName} value={name} onChangeText={setName} autoFocus />
      {lib === null && <Text style={styles.note}>{t.pictoLoading}</Text>}
      {name.trim() ? (
        <>
          <Text style={styles.title}>{f.folderPicture}</Text>
          <PictureSources value={source} onChange={setSource} />
          {photo && (
            <View style={styles.row}>
              <MediaThumb name={photo} size={64} />
              <Text style={[styles.note, { flex: 1 }]}>{t.pictureChosen}</Text>
              <Btn
                small
                icon="x"
                accessibilityLabel={f.removePicture}
                onPress={() => {
                  deleteMedia(photo);
                  setPhoto(undefined);
                }}
              />
            </View>
          )}
          {source === 'photo' && (
            <OwnLibrary
              onPick={async (from) => {
                const n = await pickPhoto(from);
                if (!n) return;
                if (photo) deleteMedia(photo);
                setPhoto(n);
              }}
            />
          )}
          {source === 'pictos' && !photo && (
            <PictoSearch
              query={later}
              showInput={false}
              max={12}
              lang={lang}
              selectedId={picto}
              onResults={(ids) => {
                if (!pictoTouched) setPicto(ids[0]);
              }}
              onPick={(id) => {
                setPictoTouched(true);
                setPicto(id);
              }}
            />
          )}
          <Text style={styles.title}>{`${t.topicWords} (${words.length})`}</Text>
          <Text style={styles.note}>{t.folderHint}</Text>
          <View style={styles.grid}>
            {words.map((item) => (
              <PictoThumb key={item.id} id={item.id} caption={planCaption(lib, item, lang)} removable onPress={() => remove(item.id)} />
            ))}
          </View>
          <View style={styles.row}>
            <View style={styles.grow}>
              <Field
                label={t.addWord}
                value={word}
                onChangeText={(v) => {
                  setWord(v);
                  setNoPicture(false);
                }}
                onSubmitEditing={addWord}
              />
            </View>
            <Btn icon="plus" label={t.add} disabled={!lib || !word.trim() || words.length >= FOLDER_WORDS} onPress={addWord} />
          </View>
          {noPicture && <Text style={styles.note}>{t.folderNoPicture}</Text>}
        </>
      ) : null}
      <Btn kind="primary" icon="check" label={busy ? t.creating : t.save} disabled={busy || !lib || !name.trim()} onPress={create} />
    </Panel>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 16, fontWeight: '700', color: C.text },
  note: { fontSize: 13, color: C.textMuted },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' },
  grow: { flexGrow: 1, flexBasis: 240, minWidth: 0 },
});
