// "Get crabby" (an Advanced option, for fun): a giant crab bursts out of the ground somewhere on the map. It is hostile
// to everyone. While it lives the war stops: the two armies cannot fire on each other and must fight the crab,
// objectives cannot be taken, no one can break, and the turn limit waits. Once it is dead the battle goes on from
// where it stopped, with the turns it took added to the limit.

import { TERRAIN } from './data';
import { recordLoss } from './casualties';
import { inBounds, manhattan, neighbors, rand, terrainAt } from './rules';
import type { GameState, Point, Side, Unit, UnitType } from './types';

/** The crab covers this many tiles on a side, from its top-left corner. */
export const CRAB_SIZE = 4;
export const CRAB_HP = 1000;
/** Tiles it scuttles each time it acts. */
export const CRAB_MOVE = 3;
/** Units next to it that it strikes each time it acts. */
export const CRAB_STRIKES = 2;
/** A strike takes this much strength (of 100) off a unit, plus up to CRAB_HIT_LUCK more; each star of cover saves 3. */
export const CRAB_HIT = 32;
export const CRAB_HIT_LUCK = 18;
/** What it snaps back at a unit that strikes it from next to it. */
export const CRAB_COUNTER = 14;
/** What each kind of unit takes off it at full strength. */
const HURTS: Record<UnitType, number> = { infantry: 40, cavalry: 34, artillery: 60, horse: 44, sharpshooter: 36, civilian: 0, wagon: 0 };

export interface Crab {
  x: number;
  y: number;
  hp: number;
}

export const crabAlive = (state: GameState): boolean => !!state.crab && state.crab.hp > 0;

/** Whether the crab, if it is alive, covers this tile. */
export function crabOn(state: GameState, x: number, y: number): boolean {
  const c = state.crab;
  return !!c && c.hp > 0 && x >= c.x && x < c.x + CRAB_SIZE && y >= c.y && y < c.y + CRAB_SIZE;
}

/** Tiles from a point to the nearest tile under the crab. */
export function crabDistance(c: Crab, p: Point): number {
  const dx = p.x < c.x ? c.x - p.x : p.x >= c.x + CRAB_SIZE ? p.x - (c.x + CRAB_SIZE - 1) : 0;
  const dy = p.y < c.y ? c.y - p.y : p.y >= c.y + CRAB_SIZE ? p.y - (c.y + CRAB_SIZE - 1) : 0;
  return dx + dy;
}

/** The tiles under the crab, and the ones around it a unit could stand on to strike it. */
export function crabTiles(c: Crab): Point[] {
  const out: Point[] = [];
  for (let dy = 0; dy < CRAB_SIZE; dy++) for (let dx = 0; dx < CRAB_SIZE; dx++) out.push({ x: c.x + dx, y: c.y + dy });
  return out;
}

export function crabMiddle(c: Crab): Point {
  return { x: c.x + (CRAB_SIZE - 1) / 2, y: c.y + (CRAB_SIZE - 1) / 2 };
}

function fits(state: GameState, x: number, y: number, ignore?: Unit[]): boolean {
  for (let dy = 0; dy < CRAB_SIZE; dy++) {
    for (let dx = 0; dx < CRAB_SIZE; dx++) {
      if (!inBounds(state, x + dx, y + dy)) return false;
    }
  }
  return !state.units.some((u) => !ignore?.includes(u) && u.x >= x && u.x < x + CRAB_SIZE && u.y >= y && u.y < y + CRAB_SIZE);
}

/** Nearest free tile the unit can stand on, outside the crab. */
function shoveTo(state: GameState, u: Unit): Point | null {
  for (let r = 1; r < 12; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) !== r) continue;
        const p = { x: u.x + dx, y: u.y + dy };
        if (!inBounds(state, p.x, p.y) || crabOn(state, p.x, p.y)) continue;
        if (!isFinite(TERRAIN[terrainAt(state, p.x, p.y)].cost[u.type])) continue;
        if (state.units.some((o) => o !== u && o.x === p.x && o.y === p.y)) continue;
        return p;
      }
    }
  }
  return null;
}

/**
 * The crab bursts out of the ground at a random place: an empty one if there is one, or else where it is least
 * crowded, throwing the units there aside. Returns the units it threw aside.
 */
export function spawnCrab(state: GameState): Unit[] {
  const { width, height } = state.scenario;
  const spots: Point[] = [];
  for (let y = 0; y <= height - CRAB_SIZE; y++) for (let x = 0; x <= width - CRAB_SIZE; x++) spots.push({ x, y });
  const crowd = (p: Point) => state.units.filter((u) => u.x >= p.x && u.x < p.x + CRAB_SIZE && u.y >= p.y && u.y < p.y + CRAB_SIZE).length;
  const least = Math.min(...spots.map(crowd));
  const choices = spots.filter((p) => crowd(p) === least);
  const at = choices[Math.floor(rand(state) * choices.length)];
  state.crab = { x: at.x, y: at.y, hp: CRAB_HP };
  state.crabbed = true;
  const shoved: Unit[] = [];
  for (const u of state.units.filter((u) => crabOn(state, u.x, u.y))) {
    const to = shoveTo(state, u);
    if (to) {
      u.x = to.x;
      u.y = to.y;
      shoved.push(u);
    }
  }
  state.log.push('A giant crab bursts out of the ground!');
  return shoved;
}

/** Can this unit, standing at `from`, strike the crab? */
export function canHitCrab(state: GameState, unit: Unit, from: Point, range: { min: number; max: number }, canFire: boolean): boolean {
  if (!crabAlive(state) || !canFire || !HURTS[unit.type]) return false;
  const d = crabDistance(state.crab!, from);
  return d >= range.min && d <= range.max;
}

/** What a unit would take off the crab, before luck (0.9 to 1.1). */
export function crabDamage(unit: Unit): number {
  return Math.round(HURTS[unit.type] * (Math.ceil(unit.hp / 10) / 10));
}

export interface CrabHit {
  damage: number;
  /** What the crab snapped back. */
  counter: number;
  killed: boolean;
  attackerDestroyed: boolean;
}

/** A unit strikes the crab; one next to it is snapped at. */
export function strikeCrab(state: GameState, unit: Unit): CrabHit {
  const c = state.crab!;
  const damage = Math.min(c.hp, Math.max(1, Math.round(crabDamage(unit) * (0.9 + rand(state) * 0.2))));
  c.hp -= damage;
  let counter = 0;
  if (c.hp > 0 && crabDistance(c, unit) === 1) counter = hurt(state, unit, CRAB_COUNTER + Math.floor(rand(state) * 6));
  unit.acted = true;
  unit.moved = true;
  const killed = c.hp <= 0;
  state.log.push(`${unit.name} strikes the crab: -${damage}${counter ? `, snapped at -${counter}` : ''}`);
  if (killed) state.log.push('The giant crab is dead!');
  const attackerDestroyed = unit.hp <= 0;
  state.units = state.units.filter((u) => u.hp > 0);
  return { damage, counter, killed, attackerDestroyed };
}

/** Damage done to a unit by the crab. Its army's breaking point is reckoned without it, so the crab cannot break an army. */
function hurt(state: GameState, u: Unit, amount: number): number {
  const stars = TERRAIN[terrainAt(state, u.x, u.y)].defense;
  const damage = Math.min(u.hp, Math.max(1, amount - stars * 3));
  u.hp -= damage;
  state.fielded[u.side as Side] = Math.max(0, state.fielded[u.side as Side] - damage);
  recordLoss(state, u.side, u.type, damage, u.hp <= 0);
  return damage;
}

export interface CrabTurn {
  /** Where it went, a step at a time (its top-left corner). */
  path: Point[];
  strikes: { unitId: string; name: string; damage: number; destroyed: boolean }[];
}

/** The crab's own move: it scuttles toward the nearest unit and strikes those next to it, the strongest first. */
export function crabTurn(state: GameState): CrabTurn {
  const out: CrabTurn = { path: [], strikes: [] };
  const c = state.crab;
  if (!c || c.hp <= 0 || !state.units.length) return out;
  const nearest = () => Math.min(...state.units.map((u) => crabDistance(c, u)));
  for (let step = 0; step < CRAB_MOVE && nearest() > 1; step++) {
    const now = nearest();
    let best: Point | null = null;
    let bestD = now;
    for (const n of neighbors(state, c.x, c.y)) {
      if (!fits(state, n.x, n.y)) continue;
      const d = Math.min(...state.units.map((u) => crabDistance({ ...c, x: n.x, y: n.y }, u)));
      if (d < bestD) {
        bestD = d;
        best = n;
      }
    }
    if (!best) break;
    c.x = best.x;
    c.y = best.y;
    out.path.push({ ...best });
  }
  const near = state.units.filter((u) => crabDistance(c, u) === 1).sort((a, b) => b.hp - a.hp || manhattan(a, crabMiddle(c)) - manhattan(b, crabMiddle(c)));
  for (const u of near.slice(0, CRAB_STRIKES)) {
    const damage = hurt(state, u, CRAB_HIT + Math.floor(rand(state) * CRAB_HIT_LUCK));
    out.strikes.push({ unitId: u.id, name: u.name, damage, destroyed: u.hp <= 0 });
    state.log.push(`The crab strikes ${u.name}: -${damage}`);
  }
  state.units = state.units.filter((u) => u.hp > 0);
  return out;
}
