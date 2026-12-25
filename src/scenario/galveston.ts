// Battle of Galveston, January 1, 1863
//
// One tile is very roughly 200 yards, and the island is squeezed to fit. North is up.
// The harbor runs along the top, with the Union squadron in it and Kuhn's Wharf
// sticking out from the town. Pelican Spit is across the channel. The railroad
// bridge from Virginia Point, on the mainland, comes in at the left, and the Gulf
// of Mexico is at the bottom.
//
// The Union navy had taken Galveston in October 1862 without a fight. On Christmas
// Eve three companies of the 42nd Massachusetts landed and camped on Kuhn's Wharf.
// In the night of New Year's Eve, John Magruder brought his army and its guns over
// the railroad trestle into the town, while two river steamers armored with cotton
// bales, the Bayou City and the Neptune, came down the bay with Texas riflemen
// aboard. The attack began at four in the morning.
//
// Dialog is dramatized. The story that Magruder fired the first gun himself, the
// scaling ladders that were too short, and the Bayou City's gun that burst are all
// well known but not in the sources checked, so the game says "the story goes" in
// comments where they appear.
//
// Main sources: Wikipedia's "Battle of Galveston", "USRC Harriet Lane", "Leon Smith
// (naval commander)", "John B. Magruder" and "42nd Massachusetts Infantry Regiment".
//
// Map legend:  w=harbor, bay and Gulf  .=island  ==road  #=railroad  B=the railroad trestle, and the wharf
//              F=the gap in the wharf, where the planks were torn up  t=the town  o=house  f=scrub  *=Kuhn's Wharf

import type { GameState, Scenario } from '../engine/types';
import { GALVESTON_HISTORY } from './galvestonHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);

export const GALVESTON: Scenario = {
  id: 'galveston-1863',
  title: 'Galveston',
  date: 'January 1, 1863',
  blurb:
    "The Union navy took Galveston, the chief port of Texas, without a shot, and has kept it since with six gunboats and three companies of infantry on a wharf. " +
    'On New Year\'s Eve the Confederate Maj. Gen. John Magruder brings his army over the railroad bridge in the dark, and sends two steamboats armored with cotton bales down the bay.',
  history: GALVESTON_HISTORY,
  coast: true,
  aground: ['u_westfield'],
  scenery: [{ kind: 'cotton', x: 9, y: 8 }],
  terrainNames: { water: 'Galveston Bay', ford: 'Shallows', bridge: 'Trestle', town: 'Galveston', road: 'Street' },
  width: 22,
  height: 15,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwww*wwww..www',
    'wwwwwwwwwwwwFwwwwwwwww',
    'wwwwwwwwwwwwBwwwwwwwww',
    'www..==ttttt=tttt==...',
    'www..=.toto.=.tot=..o.',
    'www..=.t.t..=t.t.=....',
    'www.================..',
    'www....o...o....f.....',
    'BBB####=....f....ff...',
    'www.f....f....f...f...',
    'www...f.....f.......f.',
    'www.....f.......f.....',
    'wwwwww.......wwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
  ],
  labels: [
    { text: 'Galveston Harbor', aka: ['the harbor'], x: 5, y: 0.6, area: [[0, 0, 21, 3, 'w']] },
    { text: "Kuhn's Wharf", aka: ['the wharf', 'this wharf'], x: 12, y: 0.4, area: [[12, 1, 12, 3]] },
    { text: 'Gap in the wharf', aka: ['the gap'], x: 13.6, y: 2.3, area: [[12, 2, 12, 2, 'F']] },
    { text: 'Pelican Spit', aka: ['the spit'], x: 17.5, y: 0.6, area: [[17, 1, 18, 1, '.']] },
    { text: 'Galveston', aka: ['the town', 'the Strand'], x: 10, y: 5.6, area: [[6, 4, 17, 6, 't']] },
    { text: 'Railroad trestle', aka: ['the trestle', 'the bridge'], x: 1, y: 8.6, area: [[0, 9, 2, 9, 'B']] },
    { text: 'from Virginia Point', aka: ['Virginia Point'], x: 1, y: 10.4 },
    { text: 'Broadway', x: 9, y: 7.6, area: [[3, 7, 19, 7]] },
    { text: 'Gulf of Mexico', aka: ['the Gulf'], x: 17, y: 13.6, area: [[13, 13, 21, 14, 'w']] },
  ],
  firstSide: 'confederate',
  turnLimit: 10,
  turnLimitWinner: 'union',
  // the boats don't count toward an army's strength, so the Union's is the 42nd Massachusetts
  routThreshold: { union: 0.1, confederate: 0.45 },
  objectives: [{ id: 'wharf', name: "Kuhn's Wharf", x: 12, y: 1, owner: 'union', capturedBy: 'confederate' }],

  units: [
    // ---- Union: the squadron, and three companies on the wharf ----
    { id: 'u_42mass', side: 'union', type: 'infantry', name: '42nd Massachusetts (3 companies)', leader: 'Col. Isaac Burrell', x: 12, y: 1, hp: 82, order: { kind: 'hold', radius: 0 } },
    { id: 'u_harrietlane', side: 'union', type: 'gunboat', name: 'USS Harriet Lane', leader: 'Cmdr. Jonathan Wainwright', x: 10, y: 2, hp: 77 },
    { id: 'u_owasco', side: 'union', type: 'gunboat', name: 'USS Owasco', leader: 'Her captain', x: 14, y: 2, hp: 67 },
    // one ship by the wharf, or the computer's battle turns on its first few moves
    { id: 'u_clifton', side: 'union', type: 'gunboat', name: 'USS Clifton', leader: 'Her captain', x: 7, y: 0, hp: 75, order: { kind: 'defend', x: 12, y: 1, radius: 3 } },
    // aground on Pelican Spit: she can fire, but she cannot move
    { id: 'u_westfield', side: 'union', type: 'gunboat', name: 'USS Westfield', leader: 'Cmdr. William Renshaw', x: 16, y: 1, hp: 72, order: { kind: 'hold', radius: 0 } },

    // ---- Confederate: Magruder's army, in the town since the night ----
    { id: 'c_cook', side: 'confederate', type: 'infantry', name: 'Wharf Assault Column', leader: 'With the scaling ladders', x: 11, y: 5, hp: 75 },
    { id: 'c_texans1', side: 'confederate', type: 'infantry', name: 'Texas Infantry', leader: 'Over the trestle in the night', x: 8, y: 6, hp: 85 },
    { id: 'c_texans2', side: 'confederate', type: 'infantry', name: 'Texas Infantry (reserve)', leader: 'Over the trestle in the night', x: 5, y: 8, hp: 75 },
    { id: 'c_strand', side: 'confederate', type: 'artillery', name: 'Guns on the Strand', leader: 'Texas gunners', x: 9, y: 5, hp: 80 },
    { id: 'c_wharves', side: 'confederate', type: 'artillery', name: 'Guns at the Wharves', leader: 'Texas gunners', x: 15, y: 5, hp: 80 },
    // ---- Confederate: the cottonclads, coming down the bay ----
    { id: 'c_bayoucity', side: 'confederate', type: 'gunboat', name: 'Cottonclad Bayou City', leader: 'Capt. Henry Lubbock', x: 0, y: 1, hp: 70 },
    { id: 'c_neptune', side: 'confederate', type: 'gunboat', name: 'Cottonclad Neptune', leader: 'Capt. Levi Harby', x: 0, y: 3, hp: 55 },
  ],

  reinforcements: [],

  characters: [
    { id: 'magruder', name: 'John B. Magruder', title: 'Maj. Gen., District of Texas', side: 'confederate', at: 'c_strand' },
    { id: 'leonsmith', name: 'Leon Smith', title: 'Commanding the cottonclads', side: 'confederate', units: ['c_bayoucity', 'c_neptune'] },
    { id: 'albertlea', name: 'Albert M. Lea', title: "Maj., engineer, Magruder's staff", side: 'confederate', at: 'c_texans1' },
    { id: 'renshaw', name: 'William B. Renshaw', title: 'Cmdr., USS Westfield, commanding the squadron', side: 'union', units: ['u_westfield'] },
    { id: 'wainwright', name: 'Jonathan M. Wainwright', title: 'Cmdr., USS Harriet Lane', side: 'union', units: ['u_harrietlane'] },
    { id: 'edwardlea', name: 'Edward Lea', title: 'Lt. Cmdr., USS Harriet Lane', side: 'union', at: 'u_harrietlane' },
    { id: 'burrell', name: 'Isaac S. Burrell', title: 'Col., 42nd Massachusetts', side: 'union', units: ['u_42mass'] },
    { id: 'narrator', name: 'January 1, 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Cmdr. William Renshaw. You command the Union gunboats in Galveston harbor, along the top of the map, and three companies of the 42nd Massachusetts on Kuhn's Wharf. The rest of the regiment has not come.",
      "In the night, Maj. Gen. John Magruder has brought his Confederate army over the railroad bridge into the town. His cannon stand in the streets by the harbor.",
      'The 42nd have torn up the planks of the wharf behind them. Any Confederates who attack them must cross the gap under the guns of your boats.',
      'Two river steamers armored with cotton bales are coming down the bay, full of Texas riflemen. Keep them away from your ships.',
      'The Westfield has run aground on Pelican Spit. She can fire, but she cannot move.',
      "VICTORY: If you still hold Kuhn's Wharf after 10 turns, or if you reduce the Confederate army below 45% of its strength, then you have won. Boats don't count toward an army's strength.",
      "DEFEAT: If you lose Kuhn's Wharf, or if the 42nd Massachusetts is destroyed, then Galveston is lost and you will lose.",
    ],
    confederate: [
      'You are Maj. Gen. John Magruder, and you are attacking Galveston, which the Yankee navy took in October.',
      'Your army crossed the railroad bridge in the dark, and is in the town. At four in the morning your cannon open fire on the Yankee gunboats in the harbor, at the top of the map.',
      "Capture Kuhn's Wharf from the 42nd Massachusetts. The Yankees have pulled up its planks, so your men will have to wade, with ladders.",
      "Leon Smith's steamboats come down the bay with Texan riflemen aboard. Their armor is cotton bales, and their guns are few: get them in close.",
      "VICTORY: If you capture Kuhn's Wharf with infantry (it takes two or more turns), or if you destroy the 42nd Massachusetts, then you have won.",
      'DEFEAT: If you fail to win within 10 turns, or if your army falls below 45% of its strength, then you will lose. Your boats don\'t count toward your army\'s strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "It is four o'clock on New Year's morning, 1863, at Galveston, Texas. The moon has set." },
        { speaker: 'burrell', text: 'There are lights moving in the streets of Galveston, Commander Renshaw. A great many of them.', to: 'renshaw', places: ['Galveston'] },
        { speaker: 'renshaw', text: "It is New Year's Eve, Colonel Burrell. Very likely the Texans are celebrating.", to: 'burrell' },
        // the story goes that Magruder pulled the first lanyard himself
        { speaker: 'magruder', text: 'Now, boys, I have done all I can. Let us wish the Yankee navy a happy New Year.' },
      ],
    },
    {
      id: 'cotton',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && !!unit(s, 'c_bayoucity'),
      lines: [
        { speaker: 'narrator', text: "Leon Smith is a steamboat captain, and has never been an officer in the army or the navy. General Magruder gave him a week to turn two river packets into warships." },
        { speaker: 'leonsmith', text: 'Keep your heads behind the cotton, boys. It is the only armor in the bay, and it is very flammable.' },
        // Leon Smith said much this when asked what chance the cottonclads had against the gunboats
        { speaker: 'leonsmith', text: 'Our only chance is to get right beside the Yankee gunboats before they hit us.' },
      ],
    },
    {
      id: 'ladders',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.unit?.side === 'confederate' && ctx.unit.type === 'infantry' && ctx.target?.id === 'u_42mass',
      lines: [
        // the story goes that the ladders were too short; the dialog is made up
        { speaker: 'narrator', text: 'The Confederates wade into the bay toward Kuhn\'s Wharf, with ladders to climb it. The ladders are too short.' },
        { speaker: 'magruder', text: 'Who measured these ladders?' },
        { speaker: 'albertlea', text: 'The engineers did, General Magruder. In daylight. The tide has come in since.', to: 'magruder' },
      ],
    },
    {
      id: 'burst',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4 && !!unit(s, 'c_bayoucity'),
      lines: [
        // the story goes that the Bayou City's one big gun burst and killed the officer firing it
        { speaker: 'narrator', text: "The one big cannon on the steamboat Bayou City bursts, and kills the officer who fired it." },
        { speaker: 'leonsmith', text: 'Then the Bayou City has no gun at all. Very well. We shall ram the Yankees!' },
      ],
    },
    {
      id: 'harriet_lane',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'u_harrietlane') && !s.result,
      lines: [
        { speaker: 'narrator', text: "The Union gunboat Harriet Lane is lost. In the real battle the Bayou City rammed her, and Texans jumped aboard. Commander Jonathan Wainwright was killed on her deck, and her first officer, Edward Lea, was dying." },
        { speaker: 'narrator', text: "Major Albert Lea, an engineer on General Magruder's staff, came aboard and found that Edward was his son." },
        { speaker: 'albertlea', text: 'Edward. It is your father.', to: 'edwardlea' },
      ],
    },
    {
      id: 'westfield',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'u_westfield') && !s.result,
      lines: [
        { speaker: 'narrator', text: 'The Westfield is lost. In the real battle Commander Renshaw would not let the rebels have her. He set gunpowder in her and made for the boats.' },
        { speaker: 'narrator', text: 'The powder went off too soon, and killed him with his ship.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && (unit(s, 'u_42mass')?.hp ?? 0) < 25,
      lines: [
        { speaker: 'burrell', text: 'The navy is busy, there are hardly any of us left on Kuhn\'s Wharf, and the rebels have found longer ladders.' },
        { speaker: 'burrell', text: 'Men of the 42nd Massachusetts, I believe that is the war, for us.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && s.units.filter((u) => u.side === 'confederate' && u.type !== 'gunboat').reduce((a, u) => a + u.hp, 0) / s.fielded.confederate < 0.55,
      lines: [
        { speaker: 'magruder', text: 'We are losing too many men. Bring up every gun in Texas. And somebody find me a longer ladder.' },
      ],
    },
  ],

  // the Sachem really was in the harbor. Debray's Texans were Magruder's men, but the sources checked don't place them in the attack
  edge: {
    union: {
      text: 'Your win at Stones River has the navy yards working double shifts: the gunboat Sachem is repaired in time, and joins the others in the harbor.',
      unit: { id: 'u_sachem', side: 'union', type: 'gunboat', name: 'USS Sachem', leader: 'Her captain', x: 11, y: 0, hp: 50 },
    },
    confederate: {
      text: "Your win at Stones River means that no more Texans have to go east: Colonel Xavier Debray's cavalry has come over the railroad bridge with the guns.",
      unit: { id: 'c_debray', side: 'confederate', type: 'cavalry', name: "Debray's Texas Cavalry", leader: 'Col. Xavier Debray', x: 4, y: 7, hp: 60 },
    },
  },

  outro: {
    union: [
      { speaker: 'renshaw', text: 'Kuhn\'s Wharf is still ours, and the rebels are going back over the railroad bridge. Send word to New Orleans: Galveston is held.' },
      { speaker: 'burrell', text: 'Would somebody put the planks back on the wharf? The 42nd Massachusetts would like to go ashore now.' },
      { speaker: 'narrator', text: 'In the real battle the 42nd Massachusetts surrendered, the Harriet Lane was taken, and the rest of the squadron sailed away under a flag of truce.' },
    ],
    confederate: [
      { speaker: 'magruder', text: 'Galveston is ours again. A happy New Year, gentlemen.' },
      { speaker: 'leonsmith', text: 'Next time, General Magruder, give my steamboats better armor than cotton.', to: 'magruder' },
      { speaker: 'narrator', text: 'In the real battle, too, General Magruder won Galveston back. The blockade was lifted for four days. The town stayed in Confederate hands for the rest of the war: at the end, it was the only major port the South still held.' },
    ],
  },
};
