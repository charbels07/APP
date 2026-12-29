/** Finding a Dālt drawing: four languages at once, senses apart, nothing taken by itself when unsure. */
import { readFileSync } from 'fs';
import { join } from 'path';
import { DALT_SITUATION_WORDS } from '../data/daltWords';
import { daltExact, daltIndexFrom, daltLabels, daltSure, ownForm, relabel, searchDalt, withDalt } from '../lib/daltSearch';
import { exactPicto, prepareIndex } from '../lib/pictoSearch';
import { resolveSituationWord } from '../lib/tlaPlanner';

const d = daltIndexFrom(readFileSync(join(__dirname, '../../assets/dalt/catalog.pidx'), 'utf8'));
const lib = prepareIndex(withDalt(JSON.parse(readFileSync(join(__dirname, '../../assets/picto/index.pidx'), 'utf8')), d));
const first = (q: string, filter: Parameters<typeof searchDalt>[4] = 'all') => searchDalt(d, q, 'fr', 'lb', filter)[0];

it('the same word in French, English, Standard Arabic and Lebanese', () => {
  for (const q of ['marcher', 'walk', 'أمشي', 'بمشي']) expect(first(q).id).toBe('walk');
  expect(first('marches').id).toBe('walk');
});

it('statuses are kept as delivered (drafts), and drafts are found', () => {
  expect([...d.assets.values()].every((a) => a.status === 'draft')).toBe(true);
});

it('the final kit: each of its 160 words is found first in French, with its own meaning', () => {
  const added = [...d.concepts.values()].filter((c) => c.id.startsWith('n43.w'));
  expect(added).toHaveLength(160);
  for (const c of added) expect([c.label.fr, first(c.label.fr).id]).toEqual([c.label.fr, c.id]);
  // Two words, one drawing: the word written keeps its own translations.
  expect(daltLabels(d, 'n12.disgust.person', 'dégoûtant')!.labels.en).toBe('disgusting');
  expect(daltLabels(d, 'n12.disgust.person')!.labels.en).not.toBe('disgusting');
});

it('« ou » and « où » are two words', () => {
  const a = daltExact(searchDalt(d, 'où', 'fr', 'lb'))[0]?.id;
  const b = daltExact(searchDalt(d, 'ou', 'fr', 'lb'))[0]?.id;
  expect(a).not.toBe(b);
});

it('a word that is not in the kit has no exact Dālt result; the bread is not the pain', () => {
  const sure = (q: string) => daltSure(d, searchDalt(d, q, 'fr', 'lb'), q, 'fr').map((h) => h.id);
  expect(sure('zzzz')).toEqual([]);
  expect(sure('eau')).toEqual(['water']);
  expect(sure('fini')).toContain('finished');
  expect(sure('encore')).toEqual(expect.arrayContaining(['more', 'again']));
  expect(sure('pain')).toEqual(['bread']);
  expect(daltSure(d, searchDalt(d, 'pain', 'en', 'lb'), 'pain', 'en').map((h) => h.id)).toEqual(['n06.pain']);
});

it('the filters keep one kind of drawing', () => {
  for (const f of ['neutral', 'person', 'object', 'symbol'] as const)
    for (const h of searchDalt(d, 'aide', 'fr', 'lb', f)) expect(h.variants.every((v) => v.style === f)).toBe(true);
});

it('the drawing of the mother’s brother says خال, not عمّ', () => {
  const uncles = [...d.assets.values()].filter((a) => d.wordOf.get(a.id) === 'n17.uncle');
  const words = new Set(uncles.map((a) => daltLabels(d, a.id)!.labels.ar));
  expect([...words].some((w) => w.includes('خال'))).toBe(true);
  expect(words.size).toBeGreaterThan(1);
});

it('a new word takes a word, never the caption of its drawing', () => {
  for (const id of ['walk.person', 'read.person', 'play.person']) {
    const l = daltLabels(d, id)!.labels;
    expect(l.fr.split(' ').length).toBeLessThanOrEqual(3);
    expect(l.fr).not.toMatch(/^je /);
  }
});

it('the words of the ready activity boards: the Dālt drawing when its meaning was checked, else never a Dālt one', () => {
  for (const [w, art] of Object.entries(DALT_SITUATION_WORDS)) expect(lib.byId.get(resolveSituationWord(lib, w).id!)![10]).toBe(`dalt/${art}`);
  const map = JSON.parse(readFileSync(join(__dirname, '../../pictograms/dalt/word-map.json'), 'utf8')) as { situations: Record<string, { status: string }> };
  for (const [w, x] of Object.entries(map.situations)) {
    if (x.status === 'confirmed') continue;
    const { id } = resolveSituationWord(lib, w);
    if (id !== undefined) expect(lib.byId.get(id)![10]).not.toMatch(/^dalt/);
  }
});

it('a neighbour is found by who searches, never put on a card by itself', () => {
  for (const [q, near] of [['pain', 'n17.baker'], ['manger', 'n12.meal'], ['bois', 'n08.forest']]) {
    expect(exactPicto(lib, q)).not.toBe(lib.byKey.get(`dalt/${near}`));
    const id = exactPicto(lib, q);
    const own: Record<string, RegExp> = { pain: /^dalt\/bread\./, manger: /^dalt\/(eat\.|n41\.eat\.)/, bois: /^dalt\/n43\.w133\./ };
    if (own[q]) expect(lib.byId.get(id!)![10]).toMatch(own[q]);
    else if (id !== undefined) expect(lib.byId.get(id)![10]).not.toMatch(/^dalt/);
  }
  expect(ownForm('boulangère', 'boulanger')).toBe(true);
  expect(ownForm('poisson', 'poissonnier')).toBe(false);
});

it('another drawing of « oncle » changes the automatic words only', () => {
  const arts = [...d.assets.values()].filter((a) => d.wordOf.get(a.id) === 'n17.uncle' && a.style === 'person');
  const plain = arts.find((a) => !a.localWord)!.id;
  const own = arts.find((a) => a.localWord)!.id;
  const l = daltLabels(d, plain)!;
  const word = { id: 'x', cls: 'people' as const, emoji: '⭐', labels: { ...l.labels, fr: 'tonton Sami' }, ...(l.lb ? { lb: l.lb } : {}) };
  relabel(d, word, plain, own);
  expect(word.labels.fr).toBe('tonton Sami');
  expect(word.labels.ar).toBe(daltLabels(d, own)!.labels.ar);
  relabel(d, word, own, plain);
  expect(word.labels.ar).toBe(l.labels.ar);
});

it('a word with several meanings: the new drawing and the earlier one are both found, each with its own words', () => {
  const ids = (q: string) => searchDalt(d, q, 'fr', 'lb').map((h) => h.id);
  for (const [q, now, before] of [
    ['pot', 'n42.plantpot', 'n16.potty'], ['terre', 'n42.soil', 'n13.earth'], ['feuille', 'n42.leaf', 'paper'], ['ticket', 'n42.busticket', 'n18.receipt'],
    ['bouton', 'n42.busbutton', 'n07.button'], ['tour', 'n42.tower', 'n11.turn'], ['retourner', 'n42.flipcrepe', 'n09.return'],
    ['baisser', 'n42.trousersdown', 'n14.lower'], ['remonter', 'n42.trousersup', 'n21.up'],
  ]) expect(ids(q)).toEqual(expect.arrayContaining([now, before]));
  // The boards that need the new meaning take it; the sun cream and the sunglasses are two drawings.
  expect(DALT_SITUATION_WORDS['pot#mulberry/plant']).toBe('n42.plantpot.object');
  expect(DALT_SITUATION_WORDS['crème solaire']).not.toBe(DALT_SITUATION_WORDS['lunettes de soleil']);
  // A drawing two words share keeps its first word.
  expect(d.wordOf.get('n16.dental')).not.toBe('n41.dentistchair');
});
