// The marches on sampled instruments. The drums give two bars, a fife plays the tune over them, and the second time round
// a fiddle and a cello join in. Compare arrange.ts, for the synthesized band.

import { parseAbc } from './abc';
import { harmonize } from './arrange';
import type { ParlorCue } from './parlor';
import type { TuneDef } from './tunes';

export function fieldMusic(def: TuneDef): { cues: ParlorCue[]; length: number } {
  const m = parseAbc(def.abc);
  const second = def.harmony ? parseAbc(def.harmony) : null;
  const spb = 60 / def.bpm;
  const bar = (m.meter.num * 4) / m.meter.den;
  const compound = m.meter.den === 8;
  const round = Math.ceil((m.length - 1e-6) / bar) * bar; // the upbeat fills the last bar
  const lead = 2 * bar - m.pickup;
  const end = lead + 2 * round;
  // the last bar slows down a little
  const slowFrom = end - 1.5 * bar;
  const when = (beat: number) => (beat + (0.15 * Math.max(0, beat - slowFrom) ** 2) / bar) * spb;
  const cues: ParlorCue[] = [];
  const cue = (beat: number, play: ParlorCue['play']) => cues.push({ at: when(beat), play });
  const loose = () => (Math.random() - 0.5) * 0.012;
  const chords = harmonize(m);

  for (const pass of [0, 1]) {
    const from = lead + pass * round;
    const strings = pass === 1;
    const lasting = (n: { t: number; d: number }) => when(from + n.t + n.d) - when(from + n.t);
    for (const n of m.notes) {
      if (n.midi === null) continue;
      const midi = n.midi;
      const d = lasting(n);
      const vol = (n.t - m.pickup) % bar < 0.01 ? 1.08 : 1;
      cue(from + n.t, (p, at) => p.hold('fife', midi + 12, at + loose(), d * 0.9, (strings ? 0.2 : 0.34) * vol, -0.25));
      if (strings) cue(from + n.t, (p, at) => p.hold('fiddle', midi, at + loose(), d * 0.95, 0.55 * vol, 0.2));
    }
    for (const n of second?.notes ?? []) {
      if (n.midi === null) continue;
      const midi = n.midi;
      cue(from + n.t, (p, at) => p.hold('fife', midi + 12, at + loose(), lasting(n) * 0.9, 0.16, 0.3));
    }
    if (!strings) continue;
    for (const c of chords) {
      if (c.t < m.pickup - 1e-6) continue;
      const root = 40 + ((((c.tones[0] - 40) % 12) + 12) % 12);
      cue(from + c.t, (p, at) => p.hold('cello', root < 43 ? root + 12 : root, at, lasting(c), 0.26, 0.05));
    }
  }

  // The drums, on every eighth note. The bass drum comes in with the tune.
  const steps = Math.round(bar * 2);
  const level = 0.65;
  const bars = Math.round((end + m.pickup) / bar);
  for (let b = 0; b < bars; b++) {
    const fill = b % 4 === 1 && b < bars - 1; // a roll into every fourth bar, and out of the lead-in
    const last = b === bars - 1;
    for (let s = 0; s < steps; s++) {
      const t = b * bar + s / 2;
      const strong = compound ? s % 3 === 0 : s % 2 === 0;
      const tap = (dt: number, hard: number) => cue(t + dt, (p, at) => p.strike('snare', at + loose() * 0.5, hard * level * (0.92 + Math.random() * 0.16), 0.1));
      if (last && s > 0) break;
      if (b >= 2 && strong && (s === 0 || s === steps / 2)) cue(t, (p, at) => p.strike('bass', at, (s ? 0.5 : 0.75) * level, -0.05));
      if (fill && s >= steps / 2) {
        for (let k = 0; k < 4; k++) tap(k / 8, 0.18 + 0.22 * ((s - steps / 2 + k / 4) / (steps / 2)));
        continue;
      }
      if (compound && s % 3 === 1) continue; // left, rest, right
      tap(0, strong ? (s ? 0.5 : 0.62) : 0.24);
      if (!strong && s === steps - 1) {
        tap(1 / 6, 0.14);
        tap(1 / 3, 0.18);
      }
    }
  }
  cues.sort((a, b) => a.at - b.at);
  return { cues, length: when(end) };
}
