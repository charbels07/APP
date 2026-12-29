import type { Look } from './characters.js';
/** The kit's newest version of a drawing; null: not one of those it draws by code (`drawSVG` then does). */
export function dessiner(id: string, view?: { avatar?: Look | null; colors?: Look['colors']; partenaire?: Look | string }, label?: string, instance?: string): string | null;
