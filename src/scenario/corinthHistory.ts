// Where each unit really went at Corinth, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Second Battle of Corinth", its two orders of battle and
// the articles on the commanders. The divisions are well documented. Where a single
// brigade or battery stood is often only roughly right, and those are marked `uncertain`.
// McPherson's reinforcements came at 4 PM on the second day, too late to fight, and are left out.

import type { ScenarioHistory } from '../engine/types';

export const CORINTH_HISTORY: ScenarioHistory = {
  times: [
    'October 3, 10 AM', 'October 3, 11:30 AM', 'October 3, 1 PM', 'October 3, 2 PM', 'October 3, 3 PM', 'October 3, 4:30 PM', 'October 3, sunset',
    'October 4, 7 AM', 'October 4, 9 AM', 'October 4, 10 AM', 'October 4, 11 AM', 'October 4, noon', 'October 4, 1 PM', 'October 4, 4 PM',
  ],
  units: {
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 12, y: 6, note: 'Prime laid out the batteries around the town. Much of the digging was done by men who had been slaves a month ago, and who are paid for it now.' },
      { turn: 8, x: 13, y: 9, note: 'Behind the batteries.' },
    ] },
    // ---- Union: McKean ----
    u_oliver: { track: [
      { turn: 1, x: 4, y: 6, note: 'In the old trenches on the left. Lovell comes at him first.' },
      { turn: 3, x: 6, y: 7, note: 'Pushed back from three sides.' },
      { turn: 5, x: 8, y: 10, note: 'Back toward the batteries.' },
      { turn: 7, x: 9, y: 11, note: 'On College Hill for the night.' },
    ] },
    u_mcarthur: { track: [
      { turn: 1, x: 5, y: 6, note: 'Brings up four regiments to help Oliver, which leaves a gap on his right.' },
      { turn: 3, x: 6, y: 8, note: 'The Confederates come through the gap, along the railroad.' },
      { turn: 5, x: 8, y: 8, note: 'Fighting his way back.' },
      { turn: 7, x: 8, y: 10, note: 'Inside the line of batteries.' },
    ] },
    u_crocker: { track: [
      { turn: 1, x: 8, y: 10, note: 'The Iowans are the reserve of the left.' },
      { turn: 4, x: 7, y: 9, note: 'Covers the others as they come back.' },
      { turn: 6, x: 9, y: 10, note: 'Beside Battery Williams.' },
    ] },
    u_hickenlooper: { uncertain: true, track: [
      { turn: 1, x: 6, y: 7, note: "Five batteries, spread along McKean's line." },
      { turn: 3, x: 8, y: 9, note: 'Back with the infantry.' },
      { turn: 6, x: 8, y: 11, note: 'On College Hill.' },
    ] },
    // ---- Union: Davies ----
    u_baldwin: { track: [
      { turn: 1, x: 7, y: 2, note: "On Davies's left, next to the gap. Colonel Baldwin is wounded today." },
      { turn: 3, x: 9, y: 5, note: 'Forced back.' },
      { turn: 5, x: 11, y: 6, note: 'Half a mile in front of the batteries.' },
      { turn: 7, x: 13, y: 7, note: 'In the line between the batteries.' },
      { turn: 10, x: 14, y: 8, note: 'Broken, and driven back into the town.' },
      { turn: 11, x: 13, y: 7, note: 'Rallied, and back in the line.' },
    ] },
    u_hackleman: { track: [
      { turn: 1, x: 8, y: 3, note: 'In the old trenches.' },
      { turn: 3, x: 10, y: 5, note: 'Forced back.' },
      { turn: 4, x: 11, y: 5, note: 'General Hackleman is shot while rallying his men, and dies in the hotel in Corinth.' },
      { turn: 7, x: 14, y: 7, note: 'Behind Battery Powell, under Colonel Sweeny.' },
      { turn: 9, x: 15, y: 8, note: 'Runs when the battery is lost.' },
      { turn: 11, x: 14, y: 7, note: 'Takes it back.' },
    ] },
    u_oglesby: { track: [
      { turn: 1, x: 10, y: 1, note: "On Davies's right." },
      { turn: 3, x: 11, y: 4, note: 'Forced back.' },
      { turn: 4, x: 12, y: 5, note: 'General Oglesby is shot through the lungs. He lives, and is governor of Illinois three times.' },
      { turn: 7, x: 15, y: 7, note: 'Near Battery Powell for the night.' },
      { turn: 9, x: 16, y: 7, note: 'Driven off.' },
      { turn: 11, x: 15, y: 7, note: 'Back again.' },
    ] },
    u_burke: { uncertain: true, track: [
      { turn: 1, x: 6, y: 4, note: 'Skirmishing in front of the trenches.' },
      { turn: 3, x: 10, y: 6, note: 'Back with the division.' },
      { turn: 6, x: 12, y: 7, note: 'In the breastworks.' },
    ] },
    u_richardson: { uncertain: true, track: [
      { turn: 1, x: 9, y: 4, note: 'Four Missouri batteries. Two guns are lost on the first day.' },
      { turn: 3, x: 12, y: 4, note: 'Back.' },
      { turn: 5, x: 14, y: 6, note: 'In Battery Powell.' },
      { turn: 9, x: 14, y: 8, note: 'The battery is stormed, and the guns are captured.' },
      { turn: 11, x: 14, y: 6, note: 'Recaptured.' },
    ] },
    // ---- Union: Hamilton ----
    u_nbbuford: { track: [
      { turn: 1, x: 16, y: 1, note: 'On the far right, with nobody in front of him.' },
      { turn: 5, x: 17, y: 3, note: 'Ordered to attack the flank. The order is misunderstood, and he goes the wrong way after a few Confederates.' },
      { turn: 7, x: 17, y: 6, note: 'Back too late: the sun has gone down.' },
      { turn: 9, x: 17, y: 6, note: "Throws back the left of the attack." },
    ] },
    u_sullivan: { track: [
      { turn: 1, x: 15, y: 1, note: 'On the right.' },
      { turn: 5, x: 16, y: 3, note: 'Waits for the attack to begin.' },
      { turn: 7, x: 16, y: 8, note: 'In reserve behind the right.' },
      { turn: 10, x: 14, y: 9, note: 'Charges the Confederates in the streets, and drives them out.' },
    ] },
    u_dillon: { uncertain: true, track: [
      { turn: 1, x: 16, y: 2, note: 'With Hamilton.' },
      { turn: 5, x: 16, y: 4, note: 'Following the infantry about.' },
      { turn: 7, x: 16, y: 6, note: "Beside Battery Powell, with the whole of the enemy's left in front of it." },
    ] },
    // ---- Union: the batteries and Stanley ----
    u_robinett: { track: [
      { turn: 1, x: 10, y: 7, note: 'Three 20-pounder Parrott rifles behind a five-foot ditch.' },
      { turn: 10, x: 10, y: 7, note: 'Stormed again and again. There is fighting hand to hand on the wall.' },
    ] },
    u_williams: { track: [{ turn: 1, x: 9, y: 9, note: 'Siege guns, served by regulars. They fire across the front of Battery Robinett.' }] },
    u_fuller: { track: [
      { turn: 1, x: 12, y: 12, note: 'In reserve south of the town.' },
      { turn: 5, x: 11, y: 8, note: 'Sent to Battery Robinett.' },
      { turn: 8, x: 11, y: 7, note: 'His four Ohio regiments hold the ground beside the battery. Colonel Kirby Smith is mortally wounded.' },
    ] },
    u_mower: { track: [
      { turn: 1, x: 12, y: 13, note: 'In reserve, with the eagle.' },
      { turn: 4, x: 11, y: 6, note: "Comes up to help Davies. Old Abe's cord is cut by a bullet." },
      { turn: 7, x: 11, y: 9, note: 'Behind Battery Robinett.' },
      { turn: 9, x: 11, y: 9, note: 'Mower is shot in the neck and captured, and gets away the same day.' },
    ] },
    u_hatch: { uncertain: true, track: [
      { turn: 1, x: 19, y: 3, note: 'Watching the roads in the north and east.' },
      { turn: 7, x: 18, y: 7, note: 'On the right for the night.' },
    ] },
    u_lee: { uncertain: true, track: [
      { turn: 1, x: 5, y: 10, note: 'Watching the roads in the west.' },
      { turn: 5, x: 7, y: 12, note: 'On the left of College Hill.' },
    ] },

    // ---- Confederate: Hebert ----
    c_gates: { track: [
      { turn: 1, x: 5, y: 0, note: 'Waits until Lovell has begun.' },
      { turn: 2, x: 8, y: 1, note: 'Over the old trenches.' },
      { turn: 4, x: 11, y: 3, note: 'Pushing Davies back.' },
      { turn: 6, x: 14, y: 3, note: 'In the woods north of the town for the night.' },
      { turn: 9, x: 14, y: 6, note: 'Storms Battery Powell, and captures the guns.' },
      { turn: 11, x: 14, y: 3, note: 'Nobody comes to help. Driven out.' },
      { turn: 13, x: 11, y: 1, note: 'Retreating.' },
    ] },
    c_colbert: { track: [
      { turn: 1, x: 3, y: 0, note: 'Waiting.' },
      { turn: 3, x: 8, y: 0, note: 'Over the old trenches.' },
      { turn: 6, x: 16, y: 2, note: 'On the far left.' },
      { turn: 9, x: 17, y: 5, note: 'Attacks Hamilton.' },
      { turn: 10, x: 16, y: 3, note: 'Thrown back.' },
      { turn: 13, x: 12, y: 1, note: 'Retreating.' },
    ] },
    c_green: { track: [
      { turn: 1, x: 4, y: 1, note: 'Waiting.' },
      { turn: 2, x: 7, y: 3, note: 'Attacks the trenches.' },
      { turn: 4, x: 11, y: 4, note: 'Pushing Davies back.' },
      { turn: 6, x: 15, y: 3, note: 'North of the town for the night.' },
      { turn: 8, x: 15, y: 3, note: 'Hébert reports sick, and Green has to lead the division. It takes him two hours to find out how.' },
      { turn: 9, x: 16, y: 5, note: 'His brigade attacks Hamilton.' },
      { turn: 11, x: 14, y: 2, note: 'Thrown back.' },
      { turn: 13, x: 10, y: 1, note: 'Retreating.' },
    ] },
    c_martin: { track: [
      { turn: 1, x: 4, y: 0, note: 'Waiting.' },
      { turn: 3, x: 9, y: 1, note: 'Colonel Martin is mortally wounded in the attack on the trenches.' },
      { turn: 6, x: 15, y: 2, note: 'Now under Colonel McLain.' },
      { turn: 9, x: 15, y: 5, note: 'Storms Battery Powell beside Gates.' },
      { turn: 11, x: 14, y: 1, note: 'Driven out.' },
      { turn: 13, x: 10, y: 0, note: 'Retreating.' },
    ] },
    c_landis: { uncertain: true, track: [
      { turn: 1, x: 3, y: 1, note: 'Missouri batteries.' },
      { turn: 4, x: 9, y: 4, note: 'Following the infantry.' },
      { turn: 7, x: 13, y: 4, note: 'Opens fire on the town at half past four in the morning.' },
      { turn: 13, x: 8, y: 4, note: 'Retreating.' },
    ] },
    // ---- Confederate: Maury ----
    c_moore: { track: [
      { turn: 1, x: 4, y: 3, note: 'On both sides of the railroad.' },
      { turn: 3, x: 7, y: 5, note: 'Through the gap between McKean and Davies.' },
      { turn: 5, x: 8, y: 6, note: 'In front of the batteries.' },
      { turn: 10, x: 9, y: 6, note: 'Against Battery Robinett. Colonel Rogers of the 2nd Texas is killed on the wall, with the flag in his hand.' },
      { turn: 12, x: 7, y: 4, note: 'What is left of it falls back.' },
      { turn: 13, x: 4, y: 2, note: 'Retreating.' },
    ] },
    c_phifer: { track: [
      { turn: 1, x: 3, y: 2, note: 'Texans and Arkansans who had to leave their horses at home.' },
      { turn: 3, x: 8, y: 4, note: 'Forward beside Moore.' },
      { turn: 5, x: 10, y: 5, note: 'In front of the breastworks.' },
      { turn: 10, x: 12, y: 9, note: "Breaks through Davies's line and into the town." },
      { turn: 11, x: 11, y: 5, note: 'Driven out of the streets, between two batteries.' },
      { turn: 13, x: 5, y: 2, note: 'Retreating.' },
    ] },
    c_cabell: { track: [
      { turn: 1, x: 2, y: 2, note: 'In reserve.' },
      { turn: 4, x: 8, y: 4, note: 'Coming up.' },
      { turn: 7, x: 11, y: 4, note: 'In reserve for the night.' },
      { turn: 11, x: 13, y: 5, note: 'Sent to help at Battery Powell. The Yankees have it back before he gets there.' },
      { turn: 12, x: 11, y: 3, note: 'Shot to pieces.' },
      { turn: 13, x: 7, y: 3, note: 'Retreating.' },
    ] },
    c_stirman: { track: [
      { turn: 1, x: 3, y: 3, note: "Phifer's skirmishers." },
      { turn: 4, x: 8, y: 5, note: 'Forward.' },
      { turn: 10, x: 10, y: 6, note: 'At the ditch of Battery Robinett.' },
      { turn: 12, x: 6, y: 3, note: 'Back.' },
    ] },
    c_bledsoe: { uncertain: true, track: [
      { turn: 1, x: 2, y: 1, note: 'With Maury.' },
      { turn: 5, x: 7, y: 4, note: 'Along the Chewalla Road.' },
      { turn: 13, x: 3, y: 2, note: 'Retreating.' },
    ] },
    c_hoxton: { uncertain: true, track: [
      { turn: 1, x: 1, y: 1, note: 'In reserve.' },
      { turn: 7, x: 9, y: 5, note: 'Close to Battery Robinett in the dark. Lieutenant Tobin is captured.' },
      { turn: 12, x: 5, y: 3, note: 'Retreating.' },
    ] },
    // ---- Confederate: Lovell ----
    c_rust: { track: [
      { turn: 1, x: 2, y: 5, note: 'Lovell opens the battle.' },
      { turn: 2, x: 3, y: 5, note: 'Attacks Oliver.' },
      { turn: 5, x: 6, y: 8, note: 'Over the trenches.' },
      { turn: 13, x: 3, y: 5, note: 'Covers the retreat.' },
    ] },
    c_villepigue: { track: [
      { turn: 1, x: 2, y: 6, note: 'Attacks beside Rust.' },
      { turn: 3, x: 4, y: 7, note: 'Over the trenches.' },
      { turn: 5, x: 6, y: 9, note: 'In front of College Hill.' },
      { turn: 11, x: 6, y: 6, note: 'Sent to help Maury, too late.' },
      { turn: 13, x: 4, y: 5, note: 'Covers the retreat.' },
    ] },
    c_bowen: { track: [
      { turn: 1, x: 2, y: 7, note: 'On the far right.' },
      { turn: 3, x: 4, y: 8, note: 'Around the end of the trenches.' },
      { turn: 5, x: 5, y: 10, note: 'In front of Battery Phillips. Lovell skirmishes, and gets ready to attack, and does not.' },
      { turn: 13, x: 2, y: 6, note: 'Covers the retreat.' },
    ] },
    c_watson: { uncertain: true, track: [
      { turn: 1, x: 0, y: 5, note: 'With Lovell.' },
      { turn: 4, x: 4, y: 7, note: 'In the old trenches.' },
      { turn: 13, x: 1, y: 5, note: 'Retreating.' },
    ] },
    // ---- Confederate: cavalry ----
    c_armstrong: { uncertain: true, track: [
      { turn: 1, x: 7, y: 0, note: 'Covering the left.' },
      { turn: 4, x: 12, y: 1, note: 'On the left.' },
      { turn: 7, x: 18, y: 2, note: 'On the far left.' },
      { turn: 13, x: 12, y: 0, note: 'Retreating.' },
    ] },
    c_wjackson: { uncertain: true, track: [
      { turn: 1, x: 0, y: 8, note: 'Covering the right.' },
      { turn: 4, x: 3, y: 10, note: 'On the right.' },
      { turn: 13, x: 1, y: 7, note: 'Retreating.' },
    ] },
  },
  ending: { turn: 13, winner: 'union', detail: 'Van Dorn has had enough, and goes back up the Chewalla Road.' },
};
