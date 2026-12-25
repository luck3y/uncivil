// Where each unit really went on May 27, 1863, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles
// are approximations on a simplified map.
//
// Main sources: Wikipedia's "Siege of Port Hudson" and its orders of battle, and "Andre Cailloux".
// The places of single brigades are only roughly right, and the less certain ones are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

const still = (x: number, y: number, note: string) => ({ track: [{ turn: 1, x, y, note }] });

export const PORT_HUDSON_HISTORY: ScenarioHistory = {
  times: ['6 AM', '7 AM', '8 AM', '10 AM', '11 AM', 'noon', '1 PM', '2 PM', '2:30 PM', '3 PM', '3:30 PM', '4 PM', '5 PM', 'Night'],
  ending: { turn: 14, winner: 'confederate', detail: 'The breastworks held. The assault is over, and the siege begins.' },
  units: {
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 7, y: 1, note: 'Black soldiers from Louisiana. They laid the bridge over the creek for the Native Guards during the night.' },
      { turn: 5, x: 5, y: 1, note: 'At the bridge.' },
    ] },
    // ---- Union, north ----
    u_thomas: { track: [
      { turn: 1, x: 8, y: 3, note: 'Goes in first, down into the ravine of Little Sandy Creek.' },
      { turn: 2, x: 9, y: 4, note: 'Caught in the brush, with fire from three sides.' },
      { turn: 6, x: 9, y: 4, note: 'Goes to ground. Many cannot get back until dark.' },
    ] },
    u_vanzandt: { uncertain: true, track: [
      { turn: 1, x: 10, y: 2, note: 'Follows Thomas.' },
      { turn: 2, x: 11, y: 4, note: 'The regiments lose each other in the ravines.' },
    ] },
    u_fearing: { track: [
      { turn: 1, x: 8, y: 2, note: "Comes up on Thomas's right." },
      { turn: 2, x: 8, y: 4, note: 'Stopped between the bull pen and the Alabamians. Some of the shells falling on it are its own.' },
    ] },
    u_gooding: { uncertain: true, track: [
      { turn: 1, x: 8, y: 1, note: 'In reserve.' },
      { turn: 3, x: 7, y: 2, note: 'Moves up behind Fearing.' },
    ] },
    u_duryea: still(8, 2, 'Shells the works over the heads of the infantry, and not always over them.'),
    u_guard1: { track: [
      { turn: 1, x: 5, y: 1, note: 'At work on the pontoon bridge. Nobody has planned for the regiment to attack.' },
      { turn: 4, x: 5, y: 4, note: 'Down Telegraph Road, with a ridge full of rifles on one side and the river on the other. Captain Cailloux is killed in front.' },
      { turn: 5, x: 5, y: 2, note: 'Falls back across the creek.' },
    ] },
    u_guard3: { track: [
      { turn: 1, x: 5, y: 0, note: 'Built the bridge.' },
      { turn: 4, x: 5, y: 3, note: 'Follows the 1st over the bridge.' },
      { turn: 5, x: 5, y: 1, note: 'Falls back.' },
    ] },
    u_birge: { track: [
      { turn: 1, x: 13, y: 2, note: 'Waits for the sound of the other attack.' },
      { turn: 4, x: 12, y: 4, note: 'Two regiments go against Fort Desperate, and then three more. None gets in.' },
      { turn: 6, x: 13, y: 4, note: 'The fighting in the north is over by noon.' },
      { turn: 13, x: 13, y: 4, note: 'The commander of the 159th New York raises a white flag, to bring in the wounded.' },
    ] },
    u_kimball: { uncertain: true, track: [
      { turn: 1, x: 15, y: 2, note: 'In support.' },
      { turn: 5, x: 14, y: 4, note: 'Moves up behind Birge.' },
    ] },
    u_closson: still(14, 2, 'Shells Fort Desperate.'),
    // ---- Union, east ----
    u_chapin: { track: [
      { turn: 1, x: 18, y: 7, note: 'Lies in the woods all morning, listening.' },
      { turn: 8, x: 15, y: 7, note: 'Out into the open at last. Colonel Chapin is killed.' },
      { turn: 11, x: 17, y: 7, note: 'Pinned among the felled trees, and slowly back.' },
    ] },
    u_dudley: { uncertain: true, track: [
      { turn: 1, x: 18, y: 6, note: 'Waits beside Chapin.' },
      { turn: 8, x: 16, y: 6, note: 'Supports the attack.' },
      { turn: 12, x: 18, y: 6, note: 'Back to the woods.' },
    ] },
    u_bainbridge: still(17, 7, 'Part of the long line of guns that shells the east side all morning.'),
    u_obrien: { lostOn: 9, track: [
      { turn: 1, x: 19, y: 7, note: 'Volunteers with planks, poles and cotton bags to fill the ditch.' },
      { turn: 8, x: 16, y: 7, note: 'Goes in front. Few get within 70 yards of the ditch, and O\'Brien is killed.' },
    ] },
    u_dow: { track: [
      { turn: 1, x: 18, y: 10, note: 'Waits with the rest of Sherman\'s division.' },
      { turn: 8, x: 15, y: 10, note: 'Through the fences and into the canister. Dow is wounded. So is Sherman, who will lose a leg.' },
      { turn: 11, x: 18, y: 10, note: 'What is left goes back.' },
    ] },
    u_nickerson: { track: [
      { turn: 1, x: 18, y: 11, note: 'Waits.' },
      { turn: 8, x: 16, y: 11, note: 'Attacks beside Dow.' },
      { turn: 11, x: 18, y: 11, note: 'Falls back.' },
    ] },
    u_barnes: still(17, 10, 'Shells the works, and does well at it.'),
    u_keith: still(16, 12, 'Heavy guns from Indiana.'),
    u_grierson: { uncertain: true, ...still(20, 5, "Guards the rear against Logan's horsemen.") },
    u_hartford: { uncertain: true, ...still(1, 1, 'Above the town since March, when she ran past the batteries. She opens fire at seven.') },
    u_richmond: { uncertain: true, ...still(3, 13, 'With the lower fleet. She opens fire at seven.') },
    u_mortars: still(5, 14, 'They have been throwing shells since the evening before.'),
    // ---- Confederate ----
    c_shelby: still(5, 5, 'Above Telegraph Road.'),
    c_wingfield: { uncertain: true, ...still(6, 5, 'Partisan rangers, fighting on foot.') },
    c_locke: still(8, 5, "Stops Fearing's brigade."),
    c_lyles: still(10, 5, 'Three regiments, brought over from the quiet east side to the bull pen.'),
    c_johnson: still(12, 5, 'Fort Desperate, a few days old, in front of the grist mill. It is never taken.'),
    c_vaughan: { uncertain: true, ...still(5, 8, 'In reserve near the landing.') },
    c_herod: still(8, 6, 'Fires down the ravine from Commissary Hill.'),
    c_provence: still(14, 6, 'In the center of the line.'),
    c_edwards: still(14, 7, "Holds against Augur's attack."),
    c_reid: still(14, 8, 'In the center of the line.'),
    c_abbay: still(13, 7, 'Shelled all morning, and still firing in the afternoon.'),
    c_whiteside: still(14, 9, 'With three rifles for every man.'),
    c_brand: still(14, 10, 'Holds its fire until the enemy is 200 yards away.'),
    c_chinn: { uncertain: true, ...still(14, 11, 'On the corner of the line.') },
    c_boone: { uncertain: true, ...still(13, 9, 'Loaded with broken chain and pieces of railroad.') },
    c_demoralizer: still(4, 6, 'A ten-inch gun meant for ships, turned around to fire on the land side.'),
    c_river: still(4, 9, 'Watches the river.'),
    c_logan: ({
	uncertain: true,
	track: [{
		turn: 8,
		x: 21,
		y: 2,
		note: 'Outside the lines, and never far away.'
	}]
}),
  },
};
