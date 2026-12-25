// One entry point for applying a unit's full action (move + act), used by the
// player UI, the AI and the headless simulator alike, so scripted events fire
// the same way everywhere.

import { crabById, fireTick, strikeCrab, type Burn, type CrabHit } from './crab';
import { attack, capture, checkVictory, escape, fireEvents, getUnit, leavesMap, moveUnit, strikeMine, wait } from './rules';
import { scout } from './plans';
import type { ActionContext, AttackResult, GameState, MineHit, Point, ScenarioEvent, Work } from './types';
import { doWork, type WorkKind } from './works';

export interface UnitAction {
  unitId: string;
  to: Point;
  then: 'attack' | 'capture' | 'wait' | 'work';
  /** With 'wait': stay there on guard, on the turns after this one too. With 'attack': still on guard after it. */
  guard?: boolean;
  /** A unit's id, or crabTarget(id) for a giant crab. */
  targetId?: string;
  /** Capture, or sink the target, in one go, when replaying history. */
  outright?: boolean;
  /** Engineers' work (engine/works.ts), and the tile it is done on. */
  work?: WorkKind;
  at?: Point;
  /** When replaying history: whether a torpedo sinks the ship here. Left to chance otherwise. */
  torpedoed?: boolean;
}

export interface ActionOutcome {
  ok: boolean;
  attack?: AttackResult;
  /** A strike at the giant crab. */
  crab?: CrabHit;
  captured?: boolean;
  /** A torpedo that went off under the unit when it moved. */
  mine?: MineHit;
  /** A tile the engineers changed. */
  work?: Work;
  /** The unit left the map by the way off. */
  escaped?: boolean;
  /** Fire from a crab's breath, after the action (engine/crab.ts fireTick). */
  burns?: Burn[];
  events: ScenarioEvent[];
}

/** The target id that means giant crab number `id`. */
export const crabTarget = (id: number): string => `crab:${id}`;

/** The crab a target id names, or null if it names a unit. */
export const crabIdOf = (targetId: string | undefined): number | null => (targetId?.startsWith('crab:') ? Number(targetId.slice(5)) : null);

export function performAction(state: GameState, action: UnitAction): ActionOutcome {
  const unit = getUnit(state, action.unitId);
  if (!unit || unit.acted || unit.side !== state.active || state.result) return { ok: false, events: [] };

  const events: ScenarioEvent[] = [];
  delete unit.guard; // any order ends it
  delete unit.taking;
  const startedAt = { x: unit.x, y: unit.y };
  moveUnit(state, unit, action.to.x, action.to.y);
  scout(state); // from there it may see more of the enemy's plans
  if (startedAt.x !== unit.x || startedAt.y !== unit.y) {
    events.push(...fireEvents(state, 'afterAction', { kind: 'move', unit }));
  }

  let ctx: ActionContext = { kind: 'wait', unit };
  const outcome: ActionOutcome = { ok: true, events };

  const mine = action.torpedoed || startedAt.x !== unit.x || startedAt.y !== unit.y ? strikeMine(state, unit, action.torpedoed) : null;
  if (mine) {
    outcome.mine = mine;
    events.push(...fireEvents(state, 'afterAction', { kind: 'move', unit, mine }));
    if (mine.sunk || state.result) return outcome;
  }

  const crab = crabIdOf(action.targetId);
  if (action.then === 'attack' && crab !== null) {
    const c = crabById(state, crab);
    if (c) {
      outcome.crab = strikeCrab(state, unit, c);
      if (outcome.crab.killed) checkVictory(state); // the war takes up where it left off
    } else wait(state, unit);
  } else if (action.then === 'attack' && action.targetId) {
    const target = getUnit(state, action.targetId);
    if (target) {
      const res = attack(state, unit, target, action.outright);
      outcome.attack = res;
      ctx = { kind: 'attack', unit, target, attackResult: res };
    } else {
      wait(state, unit);
    }
  } else if (action.then === 'capture') {
    const res = capture(state, unit, action.outright);
    outcome.captured = res.done;
    if (!res.done && res.left && !state.scenario.tutorial) unit.taking = true; // in a lesson every step is the player's
    ctx = { kind: 'capture', unit };
  } else if (action.then === 'work' && action.work && action.at) {
    const done = doWork(state, unit, action.work, action.at);
    if (done) outcome.work = done;
    else wait(state, unit);
    if (done && action.work === 'mine') ctx = { kind: 'mine', unit };
  } else {
    wait(state, unit);
  }
  if (action.guard) unit.guard = true;

  if (!state.result) events.push(...fireEvents(state, 'afterAction', ctx));
  const still = getUnit(state, unit.id);
  if (still && !state.result && leavesMap(state, still)) {
    escape(state, still);
    outcome.escaped = true;
  }
  if (state.fires?.length || state.units.some((u) => u.burning)) {
    outcome.burns = fireTick(state, unit.id);
    if (outcome.burns.some((b) => b.destroyed) && !state.result) checkVictory(state);
  }
  return outcome;
}
