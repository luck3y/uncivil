// The objectives as a phone has them, in one line under the turn.

import type { Side } from '../engine/types';

const LETTER: Record<Side, string> = { union: 'U', confederate: 'C' };

/** Who holds a place, by the letter that its units have on the map: "Marye's Heights (C)" for "(held)". */
export const heldBy = (row: string, owner: Side): string => row.replace('(held)', `(${LETTER[owner]})`);

/** The same line with fewer letters, for when it does not fit: "C wins in 3 turns" for "Confederates win in 3/18 turns". */
export const shortGoal = (line: string): string =>
  line
    .replace(/Hold out: you win in/, 'You win in')
    .replace(/Confederates win in/, 'C wins in')
    .replace(/Union wins in/, 'U wins in')
    .replace(/ in (\d+)\/\d+ turns/, (_, n: string) => ` in ${n} turn${n === '1' ? '' : 's'}`)
    .replace(/(burned|scattered): (\d+) of (\d+) \((?:Union|Confederate) wins\)/, '$1 $2/$3')
    .replace(/ {2,}★/g, ' ★');
