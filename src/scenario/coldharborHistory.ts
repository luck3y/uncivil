// Where each unit really went at Cold Harbor, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Cold Harbor" and its orders of battle, with a
// few well-known details from general histories. Two attacks on June 1 and June 3,
// and the day between, are squeezed into 15 turns. The assault of June 3, which
// takes five turns here, was over in less than an hour. Places of single brigades
// are only roughly right, and the less certain ones are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const COLD_HARBOR_HISTORY: ScenarioHistory = {
  times: [
    'June 1, 8 AM', 'June 1, noon', 'June 1, 3 PM', 'June 1, 6:30 PM', 'June 1, 8 PM', 'June 2, morning', 'June 2, 5 PM',
    'June 3, 4:30 AM', 'June 3, 4:40 AM', 'June 3, 4:50 AM', 'June 3, 5:15 AM', 'June 3, 7 AM', 'June 3, 12:30 PM', 'June 3, 5 PM', 'June 3, night',
  ],
  units: {
    c_sharpshooters: { uncertain: true, track: [
      { turn: 1, x: 7, y: 5, note: 'In the trees behind Kershaw\'s line.' },
    ] },
    u_sharpshooters: { uncertain: true, track: [
      { turn: 6, x: 20, y: 12, note: 'With Hancock\'s corps.' },
      { turn: 8, x: 17, y: 10, note: 'In rifle pits, in front of the works.' },
    ] },
    c_engineers: { uncertain: true, track: [
      { turn: 3, x: 3, y: 7, note: 'Comes up from the bridges.' },
      { turn: 6, x: 8, y: 8, note: 'Lays out the line at the ravine, with a bend in it, so that anybody who comes up will be under fire from three sides.' },
    ] },
    u_coehorns: { uncertain: true, track: [
      { turn: 6, x: 19, y: 12, note: 'With Hancock\'s corps.' },
      { turn: 9, x: 14, y: 9, note: 'Dug in close behind the front line, lobbing shells into the Confederate trenches.' },
    ] },
    // ---- Union: cavalry ----
    u_merritt: { track: [
      { turn: 1, x: 16, y: 7, note: "Behind fence rails, with seven-shot Spencer carbines. Keitt's attack lasts a few minutes." },
      { turn: 2, x: 17, y: 9, note: 'Relieved by the infantry.' },
      { turn: 3, x: 20, y: 11, note: 'Off to the left.' },
    ] },
    u_custer: { track: [
      { turn: 1, x: 16, y: 8, note: 'Next to Merritt. Custer has the band play in the front line.' },
      { turn: 2, x: 18, y: 9, note: 'Relieved by the infantry.' },
      { turn: 3, x: 20, y: 12, note: 'Off to the left.' },
    ] },

    // ---- Union: Wright ----
    u_upton: { track: [
      { turn: 2, x: 17, y: 7, note: 'Marched fifteen miles in the night. The dust was so thick that nobody saw the man in front.' },
      { turn: 3, x: 16, y: 7, note: 'In line.' },
      { turn: 4, x: 13, y: 7, note: 'With a regiment of heavy artillery that has never been in battle. It is shot to pieces in minutes.' },
      { turn: 5, x: 14, y: 7, note: 'Back a little, and digging.' },
      { turn: 8, x: 14, y: 7, note: 'Upton looks at the trench, and does not attack.' },
    ] },
    u_truex: { track: [
      { turn: 2, x: 18, y: 5, note: "On Upton's right." },
      { turn: 3, x: 15, y: 5, note: 'In line.' },
      { turn: 4, x: 14, y: 4, note: 'Down into a swampy ravine where nobody is watching.' },
      { turn: 5, x: 12, y: 4, note: 'Into the gap between Wofford and Clingman. Hundreds of Georgians are captured.' },
      { turn: 6, x: 13, y: 4, note: 'Surrounded on three sides, and back out.' },
      { turn: 8, x: 14, y: 4, note: 'Stays in the trench.' },
    ] },
    u_bfsmith: { uncertain: true, track: [
      { turn: 2, x: 19, y: 6, note: 'Comes up.' },
      { turn: 3, x: 17, y: 6, note: 'In line.' },
      { turn: 4, x: 15, y: 5, note: 'Follows Truex.' },
      { turn: 5, x: 14, y: 6, note: 'In the ravine.' },
      { turn: 8, x: 14, y: 5, note: 'Creeps forward a little.' },
    ] },
    u_penrose: { uncertain: true, track: [
      { turn: 2, x: 18, y: 8, note: 'Comes up.' },
      { turn: 3, x: 16, y: 8, note: 'In line.' },
      { turn: 4, x: 14, y: 9, note: 'South of the road. The fire is too heavy.' },
      { turn: 5, x: 15, y: 9, note: 'Digs in.' },
      { turn: 8, x: 13, y: 9, note: 'A few yards forward.' },
    ] },
    u_lagrant: { track: [
      { turn: 2, x: 19, y: 9, note: 'Comes up.' },
      { turn: 3, x: 17, y: 9, note: 'On the left of the corps.' },
      { turn: 5, x: 15, y: 10, note: 'Watches the open flank.' },
      { turn: 6, x: 15, y: 10, note: 'Makes room for Hancock.' },
    ] },
    u_tompkins: { uncertain: true, track: [
      { turn: 2, x: 20, y: 7, note: 'Behind the crossroads.' },
      { turn: 4, x: 16, y: 7, note: 'Shells the trench.' },
    ] },

    // ---- Union: Smith ----
    u_burnham: { track: [
      { turn: 3, x: 20, y: 4, note: 'Sent to the wrong place first, twenty-five miles in the heat.' },
      { turn: 4, x: 17, y: 4, note: 'Straight into the attack.' },
      { turn: 5, x: 15, y: 4, note: 'Digs in.' },
      { turn: 8, x: 13, y: 4, note: 'Into a ravine, and out of it in front of the guns.' },
      { turn: 9, x: 12, y: 2, note: 'Falls back, and lies down.' },
    ] },
    u_henry: { uncertain: true, track: [
      { turn: 3, x: 19, y: 5, note: 'Comes up.' },
      { turn: 4, x: 16, y: 5, note: 'In line.' },
      { turn: 5, x: 14, y: 3, note: 'Takes a few rifle pits in the wood.' },
      { turn: 8, x: 14, y: 3, note: 'Out of the woods.' },
      { turn: 9, x: 14, y: 3, note: 'Back.' },
    ] },
    u_stannard: { track: [
      { turn: 3, x: 20, y: 3, note: 'Comes up.' },
      { turn: 5, x: 16, y: 3, note: 'In the second line.' },
      { turn: 8, x: 13, y: 2, note: 'Leads the column. Every officer of the staff is hit.' },
      { turn: 10, x: 10, y: 2, note: 'Three times at the trench.' },
      { turn: 11, x: 14, y: 2, note: 'What is left of it.' },
    ] },
    u_stedman: { track: [
      { turn: 3, x: 20, y: 2, note: 'Comes up.' },
      { turn: 5, x: 16, y: 2, note: 'In reserve.' },
      { turn: 8, x: 13, y: 1, note: 'The men bend down as they go, as if they were walking into a storm.' },
      { turn: 10, x: 10, y: 1, note: 'Shot down in rows.' },
      { turn: 11, x: 14, y: 1, note: 'Back.' },
    ] },
    u_drake: { track: [
      { turn: 3, x: 20, y: 6, note: 'Comes up.' },
      { turn: 4, x: 18, y: 5, note: 'In line.' },
      { turn: 5, x: 15, y: 5, note: "Colonel Drake climbs up on the enemy's rifle pits, and is mortally wounded." },
    ] },
    u_elder: { uncertain: true, track: [
      { turn: 3, x: 20, y: 1, note: 'On the road.' },
      { turn: 5, x: 17, y: 3, note: 'Behind the corps.' },
      { turn: 8, x: 16, y: 3, note: 'Can hardly see what to shoot at.' },
    ] },

    // ---- Union: Hancock ----
    u_miles: { track: [
      { turn: 6, x: 21, y: 12, note: 'Marched all night on the wrong road.' },
      { turn: 7, x: 18, y: 12, note: 'Falls asleep in line.' },
      { turn: 8, x: 15, y: 12, note: "On the left of Barlow's division." },
      { turn: 9, x: 14, y: 12, note: 'Over the top of the hill in the fog.' },
      { turn: 10, x: 12, y: 12, note: "Into the trench of Breckinridge's men. Three hundred prisoners and four guns." },
      { turn: 11, x: 14, y: 12, note: 'Thrown out again. They dig with their hands, fifty yards away.' },
      { turn: 14, x: 13, y: 11, note: 'Still there.' },
    ] },
    u_brooke: { track: [
      { turn: 6, x: 20, y: 13, note: 'Marched all night.' },
      { turn: 7, x: 17, y: 13, note: 'In line.' },
      { turn: 8, x: 15, y: 13, note: 'With the 7th New York Heavy Artillery in front.' },
      { turn: 9, x: 14, y: 13, note: 'Comes up beside Miles.' },
      { turn: 10, x: 12, y: 13, note: 'Over the trench with Miles. Brooke is badly wounded, and the two colonels after him are killed.' },
      { turn: 11, x: 14, y: 13, note: 'Back.' },
    ] },
    u_byrnes: { track: [
      { turn: 6, x: 20, y: 14, note: 'The Irish Brigade.' },
      { turn: 7, x: 18, y: 13, note: 'In the second line.' },
      { turn: 10, x: 15, y: 13, note: 'Moves up too late. Byrnes is mortally wounded.' },
      { turn: 11, x: 15, y: 13, note: 'Back.' },
    ] },
    u_mckeen: { track: [
      { turn: 6, x: 21, y: 11, note: 'Marched all night.' },
      { turn: 7, x: 18, y: 11, note: 'In line.' },
      { turn: 8, x: 15, y: 11, note: 'Runs into a swamp that nobody has told them about.' },
      { turn: 9, x: 14, y: 11, note: 'In a ditch full of water.' },
      { turn: 10, x: 12, y: 10, note: 'McKeen is killed. Haskell, who wrote the famous letter about Gettysburg, takes over, and is killed too.' },
      { turn: 11, x: 13, y: 10, note: 'Pinned down.' },
    ] },
    u_tyler: { track: [
      { turn: 6, x: 20, y: 10, note: 'Marched all night.' },
      { turn: 7, x: 17, y: 10, note: 'In line.' },
      { turn: 8, x: 14, y: 10, note: 'The swamp splits the brigade in two.' },
      { turn: 10, x: 11, y: 10, note: 'Colonel Porter falls with six bullets in him, close to the trench. Tyler is wounded.' },
      { turn: 11, x: 14, y: 10, note: 'Back.' },
    ] },
    u_smyth: { track: [
      { turn: 6, x: 20, y: 9, note: 'Marched all night.' },
      { turn: 7, x: 17, y: 9, note: 'In the second line.' },
      { turn: 10, x: 14, y: 9, note: 'Close to the trench, and digging in.' },
    ] },
    u_tidball: { uncertain: true, track: [
      { turn: 6, x: 19, y: 14, note: 'On the road.' },
      { turn: 7, x: 19, y: 12, note: 'Behind Barlow.' },
      { turn: 8, x: 16, y: 12, note: 'Fires over the infantry.' },
    ] },

    // ---- Confederate: Anderson ----
    c_keitt: { track: [
      { turn: 1, x: 15, y: 7, note: 'Keitt, in command for two days, leads on horseback. He is mortally wounded, and the brigade breaks.' },
      { turn: 2, x: 11, y: 6, note: 'Back to the line. Henagan takes over.' },
      { turn: 4, x: 8, y: 5, note: 'In reserve.' },
      { turn: 8, x: 9, y: 7, note: 'In the line.' },
    ] },
    c_wofford: { track: [
      { turn: 1, x: 9, y: 6, note: 'In the trench. Next to him there is a gap that he thinks somebody else is watching.' },
      { turn: 5, x: 9, y: 6, note: "Truex comes in from the side. Wofford's men run." },
      { turn: 6, x: 9, y: 6, note: 'Back in the trench.' },
    ] },
    c_bryan: { track: [
      { turn: 1, x: 9, y: 5, note: 'In the trench.' },
      { turn: 5, x: 9, y: 5, note: 'Driven back with Wofford.' },
      { turn: 6, x: 9, y: 5, note: 'In the trench again.' },
    ] },
    c_humphreys: { track: [
      { turn: 1, x: 9, y: 4, note: 'In the trench.' },
    ] },
    c_gtanderson: { track: [
      { turn: 1, x: 9, y: 3, note: 'On the left.' },
      { turn: 8, x: 9, y: 3, note: '"We could not have missed them", one of them said later.' },
    ] },
    c_law: { track: [
      { turn: 1, x: 8, y: 2, note: 'In the trench.' },
      { turn: 6, x: 8, y: 3, note: 'Lays out a new line during the night, with the right angle for crossfire. "It was not war, it was murder", he wrote about the next morning.' },
      { turn: 8, x: 9, y: 2, note: "In front of Smith's columns. Law is wounded." },
    ] },
    c_hunton: { track: [
      { turn: 1, x: 7, y: 7, note: 'In reserve.' },
      { turn: 5, x: 8, y: 7, note: 'Closes the gap behind Truex.' },
      { turn: 6, x: 10, y: 7, note: 'Stays in the line.' },
    ] },
    c_cabell: { track: [
      { turn: 1, x: 8, y: 4, note: "Behind Kershaw's men." },
      { turn: 8, x: 8, y: 4, note: 'Double loads of canister into the ravines.' },
    ] },

    // ---- Confederate: Hoke ----
    c_clingman: { track: [
      { turn: 1, x: 10, y: 8, note: 'Came up from Petersburg.' },
      { turn: 4, x: 10, y: 8, note: "Shoots Upton's men down at twenty yards. Then there are blue coats behind him." },
      { turn: 5, x: 9, y: 8, note: 'Turns two regiments around.' },
      { turn: 6, x: 10, y: 8, note: 'Back in the trench.' },
    ] },
    c_colquitt: { track: [
      { turn: 1, x: 10, y: 9, note: 'In the trench.' },
      { turn: 5, x: 9, y: 7, note: 'Helps Clingman.' },
      { turn: 6, x: 10, y: 9, note: 'Back again.' },
    ] },
    c_hagood: { track: [
      { turn: 1, x: 10, y: 10, note: 'Waits for orders to attack that never come.' },
      { turn: 8, x: 10, y: 10, note: 'Does not notice that there has been a great attack.' },
    ] },
    c_martin: { track: [
      { turn: 1, x: 10, y: 11, note: 'On the right. Fifty men hurt on June 3.' },
    ] },
    c_read: { uncertain: true, track: [
      { turn: 1, x: 9, y: 9, note: 'Guns on the low ridge.' },
    ] },
    c_flee: { track: [
      { turn: 1, x: 13, y: 12, note: 'Fights on foot.' },
      { turn: 2, x: 12, y: 13, note: 'Watches the right.' },
      { turn: 6, x: 10, y: 14, note: 'Hands over to the infantry, and covers the river.' },
    ] },

    // ---- Confederate: Breckinridge ----
    c_echols: { track: [
      { turn: 6, x: 6, y: 13, note: 'Marched from the left flank, after a night of wrong roads.' },
      { turn: 7, x: 8, y: 12, note: 'Takes Turkey Hill, and digs in at its foot.' },
      { turn: 8, x: 11, y: 12, note: 'Half of them sleep behind the line, because the trench is full of water.' },
      { turn: 10, x: 9, y: 12, note: 'Overrun by Barlow.' },
      { turn: 11, x: 11, y: 12, note: 'Back in the trench.' },
    ] },
    c_wharton: { track: [
      { turn: 6, x: 7, y: 13, note: 'Comes up.' },
      { turn: 7, x: 10, y: 13, note: 'Next to Echols.' },
      { turn: 8, x: 11, y: 13, note: 'In the trench.' },
    ] },
    c_finegan: { track: [
      { turn: 6, x: 8, y: 13, note: 'Comes up behind Breckinridge.' },
      { turn: 8, x: 9, y: 13, note: 'Asleep in the second line. Nobody wakes them up but the noise.' },
      { turn: 10, x: 11, y: 12, note: 'Two Florida brigades run at the gap without waiting for orders, and close it.' },
      { turn: 11, x: 11, y: 11, note: 'In the front trench.' },
    ] },
    c_lane: { track: [
      { turn: 6, x: 9, y: 13, note: 'Comes up.' },
      { turn: 7, x: 12, y: 14, note: 'On the far right. Lane is wounded.' },
    ] },
    c_king: { track: [
      { turn: 6, x: 8, y: 12, note: 'Follows the infantry.' },
      { turn: 7, x: 10, y: 12, note: 'Behind the trench.' },
      { turn: 8, x: 10, y: 12, note: 'Four of his guns are taken.' },
      { turn: 10, x: 9, y: 13, note: 'The other guns fire into the lost trench.' },
      { turn: 11, x: 10, y: 12, note: 'Back.' },
    ] },
  },
};
