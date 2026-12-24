// The keys that the player can set (src/ui/controls.ts), and this game's own list (src/ui/actions.ts).
import { beforeEach, describe, expect, it } from 'vitest';
import { ACTIONS } from '../src/ui/actions';
import { keyFor, keyOf, keysOf, readKeys, resetKeys, setKey, takenBy, withKeys } from '../src/ui/controls';

beforeEach(resetKeys);
const press = (key: string, more = {}) => keyOf({ key, code: '', ctrlKey: false, altKey: false, metaKey: false, ...more });

describe('the keys', () => {
  it('are the standard ones at first, and none has two meanings in one place', () => {
    expect(keysOf('next')).toEqual(['Space', 'Enter']);
    expect(keysOf('endTurn')).toEqual(['E', '']);
    for (const a of ACTIONS) for (const k of a.keys) expect(takenBy(a.id, k), `${a.id} and ${k}`).toEqual([]);
  });

  it('can be changed, taken away and put back', () => {
    expect(setKey('endTurn', 0, 'X')).toEqual([]);
    setKey('endTurn', 1, 'T');
    expect(keysOf('endTurn')).toEqual(['X', 'T']);
    setKey('endTurn', 0, '');
    expect(keyFor('endTurn')).toBe('T');
    resetKeys();
    expect(keysOf('endTurn')).toEqual(['E', '']);
  });

  it('are taken from an action that works in the same place, but not from one that never meets it', () => {
    expect(setKey('endTurn', 0, 'U').map((a) => a.id)).toEqual(['undo']);
    expect(keysOf('undo')).toEqual(['', '']);
    expect(keyFor('undo')).toBe('no key');
    // the arrows choose a unit in a battle, and move through lists elsewhere
    expect(setKey('undo', 0, 'ArrowUp')).toEqual([]);
    expect(keysOf('up')).toEqual(['ArrowUp', '']);
  });

  it('are never the same twice for one action', () => {
    setKey('next', 0, 'Enter');
    expect(keysOf('next')).toEqual(['Enter', '']);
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
    expect([...readKeys('{"endTurn":["X",""],"gone":["Y"],"undo":"Z","back":[1],"next":["A","B","C"]}', ACTIONS)]).toEqual([['endTurn', ['X', '']]]);
    for (const bad of [null, '', '{', '[]', 'null', '7']) expect(readKeys(bad, ACTIONS).size).toBe(0);
  });
});
