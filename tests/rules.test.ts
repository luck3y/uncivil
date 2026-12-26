import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { backTo, momentOf, packState, unpackState } from '../src/engine/keep';
import { attack, awaitsOrders, canCounter, capture, checkVictory, computeDamage, createGame, endTurn, forecast, keepsTaking, moveUnit, reachableTiles, shareLeft, STANDARD_RULES, strength, stunChance, targetsFrom, wholePercent } from '../src/engine/rules';
import { TERRAIN, trapped, UNIT_STATS } from '../src/engine/data';
import { nextAIAction } from '../src/engine/ai';
import { guardTarget } from '../src/engine/targets';
import { BATTLES } from '../src/scenario/index';
import type { Scenario, Terrain, UnitSpec, UnitType } from '../src/engine/types';
import { lineageOf } from '../src/engine/veterans';
import { unitRow } from '../src/ui/unitRow';
import { aidFor, aidLeft, workOptions } from '../src/engine/works';
import { field, the, u } from './field';

const open = (w: number, h = 3) => Array.from({ length: h }, () => '.'.repeat(w));
const goal: Scenario['objectives'] = [{ id: 'hill', name: 'The hill', x: 1, y: 1, owner: 'confederate', capturedBy: 'union' }];
const canReach = (s: ReturnType<typeof field>, id: string, x: number, y: number) => reachableTiles(s, the(s, id)).has(`${x},${y}`);

describe('the A+ column of the table in the side panel', () => {
  it.each(Object.keys(UNIT_STATS) as UnitType[])('is true of %s', (type) => {
    const stats = UNIT_STATS[type];
    const map = stats.guns && (type === 'ironclad' || type === 'gunboat') ? ['wwwwwwwww'] : ['.........'];
    // the enemy is at the right distance after one step
    const s = field(map, [u('me', 'union', 0, 0, type), u('foe', 'confederate', 1 + Math.max(1, stats.minRange), 0, map[0][0] === 'w' ? 'gunboat' : 'infantry')]);
    const says = unitRow(s, the(s, 'me'));
    if (stats.maxRange < stats.minRange) return expect([says.range, says.both]).toEqual(['–', '–']);
    moveUnit(s, the(s, 'me'), 1, 0);
    expect(says.both).toBe(targetsFrom(s, the(s, 'me'), the(s, 'me')).length > 0 ? 'Y' : 'N');
  });

  it('is that sharpshooters, artillery and mortars cannot do both', () => {
    const s = field(open(9), [u('a', 'union', 0, 0, 'sharpshooter'), u('b', 'union', 0, 1, 'artillery'), u('c', 'union', 0, 2, 'mortar'), u('d', 'union', 1, 0, 'horse'), u('foe', 'confederate', 8, 1)]);
    expect(['a', 'b', 'c', 'd'].map((id) => unitRow(s, the(s, id)).both)).toEqual(['N', 'N', 'N', 'Y']);
  });
});

describe('the rest of that table', () => {
  it('has the health left, the movement, the range and whether it is done', () => {
    const s = field(open(9), [u('a', 'union', 0, 0), u('b', 'union', 0, 1, 'artillery'), u('foe', 'confederate', 8, 1)]);
    the(s, 'a').hp = 45;
    expect(unitRow(s, the(s, 'a'))).toMatchObject({ health: '5/10', move: '3', range: '1' });
    expect(unitRow(s, the(s, 'b'))).toMatchObject({ health: '10/10', move: '4', range: '2–3' });
    expect(unitRow(s, the(s, 'a')).notes).not.toContain('Done this turn');
    the(s, 'a').acted = true;
    expect(unitRow(s, the(s, 'a')).notes).toContain('Done this turn');
  });

  it('has the ammunition left, or no end of it, and the medical supplies of an ambulance', () => {
    const units = [u('a', 'union', 0, 0), u('b', 'union', 0, 1, 'ambulance'), u('c', 'union', 0, 2, 'signal'), u('foe', 'confederate', 8, 1)];
    const says = (s: ReturnType<typeof field>) => ['a', 'b', 'c'].map((id) => unitRow(s, the(s, id))).map((r) => [r.supply, r.medical]);
    expect(says(field(open(9), units))).toEqual([['∞', false], ['2/2', true], ['–', false]]);
    const s = field(open(9), units, { advanced: ['ammo'] });
    the(s, 'a').volleys = 1;
    the(s, 'b').tended = 10;
    expect(says(s)).toEqual([['1/4', false], ['1/2', true], ['–', false]]);
  });

  it('says of a unit that never fights that it cannot, and leaves guns without ammunition to the line that says so', () => {
    const s = field(open(9), [u('a', 'union', 0, 0, 'ambulance'), u('b', 'union', 0, 1, 'artillery'), u('foe', 'confederate', 8, 1)], { advanced: ['ammo'] });
    the(s, 'b').volleys = 0;
    expect(unitRow(s, the(s, 'a')).notes).toContain('Cannot fight');
    expect(unitRow(s, the(s, 'b'))).toMatchObject({ range: '–', supply: '0/3' });
    expect(unitRow(s, the(s, 'b')).notes).not.toContain('Cannot fight');
  });

  it('has a star for each a brigade has earned, and nothing without', () => {
    const units = [{ ...u('a', 'union', 0, 0), name: 'Iron Brigade' }, u('foe', 'confederate', 8, 1)];
    const row = (s: ReturnType<typeof field>) => unitRow(s, the(s, 'a'));
    expect(row(field(open(9), units)).veteran).toBe('');
    const s = field(open(9), units, { veterans: { [lineageOf(the(field(open(9), units), 'a'))!]: 2 } });
    expect(row(s).veteran).toBe('★★');
    expect(row(s).notes).toContain('Veterans: +5% damage, fires back 10% harder');
  });

  it('gets something else from each star: harder hits, steadier replies, fewer losses', () => {
    const units = [{ ...u('a', 'union', 0, 0), name: 'Iron Brigade' }, { ...u('foe', 'confederate', 1, 0), name: 'Stonewall Brigade' }];
    const at = (mine: number, theirs = 0) => {
      const s = field(open(9), units, { veterans: { 'union:Iron Brigade': mine, 'confederate:Stonewall Brigade': theirs } });
      const hit = () => computeDamage(s, the(s, 'a'), 100, the(s, 'foe'), 100, 5);
      const mineToMove = hit();
      s.active = 'confederate'; // so that it is firing back
      return { hit: mineToMove, reply: hit() };
    };
    const none = at(0);
    expect(at(1).hit).toBeGreaterThan(none.hit);
    expect([at(2).hit, at(3).hit]).toEqual([at(1).hit, at(1).hit]);
    expect(at(1).reply).toBe(at(1).hit);
    expect(at(2).reply).toBeGreaterThan(at(1).reply);
    expect(at(3).reply).toBe(at(2).reply);
    expect(at(0, 2).hit).toBe(none.hit);
    expect(at(0, 3).hit).toBeLessThan(none.hit);
  });

  it('gives a battery on a hill its longer range', () => {
    const s = field(['h........'], [u('b', 'union', 0, 0, 'artillery'), u('foe', 'confederate', 8, 0)]);
    expect(unitRow(s, the(s, 'b')).range).toBe('2–4');
  });

  it('says a ship aground cannot move', () => {
    const s = field(['wwwwwwwww'], [u('b', 'union', 0, 0, 'gunboat'), u('foe', 'confederate', 8, 0, 'gunboat')], { aground: ['b'] });
    expect(unitRow(s, the(s, 'b'))).toMatchObject({ move: '0', both: '–' });
  });
});

describe('ships that fire over a hill', () => {
  const units = [u('boat', 'union', 0, 0, 'gunboat'), u('near', 'confederate', 3, 0), u('far', 'confederate', 7, 0), u('gone', 'confederate', 8, 0)];
  const usual = field(['w........'], units);
  const s = field(['w........'], units, { blindFire: { units: ['boat'], range: 7, cut: 0.5 } });

  it('reach further than other ships, but no further than they should', () => {
    expect(targetsFrom(usual, the(usual, 'boat'), the(usual, 'boat')).map((t) => t.id)).toEqual(['near']);
    expect(targetsFrom(s, the(s, 'boat'), the(s, 'boat')).map((t) => t.id)).toEqual(['near', 'far']);
  });

  it('do half the damage beyond their usual range, and all of it within', () => {
    const hit = (id: string) => computeDamage(s, the(s, 'boat'), 100, the(s, id), 100, 5);
    expect(hit('near')).toBe(computeDamage(usual, the(usual, 'boat'), 100, the(usual, 'near'), 100, 5));
    expect(Math.abs(hit('far') - hit('near') / 2)).toBeLessThanOrEqual(1);
  });

  it('do not fire back at what they cannot see', () => {
    expect(canCounter(s, the(s, 'far'), the(s, 'far'), the(s, 'boat'))).toBe(false);
    expect(canCounter(s, the(s, 'near'), the(s, 'near'), the(s, 'boat'))).toBe(true);
  });

  it('are the gunboats at Malvern Hill, which reach the fields in front of the crest from the river', () => {
    const battle = createGame(BATTLES.find((b) => b.id === 'malvern-hill-1862')!, 1);
    const { units: ships, range } = battle.scenario.blindFire!;
    const all = [...battle.scenario.units, ...battle.scenario.reinforcements.flatMap((r) => r.units)];
    expect(ships.map((id) => all.find((v) => v.id === id)?.type)).toEqual(['gunboat', 'ironclad']);
    expect(13 - range).toBeLessThan(battle.scenario.contest!.y);
  });

  it('are fired by the computer too, though its orders are to hold', () => {
    const waiting: UnitSpec = { ...u('boat', 'union', 0, 0, 'gunboat'), order: { kind: 'hold', radius: 1 } };
    const g = { ...field(['w.......'], [waiting, u('far', 'confederate', 7, 0)], { blindFire: { units: ['boat'], range: 7, cut: 0.25 } }), active: 'union' as const };
    expect(nextAIAction(g)).toMatchObject({ unitId: 'boat', then: 'attack', targetId: 'far' });
  });
});

describe('moving', () => {
  it('goes as far as the unit can: 3 for infantry, 6 for cavalry', () => {
    const s = field(open(9), [u('foot', 'union', 0, 0), u('horse', 'union', 0, 2, 'cavalry'), u('foe', 'confederate', 8, 1)]);
    expect([canReach(s, 'foot', 3, 0), canReach(s, 'foot', 4, 0)]).toEqual([true, false]);
    expect([canReach(s, 'horse', 6, 2), canReach(s, 'horse', 7, 2)]).toEqual([true, false]);
  });

  it('is slowed by hills and stopped by creeks', () => {
    const s = field(['.hh.', '.~~.'], [u('a', 'union', 0, 0), u('b', 'union', 0, 1), u('foe', 'confederate', 3, 1)]);
    expect([canReach(s, 'a', 1, 0), canReach(s, 'a', 2, 0)]).toEqual([true, false]);
    expect(canReach(s, 'b', 1, 1)).toBe(false);
  });

  it('passes through friends but not enemies, and stops on neither', () => {
    const s = field(['....', '~~~~'], [u('a', 'union', 0, 0), u('friend', 'union', 1, 0), u('foe', 'confederate', 3, 0)]);
    expect([canReach(s, 'a', 1, 0), canReach(s, 'a', 2, 0), canReach(s, 'a', 3, 0)]).toEqual([false, true, false]);
  });

  it('must stop beside an enemy only with zones of control', () => {
    const units = [u('a', 'union', 0, 0), u('foe', 'confederate', 1, 1)];
    expect(canReach(field(open(5), units), 'a', 2, 0)).toBe(true);
    expect(canReach(field(['...', '~.~'], units, { advanced: ['zoc'] }), 'a', 2, 0)).toBe(false);
  });

  it('keeps ships on the water, and slows them against the current', () => {
    const units = [u('ship', 'union', 3, 0, 'gunboat'), u('foe', 'confederate', 0, 1)];
    expect(canReach(field(['wwwwwww', '.......'], units), 'ship', 3, 1)).toBe(false);
    const s = field(['wwwwwww', '.......'], units, { upstream: 'west' });
    expect([canReach(s, 'ship', 1, 0), canReach(s, 'ship', 0, 0), canReach(s, 'ship', 6, 0)]).toEqual([true, false, true]);
  });
});

describe('fighting', () => {
  const duel = (map: string[], more: Partial<Scenario> = {}) => field(map, [u('a', 'union', 0, 0), u('b', 'confederate', 1, 0)], more);
  const hit = (s: ReturnType<typeof field>, luck = 0) => computeDamage(s, the(s, 'a'), the(s, 'a').hp, the(s, 'b'), the(s, 'b').hp, luck);

  it('does the damage it always did, more with luck and less to units in cover', () => {
    expect([hit(duel(['..'])), hit(duel(['..']), 9), hit(duel(['.h']))]).toEqual([21, 26, 16]);
  });

  it('does less the weaker the attacker is', () => {
    const s = duel(['..']);
    the(s, 'a').hp = 50;
    expect(hit(s)).toBe(10);
  });

  it('is answered with return fire, and the forecast holds for any luck', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const s = duel(['..']);
      s.rngState = seed;
      const f = forecast(s, the(s, 'a'), the(s, 'b'), { x: 0, y: 0 });
      const r = attack(s, the(s, 'a'), the(s, 'b'));
      expect(r.damage).toBeGreaterThanOrEqual(f.minDamage);
      expect(r.damage).toBeLessThanOrEqual(f.maxDamage);
      expect(r.counter).toBeGreaterThan(0);
      expect(r.counter).toBeLessThanOrEqual(f.counterMax);
      expect([the(s, 'a').hp, the(s, 'b').hp]).toEqual([100 - r.counter, 100 - r.damage]);
    }
  });

  it('takes a destroyed unit off the map, and it does not fire back', () => {
    const s = field(open(4), [u('a', 'union', 0, 0), u('b', 'confederate', 1, 0, 'infantry', 5), u('c', 'confederate', 3, 0)]);
    expect(attack(s, the(s, 'a'), the(s, 'b'))).toMatchObject({ damage: 5, counter: 0, defenderDestroyed: true });
    expect(s.units.map((v) => v.id)).toEqual(['a', 'c']);
    expect(s.losses.confederate).toMatchObject({ hp: 5, units: 1 });
  });

  it('lets artillery fire at 2 to 3 tiles, one more from a hill, and not after moving', () => {
    const units = [u('guns', 'union', 0, 0, 'artillery'), ...[1, 2, 3, 4].map((x) => u(`at${x}`, 'confederate', x, 0))];
    const inReach = (s: ReturnType<typeof field>) => targetsFrom(s, the(s, 'guns'), the(s, 'guns')).map((t) => t.id);
    const s = field(['.....'], units);
    expect(inReach(s)).toEqual(['at2', 'at3']);
    expect(inReach(field(['h....'], units))).toEqual(['at2', 'at3', 'at4']);
    the(s, 'guns').moved = true;
    expect(inReach(s)).toEqual([]);
  });

  it('answers only the first attacker with one reprisal a turn, unless dug in, and is ready again the next turn', () => {
    const units = [u('a', 'union', 0, 0), u('c', 'union', 2, 0), u('b', 'confederate', 1, 0)];
    const second = (map: string[], advanced: Scenario['advanced']) => {
      const s = field(map, units, { advanced });
      attack(s, the(s, 'a'), the(s, 'b'));
      const answers = canCounter(s, the(s, 'c'), the(s, 'c'), the(s, 'b'));
      endTurn(s);
      return [answers, canCounter(s, the(s, 'c'), the(s, 'c'), the(s, 'b'))];
    };
    expect(second(['...'], ['reprisal'])).toEqual([false, true]);
    expect(second(['...'], [])).toEqual([true, true]);
    expect(second(['.W.'], ['reprisal'])).toEqual([true, true]);
  });

  it('hits harder with friends around the target under Flanking', () => {
    const units = [u('a', 'union', 0, 0), u('b', 'confederate', 1, 0), u('c', 'union', 2, 0)];
    expect([hit(field(['...'], units)), hit(field(['...'], units, { advanced: ['flanking'] }))]).toEqual([21, 23]);
  });

  it('uses up ammunition under that rule, and falls to half strength without any', () => {
    const s = duel(['..'], { advanced: ['ammo'] });
    for (let i = 0; i < 4; i++) {
      the(s, 'b').hp = the(s, 'a').hp = 100;
      attack(s, the(s, 'a'), the(s, 'b'));
    }
    the(s, 'b').hp = the(s, 'a').hp = 100;
    expect(the(s, 'a').volleys).toBe(0);
    expect(hit(s)).toBe(10);
  });
});

describe('an army that is wiped out', () => {
  const late = (side: 'union' | 'confederate'): Partial<Scenario> => ({ reinforcements: [{ turn: 9, side, units: [u('late', side, 4, 0)] }] });

  it('has lost, whoever was still on the way', () => {
    const s = field(open(5), [u('a', 'union', 0, 0), u('foe', 'confederate', 1, 0, 'infantry', 1)], { ...late('confederate'), noRoutWhileWaiting: ['confederate'] });
    attack(s, the(s, 'a'), the(s, 'foe'));
    expect(s.result).toMatchObject({ winner: 'union', reason: 'annihilation' });
  });

  it('is not one that has yet to come', () => {
    const s = field(open(5), [u('a', 'union', 0, 0)], late('confederate'));
    endTurn(s);
    expect(s.result).toBeNull();
  });
});

describe('the counterattack', () => {
  /** The Union has just taken the hill, on its own turn. */
  const fallen = (more: UnitSpec[] = [], extra: Partial<Scenario> = {}) => {
    const s = field(['.....', '.*...'], [u('a', 'union', 1, 1), u('b', 'union', 0, 0), u('foe', 'confederate', 3, 1), ...more], { objectives: goal, advanced: ['contested'], ...extra });
    s.objectives[0].capturePoints = 1;
    capture(s, the(s, 'a'));
    return s;
  };

  it('wins a place back for a unit that stands on it as its turn ends, with its health in points', () => {
    const s = fallen();
    endTurn(s);
    s.units = s.units.filter((v) => v.id !== 'a'); // driven off
    the(s, 'foe').hp = 65;
    moveUnit(s, the(s, 'foe'), 1, 1);
    endTurn(s);
    expect(s.result).toBeNull();
    expect(s.objectives[0]).toMatchObject({ owner: 'confederate', capturePoints: 7 });
  });

  it.each([['nobody stands there', []], ['only a unit that cannot fight does', [u('van', 'confederate', 2, 1, 'ambulance')]]] as [string, UnitSpec[]][])('fails if %s', (_what, more) => {
    const s = fallen(more);
    endTurn(s);
    s.units = s.units.filter((v) => v.id !== 'a');
    if (more.length) moveUnit(s, the(s, 'van'), 1, 1);
    endTurn(s);
    expect(s.result).toMatchObject({ winner: 'union', reason: 'objective' });
  });

  it('does not come after the last turn', () => {
    const s = fallen([], { turnLimit: 1, turnLimitWinner: 'confederate', firstSide: 'confederate' });
    s.active = 'union';
    endTurn(s);
    expect(s.result).toMatchObject({ winner: 'union', reason: 'objective' });
  });

  it('is what the computer uses its turn for', () => {
    const s = fallen([u('foe2', 'confederate', 3, 0)]);
    endTurn(s);
    the(s, 'a').hp = 5;
    for (let n = 0; n < 20; n++) { const a = nextAIAction(s); if (!a) break; performAction(s, a); }
    endTurn(s);
    expect(s.result).toBeNull();
    expect(s.objectives[0].owner).toBe('confederate');
  });

  it('is not needed while a side that wants two places has only one', () => {
    const two: Scenario['objectives'] = [...goal, { id: 'mill', name: 'The mill', x: 4, y: 0, owner: 'confederate', capturedBy: 'union' }];
    const s = fallen([], { objectives: two, needsAll: ['union'] });
    endTurn(s);
    endTurn(s);
    expect(s.result).toBeNull();
    s.objectives[1].owner = 'union';
    endTurn(s);
    endTurn(s);
    expect(s.result).toMatchObject({ winner: 'union', detail: 'The hill and The mill have fallen.' });
    // where either will do, one is enough
    const either = fallen([], { objectives: two });
    endTurn(either);
    endTurn(either);
    expect(either.result).toMatchObject({ winner: 'union' });
  });
});

describe('taking an objective', () => {
  const siege = (advanced: Scenario['advanced'] = [], hp = 100) => field(['.....', '.*...'], [u('a', 'union', 1, 1, 'infantry', hp), u('foe', 'confederate', 4, 0)], { objectives: goal, advanced });

  it('takes two turns at full strength, and wins the battle once the other side has had its turn', () => {
    const s = siege();
    expect(capture(s, the(s, 'a'))).toEqual({ done: false, left: 10 });
    endTurn(s);
    endTurn(s);
    expect(capture(s, the(s, 'a'))).toEqual({ done: true, left: 0 });
    expect(s.result).toBeNull();
    endTurn(s);
    expect(s.result).toBeNull();
    endTurn(s);
    expect(s.result).toMatchObject({ winner: 'union', reason: 'objective', detail: 'The hill has fallen.' });
  });

  it('takes longer the weaker the unit', () => {
    const s = siege([], 35);
    expect(capture(s, the(s, 'a')).left).toBe(16);
  });

  it('is only for infantry', () => {
    const s = field(['.*'], [u('horse', 'union', 1, 0, 'cavalry'), u('foe', 'confederate', 0, 0)], { objectives: [{ ...goal[0], y: 0 }] });
    expect(capture(s, the(s, 'horse')).done).toBe(false);
    expect(s.objectives[0].capturePoints).toBe(20);
  });

  it('starts again when the unit leaves, but under Contested ground it recovers bit by bit', () => {
    const leave = (advanced: Scenario['advanced']) => {
      const s = siege(advanced);
      capture(s, the(s, 'a'));
      endTurn(s);
      endTurn(s);
      const held = s.objectives[0].capturePoints;
      moveUnit(s, the(s, 'a'), 1, 0);
      const left = s.objectives[0].capturePoints;
      endTurn(s);
      endTurn(s);
      return [held, left, s.objectives[0].capturePoints];
    };
    expect(leave([])).toEqual([10, 20, 20]);
    expect(leave(['contested'])).toEqual([10, 10, 12]);
  });
});

describe('turns and winning', () => {
  it('goes from side to side, and gives each its units back', () => {
    const s = field(open(5), [u('a', 'union', 0, 0), u('b', 'confederate', 4, 0)]);
    expect(performAction(s, { unitId: 'a', to: { x: 1, y: 0 }, then: 'wait' }).ok).toBe(true);
    expect(performAction(s, { unitId: 'a', to: { x: 2, y: 0 }, then: 'wait' }).ok).toBe(false);
    expect(performAction(s, { unitId: 'b', to: { x: 3, y: 0 }, then: 'wait' }).ok).toBe(false);
    endTurn(s);
    expect([s.active, s.turn]).toEqual(['confederate', 1]);
    endTurn(s);
    expect([s.active, s.turn, the(s, 'a').acted, the(s, 'a').moved]).toEqual(['union', 2, false, false]);
  });

  it('ends at the turn limit, for the side that had to hold out', () => {
    const s = field(open(5), [u('a', 'union', 0, 0), u('b', 'confederate', 4, 0)], { turnLimit: 3 });
    for (let i = 0; i < 5; i++) endTurn(s);
    expect(s.result).toBeNull();
    endTurn(s);
    expect(s.result).toMatchObject({ winner: 'confederate', reason: 'turnLimit' });
    endTurn(s);
    expect(s.turn).toBe(3);
  });

  it('ends when an army is destroyed, or falls below the strength at which it breaks', () => {
    const last = field(open(3), [u('a', 'union', 0, 0), u('b', 'confederate', 1, 0, 'infantry', 5)]);
    attack(last, the(last, 'a'), the(last, 'b'));
    expect(last.result).toMatchObject({ winner: 'union', reason: 'annihilation' });
    const s = field(open(5), [u('a', 'union', 0, 0), u('b', 'confederate', 1, 0, 'infantry', 10), u('c', 'confederate', 4, 0, 'infantry', 10)], { routThreshold: { union: 0.3, confederate: 0.6 } });
    attack(s, the(s, 'a'), the(s, 'b'));
    expect(s.result).toMatchObject({ winner: 'union', reason: 'rout' });
  });

  it('keeps a unit taking a place, in no need of orders, until it is taken or it gets another', () => {
    const start = () => {
      const s = field(open(5), [u('a', 'union', 1, 1), u('foe', 'confederate', 4, 2)], { objectives: goal });
      the(s, 'a').hp = 80;
      performAction(s, { unitId: 'a', to: { x: 1, y: 1 }, then: 'capture' });
      endTurn(s);
      endTurn(s);
      return s;
    };
    const s = start();
    expect([the(s, 'a').acted, keepsTaking(s, the(s, 'a')), awaitsOrders(s, the(s, 'a'))]).toEqual([false, true, false]);
    expect(packState(s).units.find((v) => v.id === 'a')!.taking).toBe(true);
    // another order, even to wait, ends it
    performAction(s, { unitId: 'a', to: { x: 1, y: 1 }, then: 'wait' });
    expect(keepsTaking(s, the(s, 'a'))).toBe(false);
    // and so does having taken it
    const t = start();
    t.objectives[0].capturePoints = 8;
    performAction(t, { unitId: 'a', to: { x: 1, y: 1 }, then: 'capture' });
    expect(t.objectives[0].owner).toBe('union');
    expect(keepsTaking(t, the(t, 'a'))).toBe(false);
  });

  it('has a unit on guard attack whoever in range it hurts most, and stay on guard', () => {
    const s = field(open(6), [u('a', 'union', 1, 1), u('strong', 'confederate', 2, 1), u('weak', 'confederate', 1, 2), u('far', 'confederate', 5, 1), u('b', 'union', 5, 0)]);
    the(s, 'weak').hp = 20;
    expect(guardTarget(s, the(s, 'a'))).toBeNull(); // not on guard
    the(s, 'a').guard = true;
    const target = guardTarget(s, the(s, 'a'))!;
    const hurt = (id: string) => forecast(s, the(s, 'a'), the(s, id), { x: 1, y: 1 }).maxDamage;
    expect(hurt(target.id)).toBe(Math.max(hurt('strong'), hurt('weak')));
    performAction(s, { unitId: 'a', to: { x: 1, y: 1 }, then: 'attack', targetId: target.id, guard: true });
    expect(the(s, 'a')).toMatchObject({ x: 1, y: 1, acted: true, guard: true });
    expect(guardTarget(s, the(s, 'a'))).toBeNull(); // once a turn
    // with nobody in range it stays quiet
    the(s, 'b').guard = true;
    the(s, 'far').x = 3;
    expect(guardTarget(s, the(s, 'b'))).toBeNull();
  });

  it('keeps a unit on guard, in no need of orders, until it gets another', () => {
    const s = field(open(5), [u('a', 'union', 0, 0), u('b', 'union', 0, 2), u('foe', 'confederate', 4, 2)]);
    performAction(s, { unitId: 'a', to: { x: 1, y: 0 }, then: 'wait', guard: true });
    for (let i = 0; i < 4; i++) endTurn(s);
    expect(s.active).toBe('union');
    expect([awaitsOrders(s, the(s, 'a')), awaitsOrders(s, the(s, 'b'))]).toEqual([false, true]);
    s.result = { winner: 'union', reason: 'turnLimit', detail: '' }; // and nobody does once the battle is over
    expect(awaitsOrders(s, the(s, 'b'))).toBe(false);
    s.result = null;
    expect(the(s, 'a')).toMatchObject({ x: 1, y: 0, acted: false, guard: true });
    // it survives saving and Undo, and another order ends it
    const before = momentOf(s);
    performAction(s, { unitId: 'a', to: { x: 2, y: 0 }, then: 'wait' });
    expect(the(s, 'a').guard).toBeUndefined();
    backTo(s, before);
    expect(the(s, 'a').guard).toBe(true);
    expect(packState(s).units.find((v) => v.id === 'a')!.guard).toBe(true);
    performAction(s, { unitId: 'a', to: { x: 2, y: 0 }, then: 'wait' });
    endTurn(s);
    endTurn(s);
    expect(awaitsOrders(s, the(s, 'a'))).toBe(true);
  });

  it('brings reinforcements on their turn, beside their tile when somebody stands on it', () => {
    const s = field(open(5), [u('a', 'union', 0, 0), u('b', 'confederate', 4, 2)], { reinforcements: [{ turn: 2, side: 'union', units: [u('late', 'union', 0, 0)] }] });
    endTurn(s);
    expect(s.units).toHaveLength(2);
    expect(endTurn(s).arrived.map((v) => v.id)).toEqual(['late']);
    expect(Math.abs(the(s, 'late').x) + Math.abs(the(s, 'late').y)).toBe(1);
    expect([strength(s, 'union'), s.fielded.union]).toEqual([200, 200]);
  });

  it('lets units leave by the way off, and wins once enough have', () => {
    const s = field(open(5), [u('a', 'union', 1, 0), u('b', 'union', 1, 1), u('foe', 'confederate', 4, 2)], { exit: { side: 'union', x: 0, need: 2, what: 'The army' } });
    expect(performAction(s, { unitId: 'a', to: { x: 0, y: 0 }, then: 'wait' }).escaped).toBe(true);
    expect(s.result).toBeNull();
    performAction(s, { unitId: 'b', to: { x: 0, y: 1 }, then: 'wait' });
    expect(s.result).toMatchObject({ winner: 'union', reason: 'objective' });
  });
});

describe('an army whose units get away', () => {
  // two of five are gone already, and one more leaves with all its health
  const start = (more: Parameters<typeof field>[2] = {}) => {
    const s = field(open(5), [u('a', 'union', 1, 0), u('b', 'union', 1, 1), u('foe', 'confederate', 4, 2)], { exit: { side: 'union', x: 0, need: 4, what: 'The army' }, routThreshold: { union: 0.35, confederate: 0 }, ...more });
    s.fielded.union = 500;
    return s;
  };
  const leave = (s: ReturnType<typeof field>) => performAction(s, { unitId: 'a', to: { x: 0, y: 0 }, then: 'wait' });

  it('is no closer to breaking for it, now or in a saved battle', () => {
    const s = start();
    expect(shareLeft(s, 'union')).toBeCloseTo(0.4);
    expect(leave(s).escaped).toBe(true);
    expect(s.result).toBeNull();
    expect(shareLeft(s, 'union')).toBeCloseTo(0.4);
    const again = start();
    unpackState(again, packState(s));
    expect(shareLeft(again, 'union')).toBeCloseTo(0.4);
  });

  it('still breaks from what is lost after that', () => {
    const s = start();
    leave(s);
    the(s, 'b').hp = 70;
    checkVictory(s);
    expect(s.result).toMatchObject({ winner: 'confederate', reason: 'rout' });
  });

  it('broke in replays from before', () => {
    const s = start({ oldAway: true });
    leave(s);
    expect(s.result).toMatchObject({ winner: 'confederate', reason: 'rout' });
  });
});

describe('spiked logs', () => {
  const crew = (more: UnitSpec[] = []) => field(['....', '.=f.', '....'], [u('eng', 'union', 1, 0, 'engineer'), u('foe', 'confederate', 3, 2), ...more]);
  const set = (s: ReturnType<typeof field>, at = { x: 1, y: 1 }) => performAction(s, { unitId: 'eng', to: { x: 1, y: 0 }, then: 'work', work: 'spike', at });

  it('are set by engineers on open ground beside them, and not under anybody', () => {
    const tiles = (s: ReturnType<typeof field>) => workOptions(s, the(s, 'eng'), the(s, 'eng')).find((o) => o.kind === 'spike')?.tiles.map((p) => `${p.x},${p.y}`).sort();
    expect(tiles(crew())).toEqual(['0,0', '1,1', '2,0']);
    expect(tiles(crew([u('friend', 'union', 0, 0)]))).toEqual(['1,1', '2,0']);
    const s = crew();
    expect(set(s).work).toBeTruthy();
    expect(s.terrain[1][1]).toBe('spikes');
    expect(the(s, 'eng').acted).toBe(true);
  });

  it('stop horses, guns and wagons, and slow men on foot', () => {
    const pass = (type: UnitType) => canReach(field(['.k..'], [u('me', 'union', 0, 0, type), u('foe', 'confederate', 3, 0)]), 'me', 1, 0);
    expect((['infantry', 'dismounted', 'sharpshooter', 'engineer'] as const).map(pass)).toEqual([true, true, true, true]);
    expect((['cavalry', 'artillery', 'horse', 'mortar', 'wagon', 'ambulance'] as const).map(pass)).toEqual([false, false, false, false, false, false]);
    expect(canReach(field(['.kk.'], [u('me', 'union', 0, 0), u('foe', 'confederate', 3, 0)]), 'me', 2, 0)).toBe(false);
  });

  it('get whoever is among them hit 20% harder from outside', () => {
    const hit = (map: string) => { const s = field([map], [u('me', 'union', 0, 0), u('foe', 'confederate', 1, 0)]); return computeDamage(s, the(s, 'me'), 100, the(s, 'foe'), 100, 5); };
    expect(hit('.k')).toBe(Math.floor(hit('.=') * 1.2));
    expect(hit('kk')).toBe(hit('.='));
  });

  it('are worse than stumps and wire, which make it 10%, and nothing in a replay from before they did', () => {
    const hit = (map: string, more: Partial<Scenario> = {}) => { const s = field([map], [u('me', 'union', 0, 0), u('foe', 'confederate', 1, 0)], more); return computeDamage(s, the(s, 'me'), 100, the(s, 'foe'), 100, 5); };
    expect(hit('.x')).toBe(Math.floor(hit('.=') * 1.1));
    expect(hit('.x', { oldWire: true })).toBe(hit('.='));
  });

  it('are cleared by engineers, and the ground is as it was', () => {
    const s = crew([u('friend', 'union', 0, 0)]); // engineers alone are not an army
    set(s);
    endTurn(s);
    endTurn(s);
    expect(performAction(s, { unitId: 'eng', to: { x: 1, y: 0 }, then: 'work', work: 'clear', at: { x: 1, y: 1 } }).work).toBeTruthy();
    expect(s.terrain[1][1]).toBe('road');
  });

  it("are cleared by the computer's engineers when they attack", () => {
    const s = field(['.k..........'], [{ ...u('eng', 'union', 0, 0, 'engineer'), order: { kind: 'attack' } }, u('foe', 'confederate', 11, 0)]);
    expect(nextAIAction(s)).toMatchObject({ unitId: 'eng', work: 'clear', at: { x: 1, y: 0 } });
  });

  // the engineers and the line they are with are dug in, with open ground between them and the enemy
  const line = (friend: UnitSpec['order'], foeAt = 6, map = ['=========', '.........']) => {
    const s = field(map, [{ ...u('eng', 'union', 1, 0, 'engineer'), order: { kind: 'hold', radius: 0 } }, { ...u('friend', 'union', 1, 1), order: friend }, u('foe', 'confederate', foeAt, 1)]);
    for (const x of [0, 1]) for (const y of [0, 1]) s.terrain[y][x] = 'works';
    s.terrain[0][2] = 'plain';
    s.terrain[1][2] = 'plain';
    the(s, 'friend').acted = true;
    return s;
  };

  it("are set by the computer's engineers before a line that is to hold", () => {
    const s = field(['.........', '.........'], [{ ...u('eng', 'union', 2, 0, 'engineer'), order: { kind: 'hold', radius: 0 } }, { ...u('friend', 'union', 2, 1), order: { kind: 'hold', radius: 0 } }, u('foe', 'confederate', 7, 1)]);
    the(s, 'friend').acted = true;
    const works: string[] = [];
    for (let i = 0; i < 4; i++) {
      const a = nextAIAction(s)!;
      works.push(a.then === 'work' ? `${a.work} ${a.at!.x},${a.at!.y}` : a.then);
      performAction(s, a);
      endTurn(s);
      endTurn(s);
      the(s, 'friend').acted = true;
    }
    expect(works.slice(0, 2).sort()).toEqual(['dig 2,0', 'dig 2,1']); // cover for the men first
    expect(works.slice(2)).toContain('spike 3,0'); // the only free tile on the enemy's side that the engineers can reach
  });

  it('are not set behind others who would meet the enemy first, as inside a fort', () => {
    const s = line({ kind: 'hold', radius: 0 });
    expect(nextAIAction(s)).toMatchObject({ unitId: 'eng', work: 'spike', at: { x: 2, y: 0 } });
    const wall = field(['=========', '.........'], [{ ...u('eng', 'union', 1, 0, 'engineer'), order: { kind: 'hold', radius: 0 } }, { ...u('friend', 'union', 1, 1), order: { kind: 'hold', radius: 0 } }, { ...u('wall', 'union', 3, 0), order: { kind: 'hold', radius: 0 } }, u('foe', 'confederate', 6, 0)]);
    wall.terrain = wall.terrain.map((r, y) => r.map((_, x) => (x < 2 ? 'works' : y ? 'river' : 'plain')));
    for (const id of ['friend', 'wall']) the(wall, id).acted = true;
    expect(nextAIAction(wall)?.work).not.toBe('spike');
  });

  it('are not set where their own side is still to go forward, or with the enemy upon them', () => {
    const work = (s: ReturnType<typeof field>) => nextAIAction(s)?.work;
    expect(work(line({ kind: 'attack' }))).not.toBe('spike');
    expect(work(line({ kind: 'hold', radius: 0 }, 2))).not.toBe('spike');
  });
});

describe('engineers and ambulances', () => {
  it('lays a bridge that others can cross', () => {
    const s = field(['.~.'], [u('eng', 'union', 0, 0, 'engineer'), u('foe', 'confederate', 2, 0)]);
    expect(performAction(s, { unitId: 'eng', to: { x: 0, y: 0 }, then: 'work', work: 'bridge', at: { x: 1, y: 0 } }).work?.terrain).toBe('bridge');
    expect(s.terrain[0][1]).toBe('bridge');
  });

  it('tends the wounded, but never past the strength they began with', () => {
    const s = field(open(4), [u('amb', 'union', 0, 0, 'ambulance'), u('hurt', 'union', 1, 0, 'infantry', 80), u('foe', 'confederate', 3, 2)]);
    the(s, 'hurt').hp = 75;
    performAction(s, { unitId: 'amb', to: { x: 0, y: 0 }, then: 'work', work: 'tend', at: { x: 1, y: 0 } });
    expect([the(s, 'hurt').hp, aidLeft(s, the(s, 'amb'))]).toEqual([80, 5]); // 15% of 80, in whole health, less the 5 given
  });

  it('has supplies by the size of the army, that grow with its reinforcements and run out', () => {
    const s = field(open(4), [u('amb', 'union', 0, 0, 'ambulance'), u('hurt', 'union', 1, 0), u('foe', 'confederate', 3, 2)]);
    const [amb, hurt] = [the(s, 'amb'), the(s, 'hurt')];
    hurt.hp = 40;
    s.fielded.union = 1000;
    expect([aidLeft(s, amb), aidFor(s, amb, hurt)]).toEqual([150, 20]);
    s.fielded.union += 1000;
    expect(aidLeft(s, amb)).toBe(300);
    amb.tended = 295;
    expect(aidFor(s, amb, hurt)).toBe(5);
    amb.tended = 300;
    expect([aidFor(s, amb, hurt), workOptions(s, amb, amb).length]).toEqual([0, 0]);
  });

  it('is not driven by the computer to where the enemy takes it at once', () => {
    // at Antietam it went in alone on the first turn, and was gone on the second in every game
    const antietam = BATTLES.find((b) => b.id === 'antietam-1862')!;
    const alive = [1, 2, 3, 4].filter((seed) => {
      const s = createGame({ ...antietam, advanced: [...STANDARD_RULES] }, seed);
      while (!s.result && s.turn < 4) {
        const a = nextAIAction(s);
        if (a) performAction(s, a);
        else endTurn(s);
      }
      return s.units.some((v) => v.type === 'ambulance');
    });
    expect(alive.length).toBeGreaterThanOrEqual(3);
  });
});

describe('undo', () => {
  const busy = () =>
    field(['.~..', '.*..', '....'], [u('a', 'union', 1, 2), u('eng', 'union', 0, 0, 'engineer'), u('b', 'confederate', 2, 2), u('c', 'confederate', 3, 0)], { objectives: goal });
  const plain = (s: ReturnType<typeof field>) => JSON.stringify({ ...s, scenario: 0, firedEvents: [...s.firedEvents] });

  it.each([
    ['an attack', { unitId: 'a', to: { x: 1, y: 2 }, then: 'attack', targetId: 'b' }],
    ['a capture', { unitId: 'a', to: { x: 1, y: 1 }, then: 'capture' }],
    ['a bridge', { unitId: 'eng', to: { x: 0, y: 0 }, then: 'work', work: 'bridge', at: { x: 1, y: 0 } }],
  ] as const)('takes back %s completely, and the same order again ends the same way', (_, order) => {
    const s = busy();
    const before = plain(s);
    const kept = momentOf(s);
    performAction(s, order);
    const after = plain(s);
    expect(after).not.toBe(before);
    backTo(s, kept);
    expect(plain(s)).toBe(before);
    performAction(s, order);
    expect(plain(s)).toBe(after);
  });
});

describe('dismounted cavalry', () => {
  const objectives: Scenario['objectives'] = [{ id: 'mill', name: 'The mill', x: 4, y: 0, owner: 'confederate', capturedBy: 'union' }];
  const riders = () => field(open(12), [u('cav', 'union', 0, 0, 'cavalry', 80), u('foe', 'confederate', 11, 2)], { objectives, advanced: ['dismount'] });
  const here = (x: number, y: number) => ({ to: { x, y }, then: 'work' as const, at: { x, y } });

  it('gets down after a ride, takes the objective from its next turn, and mounts up again', () => {
    const s = riders();
    expect(performAction(s, { unitId: 'cav', work: 'dismount', ...here(4, 0) }).work).toBeTruthy();
    expect(the(s, 'cav')).toMatchObject({ type: 'dismounted', x: 4, y: 0, hp: 80, acted: true });
    expect(performAction(s, { unitId: 'cav', to: { x: 4, y: 0 }, then: 'capture' }).ok).toBe(false);
    endTurn(s);
    endTurn(s);
    expect(reachableTiles(s, the(s, 'cav')).has('7,0')).toBe(true);
    expect(reachableTiles(s, the(s, 'cav')).has('8,0')).toBe(false);
    performAction(s, { unitId: 'cav', to: { x: 4, y: 0 }, then: 'capture' });
    expect(s.objectives[0].capturePoints).toBe(12);
    endTurn(s);
    endTurn(s);
    performAction(s, { unitId: 'cav', work: 'mount', ...here(4, 0) });
    expect(the(s, 'cav')).toMatchObject({ type: 'cavalry', acted: true });
  });

  it('needs the rule, and cavalry that has not acted', () => {
    const kinds = (s: ReturnType<typeof field>, id: string) => workOptions(s, the(s, id), the(s, id)).map((o) => o.kind);
    expect(kinds(riders(), 'cav')).toEqual(['dismount']);
    expect(kinds(field(open(12), [u('cav', 'union', 0, 0, 'cavalry')]), 'cav')).toEqual([]);
    expect(kinds(field(open(12), [u('inf', 'union', 0, 0)], { advanced: ['dismount'] }), 'inf')).toEqual([]);
    const tired = riders();
    the(tired, 'cav').acted = true;
    expect(kinds(tired, 'cav')).toEqual([]);
  });

  it('hits infantry less hard than infantry does, and has no better armor', () => {
    const s = field(open(3), [u('foot', 'union', 0, 0, 'dismounted'), u('inf', 'union', 0, 1), u('foe', 'confederate', 1, 0)]);
    const hit = (a: string, b: string) => computeDamage(s, the(s, a), 100, the(s, b), 100, 5);
    expect(hit('foot', 'foe')).toBeLessThan(hit('inf', 'foe'));
    expect(hit('foe', 'foot')).toBe(hit('foe', 'inf'));
  });

  it('is what the computer does at an open objective without infantry near, and it takes it', () => {
    const s = riders();
    expect(nextAIAction(s)).toMatchObject({ unitId: 'cav', then: 'work', work: 'dismount', to: { x: 4, y: 0 } });
    performAction(s, nextAIAction(s)!);
    endTurn(s);
    endTurn(s);
    expect(nextAIAction(s)).toMatchObject({ unitId: 'cav', then: 'capture' });
    const plain = field(open(12), [u('cav', 'union', 0, 0, 'cavalry'), u('foe', 'confederate', 11, 2)], { objectives });
    expect(nextAIAction(plain)?.then).not.toBe('work');
  });

  it('mounts up again, in the hands of the computer, when it has nothing to do on foot', () => {
    const s = field(open(20), [u('foot', 'union', 0, 0, 'dismounted'), u('foe', 'confederate', 19, 2)], { advanced: ['dismount'] });
    expect(nextAIAction(s)).toMatchObject({ unitId: 'foot', then: 'work', work: 'mount' });
  });
});

describe('the line of fire', () => {
  const hits = (map: string[], type: UnitType, at: [number, number], foe: [number, number], more: Partial<Scenario> = {}) => {
    const s = field(map, [u('me', 'union', ...at, type), u('foe', 'confederate', ...foe)], more);
    return targetsFrom(s, the(s, 'me'), the(s, 'me')).length > 0;
  };

  it.each([['woods', 'f'], ['a hill', 'h'], ['a farmhouse', 'o'], ['a village', 't'], ['a fort wall', 'W']])('is blocked by %s in between', (_name, c) => {
    for (const type of ['artillery', 'horse', 'sharpshooter'] as const) {
      expect(hits(['...'], type, [0, 0], [2, 0]), type).toBe(true);
      expect(hits([`.${c}.`], type, [0, 0], [2, 0]), type).toBe(false);
    }
  });

  it('is not blocked by the cover that either of them is in', () => {
    for (const map of ['f..', '..f', 'h.h', 't.f', 'W.f']) expect(hits([map], 'horse', [0, 0], [2, 0]), map).toBe(true);
  });

  it('is not blocked for a mortar', () => {
    expect(hits(['.fht.'], 'mortar', [0, 0], [4, 0])).toBe(true);
  });

  it('is not blocked by earthworks, a road or other units', () => {
    const s = field(['.=.'], [u('me', 'union', 0, 0, 'horse'), u('friend', 'union', 1, 0), u('foe', 'confederate', 2, 0)]);
    expect(targetsFrom(s, the(s, 'me'), the(s, 'me')).map((t) => t.id)).toEqual(['foe']);
    s.terrain[0][1] = 'works';
    expect(targetsFrom(s, the(s, 'me'), the(s, 'me')).map((t) => t.id)).toEqual(['foe']);
  });

  it('is clear around a corner if one of the shortest ways is', () => {
    expect(hits(['.f', '..'], 'horse', [0, 0], [1, 1])).toBe(true);
    expect(hits(['.f', 'f.'], 'horse', [0, 0], [1, 1])).toBe(false);
  });

  it('is not blocked by the walls of the fort that one of them is in', () => {
    expect(hits(['WW.'], 'horse', [0, 0], [2, 0])).toBe(true);
    expect(hits(['.WW'], 'horse', [0, 0], [2, 0])).toBe(true);
  });

  it('keeps a unit from firing back as well', () => {
    const s = field(['.f.'], [u('me', 'union', 0, 0, 'horse'), u('foe', 'confederate', 2, 0, 'horse')]);
    expect(canCounter(s, the(s, 'me'), the(s, 'me'), the(s, 'foe'))).toBe(false);
    s.terrain[0][1] = 'plain';
    expect(canCounter(s, the(s, 'me'), the(s, 'me'), the(s, 'foe'))).toBe(true);
  });

  it('does not matter to guns that fire over a hill', () => {
    const over: Partial<Scenario> = { blindFire: { units: ['me'], range: 7, cut: 0.25 } };
    expect(hits(['.hh..'], 'horse', [0, 0], [4, 0], over)).toBe(true);
  });
});

describe('the notes on the ground', () => {
  it.each((Object.keys(TERRAIN) as Terrain[]).filter((t) => TERRAIN[t].trap))('say how much harder a unit in a %s is hit', (t) => {
    expect(TERRAIN[t].note).toContain(`${Math.round(trapped(t) * 100)}% harder`);
  });
});

describe('stunning by artillery', () => {
  const lines = (type: UnitType, foe: UnitType = 'infantry') =>
    field(['.....', '.....'], [u('guns', 'union', 0, 0, type), u('foot', 'union', 3, 1), u('foe', 'confederate', 3, 0, foe), u('other', 'confederate', 4, 1)]);

  it('is as likely as the share of its health the unit lost', () => {
    const s = lines('artillery');
    expect(stunChance(the(s, 'guns'), the(s, 'foe'), 27)).toBeCloseTo(0.27);
    the(s, 'foe').hp = 50;
    expect(stunChance(the(s, 'guns'), the(s, 'foe'), 13)).toBeCloseTo(0.26);
  });

  it('takes a hit of 20% or more of what the unit has left', () => {
    const s = lines('artillery');
    const chance = (damage: number) => stunChance(the(s, 'guns'), the(s, 'foe'), damage);
    expect([chance(19), chance(20)]).toEqual([0, 0.2]);
    the(s, 'foe').hp = 50;
    expect([chance(9), chance(10)]).toEqual([0, 0.2]);
  });

  it('is only for guns on land, and for those who fire back', () => {
    const chance = (type: UnitType, foe?: UnitType) => { const s = lines(type, foe); return stunChance(the(s, 'guns'), the(s, 'foe'), 20); };
    expect([chance('artillery'), chance('horse'), chance('mortar')]).toEqual([0.2, 0.2, 0.2]);
    expect([chance('infantry'), chance('sharpshooter'), chance('gunboat'), chance('ironclad')]).toEqual([0, 0, 0, 0]);
    expect([chance('artillery', 'gunboat'), chance('artillery', 'artillery'), chance('artillery', 'wagon')]).toEqual([0, 0, 0]);
  });

  it('happens about that often', () => {
    let [stunned, expected] = [0, 0];
    for (let n = 0; n < 2000; n++) {
      const s = lines('artillery');
      s.rngState = 7919 * n + 1;
      const hit = attack(s, the(s, 'guns'), the(s, 'foe'));
      expected += hit.damage / 100;
      if (hit.stunned) stunned++;
      expect(!!the(s, 'foe').shaken).toBe(!!hit.stunned);
    }
    // the same dice every time, so this cannot come out otherwise on another day
    expect(Math.abs(stunned - expected)).toBeLessThan(80);
  });

  it('keeps a unit from firing back until the turn is over, and no longer', () => {
    const s = lines('artillery');
    const [foot, foe] = [the(s, 'foot'), the(s, 'foe')];
    expect(canCounter(s, foot, foot, foe)).toBe(true);
    foe.shaken = true;
    expect(canCounter(s, foot, foot, foe)).toBe(false);
    endTurn(s);
    expect(foe.shaken).toBeUndefined();
    expect([foe.moved, foe.acted]).toEqual([false, false]);
    expect(canCounter(s, foot, foot, foe)).toBe(true);
  });
});

describe('the share of an army that is left, in percent', () => {
  it('is rounded down, so that it never shows more than a medal counts', () => {
    expect([0.7199, 0.72, 0.29, 0.1999, 1, 0].map(wholePercent)).toEqual([71, 72, 29, 19, 100, 0]);
  });
});
