/**
 * Offline pictogram library bundled with the app (about 24,000 pictograms from open libraries
 * that are free for commercial use: Mulberry, OpenMoji, Fluent, Noto, Twemoji, Health Icons,
 * Material Symbols, Phosphor, Lucide, Tabler — see docs/PICTOGRAM-LICENSES.md).
 * Used to find a picture when the family creates a word or an activity board, with or without internet.
 */
import { PICTO_LIBRARIES } from '../data/pictoLibraries';
import { PICTO_INDEX, PICTO_PACKS } from '../data/pictoLibrary';
import type { SymbolRef } from '../model/types';
import { base64ToBytes, bytesToBase64 } from './base64';
import { DALT, daltPicture, isDaltKey } from './dalt';
import { daltDataUrl, daltFile, daltImageUri, daltSvg, svgUri } from './daltDraw';
import { daltItem, loadDaltIndex, withDalt } from './daltSearch';
import { saveMediaBytes } from './media';
import { prepareIndex, type PreparedIndex } from './pictoSearch';
import { bytesToImageUri, readAssetText } from './platform';

export { base64ToBytes, bytesToBase64 };

let library: Promise<PreparedIndex> | null = null;
let ready: PreparedIndex | undefined;

export function loadPictoLibrary(): Promise<PreparedIndex> {
  if (!PICTO_PACKS.length) return Promise.reject(new Error('library not built'));
  // The Dālt words come first: at equal match, every choice the app makes takes them.
  library ??= Promise.all([readAssetText(PICTO_INDEX), loadDaltIndex()])
    .then(([text, dalt]) => (ready = prepareIndex(withDalt(JSON.parse(text), dalt))))
    .catch((e) => {
      library = null;
      throw e;
    });
  return library;
}

const packs = new Map<number, Promise<Uint8Array>>();
function pack(n: number): Promise<Uint8Array> {
  let p = packs.get(n);
  if (!p) {
    p = readAssetText(PICTO_PACKS[n]).then(base64ToBytes);
    p.catch(() => packs.delete(n));
    packs.set(n, p);
    // Keep memory bounded: forget the oldest packs.
    if (packs.size > 16) packs.delete(packs.keys().next().value!);
  }
  return p;
}

async function bytesOf(id: number): Promise<Uint8Array | undefined> {
  const lib = await loadPictoLibrary();
  const it = lib.byId.get(id);
  if (!it) return undefined;
  const buf = await pack(it[1]);
  return buf.slice(it[2], it[2] + it[3]);
}

/** The key of a pictogram already listed on screen (the library is then read). */
export const pictoKeyNow = (id: number): string | undefined => ready?.byId.get(id)?.[10];

export async function pictoImageUri(id: number): Promise<string | undefined> {
  if (daltItem(id)) return pictoImageUriByKey((await loadPictoLibrary()).byId.get(id)![10]!);
  const bytes = await bytesOf(id);
  return bytes ? bytesToImageUri(bytes, `p${id}`) : undefined;
}

/** Same, by the pictogram's stable key (`library/name`). */
export async function pictoImageUriByKey(key: string, look?: string): Promise<string | undefined> {
  if (isDaltKey(key)) {
    const pic = daltPicture(key, look);
    return !pic ? undefined : pic.kind === 'svg' ? svgUri(daltSvg(pic, look)) : daltImageUri(pic);
  }
  const lib = await loadPictoLibrary();
  const id = lib.byKey.get(key);
  return id === undefined ? undefined : pictoImageUri(id);
}

/** The picture's bytes (WebP), by the pictogram's stable key; undefined when the library has none. */
export async function pictoBytesByKey(key: string, look?: string): Promise<Uint8Array | undefined> {
  if (isDaltKey(key)) return (await daltFile(key, look))?.bytes;
  const lib = await loadPictoLibrary();
  const id = lib.byKey.get(key);
  return id === undefined ? undefined : bytesOf(id);
}

/**
 * A library pictogram chosen for a word, as the word keeps it: its stable key (`library/name`),
 * never a copy in the media store (a copy is a file of this device only, which then has to travel
 * through the account; the key is the same picture on every device, offline). Falls back to a
 * copy only for an entry of the library that has no key (none today).
 */
export async function pictoRef(id: number): Promise<SymbolRef | undefined> {
  const lib = await loadPictoLibrary();
  const key = lib.byId.get(id)?.[10];
  if (key) return { kind: 'picto', key };
  const bytes = await bytesOf(id);
  return bytes ? { kind: 'media', name: await saveMediaBytes(bytes, 'webp') } : undefined;
}

/** A library pictogram as a `data:` address (printing on a tablet cannot read the app's own files). */
export async function pictoDataUrlByKey(key: string, look?: string): Promise<string | undefined> {
  if (isDaltKey(key)) return daltDataUrl(key, look);
  const bytes = await pictoBytesByKey(key);
  return bytes ? `data:image/webp;base64,${bytesToBase64(bytes)}` : undefined;
}

/** Where a library pictogram comes from, kept with the word: "Mulberry Symbols — CC BY-SA 4.0". */
export async function pictoCredit(id: number): Promise<string | undefined> {
  const lib = await loadPictoLibrary();
  if (lib.byId.get(id)?.[10]?.startsWith(DALT)) return 'Dālt';
  const info = PICTO_LIBRARIES.find((l) => l.id === lib.raw.libs?.[lib.byId.get(id)?.[9] ?? -1]);
  return info ? `${info.name} — ${info.license.split(' (')[0]}` : undefined;
}

export async function pictoLabels(id: number): Promise<{ fr?: string; en?: string; ar?: string }> {
  const lib = await loadPictoLibrary();
  const it = lib.byId.get(id);
  return { fr: it?.[4][0], en: it?.[5][0], ar: it?.[6][0] };
}
