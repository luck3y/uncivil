import { expect, test } from 'vitest';
import { createGame } from '../src/engine/rules';
import { CHANTILLY } from '../src/scenario/chantilly';
import { acrossMap, armyTiles, inStrip, leastMove, mostOf, uncovering, wholeMap } from '../src/ui/turnView';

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

// a screen of 1000 by 600, with the orders in its bottom right corner
const beside = { left: 0, right: 600, top: 0, foot: 600 };
const over = { left: 0, right: 1000, top: 0, foot: 400 };
const look = (box: { x: number; y: number; w: number; h: number }) => leastMove(box, [beside, over], { x: 500, y: 300 }, { x: 500, y: 300 }, 1);

test('the map stays where it is for what is in view already, beside the orders or above them', () => {
  expect(look({ x: 100, y: 450, w: 100, h: 100 })).toEqual({ x: 500, y: 300 });
  expect(look({ x: 800, y: 100, w: 100, h: 100 })).toEqual({ x: 500, y: 300 });
});

test('it moves the shorter way out from under the orders', () => {
  expect(look({ x: 850, y: 350, w: 100, h: 100 })).toEqual({ x: 500, y: 350 }); // up
  expect(look({ x: 550, y: 480, w: 100, h: 100 })).toEqual({ x: 550, y: 300 }); // to the left
});

test('what does not fit above the orders goes beside them, and what fits nowhere is shown from its middle', () => {
  expect(look({ x: 850, y: 50, w: 100, h: 500 })).toEqual({ x: 850, y: 300 });
  expect(look({ x: 0, y: 0, w: 2000, h: 900 })).toEqual({ x: 1200, y: 450 });
});

test('an objective comes out from under the buttons unless a unit would go out of view for it', () => {
  // ten tiles are in view along a line, the last three of them under the buttons
  const seen = (t: { x: number }, at: { x: number }) => t.x >= at.x && t.x < at.x + 7;
  const movesFor = (t: { x: number }) => [{ x: t.x - 6, y: 0 }];
  const from = { x: 0, y: 0 };
  const goal = { x: 8, y: 0 };
  expect(uncovering([goal], [{ x: 3, y: 0 }], from, movesFor, seen)).toEqual({ x: 2, y: 0 });
  expect(uncovering([goal], [{ x: 1, y: 0 }], from, movesFor, seen)).toBeNull();
  expect(uncovering([goal], [{ x: -4, y: 0 }], from, movesFor, seen)).toEqual({ x: 2, y: 0 }); // that one was out of view already
  expect(uncovering([], [], from, movesFor, seen)).toBeNull();
  // where the shortest way would lose a unit, the next is taken
  const tall = (t: { x: number; y: number }, at: { x: number; y: number }) => seen(t, at) || at.y > 0;
  expect(uncovering([goal], [{ x: 1, y: 0 }], from, (t) => [{ x: 0, y: 5 }, ...movesFor(t)], tall)).toEqual({ x: 0, y: 5 });
});

test('a map narrower than the screen stands to the left of the buttons, as far as it can', () => {
  // on a screen of 1000, with 400 of it for the buttons: where the left edge of a map of 1000 is seen
  const edge = (zoom: number) => {
    const { from, to } = acrossMap(0, 1000, zoom, 1000, 400, 0);
    expect(to).toBeCloseTo(from);
    return 500 - from * zoom;
  };
  expect(edge(0.2)).toBeCloseTo(400); // there is room for it in the middle
  expect(edge(0.5)).toBeCloseTo(100); // up to the buttons
  expect(edge(0.6)).toBeCloseTo(0);
  expect(edge(0.8)).toBeCloseTo(0); // no part of it is off the screen
  expect(edge(1)).toBeCloseTo(0); // and nothing jumps as it fills the screen
});

test('a map wider than the screen goes from edge to edge, and further left when its right side is covered', () => {
  expect(acrossMap(0, 1000, 2, 1000, 400, 0)).toEqual({ from: 250, to: 750 });
  expect(acrossMap(0, 1000, 2, 1000, 400, 100)).toEqual({ from: 250, to: 850 });
  expect(acrossMap(0, 1000, 0.8, 1000, 400, 500).to).toBeCloseTo(875); // its right edge up to what covers it
});

test('the whole map is above or beside the buttons, unless it would be too small there', () => {
  const buttons = { w: 500, h: 100 };
  // a tablet: above them
  expect(wholeMap({ w: 1000, h: 700 }, { w: 1200, h: 800 }, buttons, 0.8)).toEqual({ zoom: 1, clear: true, above: true });
  // a long phone: beside them
  expect(wholeMap({ w: 1000, h: 700 }, { w: 1300, h: 550 }, buttons, 0.7)).toEqual({ zoom: 550 / 700, clear: true, above: false });
  // a short one: under them, but as large as the screen allows
  expect(wholeMap({ w: 1000, h: 700 }, { w: 1000, h: 560 }, buttons, 0.7)).toEqual({ zoom: 0.8, clear: false, above: false });
  // room to spare for a small map
  expect(wholeMap({ w: 400, h: 300 }, { w: 800, h: 1000 }, buttons, 0.8)).toEqual({ zoom: 2, clear: true, above: true });
});

test('the orders under the map are in one row, or in even rows where there are too many for one', () => {
  expect(inStrip(3, 1250, 12, 190, 232)).toEqual({ perRow: 3, w: 232 }); // no wider than they need to be
  expect(inStrip(6, 1250, 12, 190, 232)).toEqual({ perRow: 6, w: 198 });
  expect(inStrip(8, 1250, 12, 190, 232)).toEqual({ perRow: 4, w: 232 }); // four and four, not six and two
  const { perRow, w } = inStrip(7, 1250, 12, 190, 232);
  expect(perRow * w + (perRow - 1) * 12).toBeLessThanOrEqual(1250);
});
