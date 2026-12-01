/** Folders that sort the activity boards and the sequences (owner's request, 1 December 2026). */
import { createDefaultProfile } from '../data/defaults';
import { addFolder, arrange, boardFoldersOf, folderOf, foldersOf, putInFolder, removeFolder, renameFolder, setFolderImage } from '../lib/boardFolders';
import { symbolOk } from '../lib/profileShape';
import { canGrow, growBoard, MAX_COLS, MAX_ROWS } from '../lib/cellActions';
import { coreWordsFor } from '../lib/coreWords';
import { TLA_CORE, TLA_FUNCTIONS } from '../data/tlaCore';

describe('folders of boards and of sequences', () => {
  it('a folder groups boards; a board is in one folder at most; deleting a folder deletes no board', () => {
    const p = createDefaultProfile();
    const [a, b, c] = p.tlaOrder;
    expect(arrange(p.settings, 'tla', p.tlaOrder)).toEqual({ folders: [], loose: p.tlaOrder });
    const skills = addFolder(p.settings, 'tla', '  Independence   skills ', 'f1')!;
    const out = addFolder(p.settings, 'tla', 'Outside', 'f2')!;
    expect(addFolder(p.settings, 'tla', '   ')).toBeNull();
    addFolder(p.settings, 'schedule', 'Mornings', 'f3');
    expect(foldersOf(p.settings, 'tla').map((f) => f.name)).toEqual(['Independence skills', 'Outside']);
    putInFolder(p.settings, 'tla', a, skills);
    putInFolder(p.settings, 'tla', b, skills);
    putInFolder(p.settings, 'tla', b, out);
    expect(folderOf(p.settings, 'tla', a)?.id).toBe(skills);
    expect(folderOf(p.settings, 'tla', b)?.id).toBe(out);
    const shown = arrange(p.settings, 'tla', p.tlaOrder);
    expect(shown.folders.map((x) => x.items)).toEqual([[a], [b]]);
    expect(shown.loose).toEqual(p.tlaOrder.filter((id) => id !== a && id !== b));
    // A sequence's folder never shows boards.
    expect(arrange(p.settings, 'schedule', p.schedules.map((s) => s.id)).folders.map((x) => x.items)).toEqual([[]]);
    // A board that was deleted is simply not shown.
    expect(arrange(p.settings, 'tla', p.tlaOrder.filter((id) => id !== a)).folders[0].items).toEqual([]);
    renameFolder(p.settings, skills, 'Autonomie');
    expect(foldersOf(p.settings, 'tla')[0].name).toBe('Autonomie');
    putInFolder(p.settings, 'tla', b, null);
    expect(folderOf(p.settings, 'tla', b)).toBeUndefined();
    // A picture beside the name; a damaged one is left out, the folder stays.
    setFolderImage(p.settings, skills, { kind: 'picto', key: 'mulberry/apple' });
    expect(foldersOf(p.settings, 'tla')[0].image).toEqual({ kind: 'picto', key: 'mulberry/apple' });
    expect(boardFoldersOf(p.settings.boardFolders, symbolOk)![0].image).toEqual({ kind: 'picto', key: 'mulberry/apple' });
    expect(boardFoldersOf([{ id: 'x', kind: 'tla', name: 'n', items: [], image: { kind: 'nothing' } }], symbolOk)).toEqual([{ id: 'x', kind: 'tla', name: 'n', items: [] }]);
    setFolderImage(p.settings, skills, undefined);
    expect('image' in foldersOf(p.settings, 'tla')[0]).toBe(false);
    removeFolder(p.settings, skills);
    expect(arrange(p.settings, 'tla', p.tlaOrder).loose).toEqual(p.tlaOrder);
    expect(p.boards[a]).toBeTruthy();
    expect(c).toBeTruthy();
  });

  it('every folder of words shows the core words it does not already hold', () => {
    const p = createDefaultProfile();
    const all = [...TLA_CORE.flat(), ...TLA_FUNCTIONS];
    all.splice(2, 0, 'be');
    expect(all.slice(0, 3)).toEqual(['i', 'want', 'be']);
    expect(coreWordsFor(p, p.boards.food)).toEqual(all);
    const withStop = { ...p.boards.food, cells: [...p.boards.food.cells, { concept: 'stop' }] };
    expect(coreWordsFor(p, withStop)).toEqual(all.filter((id) => id !== 'stop'));
    // Drawn only: the folder's own cards are untouched.
    expect(p.boards.food.cells.some((c) => c && all.includes(c.concept))).toBe(false);
  });

  it('a full folder or activity board gets one more line or column; every card keeps its line and column; never the main board', () => {
    const p = createDefaultProfile();
    const b = p.boards.feelings;
    const at = (concept: string) => { const i = b.cells.findIndex((c) => c?.concept === concept); return [Math.floor(i / b.cols), i % b.cols]; };
    const names = b.cells.filter(Boolean).map((c) => c!.concept);
    const before = names.map(at);
    const { rows, cols } = b;
    expect(growBoard(b, 'col')).toBe(true);
    expect(growBoard(b, 'row')).toBe(true);
    expect([b.rows, b.cols, b.cells.length]).toEqual([rows + 1, cols + 1, (rows + 1) * (cols + 1)]);
    expect(names.map(at)).toEqual(before);
    while (growBoard(b, 'row'));
    while (growBoard(b, 'col'));
    expect([b.rows, b.cols]).toEqual([MAX_ROWS, MAX_COLS]);
    expect(canGrow(b, 'row') || canGrow(b, 'col')).toBe(false);
    const core = structuredClone(p.boards.core);
    expect(growBoard(p.boards.core, 'row')).toBe(false);
    expect(p.boards.core).toEqual(core);
  });
});
