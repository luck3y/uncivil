// Where each unit really went at Winchester on May 25, 1862, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations. Main sources:
// Wikipedia's "First Battle of Winchester" and "Stonewall in Town" by Peter Cozzens on HistoryNet. Tracks marked `uncertain` are a guess.
// The trains left all night and all morning. The six wagons here stand for the last of them.

import type { ScenarioHistory } from '../engine/types';

export const WINCHESTER_HISTORY: ScenarioHistory = {
  times: [
    'May 25, 5 AM', 'May 25, 5:40 AM', 'May 25, 6:15 AM', 'May 25, 7 AM', 'May 25, 7:30 AM', 'May 25, 8 AM',
    'May 25, 8:30 AM', 'May 25, 9 AM', 'May 25, 9:30 AM', 'May 25, 10 AM',
  ],
  ending: { turn: 9, winner: 'confederate', detail: "Taylor's charge breaks the Union right, and Banks's army runs through the town for the Potomac. Most of the wagons are ahead of it." },
  units: {
    // ---- Confederate: Jackson's division ----
    c_5va: { track: [
      { turn: 1, x: 8, y: 11, note: 'Drives the pickets off the hill by the pike.' },
      { turn: 3, x: 9, y: 9, note: 'Under fire from the guns and the skirmishers.' },
      { turn: 8, x: 10, y: 6, note: 'Goes forward after Taylor, and cannot catch up with anybody.' },
    ] },
    c_27va: { track: [
      { turn: 1, x: 10, y: 11, note: 'Beside the pike.' },
      { turn: 3, x: 10, y: 9, note: 'Told to clamp any guns that come near.' },
      { turn: 8, x: 11, y: 6, note: 'Up the pike to the town.' },
    ] },
    c_campbell: { track: [
      { turn: 2, x: 11, y: 11, note: 'Moves up to support Winder. Colonel Campbell is wounded.' },
      { turn: 8, x: 11, y: 8, note: 'Follows.' },
    ] },
    c_fulkerson: { track: [
      { turn: 2, x: 7, y: 11, note: 'Moves up on the left of Winder.' },
      { turn: 5, x: 5, y: 9, note: 'Two regiments go with Taylor.' },
      { turn: 8, x: 7, y: 7, note: 'Over the hill.' },
    ] },
    c_elzey: { track: [
      { turn: 1, x: 9, y: 13, note: 'The reserve, on the pike.' },
      { turn: 8, x: 9, y: 10, note: 'Comes up when it is over.' },
    ] },
    // ---- Confederate: Taylor ----
    c_8la: { track: [
      { turn: 1, x: 5, y: 12, note: 'Marching up from Kernstown.' },
      { turn: 4, x: 3, y: 11, note: 'Along the creek, under fire. "What the hell are you dodging for?"' },
      { turn: 5, x: 4, y: 8, note: 'Up the hill in line, without a shot.' },
      { turn: 7, x: 5, y: 6, note: 'Over the crest. Colonel Nicholls loses an arm.' },
      { turn: 9, x: 9, y: 4, note: 'Into the town.' },
    ] },
    c_6la: { track: [
      { turn: 1, x: 6, y: 13, note: 'Marching up from Kernstown.' },
      { turn: 4, x: 4, y: 11, note: 'Along the creek.' },
      { turn: 5, x: 5, y: 8, note: 'Up the hill with the rest.' },
      { turn: 7, x: 6, y: 7, note: 'Over the stone wall.' },
      { turn: 9, x: 9, y: 5, note: 'After the enemy, into the town.' },
    ] },
    c_tigers: { track: [
      { turn: 1, x: 4, y: 13, note: 'Behind the others, not entirely rested.' },
      { turn: 4, x: 2, y: 11, note: 'Along the creek.' },
      { turn: 5, x: 3, y: 8, note: 'Up the hill, on the left.' },
      { turn: 7, x: 4, y: 6, note: 'Around the end of the Union line.' },
      { turn: 9, x: 8, y: 3, note: 'Into the town, where there are shops.' },
    ] },
    c_scott: { uncertain: true, track: [
      { turn: 4, x: 3, y: 12, note: 'Behind Taylor.' },
      { turn: 6, x: 3, y: 9, note: 'In support.' },
    ] },
    // ---- Confederate: Ewell ----
    c_21nc: { track: [
      { turn: 1, x: 18, y: 9, note: 'Takes the tollhouse in the fog.' },
      { turn: 2, x: 17, y: 8, note: 'Runs up the road in a column, into three regiments behind stone walls. Colonel Kirkland is wounded.' },
      { turn: 3, x: 18, y: 10, note: 'Back behind a wall of its own.' },
      { turn: 9, x: 17, y: 6, note: 'Up the road at last.' },
    ] },
    c_21ga: { track: [
      { turn: 1, x: 17, y: 11, note: 'Behind the North Carolinians.' },
      { turn: 3, x: 16, y: 9, note: 'Works round the walls.' },
      { turn: 9, x: 15, y: 6, note: 'Follows Donnelly toward the town.' },
    ] },
    c_15al: { track: [
      { turn: 2, x: 19, y: 11, note: 'Waits for the fog.' },
      { turn: 6, x: 20, y: 8, note: 'Round to the right, toward the Millwood road.' },
      { turn: 9, x: 18, y: 6, note: 'Into nobody.' },
    ] },
    c_1md: { track: [
      { turn: 1, x: 14, y: 11, note: 'Creeps up in the fog, and sees too much of what is coming.' },
      { turn: 7, x: 13, y: 9, note: 'Between the two attacks.' },
      { turn: 9, x: 12, y: 6, note: 'Into the town.' },
    ] },
    c_steuart: { track: [
      { turn: 7, x: 20, y: 7, note: 'Waits for an order from the right general.' },
    ] },
    // ---- Confederate: guns ----
    c_poague: { track: [
      { turn: 1, x: 8, y: 11, note: 'On the hill by the pike, much cut up.' },
      { turn: 9, x: 9, y: 9, note: 'Limbers up.' },
    ] },
    c_carpenter: { track: [
      { turn: 1, x: 10, y: 11, note: 'Beside the Rockbridge guns. Cutshaw is wounded.' },
    ] },
    c_courtney: { track: [
      { turn: 1, x: 17, y: 11, note: 'Fires into the fog, and wakes the 5th Connecticut.' },
    ] },
    // ---- Union: Gordon ----
    u_2ma: { track: [
      { turn: 1, x: 6, y: 6, note: 'On the right, behind the walls.' },
      { turn: 7, x: 8, y: 4, note: 'Goes back last, in order.' },
      { turn: 9, x: 7, y: 1, note: 'Through the town, under fire from the windows.' },
    ] },
    u_3wi: { track: [
      { turn: 1, x: 8, y: 6, note: 'Skirmishers behind the walls pick off the gunners.' },
      { turn: 7, x: 9, y: 4, note: 'Falls back beside the 2nd Massachusetts.' },
      { turn: 9, x: 8, y: 1, note: 'Through the town.' },
    ] },
    u_27in: { track: [
      { turn: 1, x: 7, y: 5, note: 'In reserve.' },
      { turn: 5, x: 5, y: 6, note: 'Sent to the right to meet Taylor.' },
      { turn: 7, x: 8, y: 2, note: 'Breaks.' },
      { turn: 9, x: 5, y: 1, note: 'On the way to the Potomac.' },
    ] },
    u_29pa: { track: [
      { turn: 1, x: 9, y: 5, note: 'In reserve.' },
      { turn: 5, x: 4, y: 6, note: 'Sent to the right to meet Taylor.' },
      { turn: 7, x: 7, y: 2, note: 'Goes too. Colonel Murphy is captured in the town.' },
      { turn: 9, x: 4, y: 1, note: 'On the way to the Potomac.' },
    ] },
    // ---- Union: Donnelly ----
    u_5ct: { track: [
      { turn: 1, x: 15, y: 7, note: 'Out of sight in the wheat.' },
      { turn: 7, x: 14, y: 4, note: 'Back toward the town.' },
      { turn: 9, x: 10, y: 1, note: "A race with Winder's men through the streets." },
    ] },
    u_28ny: { track: [
      { turn: 1, x: 14, y: 7, note: 'Behind a stone wall.' },
      { turn: 7, x: 13, y: 3, note: 'Back toward the town.' },
      { turn: 9, x: 11, y: 1, note: 'Through the streets.' },
    ] },
    u_46pa: { track: [
      { turn: 1, x: 16, y: 8, note: 'Beside the road, with the first volley at the North Carolinians.' },
      { turn: 7, x: 12, y: 2, note: 'The first to go back, and in good order.' },
      { turn: 9, x: 9, y: 1, note: 'Away.' },
    ] },
    u_10me: { track: [
      { turn: 1, x: 11, y: 5, note: 'Its pickets have lost the tollhouse. In the town.' },
      { turn: 7, x: 11, y: 3, note: 'Holds the streets.' },
      { turn: 9, x: 8, y: 2, note: 'Leaves with the rest.' },
    ] },
    u_8ny: { track: [
      { turn: 1, x: 12, y: 4, note: 'In the town, without horses.' },
      { turn: 8, x: 9, y: 2, note: 'A lady fires at Colonel Babbitt four times, and misses.' },
    ] },
    // ---- Union: horsemen and guns ----
    u_1vt: { track: [
      { turn: 1, x: 3, y: 4, note: 'The far right.' },
      { turn: 5, x: 3, y: 6, note: 'Charges the end of the Louisiana line, and is driven off by one volley.' },
      { turn: 7, x: 3, y: 2, note: 'Covers the pike.' },
    ] },
    u_5ny: { uncertain: true, track: [
      { turn: 1, x: 8, y: 3, note: 'Between the hills.' },
      { turn: 7, x: 5, y: 2, note: 'Covers the pike.' },
    ] },
    u_peabody: { track: [
      { turn: 1, x: 8, y: 5, note: "Two hours of firing with Jackson's batteries." },
      { turn: 7, x: 9, y: 3, note: 'Limbers up.' },
      { turn: 9, x: 6, y: 1, note: 'Away.' },
    ] },
    u_crosby: { track: [
      { turn: 1, x: 13, y: 5, note: "On Camp Hill, firing at Ewell's guns." },
      { turn: 7, x: 13, y: 2, note: 'Through the town.' },
    ] },
    // ---- Union: the wagons ----
    u_wagons1: { track: [
      { turn: 4, x: 12, y: 1, note: 'The sick go first.' },
      { turn: 6, x: 6, y: 1, note: 'On the Martinsburg Pike.' },
      { turn: 9, x: 0, y: 1, note: 'Away.' },
    ] },
    u_wagons2: { track: [
      { turn: 4, x: 13, y: 1, note: 'Through the town.' },
      { turn: 6, x: 7, y: 1, note: 'On the Martinsburg Pike.' },
      { turn: 9, x: 0, y: 1, note: 'Away.' },
    ] },
    u_wagons3: { track: [
      { turn: 5, x: 13, y: 1, note: 'Through the town.' },
      { turn: 7, x: 8, y: 1, note: 'On the Martinsburg Pike.' },
      { turn: 9, x: 0, y: 1, note: 'Away.' },
    ] },
    u_wagons4: { track: [
      { turn: 5, x: 14, y: 1, note: 'Through the town.' },
      { turn: 7, x: 8, y: 1, note: 'On the Martinsburg Pike.' },
      { turn: 9, x: 3, y: 1, note: 'Nearly away.' },
    ] },
    u_wagons5: { track: [
      { turn: 7, x: 13, y: 1, note: 'Stuck in the street.' },
      { turn: 8, x: 10, y: 1, note: 'Still in the town when the line breaks.' },
    ] },
    u_wagons6: { track: [
      { turn: 7, x: 15, y: 1, note: 'Behind everybody else.' },
      { turn: 8, x: 13, y: 1, note: 'One of the 55 that were lost.' },
    ] },
  },
};
