/**
 * Present tense of a verb the app has no table for: a verb the family added (« ranger » → « je range »).
 * The app's own verbs keep their tables (src/data/verbForms.ts). Pure: takes the word written on the card.
 *
 * Regular verbs by rule, the irregular ones by family (« venir », « prendre », « peindre »…) or one by one.
 * The few verbs French itself leaves without these forms (« clore », « frire »…) stay as written.
 */
import { VOWEL } from '../data/verbForms';

type Six = [string, string, string, string, string, string];

/** Verbs that follow no family, by infinitive. '' = a form that does not exist (« il faut » only). */
const FR_EXACT: Record<string, Six> = {
  aller: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
  avoir: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
  être: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
  dire: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'],
  redire: ['redis', 'redis', 'redit', 'redisons', 'redites', 'redisent'],
  maudire: ['maudis', 'maudis', 'maudit', 'maudissons', 'maudissez', 'maudissent'],
  rire: ['ris', 'ris', 'rit', 'rions', 'riez', 'rient'],
  sourire: ['souris', 'souris', 'sourit', 'sourions', 'souriez', 'sourient'],
  voir: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'],
  revoir: ['revois', 'revois', 'revoit', 'revoyons', 'revoyez', 'revoient'],
  prévoir: ['prévois', 'prévois', 'prévoit', 'prévoyons', 'prévoyez', 'prévoient'],
  entrevoir: ['entrevois', 'entrevois', 'entrevoit', 'entrevoyons', 'entrevoyez', 'entrevoient'],
  pourvoir: ['pourvois', 'pourvois', 'pourvoit', 'pourvoyons', 'pourvoyez', 'pourvoient'],
  savoir: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'],
  pouvoir: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
  vouloir: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'],
  devoir: ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent'],
  falloir: ['', '', 'faut', '', '', ''],
  pleuvoir: ['', '', 'pleut', '', '', 'pleuvent'],
  boire: ['bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent'],
  croire: ['crois', 'crois', 'croit', 'croyons', 'croyez', 'croient'],
  croître: ['croîs', 'croîs', 'croît', 'croissons', 'croissez', 'croissent'],
  accroître: ['accrois', 'accrois', 'accroît', 'accroissons', 'accroissez', 'accroissent'],
  décroître: ['décrois', 'décrois', 'décroît', 'décroissons', 'décroissez', 'décroissent'],
  mourir: ['meurs', 'meurs', 'meurt', 'mourons', 'mourez', 'meurent'],
  bouillir: ['bous', 'bous', 'bout', 'bouillons', 'bouillez', 'bouillent'],
  haïr: ['hais', 'hais', 'hait', 'haïssons', 'haïssez', 'haïssent'],
};
/** « partir », « sortir », « servir » and their real compounds (« répartir », « assortir », « asservir » are like « finir »). */
for (const v of ['partir', 'repartir', 'départir', 'sortir', 'ressortir', 'servir', 'resservir', 'desservir']) {
  const one = v.slice(0, -3);
  const all = v.slice(0, -2);
  FR_EXACT[v] = [`${one}s`, `${one}s`, `${one}t`, `${all}ons`, `${all}ez`, `${all}ent`];
}

const likeEr: Six = ['e', 'es', 'e', 'ons', 'ez', 'ent'];
/**
 * Families: every verb that ends this way is said this way (« revenir », « apprendre », « éteindre »).
 * [what the infinitive ends with, how many of its last letters go, the six endings]. The first that fits wins.
 */
const FR_FAMILIES: [string, number, Six][] = [
  ['cevoir', 6, ['çois', 'çois', 'çoit', 'cevons', 'cevez', 'çoivent']],
  ['mouvoir', 7, ['meus', 'meus', 'meut', 'mouvons', 'mouvez', 'meuvent']],
  ['valoir', 6, ['vaux', 'vaux', 'vaut', 'valons', 'valez', 'valent']],
  ['asseoir', 7, ['assieds', 'assieds', 'assied', 'asseyons', 'asseyez', 'asseyent']],
  ['venir', 4, ['iens', 'iens', 'ient', 'enons', 'enez', 'iennent']],
  ['tenir', 4, ['iens', 'iens', 'ient', 'enons', 'enez', 'iennent']],
  ['courir', 2, ['s', 's', 't', 'ons', 'ez', 'ent']],
  ['quérir', 4, ['iers', 'iers', 'iert', 'érons', 'érez', 'ièrent']],
  ['sentir', 3, ['s', 's', 't', 'tons', 'tez', 'tent']],
  ['mentir', 3, ['s', 's', 't', 'tons', 'tez', 'tent']],
  ['repentir', 3, ['s', 's', 't', 'tons', 'tez', 'tent']],
  ['dormir', 3, ['s', 's', 't', 'mons', 'mez', 'ment']],
  ['vêtir', 2, ['s', 's', '', 'ons', 'ez', 'ent']],
  ['fuir', 2, ['is', 'is', 'it', 'yons', 'yez', 'ient']],
  ['ouvrir', 2, likeEr],
  ['offrir', 2, likeEr],
  ['souffrir', 2, likeEr],
  ['cueillir', 2, likeEr],
  ['assaillir', 2, likeEr],
  ['tressaillir', 2, likeEr],
  ['défaillir', 2, likeEr],
  ['faire', 4, ['ais', 'ais', 'ait', 'aisons', 'aites', 'ont']],
  ['plaire', 3, ['is', 'is', 'ît', 'isons', 'isez', 'isent']],
  ['traire', 3, ['is', 'is', 'it', 'yons', 'yez', 'ient']],
  ['taire', 3, ['is', 'is', 'it', 'isons', 'isez', 'isent']],
  ['crire', 2, ['s', 's', 't', 'vons', 'vez', 'vent']],
  ['dire', 2, ['s', 's', 't', 'sons', 'sez', 'sent']],
  ['lire', 2, ['s', 's', 't', 'sons', 'sez', 'sent']],
  ['suffire', 2, ['s', 's', 't', 'sons', 'sez', 'sent']],
  ['confire', 2, ['s', 's', 't', 'sons', 'sez', 'sent']],
  ['uire', 2, ['s', 's', 't', 'sons', 'sez', 'sent']],
  ['ivre', 3, ['s', 's', 't', 'vons', 'vez', 'vent']],
  ['clure', 2, ['s', 's', 't', 'ons', 'ez', 'ent']],
  ['rompre', 2, ['s', 's', 't', 'ons', 'ez', 'ent']],
  ['vaincre', 3, ['cs', 'cs', 'c', 'quons', 'quez', 'quent']],
  ['mettre', 3, ['s', 's', '', 'tons', 'tez', 'tent']],
  ['battre', 3, ['s', 's', '', 'tons', 'tez', 'tent']],
  ['aître', 4, ['is', 'is', 'ît', 'issons', 'issez', 'issent']],
  ['aindre', 4, ['ns', 'ns', 'nt', 'gnons', 'gnez', 'gnent']],
  ['eindre', 4, ['ns', 'ns', 'nt', 'gnons', 'gnez', 'gnent']],
  ['oindre', 4, ['ns', 'ns', 'nt', 'gnons', 'gnez', 'gnent']],
  ['soudre', 4, ['us', 'us', 'ut', 'lvons', 'lvez', 'lvent']],
  ['coudre', 3, ['ds', 'ds', 'd', 'sons', 'sez', 'sent']],
  ['moudre', 3, ['ds', 'ds', 'd', 'lons', 'lez', 'lent']],
  ['prendre', 3, ['ds', 'ds', 'd', 'ons', 'ez', 'nent']],
  ['dre', 2, ['s', 's', '', 'ons', 'ez', 'ent']],
];

/** Verbs in -eler / -eter written with « è » (« j'achète », « il gèle »); the others double the letter (« j'appelle », « je jette »). */
const E_GRAVE = new Set(['celer', 'déceler', 'receler', 'ciseler', 'démanteler', 'écarteler', 'geler', 'congeler', 'dégeler', 'regeler', 'surgeler', 'marteler', 'modeler', 'remodeler', 'peler', 'harceler', 'acheter', 'racheter', 'crocheter', 'fileter', 'fureter', 'haleter', 'corseter']);

function frOneWord(verb: string): Six | undefined {
  if (FR_EXACT[verb]) return FR_EXACT[verb];
  for (const [end, cut, six] of FR_FAMILIES) {
    if (!verb.endsWith(end)) continue;
    const head = verb.slice(0, verb.length - cut);
    return six.map((e) => head + e) as Six;
  }
  if (verb.endsWith('er') && verb.length > 3) {
    const s = verb.slice(0, -2);
    // Before a silent ending: « nettoyer » → nettoie, « répéter » → répète, « lever » → lève, « appeler » → appelle.
    let soft = s;
    if (/[aou]y$/.test(s)) soft = `${s.slice(0, -1)}i`;
    else if (/é[^aeiouyéèêàâîôû]+$/.test(s)) soft = s.replace(/é([^é]+)$/, 'è$1');
    else if (/e[lt]$/.test(s) && !E_GRAVE.has(verb)) soft = s + s.slice(-1);
    else if (/e([bcdfgjklmnprstvz]|[bcdfgptv][lr])$/.test(s)) soft = s.replace(/e([^e]+)$/, 'è$1');
    const nous = s.endsWith('g') ? `${s}eons` : s.endsWith('c') ? `${s.slice(0, -1)}çons` : `${s}ons`;
    return [`${soft}e`, `${soft}es`, `${soft}e`, nous, `${s}ez`, `${soft}ent`];
  }
  // Every other verb in -ir is said like « finir ».
  if (verb.endsWith('ir') && verb.length > 3) {
    const s = verb.slice(0, -2);
    return [`${s}is`, `${s}is`, `${s}it`, `${s}issons`, `${s}issez`, `${s}issent`];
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
  let en = false;
  if (words[0] === "s'en" && words.length > 1) {
    self = en = true;
    words.shift();
  } else if (words[0] === 'se' && words.length > 1) {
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
    if (en) out = me.endsWith('e') ? `${me[0]}'en ${form}` : `${me} en ${form}`;
    else out = me.endsWith('e') && VOWEL.test(form) ? `${me[0]}'${form}` : `${me} ${form}`;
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
