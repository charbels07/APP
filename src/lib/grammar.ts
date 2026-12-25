/**
 * Sentence-strip grammar (spec §10, COM-03).
 *
 * The strip stores *concepts*; this module computes the surface form of each
 * word (conjugation, elision, negation). It never changes the board: a
 * conjugated word always maps back to its source concept/position.
 *
 * Scope of this draft: present tense agreement for French and English.
 * Arabic morphology (gender, person, dual…) must be specified with the
 * speech-language therapist and native speakers before it is implemented.
 */
import type { CellPic, Lang, Profile, StripItem } from '../model/types';
import { EN_3SG, EN_BE, FR, VOWEL } from '../data/verbForms';
import { en3sg, frPresent } from './conjugate';
import { clipFor } from './dialectVoice';
import { audioOf, baseLabel, getConcept, hasOverrideLabel, label, wordClass } from './lexicon';

/** je, tu, il/elle, nous, vous, ils/elles */
const PERSON: Record<string, number> = { i: 0, you: 1, he: 2, she: 2, we: 3, you_pl: 4, they: 5 };


export interface Token {
  key: string;
  text: string;
  lang: Lang;
  /** Concept the token came from (for "show me where" and recorded audio). */
  concept?: string;
  /** The card's own picture (a character chosen for this card). */
  pic?: CellPic;
  /** Recorded audio to play instead of synthesis, if the surface form is unchanged. */
  audio?: string;
  /** Voice pack that has a clip saying exactly this word (see lib/dialectVoice). */
  clip?: string;
  /** What the clip says when it covers the next word too (« j'aime »). */
  clipText?: string;
  /** Already said by the clip of the word before: nothing more to say for this one. */
  saidBefore?: boolean;
  /** Typed text: the picture shown with it (a word of the boards, or a library pictogram). */
  picture?: { word?: string; picto?: string };
}

/**
 * Words a voice pack can say (and that the family has not recorded themselves).
 * « j' » is never said alone: with the verb after it, as one clip (« j'aime ») or by the device's voice.
 */
function withClips(tokens: Token[], profile: Profile): Token[] {
  for (let k = 0; k < tokens.length; k++) {
    const t = tokens[k];
    if (t.audio) continue;
    const next = tokens[k + 1];
    if (t.text.endsWith("'") && next && next.lang === t.lang && !next.audio) {
      const both = t.text + next.text;
      const pack = clipFor(profile.settings, t.lang, both);
      if (pack) {
        t.clip = pack;
        t.clipText = both;
        next.saidBefore = true;
      }
      k++;
      continue;
    }
    const pack = clipFor(profile.settings, t.lang, t.text);
    if (pack) t.clip = pack;
  }
  return tokens;
}

export function renderStrip(items: StripItem[], profile: Profile): Token[] {
  const grammar = profile.settings.grammar;
  const tokens: Token[] = items.map((it) => {
    if (it.kind === 'text') return { key: it.key, text: it.text, lang: it.lang, ...(it.word || it.picto ? { picture: { word: it.word, picto: it.picto } } : {}) };
    return {
      key: it.key,
      text: label(profile, it.concept, it.lang),
      lang: it.lang,
      concept: it.concept,
      ...(it.pic ? { pic: it.pic } : {}),
      audio: audioOf(profile, it.concept, it.lang),
    };
  });
  if (!grammar) return withClips(tokens, profile);

  const conjugated = new Set<number>();
  for (let k = 1; k < items.length; k++) {
    const prev = items[k - 1];
    const cur = items[k];
    if (prev.kind !== 'concept' || cur.kind !== 'concept' || prev.lang !== cur.lang) continue;
    const person = PERSON[prev.concept];
    if (person === undefined || wordClass(profile, cur.concept) !== 'verb') continue;
    // Respect a family override: if the label was customised, don't conjugate.
    if (hasOverrideLabel(profile, cur.concept, cur.lang)) continue;
    let form: string | undefined;
    if (cur.lang === 'fr') form = FR[cur.concept]?.[person];
    if (cur.lang === 'en') {
      if (cur.concept === 'be') form = EN_BE[person];
      else if (person === 2) form = EN_3SG[cur.concept];
    }
    // A verb the family added has no table: the rules of the language (« ranger » → « je range »).
    if (!form && getConcept(profile, cur.concept)?.custom) {
      const written = baseLabel(profile, cur.concept, cur.lang);
      if (cur.lang === 'fr') form = frPresent(written, person);
      if (cur.lang === 'en' && person === 2) form = en3sg(written);
      if (form === written) form = undefined;
    }
    if (form) {
      tokens[k].text = form;
      tokens[k].audio = undefined;
      conjugated.add(k);
    }
  }

  // French negation: pronoun + verb + "pas"  →  "ne/n'" before the verb.
  for (let k = 1; k < items.length; k++) {
    const cur = items[k];
    if (cur.kind !== 'concept' || cur.lang !== 'fr' || cur.concept !== 'not') continue;
    if (!conjugated.has(k - 1)) continue;
    const verb = tokens[k - 1];
    verb.text = VOWEL.test(verb.text) ? `n'${verb.text}` : `ne ${verb.text}`;
  }

  // French elision: "je" + vowel → "j'".
  for (let k = 0; k < items.length - 1; k++) {
    const cur = items[k];
    if (cur.kind !== 'concept' || cur.lang !== 'fr' || cur.concept !== 'i') continue;
    if (tokens[k].text !== baseLabel(profile, 'i', 'fr')) continue;
    const next = tokens[k + 1];
    if (next.lang === 'fr' && VOWEL.test(next.text) && conjugated.has(k + 1)) {
      tokens[k].text = "j'";
      tokens[k].audio = undefined;
    }
  }
  return withClips(tokens, profile);
}

/** Joins tokens of one language into a natural string ("j'" + "aime" → "j'aime"). */
export function joinTokens(tokens: Token[]): string {
  let out = '';
  for (const t of tokens) {
    if (!out) out = t.text;
    else out += (out.endsWith("'") ? '' : ' ') + t.text;
  }
  return out;
}

/**
 * Groups tokens into speech segments: consecutive synthesised words in the same
 * language are spoken together; recorded words are played as audio clips.
 */
export type Segment =
  | { kind: 'tts'; text: string; lang: Lang }
  /** The family's recording; `text` / `lang`: said by the device's voice while the file has not reached this device. */
  | { kind: 'audio'; media: string; text?: string; lang?: Lang }
  /** A word said by a voice pack (falls back to synthesis if the clip cannot be read). */
  | { kind: 'clip'; pack: string; text: string; lang: Lang };

/** How one word is said: the family's recording, else a voice pack, else synthesis. */
export const tokenSegment = (t: Pick<Token, 'text' | 'lang' | 'audio' | 'clip' | 'clipText'>): Segment =>
  t.audio
    ? { kind: 'audio', media: t.audio, text: t.text, lang: t.lang }
    : t.clip
      ? { kind: 'clip', pack: t.clip, text: t.clipText ?? t.text, lang: t.lang }
      : { kind: 'tts', text: t.text, lang: t.lang };

export function toSegments(tokens: Token[]): Segment[] {
  const segs: Segment[] = [];
  let buf: Token[] = [];
  const flush = () => {
    if (buf.length) segs.push({ kind: 'tts', text: joinTokens(buf), lang: buf[0].lang });
    buf = [];
  };
  for (const t of tokens) {
    if (t.saidBefore) continue;
    if (t.audio || t.clip) {
      flush();
      segs.push(tokenSegment(t));
    } else {
      if (buf.length && buf[0].lang !== t.lang) flush();
      buf.push(t);
    }
  }
  flush();
  return segs;
}

/**
 * Same segments as toSegments, plus where each word starts inside its segment,
 * so the app can follow along while it speaks (wiggling the word being said).
 * marks[i] lists the tokens of segment i with their character offset.
 */
export function toSpeechPlan(tokens: Token[]): { segments: Segment[]; marks: { token: number; start: number }[][] } {
  const segments: Segment[] = [];
  const marks: { token: number; start: number }[][] = [];
  let buf: number[] = [];
  const flush = () => {
    if (!buf.length) return;
    const own: { token: number; start: number }[] = [];
    let text = '';
    for (const k of buf) {
      if (text) text += text.endsWith("'") ? '' : ' ';
      own.push({ token: k, start: text.length });
      text += tokens[k].text;
    }
    segments.push({ kind: 'tts', text, lang: tokens[buf[0]].lang });
    marks.push(own);
    buf = [];
  };
  tokens.forEach((t, k) => {
    if (t.saidBefore) {
      // « j'aime » in one clip: the second word belongs to the clip of the first.
      marks[marks.length - 1]?.push({ token: k, start: tokens[k - 1].text.length });
    } else if (t.audio || t.clip) {
      flush();
      segments.push(tokenSegment(t));
      marks.push([{ token: k, start: 0 }]);
    } else {
      if (buf.length && tokens[buf[0]].lang !== t.lang) flush();
      buf.push(k);
    }
  });
  flush();
  return { segments, marks };
}

/**
 * Inflected verb forms → verb concept ("veux" → want), used to recognise
 * dictated sentences. Arabic is not covered yet (see note at the top).
 */
export function inflectedForms(lang: Lang): Map<string, string> {
  const m = new Map<string, string>();
  if (lang === 'fr') for (const [id, forms] of Object.entries(FR)) for (const f of forms) m.set(f, id);
  if (lang === 'en') {
    for (const [id, f] of Object.entries(EN_3SG)) m.set(f, id);
    for (const f of EN_BE) m.set(f, 'be');
  }
  return m;
}
