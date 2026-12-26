// The digits of a unit's strength, as bars: the pixel lettering is so small there that an 8 looks like a 0.

export const DIGIT = { w: 7, h: 10 };
const THICK = 2;

/** Each bar as [x, y, w, h]: along the top, the middle and the foot, and the upper and lower half of each side. */
const BARS = {
  top: [0, 0, DIGIT.w, THICK],
  middle: [0, 4, DIGIT.w, THICK],
  short: [2, 4, 5, THICK], // of a 3, which would be too much like a 9
  foot: [0, 8, DIGIT.w, THICK],
  upperLeft: [0, 0, THICK, 6],
  upperRight: [5, 0, THICK, 6],
  lowerLeft: [0, 4, THICK, 6],
  lowerRight: [5, 4, THICK, 6],
  stem: [3, 0, THICK, 10],
  flag: [1, 1, THICK, THICK],
  base: [1, 8, 6, THICK],
} as const;
type Bar = keyof typeof BARS;

const DIGITS: Bar[][] = [
  ['top', 'foot', 'upperLeft', 'upperRight', 'lowerLeft', 'lowerRight'],
  ['stem', 'flag', 'base'],
  ['top', 'upperRight', 'middle', 'lowerLeft', 'foot'],
  ['top', 'upperRight', 'short', 'lowerRight', 'foot'],
  ['upperLeft', 'upperRight', 'middle', 'lowerRight'],
  ['top', 'upperLeft', 'middle', 'lowerRight', 'foot'],
  ['top', 'upperLeft', 'middle', 'lowerLeft', 'lowerRight', 'foot'],
  ['top', 'upperRight', 'lowerRight'],
  ['top', 'upperLeft', 'upperRight', 'middle', 'lowerLeft', 'lowerRight', 'foot'],
  ['top', 'upperLeft', 'upperRight', 'middle', 'lowerRight', 'foot'],
];

/** The bars of a whole number, as [x, y, w, h] from its upper left corner, and how wide it is. */
export function barsOf(n: number): { bars: [number, number, number, number][]; w: number } {
  const each = [...String(n)].map(Number);
  const step = DIGIT.w + 1;
  return { bars: each.flatMap((d, i) => DIGITS[d].map((b): [number, number, number, number] => [BARS[b][0] + i * step, BARS[b][1], BARS[b][2], BARS[b][3]])), w: each.length * step - 1 };
}
