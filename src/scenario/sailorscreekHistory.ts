// Where each unit really went at Sailor's Creek, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main source: Wikipedia's "Battle of Sailor's Creek" and its order of battle. Where each brigade stood in the lines is partly a guess;
// those that are little more than that are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const SAILORS_CREEK_HISTORY: ScenarioHistory = {
  times: ['April 6, noon', '1 PM', '2 PM', '3 PM', '4 PM', '4:30 PM', '5 PM', '5:30 PM', '6 PM', '6:30 PM', '7 PM', '7:30 PM'],
  units: {
    c_huger: { track: [
      { turn: 1, x: 9, y: 9, note: 'Rolling ahead of the infantry.' },
      { turn: 3, x: 7, y: 9, note: "In the gap in the column. Custer's men take ten of the guns." },
    ] },
    c_wallace: { track: [
      { turn: 1, x: 12, y: 9, note: 'Drives off a brigade of cavalry, and marches on.' },
      { turn: 3, x: 8, y: 9, note: 'Over the creek.' },
      { turn: 5, x: 7, y: 10, note: "Stopped. There is cavalry across the road at Marshall's Crossroads." },
      { turn: 10, x: 6, y: 9, note: 'Broken, with the rest of the line.' },
    ] },
    c_wise: { track: [
      { turn: 1, x: 10, y: 9, note: 'Over the creek.' },
      { turn: 3, x: 6, y: 9, note: 'On toward the crossroads.' },
      { turn: 5, x: 5, y: 10, note: 'In line, west of the road.' },
      { turn: 10, x: 3, y: 8, note: 'Off through the woods. Most of the brigade gets away.' },
    ] },
    c_ransom: { track: [
      { turn: 1, x: 12, y: 8, note: 'On the road.' },
      { turn: 3, x: 9, y: 9, note: 'Over the creek.' },
      { turn: 5, x: 6, y: 10, note: 'In line across the road.' },
      { turn: 10, x: 4, y: 8, note: 'Off through the woods.' },
    ] },
    c_moody: { track: [
      { turn: 1, x: 14, y: 8, note: 'On the road.' },
      { turn: 4, x: 9, y: 9, note: 'Over the creek.' },
      { turn: 5, x: 5, y: 9, note: 'In the second line.' },
      { turn: 10, x: 4, y: 6, note: 'Off through the woods.' },
    ] },
    c_corse: { track: [
      { turn: 1, x: 14, y: 8, note: 'On the road.' },
      { turn: 4, x: 9, y: 9, note: 'Over the creek.' },
      { turn: 6, x: 7, y: 11, note: 'Behind a breastwork of fence rails. General Corse is captured here.' },
    ] },
    c_hunton: { track: [
      { turn: 1, x: 15, y: 8, note: 'On the road.' },
      { turn: 4, x: 9, y: 9, note: 'Over the creek.' },
      { turn: 6, x: 8, y: 11, note: 'On the left of Corse. General Hunton is captured here.' },
    ] },
    c_steuart: { track: [
      { turn: 1, x: 15, y: 7, note: 'On the road.' },
      { turn: 4, x: 9, y: 9, note: 'Over the creek.' },
      { turn: 6, x: 8, y: 10, note: 'Behind Hunton.' },
    ] },
    c_simms: { track: [
      { turn: 1, x: 16, y: 6, note: "Past Holt's Corner, behind Anderson." },
      { turn: 4, x: 11, y: 9, note: 'Down to the creek.' },
      { turn: 5, x: 8, y: 10, note: "On the right of Ewell's line, facing back the way it came." },
    ] },
    c_fitzgerald: { track: [
      { turn: 1, x: 17, y: 5, note: 'Behind Anderson.' },
      { turn: 4, x: 13, y: 8, note: 'Left behind at the Hillsman house as the rear guard.' },
      { turn: 6, x: 9, y: 9, note: 'Back across the creek, into the line.' },
    ] },
    c_dubose: { track: [
      { turn: 1, x: 17, y: 5, note: 'Behind Anderson.' },
      { turn: 4, x: 12, y: 9, note: 'Down to the creek.' },
      { turn: 5, x: 9, y: 10, note: 'In the line on the ridge.' },
    ] },
    c_tucker: { track: [
      { turn: 2, x: 18, y: 5, note: 'Marching behind the infantry.' },
      { turn: 4, x: 13, y: 8, note: 'Down to the creek.' },
      { turn: 6, x: 9, y: 8, note: 'In the middle of the line. The last to surrender.' },
    ] },
    c_crutchfield: { track: [
      { turn: 2, x: 18, y: 5, note: 'Artillerymen without guns.' },
      { turn: 4, x: 14, y: 8, note: 'Down to the creek.' },
      { turn: 6, x: 9, y: 7, note: 'On the left. Charges down to the creek at 6 PM. Colonel Crutchfield is killed.' },
    ] },
    c_barton: { track: [
      { turn: 2, x: 16, y: 5, note: 'Behind the others.' },
      { turn: 3, x: 13, y: 8, note: 'Down to the creek.' },
      { turn: 4, x: 10, y: 7, note: 'On the far left, down by the creek.' },
    ] },
    c_grimes: { track: [
      { turn: 3, x: 18, y: 5, note: 'Behind the wagons.' },
      { turn: 5, x: 16, y: 3, note: "Turns north at Holt's Corner, after the wagons." },
      { turn: 7, x: 11, y: 2, note: 'By the bridges, which have broken down under the wagons.' },
      { turn: 9, x: 7, y: 2, note: 'Between the two creeks.' },
      { turn: 11, x: 4, y: 2, note: 'Up the far hill in the dark.' },
    ] },
    c_walker: { track: [
      { turn: 3, x: 19, y: 4, note: 'The rear guard.' },
      { turn: 5, x: 16, y: 4, note: 'After the wagons.' },
      { turn: 7, x: 12, y: 2, note: 'By the bridges.' },
      { turn: 9, x: 9, y: 2, note: 'Holds the hill until the wagons are lost.' },
      { turn: 11, x: 5, y: 2, note: 'Over the creek in the dark.' },
    ] },
    c_evans: { track: [
      { turn: 4, x: 18, y: 4, note: 'After the wagons.' },
      { turn: 6, x: 14, y: 2, note: "By Lockett's farm." },
      { turn: 9, x: 8, y: 2, note: 'Over the first bridge.' },
      { turn: 11, x: 4, y: 3, note: 'Up the far hill in the dark.' },
    ] },
    c_beale: { uncertain: true, track: [
      { turn: 4, x: 18, y: 3, note: 'Covers the infantry.' },
      { turn: 6, x: 13, y: 1, note: 'On the flank.' },
      { turn: 9, x: 8, y: 0, note: 'Over the creek.' },
      { turn: 11, x: 3, y: 1, note: 'Away to the west.' },
    ] },
    u_smithc: { uncertain: true, track: [
      { turn: 1, x: 14, y: 10, note: 'Against the wagons.' },
      { turn: 3, x: 12, y: 12, note: "Back, and on down Pride's Church Road." },
      { turn: 6, x: 9, y: 12, note: 'Dismounted, across the road from Pickett.' },
      { turn: 9, x: 8, y: 12, note: 'Forward.' },
    ] },
    u_gregg: { uncertain: true, track: [
      { turn: 1, x: 15, y: 10, note: "Hits the column at Holt's Corner." },
      { turn: 3, x: 13, y: 12, note: 'Back.' },
      { turn: 6, x: 9, y: 13, note: 'Dismounted.' },
      { turn: 9, x: 9, y: 11, note: 'Forward.' },
    ] },
    u_davies: { track: [
      { turn: 1, x: 16, y: 10, note: 'Burns some wagons, and is thrown back.' },
      { turn: 3, x: 14, y: 12, note: 'On to the west.' },
      { turn: 6, x: 8, y: 13, note: 'Waiting for the word.' },
      { turn: 8, x: 8, y: 12, note: 'The charge that General Crook praised.' },
      { turn: 9, x: 7, y: 11, note: 'Over the breastworks.' },
    ] },
    u_pennington: { track: [
      { turn: 2, x: 8, y: 12, note: 'Through the gap in the column.' },
      { turn: 4, x: 7, y: 12, note: 'Across the road.' },
      { turn: 9, x: 7, y: 11, note: 'Forward.' },
    ] },
    u_wells: { track: [
      { turn: 2, x: 6, y: 13, note: 'Into the gap.' },
      { turn: 3, x: 6, y: 12, note: "Holds Marshall's Crossroads." },
      { turn: 9, x: 6, y: 11, note: 'Forward.' },
    ] },
    u_capehart: { track: [
      { turn: 2, x: 6, y: 13, note: 'Into the gap.' },
      { turn: 4, x: 5, y: 12, note: 'On the left.' },
      { turn: 8, x: 5, y: 11, note: 'Over the breastworks. Tom Custer takes his second flag.' },
      { turn: 9, x: 6, y: 10, note: "Through Anderson's line." },
    ] },
    u_stagg: { uncertain: true, track: [
      { turn: 3, x: 10, y: 12, note: 'Up behind Custer.' },
      { turn: 6, x: 10, y: 13, note: 'On the right of the cavalry.' },
      { turn: 9, x: 9, y: 12, note: 'Forward.' },
    ] },
    u_fitzhugh: { uncertain: true, track: [
      { turn: 3, x: 11, y: 12, note: 'Up behind Custer.' },
      { turn: 6, x: 10, y: 12, note: 'On the right.' },
      { turn: 9, x: 10, y: 11, note: 'Along the creek.' },
    ] },
    u_miller: { uncertain: true, track: [
      { turn: 3, x: 11, y: 13, note: 'Up behind Custer.' },
      { turn: 6, x: 8, y: 14, note: 'In front of the crossroads.' },
    ] },
    u_keifer: { track: [
      { turn: 5, x: 18, y: 5, note: 'Down the road from Deatonville, at a run.' },
      { turn: 7, x: 13, y: 8, note: 'By the Hillsman house.' },
      { turn: 9, x: 11, y: 8, note: 'Through the swamp, up to the armpits in places.' },
    ] },
    u_truex: { track: [
      { turn: 5, x: 18, y: 6, note: 'Down the road from Deatonville.' },
      { turn: 7, x: 12, y: 7, note: 'By the Hillsman house.' },
      { turn: 9, x: 11, y: 7, note: 'Through the swamp.' },
    ] },
    u_edwards: { track: [
      { turn: 6, x: 18, y: 5, note: 'Behind Seymour.' },
      { turn: 7, x: 14, y: 9, note: 'By the Hillsman house.' },
      { turn: 9, x: 11, y: 9, note: 'Through the swamp. The 37th Massachusetts fights hand to hand, and captures Custis Lee.' },
    ] },
    u_hamblin: { track: [
      { turn: 6, x: 18, y: 7, note: 'Behind Seymour.' },
      { turn: 8, x: 12, y: 10, note: 'On the left.' },
      { turn: 9, x: 11, y: 10, note: "Through the swamp, around Ewell's right." },
    ] },
    u_cowan: { track: [
      { turn: 6, x: 17, y: 5, note: 'Down the road.' },
      { turn: 7, x: 13, y: 8, note: 'Twenty guns in the yard of the Hillsman house. They fire for half an hour.' },
    ] },
    u_nugent: { track: [
      { turn: 5, x: 18, y: 1, note: 'Behind Gordon since the morning.' },
      { turn: 7, x: 14, y: 1, note: 'Close behind the wagons.' },
      { turn: 9, x: 11, y: 2, note: 'Into the wagons.' },
    ] },
    u_scott: { track: [
      { turn: 5, x: 18, y: 2, note: 'Behind Gordon since the morning.' },
      { turn: 7, x: 15, y: 2, note: 'Close behind the wagons.' },
      { turn: 9, x: 11, y: 3, note: 'Down to the bridges.' },
    ] },
    u_shepherd: { track: [
      { turn: 6, x: 17, y: 1, note: 'Behind Miles.' },
      { turn: 8, x: 13, y: 3, note: 'Up on the left of Miles.' },
      { turn: 10, x: 11, y: 4, note: "By Lockett's farm." },
    ] },
    u_mcallister: { track: [
      { turn: 6, x: 18, y: 3, note: 'Behind Miles.' },
      { turn: 8, x: 15, y: 3, note: 'On the left.' },
      { turn: 10, x: 12, y: 4, note: "By Lockett's farm." },
    ] },
  },
  ending: { turn: 12, winner: 'union', detail: "Ewell's corps is gone, with Ewell. Lee has lost about 7,700 men, most of them prisoners." },
};
