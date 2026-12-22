// Where each unit really went at Galveston, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map.
//
// Main sources: Wikipedia's "Battle of Galveston", "USRC Harriet Lane" and
// "Leon Smith (naval commander)". Times after daybreak are only roughly right,
// and the land units, which the sources hardly describe, are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const GALVESTON_HISTORY: ScenarioHistory = {
  times: ['4 AM', '4:30 AM', '5 AM', '5:30 AM', '6 AM', '6:30 AM', '7 AM', '7:30 AM', '8 AM', '9 AM'],
  ending: { turn: 10, winner: 'confederate', detail: "The 42nd Massachusetts has surrendered, and Kuhn's Wharf with it." },
  units: {
    // ---- Union ----
    u_42mass: { track: [
      { turn: 1, x: 12, y: 1, note: 'Three companies on the end of Kuhn\'s Wharf, with the planks torn up behind them.' },
      { turn: 2, x: 12, y: 1, note: 'Beats off the assault column from the wharf, with the gunboats firing over its head.' },
      { turn: 9, x: 12, y: 1, note: 'Thinks the fleet is surrendering under the flag of truce, and lays down its arms.' },
    ] },
    u_harrietlane: { lostOn: 6, track: [
      { turn: 1, x: 10, y: 2, note: 'Lies off the wharves and fires on the guns in the town.' },
      { turn: 4, x: 8, y: 1, note: 'Steams up the channel to meet the cottonclads. Rams the Neptune.' },
      { turn: 6, x: 8, y: 1, note: 'Rammed by the Bayou City and boarded. Wainwright is killed and Lea mortally wounded.' },
    ] },
    u_westfield: { lostOn: 9, track: [
      { turn: 1, x: 16, y: 1, note: 'Aground on Pelican Spit since the night. She fires, but cannot get off.' },
      { turn: 9, x: 16, y: 1, note: 'Renshaw sets a charge to keep the rebels from her. It goes off too soon and kills him.' },
    ] },
    u_owasco: { track: [
      { turn: 1, x: 14, y: 2, note: 'Fires on the guns in the town and covers the wharf.' },
      { turn: 7, x: 11, y: 1, note: 'Fires on the captured Harriet Lane, under the flag of truce.' },
      { turn: 9, x: 19, y: 0, note: 'Steams out to sea with the rest of the squadron.' },
    ] },
    u_clifton: { track: [
      { turn: 1, x: 7, y: 0, note: 'Shells the town.' },
      { turn: 9, x: 19, y: 0, note: 'Leads the rest of the squadron out to sea, toward New Orleans.' },
    ] },

    // ---- Confederate ----
    c_cook: { uncertain: true, track: [
      { turn: 1, x: 11, y: 5, note: 'Forms in the street at the head of the wharf.' },
      { turn: 2, x: 12, y: 2, note: 'Wades into the bay with scaling ladders. They are too short.' },
      { turn: 4, x: 11, y: 5, note: 'Falls back into the town under the gunboats\' fire.' },
    ] },
    c_texans1: { uncertain: true, track: [
      { turn: 1, x: 8, y: 6, note: 'In the town, having crossed the trestle in the night.' },
      { turn: 3, x: 10, y: 5, note: 'Keeps up a fire on the wharf from the buildings.' },
    ] },
    c_texans2: { uncertain: true, track: [{ turn: 1, x: 5, y: 8, note: 'In reserve near the railroad.' }] },
    c_strand: { uncertain: true, track: [{ turn: 1, x: 9, y: 5, note: 'Opens on the fleet at four in the morning.' }] },
    c_wharves: { uncertain: true, track: [{ turn: 1, x: 15, y: 5, note: 'Fires on the gunboats from among the wharves.' }] },
    c_bayoucity: { track: [
      { turn: 1, x: 0, y: 1, note: 'Waiting up the bay for a signal that does not come.' },
      { turn: 3, x: 4, y: 1, note: 'Hears the guns and comes down the bay.' },
      { turn: 5, x: 7, y: 1, note: 'Her big gun bursts. Leon Smith makes for the Harriet Lane.' },
      { turn: 6, x: 8, y: 1, note: 'Rams the Harriet Lane, and her Texans board and take her.' },
    ] },
    c_neptune: { lostOn: 5, track: [
      { turn: 1, x: 0, y: 3, note: 'Waiting up the bay with the Bayou City.' },
      { turn: 3, x: 5, y: 2, note: 'Comes down the bay behind the Bayou City.' },
      { turn: 5, x: 8, y: 2, note: 'Rams the Harriet Lane, is badly damaged, and sinks in shallow water.' },
    ] },
  },
};
