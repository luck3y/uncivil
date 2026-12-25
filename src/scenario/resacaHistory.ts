// Where each unit really went at Resaca on May 15, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a simplified map.
//
// Main sources: Wikipedia's "Battle of Resaca" and "Benjamin Harrison". Those marked `uncertain` are partly a guess.

import type { ScenarioHistory } from '../engine/types';

export const RESACA_HISTORY: ScenarioHistory = {
  times: ['1 PM', '1:30 PM', '2 PM', '2:30 PM', '3 PM', '4 PM', '4:30 PM', '5 PM', '5:30 PM', '6 PM', '7 PM', '8 PM'],
  units: {
    u_bridges: { uncertain: true, track: [
      { turn: 1, x: 6, y: 4, note: 'Shells Hindman\'s trenches from the west.' },
    ] },
    u_simonson: { uncertain: true, track: [
      { turn: 1, x: 17, y: 2, note: 'Stops Stewart\'s attack with canister. The gunner who is said to have killed General Polk is in this battery.' },
    ] },
    c_deas: { uncertain: true, track: [
      { turn: 1, x: 5, y: 10, note: 'In the trenches facing Wood.' },
    ] },
    c_manigault: { uncertain: true, track: [
      { turn: 1, x: 6, y: 10, note: 'In the trenches facing west.' },
    ] },
    c_tucker: { uncertain: true, track: [
      { turn: 1, x: 7, y: 10, note: 'In the trenches. Tucker was badly wounded here.' },
    ] },
    c_walthall: { uncertain: true, track: [
      { turn: 1, x: 8, y: 10, note: 'Holds the bend in the line, under fire from two sides.' },
    ] },
    c_corput: { uncertain: true, track: [
      { turn: 1, x: 12, y: 9, note: 'Four guns in a pit in front of the line. Nobody can hold them, and nobody can fetch them.' },
    ] },
    c_awreynolds: { uncertain: true, track: [
      { turn: 1, x: 12, y: 10, note: 'Behind the battery.' },
    ] },
    c_cumming: { uncertain: true, track: [
      { turn: 1, x: 10, y: 10, note: 'Behind the battery.' },
    ] },
    c_pettus: { uncertain: true, track: [
      { turn: 1, x: 12, y: 11, note: 'In Stevenson\'s second line.' },
    ] },
    c_eldridge: { uncertain: true, track: [
      { turn: 1, x: 16, y: 11, note: 'Behind Stewart\'s division.' },
    ] },
    c_lepolk: { uncertain: true, track: [
      { turn: 1, x: 4, y: 11, note: 'On the left of the bend, toward Camp Creek.' },
    ] },
    c_lowrey: { uncertain: true, track: [
      { turn: 1, x: 4, y: 12, note: 'On Cleburne\'s left.' },
    ] },
    c_featherston: { uncertain: true, track: [
      { turn: 1, x: 15, y: 13, note: 'In reserve near the railroad.' },
    ] },
    c_engineers: { uncertain: true, track: [
      { turn: 1, x: 11, y: 12, note: 'Lays a spare bridge over the Oostanaula, out of reach of the Union guns.' },
      { turn: 11, x: 12, y: 13, note: 'The whole army crosses in the dark, and he takes up the bridge behind it.' },
    ] },
    u_pontoniers: { uncertain: true, track: [
      { turn: 1, x: 8, y: 5, note: 'With canvas boats on wagons, for the rivers between here and Atlanta. There are five.' },
    ] },
    u_willich: { track: [
      { turn: 1, x: 5, y: 8, note: 'Forward at one o\'clock, into rifles and cannon, and back again. Willich is badly wounded.' },
      { turn: 3, x: 5, y: 6, note: 'Under cover, exchanging shots.' },
    ] },
    u_hazen: { track: [
      { turn: 1, x: 6, y: 8, note: 'Loses about 120 men in thirty seconds, by one account.' },
      { turn: 2, x: 6, y: 6, note: 'Under cover, exchanging shots.' },
    ], uncertain: true },
    u_harker: { track: [
      { turn: 1, x: 7, y: 8, note: 'Forward, and stopped.' },
      { turn: 3, x: 7, y: 6, note: 'Under cover, exchanging shots.' },
    ], uncertain: true },
    u_ward: { track: [
      { turn: 1, x: 11, y: 6, note: 'Forms in a ravine across from the battery, one regiment behind the other. The 70th Indiana is in front.' },
      { turn: 2, x: 11, y: 8, note: 'Over the parapet and in among the guns, hand to hand.' },
      { turn: 4, x: 11, y: 7, note: 'Driven out by fire from the main line, eighty yards behind. Holds the slope below the guns until dark.' },
    ] },
    u_coburn: { track: [
      { turn: 1, x: 10, y: 6, note: 'Mixed up with other brigades in the woods.' },
      { turn: 3, x: 10, y: 8, note: 'Takes the guns again, and is driven out again.' },
      { turn: 5, x: 10, y: 7, note: 'Holds the slope below the guns.' },
    ] },
    u_jwood: { track: [
      { turn: 1, x: 9, y: 6, note: 'Through thick brush and ravines.' },
      { turn: 3, x: 9, y: 8, note: 'Stopped in front of the works.' },
    ], uncertain: true },
    u_candy: { track: [
      { turn: 2, x: 12, y: 7, note: 'Comes out of the woods in pieces.' },
      { turn: 4, x: 12, y: 8, note: 'Close to the guns, which neither side can touch now.' },
    ], uncertain: true },
    u_buschbeck: { track: [
      { turn: 2, x: 12, y: 5, note: 'Behind the leading brigades.' },
      { turn: 4, x: 11, y: 7, note: 'Among the men below the battery. After dark they dig through the wall and pull the guns out with ropes.' },
    ], uncertain: true },
    u_ireland: { track: [
      { turn: 2, x: 11, y: 5, note: 'Comes out of the woods in pieces.' },
      { turn: 4, x: 10, y: 7, note: 'Pinned down.' },
    ], uncertain: true },
    u_robinson: { track: [{ turn: 1, x: 17, y: 3, note: 'Holds the left, by the railroad, and breaks four attacks in a row.' }] },
    u_ruger: { track: [{ turn: 1, x: 15, y: 4, note: 'Holds the left.' }] },
    u_knipe: { track: [{ turn: 1, x: 16, y: 4, note: 'Holds the left.' }] },
    u_mcquiston: { track: [{ turn: 4, x: 18, y: 2, note: 'Told to support Williams. The men lie down, and will not go forward.' }] },
    u_swaine: { track: [{ turn: 4, x: 18, y: 3, note: 'Told to support Williams. The men lie down, and will not go forward.' }] },
    c_brown: { track: [{ turn: 1, x: 11, y: 9, note: 'With the battery, eighty yards in front of the main line.' }, { turn: 3, x: 10, y: 10, note: 'Back to the main line, which it holds.' }] },
    c_clayton: { track: [
      { turn: 1, x: 15, y: 10, note: 'In the trenches.' },
      { turn: 6, x: 15, y: 6, note: "Goes forward at four o'clock. The order to stop comes too late." },
      { turn: 8, x: 15, y: 10, note: 'Thrown back with heavy losses.' },
    ] },
    c_stovall: { track: [
      { turn: 1, x: 16, y: 10, note: 'In the trenches.' },
      { turn: 6, x: 16, y: 6, note: 'Comes out of the woods by itself, and is shot to pieces.' },
      { turn: 8, x: 16, y: 10, note: 'Back to the trenches.' },
    ] },
    c_baker: { track: [
      { turn: 1, x: 17, y: 11, note: 'In the trenches.' },
      { turn: 7, x: 17, y: 6, note: 'Goes forward after the others have failed.' },
      { turn: 9, x: 17, y: 11, note: 'Back to the trenches.' },
    ] },
    c_gibson: { track: [
      { turn: 1, x: 18, y: 11, note: 'In the trenches.' },
      { turn: 7, x: 18, y: 6, note: 'Goes forward after the others have failed.' },
      { turn: 9, x: 18, y: 11, note: 'Back to the trenches.' },
    ] },
    c_maney: { track: [{ turn: 5, x: 14, y: 12, note: 'In reserve behind the right.' }], uncertain: true },
  },
};
