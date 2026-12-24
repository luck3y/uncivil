import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { crabTurn, liveCrabs, spawnCrab } from '../src/engine/crab';
import { createGame, endTurn } from '../src/engine/rules';
import type { GameState } from '../src/engine/types';
import { endOf, Player, Recorder, turnAt, turnOver, turnsOf, type Replay } from '../src/replay';
import { withClimate } from '../src/scenario/climate';
import { findBattle } from '../src/scenario/index';

/** Glorieta fought by the computer to the end, with a crab that comes up in turn 3 if asked for. */
function fought(crab = false): Replay {
  const state = createGame(withClimate(findBattle('glorieta-1862')!), 5);
  const rec = new Recorder(state, { battle: 'glorieta-1862', mode: 'watch', annihilation: false, advanced: [], build: 'test' });
  while (!state.result && state.units.length) {
    if (crab && state.turn === 3 && !state.crabbed) {
      spawnCrab(state);
      rec.note(state, 'c');
    }
    const action = nextAIAction(state);
    if (action) {
      const was = structuredClone(action);
      performAction(state, action);
      rec.note(state, 'a', was);
      continue;
    }
    for (const c of liveCrabs(state)) {
      crabTurn(state, c);
      rec.note(state, 't');
    }
    endTurn(state);
    rec.note(state, 'e');
  }
  return rec.finish(state.result, 1);
}

const plain = (s: GameState | null) => JSON.stringify({ ...s, scenario: undefined });

describe.each([['a battle', false], ['a battle with a crab', true]])('skipping in a replay of %s', (_, crab) => {
  const replay = fought(crab);
  const turns = turnsOf(replay);

  it('gets to every turn as it began', () => {
    expect(turns.length).toBe(replay.turn);
    turns.forEach((step, i) => {
      const player = new Player(replay);
      const state = player.begin()!;
      player.skipTo(state, step);
      expect([player.at, state.turn, state.active]).toEqual([step, i + 1, state.scenario.firstSide]);
    });
  });

  it('ends as the battle did, wherever it goes on from', () => {
    const end = plain(endOf(replay));
    for (const part of [0.1, 0.35, 0.5, 0.8]) {
      const player = new Player(replay);
      const state = player.begin()!;
      player.skipTo(state, Math.round(replay.steps.length * part));
      expect(state.result).toBeNull();
      player.skipTo(state, replay.steps.length);
      expect(plain(state)).toBe(end);
    }
  });

  it('never stops in the middle of the turn of the crabs', () => {
    for (let step = 0; step <= replay.steps.length; step++) {
      const player = new Player(replay);
      player.skipTo(player.begin()!, step);
      if (player.next === 't') expect(replay.steps[player.at - 1][0]).not.toBe('t');
    }
  });
});

it('the buttons of the bar go to the start of this turn, the one before and the next', () => {
  const turns = [0, 20, 40];
  expect([0, 19, 20, 59].map((at) => turnAt(turns, at))).toEqual([1, 1, 2, 3]);
  expect([30, 21, 5, 1].map((at) => turnOver(turns, 60, at, -1))).toEqual([20, 0, 0, 0]);
  expect([0, 20, 45].map((at) => turnOver(turns, 60, at, 1))).toEqual([20, 40, 60]);
});
