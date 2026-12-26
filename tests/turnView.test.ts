import { expect, test } from 'vitest';
import { createGame } from '../src/engine/rules';
import { CHANTILLY } from '../src/scenario/chantilly';
import { armyTiles, mostOf } from '../src/ui/turnView';

test('a unit with an enemy beside it draws the view more than two that stand idle', () => {
  const s = createGame(CHANTILLY, 1);
  const [a, b, c] = s.units.filter((u) => u.side === 'union');
  const foe = s.units.find((u) => u.side === 'confederate')!;
  s.units = [Object.assign(a, { x: 2, y: 1 }), Object.assign(b, { x: 2, y: 12 }), Object.assign(c, { x: 3, y: 12 }), Object.assign(foe, { x: 2, y: 3 })];
  s.active = 'union';
  expect(mostOf(armyTiles(s), 5, 5)).toEqual([{ x: 2, y: 12 }, { x: 3, y: 12 }]);
  foe.y = 2;
  expect(new Set(mostOf(armyTiles(s), 5, 5).map((t) => t.y))).toEqual(new Set([1]));
});

test('all are in view where they fit, and none is no trouble', () => {
  const tiles = [{ x: 0, y: 0 }, { x: 4, y: 4 }];
  expect(mostOf(tiles, 5, 5)).toEqual(tiles);
  expect(mostOf(tiles, 4, 4)).toHaveLength(1);
  expect(mostOf([], 5, 5)).toEqual([]);
});
