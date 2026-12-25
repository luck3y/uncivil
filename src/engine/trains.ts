// Trains that are seen on a battle's railroad. They bring reinforcements or take the wounded away, but only to look at: the
// men appear by the ordinary rules, nobody is healed, and nobody can stop a train or be run over by one.

import type { GameState, Train } from './types';

/** The column a train's locomotive is in now, or null while it is off the map. It moves at the start of its side's turns. */
export function trainAt(state: GameState, train: Train): number | null {
  const begun = state.active === train.side || state.scenario.firstSide === train.side;
  const turn = begun ? state.turn : state.turn - 1;
  return train.stops.filter((s) => s.turn <= turn).at(-1)?.x ?? null;
}
