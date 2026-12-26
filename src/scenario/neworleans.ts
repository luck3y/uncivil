// Battle of Forts Jackson and St. Philip, April 24, 1862: the run past the forts below New Orleans
//
// One tile is very roughly 200 yards. North is up. The Mississippi comes in at the left, from New
// Orleans, 75 miles upstream, bends at the forts, and goes out at the bottom right toward the Gulf.
// Fort St. Philip is on the north bank and Fort Jackson on the south.
//
// For six days David Dixon Porter's mortar schooners had dropped shells on the forts, which did not fall.
// Three gunboats had opened a gap in the chain of hulks across the river. At three in the morning David
// Farragut took seventeen ships through it in the dark, meaning to pass the forts and not to fight them.
// Fourteen got by. The Confederate ships came out in three small fleets that took orders from three
// different people, and sank one Union ship, the Varuna, nine miles upriver.
//
// Dialog is dramatized. What is on record, and what isn't, is marked in comments.
//
// Main sources: Wikipedia's "Battle of Forts Jackson and St. Philip", "USS Varuna (1861)", "CSS Governor
// Moore", "CSS Manassas", "CSS Louisiana", "CSS McRae" and "CSS Stonewall Jackson".
//
// Map legend:  w=the river  c=chain of hulks  .=fields  f=swamp woods  W=fort

import type { AIOrder, GameState, Scenario } from '../engine/types';
import { NEW_ORLEANS_HISTORY } from './neworleansHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const FLEET = ['u_cayuga', 'u_pensacola', 'u_mississippi', 'u_oneida', 'u_varuna', 'u_kineo', 'u_hartford', 'u_brooklyn', 'u_richmond', 'u_sciota', 'u_itasca'];

const UPRIVER: AIOrder = { kind: 'exit' };
const IN_THE_FORT: AIOrder = { kind: 'hold', radius: 0 };

export const NEW_ORLEANS: Scenario = {
  id: 'new-orleans-1862',
  title: 'New Orleans',
  date: 'April 24, 1862',
  blurb:
    'New Orleans is the largest city in the South, and two forts and a chain across the Mississippi River are what keep the Union navy out of it. Commander David Dixon Porter promised that his mortars would flatten the forts in two days. ' +
    'This is the sixth. Flag Officer David Farragut, who commands the Union fleet, has decided to go past the forts instead, in the dark, and to discuss it afterward.',
  history: NEW_ORLEANS_HISTORY,
  terrainNames: { water: 'Mississippi River', fort: 'Fort wall', woods: 'Swamp' },
  width: 22,
  height: 15,
  coast: true, // for its brick forts
  naval: true,
  upstream: 'west',
  dark: { until: 6, cut: 0.5 },
  exit: { side: 'union', x: 0, need: 7, what: "Farragut's fleet", did: 'got past the forts' },
  rams: ['c_manassas', 'c_moore', 'c_stonewall', 'c_defense', 'c_mosher'],
  unarmed: ['c_mosher'],
  // the Louisiana's iron held; the Manassas was a low iron turtle; anchor chains hung over the sides of the Union ships
  armor: { c_louisiana: 0.3, c_manassas: 0.2, u_hartford: 0.15, u_brooklyn: 0.15, u_richmond: 0.15, u_pensacola: 0.15, u_mississippi: 0.15 },
  mortars: ['u_mortar1', 'u_mortar2'],
  aground: ['u_mortar1', 'u_mortar2', 'c_louisiana'],
  map: [
    'ffff.fff.ff..fff.ff.ff',
    'f.ff.f...f..ff..f...f.',
    'wwwwwf..f.....f.f..f.f',
    'wwwwwwww..WWW...f...f.',
    'wwwwwwwwwwWWWW.f..f...',
    'wwwwwwwwwwwwwwww...f.f',
    'wwwwwwwwwwwwwwwwwc....',
    'f.wwwwwwwwwwwwwwwcwwww',
    '.f..wwwwwwwwwwwwwwwwww',
    'f.f....f.wwwwwwwwwwwww',
    '.f.f.f.....WWWwwwcwwww',
    'ff..f..f...WWWW.fcwwww',
    '.f.f.f..f....f..f.wwww',
    'f..f..f..f.f..f..f.www',
    'ff.f.f.f..f.f.f.f.f.ww',
  ],
  labels: [
    { text: 'Fort St. Philip', x: 12, y: 2.4, area: [[10, 3, 13, 4, 'W']] },
    { text: 'Fort Jackson', aka: ['the fort'], x: 12.5, y: 12, area: [[11, 10, 14, 11, 'W']] },
    { text: 'The chain', aka: ['the chain'], x: 18.6, y: 5.6, area: [[17, 6, 17, 11, 'c']] },
    { text: 'The gap', aka: ['the gap'], x: 18.6, y: 8.5, area: [[17, 8, 17, 9, 'w']] },
    { text: 'Mississippi River', aka: ['the river'], x: 5, y: 6.5, area: [[0, 2, 21, 14, 'w']] },
    { text: 'To New Orleans', aka: ['the city', 'New Orleans'], x: 1.8, y: 1.4, area: [[0, 2, 0, 6, 'w']] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  nightfall: 'The sun is up, the gunners can see, and too few of the ships are past the forts.',
  routThreshold: { union: 0, confederate: 0 },
  objectives: [],

  units: [
    // ---- Union: the first division, Bailey's ----
    { id: 'u_cayuga', side: 'union', type: 'gunboat', name: 'USS Cayuga', leader: 'Capt. Theodorus Bailey', x: 18, y: 8, hp: 70, order: UPRIVER },
    { id: 'u_pensacola', side: 'union', type: 'gunboat', name: 'USS Pensacola', leader: 'Capt. Henry Morris', x: 18, y: 7, order: UPRIVER },
    { id: 'u_mississippi', side: 'union', type: 'gunboat', name: 'USS Mississippi', leader: 'Cmdr. Melancton Smith', x: 19, y: 7, order: UPRIVER },
    { id: 'u_oneida', side: 'union', type: 'gunboat', name: 'USS Oneida', leader: 'Cmdr. Samuel Phillips Lee', x: 19, y: 8, hp: 80, order: UPRIVER },
    { id: 'u_varuna', side: 'union', type: 'gunboat', name: 'USS Varuna', leader: 'Cmdr. Charles Boggs', x: 20, y: 7, hp: 75, order: UPRIVER },
    { id: 'u_kineo', side: 'union', type: 'gunboat', name: 'USS Kineo, Katahdin and Wissahickon', leader: 'Lts. Ransom, Preble and Albert Smith', x: 20, y: 8, hp: 80, order: UPRIVER },
    // ---- Union: the big ships ----
    { id: 'u_hartford', side: 'union', type: 'gunboat', name: 'USS Hartford', leader: 'Flag Officer David Farragut', x: 18, y: 9, order: UPRIVER },
    { id: 'u_brooklyn', side: 'union', type: 'gunboat', name: 'USS Brooklyn', leader: 'Capt. Thomas Craven', x: 19, y: 9, order: UPRIVER },
    { id: 'u_richmond', side: 'union', type: 'gunboat', name: 'USS Richmond', leader: 'Capt. James Alden', x: 20, y: 9, order: UPRIVER },
    // ---- Union: the last division, Bell's ----
    { id: 'u_sciota', side: 'union', type: 'gunboat', name: 'USS Sciota and Iroquois', leader: 'Capt. Henry Bell', x: 21, y: 9, hp: 80, order: UPRIVER },
    { id: 'u_itasca', side: 'union', type: 'gunboat', name: 'USS Itasca, Pinola and Winona', leader: 'Lts. Caldwell, Crosby and Nichols', x: 21, y: 10, hp: 60, order: UPRIVER },
    // ---- Union: the mortar schooners, tied to the bank ----
    { id: 'u_mortar1', side: 'union', type: 'gunboat', name: 'Mortar Schooners, 1st Division', leader: 'Cmdr. David Dixon Porter', x: 18, y: 11, hp: 70 },
    { id: 'u_mortar2', side: 'union', type: 'gunboat', name: 'Mortar Schooners, 2nd Division', leader: 'Cmdr. David Dixon Porter', x: 18, y: 12, hp: 70 },

    // ---- Confederate: the forts ----
    { id: 'c_jackson1', side: 'confederate', type: 'artillery', name: 'Fort Jackson, Barbette Guns', leader: 'Brig. Gen. Johnson Duncan', x: 13, y: 10, hp: 85, under: 'flooded, and shelled for days by the mortars', order: IN_THE_FORT },
    { id: 'c_jackson2', side: 'confederate', type: 'artillery', name: 'Fort Jackson, Water Battery', leader: 'Louisiana artillery', x: 14, y: 11, hp: 60, under: 'flooded, and shelled for days by the mortars', order: IN_THE_FORT },
    { id: 'c_jackson3', side: 'confederate', type: 'artillery', name: 'Fort Jackson, Casemate Guns', leader: 'Louisiana artillery', x: 11, y: 10, hp: 60, under: 'flooded, and shelled for days by the mortars', order: IN_THE_FORT },
    { id: 'c_philip1', side: 'confederate', type: 'artillery', name: 'Fort St. Philip, Lower Battery', leader: 'Louisiana artillery', x: 13, y: 4, hp: 80, under: 'many of its guns are old', order: IN_THE_FORT },
    { id: 'c_philip2', side: 'confederate', type: 'artillery', name: 'Fort St. Philip, Upper Battery', leader: 'Louisiana artillery', x: 10, y: 4, hp: 70, under: 'many of its guns are old', order: IN_THE_FORT },
    // ---- Confederate: the navy ----
    { id: 'c_louisiana', side: 'confederate', type: 'ironclad', name: 'CSS Louisiana', leader: 'Cmdr. Charles McIntosh', x: 9, y: 4, hp: 60, under: "her engines don't work" },
    { id: 'c_manassas', side: 'confederate', type: 'ironclad', name: 'CSS Manassas', leader: 'Lt. Alexander Warley', x: 9, y: 6, hp: 70, under: 'one gun, and thin iron', order: { kind: 'attack' } },
    { id: 'c_mcrae', side: 'confederate', type: 'gunboat', name: 'CSS McRae', leader: 'Lt. Thomas Huger', x: 7, y: 5, hp: 60, order: { kind: 'attack' } },
    { id: 'c_mosher', side: 'confederate', type: 'gunboat', name: 'Tug Mosher and Fire Raft', leader: 'Capt. Horace Sherman', x: 12, y: 6, hp: 70, order: { kind: 'attack' } },
    // ---- Confederate: the state of Louisiana's navy, and the River Defense Fleet, which is nobody's ----
    { id: 'c_moore', side: 'confederate', type: 'gunboat', name: 'Governor Moore', leader: 'Lt. Beverley Kennon', x: 4, y: 4, hp: 80, order: { kind: 'defend', x: 5, y: 5, radius: 2, untilTurn: 4 } },
    { id: 'c_stonewall', side: 'confederate', type: 'gunboat', name: 'Ram Stonewall Jackson', leader: 'Capt. G. M. Phillips', x: 2, y: 4, hp: 70, order: { kind: 'defend', x: 3, y: 5, radius: 2, untilTurn: 5 } },
    { id: 'c_defense', side: 'confederate', type: 'gunboat', name: 'River Defense Rams', leader: 'Capt. John Stephenson', x: 3, y: 6, hp: 60, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [],

  characters: [
    { id: 'farragut', name: 'David G. Farragut', title: 'Flag Officer, commanding the fleet', side: 'union', units: ['u_hartford'] },
    { id: 'tbailey', name: 'Theodorus Bailey', title: 'Capt., leading the first division', side: 'union', units: ['u_cayuga'] },
    { id: 'csboggs', name: 'Charles S. Boggs', title: 'Cmdr., USS Varuna', side: 'union', units: ['u_varuna'] },
    { id: 'hhbell', name: 'Henry H. Bell', title: 'Capt., leading the last division', side: 'union', units: ['u_sciota', 'u_itasca'] },
    { id: 'alden', name: 'James Alden', title: 'Capt., USS Richmond', side: 'union', units: ['u_richmond'] },
    { id: 'ddporter', name: 'David Dixon Porter', title: 'Cmdr., the mortar flotilla', side: 'union', units: ['u_mortar1', 'u_mortar2'] },
    { id: 'jkduncan', name: 'Johnson K. Duncan', title: 'Brig. Gen., commanding the forts', side: 'confederate', units: ['c_jackson1', 'c_jackson2', 'c_jackson3', 'c_philip1', 'c_philip2'] },
    { id: 'warley', name: 'Alexander F. Warley', title: 'Lt., CSS Manassas', side: 'confederate', units: ['c_manassas'] },
    { id: 'huger', name: 'Thomas B. Huger', title: 'Lt., CSS McRae', side: 'confederate', units: ['c_mcrae'] },
    { id: 'kennon', name: 'Beverley Kennon', title: 'Lt., Governor Moore', side: 'confederate', units: ['c_moore'] },
    { id: 'narrator', name: 'April 24, 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Flag Officer David Farragut, and you command the Union fleet on the lower Mississippi: ships, gunboats, and Commander David Dixon Porter's mortar schooners.",
      'Two forts stand between you and New Orleans: Fort Jackson on the lower bank of the map, and Fort St. Philip on the upper. You do not have to capture them. You have to get past them, to the left edge.',
      'The current is against you: each step to the left costs a ship 2 moves instead of 1. The enemy\'s ships come down the river with it.',
      "The river is closed by a chain, held up by old hulks. There is a gap in it two tiles wide, in the middle. A gunboat can also push through the chain itself, but that takes nearly all of a turn.",
      'It is dark until the end of turn 6. Until then, fire from more than one tile away does half the damage, theirs and yours. After that they can see you.',
      'The mortar schooners are tied to the bank. They reach 3 to 7 tiles, but can only hit the land. Beyond the forts wait an ironclad ram, steamboats armored with cotton, and a tug with a burning raft.',
      'VICTORY: If 7 of your 11 ships leave by the left edge of the map, then you have won.',
      'DEFEAT: If fewer than 7 have got past after 12 turns, or too few are left afloat to do it, then you will lose.',
    ],
    confederate: [
      'You are Brig. Gen. Johnson K. Duncan. You command the two forts below New Orleans, and you may ask favors of the ships.',
      'Fort Jackson and Fort St. Philip cover the bend. A chain of hulks closes the river except for a gap two tiles wide, straight in front of your guns.',
      'It is dark until the end of turn 6, and until then fire from more than one tile away does half the damage. Delay the Union fleet, which comes from the right, until the sun is up.',
      'The current is with you: it costs a ship 1 move to go down the river, to the right, and 2 to go up it.',
      'Your rams do double damage to a ship right beside them. The Manassas is covered in iron, and the others in cotton. The tug Mosher has no guns, but she has a raft, and the raft is on fire.',
      'The Louisiana is the strongest ship on the river. She was launched without working engines, and is tied to the bank.',
      'VICTORY: If fewer than 7 of the 11 Union ships leave by the left edge of the map in 12 turns, then you have won.',
      'DEFEAT: If seven Union ships get past the forts, then New Orleans is lost and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The Mississippi below New Orleans, a little after three in the morning. Commander Porter\'s mortars have been firing at Fort Jackson and Fort St. Philip for six days.' },
        // he had promised it to the Navy Department; the words here are made up
        { speaker: 'farragut', text: 'You told Washington that your mortars would flatten both forts in forty-eight hours, Commander Porter.', to: 'ddporter' },
        { speaker: 'ddporter', text: 'I did not say which forty-eight hours, Flag Officer Farragut.', to: 'farragut' },
        { speaker: 'farragut', text: 'Then we go past the forts now, in the dark. Every ship is to go through the gap in the chain and on up the river to New Orleans, and nobody stops to argue with a fort.', places: ['The gap'] },
        // from his telegram of the day before
        { speaker: 'jkduncan', text: 'God is certainly protecting us. We are still cheerful.' },
        { speaker: 'jkduncan', text: 'Fort Jackson is on fire, and the river is running into it. I would not have thought that a fort could be both.', places: ['Fort Jackson'] },
      ],
    },
    {
      id: 'through_the_gap',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'move' && ctx.unit?.side === 'union' && ctx.unit.x < 17 && ctx.unit.x > 0,
      lines: [
        { speaker: 'tbailey', text: 'We are past the chain! I do not think that the forts have seen us.', places: ['The chain'] },
        { speaker: 'jkduncan', text: 'Yankee ships are past the chain! Every gun that can reach them, open fire!' },
        { speaker: 'tbailey', text: 'I may have spoken too soon.' },
      ],
    },
    {
      id: 'command',
      trigger: 'turnStart',
      when: (s) => s.turn === 2 && s.active === 'confederate',
      lines: [
        // there really were three fleets, and Stephenson did refuse to take the navy's orders
        { speaker: 'jkduncan', text: 'Signal our ships to come down the river and help the forts.' },
        { speaker: 'huger', text: 'Which ships, General? The Confederate Navy, the Navy of Louisiana, or the River Defense Fleet?', to: 'jkduncan' },
        { speaker: 'jkduncan', text: 'All of them!', to: 'huger' },
        { speaker: 'huger', text: 'The River Defense Fleet does not take orders from the army or the navy, General Duncan. It has that in writing.', to: 'jkduncan' },
      ],
    },
    {
      id: 'pork',
      trigger: 'turnStart',
      when: (s) => s.turn === 3 && s.active === 'union' && !!unit(s, 'u_varuna'),
      lines: [
        // they did burn it; the words are made up
        { speaker: 'csboggs', text: 'The Varuna needs more steam! What else have we got on board that burns?' },
        { speaker: 'narrator', text: "The Varuna's crew fed barrels of pork into her furnaces. For a while she was the fastest ship on the river, and she smelled like breakfast." },
      ],
    },
    {
      id: 'manassas',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'attack' && ctx.unit?.id === 'c_manassas' && !s.result,
      lines: [
        { speaker: 'warley', text: 'The Manassas has rammed something large. Is it one of the Yankees?' },
        // the forts did fire on the Manassas, not knowing her from the Union ships
        { speaker: 'jkduncan', text: 'There is a low black ship out there. Fire at that one as well!' },
        { speaker: 'warley', text: 'Our own forts are firing at the Manassas. Somebody tell the forts.' },
      ],
    },
    {
      id: 'raft',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.unit?.id === 'c_mosher',
      lines: [
        { speaker: 'narrator', text: 'The Confederate tug Mosher, which has not a single gun, comes out of the smoke, pushing a burning raft against a Union ship.' },
        // a shipmate remembered him saying something like it when the raft set the Hartford alight; these words are made up
        { speaker: 'farragut', text: 'Put out the fire on the ship first, boys, and then sink that tug.' },
      ],
    },
    {
      id: 'huger_lights',
      trigger: 'turnStart',
      when: (s) => s.turn === 3 && s.active === 'confederate' && !!unit(s, 'c_mcrae'),
      lines: [
        // she did look like one of the new Union gunboats, and the first ships let her be
        { speaker: 'huger', text: 'The Yankee ships keep steaming past the McRae without firing. They think that we are one of theirs.' },
        { speaker: 'huger', text: 'Open fire on them, and let us clear that up.' },
      ],
    },
    {
      id: 'kennon',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.unit?.id === 'c_moore',
      lines: [
        // he really did fire through his own deck, twice, and used the hole; the words are made up
        { speaker: 'kennon', text: 'We are too close to the Yankee ship. Our front cannon will not point low enough to hit it. The bow of our own ship is in the way.' },
        { speaker: 'kennon', text: 'Then shoot through the bow.' },
        { speaker: 'narrator', text: 'In the real battle Lieutenant Kennon really did that. The second shot went through the hole made by the first.' },
      ],
    },
    {
      id: 'varuna_lost',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'u_varuna') && !s.escaped.includes('u_varuna') && !s.result,
      lines: [
        { speaker: 'csboggs', text: 'The Varuna is sinking. Run her into the river bank, tie her to the trees, and keep firing until the guns are under water.' },
        // as his biography has it: she was tied to the trees, and fought until the water was over the gun tracks
        { speaker: 'narrator', text: 'Eight men of the Varuna were given the Medal of Honor.' },
      ],
    },
    {
      id: 'first_past',
      trigger: 'afterAction',
      when: (s) => s.escaped.length === 1 && !s.result,
      lines: [
        { speaker: 'tbailey', text: 'The first of our ships is past the forts. There is nothing between us and New Orleans now but seventy-five miles of river.', places: ['To New Orleans'] },
        { speaker: 'ddporter', text: 'You see, Flag Officer Farragut? My mortars have worn the forts down.' },
        { speaker: 'farragut', text: 'Keep firing your mortars at the forts, Commander Porter. It gives them something to look at other than us.', to: 'ddporter' },
      ],
    },
    {
      id: 'dawn',
      trigger: 'turnStart',
      when: (s) => s.turn === 7 && s.active === 'union',
      lines: [
        { speaker: 'narrator', text: 'The sky is getting light behind the fleet.' },
        { speaker: 'jkduncan', text: 'There are the Yankee ships! Gunners, you have been asking all night for something to aim at.' },
        // his last three gunboats did turn back, because of the dawn
        { speaker: 'hhbell', text: 'It is getting very easy for the forts to see us, Flag Officer Farragut.', to: 'farragut' },
        { speaker: 'farragut', text: 'Then get past them, Captain Bell, and do not wait for anybody.', to: 'hhbell' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => !s.result && s.units.filter((u) => FLEET.includes(u.id)).length + s.escaped.length <= 8,
      lines: [
        { speaker: 'alden', text: 'We are losing too many ships, Flag Officer Farragut. Do we turn back?' },
        { speaker: 'farragut', text: 'No, Captain Alden. If we turn around, we have to pass the same guns again. Go on up the river.' },
      ],
    },
  ],

  // the Colorado was too deep to get over the bar; the battery is made up
  edge: {
    union: {
      text: 'Because General Grant held at Shiloh, the enemy has sent its best boats up the river to face him: the sailing ship Portsmouth can be spared from guarding the mortars.',
      unit: { id: 'u_portsmouth', side: 'union', type: 'gunboat', name: 'USS Portsmouth', leader: 'Cmdr. Samuel Swartwout', x: 21, y: 8, hp: 80, order: UPRIVER },
    },
    confederate: {
      text: 'Because General Grant was beaten at Shiloh, guns can be spared for the lower river: another battery stands on the bank above Fort Jackson.',
      unit: { id: 'c_quarantine', side: 'confederate', type: 'artillery', name: 'Quarantine Battery', leader: 'Louisiana artillery', x: 6, y: 9, hp: 60, under: 'a small battery', order: IN_THE_FORT },
    },
  },

  outro: {
    union: [
      { speaker: 'farragut', text: 'We are past the forts. Signal the fleet to anchor, wash the decks, and count who is here. Then we go on to New Orleans.' },
      { speaker: 'jkduncan', text: 'We have not lost Fort Jackson or Fort St. Philip. They have simply been left behind.' },
      { speaker: 'narrator', text: 'In the real battle, Farragut reached New Orleans the next day. The Confederate army had gone, and there was nobody to defend the city. A few days after that, the men of Fort Jackson mutinied, and General Duncan had to give up both forts to Commander Porter.' },
      { speaker: 'ddporter', text: 'I would like it noted that the forts surrendered to my mortars.' },
    ],
    confederate: [
      { speaker: 'jkduncan', text: 'The Yankee fleet has not got past us. Cease firing, and see if there is anything in Fort Jackson that is still dry.' },
      { speaker: 'kennon', text: 'The navy did its part, General Duncan. The Governor Moore could use some repairs.', to: 'jkduncan' },
      { speaker: 'narrator', text: 'In the real battle fourteen of the seventeen ships got past the forts, and New Orleans fell without a fight.' },
    ],
  },
};
