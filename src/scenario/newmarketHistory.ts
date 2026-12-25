// Where each unit really went at New Market on May 15, 1864, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations. Main sources:
// Wikipedia's "Battle of New Market", Encyclopedia Virginia, and Sigel's letter in the history of the 12th West Virginia, which says how his line
// stood. Tracks marked `uncertain` are a guess.

import type { ScenarioHistory } from '../engine/types';

export const NEW_MARKET_HISTORY: ScenarioHistory = {
  times: [
    'May 15, 11 AM', 'May 15, 11:30 AM', 'May 15, noon', 'May 15, 12:30 PM', 'May 15, 1 PM', 'May 15, 2 PM',
    'May 15, 2:30 PM', 'May 15, 2:45 PM', 'May 15, 3 PM', 'May 15, 3:15 PM', 'May 15, 3:30 PM', 'May 15, 4 PM',
  ],
  ending: { turn: 11, winner: 'confederate', detail: "Sigel's line has gone back to Rude's Hill, and leaves five guns on the field." },
  units: {
    u_signal: { uncertain: true, track: [
      { turn: 1, x: 4, y: 4, note: 'Sends General Sigel news that he does not believe.' },
      { turn: 9, x: 9, y: 1, note: 'Gone with the rest.' },
    ] },
    // ---- Confederate: Wharton's brigade ----
    c_51va: { track: [
      { turn: 1, x: 5, y: 12, note: "Down the front of Shirley's Hill at a run, before the Union guns can find the range." },
      { turn: 3, x: 5, y: 9, note: "Up Manor's Hill, which Moor's men are leaving." },
      { turn: 5, x: 4, y: 8, note: 'On the left of the line, by the river.' },
      { turn: 7, x: 5, y: 8, note: 'Its right wing breaks under the guns.' },
      { turn: 9, x: 4, y: 5, note: 'Goes forward again, against the batteries on the bluff.' },
      { turn: 10, x: 4, y: 4, note: 'Among the guns.' },
    ] },
    c_30va: { track: [
      { turn: 1, x: 7, y: 11, note: 'In front, as skirmishers.' },
      { turn: 5, x: 6, y: 8, note: 'Up to the Bushong farm.' },
      { turn: 7, x: 6, y: 9, note: 'Falls back in confusion, and leaves a gap in the middle of the line.' },
      { turn: 9, x: 5, y: 7, note: 'Comes up again on the left of the cadets.' },
    ] },
    c_62va: { track: [
      { turn: 1, x: 8, y: 12, note: 'Dismounted for the day. In the second line.' },
      { turn: 3, x: 9, y: 10, note: 'Moves up beside the 22nd.' },
      { turn: 5, x: 10, y: 8, note: 'Into the front line.' },
      { turn: 7, x: 10, y: 6, note: "Charges von Kleiser's guns too early, alone, and loses half its men." },
      { turn: 9, x: 9, y: 5, note: 'Goes forward again, on the right of the cadets.' },
    ] },
    c_missouri: { track: [
      { turn: 1, x: 9, y: 11, note: 'Sixty-two men from Missouri, attached to the 62nd.' },
      { turn: 5, x: 9, y: 8, note: 'Ahead of the line, shooting the gunners.' },
      { turn: 7, x: 9, y: 7, note: 'Under the guns. Only a handful are left on their feet.' },
    ] },
    // ---- Confederate: Echols's brigade ----
    c_22va: { track: [
      { turn: 1, x: 10, y: 12, note: 'West of the pike, under Colonel Patton, because Echols is ill.' },
      { turn: 3, x: 11, y: 9, note: 'Past the town.' },
      { turn: 5, x: 11, y: 8, note: 'Beside the pike.' },
      { turn: 7, x: 11, y: 7, note: "Turns to fire into the side of Stahel's charge." },
      { turn: 10, x: 10, y: 5, note: 'Goes forward with the rest.' },
    ] },
    c_23va: { track: [
      { turn: 1, x: 14, y: 11, note: 'East of the pike.' },
      { turn: 4, x: 13, y: 8, note: 'Through the edge of the town.' },
      { turn: 7, x: 13, y: 8, note: 'Helps to stop the cavalry on the pike.' },
      { turn: 10, x: 13, y: 5, note: 'Up the pike.' },
    ] },
    c_26va: { track: [
      { turn: 1, x: 6, y: 13, note: 'In reserve, behind Wharton.' },
      { turn: 5, x: 4, y: 10, note: 'Follows on the left.' },
      { turn: 7, x: 5, y: 8, note: 'Put into the line where the 51st has broken.' },
      { turn: 9, x: 3, y: 6, note: 'Forward, by the river bluff.' },
    ] },
    c_vmi: { track: [
      { turn: 1, x: 8, y: 13, note: 'In reserve. A shell hits them as they come over the hill, and they close up as if on parade.' },
      { turn: 3, x: 8, y: 10, note: 'Three hundred yards behind the line.' },
      { turn: 7, x: 8, y: 8, note: 'Ordered into the gap, and divided around the Bushong house. Shipp is hit.' },
      { turn: 8, x: 8, y: 8, note: 'Behind the orchard fence, under Captain Henry Wise.' },
      { turn: 9, x: 7, y: 5, note: 'Across the plowed field, where the mud keeps some of their shoes.' },
      { turn: 10, x: 8, y: 4, note: "Among von Kleiser's guns. One of the cannon is theirs.", takes: true },
    ] },
    c_chapman: { track: [
      { turn: 1, x: 10, y: 14, note: "Opens from Shirley's Hill." },
      { turn: 4, x: 13, y: 10, note: 'Breckinridge takes the guns forward along the pike himself.' },
      { turn: 7, x: 13, y: 8, note: 'Double canister into the cavalry charge.' },
    ] },
    c_blain: { track: [
      { turn: 1, x: 12, y: 14, note: 'By the pike. Two of the guns are served by cadets.' },
      { turn: 4, x: 14, y: 10, note: 'Forward along the pike.' },
      { turn: 7, x: 14, y: 8, note: 'Fires on the cavalry charge.' },
    ] },
    c_mcclanahan: { uncertain: true, track: [
      { turn: 1, x: 16, y: 12, note: 'With Imboden, toward the creek.' },
      { turn: 5, x: 17, y: 8, note: "Fires across at the end of Sigel's line." },
    ] },
    c_18cav: { uncertain: true, track: [
      { turn: 1, x: 16, y: 12, note: 'East of the pike.' },
      { turn: 5, x: 17, y: 8, note: "Looks for a way round over Smith's Creek. The water is too high." },
    ] },
    // ---- Union: Moor's men ----
    u_18ct: { track: [
      { turn: 1, x: 6, y: 9, note: "On Manor's Hill, by itself." },
      { turn: 2, x: 9, y: 6, note: 'Ordered back.' },
      { turn: 4, x: 11, y: 5, note: 'On the left of the new line.' },
      { turn: 8, x: 12, y: 2, note: 'Goes to the rear.' },
    ] },
    u_123oh: { track: [
      { turn: 1, x: 8, y: 10, note: "On Manor's Hill." },
      { turn: 2, x: 11, y: 7, note: 'Ordered back.' },
      { turn: 4, x: 12, y: 5, note: 'On the left of the new line.' },
      { turn: 8, x: 12, y: 1, note: 'Goes to the rear.' },
    ] },
    u_wynkoop: { uncertain: true, track: [
      { turn: 1, x: 14, y: 9, note: 'Covers the way back from the town.' },
      { turn: 3, x: 14, y: 4, note: 'Behind the left.' },
      { turn: 7, x: 13, y: 6, note: "In Stahel's charge down the pike, in column, into the cannon." },
      { turn: 8, x: 13, y: 1, note: 'Back, much faster.' },
    ] },
    // ---- Union: Thoburn's brigade ----
    u_34ma: { track: [
      { turn: 1, x: 5, y: 4, note: 'On the hill. Lies down until the enemy is close.' },
      { turn: 8, x: 6, y: 5, note: "Counterattacks. Colonel Wells cannot make them hear him, and turns the color bearer around by the shoulder." },
      { turn: 9, x: 6, y: 3, note: 'The last to leave the line.' },
      { turn: 11, x: 7, y: 0, note: "Falls back to Rude's Hill." },
    ] },
    u_1wv: { track: [
      { turn: 1, x: 7, y: 4, note: 'In the middle of the line.' },
      { turn: 8, x: 8, y: 5, note: 'Counterattacks for a hundred yards, and comes back.' },
      { turn: 9, x: 8, y: 2, note: 'Gives way.' },
      { turn: 11, x: 9, y: 0, note: 'Sergeant Burns goes back for the flag, and gets the Medal of Honor for it.' },
    ] },
    u_54pa: { track: [
      { turn: 1, x: 10, y: 4, note: 'Beside the 1st West Virginia.' },
      { turn: 8, x: 10, y: 5, note: 'Counterattacks, and stays out longest, among some cedars. It loses 174 men.' },
      { turn: 10, x: 11, y: 1, note: 'Falls back.' },
    ] },
    u_12wv: { track: [
      { turn: 1, x: 6, y: 2, note: 'In reserve. New to this, and fires over the heads of the 34th Massachusetts.' },
      { turn: 10, x: 7, y: 0, note: 'Falls back.' },
    ] },
    u_carlin: { track: [
      { turn: 1, x: 3, y: 4, note: 'On the bluff, at the right end of the line.' },
      { turn: 9, x: 4, y: 1, note: 'Pulls out. Three of its guns are left in the mud.' },
    ] },
    u_snow: { track: [
      { turn: 1, x: 4, y: 3, note: 'Beside Carlin.' },
      { turn: 9, x: 6, y: 0, note: 'Gets all its guns away.' },
    ] },
    u_kleiser: { track: [
      { turn: 1, x: 8, y: 4, note: 'Six Napoleons in the middle of the line.' },
      { turn: 9, x: 9, y: 2, note: 'Pulls back, and leaves one gun to the cadets.' },
      { turn: 11, x: 11, y: 0, note: 'Away up the pike.' },
    ] },
    u_ewing: { uncertain: true, track: [
      { turn: 1, x: 13, y: 4, note: 'On the left, by the pike.' },
      { turn: 9, x: 13, y: 0, note: 'Falls back.' },
    ] },
    u_tibbits: { track: [
      { turn: 1, x: 14, y: 3, note: 'Behind the left.' },
      { turn: 7, x: 12, y: 6, note: 'Charges down the pike in column. Breckinridge has loaded his guns with double canister.' },
      { turn: 8, x: 12, y: 1, note: 'Back, much faster.' },
    ] },
    u_dupont: { track: [
      { turn: 7, x: 12, y: 1, note: 'Comes up without orders.' },
      { turn: 9, x: 11, y: 2, note: 'Covers the retreat, one pair of guns at a time.' },
      { turn: 11, x: 12, y: 0, note: "Back to the next rise, and fires again. It is why Sigel still has an army." },
    ] },
    u_116oh: { track: [{ turn: 9, x: 12, y: 0, note: "Was at Rude's Hill all along. Meets the others coming back." }] },
  },
};
