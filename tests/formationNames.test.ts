// Which formations the names in a text stand for, for the links to their details.
import { describe, expect, it } from 'vitest';
import { BATTLES, findBattle } from '../src/scenario';
import { commandsOf } from '../src/scenario/commands';
import { formationsNamedIn, withChoices, type About } from '../src/scenario/formationNames';
import { formations } from '../src/scenario/orderOfBattle';
import { linksIn } from '../src/scenario/placeNames';

const named = (text: string, battle?: string, about?: About) => formationsNamedIn(text, battle ? findBattle(battle)! : null, about).map((n) => [text.slice(n.from, n.to), `${n.formation.side}: ${n.formation.full}`]);

describe('formations named in a text', () => {
  it('are found by their names, each only the first time', () => {
    expect(named('The Iron Brigade is here. Hurrah for the Iron Brigade!')).toEqual([['Iron Brigade', 'union: Iron Brigade']]);
    expect(named('The Army of the Potomac is beaten.')).toEqual([['Army of the Potomac', 'union: Army of the Potomac']]);
    expect(named('The Army of the Potomac is beaten.', 'bull-run-1861')).toEqual([['Army of the Potomac', 'confederate: Army of the Potomac']]);
  });

  it('are not the campaigns that are called after them', () => {
    expect(named('The story goes on with Army of the Potomac II.')).toEqual([]);
    expect(named('Army of the Potomac I: the end')).toEqual([]);
    expect(named('With the Army of the Potomac I marched to Richmond.')).toEqual([['Army of the Potomac', 'union: Army of the Potomac']]);
  });

  it('are found by whoever led them in the battle', () => {
    expect(named("Hancock's corps holds the ridge.", 'wilderness-1864')).toEqual([["Hancock's corps", 'union: II Corps']]);
    expect(named("Wait for A. P. Hill's division.", 'antietam-1862')).toEqual([["A. P. Hill's division", 'confederate: Light Division']]);
  });

  it('are those of the side that speaks, or that is named', () => {
    expect(named('Send in the First Corps.', 'gettysburg-1863', { side: 'union' })).toEqual([['First Corps', 'union: I Corps']]);
    expect(named('Send in the First Corps.', 'gettysburg-1863', { side: 'confederate' })).toEqual([['First Corps', 'confederate: First Corps']]);
    expect(named('The Union First Corps falls back.', 'gettysburg-1863', { side: 'confederate' })).toEqual([['First Corps', 'union: I Corps']]);
  });

  it('get a number for each that they could be, and the numbers are the links', () => {
    const battle = findBattle('gettysburg-1863')!;
    const text = withChoices('The First Corps, and then the First Corps.', battle);
    expect(text).toBe('The First Corps ([1] or [2]), and then the First Corps.');
    expect(withChoices(text, battle)).toBe(text);
    expect(named(text, 'gettysburg-1863').map(([said]) => said)).toEqual(['[1]', '[2]']);
    expect(new Set(formationsNamedIn(text, battle).map((n) => n.formation.side))).toEqual(new Set(['union', 'confederate']));
    // without the numbers there is no telling
    expect(named('The First Corps is late.', 'gettysburg-1863')).toEqual([]);
  });

  it('are the one that somebody led, on their own page', () => {
    expect(named('Took over the I Corps.', undefined, { side: 'union', led: commandsOf('jnewton') })).toEqual([['I Corps', 'union: I Corps']]);
  });

  it("are not linked from their own details, nor for a name that could be anybody's", () => {
    const self = formations().find((f) => f.name === 'Iron Brigade')!;
    expect(named('The Iron Brigade wore black hats.', undefined, { self })).toEqual([]);
    expect(named('The 1st Division and the Hospital Wagons are late. General Beauregard is here.', 'bull-run-1861')).toEqual([]);
  });

  it('win over a commander or a place that is part of the name', () => {
    const text = "Hancock's corps is near.";
    expect(linksIn(text, findBattle('wilderness-1864')).map((l) => text.slice(l.from, l.to))).toEqual(["Hancock's corps"]);
  });

  it('leave few of the orders in doubt', () => {
    for (const b of BATTLES) for (const side of ['union', 'confederate'] as const) {
      const text = b.briefing[side].join('\n');
      expect(withChoices(text, b, { side }), `${b.title}, ${side}`).toBe(text);
    }
  });
});
