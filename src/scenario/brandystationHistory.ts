// Where each unit really went at Brandy Station, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map. Few clock times
// are known for the day, so most tracks follow the order of events rather than
// the hour.
//
// Main sources: Wikipedia's "Battle of Brandy Station" and the American Battlefield
// Trust. Tracks marked `uncertain` follow their division's story along a guessed path.

import type { ScenarioHistory } from '../engine/types';

export const BRANDY_STATION_HISTORY: ScenarioHistory = {
  times: [
    '4:30 AM', '5:30 AM', '6:30 AM', '7:30 AM', '8:30 AM', '9:30 AM', '10:30 AM',
    '11:30 AM', '12:30 PM', '1:30 PM', '2:30 PM', '3:30 PM', '4:30 PM', '5:30 PM',
  ],
  units: {
    u_ambulance: { uncertain: true, track: [{ turn: 1, x: 9, y: 0, note: 'North of the ford, out of the way of the horses.' }] },
    c_ambulance: { uncertain: true, track: [{ turn: 1, x: 9, y: 6, note: "Behind Fleetwood Hill, by Stuart's headquarters." }] },
    c_signal: { uncertain: true, track: [
      { turn: 1, x: 11, y: 6, note: 'At Stuart\'s headquarters. By noon it is the most wanted hill in Virginia.' },
    ] },
    // ---- Union: Buford's wing ----
    u_davis: { track: [
      { turn: 1, x: 12, y: 2, note: 'Crosses Beverly\'s Ford in the fog and surprises the Confederate pickets.' },
      { turn: 2, x: 12, y: 2, note: 'Colonel Davis is killed leading a charge at a bend in the road. The brigade fights on.' },
      { turn: 5, x: 11, y: 3, note: 'Pushes west of the road, toward Yew Ridge.' },
      { turn: 10, x: 10, y: 3, note: 'With Buford against Rooney Lee on Yew Ridge.' },
      { turn: 13, x: 12, y: 2, note: 'Falls back to the ford.' },
      { turn: 14, x: 12, y: 0, note: 'Back over the river near sunset.' },
    ] },
    u_devin: { track: [
      { turn: 1, x: 12, y: 0, note: 'Waits to follow Davis over the ford.' },
      { turn: 2, x: 11, y: 2, note: 'Over the river, forming beside the road.' },
      { turn: 4, x: 11, y: 3, note: 'Fights in front of St. James Church.' },
      { turn: 9, x: 10, y: 4, note: 'Attacks Yew Ridge and the stone wall.' },
      { turn: 13, x: 11, y: 2, note: 'Covers the withdrawal.' },
      { turn: 14, x: 11, y: 0, note: 'Back over the river.' },
    ] },
    u_whiting: { track: [
      { turn: 1, x: 13, y: 0, note: 'In reserve on the north bank.' },
      { turn: 3, x: 13, y: 3, note: 'Crosses and forms near the woods by the road.' },
      { turn: 4, x: 13, y: 4, note: 'The 6th Pennsylvania charges the guns at St. James Church, and is cut up.' },
      { turn: 6, x: 13, y: 3, note: 'Rallies by the woods.' },
      { turn: 13, x: 12, y: 2, note: 'Falls back to the ford.' },
      { turn: 14, x: 13, y: 0, note: 'Back over the river.' },
    ] },
    u_ames: { track: [
      { turn: 2, x: 12, y: 2, note: 'The infantry wades the ford.' },
      { turn: 3, x: 13, y: 3, note: 'Holds the woods along the ford road.' },
      { turn: 13, x: 12, y: 2, note: 'Guards the ford while the cavalry crosses back.' },
      { turn: 14, x: 12, y: 0, note: 'The last over the river.' },
    ] },
    u_robertson: { track: [
      { turn: 2, x: 12, y: 2, note: 'The guns cross behind the infantry.' },
      { turn: 3, x: 12, y: 3, note: 'In action along the ford road.' },
      { turn: 14, x: 14, y: 0, note: 'Back over the river.' },
    ] },
    // ---- Union: Gregg's wing ----
    u_wyndham: { track: [
      { turn: 1, x: 21, y: 11, note: 'Gathering scattered units at Kelly\'s Ford costs two hours.' },
      { turn: 3, x: 18, y: 12, note: 'Over Kelly\'s Ford.' },
      { turn: 5, x: 15, y: 12, note: 'Rides around Robertson by an unguarded road.' },
      { turn: 7, x: 12, y: 9, note: 'Reaches Brandy Station about 11 o\'clock, behind Stuart.' },
      { turn: 8, x: 11, y: 8, note: 'Charges up Fleetwood Hill.' },
      { turn: 10, x: 13, y: 10, note: 'Driven off the hill by Jones and Hampton.' },
      { turn: 13, x: 18, y: 12, note: 'Falls back toward Kelly\'s Ford.' },
    ] },
    u_kilpatrick: { track: [
      { turn: 1, x: 20, y: 11, note: 'Waits at Kelly\'s Ford.' },
      { turn: 3, x: 18, y: 12, note: 'Over the ford, behind Wyndham.' },
      { turn: 6, x: 14, y: 12, note: 'Follows the roundabout road.' },
      { turn: 8, x: 12, y: 8, note: 'Attacks the southern end and the eastern slope of Fleetwood Hill.' },
      { turn: 9, x: 12, y: 8, note: 'Meets Hampton\'s brigade, just arrived. Charge and countercharge.' },
      { turn: 10, x: 14, y: 10, note: 'The Confederates take the hill for the last time.' },
      { turn: 13, x: 18, y: 11, note: 'Falls back toward Kelly\'s Ford.' },
    ] },
    u_martin: { track: [
      { turn: 3, x: 18, y: 12, note: 'Crosses with Gregg.' },
      { turn: 7, x: 13, y: 9, note: 'Unlimbers near the station.' },
      { turn: 10, x: 13, y: 9, note: 'Overrun: three guns lost, and 30 of 36 gunners killed, wounded or taken.' },
      { turn: 12, x: 18, y: 12, note: 'What is left goes back with Gregg.' },
    ] },
    u_cesnola: { uncertain: true, track: [
      { turn: 1, x: 20, y: 13, note: 'Duffié\'s division gets lost on the way to Kelly\'s Ford.' },
      { turn: 3, x: 18, y: 12, note: 'Over the ford at last.' },
      { turn: 5, x: 12, y: 12, note: 'Heads west for Stevensburg, as ordered.' },
      { turn: 7, x: 10, y: 12, note: 'Held up near Stevensburg by two Confederate regiments.' },
      { turn: 10, x: 13, y: 11, note: 'Turns back for Brandy Station, too late to change anything.' },
      { turn: 13, x: 17, y: 12, note: 'Falls back toward Kelly\'s Ford.' },
    ] },
    u_igregg: { uncertain: true, track: [
      { turn: 1, x: 21, y: 13, note: 'Waits for the rest of Duffié\'s division.' },
      { turn: 3, x: 18, y: 12, note: 'Over Kelly\'s Ford.' },
      { turn: 5, x: 13, y: 12, note: 'Follows Duffié toward Stevensburg.' },
      { turn: 7, x: 11, y: 12, note: 'Fights near Stevensburg.' },
      { turn: 10, x: 14, y: 11, note: 'Rides back north, too late.' },
      { turn: 13, x: 18, y: 12, note: 'Falls back toward Kelly\'s Ford.' },
    ] },
    u_russell: { uncertain: true, track: [
      { turn: 3, x: 18, y: 12, note: 'The infantry crosses Kelly\'s Ford.' },
      { turn: 6, x: 17, y: 11, note: 'Follows slowly behind the cavalry.' },
      { turn: 13, x: 20, y: 12, note: 'Back over the ford.' },
    ] },

    // ---- Confederate ----
    c_jones: { track: [
      { turn: 1, x: 12, y: 3, note: 'Woken by the firing, many of the men only half dressed, the brigade rides for the ford road.' },
      { turn: 3, x: 12, y: 4, note: 'Holds the line by St. James Church.' },
      { turn: 8, x: 11, y: 6, note: 'Called back to Fleetwood Hill when Gregg appears behind the army.' },
      { turn: 10, x: 11, y: 7, note: 'Helps clear the hill.' },
    ] },
    c_beckham: { track: [
      { turn: 1, x: 13, y: 4, note: 'Gunners swing one or two pieces round and fire, so that the rest can get away.' },
      { turn: 2, x: 12, y: 5, note: 'Forms on two knolls by St. James Church.' },
      { turn: 9, x: 11, y: 6, note: 'Shifts guns toward Fleetwood Hill.' },
    ] },
    c_whflee: { track: [
      { turn: 1, x: 9, y: 4, note: 'Holds Yew Ridge, with dismounted men behind a stone wall.' },
      { turn: 11, x: 10, y: 6, note: 'Rooney Lee is badly wounded. The brigade falls back to the north end of Fleetwood Hill.' },
    ] },
    c_hampton: { track: [
      { turn: 1, x: 10, y: 9, note: 'In camp near Brandy Station.' },
      { turn: 2, x: 12, y: 6, note: 'Rides north and forms on the right of the guns at St. James Church.' },
      { turn: 8, x: 12, y: 8, note: 'Races back to Fleetwood Hill.' },
      { turn: 9, x: 11, y: 8, note: 'Arrives as Kilpatrick attacks, and takes the hill for good.' },
    ] },
    c_robertson: { uncertain: true, track: [
      { turn: 1, x: 16, y: 11, note: 'Blocks the direct road from Kelly\'s Ford.' },
      { turn: 7, x: 15, y: 11, note: 'Gregg goes around by another road. Robertson stays where he was put.' },
      { turn: 12, x: 14, y: 10, note: 'Follows the Union column as it falls back.' },
    ] },
    c_butler: { uncertain: true, track: [
      { turn: 1, x: 9, y: 12, note: 'Near Stevensburg, watching the roads.' },
      { turn: 7, x: 10, y: 12, note: 'Two regiments hold up Duffié\'s whole division.' },
      { turn: 10, x: 8, y: 12, note: 'Falls back through Stevensburg.' },
    ] },
    c_carter: { track: [
      { turn: 1, x: 11, y: 7, note: 'One howitzer, left behind on Fleetwood Hill for lack of ammunition.' },
      { turn: 7, x: 11, y: 7, note: 'With his last few shells, Carter holds up Gregg\'s advance while help is sent for.' },
      { turn: 9, x: 10, y: 7, note: 'Pulls back as the cavalry fights over the hill.' },
    ] },
    c_munford: { uncertain: true, track: [
      { turn: 6, x: 3, y: 4, note: 'Comes in from the west, slowly.' },
      { turn: 10, x: 8, y: 5, note: 'Joins Rooney Lee on Yew Ridge.' },
      { turn: 12, x: 9, y: 3, note: 'Presses Buford as he pulls back.' },
    ] },
  },
};
