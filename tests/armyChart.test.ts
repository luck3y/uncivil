import { describe, expect, it } from 'vitest';
import { kindOf, lanesOf, reigns, rowsOf, shortName, sizeOf, wallOf } from '../src/scenario/armyChart';
import { BATTLES } from '../src/scenario/index';
import { daysOf, formations, type Post } from '../src/scenario/orderOfBattle';

const army = (name: string, side: 'union' | 'confederate') => formations().find((f) => f.level === 'Armies' && f.name === name && f.side === side)!;
const dayAt = (name: string, side: 'union' | 'confederate', battle: string) => daysOf(army(name, side)).find((d) => d.battle.id === battle)!;
const ids = (posts: Post[]) => posts.flatMap((p) => p.units.map((u) => u.id)).sort();

describe('an army on the day of a battle', () => {
  it('has every unit of the day in one place, and only those, whatever the width', () => {
    for (const f of wallOf(daysOf)) {
      for (const day of daysOf(f)) {
        const lanes = lanesOf(day);
        const where = `${f.name}, ${day.battle.id}`;
        expect(ids(lanes.flatMap((l) => l.groups.flatMap((g) => g.units))), where).toEqual(day.units.map((u) => u.id).sort());
        for (const [each, wide] of [[1, 1], [3, 4]]) expect(ids(rowsOf(lanes, each, wide).flatMap((r) => r.units)), where).toEqual(day.units.map((u) => u.id).sort());
        expect(day.leader, where).toBeTruthy();
      }
    }
  });

  it('is on the wall for every unit that a battle puts under anybody', () => {
    const seen = new Map(BATTLES.map((b) => [b.id, new Set<string>()]));
    for (const f of wallOf(daysOf)) for (const d of daysOf(f)) for (const u of d.units) seen.get(d.battle.id)!.add(u.id);
    const missing = BATTLES.filter((b) => !b.tutorial).flatMap((b) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].filter((u) => u.type !== 'civilian' && !seen.get(b.id)!.has(u.id)).map((u) => `${b.id} ${u.id}`));
    expect(missing).toEqual([]);
  });

  it('shows the Army of the Potomac at Gettysburg as it was there, under Meade', () => {
    const day = dayAt('Army of the Potomac', 'union', 'gettysburg-1863');
    expect(day.leader).toMatch(/Meade/);
    const lanes = lanesOf(day).filter((l) => l.post).map((l) => l.post!.formation.name);
    expect(lanes).toEqual(expect.arrayContaining(['I Corps', 'II Corps', 'III Corps', 'V Corps', 'XI Corps', 'XII Corps', 'Cavalry Corps']));
    expect(lanes).not.toContain('IX Corps');
  });

  it('gives a corps in a grand division a lane of its own', () => {
    const lanes = lanesOf(dayAt('Army of the Potomac', 'union', 'fredericksburg-1862'));
    expect(lanes.filter((l) => l.over?.formation.name === 'Left Grand Division').map((l) => l.post!.formation.name)).toEqual(['I Corps']);
  });

  it('knows a division by its number, though a battle calls it by its general', () => {
    const lanes = lanesOf(dayAt('Army of the Potomac', 'union', 'gaines-mill-1862'));
    const fifth = lanes.find((l) => l.post?.formation.name === 'V Corps')!;
    expect(fifth.groups.flatMap((g) => g.post?.formation.name ?? [])).toEqual(expect.arrayContaining(['1st Division', '2nd Division', '3rd Division']));
  });

  it('counts an army at a battle that has only a part of it', () => {
    expect(dayAt('Army of the Potomac', 'union', 'brandy-station-1863')).toMatchObject({ away: true, leader: 'Hooker' });
    expect(dayAt('Army of the Potomac', 'union', 'gettysburg-1863').away).toBe(false);
  });
});

describe('the small things of the chart', () => {
  it('gives a number of men only when every fighting unit has one', () => {
    const day = dayAt('Army of the Potomac', 'union', 'chantilly-1862') ?? dayAt('Army of Virginia', 'union', 'chantilly-1862');
    expect(sizeOf(day.under).men).toBeNull();
    expect(sizeOf(day.under).units).toBe(day.units.length);
  });

  it('joins the battles of one commander, and not those before and after another', () => {
    expect(reigns([{ leader: 'A' }, { leader: 'A' }, { leader: 'B' }, { leader: 'A' }])).toEqual([{ leader: 'A', from: 0, to: 1 }, { leader: 'B', from: 2, to: 2 }, { leader: 'A', from: 3, to: 3 }]);
  });

  it('shortens a name only as far as it must', () => {
    const corps = {} as Post;
    expect(shortName('First Corps Guns', corps, () => true)).toBe('Guns');
    expect(shortName('First Corps Guns', null, () => true)).toBe('First Corps Guns');
    expect(shortName('Philadelphia Brigade (Webb)', corps, () => true)).toBe('Philadelphia Brigade');
    expect(shortName('Philadelphia Brigade (Webb)', corps, (s) => s.length < 18)).toBe('Philadelphia Brig.');
  });

  it('puts what tells a unit from its neighbors first where the end of the name is cut', () => {
    const cut = (name: string) => shortName(name, null, (s) => s.length < 14);
    expect(cut("Longstreet's 3rd Brigade (Pickett)")).toBe('3rd Brig., Longstreet');
    expect(cut('Light Division, 2nd Brigade (Gregg)')).toBe('2nd Brig., Light Div.');
    const under = (name: string, leader: string) => ({ formation: { name }, leader }) as Post;
    expect(shortName("Longstreet's 3rd Brigade", under('Right Wing', 'Longstreet'), (s) => s.length < 14)).toBe('3rd Brigade');
    expect(shortName('Light Division, 3rd Brigade', under('Light Division', 'A. P. Hill'), (s) => s.length < 14)).toBe('3rd Brigade');
    expect(shortName("D. H. Hill's 3rd Brigade", under('Third Corps', 'A. P. Hill'), (s) => s.length < 14)).toBe('3rd Brig., D. H. Hill');
    expect(cut('1st Colorado, Company D')).toBe('Company D, 1st Colorado');
    expect(cut('Pennsylvania Reserves, 2nd (Magilton)')).toBe('2nd, Pennsylvania Reserves');
    expect(cut('4th, 27th and 33rd Virginia')).toBe('4th, 27th and 33rd Virginia');
    expect(cut("Jones's Georgians")).toBe("Jones's Georgians");
  });

  it('leaves out the general whose division stands beside it, and nobody else', () => {
    const under = (name: string, leader: string) => ({ formation: { name }, leader }) as Post;
    const short = (name: string, division: Post | null) => shortName(name, null, () => true, division);
    expect(short("Johnson's 2nd Brigade (Kirk)", under("Johnson's Division", 'R. Johnson'))).toBe('2nd Brigade');
    expect(short("Casey's 2nd Brigade", under('2nd Division', 'Brig. Gen. Casey'))).toBe('2nd Brigade');
    expect(short("Sheridan's Guns", under("Sheridan's Division", 'Sheridan'))).toBe('Guns');
    expect(short("D. H. Hill's 1st Brigade (Gordon)", under("D. H. Hill's Division", 'D. H. Hill'))).toBe('1st Brigade');
    expect(short("D. H. Hill's 1st Brigade", under("A. P. Hill's Division", 'A. P. Hill'))).toBe("D. H. Hill's 1st Brigade");
    expect(short("Casey's 2nd Brigade", under('1st Division', 'Couch'))).toBe("Casey's 2nd Brigade");
    expect(short("Smith's Brigade", under("Smith's Division", 'Smith'))).toBe("Smith's Brigade");
    expect(short("Casey's 2nd Brigade", null)).toBe("Casey's 2nd Brigade");
  });

  it('never gives two units of one division one name by it', () => {
    for (const f of wallOf(daysOf)) for (const day of daysOf(f)) for (const { post, groups } of lanesOf(day)) for (const g of groups) {
      const bare = (division: Post | null, most = 99) => new Set(g.units.map((p) => shortName(p.units[0].name, post, (s) => s.length <= most, division))).size;
      expect(bare(g.post), `${day.battle.id}, ${g.post?.formation.full}`).toBe(bare(null));
      expect(bare(g.post, 14), `${day.battle.id}, ${g.post?.formation.full}, cut`).toBe(bare(null));
    }
  });

  it('tells armies from fleets and garrisons', () => {
    const kind = (name: string) => kindOf(formations().find((f) => f.name === name)!);
    expect(kind('Army of the Potomac')).toBe('Army');
    expect(kind('Garrison of Fort Henry')).toBe('Garrison or district');
    expect(kind('River Defense Fleet')).toBe('Fleet');
  });
});
