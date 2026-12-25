// Where each unit really went at Nashville, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Nashville" and its orders of battle, with a
// few well-known details from general histories. Turns 1 to 7 are December 15, and
// turns 8 to 14 are December 16. About half of the Union brigades, and some of the
// Confederate ones, are left out. Places of single brigades are only roughly right,
// and the less certain ones are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const NASHVILLE_HISTORY: ScenarioHistory = {
  times: [
    'Dec 15, 6 AM', '8 AM', '10 AM', 'Noon', '2 PM', '3 PM', '4:30 PM',
    'Dec 16, 6 AM', '8 AM', 'Noon', '3 PM', '3:15 PM', '3:45 PM', '4:15 PM',
  ],
  units: {
    u_horse: { uncertain: true, track: [
      { turn: 1, x: 1, y: 3, note: 'Rides with Wilson\'s cavalry around the Confederate left.' },
      { turn: 4, x: 2, y: 7, note: 'Turns on the redoubts.' },
      { turn: 9, x: 5, y: 12, note: 'South of Shy\'s Hill, firing into the backs of its defenders.' },
    ] },
    c_engineers: { uncertain: true, track: [
      { turn: 1, x: 5, y: 9, note: 'Foster laid out five little forts on Hood\'s left. The ground is frozen, and two of them are not finished.' },
      { turn: 5, x: 7, y: 10, note: 'Back to the new line in the hills.' },
    ] },
    // ---- Union: Steedman ----
    u_morgan: { track: [
      { turn: 1, x: 18, y: 4, note: 'Out of the works in the fog. Few of these men have been in a battle before.' },
      { turn: 2, x: 19, y: 5, note: 'Over the picket line, and then the hidden lunette fires into their side.' },
      { turn: 4, x: 19, y: 4, note: 'Back to the picket line. They go on shooting from there all day.' },
      { turn: 8, x: 18, y: 7, note: 'The trenches in front are empty.' },
      { turn: 10, x: 18, y: 9, note: 'Follows down the railroad.' },
      { turn: 14, x: 18, y: 10, note: 'In front of Peach Orchard Hill at dark.' },
    ] },
    u_grosvenor: { track: [
      { turn: 1, x: 17, y: 4, note: 'Recruits, and men back from hospital. Their commander does not expect much.' },
      { turn: 2, x: 18, y: 5, note: 'At the lunette, and back again in disorder.' },
      { turn: 4, x: 17, y: 4, note: 'Shoots from behind the picket line.' },
      { turn: 8, x: 17, y: 7, note: 'Forward with the rest.' },
      { turn: 11, x: 16, y: 9, note: 'Up the side of Peach Orchard Hill.' },
      { turn: 12, x: 17, y: 9, note: 'Back.' },
    ] },
    u_thompson: { track: [
      { turn: 1, x: 15, y: 3, note: 'In the works by the Franklin Pike.' },
      { turn: 8, x: 15, y: 5, note: 'Forward over the empty trenches.' },
      { turn: 10, x: 15, y: 8, note: 'In front of Peach Orchard Hill.' },
      { turn: 11, x: 15, y: 9, note: "The Thirteenth Colored Troops reach the enemy's trench. They lose 220 men, and a flag." },
      { turn: 12, x: 15, y: 8, note: 'Back, with what is left.' },
    ] },

    // ---- Union: Wood ----
    u_streight: { uncertain: true, track: [
      { turn: 1, x: 12, y: 3, note: 'Waits in the works.' },
      { turn: 5, x: 12, y: 5, note: 'Forward when the redoubts are falling.' },
      { turn: 8, x: 12, y: 7, note: 'Over the empty line.' },
      { turn: 10, x: 13, y: 9, note: 'Down the Franklin Pike.' },
      { turn: 11, x: 13, y: 9, note: 'Attacks next to Post.' },
      { turn: 12, x: 13, y: 9, note: 'Back.' },
      { turn: 14, x: 13, y: 10, note: 'Forward again, when everybody runs.' },
    ] },
    u_post: { track: [
      { turn: 1, x: 11, y: 3, note: 'Waits in the works.' },
      { turn: 2, x: 10, y: 4, note: 'Goes up Montgomery Hill. There is only a thin line of skirmishers on it.' },
      { turn: 5, x: 10, y: 5, note: 'At the main line.' },
      { turn: 8, x: 13, y: 7, note: 'Over to the Franklin Pike.' },
      { turn: 11, x: 14, y: 9, note: 'Leads the attack on Peach Orchard Hill. Post is badly wounded.' },
      { turn: 12, x: 14, y: 8, note: 'Back.' },
    ] },
    u_knefler: { uncertain: true, track: [
      { turn: 1, x: 13, y: 3, note: 'Waits in the works.' },
      { turn: 5, x: 13, y: 5, note: 'Forward.' },
      { turn: 8, x: 11, y: 7, note: 'Along the Granny White Pike.' },
      { turn: 10, x: 12, y: 9, note: 'In front of the stone walls.' },
      { turn: 14, x: 11, y: 11, note: 'Over the walls.' },
    ] },
    u_opdycke: { uncertain: true, track: [
      { turn: 1, x: 9, y: 3, note: 'Waits in the works.' },
      { turn: 4, x: 9, y: 4, note: 'Forward over the hill.' },
      { turn: 5, x: 8, y: 5, note: 'At the main line.' },
      { turn: 6, x: 8, y: 5, note: 'Over the trench, as it breaks.' },
      { turn: 8, x: 10, y: 7, note: 'South along the pike.' },
      { turn: 10, x: 11, y: 9, note: 'In front of the center.' },
      { turn: 14, x: 11, y: 10, note: 'Over the walls with the rest.' },
    ] },
    u_kirby: { uncertain: true, track: [
      { turn: 1, x: 8, y: 3, note: 'Waits in the works.' },
      { turn: 4, x: 7, y: 4, note: 'Forward.' },
      { turn: 5, x: 7, y: 5, note: 'In front of Redoubt 1.' },
      { turn: 6, x: 7, y: 5, note: 'Into Redoubt 1, with others coming in from two more sides.' },
      { turn: 8, x: 8, y: 8, note: 'South.' },
      { turn: 10, x: 10, y: 9, note: 'In front of the center.' },
      { turn: 14, x: 10, y: 11, note: 'Down the pike.' },
    ] },
    u_goodspeed: { uncertain: true, track: [
      { turn: 1, x: 12, y: 2, note: 'Guns in the works. The fog hides everything.' },
      { turn: 4, x: 11, y: 4, note: 'Forward with the infantry.' },
      { turn: 8, x: 12, y: 6, note: 'Over the old line.' },
      { turn: 10, x: 13, y: 8, note: 'Shells Peach Orchard Hill.' },
    ] },

    // ---- Union: A. J. Smith ----
    u_mcmillen: { track: [
      { turn: 1, x: 5, y: 4, note: 'Out of the works, and then a slow turn to the left.' },
      { turn: 3, x: 4, y: 6, note: 'In front of the redoubts.' },
      { turn: 4, x: 3, y: 7, note: 'Into Redoubt 4, together with the cavalry.' },
      { turn: 5, x: 4, y: 7, note: 'Then on to the next.' },
      { turn: 6, x: 5, y: 8, note: 'Over the pike at dusk.' },
      { turn: 8, x: 6, y: 10, note: 'In front of a steep hill.' },
      { turn: 10, x: 7, y: 10, note: 'Waits at the foot of it, and waits.' },
      { turn: 12, x: 8, y: 10, note: 'Up the steepest side. From the top nobody can see them.' },
      { turn: 13, x: 8, y: 10, note: 'Up the steepest side. From the top nobody can see them.' },
      { turn: 14, x: 8, y: 11, takes: true, note: 'Over the top. Colonel Shy is dead, and hundreds give up.' },
    ] },
    u_hubbard: { track: [
      { turn: 1, x: 4, y: 4, note: 'Next to McMillen.' },
      { turn: 3, x: 4, y: 5, note: 'Turns to the left.' },
      { turn: 4, x: 3, y: 6, note: 'In front of Redoubt 4.' },
      { turn: 5, x: 5, y: 6, note: 'To the pike.' },
      { turn: 6, x: 6, y: 7, note: 'Takes prisoners behind the wall.' },
      { turn: 8, x: 9, y: 8, note: 'South.' },
      { turn: 10, x: 9, y: 9, note: 'East of the hill.' },
      { turn: 12, x: 9, y: 9, note: 'Attacks over open ground, and loses the most men of the three.' },
      { turn: 13, x: 9, y: 9, note: 'Attacks over open ground, and loses the most men of the three.' },
      { turn: 14, x: 9, y: 11, note: 'Into the trench.' },
    ] },
    u_hill: { track: [
      { turn: 1, x: 3, y: 4, note: 'Next to Hubbard.' },
      { turn: 3, x: 3, y: 5, note: 'Turns to the left.' },
      { turn: 5, x: 4, y: 6, note: 'Into Redoubt 3. Colonel Hill is killed there, by guns in Redoubt 2.' },
      { turn: 6, x: 6, y: 6, note: 'His men go on, and take that one too.' },
      { turn: 8, x: 8, y: 9, note: 'South.' },
      { turn: 12, x: 10, y: 10, note: 'East of the pike, right on the heels of the pickets.' },
      { turn: 13, x: 10, y: 10, note: 'East of the pike, right on the heels of the pickets.' },
    ] },
    u_gilbert: { uncertain: true, track: [
      { turn: 1, x: 7, y: 3, note: 'In the works.' },
      { turn: 4, x: 6, y: 5, note: 'Links Smith to Wood.' },
      { turn: 8, x: 9, y: 7, note: 'South.' },
      { turn: 10, x: 11, y: 8, note: 'In front of the center.' },
    ] },
    u_reed: { uncertain: true, track: [
      { turn: 1, x: 5, y: 2, note: 'Guns in the works.' },
      { turn: 3, x: 5, y: 4, note: 'Shells the redoubts.' },
      { turn: 6, x: 5, y: 5, note: 'Forward.' },
      { turn: 8, x: 5, y: 8, note: 'South on the Hillsboro Pike.' },
      { turn: 10, x: 6, y: 9, note: 'Shells the top of the hill from the side.' },
    ] },

    // ---- Union: Schofield ----
    u_doolittle: { uncertain: true, track: [
      { turn: 1, x: 7, y: 1, note: 'In reserve.' },
      { turn: 3, x: 6, y: 3, note: 'Follows Smith.' },
      { turn: 4, x: 5, y: 5, note: 'Out to the right, where a gap has opened.' },
      { turn: 6, x: 3, y: 6, note: 'Through the redoubts.' },
      { turn: 8, x: 3, y: 10, note: 'On the hills west of the pike.' },
      { turn: 10, x: 5, y: 11, note: 'In front of the hill. Cox waits for an order from Schofield.' },
      { turn: 14, x: 6, y: 12, note: 'Goes in when the hill has fallen.' },
    ] },
    u_stiles: { uncertain: true, track: [
      { turn: 1, x: 6, y: 1, note: 'In reserve.' },
      { turn: 3, x: 6, y: 2, note: 'Follows Smith.' },
      { turn: 4, x: 5, y: 3, note: 'Out to the right.' },
      { turn: 6, x: 2, y: 6, note: 'Past the redoubts.' },
      { turn: 8, x: 2, y: 10, note: 'On the hills.' },
      { turn: 10, x: 4, y: 12, note: 'The far right of the infantry.' },
      { turn: 14, x: 6, y: 13, note: 'Goes in at last.' },
    ] },
    u_cooper: { track: [
      { turn: 1, x: 8, y: 1, note: 'In reserve.' },
      { turn: 3, x: 7, y: 2, note: 'Follows Smith.' },
      { turn: 5, x: 6, y: 4, note: 'Through the fields.' },
      { turn: 7, x: 4, y: 8, note: 'Over the redoubts at dusk.' },
      { turn: 9, x: 6, y: 11, note: 'So close to the enemy that nobody can lift his head.' },
      { turn: 14, x: 7, y: 11, note: 'Up the west side.' },
    ] },
    u_mehringer: { uncertain: true, track: [
      { turn: 1, x: 9, y: 1, note: 'In reserve.' },
      { turn: 4, x: 7, y: 3, note: 'Follows Smith.' },
      { turn: 6, x: 6, y: 3, note: 'Through the fields.' },
      { turn: 8, x: 6, y: 7, note: 'On the pike.' },
      { turn: 10, x: 7, y: 9, note: 'In front of the hill.' },
    ] },

    // ---- Union: Wilson ----
    u_coon: { track: [
      { turn: 1, x: 2, y: 5, note: 'Over the Charlotte Pike, when the infantry is out of the way at last.' },
      { turn: 3, x: 1, y: 7, note: 'Around the flank.' },
      { turn: 4, x: 2, y: 8, note: 'On foot against Redoubt 4, and then Redoubt 5.' },
      { turn: 5, x: 2, y: 9, note: 'Into Redoubt 5.' },
      { turn: 7, x: 2, y: 11, note: 'Over the Hillsboro Pike.' },
      { turn: 9, x: 4, y: 13, note: "South of Hood's line." },
      { turn: 11, x: 6, y: 14, note: 'On foot, with repeating carbines, through the woods behind the hill.' },
      { turn: 14, x: 7, y: 14, note: 'Closes the Granny White Pike.' },
    ] },
    u_stewart: { uncertain: true, track: [
      { turn: 1, x: 1, y: 4, note: 'West of the infantry.' },
      { turn: 3, x: 1, y: 6, note: "Looks for the enemy's cavalry." },
      { turn: 5, x: 1, y: 10, note: 'Behind Redoubt 5.' },
      { turn: 9, x: 3, y: 13, note: "Around the end of Hood's line." },
      { turn: 11, x: 5, y: 14, note: 'Through the woods.' },
      { turn: 14, x: 6, y: 14, note: 'Behind the hill.' },
    ] },
    u_hammond: { uncertain: true, track: [
      { turn: 1, x: 0, y: 5, note: 'The far right.' },
      { turn: 4, x: 0, y: 9, note: 'Around the flank.' },
      { turn: 7, x: 1, y: 11, note: 'Far around the flank.' },
      { turn: 9, x: 2, y: 14, note: 'Almost at the Granny White Pike.' },
      { turn: 11, x: 4, y: 14, note: 'Behind Cheatham.' },
      { turn: 13, x: 8, y: 13, note: 'Behind the hill.' },
    ] },
    u_croxton: { uncertain: true, track: [
      { turn: 1, x: 0, y: 4, note: "Drives Chalmers's outposts down the Charlotte Pike." },
      { turn: 5, x: 0, y: 8, note: 'In reserve.' },
      { turn: 9, x: 1, y: 13, note: 'In reserve.' },
    ] },

    // ---- Confederate: Cheatham ----
    c_houghton: { track: [
      { turn: 1, x: 18, y: 6, note: 'In the lunette, behind trees and brush. It is hard to see until one is past it.' },
      { turn: 7, x: 17, y: 8, note: 'Back with the corps.' },
      { turn: 8, x: 14, y: 8, note: 'From one end of the army to the other, in the dark.' },
      { turn: 9, x: 9, y: 13, note: 'On the hills behind the left.' },
      { turn: 13, x: 14, y: 14, note: 'Down the Franklin Pike.' },
    ] },
    c_govan: { uncertain: true, track: [
      { turn: 1, x: 16, y: 6, note: 'In the line by the railroad.' },
      { turn: 7, x: 15, y: 8, note: 'Back.' },
      { turn: 8, x: 13, y: 9, note: 'Over to the left.' },
      { turn: 9, x: 8, y: 13, note: 'Faces west, against the cavalry.' },
      { turn: 12, x: 8, y: 12, note: 'Closes up to the hill.' },
      { turn: 13, x: 12, y: 14, note: 'Away.' },
    ] },
    c_lowrey: { uncertain: true, track: [
      { turn: 1, x: 15, y: 6, note: 'In the line.' },
      { turn: 7, x: 14, y: 8, note: 'Back.' },
      { turn: 8, x: 12, y: 9, note: 'Over to the left.' },
      { turn: 9, x: 7, y: 12, note: 'On the hills south of the angle.' },
      { turn: 13, x: 11, y: 13, note: 'Away.' },
    ] },
    c_field: { uncertain: true, track: [
      { turn: 1, x: 14, y: 7, note: 'In reserve.' },
      { turn: 7, x: 11, y: 10, note: 'Over to the left.' },
      { turn: 9, x: 8, y: 14, note: 'Faces west and south.' },
      { turn: 13, x: 13, y: 14, note: 'Away.' },
    ] },
    c_watters: { uncertain: true, track: [
      { turn: 1, x: 13, y: 8, note: 'In reserve.' },
      { turn: 7, x: 10, y: 10, note: 'Over to the left.' },
      { turn: 9, x: 10, y: 13, note: 'South of the angle.' },
      { turn: 11, x: 10, y: 13, note: 'Sent to look after the Granny White Pike.' },
      { turn: 13, x: 14, y: 13, note: 'Away.' },
    ] },
    c_tbsmith: { track: [
      { turn: 1, x: 8, y: 10, note: 'Back from Murfreesboro. Many have no shoes.' },
      { turn: 4, x: 8, y: 9, note: 'Sent toward the left.' },
      { turn: 7, x: 8, y: 11, note: "On top of Compton's Hill. They dig until morning." },
      { turn: 13, x: 11, y: 12, note: 'Colonel Shy is killed, and General Smith is captured.' },
    ] },
    c_lash: { track: [
      { turn: 1, x: 9, y: 11, note: "Bate's men have had a long march." },
      { turn: 7, x: 9, y: 11, note: 'In a shallow trench, on open ground.' },
      { turn: 13, x: 10, y: 13, note: 'Over a fence, and into the mud.' },
    ] },
    c_hoxton: { uncertain: true, track: [
      { turn: 1, x: 14, y: 6, note: 'Guns by the railroad. They fire on Steedman.' },
      { turn: 7, x: 14, y: 10, note: 'Back.' },
      { turn: 9, x: 13, y: 10, note: 'Behind the center.' },
      { turn: 13, x: 14, y: 12, note: 'What can still be pulled out of the mud.' },
    ] },

    // ---- Confederate: S. D. Lee ----
    c_stovall: { track: [
      { turn: 1, x: 13, y: 6, note: 'In the line. Nobody comes.' },
      { turn: 7, x: 13, y: 9, note: 'Back to the Franklin Pike.' },
      { turn: 8, x: 15, y: 11, note: 'On Peach Orchard Hill.' },
      { turn: 13, x: 15, y: 12, note: 'In good order.' },
    ] },
    c_holtzclaw: { track: [
      { turn: 1, x: 12, y: 6, note: 'In the line.' },
      { turn: 7, x: 13, y: 8, note: 'Back.' },
      { turn: 8, x: 15, y: 10, note: 'On Peach Orchard Hill. He writes later how brave the men were who came up at him.' },
      { turn: 13, x: 14, y: 11, note: 'One of the last to go.' },
    ] },
    c_gibson: { track: [
      { turn: 1, x: 11, y: 6, note: 'In the line.' },
      { turn: 7, x: 12, y: 8, note: 'Back.' },
      { turn: 8, x: 13, y: 11, note: 'Next to the Franklin Pike.' },
      { turn: 13, x: 13, y: 12, note: 'Holds the pike while the others pass.' },
    ] },
    c_pettus: { uncertain: true, track: [
      { turn: 1, x: 12, y: 7, note: 'In reserve.' },
      { turn: 7, x: 12, y: 9, note: 'Back.' },
      { turn: 8, x: 16, y: 11, note: 'The right end of the line.' },
      { turn: 13, x: 16, y: 12, note: 'Away.' },
    ] },
    c_deas: { track: [
      { turn: 1, x: 10, y: 8, note: 'In reserve.' },
      { turn: 4, x: 7, y: 8, note: 'Sent to the stone wall on the Hillsboro Pike.' },
      { turn: 6, x: 8, y: 8, note: 'The wall does not hold for long.' },
      { turn: 7, x: 10, y: 9, note: 'Back.' },
      { turn: 8, x: 11, y: 11, note: 'In the center.' },
      { turn: 13, x: 12, y: 12, note: 'Away. The general of the division, Johnson, is captured.' },
    ] },
    c_manigault: { track: [
      { turn: 1, x: 9, y: 8, note: 'In reserve.' },
      { turn: 4, x: 7, y: 9, note: 'To the Hillsboro Pike.' },
      { turn: 6, x: 9, y: 9, note: 'Back in a hurry.' },
      { turn: 7, x: 12, y: 11, note: 'Behind a stone wall.' },
      { turn: 13, x: 13, y: 11, note: 'Away.' },
    ] },

    // ---- Confederate: A. P. Stewart ----
    c_featherston: { uncertain: true, track: [
      { turn: 1, x: 9, y: 6, note: 'In the line by Redoubt 1.' },
      { turn: 6, x: 9, y: 7, note: 'Out of it, when the flank is gone.' },
      { turn: 7, x: 10, y: 11, note: 'Behind the stone walls.' },
      { turn: 13, x: 9, y: 14, note: 'Away.' },
    ] },
    c_lowry: { uncertain: true, track: [
      { turn: 1, x: 8, y: 6, note: 'In the line.' },
      { turn: 6, x: 9, y: 8, note: 'Out of it.' },
      { turn: 7, x: 11, y: 12, note: 'In the center.' },
      { turn: 13, x: 10, y: 12, note: 'Away.' },
    ] },
    c_sears: { track: [
      { turn: 1, x: 7, y: 6, note: 'In Redoubt 1.' },
      { turn: 6, x: 10, y: 6, note: 'Out on the last side that is open. Sears stops to look back, and a shell takes his leg.' },
      { turn: 7, x: 12, y: 10, note: 'Behind the center.' },
    ] },
    c_shelley: { track: [
      { turn: 1, x: 6, y: 7, note: 'By Redoubt 2, and behind the stone wall.' },
      { turn: 5, x: 7, y: 7, note: 'Fired on from two sides.' },
      { turn: 6, x: 7, y: 10, note: 'Back over the fields.' },
      { turn: 7, x: 10, y: 12, note: 'In the center.' },
      { turn: 13, x: 12, y: 11, note: 'Away.' },
    ] },
    c_reynolds: { track: [
      { turn: 1, x: 5, y: 8, note: 'Behind the stone wall on the pike.' },
      { turn: 5, x: 6, y: 9, note: 'Nearly cut off.' },
      { turn: 6, x: 7, y: 9, note: 'Turns around again and again.' },
      { turn: 8, x: 9, y: 12, note: 'In the center.' },
      { turn: 11, x: 11, y: 14, note: 'Sent to keep the way south open.' },
    ] },
    c_coleman: { track: [
      { turn: 1, x: 1, y: 6, note: 'Far out, between the army and the river.' },
      { turn: 2, x: 3, y: 9, note: 'Back past the redoubts. Lumsden asks them to stay, but they have other orders.' },
      { turn: 6, x: 5, y: 10, note: 'On a hill over the pike.' },
      { turn: 7, x: 8, y: 12, note: "Near Compton's Hill." },
      { turn: 11, x: 10, y: 14, note: 'Sent after the cavalry.' },
    ] },
    c_tarrant: { track: [
      { turn: 1, x: 4, y: 7, note: 'Guns in Redoubt 3.' },
      { turn: 4, x: 5, y: 9, note: 'Lost.' },
      { turn: 7, x: 12, y: 13, note: 'What is left.' },
    ] },
    c_lumsden: { track: [
      { turn: 1, x: 3, y: 8, note: 'A hundred gunners and a hundred infantry. They hold up thousands.' },
      { turn: 4, x: 4, y: 9, note: '"Take care of yourselves, boys!"' },
      { turn: 7, x: 13, y: 13, note: 'What is left.' },
    ] },

    // ---- Confederate: cavalry ----
    c_rucker: { track: [
      { turn: 1, x: 1, y: 8, note: 'One brigade, to watch miles of country.' },
      { turn: 3, x: 2, y: 10, note: 'Back.' },
      { turn: 5, x: 3, y: 12, note: 'On the Hillsboro Pike.' },
      { turn: 9, x: 5, y: 13, note: 'On the left of everything.' },
      { turn: 11, x: 9, y: 14, note: 'Over to the Granny White Pike.' },
      { turn: 13, x: 8, y: 14, note: 'Fights hand to hand in the rain at night. Rucker is wounded and captured.' },
    ] },
  },
};
