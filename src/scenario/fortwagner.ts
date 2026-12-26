// Second assault on Fort Wagner, Morris Island, South Carolina, July 18, 1863
//
// One tile is roughly 60 yards. The map is turned: north, and Charleston, is to the LEFT, so the Atlantic is along the top and the marshes
// of Vincent's Creek along the bottom. Morris Island is a strip of sand between the two, and at its narrowest the way to the fort is about
// sixty yards of beach. Three tiles of it here. A unit is a regiment, or half of one.
//
// The 31st North Carolina, which had been captured whole at Roanoke Island the year before, would not come out of the bombproof when the
// attack began, and the corner by the sea stood empty. Its order keeps it inside for the first turns.
//
// Dialog is dramatized. The real words in it, as they were remembered:
//   Strong: who will lift the flag and carry it on. Shaw: "I will." (Captain Luis Emilio, "A Brave Black Regiment", 1891)
//   Shaw: "I want you to prove yourselves", and "the eyes of thousands will look on what you do tonight" (the same)
//   Lewis Douglass: "not a man flinched", from his letter to Amelia Loguen two days later
//   Carney: "Boys, I only did my duty; the old flag never touched the ground!"
// The seven dollars a month were real, and so was the regiment's refusal to take them. The rest is made up.
//
// Main sources: Wikipedia's "Second Battle of Fort Wagner", and the articles on Shaw, Carney, Douglass, Strong and Putnam.
//
// Map legend:  w=Atlantic  ~=marsh  .=sand  h=sand hills  W=fort wall  F=moat  o=bombproof  *=the parade of Battery Wagner

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { FORT_WAGNER_HISTORY } from './fortwagnerHistory';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 0): AIOrder => ({ kind: 'defend', x, y, radius });
/** In reserve until turn `n`. */
const after = (x: number, y: number, n: number): AIOrder => ({ kind: 'defend', x, y, radius: 1, untilTurn: n });
const onWall = (s: GameState) => s.units.some((u) => u.side === 'union' && u.type === 'infantry' && u.x <= 8);

export const FORT_WAGNER: Scenario = {
  id: 'fort-wagner-1863',
  title: 'Fort Wagner',
  date: 'July 18, 1863',
  blurb:
    'Battery Wagner, a Confederate fort made of sand, guards the way to Charleston, South Carolina, at the end of a beach sixty yards wide. Six Union ironclads and forty guns have fired at it all day. ' +
    'At dusk the infantry goes in, and the regiment in front is the 54th Massachusetts, one of the first Black regiments of the North. A great many people have said that it will not fight.',
  history: FORT_WAGNER_HISTORY,
  terrainNames: { water: 'Atlantic Ocean', river: 'Marsh', plain: 'Sand', hill: 'Sand hills', fort: 'Sand wall', ford: 'Moat', house: 'Bombproof' },
  sandbar: true,
  width: 22,
  height: 15,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    '...WWWWWWFwwwwwwwwww..',
    '........WF............',
    '.....o..WF............',
    '.....*..WF......h...h.',
    '....o...WF..~~~...h...',
    '........WF~~~~~~..h.h.',
    '..~WWWWWW~~~~~~~..hh..',
    '~~~~~~~~~~~~~~~~..h...',
    '~~~~~~~~~~~~~~~~~.....',
    '~~~~~~~~~~~~~~~~~~....',
    '~~~~~~~~~~~~~~~~~~~...',
  ],
  labels: [
    { text: 'Battery Wagner', aka: ['the fort', 'that fort'], x: 5.5, y: 9.1, area: [[3, 4, 8, 10]] },
    { text: 'Atlantic Ocean', aka: ['the sea'], x: 15.5, y: 1.2, area: [[0, 0, 21, 3, 'w']] },
    { text: "Vincent's Creek", aka: ['the marsh'], x: 8, y: 12.5, area: [[0, 10, 18, 14, '~']] },
    { text: 'The sea bastion', aka: ['that corner'], x: 7.6, y: 3.6, area: [[7, 4, 8, 5]] },
    { text: 'The beach', x: 15, y: 4.6, area: [[10, 5, 21, 5]] },
    { text: 'To Charleston', x: 1.3, y: 3.6, area: [[0, 4, 2, 5]] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  assault: 8,
  noRoutWhileWaiting: ['union'],
  dark: { until: 12, cut: 0.5, dusk: true },
  routThreshold: { union: 0.2, confederate: 0 },
  objectives: [{ id: 'wagner', name: 'Battery Wagner', x: 5, y: 7, owner: 'confederate', capturedBy: 'union' }],
  nightfall: 'It is past ten, and too dark to see who is left. Battery Wagner has held.',

  units: [
    // ---- Union: Strong's brigade ----
    { id: 'u_54right', side: 'union', type: 'infantry', name: '54th Massachusetts, Right Wing', leader: 'Col. Robert Gould Shaw', x: 14, y: 5 },
    { id: 'u_54left', side: 'union', type: 'infantry', name: '54th Massachusetts, Left Wing', leader: 'Lt. Col. Edward Hallowell', x: 14, y: 6 },
    { id: 'u_6ct', side: 'union', type: 'infantry', name: '6th Connecticut', leader: 'Col. John Chatfield', x: 16, y: 5 },
    { id: 'u_48ny', side: 'union', type: 'infantry', name: '48th New York', leader: 'Col. William Barton', x: 16, y: 6 },
    { id: 'u_3nh', side: 'union', type: 'infantry', name: '3rd New Hampshire', leader: 'Col. John Jackson', x: 18, y: 5 },
    { id: 'u_9me', side: 'union', type: 'infantry', name: '9th Maine', leader: 'Col. Sabine Emery', x: 18, y: 6, hp: 70, under: 'badly hurt in the first assault, a week ago' },
    { id: 'u_76pa', side: 'union', type: 'infantry', name: '76th Pennsylvania', leader: 'Capt. John Littell', x: 17, y: 7, hp: 70, under: 'badly hurt in the first assault, a week ago' },
    // ---- Union: the guns, by land and sea ----
    { id: 'u_siege1', side: 'union', type: 'artillery', name: 'Siege Batteries, Right', leader: 'Lt. Col. Richard Jackson', x: 15, y: 7, order: guard(12, 7, 1) },
    { id: 'u_siege2', side: 'union', type: 'artillery', name: 'Siege Batteries, Left', leader: 'Capt. Loomis Langdon', x: 16, y: 8, order: guard(12, 6, 1) },
    { id: 'u_ironsides', side: 'union', type: 'ironclad', name: 'USS New Ironsides', leader: 'Capt. Stephen Rowan', x: 11, y: 2, hp: 45, under: 'no iron on her bow and stern', order: guard(10, 3, 1) },
    { id: 'u_montauk', side: 'union', type: 'ironclad', name: 'USS Montauk', leader: 'Rear Adm. John Dahlgren', x: 9, y: 2, hp: 40, under: 'few guns, and slow to load', order: guard(8, 3, 1) },

    // ---- Confederate: the garrison ----
    { id: 'c_51nc', side: 'confederate', type: 'infantry', name: '51st North Carolina, Right Wing', leader: 'Col. Hector McKethan', x: 8, y: 7, order: guard(8, 7) },
    { id: 'c_51left', side: 'confederate', type: 'infantry', name: '51st North Carolina, Left Wing', leader: 'Lt. Col. Caleb Hobson', x: 8, y: 6, order: guard(8, 6) },
    { id: 'c_charleston', side: 'confederate', type: 'infantry', name: 'Charleston Battalion', leader: 'Lt. Col. Peter Gaillard', x: 8, y: 9, order: guard(8, 9) },
    { id: 'c_chreserve', side: 'confederate', type: 'infantry', name: 'Charleston Battalion, Reserve Companies', leader: 'Maj. David Ramsay', x: 7, y: 8, order: guard(7, 8, 1) },
    { id: 'c_31nc', side: 'confederate', type: 'infantry', name: '31st North Carolina', leader: 'Lt. Col. Charles Knight', x: 5, y: 6, hp: 65, under: 'shaken by the shelling', order: after(5, 6, 5) },
    { id: 'c_southface', side: 'confederate', type: 'artillery', name: 'Guns of the Land Face', leader: 'Capt. William Buckner', x: 8, y: 8, order: guard(8, 8) },
    { id: 'c_seaface', side: 'confederate', type: 'artillery', name: 'Guns of the Sea Face', leader: 'Lt. Col. J. C. Simkins', x: 6, y: 4, order: guard(6, 4) },
    { id: 'c_creekguns', side: 'confederate', type: 'artillery', name: "Two Guns by Vincent's Creek", leader: 'Capt. W. L. DePass', x: 8, y: 10, hp: 75, under: 'only two guns', order: guard(8, 10) },
    { id: 'u_mortars', side: 'union', type: 'mortar', name: 'Siege Mortars', leader: '3rd Rhode Island Heavy Artillery', x: 17, y: 8, hp: 45, order: { kind: 'defend', x: 15, y: 7, radius: 2 } },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: '1st New York Engineers', leader: 'Col. Edward Serrell', x: 17, y: 5, hp: 50 },
  ],

  reinforcements: [
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_7nh', side: 'union', type: 'infantry', name: '7th New Hampshire', leader: 'Lt. Col. Joseph Abbott', x: 21, y: 5 },
        { id: 'u_62oh', side: 'union', type: 'infantry', name: '62nd Ohio', leader: 'Col. Francis Pond', x: 21, y: 6 },
        { id: 'u_67oh', side: 'union', type: 'infantry', name: '67th Ohio', leader: 'Col. Alvin Voris', x: 20, y: 5 },
        { id: 'u_100ny', side: 'union', type: 'infantry', name: '100th New York', leader: 'Col. George Dandy', x: 20, y: 6 },
      ],
    },
    {
      turn: 7, side: 'confederate',
      units: [{ id: 'c_32ga', side: 'confederate', type: 'infantry', name: '32nd Georgia', leader: 'Col. George P. Harrison', x: 0, y: 5, order: { kind: 'defend', x: 5, y: 7, radius: 3 } }],
    },
  ],

  characters: [
    { id: 'gillmore', name: 'Quincy A. Gillmore', title: 'Brig. Gen., Department of the South', side: 'union', at: { x: 21, y: 9 } },
    { id: 'seymour', name: 'Truman Seymour', title: 'Brig. Gen., commanding on Morris Island', side: 'union', at: { x: 19, y: 7 } },
    { id: 'gcstrong', name: 'George C. Strong', title: 'Brig. Gen., 1st Brigade', side: 'union', units: ['u_6ct', 'u_48ny', 'u_3nh', 'u_9me', 'u_76pa'] },
    { id: 'hsputnam', name: 'Haldimand S. Putnam', title: 'Col., 2nd Brigade', side: 'union', units: ['u_7nh', 'u_62oh', 'u_67oh', 'u_100ny'] },
    { id: 'rgshaw', name: 'Robert Gould Shaw', title: 'Col., 54th Massachusetts', side: 'union', units: ['u_54right'] },
    { id: 'whcarney', name: 'William H. Carney', title: 'Sgt., 54th Massachusetts', side: 'union', units: ['u_54right', 'u_54left'] },
    { id: 'lhdouglass', name: 'Lewis H. Douglass', title: 'Sgt. Maj., 54th Massachusetts', side: 'union', units: ['u_54left', 'u_54right'] },
    { id: 'taliaferro', name: 'William B. Taliaferro', title: 'Brig. Gen., commanding Battery Wagner', side: 'confederate', at: { x: 5, y: 7 } },
    { id: 'gaillard', name: 'Peter C. Gaillard', title: 'Lt. Col., Charleston Battalion', side: 'confederate', units: ['c_charleston', 'c_chreserve'] },
    { id: 'jhagood', name: 'Johnson Hagood', title: 'Brig. Gen., bringing up reinforcements', side: 'confederate', units: ['c_32ga'], at: { x: 0, y: 5 } },
    { id: 'narrator', name: 'July 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Brig. Gen. Truman Seymour, and you command the attack on Battery Wagner, the fort at the left of the map. Our cannon and ironclads have thrown nine thousand shells at it since morning, and Brig. Gen. Quincy Gillmore, who commands here, is sure that hardly anybody is left inside.',
      'There is one way in: up the beach, between the ocean and the marsh, where only three units can walk side by side. Then comes a ditch full of water, and then the wall of the fort.',
      "Col. Robert Gould Shaw's 54th Massachusetts leads, with the rest of Brig. Gen. George Strong's brigade behind it. Col. Haldimand Putnam's brigade comes on turn 4.",
      'It is getting dark. Anything fired from more than one tile away does half the damage, and the ships and the siege guns can hardly see the fort.',
      'The corner of the fort next to the sea, at the top, looks empty. Nobody knows why. Get there before the Confederates notice it too.',
      'VICTORY: If you capture Battery Wagner with infantry (it takes two or more turns) by the end of turn 12, then you have won. The garrison fights to the last man, so the fort has to be captured.',
      'DEFEAT: If you fail to capture the fort by then, or if your army falls below 20% of its strength after turn 4, then you will lose.',
    ],
    confederate: [
      'You are Brig. Gen. William Taliaferro, and you defend Battery Wagner, the fort at the left of the map. Nine thousand Yankee shells have fallen on it since morning. It is made of sand, so they have mostly moved the sand about.',
      'Now it is quiet, which means that the Yankees are coming. Your men are climbing out of the shelter under the fort, and digging out the cannon.',
      'The 31st North Carolina is not climbing out. It should be holding the corner by the sea, at the top, and nobody is there. Send somebody.',
      'It is getting dark, and anything fired from more than one tile away does half the damage. Let them come close.',
      'The Yankees can only come straight up the beach, from the right. Your cannon have never had such a target. Brig. Gen. Johnson Hagood brings the 32nd Georgia from Charleston on turn 7.',
      'VICTORY: If you still hold Battery Wagner at the end of turn 12, or if you reduce the Union army below 20% of its strength after turn 4, then you have won.',
      'DEFEAT: If you lose Battery Wagner, then you will lose. Your garrison will fight to the last man for it.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is a quarter to eight in the evening, on Morris Island in South Carolina. The 54th Massachusetts, a regiment of Black soldiers, has marched for two days without much sleep, and has had nothing to eat since morning. It is lying down on the beach in two lines, in front of everybody.', places: ['The beach'] },
        { speaker: 'gcstrong', text: 'If this man should fall, who will lift the flag and carry it on?', to: 'rgshaw' },
        { speaker: 'rgshaw', text: 'I will.', to: 'gcstrong' },
        { speaker: 'rgshaw', text: 'I want you to prove yourselves. The eyes of thousands will look on what you do tonight.', to: 'lhdouglass', places: ['Battery Wagner'] },
      ],
    },
    {
      id: 'bombproof',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'taliaferro', text: 'The Yankees are coming! Everybody out of the shelter and onto the walls! Where is the 31st North Carolina, Colonel Gaillard?', to: 'gaillard', places: ['The sea bastion'] },
        { speaker: 'gaillard', text: 'Still in the shelter, General Taliaferro. They were all captured last year, and they say that they did not care for it.', to: 'taliaferro' },
        { speaker: 'taliaferro', text: 'Well, hiding down there is the way to have it happen again! Nobody is holding the corner by the sea!', to: 'gaillard' },
      ],
    },
    {
      id: 'gillmore_sure',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'gillmore', text: 'We have fired nine thousand shells at Battery Wagner, General Seymour. I am an engineer, and I can tell you that nothing could live in there.', to: 'seymour', places: ['Battery Wagner'] },
        { speaker: 'seymour', text: 'Then who is shooting at my men from the wall, General Gillmore?', to: 'gillmore' },
      ],
    },
    {
      id: 'pay',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && !!(at(s, 'u_54left') || at(s, 'u_54right')),
      lines: [
        { speaker: 'lhdouglass', text: 'The army pays a white private thirteen dollars a month, Sergeant Carney. It offers us ten, less three for the clothes.', to: 'whcarney' },
        { speaker: 'whcarney', text: 'And how much are we taking, Sergeant Douglass?', to: 'lhdouglass' },
        { speaker: 'lhdouglass', text: 'Nothing, until it is thirteen. So tonight the 54th Massachusetts fights for free.', to: 'whcarney' },
        { speaker: 'narrator', text: 'The whole 54th Massachusetts refused its pay for eighteen months. In 1864 Congress gave in.' },
      ],
    },
    {
      id: 'putnam_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'hsputnam', text: 'I said this morning that we would all go into that fort like a flock of sheep, General Seymour. My brigade is going all the same.', to: 'seymour', places: ['The beach'] },
        { speaker: 'seymour', text: "General Strong's brigade needs help up there, Colonel Putnam. It needs you now, and not after we have talked about it.", to: 'hsputnam' },
      ],
    },
    {
      id: 'on_the_wall',
      trigger: 'afterAction',
      when: (s) => onWall(s),
      lines: [
        { speaker: 'gcstrong', text: 'Our men are on the wall of the fort! Look at the flag! Go in beside them, everybody!' },
        { speaker: 'taliaferro', text: 'The Yankees are on our wall, Colonel Gaillard. I want volunteers from any regiment to throw them off it. I will not be asking twice.', to: 'gaillard', places: ['The sea bastion'] },
      ],
    },
    {
      id: 'shaw_falls',
      trigger: 'afterAction',
      when: (s) => !at(s, 'u_54right'),
      lines: [
        { speaker: 'lhdouglass', text: 'Colonel Shaw is down. He was in front of all of us. Not a man flinched.' },
        { speaker: 'narrator', text: 'Colonel Robert Gould Shaw was 25 years old. In the real battle he was killed on top of the wall. The Confederates buried him in one grave with his men, which was meant as an insult. His father wrote that he could not have wished for a better place, or for better company.' },
      ],
    },
    {
      id: 'carney_flag',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6 && !!(at(s, 'u_54left') || at(s, 'u_54right')),
      lines: [
        { speaker: 'whcarney', text: 'Boys, I only did my duty. The old flag never touched the ground!', to: 'lhdouglass' },
        { speaker: 'narrator', text: 'In the real battle Sergeant William Carney was shot four times, and brought the flag back. He was born a slave in Virginia. He got the Medal of Honor for this, 37 years later.' },
      ],
    },
    {
      id: 'hagood_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'jhagood', text: 'I bring you the 32nd Georgia from Charleston, General Taliaferro, straight off the boat. Where do you want it?', to: 'taliaferro', places: ['To Charleston'] },
        { speaker: 'taliaferro', text: 'I wanted it here an hour ago, General Hagood. Now I want it wherever you hear shouting.', to: 'jhagood' },
      ],
    },
    {
      id: 'reserve',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'seymour', text: 'Where is General Stevenson? He has a whole brigade back there that has not fired a shot!', to: 'gillmore' },
        { speaker: 'gillmore', text: 'I am keeping that brigade in case something goes wrong, General Seymour.', to: 'seymour' },
      ],
    },
    {
      id: 'capturing',
      trigger: 'afterAction',
      when: (s) => { const o = s.objectives[0]; return o.capturePoints < 20 && o.owner !== o.capturedBy; },
      lines: [
        { speaker: 'gaillard', text: 'The Yankees are inside Battery Wagner, General Taliaferro! They are capturing the fort!', to: 'taliaferro', places: ['Battery Wagner'] },
        { speaker: 'taliaferro', text: 'I can see that, Colonel. I am standing on it.', to: 'gaillard' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'seymour', text: 'Half of the men I sent up that beach have been shot, General Gillmore, and nearly all of the colonels.', to: 'gillmore' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'confederate') < 0.55,
      lines: [
        { speaker: 'gaillard', text: 'We have lost nearly half of the garrison, General Taliaferro, and the sand is getting into the rifles.', to: 'taliaferro' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because General Lee was beaten at Gettysburg, nobody in Washington is holding troops back any more, and General Stevenson is told not to hold any back either: the 24th Massachusetts goes in with General Strong.",
      unit: { id: 'u_24ma', side: 'union', type: 'infantry', name: '24th Massachusetts', leader: 'Col. Francis Osborn', x: 19, y: 5 },
    },
    confederate: {
      text: "Because General Lee won at Gettysburg, Charleston can spare its best for the islands: more of the 1st South Carolina Artillery is in the fort, and keeps rifles for when the guns are buried.",
      unit: { id: 'c_1sc', side: 'confederate', type: 'infantry', name: '1st South Carolina Artillery (as infantry)', leader: 'Capt. Warren Adams', x: 7, y: 6, hp: 50, under: 'gunners fighting with muskets', order: { kind: 'defend', x: 8, y: 6, radius: 0 } },
    },
  },

  outro: {
    union: [
      { speaker: 'lhdouglass', text: 'I wish we had a hundred thousand colored troops. We would put an end to this war.', to: 'whcarney' },
      { speaker: 'whcarney', text: 'Well, Sergeant Douglass, people can stop wondering whether the first six hundred will fight.', to: 'lhdouglass' },
      { speaker: 'narrator', text: 'In the real battle the fort held, and the Union lost 1,500 men. But everybody had seen what the 54th did. By the end of the war about 180,000 Black men had joined the Union army, and President Lincoln said that it could not have been won without them.' },
    ],
    confederate: [
      { speaker: 'taliaferro', text: 'I have been in a good many battles, General Hagood, and I have not seen men attack like those Yankees. Any of them.', to: 'jhagood' },
      { speaker: 'jhagood', text: 'There are hundreds of them to bury in front of the fort, General Taliaferro.', to: 'taliaferro' },
      { speaker: 'narrator', text: 'In the real battle Battery Wagner held out for sixty days of shelling, and was then given up. Of the 600 men of the 54th Massachusetts, more than 270 were killed, wounded or missing. It never again had to prove that it would fight.' },
    ],
  },
};
