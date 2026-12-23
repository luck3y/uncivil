// "Get crabby" (an Advanced option, for fun): each press brings a giant crab bursting out of the ground somewhere on
// the map, as many as you like. They are one faction, hostile to both armies and never to each other. While any crab
// lives the war stops: the two armies cannot fire on each other and must fight the crabs, objectives cannot be taken,
// no one can break, and the turn limit waits. Once the last is dead the battle goes on from where it stopped, with
// the turns they took added to the limit.

import { TERRAIN } from './data';
import { recordLoss } from './casualties';
import { inBounds, inLine, manhattan, neighbors, rand, terrainAt, unitAt } from './rules';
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
/** Its ground smash, every 1 to 3 of its moves: this much off every unit within a tile of it, diagonals too, plus luck. */
export const CRAB_SMASH = 22;
export const CRAB_SMASH_LUCK = 12;
/** Its mouth missile: up to this many tiles from it, it blasts the tile it lands on and the eight around it. */
export const CRAB_MISSILE_RANGE = 20;
export const CRAB_MISSILE = 100;
/** Its fire breath: a cone this many degrees wide out of its front, and this many tiles deep. Every tile in it burns. */
export const CRAB_BREATH_ANGLE = 60;
export const CRAB_BREATH_RANGE = 4;
/** What fire does each time another unit moves or acts, to a unit standing in it or on fire, and for how many of those ticks. */
export const FIRE_DAMAGE = 8;
export const FIRE_TURNS = 3;
/** Its laser eyes: a beam raked in a straight line up to this many tiles out, doing LASER_DAMAGE to every unit on it. */
export const CRAB_LASER_RANGE = 5;
export const LASER_DAMAGE = 80;
/** What it snaps back at a unit that strikes it from next to it. */
export const CRAB_COUNTER = 14;
/** What each kind of unit takes off it at full strength. */
const HURTS: Record<UnitType, number> = { infantry: 40, cavalry: 34, artillery: 60, horse: 44, sharpshooter: 36, civilian: 0, wagon: 0, ordnance: 0, engineer: 20, signal: 0, ambulance: 0, ironclad: 60, gunboat: 50, mortar: 55 };

export interface Crab {
  /** Numbered from 1 in each battle, for orders to strike it. */
  id: number;
  x: number;
  y: number;
  hp: number;
  /** Its moves until it smashes the ground: 1 means this time. */
  smashIn?: number;
  /** Its moves until it can fire its mouth missile again. */
  missileIn?: number;
  /** Its moves until it can breathe fire again. */
  breathIn?: number;
  /** Its moves until its eyes can fire again. */
  laserIn?: number;
  /** Which of the crab names, corps, commanders and bonuses it goes by (ui/crab.ts). */
  look?: number;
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
  const crab: Crab = { id: (state.crabSerial ?? 0) + 1, x: at.x, y: at.y, hp: CRAB_HP, smashIn: nextSmash(state), missileIn: 2 + Math.floor(rand(state) * 3), breathIn: 1 + Math.floor(rand(state) * 3), laserIn: 1, look: Math.floor(rand(state) * 1000) };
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
function hurt(state: GameState, u: Unit, amount: number, cover = true): number {
  const stars = cover ? TERRAIN[terrainAt(state, u.x, u.y)].defense : 0;
  const damage = Math.min(u.hp, Math.max(1, amount - stars * 3));
  u.hp -= damage;
  if (inLine(u, state.scenario)) state.fielded[u.side as Side] = Math.max(0, state.fielded[u.side as Side] - damage);
  recordLoss(state, u.side, u.type, damage, u.hp <= 0);
  return damage;
}

export interface CrabTurn {
  /** Where it went, a step at a time (its top-left corner). */
  path: Point[];
  strikes: { unitId: string; name: string; damage: number; destroyed: boolean }[];
  /** Where its mouth missile landed (the middle of the 3x3 blast), and everyone it hit; null if it did not fire. */
  missile: { at: Point; hits: { unitId: string; name: string; damage: number; destroyed: boolean }[] } | null;
  /** Its fire breath: which way it breathed, the tiles it set burning and everyone caught in them; null if it did not. */
  breath: { dir: Point; tiles: Point[]; hits: { unitId: string; name: string; damage: number; destroyed: boolean }[] } | null;
  /** Its laser: where the beam ended and the tiles it raked, in order out from the crab, and everyone it hit; null if it did not fire. */
  laser: { end: Point; tiles: Point[]; hits: { unitId: string; name: string; damage: number; destroyed: boolean }[] } | null;
  /** Everyone its ground smash hit, after its pinches, or null if it did not smash this time. */
  smash: { unitId: string; name: string; damage: number; destroyed: boolean }[] | null;
}

/** 1 to 3 moves until the next smash. */
function nextSmash(state: GameState): number {
  return 1 + Math.floor(rand(state) * 3);
}

/** Whether a tile is within one of the crab, diagonals included: where its smash lands. */
export function inSmash(c: Crab, p: Point): boolean {
  return p.x >= c.x - 1 && p.x <= c.x + CRAB_SIZE && p.y >= c.y - 1 && p.y <= c.y + CRAB_SIZE && !covers(c, p.x, p.y);
}

/**
 * One crab's own move: it scuttles toward the nearest unit and strikes those next to it, the strongest first. Crabs
 * are all one faction: they go around each other and never strike each other.
 */
export function crabTurn(state: GameState, c: Crab): CrabTurn {
  const out: CrabTurn = { path: [], strikes: [], smash: null, missile: null, breath: null, laser: null };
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
  // and every 1 to 3 moves, on top of its pinches, it smashes the ground, hitting everyone around it
  c.smashIn = (c.smashIn ?? nextSmash(state)) - 1;
  const around = state.units.filter((u) => inSmash(c, u));
  if (c.smashIn <= 0 && around.length) {
    c.smashIn = nextSmash(state);
    out.smash = [];
    state.log.push('The crab smashes the ground!');
    for (const u of around) {
      const damage = hurt(state, u, CRAB_SMASH + Math.floor(rand(state) * CRAB_SMASH_LUCK));
      out.smash.push({ unitId: u.id, name: u.name, damage, destroyed: u.hp <= 0 });
      state.log.push(`  ${u.name}: -${damage}`);
    }
    state.units = state.units.filter((u) => u.hp > 0);
  } else if (c.smashIn <= 0) c.smashIn = 1; // nobody near: it saves the smash for when somebody is
  // and when it is ready, the missile from its mouth, at the 3x3 patch with the most units in it
  c.missileIn = (c.missileIn ?? 3) - 1;
  if (c.missileIn <= 0 && state.units.length) {
    let best: { at: Point; hit: Unit[] } | null = null;
    for (const u of state.units) {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const at = { x: u.x + dx, y: u.y + dy };
          if (!inBounds(state, at.x, at.y) || crabDistance(c, at) > CRAB_MISSILE_RANGE) continue;
          const hit = state.units.filter((o) => Math.abs(o.x - at.x) <= 1 && Math.abs(o.y - at.y) <= 1);
          if (!best || hit.length > best.hit.length) best = { at, hit };
        }
      }
    }
    if (best) {
      c.missileIn = 3 + Math.floor(rand(state) * 3);
      out.missile = { at: best.at, hits: [] };
      state.log.push('The crab fires a missile from its mouth!');
      for (const u of best.hit) {
        const damage = hurt(state, u, CRAB_MISSILE, false); // no cover saves anyone from this
        out.missile.hits.push({ unitId: u.id, name: u.name, damage, destroyed: u.hp <= 0 });
        state.log.push(`  ${u.name}: -${damage}`);
      }
      state.units = state.units.filter((u) => u.hp > 0);
    } else c.missileIn = 1; // nobody in range: ready as soon as somebody is
  } else if (c.missileIn <= 0) c.missileIn = 1;
  // and when it is ready, fire: out of its front, whichever way has the most units in it
  c.breathIn = (c.breathIn ?? 2) - 1;
  if (c.breathIn <= 0) {
    let best: { dir: Point; tiles: Point[]; hit: Unit[] } | null = null;
    for (const dir of [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }]) {
      const tiles = breathCone(state, c, dir);
      const hit = state.units.filter((u) => tiles.some((t) => t.x === u.x && t.y === u.y));
      if (hit.length && (!best || hit.length > best.hit.length)) best = { dir, tiles, hit };
    }
    if (best) {
      c.breathIn = 2 + Math.floor(rand(state) * 3);
      out.breath = { dir: best.dir, tiles: best.tiles, hits: [] };
      state.log.push('The crab breathes fire!');
      const fires = (state.fires ??= []);
      for (const t of best.tiles) {
        const lit = fires.find((f) => f.x === t.x && f.y === t.y);
        if (lit) lit.turns = FIRE_TURNS;
        else fires.push({ x: t.x, y: t.y, turns: FIRE_TURNS });
      }
      for (const u of best.hit) {
        const damage = hurt(state, u, FIRE_DAMAGE, false);
        u.burning = FIRE_TURNS;
        out.breath.hits.push({ unitId: u.id, name: u.name, damage, destroyed: u.hp <= 0 });
        state.log.push(`  ${u.name} catches fire: -${damage}`);
      }
      state.units = state.units.filter((u) => u.hp > 0);
    } else c.breathIn = 1; // nobody in front of it any way: ready as soon as somebody is
  }
  // and its eyes: a beam raked along whichever straight line crosses the most units
  c.laserIn = (c.laserIn ?? 1) - 1;
  if (c.laserIn <= 0) {
    let best: { tiles: Point[]; hit: Unit[] } | null = null;
    for (let i = 0; i < 64; i++) {
      const tiles = laserLine(state, c, (i / 64) * Math.PI * 2);
      const hit = tiles.map((t) => unitAt(state, t.x, t.y)).filter((u): u is Unit => !!u);
      if (hit.length && (!best || hit.length > best.hit.length)) best = { tiles, hit };
    }
    if (best) {
      c.laserIn = 1 + Math.floor(rand(state) * 2);
      out.laser = { end: best.tiles[best.tiles.length - 1], tiles: best.tiles, hits: [] };
      state.log.push("The crab's eyes fire lasers!");
      for (const u of best.hit) {
        const damage = hurt(state, u, LASER_DAMAGE, false);
        out.laser.hits.push({ unitId: u.id, name: u.name, damage, destroyed: u.hp <= 0 });
        state.log.push(`  ${u.name}: -${damage}`);
      }
      state.units = state.units.filter((u) => u.hp > 0);
    } else c.laserIn = 1;
  }
  return out;
}

/** The tiles a laser from the crab's eyes crosses going out at an angle, CRAB_LASER_RANGE tiles past its shell, in order. */
export function laserLine(state: GameState, c: Crab, angle: number): Point[] {
  const mid = crabMiddle(c);
  const out: Point[] = [];
  // a tile at a time along the longer axis, so a slanting beam is as many tiles long as a straight one
  const step = 1 / Math.max(Math.abs(Math.cos(angle)), Math.abs(Math.sin(angle)));
  for (let d = 0; out.length < CRAB_LASER_RANGE && d < CRAB_SIZE * 2 + CRAB_LASER_RANGE; d += step) {
    const p = { x: Math.round(mid.x + Math.cos(angle) * d), y: Math.round(mid.y + Math.sin(angle) * d) };
    if (covers(c, p.x, p.y)) continue;
    if (!inBounds(state, p.x, p.y)) break;
    if (!out.some((q) => q.x === p.x && q.y === p.y)) out.push(p);
  }
  return out;
}

/** Tiles that cannot burn: water. */
const FIREPROOF = new Set(['river', 'water', 'ford']);

/** The tiles a crab's breath fills going one way: a cone CRAB_BREATH_ANGLE wide out of that face, CRAB_BREATH_RANGE deep, on the map, off water and off other crabs. */
export function breathCone(state: GameState, c: Crab, dir: Point): Point[] {
  const out: Point[] = [];
  const slope = Math.tan((CRAB_BREATH_ANGLE / 2) * (Math.PI / 180));
  for (let d = 1; d <= CRAB_BREATH_RANGE; d++) {
    const wider = Math.round(d * slope); // on each side of the crab
    for (let s = -wider; s < CRAB_SIZE + wider; s++) {
      const p = dir.x
        ? { x: dir.x > 0 ? c.x + CRAB_SIZE - 1 + d : c.x - d, y: c.y + s }
        : { x: c.x + s, y: dir.y > 0 ? c.y + CRAB_SIZE - 1 + d : c.y - d };
      if (!inBounds(state, p.x, p.y) || FIREPROOF.has(terrainAt(state, p.x, p.y)) || crabOn(state, p.x, p.y)) continue;
      out.push(p);
    }
  }
  return out;
}

export interface Burn {
  unitId: string;
  name: string;
  at: Point;
  damage: number;
  destroyed: boolean;
}

/**
 * Fire, each time a unit moves or acts (`actorId`). If it ended up in flames it catches fire and takes
 * FIRE_DAMAGE at once; every other unit on fire takes FIRE_DAMAGE and burns down a tick, and so do the
 * flames on the ground. It goes on after the crabs are gone.
 */
export function fireTick(state: GameState, actorId: string): Burn[] {
  const fires = state.fires ?? [];
  const out: Burn[] = [];
  const burn = (u: Unit) => {
    const damage = hurt(state, u, FIRE_DAMAGE, false);
    out.push({ unitId: u.id, name: u.name, at: { x: u.x, y: u.y }, damage, destroyed: u.hp <= 0 });
    state.log.push(`${u.name} burns: -${damage}`);
  };
  for (const u of state.units) {
    const inFlames = fires.some((f) => f.x === u.x && f.y === u.y);
    if (u.id === actorId) {
      // walked into the flames: alight, and hurt now
      if (inFlames && !u.burning) burn(u);
      if (inFlames) u.burning = FIRE_TURNS;
      continue;
    }
    if (inFlames) u.burning = Math.max(u.burning ?? 0, 1); // standing in it keeps it burning
    if (!u.burning) continue;
    burn(u);
    u.burning--;
    if (inFlames && !u.burning) u.burning = 1;
    if (!u.burning) delete u.burning;
  }
  state.units = state.units.filter((u) => u.hp > 0);
  for (const f of fires) f.turns--;
  state.fires = fires.filter((f) => f.turns > 0);
  return out;
}
