"""Cut the medals out of the PixelLab sheets and make the silver and bronze ones.

Run from the project folder: python art/pixellab/build_medals.py
Needs Pillow and NumPy. Writes src/assets/medals/medals.png: one column for each battle in order,
with bronze, silver and gold in rows (Brandy Station's medal is made from Stones River's), then the medals drawn here on the
blank one (EXTRA, in the order they were added), and the gray medal for a battle not won yet in the last column,
and src/assets/medals/honors.png: the Union and Confederate campaign medals, the laurel wreath and the medal box,
and src/assets/medals/campaigns.png: a medal for each campaign (CAMPAIGNS), in the same rows,
and src/assets/medals/stars.png: the gold and gray stars at 46, 26 and 20 pixels.
"""
import colorsys

import numpy as np
from PIL import Image

CELL_W, CELL_H = 44, 64
STAR_SIZES = (46, 26, 20)
SILVER = ['#14161c', '#4a525e', '#8b95a2', '#c6ced6', '#ffffff']
BRONZE = ['#1c0d06', '#5a2c14', '#a05a2c', '#d08a50', '#f6cfa0']
GOLD = ['#3a1c08', '#8a5418', '#d69a34', '#f4cc62', '#fff3b0']

# Battles added after the sheets were made: the three stripes of the ribbon, and a picture for the blank medal.
# The columns are in this order, after the sheets' own medals; src/ui/medal.ts has the same order.
EMBLEM = {'#': '#3a1c08', 'o': '#fff3b0', 'c': '#f2efe4', 'g': '#8f8c80', 'w': '#2f5f86', 'W': '#7fb0d0'}
EXTRA = [
    # Galveston: a cottonclad steamer, in the colors of Texas
    (('#24407c', '#f0ede2', '#a8242c'), [
        '......##.............',
        '.....#gg#............',
        '......##.............',
        '......##....#........',
        '......##....#........',
        '...#########o####....',
        '...#o#o#o#o#o#o##....',
        '.#################...',
        '.#cc#cc#cc#cc#cc##...',
        '.#cg#cg#cg#cg#cg###..',
        '####################.',
        '.##################..',
        'WwwWWwwWWwwWWwwWWwwWW',
        '..WWwwWWwwWWwwWWww...',
    ]),
    # Mobile Bay: a monitor over a torpedo, on navy blue and sea green
    (('#1c2f5c', '#f0ede2', '#2c7a6a'), [
        '..........#..........',
        '.......#######.......',
        '.......#ggggg#.......',
        '...###############...',
        '#####################',
        'WwwWWwwWWwwWWwwWWwwWW',
        '..WWwwWWwwWWwwWWww...',
        '.........#...........',
        '........###..........',
        '.......#ogg#.........',
        '.......#gggg#........',
        '........####.........',
    ]),
    # Hampton Roads: the Monitor and the Virginia, bow to bow, on navy blue and gray
    (('#1c2f5c', '#f0ede2', '#7d8288'), [
        '................##...',
        '................##...',
        '................##...',
        '...#####......######.',
        '...#ggg#.....#gggggg#',
        '...#o#g#....#go#g#gg#',
        '##########.##########',
        'WwwWWwwWWwwWWwwWWwwWW',
        '..WWwwWWwwWWwwWWww...',
        '....WWwwWWwwWWww.....',
    ]),
    # Memphis: a river steamer with two tall stacks and a paddle wheel, on river green and cotton white
    (('#2f6a4a', '#f0ede2', '#1c2f5c'), [
        '......#...#..........',
        '......#...#..........',
        '......#...#..........',
        '......#...#....###...',
        '...##########.#ggg#..',
        '...#o#o#o#o##.#g#g#..',
        '.##############ggg#..',
        '#cc#cc#cc#cc#cc####..',
        '.################....',
        'WwwWWwwWWwwWWwwWWwwWW',
        '..WWwwWWwwWWwwWWww...',
        '....WWwwWWwwWWww.....',
    ]),
    # The Crater: the mine going up out of the trench, on navy blue, black and gray
    (('#1c2f5c', '#2b2b30', '#7d8288'), [
        '....g...#..g...#.....',
        '..#...ggo#gg...g.....',
        '.....g#oocoog#...#...',
        '...g.#gocccog#.g.....',
        '.....ggocccogg.......',
        '......#gocog#........',
        '.......#ooo#.........',
        '.......#gog#.........',
        '#####...#o#...#######',
        'ggggg#.##o##.#ggggggg',
        '..ggg##.....##ggg....',
        '....ggg#####ggg......',
    ]),
    # New Orleans: a sloop of war going by a fort under the moon, on navy blue, black and crimson
    (('#1c2f5c', '#2b2b30', '#8c2348'), [
        '.................oo..',
        '....#....#......oo...',
        '....#....#......oo...',
        '...###..###......oo..',
        '....#.##.#...........',
        '..####g####..........',
        '....#.##.#...#.#.#.#.',
        '#...#.##.#...#######.',
        '.############ggggggg#',
        '..#o#o#o#o##.#g#g#g##',
        '...#########.#ggggg##',
        'WwwWWwwWWwwWWwwWWwwWW',
        '..WWwwWWwwWWwwWWww...',
    ]),
    # Port Hudson: three rifles stacked behind the breastworks over the river, on navy blue, black and green
    (('#1c2f5c', '#2b2b30', '#3f6b3a'), [
        '......#...o...#......',
        '.......#..#..#.......',
        '.......##.#.##.......',
        '........#.#.#........',
        '........#####........',
        '.........###.........',
        '........##.##........',
        '.......##.#.##.......',
        '..####.#..#..#.####..',
        '.#gggg#########gggg#.',
        '.#ggggggggggggggggg#.',
        '#####################',
        'WwwWWwwWWwwWWwwWWwwWW',
        '..WWwwWWwwWWwwWWww...',
    ]),
    # Island No. 10: an ironclad with her chimneys on fire, going by the island under a bolt of lightning, on navy blue, black and orange
    (('#1c2f5c', '#2b2b30', '#b4622a'), [
        '...oo..oo......oo....',
        '...o...o......oo.....',
        '..oo..oo.....oooo....',
        '...#...#.......oo....',
        '...#...#......oo.....',
        '...#...#......o......',
        '..#######.........#..',
        '.#ggggggg#.....#.###.',
        '#g#o#o#o#g#...####g##',
        '############..#gggggg',
        '.##########..#ggggggg',
        'WwwWWwwWWwwWWwwWWwwWW',
        '..WWwwWWwwWWwwWWww...',
    ]),
    # Corinth: Old Abe, the eagle of the 8th Wisconsin, on his perch, on railroad black, gold and Wisconsin red
    (('#2b2b30', '#d8b25a', '#8c2a26'), [
        '#........ccc........#',
        '##......cc#coo.....##',
        '####....cccco....####',
        '.######.cccc..######.',
        '..#######cc########..',
        '...###############...',
        '....#############....',
        '......#########......',
        '........#####........',
        '.........###.........',
        '........ccccc........',
        '..ooooooooooooooooo..',
        '..........o..........',
        '..........o..........',
    ]),
    # Seven Pines: Professor Lowe's balloon over a pine tree, on river blue, white and pine green
    (('#2f5f86', '#f0ede2', '#2f5a35'), [
        '.......#######.......',
        '.....##ccocc###......',
        '....#cccocccc###.....',
        '....#ccoccccco##.....',
        '....#cccccccccc#.....',
        '.....#cccccccc#......',
        '......#cccccc#.......',
        '.......#cccc#........',
        '........#..#.........',
        '........#..#....#....',
        '........####...###...',
        '........#oo#..#####..',
        '........####.#######.',
        '................#....',
    ]),
    # Pea Ridge: the elk's skull and antlers from the roof of Elkhorn Tavern, on tavern brown, bone and snow blue
    (('#5b3d26', '#e8dcc0', '#8fa9ba'), [
        '#.......#...#.......#',
        '#...#...#...#...#...#',
        '##..#..##...##..#..##',
        '.##.##.#.....#.##.##.',
        '..##.###.....###.##..',
        '#..####.......####..#',
        '##...##.......##...##',
        '.#######.....#######.',
        '....####ccccc####....',
        '......#ccccccc#......',
        '.......ccccccc.......',
        '.......ccococc.......',
        '........ccccc........',
        '........ccccc........',
    ]),
    # Iuka: the cheese that Price would not leave for General Grant, on cheese yellow, wind gray and wagon brown
    (('#d9a72e', '#c9d0d3', '#6b4a2b'), [
        '.....................',
        '.......####..........',
        '.....##cccc###.......',
        '....#cccccccccc##....',
        '...#cccccccccccccc#..',
        '..#################..',
        '..#cccoccccccccccc#..',
        '..#ccooocccccccccc#..',
        '..#cccoccccccccccc#..',
        '..#cccccccocccccco#..',
        '..#ccccccooocccccc#..',
        '..#cccccccoccccccc#..',
        '..#################..',
        '.....................',
    ]),
    # Olustee: the engine that broke down, and that the 54th Massachusetts pulled for miles, on pine green, orange and army blue
    (('#3f6b3a', '#e08a3c', '#35507f'), [
        '.....................',
        '..###................',
        '..#c#.......#######..',
        '..#c#..##...#ccccc#..',
        '..#c#..##...#c###c#..',
        '.############c#.#c#..',
        '.#cccccccccc#c###c#..',
        '.#cooooooooc#ccccc#..',
        '.#cccccccccc#ccccc#..',
        '.##################..',
        '#.##.##....##..##....',
        '.#cc#cc#..#cc##cc#...',
        '.#cc#cc#..#cc##cc#...',
        '..##.##....##..##....',
    ]),
    # Chantilly: the cloud that broke over Ox Hill, on storm gray, rain blue and corn green
    (('#4a5261', '#7fa3c4', '#6f8a3e'), [
        '......####...........',
        '....##cccc####.......',
        '...#cccccccccc##.....',
        '.##cccccccccccccc##..',
        '#cccccccccccccccccc#.',
        '.#cccccccccccccccc#..',
        '.##################..',
        '........#oo#.........',
        '.......#oo#..........',
        '......#ooo###........',
        '.......##ooo#........',
        '.......#oo#..........',
        '......#o#............',
        '......##.............',
    ]),
    # Malvern Hill: a signpost to the Quaker Road, and to the other Quaker Road, on wheat, gunsmoke and river blue
    (('#c9a24a', '#8d9096', '#3f6fa3'), [
        '.........###.........',
        '.........#c#.........',
        '..###############....',
        '.#cccccccccccccc#....',
        '#cooooooooooooooc#...',
        '.#cccccccccccccc#....',
        '..###############....',
        '.........#c#.........',
        '....###############..',
        '....#cccccccccccccc#.',
        '...#cooooooooooooooc#',
        '....#cccccccccccccc#.',
        '....###############..',
        '.........#c#.........',
    ]),
    # Sailor's Creek: an anchor, for the sailors who fought there on foot, on creek mud, April green and navy blue
    (('#7a5a3a', '#7f9a4c', '#2f4a78'), [
        '.........###.........',
        '........#ooo#........',
        '........#o#o#........',
        '........#ooo#........',
        '.....####cco####.....',
        '.....#ccccooooo#.....',
        '.....####cco####.....',
        '........#cco#........',
        '.##.....#cco#.....##.',
        '#cc#....#cco#....#oo#',
        '#ccc#...#cco#...#ooo#',
        '.#cccc##ccoo##oooo#..',
        '..##ccccccoooooo##...',
        '....###########......',
    ]),
    # Bentonville: a longleaf pine, for the woods that Johnston hid an army in, on pine green, peach blossom and tar
    (('#3f6b45', '#e0a3a8', '#4a3b32'), [
        '..........#..........',
        '.........#c#.........',
        '........#ccc#........',
        '.......#ccccc#.......',
        '......##ccccc##......',
        '.....#ccccccccc#.....',
        '......##ccccc##......',
        '....##ccccccccc##....',
        '...#ccccccccccccc#...',
        '....####ccccc####....',
        '..##ccccccccccccc##..',
        '..#######ooo#######..',
        '........#ooo#........',
        '........#####........',
    ]),
    # Fort Sumter: the fort with its flag still up, on harbor blue, sand and brick
    (('#2f5f8f', '#e6d3a3', '#a5533c'), [
        '..........####.......',
        '..........#coo#......',
        '..........#ccc#......',
        '..........#ooo#......',
        '..........####.......',
        '..........#..........',
        '.###.###.###.###.###.',
        '.#o###o###o###o###o#.',
        '.#ooooooooooooooooo#.',
        '.#oo#ooo#ooo#ooo#oo#.',
        '.#ooooooooooooooooo#.',
        '.###################.',
        '..#ccc##ccccc##ccc#..',
        '...####..###..####...',
    ]),
    # Fort Henry: an ironclad seen from ahead, on river brown, iron and foam
    (('#6f5a3c', '#8d97a3', '#dfe6ea'), [
        '..........#..........',
        '.........###.........',
        '.........#c#.........',
        '....###..#c#..###....',
        '....#o#..#c#..#o#....',
        '....#o#..###..#o#....',
        '..#################..',
        '.#ooooooooooooooooo#.',
        '.#o##oo##ooo##oo##o#.',
        '#oo##oo##ooo##oo##oo#',
        '#ooooooooooooooooooo#',
        '#####################',
        'cc#ccc##ccccc##ccc#cc',
        '.cccc.cccc.cccc.cccc.',
    ]),
    # Plum Point Bend: a steamer with a ram for a bow, on river blue, cotton and dark red
    (('#3f6f8c', '#f1ead6', '#7a2340'), [
        '.....................',
        '.....#...#...........',
        '.....#...#...........',
        '.....#...#...........',
        '.....#...#...........',
        '...#########.........',
        '...#o#o#o#o#....#....',
        '..##########....#....',
        '.#ooooooooooo########',
        '.#oooooooooooooooo##.',
        '..#oooooooooooo###...',
        '...############......',
        '.ccccccccccccccccccc.',
        '...cccc..ccccc..ccc..',
    ]),
    # Vicksburg: a redoubt with a flag, and a ladder that is too short, on river blue, cotton and gray
    (('#2f5577', '#f1ead6', '#5d646e'), [
        '.........##..........',
        '.........#oo.........',
        '.........#oooo.......',
        '.........#oo.........',
        '.........#...........',
        '......########.......',
        '.....#oooooooo#..#.#.',
        '.....#oooooooo#..###.',
        '....#oooooooooo#.#.#.',
        '....#oooooooooo#.###.',
        '...#oooooooooooo##.#.',
        '...#oooooooooooo####.',
        'ccccccccccccccccccccc',
        '.....................',
    ]),
    # Kennesaw Mountain: the mountain with its little brother, and sharpened stakes in front, on forest green, sky and red clay
    (('#3d5b3a', '#cfe0ea', '#a5502f'), [
        '.....................',
        '........##...........',
        '.......#oo#..........',
        '......#oooo#...##....',
        '.....#oooooo#.#oo#...',
        '....#oooooooo#oooo#..',
        '...#oooooooooo#oooo#.',
        '..#oooooooooooo#oooo#',
        '.....................',
        'ccc#ccc#ccc#ccc#ccc#c',
        'cc###c###c###c###c###',
        '.....................',
        'cccccccccccccccccccc.',
        '.....................',
    ]),
    # Glorieta Pass: a burning wagon, on mesa red, turquoise and sand
    (('#a5482f', '#3f9a94', '#e3c88f'), [
        '.....................',
        '....c...c......c.....',
        '...cc..ccc..c.cc.....',
        '...cccccccccccccc....',
        '....############.....',
        '...#oooooooooooo#....',
        '..#oooooooooooooo#...',
        '..#oooooooooooooo#...',
        '..################...',
        '..#cccccccccccccc####',
        '..################...',
        '....#o#......#o#.....',
        '.....#........#......',
        '.....................',
    ]),
    # Fort Wagner: the flag on the wall of sand, and the sea, on dusk blue, sea foam and sand
    (('#2f4468', '#a9cfd6', '#e6cf96'), [
        '..........#..........',
        '..........#ccccccc...',
        '..........#ooooooo...',
        '..........#ccccccc...',
        '..........#ooooooo...',
        '..........#..........',
        '.....#############...',
        '....#ccccccccccccc#..',
        '...#ccccccccccccccc#.',
        '..#ccccccccccccccccc#',
        '.....................',
        'ooo..ooo..ooo..ooo..o',
        '..ooo..ooo..ooo..ooo.',
        '.....................',
    ]),
    # Fort Sanders: the flag on the wall, and telegraph wire from stump to stump, on frosty blue, ice and clay
    (('#3a4a63', '#dceaf2', '#a9764a'), [
        '..........#..........',
        '..........#ccccccc...',
        '..........#ooooooo...',
        '..........#ccccccc...',
        '..........#..........',
        '....#############....',
        '....#ooooooooooo#....',
        '....#ooooooooooo#....',
        '....#############....',
        '.....................',
        '.#.....#.....#.....#.',
        '.#..c..#..c..#..c..#.',
        '.#cc.cc#cc.cc#cc.cc#.',
        '.#.....#.....#.....#.',
    ]),
    # New Market: a cadet's shoe, left standing in the plowed field, on wheat green
    (('#4c5f35', '#c98f4e', '#6d4a2c'), [
        '.....................',
        '.........####........',
        '.........#oo#........',
        '.........#ooo#.......',
        '.........#oooo###....',
        '.........#ooooooo##..',
        '.........#oooooooo#..',
        '.........##########..',
        '.........##..........',
        '.....................',
        'cc.ccc.cccc.ccc.ccccc',
        'ccccccccccccccccccccc',
        '..cc.cccc.ccc.cccc.cc',
        'ccccccccccccccccccccc',
    ]),
    # Monocacy: the covered bridge, not burned yet, on evening red
    (('#8c4a3a', '#c9a06a', '#3f6f8c'), [
        '.....................',
        '...###############...',
        '..#################..',
        '..#ooooooooooooooo#..',
        '..#oo###ooooo###oo#..',
        '..#o#...#ooo#...#o#..',
        '..#o#...#ooo#...#o#..',
        '..#o#...#ooo#...#o#..',
        '.####...#####...####.',
        '.####...........####.',
        'c####c.cc.ccc.c.####c',
        'ccc.ccccc.cccc.cccccc',
        'cc.cccc.ccccc.ccc.ccc',
        'ccccccccccccccccccccc',
    ]),
    # First Winchester: a wagon of Banks's, on its way north, on the green of May
    (('#4a7a3a', '#e0d2a0', '#8c3a3a'), [
        '.....................',
        '....#########........',
        '..##ooooooooo##......',
        '.#ooooooooooooo#.....',
        '.#oo#ooo#ooo#oo#.....',
        '.#oo#ooo#ooo#oo#.....',
        '.#oo#ooo#ooo#oo#.....',
        '.################....',
        '.#################.#.',
        '..###.........###.##.',
        '.#...#.......#...#...',
        '.#.#.#.......#.#.#...',
        '.#...#.......#...#...',
        'cc###ccccccccc###cccc',
    ]),
    # Appomattox Court House: the white flag, on the blue and gray of two armies going home
    (('#3a5a9a', '#f0ead8', '#7a7f86'), [
        '.....................',
        '......##.............',
        '......##.............',
        '......##########.....',
        '......##oooooooo###..',
        '......##ooooooooooo#.',
        '......##ooooooooooo#.',
        '......##oooooooooo#..',
        '......##ooooooooo#...',
        '......############...',
        '......##.............',
        '......##.............',
        '......##.............',
        'ccccc####ccccccccccc.',
    ]),
    # Jonesborough: a rail heated and tied around a tree, on the acorn red of the Fourteenth Corps
    (('#8a2a22', '#d8b48a', '#8a2a22'), [
        '........###........',
        '........###........',
        '.##.....###.....##.',
        '.#o##...###...##o#.',
        '..##o##.###.##o##..',
        '....##o#####o##....',
        '......##ooo##......',
        '....##o#####o##....',
        '..##o##.###.##o##..',
        '.#o##...###...##o#.',
        '.##.....###.....##.',
        '........###........',
        '........###........',
        'ccccccc#####ccccccc',
    ]),
    # Resaca: a field gun with a rope to it, on the blue-green of the river
    (('#1f5a5c', '#d8c9a0', '#1f5a5c'), [
        '....................',
        '.........##.........',
        '#######.#oo#........',
        'ooooooo#oooo##......',
        '#######oo####oo##...',
        '......#o#cc#c#oo#...',
        '......#c##c##c#oo#..',
        '......#cccoccc##o#..',
        '......#c##c##c#.#o#.',
        '.......#cc#cc#...##.',
        '........#####......#',
        '...................#',
        '..............#####.',
        '............##......',
    ]),
    # Petersburg: the courthouse tower, with its clock, on dark blue and dawn
    (('#27324f', '#e0a45c', '#27324f'), [
        '.........#..........',
        '.........#..........',
        '........###.........',
        '.......#####........',
        '.......#ooo#........',
        '.......#o#o#........',
        '.......#ooo#........',
        '.......#####........',
        '......#######.......',
        '....###########.....',
        '....#.#.#.#.#.#.....',
        '....#.#.#.#.#.#.....',
        '...#############....',
        '....................',
    ]),
    # Third Winchester: a cavalry trumpet and its banner, on yellow for the cavalry
    (('#c79a2e', '#f0e6c8', '#24406e'), [
        '....................',
        '..............##....',
        '............####....',
        '..###########.##....',
        '..#.........##......',
        '..###########.#.....',
        '....#ooooooo#.##....',
        '....#ooooooo#..##...',
        '....#oo###oo#.......',
        '....#ooooooo#.......',
        '....#oo#.#oo#.......',
        '....###...###.......',
        '....................',
        '....................',
    ]),
    # Westport: a cow's head, for the five thousand of them, on prairie gold
    (('#8a5a2c', '#e8c870', '#2f5d8a'), [
        '....................',
        '...#............#...',
        '..#o#..........#o#..',
        '..#oo##########oo#..',
        '...##oooooooooo##...',
        '..##oooooooooooo##..',
        '.#oo#oo#oooo#oo#oo#.',
        '..##oooooooooooo##..',
        '....#oooooooooo#....',
        '....#oo######oo#....',
        '.....##o#oo#o##.....',
        '......#oooooo#......',
        '.......######.......',
        '....................',
    ]),
    # Prairie Grove: a worn-out marching shoe, on the brown of the winter prairie
    (('#6e4a2a', '#d8c08a', '#3f5d3a'), [
        '....................',
        '.....#####..........',
        '.....#ooo#..........',
        '.....#o#o#..........',
        '.....#ooo#..........',
        '.....#o#o#..........',
        '.....#oooo#.........',
        '.....#ooooo###......',
        '.....#oooooooo##....',
        '.....#ooooo#oooo#...',
        '.....############...',
        '.....##..#####.##...',
        '....................',
        '....................',
    ]),
    # Second Fort Fisher: a crossed spade and cutlass, on the sand and blue of the coast
    (('#d8b878', '#24507a', '#f0e6c8'), [
        '....................',
        '..###..........##...',
        '.#ooo#........#o#...',
        '.#ooo#.......#o#....',
        '.#ooo#......#o#.....',
        '..###o#....#o#......',
        '.....#o#..#o#.......',
        '......#o##o#........',
        '.......#oo#.........',
        '......#o##o#........',
        '...###o#..#o#.......',
        '..#ooo#....#o##.....',
        '...#o#......###.....',
        '....................',
    ]),
    # Williamsport: a pontoon bridge on its boats, on river blue and butternut
    (('#2f5f86', '#f0ede2', '#8a6a3c'), [
        '....................',
        '.....#........#.....',
        '....#o#......#o#....',
        '....#o#......#o#....',
        '####################',
        '#oooooooooooooooooo#',
        '####################',
        '.#cccc#.#cccc#.#ccc#',
        '.#gccg#.#gccg#.#gcc#',
        '..####...####...###.',
        'WwwWWwwWWwwWWwwWWwwW',
        '..WWwwWWwwWWwwWWww..',
        '....WWwwWWwwWWww....',
    ]),
]


def cut(path):
    """Every separate picture in a sheet, in reading order."""
    a = np.array(Image.open(path).convert('RGBA'))
    free = a[..., 3] > 0
    found = []
    for y, x in zip(*np.where(free)):
        if not free[y, x]:
            continue
        free[y, x] = False
        todo, spots = [(y, x)], []
        while todo:
            p = todo.pop()
            spots.append(p)
            for q in ((p[0] + i, p[1] + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                if 0 <= q[0] < a.shape[0] and 0 <= q[1] < a.shape[1] and free[q]:
                    free[q] = False
                    todo.append(q)
        if len(spots) < 60:
            continue
        ys, xs = np.array(spots).T
        piece = np.zeros((ys.max() - ys.min() + 1, xs.max() - xs.min() + 1, 4), np.uint8)
        piece[ys - ys.min(), xs - xs.min()] = a[ys, xs]
        found.append((int((ys.min() + ys.max()) / 2) // 64, int(xs.min()), piece))
    return [p for _, _, p in sorted(found, key=lambda f: f[:2])]


# The campaigns' medals: the ribbon, blue for the Union's and gray for the Confederacy's with a stripe of the army's own,
# a picture for the army, and the campaign's number. src/ui/medal.ts has the same order.
EMBLEM.update({'r': '#a8242c', 'b': '#24407c', 'n': '#3f6b35', 'N': '#79a653', 'y': '#f4cc62'})
DOME = ['......#......', '.....#c#.....', '....#ccc#....', '...#ccccc#...', '...#g#g#g#...', '.###########.', '.#c#c#c#c#c#.', '#############']
BOAT = ['...##..##....', '...##..##....', '..#########..', '..#c#c#c#c#..', '.###########.', '#############', 'WwwWWwwWWwwWW']
ACORN = ['......#......', '...#######...', '..#########..', '..#ooooooo#..', '...#ooooo#...', '...#ooooo#...', '....#ooo#....', '.....#o#.....', '......#......']
RAIL = ['..##.....##..', '#############', '..##.....##..', '..##.....##..', '#############', '..##.....##..']
HILLS = ['....n........', '...nnn...n...', '..nnNnn.nnn..', '.nnNNNnnnNnn.', 'nnNNNNNnNNNnn', 'yyyyyyyyyyyyy', '.y.y.y.y.y.y.']
ANCHOR = ['.....###.....', '.....#.#.....', '...#######...', '......#......', '......#......', '#.....#.....#', '##....#....##', '.###..#..###.', '...#######...']
WHEEL = ['....#####....', '..##..#..##..', '.#..#.#.#..#.', '.#...###...#.', '.#####o#####.', '.#...###...#.', '.#..#.#.#..#.', '..##..#..##..', '....#####....']
SABERS = ['#...........#', '##.........##', '.##.......##.', '..###...###..', '....#####....', '...###.###...', '.o##.....##o.', '..##.....##..', '.#.#.....#.#.']
MOON = ['....####.....', '..#cccc#.....', '.#ccc##......', '.#cc#........', '.#cc#........', '.#ccc##...#..', '..#ccccc##...', '....####.....']
GUN = ['........###..', '..########o..', '.########....', '....#####....', '...#..#..#...', '...#.###.#...', '...#..#..#...', '....#####....']
LIGHT = ['..y...#...y..', '...y.###.y...', 'yyyy.#y#.yyyy', '.....###.....', '.....#c#.....', '.....#r#.....', '....#ccc#....', '....#rrr#....', 'WwwWWwwWWwwWW']
STAR = ['......#......', '.....#o#.....', '.....#o#.....', '#####ooo#####', '.##ooooooo##.', '...#ooooo#...', '..#ooo#ooo#..', '..#o##.##o#..', '.##.......##.']
UNION, REBEL = '#24407c', '#8a9096'
CAMPAIGNS = [
    ('potomac-1', UNION, '#f0ede2', DOME, 1), ('tennessee-1', UNION, '#7fb0d0', BOAT, 1), ('potomac-2', UNION, '#f0ede2', DOME, 2),
    ('tennessee-2', UNION, '#7fb0d0', BOAT, 2), ('cumberland', UNION, '#a8242c', ACORN, 0), ('sherman', UNION, '#d69a34', RAIL, 0),
    ('potomac-3', UNION, '#f0ede2', DOME, 3), ('valley', UNION, '#3f6b35', HILLS, 0), ('navy', UNION, '#1c2430', ANCHOR, 0), ('far-west', UNION, '#b5714a', WHEEL, 0),
    ('virginia-1', REBEL, '#a8242c', SABERS, 1), ('confederate-tennessee-1', REBEL, '#24407c', MOON, 1), ('mississippi-1', REBEL, '#2c7a6a', GUN, 1),
    ('virginia-2', REBEL, '#a8242c', SABERS, 2), ('mississippi-2', REBEL, '#2c7a6a', GUN, 2), ('confederate-tennessee-2', REBEL, '#24407c', MOON, 2),
    ('confederate-tennessee-3', REBEL, '#24407c', MOON, 3), ('virginia-3', REBEL, '#a8242c', SABERS, 3), ('confederate-valley', REBEL, '#3f6b35', HILLS, 0),
    ('confederate-coast', REBEL, '#1c2430', LIGHT, 0), ('confederate-far-west', REBEL, '#b5714a', WHEEL, 0),
    ('war:union', UNION, '#d69a34', STAR, 0), ('war:confederate', REBEL, '#d69a34', STAR, 0),
]


def numbered(picture, n):
    """The picture with a Roman numeral, one to three, under it."""
    if not n:
        return picture
    row = '.'.join('#' * 2 for _ in range(n)).center(13, '.')
    return picture + ['.' * 13] + [row] * 4


def recolor(piece, ramp):
    """Give the gold parts another metal and leave the ribbon and the picture alone."""
    stops = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ramp], float)
    at = np.linspace(0, 1, len(stops))
    out = piece.copy()
    for y, x in zip(*np.where(piece[..., 3] > 0)):
        r, g, b = piece[y, x, :3] / 255
        h, s, _ = colorsys.rgb_to_hsv(r, g, b)
        if 15 <= h * 360 <= 62 and s > .28:
            light = min(1, (.3 * r + .59 * g + .11 * b) * 1.15)
            out[y, x, :3] = [np.interp(light, at, stops[:, k]) for k in range(3)]
    return out


def cavalry_ribbon(piece):
    """The same medal with the red of its ribbon turned cavalry yellow. Returns it and the pixels changed."""
    out, changed = piece.copy(), np.zeros(piece.shape[:2], bool)
    for y in range(int(piece.shape[0] * .4)):
        for x in range(piece.shape[1]):
            r, g, b, a = piece[y, x] / 255
            if not a:
                continue
            h, s, v = colorsys.rgb_to_hsv(r, g, b)
            if (h * 360 < 14 or h * 360 > 330) and s > .35:
                out[y, x, :3] = [int(c * 255) for c in colorsys.hsv_to_rgb(46 / 360, .78, min(1, v * 1.15))]
                changed[y, x] = True
    return out, changed


def keep_ribbon(medal, gold, ribbon):
    """Recolored metal, but the yellow ribbon left as it is."""
    medal = medal.copy()
    medal[ribbon] = gold[ribbon]
    return medal


def blank_medal(empty, stripes, picture):
    """The gray medal gilded, with a ribbon in three stripes and a picture on it."""
    stops = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in GOLD], float)
    at = np.linspace(0, 1, len(stops))
    out = empty.copy()
    for y, x in zip(*np.where(empty[..., 3] > 0)):
        light = empty[y, x, :3].mean() / 255
        if light < .22:
            continue  # outlines
        if 5 < y < 20:
            c = stripes[0 if x < 12 else 1 if x < 25 else 2]
            out[y, x, :3] = [min(255, int(int(c[i:i + 2], 16) * (.45 + light))) for i in (1, 3, 5)]
        else:
            out[y, x, :3] = [np.interp((light - .22) / .5, at, stops[:, k]) for k in range(3)]
    top, start = 40 - len(picture) // 2, 19 - len(picture[0]) // 2
    for j, row in enumerate(picture):
        for i, ch in enumerate(row):
            if ch != '.':
                c = EMBLEM[ch]
                out[top + j, start + i, :3] = [int(c[k:k + 2], 16) for k in (1, 3, 5)]
    return out


if __name__ == '__main__':
    first, second = cut('art/pixellab/medals-sheet-1.png'), cut('art/pixellab/medals-sheet-2.png')
    assert (len(first), len(second)) == (16, 16), (len(first), len(second))
    medals, empty = first + second[:8], second[10]
    # Brandy Station, added later: the crossed sabers of Stones River on a cavalry-yellow ribbon, after Champion Hill
    brandy, ribbon = cavalry_ribbon(first[10])
    medals.insert(13, brandy)
    medals += [blank_medal(empty, *extra) for extra in EXTRA]
    last = len(medals)
    sheet = Image.new('RGBA', (CELL_W * (last + 1), CELL_H * 3))
    for i, gold in enumerate(medals + [empty]):
        looks = [gold] if i == last else [recolor(gold, BRONZE), recolor(gold, SILVER), gold]
        if i == 13:
            looks = [keep_ribbon(look, gold, ribbon) for look in looks]
        for j, look in enumerate(looks):
            h, w = look.shape[:2]
            assert w <= CELL_W and h <= CELL_H, (i, w, h)
            sheet.paste(Image.fromarray(look), (i * CELL_W + (CELL_W - w) // 2, j * CELL_H + (CELL_H - h) // 2))
    sheet.save('src/assets/medals/medals.png', optimize=True)
    sheet = Image.new('RGBA', (CELL_W * len(CAMPAIGNS), CELL_H * 3))
    for i, (_, side, own, picture, n) in enumerate(CAMPAIGNS):
        gold = blank_medal(empty, (side, own, side), numbered(picture, n))
        h, w = gold.shape[:2]
        for j, look in enumerate((recolor(gold, BRONZE), recolor(gold, SILVER), gold)):
            look[6:20] = gold[6:20]  # the ribbon keeps its colors
            sheet.paste(Image.fromarray(look), (i * CELL_W + (CELL_W - w) // 2, j * CELL_H + (CELL_H - h) // 2))
    sheet.save('src/assets/medals/campaigns.png', optimize=True)
    honors = Image.new('RGBA', (64 * 4, 64))
    for i, piece in enumerate(second[k] for k in (8, 9, 13, 14)):
        h, w = piece.shape[:2]
        honors.paste(Image.fromarray(piece), (i * 64 + (64 - w) // 2, (64 - h) // 2))
    honors.save('src/assets/medals/honors.png', optimize=True)
    # stars: gold on the top row, gray below, in three sizes side by side
    stars = Image.new('RGBA', (46 + 26 + 20, 46 * 2))
    for row, k in enumerate((11, 12)):
        star, x = Image.fromarray(second[k]), 0
        for size in STAR_SIZES:
            small = star if size == star.width else star.resize((size, size), Image.LANCZOS)
            a = np.array(small)
            a[..., 3] = np.where(a[..., 3] > 110, 255, 0)
            stars.paste(Image.fromarray(a), (x, row * 46))
            x += size
    stars.save('src/assets/medals/stars.png', optimize=True)
