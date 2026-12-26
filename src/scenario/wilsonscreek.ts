// Battle of Wilson's Creek (Oak Hills), August 10, 1861
//
// One tile is very roughly 200 yards. North is up. The creek runs from top to bottom,
// and the Wire Road crosses it from Springfield (upper right) toward Arkansas (lower
// left). Bloody Hill is west of the creek, and the Southern camps are south of it.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==Wire Road  f=woods  h=hill  ~=creek  F=ford
//              o=house  *=Bloody Hill and Price's headquarters

import { tents } from './scenery';
import type { GameState, Scenario, Side } from '../engine/types';
import { WILSONS_CREEK_HISTORY } from './wilsonscreekHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const WILSONS_CREEK: Scenario = {
  id: 'wilsons-creek-1861',
  title: "Wilson's Creek",
  date: 'August 10, 1861',
  blurb:
    'Missouri has not left the Union, but it is fighting its own war. Brig. Gen. Nathaniel Lyon\'s Union army is outnumbered two to one, far from help, and many of his men are about to go home. ' +
    'So he attacks. He marches all night to surprise the Southern camps on Wilson\'s Creek from the north, and sends Colonel Franz Sigel around to hit them from the south.',
  history: WILSONS_CREEK_HISTORY,
  terrainNames: { river: "Wilson's Creek", hill: 'Hill', road: 'Wire Road' },
  width: 22,
  height: 15,
  map: [
    '..f..f...f....~..f..f.',
    'f....f.....f..Ff...f.=',
    '..f.....h....~~...f.==',
    '.f...f.hhh.f.~..o..==.',
    'f.....hhh*f..~.....=.f',
    '..f...hhhh...F....==..',
    '.f..f..hh..f.~..===..f',
    '...f......f*.~.==..f..',
    'f....f..=====F==.f...f',
    '.f......=~~~~~..f..f..',
    '...f...o=..f.~.f....f.',
    'f.....===....F...f....',
    '..f..==..f..~~..h..f.f',
    '.f.==....f..~...hh.f..',
    'f.==..f.....~.f....f..',
  ],
  labels: [
    { text: 'Bloody Hill', aka: ['the hill', 'this hill', 'that hill'], x: 8, y: 2, area: [[6, 2, 9, 6, 'h*']] },
    { text: "Wilson's Creek", aka: ['the creek'], x: 13.5, y: 2.4, area: [[12, 0, 15, 8, '~F'], [13, 9, 13, 9], [12, 10, 15, 14, '~F']] },
    { text: "Ray's cornfield", aka: ['the cornfield'], x: 17, y: 4, area: [[16, 3, 17, 4]] },
    { text: "Price's headquarters", aka: ["Price's camp"], x: 11, y: 7.6, area: [[11, 7, 11, 7]] },
    { text: "Skegg's Branch", x: 11, y: 9.6, area: [[9, 9, 12, 9]] },
    { text: "Sharp's farm", x: 6, y: 10, area: [[7, 10, 7, 10]] },
    { text: 'to Springfield', aka: ['Springfield'], x: 20, y: 0.6, area: [[21, 1, 21, 1]] },
    { text: 'Wire Road', x: 5, y: 13, area: [[0, 0, 21, 14, '='], [13, 8, 13, 8]] },
  ],
  // the Southern camps along the creek, at breakfast; just where each tent stood is a guess
  scenery: tents([12, 7], [9, 7], [7, 8], [15, 6], [16, 5], [14, 9]),
  firstSide: 'union',
  turnLimit: 14,
  turnLimitWinner: 'union',
  routThreshold: { union: 0.2, confederate: 0.2 },
  objectives: [
    { id: 'bloodyhill', name: 'Bloody Hill', x: 9, y: 4, owner: 'union', capturedBy: 'confederate' },
    { id: 'pricehq', name: "Price's headquarters", x: 11, y: 7, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: Lyon, from the north ----
    { id: 'u_1mo', side: 'union', type: 'infantry', name: '1st Missouri (Andrews)', leader: 'Lt. Col. George Andrews', x: 6, y: 1, order: { kind: 'defend', x: 8, y: 4, radius: 2 } },
    { id: 'u_1ks', side: 'union', type: 'infantry', name: '1st Kansas (Deitzler)', leader: 'Col. George Deitzler', x: 8, y: 1, order: { kind: 'defend', x: 9, y: 4, radius: 1 } },
    { id: 'u_2ks', side: 'union', type: 'infantry', name: '2nd Kansas (Mitchell)', leader: 'Col. Robert Mitchell', x: 7, y: 0, order: { kind: 'defend', x: 9, y: 3, radius: 1 } },
    { id: 'u_1ia', side: 'union', type: 'infantry', name: '1st Iowa (Merritt)', leader: 'Lt. Col. William Merritt', x: 9, y: 0, order: { kind: 'defend', x: 10, y: 4, radius: 1 } },
    { id: 'u_steele', side: 'union', type: 'infantry', name: 'U.S. Regulars (Steele)', leader: 'Maj. Frederick Steele', x: 10, y: 1, order: { kind: 'defend', x: 9, y: 3, radius: 2 } },
    { id: 'u_osterhaus', side: 'union', type: 'infantry', name: '2nd Missouri (Osterhaus)', leader: 'Maj. Peter Osterhaus', x: 5, y: 0, hp: 60, under: 'a single battalion', order: { kind: 'defend', x: 7, y: 4, radius: 1 } },
    { id: 'u_totten', side: 'union', type: 'artillery', name: "Totten's Battery", leader: 'Capt. James Totten', x: 8, y: 0, order: { kind: 'defend', x: 8, y: 3, radius: 1 } },
    { id: 'u_dubois', side: 'union', type: 'artillery', name: "Du Bois's Battery", leader: 'Lt. John Du Bois', x: 10, y: 0, order: { kind: 'defend', x: 9, y: 3, radius: 1 } },
    { id: 'u_plummer', side: 'union', type: 'infantry', name: 'U.S. Regulars (Plummer)', leader: 'Capt. Joseph Plummer', x: 12, y: 1, order: { kind: 'defend', x: 17, y: 4, radius: 2, untilTurn: 4 } },
    { id: 'u_wood', side: 'union', type: 'cavalry', name: 'Mounted Kansans (Wood)', leader: 'Capt. Samuel Wood', x: 12, y: 0, hp: 60, under: 'only a few companies', order: { kind: 'defend', x: 11, y: 3, radius: 2 } },
    // ---- Union: Sigel, from the south ----
    { id: 'u_3mo', side: 'union', type: 'infantry', name: '3rd Missouri (Albert)', leader: 'Lt. Col. Anselm Albert', x: 16, y: 14, order: { kind: 'defend', x: 8, y: 10, radius: 2 } },
    { id: 'u_5mo', side: 'union', type: 'infantry', name: '5th Missouri (Salomon)', leader: 'Col. Charles Salomon', x: 17, y: 13, order: { kind: 'defend', x: 7, y: 11, radius: 2 } },
    { id: 'u_backof', side: 'union', type: 'artillery', name: "Backof's Battery", leader: 'Lt. Edward Schuetzenbach', x: 16, y: 13 },
    { id: 'u_carr', side: 'union', type: 'cavalry', name: 'U.S. Cavalry (Carr)', leader: 'Capt. Eugene Carr', x: 17, y: 14, hp: 70, under: 'only a few companies' },

    // ---- Confederate: the Missouri State Guard ----
    { id: 'c_cawthorn', side: 'confederate', type: 'cavalry', name: "Rains's Cavalry (Cawthorn)", leader: 'Col. James Cawthorn', x: 9, y: 4 },
    { id: 'c_weightman', side: 'confederate', type: 'infantry', name: "Rains's Infantry (Weightman)", leader: 'Col. Richard Weightman', x: 12, y: 6 },
    { id: 'c_slack', side: 'confederate', type: 'infantry', name: "Slack's Division (Hughes)", leader: 'Brig. Gen. William Slack', x: 11, y: 8 },
    { id: 'c_clark', side: 'confederate', type: 'infantry', name: "Clark's Division (Burbridge)", leader: 'Brig. Gen. John B. Clark', x: 10, y: 8, hp: 80, under: 'a small division of the State Guard' },
    { id: 'c_parsons', side: 'confederate', type: 'infantry', name: "Parsons's Division (Kelly)", leader: 'Brig. Gen. Mosby Parsons', x: 9, y: 8, hp: 80, under: 'a small division of the State Guard' },
    { id: 'c_mcbride', side: 'confederate', type: 'infantry', name: "McBride's Division", leader: 'Brig. Gen. James McBride', x: 7, y: 9 },
    { id: 'c_guibor', side: 'confederate', type: 'artillery', name: "Guibor's Battery", leader: 'Capt. Henry Guibor', x: 10, y: 7 },
    { id: 'c_bledsoe', side: 'confederate', type: 'artillery', name: "Bledsoe's Battery", leader: 'Capt. Hiram Bledsoe', x: 12, y: 8, order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    { id: 'c_major', side: 'confederate', type: 'cavalry', name: "Major's Cavalry", leader: 'Lt. Col. James Major', x: 6, y: 10, hp: 60, under: 'a small force of cavalry' },
    // ---- Confederate: McCulloch's brigade ----
    { id: 'c_hebert', side: 'confederate', type: 'infantry', name: '3rd Louisiana (Hebert)', leader: 'Col. Louis Hebert', x: 15, y: 6 },
    { id: 'c_mcintosh', side: 'confederate', type: 'cavalry', name: '2nd Arkansas Mounted Rifles (McIntosh)', leader: 'Col. James McIntosh', x: 16, y: 7 },
    { id: 'c_churchill', side: 'confederate', type: 'cavalry', name: '1st Arkansas Mounted Rifles (Churchill)', leader: 'Col. Thomas Churchill', x: 8, y: 11, order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    { id: 'c_mcrae', side: 'confederate', type: 'infantry', name: '3rd Arkansas Battalion (McRae)', leader: 'Lt. Col. Dandridge McRae', x: 15, y: 9, hp: 70, under: 'a single battalion', order: { kind: 'hold', radius: 1, untilTurn: 5 } },
    { id: 'c_greer', side: 'confederate', type: 'cavalry', name: 'Texas Cavalry (Greer)', leader: 'Col. Elkanah Greer', x: 7, y: 12, order: { kind: 'hold', radius: 1, untilTurn: 4 } },
    // ---- Confederate: Pearce's Arkansas State Troops ----
    { id: 'c_gratiot', side: 'confederate', type: 'infantry', name: '3rd Arkansas State Troops (Gratiot)', leader: 'Col. John Gratiot', x: 17, y: 9, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_dockery', side: 'confederate', type: 'infantry', name: '5th Arkansas State Troops (Dockery)', leader: 'Col. Thomas Dockery', x: 18, y: 9, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    { id: 'c_walker', side: 'confederate', type: 'infantry', name: '4th Arkansas State Troops (Walker)', leader: 'Col. James Walker', x: 18, y: 10, order: { kind: 'hold', radius: 1, untilTurn: 9 } },
    { id: 'c_woodruff', side: 'confederate', type: 'artillery', name: "Woodruff's Battery", leader: 'Capt. William Woodruff', x: 15, y: 8, order: { kind: 'hold', radius: 1 } },
    { id: 'c_reid', side: 'confederate', type: 'artillery', name: "Reid's Battery", leader: 'Capt. John Reid', x: 16, y: 10, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_carroll', side: 'confederate', type: 'cavalry', name: 'Arkansas Cavalry (Carroll)', leader: 'Col. DeRosey Carroll', x: 6, y: 12, order: { kind: 'hold', radius: 1, untilTurn: 4 } },
  ],

  reinforcements: [],

  characters: [
    { id: 'lyon', name: 'Nathaniel Lyon', title: 'Brig. Gen., Army of the West', side: 'union', units: ['u_2ks', 'u_1ks', 'u_1ia'] },
    { id: 'sturgis', name: 'Samuel Sturgis', title: 'Maj., First Brigade', side: 'union', units: ['u_steele', 'u_1mo', 'u_1ia'] },
    { id: 'totten', name: 'James Totten', title: 'Capt., artillery', side: 'union', units: ['u_totten'] },
    { id: 'sigel', name: 'Franz Sigel', title: 'Col., Second Brigade', side: 'union', units: ['u_3mo', 'u_5mo', 'u_backof', 'u_carr'] },
    { id: 'price', name: 'Sterling Price', title: 'Maj. Gen., Missouri State Guard', side: 'confederate', units: ['c_slack', 'c_clark', 'c_parsons', 'c_mcbride', 'c_weightman'] },
    { id: 'mcculloch', name: 'Ben McCulloch', title: 'Brig. Gen., Western Army', side: 'confederate', units: ['c_hebert', 'c_mcintosh', 'c_mcrae', 'c_greer'] },
    { id: 'pearce', name: 'N. Bart Pearce', title: 'Brig. Gen., Arkansas State Troops', side: 'confederate', units: ['c_gratiot', 'c_dockery', 'c_walker', 'c_reid', 'c_woodruff'] },
    { id: 'weightman', name: 'Richard Weightman', title: 'Col., infantry brigade', side: 'confederate', units: ['c_weightman'] },
    { id: 'narrator', name: 'August 1861', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Brig. Gen. Nathaniel Lyon, and you command a little Union army. The enemy, camped along Wilson's Creek, has twice as many men, and they are just making breakfast.",
      "Move onto Bloody Hill, in the top left, at once, and hold it. Put your cannon on top: they are better than the enemy's.",
      "Colonel Franz Sigel attacks from the bottom of the map with 1,200 men. He is alone there, behind the whole enemy army. Do not let him sit still for too long.",
      "VICTORY: If you capture Price's headquarters, in the middle of the map, with infantry (it takes two or more turns), if you still hold Bloody Hill after 14 turns, or if you reduce the Confederate army below 20% of its strength, then you have won.",
      'DEFEAT: If enemy infantry captures Bloody Hill, or if your army falls below 20% of its strength, then you will lose.',
    ],
    confederate: [
      "You are Brig. Gen. Ben McCulloch, and you command three armies in one: Maj. Gen. Sterling Price's Missourians with their shotguns, Brig. Gen. Bart Pearce's Arkansas state troops, and a few Confederate regiments of your own.",
      'You have been surprised from two sides. Stop Brig. Gen. Nathaniel Lyon on Bloody Hill, in the top left, first. Then turn on Colonel Franz Sigel\'s smaller force at the bottom of the map and throw it out.',
      'Then send everybody up Bloody Hill. General Pearce will let his men go from turn 7.',
      'VICTORY: If you capture Bloody Hill with infantry (it takes two or more turns), or if you reduce the Union army below 20% of its strength, then you have won.',
      "DEFEAT: If you lose Price's headquarters, if you fail to win within 14 turns, or if your army falls below 20% of its strength, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The Southern army on Wilson\'s Creek was going to march last night and attack the Union army in Springfield. But it rained, and half of the men carry their gunpowder in their pockets. The sentries were called in for the march, and nobody sent them out again.' },
        { speaker: 'lyon', text: 'Men, we are going to have a fight. Do not get scared. It is no part of a soldier\'s duty to get scared.' },
        { speaker: 'mcculloch', text: 'Yankees north of our camps, General Price? That is only another of General Rains\'s false alarms. He has them daily.', to: 'price' },
        { speaker: 'price', text: 'Then look up at Bloody Hill, General McCulloch! Those are Union flags.', to: 'mcculloch', places: ['Bloody Hill'] },
      ],
    },
    {
      id: 'cannon_friends',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && !!unit(s, 'u_totten') && !!unit(s, 'c_woodruff'),
      lines: [
        { speaker: 'totten', text: "The Confederate cannon across the creek are Captain Woodruff's, from Little Rock. I was stationed there before the war, and taught him everything he knows about cannon. I should have taught him less." },
        { speaker: 'sigel', text: 'I hear General Lyon\'s cannon in the north, so he has begun. Now we attack from the south. Fire into the enemy camp!', places: ["Sharp's farm"] },
      ],
    },
    {
      id: 'price_rallies',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'price', text: 'Never mind that you have no uniforms, Missourians. Anybody who has a gun, follow me up Bloody Hill! Get close to the Yankees before you fire. Shotguns are no good from far away.' },
        { speaker: 'weightman', text: 'Do not run and do not fire, boys. Walk up Bloody Hill until you can see the buttons on the Yankees\' coats.' },
      ],
    },
    {
      id: 'grey_coats',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8 && !!(unit(s, 'u_3mo') || unit(s, 'u_5mo')),
      lines: [
        { speaker: 'sigel', text: 'Hold your fire! Those men in gray coming toward us are our friends of the First Iowa.' },
        { speaker: 'narrator', text: 'In the real battle, they were the Third Louisiana, and Colonel Sigel\'s force was destroyed. In the first summer of the war both sides wore gray, and blue, and whatever their mothers had sewn.' },
      ],
    },
    {
      id: 'louisiana',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8 && !!unit(s, 'c_hebert'),
      lines: [
        { speaker: 'mcculloch', text: 'Come on, Louisiana! Attack Colonel Sigel\'s Yankees in the south. I want his cannon.' },
        { speaker: 'pearce', text: 'My Arkansas regiments have hardly fired a shot yet, General McCulloch. Tell me where you need them.', to: 'mcculloch' },
        { speaker: 'mcculloch', text: 'Take them to General Price, up on Bloody Hill, where the smoke is. We must capture it.', to: 'pearce', places: ['Bloody Hill'] },
      ],
    },
    {
      id: 'lyon_falls',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10 && !!unit(s, 'u_2ks'),
      lines: [
        { speaker: 'lyon', text: 'We have lost so many men on Bloody Hill. I am afraid that the day is lost, Major Sturgis.', to: 'sturgis' },
        { speaker: 'sturgis', text: 'No, General Lyon. Let us attack once more.', to: 'lyon' },
        { speaker: 'lyon', text: 'Come on, my brave boys! I will lead you. Forward!' },
        { speaker: 'narrator', text: 'General Lyon leads the Second Kansas forward, and a bullet hits him in the chest. He is the first Union general to die in a battle of this war.' },
      ],
    },
    {
      id: 'last_rush',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 11,
      lines: [
        { speaker: 'narrator', text: 'General Sterling Price has been shot in the side. He is a very large man, and he does not stop.' },
        { speaker: 'price', text: 'If I were as thin as you, General McCulloch, that bullet would have missed me entirely.', to: 'mcculloch' },
        { speaker: 'mcculloch', text: 'Until now we have attacked Bloody Hill one regiment after another. This time everybody goes up together, in one line, and we capture it.' },
      ],
    },
    {
      id: 'cartridges',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: [
        { speaker: 'sturgis', text: 'There is no word from Colonel Sigel in the south, we have had no water since last night, and each man has ten cartridges left. How long can your cannon keep firing, Captain Totten?', to: 'totten' },
        { speaker: 'totten', text: 'As long as the enemy keeps coming so close, Major Sturgis. I cannot miss.', to: 'sturgis' },
      ],
    },
    {
      id: 'taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [{ speaker: 'narrator', text: 'The firing dies down where the enemy has broken in. For a while nobody on either side can quite believe it.' }],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'sturgis', text: 'A great many of our officers are down, Captain Totten. Whole companies are led by sergeants.' },
        { speaker: 'totten', text: 'Then let the sergeants hold on, Major Sturgis. I shall go on firing as long as I have a cannon.', to: 'sturgis' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'mcculloch', text: 'I told you that your Missouri farm boys would not stand and fight, General Price.', to: 'price' },
        { speaker: 'price', text: 'They are standing and fighting, General McCulloch. Come closer and look.', to: 'mcculloch' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because you won at Bull Run, Washington can spare a thought for Missouri: the Home Guards of Springfield march with General Lyon.',
      unit: { id: 'u_wright', side: 'union', type: 'infantry', name: 'Home Guards (Wright)', leader: 'Capt. Clark Wright', x: 11, y: 0, hp: 60, under: 'home guards, not trained soldiers', order: { kind: 'defend', x: 10, y: 4, radius: 2 } },
    },
    confederate: {
      text: "Because you won at Bull Run, captured muskets go west: some of General Price's unarmed men have something to shoot with.",
      unit: { id: 'c_wingo', side: 'confederate', type: 'infantry', name: 'Armed Recruits (Wingo)', leader: 'Col. Edmund Wingo', x: 6, y: 9, hp: 60, under: 'new recruits' },
    },
  },

  outro: {
    union: [
      // Lyon may have fallen
      { speaker: 'sturgis', text: 'The Southern army is beaten, and will not be in a hurry to come to Springfield now. Missouri stays in the Union.' },
      { speaker: 'sigel', text: 'My plan to attack from two sides was excellent.' },
      { speaker: 'narrator', text: 'In the real battle General Lyon was killed on Bloody Hill, and his army went back to Springfield, and then a hundred miles farther. But Missouri did stay in the Union.' },
    ],
    confederate: [
      { speaker: 'price', text: 'The Yankee army is beaten, General McCulloch. Now we march to Springfield, and then we free the whole of Missouri!', places: ['Springfield'] },
      { speaker: 'mcculloch', text: 'With what gunpowder, General Price? Half of my men have none left. And half of yours have no shoes.', to: 'price' },
      { speaker: 'narrator', text: "The two generals never did agree, and Price marched north alone. In the real battle General Lyon was killed leading a counterattack. His body was left behind twice in the retreat, and was sent home to Connecticut weeks later, past huge crowds." },
    ],
  },
};
