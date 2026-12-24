// Every battle, fought by the computer from both sides, with the usual rules, with every rule there is, and until one
// army is destroyed. They are shared out over files, for only files are run side by side: battles-1 to battles-6.

import { describe, it } from 'vitest';
import { BATTLES } from '../src/scenario/index';
import { KINDS, tryBattle } from './playOut';

const PARTS = 6;

export function battlesPart(part: number) {
  for (const sc of BATTLES.filter((_, i) => i % PARTS === part - 1))
    describe(sc.id, () => {
      for (const kind of KINDS) it(`is fought to its end: ${kind}`, () => tryBattle(sc, kind, 1861));
    });
}
