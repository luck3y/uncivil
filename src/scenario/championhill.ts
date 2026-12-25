// Battle of Champion Hill (Baker's Creek), May 16, 1863
//
// One tile is very roughly 350 yards. North is up. Baker's Creek runs down the left
// side, and the road to Vicksburg crosses it there. The Jackson Road comes in from the
// upper right, past the Champion house and over the hill to the crossroads. The Middle
// Road comes in from the right, and the Raymond Road along the bottom.
//
// Pemberton's army faces east and south when Grant comes from the north. Grant has to
// get over the hill and down to the bridge, to cut Pemberton off from Vicksburg.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=creek  F=ford  B=bridge
//              o=house  *=the road at Baker's Creek bridge

import type { GameState, Scenario, Side } from '../engine/types';
import { CHAMPION_HILL_HISTORY } from './championhillHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const CHAMPION_HILL: Scenario = {
  id: 'champion-hill-1863',
  title: 'Champion Hill',
  date: 'May 16, 1863',
  blurb:
    'The Union Maj. Gen. Ulysses S. Grant has crossed the Mississippi, cut himself loose from his supplies and marched inland behind the Confederate fortress of Vicksburg. Lt. Gen. John Pemberton has come out ' +
    'of Vicksburg to look for him, and is looking the wrong way. Between them stands a bald hill on the farm of a family called Champion.',
  history: CHAMPION_HILL_HISTORY,
  terrainNames: { river: "Baker's Creek", hill: 'Champion Hill', road: 'Road' },
  width: 22,
  height: 15,
  map: [
    '.f..f...f..~~.f..f..f.',
    'f..f..f.~~~~..=..f..f.',
    '..f..~~~~.f..o=f...f..',
    '.f..~~.f.ff.f.=..f..f.',
    'f...~..fhhff===.f..f..',
    '..f.~.f.hhh==f..f...f.',
    '===*B===f.h=f..f...f..',
    '.f..~.f=f.f=..f..f..f.',
    'f..f~..===============',
    '..f.~f.f.=.f..f..f..f.',
    '.f..~..f.=f..~f.f..f..',
    'f..f~.f..=..f~..f..f.f',
    '====F========B========',
    '.f..~.f.hh.o.~.f..f..f',
    'f..f~f..f..f.~...f..f.',
  ],
  labels: [
    { text: "Baker's Creek", aka: ['the creek'], x: 4, y: 3, area: [[4, 0, 11, 14, '~FB']] },
    { text: 'Champion house', aka: ["Mrs. Champion's house"], x: 12.6, y: 2, area: [[13, 2, 13, 2]] },
    { text: 'Jackson Road', x: 15, y: 3, area: [[13, 0, 14, 4, '='], [11, 4, 12, 5, '='], [11, 6, 11, 7]] },
    { text: 'Champion Hill', aka: ['the hill', 'that hill'], x: 9, y: 4, area: [[8, 4, 10, 6, 'h']] },
    { text: 'to Vicksburg', aka: ['Vicksburg'], x: 1, y: 6, area: [[0, 6, 0, 6]] },
    { text: "Baker's Creek bridge", aka: ['the bridge'], x: 3.6, y: 7, area: [[3, 6, 4, 6]] },
    { text: 'Crossroads', aka: ['the crossroads'], x: 9, y: 8, area: [[9, 8, 11, 8]] },
    { text: 'Middle Road', x: 18, y: 8, area: [[7, 8, 21, 8]] },
    { text: 'Ford', aka: ['the lower ford'], x: 4, y: 12 },
    { text: 'Raymond Road', x: 17, y: 12, area: [[0, 12, 21, 12]] },
    { text: 'Coker house', x: 11, y: 13 },
  ],
  firstSide: 'union',
  turnLimit: 15,
  turnLimitWinner: 'confederate',
  nights: [15],
  assault: 8,
  routThreshold: { union: 0.2, confederate: 0.05 },
  noRoutWhileWaiting: ['union'],
  objectives: [{ id: 'bridge', name: "Baker's Creek bridge", x: 3, y: 6, owner: 'confederate', capturedBy: 'union' }],

  units: [
    // ---- Union: Hovey and Logan, on the Jackson Road ----
    { id: 'u_mcginnis', side: 'union', type: 'infantry', name: "Hovey's 1st Brigade (McGinnis)", leader: 'Brig. Gen. George McGinnis', x: 14, y: 3, hp: 83 },
    { id: 'u_slack', side: 'union', type: 'infantry', name: "Hovey's 2nd Brigade (Slack)", leader: 'Col. James Slack', x: 15, y: 4, hp: 83 },
    { id: 'u_hoveyguns', side: 'union', type: 'artillery', name: "Hovey's Guns", leader: 'Capt. George Schofield', x: 14, y: 1, hp: 83 },
    { id: 'u_jesmith', side: 'union', type: 'infantry', name: "Logan's 1st Brigade (J. E. Smith)", leader: 'Brig. Gen. John E. Smith', x: 13, y: 1, hp: 83, order: { kind: 'defend', x: 12, y: 2, radius: 2, untilTurn: 2 } },
    { id: 'u_leggett', side: 'union', type: 'infantry', name: "Logan's 2nd Brigade (Leggett)", leader: 'Brig. Gen. Mortimer Leggett', x: 14, y: 0, hp: 83, order: { kind: 'defend', x: 8, y: 3, radius: 2, untilTurn: 6 } },
    { id: 'u_jdstevenson', side: 'union', type: 'infantry', name: "Logan's 3rd Brigade (Stevenson)", leader: 'Brig. Gen. John D. Stevenson', x: 13, y: 0, hp: 83, order: { kind: 'defend', x: 7, y: 4, radius: 2, untilTurn: 7 } },
    { id: 'u_degolyer', side: 'union', type: 'artillery', name: "Logan's Guns (De Golyer)", leader: 'Capt. Samuel De Golyer', x: 15, y: 1, hp: 83 },
    // ---- Union: McClernand, on the Middle and Raymond Roads ----
    { id: 'u_garrard', side: 'union', type: 'infantry', name: "Osterhaus's 1st Brigade (Garrard)", leader: 'Brig. Gen. Theophilus Garrard', x: 18, y: 8, hp: 83, order: { kind: 'defend', x: 15, y: 8, radius: 1, untilTurn: 9 } },
    { id: 'u_lindsey', side: 'union', type: 'infantry', name: "Osterhaus's 2nd Brigade (Lindsey)", leader: 'Col. Daniel Lindsey', x: 19, y: 8, hp: 83, order: { kind: 'defend', x: 15, y: 7, radius: 1, untilTurn: 9 } },
    { id: 'u_osterguns', side: 'union', type: 'artillery', name: "Osterhaus's Guns", leader: 'Capt. Charles Cooley', x: 20, y: 8, hp: 83, order: { kind: 'defend', x: 17, y: 8, radius: 1, untilTurn: 10 } },
    { id: 'u_benton', side: 'union', type: 'infantry', name: "Carr's 1st Brigade (Benton)", leader: 'Brig. Gen. William Benton', x: 21, y: 8, hp: 83, order: { kind: 'defend', x: 18, y: 8, radius: 1, untilTurn: 10 } },
    { id: 'u_lawler', side: 'union', type: 'infantry', name: "Carr's 2nd Brigade (Lawler)", leader: 'Brig. Gen. Michael Lawler', x: 21, y: 7, hp: 83, order: { kind: 'defend', x: 18, y: 7, radius: 1, untilTurn: 10 } },
    { id: 'u_burbridge', side: 'union', type: 'infantry', name: "A. J. Smith's 1st Brigade (Burbridge)", leader: 'Brig. Gen. Stephen Burbridge', x: 19, y: 12, hp: 83, order: { kind: 'defend', x: 16, y: 12, radius: 1, untilTurn: 9 } },
    { id: 'u_landram', side: 'union', type: 'infantry', name: "A. J. Smith's 2nd Brigade (Landram)", leader: 'Col. William Landram', x: 20, y: 12, hp: 83, order: { kind: 'defend', x: 17, y: 12, radius: 1, untilTurn: 9 } },
    { id: 'u_ajguns', side: 'union', type: 'artillery', name: "A. J. Smith's Guns", leader: 'Capt. Ambrose Blount', x: 20, y: 11, hp: 83, order: { kind: 'defend', x: 17, y: 12, radius: 1, untilTurn: 10 } },

    // ---- Confederate: Stevenson, on the hill and the left ----
    { id: 'c_sdlee', side: 'confederate', type: 'infantry', name: "S. D. Lee's Alabamians", leader: 'Brig. Gen. Stephen D. Lee', x: 9, y: 4, hp: 86, order: { kind: 'defend', x: 9, y: 4, radius: 0 } },
    { id: 'c_cumming', side: 'confederate', type: 'infantry', name: "Cumming's Georgians", leader: 'Brig. Gen. Alfred Cumming', x: 10, y: 5, hp: 86, order: { kind: 'defend', x: 10, y: 5, radius: 1 } },
    { id: 'c_barton', side: 'confederate', type: 'infantry', name: "Barton's Georgians", leader: 'Brig. Gen. Seth Barton', x: 8, y: 8, hp: 86, order: { kind: 'defend', x: 8, y: 5, radius: 1 } },
    { id: 'c_awreynolds', side: 'confederate', type: 'infantry', name: "Reynolds's Tennesseans", leader: 'Col. Alexander Reynolds', x: 5, y: 7, hp: 69, order: { kind: 'defend', x: 4, y: 6, radius: 0 } },
    { id: 'c_corput', side: 'confederate', type: 'artillery', name: "Stevenson's Guns (Corput)", leader: 'Capt. Max Van Den Corput', x: 8, y: 6, hp: 86, order: { kind: 'defend', x: 8, y: 5, radius: 1 } },
    { id: 'c_waddell', side: 'confederate', type: 'artillery', name: "Waddell's Alabama Battery", leader: 'Capt. James Waddell', x: 10, y: 7, hp: 86, order: { kind: 'defend', x: 9, y: 6, radius: 1 } },
    // ---- Confederate: Bowen, in the center ----
    { id: 'c_cockrell', side: 'confederate', type: 'infantry', name: 'Missouri Brigade (Cockrell)', leader: 'Col. Francis Cockrell', x: 10, y: 9, hp: 86, order: { kind: 'defend', x: 10, y: 7, radius: 2 } },
    { id: 'c_green', side: 'confederate', type: 'infantry', name: "Green's Arkansans", leader: 'Brig. Gen. Martin Green', x: 11, y: 9, hp: 86, order: { kind: 'defend', x: 11, y: 7, radius: 2 } },
    { id: 'c_bowenguns', side: 'confederate', type: 'artillery', name: "Bowen's Guns (Landis)", leader: 'Capt. John Landis', x: 10, y: 10, hp: 86, order: { kind: 'defend', x: 10, y: 8, radius: 1 } },
    // ---- Confederate: Loring, on the right ----
    { id: 'c_featherston', side: 'confederate', type: 'infantry', name: "Featherston's Mississippians", leader: 'Brig. Gen. Winfield Featherston', x: 11, y: 11, hp: 86, order: { kind: 'defend', x: 11, y: 10, radius: 1, untilTurn: 10 } },
    { id: 'c_buford', side: 'confederate', type: 'infantry', name: "Buford's Brigade", leader: 'Brig. Gen. Abraham Buford', x: 12, y: 11, hp: 86, order: { kind: 'defend', x: 11, y: 11, radius: 1, untilTurn: 10 } },
    { id: 'c_tilghman', side: 'confederate', type: 'infantry', name: "Tilghman's Mississippians", leader: 'Brig. Gen. Lloyd Tilghman', x: 12, y: 13, hp: 86, order: { kind: 'defend', x: 12, y: 12, radius: 1 } },
    { id: 'c_cowan', side: 'confederate', type: 'artillery', name: "Loring's Guns (Cowan)", leader: 'Capt. James Cowan', x: 10, y: 13, hp: 86, order: { kind: 'hold', radius: 0 } },
    { id: 'c_wadams', side: 'confederate', type: 'cavalry', name: "Wirt Adams's Cavalry", leader: 'Col. Wirt Adams', x: 14, y: 12, hp: 52, order: { kind: 'defend', x: 12, y: 10, radius: 3 } },
    { id: 'c_engineers', side: 'confederate', type: 'engineer', name: 'Lockett\'s Bridge Builders', leader: 'Maj. Samuel Lockett', x: 6, y: 13, hp: 55, order: { kind: 'hold', radius: 0 } },
  ],

  reinforcements: [
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_sanborn', side: 'union', type: 'infantry', name: "Crocker's 1st Brigade (Sanborn)", leader: 'Col. John Sanborn', x: 14, y: 0, hp: 83 },
        { id: 'u_holmes', side: 'union', type: 'infantry', name: "Crocker's 2nd Brigade (Holmes)", leader: 'Col. Samuel Holmes', x: 14, y: 1, hp: 66 },
        { id: 'u_boomer', side: 'union', type: 'infantry', name: "Crocker's 3rd Brigade (Boomer)", leader: 'Col. George Boomer', x: 15, y: 1, hp: 83 },
        { id: 'u_dillon', side: 'union', type: 'artillery', name: "Crocker's Guns (Dillon)", leader: 'Capt. Henry Dillon', x: 13, y: 1, hp: 83 },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [
        { id: 'u_gasmith', side: 'union', type: 'infantry', name: "Blair's 1st Brigade (Giles Smith)", leader: 'Col. Giles A. Smith', x: 21, y: 12, hp: 83, order: { kind: 'defend', x: 17, y: 11, radius: 1, untilTurn: 10 } },
        { id: 'u_tksmith', side: 'union', type: 'infantry', name: "Blair's 2nd Brigade (Kilby Smith)", leader: 'Col. Thomas Kilby Smith', x: 21, y: 13, hp: 83, order: { kind: 'defend', x: 17, y: 13, radius: 1, untilTurn: 10 } },
      ],
    },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Maj. Gen., Army of the Tennessee', side: 'union', at: { x: 13, y: 2 } },
    { id: 'mcpherson', name: 'James B. McPherson', title: 'Maj. Gen., Seventeenth Corps', side: 'union', units: ['u_boomer', 'u_holmes', 'u_sanborn', 'u_dillon'] },
    { id: 'hovey', name: 'Alvin Hovey', title: 'Brig. Gen., infantry division', side: 'union', units: ['u_mcginnis', 'u_slack', 'u_hoveyguns'] },
    { id: 'logan', name: 'John A. Logan', title: 'Maj. Gen., infantry division', side: 'union', units: ['u_jdstevenson', 'u_leggett', 'u_jesmith', 'u_degolyer'] },
    { id: 'mcclernand', name: 'John McClernand', title: 'Maj. Gen., Thirteenth Corps', side: 'union', units: ['u_garrard', 'u_lindsey', 'u_benton', 'u_lawler', 'u_osterguns'] },
    { id: 'pemberton', name: 'John C. Pemberton', title: 'Lt. Gen., Army of Vicksburg', side: 'confederate', at: { x: 9, y: 8 } },
    { id: 'stevenson', name: 'Carter Stevenson', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_sdlee', 'c_cumming', 'c_barton', 'c_awreynolds', 'c_corput', 'c_waddell'] },
    { id: 'bowen', name: 'John Bowen', title: 'Brig. Gen., infantry division', side: 'confederate', units: ['c_cockrell', 'c_green', 'c_bowenguns'] },
    { id: 'loring', name: 'William Loring', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_featherston', 'c_buford', 'c_cowan'] },
    { id: 'tilghman', name: 'Lloyd Tilghman', title: 'Brig. Gen., brigade', side: 'confederate', units: ['c_tilghman'] },
    { id: 'blair', name: 'Frank P. Blair Jr.', title: 'Commanding 2nd Division', side: 'union', units: ['u_gasmith', 'u_tksmith'] },
    { id: 'narrator', name: 'May 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Maj. Gen. Ulysses S. Grant. Your army comes on three roads, from the top and the right of the map. Lt. Gen. John Pemberton\'s Confederates are between you and Vicksburg.',
      'Brig. Gen. Alvin Hovey\'s and Maj. Gen. John Logan\'s divisions come down the Jackson Road, at the top, against Champion Hill. Crocker\'s division follows them on turn 5.',
      'Maj. Gen. John McClernand has four divisions on the other two roads, the Middle Road and the Raymond Road, on the right. In the real battle he was told to be careful, and hardly fought.',
      "The bridge over Baker's Creek, at the left edge of the map, is General Pemberton's way back to Vicksburg. Capture it, and his army is cut off.",
      "VICTORY: If you capture Baker's Creek bridge with infantry (it takes two or more turns), or if you reduce the Confederate army below 5% of its strength, then you have won.",
      'DEFEAT: If you fail to win within 15 turns, or if your army falls below 20% of its strength after turn 6, then you will lose.',
    ],
    confederate: [
      "You are Lt. Gen. John Pemberton. Your Confederate army is marching in the wrong direction, and Maj. Gen. Ulysses S. Grant's Union army is coming at it from the top and the right of the map.",
      'Champion Hill protects the crossroads below it, and whoever has the crossroads can reach Baker\'s Creek bridge, at the left edge of the map. That bridge is your way home to Vicksburg.',
      "Brig. Gen. John Bowen's two brigades, in the middle, are the best that you have. Use them to strike back if the hill is lost.",
      'Maj. Gen. William Loring stands at the bottom of the map with a third of your men. You decide when he has to come and help.',
      "VICTORY: If you still hold Baker's Creek bridge after 15 turns, or if you reduce the Union army below 20% of its strength after turn 6, then you have won.",
      "DEFEAT: If you lose Baker's Creek bridge, or if your army falls below 5% of its strength, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is morning, twenty miles east of Vicksburg. Two men who work on the railroad came to General Grant before dawn. They have ridden through the whole Confederate army, and they have counted it.' },
        { speaker: 'grant', text: 'General Pemberton has twenty-five thousand men, General Hovey, and is coming this way. Then we will meet him sooner than I thought.', to: 'hovey' },
        { speaker: 'pemberton', text: 'General Johnston orders me to turn the army around and join him in the north, General Stevenson. We march back the way we came.', to: 'stevenson' },
        { speaker: 'stevenson', text: 'Then our wagons are in front, General Pemberton, and there are Yankees on the Jackson Road, by Champion Hill.', places: ['Jackson Road'] },
      ],
    },
    {
      id: 'mcclernand_waits',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'mcclernand', text: 'I have met the enemy on the Middle Road, General Grant. Shall I only hold him there, or attack?', to: 'grant' },
        { speaker: 'grant', text: 'Attack, General McClernand, if there is a chance to do it well! Somebody tell him that again. And then again.', to: '' },
      ],
    },
    {
      id: 'up_the_hill',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'hovey', text: 'Bayonets, men! We can capture the cannon on Champion Hill if we run fast enough.' },
        { speaker: 'logan', text: 'My division has come around the end of the Confederate line, General Grant. There is hardly anybody between me and Baker\'s Creek!', to: 'grant' },
        { speaker: 'grant', text: 'Then go on until you find somebody, General Logan.' },
      ],
    },
    {
      id: 'where_is_loring',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'pemberton', text: "General Stevenson's men are in trouble on Champion Hill. General Loring must come and help him at once, and General Bowen too." },
        { speaker: 'loring', text: 'I have a whole Yankee corps in front of me here in the south, General Pemberton. I cannot leave.', to: 'pemberton' },
        { speaker: 'bowen', text: 'My division is ready, General Pemberton. Show us where to attack.', to: 'pemberton' },
      ],
    },
    {
      id: 'bowen_attacks',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8 && !!(unit(s, 'c_cockrell') || unit(s, 'c_green')),
      lines: [
        { speaker: 'narrator', text: "Ladies at a house by the road sing for General Bowen's Missourians as they go to attack. Colonel Cockrell rides in front, with the reins and a large magnolia flower in one hand, and his sword in the other." },
        { speaker: 'bowen', text: 'Go past the crossroads, up Champion Hill and down the other side! Do not stop to look at captured cannon.' },
      ],
    },
    {
      id: 'hill_of_death',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9,
      lines: [
        { speaker: 'hovey', text: 'I have lost a man in three, General Grant. My division cannot take that hill of death alone.', to: 'grant' },
        { speaker: 'grant', text: "General Hovey's men are good men, and they need help. General McPherson, send Colonel Boomer's brigade to Champion Hill, at the run.", to: 'mcpherson' },
        { speaker: 'mcpherson', text: 'Every cannon I have is in line below the hill, General Grant. Let the Confederates come down to us.' },
      ],
    },
    {
      id: 'late_loring',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'loring', text: 'Very well, General Pemberton, my division is coming to Champion Hill. Which road is the shortest?', to: 'pemberton' },
        { speaker: 'pemberton', text: 'It is late, General Loring. Now we must save the army. General Tilghman, keep the Raymond Road open, so that everybody can get back over the ford in Baker\'s Creek.', to: 'tilghman', places: ['Ford'] },
        { speaker: 'tilghman', text: 'The road will be open as long as I am alive, General Pemberton.' },
      ],
    },
    {
      id: 'mcclernand_moves',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'mcclernand', text: 'The enemy in front of me is weakening. I shall now advance, and I trust that the newspapers will notice it.' },
        { speaker: 'grant', text: 'Go to Baker\'s Creek bridge, General McClernand, and capture it before the enemy can burn it.', to: 'mcclernand' },
      ],
    },
    {
      id: 'tilghman_falls',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13 && !!unit(s, 'c_tilghman'),
      lines: [
        { speaker: 'tilghman', text: 'You are aiming this cannon too high, boys. I will show you how to do it.', to: '' },
        { speaker: 'narrator', text: 'In the real battle a shell killed General Lloyd Tilghman beside that cannon a moment later. His son was there. The Raymond Road stayed open until dark.' },
      ],
    },
    {
      id: 'bridge_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'mcpherson', text: 'We have captured Baker\'s Creek bridge, General Grant. The Confederates on this side of the creek cannot get back to Vicksburg.', to: 'grant' },
        { speaker: 'pemberton', text: 'Thirty years ago today I began my career as a soldier. Today it has ended, in disaster.', to: '' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.55,
      lines: [
        { speaker: 'logan', text: 'We have lost nearly half of the army. We must have had harder days than this, but I cannot remember when.' },
        { speaker: 'grant', text: 'General Sherman is on his way from Jackson with more men, General Logan. Keep at it.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'stevenson', text: 'Half of my men are gone, General Pemberton, and there is hardly a horse left to pull the cannon.' },
        { speaker: 'pemberton', text: 'Then pull the cannon by hand, General Stevenson!' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because you won at Chancellorsville, nobody in the East asks for more men: General Thomas Ransom's brigade has caught up with General Grant already, near the Raymond Road.",
      unit: { id: 'u_ransom', side: 'union', type: 'infantry', name: "McArthur's 2nd Brigade (Ransom)", leader: 'Brig. Gen. Thomas Ransom', x: 20, y: 10, hp: 80, order: { kind: 'defend', x: 17, y: 10, radius: 1, untilTurn: 9 } },
    },
    confederate: {
      text: "Because you won at Chancellorsville, Richmond can look west: General Pemberton dares to take Colonel Thomas Waul's Texans out of the forts of Vicksburg.",
      unit: { id: 'c_waul', side: 'confederate', type: 'infantry', name: "Waul's Texas Legion", leader: 'Col. Thomas Waul', x: 6, y: 5, hp: 86, order: { kind: 'defend', x: 8, y: 4, radius: 1 } },
    },
  },

  outro: {
    union: [
      { speaker: 'grant', text: 'General Pemberton is beaten, General Hovey. Next stop, Vicksburg.' },
      { speaker: 'hovey', text: 'My division paid for Champion Hill with a man in three, General Grant. I have never paid so much for anything.', to: 'grant' },
      { speaker: 'narrator', text: 'The real battle was won by the Union too, and Vicksburg surrendered seven weeks later, on the Fourth of July. The town did not celebrate that day again for a very long time.' },
    ],
    confederate: [
      { speaker: 'pemberton', text: 'The road to Vicksburg is open, and the army is together.' },
      { speaker: 'bowen', text: 'And General Grant has no supplies, and a long way back to the river. Let us go after him, General Pemberton!' },
      { speaker: 'loring', text: 'I said all along that we should wait for the right moment, General Pemberton.', to: 'pemberton' },
      { speaker: 'narrator', text: 'In the real battle General Loring came too late, Champion Hill was lost for good, and General Pemberton fell back into Vicksburg, where his army surrendered seven weeks later.' },
    ],
  },
};
