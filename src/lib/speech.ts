/**
 * Speech output. Synthesised voices run on-device (offline for installed
 * voices, spec COM-01 / OFF-02); recorded words play the family's recording.
 */
import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import type { Lang, Settings } from '../model/types';
import type { Segment } from './grammar';
import { speechTag } from './lexicon';
import { chooseVoice, forVoice, langsWithoutVoice, needsInternet, optionParts, voiceGender, voiceIn, type VoiceChoice, type VoiceGender, type VoiceInfo } from './voices';
import { mediaUri } from './media';
import { countSpeed } from './product';
import { spanOfName, type Span } from './trimSilence';
import { clipUri } from './voiceClips';

let generation = 0;
let player: AudioPlayer | null = null;
/** The `generation` of the words or sentence being said now (-1: nothing is being said). */
let talking = -1;

export function stopSpeech(): void {
  generation++;
  Speech.stop().catch(() => {});
  if (player) {
    try {
      player.pause();
      player.remove();
    } catch {
      /* ignore */
    }
    player = null;
  }
}

/** Progress while speaking: segment index and character offset of the word being said. */
export type SpeechProgress = (segment: number, charIndex: number) => void;

/** How long a voice that needs internet may take to start before a voice of the device says the word. */
const START_WAIT = 2000;
/** After a voice failed, the device's own voice is used straight away for this long (no wait at each word). */
const SPARE_FOR = 2 * 60 * 1000;
let spareUntil = 0;

/** The browser says there is no connection (tablet apps cannot tell: `undefined`). */
const knownOffline = () => (globalThis as { navigator?: { onLine?: boolean } }).navigator?.onLine === false;

/** Woman or man, adult or child, for this language (Arabic has its own choice: `voiceIn`). */
function kindAge(settings: Settings, lang: Lang) {
  const p = optionParts(voiceIn(settings, lang));
  return [p.voiceKind, p.voiceAge] as const;
}
/** The voice to use now: the chosen one, or the device's own while the chosen one cannot answer. */
function voiceNow(lang: Lang, settings: Settings): VoiceChoice {
  // Until the device's voices are known, the pitch already follows the chosen voice.
  const choice = plan[lang] ?? chooseVoice([], lang, speechTag(lang), ...kindAge(settings, lang));
  return choice.online && (knownOffline() || Date.now() < spareUntil) ? spareFor(lang, choice) : choice;
}
/** What says the word when `choice` cannot: a voice that is on the device, else the device's default voice. */
const spareFor = (lang: Lang, choice: VoiceChoice): VoiceChoice => spare[lang] ?? { pitch: choice.pitch, exact: false };

/** Answers false when the voice said nothing at all (an error before any sound, or no start in time). */
function sayWith(
  choice: VoiceChoice,
  text: string,
  lang: Lang,
  settings: Settings,
  onWord?: (charIndex: number) => void,
  onStart?: () => void,
): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    let begun = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const done = (said = true) => {
      if (settled) return;
      settled = true;
      timers.forEach(clearTimeout);
      resolve(said);
    };
    Speech.speak(forVoice(text), {
      language: speechTag(lang),
      rate: settings.speechRate,
      voice: choice.id,
      // The voice as it is (1), raised for a child, or lowered / raised when the device has no voice of the chosen kind.
      pitch: choice.pitch,
      onStart: () => {
        begun = true;
        onStart?.();
      },
      onDone: () => done(),
      onStopped: () => done(),
      onError: () => done(begun),
      // iOS / Android / browsers report each word as it starts (charIndex in `text`).
      onBoundary: (ev: unknown) => {
        begun = true;
        onWord?.((ev as { charIndex?: number })?.charIndex ?? 0);
      },
    });
    // A voice that needs internet and has not started: it will not (no connection, a slow one).
    if (choice.online)
      timers.push(
        setTimeout(() => {
          if (settled || begun) return;
          done(false);
          Speech.stop().catch(() => {});
        }, START_WAIT),
      );
    // Some browser engines never fire end events: don't block the queue forever.
    timers.push(setTimeout(done, 2500 + text.length * 140));
  });
}

/**
 * Says a text with the chosen voice. A voice that fails before any sound (a voice that needs internet
 * on a device without connection, a voice the device no longer has) is replaced at once by a voice of
 * the device: the child is never left without a voice.
 */
async function speakOne(text: string, lang: Lang, settings: Settings, onWord?: (charIndex: number) => void, onStart?: () => void): Promise<void> {
  const mine = generation;
  const choice = voiceNow(lang, settings);
  if (await sayWith(choice, text, lang, settings, onWord, onStart)) return;
  // Stopped on purpose (another word, "Stop"): nothing is said again. No other voice to try: nothing either.
  if (mine !== generation || !choice.id) return;
  if (choice.online) spareUntil = Date.now() + SPARE_FOR;
  await sayWith(spareFor(lang, choice), text, lang, settings, onWord, onStart);
}

/** How long a recording may take to load before the device's voice says the word instead. */
const LOAD_WAIT = 1500;

/**
 * `rate`: above 1 plays faster and higher.
 * `span`: only this piece is played (a recorded word without the silence around it).
 * Answers false when the sound could not be played at all (a format this device cannot read,
 * a file that is damaged or never loads): the caller then says the word with the device's voice.
 */
function playOne(uri: string, rate = 1, span?: Span): Promise<boolean> {
  return new Promise((resolve) => {
    let settled = false;
    let p: AudioPlayer;
    try {
      // With a piece to play, the position is followed closely enough to stop at its end.
      p = span ? createAudioPlayer(uri, { updateInterval: 40 }) : createAudioPlayer(uri);
    } catch {
      return resolve(false);
    }
    player = p;
    if (rate !== 1) {
      try {
        p.shouldCorrectPitch = false;
        p.playbackRate = rate;
      } catch {
        /* this device cannot change the speed: the clip plays as it is */
      }
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    let sub: { remove: () => void } | undefined;
    const done = (played = true) => {
      if (settled) return;
      settled = true;
      sub?.remove();
      timers.forEach(clearTimeout);
      resolve(played);
    };
    let heard = false;
    /** Nothing was heard and nothing will be: the player is put away, the caller takes over. */
    const failed = () => {
      if (settled) return;
      if (heard) return done();
      try {
        p.pause();
        p.remove();
      } catch {
        /* already gone */
      }
      if (player === p) player = null;
      done(false);
    };
    // A piece: go to its beginning once the sound is loaded, then play.
    let started = !span || span.from < 0.02;
    const start = () => {
      if (started || settled) return;
      started = true;
      p.seekTo(span!.from)
        .catch(() => {})
        .then(() => {
          if (!settled) p.play();
        });
    };
    sub = p.addListener('playbackStatusUpdate', (status) => {
      // Only sound that advanced counts: a browser says "loaded" and "playing" before it has
      // read anything of the file.
      if (status.currentTime > 0.02) heard = true;
      if (status.didJustFinish) return done();
      if (status.error) return failed();
      if (!started && status.isLoaded) return start();
      if (span && started && status.currentTime >= span.to) {
        try {
          p.pause();
        } catch {
          /* already stopped */
        }
        done();
      }
    });
    try {
      if (started) p.play();
      else if (p.isLoaded) start();
      // If the player never says it is loaded, the word is still said (from where it can).
      else timers.push(setTimeout(start, 600));
    } catch {
      return failed();
    }
    // Nothing heard after a moment: this sound will not play here.
    timers.push(setTimeout(() => !heard && failed(), LOAD_WAIT));
    timers.push(setTimeout(done, 15000));
  });
}

export async function speakSegments(segments: Segment[], settings: Settings, onProgress?: SpeechProgress): Promise<void> {
  stopSpeech();
  const mine = generation;
  talking = mine;
  try {
    await saySegments(segments, settings, mine, onProgress);
  } finally {
    if (talking === mine) talking = -1;
  }
}

async function saySegments(segments: Segment[], settings: Settings, mine: number, onProgress?: SpeechProgress): Promise<void> {
  // For the app's team (families who agreed): how long the device's voice took to start after
  // the touch, in fixed steps. Only when the sentence starts with the device's voice and the
  // device says when it starts.
  const askedAt = Date.now();
  const started = () => {
    if (mine === generation) countSpeed('voice', Date.now() - askedAt);
  };
  for (const [i, seg] of segments.entries()) {
    if (mine !== generation) return;
    onProgress?.(i, 0);
    if (seg.kind === 'tts') {
      if (seg.text.trim())
        await speakOne(seg.text, seg.lang, settings, onProgress && ((c) => mine === generation && onProgress(i, c)), i === 0 ? started : undefined);
    } else if (seg.kind === 'clip') {
      // A voice pack's clip; if it cannot be read, the device's voice says the word.
      const uri = await clipUri(seg.pack, seg.text);
      if (mine !== generation) return;
      const played = !!uri && (await playOne(uri));
      if (!played && mine === generation) await speakOne(seg.text, seg.lang, settings);
    } else {
      // The family's recording; while it has not reached this device yet (it is copied through the
      // account), or when this device cannot play it (made in a browser, damaged), the device's
      // voice says the word: the child is never left without a voice.
      const uri = await mediaUri(seg.media).catch(() => null);
      if (mine !== generation) return;
      const played = !!uri && (await playOne(uri, 1, spanOfName(seg.media)));
      if (!played && mine === generation && seg.text?.trim()) await speakOne(seg.text, seg.lang ?? 'fr', settings);
    }
  }
}

/**
 * Auditory scanning: the lit word said quietly and a little faster, with the device's voice.
 * Never over a word or a sentence being said (the chosen word, Speak): it is skipped then.
 */
export function speakPreview(text: string, lang: Lang, settings: Settings): void {
  if (talking === generation || !text.trim()) return;
  Speech.stop().catch(() => {});
  const choice = voiceNow(lang, settings);
  Speech.speak(forVoice(text), {
    language: speechTag(lang),
    rate: Math.min(2, (settings.speechRate || 1) * 1.3),
    voice: choice.id,
    pitch: choice.pitch,
    volume: 0.6,
  });
}

export function speakText(text: string, lang: Lang, settings: Settings): Promise<void> {
  return speakSegments([{ kind: 'tts', text, lang }], settings);
}

export async function playMedia(name: string): Promise<void> {
  stopSpeech();
  const uri = await mediaUri(name);
  if (uri) await playOne(uri, 1, spanOfName(name));
}

let voiceList: Promise<VoiceInfo[]> | null = null;
/** The device's voices (browsers may never announce any: give up after 3 s). */
function deviceVoices(): Promise<VoiceInfo[]> {
  voiceList ??= Promise.race([
    Speech.getAvailableVoicesAsync()
      .then((vs) => vs.map((v) => ({ id: v.identifier, name: v.name, language: v.language ?? '', quality: String(v.quality ?? ''), online: (v as { localService?: boolean }).localService === false })))
      .catch(() => [] as VoiceInfo[]),
    new Promise<VoiceInfo[]>((r) => setTimeout(() => r([]), 3000)),
  ]).then((vs) => {
    if (!vs.length) voiceList = null; // try again next time (voices can arrive late)
    return vs;
  });
  return voiceList;
}

/** The child's languages this device cannot say (Settings → Voice, the set-up's voice step). */
export async function missingVoices(langs: Lang[]): Promise<Lang[]> {
  return langsWithoutVoice(await deviceVoices(), langs);
}

/** Voice and pitch used for each language, from Settings → Voice (woman, man, girl or boy). */
let plan: Partial<Record<Lang, VoiceChoice>> = {};
/** For a chosen voice that needs internet: the same kind of voice among those that are on the device. */
let spare: Partial<Record<Lang, VoiceChoice>> = {};

// Arabic uses the device's standard Arabic voice whatever the family's dialect: the voices of each
// country were listened to by a native speaker and judged not good enough (the dialect only changes the words).
export async function prepareVoices(settings: Settings): Promise<Record<Lang, VoiceChoice>> {
  const voices = await deviceVoices();
  const next = {} as Record<Lang, VoiceChoice>;
  const onDevice = voices.filter((v) => !needsInternet(v));
  const kept: Partial<Record<Lang, VoiceChoice>> = {};
  for (const l of ['fr', 'en', 'ar'] as Lang[]) {
    next[l] = chooseVoice(voices, l, speechTag(l), ...kindAge(settings, l));
    if (next[l].online) kept[l] = chooseVoice(onDevice, l, speechTag(l), ...kindAge(settings, l));
  }
  plan = next;
  spare = kept;
  return next;
}

export async function listVoices(lang: Lang): Promise<{ id: string; name: string; gender?: VoiceGender }[]> {
  const prefix = speechTag(lang).slice(0, 2);
  return (await deviceVoices())
    .filter((v) => v.language.toLowerCase().startsWith(prefix))
    .map((v) => ({ id: v.id, name: `${v.name} (${v.language})`, gender: voiceGender(v) }));
}

/** Short beep (web only; on devices the timer uses speech). */
export function beep(): void {
  if (Platform.OS !== 'web') return;
  try {
    const Ctx = (globalThis as any).AudioContext || (globalThis as any).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((t) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + t);
      o.stop(ctx.currentTime + t + 0.3);
    });
  } catch {
    /* audio blocked */
  }
}
