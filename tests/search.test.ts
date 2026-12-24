import { describe, expect, it } from 'vitest';
import { everyone } from '../src/scenario/people';
import { search } from '../src/ui/search';

const people = everyone();
const find = (typed: string) => search(people, typed, (p) => p.character.name, (p) => [p.character.title, p.years, ...p.about].join(' ')).map((p) => p.character.name);

describe('the search in the Gallery', () => {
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
