import { describe, expect, it } from 'vitest';
import { createGame } from '../src/engine/rules';
import { MALVERN_HILL } from '../src/scenario/malvernhill';
import { BATTLES } from '../src/scenario/index';
import { heldPlaces } from '../src/ui/heldPlaces';

describe('a place that a battle is fought over until dark', () => {
  const crest = (keep: (side: string) => boolean) => {
    const s = createGame(MALVERN_HILL, 1);
    s.units = s.units.filter((u) => keep(u.side));
    return { s, mark: () => heldPlaces(s).find((p) => p.id === 'contest') };
  };

  it('is marked on the map in every battle that has one, unless it is fought to the end', () => {
    for (const b of BATTLES.filter((v) => v.contest)) {
      expect(heldPlaces(createGame(b, 1)).some((p) => p.x === b.contest!.x && p.y === b.contest!.y), b.id).toBe(true);
      expect(heldPlaces(createGame({ ...b, annihilation: { ordersEnd: 1 } }, 1)).some((p) => p.id === 'contest'), b.id).toBe(false);
    }
  });

  it('shows who holds it, or that nobody does', () => {
    expect(crest(() => true).mark()?.owner).toBe('union');
    expect(crest(() => false).mark()?.owner).toBe(null);
    const { s, mark } = crest((side) => side === 'confederate');
    Object.assign(s.units.find((u) => u.id === 'c_gordon')!, { x: 11, y: 8 });
    expect(mark()?.owner).toBe('confederate');
  });
});
