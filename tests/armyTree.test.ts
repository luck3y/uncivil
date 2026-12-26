import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/rules';
import { lineageOf } from '../src/engine/veterans';
import { armyTree } from '../src/scenario/armyTree';
import { BATTLES } from '../src/scenario/index';
import { randomBattleById, randomBattleId } from '../src/scenario/random';

const battle = (id: string) => createGame(BATTLES.find((b) => b.id === id)!, 1);
const unitsOf = (rows: ReturnType<typeof armyTree>) => rows.flatMap((r) => (r.kind === 'unit' ? [r] : []));

describe('the Units tab', () => {
  it.each(BATTLES.map((b) => [b.id] as const))('lists every unit of %s once, under its commanders by rank', (id) => {
    const s = battle(id);
    const all = [...s.scenario.units, ...s.scenario.reinforcements.flatMap((r) => r.units)];
    for (const side of ['union', 'confederate'] as const) {
      const rows = armyTree(s, side);
      expect(unitsOf(rows).map((r) => r.unit.id).sort()).toEqual([...new Set([...all.filter((u) => u.side === side).map((u) => u.id), ...s.units.filter((u) => u.side === side).map((u) => u.id)])].sort());
      expect(unitsOf(rows).filter((r) => r.state === 'Destroyed')).toEqual([]);
      // whoever comes first at the top has the highest rank there
      const top = rows.flatMap((r) => (r.kind === 'command' && r.depth === 0 ? [r.stars] : []));
      expect(top).toEqual([...top].sort((a, b) => b - a));
    }
  });

  it('puts a unit under its own commander, and says what is special about it', () => {
    const rows = armyTree(battle('shiloh-1862'), 'confederate');
    expect(rows[0]).toMatchObject({ kind: 'command', depth: 0, stars: 4 });
    expect(unitsOf(rows).find((r) => r.unit.id === 'c_cleburne')).toMatchObject({ state: '9/10', notes: ['Starts at 9/10: three days in the mud, with little to eat'] });
  });

  it('tells who is still coming, who was destroyed and who got away', () => {
    const s = battle('bull-run-1861');
    const of = (id: string) => unitsOf([...armyTree(s, 'union'), ...armyTree(s, 'confederate')]).find((r) => r.unit.id === id)?.state;
    const late = s.scenario.reinforcements[0];
    expect(of(late.units[0].id)).toBe(`Turn ${late.turn}`);
    s.units = s.units.filter((u) => u.id !== 'c_evans' && u.id !== 'u_burnside');
    s.escaped = [...s.escaped, 'u_burnside'];
    expect([of('c_evans'), of('u_burnside')]).toEqual(['Destroyed', 'Got away']);
  });

  it('says after the battle how each unit came out of it', () => {
    const s = battle('bull-run-1861');
    const of = (id: string) => unitsOf([...armyTree(s, 'union', []), ...armyTree(s, 'confederate', [])]).find((r) => r.unit.id === id)?.state;
    const late = s.scenario.reinforcements[0].units[0].id;
    s.units.find((u) => u.id === 'c_evans')!.hp = 30; // it started at 60
    s.units.find((u) => u.id === 'c_bee' || u.id === 'c_garrison')!.hp = 0.1;
    s.units = s.units.filter((u) => u.id !== 'u_burnside');
    expect([of('c_evans'), of('u_burnside'), of(late), of('u_porter')]).toEqual(['50% left', 'Eliminated', 'Never arrived', '100% left']);
    expect(unitsOf(armyTree(s, 'confederate', [])).map((r) => r.state)).toContain('1% left');
  });

  it('says which veteran stars were gained and lost', () => {
    const s = battle('antietam-1862');
    const brigade = s.units.find((u) => u.name.startsWith('Iron Brigade'))!;
    const k = lineageOf(brigade)!;
    s.scenario = { ...s.scenario, veterans: { [k]: 2 } };
    const row = (stars?: number) => unitsOf(armyTree(s, 'union', stars === undefined ? [] : [{ lineage: k, stars }])).find((r) => r.unit.id === brigade.id)!;
    expect(row()).toMatchObject({ veteran: 2, news: null });
    expect(row(3)).toMatchObject({ veteran: 3, news: { text: 'Gained a veteran star: takes 5% less damage', good: true } });
    s.units = s.units.filter((u) => u !== brigade);
    expect(row(0)).toMatchObject({ veteran: 0, state: 'Eliminated', news: { text: 'Lost its 2 veteran stars', good: false } });
  });

  it('puts all units of a random battle under its general', () => {
    const s = createGame(randomBattleById(randomBattleId(7, {})), 1);
    for (const side of ['union', 'confederate'] as const) {
      const rows = armyTree(s, side);
      expect(rows[0].kind).toBe('command');
      expect(unitsOf(rows).length).toBeGreaterThan(3);
      expect(unitsOf(rows).every((r) => r.depth > 0)).toBe(true);
    }
  });
});
