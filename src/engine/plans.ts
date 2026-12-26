// Scouts' report (an advanced rule, off by default): what the computer's units mean to do on their next turn.
//
// At the start of the player's turn the computer settles its whole next turn in secret (settlePlans in ai.ts). The plans
// of units that the player's scouts can see are shown, and riding up to look shows more of them. A plan that has been
// shown is kept, unless the player has made it impossible: then the unit decides afresh, like all the others.

import { UNIT_STATS } from './data';
import { attackRange, getUnit, isBoat, manhattan, reachableTiles, spotter, targetsFrom, unitAt } from './rules';
import type { GameState, Point, Side, Unit, UnitPlan } from './types';
import { isHarsh } from './weather';

/** How far cavalry and everybody else can make out what an enemy is up to. A Signal Corps unit has SIGNAL_REACH. */
export const RIDERS_SEE = 5;
export const PICKETS_SEE = 2;

/** Whether `side` has somebody who can tell what is going on at this tile. */
export const scouted = (state: GameState, side: Side, at: Point): boolean =>
  !!spotter(state, side, at) || state.units.some((u) => u.side === side && manhattan(u, at) <= (UNIT_STATS[u.type] === UNIT_STATS.cavalry ? RIDERS_SEE : PICKETS_SEE) - (isHarsh(state) ? 1 : 0));

/** Note every plan that the other side's scouts can see now. Once seen, a plan stays seen. */
export function scout(state: GameState): void {
  const plans = state.plans;
  if (!plans || plans.side === state.active) return;
  for (const p of plans.list) {
    const u = p.seen ? undefined : getUnit(state, p.unitId);
    if (u && scouted(state, state.active, u)) p.seen = true;
  }
}

/** What this unit has been seen to be planning, if anything. */
export const planOf = (state: GameState, u: Unit): UnitPlan | undefined =>
  state.plans?.side === u.side ? state.plans.list.find((p) => p.seen && p.unitId === u.id) : undefined;

/** Whether the unit could still do what it planned, as things stand. */
export function planHolds(state: GameState, plan: UnitPlan): boolean {
  const u = getUnit(state, plan.unitId);
  if (!u || u.stunned) return false;
  if (plan.kind !== 'attack') {
    const there = unitAt(state, plan.to.x, plan.to.y);
    return (!there || there.side === u.side) && fullyReachable(state, u, plan.to);
  }
  const target = getUnit(state, plan.targetId!);
  if (!target) return false;
  // too far off to be worth looking at every tile
  if (manhattan(u, target) > UNIT_STATS[u.type].move + 1 + attackRange(state, u, u).max + 1) return false;
  for (const n of reachableTiles(state, u).values()) {
    const tile = { x: n.x, y: n.y };
    const moved = tile.x !== u.x || tile.y !== u.y;
    if (targetsFrom(state, { ...u, ...tile, moved, acted: false }, tile).some((t) => t.id === target.id)) return true;
  }
  return false;
}

/** A tile a friend is standing on counts: the friend may well have moved off by then. */
function fullyReachable(state: GameState, u: Unit, to: Point): boolean {
  const without = { ...state, units: state.units.filter((v) => v.id === u.id || v.x !== to.x || v.y !== to.y) };
  return reachableTiles(without, u).has(`${to.x},${to.y}`);
}

/** Units whose plans are worth telling: those that fight, on land or water, but not the engineers and signalmen. */
export const tellsPlans = (u: Unit): boolean => u.type !== 'engineer' && u.type !== 'signal' && u.type !== 'ambulance' && u.type !== 'ordnance' && (isBoat(u) || UNIT_STATS[u.type].maxRange > 0);
