// Where each unit really went at Westport on October 23, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a simplified map.
//
// Main source: Wikipedia's "Battle of Westport". Those marked `uncertain` are partly a guess.

import type { ScenarioHistory } from '../engine/types';

export const WESTPORT_HISTORY: ScenarioHistory = {
  times: ['Daybreak', '8 AM', '9 AM', '10 AM', '10:45 AM', '11:30 AM', 'Noon', '12:45 PM', '1:30 PM', '2:15 PM', '3 PM'],
  units: {
    u_thurber: { uncertain: true, track: [
      { turn: 2, x: 20, y: 7, note: 'With Pleasonton.' },
      { turn: 5, x: 18, y: 8, note: 'Over Byram\'s Ford.' },
    ] },
    u_dietzler: { uncertain: true, track: [
      { turn: 1, x: 9, y: 1, note: 'Militia, in ordinary clothes with red leaves in their hats.' },
    ] },
    u_grant: { uncertain: true, track: [
      { turn: 1, x: 11, y: 2, note: 'Topeka militia. They were cut up at the Big Blue yesterday.' },
    ] },
    c_mccray: { uncertain: true, track: [
      { turn: 1, x: 10, y: 9, note: 'Behind Fagan.' },
    ] },
    c_pratt: { uncertain: true, track: [
      { turn: 1, x: 15, y: 8, note: 'With Marmaduke, above Byram\'s Ford.' },
    ] },
    c_collins: { uncertain: true, track: [
      { turn: 1, x: 8, y: 7, note: 'With Shelby. One of its guns bursts, and it goes on with one Parrott.' },
    ] },
    u_jennison: { track: [{ turn: 1, x: 7, y: 5, note: 'Over the icy creek and up the ridge.' }, { turn: 2, x: 8, y: 2, note: "Thrown back by Shelby, nearly to the streets of Westport." }, { turn: 5, x: 8, y: 6, note: 'Over the creek again, and up the ridge.' }, { turn: 8, x: 9, y: 10, note: "Down Wornall's Lane after them." }] },
    u_moonlight: { track: [{ turn: 1, x: 3, y: 5, note: 'Along the Kansas line.' }, { turn: 2, x: 2, y: 2, note: 'Hit hard, and back to a bluff in Kansas.' }, { turn: 5, x: 4, y: 7, note: 'Forward again on the right.' }, { turn: 9, x: 4, y: 12, note: 'Follows Price down the state line.' }] },
    u_ford: { track: [{ turn: 1, x: 11, y: 5, note: 'Over the creek, east of the lane.' }, { turn: 2, x: 11, y: 2, note: 'Thrown back over it.' }, { turn: 5, x: 11, y: 6, note: 'Up the ridge again.' }, { turn: 8, x: 10, y: 9, note: "Past Wornall's house." }] },
    u_mclain: { track: [{ turn: 1, x: 9, y: 4, note: 'Up with the cavalry.' }, { turn: 2, x: 9, y: 2, note: 'Back over the bridge.' }, { turn: 6, x: 9, y: 6, note: 'Forward again. McGhee charges the guns in the lane.' }] },
    u_dodge: { track: [{ turn: 1, x: 6, y: 2, note: 'In reserve.' }, { turn: 4, x: 5, y: 5, note: "Up Swan Creek's gully, with a farmer to show the way, and out on Shelby's flank." }, { turn: 8, x: 8, y: 9, note: 'Forward with the rest.' }] },
    u_blair: { track: [{ turn: 3, x: 7, y: 2, note: 'Comes up from Kansas City.' }, { turn: 4, x: 6, y: 4, note: 'Attacks over the creek, and is thrown back once.' }, { turn: 6, x: 7, y: 6, note: 'Up the ridge.' }, { turn: 9, x: 8, y: 10, note: 'Goes after Price.' }] },
    u_phillips: { track: [{ turn: 2, x: 18, y: 7, note: 'Brown is slow, and is arrested. Philips takes the brigade.' }, { turn: 5, x: 16, y: 7, note: "Over the river, and across an open field at Marmaduke's guns." }, { turn: 8, x: 12, y: 9, note: 'Joins hands with Curtis.' }] },
    u_winslow: { track: [{ turn: 2, x: 18, y: 6, note: 'Winslow is hit in the leg, and Benteen, who was later at the Little Bighorn, takes over.' }, { turn: 5, x: 16, y: 6, note: 'Over the river on foot.' }, { turn: 8, x: 12, y: 8, note: 'On to the prairie.' }] },
    u_sanborn: { track: [{ turn: 4, x: 19, y: 7, note: 'Behind the others.' }, { turn: 7, x: 14, y: 9, note: "Charges what is left on Shelby's flank." }] },
    u_mcneil: { track: [{ turn: 5, x: 18, y: 12, note: 'Pushes Cabell away from the southern ford.' }, { turn: 8, x: 14, y: 12, note: 'Over the river, near the wagons, and stops there.' }] },
    c_thompson: { track: [{ turn: 1, x: 9, y: 5, note: 'Counterattacks at once.' }, { turn: 2, x: 8, y: 4, note: 'To the creek, and out of ammunition.' }, { turn: 6, x: 9, y: 9, note: "Back to the stone walls by Wornall's house." }, { turn: 9, x: 8, y: 13, note: 'The last to leave.' }] },
    c_jackman: { track: [{ turn: 1, x: 7, y: 5, note: 'Counterattacks with Thompson.' }, { turn: 7, x: 11, y: 11, note: 'Sent to save the wagons, and meets Pleasonton.' }, { turn: 9, x: 8, y: 14, note: 'South, through the smoke of the burning grass.' }] },
    c_slayback: { track: [{ turn: 1, x: 5, y: 5, note: 'Out on the left.' }, { turn: 6, x: 6, y: 9, note: 'Pushed back.' }, { turn: 9, x: 5, y: 13, note: 'South.' }], uncertain: true },
    c_slemons: { track: [{ turn: 1, x: 11, y: 5, note: 'Holds the ridge.' }, { turn: 7, x: 11, y: 9, note: 'Turned to face Pleasonton.' }, { turn: 9, x: 10, y: 13, note: 'South.' }], uncertain: true },
    c_dobbin: { track: [{ turn: 1, x: 12, y: 5, note: 'Holds the ridge.' }, { turn: 7, x: 12, y: 9, note: 'Turned to face Pleasonton.' }, { turn: 9, x: 11, y: 13, note: 'South.' }], uncertain: true },
    c_clark: { track: [{ turn: 1, x: 15, y: 7, note: 'Holds the ford for three hours.' }, { turn: 5, x: 13, y: 9, note: 'Out of ammunition, and back over the prairie.' }, { turn: 8, x: 10, y: 14, note: 'South.' }] },
    c_freeman: { track: [{ turn: 1, x: 15, y: 6, note: 'Holds the bluff above the ford.' }, { turn: 5, x: 13, y: 10, note: 'Back.' }, { turn: 8, x: 11, y: 14, note: 'South.' }], uncertain: true },
    c_cabell: { track: [{ turn: 1, x: 15, y: 12, note: 'Guards the southern ford and the wagons.' }, { turn: 6, x: 12, y: 13, note: 'Pushed back by McNeil.' }] },
    c_tyler: { track: [{ turn: 1, x: 9, y: 12, note: 'With the wagons.' }, { turn: 8, x: 9, y: 14, note: 'South, with the wagons and the cattle.' }] },
  },
};
