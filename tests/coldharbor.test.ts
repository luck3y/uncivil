// Cold Harbor: from a turn on, infantry can dig itself in.
import { expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { workTiles } from '../src/engine/works';
import { field, the, u } from './field';

const start = () => field(['.....', '.....'], [u('a', 'union', 0, 0), u('guns', 'union', 0, 1, 'artillery'), u('foe', 'confederate', 4, 0)], { allDig: 2 });

it('infantry digs only from that turn on, only where it stands, and only if it has not moved', () => {
  const s = start();
  const can = (id: string, x = the(s, id).x) => workTiles(s, the(s, id), { x, y: the(s, id).y }, 'dig');
  expect(can('a')).toEqual([]);
  s.turn = 2;
  expect(can('a')).toEqual([{ x: 0, y: 0 }]);
  expect([can('a', 1), can('guns'), workTiles(s, the(s, 'a'), { x: 0, y: 0 }, 'spike')]).toEqual([[], [], []]);
  expect(performAction(s, { unitId: 'a', to: { x: 0, y: 0 }, then: 'work', work: 'dig', at: { x: 0, y: 0 } }).ok).toBe(true);
  expect([s.terrain[0][0], the(s, 'a').acted]).toEqual(['works', true]);
  the(s, 'a').acted = the(s, 'a').moved = false;
  expect(can('a')).toEqual([]);
});

it('the computer has men dig who hold their ground near the enemy', () => {
  const hold = (id: string, side: 'union' | 'confederate', x: number) => ({ ...u(id, side, x, 0), order: { kind: 'hold' as const, radius: 0 } });
  const s = field(['.....'], [hold('a', 'union', 0), hold('foe', 'confederate', 4)], { allDig: 1 });
  expect(nextAIAction(s)).toMatchObject({ unitId: 'a', then: 'work', work: 'dig' });
});
