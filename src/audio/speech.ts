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

/** Whether a line has been heard yet: 'never' once one was asked for and did not begin. For bug reports. */
let heard: 'not tried' | 'yes' | 'never' = 'not tried';
export const speechState = (): string => `${englishVoices().length} English voices, speech heard: ${heard}`;

/**
 * An iPhone or iPad lets a page speak only once something was spoken in answer to a tap, and the game's lines come later, by themselves.
 * So every tap says nothing at all, until a line has been heard. Call it from the tap itself.
 */
export function unlockSpeech(): void {
  if (!synth || heard === 'yes' || synth.speaking || synth.pending) return;
  synth.speak(new SpeechSynthesisUtterance(''));
}

/** A voice that has not begun by now is not going to: some come over the network, and need a moment. */
export const BEGINS_WITHIN = 2500;

/** Read a line aloud, big and lively, at `volume` 0-1. Returns false if this browser can't. `silent` is called if the browser took the line but never began it. */
export function say(text: string, voice: Voice, volume: number, silent?: () => void): boolean {
  stopSaying();
  const voices = englishVoices();
  if (!synth || !voices.length) return false;
  const me = current;
  let begun = false;
  const since = performance.now();
  const unheard = () => {
    if (begun || me !== current) return;
    if (heard !== 'yes') heard = 'never';
    stopSaying();
    silent?.();
  };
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
    u.onstart = () => {
      heard = 'yes';
      if (me === current) begun = true;
    };
    u.onend = u.onerror = () => {
      unfinished = unfinished.filter((x) => x !== u);
      // over before anyone could have said a word: the browser dropped it
      if (!unfinished.length && performance.now() - since < 100) unheard();
    };
    unfinished.push(u);
    synth.speak(u);
  });
  setTimeout(() => unfinished.length && unheard(), BEGINS_WITHIN);
  return true;
}

/** Is a line still being read aloud? */
export const isSaying = (): boolean => unfinished.length > 0 && performance.now() < giveUpAt;

export function stopSaying() {
  current++;
  unfinished = [];
  synth?.cancel();
}
