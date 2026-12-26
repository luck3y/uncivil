// The objectives as a phone has them, in one line under the turn.

import type { Side } from '../engine/types';

/** The sides in as few letters as it takes: those on their units, if the player has them on. */
const brief = (side: Side, letters: boolean) => (side === 'union' ? (letters ? 'U' : 'Union') : letters ? 'C' : 'Conf.');

/** Who holds a place: "Marye's Heights (Conf.)" for "(held)". */
export const heldBy = (row: string, owner: Side, letters: boolean): string => row.replace('(held)', `(${brief(owner, letters)})`);

/** The same line with fewer letters, for when it does not fit: "Conf. win in 3 turns" for "Confederates win in 3/18 turns". */
export const shortGoal = (line: string, letters: boolean): string =>
  line
    .replace(/Hold out: you win in/, 'You win in')
    .replace(/Confederates win in/, letters ? 'C wins in' : 'Conf. win in')
    .replace(/Union wins in/, letters ? 'U wins in' : 'Union wins in')
    .replace(/ in (\d+)\/\d+ turns/, (_, n: string) => ` in ${n} turn${n === '1' ? '' : 's'}`)
    .replace(/(burned|scattered): (\d+) of (\d+) \((?:Union|Confederate) wins\)/, '$1 $2/$3')
    .replace(/ {2,}★/g, ' ★');
