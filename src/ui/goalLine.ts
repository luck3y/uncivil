// The objectives as a phone has them, in one line under the turn.

import type { Side } from '../engine/types';

/** The sides in as few letters as it takes: those on their units, if the player has them on. */
const brief = (side: Side, letters: boolean) => (side === 'union' ? (letters ? 'U' : 'Union') : letters ? 'C' : 'Conf.');

/** What a side does, with the right verb: "Union holds", "Confederates hold". */
export const sideDoes = (side: Side, verb: string): string => (side === 'union' ? `Union ${verb}s` : `Confederates ${verb}`);

/** A place's name at the start of a line: "The courthouse". */
export const atStart = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

/** Who holds a place: "Marye's Heights (Conf.)" for "(held)". */
export const heldBy = (row: string, owner: Side, letters: boolean): string => row.replace('(held)', `(${brief(owner, letters)})`);

/** What the unit that must not be lost means to whoever is playing: `viewer`, or null when both sides or neither are played. `ship`: it can sink. */
export function flagshipGoal(owner: Side, viewer: Side | null, ship: boolean): string {
  if (viewer === null) return `${sideDoes(owner, 'lose')} if ${ship ? 'she sinks' : 'they are destroyed'}`;
  if (viewer === owner) return `You lose if ${ship ? 'she sinks' : 'they are destroyed'}`;
  return ship ? 'Sink her to win' : 'Destroy them to win';
}

/** The same line with fewer letters, for when it does not fit: "Conf. win in 3 turns" for "Confederates win in 3/18 turns". */
export const shortGoal = (line: string, letters: boolean): string =>
  line
    .replace(/Hold out: you win in/, 'You win in')
    .replace(/Confederates win in/, letters ? 'C wins in' : 'Conf. win in')
    .replace(/Union wins in/, letters ? 'U wins in' : 'Union wins in')
    .replace(/ in (\d+)\/\d+ turns/, (_, n: string) => ` in ${n} turn${n === '1' ? '' : 's'}`)
    .replace(/(burned|scattered): (\d+) of (\d+) \((?:Union|Confederate) wins\)/, '$1 $2/$3')
    .replace(/ {2,}★/g, ' ★')
    .replace(/★ ([^★]+): health (\d+\/\d+) ★ (Sink|Destroy) (?:her|them) to win/, '★ $3 $1 ($2)')
    .replace(/★ ([^★]+): health (\d+\/\d+) ★ You lose if (?:she sinks|they are destroyed)/, '★ Save $1 ($2)')
    // the turns left say the rest
    .replace(/: (Union|Confederates) holds? it ★ Whoever holds it \S+(?: \S+)? wins(?= ★ .* in \d)/, (_, s: string) => ` (${brief(s === 'Union' ? 'union' : 'confederate', letters)})`)
    .replace(/\(Union loses at (\d+)\)/, '(lose at $1)')
    .replace(/Powder in the fort:/, 'Powder:')
    .replace(/★ (?:The )?([^★]+?): (\d+) of (\d+) (away|past)/, (_, who: string, n: string, of: string, how: string) => `★ ${atStart(who.replace(' and the ', ' and '))} ${n}/${of} ${how}`)
    .replace(/bridge the way to the ferry/, 'bridge the way')
    .replace(/Any with a star, by/, 'By')
    .replace(/Confederates lose if/, letters ? 'C loses if' : 'Conf. lose if')
    .replace(/Union loses if/, letters ? 'U loses if' : 'Union loses if');
