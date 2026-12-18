/**
 * Present tense of a verb the app has no table for: a verb the family added (« ranger » → « je range »).
 * The app's own verbs keep their tables (src/data/verbForms.ts). Pure: takes the word written on the card.
 *
 * Only what the rules of the language decide surely: a verb they do not cover is left as written
 * (an infinitive is better than a wrong form).
 */
import { VOWEL } from '../data/verbForms';

type Six = [string, string, string, string, string, string];

/** Common verbs outside the regular patterns, by infinitive (their compounds follow: « revenir », « apprendre »). */
const FR_IRREGULAR: Record<string, Six> = {
  aller: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
  avoir: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
  être: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
  faire: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
  dire: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'],
  voir: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'],
  savoir: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'],
  pouvoir: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
  vouloir: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'],
  devoir: ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent'],
  recevoir: ['reçois', 'reçois', 'reçoit', 'recevons', 'recevez', 'reçoivent'],
  boire: ['bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent'],
  croire: ['crois', 'crois', 'croit', 'croyons', 'croyez', 'croient'],
  lire: ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'],
  écrire: ['écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent'],
  revoir: ['revois', 'revois', 'revoit', 'revoyons', 'revoyez', 'revoient'],
  prévoir: ['prévois', 'prévois', 'prévoit', 'prévoyons', 'prévoyez', 'prévoient'],
  inscrire: ['inscris', 'inscris', 'inscrit', 'inscrivons', 'inscrivez', 'inscrivent'],
  sourire: ['souris', 'souris', 'sourit', 'sourions', 'souriez', 'sourient'],
  rire: ['ris', 'ris', 'rit', 'rions', 'riez', 'rient'],
  vivre: ['vis', 'vis', 'vit', 'vivons', 'vivez', 'vivent'],
  suivre: ['suis', 'suis', 'suit', 'suivons', 'suivez', 'suivent'],
  conduire: ['conduis', 'conduis', 'conduit', 'conduisons', 'conduisez', 'conduisent'],
  construire: ['construis', 'construis', 'construit', 'construisons', 'construisez', 'construisent'],
  cuire: ['cuis', 'cuis', 'cuit', 'cuisons', 'cuisez', 'cuisent'],
  connaître: ['connais', 'connais', 'connaît', 'connaissons', 'connaissez', 'connaissent'],
  mettre: ['mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'],
  battre: ['bats', 'bats', 'bat', 'battons', 'battez', 'battent'],
  prendre: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
  venir: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
  tenir: ['tiens', 'tiens', 'tient', 'tenons', 'tenez', 'tiennent'],
  courir: ['cours', 'cours', 'court', 'courons', 'courez', 'courent'],
  mourir: ['meurs', 'meurs', 'meurt', 'mourons', 'mourez', 'meurent'],
  partir: ['pars', 'pars', 'part', 'partons', 'partez', 'partent'],
  sortir: ['sors', 'sors', 'sort', 'sortons', 'sortez', 'sortent'],
  dormir: ['dors', 'dors', 'dort', 'dormons', 'dormez', 'dorment'],
  sentir: ['sens', 'sens', 'sent', 'sentons', 'sentez', 'sentent'],
  mentir: ['mens', 'mens', 'ment', 'mentons', 'mentez', 'mentent'],
  servir: ['sers', 'sers', 'sert', 'servons', 'servez', 'servent'],
  asseoir: ['assieds', 'assieds', 'assied', 'asseyons', 'asseyez', 'asseyent'],
  plaire: ['plais', 'plais', 'plaît', 'plaisons', 'plaisez', 'plaisent'],
  peindre: ['peins', 'peins', 'peint', 'peignons', 'peignez', 'peignent'],
  éteindre: ['éteins', 'éteins', 'éteint', 'éteignons', 'éteignez', 'éteignent'],
  craindre: ['crains', 'crains', 'craint', 'craignons', 'craignez', 'craignent'],
  joindre: ['joins', 'joins', 'joint', 'joignons', 'joignez', 'joignent'],
};
/** Longest first, so « revenir » meets « venir » and « apprendre » meets « prendre ». */
const IRREGULAR_ENDS = Object.keys(FR_IRREGULAR).sort((a, b) => b.length - a.length);
/** Compounds are only looked for where the family really exists (« dire » is not in « applaudir »). */
const WITH_COMPOUNDS = new Set(['venir', 'tenir', 'prendre', 'mettre', 'battre', 'faire', 'écrire', 'courir', 'partir', 'sortir', 'dormir', 'sentir', 'mentir', 'servir', 'connaître', 'conduire', 'construire', 'recevoir', 'vivre', 'suivre', 'lire', 'plaire']);
/** Verbs in -ir said like the -er ones (« j'ouvre », « je cueille »). */
const IR_LIKE_ER = /(ouvrir|couvrir|offrir|souffrir|cueillir)$/;
/** Endings the rules cannot decide: left as written. */
const FR_UNSURE = /(fuir|bouillir|quérir|vêtir|haïr|ouïr|faillir|oir|oire|aître|oître|indre|oudre|aire|uire|ivre|ore|ure|rompre|vaincre)$/;

function frOneWord(verb: string): Six | undefined {
  if (FR_IRREGULAR[verb]) return FR_IRREGULAR[verb];
  for (const end of IRREGULAR_ENDS) {
    if (!WITH_COMPOUNDS.has(end) || !verb.endsWith(end) || verb.length - end.length > 4) continue;
    const head = verb.slice(0, -end.length);
    return FR_IRREGULAR[end].map((f) => head + f) as Six;
  }
  if (IR_LIKE_ER.test(verb)) {
    const s = verb.slice(0, -2);
    return [`${s}e`, `${s}es`, `${s}e`, `${s}ons`, `${s}ez`, `${s}ent`];
  }
  if (FR_UNSURE.test(verb)) return undefined;
  if (verb.endsWith('er') && verb.length > 3) {
    const s = verb.slice(0, -2);
    // Before a silent ending: « nettoyer » → nettoie, « répéter » → répète, « lever » → lève, « appeler » → appelle.
    let soft = s;
    if (/[ou]y$/.test(s)) soft = `${s.slice(0, -1)}i`;
    else if (/(appel|jet)$/.test(s)) soft = s + s.slice(-1);
    else if (/é[^aeiouyéèêàâîôû]+$/.test(s)) soft = s.replace(/é([^é]+)$/, 'è$1');
    else if (/e([bcdfgjklmnprstvz]|[bcdfgptv][lr])$/.test(s)) soft = s.replace(/e([^e]+)$/, 'è$1');
    const nous = s.endsWith('g') ? `${s}eons` : s.endsWith('c') ? `${s.slice(0, -1)}çons` : `${s}ons`;
    return [`${soft}e`, `${soft}es`, `${soft}e`, nous, `${s}ez`, `${soft}ent`];
  }
  if (verb.endsWith('ir') && verb.length > 3) {
    const s = verb.slice(0, -2);
    return [`${s}is`, `${s}is`, `${s}it`, `${s}issons`, `${s}issez`, `${s}issent`];
  }
  if (verb.endsWith('dre')) {
    const s = verb.slice(0, -2);
    return [`${s}s`, `${s}s`, s, `${s}ons`, `${s}ez`, `${s}ent`];
  }
  return undefined;
}

const FR_SELF = ['me', 'te', 'se', 'nous', 'vous', 'se'];

/**
 * French: the form after je / tu / il / nous / vous / ils (0–5) of a verb written as on its card
 * (« Ranger », « ranger les jouets », « se laver », « s'amuser »). Undefined when the rules do not say.
 */
export function frPresent(written: string, person: number): string | undefined {
  const words = written.trim().toLowerCase().replace(/’/g, "'").split(/\s+/);
  let self = false;
  if (words[0] === 'se' && words.length > 1) {
    self = true;
    words.shift();
  } else if (words[0]?.startsWith("s'") && words[0].length > 2) {
    self = true;
    words[0] = words[0].slice(2);
  }
  const verb = words[0];
  if (!verb || !/^[a-zàâäçéèêëîïôöùûü]+$/.test(verb)) return undefined;
  const form = frOneWord(verb)?.[person];
  if (!form) return undefined;
  const rest = words.slice(1).join(' ');
  let out = form;
  if (self) {
    const me = FR_SELF[person];
    out = me.endsWith('e') && VOWEL.test(form) ? `${me[0]}'${form}` : `${me} ${form}`;
  }
  return rest ? `${out} ${rest}` : out;
}

/** English words that never take -s (« she can »). */
const EN_NO_S = new Set(['can', 'could', 'will', 'would', 'shall', 'should', 'may', 'might', 'must']);

/** English: the form after he / she (« tidy » → « tidies », « tidy up » → « tidies up »). */
export function en3sg(written: string): string | undefined {
  const words = written.trim().toLowerCase().split(/\s+/);
  const verb = words[0];
  if (!verb || !/^[a-z]+$/.test(verb) || EN_NO_S.has(verb)) return undefined;
  let form: string;
  if (verb === 'be') form = 'is';
  else if (verb === 'have') form = 'has';
  else if (/[^aeiou]y$/.test(verb)) form = `${verb.slice(0, -1)}ies`;
  else if (/(s|x|z|ch|sh|o)$/.test(verb)) form = `${verb}es`;
  else form = `${verb}s`;
  return [form, ...words.slice(1)].join(' ');
}
