// Where a unit goes to strike an enemy that the player has tapped: so that choosing the enemy is enough, and the tile follows.

import { TERRAIN, trapped } from './data';
import { manhattan, reachableTiles, targetsFrom, terrainAt } from './rules';
import type { GameState, Point, Unit } from './types';

/**
 * The best tile from which `unit` can strike each enemy this turn, by the enemy's id. It stays where it is if it can strike from there.
 * Otherwise the best cover comes first, then the greater distance, for one that shoots far, then the shorter march.
 */
export function strikes(state: GameState, unit: Unit): Map<string, Point> {
  const best = new Map<string, { at: Point; worth: number }>();
  for (const { x, y, cost } of reachableTiles(state, unit).values()) {
    const stays = x === unit.x && y === unit.y;
    const at = { x, y };
    const ground = terrainAt(state, x, y);
    const cover = TERRAIN[ground].defense - (trapped(ground) ? 4 : 0);
    for (const t of targetsFrom(state, { ...unit, x, y, moved: unit.moved || !stays }, at)) {
      const worth = (stays ? 1e6 : 0) + cover * 1e4 + manhattan(at, t) * 100 - cost;
      const known = best.get(t.id);
      if (!known || worth > known.worth) best.set(t.id, { at, worth });
    }
  }
  return new Map([...best].map(([id, b]) => [id, b.at]));
}
