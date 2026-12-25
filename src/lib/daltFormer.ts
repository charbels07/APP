/**
 * Activities, sequences and folders made before the Dālt drawings take them too (owner's request, 25 December
 * 2026). Their words keep the picture chosen when the board was made; only a picture the app placed by itself
 * changes: never a photo, another picture chosen by hand, a word the family created, a name, a voice or a place.
 * Done once per board (`migrations`): a picture put back by hand afterwards stays.
 */
import { FORMER_PICTURES, FORMER_WORDS } from '../data/daltFormer';
import { FOLDER_TOPICS } from '../data/folderTopics';
import { SITUATIONS } from '../data/situations';
import type { Profile } from '../model/types';
import { daltArt, daltKey } from './dalt';
import { normalize } from './search';

export const TAKEN = 'daltBoards';

/** A word made with a board, a sequence or a folder, or the name of one (never « Create a new word »). */
const PLANNED = /^c_[0-9a-z]+_\d+$/;
const TITLE = /^c_(tla|folder|seq)_/;

/** Words with several everyday meanings: changed only among the words of the activity they were checked in. */
const SEVERAL_MEANINGS = new Set(['pot', 'terre', 'feuille', 'ticket', 'bouton', 'tour', 'retourner', 'baisser', 'remonter'].map(normalize));

let tables: { picture: Map<string, string>; word: Map<string, string> } | undefined;
function read() {
  if (tables) return tables;
  const picture = new Map<string, string>();
  for (const line of FORMER_PICTURES.trim().split('\n')) {
    const [art, keys] = line.split('|');
    for (const key of keys.split(' ')) picture.set(key, art);
  }
  const word = new Map(FORMER_WORDS.trim().split('\n').map((line) => { const [w, key, art] = line.split('|'); return [`${normalize(w)}|${key}`, art] as [string, string]; }));
  return (tables = { picture, word });
}

const entry = (w: string | { w: string }) => normalize((typeof w === 'string' ? w : w.w).split('#')[0]);
let situations: Set<string>[] | undefined;
const others = (word: string) => (situations ??= [...SITUATIONS.map((s) => [...s.words, ...(s.steps ?? [])]), ...FOLDER_TOPICS.map((t) => t.words)].map((words) => new Set(words.map(entry)))).filter((s) => s.has(word));

/** Everywhere this word is placed, it is with at least three other words of a ready-made activity or folder that has it. */
function inItsActivity(p: Profile, id: string, word: string): boolean {
  const near = others(word);
  const name = (concept: string) => normalize(p.customConcepts[concept]?.labels.fr ?? '');
  const groups = [...Object.values(p.boards).map((b) => b.cells.flatMap((c) => (c ? [c.concept] : []))), ...p.schedules.map((s) => s.steps.map((x) => x.concept))].filter((g) => g.includes(id));
  return groups.length > 0 && groups.every((g) => near.some((s) => new Set(g.filter((c) => c !== id).map(name).filter((n) => s.has(n))).size >= 3));
}

/** Writes on `p`. The former pictures are kept in the settings, for « put the former pictures back ». */
export function takeDaltOnBoards(p: Profile): void {
  const { picture, word } = read();
  const former: Record<string, string> = {};
  for (const [id, o] of Object.entries(p.overrides)) {
    const s = o?.symbol;
    if (s?.kind !== 'picto' || s.look || !p.customConcepts[id] || !(PLANNED.test(id) || TITLE.test(id))) continue;
    const name = normalize(p.customConcepts[id].labels.fr ?? '');
    const checked = TITLE.test(id) ? undefined : word.get(`${name}|${s.key}`);
    const art = checked && (!SEVERAL_MEANINGS.has(name) || inItsActivity(p, id, name)) ? checked : picture.get(s.key);
    if (!art || !daltArt(art.split('@')[0])) continue;
    former[id] = s.key;
    const { credit: _credit, ...rest } = o;
    p.overrides[id] = { ...rest, symbol: { kind: 'picto', key: daltKey(art) } };
  }
  if (Object.keys(former).length) p.settings.dalt = { ...p.settings.dalt, former: { ...p.settings.dalt?.former, ...former } };
}
