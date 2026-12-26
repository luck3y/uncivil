// Whom to mark for a selected unit's chain of command, and where. Nothing is drawn here, so that it can be tested without a
// screen: chain.ts draws what comes out.

import { sameMan } from '../engine/bonus';
import type { Character, GameState, Point, Side, Unit } from '../engine/types';
import { chainOver, leaderOf, seatOf, type Command } from '../scenario/command';
import { whereabouts } from './bubble';
import { TILE } from './theme';

/** The bar with a commander's stars, in pixels. */
export const barWidth = (stars: number) => stars * 12 + 6;

interface Seat {
  p: Point;
  unit?: Unit;
  off?: Point;
}

export interface Mark extends Point {
  stars: number;
  names: string[];
  /** The selected unit or a commander over it, rather than one beside it. */
  over: boolean;
  onUnit: boolean;
  /** For someone who is not on the field: which way they are, from the edge of the map where they are marked. */
  off?: Point;
}

export interface Link {
  a: Point;
  b: Point;
  over: boolean;
  /** To or from someone who is not on the field. */
  broken?: boolean;
}

/**
 * Beyond the edge of the map, for a general whose headquarters was on bare ground, `at`: the same place that they speak
 * from, if they have no unit in the dialog either. Stars in an empty field look like a mistake.
 */
function beyond(state: GameState, side: Side, leader: string, at: Point): Point {
  const ch = state.scenario.characters.find((k) => k.side === side && sameMan(leader, k.name));
  const spot = ch && !ch.units?.length && typeof ch.at !== 'string' ? whereabouts(state, ch, new Map()).spot : null;
  return spot ?? whereabouts(state, { side } as Character, new Map(), at).spot ?? at;
}

/** On the rim of the map nearest to `spot`, on a tile without a unit or another mark if there is one near. */
function atEdge(state: GameState, spot: Point, stars: number, busy: Point[]): Seat {
  const { width, height } = state.scenario;
  const off = spot.x < 0 ? { x: -1, y: 0 } : spot.x >= width ? { x: 1, y: 0 } : spot.y < 0 ? { x: 0, y: -1 } : { x: 0, y: 1 };
  // far enough in for the arrowhead and the whole bar, and out of the corners, where the eval bar has its numbers
  const inset = (barWidth(stars) / 2 + 14) / TILE - 0.5;
  const fit = (v: number, size: number, room: number) => Math.min(Math.max(v, room), size - 1 - room);
  const places = [0, 1, -1, 2, -2, 3, -3, 4, -4].map((i) => ({
    x: fit(off.x ? spot.x : spot.x + i, width, off.x ? inset : 2),
    y: fit(off.x ? spot.y + i : spot.y, height, off.x ? 1 : 0),
  }));
  const p = places.find((q) => !busy.some((u) => Math.abs(u.x - q.x) < 1 && Math.abs(u.y - q.y) < 1)) ?? places[0];
  return { p, off };
}

/**
 * Everyone to mark for `unit`, which stands at `at`: the commanders over it, the
 * other division commanders of its corps, and whoever is under a commander
 * riding with the unit itself.
 */
export function marksFor(state: GameState, unit: Unit, at: Point): { marks: Mark[]; links: Link[] } {
  const marks: Mark[] = [];
  const links: Link[] = [];
  const add = (p: Point, stars: number, name: string | null, over: boolean, onUnit: boolean, off?: Point) => {
    let m = marks.find((k) => k.x === p.x && k.y === p.y);
    if (!m) marks.push((m = { x: p.x, y: p.y, stars, names: [], over, onUnit, off }));
    m.stars = Math.max(m.stars, stars);
    m.over ||= over;
    m.onUnit ||= onUnit;
    if (name && !m.names.includes(name)) m.names.push(name);
  };
  const edge = new Map<string, Seat>();
  const seat = (c: Command): Seat | null => {
    const s = seatOf(state, c);
    if (!s) return null;
    if (!('id' in s)) {
      const leader = leaderOf(state, c);
      let e = edge.get(leader);
      if (!e) edge.set(leader, (e = atEdge(state, beyond(state, unit.side, leader, s), c.stars, [...state.units, at, ...[...edge.values()].map((k) => k.p)])));
      return e;
    }
    return { p: s.id === unit.id ? at : s, unit: s };
  };
  const chain = chainOver(state, unit.id);
  const above = chain.map((c) => ({ c, s: seat(c) }));

  // up the chain, skipping anyone who is not on the field
  let last = at;
  for (const { c, s } of [...above].reverse()) {
    if (!s) continue;
    links.push({ a: last, b: s.p, over: true });
    last = s.p;
    add(s.p, c.stars, leaderOf(state, c), true, !!s.unit, s.off);
  }
  for (const { c, s } of above) {
    if (!s) continue;
    const leads = s.unit?.id === unit.id;
    if (c.stars < 4 || leads) {
      for (const d of c.under) {
        const other = chain.includes(d) ? null : seat(d);
        if (!other) continue;
        links.push({ a: s.p, b: other.p, over: false });
        add(other.p, d.stars, leaderOf(state, d), false, !!other.unit, other.off);
      }
    }
    if (leads) {
      for (const u of state.units) {
        if (u.id === unit.id || !c.units.includes(u.id)) continue;
        links.push({ a: s.p, b: u, over: false });
        add(u, 1, null, false, true);
      }
    }
  }
  if (chain.length) add(at, 1, null, true, true);
  for (const l of links) l.broken = marks.some((m) => m.off && [l.a, l.b].some((p) => p.x === m.x && p.y === m.y));
  return { marks, links };
}

/** A name on the map: its middle, and how wide it is. */
export interface NameAt { x: number; y: number; w: number }

/** From one line of names to the next. */
const LINE = 14;

/** The room that the chosen unit takes, with its middle at (x, y), from its hat to the star at its feet: no name goes over it. */
export const bodyOf = (x: number, y: number): NameAt[] => [-16, -2, 12, 26].map((d) => ({ x, y: y + d, w: TILE - 4 }));

/** The first of the heights `spots` at which a name of width `w`, with its middle at `x`, is clear of those there already, or the first of all if none is. */
export const clearLine = (x: number, w: number, spots: number[], taken: NameAt[]): number =>
  spots.find((y) => !taken.some((n) => Math.abs(n.y - y) < LINE && Math.abs(n.x - x) < (n.w + w) / 2)) ?? spots[0];

/**
 * How far from the middle of a unit's tile the bar with its commander's stars goes: on the hats, so that the faces can be seen; at the feet if another
 * unit stands in the tile above, or in the top row, where they would be on the bar over the map; and on its own top edge if there is one below as well.
 */
export function starsFrom(p: Point, busy: Point[], height: number): number {
  const free = (y: number) => !busy.some((u) => u.x === p.x && u.y === y);
  return p.y > 0 && free(p.y - 1) ? -37 : p.y + 1 < height && free(p.y + 1) ? 27 : -23;
}
