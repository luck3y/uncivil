// Where a speaker's portrait stands on the map (src/ui/bubble.ts).
import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/rules';
import { BATTLES } from '../src/scenario/index';
import { behindLines, headPlace, whereabouts, type Box } from '../src/ui/bubble';

// a map of 22 by 15 tiles of 44, with the box along its top or its bottom
const TILE = 44;
const MAP: Box = { left: 0, right: 968, top: 0, bottom: 660 };
const TOP: Box = { left: 12, right: 956, top: 12, bottom: 210 };
const BOTTOM: Box = { left: 12, right: 956, top: 450, bottom: 650 };
const SIZE = { w: 98, h: 110 };
const place = (x: number, y: number, box: Box, busy = [] as { x: number; y: number }[]) => headPlace({ x, y }, MAP, box, SIZE, TILE, busy);

describe("a speaker's portrait", () => {
  it('stands at the edge of the map that they are beyond', () => {
    expect(place(400, 800, TOP)).toEqual({ x: 400, y: 660 - 55 });
    expect(place(400, -100, BOTTOM)).toEqual({ x: 400, y: 55 });
    expect(place(-100, 300, TOP)).toEqual({ x: 49, y: 300 });
    expect(place(1200, 300, TOP)).toEqual({ x: 968 - 49, y: 300 });
  });

  it('is left out, not pushed into the field, when the box covers that edge', () => {
    // McClellan across the Chickahominy at Gaines's Mill, with the box at the bottom
    expect(place(580, 726, BOTTOM)).toBeNull();
    expect(place(400, -100, TOP)).toBeNull();
  });

  it('slides along the edge to be clear of units, and stays at the edge', () => {
    const p = place(-100, 330, TOP, [{ x: 22, y: 330 }])!;
    expect(p.x).toBe(49);
    expect(Math.abs(p.y - 330)).toBeGreaterThanOrEqual(TILE);
  });

  it('does not cover one that is there already, and stays at the edge', () => {
    const p = headPlace({ x: -100, y: 330 }, MAP, TOP, SIZE, TILE, [], [{ x: 49, y: 330 }])!;
    expect(p.x).toBe(49);
    expect(Math.abs(p.y - 330)).toBeGreaterThanOrEqual(SIZE.h);
  });
});

describe('a commander without a unit', () => {
  it('is beyond the edge behind their army', () => {
    expect(behindLines({ x: 5, y: 7 }, { x: 15, y: 7 }, 22, 15)).toEqual({ x: -3, y: 7 });
    expect(behindLines({ x: 15, y: 7 }, { x: 5, y: 7 }, 22, 15)).toEqual({ x: 24, y: 7 });
    expect(behindLines({ x: 10, y: 3 }, { x: 10, y: 10 }, 22, 15)).toEqual({ x: 10, y: -3 });
    expect(behindLines({ x: 10, y: 11 }, { x: 10, y: 4 }, 22, 15)).toEqual({ x: 10, y: 17 });
  });

  it('is beyond some edge even with no enemy yet, or right in the middle of them', () => {
    for (const foe of [null, { x: 4, y: 4 }, { x: 10.5, y: 7 }])
      for (const at of [{ x: 4, y: 4 }, { x: 10.5, y: 7 }]) {
        const p = behindLines(at, foe, 22, 15);
        expect(p.x < 0 || p.x > 21 || p.y < 0 || p.y > 14).toBe(true);
      }
  });

  it('is behind the Confederates, to the west, if it is Lee at Gaines\'s Mill', () => {
    const s = createGame(BATTLES.find((b) => b.id === 'gaines-mill-1862')!, 1);
    const lee = whereabouts(s, s.scenario.characters.find((c) => c.id === 'relee')!, new Map());
    expect(lee.units).toEqual([]);
    expect(lee.spot!.x).toBeLessThan(0);
  });

  it.each(BATTLES.map((b) => [b.title, b] as const))('can be found in %s, never in an empty field', (_, b) => {
    const s = createGame(b, 1);
    for (const c of b.characters.filter((k) => k.side !== 'neutral')) {
      const { units, spot } = whereabouts(s, c, new Map());
      const off = !!spot && (spot.x < 0 || spot.y < 0 || spot.x >= b.width || spot.y >= b.height);
      expect(units.length > 0 || off, c.name).toBe(true);
      // nor for a line that is spoken somewhere else
      const there = whereabouts(s, c, new Map(), { x: 10, y: 7 }).spot!;
      expect(there.x < 0 || there.y < 0 || there.x >= b.width || there.y >= b.height, c.name).toBe(true);
    }
  });
});
