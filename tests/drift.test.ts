import { describe, expect, it } from 'vitest';
import { fogDrift } from '../src/ui/drift';

describe('the drift of the fog', () => {
  it('goes away from where the wind comes from', () => {
    expect(fogDrift(6, 5).x).toBeGreaterThan(0); // from the west, to the east
    expect(fogDrift(2, 5).x).toBeLessThan(0);
    expect(fogDrift(0, 5).y).toBeGreaterThan(0); // from the north, down the map
    expect(fogDrift(4, 5).y).toBeLessThan(0);
  });

  it('creeps along in a calm, and never races in a gale', () => {
    const speed = (mph: number) => Math.hypot(fogDrift(6, mph).x, fogDrift(6, mph).y);
    expect(speed(0)).toBeGreaterThan(0);
    expect(speed(3)).toBeGreaterThan(speed(0));
    expect(speed(60)).toBeLessThanOrEqual(16);
  });
});
