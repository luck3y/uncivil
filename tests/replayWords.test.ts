// What the Replays screen says a battle was fought under.
import { expect, it, vi } from 'vitest';
import { createGame, STANDARD_RULES } from '../src/engine/rules';
import { Recorder, type HowFought } from '../src/replay';
import { findBattle } from '../src/scenario/index';

vi.mock('phaser', () => ({}));
const { findReplays, foughtUnder } = await import('../src/ui/replayWords');

const battle = findBattle('antietam-1862')!;
const replay = (how: Partial<HowFought>) => new Recorder(createGame(battle, 5), { battle: battle.id, mode: 'union', annihilation: false, advanced: [...STANDARD_RULES], build: 'test', ...how }).replay;

it('says so when there was nothing special', () => {
  expect(foughtUnder(replay({}))).toEqual(['A single battle, not in a campaign', 'Advanced rules: none']);
});

it('names the campaign, the bonus unit and the advanced rules', () => {
  const { unit } = battle.edge!.union;
  const r = replay({ campaign: 'Army of the Potomac II', extra: [unit], advanced: [...STANDARD_RULES, 'flanking', 'veterans', 'evalbar'] });
  expect(foughtUnder(r)).toEqual(['Campaign: Army of the Potomac II', `Bonus unit: ${unit.name} (Union)`, 'Advanced rules: Flanking, Veteran brigades']);
  expect(findReplays([r, replay({})], 'flanking')).toEqual([r]);
});

it('tells which standard rules were off, and that a campaign gave no unit', () => {
  expect(foughtUnder(replay({ campaign: 'C', advanced: ['contested', 'dismount'] }))).toEqual(['Campaign: C', 'No bonus unit', 'Advanced rules: none', 'Standard rules not in use: One reprisal a turn']);
});
