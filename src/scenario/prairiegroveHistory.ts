// Where each unit really went at Prairie Grove on December 7, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a simplified map.
//
// Main source: Wikipedia's "Battle of Prairie Grove". Those marked `uncertain` are partly a guess.

import type { ScenarioHistory } from '../engine/types';

export const PRAIRIE_GROVE_HISTORY: ScenarioHistory = {
  times: ['Noon', '1 PM', '1:30 PM', '2 PM', '2:30 PM', '2:50 PM', '3:15 PM', '3:45 PM', '4:15 PM', '4:45 PM', '5:15 PM', 'Dark'],
  units: {
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 9, y: 12, note: 'In the church. By night every house for miles is full.' },
    ] },
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 18, y: 6, note: 'Herron has marched 110 miles in three days, and has left half his men along the road.' },
    ] },
    u_mlharrison: { uncertain: true, track: [
      { turn: 1, x: 18, y: 7, note: 'Arkansans who are for the Union. At dawn Marmaduke chased them for miles.' },
      { turn: 5, x: 20, y: 6, note: 'Behind the river.' },
    ] },
    c_blocher: { uncertain: true, track: [
      { turn: 1, x: 13, y: 8, note: 'By the Borden house. The Union infantry takes its guns, and loses them again.' },
    ] },
    c_west: { uncertain: true, track: [
      { turn: 1, x: 10, y: 9, note: 'Behind the ridge.' },
    ] },
    c_bledsoe: { uncertain: true, track: [
      { turn: 1, x: 15, y: 9, note: 'With Marmaduke.' },
    ] },
    c_tilden: { uncertain: true, track: [
      { turn: 1, x: 7, y: 10, note: 'On Frost\'s side of the hill.' },
    ] },
    u_orme: { track: [{ turn: 1, x: 16, y: 6, note: 'In the corn below the ridge, while the guns fire for an hour.' }, { turn: 3, x: 14, y: 8, note: 'The 19th Iowa goes up through the orchard behind Bertram, and loses half its men.' }, { turn: 4, x: 16, y: 6, note: 'Back to the guns.' }] },
    u_bertram: { track: [{ turn: 1, x: 14, y: 6, note: 'Below the Borden house.' }, { turn: 3, x: 13, y: 8, note: "The 20th Wisconsin takes Blocher's battery, and cannot keep it. Bertram is wounded." }, { turn: 4, x: 14, y: 5, note: 'Back to the guns.' }] },
    u_jgclark: { track: [{ turn: 1, x: 17, y: 5, note: 'Comes up behind Herron.' }, { turn: 5, x: 12, y: 8, note: 'The 26th Indiana tries the same hill, with the same result.' }, { turn: 6, x: 13, y: 6, note: 'Back again.' }] },
    u_dye: { track: [{ turn: 1, x: 17, y: 4, note: 'Comes up behind Herron.' }, { turn: 5, x: 13, y: 8, note: 'The 37th Illinois, with repeating rifles, gets to the house.' }, { turn: 6, x: 12, y: 6, note: 'Pushed back. The 20th Iowa goes over to help Blunt.' }] },
    u_murphy: { track: [{ turn: 1, x: 16, y: 5, note: "Outranges the Confederate guns, and puts most of them out of action." }] },
    u_foust: { track: [{ turn: 1, x: 14, y: 5, note: 'Outranges the Confederate guns.' }] },
    u_wickersham: { track: [{ turn: 5, x: 5, y: 4, note: 'Ahead of Blunt, by the wrong road.' }, { turn: 7, x: 9, y: 5, note: "Joins Herron's right." }] },
    u_weer: { track: [{ turn: 6, x: 5, y: 6, note: 'Straight across the fields toward the guns.' }, { turn: 8, x: 7, y: 9, note: 'Up the ridge against Parsons, and flanked on both sides.' }, { turn: 10, x: 7, y: 6, note: 'Back to the guns, which stop Parsons.' }] },
    u_cloud: { track: [{ turn: 6, x: 6, y: 5, note: 'Straight across the fields.' }, { turn: 8, x: 9, y: 8, note: 'Up into the woods, and stays at the edge of them.' }, { turn: 10, x: 9, y: 6, note: 'Back to the guns.' }] },
    u_wattles: { track: [{ turn: 6, x: 7, y: 6, note: 'Creeks and Seminoles, in with the 20th Iowa.' }, { turn: 8, x: 10, y: 7, note: 'Into the woods, tree by tree.' }, { turn: 10, x: 10, y: 6, note: 'Back.' }] },
    u_rabb: { track: [{ turn: 6, x: 6, y: 6, note: 'Fires two shots to let Herron know who it is.' }] },
    u_tenney: { track: [{ turn: 7, x: 7, y: 5, note: "Breaks Parsons's last attack with canister." }] },
    c_fagan: { track: [{ turn: 1, x: 12, y: 8, note: 'On the ridge by the Borden house.' }, { turn: 4, x: 13, y: 6, note: 'After Bertram, down the hill, into the guns.' }, { turn: 5, x: 12, y: 8, note: 'Back on the ridge.' }, { turn: 6, x: 13, y: 6, note: 'And once more.' }, { turn: 7, x: 12, y: 8, note: 'Back on the ridge.' }] },
    c_mcrae: { track: [{ turn: 1, x: 14, y: 9, note: 'On the ridge.' }, { turn: 3, x: 14, y: 8, note: 'Takes the battery back.' }, { turn: 8, x: 11, y: 9, note: 'Part of it is sent against Blunt.' }] },
    c_shelby: { track: [{ turn: 1, x: 16, y: 8, note: 'On foot, on the right of the ridge.' }, { turn: 6, x: 14, y: 6, note: 'Down the hill with Fagan.' }, { turn: 7, x: 16, y: 8, note: 'Back.' }] },
    c_macdonald: { track: [{ turn: 1, x: 17, y: 9, note: 'On the far right.' }, { turn: 6, x: 16, y: 7, note: 'Down the hill with Shelby.' }, { turn: 7, x: 17, y: 9, note: 'Back.' }] },
    c_parsons: { track: [{ turn: 1, x: 8, y: 11, note: 'Faces the wrong way, waiting for Blunt on the other road.' }, { turn: 6, x: 8, y: 9, note: 'Turned around, to the left of Shoup.' }, { turn: 9, x: 7, y: 7, note: 'Drives Weer down the hill, and runs into thirty guns.' }, { turn: 10, x: 8, y: 9, note: 'Back on the ridge at dark.' }] },
    c_shaver: { track: [{ turn: 1, x: 7, y: 11, note: 'With Parsons.' }, { turn: 7, x: 10, y: 9, note: 'Behind the center.' }], uncertain: true },
    c_roane: { track: [{ turn: 1, x: 8, y: 13, note: 'In reserve by the church.' }, { turn: 7, x: 6, y: 9, note: 'The dismounted Texans, on the far left.' }], uncertain: true },
  },
};
