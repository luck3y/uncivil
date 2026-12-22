// Where each unit really went at Pea Ridge, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Pea Ridge", its two orders of battle and the articles on
// the commanders. The brigades are well documented. Single regiments, batteries and the Missouri State
// Guard are often only roughly placed, and those are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const PEA_RIDGE_HISTORY: ScenarioHistory = {
  times: [
    'March 7, 10 AM', 'March 7, 11:30 AM', 'March 7, 1 PM', 'March 7, 2 PM', 'March 7, 3 PM', 'March 7, 4:30 PM', 'March 7, 6:30 PM',
    'March 8, 7 AM', 'March 8, 8 AM', 'March 8, 9:30 AM', 'March 8, 10:30 AM', 'March 8, noon',
  ],
  units: {
    // ---- Union: Carr ----
    u_weston: { track: [
      { turn: 1, x: 16, y: 4, note: 'Half of a regiment, alone at the tavern. One company meets the head of an army.' },
      { turn: 2, x: 14, y: 5, note: 'At the foot of Big Mountain, on the left.' },
      { turn: 6, x: 13, y: 7, note: 'Forced back.' },
      { turn: 12, x: 14, y: 7, note: 'In reserve.' },
    ] },
    u_dodge: { track: [
      { turn: 1, x: 16, y: 6, note: 'Up the Telegraph Road.' },
      { turn: 2, x: 18, y: 6, note: "At Clemon's farm, on the right." },
      { turn: 6, x: 17, y: 8, note: 'Outflanked and out of cartridges. Dodge has lost three horses, and is hurt himself.' },
      { turn: 7, x: 15, y: 9, note: "In Ruddick's field, a quarter of a mile south of the tavern." },
      { turn: 12, x: 17, y: 7, note: 'Held back on the right.' },
    ] },
    u_vandever: { track: [
      { turn: 1, x: 13, y: 9, note: 'His men have marched forty miles in sixteen hours to be here.' },
      { turn: 3, x: 15, y: 5, note: 'Counterattacks as soon as he arrives.' },
      { turn: 6, x: 15, y: 7, note: 'Pushed back past the tavern. The 9th Iowa loses more men than any other regiment.' },
      { turn: 7, x: 14, y: 8, note: 'Stops the attack in the dark.' },
      { turn: 12, x: 16, y: 6, note: 'Back at the tavern.' },
    ] },
    u_jones: { uncertain: true, track: [
      { turn: 1, x: 15, y: 6, note: 'Four guns, against twenty-one.' },
      { turn: 6, x: 14, y: 8, note: 'Back.' },
    ] },
    u_mcconnell: { uncertain: true, track: [
      { turn: 1, x: 17, y: 6, note: "Carr's old regiment." },
      { turn: 6, x: 16, y: 9, note: 'Back.' },
    ] },
    // ---- Union: Osterhaus ----
    u_bussey: { track: [
      { turn: 1, x: 4, y: 7, note: 'North from Leetown.' },
      { turn: 2, x: 4, y: 6, note: 'Attacks a whole division, and is ridden over. Three guns are lost.' },
      { turn: 3, x: 5, y: 10, note: 'What is left.' },
      { turn: 9, x: 11, y: 8, note: 'With Sigel.' },
    ] },
    u_greusel: { track: [
      { turn: 1, x: 4, y: 9, note: "North from Leetown." },
      { turn: 2, x: 5, y: 8, note: "On the south side of Oberson's field. His skirmishers shoot McCulloch, and his line shoots McIntosh." },
      { turn: 6, x: 6, y: 7, note: 'Forward.' },
      { turn: 8, x: 11, y: 8, note: 'Around to the Telegraph Road.' },
      { turn: 10, x: 13, y: 7, note: 'Wheeling to the right, toward the mountain.' },
      { turn: 12, x: 15, y: 6, note: 'At the tavern.' },
    ] },
    u_coler: { track: [
      { turn: 1, x: 6, y: 11, note: 'Left at the creek, in case of an attack from the south.' },
      { turn: 5, x: 7, y: 9, note: 'Comes up with Sigel.' },
      { turn: 8, x: 11, y: 9, note: 'Around to the Telegraph Road.' },
      { turn: 10, x: 13, y: 6, note: 'In the great line of battle.' },
      { turn: 12, x: 14, y: 6, note: 'At the tavern.' },
    ] },
    u_welfley: { track: [
      { turn: 1, x: 4, y: 10, note: 'With Osterhaus.' },
      { turn: 2, x: 4, y: 8, note: 'Throws shells over the trees, without seeing what is there.' },
      { turn: 8, x: 10, y: 9, note: 'Moving.' },
      { turn: 9, x: 12, y: 7, note: 'On the knoll, where Sigel puts twenty-one guns.' },
    ] },
    // ---- Union: Davis ----
    u_white: { track: [
      { turn: 1, x: 9, y: 11, note: 'On the way to the tavern, and turned around.' },
      { turn: 3, x: 7, y: 8, note: 'In the thick woods, against Hébert. The 37th Illinois loses 144 men.' },
      { turn: 7, x: 11, y: 9, note: "To Ruddick's field in the night." },
      { turn: 10, x: 14, y: 7, note: 'Forward.' },
      { turn: 12, x: 15, y: 5, note: 'At the tavern.' },
    ] },
    u_pattison: { track: [
      { turn: 1, x: 10, y: 10, note: 'Behind White.' },
      { turn: 4, x: 8, y: 7, note: "Up a forest path, and around Hébert's open flank." },
      { turn: 7, x: 13, y: 9, note: "To Ruddick's field in the night." },
      { turn: 10, x: 15, y: 7, note: 'Forward.' },
      { turn: 12, x: 16, y: 5, note: 'At the tavern.' },
    ] },
    u_davidson: { track: [
      { turn: 1, x: 8, y: 11, note: 'With Davis.' },
      { turn: 3, x: 7, y: 9, note: 'Two guns are lost in the woods, and taken back.' },
      { turn: 8, x: 13, y: 8, note: 'Opens the second day, and is driven off by three batteries.' },
    ] },
    // ---- Union: Asboth ----
    u_schaefer: { track: [
      { turn: 1, x: 5, y: 12, note: 'At the creek.' },
      { turn: 5, x: 11, y: 10, note: 'Marched to and fro.' },
      { turn: 7, x: 14, y: 9, note: 'Up to help Carr as it gets dark. Asboth is hit in the arm.' },
      { turn: 9, x: 12, y: 6, note: 'On the far left.' },
      { turn: 11, x: 13, y: 5, note: 'Clears the end of Big Mountain.' },
    ] },
    u_elbert: { uncertain: true, track: [
      { turn: 1, x: 6, y: 12, note: 'The Flying Battery.' },
      { turn: 7, x: 13, y: 9, note: 'With Asboth.' },
      { turn: 9, x: 11, y: 7, note: 'On the knoll.' },
    ] },
    u_nemett: { uncertain: true, track: [
      { turn: 1, x: 3, y: 12, note: 'Watching the creek.' },
      { turn: 7, x: 12, y: 10, note: 'With Asboth.' },
      { turn: 9, x: 11, y: 6, note: 'On the far left.' },
    ] },

    // ---- Confederate: Price ----
    c_little: { track: [
      { turn: 1, x: 16, y: 2, note: 'Up from Cross Timber Hollow.' },
      { turn: 4, x: 16, y: 4, note: 'Goes forward without waiting for the order.' },
      { turn: 6, x: 16, y: 6, note: 'Past the tavern.' },
      { turn: 7, x: 15, y: 6, note: 'In the dark.' },
      { turn: 10, x: 15, y: 5, note: 'Little is running the whole division by now, and covers the retreat.' },
      { turn: 12, x: 18, y: 5, note: 'Down the Huntsville Road.' },
    ] },
    c_slack: { track: [
      { turn: 1, x: 15, y: 2, note: 'General Slack is mortally wounded early on.' },
      { turn: 4, x: 15, y: 4, note: 'Beside Little.' },
      { turn: 7, x: 14, y: 5, note: 'At the foot of the mountain.' },
      { turn: 10, x: 14, y: 3, note: 'Driven out by splinters of rock from the mountain.' },
      { turn: 12, x: 16, y: 1, note: 'Up the Telegraph Road.' },
    ] },
    c_greene: { uncertain: true, track: [
      { turn: 1, x: 14, y: 0, note: 'At the end of the column.' },
      { turn: 5, x: 17, y: 3, note: 'Coming up.' },
      { turn: 7, x: 17, y: 5, note: 'Near the tavern.' },
      { turn: 11, x: 20, y: 5, note: 'Down the Huntsville Road.' },
    ] },
    c_clark: { track: [
      { turn: 1, x: 18, y: 2, note: 'To the left, up Williams Hollow.' },
      { turn: 4, x: 19, y: 4, note: 'On to the plateau.' },
      { turn: 6, x: 18, y: 6, note: "At Clemon's farm." },
      { turn: 11, x: 20, y: 5, note: 'Down the Huntsville Road.' },
    ] },
    c_saunders: { uncertain: true, track: [
      { turn: 1, x: 19, y: 1, note: 'Up Williams Hollow.' },
      { turn: 4, x: 20, y: 4, note: 'On to the plateau.' },
      { turn: 6, x: 19, y: 6, note: "Around the right of Dodge's line." },
      { turn: 11, x: 21, y: 5, note: 'Down the Huntsville Road.' },
    ] },
    c_rains: { uncertain: true, track: [
      { turn: 1, x: 14, y: 1, note: 'On the right.' },
      { turn: 5, x: 15, y: 3, note: 'Toward the tavern.' },
      { turn: 7, x: 14, y: 4, note: 'On the slope of the mountain.' },
      { turn: 11, x: 18, y: 5, note: 'Down the Huntsville Road.' },
    ] },
    c_wade: { track: [
      { turn: 1, x: 16, y: 1, note: 'Twenty-one guns are brought up against four.' },
      { turn: 6, x: 16, y: 4, note: 'Up to the tavern.' },
      { turn: 10, x: 17, y: 5, note: 'Out of ammunition. The wagons are six hours away.' },
      { turn: 12, x: 19, y: 5, note: 'Down the Huntsville Road.' },
    ] },
    c_guibor: { track: [
      { turn: 1, x: 15, y: 1, note: 'With the State Guard.' },
      { turn: 6, x: 15, y: 4, note: 'Beside the tavern.' },
      { turn: 11, x: 17, y: 3, note: 'Gets away to the north.' },
    ] },
    c_gates: { uncertain: true, track: [
      { turn: 1, x: 19, y: 3, note: 'On the far left.' },
      { turn: 6, x: 19, y: 7, note: 'Around the Union right.' },
      { turn: 11, x: 20, y: 6, note: 'Covers the retreat.' },
    ] },
    // ---- Confederate: McCulloch ----
    c_hebert: { track: [
      { turn: 1, x: 4, y: 5, note: 'Eastward on the Ford Road.' },
      { turn: 3, x: 6, y: 6, note: 'Into the woods east of the Leetown road.' },
      { turn: 4, x: 7, y: 7, note: 'Nearly through. He is in command of the division, and does not know it.' },
      { turn: 6, x: 6, y: 5, note: 'Driven out. Hébert gets lost in the smoke, and is captured.' },
      { turn: 8, x: 3, y: 2, note: 'Away to the north.' },
    ] },
    c_mcnair: { track: [
      { turn: 1, x: 3, y: 5, note: 'Eastward on the Ford Road.' },
      { turn: 3, x: 4, y: 6, note: 'McCulloch rides ahead of these regiments, and is killed.' },
      { turn: 5, x: 3, y: 5, note: 'Waits for orders that never come.' },
      { turn: 7, x: 1, y: 2, note: 'Around the mountain in the night, to join Van Dorn.' },
    ] },
    c_embry: { track: [
      { turn: 1, x: 2, y: 6, note: "McIntosh's old regiment, without its horses." },
      { turn: 4, x: 4, y: 6, note: 'McIntosh leads it through the trees, and is killed.' },
      { turn: 5, x: 2, y: 5, note: 'Back.' },
      { turn: 7, x: 0, y: 3, note: 'To the church.' },
    ] },
    c_greer: { track: [
      { turn: 1, x: 4, y: 5, note: 'Beside the infantry.' },
      { turn: 2, x: 4, y: 6, note: 'Three thousand horsemen charge three guns, and take them.' },
      { turn: 4, x: 3, y: 5, note: 'Stands still for the rest of the day. Greer is the senior colonel, and hears of it hours later.' },
      { turn: 7, x: 2, y: 1, note: 'Around the mountain in the night.' },
    ] },
    c_stone: { track: [
      { turn: 1, x: 3, y: 6, note: 'Beside the infantry.' },
      { turn: 2, x: 3, y: 7, note: 'Chases Bussey into the open, and is met by nine guns.' },
      { turn: 3, x: 2, y: 5, note: 'Back.' },
      { turn: 7, x: 1, y: 1, note: 'Around the mountain in the night.' },
    ] },
    c_watie: { track: [
      { turn: 1, x: 2, y: 6, note: 'On the right.' },
      { turn: 2, x: 3, y: 6, note: 'Rides over two companies of Iowa cavalry.' },
      { turn: 4, x: 1, y: 5, note: 'Back from the shells.' },
      { turn: 7, x: 0, y: 1, note: 'Around the mountain. On the second day the regiment holds the end of it, against Asboth.' },
    ] },
    c_drew: { track: [
      { turn: 1, x: 1, y: 6, note: 'On the right.' },
      { turn: 2, x: 2, y: 6, note: "Beside Watie. Most of this regiment is against the war, and changes sides that summer." },
      { turn: 4, x: 0, y: 5, note: 'Back.' },
      { turn: 7, x: 0, y: 4, note: 'To the church, with Pike.' },
    ] },
    c_good: { track: [
      { turn: 1, x: 2, y: 5, note: 'On the Ford Road.' },
      { turn: 3, x: 3, y: 5, note: "On Foster's farm, against guns it cannot see." },
      { turn: 7, x: 0, y: 2, note: 'Around the mountain in the night.' },
    ] },
  },
  ending: { turn: 12, winner: 'union', detail: 'Van Dorn goes off down the Huntsville Road, and the Union army cheers at the tavern.' },
};
