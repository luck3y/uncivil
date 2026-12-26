import { describe, expect, it } from 'vitest';
import { UNIT_STATS } from '../src/engine/data';
import { createGame, manhattan, terrainAt } from '../src/engine/rules';
import { MALVERN_HILL } from '../src/scenario/malvernhill';

describe('Malvern Hill', () => {
  it('starts the sharpshooters fresh, in a farmhouse, where nobody can charge them on the first turn', () => {
    const s = createGame(MALVERN_HILL, 1);
    const berdan = s.units.find((u) => u.id === 'u_berdan')!;
    expect(berdan.hp).toBe(100);
    expect(terrainAt(s, berdan.x, berdan.y)).toBe('house');
    for (const u of s.units.filter((v) => v.side === 'confederate')) expect(manhattan(u, berdan)).toBeGreaterThan(UNIT_STATS[u.type].move + UNIT_STATS[u.type].maxRange);
  });

  it('sends the Confederate guns forward with the main attack', () => {
    const order = (id: string) => MALVERN_HILL.units.find((u) => u.id === id)!.order as { untilTurn?: number };
    expect([order('c_pegram').untilTurn, order('c_poague').untilTurn]).toEqual([6, 6]);
    expect(order('c_gordon').untilTurn).toBe(6);
  });
});
