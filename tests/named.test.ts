// Who the names in a battle's text stand for, for the links to their pages on the People screen.
import { describe, expect, it } from 'vitest';
import { BATTLES, findBattle } from '../src/scenario/index';
import { namedIn } from '../src/scenario/named';

const named = (text: string, battle?: string) => namedIn(text, battle ? findBattle(battle) : null).map((n) => [text.slice(n.from, n.to), n.person.character.name]);

describe('names in a text about a battle', () => {
  it('are found with and without a rank, by the family name that the battle gives them', () => {
    expect(named("Colonel Hunter's Second Division and Heintzelman's Third follow Brigadier General Tyler.", 'bull-run-1861')).toEqual([['Hunter', 'David Hunter'], ['Heintzelman', 'Samuel Heintzelman'], ['Tyler', 'Daniel Tyler']]);
    expect(named('General Kirby Smith, march! Go past Chinn Ridge, Colonel Early.', 'bull-run-1861')).toEqual([['Kirby Smith', 'E. Kirby Smith'], ['Early', 'Jubal Early']]);
  });

  it.each([
    ['bull-run-1861', 'Early in the morning they were on Henry House Hill.'],
    ['chantilly-1862', 'They have been on Ox Hill since noon.'],
    ['antietam-1862', "Cross the creek at Burnside's Bridge."],
    ['bull-run-1861', 'Captain Alexander is here.'], // one in each army
    ['brandy-station-1863', 'Rooney Smith, hold the ridge.'],
  ])('%s: nobody is meant in "%s"', (battle, text) => expect(named(text, battle)).toEqual([]));

  it('are told apart: the two called Davis, and the Lee who is meant where only his son and nephew fight', () => {
    expect(named('President Davis wants the fort. Lieutenant Davis is in it.', 'fort-sumter-1861')).toEqual([['President Davis', 'Jefferson Davis'], ['Davis', 'Jefferson C. Davis']]);
    expect(named('A parade for General Lee. Rooney Lee, hold the ridge.', 'brandy-station-1863')).toEqual([['Lee', 'Robert E. Lee']]);
  });

  it('are found in a text about no battle if everybody knows them', () => {
    expect(named('Mr. Lincoln has written to McClellan again.')).toEqual([['Lincoln', 'Abraham Lincoln'], ['McClellan', 'George B. McClellan']]);
  });

  it('never overlap, and are looked for in every battle without trouble', () => {
    for (const b of BATTLES) {
      let end = 0;
      const text = [b.blurb, ...b.briefing.union, ...b.briefing.confederate].join('\n\n');
      for (const n of namedIn(text, b)) {
        expect(n.from, b.title).toBeGreaterThanOrEqual(end);
        end = n.to;
      }
    }
  });
});
