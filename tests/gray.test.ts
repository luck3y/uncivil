import { expect, it } from 'vitest';
import { takeColors } from '../src/ui/gray';

it('a unit that has acted loses its colors and gets darker, and what is transparent stays so', () => {
  const union = [37, 84, 184, 255];
  const uniform = [163, 168, 178, 255];
  const pixels = new Uint8ClampedArray([...union, ...uniform, 200, 10, 10, 0]);
  takeColors(pixels);
  for (let i = 0; i < pixels.length; i += 4) expect(new Set(pixels.slice(i, i + 3)).size).toBe(1);
  expect([pixels[3], pixels[7], pixels[11]]).toEqual([255, 255, 0]);
  // a gray uniform has little color to lose, so it has to change by its brightness
  expect(uniform[0] - pixels[4]).toBeGreaterThan(25);
});
