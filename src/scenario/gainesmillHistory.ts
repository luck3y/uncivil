// Where each unit really went at Gaines's Mill, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Gaines' Mill" and the orders of battle for
// the Seven Days, with a few well-known details from general histories. Times and
// places of single brigades are only roughly right, and the less certain ones are
// marked `uncertain`. Colquitt, Pender's neighbors and several brigades that were
// hardly used are left out.

import type { ScenarioHistory } from '../engine/types';

export const GAINES_MILL_HISTORY: ScenarioHistory = {
  times: [
    'June 27, noon', 'June 27, 1 PM', 'June 27, 2 PM', 'June 27, 2:30 PM', 'June 27, 3 PM', 'June 27, 3:30 PM', 'June 27, 4 PM',
    'June 27, 4:30 PM', 'June 27, 5 PM', 'June 27, 5:30 PM', 'June 27, 6 PM', 'June 27, 6:30 PM', 'June 27, 7 PM', 'June 27, sunset',
  ],
  units: {
    u_berdan: { uncertain: true, track: [
      { turn: 1, x: 9, y: 7, note: 'Skirmishers along the swamp.' },
      { turn: 12, x: 12, y: 10, note: 'Back over the hill with Morell.' },
    ] },
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 3, y: 7, note: 'Waits by the road at Gaines\'s Mill.' },
      { turn: 9, x: 5, y: 6, note: 'Works through the night.' },
    ] },
    c_pelham: { uncertain: true, track: [
      { turn: 1, x: 17, y: 1, note: 'Rides with Stuart on the left.' },
      { turn: 8, x: 18, y: 3, note: 'Fights whole Union batteries with two guns, then with one.' },
    ] },
    u_tidball: { uncertain: true, track: [
      { turn: 1, x: 19, y: 6, note: 'Guards the right of the regulars, toward Old Cold Harbor.' },
      { turn: 13, x: 15, y: 10, note: 'Falls back with the regulars.' },
    ] },
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 15, y: 11, note: 'In the farmhouses behind the hill.' },
      { turn: 13, x: 13, y: 12, note: 'Takes those who can be moved over the bridges.' },
    ] },
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 13, y: 12, note: 'Keeps the bridges over the Chickahominy, which it built.' },
      { turn: 14, x: 13, y: 12, note: 'Will take up the bridges when the last of the corps is over, before morning.' },
    ] },
    // ---- Union: Morell ----
    u_butterfield: { track: [
      { turn: 1, x: 10, y: 9, note: 'Down by the creek, behind logs and knapsacks.' },
      { turn: 6, x: 10, y: 9, note: "Stops Pickett. The general waves a regiment's flag himself." },
      { turn: 12, x: 10, y: 9, note: 'Cut off from the right.' },
      { turn: 13, x: 11, y: 11, note: 'Back to the river. A few weeks later he writes a little bugle call for the end of the day: Taps.' },
    ] },
    u_martindale: { track: [
      { turn: 1, x: 10, y: 7, note: 'Behind the creek. His men have made a wall of fence rails.' },
      { turn: 8, x: 10, y: 7, note: 'Nobody has crossed here all day.' },
      { turn: 12, x: 10, y: 8, note: "Hood's Texans come through the line right beside him." },
      { turn: 13, x: 11, y: 10, note: 'Back over the fields.' },
      { turn: 14, x: 12, y: 10, note: 'Toward the bridge.' },
    ] },
    u_griffin: { track: [
      { turn: 1, x: 11, y: 5, note: 'In the woods in the center.' },
      { turn: 3, x: 11, y: 5, note: 'Stops Branch and Anderson.' },
      { turn: 11, x: 11, y: 5, note: 'Out of cartridges.' },
      { turn: 12, x: 11, y: 5, note: 'Pushed back.' },
      { turn: 13, x: 12, y: 6, note: 'Through the guns.' },
      { turn: 14, x: 13, y: 8, note: 'Toward the bridge.' },
    ] },
    u_weeden: { track: [
      { turn: 1, x: 11, y: 8, note: 'Guns behind the infantry.' },
      { turn: 13, x: 13, y: 10, note: 'Loses some of them in the mud.' },
    ] },

    // ---- Union: Sykes ----
    u_warren: { track: [
      { turn: 1, x: 13, y: 5, note: 'Across the road. Some of his men wear red trousers and turbans.' },
      { turn: 3, x: 13, y: 5, note: 'The New York Zouaves charge the South Carolina Rifles, and win.' },
      { turn: 9, x: 13, y: 6, note: 'Relieved, but stays close.' },
      { turn: 14, x: 14, y: 8, note: 'Toward the bridge, in good order.' },
    ] },
    u_chapman: { track: [
      { turn: 1, x: 15, y: 5, note: 'The regular army, in the open.' },
      { turn: 12, x: 15, y: 5, note: 'Step by step backward.' },
      { turn: 14, x: 15, y: 7, note: 'Covers the retreat.' },
    ] },
    u_buchanan: { track: [
      { turn: 1, x: 17, y: 5, note: 'The right end of the line.' },
      { turn: 11, x: 17, y: 6, note: 'Retakes a battery at the McGehee house.' },
      { turn: 13, x: 16, y: 7, note: 'Pushed back.' },
      { turn: 14, x: 16, y: 9, note: 'Covers the retreat.' },
    ] },
    u_weed: { track: [
      { turn: 1, x: 15, y: 6, note: 'Twelve guns. They silence an Alabama battery in half an hour.' },
      { turn: 14, x: 14, y: 9, note: 'Saves his guns.' },
    ] },

    // ---- Union: McCall ----
    u_meade: { track: [
      { turn: 1, x: 11, y: 10, note: 'In reserve.' },
      { turn: 6, x: 11, y: 9, note: 'Regiments go forward one by one, wherever there is a gap.' },
      { turn: 14, x: 12, y: 11, note: 'What is left goes to the bridge.' },
    ] },
    u_seymour: { uncertain: true, track: [
      { turn: 1, x: 13, y: 8, note: 'In reserve.' },
      { turn: 6, x: 12, y: 7, note: 'Into the woods.' },
      { turn: 12, x: 12, y: 8, note: 'Pushed out of the woods.' },
      { turn: 13, x: 13, y: 9, note: 'Back.' },
    ] },
    u_reynolds: { track: [
      { turn: 1, x: 14, y: 7, note: 'In reserve.' },
      { turn: 5, x: 14, y: 6, note: 'Behind Sykes.' },
      { turn: 14, x: 14, y: 7, note: 'Lost in the dark. General Reynolds falls asleep in the woods and is captured.' },
    ] },
    u_dehart: { uncertain: true, track: [
      { turn: 1, x: 12, y: 6, note: 'In the center, behind Griffin.' },
      { turn: 13, x: 12, y: 8, note: 'The gunners fight with their rammers. Captain De Hart is killed.' },
    ] },
    u_cooke: { track: [
      { turn: 1, x: 12, y: 11, note: 'On the low ground by the river.' },
      { turn: 13, x: 12, y: 10, note: "Charges Hood's infantry with five companies of regulars. Almost nobody comes back." },
      { turn: 14, x: 13, y: 11, note: 'Away, right through the Union guns.' },
    ] },

    // ---- Union: Slocum and Richardson ----
    u_taylor: { track: [
      { turn: 5, x: 13, y: 12, note: 'Over the bridge.' },
      { turn: 7, x: 13, y: 9, note: 'Up the hill.' },
      { turn: 8, x: 11, y: 6, note: 'New Jersey regiments in the woods.' },
      { turn: 13, x: 11, y: 6, note: 'Two regiments are surrounded, and one is captured as a whole.' },
      { turn: 14, x: 12, y: 6, note: 'What is left.' },
    ] },
    u_newton: { track: [
      { turn: 5, x: 12, y: 12, note: 'Over the bridge.' },
      { turn: 7, x: 12, y: 8, note: 'In the center.' },
      { turn: 9, x: 12, y: 5, note: "Relieves Griffin's men." },
      { turn: 14, x: 14, y: 6, note: 'Toward the bridge.' },
    ] },
    u_bartlett: { track: [
      { turn: 5, x: 14, y: 12, note: 'Over the bridge.' },
      { turn: 8, x: 15, y: 8, note: 'To the right.' },
      { turn: 10, x: 16, y: 6, note: 'Takes back the ground around the McGehee house.' },
      { turn: 14, x: 16, y: 8, note: 'Last to leave the right.' },
    ] },
    u_meagher: { track: [
      { turn: 12, x: 13, y: 13, note: 'Across the river at last, in shirtsleeves.' },
      { turn: 13, x: 13, y: 11, note: 'Against the stream of men coming back. They cheer.' },
      { turn: 14, x: 14, y: 10, note: 'Stands in line until everybody has crossed.' },
    ] },
    u_french: { track: [
      { turn: 12, x: 12, y: 12, note: 'With the Irish.' },
      { turn: 14, x: 11, y: 10, note: 'Beside them.' },
    ] },

    // ---- Confederate: A. P. Hill ----
    c_gregg: { track: [
      { turn: 1, x: 8, y: 3, note: 'First to reach the swamp.' },
      { turn: 3, x: 10, y: 4, note: "Into it. One regiment loses more than half its men to Warren's Zouaves." },
      { turn: 5, x: 10, y: 3, note: 'Lies down in the woods.' },
      { turn: 12, x: 10, y: 4, note: 'Still there.' },
    ] },
    c_branch: { track: [
      { turn: 1, x: 7, y: 4, note: "On Gregg's right." },
      { turn: 3, x: 9, y: 4, note: 'Into the swamp.' },
      { turn: 5, x: 8, y: 4, note: 'Two hours, four hundred men.' },
    ] },
    c_jranderson: { track: [
      { turn: 1, x: 6, y: 5, note: 'Follows Branch.' },
      { turn: 4, x: 8, y: 5, note: 'Three attacks.' },
      { turn: 7, x: 7, y: 5, note: 'Out of the fight.' },
    ] },
    c_field: { track: [
      { turn: 1, x: 5, y: 6, note: 'Follows.' },
      { turn: 4, x: 7, y: 7, note: 'Bogged down in the swamp. The men behind them fire into their backs.' },
      { turn: 7, x: 6, y: 7, note: 'Worn out.' },
    ] },
    c_archer: { track: [
      { turn: 1, x: 5, y: 7, note: 'On the right of the division.' },
      { turn: 4, x: 7, y: 8, note: 'Twenty paces from the Union line, and no farther.' },
      { turn: 7, x: 6, y: 8, note: 'Back over the hill.' },
    ] },
    c_pender: { track: [
      { turn: 1, x: 5, y: 4, note: 'Second line.' },
      { turn: 5, x: 8, y: 3, note: 'Goes forward to help.' },
      { turn: 7, x: 7, y: 3, note: 'Back.' },
    ] },
    c_pegram: { uncertain: true, track: [
      { turn: 1, x: 6, y: 4, note: 'One battery against twenty guns.' },
      { turn: 8, x: 7, y: 4, note: 'Fires until the guns are too hot.' },
    ] },

    // ---- Confederate: Longstreet ----
    c_pickett: { track: [
      { turn: 1, x: 3, y: 9, note: 'Waits for Jackson.' },
      { turn: 6, x: 6, y: 9, note: 'A feint, to help Hill. It becomes a real attack. Pickett is shot in the shoulder.' },
      { turn: 7, x: 5, y: 9, note: 'Back behind the hill.' },
      { turn: 12, x: 7, y: 9, note: 'Again, with everybody else.' },
      { turn: 13, x: 9, y: 9, note: 'Over the swamp, right behind Hood.' },
      { turn: 14, x: 10, y: 10, note: 'On the plateau.' },
    ] },
    c_wilcox: { track: [
      { turn: 1, x: 3, y: 10, note: 'Waits.' },
      { turn: 11, x: 5, y: 10, note: 'Over a wide wheat field.' },
      { turn: 12, x: 7, y: 11, note: 'Into the ravine.' },
      { turn: 13, x: 9, y: 11, note: 'Over the first line.' },
      { turn: 14, x: 10, y: 11, note: 'On the plateau.' },
    ] },
    c_pryor: { track: [
      { turn: 1, x: 2, y: 11, note: 'Waits. His men shoot it out with the Union pickets.' },
      { turn: 11, x: 4, y: 11, note: 'Goes forward.' },
      { turn: 12, x: 6, y: 11, note: 'Beside Wilcox.' },
      { turn: 14, x: 8, y: 11, note: 'Across.' },
    ] },
    c_rhanderson: { track: [
      { turn: 1, x: 2, y: 8, note: 'Behind Pickett.' },
      { turn: 11, x: 5, y: 8, note: 'Goes forward.' },
      { turn: 12, x: 5, y: 8, note: 'Fills the gap between Pickett and Hood.' },
      { turn: 13, x: 7, y: 7, note: 'Across the swamp.' },
      { turn: 14, x: 8, y: 7, note: 'On the hill.' },
    ] },
    c_washington: { uncertain: true, track: [
      { turn: 1, x: 4, y: 9, note: 'Waits.' },
      { turn: 8, x: 4, y: 9, note: 'Shells the hill, and the guns across the river shell him.' },
    ] },

    // ---- Confederate: D. H. Hill ----
    c_garland: { track: [
      { turn: 1, x: 16, y: 2, note: 'Finds the whole Union army where he expected its rear.' },
      { turn: 9, x: 17, y: 3, note: 'In line at last.' },
      { turn: 12, x: 18, y: 4, note: 'Around the right end of the regulars.' },
      { turn: 13, x: 17, y: 5, note: 'The twentieth North Carolina takes a battery, and loses it again.' },
      { turn: 14, x: 17, y: 6, note: 'At the McGehee house.' },
    ] },
    c_gbanderson: { track: [
      { turn: 1, x: 18, y: 2, note: 'Waits for Jackson.' },
      { turn: 12, x: 19, y: 4, note: 'On the far left.' },
      { turn: 14, x: 18, y: 6, note: 'Past the McGehee house.' },
    ] },
    c_rodes: { track: [
      { turn: 1, x: 15, y: 1, note: 'Waits.' },
      { turn: 10, x: 16, y: 3, note: 'Through a thicket that tears the line apart.' },
      { turn: 13, x: 16, y: 4, note: 'Attacks the regulars.' },
      { turn: 14, x: 16, y: 5, note: 'Takes their place.' },
    ] },
    c_bondurant: { uncertain: true, track: [
      { turn: 1, x: 16, y: 1, note: 'Beaten by two batteries of regulars, and withdrawn.' },
    ] },

    // ---- Confederate: Ewell and Jackson ----
    c_louisiana: { track: [
      { turn: 5, x: 13, y: 1, note: 'Straight into battle from the road.' },
      { turn: 7, x: 11, y: 2, note: 'Colonel Seymour is killed in the swamp, and then Major Wheat of the Louisiana Tigers.' },
      { turn: 8, x: 11, y: 2, note: 'Goes back, and is not used again today.' },
    ] },
    c_trimble: { track: [
      { turn: 5, x: 12, y: 1, note: 'Follows.' },
      { turn: 7, x: 12, y: 3, note: 'Old General Trimble rides in front. "Boys, you are mighty good, but this is hell!", shouts a soldier coming back.' },
      { turn: 9, x: 11, y: 4, note: 'In the swamp.' },
      { turn: 10, x: 11, y: 3, note: 'Out of the swamp, and forward again.' },
      { turn: 12, x: 10, y: 3, note: 'Forward again.' },
      { turn: 13, x: 10, y: 5, note: 'Up the other side.' },
      { turn: 14, x: 11, y: 5, note: 'On the plateau.' },
    ] },
    c_elzey: { track: [
      { turn: 5, x: 11, y: 1, note: 'Follows.' },
      { turn: 8, x: 13, y: 3, note: 'Along the road. Elzey is shot in the head, and survives.' },
      { turn: 13, x: 13, y: 4, note: 'At the creek.' },
    ] },
    c_hood: { track: [
      { turn: 8, x: 7, y: 1, note: 'Comes down through the woods at last.' },
      { turn: 9, x: 6, y: 3, note: 'Past Lee and his staff.' },
      { turn: 10, x: 6, y: 5, note: 'Lee asks if he can break the line.' },
      { turn: 11, x: 7, y: 7, note: 'Forms up in the open.' },
      { turn: 12, x: 9, y: 7, note: 'Walks down the slope without firing a shot. A thousand men of the division fall.' },
      { turn: 13, x: 11, y: 7, note: 'Through the swamp, and through all three Union lines.' },
      { turn: 14, x: 13, y: 7, takes: true, note: 'Fourteen guns and a whole New Jersey regiment. The hill is taken.' },
    ] },
    c_law: { track: [
      { turn: 8, x: 6, y: 1, note: 'With Hood.' },
      { turn: 9, x: 6, y: 2, note: 'Behind Hood.' },
      { turn: 10, x: 6, y: 4, note: 'Behind him.' },
      { turn: 11, x: 6, y: 6, note: 'On his right.' },
      { turn: 12, x: 7, y: 7, note: 'Without stopping to fire.' },
      { turn: 13, x: 9, y: 7, note: 'Over the swamp.' },
      { turn: 14, x: 11, y: 7, note: 'On the hill.' },
    ] },
    c_lawton: { track: [
      { turn: 8, x: 12, y: 1, note: 'Nearly four thousand Georgians, who have never been in a battle.' },
      { turn: 10, x: 12, y: 3, note: 'Asks Ewell for orders. "Hurrah for Georgia!", says Ewell.' },
      { turn: 13, x: 12, y: 3, note: 'Into the swamp.' },
    ] },
    c_winder: { track: [
      { turn: 8, x: 13, y: 1, note: 'The Stonewall Brigade.' },
      { turn: 11, x: 14, y: 3, note: 'Through the thickets.' },
      { turn: 13, x: 15, y: 4, note: 'At the creek.' },
      { turn: 14, x: 15, y: 4, note: 'Up the hill in the last light.' },
    ] },
  },
};
