import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { packState, unpackState } from '../src/engine/keep';
import { attack, endTurn, reachableTiles } from '../src/engine/rules';
import type { GameState, Scenario, UnitType } from '../src/engine/types';
import { BURN_ROUNDS, burnDown, canBurn, FIRE_CHANCE, chanceOfFire } from '../src/engine/wildfire';
import { field, the, u } from './field';

/** Union guns two tiles from a Confederate on `ground`, with somebody else on each side. */
const lines = (ground: string, extra: Partial<Scenario> = {}, type: UnitType = 'artillery') =>
  field([`..${ground}..`, '.....'], [u('guns', 'union', 0, 0, type), u('foot', 'union', 0, 1), u('foe', 'confederate', 2, 0), u('other', 'confederate', 4, 1)], extra);
const alight = (s: GameState, side: 'union' | 'confederate' = 'union', x = 2, y = 0) => { s.ablaze = [{ x, y, turns: BURN_ROUNDS, side }]; return s; };
const at = { x: 2, y: 0 };

describe('ground that burns', () => {
  it('is houses and spiked logs anywhere, and woods where they are dry', () => {
    const can = (ground: string, extra?: Partial<Scenario>) => canBurn(lines(ground, extra), at);
    expect(['o', 't', 'k', 'f', '.', 'h', 'd'].map((g) => can(g))).toEqual([true, true, true, false, false, false, false]);
    expect(can('f', { dryWoods: true })).toBe(true);
  });

  it('is nothing at all in the rain, once it has started', () => {
    const s = lines('t', { storm: { from: 2, cut: 0.2 } });
    const at = the(s, 'foe');
    expect(canBurn(s, at)).toBe(true);
    s.turn = 2;
    expect(canBurn(s, at)).toBe(false);
    s.scenario = { ...s.scenario, fireRules: 2 }; // a replay from before that
    expect(canBurn(s, at)).toBe(true);
  });

  it('is never an objective, nor what burns already', () => {
    const s = lines('t');
    s.objectives = [{ ...s.objectives[0], x: 2, y: 0 }];
    expect(canBurn(s, at)).toBe(false);
    expect(canBurn(alight(lines('t')), at)).toBe(false);
  });

  it('is set on fire by about a third of the hits of guns, and by few of those of muskets', () => {
    const fires = (type: UnitType, extra: Partial<Scenario> = {}) => {
      let n = 0;
      for (let i = 0; i < 2000; i++) {
        const s = lines('t', extra, type);
        s.rngState = 7919 * i + 1; // the same dice every time
        if (attack(s, the(s, 'guns'), the(s, 'foe')).lit) n++;
      }
      return n / 2000;
    };
    for (const [type, chance] of [['artillery', 0.35], ['horse', 0.35], ['mortar', 0.35], ['gunboat', 0.1], ['infantry', 0.05], ['sharpshooter', 0.05], ['dismounted', 0.05], ['cavalry', 0.03]] as const) {
      expect(FIRE_CHANCE[type]).toBe(chance);
      expect(Math.abs(fires(type) - chance), type).toBeLessThan(0.025);
    }
    // replays from before muskets could
    expect(fires('infantry', { fireRules: 1 })).toBe(0);
    expect(fires('artillery', { fireRules: 1 })).toBeGreaterThan(0.3);
  });

  it('is not set on fire with the bayonet', () => {
    const s = lines('t', { advanced: ['ammo'] }, 'infantry');
    expect(chanceOfFire(s, the(s, 'guns'), at)).toBe(0.05);
    // the last volley still can
    let n = 0;
    for (let i = 0; i < 400; i++) {
      const one = lines('t', { advanced: ['ammo'] }, 'infantry');
      the(one, 'guns').volleys = 1;
      one.rngState = 7919 * i + 1;
      if (attack(one, the(one, 'guns'), the(one, 'foe')).lit) n++;
    }
    expect(n).toBeGreaterThan(0);
    the(s, 'guns').volleys = 0;
    expect(chanceOfFire(s, the(s, 'guns'), at)).toBe(0);
  });
});

describe('a fire', () => {
  it('lets nobody in or through, but lets those inside out', () => {
    const s = alight(field(['.t...'], [u('me', 'union', 0, 0), u('foe', 'confederate', 4, 0)]), 'union', 1);
    expect([...reachableTiles(s, the(s, 'me')).keys()]).toEqual(['0,0']);
    const out = alight(field(['.t...'], [u('me', 'union', 1, 0), u('foe', 'confederate', 4, 0)]), 'union', 1);
    expect(reachableTiles(out, the(out, 'me')).size).toBeGreaterThan(1);
  });

  it('hurts whoever ends their own turn in it', () => {
    const s = alight(lines('t'));
    expect(endTurn(s).scorched).toEqual([]);
    expect(the(s, 'foe').hp).toBe(100);
    expect(endTurn(s).scorched).toMatchObject([{ unitId: 'foe', damage: 10, destroyed: false }]);
    expect(the(s, 'foe').hp).toBe(90);
    expect(s.losses.confederate.hp).toBe(10);
  });

  it('can finish a unit, and with it the battle', () => {
    const s = alight(field(['t...'], [u('me', 'union', 0, 0), u('foe', 'confederate', 3, 0)]), 'union', 0);
    the(s, 'me').hp = 5;
    endTurn(s);
    expect(s.units.map((v) => v.id)).toEqual(['foe']);
    expect(s.result?.winner).toBe('confederate');
  });

  it.each([['union'], ['confederate']] as const)('lit by the %s burns for three rounds, and takes the cover with it', (side) => {
    const s = lines('t');
    the(s, 'foe').x = 3;
    if (side === 'confederate') endTurn(s);
    alight(s, side); // in the middle of that side's own turn
    for (let n = 0; n < 2 * BURN_ROUNDS - 1; n++) endTurn(s);
    expect([s.terrain[0][2], s.ablaze!.length]).toEqual(['town', 1]);
    endTurn(s);
    expect([s.terrain[0][2], s.ablaze!.length]).toEqual(['ruins', 0]);
  });

  it('leaves burnt woods, and nothing of spiked logs', () => {
    const left = (ground: string) => { const s = alight(lines(ground)); for (let n = 0; n < 2 * BURN_ROUNDS; n++) endTurn(s); return s.terrain[0][2]; };
    expect([left('f'), left('o'), left('k')]).toEqual(['burnt', 'ruins', 'plain']);
  });

  it.each([[false, 0.25], [true, 0.4]] as const)('spreads to the tiles next to it that can burn, more easily where it is dry (%s), and to no others', (dryWoods, chance) => {
    let [caught, objective] = [0, 0];
    for (let i = 0; i < 2000; i++) {
      const s = alight(field(['.h.', 'oth', '.k.'], [u('me', 'union', 0, 0), u('foe', 'confederate', 2, 0)], { dryWoods, objectives: [{ id: 'mill', name: 'The mill', x: 0, y: 1, owner: 'confederate', capturedBy: 'union' }] }), 'union', 1, 1);
      s.rngState = 7919 * i + 1; // the same dice every time
      const spread = burnDown(s);
      if (spread.some((p) => p.x === 1 && p.y === 2)) caught++; // the logs
      objective += spread.filter((p) => p.x !== 1 || p.y !== 2).length; // the hills are bare, the mill is the objective
      expect(s.ablaze!.map((f) => f.turns)).toEqual(spread.length ? [BURN_ROUNDS - 1, BURN_ROUNDS] : [BURN_ROUNDS - 1]);
    }
    expect(Math.abs(caught / 2000 - chance)).toBeLessThan(0.03);
    expect(objective).toBe(0);
  });

  it('is still burning in a saved battle, and what burnt down stays so', () => {
    const s = alight(lines('t'));
    const again = lines('t');
    unpackState(again, packState(s));
    expect(again.ablaze).toEqual(s.ablaze);
    for (let n = 0; n < 2 * BURN_ROUNDS; n++) endTurn(s);
    const later = lines('t');
    unpackState(later, packState(s));
    expect(later.terrain[0][2]).toBe('ruins');
  });

  it('is left by the computer', () => {
    const s = alight(field(['.t.........'], [{ ...u('me', 'union', 1, 0), order: { kind: 'hold', radius: 1 } }, u('foe', 'confederate', 10, 0)]), 'confederate', 1);
    expect(nextAIAction(s)!.to).not.toEqual({ x: 1, y: 0 });
  });

  it('keeps engineers from working on the tile', () => {
    const s = alight(field(['.k...'], [u('eng', 'union', 0, 0, 'engineer'), u('foe', 'confederate', 4, 0)]), 'union', 1);
    expect(performAction(s, { unitId: 'eng', to: { x: 0, y: 0 }, then: 'work', work: 'clear', at: { x: 1, y: 0 } }).work).toBeFalsy();
  });
});
