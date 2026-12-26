/**
 * The Dālt pictogram library: reads the kit's lots (one folder per level, each with `catalog.json`,
 * `assets/` and `src/`), and writes what the app ships.
 *
 *   npm run build:dalt -- --kit "/path/to/the/unzipped/kit"     (a folder of lots, or one lot)
 *   npm run build:dalt -- --add "/path/to/Dalt-CAA-Ajout-78"    (an addition: `ajout-78.json`, `complements-svg.json`, `moteur/`)
 *   npm run build:dalt                                          (only rebuilds the tables)
 *
 * Lots are kept one by one (`pictograms/dalt/lots/<packId>.json`): a later lot is added to those
 * already here, by its `packId`. An addition becomes a lot of its own, with only what is missing: the SVG copies of
 * drawings already here are left out (same drawings, 79 MB instead of the 30 MB of images).
 * A lot already here is left alone; one that comes back changed is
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
/** An addition of the owner's → a lot in the same format, without what the lots here already have. */
function additionToLot(dir) {
  const add = readJson(join(dir, 'ajout-78.json'));
  const more = readJson(join(dir, 'complements-svg.json'), { assets: [], liens: [] });
  if (!add) throw new Error(`No ajout-78.json in ${dir}`);
  const id = `dalt.add.${parseInt(add.assets.reduce((n, a) => Math.max(n, /^n(\d+)\./.exec(a.id)?.[1] ?? 0), 0), 10)}`;
  const others = readdirSync(lotsDir).filter((f) => f.endsWith('.json') && f !== `${id}.json`).map((f) => readJson(join(lotsDir, f)));
  const arts = new Set(others.flatMap((l) => (l.assets ?? []).map((a) => a.id)));
  const known = new Map(others.flatMap((l) => (l.concepts ?? []).map((c) => [c.id, c])));
  const langs = ['fr', 'en', 'ar', 'ar-LB'];
  const none = () => Object.fromEntries(langs.map((l) => [l, []]));
  const uniq = (list) => [...new Set(list)];
  const concepts = [];
  const extend = [];
  const had = new Set();
  const take = (c, label) => {
    had.add(c.id);
    const old = known.get(c.id);
    const words = Object.fromEntries(langs.map((l) => [l, uniq([label[l], c.label[l], ...(c.terms?.[l] ?? [])]).filter((w) => w !== (old ?? { label }).label[l])]));
    if (!old) return concepts.push({ id: c.id, label, speech: c.appLabel || !c.speech ? label : c.speech, terms: words, related: c.related ?? none(), category: c.category ?? 'core', ...(c.usage ? { usage: c.usage } : {}), variants: c.variants, status: c.status ?? 'draft' });
    const variants = c.variants.filter((v) => !old.variants.includes(v));
    const terms = Object.fromEntries(langs.map((l) => [l, words[l].filter((w) => !old.terms[l].includes(w))]).filter(([, list]) => list.length));
    if (variants.length || Object.keys(terms).length) extend.push({ id: c.id, ...(variants.length ? { variants } : {}), terms });
  };
  // The word as the app says it (« encore », not « plus »): the other one stays findable.
  for (const c of add.concepts) take(c, c.appLabel ?? c.label);
  // The words of the pilot lot, never delivered alone: their drawings and four languages are here. The first drawing is a general one.
  const byId = new Map([...add.assets, ...more.assets].map((a) => [a.id, a]));
  for (const c of more.liens) if (!had.has(c.conceptId) && !known.has(c.conceptId)) take({ id: c.conceptId, label: c.label, variants: c.variants, ...(byId.get(c.variants[0])?.scope === 'general' ? {} : {}) }, c.label);
  for (const c of concepts) if (byId.get(c.variants[0])?.scope !== 'general') c.specific = true;
  const used = new Set([...concepts, ...extend].flatMap((c) => c.variants ?? []));
  const assets = [...byId.values()].filter((a) => used.has(a.id) && !arts.has(a.id));
  return { schemaVersion: 1, version: `${id.split('.').pop()}.0.0`, packId: id, languages: langs, concepts, ...(extend.length ? { extend } : {}), assets };
}
const kit = arg('--kit') ?? arg('--add');
if (kit) {
  const base = resolve(kit);
  const adding = process.argv.includes('--add');
  const folders = adding || existsSync(join(base, 'catalog.json'))
    ? [base]
    : readdirSync(base).sort().map((d) => join(base, d)).filter((d) => existsSync(join(d, 'catalog.json')));
  if (!folders.length) throw new Error(`No lot (catalog.json) in ${base}`);
  let newest;
  for (const dir of folders) {
    const lot = adding ? additionToLot(dir) : JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'));
    const src = adding ? 'moteur' : 'src';
    const id = lot.packId ?? `dalt.${lot.version ?? 'base'}`;
    if (!/^[a-z0-9.-]+$/.test(id)) throw new Error(`Unexpected lot name: ${id}`);
    if (existsSync(join(dir, src, 'characters.js')) && (!newest || parseFloat(lot.version) > parseFloat(newest.version))) newest = { dir: join(dir, src), version: lot.version };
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
    for (const f of ['search.js', 'search.d.ts', 'characters.js', 'characters.d.ts']) writeFileSync(join(vendored, f), readFileSync(join(newest.dir, f)));
    writeFileSync(join(store, 'kit-version.json'), JSON.stringify({ version: newest.version }) + '\n');
  }
  writeFileSync(packsFile, JSON.stringify(packs) + '\n');
}

// ── 2. One catalogue ──
const { mergePacks } = await import(pathToFileURL(join(vendored, 'search.js')).href);
const { drawSVG, poseIds, presetForArt, presets } = await import(pathToFileURL(join(vendored, 'characters.js')).href);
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
/** Drawings that need the hair to be seen. */
const hairArts = new Set(roles.hair ?? []);
for (const id of hairArts) if (!db.assets.some((a) => a.id === id)) throw new Error(`roles.json names a drawing that is not in the kit: ${id}`);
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
// « want.girl » and « want.neutral », « eat.coils » and « n41.eat.neutral »: the same drawing with and without a person.
const twins = new Map();
const drawnAs = (a) => (a.vector ?? a.id).replace(/\.neutral$/, '');
for (const c of db.concepts) {
  const of = c.variants.map((v) => byArt.get(v));
  const bare = of.filter((a) => a.style === 'neutral');
  for (const a of of) {
    if (a.style !== 'person' || !a.character || twins.has(a.id) || (/\.person$/.test(a.id) && byArt.has(a.id.replace(/person$/, 'neutral')))) continue;
    const n = bare.find((b) => b.id === a.twin) ?? bare.find((b) => drawnAs(b) === a.character.pose) ?? (a.scope === 'general' ? bare.find((b) => b.scope === 'general') : undefined);
    if (!n) continue;
    twins.set(a.id, n.id);
    if (!twins.has(n.id)) twins.set(n.id, a.id);
  }
}
const lines = [];
for (const a of db.assets) {
  let how = '';
  let preset = '';
  let name = a.id;
  if (a.vector) {
    name = a.vector;
    drawSVG(name, undefined, '', 'x');
  } else if (a.character) {
    preset = roles.presets[a.id] ?? a.character.preset ?? presetForArt(a.id);
    if (!presetIds.includes(preset)) throw new Error(`${a.id}: unknown character ${preset}`);
    // `.person` is always said: a pose whose own name ends in « person » (n15.approach.person) is
    // read wrongly without it. Except where that makes the name of another pose: « n15.approach » (a door)
    // would become « n15.approach.person » (someone).
    const { pose } = a.character;
    if (pose !== a.id) name = poseIds.includes(`${pose}.person`) ? pose : `${pose}.person`;
    drawSVG(name, presets[preset], '', 'x');
  } else how = place(a, 'items');
  // id | style (+ « r »: a role, « x »: an example in a situation, « h »: needs the hair to be seen) | character or image | original image | its name for the kit's code, when another | its version with / without a person, when the names do not say it
  lines.push([a.id, STYLE[a.style] + (roleArts.has(a.id) ? 'r' : '') + (a.scope === 'context' ? 'x' : '') + (hairArts.has(a.id) ? 'h' : ''), preset || how, a.original ? place(a, 'originals') : '', name === a.id ? '' : name, twins.get(a.id) ?? ''].join('|').replace(/\|+$/, ''));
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
