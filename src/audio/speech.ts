// Spoken dialog, read by the browser's built-in text-to-speech voices. Which
// voices exist depends on the player's browser and device, and there may be none.

import type { Voice } from './sfx';

const synth: SpeechSynthesis | undefined = typeof window === 'undefined' ? undefined : window.speechSynthesis;
synth?.getVoices(); // browsers load the list in the background: ask early

const NOT_MALE = /female|zira|samantha|victoria|karen|moira|tessa|fiona|susan|hazel|heera|catherine|linda|aria|jenny|michelle|ana\b|emma|ava|sonia|libby|natasha|clara|neerja/i;
/** Apple's joke voices, which sing, ring and whisper: nobody's general. */
const NOVELTY = /albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|good news|jester|organ|superstar|trinoids|whisper|zarvox|deranged|hysterical/i;
/** Voices that said they had read a line, and were done far too soon to have: not used again while the game is open. */
const mute = new Set<string>();

function englishVoices(): SpeechSynthesisVoice[] {
  const all = synth?.getVoices().filter((v) => /^en/i.test(v.lang) && !NOVELTY.test(v.name) && !mute.has(v.voiceURI)) ?? [];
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

/** Whether a line has begun yet, by the browser's word: 'never' once one was asked for and did not. For bug reports. */
let heard: 'not tried' | 'yes' | 'never' = 'not tried';
/** How the last line went, for bug reports: a phone can say that it speaks and make no sound. */
let last = '';
export const speechState = (): string => {
  const names = englishVoices().map((v) => v.name).join(', ');
  return `${englishVoices().length} English voices (${names.slice(0, 160)}), speech heard: ${heard}${mute.size ? `, ${mute.size} silent` : ''}${last ? `, last line: ${last}` : ''}`;
};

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
/** Nobody reads faster than this: a piece that is over sooner was not read at all. In milliseconds for each letter, and at least. */
const FASTEST = 12;
const SHORTEST = 200;
/** Safari loses a line that is asked for at once after another was cut off. */
const AFTER_CUT = 80;

/**
 * Read a line aloud, big and lively, at `volume` 0-1. Returns false if this browser can't.
 * `silent` is called if the browser took the line and did not read it: it never began, or was over before it could have been said.
 */
export function say(text: string, voice: Voice, volume: number, silent?: () => void): boolean {
  const cut = stopSaying();
  const voices = englishVoices();
  if (!synth || !voices.length) return false;
  const me = current;
  const chosen = voices[voice.seed % voices.length];
  const asked = performance.now();
  const since = () => Math.round(performance.now() - asked);
  let begun = false;
  let failed = false;
  const fail = (why: string, blame = false) => {
    if (failed || me !== current) return;
    failed = true;
    if (!begun && heard !== 'yes') heard = 'never';
    if (blame) mute.add(chosen.voiceURI);
    last += `, mumbled: ${why}`;
    stopSaying();
    silent?.();
  };
  giveUpAt = asked + 4000 + text.length * 120;
  // The last sentence gets its own, livelier delivery. More pieces than that
  // sounds choppy, since voices pause after each one.
  const sentences = text.match(/[^.!?]+[.!?]*["']?\s*/g) ?? [text];
  const lastOne = sentences.length > 1 ? sentences.pop()! : '';
  // an iPhone takes no pitch under a half
  const pitch = Math.max(0.5, 0.4 + Math.min(1, Math.max(0, (voice.pitch - 80) / 130)) * 1.2);
  const rate = 0.6 + 0.8 * voice.speed;
  last = `${chosen.name} (${chosen.lang}${chosen.localService ? '' : ', not on the device'}), pitch ${pitch.toFixed(2)}, rate ${rate.toFixed(2)}, volume ${volume.toFixed(2)}, ${text.length} letters${cut ? ', after a cut' : ''}`;
  const pieces = [sentences.join(''), lastOne].filter((part) => part.trim()).map((part, i) => {
    const u = new SpeechSynthesisUtterance(part);
    u.voice = chosen;
    u.lang = chosen.lang;
    u.volume = volume;
    u.pitch = Math.min(2, pitch + (i ? 0.2 : 0) + (/[!?]/.test(part) ? 0.2 : 0));
    u.rate = rate + (part.includes('!') ? 0.1 : 0);
    let started: number | null = null;
    u.onstart = () => {
      heard = 'yes';
      if (me !== current) return;
      begun = true;
      started = performance.now();
      last += `, began at ${since()} ms`;
    };
    u.onend = () => {
      unfinished = unfinished.filter((x) => x !== u);
      if (me !== current) return;
      last += `, over at ${since()} ms`;
      // over before anyone could have said a word: the browser dropped it, or the voice makes no sound
      if (started === null) {
        if (since() < 100 && !unfinished.length) fail('dropped');
      } else if (performance.now() - started < Math.max(SHORTEST, part.length * FASTEST)) fail('over too soon', true);
    };
    u.onerror = (e) => {
      unfinished = unfinished.filter((x) => x !== u);
      if (me !== current) return;
      last += `, error ${e.error} at ${since()} ms`;
      if (!begun) fail(`error ${e.error}`);
    };
    return u;
  });
  unfinished = pieces;
  const begin = () => {
    if (me === current) for (const u of pieces) synth.speak(u);
  };
  if (cut) setTimeout(begin, AFTER_CUT);
  else begin();
  setTimeout(() => !begun && unfinished.length && fail('never began'), BEGINS_WITHIN);
  return true;
}

/** Is a line still being read aloud? */
export const isSaying = (): boolean => unfinished.length > 0 && performance.now() < giveUpAt;

/** Cut off what is being said. Returns whether there was anything. */
export function stopSaying(): boolean {
  current++;
  unfinished = [];
  // asked only when there is something to stop: Safari can lose the next line after it
  const busy = !!synth && (synth.speaking || synth.pending);
  if (busy) synth.cancel();
  return busy;
}
