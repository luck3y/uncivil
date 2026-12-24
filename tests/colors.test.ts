// The color filters for colorblind players (src/ui/colorFilter.ts): whether they do help those that they are for.
import { describe, expect, it } from 'vitest';
import { COLOR_FILTERS, colorMatrix, type ColorFilter } from '../src/ui/colorFilter';
import { SIDE_COLORS } from '../src/ui/theme';

/** What is left of a color for someone without one kind of cone: Machado, Oliveira and Fernandes (2009), in linear light. */
const SEEN: Record<Exclude<ColorFilter, 'off'>, number[][]> = {
  deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]],
  protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  tritan: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.3039]],
  mono: [[0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722], [0.2126, 0.7152, 0.0722]],
};
const KINDS = Object.keys(SEEN) as (keyof typeof SEEN)[];

const times = (m: number[][], v: number[]) => m.map((r) => r.reduce((n, x, i) => n + x * v[i], 0));
const clip = (v: number[]) => v.map((x) => Math.min(1, Math.max(0, x)));
const rgb = (hex: number) => [16, 8, 0].map((s) => ((hex >> s) & 255) / 255);
const linear = (v: number[]) => v.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
/** Oklab, times 100: equal distances look about equally different. 2 is hard to see. */
const lab = (v: number[]) => {
  const lms = times([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]], clip(v)).map(Math.cbrt);
  return times([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.0782717662, -0.808675766]], lms).map((x) => x * 100);
};

/** How different two colors of the game look to someone, with the filter for them at this strength. */
function apart(kind: keyof typeof SEEN, strength: number, a: number, b: number) {
  const seen = (c: number) => lab(times(SEEN[kind], linear(clip(times(colorMatrix(kind, strength), rgb(c))))));
  const [p, q] = [seen(a), seen(b)];
  return Math.hypot(...p.map((x, i) => x - q[i]));
}

const UNION = SIDE_COLORS.union.main;
const REBEL = SIDE_COLORS.confederate.main;
const GRASS = 0x5a7d2c;
const WATER = 0x2f68a8;

describe('a color filter', () => {
  it.each(COLOR_FILTERS.map((f) => f.id))('%s leaves white, gray and black alone', (id) => {
    for (const row of colorMatrix(id, 1)) expect(row.reduce((a, b) => a + b)).toBeCloseTo(1, 5);
  });

  it.each(COLOR_FILTERS.map((f) => f.id))('%s does nothing at strength 0', (id) => {
    expect(colorMatrix(id, 0)).toEqual([[1, 0, 0], [0, 1, 0], [0, 0, 1]]);
  });

  it.each(KINDS)('%s sets the two sides further apart, for the players it is for, at full strength and at half', (kind) => {
    const without = apart(kind, 0, UNION, REBEL);
    for (const strength of [0.5, 1]) expect(apart(kind, strength, UNION, REBEL)).toBeGreaterThan(without);
    expect(apart(kind, 1, UNION, REBEL)).toBeGreaterThan(15);
  });

  it('brings out red on grass for the red-green ones, and water in grass for the blue one', () => {
    expect(apart('deutan', 0, GRASS, REBEL)).toBeLessThan(3); // the same color to them
    expect(apart('deutan', 1, GRASS, REBEL)).toBeGreaterThan(15);
    expect(apart('protan', 1, GRASS, REBEL)).toBeGreaterThan(apart('protan', 0, GRASS, REBEL) + 5);
    expect(apart('tritan', 1, GRASS, WATER)).toBeGreaterThan(apart('tritan', 0, GRASS, WATER) + 15);
  });
});
