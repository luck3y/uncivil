// How a battle is likely to end: the computer plays it on from here, both sides, over and over with other dice, and
// the share that a side wins is its chance. It tells far more than the board alone (eval.ts): see scripts/lookahead.ts.
// It takes seconds, so the game has it done in a worker (lookaheadWorker.ts).

import { performAction } from './actions';
import { nextAIAction } from './ai';
import { getDifficulty } from './difficulty';
import { endTurn } from './rules';
import type { GameState } from './types';

/** The battle without what a worker cannot be sent, the conversations and what sets them off, and playing on does not need. */
export function toPlayOn(state: GameState): GameState {
  const { scenario, ...rest } = state;
  const bare = { ...scenario, events: [], intro: [], outro: { union: [], confederate: [] } } as unknown as GameState['scenario'];
  return { ...rest, scenario: bare, log: [], difficulty: state.difficulty ?? getDifficulty() } as GameState;
}

/** Play one battle on to its end, a turn of one side at a time. The dice come from `seed`, never from the real battle's own. Returns the chance of a Union win: 1, 0, or 0.5 if it never ends. */
export function* playOn(state: GameState, seed: number): Generator<void, number> {
  const { scenario, ...rest } = state;
  const s = { ...structuredClone(rest), scenario, rngState: Math.imul((state.rngState ^ 0x9e3779b9) + seed * 0x6d2b79f5, 2654435761) >>> 0 } as GameState;
  for (let i = 0; i < 200 && !s.result; i++) {
    for (let k = 0; k < 400 && !s.result; k++) {
      const a = nextAIAction(s);
      if (!a || !performAction(s, a).ok) break;
    }
    if (!s.result) endTurn(s);
    yield;
  }
  return !s.result ? 0.5 : s.result.winner === 'union' ? 1 : 0;
}
