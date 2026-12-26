import { describe, expect, it } from 'vitest';
import { besideTile, bestCorner, hides } from '../src/ui/cardPlace';

describe('the card about a unit on a phone', () => {
  const corners = [{ x: 0, y: 400, w: 400, h: 200 }, { x: 0, y: 80, w: 400, h: 200 }, { x: 880, y: 80, w: 400, h: 200 }];

  it('is at the bottom left while it hides nothing there', () => {
    expect(bestCorner(corners, [{ x: 640, y: 300, worth: 100 }], 20, 0)).toBe(0);
  });

  it('goes to the top when the unit is at the bottom left, and to the right when both corners on the left are needed', () => {
    const unit = { x: 200, y: 500, worth: 100 };
    expect(bestCorner(corners, [unit], 20, 0)).toBe(1);
    expect(bestCorner(corners, [unit, { x: 200, y: 200, worth: 40 }], 20, 0)).toBe(2);
  });

  it('stays where it is unless that is much worse', () => {
    const tiles = [{ x: 200, y: 500, worth: 3 }, { x: 200, y: 200, worth: 4 }, { x: 1000, y: 200, worth: 5 }];
    expect(bestCorner(corners, tiles, 20, 1)).toBe(1);
    expect(bestCorner(corners, [], 20, 2)).toBe(2);
    expect(bestCorner(corners, [{ x: 1000, y: 200, worth: 1 }], 20, 2)).toBe(0);
  });

  it('counts what is just beside its edge as hidden', () => {
    expect(hides(corners[0], [{ x: 415, y: 500, worth: 7 }], 20)).toBe(7);
    expect(hides(corners[0], [{ x: 425, y: 500, worth: 7 }], 20)).toBe(0);
  });
});

describe('the menu of orders on a computer', () => {
  const map = { x: 0, y: 0, w: 960, h: 640 };
  const at = (x: number, y: number) => ({ x: x * 40, y: y * 40, w: 40, h: 40 });

  it('opens on the right of the unit, and on its left at the right edge', () => {
    expect(besideTile(at(10, 8), 180, 200, map, 30)[0]).toMatchObject({ x: 446, flipped: false });
    expect(besideTile(at(22, 8), 180, 200, map, 30)[0]).toMatchObject({ x: 694, flipped: true });
  });

  it('never lies on the unit or off the map, wherever the unit is', () => {
    for (let x = 0; x < 24; x++) for (let y = 0; y < 16; y++) for (const h of [80, 340]) for (const p of besideTile(at(x, y), 180, h, map, 30)) {
      const t = at(x, y);
      expect(p.x + p.w <= t.x || p.x >= t.x + t.w || p.y + p.h <= t.y || p.y >= t.y + t.h, `${x},${y}`).toBe(true);
      expect(p.x >= 0 && p.x + p.w <= map.w && p.y >= 0 && p.y + p.h <= map.h, `${x},${y}`).toBe(true);
    }
  });

  it('goes under the unit when what it can work on is on its left and there is no room on its right', () => {
    const spots = besideTile(at(20, 3), 180, 250, map, 30);
    const best = spots[bestCorner(spots, [{ x: 780, y: 140, worth: 25 }], 14)];
    expect(best.y).toBeGreaterThan(160);
  });
});
