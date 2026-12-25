// The date and the time of day of a turn, from the clock of the real battle (history.times), for the top of the battle
// screen. Where there is none it is worked out: an hour a turn after the last one known, and in a random battle it goes
// by the hour that the battle starts at.

import { BATTLE_PLACES } from '../scenario/where';
import { moonAt } from './moon';
import { isNight } from './rules';
import type { GameState } from './types';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Sunrise and sunset in Virginia in the middle of each month, in hours by the sun: there were no time zones yet. */
const SUNRISE = [7.2, 6.8, 6.2, 5.5, 4.9, 4.7, 4.8, 5.2, 5.7, 6.2, 6.7, 7.1];
const SUNSET = [17.1, 17.7, 18.2, 18.7, 19.1, 19.4, 19.3, 18.8, 18.1, 17.4, 16.9, 16.8];
/** Times that are given in words. */
const WORDS: [RegExp, number | 'rise' | 'set'][] = [
  [/midnight/i, 0], [/daybreak|dawn|sunrise/i, 'rise'], [/morning/i, 9], [/noon/i, 12], [/sunset|dusk/i, 'set'], [/evening/i, 'set'], [/night|dark/i, 21],
];
/** The longest that the clock is guessed on for, in turns. */
const GUESS = 3;

export interface Moment {
  /** "May 2, 1863", or the date of the whole battle if the day is not known. */
  date: string;
  /** "late afternoon" */
  part: string;
  /** "5:30 PM", if the real battle's clock says so. */
  clock?: string;
  /** Whether it is night, and how far the sun, or the moon at night, has come across the sky (0-1). */
  moon: boolean;
  sky: number;
  /** At night, the moon as it really was: how far through its month (0 new, 0.5 full), and whether it is over the horizon. */
  phase?: number;
  up?: boolean;
  /** The hour of the day, 0-24, if it is known. */
  hour?: number;
}

/** Sunrise and sunset, in hours, in a month (0-11). */
export const daylight = (month: number): { rise: number; set: number } => ({ rise: SUNRISE[month], set: SUNSET[month] });

const DARK = ['night', 'late evening', 'before dawn'];
/** Whether it is dark at this hour. */
export const darkAt = (hour: number, month: number): boolean => DARK.includes(partOfDay(hour % 24, month));

/** What an hour of the day (0-24) is called in this month (0-11). */
export function partOfDay(hour: number, month: number): string {
  const [rise, set] = [SUNRISE[month], SUNSET[month]];
  if (hour < 3) return 'night';
  if (hour < rise - 0.75) return 'before dawn';
  if (hour < rise + 0.5) return 'dawn';
  if (hour < 11.75) return 'morning';
  if (hour <= 12.25) return 'noon';
  if (hour < Math.min(16, set - 1.5)) return 'afternoon';
  if (hour < set - 0.75) return 'late afternoon';
  if (hour < set + 0.5) return 'evening';
  return hour < 22 ? 'late evening' : 'night';
}

/** The times in a text on the clock of 24 hours: "5:30 PM" is 17:30, "8 AM" is 08:00. */
export const to24 = (text: string): string =>
  text.replace(/\b(\d{1,2})(?::(\d{2}))? (AM|PM)\b/g, (_, hour: string, minute = '00', half: string) => `${String((Number(hour) % 12) + (half === 'PM' ? 12 : 0)).padStart(2, '0')}:${minute}`);

/** An hour (0-24) as the battles write their times, to the nearest quarter: 13.4 is "1:30 PM". */
export function clockAt(hour: number): string {
  const quarters = Math.round(hour * 4) % 96;
  const [h, m] = [Math.floor(quarters / 4), (quarters % 4) * 15];
  return `${h % 12 || 12}${m ? `:${m}` : ''} ${h < 12 ? 'AM' : 'PM'}`;
}

interface Entry {
  day?: string;
  hour?: number;
  clock?: string;
}

/** One entry of a battle's clock: "May 2, 5:30 PM", "7 AM", "Apr 7, dawn", "Night, March 8", "May 9". */
function readEntry(text: string, month: number): Entry {
  const out: Entry = {};
  const day = /\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d+)/.exec(text);
  if (day) out.day = `${MONTHS.find((m) => m.startsWith(day[1]))!} ${day[2]}`;
  const time = /\b(\d+)(?::(\d+))? (AM|PM)/.exec(text);
  if (time) {
    out.hour = (Number(time[1]) % 12) + (time[3] === 'PM' ? 12 : 0) + Number(time[2] ?? 0) / 60;
    out.clock = time[0];
    return out;
  }
  const word = WORDS.find(([w]) => w.test(text));
  if (word) out.hour = word[1] === 'rise' ? SUNRISE[month] : word[1] === 'set' ? SUNSET[month] : word[1];
  return out;
}

/**
 * Where the hand of a half-round dial points at this hour (0-24), from 0 on the left, at six, over the top at twelve to 1
 * on the right, at six again: once round by day and once by night. In a month when the sun is up before six or after it,
 * the hand waits at the end where the sun is, and so it does at night.
 */
export function onDial(hour: number, night: boolean): number {
  const since = night ? (hour < 12 ? hour + 24 : hour) - 18 : hour - 6;
  return Math.max(0, Math.min(1, since / 12));
}

/** The date so many days on: "April 12, 1861" and 1 is "April 13, 1861". A date that isn't one day stays as it is. */
function later(date: string, days: number): string {
  const [, name, day, year] = /^([A-Z][a-z]+) (\d+), (\d{4})$/.exec(date) ?? [];
  if (!days || !name) return date;
  const on = new Date(Date.UTC(Number(year), MONTHS.indexOf(name), Number(day) + days));
  return `${MONTHS[on.getUTCMonth()]} ${on.getUTCDate()}, ${on.getUTCFullYear()}`;
}

/** The date and the time of day of this turn, or null when nobody can say. */
export function timeOf(state: GameState): Moment | null {
  const { scenario } = state;
  const { history, date, turnLimit, tutorial } = scenario;
  if (tutorial) return null;
  const month = MONTHS.findIndex((m) => date.startsWith(m.slice(0, 3)));
  if (month < 0) return null;
  const say = (hour: number) => {
    const part = partOfDay(hour, month);
    return isNight(state) && part !== 'before dawn' ? 'night' : part;
  };
  const moment = (on: string, hour: number, clock = clockAt(hour)): Moment => {
    const part = say(hour);
    const moon = DARK.includes(part);
    const { rise, set } = daylight(month);
    if (moon) {
      const [, name, day] = /^([A-Z][a-z]+) (\d+)/.exec(on) ?? [];
      const at = moonAt(Number(/\d{4}/.exec(on)?.[0]), name ? MONTHS.findIndex((m) => m.startsWith(name.slice(0, 3))) : month, Number(day ?? 15), hour, BATTLE_PLACES[scenario.id]);
      return { date: on, part, clock, moon, hour, ...at };
    }
    return { date: on, part, clock, moon, sky: Math.max(0, Math.min(1, (hour - rise) / (set - rise))), hour };
  };
  if (!history) {
    if (scenario.clock) {
      const hours = scenario.clock.from + scenario.clock.each * (state.turn - 1);
      const hour = hours % 24;
      // a battle without a last turn goes on for longer than anybody planned its nights
      return darkAt(hour, month) && !isNight(state) ? null : moment(later(date, Math.floor(hours / 24)), hour);
    }
    if (!isFinite(turnLimit) || state.turn > turnLimit) return null;
    return moment(date, 8 + ((SUNSET[month] - 8) * (state.turn - 1)) / Math.max(1, turnLimit - 1));
  }
  const first = /^([A-Z][a-z]+ \d+)-\d/.exec(date)?.[1]; // the first day of several, until the clock names another
  let day = first;
  let last: Entry = {};
  let nights = 0; // since the last day named: past midnight it is the next day, whether the clock says so or not
  const year = Number(/\d{4}/.exec(date)?.[0]);
  let known = 0; // the turn of the last entry
  history.times.slice(0, state.turn).forEach((text, i) => {
    if (!text) return;
    const now = readEntry(text, month);
    if (now.day && now.day !== day) nights = 0;
    if ((!now.day || now.day === day) && now.hour !== undefined && last.hour !== undefined && now.hour < last.hour) nights++;
    last = now;
    day = last.day ?? day;
    known = i + 1;
  });
  const before = day?.startsWith('December') && / Jan/.test(date) ? 1 : 0; // a battle over New Year has the later year in its date
  const on = later(day && year ? `${day}, ${year - before}` : date, nights);
  const past = state.turn - known;
  if (!known || past > GUESS) return null;
  if (last.hour === undefined) return past ? null : { date: on, part: 'day', moon: false, sky: 0.5 };
  if (!past) return moment(on, last.hour, last.clock);
  // no later than sunset: the map would be dark
  return moment(on, Math.max(last.hour, Math.min(last.hour + past, SUNSET[month])));
}

const PHASES: Record<string, string> = {
  'before dawn': 'before dawn', dawn: 'at dawn', morning: 'in the morning', noon: 'at midday', afternoon: 'in the afternoon', 'late afternoon': 'late in the afternoon',
  evening: 'in the evening', 'late evening': 'late in the evening', night: 'at night',
};
const ending = (n: number) => (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th'));

/** The time and the date of this turn: "Around 5:30 PM late in the afternoon" and "May 2nd 1863". The time is empty when nobody can say. */
export function momentInWords(state: GameState): [time: string, date: string] {
  const m = timeOf(state);
  const date = (m?.date ?? state.scenario.date).replace(/^([A-Z][a-z]+) (\d+), (\d{4})$/, (_, month: string, day: string, year: string) => `${month} ${day}${ending(Number(day))} ${year}`);
  return [m?.clock ? `Around ${m.clock} ${PHASES[m.part]}` : '', date];
}
