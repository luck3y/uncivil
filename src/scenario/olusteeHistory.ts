// Where each unit really went at Olustee, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main source: the maps and official reports on battleofolustee.org. The infantry is well documented. The cavalry
// and some of the guns are only roughly placed, and those are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const OLUSTEE_HISTORY: ScenarioHistory = {
  times: ['February 20, 1:30 PM', '2:30 PM', '3 PM', '3:30 PM', '4 PM', '4:30 PM', '5 PM', '5:20 PM', '5:40 PM', '6 PM', '6:30 PM'],
  units: {
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 2, y: 12, note: 'At Olustee Station, where the trains can take the wounded to Lake City.' },
    ] },
    u_ambulance: { track: [
      { turn: 2, x: 20, y: 4, note: 'On the Lake City Road.' },
      { turn: 9, x: 20, y: 3, note: 'Majer sends the wounded Black soldiers off first, because he knows what will happen to them if they are caught.' },
    ] },
    u_7ct: { track: [
      { turn: 1, x: 8, y: 8, note: 'In front as skirmishers, with seven-shot Spencer carbines.' },
      { turn: 2, x: 7, y: 8, note: "Finds Colquitt's line, and stops." },
      { turn: 3, x: 11, y: 8, note: 'Back, nearly out of cartridges.' },
      { turn: 6, x: 12, y: 7, note: 'In support of the guns.' },
      { turn: 10, x: 17, y: 5, note: 'Across the road, covering the retreat.' },
    ] },
    u_40ma: { uncertain: true, track: [
      { turn: 1, x: 9, y: 9, note: 'Skirmishing with the Florida cavalry.' },
      { turn: 3, x: 12, y: 10, note: 'Out to the flank.' },
      { turn: 9, x: 16, y: 8, note: 'Covers the retreat along the railroad.' },
    ] },
    u_elder: { uncertain: true, track: [
      { turn: 1, x: 10, y: 8, note: 'Opens the battle, with a shell or two up the road.' },
      { turn: 3, x: 12, y: 7, note: 'On the left of the guns.' },
      { turn: 9, x: 16, y: 7, note: 'Off with its guns.' },
    ] },
    u_7nh: { track: [
      { turn: 1, x: 10, y: 5, note: 'Up beside the field.' },
      { turn: 2, x: 9, y: 5, note: 'A wrong order, and the regiment comes apart.' },
      { turn: 3, x: 12, y: 4, note: 'Going back in a crowd.' },
      { turn: 5, x: 13, y: 3, note: 'What is left is rallied behind Barton.' },
      { turn: 9, x: 18, y: 4, note: 'Off the field.' },
    ] },
    u_8usct: { track: [
      { turn: 1, x: 12, y: 8, note: 'At the double-quick, by the railroad.' },
      { turn: 2, x: 9, y: 8, note: 'Into line under fire. Colonel Fribley is killed.' },
      { turn: 5, x: 12, y: 9, note: 'Falls back in some confusion, after losing 310 men.' },
      { turn: 9, x: 18, y: 7, note: 'Off the field.' },
    ] },
    u_hamilton: { track: [
      { turn: 1, x: 12, y: 6, note: 'Up to a hundred yards from the enemy.' },
      { turn: 4, x: 12, y: 6, note: 'Two of its guns are lost, with most of the horses.' },
      { turn: 8, x: 16, y: 5, note: 'Off with what is left.' },
    ] },
    u_47ny: { track: [
      { turn: 2, x: 16, y: 6, note: 'Up the road at a run.' },
      { turn: 3, x: 11, y: 7, note: "Into line on Barton's left. It loses 313 men, the most of any regiment here." },
      { turn: 9, x: 17, y: 6, note: 'Back toward Sanderson.' },
    ] },
    u_48ny: { track: [
      { turn: 2, x: 15, y: 5, note: 'Up the road behind the 115th.' },
      { turn: 3, x: 10, y: 6, note: 'In the middle of the line, across the old field.' },
      { turn: 9, x: 18, y: 5, note: 'Back toward Sanderson.' },
    ] },
    u_115ny: { track: [
      { turn: 2, x: 16, y: 4, note: 'First up the road.' },
      { turn: 3, x: 9, y: 4, note: 'On the right, north of the field.' },
      { turn: 9, x: 19, y: 4, note: 'Back toward Sanderson.' },
    ] },
    u_langdon: { track: [
      { turn: 2, x: 16, y: 5, note: 'Up the road.' },
      { turn: 4, x: 12, y: 5, note: 'On the right of the guns. Three of them are lost.' },
      { turn: 9, x: 17, y: 4, note: 'Off with what is left.' },
    ] },
    u_54ma: { track: [
      { turn: 5, x: 17, y: 8, note: 'From the wagon train, two miles at the double-quick.' },
      { turn: 6, x: 10, y: 9, note: 'On the left, by the railroad.' },
      { turn: 10, x: 14, y: 8, note: 'The last to leave. It covers the retreat after dark.' },
    ] },
    u_35usct: { track: [
      { turn: 5, x: 16, y: 5, note: 'Up the road.' },
      { turn: 6, x: 10, y: 7, note: 'Straight in, between the New Yorkers and the guns.' },
      { turn: 9, x: 15, y: 6, note: 'Slowly back.' },
    ] },
    c_64ga: { track: [
      { turn: 1, x: 6, y: 7, note: 'The first infantry in the fight.' },
      { turn: 4, x: 8, y: 7, note: 'Forward with the line.' },
      { turn: 8, x: 10, y: 7, note: 'Forward again.' },
      { turn: 10, x: 13, y: 7, note: 'After them, as far as the light lasts.' },
    ] },
    c_19ga: { track: [
      { turn: 1, x: 8, y: 10, note: 'On the right, across the railroad.' },
      { turn: 5, x: 9, y: 10, note: 'Forward.' },
      { turn: 9, x: 12, y: 9, note: 'Along the railroad.' },
    ] },
    c_28ga: { track: [
      { turn: 1, x: 6, y: 8, note: "Beside Gamble's guns." },
      { turn: 4, x: 8, y: 8, note: 'Forward.' },
      { turn: 9, x: 12, y: 8, note: 'Forward.' },
    ] },
    c_6ga: { track: [
      { turn: 1, x: 6, y: 4, note: 'Far to the left, to guard the flank.' },
      { turn: 4, x: 7, y: 4, note: 'On the left of the line.' },
      { turn: 9, x: 11, y: 4, note: 'Around the field.' },
    ] },
    c_gamble: { track: [
      { turn: 1, x: 6, y: 9, note: 'In the middle of the line.' },
      { turn: 4, x: 5, y: 9, note: 'Out of action: its horses and a limber are gone.' },
    ] },
    c_4gacav: { uncertain: true, track: [
      { turn: 1, x: 6, y: 3, note: 'Out on the left flank.' },
      { turn: 9, x: 9, y: 3, note: 'After the retreat, not very fast.' },
    ] },
    c_2flcav: { uncertain: true, track: [
      { turn: 1, x: 9, y: 12, note: 'Back before the Union cavalry, out to the right.' },
      { turn: 9, x: 12, y: 11, note: 'After the retreat, not very fast. Colonel Smith is blamed for it.' },
    ] },
    c_23ga: { track: [
      { turn: 2, x: 4, y: 8, note: 'Up from Olustee.' },
      { turn: 3, x: 7, y: 6, note: 'In beside the 64th.' },
      { turn: 8, x: 9, y: 6, note: 'Forward.' },
      { turn: 10, x: 12, y: 6, note: 'Across the old field.' },
    ] },
    c_6fl: { track: [
      { turn: 2, x: 4, y: 12, note: 'Up from Olustee.' },
      { turn: 3, x: 8, y: 11, note: "On the far right, on the 8th's flank." },
      { turn: 9, x: 11, y: 10, note: 'Forward.' },
    ] },
    c_32ga: { track: [
      { turn: 3, x: 4, y: 8, note: 'Up with Colonel Harrison.' },
      { turn: 4, x: 7, y: 5, note: 'On the left, by the field.' },
      { turn: 8, x: 9, y: 5, note: 'Forward. It loses 164 men, the most on its side.' },
      { turn: 10, x: 11, y: 5, note: 'Past the farm.' },
    ] },
    c_1ga: { track: [
      { turn: 3, x: 4, y: 7, note: 'Up with Colonel Harrison.' },
      { turn: 4, x: 8, y: 5, note: 'On the left.' },
      { turn: 9, x: 10, y: 4, note: 'Forward.' },
    ] },
    c_chatham: { track: [
      { turn: 3, x: 4, y: 12, note: 'Up from Olustee.' },
      { turn: 4, x: 7, y: 8, note: "In Gamble's place." },
    ] },
    c_27ga: { track: [
      { turn: 5, x: 4, y: 8, note: 'Up from Olustee, with the cartridges behind it.' },
      { turn: 7, x: 8, y: 6, note: 'Into the middle of the line, and the whole line goes forward.' },
      { turn: 9, x: 10, y: 6, note: 'Onto the old field.' },
    ] },
    c_1fl: { uncertain: true, track: [
      { turn: 6, x: 4, y: 12, note: 'The last reserve.' },
      { turn: 7, x: 7, y: 10, note: 'In on the right.' },
      { turn: 9, x: 10, y: 9, note: 'Forward.' },
    ] },
    c_bonaud: { track: [
      { turn: 6, x: 4, y: 8, note: 'The last reserve.' },
      { turn: 7, x: 8, y: 9, note: 'In front of everybody, for a while. It loses 107 men.' },
      { turn: 9, x: 11, y: 8, note: 'Forward.' },
    ] },
  },
  ending: { turn: 11, winner: 'confederate', detail: 'It is dark, and the Union army is on the road back to Jacksonville. It is going faster than it came.' },
};
