// Where each ship really went at Hampton Roads, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a squeezed map.
//
// Main sources: Wikipedia's "Battle of Hampton Roads", "CSS Virginia", "USS Monitor",
// "USS Congress (1841)" and "USS Minnesota (1855)". The hours on March 8 up to 3:30 are
// from the report of the Congress's surviving officer. Those of March 9 are the Monitor's.
// The two sinkings come a turn or two late here, for the Virginia is slow and the map is squeezed.
// Nobody won, so there is no `ending`: the replay runs until the tide goes out.

import type { ScenarioHistory } from '../engine/types';

export const HAMPTON_ROADS_HISTORY: ScenarioHistory = {
  times: ['12:40 PM', '1:30 PM', '2:10 PM', '3 PM', '3:30 PM', 'Night, March 8', '6 AM, March 9', '8 AM', '8:45 AM', '10 AM', '11 AM', '12:15 PM'],
  units: {
    // ---- Union ----
    u_cumberland: { lostOn: 5, track: [
      { turn: 1, x: 4, y: 5, note: 'At anchor off Newport News.' },
      { turn: 5, x: 4, y: 5, note: "Rammed below the water by the Virginia, she goes down with her flag flying, and takes half of the Virginia's ram with her." },
    ] },
    u_congress: { lostOn: 6, track: [
      { turn: 1, x: 7, y: 5, note: 'At anchor off Newport News.' },
      { turn: 5, x: 7, y: 5, note: 'Slips her moorings and runs into the shallows, out of reach of the ram but not of the guns.' },
      { turn: 6, x: 7, y: 5, note: 'Lieutenant Smith is killed. She surrenders, is set on fire with heated shot, and blows up in the night.' },
    ] },
    u_minnesota: { track: [
      { turn: 1, x: 14, y: 4, note: 'On her way to help from Fort Monroe, she runs aground a mile and a half from Newport News.' },
      { turn: 7, x: 14, y: 4, note: 'Still fast in the mud. Every broadside pushes her further in.' },
    ] },
    u_roanoke: { uncertain: true, track: [{ turn: 1, x: 17, y: 5, note: 'Sets out from Fort Monroe to help, and turns back.' }, { turn: 5, x: 19, y: 5, note: 'Back under the guns of Fort Monroe.' }] },
    u_stlawrence: { uncertain: true, track: [{ turn: 1, x: 18, y: 5, note: 'Sets out from Fort Monroe to help, and is little use.' }, { turn: 5, x: 20, y: 5, note: 'Back under the guns of Fort Monroe.' }] },
    u_zouave: { uncertain: true, track: [{ turn: 1, x: 6, y: 4, note: 'A tug with a couple of guns, she fires on the Virginia as she comes up.' }, { turn: 5, x: 13, y: 5, note: 'Goes to the Minnesota.' }] },
    u_battery1: { track: [{ turn: 1, x: 4, y: 2, note: 'Fires on the Virginia, whose sides turn everything.' }] },
    u_battery2: { track: [{ turn: 1, x: 5, y: 3, note: 'Fires from the beach. A rifle ball from the shore wounds Buchanan.' }] },
    u_monitor: { track: [
      { turn: 6, x: 15, y: 5, note: 'Comes in by the light of the burning Congress, and anchors beside the Minnesota.' },
      { turn: 8, x: 13, y: 6, note: 'Comes out from behind the Minnesota to meet the Virginia.' },
      { turn: 9, x: 12, y: 7, note: 'Opens fire. The two circle each other, often almost touching.' },
      { turn: 11, x: 15, y: 5, note: 'Worden is blinded in the pilothouse, and she draws off into shallow water until Greene takes over.' },
      { turn: 12, x: 14, y: 6, note: 'Comes back to the Minnesota, and finds the Virginia leaving.' },
    ] },

    // ---- Confederate ----
    c_virginia: { track: [
      { turn: 1, x: 12, y: 10, note: 'Comes out of the Elizabeth River. Her crew think that it is a trial trip.' },
      { turn: 2, x: 6, y: 7, note: 'Steams slowly across the roads for Newport News.' },
      { turn: 5, x: 5, y: 6, sinks: 'u_cumberland', note: 'Rams the Cumberland, which goes down fighting.' },
      { turn: 6, x: 7, y: 7, sinks: 'u_congress', note: 'Takes a position astern of the Congress and fires into her until she surrenders. Buchanan is wounded.' },
      { turn: 7, x: 10, y: 8, note: "Gave up the Minnesota when the tide fell, and spent the night off Sewell's Point. Now she comes out again, with Catesby Jones in command." },
      { turn: 8, x: 12, y: 8, note: 'Comes back for the Minnesota, and finds the Monitor in the way.' },
      { turn: 9, x: 11, y: 7, note: 'Three hours of shells at close range. She runs aground, gets off, and tries to ram.' },
      { turn: 12, x: 13, y: 11, note: 'Leaking at the bow, with the tide going out, she turns back for Norfolk.' },
    ] },
    c_raleigh: { track: [
      { turn: 1, x: 13, y: 11, note: 'Comes out with the Virginia.' },
      { turn: 3, x: 8, y: 8, note: 'Fires on the Congress.' },
      { turn: 6, x: 14, y: 11, note: "Goes back to Sewell's Point for the night." },
    ] },
    c_beaufort: { track: [
      { turn: 1, x: 12, y: 11, note: 'Comes out with the Virginia.' },
      { turn: 3, x: 9, y: 7, note: 'Goes alongside the Congress to take off prisoners, and is fired on from the shore.' },
      { turn: 6, x: 13, y: 11, note: "Goes back to Sewell's Point for the night." },
    ] },
    c_sewells: { track: [{ turn: 1, x: 16, y: 11, note: 'Fires at anything Union that comes within reach.' }] },
    c_patrickhenry: { track: [
      { turn: 3, x: 2, y: 6, note: 'Runs down the James past the batteries at Newport News.' },
      { turn: 4, x: 8, y: 7, note: 'Is hit in a boiler, and has to be towed clear.' },
      { turn: 7, x: 10, y: 9, note: 'Stands off while the ironclads fight.' },
    ] },
    c_jamestown: { track: [
      { turn: 3, x: 2, y: 7, note: 'Runs down the James past the batteries.' },
      { turn: 5, x: 10, y: 8, note: 'Fires at the Minnesota from long range.' },
      { turn: 7, x: 9, y: 9, note: 'Stands off while the ironclads fight.' },
    ] },
    c_teaser: { track: [
      { turn: 3, x: 2, y: 8, note: 'Runs down the James past the batteries.' },
      { turn: 5, x: 9, y: 8, note: 'Joins in against the Minnesota from long range.' },
      { turn: 7, x: 9, y: 10, note: 'Stands off while the ironclads fight.' },
    ] },
  },
};
