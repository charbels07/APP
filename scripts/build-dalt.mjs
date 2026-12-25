/**
 * The Dālt pictogram library: reads the kit's lots (one folder per level, each with `catalog.json`,
 * `assets/` and `src/`), and writes what the app ships.
 *
 *   npm run build:dalt -- --kit "/path/to/the/unzipped/kit"     (a folder of lots, or one lot)
 *   npm run build:dalt                                          (only rebuilds the tables)
 *
 * Lots are kept one by one (`pictograms/dalt/lots/<packId>.json`): a later lot is added to those
 * already here, by its `packId`. A lot already here is left alone; one that comes back changed is
 * refused unless `--replace` is given. A word or a drawing that two lots share stops the build.
 *
 * Output:
 *   assets/dalt/<packId>_<n>.pack the drawings that are images (WebP, base64 text), a few files per lot
 *   assets/dalt/starter.pack      those the starting boards show (read first, in one file)
 *   assets/dalt/catalog.pidx      the words, in the kit's four languages, for the search
 *   src/data/daltLibrary.ts       the files shipped with the app
 *   src/data/daltArts.ts          one line per drawing: how to draw it
 *   src/dalt/kit/                 the kit's own search and character drawing, untouched
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const store = join(root, 'pictograms/dalt');
const lotsDir = join(store, 'lots');
const out = join(root, 'assets/dalt');
const vendored = join(root, 'src/dalt/kit');
const SIZE = 256;
/** A pack is read whole to show one image: kept small (bytes, before base64). */
const PACK_BYTES = 300_000;
const arg = (name) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? undefined : process.argv[i + 1];
};
const replace = process.argv.includes('--replace');
for (const d of [lotsDir, out, vendored]) mkdirSync(d, { recursive: true });
const readJson = (f, fallback) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback);

// ── 1. Lots of the kit → our own copy, one by one ──
const packsFile = join(store, 'packs.json');
/** packId → where each image is in its pack: { files, items: { artId: [file, offset, length] }, originals: {…} } */
const packs = readJson(packsFile, {});
const kit = arg('--kit');
if (kit) {
  const base = resolve(kit);
  const folders = existsSync(join(base, 'catalog.json'))
    ? [base]
    : readdirSync(base).sort().map((d) => join(base, d)).filter((d) => existsSync(join(d, 'catalog.json')));
  if (!folders.length) throw new Error(`No lot (catalog.json) in ${base}`);
  let newest;
  for (const dir of folders) {
    const lot = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'));
    const id = lot.packId ?? `dalt.${lot.version ?? 'base'}`;
    if (!/^[a-z0-9.-]+$/.test(id)) throw new Error(`Unexpected lot name: ${id}`);
    if (existsSync(join(dir, 'src/characters.js')) && (!newest || parseFloat(lot.version) > parseFloat(newest.version))) newest = { dir, version: lot.version };
    const text = JSON.stringify(lot);
    const file = join(lotsDir, `${id}.json`);
    if (existsSync(file)) {
      if (readFileSync(file, 'utf8') === text && packs[id]) continue;
      if (!replace) throw new Error(`${id} is already here and has changed: run again with --replace to accept the new version.`);
    }
    // The images of this lot, one after the other.
    const files = [[]];
    let at = 0;
    const take = async (rel) => {
      if (at > PACK_BYTES) {
        files.push([]);
        at = 0;
      }
      const buf = await sharp(join(dir, rel)).resize(SIZE, SIZE, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 78, alphaQuality: 85, effort: 4 }).toBuffer();
      const place = [files.length - 1, at, buf.length];
      files[files.length - 1].push(buf);
      at += buf.length;
      return place;
    };
    const entry = { items: {}, originals: {} };
    for (const a of lot.assets ?? []) {
      if (!a.vector && !a.character) entry.items[a.id] = await take(a.file);
      if (a.original) entry.originals[a.id] = await take(a.original.file);
    }
    for (const f of readdirSync(out)) if (f.startsWith(`${id}_`)) unlinkSync(join(out, f));
    files.forEach((list, n) => list.length && writeFileSync(join(out, `${id}_${n}.pack`), Buffer.concat(list).toString('base64')));
    packs[id] = { files: files.filter((l) => l.length).length, ...entry };
    writeFileSync(file, text);
    console.log(`+ ${id}: ${lot.concepts?.length ?? 0} words, ${lot.assets?.length ?? 0} drawings, ${files.flat().length} images`);
  }
  // The newest lot's code draws every earlier character too (checked below).
  const mark = readJson(join(store, 'kit-version.json'), { version: '0' });
  if (newest && (parseFloat(newest.version) > parseFloat(mark.version) || replace)) {
    for (const f of ['search.js', 'search.d.ts', 'characters.js', 'characters.d.ts']) writeFileSync(join(vendored, f), readFileSync(join(newest.dir, 'src', f)));
    writeFileSync(join(store, 'kit-version.json'), JSON.stringify({ version: newest.version }) + '\n');
  }
  writeFileSync(packsFile, JSON.stringify(packs) + '\n');
}

// ── 2. One catalogue ──
const { mergePacks } = await import(pathToFileURL(join(vendored, 'search.js')).href);
const { drawSVG, presetForArt, presets } = await import(pathToFileURL(join(vendored, 'characters.js')).href);
const lots = readdirSync(lotsDir).filter((f) => f.endsWith('.json')).map((f) => readJson(join(lotsDir, f)));
lots.sort((a, b) => (a.concepts?.length && !b.concepts?.length ? -1 : 0) || parseFloat(a.version) - parseFloat(b.version));
const db = mergePacks(lots[0], ...lots.slice(1));
const lotOf = new Map(lots.flatMap((l) => (l.assets ?? []).map((a) => [a.id, l.packId ?? `dalt.${l.version ?? 'base'}`])));

// ── 3. How to draw each one ──
const roles = readJson(join(store, 'roles.json'), { concepts: [], presets: {} });
const roleArts = new Set();
for (const id of roles.concepts) {
  const c = db.concepts.find((x) => x.id === id);
  if (!c) throw new Error(`roles.json names a word that is not in the kit: ${id}`);
  for (const v of c.variants) roleArts.add(v);
}
const wordMap = readJson(join(store, 'word-map.json'), { words: {}, situations: {} });
const presetIds = Object.keys(presets);
const STYLE = { neutral: 'n', person: 'p', object: 'o', symbol: 's' };
/** « n07.teacher.person@woman »: this drawing, with another of the kit's characters. */
const artOf = (x) => x.art?.split('@')[0];
const starterArts = new Set(Object.values(wordMap.words).map(artOf).filter(Boolean));
const byArt = new Map(db.assets.map((a) => [a.id, a]));
for (const x of [...Object.values(wordMap.words), ...Object.values(wordMap.situations)]) {
  if (x.art && !byArt.has(artOf(x))) throw new Error(`word-map.json names a drawing that is not in the kit: ${x.art}`);
  if (x.art?.includes('@') && !presetIds.includes(x.art.split('@')[1])) throw new Error(`word-map.json: unknown character in ${x.art}`);
}

const packNames = ['starter', ...lots.flatMap((l) => {
  const id = l.packId ?? `dalt.${l.version ?? 'base'}`;
  return Array.from({ length: packs[id]?.files ?? 0 }, (_, n) => `${id}_${n}`);
})];
const bytes = new Map();
const packBytes = (id) => {
  if (!bytes.has(id)) bytes.set(id, Buffer.from(readFileSync(join(out, `${id}.pack`), 'utf8'), 'base64'));
  return bytes.get(id);
};
const starter = [];
let starterAt = 0;
const place = (a, where) => {
  const lot = lotOf.get(a.id);
  const at = packs[lot]?.[where]?.[a.id];
  if (!at) throw new Error(`No image for ${a.id}`);
  const [n, from, length] = at;
  const file = `${lot}_${n}`;
  if (!starterArts.has(a.id)) return [packNames.indexOf(file), from, length].join(',');
  starter.push(packBytes(file).subarray(from, from + length));
  starterAt += length;
  return [0, starterAt - length, length].join(',');
};
const lines = [];
for (const a of db.assets) {
  let how = '';
  let preset = '';
  if (a.vector) {
    if (a.vector !== a.id) throw new Error(`${a.id}: unexpected vector name`);
    drawSVG(a.vector, undefined, '', 'x');
  } else if (a.character) {
    preset = roles.presets[a.id] ?? a.character.preset ?? presetForArt(a.id);
    if (!presetIds.includes(preset)) throw new Error(`${a.id}: unknown character ${preset}`);
    // `.person` is always said: a pose whose own name ends in « person » (n15.approach.person) is
    // read wrongly without it.
    drawSVG(a.id.endsWith('.person') ? `${a.character.pose}.person` : a.character.pose, presets[preset], '', 'x');
    if (`${a.character.pose}.person` !== a.id && a.character.pose !== a.id) throw new Error(`${a.id}: unexpected pose ${a.character.pose}`);
  } else how = place(a, 'items');
  // id | style (+ « r »: a role, « x »: an example in a situation) | character or image | original image
  lines.push([a.id, STYLE[a.style] + (roleArts.has(a.id) ? 'r' : '') + (a.scope === 'context' ? 'x' : ''), preset || how, a.original ? place(a, 'originals') : ''].join('|').replace(/\|+$/, ''));
}
writeFileSync(join(out, 'starter.pack'), Buffer.concat(starter).toString('base64'));

// ── 4. The words, for the search ──
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const slim = {
  v: db.version,
  concepts: db.concepts.map(({ speech, ...c }) => (same(speech, c.label) ? c : { ...c, speech })),
  assets: db.assets.map((a) => [a.id, a.style, a.scope, a.thoughtBubble, a.status, a.caption, a.terms, a.localWord ?? 0]),
};
writeFileSync(join(out, 'catalog.pidx'), JSON.stringify(slim));

const conceptOf = {};
for (const c of db.concepts) for (const v of c.variants) conceptOf[v] = c.id;
writeFileSync(
  join(root, 'src/data/daltArts.ts'),
  `// GENERATED by scripts/build-dalt.mjs — do not edit by hand.
/* eslint-disable */
/** One line per Dālt drawing: id | style | character or image (pack, offset, length) | original image. */
export const DALT_ARTS = ${JSON.stringify(lines.join('\n'))};
export const DALT_COUNTS = { words: ${db.concepts.length}, drawings: ${db.assets.length}, version: ${JSON.stringify(db.version ?? '')} };
`,
);
// Apart from the list above: the pure parts of the app read the list without the files.
writeFileSync(
  join(root, 'src/data/daltLibrary.ts'),
  `// GENERATED by scripts/build-dalt.mjs — do not edit by hand.
export const DALT_CATALOG: number = require('../../assets/dalt/catalog.pidx');
export const DALT_PACKS: number[] = [
${packNames.map((p) => `  require('../../assets/dalt/${p}.pack'),`).join('\n')}
];
`,
);

// ── 5. The app's own words → their Dālt drawing (reviewed by hand in word-map.json) ──
for (const x of [...Object.values(wordMap.words), ...Object.values(wordMap.situations)]) if (x.maybe && !byArt.has(x.maybe)) throw new Error(`word-map.json names a drawing that is not in the kit: ${x.maybe}`);
const chosen = Object.fromEntries(Object.entries(wordMap.words).filter(([, x]) => x.status === 'confirmed').map(([k, x]) => [k, x.art]));
const situ = Object.fromEntries(Object.entries(wordMap.situations).filter(([, x]) => x.status === 'confirmed').map(([k, x]) => [k, x.art]));
// A word with several meanings, where the drawing shows another one than the app needs.
const unsure = [...new Set(Object.entries(wordMap.situations).filter(([, x]) => x.status === 'review' && x.maybe).map(([k, x]) => `${k.split('#')[0]}|${x.maybe}`))].sort();
writeFileSync(
  join(root, 'src/data/daltWords.ts'),
  `// GENERATED by scripts/build-dalt.mjs from pictograms/dalt/word-map.json — do not edit by hand.
/** The Dālt drawing of each of the app's own words whose meaning was checked. The others keep their picture. */
export const DALT_WORDS: Record<string, string> = ${JSON.stringify(chosen, null, 2)};

/** The words of the situations and of the suggested folders ("couper#mulberry/cut_,_to"), same rule. */
export const DALT_SITUATION_WORDS: Record<string, string> = ${JSON.stringify(situ, null, 2)};

/** « word|drawing »: the drawing has this name but may show another meaning. Never taken by itself (the search still finds it). */
export const DALT_UNSURE: string[] = ${JSON.stringify(unsure, null, 2)};
`,
);
console.log(`${db.concepts.length} words, ${db.assets.length} drawings, ${lots.length} lots; ${Object.keys(chosen).length} of the app's words and ${Object.keys(situ).length} situation words with a Dālt drawing`);
