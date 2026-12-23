// Where each unit really went at Appomattox Court House, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a simplified map.
//
// Main sources: Bryan Grimes's own account, the National Park Service's pages on the battle and Wikipedia's "Battle of Appomattox Court
// House". Those marked `uncertain` are partly a guess. The sources do not agree on when the attack began: before 8 o'clock, or at 9.

import type { ScenarioHistory } from '../engine/types';

export const APPOMATTOX_HISTORY: ScenarioHistory = {
  times: ['7:30 AM', '8 AM', '8:30 AM', '8:45 AM', '9 AM', '9:15 AM', '9:30 AM', '10 AM', '10:30 AM'],
  units: {
    c_cox: { track: [
      { turn: 1, x: 11, y: 7, note: 'Forward up the stage road.' },
      { turn: 3, x: 9, y: 6, note: 'Over the ridge, facing west to watch the flank.' },
      { turn: 6, x: 9, y: 7, note: 'Covers the retreat. The brigade lies down behind the hill, gets up, and fires one more volley.' },
      { turn: 8, x: 14, y: 7, note: 'Back toward the village.' },
    ] },
    c_cowand: { track: [
      { turn: 1, x: 11, y: 8, note: 'Up the ridge.' },
      { turn: 3, x: 8, y: 8, note: 'Drives the cavalry beyond the hills.' },
      { turn: 7, x: 13, y: 8, note: 'Ordered back, more than once.' },
    ] },
    c_cook: { track: [
      { turn: 1, x: 11, y: 9, note: 'Up the ridge.' },
      { turn: 3, x: 9, y: 9, note: 'Over it, turning to face south.' },
      { turn: 7, x: 13, y: 9, note: 'Back toward the village.' },
    ] },
    c_battle: { track: [
      { turn: 1, x: 11, y: 6, note: 'Up the ridge.' },
      { turn: 3, x: 8, y: 7, note: 'Beyond the hills. The Lynchburg road is open.' },
      { turn: 7, x: 13, y: 6, note: 'Back toward the village.' },
    ] },
    c_wallace: { track: [
      { turn: 1, x: 12, y: 8, note: 'Behind Grimes.' },
      { turn: 3, x: 10, y: 8, note: 'In support, on the ridge.' },
      { turn: 7, x: 14, y: 8, note: 'Back toward the village.' },
    ], uncertain: true },
    c_walker: { track: [
      { turn: 1, x: 12, y: 9, note: 'On the left of Grimes.' },
      { turn: 3, x: 11, y: 10, note: 'Wheels left, to face south.' },
      { turn: 7, x: 14, y: 9, note: 'Back to the village.' },
    ], uncertain: true },
    c_evans: { track: [
      { turn: 1, x: 13, y: 10, note: 'On the far left.' },
      { turn: 3, x: 12, y: 11, note: 'Wheels left, to face south.' },
      { turn: 6, x: 14, y: 10, note: "Fights off Custer's skirmishers." },
    ], uncertain: true },
    c_carter: { track: [
      { turn: 1, x: 12, y: 7, note: 'Opens fire on the ridge.' },
      { turn: 4, x: 11, y: 7, note: 'On the ridge.' },
      { turn: 7, x: 14, y: 7, note: "Holds the enemy's infantry back with canister while Grimes gets away." },
    ], uncertain: true },
    c_roberts: { track: [
      { turn: 1, x: 10, y: 5, note: 'Around the right of the ridge.' },
      { turn: 2, x: 9, y: 7, note: 'Takes the guns on the ridge.' },
      { turn: 5, x: 7, y: 4, note: 'Sees the infantry, and draws off.' },
    ] },
    c_beale: { track: [
      { turn: 1, x: 10, y: 4, note: 'Around the right.' },
      { turn: 3, x: 8, y: 5, note: 'Drives back the cavalry.' },
      { turn: 6, x: 9, y: 3, note: 'Draws off to the north.' },
    ] },
    c_rosser: { track: [
      { turn: 1, x: 8, y: 3, note: 'By a wide circuit around the right.' },
      { turn: 3, x: 6, y: 5, note: "In the enemy's rear." },
      { turn: 5, x: 3, y: 7, note: 'The infantry is coming. Away by the Lynchburg road.' },
      { turn: 7, x: 0, y: 9, note: 'On the way to Lynchburg.' },
    ] },
    c_munford: { track: [
      { turn: 1, x: 7, y: 3, note: 'By a wide circuit around the right.' },
      { turn: 3, x: 5, y: 6, note: "In the enemy's rear." },
      { turn: 5, x: 2, y: 8, note: 'Away by the Lynchburg road.' },
      { turn: 7, x: 0, y: 8, note: 'On the way to Lynchburg.' },
    ], uncertain: true },
    u_smithc: { track: [
      { turn: 1, x: 10, y: 7, note: 'Behind rails on the ridge.' },
      { turn: 2, x: 8, y: 8, note: 'Pushed off the ridge.' },
      { turn: 4, x: 7, y: 10, note: 'Behind the infantry.' },
    ] },
    u_lord: { track: [
      { turn: 1, x: 9, y: 7, note: 'Fires on Grimes as he forms his line.' },
      { turn: 2, x: 8, y: 7, note: 'The guns are lost.' },
    ] },
    u_young: { track: [
      { turn: 1, x: 8, y: 6, note: 'Comes up beside Smith.' },
      { turn: 3, x: 6, y: 7, note: 'Slows them down, and falls back.' },
      { turn: 5, x: 4, y: 6, note: 'Makes room for the infantry.' },
    ] },
    u_mackenzie: { track: [
      { turn: 1, x: 8, y: 9, note: 'Comes up beside Smith.' },
      { turn: 3, x: 6, y: 10, note: 'Falls back on the infantry.' },
      { turn: 5, x: 5, y: 10, note: 'Makes room for the infantry.' },
    ] },
    u_davies: { track: [
      { turn: 1, x: 11, y: 12, note: 'On the left.' },
      { turn: 5, x: 12, y: 12, note: 'Forward with the Fifth Corps.' },
    ], uncertain: true },
    u_osborn: { track: [
      { turn: 3, x: 6, y: 10, note: 'Out of the woods, across the road.' },
      { turn: 5, x: 7, y: 8, note: 'Forward. The 11th Maine goes too far, and is cut off.' },
      { turn: 7, x: 10, y: 7, note: 'Up to the ridge.' },
    ] },
    u_dandy: { track: [
      { turn: 3, x: 5, y: 10, note: 'Out of the woods.' },
      { turn: 5, x: 6, y: 7, note: 'Across the Lynchburg road.' },
      { turn: 7, x: 9, y: 6, note: 'Up to the ridge.' },
    ] },
    u_fairchild: { track: [
      { turn: 4, x: 6, y: 10, note: 'Into the line.' },
      { turn: 6, x: 8, y: 8, note: 'Forward.' },
      { turn: 8, x: 11, y: 8, note: 'On the ridge when the flags come out.' },
    ] },
    u_doubleday: { track: [
      { turn: 4, x: 5, y: 10, note: 'Into the line across the road.' },
      { turn: 6, x: 7, y: 7, note: 'Forward with the Twenty-fourth Corps.' },
      { turn: 8, x: 10, y: 6, note: 'On the ridge when the flags come out.' },
    ], uncertain: true },
    u_woodward: { track: [
      { turn: 4, x: 7, y: 11, note: 'Into the line.' },
      { turn: 6, x: 8, y: 9, note: 'Forward.' },
      { turn: 8, x: 10, y: 9, note: 'On the ridge when the flags come out.' },
    ], uncertain: true },
    u_curtis: { track: [
      { turn: 5, x: 6, y: 11, note: 'Up from the station.' },
      { turn: 7, x: 8, y: 10, note: 'In the second line.' },
    ], uncertain: true },
    u_harris: { track: [
      { turn: 5, x: 4, y: 11, note: 'Up from the station.' },
      { turn: 7, x: 5, y: 8, note: 'Across the Lynchburg road.' },
    ], uncertain: true },
    u_pennington: { track: [
      { turn: 5, x: 18, y: 12, note: 'Up the LeGrand Road.' },
      { turn: 7, x: 17, y: 10, note: 'Ready to charge when a white towel comes out.' },
    ], uncertain: true },
    u_capehart: { track: [
      { turn: 5, x: 17, y: 13, note: 'Up the LeGrand Road.' },
      { turn: 7, x: 16, y: 11, note: 'Ready to charge when a white towel comes out.' },
    ], uncertain: true },
    u_chamberlain: { track: [
      { turn: 6, x: 11, y: 12, note: 'Out of the woods, in line of battle.' },
      { turn: 8, x: 13, y: 10, note: 'Nearly in the village when the flags come out.' },
    ] },
    u_gregory: { track: [
      { turn: 6, x: 12, y: 12, note: 'Out of the woods.' },
      { turn: 8, x: 14, y: 11, note: 'Halted by the flags.' },
    ], uncertain: true },
    u_pearson: { track: [
      { turn: 6, x: 13, y: 13, note: 'Out of the woods.' },
      { turn: 8, x: 15, y: 10, note: 'Halted by the flags.' },
    ], uncertain: true },
  },
  ending: { turn: 8, winner: 'union', detail: 'White flags come out of the Confederate lines, and Lee goes to see Grant.' },
};
