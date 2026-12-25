// Where each unit really went at Malvern Hill, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main source: Wikipedia's "Battle of Malvern Hill" and its map. The Union line hardly moved. Of the Confederate brigades, those that
// went in piece by piece are only roughly placed. Those are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const MALVERN_HILL_HISTORY: ScenarioHistory = {
  times: ['July 1, 1 PM', '2:30 PM', '3:30 PM', '4 PM', '5:30 PM', '6 PM', '6:30 PM', '7 PM', '7:30 PM', '8 PM', '8:30 PM', '9 PM'],
  units: {
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 7, y: 1, note: 'Behind Magruder\'s men.' },
      { turn: 8, x: 7, y: 3, note: 'Will be at it all night, and all the next day.' },
    ] },
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 9, y: 11, note: 'At the Malvern house.' },
      { turn: 11, x: 11, y: 12, note: 'Starts for Harrison\'s Landing in the rain.' },
    ] },
    u_signal: { track: [
      { turn: 1, x: 9, y: 9, note: 'Signals the gunboats by flag where their shells are falling. Some of them have been falling on friends.' },
    ] },
    u_warren: { track: [
      { turn: 1, x: 3, y: 9, note: 'In the low ground on the far left, watching the river road.' },
    ] },
    u_buchanan: { track: [
      { turn: 1, x: 5, y: 8, note: 'The regulars, on the left of the line.' },
    ] },
    u_lovell: { track: [
      { turn: 1, x: 5, y: 10, note: 'The regulars, in the second line.' },
    ] },
    u_griffin: { track: [
      { turn: 1, x: 8, y: 8, note: 'In front, by the Crew house, with the guns of the whole line in his charge.' },
    ] },
    u_martindale: { track: [
      { turn: 1, x: 7, y: 9, note: 'Behind Griffin.' },
      { turn: 7, x: 8, y: 9, note: 'Up into the line.' },
    ] },
    u_butterfield: { track: [
      { turn: 1, x: 10, y: 9, note: 'Behind the guns.' },
      { turn: 7, x: 10, y: 8, note: 'Into the line, and an hour of firing with Barksdale.' },
    ] },
    u_berdan: { track: [
      { turn: 1, x: 8, y: 6, note: 'Out in front as skirmishers.' },
      { turn: 5, x: 7, y: 8, note: 'Back, to clear the way for the guns.' },
    ] },
    u_ames: { track: [
      { turn: 1, x: 9, y: 8, note: 'In the middle of the line. Fires more than a thousand rounds.' },
    ] },
    u_weeden: { uncertain: true, track: [
      { turn: 1, x: 6, y: 8, note: 'On the left of the guns.' },
    ] },
    u_howe: { track: [
      { turn: 1, x: 14, y: 8, note: 'On the right of Couch, near the West house.' },
    ] },
    u_abercrombie: { track: [
      { turn: 1, x: 13, y: 8, note: "In Couch's center." },
    ] },
    u_palmer: { track: [
      { turn: 1, x: 11, y: 8, note: 'Beside the road.' },
    ] },
    u_kingsbury: { track: [
      { turn: 1, x: 12, y: 8, note: 'East of the road.' },
    ] },
    u_tyler: { track: [
      { turn: 1, x: 10, y: 10, note: 'The heavy guns, by the Malvern house.' },
    ] },
    u_aroostook: { uncertain: true, track: [
      { turn: 1, x: 7, y: 13, note: 'In the James. Fires over the hill at people it cannot see.' },
    ] },
    u_galena: { uncertain: true, track: [
      { turn: 4, x: 20, y: 13, note: "Back from Harrison's Landing with General McClellan." },
      { turn: 5, x: 14, y: 13, note: 'Fires over the hill.' },
    ] },
    u_caldwell: { track: [
      { turn: 7, x: 13, y: 10, note: "Up from Sumner's corps to help Couch." },
      { turn: 8, x: 13, y: 9, note: 'In the line.' },
    ] },
    u_meagher: { track: [
      { turn: 9, x: 10, y: 11, note: "Up from Sumner's corps." },
      { turn: 10, x: 9, y: 9, note: 'Into the line at dusk, hand to hand.' },
    ] },
    u_sickles: { track: [
      { turn: 9, x: 12, y: 11, note: "Up from Heintzelman's corps." },
      { turn: 10, x: 12, y: 9, note: "Relieves Couch's men. Meets Kershaw's South Carolinians." },
    ] },
    c_armistead: { track: [
      { turn: 1, x: 8, y: 3, note: 'In the edge of the woods, waiting to see what the guns can do.' },
      { turn: 3, x: 7, y: 6, note: 'Drives off the skirmishers, and is stuck in a hollow on the slope.' },
    ] },
    c_wright: { track: [
      { turn: 1, x: 6, y: 2, note: 'In the woods.' },
      { turn: 5, x: 6, y: 6, note: 'Up to a hollow on the right of Armistead, and no farther.' },
    ] },
    c_pegram: { track: [
      { turn: 1, x: 7, y: 3, note: 'One battery at a time against the whole hill.' },
      { turn: 4, x: 7, y: 2, note: 'Wrecked.' },
    ] },
    c_mahone: { track: [
      { turn: 4, x: 6, y: 1, note: 'Up behind Wright.' },
      { turn: 5, x: 5, y: 6, note: 'Forward with Wright.' },
      { turn: 7, x: 5, y: 4, note: 'Driven back.' },
    ] },
    c_cobb: { track: [
      { turn: 4, x: 5, y: 1, note: "The first of Magruder's men." },
      { turn: 6, x: 8, y: 5, note: 'Up behind Armistead.' },
    ] },
    c_barksdale: { track: [
      { turn: 6, x: 7, y: 2, note: 'Out of the woods.' },
      { turn: 7, x: 9, y: 6, note: 'A long way up the hill, for more than an hour.' },
    ] },
    c_gtanderson: { uncertain: true, track: [
      { turn: 6, x: 5, y: 1, note: 'Out of the woods, and in two pieces.' },
      { turn: 8, x: 6, y: 5, note: 'To the foot of the hill, and back.' },
    ] },
    c_toombs: { uncertain: true, track: [
      { turn: 6, x: 7, y: 1, note: 'Lost in the woods.' },
      { turn: 7, x: 10, y: 5, note: 'Forward in bits, some of them led by Magruder himself.' },
      { turn: 9, x: 9, y: 4, note: 'Back.' },
    ] },
    c_ransom: { track: [
      { turn: 8, x: 3, y: 1, note: "Comes at last, with Huger's leave." },
      { turn: 9, x: 3, y: 5, note: 'Around to the right.' },
      { turn: 10, x: 4, y: 7, note: 'Closer to the guns than anybody, in the dark.' },
      { turn: 12, x: 3, y: 4, note: 'Back.' },
    ] },
    c_semmes: { track: [
      { turn: 8, x: 6, y: 1, note: 'Sent up by Lee.' },
      { turn: 9, x: 8, y: 6, note: 'The last charge west of the road.' },
      { turn: 11, x: 8, y: 4, note: 'Back.' },
    ] },
    c_kershaw: { track: [
      { turn: 8, x: 7, y: 1, note: 'Sent up by Lee.' },
      { turn: 9, x: 10, y: 4, note: 'Under fire from both sides.' },
      { turn: 10, x: 10, y: 6, note: 'Reaches the line in places.' },
      { turn: 12, x: 9, y: 3, note: 'Back.' },
    ] },
    c_gordon: { track: [
      { turn: 1, x: 10, y: 2, note: 'Building huts for the night.' },
      { turn: 6, x: 10, y: 5, note: 'Out of the woods beside the road.' },
      { turn: 7, x: 10, y: 6, note: 'Within two hundred yards of the guns.' },
      { turn: 9, x: 10, y: 3, note: 'Back.' },
    ] },
    c_tew: { track: [
      { turn: 1, x: 12, y: 1, note: 'Waiting.' },
      { turn: 6, x: 11, y: 5, note: 'Forward.' },
      { turn: 7, x: 12, y: 6, note: 'Halfway up.' },
      { turn: 9, x: 12, y: 3, note: 'Back.' },
    ] },
    c_garland: { track: [
      { turn: 1, x: 13, y: 2, note: 'Waiting.' },
      { turn: 6, x: 13, y: 5, note: 'Forward.' },
      { turn: 7, x: 13, y: 6, note: 'Lies down in the open.' },
      { turn: 9, x: 13, y: 3, note: 'Back.' },
    ] },
    c_colquitt: { track: [
      { turn: 1, x: 14, y: 1, note: 'Waiting.' },
      { turn: 6, x: 14, y: 5, note: 'Forward.' },
      { turn: 9, x: 14, y: 2, note: 'Back.' },
    ] },
    c_ripley: { track: [
      { turn: 1, x: 12, y: 3, note: 'Waiting.' },
      { turn: 6, x: 14, y: 6, note: 'Forward.' },
      { turn: 8, x: 15, y: 4, note: 'Back.' },
    ] },
    c_poague: { track: [
      { turn: 1, x: 16, y: 3, note: "In Poindexter's wheat, against more than thirty guns." },
      { turn: 6, x: 16, y: 2, note: 'Out of the fight.' },
    ] },
    c_trimble: { track: [
      { turn: 9, x: 12, y: 1, note: 'Through the crowds coming back.' },
      { turn: 10, x: 14, y: 3, note: 'Ready to charge. General Jackson advises against it.' },
    ] },
    c_lawton: { track: [
      { turn: 9, x: 11, y: 1, note: 'Through the woods, in the dark.' },
      { turn: 10, x: 12, y: 4, note: 'To the edge of the fields.' },
    ] },
    c_winder: { track: [
      { turn: 9, x: 10, y: 1, note: 'Through the woods, in the dark.' },
      { turn: 10, x: 11, y: 5, note: 'To the edge of the fields. A hundred men lost for nothing.' },
    ] },
  },
  ending: { turn: 12, winner: 'union', detail: 'Not one Confederate brigade has reached the guns. In the night McClellan marches away from the hill anyway.' },
};
