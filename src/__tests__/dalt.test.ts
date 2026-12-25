/** The Dālt pictograms: which words use them, the child's character, what a change of it touches. */
import { createDefaultProfile } from '../data/defaults';
import { DALT_WORDS } from '../data/daltWords';
import { drawSVG } from '../dalt/kit/characters';
import { asReceived } from '../lib/backupFile';
import {
  applyLook, countFollowing, countWith, daltArt, daltArtIds, daltKey, daltPicture, daltSymbol, decodeLook, distinctFor, encodeLook, NEUTRAL, ORIGINAL, PRESET_IDS, presetAvatar, withPerson,
  profileLook, removeCharacter, replaceable, saveCharacter, undoDalt, useDaltFor,
} from '../lib/dalt';
import { daltSvg, hiddenParts } from '../lib/daltDraw';
import { label, symbolOf, wordPicture } from '../lib/lexicon';
import { applyAnswers, emptyAnswers } from '../lib/onboarding';
import { migrate } from '../lib/storage';
import type { Profile } from '../model/types';
import oldProfile from './fixtures/oldProfile.json';

const ME = encodeLook(presetAvatar('pony'));
const MUM = encodeLook(presetAvatar('hijab'));
const clone = <T,>(x: T): T => structuredClone(x);
/** Every picture of the boards, as drawn. */
const drawn = (p: Profile) => Object.fromEntries(Object.entries(p.boards).map(([id, b]) => [id, b.cells.map((c) => c && symbolOf(p, c.concept, c.pic))]));
const keyOf = (s: ReturnType<typeof symbolOf>) => (s.kind === 'picto' ? s.key : undefined);
const lookOf = (s: ReturnType<typeof symbolOf>) => (s.kind === 'picto' ? s.look : undefined);
/** A card of the starting boards that follows the character. */
const linked = (p: Profile) => {
  for (const b of Object.values(p.boards)) for (const c of b.cells) if (c && c.concept === 'play') return c;
  throw new Error('no card');
};

describe('looks', () => {
  it('says a whole character in a short text, and reads it back', () => {
    for (const id of PRESET_IDS) expect(decodeLook(encodeLook(presetAvatar(id)))).toEqual(presetAvatar(id));
    expect(PRESET_IDS).toHaveLength(12);
    for (const bad of ['', 'c1', 'x', `${ME}0`, ME.replace(/^c\d/, 'c9')]) expect(decodeLook(bad)).toBeUndefined();
  });

  it('every word of the app names a drawing of the library, and every person can be drawn with every model', () => {
    for (const art of Object.values(DALT_WORDS)) expect(daltPicture(daltKey(art))).toBeDefined();
    const people = [...new Set(Object.values(DALT_WORDS).map((x) => x.split('@')[0]))].filter((x) => daltArt(x)?.style === 'person');
    for (const id of PRESET_IDS) for (const art of people) expect(drawSVG(daltArt(art)!.name ?? art, presetAvatar(id))).toMatch(/^<svg/);
    expect(daltArtIds()).toHaveLength(6820);
  });

  it('says what a drawing cannot show', () => {
    expect(hiddenParts('wave.person', presetAvatar('man'))).not.toContain('skin');
    // The bust only: the trousers are not in this drawing.
    expect(hiddenParts('wave.person', presetAvatar('man'))).toContain('pants');
  });
});

describe('a new board', () => {
  const p = createDefaultProfile();
  it('uses the Dālt drawings for the words checked, and keeps the former picture of the others', () => {
    expect(keyOf(symbolOf(p, 'play'))).toBe('dalt/play.person');
    // A word the family asked to keep has its former picture.
    const q = clone(p);
    q.settings.dalt = { std: true, keep: ['drink'] };
    expect(keyOf(symbolOf(q, 'drink'))).not.toMatch(/^dalt/);
  });
  it('« eat » and « drink »: seven people and the neutral version, all following the character', () => {
    for (const w of ['eat', 'drink']) {
      expect(daltPicture(daltKey(`${w}.coils`), NEUTRAL)).toEqual({ kind: 'svg', id: `n41.${w}.neutral` });
      expect(withPerson(`n41.${w}.neutral`)).toMatch(new RegExp(`^${w}\\.`));
      const svgs = ['original', 'coils', 'ponytail', 'hijab', 'glasses', 'ghutra', 'waves'].map((k) => daltSvg(daltPicture(daltKey(`${w}.${k}`)) as never, k));
      expect(new Set(svgs.map((x) => x.replace(/\bd\d+/g, 'd'))).size).toBe(7);
      const seven = ['original', 'coils', 'ponytail', 'hijab', 'glasses', 'ghutra', 'waves'].map((k) => `${w}.${k}`);
      const q = clone(p);
      expect(distinctFor(q.settings, seven)).toEqual(seven);
      applyLook(q, MUM, undefined, 'linked', wordPicture);
      expect(distinctFor(q.settings, [...seven, `n41.${w}.neutral`])).toEqual([seven[0], `n41.${w}.neutral`]);
      expect(lookOf(symbolOf(q, w))).toBe(MUM);
    }
    for (const id of daltArtIds()) {
      const a = daltArt(id)!;
      if (a.twin) expect([daltArt(a.twin)!.style, a.style].sort()).toEqual(['neutral', 'person']);
    }
  });
  it('a word that names someone never takes the character by itself', () => {
    const q = clone(p);
    q.settings.dalt = { ...q.settings.dalt, look: ME };
    expect(lookOf(symbolOf(q, 'play'))).toBe(ME);
    expect(lookOf(symbolOf(q, 'mom'))).toBeUndefined();
    // Chosen by hand on the card, it does.
    expect(lookOf(symbolOf(q, 'mom', { look: MUM, fixed: true }))).toBe(MUM);
  });
  it('the set-up answers: mine, neutral, original, later', () => {
    const a = { ...emptyAnswers('fr'), name: 'x' };
    expect(profileLook(applyAnswers(p, { ...a, character: 'mine', characterLook: ME, characterName: 'Moi' }).settings)).toBe(ME);
    expect(profileLook(applyAnswers(p, { ...a, character: 'neutral' }).settings)).toBe(NEUTRAL);
    for (const c of ['original', 'later', undefined] as const) expect(profileLook(applyAnswers(p, { ...a, character: c }).settings)).toBe(ORIGINAL);
  });
  it('a board copied from a brother or a sister leaves their characters behind', () => {
    const sibling = applyAnswers(p, { ...emptyAnswers('fr'), character: 'mine', characterLook: ME });
    const own = applyAnswers(sibling, { ...emptyAnswers('fr'), vocab: 'copy' });
    expect(own.settings.dalt?.chars).toBeUndefined();
    expect(profileLook(own.settings)).toBe(ORIGINAL);
  });
});

describe('changing the default character', () => {
  const start = () => {
    const p = createDefaultProfile();
    applyLook(p, ME, undefined, 'linked', wordPicture);
    return p;
  };
  it('« new cards only »: every card already placed keeps its drawing, a new one takes the new look', () => {
    const p = start();
    const before = drawn(p);
    applyLook(p, MUM, undefined, 'future', wordPicture);
    expect(drawn(p)).toEqual(before);
    expect(lookOf(symbolOf(p, 'play'))).toBe(MUM);
    // A second change does not lose the first look either.
    applyLook(p, NEUTRAL, undefined, 'future', wordPicture);
    expect(drawn(p)).toEqual(before);
    // Saved and opened again: the same drawings.
    expect(drawn(migrate(JSON.parse(JSON.stringify(p))))).toEqual(before);
  });
  it('« linked cards »: the cards that follow change, those chosen by hand do not, and the number is right', () => {
    const p = start();
    const mine = linked(p);
    mine.pic = { look: MUM, fixed: true };
    const n = countFollowing(p, NEUTRAL, wordPicture);
    const before = drawn(p);
    applyLook(p, NEUTRAL, undefined, 'linked', wordPicture);
    const after = drawn(p);
    let boards = 0;
    for (const id of Object.keys(before)) before[id].forEach((s, i) => { if (JSON.stringify(s) !== JSON.stringify(after[id][i])) boards++; });
    // Steps of the sequences count too: at least the cards seen changing.
    expect(n).toBeGreaterThanOrEqual(boards);
    expect(boards).toBeGreaterThan(5);
    expect(lookOf(symbolOf(p, mine.concept, mine.pic))).toBe(MUM);
    delete mine.pic; // « follow the profile again »
    expect(lookOf(symbolOf(p, mine.concept, mine.pic))).toBe(NEUTRAL);
  });
  it('deleting or changing a character leaves the cards drawn with it; asked, they change too', () => {
    const p = start();
    saveCharacter(p, { id: 'm', name: 'Maman', look: MUM });
    const c = linked(p);
    c.pic = { look: MUM, fixed: true, who: 'm' };
    const before = drawn(p);
    saveCharacter(p, { id: 'm', name: 'Maman', look: ME });
    expect(drawn(p)).toEqual(before);
    expect(countWith(p, 'm')).toBe(1);
    saveCharacter(p, { id: 'm', name: 'Maman', look: ME }, true);
    expect(lookOf(symbolOf(p, c.concept, c.pic))).toBe(ME);
    const now = drawn(p);
    removeCharacter(p, 'm');
    expect(drawn(p)).toEqual(now);
    expect(p.settings.dalt?.chars).toEqual([]);
  });
  it('no other card, place, word, recording or level is touched', () => {
    const p = start();
    const strip = (x: Profile) => JSON.stringify({ ...x, settings: { ...x.settings, dalt: null } }, (k, v) => (k === 'pic' ? undefined : v));
    const before = strip(p);
    applyLook(p, MUM, undefined, 'future', wordPicture);
    applyLook(p, ME, undefined, 'linked', wordPicture);
    expect(strip(p)).toBe(before);
  });
});

describe('a board made before Dālt', () => {
  const opened = () => migrate(clone(oldProfile) as unknown as Partial<Profile>);
  const old = () => {
    const p = opened();
    undoDalt(p);
    return p;
  };
  it('takes the Dālt pictures by itself; what was chosen by hand and the places stay', () => {
    const raw = clone(oldProfile) as unknown as Profile;
    raw.overrides.play = { ...raw.overrides.play, symbol: { kind: 'media', name: '1762000000001_ab12cd.jpg' } };
    const p = migrate(raw);
    expect(replaceable(p)).toEqual([]);
    expect(JSON.stringify(drawn(p))).toContain('dalt/');
    expect(symbolOf(p, 'play')).toEqual({ kind: 'media', name: '1762000000001_ab12cd.jpg' });
    expect(p.boards.core.cells.map((c) => c?.concept)).toEqual(old().boards.core.cells.map((c) => c?.concept));
  });
  it('a family that put the former pictures back keeps them at the next opening', () => {
    const p = old();
    expect(drawn(migrate(clone(p)))).toEqual(drawn(p));
    expect(JSON.stringify(drawn(p))).not.toContain('dalt/');
  });
  it('after going back, only the words confirmed in the preview change', () => {
    const p = old();
    const before = drawn(p);
    expect(JSON.stringify(before)).not.toContain('dalt/');
    const ids = replaceable(p);
    expect(ids.length).toBeGreaterThan(20);
    useDaltFor(p, ids.slice(0, 3));
    for (const id of ids.slice(0, 3)) expect(keyOf(symbolOf(p, id))).toMatch(/^dalt/);
    for (const id of ids.slice(3)) expect(keyOf(symbolOf(p, id)) ?? '').not.toMatch(/^dalt/);
    expect(replaceable(p)).toHaveLength(ids.length - 3);
    undoDalt(p);
    expect(drawn(p)).toEqual(before);
  });
  it('a photo or a picture chosen by hand is never offered for replacement', () => {
    const p = old();
    const id = replaceable(p)[0];
    p.overrides[id] = { ...p.overrides[id], symbol: { kind: 'media', name: 'a.jpg' } };
    expect(replaceable(p)).not.toContain(id);
    useDaltFor(p, replaceable(p));
    expect(symbolOf(p, id)).toEqual({ kind: 'media', name: 'a.jpg' });
  });
});

describe('what leaves the family', () => {
  it('a board given to someone carries no character', () => {
    const p = createDefaultProfile();
    saveCharacter(p, { id: 'm', name: 'Maman', look: MUM });
    applyLook(p, MUM, 'm', 'linked', wordPicture);
    linked(p).pic = { look: ME, fixed: true, who: 'm' };
    const text = JSON.stringify(asReceived(p));
    expect(text).not.toContain('Maman');
    expect(text).not.toContain(MUM);
    expect(text).not.toContain(ME);
  });
});

it('a Lebanese word apart from the Standard Arabic one follows the language chosen', () => {
  const p = createDefaultProfile();
  p.customConcepts.x = { id: 'x', cls: 'verb', labels: { fr: 'marcher', en: 'walk', ar: 'أمشي' }, lb: 'بمشي', emoji: '⭐', custom: true };
  p.settings.arabic = 'lb';
  expect(label(p, 'x', 'ar')).toBe('بمشي');
  p.settings.arabic = 'msa' as never;
  expect(label(p, 'x', 'ar')).toBe('أمشي');
  expect(daltSymbol(p.settings, 'dalt/unknown.later')).toEqual({ kind: 'picto', key: 'dalt/unknown.later' });
});
