// Battle of Malvern Hill, July 1, 1862
//
// One tile is roughly 200 yards, and north is up, except that the James River at the bottom is really a mile or two farther off. A unit is a
// brigade, or a group of batteries. McClellan's army is on its way to the river after a week of battles, and has stopped on the best
// artillery position in Virginia. Lee thinks it is beaten, and wants to finish it.
//
// Real, or told by those who were there: D. H. Hill's "If General McClellan is there in strength, we had better let him alone" and Longstreet's
// "Don't get so scared, now that we've got him whipped"; Chilton's order, word for word except that it is cut a little; Jackson and Trimble's talk about
// the batteries; Lee's question to Magruder that night, and the answer. "It was not war, it was murder" is what D. H. Hill wrote years later.
// Magruder's guides did take the wrong Quaker Road, Huger did not know where his brigades were, General Ransom did refuse to come
// without Huger's leave, and Lieutenant Haydon of Michigan is supposed to have slept through the bombardment. The rest is made up.
//
// There are jokes here about the orders and the maps. There are none about the men who had to carry them out.
//
// Main source: Wikipedia's "Battle of Malvern Hill".
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=Turkey Run and Western Run  F=ford  w=James River  o=house

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { MALVERN_HILL_HISTORY } from './malvernhillHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

const at = (x: number, y: number, radius: number, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
const wait = (untilTurn: number): AIOrder => ({ kind: 'hold', radius: 1, untilTurn });
const CREST = { x: 11, y: 8 };

export const MALVERN_HILL: Scenario = {
  id: 'malvern-hill-1862',
  title: 'Malvern Hill',
  date: 'July 1, 1862',
  blurb:
    'After six days of battles, General McClellan\'s Union army has nearly reached his ships on the James River. His rear guard is on a long bare hill, behind more cannon than anybody in Virginia has ever seen in one place. ' +
    'General Lee believes that one more push will finish them. He has written an order. It could have been clearer.',
  history: MALVERN_HILL_HISTORY,
  terrainNames: { river: 'Creek', water: 'James River', hill: 'Malvern Hill', house: 'Farm' },
  width: 22,
  height: 15,
  map: [
    'fff.f.=fff.=fff.ff.fff',
    'ff.ff.=.fff=ff..f.~ff.',
    'f.fo.f=..ff=.fff.f~f.f',
    '.ff.f.=...f=f..o..~.f.',
    'f..f..====.=.f...f~f..',
    '.f.......===....f.~..f',
    '...........=......F.f.',
    '..o........=..o...~f..',
    '.~.hhhhhhhh=hhhhh.~.f.',
    '.~hhhhhhhhh=hhhhhh~f..',
    '.~.hhh.hhhh=hh.h..~..f',
    '..f...f..o.=..f...F.f.',
    '======================',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
  ],
  labels: [
    { text: "Carter's farm", x: 3.4, y: 2.7, area: [[3, 2, 3, 2]] },
    { text: "Poindexter's farm", x: 15, y: 3.7, area: [[15, 3, 15, 3]] },
    { text: 'Quaker Road', aka: ['the road'], x: 12.4, y: 5.3, area: [[11, 0, 11, 11, '=']] },
    { text: 'Crew house', x: 2.4, y: 6.4, area: [[2, 7, 2, 7]] },
    { text: 'West house', x: 14.4, y: 6.4, area: [[14, 7, 14, 7]] },
    { text: 'Malvern Hill', aka: ['this hill', 'that hill', 'the hill', 'the crest'], x: 6, y: 9.5, area: [[2, 8, 17, 10, 'h=']] },
    { text: 'Western Run', x: 19.6, y: 4.5, area: [[18, 1, 18, 11]] },
    { text: 'Malvern house', x: 8.8, y: 11.7, area: [[9, 11, 9, 11]] },
    { text: 'James River', aka: ['the river', 'the James'], x: 4, y: 13.7, area: [[0, 13, 21, 14]] },
  ],
  firstSide: 'confederate',
  turnLimit: 12,
  turnLimitWinner: 'union',
  nights: [10, 11, 12],
  routThreshold: { union: 0.1, confederate: 0.1 },
  noRoutWhileWaiting: ['union', 'confederate'],
  objectives: [],
  contest: { ...CREST, name: 'The crest' },
  // from the river to the fields in front of the crest
  blindFire: { units: ['u_aroostook', 'u_galena'], range: 7, cut: 0.25 },

  units: [
    // ---- Union: Sykes's regulars, on the left above Turkey Run ----
    { id: 'u_warren', side: 'union', type: 'infantry', name: "Sykes's 3rd Brigade (Warren)", leader: 'Col. Gouverneur Warren', x: 3, y: 9, hp: 60, order: at(3, 9, 1) },
    { id: 'u_buchanan', side: 'union', type: 'infantry', name: "Sykes's 1st Brigade (Buchanan)", leader: 'Lt. Col. Robert Buchanan', x: 5, y: 8, hp: 80, order: at(5, 8, 1) },
    { id: 'u_lovell', side: 'union', type: 'infantry', name: "Sykes's 2nd Brigade (Lovell)", leader: 'Maj. Charles Lovell', x: 5, y: 10, hp: 70, order: at(5, 9, 2) },
    // ---- Union: Morell's division, west of the road ----
    { id: 'u_griffin', side: 'union', type: 'infantry', name: "Morell's 2nd Brigade (Griffin)", leader: 'Brig. Gen. Charles Griffin', x: 8, y: 8, hp: 80, order: at(8, 8, 1) },
    { id: 'u_martindale', side: 'union', type: 'infantry', name: "Morell's 1st Brigade (Martindale)", leader: 'Brig. Gen. John Martindale', x: 7, y: 9, hp: 80, order: at(8, 9, 1) },
    { id: 'u_butterfield', side: 'union', type: 'infantry', name: "Morell's 3rd Brigade (Butterfield)", leader: 'Brig. Gen. Daniel Butterfield', x: 10, y: 9, hp: 80, order: at(10, 8, 1) },
    { id: 'u_berdan', side: 'union', type: 'sharpshooter', name: '1st U.S. Sharpshooters', leader: 'Col. Hiram Berdan', x: 8, y: 6, hp: 60, order: at(7, 8, 1) },
    { id: 'u_ames', side: 'union', type: 'artillery', name: "Morell's Guns (Ames)", leader: 'Lt. Adelbert Ames', x: 9, y: 8, hp: 90, order: at(9, 8, 0) },
    { id: 'u_weeden', side: 'union', type: 'artillery', name: "Sykes's and Weeden's Guns", leader: 'Capt. William Weeden', x: 6, y: 8, hp: 80, order: at(6, 8, 0) },
    // ---- Union: Couch's division, east of the road ----
    { id: 'u_howe', side: 'union', type: 'infantry', name: "Couch's 1st Brigade (Howe)", leader: 'Brig. Gen. Albion Howe', x: 14, y: 8, hp: 80, order: at(14, 8, 1) },
    { id: 'u_abercrombie', side: 'union', type: 'infantry', name: "Couch's 2nd Brigade (Abercrombie)", leader: 'Brig. Gen. John Abercrombie', x: 13, y: 8, hp: 80, order: at(13, 8, 1) },
    { id: 'u_palmer', side: 'union', type: 'infantry', name: "Couch's 3rd Brigade (Palmer)", leader: 'Brig. Gen. Innis Palmer', x: 11, y: 8, hp: 80, order: at(11, 8, 0) },
    { id: 'u_kingsbury', side: 'union', type: 'artillery', name: "Couch's Guns (Kingsbury)", leader: 'Lt. Henry Kingsbury', x: 12, y: 8, hp: 90, order: at(12, 8, 0) },
    // ---- Union: the heavy guns, and the navy ----
    { id: 'u_tyler', side: 'union', type: 'artillery', name: '1st Connecticut Heavy Artillery', leader: 'Col. Robert Tyler', x: 10, y: 10, hp: 90, order: at(10, 10, 0) },
    { id: 'u_aroostook', side: 'union', type: 'gunboat', name: 'USS Aroostook and Jacob Bell', leader: 'Their captains', x: 7, y: 13, hp: 80, order: { kind: 'hold', radius: 1 } },

    // ---- Confederate: Huger's men, who got here without Huger ----
    { id: 'c_armistead', side: 'confederate', type: 'infantry', name: "Huger's 4th Brigade (Armistead)", leader: 'Brig. Gen. Lewis Armistead', x: 8, y: 3, hp: 83, order: wait(3) },
    { id: 'c_wright', side: 'confederate', type: 'infantry', name: "Huger's 3rd Brigade (Wright)", leader: 'Brig. Gen. Ambrose Wright', x: 6, y: 2, hp: 83, order: wait(5) },
    { id: 'c_pegram', side: 'confederate', type: 'artillery', name: 'Guns of the Right (Pegram)', leader: 'Capt. William Pegram', x: 7, y: 3, hp: 75, order: at(7, 4, 1) },
    // ---- Confederate: D. H. Hill, listening for a yell ----
    { id: 'c_gordon', side: 'confederate', type: 'infantry', name: "D. H. Hill's 1st Brigade (Gordon)", leader: 'Col. John B. Gordon', x: 10, y: 2, hp: 83, order: wait(6) },
    { id: 'c_tew', side: 'confederate', type: 'infantry', name: "D. H. Hill's 2nd Brigade (Tew)", leader: 'Col. Charles Tew', x: 12, y: 1, hp: 83, order: wait(6) },
    { id: 'c_garland', side: 'confederate', type: 'infantry', name: "D. H. Hill's 3rd Brigade (Garland)", leader: 'Brig. Gen. Samuel Garland', x: 13, y: 2, hp: 83, order: wait(6) },
    { id: 'c_colquitt', side: 'confederate', type: 'infantry', name: "D. H. Hill's 4th Brigade (Colquitt)", leader: 'Col. Alfred Colquitt', x: 14, y: 1, hp: 83, order: wait(6) },
    { id: 'c_ripley', side: 'confederate', type: 'infantry', name: "D. H. Hill's 5th Brigade (Ripley)", leader: 'Brig. Gen. Roswell Ripley', x: 12, y: 3, hp: 66, order: wait(6) },
    { id: 'c_poague', side: 'confederate', type: 'artillery', name: 'Guns of the Left (Poague)', leader: 'Capt. William Poague', x: 16, y: 3, hp: 75, order: at(16, 4, 1) },
    { id: 'u_signal', side: 'union', type: 'signal', name: 'Signal Station, Malvern Hill', leader: 'Signal officers for the navy', x: 9, y: 9, hp: 40, order: { kind: 'hold', radius: 0 } },
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ambulances', leader: 'Surg. Charles S. Tripler', x: 9, y: 11, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Richmond Ambulance Committee', leader: 'Volunteers from the city', x: 7, y: 1, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 4, side: 'union',
      units: [{ id: 'u_galena', side: 'union', type: 'ironclad', name: 'USS Galena', leader: 'Cmdr. John Rodgers', x: 21, y: 13, hp: 60, order: at(14, 13, 1) }],
    },
    {
      turn: 7, side: 'union',
      units: [{ id: 'u_caldwell', side: 'union', type: 'infantry', name: "Richardson's 1st Brigade (Caldwell)", leader: 'Brig. Gen. John Caldwell', x: 13, y: 12, hp: 70, order: at(13, 9, 1) }],
    },
    {
      turn: 9, side: 'union',
      units: [
        { id: 'u_meagher', side: 'union', type: 'infantry', name: 'Irish Brigade (Meagher)', leader: 'Brig. Gen. Thomas Meagher', x: 10, y: 12, hp: 70, order: at(9, 9, 1) },
        { id: 'u_sickles', side: 'union', type: 'infantry', name: 'Excelsior Brigade (Sickles)', leader: 'Brig. Gen. Daniel Sickles', x: 12, y: 12, hp: 70, order: at(12, 9, 1) },
      ],
    },
    {
      turn: 4, side: 'confederate',
      units: [
        { id: 'c_mahone', side: 'confederate', type: 'infantry', name: "Huger's 2nd Brigade (Mahone)", leader: 'Brig. Gen. William Mahone', x: 6, y: 0, hp: 66 },
        { id: 'c_cobb', side: 'confederate', type: 'infantry', name: "Magruder's 2nd Brigade (Cobb)", leader: 'Brig. Gen. Howell Cobb', x: 4, y: 1, hp: 66 },
      ],
    },
    {
      turn: 6, side: 'confederate',
      units: [
        { id: 'c_barksdale', side: 'confederate', type: 'infantry', name: "Magruder's 3rd Brigade (Barksdale)", leader: 'Col. William Barksdale', x: 6, y: 0, hp: 83 },
        { id: 'c_gtanderson', side: 'confederate', type: 'infantry', name: "D. R. Jones's 2nd Brigade (Anderson)", leader: 'Col. George T. Anderson', x: 5, y: 0, hp: 83 },
        { id: 'c_toombs', side: 'confederate', type: 'infantry', name: "D. R. Jones's 1st Brigade (Toombs)", leader: 'Brig. Gen. Robert Toombs', x: 7, y: 0, hp: 66 },
      ],
    },
    {
      turn: 8, side: 'confederate',
      units: [
        { id: 'c_ransom', side: 'confederate', type: 'infantry', name: "Huger's 1st Brigade (Ransom)", leader: 'Brig. Gen. Robert Ransom', x: 3, y: 0, hp: 83 },
        { id: 'c_semmes', side: 'confederate', type: 'infantry', name: "McLaws's 1st Brigade (Semmes)", leader: 'Brig. Gen. Paul Semmes', x: 5, y: 0, hp: 57 },
        { id: 'c_kershaw', side: 'confederate', type: 'infantry', name: "McLaws's 4th Brigade (Kershaw)", leader: 'Brig. Gen. Joseph Kershaw', x: 6, y: 0, hp: 66 },
      ],
    },
    {
      turn: 9, side: 'confederate',
      units: [
        { id: 'c_trimble', side: 'confederate', type: 'infantry', name: "Ewell's 7th Brigade (Trimble)", leader: 'Brig. Gen. Isaac Trimble', x: 12, y: 0, hp: 66 },
        { id: 'c_lawton', side: 'confederate', type: 'infantry', name: "Jackson's 4th Brigade (Lawton)", leader: 'Brig. Gen. Alexander Lawton', x: 11, y: 0, hp: 83 },
        { id: 'c_winder', side: 'confederate', type: 'infantry', name: 'Stonewall Brigade (Winder)', leader: 'Brig. Gen. Charles Winder', x: 10, y: 0, hp: 57 },
      ],
    },
  ],

  characters: [
    { id: 'porter', name: 'Fitz John Porter', title: 'Brig. Gen., V Corps, in command on the hill', side: 'union', at: { x: 10, y: 11 }, units: ['u_griffin', 'u_martindale'] },
    { id: 'mcclellan', name: 'George B. McClellan', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 20, y: 14 } },
    { id: 'hunt', name: 'Henry J. Hunt', title: 'Col., Artillery Reserve', side: 'union', units: ['u_tyler', 'u_weeden'] },
    { id: 'ames', name: 'Adelbert Ames', title: 'Lt., Battery A, 5th U.S. Artillery', side: 'union', units: ['u_ames'] },
    { id: 'couch', name: 'Darius Couch', title: 'Brig. Gen., First Division, Fourth Corps', side: 'union', units: ['u_howe', 'u_abercrombie', 'u_palmer', 'u_kingsbury'] },
    { id: 'butterfield', name: 'Daniel Butterfield', title: 'Brig. Gen., V Corps', side: 'union', units: ['u_butterfield'] },
    { id: 'sykes', name: 'George Sykes', title: 'Brig. Gen., V Corps', side: 'union', units: ['u_buchanan', 'u_lovell', 'u_warren'] },
    { id: 'meagher', name: 'Thomas F. Meagher', title: 'Brig. Gen., Irish Brigade', side: 'union', units: ['u_meagher'] },
    { id: 'sickles', name: 'Daniel Sickles', title: 'Brig. Gen., Excelsior Brigade', side: 'union', units: ['u_sickles'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 11, y: 1 } },
    { id: 'chilton', name: 'Robert H. Chilton', title: "Col., Lee's chief of staff", side: 'confederate', at: { x: 11, y: 0 } },
    { id: 'longstreet', name: 'James Longstreet', title: 'Maj. Gen., in reserve', side: 'confederate', at: { x: 9, y: 1 } },
    { id: 'dhhill', name: 'D. H. Hill', title: 'Maj. Gen., in the center', side: 'confederate', units: ['c_garland', 'c_tew', 'c_ripley', 'c_colquitt', 'c_gordon'] },
    { id: 'gordon', name: 'John B. Gordon', title: "Col., Rodes's Brigade", side: 'confederate', units: ['c_gordon'] },
    { id: 'armistead', name: 'Lewis Armistead', title: "Brig. Gen., Huger's Division", side: 'confederate', units: ['c_armistead'] },
    { id: 'bhuger', name: 'Benjamin Huger', title: 'Maj. Gen., infantry division', side: 'confederate', at: { x: 2, y: 0 }, units: ['c_ransom', 'c_mahone', 'c_wright'] },
    { id: 'magruder', name: 'John B. Magruder', title: 'Maj. Gen., on the right', side: 'confederate', units: ['c_cobb', 'c_barksdale', 'c_toombs', 'c_gtanderson', 'c_semmes', 'c_kershaw'], at: { x: 5, y: 0 } },
    { id: 'jackson', name: 'Stonewall Jackson', title: 'Maj. Gen., on the left', side: 'confederate', units: ['c_winder', 'c_lawton', 'c_poague'], at: { x: 14, y: 0 } },
    { id: 'trimble', name: 'Isaac R. Trimble', title: "Brig. Gen., Ewell's Division", side: 'confederate', units: ['c_trimble'], at: { x: 12, y: 0 } },
    { id: 'narrator', name: 'July 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Brig. Gen. Fitz John Porter. You command the rear guard of the Union army, on the best hill in Virginia.',
      'Hold the crest, where the Quaker Road crosses it. Your cannon do the work here. Keep infantry in front of them, and do not be drawn down into the fields.',
      'The rebels will come a few brigades at a time. Use the time between to pull your worst-hurt brigades back.',
      'The gunboats on the James River, at the bottom of the map, fire over the hill, up to 7 tiles, as far as the fields in front of the crest. Beyond 3 tiles they cannot see what they hit, and do a quarter less damage. Move them along the river to where the attack comes.',
      'The gunboat Galena comes back up the river on turn 4, with General McClellan. The brigade of Brig. Gen. John Caldwell comes on turn 7, and those of Brig. Gen. Thomas Meagher and Brig. Gen. Daniel Sickles on turn 9.',
      'VICTORY: If the crest is still yours at nightfall, after turn 12, or you break the Confederate army (reduce it below 10% strength), then you have won.',
      'DEFEAT: If the Confederates hold the crest at nightfall, or you fall below 10% strength, then you will lose.',
    ],
    confederate: [
      'You are General Robert E. Lee. The Union army has one more hill to stand on, and behind it there is only the James River.',
      'Take the crest, where the Quaker Road crosses it, and be standing on it at nightfall.',
      "In the real battle the Confederate brigades charged up the hill one at a time, each when it heard another one yell, and were shot down one at a time. You need not do that. Gather them in the woods first, and go together.",
      "The brigades of Brig. Gen. William Mahone and Brig. Gen. Howell Cobb come on turn 4, the rest of Maj. Gen. John Magruder's men on turns 6 and 8, and Maj. Gen. Stonewall Jackson's on turn 9. They have all been looking for the Quaker Road, and there are two roads of that name.",
      'VICTORY: If your men hold the crest at nightfall, after turn 12, or you break the Union army (reduce it below 10% strength), then you have won.',
      'DEFEAT: If your men are not on the crest at nightfall, or you fall below 10% strength, then the Union army will get away and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'This is the last of the battles that are called the Seven Days. In front of the Confederates is a bare slope half a mile long, and at the top of it stands a line of Union cannon, wheel to wheel.', places: ['Malvern Hill'] },
        { speaker: 'dhhill', text: 'If General McClellan is there in strength, we had better let him alone.', to: 'relee' },
        { speaker: 'longstreet', text: "Don't get so scared, now that we've got him whipped.", to: 'dhhill' },
        { speaker: 'hunt', text: 'Colonel Hunt of the artillery, General Porter. I have a hundred cannon on this hill, and a hundred more behind it. I should like somebody to fire them at.', to: 'porter', places: ['Malvern Hill'] },
      ],
    },
    {
      id: 'the_order',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'narrator', text: "General Lee wants his cannon to break the Union line before his infantry charges. Colonel Robert Chilton, his chief of staff, has written out the order, and brings it to General D. H. Hill." },
        { speaker: 'chilton', text: '"Batteries have been established to rake the enemy\'s line. If it is broken, as is probable, Armistead, who can witness the effect of the fire, has been ordered to charge with a yell. Do the same."', to: 'dhhill' },
        { speaker: 'dhhill', text: 'Fifteen brigades are to attack because they hear one of them shouting? In a battle?', to: 'chilton' },
        { speaker: 'chilton', text: 'It is a very loud brigade, sir.', to: 'dhhill' },
        { speaker: 'narrator', text: "Colonel Chilton had forgotten to write the time on the order. That is going to matter." },
      ],
    },
    {
      id: 'asleep',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'ames', text: 'The rebels bring out one battery of cannon at a time, Colonel. We smash it, and then they bring out another.', to: 'hunt' },
        { speaker: 'hunt', text: 'Then I see no reason to discourage them.', to: 'ames' },
        { speaker: 'narrator', text: 'Behind the guns, in the loudest place in North America, Lieutenant Haydon of Michigan has gone to sleep.' },
      ],
    },
    {
      id: 'the_yell',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3 && !!unit(s, 'c_armistead'),
      lines: [
        { speaker: 'armistead', text: 'The Union skirmishers are too close to our cannon. Three regiments, push them back!' },
        { speaker: 'armistead', text: 'That went well. What comes next is Malvern Hill, with a hundred Union cannon on it, and I would welcome suggestions.', places: ['Malvern Hill'] },
      ],
    },
    {
      id: 'quaker_road',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'magruder', text: 'I marched my men down the Quaker Road, General Lee, exactly as ordered. My guides have known it since they were boys.', to: 'relee' },
        { speaker: 'longstreet', text: 'It is the wrong Quaker Road. There are two roads of that name. I had to ride after him.', to: 'relee' },
        { speaker: 'magruder', text: 'Then where is General Huger? My men are to line up on the right of his division.' },
        { speaker: 'bhuger', text: 'I am here, but I could not tell you where my brigades are. Somebody else has been giving them orders.', to: 'magruder' },
      ],
    },
    {
      id: 'galena',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'mcclellan', text: 'I have been down the James River on the gunboat Galena, to choose our next camp, General Porter. It is charming. How is the battle?', to: 'porter', places: ['James River'] },
        { speaker: 'porter', text: 'It has begun, sir. Will you come up and command it?', to: 'mcclellan' },
        { speaker: 'mcclellan', text: 'You are doing splendidly. The navy will help.', to: 'porter' },
      ],
    },
    {
      id: 'twice_ordered',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'magruder', text: "An order from General Lee to advance at once. And here is another one, in Colonel Chilton's writing. That is twice!" },
        { speaker: 'narrator', text: 'The second one was the old order to attack at the yell. It was three hours old, and the Confederate cannon that were to go first had been smashed since. There was no time on it, so General Magruder could not know.' },
        { speaker: 'magruder', text: 'Forward, everybody! Whoever you are!' },
      ],
    },
    {
      id: 'navy_help',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'hunt', text: "The navy's gunboats have found the range, sir.", to: 'porter' },
        { speaker: 'porter', text: 'The range of what?', to: 'hunt' },
        { speaker: 'hunt', text: 'Of us. I am having somebody wave a flag at them, to make them stop.', to: 'porter' },
      ],
    },
    {
      id: 'general_advance',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'gordon', text: "The men are building huts for the night, General. Nobody has heard General Armistead's men yell.", to: 'dhhill' },
        { speaker: 'dhhill', text: 'Listen. That is a yell. That must be the general advance. Bring up your brigades as soon as possible and join in it!', to: 'gordon' },
      ],
    },
    {
      id: 'couch_line',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'couch', text: 'Our infantry should lie down behind the cannon, and let them do the talking. When the gunners stop to load, stand up and fire.', to: 'butterfield' },
        { speaker: 'butterfield', text: 'I shall write the men a bugle call for it.', to: 'couch' },
      ],
    },
    {
      id: 'ransom',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'magruder', text: 'I have asked General Ransom three times to bring his brigade up to help me. He is very sorry. He belongs to your division, and says that he takes orders only from you.', to: 'bhuger' },
        { speaker: 'bhuger', text: 'Quite right too. ...Oh, very well. He may go.', to: 'magruder' },
      ],
    },
    {
      id: 'better_not',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10 && !!unit(s, 'c_trimble'),
      lines: [
        { speaker: 'jackson', text: 'What are you going to do, General?', to: 'trimble' },
        { speaker: 'trimble', text: 'I am going to charge those batteries, sir!', to: 'jackson' },
        { speaker: 'jackson', text: "I guess you'd better not try it. General D. H. Hill has just tried it with his entire division, and been repulsed.", to: 'trimble' },
      ],
    },
    {
      id: 'irish',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9,
      lines: [
        { speaker: 'meagher', text: 'They were cooking a sheep when you sent for us, General. I want you to know what this has cost.', to: 'porter' },
        { speaker: 'sickles', text: 'My men came without the sheep. Where is the fighting?', to: 'porter' },
        { speaker: 'porter', text: 'Straight up the road, gentlemen, until somebody shoots at you.', to: 'sickles', places: ['Quaker Road'] },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 5 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'dhhill', text: 'It is not war. It is murder.', to: 'relee' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 5 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'hunt', text: 'We have nothing left to fire but canister, which is only good up close, sir. And the rebels are still coming.', to: 'porter' },
        { speaker: 'porter', text: 'Hold until dark. It cannot be long now.', to: 'hunt' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Your win at Gaines's Mill put heart into the army: General Burns's Philadelphia brigade is already on the hill, behind General Couch's division.",
      unit: { id: 'u_burns', side: 'union', type: 'infantry', name: "Sedgwick's 2nd Brigade (Burns)", leader: 'Brig. Gen. William Burns', x: 13, y: 10, hp: 50, order: at(12, 9, 1) },
    },
    confederate: {
      text: "Your win at Gaines's Mill left more men fit to march: Colonel Stafford's Louisiana brigade is at Poindexter's farm from the start.",
      unit: { id: 'c_stafford', side: 'confederate', type: 'infantry', name: "Ewell's 8th Brigade (Stafford)", leader: 'Col. Leroy Stafford', x: 14, y: 3, hp: 65, order: wait(6) },
    },
  },

  outro: {
    union: [
      { speaker: 'relee', text: 'General Magruder, why did you attack?', to: 'magruder' },
      { speaker: 'magruder', text: 'In obedience to your orders, twice repeated.', to: 'relee' },
      { speaker: 'porter', text: 'We have won, sir! Richmond is a day\'s march away. Let us go and take it.', to: 'mcclellan' },
      { speaker: 'mcclellan', text: 'We have won, Porter. So we can retreat in perfect safety.', to: 'porter' },
      { speaker: 'narrator', text: 'In the real battle too, the Union army won, and left the hill that same night. At sunrise the slope was covered with men, and many of them were still alive, and moving. The battle had cost more than eight thousand men, and nearly two thirds of them were Confederates.' },
    ],
    confederate: [
      { speaker: 'relee', text: 'The hill is ours, and the Union army has nothing behind it but the James River.', to: 'longstreet', places: ['Malvern Hill', 'James River'] },
      { speaker: 'dhhill', text: 'It took everything we had, sir. I counted them going up. I do not care to count them now.', to: 'relee' },
      { speaker: 'chilton', text: 'I believe the order was quite clear, taken as a whole.', to: 'dhhill' },
      { speaker: 'narrator', text: 'In the real battle, not one Confederate brigade reached the Union cannon. General McClellan marched away from the hill that night anyway.' },
    ],
  },
};
