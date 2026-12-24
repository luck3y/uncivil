// A small battle made for a test: the map as rows of letters (MAP_LEGEND in src/engine/data.ts) and the units on it.

import { createGame, getUnit } from '../src/engine/rules';
import type { GameState, Scenario, Side, Unit, UnitSpec, UnitType } from '../src/engine/types';

export const u = (id: string, side: Side, x: number, y: number, type: UnitType = 'infantry', hp = 100): UnitSpec => ({ id, side, type, x, y, hp, name: id, leader: '' });

export function field(map: string[], units: UnitSpec[], more: Partial<Scenario> = {}): GameState {
  return createGame(
    {
      id: 'test', title: 'Test', date: '', blurb: '', width: map[0].length, height: map.length, map, labels: [], units, reinforcements: [], objectives: [], firstSide: 'union', turnLimit: 10, turnLimitWinner: 'confederate',
      routThreshold: { union: 0, confederate: 0 }, characters: [], events: [], briefing: { union: [], confederate: [] }, outro: { union: [], confederate: [] }, ...more,
    },
    1,
  );
}

export const the = (state: GameState, id: string): Unit => {
  const unit = getUnit(state, id);
  if (!unit) throw new Error(`${id} is gone`);
  return unit;
};
