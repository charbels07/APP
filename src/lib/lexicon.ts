import { SYMBOL_DEFAULTS } from '../data/symbolMap';
import { BUILTIN_CONCEPTS } from '../data/concepts';
import { conceptsFor, DIALECTS } from '../data/dialects';
import { daltDefault, daltSymbol, isDaltKey } from './dalt';
import { LANGS, type CellDisplay, type CellPic, type Concept, type Lang, type Profile, type Settings, type SymbolRef, type WordClass } from '../model/types';

/**
 * Resolves concepts through the profile (custom words + family overrides). The Arabic words of
 * the built-in vocabulary are those of the dialect the family chose (settings.arabic).
 */
export function getConcept(profile: Profile, id: string): Concept | undefined {
  const c = profile.customConcepts[id] ?? conceptsFor(profile.settings.arabic)[id];
  // An id named like something every object has ("toString"…) finds a function, not a word.
  return c && typeof c === 'object' ? c : undefined;
}

/** Communication languages the app offers for this child: no Arabic when the family chose "none". */
export function availableLangs(settings: Pick<Settings, 'arabic'>): Lang[] {
  return settings.arabic === 'none' ? LANGS.filter((l) => l !== 'ar') : LANGS;
}

export function allConceptIds(profile: Profile): string[] {
  return [...Object.keys(BUILTIN_CONCEPTS), ...Object.keys(profile.customConcepts)];
}

export function label(profile: Profile, id: string, lang: Lang): string {
  const override = profile.overrides[id]?.labels?.[lang];
  if (override) return override;
  const c = getConcept(profile, id);
  if (!c) return id;
  if (profile.settings.gender === 'f' && c.labelsF?.[lang]) return c.labelsF[lang]!;
  if (lang === 'ar' && c.lb && profile.settings.arabic === 'lb') return c.lb;
  return c.labels[lang] || c.labels.fr || c.labels.en || id;
}

/** Default (non-gendered, non-overridden) label, used by the grammar engine. */
export function baseLabel(profile: Profile, id: string, lang: Lang): string {
  const c = getConcept(profile, id);
  if (lang === 'ar' && c?.lb && profile.settings.arabic === 'lb') return c.lb;
  return c?.labels[lang] ?? id;
}

export function hasOverrideLabel(profile: Profile, id: string, lang: Lang): boolean {
  return !!profile.overrides[id]?.labels?.[lang];
}

/**
 * A folder's name ("Body", "Food"…) is a way in to its words, never a word: the app does not say
 * it, does not put it in the sentence and does not offer it where a word is chosen.
 */
export function isFolderName(profile: Profile, id: string): boolean {
  return getConcept(profile, id)?.cls === 'folder';
}

export function wordClass(profile: Profile, id: string): WordClass {
  return profile.overrides[id]?.cls ?? getConcept(profile, id)?.cls ?? 'noun';
}

export function display(profile: Profile, id: string): CellDisplay {
  return profile.overrides[id]?.display ?? 'both';
}

const symbolCache = new Map<string, SymbolRef>();
/** Returns a shared object per distinct symbol so memoised cells don't re-render. */
function intern(s: SymbolRef): SymbolRef {
  const key = s.kind === 'picto' ? `p${s.key} ${s.look ?? ''}` : s.kind === 'emoji' ? `e${s.value}` : `m${s.name}`;
  let v = symbolCache.get(key);
  if (!v) symbolCache.set(key, (v = s));
  return v;
}

/**
 * Symbol shown for a concept, honouring personal photos, the chosen symbol set and the child's
 * character. `pic`: what one card says about its own picture (`cell.pic`, `step.pic`).
 */
export function symbolOf(profile: Profile, id: string, pic?: CellPic): SymbolRef {
  const s = rawSymbolOf(profile, id);
  if (s.kind !== 'picto' || !(isDaltKey(s.key) || pic?.art)) return intern(s);
  return intern(daltSymbol(profile.settings, s.key, pic, s.look));
}

/** The word's own picture, before the character: its key and the look kept with it (src/lib/dalt.ts). */
export function wordPicture(profile: Profile, id: string): { key?: string; look?: string } {
  const s = rawSymbolOf(profile, id);
  return s.kind === 'picto' ? { key: s.key, look: s.look } : {};
}

function rawSymbolOf(profile: Profile, id: string): SymbolRef {
  const override = profile.overrides[id]?.symbol;
  if (override) {
    if (override.kind === 'picto' && profile.settings.symbolSet === 'emoji') {
      return { kind: 'emoji', value: getConcept(profile, id)?.emoji ?? '⬜' };
    }
    return override;
  }
  const c = getConcept(profile, id);
  const dalt = profile.settings.symbolSet !== 'emoji' ? daltDefault(profile.settings, id) : undefined;
  if (dalt) return { kind: 'picto', key: dalt };
  if (profile.settings.symbolSet !== 'emoji' && SYMBOL_DEFAULTS[id]) {
    return { kind: 'picto', key: SYMBOL_DEFAULTS[id] };
  }
  return { kind: 'emoji', value: c?.emoji || '⬜' };
}

export function audioOf(profile: Profile, id: string, lang: Lang): string | undefined {
  return profile.overrides[id]?.audio?.[lang];
}

/**
 * BCP-47 tag for speech synthesis. Tablets rarely have a voice per Arabic dialect: Arabic asks
 * for the Standard (Saudi) voice, and lib/voices picks the dialect's own voice when one exists.
 */
export function speechTag(lang: Lang): string {
  return lang === 'fr' ? 'fr-FR' : lang === 'en' ? 'en-US' : 'ar-SA';
}

/** Locale of the chosen Arabic (ar-EG, ar-LB…): the voice and the speech recognition to prefer. */
export function arabicLocale(settings: Pick<Settings, 'arabic'>): string {
  const d = settings.arabic;
  return DIALECTS[!d || d === 'none' ? 'lb' : d].locale;
}

/** Name of a communication language as shown to the family: « عربي (مصري) ». */
export function langName(settings: Pick<Settings, 'arabic'>, lang: Lang): string {
  if (lang === 'fr') return 'Français';
  if (lang === 'en') return 'English';
  const d = settings.arabic;
  return DIALECTS[!d || d === 'none' ? 'lb' : d].langName;
}

export const isRtl = (lang: Lang) => lang === 'ar';
