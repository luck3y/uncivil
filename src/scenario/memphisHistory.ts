// Where each boat really went at Memphis, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are
// approximations. The witnesses contradict each other more than usual, so much of the middle of the fight is
// a best guess. Main sources: Wikipedia's "First Battle of Memphis", "CSS General Beauregard", "CSS Colonel
// Lovell", "CSS General Earl Van Dorn" and "Charles Ellet Jr."

import type { ScenarioHistory } from '../engine/types';

export const MEMPHIS_HISTORY: ScenarioHistory = {
  times: ['5:30 AM', '5:40 AM', '5:50 AM', '6 AM', '6:10 AM', '6:20 AM', '6:30 AM', '6:40 AM', '6:50 AM', '7 AM', '7:15 AM', '7:30 AM'],
  ending: { turn: 10, winner: 'union', detail: 'Seven of the eight cottonclads are sunk or taken.' },
  units: {
    // ---- Union ----
    u_benton: { track: [
      { turn: 1, x: 10, y: 4, note: 'Drops down the river stern first with the other ironclads, in a line from bank to bank.' },
      { turn: 5, x: 11, y: 6, note: 'Fires at the Beauregard, whose boiler explodes.', sinks: 'c_beauregard' },
      { turn: 7, x: 11, y: 9, note: 'Follows the last of the cottonclads down past the city.' },
    ] },
    u_louisville: { uncertain: true, track: [{ turn: 1, x: 12, y: 4, note: 'In the line of ironclads, firing at long range.' }, { turn: 3, x: 10, y: 8, note: 'Closes in as the cottonclads scatter.' }, { turn: 6, x: 8, y: 11, sinks: 'c_bragg', note: 'Follows down past the city.' }] },
    u_carondelet: { uncertain: true, track: [{ turn: 1, x: 8, y: 4, note: 'In the line of ironclads, firing at long range.' }, { turn: 5, x: 9, y: 7, note: 'Her shells and the others set the Jeff Thompson on fire.', sinks: 'c_thompson' }] },
    u_cairo: { uncertain: true, track: [{ turn: 1, x: 14, y: 4, note: 'In the line of ironclads, firing at long range.' }, { turn: 6, x: 14, y: 8, note: 'Follows down past the city.' }] },
    u_stlouis: { uncertain: true, track: [{ turn: 1, x: 6, y: 4, note: 'In the line of ironclads, firing at long range.' }, { turn: 5, x: 6, y: 9, sinks: 'c_sumter', note: 'Follows down past the city.' }] },
    u_queen: { track: [
      { turn: 1, x: 13, y: 3, note: 'Tied up at the bank, she casts off at the sound of the first gun.' },
      { turn: 2, x: 12, y: 6, sinks: 'c_lovell', note: 'Passes through the ironclads at full speed and rams the Colonel Lovell, almost cutting her in two.' },
      { turn: 4, x: 6, y: 7, note: 'Rammed in turn, she loses a paddle wheel and runs aground in Arkansas. Ellet is shot in the knee.' },
    ] },
    u_monarch: { track: [
      { turn: 1, x: 15, y: 3, note: 'Follows the Queen of the West.' },
      { turn: 3, x: 11, y: 6, sinks: 'c_price', note: 'Goes for the General Price, which is badly damaged and ends up on the bank.' },
      { turn: 5, x: 12, y: 7, note: 'Rams the Beauregard as her boiler explodes, and picks up survivors.' },
      { turn: 6, x: 9, y: 10, sinks: 'c_rebel', note: 'Pushes the Little Rebel, already hit by the guns, onto the Arkansas shore.' },
    ] },
    u_lancaster: { track: [{ turn: 6, x: 12, y: 0, note: 'Misunderstood her orders, and took no part in the battle.' }] },
    u_switzerland: { track: [{ turn: 6, x: 14, y: 0, note: 'Misunderstood her orders, and took no part in the battle.' }] },

    // ---- Confederate ----
    c_thompson: { lostOn: 6, track: [
      { turn: 1, x: 9, y: 7, note: 'In the front row, as one of the slowest boats.' },
      { turn: 5, x: 8, y: 9, note: 'Set on fire by shells, she runs aground, and later blows up.' },
    ] },
    c_lovell: { lostOn: 3, track: [
      { turn: 1, x: 12, y: 7, note: 'In the front row. She steers for one of the rams, and at the last moment turns, or her engines fail.' },
    ] },
    c_beauregard: { lostOn: 6, track: [
      { turn: 1, x: 12, y: 8, note: 'In the second row.' },
      { turn: 4, x: 11, y: 7, note: 'She and the General Price both try to ram the Monarch, and by most accounts hit each other.' },
    ] },
    c_sumter: { lostOn: 9, uncertain: true, track: [
      { turn: 1, x: 9, y: 8, note: 'In the second row.' },
      { turn: 3, x: 8, y: 7, note: 'Rams the Queen of the West.' },
      { turn: 7, x: 6, y: 11, note: 'Badly damaged, she runs ashore in Arkansas and is captured.' },
    ] },
    c_bragg: { lostOn: 9, uncertain: true, track: [
      { turn: 1, x: 12, y: 9, note: 'In the third row.' },
      { turn: 6, x: 6, y: 12, note: 'Hit by shells, she runs aground and is captured.' },
    ] },
    c_vandorn: { track: [
      { turn: 1, x: 9, y: 9, note: 'In the third row, beside the General Bragg.' },
      { turn: 5, x: 10, y: 14, note: 'The only one to get away. She reaches the Yazoo River, and is burned there three weeks later so that she will not be captured.' },
    ] },
    c_price: { lostOn: 5, track: [
      { turn: 1, x: 10, y: 10, note: 'In the rear, as one of the fastest boats.' },
      { turn: 2, x: 11, y: 7, note: 'Sent forward with the Colonel Lovell against the rams.' },
    ] },
    c_rebel: { lostOn: 8, track: [
      { turn: 1, x: 11, y: 11, note: "Montgomery's own boat, with no fixed place in the rows." },
      { turn: 5, x: 9, y: 11, note: 'Hit by the ironclads. Montgomery gets ashore in Arkansas and away.' },
    ] },
  },
};
