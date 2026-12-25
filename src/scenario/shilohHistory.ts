// Where each unit really went at Shiloh, for historical mode.
//
// Turns 1-10 are April 6, 1862, and turns 11-14 are April 7. An entry says
// where the unit was heading from that turn on, and holds until its next entry.
// Tiles are approximations on a simplified map, squeezed so that each march
// fits the turn it belongs to.
//
// Main sources: James Epperson's Shiloh chronology (jfepperson.org), which is
// compiled from the standard histories, and Wikipedia's "Battle of Shiloh",
// with some well-known details about single units from general histories.
// The sources follow divisions more closely than brigades, so many tracks here are
// marked `uncertain`: the division's story is right, the exact path is a guess.

import type { ScenarioHistory } from '../engine/types';

export const SHILOH_HISTORY: ScenarioHistory = {
  times: ['6:00 AM', '7:30 AM', '9:00 AM', '10:00 AM', '11:00 AM', '12 noon', '1:00 PM', '2:30 PM', '4:00 PM', '5:30 PM', 'April 7, 6:00 AM', 'April 7, 9:30 AM', 'April 7, noon', 'April 7, 2:00 PM'],
  // The dry leaves and brush burned in the afternoon of the first day, with wounded men in them. That it was beside the
  // Hornet's Nest, and moving this way, is a guess.
  fires: [
    { turn: 8, x: 12, y: 8, guess: true },
    { turn: 9, x: 11, y: 8, guess: true },
    { turn: 9, x: 12, y: 6, guess: true },
  ],
  units: {
    u_gwin: { track: [
      { turn: 9, x: 20, y: 6, note: 'Fire up Dill Branch into the last Confederate attack.' },
      { turn: 10, x: 20, y: 8, note: 'Throw a shell into the Confederate camps every fifteen minutes, all night, so that nobody sleeps.' },
    ] },
    c_ambulance: { track: [
      { turn: 1, x: 9, y: 14, note: 'Rides with General Johnston, whose surgeon he is.' },
      { turn: 7, x: 8, y: 10, note: 'Johnston leaves him with a crowd of wounded, many of them Union soldiers: "These men were our enemies a moment ago. They are our prisoners now. Take care of them." An hour later Johnston bleeds to death.' },
      { turn: 12, x: 7, y: 12, note: 'Falls back with the army.' },
    ] },
    u_ambulance: { track: [
      { turn: 10, x: 16, y: 3, note: 'Comes over the river with Nelson\'s division.' },
      { turn: 11, x: 14, y: 4, note: 'Puts all of the wounded in the tents of a captured camp, in rows. It is the first tent hospital on a battlefield, and there will be one at every battle after it.' },
    ] },
    u_birge: { uncertain: true, track: [
      { turn: 1, x: 13, y: 4, note: 'In camp behind the lines, listed as the 14th Missouri. Nobody else in the army calls them that.' },
      { turn: 4, x: 10, y: 3, note: 'Guards the bridge over Snake Creek, by which Lew Wallace is expected at any moment.' },
      { turn: 12, x: 8, y: 5, note: 'Goes forward with the army.' },
    ] },
    // ---- Union: Sherman's division ----
    u_mcdowell: { uncertain: true, track: [
      { turn: 1, x: 3, y: 6, note: "Camped on Sherman's far right, guarding the bridge over Owl Creek." },
      { turn: 4, x: 5, y: 6, note: 'Pulls back toward the Hamburg-Purdy road as the line at the church gives way.' },
      { turn: 5, x: 5, y: 5, note: 'Driven north into Jones Field with the rest of the Union right.' },
      { turn: 6, x: 5, y: 6, note: "Joins McClernand's counterattack south from Jones Field." },
      { turn: 7, x: 5, y: 4, note: 'Pushed back to Jones Field by a bayonet charge.' },
      { turn: 8, x: 7, y: 3, note: 'Withdraws across Tilghman Branch, a small stream running north to Owl Creek.' },
      { turn: 10, x: 8, y: 2, note: "Used up. Waits out the night on the right of Grant's last line." },
    ] },
    u_buckland: { uncertain: true, track: [
      { turn: 1, x: 4, y: 9, note: "Holds the right of Sherman's line near Shiloh Church." },
      { turn: 2, x: 4, y: 9, note: 'Fires down into the Confederates struggling up through a swampy creek bed.' },
      { turn: 4, x: 5, y: 8, note: 'Sherman orders a withdrawal to the Hamburg-Purdy road.' },
      { turn: 5, x: 6, y: 6, note: 'Hit again before the new line is set, and driven north toward Jones Field.' },
      { turn: 6, x: 6, y: 7, note: 'Joins the noon counterattack, which regains some ground.' },
      { turn: 7, x: 6, y: 5, note: 'Back in Jones Field as the counterattack fails.' },
      { turn: 8, x: 8, y: 4, note: 'Crosses Tilghman Branch to a new line covering the road to the landing.' },
      { turn: 10, x: 9, y: 3, note: "Holds the right of Grant's last line." },
      { turn: 12, x: 8, y: 5, note: "Advances with Sherman and joins Lew Wallace's men at Jones Field." },
      { turn: 13, x: 7, y: 6, note: 'Fights around Water Oaks Pond, pushed back and then holding.' },
      { turn: 14, x: 6, y: 8, note: 'Back within sight of its own camps as the Confederates leave.' },
    ] },
    u_hildebrand: { track: [
      { turn: 1, x: 6, y: 9, note: 'Camped beside Shiloh Church. Sherman, riding out to look, is slightly wounded as the first volley kills his orderly.' },
      { turn: 2, x: 6, y: 9, note: 'Throws back one Confederate brigade after another at the church.' },
      { turn: 3, x: 7, y: 7, note: 'Breaks at about 9:30 when its flank is turned at Rhea Field.' },
      { turn: 4, x: 8, y: 5, note: 'Scattered. Parts of regiments drift back toward the landing.' },
      { turn: 5, x: 10, y: 4, note: 'Hildebrand has lost his brigade and fights on with other units.' },
      { turn: 8, x: 13, y: 2, note: "Survivors gather behind Grant's last line." },
    ] },
    u_barrett: { uncertain: true, track: [
      { turn: 1, x: 7, y: 8, note: 'Fires from the ridge by the church.' },
      { turn: 4, x: 9, y: 6, note: 'Gets its guns away as the church line falls.' },
      { turn: 5, x: 9, y: 5, note: "Supports McClernand's line." },
      { turn: 8, x: 10, y: 3, note: "Falls back toward Grant's last line." },
      { turn: 12, x: 9, y: 4, note: 'Moves up behind the second-day attack.' },
    ] },
    u_stuart: { track: [
      { turn: 1, x: 17, y: 10, note: "Alone on the far left near the river, two miles from the rest of Sherman's division." },
      { turn: 5, x: 17, y: 10, note: 'Chalmers and Jackson attack. The 71st Ohio runs, but the other two regiments fight on.' },
      { turn: 6, x: 17, y: 8, note: 'Falls back through the ravines by the river, short of ammunition.' },
      { turn: 8, x: 17, y: 6, note: 'Out of cartridges, Stuart withdraws, leaving the Union left open.' },
      { turn: 9, x: 17, y: 4, note: 'Makes for the landing.' },
      { turn: 10, x: 16, y: 3, note: 'The remnant rests near the landing.' },
    ] },

    // ---- Union: Prentiss's division ----
    u_peabody: { lostOn: 10, track: [
      { turn: 1, x: 9, y: 10, note: 'Peabody sent out the patrol that met the Confederates before dawn, so the army had some warning.' },
      { turn: 2, x: 9, y: 10, note: 'Fights in front of its camps. Peabody is hit several times and killed at about 8:45.' },
      { turn: 3, x: 10, y: 8, note: 'The camps are overrun and the survivors fall back.' },
      { turn: 4, x: 11, y: 7, note: 'What is left of the division lines the sunken road.' },
      { turn: 6, x: 11, y: 7, note: 'Beats off attack after attack from behind the fence and thickets. The Confederates call it the Hornet\'s Nest.' },
      { turn: 9, x: 11, y: 7, note: 'Dozens of guns open on the road as the units on each side give way.' },
      { turn: 10, x: 11, y: 7, note: 'Surrounded. Prentiss surrenders at about 5:30 with more than 2,000 men.' },
    ] },
    u_miller: { lostOn: 10, track: [
      { turn: 1, x: 11, y: 10, note: 'Forms line in Spain Field in front of its tents.' },
      { turn: 3, x: 12, y: 8, note: 'Driven out of its camps at about 9:00.' },
      { turn: 4, x: 12, y: 7, note: 'Joins the line along the sunken road.' },
      { turn: 6, x: 12, y: 7, note: 'Prentiss holds here with little more than a thousand of his own men.' },
      { turn: 10, x: 12, y: 7, note: 'Captured with Prentiss. The stand has bought Grant most of the afternoon.' },
    ] },
    u_hickenlooper: { uncertain: true, track: [
      { turn: 1, x: 10, y: 9, note: 'An Ohio battery in its first battle.' },
      { turn: 3, x: 11, y: 6, note: 'Loses two guns escaping from the camps, then unlimbers by the sunken road.' },
      { turn: 6, x: 11, y: 6, note: 'Canister at close range stops the first rush on the road.' },
      { turn: 10, x: 12, y: 4, note: 'Gets out just before the ring closes.' },
    ] },

    // ---- Union: McClernand's division ----
    u_raith: { uncertain: true, track: [
      { turn: 1, x: 8, y: 8, note: "McClernand's nearest brigade. Raith has only just learned that he commands it." },
      { turn: 4, x: 7, y: 7, note: 'Holds near the crossroads. Raith is mortally wounded.' },
      { turn: 5, x: 7, y: 5, note: 'Driven back toward Jones Field.' },
      { turn: 6, x: 7, y: 7, note: "Takes part in McClernand's counterattack." },
      { turn: 7, x: 7, y: 5, note: 'Falls back again by about 1:00.' },
      { turn: 8, x: 9, y: 4, note: 'Withdraws across Tilghman Branch.' },
      { turn: 10, x: 8, y: 3, note: 'On the right of the last line.' },
    ] },
    u_marsh: { uncertain: true, track: [
      { turn: 1, x: 8, y: 6, note: 'Camped behind the front line.' },
      { turn: 3, x: 8, y: 7, note: 'Comes up to the crossroads beside Sherman.' },
      { turn: 5, x: 8, y: 5, note: 'The line at the crossroads collapses in the late morning.' },
      { turn: 6, x: 8, y: 6, note: 'Goes forward again and retakes some of its camps.' },
      { turn: 7, x: 8, y: 5, note: 'Pushed back once more.' },
      { turn: 8, x: 9, y: 3, note: 'Withdraws across Tilghman Branch.' },
      { turn: 10, x: 11, y: 3, note: "Part of Grant's last line." },
      { turn: 11, x: 10, y: 4, note: 'Forms up for the advance.' },
      { turn: 12, x: 8, y: 4, note: 'Advances with Sherman on the second morning.' },
      { turn: 13, x: 8, y: 6, note: 'Fights back and forth around Water Oaks Pond.' },
      { turn: 14, x: 7, y: 8, note: 'Back in its own camps.' },
    ] },

    // ---- Union: Hurlbut's division ----
    u_williams: { uncertain: true, track: [
      { turn: 1, x: 15, y: 5, note: 'In camp behind the front.' },
      { turn: 2, x: 14, y: 6, note: "Marches toward the sound of firing to help Prentiss." },
      { turn: 3, x: 14, y: 8, note: "Forms in Sarah Bell's cotton field, in front of the Peach Orchard. Williams is injured when a shell kills his horse." },
      { turn: 8, x: 14, y: 7, note: 'Gives ground slowly as Johnston throws in his reserve. Petals fall like snow under the bullets.' },
      { turn: 9, x: 14, y: 5, note: 'Leaves the orchard at about 4:00.' },
      { turn: 10, x: 14, y: 4, note: "Takes its place in Grant's last line, above Dill Branch." },
      { turn: 11, x: 12, y: 5, note: "Makes room for Buell's fresh brigades." },
    ] },
    u_lauman: { uncertain: true, track: [
      { turn: 1, x: 13, y: 5, note: 'In camp behind the front.' },
      { turn: 2, x: 13, y: 6, note: "Marches out to Prentiss's support." },
      { turn: 3, x: 13, y: 7, note: 'Holds the left end of the sunken road.' },
      { turn: 5, x: 13, y: 7, note: 'Beats off Gladden, Jackson and Chalmers in turn.' },
      { turn: 9, x: 13, y: 5, note: 'Sent across to steady the left, then falls back with Hurlbut.' },
      { turn: 10, x: 13, y: 4, note: 'On the last line, just north of Dill Branch.' },
    ] },

    // ---- Union: W. H. L. Wallace's division ----
    u_tuttle: { track: [
      { turn: 1, x: 12, y: 3, note: 'Camped close to the landing.' },
      { turn: 2, x: 11, y: 5, note: 'Called forward as the camps ahead come under attack.' },
      { turn: 3, x: 10, y: 7, note: 'Forms along the sunken road beside Duncan Field.' },
      { turn: 6, x: 10, y: 7, note: 'His Iowa regiments throw back every charge.' },
      { turn: 10, x: 10, y: 4, note: 'Tuttle gets two regiments out through the closing ring. The others are captured. Wallace is shot and left for dead.' },
      { turn: 11, x: 12, y: 3, note: 'Takes over the wrecked division and leads what is left of it as a reserve.' },
    ] },
    u_sweeny: { uncertain: true, track: [
      { turn: 1, x: 10, y: 3, note: 'Camped close to the landing.' },
      { turn: 2, x: 9, y: 5, note: 'Marches up the Corinth road.' },
      { turn: 3, x: 9, y: 7, note: 'Holds the right of the sunken road, facing open ground at Duncan Field.' },
      { turn: 9, x: 9, y: 7, note: "The target of Ruggles's massed guns." },
      { turn: 10, x: 10, y: 5, note: 'Falls back under fire. Some of his regiments are cut off.' },
      { turn: 11, x: 10, y: 5, note: 'Rests behind the advance.' },
    ] },
    u_mcarthur: { track: [
      { turn: 1, x: 15, y: 3, note: 'Camped near the landing.' },
      { turn: 2, x: 15, y: 4, note: 'Ordered up to the front.' },
      { turn: 3, x: 15, y: 6, note: 'Sent to the far left to help Stuart.' },
      { turn: 4, x: 16, y: 7, note: "Comes into line on Hurlbut's left by 10:30." },
      { turn: 8, x: 16, y: 6, note: "Attacked by Breckinridge's men at about 2:00 and driven back some 300 yards." },
      { turn: 9, x: 15, y: 5, note: 'Falls back as Stuart leaves the field beside him.' },
      { turn: 10, x: 14, y: 3, note: 'Joins the last line.' },
      { turn: 11, x: 14, y: 2, note: "Stays in reserve while Buell's men go forward." },
    ] },
    u_webster: { track: [
      { turn: 1, x: 15, y: 2, note: 'Heavy guns meant for the siege of Corinth, parked near the landing.' },
      { turn: 8, x: 15, y: 2, note: 'Grant tells Webster to line up every gun he can find above the landing.' },
      { turn: 10, x: 15, y: 2, note: 'The big guns and two gunboats in the river meet the last attack of the day.' },
    ] },
    u_dickey: { uncertain: true, track: [
      { turn: 1, x: 10, y: 2, note: 'In camp. The woods leave little for cavalry to do.' },
      { turn: 5, x: 11, y: 4, note: 'Helps round up stragglers behind the line.' },
      { turn: 10, x: 13, y: 3, note: 'Waits behind the guns.' },
      { turn: 14, x: 13, y: 5, note: 'Follows the advance.' },
    ] },

    // ---- Union: the fresh troops ----
    u_ammen: { track: [
      { turn: 10, x: 15, y: 3, note: "Nelson's first brigade off the boats. It goes straight into line on Grant's left." },
      { turn: 11, x: 15, y: 5, note: 'Leads the advance on the left at first light.' },
      { turn: 12, x: 15, y: 7, note: 'Reaches the fields near the Peach Orchard and runs into Hardee.' },
      { turn: 13, x: 15, y: 8, note: 'Fights back and forth over the orchard.' },
      { turn: 14, x: 15, y: 10, note: 'Pushes Hardee back beyond the Hamburg-Purdy road.' },
    ] },
    u_hazen: { track: [
      { turn: 11, x: 14, y: 4, note: 'Crossed in the night. Moves up the Hamburg road beside Ammen.' },
      { turn: 12, x: 14, y: 7, note: 'Reaches the end of the sunken road.' },
      { turn: 13, x: 13, y: 8, note: 'Charges through Davis Wheat Field, takes a battery, and is driven back with heavy losses.' },
      { turn: 14, x: 13, y: 9, note: 'Holds the ground as the Confederates withdraw.' },
    ] },
    u_wsmith: { track: [
      { turn: 11, x: 14, y: 3, note: "Part of Crittenden's division, which finished crossing at about 1:00 AM." },
      { turn: 12, x: 13, y: 5, note: "Comes up on Nelson's right." },
      { turn: 13, x: 12, y: 7, note: 'Attacks across the sunken road at about 11:00 and is thrown back.' },
      { turn: 14, x: 12, y: 9, note: 'Goes forward again as the enemy leaves.' },
    ] },
    u_boyle: { uncertain: true, track: [
      { turn: 11, x: 15, y: 3, note: "Crittenden's other brigade, in support." },
      { turn: 12, x: 14, y: 5, note: 'Follows up the Hamburg road.' },
      { turn: 13, x: 12, y: 6, note: 'Moves into the woods behind the sunken road.' },
      { turn: 14, x: 11, y: 8, note: 'Crosses the ground where Prentiss made his stand.' },
    ] },
    u_rousseau: { uncertain: true, track: [
      { turn: 11, x: 12, y: 2, note: "McCook's leading brigade, landed during the night." },
      { turn: 12, x: 11, y: 4, note: 'Comes up in the center.' },
      { turn: 13, x: 10, y: 6, note: 'Attacks over Duncan Field at noon.' },
      { turn: 14, x: 8, y: 7, note: 'Reaches the crossroads near the church.' },
    ] },
    u_msmith: { uncertain: true, track: [
      { turn: 11, x: 9, y: 2, note: "Lew Wallace's division arrived after dark, having started out on the wrong road. Now it opens the fight on the right." },
      { turn: 12, x: 7, y: 3, note: 'Crosses Tilghman Branch and drives Pond out of Jones Field.' },
      { turn: 13, x: 6, y: 5, note: "Turns the Confederate left." },
      { turn: 14, x: 5, y: 7, note: 'Wheels south toward the church.' },
    ] },
    u_thayer: { uncertain: true, track: [
      { turn: 11, x: 11, y: 2, note: "Wallace's second brigade, beside Morgan Smith's." },
      { turn: 12, x: 9, y: 3, note: 'Beats off Gibson and Wood near Jones Field.' },
      { turn: 13, x: 7, y: 4, note: 'Presses on south.' },
      { turn: 14, x: 7, y: 7, note: 'In sight of Shiloh Church when the firing stops.' },
    ] },

    // ---- Confederate: Hardee's corps ----
    c_cleburne: { track: [
      { turn: 1, x: 5, y: 11, note: 'Advances on Shiloh Church through a swamp that splits the brigade in two.' },
      { turn: 2, x: 5, y: 10, note: 'Charges Sherman\'s line and is thrown back with terrible losses.' },
      { turn: 4, x: 5, y: 9, note: 'The church line finally falls at about 10:00.' },
      { turn: 5, x: 6, y: 9, note: 'Re-forms what is left. The 6th Mississippi has lost 300 of 425 men.' },
      { turn: 8, x: 6, y: 7, note: 'Follows the retreating Union right.' },
      { turn: 10, x: 8, y: 6, note: 'Reaches the Corinth road at dusk.' },
      { turn: 11, x: 7, y: 8, note: 'Spends a wet night in captured camps.' },
      { turn: 14, x: 5, y: 9, note: 'Retreats with a handful of men.' },
    ] },
    c_wood: { uncertain: true, track: [
      { turn: 1, x: 8, y: 11, note: 'Its skirmishers fired the first Confederate volleys, in Fraley Field.' },
      { turn: 2, x: 8, y: 10, note: "Hits Peabody's camps." },
      { turn: 4, x: 8, y: 9, note: 'Swings left toward the crossroads.' },
      { turn: 5, x: 8, y: 8, note: "Helps break McClernand's line, taking several guns." },
      { turn: 7, x: 8, y: 7, note: 'Holds the crossroads.' },
      { turn: 9, x: 8, y: 7, note: "Covers Ruggles's guns." },
      { turn: 12, x: 7, y: 6, note: 'Attacks Lew Wallace in Jones Field and is driven off.' },
      { turn: 13, x: 8, y: 8, note: 'Falls back toward the church.' },
      { turn: 14, x: 7, y: 10, note: 'Retreats toward Corinth.' },
    ] },
    c_shaver: { uncertain: true, track: [
      { turn: 1, x: 9, y: 11, note: "Moves up beside Wood, against Prentiss's right." },
      { turn: 4, x: 9, y: 9, note: "Overruns Peabody's camps, then turns toward the crossroads." },
      { turn: 6, x: 9, y: 9, note: 'Pauses to refill cartridge boxes.' },
      { turn: 8, x: 10, y: 8, note: 'Sent against the sunken road at about 2:30, and fails like the others.' },
      { turn: 11, x: 10, y: 7, note: 'Camps on the sunken road it could not take by day.' },
      { turn: 13, x: 10, y: 9, note: 'Gives ground to the Union advance.' },
      { turn: 14, x: 10, y: 11, note: 'Retreats.' },
    ] },

    // ---- Confederate: Bragg's corps ----
    c_gladden: { track: [
      { turn: 1, x: 11, y: 12, note: "Heads for the center of Prentiss's line." },
      { turn: 2, x: 11, y: 11, note: 'Gladden is mortally wounded by a cannon shot at about 8:45.' },
      { turn: 4, x: 11, y: 9, note: 'Through the camps and on to the sunken road.' },
      { turn: 5, x: 12, y: 8, note: 'Attacks the road and is driven off.' },
      { turn: 8, x: 13, y: 8, note: 'Back in the fight on the right.' },
      { turn: 10, x: 13, y: 7, note: 'Helps surround Prentiss.' },
      { turn: 11, x: 13, y: 9, note: 'Worn down to a few hundred men.' },
      { turn: 13, x: 12, y: 10, note: 'Falls back under pressure.' },
      { turn: 14, x: 12, y: 12, note: 'Retreats.' },
    ] },
    c_chalmers: { track: [
      { turn: 1, x: 13, y: 11, note: 'On the right of the second line.' },
      { turn: 2, x: 12, y: 10, note: "Strikes the left of Prentiss's camps." },
      { turn: 4, x: 15, y: 10, note: 'Sent to the far right at about 9:30 to deal with a Union force by the river.' },
      { turn: 5, x: 16, y: 10, note: "Fights Stuart's brigade through the ravines." },
      { turn: 7, x: 17, y: 9, note: 'Follows Stuart north along the river.' },
      { turn: 9, x: 17, y: 7, note: 'The way to the landing looks open.' },
      { turn: 10, x: 17, y: 5, note: 'Tries to cross Dill Branch at about 6:00 under fire from siege guns and gunboats. It is the last attack of the day.' },
      { turn: 11, x: 16, y: 7, note: 'Pulled back in the night.' },
      { turn: 12, x: 16, y: 9, note: "Meets Nelson's advance near the Peach Orchard." },
      { turn: 14, x: 16, y: 11, note: 'Retreats.' },
    ] },
    c_jackson: { track: [
      { turn: 1, x: 13, y: 12, note: 'Follows Chalmers.' },
      { turn: 2, x: 13, y: 10, note: "Comes in on the left of Prentiss's camps." },
      { turn: 4, x: 15, y: 9, note: 'Sent to the right with Chalmers.' },
      { turn: 5, x: 16, y: 9, note: "Drives back Stuart's brigade." },
      { turn: 9, x: 16, y: 7, note: 'Pushes north toward the landing.' },
      { turn: 10, x: 16, y: 5, note: 'Joins the last charge at Dill Branch with empty cartridge boxes and only bayonets.' },
      { turn: 11, x: 15, y: 6, note: 'Scattered in the dark.' },
      { turn: 12, x: 15, y: 9, note: 'Broken up, with its regiments fighting under other commanders.' },
      { turn: 14, x: 15, y: 12, note: 'Retreats.' },
    ] },
    c_anderson: { uncertain: true, track: [
      { turn: 1, x: 6, y: 12, note: 'In the second line, behind Cleburne.' },
      { turn: 2, x: 6, y: 10, note: "Takes its turn against Sherman's line at the church." },
      { turn: 4, x: 7, y: 9, note: 'Past the church at last.' },
      { turn: 6, x: 7, y: 8, note: "Fights McClernand's counterattack." },
      { turn: 8, x: 9, y: 8, note: 'Sent against the sunken road.' },
      { turn: 11, x: 9, y: 7, note: 'Spends the night in the captured sunken road.' },
      { turn: 13, x: 8, y: 9, note: 'Holds near the church while the army gets ready to leave.' },
      { turn: 14, x: 7, y: 11, note: 'Retreats.' },
    ] },
    c_gibson: { track: [
      { turn: 1, x: 9, y: 12, note: 'In the second line.' },
      { turn: 4, x: 10, y: 10, note: 'Moves up through the captured camps.' },
      { turn: 6, x: 11, y: 8, note: 'Makes four unsupported attacks on the sunken road between noon and 2:00. Bragg keeps ordering him back in.' },
      { turn: 8, x: 11, y: 9, note: 'Falls back, badly cut up.' },
      { turn: 11, x: 9, y: 8, note: 'Shifts toward the left.' },
      { turn: 12, x: 8, y: 7, note: 'Sent with Wood against Lew Wallace, and driven back.' },
      { turn: 14, x: 7, y: 9, note: 'Retreats past the church.' },
    ] },
    c_pond: { uncertain: true, track: [
      { turn: 1, x: 2, y: 11, note: 'On the far left, watching Owl Creek.' },
      { turn: 3, x: 3, y: 9, note: 'Edges forward along the creek.' },
      { turn: 5, x: 3, y: 6, note: "Through McDowell's empty camps." },
      { turn: 8, x: 4, y: 5, note: 'Follows the Union right toward Jones Field.' },
      { turn: 9, x: 5, y: 4, note: 'Crosses Jones Field as the Union right pulls away.' },
      { turn: 10, x: 6, y: 3, note: 'Attacks across Tilghman Branch and is badly shot up.' },
      { turn: 11, x: 6, y: 4, note: 'Alone in front of the whole Union right at dawn.' },
      { turn: 12, x: 5, y: 6, note: 'Pulls back before Lew Wallace can cut it off.' },
      { turn: 13, x: 5, y: 8, note: 'Falls back on the church.' },
      { turn: 14, x: 4, y: 10, note: 'Retreats.' },
    ] },
    c_hodgson: { uncertain: true, track: [
      { turn: 1, x: 4, y: 13, note: 'New Orleans gunners. Another company of the battalion fought at Bull Run.' },
      { turn: 2, x: 4, y: 11, note: 'Shells the Union camps around the church.' },
      { turn: 5, x: 7, y: 10, note: 'Follows the infantry past the church.' },
      { turn: 9, x: 8, y: 8, note: "Joins Ruggles's line of guns facing Duncan Field." },
      { turn: 13, x: 7, y: 10, note: 'Covers the church crossroads.' },
      { turn: 14, x: 8, y: 11, note: 'Retreats toward Corinth.' },
    ] },
    c_swett: { uncertain: true, track: [
      { turn: 1, x: 8, y: 12, note: "Duels with the guns in Prentiss's camps." },
      { turn: 5, x: 9, y: 10, note: 'Moves up through the camps.' },
      { turn: 9, x: 9, y: 9, note: "In Ruggles's massed battery: 53 guns by one count, the most yet seen on an American field." },
      { turn: 13, x: 9, y: 11, note: 'Slows the Union advance.' },
      { turn: 14, x: 8, y: 13, note: 'Retreats.' },
    ] },
    c_robertson: { uncertain: true, track: [
      { turn: 1, x: 12, y: 12, note: "Supports Gladden's attack." },
      { turn: 5, x: 11, y: 10, note: 'Fires on the sunken road.' },
      { turn: 9, x: 10, y: 9, note: "On the right of Ruggles's massed guns." },
      { turn: 11, x: 11, y: 10, note: 'Near the Wheat Field.' },
      { turn: 14, x: 10, y: 13, note: 'Retreats.' },
    ] },
    c_forrest: { track: [
      { turn: 1, x: 16, y: 13, note: 'Guards the crossing of Lick Creek, well away from the fighting.' },
      { turn: 5, x: 14, y: 11, note: 'Tired of waiting, rides toward the battle.' },
      { turn: 8, x: 14, y: 10, note: 'Looks for a way into the fight at the sunken road.' },
      { turn: 10, x: 17, y: 7, note: "His scouts, in captured Union coats, see Buell's men landing. He cannot get anyone to act on it." },
      { turn: 12, x: 17, y: 9, note: 'Skirmishes on the flank.' },
      { turn: 14, x: 14, y: 10, note: 'Covers the retreat. The next day he is shot leading a charge on the pursuers, and survives.' },
    ] },

    // ---- Confederate: Polk's corps ----
    c_russell: { uncertain: true, track: [
      { turn: 2, x: 4, y: 12, note: 'Third line, coming up the Corinth road.' },
      { turn: 3, x: 4, y: 10, note: "The third brigade in a row to try Sherman's line." },
      { turn: 6, x: 5, y: 8, note: 'Past the church and into the Union camps.' },
      { turn: 7, x: 6, y: 8, note: 'Fights around the crossroads.' },
      { turn: 9, x: 7, y: 7, note: 'Moves up behind the Union center.' },
      { turn: 10, x: 9, y: 6, note: 'Cuts the Corinth road behind the sunken road.' },
      { turn: 11, x: 7, y: 7, note: 'Camps near the crossroads.' },
      { turn: 13, x: 6, y: 8, note: 'Covers the road back to Corinth.' },
      { turn: 14, x: 5, y: 10, note: 'Retreats.' },
    ] },
    c_stewart: { track: [
      { turn: 2, x: 7, y: 12, note: 'Third line.' },
      { turn: 4, x: 7, y: 11, note: 'Waits for a gap.' },
      { turn: 6, x: 9, y: 8, note: 'Attacks the right of the sunken road at noon and is thrown back.' },
      { turn: 8, x: 7, y: 9, note: 'Re-forms by the church.' },
      { turn: 10, x: 8, y: 9, note: 'Waits in reserve as the sunken road falls.' },
      { turn: 13, x: 7, y: 7, note: "Joins Cheatham's counterattack near Water Oaks Pond." },
      { turn: 14, x: 6, y: 9, note: 'Retreats.' },
    ] },
    c_stephens: { track: [
      { turn: 2, x: 10, y: 13, note: 'Third line.' },
      { turn: 3, x: 10, y: 12, note: 'Moves up behind the center.' },
      { turn: 5, x: 11, y: 9, note: 'Cheatham leads it in the first assault on the sunken road.' },
      { turn: 7, x: 13, y: 9, note: 'Shifts right, toward the Peach Orchard.' },
      { turn: 10, x: 13, y: 8, note: 'Joins the final rush.' },
      { turn: 12, x: 12, y: 9, note: 'Holds the line of the Hamburg-Purdy road.' },
      { turn: 14, x: 10, y: 10, note: 'Retreats.' },
    ] },

    // ---- Confederate: Breckinridge's reserve ----
    c_trabue: { track: [
      { turn: 3, x: 3, y: 13, note: 'The Kentucky "Orphan" Brigade, sent to the left while the rest of the Reserve goes right.' },
      { turn: 4, x: 4, y: 12, note: 'Comes up behind the church.' },
      { turn: 6, x: 4, y: 8, note: 'Runs into the Union counterattack and fights it for more than an hour.' },
      { turn: 8, x: 6, y: 6, note: 'Pushes across Jones Field.' },
      { turn: 10, x: 8, y: 5, note: "Helps cut off Prentiss from the north." },
      { turn: 11, x: 6, y: 7, note: 'Camps near the church.' },
      { turn: 13, x: 6, y: 9, note: 'Holds the church while the rest of the army starts back.' },
      { turn: 14, x: 5, y: 11, note: 'Part of the rear guard south of Shiloh Church.' },
    ] },
    c_bowen: { track: [
      { turn: 3, x: 13, y: 14, note: 'The Reserve comes up.' },
      { turn: 4, x: 14, y: 13, note: 'Sent to the right at about 10:00.' },
      { turn: 6, x: 15, y: 11, note: 'Forms behind Chalmers and Jackson.' },
      { turn: 8, x: 16, y: 8, note: 'Attacks McArthur east of the orchard. Bowen is wounded.' },
      { turn: 10, x: 15, y: 7, note: 'Swings left to help close the ring.' },
      { turn: 12, x: 14, y: 9, note: 'Gives ground slowly.' },
      { turn: 14, x: 14, y: 11, note: 'Falls back as part of the rear guard.' },
    ] },
    c_statham: { track: [
      { turn: 3, x: 15, y: 14, note: 'The Reserve comes up.' },
      { turn: 4, x: 14, y: 12, note: 'Sent to the right at about 10:00.' },
      { turn: 6, x: 14, y: 10, note: 'Trades fire with Hurlbut across the cotton field.' },
      { turn: 8, x: 14, y: 9, note: 'General Johnston rides at the front of its charge on the Peach Orchard. Minutes later he is dying.' },
      { turn: 9, x: 14, y: 8, note: 'Into the orchard as Hurlbut leaves.' },
      { turn: 10, x: 14, y: 6, note: 'Pushes toward the landing.' },
      { turn: 11, x: 14, y: 8, note: 'Camps by the orchard.' },
      { turn: 13, x: 14, y: 10, note: 'Falls back.' },
      { turn: 14, x: 13, y: 12, note: 'Retreats with the rear guard.' },
    ] },
  },
};
