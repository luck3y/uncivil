// What the other side's turn cost an army: marked on the map when the player's own turn begins.
import type { GameState, Point, Side, Unit } from './types';

export interface Hurt extends Point {
  /** Health lost, in percent, or null for a unit that is gone. */
  lost: number | null;
}

export type Muster = Pick<Unit, 'id' | 'x' | 'y' | 'hp'>[];

export const muster = (state: GameState, side: Side): Muster => state.units.filter((u) => u.side === side).map(({ id, x, y, hp }) => ({ id, x, y, hp }));

/** Those of `before` who have lost health since, where they now stand, and those who are gone, where they stood. Whoever left the map by the way off is safe. */
export function toll(before: Muster, state: GameState): Hurt[] {
  const now = new Map(state.units.map((u) => [u.id, u]));
  return before.flatMap((was): Hurt[] => {
    const u = now.get(was.id);
    if (!u) return state.escaped.includes(was.id) ? [] : [{ x: was.x, y: was.y, lost: null }];
    return u.hp < was.hp ? [{ x: u.x, y: u.y, lost: Math.round(was.hp - u.hp) }] : [];
  });
}
