// Battle of Five Forks, March 31 - April 1, 1865
//
// One tile is very roughly 700 yards; one unit is a brigade or a group of guns.
// North is up: Dinwiddie Court House is at the bottom of the map, the crossroads
// of Five Forks is near the top, and behind it runs the South Side Railroad, the
// last line that feeds Lee's army at Petersburg. The map covers March 31, when
// Pickett drove Sheridan back on Dinwiddie, and April 1, when Sheridan returned
// with the Fifth Corps. The Union attacks, and the clock is on the Confederate side.
//
// Dialog is dramatized. "Hold Five Forks at all hazards" is how Pickett remembered
// Lee's message long afterwards, and historians have doubted it.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  ~=creek  F=ford  B=bridge
//              s=log breastworks  o=farmhouse or church  t=Dinwiddie Court House
//              *=Five Forks

import type { GameState, Scenario, Side } from '../engine/types';
import { FIVE_FORKS_HISTORY } from './fiveforksHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const FIVE_FORKS: Scenario = {
  id: 'five-forks-1865',
  title: 'Five Forks',
  date: 'March 31 - April 1, 1865',
  blurb:
    "After nine months in the trenches at Petersburg, General Lee's line is stretched until it breaks. The Union general Philip Sheridan is riding for his last " +
    'railroad. All that stands in the way is General George Pickett, at a lonely crossroads in the pines.',
  history: FIVE_FORKS_HISTORY,
  terrainNames: { river: 'Creek', lane: 'Log breastworks', objective: 'Five Forks' },
  width: 22,
  height: 15,
  map: [
    '######################',
    'ff.f..f.f=ff.f..ff.f.f',
    '~~~~~~~~~F~~~~~~~~~~~~',
    'f.ff.f..f=f...sf.ff.ff',
    '=========*============',
    '...f.ssss=sssssf.f.=.f',
    '.f..o..f.=.f..f.f..=ff',
    'ff.f.~.f.=f..f...f.=.f',
    'f.ff.~f..=..f..fo..=f.',
    'f.f..F...===========.f',
    'ff.f.~.f.=.f..f.f..=f.',
    '.ff.f~f..=f..f..~~~B~~',
    'f.f..F..f==.f.f~~f.=.f',
    'f.ff.~.f..=.f..f.f==f.',
    'ff.f.~f...tt=======.f.',
  ],
  labels: [
    { text: 'South Side Railroad', aka: ['the railroad'], x: 4, y: 0, area: [[0, 0, 21, 0]] },
    { text: "Hatcher's Run", x: 14, y: 2, area: [[0, 2, 21, 2]] },
    { text: 'White Oak Road', x: 3, y: 4, area: [[0, 4, 21, 4]] },
    { text: 'Five Forks', aka: ['the crossroads'], x: 9, y: 4 },
    { text: 'The angle', x: 15.3, y: 3, area: [[14, 3, 14, 5]] },
    { text: 'Gilliam farm', x: 4, y: 6 },
    { text: "J. Boisseau's farm", x: 11, y: 9 },
    { text: 'Gravelly Run Church', x: 16, y: 8 },
    { text: "Danse's Ford", x: 5, y: 9 },
    { text: "Fitzgerald's Ford", x: 5, y: 12 },
    { text: 'Gravelly Run', x: 17.5, y: 11, area: [[15, 11, 21, 12, '~B']] },
    { text: 'Dinwiddie Court House', aka: ['Dinwiddie'], x: 10.5, y: 14, area: [[10, 14, 11, 14]] },
  ],
  firstSide: 'union',
  turnLimit: 14,
  turnLimitWinner: 'confederate',
  nights: [5],
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.16, confederate: 0.05 },
  // Real: Pickett and Fitzhugh Lee were at a shad bake behind Hatcher's Run when the attack came, had told nobody, and heard nothing.
  leaderless: { side: 'confederate', people: ['pickett', 'fitzlee'], from: 10, until: 12 },
  objectives: [{ id: 'forks', name: 'Five Forks', x: 9, y: 4, owner: 'confederate', capturedBy: 'union' }],

  units: [
    // ---- Union: Sheridan's cavalry ----
    { id: 'u_stagg', side: 'union', type: 'cavalry', name: 'Michigan Brigade (Stagg)', leader: 'Col. Peter Stagg', x: 8, y: 9, hp: 78, order: { kind: 'defend', x: 8, y: 11, radius: 3, untilTurn: 6 } },
    { id: 'u_fitzhugh', side: 'union', type: 'cavalry', name: '2nd Brigade (Fitzhugh)', leader: 'Col. Charles Fitzhugh', x: 9, y: 9, hp: 78, order: { kind: 'defend', x: 9, y: 11, radius: 3, untilTurn: 6 } },
    { id: 'u_gibbs', side: 'union', type: 'cavalry', name: 'Reserve Brigade (Gibbs)', leader: 'Brig. Gen. Alfred Gibbs', x: 10, y: 9, hp: 78, order: { kind: 'defend', x: 10, y: 11, radius: 3, untilTurn: 6 } },
    { id: 'u_gregg', side: 'union', type: 'cavalry', name: '2nd Brigade (Gregg)', leader: 'Col. J. Irvin Gregg', x: 8, y: 11, hp: 78, order: { kind: 'defend', x: 8, y: 11, radius: 2, untilTurn: 8 } },
    { id: 'u_smithc', side: 'union', type: 'cavalry', name: '3rd Brigade (Smith)', leader: 'Col. Charles H. Smith', x: 6, y: 12, hp: 78, order: { kind: 'defend', x: 6, y: 12, radius: 1, untilTurn: 8 } },
    { id: 'u_horse', side: 'union', type: 'horse', name: 'Horse Artillery', leader: 'Capt. Marcus Miller', x: 11, y: 14, hp: 97 },

    // ---- Confederate: Pickett's infantry in the works, from west to east ----
    { id: 'c_steuart', side: 'confederate', type: 'infantry', name: "Steuart's Brigade", leader: 'Brig. Gen. George H. Steuart', x: 10, y: 5, hp: 100, order: { kind: 'defend', x: 10, y: 5, radius: 1 } },
    { id: 'c_corse', side: 'confederate', type: 'infantry', name: "Corse's Virginians", leader: 'Brig. Gen. Montgomery Corse', x: 6, y: 5, hp: 100, order: { kind: 'defend', x: 6, y: 5, radius: 1 } },
    { id: 'c_mayo', side: 'confederate', type: 'infantry', name: "Terry's Virginians (Mayo)", leader: 'Col. Robert Mayo', x: 8, y: 5, hp: 100, order: { kind: 'defend', x: 8, y: 5, radius: 1 } },
    { id: 'c_wallace', side: 'confederate', type: 'infantry', name: "Wallace's South Carolinians", leader: 'Brig. Gen. William Wallace', x: 12, y: 5, hp: 100, order: { kind: 'defend', x: 12, y: 5, radius: 1 } },
    { id: 'c_ransom', side: 'confederate', type: 'infantry', name: "Ransom's North Carolinians", leader: 'Brig. Gen. Matt Ransom', x: 14, y: 5, hp: 100, order: { kind: 'defend', x: 14, y: 5, radius: 1 } },
    { id: 'c_pegram', side: 'confederate', type: 'artillery', name: "Pegram's Guns", leader: 'Col. William Pegram', x: 9, y: 5, hp: 100, order: { kind: 'defend', x: 9, y: 5, radius: 1 } },
    { id: 'c_mcgregor', side: 'confederate', type: 'horse', name: "McGregor's Horse Artillery", leader: 'Maj. William McGregor', x: 5, y: 5, hp: 100, order: { kind: 'defend', x: 5, y: 5, radius: 1 } },
    // ---- Confederate: cavalry ----
    { id: 'c_beale', side: 'confederate', type: 'cavalry', name: "Rooney Lee's Virginians (Beale)", leader: 'Brig. Gen. Richard Beale', x: 3, y: 5, hp: 90, order: { kind: 'defend', x: 4, y: 6, radius: 3 } },
    { id: 'c_barringer', side: 'confederate', type: 'cavalry', name: "Barringer's North Carolinians", leader: 'Brig. Gen. Rufus Barringer', x: 2, y: 5, hp: 90, order: { kind: 'defend', x: 3, y: 5, radius: 3 } },
    { id: 'c_munford', side: 'confederate', type: 'cavalry', name: "Fitz Lee's Division (Munford)", leader: 'Col. Thomas Munford', x: 9, y: 6, hp: 90, order: { kind: 'defend', x: 14, y: 6, radius: 3 } },
    { id: 'c_roberts', side: 'confederate', type: 'cavalry', name: "Roberts's Brigade", leader: 'Brig. Gen. William P. Roberts', x: 18, y: 4, hp: 70, order: { kind: 'defend', x: 17, y: 4, radius: 2 } },
    { id: 'c_mccausland', side: 'confederate', type: 'cavalry', name: "Rosser's Brigade (McCausland)", leader: 'Brig. Gen. John McCausland', x: 8, y: 1, hp: 80, order: { kind: 'defend', x: 9, y: 3, radius: 2, untilTurn: 14 } },
    { id: 'c_dearing', side: 'confederate', type: 'cavalry', name: "Rosser's Brigade (Dearing)", leader: 'Brig. Gen. James Dearing', x: 10, y: 1, hp: 80, order: { kind: 'defend', x: 11, y: 4, radius: 2, untilTurn: 14 } },
    // ---- both armies: the ambulances ----
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Fifth Corps Ambulances', leader: 'Surgeons of the corps', x: 12, y: 10, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: "Pickett's Surgeons", leader: 'Surgeons of the division', x: 7, y: 3, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_pennington', side: 'union', type: 'cavalry', name: "Custer's 1st Brigade (Pennington)", leader: 'Col. Alexander Pennington', x: 12, y: 14, hp: 78, order: { kind: 'defend', x: 10, y: 12, radius: 3, untilTurn: 6 } },
        { id: 'u_capehart', side: 'union', type: 'cavalry', name: "Custer's 3rd Brigade (Capehart)", leader: 'Col. Henry Capehart', x: 13, y: 14, hp: 78, order: { kind: 'defend', x: 11, y: 13, radius: 3, untilTurn: 6 } },
        { id: 'u_wells', side: 'union', type: 'cavalry', name: "Custer's 2nd Brigade (Wells)", leader: 'Col. William Wells', x: 14, y: 14, hp: 78, order: { kind: 'defend', x: 12, y: 13, radius: 3, untilTurn: 6 } },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_winthrop', side: 'union', type: 'infantry', name: "Ayres's 1st Brigade (Winthrop)", leader: 'Col. Frederick Winthrop', x: 17, y: 9, hp: 87 },
        { id: 'u_gwyn', side: 'union', type: 'infantry', name: "Ayres's 3rd Brigade (Gwyn)", leader: 'Col. James Gwyn', x: 18, y: 9, hp: 78 },
        { id: 'u_bowerman', side: 'union', type: 'infantry', name: 'Maryland Brigade (Bowerman)', leader: 'Col. Richard Bowerman', x: 19, y: 10, hp: 78 },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [
        { id: 'u_chamberlain', side: 'union', type: 'infantry', name: "Griffin's 1st Brigade (Chamberlain)", leader: 'Brig. Gen. Joshua Chamberlain', x: 18, y: 8, hp: 78 },
        { id: 'u_gregory', side: 'union', type: 'infantry', name: "Griffin's 2nd Brigade (Gregory)", leader: 'Brig. Gen. Edgar Gregory', x: 19, y: 8, hp: 78 },
        { id: 'u_bartlett', side: 'union', type: 'infantry', name: "Griffin's 3rd Brigade (Bartlett)", leader: 'Brig. Gen. Joseph Bartlett', x: 20, y: 9, hp: 87 },
      ],
    },
    {
      turn: 7, side: 'union',
      units: [
        { id: 'u_kellogg', side: 'union', type: 'infantry', name: 'Iron Brigade (Kellogg)', leader: 'Col. John Kellogg', x: 19, y: 10, hp: 78 },
        { id: 'u_baxter', side: 'union', type: 'infantry', name: "Crawford's 2nd Brigade (Baxter)", leader: 'Brig. Gen. Henry Baxter', x: 19, y: 12, hp: 78 },
        { id: 'u_coulter', side: 'union', type: 'infantry', name: "Crawford's 3rd Brigade (Coulter)", leader: 'Brig. Gen. Richard Coulter', x: 18, y: 12, hp: 78 },
        { id: 'u_mackenzie', side: 'union', type: 'cavalry', name: "Mackenzie's Cavalry", leader: 'Brig. Gen. Ranald Mackenzie', x: 12, y: 14, hp: 68 },
      ],
    },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Lt. Gen., commanding all Union armies', side: 'union', at: { x: 27, y: 12 } },
    { id: 'sheridan', name: 'Philip Sheridan', title: 'Maj. Gen., commanding the attack', side: 'union', units: ['u_stagg', 'u_fitzhugh', 'u_gibbs', 'u_gregg', 'u_smithc', 'u_horse', 'u_mackenzie'] },
    { id: 'custer', name: 'George A. Custer', title: 'Maj. Gen., cavalry division', side: 'union', units: ['u_pennington', 'u_capehart', 'u_wells'] },
    { id: 'warren', name: 'Gouverneur K. Warren', title: 'Maj. Gen., Fifth Corps', side: 'union', units: ['u_winthrop', 'u_gwyn', 'u_bowerman', 'u_kellogg', 'u_baxter', 'u_coulter'] },
    { id: 'chamberlain', name: 'Joshua Chamberlain', title: 'Brig. Gen., Fifth Corps', side: 'union', units: ['u_chamberlain', 'u_gregory', 'u_bartlett'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 27, y: 3 } },
    { id: 'pickett', name: 'George Pickett', title: 'Maj. Gen., commanding at Five Forks', side: 'confederate', units: ['c_steuart', 'c_corse', 'c_mayo', 'c_wallace', 'c_ransom'] },
    { id: 'fitzlee', name: 'Fitzhugh Lee', title: 'Maj. Gen., cavalry', side: 'confederate', units: ['c_beale', 'c_barringer', 'c_munford', 'c_roberts', 'c_mccausland', 'c_dearing'] },
    { id: 'pegram', name: 'William Pegram', title: 'Col., artillery', side: 'confederate', units: ['c_pegram', 'c_mcgregor'] },
    { id: 'ayres', name: 'Romeyn B. Ayres', title: 'Commanding 2nd Division', side: 'union', units: ['u_winthrop', 'u_gwyn', 'u_bowerman'] },
    { id: 'merritt', name: 'Wesley Merritt', title: 'Commanding Cavalry Corps', side: 'union', units: ['u_horse', 'u_stagg', 'u_fitzhugh', 'u_gibbs', 'u_pennington', 'u_wells', 'u_capehart'] },
    { id: 'crook', name: 'George Crook', title: 'Commanding 2nd Cavalry Division', side: 'union', units: ['u_smithc', 'u_gregg'] },
    { id: 'bjohnson', name: 'Bushrod R. Johnson', title: 'Commanding Johnson\'s Division', side: 'confederate', units: ['c_wallace', 'c_ransom'] },
    { id: 'narrator', name: 'April 1865', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Philip Sheridan. Your cavalry is around Dinwiddie Court House, at the bottom of the map. Take the crossroads at Five Forks, near the top, and General Lee loses his last railroad and must give up Richmond.",
      'On the first day you are outnumbered. Keep your horsemen alive until help comes.',
      'Maj. Gen. George Custer\'s horsemen arrive on turn 2. The infantry of Maj. Gen. Gouverneur Warren\'s Fifth Corps arrives in the east on turns 5 to 7.',
      'On turns 10 to 12 the Confederate generals are away from their men, at a fish dinner. Their units are slow to move then, so have your infantry at the breastworks by turn 10.',
      'The weak spot in the Confederate log breastworks is the angle, where they bend back at their east end.',
      'VICTORY: If your infantry captures Five Forks (which takes two or more turns), or you break the Confederate force (reduce it below 5% strength), then you have won.',
      'DEFEAT: If you fail to win within 14 turns, or fall below 16% strength after turn 7, then you will lose.',
    ],
    confederate: [
      "You are Maj. Gen. George Pickett, with the last men General Lee can spare. If the crossroads at Five Forks falls, so does the railroad behind it, and then Richmond.",
      'You get no reinforcements. The Union general Philip Sheridan gets thirteen brigades, most of them on turns 5 to 7.',
      'On the first day you are the stronger side. Hit his cavalry then, at the bottom of the map, but be back behind your log breastworks at Five Forks when the Union infantry comes on turn 5.',
      'On turns 10 to 12 you will be at a fish dinner behind the lines, and nobody commands in your place. Every unit goes 1 tile less then, so put each one where it has to fight before turn 10.',
      'VICTORY: If you hold Five Forks for 14 turns, or break the Union force (reduce it below 16% strength after turn 7), then you have won.',
      'DEFEAT: If you lose Five Forks, or fall below 5% strength, then the railroad is lost and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is March 31, southwest of the city of Petersburg, Virginia. It has rained for two days, and the roads have turned into soup.' },
        { speaker: 'sheridan', text: 'I am ready to strike out tomorrow and go to smashing things!' },
        { speaker: 'relee', text: 'General Pickett, this is every man I can spare. Keep the Yankees away from the South Side Railroad. It is the last one that feeds my army.' },
        { speaker: 'pickett', text: 'Then we will not wait for them at Five Forks, General Lee. We will go south and meet them.' },
      ],
    },
    {
      id: 'custer_arrives',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'custer', text: 'Strike up the band! Let them hear who is coming!', to: '' },
        { speaker: 'sheridan', text: 'Get off your horses, and pile up the fence rails for cover. We hold Dinwiddie Court House. Nobody is going any farther back than this.' },
      ],
    },
    {
      id: 'sheridan_sees',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'sheridan', text: 'General Pickett thinks that he has cut me off. It is the other way around! He is the one who is cut off from Lee.' },
        { speaker: 'grant', text: 'General Warren\'s Fifth Corps is on its way to you, General Sheridan.' },
      ],
    },
    {
      id: 'lee_message',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'relee', text: 'General Pickett, hold Five Forks at all hazards.' },
        { speaker: 'pickett', text: "I would rather be north of it, behind the creek called Hatcher's Run. But very well. Dig in at Five Forks.", places: ["Hatcher's Run"] },
      ],
    },
    {
      id: 'warren_late',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'sheridan', text: 'Where is General Warren? His Fifth Corps should be here!' },
        { speaker: 'chamberlain', text: 'At the rear of the column, General Sheridan, I believe.' },
        { speaker: 'sheridan', text: 'That is where I should expect him to be!' },
        { speaker: 'warren', text: 'A bridge was out, General Sheridan, and my men have marched all night. I will attack when all of them are in line.', to: 'sheridan' },
      ],
    },
    {
      id: 'shad_bake',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9,
      lines: [
        { speaker: 'fitzlee', text: "General Rosser has caught some shad, and he is baking them on the other side of Hatcher's Run. Are you coming, General Pickett?", aside: '(Shad are a kind of fish, a spring favorite in Virginia.)', from: { x: 11, y: 1 } },
        { speaker: 'pickett', text: 'It is quiet enough here. Why not?' },
        { speaker: 'narrator', text: 'They tell nobody where they are going. For the next few hours, no one is in command at Five Forks.', aside: '(On turns 10 to 12 every Confederate unit goes 1 tile less, and General Pickett gives his men no advantage.)' },
      ],
    },
    {
      id: 'the_attack',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'narrator', text: 'It is a quarter past four. In the real battle the Union map was wrong, and two of General Warren\'s three divisions marched straight past the end of the Confederate line.' },
        { speaker: 'warren', text: "General Crawford's division is too far to the right! I will fetch it back myself.", to: '' },
        { speaker: 'sheridan', text: 'Nobody over there is giving any orders. This is the time to capture Five Forks!', to: 'warren', places: ['Five Forks'], aside: '(To the end of turn 12 every Confederate unit goes 1 tile less, and General Pickett gives his men no advantage.)' },
        { speaker: 'sheridan', text: 'Where is my battle flag? Come on, men! Go at them! Do not give them time to breathe!', to: '' },
      ],
    },
    {
      id: 'cannot_hear',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 11,
      lines: (s) => [
        { speaker: 'fitzlee', text: 'Did you hear something?', from: { x: 11, y: 1 } },
        { speaker: 'pickett', text: 'Nothing at all, General Lee. Is there any more of this fish?', from: { x: 13, y: 1 } },
        unit(s, 'c_pegram')
          ? { speaker: 'pegram', text: 'Fire your canister low, men. Low!', to: '' }
          : { speaker: 'narrator', text: 'The thick pine woods have swallowed the sound of the guns.' },
      ],
    },
    {
      id: 'warren_relieved',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 14,
      lines: [
        { speaker: 'sheridan', text: 'Tell General Warren that he is relieved. General Griffin commands the Fifth Corps now.' },
        { speaker: 'warren', text: 'Will you not reconsider, General Sheridan?' },
        { speaker: 'sheridan', text: 'Reconsider? I do not reconsider my decisions. Obey the order!' },
        { speaker: 'narrator', text: 'General Warren spent the rest of his life asking for a court to clear his name. It did, three months after he had died.' },
      ],
    },
    {
      id: 'forks_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'custer', text: "We have captured Five Forks, and all of the rebels' cannon!" },
        { speaker: 'pickett', text: 'Where are my men? Where is my line?', from: { x: 13, y: 1 } },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'custer', text: 'The rebels are not giving up the White Oak Road, General Sheridan!', places: ['White Oak Road'] },
        { speaker: 'sheridan', text: 'Then we take it from them. I want this fight over before the sun goes down.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'fitzlee', text: 'The Yankees are coming over our breastworks in two places at once.', places: ['The angle', 'Five Forks'] },
        { speaker: 'pickett', text: "Hold the road to the ford over Hatcher's Run, or we are all going to a Northern prison.", places: ["Hatcher's Run"] },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because the Confederates were beaten at Bentonville, General Sherman needs no more horses: General Henry Davies's brigade gets fresh ones, and rides with you.",
      unit: { id: 'u_davies', side: 'union', type: 'cavalry', name: '1st Brigade (Davies)', leader: 'Brig. Gen. Henry Davies', x: 10, y: 12, hp: 78, order: { kind: 'defend', x: 10, y: 12, radius: 2, untilTurn: 7 } },
    },
    confederate: {
      text: "Because General Johnston won at Bentonville, there is hope again, and fewer of General Lee's men have gone home this winter: General Eppa Hunton's brigade joins you behind the breastworks.",
      unit: { id: 'c_hunton', side: 'confederate', type: 'infantry', name: "Hunton's Virginians", leader: 'Brig. Gen. Eppa Hunton', x: 13, y: 5, hp: 86, order: { kind: 'defend', x: 13, y: 5, radius: 1 } },
    },
  },

  outro: {
    union: [
      { speaker: 'sheridan', text: 'Five Forks is ours, General Grant, with prisoners, and more flags than I can carry!' },
      { speaker: 'grant', text: 'Good. Order an attack all along the line.' },
      { speaker: 'narrator', text: 'That is how the real battle ended too. The next morning the Confederate lines at Petersburg broke. Richmond fell the day after. General Lee took his army west, with nothing to eat, and General Sheridan went after it.' },
    ],
    confederate: [
      { speaker: 'pickett', text: 'The Yankees are falling back, General Lee. Five Forks and the railroad are still ours.' },
      { speaker: 'relee', text: 'Thank you, General Pickett. But tell me, how many men have you left?' },
      { speaker: 'narrator', text: 'In the real battle Five Forks was lost, and most of the men who held it were captured. Eight days later General Lee surrendered at Appomattox Court House.' },
    ],
  },
};
