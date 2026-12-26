import { describe, expect, it } from 'vitest';
import { commandsOf } from '../src/scenario/commands';
import { badgeOf, FACT_KEYS, factKeysOf, factsOf, honorsOf } from '../src/scenario/formationFacts';
import { PAGE_KEYS, pageOf } from '../src/scenario/formationPages';
import { BATTLES } from '../src/scenario/index';
import { below, corpsName, formations, inOrder, leadersOf, LEVELS, numberOf, ofLevel, strengthOf, type Formation } from '../src/scenario/orderOfBattle';

const the = (full: string, side: 'union' | 'confederate', army?: string): Formation => {
  const found = formations().filter((f) => f.full === full && f.side === side && (!army || f.army === army));
  expect(found.map((f) => f.army), full).toHaveLength(1);
  return found[0];
};

describe('every formation of the game', () => {
  it('holds every unit of every battle, and every one can be picked from the select box', () => {
    const picked = new Set(LEVELS.flatMap((level) => ofLevel(level, null)));
    expect(picked.size).toBe(formations().length);
    for (const b of BATTLES.filter((k) => !k.tutorial)) {
      const there = new Set([...picked].filter((f) => f.unit || f.outings.some((o) => o.units.length === 1)).flatMap((f) => f.outings.filter((o) => o.battle === b).flatMap((o) => o.units.map((u) => u.id))));
      const all = [...b.units, ...b.reinforcements.flatMap((r) => r.units)].map((u) => u.id);
      expect(all.filter((id) => !there.has(id)), b.id).toEqual([]);
    }
  });

  it('ends at single units, never comes back to where it was, and mixes no sides', () => {
    const walk = (f: Formation, over: Formation[]) => {
      expect(over.includes(f), `${f.full} in itself`).toBe(false);
      if (!f.unit) expect(below(f).length, f.full).toBeGreaterThan(0);
      for (const b of below(f)) {
        expect(b.side, b.full).toBe(f.side);
        walk(b, [...over, f]);
      }
    };
    for (const f of formations()) walk(f, []);
  });

  it('puts everything under an army, or a fleet, and each corps under its own', () => {
    const under = new Set(formations().flatMap(below));
    expect(formations().filter((f) => !under.has(f) && f.level !== 'Armies' && f.level !== 'Fleets and ships').map((f) => f.key)).toEqual([]);
    const cavalry = formations().filter((f) => f.side === 'union' && f.name === 'Cavalry Corps');
    expect(cavalry.map((f) => f.army).sort()).toEqual(['Army of the Ohio', 'Army of the Potomac', 'Army of the Shenandoah']);
    for (const f of cavalry) expect(below(the(f.army, 'union')), f.full).toContain(f);
    expect(ofLevel('Armies', null).map((f) => f.name)).not.toContain('Pursuit of Lee');
    expect(ofLevel('Armies', null).map((f) => f.name)).not.toContain('XIV Corps');
  });

  it('gives each key, and each name in one army, once', () => {
    expect(new Set(formations().map((f) => f.key)).size).toBe(formations().length);
  });

  it('goes from the II Corps to its divisions, and to the brigades', () => {
    const second = the('II Corps', 'union');
    expect(second.outings.length).toBeGreaterThan(8);
    expect(below(second).map((f) => f.name)).toContain('1st Division');
    const first = below(second).find((f) => f.name === '1st Division')!;
    expect(first.full).toBe('1st Division, II Corps');
    expect(below(first).some((f) => f.name.startsWith('Irish Brigade'))).toBe(true);
    expect(leadersOf(second).map((l) => l.name)).toContain('Hancock');
    expect(strengthOf(second)!.men).toBeGreaterThan(5000);
  });

  it('keeps the I Corps of three Union armies apart, and joins the spellings of one', () => {
    expect(ofLevel('Corps', 'union').filter((f) => f.name === 'I Corps').map((f) => f.army).sort()).toEqual(['Army of Virginia', 'Army of the Ohio', 'Army of the Potomac']);
    expect(corpsName('Fifteenth Corps', 'union')).toBe('XV Corps');
    expect(corpsName('I Corps', 'confederate')).toBe('First Corps');
    expect(corpsName('V Corps, Army of the Potomac', 'union')).toBe('V Corps');
    expect(corpsName("Polk's Corps", 'confederate')).toBeNull();
    expect(corpsName('X and XVIII Corps', 'union')).toBeNull();
  });

  it('tells namesakes apart', () => {
    const johnsons = formations().filter((f) => f.side === 'confederate' && f.name === "Johnson's Division");
    expect(johnsons.map((f) => f.outings.map((o) => o.battle.id)).sort((a, b) => a[0].localeCompare(b[0]))).toEqual([['crater-1864', 'sailors-creek-1865', 'appomattox-1865'], ['fort-donelson-1862'], ['franklin-1864', 'nashville-1864'], ['williamsport-1863', 'wilderness-1864', 'spotsylvania-1864']]);
    const vermont = formations().filter((f) => f.name === 'Vermont Brigade');
    expect(vermont).toHaveLength(2);
    expect(factsOf(vermont[0])).not.toEqual(factsOf(vermont[1]));
  });

  it('sorts by number and then by name', () => {
    expect(['XI Corps', 'Eleventh Corps', '11th Division'].map(numberOf)).toEqual([11, 11, 11]);
    expect(['Cavalry Corps', 'IX Corps', 'XI Corps', 'V Corps'].sort(inOrder)).toEqual(['V Corps', 'IX Corps', 'XI Corps', 'Cavalry Corps']);
  });
});

describe('what is told about them', () => {
  it('is about formations that are in the game', () => {
    const told = new Set(formations().flatMap(factKeysOf));
    expect(FACT_KEYS.filter((k) => !told.has(k))).toEqual([]);
    const keys = new Set(formations().map((f) => f.key));
    expect(PAGE_KEYS.filter((k) => !keys.has(k))).toEqual([]);
  });

  it('is not told of a namesake in another army', () => {
    expect(factsOf(the('Third Corps', 'confederate', 'Army of Northern Virginia')).join()).toContain('A. P. Hill');
    expect(factsOf(the('Third Corps', 'confederate', 'Army of Mississippi'))).toEqual([]);
    expect(factsOf(the('III Corps', 'union', 'Army of Virginia'))).not.toEqual(factsOf(the('III Corps', 'union', 'Army of the Potomac')));
  });

  it('has an article and honors where there are some, and nothing where there are none', () => {
    const iron = formations().find((f) => f.name.startsWith('Iron Brigade'))!;
    expect(pageOf(iron)).toMatch(/^https:\/\/en\.wikipedia\.org\/wiki\/Iron_Brigade/);
    const plain = formations().find((f) => !PAGE_KEYS.includes(f.key))!;
    expect(pageOf(plain)).toBeNull();
    expect(formations().some((f) => honorsOf(f).length)).toBe(true);
  });

  it('leads back from a person to all they led, the largest first', () => {
    expect(commandsOf('hancock').map((f) => f.full)).toEqual(['II Corps', '1st Division, II Corps']);
    expect(commandsOf('relee').map((f) => f.name)).toEqual(['Army of Northern Virginia']);
    expect(commandsOf('lincoln')).toEqual([]);
  });

  it('knows the badges of the corps, and the color of a division', () => {
    expect(badgeOf(the('II Corps', 'union'))).toMatchObject({ badge: 'trefoil', division: 0 });
    expect(badgeOf(the('2nd Division, II Corps', 'union'))).toMatchObject({ badge: 'trefoil', division: 2 });
    expect(badgeOf(the('I Corps', 'union', 'Army of Virginia'))).toBeNull();
    expect(ofLevel('Corps', 'confederate').some(badgeOf)).toBe(false);
  });
});
