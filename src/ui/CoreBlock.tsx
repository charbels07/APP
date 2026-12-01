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
import { useApp } from '../state/AppState';
import { CellView } from './Grid';

const GAP = 6;
/** `across` cards per line on `lines` lines: chosen by the folder's screen so that these cards are exactly as big as the folder's own. */
export function CoreBlock({ words, across, lines, width, height }: { words: string[]; across: number; lines: number; width: number; height: number }) {
  const app = useApp();
  const { profile, lang, editMode, wiggle } = app;
  const w = (width - GAP * (across - 1)) / across;
  const h = (height - GAP * (lines - 1)) / lines;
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
      style={{ width, height, flexDirection: 'row', flexWrap: 'wrap', gap: GAP, opacity: editMode ? 0.55 : 1 }}
      accessibilityLabel={folderStrings(profile.settings.uiLang).coreWords}
      role="group"
    >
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
