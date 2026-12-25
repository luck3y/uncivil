// Where each unit really went on the first day at Bentonville, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main source: Wikipedia's "Battle of Bentonville" and its orders of battle. Where each brigade stood in the lines is partly a guess;
// those that are little more than that are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const BENTONVILLE_HISTORY: ScenarioHistory = {
  times: ['March 19, 10 AM', 'Noon', '3 PM', '3:30 PM', '4 PM', '4:30 PM', '5 PM', '5:30 PM', '6 PM', '6:30 PM', '7 PM', '8 PM'],
  units: {
    c_earle: { track: [
      { turn: 1, x: 14, y: 7, note: 'Holds the gap in the middle of the line with two batteries and no infantry, until Hardee comes.' },
      { turn: 5, x: 14, y: 5, note: 'Goes forward with the attack.' },
    ] },
    u_hobart: { track: [
      { turn: 1, x: 10, y: 8, note: 'Toward the Cole plantation, against what is thought to be cavalry.' },
      { turn: 4, x: 6, y: 8, note: 'Broken by the charge out of the woods, and back about a mile.' },
      { turn: 6, x: 3, y: 8, note: 'Rallied by the Harper house.' },
    ] },
    u_buell: { track: [
      { turn: 1, x: 9, y: 7, note: 'Forward to the woods, and thrown back.' },
      { turn: 4, x: 6, y: 7, note: 'Out by the left rear, in a hurry.' },
      { turn: 6, x: 3, y: 7, note: 'Rallied behind the Twentieth Corps.' },
    ] },
    u_miles: { track: [
      { turn: 1, x: 12, y: 10, note: 'Forward, south of the road, and thrown back.' },
      { turn: 4, x: 10, y: 12, note: "Driven off to the south. The brigade joins Morgan's division." },
    ] },
    u_mitchell: { track: [
      { turn: 1, x: 12, y: 11, note: 'Behind the logs its own men have cut.' },
      { turn: 5, x: 11, y: 11, note: 'Holds, attacked in front and from behind.' },
    ] },
    u_vandever: { track: [
      { turn: 1, x: 13, y: 11, note: 'Behind the logs.' },
      { turn: 6, x: 13, y: 12, note: 'Over the logs, to fight the men behind them. Then back again.' },
    ] },
    u_fearing: { track: [
      { turn: 1, x: 9, y: 11, note: 'In reserve.' },
      { turn: 4, x: 10, y: 10, note: 'Charges into the flank of the attack. General Fearing is wounded.' },
      { turn: 6, x: 9, y: 10, note: 'Forced back, but the gap is covered.' },
    ] },
    u_houghtaling: { track: [
      { turn: 1, x: 8, y: 9, note: 'By the road, behind Carlin.' },
      { turn: 4, x: 6, y: 9, note: 'Back over the ravine, less three guns.' },
    ] },
    u_robinson: { track: [
      { turn: 3, x: 7, y: 8, note: 'Sent forward to fill the gap in the line.' },
      { turn: 4, x: 5, y: 7, note: 'Broken with Carlin, and back to the Morris farm.' },
      { turn: 7, x: 6, y: 8, note: 'Holds against five attacks.' },
    ] },
    u_webb: { track: [
      { turn: 3, x: 5, y: 9, note: 'In line at the Morris farm, sweeping the open ground.' },
    ] },
    u_hawley: { track: [
      { turn: 4, x: 5, y: 8, note: 'In line at the Morris farm.' },
    ] },
    u_selfridge: { track: [
      { turn: 4, x: 4, y: 9, note: 'In reserve by the road.' },
      { turn: 6, x: 6, y: 10, note: 'South of the road.' },
    ] },
    u_atkins: { uncertain: true, track: [
      { turn: 4, x: 4, y: 6, note: 'On the left of the line.' },
    ] },
    u_cogswell: { track: [
      { turn: 6, x: 4, y: 9, note: 'Up the road after a hard march.' },
      { turn: 8, x: 8, y: 10, note: 'Into the gap between the farm and Morgan. The fresh brigade that settled it.' },
    ] },
    u_case: { uncertain: true, track: [
      { turn: 6, x: 4, y: 7, note: 'On the left of the Morris farm.' },
    ] },
    u_dustin: { uncertain: true, track: [
      { turn: 6, x: 4, y: 8, note: 'Behind the left of the line.' },
    ] },
    c_kirkland: { track: [
      { turn: 1, x: 16, y: 8, note: "In the works. Beats off Carlin's morning attack." },
      { turn: 5, x: 14, y: 10, note: 'Forward against Morgan.' },
      { turn: 9, x: 16, y: 8, note: 'Back in the works.' },
    ] },
    c_devane: { uncertain: true, track: [
      { turn: 1, x: 16, y: 7, note: 'In the works.' },
    ] },
    c_zachry: { track: [
      { turn: 1, x: 16, y: 10, note: 'In the works.' },
      { turn: 5, x: 14, y: 11, note: "Against the front of Morgan's logs." },
      { turn: 9, x: 16, y: 10, note: 'Back in the works.' },
    ] },
    c_hagood: { track: [
      { turn: 1, x: 16, y: 11, note: 'In the works.' },
      { turn: 5, x: 14, y: 12, note: "Against the end of Morgan's logs. Heavy losses." },
      { turn: 9, x: 16, y: 11, note: 'Back in the works.' },
    ] },
    c_nethercutt: { track: [
      { turn: 1, x: 17, y: 8, note: 'Boys of seventeen. They hold their part of the line all day.' },
    ] },
    c_starr: { track: [
      { turn: 1, x: 17, y: 9, note: 'By the road.' },
    ] },
    c_walthall: { track: [
      { turn: 1, x: 12, y: 6, note: 'Waiting in the woods.' },
      { turn: 3, x: 11, y: 7, note: 'Out of the pines, in two lines.' },
      { turn: 5, x: 9, y: 8, note: 'Over the road.' },
      { turn: 8, x: 9, y: 7, note: 'Against the Morris farm.' },
    ] },
    c_loring: { track: [
      { turn: 1, x: 12, y: 5, note: 'Waiting in the woods.' },
      { turn: 3, x: 12, y: 7, note: 'Out of the pines.' },
      { turn: 5, x: 10, y: 9, note: 'Over the road.' },
      { turn: 8, x: 10, y: 7, note: 'Halted to reform.' },
    ] },
    c_palmer: { track: [
      { turn: 1, x: 11, y: 6, note: 'Waiting in the woods.' },
      { turn: 3, x: 11, y: 8, note: 'Out of the pines.' },
      { turn: 5, x: 11, y: 9, note: "Behind Morgan's line. Some of the brigade go right around the Union army, and are gone for nine days." },
      { turn: 9, x: 12, y: 8, note: 'Back over the road.' },
    ] },
    c_pettus: { track: [
      { turn: 1, x: 12, y: 4, note: 'Waiting in the woods.' },
      { turn: 3, x: 12, y: 8, note: 'In the second line.' },
      { turn: 5, x: 12, y: 9, note: "Behind Morgan's line." },
      { turn: 9, x: 13, y: 8, note: 'Back over the road.' },
    ] },
    c_clayton: { track: [
      { turn: 1, x: 10, y: 6, note: 'Waiting in the woods.' },
      { turn: 3, x: 10, y: 7, note: 'Out of the pines.' },
      { turn: 5, x: 10, y: 8, note: "Down behind Morgan's line." },
      { turn: 9, x: 11, y: 7, note: 'Back over the road.' },
    ] },
    c_smith: { track: [
      { turn: 1, x: 9, y: 6, note: 'On the right of the line.' },
      { turn: 3, x: 8, y: 7, note: "Around the end of Carlin's line." },
      { turn: 6, x: 8, y: 8, note: 'Against the Morris farm, as far as the ravine.' },
      { turn: 10, x: 9, y: 6, note: 'Back to the woods.' },
    ] },
    c_kenan: { track: [
      { turn: 1, x: 10, y: 5, note: 'On the right of the line.' },
      { turn: 3, x: 9, y: 6, note: 'Out of the pines.' },
      { turn: 6, x: 8, y: 6, note: 'Against the Morris farm.' },
      { turn: 10, x: 10, y: 6, note: 'Back to the woods.' },
    ] },
    c_elliott: { track: [
      { turn: 3, x: 14, y: 3, note: 'Up at last, and sent around to the right.' },
      { turn: 5, x: 9, y: 5, note: 'Behind the Army of Tennessee.' },
      { turn: 7, x: 8, y: 7, note: 'Against the Morris farm, and thrown back.' },
      { turn: 10, x: 9, y: 5, note: 'Back to the woods.' },
    ] },
    c_butler: { track: [
      { turn: 3, x: 14, y: 4, note: 'Up at last.' },
      { turn: 5, x: 10, y: 5, note: 'Around to the right.' },
      { turn: 7, x: 8, y: 6, note: 'Against the Morris farm, again and again.' },
      { turn: 10, x: 10, y: 4, note: 'Back to the woods.' },
    ] },
    c_law: { uncertain: true, track: [
      { turn: 3, x: 19, y: 11, note: 'Watching the left.' },
    ] },
    c_kennedy: { uncertain: true, track: [
      { turn: 4, x: 15, y: 5, note: 'Sent to help Bragg, who no longer needs it.' },
      { turn: 8, x: 11, y: 6, note: 'Sent back to the right, too late.' },
    ] },
    c_harrison: { uncertain: true, track: [
      { turn: 4, x: 15, y: 6, note: 'Sent to help Bragg, who no longer needs it.' },
      { turn: 8, x: 12, y: 6, note: 'Sent back to the right, too late.' },
    ] },
  },
  ending: { turn: 12, winner: 'union', detail: 'The Morris farm has held, and it is dark. Sherman is on his way with the other half of the army.' },
};
