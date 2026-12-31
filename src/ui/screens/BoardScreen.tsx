import React, { useMemo, useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { coreWordsFor, FOLDER_CORE } from '../../lib/coreWords';
import { folderGrid, GAP } from '../../lib/folderGrid';
import { useApp } from '../../state/AppState';
import { CoreBlock } from '../CoreBlock';
import { FolderHead } from '../FolderHead';
import { FullBoard } from '../FullBoard';
import { Grid } from '../Grid';
import { tourSpot } from '../tourSpots';

/** Main AAC board (core) and its folders (fringe). */
export function BoardScreen() {
  const { profile, path } = useApp();
  const boardId = path[path.length - 1];
  const board = profile.boards[boardId] ?? profile.boards.core;
  const inFolder = path.length > 1;
  // The core words every folder shows beside its own cards (src/ui/CoreBlock.tsx).
  const core = useMemo(() => (inFolder ? coreWordsFor(profile, board) : []), [inFolder, profile, board]);
  const [area, setArea] = useState({ w: 0, h: 0 });
  // A folder keeps the main board's grid: same place, same cards, same size (src/lib/folderGrid.ts).
  const g = folderGrid(area, profile.boards.core, FOLDER_CORE.length);
  const words = <CoreBlock words={core} card={g.card} width={g.block.w} height={g.block.h} lead={g.stacked} />;
  const head = <FolderHead board={board} card={g.card} />;
  const cards = (
    <View style={{ flex: 1, minWidth: 0, minHeight: 0 }}>
      <Grid board={board} card={g.card} />
    </View>
  );
  return (
    <View ref={tourSpot('grid')} style={{ flex: 1, gap: GAP }}>
      {inFolder && <FullBoard board={board} />}
      {inFolder ? (
        // Back and the folder's name, then the core words and the folder's cards, side by side from the same line
        // (one above the other on a narrow screen).
        <View
          style={{ flex: 1, gap: GAP }}
          onLayout={(e: LayoutChangeEvent) => {
            const { width, height } = e.nativeEvent.layout;
            if (Math.abs(width - area.w) > 1 || Math.abs(height - area.h) > 1) setArea({ w: width, h: height });
          }}
        >
          {area.w > 0 &&
            (g.stacked ? (
              <>
                <View style={{ width: g.block.w, height: g.block.h }}>
                  <View style={{ position: 'absolute', left: 0, top: 0 }}>{head}</View>
                  {words}
                </View>
                {cards}
              </>
            ) : (
              <>
                {head}
                <View style={{ flex: 1, flexDirection: 'row' }}>
                  <View style={{ width: g.block.w + GAP }}>{words}</View>
                  {cards}
                </View>
              </>
            ))}
        </View>
      ) : (
        <Grid board={board} />
      )}
    </View>
  );
}
