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
    'Missouri has not left the Union, but it is fighting its own war. Nathaniel Lyon is outnumbered two to one, far from help, and his men are about to go home. ' +
    'So he attacks. He marches all night to surprise the Southern camps from the north, and sends Franz Sigel around to hit them from the south.',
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
  firstSide: 'union',
  turnLimit: 14,
  turnLimitWinner: 'union',
  routThreshold: { union: 0.15, confederate: 0.15 },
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
    { id: 'u_osterhaus', side: 'union', type: 'infantry', name: '2nd Missouri (Osterhaus)', leader: 'Maj. Peter Osterhaus', x: 5, y: 0, hp: 60, order: { kind: 'defend', x: 7, y: 4, radius: 1 } },
    { id: 'u_totten', side: 'union', type: 'artillery', name: "Totten's Battery", leader: 'Capt. James Totten', x: 8, y: 0, order: { kind: 'defend', x: 8, y: 3, radius: 1 } },
    { id: 'u_dubois', side: 'union', type: 'artillery', name: "Du Bois's Battery", leader: 'Lt. John Du Bois', x: 10, y: 0, order: { kind: 'defend', x: 9, y: 3, radius: 1 } },
    { id: 'u_plummer', side: 'union', type: 'infantry', name: 'U.S. Regulars (Plummer)', leader: 'Capt. Joseph Plummer', x: 12, y: 1, order: { kind: 'defend', x: 17, y: 4, radius: 2, untilTurn: 4 } },
    { id: 'u_wood', side: 'union', type: 'cavalry', name: 'Mounted Kansans (Wood)', leader: 'Capt. Samuel Wood', x: 12, y: 0, hp: 60, order: { kind: 'defend', x: 11, y: 3, radius: 2 } },
    // ---- Union: Sigel, from the south ----
    { id: 'u_3mo', side: 'union', type: 'infantry', name: '3rd Missouri (Albert)', leader: 'Lt. Col. Anselm Albert', x: 16, y: 14, order: { kind: 'defend', x: 8, y: 10, radius: 2 } },
    { id: 'u_5mo', side: 'union', type: 'infantry', name: '5th Missouri (Salomon)', leader: 'Col. Charles Salomon', x: 17, y: 13, order: { kind: 'defend', x: 7, y: 11, radius: 2 } },
    { id: 'u_backof', side: 'union', type: 'artillery', name: "Backof's Battery", leader: 'Lt. Edward Schuetzenbach', x: 16, y: 13 },
    { id: 'u_carr', side: 'union', type: 'cavalry', name: 'U.S. Cavalry (Carr)', leader: 'Capt. Eugene Carr', x: 17, y: 14, hp: 70 },

    // ---- Confederate: the Missouri State Guard ----
    { id: 'c_cawthorn', side: 'confederate', type: 'cavalry', name: "Rains's Cavalry (Cawthorn)", leader: 'Col. James Cawthorn', x: 9, y: 4, hp: 86 },
    { id: 'c_weightman', side: 'confederate', type: 'infantry', name: "Rains's Infantry (Weightman)", leader: 'Col. Richard Weightman', x: 12, y: 6, hp: 86 },
    { id: 'c_slack', side: 'confederate', type: 'infantry', name: "Slack's Division (Hughes)", leader: 'Brig. Gen. William Slack', x: 11, y: 8, hp: 86 },
    { id: 'c_clark', side: 'confederate', type: 'infantry', name: "Clark's Division (Burbridge)", leader: 'Brig. Gen. John B. Clark', x: 10, y: 8, hp: 69 },
    { id: 'c_parsons', side: 'confederate', type: 'infantry', name: "Parsons's Division (Kelly)", leader: 'Brig. Gen. Mosby Parsons', x: 9, y: 8, hp: 69 },
    { id: 'c_mcbride', side: 'confederate', type: 'infantry', name: "McBride's Division", leader: 'Brig. Gen. James McBride', x: 7, y: 9, hp: 86 },
    { id: 'c_guibor', side: 'confederate', type: 'artillery', name: "Guibor's Battery", leader: 'Capt. Henry Guibor', x: 10, y: 7, hp: 86 },
    { id: 'c_bledsoe', side: 'confederate', type: 'artillery', name: "Bledsoe's Battery", leader: 'Capt. Hiram Bledsoe', x: 12, y: 8, hp: 86, order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    { id: 'c_major', side: 'confederate', type: 'cavalry', name: "Major's Cavalry", leader: 'Lt. Col. James Major', x: 6, y: 10, hp: 52 },
    // ---- Confederate: McCulloch's brigade ----
    { id: 'c_hebert', side: 'confederate', type: 'infantry', name: '3rd Louisiana (Hebert)', leader: 'Col. Louis Hebert', x: 15, y: 6, hp: 86 },
    { id: 'c_mcintosh', side: 'confederate', type: 'cavalry', name: '2nd Arkansas Mounted Rifles (McIntosh)', leader: 'Col. James McIntosh', x: 16, y: 7, hp: 86 },
    { id: 'c_churchill', side: 'confederate', type: 'cavalry', name: '1st Arkansas Mounted Rifles (Churchill)', leader: 'Col. Thomas Churchill', x: 8, y: 11, hp: 86, order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    { id: 'c_mcrae', side: 'confederate', type: 'infantry', name: '3rd Arkansas Battalion (McRae)', leader: 'Lt. Col. Dandridge McRae', x: 15, y: 9, hp: 60, order: { kind: 'hold', radius: 1, untilTurn: 5 } },
    { id: 'c_greer', side: 'confederate', type: 'cavalry', name: 'Texas Cavalry (Greer)', leader: 'Col. Elkanah Greer', x: 7, y: 12, hp: 86, order: { kind: 'hold', radius: 1, untilTurn: 4 } },
    // ---- Confederate: Pearce's Arkansas State Troops ----
    { id: 'c_gratiot', side: 'confederate', type: 'infantry', name: '3rd Arkansas State Troops (Gratiot)', leader: 'Col. John Gratiot', x: 17, y: 9, hp: 86, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_dockery', side: 'confederate', type: 'infantry', name: '5th Arkansas State Troops (Dockery)', leader: 'Col. Thomas Dockery', x: 18, y: 9, hp: 86, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    { id: 'c_walker', side: 'confederate', type: 'infantry', name: '4th Arkansas State Troops (Walker)', leader: 'Col. James Walker', x: 18, y: 10, hp: 86, order: { kind: 'hold', radius: 1, untilTurn: 9 } },
    { id: 'c_woodruff', side: 'confederate', type: 'artillery', name: "Woodruff's Battery", leader: 'Capt. William Woodruff', x: 15, y: 8, hp: 86, order: { kind: 'hold', radius: 1 } },
    { id: 'c_reid', side: 'confederate', type: 'artillery', name: "Reid's Battery", leader: 'Capt. John Reid', x: 16, y: 10, hp: 86, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_carroll', side: 'confederate', type: 'cavalry', name: 'Arkansas Cavalry (Carroll)', leader: 'Col. DeRosey Carroll', x: 6, y: 12, hp: 60, order: { kind: 'hold', radius: 1, untilTurn: 4 } },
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
      "You command Lyon's little army. The enemy has twice as many men, and they are just making breakfast.",
      "Take Bloody Hill at once, and hold it. Your artillery on top is better than theirs.",
      "Sigel attacks from the south with 1,200 men. He is alone there. Do not let him sit still for too long.",
      "VICTORY: Capture Price's headquarters with infantry (it takes two or more turns), hold Bloody Hill for 14 turns, or break the Confederate army (reduce it below 15% strength).",
      'DEFEAT: Lose Bloody Hill to enemy infantry, or fall below 15% strength.',
    ],
    confederate: [
      "You command McCulloch's army: Missourians with shotguns, Arkansas state troops, and a few Confederate regiments.",
      'You have been surprised. Stop Lyon in the north first, then turn on Sigel and throw him out.',
      'Then send everybody up Bloody Hill. Pearce will let his men go from turn 7.',
      'VICTORY: Capture Bloody Hill with infantry (it takes two or more turns), or break the Union army (reduce it below 15% strength).',
      "DEFEAT: Lose Price's headquarters, fail to win within 14 turns, or fall below 15% strength.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The Southern army was going to attack last night, but it rained, and half of the men carry their powder in their pockets. The guards were called in, and nobody sent them out again.' },
        { speaker: 'lyon', text: 'Men, we are going to have a fight. Do not get scared. It is no part of a soldier\'s duty to get scared.' },
        { speaker: 'mcculloch', text: 'Yankees in the north? That is only another of General Rains\'s scares.', to: 'price' },
        { speaker: 'price', text: 'Then look up at the hill, General!', to: 'mcculloch', places: ['Bloody Hill'] },
      ],
    },
    {
      id: 'cannon_friends',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && !!unit(s, 'u_totten') && !!unit(s, 'c_woodruff'),
      lines: [
        { speaker: 'totten', text: "That is Woodruff's battery across the creek. I taught him everything he knows. I should have taught him less." },
        { speaker: 'sigel', text: 'I hear the guns of General Lyon. Fire into their camp!', places: ["Sharp's farm"] },
      ],
    },
    {
      id: 'price_rallies',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'price', text: 'Never mind the uniforms. Anybody who has a gun, follow me up that hill! Get close. Shotguns are no good from far away.' },
        { speaker: 'weightman', text: 'Walk, boys, until you can see their buttons.' },
      ],
    },
    {
      id: 'grey_coats',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8 && !!(unit(s, 'u_3mo') || unit(s, 'u_5mo')),
      lines: [
        { speaker: 'sigel', text: 'Hold your fire! Those men in gray are our friends from Iowa.' },
        { speaker: 'narrator', text: 'They were the Third Louisiana. In the first summer of the war both sides wore gray, and blue, and whatever their mothers had sewn.' },
      ],
    },
    {
      id: 'louisiana',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8 && !!unit(s, 'c_hebert'),
      lines: [
        { speaker: 'mcculloch', text: 'Come on, Louisiana! We have them now. I want those guns.' },
        { speaker: 'pearce', text: 'My regiments have not fired a shot yet. Tell me where you need them.', to: 'mcculloch' },
        { speaker: 'mcculloch', text: 'With Price. Up there, where the smoke is.', to: 'pearce', places: ['Bloody Hill'] },
      ],
    },
    {
      id: 'lyon_falls',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10 && !!unit(s, 'u_2ks'),
      lines: [
        { speaker: 'lyon', text: 'I am afraid that the day is lost, Major.', to: 'sturgis' },
        { speaker: 'sturgis', text: 'No, sir. Let us try it once more.', to: 'lyon' },
        { speaker: 'lyon', text: 'Come on, my brave boys! I will lead you. Forward!' },
        { speaker: 'narrator', text: 'A bullet hit him in the chest. Nathaniel Lyon was the first Union general to die in a battle of this war.' },
      ],
    },
    {
      id: 'last_rush',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 11,
      lines: [
        { speaker: 'narrator', text: 'Price has been shot in the side. He is a very large man, and he does not stop.' },
        { speaker: 'price', text: 'That bullet was not so clever after all. If I were as thin as you, General, it would have missed me entirely.', to: 'mcculloch' },
        { speaker: 'mcculloch', text: 'Everybody together this time. One line, one rush.' },
      ],
    },
    {
      id: 'cartridges',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: [
        { speaker: 'sturgis', text: 'No word from Sigel, no water since last night, and ten cartridges to a man. How long can you keep firing, Totten?', to: 'totten' },
        { speaker: 'totten', text: 'As long as they keep coming so close, sir. I cannot miss.', to: 'sturgis' },
      ],
    },
    {
      id: 'taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [{ speaker: 'narrator', text: 'The firing stops, and then the whole field is quiet. For a while nobody can quite believe it.' }],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'sturgis', text: 'One man in four is down. Whole companies are led by sergeants.' },
        { speaker: 'totten', text: 'The guns are still here, Major.', to: 'sturgis' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'mcculloch', text: 'I told you that your Missourians would not stand, General.', to: 'price' },
        { speaker: 'price', text: 'They are standing, sir. Come closer and look.', to: 'mcculloch' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because you won at Bull Run, Washington can spare a thought for Missouri: the Home Guards of Springfield march with Lyon.',
      unit: { id: 'u_wright', side: 'union', type: 'infantry', name: 'Home Guards (Wright)', leader: 'Capt. Clark Wright', x: 11, y: 0, hp: 60, order: { kind: 'defend', x: 10, y: 4, radius: 2 } },
    },
    confederate: {
      text: "Because you won at Bull Run, captured muskets go west: some of Price's unarmed men have something to shoot with.",
      unit: { id: 'c_wingo', side: 'confederate', type: 'infantry', name: 'Armed Recruits (Wingo)', leader: 'Col. Edmund Wingo', x: 6, y: 9, hp: 60 },
    },
  },

  outro: {
    union: [
      { speaker: 'lyon', text: 'They will not be in a hurry to follow us now. Missouri stays in the Union.' },
      { speaker: 'sigel', text: 'My plan was excellent, General.', to: 'lyon' },
      { speaker: 'narrator', text: 'In the real battle Lyon was killed, and his army went back to Springfield, and then a hundred miles farther. But Missouri did stay in the Union.' },
    ],
    confederate: [
      { speaker: 'price', text: 'The hill is ours. Now for Springfield, and then the whole of Missouri!', places: ['Springfield'] },
      { speaker: 'mcculloch', text: 'With what powder? Half of my men have none. And half of yours have no shoes.', to: 'price' },
      { speaker: 'narrator', text: "The two generals never did agree. Price marched north alone. Lyon's body was left behind twice in the retreat, and was sent home to Connecticut weeks later, past huge crowds." },
    ],
  },
};
