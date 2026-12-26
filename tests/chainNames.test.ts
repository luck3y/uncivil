import { expect, test } from 'vitest';
import { clearLine } from '../src/ui/chainMarks';

test('the names of commanders side by side go on lines of their own', () => {
  const hooker = { x: 100, y: 31, w: 44 };
  expect(clearLine(56, 70, [31, 45, 59], [hooker])).toBe(45); // the very next line is clear
  expect(clearLine(56, 70, [31, 45, 59], [hooker, { x: 60, y: 45, w: 40 }])).toBe(59);
  expect(clearLine(20, 40, [31, 45, 59], [hooker])).toBe(31); // far enough to the side
});

test('a name with nowhere clear to go stays by its commander', () => {
  expect(clearLine(100, 40, [31], [{ x: 100, y: 31, w: 40 }])).toBe(31);
});
