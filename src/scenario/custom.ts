// What a player can choose for a random battle, instead of leaving it to the dice. The ground always comes from the
// battle's number. The choices are part of the battle's id ("random-123+mission=raid+weather=rain"), so that a save or a
// replay makes the same battle again.

import type { BonusKind } from '../engine/bonus';
import type { Side, Weather } from '../engine/types';
import { WEATHER, WEATHERS } from '../engine/weather';
import { climateOf, STATIONS, type StationId } from './climate';

export const RANDOM_PREFIX = 'random-';

export const MISSIONS = ['capture', 'protect', 'rearguard', 'raid', 'twin', 'escort', 'breakout', 'meeting'] as const;
export type Mission = (typeof MISSIONS)[number];
/** When a random battle can start. Each turn takes three quarters of an hour, so some run into the night, or out of it. */
export const STARTS = ['before dawn', 'dawn', 'morning', 'noon', 'afternoon', 'late afternoon', 'evening'] as const;
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const MISSION_NAMES: Record<Mission, string> = {
  capture: 'Take the town', protect: 'Protect the families', rearguard: 'Rear guard at the crossing', raid: 'Raid on the wagons',
  twin: 'Take the town or the hill', escort: 'Escort families across', breakout: 'Break out of a trap', meeting: 'Race to the crossroads',
};

type Options = [value: string, name: string][];
const numbers = (from: number, to: number): Options => Array.from({ length: to - from + 1 }, (_, i) => [`${from + i}`, `${from + i}`]);
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** What each army has settings for. */
const ARMY = {
  units: { name: 'Units at the start', options: numbers(4, 16) },
  mix: { name: 'Mostly', options: [['infantry', 'Infantry'], ['cavalry', 'Cavalry'], ['guns', 'Artillery']] as Options },
  health: { name: 'Health', options: [['full', 'Full'], ['good', '70 to 100%'], ['worn', '40 to 60%']] as Options },
  help: { name: 'Reinforcements', options: [['0', 'None'], ['1', 'One group'], ['2', 'Two groups'], ['3', 'Three groups']] as Options },
  general: { name: "General's bonus", options: [['none', 'None'], ['march', 'Marching'], ['attack', 'Attack'], ['defend', 'Defense'], ['guns', 'Artillery']] as Options },
};
type ArmyKey = keyof typeof ARMY;
type Key = 'mission' | 'attacker' | 'from' | 'turns' | 'year' | 'month' | 'place' | 'time' | 'weather' | 'ground' | 'fire' | `${Side}.${ArmyKey}`;
/** What the player chose, by setting. What is not in it is left to the dice. */
export type Custom = Partial<Record<Key, string>>;

export interface Setting {
  key: Key;
  name: string;
  options: Options;
}

const army = (side: Side): Setting[] => (Object.keys(ARMY) as ArmyKey[]).map((k) => ({ key: `${side}.${k}`, ...ARMY[k] }));

/** Every setting, in the groups that the window shows them in. */
export const SETTINGS: { name: string; settings: Setting[] }[] = [
  {
    name: 'The battle',
    settings: [
      { key: 'mission', name: 'Mission', options: MISSIONS.map((m) => [m, MISSION_NAMES[m]]) },
      { key: 'attacker', name: 'Attacker', options: [['union', 'Union'], ['confederate', 'Confederate']] },
      { key: 'from', name: 'Attacks from', options: [['west', 'The west'], ['east', 'The east']] },
      { key: 'turns', name: 'Turns', options: numbers(6, 20) },
    ],
  },
  {
    name: 'Time, place and weather',
    settings: [
      { key: 'year', name: 'Year', options: numbers(1861, 1865) },
      { key: 'month', name: 'Month', options: MONTHS.map((m, i) => [`${i + 1}`, m]) },
      { key: 'place', name: 'Around', options: (Object.keys(STATIONS) as StationId[]).map((id): [string, string] => [id, STATIONS[id].city]).sort((a, b) => a[1].localeCompare(b[1])) },
      { key: 'time', name: 'Starts', options: STARTS.map((t) => [t.replaceAll(' ', '-'), capital(t)]) },
      { key: 'weather', name: 'Weather at first', options: WEATHERS.map((w) => [w, WEATHER[w].name]) },
      { key: 'ground', name: 'Ground', options: [['usual', 'Neither dry nor snowy'], ['dry', 'Dry woods'], ['snow', 'Snow']] },
      { key: 'fire', name: 'On fire already', options: [['yes', 'Yes'], ['no', 'No']] },
    ],
  },
  { name: 'Union army', settings: army('union') },
  { name: 'Confederate army', settings: army('confederate') },
];
const ALL = SETTINGS.flatMap((g) => g.settings);

/** The months (0-11) of a year of the war that random battles are fought in. */
export const monthsOf = (year: number): [from: number, to: number] => (year === 1861 ? [6, 11] : year === 1865 ? [0, 3] : [0, 11]);

/** Whether the place has the snow in that month that was asked for: lying on the ground, or falling. */
function snows(c: Custom, place: StationId, month: number): boolean {
  if (c.ground !== 'snow' && c.weather !== 'snow') return true;
  const { snowDays } = climateOf(place, month);
  return c.ground === 'snow' ? snowDays >= 1 && (month === 11 || month <= 1) : snowDays > 0;
}

/** Where and when it can have been, with what was chosen. */
export const placesFor = (c: Custom, month: number): StationId[] => (Object.keys(STATIONS) as StationId[]).filter((id) => (!c.place || c.place === id) && snows(c, id, month));
export function datesFor(c: Custom): { year: number; month: number }[] {
  return [1861, 1862, 1863, 1864, 1865].flatMap((year) => {
    if (c.year && Number(c.year) !== year) return [];
    const [from, to] = monthsOf(year);
    return Array.from({ length: to - from + 1 }, (_, i) => from + i)
      .filter((month) => (!c.month || Number(c.month) === month + 1) && placesFor(c, month).length > 0)
      .map((month) => ({ year, month }));
  });
}

export const isDamp = (w?: string): boolean => !!w && !!WEATHER[w as Weather].damp;

/** Whether these choices go together. */
export function possible(c: Custom): boolean {
  // the raiders are always horsemen
  const raiders = (['union', 'confederate'] as Side[]).some((s) => c[`${s}.mix`] && c.mission === 'raid' && c.attacker !== (s === 'union' ? 'confederate' : 'union'));
  // rain puts fires out, and it is too cold for it with snow on the ground
  const wet = isDamp(c.weather) && (c.fire === 'yes' || (c.weather === 'snow' ? c.ground === 'dry' : c.ground === 'snow'));
  return !raiders && !wet && !(c.ground === 'snow' && c.fire === 'yes') && datesFor(c).length > 0;
}

export const isRandomBattle = (id: string): boolean => id.startsWith(RANDOM_PREFIX);

export const randomBattleId = (seed: number, custom: Custom = {}): string =>
  [`${RANDOM_PREFIX}${seed}`, ...ALL.filter((s) => custom[s.key]).map((s) => `${s.key}=${custom[s.key]}`)].join('+');

/** The number and the choices in the id of a random battle. Choices that this version does not know, or that do not go together, are left out. */
export function readRandomId(id: string): { seed: number; custom: Custom } {
  const [seed, ...parts] = id.slice(RANDOM_PREFIX.length).split('+');
  const custom: Custom = {};
  for (const part of parts) {
    const [key, value] = part.split('=');
    const setting = ALL.find((s) => s.key === key && s.options.some(([v]) => v === value));
    if (setting && possible({ ...custom, [setting.key]: value })) custom[setting.key] = value;
  }
  return { seed: Number(seed) || 1, custom };
}

export const bonusOf = (c: Custom, side: Side) => c[`${side}.general`] as BonusKind | 'none' | undefined;
