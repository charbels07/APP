/**
 * A voice that needs internet must never leave a word unsaid (owner's request, 3 December 2026):
 * without a connection, or when the chosen voice fails, a voice of the device says the word.
 */
import type { Settings } from '../model/types';
import { chooseVoice, needsInternet, type VoiceInfo } from '../lib/voices';

type Opts = { voice?: string; pitch?: number; onStart?: () => void; onDone?: () => void; onError?: () => void; onStopped?: () => void };
const mockSaid: { text: string; voice?: string }[] = [];
/** What a voice does when asked to speak: 'ok', 'silent' (never starts) or 'error'. */
let mockBehaviour: (voice?: string) => 'ok' | 'silent' | 'error' = () => 'ok';
const mockVoices: Record<string, unknown>[] = [];
jest.mock('expo-audio', () => ({ createAudioPlayer: () => ({}) }));
jest.mock('expo-speech', () => ({
  speak: (text: string, opts: Opts) => {
    mockSaid.push({ text, voice: opts.voice });
    const b = mockBehaviour(opts.voice);
    if (b === 'ok') {
      setTimeout(() => opts.onStart?.(), 5);
      setTimeout(() => opts.onDone?.(), 50);
    } else if (b === 'error') setTimeout(() => opts.onError?.(), 5);
  },
  stop: async () => {},
  getAvailableVoicesAsync: async () => mockVoices,
}));
jest.mock('../lib/media', () => ({ mediaUri: async () => null }));

import { prepareVoices, speakText, stopSpeech } from '../lib/speech';

const settings = { speechRate: 1, voiceKind: 'f', voiceAge: 'adult', voices: {} } as unknown as Settings;
const edge = [
  { identifier: 'denise', name: 'Microsoft Denise Online (Natural) - French (France)', language: 'fr-FR', localService: false },
  { identifier: 'hortense', name: 'Microsoft Hortense - French (France)', language: 'fr-FR', localService: true },
];
const run = (ms: number) => jest.advanceTimersByTimeAsync(ms);
const setOnLine = (v: boolean | undefined) => Object.defineProperty(globalThis, 'navigator', { value: { onLine: v }, configurable: true });

beforeEach(() => {
  jest.useFakeTimers({ now: Date.now() + 60 * 60 * 1000 * (1 + mockRound++) });
  mockSaid.length = 0;
  mockBehaviour = () => 'ok';
  mockVoices.splice(0, mockVoices.length, ...edge);
  setOnLine(true);
});
let mockRound = 0;
afterEach(() => {
  stopSpeech();
  jest.useRealTimers();
});

describe('which voices need internet', () => {
  const v = (id: string, name: string, online?: boolean): VoiceInfo => ({ id, name, language: 'fr-FR', online });
  it('browser remote voices, Edge online voices, Android network voices', () => {
    expect(needsInternet(v('g', 'Google français', true))).toBe(true);
    expect(needsInternet(v('d', 'Microsoft Denise Online (Natural) - French (France)'))).toBe(true);
    expect(needsInternet(v('fr-fr-x-frc-network', 'fr-fr-x-frc-network'))).toBe(true);
    expect(needsInternet(v('fr-fr-x-frc-local', 'fr-fr-x-frc-local'))).toBe(false);
    expect(needsInternet(v('a', 'Amélie', false))).toBe(false);
  });
  it('the choice says when the voice needs internet, and only then', () => {
    const list = [v('d', 'Microsoft Denise Online (Natural) - French (France)'), v('h', 'Microsoft Hortense - French (France)')];
    expect(chooseVoice(list, 'fr', 'fr-FR', 'f', 'adult')).toEqual({ id: 'd', name: list[0].name, pitch: 1, exact: true, online: true });
    expect(chooseVoice([list[1]], 'fr', 'fr-FR', 'f', 'adult')).toEqual({ id: 'h', name: list[1].name, pitch: 1, exact: true });
  });
  it('Android: the voice on the tablet before the same voice over the internet', () => {
    const list = [v('fr-fr-x-fra-network', 'fr-fr-x-fra-network'), v('fr-fr-x-frc-local', 'fr-fr-x-frc-local')];
    expect(chooseVoice(list, 'fr', 'fr-FR', 'f', 'adult')).toMatchObject({ id: 'fr-fr-x-frc-local' });
  });
});

describe('a word is said even when the chosen voice cannot answer', () => {
  it('with a connection the chosen voice is kept', async () => {
    await prepareVoices(settings);
    const p = speakText('bonjour', 'fr', settings);
    await run(200);
    await p;
    expect(mockSaid).toEqual([{ text: 'bonjour', voice: 'denise' }]);
  });
  it('the browser says "offline": the voice of the device at once', async () => {
    await prepareVoices(settings);
    setOnLine(false);
    const p = speakText('bonjour', 'fr', settings);
    await run(200);
    await p;
    expect(mockSaid).toEqual([{ text: 'bonjour', voice: 'hortense' }]);
  });
  it('the voice never starts: the device says the word, and the next ones without waiting', async () => {
    await prepareVoices(settings);
    mockBehaviour = (voice) => (voice === 'denise' ? 'silent' : 'ok');
    const p = speakText('bonjour', 'fr', settings);
    await run(2300);
    await p;
    expect(mockSaid).toEqual([
      { text: 'bonjour', voice: 'denise' },
      { text: 'bonjour', voice: 'hortense' },
    ]);
    mockSaid.length = 0;
    const q = speakText('encore', 'fr', settings);
    await run(200);
    await q;
    expect(mockSaid).toEqual([{ text: 'encore', voice: 'hortense' }]);
    // Later the chosen voice is tried again.
    await run(3 * 60 * 1000);
    mockSaid.length = 0;
    mockBehaviour = () => 'ok';
    const r = speakText('plus', 'fr', settings);
    await run(200);
    await r;
    expect(mockSaid).toEqual([{ text: 'plus', voice: 'denise' }]);
  });
  it('a voice that fails before any sound: the device says the word', async () => {
    await prepareVoices(settings);
    mockBehaviour = (voice) => (voice === 'denise' ? 'error' : 'ok');
    const p = speakText('bonjour', 'fr', settings);
    await run(200);
    await p;
    expect(mockSaid).toEqual([
      { text: 'bonjour', voice: 'denise' },
      { text: 'bonjour', voice: 'hortense' },
    ]);
  });
  it('a word stopped on purpose is not said again', async () => {
    await prepareVoices(settings);
    mockBehaviour = () => 'silent';
    const p = speakText('bonjour', 'fr', settings);
    await run(500);
    stopSpeech();
    await run(5000);
    await p;
    expect(mockSaid).toHaveLength(1);
  });
});
