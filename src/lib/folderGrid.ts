/**
 * A folder is drawn on the main board's own grid (owner's request, 31 December 2026): its cards are
 * exactly as wide and as high as the main board's, on the same lines and columns, whatever the size
 * of the folder. Pure part of `src/ui/screens/BoardScreen.tsx`; display only, nothing is stored.
 */
export const GAP = 6;
/** Under this width the main board keeps its cards readable and slides sideways. */
export const MIN_CELL_W = 56;
/**
 * The way back (one place) and the folder's name (two places). Beside: they have the first line for
 * themselves, so that the core words and the folder's cards start on the same line. Above (narrow
 * screen, every line counts): the core words follow them on that line.
 */
export const HEAD = 3;

export interface Size {
  w: number;
  h: number;
}

/** Size of a card of a board that fills `area`. */
export function cardSize(area: Size, board: { rows: number; cols: number }): Size {
  return {
    w: Math.max(MIN_CELL_W, (area.w - GAP * (board.cols - 1)) / board.cols),
    h: Math.max(1, (area.h - GAP * (board.rows - 1)) / board.rows),
  };
}

export interface FolderGrid {
  card: Size;
  /** The way back and the core words are above the folder's cards (narrow screen), not beside them. */
  stacked: boolean;
  /** Places per line of the core words, and the size of their block (above: with the way back and the name). */
  across: number;
  block: Size;
}

/** `words`: how many core words a folder shows at most, so that its own cards always start at the same place. */
export function folderGrid(area: Size, main: { rows: number; cols: number }, words: number): FolderGrid {
  const card = cardSize(area, main);
  const places = HEAD + words;
  const beside = Math.max(HEAD, Math.ceil(words / Math.max(1, main.rows - 1)));
  // Beside while the whole main board fits in the width and the block leaves the folder most of it.
  const stacked = card.w * main.cols + GAP * (main.cols - 1) > area.w + 1 || beside * 2 > main.cols;
  if (!stacked) return { card, stacked, across: beside, block: { w: beside * (card.w + GAP) - GAP, h: area.h - card.h - GAP } };
  const across = Math.max(HEAD, Math.min(places, Math.floor((area.w + GAP + 0.5) / (card.w + GAP))));
  const lines = Math.ceil(places / across);
  // A main board of a few lines only: the block never takes the whole height.
  if (lines >= main.rows) card.h = (area.h - GAP * lines) / (lines + 1);
  return { card, stacked, across, block: { w: across * (card.w + GAP) - GAP, h: lines * (card.h + GAP) - GAP } };
}
