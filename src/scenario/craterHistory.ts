// Where each unit really went at the Crater, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are
// approximations on a simplified map. The first few turns stand for minutes and the last ones for hours.
//
// Main sources: Wikipedia's "Battle of the Crater" and its orders of battle; Richard Wayne Lykes, "Campaign for
// Petersburg" (National Park Service, 1970). Places of single brigades are only roughly right.

import type { ScenarioHistory } from '../engine/types';

export const CRATER_HISTORY: ScenarioHistory = {
  times: ['4:44 AM', '5:15 AM', '6 AM', '6:45 AM', '7:30 AM', '8 AM', '8:45 AM', '9:30 AM', '10:30 AM', '11:30 AM', '12:30 PM', '1:15 PM'],
  units: {
    u_ambulance: { uncertain: true, track: [{ turn: 1, x: 18, y: 8, note: 'Behind the covered ways. Nobody can bring the wounded out of the crater.' }] },
    c_ambulance: { uncertain: true, track: [{ turn: 1, x: 6, y: 7, note: 'In the low ground behind the line.' }] },
    c_lamkin: { uncertain: true, track: [
      { turn: 1, x: 7, y: 8, note: 'In the covered way behind Elliott\'s brigade.' },
      { turn: 4, x: 8, y: 8, note: 'Two of them are carried to within twenty yards of the crater, and cannot miss.' },
    ] },
    // ---- Union ----
    u_48th: { track: [
      { turn: 1, x: 14, y: 7, note: 'The fuse went out. Lt. Douty and Sgt. Reese crawled in and lit it again, and at 4:44 the mine went off.', blows: true },
      { turn: 2, x: 14, y: 7, note: 'Their work is done. The miners were excused from the attack.' },
    ] },
    u_marshall: { track: [
      { turn: 1, x: 12, y: 7, note: 'First over the wall, ten minutes late, with no ladders.' },
      { turn: 2, x: 10, y: 7, note: 'Down into the crater, where they dig out buried Confederates, and stay.' },
      { turn: 12, x: 10, y: 7, note: 'Marshall is captured, with many of his men.' },
    ], lostOn: 12 },
    u_bartlett: { track: [
      { turn: 1, x: 12, y: 8, note: 'Right behind Marshall.' },
      { turn: 2, x: 10, y: 8, note: 'Into the crater as well. Bartlett has a cork leg. It is broken by a falling lump of clay, and he directs the defense sitting down.' },
      { turn: 12, x: 10, y: 8, note: 'Bartlett is captured in the crater.' },
    ], lostOn: 12 },
    u_griffin: { track: [
      { turn: 1, x: 12, y: 6, note: 'To the right of the crater, in smoke and dust.' },
      { turn: 2, x: 10, y: 5, note: 'Into the trenches north of the crater, fighting from one bend to the next.' },
      { turn: 8, x: 12, y: 5, note: "Driven out by Mahone's charge." },
      { turn: 10, x: 13, y: 6, note: 'Back in the Union trench.' },
    ] },
    u_bliss: { track: [
      { turn: 1, x: 13, y: 5, note: 'Waiting for room.' },
      { turn: 3, x: 11, y: 4, note: 'Attacks the trench farther north, and gets a foothold.' },
      { turn: 8, x: 13, y: 5, note: 'Back where it started.' },
    ] },
    u_hartranft: { track: [
      { turn: 1, x: 13, y: 9, note: "Behind Ledlie's men, who are in the way." },
      { turn: 3, x: 11, y: 8, note: 'Up to the crater, on its left side. Hartranft goes in with his men, and stays to the end.' },
      { turn: 11, x: 13, y: 9, note: 'Out, with those who can still run.' },
    ] },
    u_humphrey: { track: [
      { turn: 1, x: 14, y: 9, note: 'In the ravine.' },
      { turn: 5, x: 10, y: 9, note: 'Attacks to the left of the crater and takes a piece of the trench.' },
      { turn: 7, x: 13, y: 8, note: 'Thrown back.' },
    ] },
    u_michigan: { track: [
      { turn: 1, x: 14, y: 8, note: 'Company K is made up of Anishinaabe men from Michigan.' },
      { turn: 5, x: 11, y: 9, note: 'Into the trenches beside the crater.' },
      { turn: 9, x: 11, y: 8, note: 'Cut off at the crater. Survivors remembered dying men of Company K singing their death song.' },
    ], uncertain: true },
    u_monroe: { track: [{ turn: 1, x: 13, y: 4, note: 'One of 110 guns that open as soon as the mine goes off.' }] },
    u_abbot: { track: [{ turn: 1, x: 13, y: 10, note: 'Heavy guns and mortars, firing at every battery they can see.' }] },
    u_sigfried: { track: [
      { turn: 3, x: 16, y: 7, note: 'Waiting in the covered way for hours, while the wounded are carried past.' },
      { turn: 6, x: 9, y: 6, note: 'Past the crater to the right, and into the trench beyond. Two hundred prisoners and two flags are taken.' },
      { turn: 7, x: 11, y: 6, note: "Thrown back by Mahone's charge." },
      { turn: 8, x: 13, y: 7, note: 'Back to the Union line, or trapped in the crater.' },
    ] },
    u_hgthomas: { track: [
      { turn: 3, x: 16, y: 8, note: 'Waiting in the covered way.' },
      { turn: 6, x: 9, y: 7, note: 'Forward past the crater. Almost every officer who stands up is hit.' },
      { turn: 7, x: 11, y: 7, note: "Broken by Mahone's charge." },
      { turn: 8, x: 13, y: 8, note: 'Back to the Union line, or trapped in the crater. Many who surrender are killed.' },
    ] },
    u_bell: { track: [
      { turn: 5, x: 15, y: 4, note: "Turner's division comes up from the X Corps." },
      { turn: 6, x: 12, y: 4, note: 'Into the crowded trenches on the right.' },
      { turn: 8, x: 14, y: 4, note: 'Carried back by the crowd.' },
    ] },

    // ---- Confederate ----
    c_18sc: { track: [{ turn: 1, x: 10, y: 6, note: 'Asleep on top of the mine.' }], lostOn: 1 },
    c_pegrambat: { track: [{ turn: 1, x: 10, y: 7, note: 'Four guns, right above the powder. Two are thrown clear over the line.' }], lostOn: 1 },
    c_22sc: { track: [{ turn: 1, x: 10, y: 8, note: 'Its colonel and most of the men in the salient are buried.' }], lostOn: 1 },
    c_elliott: { track: [
      { turn: 1, x: 8, y: 7, note: 'What is left of the brigade. Elliott is shot leading it forward, and Colonel McMaster holds a shallow ravine behind the crater.' },
      { turn: 7, x: 8, y: 6, note: "Joins Mahone's charge." },
      { turn: 12, x: 9, y: 7, note: 'At the edge of the crater.' },
    ] },
    c_ransom: { track: [
      { turn: 1, x: 9, y: 5, note: 'Holds the trench north of the crater, one bend at a time.' },
    ] },
    c_wise: { track: [
      { turn: 1, x: 9, y: 9, note: 'Holds the trench south of the crater.' },
    ] },
    c_wright: { track: [{ turn: 1, x: 9, y: 3, note: 'Four guns in the trees that the Union guns never find. They fire some 600 rounds across the field.' }] },
    c_davidson: { track: [{ turn: 1, x: 9, y: 11, note: 'Its captain has run away. Chamberlayne, who was sick in the hospital, comes and takes over.' }] },
    c_haskell: { track: [
      { turn: 1, x: 4, y: 6, note: 'Guns and mortars on the plank road, firing at the crater.' },
    ] },
    c_weisiger: { track: [
      { turn: 4, x: 5, y: 7, note: 'Slipped out of the line a few at a time, as if going for water.' },
      { turn: 6, x: 7, y: 6, note: 'In the ravine behind the crater, with bayonets fixed.' },
      { turn: 7, x: 9, y: 6, note: 'The charge that takes back the trenches north of the crater.' },
      { turn: 12, x: 9, y: 6, note: 'Into the crater, hand to hand.' },
    ] },
    c_hall: { track: [
      { turn: 5, x: 6, y: 8, note: 'Behind Weisiger.' },
      { turn: 9, x: 9, y: 8, note: 'Charges toward the southern side of the crater, and is stopped.' },
    ] },
    c_sanders: { track: [
      { turn: 7, x: 6, y: 7, note: 'Up the ravine, in the heat.' },
      { turn: 11, x: 9, y: 7, note: 'The last charge, at one in the afternoon.' },
    ] },
  },
  ending: { turn: 12, winner: 'confederate', detail: 'The last men in the crater give themselves up. The trenches are where they were this morning.' },
};
