// Fort Henry, February 6, 1862
//
// One tile is very roughly 300 yards. North is up. The Tennessee River flows north, so the fleet comes up
// it from the top of the map. Fort Henry stands on low ground on the east bank, half under water; the high
// ground across the river is Fort Heiman, given up two days before. Panther Creek and the backwater behind
// the fort are in flood. Two muddy roads lead east, to Fort Donelson twelve miles away.
//
// General Tilghman had decided to send his infantry to Fort Donelson, and to stay behind himself with one
// company of gunners, to buy them an hour. He bought them an hour and a quarter. Most of the men were on the road before
// the first shot; here they start from their camps when the fleet comes in sight, so that there is a race.
// Grant's infantry was stuck in the mud and missed the whole battle; here it may catch up.
//
// Dialog is dramatized. The real words in it:
//   Grant's telegram, in the ending: "Fort Henry is ours. . . . I shall take and destroy Fort Donelson on the 8th"
//   Foote to Tilghman, in the ending: "Your surrender will be unconditional."
//   Tilghman's "wretched military position", from his report
// Recorded, though perhaps improved in the telling: the torpedo that hissed on deck, and what Grant and Foote
// said at the top of the ladder. That the surrender party rowed in through the gate, that the river finished
// the job of drowning the magazine that evening, and that Heiman was an architect is recorded too. Everything
// else said here is made up.
//
// Main sources: Wikipedia's "Battle of Fort Henry" and its order of battle for Fort Donelson (for the brigades
// that came from here), and Foote's report. Which of the smaller units were here is less certain: Crain's
// battery, Hubbard's cavalry and the split of the fort's guns are from general histories.
//
// Map legend:  .=fields  ==road  f=woods  h=Fort Heiman's hills  ~=flood water  F=ford  B=bridge  w=the Tennessee
//              W=Fort Henry and its trenches  o=barracks

import { tents } from './scenery';
import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { FORT_HENRY_HISTORY } from './forthenryHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

const GO: AIOrder = { kind: 'exit' };
const HOLD: AIOrder = { kind: 'hold', radius: 0 };
/** The timberclads keep behind the ironclads and fire at long range. */
const astern = (x: number, y: number): AIOrder => ({ kind: 'defend', x, y, radius: 1 });

export const FORT_HENRY: Scenario = {
  id: 'fort-henry-1862',
  title: 'Fort Henry',
  date: 'February 6, 1862',
  blurb:
    'Somebody built Fort Henry on the lowest ground for miles, and now the Tennessee River has come in to look at it. Four new Union ironclads are steaming up to the guns that are still dry, and Brig. Gen. Ulysses S. Grant\'s army is coming by land. ' +
    'Brig. Gen. Lloyd Tilghman, who commands the Confederate fort, cannot save it. He means to save its garrison, if his gunners can hold out while the regiments wade to the road.',
  history: FORT_HENRY_HISTORY,
  terrainNames: { water: 'Tennessee River', river: 'Flood water', fort: 'Fort Henry', house: 'Barracks', hill: 'Fort Heiman' },
  width: 22,
  height: 15,
  map: [
    'f.f.wwww.f..=..f..f.f.',
    '.f..wwww..f.=.f..f..f.',
    'f.=f.wwww.f.=..f..f..f',
    '.f=f.wwww...==.f.f..f.',
    'f.=f.wwwf.f..=..f..f..',
    '.f=..www.~~~~B~~F~.f.f',
    '..=fwww~~.f..=.f.~~~.f',
    'f.h.www.WW.f.=f..~.f~~',
    '.hhhwwwWoW~f.=..f~.f..',
    'f.h.wwwW==F======F====',
    '.f.fwwwWoW~.f=f..~.f.f',
    'f..f.wwwWW~~.=..f~f..f',
    '.f.f.wwwf.f~~B===F=.f.',
    'f.f..wwww..f.~~f.~====',
    '.f..f.wwww.f..f~.~..f.',
  ],
  labels: [
    { text: 'Fort Henry', aka: ['the fort', 'this fort'], x: 8.4, y: 6.3, area: [[7, 7, 9, 11]] },
    { text: 'Fort Heiman', aka: ['those hills'], x: 1.8, y: 6.8, area: [[1, 7, 3, 9, 'h']] },
    { text: 'Tennessee River', aka: ['the river'], x: 6, y: 1.5, area: [[4, 0, 9, 14, 'w']] },
    { text: 'Panther Creek', aka: ['the creek'], x: 15.4, y: 4.4, area: [[9, 5, 19, 6, '~BF']] },
    { text: 'Dover Road', aka: ['the road', 'the road to Donelson'], x: 14.8, y: 8.4, area: [[11, 9, 21, 9]] },
    { text: 'Ridge Road', x: 15.5, y: 11.4, area: [[14, 12, 18, 12], [18, 13, 21, 13]] },
    { text: 'to Fort Donelson', aka: ['Fort Donelson', 'Donelson'], x: 19.6, y: 9.8, area: [[21, 9, 21, 9]] },
  ],
  // the camps outside the fort; just where each tent stood is a guess
  scenery: tents([7, 7], [11, 10], [9, 12]),
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  nightfall: 'It is getting dark, and the flag is still up over Fort Henry.',
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.2, confederate: 0.2 },
  objectives: [],
  exit: { side: 'confederate', x: 21, by: 'the east edge', need: 6, what: 'The garrison of Fort Henry' },
  flagship: { side: 'confederate', unit: 'c_taylor', name: "Fort Henry's guns", armor: 0.7, lost: 'Fort Henry has struck its flag.' },
  armorName: 'Thick earth walls',
  cutOff: { u_mcarthur: { x: 13, y: 1 }, u_richardson: { x: 12, y: 1 }, c_hubbard: { x: 14, y: 7 } },

  units: [
    // ---- Union: Foote's ironclads, abreast ----
    { id: 'u_essex', side: 'union', type: 'ironclad', name: 'USS Essex', leader: 'Cmdr. William D. Porter', x: 4, y: 1, hp: 70 },
    { id: 'u_cincinnati', side: 'union', type: 'ironclad', name: 'USS Cincinnati', leader: 'Flag Officer Andrew Foote', x: 5, y: 1 },
    { id: 'u_carondelet', side: 'union', type: 'ironclad', name: 'USS Carondelet', leader: 'Cmdr. Henry Walke', x: 6, y: 1, hp: 95 },
    { id: 'u_stlouis', side: 'union', type: 'ironclad', name: 'USS St. Louis', leader: 'Lt. Leonard Paulding', x: 7, y: 1, hp: 95 },
    // ---- Union: Phelps's timberclads, astern ----
    { id: 'u_conestoga', side: 'union', type: 'gunboat', name: 'USS Conestoga', leader: 'Lt. S. Ledyard Phelps', x: 5, y: 0, hp: 75, order: astern(6, 5) },
    { id: 'u_tyler', side: 'union', type: 'gunboat', name: 'USS Tyler', leader: 'Lt. William Gwin', x: 6, y: 0, hp: 80, order: astern(7, 5) },
    { id: 'u_lexington', side: 'union', type: 'gunboat', name: 'USS Lexington', leader: 'Lt. James Shirk', x: 7, y: 0, hp: 75, order: astern(5, 5) },
    // ---- Union: C. F. Smith, on the west bank ----
    { id: 'u_mcarthur', side: 'union', type: 'infantry', name: "C. F. Smith's 1st Brigade (McArthur)", leader: 'Col. John McArthur', x: 2, y: 2 },
    { id: 'u_richardson', side: 'union', type: 'artillery', name: "C. F. Smith's Guns (Richardson)", leader: 'Capt. Henry Richardson', x: 2, y: 1 },
    // ---- Union: McClernand's cavalry, ahead of his division ----
    { id: 'u_dickey', side: 'union', type: 'cavalry', name: '4th Illinois Cavalry (Dickey)', leader: 'Col. Lyle Dickey', x: 12, y: 0, hp: 80, under: 'a single regiment or less' },

    // ---- Confederate: the gunners who stay ----
    { id: 'c_taylor', side: 'confederate', type: 'artillery', name: "Fort Henry's Guns (Taylor)", leader: 'Capt. Jesse Taylor', x: 7, y: 9, order: HOLD },
    { id: 'c_columbiad', side: 'confederate', type: 'artillery', name: 'The Columbiad and the Rifle', leader: '1st Tennessee Artillery', x: 7, y: 8, order: HOLD },
    { id: 'c_lower', side: 'confederate', type: 'artillery', name: 'The Upstream Guns', leader: '1st Tennessee Artillery', x: 7, y: 10, hp: 70, under: 'only a few guns', order: HOLD },
    // ---- Confederate: scouts left at Fort Heiman ----
    { id: 'c_hubbard', side: 'confederate', type: 'cavalry', name: 'Alabama Cavalry (Hubbard)', leader: 'Captain Hubbard', x: 2, y: 8, hp: 50, under: 'a single regiment or less', order: { kind: 'defend', x: 2, y: 7, radius: 2 } },
    // ---- Confederate: Heiman's brigade ----
    { id: 'c_mcgavock', side: 'confederate', type: 'infantry', name: '10th Tennessee (McGavock)', leader: 'Lt. Col. Randal McGavock', x: 9, y: 7, order: GO },
    { id: 'c_hughes', side: 'confederate', type: 'infantry', name: '27th Alabama (Hughes)', leader: 'Col. Adolphus Hughes', x: 8, y: 7, hp: 70, under: 'a single regiment or less', order: GO },
    { id: 'c_voorhies', side: 'confederate', type: 'infantry', name: '48th Tennessee (Voorhies)', leader: 'Col. William Voorhies', x: 9, y: 8, hp: 70, under: 'a single regiment or less', order: GO },
    { id: 'c_culbertson', side: 'confederate', type: 'artillery', name: "Culbertson's Battery", leader: 'Capt. Jacob Culbertson', x: 8, y: 8, hp: 60, under: 'only a few guns', order: GO },
    { id: 'c_gantt', side: 'confederate', type: 'cavalry', name: "Gantt's Tennessee Cavalry", leader: 'Lt. Col. George Gantt', x: 12, y: 7, hp: 65, under: 'a single regiment or less', order: { kind: 'defend', x: 13, y: 6, radius: 1, untilTurn: 5 } },
    // ---- Confederate: Drake's brigade ----
    { id: 'c_adaire', side: 'confederate', type: 'infantry', name: '4th Mississippi (Adaire)', leader: 'Maj. Thomas Adaire', x: 9, y: 10, order: GO },
    { id: 'c_gee', side: 'confederate', type: 'infantry', name: '15th Arkansas (Gee)', leader: 'Col. James Gee', x: 9, y: 11, hp: 70, under: 'a single regiment or less', order: GO },
    { id: 'c_browder', side: 'confederate', type: 'infantry', name: '51st Tennessee (Browder)', leader: 'Col. Bartholomew Browder', x: 8, y: 11, hp: 65, under: 'a single regiment or less', order: GO },
    { id: 'c_garvin', side: 'confederate', type: 'infantry', name: '3rd Alabama Battalion (Garvin)', leader: 'Maj. John Garvin', x: 8, y: 10, hp: 65, under: 'a single battalion', order: GO },
    { id: 'c_crain', side: 'confederate', type: 'artillery', name: "Crain's Battery", leader: 'Capt. Robert Crain', x: 9, y: 9, hp: 60, under: 'only a few guns', order: GO },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'Grant\'s Engineers', leader: 'Lt. Col. James B. McPherson', x: 13, y: 2, hp: 50 },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_oglesby', side: 'union', type: 'infantry', name: "McClernand's 1st Brigade (Oglesby)", leader: 'Col. Richard Oglesby', x: 12, y: 0 },
        { id: 'u_schwartz', side: 'union', type: 'artillery', name: "McClernand's Guns (Schwartz)", leader: 'Capt. Adolph Schwartz', x: 13, y: 0 },
      ],
    },
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_wallace', side: 'union', type: 'infantry', name: "McClernand's 2nd Brigade (W. Wallace)", leader: 'Col. W. H. L. Wallace', x: 12, y: 0 },
      ],
    },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Brig. Gen., District of Cairo', side: 'union', at: { x: 11, y: 0 } },
    { id: 'foote', name: 'Andrew H. Foote', title: 'Flag Officer, Western Gunboat Flotilla', side: 'union', units: ['u_cincinnati', 'u_stlouis'] },
    { id: 'wdporter', name: 'William D. Porter', title: 'Cmdr., USS Essex', side: 'union', units: ['u_essex'] },
    { id: 'walke', name: 'Henry Walke', title: 'Cmdr., USS Carondelet', side: 'union', units: ['u_carondelet'] },
    { id: 'slphelps', name: 'S. Ledyard Phelps', title: 'Lt., commanding the timberclads', side: 'union', units: ['u_conestoga', 'u_tyler', 'u_lexington'] },
    { id: 'mcclernand', name: 'John McClernand', title: 'Brig. Gen., First Division', side: 'union', units: ['u_oglesby', 'u_wallace', 'u_schwartz', 'u_dickey'] },
    { id: 'cfsmith', name: 'Charles F. Smith', title: 'Brig. Gen., Second Division', side: 'union', units: ['u_mcarthur', 'u_richardson'] },
    { id: 'tilghman', name: 'Lloyd Tilghman', title: 'Brig. Gen., Forts Henry and Donelson', side: 'confederate', units: ['c_taylor', 'c_columbiad', 'c_lower'] },
    { id: 'heiman', name: 'Adolphus Heiman', title: 'Col., commanding the garrison on the march', side: 'confederate', units: ['c_mcgavock', 'c_hughes', 'c_voorhies', 'c_culbertson', 'c_adaire', 'c_gee', 'c_browder', 'c_garvin', 'c_crain', 'c_gantt'] },
    { id: 'narrator', name: 'February 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Brig. Gen. Ulysses S. Grant, and you command the army and Flag Officer Andrew Foote's gunboats. The gunboats are early. The army is in the mud.",
      "Fort Henry is on the river bank, left of the middle of the map. Close in on it from the top with the four ironclads, and keep Lt. S. Ledyard Phelps's three wooden timberclads behind them.",
      'The garrison is leaving for Fort Donelson, twelve miles away, by the two roads to the right edge of the map. If enough of it gets there, you will meet it again next week.',
      "Colonel Dickey's cavalry can block the Dover Road, the upper of the two. The rest of Brig. Gen. John McClernand's division follows from the top on turns 2 and 3, over one bridge and one ford in Panther Creek.",
      "On the left bank of the map, Brig. Gen. Charles F. Smith's guns can fire into the fort from the hills of Fort Heiman.",
      "VICTORY: If you destroy Fort Henry's Guns (Taylor), or reduce the garrison below 20% of its strength, then you have won.",
      'DEFEAT: If 6 units of the garrison leave by the right edge of the map, if you fail to win within 12 turns, or if your force falls below 20% of its strength after turn 3, then you will lose.',
    ],
    confederate: [
      'You are Brig. Gen. Lloyd Tilghman, and you command Fort Henry, or the part of it that is above the water.',
      'You cannot keep the fort. Send the garrison under Col. Adolphus Heiman to Fort Donelson, twelve miles east, and let your gunners hold off the Union gunboats while it goes.',
      'The regiments leave by the right edge of the map, on the Dover Road or the Ridge Road below it. Flood water cuts both roads, with one ford on each. The rest is mud.',
      "Union cavalry is coming down from the top of the map to cut the roads. Gantt's cavalry can hold the bridge over Panther Creek for a while.",
      "Fire at one ironclad at a time, when it comes close. The Essex has the thinnest iron.",
      'VICTORY: If 6 of your units leave by the right edge, if your guns hold out for 12 turns, or if you reduce the Union force below 20% of its strength after turn 3, then you have won.',
      "DEFEAT: If you lose Fort Henry's Guns (Taylor), or if the garrison falls below 20% of its strength, then the fort will surrender and you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Yesterday the Union generals came aboard the gunboat Cincinnati to look at a Confederate torpedo, a floating mine fished out of the river. A mechanic unscrewed it, and it hissed. Everybody ran for one ladder. General Grant and Flag Officer Foote reached the top together.' },
        { speaker: 'grant', text: 'Commodore, why this haste?', to: 'foote' },
        { speaker: 'foote', text: 'That the army may not get ahead of the navy, General.', to: 'grant' },
        { speaker: 'tilghman', text: 'There are two feet of river water inside Fort Henry, and it is still rising. Colonel Heiman, take the regiments to Fort Donelson, twelve miles east. I will stay here with one company of gunners and hold off the Union gunboats.', to: 'heiman', places: ['Fort Henry', 'to Fort Donelson'] },
      ],
    },
    {
      id: 'architect',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'heiman', text: 'At home in Nashville I am an architect, General Tilghman. I have built churches, a hospital and a bridge. I put every one of them beside the river or over it. Whoever built Fort Henry put it in the river.', to: 'tilghman' },
        { speaker: 'tilghman', text: 'The gentleman who chose this place assured us that it had a fine view of the river, Colonel Heiman. He was right.', to: 'heiman' },
      ],
    },
    {
      id: 'economy',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'foote', text: 'Fire slowly, gunners, and aim at the Confederate cannon in Fort Henry. A shell costs the government eight dollars, and I will not have the river bank improved at that price.' },
        { speaker: 'slphelps', text: 'My three timberclads have only oak planks for armor, Flag Officer Foote. We shall admire your ironclads from behind them.', to: 'foote' },
      ],
    },
    {
      id: 'mud',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'mcclernand', text: 'General Grant, my division is making splendid progress through the mud. It has gone down nearly two feet.', to: 'grant' },
        { speaker: 'grant', text: 'Try going forward, General McClernand. The garrison is leaving on the Dover Road, and I want your men across it.', to: 'mcclernand', places: ['Dover Road'] },
      ],
    },
    {
      id: 'heights',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'cfsmith', text: 'The Confederates have left Fort Heiman, on the hills across the river from Fort Henry. From up there one can see straight into Fort Henry. I can see what the garrison had for breakfast. It is floating.', places: ['Fort Heiman'] },
      ],
    },
    {
      id: 'essex_hit',
      trigger: 'afterAction',
      when: (s) => (unit(s, 'u_essex')?.hp ?? 100) < 68,
      lines: [
        { speaker: 'narrator', text: 'A shot from Fort Henry goes through the side of the ironclad Essex and into her boiler. Steam fills the ship from end to end. Many of her men are scalded, and some jump into the river.' },
        { speaker: 'wdporter', text: 'The steam has blinded me. Tell me where the river bank is, and I will tell you where to steer the Essex.' },
      ],
    },
    {
      id: 'columbiad',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'c_columbiad'),
      lines: [
        { speaker: 'tilghman', text: 'Our best rifled cannon has burst, and the columbiad, our biggest gun, is jammed by its own priming wire. What does that leave us to fire at the ironclads?' },
        { speaker: 'narrator', text: 'It leaves Fort Henry with a few old guns, a general with his coat off who is loading one of them, and the river.', places: ['Fort Henry'] },
      ],
    },
    {
      id: 'first_away',
      trigger: 'afterAction',
      when: (s) => s.escaped.length === 1 && !s.result,
      lines: [
        { speaker: 'heiman', text: 'The first of our men are away to Fort Donelson. Do not run, men! It is twelve miles. Nobody runs for twelve miles.', places: ['to Fort Donelson'] },
      ],
    },
    {
      id: 'an_hour',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5 && !!unit(s, 'c_taylor'),
      lines: [
        { speaker: 'heiman', text: 'If you stay in Fort Henry, General Tilghman, the Yankees will take you prisoner. Come with us to Fort Donelson.', to: 'tilghman' },
        { speaker: 'tilghman', text: 'I promised you an hour to get the regiments away, Colonel Heiman, and my gunners cannot give it to you alone. I am staying with them.', to: 'heiman' },
      ],
    },
    {
      id: 'last_ones',
      trigger: 'afterAction',
      when: (s) => s.escaped.length === 4 && !s.result,
      lines: [
        { speaker: 'grant', text: 'Four units of the garrison have got away to Fort Donelson, General McClernand. We shall have to fight them again there. Do not let any more go.', to: 'mcclernand', places: ['Dover Road'] },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => (unit(s, 'c_taylor')?.hp ?? 100) < 45,
      lines: [
        { speaker: 'tilghman', text: 'Fort Henry is in a wretched military position. I shall say so in my report. I expect to be a prisoner, and to have plenty of time to write it.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'walke', text: 'The Carondelet and the other gunboats have been hit so often that the men have stopped counting, Flag Officer Foote, and started guessing.', to: 'foote' },
        { speaker: 'foote', text: 'Steam closer to Fort Henry, Commander Walke. Their gunners will find it harder to miss, and so shall ours.', to: 'walke' },
      ],
    },
  ],

  // Neither was really here: Birge's sharpshooters joined at Fort Donelson, and the 30th Tennessee stayed there.
  edge: {
    union: {
      text: "Your win in Missouri has set regiments free there: Colonel John Birge's sharpshooters, in gray squirrel-tail hats, come up the river with General Charles F. Smith.",
      unit: { id: 'u_birge', side: 'union', type: 'sharpshooter', name: "Birge's Sharpshooters", leader: 'Col. John Birge', x: 13, y: 1, hp: 60 },
    },
    confederate: {
      text: "Your win in Missouri keeps General Halleck, who commands the Union armies in the West, looking the other way. Fort Donelson can lend you a regiment to hold the roads.",
      unit: { id: 'c_head', side: 'confederate', type: 'infantry', name: '30th Tennessee (Head)', leader: 'Col. John Head', x: 14, y: 8, hp: 70, under: 'a single regiment or less', order: { kind: 'defend', x: 14, y: 8, radius: 2 } },
    },
  },

  outro: {
    union: [
      { speaker: 'narrator', text: 'The Union boat sent to take the surrender of Fort Henry does not stop at the landing. The water is so high that it rows in through the front gate.', places: ['Fort Henry'] },
      { speaker: 'tilghman', text: 'I ask for terms, Flag Officer.', to: 'foote' },
      { speaker: 'foote', text: 'Your surrender will be unconditional.', to: 'tilghman' },
      { speaker: 'grant', text: 'Telegraph to General Halleck: Fort Henry is ours. I shall take and destroy Fort Donelson on the 8th.' },
      { speaker: 'narrator', text: 'In the real battle, most of the garrison had got away, and Fort Donelson took Grant until the 16th. Lieutenant Phelps took his timberclads up the Tennessee River as far as Alabama, where nobody had expected to see the United States Navy.' },
    ],
    confederate: [
      { speaker: 'heiman', text: 'The road is a river too, but this one is going our way. Close up, men, and march for Fort Donelson!', places: ['to Fort Donelson'] },
      { speaker: 'tilghman', text: 'The regiments have had their time, gunners. Now the river may have Fort Henry.', places: ['Fort Henry'] },
      { speaker: 'narrator', text: 'Before night the Tennessee River is in the room where the gunpowder is kept. In the real battle, General Tilghman bought his men an hour and a quarter, and then surrendered with fewer than a hundred. Ten days later most of those who got away were captured at Fort Donelson.' },
    ],
  },
};
