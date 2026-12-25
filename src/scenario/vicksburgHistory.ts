// What each unit really did in the assault on Vicksburg, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are
// approximations. Main sources: Wikipedia's "Siege of Vicksburg" and "Railroad Redoubt", and the National Park
// Civil War Series, "The Campaign for Vicksburg".

import type { ScenarioHistory } from '../engine/types';

const T = (turn: number, x: number, y: number, note: string) => ({ turn, x, y, note });
const stays = (x: number, y: number, note: string) => ({ track: [T(1, x, y, note)] });

export const VICKSBURG_HISTORY: ScenarioHistory = {
  times: ['10 AM', '10:30 AM', '11 AM', '11:30 AM', 'Noon', '1 PM', '2 PM', '2:30 PM', '3 PM', '4 PM', '5 PM', '6 PM', '7 PM'],
  ending: { turn: 13, winner: 'confederate', detail: 'Every assault has failed. Grant settles down to a siege.' },
  units: {
    c_engineers: { track: [
      { turn: 1, x: 12, y: 5, note: 'Lockett laid out the nine forts and all the trenches between them. He has seven months of work behind him, and five hundred shovels.' },
    ] },
    u_hope: { track: [T(1, 14, 4, 'Leads the way down the Graveyard Road with ladders and planks. Most are shot down.'), T(4, 15, 5, 'The survivors lie in front of the redan until dark.')] },
    u_ewing: { track: [T(1, 15, 4, 'Follows the volunteers down the road, and is stopped by rifle fire.'), T(5, 16, 5, 'Under cover, within sight of the redan.')] },
    u_gasmith: { track: [T(1, 15, 5, 'Reaches a ridge a hundred yards from the works.'), T(7, 14, 5, 'Attacks again at 2:15, and is thrown back at once.'), T(9, 16, 5, 'Back behind the ridge.')] },
    u_tksmith: { track: [T(1, 15, 6, 'Reaches the same ridge, and fires at the works from there.')] },
    u_mower: { track: [T(1, 16, 1, 'Waits behind Blair.'), T(9, 15, 4, 'Attacks at three. "This is murder," says Sherman, and calls it off.'), T(10, 16, 2, 'Back up the road.')] },
    u_xvguns: stays(15, 2, 'Shells the works from the early morning.'),
    u_thayer: { track: [T(1, 7, 0, 'Works its way through the ravines all morning.'), T(10, 8, 2, "Attacks at four, with no more luck than the others.")] },
    u_woods: { track: [T(1, 10, 0, 'Works its way through the ravines all morning.'), T(10, 10, 2, 'Attacks the 26th Louisiana Redoubt at four, and fails.')] },
    u_ransom: { track: [T(1, 14, 6, 'Gets within a hundred yards, and stops under fire from the side.'), T(7, 14, 5, 'Attacks again beside Giles Smith. Thrown back.'), T(9, 16, 6, 'Back in the ravine.')] },
    u_jesmith: { track: [T(1, 14, 7, 'Reaches the slope of the 3rd Louisiana Redan, and stays there, dodging grenades, until dark.'), T(12, 16, 7, 'Called back.')] },
    u_jdstevenson: { track: [T(1, 14, 8, 'Attacks the Great Redoubt in two columns. The ladders are too short.'), T(4, 16, 8, 'Back, with heavy losses.')] },
    u_leggett: { uncertain: true, track: [T(1, 17, 7, "In support of Logan's other brigades."), T(7, 15, 7, 'Part of a second thrust down the Jackson Road at about two.'), T(9, 17, 7, 'The attack is called off.')] },
    u_degolyer: stays(17, 7, 'Shells the works beside the Jackson Road.'),
    u_sanborn: { track: [T(1, 17, 9, 'Goes a few hundred yards and stops for hours, while its generals confer.'), T(8, 15, 9, 'Sent to help McClernand, and attacks with no success.')] },
    u_boomer: { track: [T(1, 18, 8, 'Goes a few hundred yards and stops for hours, while its generals confer.'), T(8, 15, 10, 'Sent to help McClernand. Boomer is killed.')] },
    u_burbridge: { track: [T(1, 15, 9, 'Attacks the 2nd Texas Lunette, and holds on in front of it.'), T(11, 17, 9, "Driven off by Green's men toward evening.")] },
    u_benton: { track: [T(1, 15, 10, 'Attacks the 2nd Texas Lunette, and holds on in front of it.'), T(11, 17, 10, 'Back after dark.')] },
    u_lawler: { track: [T(1, 15, 11, 'Reaches the ditch of the Railroad Redoubt. Sergeant Griffith and a few men of the 22nd Iowa climb in.'), T(11, 17, 11, "Waul's Texans take the redoubt back.")] },
    u_landram: { track: [T(1, 15, 12, 'Attacks beside Lawler. The 77th Illinois reaches the redoubt.'), T(11, 18, 12, 'Falls back at dark.')] },
    u_keigwin: { track: [T(1, 15, 13, 'Attacks the Square Fort, and is stopped in front of it.'), T(6, 17, 13, 'Under cover.')] },
    u_lindsey: { track: [T(1, 15, 14, 'Attacks the Square Fort, and is stopped in front of it.'), T(6, 18, 13, 'Under cover.')] },
    u_xiiiguns: stays(17, 12, 'Breaks open a corner of the Railroad Redoubt before the attack.'),
    u_fleet: stays(1, 13, 'Fires on the batteries by the river.'),
    u_mortars: stays(0, 3, 'Has shelled the town all night.'),
    c_vaughn: stays(5, 3, 'Holds the northern end of the line, which is not attacked.'),
    c_baldwin: stays(7, 3, 'Holds the line above Mint Spring Bayou.'),
    c_shoup: stays(10, 3, "Beats off Steele's attack at four."),
    c_smithguns: stays(9, 3, 'In the northern works.'),
    c_36ms: stays(13, 4, 'Holds the Stockade Redan, as on May 19.'),
    c_3la: stays(13, 7, 'Holds the redan on the Jackson Road, with grenades.'),
    c_hebertguns: stays(12, 6, 'Behind the Jackson Road works.'),
    c_moore: stays(13, 9, 'Holds the line north of the lunette.'),
    c_2tx: stays(14, 10, 'Holds the lunette that is named after it all day.'),
    c_sdlee: stays(14, 11, 'Holds the Railroad Redoubt, and loses one corner of it.'),
    c_cumming: stays(13, 13, 'Holds the Square Fort.'),
    c_leeguns: stays(13, 12, 'Behind the Railroad Redoubt.'),
    c_waul: { track: [T(1, 12, 11, 'In reserve behind Lee.'), T(10, 13, 11, 'Takes back the corner of the Railroad Redoubt.')] },
    c_cockrell: { uncertain: true, track: [T(1, 12, 5, 'In reserve behind the Stockade Redan.')] },
    c_green: { track: [T(1, 11, 9, 'In reserve.'), T(10, 13, 10, 'Comes out and clears the ground before the lunette.')] },
    c_river: stays(3, 9, 'Trades shots with the fleet.'),
  },
};
