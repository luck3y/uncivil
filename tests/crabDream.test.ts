// The crab that walks over the game's name to Beautiful Dreamer, on a main menu left alone.
import { describe, expect, it } from 'vitest';
import { CLIMB_MS, crackling, CROSSING_MS, dreamAt, PERCH } from '../src/ui/crabDreamPath';

const steps = Array.from({ length: 6000 }, (_, i) => dreamAt(CLIMB_MS + i * 10)); // a minute

describe('the crab on the logo', () => {
  it('climbs up first', () => {
    expect(dreamAt(0).risen).toBe(0);
    expect(dreamAt(CLIMB_MS / 2).x).toBe(dreamAt(0).x);
    expect(dreamAt(CLIMB_MS).risen).toBe(1);
  });

  it('walks from one end of MOST to the other and back, and stays on it', () => {
    expect(dreamAt(CLIMB_MS).x).toBeCloseTo(PERCH.to);
    expect(dreamAt(CLIMB_MS + CROSSING_MS).x).toBeCloseTo(PERCH.from);
    expect(dreamAt(CLIMB_MS + 2 * CROSSING_MS).x).toBeCloseTo(PERCH.to);
    for (const s of steps) {
      expect(s.x).toBeGreaterThanOrEqual(PERCH.from);
      expect(s.x).toBeLessThanOrEqual(PERCH.to);
    }
    for (let i = 1; i < steps.length; i++) expect(Math.abs(steps[i].x - steps[i - 1].x)).toBeLessThan(1); // never a jump
  });

  it('leans to both sides, and moves its legs only while it walks', () => {
    expect(Math.min(...steps.map((s) => s.tilt))).toBeLessThan(-4);
    expect(Math.max(...steps.map((s) => s.tilt))).toBeGreaterThan(4);
    expect(steps.some((s) => s.step)).toBe(true);
    expect(dreamAt(CLIMB_MS + CROSSING_MS).step).toBe(false);
  });

  it('crackles with lightning now and then, for a moment, as it leans over', () => {
    const at = Array.from({ length: 6000 }, (_, i) => CLIMB_MS + i * 10);
    const lit = at.filter(crackling);
    expect(lit.length / at.length).toBeGreaterThan(0.03);
    expect(lit.length / at.length).toBeLessThan(0.1);
    for (const ms of lit) expect(dreamAt(ms).tilt).toBeGreaterThan(3);
    // it never flashes quickly: twice in a row at the most
    const flashes = at.filter((ms) => crackling(ms) && !crackling(ms - 10));
    for (const ms of flashes) expect(flashes.filter((o) => o >= ms && o < ms + 1000).length).toBeLessThanOrEqual(2);
  });
});
