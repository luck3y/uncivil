// Battle of Mobile Bay, August 5, 1864
//
// One tile is very roughly 500 yards. North is up: the Gulf of Mexico is at the bottom and the
// lower bay at the top. The way in runs between Fort Morgan, on the tip of Mobile Point at the
// right, and Fort Gaines, on Dauphin Island at the left. The real entrance is about three miles
// wide, and is squeezed here. Most of it was closed with torpedoes, as mines were called; a gap
// some 500 yards wide was left open for blockade runners, right under the guns of Fort Morgan.
//
// David Farragut took four monitors and fourteen wooden ships in. The wooden ships were lashed
// together in pairs, so that a ship that lost her engine could be carried through by the other.
// The Tecumseh, leading the monitors, steered across the edge of the minefield to get at the
// ironclad Tennessee, struck a torpedo and sank in moments, with 94 men. The Brooklyn stopped,
// and the Hartford went around her, through the torpedoes. None of the others went off.
// Franklin Buchanan then brought the Tennessee out alone against the whole fleet.
//
// Dialog is dramatized. What is on record, and what isn't, is marked in comments.
//
// Main sources: Wikipedia's "Battle of Mobile Bay", "CSS Tennessee (1863)", "USS Tecumseh
// (1863)", "Tunis Craven", "Franklin Buchanan" and "Richard Lucian Page".
//
// Map legend:  w=the bay and the Gulf  m=torpedoes  .=island  ==road  W=fort  o=house  f=scrub

import type { AIOrder, GameState, Scenario } from '../engine/types';
import { MOBILE_BAY_HISTORY } from './mobilebayHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const inMines = (s: GameState, u?: { x: number; y: number }) => !!u && s.terrain[u.y][u.x] === 'mines';

/** The computer's fleet runs past the forts for the Tennessee, instead of stopping to fight them. */
const PAST_THE_FORTS: AIOrder = { kind: 'defend', x: 12, y: 6, radius: 1, hunt: ['c_tennessee'] };

export const MOBILE_BAY: Scenario = {
  id: 'mobile-bay-1864',
  title: 'Mobile Bay',
  date: 'August 5, 1864',
  blurb:
    'Mobile is the last port the Confederacy has left on the Gulf east of Texas. Two forts guard the way in, and torpedoes close all of it but a gap under the guns. ' +
    'Behind them waits the ironclad Tennessee. Admiral David Farragut, 63 years old, has had himself a good breakfast and means to go in anyway.',
  history: MOBILE_BAY_HISTORY,
  coast: true,
  // the lighthouse stood beside Fort Morgan; the Tecumseh fired her first two shots at it
  scenery: [{ kind: 'lighthouse', x: 17, y: 11 }],
  terrainNames: { water: 'Mobile Bay', fort: 'Fort wall', woods: 'Pines and scrub' },
  width: 22,
  height: 15,
  naval: true,
  torpedoes: 'confederate',
  flagship: { side: 'confederate', unit: 'c_tennessee', name: 'CSS Tennessee', armor: 0.55, lost: 'The Tennessee has struck her colors.' },
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    '.f....wwwwwwwwwwf.....',
    '.====WmmmmmmmwwWW=====',
    'f..o.WmmmmmmmwwWW=..f.',
    '..f..WmmmmmmmwwWW.....',
    '...f.wwwwwwwwwww..f...',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwwwwwwwwwwwwww',
  ],
  labels: [
    { text: 'Mobile Bay', aka: ['the bay'], x: 4, y: 2.5, area: [[0, 0, 21, 6, 'w']] },
    { text: 'Torpedoes', aka: ['the torpedoes', 'the minefield'], x: 8.5, y: 7.4, area: [[6, 8, 12, 10, 'm']] },
    { text: 'The channel', aka: ['the channel', 'the gap'], x: 13.5, y: 7.4, area: [[13, 8, 14, 10, 'w']] },
    { text: 'Fort Morgan', aka: ['the fort'], x: 18, y: 10.4, area: [[15, 8, 16, 10, 'W']] },
    { text: 'Fort Gaines', x: 3.5, y: 11.4, area: [[5, 8, 5, 10, 'W']] },
    { text: 'Dauphin Island', x: 2, y: 6.6, area: [[0, 7, 5, 11]] },
    { text: 'Mobile Point', x: 19.5, y: 6.6, area: [[16, 7, 21, 11]] },
    { text: 'Gulf of Mexico', aka: ['the Gulf'], x: 4, y: 13.5, area: [[0, 12, 21, 14, 'w']] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  nightfall: "The Tennessee still flies her flag, and Farragut's coal and shells are running out.",
  routThreshold: { union: 0.25, confederate: 0 },
  objectives: [],

  units: [
    // ---- Union: the monitors, in the column nearest to Fort Morgan ----
    // the computer sends the Tecumseh where Craven took her, across the torpedoes
    { id: 'u_tecumseh', side: 'union', type: 'ironclad', name: 'USS Tecumseh', leader: 'Cmdr. Tunis Craven', x: 13, y: 12, order: { kind: 'defend', x: 11, y: 9, radius: 0, untilTurn: 4 } },
    { id: 'u_manhattan', side: 'union', type: 'ironclad', name: 'USS Manhattan', leader: 'Her captain', x: 14, y: 13, order: PAST_THE_FORTS },
    { id: 'u_chickasaw', side: 'union', type: 'ironclad', name: 'USS Winnebago and Chickasaw', leader: 'River monitors', x: 14, y: 14, hp: 80, order: PAST_THE_FORTS },
    // ---- Union: the wooden ships, lashed in pairs ----
    { id: 'u_brooklyn', side: 'union', type: 'gunboat', name: 'USS Brooklyn, with Octorara', leader: 'Capt. James Alden', x: 12, y: 12, order: PAST_THE_FORTS },
    { id: 'u_hartford', side: 'union', type: 'gunboat', name: 'USS Hartford, with Metacomet', leader: 'Capt. Percival Drayton', x: 12, y: 13, order: PAST_THE_FORTS },
    { id: 'u_richmond', side: 'union', type: 'gunboat', name: 'USS Richmond, with Port Royal', leader: 'Her captain', x: 12, y: 14, hp: 90, order: PAST_THE_FORTS },
    { id: 'u_lackawanna', side: 'union', type: 'gunboat', name: 'USS Lackawanna, with Seminole', leader: 'Her captain', x: 11, y: 13, hp: 90, order: PAST_THE_FORTS },
    { id: 'u_monongahela', side: 'union', type: 'gunboat', name: 'USS Monongahela, with Kennebec', leader: 'Her captain', x: 11, y: 14, hp: 90, order: PAST_THE_FORTS },
    // ---- Union: Granger's men, ashore on Dauphin Island ----
    { id: 'u_granger1', side: 'union', type: 'infantry', name: "Granger's Infantry", leader: 'Maj. Gen. Gordon Granger', x: 0, y: 10, hp: 60 },
    { id: 'u_granger2', side: 'union', type: 'artillery', name: "Granger's Battery", leader: 'Dragged through the sand', x: 0, y: 8, hp: 50 },

    // ---- Confederate: the forts ----
    { id: 'c_morgan1', side: 'confederate', type: 'artillery', name: 'Fort Morgan, Channel Guns', leader: 'Brig. Gen. Richard Page', x: 15, y: 9, hp: 60, order: { kind: 'hold', radius: 0 } },
    { id: 'c_morgan2', side: 'confederate', type: 'artillery', name: 'Fort Morgan, Water Battery', leader: 'Heavy artillery', x: 15, y: 10, hp: 60, order: { kind: 'hold', radius: 0 } },
    { id: 'c_morgan3', side: 'confederate', type: 'artillery', name: 'Fort Morgan, Bay Guns', leader: 'Heavy artillery', x: 15, y: 8, hp: 60, order: { kind: 'hold', radius: 0 } },
    { id: 'c_gaines1', side: 'confederate', type: 'artillery', name: 'Fort Gaines Guns', leader: 'Col. Charles Anderson', x: 5, y: 9, hp: 60, order: { kind: 'hold', radius: 0 } },
    { id: 'c_gaines2', side: 'confederate', type: 'infantry', name: 'Fort Gaines Garrison', leader: 'Col. Charles Anderson', x: 5, y: 8, hp: 50, order: { kind: 'hold', radius: 0 } },
    // ---- Confederate: the squadron ----
    { id: 'c_tennessee', side: 'confederate', type: 'ironclad', name: 'CSS Tennessee', leader: 'Cmdr. James Johnston', x: 12, y: 3, order: { kind: 'defend', x: 12, y: 3, radius: 1, untilTurn: 4 } },
    { id: 'c_selma', side: 'confederate', type: 'gunboat', name: 'CSS Selma', leader: 'Her captain', x: 10, y: 4, hp: 70, order: { kind: 'defend', x: 10, y: 4, radius: 1, untilTurn: 4 } },
    { id: 'c_gaines', side: 'confederate', type: 'gunboat', name: 'CSS Gaines', leader: 'Her captain', x: 12, y: 5, hp: 70, order: { kind: 'defend', x: 12, y: 5, radius: 1, untilTurn: 4 } },
    { id: 'c_morgan', side: 'confederate', type: 'gunboat', name: 'CSS Morgan', leader: 'Her captain', x: 15, y: 5, hp: 70, order: { kind: 'defend', x: 14, y: 5, radius: 1, untilTurn: 4 } },
  ],

  reinforcements: [],

  characters: [
    { id: 'farragut', name: 'David G. Farragut', title: 'Rear Adm., commanding the fleet', side: 'union', at: 'u_hartford' },
    { id: 'drayton', name: 'Percival Drayton', title: 'Capt., USS Hartford', side: 'union', units: ['u_hartford'] },
    { id: 'jouett', name: 'James E. Jouett', title: 'Lt. Cmdr., USS Metacomet', side: 'union', at: 'u_hartford' },
    { id: 'alden', name: 'James Alden', title: 'Capt., USS Brooklyn', side: 'union', units: ['u_brooklyn'] },
    { id: 'craven', name: 'Tunis A. M. Craven', title: 'Cmdr., USS Tecumseh', side: 'union', units: ['u_tecumseh'] },
    { id: 'collins', name: 'John Collins', title: 'Pilot of the Tecumseh', side: 'union', at: 'u_tecumseh' },
    { id: 'granger', name: 'Gordon Granger', title: 'Maj. Gen., on Dauphin Island', side: 'union', units: ['u_granger1', 'u_granger2'] },
    { id: 'buchanan', name: 'Franklin Buchanan', title: 'Adm., commanding the squadron', side: 'confederate', at: 'c_tennessee' },
    { id: 'jdjohnston', name: 'James D. Johnston', title: 'Cmdr., CSS Tennessee', side: 'confederate', units: ['c_tennessee'] },
    { id: 'page', name: 'Richard L. Page', title: 'Brig. Gen., Fort Morgan', side: 'confederate', units: ['c_morgan1', 'c_morgan2', 'c_morgan3'] },
    { id: 'narrator', name: 'August 5, 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command Admiral Farragut's fleet off Mobile Bay: four monitors, and wooden ships lashed together in pairs so that each can carry the other through.",
      'The way in lies between two forts. Torpedoes close all of it but a gap, and the gap is under the guns of Fort Morgan.',
      'A ship that stops among the torpedoes has 1 chance in 5 of striking one, which costs her 80% of her health: enough to sink most of them. Most have been under water too long to go off. Nobody can tell you which.',
      'Behind the forts is the Tennessee, the strongest ironclad that the South has built. Your monitors can hurt her. Your wooden ships had better be many, and close.',
      "General Granger's men are ashore on Dauphin Island, to keep Fort Gaines busy.",
      'VICTORY: Sink or take the CSS Tennessee. Her armor takes 55% off the damage of every hit.',
      'DEFEAT: The Tennessee still afloat after 12 turns, or your force below 25% strength. In this battle, ships count toward your strength.',
    ],
    confederate: [
      "You command Admiral Buchanan's squadron and the forts at the mouth of Mobile Bay.",
      'Fort Morgan covers the open channel. Everything west of it is sown with torpedoes. Your own pilots know the way through them.',
      'A Union ship that stops among them has 1 chance in 5 of striking one. Your guns only have to make the channel look worse.',
      'You have three wooden gunboats and one ship that matters. The Tennessee has five inches of iron and more on her sides, and engines out of a river steamer. She is strong, but she is slow, and there is only one of her.',
      'VICTORY: Keep the CSS Tennessee afloat through turn 12, or break the Union force (reduce it below 25% strength).',
      'DEFEAT: Lose the CSS Tennessee. In this battle, ships count toward the strength of both sides.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        // the Tecumseh really did open the battle by firing at the lighthouse, to test her guns
        { speaker: 'narrator', text: "The mouth of Mobile Bay, a little before seven in the morning. The Tecumseh fires the first shot of the battle at Fort Morgan's lighthouse, to test her guns." },
        { speaker: 'craven', text: 'Direct hit. The guns work.' },
        { speaker: 'page', text: 'They have opened fire on the lighthouse. Is the lighthouse armed?', places: ['Fort Morgan'] },
        { speaker: 'farragut', text: 'Signal the fleet: close order. And somebody help me up this rigging. I cannot see a thing down here for smoke.', to: 'drayton' },
        // he was tied there on Drayton's orders; the words are made up
        { speaker: 'drayton', text: 'Tie the Admiral to something. He is sixty-three, and he will not come down.' },
      ],
    },
    {
      id: 'damn',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'move' && !ctx.mine && ctx.unit?.side === 'union' && ctx.unit.id !== 'u_tecumseh' && inMines(s, ctx.unit),
      lines: [
        { speaker: 'alden', text: 'Torpedoes ahead!', to: 'farragut', places: ['Torpedoes'] },
        // close to the usual version. Nobody printed the words until years later, and men who were there doubted that anyone could have heard them
        { speaker: 'farragut', text: 'Damn the torpedoes! Four bells! Captain Drayton, go ahead! Jouett, full speed!' },
        { speaker: 'narrator', text: 'Perhaps he said it. It was not printed until years later, and the guns were very loud.' },
        // made up, though men below decks did say that they heard the triggers click against the hull
        { speaker: 'jouett', text: 'Sir, the men below can hear them clicking against the hull.', to: 'drayton' },
        { speaker: 'drayton', text: 'Clicking is good. Tell them that clicking is very good.', to: 'jouett' },
      ],
    },
    {
      id: 'tecumseh',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'u_tecumseh') && !s.result,
      lines: [
        { speaker: 'narrator', text: 'The Tecumseh rolled over and was gone in moments, with 94 of her men. Commander Craven and her pilot, John Collins, met at the foot of the only ladder.' },
        // from the pilot's own account, which gives it as "You first, sir"; the fleet remembered "After you, pilot"
        { speaker: 'craven', text: 'After you, pilot.', to: 'collins' },
        { speaker: 'collins', text: 'There was nothing after me. When I reached the top, the ship seemed to drop from under me.', to: '' },
      ],
    },
    {
      id: 'torpedo',
      trigger: 'afterAction',
      when: (_s, ctx) => !!ctx?.mine && ctx.unit?.id !== 'u_tecumseh',
      lines: [
        { speaker: 'page', text: 'One of them worked!' },
        { speaker: 'jdjohnston', text: 'You sound surprised, General.', to: 'page' },
        { speaker: 'page', text: 'I have watched them soak since spring, Commander. I am astonished.', to: 'jdjohnston' },
      ],
    },
    {
      id: 'cowcatcher',
      trigger: 'turnStart',
      when: (s) => s.turn === 3 && s.active === 'union' && !!unit(s, 'u_brooklyn'),
      lines: [
        // the Brooklyn had a device on her bow for picking up torpedoes, which Farragut called a cowcatcher
        { speaker: 'alden', text: 'The Brooklyn has the machine for clearing torpedoes, Admiral. Shall we stop and use it?', to: 'farragut' },
        { speaker: 'farragut', text: 'The cowcatcher? In front of a fort, Captain? With the whole fleet behind you?', to: 'alden' },
        { speaker: 'alden', text: 'I only mention that we have one.', to: 'farragut' },
      ],
    },
    {
      id: 'comes_out',
      trigger: 'turnStart',
      when: (s) => s.turn === 4 && s.active === 'confederate' && !!unit(s, 'c_tennessee'),
      lines: [
        // he really did take her out alone against the whole fleet; the words are made up
        { speaker: 'buchanan', text: 'Follow them up, Johnston. We cannot let them go like that.', to: 'jdjohnston' },
        { speaker: 'jdjohnston', text: 'Follow whom, sir? That is all of them.', to: 'buchanan' },
        { speaker: 'buchanan', text: 'Then we shall not have to look for the rest.', to: 'jdjohnston' },
      ],
    },
    {
      id: 'boarders',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.target?.id === 'c_tennessee' && ctx.target.hp > 0 && ctx.target.hp < 70,
      lines: [
        // she really had a hot water hose on her boilers for this
        { speaker: 'jdjohnston', text: 'The boilers are fitted with a hose, Admiral, to spray hot water on boarders.', to: 'buchanan' },
        { speaker: 'buchanan', text: 'Have we any boarders?', to: 'jdjohnston' },
        { speaker: 'jdjohnston', text: 'No, sir. They keep ramming us instead. It seems to do them more harm than us.', to: 'buchanan' },
      ],
    },
    {
      id: 'chains',
      trigger: 'afterAction',
      when: (s) => (unit(s, 'c_tennessee')?.hp ?? 100) < 35 && !s.result,
      lines: [
        { speaker: 'narrator', text: "The Tennessee's smokestack was shot away, her gunport shutters jammed, and her steering chains, which ran in open trenches across her deck, were cut." },
        { speaker: 'jdjohnston', text: 'Who puts the steering on the outside of an ironclad?' },
        { speaker: 'buchanan', text: 'Somebody who is not here, Johnston.', to: 'jdjohnston' },
      ],
    },
    {
      id: 'fort_gaines',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'c_gaines1') && !unit(s, 'c_gaines2') && !s.result,
      lines: [
        { speaker: 'granger', text: 'Fort Gaines is ours. Tell the navy that the army was here too.', places: ['Fort Gaines'] },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && s.units.filter((u) => u.side === 'union').reduce((a, u) => a + u.hp, 0) / s.fielded.union < 0.4,
      lines: [
        { speaker: 'drayton', text: 'We are running out of ships that float, Admiral.', to: 'farragut' },
        { speaker: 'farragut', text: 'Then use them while they do.', to: 'drayton' },
      ],
    },
  ],

  // the Oneida and the Galena really were last in the line; the battery is made up
  edge: {
    union: {
      text: "Because the line was broken at Petersburg, Washington is sending the fleet all it asked for: the Oneida and the Galena join the end of the line.",
      unit: { id: 'u_oneida', side: 'union', type: 'gunboat', name: 'USS Oneida, with Galena', leader: 'Her captain', x: 10, y: 14, hp: 70 },
    },
    confederate: {
      text: "Because the line held at Petersburg, guns can be spared for the coast: another battery stands on the sand beside Fort Morgan.",
      unit: { id: 'c_sand', side: 'confederate', type: 'artillery', name: 'Mobile Point Battery', leader: 'Alabama gunners', x: 16, y: 7, hp: 60, order: { kind: 'hold', radius: 0 } },
    },
  },

  outro: {
    union: [
      { speaker: 'jdjohnston', text: 'She will not steer, she will not steam, and I cannot open a gunport to say so.', to: 'buchanan' },
      // he was wounded, and did leave the surrender to Johnston; the words are made up
      { speaker: 'buchanan', text: 'My leg is broken, and there is a fleet around us. Do the best you can, Johnston, and when you can do no more, surrender.', to: 'jdjohnston' },
      { speaker: 'farragut', text: 'The bay is ours. Now would somebody please untie me?' },
      { speaker: 'narrator', text: 'Fort Gaines surrendered three days later, and Fort Morgan on August 23. Before he gave up the fort, General Page broke his sword. Mobile itself held out until the next April, but no blockade runner reached it again.' },
    ],
    confederate: [
      { speaker: 'buchanan', text: 'They are standing out to sea. Is that the whole fleet?', to: 'jdjohnston' },
      { speaker: 'jdjohnston', text: 'What is left of it, sir. The harbor is open.', to: 'buchanan' },
      { speaker: 'page', text: 'And I still have most of a lighthouse.' },
      { speaker: 'narrator', text: 'In the real battle the Tennessee fought the whole fleet by herself, and surrendered a little more than three hours after the first shot.' },
    ],
  },
};
