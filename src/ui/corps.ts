// A color for each corps, so the units that fight together can be seen at a glance.

import * as Phaser from 'phaser';
import type { GameState, Side } from '../engine/types';
import { chainOver, leaderOf, type Command } from '../scenario/command';
import { inkOn, labelColor } from './labelColors';
import { lettering } from './theme';

/** Bright, and far apart in lightness as well as hue, so they read on both sides' tiles. */
export const CORPS_COLORS = [0xffd84a, 0x4fc25c, 0xf6f2e6, 0xf08a2c, 0xb07ae0, 0x3fd0e0, 0xf27bb0, 0x9a6a3a];

/** The standard color of a side's corps, by its place in the battle's list. The two sides start at different ones, so that no two first corps look alike. */
export const corpsColor = (side: Side, n: number) => CORPS_COLORS[(n + (side === 'confederate' ? 4 : 0)) % CORPS_COLORS.length];

export interface CorpsEntry {
  side: Side;
  command: Command;
  /** Its own, or the one that the player gave it. */
  readonly color: number;
  /** Marked on the map too, for anyone who cannot tell the colors apart: the corps' Roman numeral, or a letter for one without a number. */
  mark: string;
}

const ROMAN: [number, string][] = [[50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
export function roman(n: number): string {
  let out = '';
  for (const [v, r] of ROMAN) for (; n >= v; n -= v) out += r;
  return out;
}
const ORDINALS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth'];

/** The numeral in a corps' name, as in "XI Corps" or "Second Corps", if it has one. */
function ownNumeral(name: string): string | null {
  const m = /^([IVXL]+) Corps\b/.exec(name);
  if (m) return m[1];
  const word = /^(\w+) Corps\b/.exec(name)?.[1];
  const i = word ? ORDINALS.indexOf(word) : -1;
  return i >= 0 ? roman(i + 1) : null;
}

const cache = new Map<string, { byUnit: Map<string, CorpsEntry>; list: CorpsEntry[] }>();

/** The command a unit's color comes from: its corps, or its division when it has no corps. */
const groupOf = (state: GameState, id: string): Command | undefined => chainOver(state, id).find((c) => c.stars < 4);

/** Every corps in the battle, including those still on the way, in the order their units are listed. */
export function corpsOf(state: GameState) {
  const id = state.scenario.id;
  let found = cache.get(id);
  if (found) return found;
  const byUnit = new Map<string, CorpsEntry>();
  const list: CorpsEntry[] = [];
  // and last the units that a campaign can bring
  const { units, reinforcements, edge } = state.scenario;
  const specs = [...units, ...reinforcements.flatMap((r) => r.units), ...Object.values(edge ?? {}).map((e) => e.unit)];
  for (const u of specs) {
    const g = groupOf(state, u.id);
    if (!g) continue;
    let e = list.find((k) => k.command === g);
    if (!e) {
      const n = list.filter((k) => k.side === u.side).length;
      const { side } = u;
      list.push((e = { side, command: g, get color() { return labelColor(side, n, corpsColor(side, n)); }, mark: '' }));
    }
    byUnit.set(u.id, e);
  }
  // numbered corps show their Roman numeral; the rest (cavalry, wings, lone divisions) the first letter of
  // their name, or two when that letter is taken, so that no flag claims a number it does not have
  for (const side of ['union', 'confederate'] as Side[]) {
    const mine = list.filter((e) => e.side === side);
    for (const e of mine) e.mark = ownNumeral(e.command.name) ?? '';
    const used = new Set(mine.map((e) => e.mark));
    for (const e of mine.filter((k) => !k.mark)) {
      const word = corpsLabel(state, e).replace(/[^A-Za-z]/g, '');
      const one = word.slice(0, 1).toUpperCase();
      const two = one + word.slice(1, 2).toLowerCase();
      e.mark = !used.has(one) ? one : !used.has(two) ? two : `${one}${mine.indexOf(e) + 1}`;
      used.add(e.mark);
    }
  }
  found = { byUnit, list };
  cache.set(id, found);
  return found;
}

/** A short name for the key: "V (Warren)", "Jackson's", or for a division the leader alone. */
export function corpsLabel(state: GameState, e: CorpsEntry): string {
  const leader = leaderOf(state, e.command);
  const last = leader.split(' ').slice(-1)[0];
  if (!/ Corps$|^Corps /.test(e.command.name)) return leader;
  const base = e.command.name.replace(' Corps', '');
  return base.includes("'s") ? base : `${base} (${last})`;
}

/**
 * A small flag in the corps color with its numeral, as wide as the numeral needs. Its left or right edge is
 * at x, as `edge` says, and it is centred on y. The container's width is the flag's.
 */
export function makeCorpsFlag(scene: Phaser.Scene, x: number, y: number, e: { color: number; mark: string }, edge: 'left' | 'right' = 'left'): Phaser.GameObjects.Container {
  const t = scene.add.text(0, 0.5, e.mark, { ...lettering(e.mark.length > 3 ? 9 : 10, 'bold'), color: inkOn(e.color) }).setOrigin(0.5);
  const w = Math.max(14, Math.ceil(t.width) + 5);
  const g = scene.add.graphics();
  g.fillStyle(0x1b1712, 1).fillRect(-w / 2, -7, w, 14);
  g.fillStyle(e.color, 1).fillRect(-w / 2 + 1, -6, w - 2, 12);
  g.fillStyle(0xffffff, 0.35).fillRect(-w / 2 + 1, -6, w - 2, 2);
  const c = scene.add.container(edge === 'left' ? x + w / 2 : x - w / 2, y, [g, t]);
  c.width = w;
  return c;
}
