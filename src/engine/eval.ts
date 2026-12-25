// The eval bar: how the battle stands, like a chess engine's evaluation. A score from -1 (the Confederates are
// sure to win) to +1 (the Union is), built from what decides a battle in rules.ts: the strength on each side,
// an army close to breaking, enemies pressing the objectives, and how much of the day is gone for whoever wins
// at nightfall. The weights were fitted to computer-vs-computer battles by scripts/evalfit.ts.

import { UNIT_STATS } from './data';
import { armyLeft, awayCount, hasFallen, contestHolder, dueTurn, fights, inLine, manhattan, pendingReinforcements, scattered, strength } from './rules';
import type { GameState, Side } from './types';

const sign = (s: Side): number => (s === 'union' ? 1 : -1);

/** Men still to come for a side: reinforcements not yet on the map. */
function coming(state: GameState, side: Side): number {
  if (!pendingReinforcements(state, side)) return 0;
  const sideStartedThisTurn = side === state.scenario.firstSide || state.active === side;
  return state.scenario.reinforcements
    .filter((r) => r.side === side && (dueTurn(state, r) > state.turn || (dueTurn(state, r) === state.turn && !sideStartedThisTurn)))
    .flatMap((r) => r.units)
    .filter((u) => inLine(u, state.scenario))
    .reduce((n, u) => n + (u.hp ?? 100), 0);
}

/** How far a side is from breaking: 1 at full strength, 0 at its rout threshold. Men still to come count. */
function margin(state: GameState, side: Side): number {
  const extra = coming(state, side);
  const army = armyLeft(state, side);
  const fielded = army.of + extra;
  if (fielded <= 0) return 0;
  const thr = state.scenario.annihilation ? 0 : state.scenario.routThreshold[side];
  const left = (army.left + extra) / fielded;
  return Math.max(0, Math.min(1, (left - thr) / (1 - thr)));
}

/**
 * How close each objective is to falling, 0-1: how much of it is already taken, and how far the enemy
 * outnumbers its defenders within 3 tiles of it. Positive when the Union is pressing a Confederate objective.
 */
function objectiveThreat(state: GameState): number {
  let union = 0;
  let confederate = 0;
  for (const o of state.objectives) {
    if (o.owner === o.capturedBy) {
      // it has fallen, and there is one turn to win it back
      if (hasFallen(state, o)) {
        if (o.capturedBy === 'union') union = 1;
        else confederate = 1;
      }
      continue;
    }
    const taken = 1 - o.capturePoints / 20;
    const near = (s: Side, takers: boolean) =>
      state.units.filter((u) => u.side === s && fights(u) && (!takers || UNIT_STATS[u.type].canCapture) && manhattan(u, o) <= 3).reduce((n, u) => n + u.hp, 0);
    const attackers = near(o.capturedBy, true);
    const guards = near(o.owner, false);
    const pressure = attackers > guards ? (attackers - guards) / (attackers + guards) : 0;
    const threat = Math.min(1, taken + pressure);
    if (o.capturedBy === 'union') union = Math.max(union, threat);
    else confederate = Math.max(confederate, threat);
  }
  return union - confederate;
}

/** Who wins if night falls now, +1 or -1, and how much of the day is gone, 0-1. */
function nightfall(state: GameState): number {
  const sc = state.scenario;
  const holder = sc.contest ? contestHolder(state) ?? sc.turnLimitWinner : sc.turnLimitWinner;
  return sign(holder) * Math.min(1, state.turn / sc.turnLimit);
}

/** Progress toward the battle's special ending: getting units off the map, or scattering the civilians. */
function special(state: GameState): number {
  const sc = state.scenario;
  let v = 0;
  if (sc.exit) v += sign(sc.exit.side) * Math.min(1, awayCount(state) / sc.exit.need);
  if (sc.protect) v -= sign(sc.protect.side) * Math.min(1, scattered(state, sc.protect.side) / sc.protect.lose);
  if (sc.barracks && !sc.annihilation) v -= (sign(sc.barracks.side) * (state.blaze?.length ?? 0)) / sc.barracks.lose;
  if (sc.flagship && !sc.annihilation) {
    const { side, unit } = sc.flagship;
    const full = sc.units.find((u) => u.id === unit)?.hp ?? 100;
    v -= sign(side) * (1 - Math.min(1, (state.units.find((u) => u.id === unit)?.hp ?? 0) / full));
  }
  return v;
}

/** The measures the score is made of, each positive when it favours the Union. */
export function evalFeatures(state: GameState): number[] {
  const u = strength(state, 'union') + coming(state, 'union');
  const c = strength(state, 'confederate') + coming(state, 'confederate');
  const annihilation = !!state.scenario.annihilation;
  return [
    u + c > 0 ? (u - c) / (u + c) : 0,
    annihilation ? 0 : objectiveThreat(state),
    annihilation ? 0 : nightfall(state),
    special(state),
    danger(margin(state, 'confederate')) - danger(margin(state, 'union')),
  ];
}

/** 1 for an army at the point of breaking, falling to 0 once it is a quarter of the way clear of it. */
const danger = (m: number): number => Math.max(0, 1 - m / 0.25);

/**
 * One per measure in evalFeatures, fitted by scripts/evalfit.ts. Only random battles have a special ending, which
 * the fit never sees, so its weight is set by hand.
 */
export const EVAL_WEIGHTS = [2.4, 1.3, 1, 2, 1.9];

/** How the battle stands, from -1 (Confederate win) to +1 (Union win). A finished battle is ±1. */
export function evaluate(state: GameState): number {
  if (state.result) return sign(state.result.winner);
  const f = evalFeatures(state);
  const z = f.reduce((n, v, i) => n + v * EVAL_WEIGHTS[i], 0);
  return Math.tanh(z / 2); // = 2p - 1, for p the chance of a Union win from a logistic fit of z
}
