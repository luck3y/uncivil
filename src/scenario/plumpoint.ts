// Plum Point Bend, May 10, 1862
//
// One tile is very roughly 300 yards, and the bend is pulled together to fit. North is up. The Mississippi
// comes in at the top left, runs east past Craighead Point, which is Arkansas, and turns south under the
// bluff at Fort Pillow, which is Tennessee.
//
// Every day one Union ironclad took one mortar boat down to Craighead Point, to throw shells over it into Fort
// Pillow. On May 10 it was the Cincinnati's turn. Her men were scrubbing the decks and her fires were low when
// eight Confederate rams came around the bend. Three of them hit her. The rest of the flotilla came down one
// boat at a time as each got up steam, and the Mound City was rammed too. Both sank in shallow water, and
// both were raised. Charles Davis had been in command for one day.
//
// Dialog is dramatized. Recorded: the scrubbing, the low fires, Montgomery writing his orders down because he
// did not trust his crews to read signal flags, the offer to surrender that the Cincinnati refused, and that a
// Northern paper called the battle a "Naval Triumph" (Philadelphia Inquirer, May 13, 1862). The words are made up.
//
// Main sources: Wikipedia's "Battle of Plum Point Bend", "Roger N. Stembel" and "Augustus Kilty".
//
// Map legend:  w=the Mississippi  .=fields  f=woods  h=the bluff  W=Fort Pillow's river batteries  t=the landing

import type { AIOrder, GameState, Scenario } from '../engine/types';
import { PLUM_POINT_HISTORY } from './plumpointHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const RAMS = ['c_bragg', 'c_price', 'c_sumter', 'c_vandorn', 'c_thompson', 'c_lovell', 'c_beauregard', 'c_rebel', 'c_defiance'];
const IRONCLADS = ['u_cincinnati', 'u_moundcity', 'u_carondelet', 'u_benton', 'u_pittsburgh', 'u_stlouis', 'u_cairo'];

const ATTACK: AIOrder = { kind: 'attack' };
const HOLD: AIOrder = { kind: 'hold', radius: 0 };

export const PLUM_POINT: Scenario = {
  id: 'plum-point-1862',
  title: 'Plum Point Bend',
  date: 'May 10, 1862',
  blurb:
    'Every morning one Union ironclad takes one mortar boat down the Mississippi River to throw shells into Fort Pillow, in Tennessee. The Confederates in the fort have got used to it, and so has the ironclad. ' +
    'This morning it is the Cincinnati. Her men are scrubbing the decks, her fires are low, and the other ironclads are out of sight upstream. And there is a good deal of smoke coming around the bend: eight Confederate rams, steamboats built to sink ships by running into them.',
  history: PLUM_POINT_HISTORY,
  coast: true,
  terrainNames: { water: 'Mississippi River', hill: 'Chickasaw Bluff', fort: 'River battery', town: 'Landing' },
  width: 22,
  height: 15,
  naval: true,
  upstream: 'west',
  rams: RAMS,
  // iron on the ironclads; cotton, timber and railroad iron on the rams
  armor: Object.fromEntries([...IRONCLADS, ...RAMS].map((id) => [id, 0.45])),
  mortars: ['u_mortar16'],
  aground: ['u_mortar16'],
  flagship: { side: 'union', unit: 'u_cincinnati', name: 'USS Cincinnati', lost: 'The Cincinnati has gone to the bottom.' },
  map: [
    'f.wwwwwww.f..f..f..f.f',
    '..wwwwwwww..f.f..f.f..',
    'f.wwwwwwwww.f..f..f.f.',
    '.fwwwwwwwwwww..f.f..f.',
    'f..wwwwwwwwwwwww.f.f..',
    '.f..wwwwwwwwwwwwww..f.',
    'f.f..wwwwwwwwwwwwww.f.',
    '.f.f....wwwwwwwwwwww.f',
    'f..f.f.f..wwwwwwwwwwh.',
    '.f..f..f.f..wwwwwwwwhh',
    'f.f..f.f..f..wwwwwwwWh',
    '..f.f..f.f..f.wwwwwwWh',
    '.f..f.f..f.f..wwwwwwWt',
    'f..f.f..f..f.wwwwwwwhh',
    '.f.f..f.f.f..wwwwwwwh.',
  ],
  labels: [
    { text: 'Plum Point Bend', aka: ['the bend'], x: 14.2, y: 6.4, area: [[11, 3, 18, 7, 'w']] },
    { text: 'Craighead Point', aka: ['the point'], x: 9.6, y: 9.4, area: [[8, 8, 12, 11]] },
    { text: 'Fort Pillow', aka: ['the fort'], x: 20.2, y: 9.4, area: [[20, 8, 21, 14, 'hWt']] },
    { text: 'Mississippi River', aka: ['the river'], x: 5.4, y: 2.4, area: [[2, 0, 19, 14, 'w']] },
    { text: 'Arkansas', x: 2.4, y: 9.4, area: [[0, 7, 7, 14]] },
  ],
  firstSide: 'confederate',
  turnLimit: 10,
  turnLimitWinner: 'union',
  nightfall: 'The Cincinnati is still afloat, and the whole flotilla has steam up. The rams go back around the bend.',
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.35, confederate: 0.3 },
  objectives: [],

  units: [
    // ---- Union: on duty at the point ----
    { id: 'u_cincinnati', side: 'union', type: 'ironclad', name: 'USS Cincinnati', leader: 'Cmdr. Roger Stembel', x: 10, y: 5, hp: 100, order: { kind: 'defend', x: 8, y: 4, radius: 1 } },
    { id: 'u_mortar16', side: 'union', type: 'gunboat', name: 'Mortar Boat No. 16', leader: 'Second Master Thomas Gregory', x: 9, y: 6, hp: 43 },
    // ---- Union: the first two with steam up ----
    { id: 'u_moundcity', side: 'union', type: 'ironclad', name: 'USS Mound City', leader: 'Cmdr. Augustus Kilty', x: 4, y: 2, hp: 74, order: ATTACK },
    { id: 'u_carondelet', side: 'union', type: 'ironclad', name: 'USS Carondelet', leader: 'Capt. Henry Walke', x: 3, y: 1, hp: 74, order: ATTACK },

    // ---- Confederate: the River Defense Fleet, in line ahead ----
    { id: 'c_bragg', side: 'confederate', type: 'gunboat', name: 'General Bragg', leader: 'Capt. William Leonard', x: 17, y: 8, hp: 95, order: ATTACK },
    { id: 'c_price', side: 'confederate', type: 'gunboat', name: 'General Sterling Price', leader: 'First Officer J. E. Henthorne', x: 18, y: 9, hp: 90, order: ATTACK },
    { id: 'c_sumter', side: 'confederate', type: 'gunboat', name: 'General Sumter', leader: 'Capt. Wallace Lamb', x: 17, y: 10, hp: 90, order: ATTACK },
    { id: 'c_vandorn', side: 'confederate', type: 'gunboat', name: 'General Earl Van Dorn', leader: 'Capt. Isaac Fulkerson', x: 18, y: 11, hp: 95, order: ATTACK },
    { id: 'c_thompson', side: 'confederate', type: 'gunboat', name: 'General M. Jeff Thompson', leader: 'Capt. John Burke', x: 16, y: 12, hp: 85, order: ATTACK },
    { id: 'c_lovell', side: 'confederate', type: 'gunboat', name: 'Colonel Lovell', leader: 'Capt. James Delancy', x: 18, y: 12, hp: 85, order: ATTACK },
    { id: 'c_beauregard', side: 'confederate', type: 'gunboat', name: 'General Beauregard', leader: 'Capt. James Hurt', x: 16, y: 13, hp: 90, order: ATTACK },
    { id: 'c_rebel', side: 'confederate', type: 'gunboat', name: 'Little Rebel', leader: 'Capt. James Montgomery', x: 17, y: 14, hp: 70, order: ATTACK },
    // ---- Confederate: Fort Pillow ----
    { id: 'c_upper', side: 'confederate', type: 'artillery', name: 'Fort Pillow, Upper Battery', leader: 'Garrison of Fort Pillow', x: 20, y: 10, hp: 80, order: HOLD },
    { id: 'c_lower', side: 'confederate', type: 'artillery', name: 'Fort Pillow, Lower Battery', leader: 'Garrison of Fort Pillow', x: 20, y: 12, hp: 80, order: HOLD },
  ],

  // each came as soon as she had steam
  reinforcements: [
    { turn: 2, side: 'union', from: 'north', units: [{ id: 'u_benton', side: 'union', type: 'ironclad', name: 'USS Benton', leader: 'Lt. Cmdr. S. Ledyard Phelps', x: 5, y: 0, hp: 84, order: ATTACK }] },
    { turn: 3, side: 'union', from: 'north', units: [{ id: 'u_pittsburgh', side: 'union', type: 'ironclad', name: 'USS Pittsburgh', leader: 'Lt. Egbert Thompson', x: 4, y: 0, hp: 64, order: ATTACK }] },
    {
      turn: 5, side: 'union', from: 'north',
      units: [
        { id: 'u_stlouis', side: 'union', type: 'ironclad', name: 'USS St. Louis', leader: 'Lt. Henry Erben', x: 6, y: 0, hp: 64, order: ATTACK },
        { id: 'u_cairo', side: 'union', type: 'ironclad', name: 'USS Cairo', leader: 'Lt. Nathaniel Bryant', x: 3, y: 0, hp: 64, order: ATTACK },
      ],
    },
  ],

  characters: [
    { id: 'chdavis', name: 'Charles H. Davis', title: 'Capt., commanding the gunboats since yesterday', side: 'union', units: ['u_benton', 'u_pittsburgh', 'u_stlouis', 'u_cairo'], at: { x: 5, y: 0 } },
    { id: 'stembel', name: 'Roger N. Stembel', title: 'Cmdr., USS Cincinnati', side: 'union', units: ['u_cincinnati', 'u_mortar16'], at: 'u_cincinnati' },
    { id: 'kilty', name: 'Augustus Kilty', title: 'Cmdr., USS Mound City', side: 'union', units: ['u_moundcity'] },
    { id: 'walke', name: 'Henry Walke', title: 'Capt., USS Carondelet', side: 'union', units: ['u_carondelet'] },
    { id: 'jemontgomery', name: 'James E. Montgomery', title: 'Capt., River Defense Fleet', side: 'confederate', units: ['c_price', 'c_sumter', 'c_vandorn', 'c_thompson', 'c_lovell', 'c_beauregard', 'c_rebel'], at: 'c_rebel' },
    { id: 'mjthompson', name: 'M. Jeff Thompson', title: 'Brig. Gen., Missouri State Guard', side: 'confederate', units: ['c_bragg'], at: 'c_bragg' },
    { id: 'narrator', name: 'May 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Capt. Charles Davis, and since yesterday you command seven Union ironclads. One of them is in the wrong place, and it is not her fault.",
      'The Cincinnati is alone at Craighead Point, in the middle of the map. Eight Confederate rams are coming for her from the right. A ram that attacks a ship right beside her hits twice as hard.',
      'The Cincinnati is slow, and slower still against the current, which runs to the right. Move her left toward the other ironclads, or against a bank where fewer rams can reach her.',
      'The Mound City and the Carondelet have steam up. The Benton comes on turn 2, the Pittsburgh on turn 3, and the last two on turn 5.',
      'Stay out of reach of the cannon of Fort Pillow, at the right edge of the map.',
      'VICTORY: If the Cincinnati is still afloat after 10 turns, or if you reduce the Confederate River Defense Fleet below 30% of its strength, then you have won.',
      'DEFEAT: If the Cincinnati is sunk, or if your flotilla falls below 35% of its strength after turn 5, then you will lose.',
    ],
    confederate: [
      'You are Capt. James Montgomery, and you command the River Defense Fleet: eight river steamers with railroad iron on their bows, and captains who take suggestions, but not orders.',
      'One Yankee ironclad, the Cincinnati, is alone at Craighead Point, in the middle of the map, with hardly any steam. Sink her before the others come down the river to help.',
      'An attack on a ship right beside yours is a ram, and does double damage. Your guns are light. Do not stop to use them.',
      'The current runs to the right, against you. The Bragg and the Price are in front. Send them in first.',
      'Six more Union ironclads are a few miles up the river, to the left, and are getting up steam one at a time. Do not stay for all of them.',
      'VICTORY: If you sink the Cincinnati, or reduce the Union flotilla below 35% of its strength after turn 5, then you have won.',
      'DEFEAT: If the Cincinnati is still afloat after 10 turns, or if your fleet falls below 30% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Saturday morning, half past six. The Union Mortar Boat No. 16 has thrown its first shells over Craighead Point into Fort Pillow. The ironclad Cincinnati is there to protect it. Her men are on their knees, scrubbing the deck with stones.', places: ['Craighead Point'] },
        { speaker: 'stembel', text: 'The Cincinnati is to be the cleanest ship on the Mississippi by eight. What is that smoke coming around the bend?', places: ['Plum Point Bend'] },
        { speaker: 'mjthompson', text: 'The Yankee ironclad has not seen our rams yet. What are you writing, Captain Montgomery?', to: 'jemontgomery' },
        { speaker: 'jemontgomery', text: 'I am writing out our orders, General Thompson, one copy for each boat. I gave my captains signal flags. One of them asked me what country it was.', to: 'mjthompson' },
      ],
    },
    {
      id: 'no_steam',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'stembel', text: 'Eight rebel rams! We need steam to move the Cincinnati. What have we got that burns?' },
        { speaker: 'narrator', text: 'The engineers of the Cincinnati are throwing oil on the fires, and anything else that is not nailed down.' },
        { speaker: 'chdavis', text: 'I took command of this flotilla only yesterday. I had hoped to unpack. Every ironclad is to go and help the Cincinnati as soon as she has steam.' },
      ],
    },
    {
      id: 'first_ram',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.unit?.side === 'confederate' && ctx.target?.id === 'u_cincinnati' && ctx.target.hp > 0 && Math.abs(ctx.unit.x - ctx.target.x) + Math.abs(ctx.unit.y - ctx.target.y) === 1,
      lines: [
        { speaker: 'narrator', text: 'The Confederate ram runs into the side of the Cincinnati, and sticks. For a moment the two ships are fastened together, and the crews look at each other through the gunports.' },
        { speaker: 'mjthompson', text: 'Will you surrender your ship, Commander?', to: 'stembel' },
        { speaker: 'stembel', text: 'The Cincinnati does not surrender, General. And your men are standing on my clean deck.', to: 'mjthompson' },
      ],
    },
    {
      id: 'helpers',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!unit(s, 'u_moundcity') && !!unit(s, 'u_carondelet'),
      lines: [
        { speaker: 'kilty', text: 'Did Captain Davis on the flagship signal us to go, Captain Walke?', to: 'walke' },
        { speaker: 'walke', text: 'I cannot see any signal through the haze, Commander Kilty. But I can see the Cincinnati, and she needs help. The Carondelet is going to her.', to: 'kilty' },
      ],
    },
    {
      id: 'mortar',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3 && !!unit(s, 'u_mortar16'),
      lines: [
        { speaker: 'jemontgomery', text: 'That Yankee mortar boat is still firing, General Thompson.' },
        { speaker: 'mjthompson', text: 'Is it firing at Fort Pillow, Captain Montgomery, or at us?', to: 'jemontgomery', places: ['Fort Pillow'] },
        { speaker: 'jemontgomery', text: 'It is firing straight up, by the look of it, in the hope that something comes down on us. I should not like to be the man who tests that.', to: 'mjthompson' },
      ],
    },
    {
      id: 'moundcity_hit',
      trigger: 'afterAction',
      when: (s) => (unit(s, 'u_moundcity')?.hp ?? 100) < 40,
      lines: [
        { speaker: 'kilty', text: 'The front of the Mound City has nearly been torn off! Steer her to the bank while she still floats!' },
      ],
    },
    {
      id: 'cincinnati_low',
      trigger: 'afterAction',
      when: (s) => (unit(s, 'u_cincinnati')?.hp ?? 100) < 45,
      lines: [
        { speaker: 'stembel', text: 'There are three feet of water inside the Cincinnati. The deck, I am glad to say, has never been cleaner.' },
        { speaker: 'chdavis', text: 'Take the Cincinnati into shallow water by the bank, Commander Stembel! Fewer rams can get at her there.', to: 'stembel' },
      ],
    },
    {
      id: 'last_two',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'chdavis', text: 'The St. Louis and the Cairo have steam and are coming down the river. Now all seven of our ironclads are here. From now on it is the rebels who are surprised.' },
      ],
    },
    {
      id: 'rams_lost',
      trigger: 'afterAction',
      when: (s) => s.units.filter((u) => RAMS.includes(u.id)).length <= 5 && !s.result,
      lines: [
        { speaker: 'jemontgomery', text: 'We have lost too many rams, General Thompson. If this goes on, we must signal the fleet to withdraw to Fort Pillow.' },
        { speaker: 'mjthompson', text: 'With the signal flags, Captain Montgomery?', to: 'jemontgomery' },
        { speaker: 'jemontgomery', text: 'No. With a boy in a rowboat.', to: 'mjthompson' },
      ],
    },
  ],

  // Both are made up: the Louisville was up the river, and the Defiance was at New Orleans, where her crew gave her up in April.
  edge: {
    union: {
      text: 'Because New Orleans has fallen, the Mississippi needs less watching elsewhere: the ironclad Louisville comes down to join Captain Davis\'s flotilla early.',
      unit: { id: 'u_louisville', side: 'union', type: 'ironclad', name: 'USS Louisville', leader: 'Cmdr. Benjamin Dove', x: 5, y: 1, hp: 45, order: ATTACK },
    },
    confederate: {
      text: 'Because New Orleans held, the rest of the River Defense Fleet is free to come north: the ram Defiance is with Captain Montgomery.',
      unit: { id: 'c_defiance', side: 'confederate', type: 'gunboat', name: 'Defiance', leader: 'Capt. Joseph McCoy', x: 16, y: 10, hp: 60, order: ATTACK },
    },
  },

  outro: {
    union: [
      { speaker: 'chdavis', text: 'Is the Cincinnati sinking, Commander Stembel?', to: 'stembel' },
      { speaker: 'stembel', text: 'Not enough to mention, Captain Davis.', to: 'chdavis' },
      { speaker: 'chdavis', text: 'Then hang logs along the sides of every ironclad, down to the waterline, to keep the rams off. And nobody is to scrub anything without steam up.' },
      { speaker: 'narrator', text: 'In the real battle the Cincinnati and the Mound City both went to the bottom, in water so shallow that both could be raised. A newspaper in Philadelphia called it a naval triumph for the Union all the same.' },
    ],
    confederate: [
      { speaker: 'mjthompson', text: 'We have beaten the Yankee ironclads, Captain Montgomery, with steamboats!', to: 'jemontgomery' },
      { speaker: 'jemontgomery', text: 'So we have, General Thompson. But the river is shallow here, and the Yankees will come back for whatever we sank. Its chimneys are still showing.', to: 'mjthompson' },
      { speaker: 'narrator', text: 'In the real battle, the rams sank the Cincinnati and the Mound City. The Union raised and mended both, and a newspaper in Philadelphia called the battle a naval triumph. Four weeks later the two fleets met again, at Memphis.' },
    ],
  },
};
