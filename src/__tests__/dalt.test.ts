/** The Dālt pictograms: which words use them, the child's character, what a change of it touches. */
import { createDefaultProfile } from '../data/defaults';
import { readFileSync } from 'fs';
import { BUILTIN_CONCEPTS } from '../data/concepts';
import { DALT_SITUATION_WORDS, DALT_WORDS } from '../data/daltWords';
import { SYMBOL_DEFAULTS } from '../data/symbolMap';
import { asReceived } from '../lib/backupFile';
import {
  applyLook, canChangeLook, canRestore, HAIR_LENGTH_IDS, hairLengthOf, LOOK_CHOICES, withHairLength, countFollowing, countWith, daltArt, daltArtIds, daltKey, daltPicture, daltSymbol, decodeLook, distinctFor, encodeLook, NEUTRAL, ORIGINAL, PRESET_IDS, presetAvatar, withPerson,
  profileLook, removeCharacter, replaceable, saveCharacter, undoDalt, useDaltFor,
} from '../lib/dalt';
import { COMPANIONS, daltSvg, drawWith, hiddenParts, kitSvg } from '../lib/daltDraw';
import { mergeOps } from '../lib/merge';
import { diffProfiles } from '../lib/profileDiff';
import { label, symbolOf, wordPicture } from '../lib/lexicon';
import { applyAnswers, emptyAnswers } from '../lib/onboarding';
import { migrate } from '../lib/storage';
import type { Profile } from '../model/types';
import { daltStrings } from '../i18n/dalt';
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
    for (const id of PRESET_IDS) for (const art of people) expect(kitSvg(art, presetAvatar(id), 'q')).toMatch(/^<svg/);
    expect(daltArtIds()).toHaveLength(7065);
  });

  it('every word of the app has a picture that can be drawn: Dālt’s, else the one used before', () => {
    const packs = [...readFileSync('src/data/daltLibrary.ts', 'utf8').matchAll(/assets\/dalt\/([^']+\.pack)/g)].map((m) => m[1]);
    const bytes = packs.map((f) => Buffer.from(readFileSync(`assets/dalt/${f}`, 'utf8'), 'base64'));
    const p = createDefaultProfile();
    const without = clone(p);
    without.settings.dalt = { std: false };
    const drawable = (key: string) => {
      const pic = daltPicture(key);
      if (pic?.kind === 'svg') return /<(path|circle|rect|ellipse)/.test(daltSvg(pic));
      return !!pic && bytes[pic.at[0]].subarray(pic.at[1], pic.at[1] + 4).toString('latin1') === 'RIFF' && bytes[pic.at[0]].length >= pic.at[1] + pic.at[2];
    };
    const missing: string[] = [];
    for (const id of Object.keys(BUILTIN_CONCEPTS)) {
      const key = keyOf(symbolOf(p, id));
      if (!key || (key.startsWith('dalt/') ? !drawable(key) : !SYMBOL_DEFAULTS[id])) missing.push(id);
      // The former picture stays within reach.
      const former = keyOf(symbolOf(without, id));
      if (!former || former.startsWith('dalt/')) missing.push(`${id} (former)`);
    }
    for (const art of Object.values(DALT_SITUATION_WORDS)) if (!drawable(daltKey(art))) missing.push(art);
    expect(missing).toEqual([]);
    // All the library too.
    expect(daltArtIds().filter((id) => !drawable(daltKey(id)))).toEqual([]);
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

describe('the meaning of a drawing stays', () => {
  const faces = (svg: string) => svg.split('data-part="head"').length - 1;
  const people = daltArtIds().map((id) => daltArt(id)!).filter((a) => a.style === 'person');
  it('with two people, only one is the character (the lots to come too: add them to COMPANIONS)', () => {
    const a = presetAvatar('shemagh');
    const agals = (svg: string) => svg.split('data-part="agal"').length - 1;
    for (const art of people) {
      const svg = drawWith(art.id, a, 'q');
      // « jumeaux », « se fâcher » (calm, then angry), « enfance » (growing up): the same person twice is the word itself.
      if (!['n17.twin.person', 'n43.w006.person', 'n43.w019.person'].includes(art.id) && agals(svg) > 1) throw new Error(`${art.id} (${art.name ?? ''}) draws the character twice`);
    }
    for (const id of Object.keys(COMPANIONS)) {
      const kit = kitSvg(id, a, 'q');
      const ours = drawWith(id, a, 'q');
      expect([id, faces(kit), agals(kit)]).toEqual([id, 2, 2]);
      expect([id, faces(ours), agals(ours)]).toEqual([id, 2, 1]);
      // The same scene: as many parts, opened and closed.
      expect((ours.match(/<g /g) ?? []).length).toBe((ours.match(/<\/g>/g) ?? []).length);
    }
  });
  it('the final kit: « write » is a pencil and a sheet, without a character to choose', () => {
    for (const id of ['write.person', 'n09.danger.person', 'compare.person']) {
      expect([id, daltArt(id)!.style, canChangeLook(id), canChangeLook(id.replace('person', 'neutral'))]).toEqual([id, 'object', false, false]);
      expect(distinctFor({ dalt: {} }, [id, id.replace('person', 'neutral')])).toHaveLength(1);
      expect(lookOf(daltSymbol({ dalt: { look: ME } }, daltKey(id)))).toBeUndefined();
    }
  });
  it('the other person of a scene is never the very same child', () => {
    for (const id of ['n07.kiss.person', 'n07.bring.person']) expect(kitSvg(id, presetAvatar('child'), 'q')).not.toBe(kitSvg(id, { ...presetAvatar('child'), colors: { ...presetAvatar('child').colors, clothes: '#ffca17' } }, 'q').replace(/#ffca17/g, '#ffca16'));
  });
  it('« approach » and « move away » show a door, not someone: their name is not taken for another pose', () => {
    for (const id of ['n15.approach', 'n15.distance']) {
      expect([id, faces(drawWith(`${id}.person`, presetAvatar('woman'), 'q'))]).toEqual([id, 1]);
      expect([id, faces(drawWith(`${id}.person.person`, presetAvatar('woman'), 'q'))]).toEqual([id, 2]);
    }
  });
  it('the original drawings are those of the kit, untouched', () => {
    for (const id of Object.keys(COMPANIONS)) {
      const pic = daltPicture(daltKey(id))!;
      if (pic.kind !== 'svg') continue;
      const bare = (x: string) => x.replace(/\bd\d+/g, 'q').replace(/<title>.*?<\/title>| role="img"/g, '');
      expect(bare(daltSvg(pic))).toBe(bare(kitSvg(id, pic.avatar, 'q')));
    }
  });
  it('« haircut » and « shampoo » keep hair that is seen; chosen by hand, any character', () => {
    const at = (look: string, id: string) => lookOf(daltSymbol({ dalt: { look } }, daltKey(id)));
    for (const id of ['n41.haircut.person', 'n23.shampoo.person']) {
      expect(at(ME, id)).toBe(ME);
      expect(at(MUM, id)).toBeUndefined();
      expect(at(encodeLook({ ...presetAvatar('pony'), hairStyle: 'bald' }), id)).toBeUndefined();
      expect(at(NEUTRAL, id)).toBe(NEUTRAL);
      expect(lookOf(daltSymbol({ dalt: {} }, daltKey(id), { look: MUM, fixed: true }))).toBe(MUM);
    }
  });
  it('every drawing with a person changes with the character', () => {
    const odd = { ...presetAvatar('pony'), colors: { ...presetAvatar('pony').colors, skin: '#111113', hair: '#111115' } };
    expect(people.filter((a) => !/#11111[35]/.test(drawWith(a.id, odd, 'q'))).map((a) => a.id)).toEqual([]);
  });
  it('every hair style has one length', () => {
    for (const h of LOOK_CHOICES.hairStyle) expect(HAIR_LENGTH_IDS).toContain(hairLengthOf(h));
    const a = presetAvatar('child');
    expect(withHairLength(a, 'short')).toBe(a);
    for (const k of HAIR_LENGTH_IDS) expect(hairLengthOf(withHairLength(a, k).hairStyle)).toBe(k);
  });
});

describe('two devices at the same time', () => {
  const both = (a: (p: Profile) => void, b: (p: Profile) => void) => {
    const base = createDefaultProfile();
    saveCharacter(base, { id: 'me', name: 'Moi', look: ME });
    const [ours, theirs] = [clone(base), clone(base)];
    a(ours);
    b(theirs);
    return mergeOps(theirs, diffProfiles(base, ours));
  };
  it('two characters added: both are found', () => {
    const m = both((p) => saveCharacter(p, { id: 'm', name: 'Maman', look: MUM }), (p) => saveCharacter(p, { id: 'd', name: 'Papa', look: MUM }));
    expect(m.profile.settings.dalt?.chars?.map((c) => c.id).sort()).toEqual(['d', 'm', 'me']);
    expect(m.dropped).toEqual([]);
    expect(m.profile.settings.dalt?.std).toBe(true);
  });
  it('one adds, the other chooses the default: both are kept; one deletes: it stays deleted', () => {
    const m = both((p) => applyLook(p, ME, 'me', 'linked', wordPicture), (p) => saveCharacter(p, { id: 'd', name: 'Papa', look: MUM }));
    expect(m.profile.settings.dalt).toMatchObject({ look: ME, main: 'me' });
    expect(m.profile.settings.dalt?.chars).toHaveLength(2);
    const gone = both((p) => removeCharacter(p, 'me'), (p) => saveCharacter(p, { id: 'd', name: 'Papa', look: MUM }));
    expect(gone.profile.settings.dalt?.chars?.map((c) => c.id)).toEqual(['d']);
  });
  it('the same character changed on both: theirs is kept, and it is said', () => {
    const m = both((p) => saveCharacter(p, { id: 'me', name: 'Ici', look: ME }), (p) => saveCharacter(p, { id: 'me', name: 'Là', look: ME }));
    expect(m.profile.settings.dalt?.chars?.[0].name).toBe('Là');
    expect(m.dropped).toHaveLength(1);
  });
});

it('« restore »: the original drawings again, the characters kept, the cards chosen by hand too', () => {
  const p = createDefaultProfile();
  const before = drawn(p);
  expect(canRestore(p, wordPicture)).toBe(false);
  saveCharacter(p, { id: 'me', name: 'Moi', look: ME });
  applyLook(p, ME, 'me', 'linked', wordPicture);
  applyLook(p, MUM, undefined, 'future', wordPicture);
  expect(canRestore(p, wordPicture)).toBe(true);
  applyLook(p, ORIGINAL, undefined, 'linked', wordPicture);
  expect(drawn(p)).toEqual(before);
  expect(canRestore(p, wordPicture)).toBe(false);
  expect(p.settings.dalt?.chars).toHaveLength(1);
  // « New pictograms only », then restoring again: the cards that kept a look can still go back.
  applyLook(p, ME, 'me', 'linked', wordPicture);
  applyLook(p, ORIGINAL, undefined, 'future', wordPicture);
  expect(canRestore(p, wordPicture)).toBe(true);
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

describe('making a character', () => {
  const { withAge, shadesWith, isGreyHair, HAIR_LENGTHS: lengths } = jest.requireActual('../lib/dalt');
  it('older people get grey hair, and the colour comes back', () => {
    const a = presetAvatar('pony');
    const old = withAge(a, 'senior', a.colors.hair);
    expect(isGreyHair(old.colors.hair)).toBe(true);
    expect(withAge(old, 'child', a.colors.hair)).toEqual(a);
    // Never left grey by going back from a model that was already old; a chosen white stays.
    expect(isGreyHair(withAge(presetAvatar('senior'), 'adult', '#bec0cd').colors.hair)).toBe(false);
    const white = { ...a, colors: { ...a.colors, hair: '#f4f4f6' } };
    expect(withAge(white, 'senior', a.colors.hair).colors.hair).toBe('#f4f4f6');
  });
  it('a row of colours keeps its length and shows the character’s own colour', () => {
    const row = ['#ffe0c7', '#ffc79e', '#f3ab72'];
    expect(shadesWith(row, '#ffbc81')).toEqual(['#ffe0c7', '#ffc79e', '#ffbc81']);
    expect(shadesWith(row, '#ffc79e')).toEqual(row);
  });
  it('« masculine / feminine » is never asked nor named, and every hair style belongs to one length', () => {
    for (const ui of ['fr', 'en', 'ar'] as const) expect(daltStrings(ui).fields).not.toHaveProperty('gender');
    for (const id of PRESET_IDS) expect(hiddenParts('wave.person', presetAvatar(id))).not.toContain('gender');
    expect(Object.values(lengths).flat().sort()).toEqual([...LOOK_CHOICES.hairStyle].sort());
  });
});
