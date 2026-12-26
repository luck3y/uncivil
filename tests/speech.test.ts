import { beforeEach, expect, test, vi } from 'vitest';

class Line {
  voice: { name: string } | null = null;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  constructor(readonly text: string) {}
}

/** A browser like an iPhone's: it speaks only once something was spoken during a tap. */
const phone = { drops: false, quick: '', tapping: false, unlocked: false, spoken: [] as string[], voices: [] as string[] };
const VOICES = [{ name: 'Daniel', lang: 'en-US', voiceURI: 'daniel', localService: true }, { name: 'Fred', lang: 'en-US', voiceURI: 'fred', localService: true }, { name: 'Bells', lang: 'en-US', voiceURI: 'bells', localService: true }];
const synth = {
  speaking: false,
  pending: false,
  getVoices: () => VOICES,
  cancel: () => {},
  speak: (line: Line) => {
    if (phone.drops) return void setTimeout(() => line.onend?.(), 1);
    phone.unlocked ||= phone.tapping;
    if (!phone.unlocked) return;
    if (!line.text) return;
    phone.spoken.push(line.text);
    phone.voices.push(line.voice!.name);
    line.onstart?.();
    // a voice that says it has read the line, at once, without a sound
    if (line.voice!.name === phone.quick) setTimeout(() => line.onend?.(), 5);
  },
};
const voice = { pitch: 100, size: 1, speed: 1, rough: 0, seed: 0 };

async function load() {
  vi.resetModules();
  vi.stubGlobal('window', { speechSynthesis: synth });
  vi.stubGlobal('SpeechSynthesisUtterance', Line);
  return import('../src/audio/speech');
}

beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(phone, { quick: '', voices: [], drops: false, tapping: false, unlocked: false, spoken: [] });
  return () => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  };
});

test('after a tap a line that comes by itself is read aloud', async () => {
  const { say, unlockSpeech, speechState, BEGINS_WITHIN } = await load();
  phone.tapping = true;
  unlockSpeech();
  phone.tapping = false;
  const silent = vi.fn();
  say('Forward!', voice, 1, silent);
  vi.advanceTimersByTime(BEGINS_WITHIN);
  expect(phone.spoken).toEqual(['Forward!']);
  expect(silent).not.toHaveBeenCalled();
  expect(speechState()).toContain('heard: yes');
});

test('a line that never begins is given up, and said to be silent once', async () => {
  const { say, isSaying, speechState, BEGINS_WITHIN } = await load();
  const silent = vi.fn();
  expect(say('Forward!', voice, 1, silent)).toBe(true);
  expect(isSaying()).toBe(true);
  vi.advanceTimersByTime(BEGINS_WITHIN);
  expect(silent).toHaveBeenCalledTimes(1);
  expect(isSaying()).toBe(false);
  expect(speechState()).toContain('heard: never');
});

test('a line that is dropped at once is said to be silent at once, and only once', async () => {
  const { say, BEGINS_WITHIN } = await load();
  phone.drops = true;
  const silent = vi.fn();
  say('Forward! Hold that bridge.', voice, 1, silent);
  vi.advanceTimersByTime(5);
  expect(silent).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(BEGINS_WITHIN);
  expect(silent).toHaveBeenCalledTimes(1);
});

test('a line stopped before it begins, as when the player goes on, is not mumbled afterwards', async () => {
  const { say, stopSaying, BEGINS_WITHIN } = await load();
  const silent = vi.fn();
  say('Forward!', voice, 1, silent);
  stopSaying();
  vi.advanceTimersByTime(BEGINS_WITHIN);
  expect(silent).not.toHaveBeenCalled();
});

test('a voice that is done with a line at once made no sound: the line is mumbled, and the voice not used again', async () => {
  const { say, speechState } = await load();
  phone.unlocked = true;
  phone.quick = 'Daniel';
  const silent = vi.fn();
  say('Forward, men, and hold that bridge until dark.', voice, 1, silent);
  vi.advanceTimersByTime(10);
  expect(silent).toHaveBeenCalledTimes(1);
  say('Forward, men, and hold that bridge until dark.', voice, 1, silent);
  vi.advanceTimersByTime(10);
  expect(phone.voices).toEqual(['Daniel', 'Fred']);
  expect(silent).toHaveBeenCalledTimes(1);
  expect(speechState()).toContain('1 silent');
  expect(speechState()).toContain('last line: Fred');
});

test('the voices that ring and sing read nothing', async () => {
  const { say } = await load();
  phone.unlocked = true;
  for (const seed of [0, 1, 2, 3]) say('Forward!', { ...voice, seed }, 1);
  expect(phone.voices).not.toContain('Bells');
});
