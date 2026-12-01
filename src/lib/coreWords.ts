/**
 * The core words shown beside every folder of words (owner's request, 1 December 2026): the
 * fourteen words every activity board carries, plus "be" (asked the same day, for the folders:
 * the activity boards' own block is a release check and was not changed). Drawn by
 * `src/ui/CoreBlock.tsx`, never stored in the folder.
 */
import { TLA_CORE, TLA_FUNCTIONS } from '../data/tlaCore';
import type { Board, Profile } from '../model/types';
import { getConcept } from './lexicon';

const TLA_WORDS = [...TLA_CORE.flat(), ...TLA_FUNCTIONS];
/** "be" comes with the other verbs, after "want". */
export const FOLDER_CORE = [...TLA_WORDS.slice(0, 2), 'be', ...TLA_WORDS.slice(2)];
const ALL = FOLDER_CORE;

/** Those the profile knows and the folder does not already hold. */
export function coreWordsFor(profile: Profile, board: Board): string[] {
  const inside = new Set(board.cells.map((c) => c?.concept));
  return ALL.filter((id) => getConcept(profile, id) && !inside.has(id));
}
