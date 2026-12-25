// What is said at Fort Sumter has to be true of the battle that is being played.
import { expect, it } from 'vitest';
import { fireChance } from '../src/engine/blaze';
import { attackRange, createGame, endingOf, endTurn, fireEvents } from '../src/engine/rules';
import { battlesFor, PLANS, WAR } from '../src/scenario/campaigns';
import { withClimate } from '../src/scenario/climate';
import { FORT_SUMTER } from '../src/scenario/fortsumter';

const said = (...targets: string[]) => {
  const s = createGame(FORT_SUMTER);
  const unit = (id: string) => s.units.find((u) => u.id === id)!;
  return targets.map((id) => JSON.stringify(fireEvents(s, 'afterAction', { kind: 'attack', unit: unit('u_doubleday'), target: unit(id) })));
};

it('is in no campaign of the Confederates, who cannot be led there', () => {
  expect(FORT_SUMTER.onlySide).toBe('union');
  expect(PLANS.filter((p) => p.battles?.includes(FORT_SUMTER.id)).map((p) => p.side)).toEqual(['union']);
  const inWar = (side: 'union' | 'confederate' | null) => battlesFor(WAR, side).some((b) => b === FORT_SUMTER);
  expect([inWar('union'), inWar('confederate'), inWar(null)]).toEqual([true, false, true]);
});

it('has bread at the end only if one of the ships that bring it is afloat', () => {
  const s = createGame(FORT_SUMTER, 1);
  const bread = () => JSON.stringify(endingOf(s, 'union'));
  expect(bread()).toContain('any sign of the relief ships');
  while (s.turn < 5 || s.active !== 'union') endTurn(s);
  expect(bread()).toContain('no longer new');
  s.units = s.units.filter((u) => u.id !== 'u_lane');
  expect(bread()).toContain('no longer new');
  s.units = s.units.filter((u) => u.id !== 'u_pawnee');
  expect(bread()).toContain('bottom of the harbor');
});

it('the first shot only bounces off the Iron Battery', () => {
  const [iron, after] = said('c_iron', 'c_moultrie');
  expect(iron).toContain('It bounced off the Iron Battery');
  expect(after).not.toContain('first shot');
  const [other, then] = said('c_moultrie', 'c_iron');
  expect(other).toContain('first shot for the Union');
  expect(other).not.toContain('bounced');
  expect(then).not.toContain('first shot');
});

it.each([false, true])('it rains when the ships are seen in a shower, and the fires go out (historical mode: %s)', (asItWas) => {
  for (let seed = 1; seed <= 20; seed++) {
    const s = createGame({ ...withClimate(FORT_SUMTER), asItWas }, seed);
    let said: string[] = [];
    while (s.turn < 5 || s.active !== 'union') {
      s.blaze = [{ x: 10, y: 6 }];
      said = endTurn(s).events.map((e) => e.id);
    }
    expect(said).toContain('ships');
    expect(s.sky!.weather).toBe('rain');
    expect(s.blaze).toEqual([]);
    // then the stormy night, and a clear morning
    const sky: string[] = [];
    while (s.turn < 7) {
      const turn = s.turn;
      endTurn(s);
      if (s.turn > turn) sky.push(s.sky!.weather);
    }
    expect(sky).toEqual(['storm', 'clear']);
  }
});

it('nothing catches fire in the barracks while it rains, and fires there do not spread', () => {
  const s = createGame(withClimate(FORT_SUMTER), 1);
  s.turn = 8;
  const moultrie = s.units.find((u) => u.id === 'c_moultrie')!;
  for (const [weather, dry] of [['clear', true], ['cloudy', true], ['rain', false], ['storm', false], ['downpour', false]] as const) {
    s.sky!.weather = weather;
    expect(fireChance(s, moultrie) > 0, weather).toBe(dry);
    s.active = 'union';
    s.blaze = FORT_SUMTER.barracks!.tiles.slice(0, 3);
    s.result = null;
    endTurn(s);
    expect(s.blaze, weather).toHaveLength(dry ? 4 : 3);
  }
});

it('a fire in the barracks spreads only when the men have had their turn to put it out', () => {
  const s = createGame(withClimate(FORT_SUMTER), 1);
  s.turn = 2;
  const tiles = FORT_SUMTER.barracks!.tiles;
  const burn = (n: number, side: 'union' | 'confederate') => {
    s.active = side;
    s.sky!.weather = 'clear';
    s.blaze = tiles.slice(0, n);
    endTurn(s);
    return s.blaze.length;
  };
  expect(burn(3, 'confederate')).toBe(3); // not before the fort's men can do something about it
  expect(burn(2, 'union')).toBe(2);
  expect(burn(3, 'union')).toBe(4);
  expect(s.result).toBeNull();
  expect(burn(4, 'union')).toBe(5);
  expect(s.result?.winner).toBe('confederate');
});

it('the orders give the real ranges of the guns and mortars', () => {
  const s = createGame(FORT_SUMTER);
  const reach = (side: string, type: string) => [...new Set(s.units.filter((u) => u.side === side && u.type === type).map((u) => attackRange(s, u, u).max))];
  expect([reach('union', 'artillery'), reach('confederate', 'artillery'), reach('confederate', 'mortar')]).toEqual([[4], [4], [5]]);
  expect(FORT_SUMTER.briefing.union.join(' ')).toMatch(/up to 4 tiles away, and so can the enemy's artillery.*mortars can fire from up to 5 tiles away/);
});
