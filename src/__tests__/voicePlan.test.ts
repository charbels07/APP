import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIALECT_WORDS } from '../data/dialectWords';
import { spokenVerbForms } from '../data/verbForms';
import { VOICE_ASSETS } from '../data/voicePackAssets';
import { VOICE_INDEX } from '../data/voicePackIndex';
import { inflectedForms } from '../lib/grammar';
import { arabicVoices } from '../lib/voices';

const plan = JSON.parse(readFileSync(join(__dirname, '../../voices/plan.json'), 'utf8')) as {
  elevenlabs: { model: string };
  voices: Record<string, Record<string, { service: string; voice: string; pitch?: string }>>;
};

describe('voice plan (voices/plan.json)', () => {
  it('names a service and a voice for every language and each voice offered there', () => {
    const tongues = ['fr', 'en', ...Object.keys(DIALECT_WORDS)];
    // Standard Arabic has no pack: the device's own Arabic voice is a standard one.
    expect(Object.keys(plan.voices).sort()).toEqual(tongues.filter((t) => t !== 'msa').sort());
    for (const t of tongues) {
      // French and English: the four. Arabic: a woman and a man; the girl and the boy in Lebanese only
      // (the Lebanese boy is a clone still to be made: his line may be missing).
      const named = Object.keys(plan.voices[t] ?? {}).sort();
      if (t === 'fr' || t === 'en') expect(named).toEqual(['boy', 'girl', 'man', 'woman']);
      else if (t === 'msa') expect(named).toEqual([]);
      else if (t === 'lb') expect(named.filter((v) => v !== 'boy')).toEqual(['girl', 'man', 'woman']);
      else expect(named).toEqual(['man', 'woman']);
      for (const v of named) expect(arabicVoices(t).concat(t === 'fr' || t === 'en' ? ['girl', 'boy'] : [])).toContain(v);
      for (const v of Object.values(plan.voices[t] ?? {})) {
        expect(['azure', 'elevenlabs']).toContain(v.service);
        expect(v.voice.trim()).toBeTruthy();
        if (v.pitch !== undefined) expect(v.pitch).toMatch(/^[+-]\d{1,2}%$/);
      }
    }
    expect(plan.elevenlabs.model).toBeTruthy();
  });

  it('holds no key', () => {
    expect(readFileSync(join(__dirname, '../../voices/plan.json'), 'utf8')).not.toMatch(/sk_[A-Za-z0-9]{10,}|key"\s*:/i);
  });
});

describe('what the packs must be able to say', () => {
  it('covers every verb form the strip produces, the negation and « j’ » with its verb', () => {
    const fr = spokenVerbForms('fr');
    for (const f of inflectedForms('fr').keys()) expect(fr).toContain(f);
    expect(fr).toEqual(expect.arrayContaining(['veux', 'ne veux', "n'aime", "j'aime", "j'ai", "n'ai"]));
    expect(fr).not.toContain("j'veux");
    const en = spokenVerbForms('en');
    for (const f of inflectedForms('en').keys()) expect(en).toContain(f);
    expect(spokenVerbForms('ar')).toEqual([]);
  });

  it('has an audio file for every pack of the index, and the other way round', () => {
    expect(Object.keys(VOICE_ASSETS).sort()).toEqual(Object.keys(VOICE_INDEX).sort());
  });
});
