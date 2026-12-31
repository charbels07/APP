/**
 * The core words beside every folder (owner's request, 1 December 2026): the same fourteen words
 * every activity board carries (`TLA_CORE`, `TLA_FUNCTIONS`), always in the same order, so the
 * child can say "I want", "more", "not" without going back to the main board.
 * Drawn only: the folder's stored cards are not changed and none of them moves.
 */
import React, { useCallback } from 'react';
import { View } from 'react-native';
import { folderStrings } from '../i18n/folders';
import { display, isRtl, label, symbolOf, wordClass } from '../lib/lexicon';
import { GAP, HEAD } from '../lib/folderGrid';
import { useApp } from '../state/AppState';
import { CellView } from './Grid';

/**
 * `card`: the main board's card size; `width`, `height`: the block, `src/lib/folderGrid.ts`. `lead`:
 * its first places are left to the way back and the folder's name (`FolderHead`), drawn by the folder's screen.
 */
export function CoreBlock({ words, card, width, height, lead }: { words: string[]; lead: boolean; card: { w: number; h: number }; width: number; height: number }) {
  const app = useApp();
  const { profile, lang, editMode, wiggle } = app;
  const { w, h } = card;
  const press = useCallback(
    (i: number) => {
      // Caregiver mode changes the board's own cards: these are not cards of the folder.
      if (!app.editMode && !app.playing) app.touchConcept(words[i]);
    },
    [app, words],
  );
  if (w <= 0 || h <= 0) return null;
  return (
    <View
      // Half a point more: rounding must not send the last card of a line to the next one.
      style={{ width: width + 0.5, height, flexDirection: 'row', flexWrap: 'wrap', alignContent: 'flex-start', gap: GAP, opacity: editMode ? 0.55 : 1 }}
      pointerEvents="box-none"
      accessibilityLabel={folderStrings(profile.settings.uiLang).coreWords}
      role="group"
    >
      {lead && <View pointerEvents="none" style={{ width: HEAD * (w + GAP) - GAP, height: h }} />}
      {words.map((id, i) => (
        <CellView
          key={id}
          index={i}
          width={w}
          height={h}
          text={label(profile, id, lang)}
          lang={lang}
          rtl={isRtl(lang)}
          symbol={symbolOf(profile, id)}
          cls={wordClass(profile, id)}
          display={profile.settings.showLabels ? display(profile, id) : 'image'}
          isFolder={false}
          dimmed={false}
          highlighted={false}
          pointing={false}
          moving={false}
          wiggleN={wiggle && wiggle.concept === id ? wiggle.n : 0}
          look={profile.settings.visual}
          bigPicto={profile.settings.pictoSize === 'large'}
          still={profile.settings.reduceMotion}
          access={editMode ? 'release' : profile.settings.access}
          holdMs={Math.round((profile.settings.holdTime || 1) * 1000)}
          onPress={press}
        />
      ))}
    </View>
  );
}
