// Where each unit really went at Chattanooga, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's articles on the Chattanooga campaign, the Battle of
// Lookout Mountain and the Battle of Missionary Ridge, with well-known details
// about single units from general histories. Tracks marked `uncertain` follow
// the division's story along a guessed path.

import type { ScenarioHistory } from '../engine/types';

export const CHATTANOOGA_HISTORY: ScenarioHistory = {
  times: [
    'Nov 23, 1:30 PM', 'Nov 23, 4 PM', 'Nov 24, 8:30 AM', 'Nov 24, 11:30 AM', 'Nov 24, 1:30 PM', 'Nov 24, 4 PM', 'Nov 25, dawn',
    'Nov 25, 10 AM', 'Nov 25, noon', 'Nov 25, 1:30 PM', 'Nov 25, 3 PM', 'Nov 25, 3:45 PM', 'Nov 25, 5 PM', 'Nov 25, 6 PM',
  ],
  units: {
    u_pioneers: { uncertain: true, track: [
      { turn: 6, x: 4, y: 10, note: 'Down from Lookout Mountain.' },
      { turn: 8, x: 6, y: 12, note: 'The bridge over Chattanooga Creek is burned, and it takes them more than three hours to build another.' },
      { turn: 11, x: 11, y: 14, note: 'At Rossville Gap.' },
    ] },
    c_signal: { uncertain: true, track: [
      { turn: 1, x: 3, y: 13, note: 'For two months it has read every Union flag in the valley. Today there is a cloud around the mountain, and it can read nothing.' },
      { turn: 7, x: 16, y: 13, note: 'Comes down in the night with the rest.' },
    ] },
    // ---- Union: Wood's and Sheridan's divisions ----
    u_hazen: { track: [
      { turn: 1, x: 9, y: 6, note: 'Drums beat and flags fly as if on parade. Then the line starts to run.' },
      { turn: 2, x: 10, y: 6, note: 'Takes Orchard Knob and digs in on top of it. Grant will watch the battle from here.' },
      { turn: 12, x: 13, y: 6, note: 'Runs across the open plain to the rifle pits, under fire from fifty guns.' },
      { turn: 13, x: 15, y: 6, note: 'Goes on up the slope without orders.' },
      { turn: 14, x: 16, y: 6, note: 'On the crest, claiming to be first. So does nearly everybody else.' },
    ] },
    u_willich: { track: [
      { turn: 1, x: 9, y: 5, note: 'Advances on the left of Hazen.' },
      { turn: 2, x: 10, y: 5, note: 'Digs in beside Orchard Knob.' },
      { turn: 12, x: 13, y: 5, note: "Asked where to stop, Willich had said: \"I don't know. At Hell, I expect.\"" },
      { turn: 13, x: 15, y: 5, note: 'Climbs in little groups, each behind its own flag.' },
      { turn: 14, x: 16, y: 5, note: 'Over the crest. The Confederate line cracks here first.' },
    ] },
    u_beatty: { track: [
      { turn: 1, x: 9, y: 4, note: 'Comes up behind the other two brigades.' },
      { turn: 2, x: 10, y: 4, note: 'Digs in.' },
      { turn: 12, x: 12, y: 5, note: 'Second line of the charge.' },
      { turn: 13, x: 14, y: 5, note: 'Catches up at the rifle pits.' },
      { turn: 14, x: 15, y: 5, note: 'Climbs the ridge.' },
    ] },
    u_harker: { track: [
      { turn: 1, x: 9, y: 7, note: 'Covers the right of the attack on Orchard Knob.' },
      { turn: 11, x: 11, y: 7, note: 'Lines up and waits for six cannon shots, the signal.' },
      { turn: 12, x: 14, y: 7, note: 'Takes the rifle pits.' },
      { turn: 13, x: 16, y: 7, note: "Straight up at Bragg's headquarters. Bragg is nearly caught." },
      { turn: 14, x: 16, y: 7, takes: true, note: 'Harker jumps onto a captured cannon to cheer, and finds that it is still hot.' },
    ] },
    u_wagner: { track: [
      { turn: 1, x: 8, y: 6, note: 'In support.' },
      { turn: 2, x: 9, y: 8, note: 'Digs in on the right of Harker.' },
      { turn: 11, x: 11, y: 8, note: 'Lines up.' },
      { turn: 12, x: 14, y: 8, note: 'Starts up, is called back down, and is shot at both ways.' },
      { turn: 13, x: 15, y: 8, note: 'Climbs the steepest part. No brigade in the charge loses more men.' },
      { turn: 14, x: 16, y: 8, note: 'On the crest.' },
    ] },
    u_fsherman: { track: [
      { turn: 1, x: 8, y: 8, note: 'Guards the flank.' },
      { turn: 2, x: 9, y: 9, note: 'Digs in.' },
      { turn: 11, x: 11, y: 9, note: 'Lines up.' },
      { turn: 12, x: 14, y: 9, note: 'Takes the rifle pits.' },
      { turn: 13, x: 15, y: 9, note: 'An 18-year-old lieutenant, Arthur MacArthur, grabs the flag of the 24th Wisconsin and shouts "On, Wisconsin!"' },
      { turn: 14, x: 16, y: 9, note: 'On the crest.' },
    ] },
    u_bridges: { track: [
      { turn: 2, x: 9, y: 6, note: 'Guns roll up behind Orchard Knob.' },
      { turn: 12, x: 9, y: 6, note: 'Fires the six signal shots.' },
    ] },

    // ---- Union: Baird's and Johnson's divisions ----
    u_turchin: { track: [
      { turn: 2, x: 7, y: 4, note: "Baird's division leaves the Chattanooga forts." },
      { turn: 4, x: 8, y: 4, note: 'Waits in reserve.' },
      { turn: 8, x: 11, y: 4, note: 'Sent north to help Sherman, then called back.' },
      { turn: 12, x: 13, y: 4, note: 'Joins the charge.' },
      { turn: 13, x: 15, y: 4, note: 'Does not stop at the rifle pits at all.' },
      { turn: 14, x: 16, y: 4, note: 'On the crest.' },
    ] },
    u_vanderveer: { track: [
      { turn: 3, x: 8, y: 3, note: 'In reserve.' },
      { turn: 8, x: 11, y: 3, note: 'Marches north and back.' },
      { turn: 12, x: 13, y: 3, note: 'Joins the charge.' },
      { turn: 13, x: 14, y: 3, note: 'Climbs.' },
      { turn: 14, x: 15, y: 3, note: 'On the crest, where it fights on until dark.' },
    ] },
    u_phelps: { track: [
      { turn: 3, x: 7, y: 3, note: 'In reserve.' },
      { turn: 8, x: 10, y: 3, note: 'Marches north and back.' },
      { turn: 12, x: 12, y: 3, note: 'The left end of the charge.' },
      { turn: 13, x: 14, y: 4, note: 'Climbs.' },
      { turn: 14, x: 14, y: 3, note: 'Col. Phelps is killed close to the crest.' },
    ] },
    u_stoughton: { track: [
      { turn: 3, x: 7, y: 7, note: "R. W. Johnson's division moves out." },
      { turn: 4, x: 8, y: 9, note: 'Takes its place on the right.' },
      { turn: 5, x: 10, y: 10, note: 'Digs in.' },
      { turn: 11, x: 11, y: 10, note: 'Lines up.' },
      { turn: 12, x: 14, y: 10, note: 'Takes the rifle pits.' },
      { turn: 13, x: 15, y: 10, note: 'Climbs.' },
      { turn: 14, x: 16, y: 10, note: 'On the crest.' },
    ] },
    u_carlin: { uncertain: true, track: [
      { turn: 3, x: 7, y: 6, note: 'Moves out.' },
      { turn: 4, x: 7, y: 9, note: 'Sent to bring Hooker cartridges and fresh men.' },
      { turn: 5, x: 9, y: 10, note: 'Helps hold Lookout Mountain in the evening.' },
      { turn: 11, x: 11, y: 11, note: 'Lines up.' },
      { turn: 12, x: 14, y: 11, note: 'The right end of the charge.' },
      { turn: 13, x: 15, y: 11, note: 'Climbs.' },
      { turn: 14, x: 16, y: 11, note: 'Reaches the crest at about half past five.' },
    ] },

    // ---- Union: Sherman ----
    u_buschbeck: { track: [
      { turn: 1, x: 10, y: 3, note: "Howard's corps from the East joins the advance." },
      { turn: 3, x: 11, y: 3, note: 'Moves along the river to meet Sherman.' },
      { turn: 4, x: 12, y: 2, note: "Joins hands with Sherman's men." },
      { turn: 8, x: 13, y: 2, note: 'Goes in against Tunnel Hill on the right.' },
      { turn: 12, x: 12, y: 2, note: 'Pulled back.' },
    ] },
    u_corse: { track: [
      { turn: 3, x: 14, y: 1, note: 'Crosses the Tennessee in pontoon boats before dawn.' },
      { turn: 4, x: 15, y: 1, note: 'Takes the hill that Sherman thinks is the end of the ridge.' },
      { turn: 8, x: 15, y: 1, note: 'Charges the works on Tunnel Hill. Corse is wounded and carried away.' },
    ] },
    u_lightburn: { track: [
      { turn: 3, x: 14, y: 0, note: 'Crosses with the first boats.' },
      { turn: 4, x: 15, y: 0, note: 'On Billy Goat Hill.' },
      { turn: 8, x: 16, y: 1, note: 'Sends a few regiments along the crest toward Cleburne.' },
      { turn: 12, x: 15, y: 0, note: 'Back where it began.' },
    ] },
    u_loomis: { track: [
      { turn: 4, x: 14, y: 1, note: 'Moves inland.' },
      { turn: 8, x: 14, y: 3, note: 'Attacks along the railroad, and lies under fire for hours near the tunnel.' },
      { turn: 12, x: 13, y: 2, note: 'Falls back.' },
    ] },
    u_matthies: { track: [
      { turn: 5, x: 14, y: 0, note: 'In reserve.' },
      { turn: 8, x: 14, y: 1, note: 'Moves up.' },
      { turn: 10, x: 14, y: 2, note: 'Climbs almost to the top of Tunnel Hill. Matthies is shot in the head, and lives.' },
      { turn: 12, x: 13, y: 1, note: "Swept back down by Cleburne's bayonet charge." },
    ] },
    u_raum: { track: [
      { turn: 5, x: 13, y: 1, note: 'In reserve.' },
      { turn: 10, x: 14, y: 1, note: 'Goes in behind Matthies. Raum is wounded.' },
      { turn: 12, x: 12, y: 1, note: 'Falls back.' },
    ] },
    u_callender: { uncertain: true, track: [
      { turn: 5, x: 13, y: 0, note: 'Guns are ferried over the river.' },
      { turn: 8, x: 14, y: 0, note: 'Fires at Tunnel Hill.' },
    ] },

    // ---- Union: Hooker ----
    u_ireland: { track: [
      { turn: 3, x: 1, y: 11, note: 'Crosses Lookout Creek in thick fog.' },
      { turn: 5, x: 2, y: 11, note: "Sweeps along the mountainside and rolls up Walthall's line from the end." },
      { turn: 6, x: 3, y: 10, note: 'Fights around the Cravens house.' },
      { turn: 10, x: 4, y: 11, note: 'Down from the mountain.' },
      { turn: 11, x: 5, y: 11, note: 'Waits for a bridge.' },
      { turn: 12, x: 6, y: 11, note: 'Crosses Chattanooga Creek.' },
      { turn: 13, x: 9, y: 11, note: 'Hurries to the ridge.' },
      { turn: 14, x: 10, y: 13, note: 'Nearing Rossville.' },
    ] },
    u_cobham: { track: [
      { turn: 3, x: 1, y: 12, note: 'Crosses with Ireland.' },
      { turn: 5, x: 2, y: 12, note: 'The highest in the line, right below the cliffs.' },
      { turn: 6, x: 3, y: 12, note: 'Keeps up with Ireland.' },
      { turn: 7, x: 3, y: 11, note: 'Spends a cold night on the slope.' },
      { turn: 12, x: 4, y: 11, note: 'Down from the mountain.' },
      { turn: 13, x: 5, y: 11, note: 'Waits at the creek.' },
      { turn: 14, x: 6, y: 11, note: 'Crosses.' },
    ] },
    u_whitaker: { track: [
      { turn: 3, x: 1, y: 13, note: 'Crosses behind Geary.' },
      { turn: 5, x: 2, y: 13, note: 'In the second line.' },
      { turn: 7, x: 3, y: 13, note: 'At sunrise men of the 8th Kentucky climb to the summit and wave their flag. The whole army cheers.' },
    ] },
    u_woods: { track: [
      { turn: 7, x: 4, y: 10, note: "Osterhaus's men come around the foot of Lookout Mountain." },
      { turn: 8, x: 5, y: 11, note: 'Marches for Rossville Gap.' },
      { turn: 9, x: 6, y: 11, note: 'The bridge is burned. Three hours are lost here.' },
      { turn: 10, x: 9, y: 11, note: 'Across Chattanooga Creek.' },
      { turn: 11, x: 10, y: 13, note: 'On the Rossville road.' },
      { turn: 12, x: 13, y: 13, note: 'In front of the gap.' },
      { turn: 13, x: 15, y: 14, note: 'Through the gap, behind the Confederate line.' },
      { turn: 14, x: 16, y: 14, note: 'Turns north and rolls up the ridge from the end.' },
    ] },
    u_williamson: { track: [
      { turn: 8, x: 4, y: 11, note: 'Follows Woods.' },
      { turn: 9, x: 5, y: 11, note: 'Waits for the bridge.' },
      { turn: 10, x: 6, y: 11, note: 'Crosses.' },
      { turn: 11, x: 9, y: 11, note: 'On the Rossville road.' },
      { turn: 12, x: 10, y: 13, note: 'On the march.' },
      { turn: 13, x: 13, y: 13, note: 'In front of the gap.' },
      { turn: 14, x: 15, y: 14, note: "Its 9th Iowa captures General Breckinridge's son." },
    ] },

    // ---- Confederate: the valley and Lookout Mountain ----
    c_pickets: { track: [
      { turn: 1, x: 12, y: 6, note: 'Two Alabama regiments against two divisions. They fire once and run, and many are caught.' },
      { turn: 2, x: 15, y: 6, note: 'In the rifle pits at the foot of the ridge.' },
      { turn: 12, x: 17, y: 6, note: 'Scrambles up the slope, with the enemy right behind.' },
      { turn: 13, x: 19, y: 6, note: 'In flight.' },
    ] },
    c_walthall: { track: [
      { turn: 1, x: 2, y: 11, note: 'Holds the side of Lookout Mountain.' },
      { turn: 4, x: 4, y: 11, note: 'Hit from the side in the fog. Most of the brigade is captured.' },
      { turn: 5, x: 5, y: 11, note: 'A few hundred men fight on.' },
      { turn: 6, x: 7, y: 11, note: 'Leaves the mountain in the dark.' },
      { turn: 7, x: 10, y: 11, note: 'Marches to Missionary Ridge.' },
      { turn: 8, x: 13, y: 11, note: 'On the march.' },
      { turn: 9, x: 15, y: 10, note: 'At the ridge.' },
      { turn: 10, x: 17, y: 10, note: 'Over the ridge.' },
      { turn: 11, x: 18, y: 8, note: 'Moves north behind the line.' },
      { turn: 12, x: 18, y: 5, note: 'Forms across the ridge and stops the Union from turning north. Walthall is shot in the foot and stays in the saddle.' },
      { turn: 13, x: 19, y: 5, note: 'Holds until night.' },
    ] },
    c_moore: { track: [
      { turn: 1, x: 3, y: 12, note: 'On the mountain, close to the Cravens house.' },
      { turn: 5, x: 4, y: 11, note: 'Tries to fill the hole that Walthall has left.' },
      { turn: 6, x: 5, y: 11, note: 'Covers the retreat.' },
      { turn: 7, x: 7, y: 11, note: 'Crosses the creek and burns the bridge.' },
      { turn: 8, x: 10, y: 11, note: 'Marches to Missionary Ridge.' },
      { turn: 9, x: 13, y: 11, note: 'On the march.' },
      { turn: 10, x: 15, y: 10, note: 'At the ridge.' },
      { turn: 11, x: 17, y: 10, note: 'Over the ridge.' },
      { turn: 12, x: 18, y: 8, note: 'Moves north behind the line.' },
      { turn: 13, x: 19, y: 10, note: 'Retreats with the rest.' },
    ] },
    c_pettus: { uncertain: true, track: [
      { turn: 5, x: 4, y: 12, note: 'Comes down from the summit to help.' },
      { turn: 6, x: 5, y: 12, note: 'Holds the line until midnight.' },
      { turn: 7, x: 6, y: 11, note: 'Leaves the mountain.' },
      { turn: 8, x: 9, y: 11, note: 'Marches to Missionary Ridge.' },
      { turn: 9, x: 12, y: 11, note: 'On the march.' },
      { turn: 10, x: 15, y: 11, note: 'At the ridge.' },
      { turn: 11, x: 17, y: 11, note: 'Over the ridge.' },
      { turn: 12, x: 18, y: 12, note: 'In reserve.' },
      { turn: 13, x: 19, y: 12, note: 'Retreats with the rest.' },
    ] },

    // ---- Confederate: Missionary Ridge ----
    c_jackson: { track: [
      { turn: 1, x: 16, y: 4, note: "On the ridge. Jackson's men have nicknamed him \"Mudwall\", and it is no compliment." },
      { turn: 13, x: 17, y: 4, note: 'Breaks when the line next to it gives way.' },
    ] },
    c_manigault: { track: [
      { turn: 1, x: 16, y: 5, note: 'On the ridge. Half the men are told to defend the bottom of the hill, half the top.' },
      { turn: 13, x: 17, y: 5, note: 'Cut off on its left, pulls out.' },
      { turn: 14, x: 18, y: 5, note: 'Retreats into the dark.' },
    ] },
    c_deas: { track: [
      { turn: 1, x: 16, y: 6, note: 'On the ridge.' },
      { turn: 13, x: 18, y: 6, note: 'Runs. Bragg rides among the men and cannot stop them.' },
      { turn: 14, x: 20, y: 6, note: 'In flight.' },
    ] },
    c_tyler: { track: [
      { turn: 1, x: 16, y: 7, note: "Guards Bragg's headquarters." },
      { turn: 12, x: 18, y: 7, note: 'Pushed off the crest. Tyler is badly wounded and loses a leg.' },
      { turn: 13, x: 19, y: 8, note: 'Bate rallies a part of his men on the next hill.' },
    ] },
    c_finley: { track: [
      { turn: 1, x: 16, y: 8, note: 'On the ridge. The breastworks were begun only last night, and in the wrong place.' },
      { turn: 13, x: 17, y: 9, note: 'Driven off the crest.' },
      { turn: 14, x: 18, y: 11, note: 'Retreats.' },
    ] },
    c_strahl: { track: [
      { turn: 1, x: 16, y: 9, note: 'On the ridge.' },
      { turn: 13, x: 18, y: 9, note: 'Pulled off the ridge by Stewart.' },
      { turn: 14, x: 19, y: 9, note: 'Retreats.' },
    ] },
    c_stovall: { track: [
      { turn: 1, x: 16, y: 10, note: 'On the ridge.' },
      { turn: 13, x: 18, y: 10, note: 'Pulled off the ridge by Stewart.' },
    ] },
    c_gibson: { track: [
      { turn: 1, x: 16, y: 11, note: 'On the ridge.' },
      { turn: 13, x: 17, y: 11, note: 'Attacked from the front and from the left.' },
      { turn: 14, x: 18, y: 12, note: 'Retreats.' },
    ] },
    c_holtzclaw: { track: [
      { turn: 7, x: 16, y: 12, note: 'Back from a night fight on Lookout Mountain.' },
      { turn: 13, x: 16, y: 12, note: 'Caught between Hooker and Johnson. About 700 men give up.' },
    ] },
    c_cobb: { lostOn: 13, track: [
      { turn: 1, x: 17, y: 7, note: 'Two of the guns are called Lady Buckner and Lady Breckinridge.' },
      { turn: 12, x: 17, y: 7, note: 'Cannot aim low enough. Forty guns are lost along the ridge.' },
    ] },

    // ---- Confederate: Tunnel Hill ----
    c_smith: { track: [
      { turn: 3, x: 17, y: 2, note: 'Called back while boarding a train for Knoxville, arrives at a run.' },
      { turn: 4, x: 16, y: 2, note: 'Takes Tunnel Hill minutes before the enemy gets there.' },
      { turn: 8, x: 16, y: 2, note: 'Throws back one attack after another. Smith is shot through both legs.' },
      { turn: 12, x: 16, y: 2, note: 'Counterattacks down the hill and takes flags and prisoners.' },
    ] },
    c_swett: { track: [
      { turn: 2, x: 17, y: 3, note: 'Guns come up the back of the ridge.' },
      { turn: 4, x: 17, y: 2, note: 'Fires canister over the heads of the Texans. A corporal ends up commanding the battery.' },
    ] },
    c_govan: { track: [
      { turn: 3, x: 16, y: 3, note: 'Climbs the ridge above the tunnel.' },
      { turn: 4, x: 15, y: 2, note: 'Digs in all night. Cleburne has lost his axes, and borrows some.' },
      { turn: 8, x: 15, y: 2, note: 'Shoots into the side of every attack on the Texans.' },
    ] },
    c_lowrey: { track: [
      { turn: 3, x: 18, y: 3, note: 'Comes up by rail.' },
      { turn: 5, x: 17, y: 1, note: 'Guards the far end of the army. After dark it covers the retreat.' },
    ] },
    c_maney: { track: [
      { turn: 7, x: 17, y: 4, note: "Walker's division reaches the ridge." },
      { turn: 8, x: 16, y: 3, note: 'Right above the railroad tunnel.' },
    ] },
    c_cumming: { track: [
      { turn: 9, x: 17, y: 4, note: 'Off Lookout Mountain in the night, and straight to the other end of the line.' },
      { turn: 10, x: 17, y: 3, note: 'Charges down Tunnel Hill with the bayonet, twice.' },
    ] },
  },
};
