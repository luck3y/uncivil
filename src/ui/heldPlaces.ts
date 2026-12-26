// The places on the map that get a flagpole: the objectives, and the one that a battle is fought over until dark.

import { contestHolder } from '../engine/rules';
import type { GameState, Side } from '../engine/types';

/** `owner` is null while nobody holds it. `height` is how high the flag belongs, from 0 at the foot of the pole to 1 at the top. */
export interface HeldPlace { id: string; x: number; y: number; owner: Side | null; height: number }

export function heldPlaces(state: GameState): HeldPlace[] {
  const out: HeldPlace[] = state.objectives.map((o) => ({ id: o.id, x: o.x, y: o.y, owner: o.owner, height: o.owner === o.capturedBy ? 1 : o.capturePoints / 20 }));
  const { contest, annihilation } = state.scenario;
  if (contest && !annihilation) out.push({ id: 'contest', x: contest.x, y: contest.y, owner: contestHolder(state), height: 1 });
  return out;
}
