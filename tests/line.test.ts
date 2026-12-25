import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { packState, unpackState } from '../src/engine/keep';
import { drawOn, lineDays, lineLeft, type LineKind, lineOrder, lineStep, waterNear } from '../src/engine/line';
import { marchPath, marchStop } from '../src/engine/march';
import { awaitsOrders, endTurn } from '../src/engine/rules';
import type { GameState, Point, Unit } from '../src/engine/types';
import { field, the, u } from './field';

const at = (p: Point) => `${p.x},${p.y}`;
const row = (y: number, from: number, to: number): Point[] => Array.from({ length: to - from + 1 }, (_, i) => ({ x: from + i, y }));

/** What the engineers do each turn until they stop, at most 30 turns. */
function build(s: GameState, kind: LineKind, tiles: Point[]): string[] {
  the(s, 'eng').line = lineOrder(s, kind, tiles);
  const did: string[] = [];
  for (let i = 0; i < 30; i++) {
    const step = lineStep(s, the(s, 'eng'), !i);
    did.push(step.do === 'work' ? `${kind} ${at(step.at)}` : step.do === 'move' ? `go ${at(step.to)}` : step.do);
    if (step.do === 'done' || step.do === 'halt') break;
    const here = { x: the(s, 'eng').x, y: the(s, 'eng').y };
    const out = performAction(s, step.do === 'work' ? { unitId: 'eng', to: here, then: 'work', work: kind, at: step.at } : { unitId: 'eng', to: step.do === 'move' ? step.to : here, then: 'wait' });
    expect(out.ok).toBe(true);
    if (step.do === 'work') expect(out.work).toBeTruthy(); // what is planned can be done
    endTurn(s);
    endTurn(s);
  }
  return did;
}

const far = u('foe', 'confederate', 11, 5);
const open = Array.from({ length: 6 }, () => '............');
const camp = (more: Parameters<typeof field>[1] = [], map = open) => field(map, [u('eng', 'union', 0, 1, 'engineer'), u('home', 'union', 0, 5), far, ...more], { turnLimit: 99 });

describe('drawing a line', () => {
  it('leaves no gaps, however fast the pointer goes', () => {
    const line = drawOn(drawOn([], { x: 0, y: 0 }), { x: 3, y: 2 });
    expect(line).toHaveLength(6);
    for (let i = 1; i < line.length; i++) expect(Math.abs(line[i].x - line[i - 1].x) + Math.abs(line[i].y - line[i - 1].y)).toBe(1);
  });

  it('takes back what is gone back over', () => {
    const line = drawOn(drawOn([], { x: 0, y: 0 }), { x: 4, y: 0 });
    expect(drawOn(line, { x: 2, y: 0 }).map(at)).toEqual(['0,0', '1,0', '2,0']);
  });

  it('leaves out ground that the work cannot be done on', () => {
    const s = field(['.w=hf.'], [u('eng', 'union', 0, 0, 'engineer'), u('foe', 'confederate', 5, 0)]);
    const dig = lineOrder(s, 'dig', row(0, 0, 5))!.tiles.map(at);
    const logs = lineOrder(s, 'spike', row(0, 0, 5))!.tiles.map(at);
    expect(dig).toContain('4,0'); // trenches in the woods, but no logs
    expect(logs).not.toContain('4,0');
    expect(dig).not.toContain('3,0');
  });
});

describe('a march', () => {
  it('goes past a friend who stands in the way', () => {
    const s = field(['......', 'wwwwww'], [u('me', 'union', 0, 0), u('friend', 'union', 1, 0), u('foe', 'confederate', 5, 0)]);
    const path = marchPath(s, the(s, 'me'), { x: 4, y: 0 })!;
    expect(at(path[marchStop(s, the(s, 'me'), path)])).toBe('3,0');
  });
});

describe('a line of works', () => {
  it('of trenches is dug place by place, and the engineers move along it', () => {
    const s = camp();
    const did = build(s, 'dig', row(1, 0, 5));
    expect(row(1, 0, 5).every((p) => s.terrain[p.y][p.x] === 'works')).toBe(true);
    expect(did.at(-1)).toBe('done');
    expect(did.filter((d) => d.startsWith('go')).length).toBeLessThanOrEqual(2); // three places from each stop
  });

  it('of logs is set from beside it, also where the engineers stood', () => {
    const s = camp();
    expect(build(s, 'spike', row(1, 0, 4)).at(-1)).toBe('done');
    expect(row(1, 0, 4).every((p) => s.terrain[p.y][p.x] === 'spikes')).toBe(true);
  });

  it('is done on the turns that were promised', () => {
    const s = camp();
    the(s, 'eng').line = lineOrder(s, 'dig', row(1, 2, 8));
    const days = lineDays(s, the(s, 'eng'));
    expect(s.terrain[1][2]).toBe('plain'); // only an estimate
    const did = build(s, 'dig', row(1, 2, 8));
    for (const [k, day] of days) expect(did[day]).toBe(`dig ${k}`);
    expect(days.size).toBe(7);
  });

  it('is dug under friends, but logs wait until they have gone', () => {
    const friend = { ...u('friend', 'union', 2, 1) };
    expect(build(camp([friend]), 'dig', row(1, 1, 3)).at(-1)).toBe('done');
    const s = camp([friend]);
    const did = build(s, 'spike', row(1, 1, 3));
    expect(did.at(-1)).toBe('wait');
    expect([1, 2, 3].map((x) => s.terrain[1][x])).toEqual(['spikes', 'plain', 'spikes']);
  });

  it('stops when the enemy is near: no more moves within 3 tiles of him, and no work beside him', () => {
    const foe = (x: number) => camp([u('raider', 'confederate', x, 1)]);
    const s = foe(3);
    the(s, 'eng').line = lineOrder(s, 'dig', row(1, 0, 2));
    expect(lineStep(s, the(s, 'eng'))).toMatchObject({ do: 'work' });
    the(s, 'eng').line = lineOrder(s, 'dig', row(4, 0, 2));
    expect(lineStep(s, the(s, 'eng'))).toMatchObject({ do: 'halt' });
    expect(lineStep(s, the(s, 'eng'), true)).toMatchObject({ do: 'move' }); // the player has seen him, and says so
    const beside = foe(1);
    the(beside, 'eng').line = lineOrder(beside, 'dig', row(1, 0, 2));
    expect(lineStep(beside, the(beside, 'eng'))).toMatchObject({ do: 'halt' });
  });

  it('ends where there is no way to it', () => {
    const s = camp([], ['............', '............', 'wwwwwwwwwwww', '............', '............', '............']);
    expect(build(s, 'dig', row(4, 3, 5))).toEqual(['halt']);
  });

  describe('that is a bridge', () => {
    const river = ['....wwww....', '....wwww....', '....wwww....', '............', '............', '............'];
    const from = (x: number, more: Parameters<typeof field>[1] = []) => field(river, [u('eng', 'union', x, 1, 'engineer'), u('home', 'union', 0, 5), far, ...more], { turnLimit: 99 });
    // from bank to bank: the land at both ends is left out
    const across = row(1, 3, 8);

    it('is laid tile by tile from the bank, each a turn after stepping onto the last', () => {
      const s = from(3);
      s.units.find((v) => v.id === 'eng')!.line = lineOrder(s, 'bridge', across);
      const days = lineDays(s, the(s, 'eng'));
      expect(build(s, 'bridge', across)).toEqual(['bridge 4,1', 'go 4,1', 'bridge 5,1', 'go 5,1', 'bridge 6,1', 'go 6,1', 'bridge 7,1', 'done']);
      expect([...days]).toEqual([['4,1', 0], ['5,1', 2], ['6,1', 4], ['7,1', 6]]);
    });

    it('can be drawn from the far bank, and ordered before they are at the water', () => {
      const did = build(from(0), 'bridge', [...across].reverse());
      expect(did[0]).toMatch(/^go/);
      expect(did.at(-1)).toBe('done');
    });

    it('waits while a friend stands at its end, and goes on when he has left', () => {
      const s = from(3, [u('friend', 'union', 4, 1)]);
      s.terrain[1][4] = 'bridge';
      expect(build(s, 'bridge', across).slice(0, 2)).toEqual(['wait', 'wait']);
      s.units = s.units.filter((v) => v.id !== 'friend');
      expect(build(s, 'bridge', across).at(-1)).toBe('done');
    });

    it('is offered only near water', () => {
      expect(waterNear(from(0), { x: 0, y: 1 })).toBe(true);
      expect(waterNear(camp(), { x: 0, y: 1 })).toBe(false);
    });
  });

  it('is an order: the engineers are not among those still to act, and a saved battle keeps it', () => {
    const s = camp();
    const eng = (): Unit => the(s, 'eng');
    expect(awaitsOrders(s, eng())).toBe(true);
    eng().line = lineOrder(s, 'spike', row(1, 1, 3));
    expect(awaitsOrders(s, eng())).toBe(false);
    const again = camp();
    unpackState(again, packState(s));
    expect(lineLeft(again, the(again, 'eng').line!)).toEqual(row(1, 1, 3));
  });
});
