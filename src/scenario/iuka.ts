// Battle of Iuka, September 19, 1862
//
// One tile is roughly 150 yards, and a unit is a regiment or a battery. North is up. Grant sent two columns to trap Sterling Price in Iuka:
// Ord from the northwest and Rosecrans from the southwest. Ord was to attack when he heard Rosecrans's guns. The
// wind blew the sound the other way, and he never did.
//
// Rosecrans came up one road, and told nobody that the other, to Fulton, was open. Price fought until dark and went
// away by it before dawn, with his wagons. So the wagons decide the battle: four of the six have to leave by the Fulton Road.
//
// Dialog is made up, apart from these: Ord did send Price a message that Lee's army had been destroyed at Antietam, and asked him
// to surrender; Price's answer is shortened from his. "Never seen surpassed" is from Price's report. Grant's
// "disappointed" is from his memoirs. The numbers of the 11th Ohio Battery are true: 46 of its 54 gunners were hit.
// General Little was killed sitting on his horse beside Price. He really had been ill for weeks.
//
// Main sources: Wikipedia's "Battle of Iuka", the chart of the Union order of battle on Wikimedia Commons, and "11th Ohio Independent Light Artillery Battery", and the articles on the commanders.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=low hills  ~=West Indian Creek  B=bridge
//              o=farm  t=Iuka

import type { AIOrder, GameState, Scenario, Side, UnitSpec } from '../engine/types';
import { IUKA_HISTORY } from './iukaHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

const GO: AIOrder = { kind: 'exit' };
const wagon = (n: number, name: string, leader: string, x: number): UnitSpec => ({ id: `c_wagons${n}`, side: 'confederate', type: 'wagon', name, leader, x, y: 0, hp: 60, order: GO });
/** Hold the crossroads, then go forward. */
const crossroads = (untilTurn: number): AIOrder => ({ kind: 'defend', x: 9, y: 8, radius: 3, untilTurn });
/** Keep the Yankees off the Fulton Road. */
const screen = (x: number, y: number): AIOrder => ({ kind: 'defend', x, y, radius: 3 });

export const IUKA: Scenario = {
  id: 'iuka-1862',
  title: 'Iuka',
  date: 'September 19, 1862',
  blurb:
    'Sterling Price has walked into the depot at Iuka and found it full of food. Grant sends two armies to catch him there: Rosecrans from the south, and Ord from the north, who is to attack as soon as he hears the guns. ' +
    'The wind is blowing the wrong way. Price wants to be gone by morning, with his wagons, and one road is open.',
  history: IUKA_HISTORY,
  terrainNames: { river: 'West Indian Creek', town: 'Iuka', house: 'Farm', hill: 'Hills' },
  width: 22,
  height: 15,
  map: [
    'ff.f..f..######=######',
    'f.ff.f..f...tt===tt.f.',
    '.f..f.ff....t=====tf..',
    '..f.ff.f~~~~~B~~~B~~~~',
    'f..f.ff.f....=f..==..f',
    '.f..ff.f..of==f..f=.f.',
    'ff.f.f.....==f=====...',
    '.f.ff.f.h======f..=f.f',
    'f.f.hf====hf.f..h.=o..',
    '.ff.f==.h=f.h.fo..=.f.',
    'f..f.=..f===....f.===.',
    '.f.===.ff.f=.f.f..f.=.',
    'f..=..f..f.====..f..==',
    '.f==.ff.f...f.=.f..f.f',
    '..=..f.f.ff..f=.f.f..f',
  ],
  labels: [
    { text: 'Iuka', aka: ['the town', 'the depot'], x: 19.4, y: 1.3, area: [[12, 1, 18, 2]] },
    { text: 'Memphis & Charleston R.R.', aka: ['the railroad'], x: 10.4, y: 0.6, area: [[9, 0, 21, 0, '#']] },
    { text: 'West Indian Creek', aka: ['the creek'], x: 20, y: 2.6, area: [[8, 3, 21, 3]] },
    { text: 'Crossroads', aka: ['the crossroads'], x: 9.4, y: 6.6, area: [[8, 7, 10, 9]] },
    { text: 'Jacinto Road', x: 3.6, y: 10.6, area: [[2, 8, 9, 14, '=']] },
    { text: 'Mill Road', x: 13.6, y: 12.6, area: [[9, 9, 14, 14, '=']] },
    { text: 'Bay Springs Road', x: 15.4, y: 6.7, area: [[11, 6, 17, 7, '=']] },
    { text: 'Fulton Road', x: 19.6, y: 9.6, area: [[17, 3, 21, 12, '=B']] },
  ],
  firstSide: 'union',
  turnLimit: 11,
  turnLimitWinner: 'union',
  nights: [6, 7, 8, 9, 10],
  routThreshold: { union: 0.1, confederate: 0.1 },
  objectives: [],
  exit: { side: 'confederate', x: 21, rows: [11, 13], by: 'the Fulton Road', need: 4, civilians: true, what: "Price's wagons" },
  nightfall: "It is broad daylight, and Price's wagons are still in Iuka. Ord has heard about the battle at last, and is coming down the railroad.",

  units: [
    // ---- Union: Hamilton's division, first up the road ----
    { id: 'u_48in', side: 'union', type: 'infantry', name: '48th Indiana', leader: 'Col. Norman Eddy', x: 7, y: 8, hp: 85, order: crossroads(5) },
    { id: 'u_5ia', side: 'union', type: 'infantry', name: '5th Iowa', leader: 'Col. Charles Matthies', x: 6, y: 9, hp: 95, order: crossroads(6) },
    { id: 'u_11ohio', side: 'union', type: 'artillery', name: '11th Ohio Battery', leader: 'Lt. Cyrus Sears', x: 6, y: 8, hp: 80, order: { kind: 'defend', x: 8, y: 9, radius: 1 } },
    { id: 'u_4mn', side: 'union', type: 'infantry', name: '4th Minnesota', leader: 'Capt. Ebenezer Le Gro', x: 5, y: 10, hp: 85, order: crossroads(6) },
    { id: 'u_26mo', side: 'union', type: 'infantry', name: '26th Missouri', leader: 'Col. George Boomer', x: 5, y: 9, hp: 85, order: crossroads(6) },
    { id: 'u_16ia', side: 'union', type: 'infantry', name: '16th Iowa', leader: 'Col. Alexander Chambers', x: 5, y: 11, hp: 80, order: crossroads(5) },
    { id: 'u_3mich', side: 'union', type: 'cavalry', name: '3rd Michigan Cavalry', leader: 'Capt. Lyman Willcox', x: 7, y: 10, hp: 65, order: { kind: 'defend', x: 18, y: 10, radius: 3 } },

    // ---- Confederate: Hébert's brigade, down from the town ----
    { id: 'c_3la', side: 'confederate', type: 'infantry', name: '3rd Louisiana', leader: 'Lt. Col. J. B. Gilmore', x: 11, y: 7, hp: 90, order: { kind: 'attack' } },
    { id: 'c_3tx', side: 'confederate', type: 'infantry', name: '3rd Texas Cavalry (dismounted)', leader: 'Col. Hinchie Mabry', x: 12, y: 7, hp: 90, order: { kind: 'attack' } },
    { id: 'c_legion', side: 'confederate', type: 'infantry', name: '1st Texas Legion', leader: 'Col. John Whitfield', x: 12, y: 6, hp: 95, order: { kind: 'attack' } },
    { id: 'c_40ms', side: 'confederate', type: 'infantry', name: '40th Mississippi', leader: 'Col. W. Bruce Colbert', x: 11, y: 6, hp: 80, order: { kind: 'attack' } },
    { id: 'c_14ark', side: 'confederate', type: 'infantry', name: '14th and 17th Arkansas', leader: 'Lt. Col. John Griffith', x: 13, y: 5, hp: 75, order: { kind: 'attack' } },
    { id: 'c_dawson', side: 'confederate', type: 'artillery', name: 'St. Louis Battery (Dawson)', leader: 'Capt. William Dawson', x: 13, y: 6, hp: 75, order: { kind: 'defend', x: 12, y: 7, radius: 2 } },
    // ---- Confederate: Armstrong's cavalry ----
    { id: 'c_armstrong', side: 'confederate', type: 'cavalry', name: "Armstrong's Cavalry", leader: 'Brig. Gen. Frank Armstrong', x: 18, y: 7, hp: 70, order: screen(18, 9) },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_10ia', side: 'union', type: 'infantry', name: '10th Iowa', leader: 'Col. Nicholas Perczel', x: 2, y: 14, hp: 80, order: { kind: 'defend', x: 7, y: 7, radius: 3, untilTurn: 6 } },
        { id: 'u_17ia', side: 'union', type: 'infantry', name: '17th Iowa', leader: 'Col. John Rankin', x: 3, y: 14, hp: 70, order: crossroads(6) },
        { id: 'u_80oh', side: 'union', type: 'infantry', name: '80th Ohio', leader: 'Col. Ephraim Eckley', x: 1, y: 14, hp: 75, order: { kind: 'defend', x: 10, y: 11, radius: 3, untilTurn: 5 } },
        { id: 'u_10mo', side: 'union', type: 'infantry', name: '10th Missouri', leader: 'Maj. Francis Deimling', x: 0, y: 14, hp: 75, order: { kind: 'defend', x: 10, y: 11, radius: 3, untilTurn: 5 } },
      ],
    },
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_11mo', side: 'union', type: 'infantry', name: '11th Missouri', leader: 'Maj. Andrew Weber', x: 2, y: 14, hp: 90, order: { kind: 'attack' } },
        { id: 'u_26il', side: 'union', type: 'infantry', name: '26th Illinois', leader: 'Col. John Loomis', x: 14, y: 14, hp: 75, order: { kind: 'defend', x: 20, y: 10, radius: 2 } },
        { id: 'u_47il', side: 'union', type: 'infantry', name: '47th Illinois', leader: 'Lt. Col. William Thrush', x: 15, y: 14, hp: 75, order: { kind: 'defend', x: 20, y: 12, radius: 2 } },
        { id: 'u_spoor', side: 'union', type: 'artillery', name: '2nd Iowa Battery (Spoor)', leader: 'Capt. Nelson Spoor', x: 3, y: 14, hp: 75, order: { kind: 'attack' } },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [
        { id: 'u_39oh', side: 'union', type: 'infantry', name: '39th Ohio', leader: 'Maj. Edward Noyes', x: 2, y: 14, hp: 80, order: { kind: 'attack' } },
        { id: 'u_63oh', side: 'union', type: 'infantry', name: '63rd Ohio', leader: 'Col. John Sprague', x: 3, y: 14, hp: 75, order: { kind: 'attack' } },
      ],
    },
    {
      turn: 2, side: 'confederate',
      units: [
        { id: 'c_37al', side: 'confederate', type: 'infantry', name: '37th Alabama', leader: 'Col. James Dowdell', x: 15, y: 0, hp: 75, order: { kind: 'attack' } },
        { id: 'c_36ms', side: 'confederate', type: 'infantry', name: '36th Mississippi', leader: 'Col. William Witherspoon', x: 14, y: 0, hp: 75, order: { kind: 'attack' } },
        { id: 'c_37ms', side: 'confederate', type: 'infantry', name: '37th Mississippi', leader: 'Col. Robert McLain', x: 16, y: 0, hp: 75, order: screen(19, 9) },
        { id: 'c_38ms', side: 'confederate', type: 'infantry', name: '38th Mississippi', leader: 'Col. Fleming Adams', x: 17, y: 0, hp: 68, order: screen(19, 10) },
      ],
    },
    { turn: 5, side: 'confederate', units: [wagon(1, 'Commissary Wagons', 'Bacon, flour and coffee', 15), wagon(2, 'Ammunition Train', '13,000 cartridges, so far', 14)] },
    {
      turn: 5, side: 'confederate',
      units: [
        { id: 'c_2mo', side: 'confederate', type: 'infantry', name: "Gates's Brigade (2nd Missouri)", leader: 'Lt. Col. Francis Cockrell', x: 13, y: 0, hp: 90, order: { kind: 'defend', x: 13, y: 4, radius: 3 } },
        { id: 'c_wade', side: 'confederate', type: 'artillery', name: "Gates's Guns (Wade)", leader: 'Capt. William Wade', x: 16, y: 0, hp: 75, order: { kind: 'defend', x: 14, y: 4, radius: 2 } },
      ],
    },
    { turn: 6, side: 'confederate', units: [wagon(3, 'Quartermaster Wagons', 'New blue trousers', 15), wagon(4, 'Hospital Wagons', 'Those who can be moved', 14)] },
    { turn: 7, side: 'confederate', units: [wagon(5, "Sutler's Wagons", 'Cheese, brandy and canned lobster', 15), wagon(6, 'Headquarters Wagons', "General Price's papers", 14)] },
  ],

  characters: [
    { id: 'rosecrans', name: 'William Rosecrans', title: 'Brig. Gen., Army of the Mississippi', side: 'union', at: { x: 4, y: 12 } },
    { id: 'cshamilton', name: 'Charles S. Hamilton', title: 'Brig. Gen., Third Division', side: 'union', units: ['u_48in', 'u_5ia', 'u_4mn', 'u_26mo', 'u_16ia', 'u_11ohio', 'u_10ia', 'u_17ia', 'u_80oh', 'u_10mo'] },
    { id: 'sanborn', name: 'John B. Sanborn', title: "Col., Hamilton's 1st Brigade", side: 'union', units: ['u_48in', 'u_5ia', 'u_4mn', 'u_26mo', 'u_16ia'] },
    { id: 'sears', name: 'Cyrus Sears', title: 'Lt., 11th Ohio Battery', side: 'union', units: ['u_11ohio'] },
    { id: 'stanley', name: 'David Stanley', title: 'Brig. Gen., Second Division', side: 'union', units: ['u_11mo', 'u_26il', 'u_47il', 'u_spoor', 'u_39oh', 'u_63oh'] },
    { id: 'mower', name: 'Joseph A. Mower', title: "Col., Stanley's 2nd Brigade", side: 'union', units: ['u_11mo', 'u_26il', 'u_47il'] },
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Maj. Gen., at Burnsville', side: 'union' },
    { id: 'ord', name: 'Edward O. C. Ord', title: 'Maj. Gen., four miles from Iuka', side: 'union' },
    { id: 'price', name: 'Sterling Price', title: 'Maj. Gen., Army of the West', side: 'confederate', at: { x: 14, y: 3 } },
    { id: 'hlittle', name: 'Henry Little', title: 'Brig. Gen., First Division', side: 'confederate', units: ['c_3la', 'c_3tx', 'c_legion', 'c_40ms', 'c_14ark', 'c_37al', 'c_36ms', 'c_37ms', 'c_38ms', 'c_2mo'] },
    { id: 'hebert', name: 'Louis Hébert', title: "Brig. Gen., Little's 2nd Brigade", side: 'confederate', units: ['c_3la', 'c_3tx', 'c_legion', 'c_40ms', 'c_14ark', 'c_dawson'] },
    { id: 'whitfield', name: 'John W. Whitfield', title: 'Col., 1st Texas Legion', side: 'confederate', units: ['c_legion'] },
    { id: 'narrator', name: 'September 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command the army of General Rosecrans, who thought of the plan. General Ord attacks Iuka from the northwest as soon as he hears your guns, and you cut off the enemy's retreat.",
      "You are late, and on one muddy road, a regiment at a time. Sanborn's brigade is at the crossroads. Sullivan, Mower and Fuller are coming up behind.",
      "Price has a great many wagons in Iuka, most of them yours until last Saturday. From turn 5 they come out of the town and make for the Fulton Road, and the east edge of the map.",
      'Nobody is guarding that road. The Mill Road goes most of the way there. You might think about it.',
      'VICTORY: Catch three of the six wagons, or keep them from getting away until morning (the end of turn 11), or break the Confederate army (reduce it below 10% strength).',
      'DEFEAT: Four of the wagons leave by the Fulton Road, or your army falls below 10% strength.',
    ],
    confederate: [
      'You command the army of General Price, who has had a very good week. The Yankees left Iuka in a hurry, and left the depot behind: bacon, coffee, cheese, and a quantity of brandy.',
      'You were going to leave in the morning. But there is an army on the Jacinto Road, a mile and a half from the town, and another one in the north that has not said a word all day.',
      "Send Hébert down to the crossroads to stop them, with Martin's brigade behind. The Ohio battery there is alone on its hill.",
      'The wagons are being loaded, and leave from turn 5 to turn 7. They go over the eastern bridge, down the Fulton Road and off the east edge of the map. Any attack takes a wagon, so keep the road clear.',
      'VICTORY: Get four of the six wagons away by the Fulton Road before the end of turn 11, or break the Union army (reduce it below 10% strength).',
      'DEFEAT: Three of the wagons are caught, or they are still here in the morning, or your army falls below 10% strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'grant', text: 'You will attack from the north, General Ord, when you hear the guns of General Rosecrans in the south.', to: 'ord' },
        { speaker: 'ord', text: 'And if I do not hear them, sir?', to: 'grant' },
        { speaker: 'grant', text: 'It is a battle. Everybody will hear it.', to: 'ord' },
        { speaker: 'narrator', text: 'It is half past four in the afternoon. A fresh wind is blowing from the north.' },
      ],
    },
    {
      id: 'late',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'cshamilton', text: 'My skirmishers have found the enemy, General. All of them, I think.', to: 'rosecrans', places: ['Crossroads'] },
        { speaker: 'rosecrans', text: 'Put your guns on that hill, and hold on. Stanley is right behind you.', to: 'cshamilton' },
        { speaker: 'cshamilton', text: 'How far right behind me?', to: 'rosecrans' },
        { speaker: 'rosecrans', text: 'He took a wrong turn.', to: 'cshamilton' },
      ],
    },
    {
      id: 'surrender',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'ord', text: "General Lee's army has been destroyed at Antietam. To avoid useless bloodshed, I ask you to lay down your arms.", to: 'price' },
        { speaker: 'price', text: 'If that were so, sir, it would only move my men to greater exertions. They will lay down their arms when the independence of the Confederate States is recognized.', to: 'ord' },
        { speaker: 'hlittle', text: 'Is it true, about Lee?', to: 'price' },
        { speaker: 'price', text: 'If he had been destroyed, they would not have to write and tell me. Go and see who is on the Jacinto Road.', to: 'hlittle', places: ['Jacinto Road'] },
      ],
    },
    {
      id: 'battery',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && !!unit(s, 'u_11ohio'),
      lines: [
        { speaker: 'sears', text: 'They have come at us twice, and I have no horses left. We shall have to stay.', to: 'sanborn' },
        { speaker: 'sanborn', text: 'Is this your first battle, Lieutenant?', to: 'sears' },
        { speaker: 'sears', text: 'It is the first one that has come this close, sir.', to: 'sanborn' },
        { speaker: 'narrator', text: 'By dark 46 of its 54 gunners will have been hit. Lieutenant Sears gets the Medal of Honor, thirty years later.' },
      ],
    },
    {
      id: 'no_sound',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'grant', text: 'Have you heard anything?', to: 'ord' },
        { speaker: 'ord', text: 'A woodpecker.', to: 'grant' },
        { speaker: 'grant', text: 'Rosecrans must be late.', to: 'ord' },
        { speaker: 'narrator', text: 'Four miles away, eight thousand men are shooting at one another as fast as they can load.' },
      ],
    },
    {
      id: 'little_falls',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'narrator', text: 'Price and Little are sitting on their horses behind the line, talking about the next attack. A bullet goes under the arm of the one, and kills the other.' },
        { speaker: 'price', text: 'Little! My Little!' },
        { speaker: 'hebert', text: 'The guns are ours, General, and the hill. What are his orders?', to: 'price' },
        { speaker: 'price', text: 'There are no more orders from him. You have the division.', to: 'hebert' },
      ],
    },
    {
      id: 'wagons',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'price', text: 'Get the wagons on the road. I am not leaving that cheese for General Grant.', places: ['Fulton Road', 'Iuka'] },
        { speaker: 'hebert', text: 'They will hear us going, sir.', to: 'price' },
        { speaker: 'price', text: 'Nobody up there has heard anything all day.', to: 'hebert' },
      ],
    },
    {
      id: 'the_road',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5 && !!unit(s, 'u_11mo'),
      lines: [
        { speaker: 'mower', text: 'Is somebody on the Fulton Road, sir?', to: 'stanley', places: ['Fulton Road'] },
        { speaker: 'stanley', text: 'That was in the plan. Then we made a better plan, with only one road in it.', to: 'mower' },
        { speaker: 'mower', text: 'So that they can leave.', to: 'stanley' },
        { speaker: 'stanley', text: 'When you put it like that, Colonel, I believe you had better go and look.', to: 'mower' },
      ],
    },
    {
      id: 'surpassed',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6 && !!unit(s, 'c_legion'),
      lines: [
        { speaker: 'whitfield', text: 'We have been in among those guns three times. We have them, but the horses are all dead, and we cannot move them an inch.', to: 'price' },
        { speaker: 'price', text: 'I have never seen that surpassed, Colonel. Leave them. They are too heavy, and we have cheese.', to: 'whitfield' },
      ],
    },
    {
      id: 'dark',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'cshamilton', text: 'There is a great noise of wheels over there in the dark, General.', to: 'rosecrans' },
        { speaker: 'rosecrans', text: 'He is bringing up his artillery. We shall fight in the morning.', to: 'cshamilton' },
        { speaker: 'cshamilton', text: 'It seems to be going away, sir.', to: 'rosecrans' },
      ],
    },
    {
      id: 'first_away',
      trigger: 'afterAction',
      when: (s) => s.escaped.length === 1,
      lines: [
        { speaker: 'price', text: 'There goes the first of them! Keep closed up, boys, and nobody touch the brandy.', places: ['Fulton Road'] },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'rosecrans', text: 'Where in the name of God is Grant?' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'hebert', text: 'We cannot stop them much longer, General.', to: 'price' },
        { speaker: 'price', text: 'You only have to stop them until the mules are over the bridge.', to: 'hebert' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because Antietam was won, Ord has ridden right up to Iuka to tell Price about it, and he is close enough to hear the guns. One of his regiments is coming.',
      unit: { id: 'u_ord', side: 'union', type: 'infantry', name: "Ord's Advance Guard", leader: 'They heard it', x: 6, y: 1, hp: 60, order: { kind: 'attack' } },
    },
    confederate: {
      text: 'Because Lee stood his ground at Antietam, nobody in Iuka believes a word of what Ord writes, and more men have come in: Wirt Adams and his Mississippi cavalry are on the Fulton Road.',
      unit: { id: 'c_wirtadams', side: 'confederate', type: 'cavalry', name: "Adams's Mississippi Cavalry", leader: 'Col. Wirt Adams', x: 19, y: 10, hp: 60, order: screen(19, 10) },
    },
  },

  outro: {
    union: [
      { speaker: 'grant', text: 'I am told there was a battle.', to: 'rosecrans' },
      { speaker: 'rosecrans', text: 'There was, sir. You could have come.', to: 'grant' },
      { speaker: 'ord', text: 'What is in all the wagons?' },
      { speaker: 'rosecrans', text: 'Our cheese.', to: 'ord' },
    ],
    confederate: [
      { speaker: 'stanley', text: 'The town is empty, General. They went by the Fulton Road.', to: 'rosecrans', places: ['Iuka', 'Fulton Road'] },
      { speaker: 'grant', text: 'I thought that you were on the Fulton Road.', to: 'rosecrans' },
      { speaker: 'rosecrans', text: 'I thought that you were attacking from the north.', to: 'grant' },
      { speaker: 'narrator', text: 'Grant wrote in his memoirs that he was disappointed at the result, but had so high an opinion of General Rosecrans that he found no fault at the time. He found some later.' },
    ],
  },
};
