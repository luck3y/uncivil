import { NIGHT_CUT } from '../engine/data';
import type { Scenario, Side } from '../engine/types';

/** Turn numbers in words: "turn 7", "turns 8 and 9", "turns 7, 9 and 16 to 18". */
export function turnsInWords(turns: number[]): string {
  const runs: number[][] = [];
  for (const t of turns) {
    const last = runs.at(-1);
    if (last && last.at(-1) === t - 1) last.push(t);
    else runs.push([t]);
  }
  const words = runs.flatMap((r) => (r.length > 2 ? [`${r[0]} to ${r.at(-1)}`] : r.map(String)));
  return `turn${turns.length > 1 ? 's' : ''} ${words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words[0]}`;
}

/** The orders to a side, with a line on when night falls. It comes last, so that how to win stays in view. */
export function withNights(b: Scenario, side: Side): string[] {
  const lines = b.briefing[side];
  if (!b.nights?.length) return lines;
  return [...lines, `It is night on ${turnsInWords(b.nights)}: fire from more than one tile away does ${NIGHT_CUT * 100}% less damage.`];
}
