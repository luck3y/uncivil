import { describe, expect, it } from 'vitest';
import { enlargement, largest, mapHeight } from '../src/ui/screenSize';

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

describe('the layout that can be drawn largest', () => {
  const beside = { w: 1194, h: 624, way: 'beside' };
  const under = { w: 970, h: 712, way: 'under' };

  it('has the buttons beside a newspaper on a phone, and under it on a tablet', () => {
    expect(largest({ w: 1342, h: 620 }, [beside, under]).way).toBe('beside');
    expect(largest({ w: 1280, h: 960 }, [beside, under]).way).toBe('under');
    expect(largest({ w: 1280, h: 889 }, [beside, under]).way).toBe('under');
  });

  it('never enlarges more than 1.7 times', () => {
    expect(enlargement({ w: 1280, h: 960 }, { w: 200, h: 100 })).toBe(1.7);
  });
});
