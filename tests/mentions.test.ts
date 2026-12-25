// The names in the scenes that open a campaign, which open pages of the People screen.
import { describe, expect, it } from 'vitest';
import { mentions, NAMES } from '../src/scenario/mentions';
import { HANDOVERS, OPENINGS } from '../src/scenario/openings';
import { everyone } from '../src/scenario/people';

const people = everyone();
const texts = [...Object.values(OPENINGS).flat(), ...Object.values(HANDOVERS)].flatMap((s) => (s ? [s.text] : []));

describe('names in the opening scenes', () => {
  it('all lead to somebody on the People screen with that name', () => {
    for (const [name, id] of Object.entries(NAMES)) {
      const person = people.find((p) => p.character.id === id);
      expect(person?.character.name.split(' '), name).toContain(name.split(' ').at(-1));
    }
  });

  it('are all found: nobody of the People screen is named in full or by a first and last name without a link', () => {
    const missed = texts.flatMap((text) => {
      const linked = mentions(text);
      return people.flatMap(({ character: { name } }) => {
        const words = name.split(' ');
        return [name, `${words[0]} ${words.at(-1)}`].flatMap((n) => {
          const at = text.indexOf(n);
          return at >= 0 && !linked.some((m) => m.from <= at && m.to >= at + n.length) ? [`${n}: ${text}`] : [];
        });
      });
    });
    expect(missed).toEqual([]);
  });

  it('are whole words, and the longest name that fits', () => {
    const text = 'Albert Sidney Johnston and Robert E. Lee sleep. Lee\'s fleet, Leeds and Granted are nobody.';
    expect(mentions(text).map((m) => [m.id, text.slice(m.from, m.to)])).toEqual([['asjohnston', 'Albert Sidney Johnston'], ['relee', 'Robert E. Lee'], ['relee', 'Lee']]);
  });
});
