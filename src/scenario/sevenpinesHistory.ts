// Where each unit really went at Seven Pines, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Seven Pines", its two orders of battle and the articles on the
// commanders. The brigades of the first afternoon are well documented. On the second morning, and for
// most of the batteries, the places are only roughly right, and those are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const SEVEN_PINES_HISTORY: ScenarioHistory = {
  times: [
    'May 31, 1 PM', 'May 31, 2 PM', 'May 31, 3 PM', 'May 31, 4 PM', 'May 31, 5 PM', 'May 31, 6 PM', 'May 31, 7 PM', 'May 31, dark',
    'June 1, 6:30 AM', 'June 1, 8 AM', 'June 1, 9 AM', 'June 1, 10 AM', 'June 1, 11:30 AM',
  ],
  units: {
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 1, y: 9, note: 'Citizens of Richmond too old or too useful for the army, with ambulances of their own.' },
      { turn: 5, x: 4, y: 10, note: 'On the Williamsburg Road, which is more water than road.' },
    ] },
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 18, y: 5, note: 'By Savage\'s Station, where trains take the wounded away.' },
      { turn: 7, x: 13, y: 4, note: 'Near Fair Oaks, among Sedgwick\'s wounded.' },
      { turn: 9, x: 18, y: 5, note: 'Loads the trains again.' },
    ] },
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 12, y: 11, note: 'The works at Seven Pines were laid out by engineers and are not finished. The men who dig them are at the front.' },
      { turn: 4, x: 17, y: 10, note: 'Back at the third line, where the digging goes on.' },
    ] },
    // ---- Union: Casey ----
    u_palmer: { track: [
      { turn: 1, x: 7, y: 11, note: 'On the left of the half-finished works.' },
      { turn: 3, x: 10, y: 11, note: 'Driven out, and back to the second line.' },
      { turn: 5, x: 14, y: 11, note: 'Used up.' },
      { turn: 7, x: 18, y: 10, note: 'Behind the third line.' },
    ] },
    u_wessells: { track: [
      { turn: 1, x: 7, y: 9, note: 'In the rifle pits beside the redoubt.' },
      { turn: 3, x: 10, y: 9, note: 'Back to the second line.' },
      { turn: 5, x: 14, y: 10, note: 'Falling back down the road.' },
      { turn: 7, x: 18, y: 11, note: 'Behind the third line.' },
    ] },
    u_naglee: { track: [
      { turn: 1, x: 7, y: 8, note: 'Sent out in front to slow the attack.' },
      { turn: 3, x: 9, y: 8, note: 'Fighting his way back. His horse is killed, and he is hit four times.' },
      { turn: 5, x: 13, y: 9, note: 'With what is left of the brigade.' },
      { turn: 7, x: 18, y: 9, note: 'Behind the third line.' },
    ] },
    u_bailey: { track: [
      { turn: 1, x: 8, y: 10, note: 'Colonel Bailey is killed while he tries to save the guns in the redoubt.' },
      { turn: 3, x: 12, y: 11, note: 'Some of the guns get away.' },
      { turn: 6, x: 18, y: 10, note: 'Behind the third line.' },
    ] },
    // ---- Union: Couch ----
    u_peck: { track: [
      { turn: 1, x: 11, y: 11, note: 'In the second line at Seven Pines.' },
      { turn: 5, x: 13, y: 11, note: 'Forced back.' },
      { turn: 7, x: 17, y: 11, note: 'In the third line.' },
    ] },
    u_devens: { track: [
      { turn: 1, x: 11, y: 9, note: 'In the second line. General Devens is wounded.' },
      { turn: 5, x: 14, y: 9, note: 'Forced back.' },
      { turn: 7, x: 17, y: 9, note: 'In the third line.' },
    ] },
    u_abercrombie: { track: [
      { turn: 1, x: 11, y: 5, note: 'At Fair Oaks Station.' },
      { turn: 4, x: 12, y: 4, note: 'Cut off from the rest of the corps, and faces the other way.' },
      { turn: 6, x: 12, y: 5, note: 'Holds on until Sumner comes.' },
    ] },
    u_west: { uncertain: true, track: [
      { turn: 1, x: 12, y: 10, note: 'Pennsylvania batteries at the crossroads.' },
      { turn: 5, x: 15, y: 10, note: 'Back down the road, firing.' },
      { turn: 7, x: 17, y: 10, note: 'In the third line.' },
    ] },
    // ---- Union: Kearny ----
    u_berry: { track: [
      { turn: 2, x: 19, y: 10, note: 'Up the Williamsburg Road.' },
      { turn: 4, x: 13, y: 12, note: 'In the woods on the left, among the abandoned tents.' },
      { turn: 7, x: 16, y: 12, note: 'Back to the third line after dark, through the swamp.' },
    ] },
    u_jameson: { track: [
      { turn: 2, x: 19, y: 9, note: 'Up the Williamsburg Road.' },
      { turn: 4, x: 13, y: 10, note: 'Pushes back in along the road.' },
      { turn: 7, x: 17, y: 8, note: 'In the third line.' },
    ] },
    u_thompson: { uncertain: true, track: [
      { turn: 2, x: 20, y: 10, note: "Kearny's batteries." },
      { turn: 4, x: 18, y: 10, note: 'Behind the third line.' },
    ] },
    u_birney: { track: [
      { turn: 8, x: 19, y: 7, note: 'Along the railroad. Birney has taken the wrong road, and is arrested for it.' },
      { turn: 9, x: 16, y: 7, note: "Colonel Ward leads the brigade in beside Richardson's men." },
      { turn: 12, x: 14, y: 8, note: 'Forward.' },
    ] },
    // ---- Union: Sumner ----
    u_gorman: { track: [
      { turn: 5, x: 15, y: 2, note: 'First over the swaying bridge.' },
      { turn: 6, x: 12, y: 4, note: 'Up to Fair Oaks just in time.' },
    ] },
    u_kirby: { track: [
      { turn: 5, x: 15, y: 1, note: 'The guns sink to their axles, and the men drag them through.' },
      { turn: 6, x: 13, y: 4, note: 'Five guns, firing canister at Whiting.' },
    ] },
    u_burns: { track: [
      { turn: 6, x: 15, y: 2, note: 'Over the bridge.' },
      { turn: 7, x: 14, y: 4, note: 'On the right at Fair Oaks.' },
    ] },
    u_dana: { track: [
      { turn: 6, x: 15, y: 1, note: 'Over the bridge.' },
      { turn: 7, x: 13, y: 5, note: 'Charges at dusk, and drives the Confederates off.' },
    ] },
    u_howard: { track: [
      { turn: 7, x: 15, y: 2, note: 'Over the bridge at dusk.' },
      { turn: 8, x: 14, y: 6, note: 'In the dark, a hundred yards from the enemy.' },
      { turn: 9, x: 14, y: 7, note: 'General Howard is hit twice in the right arm, and loses it. His brigade takes more than half of the losses in the division.' },
    ] },
    u_meagher: { track: [
      { turn: 7, x: 15, y: 1, note: 'Over the bridge.' },
      { turn: 8, x: 15, y: 5, note: 'Behind the others.' },
      { turn: 10, x: 14, y: 6, note: 'The Irish Brigade goes into its first battle.' },
    ] },
    u_french: { track: [
      { turn: 7, x: 15, y: 1, note: 'Over the bridge.' },
      { turn: 8, x: 15, y: 7, note: 'On the left of the division.' },
    ] },
    // ---- Union: Hooker ----
    u_sickles: { track: [
      { turn: 8, x: 19, y: 10, note: 'Up from White Oak Swamp.' },
      { turn: 9, x: 16, y: 10, note: 'Along the Williamsburg Road.' },
      { turn: 11, x: 14, y: 10, note: 'Drives Pryor and Wilcox back.' },
      { turn: 13, x: 13, y: 10, note: 'Back at the crossroads.' },
    ] },
    u_starr: { track: [
      { turn: 8, x: 19, y: 11, note: 'Two New Jersey regiments.' },
      { turn: 9, x: 16, y: 9, note: 'Beside Sickles.' },
      { turn: 11, x: 14, y: 8, note: 'Forward through the woods.' },
    ] },

    // ---- Confederate: D. H. Hill ----
    c_garland: { track: [
      { turn: 1, x: 5, y: 9, note: 'First out of the woods.' },
      { turn: 2, x: 6, y: 9, note: 'In front of the redoubt.' },
      { turn: 4, x: 9, y: 9, note: 'Over the works.' },
      { turn: 6, x: 10, y: 9, note: 'In front of the second line.' },
      { turn: 11, x: 8, y: 9, note: "Back at Casey's works." },
    ] },
    c_gbanderson: { track: [
      { turn: 1, x: 5, y: 8, note: 'On the left.' },
      { turn: 3, x: 8, y: 8, note: 'Around the right of the redoubt.' },
      { turn: 5, x: 10, y: 8, note: 'In front of the second line.' },
      { turn: 11, x: 8, y: 8, note: "Back at Casey's works." },
    ] },
    c_rodes: { track: [
      { turn: 1, x: 5, y: 11, note: 'On the right, late, through water to the waist.' },
      { turn: 3, x: 7, y: 11, note: 'Into the redoubt.' },
      { turn: 5, x: 10, y: 11, note: 'Loses half of its men. Rodes is wounded, and Gordon takes over.' },
      { turn: 7, x: 7, y: 11, note: 'Taken out of the line.' },
    ] },
    c_rains: { track: [
      { turn: 1, x: 5, y: 12, note: 'On the far right.' },
      { turn: 3, x: 7, y: 12, note: 'Around behind the redoubt. After that the brigade does little, and Hill says so.' },
      { turn: 11, x: 6, y: 12, note: 'Back.' },
    ] },
    c_carter: { track: [
      { turn: 1, x: 5, y: 10, note: 'Alone on the road, against all the guns in the redoubt.' },
      { turn: 4, x: 8, y: 10, note: 'In the redoubt, with the captured guns.' },
    ] },
    c_bondurant: { uncertain: true, track: [
      { turn: 1, x: 4, y: 10, note: 'Behind Carter.' },
      { turn: 5, x: 7, y: 10, note: 'In the redoubt.' },
    ] },
    // ---- Confederate: Longstreet ----
    c_jenkins: { track: [
      { turn: 3, x: 3, y: 10, note: 'The one brigade that Longstreet sends.' },
      { turn: 5, x: 9, y: 7, note: "Around Keyes's right." },
      { turn: 6, x: 12, y: 8, note: 'Through one line after another.' },
      { turn: 7, x: 15, y: 9, note: 'A mile and a half behind the Union front when it gets dark.' },
      { turn: 9, x: 11, y: 9, note: 'Back with the others.' },
      { turn: 12, x: 8, y: 10, note: "Back at Casey's works." },
    ] },
    c_kemper: { track: [
      { turn: 5, x: 3, y: 10, note: 'Up the road at a run.' },
      { turn: 7, x: 9, y: 10, note: 'Charges into the camps, and is stopped by the guns.' },
      { turn: 11, x: 6, y: 10, note: 'Back.' },
    ] },
    c_pickett: { track: [
      { turn: 7, x: 3, y: 10, note: 'Comes up after dark.' },
      { turn: 9, x: 11, y: 10, note: 'Holds alone when the others go back. He loses 350 men.' },
      { turn: 12, x: 8, y: 11, note: 'Withdrawn.' },
    ] },
    c_wilcox: { track: [
      { turn: 7, x: 2, y: 11, note: 'Marched back and forth all day.' },
      { turn: 9, x: 12, y: 11, note: 'Attacked by Hooker.' },
      { turn: 11, x: 9, y: 11, note: 'Ordered back, and not pleased about it.' },
    ] },
    // ---- Confederate: Huger ----
    c_mahone: { track: [
      { turn: 7, x: 3, y: 9, note: 'On the wrong road, behind the others.' },
      { turn: 9, x: 12, y: 8, note: 'Attacks Richardson at the railroad.' },
      { turn: 11, x: 9, y: 8, note: 'Driven back.' },
    ] },
    c_armistead: { track: [
      { turn: 7, x: 2, y: 9, note: 'Behind Mahone.' },
      { turn: 9, x: 12, y: 7, note: 'Attacks beside Mahone. Most of the brigade runs, and Armistead stays with a few men.' },
      { turn: 11, x: 9, y: 9, note: 'Back.' },
    ] },
    // ---- Confederate: Whiting ----
    c_law: { track: [
      { turn: 4, x: 5, y: 3, note: 'Down the Nine Mile Road.' },
      { turn: 5, x: 9, y: 5, note: "Meets Abercrombie's guns at Fair Oaks." },
      { turn: 6, x: 11, y: 4, note: 'Attacks again and again.' },
      { turn: 8, x: 8, y: 4, note: 'Back into the woods.' },
    ] },
    c_pettigrew: { track: [
      { turn: 4, x: 4, y: 2, note: 'Down the Nine Mile Road.' },
      { turn: 6, x: 10, y: 4, note: 'Pettigrew is shot in the throat, left for dead, and captured.' },
      { turn: 8, x: 7, y: 4, note: 'Back.' },
    ] },
    c_hampton: { track: [
      { turn: 4, x: 3, y: 2, note: 'Down the Nine Mile Road.' },
      { turn: 6, x: 11, y: 3, note: 'On the left. Hampton is shot in the foot, and has it treated without getting off his horse.' },
      { turn: 8, x: 7, y: 3, note: 'Back.' },
    ] },
    c_hatton: { track: [
      { turn: 4, x: 2, y: 2, note: 'Down the Nine Mile Road.' },
      { turn: 7, x: 11, y: 4, note: 'Hatton is shot dead at the head of his men. He has been a general for eight days.' },
      { turn: 8, x: 6, y: 4, note: 'Back.' },
    ] },
  },
  ending: { turn: 13, winner: 'union', detail: 'The Confederates go back to Richmond, and wait for their new commander.' },
};
