#!/usr/bin/env python3
"""
The What If Atlas: the line that boats follow on the map of Egypt.
TAG: MAP-RIVER
Reads the real river already drawn in assets/map/egypt.svg (see docs/MAPS.md) and writes
assets/map/nile.json: points from south to north, down the eastern branch of the delta.
Usage: python3 tools/river_line.py      Run it again after tools/build_map.py.
"""
import json, math, pathlib, re
MAP = pathlib.Path(__file__).resolve().parent.parent / 'assets/map'
d = re.search(r'<path id="river" d="([^"]+)"', (MAP / 'egypt.svg').read_text()).group(1)
runs = []
for part in d.split('M')[1:]:
    pts = []
    for cmd, nums in re.findall(r'([LQ]?)([^LQ]+)', part):
        n = [float(x) for x in nums.split()]
        pts += [n[i + 2:i + 4] for i in range(0, len(n), 4)] if cmd == 'Q' else [n[i:i + 2] for i in range(0, len(n), 2)]
    runs.append(pts)
at = lambda x, y: next(r for r in runs if math.dist(r[0], (x, y)) < 3)
line = at(877.1, 1736.8) + at(1118.9, 1388.1) + at(979, 235.7)[::-1]
(MAP / 'nile.json').write_text(json.dumps([[round(x), round(y)] for x, y in line], separators=(',', ':')))
print(len(line), 'points')
