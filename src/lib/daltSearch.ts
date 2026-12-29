/**
 * The Dālt words in the offline library.
 *
 * Two ways in: the kit's own search (four languages at once, senses kept apart: `searchDalt`), for
 * the screens where a person chooses; and one entry per word in the library's index (`withDalt`),
 * so that everything that finds a picture by a word (activity boards, folders, sentences) finds a
 * Dālt one first.
 */
import { DALT_CATALOG } from '../data/daltLibrary';
import { DALT_SITUATION_WORDS, DALT_UNSURE } from '../data/daltWords';
import { createIndex, type Catalog, type Drawing, type Hit, type Index, type Localized, type Style, type Concept } from '../dalt/kit/search';
import type { Concept as Concept_, Lang, Settings } from '../model/types';
import { DALT, daltArt, withPerson } from './dalt';
import { PICTO_SENSITIVE, type PictoIndex, type PictoItem } from './pictoSearch';
import { readAssetText } from './platform';
import { normalize } from './search';

export type DaltHit = Hit;
export type DaltFilter = 'all' | Style;
type SlimAsset = [string, Style, Drawing['scope'], Drawing['thoughtBubble'], Drawing['status'], Localized<string>, Localized<string[]>, Partial<Localized<string>> | 0];

export interface DaltIndex {
  search: Index;
  concepts: Map<string, Concept>;
  assets: Map<string, Drawing>;
  /** Drawing → its word. */
  wordOf: Map<string, string>;
}

/** Builds the search from the shipped catalogue (statuses kept as given: all are drafts today). */
export function daltIndexFrom(text: string): DaltIndex {
  const slim = JSON.parse(text) as { v?: string; concepts: (Omit<Concept, 'speech'> & { speech?: Concept['speech'] })[]; assets: SlimAsset[] };
  const db: Catalog = {
    schemaVersion: 1,
    concepts: slim.concepts.map((c) => ({ ...c, speech: c.speech ?? c.label }) as Concept),
    assets: slim.assets.map(([id, style, scope, thoughtBubble, status, caption, terms, localWord]) => ({
      id, style, scope, thoughtBubble, status, caption, terms, file: `assets/${id}.svg`, ...(localWord ? { localWord } : {}),
    })),
  };
  const wordOf = new Map<string, string>();
  for (const c of db.concepts) for (const v of c.variants) if (!wordOf.has(v)) wordOf.set(v, c.id); // a drawing two words share: the first one's
  return {
    search: createIndex(db, { approvedOnly: false }),
    concepts: new Map(db.concepts.map((c) => [c.id, c])),
    assets: new Map(db.assets.map((a) => [a.id, a])),
    wordOf,
  };
}

let index: Promise<DaltIndex> | null = null;
let ready: DaltIndex | undefined;
export function loadDaltIndex(): Promise<DaltIndex> {
  index ??= readAssetText(DALT_CATALOG)
    .then((text) => (ready = daltIndexFrom(text)))
    .catch((e) => {
      index = null;
      throw e;
    });
  return index;
}
/** The index if it is already read (a label asked while drawing). */
export const daltIndexNow = (): DaltIndex | undefined => ready;

/** The kit's language for a language of the board: Lebanese is its own, every other Arabic is standard. */
export const daltLocale = (lang: Lang, arabic: Settings['arabic']): 'fr' | 'en' | 'ar' | 'ar-LB' => (lang !== 'ar' ? lang : arabic === 'lb' ? 'ar-LB' : 'ar');

/** One word per result, its senses apart, in the four languages at once. */
export function searchDalt(d: DaltIndex, query: string, lang: Lang, arabic: Settings['arabic'], filter: DaltFilter = 'all', limit = 24): DaltHit[] {
  if (!query.trim()) return [];
  return d.search.search(query, { locale: daltLocale(lang, arabic), style: filter, limit }).filter((h) => h.score > 0);
}

/** The words written exactly like this in one of the four languages: two of them are two senses. */
export const daltExact = (hits: DaltHit[]): DaltHit[] => hits.filter((h) => h.matchedBy !== 'related' && h.score >= 870);

const unsureNames = new Set(DALT_UNSURE.map((x) => { const [w, art] = x.split('|'); return `${normalize(w)}|${art}`; }));
/**
 * Is this search term the drawing's own word (« boulangère » for « boulanger »), and not a word near it?
 * The kit also finds the baker by « pain », the meal by « manger », the forest by « bois »: good for someone
 * who is searching, never for a picture put on a card by itself.
 */
export function ownForm(term: string, word: string): boolean {
  const a = normalize(term);
  const b = normalize(word);
  if (a === b) return true;
  if (!a || !b || a.includes(' ') || b.includes(' ')) return false;
  const long = Math.max(a.length, b.length);
  let same = 0;
  while (same < Math.min(a.length, b.length) && a[same] === b[same]) same++;
  return Math.abs(a.length - b.length) <= 3 && same >= Math.max(3, Math.ceil(long * 0.6));
}
type Tongue = 'fr' | 'en' | 'ar' | 'ar-LB';
const ownForms = (c: Concept, l: Tongue): string[] => [...new Set([c.label[l], c.speech[l], ...c.terms[l].filter((w) => ownForm(w, c.label[l]))])];

/**
 * The words that are this very word in the person's own language, checked names only: what may be chosen
 * without asking when there is one. « pain » typed in French is not the English « pain », nor the baker.
 */
export function daltSure(d: DaltIndex, hits: DaltHit[], query: string, lang: Lang): DaltHit[] {
  const q = normalize(query);
  const typed = query.trim().normalize('NFC').toLowerCase();
  const locales: Tongue[] = lang === 'ar' ? ['ar', 'ar-LB'] : [lang];
  return daltExact(hits).filter((h) => {
    const c = d.concepts.get(h.id)!;
    if (c.variants.some((v) => unsureNames.has(`${q}|${v}`))) return false;
    // « ou » / « où » are two words; elsewhere a French word written without its accents is still the word.
    if (lang === 'fr' && q === 'ou' && c.label.fr.normalize('NFC').toLowerCase() !== typed) return false;
    return locales.some((l) => ownForms(c, l).some((w) => normalize(w) === q));
  });
}

/** The drawing shown for a word found: with a person when there is one, so that it can follow the character. */
export const shownArt = (h: DaltHit, filter: DaltFilter): string => (filter === 'all' || filter === 'person' ? withPerson(h.choice.id) : h.choice.id);

/** The labels a new word takes from a drawing: the app's three languages, and the Lebanese word. `typed`: among the words that share the drawing (« dégoût », « dégoûtant »), the one written. */
export function daltLabels(d: DaltIndex, artId: string, typed?: string): { labels: Record<Lang, string>; lb?: string; cls: 'verb' | 'noun' | 'descriptor' } | undefined {
  const q = typed && normalize(typed);
  const same = q ? [...d.concepts.values()].find((x) => x.variants.includes(artId) && Object.values(x.label).some((w) => normalize(w) === q)) : undefined;
  const c = same ?? d.concepts.get(d.wordOf.get(artId) ?? '');
  const a = d.assets.get(artId);
  if (!c || !a) return undefined;
  // « oncle »: the drawing of the mother's brother has its own Arabic word (خال), not عمّ.
  const say = (l: 'fr' | 'en' | 'ar' | 'ar-LB') => a.localWord?.[l] ?? c.label[l];
  const ar = say('ar');
  const lb = say('ar-LB');
  return { labels: { fr: say('fr'), en: say('en'), ar }, ...(lb !== ar ? { lb } : {}), cls: c.category === 'verb' ? 'verb' : c.category === 'core' ? 'descriptor' : 'noun' };
}

/**
 * Another drawing of a family's own word, when that drawing has its own word (the mother's brother: خال,
 * the father's: عمّ): the labels that were still the former drawing's change, one written by hand never does.
 */
export function relabel(d: DaltIndex, word: Concept_, from: string, to: string): void {
  const a = daltLabels(d, from);
  const b = daltLabels(d, to);
  if (!a || !b || d.wordOf.get(from) !== d.wordOf.get(to)) return;
  const lb = word.lb ?? word.labels.ar;
  for (const l of ['fr', 'en'] as const) if (word.labels[l] === a.labels[l]) word.labels[l] = b.labels[l];
  if (word.labels.ar === a.labels.ar) {
    word.labels.ar = b.labels.ar;
    if (lb === (a.lb ?? a.labels.ar)) {
      if (b.lb) word.lb = b.lb;
      else delete word.lb;
    }
  }
}

/** Drawings of the same word, the one shown first. */
export function daltVariants(d: DaltIndex, artId: string): Drawing[] {
  const c = d.concepts.get(d.wordOf.get(artId) ?? '');
  return c ? c.variants.map((v) => d.assets.get(v)!).filter(Boolean) : [];
}

// ── In the library's index ──

const FIRST_ID = 1_000_000;
export const daltItem = (id: number) => id >= FIRST_ID;

/** Subjects shown nowhere by themselves, only when they are searched for. */
const SENSITIVE = new Set(['n27.abuse', 'n16.pad']);

/** A subject shared by more words than this says nothing about a situation. */
const BROAD_TOPIC = 60;

/**
 * The library with one entry per Dālt word, before all the others. The words of the situations
 * whose meaning was checked are found by key (`resolveSituationWord`). A name the drawing may have
 * for another meaning (« pot », the potty) is left out here: nothing takes it by itself.
 */
export function withDalt(raw: PictoIndex, d: DaltIndex): PictoIndex {
  const items: PictoItem[] = [];
  let n = FIRST_ID;
  const size = new Map<string, number>();
  for (const c of d.concepts.values()) if (c.topic) size.set(c.topic, (size.get(c.topic) ?? 0) + 1);
  for (const c of d.concepts.values()) {
    const general = c.variants.find((v) => d.assets.get(v)?.scope === 'general') ?? c.variants[0];
    const art = withPerson(general);
    const words = (l: 'fr' | 'en') => ownForms(c, l).filter((w) => l !== 'fr' || !unsureNames.has(`${normalize(w)}|${art}`));
    const topic = c.topic && size.get(c.topic)! <= BROAD_TOPIC ? [`dalt-${c.topic}`] : [];
    items.push([n++, -1, 0, 0, words('fr'), words('en'), [...new Set([...ownForms(c, 'ar'), ...ownForms(c, 'ar-LB')])], [c.category === 'verb' ? 'verb' : 'object', ...topic], SENSITIVE.has(c.id) ? PICTO_SENSITIVE : 0, 0, DALT + art]);
  }
  // Every other drawing (a variant, an example, another character): found by key only, never by a word.
  const had = new Set(items.map((x) => x[10]));
  for (const art of new Set([...Object.values(DALT_SITUATION_WORDS), ...d.assets.keys()])) {
    const key = DALT + art;
    if (had.has(key) || !daltArt(art.split('@')[0])) continue;
    had.add(key);
    items.push([n++, -1, 0, 0, [], [], [], ['object'], 0, 0, key]);
  }
  return { ...raw, libs: ['dalt', ...(raw.libs ?? [])], items: [...items, ...raw.items.map((it) => { const x = [...it] as PictoItem; x[9] = (it[9] ?? 0) + 1; return x; })] };
}
