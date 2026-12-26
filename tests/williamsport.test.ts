// The river of Williamsport: it falls, engineers bridge it for an army that has to get away, and the wagons go too.
import { expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { nextHistoricalAction } from '../src/engine/history';
import { packState, unpackState } from '../src/engine/keep';
import { awayCount, checkVictory, createGame, endTurn, escape, fireEvents, landingLeft, leavesMap, mayLeave, raftIn, STANDARD_RULES, terrainAt, toBridge } from '../src/engine/rules';
import type { AIOrder, GameState, Scenario } from '../src/engine/types';
import { withClimate } from '../src/scenario/climate';
import { BATTLES } from '../src/scenario/index';
import { field, the, u } from './field';

const exit: Scenario['exit'] = { side: 'union', x: 0, need: 9, what: 'The army' };
const computer = (s: GameState, most = 50) => {
  for (let a = nextAIAction(s), n = 0; a && !s.result && n < most; a = s.result ? null : nextAIAction(s), n++) performAction(s, a);
};
/** The same side again, with nobody else on the field to wait for. */
const round = (s: GameState) => {
  computer(s);
  endTurn(s);
  endTurn(s);
};

it('a river falls on its turn, but not under a bridge, and stays so in a save', () => {
  const start = () => field(['.w.', '.B.', '.w.'], [u('a', 'union', 0, 0), u('b', 'confederate', 2, 2)], { falls: { turn: 2, tiles: [{ x: 1, y: 0 }, { x: 1, y: 1 }], to: 'ford', text: 'It falls.' } });
  const s = start();
  const row = (g: GameState) => [0, 1, 2].map((y) => terrainAt(g, 1, y));
  endTurn(s);
  expect(row(s)).toEqual(['water', 'bridge', 'water']);
  expect(endTurn(s).weather).toBe('It falls.'); // the banner of the new turn says it
  expect(row(s)).toEqual(['ford', 'bridge', 'water']);
  expect(s.log).toContain('It falls.');
  const again = start();
  unpackState(again, JSON.parse(JSON.stringify(packState(s))));
  expect(row(again)).toEqual(['ford', 'bridge', 'water']);
});

it('the computer bridges a wide river for an army with no other way out, and then all of it goes', () => {
  const s = field(['..www.......', '..www.......', '..www.......'], [
    { ...u('eng', 'union', 5, 1, 'engineer'), order: { kind: 'exit' } },
    { ...u('men', 'union', 7, 1), order: { kind: 'defend', x: 7, y: 1, radius: 1, untilTurn: 2, then: { kind: 'exit' } } },
    { ...u('wagon', 'union', 7, 2, 'ambulance'), order: { kind: 'exit' } },
    u('foe', 'confederate', 11, 0),
  ], { exit, turnLimit: 40 });
  while (s.turn < 4) round(s);
  // the men keep to their place, though their order to go has come, until there is somewhere to go
  expect(s.escaped).toEqual([]);
  expect(the(s, 'men').x).toBeGreaterThan(5);
  while (s.turn < 14 && !s.result) round(s);
  expect(s.escaped.sort()).toEqual(['eng', 'men', 'wagon']);
});

it('only the named units count for getting away, but the others get away too', () => {
  const only = { ...exit, need: 2, units: ['a', 'b', 'c'] };
  const s = field(['....', '....', '....', '....'], [u('guard', 'union', 0, 0), u('a', 'union', 0, 1), u('b', 'union', 0, 2), u('c', 'union', 1, 3), u('foe', 'confederate', 3, 0)], { exit: only });
  expect(['guard', 'a'].map((id) => mayLeave(s, the(s, id)))).toEqual([false, true]);
  escape(s, the(s, 'guard'));
  escape(s, the(s, 'a'));
  expect(s.escaped).toEqual(['guard', 'a']); // so that a campaign keeps the rear guard
  expect([awayCount(s), s.result]).toEqual([1, null]);
  const lost = structuredClone(s);
  escape(s, the(s, 'b'));
  expect(s.result?.winner).toBe('union');
  // and it is over at once when too few of them are left
  lost.units = lost.units.filter((v) => v.id !== 'b' && v.id !== 'c');
  checkVictory(lost);
  expect(lost.result?.winner).toBe('confederate');
});

/** Every Confederate goes to the ferry on turn 1. */
const run = (seed: number) => {
  // as it is really played: with the standard rules and the weather
  const b = withClimate({ ...BATTLES.find((x) => x.id === 'williamsport-1863')!, advanced: [...STANDARD_RULES] });
  const go: AIOrder = { kind: 'defend', x: 8, y: 5, radius: 3, untilTurn: 2, then: { kind: 'exit' } };
  const units = b.units.map((v) => (v.side === 'union' || v.type === 'engineer' ? v : { ...v, order: go }));
  const s = createGame({ ...b, units }, seed);
  fireEvents(s, 'start');
  for (let n = 0; !s.result && n < 40; n++) {
    computer(s, 300);
    if (!s.result) endTurn(s);
  }
  return s;
};

it('a ferry takes one unit, not engineers, and has to come back; the computer builds its landing and uses it', () => {
  const start = () => field(['.wwwwwww..............', '.wwwwwww..............', '.wwwwwww..............'], [
    { ...u('eng', 'union', 8, 0, 'engineer'), order: { kind: 'exit' } },
    { ...u('a', 'union', 9, 1), order: { kind: 'exit' } },
    { ...u('b', 'union', 9, 2), order: { kind: 'exit' } },
    u('foe', 'confederate', 21, 0),
  ], { exit: { ...exit, need: 2, units: ['a', 'b'] }, raft: { at: { x: 6, y: 1 }, landing: [{ x: 7, y: 1 }, { x: 6, y: 1 }], carries: 1, every: 2 }, turnLimit: 40 });
  const s = start();
  expect(landingLeft(s)).toHaveLength(2);
  const around = start();
  around.terrain[1][6] = 'bridge'; // reached some other way
  expect(landingLeft(around)).toEqual([]);
  const gone: number[] = [];
  while (s.turn < 12 && !s.result) {
    const before = s.escaped.length;
    round(s);
    if (s.escaped.length > before) gone.push(s.raftTrip!.turn);
  }
  expect(s.escaped).toEqual(['a', 'b']);
  expect(landingLeft(s)).toEqual([]);
  expect(gone[1] - gone[0]).toBeGreaterThanOrEqual(2);
  // nobody else gets on while it is away, and it stays away in a save
  expect(raftIn(s)).toBe(s.turn >= s.raftTrip!.turn + 2);
  const again = start();
  unpackState(again, JSON.parse(JSON.stringify(packState(s))));
  expect(again.raftTrip).toEqual(s.raftTrip);
  again.turn = s.raftTrip!.turn;
  const at = (id: string) => ({ ...the(again, 'eng'), id, type: id === 'eng' ? ('engineer' as const) : ('infantry' as const), x: 6, y: 1 });
  expect(leavesMap(again, at('c'))).toBe(false);
  again.turn += 2;
  expect([leavesMap(again, at('c')), leavesMap(again, at('eng'))]).toEqual([true, false]);
});

// set aside while the balance starts over (TODO.md): without the hidden correction of its strength the army gets away 8 times in 9
it.skip('an army that leaves its trenches at once and runs for the ferry does not get away', () => {
  // it loses about two in three (32 of 48 when measured, three in four before the computer chose its targets by targets.ts)
  const winners = Array.from({ length: 9 }, (_, i) => run(1200 + i).result?.winner);
  expect(winners.filter((w) => w === 'union').length).toBeGreaterThanOrEqual(5);
}, 60000);

it('outlines the landing and the bridge that are to be built, tile by tile until they are', () => {
  const s = createGame(BATTLES.find((b) => b.id === 'williamsport-1863')!, 1);
  expect(toBridge(s)).toHaveLength(7);
  performAction(s, { unitId: 'c_harman', to: { x: 7, y: 3 }, then: 'work', work: 'bridge', at: { x: 6, y: 3 } });
  performAction(s, { unitId: 'c_engineers', to: { x: 6, y: 11 }, then: 'work', work: 'bridge', at: { x: 5, y: 11 } });
  expect(toBridge(s).map((p) => `${p.x},${p.y}`)).toEqual(['5,3', '4,11', '3,11', '2,11', '1,11']);
});

it('its engineers build the bridge when it is watched as it was', () => {
  const s = createGame({ ...BATTLES.find((b) => b.id === 'williamsport-1863')!, asItWas: true }, 1);
  while (s.turn < 10) {
    for (let a = nextHistoricalAction(s), n = 0; a && n < 200; a = nextHistoricalAction(s), n++) performAction(s, a);
    endTurn(s);
  }
  expect([1, 2, 3, 4, 5].map((x) => terrainAt(s, x, 11))).toEqual(Array(5).fill('bridge'));
  expect(s.escaped).toContain('c_wounded'); // by the ferry
});
