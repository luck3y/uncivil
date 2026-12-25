// Battle of the Crater, July 30, 1864
//
// One tile is very roughly 100 yards. North is up. The Union IX Corps is on the right, in its trench on the
// edge of the ravine where the Norfolk and Petersburg Railroad runs. The Confederate line runs down the middle,
// with Pegram's Salient sticking out of it. Behind it are the Jerusalem Plank Road and Cemetery Hill, with old
// Blandford Church, and behind those is Petersburg.
//
// Coal miners of the 48th Pennsylvania dug a tunnel of 511 feet under the salient and filled its end with four
// tons of powder. Burnside had trained his division of United States Colored Troops to lead the attack. The day
// before, Meade forbade it, and the commander of the division that went instead was chosen by lot. He was James
// Ledlie, who told his men little and spent the battle in a shelter behind the line. They went down into the
// crater and stayed there. The colored division was sent in hours later, when it was already lost, and many of
// its men were killed after they had surrendered.
//
// Dialog is dramatized. What is on record, and what isn't, is marked in comments. There are jokes here about
// generals, and none about what happened to the men.
//
// Main sources: Wikipedia's "Battle of the Crater", its orders of battle, "Henry Pleasants", "James H. Ledlie",
// "Edward Ferrero", "Stephen Elliott Jr." and "Decatur Dorsey"; Richard Wayne Lykes, "Campaign for Petersburg"
// (National Park Service, 1970); Henry Goddard Thomas, "The Colored Troops at Petersburg".
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  W=trench  o=house  t=Petersburg  *=Blandford Church

import type { AIOrder, GameState, Scenario } from '../engine/types';
import { CRATER_HISTORY } from './craterHistory';

const blown = (s: GameState) => !!s.works?.some((w) => w.terrain === 'crater');
const at = (x: number, y: number, radius = 0): AIOrder => ({ kind: 'defend', x, y, radius });

export const CRATER: Scenario = {
  id: 'crater-1864',
  title: 'The Crater',
  date: 'July 30, 1864',
  blurb:
    'The Union and Confederate armies have been looking at each other over the same trenches at Petersburg, Virginia, for six weeks. A regiment of Pennsylvania coal miners has had an idea, and four tons of powder are now under a Confederate fort. ' +
    'It is the best chance of the summer to end the war. All that is needed is for the generals not to spoil it.',
  history: CRATER_HISTORY,
  terrainNames: { fort: 'Trench', hill: 'Cemetery Hill', objective: 'Blandford Church', rail: 'Railroad', town: 'Petersburg' },
  width: 22,
  height: 15,
  mine: { side: 'union', from: { x: 14, y: 7 }, crater: [{ x: 10, y: 6 }, { x: 10, y: 7 }, { x: 10, y: 8 }] },
  map: [
    'tt.=..f..W....#..=..f.',
    't..=.f...W....#..=.f..',
    '.f.=h..f.W...W.#.=....',
    '..h=hh.f.W...W.#.=..f.',
    'f.*=hh.f.W...W.#.=.f..',
    '..h=hh..fW...W.#.=....',
    'f..=h.....W..W.#.=...f',
    '...=....W.W..W.#==.oo.',
    '.f.=......W..W.#.=....',
    '...=.o...W...W.#.=..f.',
    'f..=.....W...W.#.=.f..',
    '..==..f..W...W.#..=...',
    '.f=..f...W...W.#..=.f.',
    '..=.f....W....#..=...f',
    'f.=..f...W....#..=..f.',
  ],
  labels: [
    { text: 'Petersburg', aka: ['the city'], x: 1.2, y: 1.5, area: [[0, 0, 1, 1, 't']] },
    { text: 'Blandford Church', x: 1.6, y: 4.7, area: [[2, 4, 2, 4]] },
    { text: 'Cemetery Hill', aka: ['the hill', 'the crest'], x: 5, y: 2.6, area: [[2, 2, 5, 6, 'h']] },
    { text: 'Jerusalem Plank Road', aka: ['the plank road'], x: 3.4, y: 8.6, area: [[3, 6, 3, 11]] },
    { text: "Pegram's Salient", aka: ['the salient', 'the fort'], x: 10, y: 5.6, area: [[10, 6, 10, 8]] },
    { text: 'Gee house', x: 5, y: 9.6, area: [[5, 9, 5, 9]] },
    { text: 'The mine', aka: ['the tunnel'], x: 14, y: 6.6, area: [[14, 7, 14, 7]] },
    { text: 'The ravine', x: 15, y: 11.6, area: [[14, 2, 15, 12]] },
    { text: 'Taylor house', x: 19.6, y: 6.6, area: [[19, 7, 20, 7]] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  nightfall: 'The trenches are where they were this morning, except for one very large hole.',
  noRoutWhileWaiting: ['confederate'],
  routThreshold: { union: 0.28, confederate: 0.2 },
  objectives: [{ id: 'church', name: 'Blandford Church', x: 2, y: 4, owner: 'confederate', capturedBy: 'union' }],

  units: [
    // ---- Union: Burnside's IX Corps, three divisions in the trench, and the miners ----
    { id: 'u_48th', side: 'union', type: 'engineer', name: '48th Pennsylvania', leader: 'Lt. Col. Henry Pleasants', x: 14, y: 7, hp: 58, order: { kind: 'hold', radius: 0 } },
    { id: 'u_marshall', side: 'union', type: 'infantry', name: "Ledlie's 2nd Brigade (Marshall)", leader: 'Col. Elisha Marshall', x: 13, y: 7, hp: 71 },
    { id: 'u_bartlett', side: 'union', type: 'infantry', name: "Ledlie's 1st Brigade (Bartlett)", leader: 'Brig. Gen. William Bartlett', x: 13, y: 8, hp: 71 },
    { id: 'u_griffin', side: 'union', type: 'infantry', name: "Potter's 2nd Brigade (Griffin)", leader: 'Brig. Gen. Simon Griffin', x: 13, y: 6, hp: 81 },
    { id: 'u_bliss', side: 'union', type: 'infantry', name: "Potter's 1st Brigade (Bliss)", leader: 'Col. Zenas Bliss', x: 13, y: 5, hp: 81 },
    { id: 'u_hartranft', side: 'union', type: 'infantry', name: "Willcox's 1st Brigade (Hartranft)", leader: 'Brig. Gen. John Hartranft', x: 13, y: 9, hp: 81 },
    { id: 'u_humphrey', side: 'union', type: 'infantry', name: "Willcox's 2nd Brigade (Humphrey)", leader: 'Col. William Humphrey', x: 14, y: 9, hp: 76 },
    { id: 'u_michigan', side: 'union', type: 'sharpshooter', name: '1st Michigan Sharpshooters', leader: 'Capt. Elmer Dicey', x: 14, y: 8, hp: 65 },
    { id: 'u_monroe', side: 'union', type: 'artillery', name: 'IX Corps Guns (Monroe)', leader: 'Lt. Col. J. Albert Monroe', x: 13, y: 4, hp: 81 },
    { id: 'u_abbot', side: 'union', type: 'artillery', name: 'Siege Guns and Mortars (Abbot)', leader: 'Col. Henry Abbot', x: 13, y: 10, hp: 81 },

    // ---- Confederate: Bushrod Johnson's Division in the trench ----
    { id: 'c_18sc', side: 'confederate', type: 'infantry', name: "Elliott's 18th South Carolina", leader: 'Col. William Wallace', x: 10, y: 6, hp: 60, order: at(10, 6) },
    { id: 'c_pegrambat', side: 'confederate', type: 'artillery', name: "Pegram's Petersburg Battery", leader: 'Capt. Richard Pegram', x: 10, y: 7, hp: 60, order: at(10, 7) },
    { id: 'c_22sc', side: 'confederate', type: 'infantry', name: "Elliott's 22nd South Carolina", leader: 'Col. David Fleming', x: 10, y: 8, hp: 60, order: at(10, 8) },
    { id: 'c_elliott', side: 'confederate', type: 'infantry', name: "Elliott's Brigade (17th, 26th S.C.)", leader: 'Brig. Gen. Stephen Elliott', x: 8, y: 7, hp: 100, order: at(8, 7, 1) },
    { id: 'c_ransom', side: 'confederate', type: 'infantry', name: "Ransom's North Carolinians (McAfee)", leader: 'Col. Leroy McAfee', x: 9, y: 5, hp: 100, order: at(9, 5, 1) },
    { id: 'c_wise', side: 'confederate', type: 'infantry', name: "Wise's Virginians (Goode)", leader: 'Col. J. Thomas Goode', x: 9, y: 9, hp: 100, order: at(9, 9, 1) },
    { id: 'c_wright', side: 'confederate', type: 'artillery', name: "Wright's Battery", leader: 'Capt. Samuel Wright', x: 9, y: 3, hp: 100, order: at(9, 3) },
    { id: 'c_davidson', side: 'confederate', type: 'artillery', name: "Davidson's Battery (Chamberlayne)", leader: 'Lt. John Chamberlayne', x: 9, y: 11, hp: 100, order: at(9, 11) },
    { id: 'c_haskell', side: 'confederate', type: 'artillery', name: "Haskell's Battalion", leader: 'Maj. John Haskell', x: 4, y: 6, hp: 100, order: at(4, 6, 1) },
    { id: 'c_lamkin', side: 'confederate', type: 'mortar', name: 'Coehorn Mortars (Lamkin)', leader: 'Capt. James Lamkin', x: 7, y: 8, hp: 50, order: { kind: 'defend', x: 7, y: 8, radius: 1 } },
    // ---- both armies: the ambulances ----
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ninth Corps Ambulances', leader: "Surg. Patrick O'Connell", x: 18, y: 8, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: "Mahone's Surgeons", leader: 'Surgeons of the division', x: 6, y: 7, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_sigfried', side: 'union', type: 'infantry', name: "Ferrero's 1st Brigade, U.S.C.T. (Sigfried)", leader: 'Col. Joshua Sigfried', x: 21, y: 6, hp: 90 },
        { id: 'u_hgthomas', side: 'union', type: 'infantry', name: "Ferrero's 2nd Brigade, U.S.C.T. (H. Thomas)", leader: 'Col. Henry G. Thomas', x: 21, y: 8, hp: 90 },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [{ id: 'u_bell', side: 'union', type: 'infantry', name: "Turner's 3rd Brigade (Bell)", leader: 'Col. Louis Bell', x: 21, y: 4, hp: 65 }],
    },
    {
      turn: 4, side: 'confederate', from: 'west',
      units: [{ id: 'c_weisiger', side: 'confederate', type: 'infantry', name: "Mahone's Virginians (Weisiger)", leader: 'Col. David Weisiger', x: 0, y: 7, hp: 100 }],
    },
    {
      turn: 5, side: 'confederate', from: 'west',
      units: [{ id: 'c_hall', side: 'confederate', type: 'infantry', name: "Mahone's Georgians (Hall)", leader: 'Lt. Col. Matthew Hall', x: 0, y: 9, hp: 100 }],
    },
    {
      turn: 7, side: 'confederate', from: 'west',
      units: [{ id: 'c_sanders', side: 'confederate', type: 'infantry', name: "Mahone's Alabamians (Sanders)", leader: 'Brig. Gen. John C. C. Sanders', x: 0, y: 11, hp: 100 }],
    },
  ],

  characters: [
    { id: 'burnside', name: 'Ambrose Burnside', title: 'Maj. Gen., IX Corps', side: 'union', units: ['u_marshall', 'u_bartlett', 'u_griffin', 'u_bliss', 'u_hartranft', 'u_humphrey'], at: { x: 18, y: 6 } },
    { id: 'meade', name: 'George G. Meade', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 21, y: 7 } },
    { id: 'pleasants', name: 'Henry Pleasants', title: 'Lt. Col., 48th Pennsylvania', side: 'union', units: ['u_48th'] },
    { id: 'reese', name: 'Harry Reese', title: 'Sgt., 48th Pennsylvania', side: 'union', units: ['u_48th'], at: { x: 14, y: 7 } },
    { id: 'ledlie', name: 'James H. Ledlie', title: 'Brig. Gen., 1st Division, IX Corps', side: 'union', units: ['u_marshall', 'u_bartlett'], at: { x: 16, y: 8 } },
    { id: 'ferrero', name: 'Edward Ferrero', title: 'Brig. Gen., 4th Division, IX Corps', side: 'union', units: ['u_sigfried', 'u_hgthomas'], at: { x: 16, y: 8 } },
    { id: 'hgthomas', name: 'Henry G. Thomas', title: 'Col., 2nd Brigade, 4th Division', side: 'union', units: ['u_hgthomas'], at: { x: 21, y: 8 } },
    { id: 'dorsey', name: 'Decatur Dorsey', title: '39th U.S. Colored Troops, color bearer', side: 'union', units: ['u_sigfried'], at: { x: 21, y: 6 } },
    { id: 'potter', name: 'Robert B. Potter', title: 'Brig. Gen., 2nd Division, IX Corps', side: 'union', units: ['u_griffin', 'u_bliss'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 5, y: 9 } },
    { id: 'bjohnson', name: 'Bushrod Johnson', title: 'Maj. Gen., commanding the division in the line', side: 'confederate', units: ['c_18sc', 'c_22sc', 'c_elliott', 'c_ransom', 'c_wise'], at: { x: 4, y: 7 } },
    { id: 'selliott', name: 'Stephen Elliott Jr.', title: 'Brig. Gen., South Carolina brigade', side: 'confederate', units: ['c_elliott'] },
    { id: 'mahone', name: 'William Mahone', title: "Brig. Gen., Anderson's Division", side: 'confederate', units: ['c_weisiger', 'c_hall', 'c_sanders'], at: { x: 0, y: 7 } },
    { id: 'weisiger', name: 'David A. Weisiger', title: "Col., Mahone's old brigade", side: 'confederate', units: ['c_weisiger'], at: { x: 0, y: 7 } },
    { id: 'narrator', name: 'July 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Ambrose Burnside, and you command the Union Ninth Corps, on the right of the map. Your miners have dug a tunnel under Pegram's Salient, a fort that sticks out of the Confederate line, and filled the end of it with 8,000 pounds of gunpowder.",
      'To fire the mine, select the 48th Pennsylvania at the mouth of the tunnel and choose Fire mine. It destroys nearly everything on top of it, and stuns the enemy within 3 tiles: they cannot fire back, or act on their next turn.',
      'You choose when. If the 48th leaves the mouth of the mine, or is lost, there will be no explosion.',
      'Go around the crater, not into it. It takes a whole turn to climb down, there is no cover, and anyone at the edge hits you 30% harder.',
      "Brig. Gen. Edward Ferrero's division of U.S. Colored Troops, the freshest in the army, arrives on turn 3.",
      'VICTORY: If your infantry captures Blandford Church, on Cemetery Hill at the left of the map (which takes two or more turns), or you break the Confederate army (reduce it below 20% strength), then you have won.',
      'DEFEAT: If you fail to win within 12 turns, or fall below 28% strength, then the chance is gone and you will lose.',
    ],
    confederate: [
      "You are General Robert E. Lee, and your trenches are all that stands in front of the city of Petersburg. For weeks the men in Pegram's Salient, the fort that sticks out of your line, have heard digging under their feet. You dug tunnels of your own to find it, and found nothing.",
      'If the ground blows up, close the gap with whatever is left. The men near it will be stunned for a turn.',
      "Brig. Gen. William Mahone's brigades come from the west on turns 4, 5 and 7.",
      'A crater is a trap for whoever is in it. From its edge you hit them 30% harder.',
      'VICTORY: If you hold Blandford Church, on Cemetery Hill, through turn 12, or break the Union Ninth Corps (reduce it below 28% strength), then you have won.',
      'DEFEAT: If Blandford Church is captured, or you fall below 20% strength, then Petersburg is lost and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Petersburg, Virginia, Saturday, July 30, 1864, before dawn. Union miners have dug a tunnel under Pegram\'s Salient, a Confederate fort, and packed it with gunpowder. They lit the fuse at a quarter past three. It is now half past four, and nothing has happened.', places: ['The mine'] },
        // the draw is real, and so is Meade's order; the words are made up
        { speaker: 'burnside', text: 'I had one division, the colored troops, trained for this attack for two weeks. Yesterday you told me to use another, General Meade.', to: 'meade' },
        { speaker: 'meade', text: 'If the attack fails, the whole country will say that we threw the colored troops away. Which of your other divisions did you choose, General Burnside?', to: 'burnside' },
        { speaker: 'burnside', text: "I had their generals draw lots, sir. It is General Ledlie's.", to: 'meade' },
        { speaker: 'ledlie', text: 'I shall direct my division\'s attack from this shelter, behind our trench. It has a surgeon in it, and he has rum.', from: { x: 16, y: 8 } },
        // Reese and Lt. Jacob Douty went in and found the fuse burned out at a splice; the words are made up
        { speaker: 'pleasants', text: 'The fuse of the mine has gone out where two pieces of it were tied together. We asked for a better one. Somebody has to go into the tunnel and light it again.', places: ['The mine'] },
        { speaker: 'reese', text: "I'll go, Colonel Pleasants. If it is only slow, you will know before I do.", to: 'pleasants' },
      ],
    },
    {
      id: 'mine',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'mine',
      lines: [
        { speaker: 'narrator', text: 'The ground swells, breaks open and goes up: earth, guns and men, two hundred feet high. When it comes down there is a hole 170 feet long and 30 deep.', places: ["Pegram's Salient"] },
        // Burnside told him this was what Meade and his chief engineer thought ("clap-trap and nonsense"); the reply is made up
        { speaker: 'pleasants', text: 'The chief engineer of this army said that our mine was all clap-trap and nonsense.' },
        { speaker: 'reese', text: 'Shall we go and show him the hole, sir?', to: 'pleasants' },
        // he was asleep in a shelter close by, and went to find what was left of his brigade
        { speaker: 'selliott', text: 'Where is my Eighteenth South Carolina regiment? Where is the fort that it was in?' },
        { speaker: 'potter', text: 'Go around the crater! Around it! Do not go down in there!' },
      ],
    },
    {
      id: 'ladders',
      trigger: 'turnStart',
      when: (s) => s.turn === 2 && s.active === 'union' && blown(s),
      lines: [
        // true: nobody had brought the ladders or cleared the obstructions, and they lost ten minutes
        { speaker: 'narrator', text: 'Nobody has thought of ladders. The men stick bayonets in the wall of their own trench and climb out over them.' },
        { speaker: 'burnside', text: 'Has General Ledlie gone forward to the crater with his men?' },
        { speaker: 'ledlie', text: 'In spirit.', to: 'burnside', from: { x: 16, y: 8 } },
      ],
    },
    {
      id: 'in_the_pit',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'union' && s.terrain[u.y][u.x] === 'crater'),
      lines: [
        { speaker: 'narrator', text: 'Men who go down into the crater to help the wounded, or to look, or to take cover, find that the clay walls are too steep to climb out of.' },
        { speaker: 'potter', text: 'Get out of that hole! It is not a fort! It is a hole!' },
      ],
    },
    {
      id: 'colored_troops',
      trigger: 'turnStart',
      when: (s) => s.turn === 3 && s.active === 'union',
      lines: [
        // the rehearsals and the song are in Thomas's article: they sang it every night until the battle, and not after
        { speaker: 'hgthomas', text: 'The colored troops are here. Every man knows what to do: around the crater, right and left, and then for Cemetery Hill. They have practiced it for two weeks. They sang about it at night.', places: ['Cemetery Hill'] },
        { speaker: 'dorsey', text: 'We were told that we would go first, Colonel.', to: 'hgthomas' },
        { speaker: 'hgthomas', text: 'You should have.', to: 'dorsey' },
        { speaker: 'dorsey', text: 'Then we will go now. Where do you want the colors?', to: 'hgthomas' },
        // he and Ledlie did spend most of the battle in the shelter
        { speaker: 'ferrero', text: 'Take them forward, Colonel Thomas. I shall be along directly.', to: 'hgthomas', from: { x: 16, y: 8 } },
      ],
    },
    {
      id: 'mahone_comes',
      trigger: 'turnStart',
      when: (s) => s.turn === 4 && s.active === 'confederate',
      lines: [
        { speaker: 'relee', text: 'General Mahone, I need your brigades to close the gap. Can they leave their part of the trenches without being seen?', to: 'mahone' },
        // true: they slipped away a few at a time, as if going back for water
        { speaker: 'mahone', text: 'They have gone already, General Lee, a few at a time, with their canteens, as if to fetch water. I am bringing them myself.', to: 'relee' },
      ],
    },
    {
      id: 'telegrams',
      trigger: 'turnStart',
      when: (s) => s.turn === 5 && s.active === 'union' && !s.objectives.some((o) => o.owner === 'union'),
      lines: [
        { speaker: 'burnside', text: 'We are doing all we can to capture the top of Cemetery Hill, General Meade. It is hard work.', to: 'meade', places: ['Cemetery Hill'] },
        // real: from their telegrams at half past seven that morning (Official Records, vol. 40, part 1)
        { speaker: 'meade', text: 'What do you mean by hard work to take the crest?', to: 'burnside' },
        { speaker: 'burnside', text: 'That remark was unofficerlike and ungentlemanly.', to: 'meade' },
        { speaker: 'narrator', text: 'The crest is the top of Cemetery Hill. This is a real exchange, by telegraph, in the middle of the battle. The two generals are a mile apart.' },
      ],
    },
    {
      id: 'colors',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.unit?.id === 'u_sigfried' && ctx.unit.hp > 0,
      lines: [
        // he got the Medal of Honor for it
        { speaker: 'narrator', text: 'Decatur Dorsey, who was a slave in Maryland four months ago, runs ahead of the 39th U.S. Colored Troops and plants its flag on the enemy trench. When the line falls back he brings it off, and calls the men together around it.' },
        { speaker: 'dorsey', text: 'Here! On the colors! We are going back!' },
      ],
    },
    {
      id: 'weisiger_home',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.unit?.id === 'c_weisiger',
      lines: [
        // he was a Petersburg businessman, and so were many of the 12th Virginia
        { speaker: 'weisiger', text: 'Half of my Twelfth Virginia can see their own houses in Petersburg from here, General Mahone. They will not need a speech.', places: ['Petersburg'] },
        { speaker: 'mahone', text: 'Good, Colonel Weisiger. Hold your fire until you are at the edge of the crater.', to: 'weisiger' },
      ],
    },
    {
      id: 'heat',
      trigger: 'turnStart',
      when: (s) => s.turn === 9 && s.active === 'union' && blown(s),
      lines: [
        { speaker: 'narrator', text: 'It is half past ten. There is no shade and no water, and it is as hot as an oven. In the real battle the order to withdraw had been sent an hour ago, and General Burnside was still arguing with it.' },
      ],
    },
    {
      id: 'church_near',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'union' && u.type === 'infantry' && Math.abs(u.x - 2) + Math.abs(u.y - 4) <= 3) && !s.result,
      lines: [
        { speaker: 'relee', text: 'The Yankees are at Cemetery Hill, General Johnson. There is nothing behind us but the city of Petersburg.', places: ['Cemetery Hill', 'Petersburg'] },
        { speaker: 'bjohnson', text: 'I will find somebody to stop them, sir.', to: 'relee' },
      ],
    },
  ],

  // both are made up, though the brigades were near: Ord's XVIII Corps lent a division, and Harris's Mississippians stayed in Mahone's old line
  edge: {
    union: {
      text: "Your win at Atlanta has put everyone in a better temper. General Edward Ord lends you a brigade of his Eighteenth Corps without being asked twice.",
      unit: { id: 'u_ames', side: 'union', type: 'infantry', name: "Ames's Division, XVIII Corps", leader: 'Brig. Gen. Adelbert Ames', x: 15, y: 5, hp: 57 },
    },
    confederate: {
      text: "Your win at Atlanta has given everyone heart, and General Mahone can spare one more brigade: General Nathaniel Harris's Mississippians are already behind the line.",
      unit: { id: 'c_harris', side: 'confederate', type: 'infantry', name: "Mahone's Mississippians (Harris)", leader: 'Brig. Gen. Nathaniel Harris', x: 5, y: 8, hp: 55, order: at(6, 7, 2) },
    },
  },

  outro: {
    union: [
      { speaker: 'dorsey', text: 'You can see all of Petersburg from here, Colonel.', to: 'hgthomas', places: ['Petersburg'] },
      { speaker: 'burnside', text: 'General Meade, I have the honor to report that we have won, and that I am on the top of Cemetery Hill.', to: 'meade' },
      { speaker: 'ledlie', text: 'We did it!', from: { x: 16, y: 8 } },
      { speaker: 'narrator', text: 'In the real battle no Union soldier reached Cemetery Hill. The siege went on for eight more months. General Grant called it the saddest affair he had witnessed in the war, and said that he never expected to have such an opportunity again.' },
    ],
    confederate: [
      { speaker: 'mahone', text: 'The gap in our line is closed, General Lee.', to: 'relee' },
      { speaker: 'relee', text: 'Then we are where we were yesterday.', to: 'mahone' },
      { speaker: 'narrator', text: 'The real battle ended like this too. The Union lost 3,798 men and the Confederates 1,491. Many of the colored troops were killed after they had given themselves up. Before the battle they had sung every night in camp. Colonel Thomas remembered that afterward they did not sing that song again.' },
      { speaker: 'narrator', text: 'General Burnside lost his command. General Ledlie was put out of the army. Decatur Dorsey was given the Medal of Honor.' },
    ],
  },
};
