// A string band of the 1860s on sampled instruments: a guitar keeps the beat, a banjo rolls the chords, and a fiddle has
// the tune. The second time the banjo picks it, with the fiddle back for the second half and both of them at the end.

import { parseAbc } from './abc';
import { harmonize } from './arrange';
import type { ParlorCue } from './parlor';
import type { TuneDef } from './tunes';

export function stringBand(def: TuneDef): { cues: ParlorCue[]; length: number } {
  const m = parseAbc(def.abc);
  const spb = 60 / def.bpm;
  const bar = (m.meter.num * 4) / m.meter.den;
  const round = Math.ceil((m.length - 1e-6) / bar) * bar; // the upbeat fills the last bar
  const lead = 2 * bar - m.pickup;
  const end = lead + 2 * round;
  const slowFrom = end - 1.5 * bar;
  const when = (beat: number) => (beat + (0.15 * Math.max(0, beat - slowFrom) ** 2) / bar) * spb;
  const cues: ParlorCue[] = [];
  const cue = (beat: number, play: ParlorCue['play']) => cues.push({ at: when(beat), play });
  const loose = () => (Math.random() - 0.5) * 0.014;
  const chords = harmonize(m);
  const half = m.pickup + Math.round((m.length - m.pickup) / 2 / bar) * bar;

  /** The bass note and the strum of the guitar, and the banjo's roll over them if it hasn't the tune. */
  const backing = (at: number, d: number, tones: number[], roll: boolean) => {
    const root = 40 + ((((tones[0] - 40) % 12) + 12) % 12);
    const fifth = root - 5 >= 40 ? root - 5 : root + 7;
    const upper: number[] = [];
    for (let x = 55; x < 72; x++) if (tones.includes(x % 12)) upper.push(x);
    for (let b = 0; b < d - 1e-6; b++) {
      cue(at + b, (p, t) => p.pluck(b % 2 ? fifth : root, t + loose(), spb * 0.9, 0.42, 0.3));
      if (d - b > 0.5) upper.slice(0, 3).forEach((x, i) => cue(at + b + 0.5, (p, t) => p.pluck(x, t + i * 0.012, spb * 0.25, 0.14, 0.3)));
    }
    if (!roll) return;
    // thumb, finger, finger, and the short fifth string on top
    const order = [upper[0], upper[2], upper[1], 67];
    for (let i = 0; i * 0.5 < d - 1e-6; i++) cue(at + i * 0.5, (p, t) => p.pluck(order[i % 4], t + loose(), spb * 0.6, i % 4 ? 0.2 : 0.28, -0.35, 'banjo'));
  };

  for (let b = 0; b < 2; b++) backing(b * bar, bar, chords[0].tones, true); // two bars to set the beat
  for (const pass of [0, 1]) {
    const from = lead + pass * round;
    for (const n of m.notes) {
      if (n.midi === null) continue;
      const midi = n.midi;
      const d = when(from + n.t + n.d) - when(from + n.t);
      const vol = (n.t - m.pickup) % bar < 0.01 ? 1.1 : 1;
      const banjo = pass === 1;
      const fiddle = !banjo || n.t >= half - 0.5;
      if (fiddle) cue(from + n.t, (p, at) => p.hold('fiddle', midi, at + loose(), d * 0.88, (banjo ? 0.36 : 0.55) * vol, 0.1));
      if (!banjo) continue;
      cue(from + n.t, (p, at) => p.pluck(midi, at + loose(), Math.max(d, spb * 0.5), 0.6 * vol, -0.3, 'banjo'));
      // between the long notes the thumb rings the fifth string
      for (let t = 0.5; t < n.d - 1e-6; t += 0.5) cue(from + n.t + t, (p, at) => p.pluck(67, at + loose(), spb * 0.4, 0.2, -0.3, 'banjo'));
    }
    for (const c of chords) if (c.t >= m.pickup - 1e-6) backing(from + c.t, c.d, c.tones, pass === 0);
  }
  cues.sort((a, b) => a.at - b.at);
  return { cues, length: when(end) };
}
