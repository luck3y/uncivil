// The river of Williamsport: it falls, engineers bridge it for an army that has to get away, and the wagons go too.
import { expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { nextHistoricalAction } from '../src/engine/history';
import { packState, unpackState } from '../src/engine/keep';
import { createGame, endTurn, terrainAt } from '../src/engine/rules';
import type { GameState, Scenario } from '../src/engine/types';
import { BATTLES } from '../src/scenario/index';
import { field, the, u } from './field';

const exit: Scenario['exit'] = { side: 'union', x: 0, need: 9, what: 'The army' };
const computer = (s: GameState) => {
  for (let a = nextAIAction(s), n = 0; a && !s.result && n < 50; a = s.result ? null : nextAIAction(s), n++) performAction(s, a);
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

it('its engineers build the bridge when it is watched as it was', () => {
  const s = createGame({ ...BATTLES.find((b) => b.id === 'williamsport-1863')!, asItWas: true }, 1);
  while (s.turn < 7) {
    for (let a = nextHistoricalAction(s), n = 0; a && n < 200; a = nextHistoricalAction(s), n++) performAction(s, a);
    endTurn(s);
  }
  expect([3, 4, 5].map((x) => terrainAt(s, x, 11))).toEqual(['bridge', 'bridge', 'bridge']);
});
