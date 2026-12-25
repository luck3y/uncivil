// The units that a line of dialog is about (DialogLine.units), to be pointed out on the map.

import type { DialogLine, GameState, Point } from '../engine/types';

/** Where they are now, under their commander's surname. Those that are not on the field are left out. */
export function unitsSpokenOf(state: GameState, line: DialogLine): (Point & { name: string })[] {
  return (line.units ?? []).flatMap((id) => {
    const u = state.units.find((k) => k.id === id);
    return u ? [{ x: u.x, y: u.y, name: u.leader?.split(' ').at(-1) ?? u.name }] : [];
  });
}
