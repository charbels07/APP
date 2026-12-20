import type { VoicePackInfo } from '../data/voicePackIndex';

// A pretend set of generated packs: Egyptian woman, man and girl, Saudi man only, French girl.
const FAKE: Record<string, VoicePackInfo> = {
  'eg.woman': { service: 'Test', voice: 'Salma', clips: { عايز: [0, 10], عايزة: [10, 12], موزة: [22, 9] } },
  'eg.man': { service: 'Test', voice: 'Shakir', clips: { عايز: [0, 11], عايزة: [11, 12], موزة: [23, 9] } },
  'eg.girl': { service: 'Test', voice: 'Jessica', clips: { عايزة: [0, 12] } },
  'sa.man': { service: 'Test', voice: 'Hamed', clips: { أبغى: [0, 8] } },
  'lb.girl': { service: 'Test', voice: 'Jessica', clips: { بدّي: [0, 8] } },
  'fr.girl': { service: 'Test', voice: 'Jessica', clips: { je: [0, 5], veux: [5, 5], "j'aime": [10, 9], "n'aime": [19, 9], pas: [28, 4], banane: [32, 8] } },
};
jest.mock('../data/voicePackIndex', () => ({ VOICE_INDEX: FAKE, VOICE_BUILT: '2026-11-13', VOICE_PROVIDERS: ['Test'] }));

import { createDefaultProfile } from '../data/defaults';
import { clipFor, voicePack } from '../lib/dialectVoice';
import { renderStrip, tokenSegment, toSegments, toSpeechPlan } from '../lib/grammar';
import type { Profile, StripItem } from '../model/types';

const child = (patch: Partial<Profile['settings']>): Profile => {
  const p = createDefaultProfile();
  Object.assign(p.settings, { lang: 'ar', arabic: 'eg', gender: 'm', voiceKind: 'device', voiceAge: 'adult' }, patch);
  return p;
};
const word = (concept: string, i = 0): StripItem => ({ key: `k${i}`, kind: 'concept', concept, lang: 'ar' });

describe('dialect voices', () => {
  it('chooses the pack of the language and of the voice chosen in Settings, and no other', () => {
    const ar = (patch: Partial<Profile['settings']>) => voicePack(child(patch).settings, 'ar');
    expect(ar({ voiceKind: 'f' })).toBe('eg.woman');
    expect(ar({ voiceKind: 'm' })).toBe('eg.man');
    expect(ar({ voiceKind: 'device', gender: 'f' })).toBe('eg.woman');
    expect(ar({ voiceKind: 'device', gender: 'm' })).toBe('eg.man');
    // A girl's or a boy's voice exists in Lebanese only: elsewhere Arabic is said by the woman or the man.
    expect(ar({ voiceKind: 'f', voiceAge: 'child' })).toBe('eg.woman');
    expect(ar({ voiceKind: 'm', voiceAge: 'child' })).toBe('eg.man');
    expect(ar({ arabic: 'lb', voiceKind: 'f', voiceAge: 'child' })).toBe('lb.girl');
    // Never another voice's clips in the child's sentence: the device's voice then (no boy's pack here).
    expect(ar({ arabic: 'lb', voiceKind: 'm', voiceAge: 'child' })).toBeUndefined();
    // Arabic's own voice, chosen beside the dialect, wins over the family's voice for Arabic only.
    expect(ar({ voiceKind: 'f', arabicVoice: 'man' })).toBe('eg.man');
    expect(ar({ arabic: 'lb', voiceKind: 'm', arabicVoice: 'girl' })).toBe('lb.girl');
    expect(ar({ voiceKind: 'm', arabicVoice: 'girl' })).toBe('eg.woman');
    expect(voicePack(child({ voiceKind: 'f', voiceAge: 'child', arabicVoice: 'man' }).settings, 'fr')).toBe('fr.girl');
    expect(ar({ arabic: 'sa', voiceKind: 'f' })).toBeUndefined();
    expect(ar({ arabic: 'sa', voiceKind: 'm' })).toBe('sa.man');
    // No pack for that dialect, or no Arabic: the device's voice.
    expect(ar({ arabic: 'iq' })).toBeUndefined();
    expect(ar({ arabic: 'none' })).toBeUndefined();
    // No switch: a profile that turned the old "dialect voice" off gets the packs like everyone.
    expect(ar({ dialectVoice: false, voiceKind: 'f' })).toBe('eg.woman');
    // French and English have their own packs, whatever the Arabic chosen.
    expect(voicePack(child({ voiceKind: 'f', voiceAge: 'child', arabic: 'none' }).settings, 'fr')).toBe('fr.girl');
    expect(voicePack(child({ voiceKind: 'f', voiceAge: 'child' }).settings, 'en')).toBeUndefined();
  });

  it('only covers words the pack really has', () => {
    const st = child({ voiceKind: 'f' }).settings;
    expect(clipFor(st, 'ar', 'عايز')).toBe('eg.woman');
    expect(clipFor(st, 'ar', 'كلمة جديدة')).toBeUndefined();
    expect(clipFor(st, 'fr', 'عايز')).toBeUndefined();
  });

  it('says the board’s words with the dialect voice and the rest with the tablet’s voice', () => {
    const p = child({ voiceKind: 'f' });
    const items: StripItem[] = [word('want', 0), { key: 'k1', kind: 'text', text: 'بيتزا هت', lang: 'ar' }, word('banana', 2)];
    const tokens = renderStrip(items, p);
    expect(tokens.map((t) => t.clip)).toEqual(['eg.woman', undefined, 'eg.woman']);
    expect(toSegments(tokens)).toEqual([
      { kind: 'clip', pack: 'eg.woman', text: 'عايز', lang: 'ar' },
      { kind: 'tts', text: 'بيتزا هت', lang: 'ar' },
      { kind: 'clip', pack: 'eg.woman', text: 'موزة', lang: 'ar' },
    ]);
    // Following along while speaking: one mark per segment, in order.
    expect(toSpeechPlan(tokens).marks.map((m) => m[0].token)).toEqual([0, 1, 2]);
  });

  it('follows the girl’s form, and leaves a language without a pack to the device', () => {
    expect(renderStrip([word('want')], child({ gender: 'f' }))[0]).toMatchObject({ text: 'عايزة', clip: 'eg.woman' });
    const fr = child({ lang: 'fr' });
    expect(renderStrip([{ key: 'k', kind: 'concept', concept: 'want', lang: 'fr' }], fr)[0].clip).toBeUndefined();
  });

  it('says a French sentence word by word from the pack, « j’aime » and « n’aime » as one clip each', () => {
    const p = child({ lang: 'fr', voiceKind: 'f', voiceAge: 'child' });
    p.settings.grammar = true;
    const fr = (concept: string, i: number): StripItem => ({ key: `k${i}`, kind: 'concept', concept, lang: 'fr' });
    expect(toSegments(renderStrip([fr('i', 0), fr('want', 1), fr('banana', 2)], p))).toEqual([
      { kind: 'clip', pack: 'fr.girl', text: 'je', lang: 'fr' },
      { kind: 'clip', pack: 'fr.girl', text: 'veux', lang: 'fr' },
      { kind: 'clip', pack: 'fr.girl', text: 'banane', lang: 'fr' },
    ]);
    const liked = renderStrip([fr('i', 0), fr('like', 1), fr('banana', 2)], p);
    expect(toSegments(liked)).toEqual([
      { kind: 'clip', pack: 'fr.girl', text: "j'aime", lang: 'fr' },
      { kind: 'clip', pack: 'fr.girl', text: 'banane', lang: 'fr' },
    ]);
    // Following along: the two words of « j'aime » share its clip.
    const plan = toSpeechPlan(liked);
    expect(plan.segments).toEqual(toSegments(liked));
    expect(plan.marks.map((m) => m.map((x) => x.token))).toEqual([[0, 1], [2]]);
    expect(toSegments(renderStrip([fr('i', 0), fr('like', 1), fr('not', 2)], p)).map((s) => (s as { text: string }).text)).toEqual(['je', "n'aime", 'pas']);
    // « j' » before a verb the pack does not have: the device's voice says both together.
    expect(toSegments(renderStrip([fr('i', 0), fr('have', 1)], p))).toEqual([{ kind: 'tts', text: "j'ai", lang: 'fr' }]);
  });

  it('lets the family’s own recording or wording win', () => {
    const recorded = child({});
    recorded.overrides.want = { audio: { ar: 'maman.m4a' } };
    // the word travels with the recording: said by the device's voice while the file has not arrived
    expect(tokenSegment(renderStrip([word('want')], recorded)[0])).toMatchObject({ kind: 'audio', media: 'maman.m4a', lang: 'ar' });
    expect((tokenSegment(renderStrip([word('want')], recorded)[0]) as { text?: string }).text).toBeTruthy();
    const reworded = child({});
    reworded.overrides.want = { labels: { ar: 'نفسي' } };
    expect(tokenSegment(renderStrip([word('want')], reworded)[0])).toEqual({ kind: 'tts', text: 'نفسي', lang: 'ar' });
  });
});
