// What stands on the maps only to be looked at.
import { expect, it } from 'vitest';
import { createGame, objectiveAt, terrainAt } from '../src/engine/rules';
import { BATTLES } from '../src/scenario/index';

const camps = BATTLES.filter((b) => b.scenery?.some((s) => s.kind === 'tents'));

it('has tents in the battles that began in a camp', () => {
  const ids = camps.map((b) => b.id);
  for (const id of ['chancellorsville-1863', 'shiloh-1862', 'cedar-creek-1864']) expect(ids).toContain(id);
});

it('has tents on open ground only, one to a tile, and none on an objective', () => {
  for (const b of camps) {
    const s = createGame(b, 1);
    const tents = b.scenery!.filter((t) => t.kind === 'tents');
    for (const t of tents) {
      expect(terrainAt(s, t.x, t.y), `${b.title} ${t.x},${t.y}`).toBe('plain');
      expect(objectiveAt(s, t.x, t.y), `${b.title} ${t.x},${t.y}`).toBeFalsy();
    }
    expect(new Set(tents.map((t) => `${t.x},${t.y}`)).size).toBe(tents.length);
  }
});
