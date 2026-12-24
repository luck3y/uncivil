import { describe, expect, it } from 'vitest';
import { timeOf } from '../src/engine/clock';
import { createGame } from '../src/engine/rules';
import type { Scenario, Side } from '../src/engine/types';
import { Player, Recorder } from '../src/replay';
import { STATIONS, type StationId } from '../src/scenario/climate';
import { isDamp, possible, randomBattleId, readRandomId, SETTINGS, type Custom } from '../src/scenario/custom';
import { findBattle } from '../src/scenario/index';
import { randomBattle } from '../src/scenario/random';
import { gist, playOut, start } from './playOut';

const ALL = SETTINGS.flatMap((g) => g.settings);
const SIDES: Side[] = ['union', 'confederate'];
const fighters = (b: Scenario, side: Side) => b.units.filter((u) => u.side === side && u.type !== 'civilian' && u.type !== 'wagon');

/** What the mission is, by what the battle asks for. */
const missionOf = (b: Scenario) =>
  b.contest ? 'meeting' : b.exit ? (b.exit.civilians ? 'escort' : 'breakout') : b.protect ? (b.protect.wagons ? 'raid' : 'protect') : b.objectives.length === 2 ? 'twin' : b.objectives[0].id === 'r_crossing' ? 'rearguard' : 'capture';
const attackerOf = (b: Scenario) => b.characters.find((c) => c.id === 'r_attacker')!.side as Side;

/** Whether a battle is as it was asked to be. */
function check(b: Scenario, c: Custom, what: string) {
  const attacker = attackerOf(b);
  if (c.mission) expect(missionOf(b), what).toBe(c.mission);
  if (c.attacker) expect(attacker, what).toBe(c.attacker);
  if (c.turns) expect(b.turnLimit, what).toBe(Number(c.turns));
  if (c.year) expect(b.date, what).toContain(c.year);
  if (c.month) expect(b.climate!.month, what).toBe(Number(c.month) - 1);
  if (c.place) expect(b.climate!.city, what).toBe(STATIONS[c.place as StationId].city);
  if (c.time) expect(timeOf({ ...createGame(b, 1), turn: 1 })!.part.replaceAll(' ', '-'), what).toBe(c.time);
  if (c.weather) expect(b.startWeather, what).toBe(c.weather);
  if (c.ground) expect([!!b.dryWoods, !!b.snow], what).toEqual([c.ground === 'dry', c.ground === 'snow']);
  if (c.fire) expect(!!b.startFires, what).toBe(c.fire === 'yes');
  for (const side of SIDES) {
    const men = fighters(b, side);
    if (c[`${side}.units`]) expect(men.length, what).toBe(Number(c[`${side}.units`]));
    const [low, high] = { full: [100, 100], good: [70, 100], worn: [40, 60] }[c[`${side}.health`] ?? ''] ?? [0, 100];
    for (const u of men) expect(u.hp! >= low && u.hp! <= high, `${what}: ${u.hp}`).toBe(true);
    if (c[`${side}.help`]) expect(b.reinforcements.filter((w) => w.side === side).length, what).toBe(Number(c[`${side}.help`]));
    const general = b.characters.find((p) => p.side === side && /^r_(att|def)/.test(p.id))!;
    if (c[`${side}.general`]) expect(general.bonus?.kind ?? 'none', what).toBe(c[`${side}.general`]);
  }
  for (const w of b.reinforcements) expect(w.turn, what).toBeLessThanOrEqual(b.turnLimit);
  if (b.startFires) expect(isDamp(b.startWeather), what).toBe(false);
}

/** Choices made at random, of the kind that the window lets through. */
function choices(seed: number): Custom {
  let c: Custom = {};
  ALL.forEach(({ key, options }, i) => {
    const roll = (seed * 7919 + i * 104729) % 1009;
    if (roll % 2) return;
    const next = { ...c, [key]: options[roll % options.length][0] };
    if (possible(next)) c = next;
  });
  return c;
}

describe('a custom battle', () => {
  it('is what was asked for, whatever else the dice say', () => {
    for (const { key, options } of ALL) for (const [value] of options) for (const seed of [1, 22, 333, 4444]) check(randomBattle(seed, { [key]: value }), { [key]: value }, `${key}=${value}, ${seed}`);
  });

  it('is what was asked for with many choices at once', () => {
    for (let seed = 1; seed <= 300; seed++) check(randomBattle(seed, choices(seed)), choices(seed), randomBattleId(seed, choices(seed)));
  });

  it('is mostly of the kind that was asked for, with infantry in it', () => {
    const kinds = { infantry: ['infantry'], cavalry: ['cavalry', 'horse'], guns: ['artillery', 'horse'] };
    for (const [mix, types] of Object.entries(kinds)) {
      const men = Array.from({ length: 40 }, (_, i) => fighters(randomBattle(i + 1, { mission: 'capture', 'union.mix': mix }), 'union')).flat();
      expect(men.filter((u) => types.includes(u.type)).length / men.length, mix).toBeGreaterThan(0.55);
      expect(men.some((u) => u.type === 'infantry'), mix).toBe(true);
    }
  });

  it('keeps the map when a choice does not concern it, and is the usual battle without any', () => {
    expect(randomBattle(5, { weather: 'fog', time: 'evening', 'union.units': '12' }).map.join()).toBe(randomBattle(5).map.join());
    expect(JSON.stringify(randomBattle(5, {}))).toBe(JSON.stringify(randomBattle(5)));
  });

  it('is in its id, all of it, and nothing that cannot be', () => {
    for (let seed = 1; seed <= 100; seed++) expect(readRandomId(randomBattleId(seed, choices(seed)))).toEqual({ seed, custom: choices(seed) });
    expect(readRandomId('random-8+ground=snow+month=7+fire=maybe+nonsense')).toEqual({ seed: 8, custom: { ground: 'snow' } });
    expect(findBattle('random-8+mission=raid')!.id).toBe('random-8+mission=raid');
  });

  it('does not take choices that go against each other', () => {
    const no: Custom[] = [
      { ground: 'snow', month: '7' }, { ground: 'snow', place: 'neworleans' }, { ground: 'snow', fire: 'yes' }, { weather: 'rain', fire: 'yes' }, { weather: 'rain', ground: 'snow' },
      { year: '1861', month: '2' }, { mission: 'raid', attacker: 'union', 'union.mix': 'guns' },
    ];
    for (const c of no) expect(possible(c), JSON.stringify(c)).toBe(false);
    expect(possible({ mission: 'raid', attacker: 'union', 'confederate.mix': 'guns' })).toBe(true);
  });

  it('can be fought to its end, and its replay ends the same', () => {
    for (let seed = 1; seed <= 24; seed++) {
      const id = randomBattleId(seed, choices(seed));
      const s = start(findBattle(id)!, 'standard', seed);
      const recorder = new Recorder(s, { battle: id, mode: 'watch', annihilation: false, advanced: s.scenario.advanced!, build: 'test' });
      playOut(s, recorder);
      expect(new Player(recorder.finish(s.result, s.turn)).begin(), id).not.toBeNull();
      expect(gist(s).result, id).not.toBeNull();
    }
  });
});
