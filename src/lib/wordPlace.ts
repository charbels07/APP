/**
 * "Add to the board" from the magnifying glass (owner's request, 30 November 2026): a word found
 * or written there goes to the board that is on screen — the folder or the activity board the
 * person is in, not always the main board — and the app then shows where it is.
 * The main board never grows and none of its words moves (motor plan): when it has no empty
 * place, the word goes to the "my words" folder.
 */
import type { Lang, Profile } from '../model/types';
import { FAVOURITES_BOARD, placeCells } from './cellActions';
import { PICTO_AMBIGUOUS, PICTO_AR_AUTO, PICTO_FR_AUTO, PICTO_SENSITIVE, rankPictos, type PreparedIndex } from './pictoSearch';
import { normalize, type Location } from './search';

/** The board a new word goes to: the one on screen (the main board from the schedule or the whiteboard). */
export function boardOnScreen(profile: Profile, at: { view: string; path: string[]; tlaId?: string }): string {
  const id = at.view === 'board' ? at.path[at.path.length - 1] : at.view === 'tla' ? at.tlaId : undefined;
  return id && profile.boards[id] ? id : 'core';
}

/** Where a board is, as the search tells it (`showMeWhere`). */
function locationOf(profile: Profile, board: string, index: number): Location {
  const kind = profile.boards[board]?.kind;
  const path = board === 'core' ? ['core'] : kind === 'tla' ? [board] : ['core', board];
  return { board, index, path, visible: true };
}

/**
 * Puts the word in the first empty place of the board (a folder or an activity board gets a row
 * when full), or tells where it already is there. No other word moves. Null: no place anywhere.
 */
export function placeWord(d: Profile, boardId: string, concept: string): Location | null {
  for (const id of [boardId, FAVOURITES_BOARD]) {
    const b = d.boards[id];
    if (!b) continue;
    const there = b.cells.findIndex((c) => c?.concept === concept);
    if (there >= 0) return locationOf(d, id, there);
    if (!placeCells(d, id, [{ concept }])) continue;
    return locationOf(d, id, b.cells.findIndex((c) => c?.concept === concept));
  }
  return null;
}

export interface LibraryWord {
  /** The word, as the library writes it in the language asked. */
  word: string;
  /** Its pictogram (number in the library, and stable key `library/file`). */
  id: number;
  key: string;
  /** Translated automatically: shown with the "to check" mark, never as validated vocabulary. */
  auto: boolean;
}

/**
 * Words of the offline library for what was typed, one line per word (the library has the same
 * word in several drawing styles): what "Find on the board" offers when the board does not have
 * the word. `have`: names already shown from the board, left out.
 */
export function libraryWords(index: PreparedIndex, query: string, lang: Lang, have: string[] = [], max = 4): LibraryWord[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  const slot = lang === 'fr' ? 4 : lang === 'ar' ? 6 : 5;
  const autoFlag = (lang === 'fr' ? PICTO_FR_AUTO : lang === 'ar' ? PICTO_AR_AUTO : 0) | PICTO_AMBIGUOUS;
  const seen = new Set(have.map(normalize));
  const out: LibraryWord[] = [];
  for (const { id, s } of rankPictos(index, query, lang, 40)) {
    // The word itself or its beginning while it is typed; not pictures that merely mention it.
    if (s < 55) break;
    const it = index.byId.get(id);
    const key = it?.[10];
    if (!it || !key || (it[8] ?? 0) & PICTO_SENSITIVE) continue;
    const words = it[slot] as string[];
    // Named by the word that was typed: a picture that only mentions it elsewhere is not offered.
    const word = (words.find((w) => normalize(w).startsWith(q)) ?? (lang === 'ar' ? words[0] : undefined) ?? '').trim();
    const n = normalize(word);
    if (!n || seen.has(n)) continue;
    seen.add(n);
    out.push({ word, id, key, auto: !!((it[8] ?? 0) & autoFlag) });
    if (out.length >= max) break;
  }
  return out;
}
