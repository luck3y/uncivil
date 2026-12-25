// Where each unit really went at Fort Wagner on the evening of July 18, 1863, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations. North is to the
// left. Main source: Wikipedia's "Second Battle of Fort Wagner". Tracks marked `uncertain` follow a guessed path: it was dark, and
// nobody who was there agreed about who had been next to whom.

import type { ScenarioHistory } from '../engine/types';

export const FORT_WAGNER_HISTORY: ScenarioHistory = {
  times: [
    'July 18, 7:45 PM', 'July 18, 7:55 PM', 'July 18, 8:05 PM', 'July 18, 8:15 PM', 'July 18, 8:30 PM', 'July 18, 8:45 PM', 'July 18, 9 PM', 'July 18, 9:15 PM',
    'July 18, 9:30 PM', 'July 18, 9:45 PM', 'July 18, 10 PM',
  ],
  ending: { turn: 11, winner: 'confederate', detail: 'The last men in the bastion have been killed or captured. Battery Wagner has held.' },
  units: {
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 17, y: 5, note: 'With axes, to cut the way through the ditch. After tonight they will dig their way to the fort instead, and it takes them seven weeks.' },
    ] },
    u_mortars: { uncertain: true, track: [
      { turn: 1, x: 17, y: 8, note: 'Ten-inch mortars. They have fired all day, and nearly everybody in the fort is alive under the sand.' },
    ] },
    // ---- Union: Strong ----
    u_54right: { track: [
      { turn: 1, x: 11, y: 6, note: 'At the double, up the beach. At 150 yards every gun in the fort opens.' },
      { turn: 3, x: 9, y: 6, note: 'Through the moat and up the wall. Colonel Shaw is killed on top of it.' },
      { turn: 5, x: 13, y: 6, note: 'Driven back, and led by Captain Emilio, the youngest captain it has.' },
      { turn: 7, x: 17, y: 6, note: 'Takes what is left of itself to the rifle pits.' },
    ] },
    u_54left: { track: [
      { turn: 1, x: 11, y: 7, note: 'Beside the right wing. Some of it is pushed into the edge of the marsh.' },
      { turn: 3, x: 9, y: 7, note: 'Fights hand to hand at the wall. Carney has the flag.' },
      { turn: 5, x: 13, y: 7, note: 'Falls back. Hallowell and Lewis Douglass are wounded.' },
      { turn: 7, x: 17, y: 7, note: 'Carney gets the flag home, with four wounds.' },
    ] },
    u_6ct: { track: [
      { turn: 1, x: 13, y: 5, note: 'Second in line, along the water.' },
      { turn: 3, x: 9, y: 5, note: 'Climbs into the corner where the 31st North Carolina should be.' },
      { turn: 9, x: 12, y: 5, note: 'Colonel Chatfield is mortally wounded. A few get back.' },
    ] },
    u_48ny: { track: [
      { turn: 1, x: 14, y: 5, note: 'Behind the 6th Connecticut.' },
      { turn: 4, x: 9, y: 4, note: 'Into the same corner. In the dark some of it is fired on by its own side.' },
      { turn: 9, x: 13, y: 5, note: 'What is left comes back down the beach.' },
    ] },
    u_3nh: { uncertain: true, track: [
      { turn: 1, x: 16, y: 5, note: 'Third in the column.' },
      { turn: 4, x: 11, y: 5, note: 'Stopped by canister from three howitzers in front of the wall.' },
      { turn: 7, x: 16, y: 5, note: 'Goes back. General Strong is mortally wounded while he rallies the men.' },
    ] },
    u_9me: { uncertain: true, track: [
      { turn: 1, x: 17, y: 6, note: 'Toward the end of the column.' },
      { turn: 4, x: 12, y: 6, note: 'Breaks up under the canister.' },
      { turn: 6, x: 18, y: 6, note: 'Back where it began.' },
    ] },
    u_76pa: { uncertain: true, track: [
      { turn: 1, x: 16, y: 6, note: 'It lost half its men here a week ago.' },
      { turn: 4, x: 12, y: 7, note: 'Lies down on the sand.' },
      { turn: 6, x: 18, y: 7, note: 'Falls back.' },
    ] },
    u_siege1: { track: [{ turn: 1, x: 15, y: 7, note: 'Has fired since morning, and stops when the infantry goes in.' }] },
    u_siege2: { track: [{ turn: 1, x: 16, y: 8, note: 'The same. The sand has swallowed most of it.' }] },
    u_ironsides: { track: [
      { turn: 1, x: 11, y: 2, note: 'Eight hours of broadsides.' },
      { turn: 3, x: 13, y: 1, note: 'It is too dark to tell friends from enemies, and the ships cease fire.' },
    ] },
    u_montauk: { track: [
      { turn: 1, x: 9, y: 2, note: 'Three hundred yards from the wall, with five other monitors.' },
      { turn: 3, x: 11, y: 1, note: 'Ceases fire.' },
    ] },
    // ---- Union: Putnam ----
    u_7nh: { track: [
      { turn: 4, x: 14, y: 5, note: 'Putnam brings his brigade up without waiting for orders.' },
      { turn: 6, x: 9, y: 5, note: 'Some of it gets into the bastion. Putnam is killed there.' },
      { turn: 10, x: 14, y: 5, note: 'Out again, for those who can.' },
    ] },
    u_62oh: { track: [
      { turn: 4, x: 14, y: 6, note: 'Follows the 7th New Hampshire.' },
      { turn: 6, x: 9, y: 6, note: 'One or two hundred Ohioans reach the bastion.' },
      { turn: 10, x: 14, y: 6, note: 'Driven out.' },
    ] },
    u_67oh: { track: [
      { turn: 4, x: 13, y: 5, note: 'Up the beach.' },
      { turn: 6, x: 9, y: 4, note: 'Holds on in the corner for about an hour.' },
      { turn: 10, x: 13, y: 5, note: 'Colonel Voris is shot, and the men come back.' },
    ] },
    u_100ny: { uncertain: true, track: [
      { turn: 4, x: 13, y: 6, note: 'The last regiment of the attack.' },
      { turn: 6, x: 11, y: 6, note: 'Gets as far as the moat. In the dark it fires into the men in front.' },
      { turn: 8, x: 16, y: 6, note: 'Falls back.' },
    ] },
    // ---- Confederate ----
    c_51nc: { track: [{ turn: 1, x: 8, y: 7, note: 'In the middle of the wall within minutes. It fires straight into the 54th.' }] },
    c_51left: { track: [{ turn: 1, x: 8, y: 6, note: 'Left of the gate, and firing sideways into the men who get into the empty corner.' }] },
    c_chreserve: { uncertain: true, track: [{ turn: 1, x: 7, y: 8, note: 'Behind the wall.' }, { turn: 5, x: 7, y: 6, note: 'Two charges at the lost corner. The officers in front are shot both times.' }] },
    c_charleston: { track: [{ turn: 1, x: 8, y: 9, note: 'On the right, firing across the front of the wall.' }] },
    c_31nc: { track: [
      { turn: 1, x: 5, y: 6, note: 'Stays in the bombproof.' },
      { turn: 7, x: 6, y: 6, note: 'Some of it comes out at last.' },
    ] },
    c_southface: { track: [{ turn: 1, x: 8, y: 8, note: 'Guns that had been buried in sand to protect them are dug out in time.' }] },
    c_seaface: { track: [{ turn: 1, x: 6, y: 4, note: 'Faces the ships.' }] },
    c_creekguns: { track: [{ turn: 1, x: 8, y: 10, note: 'Outside the wall, firing along the front of it.' }] },
    c_32ga: { track: [
      { turn: 7, x: 3, y: 5, note: 'Over from Charleston by boat, and at a run down the island.' },
      { turn: 9, x: 7, y: 5, note: 'Sweeps the bastion. That is the end of it.' },
    ] },
  },
};
