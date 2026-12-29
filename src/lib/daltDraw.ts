/** Draws a Dālt picture: a person as SVG (made on the device), an object from the offline packs. */
import { DALT_PACKS } from '../data/daltLibrary';
import { avatar, drawSVG, presets } from '../dalt/kit/characters';
import { dessiner } from '../dalt/kit/dessiner';
import { daltArt, daltPicture, encodeLook, LOOK_CHOICES, LOOK_FIELDS, type Avatar, type DaltPicture, type LookColor, type LookField } from './dalt';
import { base64ToBytes, bytesToBase64 } from './base64';
import { bytesToImageUri, readAssetText } from './platform';

/**
 * Drawings with two people where the kit draws both with the same character: which part of the
 * drawing is the other person. (Elsewhere the kit already gives them hair and clothes of their own.)
 * Checked by dalt.test.ts, for the lots to come too.
 */
export const COMPANIONS: Record<string, number> = {
  'n09.follow.person': 0,
  'n15.approach.person.person': 1,
  'n15.distance.person.person': 1,
  'n17.train.person': 4,
  'n21.together.person': 1,
  'n24.take.child.person': 1,
  'n27.carer.person': 0,
  'n27.ignore.person': 0,
  'n33.auxiliaire.person': 3,
};
const CHILD = encodeLook(avatar(presets.child));
/** Drawn by the kit's newest version of this drawing, else by its general code. */
export function kitSvg(artId: string, a: Avatar | undefined, instance: string): string {
  // « x »: these versions want a title; it is never shown. The other person of these scenes is the kit's « child »: another one beside that very child.
  const view = a ? { avatar: a, ...(encodeLook(a) === CHILD ? { partenaire: 'school' } : {}) } : {};
  return dessiner(artId, view, 'x', instance) ?? drawSVG(daltArt(artId)?.name ?? artId, a, '', instance);
}
const COMPANION_CLOTHES = '#ff9826';
/** The other person beside a character: nothing of what makes the character recognisable (scarf, glasses, beard, haircut). */
function companionOf(a: Avatar): Avatar {
  return avatar({
    age: a.age === 'senior' ? 'adult' : a.age,
    hairStyle: a.hairStyle === 'short' && a.headwear === 'none' ? 'side' : 'short',
    colors: { skin: a.colors.skin, hair: a.age === 'senior' ? '#583637' : a.colors.hair, pants: a.colors.pants, clothes: a.colors.clothes === COMPANION_CLOTHES ? '#1487e7' : COMPANION_CLOTHES },
  });
}

/** The parts of a drawing, one after the other: what is around them, and each part's text. */
function layers(svg: string): { before: string; parts: string[]; after: string } {
  // <g data-part="action"><g data-part="position" …> … the parts … </g></g></svg>
  const from = svg.indexOf('>', svg.indexOf('<g', svg.indexOf('data-part="action"'))) + 1;
  const parts: string[] = [];
  let depth = 0;
  let start = from;
  const tag = /<(\/?)[a-zA-Z]+[^>]*?(\/?)>/g;
  tag.lastIndex = from;
  for (let m = tag.exec(svg); m; m = tag.exec(svg)) {
    if (m[1]) depth--;
    else if (!m[2]) depth++;
    if (depth < 0) break;
    if (depth === 0) {
      parts.push(svg.slice(start, tag.lastIndex));
      start = tag.lastIndex;
    }
  }
  return { before: svg.slice(0, from), parts, after: svg.slice(start) };
}

/** A drawing with a chosen character: the other person of the scene keeps a look of their own. */
export function drawWith(artId: string, a: Avatar, instance: string): string {
  const svg = kitSvg(artId, a, instance);
  const at = COMPANIONS[artId];
  if (at === undefined) return svg;
  const mine = layers(svg);
  const theirs = layers(kitSvg(artId, companionOf(a), instance));
  mine.parts[at] = theirs.parts[at];
  return mine.before + mine.parts.join('') + mine.after;
}

const svgs = new Map<string, string>();
const MAX_SVG = 600;
let seq = 0;

/** The drawing as SVG text; the same text for the same drawing and look. */
export function daltSvg(pic: Extract<DaltPicture, { kind: 'svg' }>, look = ''): string {
  const key = `${pic.id} ${look}`;
  let svg = svgs.get(key);
  if (!svg) {
    // The name of the drawing is not said twice: the card has its own label.
    const instance = `d${++seq}`;
    svg = (pic.avatar && look.startsWith('c') ? drawWith(pic.id, pic.avatar, instance) : kitSvg(pic.id, pic.avatar, instance)).replace(/<title>[^<]*<\/title>/, '').replace(' role="img"', '');
    if (svgs.size >= MAX_SVG) svgs.delete(svgs.keys().next().value!);
    svgs.set(key, svg);
  }
  return svg;
}
export const svgUri = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

const packs = new Map<number, Promise<Uint8Array>>();
function pack(n: number): Promise<Uint8Array> {
  let p = packs.get(n);
  if (!p) {
    p = readAssetText(DALT_PACKS[n]).then(base64ToBytes);
    p.catch(() => packs.delete(n));
    packs.set(n, p);
    // The starting boards' pack (0) stays; the others are forgotten, the oldest first.
    if (packs.size > 14) for (const k of packs.keys()) if (k !== 0 && k !== n) { packs.delete(k); break; }
  }
  return p;
}

export async function daltBytes(pic: Extract<DaltPicture, { kind: 'image' }>): Promise<Uint8Array> {
  const [n, from, length] = pic.at;
  return (await pack(n)).slice(from, from + length);
}

export async function daltImageUri(pic: Extract<DaltPicture, { kind: 'image' }>): Promise<string> {
  return bytesToImageUri(await daltBytes(pic), `dalt-${pic.id}${pic.original ? '-o' : ''}-${pic.at[2]}`);
}

/** As a `data:` address (printing, the export to another app). */
export async function daltDataUrl(key: string, look?: string): Promise<string | undefined> {
  const pic = daltPicture(key, look);
  if (!pic) return undefined;
  if (pic.kind === 'svg') return svgUri(daltSvg(pic, look));
  return `data:image/webp;base64,${bytesToBase64(await daltBytes(pic))}`;
}

/** The picture's file: its bytes and kind. */
export async function daltFile(key: string, look?: string): Promise<{ bytes: Uint8Array; type: 'svg' | 'webp' } | undefined> {
  const pic = daltPicture(key, look);
  if (!pic) return undefined;
  if (pic.kind === 'svg') return { bytes: new TextEncoder().encode(daltSvg(pic, look)), type: 'svg' };
  return { bytes: await daltBytes(pic), type: 'webp' };
}

const shown = new Map<string, (LookField | LookColor)[]>();
/**
 * What this drawing cannot show of a character (its beard from behind, its trousers behind a table):
 * each setting is changed in turn, and the drawing compared. Said in the editor, never hidden.
 */
export function hiddenParts(artId: string, a: Avatar): (LookField | LookColor)[] {
  const key = `${artId} ${encodeLook(a)}`;
  const had = shown.get(key);
  if (had) return had;
  const draw = (x: Avatar) => kitSvg(artId, x, 'q');
  const now = draw(a);
  // The other values of a setting are tried until one changes the drawing.
  const fields = LOOK_FIELDS.filter((k) => k !== 'gender' && (LOOK_CHOICES[k] as readonly string[]).every((v) => draw({ ...a, [k]: v } as Avatar) === now));
  const colors = (['skin', 'hair', 'eyes', 'clothes', 'pants'] as const).filter((k) => draw({ ...a, colors: { ...a.colors, [k]: a.colors[k] === '#123456' ? '#654321' : '#123456' } }) === now);
  const out = [...fields, ...colors];
  if (shown.size > 200) shown.clear();
  shown.set(key, out);
  return out;
}
