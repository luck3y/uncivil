// "Get crabby" (an Advanced option, for fun): each press brings a giant crab bursting out of the ground somewhere on
// the map, as many as you like. They are one faction, hostile to both armies and never to each other. While any crab
// lives the war stops: the two armies cannot fire on each other and must fight the crabs, objectives cannot be taken,
// no one can break, and the turn limit waits. Once the last is dead the battle goes on from where it stopped, with
// the turns they took added to the limit.

import { TERRAIN } from './data';
import { recordLoss } from './casualties';
import { inBounds, manhattan, neighbors, rand, terrainAt } from './rules';
import type { GameState, Point, Side, Unit, UnitType } from './types';

/** The crab covers this many tiles on a side, from its top-left corner. */
export const CRAB_SIZE = 4;
export const CRAB_HP = 1000;
/** The most crabs alive at once; when one dies, another can be called. */
export const MAX_CRABS = 3;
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
  /** Numbered from 1 in each battle, for orders to strike it. */
  id: number;
  x: number;
  y: number;
  hp: number;
}

/** The crabs on the field, alive. */
export const liveCrabs = (state: GameState): Crab[] => (state.crabs ?? []).filter((c) => c.hp > 0);

export const crabAlive = (state: GameState): boolean => liveCrabs(state).length > 0;

export const crabById = (state: GameState, id: number): Crab | undefined => liveCrabs(state).find((c) => c.id === id);

const covers = (c: Crab, x: number, y: number) => x >= c.x && x < c.x + CRAB_SIZE && y >= c.y && y < c.y + CRAB_SIZE;

/** The live crab covering this tile, if any. */
export function crabAt(state: GameState, x: number, y: number): Crab | undefined {
  return liveCrabs(state).find((c) => covers(c, x, y));
}

/** Whether a live crab covers this tile. */
export function crabOn(state: GameState, x: number, y: number): boolean {
  return !!crabAt(state, x, y);
}

/** Tiles from a point to the nearest live crab, or Infinity with none. */
export function nearestCrab(state: GameState, p: Point): number {
  return Math.min(...liveCrabs(state).map((c) => crabDistance(c, p)));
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

/** Whether crab `c` could stand with its corner at (x, y): on the map, clear of units and of the other crabs. */
function fits(state: GameState, c: Crab, x: number, y: number): boolean {
  for (let dy = 0; dy < CRAB_SIZE; dy++) {
    for (let dx = 0; dx < CRAB_SIZE; dx++) {
      if (!inBounds(state, x + dx, y + dy)) return false;
      if (liveCrabs(state).some((o) => o !== c && covers(o, x + dx, y + dy))) return false;
    }
  }
  return !state.units.some((u) => u.x >= x && u.x < x + CRAB_SIZE && u.y >= y && u.y < y + CRAB_SIZE);
}

/** Whether a new crab's 4x4 at (x, y) would land on another crab. */
function onCrab(state: GameState, x: number, y: number): boolean {
  return liveCrabs(state).some((o) => x < o.x + CRAB_SIZE && x + CRAB_SIZE > o.x && y < o.y + CRAB_SIZE && y + CRAB_SIZE > o.y);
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
 * A crab bursts out of the ground at a random place clear of the other crabs: an empty one if there is one, or else
 * where it is least crowded, throwing the units there aside. Returns the new crab, or null if no crab fits or
 * MAX_CRABS are already up.
 */
export function spawnCrab(state: GameState): Crab | null {
  if (liveCrabs(state).length >= MAX_CRABS) return null;
  const { width, height } = state.scenario;
  const spots: Point[] = [];
  for (let y = 0; y <= height - CRAB_SIZE; y++) for (let x = 0; x <= width - CRAB_SIZE; x++) if (!onCrab(state, x, y)) spots.push({ x, y });
  if (!spots.length) return null;
  const crowd = (p: Point) => state.units.filter((u) => u.x >= p.x && u.x < p.x + CRAB_SIZE && u.y >= p.y && u.y < p.y + CRAB_SIZE).length;
  const least = Math.min(...spots.map(crowd));
  const choices = spots.filter((p) => crowd(p) === least);
  const at = choices[Math.floor(rand(state) * choices.length)];
  const crabs = (state.crabs = (state.crabs ?? []).filter((c) => c.hp > 0));
  const crab: Crab = { id: (state.crabSerial ?? 0) + 1, x: at.x, y: at.y, hp: CRAB_HP };
  state.crabSerial = crab.id;
  crabs.push(crab);
  state.crabbed = true;
  for (const u of state.units.filter((u) => covers(crab, u.x, u.y))) {
    const to = shoveTo(state, u);
    if (to) {
      u.x = to.x;
      u.y = to.y;
    }
  }
  state.log.push(crabs.length > 1 ? `Another giant crab bursts out of the ground! ${crabs.length} crabs now.` : 'A giant crab bursts out of the ground!');
  return crab;
}

/** The crabs this unit, standing at `from`, could strike, the weakest first. */
export function crabsInReach(state: GameState, unit: Unit, from: Point, range: { min: number; max: number }, canFire: boolean): Crab[] {
  if (!canFire || !HURTS[unit.type]) return [];
  return liveCrabs(state)
    .filter((c) => {
      const d = crabDistance(c, from);
      return d >= range.min && d <= range.max;
    })
    .sort((a, b) => a.hp - b.hp);
}

/** Can this unit, standing at `from`, strike any crab? */
export function canHitCrab(state: GameState, unit: Unit, from: Point, range: { min: number; max: number }, canFire: boolean): boolean {
  return crabsInReach(state, unit, from, range, canFire).length > 0;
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

/** A unit strikes crab `c`; one next to it is snapped at. */
export function strikeCrab(state: GameState, unit: Unit, c: Crab): CrabHit {
  const damage = Math.min(c.hp, Math.max(1, Math.round(crabDamage(unit) * (0.9 + rand(state) * 0.2))));
  c.hp -= damage;
  let counter = 0;
  if (c.hp > 0 && crabDistance(c, unit) === 1) counter = hurt(state, unit, CRAB_COUNTER + Math.floor(rand(state) * 6));
  unit.acted = true;
  unit.moved = true;
  const killed = c.hp <= 0;
  state.log.push(`${unit.name} strikes the crab: -${damage}${counter ? `, snapped at -${counter}` : ''}`);
  if (killed) {
    const left = liveCrabs(state).length;
    state.log.push(left ? `A giant crab is dead! ${left} still to go.` : 'The giant crab is dead!');
  }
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

/**
 * One crab's own move: it scuttles toward the nearest unit and strikes those next to it, the strongest first. Crabs
 * are all one faction: they go around each other and never strike each other.
 */
export function crabTurn(state: GameState, c: Crab): CrabTurn {
  const out: CrabTurn = { path: [], strikes: [] };
  if (c.hp <= 0 || !state.units.length) return out;
  const nearest = () => Math.min(...state.units.map((u) => crabDistance(c, u)));
  for (let step = 0; step < CRAB_MOVE && nearest() > 1; step++) {
    const now = nearest();
    let best: Point | null = null;
    let bestD = now;
    for (const n of neighbors(state, c.x, c.y)) {
      if (!fits(state, c, n.x, n.y)) continue;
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
