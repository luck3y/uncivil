// Where each unit really went at Spotsylvania, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Spotsylvania Court House" and its orders of
// battle, with a few well-known details from general histories. Five days are
// squeezed into 14 turns, and most of them show May 12. Hancock's march over the Po
// River is left out. Places and times of single brigades are only roughly right, and
// the less certain ones are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const SPOTSYLVANIA_HISTORY: ScenarioHistory = {
  times: [
    'May 8, morning', 'May 8, 7 PM', 'May 9', 'May 10, 4 PM', 'May 10, 6 PM', 'May 11', 'May 12, 4:35 AM',
    'May 12, 5 AM', 'May 12, 6:30 AM', 'May 12, 8:30 AM', 'May 12, 10 AM', 'May 12, 2 PM', 'May 12, 6 PM', 'May 12, midnight',
  ],
  units: {
    c_sharpshooters: { uncertain: true, track: [
      { turn: 1, x: 3, y: 9, note: 'On Laurel Hill. On May 9 one of them kills General Sedgwick, at half a mile or more.' },
    ] },
    c_engineers: { uncertain: true, track: [
      { turn: 1, x: 11, y: 6, note: 'Lays out the lines. The bulge in the middle worries everybody, and is too good a hill to leave to the enemy.' },
      { turn: 7, x: 11, y: 9, note: 'Digs a new line across the bottom of the Mule Shoe, all night, while the fight goes on.' },
    ] },
    u_coehorns: { uncertain: true, track: [
      { turn: 4, x: 3, y: 1, note: 'Mortars small enough for four men to carry. It is the first time that this army takes them into a battle in the field.' },
      { turn: 7, x: 8, y: 1, note: 'Drops shells over the works at the Bloody Angle, on men who thought that they were safe.' },
    ] },
    // ---- Union: Warren ----
    u_ayres: { track: [
      { turn: 1, x: 4, y: 7, note: 'Tired men against a rail fence. They get within fifty yards of it.' },
      { turn: 2, x: 3, y: 6, note: 'Back, and digging.' },
      { turn: 4, x: 4, y: 7, note: 'Again.' },
      { turn: 5, x: 3, y: 6, note: 'Back.' },
      { turn: 10, x: 4, y: 7, note: 'For the fourth or fifth time. Nobody believes in it any more.' },
      { turn: 11, x: 3, y: 6, note: 'Back.' },
    ] },
    u_bartlett: { track: [
      { turn: 1, x: 5, y: 7, note: 'First down the Brock Road, with the bands playing.' },
      { turn: 2, x: 5, y: 6, note: 'Back.' },
      { turn: 4, x: 5, y: 7, note: 'Again.' },
      { turn: 5, x: 5, y: 5, note: 'Back.' },
      { turn: 12, x: 6, y: 5, note: 'Lent to Wright.' },
    ] },
    u_cutler: { track: [
      { turn: 1, x: 3, y: 6, note: 'What is left of the Iron Brigade.' },
      { turn: 2, x: 2, y: 6, note: 'In the woods.' },
      { turn: 4, x: 3, y: 7, note: 'Through dead pine trees that tear the line apart.' },
      { turn: 5, x: 2, y: 6, note: 'Back.' },
      { turn: 12, x: 7, y: 5, note: 'Lent to the VI Corps, at the angle. They say that it was these men who shot down the oak tree.' },
    ] },
    u_wainwright: { track: [
      { turn: 1, x: 3, y: 5, note: 'In the Spindle field.' },
      { turn: 10, x: 4, y: 5, note: 'Shells Laurel Hill once more.' },
    ] },

    // ---- Union: Sedgwick and Wright ----
    u_upton: { track: [
      { turn: 1, x: 6, y: 4, note: 'Comes up in the afternoon.' },
      { turn: 4, x: 7, y: 5, note: 'Crawls to the edge of the woods with twelve regiments.' },
      { turn: 5, x: 7, y: 6, note: 'Over the trench in four waves, and through it. No help comes.' },
      { turn: 6, x: 6, y: 4, note: 'Back in the dark, with a thousand prisoners. He is made a general tomorrow.' },
      { turn: 10, x: 8, y: 3, note: 'At the angle. Horses cannot go there, so his men push two cannon up by hand.' },
      { turn: 14, x: 8, y: 3, note: 'Relieved, after eighteen hours.' },
    ] },
    u_edwards: { track: [
      { turn: 1, x: 6, y: 5, note: "On Warren's left." },
      { turn: 9, x: 8, y: 4, note: 'First of the VI Corps to reach the angle.' },
      { turn: 10, x: 8, y: 4, note: 'Twenty hours in the line. Some of them fire four hundred shots.' },
    ] },
    u_lagrant: { track: [
      { turn: 1, x: 5, y: 4, note: 'In reserve.' },
      { turn: 9, x: 6, y: 2, note: 'Sent in next.' },
      { turn: 10, x: 7, y: 2, note: 'Shoots through the gaps between the logs.' },
      { turn: 14, x: 5, y: 3, note: 'Relieved.' },
    ] },
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 4, y: 2, note: "Behind the lines, on the way to Fredericksburg. After two battles in a week the whole town is a hospital." },
    ] },
    u_cowan: { track: [
      { turn: 1, x: 5, y: 3, note: 'In the second line.' },
      { turn: 10, x: 6, y: 2, note: 'Fires over the infantry.' },
    ] },

    // ---- Union: Burnside ----
    u_hartranft: { track: [
      { turn: 2, x: 19, y: 6, note: 'Down the Fredericksburg Road.' },
      { turn: 3, x: 18, y: 6, note: 'Reaches the river, sees the court house towers, and digs a trench.' },
      { turn: 5, x: 16, y: 6, note: 'A little closer.' },
      { turn: 7, x: 16, y: 7, note: 'Forward in the fog.' },
      { turn: 12, x: 15, y: 7, note: 'Attacks, and is hit in the side by Lane.' },
      { turn: 13, x: 16, y: 7, note: 'Back.' },
    ] },
    u_curtin: { track: [
      { turn: 2, x: 19, y: 5, note: 'Behind Willcox.' },
      { turn: 5, x: 17, y: 6, note: 'Over the Ni.' },
      { turn: 7, x: 15, y: 5, note: 'Helps Hancock on the far side of the Mule Shoe.' },
      { turn: 8, x: 13, y: 5, note: 'Takes two cannon, and loses them again.' },
      { turn: 10, x: 14, y: 5, note: 'In the woods.' },
    ] },
    u_leasure: { track: [
      { turn: 2, x: 20, y: 7, note: 'In the rear.' },
      { turn: 4, x: 18, y: 7, note: 'To the river. His division commander, Stevenson, is killed under a tree.' },
      { turn: 7, x: 16, y: 6, note: 'In the second line.' },
      { turn: 8, x: 14, y: 6, note: 'Through the woods.' },
      { turn: 10, x: 15, y: 6, note: 'In the woods.' },
    ] },
    u_roemer: { uncertain: true, track: [
      { turn: 2, x: 20, y: 5, note: 'Follows.' },
      { turn: 5, x: 18, y: 5, note: 'By the river.' },
      { turn: 9, x: 16, y: 6, note: 'Shoots into the side of the Mule Shoe.' },
    ] },

    // ---- Union: Hancock ----
    u_miles: { track: [
      { turn: 4, x: 5, y: 1, note: 'Comes back from beyond the Po River, where Barlow had to fight his way out of burning woods.' },
      { turn: 6, x: 8, y: 1, note: 'In the rain, by the Brown house.' },
      { turn: 7, x: 10, y: 2, note: 'Out of the fog with fifteen thousand men.' },
      { turn: 8, x: 11, y: 4, note: 'Over the tip of the Mule Shoe. Two generals, three thousand men and twenty cannon are captured in half an hour.' },
      { turn: 9, x: 11, y: 3, note: 'Thrown back to the outside of the trench.' },
      { turn: 14, x: 10, y: 2, note: 'Still there.' },
    ] },
    u_brooke: { track: [
      { turn: 4, x: 6, y: 1, note: 'With Barlow.' },
      { turn: 6, x: 9, y: 1, note: 'In the dark, in close columns.' },
      { turn: 7, x: 11, y: 2, note: 'Nobody shoots. They go through the sharpened stakes by pulling them out.' },
      { turn: 8, x: 12, y: 3, note: 'Over the trench.' },
      { turn: 9, x: 12, y: 3, note: 'Thrown back.' },
      { turn: 14, x: 11, y: 2, note: 'Still there.' },
    ] },
    u_ward: { track: [
      { turn: 4, x: 7, y: 0, note: 'With Birney.' },
      { turn: 6, x: 7, y: 1, note: "On Barlow's right." },
      { turn: 7, x: 8, y: 2, note: 'Through a swamp.' },
      { turn: 8, x: 9, y: 3, note: "Over the trench. His men and Barlow's are now one big crowd." },
      { turn: 9, x: 9, y: 2, note: 'Thrown back.' },
    ] },
    u_crocker: { track: [
      { turn: 4, x: 3, y: 0, note: 'With Birney.' },
      { turn: 6, x: 5, y: 1, note: 'In the rain.' },
      { turn: 7, x: 6, y: 3, note: 'Beside Ward.' },
      { turn: 8, x: 7, y: 4, note: 'Into the trench of the Stonewall Brigade.' },
      { turn: 9, x: 7, y: 4, note: 'Outside again.' },
      { turn: 12, x: 6, y: 3, note: 'Relieved.' },
    ] },
    u_webb: { track: [
      { turn: 4, x: 3, y: 1, note: 'With Gibbon.' },
      { turn: 6, x: 8, y: 0, note: 'In the second line.' },
      { turn: 8, x: 10, y: 2, note: 'Forward.' },
      { turn: 11, x: 11, y: 1, note: 'In reserve.' },
    ] },
    u_carroll: { track: [
      { turn: 4, x: 2, y: 1, note: 'With Gibbon.' },
      { turn: 6, x: 7, y: 0, note: 'In the second line.' },
      { turn: 8, x: 12, y: 2, note: 'Into the woods on the left. Carroll is wounded, for the third time this month.' },
      { turn: 11, x: 12, y: 1, note: 'In reserve.' },
    ] },
    u_tidball: { track: [
      { turn: 4, x: 1, y: 1, note: 'On the road.' },
      { turn: 6, x: 6, y: 2, note: 'By the Landrum house.' },
      { turn: 9, x: 8, y: 2, note: 'Two guns go right up to the trench, and lose almost every man and horse.' },
      { turn: 10, x: 7, y: 1, note: 'Behind the infantry.' },
    ] },

    // ---- Confederate: Anderson ----
    c_henagan: { track: [
      { turn: 1, x: 4, y: 8, note: 'Ran the last mile. "Run for our rail piles", said the cavalry.' },
    ] },
    c_humphreys: { track: [
      { turn: 1, x: 5, y: 8, note: 'In line a minute before Warren arrives.' },
      { turn: 7, x: 6, y: 8, note: 'Closes up.' },
    ] },
    c_gregg: { track: [
      { turn: 1, x: 3, y: 8, note: 'In the trench.' },
      { turn: 4, x: 3, y: 8, note: 'Union men get in for a moment. The Texans fight with their rifle butts.' },
    ] },
    c_bratton: { track: [
      { turn: 1, x: 2, y: 8, note: 'The end of the line.' },
    ] },
    c_haskell: { uncertain: true, track: [
      { turn: 1, x: 4, y: 9, note: 'Guns that can fire along the whole front.' },
    ] },

    // ---- Confederate: Ewell ----
    c_doles: { track: [
      { turn: 2, x: 8, y: 6, note: 'Takes his place in the Mule Shoe in the evening.' },
      { turn: 5, x: 9, y: 6, note: 'Overrun by Upton.' },
      { turn: 6, x: 8, y: 6, note: 'Back in the trench.' },
      { turn: 9, x: 8, y: 5, note: 'Fights his way along it.' },
      { turn: 14, x: 9, y: 7, note: 'Back to the new line.' },
    ] },
    c_daniel: { track: [
      { turn: 2, x: 8, y: 7, note: 'In the trench.' },
      { turn: 5, x: 8, y: 7, note: 'Closes the gap behind Upton.' },
      { turn: 8, x: 9, y: 5, note: 'Into the crowd in the Mule Shoe. Daniel is mortally wounded.' },
      { turn: 9, x: 9, y: 5, note: 'At the trench.' },
      { turn: 14, x: 10, y: 7, note: 'To the new line.' },
    ] },
    c_ramseur: { track: [
      { turn: 2, x: 7, y: 8, note: 'In the second line.' },
      { turn: 8, x: 9, y: 7, note: 'Charges along the trench.' },
      { turn: 9, x: 9, y: 4, note: 'Takes back a part of it. His North Carolinians hold it for twenty hours.' },
      { turn: 14, x: 8, y: 6, note: 'To the new line.' },
    ] },
    c_walker: { track: [
      { turn: 2, x: 8, y: 4, note: 'The Stonewall Brigade.' },
      { turn: 7, x: 8, y: 4, note: 'Almost everybody is captured. After today there is no Stonewall Brigade any more.' },
      { turn: 8, x: 9, y: 6, note: 'The few who got away.' },
      { turn: 14, x: 10, y: 8, note: 'Behind the new line.' },
    ] },
    c_witcher: { track: [
      { turn: 2, x: 10, y: 3, note: 'At the tip.' },
      { turn: 7, x: 10, y: 3, note: 'The powder is wet. They are overrun before the second shot.' },
      { turn: 8, x: 10, y: 6, note: 'The few who got away.' },
      { turn: 14, x: 10, y: 9, note: 'Behind the new line.' },
    ] },
    c_steuart: { track: [
      { turn: 2, x: 12, y: 4, note: 'On the right of the tip.' },
      { turn: 7, x: 12, y: 4, note: 'Surprised from behind. General Steuart and General Johnson are captured, Johnson still swinging his walking stick.' },
      { turn: 8, x: 11, y: 6, note: 'The few who got away.' },
      { turn: 14, x: 12, y: 8, note: 'Behind the new line.' },
    ] },
    c_page: { uncertain: true, track: [
      { turn: 1, x: 10, y: 5, note: 'Twenty guns at the tip of the Mule Shoe.' },
      { turn: 6, x: 10, y: 8, note: 'Sent away for the night, because Lee thinks that Grant is leaving.' },
      { turn: 7, x: 11, y: 6, note: 'Ordered back. They arrive just in time to be captured.' },
      { turn: 8, x: 11, y: 8, note: 'A few get away.' },
    ] },
    c_rjohnston: { track: [
      { turn: 2, x: 10, y: 7, note: 'In reserve.' },
      { turn: 5, x: 9, y: 7, note: 'Helps to throw Upton out.' },
      { turn: 7, x: 10, y: 5, note: 'Runs at the whole crowd. It stops them for a few minutes.' },
      { turn: 8, x: 11, y: 5, note: 'Johnston is wounded.' },
      { turn: 14, x: 10, y: 6, note: 'To the new line.' },
    ] },
    c_evans: { track: [
      { turn: 2, x: 11, y: 8, note: 'In reserve.' },
      { turn: 7, x: 11, y: 7, note: 'Finds Union men everywhere in the fog.' },
      { turn: 8, x: 10, y: 5, note: 'Clears the right side of the Mule Shoe.' },
      { turn: 9, x: 12, y: 5, note: 'In the trench again.' },
      { turn: 14, x: 12, y: 7, note: 'To the new line.' },
    ] },
    c_hoffman: { track: [
      { turn: 2, x: 9, y: 8, note: 'In reserve.' },
      { turn: 8, x: 10, y: 7, note: '"Lee to the rear!" Then they charge.' },
      { turn: 9, x: 12, y: 6, note: 'In the trench again.' },
      { turn: 14, x: 12, y: 9, note: 'To the new line.' },
    ] },

    // ---- Confederate: Early ----
    c_lane: { track: [
      { turn: 2, x: 13, y: 7, note: 'Between the Mule Shoe and the court house.' },
      { turn: 7, x: 13, y: 7, note: "Hit by Hancock's men from behind and by Burnside's from the front." },
      { turn: 8, x: 13, y: 8, note: 'Back a little.' },
      { turn: 9, x: 13, y: 7, note: 'In the trench again.' },
      { turn: 12, x: 14, y: 7, note: "Out of the trench, and into Burnside's flank." },
      { turn: 14, x: 14, y: 7, note: 'In the trench.' },
    ] },
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 11, y: 10, note: "Between the trenches and the court house." },
    ] },
    c_scales: { track: [
      { turn: 2, x: 14, y: 9, note: 'In the trench.' },
      { turn: 9, x: 14, y: 8, note: 'Helps Lane.' },
    ] },
    c_flee: { track: [
      { turn: 1, x: 16, y: 9, note: 'On the Fredericksburg Road. Only cavalry is left here.' },
      { turn: 3, x: 15, y: 10, note: 'Behind the infantry.' },
    ] },
    c_mcgowan: { track: [
      { turn: 5, x: 14, y: 13, note: 'From the right of the army.' },
      { turn: 8, x: 13, y: 9, note: 'Sent to the Mule Shoe at a run.' },
      { turn: 10, x: 10, y: 9, note: 'Through the mud, over the dead.' },
      { turn: 11, x: 9, y: 3, note: 'At the angle itself, for fourteen hours. McGowan is wounded at once.' },
      { turn: 14, x: 9, y: 6, note: 'To the new line.' },
    ] },
    c_harris: { track: [
      { turn: 5, x: 13, y: 13, note: 'From the far left of the army.' },
      { turn: 7, x: 11, y: 10, note: 'Sent back to the Mule Shoe.' },
      { turn: 9, x: 9, y: 9, note: 'Lee wants to lead this brigade too. They will not go before he promises to stay behind.' },
      { turn: 10, x: 8, y: 6, note: 'At the angle.' },
      { turn: 14, x: 8, y: 7, note: 'To the new line.' },
    ] },
  },
};
