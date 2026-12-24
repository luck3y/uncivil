// The computer fights a battle against itself, and after every order the battle is checked for anything impossible.

import { expect } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { CAPTURE_POINTS, TERRAIN } from '../src/engine/data';
import { packState, unpackState } from '../src/engine/keep';
import { ADVANCED_RULES, createGame, endTurn, fireEvents, STANDARD_RULES, type AdvancedRule } from '../src/engine/rules';
import type { GameState, Scenario, ScenarioEvent } from '../src/engine/types';
import { endOf, Recorder } from '../src/replay';
import { replayOk } from '../src/replays';
import { withClimate } from '../src/scenario/climate';
import { annihilationVersion } from '../src/scenario/annihilation';
import { ruledVersion } from '../src/scenario/ruleBalance';

export type Kind = 'standard' | 'every rule' | 'annihilation';
export const KINDS: Kind[] = ['standard', 'every rule', 'annihilation'];
const rulesOf = (kind: Kind): AdvancedRule[] => (kind === 'every rule' ? ADVANCED_RULES.map((r) => r.id) : [...STANDARD_RULES]);

/** The battle as BattleScene starts it, or as it did before the weather changed. */
export function start(plain: Scenario, kind: Kind, seed: number, weather = true): GameState {
  const advanced = rulesOf(kind);
  const sc = weather ? withClimate(plain) : plain;
  return createGame(kind === 'annihilation' ? { ...annihilationVersion(sc, true), advanced } : ruledVersion({ ...sc, advanced }), seed);
}

/** What is wrong with a battle as it stands, or nothing. */
function wrong(s: GameState): string[] {
  const out: string[] = [];
  const at = new Map<string, string>();
  for (const v of s.units) {
    const here = `${v.x},${v.y}`;
    if (!Number.isInteger(v.hp) || v.hp <= 0 || v.hp > 100) out.push(`${v.id} has strength ${v.hp}`);
    const ground = s.terrain[v.y]?.[v.x];
    if (!ground) out.push(`${v.id} is off the map at ${here}`);
    else if (!isFinite(TERRAIN[ground].cost[v.type])) out.push(`${v.id} (${v.type}) stands in ${ground} at ${here}`);
    if (at.has(here)) out.push(`${v.id} and ${at.get(here)} both stand at ${here}`);
    at.set(here, v.id);
  }
  if (new Set(s.units.map((v) => v.id)).size !== s.units.length) out.push('two units have the same id');
  for (const o of s.objectives) if (!(o.capturePoints >= 0 && o.capturePoints <= CAPTURE_POINTS)) out.push(`${o.name} has ${o.capturePoints} points`);
  return out;
}

/** The conversation of an event can be held: it has words, and everyone in it is somebody. */
function talk(s: GameState, events: ScenarioEvent[]) {
  for (const e of events)
    for (const l of typeof e.lines === 'function' ? e.lines(s) : e.lines) {
      expect(l.text, `a line in ${e.id}`).toBeTruthy();
      expect(s.scenario.characters.some((c) => c.id === l.speaker), `${l.speaker}, who speaks in ${e.id}`).toBe(true);
    }
}

/** What matters of how a battle stands, to compare two. */
export const gist = (s: GameState) => ({ result: s.result, turn: s.turn, units: s.units.map((v) => [v.id, v.x, v.y, v.hp] as const).sort((a, b) => a[0].localeCompare(b[0])), owners: s.objectives.map((o) => o.owner) });

/** Fight to the end, and see that it gets there. `after` is called at the start of each side's turn. */
export function playOut(s: GameState, recorder?: Recorder, after?: (turns: number) => void): GameState {
  const most = 2 * (isFinite(s.scenario.turnLimit) ? s.scenario.turnLimit : 200) + 2;
  talk(s, fireEvents(s, 'start'));
  talk(s, fireEvents(s, 'turnStart'));
  let sides = 0;
  for (; !s.result && sides < most; sides++) {
    after?.(sides);
    for (let a = nextAIAction(s), n = 0; a && !s.result; a = s.result ? null : nextAIAction(s)) {
      const did = performAction(s, a);
      recorder?.note(s, 'a', a);
      const where = `turn ${s.turn}, ${s.active}, after ${JSON.stringify(a)}`;
      if (!did.ok) expect.fail(`an order that can't be given: ${where}`);
      const bad = wrong(s);
      if (bad.length) expect.fail(`${bad.join('; ')}: ${where}`);
      if (++n > 200) expect.fail(`the side never finishes: ${where}`);
      talk(s, did.events);
    }
    if (s.result) break;
    const { events } = endTurn(s);
    recorder?.note(s, 'e');
    const bad = wrong(s);
    if (bad.length) expect.fail(`${bad.join('; ')}: at the start of turn ${s.turn}, ${s.active}`);
    talk(s, events);
  }
  expect(s.result, `no end after ${sides} turns of a side`).not.toBeNull();
  return s;
}

/** Fight one battle, replay it, and fight it again from a save made in the middle: all three must end the same. */
export function tryBattle(sc: Scenario, kind: Kind, seed: number) {
  const s = start(sc, kind, seed);
  const recorder = new Recorder(s, { battle: sc.id, mode: 'watch', annihilation: kind === 'annihilation', advanced: rulesOf(kind), build: 'test' });
  let saved = '';
  playOut(s, recorder, (sides) => {
    if (sides === 7) saved = JSON.stringify(packState(s));
  });

  const replay = JSON.parse(JSON.stringify(recorder.finish(s.result, 1))) as unknown;
  if (!replayOk(replay)) expect.fail('the replay is not in order');
  expect(gist(endOf(replay)!), 'the replay').toEqual(gist(s));

  if (!saved) return;
  const again = start(sc, kind, 99);
  unpackState(again, JSON.parse(saved));
  for (let i = 0; !again.result && i < 5000; i++) {
    const a = nextAIAction(again);
    if (a) performAction(again, a);
    else endTurn(again);
  }
  expect(gist(again), 'going on from a save').toEqual(gist(s));
}
