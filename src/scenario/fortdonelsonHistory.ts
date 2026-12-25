// Where each unit really went at Fort Donelson, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Fort Donelson" and its orders of battle, with
// a few well-known details from general histories. The gunboats and the first three
// days of the siege are left out. Places and times of single brigades are only
// roughly right, and the quiet units are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const FORT_DONELSON_HISTORY: ScenarioHistory = {
  times: [
    'February 15, 6 AM', 'February 15, 7 AM', 'February 15, 8 AM', 'February 15, 9 AM', 'February 15, 10 AM', 'February 15, 11 AM', 'February 15, noon',
    'February 15, 12:30 PM', 'February 15, 1:30 PM', 'February 15, 2 PM', 'February 15, 3 PM', 'February 15, 4 PM', 'February 15, 5:30 PM', 'February 16, morning',
  ],
  units: {
    u_walke: { uncertain: true, track: [
      { turn: 1, x: 14, y: 0, note: 'What is left of the flotilla after yesterday, when the fort beat it off and wounded Foote.' },
      { turn: 9, x: 11, y: 0, note: 'Throws a few shells at long range, because Grant has asked the navy to be seen.' },
    ] },
    c_engineers: { uncertain: true, track: [
      { turn: 1, x: 6, y: 3, note: 'Gilmer laid out the trenches around the fort in a few days. They are not finished.' },
    ] },
    u_birge: { uncertain: true, track: [
      { turn: 1, x: 3, y: 7, note: 'Squirrel tails in their hats, and hunting rifles. They keep the gunners\' heads down along Buckner\'s line.' },
      { turn: 10, x: 4, y: 6, note: 'Covers Smith\'s attack on the trenches.' },
    ] },
    // ---- Union: McClernand ----
    u_mcarthur: { track: [
      { turn: 1, x: 17, y: 9, note: 'Sent here in the dark, and nobody has told him where he is.' },
      { turn: 3, x: 17, y: 11, note: 'Hit first. Forrest rides around his right.' },
      { turn: 4, x: 15, y: 12, note: 'Falls back. One regiment loses two men out of three.' },
      { turn: 6, x: 10, y: 12, note: 'Behind Thayer, to rest.' },
      { turn: 13, x: 13, y: 12, note: 'Forward again in the evening.' },
    ] },
    u_oglesby: { track: [
      { turn: 1, x: 15, y: 10, note: 'Across the Forge Road.' },
      { turn: 3, x: 15, y: 11, note: 'Holds for two hours. Here the men of the West hear the rebel yell for the first time.' },
      { turn: 4, x: 15, y: 11, note: "No more cartridges. Only John Logan's regiment still stands, and he is shot twice." },
      { turn: 6, x: 9, y: 12, note: 'To the rear, in good order, to look for ammunition.' },
      { turn: 13, x: 14, y: 11, note: 'Forward again in the evening.' },
    ] },
    u_wallace: { track: [
      { turn: 1, x: 12, y: 10, note: "On the Wynn's Ferry Road." },
      { turn: 5, x: 11, y: 10, note: 'Now he is the end of the line, and is attacked from two sides.' },
      { turn: 6, x: 9, y: 11, note: "Back, after losing more men than anybody else today. Ransom's regiment does not hear the order, and stays until it is surrounded." },
      { turn: 12, x: 10, y: 10, note: 'Comes back up the road.' },
    ] },
    u_ross: { track: [
      { turn: 1, x: 9, y: 10, note: 'The only brigade of the division that is not attacked.' },
      { turn: 6, x: 8, y: 10, note: 'Covers the others.' },
      { turn: 11, x: 10, y: 11, note: "Beside Lew Wallace's attack." },
      { turn: 13, x: 11, y: 10, note: 'Back where the line was in the morning.' },
    ] },
    u_dickey: { uncertain: true, track: [
      { turn: 1, x: 18, y: 11, note: 'Watches the creek.' },
      { turn: 3, x: 16, y: 13, note: 'Pushed away by Forrest.' },
      { turn: 6, x: 10, y: 13, note: 'Behind the army.' },
    ] },
    u_schwartz: { track: [
      { turn: 1, x: 14, y: 11, note: 'With Oglesby.' },
      { turn: 5, x: 12, y: 12, note: 'Loses some of its guns to Forrest.' },
      { turn: 7, x: 9, y: 13, note: 'Behind the new line.' },
    ] },
    u_taylor: { track: [
      { turn: 1, x: 12, y: 11, note: 'With W. Wallace.' },
      { turn: 5, x: 10, y: 11, note: 'Fires 1,700 shots in a few hours.' },
      { turn: 7, x: 8, y: 11, note: 'In the new line.' },
    ] },

    // ---- Union: Lew Wallace ----
    u_cruft: { track: [
      { turn: 1, x: 7, y: 9, note: 'In front of the trenches.' },
      { turn: 3, x: 10, y: 9, note: 'Sent to the right to save McClernand.' },
      { turn: 4, x: 11, y: 11, note: "A guide leads him the wrong way, straight into Pillow's attack." },
      { turn: 5, x: 11, y: 12, note: 'Pushed back.' },
      { turn: 11, x: 13, y: 11, note: 'Attacks on the right of the Zouaves.' },
      { turn: 13, x: 13, y: 11, note: 'Takes back the hill.' },
    ] },
    u_thayer: { track: [
      { turn: 1, x: 5, y: 9, note: 'In the center.' },
      { turn: 6, x: 8, y: 9, note: 'Sent to the right at a run.' },
      { turn: 7, x: 9, y: 9, note: 'Across the road, on a ridge. Three attacks fail here, and the breakout is over.' },
      { turn: 12, x: 10, y: 9, note: 'Holds.' },
    ] },
    u_willard: { track: [
      { turn: 1, x: 6, y: 10, note: 'In the center.' },
      { turn: 6, x: 7, y: 10, note: 'Gallops up the road. "Like a fire engine", says Wallace.' },
      { turn: 7, x: 7, y: 10, note: 'Fires straight down the road.' },
    ] },

    // ---- Union: C. F. Smith ----
    u_lauman: { track: [
      { turn: 1, x: 3, y: 6, note: 'In the snow, facing the trenches.' },
      { turn: 10, x: 4, y: 6, note: 'Two thousand men, with no caps on their guns so that nobody will stop to shoot. General Smith rides in front, with his hat on the point of his sword.' },
      { turn: 11, x: 5, y: 5, note: "Over the trench. Tuttle's Iowa regiment goes in first." },
      { turn: 12, x: 6, y: 4, note: 'As far as the next ridge.' },
      { turn: 13, x: 7, y: 3, note: 'Spends the night there, ready for the morning.' },
      { turn: 14, x: 8, y: 2, takes: true, note: 'White flags. The Iowans march into the fort with their colors, as a reward.' },
    ] },
    u_cook: { track: [
      { turn: 1, x: 4, y: 8, note: 'Facing the trenches.' },
      { turn: 10, x: 4, y: 7, note: 'Goes along on the right, to draw fire.' },
      { turn: 12, x: 6, y: 6, note: 'In the trench.' },
    ] },
    u_msmith: { track: [
      { turn: 1, x: 2, y: 9, note: "Wallace's old brigade, in Zouave uniforms." },
      { turn: 8, x: 4, y: 10, note: 'Sent to the right by Grant, with a brass band in front.' },
      { turn: 9, x: 6, y: 10, note: 'Along the road.' },
      { turn: 10, x: 7, y: 11, note: 'Behind the new line. "You will have a fight here", says Wallace. "Wait until I light this cigar", says Smith.' },
      { turn: 11, x: 9, y: 10, note: 'Rushes uphill, drops flat when they shoot, and gets up again.' },
      { turn: 12, x: 12, y: 10, note: 'Takes the hill back.' },
    ] },
    u_stone: { track: [
      { turn: 1, x: 3, y: 7, note: 'Shells the trenches.' },
      { turn: 12, x: 5, y: 6, note: 'Pulled up into the captured trench.' },
    ] },
    u_morgan: { uncertain: true, track: [
      { turn: 9, x: 1, y: 10, note: 'New regiments arrive by steamer.' },
      { turn: 11, x: 3, y: 10, note: 'In reserve.' },
    ] },

    // ---- Confederate: Pillow ----
    c_baldwin: { track: [
      { turn: 1, x: 16, y: 8, note: 'First out of the trenches, in the dark.' },
      { turn: 2, x: 17, y: 8, note: 'Three times back, three times forward.' },
      { turn: 3, x: 17, y: 10, note: 'McArthur gives way.' },
      { turn: 5, x: 16, y: 12, note: 'By the Forge Road. The way to Nashville is open.' },
      { turn: 7, x: 12, y: 11, note: 'Follows the enemy west.' },
      { turn: 9, x: 13, y: 9, note: 'Ordered back.' },
      { turn: 10, x: 16, y: 6, note: 'In the trenches again. The men cannot believe it.' },
      { turn: 14, x: 16, y: 4, note: 'White flags.' },
    ] },
    c_wharton: { track: [
      { turn: 1, x: 15, y: 8, note: 'Behind Baldwin.' },
      { turn: 3, x: 16, y: 9, note: 'In the second line.' },
      { turn: 5, x: 14, y: 10, note: 'Against Oglesby.' },
      { turn: 8, x: 11, y: 10, note: "On the Wynn's Ferry Road." },
      { turn: 9, x: 14, y: 8, note: 'Ordered back.' },
      { turn: 12, x: 15, y: 6, note: 'In the trenches.' },
      { turn: 13, x: 15, y: 2, note: 'General Floyd takes his Virginians away on the only steamer.' },
    ] },
    c_mccausland: { track: [
      { turn: 1, x: 15, y: 7, note: 'Follows.' },
      { turn: 3, x: 15, y: 9, note: 'Against Oglesby.' },
      { turn: 5, x: 13, y: 11, note: 'Drives him back.' },
      { turn: 8, x: 12, y: 9, note: 'In the last attack of the morning.' },
      { turn: 9, x: 14, y: 7, note: 'Ordered back.' },
      { turn: 13, x: 16, y: 3, note: 'Waits for the steamer with Floyd.' },
    ] },
    c_simonton: { track: [
      { turn: 1, x: 14, y: 8, note: 'Out to the right of Baldwin.' },
      { turn: 3, x: 14, y: 9, note: 'Up the hill against Oglesby.' },
      { turn: 5, x: 13, y: 10, note: 'On the hill.' },
      { turn: 9, x: 13, y: 10, note: 'Covers the retreat.' },
      { turn: 10, x: 13, y: 7, note: 'In the trenches.' },
    ] },
    c_drake: { track: [
      { turn: 1, x: 13, y: 8, note: 'On the trench.' },
      { turn: 3, x: 13, y: 9, note: 'Beside Simonton.' },
      { turn: 8, x: 11, y: 8, note: "Attacks Thayer's ridge." },
      { turn: 10, x: 13, y: 9, note: 'Still outside when everybody else has gone back.' },
      { turn: 13, x: 12, y: 7, note: 'Driven in by the Zouaves at dusk.' },
    ] },
    c_forrest: { track: [
      { turn: 1, x: 18, y: 7, note: 'Around the flank, through the swamp by the creek.' },
      { turn: 3, x: 18, y: 10, note: 'Behind McArthur.' },
      { turn: 5, x: 14, y: 13, note: 'Takes some guns. His horse has been hit seven times.' },
      { turn: 8, x: 11, y: 13, note: 'Looks for a way around Wallace.' },
      { turn: 10, x: 16, y: 9, note: 'Collects the wounded and their rifles.' },
      { turn: 12, x: 17, y: 7, note: 'In the trenches.' },
      { turn: 14, x: 18, y: 10, note: 'Rides out through the icy water of Lick Creek with 700 men. Nobody stops him.' },
    ] },
    c_french: { uncertain: true, track: [
      { turn: 1, x: 16, y: 7, note: 'In the trenches.' },
    ] },

    // ---- Confederate: Buckner ----
    c_brown: { track: [
      { turn: 1, x: 12, y: 6, note: 'Waits behind the trench. Frost has covered the roads, and it is late already.' },
      { turn: 4, x: 12, y: 8, note: 'Attacks too soon, and falls back.' },
      { turn: 6, x: 12, y: 9, note: 'Tries again with Hanson.' },
      { turn: 7, x: 11, y: 9, note: "Thayer's ridge is too strong." },
      { turn: 9, x: 12, y: 8, note: 'Ordered back to the other end of the line.' },
      { turn: 10, x: 11, y: 6, note: 'Runs to his old trenches.' },
      { turn: 11, x: 9, y: 6, note: 'Too late. Smith is in the trenches.' },
      { turn: 12, x: 8, y: 4, note: 'Counterattacks for two hours.' },
      { turn: 14, x: 9, y: 4, note: 'White flags.' },
    ] },
    c_hanson: { track: [
      { turn: 1, x: 11, y: 6, note: 'Waits.' },
      { turn: 5, x: 11, y: 8, note: 'Attacks W. Wallace.' },
      { turn: 8, x: 10, y: 9, note: 'In the last attack of the morning.' },
      { turn: 9, x: 10, y: 7, note: 'Runs to his old trenches.' },
      { turn: 11, x: 7, y: 5, note: 'They are full of Iowans.' },
      { turn: 14, x: 9, y: 6, note: 'White flags.' },
    ] },
    c_graves: { uncertain: true, track: [
      { turn: 1, x: 12, y: 7, note: "Supports Buckner's attack." },
      { turn: 10, x: 10, y: 6, note: 'Back to the right.' },
      { turn: 12, x: 8, y: 5, note: 'Holds Smith off.' },
    ] },
    c_heiman: { track: [
      { turn: 1, x: 10, y: 8, note: 'Holds the center.' },
      { turn: 14, x: 10, y: 5, note: 'White flags.' },
    ] },
    c_maney: { uncertain: true, track: [
      { turn: 1, x: 9, y: 7, note: "On Heiman's hill." },
    ] },
    c_head: { track: [
      { turn: 1, x: 5, y: 5, note: '450 men in a trench made for three thousand.' },
      { turn: 10, x: 7, y: 6, note: 'Thrown out.' },
      { turn: 12, x: 8, y: 6, note: 'In the next line.' },
      { turn: 14, x: 8, y: 4, note: 'White flags.' },
    ] },
    c_porter: { uncertain: true, track: [
      { turn: 1, x: 7, y: 7, note: 'Behind the trench.' },
      { turn: 10, x: 9, y: 5, note: 'Back. Captain Porter is wounded, and nineteen-year-old John Morton takes over.' },
    ] },
    c_bailey: { uncertain: true, track: [
      { turn: 1, x: 7, y: 3, note: 'In the fort. Yesterday these men watched the big guns beat off six gunboats.' },
      { turn: 11, x: 7, y: 4, note: 'Comes out to stop Smith.' },
      { turn: 13, x: 8, y: 3, note: 'Back inside.' },
      { turn: 14, x: 9, y: 2, note: 'White flags. Buckner surrenders to the old friend who once borrowed money from him.' },
    ] },
  },
};
