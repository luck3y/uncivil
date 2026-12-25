// Where each unit really went in the Wilderness, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main source: Wikipedia's "Battle of the Wilderness" and its orders of battle, with
// well-known details about single units from general histories. Nobody could see far
// in these woods, so many tracks are marked `uncertain`: they tell a division's
// story along a guessed path. Longstreet's men really arrived and charged within an
// hour or so, which is stretched over turns 8 to 10.

import type { ScenarioHistory } from '../engine/types';

export const WILDERNESS_HISTORY: ScenarioHistory = {
  times: [
    'May 5, 7 AM', 'May 5, 10 AM', 'May 5, noon', 'May 5, 1 PM', 'May 5, 3 PM', 'May 5, 4:30 PM', 'May 5, 8 PM',
    'May 6, 5 AM', 'May 6, 6 AM', 'May 6, 7 AM', 'May 6, 10 AM', 'May 6, 11 AM', 'May 6, 4:15 PM', 'May 6, 6 PM',
  ],
  // May 5: the grass of Saunders Field, between the lines, and the woods beside it.
  // May 6: the woods in front of Hancock, and then the log works on the Brock Road, just as Longstreet's men got to them.
  fires: [
    { turn: 5, x: 8, y: 3 },
    { turn: 6, x: 9, y: 3, guess: true },
    { turn: 6, x: 9, y: 2, guess: true },
    { turn: 12, x: 13, y: 12, guess: true },
    { turn: 13, x: 14, y: 11 },
    { turn: 13, x: 15, y: 11 },
  ],
  units: {
    c_blackford: { uncertain: true, track: [
      { turn: 1, x: 6, y: 4, note: 'In front of Rodes\'s division.' },
      { turn: 5, x: 8, y: 4, note: 'Along the edge of Saunders Field, which is on fire.' },
    ] },
    u_sharpshooters: { uncertain: true, track: [
      { turn: 4, x: 16, y: 11, note: 'Up the Brock Road with Hays.' },
      { turn: 6, x: 13, y: 11, note: 'Skirmishing along the Plank Road, where nobody can see fifty yards.' },
    ] },
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 17, y: 2, note: 'Bridge builders from the Rapidan crossings.' },
      { turn: 5, x: 16, y: 9, note: 'Log works go up along the Brock Road. They will catch fire tomorrow.' },
    ] },
    // ---- Union: Warren's Fifth Corps ----
    u_ayres: { track: [
      { turn: 1, x: 10, y: 3, note: "Finds Ewell's corps digging in on the far side of Saunders Field." },
      { turn: 4, x: 9, y: 3, note: 'Charges across the open field into what a soldier called a blizzard of lead.' },
      { turn: 5, x: 11, y: 3, note: 'Back where it started. The field is on fire.' },
      { turn: 14, x: 12, y: 3, note: 'Digs in for good.' },
    ] },
    u_bartlett: { track: [
      { turn: 1, x: 10, y: 5, note: 'Forms up south of the turnpike.' },
      { turn: 4, x: 7, y: 5, note: "Breaks Jones's brigade. But nobody has kept up on the right." },
      { turn: 5, x: 11, y: 5, note: "Hit from the side, runs back across the field. Bartlett's horse is killed under him." },
    ] },
    u_cutler: { track: [
      { turn: 1, x: 9, y: 6, note: 'The Iron Brigade, with its famous black hats, moves up through the woods.' },
      { turn: 4, x: 7, y: 6, note: 'Takes flags and prisoners, and gets too far ahead.' },
      { turn: 5, x: 12, y: 5, note: 'Gordon hits the open flank. The Iron Brigade breaks for the first time in the war.' },
      { turn: 7, x: 13, y: 7, note: 'Sent south with Wadsworth, to strike Hill from the north in the morning.' },
      { turn: 8, x: 12, y: 8, note: "Comes down on Hill's flank." },
      { turn: 10, x: 13, y: 6, note: "Broken by Field's charge. Most of the men run to the Lacy House and are done fighting." },
    ] },
    u_stone: { track: [
      { turn: 1, x: 9, y: 7, note: 'Marches along a farm lane.' },
      { turn: 4, x: 8, y: 7, note: 'Ambushed while wading waist-deep through a swamp.' },
      { turn: 5, x: 12, y: 6, note: 'What is left runs for the fields around the Lacy House.' },
      { turn: 8, x: 13, y: 8, note: 'Attacks again with Wadsworth.' },
      { turn: 10, x: 15, y: 7, note: 'Gives way with the rest of the division. Wadsworth is mortally wounded trying to rally it.' },
    ] },
    u_rice: { track: [
      { turn: 1, x: 9, y: 8, note: 'On the far left of the corps, with nobody beside it.' },
      { turn: 4, x: 8, y: 9, note: "Daniel's men get around its open left." },
      { turn: 5, x: 12, y: 7, note: 'Chased almost to the Lacy House, where the guns save it.' },
      { turn: 9, x: 12, y: 9, note: 'Reaches the edge of the Tapp farm.' },
      { turn: 10, x: 14, y: 7, note: 'Driven back by the Texans and Alabamians.' },
    ] },
    u_mccandless: { track: [
      { turn: 1, x: 7, y: 8, note: "From the Chewning farm, Crawford's men see Hill's whole corps on the Plank Road, and send the warning." },
      { turn: 4, x: 9, y: 9, note: 'Comes too late to help Wadsworth, and is cut off. One regiment is captured whole.' },
      { turn: 5, x: 14, y: 6, note: 'Gets back to the Lacy House.' },
    ] },
    u_baxter: { track: [
      { turn: 1, x: 14, y: 5, note: 'In reserve.' },
      { turn: 7, x: 14, y: 8, note: 'Lent to Wadsworth for the morning.' },
      { turn: 8, x: 13, y: 9, note: 'Attacks toward the Plank Road. Baxter is wounded.' },
      { turn: 10, x: 13, y: 7, note: 'Falls back.' },
    ] },
    u_wainwright: { track: [
      { turn: 1, x: 13, y: 5, note: 'In a forest, guns have nothing to shoot at. They wait by the Lacy House.' },
      { turn: 5, x: 12, y: 5, note: 'Fires on the Confederates who chased Rice out of the woods.' },
      { turn: 6, x: 13, y: 5, note: 'Back on the rise by the house.' },
    ] },

    // ---- Union: Sedgwick's Sixth Corps ----
    u_upton: { track: [
      { turn: 2, x: 12, y: 2, note: 'The narrow lane from the Germanna Plank Road takes hours.' },
      { turn: 4, x: 10, y: 2, note: 'In the woods north of the turnpike, trading charges with Ewell.' },
      { turn: 14, x: 11, y: 2, note: 'Upton stops the panic when the right is broken.' },
    ] },
    u_russell: { track: [
      { turn: 2, x: 12, y: 1, note: 'Feels its way through the trees.' },
      { turn: 4, x: 10, y: 1, note: 'Attacks and is attacked until dark.' },
      { turn: 14, x: 11, y: 1, note: 'Holds on while the line next to it disappears.' },
    ] },
    u_seymour: { uncertain: true, track: [
      { turn: 4, x: 12, y: 0, note: "Two unlucky brigades, known in the army as Milroy's weary boys." },
      { turn: 6, x: 10, y: 0, note: 'On the right end of the line, beside the Sixth Corps.' },
      { turn: 14, x: 12, y: 1, note: 'Gordon comes out of the woods behind the line. Seymour is captured.' },
    ] },
    u_shaler: { track: [
      { turn: 8, x: 11, y: 0, note: 'Takes over the far right end of the army, with nothing beyond it.' },
      { turn: 14, x: 13, y: 1, note: 'Some of the men simply run. Shaler is captured.' },
    ] },
    u_wheaton: { track: [
      { turn: 1, x: 16, y: 10, note: 'Getty hurries to save the crossroads. He gets there minutes before Hill.' },
      { turn: 6, x: 14, y: 10, note: 'Ordered to attack without waiting for Hancock.' },
      { turn: 8, x: 13, y: 10, note: 'Goes forward again at five in the morning.' },
      { turn: 9, x: 12, y: 10, note: "Drives Hill's men back to the Tapp farm. Getty is wounded." },
      { turn: 10, x: 14, y: 10, note: 'Stopped by Longstreet.' },
      { turn: 12, x: 15, y: 10, note: 'Back to the log works on the Brock Road.' },
    ] },
    u_lagrant: { track: [
      { turn: 1, x: 16, y: 11, note: 'The Vermonters follow Getty down the Brock Road.' },
      { turn: 6, x: 14, y: 11, note: 'Attacks along the Plank Road, and loses a thousand men by nightfall.' },
      { turn: 8, x: 13, y: 11, note: 'Attacks again.' },
      { turn: 9, x: 12, y: 11, note: 'In the middle of the great advance.' },
      { turn: 10, x: 14, y: 11, note: 'Holds behind some captured logs while others give way.' },
      { turn: 12, x: 15, y: 11, note: 'Back to the Brock Road.' },
      { turn: 13, x: 17, y: 11, note: 'In reserve.' },
    ] },
    u_eustis: { track: [
      { turn: 1, x: 16, y: 9, note: 'Guards the north side of the crossroads.' },
      { turn: 6, x: 14, y: 9, note: 'Fights in the thickets north of the Plank Road.' },
      { turn: 10, x: 15, y: 9, note: 'Back near the Brock Road.' },
    ] },

    // ---- Union: Hancock's Second Corps ----
    u_ward: { track: [
      { turn: 4, x: 16, y: 12, note: "Birney's division is the first of Hancock's to arrive, on a road no wider than a wagon." },
      { turn: 6, x: 14, y: 12, note: 'Goes in beside Getty.' },
      { turn: 8, x: 13, y: 12, note: 'Forward at first light.' },
      { turn: 9, x: 12, y: 12, note: "Hill's line falls apart in front of it." },
      { turn: 10, x: 13, y: 12, note: "Runs into Longstreet's fresh men." },
      { turn: 12, x: 15, y: 12, note: 'Rolled up from the side, like a wet blanket, as Hancock said later.' },
    ] },
    u_hays: { track: [
      { turn: 4, x: 17, y: 11, note: 'Comes up behind Getty.' },
      { turn: 6, x: 14, y: 13, note: 'Hays, an old friend of Grant, is killed while he speaks to the 63rd Pennsylvania.' },
      { turn: 8, x: 13, y: 13, note: 'Attacks on the left.' },
      { turn: 10, x: 14, y: 13, note: 'Holds.' },
      { turn: 12, x: 16, y: 12, note: 'Swept back to the Brock Road.' },
    ] },
    u_mcallister: { track: [
      { turn: 4, x: 17, y: 12, note: "Mott's division was once Hooker's own." },
      { turn: 6, x: 15, y: 13, note: 'Goes in on the left, and soon falls back in disorder.' },
      { turn: 8, x: 14, y: 12, note: 'In the second line.' },
      { turn: 12, x: 16, y: 13, note: 'Pushed back by the attack along the railroad.' },
      { turn: 13, x: 18, y: 11, note: 'The log works catch fire, and the men leave them.' },
    ] },
    u_carroll: { track: [
      { turn: 5, x: 17, y: 10, note: "Gibbon's division marches up the Brock Road." },
      { turn: 7, x: 15, y: 10, note: "Relieves Getty's men after dark." },
      { turn: 8, x: 14, y: 10, note: 'In support.' },
      { turn: 9, x: 13, y: 10, note: 'Helps on the right of the road.' },
      { turn: 10, x: 17, y: 10, note: 'Pulled out to rest.' },
      { turn: 13, x: 15, y: 11, note: 'Charges into the burning works and throws the Confederates out. Carroll is wounded.' },
    ] },
    u_webb: { track: [
      { turn: 5, x: 17, y: 13, note: 'On the Brock Road.' },
      { turn: 7, x: 17, y: 10, note: 'Comes up in the dark.' },
      { turn: 8, x: 15, y: 9, note: 'Sent to help Getty, and cannot find him.' },
      { turn: 10, x: 14, y: 9, note: 'Blunders into the enemy and loses 300 men. Webb never found out where he was meant to be.' },
      { turn: 12, x: 16, y: 9, note: 'Falls back.' },
    ] },
    u_miles: { track: [
      { turn: 5, x: 17, y: 14, note: "Barlow's division guards the left, in case Longstreet comes from the south." },
      { turn: 7, x: 15, y: 14, note: 'Hancock worries all day about this flank, and keeps these men out of the fight.' },
    ] },
    u_brooke: { track: [
      { turn: 5, x: 18, y: 13, note: 'With Barlow on the left.' },
      { turn: 13, x: 16, y: 11, note: 'Comes up to hold the log works in the last attack.' },
    ] },
    u_tidball: { track: [
      { turn: 6, x: 17, y: 12, note: "Nearly all of the corps' guns are kept on one hill, where they can see." },
      { turn: 8, x: 17, y: 13, note: 'One of the few places with a field of fire.' },
    ] },

    // ---- Union: Burnside's Ninth Corps ----
    u_hartranft: { track: [
      { turn: 8, x: 14, y: 5, note: "Expected at dawn. Burnside's men are hours late, as they were at Antietam." },
      { turn: 10, x: 10, y: 8, note: 'Lost in the woods between the two roads.' },
      { turn: 13, x: 9, y: 8, note: "Attacks Hill's flank at last, with no result." },
    ] },
    u_sgriffin: { track: [
      { turn: 8, x: 13, y: 4, note: 'Waits for orders.' },
      { turn: 10, x: 10, y: 7, note: 'Cuts its way through the thickets.' },
      { turn: 13, x: 10, y: 8, note: "Fights Perry's Alabamians to a standoff." },
    ] },
    u_leasure: { track: [
      { turn: 9, x: 17, y: 9, note: 'Sent to help Hancock.' },
      { turn: 11, x: 15, y: 8, note: 'Waits behind the line.' },
      { turn: 12, x: 14, y: 8, note: 'Marches right across the front of the line and finds that the enemy has gone to ground.' },
    ] },

    // ---- Union: cavalry ----
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 15, y: 6, note: "Near the old tavern, where the hospitals are. The woods catch fire, and men too badly hurt to walk are caught in it." },
    ] },
    u_hammond: { track: [
      { turn: 1, x: 8, y: 11, note: 'Five hundred men on foot hold up a whole corps. Their prisoners think that they fought a brigade.' },
      { turn: 2, x: 10, y: 11, note: 'Falls back from tree to tree with its seven-shot Spencer rifles.' },
      { turn: 3, x: 12, y: 11, note: 'Almost out of cartridges.' },
      { turn: 4, x: 18, y: 9, note: "Getty's men are here. The regiment has done its work." },
    ] },
    u_custer: { track: [
      { turn: 8, x: 18, y: 14, note: "Keeps Rosser away from Hancock's flank." },
      { turn: 12, x: 20, y: 13, note: 'Ordered away to the east.' },
    ] },

    // ---- Confederate: Ewell's Second Corps ----
    c_walker: { track: [
      { turn: 1, x: 6, y: 2, note: "Jackson's old brigade digs in north of the turnpike." },
      { turn: 5, x: 7, y: 1, note: 'Fights the Sixth Corps in the woods.' },
      { turn: 8, x: 6, y: 2, note: 'Behind its works.' },
    ] },
    c_stafford: { track: [
      { turn: 1, x: 6, y: 3, note: 'Looks out across Saunders Field from behind fresh earthworks.' },
      { turn: 5, x: 7, y: 2, note: 'Attacks. Stafford is hit in the spine, and still urges his men on. He dies four days later.' },
      { turn: 6, x: 6, y: 3, note: 'Back in the works.' },
    ] },
    c_jones: { track: [
      { turn: 1, x: 6, y: 5, note: 'South of the turnpike, with only some cavalry on its right.' },
      { turn: 4, x: 4, y: 5, note: 'Overrun. Jones is killed trying to stop the retreat.' },
    ] },
    c_battle: { track: [
      { turn: 1, x: 5, y: 5, note: 'In the second line.' },
      { turn: 5, x: 6, y: 5, note: 'Drives Bartlett out again.' },
    ] },
    c_doles: { track: [
      { turn: 1, x: 6, y: 6, note: 'Digs in.' },
      { turn: 5, x: 7, y: 6, note: 'Strikes the open side of the Iron Brigade.' },
      { turn: 8, x: 6, y: 6, note: 'Holds the works.' },
    ] },
    c_daniel: { track: [
      { turn: 1, x: 5, y: 7, note: "On the right end of Ewell's line." },
      { turn: 4, x: 7, y: 7, note: "Slips around the left of Rice's brigade." },
      { turn: 5, x: 10, y: 7, note: 'Chases it almost to the Lacy House.' },
      { turn: 6, x: 6, y: 7, note: 'Goes back to the line.' },
    ] },
    c_gordon: { track: [
      { turn: 1, x: 4, y: 6, note: 'Comes up from the reserve.' },
      { turn: 4, x: 5, y: 6, note: '"General Gordon, the day depends on you," says Ewell.' },
      { turn: 5, x: 8, y: 6, note: 'Charges right through the Union line.' },
      { turn: 7, x: 6, y: 0, note: 'Moves to the far left during the night.' },
      { turn: 10, x: 7, y: 0, note: 'Gordon crawls forward and finds the end of the Union line hanging in the air. Early does not believe him.' },
      { turn: 14, x: 10, y: 0, note: 'Allowed to attack at last, with an hour of daylight left. He takes two generals and hundreds of prisoners.' },
    ] },
    c_pegram: { track: [
      { turn: 1, x: 4, y: 2, note: 'Moves to the left.' },
      { turn: 5, x: 5, y: 1, note: 'Extends the line north.' },
      { turn: 6, x: 6, y: 1, note: 'Stops the last attack of the day. Pegram is wounded in the leg.' },
    ] },
    c_long: { track: [
      { turn: 1, x: 5, y: 4, note: 'The turnpike is one of the few places where a gun can see anything.' },
      { turn: 8, x: 6, y: 4, note: 'Placed on both sides of the road.' },
    ] },
    c_ramseur: { uncertain: true, track: [
      { turn: 8, x: 3, y: 4, note: 'Comes up from guard duty on the Rapidan.' },
      { turn: 9, x: 5, y: 8, note: 'Fills the gap between Ewell and Hill, just before Burnside gets there.' },
      { turn: 11, x: 7, y: 8, note: 'Pushes forward to the Chewning farm.' },
    ] },

    // ---- Confederate: Hill's Third Corps ----
    c_cooke: { track: [
      { turn: 1, x: 7, y: 11, note: "Leads Heth's division down the Plank Road." },
      { turn: 2, x: 9, y: 11, note: 'Pushes the stubborn cavalry back.' },
      { turn: 3, x: 11, y: 11, note: 'Reaches the Tapp farm.' },
      { turn: 6, x: 12, y: 11, note: 'Astride the road, beats off one attack after the other.' },
      { turn: 8, x: 8, y: 10, note: 'Never told to dig in, the division is thrown back past the Tapp farm.' },
      { turn: 10, x: 6, y: 9, note: 'Moved to the left to rest and re-form.' },
    ] },
    c_davis: { uncertain: true, track: [
      { turn: 1, x: 6, y: 11, note: 'Behind Cooke.' },
      { turn: 2, x: 8, y: 11, note: 'On the Plank Road.' },
      { turn: 3, x: 10, y: 11, note: 'Forms line.' },
      { turn: 4, x: 12, y: 10, note: 'Lies down behind a small rise and fires over it.' },
      { turn: 8, x: 8, y: 9, note: 'Driven back.' },
      { turn: 10, x: 7, y: 10, note: 'Re-forms with the division.' },
    ] },
    c_kirkland: { uncertain: true, track: [
      { turn: 1, x: 5, y: 11, note: 'Marches east.' },
      { turn: 2, x: 7, y: 11, note: 'On the Plank Road.' },
      { turn: 3, x: 9, y: 11, note: 'Comes up.' },
      { turn: 4, x: 12, y: 9, note: 'In the thickets on the left of the road.' },
      { turn: 8, x: 9, y: 9, note: 'The line dissolves.' },
      { turn: 10, x: 6, y: 10, note: 'Out of the fight.' },
    ] },
    c_hwalker: { uncertain: true, track: [
      { turn: 1, x: 4, y: 11, note: 'At the tail of the division.' },
      { turn: 2, x: 6, y: 11, note: 'On the road.' },
      { turn: 3, x: 8, y: 11, note: 'Comes up.' },
      { turn: 4, x: 12, y: 12, note: 'On the right of the road.' },
      { turn: 8, x: 9, y: 12, note: 'Outflanked and driven back.' },
      { turn: 10, x: 5, y: 12, note: 'Re-forms.' },
    ] },
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 2, y: 11, note: "On the Plank Road, behind Hill's corps." },
    ] },
    c_poague: { track: [
      { turn: 1, x: 9, y: 10, note: 'Unlimbers in the Tapp farm clearing.' },
      { turn: 8, x: 10, y: 10, note: 'For some minutes, these twelve guns are all that stands between Hancock and Lee.' },
      { turn: 10, x: 9, y: 10, note: "Keeps firing as Longstreet's men pass through." },
    ] },
    c_lane: { uncertain: true, track: [
      { turn: 2, x: 11, y: 12, note: "Wilcox's division is sent straight into the fight." },
      { turn: 8, x: 8, y: 12, note: 'Falls back with the rest.' },
      { turn: 10, x: 4, y: 12, note: 'Re-forms in the rear.' },
    ] },
    c_scales: { uncertain: true, track: [
      { turn: 2, x: 12, y: 13, note: 'Comes in on the far right.' },
      { turn: 8, x: 9, y: 13, note: 'Hit from three sides, gives way.' },
      { turn: 10, x: 5, y: 13, note: 'Re-forms.' },
    ] },
    c_mcgowan: { track: [
      { turn: 2, x: 11, y: 10, note: 'Passes in front of Lee on its way into the woods, and cheers him.' },
      { turn: 8, x: 7, y: 11, note: '"My God, General McGowan, is this splendid brigade of yours running like a flock of geese?" asks Lee.' },
      { turn: 10, x: 4, y: 10, note: 'Re-forms.' },
    ] },
    c_thomas: { uncertain: true, track: [
      { turn: 2, x: 11, y: 9, note: 'Holds the gap north of the Plank Road.' },
      { turn: 8, x: 10, y: 8, note: "Wadsworth's men come out of the woods on its left." },
      { turn: 10, x: 5, y: 9, note: 'Falls back toward the Chewning farm.' },
    ] },
    c_mahone: { track: [
      { turn: 9, x: 8, y: 13, note: "Anderson's division, up at last." },
      { turn: 12, x: 11, y: 13, note: 'Attacks along the railroad bed.' },
      { turn: 13, x: 14, y: 13, note: 'In the smoke, one of its own regiments shoots Longstreet by mistake.' },
    ] },
    c_perrin: { track: [
      { turn: 9, x: 8, y: 12, note: 'Follows Longstreet onto the field.' },
      { turn: 12, x: 8, y: 10, note: 'Turned north to meet Burnside.' },
    ] },

    // ---- Confederate: Longstreet's First Corps ----
    c_gregg: { track: [
      { turn: 8, x: 9, y: 11, note: 'Has marched all night, and comes up the Plank Road at a run.' },
      { turn: 11, x: 11, y: 10, note: 'Charges after making Lee turn back. Of 800 men, only 250 are left unhurt.' },
      { turn: 13, x: 10, y: 10, note: 'What remains holds the Tapp farm.' },
    ] },
    c_perryw: { track: [
      { turn: 8, x: 9, y: 9, note: 'Comes up on the left of the Texans.' },
      { turn: 11, x: 10, y: 9, note: "Throws Wadsworth's men back." },
      { turn: 13, x: 9, y: 9, note: 'Turned around to stop Burnside.' },
    ] },
    c_gtanderson: { track: [
      { turn: 8, x: 9, y: 12, note: 'Guards the side of the road.' },
      { turn: 11, x: 10, y: 13, note: 'Sent to the railroad bed with Sorrel, a staff officer who has never led troops in a fight.' },
      { turn: 12, x: 13, y: 13, note: "Comes out of the woods on Hancock's flank." },
    ] },
    c_henagan: { track: [
      { turn: 8, x: 10, y: 11, note: 'Runs up the right side of the road in column.' },
      { turn: 11, x: 12, y: 11, note: 'Recovers the ground that Hill lost. Kennedy is wounded.' },
      { turn: 13, x: 13, y: 11, note: 'Follows up toward the Brock Road.' },
    ] },
    c_humphreys: { track: [
      { turn: 8, x: 10, y: 12, note: "With Kershaw's division." },
      { turn: 11, x: 12, y: 12, note: 'Drives Birney back.' },
      { turn: 13, x: 14, y: 12, note: 'Pushes on.' },
    ] },
    c_jenkins: { track: [
      { turn: 9, x: 8, y: 11, note: 'The largest brigade in the corps, kept back for the last blow.' },
      { turn: 12, x: 11, y: 11, note: 'Rides forward with Longstreet. Both are shot by their own side, and Jenkins dies.' },
      { turn: 13, x: 14, y: 11, note: 'Reaches the burning log works, and holds them for a few minutes.' },
    ] },
    c_wofford: { track: [
      { turn: 9, x: 7, y: 13, note: 'Finds that the railroad bed leads past the Union flank.' },
      { turn: 12, x: 10, y: 13, note: 'Attacks with Mahone.' },
      { turn: 13, x: 12, y: 13, note: 'Comes out near the Plank Road.' },
    ] },
    c_rosser: { track: [
      { turn: 2, x: 6, y: 14, note: "Fights Wilson's cavalry on the Catharpin Road, off the map." },
      { turn: 8, x: 12, y: 14, note: "Tries to get around Hancock's left, and runs into Custer." },
      { turn: 10, x: 8, y: 14, note: 'Falls back.' },
    ] },
  },
};
