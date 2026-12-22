// Where each ship really went at Mobile Bay, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a squeezed map.
//
// Main sources: Wikipedia's "Battle of Mobile Bay", "CSS Tennessee (1863)" and
// "USS Tecumseh (1863)". The hours up to 7:40 are on record. Those after it are
// spread over the "little more than three hours" that the battle lasted.

import type { ScenarioHistory } from '../engine/types';

export const MOBILE_BAY_HISTORY: ScenarioHistory = {
  times: ['6:47 AM', '7:05 AM', '7:20 AM', '7:30 AM', '7:40 AM', '7:55 AM', '8:15 AM', '8:35 AM', '8:55 AM', '9:15 AM', '9:35 AM', '10 AM'],
  ending: { turn: 12, winner: 'union', detail: 'The Tennessee has struck her colors.' },
  units: {
    // ---- Union ----
    u_tecumseh: { lostOn: 5, track: [
      { turn: 1, x: 13, y: 12, note: "Leads the monitors in, and fires the first shot at Fort Morgan's lighthouse to test her guns." },
      { turn: 2, x: 13, y: 10, note: 'Steams up the channel close under Fort Morgan.' },
      { turn: 4, x: 11, y: 8, note: 'Steers west of the buoy, straight for the Tennessee, and so into the torpedoes.' },
      { turn: 5, x: 11, y: 8, note: 'Strikes a torpedo and goes down in moments with 94 men, Commander Craven among them.' },
    ] },
    u_manhattan: { track: [
      { turn: 1, x: 14, y: 12, note: 'Second of the monitors.' },
      { turn: 3, x: 14, y: 9, note: 'Trades fire with Fort Morgan.' },
      { turn: 6, x: 13, y: 6, note: 'Passes the fort into the bay.' },
      { turn: 9, x: 11, y: 4, note: 'Closes with the Tennessee.' },
    ] },
    u_chickasaw: { track: [
      { turn: 1, x: 14, y: 13, note: 'The two river monitors bring up the rear of the ironclads.' },
      { turn: 4, x: 14, y: 10, note: 'Keep up a fire on the fort while the wooden ships go by.' },
      { turn: 7, x: 13, y: 7, note: 'Pass into the bay.' },
      { turn: 9, x: 12, y: 4, note: "Close in on the Tennessee and hammer at her until her shutters jam." },
    ] },
    u_brooklyn: { track: [
      { turn: 1, x: 12, y: 12, note: 'Leads the wooden ships, because she has a device for picking up torpedoes.' },
      { turn: 3, x: 12, y: 10, note: 'Abreast of the fort.' },
      { turn: 4, x: 12, y: 11, note: 'Sees the torpedoes ahead, and stops, with the whole line behind her.' },
      { turn: 7, x: 12, y: 7, note: 'Follows the Hartford in.' },
      { turn: 9, x: 10, y: 4, note: 'Joins the fight with the Tennessee.' },
    ] },
    u_hartford: { track: [
      { turn: 1, x: 12, y: 13, note: 'Second in the line, with Farragut in her rigging.' },
      { turn: 4, x: 11, y: 11, note: 'Held up behind the Brooklyn, under fire from the fort.' },
      { turn: 5, x: 11, y: 9, note: 'Goes around the Brooklyn and through the torpedoes. None of them goes off.' },
      { turn: 6, x: 11, y: 6, note: 'Into the bay. The Metacomet casts off from her side and goes after the Selma.' },
      { turn: 9, x: 11, y: 5, note: 'Rams the Tennessee.' },
    ] },
    u_richmond: { track: [
      { turn: 1, x: 12, y: 14, note: 'Third in the line.' },
      { turn: 5, x: 12, y: 11, note: 'Fires on the fort through the smoke.' },
      { turn: 7, x: 11, y: 7, note: 'Passes into the bay.' },
    ] },
    u_lackawanna: { track: [
      { turn: 1, x: 11, y: 13, note: 'Fourth in the line.' },
      { turn: 5, x: 12, y: 10, note: 'Passes the fort.' },
      { turn: 7, x: 12, y: 6, note: 'Into the bay.' },
      { turn: 9, x: 10, y: 5, note: 'Rams the Tennessee, and does herself more harm.' },
    ] },
    u_monongahela: { track: [
      { turn: 1, x: 11, y: 14, note: 'Fifth in the line, with an iron shield on her bow for ramming.' },
      { turn: 6, x: 12, y: 10, note: 'Passes the fort.' },
      { turn: 8, x: 12, y: 6, note: 'The first to ram the Tennessee.' },
    ] },
    u_granger1: { uncertain: true, track: [{ turn: 1, x: 2, y: 9, note: 'Works across the sand of Dauphin Island toward Fort Gaines, which surrenders three days later.' }] },
    u_granger2: { uncertain: true, track: [{ turn: 1, x: 2, y: 8, note: 'Opens on Fort Gaines from the land side.' }] },

    // ---- Confederate ----
    c_morgan1: { track: [{ turn: 1, x: 15, y: 9, note: 'Fires on the fleet as it passes, half blind in the smoke.' }] },
    c_morgan2: { track: [{ turn: 1, x: 15, y: 10, note: 'Fires on the ships from the beach below the fort.' }] },
    c_morgan3: { track: [{ turn: 1, x: 15, y: 8, note: 'Fires after the ships as they pass into the bay.' }] },
    c_gaines1: { track: [{ turn: 1, x: 5, y: 9, note: 'Too far from the channel to do much harm.' }] },
    c_gaines2: { track: [{ turn: 1, x: 5, y: 8, note: 'In the fort, with Union troops on the island behind it.' }] },
    c_tennessee: { lostOn: 12, track: [
      { turn: 1, x: 13, y: 6, note: 'Lies across the head of the channel, behind the torpedoes.' },
      { turn: 5, x: 12, y: 6, note: 'Tries to ram the leading ships, and is too slow.' },
      { turn: 7, x: 13, y: 7, note: 'Turns back toward the fort.' },
      { turn: 8, x: 12, y: 5, note: 'Buchanan takes her out alone against the whole fleet.' },
      { turn: 10, x: 11, y: 4, note: 'Rammed again and again. Her stack is shot away and her steering chains are cut.' },
      { turn: 12, x: 11, y: 4, note: 'Unable to steer, steam or fire, she surrenders. Buchanan has a broken leg.' },
    ] },
    c_selma: { lostOn: 7, track: [
      { turn: 1, x: 10, y: 5, note: 'Rakes the leading ships as they come up the channel.' },
      { turn: 6, x: 8, y: 2, note: 'Runs up the bay with the Metacomet after her, and is taken.' },
    ] },
    c_gaines: { lostOn: 7, track: [
      { turn: 1, x: 12, y: 5, note: 'Fires on the ships in the channel.' },
      { turn: 6, x: 15, y: 7, note: 'Badly holed. Her crew run her ashore near Fort Morgan and burn her.' },
    ] },
    c_morgan: { track: [
      { turn: 1, x: 15, y: 6, note: 'Fires on the ships in the channel.' },
      { turn: 6, x: 15, y: 7, note: 'Takes shelter under the guns of Fort Morgan. She slips away to Mobile the next night.' },
    ] },
  },
};
