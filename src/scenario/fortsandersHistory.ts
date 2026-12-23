// Where each unit really went at Fort Sanders on the morning of November 29, 1863, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations. Main sources:
// Lieutenant Benjamin's report, and Wikipedia's "Battle of Fort Sanders". The attack went in as one crowded column, and the prisoners in the
// ditch came from eleven regiments, so tracks marked `uncertain` are a guess at who was next to whom.

import type { ScenarioHistory } from '../engine/types';

export const FORT_SANDERS_HISTORY: ScenarioHistory = {
  times: [
    'November 29, 6:30 AM', 'November 29, 6:40 AM', 'November 29, 6:45 AM', 'November 29, 6:50 AM', 'November 29, 6:55 AM', 'November 29, 7 AM',
    'November 29, 7:05 AM', 'November 29, 7:10 AM', 'November 29, 7:15 AM', 'November 29, 7:20 AM', 'November 29, 7:30 AM',
  ],
  ending: { turn: 11, winner: 'union', detail: 'Longstreet has called off the attack. Two hundred and fifty men in the ditch have surrendered.' },
  units: {
    // ---- Confederate: Wofford's brigade ----
    c_16ga: { track: [
      { turn: 1, x: 8, y: 3, note: 'Over the crest at a run, and into the wire.' },
      { turn: 3, x: 8, y: 4, note: 'In the ditch. Its flag is one of three that reach the top of the wall. Colonel Thomas is killed.' },
      { turn: 8, x: 7, y: 1, note: 'Those who can get out go back to the ridge.' },
    ] },
    c_18ga: { track: [
      { turn: 1, x: 9, y: 3, note: 'Colonel Ruff leads the brigade, because Wofford has gone home to bury his daughter.' },
      { turn: 3, x: 9, y: 4, note: 'Ruff is killed at the ditch.' },
      { turn: 8, x: 9, y: 1, note: 'Falls back.' },
    ] },
    c_phillips: { uncertain: true, track: [
      { turn: 1, x: 10, y: 2, note: 'Comes on behind.' },
      { turn: 4, x: 10, y: 4, note: 'Crowded into the same ditch.' },
      { turn: 8, x: 10, y: 1, note: 'Falls back.' },
    ] },
    c_cobb: { uncertain: true, track: [
      { turn: 1, x: 7, y: 2, note: 'Toward the corner of the fort.' },
      { turn: 4, x: 7, y: 4, note: 'Crowded into the same ditch.' },
      { turn: 8, x: 6, y: 1, note: 'Falls back.' },
    ] },
    c_3gass: { track: [
      { turn: 1, x: 6, y: 2, note: 'Took the rifle pits in the night, and fires at anything that shows over the wall.' },
    ] },
    // ---- Confederate: Humphreys's brigade ----
    c_13ms: { track: [
      { turn: 1, x: 5, y: 5, note: 'Through the wire, from the northwest.' },
      { turn: 3, x: 6, y: 5, note: 'Climbs on one another\'s shoulders. Its flag reaches the top, and Colonel McElroy is killed there.' },
      { turn: 8, x: 3, y: 5, note: 'Falls back.' },
    ] },
    c_17ms: { track: [
      { turn: 1, x: 5, y: 6, note: 'Beside the 13th.' },
      { turn: 3, x: 6, y: 6, note: 'The third flag on the wall. Colonel Fiser loses an arm.' },
      { turn: 8, x: 3, y: 6, note: 'Falls back.' },
    ] },
    c_18ms: { uncertain: true, track: [
      { turn: 1, x: 4, y: 5, note: 'Follows the 13th.' },
      { turn: 4, x: 5, y: 4, note: 'Stops at the edge of the ditch, which is full.' },
      { turn: 8, x: 2, y: 5, note: 'Falls back.' },
    ] },
    c_21ms: { uncertain: true, track: [
      { turn: 1, x: 4, y: 7, note: 'Follows the 17th.' },
      { turn: 4, x: 5, y: 7, note: 'Fires at the wall from the edge.' },
      { turn: 8, x: 2, y: 7, note: 'Falls back.' },
    ] },
    c_parker: { track: [{ turn: 1, x: 4, y: 1, note: 'Fires for twenty minutes, and then has to stop for fear of hitting its own men.' }] },
    c_moody: { track: [{ turn: 1, x: 1, y: 8, note: 'The same, from the west.' }] },
    // ---- Confederate: Bryan's brigade ----
    c_51ga: { track: [
      { turn: 3, x: 6, y: 2, note: 'Second column. It has nowhere to go but the same ditch.' },
      { turn: 5, x: 8, y: 4, note: 'Sergeant Judge of the 79th New York takes its flag off the wall.' },
      { turn: 8, x: 5, y: 1, note: 'Falls back.' },
    ] },
    c_53ga: { track: [
      { turn: 3, x: 7, y: 2, note: 'Second column.' },
      { turn: 5, x: 9, y: 3, note: 'Colonel Simms is wounded.' },
      { turn: 8, x: 6, y: 0, note: 'Falls back.' },
    ] },
    c_10ga: { uncertain: true, track: [
      { turn: 3, x: 3, y: 7, note: 'In support, behind the Mississippians.' },
      { turn: 5, x: 5, y: 8, note: 'Up to the edge of the ditch.' },
      { turn: 8, x: 1, y: 6, note: 'Falls back.' },
    ] },
    // ---- Confederate: Anderson's brigade ----
    c_8ga: { track: [
      { turn: 5, x: 11, y: 2, note: 'Sent at the lines east of the fort, but drifts to the right, and comes up against the fort as well.' },
      { turn: 7, x: 11, y: 4, note: 'Into the ditch, when most of the others are leaving it.' },
      { turn: 9, x: 11, y: 0, note: 'Falls back. This part of the attack was a mistake: it had been called off.' },
    ] },
    c_11ga: { uncertain: true, track: [
      { turn: 5, x: 12, y: 2, note: 'The same.' },
      { turn: 7, x: 12, y: 3, note: 'Comes up to the ditch.' },
      { turn: 9, x: 12, y: 0, note: 'Falls back.' },
    ] },
    c_59ga: { uncertain: true, track: [
      { turn: 5, x: 13, y: 2, note: 'The same.' },
      { turn: 9, x: 13, y: 0, note: 'Falls back.' },
    ] },
    // ---- Union ----
    u_79right: { track: [{ turn: 1, x: 8, y: 5, note: 'Lies against the wall in silence, and shoots only at whoever climbs on top.' }] },
    u_79left: { track: [{ turn: 1, x: 7, y: 7, note: 'The same. A hundred and twenty-five men hold the whole fort when the attack begins.' }] },
    u_benjamin: { track: [{ turn: 1, x: 7, y: 5, note: 'Three loads of canister at ten yards. Benjamin throws lit shells into the ditch.' }] },
    u_buckley: { track: [{ turn: 1, x: 10, y: 5, note: 'Fires along the ditch, from one end to the other.' }] },
    u_17mi: { track: [{ turn: 1, x: 9, y: 7, note: 'Four companies, waiting inside.' }, { turn: 2, x: 9, y: 5, note: 'Posted wherever the attack is worst.' }] },
    u_2mi: { uncertain: true, track: [{ turn: 1, x: 7, y: 9, note: 'On the south side of the fort. It lost a third of its men in a sortie five days ago.' }] },
    u_100pa: { track: [{ turn: 1, x: 14, y: 5, note: 'In the rifle pits, firing across the front of the fort.' }] },
    u_11nh: { uncertain: true, track: [{ turn: 1, x: 11, y: 11, note: 'On the left of the fort, close enough to see everything.' }] },
    u_poe: { track: [{ turn: 1, x: 13, y: 7, note: 'Has worked on the lines night and day for two weeks.' }] },
    u_29ma: { track: [{ turn: 4, x: 10, y: 8, note: 'Two companies go into the fort in the middle of the fight.' }] },
    u_20mi: { uncertain: true, track: [{ turn: 6, x: 11, y: 8, note: 'Comes up to help. By now there is not much to do.' }] },
  },
};
