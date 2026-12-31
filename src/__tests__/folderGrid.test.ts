import { createDefaultProfile, WORD_FOLDERS, WORD_FOLDER_SLOTS } from '../data/defaults';
import { FOLDER_CORE } from '../lib/coreWords';
import { cardSize, folderGrid, GAP, HEAD } from '../lib/folderGrid';
import { migrate } from '../lib/storage';
import type { Profile } from '../model/types';

const MAIN = { rows: 7, cols: 12 };

describe('a folder is drawn on the main board’s grid (owner’s request, 31 December 2026)', () => {
  it.each([
    [1064, 710],
    [748, 900],
    [374, 584],
    [304, 474],
    [640, 300],
  ])('%s × %s: the cards have the main board’s size, and Back, the name and the core words all fit', (w, h) => {
    const g = folderGrid({ w, h }, MAIN, FOLDER_CORE.length);
    expect(g.card).toEqual(cardSize({ w, h }, MAIN));
    const lines = Math.round((g.block.h + GAP) / (g.card.h + GAP));
    expect(g.across * lines).toBeGreaterThanOrEqual((g.stacked ? HEAD : 0) + FOLDER_CORE.length);
    expect(g.block.w).toBeLessThanOrEqual(w + 1);
    expect(g.block.h + (g.stacked ? 0 : g.card.h + GAP)).toBeLessThanOrEqual(h + 1);
    // Room for at least three lines of the folder under the block, or eight columns beside it.
    if (g.stacked) expect(h - g.block.h - GAP).toBeGreaterThan(3 * g.card.h);
    else expect(w - g.block.w - GAP).toBeGreaterThan(8 * g.card.w);
  });

  it('beside: the folder starts on a column of the main board, so its cards fall exactly on the main board’s places', () => {
    const g = folderGrid({ w: 1064, h: 710 }, MAIN, FOLDER_CORE.length);
    expect(g.stacked).toBe(false);
    expect(g.block.w + GAP).toBeCloseTo(g.across * (g.card.w + GAP));
    for (const b of Object.values(createDefaultProfile().boards)) if (b.kind === 'folder') expect(b.cols).toBeLessThanOrEqual(MAIN.cols - g.across);
  });
});

describe('the folders actions, animals and colors', () => {
  /** A board saved before them. */
  const old = (): Profile => {
    const p = createDefaultProfile();
    p.migrations = ['apps', 'daltBoards'];
    for (const i of WORD_FOLDER_SLOTS) p.boards.core.cells[i] = null;
    for (const id of WORD_FOLDERS) delete p.boards[id];
    return p;
  };

  it('a new board has them, on every level', () => {
    const { core } = createDefaultProfile().boards;
    WORD_FOLDERS.forEach((id, k) => expect(core.cells[WORD_FOLDER_SLOTS[k]]).toMatchObject({ folder: id, level: 1 }));
  });

  it('a board made before gets them once, with their words, and no card moves', () => {
    const before = old();
    const after = migrate(structuredClone(before));
    before.boards.core.cells.forEach((c, i) => c && expect(after.boards.core.cells[i]).toEqual(c));
    WORD_FOLDERS.forEach((id, k) => {
      expect(after.boards.core.cells[WORD_FOLDER_SLOTS[k]]?.folder).toBe(id);
      expect(after.boards[id].cells.filter(Boolean).length).toBeGreaterThan(10);
    });
    // Removed by the family afterwards: it stays removed.
    after.boards.core.cells[WORD_FOLDER_SLOTS[0]] = null;
    expect(migrate(structuredClone(after)).boards.core.cells[WORD_FOLDER_SLOTS[0]]).toBeNull();
  });

  it('a slot already used: another empty one, else nothing; never over a card', () => {
    const p = old();
    p.boards.core.cells[WORD_FOLDER_SLOTS[1]] = { concept: 'ball' };
    p.boards.core.cells[5] = null;
    const { cells } = migrate(structuredClone(p)).boards.core;
    expect(cells[WORD_FOLDER_SLOTS[1]]?.concept).toBe('ball');
    expect(cells[5]?.folder).toBe('animals');
    const full = old();
    for (const i of WORD_FOLDER_SLOTS) full.boards.core.cells[i] = { concept: 'ball' };
    expect(migrate(structuredClone(full)).boards.core.cells).toEqual(full.boards.core.cells);
  });

  it('a family that made its own « Animaux » folder does not get a second one', () => {
    const p = old();
    p.customConcepts.c_mine = { id: 'c_mine', cls: 'folder', labels: { fr: 'Animaux', en: '', ar: '' }, emoji: '' } as never;
    p.boards.b_mine = { id: 'b_mine', kind: 'folder', concept: 'c_mine', rows: 1, cols: 1, cells: [null] };
    p.boards.core.cells[WORD_FOLDER_SLOTS[0]] = { concept: 'c_mine', folder: 'b_mine' };
    const { cells } = migrate(structuredClone(p)).boards.core;
    expect(cells.some((c) => c?.folder === 'animals')).toBe(false);
    expect(cells.some((c) => c?.folder === 'actions')).toBe(true);
    expect(cells.some((c) => c?.folder === 'colors')).toBe(true);
  });
});
