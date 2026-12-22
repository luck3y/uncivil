// Where each ship really went below New Orleans, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are
// approximations on a squeezed map: the Varuna really sank about nine miles above the forts.
//
// Main sources: Wikipedia's "Battle of Forts Jackson and St. Philip", "USS Varuna (1861)", "CSS Manassas",
// "CSS Governor Moore", "CSS McRae" and "CSS Stonewall Jackson". The fleet started at about 3, the first
// shots were at about 3:40, and the Varuna was rammed at about 6.

import type { ScenarioHistory } from '../engine/types';

export const NEW_ORLEANS_HISTORY: ScenarioHistory = {
  times: ['3:15 AM', '3:30 AM', '3:40 AM', '4 AM', '4:15 AM', '4:30 AM', '4:50 AM', '5:10 AM', '5:30 AM', '5:45 AM', '6 AM', '6:15 AM'],
  ending: { turn: 12, winner: 'union', detail: "Farragut's fleet got past the forts." },
  units: {
    // ---- Union ----
    u_cayuga: { track: [
      { turn: 1, x: 15, y: 7, note: 'Leads the fleet through the gap in the chain, with Captain Bailey aboard.' },
      { turn: 2, x: 6, y: 5, note: 'Runs past the forts, and finds herself alone among the Confederate ships. The Varuna, firing at everything, hits her too.' },
      { turn: 6, x: 0, y: 4, note: 'Goes on upriver.' },
    ] },
    u_pensacola: { track: [
      { turn: 1, x: 16, y: 7, note: 'Second in the line.' },
      { turn: 2, x: 12, y: 6, note: 'Trades broadsides with Fort St. Philip. The Manassas tries to ram her and misses.' },
      { turn: 4, x: 0, y: 5, note: 'Past the forts.' },
    ] },
    u_mississippi: { track: [
      { turn: 1, x: 18, y: 8, note: 'Third in the line: an old side-wheel steamer.' },
      { turn: 2, x: 11, y: 7, note: 'Struck a glancing blow by the Manassas.' },
      { turn: 5, x: 5, y: 5, note: 'Turns on the Manassas at dawn and drives her ashore.' },
      { turn: 8, x: 0, y: 5, note: 'Goes on upriver.' },
    ] },
    u_oneida: { track: [
      { turn: 1, x: 14, y: 7, note: 'Passes close under Fort St. Philip.' },
      { turn: 3, x: 5, y: 4, note: 'Among the Confederate ships.' },
      { turn: 9, x: 1, y: 4, note: "Comes to the Varuna's help, too late, and picks up her crew." },
      { turn: 11, x: 0, y: 4, note: 'Goes on upriver.' },
    ] },
    u_varuna: { lostOn: 9, track: [
      { turn: 1, x: 13, y: 7, note: 'Her crew burn barrels of pork to get up more steam.' },
      { turn: 3, x: 5, y: 3, note: 'Breaks out of the line and runs ahead of everyone, with the Governor Moore behind her.' },
      { turn: 7, x: 2, y: 3, note: 'Rammed twice by the Governor Moore and again by the Stonewall Jackson, she is run into the bank and sinks with her guns still firing.' },
    ] },
    u_kineo: { track: [
      { turn: 1, x: 16, y: 8, note: 'The gunboats at the end of the first division.' },
      { turn: 3, x: 8, y: 6, note: 'Pass the forts.' },
      { turn: 5, x: 0, y: 6, note: 'Go on upriver.' },
    ] },
    u_hartford: { track: [
      { turn: 1, x: 16, y: 9, note: 'Leads the big ships, firing on Fort Jackson.' },
      { turn: 3, x: 11, y: 5, note: 'Runs aground near Fort St. Philip dodging a fire raft pushed by the tug Mosher. Her side is on fire. She sinks the tug, puts out the flames and backs off.' },
      { turn: 6, x: 5, y: 5, note: 'Past the forts.' },
      { turn: 7, x: 0, y: 5, note: 'Goes on upriver.' },
    ] },
    u_brooklyn: { track: [
      { turn: 1, x: 17, y: 9, note: 'Second of the big ships.' },
      { turn: 3, x: 12, y: 6, note: 'Loses her way in the smoke. The Manassas rams her, and the Louisiana puts three shots through her.' },
      { turn: 5, x: 0, y: 6, note: 'Past the forts.' },
    ] },
    u_richmond: { track: [
      { turn: 1, x: 15, y: 9, note: 'Last of the big ships.' },
      { turn: 4, x: 7, y: 7, note: 'Passes the forts.' },
      { turn: 6, x: 0, y: 6, note: 'Goes on upriver.' },
    ] },
    u_sciota: { track: [
      { turn: 2, x: 15, y: 8, note: "Leads Captain Bell's division, with the Iroquois." },
      { turn: 4, x: 6, y: 6, note: 'Past the forts. The Iroquois fights the McRae.' },
      { turn: 7, x: 0, y: 6, note: 'Go on upriver.' },
    ] },
    u_itasca: { track: [
      { turn: 4, x: 16, y: 9, note: 'The last three. The Itasca is hit in a boiler, and drifts away.' },
      { turn: 7, x: 20, y: 11, note: 'With the dawn coming up, the Pinola and the Winona turn back.' },
    ] },
    u_mortar1: { track: [{ turn: 1, x: 18, y: 11, note: 'Keep up their fire on Fort Jackson while the fleet goes by.' }] },
    u_mortar2: { track: [{ turn: 1, x: 18, y: 12, note: 'Keep up their fire on Fort Jackson while the fleet goes by.' }] },

    // ---- Confederate ----
    c_jackson1: { track: [{ turn: 1, x: 13, y: 10, note: 'Opens fire at about 3:40, half blind in the smoke.' }] },
    c_jackson2: { track: [{ turn: 1, x: 14, y: 11, note: 'Fires on the ships as they come through the chain.' }] },
    c_jackson3: { track: [{ turn: 1, x: 11, y: 10, note: 'Fires from casemates that are knee-deep in water.' }] },
    c_philip1: { track: [{ turn: 1, x: 13, y: 4, note: 'Fires on the ships as they come through the chain.' }] },
    c_philip2: { track: [{ turn: 1, x: 10, y: 4, note: 'Trades broadsides with the ships as they pass.' }] },
    c_louisiana: { track: [{ turn: 1, x: 9, y: 4, note: 'Tied to the bank, with workmen still aboard. She may have fired no more than twelve shots. Her captain is mortally wounded.' }] },
    c_manassas: { lostOn: 8, track: [
      { turn: 2, x: 12, y: 7, note: 'Comes down to meet the fleet, and is fired on by both sides.' },
      { turn: 5, x: 11, y: 6, note: 'Rams the Mississippi, and then the Brooklyn.' },
      { turn: 7, x: 6, y: 6, note: 'Caught between two ships at dawn, she is run ashore and set on fire.' },
    ] },
    c_mcrae: { track: [
      { turn: 2, x: 8, y: 5, note: 'The first Union ships take her for one of their own.' },
      { turn: 5, x: 7, y: 5, note: 'Fights several ships at once. Lieutenant Huger, once an officer of the Iroquois, is mortally wounded.' },
    ] },
    c_mosher: { lostOn: 6, track: [
      { turn: 1, x: 12, y: 6, note: 'Waits with a fire raft.' },
      { turn: 4, x: 11, y: 6, note: 'Pushes the burning raft against the Hartford, and is sunk by her broadside.' },
    ] },
    c_moore: { lostOn: 10, track: [
      { turn: 1, x: 4, y: 4, note: 'Gets under way, and sinks a tug of her own side in doing it.' },
      { turn: 5, x: 3, y: 4, note: 'Chases the Varuna, showing Union lights.' },
      { turn: 7, x: 2, y: 4, note: 'Fires through her own bow, and rams the Varuna twice.' },
      { turn: 10, x: 2, y: 5, note: 'With most of her crew killed or wounded, she is run ashore and burned.' },
    ] },
    c_stonewall: { lostOn: 10, track: [
      { turn: 1, x: 2, y: 4, note: 'Waits upriver.' },
      { turn: 8, x: 1, y: 3, note: 'Rams the Varuna as she is sinking, and is driven ashore and burned.' },
    ] },
    c_defense: { uncertain: true, lostOn: 9, track: [{ turn: 1, x: 3, y: 6, note: 'The rest of the River Defense Fleet does very little. Most of its boats are burned by their own crews.' }] },
  },
};
