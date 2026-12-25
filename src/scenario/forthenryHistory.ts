// Where each ship and regiment really went at Fort Henry, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are
// approximations. The garrison had really left before the first shot; here its march is stretched over the
// bombardment, and the last of it is still on the road when the flag comes down. Main source: Wikipedia's
// "Battle of Fort Henry", and the American Battlefield Trust's "The Fall of Fort Henry", and Foote's report.

import type { ScenarioHistory } from '../engine/types';

const T = (turn: number, x: number, y: number, note: string) => ({ turn, x, y, note });

export const FORT_HENRY_HISTORY: ScenarioHistory = {
  times: ['11:30 AM', 'Noon', '12:30 PM', '12:40 PM', '12:50 PM', '1 PM', '1:15 PM', '1:30 PM', '1:50 PM', '2:30 PM', '3 PM', '3:30 PM'],
  ending: { turn: 9, winner: 'union', detail: 'About 2 PM: with four guns left, General Tilghman lowers the flag of Fort Henry.' },
  units: {
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 13, y: 2, note: 'Looks for a road through the mud for McClernand\'s men.' },
      { turn: 6, x: 13, y: 4, note: 'At Panther Creek, which is over its banks.' },
      { turn: 11, x: 10, y: 6, note: 'Reaches the fort, which has surrendered to the navy.' },
    ] },
    u_cincinnati: { track: [T(1, 5, 3, 'Leads the ironclads up the river, side by side.'), T(3, 5, 5, 'Opens fire at 1,700 yards. The others wait for her first shot.'), T(6, 5, 7, 'Closes in. She is hit 31 times.')] },
    u_essex: { track: [T(1, 4, 3, 'On the right of the line.'), T(3, 4, 6, 'Fires on the fort.'), T(6, 4, 7, 'A shot bursts her boiler, and steam scalds dozens of men. Porter is among them.'), T(7, 5, 2, 'Drifts back down the river, out of the fight.')] },
    u_carondelet: { track: [T(1, 6, 3, 'In the line of ironclads.'), T(3, 6, 5, 'Fires on the fort.'), T(6, 6, 6, 'Closes in, stuck side by side with the St. Louis. Hit six times.')] },
    u_stlouis: { track: [T(1, 7, 3, 'In the line of ironclads.'), T(3, 7, 5, 'Fires on the fort.'), T(6, 6, 7, 'Closes in. Hit seven times.')] },
    u_conestoga: { track: [T(1, 5, 1, 'Follows the ironclads with the other two timberclads.'), T(3, 6, 4, 'Throws shells into the fort from far behind.')] },
    u_tyler: { track: [T(1, 6, 1, 'Follows the ironclads.'), T(3, 7, 4, 'Fires from long range.')] },
    u_lexington: { track: [T(1, 7, 1, 'Follows the ironclads.'), T(3, 5, 4, 'Fires from long range.')] },
    u_mcarthur: { uncertain: true, track: [T(1, 2, 2, 'Up the west bank with C. F. Smith.'), T(5, 2, 5, 'Deep in mud and flooded creeks.'), T(9, 2, 7, 'Finds Fort Heiman empty.')] },
    u_richardson: { uncertain: true, track: [T(1, 2, 1, 'Behind the infantry, on bad roads.'), T(6, 2, 4, 'Still on the way.')] },
    u_dickey: { track: [T(1, 12, 1, 'Ahead of McClernand.'), T(5, 13, 4, 'Over the creek.'), T(8, 14, 9, 'After the garrison, on roads too bad for horses. Picks up stragglers and some abandoned guns.')] },
    u_oglesby: { track: [T(2, 12, 0, 'Marches at eleven, and gets stuck.'), T(6, 13, 3, 'Hears the guns stop before he can see the fort.'), T(9, 13, 6, 'Arrives after the navy.')] },
    u_schwartz: { uncertain: true, track: [T(2, 13, 0, 'Guns up to the axles in mud.'), T(7, 13, 3, 'Hauled along by the infantry.')] },
    u_wallace: { track: [T(3, 12, 0, 'Behind Oglesby on the same road.'), T(8, 13, 4, 'Too late for the battle.')] },
    c_taylor: { track: [T(1, 7, 9, 'One company of gunners stays to hold off the fleet.'), T(8, 7, 9, 'Tilghman helps at a gun himself. An hour and a quarter, and four guns left.')] },
    c_columbiad: { track: [T(1, 7, 8, 'The two best guns in the fort.'), T(6, 7, 8, 'The rifle bursts and hurts its whole crew. The columbiad is spiked by a broken priming wire.')] },
    c_lower: { uncertain: true, track: [T(1, 7, 10, 'Old smoothbores, close to the water.')] },
    c_hubbard: { uncertain: true, track: [T(1, 2, 8, 'Watches the west bank after Fort Heiman is given up.')] },
    c_mcgavock: { track: [T(1, 9, 7, "The Irish regiment that built much of the fort."), T(2, 12, 9, 'On the road.'), T(5, 16, 9, 'To Fort Donelson, without blankets or cooking pots.')] },
    c_hughes: { track: [T(1, 8, 7, 'Came across the river from Fort Heiman.'), T(3, 12, 9, 'On the road.'), T(6, 15, 9, 'To Fort Donelson.')] },
    c_voorhies: { uncertain: true, track: [T(1, 9, 8, 'In camp.'), T(2, 13, 9, 'On the road.'), T(5, 18, 9, 'To Fort Donelson.')] },
    c_culbertson: { uncertain: true, track: [T(2, 11, 9, 'Through the backwater.'), T(5, 14, 9, 'Some of the guns stick in the mud and are left.')] },
    c_gantt: { uncertain: true, track: [T(1, 13, 7, 'Watches the bridge.'), T(6, 14, 8, 'Rear guard.')] },
    c_adaire: { uncertain: true, track: [T(1, 9, 10, 'In camp.'), T(3, 13, 11, 'By the other road.'), T(6, 17, 12, 'To Fort Donelson.')] },
    c_gee: { uncertain: true, track: [T(1, 9, 11, 'In camp.'), T(3, 13, 10, 'By the other road.'), T(6, 15, 12, 'To Fort Donelson.')] },
    c_browder: { uncertain: true, track: [T(1, 8, 11, 'In camp.'), T(4, 13, 12, 'By the other road.'), T(7, 16, 12, 'To Fort Donelson.')] },
    c_garvin: { uncertain: true, track: [T(1, 8, 10, 'In camp.'), T(4, 12, 9, 'On the road.'), T(7, 15, 9, 'To Fort Donelson.')] },
    c_crain: { uncertain: true, track: [T(2, 11, 9, 'Through the backwater.'), T(6, 13, 9, 'Slow going in the mud.')] },
  },
};
