#!/usr/bin/env python3
"""The What If Atlas: packs the art from Iz's cartoon studio, so it loads fast on an iPhone.
TAG: ART-PACK

Usage: python3 tools/pack_art.py EXPORT_FOLDER
EXPORT_FOLDER is the studio's game folder "The What If Atlas" at size 512, with its manifest.json.
Writes assets/studio/. Names and folders stay the same as in the studio's manifest.
- Cuts the empty space around the drawings, and leaves out animations the game does not use.
- SIZES makes pictures smaller when they are never shown as big as 512. An iPhone has to hold every sheet in memory.
- UNUSED lists moves of one graphic that are left out. Take a move off that list, and pack again, to use it.
- LATER holds art that is ready in the studio but has no place in the game yet, so it is not packed.
- food_basket_front comes from tools/studio_colors.py, which must run before the export.
Each graphic in the new manifest.json gets `cell`: the part of the frame that was kept, in that frame's pixels.
And `still`: the part of the first picture that has art in it, inside the cell, for small icons.
"""
import json, sys
from pathlib import Path
from PIL import Image

src, out = Path(sys.argv[1]), Path(__file__).resolve().parent.parent / 'assets' / 'studio'
SKIP, PAD = {'build', 'hit', 'destroyed'}, 3
LATER = set()
UNUSED = {'hands_on_folder': {'idle', 'close'}, 'king_narmer_red_crown': {'walk', 'point', 'cheer', 'think'}, 'king_narmer_white_crown': {'walk'}, 'soldier': {'walk', 'standtall'},
          'northern_town_leader': {'nod', 'welcome'}, 'southern_town_leader': {'nod', 'welcome'}}   # chapter 2's people: moves the game has no moment for yet
SIZES = [('hands_on_folder', 320), ('seed_pots', 320), ('clay_boat', 320), ('ramp_and_block', 320), ('ending_', 400), ('surprise_', 320), ('gold_star', 256), ('two_paper_cups_test', 320), ('pyramid_', 400), ('nile_town_', 256), ('nile_boat_', 320), ('bakery', 256), ('brewery', 256), ('granite_quarry', 256), ('grain_basket', 160), ('science_kit', 256), ('bread', 160), ('beer_jar', 160), ('granite_block', 160), ('limestone_block', 160),
         ('ivory', 160), ('ebony', 160), ('incense', 160), ('wine_jar', 160), ('oil_jar', 160), ('copper', 160), ('cedar_wood', 160), ('papyrus_sheet', 256), ('the_two_crowns', 256), ('stone_palette', 256)]
def size_of(g):
    return next((s for k, s in SIZES if g['key'].startswith(k)), 320 if g['kind'] == 'character' else g['frameSize'])
manifest = json.loads((src / 'manifest.json').read_text())
packed = []
for g in manifest['graphics']:
    if g['key'] in LATER: continue
    folder, F = src / g['folder'], g['frameSize']
    atlas = json.loads((folder / f"{g['key']}.json").read_text())['frames']
    sheet = Image.open(folder / f"{g['key']}.png").convert('RGBA')
    size = size_of(g)
    rows = []
    for a in g['animations']:
        if a['key'] in SKIP | UNUSED.get(g['key'], set()): continue
        boxes = [atlas[f"{a['key']}_{i}"]['frame'] for i in range(a['frames'])]
        rows.append([sheet.crop((b['x'], b['y'], b['x'] + F, b['y'] + F)).resize((size, size), Image.LANCZOS) if size != F else sheet.crop((b['x'], b['y'], b['x'] + F, b['y'] + F)) for b in boxes])
    edges = [b for r in rows for f in r if (b := f.getbbox())]          # the scientist's pop starts from an empty picture
    still = rows[0][0].getbbox()
    x0, y0 = (max(0, min(e[i] for e in edges) - PAD) for i in (0, 1))
    x1, y1 = (min(size, max(e[i] for e in edges) + PAD) for i in (2, 3))
    w, h = x1 - x0, y1 - y0
    sheet = Image.new('RGBA', (w * max(map(len, rows)), h * len(rows)))
    for r, frames in enumerate(rows):
        for c, f in enumerate(frames): sheet.paste(f.crop((x0, y0, x1, y1)), (c * w, r * h))
    to = out / g['folder']; to.mkdir(parents=True, exist_ok=True)
    sheet.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(to / f"{g['key']}.png", optimize=True)
    packed.append({'name': g['name'], 'key': g['key'], 'kind': g['kind'], 'about': g['about'], 'folder': g['folder'], 'frameSize': size, 'anchor': g['anchor'],
                   'still': dict(zip('xywh', (still[0] - x0, still[1] - y0, still[2] - still[0], still[3] - still[1]))),
                   'cell': {'x': x0, 'y': y0, 'w': w, 'h': h}, 'sheet': {'w': sheet.width, 'h': sheet.height},
                   'animations': [{k: a[k] for k in ('key', 'frames', 'fps', 'loop')} for a in g['animations'] if a['key'] not in SKIP | UNUSED.get(g['key'], set())]})
    print(g['key'], sheet.size, (to / f"{g['key']}.png").stat().st_size // 1024, 'KB')
(out / 'manifest.json').write_text(json.dumps({'game': manifest['game'], 'made': manifest['made'], 'studio': manifest['studio'], 'graphics': packed}, indent=1) + '\n')
