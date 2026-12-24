// The crab that sways to Beautiful Dreamer on a main menu left alone.
import { describe, expect, it } from 'vitest';
import { APPROACH_MS, dreamAt } from '../src/ui/crabDreamPath';

const steps = Array.from({ length: 301 }, (_, i) => dreamAt((i / 300) * APPROACH_MS));

describe('the crab on the horizon', () => {
  it('is far away at first, and comes closer all the time', () => {
    expect(steps[0].tall).toBeLessThan(12);
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i].tall).toBeGreaterThan(steps[i - 1].tall);
      expect(steps[i].feet).toBeGreaterThan(steps[i - 1].feet);
    }
    expect(steps.at(-1)!.tall).toBeGreaterThan(400);
  });

  it('sways to both sides, stays on the picture, and goes on swaying once it is here', () => {
    expect(Math.min(...steps.map((s) => s.tilt))).toBeLessThan(-4);
    expect(Math.max(...steps.map((s) => s.tilt))).toBeGreaterThan(4);
    // its sheet is half as wide again as it is tall
    for (const s of steps) {
      expect(s.x - s.tall * 0.75).toBeGreaterThan(0);
      expect(s.x + s.tall * 0.75).toBeLessThan(1330);
      expect(s.feet).toBeLessThan(720);
      expect(s.feet - s.tall).toBeGreaterThan(0);
    }
    const [a, b] = [dreamAt(APPROACH_MS + 1000), dreamAt(APPROACH_MS + 3000)];
    expect(a.tall).toBe(b.tall);
    expect(a.tilt).not.toBe(b.tilt);
  });
});
