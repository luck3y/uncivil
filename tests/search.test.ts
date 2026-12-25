import { describe, expect, it } from 'vitest';
import { everyone } from '../src/scenario/people';
import { search } from '../src/ui/search';
import { BATTLES } from '../src/scenario/index';
import { findBattles } from '../src/ui/battleSearch';

const people = everyone();
const find = (typed: string) => search(people, typed, (p) => p.character.name, (p) => [p.character.title, p.years, ...p.about].join(' ')).map((p) => p.character.name);

describe('the search on the People screen', () => {
  it('finds people by any part of their name, however it is typed', () => {
    expect(find('chamberlain')).toContain('Joshua L. Chamberlain');
    expect(find('CHAM josh')).toEqual(['Joshua L. Chamberlain']);
    expect(find('  ')).toHaveLength(people.length);
    const things = ['Régis de Trobriand', "Edward O'Neal", 'Lee'];
    const of = (typed: string) => search(things, typed, (t) => t, () => '');
    expect([of('regis'), of('oneal'), of("o'n"), of('ee')]).toEqual([[things[0]], [things[1]], [things[1]], []]);
  });

  it('gives those of that name alone, and without any, those it is said about', () => {
    expect(find('lee').every((n) => /\bLee/.test(n))).toBe(true);
    expect(find('lee').length).toBeGreaterThan(0);
    expect(find('perryville')).toContain('Braxton Bragg');
    expect(find('xyzzy')).toEqual([]);
  });
});

describe('the search in Select battle', () => {
  const found = (typed: string) => findBattles(typed).map((i) => BATTLES[i].title);

  it('finds battles by any part of their name, in the order they were fought', () => {
    expect(found('')).toEqual(BATTLES.map((b) => b.title));
    expect(found('bull run')).toEqual(['First Bull Run', 'Second Bull Run']);
    expect(found('CORIN')).toEqual(['Corinth']);
    expect(found('WILD')).toEqual(['The Wilderness']);
  });

  it('or else by state, date, commander or kind of unit', () => {
    expect(found('pennsylvania')).toEqual(['Gettysburg']);
    expect(found('july 1861')).toEqual(['First Bull Run']);
    expect(found('chamberlain')).toContain('Gettysburg');
    expect(found('mortars')).toContain('Fort Sumter');
    expect(found('xyzzy')).toEqual([]);
  });
});
