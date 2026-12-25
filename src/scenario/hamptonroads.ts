// Battle of Hampton Roads, March 8-9, 1862
//
// One tile is very roughly 700 yards. North is up: Newport News and Fort Monroe are on the north
// shore, the James River comes in at the left, and the Elizabeth River, from Norfolk, at the bottom.
// The roadstead is squeezed from east to west.
//
// The Confederates had raised the burned hull of the frigate Merrimack at Norfolk and built an iron
// casemate on it. On March 8 Franklin Buchanan brought her out as the Virginia. She rammed and sank
// the Cumberland and set the Congress on fire. The Minnesota, hurrying up to help, ran aground, and
// was saved by the falling tide and the dark. That night the Monitor came in from New York. In the
// morning the two ironclads fought each other for some three hours, and neither could sink the other.
// Turns 1 to 6 are March 8, and turns 7 to 12 are March 9.
//
// Dialog is dramatized. What is on record, and what isn't, is marked in comments.
//
// Main sources: Wikipedia's "Battle of Hampton Roads" and its order of battle, "CSS Virginia",
// "USS Monitor", "USS Congress (1841)", "USS Cumberland (1842)", "USS Minnesota (1855)",
// "Joseph B. Smith" and "John Lorimer Worden".
//
// Map legend:  w=the roads and the rivers  .=fields  ==road  W=fort or battery  o=house  f=woods  t=village

import type { AIOrder, GameState, Scenario } from '../engine/types';
import { HAMPTON_ROADS_HISTORY } from './hamptonroadsHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);

/** The computer's squadron does what Buchanan did: the two sailing ships first, and then the Minnesota. */
const SAILING_SHIPS_FIRST: AIOrder = { kind: 'defend', x: 14, y: 6, radius: 2, hunt: ['u_cumberland', 'u_congress'], untilGone: ['u_cumberland', 'u_congress'], untilTurn: 5 };
/** The computer's Union ships stay close around the Minnesota. */
const BY_THE_MINNESOTA: AIOrder = { kind: 'defend', x: 15, y: 5, radius: 1 };

export const HAMPTON_ROADS: Scenario = {
  id: 'hampton-roads-1862',
  title: 'Hampton Roads',
  date: 'March 8-9, 1862',
  blurb:
    'The Union navy blockades Norfolk, Virginia, with the finest wooden warships in the world. Up the Elizabeth River, the Confederates have built an iron barn on the hull of a burned Union frigate and called it the Virginia, and nobody knows whether it floats. ' +
    'It does. The Union has an ironclad of its own, the Monitor, but she is still at sea, and leaking.',
  history: HAMPTON_ROADS_HISTORY,
  coast: true,
  terrainNames: { water: 'Hampton Roads', fort: 'Battery', town: 'Hampton' },
  width: 22,
  height: 15,
  naval: true,
  // the shoal kept the Virginia, which drew 22 feet, from ever getting close
  flagship: { side: 'union', unit: 'u_minnesota', name: 'USS Minnesota', armor: 0.2, lost: 'The Minnesota is burning on the mud.' },
  armor: { c_virginia: 0.6, u_monitor: 0.5 },
  aground: ['u_minnesota', 'u_cumberland', 'u_congress'],
  map: [
    'wwf..o....f....f.o..f.',
    'www..====....f.====...',
    'www.WW..===tt===..=WW.',
    'wwwww......t..f..wwWWw',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    '.f.wwwwwwwwwwwwwWW...f',
    '..o..wwwwWwwwww..=.o..',
    'f..===.www.wwww.f=....',
    '..f....www..www..=..f.',
  ],
  labels: [
    { text: 'Newport News', aka: ['Newport News Point', 'the batteries'], x: 5.5, y: 0.6, area: [[3, 0, 8, 3]] },
    { text: 'Hampton', x: 12, y: 1.4, area: [[11, 2, 12, 3, 't']] },
    { text: 'Fort Monroe', aka: ['the fort'], x: 20, y: 1.4, area: [[19, 2, 20, 3, 'W']] },
    { text: 'James River', x: 1, y: 5.6, area: [[0, 0, 2, 7, 'w']] },
    { text: 'Hampton Roads', aka: ['the roads'], x: 8, y: 7.6, area: [[3, 4, 21, 10, 'w']] },
    { text: "Sewell's Point", x: 18.5, y: 11.4, area: [[15, 11, 21, 12]] },
    { text: 'Craney Island', x: 8.5, y: 11.4, area: [[9, 12, 9, 12, 'W']] },
    { text: 'Elizabeth River', aka: ['the river to Norfolk'], x: 13, y: 13.6, area: [[11, 12, 14, 14, 'w']] },
  ],
  firstSide: 'confederate',
  turnLimit: 12,
  turnLimitWinner: 'union',
  nights: [6],
  nightfall: 'The tide is falling, and the Virginia has gone back to Norfolk. The Minnesota is still there.',
  routThreshold: { union: 0.3, confederate: 0.3 },
  objectives: [],

  units: [
    // ---- Union: the blockading squadron. The two off Newport News are sailing ships, at anchor in a calm ----
    { id: 'u_cumberland', side: 'union', type: 'gunboat', name: 'USS Cumberland', leader: 'Lt. George Morris', x: 4, y: 5, hp: 80, order: { kind: 'hold', radius: 0 } },
    { id: 'u_congress', side: 'union', type: 'gunboat', name: 'USS Congress', leader: 'Lt. Joseph B. Smith', x: 7, y: 5, hp: 80, order: { kind: 'hold', radius: 0 } },
    { id: 'u_minnesota', side: 'union', type: 'gunboat', name: 'USS Minnesota', leader: 'Capt. Gershom Van Brunt', x: 14, y: 4, hp: 85, order: { kind: 'hold', radius: 0 } },
    { id: 'u_roanoke', side: 'union', type: 'gunboat', name: 'USS Roanoke', leader: 'Capt. John Marston', x: 18, y: 5, hp: 70, order: BY_THE_MINNESOTA },
    { id: 'u_stlawrence', side: 'union', type: 'gunboat', name: 'USS St. Lawrence', leader: 'Capt. Hugh Purviance', x: 20, y: 5, hp: 60, order: BY_THE_MINNESOTA },
    { id: 'u_zouave', side: 'union', type: 'gunboat', name: 'Tug Zouave', leader: 'Acting Master Henry Reaney', x: 6, y: 4, hp: 35 },
    { id: 'u_battery1', side: 'union', type: 'artillery', name: 'Newport News Battery', leader: 'Union gunners', x: 4, y: 2, hp: 60, order: { kind: 'hold', radius: 0 } },
    { id: 'u_battery2', side: 'union', type: 'infantry', name: 'Newport News Garrison', leader: 'Riflemen on the beach', x: 5, y: 3, hp: 60, order: { kind: 'hold', radius: 1 } },

    // ---- Confederate: the Virginia and her two escorts, out of the Elizabeth River ----
    { id: 'c_virginia', side: 'confederate', type: 'ironclad', name: 'CSS Virginia', leader: 'Flag Officer Franklin Buchanan', x: 12, y: 13, order: SAILING_SHIPS_FIRST },
    { id: 'c_raleigh', side: 'confederate', type: 'gunboat', name: 'CSS Raleigh', leader: 'Lt. Joseph Alexander', x: 13, y: 14, hp: 45, order: SAILING_SHIPS_FIRST },
    { id: 'c_beaufort', side: 'confederate', type: 'gunboat', name: 'CSS Beaufort', leader: 'Lt. William Parker', x: 12, y: 14, hp: 45, order: SAILING_SHIPS_FIRST },
    { id: 'c_sewells', side: 'confederate', type: 'artillery', name: "Sewell's Point Battery", leader: 'Heavy artillery', x: 16, y: 11, hp: 70, order: { kind: 'hold', radius: 0 } },
  ],

  reinforcements: [
    {
      turn: 3,
      side: 'confederate',
      from: 'west',
      units: [
        { id: 'c_patrickhenry', side: 'confederate', type: 'gunboat', name: 'CSS Patrick Henry', leader: 'Cmdr. John Tucker', x: 0, y: 5, hp: 70, order: SAILING_SHIPS_FIRST },
        { id: 'c_jamestown', side: 'confederate', type: 'gunboat', name: 'CSS Jamestown', leader: 'Lt. Joseph Barney', x: 0, y: 6, hp: 60, order: SAILING_SHIPS_FIRST },
        { id: 'c_teaser', side: 'confederate', type: 'gunboat', name: 'CSS Teaser', leader: 'Lt. William Webb', x: 0, y: 7, hp: 35, order: SAILING_SHIPS_FIRST },
      ],
    },
    {
      turn: 6,
      side: 'union',
      from: 'east',
      units: [{ id: 'u_monitor', side: 'union', type: 'ironclad', name: 'USS Monitor', leader: 'Lt. John Worden', x: 21, y: 6, order: { kind: 'defend', x: 14, y: 6, radius: 1, hunt: ['c_virginia'] } }],
    },
  ],

  characters: [
    { id: 'vanbrunt', name: 'Gershom Van Brunt', title: 'Capt., USS Minnesota', side: 'union', units: ['u_minnesota'] },
    { id: 'gumorris', name: 'George U. Morris', title: 'Lt., in command of the Cumberland', side: 'union', units: ['u_cumberland'] },
    { id: 'jbsmith', name: 'Joseph B. Smith', title: 'Lt., in command of the Congress', side: 'union', units: ['u_congress'] },
    { id: 'worden', name: 'John L. Worden', title: 'Lt., USS Monitor', side: 'union', units: ['u_monitor'], at: { x: 23, y: 6 } },
    { id: 'sdgreene', name: 'Samuel Dana Greene', title: 'Lt., in the turret of the Monitor', side: 'union', at: 'u_monitor' },
    { id: 'buchanan', name: 'Franklin Buchanan', title: 'Flag Officer, commanding the squadron', side: 'confederate', units: ['c_virginia'] },
    { id: 'cjones', name: 'Catesby ap R. Jones', title: 'Lt., second in command of the Virginia', side: 'confederate', at: 'c_virginia' },
    { id: 'jrtucker', name: 'John R. Tucker', title: 'Cmdr., James River Squadron', side: 'confederate', units: ['c_patrickhenry', 'c_jamestown', 'c_teaser'], at: { x: -2, y: 5 } },
    { id: 'narrator', name: 'March 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You command the Union blockade in Hampton Roads: tall wooden ships, and cannon on the shore at Newport News, in the top left of the map.',
      'The Cumberland and the Congress, off Newport News, are sailing ships at anchor with no wind. The Minnesota has run aground. All three can fire, and none can move.',
      'The Confederate ironclad Virginia is coming out of the Elizabeth River, at the bottom of the map. Most of what you fire will bounce off her.',
      'Your own ironclad, the Monitor, arrives from New York on turn 6, from the right. She has only two guns, and has nearly sunk twice on the way. Put her between the Virginia and the Minnesota.',
      'VICTORY: If the USS Minnesota is still afloat after turn 12, or if you reduce the Confederate squadron below 30% of its strength, then you have won.',
      'DEFEAT: If you lose the Minnesota, or if your force falls below 30% of its strength, then the blockade is broken and you will lose. Ships count toward your strength.',
    ],
    confederate: [
      'You are Flag Officer Franklin Buchanan. You command the ironclad Virginia, which was once the Union frigate Merrimack, and the gunboats that go with her. Today is her trial run. Her crew have never fired her guns.',
      'The Union ships Cumberland and Congress lie at anchor off Newport News, in the top left of the map, and cannot move. They are the easy ones.',
      'The Union frigate Minnesota has run aground, and is worth more than both. But the Virginia needs 22 feet of water, and cannot get close to her: every hit on the Minnesota does 20% less damage.',
      "Commander John Tucker's three gunboats come down the James River on turn 3.",
      'VICTORY: If you destroy the USS Minnesota by the end of turn 12, or reduce the Union force below 30% of its strength, then you have won.',
      'DEFEAT: If the Minnesota is still afloat after turn 12, or if your force falls below 30% of its strength, then you will lose. Ships count toward your strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "Hampton Roads, Virginia, Saturday, March 8, 1862, a little before one in the afternoon. It is washday, and the Union squadron's laundry is hanging in the rigging." },
        // the wash in the rigging is an old story of that day, not in the sources above; the words here are all made up
        { speaker: 'gumorris', text: 'There is smoke on the Elizabeth River, where the Confederates are. A great deal of smoke, coming out of what seems to be the roof of a barn.', places: ['Elizabeth River'] },
        { speaker: 'jbsmith', text: 'A floating roof, Lieutenant Morris? What is under the roof?', to: 'gumorris' },
        { speaker: 'gumorris', text: 'The Merrimack, I am afraid. The rebels have raised our old frigate and covered her with iron. We had better take in the washing.', to: 'jbsmith' },
        // she really went into battle on what was meant to be her trial run, with workmen barely off her
        { speaker: 'cjones', text: 'The crew believe that this is only the Virginia\'s trial trip, Flag Officer Buchanan.', to: 'buchanan' },
        { speaker: 'buchanan', text: 'It is, Lieutenant Jones. We are going to try her on the Cumberland, the Yankee ship over there off Newport News.', to: 'cjones', places: [{ x: 4, y: 5 }] },
      ],
    },
    {
      id: 'steering',
      trigger: 'turnStart',
      when: (s) => s.turn === 2 && s.active === 'confederate' && !!unit(s, 'c_virginia'),
      lines: [
        // five or six knots, and three quarters of an hour to turn in a circle: both are on record
        { speaker: 'cjones', text: 'The Virginia goes no faster than a man can walk quickly, sir, and takes three quarters of an hour to turn around.', to: 'buchanan' },
        { speaker: 'buchanan', text: 'Then we shall not turn around.', to: 'cjones' },
      ],
    },
    {
      id: 'bounce',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.unit?.side === 'union' && ctx.target?.id === 'c_virginia' && ctx.target.hp > 0,
      lines: [
        { speaker: 'gumorris', text: 'We are hitting the Virginia with everything we have, and the cannonballs bounce off. Has she noticed that we are here?' },
        { speaker: 'cjones', text: 'The Yankees have shot away our flagstaff, sir, and the smokestack looks like a cheese grater. But nothing has come through the iron.', to: 'buchanan' },
      ],
    },
    {
      id: 'james_river',
      trigger: 'turnStart',
      when: (s) => s.turn === 3 && s.active === 'confederate',
      lines: [
        { speaker: 'jrtucker', text: 'My three gunboats have come down the James River and past the Yankee cannon at Newport News. They seemed to be very busy with you, Flag Officer Buchanan.', to: 'buchanan', places: ['James River'] },
      ],
    },
    {
      id: 'cumberland',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'u_cumberland') && !s.result,
      lines: [
        { speaker: 'narrator', text: 'The Cumberland went down with her guns still firing and her flag still flying. In the real battle the Virginia rammed her, and left half of the iron ram in her side.' },
        // his report says that they "sank with the American flag flying at the peak"
        { speaker: 'gumorris', text: 'The Cumberland never surrendered. Write that down. Her flag is still flying above the water. It is only the ship that is lower.' },
      ],
    },
    {
      id: 'congress',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'u_congress') && !s.result,
      lines: [
        // all on record: his brother McKean was aboard the Congress, and Buchanan was shot from the shore after she surrendered
        { speaker: 'narrator', text: "The Union ship Congress is on fire, and has raised a white flag. Lieutenant Joseph Smith, who commanded her, is dead. Flag Officer Buchanan's own brother is one of her officers." },
        { speaker: 'narrator', text: 'In Washington, the lieutenant\'s father, Captain Joseph Smith, heard that the Congress had surrendered, and said: "Then Joe is dead."' },
      ],
    },
    {
      id: 'wounded',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && !unit(s, 'u_congress') && !!unit(s, 'c_virginia') && s.turn <= 9,
      lines: [
        // he really was hit by a rifle ball from the shore while he stood on top of her; the words are made up
        { speaker: 'cjones', text: 'Flag Officer Buchanan, you are standing on the roof of our ironclad with a rifle in your hands, and the Yankees on the shore are shooting at you.', to: 'buchanan' },
        { speaker: 'buchanan', text: 'The Congress had raised a white flag, Lieutenant Jones, and they fired at the men I sent to her. I am firing back. Ah.', to: 'cjones' },
        { speaker: 'cjones', text: 'Ah, sir?', to: 'buchanan' },
        { speaker: 'buchanan', text: 'I have been hit in the leg. You command the Virginia now, Lieutenant Jones.', to: 'cjones' },
      ],
    },
    {
      id: 'monitor',
      trigger: 'turnStart',
      when: (s) => s.turn === 6 && s.active === 'union',
      lines: [
        { speaker: 'narrator', text: 'It is night. Something very low and very odd comes in from the sea past Fort Monroe.', places: ['Fort Monroe'] },
        { speaker: 'vanbrunt', text: 'Is the Monitor the help that New York has sent to the Minnesota? Where is the rest of your ship, Lieutenant Worden?', to: 'worden' },
        { speaker: 'worden', text: 'The rest of the Monitor is under water, Captain Van Brunt. It is supposed to be. Most of the time.', to: 'vanbrunt' },
        { speaker: 'sdgreene', text: 'We have only two guns, sir, but they are in an iron turret that turns around.', to: 'vanbrunt' },
      ],
    },
    {
      id: 'cheesebox',
      trigger: 'turnStart',
      when: (s) => s.turn === 7 && s.active === 'confederate' && !!unit(s, 'u_monitor') && !!unit(s, 'c_virginia'),
      lines: [
        // the crowds are often told of, but are not in the sources above
        { speaker: 'narrator', text: 'Sunday, March 9. Thousands of people have come down to the shore on both sides to watch.' },
        // "cheesebox on a raft" is what the newspapers called her; these words are made up
        { speaker: 'cjones', text: 'What is that beside the Minnesota? It looks like a cheesebox on a raft.' },
        { speaker: 'jrtucker', text: 'Perhaps the Yankees are sending the Minnesota her lunch, Lieutenant Jones.', to: 'cjones' },
      ],
    },
    {
      id: 'duel',
      trigger: 'afterAction',
      when: (_s, ctx) =>
        ctx?.kind === 'attack' && !!ctx.target && !!ctx.unit && [ctx.unit.id, ctx.target.id].includes('u_monitor') && [ctx.unit.id, ctx.target.id].includes('c_virginia') && ctx.target.hp > 0 && ctx.unit.hp > 0,
      lines: [
        { speaker: 'narrator', text: 'For the first time in history, two ironclads are fighting each other: the Virginia and the Monitor. It is extremely loud, and not much is happening.' },
        { speaker: 'sdgreene', text: 'The Monitor\'s turret will not stop turning when I want it to, Lieutenant Worden. I shall have to fire as the Virginia goes by.', to: 'worden' },
        { speaker: 'cjones', text: 'Gunners of the Virginia, why have you stopped firing at the Monitor?' },
        // close to an old story of one of the Virginia's officers; not in the sources above
        { speaker: 'cjones', text: 'My gunners say that powder is precious, and that they could do the Monitor as much damage by snapping their fingers at her.' },
      ],
    },
    {
      id: 'worden_blind',
      trigger: 'afterAction',
      when: (s) => (unit(s, 'u_monitor')?.hp ?? 100) < 80 && !s.result,
      lines: [
        // a shell did burst on the slit of the pilothouse while he was looking out of it, and Greene took over
        { speaker: 'narrator', text: 'A shell bursts against the pilothouse of the Monitor, just where Lieutenant Worden is looking out of a slit in the iron.' },
        { speaker: 'worden', text: 'I cannot see. Take command of the Monitor, Lieutenant Greene. Save the Minnesota, if you can.', to: 'sdgreene' },
        { speaker: 'sdgreene', text: 'I am twenty-three, sir. Yes, sir.', to: 'worden' },
      ],
    },
    {
      id: 'minnesota_hurt',
      trigger: 'afterAction',
      when: (s) => (unit(s, 'u_minnesota')?.hp ?? 100) < 50 && !s.result,
      lines: [
        { speaker: 'vanbrunt', text: 'Every time the Minnesota fires all her guns at once, it pushes her further up the mud. We shall be in the village of Hampton by supper.', places: ['Hampton'] },
      ],
    },
  ],

  // both are made up, though the Cambridge was with the squadron
  edge: {
    union: {
      text: 'Because General Curtis held on at Pea Ridge, Missouri is safe, and the Navy Department can spare a ship from the rivers and sounds: the steamer Cambridge is in Hampton Roads, ready to fight.',
      unit: { id: 'u_cambridge', side: 'union', type: 'gunboat', name: 'USS Cambridge', leader: 'Cmdr. William Parker', x: 19, y: 6, hp: 50, order: BY_THE_MINNESOTA },
    },
    confederate: {
      text: "Because General Van Dorn won at Pea Ridge, Washington is looking the other way, at Missouri, and Norfolk has finished one more gunboat in time to go out with the Virginia.",
      unit: { id: 'c_norfolk', side: 'confederate', type: 'gunboat', name: 'Norfolk Gunboat', leader: 'The paint is still wet', x: 14, y: 14, hp: 45, order: SAILING_SHIPS_FIRST },
    },
  },

  outro: {
    union: [
      { speaker: 'cjones', text: 'The pilots say that the tide is going out. If the Virginia stays here, she will run aground too. We are going back to Norfolk.' },
      // the first part is from his report, and is real
      { speaker: 'vanbrunt', text: 'All on board felt we had a friend that would stand by us in our hour of trial. I take back what I said about the rest of the Monitor.', to: 'worden' },
      { speaker: 'narrator', text: 'In the real battle the Monitor and the Virginia fought for three hours, and both sides said that they had won. The two ironclads never fought each other again. The Virginia was blown up by her own crew in May, when Norfolk was lost, and the Monitor sank in a storm on the last night of the year. But every wooden navy in the world was out of date.' },
    ],
    confederate: [
      { speaker: 'cjones', text: 'The Yankee squadron is beaten, sir. What shall I write in the log about the Virginia\'s trial trip?', to: 'buchanan' },
      { speaker: 'buchanan', text: 'Write that it was satisfactory, Lieutenant Jones.', to: 'cjones' },
      { speaker: 'narrator', text: 'In the real battle the Monitor arrived in the night, and stood between the Virginia and the Minnesota until the tide went out. Washington had been so alarmed that there was talk of blocking the Potomac with sunken barges.' },
    ],
  },
};
