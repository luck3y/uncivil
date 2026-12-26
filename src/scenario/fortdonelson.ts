// Battle of Fort Donelson, February 15-16, 1862
//
// One tile is very roughly 250 yards. North is up. The Cumberland River runs along the
// top, with the fort on its bank and the little town of Dover to the right. A long
// trench protects both. Wynn's Ferry Road runs along the Union side of it, and the
// Forge Road goes south from Dover, toward Nashville.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=snowy fields  ==road  f=woods  h=hill  ~=flooded creeks
//              w=the Cumberland  W=trench  o=house  *=Fort Donelson and the Forge Road

import type { GameState, Scenario, Side } from '../engine/types';
import { FORT_DONELSON_HISTORY } from './fortdonelsonHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const FORT_DONELSON: Scenario = {
  id: 'fort-donelson-1862',
  title: 'Fort Donelson',
  date: 'February 15-16, 1862',
  blurb:
    "It is freezing, and Brig. Gen. Ulysses S. Grant has shut up a whole Confederate army in Fort Donelson, between his lines and the Cumberland River. The four Confederate generals have agreed on only one thing: to break out " +
    'at dawn and march to Nashville. Grant has gone to see the navy, and has left nobody in charge of the Union army.',
  history: FORT_DONELSON_HISTORY,
  snow: true,
  // the fort's bluff over the Cumberland
  cliffs: [{ kind: 'snow', area: [5, 1, 13, 1] }],
  terrainNames: { water: 'Cumberland River', river: 'Flooded creek', fort: 'Trench', hill: 'Ridge', road: 'Road' },
  width: 22,
  height: 15,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    '.f..~..f...f...oo..~..',
    'f...~...*.....o=...~f.',
    '..f.~~....f....=...~~.',
    '.f...~..f...f..=..f.~.',
    'f..f.W.f.....f.=..W.~f',
    '..f.f.W...f...f=.W..~.',
    '.f.h..fWW..f..W=W..f~~',
    'f...h..f.WWWWW.=..f..~',
    '..f..h..f..h...=.h..f~',
    '================.f...~',
    '.f..f..h..f..f.=..h..~',
    'f..f.....f..f..=.f..f~',
    '..f..f.f...f..f*f..f.~',
    '.f..f...f..f..f=.f...~',
  ],
  labels: [
    { text: 'Cumberland River', aka: ['the river'], x: 12, y: 0, area: [[0, 0, 21, 0]] },
    { text: 'Fort Donelson', aka: ['the fort', 'this fort'], x: 8, y: 2.6, area: [[8, 2, 8, 2]] },
    { text: 'Dover', x: 15.5, y: 1.6, area: [[15, 1, 16, 2, 'o']] },
    { text: "Buckner's trenches", aka: ['those trenches', 'these trenches'], x: 5, y: 6.2, area: [[5, 5, 8, 7, 'W']] },
    { text: "Wynn's Ferry Road", x: 4, y: 10, area: [[0, 10, 15, 10]] },
    { text: 'Forge Road', aka: ['the road', 'the road to Nashville'], x: 15, y: 12, area: [[15, 8, 15, 14]] },
    { text: 'to Nashville', aka: ['Nashville'], x: 15, y: 14 },
    { text: 'Lick Creek', x: 20, y: 5, area: [[19, 1, 21, 14, '~']] },
  ],
  firstSide: 'confederate',
  turnLimit: 14,
  turnLimitWinner: 'union',
  routThreshold: { union: 0.2, confederate: 0.2 },
  noRoutWhileWaiting: ['union'],
  objectives: [
    { id: 'fort', name: 'Fort Donelson', x: 8, y: 2, owner: 'confederate', capturedBy: 'union' },
    { id: 'forgeroad', name: 'Forge Road', x: 15, y: 13, owner: 'union', capturedBy: 'confederate' },
  ],

  units: [
    // ---- Union: McClernand's division, across the roads to Nashville ----
    // beaten off by the fort's water batteries the day before, they stand off downriver, out of the fort's reach
    { id: 'u_walke', side: 'union', type: 'ironclad', name: "Foote's Ironclads (Carondelet)", leader: 'Cmdr. Henry Walke', x: 14, y: 0, hp: 50, order: { kind: 'hold', radius: 1 } },
    { id: 'u_mcarthur', side: 'union', type: 'infantry', name: "C. F. Smith's 1st Brigade (McArthur)", leader: 'Col. John McArthur', x: 17, y: 9, order: { kind: 'defend', x: 15, y: 12, radius: 1 } },
    { id: 'u_oglesby', side: 'union', type: 'infantry', name: "McClernand's 1st Brigade (Oglesby)", leader: 'Col. Richard Oglesby', x: 15, y: 10, order: { kind: 'defend', x: 15, y: 13, radius: 0 } },
    { id: 'u_wallace', side: 'union', type: 'infantry', name: "McClernand's 2nd Brigade (W. Wallace)", leader: 'Col. W. H. L. Wallace', x: 12, y: 10, order: { kind: 'defend', x: 14, y: 12, radius: 1 } },
    { id: 'u_ross', side: 'union', type: 'infantry', name: "McClernand's 3rd Brigade (Ross)", leader: 'Col. Leonard Ross', x: 9, y: 10, order: { kind: 'defend', x: 13, y: 11, radius: 1 } },
    { id: 'u_dickey', side: 'union', type: 'cavalry', name: 'Illinois Cavalry (Dickey)', leader: 'Col. Lyle Dickey', x: 18, y: 11, hp: 70, under: 'a single regiment', order: { kind: 'defend', x: 16, y: 13, radius: 1 } },
    { id: 'u_schwartz', side: 'union', type: 'artillery', name: "McClernand's Guns (Schwartz)", leader: 'Capt. Adolph Schwartz', x: 14, y: 11, order: { kind: 'defend', x: 15, y: 14, radius: 1 } },
    { id: 'u_taylor', side: 'union', type: 'artillery', name: "Taylor's Battery", leader: 'Capt. Ezra Taylor', x: 12, y: 11, order: { kind: 'defend', x: 14, y: 13, radius: 1 } },
    // ---- Union: Lew Wallace's division, in the center ----
    { id: 'u_cruft', side: 'union', type: 'infantry', name: "L. Wallace's 1st Brigade (Cruft)", leader: 'Col. Charles Cruft', x: 7, y: 9, order: { kind: 'defend', x: 14, y: 13, radius: 1 } },
    { id: 'u_thayer', side: 'union', type: 'infantry', name: "L. Wallace's 3rd Brigade (Thayer)", leader: 'Col. John Thayer', x: 5, y: 9, order: { kind: 'defend', x: 14, y: 12, radius: 2 } },
    { id: 'u_willard', side: 'union', type: 'artillery', name: "Willard's Battery", leader: 'Lt. Peter Wood', x: 6, y: 10, order: { kind: 'defend', x: 14, y: 14, radius: 1 } },
    // ---- Union: C. F. Smith's division, on the left ----
    { id: 'u_lauman', side: 'union', type: 'infantry', name: "C. F. Smith's 4th Brigade (Lauman)", leader: 'Col. Jacob Lauman', x: 2, y: 6, order: { kind: 'defend', x: 3, y: 6, radius: 1, untilTurn: 8 } },
    { id: 'u_cook', side: 'union', type: 'infantry', name: "C. F. Smith's 3rd Brigade (Cook)", leader: 'Col. John Cook', x: 3, y: 8, order: { kind: 'defend', x: 4, y: 8, radius: 1, untilTurn: 8 } },
    { id: 'u_msmith', side: 'union', type: 'infantry', name: "C. F. Smith's 5th Brigade (M. Smith)", leader: 'Col. Morgan Smith', x: 1, y: 9, order: { kind: 'defend', x: 3, y: 9, radius: 1, untilTurn: 8 } },
    { id: 'u_stone', side: 'union', type: 'artillery', name: "C. F. Smith's Guns (Stone)", leader: 'Capt. George Stone', x: 2, y: 8, order: { kind: 'defend', x: 3, y: 7, radius: 1, untilTurn: 8 } },

    // ---- Confederate: Pillow, massed on the left for the breakout ----
    { id: 'c_baldwin', side: 'confederate', type: 'infantry', name: "Baldwin's Brigade", leader: 'Col. William Baldwin', x: 16, y: 6 },
    { id: 'c_wharton', side: 'confederate', type: 'infantry', name: "Wharton's Virginians", leader: 'Col. Gabriel Wharton', x: 15, y: 7 },
    { id: 'c_mccausland', side: 'confederate', type: 'infantry', name: "McCausland's Brigade", leader: 'Col. John McCausland', x: 15, y: 6 },
    { id: 'c_simonton', side: 'confederate', type: 'infantry', name: "Davidson's Brigade (Simonton)", leader: 'Col. John Simonton', x: 14, y: 7 },
    { id: 'c_drake', side: 'confederate', type: 'infantry', name: "Drake's Brigade", leader: 'Col. Joseph Drake', x: 13, y: 7 },
    { id: 'c_forrest', side: 'confederate', type: 'cavalry', name: "Forrest's Cavalry", leader: 'Lt. Col. Nathan Bedford Forrest', x: 17, y: 5 },
    { id: 'c_french', side: 'confederate', type: 'artillery', name: "French's Battery", leader: 'Capt. Napoleon French', x: 16, y: 7 },
    // ---- Confederate: Buckner, pulled out of the right ----
    { id: 'c_brown', side: 'confederate', type: 'infantry', name: "Buckner's 3rd Brigade (Brown)", leader: 'Col. John C. Brown', x: 12, y: 6, order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    { id: 'c_hanson', side: 'confederate', type: 'infantry', name: '2nd Kentucky (Hanson)', leader: 'Col. Roger Hanson', x: 11, y: 6, hp: 80, under: 'a single regiment', order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    { id: 'c_graves', side: 'confederate', type: 'artillery', name: "Graves's Battery", leader: 'Capt. Rice Graves', x: 12, y: 7, order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    // ---- Confederate: in the trenches and the fort ----
    { id: 'c_heiman', side: 'confederate', type: 'infantry', name: "Heiman's Brigade", leader: 'Col. Adolphus Heiman', x: 10, y: 8, order: { kind: 'hold', radius: 0 } },
    { id: 'c_maney', side: 'confederate', type: 'artillery', name: "Maney's Battery", leader: 'Capt. Frank Maney', x: 9, y: 7, order: { kind: 'hold', radius: 1 } },
    { id: 'c_head', side: 'confederate', type: 'infantry', name: '30th Tennessee (Head)', leader: 'Col. John Head', x: 5, y: 5, hp: 80, under: 'a single regiment', order: { kind: 'hold', radius: 0 } },
    { id: 'c_porter', side: 'confederate', type: 'artillery', name: "Porter's Battery", leader: 'Capt. Thomas Porter', x: 7, y: 6, order: { kind: 'hold', radius: 1 } },
    { id: 'c_bailey', side: 'confederate', type: 'infantry', name: 'Fort Garrison (Bailey)', leader: 'Col. James Bailey', x: 7, y: 3, hp: 80, under: 'only the garrison of the fort', order: { kind: 'defend', x: 7, y: 4, radius: 2 } },
    { id: 'u_birge', side: 'union', type: 'sharpshooter', name: 'Birge\'s Western Sharpshooters', leader: 'Col. John Birge', x: 3, y: 7, hp: 60, order: { kind: 'attack' } },
    { id: 'c_engineers', side: 'confederate', type: 'engineer', name: 'Engineer Detachment', leader: 'Maj. Jeremy Gilmer', x: 6, y: 3, hp: 50, order: { kind: 'defend', x: 6, y: 4, radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 9, side: 'union',
      units: [
        { id: 'u_morgan', side: 'union', type: 'infantry', name: 'Fresh Regiments (Morgan)', leader: 'Col. James Morgan', x: 0, y: 9 },
      ],
    },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Brig. Gen., District of Cairo', side: 'union', at: { x: 3, y: 9 } },
    { id: 'mcclernand', name: 'John McClernand', title: 'Brig. Gen., First Division', side: 'union', units: ['u_wallace', 'u_oglesby', 'u_ross', 'u_schwartz', 'u_taylor'] },
    { id: 'lewwallace', name: 'Lew Wallace', title: 'Brig. Gen., Third Division', side: 'union', units: ['u_thayer', 'u_cruft', 'u_willard'] },
    { id: 'cfsmith', name: 'Charles F. Smith', title: 'Brig. Gen., Second Division', side: 'union', units: ['u_lauman', 'u_cook', 'u_stone'] },
    { id: 'floyd', name: 'John B. Floyd', title: 'Brig. Gen., Fort Donelson', side: 'confederate', at: { x: 14, y: 2 } },
    { id: 'pillow', name: 'Gideon Pillow', title: 'Brig. Gen., left wing', side: 'confederate', units: ['c_baldwin', 'c_mccausland', 'c_wharton', 'c_simonton', 'c_drake'] },
    { id: 'buckner', name: 'Simon B. Buckner', title: 'Brig. Gen., right wing', side: 'confederate', units: ['c_brown', 'c_hanson', 'c_graves', 'c_head'] },
    { id: 'forrest', name: 'Nathan Bedford Forrest', title: 'Lt. Col., cavalry', side: 'confederate', units: ['c_forrest'] },
    { id: 'bjohnson', name: 'Bushrod R. Johnson', title: 'Commanding Johnson\'s Division', side: 'confederate', units: ['c_baldwin', 'c_wharton', 'c_mccausland', 'c_simonton', 'c_drake', 'c_heiman', 'c_maney'] },
    { id: 'narrator', name: 'February 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You command the Union army. Brig. Gen. Ulysses S. Grant has gone to visit the navy, and will be back on turn 9.',
      "Almost the whole Confederate army is about to come out of the trenches against Brig. Gen. John McClernand's division, on the right half of the map.",
      'Keep the Confederates away from the Forge Road, their way to Nashville, in the bottom right. Bring Brig. Gen. Lew Wallace\'s division over from the center to help.',
      'To do this, they have taken most of the men out of Buckner\'s trenches, on the left of the map. Brig. Gen. Charles F. Smith\'s division stands in front of those, and can go through them to Fort Donelson.',
      'VICTORY: If you capture Fort Donelson with infantry (it takes two or more turns), if you still hold the Forge Road after 14 turns, or if you reduce the Confederate army below 20% of its strength, then you have won.',
      'DEFEAT: If the Confederates capture the Forge Road, or if your army falls below 20% of its strength after turn 9, then you will lose.',
    ],
    confederate: [
      "You are Brig. Gen. John B. Floyd, and you command the army in Fort Donelson, if the other three generals let you.",
      "Break out to the bottom right of the map and capture the Forge Road, the way to Nashville. Brig. Gen. John McClernand's Union division is in the way. Its men have been in the snow for two nights without a fire.",
      'Lt. Col. Nathan Bedford Forrest\'s cavalry can ride around the end of McClernand\'s line. Brig. Gen. Simon Buckner\'s men join the attack on turn 4.',
      'You have left hardly anybody in Buckner\'s trenches, on the left of the map, and a whole Union division is in front of them. Be quick!',
      'VICTORY: If you capture the Forge Road with infantry (it takes two or more turns), or reduce the Union army below 20% of its strength after turn 9, then you have won.',
      'DEFEAT: If you lose Fort Donelson, if you fail to win within 14 turns, or if your army falls below 20% of its strength, then you will have to surrender and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Three inches of snow fell in the night, and the Union army around Fort Donelson could light no fires so close to the enemy. Some of its men threw away their overcoats on the march here, when the sun was shining.' },
        { speaker: 'pillow', text: 'We go out of our trenches at dawn, gentlemen. My division shall roll up General McClernand\'s Yankees like a carpet.', to: 'buckner' },
        { speaker: 'buckner', text: 'And when we have captured the Forge Road, we march to Nashville. That is the plan, General Pillow. You do remember the plan?', to: 'pillow', places: ['to Nashville'] },
        { speaker: 'floyd', text: 'I may be in command here, General Pillow and General Buckner, but I leave it all to the two of you.' },
      ],
    },
    {
      id: 'no_orders',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'mcclernand', text: 'The whole rebel army is on top of my division, General Wallace. Send me help at once!', to: 'lewwallace' },
        { speaker: 'lewwallace', text: 'General Grant ordered me to stay here in the center and not to attack, General McClernand. Only he can change that. And General Grant is on a boat.', to: 'mcclernand' },
      ],
    },
    {
      id: 'wallace_goes',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'narrator', text: 'An officer rides up to Wallace in tears. "Our right flank is turned! The whole army is in danger!"' },
        { speaker: 'lewwallace', text: 'Then General Grant\'s orders can wait. Colonel Cruft, take your brigade to help General McClernand hold the Forge Road. I will bring the others.' },
      ],
    },
    {
      id: 'forrest_urges',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5 && !!unit(s, 'c_forrest'),
      lines: [
        { speaker: 'forrest', text: 'General Pillow, the Yankees are wavering. Let us go in with everything we have, right now, and capture the Forge Road!', to: 'pillow' },
        { speaker: 'pillow', text: 'Where are General Buckner\'s men? Why does he not attack?' },
        { speaker: 'buckner', text: 'I am attacking, General Pillow. My men were up all night, and they have not eaten since yesterday.', to: 'pillow' },
      ],
    },
    {
      id: 'grant_back',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9,
      lines: [
        // Foote really was wounded when his ironclads went in close the day before. The rest is not on record.
        { speaker: 'lewwallace', text: 'How did you find the Commodore, General?', to: 'grant' },
        { speaker: 'grant', text: 'Wounded, and sore. He says a man puts two and a half inches of iron between himself and the world for one reason only.', to: 'lewwallace' },
        { speaker: 'lewwallace', text: 'To take forts?', to: 'grant' },
        { speaker: 'grant', text: "To steam past a schoolhouse and holler 'School butter!'", to: 'lewwallace' },
        { speaker: 'mcclernand', text: 'This army wants a head.', to: 'lewwallace' },
        { speaker: 'grant', text: 'It seems so. Gentlemen, the position on the right must be retaken.', to: 'mcclernand' },
        { speaker: 'grant', text: 'The Confederate prisoners have knapsacks full of food. Their army is not trying to beat us. It is trying to get away to Nashville. Whoever attacks first now will win.' },
      ],
    },
    {
      id: 'smith_goes',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10 && !!unit(s, 'u_lauman'),
      lines: [
        { speaker: 'grant', text: 'All has failed on our right. You must take Fort Donelson.', to: 'cfsmith' },
        { speaker: 'cfsmith', text: 'I will do it.', to: 'grant' },
        { speaker: 'cfsmith', text: 'Damn you, gentlemen, you volunteered to be killed for the love of your country. Now you can be! Follow me!' },
      ],
    },
    {
      id: 'pillow_back',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'pillow', text: 'It has been a glorious morning! Now I want everybody to go back into our trenches, and fetch their things for the march.' },
        { speaker: 'buckner', text: 'Back into the trenches, General Pillow? We came out to capture the Forge Road and march to Nashville!', to: 'pillow', places: ['Forge Road'] },
        { speaker: 'floyd', text: 'In the name of God, General Pillow, what have we been fighting all day for?', to: 'pillow' },
      ],
    },
    {
      id: 'council',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13,
      lines: [
        { speaker: 'floyd', text: 'If we lose, I cannot be the one to surrender. I was the United States Secretary of War, and they say that I sent its guns to the South. They would hang me. General Pillow, I turn the command over to you.', to: 'pillow' },
        { speaker: 'pillow', text: 'Nor will I ever surrender. I pass the command to General Buckner.', to: 'buckner' },
        { speaker: 'buckner', text: 'Then bring me pen and paper, to ask General Grant for his terms. And a bugler, to announce it.' },
        { speaker: 'forrest', text: 'I did not come here to surrender my command.' },
      ],
    },
    {
      id: 'fort_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture' && ctx.unit?.side === 'union',
      lines: [
        { speaker: 'cfsmith', text: 'No terms to the damned rebels!', to: 'grant' },
        { speaker: 'grant', text: 'No terms except unconditional and immediate surrender can be accepted. I propose to move immediately upon your works.', to: 'buckner' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'mcclernand', text: 'My men have run out of cartridges, General Wallace, and nobody can tell them where to find more.' },
        { speaker: 'lewwallace', text: 'Our ammunition is behind my division, General McClernand. Let your men come through my line and fill their boxes.', to: 'mcclernand' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'buckner', text: 'If General Smith\'s Yankees attack my trenches once more, General Floyd, I can hold them for half an hour. Not longer.', to: 'floyd' },
        { speaker: 'floyd', text: 'Is there a steamboat at Dover, General Buckner? I ask for no particular reason.' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Fort Henry fell so fast that the boats could go back for more men: a reserve brigade from Cairo, Illinois, is already here, and goes to help General McClernand.',
      unit: { id: 'u_paine', side: 'union', type: 'infantry', name: 'Reserve Brigade (Paine)', leader: 'Brig. Gen. Eleazer Paine', x: 2, y: 10, order: { kind: 'defend', x: 11, y: 11, radius: 2 } },
    },
    confederate: {
      text: "The stand at Fort Henry gave General Albert Sidney Johnston, who commands the Confederate West, time to send more men: Clark's Mississippians come down the river to Dover before the Union army closes its ring.",
      unit: { id: 'c_clark', side: 'confederate', type: 'infantry', name: "Clark's Mississippians", leader: 'Brig. Gen. Charles Clark', x: 14, y: 5 },
    },
  },

  outro: {
    union: [
      { speaker: 'buckner', text: 'If I had been in command, General, you would not have got up to the fort so easily.', to: 'grant' },
      { speaker: 'grant', text: 'If you had been in command, I would not have tried it that way.', to: 'buckner' },
      { speaker: 'narrator', text: 'In the real battle, more than twelve thousand men surrendered. Northern newspapers had wondered what the U. S. in Grant\'s name stood for. Now they knew: Unconditional Surrender.' },
    ],
    confederate: [
      { speaker: 'forrest', text: 'I have ridden down the Forge Road, General Buckner. There is not a blue coat between here and Nashville.' },
      { speaker: 'buckner', text: 'Then let nobody stop to admire it. The army marches to Nashville!', places: ['to Nashville'] },
      { speaker: 'pillow', text: 'I told you that my plan was excellent, General Buckner.', to: 'buckner' },
    ],
  },
};
