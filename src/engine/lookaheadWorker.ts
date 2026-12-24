// Plays battles on, away from the game's own thread. It is sent a battle, and answers with how many of the battles
// played on from there the Union won, first after a few and then as the count grows. A newer battle replaces the last.

import { playOn, unionShare, type End } from './lookahead';
import type { GameState } from './types';

export interface Ask {
  id: number;
  state: GameState;
}
export interface Answer {
  id: number;
  wins: number;
  games: number;
  /** How those that ended did. */
  ends: End[];
}

/** As many as this, or as many as there is time for, in ms. */
const MOST = 32;
const TIME = 7000;
const EVERY = 8;

const port = self as unknown as { onmessage: ((e: MessageEvent<Ask>) => void) | null; postMessage(a: Answer): void };
let next: Ask | null = null;
let busy = false;

port.onmessage = (e) => {
  next = e.data;
  // an error is thrown again outside the promise, where the page hears of it and goes back to the board's score
  if (!busy) run().catch((err) => setTimeout(() => { throw err; }));
};

const breathe = () => new Promise<void>((r) => setTimeout(r, 0));

async function run() {
  busy = true;
  while (next) {
    const { id, state } = next;
    next = null;
    const start = performance.now();
    let last = start;
    let wins = 0;
    let games = 0;
    const ends: End[] = [];
    const past = () => performance.now() - start;
    while (games < MOST && past() < TIME) {
      // while the computer moves the battle changes all the time: say something about this one before going on to the next
      if (next && (games >= 6 || (games >= 3 && past() > 2000))) break;
      const game = playOn(state, games + 1);
      let step = game.next();
      while (!step.done) {
        if (performance.now() - last > 40) {
          await breathe(); // hear of a newer battle
          last = performance.now();
        }
        step = game.next();
      }
      wins += unionShare(step.value);
      if (step.value) ends.push(step.value);
      games++;
      if (games === 4 || games % EVERY === 0) port.postMessage({ id, wins, games, ends });
    }
    port.postMessage({ id, wins, games, ends });
  }
  busy = false;
}
