/**
 * The core words shown beside every folder of words (owner's request, 1 December 2026): the
 * fourteen words every activity board carries. Drawn by `src/ui/CoreBlock.tsx`, never stored in
 * the folder.
 */
import { TLA_CORE, TLA_FUNCTIONS } from '../data/tlaCore';
import type { Board, Profile } from '../model/types';
import { getConcept } from './lexicon';

const ALL = [...TLA_CORE.flat(), ...TLA_FUNCTIONS];

/** Those the profile knows and the folder does not already hold. */
export function coreWordsFor(profile: Profile, board: Board): string[] {
  const inside = new Set(board.cells.map((c) => c?.concept));
  return ALL.filter((id) => getConcept(profile, id) && !inside.has(id));
}
