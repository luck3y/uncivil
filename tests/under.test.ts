import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/rules';
import type { UnitSpec } from '../src/engine/types';
import { BATTLES } from '../src/scenario/index';
import { unitRow, whyUnder } from '../src/ui/unitRow';
import { field, the, u } from './field';

describe('a unit that starts below full strength', () => {
  it('says why on its card, also after it has lost more', () => {
    const s = createGame(BATTLES.find((b) => b.id === 'bull-run-1861')!, 1);
    const evans = the(s, 'c_evans');
    expect(unitRow(s, evans).notes[0]).toBe('Starts at 6/10: only half a brigade');
    evans.hp = 20;
    s.turn = 5;
    expect(unitRow(s, evans).notes[0]).toBe('Started at 6/10: only half a brigade');
  });

  it('says nothing when it started at full strength, however hurt it is now', () => {
    const s = field(['.....'], [u('a', 'union', 0, 0), u('b', 'confederate', 4, 0)]);
    the(s, 'a').hp = 30;
    expect(whyUnder(s, the(s, 'a'))).toBeNull();
  });

  it.each(BATTLES.map((b) => [b.id, b] as const))('has a reason in %s', (_, b) => {
    const later: UnitSpec[] = [...b.reinforcements.flatMap((r) => r.units), ...(['union', 'confederate'] as const).flatMap((s) => b.edge?.[s]?.unit ?? [])];
    const s = createGame({ ...b, units: [...b.units, ...later] }, 1);
    expect(s.units.map((x) => whyUnder(s, x)).filter((why) => why?.includes('some of its men are missing'))).toEqual([]);
    // and none is left on a unit that is at full strength again
    expect([...b.units, ...later].filter((x) => x.under && (x.hp ?? 100) >= 100).map((x) => x.id)).toEqual([]);
  });
});
