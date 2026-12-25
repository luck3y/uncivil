// Where each unit really went at Stones River, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Stones River" and its orders of battle, with
// a few well-known details from general histories. Four days are squeezed into 14
// turns, so most of the turns show the first day. Places and times of single
// brigades are only roughly right, and the less certain ones are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const STONES_RIVER_HISTORY: ScenarioHistory = {
  times: [
    'December 31, 6 AM', 'December 31, 7 AM', 'December 31, 8 AM', 'December 31, 9 AM', 'December 31, 10 AM', 'December 31, 11 AM', 'December 31, 1 PM',
    'December 31, 3 PM', 'December 31, 4 PM', 'January 1', 'January 2, noon', 'January 2, 4 PM', 'January 2, 4:45 PM', 'January 3',
  ],
  units: {
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 7, y: 14, note: 'Behind the left. Every house in Murfreesboro is going to be a hospital.' },
      { turn: 6, x: 8, y: 12, note: 'Among Polk\'s wounded.' },
    ] },
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 11, y: 3, note: 'Near the turnpike, where the hospital tents go up.' },
    ] },
    u_pioneers: { uncertain: true, track: [
      { turn: 1, x: 14, y: 2, note: 'Gets the ford ready for Van Cleve\'s men, who cross at dawn and are called back an hour later.' },
      { turn: 5, x: 9, y: 3, note: 'With the rest of the brigade on the turnpike.' },
    ] },
    // ---- Union: McCook ----
    u_willich: { track: [
      { turn: 1, x: 5, y: 10, note: 'Surprised at breakfast. General Willich rides into the Confederates, and takes them for his own men.' },
      { turn: 2, x: 5, y: 9, note: 'Running.' },
      { turn: 4, x: 5, y: 5, note: 'Through the cedars to the pike.' },
      { turn: 6, x: 6, y: 3, note: 'Rallied by the pike. His regiments still fight in the afternoon.' },
    ] },
    u_kirk: { track: [
      { turn: 1, x: 6, y: 10, note: 'Out in front, with the guns. The horses have just gone for water. Kirk is mortally wounded.' },
      { turn: 2, x: 6, y: 8, note: 'Broken in ten minutes.' },
      { turn: 4, x: 6, y: 5, note: 'In the cedars.' },
      { turn: 6, x: 6, y: 2, note: 'Behind the pike.' },
    ] },
    u_baldwin: { track: [
      { turn: 1, x: 5, y: 8, note: 'In reserve. He has a quarter of an hour to form up.' },
      { turn: 3, x: 6, y: 6, note: 'Holds for a while at a rail fence.' },
      { turn: 5, x: 7, y: 3, note: 'Back at the pike.' },
    ] },
    u_post: { track: [
      { turn: 1, x: 6, y: 11, note: 'Turns to the right to meet them.' },
      { turn: 3, x: 7, y: 7, note: 'Holds, and then falls back.' },
      { turn: 5, x: 7, y: 5, note: 'In the cedars.' },
      { turn: 7, x: 7, y: 2, note: 'Behind the pike.' },
    ] },
    u_carlin: { track: [
      { turn: 1, x: 7, y: 10, note: 'Holds longer than his neighbors.' },
      { turn: 3, x: 8, y: 7, note: "Colonel Carlin's horse is shot, and he goes back on foot." },
      { turn: 5, x: 8, y: 5, note: 'In the cedars.' },
      { turn: 7, x: 8, y: 2, note: 'Behind the pike.' },
    ] },
    u_sill: { track: [
      { turn: 1, x: 8, y: 10, note: "Awake since four o'clock." },
      { turn: 2, x: 8, y: 10, note: "Throws back the first attack. Sill is killed, wearing Sheridan's coat, which he took by mistake last night." },
      { turn: 3, x: 8, y: 8, note: 'Turns to face the other way.' },
      { turn: 6, x: 9, y: 3, note: 'Out of ammunition.' },
      { turn: 8, x: 9, y: 3, note: 'Beside the pike.' },
    ] },
    u_schaefer: { track: [
      { turn: 1, x: 9, y: 9, note: 'In the rocks and cedars.' },
      { turn: 3, x: 9, y: 8, note: 'Three attacks in an hour.' },
      { turn: 6, x: 10, y: 4, note: 'Out of ammunition. Schaefer is killed in the next fight, by the railroad.' },
    ] },
    u_roberts: { track: [
      { turn: 1, x: 10, y: 9, note: 'In front of the Wilkinson Pike.' },
      { turn: 3, x: 9, y: 7, note: 'The corner of the line. Roberts is killed here.' },
      { turn: 6, x: 11, y: 4, note: 'Marches out with bayonets and empty boxes.' },
    ] },
    u_houghtaling: { track: [
      { turn: 1, x: 8, y: 9, note: 'With Sheridan.' },
      { turn: 3, x: 9, y: 6, note: 'All of the horses are shot.' },
      { turn: 6, x: 10, y: 3, note: 'Most of the guns stay in the cedars.' },
    ] },
    u_zahm: { uncertain: true, track: [
      { turn: 1, x: 3, y: 9, note: 'On the far right.' },
      { turn: 3, x: 4, y: 5, note: 'Pushed back by Wharton.' },
      { turn: 6, x: 4, y: 2, note: 'Protects the wagons.' },
    ] },

    // ---- Union: Thomas ----
    u_miller: { track: [
      { turn: 1, x: 11, y: 9, note: 'Beside Sheridan.' },
      { turn: 4, x: 10, y: 8, note: 'Attacked from three sides.' },
      { turn: 6, x: 11, y: 5, note: 'Cuts his way out.' },
      { turn: 12, x: 13, y: 4, note: 'Runs to the ford.' },
      { turn: 13, x: 15, y: 3, note: 'Wades through the river after the Confederates, without waiting for an order.' },
      { turn: 14, x: 17, y: 3, note: 'On the other side.' },
    ] },
    u_stanley: { track: [
      { turn: 1, x: 12, y: 10, note: 'On the edge of the cedars.' },
      { turn: 5, x: 11, y: 8, note: 'Surrounded, and fights his way out.' },
      { turn: 6, x: 11, y: 6, note: 'By the pike.' },
      { turn: 11, x: 12, y: 4, note: 'To the left, behind the guns.' },
      { turn: 12, x: 13, y: 3, note: 'Runs to the ford.' },
      { turn: 13, x: 14, y: 3, note: 'Over the river with Miller.' },
      { turn: 14, x: 15, y: 3, note: 'On the hill.' },
    ] },
    u_shepherd: { track: [
      { turn: 1, x: 11, y: 6, note: 'The regulars, in reserve.' },
      { turn: 3, x: 10, y: 6, note: 'Into the cedars, to win some time.' },
      { turn: 5, x: 9, y: 5, note: 'Twenty minutes cost them six hundred men.' },
      { turn: 7, x: 9, y: 5, note: 'On the pike.' },
    ] },
    u_scribner: { track: [
      { turn: 1, x: 10, y: 5, note: 'In reserve.' },
      { turn: 3, x: 8, y: 6, note: 'Into the cedars.' },
      { turn: 5, x: 8, y: 6, note: 'Back to the guns.' },
    ] },
    u_loomis: { track: [
      { turn: 1, x: 11, y: 5, note: 'In reserve.' },
      { turn: 3, x: 10, y: 5, note: 'On the high ground by the pike.' },
      { turn: 6, x: 10, y: 5, note: 'Fires over the heads of the men who come running out of the woods.' },
    ] },
    u_morton: { track: [
      { turn: 1, x: 8, y: 3, note: 'Men with axes, who build roads.' },
      { turn: 4, x: 8, y: 4, note: 'Today they have muskets. They hold the pike.' },
    ] },

    // ---- Union: Crittenden ----
    u_cruft: { track: [
      { turn: 1, x: 13, y: 10, note: 'In front.' },
      { turn: 4, x: 13, y: 9, note: 'Back behind Hazen.' },
      { turn: 7, x: 12, y: 7, note: 'In the second line.' },
    ] },
    u_hazen: { track: [
      { turn: 1, x: 14, y: 9, note: 'In an open field.' },
      { turn: 3, x: 14, y: 8, note: 'In the Round Forest. The only brigade that never leaves its place all day.' },
      { turn: 9, x: 14, y: 8, note: "Four attacks. They call it Hell's Half-Acre. His men build a monument here six months later, the first one of the war." },
    ] },
    u_grose: { track: [
      { turn: 1, x: 13, y: 8, note: 'Behind Hazen.' },
      { turn: 5, x: 14, y: 7, note: 'Faces both ways.' },
      { turn: 11, x: 14, y: 4, note: 'By the ford.' },
      { turn: 12, x: 15, y: 4, note: 'Across the river, to help Beatty.' },
      { turn: 13, x: 15, y: 5, note: 'Holds the bank.' },
      { turn: 14, x: 15, y: 4, note: 'On the hill.' },
    ] },
    u_wagner: { track: [
      { turn: 1, x: 15, y: 8, note: 'Between the forest and the river.' },
      { turn: 8, x: 15, y: 7, note: "Charges Breckinridge's men, who come in pieces." },
    ] },
    u_harker: { track: [
      { turn: 1, x: 14, y: 5, note: 'Ready to cross the river.' },
      { turn: 3, x: 11, y: 3, note: 'Sent to the right at a run.' },
      { turn: 5, x: 7, y: 4, note: 'Holds the end of the line.' },
    ] },
    u_sbeatty: { track: [
      { turn: 1, x: 16, y: 3, note: 'Crosses the river to attack. Bragg has been quicker.' },
      { turn: 2, x: 15, y: 3, note: 'Called back. Rosecrans comes himself. "Will you hold this road?" "I will try, sir." "Will you hold it?" "I will die right here!" "Will you hold it?" "Yes, sir!"' },
      { turn: 4, x: 12, y: 3, note: 'Behind the pike.' },
      { turn: 5, x: 9, y: 4, note: 'Throws Cleburne back.' },
      { turn: 8, x: 10, y: 2, note: 'Out of the line again.' },
      { turn: 9, x: 12, y: 3, note: 'Back to the ford.' },
      { turn: 10, x: 15, y: 3, note: "Over the river on New Year's Day." },
      { turn: 11, x: 17, y: 3, note: 'On the hill.' },
      { turn: 12, x: 18, y: 3, note: 'Breckinridge comes with five thousand men.' },
      { turn: 13, x: 16, y: 3, note: 'Back through the river. The guns have a clear view now.' },
      { turn: 14, x: 16, y: 3, note: 'Back through the river again. The hill can wait until tomorrow.' },
    ] },
    u_fyffe: { track: [
      { turn: 1, x: 14, y: 3, note: 'Behind Beatty.' },
      { turn: 4, x: 13, y: 3, note: 'On the right.' },
      { turn: 5, x: 10, y: 3, note: 'On the right.' },
      { turn: 6, x: 8, y: 3, note: 'Past the end of the line, and beaten back.' },
      { turn: 7, x: 6, y: 4, note: 'Behind the pike.' },
      { turn: 11, x: 12, y: 3, note: 'Back to the ford.' },
    ] },
    u_mendenhall: { track: [
      { turn: 1, x: 13, y: 6, note: 'By the pike.' },
      { turn: 4, x: 12, y: 6, note: 'In the middle of the half circle.' },
      { turn: 8, x: 12, y: 6, note: 'Fifty guns together stop Breckinridge at the Round Forest.' },
      { turn: 11, x: 14, y: 5, note: 'Back to the river.' },
      { turn: 12, x: 14, y: 2, note: 'Fifty-eight guns on one hill above the ford.' },
      { turn: 13, x: 14, y: 2, note: 'A hundred shots a minute. It is over in less than an hour.' },
    ] },

    // ---- Confederate: Hardee ----
    c_rains: { track: [
      { turn: 1, x: 3, y: 11, note: 'Out of the mist in six lines, without a sound.' },
      { turn: 3, x: 4, y: 8, note: 'Follows too far to the left.' },
      { turn: 5, x: 4, y: 6, note: 'In the cedars.' },
      { turn: 6, x: 5, y: 6, note: 'Rains is killed, shot through the heart.' },
      { turn: 8, x: 6, y: 7, note: 'Out of ammunition.' },
      { turn: 13, x: 5, y: 9, note: 'Waits.' },
      { turn: 14, x: 5, y: 10, note: 'The army leaves at night, in the rain.' },
    ] },
    c_ector: { track: [
      { turn: 1, x: 4, y: 12, note: 'His Texans are in the Union camp before the coffee boils.' },
      { turn: 3, x: 4, y: 7, note: 'Two miles, at a run.' },
      { turn: 5, x: 5, y: 7, note: 'In front of the pike, and alone.' },
      { turn: 6, x: 6, y: 6, note: 'The massed guns stop them.' },
      { turn: 13, x: 5, y: 8, note: 'Waits.' },
      { turn: 14, x: 5, y: 8, note: 'Away.' },
    ] },
    c_mcnair: { track: [
      { turn: 1, x: 5, y: 12, note: 'With Ector.' },
      { turn: 3, x: 5, y: 10, note: 'Goes on.' },
      { turn: 5, x: 6, y: 8, note: 'In the cedars.' },
      { turn: 14, x: 6, y: 10, note: 'Away.' },
    ] },
    c_liddell: { track: [
      { turn: 1, x: 3, y: 13, note: 'Fills the gap that McCown has left.' },
      { turn: 3, x: 4, y: 9, note: 'Straight on.' },
      { turn: 5, x: 5, y: 8, note: 'Through the Union hospital.' },
      { turn: 6, x: 5, y: 7, note: 'Closest of all to the pike. The wagons are in sight.' },
      { turn: 7, x: 5, y: 7, note: 'Back, with nobody to support him.' },
      { turn: 14, x: 4, y: 9, note: 'Away.' },
    ] },
    c_johnson: { track: [
      { turn: 1, x: 5, y: 13, note: 'In the second line, which is now the first one.' },
      { turn: 3, x: 6, y: 9, note: 'Against Post.' },
      { turn: 5, x: 7, y: 8, note: 'In the cedars.' },
      { turn: 6, x: 7, y: 7, note: 'In sight of the pike, and then his men suddenly run. He never finds out why.' },
      { turn: 7, x: 7, y: 8, note: 'Back.' },
      { turn: 13, x: 7, y: 9, note: 'Waits.' },
      { turn: 14, x: 7, y: 11, note: 'Away.' },
    ] },
    c_lpolk: { track: [
      { turn: 1, x: 6, y: 13, note: "The bishop's nephew." },
      { turn: 3, x: 7, y: 11, note: 'Against Carlin.' },
      { turn: 5, x: 8, y: 9, note: 'Around the back of Sheridan.' },
      { turn: 7, x: 8, y: 7, note: 'In the cedars.' },
      { turn: 13, x: 8, y: 9, note: 'Waits.' },
      { turn: 14, x: 8, y: 9, note: 'Away.' },
    ] },
    c_wharton: { track: [
      { turn: 1, x: 1, y: 11, note: 'Around the end of the line.' },
      { turn: 3, x: 2, y: 7, note: 'Captures a whole battery, and hundreds of wagons.' },
      { turn: 5, x: 4, y: 4, note: 'In the rear of the Union army.' },
      { turn: 7, x: 3, y: 6, note: 'Driven off.' },
    ] },
    c_darden: { uncertain: true, track: [
      { turn: 1, x: 4, y: 13, note: 'Follows.' },
      { turn: 4, x: 4, y: 10, note: 'Into the fields.' },
    ] },

    // ---- Confederate: Polk ----
    c_loomis: { track: [
      { turn: 1, x: 8, y: 11, note: 'First against Sill.' },
      { turn: 2, x: 8, y: 12, note: 'Thrown back. Loomis is hit by a falling branch.' },
      { turn: 4, x: 8, y: 10, note: 'Again.' },
    ] },
    c_manigault: { track: [
      { turn: 1, x: 9, y: 11, note: 'Against Sheridan.' },
      { turn: 2, x: 9, y: 12, note: 'Back.' },
      { turn: 4, x: 9, y: 10, note: 'Again. Two batteries shoot at him from two sides.' },
      { turn: 7, x: 10, y: 8, note: 'In the Slaughter Pen.' },
    ] },
    c_vaughan: { track: [
      { turn: 1, x: 8, y: 13, note: 'Second line.' },
      { turn: 3, x: 8, y: 11, note: "His turn. Every horse in one regiment's staff is shot." },
      { turn: 5, x: 7, y: 10, note: 'Again.' },
      { turn: 7, x: 9, y: 8, note: 'Through the cedars.' },
    ] },
    c_anderson: { track: [
      { turn: 1, x: 11, y: 13, note: 'Waits.' },
      { turn: 3, x: 11, y: 11, note: 'Over open fields, against the guns.' },
      { turn: 5, x: 11, y: 10, note: 'A Mississippi regiment loses half its men.' },
      { turn: 7, x: 11, y: 8, note: 'Takes the guns, and the cedars.' },
    ] },
    c_stewart: { track: [
      { turn: 1, x: 11, y: 14, note: 'Waits.' },
      { turn: 4, x: 11, y: 12, note: 'Behind Anderson.' },
      { turn: 6, x: 10, y: 10, note: 'Into the cedars.' },
      { turn: 8, x: 10, y: 7, note: 'As far as the edge of the woods, and no farther.' },
    ] },
    c_chalmers: { track: [
      { turn: 1, x: 14, y: 12, note: 'In a shallow ditch for two days, without a fire.' },
      { turn: 5, x: 14, y: 11, note: 'Straight at the Round Forest. Chalmers is hit in the head.' },
      { turn: 6, x: 13, y: 12, note: 'Back.' },
    ] },
    c_donelson: { track: [
      { turn: 1, x: 14, y: 13, note: 'Waits.' },
      { turn: 7, x: 14, y: 10, note: 'Against Hazen. One regiment loses two men out of three.' },
      { turn: 8, x: 12, y: 10, note: 'Some get through to the cedars.' },
      { turn: 9, x: 13, y: 11, note: 'Back.' },
    ] },
    c_robertson: { uncertain: true, track: [
      { turn: 1, x: 12, y: 13, note: 'Waits.' },
      { turn: 4, x: 12, y: 12, note: 'Shells the cedars.' },
      { turn: 11, x: 18, y: 10, note: 'Over the river, to help Breckinridge.' },
    ] },

    // ---- Confederate: Breckinridge ----
    c_hanson: { track: [
      { turn: 1, x: 18, y: 7, note: "On Wayne's Hill, watching the river." },
      { turn: 11, x: 18, y: 6, note: 'Ordered to attack.' },
      { turn: 12, x: 18, y: 5, note: '"Murder", says Breckinridge. Hanson wants to go and shoot Bragg. They go anyway.' },
      { turn: 13, x: 18, y: 4, note: 'Takes the hill in half an hour, and runs after them down to the ford. Hanson is mortally wounded.' },
      { turn: 14, x: 19, y: 6, note: 'Back. One man out of three is missing.' },
    ] },
    c_palmer: { track: [
      { turn: 1, x: 19, y: 6, note: 'Sees an attack that is not there.' },
      { turn: 8, x: 19, y: 8, note: 'Too late, over the ford.' },
      { turn: 9, x: 18, y: 9, note: 'Fourth attack on the Round Forest.' },
      { turn: 10, x: 19, y: 8, note: 'Back over the river.' },
      { turn: 11, x: 20, y: 6, note: 'To the hill again.' },
      { turn: 12, x: 20, y: 5, note: "On Hanson's right." },
      { turn: 13, x: 19, y: 5, note: 'On the hill, in front of all those guns.' },
      { turn: 14, x: 20, y: 7, note: 'Back.' },
    ] },
    c_adams: { track: [
      { turn: 1, x: 19, y: 8, note: 'Waits.' },
      { turn: 7, x: 17, y: 8, note: 'Over the river at last.' },
      { turn: 8, x: 15, y: 9, note: 'Alone against the Round Forest.' },
      { turn: 9, x: 16, y: 10, note: 'Thrown back.' },
      { turn: 11, x: 18, y: 8, note: 'Over the river.' },
      { turn: 13, x: 18, y: 6, note: 'Second line.' },
      { turn: 14, x: 19, y: 8, note: 'Back.' },
    ] },
    c_cobb: { uncertain: true, track: [
      { turn: 1, x: 18, y: 6, note: "On Wayne's Hill." },
      { turn: 11, x: 19, y: 7, note: 'Makes room.' },
      { turn: 12, x: 19, y: 4, note: 'Follows the Orphans.' },
      { turn: 14, x: 19, y: 7, note: 'Back.' },
    ] },
  },
};
