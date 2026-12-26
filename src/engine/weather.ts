// The weather of a battle: what it is now, how it changes from turn to turn, and what it does to those who fight in it.
// Which weather is likely comes from the climate of the place and the month (Scenario.climate), and it goes from one kind
// to the next only by steps that make sense: rain comes out of clouds, and it never snows where it does not in that month.
// In historical mode nothing is left to chance: it is what it was (ScenarioHistory.weather), as far as anybody knows.

import { daylight, timeOf } from './clock';
import { NIGHT_CUT } from './data';
import { isBoat, rand } from './rules';
import type { Climate, GameState, Scenario, Sky, Terrain, UnitType, Weather } from './types';

export const WEATHERS: readonly Weather[] = ['clear', 'cloudy', 'fog', 'rain', 'storm', 'downpour', 'snow'];

export interface WeatherInfo {
  name: string;
  /** What is said when it begins. */
  begins: string;
  /** How much less damage (0-1): wet powder, for fire from more than one tile away and for all fire back at an attacker. */
  wet?: number;
  /** How much less damage (0-1): hard to see, for fire from more than one tile away. */
  haze?: number;
  /** Nothing catches fire. */
  damp?: boolean;
  /** Fields cost one more to cross, and everybody sees and shoots one tile less far. */
  harsh?: boolean;
  /** Signal Corps units see nothing. */
  blind?: boolean;
}

export const WEATHER: Record<Weather, WeatherInfo> = {
  clear: { name: 'Clear', begins: 'The sky clears.' },
  cloudy: { name: 'Cloudy', begins: 'Clouds cover the sky.' },
  fog: { name: 'Fog', begins: 'Fog comes down.', haze: NIGHT_CUT, blind: true },
  rain: { name: 'Rain', begins: 'It begins to rain.', wet: 0.2, damp: true },
  storm: { name: 'Thunderstorm', begins: 'A thunderstorm breaks.', wet: 0.2, damp: true },
  downpour: { name: 'Torrential rain', begins: 'The rain comes down in torrents.', wet: 0.4, damp: true, harsh: true, blind: true },
  snow: { name: 'Snowfall', begins: 'It begins to snow.', haze: 0.2, damp: true },
};

/** What the weather can turn into, besides staying as it is. */
export const NEXT: Record<Weather, readonly Weather[]> = {
  clear: ['cloudy', 'fog'],
  cloudy: ['clear', 'fog', 'rain', 'storm', 'snow'],
  fog: ['clear', 'cloudy'],
  rain: ['cloudy', 'storm', 'downpour', 'snow'],
  storm: ['cloudy', 'rain'],
  downpour: ['rain'],
  snow: ['cloudy', 'rain'],
};
/** The chance, each turn, of each of those changes, if the new weather is at least as usual as the old. A rarer one comes less often in proportion. */
export const CHANGE = 0.2;
/** The hours a turn that CHANGE is meant for. A shorter turn changes the weather less, and a night between two turns is several of them. */
const TURN_HOURS = 0.75;

// Estimates: the tables of the climate (scenario/climate.ts) count wet days, not hours, and no storms or fogs. Thunder is
// set so that Virginia gets its 30 to 40 stormy days a year, and fog so that it is there 2 to 7% of the time.
/** How much of a wet day it is really raining. */
const OF_A_WET_DAY = 0.28;
const THUNDER = [0.03, 0.05, 0.12, 0.25, 0.4, 0.55, 0.6, 0.55, 0.3, 0.12, 0.07, 0.03];
const FOG = [0.05, 0.045, 0.035, 0.03, 0.025, 0.02, 0.02, 0.03, 0.04, 0.05, 0.055, 0.065];
/** How much less often it rains where it has not for weeks. */
const DROUGHT = 0.3;

/** How likely each kind of weather is at an hour of the day (0-24), adding up to 1. */
export function chances(sc: Pick<Scenario, 'climate' | 'dryWoods' | 'snow'>, hour: number): Record<Weather, number> {
  const c = sc.climate!;
  const wet = (c.wetDays / 30.4) * OF_A_WET_DAY * (sc.dryWoods ? DROUGHT : 1);
  // with snow on the ground it is too cold for rain
  const snow = wet * (sc.snow ? 1 : Math.min(1, c.snowDays / c.wetDays));
  const rainy = wet - snow;
  const storm = rainy * Math.min(0.9, THUNDER[c.month] * (hour >= 13 && hour <= 20 ? 1.4 : 0.5));
  const downpour = rainy * (0.06 + 0.08 * THUNDER[c.month]);
  const { rise } = daylight(c.month);
  const fog = FOG[c.month] * (Math.abs(hour - rise) <= 2.5 ? 3.5 : hour > rise && hour < 20 ? 0.1 : 1.2);
  const clear = (1 - wet - fog) * c.sun;
  return { clear, cloudy: 1 - wet - fog - clear, fog, rain: rainy - storm - downpour, storm, downpour, snow };
}

/** One kind of weather, by how likely each is. */
function draw(odds: Record<Weather, number>, roll: number): Weather {
  let left = roll * WEATHERS.reduce((sum, w) => sum + odds[w], 0);
  return WEATHERS.find((w) => (left -= odds[w]) < 0) ?? 'clear';
}

/** The weather a battle begins with. With something on fire already, or a storm to come, it is a dry one. */
export function firstWeather(sc: Scenario, hour: number, roll: number): Weather {
  const odds = chances(sc, hour);
  if (sc.startFires || sc.storm) for (const w of WEATHERS) if (WEATHER[w].damp) odds[w] = 0;
  return draw(odds, roll);
}

/** What the weather is `turns` turns of the usual length later. */
export function drift(now: Weather, odds: Record<Weather, number>, turns: number, next: () => number): Weather {
  let w = now;
  for (let left = turns; left > 0; left--) {
    let roll = next();
    for (const to of NEXT[w]) {
      const chance = CHANGE * Math.min(1, left) * (odds[w] ? Math.min(1, odds[to] / odds[w]) : 1);
      if (roll < chance && odds[to] > 0) {
        w = to;
        break;
      }
      roll -= chance;
    }
  }
  return w;
}

/** The hour of the day (0-24) of a turn, noon if nobody can say. */
export function hourOf(state: GameState, turn = state.turn): number {
  const { clock } = state.scenario;
  return timeOf({ ...state, turn })?.hour ?? (clock ? (clock.from + clock.each * (turn - 1)) % 24 : 12);
}

/** How many turns of the usual length went by since the last one. */
function sinceLast(state: GameState): number {
  const [then, now] = [timeOf({ ...state, turn: state.turn - 1 }), timeOf(state)];
  if (then?.hour === undefined || now?.hour === undefined) return 1;
  const hours = (now.hour - then.hour + 24) % 24;
  return hours ? Math.min(16, hours / TURN_HOURS) : 1;
}

/** Wind, in miles an hour, by the weather. */
const WIND: Record<Weather, [number, number]> = { clear: [2, 9], cloudy: [4, 12], fog: [0, 3], rain: [6, 15], storm: [16, 32], downpour: [14, 28], snow: [6, 16] };
/** Out of the southwest, where the weather of these states mostly comes from. */
const PREVAILING = 5;

/** What the battle's own script says of the weather on this turn, whatever the dice say: a storm, a fog or a shower that belongs to it. */
export function scripted(sc: Scenario, turn: number): Weather | null {
  if (sc.storm && turn >= sc.storm.from) return 'storm';
  if (sc.dark?.fog && turn <= sc.dark.until) return 'fog';
  return (!sc.oldShower && sc.skies?.[turn]) || null;
}

/** What the weather really was on this turn: the last that is known of it, or clear if nothing is. */
function real(state: GameState): Sky {
  const { history } = state.scenario;
  const now = (history?.weather ?? []).filter((w) => w.turn <= state.turn).at(-1);
  const weather = now?.weather ?? 'clear';
  const [low, high] = WIND[weather];
  return { weather, warmer: 0, wind: PREVAILING, mph: now?.mph ?? Math.round((low + high) / 2), ...(now?.temp === undefined ? {} : { temp: now.temp }), ...(!now || now.guess ? { guess: true } : {}) };
}

/** The weather as a battle begins, or nothing for one without a climate: a lesson, or a replay from before there was any. */
export function openSky(state: GameState): Sky | undefined {
  const sc = state.scenario;
  if (!sc.climate || sc.tutorial) return undefined;
  if (sc.asItWas) return real(state);
  // from dice of its own, which leave the battle's as they were: a replay begins by those
  const dice = { ...state, rngState: Math.imul(state.rngState ^ 0x5c1e5, 2654435761) >>> 0 };
  const weather = scripted(sc, 1) ?? sc.startWeather ?? firstWeather(sc, hourOf(state, 1), rand(dice));
  const [low, high] = WIND[weather];
  // the day is warmer or colder than most, by up to 12 degrees and usually far less
  return { weather, warmer: Math.round((rand(dice) + rand(dice) - 1) * 12), wind: (PREVAILING + Math.floor(rand(dice) * 5) + 6) % 8, mph: Math.round(low + (high - low) * rand(dice)) };
}

/** As a new round begins: the weather goes on, or changes. Returns what is said of a change. */
export function turnWeather(state: GameState): string | undefined {
  const sc = state.scenario;
  if (!state.sky || !sc.climate) return undefined;
  const was = state.sky.weather;
  if (sc.asItWas) state.sky = real(state);
  else {
    const odds = chances(sc, hourOf(state));
    // the storm of the battle's own script comes when it did: no rain before it
    if (sc.storm) for (const w of WEATHERS) if (WEATHER[w].damp) odds[w] = 0;
    const weather = scripted(sc, state.turn) ?? drift(was, odds, sinceLast(state), () => rand(state));
    const [low, high] = WIND[weather];
    const { wind, warmer } = state.sky;
    state.sky = { weather, warmer, wind: (wind + Math.floor(rand(state) * 3) + 7) % 8, mph: Math.round((state.sky.mph + low + (high - low) * rand(state)) / 2) };
  }
  const now = state.sky.weather;
  if (now === was) return undefined;
  const says = was === 'downpour' && now === 'rain' ? 'The rain eases.' : was === 'snow' && now === 'cloudy' ? 'It stops snowing.' : WEATHER[was].wet && now === 'cloudy' ? 'The rain stops.' : was === 'fog' && now !== 'fog' ? 'The fog lifts.' : WEATHER[now].begins;
  state.log.push(says);
  return says;
}

/** Degrees Fahrenheit at an hour of the day: coldest at sunrise, warmest at three in the afternoon. */
export function warmth(c: Climate, hour: number): number {
  const { rise } = daylight(c.month);
  const since = (hour - rise + 24) % 24;
  const up = 15 - rise;
  const share = since <= up ? (1 - Math.cos((Math.PI * since) / up)) / 2 : (1 + Math.cos((Math.PI * (since - up)) / (24 - up))) / 2;
  return c.low + (c.high - c.low) * share;
}

const COOLER: Record<Weather, number> = { clear: 2, cloudy: -2, fog: -2, rain: -6, storm: -7, downpour: -8, snow: -8 };

/** The temperature now, in whole degrees Fahrenheit. */
export function temperature(state: GameState): number | null {
  const { sky, scenario } = state;
  if (!sky || !scenario.climate) return null;
  if (sky.temp !== undefined) return sky.temp;
  const t = warmth(scenario.climate, hourOf(state)) + sky.warmer + COOLER[sky.weather];
  // it does not snow, nor does snow stay, in the warm; and rain that is not snow is above freezing
  if (sky.weather === 'snow' || scenario.snow) return Math.round(Math.min(33, t));
  return Math.round(WEATHER[sky.weather].wet ? Math.max(34, t) : t);
}

/** The weather now: the dice's, or in a battle without any its script's. */
export const weatherNow = (state: GameState): Weather => state.sky?.weather ?? scripted(state.scenario, state.turn) ?? 'clear';
const infoNow = (state: GameState): WeatherInfo => WEATHER[weatherNow(state)];

/** How much less damage wet powder does now, 0-1. A storm of the battle's own script has its own figure. */
export function wetPowder(state: GameState): number {
  const { storm, asItWas } = state.scenario;
  const own = storm && state.turn >= storm.from && !(asItWas && state.sky) ? storm.cut : 0;
  return own || (infoNow(state).wet ?? 0);
}

/** How much less damage fog or snowfall leaves to fire from more than one tile away, 0-1. The fog of the battle's own script is counted with its darkness. */
export const hazeNow = (state: GameState): number => (state.sky ? (infoNow(state).haze ?? 0) : 0);
/** Whether it is too wet for anything to catch fire. */
export const isDamp = (state: GameState): boolean => !!infoNow(state).damp;
/** Whether it is coming down so hard that fields turn to mud, and nobody sees or shoots as far. */
export const isHarsh = (state: GameState): boolean => !!state.sky && !!infoNow(state).harsh;
/** Whether Signal Corps units can see nothing. */
export const isBlinding = (state: GameState): boolean => !!state.sky && !!infoNow(state).blind;

const OPEN: Terrain[] = ['plain', 'stubble', 'burnt', 'ruins'];
/** What torrential rain adds to a step onto this ground: one for open ground, none on roads. A battle watched as it was goes at the pace it did. */
export const mire = (state: GameState, type: UnitType, ground: Terrain): number => (isHarsh(state) && !state.scenario.asItWas && OPEN.includes(ground) && !isBoat({ type }) ? 1 : 0);

const POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/** Where the wind comes from, e.g. "SW". */
export const windFrom = (sky: Sky): string => POINTS[sky.wind];

/** What the weather does to those who fight in it, a line for each. */
export function effects(state: GameState): string[] {
  const out: string[] = [];
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const [wet, haze] = [wetPowder(state), hazeNow(state)];
  if (wet) out.push(`Wet powder: -${pct(wet)} damage from more than 1 tile away, and when firing back`);
  if (haze) out.push(`Hard to see: -${pct(haze)} damage from more than 1 tile away`);
  if (isHarsh(state)) out.push(`Everybody sees and shoots 1 tile less far${state.scenario.asItWas ? '' : ', and fields cost 1 more to cross'}`);
  // only where there is one, and whose it is: it is easily missed among the soldiers
  const stations = new Set(state.units.flatMap((u) => (u.type === 'signal' ? [u.side] : [])));
  if (isBlinding(state) && stations.size) out.push(stations.size > 1 ? 'Signal Corps units see nothing' : `The ${stations.has('union') ? 'Union' : 'Confederate'} Signal Corps unit sees nothing`);
  if (isDamp(state)) out.push(infoNow(state).wet ? 'Nothing catches fire, and fires go out' : 'Nothing catches fire');
  return out;
}

/** The weather in full, a line for each thing there is to say. */
export function weatherWords(state: GameState): string[] {
  const { sky, scenario } = state;
  if (!sky) return [];
  const does = effects(state);
  return [
    `${WEATHER[sky.weather].name}, ${temperature(state)}°F, ${sky.mph ? `wind at ${sky.mph} mph from the ${NAMES[sky.wind]}, where the arrow points` : 'no wind'}`,
    ...(does.length ? does : ['No effect on the battle']),
    ...(scenario.asItWas ? [sky.guess ? 'The real weather is not known for certain' : sky.temp === undefined ? 'As it was that day. The temperature and wind are estimates' : 'As it was that day'] : []),
  ];
}
const NAMES = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
