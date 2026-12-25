/**
 * The Dālt pictograms (pictograms/dalt, `npm run build:dalt`) and the child's character (pure, no I/O).
 *
 * - A Dālt picture is a `SymbolRef` of kind `picto` whose key starts with `dalt/`, then the drawing's
 *   id: `dalt/read.person`. « @woman » after it: drawn with another of the kit's own characters.
 * - A *look* is a short text that says everything needed to draw a person: 'o' the drawing as Dālt
 *   made it, 'n' the version without a person's features, or 'c…' a character (`encodeLook`). It is
 *   complete by itself: deleting or changing a character never changes a card that kept its look.
 * - `settings.dalt.look` is the child's look. A card without `pic` follows it. `pic.look` alone: the
 *   look the card had when the family chose "new cards only". `pic.fixed`: chosen by hand for this
 *   card, never touched until « follow the profile ».
 * - A word that names a person, a role, an age or a family link (`role`) never takes the child's
 *   character by itself: « grandpa » does not become the child.
 */
import { DALT_ARTS } from '../data/daltArts';
import { DALT_WORDS } from '../data/daltWords';
import { avatar, choices, defaultColors, presets, type Avatar } from '../dalt/kit/characters';
import type { CellPic, DaltCharacter, DaltSettings, Profile, Settings, SymbolRef } from '../model/types';

export const DALT = 'dalt/';
export const ORIGINAL = 'o';
export const NEUTRAL = 'n';
export type { Avatar };

export const isDaltKey = (key: string | undefined): key is string => !!key && key.startsWith(DALT);
export const daltKey = (artId: string) => DALT + artId;

// ── The drawings ──

export type DaltStyle = 'neutral' | 'person' | 'object' | 'symbol';
export interface DaltArt {
  id: string;
  style: DaltStyle;
  /** Names a person, a role, an age, a family link. */
  role: boolean;
  /** An example in a situation (not the word in general). */
  context: boolean;
  /** About the hair itself: it must be seen for the word to be understood. */
  hair?: boolean;
  /** Drawn by the app: the kit's character for it. */
  preset?: string;
  /** An image: pack, offset, length. */
  image?: [number, number, number];
  /** Its name for the kit's drawing code, when it is not its id. */
  name?: string;
  /** The same drawing without (or with) a person, when the names do not say it. */
  twin?: string;
  /** The first drawing of this action, an image. */
  original?: [number, number, number];
}

const STYLES: Record<string, DaltStyle> = { n: 'neutral', p: 'person', o: 'object', s: 'symbol' };
const placeOf = (v: string | undefined) => (v ? (v.split(',').map(Number) as [number, number, number]) : undefined);
let table: Map<string, string[]> | undefined;
const arts = new Map<string, DaltArt>();

function rows() {
  table ??= new Map(DALT_ARTS.split('\n').map((line) => { const f = line.split('|'); return [f[0], f] as [string, string[]]; }));
  return table;
}
export const daltArtIds = (): string[] => [...rows().keys()];

export function daltArt(id: string): DaltArt | undefined {
  const had = arts.get(id);
  if (had) return had;
  const f = rows().get(id);
  if (!f) return undefined;
  const style = STYLES[f[1][0]];
  const out: DaltArt = {
    id,
    style,
    role: f[1].includes('r'),
    context: f[1].includes('x'),
    ...(f[1].includes('h') ? { hair: true } : {}),
    ...(style === 'person' ? { preset: f[2] } : f[2] ? { image: placeOf(f[2]) } : {}),
    ...(f[3] ? { original: placeOf(f[3]) } : {}),
    ...(f[4] ? { name: f[4] } : {}),
    ...(f[5] ? { twin: f[5] } : {}),
  };
  arts.set(id, out);
  return out;
}

/** The drawing named by a picture's key, and the kit's character asked with « @ ». */
function readKey(key: string): { art?: DaltArt; preset?: string } {
  const [id, preset] = key.slice(DALT.length).split('@');
  return { art: daltArt(id), preset: preset && Object.hasOwn(presets, preset) ? preset : undefined };
}
export const daltArtOfKey = (key: string): DaltArt | undefined => (isDaltKey(key) ? readKey(key).art : undefined);

const swap = (id: string, to: 'person' | 'neutral') => (/\.(person|neutral)$/.test(id) ? id.replace(/(person|neutral)$/, to) : undefined);
/** The same drawing with a person (what a word keeps, so that it can follow the character). */
export const withPerson = (id: string): string => other(id, 'person');
const other = (id: string, to: 'person' | 'neutral'): string => {
  const named = swap(id, to);
  if (named && daltArt(named)?.style === to) return named;
  const twin = daltArt(id)?.twin;
  return twin && daltArt(twin)?.style === to ? twin : id;
};
export const withoutPerson = (id: string): string => other(id, 'neutral');
/** A person whose look can change (the drawing itself, or its version with a person). */
export const canChangeLook = (id: string): boolean => daltArt(withPerson(id))?.style === 'person';

// ── Looks ──

export const LOOK_FIELDS = ['age', 'gender', 'hairStyle', 'headwear', 'glasses', 'beard', 'outfit'] as const;
export const LOOK_COLORS = ['skin', 'hair', 'eyes', 'clothes', 'pants', 'cover', 'checks'] as const;
export type LookField = (typeof LOOK_FIELDS)[number];
/** What a family chooses one by one. `gender` stays in the kit's characters (their eyebrows and lashes) but is never asked (owner's decision, 25 December 2026). */
export type LookChoice = Exclude<LookField, 'gender'>;
export type LookColor = (typeof LOOK_COLORS)[number];

export function encodeLook(a: Avatar): string {
  const at = LOOK_FIELDS.map((k) => (choices[k] as readonly string[]).indexOf(a[k])).join('');
  return `c${at}${a.agal ? 1 : 0}${LOOK_COLORS.map((k) => a.colors[k].slice(1).toLowerCase()).join('')}`;
}

export function decodeLook(look: string | undefined): Avatar | undefined {
  if (!look || !/^c\d{8}[0-9a-f]{42}$/.test(look)) return undefined;
  const a: Record<string, unknown> = { agal: look[8] === '1' };
  for (const [i, k] of LOOK_FIELDS.entries()) {
    const v = (choices[k] as readonly string[])[Number(look[1 + i])];
    if (!v) return undefined;
    a[k] = v;
  }
  a.colors = Object.fromEntries(LOOK_COLORS.map((k, i) => [k, `#${look.slice(9 + i * 6, 15 + i * 6)}`]));
  return avatar(a as never);
}
export const lookOk = (v: unknown): v is string => v === ORIGINAL || v === NEUTRAL || (typeof v === 'string' && !!decodeLook(v));

// ── Hair: the kit's styles, sorted by length ──

export const HAIR_LENGTHS = { none: ['bald'], buzz: ['crop'], short: ['short', 'side', 'coils'], mid: ['bob'], long: ['long', 'pony'] } as const satisfies Record<string, readonly Avatar['hairStyle'][]>;
export type HairLength = keyof typeof HAIR_LENGTHS;
export const HAIR_LENGTH_IDS = Object.keys(HAIR_LENGTHS) as HairLength[];
export const hairLengthOf = (style: Avatar['hairStyle']): HairLength => HAIR_LENGTH_IDS.find((k) => (HAIR_LENGTHS[k] as readonly string[]).includes(style))!;
/** The same character with hair of this length (a style that already has it stays). */
export const withHairLength = (a: Avatar, length: HairLength): Avatar => (hairLengthOf(a.hairStyle) === length ? a : { ...a, hairStyle: HAIR_LENGTHS[length][0] });

/** The grey the kit gives to older people. */
const GREY = '#bec0cd';
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** Grey or white hair. */
export const isGreyHair = (c: string): boolean => { const v = rgb(c); return Math.min(...v) >= 150 && Math.max(...v) - Math.min(...v) <= 24; };
/** The same character at another age: older means grey hair, and back again the colour it had (`before`). */
export function withAge(a: Avatar, age: Avatar['age'], before: string): Avatar {
  if (age === a.age) return a;
  const hair = age === 'senior' ? (isGreyHair(a.colors.hair) ? a.colors.hair : GREY)
    : a.age === 'senior' && isGreyHair(a.colors.hair) ? (isGreyHair(before) ? defaultColors.hair : before) : a.colors.hair;
  return { ...a, age, colors: { ...a.colors, hair } };
}
/** A row of colours with this one in it: it takes the place of the nearest. */
export function shadesWith(row: readonly string[], color: string): string[] {
  if (row.includes(color)) return [...row];
  const c = rgb(color);
  const far = row.map((x) => rgb(x).reduce((n, v, i) => n + (v - c[i]) ** 2, 0));
  const at = far.indexOf(Math.min(...far));
  return row.map((x, i) => (i === at ? color : x));
}
/** Under these, the hair is not seen. */
export const coversHair = (a: Avatar): boolean => a.headwear === 'hijab' || a.headwear === 'ghutra' || a.headwear === 'shemagh';

/** The twelve starting characters of the kit, in its order. */
export const PRESET_IDS = Object.keys(presets);
export const presetAvatar = (id: string): Avatar => avatar(presets[id]);
export { choices as LOOK_CHOICES, defaultColors as LOOK_DEFAULT_COLORS };

// ── What is drawn ──

export type DaltPicture = { kind: 'svg'; id: string; avatar?: Avatar } | { kind: 'image'; id: string; at: [number, number, number]; original?: boolean };

/** What to draw for a key and a look; undefined: not a drawing of the library (a later version's, say). */
export function daltPicture(key: string, look: string = ORIGINAL): DaltPicture | undefined {
  const { art: given, preset } = readKey(key);
  if (!given) return undefined;
  const art = look === NEUTRAL && given.style === 'person' ? daltArt(withoutPerson(given.id))! : given;
  if (art.style !== 'person') return art.image ? { kind: 'image', id: art.id, at: art.image } : { kind: 'svg', id: art.id };
  const chosen = decodeLook(look);
  if (chosen) return { kind: 'svg', id: art.id, avatar: chosen };
  if (art.original && !preset) return { kind: 'image', id: art.id, at: art.original, original: true };
  return { kind: 'svg', id: art.id, avatar: presetAvatar(preset ?? art.preset!) };
}

// ── The child's character ──

export const daltOf = (s: Pick<Settings, 'dalt'>): DaltSettings => s.dalt ?? {};
export const profileLook = (s: Pick<Settings, 'dalt'>): string => daltOf(s).look ?? ORIGINAL;

/** The look the profile gives to a drawing: a role keeps its own character, and « haircut » keeps hair that is seen. */
function followed(art: DaltArt, look: string): string {
  if (look === NEUTRAL) return look;
  if (art.role) return ORIGINAL;
  if (art.hair) {
    const a = decodeLook(look);
    if (a && (a.headwear !== 'none' || a.hairStyle === 'bald')) return ORIGINAL;
  }
  return look;
}

/**
 * A Dālt picture as it is shown: the word's key, with the look of the card (`pic`), of the word (a
 * look kept with its picture), else of the profile.
 */
export function daltSymbol(settings: Pick<Settings, 'dalt'>, key: string, pic?: CellPic, own?: string): SymbolRef {
  const shown = pic?.art && daltArt(pic.art) ? daltKey(pic.art) : key;
  const art = daltArtOfKey(shown);
  if (art?.style !== 'person') return { kind: 'picto', key: shown };
  const look = pic?.fixed && pic.look ? pic.look : own ?? followed(art, pic?.look ?? profileLook(settings));
  return look === ORIGINAL ? { kind: 'picto', key: shown } : { kind: 'picto', key: shown, look };
}

/** The Dālt drawing of one of the app's own words, when this board uses them. */
export function daltDefault(settings: Pick<Settings, 'dalt'>, id: string): string | undefined {
  const d = settings.dalt;
  if (!d?.std || !Object.hasOwn(DALT_WORDS, id) || d.keep?.includes(id)) return undefined;
  return daltKey(DALT_WORDS[id]);
}

/** A card's own picture: only what it says that can be read. */
export function picOf(v: unknown): CellPic | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const p = v as Record<string, unknown>;
  const out: CellPic = {};
  if (lookOk(p.look)) out.look = p.look;
  if (typeof p.art === 'string' && daltArt(p.art)) out.art = p.art;
  if (typeof p.who === 'string' && out.look) out.who = p.who;
  if (p.fixed === true && (out.look || out.art)) out.fixed = true;
  return out.look || out.art ? out : undefined;
}

export const MAX_CHARACTERS = 30;
/** The settings of the pictures and characters: only what can be read; undefined when nothing is left. */
export function daltSettingsOf(v: unknown): DaltSettings | undefined {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return undefined;
  const g = v as Record<string, unknown>;
  const out: DaltSettings = {};
  if (typeof g.std === 'boolean') out.std = g.std;
  if (Array.isArray(g.keep)) out.keep = g.keep.filter((x): x is string => typeof x === 'string');
  if (g.former && typeof g.former === 'object' && !Array.isArray(g.former)) {
    const kept = Object.entries(g.former as Record<string, unknown>).filter((x): x is [string, string] => typeof x[1] === 'string' && x[0] !== '__proto__');
    if (kept.length) out.former = Object.fromEntries(kept);
  }
  if (lookOk(g.look)) out.look = g.look;
  if (Array.isArray(g.chars)) {
    const seen = new Set<string>();
    out.chars = (g.chars as DaltCharacter[])
      .filter((c) => c && typeof c === 'object' && typeof c.id === 'string' && !!c.id && typeof c.name === 'string' && !!decodeLook(c.look) && !seen.has(c.id) && !!seen.add(c.id))
      .slice(0, MAX_CHARACTERS);
  }
  if (typeof g.main === 'string' && out.chars?.some((c) => c.id === g.main)) out.main = g.main;
  return Object.keys(out).length ? out : undefined;
}

// ── Places that show a picture ──

type Place = { concept: string; pic?: CellPic };
/** Every place that shows a word: cards, steps of the sequences, the week and the month. */
export function eachPlace(p: Profile, fn: (place: Place, where: { board?: string }) => void): void {
  for (const b of Object.values(p.boards)) for (const c of b.cells) if (c) fn(c, { board: b.id });
  for (const s of p.schedules) for (const st of s.steps) fn(st, {});
  for (const day of Object.values(p.weekPlan ?? {})) for (const it of day) fn(it, {});
  for (const e of Object.values(p.monthPlan ?? {})) fn(e, {});
}

type KeyOf = (p: Profile, concept: string) => { key?: string; look?: string };

/** The drawing of a place that follows the profile (undefined: chosen by hand, or no person in it). `keyOf`: `wordPicture`. */
function following(p: Profile, place: Place, keyOf: KeyOf): DaltArt | undefined {
  if (place.pic?.fixed) return undefined;
  const word = keyOf(p, place.concept);
  if (!isDaltKey(word.key) || word.look) return undefined;
  const art = daltArtOfKey(word.key);
  return art?.style === 'person' ? art : undefined;
}
/** How many places would be drawn differently if the cards that follow the profile took this look. */
export function countFollowing(p: Profile, look: string, keyOf: KeyOf): number {
  let n = 0;
  eachPlace(p, (place) => {
    const art = following(p, place, keyOf);
    if (art && followed(art, place.pic?.look ?? profileLook(p.settings)) !== followed(art, look)) n++;
  });
  return n;
}

export type LookScope = 'future' | 'linked';

/**
 * The child's look changes (writes on `p`). 'future': every card already placed keeps the drawing
 * it shows; 'linked': the cards that follow the profile take the new one. Cards chosen by hand are
 * left alone in both.
 */
export function applyLook(p: Profile, look: string, main: string | undefined, scope: LookScope, keyOf: KeyOf): void {
  const before = profileLook(p.settings);
  eachPlace(p, (place) => {
    const art = following(p, place, keyOf);
    if (!art) return;
    if (scope === 'linked') {
      if (place.pic) delete place.pic;
    } else if (!place.pic?.look && followed(art, before) !== followed(art, look)) place.pic = { look: followed(art, before) };
  });
  const d: DaltSettings = { ...daltOf(p.settings), look };
  if (main) d.main = main;
  else delete d.main;
  p.settings.dalt = d;
}

/** Whether the original drawings are not already everywhere (cards chosen by hand apart). */
export const canRestore = (p: Profile, keyOf: KeyOf): boolean => profileLook(p.settings) !== ORIGINAL || countFollowing(p, ORIGINAL, keyOf) > 0;

/** Cards drawn by hand with this character. */
export function countWith(p: Profile, who: string): number {
  let n = 0;
  eachPlace(p, (place) => {
    if (place.pic?.fixed && place.pic.who === who) n++;
  });
  return n;
}

/** Removes a character. Nothing drawn changes: the cards and the profile hold the whole look. */
export function removeCharacter(p: Profile, id: string): void {
  const d = { ...daltOf(p.settings) };
  d.chars = (d.chars ?? []).filter((c) => c.id !== id);
  if (d.main === id) delete d.main;
  p.settings.dalt = d;
}

/** Adds a character, or changes the one with this id. `cards`: also redraw the cards made with it. */
export function saveCharacter(p: Profile, c: DaltCharacter, cards = false): void {
  const d = { ...daltOf(p.settings) };
  const chars = [...(d.chars ?? [])];
  const at = chars.findIndex((x) => x.id === c.id);
  if (at < 0) chars.push(c);
  else chars[at] = c;
  p.settings.dalt = { ...d, chars };
  if (cards)
    eachPlace(p, (place) => {
      if (place.pic?.fixed && place.pic.who === c.id) place.pic = { ...place.pic, look: c.look };
    });
}

// ── An earlier board: its standard pictures → Dālt ──

/** The app's own words used on this board that still have their former picture and have a Dālt one. */
export function replaceable(p: Profile): string[] {
  if (p.settings.symbolSet === 'emoji') return [];
  const used = new Set<string>();
  eachPlace(p, (place) => used.add(place.concept));
  for (const b of Object.values(p.boards)) used.add(b.concept);
  return [...used].filter((id) => Object.hasOwn(DALT_WORDS, id) && !p.overrides[id]?.symbol && !p.customConcepts[id] && !daltDefault(p.settings, id));
}

/** Takes the Dālt picture for these words only; every other word of the app keeps the former one. */
export function useDaltFor(p: Profile, ids: string[]): void {
  const d = daltOf(p.settings);
  const taken = new Set(ids);
  const keep = Object.keys(DALT_WORDS).filter((id) => !taken.has(id) && !daltDefault(p.settings, id));
  const out: DaltSettings = { ...d, std: true };
  if (keep.length) out.keep = keep;
  else delete out.keep;
  p.settings.dalt = out;
}

/** Back to the former pictures: the app's own words, and those of earlier activities and folders. */
export function undoDalt(p: Profile): void {
  const { keep: _keep, former, ...d } = daltOf(p.settings);
  for (const [id, key] of Object.entries(former ?? {})) {
    const o = p.overrides[id];
    // Another picture chosen since then stays.
    if (o?.symbol?.kind === 'picto' && isDaltKey(o.symbol.key)) p.overrides[id] = { ...o, symbol: { kind: 'picto', key } };
  }
  // The day the family takes the Dālt pictures again, these words take them too.
  if (former) p.migrations = p.migrations?.filter((m) => m !== 'daltBoards');
  p.settings.dalt = { ...d, std: false };
}

/** A board that comes from someone else keeps no character, no name and no look of theirs. */
export function withoutCharacters(p: Profile): void {
  const d = p.settings.dalt;
  if (d) p.settings.dalt = { ...(d.std !== undefined ? { std: d.std } : {}), ...(d.keep ? { keep: d.keep } : {}) };
  eachPlace(p, (place) => stripPic(place));
  for (const o of Object.values(p.overrides)) if (o?.symbol) o.symbol = plainPicture(o.symbol);
}

/** Of these drawings, one of each as the profile shows them: « boire » with seven people is one drawing once they are all the child. */
export function distinctFor(settings: Pick<Settings, 'dalt'>, ids: string[]): string[] {
  const seen = new Set<string>();
  return ids.filter((id) => {
    const art = daltArt(id);
    const pic = art && daltPicture(daltKey(id), followed(art, profileLook(settings)));
    if (!pic) return false;
    const as = pic.kind === 'image' ? `${pic.id}${pic.original ? '-o' : ''}` : `${daltArt(pic.id)?.name ?? pic.id} ${pic.avatar ? encodeLook(pic.avatar) : ''}`;
    return !seen.has(as) && !!seen.add(as);
  });
}

/** A word's picture without a person's own look (the neutral version may stay). */
export function plainPicture(s: SymbolRef): SymbolRef {
  return s.kind === 'picto' && s.look && s.look !== NEUTRAL ? { kind: 'picto', key: s.key } : s;
}

/** A card received from someone: the precise drawing may stay, never a person's look. */
export function stripPic(place: { pic?: CellPic }): void {
  if (!place.pic) return;
  const art = place.pic.art;
  if (art && daltArt(art)) place.pic = { art, fixed: true };
  else delete place.pic;
}

/**
 * Two devices changed the characters at the same time (src/lib/merge.ts): each character is merged by
 * itself, the default one as a whole. `lost`: something both changed differently, theirs kept.
 */
export function mergeDalt(base: DaltSettings | undefined, ours: DaltSettings | undefined, theirs: DaltSettings | undefined): { value: DaltSettings | undefined; lost: boolean } {
  const [b, o, t] = [base ?? {}, ours ?? {}, theirs ?? {}];
  const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y);
  let lost = false;
  const pick = <T,>(x: T, y: T, z: T): T => {
    if (same(y, x) || same(y, z)) return z;
    if (same(z, x)) return y;
    lost = true;
    return z;
  };
  const byId = (d: DaltSettings) => new Map((d.chars ?? []).map((c) => [c.id, c]));
  const [bc, oc, tc] = [byId(b), byId(o), byId(t)];
  const chars = [...new Set([...tc.keys(), ...oc.keys()])].map((id) => pick(bc.get(id), oc.get(id), tc.get(id))).filter((c): c is DaltCharacter => !!c);
  // The look and the character it comes from go together; so do the starting pictures and what they keep.
  const [look, main] = pick([b.look, b.main], [o.look, o.main], [t.look, t.main]);
  const [std, keep, former] = pick([b.std, b.keep, b.former] as const, [o.std, o.keep, o.former] as const, [t.std, t.keep, t.former] as const);
  return { value: daltSettingsOf({ std, keep, former, look, main, ...(b.chars || o.chars || t.chars ? { chars } : {}) }), lost };
}

export const newCharacterId = (): string => `ch${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
