// Where each unit really went at Iuka, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main source: Wikipedia's "Battle of Iuka" and its map. The brigades are well documented. Single regiments are often only
// roughly placed, and those are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const IUKA_HISTORY: ScenarioHistory = {
  times: [
    'September 19, 4:30 PM', '5 PM', '5:30 PM', '6 PM', '6:30 PM', '7 PM', '8 PM',
    'September 20, midnight', '3 AM', '5 AM', '8 AM',
  ],
  units: {
    u_48in: { track: [
      { turn: 1, x: 8, y: 7, note: 'To the left of the battery.' },
      { turn: 4, x: 6, y: 8, note: 'Driven back on the 4th Minnesota.' },
      { turn: 9, x: 8, y: 7, note: 'In line for the morning.' },
    ] },
    u_5ia: { track: [
      { turn: 1, x: 8, y: 10, note: 'To the right of the battery. It charges three times, and loses 217 of its 482 men.' },
      { turn: 5, x: 7, y: 10, note: 'Back, out of cartridges.' },
      { turn: 9, x: 9, y: 10, note: 'In line for the morning.' },
    ] },
    u_11ohio: { track: [
      { turn: 1, x: 8, y: 8, note: 'On the only good ground there is.' },
      { turn: 4, x: 8, y: 8, note: 'Taken, on the third attempt. It cannot be moved: all of the horses are dead.' },
    ] },
    u_4mn: { track: [
      { turn: 1, x: 7, y: 7, note: 'On the left of the line.' },
      { turn: 5, x: 6, y: 7, note: 'Holding.' },
      { turn: 10, x: 9, y: 7, note: 'Forward in the morning.' },
    ] },
    u_26mo: { track: [
      { turn: 1, x: 7, y: 10, note: 'Behind the 5th Iowa.' },
      { turn: 3, x: 8, y: 11, note: 'Into line on the right.' },
      { turn: 9, x: 9, y: 9, note: 'In line for the morning.' },
    ] },
    u_16ia: { uncertain: true, track: [
      { turn: 1, x: 7, y: 9, note: 'Behind the battery.' },
      { turn: 5, x: 6, y: 9, note: 'Back.' },
    ] },
    u_3mich: { uncertain: true, track: [
      { turn: 1, x: 9, y: 11, note: 'Out to the right.' },
      { turn: 3, x: 11, y: 12, note: 'Down the Mill Road.' },
      { turn: 10, x: 14, y: 8, note: 'After Price, too late.' },
    ] },
    u_10ia: { track: [
      { turn: 2, x: 4, y: 11, note: 'Up the Jacinto Road.' },
      { turn: 3, x: 6, y: 6, note: 'On the far left, with two guns.' },
      { turn: 10, x: 10, y: 6, note: 'Forward in the morning.' },
    ] },
    u_17ia: { uncertain: true, track: [
      { turn: 2, x: 4, y: 12, note: 'Up the road.' },
      { turn: 4, x: 7, y: 8, note: 'Into the gap.' },
      { turn: 6, x: 5, y: 9, note: 'Back.' },
    ] },
    u_80oh: { uncertain: true, track: [
      { turn: 2, x: 4, y: 12, note: 'Up the road.' },
      { turn: 4, x: 8, y: 12, note: 'On the right.' },
    ] },
    u_10mo: { uncertain: true, track: [
      { turn: 2, x: 3, y: 13, note: 'Up the road.' },
      { turn: 4, x: 10, y: 12, note: 'On the right.' },
    ] },
    u_11mo: { track: [
      { turn: 4, x: 4, y: 12, note: 'Up the road behind Hamilton.' },
      { turn: 5, x: 9, y: 11, note: 'Into line beside the 5th Iowa.' },
      { turn: 6, x: 9, y: 10, note: 'Stops the last attack, by two Mississippi brigades, in the dark.' },
      { turn: 11, x: 13, y: 4, note: 'Into Iuka in the morning.' },
    ] },
    u_26il: { uncertain: true, track: [
      { turn: 4, x: 13, y: 13, note: 'With Mower, on the Mill Road.' },
      { turn: 7, x: 12, y: 12, note: 'In line for the morning.' },
    ] },
    u_47il: { uncertain: true, track: [
      { turn: 4, x: 14, y: 13, note: 'With Mower, on the Mill Road.' },
      { turn: 7, x: 13, y: 12, note: 'In line for the morning. Nobody goes on to the Fulton Road.' },
    ] },
    u_spoor: { uncertain: true, track: [
      { turn: 4, x: 4, y: 12, note: 'Up the road.' },
      { turn: 9, x: 8, y: 9, note: 'In place of the Ohio battery.' },
      { turn: 11, x: 12, y: 5, note: 'Shells the town.' },
    ] },
    u_39oh: { uncertain: true, track: [
      { turn: 6, x: 4, y: 12, note: 'Up the road with Fuller, too late to fight.' },
      { turn: 8, x: 8, y: 10, note: 'In line for the morning.' },
      { turn: 11, x: 13, y: 5, note: 'Into Iuka.' },
    ] },
    u_63oh: { uncertain: true, track: [
      { turn: 6, x: 3, y: 13, note: 'Up the road with Fuller.' },
      { turn: 8, x: 7, y: 9, note: 'In line for the morning.' },
      { turn: 11, x: 11, y: 7, note: 'Forward.' },
    ] },
    c_3la: { track: [
      { turn: 1, x: 10, y: 8, note: 'Straight at the battery.' },
      { turn: 4, x: 9, y: 8, note: 'In among the guns.' },
      { turn: 7, x: 11, y: 7, note: 'Still there in the dark.' },
      { turn: 9, x: 16, y: 6, note: 'Away in the night.' },
      { turn: 11, x: 19, y: 10, note: 'Down the Fulton Road.' },
    ] },
    c_3tx: { track: [
      { turn: 1, x: 10, y: 9, note: 'At the battery from the right.' },
      { turn: 4, x: 9, y: 9, note: 'In among the guns.' },
      { turn: 9, x: 17, y: 6, note: 'Away in the night.' },
      { turn: 11, x: 20, y: 11, note: 'Down the Fulton Road.' },
    ] },
    c_legion: { track: [
      { turn: 1, x: 10, y: 7, note: 'At the battery, three times.' },
      { turn: 4, x: 9, y: 7, note: 'In among the guns, and unable to take them away.' },
      { turn: 9, x: 18, y: 6, note: 'Away in the night.' },
      { turn: 11, x: 20, y: 12, note: 'Down the Fulton Road.' },
    ] },
    c_40ms: { uncertain: true, track: [
      { turn: 1, x: 11, y: 8, note: 'In the second line.' },
      { turn: 4, x: 10, y: 10, note: 'On the left.' },
      { turn: 9, x: 18, y: 7, note: 'Away in the night.' },
    ] },
    c_14ark: { uncertain: true, track: [
      { turn: 1, x: 11, y: 6, note: 'In the second line.' },
      { turn: 4, x: 9, y: 6, note: 'On the right.' },
      { turn: 9, x: 17, y: 6, note: 'Away in the night.' },
    ] },
    c_dawson: { uncertain: true, track: [
      { turn: 1, x: 12, y: 7, note: 'On the road.' },
      { turn: 8, x: 14, y: 6, note: 'Limbered up.' },
      { turn: 10, x: 18, y: 9, note: 'Down the Fulton Road.' },
    ] },
    c_armstrong: { track: [
      { turn: 1, x: 18, y: 6, note: 'Watching the Fulton Road, where nobody comes.' },
      { turn: 9, x: 14, y: 5, note: 'The rear guard.' },
      { turn: 11, x: 18, y: 8, note: 'Last to leave.' },
    ] },
    c_37al: { track: [
      { turn: 2, x: 13, y: 4, note: "Martin's brigade, down from the town." },
      { turn: 3, x: 9, y: 6, note: 'Half of the brigade goes to the right of Hébert.' },
      { turn: 9, x: 18, y: 5, note: 'Away in the night.' },
    ] },
    c_36ms: { track: [
      { turn: 2, x: 13, y: 5, note: "Martin's brigade, down from the town." },
      { turn: 3, x: 10, y: 6, note: 'To the right of Hébert.' },
      { turn: 9, x: 18, y: 6, note: 'Away in the night.' },
    ] },
    c_37ms: { track: [
      { turn: 2, x: 15, y: 2, note: "Martin's brigade." },
      { turn: 3, x: 12, y: 9, note: 'The other half goes to the left.' },
      { turn: 5, x: 11, y: 10, note: 'The last attack.' },
      { turn: 9, x: 18, y: 7, note: 'Away in the night.' },
    ] },
    c_38ms: { track: [
      { turn: 2, x: 17, y: 2, note: "Martin's brigade." },
      { turn: 3, x: 12, y: 10, note: 'To the left of Hébert.' },
      { turn: 5, x: 11, y: 11, note: 'The last attack.' },
      { turn: 9, x: 18, y: 8, note: 'Away in the night.' },
    ] },
    c_2mo: { track: [
      { turn: 5, x: 13, y: 4, note: 'Kept in the north all afternoon to wait for Ord. It comes down after dark.' },
      { turn: 7, x: 12, y: 6, note: 'Relieves the front line.' },
      { turn: 10, x: 16, y: 6, note: 'The rear guard.' },
    ] },
    c_wade: { uncertain: true, track: [
      { turn: 5, x: 14, y: 2, note: 'With Gates.' },
      { turn: 10, x: 18, y: 6, note: 'With the rear guard.' },
    ] },
    c_wagons1: { track: [
      { turn: 5, x: 15, y: 2, note: 'Loading, in the dark.' },
      { turn: 9, x: 19, y: 10, note: 'On the Fulton Road before three in the morning.' },
      { turn: 11, x: 21, y: 12, note: 'Away, with everything but 13,000 cartridges.' },
    ] },
    c_wagons2: { track: [
      { turn: 5, x: 14, y: 2, note: 'Loading, in the dark.' },
      { turn: 9, x: 18, y: 8, note: 'On the Fulton Road before three in the morning.' },
      { turn: 11, x: 21, y: 12, note: 'Away, with everything but 13,000 cartridges.' },
    ] },
    c_wagons3: { track: [
      { turn: 6, x: 15, y: 2, note: 'Loading, in the dark.' },
      { turn: 9, x: 20, y: 11, note: 'On the Fulton Road before three in the morning.' },
      { turn: 11, x: 21, y: 12, note: 'Away, with everything but 13,000 cartridges.' },
    ] },
    c_wagons4: { track: [
      { turn: 6, x: 14, y: 2, note: 'Loading, in the dark.' },
      { turn: 9, x: 18, y: 7, note: 'On the Fulton Road before three in the morning.' },
      { turn: 11, x: 21, y: 12, note: 'Away, with everything but 13,000 cartridges.' },
    ] },
    c_wagons5: { track: [
      { turn: 9, x: 15, y: 2, note: 'Loading, in the dark.' },
      { turn: 9, x: 18, y: 6, note: 'On the Fulton Road before three in the morning.' },
      { turn: 11, x: 21, y: 12, note: 'Away, with everything but 13,000 cartridges.' },
    ] },
    c_wagons6: { track: [
      { turn: 9, x: 14, y: 2, note: 'Loading, in the dark.' },
      { turn: 9, x: 18, y: 5, note: 'On the Fulton Road before three in the morning.' },
      { turn: 11, x: 21, y: 12, note: 'Away, with everything but 13,000 cartridges.' },
    ] },
  },
  ending: { turn: 11, winner: 'confederate', detail: "Rosecrans has the field, and Price has his army and his wagons. The books call it a Union victory. Grant did not." },
};
