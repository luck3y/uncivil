import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { performAction } from '../src/engine/actions';
import { nextAIAction } from '../src/engine/ai';
import { packState, unpackState } from '../src/engine/keep';
import { TERRAIN } from '../src/engine/data';
import { historicalEnding, nextHistoricalAction } from '../src/engine/history';
import { attack, createGame, endTurn, reachableTiles } from '../src/engine/rules';
import type { GameState, Scenario, Terrain, UnitType } from '../src/engine/types';
import { WEATHER } from '../src/engine/weather';
import { BURN_ROUNDS, burnDown, canBurn, FIRE_CHANCE, chanceOfFire, RAIN_OUT, shutByFire } from '../src/engine/wildfire';
import { BATTLES, findBattle } from '../src/scenario/index';
import { ABLAZE_CHANCE, DRY_ABLAZE_CHANCE, randomBattle } from '../src/scenario/random';
import { FLAME_FRAMES, FLAME_IN_FRONT, FLAME_ROWS, flameSize, flamesOn } from '../src/ui/flames';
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

describe('rain', () => {
  const wet = { storm: { from: 1, cut: 0.2 } };
  const rounds = (extra: Partial<Scenario>) => {
    let [out, cover] = [0, 0];
    for (let i = 0; i < 1000; i++) {
      const s = alight(lines('t', extra));
      s.rngState = 7919 * i + 1;
      burnDown(s);
      if (!s.ablaze!.length) {
        out++;
        if (s.terrain[0][2] === 'town') cover++;
      }
    }
    return [out / 1000, cover / 1000];
  };

  it('puts out about half of the fires each round, and saves the cover', () => {
    const [out, cover] = rounds(wet);
    expect(Math.abs(out - RAIN_OUT)).toBeLessThan(0.05);
    expect(cover).toBe(out);
    expect(rounds({})).toEqual([0, 0]);
  });

  it('puts none out in a replay from before that', () => {
    expect(rounds({ ...wet, fireRules: 3 })).toEqual([0, 0]);
    expect(canBurn(lines('t', { ...wet, fireRules: 3 }), at)).toBe(false);
  });
});

describe('a random battle', () => {
  const battles = Array.from({ length: 1500 }, (_, i) => randomBattle(i + 1));
  const share = (some: Scenario[]) => some.filter((b) => b.startFires).length / some.length;

  it('starts with a fire now and then, more often in dry woods, and never in rain or snow', () => {
    expect(Math.abs(share(battles.filter((b) => b.dryWoods)) - DRY_ABLAZE_CHANCE)).toBeLessThan(0.07);
    const usual = share(battles.filter((b) => !b.dryWoods && !b.snow));
    expect(usual).toBeGreaterThan(0.01);
    expect(usual).toBeLessThan(ABLAZE_CHANCE + 0.03);
    expect(share(battles.filter((b) => b.snow || WEATHER[b.startWeather!].damp))).toBe(0);
  });

  it('has it on ground that burns, clear of units and objectives, and says so', () => {
    for (const b of battles.filter((x) => x.startFires)) {
      const s = createGame(b, 1);
      expect(s.ablaze!.map(({ x, y }) => ({ x, y })), b.title).toEqual(b.startFires);
      for (const f of b.startFires!) {
        expect(TERRAIN[s.terrain[f.y][f.x]].burns, b.title).toBeTruthy();
        expect([...s.units, ...s.objectives].some((p) => p.x === f.x && p.y === f.y), b.title).toBe(false);
      }
      expect(b.briefing.union.join() + b.briefing.confederate.join()).toMatch(/on fire already.*on fire already/);
    }
  });
});

describe('historical mode', () => {
  const real = BATTLES.filter((b) => b.history?.fires);
  const watch = (b: Scenario, seed: number) => {
    const s = createGame({ ...b, asItWas: true, turnLimit: Math.min(b.turnLimit, b.history!.times.length) }, seed);
    const seen: string[] = [];
    for (let n = 0; n < 5000 && !s.result; n++) {
      const action = nextHistoricalAction(s);
      if (action) {
        performAction(s, action);
        continue;
      }
      if ((s.result = historicalEnding(s))) break;
      for (const p of endTurn(s).spread ?? []) seen.push(`${s.turn}: ${p.x},${p.y}`);
    }
    return { s, seen };
  };

  it('has the real fires on the map, after the first turn', () => {
    expect(real.length).toBe(7);
    for (const b of real) for (const f of b.history!.fires!) expect(f.turn > 1 && f.turn <= b.history!.times.length && f.x < b.width && f.y < b.height, `${b.title}, turn ${f.turn}`).toBe(true);
  });

  it.each(real.map((b) => [b.title, b] as const))('burns what really burned, whatever the dice: %s', (_, b) => {
    const inFort = (f: { x: number; y: number }) => b.barracks?.tiles.some((t) => t.x === f.x && t.y === f.y);
    for (const seed of [1, 2]) {
      const { s, seen } = watch(b, seed);
      const due = b.history!.fires!.filter((f) => !inFort(f) && f.turn <= s.turn).map((f) => `${f.turn}: ${f.x},${f.y}`);
      expect(seen).toEqual(due);
      expect(s.log.filter((l) => /caught in the fire|on fire!|spreading/.test(l))).toEqual([]);
      expect(s.turn, `ended by ${s.result?.reason}: ${s.result?.detail}`).toBeGreaterThanOrEqual(Math.max(...b.history!.fires!.map((f) => f.turn)));
    }
  });

  it('starts no other fires, and lets units into those that burn', () => {
    const b = findBattle('chancellorsville-1863')!;
    const s = createGame({ ...b, asItWas: true }, 1);
    const [unit] = s.units.filter((v) => v.type === 'infantry');
    const next = { x: unit.x, y: unit.y - 1 };
    s.ablaze = [{ ...next, turns: 3, side: 'union' }];
    expect(shutByFire(s, next)).toBe(false);
    expect(chanceOfFire(s, s.units.find((v) => v.type === 'artillery')!, { x: 0, y: 0 })).toBe(0);
    s.turn = b.history!.times.length + 1; // the real battle is over
    expect(shutByFire(s, next)).toBe(true);
  });
});

describe('how a fire looks', () => {
  it('goes by what burns: among trees, over a house, or along the ground', () => {
    const kinds = (t: Terrain) => [...new Set(flamesOn(t).map((f) => f.kind))];
    expect(Object.fromEntries((Object.keys(TERRAIN) as Terrain[]).filter((t) => TERRAIN[t].burns).map((t) => [t, kinds(t)]))).toEqual({ woods: ['grove'], house: ['blaze'], town: ['blaze'], spikes: ['low'] });
    expect(kinds('plain')).toEqual(['low']); // where the real fires went through a field
  });

  it('shrinks as it burns down, and never to nothing', () => {
    const [last, middle, fresh] = [1, 2, BURN_ROUNDS].map(flameSize);
    expect(fresh).toBe(1);
    expect(middle).toBeLessThan(fresh);
    expect(last).toBeLessThan(middle);
    expect(last).toBeGreaterThan(0.5);
  });

  it('burns across the whole tile in front of a unit, and stays below its head', () => {
    const f = FLAME_IN_FRONT;
    expect(f.kind).toBe('wide');
    expect(f.size).toBeGreaterThanOrEqual(1);
    const flames = 18 / 64; // how high the tallest of the wide flames reaches in fires.png, measured there
    const top = f.y + f.size / 2 - flames * f.size * (f.tall ?? 1);
    expect(top).toBeGreaterThan(0); // the upper half of the tile is left clear
  });

  it('has a picture for every frame', () => {
    const png = readFileSync('src/assets/effects/fires.png');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([64 * FLAME_FRAMES, 64 * Object.keys(FLAME_ROWS).length]);
  });
});
