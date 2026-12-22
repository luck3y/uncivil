"""Make src/assets/portraits/*.png from the PixelLab portrait sheets, with small mends."""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'portraits'
CELL = 64


def load(n):
    return Image.open(HERE / f'portraits-{n}-sheet.png').convert('RGBA')


def save(sheet, n):
    sheet.save(OUT / f'portraits-{n}.png', optimize=True)


def warm(sheet, col, row):
    """Give an ashen face (counted from 0) some color. Hair, coat and gold are left alone."""
    for y in range(row * CELL, row * CELL + CELL):
        for x in range(col * CELL, col * CELL + CELL):
            r, g, b, a = sheet.getpixel((x, y))
            if r > 110 and r > g >= b and 14 <= r - b <= 75:
                sheet.putpixel((x, y), (min(255, r + 20), min(255, g + 2), max(0, b - 16), a))


OUT.mkdir(parents=True, exist_ok=True)

first = load(1)
# Jackson's eyes came without pupils
for x in (163, 173):
    for y in (217, 218):
        first.putpixel((x, y), (47, 88, 120, 255))
# a white fleck on Cheatham's forehead
for y in range(203, 207):
    for x in range(31, 34):
        if first.getpixel((x, y))[2] > 200:
            first.putpixel((x, y), (247, 210, 177, 255))
save(first, 1)

second = load(2)
warm(second, 3, 1)  # Buell
warm(second, 3, 3)  # Forrest
save(second, 2)

third = load(3)
# Logan came out orange: take his face halfway to the skin of the others
for y in range(CELL, CELL + 50):
    for x in range(20, 52):
        r, g, b, a = third.getpixel((x, y))
        if r > 120 and r - b > 70:
            third.putpixel((x, y), (round(r * 0.94), min(255, round(g * 0.94 + 24)), min(255, round(b * 0.8 + 62 * r / 255)), a))
save(third, 3)

fourth = load(4)
# Stephen D. Lee's skin is nothing like the real man's: give him the skin colors of the other portraits
SKIN = {
    0xa46d58: 0xf8d0ae, 0x8e5d47: 0xf6c49c, 0x865140: 0xe6ad8c, 0x664836: 0xe0a381, 0x79422a: 0xd09679,
    0x633525: 0xd09679, 0x563c2d: 0xb77d65, 0x4a2d1f: 0xa46d58, 0x3e2218: 0x8e5d47, 0x311005: 0x633525,
}
for y in range(3 * CELL, 3 * CELL + 50):
    for x in range(CELL, 2 * CELL):
        r, g, b, a = fourth.getpixel((x, y))
        new = SKIN.get(r << 16 | g << 8 | b)
        if new:
            fourth.putpixel((x, y), (new >> 16, new >> 8 & 255, new & 255, a))
save(fourth, 4)

save(load(5), 5)
sixth = load(6)
# Birney came out in black and white, like a photograph: give him the skin of the others, and dark brown hair
LIVING = {
    0xE4E2E1: 0xF8C69C, 0xC3C1C1: 0xE0A07C, 0xA9A5A4: 0xC98A68, 0x7C7C80: 0x8E5D47,
    0x53555F: 0x5A4638, 0x343A47: 0x40302A, 0x22242F: 0x2A1E1A, 0x474A45: 0x4A382E, 0x383934: 0x3A2B24,
    0x1D3253: 0x40302A, 0x21324C: 0x40302A, 0x253D62: 0x5A4638, 0x1E2A42: 0x2A1E1A, 0x152441: 0x2A1E1A, 0x111934: 0x2A1E1A, 0x0D1428: 0x1C1412, 0x01020C: 0x0B0201,
}
BEARD = {0x7C7C80, 0x53555F, 0x343A47, 0x22242F, 0x474A45, 0x383934}  # below the mouth only this: the white collar and navy coat stay
for y in range(50):
    for x in range(2 * CELL, 3 * CELL):
        r, g, b, a = sixth.getpixel((x, y))
        new = LIVING.get(r << 16 | g << 8 | b)
        if new and a and (y < 43 or (y < 49 and (r << 16 | g << 8 | b) in BEARD)):
            sixth.putpixel((x, y), (new >> 16, new >> 8 & 255, new & 255, a))
for x, y in ((2 * CELL + 32, 36), (2 * CELL + 35, 40)):  # white flecks by the nose and on the lip
    sixth.putpixel((x, y), (0xF8, 0xC6, 0x9C, 255))
save(sixth, 6)
save(load(7), 7)
save(load(8), 8)

ninth = load(9)
# Collins, the Tecumseh's pilot, came out lobster red: take him halfway to the skin of the others
RED = {0xe3795a: 0xec9a75, 0xc25c45: 0xcf7858, 0x964336: 0xa85f48, 0x6c2e26: 0x78402f}
for y in range(2 * CELL, 3 * CELL):
    for x in range(2 * CELL, 3 * CELL):
        r, g, b, a = ninth.getpixel((x, y))
        new = RED.get(r << 16 | g << 8 | b)
        if new and a:
            ninth.putpixel((x, y), (new >> 16, new >> 8 & 255, new & 255, a))
# a green fleck on Buchanan's forehead
for y in range(204, 210):
    for x in range(156, 164):
        if ninth.getpixel((x, y))[:3] == (0xdb, 0xcc, 0xa4):
            ninth.putpixel((x, y), (0xf5, 0xba, 0x8f, 255))
save(ninth, 9)

tenth = load(10)
# the riverboat captain came out lobster red too
RED = {0xd87150: 0xe69668, 0xb34f3e: 0xc67452, 0x8f3832: 0x9e5541, 0x712b2c: 0x7c3f35}
for y in range(3 * CELL, 4 * CELL):
    for x in range(CELL, 2 * CELL):
        r, g, b, a = tenth.getpixel((x, y))
        new = RED.get(r << 16 | g << 8 | b)
        if new and a:
            tenth.putpixel((x, y), (new >> 16, new >> 8 & 255, new & 255, a))
tenth.putpixel((59, 2 * CELL), (0, 0, 0, 0))  # a speck of Greene's coat in Porter's cell
save(tenth, 10)

eleventh = load(11)
# Hovey came in a brown coat, like a farmer: dye it Union navy
NAVY = (0x080A16, 0x11172D, 0x1B2239, 0x273148, 0x36425C)
for y in range(3 * CELL - 18, 3 * CELL):
    for x in range(3 * CELL, 4 * CELL):
        r, g, b, a = eleventh.getpixel((x, y))
        if a and 24 < r < 90 and r - b < 26:
            new = NAVY[min(4, (r + g + b) // 48)]
            eleventh.putpixel((x, y), (new >> 16, new >> 8 & 255, new & 255, a))
save(eleventh, 11)

twelfth = load(12)
# Dodge was asked for sunburned, and came out red: take him halfway to the skin of the others
RED = {0xE5875D: 0xEB9F72, 0xCB6D4A: 0xD98A64}
for y in range(CELL, 2 * CELL):
    for x in range(CELL, 2 * CELL):
        r, g, b, a = twelfth.getpixel((x, y))
        new = RED.get(r << 16 | g << 8 | b)
        if new and a:
            twelfth.putpixel((x, y), (new >> 16, new >> 8 & 255, new & 255, a))
save(twelfth, 12)

thirteenth = load(13)
# Pegram's hair and brows came out navy blue: make them dark brown
for y in range(3 * CELL, 3 * CELL + 34):
    for x in range(3 * CELL, 4 * CELL):
        r, g, b, a = thirteenth.getpixel((x, y))
        if a and r < 60 and b > r + 8:
            light = (r + g + b) // 3
            thirteenth.putpixel((x, y), (min(255, light + 22), light + 6, max(0, light - 2), a))
save(thirteenth, 13)

# The politicians' rows are off the grid: stand each one on the bottom of its cell
politicians = load('politicians')
even = Image.new('RGBA', politicians.size)
for row, (top, bottom) in enumerate(((6, 69), (72, 131), (133, 194), (196, 255))):
    strip = politicians.crop((0, top, politicians.width, bottom + 1))
    even.paste(strip, (0, (row + 1) * CELL - strip.height))
save(even, 'politicians')

save(load('people'), 'people')
save(load('random'), 'random')

# The officers without a portrait of their own share 16 faces (counted from 1, row by row), with hair and
# coat in other colors. No face is used twice on one side of a battle.
OFFICERS = {
    'ajsmith': (5, ''), 'barry': (9, 'gray'), 'butterfield': (10, ''), 'cfsmith': (6, ''),
    'cox': (1, 'brown'), 'dodge': (9, 'brown'), 'emory': (8, ''), 'franklin': (9, 'dark'),
    'getty': (6, 'gray'), 'gibbon': (14, ''), 'granger': (2, ''), 'griffin': (10, 'brown'),
    'hayes': (9, 'auburn'), 'hazen': (11, ''), 'hovey': (13, ''), 'hunter': (3, 'dark'),
    'hurlbut': (3, ''), 'jcdavis': (9, 'dark'), 'leggett': (1, ''), 'mansfield': (7, ''),
    'mcarthur': (13, 'auburn'), 'opdycke': (11, 'dark'), 'peabody': (9, ''), 'prentiss': (16, ''),
    'schurz': (4, ''), 'seymour': (2, 'brown'), 'stanley': (13, 'dark'), 'starkweather': (1, 'auburn'),
    'steedman': (14, 'dark'), 'sturgis': (3, 'brown'), 'totten': (9, 'dark'), 'tyler': (8, 'white'),
    'wadsworth': (8, 'white'), 'webster': (5, 'white'), 'wfsmith': (11, 'brown'), 'whlwallace': (1, 'brown'),
    'wilder': (15, ''), 'wilson': (15, 'brown'), 'woodt': (9, 'brown'),
    'bee': (2, 'dark'), 'gregg': (5, ''), 'hoke': (1, ''), 'kirbysmith': (4, 'dark'),
    'mclaws': (1, 'black'), 'pearce': (1, 'brown'), 'pegram': (12, ''), 'ruggles': (7, ''),
    'stevenson': (5, 'white'), 'tilghman': (11, 'dark'), 'toombs': (16, ''), 'weightman': (2, ''),
}
CONFEDERATES = list(OFFICERS)[list(OFFICERS).index('bee'):]
HAIR = {  # from dark to light
    'brown': (0x1C0C04, 0x26140D, 0x321D13, 0x40281C, 0x523425, 0x684A33, 0x82623F),
    'dark': (0x1C1513, 0x261C1A, 0x2E2726, 0x3E3432, 0x463E3C, 0x5A4C46),
    'black': (0x0D0D12, 0x141417, 0x1D1C21, 0x232327, 0x2D2D32, 0x35353A, 0x4A4B50),
    'gray': (0x463E3C, 0x5A4C46, 0x69635D, 0x7B7772, 0x8D8780, 0x9C968F, 0xB1ACA5, 0xC3BFB7),
    'white': (0x69635D, 0x8D8780, 0x9C968F, 0xB1ACA5, 0xC3BFB7, 0xDBD6CF, 0xEEEBE5),
    'auburn': (0x24100A, 0x371B10, 0x4B2817, 0x62361F, 0x7A4629, 0x915735, 0xA76A43),
}
BLUE = {  # navy and the gray that takes its place
    0x0E1222: 0x47484C, 0x10162B: 0x606367, 0x1C2439: 0x706B68, 0x242B3A: 0x7A7978, 0x25314A: 0x959996,
    0x2D3A53: 0xA2A5A2, 0x384458: 0xB2B4B1, 0x404F68: 0xB2B4B1,
}
GOLD = (0xD2AC69, 0xBF995B, 0xA17F4C, 0x9B7160)


def officer(sheet, face, hair, gray):
    col, row = (face - 1) % 4, (face - 1) // 4
    left, bottom = (3, 64, 124, 185)[col], (63, 126, 190, 253)[row]
    cell = Image.new('RGBA', (CELL, CELL))
    cell.paste(sheet.crop((left, max(0, bottom - 63), left + CELL, bottom + 1)), (0, max(0, 63 - bottom)))
    # the sheet's rows are close together: drop the feet of the row above
    height = (57, 57, 60, 61)[row]
    cell.paste((0, 0, 0, 0), (0, 0, CELL, CELL - height))
    old = cell.copy().load()
    p = cell.load()

    def color(x, y):
        r, g, b, a = old[x, y] if 0 <= x < CELL and 0 <= y < CELL else (0, 0, 0, 0)
        return r << 16 | g << 8 | b if a else -1

    def put(x, y, c):
        p[x, y] = (c >> 16, c >> 8 & 255, c & 255, 255)

    capped, hatted = face in (9, 10, 11, 12), face in (13, 14, 15)
    brow = 22 if capped else 21 if hatted else 0  # above this it is all hat
    collar = {3: 44}.get(face, 41)  # the third man's black hair has the colors of the coat
    dark, light = (HAIR[k] for k in {
        1: ('dark', 'dark'), 16: ('dark', 'dark'), 2: ('black', 'black'), 10: ('dark', 'dark'), 15: ('dark', 'black'),
        5: ('gray', 'gray'), 8: ('gray', 'gray'), 6: ('white', 'white'), 7: ('white', 'white')}.get(face, ('brown', 'brown')))
    ramp = sorted(set(dark + light), key=lambda c: (c >> 16) + (c >> 8 & 255) + (c & 255))
    if face == 3:
        ramp = [0x0D0D12, 0x0E1222, 0x141417, 0x1C2439, 0x232327, 0x242B3A, 0x25314A, 0x35353A, 0x2D3A53, 0x4A4B50]
    for y in range(CELL):
        for x in range(CELL):
            c = color(x, y)
            brim = hatted and y < 29 and c in HAIR['black']
            if hair and c in ramp and y >= brow and not brim and not (c in BLUE and y >= collar):
                near = sum(color(x + i, y + k) in ramp for i in (-1, 0, 1) for k in (-1, 0, 1)) - 1
                if near >= 3:  # not a shadow on the skin
                    new = HAIR[hair]
                    put(x, y, new[round(ramp.index(c) * (len(new) - 1) / (len(ramp) - 1))])
            if gray and (y >= collar or (capped and y < brow)):
                if c in BLUE:
                    put(x, y, BLUE[c])
                elif c in GOLD and y >= 52 and (x < 21 or x > 48):
                    put(x, y, 0x7A7978)  # no shoulder straps on a Confederate coat
    if gray:
        for x, y in ((24, 49), (27, 51), (30, 53)):  # stars on the collar
            put(x, y, 0xE2BC70)
            put(x + 1, y, 0xC19C5C)
    return cell


faces = load('officers')
shared = Image.new('RGBA', (4 * CELL, -(-len(OFFICERS) // 4) * CELL))
for i, (who, (face, hair)) in enumerate(OFFICERS.items()):
    shared.paste(officer(faces, face, hair, who in CONFEDERATES), (i % 4 * CELL, i // 4 * CELL))
save(shared, 'officers')

# The small newspapers, each centered in a cell of its own
papers = Image.open(HERE / 'newspapers-small-sheet.png').convert('RGBA')
W, H = 66, 48
COLUMNS, ROWS = (0, 86, 172, 258), (0, 49, 97, 145)
out = Image.new('RGBA', (W * 4, H * 4))
for r, top in enumerate(ROWS):
    for c, left in enumerate(COLUMNS):
        cell = papers.crop((left, top, left + 86, (ROWS + (192,))[r + 1]))
        cell = cell.crop(cell.getchannel('A').getbbox())
        out.paste(cell, (c * W + (W - cell.width) // 2, r * H + (H - cell.height) // 2))
out.save(OUT / 'newspapers.png', optimize=True)
