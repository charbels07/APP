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
    expect(frPresent('résoudre', 0)).toBeUndefined();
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
