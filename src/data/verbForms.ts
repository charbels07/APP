/**
 * Verb forms the sentence strip can say (present tense, French and English).
 * Data only (no imports that run): read by src/lib/grammar.ts and by scripts/build-voice-packs.ts,
 * which must give a clip to every form the app can say.
 */
export const FR: Record<string, [string, string, string, string, string, string]> = {
  want: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'],
  go: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
  do: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
  have: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
  be: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
  like: ['aime', 'aimes', 'aime', 'aimons', 'aimez', 'aiment'],
  can: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
  help: ['aide', 'aides', 'aide', 'aidons', 'aidez', 'aident'],
  give: ['donne', 'donnes', 'donne', 'donnons', 'donnez', 'donnent'],
  look: ['regarde', 'regardes', 'regarde', 'regardons', 'regardez', 'regardent'],
  come: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
  say: ['dis', 'dis', 'dit', 'disons', 'dites', 'disent'],
  know: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'],
  take: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
  eat: ['mange', 'manges', 'mange', 'mangeons', 'mangez', 'mangent'],
  drink: ['bois', 'bois', 'boit', 'buvons', 'buvez', 'boivent'],
  play: ['joue', 'joues', 'joue', 'jouons', 'jouez', 'jouent'],
  put: ['mets', 'mets', 'met', 'mettons', 'mettez', 'mettent'],
  open: ['ouvre', 'ouvres', 'ouvre', 'ouvrons', 'ouvrez', 'ouvrent'],
  stop_v: ['arrête', 'arrêtes', 'arrête', 'arrêtons', 'arrêtez', 'arrêtent'],
  finish: ['finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent'],
  read: ['lis', 'lis', 'lit', 'lisons', 'lisez', 'lisent'],
  write: ['écris', 'écris', 'écrit', 'écrivons', 'écrivez', 'écrivent'],
  wait: ['attends', 'attends', 'attend', 'attendons', 'attendez', 'attendent'],
  sing: ['chante', 'chantes', 'chante', 'chantons', 'chantez', 'chantent'],
  dance: ['danse', 'danses', 'danse', 'dansons', 'dansez', 'dansent'],
  draw: ['dessine', 'dessines', 'dessine', 'dessinons', 'dessinez', 'dessinent'],
  spit: ['crache', 'craches', 'crache', 'crachons', 'crachez', 'crachent'],
  wake_up: ['me réveille', 'te réveilles', 'se réveille', 'nous réveillons', 'vous réveillez', 'se réveillent'],
  get_dressed: ["m'habille", "t'habilles", "s'habille", 'nous habillons', 'vous habillez', "s'habillent"],
  brush_teeth: [
    'me brosse les dents',
    'te brosses les dents',
    'se brosse les dents',
    'nous brossons les dents',
    'vous brossez les dents',
    'se brossent les dents',
  ],
  run: ['cours', 'cours', 'court', 'courons', 'courez', 'courent'],
  walk_v: ['marche', 'marches', 'marche', 'marchons', 'marchez', 'marchent'],
  jump: ['saute', 'sautes', 'saute', 'sautons', 'sautez', 'sautent'],
  sit: ["m'assieds", "t'assieds", "s'assied", 'nous asseyons', 'vous asseyez', "s'asseyent"],
  stand: ['me lève', 'te lèves', 'se lève', 'nous levons', 'vous levez', 'se lèvent'],
  sleep: ['dors', 'dors', 'dort', 'dormons', 'dormez', 'dorment'],
  see: ['vois', 'vois', 'voit', 'voyons', 'voyez', 'voient'],
  listen: ['écoute', 'écoutes', 'écoute', 'écoutons', 'écoutez', 'écoutent'],
  talk: ['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent'],
  think: ['pense', 'penses', 'pense', 'pensons', 'pensez', 'pensent'],
  push: ['pousse', 'pousses', 'pousse', 'poussons', 'poussez', 'poussent'],
  pull: ['tire', 'tires', 'tire', 'tirons', 'tirez', 'tirent'],
  throw: ['lance', 'lances', 'lance', 'lançons', 'lancez', 'lancent'],
  close: ['ferme', 'fermes', 'ferme', 'fermons', 'fermez', 'ferment'],
  cut: ['coupe', 'coupes', 'coupe', 'coupons', 'coupez', 'coupent'],
  wash: ['lave', 'laves', 'lave', 'lavons', 'lavez', 'lavent'],
  cook: ['cuisine', 'cuisines', 'cuisine', 'cuisinons', 'cuisinez', 'cuisinent'],
  laugh: ['ris', 'ris', 'rit', 'rions', 'riez', 'rient'],
  cry: ['pleure', 'pleures', 'pleure', 'pleurons', 'pleurez', 'pleurent'],
};

/** English: [3rd person singular] (+ special forms for "be"). */
export const EN_3SG: Record<string, string> = {
  want: 'wants', go: 'goes', do: 'does', have: 'has', like: 'likes', help: 'helps', give: 'gives',
  look: 'looks', come: 'comes', say: 'says', know: 'knows', take: 'takes', eat: 'eats', drink: 'drinks',
  play: 'plays', put: 'puts', open: 'opens', stop_v: 'stops', finish: 'finishes', read: 'reads',
  write: 'writes', wait: 'waits', sing: 'sings', dance: 'dances', draw: 'draws', spit: 'spits',
  wake_up: 'wakes up', get_dressed: 'gets dressed', brush_teeth: 'brushes teeth',
  run: 'runs', walk_v: 'walks', jump: 'jumps', sit: 'sits', stand: 'stands up', sleep: 'sleeps',
  see: 'sees', listen: 'listens', talk: 'talks', think: 'thinks', push: 'pushes', pull: 'pulls',
  throw: 'throws', close: 'closes', cut: 'cuts', wash: 'washes', cook: 'cooks', laugh: 'laughs',
  cry: 'cries',
};
export const EN_BE = ['am', 'are', 'is', 'are', 'are', 'are'];

export const VOWEL = /^[aeéèêëiîïoôuùûyh]/i;

/**
 * Every form of a verb the strip can produce in this language, beyond the words written on the cards:
 * conjugated verbs, the French negation (« ne veux », « n'aime ») and the elided « j'aime ».
 */
export function spokenVerbForms(lang: 'fr' | 'en' | 'ar'): string[] {
  const out = new Set<string>();
  if (lang === 'fr') {
    for (const forms of Object.values(FR)) {
      forms.forEach((f, person) => {
        out.add(f);
        out.add(VOWEL.test(f) ? `n'${f}` : `ne ${f}`);
        if (person === 0 && VOWEL.test(f)) out.add(`j'${f}`);
      });
    }
  }
  if (lang === 'en') {
    for (const f of Object.values(EN_3SG)) out.add(f);
    for (const f of EN_BE) out.add(f);
  }
  return [...out];
}
