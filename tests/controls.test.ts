// The keys that the player can set (src/ui/controls.ts), and this game's own list (src/ui/actions.ts).
import { beforeEach, describe, expect, it } from 'vitest';
import { ACTIONS } from '../src/ui/actions';
import { actionsOf, keyFor, keyOf, keysOf, PAD_SLOT, readKeys, resetKeys, setKey, setPadInUse, takenBy, withKeys } from '../src/ui/controls';
import { leap, stickSpeed } from '../src/ui/gamepadMoves';

beforeEach(resetKeys);
const press = (key: string, more = {}) => keyOf({ key, code: '', ctrlKey: false, altKey: false, metaKey: false, ...more });

describe('the keys', () => {
  it('are the standard ones at first, and none has two meanings in one place', () => {
    expect(keysOf('next')).toEqual(['Space', 'Enter', 'Pad Menu']);
    expect(keysOf('endTurn')).toEqual(['E', '', 'Pad Y']);
    for (const a of ACTIONS) for (const k of [...a.keys, ...(a.button ? [a.button] : [])]) expect(takenBy(a.id, k), `${a.id} and ${k}`).toEqual([]);
  });

  it('can be changed, taken away and put back', () => {
    expect(setKey('endTurn', 0, 'X')).toEqual([]);
    setKey('endTurn', 1, 'T');
    expect(keysOf('endTurn')).toEqual(['X', 'T', 'Pad Y']);
    setKey('endTurn', 0, '');
    expect(keyFor('endTurn')).toBe('T');
    resetKeys();
    expect(keysOf('endTurn')).toEqual(['E', '', 'Pad Y']);
  });

  it('are taken from an action that works in the same place, but not from one that never meets it', () => {
    expect(setKey('endTurn', 0, 'U').map((a) => a.id)).toEqual(['undo']);
    expect(keysOf('undo')).toEqual(['', '', 'Pad X']);
    expect(keyFor('undo')).toBe('no key');
    // the arrows choose a unit in a battle, and move through lists elsewhere
    expect(setKey('undo', 0, 'ArrowUp')).toEqual([]);
    expect(keysOf('up')).toEqual(['ArrowUp', '', '']);
  });

  it('are never the same twice for one action', () => {
    setKey('next', 0, 'Enter');
    expect(keysOf('next')).toEqual(['Enter', '', 'Pad Menu']);
  });

  it('go by the letter, whatever the case or the alphabet, and leave shortcuts of the browser alone', () => {
    expect(press('e')).toBe('E');
    expect(press('E')).toBe('E');
    expect(press(' ')).toBe('Space');
    expect(press('у', { code: 'KeyE' })).toBe('E');
    expect(press('s', { ctrlKey: true })).toBe('');
    expect(press('Shift')).toBe('');
  });

  it('are named in texts as the player set them', () => {
    expect(withKeys('{back}: back, {endTurn}: end, {previousUnit}, {else}')).toBe('Esc: back, E: end, Left, {else}');
    setKey('endTurn', 0, 'F2');
    expect(withKeys('End turn anyway ({endTurn})')).toBe('End turn anyway (F2)');
  });

  it('leave out what does not belong in what was stored', () => {
    expect([...readKeys('{"endTurn":["X",""],"gone":["Y"],"undo":"Z","back":[1],"next":["A","B","C","D"]}', ACTIONS)]).toEqual([['endTurn', ['X', '']]]);
    for (const bad of [null, '', '{', '[]', 'null', '7']) expect(readKeys(bad, ACTIONS).size).toBe(0);
  });
});

describe('a controller', () => {
  it('has buttons that depend on the place, and can be changed like keys', () => {
    expect(actionsOf('Pad X', 'battle')).toEqual(['undo']);
    expect(actionsOf('Pad X', 'replay')).toEqual(['skipLine']);
    expect(setKey('endTurn', PAD_SLOT, 'Pad X').map((a) => a.id)).toEqual(['undo']);
    expect(actionsOf('Pad X', 'battle')).toEqual(['endTurn']);
    expect(actionsOf('Pad Y', 'battle')).toEqual([]);
  });

  it('is named in the texts while it is in use, by what its buttons say', () => {
    setPadInUse(true, 'Xbox Wireless Controller');
    expect(withKeys('{endTurn}: end turn, {voices}: voices')).toBe('Y: end turn, V: voices');
    setPadInUse(false);
    setPadInUse(true, 'DualSense Wireless Controller (Vendor: 054c)');
    expect(keyFor('endTurn')).toBe('Triangle');
    setPadInUse(false);
    expect(keyFor('endTurn')).toBe('E');
  });

  it('leaves the pointer alone when its stick is at rest, and moves it slowly for a small push', () => {
    expect(stickSpeed(0.1, -0.12)).toEqual([0, 0]);
    const [slow] = stickSpeed(0.4, 0);
    const [fast, aside] = stickSpeed(1, 0);
    expect(slow).toBeGreaterThan(0);
    expect(slow).toBeLessThan(fast / 5);
    expect(aside).toBe(0);
    expect(Math.hypot(...stickSpeed(1, 1))).toBeCloseTo(fast);
  });

  it('leaps to what lies ahead, not to what is nearer but aside', () => {
    const spots = [{ x: 0, y: 0 }, { x: 30, y: 60 }, { x: 100, y: 5 }, { x: 0, y: 200 }];
    expect(leap(spots[0], spots, 1, 0)).toBe(spots[2]);
    expect(leap(spots[0], spots, 0, 1)).toBe(spots[1]);
    expect(leap(spots[0], spots, -1, 0)).toBeNull();
  });
});
