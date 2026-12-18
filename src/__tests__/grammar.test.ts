import { createDefaultProfile } from '../data/defaults';
import { joinTokens, renderStrip, toSegments } from '../lib/grammar';
import type { Lang, StripItem } from '../model/types';

const profile = createDefaultProfile();
let n = 0;
const strip = (lang: Lang, ...concepts: string[]): StripItem[] =>
  concepts.map((concept) => ({ key: `k${n++}`, kind: 'concept', concept, lang }));
const say = (items: StripItem[]) => joinTokens(renderStrip(items, profile));

describe('French agreement', () => {
  it('conjugates a verb after a subject pronoun', () => {
    expect(say(strip('fr', 'i', 'want', 'eat'))).toBe('je veux manger');
    expect(say(strip('fr', 'he', 'want', 'drink', 'water'))).toBe('il veut boire eau');
    expect(say(strip('fr', 'we', 'go', 'park'))).toBe('nous allons parc');
  });

  it('elides "je" before a vowel', () => {
    expect(say(strip('fr', 'i', 'like', 'chocolate'))).toBe("j'aime chocolat");
    expect(say(strip('fr', 'i', 'have', 'a_lot'))).toBe("j'ai beaucoup");
  });

  it('adds "ne / n\'" for negation', () => {
    expect(say(strip('fr', 'i', 'want', 'not'))).toBe('je ne veux pas');
    expect(say(strip('fr', 'i', 'like', 'not', 'play'))).toBe("je n'aime pas jouer");
  });

  it('handles reflexive verbs', () => {
    expect(say(strip('fr', 'i', 'get_dressed'))).toBe("je m'habille");
  });

  it('leaves words untouched when grammar is turned off', () => {
    const p = createDefaultProfile();
    p.settings.grammar = false;
    expect(joinTokens(renderStrip(strip('fr', 'i', 'want'), p))).toBe('je vouloir');
  });
});

describe('English agreement', () => {
  it('uses third person -s and forms of "be"', () => {
    expect(say(strip('en', 'she', 'want', 'more'))).toBe('she wants more');
    expect(say(strip('en', 'i', 'be', 'happy'))).toBe('I am happy');
    expect(say(strip('en', 'they', 'be', 'tired'))).toBe('they are tired');
  });
});

describe('code-switching (spec §26)', () => {
  it('keeps each word in the language it was added in, one speech segment per language', () => {
    const items = [...strip('fr', 'i', 'want'), ...strip('ar', 'water')];
    const segments = toSegments(renderStrip(items, profile));
    expect(segments).toEqual([
      { kind: 'tts', text: 'je veux', lang: 'fr' },
      { kind: 'tts', text: 'مي', lang: 'ar' },
    ]);
  });

  it('plays a recorded word as audio', () => {
    const p = createDefaultProfile();
    p.overrides.grandma = { audio: { ar: 'teta.m4a' } };
    const segments = toSegments(renderStrip(strip('ar', 'i', 'want', 'grandma'), p));
    expect(segments[segments.length - 1]).toMatchObject({ kind: 'audio', media: 'teta.m4a' });
  });
});

describe('a verb the family added', () => {
  const { frPresent, en3sg } = require('../lib/conjugate');
  const withVerb = (fr: string, en = fr) => {
    const p = createDefaultProfile();
    p.customConcepts.c_new = { id: 'c_new', cls: 'verb', labels: { fr, en, ar: fr }, emoji: '📦', custom: true };
    return p;
  };
  const say = (p: ReturnType<typeof createDefaultProfile>, lang: Lang, ...ids: string[]) =>
    joinTokens(renderStrip(ids.map((concept, k) => ({ kind: 'concept', key: String(k), concept, lang }) as StripItem), p));

  it('is conjugated after the pronoun (« je ranger » → « je range »)', () => {
    const p = withVerb('Ranger', 'tidy');
    expect(say(p, 'fr', 'i', 'c_new')).toBe('je range');
    expect(say(p, 'fr', 'we', 'c_new')).toBe('nous rangeons');
    expect(say(p, 'fr', 'i', 'c_new', 'not')).toBe('je ne range pas');
    expect(say(p, 'en', 'she', 'c_new')).toBe('she tidies');
    expect(say(p, 'en', 'i', 'c_new')).toBe('I tidy');
    expect(say(withVerb('écouter'), 'fr', 'i', 'c_new')).toBe("j'écoute");
    expect(say(withVerb('se laver'), 'fr', 'i', 'c_new')).toBe('je me lave');
  });

  it('stays as written when it is not a verb, or when the rules do not say', () => {
    const p = withVerb('Ranger');
    p.customConcepts.c_new.cls = 'noun';
    expect(say(p, 'fr', 'i', 'c_new')).toBe('je Ranger');
    expect(frPresent('clore', 0)).toBeUndefined();
    expect(frPresent('falloir', 0)).toBeUndefined();
    expect(frPresent('falloir', 2)).toBe('faut');
    expect(frPresent('123', 0)).toBeUndefined();
    expect(en3sg('can')).toBeUndefined();
  });

  it('follows the spelling rules of French', () => {
    const six = (v: string) => [0, 1, 2, 3, 4, 5].map((n) => frPresent(v, n)).join(' ');
    expect(six('ranger')).toBe('range ranges range rangeons rangez rangent');
    expect(six('lancer')).toBe('lance lances lance lançons lancez lancent');
    expect(six('nettoyer')).toBe('nettoie nettoies nettoie nettoyons nettoyez nettoient');
    expect(six('acheter')).toBe('achète achètes achète achetons achetez achètent');
    expect(six('appeler')).toBe('appelle appelles appelle appelons appelez appellent');
    expect(six('répéter')).toBe('répète répètes répète répétons répétez répètent');
    expect(six('protéger')).toBe('protège protèges protège protégeons protégez protègent');
    expect(six('choisir')).toBe('choisis choisis choisit choisissons choisissez choisissent');
    expect(six('descendre')).toBe('descends descends descend descendons descendez descendent');
    expect(six('apprendre')).toBe('apprends apprends apprend apprenons apprenez apprennent');
    expect(six('revenir')).toBe('reviens reviens revient revenons revenez reviennent');
    expect(six('dormir')).toBe('dors dors dort dormons dormez dorment');
    expect(six("s'amuser")).toBe("m'amuse t'amuses s'amuse nous amusons vous amusez s'amusent");
    for (const [v, f] of [['rester', 'reste'], ['chercher', 'cherche'], ['créer', 'crée'], ['vexer', 'vexe'], ['laver', 'lave'], ['regarder', 'regarde'], ['couper', 'coupe'], ['ouvrir', 'ouvre'], ['ranger les jouets', 'range les jouets'], ['applaudir', 'applaudis'], ['pleurer', 'pleure'], ['jeter', 'jette'], ['lever', 'lève'], ['sécher', 'sèche']])
      expect(frPresent(v, 0)).toBe(f);
  });

  it('knows the unusual verbs', () => {
    const six = (v: string) => [0, 1, 2, 3, 4, 5].map((n) => frPresent(v, n)).join(' ');
    const all: Record<string, string> = {
      résoudre: 'résous résous résout résolvons résolvez résolvent',
      coudre: 'couds couds coud cousons cousez cousent',
      peindre: 'peins peins peint peignons peignez peignent',
      éteindre: 'éteins éteins éteint éteignons éteignez éteignent',
      craindre: 'crains crains craint craignons craignez craignent',
      rejoindre: 'rejoins rejoins rejoint rejoignons rejoignez rejoignent',
      voir: 'vois vois voit voyons voyez voient',
      recevoir: 'reçois reçois reçoit recevons recevez reçoivent',
      apercevoir: 'aperçois aperçois aperçoit apercevons apercevez aperçoivent',
      devoir: 'dois dois doit devons devez doivent',
      pouvoir: 'peux peux peut pouvons pouvez peuvent',
      valoir: 'vaux vaux vaut valons valez valent',
      "s'asseoir": "m'assieds t'assieds s'assied nous asseyons vous asseyez s'asseyent",
      boire: 'bois bois boit buvons buvez boivent',
      croire: 'crois crois croit croyons croyez croient',
      conduire: 'conduis conduis conduit conduisons conduisez conduisent',
      construire: 'construis construis construit construisons construisez construisent',
      cuire: 'cuis cuis cuit cuisons cuisez cuisent',
      connaître: 'connais connais connaît connaissons connaissez connaissent',
      disparaître: 'disparais disparais disparaît disparaissons disparaissez disparaissent',
      naître: 'nais nais naît naissons naissez naissent',
      mettre: 'mets mets met mettons mettez mettent',
      promettre: 'promets promets promet promettons promettez promettent',
      battre: 'bats bats bat battons battez battent',
      prendre: 'prends prends prend prenons prenez prennent',
      comprendre: 'comprends comprends comprend comprenons comprenez comprennent',
      répondre: 'réponds réponds répond répondons répondez répondent',
      vendre: 'vends vends vend vendons vendez vendent',
      perdre: 'perds perds perd perdons perdez perdent',
      faire: 'fais fais fait faisons faites font',
      défaire: 'défais défais défait défaisons défaites défont',
      plaire: 'plais plais plaît plaisons plaisez plaisent',
      'se taire': 'me tais te tais se tait nous taisons vous taisez se taisent',
      distraire: 'distrais distrais distrait distrayons distrayez distraient',
      dire: 'dis dis dit disons dites disent',
      interdire: 'interdis interdis interdit interdisons interdisez interdisent',
      lire: 'lis lis lit lisons lisez lisent',
      décrire: 'décris décris décrit décrivons décrivez décrivent',
      inscrire: 'inscris inscris inscrit inscrivons inscrivez inscrivent',
      rire: 'ris ris rit rions riez rient',
      sourire: 'souris souris sourit sourions souriez sourient',
      vivre: 'vis vis vit vivons vivez vivent',
      suivre: 'suis suis suit suivons suivez suivent',
      poursuivre: 'poursuis poursuis poursuit poursuivons poursuivez poursuivent',
      conclure: 'conclus conclus conclut concluons concluez concluent',
      interrompre: 'interromps interromps interrompt interrompons interrompez interrompent',
      convaincre: 'convaincs convaincs convainc convainquons convainquez convainquent',
      venir: 'viens viens vient venons venez viennent',
      devenir: 'deviens deviens devient devenons devenez deviennent',
      'se souvenir': 'me souviens te souviens se souvient nous souvenons vous souvenez se souviennent',
      tenir: 'tiens tiens tient tenons tenez tiennent',
      obtenir: 'obtiens obtiens obtient obtenons obtenez obtiennent',
      courir: 'cours cours court courons courez courent',
      mourir: 'meurs meurs meurt mourons mourez meurent',
      partir: 'pars pars part partons partez partent',
      sortir: 'sors sors sort sortons sortez sortent',
      sentir: 'sens sens sent sentons sentez sentent',
      mentir: 'mens mens ment mentons mentez mentent',
      servir: 'sers sers sert servons servez servent',
      "s'endormir": "m'endors t'endors s'endort nous endormons vous endormez s'endorment",
      ouvrir: 'ouvre ouvres ouvre ouvrons ouvrez ouvrent',
      découvrir: 'découvre découvres découvre découvrons découvrez découvrent',
      offrir: 'offre offres offre offrons offrez offrent',
      cueillir: 'cueille cueilles cueille cueillons cueillez cueillent',
      "s'enfuir": "m'enfuis t'enfuis s'enfuit nous enfuyons vous enfuyez s'enfuient",
      bouillir: 'bous bous bout bouillons bouillez bouillent',
      "s'en aller": "m'en vais t'en vas s'en va nous en allons vous en allez s'en vont",
      finir: 'finis finis finit finissons finissez finissent',
      répartir: 'répartis répartis répartit répartissons répartissez répartissent',
      grandir: 'grandis grandis grandit grandissons grandissez grandissent',
      envoyer: 'envoie envoies envoie envoyons envoyez envoient',
      essuyer: 'essuie essuies essuie essuyons essuyez essuient',
      payer: 'paie paies paie payons payez paient',
      geler: 'gèle gèles gèle gelons gelez gèlent',
      épeler: 'épelle épelles épelle épelons épelez épellent',
      'se promener': 'me promène te promènes se promène nous promenons vous promenez se promènent',
      préférer: 'préfère préfères préfère préférons préférez préfèrent',
      commencer: 'commence commences commence commençons commencez commencent',
      nager: 'nage nages nage nageons nagez nagent',
      étudier: 'étudie étudies étudie étudions étudiez étudient',
      'se brosser les dents': 'me brosse les dents te brosses les dents se brosse les dents nous brossons les dents vous brossez les dents se brossent les dents',
    };
    expect(Object.keys(all).map((v) => `${v}: ${six(v)}`)).toEqual(Object.entries(all).map(([v, f]) => `${v}: ${f}`));
  });

  it('agrees with the tables of the app’s own verbs', () => {
    const { FR } = require('../data/verbForms');
    const p = createDefaultProfile();
    for (const id of Object.keys(FR)) {
      const inf = p.customConcepts[id]?.labels.fr ?? require('../data/concepts').BUILTIN_CONCEPTS[id].labels.fr;
      const mine = [0, 1, 2, 3, 4, 5].map((n) => frPresent(inf, n));
      if (mine[0] !== undefined) expect([id, ...mine]).toEqual([id, ...FR[id]]);
    }
  });
});
