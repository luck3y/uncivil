// Spoken dialog, read by the browser's built-in text-to-speech voices. Which
// voices exist depends on the player's browser and device, and there may be none.

import type { Voice } from './sfx';

const synth: SpeechSynthesis | undefined = typeof window === 'undefined' ? undefined : window.speechSynthesis;
synth?.getVoices(); // browsers load the list in the background: ask early

const NOT_MALE = /female|zira|samantha|victoria|karen|moira|tessa|fiona|susan|hazel|heera|catherine|linda|aria|jenny|michelle|ana\b|emma|ava|sonia|libby|natasha|clara|neerja/i;

function englishVoices(): SpeechSynthesisVoice[] {
  const all = synth?.getVoices().filter((v) => /^en/i.test(v.lang)) ?? [];
  const men = all.filter((v) => !NOT_MALE.test(v.name));
  const pool = men.length ? men : all;
  const american = pool.filter((v) => /^en[-_]US/i.test(v.lang));
  return american.length ? american : pool;
}

/** Whether this browser has a voice to read the dialog with. Linux browsers often have none. */
export const canSpeak = (): boolean => englishVoices().length > 0;

/** Call `cb` whenever the browser's list of voices changes; it loads in the background. Returns a way to stop. */
export function onVoicesChanged(cb: () => void): () => void {
  if (!synth?.addEventListener) return () => {};
  synth.addEventListener('voiceschanged', cb);
  return () => synth.removeEventListener('voiceschanged', cb);
}

let current = 0;
/** Pieces of the current line still to be heard. Holding them also stops browsers losing their `onend`. */
let unfinished: SpeechSynthesisUtterance[] = [];
/** Some browsers never report the end of a line: past this time, treat it as finished. */
let giveUpAt = 0;

/** Read a line aloud, big and lively, at `volume` 0-1. Returns false if this browser can't. */
export function say(text: string, voice: Voice, volume: number): boolean {
  stopSaying();
  const voices = englishVoices();
  if (!synth || !voices.length) return false;
  const me = current;
  giveUpAt = performance.now() + 4000 + text.length * 120;
  // The last sentence gets its own, livelier delivery. More pieces than that
  // sounds choppy, since voices pause after each one.
  const sentences = text.match(/[^.!?]+[.!?]*["']?\s*/g) ?? [text];
  const last = sentences.length > 1 ? sentences.pop()! : '';
  const pitch = 0.4 + Math.min(1, Math.max(0, (voice.pitch - 80) / 130)) * 1.2;
  [sentences.join(''), last].forEach((part, i) => {
    if (!part.trim() || me !== current) return;
    const u = new SpeechSynthesisUtterance(part);
    u.voice = voices[voice.seed % voices.length];
    u.lang = u.voice.lang;
    u.volume = volume;
    u.pitch = Math.min(2, pitch + (i ? 0.2 : 0) + (/[!?]/.test(part) ? 0.2 : 0));
    u.rate = 0.6 + 0.8 * voice.speed + (part.includes('!') ? 0.1 : 0);
    u.onend = u.onerror = () => (unfinished = unfinished.filter((x) => x !== u));
    unfinished.push(u);
    synth.speak(u);
  });
  return true;
}

/** Is a line still being read aloud? */
export const isSaying = (): boolean => unfinished.length > 0 && performance.now() < giveUpAt;

export function stopSaying() {
  current++;
  unfinished = [];
  synth?.cancel();
}
