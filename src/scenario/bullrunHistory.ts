// Where each unit really went at First Bull Run, for historical mode.
//
// The battle ran from about 9 AM to 5 PM; each game turn stands for the clock
// time in `times`. An entry says where the unit was heading from that turn on,
// and holds until its next entry. Tiles are approximations on a simplified map.
// Sherman and Keyes really crossed at a farm ford just above the Stone Bridge;
// the map has no such ford, so they use the bridge.
//
// Main sources: the National Park Service's Manassas pages and its Civil War
// Series booklet "The First Battle of Manassas". Those say little or nothing
// about the units marked `uncertain`, whose tracks are reconstructions.

import type { ScenarioHistory } from '../engine/types';

export const BULL_RUN_HISTORY: ScenarioHistory = {
  times: ['9:00 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '12 noon', '1:00 PM', '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM', '5:00 PM'],
  units: {
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 9, y: 11, note: 'Waits near the junction, with too few wagons.' },
      { turn: 5, x: 8, y: 10, note: 'Behind Henry Hill, among Bee\'s and Bartow\'s wounded.' },
    ] },
    c_signal: { track: [
      { turn: 1, x: 12, y: 10, note: 'On Signal Hill, with a glass on the Stone Bridge. Sees the sun flash on a brass gun eight miles off, at Sudley Ford.' },
      { turn: 6, x: 12, y: 11, note: 'Watches the dust in the west, and reports it to the generals.' },
    ] },
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 11, y: 1, note: 'Follows the flanking column.' },
      { turn: 3, x: 7, y: 1, note: 'Sets up in Sudley Church, near the ford.' },
      { turn: 13, x: 9, y: 1, note: 'Many of the wounded are left at the church, and some of the surgeons stay with them.' },
    ] },
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 14, y: 6, note: 'Waits behind the Stone Bridge with men who have axes and a ready-made bridge on wagons.' },
      { turn: 8, x: 12, y: 5, note: 'Clears the felled trees around the Stone Bridge. It was not mined, after all.' },
      { turn: 13, x: 14, y: 5, note: 'Falls back toward Centreville. Nobody has asked for the spare bridge.' },
    ] },
    // ---- Union: the flanking column ----
    u_burnside: { track: [
      { turn: 1, x: 7, y: 1, note: 'Leads the flanking column across Sudley Ford, hours behind schedule after a slow night march.' },
      { turn: 2, x: 5, y: 2, note: 'Runs into Evans on Matthews Hill and opens the main fight. His New Englanders carry it alone at first.' },
      { turn: 6, x: 5, y: 0, note: 'After nearly two hours of fighting, pulls back to the woods to rest and refill cartridge boxes.' },
      { turn: 13, x: 6, y: 1, note: 'Joins the retreat toward Sudley Ford.' },
      { turn: 14, x: 8, y: 1, note: 'Recrosses Bull Run as the retreat turns into a rout.' },
    ] },
    u_porter: { track: [
      { turn: 1, x: 8, y: 1, note: 'Waits behind Burnside to cross at Sudley Ford.' },
      { turn: 2, x: 6, y: 1, note: 'Crosses Bull Run and follows Burnside south.' },
      { turn: 3, x: 4, y: 1, note: "Comes up on Burnside's right. Porter takes over the division when Hunter is wounded." },
      { turn: 4, x: 4, y: 2, note: 'Extends the Union line on Matthews Hill.' },
      { turn: 6, x: 4, y: 4, note: 'Pushes toward the turnpike as the Confederate line gives way.' },
      { turn: 8, x: 5, y: 5, note: "Forms with Sherman for the push across Young's Branch toward Henry Hill." },
      { turn: 10, x: 4, y: 7, note: 'Sends regiments up to support the guns on Henry Hill.' },
      { turn: 12, x: 5, y: 5, note: 'Falls back. His battalion of Regulars steadies the rear guard.' },
      { turn: 13, x: 6, y: 3, note: 'Withdraws up the Sudley road.' },
      { turn: 14, x: 6, y: 1, note: 'Covers the crowd at Sudley Ford.' },
    ] },
    u_marines: { track: [
      { turn: 8, x: 6, y: 6, note: "About 350 Marines, most of them a few weeks in uniform, sent with the Fire Zouaves to support Griffin's and Ricketts' guns on Henry Hill." },
      { turn: 10, x: 5, y: 7, note: "Breaks at the 33rd Virginia's volley, rallies, and breaks twice more." },
      { turn: 13, x: 6, y: 2, note: 'Joins the retreat up the Sudley road.' },
      { turn: 14, x: 7, y: 1, note: 'Recrosses at Sudley Ford.' },
    ] },
    u_griffin: { lostOn: 11, track: [
      { turn: 1, x: 9, y: 1, note: 'Rolls toward Sudley Ford behind the infantry.' },
      { turn: 2, x: 7, y: 1, note: 'Crosses Sudley Ford.' },
      { turn: 3, x: 6, y: 2, note: 'Unlimbers to support the attack on Matthews Hill.' },
      { turn: 6, x: 5, y: 4, note: 'Shells Henry Hill from Dogan Ridge.' },
      { turn: 8, x: 6, y: 6, note: 'Ordered forward to Henry Hill, with little infantry to protect him.' },
      { turn: 9, x: 6, y: 8, note: 'Runs two guns out to the south end of Henry Hill to fire along the Confederate line.' },
      { turn: 10, x: 6, y: 8, note: 'Mistakes the 33rd Virginia for his own support and holds fire. One volley wrecks his two advanced guns.' },
      { turn: 11, x: 6, y: 8, note: 'Most of the battery is lost as the hill changes hands again and again.' },
    ] },
    u_palmer: { uncertain: true, track: [
      { turn: 1, x: 10, y: 1, note: 'Rides with the flanking column.' },
      { turn: 2, x: 8, y: 1, note: 'Waits to cross at Sudley Ford.' },
      { turn: 3, x: 3, y: 1, note: 'Crosses and guards the right of the Union line.' },
      { turn: 6, x: 2, y: 3, note: 'Screens the right flank. Cavalry played only a small part for the Union that day.' },
      { turn: 9, x: 2, y: 6, note: 'Watches the open flank as the fight moves to Henry Hill.' },
      { turn: 13, x: 4, y: 4, note: 'Helps the Regulars cover the retreat.' },
      { turn: 14, x: 4, y: 1, note: 'Falls back with the rear guard toward Sudley.' },
    ] },
    u_franklin: { uncertain: true, track: [
      { turn: 1, x: 11, y: 1, note: "Marches behind Hunter's division in the long column." },
      { turn: 2, x: 9, y: 1, note: 'Held up in the crush at Sudley Ford.' },
      { turn: 3, x: 7, y: 1, note: 'Crosses Bull Run.' },
      { turn: 4, x: 5, y: 1, note: 'Arrives as the fight for Matthews Hill nears its end.' },
      { turn: 6, x: 5, y: 2, note: 'Takes over ground on Matthews Hill.' },
      { turn: 7, x: 6, y: 4, note: 'Moves down the Sudley road during the early-afternoon lull.' },
      { turn: 9, x: 6, y: 6, note: "Goes forward to support Ricketts' guns." },
      { turn: 11, x: 5, y: 8, note: 'His Massachusetts regiments fight hand to hand over the captured guns.' },
      { turn: 12, x: 6, y: 6, note: 'Driven off Henry Hill.' },
      { turn: 13, x: 6, y: 4, note: 'Joins the retreat north.' },
      { turn: 14, x: 6, y: 2, note: 'Makes for Sudley Ford.' },
    ] },
    u_willcox: { uncertain: true, track: [
      { turn: 1, x: 12, y: 1, note: 'Follows Franklin in the flanking column.' },
      { turn: 2, x: 10, y: 1, note: 'Waits for the ford to clear.' },
      { turn: 3, x: 8, y: 1, note: 'Next in line to cross at Sudley Ford.' },
      { turn: 4, x: 6, y: 1, note: 'Crosses Bull Run with the New York Fire Zouaves.' },
      { turn: 5, x: 6, y: 3, note: 'Comes up as the Confederates leave Matthews Hill.' },
      { turn: 8, x: 4, y: 4, note: 'Shifts right, ready to follow the guns.' },
      { turn: 9, x: 5, y: 6, note: 'Climbs toward Henry Hill behind the batteries.' },
      { turn: 10, x: 5, y: 7, note: "The Fire Zouaves are hit by Jackson's volleys, then by Stuart's cavalry." },
      { turn: 11, x: 5, y: 7, note: 'Willcox is wounded and captured leading another attempt on the guns.' },
      { turn: 12, x: 5, y: 6, note: 'The brigade breaks up and drifts off the hill.' },
      { turn: 13, x: 5, y: 4, note: 'Retreats north with the rest of the army.' },
      { turn: 14, x: 5, y: 2, note: 'Heads back toward Sudley Ford.' },
    ] },
    u_ricketts: { lostOn: 11, track: [
      { turn: 1, x: 13, y: 1, note: 'At the tail of the flanking column.' },
      { turn: 2, x: 11, y: 1, note: 'Still waiting for the road to clear.' },
      { turn: 3, x: 9, y: 1, note: 'Nears Sudley Ford.' },
      { turn: 4, x: 7, y: 1, note: 'Crosses Bull Run.' },
      { turn: 5, x: 6, y: 1, note: 'Hurries down the Sudley road.' },
      { turn: 6, x: 5, y: 3, note: 'Joins the long-range bombardment of Henry Hill.' },
      { turn: 8, x: 6, y: 5, note: 'Ordered to Henry Hill along with Griffin.' },
      { turn: 9, x: 6, y: 7, note: "Sets up beside the Henry house, about 300 yards from Jackson's guns. Fire on the house kills the widow Judith Henry." },
      { turn: 10, x: 6, y: 7, note: 'His gunners and horses are shot down. Ricketts is wounded and later captured.' },
      { turn: 11, x: 6, y: 7, note: 'The guns change hands several times. In the end all six are lost.' },
    ] },

    // ---- Union: Tyler's division ----
    u_sherman: { track: [
      { turn: 1, x: 13, y: 5, note: "Part of Tyler's show of force at the Stone Bridge." },
      { turn: 4, x: 11, y: 5, note: 'Crosses at a farm ford above the bridge, which he had seen a rider use that morning.' },
      { turn: 5, x: 9, y: 4, note: 'Appears on the Confederate right, helping to collapse their line on Matthews Hill.' },
      { turn: 6, x: 8, y: 4, note: 'Joins the main army north of the turnpike.' },
      { turn: 7, x: 7, y: 5, note: "Forms up near the turnpike for the push across Young's Branch." },
      { turn: 10, x: 7, y: 6, note: 'Attacks Henry Hill one regiment at a time. Each is thrown back in turn.' },
      { turn: 12, x: 6, y: 5, note: 'Falls back as the Union right collapses.' },
      { turn: 13, x: 9, y: 5, note: 'Retreats the way he came.' },
      { turn: 14, x: 12, y: 5, note: 'Recrosses Bull Run.' },
    ] },
    u_keyes: { track: [
      { turn: 1, x: 13, y: 6, note: 'Waits near the Stone Bridge.' },
      { turn: 4, x: 12, y: 5, note: 'Follows Sherman toward the crossing.' },
      { turn: 5, x: 10, y: 5, note: 'Crosses Bull Run behind Sherman.' },
      { turn: 6, x: 9, y: 5, note: 'Moves along the turnpike toward the Robinson farm.' },
      { turn: 7, x: 9, y: 6, note: "Attacks around the Robinson house and pushes back Hampton's men." },
      { turn: 8, x: 10, y: 5, note: 'Calls off the attack and shelters below the hill, near the bridge, for most of the afternoon.' },
      { turn: 13, x: 13, y: 5, note: 'Ordered back to help cover the retreat.' },
      { turn: 14, x: 16, y: 5, note: 'Withdraws along the turnpike toward Centreville.' },
    ] },
    u_schenck: { track: [
      { turn: 1, x: 14, y: 5, note: "Makes a show at the Stone Bridge. It's so half-hearted that Evans sees through it." },
      { turn: 5, x: 14, y: 5, note: 'Stays east of the creek while Sherman and Keyes cross.' },
      { turn: 12, x: 12, y: 5, note: "Due to cross and strike the Confederate right with Keyes, but the army's retreat comes first." },
      { turn: 13, x: 15, y: 5, note: 'Turns back toward Centreville.' },
      { turn: 14, x: 18, y: 5, note: 'Caught up in the crowded retreat along the turnpike.' },
    ] },
    u_carlisle: { uncertain: true, track: [
      { turn: 1, x: 13, y: 4, note: "Shells the far bank to support Tyler's demonstration." },
      { turn: 13, x: 16, y: 5, note: 'Limbers up and joins the retreat.' },
      { turn: 14, x: 19, y: 5, note: 'Loses guns in the chaos on the road to Centreville.' },
    ] },
    u_richardson: { track: [
      { turn: 1, x: 21, y: 12, note: "Fires across the lower fords to keep Beauregard's right wing in place." },
      { turn: 6, x: 21, y: 12, note: "Keeps watch at Blackburn's Ford, where he had been beaten back three days earlier." },
      { turn: 13, x: 21, y: 12, note: 'Stands firm, blocking the way to Centreville while the army streams past.' },
      { turn: 14, x: 21, y: 10, note: 'Pulls back toward Centreville as part of the rear guard.' },
    ] },
    u_howard: { track: [
      { turn: 4, x: 18, y: 1, note: 'Last brigade of the flanking column, held back in reserve.' },
      { turn: 5, x: 15, y: 1, note: 'Still waiting well short of the battlefield.' },
      { turn: 6, x: 12, y: 1, note: 'Waits in reserve in the heat.' },
      { turn: 7, x: 9, y: 1, note: 'Called forward. His men do much of the march at the double.' },
      { turn: 8, x: 7, y: 1, note: 'Crosses at Sudley Ford, with men dropping out from exhaustion.' },
      { turn: 9, x: 6, y: 3, note: 'Hurries down the Sudley road.' },
      { turn: 10, x: 5, y: 5, note: 'Crosses the turnpike.' },
      { turn: 11, x: 3, y: 6, note: 'Sent to the far right, toward Chinn Ridge.' },
      { turn: 12, x: 3, y: 8, note: 'Takes exposed Chinn Ridge and is struck by Elzey and Early. The last Union effort fails here.' },
      { turn: 13, x: 3, y: 5, note: 'Driven off the ridge. The collapse spreads to the whole army.' },
      { turn: 14, x: 3, y: 2, note: "Streams north with Stuart's cavalry in pursuit." },
    ] },

    // ---- Confederate: the left ----
    c_evans: { track: [
      { turn: 1, x: 7, y: 5, note: 'Warned by signal flag that his left is turned, leaves a few companies at the bridge and marches to meet the threat.' },
      { turn: 2, x: 5, y: 4, note: "Holds Matthews Hill with about 900 men. Wheat's Tigers charge to buy time." },
      { turn: 5, x: 6, y: 6, note: 'The line breaks. Evans falls back past the Stone House.' },
      { turn: 6, x: 9, y: 6, note: 'Streams up Henry Hill with the survivors.' },
      { turn: 7, x: 10, y: 8, note: "Rallies behind the hill. His brigade's main fight is over." },
    ] },
    c_cocke: { track: [
      { turn: 1, x: 12, y: 7, note: 'Guards the fords below the Stone Bridge, near the Lewis house.' },
      { turn: 8, x: 11, y: 8, note: 'Called toward Henry Hill at about 2 PM.' },
      { turn: 9, x: 10, y: 10, note: 'Marches behind the line toward the left.' },
      { turn: 10, x: 8, y: 10, note: 'His Virginia regiments feed into the fight.' },
      { turn: 11, x: 7, y: 9, note: "Comes up on Jackson's left." },
      { turn: 12, x: 6, y: 8, note: 'Charges and helps clear the last Union troops off Henry Hill.' },
    ] },
    c_bee: { track: [
      { turn: 1, x: 9, y: 8, note: 'Moves from reserve toward the threatened left.' },
      { turn: 2, x: 8, y: 6, note: 'Crosses Henry Hill toward the sound of firing.' },
      { turn: 3, x: 6, y: 5, note: "Goes down to the turnpike to answer Evans' call for help." },
      { turn: 4, x: 6, y: 4, note: 'Joins Evans on Matthews Hill at about 11 AM and is badly cut up.' },
      { turn: 5, x: 7, y: 6, note: 'Driven back toward Henry Hill.' },
      { turn: 6, x: 9, y: 7, note: 'Rallies his men near the Robinson house, pointing to Jackson standing "like a stone wall."' },
      { turn: 10, x: 8, y: 7, note: 'Leads a charge toward the Union guns and is mortally wounded.' },
    ] },
    c_bartow: { track: [
      { turn: 1, x: 10, y: 8, note: 'Moves up from reserve with two Georgia regiments.' },
      { turn: 2, x: 9, y: 6, note: 'Follows Bee toward the fight.' },
      { turn: 3, x: 7, y: 5, note: 'Crosses the turnpike.' },
      { turn: 4, x: 7, y: 4, note: 'The 8th Georgia is shattered in about 15 minutes near Matthews Hill.' },
      { turn: 5, x: 8, y: 6, note: 'Retreats to Henry Hill, his horse shot under him.' },
      { turn: 6, x: 10, y: 7, note: 'Re-forms what is left of his brigade.' },
      { turn: 10, x: 9, y: 7, note: 'Killed leading his Georgians back into the fight on Henry Hill.' },
    ] },
    c_jackson: { track: [
      { turn: 1, x: 10, y: 11, note: 'In reserve, ready to support the lower fords.' },
      { turn: 4, x: 10, y: 9, note: 'Marches to the sound of the guns.' },
      { turn: 5, x: 10, y: 8, note: 'Nears Henry Hill as the broken brigades stream back.' },
      { turn: 6, x: 8, y: 8, note: 'Forms his Virginians behind the crest of Henry Hill, sheltered from Union fire. Here he earns the name "Stonewall."' },
      { turn: 9, x: 8, y: 8, note: 'Holds, with 13 guns in line, against the Union batteries near the Henry house.' },
      { turn: 11, x: 7, y: 7, note: 'Orders a bayonet charge on the guns, telling his men to "yell like furies."' },
    ] },
    c_hampton: { track: [
      { turn: 2, x: 10, y: 12, note: 'Off the train from Richmond that morning with about 600 South Carolinians.' },
      { turn: 3, x: 10, y: 9, note: 'Hurries toward the front.' },
      { turn: 4, x: 10, y: 6, note: 'Takes position near the Robinson farm.' },
      { turn: 5, x: 10, y: 6, note: 'Covers the retreat from Matthews Hill with repeated volleys.' },
      { turn: 7, x: 10, y: 6, note: 'Fights Keyes around the Robinson farm, buying Jackson time.' },
      { turn: 11, x: 8, y: 6, note: 'Joins the attacks around the Henry house. Hampton is wounded.' },
    ] },
    c_imboden: { uncertain: true, track: [
      { turn: 1, x: 8, y: 8, note: 'Brings four guns up to Henry Hill.' },
      { turn: 2, x: 8, y: 7, note: 'Fires across the valley at the Union advance.' },
      { turn: 5, x: 8, y: 7, note: 'Covers the retreat from Matthews Hill, almost alone.' },
      { turn: 7, x: 10, y: 9, note: 'Leaves the line, out of ammunition.' },
    ] },
    c_pendleton: { uncertain: true, track: [
      { turn: 1, x: 9, y: 12, note: "In reserve with Jackson's brigade. The gunners named their guns Matthew, Mark, Luke and John." },
      { turn: 5, x: 10, y: 9, note: 'Follows Jackson toward Henry Hill.' },
      { turn: 6, x: 9, y: 8, note: "Joins Jackson's line of guns on the back slope." },
      { turn: 9, x: 9, y: 8, note: 'Trades fire with Ricketts and Griffin at close range.' },
    ] },
    c_stuart: { track: [
      { turn: 1, x: 4, y: 11, note: 'Waits for orders behind the left, after a 36-hour ride from the Valley.' },
      { turn: 9, x: 4, y: 9, note: 'Moves up toward the Sudley road.' },
      { turn: 10, x: 5, y: 8, note: 'Charges the New York Fire Zouaves along the Sudley road.' },
      { turn: 11, x: 3, y: 10, note: 'Draws off toward the far left.' },
      { turn: 12, x: 0, y: 9, note: "On the far left, supports Elzey and Early's attack on Chinn Ridge." },
      { turn: 13, x: 0, y: 6, note: 'Swings around the beaten Union right.' },
      { turn: 14, x: 3, y: 3, note: 'Chases the retreat toward Sudley Ford, taking many prisoners.' },
    ] },

    // ---- Confederate: the lower fords ----
    c_bonham: { track: [
      { turn: 1, x: 16, y: 11, note: "Guards Mitchell's Ford under Union artillery fire." },
      { turn: 8, x: 13, y: 11, note: 'Two of his regiments start for Henry Hill. The rest stay at the ford.' },
      { turn: 9, x: 10, y: 11, note: 'The regiments march west behind the lines.' },
      { turn: 10, x: 7, y: 11, note: 'They near the Sudley road.' },
      { turn: 11, x: 6, y: 10, note: 'They go into action on the left of the line.' },
      { turn: 12, x: 4, y: 9, note: 'They extend the line to the far left as the Union right breaks.' },
      { turn: 14, x: 4, y: 9, note: 'The troops left at the ford set out after the retreat but are called off.' },
    ] },
    c_longstreet: { uncertain: true, track: [
      { turn: 1, x: 18, y: 13, note: "Holds Blackburn's Ford, where his men won a sharp fight three days earlier." },
      { turn: 8, x: 18, y: 13, note: 'Stays put under shellfire while the battle is decided miles away.' },
      { turn: 14, x: 20, y: 13, note: 'Crosses to cut off the retreat toward Centreville, but the pursuit is called off.' },
    ] },
    c_washington: { uncertain: true, track: [
      { turn: 1, x: 16, y: 12, note: 'The New Orleans gunners stand ready behind the fords.' },
      { turn: 4, x: 14, y: 11, note: 'Some of the guns are called to the left.' },
      { turn: 5, x: 11, y: 11, note: 'They head up the road toward Henry Hill.' },
      { turn: 6, x: 10, y: 9, note: 'They arrive behind Henry Hill.' },
      { turn: 7, x: 9, y: 9, note: "They join the line of guns supporting Jackson's brigade." },
    ] },
    c_garrison: { uncertain: true, track: [
      { turn: 1, x: 10, y: 13, note: 'Mans the earthworks at the railroad junction, the prize the Union army was after. The fighting never came this far.' },
    ] },
    c_radford: { uncertain: true, track: [
      { turn: 1, x: 14, y: 12, note: 'Waits behind the fords. Cavalry had little to do until the Union line broke.' },
      { turn: 13, x: 15, y: 9, note: 'Crosses Bull Run to strike the retreat.' },
      { turn: 14, x: 15, y: 5, note: 'Hits the fleeing column on the turnpike, adding to the panic.' },
    ] },

    // ---- Confederate: the late arrivals ----
    c_smith: { track: [
      { turn: 5, x: 0, y: 13, note: "Still on the railroad. Smith is leading Elzey's brigade, since his own isn't organized yet." },
      { turn: 10, x: 2, y: 12, note: 'Off the train and marching fast, about six miles, toward the firing.' },
      { turn: 11, x: 2, y: 10, note: 'Nears the open Union flank. Smith is shot from his horse and Elzey takes over.' },
      { turn: 12, x: 2, y: 9, note: "Elzey strikes Howard's brigade on Chinn Ridge." },
      { turn: 13, x: 3, y: 8, note: 'Sweeps over the ridge as the Union right dissolves.' },
    ] },
    c_early: { track: [
      { turn: 7, x: 0, y: 12, note: 'Far from the fight, after a morning guarding the lower fords.' },
      { turn: 11, x: 1, y: 10, note: 'Swings wide to the left, beyond the end of the Union line.' },
      { turn: 12, x: 1, y: 8, note: 'Arrives on the Union flank at about 4 PM. Beauregard has to make out the flag before he knows whose men they are.' },
      { turn: 13, x: 2, y: 8, note: "Drives Howard's men off Chinn Ridge and joins the pursuit." },
    ] },
  },
};
