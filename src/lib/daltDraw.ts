/** Draws a Dālt picture: a person as SVG (made on the device), an object from the offline packs. */
import { DALT_PACKS } from '../data/daltLibrary';
import { drawSVG } from '../dalt/kit/characters';
import { daltArt, daltPicture, encodeLook, LOOK_CHOICES, LOOK_FIELDS, type Avatar, type DaltPicture, type LookColor, type LookField } from './dalt';
import { base64ToBytes, bytesToBase64 } from './base64';
import { bytesToImageUri, readAssetText } from './platform';

const svgs = new Map<string, string>();
const MAX_SVG = 600;
let seq = 0;

/** The drawing as SVG text; the same text for the same drawing and look. */
export function daltSvg(pic: Extract<DaltPicture, { kind: 'svg' }>, look = ''): string {
  const key = `${pic.id} ${look}`;
  let svg = svgs.get(key);
  if (!svg) {
    // The name of the drawing is not said twice: the card has its own label.
    svg = drawSVG(daltArt(pic.id)?.name ?? pic.id, pic.avatar, '', `d${++seq}`).replace(/<title>[^<]*<\/title>/, '').replace(' role="img"', '');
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
  const draw = (x: Avatar) => drawSVG(daltArt(artId)?.name ?? artId, x, '', 'q');
  const now = draw(a);
  // The other values of a setting are tried until one changes the drawing.
  const fields = LOOK_FIELDS.filter((k) => (LOOK_CHOICES[k] as readonly string[]).every((v) => draw({ ...a, [k]: v } as Avatar) === now));
  const colors = (['skin', 'hair', 'eyes', 'clothes', 'pants'] as const).filter((k) => draw({ ...a, colors: { ...a.colors, [k]: a.colors[k] === '#123456' ? '#654321' : '#123456' } }) === now);
  const out = [...fields, ...colors];
  if (shown.size > 200) shown.clear();
  shown.set(key, out);
  return out;
}
