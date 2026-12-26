import { describe, expect, it } from 'vitest';
import { mapHeight } from '../src/ui/screenSize';

describe("the height of a campaign's map on a phone or tablet", () => {
  it('takes what the names of the battles leave over', () => {
    expect(mapHeight(780, 4, 1.1)).toBe(Math.round((780 - 176) / 1.1));
    expect(mapHeight(780, 7, 1.1)).toBeLessThan(mapHeight(780, 4, 1.1));
  });

  it('is never less than the map itself, nor so high that it shows too little from side to side', () => {
    expect(mapHeight(450, 4, 1.1)).toBe(384);
    expect(mapHeight(780, 20, 1.1)).toBe(384);
    expect(mapHeight(1400, 1, 1)).toBe(560);
  });
});
