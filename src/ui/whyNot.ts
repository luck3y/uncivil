// Why a unit can't attack an enemy that the player pointed out, in a few words.

import { attackRange, canFireFrom, manhattan } from '../engine/rules';
import { isOut } from '../engine/ammo';
import type { GameState, Point, Unit } from '../engine/types';

/** For an enemy that `u` can't strike on this turn. `from`: where it is, or is about to go. Cover in the way has a word of its own (blocked.ts). */
export function whyNot(state: GameState, u: Unit, foe: Point, from: Point = u): string {
  const { min, max } = attackRange(state, u, from);
  if (max < min) return isOut(state, { ...u, x: from.x, y: from.y }) ? 'Out of ammunition' : 'This unit cannot attack';
  const away = manhattan(from, foe);
  if (away < min) return 'Too close to fire at';
  if (away <= max && !canFireFrom(u, from)) return 'Cannot fire after moving';
  return 'Out of reach this turn';
}
