import { describe, expect, it } from 'vitest';
import { bestCorner, hides } from '../src/ui/cardPlace';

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
