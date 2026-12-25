// Battle of Olustee, or Ocean Pond, February 20, 1864
//
// One tile is roughly 150 yards, and a unit is a regiment or a battery. North is up. Truman Seymour marched west from
// Jacksonville, against his orders, toward the Suwannee River and perhaps Tallahassee. Joseph Finegan had dug in at
// Olustee Station, two miles off the west edge of this map, and sent men out to tempt him there. Neither general meant to
// fight in the open pine woods in between. Both kept sending more regiments, and that was the battle.
//
// Nobody dug in here, so what they fight over is the old field in the middle, the one landmark in the woods. Whoever
// holds it at dark has won.
//
// Dialog is made up, apart from these: a woman at Sanderson did tell Seymour's staff, "You will come back faster than you go."
// The 54th Massachusetts went in shouting "Three cheers for Massachusetts and seven dollars a month!" (They were
// offered less than white soldiers, and had refused all pay for it since the summer.) Finegan did write to
// the governor about rum, and called it a "vile article". The confused order to the 7th New Hampshire is real, but
// not its words. Lincoln's lines in the outro are his, from August 1864 as they were written down by a visitor.
//
// Colored soldiers who were wounded or gave themselves up here were murdered after the battle; Confederates wrote about it
// themselves. The outro says so. There are no jokes about it.
//
// Main sources: Wikipedia's "Battle of Olustee", "Stephen Atkins Swails" and "Edward Needles Hallowell", and the articles on the
// other commanders; battleofolustee.org, with its orders of battle, maps and official reports.
//
// Map legend:  .=open pine woods  f=bays and thickets  ==road  #=railroad  w=Ocean Pond  o=farm

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { OLUSTEE_HISTORY } from './olusteeHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

const FIELD = { x: 10, y: 6 };
/** Make for the old field, and stay near it. */
const field = (radius: number, untilTurn?: number): AIOrder => ({ kind: 'defend', ...FIELD, radius, untilTurn });
const near = (x: number, y: number, radius: number, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });

export const OLUSTEE: Scenario = {
  id: 'olustee-1864',
  title: 'Olustee',
  date: 'February 20, 1864',
  blurb:
    'A Union army has landed at Jacksonville to bring Florida back into the Union, and it has orders not to go too far inland. Brig. Gen. Truman Seymour, who commands it, is forty miles inland. ' +
    'The Confederate Brig. Gen. Joseph Finegan is waiting behind his walls of earth at Olustee. They meet in the pine woods in between, where neither of them wants to be.',
  history: OLUSTEE_HISTORY,
  terrainNames: { water: 'Ocean Pond', woods: 'Bay (swamp)', plain: 'Pine barren', house: 'Farm' },
  width: 22,
  height: 15,
  map: [
    'ffff.ff.f.ff.f.=.ff.ff',
    'fff.ff...f.....=..f..f',
    'ff.f.....f...f.=.f..ff',
    'f.ff..........f=..f.f.',
    '.ff....=========f...f.',
    'wwf...==..o...========',
    'www..==......==....f..',
    'ww..==.f...===..f...f.',
    'w..==...====..f.######',
    '====..f==.#######..f..',
    '..f####=###..f....f.f.',
    '####..==.....f..f....f',
    '=======f..f..f.f..ff.f',
    'f.ff.f..f.ff..f.ff.f.f',
    'fff.ff.fff.ff.ff.fff.f',
  ],
  labels: [
    { text: 'The old field', aka: ['the field'], x: 11, y: 6.6, area: [[9, 5, 12, 7, '.o']] },
    { text: 'Ocean Pond', aka: ['the pond'], x: 1.6, y: 7.6, area: [[0, 5, 2, 8, 'w']] },
    { text: 'To Olustee Station', aka: ['Olustee', 'the earthworks'], x: 2.4, y: 12.6, area: [[0, 11, 3, 12, '=#']] },
    { text: 'Lake City Road', aka: ['the road'], x: 18.6, y: 5.6, area: [[0, 4, 21, 12, '=']] },
    { text: 'Florida, Atlantic & Gulf Central R.R.', aka: ['the railroad'], x: 17.6, y: 8.6, area: [[0, 8, 21, 11, '#']] },
    { text: 'To Sanderson', aka: ['Sanderson'], x: 20, y: 4.4, area: [[18, 5, 21, 5]] },
  ],
  firstSide: 'union',
  turnLimit: 11,
  turnLimitWinner: 'confederate',
  nights: [11],
  routThreshold: { union: 0.1, confederate: 0.1 },
  objectives: [],
  contest: { ...FIELD, name: 'The old field' },
  nightfall: 'It is too dark to see down a rifle. Whoever has the old field has the battle.',

  units: [
    // ---- Union: Henry's mounted brigade and the 7th Connecticut, in front, then the rest of Hawley's brigade ----
    { id: 'u_7ct', side: 'union', type: 'infantry', name: '7th Connecticut', leader: 'Capt. Benjamin Skinner', x: 11, y: 8, hp: 70, order: near(9, 7, 2, 4) },
    { id: 'u_40ma', side: 'union', type: 'cavalry', name: '40th Massachusetts Mounted Infantry', leader: 'Col. Guy Henry', x: 12, y: 10, hp: 60, order: near(10, 9, 3) },
    { id: 'u_elder', side: 'union', type: 'artillery', name: "Elder's Horse Battery", leader: 'Capt. Samuel Elder', x: 13, y: 7, hp: 65, order: near(12, 7, 1) },
    { id: 'u_7nh', side: 'union', type: 'infantry', name: '7th New Hampshire', leader: 'Col. Joseph Abbott', x: 15, y: 4, hp: 80, order: field(3) },
    { id: 'u_8usct', side: 'union', type: 'infantry', name: '8th U.S. Colored Troops', leader: 'Col. Charles Fribley', x: 15, y: 8, hp: 90, order: near(10, 8, 2) },
    { id: 'u_hamilton', side: 'union', type: 'artillery', name: "Hamilton's Battery", leader: 'Capt. John Hamilton', x: 16, y: 5, hp: 75, order: near(12, 6, 1) },

    // ---- Confederate: Smith's cavalry, and the first regiments that Colquitt brought up ----
    { id: 'c_64ga', side: 'confederate', type: 'infantry', name: '64th Georgia', leader: 'Col. John Evans', x: 5, y: 8, hp: 90, order: { kind: 'attack' } },
    { id: 'c_19ga', side: 'confederate', type: 'infantry', name: '19th Georgia', leader: 'Col. James Neal', x: 7, y: 11, hp: 80, order: { kind: 'attack' } },
    { id: 'c_28ga', side: 'confederate', type: 'infantry', name: '28th Georgia', leader: 'Capt. William Crawford', x: 5, y: 9, hp: 75, order: { kind: 'attack' } },
    { id: 'c_6ga', side: 'confederate', type: 'infantry', name: '6th Georgia', leader: 'Lt. Col. John Lofton', x: 5, y: 6, hp: 75, order: field(3) },
    { id: 'c_gamble', side: 'confederate', type: 'artillery', name: "Gamble's Battery (Leon Light)", leader: 'Capt. Robert Gamble', x: 4, y: 9, hp: 60, order: near(7, 9, 1) },
    { id: 'c_4gacav', side: 'confederate', type: 'cavalry', name: '4th Georgia Cavalry', leader: 'Col. Duncan Clinch', x: 5, y: 3, hp: 50, order: near(7, 3, 2) },
    { id: 'c_2flcav', side: 'confederate', type: 'cavalry', name: '2nd Florida Cavalry', leader: 'Lt. Col. Abner McCormick', x: 9, y: 12, hp: 50, order: near(10, 11, 2) },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Infirmary Corps', leader: 'Surgeons of the district', x: 2, y: 12, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_47ny', side: 'union', type: 'infantry', name: '47th New York', leader: 'Col. Henry Moore', x: 21, y: 5, hp: 90, order: near(11, 8, 3) },
        { id: 'u_48ny', side: 'union', type: 'infantry', name: '48th New York', leader: 'Maj. William Coan', x: 20, y: 5, hp: 85, order: field(2) },
        { id: 'u_115ny', side: 'union', type: 'infantry', name: '115th New York', leader: 'Col. Simeon Sammons', x: 21, y: 4, hp: 90, order: near(9, 4, 3) },
        { id: 'u_langdon', side: 'union', type: 'artillery', name: "Langdon's Battery", leader: 'Capt. Loomis Langdon', x: 21, y: 6, hp: 70, order: near(12, 5, 1) },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_54ma', side: 'union', type: 'infantry', name: '54th Massachusetts', leader: 'Col. Edward Hallowell', x: 21, y: 8, hp: 95, order: near(11, 9, 3) },
        { id: 'u_35usct', side: 'union', type: 'infantry', name: '35th U.S. Colored Troops', leader: 'Lt. Col. William Reed', x: 21, y: 5, hp: 95, order: field(2) },
      ],
    },
    {
      turn: 2, side: 'confederate',
      units: [
        { id: 'c_23ga', side: 'confederate', type: 'infantry', name: '23rd Georgia', leader: 'Lt. Col. James Huggins', x: 0, y: 9, hp: 75, order: { kind: 'attack' } },
        { id: 'c_6fl', side: 'confederate', type: 'infantry', name: '6th Florida Battalion', leader: 'Maj. Pickens Bird', x: 0, y: 12, hp: 80, order: { kind: 'attack' } },
      ],
    },
    {
      turn: 3, side: 'confederate',
      units: [
        { id: 'c_32ga', side: 'confederate', type: 'infantry', name: '32nd Georgia', leader: 'Maj. Washington Holland', x: 0, y: 9, hp: 95, order: field(2) },
        { id: 'c_1ga', side: 'confederate', type: 'infantry', name: '1st Georgia Regulars', leader: 'Capt. Henry Cannon', x: 1, y: 9, hp: 65, order: { kind: 'attack' } },
        { id: 'c_chatham', side: 'confederate', type: 'artillery', name: 'Chatham Artillery', leader: 'Capt. John Wheaton', x: 0, y: 12, hp: 75, order: near(8, 8, 1) },
      ],
    },
    {
      turn: 5, side: 'confederate',
      units: [
        { id: 'c_27ga', side: 'confederate', type: 'infantry', name: '27th Georgia', leader: 'Col. Charles Zachry', x: 0, y: 9, hp: 90, order: { kind: 'attack' } },
      ],
    },
    {
      turn: 6, side: 'confederate',
      units: [
        { id: 'c_1fl', side: 'confederate', type: 'infantry', name: '1st Florida Battalion', leader: 'Lt. Col. Charles Hopkins', x: 0, y: 12, hp: 60, order: { kind: 'attack' } },
        { id: 'c_bonaud', side: 'confederate', type: 'infantry', name: "Bonaud's Battalion", leader: 'Maj. Augustus Bonaud', x: 0, y: 9, hp: 75, order: field(2) },
      ],
    },
    { turn: 2, side: 'union', units: [{ id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ambulances', leader: 'Surg. Adolph Majer', x: 20, y: 4, order: { kind: 'hold', radius: 2 } }] },
  ],

  characters: [
    { id: 'seymour', name: 'Truman Seymour', title: 'Brig. Gen., District of Florida', side: 'union', at: { x: 17, y: 5 } },
    { id: 'jrhawley', name: 'Joseph R. Hawley', title: "Col., Hawley's Brigade", side: 'union', units: ['u_7ct', 'u_7nh', 'u_8usct'] },
    { id: 'fribley', name: 'Charles W. Fribley', title: 'Col., 8th U.S. Colored Troops', side: 'union', units: ['u_8usct'] },
    { id: 'wbarton', name: 'William B. Barton', title: "Col., Barton's Brigade", side: 'union', units: ['u_47ny', 'u_48ny', 'u_115ny'] },
    { id: 'jmontgomery', name: 'James Montgomery', title: "Col., Montgomery's Brigade", side: 'union', units: ['u_54ma', 'u_35usct'] },
    { id: 'hallowell', name: 'Edward N. Hallowell', title: 'Col., 54th Massachusetts', side: 'union', units: ['u_54ma'] },
    { id: 'swails', name: 'Stephen A. Swails', title: 'Acting Sgt. Maj., 54th Massachusetts', side: 'union', units: ['u_54ma'] },
    { id: 'finegan', name: 'Joseph Finegan', title: 'Brig. Gen., District of East Florida', side: 'confederate', at: { x: 1, y: 12 } },
    { id: 'colquitt', name: 'Alfred H. Colquitt', title: 'Brig. Gen., commanding in the field', side: 'confederate', units: ['c_19ga', 'c_28ga', 'c_6ga', 'c_23ga', 'c_27ga', 'c_6fl', 'c_gamble', 'c_chatham'] },
    { id: 'gpharrison', name: 'George P. Harrison', title: "Col., Harrison's Brigade", side: 'confederate', units: ['c_64ga', 'c_32ga', 'c_1ga', 'c_1fl', 'c_bonaud'] },
    { id: 'narrator', name: 'February 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Brig. Gen. Truman Seymour. You have three brigades of infantry, some horsemen, and more guns than you will know what to do with in a wood.',
      'You were told to stay near Jacksonville. You have decided that Florida would like to see more of you. You are sure that there is nothing ahead but part-time soldiers of the Florida militia.',
      "Your army is strung out along the road from the right edge of the map. Col. Joseph Hawley's brigade and the cavalry are here. Col. William Barton's New Yorkers come on turn 2, and Col. James Montgomery's brigade, with the 54th Massachusetts, on turn 5.",
      "The 8th U.S. Colored Troops left their training camp a month ago. Some of them have hardly fired their rifles. Don't let them stand alone.",
      'VICTORY: If you hold the old field, in the middle of the map, when it gets dark (the end of turn 11), or if you reduce the Confederate army below 10% of its strength, then you have won.',
      'DEFEAT: If the Confederates hold the old field at dark, or nobody does, or if your army falls below 10% of its strength, then you will lose.',
    ],
    confederate: [
      'You are Brig. Gen. Joseph Finegan. You have dug a fine line of trenches at Olustee, beyond the bottom left of the map, between a swamp and a pond, and sent a few men out to bring the Yankees to it.',
      'The Yankees have stopped to fight the few men. Brig. Gen. Alfred Colquitt has gone out with his Georgians to help them, and says that he likes it there, and would you send more?',
      'General Colquitt\'s men are no part-time soldiers. He has fought in Virginia, under Stonewall Jackson. More regiments come from the railroad station on turns 2, 3, 5 and 6.',
      'Strike quickly. The enemy is coming up one brigade at a time, and has more guns than you do.',
      'VICTORY: If the Union does not hold the old field, in the middle of the map, when it gets dark (the end of turn 11), or if you reduce the Union army below 10% of its strength, then you have won.',
      'DEFEAT: If the Union holds the old field at dark, or if your army falls below 10% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is a February afternoon in the pine woods of northern Florida. At Sanderson, where General Seymour and his officers stopped for lunch, a woman looked them over. "You will come back faster than you go," she said. They thought that was very funny.', places: ['To Sanderson'] },
        { speaker: 'jrhawley', text: 'Does General Gillmore, who told us to stay near Jacksonville, know that we are here, General Seymour?', to: 'seymour' },
        { speaker: 'seymour', text: 'I have written to him, Colonel Hawley.', to: 'jrhawley' },
        { speaker: 'jrhawley', text: 'What did General Gillmore answer?', to: 'seymour' },
        { speaker: 'seymour', text: 'I expect that we shall find out when we get back to Jacksonville.', to: 'jrhawley' },
      ],
    },
    {
      id: 'lure',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'finegan', text: 'You are only to annoy the Yankees, General Colquitt. Then you run away, and they follow you here to my trenches at Olustee. They are beautiful trenches.', to: 'colquitt', places: ['To Olustee Station'] },
        { speaker: 'colquitt', text: 'I have annoyed the Yankees, General Finegan. They will not follow. They have formed a line.', to: 'finegan' },
        { speaker: 'finegan', text: 'Then run away harder!', to: 'colquitt' },
        { speaker: 'colquitt', text: 'My Georgians have walked most of the way from Charleston, General, and they are tired of it. I shall need more men.', to: 'finegan' },
      ],
    },
    {
      id: 'wrong_order',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!unit(s, 'u_7nh'),
      lines: [
        { speaker: 'jrhawley', text: '7th New Hampshire! By company, into line! No, not that. As you were! The other one!' },
        { speaker: 'narrator', text: 'Some of the men obey the first order, some the second, and some go back for a better look. Colonel Hawley used to edit a newspaper, where a correction could be printed the next day.' },
      ],
    },
    {
      id: 'fribley',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && !!unit(s, 'u_8usct'),
      lines: [
        { speaker: 'fribley', text: 'Steady, 8th Colored Troops. Fall back a little at a time, and fire as you go.' },
        { speaker: 'narrator', text: 'In the real battle Colonel Charles Fribley was killed soon after he gave that order. His men had been soldiers for a few months and had never seen a battle. They held their ground in the open, and lost more than three hundred.' },
      ],
    },
    {
      id: 'more_men',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: [
        { speaker: 'colquitt', text: 'My men are holding the Yankees at the old field, General Finegan. Send me the rest of the 32nd Georgia, and the 1st Georgia, and every cannon you have.', to: 'finegan' },
        { speaker: 'finegan', text: 'And who will be in my trenches at Olustee, General Colquitt?', to: 'colquitt' },
        { speaker: 'colquitt', text: 'You will, sir.', to: 'finegan' },
      ],
    },
    {
      id: 'barton',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'seymour', text: 'Colonel Barton, there is some Florida militia in front of us. Clear it away.', to: 'wbarton' },
        { speaker: 'wbarton', text: 'Militia, General Seymour? They came through the smoke in step.', to: 'seymour' },
        { speaker: 'seymour', text: 'Well-drilled militia, then, Colonel Barton.', to: 'wbarton' },
      ],
    },
    {
      id: 'cartridges',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'gpharrison', text: 'My men are nearly out of cartridges, General Colquitt. They are going through the pockets of the dead.', to: 'colquitt' },
        { speaker: 'colquitt', text: 'Then stand where you are, Colonel Harrison, and look as though you had some.', to: 'gpharrison' },
        { speaker: 'gpharrison', text: 'For how long?', to: 'colquitt' },
        { speaker: 'colquitt', text: 'There is one locomotive, and it is on its way with more. General Finegan used to build railroads, so I would not count the minutes.', to: 'gpharrison', places: ['Florida, Atlantic & Gulf Central R.R.'] },
      ],
    },
    {
      id: 'seven_dollars',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5 && !!unit(s, 'u_54ma'),
      lines: [
        { speaker: 'jmontgomery', text: 'Colonel Hallowell, I did not wait for orders. Take your 54th Massachusetts into the battle by the railroad.', to: 'hallowell', places: ['Florida, Atlantic & Gulf Central R.R.'] },
        { speaker: 'hallowell', text: 'Drop your knapsacks, 54th! We are going in at a run!' },
        { speaker: 'swails', text: 'Three cheers for Massachusetts and seven dollars a month!' },
        { speaker: 'narrator', text: 'A white private is paid thirteen dollars. The Black soldiers of the 54th Massachusetts were offered ten, less three for their clothes. They have sent the money back every time, and have been fighting for nothing since July.' },
      ],
    },
    {
      id: 'finegan_comes',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'finegan', text: 'I have brought the last of my men, and the cartridges. Is there anything else you want from Olustee Station, General Colquitt? The stove?', to: 'colquitt' },
        { speaker: 'colquitt', text: 'You might have brought the rum, General Finegan.', to: 'finegan' },
        { speaker: 'finegan', text: 'I have written to the Governor of Florida about that vile article. I asked him to have it all destroyed.', to: 'colquitt' },
        { speaker: 'colquitt', text: 'I am a preacher, General Finegan, and even I think that could have waited until after today.', to: 'finegan' },
      ],
    },
    {
      id: 'swails',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8 && !!unit(s, 'u_54ma'),
      lines: [
        { speaker: 'hallowell', text: 'You have been hit in the head, Sergeant Major Swails.', to: 'swails' },
        { speaker: 'swails', text: 'Yes, Colonel Hallowell. I am still using it.', to: 'hallowell' },
        { speaker: 'narrator', text: 'In the real battle Stephen Swails was shot in the head, and went on fighting. His colonel asked for him to be made a lieutenant. The War Department took ten months to agree, because of his "African descent".' },
      ],
    },
    {
      id: 'dusk',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10,
      lines: [
        { speaker: 'wbarton', text: 'It will be dark in half an hour, General Seymour. Which way is Jacksonville?', to: 'seymour' },
        { speaker: 'seymour', text: 'Jacksonville is behind us, Colonel Barton. Everything is.', to: 'wbarton' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'seymour', text: 'Who told me that there was only militia in Florida?' },
        { speaker: 'jrhawley', text: 'You did, General Seymour. At lunch.', to: 'seymour' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'finegan', text: 'I would like it written down that I wanted to fight this battle in my trenches at Olustee.', to: 'colquitt', places: ['To Olustee Station'] },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because Knoxville was held, nobody else needs the guns, and the 3rd Rhode Island Artillery has come along on General Seymour's walk.",
      unit: { id: 'u_metcalf', side: 'union', type: 'artillery', name: '3rd Rhode Island Artillery', leader: 'Lt. Henry Metcalf', x: 17, y: 6, hp: 60, order: near(13, 6, 1) },
    },
    confederate: {
      text: "Because General Longstreet took Knoxville, Georgia can spare more men for Florida, and Captain John Guerard's battery has come down with the Georgians.",
      unit: { id: 'c_guerard', side: 'confederate', type: 'artillery', name: "Guerard's Battery", leader: 'Capt. John Guerard', x: 3, y: 9, hp: 60, order: near(7, 8, 1) },
    },
  },

  outro: {
    union: [
      { speaker: 'seymour', text: 'The way to Tallahassee, the capital of Florida, is open, gentlemen.' },
      { speaker: 'jrhawley', text: 'Shall I write to General Gillmore, General Seymour, or would you like to surprise him?', to: 'seymour' },
      { speaker: 'swails', text: 'There is a lady in Sanderson who said that we would come back faster than we went, Colonel Hallowell. She will have to wait.', to: 'hallowell', places: ['To Sanderson'] },
      { speaker: 'narrator', text: 'In the real battle the Union army was beaten, and lost about a third of its men. The 54th Massachusetts and the 35th Colored Troops held the road at dusk while the others got away. Tallahassee was not taken until the war was over.' },
    ],
    confederate: [
      { speaker: 'colquitt', text: 'The Yankees are going back to Jacksonville, General Finegan. Shall we go after them?', to: 'finegan' },
      { speaker: 'finegan', text: 'In the dark, General Colquitt? I have only just got used to winning.', to: 'colquitt' },
      { speaker: 'narrator', text: 'In the real battle many of the Union wounded had to be left on the field. That night Confederate soldiers went over it and murdered colored men who lay there. Some of them wrote home about it.' },
      { speaker: 'narrator', text: 'Two days later the engine of a hospital train broke down, with the enemy behind it. The 54th Massachusetts marched back, tied ropes to it, and pulled the train to safety by hand. Horses helped with the last of it. It was ten miles.' },
      { speaker: 'narrator', text: 'That summer President Lincoln was urged to give such soldiers back to their masters, "the black warriors of Port Hudson and Olustee". He said that he should be damned in time and eternity for doing so.' },
    ],
  },
};
