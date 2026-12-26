import { describe, expect, it } from 'vitest';
import { battlesIn } from '../src/scenario/campaigns';
import { BATTLES } from '../src/scenario/index';
import { MEN_IN, menSaid } from '../src/scenario/men';

const PMC = ['potomac-1', 'potomac-2', 'potomac-3'].flatMap((p) => battlesIn(p));

describe('the number of men in a unit', () => {
  it.each(Object.keys(MEN_IN))('is given only to units that are in %s', (id) => {
    const b = BATTLES.find((x) => x.id === id)!;
    const ids = new Set([...b.units, ...b.reinforcements.flatMap((r) => r.units)].map((u) => u.id));
    expect([...MEN_IN[id].keys()].filter((u) => !ids.has(u))).toEqual([]);
    for (const [u, { men }] of MEN_IN[id]) expect(men > 0 && men < 6000, `${u}: ${men}`).toBe(true);
  });

  it('has a list for every battle of the Army of the Potomac', () => {
    expect(PMC.map((b) => b.id).filter((id) => !MEN_IN[id])).toEqual([]);
  });

  it('is rounded, shrinks with the health lost, and is unknown without a figure', () => {
    expect(menSaid('bull-run-1861', { id: 'c_evans' })).toBe('(approx 1,100 men)');
    expect(menSaid('bull-run-1861', { id: 'c_evans' }, 0.5)).toBe('(approx 550 of 1,100 men)');
    expect(menSaid('bull-run-1861', { id: 'c_evans' }, 0)).toBe('(approx 0 of 1,100 men)');
    expect(menSaid('bull-run-1861', { id: 'c_cocke' })).toBe('(approx 3,280 men)');
    expect(menSaid('bull-run-1861', { id: 'u_ambulance' }, 1)).toBe('(unknown)');
  });
});
