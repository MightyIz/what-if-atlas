#!/usr/bin/env python3
"""
The What If Atlas: builds the cartoon maps from real geography.
TAG: MAP-BUILD

What is real:  coastline, lakes and rivers (Natural Earth 1:10m, public domain)
               and land heights (Terrain Tiles on AWS, "terrarium" format).
What is drawn: the colors, the ink lines, and the little mountains, dunes and palms.
               Each one is placed where the real heights say that kind of land is.

Usage: build_map.py <data folder> <output folder>
  <data folder> holds the unzipped Natural Earth folders and tiles/<z>_<x>_<y>.png.
  See docs/MAPS.md for the download links.
Needs: numpy scipy pillow pyshp shapely contourpy
"""
import json, math, random, sys
from pathlib import Path
import numpy as np
import shapefile
from contourpy import contour_generator
from PIL import Image
from scipy import ndimage as nd
from shapely.geometry import LineString, Polygon, box, shape
from shapely.ops import unary_union

DATA, OUT = Path(sys.argv[1]), Path(sys.argv[2])
INK = '#1b1b1b'

# --- MAPS: one entry per map in the game -------------------------------------
MAPS = {
    'egypt': dict(box=(24.6, 21.6, 39, 33), zoom=8, width=1946, smooth=3.0,
                  bands=[(250, '#efc678'), (500, '#dfa65c'), (900, '#c4814a'), (1400, '#a3643f')],
                  land='#f7dc97', peak=720, gap=52, glyph=1.0, dunes=True, flood=True,
                  rivers=['Nile', 'Rosetta Branch', 'Damietta Branch'], river=9, min_area=60),
    'basin': dict(box=(22.5, -4.2, 43.5, 32.6), zoom=5, width=700, smooth=1.6,
                  bands=[(700, '#dcc476'), (1300, '#d29b55'), (2000, '#b97645'), (2900, '#96573a')],
                  land='#f3dc97', peak=1900, gap=34, glyph=.72, dunes=False, flood=False,
                  rivers=['Nile', 'Rosetta Branch', 'Damietta Branch', 'Abay', 'El Bahr el Azraq',
                          'El Bahr el Abyad', 'Bahr el Jebel', 'Albert Nile', 'Victoria Nile', 'Atbara'],
                  river=6, min_area=50),
}


# --- PROJECTION: Web Mercator, the same one the height tiles use --------------
def merc(lon, lat):
    return (lon + 180) / 360, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2


class Proj:
    def __init__(self, b, width):
        self.x0, self.y0 = merc(b[0], b[3])
        x1, y1 = merc(b[2], b[1])
        self.k = width / (x1 - self.x0)
        self.w, self.h = width, round((y1 - self.y0) * self.k)

    def __call__(self, lon, lat):
        x, y = merc(lon, lat)
        return (x - self.x0) * self.k, (y - self.y0) * self.k


# --- LOADING ------------------------------------------------------------------
def heights(b, z, proj):
    """Real heights in meters, one value per 2 map units."""
    n = 2 ** z
    x0, y0 = (int(v * n) for v in merc(b[0], b[3]))
    x1, y1 = (int(v * n) for v in merc(b[2], b[1]))
    big = np.zeros(((y1 - y0 + 1) * 256, (x1 - x0 + 1) * 256), np.float32)
    for x in range(x0, x1 + 1):
        for y in range(y0, y1 + 1):
            t = np.asarray(Image.open(DATA / f'tiles/{z}_{x}_{y}.png').convert('RGB'), np.float32)
            big[(y - y0) * 256:(y - y0 + 1) * 256, (x - x0) * 256:(x - x0 + 1) * 256] = \
                t[..., 0] * 256 + t[..., 1] + t[..., 2] / 256 - 32768
    gx, gy = np.arange(0, proj.w + 1, 2), np.arange(0, proj.h + 1, 2)
    px = (proj.x0 + gx / proj.k) * n * 256 - x0 * 256
    py = (proj.y0 + gy / proj.k) * n * 256 - y0 * 256
    step = px[1] - px[0]
    big = nd.gaussian_filter(big, max(step / 2, .5))
    yy, xx = np.meshgrid(py, px, indexing='ij')
    return nd.map_coordinates(big, [yy, xx], order=1, mode='nearest'), gx, gy


def shapes(name):
    return shapefile.Reader(str(DATA / name / f'{name}.shp')).iterShapeRecords()


def project(geom, proj):
    import shapely
    return shapely.transform(geom, lambda pts: np.array([proj(x, y) for x, y in pts]).reshape(-1, 2))


# --- DRAWING --------------------------------------------------------------------
def d_of(geom, tol, close=True):
    """SVG path for a shape, with rounded cartoon corners."""
    out = []
    geoms = getattr(geom, 'geoms', [geom])
    for g in geoms:
        if g.is_empty:
            continue
        rings = [g.exterior, *g.interiors] if g.geom_type == 'Polygon' else [g]
        for r in rings:
            # Long straight edges get extra points, so the rounding only softens corners
            pts = list(r.simplify(tol).segmentize(14).coords)
            if g.geom_type == 'Polygon':
                pts = pts[:-1]
                if len(pts) < 3:
                    continue
                mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
                s = mid(pts[-1], pts[0])
                p = f'M{s[0]:.0f} {s[1]:.0f}'
                for i, a in enumerate(pts):
                    m = mid(a, pts[(i + 1) % len(pts)])
                    p += f'Q{a[0]:.0f} {a[1]:.0f} {m[0]:.0f} {m[1]:.0f}'
                out.append(p + 'Z')
            elif len(pts) > 1:
                p = f'M{pts[0][0]:.1f} {pts[0][1]:.1f}'
                for i in range(1, len(pts) - 1):
                    a, c = pts[i], pts[i + 1]
                    m = c if i == len(pts) - 2 else ((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)
                    p += f'Q{a[0]:.1f} {a[1]:.1f} {m[0]:.1f} {m[1]:.1f}'
                if len(pts) == 2:
                    p += f'L{pts[1][0]:.1f} {pts[1][1]:.1f}'
                out.append(p)
    return ''.join(out)


def band(z, gx, gy, lo, min_area):
    """Everywhere at least `lo` high, as shapes. Tiny specks are dropped."""
    pad = np.pad(z, 1, constant_values=-1e6)
    x = np.concatenate([[gx[0] - 6], gx, [gx[-1] + 6]])
    y = np.concatenate([[gy[0] - 6], gy, [gy[-1] + 6]])
    polys, offs = contour_generator(x, y, pad, fill_type='OuterOffset').filled(lo, 1e9)
    res = []
    for p, o in zip(polys, offs):
        rings = [p[o[i]:o[i + 1]] for i in range(len(o) - 1)]
        rings = [r for r in rings if len(r) > 3]
        if not rings:
            continue
        g = Polygon(rings[0], [r for r in rings[1:] if Polygon(r).area > min_area]).buffer(0)
        if g.area > min_area:
            res.append(g)
    return unary_union(res) if res else Polygon()


def flood_path(lines, start, end):
    """Shortest way down the real rivers from start to end, as [[x, y], ...]."""
    import heapq
    pts, runs = [], []
    for v in lines.values():
        for g in v:
            for l in getattr(g, 'geoms', [g]):
                c = list(l.coords)
                runs.append((len(pts), len(c))); pts += c
    a = np.array(pts)
    near = {i: [] for i in range(len(a))}
    for s, n in runs:
        for i in range(s, s + n - 1):
            d = float(np.hypot(*(a[i] - a[i + 1]))); near[i].append((i + 1, d)); near[i + 1].append((i, d))
        for i in (s, s + n - 1):      # join pieces whose ends meet
            for j in np.where(np.hypot(*(a - a[i]).T) < 14)[0]:
                d = float(np.hypot(*(a[i] - a[j]))) * 3 + 1; near[i].append((int(j), d)); near[int(j)].append((i, d))
    s, e = (int(np.argmin(np.hypot(*(a - np.array(p)).T))) for p in (start, end))
    best, came, q = {s: 0}, {}, [(0, s)]
    while q:
        d, i = heapq.heappop(q)
        if i == e:
            break
        for j, w in near[i]:
            if d + w < best.get(j, 1e9):
                best[j] = d + w; came[j] = i; heapq.heappush(q, (d + w, j))
    way = [e]
    while way[-1] != s:
        way.append(came[way[-1]])
    line = LineString(a[way[::-1]]).simplify(1.2)
    return [[round(x, 1), round(y, 1)] for x, y in line.coords]


MOUNTAIN = ('M-19 13Q-12 -5 -3 -17Q0 -21 3 -17Q12 -4 20 13Q0 17 -19 13Z', 'M3 -16Q3 -6 9 0Q5 6 11 13Q17 14 20 13Q12 -4 3 -17Z')


def build(name, m):
    rnd = random.Random(7)
    proj = Proj(m['box'], m['width'])
    W, H = proj.w, proj.h
    frame = box(-8, -8, W + 8, H + 8)
    lonlat = box(m['box'][0] - 1, m['box'][1] - 1, m['box'][2] + 1, m['box'][3] + 1)
    z, gx, gy = heights(m['box'], m['zoom'], proj)
    soft = nd.gaussian_filter(z, m['smooth'])

    # Real coast, lakes and rivers
    land = unary_union([project(shape(s.shape.__geo_interface__).buffer(0).intersection(lonlat), proj)
                        for s in shapes('ne_10m_land') if shape(s.shape.__geo_interface__).intersects(lonlat)]).intersection(frame)
    land = unary_union([g.buffer(1.5).buffer(-1.5) for g in getattr(land, 'geoms', [land]) if g.area > 40])
    lakes = [project(shape(s.shape.__geo_interface__).buffer(0).intersection(lonlat), proj)
             for s in shapes('ne_10m_lakes')
             # Lakes behind modern dams (such as Lake Nasser) did not exist in ancient times.
             if s.record['featurecla'] != 'Reservoir' and shape(s.shape.__geo_interface__).intersects(lonlat)]
    lakes = [l.buffer(2).buffer(-2) for l in lakes if l.area > 60]
    if name == 'egypt':
        # Natural Earth has no Lake Qarun, so it comes from the heights: the bottom of the Faiyum hollow
        low = band(-z, gx, gy, 41, 20)
        lakes += [g for g in getattr(low, 'geoms', [low]) if box(*proj(30.3, 29.65), *proj(30.95, 29.3)).intersects(g)]
    lines = {}
    for s in shapes('ne_10m_rivers_lake_centerlines'):
        if s.record['name'] in m['rivers'] and s.shape.points:
            g = shape(s.shape.__geo_interface__)
            if g.intersects(lonlat):
                lines.setdefault(s.record['name'], []).append(project(g, proj).intersection(frame))
    river = unary_union([g for v in lines.values() for g in v])

    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">']
    o.append(f'<g id="sea"><rect width="{W}" height="{H}" fill="#4fb3d9"/></g>')
    ld = d_of(land, .9)
    o.append(f'<g id="coast"><path d="{ld}" fill="none" stroke="#8fd6ec" stroke-width="22" stroke-linejoin="round"/>'
             f'<path d="{ld}" fill="{m["land"]}" stroke="{INK}" stroke-width="5" stroke-linejoin="round"/></g>')
    o.append('<g id="heights">')
    for lo, color in m['bands']:
        g = band(soft, gx, gy, lo, m['min_area']).intersection(land)
        o.append(f'<path data-above-m="{lo}" d="{d_of(g, 1.1)}" fill="{color}"/>')
    o.append('</g>')

    # Land the flood can reach: near the river and hardly any higher than it.
    flood = None
    if m['flood']:
        mask = np.zeros(z.shape, bool)
        for g in getattr(river, 'geoms', [river]):
            n = int(g.length) + 2
            for i in range(n):
                p = g.interpolate(i / (n - 1), normalized=True)
                r, c = int(round(p.y / 2)), int(round(p.x / 2))
                if 0 <= r < mask.shape[0] and 0 <= c < mask.shape[1]:
                    mask[r, c] = True
        level = nd.minimum_filter(np.where(mask, z, 9999), 5)
        dist, idx = nd.distance_transform_edt(~mask, return_indices=True)
        rise = z - level[idx[0], idx[1]]
        yy, xx = np.meshgrid(gy, gx, indexing='ij')
        delta = yy < proj(31, 30.15)[1]
        ok = np.where(delta, (dist * 2 < 95) & (rise < 9), (dist * 2 < 34) & (rise < 14)) | (dist * 2 < 5)
        lab, _ = nd.label(nd.binary_closing(ok, iterations=2))
        keep = (lab > 0) & np.isin(lab, np.unique(lab[mask]))
        flood = band(nd.gaussian_filter(keep.astype(np.float32), 1.3), gx, gy, .5, 90).intersection(land)
        fd = d_of(flood, .9)
        o.append(f'<g id="floodplain"><path d="{fd}" fill="#7cc04b" stroke="#4d8a2c" stroke-width="3" stroke-linejoin="round"/></g>')

    # Rivers and lakes
    rd = ''.join(d_of(g, .8) for v in lines.values() for g in v)
    w = m['river']
    o.append(f'<g id="water">'
             f'<path d="{rd}" fill="none" stroke="{INK}" stroke-width="{w + 6}" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<path id="river" d="{rd}" fill="none" stroke="#3a9fd0" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<g fill="#4fb3d9" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round">'
             + ''.join(f'<path d="{d_of(l, .8)}"/>' for l in lakes) + '</g></g>')

    # Cartoon marks, each where the real land is that kind of land
    taken, marks = [], []
    keepout = unary_union([river.buffer(20), *[l.buffer(8) for l in lakes]] + ([flood.buffer(9)] if flood else []))
    def place(cond, gap, n, inside=None):
        got = []
        for _ in range(n):
            x, y = rnd.uniform(24, W - 24), rnd.uniform(24, H - 20)
            r, c = int(y / 2), int(x / 2)
            if not cond(x, y, r, c) or any((x - a) ** 2 + (y - b) ** 2 < gap ** 2 for a, b in taken):
                continue
            p = LineString([(x - 14, y), (x + 14, y)])
            if not land.contains(p) or (keepout.intersects(p) if inside is None else not inside.contains(p)):
                continue
            taken.append((x, y)); got.append((x, y))
        return sorted(got, key=lambda p: p[1])
    for x, y in place(lambda x, y, r, c: soft[r, c] > m['peak'], m['gap'] * .72, 26000 if m['dunes'] else 9000):
        s = m['glyph'] * min(1.35, .7 + soft[int(y / 2), int(x / 2)] / (m['peak'] * 3.2))
        marks.append(f'<g transform="translate({x:.0f} {y:.0f}) scale({s:.2f})"><path d="{MOUNTAIN[0]}" fill="#b97845" stroke="{INK}" stroke-width="4" stroke-linejoin="round"/><path d="{MOUNTAIN[1]}" fill="#8d5632"/></g>')
    if m['dunes']:
        for x, y in place(lambda x, y, r, c: soft[r, c] < 420 and x < proj(31.8, 27)[0], 66, 3000):
            marks.append(f'<path transform="translate({x:.0f} {y:.0f})" d="M-17 5Q-8 -8 0 -4Q8 -1 17 5M2 -3Q-1 1 1 5" fill="none" stroke="#c08a45" stroke-width="3.2" stroke-linecap="round"/>')
    if flood:
        inside = flood.difference(river.buffer(9))
        for x, y in place(lambda x, y, r, c: True, 30, 16000, inside):
            marks.append(f'<g transform="translate({x:.0f} {y:.0f}) scale(.8)"><path d="M0 10Q-2 0 1 -8" fill="none" stroke="{INK}" stroke-width="5" stroke-linecap="round"/><path d="M1 -8Q-8 -15 -12 -6M1 -8Q8 -16 13 -6M1 -8Q-1 -17 -8 -17M1 -8Q3 -17 10 -17" fill="none" stroke="#2f6b23" stroke-width="4.5" stroke-linecap="round"/></g>')
    o.append('<g id="marks">' + ''.join(marks) + '</g></svg>')

    OUT.mkdir(parents=True, exist_ok=True)
    svg = ''.join(o)
    (OUT / f'{name}.svg').write_text(svg)
    # The way the summer flood travels, from Ethiopia's mountains to the sea
    path = flood_path(lines, proj((37.25), 11.75), proj(30.4, 31.42)) if name == 'basin' else None
    # Numbers the game needs to put a real place (longitude, latitude) on the map
    info = dict(w=W, h=H, x0=proj.x0, y0=proj.y0, k=proj.k, box=m['box'])
    if path:
        info['flood'] = path
    print(name, W, H, len(svg) // 1024, 'KB', {k: sum(g.length for g in v) // 1 for k, v in lines.items()})
    return info


(OUT / 'projection.json').write_text(json.dumps({n: build(n, m) for n, m in MAPS.items()}, separators=(',', ':')))
