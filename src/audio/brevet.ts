// "The Brevet Major General": Joshua Chamberlain's patter song, sung on his page in the Gallery.
//
// The tune is the Major-General's Song from Gilbert and Sullivan's "The Pirates of Penzance" (1879), long out of
// copyright. The melody and bass are written out here from the vocal score, first verse only. The words are our own:
// nothing suggests that Chamberlain ever sang anything of the kind. What they say of him is true, more or less. He
// taught rhetoric and languages at Bowdoin; he got away to the war by asking for leave to study in Europe; at Little
// Round Top the 20th Maine ran out of cartridges and charged; he was hit six times, and the newspapers printed his
// obituary after Petersburg in 1864; he had his men salute Gordon's when they gave up their arms at Appomattox; and
// he was made a brevet major general for Quaker Road.

import type { ParlorCue } from './parlor';
import type { TuneDef } from './tunes';

/** An eighth note, which is one syllable. */
const BPM = 156;
const EIGHTH = 60 / BPM / 2;
/** Eighths in a bar, and the bars the guitar plays alone before he comes in. */
const BAR = 8;
const INTRO = 2;
const BARS = 39;

interface LineDef {
  /** The bar his line begins in, after its upbeat. */
  bar: number;
  words: string;
  /** One note a syllable: the upbeat first. */
  notes: string;
  /** Sung by all the men. */
  all?: boolean;
}

const LINES: LineDef[] = [
  { bar: 0, words: 'I am the ve-ry mo-del of a bre-vet ma-jor gen-er-al,', notes: 'Bb3 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 G3 Eb3' },
  { bar: 2, words: 'My rank is like my wa-ges: it is most-ly quite e-phem-er-al.', notes: 'Bb2 Ab3 Bb3 Ab3 Bb3 Ab3 Bb3 Ab3 Bb3 Ab3 Bb3 Ab3 Bb3 Ab3 F3 D3' },
  { bar: 4, words: 'I taught the boys at Bow-doin to be more than met-a-phor-i-cal,', notes: 'Bb2 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 G3 Eb3' },
  { bar: 6, words: 'And told them I was off to France, which was not quite his-tor-i-cal.', notes: 'G3 F3 G3 F3 G3 F3 G3 A3 Bb3 Bb3 A3 G3 A3 Bb3 Bb2 Bb2' },
  { bar: 8, words: "We fired un-til our car-tridge box-es had-n't an-y more in them,", notes: 'Bb3 Bb3 B3 Bb3 B3 Bb3 B3 Bb3 B3 Bb3 B3 Bb3 Ab3 F#3 F3 Eb3' },
  { bar: 10, words: 'So I pro-posed the bay-o-net, and that put quite a roar in them.', notes: 'Eb4 Db4 Eb4 Db4 Eb4 Db4 Eb4 Db4 Eb4 Db4 Eb4 Db4 B3 Bb3 Ab3 F#3' },
  { bar: 12, words: 'They shot me half a doz-en times, and some were ver-y ac-cu-rate,', notes: 'B3 Bb3 B3 Bb3 B3 Bb3 B3 Bb3 B3 Bb3 B3 Bb3 Ab3 F#3 F3 Eb3' },
  // the bar he spends looking for a rhyme is Sullivan's
  { bar: 15, words: 'With ma-ny an o-bit-u-ar-y, each of them in-ac-cu-rate!', notes: 'D3 Eb3 D3 Eb3 D3 Eb3 D3 Eb3 D3 Eb3 F#3 F3 Eb3 Bb3 Bb2 Bb2' },
  { bar: 17, all: true, words: 'With ma-ny an o-bit-u-ar-y, each of them in-ac-cu-rate!', notes: 'Bb3 Bb3 C4 D4 C4 Bb3 C4 D4 C4 Bb3 C4 D4 C4 Bb3 Bb3 Bb3' },
  { bar: 19, all: true, words: 'With ma-ny an o-bit-u-ar-y, each of them in-ac-cu-rate!', notes: 'Bb3 C4 D4 Eb4 D4 C4 D4 Eb4 D4 C4 D4 Eb4 D4 C4 F3 F3' },
  { bar: 21, all: true, words: 'With ma-ny an o-bit-u-ar-y, each of them in-ac-cu-rac-cu-rate!', notes: 'C4 D4 Eb4 F4 Eb4 D4 Eb4 F4 D4 D4 Eb4 F4 Eb4 D4 Eb4 F4 D4 D4' },
  { bar: 25, words: "When Gor-don's men laid down their flags, I or-dered a sa-lute to them,", notes: 'Bb3 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 C4 Bb3 G3 Eb3' },
  { bar: 27, words: 'For once I had no lec-ture, and the reg-i-ments stood mute to them.', notes: 'Bb2 Ab3 Bb3 Ab3 Bb3 Ab3 Bb3 Ab3 Bb3 Ab3 Bb3 Ab3 Bb3 Ab3 F3 D3' },
  { bar: 29, words: 'So put it on my mon-u-ment, and play it at my fu-ner-al:', notes: 'Bb2 Bb3 C4 D4 Eb4 D4 C4 Bb3 A3 Bb3 C4 D4 Eb4 D4 C4 Bb3' },
  { bar: 31, words: 'I was the ve-ry mo-del of a bre-vet ma-jor gen-er-al!', notes: 'A3 Bb3 C4 D4 Eb4 D4 C4 Bb3 Ab3 G3 Bb3 F3 Bb3 G3 Eb3 Eb3' },
  { bar: 33, all: true, words: "We'll put it on his mon-u-ment, and play it at his fu-ner-al:", notes: 'Bb3 Bb3 C4 D4 Eb4 D4 C4 Bb3 A3 Bb3 C4 D4 Eb4 D4 C4 Bb3' },
  { bar: 35, all: true, words: 'He was the ve-ry mo-del of a bre-vet ma-jor gen-er-al!', notes: 'A3 Bb3 C4 D4 Eb4 D4 C4 Bb3 Ab3 G3 Bb3 F3 Bb3 G3 Eb3 Eb3' },
];

/** Bass notes and chords, by half bars. */
const CHORDS: Record<string, [number, number[]]> = {
  Eb: [39, [55, 58, 63]], Bb7: [46, [56, 62, 65]], Bb: [46, [58, 62, 65]], F7: [41, [57, 60, 63]], Ebm: [39, [54, 58, 63]],
  Db: [41, [56, 61, 65]], Gb: [42, [54, 58, 61]], Cb: [47, [54, 59, 63]],
};
const HARMONY = (
  'Eb Eb Eb Eb Bb7 Bb7 Bb7 Bb7 Eb Eb Eb Eb F7 F7 F7 Bb Bb Bb Bb Ebm Db Db Db Gb Bb Bb Bb Ebm - - Cb Cb Cb Bb ' +
  'Bb Bb Bb Bb F7 F7 F7 F7 Bb Bb Bb Bb Bb7 - - - Eb Eb Eb Eb Bb7 Bb7 Bb7 Bb7 Eb Bb7 Eb Bb7 Eb Bb7 Eb Eb Eb Bb7 Eb Bb7 Eb Bb7 Eb Eb'
).split(' ');

export interface SungNote {
  /** Eighths from the start of the song. */
  t: number;
  d: number;
  midi: number;
  syllable: string;
}

export interface SungLine {
  all: boolean;
  /** The words as printed. */
  text: string;
  notes: SungNote[];
}

const STEP: Record<string, number> = { C: 0, 'C#': 1, Db: 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const midi = (n: string) => STEP[n.slice(0, -1)] + 12 * (Number(n.slice(-1)) + 1);

export const SONG: SungLine[] = LINES.map((l) => {
  const syllables = l.words.split(/[ -]/);
  const pitches = l.notes.split(' ').map(midi);
  if (syllables.length !== pitches.length) throw new Error(`${syllables.length} syllables to ${pitches.length} notes: ${l.words}`);
  const start = (INTRO + l.bar) * BAR - 1;
  const last = pitches.length - 1;
  return { all: !!l.all, text: l.words.replace(/-/g, ''), notes: pitches.map((m, i) => ({ t: start + i, d: i === last ? 1.8 : 1, midi: m, syllable: syllables[i] })) };
});

/** How long all of it lasts. */
export const BREVET_SECONDS = (INTRO + BARS) * BAR * EIGHTH;

/** Seconds for a time in the song in eighths. */
export const songTime = (eighths: number) => eighths * EIGHTH;

/** How far open a mouth is for each vowel. */
const OPEN: Record<string, number> = { a: 1, o: 0.85, i: 0.7, e: 0.6, u: 0.45, y: 0.45 };

/** How far open the singer's mouth is at a time in the song, in eighths: open for most of each syllable, and shut between them. */
export function mouthAt(t: number): number {
  // the last to have begun: a line's long last note can still be going when the next line starts
  const n = SONG.flatMap((l) => l.notes).filter((one) => t >= one.t).at(-1);
  if (!n || (t - n.t) / n.d > 0.6) return 0;
  return OPEN[n.syllable.toLowerCase().match(/[aeiou]|y/)?.[0] ?? 'e'];
}

/** The melody as ABC, for the synthesized band, which plays when the sampled notes can't be loaded. */
function asAbc(): string {
  const name = ['C', '^C', 'D', '_E', 'E', 'F', '^F', 'G', '_A', 'A', '_B', 'B'];
  const note = (m: number) => {
    const [, sign, letter] = /^([_^]?)(\w)$/.exec(name[m % 12])!;
    const octave = Math.floor(m / 12) - 5;
    return (sign || '=') + letter + (octave < 0 ? ','.repeat(-octave) : "'".repeat(octave));
  };
  const at = new Map(SONG.flatMap((l) => l.notes).map((n) => [n.t, n.midi + 12]));
  let out = 'M:4/4\nL:1/8\nK:C\n';
  for (let i = 0; i < (INTRO + BARS) * BAR; i++) out += (at.has(i) ? note(at.get(i)!) : 'z') + (i % BAR === BAR - 1 ? '|' : '');
  return out;
}

export const BREVET_TUNE: TuneDef = {
  id: 'brevet',
  title: 'The Brevet Major General',
  note: "Sullivan's tune for the Major-General's Song, 1879, with new words. Sung by Joshua Chamberlain, who never did.",
  bpm: BPM,
  style: 'patter',
  abc: asAbc(),
};

/** Who sings a line, set by the sound effects, which have the voices (sfx.ts). */
let singer: ((line: SungLine, at: number) => void) | null = null;
export const setSinger = (fn: typeof singer) => (singer = fn);

/** A guitar goes oom-pah, a flute helps him keep to the tune, and the fiddle, cello and drum come in with the men. */
export function patter(): { cues: ParlorCue[]; length: number } {
  const cues: ParlorCue[] = [];
  const cue = (t: number, play: ParlorCue['play']) => cues.push({ at: t * EIGHTH, play });
  const oomPah = (t: number, chord: string, loud: number) => {
    const c = CHORDS[chord];
    if (!c) return;
    cue(t, (p, at) => p.pluck(c[0], at, EIGHTH * 1.7, 0.5 * loud, 0.25));
    cue(t + 2, (p, at) => c[1].forEach((m, i) => p.pluck(m, at + i * 0.008, EIGHTH, 0.2 * loud, 0.25)));
  };
  for (let i = 0; i < INTRO * 2; i++) oomPah(i * 4, 'Eb', 1);
  const chorus = (half: number) => (half >= 34 && half < 46) || half >= 66;
  HARMONY.forEach((c, half) => {
    const t = INTRO * BAR + half * 4;
    oomPah(t, c, chorus(half) ? 1.2 : 0.9);
    if (chorus(half) && CHORDS[c]) {
      cue(t, (p, at) => p.hold('cello', CHORDS[c][0] < 43 ? CHORDS[c][0] + 12 : CHORDS[c][0], at, EIGHTH * 3.4, 0.25, 0.1));
      cue(t, (p, at) => p.strike('bass', at, 0.4));
      cue(t + 2, (p, at) => p.strike('snare', at, 0.35));
    }
  });
  // the run down to his last lines
  [80, 82, 80, 79, 77, 75, 74, 72, 70, 68, 67, 65].forEach((m, i) => cue((INTRO + 23) * BAR + 4 + i, (p, at) => p.hold('flute', m, at, EIGHTH, 0.35, 0.2)));
  for (const line of SONG) {
    cue(line.notes[0].t, (_, at) => singer?.(line, at));
    for (const n of line.notes) {
      cue(n.t, (p, at) => p.hold('flute', n.midi + (line.all ? 24 : 12), at, n.d * EIGHTH, line.all ? 0.16 : 0.11, 0.25));
      if (line.all) cue(n.t, (p, at) => p.hold('fiddle', n.midi + 12, at, n.d * EIGHTH, 0.32, -0.25));
    }
  }
  const end = (INTRO + 37) * BAR;
  for (const [t, m] of [[0, 39], [2, 46], [4, 39]]) {
    cue(end + t, (p, at) => p.pluck(m, at, EIGHTH * (t === 4 ? 6 : 1.6), 0.6, 0.25));
    cue(end + t, (p, at) => [63, 67, 70, 75].forEach((c) => p.hold('fiddle', c, at, EIGHTH * (t === 4 ? 3 : 1), 0.16, -0.2)));
    cue(end + t, (p, at) => p.strike('bass', at, 0.6));
  }
  cues.sort((a, b) => a.at - b.at);
  return { cues, length: BREVET_SECONDS };
}
