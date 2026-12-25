// Where each unit really went at Champion Hill, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Champion Hill" and its orders of battle, with
// well-known details about single units from general histories. Wikipedia says
// little about single brigades, so the places and times here are only roughly right,
// and the quiet units are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const CHAMPION_HILL_HISTORY: ScenarioHistory = {
  times: [
    'May 16, 7 AM', 'May 16, 9 AM', 'May 16, 10:30 AM', 'May 16, 11 AM', 'May 16, 11:30 AM', 'May 16, noon', 'May 16, 1 PM',
    'May 16, 2 PM', 'May 16, 2:30 PM', 'May 16, 3 PM', 'May 16, 3:30 PM', 'May 16, 4:30 PM', 'May 16, 5:30 PM', 'May 16, 7 PM', 'May 16, 8 PM',
  ],
  units: {
    c_engineers: { track: [
      { turn: 1, x: 6, y: 13, note: 'The Raymond Road bridge washed away on Thursday. Lockett has just built it again.' },
      { turn: 11, x: 3, y: 11, note: 'Keeps the crossing open for the retreat.' },
    ] },
    // ---- Union: Hovey ----
    u_mcginnis: { track: [
      { turn: 1, x: 13, y: 3, note: 'Marches past the Champion house. Mrs. Champion and her children go down to the cellar.' },
      { turn: 3, x: 12, y: 4, note: 'Forms at the foot of the hill, and waits for Grant.' },
      { turn: 5, x: 10, y: 4, note: 'Up the hill at a run. The front rank drops flat as the guns fire, gets up and takes them.' },
      { turn: 7, x: 10, y: 5, note: 'On the top, with eleven captured guns.' },
      { turn: 8, x: 11, y: 4, note: "Thrown off by Bowen's men. No division has lost more today." },
      { turn: 10, x: 11, y: 4, note: 'Behind the guns.' },
      { turn: 12, x: 10, y: 4, note: 'Back on the hill, among the dead.' },
    ] },
    u_slack: { track: [
      { turn: 1, x: 14, y: 4, note: 'Behind McGinnis.' },
      { turn: 3, x: 13, y: 4, note: 'On the left of the road.' },
      { turn: 5, x: 11, y: 4, note: 'Through the woods beside the road.' },
      { turn: 7, x: 11, y: 6, note: 'Fights toward the crossroads. Among these Iowa men is the "Temperance Regiment", which had promised not to drink.' },
      { turn: 8, x: 12, y: 5, note: 'Driven back through its own line.' },
      { turn: 10, x: 13, y: 5, note: 'Behind the guns.' },
      { turn: 12, x: 12, y: 5, note: 'Counts its men. One in three is gone.' },
    ] },
    u_hoveyguns: { track: [
      { turn: 1, x: 14, y: 2, note: 'On the fields by the Champion house.' },
      { turn: 8, x: 13, y: 4, note: "Sixteen guns in one line shoot into the side of Bowen's attack." },
    ] },

    // ---- Union: Logan ----
    u_jesmith: { track: [
      { turn: 1, x: 13, y: 1, note: 'Turns off the road to the right.' },
      { turn: 3, x: 11, y: 3, note: "In line on Hovey's right." },
      { turn: 5, x: 10, y: 3, note: 'Up the north side of the hill.' },
      { turn: 6, x: 9, y: 3, note: "Breaks S. D. Lee's line." },
      { turn: 8, x: 9, y: 4, note: 'Holds on when Hovey is driven back.' },
      { turn: 11, x: 9, y: 6, note: 'Goes forward again.' },
      { turn: 13, x: 7, y: 6, note: 'On the road to the bridge.' },
    ] },
    u_leggett: { track: [
      { turn: 1, x: 13, y: 2, note: 'Follows.' },
      { turn: 3, x: 11, y: 2, note: 'In the second line.' },
      { turn: 5, x: 10, y: 2, note: 'On the right of John Smith.' },
      { turn: 6, x: 8, y: 3, note: 'Around the hill.' },
      { turn: 8, x: 8, y: 4, note: 'Holds the north end of the ridge.' },
      { turn: 11, x: 8, y: 6, note: 'Goes forward.' },
      { turn: 13, x: 6, y: 7, note: 'On the road to the bridge.' },
    ] },
    u_jdstevenson: { track: [
      { turn: 1, x: 12, y: 1, note: 'Behind the others.' },
      { turn: 3, x: 10, y: 2, note: 'Goes far around to the right.' },
      { turn: 5, x: 8, y: 3, note: 'Finds the end of the Confederate line.' },
      { turn: 6, x: 7, y: 4, note: "Rolls it up and takes seven guns. For an hour this brigade sits on Pemberton's road home, and nobody on the Union side knows it." },
      { turn: 8, x: 7, y: 4, note: 'Called back to help Hovey. The road is open again.' },
      { turn: 12, x: 6, y: 5, note: 'Goes back to the road.' },
    ] },
    u_degolyer: { track: [
      { turn: 1, x: 14, y: 1, note: 'Follows Logan.' },
      { turn: 4, x: 12, y: 2, note: 'Unlimbers below the hill.' },
      { turn: 6, x: 9, y: 2, note: "Fires canister into Barton's men from close by." },
    ] },

    // ---- Union: Crocker ----
    u_sanborn: { track: [
      { turn: 5, x: 13, y: 2, note: 'Comes up at the double.' },
      { turn: 7, x: 11, y: 3, note: 'Sent to help Logan.' },
      { turn: 9, x: 10, y: 3, note: 'Holds the shoulder of the hill.' },
      { turn: 12, x: 9, y: 5, note: 'Over the hill.' },
      { turn: 14, x: 8, y: 7, note: 'At the crossroads.' },
    ] },
    u_holmes: { track: [
      { turn: 5, x: 14, y: 1, note: 'The last up. Two regiments only.' },
      { turn: 8, x: 12, y: 3, note: 'Behind the guns.' },
      { turn: 10, x: 11, y: 3, note: 'Goes in beside the guns, and turns the fight around.' },
      { turn: 11, x: 10, y: 4, note: 'Over the hill for the third time today.' },
      { turn: 12, x: 11, y: 7, note: 'Takes five guns from the Alabamians.' },
      { turn: 14, x: 9, y: 7, note: 'At the crossroads.' },
    ] },
    u_boomer: { track: [
      { turn: 5, x: 15, y: 2, note: 'Comes up.' },
      { turn: 7, x: 13, y: 3, note: 'Behind Hovey.' },
      { turn: 9, x: 11, y: 5, note: "Runs into the gap as Hovey's men come out of it, and stops Bowen's charge for half an hour. Half of some regiments fall." },
      { turn: 12, x: 11, y: 6, note: 'Goes forward with the rest.' },
    ] },
    u_dillon: { track: [
      { turn: 5, x: 13, y: 1, note: 'Comes up.' },
      { turn: 8, x: 12, y: 4, note: 'In the line of guns.' },
    ] },

    // ---- Union: McClernand ----
    u_garrard: { track: [
      { turn: 1, x: 17, y: 8, note: 'Meets pickets on the Middle Road, and stops.' },
      { turn: 4, x: 15, y: 8, note: '"Feels" the enemy, as ordered.' },
      { turn: 10, x: 13, y: 8, note: 'Goes forward at last.' },
      { turn: 12, x: 11, y: 8, note: 'Reaches the crossroads.' },
    ] },
    u_lindsey: { uncertain: true, track: [
      { turn: 1, x: 18, y: 8, note: 'Behind Garrard.' },
      { turn: 4, x: 15, y: 9, note: 'In the woods beside the road.' },
      { turn: 10, x: 13, y: 9, note: 'Goes forward.' },
      { turn: 12, x: 11, y: 9, note: 'Takes prisoners in the woods.' },
      { turn: 14, x: 9, y: 10, note: 'Too late for Loring.' },
    ] },
    u_osterguns: { uncertain: true, track: [
      { turn: 1, x: 19, y: 8, note: 'Follows.' },
      { turn: 5, x: 16, y: 8, note: 'By the road.' },
    ] },
    u_benton: { track: [
      { turn: 1, x: 20, y: 8, note: 'In reserve.' },
      { turn: 4, x: 17, y: 8, note: 'Waits.' },
      { turn: 10, x: 14, y: 8, note: 'Goes forward.' },
      { turn: 11, x: 11, y: 8, note: 'Along the Middle Road, over the crossroads.' },
      { turn: 12, x: 8, y: 8, note: 'After the enemy, to the creek.' },
      { turn: 13, x: 5, y: 8, note: 'Down to the creek.' },
      { turn: 14, x: 5, y: 6, note: 'Puts out the fire on the bridge.' },
      { turn: 15, x: 3, y: 6, takes: true, note: 'Over the bridge, and in Edwards Station by midnight.' },
    ] },
    u_lawler: { track: [
      { turn: 1, x: 20, y: 7, note: 'In reserve.' },
      { turn: 4, x: 17, y: 7, note: 'Waits.' },
      { turn: 10, x: 14, y: 7, note: 'Goes forward.' },
      { turn: 11, x: 12, y: 8, note: 'Along the road.' },
      { turn: 12, x: 9, y: 8, note: 'After the enemy.' },
      { turn: 14, x: 6, y: 8, note: 'Down to the creek.' },
    ] },
    u_burbridge: { track: [
      { turn: 1, x: 17, y: 12, note: 'Meets the enemy first of all, on the Raymond Road. The battle starts here.' },
      { turn: 3, x: 15, y: 12, note: 'Stopped by a broken bridge and some guns.' },
      { turn: 11, x: 14, y: 12, note: 'Pushes on a little.' },
      { turn: 13, x: 14, y: 11, note: 'Faces Tilghman, who will not move.' },
    ] },
    u_landram: { uncertain: true, track: [
      { turn: 1, x: 18, y: 12, note: 'Behind Burbridge.' },
      { turn: 4, x: 16, y: 11, note: 'In support.' },
    ] },
    u_ajguns: { uncertain: true, track: [
      { turn: 1, x: 19, y: 12, note: 'Follows.' },
      { turn: 3, x: 16, y: 12, note: "Trades shots with Loring's guns all afternoon. One of these shells kills Tilghman." },
    ] },
    u_gasmith: { uncertain: true, track: [
      { turn: 6, x: 19, y: 12, note: 'In support.' },
      { turn: 9, x: 17, y: 11, note: 'Behind A. J. Smith.' },
    ] },
    u_tksmith: { uncertain: true, track: [
      { turn: 6, x: 19, y: 13, note: 'In support.' },
      { turn: 9, x: 17, y: 13, note: 'Behind A. J. Smith.' },
    ] },

    // ---- Confederate: Stevenson ----
    c_sdlee: { track: [
      { turn: 1, x: 9, y: 4, note: 'Sees a column of dust on the Jackson Road, and takes his men up the hill without waiting for orders.' },
      { turn: 5, x: 9, y: 4, note: 'Three horses are shot under him.' },
      { turn: 6, x: 8, y: 5, note: 'Pushed off the hill.' },
      { turn: 8, x: 8, y: 7, note: 'Holds the road behind it.' },
      { turn: 11, x: 7, y: 7, note: 'Outflanked for the third time.' },
      { turn: 12, x: 6, y: 9, note: 'Cut off from the bridge, and off to the ford.' },
      { turn: 13, x: 4, y: 12, note: 'Over the creek.' },
    ] },
    c_cumming: { track: [
      { turn: 1, x: 11, y: 6, note: 'Guards the crossroads.' },
      { turn: 3, x: 10, y: 5, note: 'Bends his line around the top of the hill.' },
      { turn: 5, x: 10, y: 6, note: "Hovey's charge breaks it open at the corner." },
      { turn: 7, x: 8, y: 8, note: 'The Georgians, in their first battle, run back to the crossroads.' },
      { turn: 11, x: 7, y: 9, note: 'In pieces.' },
      { turn: 12, x: 6, y: 11, note: 'Off to the ford.' },
      { turn: 13, x: 3, y: 12, note: 'Over the creek.' },
    ] },
    c_barton: { track: [
      { turn: 1, x: 9, y: 9, note: 'Near the crossroads.' },
      { turn: 4, x: 8, y: 7, note: 'Runs a mile and a half to the left.' },
      { turn: 5, x: 7, y: 5, note: "Attacks Logan's flank, and is hit in his own." },
      { turn: 6, x: 6, y: 5, note: 'Beaten, and cut off from the rest.' },
      { turn: 7, x: 3, y: 7, note: 'Back over the bridge. He has lost 900 men and all of his guns.' },
      { turn: 12, x: 2, y: 6, note: 'Behind the creek.' },
    ] },
    c_awreynolds: { track: [
      { turn: 1, x: 5, y: 7, note: 'Guards four hundred wagons, which are in the way of everybody.' },
      { turn: 3, x: 4, y: 6, note: 'Gets them over the bridge.' },
      { turn: 5, x: 2, y: 7, note: 'On the road to the west, with the wagons.' },
    ] },
    c_corput: { track: [
      { turn: 1, x: 8, y: 6, note: 'With Barton.' },
      { turn: 5, x: 7, y: 6, note: 'In the fields on the left.' },
      { turn: 6, x: 7, y: 7, note: "Loses its guns to J. D. Stevenson's men." },
      { turn: 8, x: 7, y: 8, note: 'Nothing left but a few men.' },
      { turn: 12, x: 5, y: 11, note: 'Off to the ford.' },
    ] },
    c_waddell: { track: [
      { turn: 1, x: 10, y: 7, note: 'At the crossroads.' },
      { turn: 5, x: 9, y: 7, note: "Shoots down the road at Hovey's men." },
      { turn: 11, x: 9, y: 9, note: 'Lost, taken back and lost again.' },
    ] },

    // ---- Confederate: Bowen ----
    c_cockrell: { track: [
      { turn: 1, x: 11, y: 9, note: 'On the ridge, facing east.' },
      { turn: 6, x: 10, y: 9, note: 'Called to the crossroads.' },
      { turn: 7, x: 10, y: 7, note: 'Through the beaten Georgians. "We thought that hell had broken loose."' },
      { turn: 8, x: 10, y: 6, note: 'Takes the hill back.' },
      { turn: 9, x: 10, y: 5, note: 'Over the top and down the other side. He gets within six hundred yards of Grant and his wagons.' },
      { turn: 10, x: 10, y: 7, note: 'Out of cartridges, and alone. He falls back.' },
      { turn: 11, x: 10, y: 9, note: 'Off the road.' },
      { turn: 12, x: 9, y: 11, note: 'To the south.' },
      { turn: 13, x: 7, y: 11, note: 'On the way to the ford.' },
      { turn: 14, x: 6, y: 12, note: 'At the ford, and on to the Big Black River.' },
    ] },
    c_green: { track: [
      { turn: 1, x: 12, y: 9, note: 'On the ridge.' },
      { turn: 6, x: 11, y: 8, note: 'Called to the crossroads.' },
      { turn: 8, x: 11, y: 7, note: "On Cockrell's right." },
      { turn: 9, x: 11, y: 6, note: 'Takes back the guns that Cumming lost.' },
      { turn: 10, x: 11, y: 7, note: 'Falls back with the Missourians.' },
      { turn: 11, x: 11, y: 10, note: 'To the south.' },
      { turn: 12, x: 10, y: 11, note: 'Along the Raymond Road.' },
      { turn: 13, x: 8, y: 12, note: 'Holds the ford for Loring, who does not come.' },
      { turn: 14, x: 5, y: 12, note: 'Over the ford at last.' },
    ] },
    c_bowenguns: { track: [
      { turn: 1, x: 11, y: 10, note: 'Faces east.' },
      { turn: 8, x: 10, y: 8, note: 'At the crossroads.' },
      { turn: 11, x: 9, y: 10, note: 'Falls back.' },
      { turn: 13, x: 6, y: 13, note: 'To the ford.' },
    ] },

    // ---- Confederate: Loring ----
    c_featherston: { track: [
      { turn: 1, x: 11, y: 11, note: 'Faces the Raymond Road.' },
      { turn: 9, x: 10, y: 11, note: 'Ordered to help Bowen. He takes a long way around.' },
      { turn: 11, x: 8, y: 9, note: 'Arrives when it is over, and covers the retreat.' },
      { turn: 13, x: 8, y: 11, note: 'Falls back to the south.' },
    ] },
    c_buford: { track: [
      { turn: 1, x: 12, y: 10, note: 'Faces the Raymond Road.' },
      { turn: 9, x: 11, y: 10, note: 'Starts north.' },
      { turn: 11, x: 8, y: 11, note: "Meets the beaten men of Stevenson's division coming the other way." },
      { turn: 13, x: 9, y: 13, note: 'With Loring. The ford is under fire by now, and the whole division marches off through swamps in the dark, without its guns, and never comes back to Vicksburg.' },
    ] },
    c_tilghman: { track: [
      { turn: 1, x: 13, y: 12, note: 'By the Raymond Road.' },
      { turn: 3, x: 12, y: 12, note: 'On a ridge behind the creek.' },
      { turn: 10, x: 10, y: 12, note: '1,500 men hold the last road against two divisions.' },
      { turn: 13, x: 10, y: 12, note: 'Tilghman gets down to aim a cannon himself, and a shell goes right through him.' },
    ] },
    c_cowan: { track: [
      { turn: 1, x: 10, y: 13, note: 'On the ridge by the Coker house.' },
      { turn: 13, x: 9, y: 12, note: 'Fires until dark.' },
    ] },
    c_wadams: { track: [
      { turn: 1, x: 15, y: 12, note: 'Fires the first shots of the day.' },
      { turn: 2, x: 14, y: 12, note: 'Falls back to a bridge that is broken.' },
      { turn: 4, x: 12, y: 11, note: 'Guards the flank.' },
      { turn: 12, x: 8, y: 13, note: 'Covers the retreat.' },
    ] },
  },
};
