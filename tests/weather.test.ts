import { describe, expect, it } from 'vitest';
import { momentOf, backTo, packState, unpackState } from '../src/engine/keep';
import { attackRange, computeDamage, createGame, endTurn, spotter, stepCost } from '../src/engine/rules';
import type { GameState, Scenario, Weather } from '../src/engine/types';
import { chances, drift, effects, firstWeather, hourOf, isDamp, NEXT, temperature, turnWeather, warmth, WEATHER, WEATHERS } from '../src/engine/weather';
import { canBurn } from '../src/engine/wildfire';
import { climateOf, STATIONS, withClimate, type StationId } from '../src/scenario/climate';
import { conditions } from '../src/scenario/conditions';
import { BATTLES, TUTORIAL } from '../src/scenario/index';
import { DRY_CHANCE, randomBattle } from '../src/scenario/random';
import { REAL_WEATHER } from '../src/scenario/realWeather';

const battle = (id: string) => withClimate(BATTLES.find((b) => b.id === id)!);
const dice = (seed: number) => {
  let a = seed;
  return () => ((a = (Math.imul(a, 1103515245) + 12345) >>> 0) >>> 8) / 2 ** 24;
};
const under = (weather: Weather, s = createGame(battle('gettysburg-1863'), 1)): GameState => {
  s.sky = { weather, warmer: 0, wind: 0, mph: 5 };
  return s;
};

describe('the climate', () => {
  it('has twelve months for each city, that make sense', () => {
    for (const [id, s] of Object.entries(STATIONS)) {
      for (const row of [s.high, s.low, s.wet, s.snow, s.sun]) expect(row, id).toHaveLength(12);
      for (let m = 0; m < 12; m++) {
        expect(s.high[m], id).toBeGreaterThan(s.low[m]);
        expect(s.snow[m], id).toBeLessThanOrEqual(s.wet[m]);
      }
    }
  });

  it('is known for every battle, but not for a lesson', () => {
    for (const b of BATTLES) expect(withClimate(b).climate, b.id).toBeTruthy();
    expect(createGame(withClimate(TUTORIAL), 1).sky).toBeUndefined();
  });

  it('gives chances that add up to 1, and no snow where there is none', () => {
    for (const id of Object.keys(STATIONS) as StationId[]) {
      for (let month = 0; month < 12; month++) {
        for (const hour of [0, 6, 12, 16, 22]) {
          const odds = chances({ climate: climateOf(id, month) }, hour);
          expect(WEATHERS.reduce((sum, w) => sum + odds[w], 0)).toBeCloseTo(1, 9);
          for (const w of WEATHERS) expect(odds[w], `${id} ${month} ${w}`).toBeGreaterThanOrEqual(0);
          if (month >= 4 && month <= 8) expect(odds.snow, `${id} ${month}`).toBe(0);
        }
      }
    }
  });

  it('is coldest at sunrise and warmest in the afternoon', () => {
    const c = climateOf('atlanta', 6);
    const day = Array.from({ length: 24 }, (_, h) => warmth(c, h));
    expect(day.indexOf(Math.max(...day))).toBe(15);
    expect(day.indexOf(Math.min(...day))).toBe(5);
  });
});

describe('changing weather', () => {
  it('goes only to what it can turn into, and each kind comes as often as its chance', () => {
    const odds = chances({ climate: climateOf('richmond', 5) }, 14);
    const next = dice(7);
    const seen = Object.fromEntries(WEATHERS.map((w) => [w, 0])) as Record<Weather, number>;
    let now: Weather = 'clear';
    const n = 300000;
    for (let i = 0; i < n; i++) {
      const was: Weather = now;
      now = drift(was, odds, 1, next);
      if (now !== was) expect(NEXT[was]).toContain(now);
      seen[now]++;
    }
    for (const w of WEATHERS) expect(Math.abs(seen[w] / n - odds[w]), w).toBeLessThan(0.02);
  });

  it('can always go back the way it came', () => {
    for (const w of WEATHERS) for (const to of NEXT[w]) expect(NEXT[to], `${w}, ${to}`).toContain(w);
  });

  it('never brings snow to Atlanta in July, and brings some to Fort Donelson in February', () => {
    const seen = (id: string) => {
      const out = new Set<Weather>();
      for (let seed = 1; seed <= 200; seed++) {
        const s = createGame(battle(id), seed);
        out.add(s.sky!.weather);
        for (s.turn = 2; s.turn <= s.scenario.turnLimit; s.turn++) {
          turnWeather(s);
          out.add(s.sky!.weather);
        }
      }
      return out;
    };
    const july = seen('atlanta-1864');
    expect(july.has('snow')).toBe(false);
    expect(july.has('storm')).toBe(true);
    const february = seen('fort-donelson-1862');
    expect(february.has('snow')).toBe(true);
    expect(february.has('rain')).toBe(false); // with snow on the ground
  });

  it('keeps the storm of Chantilly to its turn, and the fog of Appomattox', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const s = createGame(battle('chantilly-1862'), seed);
      for (; s.turn <= 11; s.turn++, turnWeather(s)) {
        if (s.turn >= 4) expect(s.sky!.weather).toBe('storm');
        else expect(isDamp(s), `turn ${s.turn}`).toBe(false);
      }
      expect(createGame(battle('appomattox-1865'), seed).sky!.weather).toBe('fog');
    }
  });

  it('changes as a round begins, is said, and is undone and saved with the battle', () => {
    const s = createGame(battle('petersburg-1864'), 3);
    const start = momentOf(s);
    const play = () => {
      const out: string[] = [];
      for (let i = 0; i < 16 && !s.result; i++) {
        const [turn, was] = [s.turn, s.sky!.weather];
        const { weather } = endTurn(s);
        if (s.turn === turn) expect(s.sky!.weather).toBe(was);
        expect(!!weather).toBe(s.sky!.weather !== was);
        out.push(s.sky!.weather);
      }
      return out;
    };
    const once = play();
    backTo(s, start);
    expect(play()).toEqual(once);
    const saved = packState(s);
    const again = createGame(battle('petersburg-1864'), 99);
    unpackState(again, saved);
    expect(again.sky).toEqual(s.sky);
  });

  it('is below freezing point or near it when it snows', () => {
    const s = createGame(battle('fort-donelson-1862'), 5);
    expect(temperature(under('snow', s))).toBeLessThanOrEqual(33);
    expect(temperature(under('rain', createGame(battle('stones-river-1862'), 1)))).toBeGreaterThanOrEqual(34);
  });
});

describe('what the weather does', () => {
  const ground = ['.....', '=====', '.....'];
  const small = (weather: Weather, map = ground): GameState => {
    const u = (id: string, side: 'union' | 'confederate', type: string, x: number, y: number) => ({ id, side, type, x, y, name: id, leader: id });
    const units = [u('gun', 'union', 'artillery', 0, 0), u('near', 'union', 'infantry', 2, 0), u('flags', 'union', 'signal', 0, 2), u('foe', 'confederate', 'infantry', 3, 0)];
    const sc = { ...battle('gettysburg-1863'), width: 5, height: 3, map, units, firstSide: 'union', reinforcements: [], objectives: [], events: [], nights: undefined, dryWoods: false } as unknown as Scenario;
    return under(weather, createGame(sc, 1));
  };
  const the = (s: GameState, id: string) => s.units.find((v) => v.id === id)!;
  const hit = (s: GameState, by: string, on = 'foe') => computeDamage(s, the(s, by), 100, the(s, on), 100, 5);

  it('spoils fire from further off in the rain, the fog and the snow, and only wet powder spoils return fire', () => {
    const fair = small('clear');
    for (const w of WEATHERS) {
      const s = small(w);
      const { wet = 0, haze = 0 } = WEATHER[w];
      expect(hit(s, 'gun') / hit(fair, 'gun'), w).toBeCloseTo(1 - (wet || haze), 1);
      expect(hit(s, 'near'), w).toBe(hit(fair, 'near'));
      expect(hit(s, 'foe', 'near') / hit(fair, 'foe', 'near'), w).toBeCloseTo(1 - wet, 1);
    }
  });

  it('makes mud of the fields in torrential rain, but not of the road', () => {
    const cost = (w: Weather, y: number) => stepCost(small(w), 'infantry', { x: 1, y }, { x: 2, y });
    expect([cost('rain', 0), cost('downpour', 0), cost('downpour', 1)]).toEqual([1, 2, 1]);
  });

  it('shortens every range by one in torrential rain, never below what it was at least', () => {
    const range = (w: Weather, id: string) => attackRange(small(w), the(small(w), id), { x: 0, y: 1 });
    const [gun, wetGun] = [range('clear', 'gun'), range('downpour', 'gun')];
    expect(wetGun).toEqual({ min: gun.min, max: gun.max - 1 });
    expect(range('downpour', 'near')).toEqual(range('clear', 'near'));
  });

  it('blinds the Signal Corps unit in fog and torrential rain', () => {
    const see = (w: Weather) => !!spotter(small(w, ['.....', '=====', 'h....']), 'union', { x: 2, y: 0 });
    expect(WEATHERS.filter((w) => !see(w))).toEqual(['fog', 'downpour']);
  });

  it('says that a Signal Corps unit is blinded only where there is one, and whose it is', () => {
    const says = (w: Weather, keep: boolean) => {
      const s = small(w);
      return effects(keep ? s : { ...s, units: s.units.filter((u) => u.type !== 'signal') }).filter((e) => e.includes('Signal'));
    };
    expect(says('fog', true)).toEqual(['The Union Signal Corps unit sees nothing']);
    expect(says('fog', false)).toEqual([]);
    expect(says('clear', true)).toEqual([]);
  });

  it('lets nothing catch fire in rain or snow', () => {
    const burns = (w: Weather) => canBurn(small(w, ['...t.', '=====', '.....']), { x: 3, y: 0 });
    expect(WEATHERS.filter((w) => !burns(w))).toEqual(['rain', 'storm', 'downpour', 'snow']);
  });
});

describe('historical mode', () => {
  it('has weather for turns of battles that there are, in order', () => {
    expect(Object.keys(REAL_WEATHER).sort()).toEqual(BATTLES.map((b) => b.id).sort());
    for (const [id, list] of Object.entries(REAL_WEATHER)) {
      const turns = list.map((w) => w.turn);
      expect(turns[0], id).toBe(1);
      expect(turns, id).toEqual([...new Set(turns)].sort((a, b) => a - b));
      expect(turns.at(-1), id).toBeLessThanOrEqual(BATTLES.find((b) => b.id === id)!.history!.times.length);
    }
  });

  it('has the storms and fogs that the battles have in play, on the same turns', () => {
    for (const b of BATTLES) {
      const real = (turn: number) => REAL_WEATHER[b.id].filter((w) => w.turn <= turn).at(-1)!.weather;
      if (b.storm) expect([real(b.storm.from - 1), real(b.storm.from)], b.id).toEqual(['cloudy', 'storm']);
      if (b.dark?.fog) expect(real(b.dark.until), b.id).toBe('fog');
    }
  });

  it('goes by it whatever the dice say, at the pace of the real armies', () => {
    for (const seed of [1, 2, 3]) {
      const s = createGame({ ...battle('spotsylvania-1864'), asItWas: true }, seed);
      const { rngState } = s;
      const seen = [s.sky!.weather];
      for (s.turn = 2; s.turn <= 14; s.turn++) {
        turnWeather(s);
        seen.push(s.sky!.weather);
        if (s.sky!.weather === 'downpour') expect(stepCost(s, 'infantry', { x: 0, y: 0 }, { x: 0, y: 0 })).toBe(stepCost({ ...s, sky: undefined }, 'infantry', { x: 0, y: 0 }, { x: 0, y: 0 }));
      }
      expect(seen.join()).toBe('clear,clear,clear,clear,clear,rain,fog,fog,downpour,downpour,rain,rain,rain,rain');
      expect(s.rngState).toBe(rngState);
    }
  });

  it('has the temperatures that were taken', () => {
    const s = createGame({ ...battle('gettysburg-1863'), asItWas: true }, 1);
    s.turn = 13;
    turnWeather(s);
    expect([temperature(s), s.sky!.guess]).toEqual([87, undefined]);
  });
});

describe('random battles', () => {
  const battles = Array.from({ length: 600 }, (_, i) => randomBattle(i + 1));

  it('are dry in some, never in the snow, and start in weather that the place and the hour can have', () => {
    const open = battles.filter((b) => !b.snow);
    expect(Math.abs(open.filter((b) => b.dryWoods).length / open.length - DRY_CHANCE)).toBeLessThan(0.06);
    expect(battles.filter((b) => b.dryWoods && b.snow)).toEqual([]);
    for (const b of battles) {
      expect(chances(b, hourOf({ scenario: b, turn: 1 } as GameState))[b.startWeather!], b.title).toBeGreaterThan(0);
      expect(createGame(b, 5).sky!.weather).toBe(b.startWeather);
    }
    expect(new Set(battles.map((b) => b.startWeather)).size).toBeGreaterThanOrEqual(5);
  });

  it('are the same every time', () => {
    for (const n of [7, 22]) expect([randomBattle(n).startWeather, randomBattle(n).climate, randomBattle(n).dryWoods]).toEqual([battles[n - 1].startWeather, battles[n - 1].climate, battles[n - 1].dryWoods]);
  });

  it('say everything that was rolled in their description, and what matters in the orders', () => {
    for (const b of battles) {
      const says = conditions(b);
      expect(says).toContain(`${WEATHER[b.startWeather!].name} to begin with`);
      expect(says).toContain(b.climate!.city);
      expect(/woods are dry/.test(says), b.title).toBe(!!b.dryWoods);
      expect(/on fire already/.test(says), b.title).toBe(!!b.startFires);
      expect(/Snow lies/.test(says), b.title).toBe(!!b.snow);
      for (const orders of [b.briefing.union, b.briefing.confederate].map((o) => o.join())) {
        expect(/woods are dry/.test(orders)).toBe(!!b.dryWoods);
        expect(/raining|thunderstorm|fog|snowing/.test(orders), b.title).toBe(!['clear', 'cloudy'].includes(b.startWeather!));
      }
    }
  });

  it('do not start in the rain with something on fire', () => {
    const sc = { ...battle('petersburg-1864'), climate: climateOf('mobile', 6), startFires: [{ x: 0, y: 0 }] } as Scenario;
    for (let i = 0; i < 100; i++) expect(WEATHER[firstWeather(sc, 14, i / 100)].damp).toBeFalsy();
  });
});

it('every battle has a description of its time and weather', () => {
  for (const b of BATTLES) expect(conditions(b), b.id).toMatch(b.skies ? /°F/ : /°F, .*%.* It can change\./);
  expect(conditions(TUTORIAL)).toBe('');
});

it('the description of Fort Sumter warns of the rain that always comes', () => {
  const says = conditions(BATTLES.find((b) => b.id === 'fort-sumter-1861')!);
  expect(says).toContain('there may be heavy rain later in the battle.');
  expect(says).not.toContain('%'); // the odds of April would say that it hardly ever rains
});
