// Where the parts of a replay's bar are, from its left end: pure, so that it can be tested.

export interface BarParts {
  /** The width of Play and Pause at the left end, or 0 where the bar has none. */
  lead: number;
  /** Where the track begins, and how long it is. */
  from: number;
  track: number;
  /** Where the speed begins and how wide it is, or 0 wide where the bar has none. */
  speedAt: number;
  speedW: number;
}

/** The room for the words at the right end. */
export const WORDS = 150;
const SPEED = 58;

/** `button` is the width of each of the two buttons that go a turn back and a turn on. With `keys` the bar also has Play and the speed, as on a phone. */
export function barParts(long: number, button: number, keys: boolean): BarParts {
  const lead = keys ? button + 10 : 0;
  const from = lead + 2 * button + 14;
  const speedW = keys ? SPEED : 0;
  const track = long - WORDS - from - (keys ? speedW + 22 : 0);
  return { lead, from, track, speedAt: from + track + 16, speedW };
}

/** What a press at `at` along the bar is on. Past the ends of the track it is on nothing, but for a little room for a finger. */
export function partAt(p: BarParts, button: number, at: number): 'play' | 'back' | 'on' | 'track' | 'speed' | null {
  if (at < 0) return null;
  if (at < p.lead) return 'play';
  if (at < p.lead + button) return 'back';
  if (at < p.lead + 2 * button) return 'on';
  if (at <= p.from + p.track + 10) return 'track';
  if (p.speedW && at >= p.speedAt - 4 && at <= p.speedAt + p.speedW + 4) return 'speed';
  return null;
}
