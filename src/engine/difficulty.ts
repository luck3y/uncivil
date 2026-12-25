// How hard the computer plays. Normal is the game as it always was; the others change how hard the
// two sides' units hit. On Normal and Hard it also plans its attacks together and looks a turn ahead (isSharp in targets.ts). Only a battle against a human uses it: when the
// computer plays both sides, or two people play, nothing changes.

import type { GameState, Side } from './types';

export type Difficulty = 'easy' | 'normal' | 'hard';

export const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];

/** Easy while the game is still being balanced; the battles themselves are balanced for Normal. */
export const USUAL_DIFFICULTY: Difficulty = 'easy';
let difficulty: Difficulty = USUAL_DIFFICULTY;

export const getDifficulty = (): Difficulty => difficulty;

export function setDifficulty(d: Difficulty) {
  difficulty = d;
}

/**
 * How much harder the computer's units hit, and how much less the player's hit them. Small edges add up over a
 * battle: on Hard a side played as well as the computer plays wins about 30% of the time (it won 1% when Hard
 * was 1.2 and 0.9), and on Easy about 80%, over every battle from both sides (it won 99% when Easy was 0.8 and 1.1).
 * Easy once made the computer pick weaker moves too, by guesswork, but that made it play better in some battles.
 */
export const HITS: Record<Difficulty, { dealt: number; taken: number }> = {
  easy: { dealt: 0.95, taken: 1.02 },
  normal: { dealt: 1, taken: 1 },
  hard: { dealt: 1.03, taken: 1 },
};

const isComputer = (state: GameState, side: Side) => state.computer === side;

/** What a hit from `attacker` on `defender` is multiplied by at this difficulty. */
export function difficultyFactor(state: GameState, attacker: Side, defender: Side): number {
  const h = HITS[state.difficulty ?? difficulty];
  if (isComputer(state, attacker)) return h.dealt;
  if (isComputer(state, defender)) return h.taken;
  return 1;
}

/** A word for the Options panel. */
export const difficultyName = (d: Difficulty): string => d[0].toUpperCase() + d.slice(1);
