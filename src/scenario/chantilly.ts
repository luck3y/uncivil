// Battle of Chantilly, or Ox Hill, September 1, 1862
//
// One tile is roughly 100 yards, and north is up, except that the Warrenton Pike at the bottom is really two miles to the south. A
// Union unit is a regiment, or a brigade in the last two arrivals. A Confederate one is a brigade, and after a month of marching and three days of
// battle, not much larger. Pope's beaten army was going back to Washington along the pike. Stonewall Jackson came around the north of it to cut the
// road. Isaac Stevens, with a few regiments, attacked him to stop him, and then Philip Kearny came to help Stevens.
//
// A thunderstorm broke over the battle. The rain ruined the cartridges and the men used bayonets, so from turn 4 the game has a new
// rule (`storm`): fire from a distance, and fire back at an attacker, does less damage.
//
// Real, or told by those who were there: Stevens's words to the color bearer's "For God's sake, General, don't take the colors!"
// (he took them), "I can't attend to you now, Hazard. Corporal Thompson, see to my boy", and "Follow your General!"; Kearny's
// "The Rebel bullet that can kill me has not yet been molded", and A. P. Hill's words over him. Jackson's answer about the wet
// ammunition is an old story, told of more than one battle and more than one officer. He really was asleep under a tree. The rest is made up.
//
// Both generals were killed within an hour or so of each other. There are jokes here about the weather, and about Pope.
//
// Main sources: Wikipedia's "Battle of Chantilly", "Isaac Stevens", "Philip Kearny", "Hazard Stevens" and the orders of battle for Second Bull Run,
// which was fought two days earlier by the same regiments. Jackson did arrest A. P. Hill, three days later.
//
// Map legend:  .=fields  ==road  f=woods  s=unfinished railroad  o=farm

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { CHANTILLY_HISTORY } from './chantillyHistory';

const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

const at = (x: number, y: number, radius: number, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
const ATTACK: AIOrder = { kind: 'attack' };
const OX_ROAD = { x: 14, y: 10 };
/** Make for the Ox Road, and stay near it. */
const road = (radius: number): AIOrder => at(OX_ROAD.x, OX_ROAD.y, radius);

export const CHANTILLY: Scenario = {
  id: 'chantilly-1862',
  title: 'Chantilly',
  date: 'September 1, 1862',
  blurb:
    "General Pope's Union army has lost the second battle of Bull Run, and is going home to Washington along the Warrenton Pike. The Confederate general Stonewall Jackson has marched around it to close the road. " +
    'The only troops in the way are a few regiments under General Isaac Stevens, and he does not mean to wait for more. There is a very large black cloud over Ox Hill.',
  history: CHANTILLY_HISTORY,
  terrainNames: { lane: 'Unfinished railroad', house: 'Farm' },
  width: 22,
  height: 15,
  map: [
    'ff.f..ff.f..f.f.ff..f.',
    '======f.f.ff..f..f.f.f',
    '.f..f===========..f..f',
    'f.f..f..f..f.f========',
    '.ff.ff.f.ff.f.=..f..f.',
    'ffff.ffff.ffff=.ff..f.',
    'f.fff.fff.ff..=f..f..f',
    '..f...........=..f..f.',
    '.f............=.....f.',
    'f......o......=..f...f',
    '..f.......f...=f...f..',
    'f..f.f..f..f..=..f..f.',
    '..f.sssssss.f.=.f...f.',
    'f...f..f.....f=..f..ff',
    '======================',
  ],
  labels: [
    { text: 'Little River Turnpike', aka: ['the turnpike'], x: 9.6, y: 1.6, area: [[0, 1, 21, 3, '=']] },
    { text: 'Ox Hill', aka: ['the hill', 'the woods'], x: 7, y: 4.6, area: [[2, 4, 13, 6]] },
    { text: 'The cornfield', aka: ['the corn', 'the field'], x: 10.6, y: 8.2, area: [[6, 7, 13, 9, '.']] },
    { text: 'Reid farm', x: 7, y: 9.6, area: [[7, 9, 7, 9]] },
    { text: 'Ox Road', x: 15.4, y: 9.4, area: [[14, 4, 14, 13, '=']] },
    { text: 'Unfinished railroad', aka: ['the railroad'], x: 7, y: 12.6, area: [[4, 12, 10, 12]] },
    { text: 'Warrenton Pike', aka: ['the pike'], x: 17.6, y: 13.6, area: [[0, 14, 21, 14]] },
  ],
  firstSide: 'union',
  turnLimit: 11,
  turnLimitWinner: 'union',
  nights: [11],
  routThreshold: { union: 0.1, confederate: 0.1 },
  objectives: [],
  contest: { ...OX_ROAD, name: 'The Ox Road' },
  storm: { from: 4, cut: 0.4 },
  nightfall: 'It is dark, and it is still raining. Whoever is on the Ox Road will be on the Warrenton Pike by breakfast.',

  units: [
    // ---- Union: Stevens's division, up from the pike ----
    { id: 'u_79ny', side: 'union', type: 'infantry', name: '79th New York (Highlanders)', leader: 'Lt. Col. David Morrison', x: 9, y: 9, hp: 67, order: at(10, 7, 2, 7) },
    { id: 'u_28ma', side: 'union', type: 'infantry', name: '28th Massachusetts', leader: 'Capt. Andrew Caraher', x: 10, y: 9, hp: 72, order: at(9, 8, 2, 7) },
    { id: 'u_50pa', side: 'union', type: 'infantry', name: '50th Pennsylvania', leader: 'Maj. Edward Overton', x: 12, y: 9, hp: 67, order: at(12, 8, 2, 8) },
    { id: 'u_8mi', side: 'union', type: 'infantry', name: '8th Michigan', leader: 'Lt. Col. Frank Graves', x: 11, y: 10, hp: 58, order: at(12, 9, 2, 8) },
    { id: 'u_100pa', side: 'union', type: 'infantry', name: '100th Pennsylvania (Roundheads)', leader: 'Capt. James Cornelius', x: 9, y: 10, hp: 63, order: at(8, 9, 2, 8) },
    { id: 'u_46ny', side: 'union', type: 'infantry', name: '46th New York', leader: 'Maj. Julius Parcus', x: 12, y: 11, hp: 54, order: road(2) },
    { id: 'u_benjamin', side: 'union', type: 'artillery', name: "Benjamin's Battery", leader: 'Lt. Samuel Benjamin', x: 13, y: 10, hp: 72, order: at(12, 10, 1) },

    // ---- Confederate: Ewell's old division, under Lawton, and the first of A. P. Hill's ----
    { id: 'c_hays', side: 'confederate', type: 'infantry', name: "Hays's Louisianans (Strong)", leader: 'Col. Henry Strong', x: 10, y: 5, hp: 68, order: ATTACK },
    { id: 'c_trimble', side: 'confederate', type: 'infantry', name: "Trimble's Brigade (Brown)", leader: 'Capt. William Brown', x: 12, y: 5, hp: 68, order: road(3) },
    { id: 'c_lawton', side: 'confederate', type: 'infantry', name: "Lawton's Georgians (Douglass)", leader: 'Col. Marcellus Douglass', x: 13, y: 4, hp: 78, order: road(2) },
    { id: 'c_early', side: 'confederate', type: 'infantry', name: "Early's Virginians", leader: 'Brig. Gen. Jubal Early', x: 11, y: 4, hp: 84, order: road(2) },
    { id: 'c_branch', side: 'confederate', type: 'infantry', name: "Branch's North Carolinians", leader: 'Brig. Gen. Lawrence Branch', x: 5, y: 6, hp: 78, order: ATTACK },
    { id: 'c_field', side: 'confederate', type: 'infantry', name: "Field's Virginians (Brockenbrough)", leader: 'Col. John Brockenbrough', x: 7, y: 5, hp: 68, order: ATTACK },
    // ---- both armies: the ambulances ----
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ninth Corps Ambulances', leader: 'Surgeons of the corps', x: 10, y: 11, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: "Jackson's Infirmary Corps", leader: 'Surg. Hunter McGuire', x: 10, y: 3, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_21ma', side: 'union', type: 'infantry', name: '21st Massachusetts', leader: 'Col. William Clark', x: 14, y: 14, hp: 67, order: road(2) },
        { id: 'u_51ny', side: 'union', type: 'infantry', name: '51st New York', leader: 'Lt. Col. Robert Potter', x: 13, y: 14, hp: 72, order: at(12, 12, 2) },
        { id: 'u_51pa', side: 'union', type: 'infantry', name: '51st Pennsylvania', leader: 'Col. John Hartranft', x: 15, y: 14, hp: 72, order: road(1) },
      ],
    },
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_1ny', side: 'union', type: 'infantry', name: '1st New York', leader: 'Capt. Joseph Yeamans', x: 11, y: 14, hp: 63, order: at(9, 9, 3) },
        { id: 'u_38ny', side: 'union', type: 'infantry', name: '38th and 101st New York', leader: 'Col. J. H. Hobart Ward', x: 10, y: 14, hp: 72, order: at(8, 9, 3) },
        { id: 'u_40ny', side: 'union', type: 'infantry', name: '40th New York', leader: 'Col. Thomas Egan', x: 9, y: 14, hp: 67, order: at(7, 10, 3) },
        { id: 'u_4me', side: 'union', type: 'infantry', name: '3rd and 4th Maine', leader: 'Col. Elijah Walker', x: 12, y: 14, hp: 72, order: at(10, 10, 3) },
        { id: 'u_randolph', side: 'union', type: 'artillery', name: "Randolph's Battery", leader: 'Capt. George Randolph', x: 14, y: 14, hp: 67, order: at(10, 11, 1) },
      ],
    },
    {
      turn: 7, side: 'union',
      units: [
        { id: 'u_robinson', side: 'union', type: 'infantry', name: "Robinson's Brigade", leader: 'Brig. Gen. John Robinson', x: 10, y: 14, hp: 72, order: at(9, 11, 3) },
        { id: 'u_poe', side: 'union', type: 'infantry', name: "Poe's Brigade", leader: 'Col. Orlando Poe', x: 12, y: 14, hp: 72, order: road(2) },
      ],
    },
    {
      turn: 2, side: 'confederate',
      units: [
        { id: 'c_gregg', side: 'confederate', type: 'infantry', name: "Gregg's South Carolinians", leader: 'Brig. Gen. Maxcy Gregg', x: 0, y: 1, hp: 68, order: ATTACK },
        { id: 'c_thomas', side: 'confederate', type: 'infantry', name: "Thomas's Georgians", leader: 'Col. Edward Thomas', x: 1, y: 1, hp: 78, order: ATTACK },
      ],
    },
    {
      turn: 3, side: 'confederate',
      units: [
        { id: 'c_pender', side: 'confederate', type: 'infantry', name: "Pender's North Carolinians", leader: 'Brig. Gen. Dorsey Pender', x: 0, y: 1, hp: 78, order: road(2) },
        { id: 'c_archer', side: 'confederate', type: 'infantry', name: "Archer's Tennesseans", leader: 'Brig. Gen. James Archer', x: 1, y: 1, hp: 68, order: ATTACK },
        { id: 'c_pelham', side: 'confederate', type: 'horse', name: "Stuart's Horse Artillery (Pelham)", leader: 'Capt. John Pelham', x: 2, y: 1, hp: 63, order: at(14, 6, 2) },
      ],
    },
    {
      turn: 5, side: 'confederate',
      units: [
        { id: 'c_starke', side: 'confederate', type: 'infantry', name: "Jackson's Old Division (Starke)", leader: 'Brig. Gen. William Starke', x: 0, y: 1, hp: 94, order: road(2) },
        { id: 'c_grigsby', side: 'confederate', type: 'infantry', name: 'Stonewall Brigade (Grigsby)', leader: 'Col. Andrew Grigsby', x: 1, y: 1, hp: 63, order: road(3) },
      ],
    },
    {
      turn: 8, side: 'confederate',
      units: [
        { id: 'c_gtanderson', side: 'confederate', type: 'infantry', name: "Longstreet's Advance (Anderson)", leader: 'Col. George T. Anderson', x: 0, y: 1, hp: 88, order: road(2) },
      ],
    },
  ],

  characters: [
    { id: 'pope', name: 'John Pope', title: 'Maj. Gen., Army of Virginia', side: 'union' },
    { id: 'isstevens', name: 'Isaac I. Stevens', title: 'Brig. Gen., First Division, IX Corps', side: 'union', units: ['u_79ny', 'u_28ma', 'u_50pa', 'u_8mi', 'u_100pa', 'u_46ny', 'u_benjamin'] },
    { id: 'hstevens', name: 'Hazard Stevens', title: "Capt., on his father's staff", side: 'union', units: ['u_79ny'] },
    { id: 'reno', name: 'Jesse L. Reno', title: 'Maj. Gen., IX Corps', side: 'union', units: ['u_21ma', 'u_51ny', 'u_51pa'] },
    { id: 'kearny', name: 'Philip Kearny', title: 'Maj. Gen., First Division, III Corps', side: 'union', units: ['u_1ny', 'u_38ny', 'u_40ny', 'u_4me', 'u_randolph', 'u_robinson', 'u_poe'] },
    { id: 'birney', name: 'David B. Birney', title: "Brig. Gen., Kearny's 2nd Brigade", side: 'union', units: ['u_1ny', 'u_38ny', 'u_40ny', 'u_4me'] },
    { id: 'poe', name: 'Orlando M. Poe', title: "Col., Kearny's 3rd Brigade", side: 'union', units: ['u_poe'] },
    { id: 'jackson', name: 'Stonewall Jackson', title: 'Maj. Gen., left wing', side: 'confederate', at: { x: 10, y: 2 } },
    { id: 'lawton', name: 'Alexander R. Lawton', title: "Brig. Gen., Ewell's Division", side: 'confederate', units: ['c_hays', 'c_trimble', 'c_lawton', 'c_early'] },
    { id: 'early', name: 'Jubal Early', title: 'Brig. Gen., Virginians', side: 'confederate', units: ['c_early'] },
    { id: 'aphill', name: 'A. P. Hill', title: 'Maj. Gen., Light Division', side: 'confederate', units: ['c_branch', 'c_field', 'c_gregg', 'c_thomas', 'c_pender', 'c_archer'] },
    { id: 'lobranch', name: 'Lawrence O. Branch', title: 'Brig. Gen., North Carolinians', side: 'confederate', units: ['c_branch'] },
    { id: 'narrator', name: 'September 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Brig. Gen. Isaac Stevens. You command what there is between Stonewall Jackson and the Warrenton Pike, the road at the bottom of the map: your own division, which has six small regiments and one battery.',
      "The whole of Pope's army is on the Warrenton Pike behind you, with its wagons. If Jackson gets there, that army will not reach Washington.",
      'Do not wait for Jackson to find out how few you are. Maj. Gen. Jesse Reno sends three more regiments on turn 2. Maj. Gen. Philip Kearny is coming too, with one brigade on turn 4 and the rest of his division on turn 7.',
      'There is a thunderstorm coming, on turn 4. After that the powder is wet: guns do little at a distance, and men who are attacked can hardly fire back. Use the bayonet, and strike first.',
      'VICTORY: If the Confederates do not hold the Ox Road at dark (the end of turn 11), or you break their army (reduce it below 10% strength), then you have won.',
      'DEFEAT: If the Confederates hold the Ox Road at dark, or you fall below 10% strength, then Pope\'s army is cut off and you will lose.',
    ],
    confederate: [
      "You are Maj. Gen. Stonewall Jackson, and you command half of General Lee's army. Your men have marched for two days with little to eat but green corn, and have gone around General Pope's Union army without his noticing. He is noticing now.",
      "Hold the Ox Road tonight, and you will be on the Warrenton Pike in the morning, with Pope's army cut in two. There is not much in the way: a cornfield, a farm, and a small number of people who are about to attack you.",
      "Brig. Gen. Alexander Lawton's division is in the woods on the left, as your men see it, and Maj. Gen. A. P. Hill's on the right. More of Hill's brigades come on turns 2 and 3, your own old division on turn 5, and the first of Longstreet's on turn 8.",
      'A thunderstorm breaks on turn 4. After that the powder is wet: guns do little at a distance, and men who are attacked can hardly fire back. Use the bayonet, and strike first.',
      'VICTORY: If you hold the Ox Road, by the farm fields, at dark (the end of turn 11), or break the Union army (reduce it below 10% strength), then you have won.',
      'DEFEAT: If the Union holds the Ox Road at dark, or nobody does, or you fall below 10% strength, then the Union army will get away and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'pope', text: 'My headquarters are in the saddle, General Stevens, and the saddle is going to Washington. Take your division and see whose troops those are on Ox Hill.', to: 'isstevens', places: ['Ox Hill'] },
        { speaker: 'isstevens', text: 'It is Stonewall Jackson, sir. It is always Jackson.', to: 'pope' },
        { speaker: 'hstevens', text: 'The rebels have three men to our one, Father. Shall we wait for General Kearny to bring his division?', to: 'isstevens' },
        { speaker: 'isstevens', text: 'If we wait, the rebels will count us. If we attack, they will suppose that we have a reason.', to: 'hstevens' },
      ],
    },
    {
      id: 'nap',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'lawton', text: 'Where is General Jackson?', to: 'aphill' },
        { speaker: 'aphill', text: 'Asleep under that tree, with his hat over his face. He has been awake for most of August.', to: 'lawton' },
        { speaker: 'lawton', text: 'The Yankees are attacking us. Will you wake him?', to: 'aphill' },
        { speaker: 'aphill', text: 'General Jackson is looking for a reason to put me under arrest. You wake him.', to: 'lawton' },
      ],
    },
    {
      id: 'colors',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'narrator', text: 'Five men have been shot carrying the flag of the 79th New York. A sixth is lying wounded with it in the cornfield when General Stevens comes up and takes hold of the staff. "For God\'s sake, General," says the man, "don\'t take the colors!"', places: ['The cornfield'] },
        { speaker: 'hstevens', text: 'Father! I am hit!', to: 'isstevens' },
        { speaker: 'isstevens', text: "I can't attend to you now, Hazard. Corporal Thompson, see to my boy." },
        { speaker: 'isstevens', text: 'Highlanders! Follow your General!' },
      ],
    },
    {
      id: 'storm',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'narrator', text: 'General Isaac Stevens is dead, shot through the head at the edge of the woods, with the flag around him. At that moment the thunderstorm breaks. Nobody can hear the cannon any more, or see them.', places: ['Ox Hill'] },
        { speaker: 'narrator', text: 'His son Hazard will live. He gets the Medal of Honor for something else, and is one of the first two men to be sure of having stood on the top of Mount Rainier.' },
      ],
    },
    {
      id: 'wet',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'lobranch', text: 'My compliments to General Jackson, and my ammunition is wet. I ask leave to take my men out of the line.' },
        { speaker: 'jackson', text: "My compliments to General Branch. The enemy's ammunition is just as wet as his.", to: 'lobranch' },
        { speaker: 'aphill', text: 'General Jackson is awake, then.' },
      ],
    },
    {
      id: 'gap',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'birney', text: 'There is a gap at the right end of our line, General Kearny, and I do not know whose men are in that cornfield.', to: 'kearny', places: ['The cornfield'] },
        { speaker: 'kearny', text: 'I shall go and ask them.', to: 'birney' },
        { speaker: 'birney', text: 'I think that they are Rebels, sir.', to: 'kearny' },
        { speaker: 'kearny', text: 'The Rebel bullet that can kill me has not yet been molded.', to: 'birney' },
      ],
    },
    {
      id: 'kearny',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'narrator', text: 'General Philip Kearny, who lost an arm in Mexico, rides out of the rain into a Confederate regiment from Georgia, and asks whose troops they are. Then he sees, and turns his horse, and lies down along its neck. Half a dozen muskets are dry enough.' },
        { speaker: 'aphill', text: "You've killed Phil Kearny, of the Union army! He deserved a better fate than to die in the mud." },
        { speaker: 'narrator', text: "The next day General Lee sends General Kearny's body back to the Union army, under a white flag." },
      ],
    },
    {
      id: 'birney',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'poe', text: 'Where do you want my brigade, and where is General Kearny?', to: 'birney' },
        { speaker: 'birney', text: 'He rode into that cornfield, and has not come back. I command his division now, Colonel. Go in on the right.', to: 'poe' },
        { speaker: 'poe', text: 'Which way is the right, in this rain? I can see my own hat, and nothing after it.', to: 'birney' },
      ],
    },
    {
      id: 'umbrella',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'early', text: 'I have been wet for four hours, I have eaten six ears of green corn, and I have marched around the whole United States Army. I should like to see the man who planned this.', to: 'lawton' },
        { speaker: 'jackson', text: 'Good evening, General Early.', to: 'early' },
        { speaker: 'early', text: 'A fine plan, sir. I was just saying so.', to: 'jackson' },
      ],
    },
    {
      id: 'wagons',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9,
      lines: [
        { speaker: 'pope', text: "Is that thunder, or is it Stonewall Jackson's cannon?", places: ['Warrenton Pike'] },
        { speaker: 'reno', text: 'Yes, General.', to: 'pope' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'reno', text: 'Get back to the unfinished railroad, and hold the rebels there! There are ten miles of our wagons on the road behind us!', places: ['Unfinished railroad'] },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'lawton', text: 'The men are done, General. Some of them are asleep in the line, standing up.', to: 'jackson' },
        { speaker: 'jackson', text: 'Then they are rested. Press on.', to: 'lawton' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because Second Bull Run was won, General Pope is in no hurry, and General Hooker has a brigade to lend: General Grover's men are already on the Ox Road.",
      unit: { id: 'u_grover', side: 'union', type: 'infantry', name: "Grover's Brigade", leader: 'Brig. Gen. Cuvier Grover', x: 13, y: 12, hp: 70, order: at(13, 11, 2) },
    },
    confederate: {
      text: "Because Second Bull Run was won, General Stuart's horsemen have the run of the country, and General Fitzhugh Lee's cavalry has come around the right end of the Union line.",
      unit: { id: 'c_fitzlee', side: 'confederate', type: 'cavalry', name: "Fitz Lee's Cavalry", leader: 'Brig. Gen. Fitzhugh Lee', x: 18, y: 4, hp: 56, order: ATTACK },
    },
  },

  outro: {
    union: [
      { speaker: 'birney', text: 'The rebels are not coming any farther. I do not think that they can see any farther.' },
      { speaker: 'pope', text: 'I shall telegraph to Washington that we have repulsed the enemy.' },
      { speaker: 'reno', text: 'We have lost two generals, sir, Stevens and Kearny. I would put that in.', to: 'pope' },
      { speaker: 'narrator', text: "Both generals had been killed within an hour or so. It was said afterwards that Lincoln had been thinking of giving General Pope's army to one of them, Isaac Stevens. The next day he gave it to General McClellan." },
    ],
    confederate: [
      { speaker: 'aphill', text: "The Ox Road is ours, General. By morning we will have the Warrenton Pike as well, and a great many of the Union army's wagons.", to: 'jackson', places: ['Warrenton Pike'] },
      { speaker: 'jackson', text: 'Is there any dry powder in them?', to: 'aphill' },
      { speaker: 'early', text: 'Is there any breakfast in them?' },
      { speaker: 'narrator', text: 'In the real battle General Jackson never got to the Warrenton Pike. General Pope reached Washington, and lost his army to General McClellan. Three days later General Lee crossed the Potomac into Maryland.' },
    ],
  },
};
