/**
 * What each step of the guide lights on the real screen (the tour, src/ui/GuideTour.tsx). The texts stay
 * in guide.ts: this file only says where to point.
 *
 * A spot is written "a+b|c": light a and b (those on screen; the arrow goes to the first); if none is there,
 * c instead. '' = nothing to point at (the text alone, in the middle). One spot for the whole chapter, or one
 * per step. The names are given by the screens with `tourSpot(name)` (src/ui/tourSpots.ts):
 *   bar, bar:<button>, strip, strip:speak, strip:edit, grid, word:<concept>, folder:<board>, edit:banner, edit:settings, edit:print
 */
const SETTINGS = 'edit:settings|bar:lock';
const CAREGIVER = 'bar:lock';
const EDITING = 'grid|bar:lock';

export const GUIDE_SPOTS: Record<string, string | string[]> = {
  // "Your board", written after the set-up (guideTailored.ts): its number of steps varies.
  your_board: 'grid|bar:caa',
  // First steps
  screen: ['bar', 'strip', 'grid|bar:caa', 'grid|bar:caa'],
  sentence: ['word:i+word:want+word:play|strip', 'strip', 'strip:speak', 'strip:edit', 'word:want+word:i|grid|strip'],
  folders: [
    'folder:people+folder:food+folder:drinks+folder:places+folder:feelings+folder:body+folder:activities+folder:chat+folder:time+folder:mine+folder:apps+folder:actions+folder:animals+folder:colors|bar:caa',
    'folder:food+folder:body|bar:caa',
    'bar:caa',
  ],
  search: 'bar:search',
  language: SETTINGS,
  help: 'bar:help',
  tla: 'bar:tla',
  schedule: 'bar:schedule',
  timer: 'bar:timer',
  whiteboard: 'bar:whiteboard',
  apps: ['folder:apps|bar:caa', 'strip:speak', 'folder:apps|bar:caa'],
  caregiver: [CAREGIVER, 'edit:banner|bar:lock', 'edit:settings+edit:print|bar:lock', '', 'bar:childLock|bar:lock'],
  // Caregivers & professionals
  principles: ['grid|bar:caa', 'bar:search', '', 'grid|bar:caa'],
  reveal: [SETTINGS, SETTINGS, EDITING],
  editWord: EDITING,
  pictos: [EDITING, SETTINGS, SETTINGS, EDITING, EDITING, EDITING, SETTINGS, ''],
  addWord: [EDITING, EDITING, EDITING, 'folder:mine|bar:lock', EDITING, EDITING],
  newTla: 'bar:tla',
  editSchedule: 'bar:schedule',
  model: 'bar:search',
  settings: SETTINGS,
  access: SETTINGS,
  team: SETTINGS,
  account: SETTINGS,
  workspace: '',
  proposals: '',
  linkApp: ['folder:apps|bar:lock', '', '', SETTINGS],
  print: 'edit:print|bar:lock',
  quickActions: [EDITING, EDITING, 'bar:tla', EDITING, 'folder:food+word:want|grid|bar:caa'],
  progress: SETTINGS,
  privacy: SETTINGS,
};

/** The groups of things to light for a step, by order of preference. */
export function spotsOf(chapter: string, step: number): string[][] {
  const s = GUIDE_SPOTS[chapter] ?? '';
  const spot = typeof s === 'string' ? s : (s[step] ?? '');
  return spot ? spot.split('|').map((g) => g.split('+')) : [];
}
