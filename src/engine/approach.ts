// What the player is shown before giving an order: where a unit goes to strike an enemy that was clicked, so that choosing the enemy is
// enough and the tile follows, and which ground the enemy can strike.

import { powderLeft, usesPowder } from './blaze';
import { TERRAIN, trapped } from './data';
import { crabAlive } from './crab';
import { attackRange, canFireAt, canFireFrom, key, manhattan, reachableTiles, targetsFrom, terrainAt } from './rules';
import type { GameState, Point, Side, Unit } from './types';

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

/** How many units of `side` could strike each tile on their next turn, by `key`, as things stand: whoever moves in between can change it. A unit that is stunned by the mine does nothing, and guns fire from where they are. */
export function threats(state: GameState, side: Side): Map<string, number> {
  const count = new Map<string, number>();
  if (crabAlive(state)) return count;
  const { width, height } = state.scenario;
  for (const u of state.units) {
    if (u.side !== side || u.stunned || (usesPowder(state, u) && !powderLeft(state))) continue;
    const fresh = { ...u, moved: false };
    const struck = new Set<string>();
    for (const { x, y } of reachableTiles(state, fresh).values()) {
      const at = { x, y };
      if (!canFireFrom(fresh, at)) continue;
      const unit = { ...fresh, x, y, moved: x !== u.x || y !== u.y };
      const { min, max } = attackRange(state, unit, at);
      for (let ty = Math.max(0, y - max); ty <= Math.min(height - 1, y + max); ty++) {
        for (let tx = Math.max(0, x - max); tx <= Math.min(width - 1, x + max); tx++) {
          const d = manhattan(at, { x: tx, y: ty });
          if (d >= Math.max(1, min) && d <= max && !struck.has(key(tx, ty)) && canFireAt(state, unit, at, { x: tx, y: ty })) struck.add(key(tx, ty));
        }
      }
    }
    for (const k of struck) count.set(k, (count.get(k) ?? 0) + 1);
  }
  return count;
}
