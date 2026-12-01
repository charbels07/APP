/**
 * "Create a new folder" (owner's request, 1 December 2026): from an empty card of the main board,
 * in caregiver mode. The family writes the folder's name; words that go with it are suggested
 * (src/lib/folderPlan.ts) and the family keeps them, removes some or adds its own by writing them.
 * No search on this page, on purpose. Saving puts the folder card in the empty place that was
 * touched: no other card moves.
 */
import React, { useDeferredValue, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { FOLDER_WORDS, folderPlan, folderWord } from '../../lib/folderPlan';
import { pictoCredit, pictoRef } from '../../lib/pictoLibrary';
import { pictoForWord, type PlanItem } from '../../lib/tlaPlanner';
import type { Board, Cell } from '../../model/types';
import { useApp, useBack } from '../../state/AppState';
import { Btn, Field, Panel } from '../common';
import { PictoThumb, usePictoLibrary } from '../PictoPicker';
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
    // The folder's own picture: the one of its name, when the library has it.
    const picture = pictoForWord(lib, title, lang);
    const symbol = picture !== undefined ? await pictoRef(picture).catch(() => undefined) : undefined;
    const credit = symbol && picture !== undefined ? await pictoCredit(picture).catch(() => undefined) : undefined;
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
    setBusy(false);
    app.setOverlay(null);
  };

  return (
    <Panel title={t.createFolder} onClose={() => app.setOverlay(null)} onBack={onBack} tone="edit" maxWidth={900}>
      <Field label={t.folderName} value={name} onChangeText={setName} autoFocus />
      {lib === null && <Text style={styles.note}>{t.pictoLoading}</Text>}
      {name.trim() ? (
        <>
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
