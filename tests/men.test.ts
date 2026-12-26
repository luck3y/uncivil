import { describe, expect, it } from 'vitest';
import { battlesIn } from '../src/scenario/campaigns';
import { BATTLES } from '../src/scenario/index';
import { MEN_IN, menSaid, menShort, TOTAL_IN, totalSaid } from '../src/scenario/men';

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

  it('says where a number is a range or only an estimate', () => {
    const said = (sure: (m: { least: number; most: number; rough: boolean }) => boolean) => Object.entries(MEN_IN).flatMap(([b, units]) => [...units].filter(([, m]) => sure(m)).map(([id]) => menSaid(b, { id })));
    expect(said((m) => m.least < m.most && !m.rough).length).toBeGreaterThan(0);
    for (const text of said((m) => m.least < m.most)) expect(text).toMatch(/^\([\d,]+ to [\d,]+ men\)$/);
    expect(said((m) => m.rough).length).toBeGreaterThan(0);
    for (const text of said((m) => m.rough)) expect(text).toMatch(/^\(perhaps /);
    expect(menShort('antietam-1862', { id: 'u_patrick' })).toBe('750-1,520');
    expect(menShort('bull-run-1861', { id: 'u_ambulance' })).toBeNull();
  });

  it('gives whole sides their accepted strength, the least first', () => {
    expect(TOTAL_IN.filter((id) => !BATTLES.some((b) => b.id === id))).toEqual([]);
    expect(totalSaid('antietam-1862', 'union')).toBe('53,600 men');
    expect(totalSaid('gettysburg-1863', 'confederate')).toBe('65,000 to 80,000 men');
    expect(totalSaid('bailey', 'union')).toBeNull();
  });
});
