// Which places the names in a text stand for, for the links to their pages on the Places screen.
import { describe, expect, it } from 'vitest';
import { BATTLES, findBattle } from '../src/scenario';
import { isFormation, isPerson, linksIn, placesNamedIn } from '../src/scenario/placeNames';
import { everyPlace } from '../src/scenario/places';

const ids = (text: string, battle?: string) => placesNamedIn(text, battle ? findBattle(battle) : null).map((n) => [text.slice(n.from, n.to), n.place.id]);

describe('places named in a text', () => {
  it('are found by any name the map has for them, only the first time', () => {
    expect(ids('Cross at Sudley and come down on Henry House Hill. Take Henry House Hill!', 'bull-run-1861')).toEqual([['Sudley', 'sudley-ford'], ['Henry House Hill', 'henry-hill']]);
  });

  it('are the ones on the map of the battle, where several have the name', () => {
    const [here, there] = ['gettysburg-1863', 'crater-1864'].map((b) => ids('Hold Cemetery Hill.', b)[0][1]);
    expect(here).not.toBe(there);
    expect(ids('Hold Cemetery Hill.')).toEqual([]);
  });

  it('are found away from their battle if the whole war has only one of them', () => {
    expect(ids('Because you won at Chancellorsville, march to Vicksburg.')).toEqual([['Chancellorsville', 'chancellorsville'], ['Vicksburg', 'vicksburg']]);
  });

  it('are found at the start of a sentence, after a name', () => {
    expect(ids('It is far from Abraham Lincoln. Fort Sumter has not left.')).toEqual([['Fort Sumter', 'fort-sumter']]);
  });

  it.each([
    ['The Army of the Potomac is beaten.', 'antietam-1862'],
    ['The First Battle of Bull Run is over.', 'bull-run-1861'],
    ['The Memphis and Charleston Railroad runs here.', undefined],
    ['General Franklin and General Hampton are late.', undefined],
    ['The hill and the river are ours.', 'malvern-hill-1862'],
    ['Railroad iron is scarce.', 'fredericksburg-1862'],
  ])('are not meant in "%s"', (text, battle) => expect(ids(text, battle)).toEqual([]));

  it('win over the people who are part of their name, and leave the others alone', () => {
    const text = 'General Lee looks at Culp\'s Hill in Gettysburg.';
    expect(linksIn(text, findBattle('gettysburg-1863')).map((l) => text.slice(l.from, l.to))).toEqual(['Lee', "Culp's Hill", 'Gettysburg']);
  });

  it('never overlap with people, and are always places with a page', () => {
    const pages = new Set(everyPlace());
    for (const b of BATTLES) {
      const text = [b.blurb, ...b.briefing.union, ...b.briefing.confederate].join('\n\n');
      let end = 0;
      for (const l of linksIn(text, b)) {
        expect(l.from, b.title).toBeGreaterThanOrEqual(end);
        end = l.to;
        if (!isPerson(l.who) && !isFormation(l.who)) expect(pages.has(l.who)).toBe(true);
      }
    }
  });
});
