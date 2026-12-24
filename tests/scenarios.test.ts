import { describe, expect, it } from 'vitest';
import { TERRAIN } from '../src/engine/data';
import { parseMap, type AdvancedRule } from '../src/engine/rules';
import type { Scenario } from '../src/engine/types';
import { annihilationVersion } from '../src/scenario/annihilation';
import { BATTLES, TUTORIAL } from '../src/scenario/index';
import { ruledVersion } from '../src/scenario/ruleBalance';

/** The battle under every mix of the rules that change its armies, and until one army is destroyed. */
function versions(sc: Scenario): [string, Scenario][] {
  const rules: AdvancedRule[] = ['zoc', 'flanking', 'reprisal', 'ammo'];
  const mixes = Array.from({ length: 16 }, (_, i) => rules.filter((_, k) => (i >> k) & 1));
  const usual = mixes.map((advanced): [string, Scenario] => [advanced.join('+') || 'no rules', ruledVersion({ ...sc, advanced })]);
  return sc.tutorial ? usual : [...usual, ['annihilation', annihilationVersion(sc)], ['annihilation+reprisal', annihilationVersion(sc, true)]];
}

const twice = (list: string[]) => list.filter((v, i) => list.indexOf(v) !== i);

describe.each([TUTORIAL, ...BATTLES].map((sc) => [sc.id, sc] as const))('%s', (_, sc) => {
  it('has a map that fits the board', () => {
    expect(() => parseMap(sc)).not.toThrow();
    expect(sc.width).toBeLessThanOrEqual(22);
    expect(sc.height).toBeLessThanOrEqual(15);
  });

  it('starts every unit on ground it can stand on, on a tile of its own, at no more than full strength', () => {
    const wrong = new Set<string>();
    for (const [name, v] of versions(sc)) {
      const ground = parseMap(v);
      for (const u of twice(v.units.map((u) => `${u.x},${u.y}`))) wrong.add(`${name}: two units at ${u}`);
      for (const u of v.units) if (!isFinite(TERRAIN[ground[u.y][u.x]].cost[u.type])) wrong.add(`${name}: ${u.id} in ${ground[u.y][u.x]}`);
      for (const u of [...v.units, ...v.reinforcements.flatMap((r) => r.units)]) if (!((u.hp ?? 100) > 0 && (u.hp ?? 100) <= 100)) wrong.add(`${name}: ${u.id} at strength ${u.hp}`);
    }
    expect([...wrong]).toEqual([]);
  });

  it('names units, people and objectives that are there', () => {
    const extra = sc.edge ? [sc.edge.union.unit.id, sc.edge.confederate.unit.id] : [];
    const units = [...sc.units.map((u) => u.id), ...sc.reinforcements.flatMap((r) => r.units.map((u) => u.id)), ...extra];
    expect(twice(units)).toEqual([]);
    expect(twice(sc.events.map((e) => e.id))).toEqual([]);
    expect(twice(sc.characters.map((c) => c.id))).toEqual([]);
    const named = [...sc.characters.flatMap((c) => c.units ?? []), ...Object.keys(sc.history?.units ?? {}), ...Object.keys(sc.cutOff ?? {}), ...(sc.flagship ? [sc.flagship.unit] : [])];
    expect(named.filter((id) => !units.includes(id))).toEqual([]);
    for (const o of sc.objectives) expect(sc.map[o.y]?.[o.x], o.name).toBeDefined();
  });
});

it('a single unit can start weaker in one mix of rules, and only there', () => {
  const perryville = BATTLES.find((b) => b.id === 'perryville-1862')!;
  const wharton = (advanced: AdvancedRule[]) => {
    const { units } = ruledVersion({ ...perryville, advanced });
    const hp = (id: string) => units.find((u) => u.id === id)!.hp!;
    // the cavalry on the other flank starts at the same strength, and shows what the whole side's handicap is
    return hp('c_wharton') / hp('c_wheeler');
  };
  expect(wharton(['contested', 'flanking', 'reprisal'])).toBeCloseTo(0.725, 1);
  for (const rules of [['contested'], ['contested', 'reprisal'], ['contested', 'flanking'], ['contested', 'zoc', 'flanking', 'reprisal']] as AdvancedRule[][]) expect(wharton(rules)).toBe(1);
});
