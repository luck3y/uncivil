// Where each division and brigade really was at Williamsport, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are approximations. The two armies
// looked at each other's trenches for two days, and Lee's left in the night: Longstreet and Hill by the bridge, Ewell by the ford. The
// order of the divisions on the road is partly guesswork. Main source: Wikipedia's "Retreat from Gettysburg" and "Battle of Williamsport".

import type { ScenarioHistory } from '../engine/types';

const T = (turn: number, x: number, y: number, note: string) => ({ turn, x, y, note });
const lay = (turn: number, x: number, at: number, note: string, y = 11) => ({ ...T(turn, x, y, note), lays: { x: at, y } });

export const WILLIAMSPORT_HISTORY: ScenarioHistory = {
  times: ['July 12, noon', '4 PM', '7 PM', 'July 13, 5 AM', '7 AM', '9 AM', 'Noon', '2 PM', '4 PM', '6 PM', '9 PM', 'Midnight', 'July 14, 3 AM', '7 AM', '11 AM'],
  ending: { turn: 15, winner: 'confederate', detail: "About noon on July 14: the bridge is cut loose, and Lee's army is in Virginia." },
  units: {
    c_harman: { uncertain: true, track: [lay(1, 7, 6, 'A landing for the ferry.', 3), lay(3, 6, 5, 'Boats out of torn-down warehouses, floated down to Falling Waters.', 3), T(5, 7, 2, 'Keeps the ferry going.'), T(13, 0, 3, 'In Virginia.')] },
    c_engineers: { uncertain: true, track: [lay(1, 6, 5, 'Lays a bridge on the boats.'), lay(2, 5, 4, 'Boat by boat over the river.'), lay(4, 4, 3, 'Half way.'), lay(6, 3, 2, 'The far bank is close.'), lay(8, 2, 1, 'The last of them. The bridge is ready on the 13th.'), T(10, 0, 11, 'In Virginia.')] },
    c_pioneers3: { uncertain: true, track: [T(1, 12, 6, 'Finishes the parapet, six feet wide on top.'), T(11, 6, 11, 'On the road to the bridge.'), T(13, 0, 11, 'In Virginia.')] },
    c_pioneers1: { uncertain: true, track: [T(1, 12, 10, 'Digs the line toward Downsville.'), T(10, 6, 11, 'On the road to the bridge.'), T(12, 0, 11, 'In Virginia.')] },
    c_wounded: { uncertain: true, track: [T(1, 8, 10, 'Waits for the river.'), T(3, 7, 3, 'To the ferry.'), T(5, 5, 3, 'Some of the wounded are taken over at Williamsport on the little ferry.')] },
    c_rodes: { track: [T(1, 12, 0, "The left of Ewell's line, southwest of Hagerstown."), T(10, 9, 3, 'After dark, down the road to Williamsport.'), T(12, 3, 3, 'Wades the Potomac up to the armpits, cartridge boxes round their necks.'), T(13, 0, 3, 'In Virginia.')] },
    c_johnson: { track: [T(1, 13, 1, "In Ewell's line."), T(10, 8, 3, 'After dark, to the ford.'), T(12, 0, 3, 'In Virginia.')] },
    c_early: { track: [T(1, 13, 3, "In Ewell's line, across the Hagerstown Road."), T(10, 7, 3, 'After dark, to the ford.'), T(12, 0, 3, 'In Virginia.')] },
    c_ewellguns: { uncertain: true, track: [T(1, 12, 2, 'In the gun pits.'), T(9, 8, 8, "Most of Ewell's guns go by the bridge."), T(12, 6, 11, 'In the mud on the bank.'), T(13, 0, 11, 'In Virginia.')] },
    c_lane: { track: [T(1, 13, 4, "Pender's division, under Lane since Gettysburg."), T(12, 9, 10, 'Rear guard, with what was left of Heth.'), T(14, 6, 11, 'Falls back to the bridge, fighting.'), T(15, 0, 11, 'The last over the bridge.')] },
    c_pettigrew: { track: [T(1, 13, 5, "Heth's men, in the center."), T(12, 8, 9, 'Halts on the hill above the bridge, and sleeps.'), T(14, 7, 10, 'Union cavalry rides in among them at breakfast. Pettigrew is shot, and dies three days later.'), T(15, 0, 11, 'Over the bridge.')] },
    c_brockenbrough: { track: [T(1, 13, 6, "Heth's men, in the center."), T(12, 9, 9, 'In the rear guard.'), T(14, 9, 10, 'Goes too far forward, is cut off, and loses most of its flags and hundreds of prisoners.')] },
    c_anderson: { uncertain: true, track: [T(1, 13, 7, "Hill's right, across the Boonsboro Road."), T(11, 8, 9, 'To the bridge, all night in the rain.'), T(13, 0, 11, 'In Virginia.')] },
    c_hillguns: { uncertain: true, track: [T(1, 12, 5, 'In the gun pits.'), T(10, 8, 10, 'To the bridge, on a road that has come to pieces.'), T(12, 0, 11, 'In Virginia. Two guns stuck in the mud and were lost.')] },
    c_kershaw: { uncertain: true, track: [T(1, 13, 8, "Longstreet's left."), T(10, 8, 10, 'To the bridge after dark.'), T(12, 0, 11, 'In Virginia.')] },
    c_wofford: { uncertain: true, track: [T(1, 13, 9, "In Longstreet's line."), T(10, 8, 11, 'To the bridge after dark.'), T(12, 0, 11, 'In Virginia.')] },
    c_law: { uncertain: true, track: [T(1, 13, 10, "In Longstreet's line."), T(10, 7, 10, 'To the bridge after dark.'), T(12, 0, 11, 'In Virginia.')] },
    c_benning: { uncertain: true, track: [T(1, 14, 11, "The right of the line, near Downsville."), T(10, 9, 11, 'To the bridge after dark.'), T(13, 0, 11, 'In Virginia.')] },
    c_firstguns: { uncertain: true, track: [T(1, 12, 9, 'In the gun pits.'), T(9, 8, 11, 'To the bridge.'), T(11, 0, 11, 'In Virginia.')] },
    c_pickett: { uncertain: true, track: [T(1, 8, 9, 'What the charge left of it.'), T(9, 6, 11, 'Over the bridge among the first.'), T(11, 0, 11, 'In Virginia.')] },
    c_fitzlee: { uncertain: true, track: [T(1, 14, 13, 'On the flank by the river.'), T(12, 13, 7, "Takes the infantry's place in the empty trenches."), T(14, 7, 4, 'Follows Ewell to the ford.'), T(15, 0, 3, 'In Virginia.')] },
    c_imboden: { track: [T(1, 9, 4, 'With the wagon trains. A week ago its men, and the wagon drivers with rifles, held off Buford here.'), T(12, 6, 3, 'By the ford.'), T(13, 0, 3, 'In Virginia.')] },
    u_custer: { track: [T(1, 17, 2, 'In front of Hagerstown.'), T(13, 15, 7, 'Finds the trenches empty before daylight.'), T(14, 10, 9, "Two companies of the 6th Michigan ride straight into Heth's camp. Maj. Peter Weber is killed.")] },
    u_richmond: { uncertain: true, track: [T(1, 18, 1, 'In front of Hagerstown.'), T(14, 9, 3, 'To Williamsport, which is empty.')] },
    u_gamble: { track: [T(1, 17, 12, 'Near Downsville.'), T(14, 11, 11, "Around the rear guard's flank, too late for the bridge.")] },
    u_devin: { track: [T(1, 17, 13, 'Near Downsville.'), T(14, 10, 11, 'Reaches the bank as the bridge swings away.')] },
    u_merritt: { uncertain: true, track: [T(1, 17, 11, 'With Buford, near Downsville.'), T(14, 11, 12, 'Toward Falling Waters.')] },
    u_huey: { uncertain: true, track: [T(1, 18, 5, 'With Kilpatrick, in front of Hagerstown.'), T(14, 11, 3, 'To Williamsport.')] },
    u_horse: { uncertain: true, track: [T(1, 18, 3, 'With Kilpatrick.'), T(14, 12, 9, 'Fires on the rear guard.')] },
    u_wright: { track: [T(1, 17, 7, 'Digs in, facing the ridge.'), T(14, 13, 6, 'Goes forward, and finds nobody.')] },
    u_howe: { uncertain: true, track: [T(1, 18, 8, 'Digs in, facing the ridge.'), T(14, 14, 8, 'Goes forward.')] },
    u_wheaton: { uncertain: true, track: [T(2, 18, 6, 'In reserve.'), T(14, 14, 5, 'Goes forward.')] },
    u_griffin: { uncertain: true, track: [T(2, 18, 9, 'Digs in on the left of the Sixth Corps.'), T(14, 14, 9, 'Goes forward.')] },
    u_ayres: { uncertain: true, track: [T(2, 18, 10, 'Digs in.'), T(14, 14, 10, 'Goes forward.')] },
    u_viguns: { uncertain: true, track: [T(2, 19, 7, 'On the high ground behind the infantry.')] },
    u_cutler: { track: [T(3, 18, 4, 'Wadsworth speaks for the First Corps at the council, and wants to attack.'), T(14, 14, 3, 'Goes forward.')] },
    u_robinson: { uncertain: true, track: [T(3, 18, 2, 'On the right of the First Corps.'), T(14, 14, 2, 'Goes forward.')] },
    u_schurz: { uncertain: true, track: [T(3, 19, 4, "Howard's corps, on the right. Howard is for an attack too."), T(14, 12, 3, 'To Williamsport.')] },
    u_reserve: { uncertain: true, track: [T(3, 19, 8, 'In park behind the center.')] },
    u_caldwell: { uncertain: true, track: [T(4, 18, 11, 'Digs in.'), T(14, 13, 11, 'Toward Falling Waters.')] },
    u_ahays: { uncertain: true, track: [T(4, 19, 10, 'Digs in.'), T(14, 14, 12, 'Toward Falling Waters.')] },
    u_mendell: { uncertain: true, track: [T(4, 18, 7, 'With the army.')] },
    u_birney: { uncertain: true, track: [T(5, 20, 8, 'In reserve.')] },
    u_geary: { uncertain: true, track: [T(5, 18, 12, "Slocum's corps, on the left."), T(14, 15, 12, 'Goes forward.')] },
    u_williams: { uncertain: true, track: [T(5, 18, 13, "Slocum's corps, on the left."), T(14, 15, 13, 'Goes forward.')] },
    u_militia: { uncertain: true, track: [T(8, 19, 3, 'Militia from Pennsylvania and New York, come down from Carlisle.')] },
  },
};
