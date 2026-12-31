/**
 * Caregiver mode, a folder or an activity board with no free place (owner's request, 1 December
 * 2026): one more line or one more column can be added. The pictograms of an activity board get a little
 * smaller; a folder's keep the main board's size (src/lib/folderGrid.ts).
 * Never on the main board. Pure part: `growBoard` in src/lib/cellActions.ts.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { folderStrings } from '../i18n/folders';
import { canGrow, growBoard } from '../lib/cellActions';
import type { Board } from '../model/types';
import { useApp } from '../state/AppState';
import { Btn } from './common';
import { C, radius } from './theme';

export function FullBoard({ board }: { board: Board }) {
  const app = useApp();
  const f = folderStrings(app.profile.settings.uiLang);
  if (!app.editMode || board.kind === 'core' || board.cells.some((c) => c === null)) return null;
  const grow = (way: 'row' | 'col') => app.update((d) => void (d.boards[board.id] && growBoard(d.boards[board.id], way)));
  const row = canGrow(board, 'row');
  const col = canGrow(board, 'col');
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <Text style={styles.text}>{row || col ? (board.kind === 'folder' ? f.fullFolder : f.full) : f.fullMax}</Text>
      {row && <Btn small icon="plus" label={f.addRow} onPress={() => grow('row')} />}
      {col && <Btn small icon="plus" label={f.addCol} onPress={() => grow('col')} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.md, backgroundColor: C.editSoft },
  text: { flexShrink: 1, fontSize: 14, fontWeight: '700', color: C.edit },
});
