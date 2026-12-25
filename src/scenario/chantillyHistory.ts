// Where each unit really went at Chantilly, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main source: Wikipedia's "Battle of Chantilly" and its map. The brigades are placed from that. In the storm hardly
// anybody knew where they were, and single regiments are often only roughly placed. Those are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const CHANTILLY_HISTORY: ScenarioHistory = {
  times: ['September 1, 4 PM', '4:20 PM', '4:40 PM', '5 PM', '5:20 PM', '5:40 PM', '6 PM', '6:20 PM', '6:40 PM', '7 PM', '9 PM'],
  units: {
    u_ambulance: { uncertain: true, track: [{ turn: 1, x: 10, y: 11, note: 'In the rain behind the fence.' }] },
    c_ambulance: { uncertain: true, track: [{ turn: 1, x: 10, y: 3, note: 'By the turnpike.' }] },
    u_79ny: { track: [
      { turn: 1, x: 10, y: 8, note: "Across the field, in the middle of Stevens's column." },
      { turn: 3, x: 10, y: 6, note: 'Over the fence and into the edge of the woods, behind the general and the flag.' },
      { turn: 4, x: 10, y: 9, note: 'Back into the corn in the rain.' },
      { turn: 6, x: 11, y: 12, note: 'Behind the railroad, out of cartridges.' },
    ] },
    u_28ma: { uncertain: true, track: [
      { turn: 1, x: 9, y: 8, note: 'On the left of the column.' },
      { turn: 3, x: 9, y: 7, note: 'To the fence.' },
      { turn: 5, x: 10, y: 10, note: 'Back.' },
      { turn: 8, x: 10, y: 12, note: 'Behind the railroad.' },
    ] },
    u_50pa: { uncertain: true, track: [
      { turn: 1, x: 12, y: 8, note: 'On the right.' },
      { turn: 3, x: 12, y: 7, note: 'To the fence.' },
      { turn: 5, x: 12, y: 10, note: 'Back.' },
      { turn: 8, x: 12, y: 12, note: 'Behind the railroad.' },
    ] },
    u_8mi: { uncertain: true, track: [
      { turn: 1, x: 11, y: 8, note: 'Second in the column.' },
      { turn: 3, x: 11, y: 7, note: 'To the fence.' },
      { turn: 5, x: 11, y: 10, note: 'Back.' },
      { turn: 8, x: 11, y: 13, note: 'Behind the railroad.' },
    ] },
    u_100pa: { uncertain: true, track: [
      { turn: 1, x: 8, y: 8, note: 'Behind the Highlanders.' },
      { turn: 3, x: 8, y: 7, note: 'To the fence.' },
      { turn: 5, x: 9, y: 11, note: 'Back.' },
      { turn: 8, x: 9, y: 12, note: 'Behind the railroad.' },
    ] },
    u_46ny: { uncertain: true, track: [
      { turn: 1, x: 12, y: 10, note: 'With the guns.' },
      { turn: 8, x: 13, y: 12, note: 'Behind the railroad.' },
    ] },
    u_benjamin: { track: [
      { turn: 1, x: 12, y: 10, note: 'Opens on the woods from the high ground by the Reid farm.' },
      { turn: 9, x: 13, y: 12, note: 'Back, after dark.' },
    ] },
    u_21ma: { track: [
      { turn: 2, x: 14, y: 12, note: 'Up the Ox Road.' },
      { turn: 3, x: 14, y: 9, note: 'Into the woods on the right, and lost in them.' },
      { turn: 5, x: 14, y: 7, note: 'Walks into a Confederate line in the rain, and loses more than a hundred men in a minute.' },
      { turn: 7, x: 14, y: 11, note: 'Back.' },
    ] },
    u_51ny: { uncertain: true, track: [
      { turn: 2, x: 13, y: 12, note: 'Up the Ox Road, in reserve.' },
      { turn: 5, x: 13, y: 11, note: 'In reserve.' },
    ] },
    u_51pa: { uncertain: true, track: [
      { turn: 2, x: 14, y: 12, note: 'Up the Ox Road.' },
      { turn: 4, x: 15, y: 11, note: 'On the far right.' },
    ] },
    u_1ny: { track: [
      { turn: 4, x: 11, y: 12, note: 'Up with Birney.' },
      { turn: 5, x: 9, y: 9, note: "Across the corn at A. P. Hill's men." },
      { turn: 9, x: 9, y: 11, note: 'Holds the edge of the field until the army has gone by.' },
    ] },
    u_38ny: { track: [
      { turn: 4, x: 10, y: 12, note: 'Up with Birney.' },
      { turn: 5, x: 8, y: 9, note: "Across the corn at A. P. Hill's men." },
      { turn: 9, x: 8, y: 11, note: 'Holds the edge of the field.' },
    ] },
    u_40ny: { track: [
      { turn: 4, x: 9, y: 12, note: 'Up with Birney.' },
      { turn: 5, x: 7, y: 10, note: 'On the left, by the farm.' },
      { turn: 9, x: 7, y: 11, note: 'Holds the edge of the field.' },
    ] },
    u_4me: { track: [
      { turn: 4, x: 12, y: 12, note: 'Up with Birney.' },
      { turn: 5, x: 10, y: 9, note: 'In the corn.' },
      { turn: 9, x: 10, y: 11, note: 'Holds the edge of the field.' },
    ] },
    u_randolph: { uncertain: true, track: [
      { turn: 4, x: 13, y: 12, note: 'Up the Ox Road.' },
      { turn: 5, x: 10, y: 11, note: 'Beside the farm road, as long as anything can be seen.' },
    ] },
    u_robinson: { track: [
      { turn: 7, x: 10, y: 12, note: 'Up too late to fight.' },
      { turn: 8, x: 9, y: 10, note: "Takes over Birney's line in the dark." },
    ] },
    u_poe: { track: [
      { turn: 7, x: 12, y: 12, note: 'Up too late to fight.' },
      { turn: 8, x: 11, y: 10, note: 'Beside Robinson, on the right.' },
    ] },
    c_hays: { track: [
      { turn: 1, x: 10, y: 6, note: 'At the fence. Breaks when Stevens gets there.' },
      { turn: 3, x: 9, y: 4, note: 'Back through the woods.' },
      { turn: 5, x: 10, y: 5, note: 'Rallied.' },
    ] },
    c_trimble: { track: [
      { turn: 1, x: 12, y: 6, note: 'At the fence. Captain Brown is killed.' },
      { turn: 5, x: 12, y: 5, note: 'Holding.' },
    ] },
    c_lawton: { track: [
      { turn: 1, x: 13, y: 5, note: 'In the woods, on the left.' },
      { turn: 3, x: 13, y: 6, note: 'Holding.' },
    ] },
    c_early: { track: [
      { turn: 1, x: 11, y: 5, note: 'In reserve.' },
      { turn: 3, x: 10, y: 5, note: 'Into the gap that the Louisianans left.' },
      { turn: 4, x: 10, y: 7, note: 'To the fence.' },
    ] },
    c_branch: { track: [
      { turn: 1, x: 6, y: 7, note: 'Out into the field from the right.' },
      { turn: 4, x: 8, y: 8, note: 'In the corn, with wet cartridges.' },
      { turn: 8, x: 7, y: 7, note: 'Still there.' },
    ] },
    c_field: { track: [
      { turn: 1, x: 7, y: 7, note: 'Out into the field from the right.' },
      { turn: 4, x: 9, y: 7, note: 'In the corn.' },
      { turn: 8, x: 8, y: 6, note: 'Back to the woods.' },
    ] },
    c_gregg: { track: [
      { turn: 2, x: 4, y: 2, note: 'Along the turnpike.' },
      { turn: 3, x: 7, y: 5, note: 'Behind Branch.' },
      { turn: 5, x: 8, y: 7, note: 'Forward.' },
    ] },
    c_thomas: { track: [
      { turn: 2, x: 5, y: 2, note: 'Along the turnpike.' },
      { turn: 3, x: 9, y: 5, note: 'In the middle.' },
      { turn: 5, x: 9, y: 6, note: 'To the fence. General Kearny rides into this part of the line.' },
    ] },
    c_pender: { track: [
      { turn: 3, x: 4, y: 2, note: 'Along the turnpike.' },
      { turn: 5, x: 7, y: 6, note: 'In support.' },
      { turn: 7, x: 7, y: 8, note: 'Forward.' },
    ] },
    c_archer: { track: [
      { turn: 3, x: 5, y: 2, note: 'Along the turnpike.' },
      { turn: 5, x: 6, y: 6, note: 'In reserve.' },
    ] },
    c_pelham: { uncertain: true, track: [
      { turn: 3, x: 6, y: 2, note: 'Along the turnpike.' },
      { turn: 5, x: 12, y: 2, note: 'No use can be found for guns in these woods.' },
    ] },
    c_starke: { track: [
      { turn: 5, x: 4, y: 2, note: 'Along the turnpike.' },
      { turn: 7, x: 13, y: 3, note: 'Across the turnpike, on the left. Hardly in the fight.' },
    ] },
    c_grigsby: { track: [
      { turn: 5, x: 5, y: 2, note: 'Along the turnpike.' },
      { turn: 7, x: 15, y: 4, note: 'On the far left.' },
    ] },
    c_gtanderson: { track: [
      { turn: 8, x: 4, y: 2, note: 'With Longstreet, after dark.' },
      { turn: 10, x: 8, y: 5, note: "In Jackson's place." },
    ] },
  },
  ending: { turn: 11, winner: 'union', detail: 'Jackson has the field and Pope has the road. By morning the Union army is out of reach.' },
};
