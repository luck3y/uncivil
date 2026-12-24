import { describe, expect, it } from 'vitest';
import { playOn, toPlayOn, unionShare, type End } from '../src/engine/lookahead';
import { createGame } from '../src/engine/rules';
import { breakingPoint, why } from '../src/engine/why';
import { BATTLES, findBattle } from '../src/scenario/index';
import { remark } from '../src/scenario/remarks';

const start = (id: string) => createGame(findBattle(id)!);
const BULL_RUN = BATTLES.find((b) => b.title === 'Second Bull Run')!.id;

describe('why the eval bar stands where it does', () => {
  it('tells how the battles played on ended, for the side that won most of them', () => {
    const s = start(BULL_RUN);
    const end = (winner: End['winner'], turn: number, how: string): End => ({ winner, turn, how });
    const broke = 'the Confederate army broke.';
    expect(why(s, null)[0].trim()).toBe('So far this goes only by what is on the field.');
    expect(why(s, [end('union', 9, broke), end('union', 11, broke), end('union', 10, broke), end('union', 4, 'Deep Cut has fallen.'), end('confederate', 15, 'time ran out.')])[0].trim()).toBe(
      'The computer has played this battle on from here 5 times, for both sides. The Union won 4 times. Usually this decided it, about turn 10: the Confederate army broke.',
    );
    expect(why(s, [end('confederate', 15, 'time ran out.')])[0]).toContain('The Confederates won every time.');
  });

  it('tells what is on the field: the armies, a place being taken, and who wins in the end', () => {
    const s = start(BULL_RUN);
    const o = s.objectives.find((p) => p.capturedBy === 'union')!;
    o.capturePoints = 10;
    for (const u of s.units) if (u.side === 'confederate') u.hp /= 2;
    const says = why(s, null).join('\n');
    expect(says).toContain('Union army: 100% left, breaks below ');
    expect(says).toMatch(/Confederate army: 50% left/);
    expect(says).toContain(`${o.name}: the Union has taken 50% of it.`);
    expect(says).toContain(`If nobody has won by the end of turn ${s.scenario.turnLimit}, the ${s.scenario.turnLimitWinner === 'union' ? 'Union does' : 'Confederates do'}.`);
  });

  it('tells how much more an army can lose before it breaks', () => {
    const s = start(BULL_RUN);
    s.scenario = { ...s.scenario, noRoutWhileWaiting: [], routThreshold: { union: 0.35, confederate: 0 } };
    const men = s.units.filter((u) => u.side === 'union' && u.type === 'infantry').slice(0, 10);
    s.units = men;
    for (const u of men) u.hp = 80;
    s.fielded.union = 1000;
    expect(breakingPoint(s, 'union')).toBe('Will break or rout below 35%\nAbout 45 more health, or 6 average units');
    expect(breakingPoint(s, 'confederate')).toBe('Will not break or rout');
    s.scenario.noRoutWhileWaiting = ['union'];
    expect(breakingPoint(s, 'union')).toContain('Not before all of its men are up');
  });

  it('has something sensible to say in every battle', () => {
    for (const b of BATTLES) for (const line of why(createGame(b), null)) expect(line, b.id).not.toMatch(/undefined|NaN|Infinity/);
  });

  it('gets the end of a battle that was played on', () => {
    const game = playOn(toPlayOn(start('fort-sumter-1861')), 1);
    let step = game.next();
    while (!step.done) step = game.next();
    expect(step.value!.how).toMatch(/\.$/);
    expect(step.value!.turn).toBeGreaterThan(0);
    expect([unionShare(step.value), unionShare(null)]).toEqual([step.value!.winner === 'union' ? 1 : 0, 0.5]);
  });
});

describe('the remark on how many Yankees there are', () => {
  const outnumbered = (id: string) => {
    const s = start(id);
    Object.assign(s, { active: 'confederate', turn: 3, rngState: 4 });
    for (const u of s.units) if (u.side === 'confederate') u.hp = 10;
    return s;
  };
  it('comes from a Confederate on the field, when there are a lot of them, now and then', () => {
    const s = outnumbered('gettysburg-1863');
    const line = remark(s)!;
    expect(line.text).toBe('For a few Yankees, that is a lot of Yankees.');
    expect(s.scenario.characters.find((c) => c.id === line.speaker)!.side).toBe('confederate');
    expect(remark({ ...s, rngState: 5 })).toBeNull();
    expect(remark({ ...s, active: 'union' })).toBeNull();
    for (const u of s.units) if (u.side === 'union') u.hp = 5;
    expect(remark(s)).toBeNull();
  });
  it('stays out of the battles that have it in their own dialog', () => {
    for (const b of BATTLES.filter((t) => ['Second Bull Run', 'Perryville'].includes(t.title))) {
      expect(remark(outnumbered(b.id)), b.title).toBeNull();
      expect(b.events.some((e) => Array.isArray(e.lines) && e.lines.some((l) => /^.*For a few (rebels|Yankees)/.test(l.text))), b.title).toBe(true);
    }
  });
});
