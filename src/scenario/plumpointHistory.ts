// Where each boat really went at Plum Point Bend, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are
// approximations. Historians differ on the hour and on some of the ramming. Main source: Wikipedia's "Battle of
// Plum Point Bend".

import type { ScenarioHistory } from '../engine/types';

const T = (turn: number, x: number, y: number, note: string) => ({ turn, x, y, note });

export const PLUM_POINT_HISTORY: ScenarioHistory = {
  times: ['6:30 AM', '6:40 AM', '6:50 AM', '7 AM', '7:10 AM', '7:20 AM', '7:30 AM', '7:40 AM', '8 AM', '8:30 AM'],
  ending: { turn: 7, winner: 'confederate', detail: 'The Cincinnati and the Mound City are on the bottom, and the rams go back to Fort Pillow.' },
  units: {
    u_cincinnati: { track: [T(1, 10, 5, 'Guards the mortar boat, with her fires low and her crew scrubbing the deck.'), T(3, 10, 4, 'Rammed three times. Commander Stembel is badly wounded by a sharpshooter.'), T(6, 11, 4, 'Towed toward the shore, she sinks in eleven feet of water.')] },
    u_mortar16: { track: [T(1, 9, 6, 'Throws shells into Fort Pillow, and then at the rams. Hit twice, and nobody hurt.')] },
    u_moundcity: { track: [T(1, 6, 3, 'Comes down as soon as she has steam.'), T(3, 9, 5, 'Fires on the rams around the Cincinnati.'), T(5, 7, 5, 'The Van Dorn nearly tears off her bow. Kilty runs her onto the shoal, where she sinks.')] },
    u_carondelet: { track: [T(1, 5, 3, 'Goes to help without waiting for a signal.'), T(3, 9, 4, 'A shot through the steam pipes puts the General Price out of the fight.'), T(6, 12, 6, 'Follows the rams, but stops short of the batteries.')] },
    u_benton: { track: [T(2, 6, 2, 'The flagship comes down with Davis aboard.'), T(4, 10, 5, 'Fires on the rams at close range.'), T(6, 12, 5, 'Follows them toward the fort.')] },
    u_pittsburgh: { track: [T(3, 5, 1, 'Still getting up steam.'), T(5, 10, 3, 'Takes the Cincinnati in tow, too late.')] },
    u_stlouis: { track: [T(5, 6, 1, 'Arrives when it is over.'), T(7, 7, 4, 'Helps the Mound City.')] },
    u_cairo: { track: [T(5, 4, 1, 'Last to get up steam.'), T(7, 6, 5, 'Helps the Mound City.')] },
    c_bragg: { track: [T(1, 14, 7, 'Far ahead of the others.'), T(2, 11, 5, 'Rams the Cincinnati and sticks fast. A shot cuts her tiller rope.'), T(3, 14, 8, 'Drifts away down the river, out of the fight.')] },
    c_price: { track: [T(1, 15, 7, 'Second in line.'), T(3, 11, 4, 'Rams the Cincinnati, and carries off her rudder.'), T(5, 15, 9, 'Her steam pipes are shot through.')] },
    c_sumter: { track: [T(1, 16, 8, 'Third in line.'), T(3, 10, 6, 'Rams the Cincinnati in the stern, and offers her surrender. Refused.'), T(6, 17, 10, 'Back to the fort.')] },
    c_vandorn: { track: [T(1, 17, 9, 'Fourth in line.'), T(4, 8, 5, 'Passes the mortar boat and rams the Mound City. Runs aground for a moment.'), T(6, 17, 11, 'Back to the fort. Fulkerson is wounded.')] },
    c_thompson: { track: [T(2, 15, 9, 'Among the last boats.'), T(4, 13, 6, 'Trades shots with the Carondelet and the Benton.'), T(6, 16, 12, 'Back to the fort.')] },
    c_lovell: { uncertain: true, track: [T(2, 16, 9, 'Among the last boats.'), T(4, 14, 6, 'Trades shots with the ironclads.'), T(6, 18, 12, 'Back to the fort.')] },
    c_beauregard: { uncertain: true, track: [T(2, 15, 10, 'Among the last boats.'), T(4, 14, 7, 'Trades shots with the ironclads.'), T(6, 16, 13, 'Back to the fort.')] },
    c_rebel: { track: [T(2, 16, 11, "Montgomery's boat, behind the others."), T(4, 13, 7, 'Comes up under fire. Whether she tried to ram the Mound City is disputed.'), T(6, 17, 13, 'Gives the order to withdraw.')] },
    c_upper: { track: [T(1, 20, 10, 'Too far away to help.')] },
    c_lower: { track: [T(1, 20, 12, 'Too far away to help.')] },
  },
};
