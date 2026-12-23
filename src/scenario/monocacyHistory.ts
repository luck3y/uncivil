// Where each unit really went at Monocacy on July 9, 1864, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations. Main sources:
// Wikipedia's "Battle of Monocacy" and the National Park Service's pages on the battlefield. Tracks marked `uncertain` are a guess.

import type { ScenarioHistory } from '../engine/types';

export const MONOCACY_HISTORY: ScenarioHistory = {
  times: [
    'July 9, 8:30 AM', 'July 9, 9:30 AM', 'July 9, 10:30 AM', 'July 9, 11 AM', 'July 9, noon', 'July 9, 1 PM',
    'July 9, 2 PM', 'July 9, 2:45 PM', 'July 9, 3:30 PM', 'July 9, 4 PM', 'July 9, 4:30 PM', 'July 9, 6 PM',
  ],
  ending: { turn: 11, winner: 'confederate', detail: 'Wallace orders the retreat to Baltimore. Early has the road, and has lost a day.' },
  units: {
    // ---- Confederate: Ramseur ----
    c_rjohnston: { track: [
      { turn: 1, x: 10, y: 4, note: 'Down the Georgetown Pike toward the junction, where it finds more than militia.' },
      { turn: 5, x: 10, y: 6, note: 'Presses the skirmishers in front of the bridges.' },
      { turn: 10, x: 12, y: 5, note: 'Follows Lieutenant Davis to the railroad bridge.' },
    ] },
    c_lilley: { track: [
      { turn: 1, x: 8, y: 5, note: 'West of the pike.' },
      { turn: 5, x: 9, y: 5, note: 'Skirmishes along the railroad.' },
      { turn: 10, x: 11, y: 6, note: 'Closes in on the bridges.' },
    ] },
    c_lewis: { uncertain: true, track: [
      { turn: 1, x: 7, y: 5, note: 'In support.' },
      { turn: 6, x: 8, y: 7, note: 'Along the river.' },
    ] },
    // ---- Confederate: Rodes ----
    c_cook: { uncertain: true, track: [
      { turn: 1, x: 12, y: 1, note: 'Out on the Baltimore Pike.' },
      { turn: 4, x: 13, y: 1, note: 'Skirmishes with the hundred days men at the stone bridge.' },
      { turn: 12, x: 14, y: 1, note: 'One last push for the bridge, when most of the enemy has gone.' },
    ] },
    c_cox: { uncertain: true, track: [
      { turn: 1, x: 11, y: 2, note: 'Beside the Baltimore Pike.' },
      { turn: 4, x: 13, y: 2, note: 'Keeps Tyler busy.' },
    ] },
    // ---- Confederate: McCausland ----
    c_14cav: { track: [
      { turn: 1, x: 4, y: 9, note: 'Down the Buckeystown Road, looking for a ford.' },
      { turn: 3, x: 4, y: 11, note: 'Over the river below the Worthington farm.' },
      { turn: 4, x: 6, y: 11, note: 'Dismounted, through the corn, and into a volley from behind the fence.' },
      { turn: 5, x: 5, y: 12, note: 'Back, in a hurry.' },
      { turn: 7, x: 6, y: 13, note: 'Tries again farther to the right, and gets as far as the Thomas house for a while.' },
      { turn: 9, x: 5, y: 13, note: 'Out of the fight.' },
    ] },
    c_17cav: { track: [
      { turn: 1, x: 4, y: 8, note: 'Behind the 14th.' },
      { turn: 3, x: 5, y: 11, note: 'Over the ford.' },
      { turn: 4, x: 6, y: 12, note: 'Into the same volley.' },
      { turn: 5, x: 4, y: 13, note: 'Rallies behind the hill.' },
      { turn: 7, x: 6, y: 14, note: 'Second attack. Colonel Tavenner is mortally wounded.' },
    ] },
    // ---- Confederate: Gordon ----
    c_evans: { track: [
      { turn: 1, x: 4, y: 6, note: 'Waiting south of Frederick.' },
      { turn: 6, x: 4, y: 9, note: 'Marches to the ford.' },
      { turn: 7, x: 4, y: 12, note: 'Over the river, behind Brooks Hill.' },
      { turn: 8, x: 6, y: 13, note: 'Attacks first, on the right, over one fence after another. Evans is shot, and Colonel Lamar killed.' },
      { turn: 10, x: 8, y: 13, note: 'Holds on at the edge of the Thomas farm.' },
      { turn: 11, x: 10, y: 13, note: 'Goes forward with the rest.' },
    ] },
    c_york: { track: [
      { turn: 1, x: 5, y: 6, note: 'Waiting south of Frederick.' },
      { turn: 6, x: 4, y: 8, note: 'Marches to the ford.' },
      { turn: 8, x: 5, y: 12, note: 'Over the river.' },
      { turn: 9, x: 6, y: 12, note: 'Attacks in the middle, and breaks the first line.' },
      { turn: 11, x: 10, y: 12, note: 'Through the Thomas farm to the pike.' },
    ] },
    c_terry: { track: [
      { turn: 1, x: 4, y: 5, note: 'Waiting south of Frederick.' },
      { turn: 7, x: 4, y: 9, note: 'Last over the ford.' },
      { turn: 9, x: 6, y: 10, note: 'On the left, along the river, behind the bank.' },
      { turn: 10, x: 9, y: 10, note: "Gets around the end of Ricketts's line, and it gives way." },
      { turn: 11, x: 11, y: 12, note: 'On the Washington road.', takes: true },
    ] },
    c_nelson: { track: [
      { turn: 1, x: 9, y: 4, note: 'By the pike, firing over the river.' },
      { turn: 5, x: 9, y: 6, note: 'Closer.' },
    ] },
    c_mclaughlin: { uncertain: true, track: [
      { turn: 1, x: 6, y: 7, note: 'West of the river.' },
      { turn: 8, x: 5, y: 11, note: 'Some guns cross, and fire from the yard of the Worthington house at the Thomas house.' },
    ] },
    // ---- Union: Ricketts ----
    u_10vt: { track: [
      { turn: 1, x: 8, y: 13, note: 'To the left end of the line.' },
      { turn: 3, x: 7, y: 13, note: 'Behind the fence.' },
      { turn: 11, x: 13, y: 13, note: 'The last to go. Corporal Scott carries both flags.' },
    ] },
    u_14nj: { track: [
      { turn: 1, x: 8, y: 11, note: 'To the Thomas farm.' },
      { turn: 3, x: 7, y: 11, note: 'Behind the fence.' },
      { turn: 9, x: 9, y: 11, note: 'Back to the Thomas house.' },
      { turn: 11, x: 14, y: 11, note: 'Away to the Baltimore Pike, with a third of its men gone.' },
    ] },
    u_87pa: { track: [
      { turn: 1, x: 8, y: 12, note: 'To the Thomas farm.' },
      { turn: 3, x: 7, y: 12, note: 'Behind the fence.' },
      { turn: 9, x: 9, y: 12, note: 'Back to the Thomas house.' },
      { turn: 11, x: 14, y: 12, note: 'Away to the Baltimore Pike.' },
    ] },
    u_151ny: { track: [
      { turn: 1, x: 9, y: 10, note: 'By the river, on the right of the 14th New Jersey.' },
      { turn: 3, x: 7, y: 10, note: 'Behind the fence.' },
      { turn: 9, x: 9, y: 10, note: 'Back.' },
      { turn: 11, x: 14, y: 10, note: 'Away to the Baltimore Pike.' },
    ] },
    u_9nyha: { track: [
      { turn: 1, x: 12, y: 9, note: 'Behind the covered bridge.' },
      { turn: 5, x: 10, y: 10, note: 'Moves to the left. Colonel Seward has his horse shot under him, and breaks his leg.' },
      { turn: 11, x: 13, y: 10, note: 'Falls back.' },
    ] },
    u_110oh: { track: [
      { turn: 1, x: 10, y: 8, note: 'On the bluff over the covered bridge.' },
      { turn: 7, x: 9, y: 9, note: 'Drawn off to the left, by the river.' },
      { turn: 11, x: 13, y: 8, note: 'Falls back.' },
    ] },
    u_138pa: { uncertain: true, track: [
      { turn: 1, x: 12, y: 8, note: 'On the bluff.' },
      { turn: 7, x: 10, y: 9, note: 'To the left.' },
      { turn: 11, x: 14, y: 8, note: 'Falls back.' },
    ] },
    u_davis: { track: [
      { turn: 1, x: 12, y: 4, note: 'At the blockhouse by the junction, over the river.' },
      { turn: 5, x: 12, y: 5, note: 'The covered bridge is burned behind them.' },
      { turn: 11, x: 14, y: 5, note: 'Over the ties of the railroad bridge, the last men back. Davis gets the Medal of Honor for it.' },
    ] },
    u_bridge: { track: [
      { turn: 1, x: 11, y: 8, note: 'At the covered bridge, with wheat from the fields to set it alight.' },
      { turn: 5, x: 11, y: 8, note: 'Burns the covered bridge.', burns: true },
      { turn: 8, x: 13, y: 9, note: "Back to Gambrill's Mill." },
    ] },
    // ---- Union: Tyler ----
    u_149oh: { track: [
      { turn: 1, x: 16, y: 1, note: 'At the stone bridge.' },
      { turn: 12, x: 17, y: 1, note: 'Holds on until the others are away, and is nearly surrounded.' },
    ] },
    u_11md: { track: [
      { turn: 1, x: 16, y: 3, note: 'Below the stone bridge.' },
      { turn: 11, x: 18, y: 1, note: 'On the way to Baltimore.' },
    ] },
    u_3md: { track: [
      { turn: 1, x: 15, y: 4, note: 'Watches the fords between the bridges.' },
      { turn: 11, x: 17, y: 2, note: 'On the way to Baltimore.' },
    ] },
    u_alexander: { track: [
      { turn: 1, x: 10, y: 11, note: 'Six rifled guns, three of them at the Thomas farm.' },
      { turn: 10, x: 13, y: 10, note: 'Pulls out when the ammunition is gone.' },
    ] },
    u_howitzer: { track: [{ turn: 1, x: 14, y: 7, note: 'A 24-pounder at the blockhouse on the bluff.' }] },
    u_8il: { track: [
      { turn: 1, x: 8, y: 14, note: 'Watches the river on the left.' },
      { turn: 10, x: 12, y: 14, note: 'Cut off down the Georgetown Pike, and fights its own way out.' },
    ] },
  },
};
