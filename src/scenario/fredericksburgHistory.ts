// Where each unit really went at Fredericksburg, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Fredericksburg" and its orders of battle,
// with well-known details about single units from general histories. Who stood where
// behind the stone wall, and when, is told in different ways, so those tracks and
// the quiet parts of the line are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const FREDERICKSBURG_HISTORY: ScenarioHistory = {
  times: [
    'Dec 11, 5 AM', 'Dec 11, 11 AM', 'Dec 11, 3 PM', 'Dec 12, noon',
    'Dec 13, 8:30 AM', 'Dec 13, 9:30 AM', 'Dec 13, 10:30 AM', 'Dec 13, noon', 'Dec 13, 12:30 PM', 'Dec 13, 1 PM', 'Dec 13, 1:30 PM',
    'Dec 13, 2 PM', 'Dec 13, 2:30 PM', 'Dec 13, 3 PM', 'Dec 13, 3:30 PM', 'Dec 13, 4 PM', 'Dec 13, 5 PM', 'Dec 13, 6 PM',
  ],
  units: {
    u_engineers: { track: [
      { turn: 1, x: 18, y: 2, lays: { x: 17, y: 2 }, note: 'Ties boats together in the fog, until the first shots come from the houses.' },
      { turn: 2, x: 17, y: 2, note: 'Runs out on the bridge again and again, and is shot down each time.' },
      { turn: 3, x: 17, y: 2, lays: { x: 16, y: 2 }, note: 'Finishes the bridge, once infantry has rowed over and cleared the houses.' },
      { turn: 4, x: 18, y: 0, note: 'Off the bridge, and out of the way of the army.' },
    ] },
    u_engineers2: { track: [
      { turn: 1, x: 18, y: 4, lays: { x: 17, y: 4 }, note: 'At the bridge by the middle of the town. Captain Brainerd is wounded in the arm.' },
      { turn: 2, x: 17, y: 4, note: 'Runs out on the bridge again and again, and is shot down each time.' },
      { turn: 3, x: 17, y: 4, lays: { x: 16, y: 4 }, note: 'Finishes the bridge, once infantry has rowed over and cleared the houses.' },
      { turn: 4, x: 18, y: 5, note: 'Off the bridge, and out of the way of the army.' },
    ] },
    c_signal: { uncertain: true, track: [
      { turn: 5, x: 5, y: 6, note: 'Beside Lee, who can see the whole field from here.' },
    ] },
    // ---- Union: French's division ----
    u_kimball: { track: [
      { turn: 1, x: 20, y: 2, note: "Waits for the bridges." },
      { turn: 5, x: 13, y: 3, note: 'Waits in the streets, in a fog full of shells.' },
      { turn: 7, x: 12, y: 3, note: 'Over the canal on narrow bridges.' },
      { turn: 8, x: 10, y: 3, note: 'First against the wall. A quarter of the brigade is lost, and Kimball is badly wounded.' },
      { turn: 9, x: 10, y: 3, note: 'Lies flat in the mud. Nobody can go forward, and nobody can stand up to go back.' },
      { turn: 17, x: 11, y: 3, note: 'Creeps back in the dark.' },
    ] },
    u_andrews: { track: [
      { turn: 1, x: 20, y: 3, note: "Waits for the bridges." },
      { turn: 5, x: 13, y: 2, note: 'In the town.' },
      { turn: 8, x: 11, y: 2, note: 'Behind Kimball.' },
      { turn: 9, x: 10, y: 2, note: 'Loses nearly half its men in a few minutes.' },
      { turn: 17, x: 11, y: 2, note: 'Back to the town at night.' },
    ] },
    u_palmer: { track: [
      { turn: 1, x: 20, y: 4, note: "Waits for the bridges." },
      { turn: 5, x: 13, y: 4, note: 'In the town.' },
      { turn: 8, x: 11, y: 4, note: "The third line of French's division." },
      { turn: 9, x: 10, y: 4, note: 'Stopped like the others.' },
      { turn: 17, x: 13, y: 4, note: 'Back to the town at night.' },
    ] },

    // ---- Union: Hancock's division ----
    u_zook: { track: [
      { turn: 1, x: 21, y: 3, note: "Waits for the bridges." },
      { turn: 5, x: 14, y: 3, note: 'In the town.' },
      { turn: 8, x: 12, y: 2, note: 'Over the canal.' },
      { turn: 9, x: 9, y: 2, note: "Goes over the men of French's division, who lie on the ground. Some get within sixty yards of the wall." },
      { turn: 17, x: 13, y: 3, note: 'Back to the town at night.' },
    ] },
    u_meagher: { track: [
      { turn: 1, x: 21, y: 2, note: "Waits for the bridges." },
      { turn: 5, x: 14, y: 2, note: 'The Irish Brigade puts green boxwood in its caps.' },
      { turn: 8, x: 12, y: 3, note: 'Over the canal.' },
      { turn: 10, x: 9, y: 3, note: 'Forty yards from the wall. Of 1,200 men, 545 are killed or wounded.' },
      { turn: 12, x: 11, y: 3, note: 'What is left falls back.' },
      { turn: 13, x: 14, y: 3, note: 'In the town. Their banquet for the new flags is held two days later anyway.' },
    ] },
    u_caldwell: { track: [
      { turn: 1, x: 21, y: 4, note: "Waits for the bridges." },
      { turn: 5, x: 14, y: 4, note: 'In the town.' },
      { turn: 9, x: 12, y: 4, note: 'Over the canal.' },
      { turn: 10, x: 9, y: 4, note: 'Colonel Nelson Miles asks to charge with the bayonet, and is shot in the throat. Caldwell is hit twice.' },
      { turn: 17, x: 14, y: 4, note: 'Back to the town at night.' },
    ] },

    // ---- Union: Howard and Sturgis ----
    u_owen: { track: [
      { turn: 1, x: 19, y: 3, note: "Waits for the bridges." },
      { turn: 5, x: 15, y: 2, note: 'Waits by the river.' },
      { turn: 10, x: 12, y: 2, note: 'Told to go around the wall. Then French and Hancock call for help, and he goes straight at it.' },
      { turn: 11, x: 10, y: 1, note: 'Lies down in front of the wall.' },
      { turn: 17, x: 13, y: 1, note: 'Back in the town.' },
    ] },
    u_hall: { track: [
      { turn: 1, x: 19, y: 2, note: "Across the river from the town. In the afternoon its men row over in the boats and fight from house to house." },
      { turn: 5, x: 15, y: 3, note: 'These are the men who rowed over the river two days ago, under fire, and cleared the town house by house.' },
      { turn: 10, x: 12, y: 3, note: 'Over the canal.' },
      { turn: 12, x: 11, y: 2, note: 'Charges twice. Hall is wounded.' },
      { turn: 17, x: 14, y: 2, note: 'Back in the town.' },
    ] },
    u_sully: { track: [
      { turn: 1, x: 19, y: 4, note: "Waits for the bridges." },
      { turn: 5, x: 15, y: 4, note: 'In reserve.' },
      { turn: 11, x: 12, y: 4, note: 'Two of its regiments go forward.' },
      { turn: 13, x: 11, y: 3, note: 'Holds the ground by the canal.' },
      { turn: 17, x: 15, y: 3, note: 'Back in the town.' },
    ] },
    u_ferrero: { track: [
      { turn: 1, x: 19, y: 5, note: "Waits for the bridges." },
      { turn: 5, x: 14, y: 5, note: 'In the town.' },
      { turn: 10, x: 13, y: 4, note: 'Moves up.' },
      { turn: 12, x: 11, y: 5, note: "Attacks along the railroad cut. Sturgis's division loses a thousand men here." },
      { turn: 17, x: 14, y: 5, note: 'Back in the town.' },
    ] },
    u_nagle: { track: [
      { turn: 1, x: 20, y: 5, note: "Waits for the bridges." },
      { turn: 5, x: 13, y: 5, note: 'In the town.' },
      { turn: 10, x: 12, y: 4, note: 'Over the canal.' },
      { turn: 11, x: 10, y: 5, note: 'Goes in to the left of Ferrero, and loses its way among ditches and fences.' },
      { turn: 17, x: 13, y: 5, note: 'Back in the town.' },
    ] },
    u_hazard: { track: [
      { turn: 1, x: 18, y: 1, note: "Waits for the bridges." },
      { turn: 5, x: 13, y: 1, note: 'Waits for the fog to rise.' },
      { turn: 13, x: 11, y: 4, note: 'Gallops out to within 150 yards of the wall. "I would rather lose my guns than lose my men," says Couch.' },
      { turn: 16, x: 12, y: 3, note: 'Comes back with a third of its gunners.' },
    ] },
    u_ambulance2: { uncertain: true, track: [
      { turn: 1, x: 20, y: 1, note: "Waits for the bridges." },
      { turn: 5, x: 17, y: 4, note: "Parked at the bridges. The wounded are carried out of the town at night, when the Confederate guns cannot see." },
    ] },
    u_hunt: { track: [
      { turn: 1, x: 18, y: 3, note: "Throws thousands of shells into the town. The Mississippians sit in the cellars and come up again." },
      { turn: 5, x: 18, y: 3, note: '147 guns stand on the high ground across the river. In the fog they cannot see what to hit.' },
    ] },

    // ---- Union: Griffin and Humphreys ----
    u_barnes: { track: [
      { turn: 9, x: 19, y: 2, note: 'Crosses the bridges with Hooker.' },
      { turn: 11, x: 15, y: 2, note: 'Through the town.' },
      { turn: 13, x: 13, y: 3, note: 'At the edge of the town.' },
      { turn: 14, x: 12, y: 4, note: 'Griffin sends his brigades in one at a time.' },
      { turn: 17, x: 13, y: 2, note: 'Back in the town.' },
    ] },
    u_sweitzer: { track: [
      { turn: 9, x: 19, y: 3, note: 'Waits its turn at the bridge.' },
      { turn: 11, x: 15, y: 4, note: 'Through the town.' },
      { turn: 14, x: 9, y: 3, note: 'Against the wall.' },
      { turn: 17, x: 12, y: 4, note: 'Back in the town.' },
    ] },
    u_stockton: { track: [
      { turn: 9, x: 19, y: 4, note: 'Waits its turn at the bridge.' },
      { turn: 12, x: 15, y: 3, note: 'Through the town.' },
      { turn: 15, x: 12, y: 2, note: 'The 20th Maine is in its first real fight. Its men spend a day and a night behind a wall of the dead.' },
    ] },
    u_tyler: { track: [
      { turn: 11, x: 20, y: 2, note: 'Crosses the river.' },
      { turn: 13, x: 15, y: 2, note: 'Through the town.' },
      { turn: 15, x: 13, y: 2, note: 'Humphreys forbids his men to load. Only the bayonet will do.' },
      { turn: 16, x: 11, y: 1, note: 'Charges. The men on the ground grab at their coats, and tell them not to go. They break fifty yards from the wall.' },
      { turn: 17, x: 10, y: 3, note: 'Falls back.' },
    ] },
    u_allabach: { track: [
      { turn: 11, x: 20, y: 4, note: 'Crosses the river.' },
      { turn: 13, x: 16, y: 4, note: 'Through the town.' },
      { turn: 15, x: 13, y: 4, note: 'Pennsylvanians who have never fought before.' },
      { turn: 16, x: 11, y: 4, note: 'Gets close, stops to fire, and is shot down. The division loses a thousand men in minutes.' },
      { turn: 17, x: 11, y: 4, note: 'Falls back to the canal.' },
    ] },

    // ---- Union: Meade's division ----
    u_sinclair: { track: [
      { turn: 5, x: 13, y: 11, note: 'Crosses the Richmond Road in the fog.' },
      { turn: 6, x: 13, y: 11, note: 'Stopped by two guns on its flank.' },
      { turn: 8, x: 12, y: 11, note: 'Lies under fire from Prospect Hill.' },
      { turn: 10, x: 9, y: 11, note: 'Into the gap that Hill left open, and up the ridge. Sinclair is wounded.' },
      { turn: 11, x: 7, y: 11, note: "Runs into Gregg's men, whose guns are still stacked." },
      { turn: 12, x: 9, y: 10, note: 'Attacked from three sides, with no help in sight.' },
      { turn: 13, x: 11, y: 11, note: 'Driven back over the railroad.' },
      { turn: 14, x: 15, y: 11, note: 'Behind the guns. The division has lost four men out of ten.' },
    ] },
    u_magilton: { track: [
      { turn: 5, x: 13, y: 12, note: 'In the second line.' },
      { turn: 8, x: 12, y: 12, note: 'Waits for the guns to quiet Prospect Hill.' },
      { turn: 10, x: 10, y: 11, note: 'Follows into the swamp, and gets mixed up with the first line.' },
      { turn: 11, x: 9, y: 11, note: "Fights Lane's men on the right and Archer's on the left." },
      { turn: 13, x: 11, y: 10, note: 'Falls back.' },
      { turn: 14, x: 15, y: 12, note: 'Behind the guns.' },
    ] },
    u_cfjackson: { track: [
      { turn: 5, x: 13, y: 13, note: "Nearest to Pelham's two guns." },
      { turn: 8, x: 12, y: 13, note: 'Faces Prospect Hill.' },
      { turn: 10, x: 10, y: 12, note: 'Turns left against Archer.' },
      { turn: 11, x: 9, y: 12, note: 'General Jackson, of the Union, is shot in the head as he leads his men on foot.' },
      { turn: 12, x: 12, y: 13, note: 'Falls back without a leader.' },
      { turn: 14, x: 14, y: 13, note: 'Behind the guns.' },
    ] },

    // ---- Union: the rest of Franklin's men ----
    u_taylor: { track: [
      { turn: 5, x: 13, y: 10, note: "On Meade's right." },
      { turn: 9, x: 12, y: 10, note: 'Asks to charge along with Meade. Gibbon says that his orders do not allow it.' },
      { turn: 11, x: 10, y: 10, note: 'Goes in half an hour later. Taylor takes over when Gibbon is wounded.' },
      { turn: 13, x: 12, y: 9, note: 'Back over the railroad.' },
      { turn: 14, x: 13, y: 10, note: 'Behind the road.' },
    ] },
    u_lyle: { track: [
      { turn: 5, x: 15, y: 10, note: 'In the second line.' },
      { turn: 10, x: 13, y: 9, note: 'Follows Taylor.' },
      { turn: 11, x: 11, y: 10, note: 'Stopped at the railroad.' },
      { turn: 13, x: 13, y: 10, note: 'Falls back.' },
      { turn: 14, x: 15, y: 10, note: 'Behind the road.' },
    ] },
    u_root: { track: [
      { turn: 5, x: 16, y: 10, note: 'In the third line.' },
      { turn: 11, x: 13, y: 10, note: 'Comes up behind the other two.' },
      { turn: 12, x: 11, y: 9, note: 'Goes through them and over the railroad. Bayonets and rifle butts in the woods.' },
      { turn: 13, x: 12, y: 10, note: 'Falls back.' },
      { turn: 14, x: 16, y: 9, note: 'Behind the road.' },
    ] },
    u_meredith: { track: [
      { turn: 5, x: 16, y: 13, note: 'On the left end of the army.' },
      { turn: 7, x: 14, y: 13, note: "The new 24th Michigan goes out to chase away Pelham's guns, and earns its black hats." },
      { turn: 9, x: 15, y: 13, note: 'Guards the flank for the rest of the day.' },
    ] },
    u_phelps: { track: [
      { turn: 5, x: 16, y: 12, note: 'Faces south with Doubleday.' },
      { turn: 7, x: 15, y: 14, note: 'Guards the Richmond Road.' },
    ] },
    u_ambulance1: { uncertain: true, track: [
      { turn: 5, x: 18, y: 12, note: "Near the river, with a road behind it for the wagons to go to the hospitals on the far bank." },
    ] },
    u_wainwright: { track: [
      { turn: 5, x: 14, y: 12, note: 'Duels with Prospect Hill for hours.' },
      { turn: 13, x: 14, y: 12, note: "Canister at close range stops Early's men." },
    ] },
    u_ward: { track: [
      { turn: 5, x: 17, y: 11, note: 'Behind Meade, with no clear orders.' },
      { turn: 12, x: 14, y: 11, note: 'Meade swears at Birney until the stones creep. At last the division moves.' },
      { turn: 13, x: 13, y: 12, note: "Meets Early's Georgians in the open, and throws them back." },
      { turn: 14, x: 14, y: 11, note: 'Holds the road.' },
    ] },
    u_berry: { track: [
      { turn: 5, x: 17, y: 12, note: 'In support.' },
      { turn: 12, x: 15, y: 12, note: 'Comes up.' },
      { turn: 13, x: 13, y: 13, note: 'Drives them back to the railroad.' },
      { turn: 15, x: 13, y: 13, note: 'Holds the road.' },
    ] },
    u_robinson: { track: [
      { turn: 5, x: 17, y: 10, note: 'In support.' },
      { turn: 13, x: 14, y: 10, note: 'Saves the guns.' },
      { turn: 15, x: 14, y: 10, note: 'Holds the line.' },
    ] },
    u_torbert: { track: [
      { turn: 5, x: 15, y: 7, note: 'By Deep Run.' },
      { turn: 13, x: 12, y: 7, note: "Pushes toward the railroad, and is thrown back by Law's men." },
      { turn: 15, x: 14, y: 7, note: 'Back on the road.' },
    ] },
    u_cake: { track: [
      { turn: 5, x: 16, y: 9, note: 'Most of the Sixth Corps stands here all day. Twenty thousand men are never used.' },
      { turn: 10, x: 14, y: 9, note: 'Moves up to the road, and stops.' },
    ] },
    u_bayard: { track: [
      { turn: 5, x: 17, y: 9, note: "In reserve. A shell kills General Bayard near Franklin's headquarters. He was to be married in a week." },
    ] },

    // ---- Confederate: Marye's Heights ----
    c_cobb: { track: [
      { turn: 5, x: 8, y: 3, note: 'Behind the stone wall, in a road worn four feet deep.' },
      { turn: 9, x: 8, y: 3, note: 'Cobb is hit in the thigh and bleeds to death, within sight of the house where his parents were married.' },
      { turn: 13, x: 8, y: 3, note: 'Four lines stand behind the wall now. The ones behind load, and the ones in front fire.' },
    ] },
    c_cooke: { track: [
      { turn: 5, x: 7, y: 2, note: 'On top of the hill.' },
      { turn: 9, x: 8, y: 2, note: 'Runs down to the wall. Cooke is shot in the head, but lives.' },
    ] },
    c_kershaw: { uncertain: true, track: [
      { turn: 5, x: 6, y: 5, note: 'In reserve.' },
      { turn: 9, x: 7, y: 4, note: 'Comes up when Cobb falls, and takes command at the wall.' },
      { turn: 10, x: 8, y: 4, note: 'Behind the wall until night. Sergeant Kirkland is one of his men.' },
    ] },
    c_ransom: { track: [
      { turn: 5, x: 6, y: 3, note: 'On the back of the hill.' },
      { turn: 10, x: 7, y: 2, note: 'Feeds his men into the line.' },
    ] },
    c_wilcox: { uncertain: true, track: [
      { turn: 5, x: 7, y: 1, note: 'Watches the left, by the canal. Nobody comes.' },
    ] },
    c_mahone: { uncertain: true, track: [
      { turn: 5, x: 6, y: 0, note: 'On the far left.' },
    ] },
    c_barksdale: { uncertain: true, track: [
      { turn: 1, x: 15, y: 3, note: 'Holds the town all day with one brigade, from the cellars and behind the garden walls.' },
      { turn: 4, x: 7, y: 6, note: 'Rests. These are the men who fought for two days in the cellars of the town.' },
      { turn: 12, x: 8, y: 5, note: 'On the right of the wall.' },
    ] },
    c_riflemen: { track: [
      { turn: 1, x: 15, y: 2, note: 'Fires at the sound of the hammers in the fog.' },
      { turn: 4, x: 8, y: 6, note: "Back with the brigade below Marye's Heights." },
    ] },
    c_riflemen2: { track: [
      { turn: 1, x: 15, y: 4, note: 'Behind the garden walls by the water. In the evening they fight in the streets, house by house.' },
      { turn: 4, x: 7, y: 6, note: "Back with the brigade below Marye's Heights." },
    ] },
    c_semmes: { uncertain: true, track: [
      { turn: 5, x: 6, y: 6, note: 'In reserve.' },
      { turn: 13, x: 7, y: 5, note: 'Behind the wall.' },
    ] },
    c_walton: { track: [
      { turn: 5, x: 7, y: 3, note: 'Nine guns of the Washington Artillery from New Orleans.' },
      { turn: 16, x: 6, y: 2, note: 'Out of ammunition. As the guns leave, the men in the town think that Lee is retreating.' },
    ] },
    c_alexander: { track: [
      { turn: 5, x: 6, y: 7, note: 'In reserve.' },
      { turn: 16, x: 7, y: 3, note: "Gallops up to take Walton's place, just in time for Humphreys." },
    ] },

    // ---- Confederate: the center ----
    c_kemper: { uncertain: true, track: [
      { turn: 5, x: 5, y: 8, note: 'With Pickett.' },
      { turn: 11, x: 5, y: 5, note: "Sent north to Marye's Heights." },
      { turn: 14, x: 7, y: 4, note: 'Near the wall, but hardly needed.' },
    ] },
    c_jenkins: { uncertain: true, track: [
      { turn: 5, x: 5, y: 7, note: 'With Pickett.' },
      { turn: 12, x: 5, y: 4, note: 'Sent north.' },
      { turn: 14, x: 6, y: 4, note: 'In reserve.' },
    ] },
    c_law: { track: [
      { turn: 5, x: 8, y: 9, note: 'By Deep Run.' },
      { turn: 13, x: 10, y: 7, note: 'The 57th North Carolina charges in its first battle, and drives the Union men back over the stream.' },
      { turn: 15, x: 8, y: 9, note: 'Back in line.' },
    ] },
    c_robertson: { uncertain: true, track: [
      { turn: 5, x: 7, y: 9, note: 'The Texans stand and watch all day.' },
    ] },

    // ---- Confederate: Jackson ----
    c_pender: { uncertain: true, track: [
      { turn: 5, x: 8, y: 10, note: "On the left of Hill's line. Pender is wounded in the arm, and stays." },
    ] },
    c_lane: { track: [
      { turn: 5, x: 9, y: 10, note: 'Right beside the gap.' },
      { turn: 11, x: 9, y: 9, note: 'His flank is turned, and he is pushed back.' },
      { turn: 13, x: 9, y: 10, note: 'Returns to the railroad.' },
    ] },
    c_archer: { track: [
      { turn: 5, x: 9, y: 13, note: 'On the other side of the gap. He has asked twice for somebody to fill it.' },
      { turn: 11, x: 8, y: 13, note: 'Some of his men are captured, and the rest hold on.' },
      { turn: 13, x: 9, y: 12, note: 'Back to the railroad.' },
    ] },
    c_gregg: { track: [
      { turn: 5, x: 7, y: 11, note: 'In reserve behind the gap, with stacked arms.' },
      { turn: 10, x: 7, y: 10, note: 'Gregg, who is nearly deaf, takes the Union men for friends and tells his men not to fire. He is shot in the spine.' },
      { turn: 12, x: 5, y: 10, note: 'The brigade is scattered.' },
    ] },
    c_brock: { uncertain: true, track: [
      { turn: 5, x: 8, y: 14, note: 'Behind Archer.' },
      { turn: 12, x: 9, y: 13, note: 'Joins the countercharge.' },
      { turn: 14, x: 8, y: 13, note: 'Back on the hill.' },
    ] },
    c_thomas: { uncertain: true, track: [
      { turn: 5, x: 7, y: 10, note: 'In the second line.' },
      { turn: 10, x: 8, y: 11, note: 'Comes forward to stop the leak.' },
      { turn: 11, x: 8, y: 11, note: 'Holds next to Lane.' },
    ] },
    c_atkinson: { track: [
      { turn: 5, x: 5, y: 12, note: 'In the third line, under Early.' },
      { turn: 12, x: 7, y: 12, note: 'Charges through the woods with the Rebel yell.' },
      { turn: 13, x: 10, y: 12, note: 'Goes too far, into the fire of the guns. Atkinson is wounded and captured.' },
      { turn: 14, x: 10, y: 11, note: 'Falls back to the railroad.' },
    ] },
    c_hoke: { track: [
      { turn: 5, x: 6, y: 13, note: 'In the third line.' },
      { turn: 12, x: 8, y: 14, note: 'Helps Archer.' },
      { turn: 13, x: 10, y: 13, note: 'To the railroad and a little beyond it.' },
      { turn: 15, x: 9, y: 13, note: 'Holds the railroad.' },
    ] },
    c_jwalker: { track: [
      { turn: 5, x: 5, y: 11, note: 'In the third line.' },
      { turn: 12, x: 7, y: 11, note: 'Closes the gap.' },
      { turn: 13, x: 9, y: 11, note: 'Back to the edge of the woods.' },
    ] },
    c_ambulance2: { uncertain: true, track: [
      { turn: 5, x: 4, y: 11, note: "Behind Prospect Hill. Two or three men of each company carry the wounded back through the woods." },
    ] },
    c_paxton: { uncertain: true, track: [
      { turn: 5, x: 5, y: 10, note: 'The Stonewall Brigade is in reserve.' },
      { turn: 12, x: 6, y: 11, note: 'Moves up.' },
      { turn: 13, x: 7, y: 12, note: 'Fills the line.' },
    ] },
    c_rlwalker: { track: [
      { turn: 5, x: 7, y: 13, note: 'Fourteen guns on the hill. They keep silent until Meade is close.' },
    ] },
    c_pelham: { track: [
      { turn: 5, x: 12, y: 14, note: 'Gallops out in front of the whole army with two guns.' },
      { turn: 6, x: 13, y: 14, note: 'One is soon broken. He fires the other, and moves, and fires again.' },
      { turn: 8, x: 10, y: 14, note: 'Out of shells. The "gallant Pelham" comes back only when he is ordered to.' },
    ] },
    c_fitzlee: { uncertain: true, track: [
      { turn: 5, x: 9, y: 14, note: "Guards the flank at Hamilton's Crossing." },
    ] },
  },
};
