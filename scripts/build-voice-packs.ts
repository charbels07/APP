/**
 * Builds the voice packs: every word of the built-in vocabulary, said once by a synthetic voice,
 * stored in the app so it works offline. One pack per language (French, English, each Arabic
 * dialect) and per voice a family can choose (woman, man, girl, boy). Which service and which voice
 * says each pack is written in voices/plan.json.
 *
 *   npm run build:voices -- --dry             what would be generated, how many characters, what it costs (no network)
 *   npm run build:voices -- --check           are the keys accepted, does each planned voice answer (a few characters)
 *   npm run build:voices -- --sample 12       12 words per voice as MP3 files and one page to listen to (voice-samples/)
 *   npm run build:voices                      the packs (assets/voice/) and their index (src/data/)
 *   …  --only fr,lb                           only these languages (the others keep their packs)
 *   …  --voices girl,boy                      only these voices
 *
 * Services: Microsoft Azure AI Speech and ElevenLabs. Both need a PAID account to ship the audio
 * in a product. Keys in the environment, never in a file:
 *   AZURE_SPEECH_KEY, AZURE_SPEECH_REGION     (for the packs planned with Azure)
 *   ELEVENLABS_API_KEY                        (for the packs planned with ElevenLabs)
 * Needs ffmpeg on the computer: each clip loses the silence around it and is checked (a clip that
 * came back silent or far too long is asked again, then left to the device's voice).
 * Only the app's own vocabulary is sent — nothing about any child.
 * A clip already made is kept in voice-cache/ (not in git): a build that stops can be run again
 * without paying twice.
 *
 * Output:
 *   assets/voice/<language>.<voice>.pack   base64 text of the MP3 clips, one after the other
 *   src/data/voicePackIndex.ts             which word is where, and which voice says it
 *   src/data/voicePackAssets.ts            the asset list
 */
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILTIN_CONCEPTS } from '../src/data/concepts.ts';
import { DIALECT_WORDS } from '../src/data/dialectWords.ts';
import { spokenVerbForms } from '../src/data/verbForms.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'assets/voice');
const cacheDir = join(root, 'voice-cache');
const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const value = (name: string) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : undefined);

type Dialect = keyof typeof DIALECT_WORDS;
/** A language a pack speaks: French, English, or one Arabic dialect. */
export type Tongue = 'fr' | 'en' | Dialect;
export type VoiceName = 'woman' | 'man' | 'girl' | 'boy';
export const TONGUES: Tongue[] = ['fr', 'en', ...(Object.keys(DIALECT_WORDS) as Dialect[])];
export const VOICE_NAMES: VoiceName[] = ['woman', 'man', 'girl', 'boy'];
const langOf = (t: Tongue): 'fr' | 'en' | 'ar' => (t === 'fr' || t === 'en' ? t : 'ar');

export interface PlannedVoice {
  service: 'azure' | 'elevenlabs';
  /** Azure: the voice's name (fr-FR-DeniseNeural). ElevenLabs: the voice id. */
  voice: string;
  /** ElevenLabs: the voice's name, for people. */
  name?: string;
  /** '+20%' raises the voice (Azure: by the service; ElevenLabs: on the clip, with ffmpeg). */
  pitch?: string;
  /** ElevenLabs: another model than the plan's. */
  model?: string;
  /** 'paid': an ElevenLabs library voice, refused to a free account. */
  plan?: 'paid';
}
export interface Plan {
  elevenlabs: { model: string };
  voices: Record<Tongue, Partial<Record<VoiceName, PlannedVoice>>>;
}
/**
 * The voices each language must have in the plan (owner's decision, 20 December 2026): the four
 * in French and English; in Arabic a woman and a man, plus the girl in Lebanese; none for Standard Arabic (the device's voice says it). Lebanese also has
 * a boy (a clone of a real boy's voice) once its line is written: until then the device says him.
 */
export const neededVoices = (t: Tongue): VoiceName[] => (t === 'fr' || t === 'en' ? VOICE_NAMES : t === 'msa' ? [] : t === 'lb' ? ['woman', 'man', 'girl'] : ['woman', 'man']);
export const allowedVoices = (t: Tongue): VoiceName[] => (t === 'lb' ? VOICE_NAMES : neededVoices(t));

/** The plan as written in voices/plan.json; stops with a clear sentence when a line is missing or wrong. */
export function readPlan(file = join(root, 'voices/plan.json')): Plan {
  const plan = JSON.parse(readFileSync(file, 'utf8')) as Plan;
  for (const t of TONGUES) {
    for (const v of Object.keys(plan.voices?.[t] ?? {})) if (!(allowedVoices(t) as string[]).includes(v)) throw new Error(`voices/plan.json: "${t}" has no "${v}" voice in the app.`);
    for (const v of allowedVoices(t)) {
      const p = plan.voices?.[t]?.[v];
      if (!p && !neededVoices(t).includes(v)) continue;
      if (!p || (p.service !== 'azure' && p.service !== 'elevenlabs') || typeof p.voice !== 'string' || !p.voice.trim())
        throw new Error(`voices/plan.json: "${t}" → "${v}" needs a service ("azure" or "elevenlabs") and a voice.`);
      if (p.pitch !== undefined && !/^[+-]\d{1,2}%$/.test(p.pitch)) throw new Error(`voices/plan.json: "${t}" → "${v}": pitch is written like "+20%".`);
    }
  }
  if (!plan.elevenlabs?.model) throw new Error('voices/plan.json: "elevenlabs" → "model" is missing.');
  return plan;
}

/** Every Arabic word the board can show in this dialect (masculine and feminine forms). */
export function wordsOf(dialect: Dialect): string[] {
  const out = new Set<string>();
  for (const c of Object.values(BUILTIN_CONCEPTS)) {
    const changed = DIALECT_WORDS[dialect][c.id];
    const forms = changed ? changed.split('|') : [c.labels.ar, c.labelsF?.ar];
    for (const f of forms) if (f?.trim()) out.add(f.trim());
  }
  return [...out];
}

/** Everything the app can say by itself in this language: the cards' words and the verb forms of the sentence strip. */
export function spokenWords(tongue: Tongue): string[] {
  if (tongue !== 'fr' && tongue !== 'en') return wordsOf(tongue);
  const out = new Set<string>();
  for (const c of Object.values(BUILTIN_CONCEPTS)) for (const f of [c.labels[tongue], c.labelsF?.[tongue]]) if (f?.trim()) out.add(f.trim());
  for (const f of spokenVerbForms(tongue)) out.add(f);
  return [...out];
}

// ── The two services ─────────────────────────────────────────────────────────────────────────

const azureKey = process.env.AZURE_SPEECH_KEY;
const azureRegion = process.env.AZURE_SPEECH_REGION;
const elevenKey = process.env.ELEVENLABS_API_KEY;
const azureHost = () => `https://${azureRegion}.tts.speech.microsoft.com/cognitiveservices`;
const ELEVEN = 'https://api.elevenlabs.io/v1';

/** A refusal that asking again will not change (a wrong key, a voice this account may not use). */
class Refused extends Error {}

function needKeys(voices: PlannedVoice[]): void {
  const missing: string[] = [];
  if (voices.some((v) => v.service === 'azure') && !(azureKey && azureRegion)) missing.push('AZURE_SPEECH_KEY and AZURE_SPEECH_REGION (a paid Azure AI Speech resource)');
  if (voices.some((v) => v.service === 'elevenlabs') && !elevenKey) missing.push('ELEVENLABS_API_KEY (a paid ElevenLabs plan)');
  if (!missing.length) return;
  console.error(`Set in your terminal first: ${missing.join('; ')}.`);
  process.exit(1);
}

const xml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function azureSay(text: string, v: PlannedVoice): Promise<Buffer> {
  const locale = v.voice.slice(0, 5);
  const inner = v.pitch ? `<prosody pitch="${v.pitch}">${xml(text)}</prosody>` : xml(text);
  const ssml = `<speak version="1.0" xml:lang="${locale}"><voice name="${v.voice}">${inner}</voice></speak>`;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${azureHost()}/v1`, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': azureKey!,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-96kbitrate-mono-mp3',
        'User-Agent': 'aac-voice-packs',
      },
      body: ssml,
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    // Too many requests, or a passing server error: wait and try again.
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      await wait(1500 * (attempt + 1));
      continue;
    }
    if (res.status === 401 || res.status === 403) throw new Refused(`Azure refuses the key (HTTP ${res.status}): check AZURE_SPEECH_KEY and AZURE_SPEECH_REGION.`);
    throw new Error(`"${text}" with ${v.voice}: HTTP ${res.status}`);
  }
}

async function elevenSay(text: string, v: PlannedVoice, lang: string, model: string): Promise<Buffer> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${ELEVEN}/text-to-speech/${v.voice}`, {
      method: 'POST',
      headers: { 'xi-api-key': elevenKey!, 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, model_id: v.model ?? model, language_code: lang }),
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if ((res.status === 429 || res.status >= 500) && attempt < 5) {
      await wait(2500 * (attempt + 1));
      continue;
    }
    const body = (await res.text()).slice(0, 400);
    const who = v.name ?? v.voice;
    if (res.status === 402 || /paid_plan_required/.test(body)) throw new Refused(`ElevenLabs: the voice "${who}" needs a paid plan.`);
    if (/quota_exceeded/.test(body)) throw new Refused('ElevenLabs: this month\'s credits are used up.');
    if (/missing_permissions/.test(body)) throw new Refused('ElevenLabs: the key lacks the "Text to Speech" permission.');
    if (res.status === 401) throw new Refused('ElevenLabs refuses the key: check ELEVENLABS_API_KEY.');
    if (res.status === 404 || /voice_not_found/.test(body)) throw new Refused(`ElevenLabs: the voice "${who}" no longer exists (its owner may have withdrawn it): choose another in voices/plan.json.`);
    throw new Error(`"${text}" with ${who}: HTTP ${res.status} ${body}`);
  }
}

// ── One clip: asked, trimmed, checked, kept ──────────────────────────────────────────────────

const BITRATE = 40_000;
/** Silence cut at both ends, 30 ms kept so that a soft first sound is not eaten. */
const TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.03';

let work: string | undefined;
function needFfmpeg(): void {
  if (spawnSync('ffmpeg', ['-version']).status === 0) return;
  console.error('ffmpeg is needed on this computer to trim and check the clips (ffmpeg.org).');
  process.exit(1);
}

/** The clip without the silence around it, as a small MP3; `raise` (1.1 = 10 % higher) lifts the voice without changing its speed. */
function trimmed(raw: Buffer, raise = 1): Buffer {
  work ??= mkdtempSync(join(tmpdir(), 'voice-'));
  const src = join(work, 'in.mp3');
  const out = join(work, 'out.mp3');
  writeFileSync(src, raw);
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-af', `${raise === 1 ? '' : `aresample=44100,asetrate=${Math.round(44100 * raise)},aresample=44100,atempo=${(1 / raise).toFixed(4)},`}${TRIM},areverse,${TRIM},areverse`, '-ac', '1', '-ar', '24000', '-b:a', String(BITRATE), out]);
  // Nothing but silence: ffmpeg has nothing to write.
  return r.status === 0 && existsSync(out) ? readFileSync(out) : Buffer.alloc(0);
}

/** ElevenLabs has no setting for the height of a voice: the clip itself is raised. */
const raiseOf = (v: PlannedVoice) => (v.service === 'elevenlabs' && v.pitch ? 1 + Number(v.pitch.slice(0, -1)) / 100 : 1);
const seconds = (clip: Buffer) => (clip.length * 8) / BITRATE;
/** A clip is sound when something is said in it and it is not far longer than its text. */
export function soundClip(text: string, secs: number): boolean {
  return secs >= 0.12 && secs <= 1.5 + 0.22 * text.length;
}

interface Made {
  clip?: Buffer;
  sent: number;
}

/** One word by one voice: from the cache, else asked (up to three times when the clip is not sound). */
async function clipOf(text: string, v: PlannedVoice, tongue: Tongue, plan: Plan): Promise<Made> {
  const model = v.service === 'elevenlabs' ? (v.model ?? plan.elevenlabs.model) : '';
  const id = createHash('sha1').update([v.service, v.voice, model, v.pitch ?? '', langOf(tongue), text].join('|')).digest('hex');
  const file = join(cacheDir, `${id}.mp3`);
  if (existsSync(file)) return { clip: readFileSync(file), sent: 0 };
  let sent = 0;
  for (let attempt = 0; attempt < 3; attempt++) {
    const raw = v.service === 'azure' ? await azureSay(text, v) : await elevenSay(text, v, langOf(tongue), model);
    sent += text.length;
    const clip = trimmed(raw, raiseOf(v));
    if (soundClip(text, seconds(clip))) {
      mkdirSync(cacheDir, { recursive: true });
      writeFileSync(file, clip);
      return { clip, sent };
    }
  }
  return { sent };
}

interface Said {
  clips: (Buffer | undefined)[];
  sent: number;
}

async function sayAll(words: string[], v: PlannedVoice, tongue: Tongue, plan: Plan): Promise<Said> {
  const clips: (Buffer | undefined)[] = new Array(words.length);
  let next = 0;
  let sent = 0;
  // ElevenLabs allows few requests at once on its small plans.
  const lanes = v.service === 'azure' ? 4 : 2;
  await Promise.all(
    Array.from({ length: lanes }, async () => {
      while (next < words.length) {
        const i = next++;
        const made = await clipOf(words[i], v, tongue, plan);
        clips[i] = made.clip;
        sent += made.sent;
      }
    }),
  );
  return { clips, sent };
}

// ── The packs and their index ────────────────────────────────────────────────────────────────

interface PackInfo {
  service: string;
  voice: string;
  clips: Record<string, [number, number]>;
}

const SERVICE_NAMES: Record<PlannedVoice['service'], string> = { azure: 'Microsoft Azure AI Speech', elevenlabs: 'ElevenLabs' };

/** Packs already in the project (kept when only some are rebuilt). */
function existingIndex(): Record<string, PackInfo> {
  const file = join(root, 'src/data/voicePackIndex.ts');
  const m = existsSync(file) ? /export const VOICE_INDEX: Record<string, VoicePackInfo> = (\{[\s\S]*\});\s*$/.exec(readFileSync(file, 'utf8')) : null;
  try {
    return m ? (JSON.parse(m[1]) as Record<string, PackInfo>) : {};
  } catch {
    return {};
  }
}

export function writeIndex(index: Record<string, PackInfo>): void {
  const keys = Object.keys(index).sort();
  const sorted = Object.fromEntries(keys.map((k) => [k, index[k]]));
  const providers = [...new Set(keys.map((k) => index[k].service))].sort();
  writeFileSync(
    join(root, 'src/data/voicePackIndex.ts'),
    `// GENERATED by scripts/build-voice-packs.ts — do not edit by hand.
// Voice packs: for each pack (\`<language>.<voice>\`: \`fr.girl\`, \`lb.woman\`…), the words that have a
// spoken clip and where the clip sits in the pack. Empty until the packs are generated (the app then
// speaks with the device's own voice).
/* eslint-disable */
export interface VoicePackInfo {
  /** The speech service that made this pack. */
  service: string;
  /** Name of the synthetic voice that speaks this pack. */
  voice: string;
  /** Spoken word → [offset, length] in bytes inside the pack. */
  clips: Record<string, [number, number]>;
}
export const VOICE_BUILT: string | null = ${keys.length ? JSON.stringify(new Date().toISOString().slice(0, 10)) : 'null'};
/** The speech services the clips come from (shown in Settings → About). */
export const VOICE_PROVIDERS: string[] = ${JSON.stringify(providers)};
export const VOICE_INDEX: Record<string, VoicePackInfo> = ${JSON.stringify(sorted)};
`,
  );
  writeFileSync(
    join(root, 'src/data/voicePackAssets.ts'),
    `// GENERATED by scripts/build-voice-packs.ts — do not edit by hand.
// The audio of each voice pack (base64 text of MP3 clips), kept apart from the index so that code
// which only needs to know "is there a clip for this word" loads no audio.
/* eslint-disable */
export const VOICE_ASSETS: Record<string, number> = {
${keys.map((k) => `  ${JSON.stringify(k)}: require('../../assets/voice/${k}.pack'),`).join('\n')}
};
`,
  );
}

/** One pack: the clips one after the other, as base64 text (some hosts refuse binary files). Words without a sound clip are left out. */
export function writePack(name: string, words: string[], clips: (Buffer | undefined)[], v: PlannedVoice): PackInfo {
  const info: PackInfo = { service: SERVICE_NAMES[v.service], voice: v.name ?? v.voice, clips: {} };
  const kept: Buffer[] = [];
  let offset = 0;
  words.forEach((w, i) => {
    const c = clips[i];
    if (!c) return;
    info.clips[w] = [offset, c.length];
    offset += c.length;
    kept.push(c);
  });
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, `${name}.pack`), Buffer.concat(kept).toString('base64'));
  return info;
}

// ── The commands ─────────────────────────────────────────────────────────────────────────────

const label = (v: PlannedVoice) => `${SERVICE_NAMES[v.service]} · ${v.name ?? v.voice}${v.pitch ? ` (${v.pitch})` : ''}`;
/** Rough prices, to give an order of size only: the services' own pages decide. */
const USD_PER_MILLION = { azure: 15, elevenlabs: 40 };

function dry(plan: Plan, tongues: Tongue[], voices: VoiceName[]): void {
  const chars = { azure: 0, elevenlabs: 0 };
  let clips = 0;
  for (const t of tongues) {
    const words = spokenWords(t);
    const n = words.join('').length;
    console.log(`- ${t}: ${words.length} words, ${n} characters per voice`);
    for (const v of voices) {
      const p = plan.voices[t]?.[v];
      if (!p) continue;
      chars[p.service] += n;
      clips += words.length;
    }
  }
  const usd = (s: 'azure' | 'elevenlabs') => ((chars[s] / 1e6) * USD_PER_MILLION[s]).toFixed(2);
  console.log(`Packs: ${tongues.reduce((n, t) => n + voices.filter((v) => plan.voices[t]?.[v]).length, 0)}, clips: ${clips}.`);
  console.log(`Sent to Azure: about ${chars.azure} characters, once (about $${usd('azure')}).`);
  console.log(`Sent to ElevenLabs: about ${chars.elevenlabs} characters, once (about ${Math.ceil(chars.elevenlabs / 2)} credits with a Flash model; about $${usd('elevenlabs')} beyond a plan's credits).`);
  console.log(`In the app: about ${Math.round((clips * 0.55 * BITRATE) / 8 / 1e6 * 1.34)} MB of packs.`);
}

/** Are the keys accepted, and does each planned voice answer? One short word per voice. */
async function check(plan: Plan, tongues: Tongue[], voices: VoiceName[]): Promise<void> {
  const seen = new Map<string, string>();
  let bad = 0;
  for (const t of tongues) {
    for (const v of voices) {
      const p = plan.voices[t]?.[v];
      if (!p) continue;
      const k = `${p.service}|${p.voice}|${p.pitch ?? ''}|${langOf(t)}`;
      if (!seen.has(k)) {
        const word = langOf(t) === 'fr' ? 'bonjour' : langOf(t) === 'en' ? 'hello' : 'مرحبا';
        try {
          const raw = p.service === 'azure' ? await azureSay(word, p) : await elevenSay(word, p, langOf(t), p.model ?? plan.elevenlabs.model);
          seen.set(k, soundClip(word, seconds(trimmed(raw, raiseOf(p)))) ? 'ready' : 'answers, but the test word came back silent');
        } catch (e) {
          seen.set(k, `NOT READY — ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      const state = seen.get(k)!;
      if (state !== 'ready') bad++;
      console.log(`- ${t}.${v}: ${label(p)} → ${state}`);
    }
  }
  console.log(bad ? `${bad} pack(s) cannot be built yet.` : 'Every planned voice answers: the packs can be built.');
}

const TONGUE_NAMES: Record<Tongue, string> = {
  fr: 'Français', en: 'English', lb: 'عربي — Lebanese', sy: 'عربي — Syrian', jo: 'عربي — Jordanian', eg: 'عربي — Egyptian',
  sa: 'عربي — Saudi', gulf: 'عربي — Gulf', iq: 'عربي — Iraqi', msa: 'عربي — Standard',
};
const VOICE_TITLES: Record<VoiceName, string> = { woman: 'Woman', man: 'Man', girl: 'Girl', boy: 'Boy' };
/** A short sentence made of the board's own words, for the listening page. */
function sentenceOf(t: Tongue): { parts: string[]; whole: string } {
  if (t === 'fr') return { parts: ['je', 'veux', 'manger', 'pomme'], whole: 'Je veux manger une pomme.' };
  if (t === 'en') return { parts: ['I', 'want', 'eat', 'apple'], whole: 'I want to eat an apple.' };
  // Arabic: « I want water more », with this dialect's own words.
  const parts = ['i', 'want', 'water', 'more'].map((id) => (DIALECT_WORDS[t][id] ?? BUILTIN_CONCEPTS[id].labels.ar).split('|')[0].trim());
  return { parts, whole: `${parts.join(' ')}.` };
}

/** Word clips one after the other with a short gap, as the app plays a sentence. */
function joined(clips: Buffer[]): Buffer {
  work ??= mkdtempSync(join(tmpdir(), 'voice-'));
  const files = clips.map((c, i) => {
    const f = join(work!, `part${i}.mp3`);
    writeFileSync(f, c);
    return f;
  });
  const out = join(work, 'sentence.mp3');
  const graph = `${files.map((_, i) => `[${i}:a]apad=pad_dur=0.07[a${i}]`).join(';')};${files.map((_, i) => `[a${i}]`).join('')}concat=n=${files.length}:v=0:a=1[o]`;
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex', graph, '-map', '[o]', '-ac', '1', '-ar', '24000', '-b:a', String(BITRATE), out]);
  return r.status === 0 ? readFileSync(out) : Buffer.concat(clips);
}

const htmlSafe = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function samples(plan: Plan, tongues: Tongue[], voices: VoiceName[], count: number): Promise<void> {
  const dir = join(root, 'voice-samples');
  const page: string[] = [];
  for (const t of tongues) {
    // For a dialect, the words that differ from Lebanese first: they are the ones worth listening to.
    const own = t === 'fr' || t === 'en' ? [] : Object.values(DIALECT_WORDS[t]).flatMap((w) => w.split('|'));
    const words = [...new Set([...own, ...spokenWords(t)])].slice(0, count);
    if (!voices.some((v) => plan.voices[t]?.[v])) continue;
    page.push(`<h2>${TONGUE_NAMES[t]}</h2>`);
    for (const v of voices) {
      const p = plan.voices[t]?.[v];
      if (!p) continue;
      try {
        const { clips } = await sayAll(words, p, t, plan);
        mkdirSync(join(dir, `${t}-${v}`), { recursive: true });
        page.push(`<h3>${VOICE_TITLES[v]} <small>${htmlSafe(label(p))}</small></h3>`);
        words.forEach((w, i) => {
          const c = clips[i];
          if (c) writeFileSync(join(dir, `${t}-${v}`, `${String(i + 1).padStart(2, '0')} ${w.replace(/[\\/:*?"<>|!؟']/g, '')}.mp3`), c);
          page.push(
            c
              ? `<p><span>${htmlSafe(w)}</span><audio controls preload="none" src="data:audio/mpeg;base64,${c.toString('base64')}"></audio></p>`
              : `<p><span>${htmlSafe(w)}</span><em>no sound came back</em></p>`,
          );
        });
        // A sentence too: word by word, as the app will say it, and in one go, to judge the voice itself.
        const sentence = sentenceOf(t);
        const parts = (await sayAll(sentence.parts, p, t, plan)).clips;
        const byWords = parts.every(Boolean) ? joined(parts as Buffer[]) : undefined;
        const whole = (await clipOf(sentence.whole, p, t, plan)).clip;
        for (const [title, c] of [['Sentence, word by word (as the app will say it)', byWords], ['Sentence, in one go (to judge the voice)', whole]] as const) {
          page.push(
            c
              ? `<p class="s"><span>${htmlSafe(title)}<br><b>${htmlSafe(c === whole ? sentence.whole : sentence.parts.join(' '))}</b></span><audio controls preload="none" src="data:audio/mpeg;base64,${c.toString('base64')}"></audio></p>`
              : `<p class="s"><span>${htmlSafe(title)}</span><em>no sound came back</em></p>`,
          );
        }
        console.log(`- ${t}.${v}: ${clips.filter(Boolean).length} of ${words.length} samples with ${label(p)}`);
      } catch (e) {
        if (!(e instanceof Refused)) throw e;
        page.push(`<h3>${VOICE_TITLES[v]} <small>${htmlSafe(label(p))}</small></h3><p><em>${htmlSafe(e.message)}</em></p>`);
        console.log(`- ${t}.${v}: skipped — ${e.message}`);
      }
    }
  }
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, 'index.html'),
    `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Voice samples</title><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:auto;padding:16px}h2{border-bottom:2px solid #222;margin-top:32px}h3 small{font-weight:normal;color:#666;font-size:13px}p{display:flex;align-items:center;gap:12px;margin:6px 0}span{flex:0 0 160px;font-size:18px}p.s{background:#f1efe8;border-radius:8px;padding:8px}p.s span{flex:0 0 250px;font-size:13px;color:#555}p.s b{font-size:17px;color:#111}audio{flex:1;height:34px}</style></head><body><h1>Voice samples</h1>${page.join('\n')}</body></html>`,
  );
  console.log(`Open ${join(dir, 'index.html')} and have each voice listened to by a native speaker before building the packs.`);
}

async function build(plan: Plan, tongues: Tongue[], voices: VoiceName[]): Promise<void> {
  const index = existingIndex();
  const sent = { azure: 0, elevenlabs: 0 };
  for (const t of tongues) {
    const words = spokenWords(t);
    for (const v of voices) {
      const name = `${t}.${v}`;
      const p = plan.voices[t]?.[v];
      if (!p) continue;
      try {
        const said = await sayAll(words, p, t, plan);
        sent[p.service] += said.sent;
        const missing = words.filter((_, i) => !said.clips[i]);
        index[name] = writePack(name, words, said.clips, p);
        console.log(`- ${name}: ${words.length - missing.length} words with ${label(p)}`);
        if (missing.length) console.log(`  left to the device's voice (no sound came back, three times): ${missing.join(' · ')}`);
      } catch (e) {
        if (!(e instanceof Refused)) throw e;
        // The pack it had, if any, stays as it was.
        console.log(`- ${name}: not built — ${e.message}`);
      }
    }
  }
  // No pack file without its index entry, and the other way round.
  if (existsSync(outDir)) for (const f of readdirSync(outDir)) if (f.endsWith('.pack') && !index[f.slice(0, -5)]) unlinkSync(join(outDir, f));
  for (const k of Object.keys(index)) if (!existsSync(join(outDir, `${k}.pack`))) delete index[k];
  writeIndex(index);
  console.log(`Voice packs: ${Object.keys(index).length} of ${TONGUES.reduce((n, t) => n + Object.keys(plan.voices[t] ?? {}).length, 0)} planned. Characters paid this time: Azure ${sent.azure}, ElevenLabs ${sent.elevenlabs}.`);
  console.log('Have each language listened to by a native speaker before it is published.');
}

async function main(): Promise<void> {
  const plan = readPlan();
  const pick = <T extends string>(all: T[], asked: string | undefined): T[] => {
    const some = asked?.split(',').filter((x): x is T => (all as string[]).includes(x));
    return some?.length ? some : all;
  };
  const tongues = pick(TONGUES, value('only'));
  const voices = pick(VOICE_NAMES, value('voices'));

  if (flag('dry')) return dry(plan, tongues, voices);

  needKeys(tongues.flatMap((t) => voices.flatMap((v) => plan.voices[t]?.[v] ?? [])));
  needFfmpeg();
  try {
    if (flag('check')) await check(plan, tongues, voices);
    else if (Number(value('sample') ?? 0) > 0) await samples(plan, tongues, voices, Number(value('sample')));
    else await build(plan, tongues, voices);
  } finally {
    if (work) rmSync(work, { recursive: true, force: true });
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => {
    console.error(String(e instanceof Error ? e.message : e));
    process.exit(1);
  });
}
