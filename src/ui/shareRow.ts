// Buttons side by side, each as wide as its words need, so that all of them have lettering of one size.

/** What a button has around its words. */
const RIM = 52;
/** No narrower than this, or a finger would miss it, and no wider for the sake of filling the row. */
const [LEAST, MOST] = [100, 180];

/** The width of each button in a row `room` wide, from the width of its words, and by how much the words have to shrink, all of them alike. */
export function shareRow(words: number[], room: number): { widths: number[]; k: number } {
  const at = (k: number) => words.map((w) => Math.max(LEAST, w * k + RIM));
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  let k = 1;
  while (k > 0.4 && sum(at(k)) > room) k -= 0.01;
  const widths = at(k);
  // what is left over goes round, the narrowest first
  for (let left = room - sum(widths); left >= 1; left--) {
    const i = widths.indexOf(Math.min(...widths));
    if (widths[i] >= MOST) break;
    widths[i]++;
  }
  return { widths, k };
}
