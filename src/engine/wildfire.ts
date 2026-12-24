// Ground that burns: an attack can set the woods, the houses or the spiked logs that its target stands in on fire
// (TerrainInfo.burns), artillery far more often than muskets. The fire goes on for BURN_ROUNDS rounds, nobody can go in, and it hurts those who stay.
// Then the cover is gone for good. Woods burn only where they are dry (Scenario.dryWoods), and nothing
// catches fire in the rain (Scenario.storm).

import { recordLoss } from './casualties';
import { isOut } from './ammo';
import { TERRAIN } from './data';
import { ARTILLERY, isStorm, neighbors, rand, terrainAt } from './rules';
import type { AblazeTile, GameState, Point, Unit, UnitType } from './types';
import { setTerrain, underLogs } from './works';

/** The chance that an attack by each kind of unit starts a fire: shells, ships' guns, muskets, and the carbines of men on horses. */
const [SHELL, SHIP, MUSKET, CARBINE] = [0.35, 0.1, 0.05, 0.03];
export const FIRE_CHANCE: Partial<Record<UnitType, number>> = {
  artillery: SHELL, horse: SHELL, mortar: SHELL, ironclad: SHIP, gunboat: SHIP, infantry: MUSKET, sharpshooter: MUSKET, engineer: MUSKET, dismounted: MUSKET, cavalry: CARBINE,
};
export const BURN_ROUNDS = 3;
/** The chance, each round, that a fire spreads to a tile next to it that can burn: usually, and where the woods are dry. */
export const SPREAD_CHANCE = 0.25;
export const DRY_SPREAD_CHANCE = 0.4;
/** Health lost by a unit that ends its side's turn in a fire. */
export const BURN_HURT = 10;

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

/** The fire on this tile, if there is one. */
export const ablazeAt = (state: GameState, at: Point): AblazeTile | undefined => state.ablaze?.find((f) => same(f, at));

/** Whether this tile could catch fire. An objective never does, nor anything in a lesson, which has to go as planned. */
export function canBurn(state: GameState, at: Point): boolean {
  const t = terrainAt(state, at.x, at.y);
  if (!TERRAIN[t].burns || state.scenario.tutorial || state.scenario.fireRules === 0 || ablazeAt(state, at)) return false;
  if (isStorm(state) && state.scenario.fireRules === undefined) return false;
  return (t !== 'woods' || !!state.scenario.dryWoods) && !state.objectives.some((o) => same(o, at));
}

/** The chance, 0-1, that an attack by `u` on a unit at `at` sets the ground there on fire. */
export function chanceOfFire(state: GameState, u: Unit, at: Point): number {
  if (!canBurn(state, at) || isOut(state, u)) return 0; // a bayonet makes no sparks
  if (state.scenario.fireRules === 1 && !ARTILLERY.includes(u.type)) return 0;
  return FIRE_CHANCE[u.type] ?? 0;
}

/** After `u` has fired on a unit at `at`: whether its shot set the ground there on fire. */
export function catchFire(state: GameState, u: Unit, at: Point): Point | null {
  const chance = chanceOfFire(state, u, at);
  if (!chance || rand(state) >= chance) return null;
  (state.ablaze ??= []).push({ x: at.x, y: at.y, turns: BURN_ROUNDS, side: u.side });
  const t = terrainAt(state, at.x, at.y);
  state.log.push(`${u.name} sets the ${TERRAIN[t].label.toLowerCase()} on fire!`);
  return { x: at.x, y: at.y };
}

export interface Scorched {
  unitId: string;
  name: string;
  at: Point;
  damage: number;
  destroyed: boolean;
}

/** As the active side's turn ends: the fire hurts those of its units that stayed in it. */
export function scorch(state: GameState): Scorched[] {
  const out: Scorched[] = [];
  if (!state.ablaze?.length) return out;
  for (const u of state.units) {
    if (u.side !== state.active || !ablazeAt(state, u)) continue;
    const damage = Math.min(u.hp, BURN_HURT);
    u.hp -= damage;
    recordLoss(state, u.side, u.type, damage, u.hp <= 0);
    state.log.push(`${u.name} is caught in the fire: -${damage}`);
    out.push({ unitId: u.id, name: u.name, at: { x: u.x, y: u.y }, damage, destroyed: u.hp <= 0 });
  }
  state.units = state.units.filter((u) => u.hp > 0);
  return out;
}

/**
 * As a side's turn begins: the fires that it started may spread, and burn down, and the last of each takes the cover with
 * it. Returns the tiles that caught fire.
 */
export function burnDown(state: GameState): Point[] {
  if (!state.ablaze?.length) return [];
  const caught: AblazeTile[] = [];
  const chance = state.scenario.dryWoods && state.scenario.fireRules !== 1 ? DRY_SPREAD_CHANCE : SPREAD_CHANCE;
  for (const f of state.ablaze) {
    if (f.side !== state.active) continue;
    for (const p of neighbors(state, f.x, f.y)) {
      if (canBurn(state, p) && !caught.some((c) => same(c, p)) && rand(state) < chance) caught.push({ ...p, turns: BURN_ROUNDS, side: f.side });
    }
  }
  if (caught.length) state.log.push('The fire is spreading!');
  for (const f of state.ablaze) {
    if (f.side !== state.active || --f.turns > 0) continue;
    const was = terrainAt(state, f.x, f.y);
    const terrain = was === 'spikes' ? underLogs(state, f) : TERRAIN[was].burns!;
    setTerrain(state, f, terrain);
    (state.works ??= []).push({ x: f.x, y: f.y, terrain, was });
  }
  state.ablaze = [...state.ablaze.filter((f) => f.turns > 0), ...caught]; // the new ones burn for all their rounds
  return caught.map(({ x, y }) => ({ x, y }));
}
