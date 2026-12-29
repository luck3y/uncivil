// A name for a player who can't think of one. The words are in playerNames.ts.

import { PLAYER_NAMES } from './playerNames';
import { badName, NAME_MAX } from './profiles';

/** Every name that can come up. */
export const randomNames = (): string[] => PLAYER_NAMES[0].flatMap((a) => PLAYER_NAMES[1].map((b) => `${a} ${b}`)).filter((n) => n.length <= NAME_MAX);

/** One of them that nobody here has, and not `now`, so that asking again always gives another. `id` is the profile being renamed. */
export function randomName(now = '', id?: string): string {
  const free = randomNames().filter((n) => n !== now && !badName(n, id));
  return free[Math.floor(Math.random() * free.length)];
}
