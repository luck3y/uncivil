// Where each unit really went at Second Bull Run, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Second Battle of Bull Run" and its orders of battle,
// with well-known details about single units from general histories. The notes
// squeeze three days into fourteen turns. King's division really marched away to the
// south on the first night, and came back; here it only falls back. Tracks with
// guessed positions are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const SECOND_BULL_RUN_HISTORY: ScenarioHistory = {
  times: [
    'Aug 28, 6:30 PM', 'Aug 28, 8 PM', 'Aug 29, 7 AM', 'Aug 29, 10 AM', 'Aug 29, 1 PM', 'Aug 29, 3 PM', 'Aug 29, 5 PM',
    'Aug 29, 6:30 PM', 'Aug 30, 8 AM', 'Aug 30, noon', 'Aug 30, 3 PM', 'Aug 30, 4 PM', 'Aug 30, 5:30 PM', 'Aug 30, 7 PM',
  ],
  units: {
    u_ambulance: { uncertain: true, track: [{ turn: 1, x: 16, y: 8, note: 'Behind Henry Hill. There are far too few wagons, and many of the wounded lie on the field for days.' }] },
    c_ambulance: { uncertain: true, track: [{ turn: 1, x: 4, y: 5, note: 'In the woods behind the railroad bank.' }] },
    c_signal: { uncertain: true, track: [
      { turn: 1, x: 6, y: 1, note: 'Behind the railroad. From here the flags can talk with Longstreet.' },
    ] },
    u_berdan: { track: [
      { turn: 8, x: 14, y: 13, note: 'Comes up with Porter\'s corps.' },
      { turn: 10, x: 9, y: 8, note: 'Skirmishes in front of Groveton.' },
      { turn: 11, x: 7, y: 7, note: 'Goes ahead of the attack on the Deep Cut, and holds the dry creek under the railroad.' },
      { turn: 13, x: 16, y: 9, note: 'Falls back to Henry Hill.' },
    ] },
    // ---- Union: King's division ----
    u_gibbon: { track: [
      { turn: 1, x: 4, y: 9, note: 'Turns off the road to chase away a few guns, and meets the Stonewall Brigade. The Second Wisconsin loses 276 of its 430 men.' },
      { turn: 3, x: 7, y: 11, note: 'Slips away in the night. These men will soon be called the Iron Brigade.' },
      { turn: 5, x: 11, y: 12, note: 'Back on the field, and worn out.' },
      { turn: 9, x: 12, y: 9, note: 'Behind Porter.' },
      { turn: 11, x: 9, y: 8, note: 'In support of the great attack. It stops men who run away at the point of the bayonet.' },
      { turn: 13, x: 11, y: 8, note: 'Covers the retreat along the turnpike.' },
      { turn: 14, x: 14, y: 8, note: 'One of the last brigades to leave the field.' },
    ] },
    u_doubleday: { track: [
      { turn: 1, x: 5, y: 9, note: 'Two of its regiments come to help Gibbon.' },
      { turn: 3, x: 8, y: 11, note: 'Slips away in the night.' },
      { turn: 5, x: 11, y: 11, note: 'Tired, and put on the left.' },
      { turn: 8, x: 9, y: 10, note: "Runs into Hood's men on the turnpike in the dark." },
      { turn: 9, x: 13, y: 9, note: 'Falls back.' },
      { turn: 13, x: 16, y: 8, note: 'On the way to the hill.' },
    ] },
    u_patrick: { track: [
      { turn: 1, x: 4, y: 11, note: 'The last brigade in the column takes cover, and sends no help.' },
      { turn: 3, x: 8, y: 12, note: 'Marches off south.' },
      { turn: 8, x: 10, y: 10, note: 'Behind Doubleday.' },
      { turn: 11, x: 10, y: 7, note: "In Hatch's attack on the railroad." },
      { turn: 12, x: 12, y: 7, note: 'Thrown back, with the others on its heels.' },
      { turn: 13, x: 15, y: 7, note: 'Retreats.' },
    ] },
    u_sullivan: { track: [
      { turn: 1, x: 10, y: 9, note: 'Has already marched past.' },
      { turn: 3, x: 10, y: 11, note: 'Marches off south.' },
      { turn: 9, x: 10, y: 9, note: 'Back with Porter.' },
      { turn: 11, x: 8, y: 8, note: 'Goes up the slope toward the railroad. The men in front of it are throwing rocks.' },
      { turn: 12, x: 11, y: 8, note: 'Driven back. General Hatch is hit.' },
      { turn: 13, x: 14, y: 7, note: 'Retreats.' },
    ] },

    // ---- Union: Sigel's corps ----
    u_schimmel: { track: [
      { turn: 3, x: 13, y: 4, note: "Up the Sudley Road at dawn. It is the first brigade to find Hill's men in the woods." },
      { turn: 4, x: 12, y: 4, note: 'Fights on and off for hours, with no help from Kearny on its right.' },
      { turn: 6, x: 15, y: 4, note: 'Relieved.' },
      { turn: 12, x: 14, y: 6, note: 'Sent to the left when Longstreet comes.' },
      { turn: 13, x: 15, y: 8, note: 'Holds the crossroads for a while.' },
      { turn: 14, x: 15, y: 8, note: 'On the way to the bridge.' },
    ] },
    u_krzyz: { track: [
      { turn: 3, x: 14, y: 5, note: "Into the woods, where Gregg's men are waiting." },
      { turn: 4, x: 11, y: 5, note: 'Hand to hand among the trees. Then it runs out of the woods again with Georgians behind it, until the guns on Dogan Ridge stop them.' },
      { turn: 6, x: 14, y: 5, note: 'Relieved.' },
      { turn: 12, x: 13, y: 8, note: 'Sent to the left.' },
      { turn: 14, x: 13, y: 7, note: 'On the way to the bridge.' },
    ] },
    u_milroy: { track: [
      { turn: 3, x: 9, y: 6, note: "Finds a hole in the railroad bank, and gets behind Trimble's men. It loses 300 in twenty minutes." },
      { turn: 5, x: 12, y: 7, note: 'Falls back, finished.' },
      { turn: 12, x: 15, y: 7, note: 'Goes back to the Sudley Road.' },
      { turn: 13, x: 16, y: 9, note: 'Fights there until dark, below Henry Hill.' },
    ] },
    u_stahel: { track: [
      { turn: 3, x: 11, y: 8, note: 'South of the turnpike, with Schenck.' },
      { turn: 7, x: 12, y: 8, note: 'Called back to help on the right.' },
      { turn: 12, x: 12, y: 9, note: 'In front of Chinn Ridge.' },
      { turn: 14, x: 13, y: 8, note: 'On the way to the bridge.' },
    ] },
    u_mclean: { track: [
      { turn: 3, x: 12, y: 9, note: 'With Schenck, against the guns on the Confederate right.' },
      { turn: 8, x: 13, y: 10, note: 'Back on Chinn Ridge.' },
      { turn: 12, x: 13, y: 10, note: '1,200 Ohio men, alone on the ridge. They hold Longstreet up for half an hour, and may have saved the army.' },
      { turn: 13, x: 14, y: 11, note: 'Driven off at last.' },
      { turn: 14, x: 16, y: 11, note: 'On the way to Henry Hill.' },
    ] },
    u_koltes: { uncertain: true, track: [
      { turn: 1, x: 15, y: 9, note: 'Behind the line.' },
      { turn: 5, x: 14, y: 9, note: 'In reserve.' },
      { turn: 12, x: 14, y: 10, note: 'Goes into the fight on Chinn Ridge. Colonel Koltes charges a battery with his sword in the air, and is killed.' },
      { turn: 13, x: 16, y: 7, note: 'What is left falls back.' },
    ] },
    u_sigelguns: { track: [
      { turn: 1, x: 13, y: 6, note: 'On Dogan Ridge. All day long, Union attacks fail in the woods, and then these guns stop the men who follow them out.' },
      { turn: 13, x: 16, y: 6, note: 'Pulls back.' },
    ] },

    // ---- Union: Reynolds and the cavalry ----
    u_meade: { track: [
      { turn: 1, x: 14, y: 11, note: 'On the left of the whole army.' },
      { turn: 3, x: 11, y: 9, note: "Finds wounded men of King's division who have lain in the fields all night." },
      { turn: 5, x: 12, y: 11, note: 'Runs into Longstreet. Pope does not believe it.' },
      { turn: 11, x: 14, y: 8, note: 'McDowell calls the division away from the ridge, at just the wrong moment.' },
      { turn: 13, x: 17, y: 10, note: 'Charges down Henry Hill and holds the road. Meade will command this army one day.' },
    ] },
    u_seymour: { track: [
      { turn: 1, x: 14, y: 12, note: 'On the left.' },
      { turn: 3, x: 12, y: 10, note: 'Forward with Meade.' },
      { turn: 5, x: 13, y: 12, note: 'Back on Chinn Ridge.' },
      { turn: 11, x: 15, y: 9, note: 'Called away north of the turnpike.' },
      { turn: 13, x: 18, y: 11, note: 'On Henry Hill.' },
    ] },
    u_hardin: { track: [
      { turn: 1, x: 15, y: 11, note: 'In reserve.' },
      { turn: 5, x: 14, y: 11, note: 'On Chinn Ridge.' },
      { turn: 12, x: 14, y: 11, note: "The last of the division to leave, and caught by Hood's men in the open. Hardin is wounded." },
      { turn: 13, x: 17, y: 9, note: 'On Henry Hill.' },
    ] },
    u_buford: { track: [
      { turn: 1, x: 15, y: 13, note: 'Scouts far to the left. He counts seventeen regiments at Gainesville and reports it. The note reaches Pope nine hours later.' },
      { turn: 9, x: 16, y: 11, note: 'Guards the fords on the left.' },
      { turn: 14, x: 19, y: 9, note: 'Charges Confederate cavalry at the crossing, and is hit in the knee.' },
    ] },

    // ---- Union: Kearny and Hooker ----
    u_robinson: { track: [
      { turn: 4, x: 17, y: 5, note: 'Waits along Bull Run.' },
      { turn: 6, x: 16, y: 3, note: 'Moves up, late.' },
      { turn: 7, x: 14, y: 2, note: "Goes for the end of Hill's line. It bends back, but it does not break." },
      { turn: 8, x: 15, y: 3, note: 'Falls back in the dark.' },
      { turn: 13, x: 17, y: 6, note: 'Covers the right of the retreat.' },
    ] },
    u_birney: { track: [
      { turn: 4, x: 16, y: 6, note: 'Its regiments are sent in four directions.' },
      { turn: 6, x: 14, y: 6, note: 'Comes up.' },
      { turn: 7, x: 13, y: 4, note: "Goes for the end of the railroad, and for a few minutes it looks like a victory. Then Early's men come." },
      { turn: 8, x: 14, y: 4, note: 'Falls back.' },
      { turn: 13, x: 16, y: 5, note: 'Covers the retreat.' },
    ] },
    u_poe: { track: [
      { turn: 4, x: 18, y: 7, note: 'Goes to the ford.' },
      { turn: 5, x: 18, y: 4, note: "Some of its men cross Bull Run behind Jackson's line. Jackson sends his wagons away. But Poe does not know where he is, and goes back." },
      { turn: 6, x: 17, y: 3, note: 'West of the creek again.' },
      { turn: 13, x: 18, y: 5, note: 'Retreats.' },
    ] },
    u_grover: { track: [
      { turn: 4, x: 14, y: 7, note: 'Comes up with Hooker.' },
      { turn: 5, x: 12, y: 6, note: 'Behind Milroy.' },
      { turn: 6, x: 9, y: 6, note: 'Fires one volley, and goes up the bank with the bayonet. 1,500 men break two lines, and nobody follows them. A third are lost.' },
      { turn: 7, x: 12, y: 6, note: 'Falls back.' },
      { turn: 13, x: 15, y: 6, note: 'Retreats.' },
    ] },
    u_ntaylor: { track: [
      { turn: 4, x: 14, y: 8, note: 'Comes up with Hooker.' },
      { turn: 6, x: 11, y: 7, note: 'In support.' },
      { turn: 8, x: 14, y: 7, note: 'Falls back.' },
      { turn: 13, x: 17, y: 7, note: 'Retreats.' },
    ] },
    u_carr: { track: [
      { turn: 4, x: 15, y: 6, note: 'Comes up with Hooker.' },
      { turn: 5, x: 11, y: 6, note: 'Skirmishes for two hours in the woods.' },
      { turn: 7, x: 13, y: 7, note: 'Relieved.' },
      { turn: 13, x: 18, y: 7, note: 'Retreats.' },
    ] },

    // ---- Union: Reno ----
    u_nagle: { track: [
      { turn: 5, x: 16, y: 7, note: 'Comes up.' },
      { turn: 6, x: 13, y: 7, note: "Attacks the center, breaks through Trimble's men, and is hit on both sides." },
      { turn: 7, x: 13, y: 5, note: 'Back behind the guns.' },
      { turn: 12, x: 15, y: 6, note: 'On the way to Henry Hill.' },
      { turn: 13, x: 18, y: 8, note: 'Holds the hill until the army is over the bridge.' },
    ] },
    u_ferrero: { track: [
      { turn: 5, x: 17, y: 7, note: 'Comes up.' },
      { turn: 7, x: 14, y: 6, note: 'In reserve.' },
      { turn: 12, x: 15, y: 8, note: 'On the way to Henry Hill.' },
      { turn: 13, x: 17, y: 8, note: 'Beats off the last attack in the dark.' },
    ] },
    u_leasure: { track: [
      { turn: 5, x: 18, y: 6, note: 'Comes up with Stevens.' },
      { turn: 7, x: 15, y: 6, note: "Goes in on Kearny's left, and pushes Archer back. Leasure is wounded." },
      { turn: 8, x: 15, y: 5, note: 'Falls back.' },
      { turn: 13, x: 18, y: 6, note: 'Retreats.' },
    ] },

    // ---- Union: Porter and Ricketts ----
    u_roberts: { track: [
      { turn: 8, x: 14, y: 12, note: 'Has stood all day on the Manassas road, with Longstreet in front of it.' },
      { turn: 9, x: 14, y: 10, note: 'Called up to the turnpike in the morning.' },
      { turn: 10, x: 13, y: 8, note: 'Waits for two hours while Porter gets ready.' },
      { turn: 11, x: 10, y: 8, note: 'Out of the woods by Groveton, and across six hundred yards of pasture, with eighteen guns firing from the left.' },
      { turn: 12, x: 11, y: 7, note: 'Thrown back.' },
      { turn: 14, x: 12, y: 7, note: 'On the way to the bridge.' },
    ] },
    u_weeks: { track: [
      { turn: 8, x: 15, y: 11, note: 'On the Manassas road.' },
      { turn: 9, x: 15, y: 8, note: 'Comes up.' },
      { turn: 10, x: 14, y: 8, note: 'Waits for two hours while Porter gets ready.' },
      { turn: 11, x: 11, y: 8, note: 'Goes for the Deep Cut. At the bank the flags of both sides are ten yards apart. Weeks is wounded.' },
      { turn: 12, x: 12, y: 8, note: 'Thrown back.' },
      { turn: 14, x: 14, y: 9, note: 'On the way to the bridge.' },
    ] },
    u_buchanan: { track: [
      { turn: 8, x: 14, y: 13, note: 'With Sykes.' },
      { turn: 10, x: 15, y: 8, note: 'In reserve.' },
      { turn: 12, x: 16, y: 9, note: 'Called back to Henry Hill.' },
      { turn: 13, x: 16, y: 10, note: 'The regulars hold the edge of the hill.' },
    ] },
    u_chapman: { track: [
      { turn: 8, x: 15, y: 14, note: 'With Sykes.' },
      { turn: 10, x: 12, y: 12, note: 'In reserve.' },
      { turn: 12, x: 15, y: 12, note: 'Called back to the hill.' },
      { turn: 13, x: 17, y: 11, note: 'Stands in the road cut until dark.' },
    ] },
    u_warren: { track: [
      { turn: 8, x: 15, y: 12, note: 'With Sykes.' },
      { turn: 9, x: 11, y: 9, note: 'At Groveton.' },
      { turn: 12, x: 10, y: 10, note: 'The 5th New York, in red trousers, is hit by the whole Texas Brigade. It loses 300 of its 500 men in ten minutes. No regiment had more men killed in one battle.' },
      { turn: 13, x: 15, y: 9, note: 'A few dozen come back.' },
    ] },
    u_duryee: { track: [
      { turn: 9, x: 13, y: 4, note: 'Looks for a retreating enemy in the woods, and finds one who is not retreating.' },
      { turn: 12, x: 15, y: 4, note: 'Covers the right.' },
      { turn: 14, x: 17, y: 4, note: 'Retreats.' },
    ] },
    u_tower: { track: [
      { turn: 9, x: 15, y: 6, note: 'Behind Duryee.' },
      { turn: 12, x: 16, y: 8, note: "Sent toward Chinn Ridge, straight into Longstreet's attack." },
      { turn: 13, x: 15, y: 10, note: 'Tower is wounded, and Fletcher Webster, the son of a famous senator, is killed.' },
      { turn: 14, x: 15, y: 10, note: 'What is left gets away.' },
    ] },
    u_stiles: { uncertain: true, track: [
      { turn: 9, x: 15, y: 7, note: 'Behind Duryee.' },
      { turn: 12, x: 14, y: 9, note: 'Follows Tower.' },
      { turn: 14, x: 12, y: 8, note: 'Retreats.' },
    ] },

    // ---- Confederate: Jackson's old division ----
    c_baylor: { track: [
      { turn: 1, x: 4, y: 8, note: "Goes down through Brawner's orchard. 340 of 800 men are lost in two hours." },
      { turn: 3, x: 5, y: 6, note: 'Behind the railroad.' },
      { turn: 11, x: 6, y: 6, note: 'Rushes to the cut when the line breaks. Baylor picks up the flag, and is killed.' },
      { turn: 12, x: 7, y: 7, note: 'Follows the beaten attackers.' },
    ] },
    c_bjohnson: { uncertain: true, track: [
      { turn: 1, x: 6, y: 6, note: 'Waits in the woods.' },
      { turn: 3, x: 7, y: 6, note: 'In the railroad.' },
      { turn: 6, x: 8, y: 6, note: 'Helps to throw Nagle back.' },
      { turn: 8, x: 8, y: 6, note: 'Back in its place.' },
      { turn: 11, x: 8, y: 6, note: 'Out of cartridges. The men throw rocks.' },
      { turn: 13, x: 9, y: 7, note: 'Goes forward with Longstreet.' },
    ] },
    c_ataliaferro: { uncertain: true, track: [
      { turn: 1, x: 4, y: 7, note: 'Joins the fight at the farm.' },
      { turn: 3, x: 5, y: 7, note: 'In reserve.' },
      { turn: 12, x: 7, y: 8, note: 'Moves forward.' },
    ] },
    c_starke: { track: [
      { turn: 1, x: 6, y: 7, note: 'In reserve. General Taliaferro is wounded, and Starke takes over the division.' },
      { turn: 11, x: 6, y: 7, note: 'Holds the Deep Cut with rifle butts and stones.' },
      { turn: 13, x: 8, y: 8, note: 'Goes forward.' },
    ] },

    // ---- Confederate: Ewell's division ----
    c_lawton: { track: [
      { turn: 1, x: 5, y: 8, note: 'Comes in on the left of the Stonewall Brigade. Ewell is hit in the knee and loses his leg.' },
      { turn: 3, x: 7, y: 5, note: 'In the center, and Lawton now leads the division.' },
      { turn: 13, x: 10, y: 6, note: 'Goes forward.' },
    ] },
    c_trimble: { track: [
      { turn: 1, x: 6, y: 8, note: 'Attacks in the dark, with the 21st Georgia in front. Two men of three are hit.' },
      { turn: 3, x: 8, y: 6, note: 'In the railroad.' },
      { turn: 6, x: 7, y: 6, note: 'Driven out by Nagle. Trimble is wounded.' },
      { turn: 7, x: 7, y: 6, note: 'Back again.' },
    ] },
    c_early: { track: [
      { turn: 1, x: 5, y: 5, note: 'Not used.' },
      { turn: 3, x: 4, y: 8, note: 'On the far right, to look for Longstreet.' },
      { turn: 6, x: 4, y: 5, note: 'Called back.' },
      { turn: 7, x: 5, y: 3, note: 'Sent to the left to save Hill. "Early, you must drive them out."' },
      { turn: 8, x: 8, y: 3, note: 'Fresh men against tired ones: Kearny is driven out.' },
      { turn: 9, x: 9, y: 3, note: 'In reserve.' },
      { turn: 13, x: 11, y: 5, note: 'Goes forward.' },
    ] },
    c_forno: { track: [
      { turn: 1, x: 6, y: 5, note: 'Not used.' },
      { turn: 3, x: 5, y: 8, note: 'On the right with Early.' },
      { turn: 6, x: 8, y: 5, note: 'Throws Nagle back. Forno is wounded.' },
      { turn: 9, x: 8, y: 5, note: 'In the center.' },
    ] },

    // ---- Confederate: Hill's Light Division ----
    c_archer: { track: [
      { turn: 1, x: 9, y: 4, note: "On the right of Hill's line." },
      { turn: 7, x: 9, y: 3, note: 'Pushed back for a moment.' },
      { turn: 8, x: 9, y: 4, note: 'In the railroad again.' },
      { turn: 13, x: 12, y: 5, note: 'Goes forward at dusk, and takes some guns.' },
    ] },
    c_pender: { track: [
      { turn: 1, x: 9, y: 3, note: 'In the second line.' },
      { turn: 6, x: 9, y: 5, note: 'Hits Grover in the flank, and chases him too far.' },
      { turn: 7, x: 10, y: 4, note: 'Back in the line.' },
      { turn: 13, x: 13, y: 5, note: 'Goes forward at dusk.' },
    ] },
    c_thomas: { track: [
      { turn: 1, x: 10, y: 3, note: 'In the first line. There is a gap of 125 yards beside it.' },
      { turn: 6, x: 10, y: 2, note: "Grover's bayonets come through that gap." },
      { turn: 7, x: 10, y: 3, note: 'Back at the railroad.' },
      { turn: 13, x: 12, y: 4, note: 'Goes forward.' },
    ] },
    c_field: { track: [
      { turn: 1, x: 11, y: 2, note: 'In the second line.' },
      { turn: 7, x: 11, y: 2, note: 'Field is wounded. He will limp for the rest of his life.' },
    ] },
    c_gregg: { track: [
      { turn: 1, x: 12, y: 2, note: 'On a rocky hill at the end of the line. He beats off six attacks in eight hours.' },
      { turn: 7, x: 12, y: 1, note: "Gregg walks behind his men with his grandfather's sword. \"Let us die here.\"" },
      { turn: 9, x: 12, y: 2, note: 'Still there. He has lost 600 men.' },
    ] },
    c_branch: { track: [
      { turn: 1, x: 11, y: 1, note: 'In reserve.' },
      { turn: 4, x: 12, y: 1, note: 'Helps Gregg.' },
      { turn: 7, x: 13, y: 2, note: "Moves up as Gregg's men fall." },
      { turn: 9, x: 13, y: 2, note: 'On the left.' },
    ] },
    c_crutchfield: { uncertain: true, track: [
      { turn: 1, x: 5, y: 4, note: 'There is hardly any place for guns in these woods.' },
      { turn: 3, x: 4, y: 6, note: 'On the open right end of the line.' },
    ] },
    c_pelham: { track: [
      { turn: 1, x: 3, y: 8, note: 'Fires from less than a hundred yards.' },
      { turn: 3, x: 5, y: 3, note: 'Behind the line.' },
      { turn: 5, x: 13, y: 1, note: "Fires at Poe's men over the creek." },
    ] },
    c_fitzlee: { track: [
      { turn: 1, x: 13, y: 0, note: 'Guards the left by the Sudley Ford.' },
    ] },

    // ---- Confederate: Hood and Kemper ----
    c_wofford: { track: [
      { turn: 5, x: 4, y: 10, note: 'First on the field, across the turnpike, with Jackson at last on its left.' },
      { turn: 8, x: 7, y: 10, note: 'Pushes ahead in the dark, and captures some guns and flags.' },
      { turn: 9, x: 5, y: 10, note: 'Pulls back before dawn. Pope thinks that Lee is retreating.' },
      { turn: 12, x: 8, y: 10, note: 'Meets the Zouaves by Groveton, and is over them in ten minutes.' },
      { turn: 13, x: 11, y: 10, note: 'To Chinn Ridge.' },
      { turn: 14, x: 13, y: 10, note: 'Out of breath. Others go on.' },
    ] },
    c_law: { track: [
      { turn: 5, x: 4, y: 9, note: 'North of the turnpike.' },
      { turn: 8, x: 7, y: 9, note: 'Forward with the Texans.' },
      { turn: 9, x: 6, y: 9, note: 'Pulls back.' },
      { turn: 12, x: 8, y: 9, note: 'Along the turnpike.' },
      { turn: 13, x: 11, y: 9, note: "Takes a battery near Dogan's house." },
      { turn: 14, x: 13, y: 9, note: 'Near the crossroads.' },
    ] },
    c_evans: { track: [
      { turn: 5, x: 3, y: 11, note: 'Behind Hood.' },
      { turn: 12, x: 6, y: 11, note: 'Follows the Texans.' },
      { turn: 13, x: 8, y: 10, note: 'Against Chinn Ridge.' },
      { turn: 14, x: 10, y: 11, note: 'Toward the ridge.' },
    ] },
    c_corse: { track: [
      { turn: 5, x: 3, y: 12, note: "On Hood's right." },
      { turn: 12, x: 6, y: 12, note: 'Goes forward.' },
      { turn: 13, x: 9, y: 12, note: 'Comes in from the south side of Chinn Ridge.' },
      { turn: 14, x: 12, y: 12, note: 'Takes a battery by the ridge.' },
    ] },
    c_jenkins: { track: [
      { turn: 5, x: 2, y: 12, note: 'With Kemper.' },
      { turn: 12, x: 5, y: 12, note: 'Goes forward.' },
      { turn: 13, x: 8, y: 12, note: 'Toward Chinn Ridge. Jenkins is wounded.' },
      { turn: 14, x: 11, y: 12, note: 'At the ridge.' },
    ] },
    c_hunton: { track: [
      { turn: 5, x: 2, y: 11, note: 'With Kemper.' },
      { turn: 12, x: 5, y: 11, note: 'Goes forward, and loses its way for a while.' },
      { turn: 13, x: 8, y: 11, note: 'On the way to the ridge.' },
      { turn: 14, x: 10, y: 12, note: 'At the ridge.' },
    ] },
    c_walton: { track: [
      { turn: 5, x: 5, y: 9, note: 'Nine guns from New Orleans on a low hill.' },
      { turn: 12, x: 7, y: 10, note: 'Follows the infantry.' },
      { turn: 14, x: 10, y: 9, note: 'By the turnpike.' },
    ] },

    // ---- Confederate: the rest of Longstreet's men ----
    c_benning: { track: [
      { turn: 6, x: 2, y: 13, note: 'On the far right, with Jones.' },
      { turn: 12, x: 5, y: 13, note: 'Swings wide to the right.' },
      { turn: 13, x: 8, y: 13, note: 'Around Chinn Ridge.' },
      { turn: 14, x: 11, y: 13, note: 'Toward Henry Hill. General Toombs, who was under arrest, gallops up to cheers.' },
    ] },
    c_gtanderson: { track: [
      { turn: 6, x: 3, y: 13, note: 'On the far right.' },
      { turn: 12, x: 6, y: 13, note: 'Swings wide.' },
      { turn: 13, x: 9, y: 13, note: 'Around Chinn Ridge.' },
      { turn: 14, x: 12, y: 13, note: 'Against the regulars at the road below the hill.' },
    ] },
    c_wilcox: { uncertain: true, track: [
      { turn: 6, x: 3, y: 10, note: 'In reserve.' },
      { turn: 12, x: 6, y: 9, note: 'Goes along the turnpike, slowly.' },
      { turn: 14, x: 9, y: 9, note: 'Stops in the dark.' },
    ] },
    c_sdlee: { track: [
      { turn: 6, x: 3, y: 8, note: 'Comes up with the reserve guns.' },
      { turn: 10, x: 4, y: 7, note: 'Eighteen guns on the best spot of the field. They sweep the whole front of the Deep Cut.' },
    ] },
    c_mahone: { track: [
      { turn: 8, x: 2, y: 10, note: "Anderson's men arrive in the middle of the night, go too far, and turn around." },
      { turn: 12, x: 6, y: 10, note: 'In reserve.' },
      { turn: 14, x: 8, y: 9, note: 'Goes forward at dusk. Mahone is wounded.' },
    ] },
    c_wright: { track: [
      { turn: 8, x: 1, y: 11, note: 'In reserve.' },
      { turn: 12, x: 7, y: 11, note: 'Follows.' },
      { turn: 14, x: 9, y: 10, note: 'Sent in too late for the last attack.' },
    ] },
    c_armistead: { track: [
      { turn: 8, x: 1, y: 12, note: 'In reserve.' },
      { turn: 12, x: 4, y: 11, note: 'Follows.' },
      { turn: 14, x: 7, y: 11, note: 'Comes up too late. It is dark, and it begins to rain.' },
    ] },
  },
};
