// Williamsport, July 12-14, 1863
//
// One tile is very roughly 700 yards, and north is up. A unit is a division, or a good part of one. Lee's army is on its way home from
// Gettysburg, and the Potomac is in the way: ten days of rain have flooded the ford at Williamsport, and Union cavalry has wrecked the
// pontoon bridge at Falling Waters. So it digs a line across the bend of the river, from near Hagerstown to Downsville, and builds a new
// bridge behind it. The west edge of the map is Virginia (since June a part of it calls itself West Virginia).
//
// There was no great battle here. Meade wanted to attack on the 13th, and most of his generals did not; when he went forward on the 14th
// the trenches were empty. The fight was with the rear guard, by the bridge. This battle is the one that Lincoln wanted.
//
// The small ferry at Williamsport was real, and for days the only way over; so were the ford that fell in time for Ewell, and the bridge,
// finished on the 13th. That a landing had to be built out to the ferry is made up, and so is how much it carries.
//
// Real: the council of war of July 12, where only Wadsworth and Howard, of seven, were for an attack; Meade's "unless something intervenes
// to prevent it", to Halleck; Lee's "They have but little courage!" on the 13th; Lincoln's "We had only to stretch forth our hands and they
// were ours", as John Hay wrote it down; that Harman swore famously, and that Kilpatrick's men charged the rear guard and Pettigrew was
// mortally wounded there. Not certain: that Harman had a hand in
// the bridge, and that its boats were made of torn-down warehouses; it is often told, but the pages read for this do not say it. In the
// real line the trenches were finished on the morning of the 12th; here there are gaps in them still. The rest of the talk is made up.
//
// There are jokes here about bridges, generals and swearing. There are none about the wagons of wounded men.
//
// Main sources: Wikipedia's "Retreat from Gettysburg", "Battle of Williamsport" and "John A. Harman".
//
// Map legend:  .=fields  ==road  f=woods  h=Salisbury Ridge  s=trenches  w=the Potomac  ~=Marsh Run  B=bridge  t=Williamsport

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { WILLIAMSPORT_HISTORY } from './williamsportHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
/** Whether anybody can walk over the river at Falling Waters. */
const bridged = (s: GameState) => [1, 2, 3, 4, 5].every((x) => s.terrain[11][x] === 'bridge');

const GO: AIOrder = { kind: 'exit' };
/** Holds a place in the line, and goes over the river from this turn on, if there is a way. */
const line = (x: number, y: number, untilTurn: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn, then: GO });

/** Who has to get over the river: the wounded, the guns, Ewell and Longstreet. Hill's men and the cavalry are the rear guard, as they really were. */
const STARS = ['c_wounded', 'c_ewellguns', 'c_hillguns', 'c_firstguns', 'c_pickett', 'c_rodes', 'c_johnson', 'c_early', 'c_kershaw', 'c_wofford', 'c_law', 'c_benning'];

export const WILLIAMSPORT: Scenario = {
  id: 'williamsport-1863',
  title: 'Williamsport',
  date: 'July 12-14, 1863',
  blurb:
    'General Robert E. Lee has lost at Gettysburg and wants to go home to Virginia. The Potomac River has come up ten feet to stop him, and Union cavalry has broken his bridge. ' +
    'His army digs in with its back to the river, while a quartermaster builds boats out of warehouses and swears at them. The Union general George Meade is coming, carefully.',
  history: WILLIAMSPORT_HISTORY,
  terrainNames: { water: 'Potomac River', river: 'Marsh Run', lane: 'Trenches', hill: 'Salisbury Ridge', town: 'Williamsport', ford: 'Williamsport ferry' },
  width: 22,
  height: 15,
  map: [
    'fwwwww.f..=.h..f.~f..f',
    '.wwwww.f..=.h...f~..f.',
    '.wwwwww...=.h...~..f..',
    '=wwwwwwt========B=====',
    '.wwwww.t.f=.hs.~..f..f',
    'fwwwww.f..=.hs.~f...f.',
    '.wwwww...f=.h..~..f...',
    '.wwwww...=======B=====',
    '.wwwww.f.=..hs.f~..f..',
    'fwwwww..==..hs..~...f.',
    '.wwwww.==f.h...f~..f..',
    '=wwwww==..f..hs..~f...',
    '.wwwww..f...h...~..f..',
    'fwwwwww....f..hs~.f...',
    '.wwwwwwwwwwwwwwwwf..f.',
  ],
  labels: [
    { text: 'Williamsport', aka: ['the town'], x: 7.2, y: 4.4, area: [[7, 3, 7, 4]] },
    { text: 'Williamsport ferry', aka: ['the ferry', 'the ford', 'the landing'], x: 5, y: 2.6, area: [[4, 3, 6, 3]] },
    { text: 'Falling Waters', aka: ['the bridge', 'the crossing'], x: 5, y: 12.4, area: [[1, 11, 6, 11]] },
    { text: 'Virginia', x: 0.5, y: 7.6, area: [[0, 0, 0, 14]] },
    { text: 'Salisbury Ridge', aka: ['the ridge'], x: 12.4, y: 13.6, area: [[12, 0, 14, 13, 'hs']] },
    { text: 'Hagerstown Road', x: 18.2, y: 3.6, area: [[8, 3, 21, 3]] },
    { text: 'Boonsboro Road', x: 18.6, y: 6.5, area: [[9, 7, 21, 7]] },
    { text: 'Marsh Run', aka: ['the creek', 'the marsh'], x: 16.6, y: 9.8, area: [[15, 0, 17, 13, '~B']] },
    { text: 'Downsville', x: 17.6, y: 12.7, area: [[14, 12, 18, 13]] },
    { text: 'Potomac River', aka: ['the river', 'the Potomac'], x: 9, y: 14.3, area: [[2, 0, 16, 14, 'w']] },
  ],
  firstSide: 'confederate',
  turnLimit: 15,
  turnLimitWinner: 'union',
  nights: [11, 12, 13],
  // Meade's army is too large to be broken here: it is the river that decides
  routThreshold: { union: 0, confederate: 0.2 },
  objectives: [],
  exit: { side: 'confederate', x: 0, by: 'the west edge', need: 4, units: STARS, what: 'The guns and the main body' },
  nightfall: "The sun is up on the 14th, and most of Lee's army is still on the wrong side of the Potomac. It has nowhere left to go.",
  bridgeSite: [5, 4, 3, 2, 1].map((x) => ({ x, y: 11 })),
  raft: { at: { x: 5, y: 3 }, landing: [{ x: 6, y: 3 }, { x: 5, y: 3 }], carries: 1, every: 3 },
  falls: { turn: 12, tiles: [1, 2, 3, 4, 5, 6].map((x) => ({ x, y: 3 })), to: 'ford', text: 'The Potomac is falling: men can wade it at Williamsport.' },

  under: { union: 'heavy losses at Gettysburg, ten days ago', confederate: 'heavy losses at Gettysburg, ten days ago' },
  units: [
    // ---- Confederate: the bridge builders, and the pioneers in the line ----
    { id: 'c_harman', side: 'confederate', type: 'engineer', name: "Harman's Boat Builders", leader: 'Maj. John A. Harman', x: 7, y: 3, hp: 60, order: GO },
    { id: 'c_engineers', side: 'confederate', type: 'engineer', name: 'Engineers of the Army', leader: "Lee's engineer officers", x: 6, y: 11, hp: 60, order: GO },
    { id: 'c_pioneers3', side: 'confederate', type: 'engineer', name: 'Pioneers, Third Corps', leader: "Details from Hill's divisions", x: 12, y: 6, hp: 50, order: line(13, 6, 10, 2) },
    { id: 'c_pioneers1', side: 'confederate', type: 'engineer', name: 'Pioneers, First Corps', leader: "Details from Longstreet's divisions", x: 12, y: 10, hp: 50, order: line(13, 10, 9, 2) },
    { id: 'c_wounded', side: 'confederate', type: 'ambulance', name: 'Wagons of the Wounded', leader: 'Surgeons of the army', x: 8, y: 10, hp: 60, order: line(9, 5, 3, 2) },
    // ---- Confederate: Ewell's corps, on the left ----
    { id: 'c_rodes', side: 'confederate', type: 'infantry', name: "Rodes's Division", leader: 'Maj. Gen. Robert Rodes', x: 12, y: 0, hp: 85, order: line(12, 0, 11) },
    { id: 'c_johnson', side: 'confederate', type: 'infantry', name: "Johnson's Division", leader: 'Maj. Gen. Edward Johnson', x: 13, y: 1, hp: 80, order: line(13, 1, 11) },
    { id: 'c_early', side: 'confederate', type: 'infantry', name: "Early's Division", leader: 'Maj. Gen. Jubal Early', x: 13, y: 3, hp: 85, order: line(13, 3, 11) },
    { id: 'c_ewellguns', side: 'confederate', type: 'artillery', name: "Ewell's Guns", leader: 'Col. J. Thompson Brown', x: 12, y: 2, hp: 80, order: line(12, 2, 5) },
    // ---- Confederate: Hill's corps, in the center ----
    { id: 'c_lane', side: 'confederate', type: 'infantry', name: "Pender's Division (Lane)", leader: 'Brig. Gen. James H. Lane', x: 13, y: 4, hp: 65, order: line(13, 4, 13) },
    { id: 'c_pettigrew', side: 'confederate', type: 'infantry', name: "Heth's Division (Pettigrew)", leader: 'Brig. Gen. J. Johnston Pettigrew', x: 13, y: 5, hp: 65, order: line(13, 5, 13) },
    { id: 'c_brockenbrough', side: 'confederate', type: 'infantry', name: "Heth's Division (Brockenbrough)", leader: 'Col. John M. Brockenbrough', x: 13, y: 6, hp: 55, order: line(13, 6, 13) },
    { id: 'c_anderson', side: 'confederate', type: 'infantry', name: "Anderson's Division", leader: 'Maj. Gen. Richard H. Anderson', x: 13, y: 7, hp: 75, order: line(13, 7, 13) },
    { id: 'c_hillguns', side: 'confederate', type: 'artillery', name: "Hill's Guns", leader: 'Col. R. Lindsay Walker', x: 12, y: 5, hp: 80, order: line(12, 5, 7) },
    // ---- Confederate: Longstreet's corps, on the right ----
    { id: 'c_kershaw', side: 'confederate', type: 'infantry', name: "McLaws's Division (Kershaw)", leader: 'Brig. Gen. Joseph Kershaw', x: 13, y: 8, hp: 70, order: line(13, 8, 10) },
    { id: 'c_wofford', side: 'confederate', type: 'infantry', name: "McLaws's Division (Wofford)", leader: 'Brig. Gen. William T. Wofford', x: 13, y: 9, hp: 70, order: line(13, 9, 9) },
    { id: 'c_law', side: 'confederate', type: 'infantry', name: "Hood's Division (Law)", leader: 'Brig. Gen. Evander Law', x: 13, y: 10, hp: 70, order: line(13, 10, 8) },
    { id: 'c_benning', side: 'confederate', type: 'infantry', name: "Hood's Division (Benning)", leader: 'Brig. Gen. Henry Benning', x: 14, y: 11, hp: 65, order: line(14, 11, 8) },
    { id: 'c_firstguns', side: 'confederate', type: 'artillery', name: "Longstreet's Guns (Alexander)", leader: 'Col. E. Porter Alexander', x: 12, y: 9, hp: 80, order: line(12, 9, 6) },
    { id: 'c_pickett', side: 'confederate', type: 'infantry', name: "What Is Left of Pickett's Division", leader: 'Maj. Gen. George Pickett', x: 8, y: 9, hp: 40, order: line(8, 9, 4) },
    // ---- Confederate: the cavalry ----
    { id: 'c_fitzlee', side: 'confederate', type: 'cavalry', name: "Stuart's Cavalry (Fitzhugh Lee)", leader: 'Brig. Gen. Fitzhugh Lee', x: 13, y: 12, hp: 70, order: line(14, 13, 13) },
    { id: 'c_imboden', side: 'confederate', type: 'cavalry', name: "Imboden's Brigade", leader: 'Brig. Gen. John D. Imboden', x: 8, y: 3, hp: 60, order: line(9, 4, 11, 2) },

    // ---- Union: the cavalry, which has been here for a week ----
    { id: 'u_custer', side: 'union', type: 'cavalry', name: "Kilpatrick's 2nd Brigade (Custer)", leader: 'Brig. Gen. George A. Custer', x: 19, y: 2, hp: 65 },
    { id: 'u_richmond', side: 'union', type: 'cavalry', name: "Kilpatrick's 1st Brigade (Richmond)", leader: 'Col. Nathaniel Richmond', x: 20, y: 1, hp: 60 },
    { id: 'u_gamble', side: 'union', type: 'cavalry', name: "Buford's 1st Brigade (Gamble)", leader: 'Col. William Gamble', x: 18, y: 11, hp: 60 },
    { id: 'u_devin', side: 'union', type: 'cavalry', name: "Buford's 2nd Brigade (Devin)", leader: 'Col. Thomas Devin', x: 19, y: 12, hp: 60 },
    { id: 'u_merritt', side: 'union', type: 'cavalry', name: "Buford's Reserve Brigade (Merritt)", leader: 'Brig. Gen. Wesley Merritt', x: 18, y: 8, hp: 70 },
    { id: 'u_huey', side: 'union', type: 'cavalry', name: "Gregg's 2nd Brigade (Huey)", leader: 'Col. Pennock Huey', x: 18, y: 4, hp: 60 },
    { id: 'u_horse', side: 'union', type: 'horse', name: 'Horse Artillery', leader: 'Lt. Alexander Pennington', x: 20, y: 3, hp: 60 },
    // ---- Union: Sedgwick's corps, at the head of the infantry ----
    { id: 'u_wright', side: 'union', type: 'infantry', name: "Sedgwick's 1st Division (Wright)", leader: 'Brig. Gen. Horatio Wright', x: 19, y: 7, hp: 70 },
    { id: 'u_howe', side: 'union', type: 'infantry', name: "Sedgwick's 2nd Division (Howe)", leader: 'Brig. Gen. Albion Howe', x: 20, y: 8, hp: 70 },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_wheaton', side: 'union', type: 'infantry', name: "Sedgwick's 3rd Division (Wheaton)", leader: 'Brig. Gen. Frank Wheaton', x: 21, y: 7, hp: 70 },
        { id: 'u_griffin', side: 'union', type: 'infantry', name: "Sykes's 1st Division (Griffin)", leader: 'Brig. Gen. Charles Griffin', x: 21, y: 8, hp: 65 },
        { id: 'u_ayres', side: 'union', type: 'infantry', name: "Sykes's 2nd Division (Ayres)", leader: 'Brig. Gen. Romeyn Ayres', x: 21, y: 9, hp: 55 },
        { id: 'u_viguns', side: 'union', type: 'artillery', name: "Sedgwick's Guns", leader: 'Col. Charles Tompkins', x: 21, y: 6, hp: 65 },
      ],
    },
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_cutler', side: 'union', type: 'infantry', name: "Newton's 1st Division (Wadsworth)", leader: 'Brig. Gen. James S. Wadsworth', x: 21, y: 3, hp: 50 },
        { id: 'u_robinson', side: 'union', type: 'infantry', name: "Newton's 2nd Division (Robinson)", leader: 'Brig. Gen. John C. Robinson', x: 21, y: 2, hp: 50 },
        { id: 'u_schurz', side: 'union', type: 'infantry', name: "Howard's 3rd Division (Schurz)", leader: 'Maj. Gen. Carl Schurz', x: 21, y: 4, hp: 50 },
        { id: 'u_reserve', side: 'union', type: 'artillery', name: 'Artillery Reserve', leader: 'Brig. Gen. Robert O. Tyler', x: 21, y: 7, hp: 70 },
      ],
    },
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_caldwell', side: 'union', type: 'infantry', name: "Second Corps, 1st Division (Caldwell)", leader: 'Brig. Gen. John C. Caldwell', x: 21, y: 9, hp: 55 },
        { id: 'u_ahays', side: 'union', type: 'infantry', name: 'Second Corps, 3rd Division (Hays)', leader: 'Brig. Gen. Alexander Hays', x: 21, y: 10, hp: 55 },
        { id: 'u_mendell', side: 'union', type: 'engineer', name: 'U.S. Engineer Battalion', leader: 'Capt. George Mendell', x: 21, y: 7, hp: 40 },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_birney', side: 'union', type: 'infantry', name: "French's 1st Division (Birney)", leader: 'Maj. Gen. David B. Birney', x: 21, y: 7, hp: 50 },
        { id: 'u_geary', side: 'union', type: 'infantry', name: "Slocum's 2nd Division (Geary)", leader: 'Brig. Gen. John W. Geary', x: 21, y: 11, hp: 65 },
        { id: 'u_williams', side: 'union', type: 'infantry', name: "Slocum's 1st Division (Williams)", leader: 'Brig. Gen. Alpheus Williams', x: 21, y: 12, hp: 65 },
      ],
    },
    {
      turn: 8, side: 'union', eventId: 'militia',
      units: [{ id: 'u_militia', side: 'union', type: 'infantry', name: "W. F. Smith's Militia", leader: 'Brig. Gen. William F. Smith', x: 21, y: 3, hp: 40 }],
    },
  ],

  characters: [
    { id: 'meade', name: 'George G. Meade', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 21, y: 6 } },
    { id: 'humphreys', name: 'Andrew A. Humphreys', title: "Maj. Gen., Meade's chief of staff", side: 'union', at: { x: 21, y: 7 } },
    { id: 'sedgwick', name: 'John Sedgwick', title: 'Maj. Gen., Sixth Corps', side: 'union', units: ['u_wright', 'u_howe', 'u_wheaton', 'u_viguns'] },
    { id: 'howard', name: 'Oliver O. Howard', title: 'Maj. Gen., Eleventh Corps', side: 'union', units: ['u_schurz'], at: { x: 21, y: 4 } },
    { id: 'wadsworth', name: 'James S. Wadsworth', title: 'Brig. Gen., for the First Corps', side: 'union', units: ['u_cutler', 'u_robinson'], at: { x: 21, y: 3 } },
    { id: 'buford', name: 'John Buford', title: 'Brig. Gen., 1st Cavalry Division', side: 'union', units: ['u_gamble', 'u_devin', 'u_merritt'], at: { x: 19, y: 13 } },
    { id: 'kilpatrick', name: 'Judson Kilpatrick', title: 'Brig. Gen., 3rd Cavalry Division', side: 'union', units: ['u_custer', 'u_richmond', 'u_huey', 'u_horse'], at: { x: 20, y: 2 } },
    { id: 'custer', name: 'George A. Custer', title: 'Brig. Gen., Michigan Brigade', side: 'union', units: ['u_custer'], at: { x: 19, y: 2 } },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 9, y: 8 } },
    { id: 'longstreet', name: 'James Longstreet', title: 'Lt. Gen., First Corps', side: 'confederate', units: ['c_kershaw', 'c_wofford', 'c_law', 'c_benning', 'c_firstguns', 'c_pioneers1', 'c_pickett'], at: { x: 10, y: 10 } },
    { id: 'ewell', name: 'Richard Ewell', title: 'Lt. Gen., Second Corps', side: 'confederate', units: ['c_rodes', 'c_johnson', 'c_early', 'c_ewellguns'], at: { x: 9, y: 2 } },
    { id: 'aphill', name: 'A. P. Hill', title: 'Lt. Gen., Third Corps', side: 'confederate', units: ['c_lane', 'c_pettigrew', 'c_brockenbrough', 'c_anderson', 'c_hillguns', 'c_pioneers3'], at: { x: 10, y: 6 } },
    { id: 'pettigrew', name: 'J. Johnston Pettigrew', title: "Brig. Gen., Heth's Division", side: 'confederate', units: ['c_pettigrew'], at: { x: 9, y: 11 } },
    { id: 'imboden', name: 'John D. Imboden', title: 'Brig. Gen., cavalry, with the wagons', side: 'confederate', units: ['c_imboden', 'c_wounded'], at: { x: 8, y: 4 } },
    { id: 'jaharman', name: 'John A. Harman', title: 'Maj., quartermaster, building a bridge', side: 'confederate', units: ['c_harman'], at: { x: 6, y: 11 } },
    { id: 'narrator', name: 'July 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Maj. Gen. George G. Meade, and you command the Union army. General Robert E. Lee\'s Confederates are in front of you, with the flooded Potomac River behind them, and President Lincoln is reading your telegrams.',
      'Lee\'s only way over the river is a small ferry at Williamsport, at the top left of the map. Once his engineers have built a landing out to it, on about turn 4, it takes one unit, and is back three turns later.',
      'He is also building a bridge at Falling Waters, in the southwest, which takes nine turns or more. On turn 12 the river will have fallen, and men can wade it at Williamsport.',
      'Only the 12 units with a star count for him: his guns, the wagons of the wounded, and the divisions of Lt. Gen. Richard Ewell and Lt. Gen. James Longstreet. Lt. Gen. A. P. Hill\'s corps and the cavalry are there to buy them time.',
      'His trenches run along Salisbury Ridge, behind Marsh Run. There are gaps in them, and he has pioneers to fill them.',
      'You have six brigades of cavalry here from the start. The infantry comes up from the east on turns 2 to 5. Whoever gets to the ferry landing stops the ferry.',
      'VICTORY: If you destroy 9 of the 12 units with a star, or fewer than 4 of them have left by the end of turn 15, or you break the Confederate army (reduce it below 20% strength, counting those who got away), then you have won.',
      'DEFEAT: If 4 units with a star get away over the river, or you lose your whole army, then you will lose. Your army is too large to be broken otherwise.',
    ],
    confederate: [
      "You are General Robert E. Lee, and your army has its back to the flooded Potomac River. FIRST: build the landing to the ferry. The ferry at Williamsport is the only way over the Potomac, and nobody can get on it until there is a bridge of two tiles out to it, where the map shows a dashed outline.",
      "How: Harman's Boat Builders already stand on the bank there. Click them twice, choose Lay bridge, and drag over both outlined tiles. They build it by themselves in three turns. Then get them out of the way.",
      'Then end the move of a unit with a star on the last tile of the landing, and choose Take ferry. It takes one unit, and is back three turns later. So choose who goes first.',
      'AT THE SAME TIME, have the Engineers of the Army build the bridge at Falling Waters, in the southwest, along the other dashed outline. It is five tiles long and takes nine turns, and then anybody can walk over it. The ferry alone is hardly enough: you will want both. On turn 12 men can wade at Williamsport too.',
      'Only the 12 units with a star count: the guns, the wagons of the wounded, and the divisions of Lt. Gen. Richard Ewell and Lt. Gen. James Longstreet. Lt. Gen. A. P. Hill\'s corps and the cavalry are your rear guard.',
      'Dig in on Salisbury Ridge, which runs down the middle of the map, and hold it while the ferry works. With the pioneers, choose Dig in or Spiked Logs and drag along the ridge to have them do the whole line. An army that leaves the ridge at once is caught on the bank, waiting for its boat.',
      'VICTORY: If you get 4 units with a star over the river within 15 turns, then you have won. The Union army is too large to be broken: only destroying all of it would do.',
      'DEFEAT: If you lose 9 units with a star, or have fewer than 4 of them over the river by the end of turn 15, or fall below 20% strength, counting those who got away, then your army is trapped and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "It has rained for most of the nine days since Gettysburg. General Lee's army has reached the Potomac River, the way home to Virginia, and the Potomac has reached the tops of its banks. The old bridge at Falling Waters is in pieces: Union cavalry found it on the 4th, with hardly anybody guarding it.", places: ['Falling Waters'] },
        { speaker: 'relee', text: 'Major Harman, I am told there is not a boat between here and Harpers Ferry. How do you propose to build a bridge of them?', to: 'jaharman' },
        { speaker: 'jaharman', text: "There are warehouses in Williamsport, General. They do not know it yet, but they are boats.", to: 'relee', places: ['Williamsport'] },
        { speaker: 'relee', text: 'And until there is a bridge?', to: 'jaharman' },
        { speaker: 'jaharman', text: 'There is the ferry, General, but in this flood it cannot reach the bank. My men must build a landing out to it, here, before anybody gets on. I will start at once.', to: 'relee', places: ['Williamsport ferry'] },
        { speaker: 'meade', text: 'I have told Washington that we attack Lee tomorrow, unless something intervenes to prevent it.', to: 'humphreys' },
        { speaker: 'humphreys', text: 'You have called a council of war, General.', to: 'meade' },
        { speaker: 'meade', text: 'Yes. That may be the something.', to: 'humphreys' },
      ],
    },
    {
      id: 'swearing',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && !!unit(s, 'c_harman'),
      lines: [
        { speaker: 'narrator', text: 'Major Harman addresses the first of his boats. His remarks were heard by two regiments and a chaplain, and none of the three would repeat them.', places: ['Falling Waters'] },
        { speaker: 'longstreet', text: 'Is Major Harman always like that?', to: 'ewell' },
        { speaker: 'ewell', text: 'Only when he is working. General Stonewall Jackson prayed for him daily, and the Major swore daily. We called it a tie.', to: 'longstreet' },
      ],
    },
    {
      id: 'council',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'meade', text: 'Gentlemen, shall we attack Lee\'s trenches on Salisbury Ridge? Those in favor?', to: 'sedgwick' },
        { speaker: 'howard', text: 'In favor.', to: 'meade' },
        { speaker: 'wadsworth', text: 'In favor!', to: 'meade' },
        { speaker: 'sedgwick', text: 'I should like to know first what is behind Salisbury Ridge.', to: 'meade', places: ['Salisbury Ridge'] },
        { speaker: 'wadsworth', text: "Lee's army, sir. It is why we came.", to: 'sedgwick' },
        { speaker: 'narrator', text: 'Seven generals were asked, and only these two were for it. In the real war General Meade gave way to the other five.' },
      ],
    },
    {
      id: 'courage',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'aphill', text: 'The Yankees are digging trenches of their own, General Lee, in front of ours. They may take days to attack us.', to: 'relee' },
        { speaker: 'relee', text: 'That is too long for me. I cannot wait for that. They have but little courage!', to: 'aphill' },
      ],
    },
    {
      id: 'ferry',
      trigger: 'afterAction',
      when: (s) => s.terrain[3][5] === 'bridge' && s.turn < 12,
      lines: [
        { speaker: 'jaharman', text: 'The landing at Williamsport is done, General Lee. The ferry holds one division, if nobody breathes.', to: 'relee', places: ['Williamsport ferry'] },
        { speaker: 'relee', text: 'And how many divisions have we, Major?', to: 'jaharman' },
        { speaker: 'jaharman', text: 'More than one, sir. I had some words with the ferry about that.', to: 'relee' },
      ],
    },
    {
      id: 'bridge_done',
      trigger: 'afterAction',
      when: (s) => bridged(s),
      lines: [
        { speaker: 'jaharman', text: 'There is your bridge at Falling Waters, General Lee. It is crooked, it leaks, and the third boat still says FLOUR.', to: 'relee', places: ['Falling Waters'] },
        { speaker: 'relee', text: 'It is a good bridge, Major.', to: 'jaharman' },
        { speaker: 'longstreet', text: 'Major Harman has gone quite red. I believe nobody has ever been polite to him before.', to: 'relee' },
      ],
    },
    {
      id: 'militia',
      trigger: 'turnStart',
      when: () => false, // fired by their arrival
      lines: [
        { speaker: 'humphreys', text: 'General Smith is here with the militia from Pennsylvania. They have marched a week, and left most of themselves beside the road.', to: 'meade', places: ['Hagerstown Road'] },
        { speaker: 'meade', text: 'Put them where they can see a battle, General. I think that is what they came for.', to: 'humphreys' },
      ],
    },
    {
      id: 'ford',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 12,
      lines: [
        { speaker: 'imboden', text: 'The river has dropped at Williamsport, General Ewell. Men can wade it. It comes up to the armpits now.', to: 'ewell', places: ['Williamsport ferry'] },
        { speaker: 'ewell', text: 'Whose?', to: 'imboden' },
        { speaker: 'imboden', text: 'We are sending the tall ones first, sir, to find out.', to: 'ewell' },
      ],
    },
    {
      id: 'first_over',
      trigger: 'afterAction',
      when: (s) => s.escaped.length === 1 && !s.result,
      lines: [
        { speaker: 'imboden', text: 'The first of our men are over the river, in Virginia. Keep the landing clear, and let the wagons with the wounded go before anything that can walk.', places: ['Virginia'] },
      ],
    },
    {
      id: 'kilpatrick',
      trigger: 'afterAction',
      when: (s) => s.escaped.length === 3 && !s.result,
      lines: [
        { speaker: 'kilpatrick', text: 'The rebels are getting away over the river! Custer, charge something!', to: 'custer' },
        { speaker: 'custer', text: 'Anything in particular, sir?', to: 'kilpatrick' },
        { speaker: 'kilpatrick', text: 'Whatever is nearest. We shall find out what it was in the report.', to: 'custer' },
      ],
    },
    {
      id: 'pettigrew_falls',
      trigger: 'afterAction',
      when: (s) => s.turn > 6 && !unit(s, 'c_pettigrew') && !s.escaped.includes('c_pettigrew'),
      lines: [
        { speaker: 'narrator', text: 'General Johnston Pettigrew led a division up Cemetery Ridge at Gettysburg eleven days ago, and came back with a crushed hand. Now he is shot from close by, with the river in sight. In the real battle he would not be left behind, and was carried over the bridge on a litter. He died three days later.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'sedgwick', text: 'We have found out what is behind Salisbury Ridge, General.', to: 'meade', places: ['Salisbury Ridge'] },
        { speaker: 'meade', text: 'Somebody is going to tell me that I should have waited. It will be one of the people who told me that I should not.', to: 'sedgwick' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'relee', text: 'If the river will not let us go, General Longstreet, we must stand here, and it will be decided here.', to: 'longstreet' },
        { speaker: 'longstreet', text: 'I have been hoping for a year that somebody would attack us in a good position. I had not meant it to be so wet.', to: 'relee' },
      ],
    },
  ],

  // Neither was here: French kept Elliott's men back with the wagons, and Corse's brigade of Pickett's division was still in Virginia.
  edge: {
    union: {
      text: 'Because you won at Gettysburg, no troops are held back at Harpers Ferry: General Washington Elliott brings its garrison up behind General William French\'s corps.',
      unit: { id: 'u_elliott', side: 'union', type: 'infantry', name: "French's 3rd Division (Elliott)", leader: 'Brig. Gen. Washington Elliott', x: 21, y: 5, hp: 50 },
    },
    confederate: {
      text: "Because you won at Gettysburg, the army comes back to the river in better order, and General Montgomery Corse's brigade is waiting at the crossing to help hold it.",
      unit: { id: 'c_corse', side: 'confederate', type: 'infantry', name: "Pickett's Division (Corse)", leader: 'Brig. Gen. Montgomery Corse', x: 9, y: 11, hp: 65, order: line(10, 11, 10, 2) },
    },
  },

  outro: {
    union: [
      { speaker: 'humphreys', text: "The crossing is ours, General, with most of Lee's army on this side of it.", to: 'meade', places: ['Falling Waters'] },
      { speaker: 'meade', text: 'Telegraph to Washington. Say that nothing intervened.', to: 'humphreys' },
      { speaker: 'narrator', text: 'In the real war the Confederates got away. Here, in the White House, a tall man has been looking at a map for ten days. He reads the telegram twice, and puts away a letter to General Meade that he had begun to write.' },
    ],
    confederate: [
      { speaker: 'jaharman', text: 'That is the last of our men over. Cut the ropes, and let the warehouses float down to Washington.', places: ['Falling Waters'] },
      { speaker: 'meade', text: "Lee's trenches are very well made. There is nobody in them.", to: 'humphreys', places: ['Salisbury Ridge'] },
      { speaker: 'narrator', text: 'This is how it really ended. "We had only to stretch forth our hands and they were ours," President Lincoln said to his secretary. He wrote General Meade a long letter about it, and then never sent it. The war went on for another twenty-one months.' },
    ],
  },
};
