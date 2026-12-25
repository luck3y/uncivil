// Where each unit really went at the Third Battle of Winchester on September 19, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations on a simplified map.
//
// Main source: Wikipedia's "Third Battle of Winchester". Those marked `uncertain` are partly a guess.

import type { ScenarioHistory } from '../engine/types';

export const THIRD_WINCHESTER_HISTORY: ScenarioHistory = {
  times: ['11:40 AM', '12:10 PM', '12:45 PM', '1:15 PM', '2 PM', '2:45 PM', '3:15 PM', '4 PM', '4:30 PM', '5 PM', '6 PM'],
  units: {
    u_dupont: { uncertain: true, track: [
      { turn: 5, x: 19, y: 3, note: 'With Crook\'s corps.' },
      { turn: 7, x: 14, y: 3, note: 'Eighteen guns beside Red Bud Run, firing over the water.' },
    ] },
    u_tompkins: { uncertain: true, track: [
      { turn: 1, x: 16, y: 9, note: 'Follows the infantry up the Berryville Pike.' },
    ] },
    c_pegram: { uncertain: true, track: [
      { turn: 1, x: 11, y: 8, note: 'Across the Berryville Pike.' },
    ] },
    c_nelson: { uncertain: true, track: [
      { turn: 1, x: 9, y: 9, note: 'Six guns on the hill behind Ramseur.' },
    ] },
    c_braxton: { uncertain: true, track: [
      { turn: 1, x: 10, y: 6, note: 'Seven guns with no infantry around them stop a whole Union division with canister.' },
    ] },
    c_cook: { uncertain: true, track: [
      { turn: 1, x: 9, y: 7, note: 'With Rodes\'s counterattack.' },
    ] },
    c_breathed: { uncertain: true, track: [
      { turn: 1, x: 12, y: 2, note: 'North of Red Bud Run, firing into the side of the Union attack.' },
    ] },
    c_bjohnson: { uncertain: true, track: [
      { turn: 1, x: 11, y: 13, note: 'Holds the Senseny Road side against Wilson.' },
    ] },
    u_horse: { uncertain: true, track: [
      { turn: 8, x: 6, y: 1, note: 'Down the Martinsburg Pike with Merritt.' },
      { turn: 10, x: 5, y: 4, note: 'Unlimbers in front of Fort Collier.' },
    ] },
    u_wheaton: { track: [{ turn: 1, x: 13, y: 11, note: 'Forward on the left of the pike, under fire from two sides.' }, { turn: 3, x: 15, y: 10, note: 'Back with the rest.' }, { turn: 8, x: 9, y: 10, note: 'Forward again.' }, { turn: 10, x: 6, y: 10, note: 'Toward the town.' }], uncertain: true },
    u_warner: { track: [{ turn: 1, x: 13, y: 10, note: 'Forward on the left of the pike.' }, { turn: 3, x: 15, y: 9, note: 'Back with the rest.' }, { turn: 8, x: 9, y: 9, note: 'Forward again.' }, { turn: 10, x: 7, y: 9, note: 'Up to the redoubt.' }], uncertain: true },
    u_emerson: { track: [{ turn: 1, x: 12, y: 9, note: 'Follows the pike, which bends to the left. The gap opens on the right.' }, { turn: 3, x: 16, y: 9, note: 'Breaks, and rallies behind the line.' }, { turn: 9, x: 9, y: 8, note: 'Forward again.' }], uncertain: true },
    u_keifer: { track: [{ turn: 1, x: 12, y: 8, note: 'Gets ahead of everyone, past the Confederate flank and nearly up to the guns.' }, { turn: 3, x: 16, y: 8, note: 'Hit from the front and the right by Rodes, and routed.' }, { turn: 9, x: 9, y: 7, note: 'Forward again.' }] },
    u_edwards: { track: [{ turn: 1, x: 19, y: 9, note: 'In reserve.' }, { turn: 3, x: 14, y: 9, note: 'Into the gap. The 37th Massachusetts has repeating rifles. Russell is killed here.' }, { turn: 7, x: 11, y: 9, note: 'Pushes Grimes back.' }, { turn: 10, x: 6, y: 8, note: 'Over the east wall of the redoubt.' }] },
    u_upton: { track: [{ turn: 1, x: 19, y: 8, note: 'In reserve.' }, { turn: 3, x: 14, y: 8, note: 'Into the gap, and takes part of a North Carolina regiment, colonel and all.' }, { turn: 7, x: 11, y: 7, note: 'Forward beside Crook. Upton is hit in the leg, and will not leave.' }, { turn: 10, x: 6, y: 7, note: 'Up to the redoubt.' }] },
    u_sharpe: { track: [{ turn: 1, x: 14, y: 7, note: 'Forward with a gap on either side. Sharpe is wounded.' }, { turn: 2, x: 16, y: 7, note: 'Thrown back by Gordon.' }] },
    u_birge: { track: [{ turn: 1, x: 12, y: 6, note: 'Through the Second Woods and out at the far side, where seven guns are waiting in haystacks.' }, { turn: 2, x: 16, y: 6, note: 'Shot to pieces, and back to the First Woods.' }] },
    u_molineux: { track: [{ turn: 1, x: 13, y: 5, note: 'Behind Birge.' }, { turn: 2, x: 16, y: 5, note: 'Back to the First Woods, with 500 men lost.' }] },
    u_beal: { track: [{ turn: 1, x: 18, y: 6, note: 'In reserve.' }, { turn: 2, x: 15, y: 6, note: 'Stops the pursuit. The 114th New York loses 185 men.' }] },
    u_mcmillan: { track: [{ turn: 1, x: 18, y: 5, note: 'In reserve.' }, { turn: 2, x: 15, y: 7, note: 'Stops the pursuit.' }, { turn: 9, x: 9, y: 6, note: 'One regiment helps to turn Gordon out of the last line.' }] },
    u_mcintosh: { track: [{ turn: 1, x: 13, y: 13, note: 'Skirmishes on the Senseny Road. McIntosh loses a leg.' }, { turn: 10, x: 7, y: 14, note: 'Too late to cut the road south.' }] },
    u_chapman: { track: [{ turn: 1, x: 14, y: 14, note: 'Skirmishes on the Senseny Road.' }, { turn: 10, x: 6, y: 14, note: 'Too late to cut the road south.' }] },
    u_wells: { track: [{ turn: 5, x: 16, y: 6, note: 'Relieves the Nineteenth Corps in the woods.' }, { turn: 7, x: 11, y: 6, note: 'Charges across the Middle Field.' }, { turn: 10, x: 6, y: 6, note: 'Over the last stone wall.' }] },
    u_tharris: { track: [{ turn: 5, x: 16, y: 7, note: 'Relieves the Nineteenth Corps in the woods.' }, { turn: 7, x: 11, y: 7, note: 'Charges across the Middle Field.' }, { turn: 10, x: 7, y: 7, note: 'Up to the redoubt.' }] },
    u_hayes: { track: [{ turn: 5, x: 13, y: 3, note: 'Along the north side of the run.' }, { turn: 7, x: 9, y: 4, note: 'Through the swamp at the head of the run, with Hayes in front.' }, { turn: 10, x: 5, y: 7, note: 'Over the north wall of the redoubt.' }] },
    u_ddjohnson: { track: [{ turn: 5, x: 14, y: 3, note: 'Along the north side of the run.' }, { turn: 7, x: 10, y: 5, note: 'Through the swamp. Johnson is badly wounded.' }, { turn: 10, x: 6, y: 6, note: 'Up to the redoubt.' }] },
    u_custer: { track: [{ turn: 7, x: 5, y: 2, note: 'Down the pike at a walk, with the band.' }, { turn: 10, x: 5, y: 6, note: 'Charges the last line, and rides over it.' }] },
    u_devin: { track: [{ turn: 7, x: 7, y: 2, note: 'Breaks Patton\'s brigade, and takes three flags.' }, { turn: 10, x: 6, y: 5, note: 'Charges with Custer.' }] },
    u_lowell: { track: [{ turn: 7, x: 8, y: 2, note: 'Down beside the railroad.' }, { turn: 9, x: 4, y: 4, note: 'Takes Fort Collier and two guns.' }] },
    u_schoonmaker: { track: [{ turn: 7, x: 2, y: 1, note: 'West of the pike.' }, { turn: 8, x: 1, y: 3, note: 'Into the Star Fort, for which Schoonmaker gets the Medal of Honor.' }] },
    c_rdjohnston: { track: [{ turn: 1, x: 10, y: 9, note: 'Pushed back along the pike.' }, { turn: 3, x: 12, y: 9, note: 'Forward again with Rodes.' }, { turn: 8, x: 7, y: 10, note: 'Falls back to the edge of the town.' }] },
    c_godwin: { track: [{ turn: 1, x: 10, y: 10, note: 'Pushed back along the pike.' }, { turn: 3, x: 12, y: 10, note: 'Forward again.' }, { turn: 8, x: 7, y: 11, note: 'Falls back. Godwin is killed.' }] },
    c_atkinson: { track: [{ turn: 1, x: 13, y: 5, note: 'Counterattacks through the woods.' }, { turn: 7, x: 8, y: 6, note: 'Hit from two sides by Crook, and driven out.' }] },
    c_terry: { track: [{ turn: 1, x: 13, y: 6, note: 'Counterattacks through the woods.' }, { turn: 7, x: 7, y: 6, note: 'Back to a stone wall.' }] },
    c_york: { track: [{ turn: 1, x: 13, y: 7, note: 'Counterattacks. York loses an arm.' }, { turn: 7, x: 7, y: 7, note: 'Back to a stone wall.' }] },
    c_battle: { track: [{ turn: 2, x: 13, y: 8, note: 'Into the gap between the two corps. Rodes is killed as they start.' }, { turn: 4, x: 11, y: 7, note: 'Stopped by Russell.' }, { turn: 8, x: 6, y: 7, note: 'Back to the redoubt, in disorder.' }] },
    c_grimes: { track: [{ turn: 2, x: 13, y: 9, note: 'Into the gap.' }, { turn: 4, x: 11, y: 8, note: 'Stopped by Russell.' }, { turn: 8, x: 6, y: 8, note: 'Back to the redoubt.' }] },
    c_wickham: { track: [{ turn: 1, x: 12, y: 3, note: 'Guards the horse artillery north of the run.' }, { turn: 4, x: 11, y: 13, note: 'Sent to the other end of the line.' }, { turn: 8, x: 2, y: 5, note: 'And back again, to the old forts west of the town.' }] },
    c_patton: { track: [{ turn: 5, x: 7, y: 3, note: 'Down the railroad from the north.' }, { turn: 7, x: 8, y: 5, note: 'Behind a stone wall, facing Hayes. Ridden down by Devin. Patton is mortally wounded in the town.' }], uncertain: true },
    c_forsberg: { track: [{ turn: 5, x: 5, y: 6, note: 'Guards the pike north of the town.' }, { turn: 10, x: 5, y: 7, note: 'Fires one volley, and is ridden down by Custer.' }] },
    c_payne: { track: [{ turn: 5, x: 4, y: 3, note: 'Fights Merritt on the pike.' }, { turn: 9, x: 3, y: 6, note: 'Driven into the town.' }] },
  },
};
