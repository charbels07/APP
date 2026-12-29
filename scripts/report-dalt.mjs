/**
 * What the character does to each Dālt drawing: `npm run report:dalt` writes
 * docs/dalt/compatibilite-personnages.csv (one line per drawing) and prints the totals.
 * Run it after a new lot (`build:dalt`): the drawings to adapt are the lines « à adapter ».
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => readFileSync(join(root, f), 'utf8');
const { drawSVG, presets } = await import(pathToFileURL(join(root, 'src/dalt/kit/characters.js')).href);
const { dessiner } = await import(pathToFileURL(join(root, 'src/dalt/kit/dessiner.js')).href);
const table = JSON.parse(read('src/data/daltArts.ts').match(/DALT_ARTS = (".*");\n/)[1]);
const { concepts } = JSON.parse(read('assets/dalt/catalog.pidx'));
const { images } = JSON.parse(read('pictograms/dalt/to-adapt.json'));
const companions = new Set([...read('src/lib/daltDraw.ts').match(/COMPANIONS[^{]*\{([^}]*)\}/)[1].matchAll(/'([^']+)':/g)].map((m) => m[1]));
const word = new Map();
for (const c of concepts) for (const v of c.variants) if (!word.has(v)) word.set(v, c.label);

const lines = [];
const totals = {};
const known = new Set();
for (const row of table.split('\n')) {
  const [id, flags, preset, , name] = row.split('|');
  known.add(id);
  let status;
  let note = '';
  if (flags[0] === 'p') {
    const faces = (dessiner(id, { avatar: presets[preset] }, 'x', 'x') ?? drawSVG(name || id, presets[preset], '', 'x')).split('data-part="head"').length - 1;
    status = flags.includes('r') ? 'rôle : garde son personnage' : 'compatible';
    if (flags.includes('r')) note = 'le personnage se choisit à la main sur la case';
    else if (flags.includes('h')) note = 'dessin d’origine si le personnage est voilé, couvert ou chauve';
    else if (!faces) note = 'une partie du corps : la peau ou les vêtements changent';
    if (faces > 1) note = [note, `${faces} personnes : une seule est le personnage${companions.has(id) ? ' (séparées par l’application)' : ''} ; teint et couleur de cheveux partagés`].filter(Boolean).join(' ; ');
  } else if (images[id]) {
    status = 'à adapter';
    note = `image d’un seul calque : ${images[id]}`;
  } else status = flags[0] === 'n' ? 'version neutre' : 'sans personne';
  totals[status] = (totals[status] ?? 0) + 1;
  const w = word.get(id) ?? {};
  lines.push([id, w.fr, w.en, w.ar, status, note]);
}
for (const id of Object.keys(images)) if (!known.has(id)) throw new Error(`to-adapt.json names a drawing that is not in the library: ${id}`);
const cell = (v) => (/[;"\n]/.test(v ?? '') ? `"${v.replace(/"/g, '""')}"` : v ?? '');
writeFileSync(join(root, 'docs/dalt/compatibilite-personnages.csv'), `\ufeff${[['dessin', 'mot', 'anglais', 'arabe', 'état', 'remarque'], ...lines].map((l) => l.map(cell).join(';')).join('\n')}\n`);
console.log(totals, 'with several people, not a role:', lines.filter((l) => l[4] === 'compatible' && / personnes/.test(l[5])).length);
