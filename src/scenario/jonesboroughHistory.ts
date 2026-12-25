// Where each unit really went at Jonesborough on the second day, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a simplified map.
//
// Main sources: Stephen Davis, "Final Attack at Jonesboro" (American Battlefield Trust), and Wikipedia's "Battle of Jonesborough". Those
// marked `uncertain` are partly a guess.

import type { ScenarioHistory } from '../engine/types';

export const JONESBOROUGH_HISTORY: ScenarioHistory = {
  times: ['4 PM', '4:15 PM', '4:30 PM', '4:45 PM', '5 PM', '5:20 PM', '5:40 PM', '6 PM', '6:20 PM', '6:40 PM'],
  units: {
    u_prescott: { uncertain: true, track: [
      { turn: 1, x: 11, y: 2, note: 'Fires into the angle from the north.' },
    ] },
    u_barnett: { uncertain: true, track: [
      { turn: 1, x: 6, y: 7, note: 'Fires into the angle from the west.' },
    ] },
    u_degress: { uncertain: true, track: [
      { turn: 1, x: 6, y: 11, note: 'With Hazen, on the ridge that Lee attacked yesterday.' },
    ] },
    c_lowrey: { uncertain: true, track: [
      { turn: 1, x: 11, y: 10, note: 'On Granbury\'s left.' },
    ] },
    c_mercer: { uncertain: true, track: [
      { turn: 1, x: 11, y: 11, note: 'On the left of Cleburne\'s division.' },
    ] },
    c_gist: { uncertain: true, track: [
      { turn: 1, x: 16, y: 7, note: 'Across the railroad, cutting down small trees to hide behind.' },
    ] },
    c_tbsmith: { uncertain: true, track: [
      { turn: 1, x: 11, y: 12, note: 'In the trenches facing west.' },
    ] },
    c_hrjackson: { uncertain: true, track: [
      { turn: 1, x: 11, y: 13, note: 'In the trenches facing west.' },
    ] },
    c_finley: { uncertain: true, track: [
      { turn: 1, x: 11, y: 14, note: 'At the southern end of the line. Finley was wounded yesterday.' },
    ] },
    c_hoxton: { uncertain: true, track: [
      { turn: 1, x: 12, y: 12, note: 'Behind the line that faces west.' },
    ] },
    u_edie: { track: [
      { turn: 1, x: 11, y: 4, note: 'Forward through thick brush, which breaks up the lines.' },
      { turn: 3, x: 11, y: 7, note: 'The Regulars reach the works at the angle, and are thrown back.' },
      { turn: 4, x: 11, y: 5, note: 'Reforms, and lets the next brigade through.' },
    ] },
    u_moore: { track: [
      { turn: 1, x: 13, y: 4, note: 'On the left, toward the Kentuckians.' },
      { turn: 3, x: 13, y: 5, note: 'Pinned down in front of the stakes.' },
      { turn: 6, x: 13, y: 7, note: 'Over the works after the angle falls.' },
    ], uncertain: true },
    u_lum: { track: [
      { turn: 1, x: 8, y: 7, note: 'Through the swamp and over the ditch.' },
      { turn: 4, x: 10, y: 8, note: 'Takes the works from the west, with the battery behind them.' },
    ] },
    u_mitchell: { track: [
      { turn: 1, x: 7, y: 8, note: 'Through the swamp.' },
      { turn: 4, x: 10, y: 9, note: "Up the slope at Granbury's Texans." },
    ] },
    u_dilworth: { track: [
      { turn: 1, x: 7, y: 9, note: 'Through the swamp, on the right.' },
      { turn: 4, x: 10, y: 10, note: 'Up against the works.' },
    ] },
    u_este: { track: [
      { turn: 1, x: 10, y: 3, note: 'Behind the Regulars.' },
      { turn: 3, x: 11, y: 5, note: 'Straight through the Regulars, with bayonets and Baird.' },
      { turn: 5, x: 11, y: 8, note: 'Over the works. The 10th Kentucky of the Union meets the 9th Kentucky of the Confederacy.' },
    ] },
    u_walker: { track: [
      { turn: 3, x: 9, y: 4, note: 'In support.' },
    ], uncertain: true },
    u_gleason: { track: [
      { turn: 3, x: 8, y: 4, note: 'In support.' },
    ], uncertain: true },
    u_tjones: { track: [{ turn: 1, x: 6, y: 10, note: 'In the works, keeping the enemy busy.' }] },
    u_oliver: { track: [{ turn: 1, x: 6, y: 12, note: 'In the works, keeping the enemy busy.' }] },
    u_walcutt: { track: [{ turn: 1, x: 6, y: 13, note: 'In the works, keeping the enemy busy.' }] },
    u_kirby: { track: [
      { turn: 5, x: 17, y: 4, note: 'Down the railroad, late.' },
      { turn: 7, x: 18, y: 6, note: 'Tangled in a thicket until it is too dark to go on.' },
    ] },
    u_jtaylor: { track: [
      { turn: 5, x: 18, y: 4, note: 'Down the railroad, late.' },
      { turn: 7, x: 19, y: 6, note: 'Tangled in a thicket until it is too dark to go on.' },
    ], uncertain: true },
    u_grose: { track: [
      { turn: 5, x: 20, y: 4, note: 'Feels for the end of the Confederate line.' },
    ] },
    u_opdycke: { track: [{ turn: 6, x: 21, y: 6, note: 'Far out on the left, as the light goes.' }], uncertain: true },
    u_wagner: { track: [{ turn: 6, x: 21, y: 6, note: 'Far out on the left, as the light goes.' }], uncertain: true },
    c_govan: { track: [{ turn: 1, x: 11, y: 8, note: 'Holds the angle until the enemy is behind it. Govan and about 600 men are captured.' }], lostOn: 5 },
    c_angleguns: { track: [{ turn: 1, x: 12, y: 8, note: 'Eight guns, lost with the angle.' }], lostOn: 5 },
    c_granbury: { track: [
      { turn: 1, x: 11, y: 9, note: 'In the works.' },
      { turn: 5, x: 12, y: 9, note: 'Bends back its right, and holds.' },
    ] },
    c_lewis: { track: [
      { turn: 1, x: 13, y: 7, note: 'In the works. Part of the brigade is captured with the angle.' },
      { turn: 5, x: 14, y: 8, note: 'Falls back.' },
    ] },
    c_vaughan: { track: [
      { turn: 1, x: 13, y: 11, note: 'In reserve.' },
      { turn: 5, x: 12, y: 9, note: 'Cleburne leads it into the gap, and the line holds.' },
    ] },
    c_maney: { track: [{ turn: 2, x: 17, y: 8, note: 'Across the railroad to the right.' }] },
    c_carter: { track: [{ turn: 2, x: 18, y: 8, note: 'Across the railroad to the right.' }], uncertain: true },
    c_strahl: { track: [{ turn: 3, x: 19, y: 9, note: 'Across the railroad to the far right.' }], uncertain: true },
  },
  ending: { turn: 7, winner: 'union', detail: 'The angle has fallen, with General Govan in it. Hardee closes the gap, and gets away in the dark.' },
};
