// Battle of Resaca, the second day, May 15, 1864
//
// One tile is very roughly 250 yards, and north is up. A unit is a brigade. Both armies attack. Hooker goes for the angle in Hood's line,
// where a battery sits eighty yards in front of everybody else. At four o'clock Hood goes for the end of the Union line, by the railroad.
//
// Not here: the first day, when the same end of the line was nearly lost, and one battery saved it; McPherson's army, west of Resaca; Palmer's
// corps, which was told to sit still; Sweeny's division, crossing the river at Lay's Ferry, miles away, which settled the matter.
//
// Real: that Sherman told McPherson "Well, Mac, you have missed the opportunity of a lifetime"; that Bishop Polk baptized Hood that week, by
// candlelight; that Harrison's regiment led the charge into the battery, and that the guns stood between the lines until dark, when the parapet was dug
// open and they were dragged out with ropes; that Johnston tried to call off Hood's attack too late; that Hovey would take only unmarried men, so that
// people called his men "Hovey's babies", and that they would not go forward; and that Ambrose Bierce was there drawing maps, and later wrote
// "Killed at Resaca". What they say here is made up, except for Sherman to McPherson.
//
// Main sources: Wikipedia's "Battle of Resaca", and its articles on Benjamin Harrison, Ambrose Bierce and Alvin P. Hovey.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=river  B=bridge  s=trenches  t=Resaca  *=the two objectives: the battery, and the end of the Union line

import type { GameState, Scenario, Side } from '../engine/types';
import { RESACA_HISTORY } from './resacaHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
/** Waits here until turn `untilTurn`, as it did in the real battle, when the computer plays. */
const until = (x: number, y: number, untilTurn: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius, untilTurn });

export const RESACA: Scenario = {
  id: 'resaca-1864',
  title: 'Resaca',
  date: 'May 15, 1864',
  blurb:
    'The Union Maj. Gen. William T. Sherman wants Atlanta, and the Confederate Gen. Joseph E. Johnston is dug in at Resaca, Georgia, across the railroad that leads to it. Both generals have decided to attack. ' +
    "Maj. Gen. Joseph Hooker goes for four cannon that stand in front of the Confederate line. Lt. Gen. John Bell Hood goes for the end of the Union line. Whoever gets there first wins.",
  history: RESACA_HISTORY,
  terrainNames: { river: 'River', lane: 'Trenches', town: 'Resaca', rail: 'Western & Atlantic Railroad' },
  width: 22,
  height: 15,
  map: [
    'f..f.f..f...f=#..f.f~.',
    '..f...f..f...=#.f...~.',
    '.~..f...f..f.=#...f.~.',
    '.~f..f.f..f..=#.h*..~f',
    '..~.f..f.f.f.=#..f..~~',
    '.~...f...f.f.=#.f...f~',
    '..~.f..f.....=#..f.f.~',
    'f.~..f..f..f.=#.f..f.~',
    '..~f..f..ff.f=#...f..~',
    '.f~.h...f..*.=#.f.f..~',
    '..~..sssss..s=#ss..f.~',
    'f.~.s..f.ffss=#.fss..~',
    '..~.s.f....f.=#..f..f~',
    '==B======t===t#...f.~~',
    '~~~~~~~~~~~~~BB~~~~~~.',
  ],
  labels: [
    { text: "Corput's battery", aka: ['the battery'], x: 9.9, y: 8.4, area: [[11, 9, 11, 9]] },
    { text: 'Hill by the railroad', aka: ['the left', 'the end of the line'], x: 18.2, y: 2.2, area: [[17, 3, 17, 3]] },
    { text: 'Resaca', aka: ['the town'], x: 10.6, y: 13.7, area: [[9, 13, 15, 13, 't']] },
    { text: 'Western & Atlantic Railroad', aka: ['the railroad'], x: 16.9, y: 8.3, area: [[14, 0, 14, 14, '#B']] },
    { text: 'Oostanaula River', aka: ['the river', 'the Oostanaula'], x: 5.2, y: 14.2, area: [[0, 14, 18, 14]] },
    { text: 'Conasauga River', aka: ['the Conasauga'], x: 19.6, y: 7.4, area: [[20, 0, 21, 13, '~']] },
    { text: 'Camp Creek', x: 1.6, y: 10.4, area: [[0, 0, 3, 13, '~B']] },
    { text: 'To Dalton', x: 12.6, y: 0.4, area: [[13, 0, 13, 2]] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  nights: [12],
  routThreshold: { union: 0.25, confederate: 0.3 },
  objectives: [
    { id: 'battery', name: "Corput's battery", x: 11, y: 9, owner: 'confederate', capturedBy: 'union' },
    { id: 'unionleft', name: 'the hill by the railroad', x: 17, y: 3, owner: 'union', capturedBy: 'confederate' },
  ],
  nightfall: 'Night falls, and General Johnston takes his whole army over the river in the dark.',

  units: [
    // ---- Union: Howard's Fourth Corps, on the right ----
    { id: 'u_willich', side: 'union', type: 'infantry', name: "Wood's 1st Brigade (Willich)", leader: 'Brig. Gen. August Willich', x: 5, y: 5, hp: 65 },
    { id: 'u_hazen', side: 'union', type: 'infantry', name: "Hazen's Brigade", leader: 'Brig. Gen. William B. Hazen', x: 6, y: 5, hp: 67 },
    { id: 'u_harker', side: 'union', type: 'infantry', name: "Newton's 3rd Brigade (Harker)", leader: 'Brig. Gen. Charles Harker', x: 7, y: 4, hp: 65 },
    { id: 'u_bridges', side: 'union', type: 'artillery', name: "Howard's Guns", leader: 'Capt. Lyman Bridges', x: 6, y: 4, hp: 67 },

    // ---- Union: Hooker's Twentieth Corps: Butterfield and Geary in front of the battery ----
    { id: 'u_ward', side: 'union', type: 'infantry', name: "Butterfield's 1st Brigade (Ward)", leader: 'Brig. Gen. William T. Ward', x: 11, y: 4, hp: 74 },
    { id: 'u_coburn', side: 'union', type: 'infantry', name: "Butterfield's 2nd Brigade (Coburn)", leader: 'Col. John Coburn', x: 10, y: 3, hp: 70 },
    { id: 'u_jwood', side: 'union', type: 'infantry', name: "Butterfield's 3rd Brigade (Wood)", leader: 'Col. James Wood', x: 9, y: 3, hp: 69 },
    { id: 'u_candy', side: 'union', type: 'infantry', name: "Geary's 1st Brigade (Candy)", leader: 'Col. Charles Candy', x: 12, y: 3, hp: 67, order: until(12, 3, 4) },
    { id: 'u_buschbeck', side: 'union', type: 'infantry', name: "Geary's 2nd Brigade (Buschbeck)", leader: 'Col. Adolphus Buschbeck', x: 12, y: 2, hp: 65, order: until(12, 2, 4) },
    { id: 'u_ireland', side: 'union', type: 'infantry', name: "Geary's 3rd Brigade (Ireland)", leader: 'Col. David Ireland', x: 11, y: 2, hp: 65, order: until(11, 2, 4) },

    // ---- Union: Williams's division, by the railroad, with nothing on its left but a river ----
    { id: 'u_robinson', side: 'union', type: 'infantry', name: "Williams's 3rd Brigade (Robinson)", leader: 'Col. James S. Robinson', x: 17, y: 3, hp: 72, order: hold(17, 3) },
    { id: 'u_ruger', side: 'union', type: 'infantry', name: "Williams's 2nd Brigade (Ruger)", leader: 'Brig. Gen. Thomas Ruger', x: 15, y: 4, hp: 70, order: hold(15, 4) },
    { id: 'u_knipe', side: 'union', type: 'infantry', name: "Williams's 1st Brigade (Knipe)", leader: 'Brig. Gen. Joseph Knipe', x: 16, y: 4, hp: 70, order: hold(16, 4) },
    { id: 'u_simonson', side: 'union', type: 'artillery', name: '5th Indiana Battery (Simonson)', leader: 'Capt. Peter Simonson', x: 17, y: 2, hp: 74, order: hold(17, 2) },

    // ---- Confederate: Hindman's division, on the left of Hood's corps ----
    { id: 'c_deas', side: 'confederate', type: 'infantry', name: "Deas's Alabamians", leader: 'Brig. Gen. Zachariah Deas', x: 5, y: 10, hp: 73, order: hold(5, 10) },
    { id: 'c_manigault', side: 'confederate', type: 'infantry', name: "Manigault's Brigade", leader: 'Brig. Gen. Arthur Manigault', x: 6, y: 10, hp: 75, order: hold(6, 10) },
    { id: 'c_tucker', side: 'confederate', type: 'infantry', name: "Tucker's Mississippians", leader: 'Brig. Gen. William Tucker', x: 7, y: 10, hp: 75, order: hold(7, 10) },
    { id: 'c_walthall', side: 'confederate', type: 'infantry', name: "Walthall's Mississippians", leader: 'Brig. Gen. Edward Walthall', x: 8, y: 10, hp: 77, order: hold(8, 10) },

    // ---- Confederate: Stevenson's division, and the battery in front of it ----
    { id: 'c_corput', side: 'confederate', type: 'artillery', name: "Corput's Cherokee Battery", leader: 'Capt. Max Van Den Corput', x: 12, y: 9, hp: 80, order: hold(12, 9) },
    { id: 'c_brown', side: 'confederate', type: 'infantry', name: "Brown's Tennesseans", leader: 'Brig. Gen. John C. Brown', x: 11, y: 9, hp: 81, order: hold(11, 9) },
    { id: 'c_awreynolds', side: 'confederate', type: 'infantry', name: "Reynolds's Brigade", leader: 'Brig. Gen. Alexander W. Reynolds', x: 12, y: 10, hp: 79, order: hold(12, 10) },
    { id: 'c_cumming', side: 'confederate', type: 'infantry', name: "Cumming's Georgians", leader: 'Brig. Gen. Alfred Cumming', x: 10, y: 10, hp: 77, order: hold(10, 10) },
    { id: 'c_pettus', side: 'confederate', type: 'infantry', name: "Pettus's Alabamians", leader: 'Brig. Gen. Edmund Pettus', x: 12, y: 11, hp: 77, order: { kind: 'defend', x: 11, y: 10, radius: 1, reserveFor: 'battery' } },

    // ---- Confederate: Stewart's division, on the right. It goes forward at four o'clock ----
    { id: 'c_clayton', side: 'confederate', type: 'infantry', name: "Clayton's Alabamians", leader: 'Brig. Gen. Henry Clayton', x: 15, y: 10, hp: 83, order: until(15, 10, 5) },
    { id: 'c_stovall', side: 'confederate', type: 'infantry', name: "Stovall's Georgians", leader: 'Brig. Gen. Marcellus Stovall', x: 16, y: 10, hp: 81, order: until(16, 10, 5) },
    { id: 'c_baker', side: 'confederate', type: 'infantry', name: "Baker's Alabamians", leader: 'Brig. Gen. Alpheus Baker', x: 17, y: 11, hp: 79, order: until(17, 11, 5) },
    { id: 'c_gibson', side: 'confederate', type: 'infantry', name: "Gibson's Louisianians", leader: 'Brig. Gen. Randall Gibson', x: 18, y: 11, hp: 79, order: until(18, 11, 6) },
    { id: 'c_eldridge', side: 'confederate', type: 'artillery', name: "Eldridge's Guns", leader: 'Maj. J. W. Eldridge', x: 16, y: 11, hp: 77, order: hold(16, 11, 1) },

    // ---- Confederate: Hardee's corps, facing Camp Creek ----
    { id: 'c_lepolk', side: 'confederate', type: 'infantry', name: "Polk's Brigade", leader: 'Brig. Gen. Lucius Polk', x: 4, y: 11, hp: 75, order: hold(4, 11) },
    { id: 'c_lowrey', side: 'confederate', type: 'infantry', name: "Lowrey's Brigade", leader: 'Brig. Gen. Mark P. Lowrey', x: 4, y: 12, hp: 77, order: hold(4, 12, 1) },
    { id: 'u_pontoniers', side: 'union', type: 'engineer', name: '58th Indiana, Pontoniers', leader: 'Col. George P. Buell', x: 8, y: 5, hp: 55 },
    { id: 'c_engineers', side: 'confederate', type: 'engineer', name: 'Engineer Troops', leader: 'Lt. Col. Stephen Presstman', x: 11, y: 12, hp: 55, order: { kind: 'defend', x: 11, y: 10, radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 4,
      side: 'union',
      units: [
        { id: 'u_mcquiston', side: 'union', type: 'infantry', name: "Hovey's Recruits (McQuiston)", leader: 'Col. John C. McQuiston', x: 18, y: 0, hp: 48, order: hold(18, 2, 1) },
        { id: 'u_swaine', side: 'union', type: 'infantry', name: "Hovey's Recruits (Swaine)", leader: 'Col. Peter T. Swaine', x: 19, y: 0, hp: 48, order: hold(18, 3, 1) },
      ],
    },
    {
      turn: 5,
      side: 'confederate',
      from: 'south',
      units: [
        { id: 'c_maney', side: 'confederate', type: 'infantry', name: "Maney's Tennesseans", leader: 'Brig. Gen. George Maney', x: 14, y: 13, hp: 79 },
        { id: 'c_featherston', side: 'confederate', type: 'infantry', name: "Featherston's Mississippians", leader: 'Brig. Gen. Winfield Featherston', x: 15, y: 13, hp: 75 },
      ],
    },
  ],

  characters: [
    { id: 'sherman', name: 'William T. Sherman', title: 'Maj. Gen., commanding in the West', side: 'union', at: { x: 3, y: -1 } },
    { id: 'mcpherson', name: 'James B. McPherson', title: 'Maj. Gen., Army of the Tennessee', side: 'union', at: { x: 0, y: 12 } },
    { id: 'howard', name: 'Oliver O. Howard', title: 'Maj. Gen., Fourth Corps', side: 'union', units: ['u_willich', 'u_hazen', 'u_harker', 'u_bridges'] },
    { id: 'bierce', name: 'Ambrose Bierce', title: "1st Lt., map maker on Hazen's staff", side: 'union', at: { x: 5, y: 3 } },
    { id: 'hooker', name: 'Joseph Hooker', title: 'Maj. Gen., Twentieth Corps', side: 'union', units: ['u_ward', 'u_coburn', 'u_jwood'] },
    { id: 'geary', name: 'John W. Geary', title: 'Brig. Gen., Twentieth Corps', side: 'union', units: ['u_candy', 'u_buschbeck', 'u_ireland'] },
    { id: 'bharrison', name: 'Benjamin Harrison', title: 'Col., 70th Indiana', side: 'union', at: { x: 11, y: 3 } },
    { id: 'aswilliams', name: 'Alpheus S. Williams', title: 'Brig. Gen., Twentieth Corps', side: 'union', units: ['u_robinson', 'u_ruger', 'u_knipe', 'u_simonson', 'u_mcquiston', 'u_swaine'] },
    { id: 'johnston', name: 'Joseph E. Johnston', title: 'Gen., Army of Tennessee', side: 'confederate', at: { x: 12, y: 13 } },
    { id: 'hardee', name: 'William J. Hardee', title: "Lt. Gen., Hardee's Corps", side: 'confederate', units: ['c_lepolk', 'c_lowrey', 'c_maney', 'c_featherston'] },
    { id: 'polk', name: 'Leonidas Polk', title: "Lt. Gen., Polk's Corps, and a bishop", side: 'confederate', at: { x: 8, y: 13 } },
    { id: 'hood', name: 'John Bell Hood', title: "Lt. Gen., Hood's Corps", side: 'confederate', units: ['c_deas', 'c_manigault', 'c_tucker', 'c_walthall', 'c_eldridge'] },
    { id: 'stevenson', name: 'Carter Stevenson', title: "Maj. Gen., Hood's Corps", side: 'confederate', units: ['c_corput', 'c_brown', 'c_awreynolds', 'c_cumming', 'c_pettus'] },
    { id: 'apstewart', name: 'Alexander P. Stewart', title: "Maj. Gen., Hood's Corps", side: 'confederate', units: ['c_clayton', 'c_stovall', 'c_baker', 'c_gibson'] },
    { id: 'narrator', name: 'May 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. William T. Sherman. Your army comes from the top left of the map. The Confederates are dug in north of Resaca, from Camp Creek on the left to the Conasauga River on the right.",
      "Their line has one weak place. Corput's battery, four cannon in the middle of the map, stands in front of their trenches. Maj. Gen. Joseph Hooker's men can reach it through the woods.",
      "Your own weak place is the hill by the railroad, at the top right. It was nearly lost yesterday. Brig. Gen. Alpheus Williams holds it now. Brig. Gen. Alvin Hovey's division comes to help on turn 4, but it has never been in a battle.",
      "Expect Lt. Gen. John Bell Hood to attack that hill about four o'clock (turn 6).",
      "VICTORY: If you capture the place where Corput's battery stands, or if you reduce the Confederate army below 30% of its strength, then you have won.",
      'DEFEAT: If the Confederates capture the hill by the railroad, if you fail to win before night (the end of turn 12), or if your army falls below 25% of its strength, then you will lose.',
    ],
    confederate: [
      "You are Gen. Joseph E. Johnston. Your army is dug in north of Resaca, Georgia. Behind you, at the bottom of the map, is one river, and on the right is another. It is a good position, as long as nobody has to leave it in a hurry.",
      "Maj. Gen. Carter Stevenson's division holds the middle, with the four cannon of Corput's battery in front of its trenches. They will be the first thing that the Yankees come for.",
      "The end of the enemy's line is the hill by the railroad, at the top right, and there is nothing beyond it. Maj. Gen. Alexander Stewart's four brigades are across from it. Two more brigades come up through Resaca on turn 5.",
      "You can stay in the trenches until dark and win, or capture that hill and win sooner. Lt. Gen. John Bell Hood has an opinion about that.",
      'VICTORY: If you capture the hill by the railroad, if you still hold the place where Corput\'s battery stands when night falls (the end of turn 12), or if you reduce the Union army below 25% of its strength, then you have won.',
      "DEFEAT: If the Union captures Corput's battery, or if your army falls below 30% of its strength, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is one in the afternoon near Resaca, Georgia. A week ago General McPherson\'s Union troops were within sight of the railroad here, with hardly anybody in the way. He was careful, and went back. Now the whole Confederate army is in the way.' },
        { speaker: 'sherman', text: 'Well, General McPherson, you have missed the opportunity of a lifetime.', to: 'mcpherson', aside: '(He really did say it, three days earlier.)' },
        { speaker: 'mcpherson', text: 'How long will you go on reminding me of Resaca, General Sherman?' },
        { speaker: 'sherman', text: 'That depends on how today goes. General Hooker, there are four Confederate cannon out in front of their trenches. Capture them.', to: 'hooker' },
      ],
    },
    {
      id: 'baptism',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'hood', text: 'General Polk baptized me this week. I feel like a new man, General Johnston.', to: 'johnston' },
        { speaker: 'johnston', text: 'And what does the new man propose, General Hood?' },
        { speaker: 'hood', text: 'To attack the Yankees.' },
        { speaker: 'polk', text: 'Baptism washes away sins, General Johnston. It does not do anything for habits.', to: 'johnston' },
      ],
    },
    {
      id: 'ravine',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!unit(s, 'u_ward'),
      lines: [
        { speaker: 'bharrison', text: 'I was a lawyer in Indianapolis. I told the governor that if I could be of any service, I would go.', to: 'hooker' },
        { speaker: 'hooker', text: 'Good, Colonel Harrison. There is a service that you can do just over that hill. It has four Confederate cannon in it.' },
      ],
    },
    {
      id: 'bierce',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'howard', text: 'Is your map of the battlefield finished, Lieutenant Bierce?', to: 'bierce' },
        { speaker: 'bierce', text: 'Yes, General Howard. I have marked the ravines, the thickets, the trenches, and the places where a brave man could be killed to no purpose.' },
        { speaker: 'howard', text: 'I can hardly see the paper.' },
        { speaker: 'bierce', text: 'No, sir.', aside: '(Ambrose Bierce became a famous writer. One of his stories is called "Killed at Resaca".)' },
      ],
    },
    {
      id: 'babies',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'aswilliams', text: 'Who are these children they have sent me?' },
        { speaker: 'narrator', text: 'They are General Alvin Hovey\'s division, from Indiana. General Hovey would take only unmarried men. The army calls them "Hovey\'s babies".' },
        { speaker: 'aswilliams', text: 'Put General Hovey\'s men behind something solid, and for heaven\'s sake do not let anybody propose to them.' },
      ],
    },
    {
      id: 'four_oclock',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'hood', text: "It is four o'clock. General Stewart, the Yankee line ends at the hill by the railroad. Attack it, and capture that hill!", to: 'apstewart' },
        { speaker: 'johnston', text: 'Wait! There are Yankees over the river behind us, at the ferry. General Hardee, tell General Hood to stop!', to: 'hardee' },
        { speaker: 'hardee', text: 'General Hood has been a new man since Wednesday, General Johnston. I doubt that he will hear you over the cheering.' },
      ],
    },
    {
      id: 'stewart_comes',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'aswilliams', text: 'The Confederates are coming for the hill by the railroad, one brigade after the other. Somebody over there has never herded cattle.' },
        { speaker: 'sherman', text: 'Can you hold that hill, General Williams?', to: 'aswilliams' },
        { speaker: 'aswilliams', text: 'I have been a brigadier general for three years, General Sherman. Holding on is all I do.', aside: '(He never was promoted.)' },
      ],
    },
    {
      id: 'guns_shaken',
      trigger: 'afterAction',
      when: (s) => s.objectives[0].capturePoints <= 10,
      lines: [
        { speaker: 'bharrison', text: 'Over the wall, Indiana! Capture those four cannon!' },
        { speaker: 'stevenson', text: 'The Yankees are capturing Corput\'s battery! Attack them with the bayonet, General Pettus, before they work out which end of a cannon is which!', to: '' },
      ],
    },
    {
      id: 'left_shaken',
      trigger: 'afterAction',
      when: (s) => s.objectives[1].capturePoints <= 10,
      lines: [
        { speaker: 'apstewart', text: 'We are on the hill by the railroad! One more push, and it is ours!' },
        { speaker: 'aswilliams', text: 'The hill is being captured! Everybody who can hear me, come and help! And everybody who can not!' },
      ],
    },
    {
      id: 'corput_gone',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'c_corput') && s.objectives[0].owner === 'confederate',
      lines: [
        { speaker: 'hooker', text: 'The gunners of Corput\'s battery are gone. Who has their cannon now?' },
        { speaker: 'geary', text: 'Nobody has them yet, General Hooker. We cannot stand there long, and nor can the Confederates. The cannon seem to be enjoying the quiet.' },
      ],
    },
    {
      id: 'dusk',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'sherman', text: 'The sun is going down, and when it is gone, so is General Johnston. I know the man.' },
        { speaker: 'hooker', text: 'One more attack, then. Straight at Corput\'s battery!' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'howard', text: 'One of my regiments lost more than a hundred men in its last charge, General Sherman, and it took thirty seconds.', to: 'sherman' },
        { speaker: 'sherman', text: 'Then do not do that again, General Howard. Do something else.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.6,
      lines: [
        { speaker: 'johnston', text: 'I cannot replace the men we have lost, General Hood. General Sherman can replace his.', to: 'hood' },
        { speaker: 'hood', text: 'Then we ought to hurry, General Johnston.' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because General Sigel won at New Market, General Grant has written to say that the news is good everywhere, and General Sherman has let General Hooker have one more brigade: General William Carlin\'s.',
      unit: { id: 'u_carlin', side: 'union', type: 'infantry', name: "Carlin's Brigade", leader: 'Brig. Gen. William P. Carlin', x: 10, y: 2, hp: 69 },
    },
    confederate: {
      text: "Because General Breckinridge won at New Market, Richmond has asked General Johnston for nobody, and he has kept a brigade that was to go to Virginia: General John Jackson's Georgians.",
      unit: { id: 'c_jkjackson', side: 'confederate', type: 'infantry', name: "Jackson's Georgians", leader: 'Brig. Gen. John K. Jackson', x: 15, y: 12, hp: 72 },
    },
  },

  outro: {
    union: [
      { speaker: 'bharrison', text: 'My Indiana men did what they could for you today, General Hooker.', to: 'hooker' },
      { speaker: 'hooker', text: 'You will go far, Colonel Harrison.' },
      { speaker: 'narrator', text: 'Benjamin Harrison went as far as the White House, twenty-five years later. In the real battle the four cannon of Corput\'s battery stood between the lines until dark, with nobody able to touch them, and then the Union men pulled them out with ropes.' },
      { speaker: 'narrator', text: 'By morning the Confederate trenches were empty. General Johnston had heard that there were Union troops over the river behind him, and had taken his army south in the night.' },
      { speaker: 'sherman', text: 'General Johnston goes out of a door better than any man alive. Come on, General McPherson. There are more doors between here and Atlanta.', to: 'mcpherson' },
    ],
    confederate: [
      { speaker: 'hood', text: 'We have beaten the Yankees, General Johnston! We should stay, and do it again tomorrow!', to: 'johnston' },
      { speaker: 'johnston', text: 'There are more Yankees over the river behind us, at the ferry, General Hood. We are going south, and will be in Calhoun by breakfast.' },
      { speaker: 'hood', text: 'We won, and we are leaving?' },
      { speaker: 'johnston', text: 'It is the best time to leave. One should never do it any later.' },
      { speaker: 'narrator', text: 'The real battle was a draw, and the Confederate army slipped away over the bridges that same night. By July it had backed all the way to Atlanta. Then President Davis gave the army to General Hood.' },
    ],
  },
};
