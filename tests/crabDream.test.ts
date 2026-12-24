// The crab that sways to Beautiful Dreamer on a main menu left alone.
import { describe, expect, it } from 'vitest';
import { APPROACH_MS, CANNON_END, crackling, dreamAt } from '../src/ui/crabDreamPath';

const steps = Array.from({ length: 301 }, (_, i) => dreamAt((i / 300) * APPROACH_MS));

describe('the crab on the horizon', () => {
  it('is far away at first, and comes closer all the time', () => {
    expect(steps[0].tall).toBeLessThan(12);
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i].tall).toBeGreaterThan(steps[i - 1].tall);
      expect(steps[i].feet).toBeGreaterThan(steps[i - 1].feet);
    }
    expect(steps.at(-1)!.tall).toBeGreaterThan(300);
  });

  it('sways to both sides, stays on the picture, and goes on swaying once it is here', () => {
    expect(Math.min(...steps.map((s) => s.tilt))).toBeLessThan(-4);
    expect(Math.max(...steps.map((s) => s.tilt))).toBeGreaterThan(4);
    // how far its claws reach to the left and the right of its middle, leaning over
    for (const s of steps) {
      expect(s.x - s.tall * 0.485).toBeGreaterThan(CANNON_END); // it would be drawn over the cannon, though it is behind it
      expect(s.x + s.tall * 0.505).toBeLessThan(1280);
      expect(s.feet).toBeLessThan(720);
      expect(s.feet - s.tall).toBeGreaterThan(0);
    }
    const [a, b] = [dreamAt(APPROACH_MS + 1000), dreamAt(APPROACH_MS + 3000)];
    expect(a.tall).toBe(b.tall);
    expect(a.tilt).not.toBe(b.tilt);
  });

  it('crackles with lightning now and then, for a moment, as it leans over', () => {
    const at = Array.from({ length: 6000 }, (_, i) => i * 10); // a minute, in hundredths of a second
    const lit = at.filter(crackling);
    expect(lit.length / at.length).toBeGreaterThan(0.03);
    expect(lit.length / at.length).toBeLessThan(0.1);
    for (const ms of lit) expect(dreamAt(ms).tilt).toBeGreaterThan(3);
    // it never flashes quickly: twice in a row at the most
    const flashes = at.filter((ms) => crackling(ms) && !crackling(ms - 10));
    for (const ms of flashes) expect(flashes.filter((o) => o >= ms && o < ms + 1000).length).toBeLessThanOrEqual(2);
  });
});
