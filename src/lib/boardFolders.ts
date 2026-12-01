/**
 * Folders that sort the activity boards and the sequences (owner's request, 1 December 2026):
 * "Independence skills" holding several boards, for example. A folder only groups: a board or a
 * sequence is in one folder at most, and deleting a folder deletes nothing it held.
 * Kept in the settings (`settings.boardFolders`), so it travels and merges like any setting.
 */
import type { BoardFolder, Settings, SymbolRef } from '../model/types';

export type FolderKind = BoardFolder['kind'];
/** A folder's name, as the family wrote it (one line, not endless). */
export const folderName = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, 60);

const all = (s: Pick<Settings, 'boardFolders'>): BoardFolder[] => (Array.isArray(s.boardFolders) ? s.boardFolders : []);
export const foldersOf = (s: Pick<Settings, 'boardFolders'>, kind: FolderKind): BoardFolder[] => all(s).filter((f) => f.kind === kind);

/**
 * What the list shows: each folder with the items that still exist (in the order of `ids`), and
 * the items that are in no folder. An item listed by two folders counts for the first.
 */
export function arrange(s: Pick<Settings, 'boardFolders'>, kind: FolderKind, ids: string[]): { folders: { folder: BoardFolder; items: string[] }[]; loose: string[] } {
  const taken = new Set<string>();
  const folders = foldersOf(s, kind).map((folder) => {
    const items = ids.filter((id) => folder.items.includes(id) && !taken.has(id));
    items.forEach((id) => taken.add(id));
    return { folder, items };
  });
  return { folders, loose: ids.filter((id) => !taken.has(id)) };
}

/** The folder an item is in, if any. */
export const folderOf = (s: Pick<Settings, 'boardFolders'>, kind: FolderKind, item: string): BoardFolder | undefined =>
  foldersOf(s, kind).find((f) => f.items.includes(item));

/** A new, empty folder. Returns its id, or null when the name is empty. */
export function addFolder(s: Settings, kind: FolderKind, name: string, id = `bf_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`): string | null {
  const clean = folderName(name);
  if (!clean) return null;
  s.boardFolders = [...all(s), { id, kind, name: clean, items: [] }];
  return id;
}

export function renameFolder(s: Settings, id: string, name: string): void {
  const clean = folderName(name);
  if (!clean) return;
  s.boardFolders = all(s).map((f) => (f.id === id ? { ...f, name: clean } : f));
}

/** The folder goes; what it held stays, outside any folder. */
export function removeFolder(s: Settings, id: string): void {
  const left = all(s).filter((f) => f.id !== id);
  if (left.length) s.boardFolders = left;
  else delete s.boardFolders;
}

/** Puts an item in a folder (`null`: in none). It leaves the folder it was in. */
export function putInFolder(s: Settings, kind: FolderKind, item: string, folderId: string | null): void {
  if (!all(s).length) return;
  s.boardFolders = all(s).map((f) => {
    if (f.kind !== kind) return f;
    const without = f.items.filter((x) => x !== item);
    return f.id === folderId ? { ...f, items: [...without, item] } : without.length === f.items.length ? f : { ...f, items: without };
  });
}

/** The folder's picture (undefined: none, the folder shows its icon). */
export function setFolderImage(s: Settings, id: string, image: SymbolRef | undefined): void {
  s.boardFolders = all(s).map((f) => {
    if (f.id !== id) return f;
    const { image: _old, ...rest } = f;
    return image ? { ...rest, image } : rest;
  });
}

/** A saved value of unknown shape → the folders the screens expect (damaged entries are left out). */
export function boardFoldersOf(v: unknown, symbolOk: (x: unknown) => x is SymbolRef = (x): x is SymbolRef => false): BoardFolder[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const seen = new Set<string>();
  const out: BoardFolder[] = [];
  for (const f of v as Partial<BoardFolder>[]) {
    if (!f || typeof f !== 'object' || typeof f.id !== 'string' || !f.id || seen.has(f.id)) continue;
    if (f.kind !== 'tla' && f.kind !== 'schedule') continue;
    const name = typeof f.name === 'string' ? folderName(f.name) : '';
    if (!name) continue;
    seen.add(f.id);
    const items = Array.isArray(f.items) ? [...new Set(f.items.filter((x): x is string => typeof x === 'string' && !!x))] : [];
    out.push({ id: f.id, kind: f.kind, name, items, ...(symbolOk(f.image) ? { image: f.image } : {}) });
  }
  return out;
}
