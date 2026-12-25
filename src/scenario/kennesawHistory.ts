// Where each unit really went at Kennesaw Mountain, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a
// simplified map. The main fighting was over before eleven; the afternoon's turns are the armies lying in front of each other.
//
// Main sources: Wikipedia's "Battle of Kennesaw Mountain" and the orders of battle of the Atlanta campaign's first phase. Tracks
// marked `uncertain` tell a division's story along a guessed path.

import type { ScenarioHistory } from '../engine/types';

export const KENNESAW_HISTORY: ScenarioHistory = {
  times: [
    'June 27, 8 AM', 'June 27, 8:30 AM', 'June 27, 9 AM', 'June 27, 9:20 AM', 'June 27, 9:40 AM', 'June 27, 10 AM', 'June 27, 10:20 AM', 'June 27, 10:45 AM',
    'June 27, noon', 'June 27, 2 PM', 'June 27, 4 PM', 'June 27, 6 PM', 'June 27, night',
  ],
  ending: { turn: 13, winner: 'confederate', detail: 'Neither hill has been taken. In five days Sherman will go around.' },
  // The woods in front of the 1st Arkansas, with the Union wounded in them.
  fires: [
    { turn: 6, x: 9, y: 10 },
  ],
  units: {
    u_66il: { uncertain: true, track: [
      { turn: 1, x: 9, y: 3, note: 'Skirmishes at the foot of the mountain. A Henry costs three months of a private\'s pay.' },
    ] },
    c_signal: { uncertain: true, track: [
      { turn: 1, x: 12, y: 1, note: 'On the summit, with a view of the whole Union army. The Union signal officers have broken its code, and read along.' },
    ] },
    // ---- Union: McPherson ----
    u_force: { uncertain: true, track: [
      { turn: 1, x: 8, y: 1, note: "Blair's corps shows itself in front of the mountain, to keep the men on top from going anywhere else." },
      { turn: 3, x: 9, y: 1, note: 'Skirmishes among the trees at the foot of the slope.' },
      { turn: 8, x: 8, y: 1, note: 'Has made enough noise for one day.' },
    ] },
    u_scott: { uncertain: true, track: [
      { turn: 1, x: 8, y: 2, note: 'Moves up to the foot of the mountain.' },
      { turn: 3, x: 9, y: 2, note: 'Nobody expects it to climb.' },
      { turn: 8, x: 8, y: 2, note: 'Back to its trenches.' },
    ] },
    u_walcutt: { track: [
      { turn: 1, x: 8, y: 4, note: 'In column, facing the gap between Little Kennesaw and Pigeon Hill.' },
      { turn: 2, x: 10, y: 4, note: 'Climbs through thickets, over rocks the size of wagons.' },
      { turn: 6, x: 9, y: 4, note: 'Logan calls his men back to the edge of the gorge.' },
    ] },
    u_gsmith: { track: [
      { turn: 1, x: 8, y: 5, note: 'The middle of the three brigades.' },
      { turn: 2, x: 10, y: 5, note: "A few reach the felled trees in front of Cockrell's Missourians. The rest lie down behind whatever there is." },
      { turn: 6, x: 9, y: 5, note: 'Pulled back, and digs in.' },
    ] },
    u_lightburn: { track: [
      { turn: 1, x: 8, y: 6, note: 'South of the road, with a swamp to cross.' },
      { turn: 2, x: 10, y: 7, note: 'Wades through it knee-deep, and overruns the rifle pits of the 63rd Georgia. The main works stop it.' },
      { turn: 6, x: 9, y: 7, note: 'Falls back to the woods.' },
    ] },
    u_xvguns: { track: [{ turn: 1, x: 7, y: 5, note: 'Part of the two hundred guns that begin the day.' }] },
    // ---- Union: Thomas ----
    u_wagner: { track: [
      { turn: 1, x: 7, y: 8, note: 'A column one regiment wide and very deep.' },
      { turn: 3, x: 10, y: 8, note: 'Gets through the undergrowth to the sharpened stakes, and no farther.' },
      { turn: 7, x: 8, y: 8, note: 'Back where it began.' },
    ] },
    u_harker: { track: [
      { turn: 1, x: 7, y: 9, note: 'Waits for the signal, half an hour late.' },
      { turn: 3, x: 10, y: 10, note: "Charges Vaughan's Tennesseans, and is thrown back." },
      { turn: 5, x: 10, y: 10, note: 'Charges again. Harker, on horseback, is mortally wounded.' },
      { turn: 7, x: 8, y: 10, note: 'Comes back under its next officer.' },
    ] },
    u_kimball: { track: [
      { turn: 1, x: 5, y: 9, note: 'In support, behind Wagner.' },
      { turn: 4, x: 10, y: 9, note: "Goes in against Cleburne's men." },
      { turn: 7, x: 8, y: 9, note: 'Called off.' },
    ] },
    u_bridges: { track: [{ turn: 1, x: 7, y: 10, note: 'Shells the works for an hour, and stops when the infantry gets close.' }] },
    u_mccook: { track: [
      { turn: 1, x: 7, y: 11, note: 'McCook has recited them a poem.' },
      { turn: 3, x: 10, y: 11, note: 'Down the slope, over the creek, through a wheat field and up to the wall. McCook is shot on top of it, and Harmon, who takes over, a few minutes later.' },
      { turn: 8, x: 10, y: 11, note: 'Too close to go back. The men dig in where they are, a few yards from the angle, and stay for days.' },
    ] },
    u_mitchell: { track: [
      { turn: 1, x: 7, y: 12, note: "On McCook's right." },
      { turn: 3, x: 10, y: 12, note: 'Reaches the works, and fights over them with stones and fists.' },
      { turn: 8, x: 10, y: 12, note: 'Digs in under the enemy\'s wall.' },
    ] },
    u_morgan: { track: [
      { turn: 1, x: 6, y: 12, note: "The reserve of Davis's division, waiting for a cheer from the works. It never comes." },
    ] },
    u_barnett: { track: [{ turn: 1, x: 6, y: 11, note: "Fires over the heads of Davis's men." }] },
    u_kirby: { uncertain: true, track: [
      { turn: 4, x: 5, y: 9, note: "Stanley's division, sent up behind Newton to go through the hole." },
      { turn: 7, x: 6, y: 9, note: 'There is no hole.' },
    ] },
    u_grose: { uncertain: true, track: [
      { turn: 4, x: 4, y: 10, note: 'In support.' },
    ] },
    u_candy: { track: [
      { turn: 5, x: 5, y: 13, note: "Geary's division moves up on the right of Davis, but does not join his attack." },
      { turn: 7, x: 7, y: 14, note: 'Takes some of the rifle pits in front of it.' },
    ] },
    u_phjones: { uncertain: true, track: [
      { turn: 5, x: 4, y: 14, note: 'With Geary.' },
      { turn: 7, x: 6, y: 13, note: 'Covers the right of the attack.' },
    ] },

    // ---- Confederate: Loring ----
    c_adams: { track: [{ turn: 1, x: 11, y: 0, note: 'On top of the big mountain, with the best view in Georgia.' }] },
    c_tscott: { track: [{ turn: 1, x: 11, y: 1, note: "Watches Blair's men at the foot of the slope." }] },
    c_featherston: { track: [{ turn: 1, x: 11, y: 2, note: "Loring's old division. Featherston leads it while Loring has the corps." }] },
    c_ector: { track: [{ turn: 1, x: 11, y: 3, note: 'On Little Kennesaw.' }] },
    c_sears: { track: [{ turn: 1, x: 11, y: 4, note: 'Fires down into the gorge at Walcutt.' }] },
    c_cockrell: { track: [
      { turn: 1, x: 11, y: 5, note: 'Pigeon Hill. The Missourians have piled up rocks for a wall.' },
      { turn: 3, x: 11, y: 5, note: 'They shoot straight down at the men below, and roll down the rocks as well.' },
    ] },
    c_guibor: { track: [{ turn: 1, x: 12, y: 4, note: 'Hauled up by hand, in the dark. The crews had to lower their aim so far that some guns could not be used.' }] },
    c_mercer: { track: [
      { turn: 1, x: 11, y: 6, note: 'Across the Burnt Hickory Road. Its 63rd Georgia is out in the rifle pits.' },
      { turn: 3, x: 11, y: 6, note: 'The 63rd stays in the pits too long, and is beaten in hand-to-hand fighting.' },
    ] },
    c_gist: { track: [{ turn: 1, x: 11, y: 7, note: "In Walker's line." }] },
    c_stevens: { uncertain: true, track: [{ turn: 1, x: 13, y: 6, note: 'In reserve.' }] },
    // ---- Confederate: Hardee ----
    c_lowrey: { track: [{ turn: 1, x: 11, y: 8, note: "Cleburne's division, behind logs and sharpened stakes." }] },
    c_govan: { track: [
      { turn: 1, x: 11, y: 9, note: "Next to Cheatham's men." },
      { turn: 6, x: 11, y: 9, note: 'The woods in front of the 1st Arkansas are burning. Colonel Martin stops the shooting until the Union wounded are out.' },
    ] },
    c_vaughan: { track: [
      { turn: 1, x: 11, y: 10, note: 'North of the angle.' },
      { turn: 3, x: 11, y: 10, note: 'Beats off Harker twice.' },
    ] },
    c_maney: { track: [
      { turn: 1, x: 11, y: 11, note: 'In the angle itself. The 1st and 27th Tennessee, side by side, have the point of it.' },
      { turn: 4, x: 11, y: 11, note: 'Fights over the top of the wall. Sam Watkins thinks that it is the hottest place in the whole war.' },
    ] },
    c_angleguns: { track: [
      { turn: 1, x: 12, y: 11, note: 'Hidden behind brush, and silent.' },
      { turn: 3, x: 12, y: 11, note: 'Uncovered, and firing canister into the sides of the columns.' },
    ] },
    c_carter: { track: [{ turn: 1, x: 12, y: 12, note: 'South of the angle, where the line bends back.' }] },
    c_strahl: { uncertain: true, track: [{ turn: 1, x: 12, y: 13, note: "The end of Cheatham's line." }] },
  },
};
