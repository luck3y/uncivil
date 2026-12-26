// The map of a battle brought closer with the mouse wheel.
import { describe, expect, it } from 'vitest';
import { CLOSEST, emptierSide, inSight, keepIn, sideBySide, middleOf, showing, turned, underneath, zoomedAt } from '../src/ui/mapView';
import { MAP_X, MAP_Y, TILE } from '../src/ui/theme';

const size = { width: 22, height: 15 };
const tile = (x: number, y: number) => ({ x: MAP_X + (x + 0.5) * TILE, y: MAP_Y + (y + 0.5) * TILE });
/** Whether the whole of a tile is in view. */
const seen = (t: { x: number; y: number }, at: { x: number; y: number }, z: number) =>
  Math.abs(tile(t.x, t.y).x - at.x) + TILE / 2 <= (size.width * TILE) / 2 / z + 0.01 && Math.abs(tile(t.x, t.y).y - at.y) + TILE / 2 <= (size.height * TILE) / 2 / z + 0.01;

describe('zooming with the wheel', () => {
  it('goes in and out a little at a time, and stops at both ends', () => {
    let z = 1;
    expect(turned(z, 100)).toBe(1);
    z = turned(z, -100);
    expect(z).toBeGreaterThan(1.1);
    expect(z).toBeLessThan(1.25);
    for (let i = 0; i < 20; i++) z = turned(z, -100);
    expect(z).toBe(CLOSEST);
    for (let i = 0; i < 20; i++) z = turned(z, 100);
    expect(z).toBe(1); // exactly, so that the map is as it always was
  });

  it('keeps what is under the mouse there', () => {
    const p = { x: 400, y: 300 };
    const was = underneath(p, middleOf(size), 1, size);
    const to = zoomedAt(p, middleOf(size), 1, 1.6, size);
    const now = underneath(p, to, 1.6, size);
    expect(now.x).toBeCloseTo(was.x);
    expect(now.y).toBeCloseTo(was.y);
  });

  it('is the whole map at the usual size, and never leaves the map when it is closer', () => {
    expect(keepIn({ x: 0, y: 0 }, 1, size)).toEqual(middleOf(size));
    for (const [far, corner] of [[-9999, { x: 0, y: 0 }], [9999, { x: 21, y: 14 }]] as const) expect(seen(corner, keepIn({ x: far, y: far }, 2, size), 2)).toBe(true);
  });

  it('brings tiles into view, and stays where it is if they are', () => {
    const at = keepIn(tile(5, 4), 2, size);
    expect(showing([{ x: 5, y: 4 }], at, 2, size)).toEqual(at);
    const to = showing([{ x: 18, y: 12 }, { x: 16, y: 11 }], at, 2, size);
    expect(seen({ x: 18, y: 12 }, to, 2) && seen({ x: 16, y: 11 }, to, 2)).toBe(true);
    // no room for both: the first
    expect(seen({ x: 21, y: 14 }, showing([{ x: 21, y: 14 }, { x: 0, y: 0 }], at, 2, size), 2)).toBe(true);
  });
});

describe('the side of the map for a box', () => {
  it('is the one with fewer units in it, and the right one if they are even', () => {
    expect(emptierSide([18, 19, 20, 3], 22)).toBe('left');
    expect(emptierSide([2, 3, 20], 22)).toBe('right');
    expect(emptierSide([2, 20], 22)).toBe('right');
    expect(emptierSide([], 22)).toBe('right');
  });

  it('takes no account of the middle column', () => {
    expect(emptierSide([10, 10, 20], 21)).toBe('left');
  });
});

describe('words over the map', () => {
  const seen = { left: 100, right: 500 };

  it('stand over their place where there is room, and move in from an edge', () => {
    expect(inSight(300, 80, seen)).toBe(300);
    expect(inSight(490, 80, seen)).toBe(456);
    expect(inSight(105, 80, seen)).toBe(144);
  });

  it('never cover each other on neighboring tiles, at the edge either', () => {
    for (const [a, b] of [[300, 344], [344, 300], [478, 434], [122, 166]]) {
      const [x, y] = sideBySide(a, b, 56, seen);
      expect(Math.abs(x - y)).toBeGreaterThanOrEqual(56);
      expect(Math.sign(x - y)).toBe(Math.sign(a - b));
      expect(Math.min(x, y) - 28).toBeGreaterThanOrEqual(seen.left);
      expect(Math.max(x, y) + 28).toBeLessThanOrEqual(seen.right);
    }
  });

  it('stand in the middle when they are wider than what is seen', () => {
    expect(inSight(490, 600, seen)).toBe(300);
  });
});
