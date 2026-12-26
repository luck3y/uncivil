// What the window for the colors of unit labels (labelBox.ts) shows in this game: the badge of each side, and the corps.
import { otherSide, type GameState, type Side } from '../engine/types';
import { corpsColor, corpsLabel, corpsOf, roman } from './corps';
import type { LabelKinds } from './labelBox';
import { GROUPS } from './labelColors';
import { getSideLetters } from './settings';
import { SIDE_COLORS } from './theme';

/** With a battle, its own corps; without one, the first corps on a side's list, the second and so on. */
export function labelKinds(own: Side = 'union', state?: GameState): LabelKinds {
  const part = (side: Side, name: string): LabelKinds['sides']['own'] => ({
    name: state ? `${name}: ${SIDE_COLORS[side].name}` : name,
    badge: { mark: !getSideLetters() ? '★' : side === 'union' ? 'U' : 'C', round: side === 'confederate', color: SIDE_COLORS[side].dark },
    groups: state
      ? corpsOf(state).list.filter((e) => e.side === side).map((e, i) => ({ name: corpsLabel(state, e), mark: e.mark, color: corpsColor(side, i) }))
      : Array.from({ length: GROUPS }, (_, i) => ({ name: `Corps ${i + 1} on the list`, mark: roman(i + 1), color: corpsColor(side, i) })),
  });
  return {
    badge: getSideLetters() ? "The side's letter" : 'Flagpoles',
    note: `Your colors count in every battle, whichever side you lead.${state ? '' : ' Here you see them as if you lead the Union.'} With two players, or when you watch, the Union counts as yours.`,
    sides: { own: part(own, 'Your units'), enemy: part(otherSide(own), 'Enemy units') },
  };
}
