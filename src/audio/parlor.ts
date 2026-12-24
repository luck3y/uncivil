// The menu tune on sampled instruments: a guitar picks the chords, a flute opens the melody, a fiddle takes it over with a
// cello underneath, and the flute joins in again for the second half. Compare arrange.ts, for the synthesized band.

import { parseAbc } from './abc';
import { harmonize } from './arrange';
import type { Players } from './players';
import type { TuneDef } from './tunes';

export interface ParlorCue {
  at: number;
  play: (p: Players, at: number) => void;
}

/** One bugle, all alone, with a breath after every long note. */
export function loneBugle(def: TuneDef): { cues: ParlorCue[]; length: number } {
  const m = parseAbc(def.abc);
  const spb = 60 / def.bpm;
  const cues: ParlorCue[] = [];
  for (const n of m.notes) {
    if (n.midi === null) continue;
    const midi = n.midi;
    const d = n.d * spb;
    cues.push({ at: n.t * spb, play: (p, at) => p.hold('bugle', midi, at, d * (n.d > 2 ? 0.92 : 0.97), 0.5 + 0.1 * (n.t / m.length), 0) });
  }
  return { cues, length: m.length * spb };
}

export function parlor(def: TuneDef): { cues: ParlorCue[]; length: number } {
  const m = parseAbc(def.abc);
  const spb = 60 / def.bpm;
  const bar = (m.meter.num * 4) / m.meter.den;
  // the last two bars slow down
  const slowFrom = m.length - 2 * bar;
  const when = (beat: number) => (beat + (0.25 * Math.max(0, beat - slowFrom) ** 2) / (2 * bar)) * spb;
  const cues: ParlorCue[] = [];
  const cue = (beat: number, play: ParlorCue['play']) => cues.push({ at: when(beat), play });
  const loose = () => (Math.random() - 0.5) * 0.016; // nobody keeps perfect time
  const sung = m.notes.filter((n) => n.midi !== null).map((n) => ({ ...n, midi: n.midi! }));
  const top = Math.max(...sung.map((n) => n.t));
  /** The fiddle comes in with the upbeat to the fifth bar, or the ninth if they are short. */
  const joins = Math.max(4 * bar, 16) - 0.01;
  const middle = m.pickup + Math.round((m.length - m.pickup) / 2 / bar) * bar;

  for (const n of sung) {
    const d = when(n.t + n.d) - when(n.t);
    const swell = 0.8 + 0.2 * Math.sin((Math.PI * (n.t - m.pickup)) / (4 * bar)) ** 2;
    const beat = (n.t - m.pickup) % bar;
    const vol = swell * (beat < 0.01 ? 1.08 : 1);
    const fiddle = def.fiddle || n.t >= joins;
    const flute = !fiddle || n.t >= middle - m.pickup - 0.01;
    if (fiddle) cue(n.t, (p, at) => p.hold('fiddle', n.midi, at + loose(), d, 0.62 * vol, -0.2));
    if (flute) cue(n.t, (p, at) => p.hold('flute', n.midi + (fiddle && n.midi < 74 ? 12 : 0), at + loose(), d, (fiddle ? 0.13 : 0.5) * vol, 0.2));
  }

  for (const c of harmonize(m)) {
    if (c.t < m.pickup - 1e-6 && c.t + c.d <= m.pickup + 1e-6) continue;
    const root = 40 + ((((c.tones[0] - 40) % 12) + 12) % 12);
    // the chord between the D string and the melody
    const notes: number[] = [];
    for (let x = root + 5; notes.length < 4 && x < 72; x++) if (c.tones.includes(x % 12)) notes.push(x);
    const pick = [root, notes[1], notes[2], notes[3] ?? notes[1], notes[2], notes[1]];
    const last = c.t + c.d >= m.length - 1e-6;
    for (let i = 0; i * 0.5 < c.d - 1e-6; i++) {
      const t = c.t + i * 0.5;
      if (last && t > top + 1) break;
      const x = pick[i % pick.length];
      cue(t, (p, at) => p.pluck(x, at + loose(), i ? spb * 1.4 : spb * 2.4, (i ? 0.3 : 0.46) * (0.9 + Math.random() * 0.2), 0.3));
    }
    if (c.t >= joins)
      cue(c.t, (p, at) => p.hold('cello', root < 43 ? root + 12 : root, at, when(c.t + c.d) - when(c.t), 0.24, 0.05));
  }
  cues.sort((a, b) => a.at - b.at);
  return { cues, length: when(m.length) };
}
