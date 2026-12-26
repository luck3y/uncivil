import { expect, test } from 'vitest';
import { bodyOf, clearLine, starsFrom } from '../src/ui/chainMarks';

test('the names of commanders side by side go on lines of their own', () => {
  const hooker = { x: 100, y: 31, w: 44 };
  expect(clearLine(56, 70, [31, 45, 59], [hooker])).toBe(45); // the very next line is clear
  expect(clearLine(56, 70, [31, 45, 59], [hooker, { x: 60, y: 45, w: 40 }])).toBe(59);
  expect(clearLine(20, 40, [31, 45, 59], [hooker])).toBe(31); // far enough to the side
});

test('no name goes over the chosen unit', () => {
  const [x, y] = [100, 96]; // it stands right under its commander, who is at 52
  const spots = [83, 97, 111, 62];
  expect(clearLine(x, 44, spots, bodyOf(x, y))).toBe(62); // at the commander's own feet
  expect(clearLine(x + 60, 44, spots, bodyOf(x, y))).toBe(83); // one tile over there is room
});

test('a name with nowhere clear to go stays by its commander', () => {
  expect(clearLine(100, 40, [31], [{ x: 100, y: 31, w: 40 }])).toBe(31);
});

test("a commander's stars go on the hats, at the feet where a unit stands behind, and on the unit's own edge with one on both sides", () => {
  const p = { x: 4, y: 5 };
  const [above, below, beside] = [{ x: 4, y: 4 }, { x: 4, y: 6 }, { x: 5, y: 5 }];
  expect(starsFrom(p, [p, beside, below], 10)).toBe(-37);
  expect(starsFrom(p, [p, above], 10)).toBe(27);
  expect(starsFrom(p, [p, above, below], 10)).toBe(-23);
  expect(starsFrom(p, [p, above], 6)).toBe(-23); // no room under the last row
  const top = { x: p.x, y: 0 };
  expect(starsFrom(top, [top], 10)).toBe(27); // not over the bar above the map
  expect(starsFrom(top, [top, { x: p.x, y: 1 }], 10)).toBe(-23);
});
