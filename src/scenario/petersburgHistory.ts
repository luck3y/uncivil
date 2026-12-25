// Where each unit really went at Petersburg on June 15, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a simplified map.
// In the real battle nobody crossed Harrison's Creek that night.
//
// Main sources: Wikipedia's "Second Battle of Petersburg". Those marked `uncertain` are partly a guess.

import type { ScenarioHistory } from '../engine/types';

const WAIT = 'Waits while General Smith looks at the line.';

export const PETERSBURG_HISTORY: ScenarioHistory = {
  times: ['1 PM', '2 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM', '8 PM', '9 PM', '10 PM', '11 PM', 'midnight'],
  units: {
    u_ambulance: { uncertain: true, track: [{ turn: 1, x: 21, y: 5, note: 'On the City Point road, behind the lines.' }] },
    c_ambulance: { uncertain: true, track: [{ turn: 1, x: 4, y: 5, note: 'The city is full of hospitals, and those who can walk have been sent out to the trenches.' }] },
    u_follett: { uncertain: true, track: [
      { turn: 1, x: 20, y: 2, note: 'With Smith\'s corps.' },
      { turn: 5, x: 17, y: 3, note: 'Finds that its horses have been sent to water, and the attack waits an hour for them.' },
    ] },
    u_james: { uncertain: true, track: [
      { turn: 1, x: 20, y: 6, note: 'With Hinks\'s division.' },
      { turn: 6, x: 17, y: 6, note: 'In front of the batteries.' },
    ] },
    c_sturdivant: { uncertain: true, track: [
      { turn: 1, x: 15, y: 3, note: 'In Battery 5, the strongest work on the line, with nothing but artillerymen and a few infantry.' },
    ] },
    c_martin: { uncertain: true, track: [
      { turn: 1, x: 14, y: 7, note: 'In the line of redans.' },
    ] },
    c_graham: { uncertain: true, track: [
      { turn: 1, x: 12, y: 14, note: 'In reserve by the Norfolk Railroad. The gunners are at home here.' },
    ] },
    c_archer: { uncertain: true, track: [
      { turn: 1, x: 4, y: 6, note: 'Old men and boys. On June 9 they held off cavalry on the other side of town.' },
    ] },
    c_hospital: { uncertain: true, track: [
      { turn: 1, x: 3, y: 5, note: 'Every man in the hospitals who can stand.' },
    ] },
    u_marston: { track: [{ turn: 1, x: 18, y: 1, note: WAIT }, { turn: 7, x: 15, y: 1, note: 'Goes forward as a thin line of skirmishers.' }], uncertain: true },
    u_burnham: { track: [
      { turn: 1, x: 18, y: 3, note: WAIT },
      { turn: 7, x: 15, y: 3, note: 'Skirmishers go over Battery 5, and take its guns and most of the men with them.' },
      { turn: 8, x: 13, y: 3, note: 'Stops for the night, by order.' },
    ] },
    u_henry: { track: [{ turn: 1, x: 18, y: 4, note: WAIT }, { turn: 7, x: 14, y: 4, note: 'Into the trenches south of Battery 5.' }], uncertain: true },
    u_stannard: { track: [{ turn: 1, x: 20, y: 2, note: WAIT }, { turn: 7, x: 16, y: 2, note: 'Goes forward by the river.' }], uncertain: true },
    u_stedman: { track: [{ turn: 1, x: 20, y: 3, note: WAIT }, { turn: 7, x: 16, y: 3, note: 'Goes forward by the river.' }], uncertain: true },
    u_duncan: { track: [
      { turn: 1, x: 18, y: 6, note: 'Lies under the fire of the batteries all afternoon.' },
      { turn: 7, x: 14, y: 7, note: 'Takes one battery after another, going south along the line.' },
      { turn: 9, x: 13, y: 9, note: 'Holds the line that it has taken. The road ahead is empty.' },
    ] },
    u_holman: { track: [
      { turn: 1, x: 18, y: 8, note: 'Lies under the fire of the batteries all afternoon.' },
      { turn: 7, x: 14, y: 8, note: 'Into the trenches with the other brigade.' },
    ] },
    u_mix: { track: [
      { turn: 1, x: 16, y: 13, note: 'Skirmishes with Dearing, five hundred yards from the line. Colonel Mix is killed.' },
      { turn: 5, x: 21, y: 13, note: 'Kautz hears no attack on his right, and goes away.' },
    ] },
    u_spear: { track: [
      { turn: 1, x: 16, y: 14, note: 'Skirmishes with Dearing.' },
      { turn: 5, x: 21, y: 14, note: 'Kautz hears no attack on his right, and goes away.' },
    ] },
    u_egan: { track: [{ turn: 8, x: 15, y: 6, note: 'Takes over the captured trenches in the dark, and stays there.' }], uncertain: true },
    u_mott: { track: [{ turn: 8, x: 14, y: 10, note: 'Takes over the captured trenches in the dark, and stays there.' }], uncertain: true },
    c_26va: { track: [{ turn: 1, x: 14, y: 1, note: 'In the line.' }, { turn: 8, x: 9, y: 2, note: "Back to Harrison's Creek." }], uncertain: true },
    c_64ga: { track: [{ turn: 1, x: 14, y: 4, note: 'In the line.' }, { turn: 8, x: 8, y: 4, note: "Back to Harrison's Creek." }], uncertain: true },
    c_46va: { track: [{ turn: 1, x: 14, y: 6, note: 'In the line, ten feet between one man and the next.' }, { turn: 8, x: 7, y: 6, note: "Back to Harrison's Creek." }], uncertain: true },
    c_34va: { track: [{ turn: 1, x: 14, y: 8, note: 'In the line, ten feet between one man and the next.' }, { turn: 8, x: 7, y: 7, note: "Back to Harrison's Creek." }], uncertain: true },
    c_23sc: { track: [{ turn: 1, x: 13, y: 10, note: 'In the line, farther south, where nobody comes.' }], uncertain: true },
    c_dearing: { track: [{ turn: 1, x: 13, y: 12, note: 'Six hundred men and some guns keep a division of cavalry away.' }] },
    c_hagood: { track: [{ turn: 7, x: 5, y: 5, note: 'Through the city after dark, on foot and by train.' }, { turn: 9, x: 7, y: 5, note: "Digs in behind Harrison's Creek." }] },
    c_colquitt: { track: [{ turn: 8, x: 5, y: 6, note: 'Through the city in the dark.' }, { turn: 10, x: 7, y: 6, note: "Digs in behind Harrison's Creek." }], uncertain: true },
    c_clingman: { track: [{ turn: 9, x: 5, y: 7, note: 'Through the city in the dark.' }, { turn: 11, x: 6, y: 9, note: "Digs in behind Harrison's Creek." }], uncertain: true },
  },
};
