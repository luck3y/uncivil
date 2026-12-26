// Whom the names in a battle mean, for the links from the side panel to the People screen.
import { describe, expect, it } from 'vitest';
import { commandLine } from '../src/scenario/command';
import { personNamed } from '../src/scenario/people';
import { BATTLES } from '../src/scenario';
import { createGame } from '../src/engine/rules';

const who = (battle: string, side: 'union' | 'confederate', name: string) => personNamed(BATTLES.find((b) => b.id === battle)!, side, name)?.character.name ?? null;

describe('names in the side panel', () => {
  it.each([
    ['perryville-1862', 'confederate', 'Hardee', 'William J. Hardee'],
    ['antietam-1862', 'union', 'Greene', 'George S. Greene'],
    ['gettysburg-1863', 'union', 'von Steinwehr', 'Adolph von Steinwehr'],
    ['pea-ridge-1862', 'confederate', 'Van Dorn', 'Earl Van Dorn'],
    ['sailors-creek-1865', 'union', 'de Trobriand', 'Régis de Trobriand'],
    ['fort-donelson-1862', 'union', 'L. Wallace', 'Lew Wallace'],
    ['shiloh-1862', 'confederate', 'Brig. Gen. A. P. Stewart', 'Alexander P. Stewart'],
    ['vicksburg-1863', 'confederate', 'M. L. Smith', 'Martin L. Smith'],
    ['vicksburg-1863', 'union', 'Sherman', 'William T. Sherman'],
    ['sailors-creek-1865', 'confederate', 'Rooney Lee', 'W. H. F. Lee'],
    ['atlanta-1864', 'confederate', 'Walker', 'William H. T. Walker'],
  ] as const)('%s: the %s "%s" is %s', (battle, side, name, full) => expect(who(battle, side, name)).toBe(full));

  it.each([
    ['prairie-grove-1862', 'union', 'Lt. Col. William Merritt'], // Wesley
    ['bull-run-1861', 'union', 'Maj. John G. Reynolds'], // John F.
    ['bull-run-1861', 'confederate', 'Col. Bradley T. Johnson'], // Bushrod R.
    ['chickamauga-1863', 'union', 'Reynolds'], // Joseph J.
    ['antietam-1862', 'union', 'Hays'], // William
    ['appomattox-1865', 'union', 'William Birney'], // David B.
    ['bull-run-1861', 'union', 'Jackson'], // of the other side
  ] as const)('%s: the %s "%s" is nobody on the People screen', (battle, side, name) => expect(who(battle, side, name)).toBeNull());

  it('are where the command line says they are', () => {
    for (const b of BATTLES) {
      const s = createGame(b, 1);
      for (const u of b.units) {
        const { text, names } = commandLine(s, u.id);
        for (const { name, at } of names) expect(text.slice(at, at + name.length), `${b.id}: ${text}`).toBe(name);
      }
    }
  });
});
