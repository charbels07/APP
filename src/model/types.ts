/**
 * Core data model.
 *
 * Every word is a language-independent *concept* (spec §24). A concept keeps the
 * same position on a board whatever the active language; only its label, voice
 * and grammar change.
 */

export type Lang = 'fr' | 'en' | 'ar';
export const LANGS: Lang[] = ['fr', 'en', 'ar'];

/**
 * The Arabic of the child's words, chosen by the family at set-up: a dialect, Modern Standard
 * Arabic, or 'none' (no Arabic at all in the child's app). See src/data/dialects.ts.
 */
export type ArabicDialect = 'none' | 'lb' | 'sy' | 'jo' | 'eg' | 'sa' | 'gulf' | 'iq' | 'msa';

/** Navigation language (menus, buttons, guide) — chosen separately from the words' language. */
export type UiLang = 'fr' | 'en' | 'ar';

/** Modified Fitzgerald key categories, used for cell colours. */
export type WordClass =
  | 'pronoun'
  | 'people'
  | 'verb'
  | 'descriptor'
  | 'noun'
  | 'little'
  | 'question'
  | 'social'
  | 'negation'
  | 'folder';

export type Gender = 'm' | 'f';

/** How a symbol is drawn. */
export type SymbolRef =
  /** A pictogram of the open libraries, by its key (`library/name`): see src/data/symbolMap.ts. */
  /** `look`: a Dālt picture drawn with this character, whatever the profile's (src/lib/dalt.ts). */
  | { kind: 'picto'; key: string; look?: string }
  | { kind: 'emoji'; value: string }
  /** A personal photo stored in the media store (see lib/media). */
  | { kind: 'media'; name: string };

/** The picture of one card, when it is not simply the word's (Dālt pictograms, src/lib/dalt.ts). */
export interface CellPic {
  /** How the person is drawn: 'o' original, 'n' neutral, or a character's whole look. */
  look?: string;
  /** A precise drawing of the word (its id in the Dālt library), for this card only. */
  art?: string;
  /** Chosen by hand for this card: a change of the child's character leaves it alone. */
  fixed?: boolean;
  /** The character it was drawn with (`DaltCharacter.id`). */
  who?: string;
}

/** A character made by the family ("Me", "Mum"…). `look` holds everything needed to draw it. */
export interface DaltCharacter {
  id: string;
  name: string;
  look: string;
}

/** The Dālt pictograms on this board, and the child's characters. Absent: a board made before them. */
export interface DaltSettings {
  /** The app's own words show their Dālt picture (when their meaning was checked). */
  std?: boolean;
  /** The app's own words that keep their former picture all the same. */
  keep?: string[];
  /** Words of earlier activities and folders that took a Dālt picture: the former one (src/lib/daltFormer.ts). */
  former?: Record<string, string>;
  /** The look the pictures follow: 'o' (also when undefined) original, 'n' neutral, or a character's. */
  look?: string;
  /** The character it comes from. */
  main?: string;
  chars?: DaltCharacter[];
}

export type CellDisplay = 'both' | 'image' | 'text';

/** A pictogram that opens another app (YouTube, WhatsApp, Spotify…). */
export interface AppLink {
  /** Web or app link; empty = not set up yet (the family is asked to add it). */
  url: string;
  /** Words that open the app when the spoken sentence mentions them (any language). */
  triggers: string[];
}

export interface Concept {
  id: string;
  cls: WordClass;
  labels: Record<Lang, string>;
  /** Feminine forms, used when the user's profile is set to feminine. */
  labelsF?: Partial<Record<Lang, string>>;
  emoji: string;
  /** Extra search words (synonyms, semantic tags), any language. */
  tags?: string[];
  /** Lebanese word, when it differs from `labels.ar` (a word taken from the Dālt library). */
  lb?: string;
  /** Set for concepts created by the family / professional. */
  custom?: boolean;
  /** This word opens an app. */
  app?: AppLink;
}

/** User edits layered on top of a built-in concept (never mutates the default). */
export interface ConceptOverride {
  labels?: Partial<Record<Lang, string>>;
  symbol?: SymbolRef;
  /** Recorded audio per language: media-store file names. */
  audio?: Partial<Record<Lang, string>>;
  display?: CellDisplay;
  cls?: WordClass;
  /** App link set by the family; `false` turns a built-in app word back into a plain word. */
  app?: AppLink | false;
  /** Author and licence of a picture taken from the web. */
  credit?: string;
}

export interface Cell {
  concept: string;
  /** If set, the cell is a folder that opens this board. */
  folder?: string;
  /** Progressive reveal: the cell is visible from this level (1–3). */
  level?: 1 | 2 | 3;
  /** Card size inside its slot (0.6–1). Default 1. */
  size?: number;
  /** Spread over neighbouring empty slots: [columns, rows]. Default [1, 1]. */
  span?: [number, number];
  /** Strength of the background colour (0 = white … 1 = full colour). Default: soft tint. */
  intensity?: number;
  pic?: CellPic;
}

export type BoardKind = 'core' | 'folder' | 'tla';

/** Something deleted from the board, kept 30 days so it can be put back. */
export type BinItem =
  | { id: string; at: number; kind: 'cell'; board: string; index: number; cell: Cell }
  | { id: string; at: number; kind: 'board'; board: Board; tlaIndex: number };

export interface Board {
  id: string;
  kind: BoardKind;
  /** Concept used for the board's title and icon. */
  concept: string;
  rows: number;
  cols: number;
  /** Row-major, length rows*cols. `null` = empty slot. */
  cells: (Cell | null)[];
  /**
   * Activity boards: a visual scene, a big picture shown on the left of the board's pictograms
   * ("New scene" in caregiver mode). `image` not set yet: the place waits for its picture.
   */
  scene?: {
    image?: SymbolRef;
    /** The share of the width (of the height on a narrow screen) the picture takes, 0.2–0.75 (src/lib/sceneMarks.ts). */
    size?: number;
  };
}

export interface ScheduleStep {
  id: string;
  concept: string;
  done: boolean;
  /** Opens this TLA when the step is touched. */
  tla?: string;
  /** Suggested timer duration for this step, in minutes. */
  timerMin?: number;
  pic?: CellPic;
}

export interface Schedule {
  id: string;
  /** Custom name; empty = use the concept's label in the active language. */
  title: string;
  /** Concept used as the schedule's icon. */
  concept: string;
  recurring: boolean;
  steps: ScheduleStep[];
}

export type TimerDisplay = 'circle' | 'bar' | 'digits';

/** Switch scanning (Settings → Touch). */
export interface ScanSettings {
  /** 'auto': the highlight moves by itself and one switch chooses; 'step': one switch moves it, a second chooses. */
  mode: 'off' | 'auto' | 'step';
  /** 'rows': a row is lit, then the cards of the chosen row (big boards); 'cards': card by card (small boards). */
  pattern: 'rows' | 'cards';
  /** Seconds the automatic highlight stays on each step (0.5–5). */
  speed: number;
  /** Turns over the board before the automatic scan stops and waits for the switch (1–5). */
  loops: number;
  /** Auditory scanning: the lit word is said quietly before it is chosen. */
  speak: boolean;
  /** A touch anywhere on the board and the sentence is the switch (step scanning: left half moves, right half chooses). */
  screen: boolean;
}

/** A folder that sorts activity boards or sequences (src/lib/boardFolders.ts). */
export interface BoardFolder {
  id: string;
  kind: 'tla' | 'schedule';
  /** As the family wrote it. */
  name: string;
  /** Ids of the activity boards, or of the sequences, it holds. */
  items: string[];
  /** A picture shown with the name (a pictogram of the library, or a photo: the media rules apply). */
  image?: SymbolRef;
}

export interface Settings {
  lang: Lang;
  uiLang: UiLang;
  gender: Gender;
  revealLevel: 1 | 2 | 3;
  /**
   * While only part of the words is shown (levels 1 and 2). 'compact' (also when undefined):
   * each word slides up in its column, no holes. 'final': each word is already at the place it
   * has on the complete board. Only the picture on screen changes, never the stored places.
   */
  wordPlaces?: 'compact' | 'final';
  symbolSet: 'pictos' | 'emoji';
  /** Dālt pictograms and characters (src/lib/dalt.ts). */
  dalt?: DaltSettings;
  showLabels: boolean;
  /** Speak each word when it is touched. */
  speakOnTap: boolean;
  /** Add touched words to the sentence strip (off = speak immediately only). */
  addToStrip: boolean;
  /** Automatic agreement (conjugation, elision, negation) in the strip. */
  grammar: boolean;
  /** Fixed zone with urgent/repair messages (spec §7). */
  quickZone: boolean;
  /** Optional universal-bar buttons (CAA and Help can never be hidden). `whiteboard`: shown unless false. */
  bar: { tla: boolean; schedule: boolean; timer: boolean; whiteboard?: boolean };
  /** Where the universal bar is. Not set: on the left (under the board on an upright screen). */
  barPlace?: 'left' | 'right' | 'top' | 'bottom';
  /** Folders that sort the activity boards and the sequences. */
  boardFolders?: BoardFolder[];
  speechRate: number;
  voices: Partial<Record<Lang, string>>;
  pin: string;
  timer: { display: TimerDisplay[]; sound: boolean };
  /** Speed of demonstrations and dictation replays (1 = normal, higher = slower). */
  modelPace: number;
  /** Let the app ask an AI for TLA proposals and to recognise drawings (only the topic or drawing is sent). */
  aiSuggestions: boolean;
  /** Pictograms wiggle when touched and while they are being said. */
  wiggle: boolean;
  /** Open an app when the spoken sentence mentions it ("je veux écouter de la musique" → Spotify). */
  autoOpenApps: boolean;
  /** Synthetic voice: the device's default, a woman's or a man's (picked per language, see lib/voices). */
  voiceKind: 'device' | 'f' | 'm';
  /** Child voice = the chosen voice, higher pitched (tablets have no real child voices). */
  voiceAge: 'adult' | 'child';
  /** Voice height chosen by ear, on top of the voice's own (1 = unchanged; 0.7 lower … 1.4 higher). */
  voicePitch?: number;
  /** Seconds before the same pictogram can be pressed again (0 = no limit). */
  repeatDelay: number;
  /** Languages the child communicates in (the first is the main one); `lang` is the one in use. */
  langs: Lang[];
  /** Which Arabic the words use; 'none' removes Arabic from the languages offered. */
  arabic: ArabicDialect;
  /** The voice of the Arabic words, chosen beside the dialect (girl and boy: Lebanese only); unset: the family's voice. */
  arabicVoice?: 'woman' | 'man' | 'girl' | 'boy';
  /** Old switch, no longer read (kept so that older profiles stay valid): the packs have no switch. */
  dialectVoice?: boolean;
  /** Standard, larger text and buttons, or high contrast (dark cards, bright borders). */
  visual: 'standard' | 'large' | 'contrast';
  /** Picture size inside the cards: normal, or larger (with a smaller label). */
  pictoSize: 'normal' | 'large';
  /** Fewer animations (no pulsing highlights, no wiggling). */
  reduceMotion: boolean;
  /**
   * How the child selects a pictogram: when the finger lifts (standard), as soon as it touches
   * (for children who slide), or by holding it (`holdTime` seconds: avoids accidental touches).
   */
  access: 'release' | 'press' | 'hold';
  holdTime: number;
  /** Switch scanning, for a child who cannot point (off by default): see src/lib/scanning.ts. */
  scan?: ScanSettings;
  /**
   * Choose by resting the pointer (a mouse, a head pointer, an eye-gaze pointer that moves the
   * cursor) on a card for this many seconds; 0 = off. See src/lib/dwell.ts.
   */
  dwell?: number;
  /**
   * Which touch counts (a hand that shakes): 'lift' (also when undefined) = the standard touch;
   * 'land' = the card where the finger first landed, even if it slips before lifting.
   */
  touchPoint?: 'lift' | 'land';
  /** Each card's touch area reaches into the gap around it (the cards keep their place and size). */
  bigTouch?: boolean;
  /**
   * Outside caregiver mode, a long press on a word says it and shows it big over the board (an ✕
   * returns to the board). On unless false; off: a long press counts as a touch, as before.
   */
  bigOnHold?: boolean;
  /** Optional plans shown in Planning, next to the day plan (chosen at set-up or in Settings). */
  plans: { week: boolean; month: boolean };
  /**
   * What the app records about the child's communication (parent's choice, off by default):
   * 'usage' = when and how much (no words), 'vocabulary' = + which words,
   * 'language' = + the sentences said (language samples). Never while an adult models or edits.
   */
  dataCollection: 'off' | 'usage' | 'vocabulary' | 'language';
  /** The family lets the app's team use anonymous statistics (no name, no words). */
  shareStats: 'none' | 'anonymous';
  /**
   * Which list of "what is shared" the family agreed to (`SHARE_TERMS` in `src/lib/product.ts`).
   * The feature counters and technical problems came with list 2: a family that agreed before
   * is asked again, and nothing new is sent until it says yes.
   */
  shareTerms?: number;
}

/** A picture in the week plan (for one weekday). */
export interface PlanItem {
  id: string;
  concept: string;
  pic?: CellPic;
}

/** An event of the month plan (birthday, holiday, doctor…). */
export interface MonthEvent {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  concept: string;
  pic?: CellPic;
}

export interface HelpConfig {
  /** Level 1: spoken immediately. */
  message: Record<Lang, string>;
  /** Level 2: quick choices (concept ids). */
  options: string[];
  /** Level 3: shown only on explicit request, never on a locked screen. */
  howICommunicate: string;
  emergencyContact: string;
}

export interface Profile {
  version: 1;
  settings: Settings;
  boards: Record<string, Board>;
  tlaOrder: string[];
  lastTla?: string;
  schedules: Schedule[];
  activeSchedule?: string;
  /** Custom First–Then pair; empty = follow the active schedule. */
  firstThen?: { first?: string; then?: string };
  overrides: Record<string, ConceptOverride>;
  customConcepts: Record<string, Concept>;
  help: HelpConfig;
  /** Recorded demonstrations (modelling), replayed with an animated pointer. */
  demos: Demo[];
  /** Week plan: pictures per weekday, '0' = Monday … '6' = Sunday. */
  weekPlan?: Record<string, PlanItem[]>;
  /** Month plan: events by id. */
  monthPlan?: Record<string, MonthEvent>;
  /** One-time additions already applied to this profile (so a removed item is not added back). */
  migrations?: string[];
  /** Words and activity boards deleted in the last 30 days, to put back (src/lib/wordBin.ts). */
  bin?: BinItem[];
  /** In-app guide: welcome card dismissed, chapters already read. */
  guide?: {
    seen?: boolean;
    read?: string[];
    /** Open the guide when the board first appears (end of the set-up journey). */
    openOnStart?: boolean;
    /** From the set-up questions: the guide starts with what matters for this child. */
    tailored?: { newToAac: boolean; speech?: string };
  };
}

/** One recorded action of a demonstration. */
export type DemoStep =
  | { kind: 'tap'; concept: string; board: string; index: number; path: string[] }
  /** A word without a known position (quick zone, dictation): replay finds it on the boards. */
  | { kind: 'word'; concept: string }
  | { kind: 'text'; text: string }
  | { kind: 'speak' }
  | { kind: 'delete' }
  | { kind: 'clear' };

export interface Demo {
  id: string;
  title: string;
  lang: Lang;
  steps: DemoStep[];
}

/** An item in the sentence strip. */
export type StripItem =
  | { key: string; kind: 'concept'; concept: string; lang: Lang; pic?: CellPic }
  /** Typed on the keyboard: said as written. `word` (a word of the boards) or `picto` (a library
   *  pictogram, `library/file`) gives the picture shown with it. */
  | { key: string; kind: 'text'; text: string; lang: Lang; word?: string; picto?: string };
