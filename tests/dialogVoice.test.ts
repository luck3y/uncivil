import { afterEach, beforeEach, expect, test, vi } from 'vitest';

const speech = vi.hoisted(() => ({ can: true, say: vi.fn((_text: string, _voice: unknown, _volume: number, _silent?: () => void) => true) }));
vi.mock('../src/audio/speech', () => ({ canSpeak: () => speech.can, say: speech.say, stopSaying: () => {}, isSaying: () => false, onVoicesChanged: () => () => {} }));

import { sfx } from '../src/audio/sfx';
import { getDialogVoice, nextVoice, setDialogVoice, voiceChoices } from '../src/ui/settings';

const voice = { pitch: 100, size: 1, speed: 1, rough: 0, seed: 0 };
const play = vi.spyOn(sfx, 'play').mockImplementation(() => {});

beforeEach(() => {
  speech.can = true;
  vi.clearAllMocks();
});
afterEach(() => setDialogVoice('mumble'));

test('mumbling and speech are heard, and with the voices off nothing is', () => {
  sfx.speak('Forward!', voice);
  expect(play).toHaveBeenCalledTimes(1);
  setDialogVoice('speech');
  sfx.speak('Forward!', voice);
  expect(speech.say).toHaveBeenCalledTimes(1);
  setDialogVoice('off');
  sfx.speak('Forward!', voice);
  expect(play).toHaveBeenCalledTimes(1);
  expect(speech.say).toHaveBeenCalledTimes(1);
});

test('a line that the browser never begins to read is mumbled', () => {
  setDialogVoice('speech');
  sfx.speak('Forward!', voice);
  expect(play).not.toHaveBeenCalled();
  speech.say.mock.calls[0][3]!();
  expect(play).toHaveBeenCalledTimes(1);
});

test('the key goes round all the choices there are', () => {
  const round = () => voiceChoices().map(() => (setDialogVoice(nextVoice()), getDialogVoice()));
  expect(round()).toEqual(['speech', 'off', 'mumble']);
  speech.can = false;
  expect(round()).toEqual(['off', 'mumble']);
});

test('without a voice to speak with, speech is mumbled and off stays off', () => {
  speech.can = false;
  setDialogVoice('speech');
  expect(getDialogVoice()).toBe('mumble');
  setDialogVoice('off');
  expect(getDialogVoice()).toBe('off');
});
