// Where each unit really went at Franklin, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Franklin (1864)" and its orders of battle,
// with a few well-known details from general histories. The great charge, which
// takes turns 2 to 5 here, lasted less than an hour, and the fight at the ditch went
// on for about five hours in the dark. Places of single brigades are only roughly
// right, and the less certain ones are marked `uncertain`. The last turn shows the
// army going back over the river.

import type { ScenarioHistory } from '../engine/types';

export const FRANKLIN_HISTORY: ScenarioHistory = {
  times: [
    '2:30 PM', '4 PM', '4:15 PM', '4:30 PM', '4:40 PM', '4:50 PM', '5 PM',
    '5:30 PM', '6 PM', '7 PM', '8 PM', '9 PM', '10 PM', '11:30 PM',
  ],
  units: {
    c_morton: { uncertain: true, track: [
      { turn: 1, x: 19, y: 13, note: 'With Forrest, on the right.' },
      { turn: 3, x: 18, y: 11, note: 'Fires on Fort Granger over the river.' },
    ] },
    u_engineers: { track: [
      { turn: 1, x: 12, y: 3, note: 'No pontoons have come, so they lay planks on the railroad bridge, and mend the wagon bridge that was burned.' },
      { turn: 3, x: 12, y: 2, note: 'The wagons begin to cross.' },
      { turn: 13, x: 14, y: 1, note: 'Fires both bridges behind the army.' },
    ] },
    // ---- Union: Wagner ----
    u_lane: { track: [
      { turn: 1, x: 9, y: 9, note: 'Left in front to watch the enemy. The orders to come in are late, and not clear.' },
      { turn: 4, x: 9, y: 8, note: 'One volley, and then everybody runs for the gap in the trench.' },
      { turn: 5, x: 9, y: 5, note: 'Through the gap, with the enemy right behind.' },
      { turn: 7, x: 9, y: 4, note: 'What is left is put in order in the town.' },
      { turn: 14, x: 10, y: 2, note: 'Over the river to Nashville.' },
    ] },
    u_conrad: { track: [
      { turn: 1, x: 11, y: 9, note: 'Digging with bayonets. Some of the recruits have never been shot at.' },
      { turn: 4, x: 11, y: 8, note: 'Surrounded on three sides. Hundreds are captured.' },
      { turn: 5, x: 11, y: 5, note: 'Back through the gap.' },
      { turn: 7, x: 11, y: 5, note: 'What is left is put in order in the town.' },
      { turn: 14, x: 10, y: 3, note: 'Over the river to Nashville.' },
    ] },
    u_opdycke: { track: [
      { turn: 1, x: 10, y: 4, note: 'Refused to stop in the open. Now the men are resting behind the Carter House.' },
      { turn: 5, x: 10, y: 5, note: 'Forward without an order, as the line breaks.' },
      { turn: 6, x: 10, y: 6, note: 'Hand to hand in the yard of the Carter House, with bayonets, shovels and pistols.' },
      { turn: 7, x: 10, y: 7, note: 'Closes the gap, four ranks deep. The men behind load for the men in front.' },
      { turn: 14, x: 10, y: 4, note: 'Among the last to leave.' },
    ] },

    // ---- Union: the trench ----
    u_strickland: { track: [
      { turn: 1, x: 9, y: 7, note: 'In the trench west of the pike.' },
      { turn: 5, x: 9, y: 6, note: 'Driven out by the crowd of friends and enemies coming through.' },
      { turn: 7, x: 8, y: 5, note: 'Holds a second line of rails behind the house.' },
      { turn: 14, x: 8, y: 4, note: 'Leaves quietly.' },
    ] },
    u_moore: { uncertain: true, track: [
      { turn: 1, x: 8, y: 7, note: 'In the trench. It is thin here.' },
      { turn: 8, x: 8, y: 7, note: 'Attack after attack, until it is dark.' },
      { turn: 14, x: 8, y: 6, note: 'Leaves quietly.' },
    ] },
    u_reilly: { track: [
      { turn: 1, x: 11, y: 7, note: 'In the trench by the cotton gin.' },
      { turn: 5, x: 11, y: 6, note: 'One regiment is pushed back, and others come up.' },
      { turn: 7, x: 11, y: 7, note: 'Back in the trench. The ditch in front is full of men.' },
      { turn: 14, x: 11, y: 5, note: 'Leaves quietly.' },
    ] },
    u_white: { uncertain: true, track: [
      { turn: 1, x: 11, y: 5, note: 'Three regiments in reserve behind the gin. One of them is new.' },
      { turn: 5, x: 12, y: 6, note: 'Into the gap without waiting for an order. Some have sixteen-shooters.' },
      { turn: 9, x: 11, y: 6, note: 'Stays behind the gin.' },
      { turn: 14, x: 13, y: 5, note: 'Over the railroad bridge.' },
    ] },
    u_casement: { track: [
      { turn: 1, x: 13, y: 7, note: 'Head logs on the trench, and some repeating rifles.' },
      { turn: 5, x: 12, y: 7, note: 'Shoots along the front of the gin. Hardly a man here is hurt.' },
      { turn: 14, x: 12, y: 5, note: 'Leaves quietly.' },
    ] },
    u_stiles: { track: [
      { turn: 1, x: 16, y: 6, note: 'By the railroad cut, behind a thick hedge of thorns.' },
      { turn: 5, x: 16, y: 6, note: 'Two attacks end in the hedge.' },
      { turn: 14, x: 15, y: 4, note: 'Over the railroad bridge.' },
    ] },
    u_scovill: { uncertain: true, track: [
      { turn: 1, x: 13, y: 6, note: 'Guns in the line.' },
      { turn: 4, x: 13, y: 6, note: 'Canister at fifty yards.' },
      { turn: 14, x: 13, y: 4, note: 'The wheels are wrapped in cloth.' },
    ] },

    // ---- Union: Kimball ----
    u_grose: { track: [
      { turn: 1, x: 6, y: 6, note: 'On the right of the trench.' },
      { turn: 6, x: 6, y: 6, note: "Bate's men come out of the dusk, and go back into it." },
      { turn: 14, x: 7, y: 4, note: 'Leaves quietly.' },
    ] },
    u_kirby: { track: [
      { turn: 1, x: 4, y: 5, note: 'On the right.' },
      { turn: 6, x: 4, y: 5, note: 'Dismounted cavalry in front. Fourteen men lost.' },
      { turn: 14, x: 6, y: 4, note: 'Leaves quietly.' },
    ] },
    u_whitaker: { track: [
      { turn: 1, x: 3, y: 4, note: 'The far right, down to the river.' },
      { turn: 6, x: 3, y: 4, note: 'Nine men lost.' },
      { turn: 14, x: 5, y: 4, note: 'Leaves quietly.' },
    ] },
    u_bridges: { uncertain: true, track: [
      { turn: 1, x: 8, y: 6, note: 'Guns on the small rise behind the trench.' },
      { turn: 5, x: 8, y: 6, note: 'The gunners fight with rammers and axes.' },
      { turn: 14, x: 8, y: 3, note: 'Leaves quietly.' },
    ] },

    // ---- Union: across the river ----
    u_canby: { track: [
      { turn: 1, x: 19, y: 6, note: 'Fort Granger looks down on the railroad, and on everyone who comes along it.' },
      { turn: 4, x: 19, y: 6, note: "Shoots across the river into Stewart's side." },
      { turn: 14, x: 19, y: 5, note: 'The last guns to go.' },
    ] },
    u_croxton: { track: [
      { turn: 1, x: 20, y: 8, note: 'South of the fort, watching the roads.' },
      { turn: 3, x: 19, y: 9, note: 'Falls back before Forrest.' },
      { turn: 5, x: 19, y: 10, note: 'Turns around, and hits his side.' },
      { turn: 8, x: 19, y: 10, note: 'Forrest is gone.' },
    ] },
    u_stewart: { track: [
      { turn: 3, x: 20, y: 6, note: "Wilson sends Hatch's division south." },
      { turn: 5, x: 20, y: 9, note: 'On foot, with repeating carbines.' },
      { turn: 7, x: 19, y: 11, note: 'As far as the ford.' },
    ] },
    u_coon: { track: [
      { turn: 3, x: 21, y: 6, note: 'Next to Stewart.' },
      { turn: 5, x: 21, y: 9, note: 'Charges on foot.' },
      { turn: 7, x: 20, y: 11, note: 'Forrest goes back over the river. It is the first time that a smaller force has made him.' },
    ] },

    // ---- Confederate: Cheatham ----
    c_gordon: { track: [
      { turn: 1, x: 9, y: 12, note: 'Over Winstead Hill, and into line. Flags and bands.' },
      { turn: 2, x: 9, y: 11, note: 'Forward.' },
      { turn: 3, x: 9, y: 10, note: "Right at Wagner's two brigades." },
      { turn: 5, x: 10, y: 8, note: "Drifts over the pike to Cleburne's side." },
      { turn: 7, x: 12, y: 8, note: 'In the ditch by the gin. Gordon is captured.' },
    ] },
    c_gist: { track: [
      { turn: 1, x: 8, y: 12, note: 'Into line.' },
      { turn: 2, x: 8, y: 11, note: 'Forward.' },
      { turn: 3, x: 8, y: 9, note: 'Past the knob.' },
      { turn: 5, x: 8, y: 8, note: "At the trench. Gist's horse is shot, and then Gist." },
    ] },
    c_strahl: { uncertain: true, track: [
      { turn: 1, x: 9, y: 13, note: 'In the second line.' },
      { turn: 3, x: 9, y: 11, note: 'Forward.' },
      { turn: 5, x: 9, y: 9, note: 'Follows Gist.' },
      { turn: 7, x: 9, y: 8, note: 'In the ditch. Strahl hands up loaded rifles until he is hit.' },
    ] },
    c_carter: { uncertain: true, track: [
      { turn: 1, x: 8, y: 13, note: 'In the second line.' },
      { turn: 3, x: 7, y: 11, note: 'Forward.' },
      { turn: 5, x: 7, y: 9, note: 'On the left of the division.' },
      { turn: 7, x: 7, y: 8, note: 'Carter is shot a few steps from the trench.' },
    ] },
    c_govan: { track: [
      { turn: 1, x: 11, y: 12, note: 'Cleburne looks at the trench through a telescope borrowed from a sharpshooter.' },
      { turn: 2, x: 11, y: 11, note: 'Forward, in columns.' },
      { turn: 3, x: 11, y: 10, note: "Into Conrad's brigade." },
      { turn: 5, x: 10, y: 9, note: 'Into the gap with the runaways.' },
      { turn: 7, x: 10, y: 9, note: 'Thrown out again.' },
    ] },
    c_granbury: { track: [
      { turn: 1, x: 11, y: 13, note: 'The Texans, next to the pike.' },
      { turn: 3, x: 10, y: 11, note: 'Forward on the pike.' },
      { turn: 5, x: 10, y: 10, note: 'Granbury is killed eighty yards from the gin.' },
      { turn: 7, x: 10, y: 10, note: 'What is left of them.' },
    ] },
    c_lowrey: { uncertain: true, track: [
      { turn: 1, x: 12, y: 12, note: 'In the second line.' },
      { turn: 3, x: 12, y: 10, note: 'Forward.' },
      { turn: 5, x: 12, y: 8, note: 'To the ditch.' },
      { turn: 7, x: 12, y: 9, note: 'Back a little, in the smoke.' },
    ] },
    c_tbsmith: { track: [
      { turn: 1, x: 5, y: 13, note: 'The long way around the hill. The whole army waits for them.' },
      { turn: 3, x: 6, y: 11, note: 'Past the Bostick house.' },
      { turn: 5, x: 6, y: 9, note: 'It is nearly dark.' },
      { turn: 6, x: 6, y: 7, note: 'At the trench, for a few minutes.' },
      { turn: 8, x: 6, y: 9, note: 'Back.' },
    ] },
    c_hrjackson: { track: [
      { turn: 1, x: 6, y: 12, note: 'Next to Smith.' },
      { turn: 3, x: 7, y: 10, note: 'Forward.' },
      { turn: 6, x: 7, y: 7, note: 'Some get to the trench, and stay in the ditch.' },
      { turn: 8, x: 6, y: 8, note: 'Back in the dark.' },
    ] },
    c_bullock: { track: [
      { turn: 1, x: 5, y: 14, note: 'In reserve.' },
      { turn: 4, x: 5, y: 11, note: 'Sent to the left, because the cavalry is nowhere to be seen.' },
      { turn: 6, x: 5, y: 8, note: 'A thin line.' },
      { turn: 8, x: 5, y: 10, note: 'Back.' },
    ] },
    c_hoxton: { uncertain: true, track: [
      { turn: 1, x: 10, y: 13, note: 'One of only two batteries with the army. The rest are still on the road.' },
      { turn: 4, x: 10, y: 13, note: 'Forward on the pike, then stops. There are friends everywhere in front.' },
    ] },

    // ---- Confederate: Stewart ----
    c_cockrell: { track: [
      { turn: 1, x: 12, y: 13, note: 'Nearly seven hundred Missourians, with their band.' },
      { turn: 2, x: 12, y: 11, note: 'Forward.' },
      { turn: 4, x: 13, y: 9, note: 'In step, as if on parade.' },
      { turn: 5, x: 13, y: 8, note: 'More than four hundred are down in half an hour.' },
    ] },
    c_sears: { uncertain: true, track: [
      { turn: 1, x: 13, y: 13, note: 'Next to the Missourians.' },
      { turn: 3, x: 13, y: 11, note: 'Forward.' },
      { turn: 5, x: 13, y: 9, note: 'Behind Cockrell.' },
    ] },
    c_quarles: { track: [
      { turn: 1, x: 13, y: 12, note: 'In the middle of the corps.' },
      { turn: 3, x: 13, y: 10, note: 'Forward.' },
      { turn: 5, x: 14, y: 8, note: 'Through the hedge, and into the crossfire.' },
      { turn: 9, x: 14, y: 9, note: 'The highest officer left is a captain.' },
    ] },
    c_shelley: { uncertain: true, track: [
      { turn: 1, x: 14, y: 12, note: 'In line.' },
      { turn: 3, x: 14, y: 10, note: 'Forward.' },
      { turn: 5, x: 14, y: 9, note: 'One attack after another.' },
      { turn: 9, x: 14, y: 10, note: 'Back.' },
    ] },
    c_reynolds: { uncertain: true, track: [
      { turn: 1, x: 14, y: 13, note: 'In reserve.' },
      { turn: 4, x: 14, y: 11, note: 'Held up by the hedge.' },
    ] },
    c_scott: { track: [
      { turn: 1, x: 15, y: 12, note: 'Past Carnton. The McGavocks watch from the porch.' },
      { turn: 3, x: 15, y: 11, note: 'Past the house.' },
      { turn: 5, x: 15, y: 8, note: 'Squeezed between the railroad and the rest.' },
      { turn: 7, x: 15, y: 10, note: 'Back.' },
    ] },
    c_adams: { track: [
      { turn: 1, x: 15, y: 13, note: 'In the second line.' },
      { turn: 4, x: 15, y: 10, note: 'Forward.' },
      { turn: 6, x: 15, y: 7, note: 'Adams jumps his horse onto the trench, and is shot there.' },
      { turn: 8, x: 15, y: 9, note: 'What is left.' },
    ] },
    c_featherston: { track: [
      { turn: 1, x: 17, y: 12, note: 'On the right, along the river.' },
      { turn: 3, x: 17, y: 10, note: 'Under the guns of the fort.' },
      { turn: 5, x: 17, y: 7, note: 'Stopped by the hedge and the railroad cut.' },
      { turn: 6, x: 17, y: 9, note: 'Loring sits on his horse in full view, and shouts at them. They do not go back.' },
    ] },
    c_truehart: { uncertain: true, track: [
      { turn: 1, x: 14, y: 14, note: 'The other battery.' },
      { turn: 3, x: 14, y: 14, note: 'Shells the trench from far off.' },
    ] },

    // ---- Confederate: Forrest ----
    c_chalmers: { track: [
      { turn: 1, x: 3, y: 10, note: "Along the Carter's Creek road." },
      { turn: 5, x: 3, y: 8, note: 'On foot, against Kimball. Nobody tells Bate.' },
      { turn: 7, x: 3, y: 10, note: 'Back.' },
    ] },
    c_buford: { track: [
      { turn: 1, x: 17, y: 13, note: "On Stewart's right, on foot." },
      { turn: 4, x: 17, y: 11, note: 'Along the river bank.' },
    ] },
    c_whjackson: { track: [
      { turn: 1, x: 20, y: 12, note: 'Over Hughes Ford.' },
      { turn: 3, x: 20, y: 10, note: 'Drives in the pickets.' },
      { turn: 5, x: 20, y: 11, note: 'Union cavalry from two sides.' },
      { turn: 6, x: 20, y: 13, note: 'Out of cartridges, and back over the ford.' },
    ] },

    // ---- Confederate: Johnson ----
    c_deas: { track: [
      { turn: 8, x: 9, y: 14, note: "The only division of Lee's corps to arrive in time." },
      { turn: 9, x: 9, y: 12, note: 'By torchlight.' },
      { turn: 11, x: 9, y: 9, note: 'They step on the men lying in front of them.' },
      { turn: 12, x: 8, y: 10, note: 'One attack, and it is over.' },
    ] },
    c_manigault: { uncertain: true, track: [
      { turn: 8, x: 8, y: 14, note: 'Into line in the dark.' },
      { turn: 9, x: 7, y: 13, note: 'By torchlight.' },
      { turn: 11, x: 7, y: 10, note: 'Manigault is hit in the head.' },
    ] },
    c_sharp: { track: [
      { turn: 8, x: 7, y: 14, note: 'Into line in the dark.' },
      { turn: 9, x: 6, y: 13, note: 'Forward.' },
      { turn: 11, x: 6, y: 10, note: 'In a grove of locust trees, right at the trench.' },
      { turn: 12, x: 6, y: 11, note: 'Back.' },
    ] },
    c_brantley: { uncertain: true, track: [
      { turn: 8, x: 11, y: 14, note: 'Into line.' },
      { turn: 9, x: 9, y: 13, note: 'Forward.' },
      { turn: 11, x: 8, y: 11, note: 'Behind Deas.' },
    ] },
  },
};
