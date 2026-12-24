// How a battle was decided, in a few words and then in full. No Phaser here, so that the tests can read it.

import type { GameResult } from '../engine/types';

/** What decided it: "objective captured", "army broken". */
export function decidedBy({ reason, detail }: Pick<GameResult, 'reason' | 'detail'>): string {
  if (reason === 'rout') return 'army broken';
  if (reason === 'annihilation') return 'army destroyed';
  if (reason === 'turnLimit') return 'time ran out';
  // an objective can also be to get away, to save the wagons or to sink a ship: the detail says which
  return / (has|have) fallen\.$/.test(detail) ? 'objective captured' : 'objective achieved';
}

/** "Union victory on turn 9: objective captured. Burnside's Bridge has fallen." */
export const howItEnded = (res: GameResult, turn: number, side: string): string => `${side} victory on turn ${turn}: ${decidedBy(res)}. ${res.detail}`;
