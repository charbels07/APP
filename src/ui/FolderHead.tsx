/**
 * The top of an open folder, on the main board's grid (src/lib/folderGrid.ts): "Back" in the first
 * place, the folder's picture and name in the next two. As high as a card, so that the folder keeps
 * the main board's size; in caregiver mode the name is the way to change it.
 */
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { folderStrings } from '../i18n/folders';
import { GAP } from '../lib/folderGrid';
import { isRtl, label, symbolOf } from '../lib/lexicon';
import type { Board } from '../model/types';
import { useDwellTarget, useRestMs, useScanned } from '../state/access';
import { useApp } from '../state/AppState';
import { DwellFill, ScanRing } from './AccessMarks';
import { Icon } from './Icon';
import { SymbolView } from './SymbolView';
import { C } from './theme';

/** The biggest letters with which the longest word of the text stays whole. */
const fit = (text: string, width: number, max: number) => Math.max(9, Math.min(max, Math.floor(width / (Math.max(1, ...text.split(/\s+/).map((x) => x.length)) * 0.62))));

export function FolderHead({ board, card }: { board: Board; card: { w: number; h: number } }) {
  const { profile, goBack, lang, t, editMode, setOverlay } = useApp();
  // Settings → Touch: Back can be lit by the scan, and chosen by resting the pointer on it.
  const lit = useScanned('a:back');
  const rest = useDwellTarget('a:back', useRestMs(), goBack);
  const low = card.h < 56;
  const nameW = card.w * 2 + GAP;
  const name = label(profile, board.concept, lang);
  const picture = Math.max(16, Math.min(card.h - 12, card.w * 0.7, 72));
  const edit = folderStrings(profile.settings.uiLang).editFolder;
  const textW = nameW - picture - 20;
  return (
    <View style={{ position: 'absolute', left: 0, top: 0, flexDirection: 'row', gap: GAP }}>
      <Pressable
        onPress={goBack}
        onHoverIn={rest.onHoverIn}
        onHoverOut={rest.onHoverOut}
        style={({ pressed }) => [styles.back, { width: card.w, height: card.h }, low && { flexDirection: 'row' }, pressed && { opacity: 0.6 }]}
        accessibilityRole="button"
        accessibilityLabel={t.back}
      >
        <Icon name="chevronLeft" size={low ? 16 : Math.min(44, card.h * 0.42, card.w * 0.5)} strokeWidth={2.6} />
        <Text style={{ fontSize: fit(t.back, card.w - (low ? 24 : 8), Math.min(18, card.h / 3)), fontWeight: '800', color: C.text }} numberOfLines={1}>
          {t.back}
        </Text>
        {rest.active && <DwellFill ms={rest.ms} radius={10} />}
        {lit && <ScanRing radius={10} />}
      </Pressable>
      {editMode ? (
        <Pressable
          onPress={() => setOverlay({ kind: 'conceptEditor', concept: board.concept })}
          style={({ pressed }) => [styles.name, styles.edit, { width: nameW, height: card.h }, pressed && { opacity: 0.6 }]}
          accessibilityRole="button"
          accessibilityLabel={edit}
        >
          <SymbolView symbol={symbolOf(profile, board.concept)} size={Math.min(picture, 40)} />
          <Text style={{ flexShrink: 1, fontSize: fit(edit, nameW - Math.min(picture, 40) - 20, Math.min(15, card.h / 4)), fontWeight: '700', color: C.edit }}>{edit}</Text>
        </Pressable>
      ) : (
        <View style={[styles.name, { width: nameW, height: card.h }]}>
          <SymbolView symbol={symbolOf(profile, board.concept)} size={picture} />
          <Text
            style={{ flexShrink: 1, fontSize: fit(name, textW, Math.min(24, card.h / 2.4)), fontWeight: '800', color: C.text, writingDirection: isRtl(lang) ? 'rtl' : 'ltr' }}
            numberOfLines={2}
          >
            {name}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  back: { alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 10, borderWidth: 2, borderColor: C.border, backgroundColor: C.surface },
  name: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 5, borderRadius: 10, overflow: 'hidden' },
  edit: { borderWidth: 1.5, borderColor: C.edit, backgroundColor: C.editSoft },
});
