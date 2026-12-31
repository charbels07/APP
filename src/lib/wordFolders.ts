/**
 * The folders "actions", "animals" and "colors" on a board saved before them (owner's request,
 * 31 December 2026): added once by `migrate`, in an empty slot of the main board. No card moves.
 */
import { WORD_FOLDERS, WORD_FOLDER_SLOTS } from '../data/defaults';
import { FOLDER_TOPICS } from '../data/folderTopics';
import type { Board, Concept } from '../model/types';
import { coveredSlots } from './boardOps';

/** The mark of a profile that had them already: a folder the family deletes afterwards stays deleted. */
export const WORD_FOLDERS_ADDED = 'wordFolders';

const flat = (s: string) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').trim();
const topicNames = (id: string) => FOLDER_TOPICS.find((t) => t.id === id)?.names ?? [];
/** Names a family may have given to the same folder, made by hand. */
const NAMES: Record<(typeof WORD_FOLDERS)[number], Set<string>> = {
  actions: new Set(['actions', 'action', 'verbes', 'verbs', 'افعال'].map(flat)),
  animals: new Set(['animals', ...topicNames('animals')].map(flat)),
  colors: new Set(topicNames('colours').map(flat)),
};

export function placeWordFolders(core: Board, base: Board, custom: Record<string, Concept>): Board {
  const cells = [...core.cells];
  const covered = coveredSlots(core);
  const free = (i: number) => i < cells.length && cells[i] === null && !covered.has(i);
  // Not those the family already has, or made with the same name.
  const wanted = WORD_FOLDERS.map((_, k) => k).filter((k) => {
    const id = WORD_FOLDERS[k];
    return !cells.some((c) => c?.folder && (c.folder === id || Object.values(custom[c.concept]?.labels ?? {}).some((l) => typeof l === 'string' && NAMES[id].has(flat(l)))));
  });
  const put = (k: number, at: number) => void (cells[at] = base.cells[WORD_FOLDER_SLOTS[k]]);
  // Its own slot; else the last empty one (the folders are at the end of the board); a full board stays as it is.
  const left: number[] = [];
  for (const k of wanted) {
    if (free(WORD_FOLDER_SLOTS[k])) put(k, WORD_FOLDER_SLOTS[k]);
    else left.push(k);
  }
  for (const k of left) {
    const at = cells.findLastIndex((_, i) => free(i));
    if (at >= 0) put(k, at);
  }
  return cells.some((c, i) => c !== core.cells[i]) ? { ...core, cells } : core;
}
