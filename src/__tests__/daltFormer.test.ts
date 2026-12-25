/** Activities and folders made before the Dālt drawings take them, once, and nothing the family chose changes. */
import { FORMER_PICTURES, FORMER_WORDS } from '../data/daltFormer';
import { DALT_SITUATION_WORDS } from '../data/daltWords';
import { SITUATIONS } from '../data/situations';
import { createDefaultProfile } from '../data/defaults';
import { daltArt, undoDalt, useDaltFor } from '../lib/dalt';
import { migrate } from '../lib/storage';
import type { Profile } from '../model/types';

type Word = [id: string, fr: string, key: string];
/** A board as it was saved before: an activity with these words. */
function before(words: Word[], extra: (p: Profile) => void = () => {}): Profile {
  const p = createDefaultProfile();
  delete p.settings.dalt;
  p.migrations = ['apps'];
  for (const [id, fr, key] of words) {
    p.customConcepts[id] = { id, cls: 'noun', labels: { fr, en: fr, ar: fr }, emoji: '⭐', custom: true };
    p.overrides[id] = { symbol: { kind: 'picto', key }, credit: 'x' };
  }
  p.boards.tla_a = { id: 'tla_a', kind: 'tla', concept: 'c_tla_a', rows: 4, cols: 6, cells: Array.from({ length: 24 }, (_, i) => (words[i] ? { concept: words[i][0] } : null)) };
  extra(p);
  return JSON.parse(JSON.stringify(p));
}
const key = (p: Profile, id: string) => { const s = p.overrides[id]?.symbol; return s?.kind === 'picto' ? s.key : s; };
const GARDEN: Word[] = [['c_a_0', 'pot', 'mulberry/plant'], ['c_a_1', 'terre', 'mulberry/Earth'], ['c_a_2', 'graine', 'x/1'], ['c_a_3', 'pelle', 'x/2'], ['c_a_4', 'arrosoir', 'x/3']];

it('every line of the list leads to a drawing of the app', () => {
  for (const line of FORMER_PICTURES.trim().split('\n')) expect([line, !!daltArt(line.split('|')[0].split('@')[0])]).toEqual([line, true]);
  const words = FORMER_WORDS.trim().split('\n').map((l) => l.split('|'));
  for (const w of words) expect([w, w.length === 3 && !!daltArt(w[2].split('@')[0])]).toEqual([w, true]);
  // A ready-made word leads where a new activity would take it.
  const now = new Map(Object.entries(DALT_SITUATION_WORDS).map(([e, a]) => [`${e.split('#')[0]} ${a}`, true]));
  for (const [w, , a] of words) expect([w, a, now.has(`${w} ${a}`)]).toEqual([w, a, true]);
});

it('an earlier activity takes the drawings; words, places and voices do not move', () => {
  const p = before(GARDEN, (q) => { q.overrides.c_a_0.audio = { fr: 'v.m4a' }; });
  const out = migrate(p);
  expect(key(out, 'c_a_0')).toBe('dalt/n42.plantpot.object');
  expect(key(out, 'c_a_1')).toBe('dalt/n42.soil.object');
  expect(out.overrides.c_a_0.audio).toEqual({ fr: 'v.m4a' });
  expect(out.overrides.c_a_0.credit).toBeUndefined();
  expect(out.boards).toEqual(migrate({ ...p, settings: { ...p.settings, dalt: { std: false } } }).boards);
  expect(out.customConcepts).toEqual(p.customConcepts);
  expect(migrate(JSON.parse(JSON.stringify(out)))).toEqual(out);
});

it('a word with several meanings changes among the words of its activity only', () => {
  const out = migrate(before([['c_a_0', 'terre', 'mulberry/Earth'], ['c_a_1', 'lune', 'x/1'], ['c_a_2', 'fusée', 'x/2']]));
  expect(key(out, 'c_a_0')).not.toBe('dalt/n42.soil.object');
});

it('so does a word of a ready-made folder', () => {
  const out = migrate(before([['c_a_0', 'feuille', 'mulberry/leaf'], ['c_a_1', 'arbre', 'x/1'], ['c_a_2', 'fleur', 'x/2'], ['c_a_3', 'herbe', 'x/3']]));
  expect(key(out, 'c_a_0')).toBe('dalt/n42.leaf.object');
});

it('photos, words the family created and a picture put back by hand stay', () => {
  const cat = FORMER_PICTURES.trim().split('\n').find((l) => l.startsWith('n08.cat|'))!.split('|')[1].split(' ')[0];
  const p = before([['c_a_0', 'chat', cat], ['c_mine', 'chat', cat], ['c_a_1', 'papa', 'x/1']], (q) => { q.overrides.c_a_1 = { symbol: { kind: 'media', name: 'p.jpg' } }; });
  const out = migrate(p);
  expect(key(out, 'c_a_0')).toBe('dalt/n08.cat');
  expect(key(out, 'c_mine')).toBe(cat);
  expect(out.overrides.c_a_1).toEqual({ symbol: { kind: 'media', name: 'p.jpg' } });
  out.overrides.c_a_0 = { symbol: { kind: 'picto', key: cat } };
  expect(key(migrate(JSON.parse(JSON.stringify(out))), 'c_a_0')).toBe(cat);
});

it('a family that put the former pictures back keeps them, and can take the drawings again', () => {
  expect(key(migrate(before(GARDEN, (q) => { q.settings.dalt = { std: false }; })), 'c_a_0')).toBe('mulberry/plant');
  const p = migrate(before(GARDEN));
  undoDalt(p);
  expect(key(p, 'c_a_0')).toBe('mulberry/plant');
  const off = migrate(JSON.parse(JSON.stringify(p)));
  expect(key(off, 'c_a_0')).toBe('mulberry/plant');
  useDaltFor(off, []);
  expect(key(migrate(JSON.parse(JSON.stringify(off))), 'c_a_0')).toBe('dalt/n42.plantpot.object');
});

it('the ready-made activities are covered', () => {
  const have = new Set(FORMER_WORDS.trim().split('\n').map((l) => l.split('|')[0]));
  expect(SITUATIONS.length).toBeGreaterThan(20);
  expect(['pot', 'terre', 'ticket', 'bouton', 'tour', 'retourner', 'baisser', 'remonter', 'feuille'].filter((w) => !have.has(w))).toEqual([]);
});
