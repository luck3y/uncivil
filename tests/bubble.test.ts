// Where a speaker's portrait stands on the map (src/ui/bubble.ts).
import { describe, expect, it } from 'vitest';
import { headPlace, type Box } from '../src/ui/bubble';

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
    expect(place(250, 150, TOP)).toBeNull();
  });

  it('slides along the edge to be clear of units, and stays at the edge', () => {
    const p = place(-100, 330, TOP, [{ x: 22, y: 330 }])!;
    expect(p.x).toBe(49);
    expect(Math.abs(p.y - 330)).toBeGreaterThanOrEqual(TILE);
  });

  it('stands just above a place on the map', () => {
    expect(place(500, 400, TOP)).toEqual({ x: 500, y: 400 - 55 - 6 });
  });
});
