// Fort Sanders, Knoxville, Tennessee, November 29, 1863
//
// One tile is roughly 30 yards. North is up, and Knoxville is off to the east. A unit is a regiment, or half of one. The Union line made a
// right angle here, east toward the depot and south to the river, with the fort at the corner. Below the rise to the northwest a whole
// brigade could stand without being seen, eighty yards from the wall.
//
// Lieutenant Benjamin, 24 years old, ran the fort. He left the northwest corner looking weak on purpose, so that it would be attacked, and
// he hid stumps and telegraph wire in front of it. It is one of the first times that wire was used so. Longstreet had watched a man walk over
// the ditch, and took it to be shallow. The man was on a plank. Nobody brought ladders.
//
// Dialog is dramatized. The real words in it:
//   Longstreet: "If we go in with the idea that we shall fail, we will be sure to do so" (his letter to Jenkins, November 28)
//   Burnside: "I think we can give a good account of ourselves" (his report of November 17)
//   Benjamin: that he threw shells into the ditch with his own hand, that the fort "should have fallen by the ordinary chances of warfare",
//     that he saw one man use an ax, and that he never saw Ferrero come out of the bombproof (his report and letter to Burnside, 1864)
//   The Highlanders: "Remember James Island!" (Wikipedia, "79th New York Infantry Regiment")
// The rest is made up.
//
// Main sources: Benjamin's report; Wikipedia's "Battle of Fort Sanders" and "Knoxville campaign"; civilwarintheeast.com for who led the
// Confederate regiments. The strengths are not to scale: four hundred men and their ditch stand here for what they turned out to be worth.
//
// Map legend:  .=snow  f=woods  h=hill  x=stumps and wire  d=ditch  W=fort wall  s=rifle pits  ==road  t=houses  w=Holston River  *=Fort Sanders

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { FORT_SANDERS_HISTORY } from './fortsandersHistory';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 0): AIOrder => ({ kind: 'defend', x, y, radius });
/** Holds its place in the line, until the enemy is in the fort. */
const line = (x: number, y: number): AIOrder => ({ kind: 'defend', x, y, radius: 1, reserveFor: 'sanders', alarm: 1 });
const ground = (s: GameState, kind: string) => s.units.some((u) => u.side === 'confederate' && s.terrain[u.y][u.x] === kind);

export const FORT_SANDERS: Scenario = {
  id: 'fort-sanders-1863',
  title: 'Fort Sanders',
  date: 'November 29, 1863',
  blurb:
    'The Confederate Lt. Gen. James Longstreet has shut up Maj. Gen. Ambrose Burnside\'s Union army in Knoxville, Tennessee, and has found the weak place in its line: Fort Sanders, a small fort on a hill, with a ditch that a man can walk across. ' +
    'It is dawn, there is ice on the ground, and three thousand Confederates are lying eighty yards away. Inside are a few hundred Union men, and a lieutenant who has been hoping for visitors.',
  history: FORT_SANDERS_HISTORY,
  terrainNames: { fort: 'Icy wall', ditch: 'Frozen ditch', lane: 'Rifle pits', water: 'Holston River', plain: 'Snow', town: 'Knoxville' },
  snow: true,
  width: 20,
  height: 15,
  map: [
    'ffff...f......f..ff.',
    'fff..............f..',
    'ff.....xxxxxx.......',
    'f....xxxxxxxx.......',
    'f...xxddddddd.......',
    '....xxdWWWWWWsssssss',
    '....xxdW....W.......',
    '....xxdW..*.......t.',
    '....xxdW.........tt.',
    '.h..xxdWWWWW....ttt.',
    'hh...xddddds....t.t.',
    '===========s====t===',
    'fh......h..s......t.',
    'ff.........s........',
    'wwwwwwwwwwwwwwwwwwww',
  ],
  labels: [
    { text: 'Fort Sanders', aka: ['the fort', 'that fort'], x: 9.6, y: 5.9, area: [[6, 4, 12, 10]] },
    { text: 'The ditch', aka: ['that ditch', 'ditch'], x: 6, y: 9.9, area: [[6, 4, 12, 10, 'd']] },
    { text: 'The wire', aka: ['telegraph wire'], x: 9.5, y: 1.9, area: [[4, 2, 12, 10, 'x']] },
    { text: 'Rifle pits', x: 16, y: 4.9, area: [[13, 5, 19, 5], [11, 10, 11, 13, 's']] },
    { text: 'Kingston Road', x: 2.4, y: 11.6, area: [[0, 11, 10, 11]] },
    { text: 'Knoxville', aka: ['the town'], x: 17.4, y: 9.9, area: [[16, 7, 19, 12, 't']] },
    { text: 'Holston River', aka: ['the river'], x: 10, y: 14.4, area: [[0, 14, 19, 14]] },
  ],
  firstSide: 'confederate',
  turnLimit: 11,
  turnLimitWinner: 'union',
  noRoutWhileWaiting: ['confederate'],
  dark: { until: 3, cut: 0.4 },
  routThreshold: { union: 0.25, confederate: 0.3 },
  objectives: [{ id: 'sanders', name: 'Fort Sanders', x: 10, y: 7, owner: 'union', capturedBy: 'confederate' }],
  nightfall: 'General Longstreet has called off the attack. Fort Sanders has held, and so has Knoxville.',

  units: [
    // ---- Confederate: Wofford's brigade, under Ruff, on the left ----
    { id: 'c_16ga', side: 'confederate', type: 'infantry', name: '16th Georgia', leader: 'Col. Henry P. Thomas', x: 7, y: 1, hp: 69 },
    { id: 'c_18ga', side: 'confederate', type: 'infantry', name: '18th Georgia', leader: 'Col. Solon Ruff', x: 8, y: 1, hp: 65 },
    { id: 'c_phillips', side: 'confederate', type: 'infantry', name: "Phillips's Georgia Legion", leader: 'Maj. Joseph Hamilton', x: 9, y: 0, hp: 65 },
    { id: 'c_cobb', side: 'confederate', type: 'infantry', name: "Cobb's Georgia Legion", leader: 'Lt. Col. Luther Glenn', x: 8, y: 0, hp: 65 },
    { id: 'c_3gass', side: 'confederate', type: 'sharpshooter', name: '3rd Georgia Sharpshooters', leader: 'Lt. Col. Nathan Hutchins', x: 6, y: 2, hp: 60 },
    // ---- Confederate: Humphreys's brigade, on the right ----
    { id: 'c_13ms', side: 'confederate', type: 'infantry', name: '13th Mississippi', leader: 'Col. Kennon McElroy', x: 3, y: 5, hp: 69 },
    { id: 'c_17ms', side: 'confederate', type: 'infantry', name: '17th Mississippi', leader: 'Lt. Col. John Fiser', x: 3, y: 6, hp: 69 },
    { id: 'c_18ms', side: 'confederate', type: 'infantry', name: '18th Mississippi', leader: 'Capt. J. M. Adams', x: 2, y: 5, hp: 62 },
    { id: 'c_21ms', side: 'confederate', type: 'infantry', name: '21st Mississippi', leader: 'Col. William Brandon', x: 2, y: 6, hp: 62 },
    // ---- Confederate: the guns ----
    { id: 'c_parker', side: 'confederate', type: 'artillery', name: "Alexander's Artillery, Left Battery", leader: 'Lt. Col. E. Porter Alexander', x: 4, y: 1, hp: 60, order: guard(4, 2, 1) },
    { id: 'c_moody', side: 'confederate', type: 'artillery', name: "Alexander's Artillery, Right Battery", leader: 'Maj. Frank Huger', x: 1, y: 8, hp: 60, order: guard(3, 8, 1) },

    // ---- Union: the garrison ----
    { id: 'u_79right', side: 'union', type: 'infantry', name: '79th New York Highlanders, Right Companies', leader: 'Capt. William Montgomery', x: 8, y: 5, hp: 90, order: guard(8, 5) },
    { id: 'u_79left', side: 'union', type: 'infantry', name: '79th New York Highlanders, Left Companies', leader: 'Sgt. Francis Judge', x: 7, y: 7, hp: 90, order: guard(7, 7) },
    { id: 'u_benjamin', side: 'union', type: 'artillery', name: "Benjamin's Battery, 2nd U.S. Artillery", leader: 'Lt. Samuel Benjamin', x: 7, y: 5, hp: 90, order: guard(7, 5) },
    { id: 'u_buckley', side: 'union', type: 'artillery', name: "Buckley's Battery, 1st Rhode Island Artillery", leader: 'Capt. William Buckley', x: 10, y: 5, hp: 85, order: guard(10, 5) },
    { id: 'u_17mi', side: 'union', type: 'infantry', name: '17th Michigan, Four Companies', leader: 'Lt. Col. Frederick Swift', x: 9, y: 7, hp: 70, order: guard(9, 7, 2) },
    { id: 'u_2mi', side: 'union', type: 'infantry', name: '2nd Michigan', leader: 'Capt. John Boughton', x: 7, y: 9, hp: 70, order: guard(7, 9) },
    // ---- Union: the lines on both sides of it ----
    { id: 'u_100pa', side: 'union', type: 'infantry', name: '100th Pennsylvania', leader: 'Lt. Col. Matthew Dawson', x: 14, y: 5, hp: 75, order: line(14, 5) },
    { id: 'u_11nh', side: 'union', type: 'infantry', name: '11th New Hampshire', leader: 'Lt. Col. Moses Collins', x: 11, y: 11, hp: 75, order: line(11, 11) },
    { id: 'u_poe', side: 'union', type: 'engineer', name: "Poe's Engineers", leader: 'Capt. Orlando Poe', x: 13, y: 7, hp: 60, order: guard(13, 5, 0) },
  ],

  reinforcements: [
    {
      turn: 3, side: 'confederate',
      units: [
        { id: 'c_51ga', side: 'confederate', type: 'infantry', name: '51st Georgia', leader: 'Lt. Col. Edward Ball', x: 4, y: 0, hp: 64 },
        { id: 'c_53ga', side: 'confederate', type: 'infantry', name: '53rd Georgia', leader: 'Col. James Simms', x: 5, y: 0, hp: 64 },
        { id: 'c_10ga', side: 'confederate', type: 'infantry', name: '10th and 50th Georgia', leader: 'Lt. Col. Willis Holt', x: 0, y: 6, hp: 64 },
      ],
    },
    {
      turn: 4, side: 'union',
      units: [{ id: 'u_29ma', side: 'union', type: 'infantry', name: '29th Massachusetts', leader: 'Maj. Charles Chipman', x: 19, y: 8, hp: 80, order: { kind: 'defend', x: 10, y: 7, radius: 2 } }],
    },
    {
      turn: 5, side: 'confederate',
      units: [
        { id: 'c_8ga', side: 'confederate', type: 'infantry', name: '7th and 8th Georgia', leader: 'Col. John Towers', x: 11, y: 0, hp: 64 },
        { id: 'c_11ga', side: 'confederate', type: 'infantry', name: '9th and 11th Georgia', leader: 'Col. Francis Little', x: 12, y: 0, hp: 64 },
        { id: 'c_59ga', side: 'confederate', type: 'infantry', name: '59th Georgia', leader: 'Lt. Col. Bolivar Gee', x: 13, y: 0, hp: 57 },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [{ id: 'u_20mi', side: 'union', type: 'infantry', name: '20th Michigan', leader: 'Maj. Byron Cutcheon', x: 19, y: 7, hp: 75, order: { kind: 'defend', x: 10, y: 7, radius: 2 } }],
    },
  ],

  characters: [
    { id: 'burnside', name: 'Ambrose Burnside', title: 'Maj. Gen., Army of the Ohio', side: 'union', at: { x: 18, y: 8 } },
    { id: 'ferrero', name: 'Edward Ferrero', title: 'Brig. Gen., 1st Division, IX Corps', side: 'union', at: { x: 22, y: 8 } },
    { id: 'snbenjamin', name: 'Samuel N. Benjamin', title: 'Lt., 2nd U.S. Artillery, in charge of the fort', side: 'union', units: ['u_benjamin'], at: { x: 9, y: 6 } },
    { id: 'poe', name: 'Orlando M. Poe', title: 'Capt., Chief Engineer', side: 'union', units: ['u_poe'], at: { x: 13, y: 7 } },
    { id: 'fwjudge', name: 'Francis W. Judge', title: 'First Sgt., 79th New York Highlanders', side: 'union', units: ['u_79left', 'u_79right'] },
    { id: 'longstreet', name: 'James Longstreet', title: 'Lt. Gen., commanding at Knoxville', side: 'confederate', at: { x: 0, y: 3 } },
    { id: 'mclaws', name: 'Lafayette McLaws', title: 'Maj. Gen., division commander', side: 'confederate', units: ['c_16ga', 'c_18ga', 'c_phillips', 'c_cobb', 'c_3gass', 'c_13ms', 'c_17ms', 'c_18ms', 'c_21ms', 'c_51ga', 'c_53ga', 'c_10ga'], at: { x: 3, y: 3 } },
    { id: 'bghumphreys', name: 'Benjamin G. Humphreys', title: 'Brig. Gen., Mississippi Brigade', side: 'confederate', units: ['c_13ms', 'c_17ms', 'c_18ms', 'c_21ms'] },
    { id: 'gbryan', name: 'Goode Bryan', title: 'Brig. Gen., Georgia Brigade', side: 'confederate', units: ['c_51ga', 'c_53ga', 'c_10ga'], at: { x: 2, y: 2 } },
    { id: 'mjenkins', name: 'Micah Jenkins', title: "Brig. Gen., Hood's Division", side: 'confederate', units: ['c_8ga', 'c_11ga', 'c_59ga'], at: { x: 10, y: 0 } },
    { id: 'alexander', name: 'E. Porter Alexander', title: 'Lt. Col., artillery', side: 'confederate', units: ['c_parker', 'c_moody'] },
    { id: 'narrator', name: 'November 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Lt. Samuel Benjamin, and you command the cannon in Fort Sanders, at the corner of the Union line around Knoxville. Lt. Gen. James Longstreet chased away your sentries last night, which was kind of him, because now everybody is awake.',
      'You have a few hundred men, ten guns, an icy wall and a ditch. In front of the ditch there is telegraph wire, tied from stump to stump. The Confederates have not been told.',
      'Wire takes 2 moves to cross, and so does the ditch. Anyone down in the ditch takes 30% more damage from anyone who is not, and anyone caught in the wire 10% more. Guns cannot cross either.',
      'It is foggy and hardly light. Through turn 3, fire from more than one tile away does 40% less damage.',
      'Keep men on the wall, and some behind it. The 29th Massachusetts comes on turn 4 and the 20th Michigan on turn 6. More Confederates are coming too.',
      'VICTORY: If you still hold Fort Sanders at the end of turn 11, or if you reduce the Confederates below 30% of their strength after turn 5, then you have won.',
      'DEFEAT: If you lose Fort Sanders, or if your force falls below 25% of its strength, then Knoxville is open and you will lose.',
    ],
    confederate: [
      'You are Maj. Gen. Lafayette McLaws, and you command the attack on Fort Sanders. If you capture it, Knoxville falls with it. Lt. Gen. James Longstreet, your commander, has looked at its ditch through his field glasses and says that it is nothing much.',
      'Two brigades attack now, Wofford\'s Georgians from the top of the map and Brig. Gen. Benjamin Humphreys\'s Mississippians from the left. Brig. Gen. Goode Bryan\'s brigade follows on turn 3, and Anderson\'s on turn 5.',
      'There is telegraph wire in front of the ditch. It takes 2 moves to cross, and so does the ditch. Anyone caught in the wire takes 10% more damage, and anyone down in the ditch 30% more, so do not stop there to think.',
      'It is foggy and hardly light. Through turn 3, fire from more than one tile away does 40% less damage. Use it.',
      'Attack the top left corner of the fort and climb in together. The trenches beside the fort have fewer men in them, and the fort is open at the back.',
      'VICTORY: If you capture Fort Sanders with infantry (it takes two or more turns) by the end of turn 11, or if you reduce the Union force below 25% of its strength, then you have won.',
      'DEFEAT: If you have not captured the fort by then, or if your force falls below 30% of its strength after turn 5, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is half past six on a Sunday morning, outside Knoxville, and below freezing. Three thousand Confederates have lain all night on the ice without fires. Fort Sanders is eighty yards away, uphill.', places: ['Fort Sanders'] },
        { speaker: 'mclaws', text: 'General Longstreet, should my men bring ladders? In case the ditch in front of Fort Sanders is deep.', to: 'longstreet', places: ['The ditch'] },
        { speaker: 'longstreet', text: 'I saw a man walk across that ditch, General McLaws. It cannot be three feet deep.', to: 'mclaws' },
        { speaker: 'narrator', text: 'The man was walking on a plank. The ditch is about eight feet deep.' },
      ],
    },
    {
      id: 'garrison_ready',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'snbenjamin', text: 'The Confederates are coming, Sergeant Judge. Keep the men down, and shoot at nobody except those on top of our wall.', to: 'fwjudge' },
        { speaker: 'fwjudge', text: 'And what about the rest of them, Lieutenant Benjamin?', to: 'snbenjamin' },
        { speaker: 'snbenjamin', text: 'The rest of them will be in the ditch, Sergeant. I have made plans for the ditch.', to: 'fwjudge' },
      ],
    },
    {
      id: 'the_wire',
      trigger: 'afterAction',
      when: (s) => ground(s, 'wire'),
      lines: [
        { speaker: 'bghumphreys', text: 'What are my men falling over, in front of the fort?', places: ['The wire'] },
        { speaker: 'poe', text: 'They are falling over our telegraph wire, Lieutenant Benjamin. It is the quickest message I have ever sent with it.', to: 'snbenjamin' },
      ],
    },
    {
      id: 'the_ditch',
      trigger: 'afterAction',
      when: (s) => ground(s, 'ditch'),
      lines: [
        { speaker: 'bghumphreys', text: 'This ditch is not three feet deep, General McLaws! And the wall of the fort is solid ice! Stand on my shoulders, somebody!', to: 'mclaws', places: ['The ditch'] },
        { speaker: 'snbenjamin', text: 'They are down in our ditch, Sergeant Judge. Hand me that shell, and light it. No, the short fuse.', to: 'fwjudge' },
        { speaker: 'narrator', text: 'The Union cannon cannot point down into the ditch. In the real battle Lieutenant Benjamin lit the shells and threw them in with his own hand.' },
      ],
    },
    {
      id: 'ferrero_in',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'ferrero', text: 'How is the battle going out there, Lieutenant Benjamin?', to: 'snbenjamin', places: [{ x: 9, y: 8 }] },
        { speaker: 'snbenjamin', text: 'You could come out of the shelter and look, General Ferrero. You do command this fort.', to: 'ferrero' },
        { speaker: 'ferrero', text: 'I can hear it perfectly well from here.', to: 'snbenjamin' },
      ],
    },
    {
      id: 'bryan_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: [
        { speaker: 'gbryan', text: 'My brigade is ready to attack Fort Sanders, General McLaws. We can see the first two brigades going into the ditch. We cannot see many coming out on top.', to: 'mclaws' },
        { speaker: 'mclaws', text: 'Then they need somebody to climb on. Go ahead, General Bryan.', to: 'gbryan' },
      ],
    },
    {
      id: 'guns_wasted',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && !!(at(s, 'c_parker') || at(s, 'c_moody')),
      lines: [
        { speaker: 'alexander', text: 'I have spent three days aiming these cannon at Fort Sanders, General Longstreet. Then last night you made it a surprise attack, and we hardly fired.', to: 'longstreet' },
        { speaker: 'longstreet', text: 'And, Colonel Alexander?', to: 'alexander' },
        { speaker: 'alexander', text: 'The Yankees do not seem surprised, sir.', to: 'longstreet' },
      ],
    },
    {
      id: 'relief',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'burnside', text: 'Send the 29th Massachusetts up to Fort Sanders, Captain Poe. I told Washington that we would give a good account of ourselves.', to: 'poe', places: ['Knoxville'] },
        { speaker: 'poe', text: 'We are giving one, General Burnside. It is getting to be a long one.', to: 'burnside' },
      ],
    },
    {
      id: 'jenkins_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'mjenkins', text: "Anderson's brigade is on its way to the fort, General Longstreet. I did ask last night what we would do if this attack fails.", to: 'longstreet' },
        { speaker: 'longstreet', text: 'And I told you, General Jenkins. If we go in with the idea that we shall fail, we will be sure to do so.', to: 'mjenkins' },
      ],
    },
    {
      id: 'on_the_wall',
      trigger: 'afterAction',
      when: (s) => ground(s, 'fort'),
      lines: [
        { speaker: 'mclaws', text: 'There is one of our flags on the wall of Fort Sanders! Two! Three!', to: 'longstreet', places: ['Fort Sanders'] },
        { speaker: 'fwjudge', text: 'Remember James Island, Highlanders! Get those rebels off our wall! I will have that flag, if you please.' },
        { speaker: 'narrator', text: 'In the real battle Sergeant Francis Judge took the flag of the 51st Georgia off the wall and carried it back into the fort under fire. He got the Medal of Honor for it. One gunner was seen fighting with an ax.' },
      ],
    },
    {
      id: 'capturing',
      trigger: 'afterAction',
      when: (s) => { const o = s.objectives[0]; return o.capturePoints < 20 && o.owner !== o.capturedBy; },
      lines: [
        { speaker: 'ferrero', text: 'Lieutenant Benjamin! There are Confederates in the fort!', to: 'snbenjamin', places: ['Fort Sanders'] },
        { speaker: 'snbenjamin', text: 'Yes, General Ferrero. They are capturing it. I was going to come and tell you.', to: 'ferrero' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 5 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'mclaws', text: 'Half of my men are lost, General Longstreet. They are being shot in that ditch like cattle in a pen.', to: 'longstreet', places: ['The ditch'] },
        { speaker: 'longstreet', text: 'I can see it, General McLaws.', to: 'mclaws' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'union') < 0.5,
      lines: [
        { speaker: 'poe', text: 'We are running out of men faster than they are running out of Georgians, Lieutenant Benjamin.', to: 'snbenjamin' },
        { speaker: 'snbenjamin', text: 'By the ordinary chances of war Fort Sanders should have fallen already, Captain Poe. Keep loading.', to: 'poe' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because Chattanooga is saved, and General Sherman is on his way with 25,000 men, General Burnside does not have to keep a reserve in the town: the 36th Massachusetts is in the line from the start.',
      unit: { id: 'u_36ma', side: 'union', type: 'infantry', name: '36th Massachusetts', leader: 'Maj. Arthur Goodell', x: 15, y: 6, hp: 62, order: line(16, 5) },
    },
    confederate: {
      text: "Because General Bragg held on at Chattanooga, the men he has lent General Longstreet can be used, and General Archibald Gracie's Alabamians attack with the first wave.",
      unit: { id: 'c_gracie', side: 'confederate', type: 'infantry', name: "Gracie's Alabamians", leader: 'Brig. Gen. Archibald Gracie', x: 10, y: 0, hp: 53 },
    },
  },

  outro: {
    union: [
      { speaker: 'burnside', text: 'Send out a white flag, Captain Poe, and tell General Longstreet that he may come and get his wounded. It is too cold to leave a man out there.', to: 'poe', places: ['The ditch'] },
      { speaker: 'snbenjamin', text: 'Fort Sanders was very weak, General Burnside. I would sooner not have it known.', to: 'burnside' },
      { speaker: 'narrator', text: 'The real battle took twenty minutes. The Confederates lost 813 men, and the garrison 13. Half an hour later General Longstreet heard that General Bragg had been beaten at Chattanooga four days before, and there was no longer any reason to be in Knoxville.' },
    ],
    confederate: [
      { speaker: 'longstreet', text: 'There, General McLaws. I said that the ditch was three feet deep.', to: 'mclaws' },
      { speaker: 'mclaws', text: 'It is now, General Longstreet. It is full.', to: 'longstreet' },
      { speaker: 'narrator', text: 'In the real battle the attack failed. General Longstreet had General McLaws put on trial for it, and one of the charges was that he had not brought ladders. The verdict was thrown out.' },
    ],
  },
};
