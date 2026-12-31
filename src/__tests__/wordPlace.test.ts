/**
 * "Add to the board" from the magnifying glass (owner's request, 30 November 2026, from a
 * tester's video): a word goes to the board on screen, the folder included, nothing else moves,
 * and "Find on the board" also offers the words of the library that no board has yet.
 */
import { readFileSync } from 'fs';
import { join } from 'path';
import { createDefaultProfile } from '../data/defaults';
import { FAVOURITES_BOARD } from '../lib/cellActions';
import { prepareIndex, type PictoIndex } from '../lib/pictoSearch';
import { search } from '../lib/search';
import { typedChips } from '../lib/typedWords';
import { boardOnScreen, libraryWords, placeWord } from '../lib/wordPlace';

const index = prepareIndex(JSON.parse(readFileSync(join(__dirname, '../../assets/picto/index.pidx'), 'utf8')) as PictoIndex);

describe('where a new word goes', () => {
  const p = createDefaultProfile();
  const folder = p.boards.core.cells.find((c) => c?.folder && c.folder !== FAVOURITES_BOARD)!.folder!;
  const tla = p.tlaOrder[0];

  it('is the board on screen: the folder that is open, the activity board, else the main board', () => {
    expect(boardOnScreen(p, { view: 'board', path: ['core'] })).toBe('core');
    expect(boardOnScreen(p, { view: 'board', path: ['core', folder] })).toBe(folder);
    expect(boardOnScreen(p, { view: 'tla', path: ['core'], tlaId: tla })).toBe(tla);
    expect(boardOnScreen(p, { view: 'schedule', path: ['core', folder] })).toBe('core');
    expect(boardOnScreen(p, { view: 'tla', path: ['core'], tlaId: 'gone' })).toBe('core');
  });

  it('a folder takes the word in an empty place, gets a row when full, and no other word moves', () => {
    const d = structuredClone(p);
    const before = [...d.boards[folder].cells];
    const loc = placeWord(d, folder, 'c_new')!;
    expect(loc).toMatchObject({ board: folder, path: ['core', folder] });
    expect(d.boards[folder].cells[loc.index]?.concept).toBe('c_new');
    before.forEach((c, i) => c && expect(d.boards[folder].cells[i]).toEqual(c));
    // Asked twice: it is shown where it is, not added again.
    expect(placeWord(d, folder, 'c_new')).toEqual(loc);
    expect(d.boards[folder].cells.filter((c) => c?.concept === 'c_new')).toHaveLength(1);
  });

  it('an activity board is found by its own path', () => {
    const d = structuredClone(p);
    expect(placeWord(d, tla, 'c_new')).toMatchObject({ board: tla, path: [tla] });
  });

  it('the main board never grows and none of its words moves: when full, the word goes to "my words"', () => {
    const d = structuredClone(p);
    d.boards.core.cells = d.boards.core.cells.map((c) => c ?? { concept: 'yes', level: 1 });
    const core = structuredClone(d.boards.core);
    const loc = placeWord(d, 'core', 'c_new')!;
    expect(d.boards.core).toEqual(core);
    expect(loc).toMatchObject({ board: FAVOURITES_BOARD, path: ['core', FAVOURITES_BOARD] });
  });
});

describe('simple words the board does not have', () => {
  const p = createDefaultProfile();
  it.each([
    ['zèbre', 'fr'],
    ['zebra', 'en'],
    ['crocodile', 'fr'],
    ['تمساح', 'ar'],
  ] as const)('"%s" is offered from the library', (q, lang) => {
    expect(search(p, q).filter((r) => r.locations.length)).toHaveLength(0);
    const found = libraryWords(index, q, lang);
    expect(found.length).toBeGreaterThan(0);
    expect(found.length).toBeLessThanOrEqual(4);
    // One line per word, each with the picture's stable key.
    expect(new Set(found.map((w) => w.word.toLowerCase())).size).toBe(found.length);
    expect(found[0].key).toMatch(/^[a-z]+\//);
  });

  it('only offers words named like what was typed', () => {
    // "pizza" used to bring "champignon marron" (a picture that merely mentions it).
    for (const w of libraryWords(index, 'pizza', 'fr', ['pizza'])) expect(w.word.toLowerCase().startsWith('pizza')).toBe(true);
  });

  it('leaves out what the board already shows, and nonsense', () => {
    expect(libraryWords(index, 'chien', 'fr', ['Chien']).map((w) => w.word.toLowerCase())).not.toContain('chien');
    expect(libraryWords(index, 'xyzq', 'fr')).toEqual([]);
    expect(libraryWords(index, 'c', 'fr')).toEqual([]);
  });

  it('typing a long sentence stays fast (the pictures are looked up, not searched one by one)', () => {
    typedChips(p, 'zèbre', 'fr', index);
    const t = Date.now();
    const chips = typedChips(p, 'le zèbre et le crocodile mangent une pomme dans le jardin avec un ballon rouge', 'fr', index);
    expect(Date.now() - t).toBeLessThan(150);
    expect(chips.find((c) => c.text === 'zèbre')?.picto).toBeTruthy();
    expect(chips.find((c) => c.text === 'crocodile')?.picto).toBeTruthy();
  });
});
