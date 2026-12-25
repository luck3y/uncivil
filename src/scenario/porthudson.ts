// The first assault on Port Hudson, May 27, 1863
//
// One tile is very roughly 300 yards. North is up. Port Hudson stands on a bluff over the
// Mississippi, which runs down the left side of the map. A line of earthworks closes it off on the
// land side: ravines and woods in the north, open fields and a ditch in the east.
//
// General Banks ordered his army to attack "at the earliest hour practicable", and left it to each
// general to say when that was. So the attack came in three pieces. The orders of the units below
// (`untilTurn`) follow that when the computer plays; a player may do better.
//
// The siege that followed, with a second assault on June 14, is left out.
//
// Dialog is dramatized. The real words in it:
//   Banks: "at the earliest hour practicable" (his order, which said "commence at the earliest hour practicable")
//   Gardner: "My duty requires me to defend this position, and therefore I decline to surrender" (his
//     answer of June 13, used here in the ending, as the narrator says)
//   The narrator's words from Captain Wilkinson, in the ending: "fought & acted superbly" (a letter home)
// That Cailloux gave his orders in English and in French, that Banks threatened to relieve Sherman, and
// that Miles's men had three rifles each is all recorded. Everything else said here is made up.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=creek  F=ford  B=bridge  w=river
//              W=earthworks  *=Port Hudson and Commissary Hill

import type { GameState, Scenario, Side } from '../engine/types';
import { PORT_HUDSON_HISTORY } from './porthudsonHistory';

const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const alive = (s: GameState, id: string) => s.units.some((u) => u.id === id);
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
/** Sherman and Augur wait in front of the east side, and shell it, until they are told again. */
const until = (x: number, y: number, untilTurn: number) => ({ kind: 'defend' as const, x, y, radius: 0, untilTurn });

export const PORT_HUDSON: Scenario = {
  id: 'port-hudson-1863',
  title: 'Port Hudson',
  date: 'May 27, 1863',
  blurb:
    'Vicksburg has a little brother. The Confederate fortress of Port Hudson, a hundred miles down the Mississippi in Louisiana, holds the other end of the last piece of river that the South still owns. ' +
    'The Union Maj. Gen. Nathaniel Banks has four men for every one inside, and has told his generals to attack as soon as each of them is ready. Among them are the first black regiments to go into a great battle for the Union.',
  history: PORT_HUDSON_HISTORY,
  terrainNames: { river: 'Little Sandy Creek', ford: 'Ford', fort: 'Breastworks', hill: 'Ridge', water: 'Mississippi River', bridge: 'Pontoon bridge', rail: 'Railroad' },
  width: 22,
  height: 15,
  map: [
    'wwwf.=.f..f.f..f.=f.f.',
    'wwwf.=f..f.f.f..f=.f..',
    'www..=.f.ff..f.f.=..f.',
    'www~~B~~F~~F~~.f.=..f.',
    'www.f=fh.f.ff.f..=.f.f',
    'www.WWWWWWWWWWf..=..f.',
    'www..=..h*..h.Wf.=f...',
    'www..=...=..h.W===...f',
    'www..*########W#######',
    'www.h=..o....hW..=..f.',
    'wwwh.=.f......W.f=....',
    'wwww.=....f..hW..=.f..',
    'wwwwwWWWWWWWWWWf.=====',
    'wwwwwwf..f..f...f..f..',
    'wwwwwwwf..f...f...f..f',
  ],
  labels: [
    { text: 'Port Hudson', aka: ['the town'], x: 4.5, y: 7.4, area: [[5, 8, 5, 8]] },
    { text: 'Commissary Hill', aka: ['that hill'], x: 9.5, y: 6.9, area: [[8, 6, 9, 6]] },
    { text: 'Fort Desperate', x: 12, y: 6.1, area: [[12, 5, 13, 5]] },
    { text: 'The bull pen', x: 10, y: 4.5, area: [[10, 5, 11, 5]] },
    { text: 'Telegraph Road', x: 4.5, y: 1.4, area: [[5, 0, 5, 4]] },
    { text: "Slaughter's field", aka: ['the open field'], x: 16, y: 8.9, area: [[15, 9, 17, 11]] },
    { text: 'Mississippi River', x: 1, y: 5.5, area: [[0, 0, 2, 14]] },
    { text: 'to Clinton', x: 20.3, y: 7.4 },
    { text: 'to Baton Rouge', x: 20, y: 11.4 },
  ],
  firstSide: 'union',
  turnLimit: 14,
  turnLimitWinner: 'confederate',
  nights: [14],
  nightfall: 'The walls of Port Hudson held. The assault is over, and the siege begins.',
  routThreshold: { union: 0.18, confederate: 0.2 },
  objectives: [
    { id: 'commissary', name: 'Commissary Hill', x: 9, y: 6, owner: 'confederate', capturedBy: 'union' },
    { id: 'town', name: 'Port Hudson', x: 5, y: 8, owner: 'confederate', capturedBy: 'union' },
  ],
  // the sick in the hospital had left their rifles behind, and Colonel Miles handed them out
  rifles: ['c_brand', 'c_whiteside', 'c_chinn'],
  aground: ['u_mortars'],
  mortars: ['u_mortars'],

  units: [
    // ---- Union, north: Weitzel's wing ----
    { id: 'u_thomas', side: 'union', type: 'infantry', name: "Weitzel's Brigade (Thomas)", leader: 'Col. Stephen Thomas', x: 9, y: 2, hp: 81 },
    { id: 'u_vanzandt', side: 'union', type: 'infantry', name: "Dwight's Brigade (Van Zandt)", leader: 'Col. Jacob Van Zandt', x: 10, y: 1, hp: 81 },
    { id: 'u_fearing', side: 'union', type: 'infantry', name: "Paine's 2nd Brigade (Fearing)", leader: 'Col. Hawkes Fearing', x: 7, y: 2, hp: 81 },
    { id: 'u_gooding', side: 'union', type: 'infantry', name: "Paine's 3rd Brigade (Gooding)", leader: 'Col. Oliver Gooding', x: 8, y: 1, hp: 72 },
    { id: 'u_duryea', side: 'union', type: 'artillery', name: "Weitzel's Guns (Duryea)", leader: 'Capt. Richard Duryea', x: 8, y: 2, hp: 81 },
    // ---- Union: the Louisiana Native Guards ----
    { id: 'u_guard1', side: 'union', type: 'infantry', name: '1st Louisiana Native Guards', leader: 'Lt. Col. Chauncey Bassett', x: 5, y: 1, hp: 63, order: until(5, 1, 3) },
    { id: 'u_guard3', side: 'union', type: 'infantry', name: '3rd Louisiana Native Guards', leader: 'Col. John Nelson', x: 5, y: 0, hp: 63, order: until(5, 0, 3) },
    // ---- Union, northeast: Grover ----
    { id: 'u_birge', side: 'union', type: 'infantry', name: "Grover's 3rd Brigade (Birge)", leader: 'Col. Henry Birge', x: 13, y: 2, hp: 81 },
    { id: 'u_kimball', side: 'union', type: 'infantry', name: "Grover's 2nd Brigade (Kimball)", leader: 'Col. William Kimball', x: 15, y: 2, hp: 81 },
    { id: 'u_closson', side: 'union', type: 'artillery', name: "Grover's Guns (Closson)", leader: 'Capt. Henry Closson', x: 14, y: 2, hp: 81 },
    // ---- Union, east: Augur ----
    { id: 'u_chapin', side: 'union', type: 'infantry', name: "Augur's 1st Brigade (Chapin)", leader: 'Col. Edward Chapin', x: 18, y: 7, hp: 81, order: until(18, 7, 6) },
    { id: 'u_dudley', side: 'union', type: 'infantry', name: "Augur's 3rd Brigade (Dudley)", leader: 'Col. Nathan Dudley', x: 18, y: 6, hp: 81, order: until(18, 6, 6) },
    { id: 'u_bainbridge', side: 'union', type: 'artillery', name: "Augur's Guns (Bainbridge)", leader: 'Capt. Edmund Bainbridge', x: 17, y: 7, hp: 81, order: until(17, 7, 6) },
    { id: 'u_obrien', side: 'union', type: 'engineer', name: 'Storming Party (O\'Brien)', leader: 'Lt. Col. James O\'Brien', x: 19, y: 7, hp: 48, order: until(19, 7, 6) },
    // ---- Union, southeast: T. W. Sherman ----
    { id: 'u_dow', side: 'union', type: 'infantry', name: "Sherman's 1st Brigade (Dow)", leader: 'Brig. Gen. Neal Dow', x: 18, y: 10, hp: 81, order: until(18, 10, 6) },
    { id: 'u_nickerson', side: 'union', type: 'infantry', name: "Sherman's 3rd Brigade (Nickerson)", leader: 'Brig. Gen. Frank Nickerson', x: 18, y: 11, hp: 81, order: until(18, 11, 6) },
    { id: 'u_barnes', side: 'union', type: 'artillery', name: "Sherman's Guns (Barnes)", leader: 'Capt. James Barnes', x: 17, y: 10, hp: 81, order: until(17, 10, 6) },
    { id: 'u_keith', side: 'union', type: 'artillery', name: '1st Indiana Heavy Artillery (Keith)', leader: 'Col. John Keith', x: 16, y: 12, hp: 81, order: until(16, 12, 14) },
    { id: 'u_grierson', side: 'union', type: 'cavalry', name: "Grierson's Cavalry", leader: 'Col. Benjamin Grierson', x: 20, y: 5, hp: 63, order: { kind: 'defend', x: 19, y: 6, radius: 2 } },
    // ---- Union: the fleet, above and below the town ----
    { id: 'u_hartford', side: 'union', type: 'gunboat', name: 'USS Hartford', leader: 'Rear Adm. David Farragut', x: 1, y: 0, hp: 65, order: hold(1, 2, 2) },
    { id: 'u_richmond', side: 'union', type: 'gunboat', name: 'USS Richmond', leader: 'Capt. James Alden', x: 3, y: 13, hp: 65, order: hold(2, 12, 2) },
    { id: 'u_mortars', side: 'union', type: 'gunboat', name: 'Mortar Schooners', leader: 'Lower fleet', x: 5, y: 14, hp: 55 },

    // ---- Confederate, left wing: Steedman ----
    { id: 'c_shelby', side: 'confederate', type: 'infantry', name: '39th Mississippi (Shelby)', leader: 'Col. William Shelby', x: 5, y: 5, hp: 85, order: hold(5, 5) },
    { id: 'c_wingfield', side: 'confederate', type: 'infantry', name: '9th Louisiana Rangers (Wingfield)', leader: 'Lt. Col. James Wingfield', x: 6, y: 5, hp: 65, order: hold(6, 5, 1) },
    { id: 'c_locke', side: 'confederate', type: 'infantry', name: '1st Alabama (Locke)', leader: 'Lt. Col. Michael Locke', x: 8, y: 5, hp: 95, order: hold(8, 5, 1) },
    { id: 'c_lyles', side: 'confederate', type: 'infantry', name: 'Arkansas Regiments (Lyles)', leader: 'Col. Oliver Lyles', x: 10, y: 5, hp: 95, order: hold(10, 5) },
    { id: 'c_johnson', side: 'confederate', type: 'infantry', name: '15th Arkansas (Johnson)', leader: 'Col. Benjamin Johnson', x: 12, y: 5, hp: 95, order: hold(12, 5) },
    { id: 'c_vaughan', side: 'confederate', type: 'infantry', name: '10th Arkansas (Vaughan)', leader: 'Lt. Col. E. L. Vaughan', x: 5, y: 8, hp: 85, order: hold(5, 8, 1) },
    { id: 'c_herod', side: 'confederate', type: 'artillery', name: 'Commissary Hill Battery (Herod)', leader: 'Capt. Andrew Herod', x: 8, y: 6, hp: 95, order: hold(8, 6) },
    // ---- Confederate, center: Beall ----
    { id: 'c_provence', side: 'confederate', type: 'infantry', name: '16th Arkansas (Provence)', leader: 'Col. David Provence', x: 14, y: 6, hp: 95, order: hold(14, 6, 1) },
    { id: 'c_edwards', side: 'confederate', type: 'infantry', name: '49th Alabama (Edwards)', leader: 'Col. Jeptha Edwards', x: 14, y: 7, hp: 95, order: hold(14, 7) },
    { id: 'c_reid', side: 'confederate', type: 'infantry', name: '12th Arkansas (Reid)', leader: 'Col. Thomas Reid', x: 14, y: 8, hp: 85, order: hold(14, 8, 1) },
    { id: 'c_abbay', side: 'confederate', type: 'artillery', name: '1st Mississippi Light Artillery (Abbay)', leader: 'Capt. George Abbay', x: 13, y: 7, hp: 95, order: hold(13, 7) },
    // ---- Confederate, right wing: Miles ----
    { id: 'c_whiteside', side: 'confederate', type: 'infantry', name: "Maxey's Battalion (Whiteside)", leader: 'Col. S. A. Whiteside', x: 14, y: 9, hp: 85, order: hold(14, 9) },
    { id: 'c_brand', side: 'confederate', type: 'infantry', name: "Miles's Louisiana Legion (Brand)", leader: 'Lt. Col. Frederick Brand', x: 14, y: 10, hp: 85, order: hold(14, 10) },
    { id: 'c_chinn', side: 'confederate', type: 'infantry', name: '9th Louisiana Battalion (Chinn)', leader: 'Capt. Bolling Chinn', x: 14, y: 11, hp: 75, order: hold(14, 11) },
    { id: 'c_boone', side: 'confederate', type: 'artillery', name: "Boone's Battery (scrap iron)", leader: 'Capt. Richard Boone', x: 13, y: 9, hp: 95, order: hold(13, 9) },
    // ---- Confederate: the river batteries ----
    { id: 'c_demoralizer', side: 'confederate', type: 'artillery', name: 'Battery 4 (the Demoralizer)', leader: 'Lt. Col. Paul de Gournay', x: 4, y: 6, hp: 95, order: hold(4, 6) },
    { id: 'c_river', side: 'confederate', type: 'artillery', name: 'River Batteries (Merchant)', leader: 'Maj. Anderson Merchant', x: 4, y: 9, hp: 85, order: hold(4, 9) },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: '1st Louisiana Engineers', leader: 'Col. Justin Hodge', x: 7, y: 1, hp: 55 },
  ],

  reinforcements: [
    {
      turn: 8, side: 'confederate',
      units: [
        { id: 'c_logan', side: 'confederate', type: 'cavalry', name: "Logan's Cavalry", leader: 'Col. John Logan', x: 21, y: 2, hp: 85, order: { kind: 'defend', x: 17, y: 4, radius: 2 } },
      ],
    },
  ],

  characters: [
    { id: 'banks', name: 'Nathaniel P. Banks', title: 'Maj. Gen., Army of the Gulf', side: 'union', at: { x: 21, y: 7 } },
    { id: 'weitzel', name: 'Godfrey Weitzel', title: 'Brig. Gen., the right wing', side: 'union', units: ['u_thomas', 'u_fearing', 'u_gooding', 'u_duryea'] },
    { id: 'dwight', name: 'William Dwight', title: 'Brig. Gen., on the far right', side: 'union', units: ['u_vanzandt', 'u_guard3'] },
    { id: 'cailloux', name: 'André Cailloux', title: 'Capt., 1st Louisiana Native Guards', side: 'union', units: ['u_guard1'] },
    { id: 'grover', name: 'Cuvier Grover', title: 'Brig. Gen., 4th Division', side: 'union', units: ['u_birge', 'u_kimball', 'u_closson'] },
    { id: 'augur', name: 'Christopher C. Augur', title: 'Maj. Gen., 1st Division', side: 'union', units: ['u_chapin', 'u_dudley', 'u_bainbridge', 'u_obrien'] },
    { id: 'twsherman', name: 'Thomas W. Sherman', title: 'Brig. Gen., 2nd Division', side: 'union', units: ['u_nickerson', 'u_barnes', 'u_keith'] },
    { id: 'dow', name: 'Neal Dow', title: 'Brig. Gen., 2nd Division', side: 'union', units: ['u_dow'] },
    { id: 'grierson', name: 'Benjamin Grierson', title: 'Col., the cavalry', side: 'union', units: ['u_grierson'] },
    { id: 'farragut', name: 'David G. Farragut', title: 'Rear Adm., commanding the fleet', side: 'union', units: ['u_hartford', 'u_richmond', 'u_mortars'] },
    { id: 'gardner', name: 'Franklin Gardner', title: 'Maj. Gen., commanding Port Hudson', side: 'confederate', units: ['c_demoralizer', 'c_river', 'c_logan'], at: { x: 9, y: 9 } },
    { id: 'igwsteedman', name: 'Isaiah G. W. Steedman', title: 'Col., the left wing', side: 'confederate', units: ['c_shelby', 'c_wingfield', 'c_locke', 'c_lyles', 'c_johnson', 'c_vaughan', 'c_herod'] },
    { id: 'beall', name: 'William N. R. Beall', title: 'Brig. Gen., the center', side: 'confederate', units: ['c_provence', 'c_edwards', 'c_reid', 'c_abbay'] },
    { id: 'wrmiles', name: 'William R. Miles', title: 'Col., the right wing', side: 'confederate', units: ['c_brand', 'c_whiteside', 'c_chinn', 'c_boone'] },
    { id: 'narrator', name: 'May 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Nathaniel Banks. Your army has Port Hudson shut in on every side, and you have more men than it has cartridges, or so you are told.",
      'The divisions of Brig. Gen. Godfrey Weitzel and Brig. Gen. Cuvier Grover are at the top of the map, in the ravines. Maj. Gen. Christopher Augur\'s and Brig. Gen. Thomas Sherman\'s are on the right, in front of an open field.',
      'In the real battle they attacked hours apart, and the Confederates had time to walk from one attack to the next. Attack with all of them at once.',
      "Col. William Miles's Confederates, at the bottom right of the enemy line, have three loaded rifles each. They fire back at full strength, however hard you hit them. Shell them from afar first.",
      "The mortar boats in the river can fire 7 tiles, but cannot move. Rear Adm. David Farragut's ships can fire over the river bank.",
      'VICTORY: If you capture Commissary Hill or the town of Port Hudson with infantry (it takes two or more turns), or if you reduce the Confederate garrison below 20% of its strength, then you have won.',
      'DEFEAT: If you fail to win within 14 turns, or if your army falls below 18% of its strength, then you will lose.',
    ],
    confederate: [
      'You are Maj. Gen. Franklin Gardner, and you defend Port Hudson. The Mississippi is behind you, on the left of the map, and it is full of Yankees too.',
      'Your walls of earth are strong on the right side. At the top of the map they were finished yesterday, mostly.',
      'The enemy will not come everywhere at once. Move men from the quiet side to the loud one, and back.',
      "Col. William Miles's three units, at the bottom right corner, have three loaded rifles for every man, and fire back at full strength.",
      "Col. John Logan's cavalry is outside. It arrives on turn 8, behind the enemy.",
      'VICTORY: If you still hold Commissary Hill and the town of Port Hudson after 14 turns, or if you reduce the Union army below 18% of its strength, then you have won.',
      'DEFEAT: If you lose Commissary Hill or the town, or if your garrison falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'banks', text: 'Each of you will attack Port Hudson at the earliest hour practicable, gentlemen.' },
        { speaker: 'weitzel', text: 'That is now, then, General Banks. My division attacks from the north.' },
        { speaker: 'twsherman', text: 'That is after lunch, then. My division attacks from the east.' },
        { speaker: 'gardner', text: 'I am a New Yorker, gentlemen, and used to crowds. Stay behind the walls of Port Hudson, and let the Yankees come.', places: ['Port Hudson'] },
      ],
    },
    {
      id: 'ravines',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'weitzel', text: 'My map says that there are woods north of Port Hudson. It does not say that the trees have been cut down, or that they lie on the sides of a hole.', places: ['The bull pen'] },
        { speaker: 'grover', text: 'I can hear your men in those ravines, General Weitzel, but I cannot see them. My division will come toward the noise.', to: 'weitzel' },
      ],
    },
    {
      id: 'desperate',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: [
        { speaker: 'igwsteedman', text: 'The 15th Arkansas is holding the ridge at the northern corner, General Gardner, by the mill that grinds our corn. They have begun to call it Fort Desperate.', to: 'gardner', places: ['Fort Desperate'] },
        { speaker: 'gardner', text: 'Then hold it, Colonel Steedman. That mill is the only cook I have left.', to: 'igwsteedman' },
      ],
    },
    {
      id: 'guards',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4 && alive(s, 'u_guard1'),
      lines: [
        { speaker: 'dwight', text: 'Send in the Louisiana Native Guards, the black regiments, down the Telegraph Road. It is the only thing we have not tried.', places: ['Telegraph Road'] },
        { speaker: 'narrator', text: 'Captain André Cailloux of the Native Guards was born a slave in Louisiana. He became a cigar maker, a boxer, and a captain in the Union army. Many in Washington have been asking whether black soldiers will fight.' },
        { speaker: 'cailloux', text: 'Steady, men! Steady! En avant, mes enfants! Suivez-moi!' },
      ],
    },
    {
      id: 'cailloux_falls',
      trigger: 'afterAction',
      when: (s) => s.turn >= 4 && !alive(s, 'u_guard1'),
      lines: [
        { speaker: 'narrator', text: 'In the real battle a bullet broke Captain Cailloux\'s arm, and he went on, calling to his men in English and in French, until a shell killed him. When he was buried in New Orleans, thousands stood along the streets.' },
      ],
    },
    {
      id: 'lunch',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'banks', text: 'I have listened all morning for your division to attack, General Sherman. I find you in your tent.', to: 'twsherman' },
        { speaker: 'twsherman', text: 'You asked for the earliest hour practicable, General Banks. It has been a very impracticable morning.', to: 'banks' },
        { speaker: 'banks', text: 'Attack over Slaughter\'s field now, General Sherman, or I will find somebody who will.', to: 'twsherman', places: ["Slaughter's field"] },
      ],
    },
    {
      id: 'dow_rides',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7 && alive(s, 'u_dow'),
      lines: [
        { speaker: 'dow', text: 'I closed every saloon in the state of Maine. I believe that my brigade can manage a ditch.' },
        { speaker: 'augur', text: 'Volunteers with planks, poles and cotton bags to the front! You fill the ditch in front of the Confederate wall, and the rest of us run over it. That is the whole plan.' },
      ],
    },
    {
      id: 'three_rifles',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'wrmiles', text: 'My men on this side of Port Hudson have three rifles each, General Gardner, all loaded. The gentlemen in the hospital will not be needing theirs today.' },
        { speaker: 'gardner', text: 'And what have you loaded the cannon with, Colonel Miles?', to: 'wrmiles' },
        { speaker: 'wrmiles', text: 'Broken chain, spikes, and about four feet of the railroad to Clinton, General. It was not running anyway.', to: 'gardner' },
      ],
    },
    {
      id: 'logan',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'gardner', text: "That dust behind the Yankees is Colonel Logan's cavalry, come to help us. He is outside Port Hudson, the lucky man." },
        { speaker: 'grierson', text: 'A horse kicked me in the head when I was eight, and I have not trusted one since. Naturally the army gave me seventeen hundred of them. Mount up, and stop that rebel cavalry!' },
      ],
    },
    {
      id: 'walking',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'beall', text: 'My Arkansas men fought on the north side of Port Hudson this morning, General Gardner, and on the east side this afternoon. They ask if there is a west side.', to: 'gardner' },
        { speaker: 'gardner', text: 'There is, General Beall. It has Admiral Farragut\'s ships in it.', to: 'beall' },
      ],
    },
    {
      id: 'white_flag',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 13,
      lines: [
        { speaker: 'narrator', text: 'Late in the afternoon a Union colonel from New York, lying in front of the Confederate wall with what is left of his men, has somebody hold up a white flag, to bring in the wounded.' },
        { speaker: 'banks', text: 'We have one more hour of daylight. One more attack, along the whole line.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 5 && left(s, 'union') < 0.55,
      lines: [
        { speaker: 'grover', text: 'I have sent my regiments up the same hill one after the other, General Weitzel. I have run out of other ideas, and nearly out of regiments.', to: 'weitzel' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.55,
      lines: [
        { speaker: 'gardner', text: 'We have lost half of the garrison, General Beall. Anyone in the hospital who can stand may come and lean on the wall.', to: 'beall' },
      ],
    },
  ],

  // Ullmann's regiments were really there, but were not sent into the assault. Gregg's brigade had really left Port Hudson for Mississippi in May.
  edge: {
    union: {
      text: "Because Vicksburg has fallen, nobody is coming to help Port Hudson, and General Banks need not watch his back: General Daniel Ullmann's new black regiments join the attack.",
      unit: { id: 'u_ullmann', side: 'union', type: 'infantry', name: "Ullmann's Corps d'Afrique", leader: 'Brig. Gen. Daniel Ullmann', x: 6, y: 0, hp: 65 },
    },
    confederate: {
      text: "Because the line held at Vicksburg, General Johnston can spare what Port Hudson once lent him: General John Gregg's brigade is in Port Hudson again.",
      unit: { id: 'c_jgregg', side: 'confederate', type: 'infantry', name: "Gregg's Brigade", leader: 'Brig. Gen. John Gregg', x: 11, y: 7, hp: 85, order: { kind: 'defend', x: 10, y: 6, radius: 2 } },
    },
  },

  outro: {
    union: [
      { speaker: 'banks', text: 'Port Hudson is ours! Telegraph Washington. Telegraph the newspapers first.', places: ['Port Hudson'] },
      { speaker: 'gardner', text: 'I asked Vicksburg to send me biscuits, General Banks. I see that they have sent you instead.', to: 'banks' },
      { speaker: 'narrator', text: 'In the real battle this attack failed, and Port Hudson held out until July. Then steamboats could go from St. Louis to New Orleans again, for the first time in two years. As for the Native Guards, an officer writes home that they "fought & acted superbly."' },
    ],
    confederate: [
      { speaker: 'narrator', text: 'As in the real battle, the Union attack has failed. General Banks begins a siege, and in June he asks General Gardner to surrender Port Hudson.' },
      { speaker: 'gardner', text: 'My duty requires me to defend this position, and therefore I decline to surrender.', to: 'banks' },
      { speaker: 'narrator', text: 'The garrison held out for 48 days, and ate the mules. As for the Native Guards, a white officer wrote home that they "fought & acted superbly." After that, people asked less often whether black soldiers would fight.' },
    ],
  },
};
