"""Draws the campaigns' own maps, and the small map of the country in their corner, as pixel art.

Run from the repo root: python art/maps/build_maps.py [region ...]
Reads east.json.gz (coasts, lakes, rivers and state lines, from Natural Earth) and dem.npz (heights, from the U.S. Geological Survey's 3DEP),
both in the public domain. Writes src/assets/campaign/map-<region>.png, 344x192, and country.png. The regions' edges are written into
src/ui/regions.ts too, so that the game knows where in a picture a battle belongs.
"""
import gzip, json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

PW, PH = 344, 192
# the middle of each region, and how many degrees of longitude it shows
REGIONS = {
    'war': (34.75, -84.4, 24.6),
    'virginia': (38.05, -77.75, 5.0),
    'maryland': (39.0, -77.55, 4.4),
    'richmond': (37.6, -77.85, 3.6),
    'valley': (38.98, -78.15, 3.4),
    'rivers': (35.95, -88.75, 5.2),
    'mississippi': (33.05, -88.9, 18.6),
    'vicksburg': (32.85, -89.9, 10.0),
    'tennessee': (36.2, -86.45, 8.2),
    'georgia': (34.75, -84.6, 5.6),
    'south': (34.75, -83.2, 11.4),
    'coast': (33.2, -85.2, 22.0),
    'far-west': (37.15, -94.3, 9.0),
}
# Railroads of 1861, roughly, by the towns on them
P = dict(
    alexandria=(38.8, -77.06), manassas=(38.75, -77.47), culpeper=(38.47, -78.0), gordonsville=(38.14, -78.19), charlottesville=(38.03, -78.48), staunton=(38.15, -79.07),
    strasburg=(38.99, -78.36), mtjackson=(38.75, -78.64), hanover=(37.77, -77.47), richmond=(37.54, -77.44), fredericksburg=(38.3, -77.46), aquia=(38.4, -77.35),
    petersburg=(37.23, -77.4), weldon=(36.43, -77.6), burkeville=(37.19, -78.2), danville=(36.59, -79.4), lynchburg=(37.41, -79.14), appomattox=(37.36, -78.83),
    westpoint=(37.53, -76.8), norfolk=(36.85, -76.29), suffolk=(36.73, -76.58), baltimore=(39.29, -76.61), relay=(39.22, -76.72), washington=(38.89, -77.0), frederick=(39.35, -77.4),
    harpersferry=(39.32, -77.74), martinsburg=(39.46, -77.96), cumberland=(39.65, -78.76), winchester=(39.18, -78.16), grafton=(39.34, -80.02), wheeling=(40.06, -80.72),
    harrisburg=(40.27, -76.88), york=(39.96, -76.73), hanoverpa=(39.8, -76.98), gettysburg=(39.83, -77.23), hagerstown=(39.64, -77.72), philadelphia=(39.95, -75.17), lancaster=(40.04, -76.31),
    wilmingtonde=(39.75, -75.55), havre=(39.55, -76.09), altoona=(40.5, -78.4), bristol=(36.6, -82.19), wytheville=(36.95, -81.08), salem=(37.29, -80.05), knoxville=(35.96, -83.92),
    chattanooga=(35.05, -85.31), dalton=(34.77, -84.97), resaca=(34.58, -84.94), marietta=(33.95, -84.55), atlanta=(33.75, -84.39), jonesboro=(33.52, -84.35), macon=(32.84, -83.63),
    augusta=(33.47, -81.97), savannah=(32.08, -81.1), charleston=(32.78, -79.93), branchville=(33.25, -80.82), columbia=(34.0, -81.03), florence=(34.2, -79.77), wilmington=(34.23, -77.94),
    goldsboro=(35.38, -77.99), raleigh=(35.78, -78.64), greensboro=(36.07, -79.79), charlotte=(35.23, -80.84), newbern=(35.11, -77.04), westpointga=(32.88, -85.18), montgomery=(32.37, -86.3),
    pensacola=(30.42, -87.22), stevenson=(34.87, -85.84), murfreesboro=(35.85, -86.39), nashville=(36.16, -86.78), decatur=(34.6, -86.98), corinth=(34.93, -88.52), memphis=(35.15, -90.05),
    huntsville=(34.73, -86.59), bowlinggreen=(36.99, -86.44), louisville=(38.25, -85.76), lebanonky=(37.57, -85.25), lexington=(38.04, -84.5), covington=(39.08, -84.51),
    clarksville=(36.53, -87.36), humboldt=(35.82, -88.92), jacksontn=(35.61, -88.81), columbusky=(36.76, -89.1), meridian=(32.36, -88.7), mobile=(30.69, -88.04), jacksonms=(32.3, -90.18),
    vicksburg=(32.35, -90.88), grenada=(33.77, -89.81), hollysprings=(34.77, -89.45), grandjunction=(35.05, -89.19), neworleans=(29.95, -90.07), hammond=(30.5, -90.46), brashear=(29.7, -91.2),
    lakecity=(30.19, -82.64), jacksonville=(30.33, -81.66), tallahassee=(30.44, -84.28), fernandina=(30.67, -81.46), cedarkey=(29.14, -83.03), gainesville=(29.65, -82.32),
    galveston=(29.3, -94.8), houston=(29.76, -95.37), orange=(30.09, -93.74), rolla=(37.95, -91.77), stlouis=(38.63, -90.2), jeffersoncity=(38.58, -92.17), sedalia=(38.7, -93.23), warrenton=(38.71, -77.8),
    hannibal=(39.71, -91.36), stjoseph=(39.77, -94.85), albany=(31.58, -84.16), columbusga=(32.46, -84.99), tuscumbia=(34.73, -87.7), columbia_tn=(35.62, -87.04), frontroyal=(38.92, -78.19),
    monroe=(32.51, -92.12), milliken=(32.38, -91.0), cairo=(37.0, -89.18), centralia=(38.53, -89.13),
)
RAILS = [
    'alexandria manassas culpeper gordonsville charlottesville staunton', 'manassas frontroyal strasburg mtjackson', 'gordonsville hanover richmond', 'aquia fredericksburg hanover', 'richmond petersburg weldon goldsboro wilmington florence charleston savannah macon atlanta',
    'richmond burkeville danville', 'petersburg burkeville appomattox lynchburg charlottesville', 'richmond westpoint', 'petersburg suffolk norfolk', 'suffolk weldon', 'washington relay baltimore havre wilmingtonde philadelphia', 'relay frederick harpersferry martinsburg cumberland grafton wheeling',
    'harpersferry winchester', 'baltimore york harrisburg altoona', 'york hanoverpa gettysburg', 'harrisburg lancaster philadelphia', 'harrisburg hagerstown', 'lynchburg salem wytheville bristol knoxville dalton', 'knoxville chattanooga',
    'chattanooga dalton resaca marietta atlanta jonesboro macon', 'atlanta augusta branchville charleston', 'branchville columbia charlotte greensboro raleigh goldsboro newbern', 'columbia florence', 'atlanta westpointga montgomery', 'montgomery pensacola',
    'nashville murfreesboro stevenson chattanooga', 'memphis grandjunction corinth tuscumbia decatur huntsville stevenson', 'nashville columbia_tn decatur', 'louisville bowlinggreen nashville', 'lexington louisville', 'lexington covington', 'bowlinggreen clarksville humboldt memphis',
    'columbusky humboldt jacksontn corinth meridian mobile', 'vicksburg jacksonms meridian', 'jacksontn grandjunction hollysprings grenada jacksonms hammond neworleans', 'neworleans brashear', 'jacksonville lakecity tallahassee', 'fernandina gainesville cedarkey', 'galveston houston orange',
    'rolla stlouis jeffersoncity sedalia', 'hannibal stjoseph', 'macon albany', 'macon columbusga', 'monroe milliken', 'cairo centralia',
]
# Rivers that get a double width when they are near enough, and those too small for a map of more than so many degrees
BROAD = {'Mississippi', 'Ohio', 'Missouri', 'Tennessee'}
MODERN = ('Canal',)

c = lambda h: np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
LOW, FIELD, HILL, HIGH, TOP = (c(h) for h in ('8fa262', 'a3ab68', 'b3a468', 'a48a58', 'c9bb96'))
WATERS = [c(h) for h in ('86b0b4', '6d9ca8', '5b8b9d', '517f93')]
RIVER, RIVER_DARK, COAST = c('4d83a0'), c('33607c'), c('3e4a3c')

geo = json.loads(gzip.decompress(open('art/maps/east.json.gz', 'rb').read()))
dem = np.load('art/maps/dem.npz')['e'].astype(float)  # 28 to 41 north, 98.5 to 73.5 west
rng = np.random.default_rng(1861)


def edges(lat, lon, wide):
    tall = wide * np.cos(np.radians(lat)) * PH / PW
    return lon - wide / 2, lon + wide / 2, lat - tall / 2, lat + tall / 2


def heights(w, e, s, n, pw, ph):
    x = (np.linspace(w, e, pw, endpoint=False) + (e - w) / pw / 2 + 98.5) / 25 * dem.shape[1] - .5
    y = (41 - np.linspace(n, s, ph, endpoint=False) + (n - s) / ph / 2) / 13 * dem.shape[0] - .5
    x, y = x.clip(0, dem.shape[1] - 1.01), y.clip(0, dem.shape[0] - 1.01)
    # averaged over what a pixel covers, so that a wide map isn't noise
    k = max(1, round((e - w) / pw / (25 / dem.shape[1])))
    d = dem if k == 1 else np.array(Image.fromarray(dem.astype('f4')).filter(ImageFilter.BoxBlur(0)) if k == 1 else blur(dem, k))
    xi, yi = x.astype(int), y.astype(int)
    fx, fy = (x - xi)[None, :], (y - yi)[:, None]
    g = lambda a, b: d[np.ix_(b, a)]
    return (g(xi, yi) * (1 - fx) + g(xi + 1, yi) * fx) * (1 - fy) + (g(xi, yi + 1) * (1 - fx) + g(xi + 1, yi + 1) * fx) * fy


def blur(a, k):
    for ax in (0, 1):
        a = sum(np.roll(a, i, ax) for i in range(-(k // 2), k - k // 2)) / k
    return a


def noise(shape, size):
    """smooth noise from 0 to 1"""
    g = rng.random((shape[0] // size + 3, shape[1] // size + 3)).astype('f4')
    im = Image.fromarray(g).resize(((shape[1] // size + 3) * size, (shape[0] // size + 3) * size), Image.BICUBIC)
    a = np.array(im)[:shape[0], :shape[1]]
    return (a - a.min()) / (a.max() - a.min())


def spread(mask, times=1):
    for _ in range(times):
        m = mask.copy()
        m[1:] |= mask[:-1]; m[:-1] |= mask[1:]; m[:, 1:] |= mask[:, :-1]; m[:, :-1] |= mask[:, 1:]
        mask = m
    return mask


def draw(name):
    lat, lon, wide = REGIONS[name]
    w, e, s, n = edges(lat, lon, wide)
    at = lambda p: ((p[0] - w) / (e - w) * PW, (n - p[1]) / (n - s) * PH)

    def mask(rings, k=3):
        im = Image.new('L', (PW * k, PH * k)); d = ImageDraw.Draw(im)
        for r in rings:
            pts = [(at(p)[0] * k, at(p)[1] * k) for p in r]
            if len(pts) > 2: d.polygon(pts, fill=255)
        return np.array(im.resize((PW, PH), Image.BOX)) > 120

    def line(paths, width=1):
        im = Image.new('L', (PW, PH)); d = ImageDraw.Draw(im)
        for r in paths:
            pts = [at(p) for p in r]
            if len(pts) > 1: d.line([(x - .5, y - .5) for x, y in pts], fill=255, width=width)
        return np.array(im) > 0

    land = mask(geo['land']) & ~mask(geo['lakes'])
    h = heights(w, e, s, n, PW, PH)
    y, x = np.mgrid[0:PH, 0:PW]
    checker = (x + y) % 2
    wob = noise((PH, PW), 6) * .6 + noise((PH, PW), 17) * .4

    # the ground, in bands of height with a dithered edge, lit from the northwest
    rel = h / 1400 + (wob - .5) * .05 + (checker - .5) * .02
    ground = np.zeros((PH, PW, 3))
    for lo, col in ((-9, LOW), (.055, FIELD), (.17, HILL), (.33, HIGH), (.72, TOP)):
        ground[rel > lo] = col
    km = (e - w) * 111 * np.cos(np.radians(lat)) / PW
    gy, gx = np.gradient(h)
    slope = (gx + gy) / (km * 1000) * (9 if km < 1.6 else 14 if km < 3 else 24)
    light = np.where(slope > .28, 1.17, np.where(slope > .1, 1.08, np.where(slope < -.28, .7, np.where(slope < -.1, .86, 1))))
    ground = ground * light[..., None]
    # patches of field and meadow
    for lo, hi, f in ((.66, .72, 1.05), (.72, 1.1, 1.1), (0, .28, .95)):
        m = (wob > lo) & (wob <= hi)
        ground[m] *= f

    # the sea: paler near the shore, with short waves
    away, depth = spread(land), np.full((PH, PW), 3)
    for d in range(12):
        ring = away & ~land & (depth == 3) if d == 0 else (spread(away) & ~away)
        depth[ring] = 0 if d < 2 else 1 if d < 5 else 2
        away = spread(away) if d else away
    sea = np.array(WATERS)[depth]
    for _ in range(110):
        a, b = rng.integers(2, PH - 2), rng.integers(3, PW - 6)
        if not land[a - 1:a + 2, b - 2:b + 6].any():
            sea[a, b:b + rng.integers(2, 5)] = WATERS[max(0, depth[a, b] - 1)] * 1.03
    out = np.where(land[..., None], ground, sea)

    # rivers: the great ones two pixels wide on the nearer maps, the lesser ones only there
    most = 12 if wide < 6 else 9 if wide < 12 else 5
    small = line([l for nm, r, l in geo['rivers'] if r is not None and r <= most and not nm.endswith(MODERN)])
    broad = line([l for nm, r, l in geo['rivers'] if nm in BROAD], 2 if wide < 15 else 1)
    water = (small | broad) & land
    out[water] = RIVER
    under = np.roll(broad & land, 1, 0) & land & ~water
    out[under] = RIVER_DARK
    shore = land & spread(~land)
    out[shore & ~water] = COAST

    # state lines and railroads
    states = line([l for _, _, l in geo['states']]) & land & ~water
    out[states & ((x + y) % 5 < 3)] = c('6b4a3a')
    rail = line([[P[t][::-1] for t in r.split()] for r in RAILS]) & land
    out[rail & ~water] = c('4a3b34')
    ties = rail & ((x + 2 * y) % 4 == 0)
    for dy in (-1, 1) if wide < 12 else ():
        t = np.roll(ties, dy, 0) & land & ~water & ~rail
        out[t] = out[t] * .72

    # woods and mountains: little trees and peaks where there is room
    busy = spread(water | shore | states | rail, 2) | ~land
    tree = ['.o.', 'ool', 'odd', '.t.']
    pine = ['.o.', '.o.', 'oDd', '.t.']
    peak = ['...l...', '..lld..', '.lmldd.', 'lmmmddd']
    ink = {'o': c('5d7f3f'), 'l': c('86a04f'), 'd': c('3f5c33'), 'D': c('4a6a38'), 't': c('4f3b29')}
    stone = {'l': c('dccfae'), 'm': c('a88f64'), 'd': c('6d5741')}

    def stamp(rows, a, b, colors):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch != '.': out[a + j, b + i] = colors[ch]
        for i in range(len(rows[0])):  # a shadow at its foot
            if rows[-1][i] != '.' and a + len(rows) < PH and not water[a + len(rows), b + i]: out[a + len(rows), b + i] *= .8

    woods = noise((PH, PW), 13)
    steep = blur(np.abs(gx) + np.abs(gy), 7) / km
    placed = np.zeros((PH, PW), bool)
    spots = [(a, b) for a in range(3, PH - 7) for b in range(3, PW - 10)]
    order = rng.permutation(len(spots))
    peaks = trees = 0
    for k in order:
        a, b = spots[k]
        if h[a + 2, b + 3] > 430 and steep[a + 2, b + 3] > 26 and not (placed | busy)[a - 1:a + 6, b - 1:b + 9].any() and h[a + 2, b + 3] >= h[max(0, a - 4):a + 9, max(0, b - 4):b + 11].max() * .86:
            stamp(peak, a, b, stone); placed[a:a + 5, b:b + 7] = True; peaks += 1
    for k in order:
        a, b = spots[k]
        plains = np.clip((-94.2 - (w + b / PW * (e - w))) / 2.2, 0, 1)  # hardly a tree in Kansas
        if woods[a, b] < .5 + .4 * plains or rng.random() < .55 or (placed | busy)[a:a + 5, b - 1:b + 4].any(): continue
        stamp(pine if rng.random() < (.75 if lat < 34 or h[a, b] > 300 else .3) else tree, a, b, ink); placed[a:a + 4, b:b + 3] = True; trees += 1

    img = Image.fromarray(out.clip(0, 255).astype('uint8')).quantize(64, dither=Image.NONE).convert('RGB')
    img.save(f'src/assets/campaign/map-{name}.png', optimize=True)
    print(name, [round(float(v), 2) for v in (w, e, s, n)], peaks, trees, img.size)


COUNTRY = (-125.5, -66, 24, 50)  # west, east, south, north
CW, CH = 80, 44


def country():
    w, e, s, n = COUNTRY
    k = 4
    im = Image.new('L', (CW * k, CH * k)); d = ImageDraw.Draw(im)
    for r in geo['world']:
        d.polygon([((x - w) / (e - w) * CW * k, (n - y) / (n - s) * CH * k) for x, y in r], fill=255)
    land = np.array(im.resize((CW, CH), Image.BOX)) > 120
    out = np.where(land[..., None], c('d9c795'), WATERS[1])
    y, x = np.mgrid[0:CH, 0:CW]
    west = (x / CW * (e - w) + w)
    lat = n - y / CH * (n - s)
    rocky = land & (west < -104 - (lat - 37) * .55) & (west > -121 + (37 - lat) * .6)
    out[rocky] = c('cdb27d')  # the mountains of the West
    for _ in range(60):  # peaks
        a, b = rng.integers(4, CH - 3), rng.integers(3, CW // 2)
        if rocky[a, b - 1:b + 3].all():
            out[a, b - 1], out[a, b], out[a, b + 1], out[a - 1, b] = c('e9dbb0'), c('e2d2a4'), c('8f7144'), c('e9dbb0')
    out[land & (n - y / CH * (n - s) > 49)] = c('c9bd9a')  # Canada
    lakes = Image.new('L', (CW * k, CH * k)); d = ImageDraw.Draw(lakes)
    for r in geo['lakes']:
        d.polygon([((x_ - w) / (e - w) * CW * k, (n - y_) / (n - s) * CH * k) for x_, y_ in r], fill=255)
    out[np.array(lakes.resize((CW, CH), Image.BOX)) > 110] = WATERS[1]
    shore = land & spread(~land)
    out[shore] = c('6f5a3c')
    out[(x == 0) | (y == 0) | (x == CW - 1) | (y == CH - 1)] = c('3a2a1c')
    out[((x == 1) | (y == 1) | (x == CW - 2) | (y == CH - 2)) & (x > 0) & (y > 0) & (x < CW - 1) & (y < CH - 1)] = c('b08a4e')
    Image.fromarray(out.clip(0, 255).astype('uint8')).save('src/assets/campaign/country.png', optimize=True)


def table():
    rows = ''
    for name, (lat, lon, wide) in REGIONS.items():
        w, e, s, n = (round(float(v), 3) for v in edges(lat, lon, wide))
        key = f"'{name}'" if '-' in name else name
        rows += f"  {key}: {{ west: {w}, east: {e}, south: {s}, north: {n}, url: new URL('../assets/campaign/map-{name}.png', import.meta.url).href }},\n"
    w, e, s, n = COUNTRY
    open('src/ui/regions.ts', 'w', encoding='utf-8', newline='\n').write(f'''// Written by art/maps/build_maps.py: change that and run it again.

/** The maps, and what part of the country each shows, in degrees. */
export const REGIONS = {{
{rows}}};
export type RegionId = keyof typeof REGIONS;

/** The small map of the whole country. */
export const COUNTRY = {{ west: {w}, east: {e}, south: {s}, north: {n}, url: new URL('../assets/campaign/country.png', import.meta.url).href }};
''')


if __name__ == '__main__':
    for r in sys.argv[1:] or REGIONS:
        draw(r)
    country()
    table()
