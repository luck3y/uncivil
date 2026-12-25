// Monocacy, Maryland, July 9, 1864
//
// One tile is roughly 250 yards. North is up. Frederick is at the top left, and the Monocacy runs down across the map from the top right to
// the bottom left. Three bridges cross it: the stone bridge of the Baltimore Pike at the top, the railroad's, and the covered wooden bridge of
// the Georgetown Pike, which goes on to Washington. Downstream there is a ford by the Worthington farm. A unit is a regiment or two, a
// brigade of Confederates, or some batteries.
//
// Jubal Early was on his way to Washington, which had sent nearly all its soldiers to Grant. Lew Wallace, in disgrace since Shiloh and running
// an office in Baltimore, went out with the few men he had and stood in the road. He was sure to lose. What he wanted was a day.
//
// Dialog is dramatized. The real words in it, as they were reported:
//   Wallace: "These men died to save the National Capital, and they did save it" (for a monument, which was never built)
//   Grant: Wallace's defeat was "a greater benefit to the cause than often falls to the lot of a commander of an equal force to render by means
//     of a victory" (his memoirs)
//   Early: "we haven't taken Washington, but we've scared Abe Lincoln like hell" (to Major Henry Kyd Douglas, three days later)
// The rest is made up.
//
// Main sources: Wikipedia's "Battle of Monocacy" and its orders of battle; the National Park Service's pages on Lieutenant Davis and the
// Worthington family; and Frederick's historical markers on the ransom.
//
// Map legend:  .=fields  f=woods and orchard  h=hill  s=Thomas farm fence  W=blockhouse  o=farms and mill  t=Frederick  ==the pikes  #=railroad  B=bridges
//              F=Worthington-McKinney ford  ~=Monocacy  *=the Washington road

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { MONOCACY_HISTORY } from './monocacyHistory';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
/** Holds its place, until the enemy is close to the Washington road. */
const line = (x: number, y: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius, reserveFor: 'pike', alarm: 1 });
const guard = (x: number, y: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius });
const waits = (x: number, y: number, untilTurn: number): AIOrder => ({ kind: 'defend', x, y, radius: 1, untilTurn });
const covered = (s: GameState) => s.terrain[7][11] === 'bridge';
/** South of the river, below the bluffs. */
const across = (s: GameState, id: string) => { const u = at(s, id); return !!u && u.y >= 11 && u.x >= 3; };

export const MONOCACY: Scenario = {
  id: 'monocacy-1864',
  title: 'Monocacy',
  date: 'July 9, 1864',
  blurb:
    'The Confederate Lt. Gen. Jubal Early is forty miles from Washington with the only Confederate army that is winning, and the forts around the city are held by clerks. ' +
    'In his road, behind the Monocacy River in Maryland, stands the Union Maj. Gen. Lew Wallace, who has half as many men, no orders and nothing to lose but a day.',
  history: MONOCACY_HISTORY,
  terrainNames: { river: 'Monocacy River', house: 'Farm', town: 'Frederick', rail: 'Baltimore & Ohio Railroad', lane: 'Thomas farm fence', fort: 'Blockhouse', ford: 'Worthington-McKinney ford' },
  width: 20,
  height: 15,
  map: [
    '...tt..........~h...',
    '.f.tt==========B====',
    '....t==f......~~h...',
    'f.....====f..f~.hf..',
    '...f....o==.W~~h...f',
    '#############B######',
    '........f..=~~.h....',
    '..f..f...~~B~hh.f...',
    'f..f...~~~h=h.....f.',
    '.....~~~hh.=.o..f...',
    '...~F~.s...=........',
    '~~~~...s.o.=..h....f',
    'fhh.o..s.o.*.....f..',
    '.hhh...s...==h......',
    '........f...=..f..f.',
  ],
  labels: [
    { text: 'Frederick', aka: ['the town'], x: 2.5, y: 1.6, area: [[3, 0, 4, 2]] },
    { text: 'Stone Bridge', aka: ['the stone bridge'], x: 15, y: 2.4, area: [[15, 1, 15, 1]] },
    { text: 'Railroad Bridge', aka: ['the railroad bridge'], x: 14.4, y: 5.6, area: [[13, 5, 13, 5]] },
    { text: 'Covered Bridge', aka: ['the covered bridge'], x: 10.6, y: 6.4, area: [[11, 7, 11, 7]] },
    { text: 'The Ford', aka: ['the ford', 'a ford'], x: 3.4, y: 9.4, area: [[4, 10, 4, 10]] },
    { text: 'Worthington Farm', x: 4, y: 13.4, area: [[4, 12, 4, 12]] },
    { text: 'Thomas Farm', aka: ['the fence', 'that fence'], x: 9, y: 13.4, area: [[7, 10, 9, 13]] },
    { text: "Gambrill's Mill", aka: ['the mill'], x: 13.6, y: 9.6, area: [[13, 9, 13, 9]] },
    { text: 'Washington Road', aka: ['the Washington road', 'the road'], x: 13.4, y: 11.6, area: [[11, 8, 12, 14]] },
  ],
  firstSide: 'confederate',
  turnLimit: 12,
  turnLimitWinner: 'union',
  routThreshold: { union: 0.12, confederate: 0.22 },
  objectives: [{ id: 'pike', name: 'the Washington road', x: 11, y: 12, owner: 'union', capturedBy: 'confederate' }],
  nightfall: 'It is getting dark, and General Early is still on the wrong side of General Wallace. Somewhere behind him the ships with the VI Corps are on their way to Washington.',

  units: [
    // ---- Confederate: Ramseur, on the Georgetown Pike ----
    { id: 'c_rjohnston', side: 'confederate', type: 'infantry', name: "Johnston's North Carolinians", leader: 'Brig. Gen. Robert Johnston', x: 9, y: 3, hp: 67 },
    { id: 'c_lilley', side: 'confederate', type: 'infantry', name: "Lilley's Virginians", leader: 'Brig. Gen. Robert Lilley', x: 7, y: 4, hp: 67 },
    { id: 'c_lewis', side: 'confederate', type: 'infantry', name: "Lewis's North Carolinians", leader: 'Brig. Gen. William Lewis', x: 6, y: 3, hp: 67, order: waits(8, 6, 4) },
    // ---- Confederate: Rodes, on the Baltimore Pike ----
    { id: 'c_cook', side: 'confederate', type: 'infantry', name: "Cook's Georgians", leader: 'Brig. Gen. Philip Cook', x: 10, y: 1, hp: 63, order: waits(13, 1, 6) },
    { id: 'c_cox', side: 'confederate', type: 'infantry', name: "Cox's North Carolinians", leader: 'Brig. Gen. William Cox', x: 8, y: 1, hp: 63, order: waits(12, 2, 6) },
    // ---- Confederate: McCausland's horsemen, looking for a ford ----
    { id: 'c_14cav', side: 'confederate', type: 'cavalry', name: '14th and 16th Virginia Cavalry', leader: 'Col. James Cochran', x: 3, y: 6, hp: 61 },
    { id: 'c_17cav', side: 'confederate', type: 'cavalry', name: '17th and 22nd Virginia Cavalry', leader: 'Lt. Col. William Tavenner', x: 2, y: 5, hp: 61 },
    // ---- Confederate: Gordon's division ----
    { id: 'c_evans', side: 'confederate', type: 'infantry', name: "Evans's Georgians", leader: 'Brig. Gen. Clement Evans', x: 4, y: 4, hp: 80, order: waits(4, 8, 3) },
    { id: 'c_york', side: 'confederate', type: 'infantry', name: "York's Louisianans", leader: 'Brig. Gen. Zebulon York', x: 5, y: 3, hp: 73, order: waits(5, 8, 3) },
    { id: 'c_terry', side: 'confederate', type: 'infantry', name: "Terry's Virginians", leader: 'Brig. Gen. William Terry', x: 4, y: 3, hp: 74, order: waits(4, 7, 4) },
    // ---- Confederate: guns ----
    { id: 'c_nelson', side: 'confederate', type: 'artillery', name: "Nelson's Battalion", leader: 'Lt. Col. William Nelson', x: 8, y: 3, hp: 71, order: guard(9, 6) },
    { id: 'c_mclaughlin', side: 'confederate', type: 'artillery', name: "McLaughlin's Battalion", leader: 'Maj. William McLaughlin', x: 5, y: 5, hp: 71 },

    // ---- Union: Ricketts's division, VI Corps ----
    { id: 'u_10vt', side: 'union', type: 'infantry', name: '10th Vermont', leader: 'Col. William W. Henry', x: 10, y: 10, hp: 70, order: line(7, 13) },
    { id: 'u_14nj', side: 'union', type: 'infantry', name: '14th New Jersey', leader: 'Lt. Col. Caldwell Hall', x: 10, y: 11, hp: 64, order: line(7, 11) },
    { id: 'u_87pa', side: 'union', type: 'infantry', name: '87th Pennsylvania', leader: 'Lt. Col. James Stahle', x: 10, y: 12, hp: 62, order: line(7, 12) },
    { id: 'u_151ny', side: 'union', type: 'infantry', name: '106th and 151st New York', leader: 'Col. William Emerson', x: 12, y: 10, hp: 70, order: line(7, 10) },
    { id: 'u_9nyha', side: 'union', type: 'infantry', name: '9th New York Heavy Artillery', leader: 'Col. William Seward Jr.', x: 12, y: 9, hp: 78, order: line(9, 9) },
    { id: 'u_110oh', side: 'union', type: 'infantry', name: '110th, 122nd and 126th Ohio', leader: 'Lt. Col. Otho Binkley', x: 10, y: 8, hp: 74, order: line(10, 8) },
    { id: 'u_138pa', side: 'union', type: 'infantry', name: '138th Pennsylvania', leader: 'Maj. Lewis May', x: 12, y: 8, hp: 58, order: line(12, 8) },
    // ---- Union: the men left over the river ----
    { id: 'u_davis', side: 'union', type: 'sharpshooter', name: "Davis's Skirmishers, 10th Vermont and 1st Maryland", leader: 'Lt. George Davis', x: 12, y: 4, hp: 66, order: guard(12, 4, 0) },
    { id: 'u_bridge', side: 'union', type: 'engineer', name: 'Bridge Party, 9th New York', leader: 'Volunteers, with bundles of wheat', x: 11, y: 8, hp: 34, order: { kind: 'hold', radius: 0 } },
    // ---- Union: Tyler's brigade, up the river ----
    { id: 'u_149oh', side: 'union', type: 'infantry', name: '144th and 149th Ohio, Hundred Days Men', leader: 'Col. Allison Brown', x: 16, y: 2, hp: 72, order: guard(16, 2) },
    { id: 'u_11md', side: 'union', type: 'infantry', name: '11th Maryland, Hundred Days Men', leader: 'Col. William Landstreet', x: 16, y: 3, hp: 56, order: guard(16, 1) },
    { id: 'u_3md', side: 'union', type: 'infantry', name: '1st and 3rd Maryland, Potomac Home Brigade', leader: 'Col. Charles Gilpin', x: 15, y: 6, hp: 64, order: guard(15, 5) },
    // ---- Union: guns and horsemen ----
    { id: 'u_alexander', side: 'union', type: 'artillery', name: "Alexander's Baltimore Battery", leader: 'Capt. Frederick Alexander', x: 12, y: 11, hp: 72, order: line(10, 11) },
    { id: 'u_howitzer', side: 'union', type: 'artillery', name: 'The Blockhouse Howitzer', leader: 'Capt. William Wiegel', x: 14, y: 7, hp: 40, order: guard(14, 7, 0) },
    { id: 'u_8il', side: 'union', type: 'cavalry', name: '8th Illinois Cavalry', leader: 'Lt. Col. David Clendenin', x: 8, y: 14, hp: 56, order: line(8, 14, 2) },
  ],

  reinforcements: [],

  characters: [
    { id: 'lewwallace', name: 'Lew Wallace', title: 'Maj. Gen., Middle Department', side: 'union', at: { x: 13, y: 8 } },
    { id: 'ricketts', name: 'James B. Ricketts', title: 'Brig. Gen., Third Division, VI Corps', side: 'union', units: ['u_10vt', 'u_14nj', 'u_87pa', 'u_151ny', 'u_110oh', 'u_138pa'] },
    { id: 'etyler', name: 'Erastus B. Tyler', title: 'Brig. Gen., at the stone bridge', side: 'union', units: ['u_149oh', 'u_11md', 'u_3md'] },
    { id: 'sewardjr', name: 'William H. Seward Jr.', title: 'Col., 9th New York Heavy Artillery', side: 'union', units: ['u_9nyha'] },
    { id: 'gedavis', name: 'George E. Davis', title: '1st Lt., 10th Vermont', side: 'union', units: ['u_davis'] },
    { id: 'early', name: 'Jubal Early', title: 'Lt. Gen., Army of the Valley', side: 'confederate', at: { x: 5, y: 2 } },
    { id: 'gordon', name: 'John B. Gordon', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_york', 'c_terry'] },
    { id: 'clevans', name: 'Clement A. Evans', title: 'Brig. Gen., Georgians', side: 'confederate', units: ['c_evans'] },
    { id: 'mccausland', name: 'John McCausland', title: 'Brig. Gen., cavalry', side: 'confederate', units: ['c_14cav', 'c_17cav'] },
    { id: 'ramseur', name: 'Stephen Ramseur', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_rjohnston', 'c_lilley', 'c_lewis'] },
    { id: 'narrator', name: 'July 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Lew Wallace, and you stand behind the Monocacy River, on the way to Washington. Lt. Gen. Jubal Early has at least twice as many men. You are not here to beat him. You are here to be in his way until dark.",
      'The Confederates come from the top left of the map. Three bridges cross the river, and there is a ford at the left edge that they will find sooner or later.',
      "Brig. Gen. Erastus Tyler's men hold the stone bridge at the top right. They signed up for a hundred days, and have used about sixty of them. The veterans of the VI Corps are behind the river and at the Thomas farm.",
      'Your bridge party can burn the covered bridge, in the middle. Lt. George Davis and his men are still on the far side of it. If it burns, their only way back is over the railroad bridge.',
      'The fence of the Thomas farm, at the bottom, is the best cover against anybody who crosses the ford. Get there before the enemy\'s cavalry does.',
      'VICTORY: If you still hold the Washington road, at the bottom of the map, at the end of turn 12, or if you reduce the Confederates below 22% of their strength, then you have won.',
      'DEFEAT: If you lose the Washington road, or if your force falls below 12% of its strength, then you will lose.',
    ],
    confederate: [
      "You are Lt. Gen. Jubal Early, and your army is forty miles from Washington. The city has long lines of forts and hardly anybody in them. That will not last.",
      'Maj. Gen. Lew Wallace is behind the Monocacy River with a few thousand men. You must capture the Washington road on the far side of it, at the bottom of the map, and you must capture it today.',
      "Maj. Gen. Stephen Ramseur's division is in front of the covered bridge, in the middle, if it is still there when he arrives. Rodes's division is by the stone bridge, at the top right.",
      "Brig. Gen. John McCausland's cavalry is looking for a ford at the left edge. Maj. Gen. John B. Gordon's division can follow him over it. That is the way around.",
      'It is a hot day, and nobody knows whether the men over there are part-time militia or the veterans of the VI Corps. Militia would not wait so quietly behind a fence.',
      'VICTORY: If you capture the Washington road with infantry (it takes two or more turns) by the end of turn 12, or if you reduce the Union force below 12% of its strength, then you have won.',
      'DEFEAT: If you have not captured the road by then, or if your army falls below 22% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is Saturday morning in Maryland, and very hot. The Confederate General Early has asked the town of Frederick for two hundred thousand dollars, or he will burn it. The banks are counting.', places: ['Frederick'] },
        { speaker: 'early', text: 'Who are those Yankees behind the Monocacy River, General Ramseur? Militia?', to: 'ramseur' },
        { speaker: 'ramseur', text: 'Clerks, General Early, and men who have signed up for a hundred days. It should not take long.', to: 'early', places: ['Covered Bridge'] },
        { speaker: 'early', text: 'Then why are they shooting so straight?', to: 'ramseur' },
      ],
    },
    {
      id: 'wallace_plans',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'lewwallace', text: 'General Ricketts, I have no orders to be here. I do not believe that Washington knows that I am.', to: 'ricketts' },
        { speaker: 'ricketts', text: 'And how many men has General Early got?', to: 'lewwallace' },
        { speaker: 'lewwallace', text: 'About twenty thousand. I should like to keep him off the road to Washington until tonight.', to: 'ricketts', places: ['Washington Road'] },
        { speaker: 'ricketts', text: 'Then my division had better get to that fence on the Thomas farm, General Wallace.', to: 'lewwallace', places: ['Thomas Farm'] },
      ],
    },
    {
      id: 'the_boy',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'narrator', text: 'In the cellar of the Worthington farm, near the ford, a boy of six named Glenn Worthington is looking out between the boards over the window. He will write the first book about this battle, when he is a judge.', places: ['Worthington Farm'] },
      ],
    },
    {
      id: 'ford_found',
      trigger: 'afterAction',
      when: (s) => ['c_14cav', 'c_17cav'].some((id) => across(s, id)),
      lines: [
        { speaker: 'mccausland', text: 'My cavalry is over the river! Go straight at the Yankees. They are only militia!', places: ['The Ford'] },
        { speaker: 'narrator', text: 'In the real battle the corn was high, and nobody saw the Union veterans lying behind the fence. Their first shots brought down most of the front line.' },
      ],
    },
    {
      id: 'bridge_question',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && covered(s) && !!at(s, 'u_bridge'),
      lines: [
        { speaker: 'lewwallace', text: 'The covered bridge will have to burn. Is everybody back over it?', to: 'ricketts', places: ['Covered Bridge'] },
        { speaker: 'ricketts', text: 'Everybody but Lieutenant Davis and his men, General Wallace. They are still arguing with a whole division.', to: 'lewwallace' },
      ],
    },
    {
      id: 'bridge_burned',
      trigger: 'afterAction',
      when: (s) => !covered(s) && !!at(s, 'u_davis'),
      lines: [
        { speaker: 'gedavis', text: 'The covered bridge was our way back. Does anybody know another one?', places: ['Covered Bridge'] },
        { speaker: 'narrator', text: 'There is the railroad bridge. It has no floor: only the wooden ties, and forty feet below them the river.', places: ['Railroad Bridge'] },
      ],
    },
    {
      id: 'seward',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && !!at(s, 'u_9nyha'),
      lines: [
        { speaker: 'sewardjr', text: 'The 9th New York is a heavy artillery regiment, General Ricketts. Has anybody seen our heavy artillery?', to: 'ricketts' },
        { speaker: 'ricketts', text: 'It is in the forts at Washington, Colonel Seward, with nobody to fire it. You had better see that nobody has to.', to: 'sewardjr' },
        { speaker: 'narrator', text: "Colonel William Seward's father is the Secretary of State. He is in Washington too." },
      ],
    },
    {
      id: 'gordon_goes',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4 && !!(at(s, 'c_evans') || at(s, 'c_york')),
      lines: [
        { speaker: 'early', text: 'General Gordon, General McCausland has found a ford over the river, and then he found Yankees behind a fence. Take your division over and help him.', to: 'gordon', places: ['The Ford'] },
        { speaker: 'gordon', text: 'There are a great many fences on that side of the river, General Early. And wheat stacks. And hills.', to: 'early', places: ['Thomas Farm'] },
        { speaker: 'early', text: 'I did not ask you to buy the farm, General Gordon.', to: 'gordon' },
      ],
    },
    {
      id: 'vi_corps',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'ramseur', text: 'We have captured some Yankees, General Early. They have a cross on their caps. They are not militia. They are the VI Corps of General Grant\'s army.', to: 'early' },
        { speaker: 'early', text: 'The VI Corps is at Petersburg, a hundred and fifty miles away!', to: 'ramseur' },
        { speaker: 'ramseur', text: 'They say that they liked it better there.', to: 'early' },
      ],
    },
    {
      id: 'evans_up',
      trigger: 'afterAction',
      when: (s) => across(s, 'c_evans'),
      lines: [
        { speaker: 'clevans', text: 'Steady, Georgians! Over this fence of the Thomas farm, and then there is another one!', places: ['Thomas Farm'] },
        { speaker: 'gordon', text: 'If you get to the last one, General Evans, you may preach the Yankees a sermon.', to: 'clevans' },
      ],
    },
    {
      id: 'tyler',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6 && !!(at(s, 'u_149oh') || at(s, 'u_11md')),
      lines: [
        { speaker: 'etyler', text: 'My Ohio men signed up for a hundred days, General Wallace. They would like to know whether a day like this counts as one.', to: 'lewwallace', places: ['Stone Bridge'] },
        { speaker: 'lewwallace', text: 'Tell them that it counts as two, General Tyler. The stone bridge is our way home. Hold it.', to: 'etyler', places: ['Stone Bridge'] },
      ],
    },
    {
      id: 'davis_holds',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7 && !!at(s, 'u_davis') && at(s, 'u_davis')!.y <= 6,
      lines: [
        { speaker: 'gedavis', text: 'My men are still holding the railroad bridge, General Wallace. The Confederates have tried us from the front and from both sides. I expect that they will think of something else.', to: 'lewwallace', places: ['Railroad Bridge'] },
      ],
    },
    {
      id: 'late',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9,
      lines: [
        { speaker: 'early', text: 'What time is it, General Gordon?', to: 'gordon' },
        { speaker: 'gordon', text: 'It is past three, General Early.', to: 'early' },
        { speaker: 'early', text: 'I was going to be ten miles down the road to Washington by three!', to: 'gordon', places: ['Washington Road'] },
      ],
    },
    {
      id: 'capturing',
      trigger: 'afterAction',
      when: (s) => { const o = s.objectives[0]; return o.capturePoints < 20 && o.owner !== o.capturedBy; },
      lines: [
        { speaker: 'ricketts', text: 'The Confederates are capturing the Washington road, General Wallace!', to: 'lewwallace', places: ['Washington Road'] },
        { speaker: 'lewwallace', text: 'Then get them off it for one more hour, General Ricketts. I came late to the battle of Shiloh, and nobody has ever let me forget it. Now it is General Early\'s turn to be late.', to: 'ricketts' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'confederate') < 0.55,
      lines: [
        { speaker: 'gordon', text: 'This is as hard a fight as I have seen, General Early, and we were only passing through.', to: 'early' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'union') < 0.5,
      lines: [
        { speaker: 'ricketts', text: 'I have not got a line any more, General Wallace. I have some men standing near each other.', to: 'lewwallace' },
        { speaker: 'lewwallace', text: 'What time is it, General Ricketts?', to: 'ricketts' },
        { speaker: 'ricketts', text: 'It is an hour later than we should have left.', to: 'lewwallace' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because General Sherman broke through at Kennesaw Mountain, General Grant believes that he can spare a few more men: the last of the VI Corps trains arrives in time, and the 67th Pennsylvania is on it.',
      unit: { id: 'u_67pa', side: 'union', type: 'infantry', name: '67th Pennsylvania', leader: 'Col. John Staunton', x: 13, y: 10, hp: 58, order: line(10, 12) },
    },
    confederate: {
      text: "Because General Sherman was thrown back at Kennesaw Mountain, nobody has hurried north to look for General Early, and he can leave the road behind him to itself: General Gabriel Wharton's Virginians are up with the rest.",
      unit: { id: 'c_wharton', side: 'confederate', type: 'infantry', name: "Wharton's Virginians", leader: 'Brig. Gen. Gabriel Wharton', x: 5, y: 2, hp: 58 },
    },
  },

  outro: {
    union: [
      { speaker: 'ricketts', text: 'General Early is not on the road to Washington, General Wallace. I do not think that he has noticed yet what that will cost him.', to: 'lewwallace' },
      { speaker: 'lewwallace', text: 'Send to Washington that the road was closed today, and that I am sorry I did not ask.', to: 'ricketts', places: ['Washington Road'] },
      { speaker: 'narrator', text: 'In the real battle General Wallace lost the road and 1,294 men, but General Early lost a day. When he came to the forts of Washington, the VI Corps was getting off its boats. General Grant wrote that Wallace had done more good by this defeat than most generals do by a victory.' },
    ],
    confederate: [
      { speaker: 'gordon', text: 'The road to Washington is open, General Early. The men will need a while before they can walk on it.', to: 'early', places: ['Washington Road'] },
      { speaker: 'early', text: 'They can walk on it at dawn, General Gordon. We are a day late.', to: 'gordon' },
      { speaker: 'narrator', text: 'It ended like this in the real battle too. Two days later General Early could see the dome of the Capitol, and the VI Corps in front of it. "We haven\'t taken Washington," he told one of his officers, "but we\'ve scared Abe Lincoln like hell." For the men who fell on the Monocacy, General Wallace proposed a stone: "These men died to save the National Capital, and they did save it."' },
    ],
  },
};
