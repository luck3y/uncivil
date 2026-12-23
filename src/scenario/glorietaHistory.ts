// Where each unit really went at Glorieta Pass, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a map that
// makes the ten miles between the two ends of the battle much shorter. Main source: Wikipedia's "Battle of Glorieta Pass" and
// William Whitford's "Colorado Volunteers in the Civil War" (1906). Tracks marked `uncertain` tell the story of a line along a
// guessed path, because the companies were mixed up.
//
// The wagons really burned in the afternoon, in an hour or two. Here they burn one park at a time, so that the
// replay lasts until dusk.

import type { ScenarioHistory } from '../engine/types';

const wagons = (n: number, x: number, y: number, note: string) => ({ [`c_wagons${n}`]: { track: [{ turn: 1, x, y, note }] } });

export const GLORIETA_HISTORY: ScenarioHistory = {
  times: [
    'March 28, 11 AM', 'March 28, 11:30 AM', 'March 28, noon', 'March 28, 12:30 PM', 'March 28, 1 PM', 'March 28, 1:30 PM', 'March 28, 2 PM', 'March 28, 2:30 PM',
    'March 28, 3 PM', 'March 28, 3:30 PM', 'March 28, 4 PM', 'March 28, 5 PM', 'March 28, dusk',
  ],
  ending: { turn: 13, winner: 'union', detail: 'The Texans hold the pass, and their wagons are ashes. In the morning they start back to Santa Fe.' },
  units: {
    // ---- Union: Slough ----
    u_downing: { uncertain: true, track: [
      { turn: 1, x: 11, y: 8, note: 'Goes forward on the left of the trail, half a mile past the ranch, and runs into a hidden gun.' },
      { turn: 3, x: 13, y: 8, note: 'Outflanked, and comes back to the hill beside the ranch.' },
      { turn: 9, x: 16, y: 5, note: 'The ridge is lost, and the line goes back with it.' },
      { turn: 12, x: 19, y: 6, note: "On the way to Kozlowski's Ranch." },
    ] },
    u_kerber: { uncertain: true, track: [
      { turn: 1, x: 11, y: 5, note: 'Germans. They creep along a ditch on the right to take the Texan guns, and Scurry sees them. Lieutenant Baker is killed.' },
      { turn: 3, x: 12, y: 6, note: 'What is left of it holds the north end of the line.' },
      { turn: 9, x: 17, y: 7, note: 'Falls back half a mile.' },
      { turn: 12, x: 20, y: 7, note: 'The day is over.' },
    ] },
    u_robbins: { uncertain: true, track: [
      { turn: 1, x: 13, y: 7, note: 'Supports the guns in the center.' },
      { turn: 9, x: 16, y: 7, note: 'Covers the batteries as they leave.' },
      { turn: 12, x: 19, y: 7, note: 'Back down the trail.' },
    ] },
    u_wilder: { uncertain: true, track: [
      { turn: 1, x: 13, y: 5, note: 'Up to the ridge on the right.' },
      { turn: 9, x: 16, y: 6, note: 'Driven off it by Pyron and Raguet.' },
      { turn: 12, x: 19, y: 6, note: 'Marches to camp.' },
    ] },
    u_sopris: { uncertain: true, track: [
      { turn: 1, x: 13, y: 9, note: "With Tappan on the hill south of the creek. They throw back Shropshire's charge." },
      { turn: 9, x: 16, y: 8, note: 'Forms the rear guard.' },
      { turn: 12, x: 19, y: 8, note: 'The last to leave.' },
    ] },
    u_ritter: { track: [
      { turn: 1, x: 14, y: 7, note: 'Puts one Texan gun out of action, and blows up a limber.' },
      { turn: 9, x: 17, y: 7, note: 'Pulled out when riflemen on the ridge begin to pick off its gunners.' },
      { turn: 12, x: 20, y: 7, note: 'Goes back to camp.' },
    ] },
    u_claflin: { track: [
      { turn: 1, x: 14, y: 6, note: 'Small howitzers that can be carried on mules.' },
      { turn: 9, x: 18, y: 7, note: 'Out of the ranch, just in time.' },
    ] },
    u_howland: { uncertain: true, track: [{ turn: 1, x: 18, y: 7, note: 'Finds the enemy in the morning, and guards the train in the afternoon.' }] },
    // ---- Union: Chivington ----
    u_lewis: { track: [
      { turn: 5, x: 3, y: 10, note: 'Sixteen miles over the mesa, an hour of looking down, and then Lewis leads the way down the cliff.' },
      { turn: 8, x: 3, y: 8, note: 'Takes the gun and spikes it.' },
      { turn: 10, x: 3, y: 8, sinks: 'c_wagons3', note: 'The wagons are turned over and set on fire.' },
      { turn: 13, x: 4, y: 11, note: 'Back up the cliff in the dark.' },
    ] },
    u_wynkoop: { track: [
      { turn: 5, x: 4, y: 11, note: 'Stays above, and shoots at the gunners.' },
      { turn: 12, x: 5, y: 13, note: 'Home by another path.' },
    ] },
    u_ford: { track: [
      { turn: 5, x: 1, y: 10, note: 'Slides down the cliff, holding on to the trees.' },
      { turn: 9, x: 1, y: 10, sinks: 'c_wagons4', note: 'The first of eighty wagons. The horses and mules are killed or driven off.' },
      { turn: 11, x: 1, y: 8, sinks: 'c_wagons1', note: 'One full of powder goes up, and hurts one of the men.' },
      { turn: 13, x: 1, y: 8, sinks: 'c_wagons2', note: 'All eighty have burned.' },
    ] },
    u_chaves: { track: [{ turn: 5, x: 5, y: 12, note: 'Chaves brought them here. He knows every rock of it.' }] },
    // ---- Confederate: Scurry ----
    c_pyron: { track: [
      { turn: 1, x: 10, y: 5, note: 'On the right, and then sent to the left.' },
      { turn: 5, x: 11, y: 4, note: 'Works along the ridge in the north, from tree to tree.' },
      { turn: 9, x: 13, y: 4, note: 'On top of it at three, above the Union guns.' },
      { turn: 11, x: 16, y: 5, note: 'Follows until dark.' },
    ] },
    c_raguet: { track: [
      { turn: 1, x: 9, y: 5, note: 'In the center when it begins.' },
      { turn: 5, x: 11, y: 4, note: 'Against the Union right with Pyron.' },
      { turn: 9, x: 13, y: 5, note: 'Takes the ridge. Major Raguet is mortally wounded.' },
    ] },
    c_scurry: { track: [
      { turn: 1, x: 10, y: 7, note: 'Across the trail. Bullets graze his cheek twice.' },
      { turn: 5, x: 11, y: 6, note: 'Attacks the center again and again.' },
      { turn: 10, x: 13, y: 7, note: "Has Pigeon's Ranch." },
      { turn: 11, x: 15, y: 7, note: 'Skirmishes until dusk, and then hears about the wagons.' },
    ] },
    c_buckholts: { track: [
      { turn: 1, x: 9, y: 7, note: 'Behind the center. Captain Buckholts is killed here.' },
      { turn: 10, x: 12, y: 7, note: 'At the adobe wall, on the other side of it.' },
    ] },
    c_shropshire: { track: [
      { turn: 1, x: 9, y: 9, note: 'Sent against the Union left.' },
      { turn: 5, x: 12, y: 9, note: 'Up the hill. Major Shropshire is killed, and the attack stops.' },
      { turn: 7, x: 10, y: 8, note: 'Back to the creek.' },
    ] },
    c_shannon: { track: [
      { turn: 1, x: 8, y: 9, note: "With Shropshire." },
      { turn: 5, x: 11, y: 9, note: 'Captain Shannon is captured on the hill.' },
      { turn: 7, x: 9, y: 9, note: 'Back to the creek.' },
    ] },
    c_jordan: { uncertain: true, track: [
      { turn: 1, x: 8, y: 7, note: 'The 7th Texas, in support.' },
      { turn: 5, x: 11, y: 7, note: 'Into the middle of it.' },
      { turn: 10, x: 14, y: 6, note: 'Past the ranch.' },
    ] },
    c_brigands: { uncertain: true, track: [
      { turn: 1, x: 10, y: 4, note: 'Gamblers and gentlemen of the road, from Santa Fe.' },
      { turn: 9, x: 12, y: 3, note: 'Along the ridge.' },
    ] },
    c_bradford: { track: [
      { turn: 1, x: 9, y: 7, note: 'Three guns. Lieutenant Bradford is hit early, and nobody is left who knows how to run them.' },
      { turn: 4, x: 7, y: 7, note: 'Withdrawn, until Scurry has them fetched back.' },
      { turn: 8, x: 10, y: 7, note: 'In action again with whoever can be found.' },
    ] },
    c_guard: { track: [{ turn: 1, x: 3, y: 9, note: 'Mostly the sick, the cooks and the drivers.' }] },
    c_gun: { track: [{ turn: 1, x: 3, y: 7, note: 'One six-pounder on a small hill. It gets off two or three shots.' }] },
    ...wagons(1, 1, 7, 'Ammunition.'),
    ...wagons(2, 0, 8, 'Food for the whole campaign.'),
    ...wagons(3, 2, 8, 'Blankets and tents. It will snow tomorrow.'),
    ...wagons(4, 1, 9, 'Forage. About five hundred horses and mules are close by.'),
    ...wagons(5, 0, 6, "The officers' baggage."),
    ...wagons(6, 2, 6, 'Medicine and bandages.'),
  },
};
