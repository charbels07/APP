import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { isRtl, label, symbolOf } from '../../lib/lexicon';
import { useApp } from '../../state/AppState';
import { useDwellTarget, useRestMs, useScanned } from '../../state/access';
import { DwellFill, ScanRing } from '../AccessMarks';
import { Btn } from '../common';
import { folderStrings } from '../../i18n/folders';
import { coreWordsFor } from '../../lib/coreWords';
import { CoreBlock } from '../CoreBlock';
import { FullBoard } from '../FullBoard';
import { Grid } from '../Grid';
import { Icon } from '../Icon';
import { SymbolView } from '../SymbolView';
import { C, radius } from '../theme';
import { tourSpot } from '../tourSpots';

/** Main AAC board (core) and its folders (fringe). */
export function BoardScreen() {
  const app = useApp();
  const { profile, path, goBack, goHome, lang, t, editMode } = app;
  const boardId = path[path.length - 1];
  const board = profile.boards[boardId] ?? profile.boards.core;
  const inFolder = path.length > 1;
  // Settings → Touch: Back can be lit by the scan, and chosen by resting the pointer on it.
  const backLit = useScanned('a:back');
  const backRest = useDwellTarget('a:back', useRestMs(), goBack);
  // The core words every folder shows beside its own cards (src/ui/CoreBlock.tsx).
  const core = useMemo(() => (inFolder ? coreWordsFor(profile, board) : []), [inFolder, profile, board]);
  const [area, setArea] = useState({ w: 0, h: 0 });
  const stacked = area.w < 600;
  // Every card the same size (owner's request, 1 December 2026): the core words take as many lines as
  // the folder beside it (as many cards per line as the folder above it, on a narrow screen), and
  // the room is shared so that a core card is exactly as wide and as high as a card of the folder.
  const GAP = 6;
  const across = stacked ? board.cols : Math.ceil(core.length / board.rows);
  const lines = stacked ? Math.ceil(core.length / board.cols) : board.rows;
  const cardW = stacked ? 0 : (area.w - GAP * (across + board.cols - 1)) / (across + board.cols);
  const cardH = stacked ? (area.h - GAP * (lines + board.rows - 1)) / (lines + board.rows) : 0;
  const blockW = stacked ? area.w : cardW * across + GAP * (across - 1);
  const blockH = stacked ? cardH * lines + GAP * (lines - 1) : area.h;
  return (
    <View ref={tourSpot('grid')} style={{ flex: 1, gap: 6 }}>
      {inFolder && (
        <View style={styles.header}>
          <Pressable
            onPress={goBack}
            onHoverIn={backRest.onHoverIn}
            onHoverOut={backRest.onHoverOut}
            style={({ pressed }) => [styles.back, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel={t.back}
          >
            <Icon name="chevronLeft" size={26} />
            <Text style={styles.backText}>{t.back}</Text>
            {backRest.active && <DwellFill ms={backRest.ms} radius={radius.md} />}
            {backLit && <ScanRing radius={radius.md} />}
          </Pressable>
          <Pressable onPress={goHome} accessibilityRole="button" style={{ minHeight: 44, minWidth: 44, justifyContent: 'center' }}>
            <Text style={styles.crumb}>{t.home}</Text>
          </Pressable>
          <Icon name="chevronRight" size={18} color={C.textMuted} />
          <SymbolView symbol={symbolOf(profile, board.concept)} size={34} />
          <Text style={[styles.title, { writingDirection: isRtl(lang) ? 'rtl' : 'ltr' }]} numberOfLines={1}>
            {label(profile, board.concept, lang)}
          </Text>
          {editMode && (
            <Btn small icon="pencil" label={folderStrings(profile.settings.uiLang).editFolder} onPress={() => app.setOverlay({ kind: 'conceptEditor', concept: board.concept })} />
          )}
        </View>
      )}
      {inFolder && <FullBoard board={board} />}
      {inFolder && core.length > 0 ? (
        // A folder: the core words first (beside it, or above it on a narrow screen), then its own cards.
        <View
          style={{ flex: 1, flexDirection: stacked ? 'column' : 'row', gap: 6 }}
          onLayout={(e: LayoutChangeEvent) => {
            const { width, height } = e.nativeEvent.layout;
            if (Math.abs(width - area.w) > 1 || Math.abs(height - area.h) > 1) setArea({ w: width, h: height });
          }}
        >
          {area.w > 0 && <CoreBlock words={core} across={across} lines={lines} width={blockW} height={blockH} />}
          <View style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
            <Grid board={board} />
          </View>
        </View>
      ) : (
        <Grid board={board} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingHorizontal: 4,
  },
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
  crumb: { fontSize: 16, color: C.accent, fontWeight: '600' },
  title: { fontSize: 20, fontWeight: '800', color: C.text, flexShrink: 1 },
});
