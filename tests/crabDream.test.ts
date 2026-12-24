// The crab that sways to Beautiful Dreamer on a main menu left alone.
import { describe, expect, it } from 'vitest';
import { APPROACH_MS, crackling, dreamAt } from '../src/ui/crabDreamPath';

const steps = Array.from({ length: 3001 }, (_, i) => dreamAt((i / 3000) * APPROACH_MS));

describe('the crab on the horizon', () => {
  it('is far away at first, and comes closer all the time', () => {
    expect(steps[0].tall).toBeLessThan(12);
    expect(steps[0].risen).toBe(0); // behind the hill
    expect(steps.find((s) => s.feet > steps[0].feet)?.risen).toBe(1); // over the top before it comes down
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i].tall).toBeGreaterThan(steps[i - 1].tall);
      expect(steps[i].feet).toBeGreaterThanOrEqual(steps[i - 1].feet);
    }
    expect(steps.at(-1)!.tall).toBeGreaterThan(300);
  });

  it('sways to both sides, stays on the picture, and goes on swaying once it is here', () => {
    expect(Math.min(...steps.map((s) => s.tilt))).toBeLessThan(-4);
    expect(Math.max(...steps.map((s) => s.tilt))).toBeGreaterThan(4);
    // how far its claws reach to the left and the right of its middle, leaning over
    for (const s of steps) {
      expect(s.x + s.tall * 0.505).toBeLessThan(1280);
      expect(s.feet).toBeLessThan(720);
      expect(s.feet - s.tall).toBeGreaterThan(0);
    }
    const [a, b] = [dreamAt(APPROACH_MS + 1000), dreamAt(APPROACH_MS + 3000)];
    expect(a.tall).toBe(b.tall);
    expect(a.tilt).not.toBe(b.tilt);
  });

  it('comes around the smoke and past the cannon, never over them from behind', () => {
    // what is in the title picture: where it is, and how far down it reaches
    const smoke = [
      { left: 636, right: 828, top: 328, bottom: 376 },
      { left: 880, right: 1060, top: 336, bottom: 376 },
      { left: 926, right: 1160, top: 376, bottom: 411 },
    ];
    const cannon = [{ right: 856, top: 388 }, { right: 868, top: 440 }, { right: 876, top: 480 }];
    for (const s of steps) {
      const [left, right, top] = [s.x - s.tall * 0.485, s.x + s.tall * 0.505, s.feet - s.tall];
      // with its feet below a cloud it is nearer than the cloud, and may cover it
      for (const c of smoke) if (s.feet < c.bottom) expect(right < c.left || left > c.right || top > c.bottom || s.feet < c.top, `smoke, ${s.tall} tall`).toBe(true);
      for (const c of cannon) if (s.feet > c.top) expect(left, `cannon, ${s.tall} tall`).toBeGreaterThan(c.right);
    }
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
