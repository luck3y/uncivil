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


def lift(n, rows, lefts, right=255):
    """A sheet that came on white, with its cells a little off the grid: cut the men out, and stand each at the bottom of his cell, four to a row."""
    sheet, out = load(n), Image.new('RGBA', (4 * CELL, (len(rows) * len(lefts) + 3) // 4 * CELL))
    for r, (top, bottom) in enumerate(rows):
        for c, left in enumerate(lefts):
            man = sheet.crop((left, top, min(left + CELL, (lefts + (right,))[c + 1]), bottom))
            w, h = man.size
            px = man.load()

            def white(x, y, least=140):
                low, high = min(px[x, y][:3]), max(px[x, y][:3])
                return low >= least and high - low < 30

            edge = [(x, y) for x in range(w) for y in range(h) if (y == 0 or x in (0, w - 1)) and white(x, y)]
            seen = set(edge)
            while edge:
                x, y = edge.pop()
                for i in (-1, 0, 1):
                    for k in (-1, 0, 1):
                        at = (x + i, y + k)
                        # across a corner only through pure white, or the way leads through the outline
                        if 0 <= at[0] < w and 0 <= at[1] < h and at not in seen and white(*at, 225 if i and k else 140):
                            seen.add(at)
                            edge.append(at)
            for at in seen:
                px[at] = (0, 0, 0, 0)
            # specks that touch no other pixel
            for x in range(w):
                for y in range(h):
                    near = [px[a, b][3] for a in range(max(0, x - 1), min(w, x + 2)) for b in range(max(0, y - 1), min(h, y + 2))]
                    if px[x, y][3] and sum(near) <= 2 * 255 and y < h - 2:
                        px[x, y] = (0, 0, 0, 0)
            i = r * len(lefts) + c
            out.paste(man, (i % 4 * CELL, (i // 4 + 1) * CELL - h))
    return out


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

save(load(14), 14)

# Memphis's four came at 128x128: frame each like the others, 98x126, with its head in the middle
memphis = load(15)
framed = Image.new('RGBA', (4 * 98, 126))
for i, middle in enumerate((60, 60, 58, 62)):
    x, y = i % 2 * 128, i // 2 * 128
    framed.paste(memphis.crop((x + middle - 49, y + 2, x + middle + 49, y + 128)), (i * 98, 0))
save(framed, 15)

# The Crater's people came larger, 64x77, and the second row twice. The game uses the first of the two: Dorsey has his
# stripes there, and Weisiger's hat is all in the picture. Each stands on the bottom of a 62x80 cell.
crater = load(16)
tall = Image.new('RGBA', (4 * 62, 160))
for row, bottom in enumerate((85, 171)):
    for col in range(4):
        tall.paste(crater.crop((col * CELL + 1, bottom - 80, col * CELL + 63, bottom)), (col * 62, row * 80))
save(tall, 16)

seventeenth = load(17)
# Huger, a Confederate, came in Union navy: give him the gray coat and gold collar of Kennon beside him
GRAY = {0x1F263B: 0x5B6771, 0x0F1428: 0x444A53}
GOLD = {0x1F263B: 0x97784C, 0x0F1428: 0x7A613E}
for y in range(45, CELL):
    for x in range(CELL):
        r, g, b, a = seventeenth.getpixel((x, CELL + y))
        collar = 18 <= x <= 42 and (x < 34 or x > 38) and y <= 60
        # the collar's lower edge falls from left to right, one pixel for every two or three
        collar = collar and (y <= 56 + (x - 18) * 0.35 if x < 34 else y <= 59)
        new = (GOLD if collar else GRAY).get(r << 16 | g << 8 | b)
        if new and a:
            seventeenth.putpixel((x, CELL + y), (new >> 16, new >> 8 & 255, new & 255, a))
save(seventeenth, 17)

# The politicians' rows are off the grid: stand each one on the bottom of its cell
politicians = load('politicians')
even = Image.new('RGBA', politicians.size)
for row, (top, bottom) in enumerate(((6, 69), (72, 131), (133, 194), (196, 255))):
    strip = politicians.crop((0, top, politicians.width, bottom + 1))
    even.paste(strip, (0, (row + 1) * CELL - strip.height))
save(even, 'politicians')

save(load('people'), 'people')
save(load('random'), 'random')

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

save(load(18), 18)
save(load(19), 19)
save(load(20), 20)
twentyfirst = load(21)
# white specks beside Fribley's moustache and in the corner of his cell
for spot in ((239, 46), (255, 63)):
    twentyfirst.putpixel(spot, (0, 0, 0, 0))
# Poe was a guess until Fort Sanders: this one is from his photograph
sanders = lift(27, ((0, 64),), tuple(range(0, 320, 64)), 320)
# pale specks along the edges
for i, spots in ((0, ((8, 33), (3, 49))), (1, ((48, 17),)), (2, ((16, 3), (4, 21), (6, 31), (7, 36), (5, 51))), (3, ((47, 9), (4, 26), (3, 35), (4, 37), (3, 38))),
                 (4, ((47, 4), (13, 8), (50, 8), (52, 20), (5, 25), (7, 51)))):
    for x, y in spots:
        sanders.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
twentyfirst.paste(sanders.crop((0, CELL, CELL, 2 * CELL)), (CELL, 2 * CELL))
save(twentyfirst, 21)
twentysecond = lift(22, ((0, 64), (65, 127), (128, 190), (192, 256)), (0, 61, 126, 190))
# Tom Custer came without his small light moustache
for y, line in enumerate(('..mmmmmmm..', '.mmhhmmhmmm', 'mmm..ss..mm'), 41):
    for x, spot in enumerate(line, CELL + 35):
        if spot != '.':
            color = {'m': (0xA8, 0x78, 0x45), 'h': (0xC4, 0x96, 0x5C), 's': (0x7A, 0x50, 0x2E)}[spot]
            twentysecond.putpixel((x, y), (*color, 255))
# French slept through his portrait: half open his eyes
WHITE, PUPIL = (0xF0, 0xEC, 0xE8, 255), (0x1A, 0x0C, 0x0B, 255)
for x, color in ((32, WHITE), (33, PUPIL), (34, PUPIL), (35, WHITE), (45, WHITE), (46, PUPIL), (47, PUPIL)):
    twentysecond.putpixel((CELL + x, CELL + 31), color)
# Trimble shaved his chin: he borrows that of Custis Lee beside him, and keeps his own moustache
for y in range(43, 60):
    for x in range(28, 48):
        old = twentysecond.getpixel((2 * CELL + x, 3 * CELL + y))
        moustache = y <= 45 and (x < 37 or x > 44)
        new = twentysecond.getpixel((3 * CELL + x - 1, 3 * CELL + y))
        if new[3] and old[3] and not moustache:
            twentysecond.putpixel((2 * CELL + x, 3 * CELL + y), new)
save(twentysecond, 22)
twentythird = lift(23, ((0, 64), (65, 128), (129, 191), (193, 256)), (0, 62, 126, 191))
# D. R. Jones, a Confederate, came in Union navy: give him a gray coat without shoulder straps, and a gold collar
NAVY = {0x22273B: 0x5F6670, 0x1E2337: 0x5F6670, 0x181C31: 0x525963, 0x121628: 0x444A53}
left, top = 3 * CELL, CELL
collar, todo = set(), [(20, 50)]
while todo:
    x, y = todo.pop()
    r, g, b, a = twentythird.getpixel((left + x, top + y))
    if (x, y) not in collar and (r << 16 | g << 8 | b) in NAVY:
        collar.add((x, y))
        todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
for y in range(43, CELL):
    for x in range(CELL):
        r, g, b, a = twentythird.getpixel((left + x, top + y))
        new = NAVY.get(r << 16 | g << 8 | b)
        strap = y >= 57 and (x < 14 or x > 55) and r + g + b > 75
        if (x, y) in collar:
            new = 0xC59051 if (x * 5 + y * 3) % 11 < 2 else 0xA0723A
        elif strap or (x, y) == (11, 59):
            new = 0x5F6670 if x < 14 else 0x525963
        if new and a:
            twentythird.putpixel((left + x, top + y), (new >> 16, new >> 8 & 255, new & 255, 255))
save(twentythird, 23)
# this one came three to a row
twentyfourth = lift(24, ((0, 64), (64, 128), (128, 192)), (0, 64, 127), 191)
# Hall came without his small moustache
for y, line in enumerate(('...mmmmmm.', '.mmhhmmhmm', 'mm..ssss.m'), 39):
    for x, spot in enumerate(line, CELL + 36):
        if spot != '.':
            color = {'m': (0x5E, 0x32, 0x1E), 'h': (0x7A, 0x46, 0x2A), 's': (0x4A, 0x25, 0x16)}[spot]
            twentyfourth.putpixel((x, y), (*color, 255))
# three of Fort Henry, made later, fill the last row after Taliaferro
twentyfourth.paste(lift('24b', ((0, 64),), (0, 64, 128), 192), (CELL, 2 * CELL))
# pale pixels left along the edges of Porter and Phelps, and stray hairs of Heiman's that end in the air
for col, spots in ((1, ((7, 21), (7, 22), (7, 23), (7, 24), (48, 33), (48, 34), (48, 35), (12, 45))),
                   (2, ((44, 10), (45, 12), (46, 15), (63, 61))),
                   (3, ((41, 1), (31, 2), (21, 3), (50, 11), (51, 16), (52, 16), (51, 17), (53, 20), (9, 33)))):
    for x, y in spots:
        twentyfourth.putpixel((col * CELL + x, 2 * CELL + y), (0, 0, 0, 0))
save(twentyfourth, 24)
# made a few at a time: the other places are empty until there are more battles
twentyfifth = Image.new('RGBA', (4 * CELL, 4 * CELL))
twentyfifth.paste(lift(25, ((0, 64),), (0, 65), 128), (0, 0))
# white specks beside Kilty's hair
for spot in ((CELL + 12, 14), (CELL + 13, 14), (CELL + 12, 15), (CELL + 12, 16), (CELL + 38, 3)):
    twentyfifth.putpixel(spot, (0, 0, 0, 0))
# five of Vicksburg, after Kilty
vicksburg = lift('25b', ((0, 64),), (0, 64, 128, 192, 256), 320)
for i in range(5):
    man = vicksburg.crop((i % 4 * CELL, i // 4 * CELL, (i % 4 + 1) * CELL, (i // 4 + 1) * CELL))
    twentyfifth.paste(man, ((i + 2) % 4 * CELL, (i + 2) // 4 * CELL))
# pale specks along the edges of Griffith, Forney and Martin Smith
for i, spots in ((3, ((13, 41),)), (4, ((30, 2), (48, 24), (5, 51))), (5, ((10, 35), (12, 13), (49, 32), (49, 33), (49, 34), (8, 51)))):
    for x, y in spots:
        twentyfifth.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
# eight of Kennesaw Mountain, after Waul
kennesaw = lift('25c', ((0, 64),), tuple(range(0, 512, 64)), 512)
for i in range(8):
    man = kennesaw.crop((i % 4 * CELL, i // 4 * CELL, (i % 4 + 1) * CELL, (i // 4 + 1) * CELL))
    twentyfifth.paste(man, ((i + 7) % 4 * CELL, (i + 7) // 4 * CELL))
# pale specks along the edges of Harker, McCook, Maney, William Martin and Watkins, and a dark one behind French
for i, spots in ((7, ((31, 1), (22, 2), (47, 8), (9, 19), (51, 54))), (8, ((9, 24), (51, 24), (9, 44), (9, 45), (11, 46))), (9, ((5, 30),)),
                 (11, ((8, 37),)), (12, ((13, 42),)), (13, ((51, 11), (51, 28), (50, 29)))):
    for x, y in spots:
        twentyfifth.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
# nine of Glorieta Pass: Slough takes the last place on sheet 25, and the others start sheet 26
glorieta = lift(26, ((0, 64),), tuple(range(0, 576, 64)), 576)
twentysixth = Image.new('RGBA', (4 * CELL, 4 * CELL))
for i in range(9):
    man = glorieta.crop((i % 4 * CELL, i // 4 * CELL, (i % 4 + 1) * CELL, (i // 4 + 1) * CELL))
    sheet, place = (twentysixth, i - 1) if i else (twentyfifth, 15)
    sheet.paste(man, (place % 4 * CELL, place // 4 * CELL))
# pale specks along the edges of Slough, Tappan and Chivington, white in Scurry's hair, and the brim of Shropshire's hat beside Pyron
for spot in ((38, 2), (14, 8), (48, 40), (17, 41), (49, 44)):
    twentyfifth.putpixel((3 * CELL + spot[0], 3 * CELL + spot[1]), (0, 0, 0, 0))
for i, spots in ((0, ((38, 3), (40, 4), (13, 9), (7, 17), (49, 19), (5, 20), (50, 23))), (1, ((10, 12), (8, 14), (7, 17), (63, 56), (63, 57))),
                 (3, ((5, 30), (6, 30), (5, 31), (6, 31))), (4, tuple((x, y) for x in (62, 63) for y in range(29, 35)))):
    for x, y in spots:
        twentysixth.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
save(twentyfifth, 25)
# eight of Fort Wagner, after Valle
wagner = lift('26b', ((0, 64),), tuple(range(0, 512, 64)), 512)
twentysixth.paste(wagner, (0, 2 * CELL))
# white specks in Gillmore's hair and a lock of Putnam's that was only an outline are filled in; pale specks beside Putnam and Shaw go
for i, color, spots in ((8, (47, 25, 18, 255), ((7, 15), (7, 16), (6, 17), (5, 18))), (10, (40, 18, 11, 255), ((45, 3), (46, 3), (46, 4), (47, 4), (47, 5), (48, 6))),
                        (10, (0, 0, 0, 0), ((6, 18), (7, 18), (10, 49))), (11, (0, 0, 0, 0), ((54, 53),))):
    for x, y in spots:
        twentysixth.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), color)
save(twentysixth, 26)
# four of Fort Sanders; the fifth man, Poe, is on sheet 21
twentyseventh = Image.new('RGBA', (4 * CELL, 4 * CELL))
twentyseventh.paste(sanders.crop((0, 0, 4 * CELL, CELL)), (0, 0))
# seven of New Market, after Bryan
market = lift('27b', ((0, 64),), tuple(range(0, 448, 64)), 448)
# pale specks along the edges
for i, spots in ((0, ((44, 6), (58, 54))), (1, ((10, 50), (6, 21), (48, 26), (48, 33))), (2, ((43, 33), (17, 39), (7, 49), (60, 59))), (3, ((46, 43),)),
                 (4, ((50, 24),)), (5, ((48, 13), (49, 16), (5, 20), (5, 25), (47, 26), (6, 31), (10, 49)))):
    for x, y in spots:
        market.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
twentyseventh.paste(market, (0, CELL))
# five of Monocacy, after Shipp
monocacy = lift('27c', ((0, 64),), tuple(range(0, 320, 64)), 320)
# pale specks along the edges
for i, spots in ((0, ((10, 33), (50, 47))), (1, ((44, 2), (10, 11), (8, 30), (11, 34), (49, 45))), (3, ((28, 0), (35, 1), (45, 18), (45, 37))), (4, ((43, 9), (17, 37), (49, 51)))):
    for x, y in spots:
        monocacy.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
for i in range(5):
    man = monocacy.crop((i % 4 * CELL, i // 4 * CELL, (i % 4 + 1) * CELL, (i // 4 + 1) * CELL))
    twentyseventh.paste(man, ((i + 11) % 4 * CELL, (i + 11) // 4 * CELL))
save(twentyseventh, 27)
# five of First Winchester
twentyeighth = Image.new('RGBA', (4 * CELL, 4 * CELL))
winchester = lift(28, ((0, 64),), tuple(range(0, 320, 64)), 320)
# pale specks along the edges
for i, spots in ((0, ((10, 13),)), (1, ((15, 4), (46, 21), (6, 22), (11, 35), (13, 37), (15, 38), (42, 38), (15, 39), (43, 42), (14, 43), (58, 55))), (2, ((28, 0),)),
                 (3, ((38, 1), (11, 9), (10, 23), (15, 33), (17, 40), (37, 41), (39, 43), (11, 48))), (4, ((45, 18), (43, 21)))):
    for x, y in spots:
        winchester.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
twentyeighth.paste(winchester, (0, 0))
# four of Appomattox, after Gordon
appomattox = lift('28b', ((0, 64),), tuple(range(0, 256, 64)), 256)
# pale specks along the edges
for i, spots in ((0, ((31, 0), (8, 13), (44, 15), (5, 27), (5, 30), (46, 35))), (1, ((40, 3), (17, 39), (9, 48), (3, 50), (48, 50))), (2, ((11, 11), (9, 18), (46, 19), (9, 25), (49, 46))),
                 (3, ((24, 0), (44, 8), (45, 10), (10, 12), (46, 12), (46, 15), (45, 20), (9, 26), (45, 35), (46, 39)))):
    for x, y in spots:
        appomattox.putpixel((i * CELL + x, y), (0, 0, 0, 0))
for i in range(4):
    twentyeighth.paste(appomattox.crop((i * CELL, 0, (i + 1) * CELL, CELL)), ((i + 5) % 4 * CELL, (i + 5) // 4 * CELL))
# seven of Jonesborough, Petersburg and the West, after McLean
west = lift('28c', ((0, 64),), tuple(range(0, 448, 64)), 448)
# pale specks along the edges
for i, spots in (
    (0, ((10, 15),)),
    (1, ((47, 49),)),
    (2, ((4, 52), (8, 51), (9, 16), (11, 34), (25, 2), (29, 1), (32, 0), (36, 1), (37, 4), (43, 30), (43, 49), (44, 24), (45, 22), (46, 15), (46, 21))),
    (3, ((45, 18),)),
    (4, ((4, 7), (8, 2), (9, 2), (9, 13), (9, 14), (9, 38), (9, 39), (11, 34))),
    (5, ((5, 21), (8, 28), (13, 32), (15, 35), (43, 27), (55, 53))),
    (6, ((2, 48), (7, 22), (11, 8), (13, 6), (13, 38), (14, 39), (21, 1), (39, 2), (43, 22), (44, 20), (55, 49))),
):
    for x, y in spots:
        west.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
for i, spots in ((1, ((45, 48),)), (2, ()), (4, ((10, 2),))):
    for x, y in spots:
        west.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
for i in range(7):
    man = west.crop((i % 4 * CELL, i // 4 * CELL, (i % 4 + 1) * CELL, (i // 4 + 1) * CELL))
    twentyeighth.paste(man, ((i + 9) % 4 * CELL, (i + 9) // 4 * CELL))
save(twentyeighth, 28)
# five of Prairie Grove and Fort Fisher
twentyninth = Image.new('RGBA', (4 * CELL, 4 * CELL))
fisher = lift(29, ((0, 64),), tuple(range(0, 320, 64)), 320)
# pale specks along the edges
for i, spots in (
    (0, ((4, 51), (6, 20), (11, 46), (12, 8), (39, 2), (45, 38), (45, 40), (46, 17), (54, 52), (56, 53))),
    (1, ((23, 1), (46, 45), (49, 37))),
    (2, ((19, 2), (24, 0), (25, 0), (29, 0), (30, 0), (43, 35), (46, 33), (46, 34), (46, 39), (48, 49))),
    (3, ((9, 26), (10, 28), (11, 33), (12, 33), (43, 6), (45, 18), (46, 11))),
):
    for x, y in spots:
        fisher.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
twentyninth.paste(fisher, (0, 0))
# four more, after Curtis
more = lift('29b', ((0, 64),), tuple(range(0, 256, 64)), 256)
# pale specks along the edges
for i, spots in (
    (0, ((37, 2), (43, 21))),
    (1, ((1, 50), (7, 26), (10, 35), (11, 37), (35, 2), (40, 7), (42, 10), (46, 15), (46, 38), (47, 41), (52, 38))),
    (2, ((9, 22),)),
):
    for x, y in spots:
        more.putpixel((i * CELL + x, y), (0, 0, 0, 0))
# Russell's white collar was cut away with the background
for x, y in ((15, 37), (16, 38), (17, 39), (18, 40), (19, 40), (19, 41), (20, 41), (21, 42), (22, 42), (22, 43), (23, 43), (24, 43), (25, 43), (26, 44), (27, 44), (28, 45)):
    more.putpixel((2 * CELL + x, y), (226, 221, 212, 255))
# Harrison, Russell and Jennison; Williams takes his old place on sheet 23, where his moustache was missing
for place, i in ((5, 0), (6, 2), (7, 3)):
    twentyninth.paste(more.crop((i * CELL, 0, (i + 1) * CELL, CELL)), (place % 4 * CELL, place // 4 * CELL))
twentythird.paste(more.crop((CELL, 0, 2 * CELL, CELL)), (2 * CELL, CELL))
save(twentythird, 23)
# Bierce, after Jennison
bierce = lift('29c', ((0, 64),), (0,), 64)
for x, y in ((8, 14), (42, 37)):  # pale specks along the edges
    bierce.putpixel((x, y), (0, 0, 0, 0))
twentyninth.paste(bierce.crop((0, 0, CELL, CELL)), (0, 2 * CELL))
# the last six of the new battles, after Bierce
last = lift('29d', ((0, 64),), tuple(range(0, 384, 64)), 384)
# pale specks along the edges
for i, spots in ((0, ((25, 0), (33, 0), (45, 24))), (1, ((35, 1), (18, 2), (43, 26), (16, 37))), (3, ((29, 1), (44, 15), (8, 30)))):
    for x, y in spots:
        last.putpixel((i % 4 * CELL + x, i // 4 * CELL + y), (0, 0, 0, 0))
for i in range(6):
    twentyninth.paste(last.crop((i % 4 * CELL, i // 4 * CELL, (i % 4 + 1) * CELL, (i // 4 + 1) * CELL)), ((i + 9) % 4 * CELL, (i + 9) // 4 * CELL))
# Harman of Williamsport takes the last place
harman = lift('29e', ((0, 64),), (0,), 64)
for x, y in ((8, 30), (9, 30), (10, 9), (23, 0), (44, 27)):  # pale specks along the edges
    harman.putpixel((x, y), (0, 0, 0, 0))
twentyninth.paste(harman.crop((0, 0, CELL, CELL)), (3 * CELL, 3 * CELL))
save(twentyninth, 29)
# commanders of corps and divisions who only had a name
thirtieth = lift(30, ((0, 64),), tuple(range(0, 1024, 64)), 1024)
px = thirtieth.load()
# pale specks along the edges
specks = [
    (x, y) for x in range(256) for y in range(256)
    if px[x, y][3] and min(px[x, y][:3]) > 165 and sum(px[a, b][3] == 0 for a in range(max(0, x - 1), min(256, x + 2)) for b in range(max(0, y - 1), min(256, y + 2))) >= 3
]
for at in specks:
    px[at] = (0, 0, 0, 0)
save(thirtieth, 30)
