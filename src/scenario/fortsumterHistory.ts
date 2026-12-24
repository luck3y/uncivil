// What each battery and gun crew really did at Fort Sumter, for historical mode.
//
// Nobody went anywhere: both sides kept to their walls, and the ships stayed outside the bar.
//
// Main source: Wikipedia's "Battle of Fort Sumter". Which guns each officer served, hour by hour, is partly a guess.

import type { ScenarioHistory } from '../engine/types';

const T = (turn: number, x: number, y: number, note: string) => ({ turn, x, y, note });

export const FORT_SUMTER_HISTORY: ScenarioHistory = {
  times: ['April 12, 4:30 AM', '7 AM', '11 AM', '3 PM', '7 PM', 'Midnight', 'April 13, 7 AM', '10 AM', '1 PM', '7 PM'],
  ending: { turn: 9, winner: 'confederate', detail: 'April 13, 2 PM: with the barracks burned and the powder nearly gone, Major Anderson agrees to leave Fort Sumter.' },
  // The barracks caught fire several times on the first day, and the evening's rain put that out. On the second morning
  // hot shot set them alight for good. Which part burned when is a guess.
  fires: [
    { turn: 3, x: 12, y: 6, guess: true },
    { turn: 4, x: 10, y: 6, guess: true },
    { turn: 7, x: 11, y: 6, guess: true },
    { turn: 8, x: 12, y: 6, guess: true },
    { turn: 8, x: 10, y: 6, guess: true },
    { turn: 9, x: 11, y: 7, guess: true },
  ],
  units: {
    u_doubleday: { track: [T(1, 10, 8, 'Under cover, and at breakfast.'), T(2, 10, 8, 'Fires the first Union shot, at the Iron Battery. It bounces off.'), T(5, 10, 8, 'Stops firing for the night.'), T(7, 10, 8, 'At the guns again, with fewer cartridges.')] },
    u_seymour: { uncertain: true, track: [T(1, 13, 6, 'Under cover.'), T(3, 13, 6, 'Relieves the first shift at the guns.'), T(8, 13, 6, 'Keeps firing through the smoke, so that everyone knows that the fort is still there.')] },
    u_davis: { uncertain: true, track: [T(1, 12, 5, 'Under cover.'), T(2, 12, 5, "Fires on Fort Moultrie and Sullivan's Island.")] },
    u_foster: { track: [T(1, 10, 7, 'Puts out fires, repairs what he can, and keeps notes for his report.'), T(8, 10, 7, 'Moving powder out of the magazine as the fire comes closer.')] },
    u_hall: { track: [T(1, 12, 7, 'Fighting fires in the barracks.'), T(9, 12, 7, 'The flagstaff is shot down. Hall runs through the flames for the flag, and it is put up again.')] },
    u_pawnee: { track: [T(5, 21, 8, 'Lies outside the bar, waiting for a warship that has been sent to Florida.')] },
    u_lane: { track: [T(5, 21, 10, 'Outside the bar in a heavy sea.')] },
    c_johnson: { track: [T(1, 4, 8, 'Fires the signal shell that begins the war.')] },
    c_moultrie: { track: [T(1, 15, 3, 'Fires on the fort.'), T(7, 15, 3, 'Fires hot shot at the barracks, almost nothing else.')] },
    c_mortars: { track: [T(1, 17, 3, 'Drops shells into the fort.')] },
    c_floating: { track: [T(1, 14, 3, "Grounded at the end of Sullivan's Island, behind iron and palmetto logs.")] },
    c_pleasant: { uncertain: true, track: [T(1, 11, 1, 'Long shots across the harbor.')] },
    c_iron: { track: [T(1, 10, 12, 'Hits the south wall, from behind a slope of railroad iron.')] },
    c_trapier: { track: [T(1, 12, 12, 'Mortars on Cummings Point.')] },
  },
};
