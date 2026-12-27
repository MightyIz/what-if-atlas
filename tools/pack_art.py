#!/usr/bin/env python3
"""The What If Atlas: packs the art from Iz's cartoon studio, so it loads fast on an iPhone.
TAG: ART-PACK

Usage: python3 tools/pack_art.py EXPORT_FOLDER
EXPORT_FOLDER is the studio's game folder "The What If Atlas" at size 512, with its manifest.json.
Writes assets/studio/. Names and folders stay the same as in the studio's manifest.
- Cuts the empty space around the drawings, and leaves out animations the game does not use.
- Characters are made smaller, because they are never shown as big as 512.
- food_basket_front is the basket exported again without its back, so food can sit inside it.
Each graphic in the new manifest.json gets `cell`: the part of the frame that was kept, in that frame's pixels.
"""
import json, sys
from pathlib import Path
from PIL import Image

src, out = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'assets' / 'studio'
SMALL, SKIP, PAD = 320, {'build', 'hit', 'destroyed'}, 3
manifest = json.loads((src / 'manifest.json').read_text())
front = json.loads(json.dumps(next(g for g in manifest['graphics'] if g['key'] == 'food_basket')))
front.update(name='Food basket front', key='food_basket_front', folder='prop/food_basket_front', about='Only the front wall of the food basket, drawn over the food inside it.')
packed = []
for g in manifest['graphics'] + [front]:
    folder, F = src / g['folder'], g['frameSize']
    atlas = json.loads((folder / f"{g['key']}.json").read_text())['frames']
    sheet = Image.open(folder / f"{g['key']}.png").convert('RGBA')
    size = SMALL if g['kind'] == 'character' else F
    rows = []
    for a in g['animations']:
        if a['key'] in SKIP: continue
        boxes = [atlas[f"{a['key']}_{i}"]['frame'] for i in range(a['frames'])]
        rows.append([sheet.crop((b['x'], b['y'], b['x'] + F, b['y'] + F)).resize((size, size), Image.LANCZOS) if size != F else sheet.crop((b['x'], b['y'], b['x'] + F, b['y'] + F)) for b in boxes])
    edges = [f.getbbox() for r in rows for f in r]
    x0, y0 = (max(0, min(e[i] for e in edges) - PAD) for i in (0, 1))
    x1, y1 = (min(size, max(e[i] for e in edges) + PAD) for i in (2, 3))
    w, h = x1 - x0, y1 - y0
    sheet = Image.new('RGBA', (w * max(map(len, rows)), h * len(rows)))
    for r, frames in enumerate(rows):
        for c, f in enumerate(frames): sheet.paste(f.crop((x0, y0, x1, y1)), (c * w, r * h))
    to = out / g['folder']; to.mkdir(parents=True, exist_ok=True)
    sheet.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(to / f"{g['key']}.png", optimize=True)
    packed.append({'name': g['name'], 'key': g['key'], 'kind': g['kind'], 'about': g['about'], 'folder': g['folder'], 'frameSize': size, 'anchor': g['anchor'],
                   'cell': {'x': x0, 'y': y0, 'w': w, 'h': h}, 'sheet': {'w': sheet.width, 'h': sheet.height},
                   'animations': [{k: a[k] for k in ('key', 'frames', 'fps', 'loop')} for a in g['animations'] if a['key'] not in SKIP]})
    print(g['key'], sheet.size, (to / f"{g['key']}.png").stat().st_size // 1024, 'KB')
(out / 'manifest.json').write_text(json.dumps({'game': manifest['game'], 'made': manifest['made'], 'studio': manifest['studio'], 'graphics': packed}, indent=1) + '\n')
