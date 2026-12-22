// The giant crab's boss music ("Get crabby"): a fast, menacing 8-bit loop in E minor, in the manner of an old
// game console. A pulse-wave lead, a thinner pulse arpeggio, a triangle bass and noise drums, all from band.ts.
// It loops without a gap for as long as the crab lives. Original music, written for this game.

import type { Cue, Performance } from './arrange';
import type { TuneDef } from './tunes';

const BPM = 168;
const STEP = 60 / BPM / 4; // a sixteenth note
const BAR = 16;

export const CRAB_TUNE: TuneDef = {
  id: 'crab',
  title: 'Boss Battle: The Giant Enemy Crab',
  note: 'Written for this game. Plays while the giant crab lives.',
  bpm: BPM,
  style: 'fife',
  abc: '',
};

/** Note names to MIDI numbers: "E5", "F#4", "A#5". */
function midi(name: string): number {
  const m = /^([A-G])(#?)(-?\d)$/.exec(name);
  if (!m) throw new Error(`bad note ${name}`);
  const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1] as 'C'];
  return 12 * (Number(m[3]) + 1) + base + (m[2] ? 1 : 0);
}

/** A line of notes, each "name:sixteenths", with "r" for a rest. */
function line(text: string): [number | null, number][] {
  return text
    .trim()
    .split(/\s+/)
    .map((t) => {
      const [n, d] = t.split(':');
      return [n === 'r' ? null : midi(n), Number(d)];
    });
}

// Section A: the crab's theme, high and snapping. Section B: lower and chromatic, the claws closing in.
const LEAD = line(`
  E5:3 E5:1 G5:2 E5:2 B5:4 A5:2 G5:2
  F#5:2 G5:2 F#5:2 E5:2 D#5:4 E5:4
  E5:3 E5:1 G5:2 C6:2 B5:4 G5:4
  A5:2 B5:2 A5:2 F#5:2 D5:8
  E5:3 E5:1 G5:2 E5:2 B5:4 C6:2 B5:2
  D6:4 C6:2 B5:2 A5:4 G5:4
  A5:2 C6:2 F6:4 E6:2 C6:2 A5:4
  B5:2 D#6:2 F#6:4 D#6:4 B5:4
  E5:1 r:1 E5:1 r:1 F5:2 E5:2 r:2 B4:2 C5:2 B4:2
  E5:1 r:1 E5:1 r:1 F5:2 E5:2 r:2 G5:2 F5:2 E5:2
  G5:1 r:1 G5:1 r:1 A#5:2 G5:2 r:2 E5:2 F5:2 E5:2
  F#5:4 D#5:4 B4:8
  E5:1 r:1 E5:1 r:1 F5:2 E5:2 r:2 B4:2 C5:2 B4:2
  E5:1 r:1 E5:1 r:1 F5:2 E5:2 r:2 G5:2 A5:2 B5:2
  C6:1 r:1 C6:1 r:1 B5:2 A5:2 G5:2 F5:2 E5:2 C5:2
  B4:2 C5:2 D#5:2 F#5:2 A5:4 B5:4
`);

/** One chord a bar: the bass root, and the tones the arpeggio runs over. */
const CHORDS: [string, string[]][] = (
  [
    ['E2', ['E4', 'G4', 'B4', 'E5']],
    ['E2', ['E4', 'G4', 'B4', 'E5']],
    ['C2', ['C4', 'E4', 'G4', 'C5']],
    ['D2', ['D4', 'F#4', 'A4', 'D5']],
    ['E2', ['E4', 'G4', 'B4', 'E5']],
    ['E2', ['E4', 'G4', 'B4', 'E5']],
    ['F2', ['F4', 'A4', 'C5', 'F5']],
    ['B1', ['B3', 'D#4', 'F#4', 'A4']],
    ['E2', ['E4', 'G4', 'B4', 'E5']],
    ['E2', ['E4', 'G4', 'B4', 'E5']],
    ['C2', ['C4', 'E4', 'G4', 'C5']],
    ['B1', ['B3', 'D#4', 'F#4', 'A4']],
    ['E2', ['E4', 'G4', 'B4', 'E5']],
    ['E2', ['E4', 'G4', 'B4', 'E5']],
    ['C2', ['C4', 'E4', 'G4', 'C5']],
    ['B1', ['B3', 'D#4', 'F#4', 'A4']],
  ] as [string, string[]][]
);

/** The whole loop, as cues for the music player. */
export function crabPerformance(): Performance {
  const cues: Cue[] = [];
  const at = (step: number) => step * STEP;
  // lead: a 25% pulse, a little detached
  let s = 0;
  for (const [n, d] of LEAD) {
    if (n !== null) {
      const note = n;
      cues.push({ at: at(s), play: (b, t) => b.chip(note, t, d * STEP * 0.85, 0.055, 0.25) });
    }
    s += d;
  }
  CHORDS.forEach(([root, tones], bar) => {
    const r = midi(root);
    const arp = tones.map(midi);
    for (let i = 0; i < BAR; i++) {
      const step = bar * BAR + i;
      // arpeggio: a thin 12.5% pulse, every sixteenth
      const a = arp[i % arp.length];
      cues.push({ at: at(step), play: (b, t) => b.chip(a, t, STEP * 0.7, 0.02, 0.125) });
      // bass: pumping octaves in eighths, on the triangle
      if (i % 2 === 0) {
        const n = i % 4 === 0 ? r : r + 12;
        cues.push({ at: at(step), play: (b, t) => b.chip(n, t, STEP * 1.7, 0.15, 'triangle') });
      }
      // drums: kick on 1 and 3 (and a push before 3), snare on 2 and 4, hats between
      if (i === 0 || i === 8 || i === 6) cues.push({ at: at(step), play: (b, t) => b.chipDrum('kick', t, 0.28) });
      else if (i === 4 || i === 12) cues.push({ at: at(step), play: (b, t) => b.chipDrum('snare', t, 0.08) });
      else if (i % 2 === 0) cues.push({ at: at(step), play: (b, t) => b.chipDrum('hat', t, 0.03) });
    }
    // a snare fill into each section
    if (bar % 8 === 7) for (const i of [13, 14, 15]) cues.push({ at: at(bar * BAR + i), play: (b, t) => b.chipDrum('snare', t, 0.08) });
  });
  cues.sort((a, b) => a.at - b.at);
  return { def: CRAB_TUNE, cues, length: CHORDS.length * BAR * STEP, opensAt: 0 };
}
