// Where each unit really went at Fort Fisher on January 15, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a simplified map.
//
// Main source: Wikipedia's "Second Battle of Fort Fisher". Those marked `uncertain` are partly a guess.

import type { ScenarioHistory } from '../engine/types';

export const FORT_FISHER_HISTORY: ScenarioHistory = {
  times: ['3 PM', '3:25 PM', '3:45 PM', '4:15 PM', '5 PM', '5:45 PM', '6:30 PM', '7 PM', '7:45 PM', '8:30 PM', '9:15 PM', '10 PM'],
  units: {
    u_4nh: { uncertain: true, track: [
      { turn: 3, x: 4, y: 9, note: 'With Bell\'s brigade.' },
      { turn: 6, x: 9, y: 9, note: 'Along the land face, from one mound of sand to the next.' },
    ] },
    u_ironsides: { uncertain: true, track: [
      { turn: 1, x: 11, y: 2, note: 'Knocks out the guns of the land face one after another.' },
    ] },
    u_monadnock: { uncertain: true, track: [
      { turn: 1, x: 14, y: 2, note: 'Close in, with the monitors.' },
    ] },
    u_wabash: { uncertain: true, track: [
      { turn: 1, x: 9, y: 1, note: 'In the line of ships.' },
    ] },
    u_brooklyn: { uncertain: true, track: [
      { turn: 1, x: 17, y: 1, note: 'In the line of ships.' },
    ] },
    c_1ncbn: { uncertain: true, track: [
      { turn: 1, x: 10, y: 8, note: 'Behind the land face.' },
    ] },
    c_13nc: { uncertain: true, track: [
      { turn: 1, x: 9, y: 10, note: 'One of its guns fires at the river gate until the crew is shot down.' },
    ] },
    c_landguns: { uncertain: true, track: [
      { turn: 1, x: 9, y: 7, note: 'Of some twenty heavy guns, three or four can still fire.' },
    ] },
    c_bastion: { uncertain: true, track: [
      { turn: 1, x: 9, y: 4, note: 'Beats back the sailors.' },
    ] },
    c_seaguns: { uncertain: true, track: [
      { turn: 1, x: 13, y: 4, note: 'Watches the fleet.' },
    ] },
    c_mound: { uncertain: true, track: [
      { turn: 1, x: 17, y: 4, note: 'Turns its guns on the fort itself, to hit the Union troops inside.' },
    ] },
    c_buchanan: { uncertain: true, track: [
      { turn: 1, x: 20, y: 9, note: 'The last place to retreat to. Its boats are gone.' },
    ] },
    c_cmarines: { uncertain: true, track: [
      { turn: 1, x: 14, y: 8, note: 'Behind the traverses.' },
    ] },
    u_60sharps: { track: [
      { turn: 1, x: 7, y: 8, note: 'Sixty of them dig in 175 yards from the fort with their hands and tin plates, and shoot at the gunners.' },
    ] },
    u_engineers: { track: [
      { turn: 1, x: 6, y: 9, note: 'A hundred men with axes, to cut through the logs at the river gate.' },
      { turn: 3, x: 8, y: 10, note: 'Through the palisade.' },
    ] },
    u_sailors: { track: [{ turn: 1, x: 8, y: 4, note: 'Up the beach in one great crowd, with cutlasses and pistols, and stopped at the palisade.' }, { turn: 3, x: 2, y: 4, note: 'Back down the beach. More than 300 are lost.' }] },
    u_marines: { track: [{ turn: 1, x: 7, y: 5, note: 'Meant to cover the sailors with their rifles, and swept along with them instead.' }, { turn: 3, x: 1, y: 5, note: 'Back down the beach.' }] },
    u_117ny: { track: [{ turn: 2, x: 8, y: 10, note: 'Axes through the palisade.' }, { turn: 3, x: 9, y: 10, note: 'On to the first mound by the river.' }, { turn: 6, x: 9, y: 8, note: 'The fourth traverse. Curtis is shot in the eye about here.' }, { turn: 10, x: 9, y: 6, note: 'Along the wall, mound by mound.' }] },
    u_142ny: { track: [{ turn: 2, x: 8, y: 9, note: 'Through the palisade.' }, { turn: 4, x: 9, y: 9, note: 'On the wall.' }, { turn: 8, x: 9, y: 7, note: 'Mound by mound.' }] },
    u_112ny: { track: [{ turn: 2, x: 7, y: 11, note: 'At the bridge by the river gate.' }, { turn: 5, x: 10, y: 10, note: 'Inside.' }] },
    u_97pa: { track: [{ turn: 3, x: 9, y: 10, note: 'Pennypacker carries the flag of his old regiment over the third traverse, and is shot down.' }, { turn: 7, x: 10, y: 8, note: 'Inside the wall.' }] },
    u_203pa: { track: [{ turn: 3, x: 9, y: 11, note: 'In by the river gate. Colonel Moore is killed with the flag in his hand.' }, { turn: 7, x: 11, y: 9, note: 'Digs in on the parade.' }] },
    u_47ny: { track: [{ turn: 3, x: 8, y: 11, note: 'In by the gate.' }, { turn: 6, x: 10, y: 9, note: 'Inside.' }], uncertain: true },
    u_169ny: { track: [{ turn: 4, x: 8, y: 11, note: "Bell is killed at the bridge, and his brigade goes in without him." }, { turn: 7, x: 11, y: 10, note: 'Between the wall and the river.' }] },
    u_13in: { track: [{ turn: 4, x: 7, y: 11, note: 'Over the bridge.' }, { turn: 7, x: 10, y: 10, note: 'Inside.' }], uncertain: true },
    u_7nh: { track: [{ turn: 9, x: 10, y: 7, note: "Abbott's men, with repeating rifles, go for the last mounds." }, { turn: 11, x: 19, y: 9, note: 'To Battery Buchanan, where there are no boats left.' }] },
    u_6ct: { track: [{ turn: 9, x: 10, y: 6, note: 'The last mounds by the sea.' }, { turn: 12, x: 17, y: 6, note: 'Down the sea face.' }], uncertain: true },
    u_27usct: { track: [{ turn: 10, x: 14, y: 9, note: 'Follows Abbott to the point, for the surrender.' }] },
    c_36nc: { track: [{ turn: 1, x: 10, y: 5, note: 'Beats off the sailors, and cheers.' }, { turn: 3, x: 10, y: 8, note: 'Then sees the flags at the other end of the wall.' }, { turn: 11, x: 19, y: 8, note: 'Back to the point, carrying the wounded.' }] },
    c_10nc: { track: [{ turn: 1, x: 9, y: 5, note: 'At the bastion.' }, { turn: 4, x: 10, y: 7, note: 'Counterattacks with Whiting, who is shot twice.' }, { turn: 11, x: 20, y: 8, note: 'Major Reilly walks out with a white flag.' }] },
    c_40nc: { track: [{ turn: 1, x: 10, y: 9, note: 'By the river gate.' }, { turn: 4, x: 11, y: 8, note: 'Pushed back from mound to mound.' }] },
    c_21sc: { track: [{ turn: 2, x: 17, y: 8, note: 'Four hundred men get in by boat, and run the length of the beach under the guns of the fleet.' }, { turn: 4, x: 12, y: 8, note: 'Into the fight for the wall.' }] },
  },
};
