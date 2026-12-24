// The chance of winning that the eval bar shows: the board's own score at first, and what playing the battle on says as
// soon as the worker has it.

import { evaluate } from '../engine/eval';
import { toPlayOn } from '../engine/lookahead';
import type { Answer, Ask } from '../engine/lookaheadWorker';
import type { GameState } from '../engine/types';

/** What the last battle's chance counts for in the next one's, in battles played on, so that luck does not shake the bar. */
const CARRY = 6;
/** And the board's score, before there is any. */
const BOARD = 2;

export interface Outlook {
  /** From -1, a certain Confederate win, to 1, a certain Union win. */
  value(): number;
  /** The battle may have changed: think again if it has. */
  look(): void;
  stop(): void;
}

/** `changed` is called when the chance is worked out better. */
export function makeOutlook(state: () => GameState, changed: () => void): Outlook {
  let worker: Worker | null = null;
  try {
    worker = new Worker(new URL('../engine/lookaheadWorker.ts', import.meta.url), { type: 'module' });
  } catch {
    /* the board's score has to do */
  }
  let chance: number | null = null;
  let seen = '';
  let id = 0;
  let base = { id: 0, chance: 0.5, weight: 0 };
  const stop = () => {
    worker?.terminate();
    worker = null;
  };
  if (worker) {
    worker.onmessage = (e: MessageEvent<Answer>) => {
      const a = e.data;
      if (!a.games || state().result) return;
      if (a.id !== base.id) base = chance === null ? { id: a.id, chance: (evaluate(state()) + 1) / 2, weight: BOARD } : { id: a.id, chance, weight: CARRY };
      chance = (a.wins + base.weight * base.chance) / (a.games + base.weight);
      changed();
    };
    worker.onerror = () => {
      stop();
      chance = null;
      changed();
    };
  }
  return {
    value: () => (chance === null || state().result ? evaluate(state()) : 2 * Math.min(0.99, Math.max(0.01, chance)) - 1),
    look() {
      const s = state();
      if (!worker || s.result) return;
      const now = `${s.turn}${s.active}${s.rngState}${s.units.map((u) => `${u.id},${u.x},${u.y},${u.hp},${u.acted ? 1 : 0}`).join()}${s.objectives.map((o) => `${o.owner}${o.capturePoints}`).join()}`;
      if (now === seen) return;
      seen = now;
      worker.postMessage({ id: ++id, state: toPlayOn(s) } satisfies Ask);
    },
    stop,
  };
}
