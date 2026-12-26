import { describe, expect, it } from 'vitest';
import { TERRAIN } from '../src/engine/data';
import { ADVANCED_RULES, attackRange, canFireAt, createGame, endTurn, getUnit, manhattan, parseMap, STANDARD_RULES } from '../src/engine/rules';
import type { Scenario } from '../src/engine/types';
import { annihilationVersion } from '../src/scenario/annihilation';
import { COMMANDS, everyUnit } from '../src/scenario/command';
import { BATTLES, TUTORIAL } from '../src/scenario/index';

/** The battle by the standard rules, by all of them, and until one army is destroyed. */
function versions(sc: Scenario): [string, Scenario][] {
  const usual: [string, Scenario][] = [['standard', { ...sc, advanced: [...STANDARD_RULES] }], ['every rule', { ...sc, advanced: ADVANCED_RULES.map((r) => r.id) }]];
  return sc.tutorial ? usual : [...usual, ['annihilation', annihilationVersion(sc)]];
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

  it('never puts two units on one tile, with a bonus from the campaign or with those that arrive', () => {
    const shared = new Set<string>();
    for (const [name, v] of versions(sc).slice(0, 2)) {
      const s = createGame(v, 1, sc.edge ? [sc.edge.union.unit, sc.edge.confederate.unit] : []);
      for (let i = 0; i < 60 && !s.result; i++) {
        for (const at of twice(s.units.map((u) => `${u.x},${u.y}`))) shared.add(`${name}, turn ${s.turn}: ${at}`);
        for (const u of s.units) if (!isFinite(TERRAIN[s.terrain[u.y][u.x]].cost[u.type])) shared.add(`${name}: ${u.id} cannot stand at ${u.x},${u.y}`);
        endTurn(s);
      }
    }
    expect([...shared]).toEqual([]);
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

  it('has a commander for every unit', () => {
    const units = [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)].map((u) => u.id);
    const led = COMMANDS[sc.id].flatMap(everyUnit);
    expect(units.filter((id) => !led.includes(id)), 'under nobody').toEqual([]);
  });

  it.runIf(sc.history)('knows where every unit went that day', () => {
    const units = [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)].map((u) => u.id);
    expect(units.filter((id) => !sc.history!.units[id]), 'no historical track').toEqual([]);
  });
});

it('starts the armies as the battle says, whatever the rules', () => {
  // there is no hidden correction of anybody's strength: it all has to be in the battle's own file
  for (const sc of BATTLES) {
    const asWritten = Object.fromEntries(sc.units.map((u) => [u.id, u.hp ?? 100]));
    for (const [name, v] of versions(sc)) expect(Object.fromEntries(createGame(v, 1).units.filter((u) => u.id in asWritten).map((u) => [u.id, u.hp])), `${sc.title}, ${name}`).toEqual(asWritten);
  }
});

describe('the lessons of the tutorial', () => {
  const { steps, enemy } = TUTORIAL.tutorial!;
  const shots = steps.flatMap(({ title, task }) => ('unit' in task && task.target ? [[title, task.unit, task.to, task.target] as const] : []));

  it.each(shots)('%s: the target can be hit from there', (_title, id, to, targetId) => {
    const state = createGame({ ...TUTORIAL, units: [...TUTORIAL.units, ...TUTORIAL.reinforcements.flatMap((r) => r.units)] }, 1);
    const [unit, target] = [getUnit(state, id)!, getUnit(state, targetId)!];
    // where the target is by then: where it began, or where the script has sent it
    const places = [{ x: target.x, y: target.y }, ...Object.values(enemy).flat().filter((a) => a.unitId === targetId).map((a) => a.to)];
    const { min, max } = attackRange(state, unit, to);
    expect(places.some((p) => manhattan(to, p) >= min && manhattan(to, p) <= max && canFireAt(state, unit, to, p))).toBe(true);
  });
});
