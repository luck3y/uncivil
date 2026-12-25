// What a battle's description says of the time of day, the weather to expect and the state of the ground, and for a random
// battle everything else that the dice made of it.

import { timeOf } from '../engine/clock';
import type { GameState, Scenario } from '../engine/types';
import { chances, hourOf, WEATHER, WEATHERS, warmth } from '../engine/weather';
import { withClimate } from './climate';

const at = (sc: Scenario, turn: number) => ({ scenario: sc, turn }) as GameState;
const list = (words: string[]) => (words.length > 1 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words.join());
const capital = (s: string) => s[0].toUpperCase() + s.slice(1);

/** How likely each kind of weather is over the whole battle, most likely first, by the turns that have no weather of their own. */
export function outlookOf(plain: Scenario): { weather: (typeof WEATHERS)[number]; chance: number }[] {
  const sc = withClimate(plain);
  if (!sc.climate) return [];
  const turns = Array.from({ length: Math.min(sc.turnLimit, 40) }, (_, i) => chances(sc, hourOf(at(sc, i + 1))));
  return WEATHERS.map((weather) => ({ weather, chance: turns.reduce((sum, t) => sum + t[weather], 0) / turns.length })).sort((a, b) => b.chance - a.chance);
}

/** A few sentences on the conditions of a battle, or none for a lesson. */
export function conditions(plain: Scenario): string {
  const sc = withClimate(plain);
  const { climate, startWeather } = sc;
  if (!climate) return '';
  const out: string[] = [];
  const last = Math.min(sc.turnLimit, sc.history?.times.length ?? Infinity, 60);
  const [first, end] = [timeOf(at(sc, 1)), timeOf(at(sc, last))];
  const days = !!first && !!end && first.date !== end.date;
  if (first && end) out.push(days ? `Starts ${WHEN[first.part] ?? `in the ${first.part}`} and goes on into another day.` : first.part === end.part ? `Fought ${WHEN[first.part] ?? `in the ${first.part}`}.` : `From ${first.part} to ${end.part}.`);
  if (sc.nights?.length && !(end?.moon && !days)) out.push('Part of it is fought at night.');
  if (startWeather) out.push(`${WEATHER[startWeather].name} to begin with.`);
  if (sc.dark?.fog) out.push(`Fog until turn ${sc.dark.until}.`);
  if (sc.storm) out.push(`A thunderstorm breaks on turn ${sc.storm.from}.`);
  // weather that is sure to come (Scenario.skies) is hinted at, not given away
  const wet = Object.values(sc.skies ?? {}).some((w) => WEATHER[w].damp);
  const hours = Array.from({ length: last }, (_, i) => Math.min(sc.snow ? 33 : 200, warmth(climate, hourOf(at(sc, i + 1)))));
  const [low, high] = [Math.round(Math.min(...hours)), Math.round(Math.max(...hours))];
  const likely = outlookOf(plain).filter((w) => w.chance >= 0.02 && !(sc.storm && WEATHER[w.weather].damp));
  const month = MONTHS[climate.month];
  const degrees = `${low === high ? `${low}` : `${low} to ${high}`}°F`;
  if (wet) out.push(`${degrees}, and there may be heavy rain later in the battle.`); // the month's odds would say otherwise
  else out.push(`${sc.history ? `Usual for ${month}` : `The weather is that of ${month} around ${climate.city}`}: ${degrees}, ${list(likely.map((w) => `${WEATHER[w.weather].name.toLowerCase()} ${Math.round(w.chance * 100)}%`))}. It can change.`);
  if (sc.snow) out.push('Snow lies on the ground.');
  if (sc.dryWoods) out.push('The woods are dry, and can catch fire.');
  if (sc.startFires) out.push(`${sc.startFires.length > 1 ? 'Dry woods are' : 'Something is'} on fire already.`);
  return out.map(capital).join(' ');
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WHEN: Record<string, string> = { 'before dawn': 'before dawn', dawn: 'at dawn', noon: 'at noon', night: 'at night', 'late afternoon': 'late in the afternoon', 'late evening': 'late in the evening' };
