// A fort under bombardment: hot shot that sets its barracks on fire, men who put the fires out, and powder that
// runs low (Scenario.barracks and Scenario.powder). Fort Sumter is the first battle to use them.

import { rand } from './rules';
import { isDamp } from './weather';
import { inHistory } from './wildfire';
import type { GameState, Point, Unit } from './types';

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;
const steps = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);

/** Too wet for the barracks to catch fire, or for a fire there to spread. */
const soaked = (state: GameState): boolean => isDamp(state) && !state.scenario.oldBlaze;

/** The barracks tiles that are on fire. */
export const blazing = (state: GameState): Point[] => state.blaze ?? [];

/** The barracks tile nearest to `at` that is not yet burning, set alight. */
function light(state: GameState, at: Point): Point | null {
  const left = (state.scenario.barracks?.tiles ?? []).filter((t) => !blazing(state).some((b) => same(b, t)));
  if (!left.length) return null;
  const t = left.reduce((a, b) => (steps(b, at) < steps(a, at) ? b : a));
  (state.blaze ??= []).push({ ...t });
  return t;
}

/** The chance that a hit by this unit on someone in the fort starts a fire. A battery that is shot up starts fewer. */
export function fireChance(state: GameState, u: Unit): number {
  const b = state.scenario.barracks;
  return b && !inHistory(state) && !soaked(state) ? ((b.hotShot[u.id] ?? 0) * Math.min(1, state.turn / b.heat) * u.hp) / 100 : 0;
}

/** After `u` has fired on a unit that stood at `at`: the tile its shot set on fire, if it did. */
export function hotShot(state: GameState, u: Unit, at: Point): Point | null {
  const b = state.scenario.barracks;
  if (!b || state.result || u.side === b.side || steps(at, b.tiles[0]) > 6) return null;
  const inside = b.tiles.some((t) => Math.max(Math.abs(t.x - at.x), Math.abs(t.y - at.y)) <= 1);
  const chance = fireChance(state, u);
  if (!inside || !chance || rand(state) >= chance) return null;
  const lit = light(state, at);
  if (lit) state.log.push(`${u.name} sets the barracks on fire!`);
  return lit;
}

/** A big fire grows by a tile. */
function spread(state: GameState): void {
  const b = state.scenario.barracks;
  if (b && blazing(state).length >= b.spreads && !inHistory(state) && !soaked(state) && light(state, blazing(state)[0])) state.log.push('The fire is spreading.');
}

/** As the fort's own turn ends, when its men have had their chance to put fires out: what still burns can spread. */
export function blazeSpreads(state: GameState): void {
  if (state.active === state.scenario.barracks?.side && !state.scenario.oldBlaze) spread(state);
}

/** As the fort's own turn begins: rain puts everything out. */
export function blazeTurn(state: GameState): void {
  const b = state.scenario.barracks;
  if (!b || state.active !== b.side) return;
  if (b.rain === state.turn && blazing(state).length) {
    state.blaze = [];
    state.log.push('A shower of rain puts out the fires.');
  } else if (state.scenario.oldBlaze) spread(state);
}

/** The burning tiles a unit could put out from `from`: any of the fort's men on foot, on the tile or next to it. */
export function fireNear(state: GameState, u: Unit, from: Point): Point[] {
  if (u.acted || state.scenario.barracks?.side !== u.side || (u.type !== 'infantry' && u.type !== 'engineer')) return [];
  return blazing(state).filter((t) => steps(t, from) <= 1);
}

/** Cartridges the fort's guns have left, or null where powder is no worry. A unit it applies to uses one a shot. */
export const powderLeft = (state: GameState): number | null => (state.scenario.powder ? Math.max(0, state.scenario.powder.shots - (state.shotsFired ?? 0)) : null);
export const usesPowder = (state: GameState, u: Unit): boolean => state.scenario.powder?.side === u.side && u.type === 'artillery';
