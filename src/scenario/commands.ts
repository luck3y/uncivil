// The way back from a person or a place to the Units screen: what somebody led, and the armies that met at a battle.

import { formations, LEVELS, type Formation } from './orderOfBattle';
import { personNamed } from './people';

let led: Map<string, Formation[]> | null = null;

/** Everything that somebody on the People screen led in the game, the largest first. */
export function commandsOf(id: string): Formation[] {
  if (!led) {
    led = new Map();
    for (const f of formations()) {
      const ids = new Set(f.outings.flatMap((o) => personNamed(o.battle, f.side, o.leader)?.character.id ?? []));
      for (const who of ids) led.set(who, [...(led.get(who) ?? []), f]);
    }
    for (const list of led.values()) list.sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));
  }
  return led.get(id) ?? [];
}

/** What the Units screen opens with: what a person led, the armies as they stood at a battle, or one formation in its army. */
export type UnitsShown = { led: string; name: string } | { battle: string } | { formation: string };
