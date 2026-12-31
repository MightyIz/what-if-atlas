#!/usr/bin/env python3
"""The What If Atlas: gets the studio's saved graphics ready to export.
TAG: ART-COLORS

Usage: python3 tools/studio_colors.py GRAPHICS.txt READY.txt
GRAPHICS.txt is the studio's `graphics` collection, one JSON record per line. Export the game folder from READY.txt.
- Some drawings name a color that was never saved with them, and the studio paints those parts gray. FILL gives them
  the color from their "about" line. It only fills gaps, so a color saved in the studio always wins.
- Khufu's cream crown is so close to a light skin color that the studio tints it brown. SWAP makes it a cleaner white.
- Leaves out drawings in SKIP, for graphics that are in the game folder twice.
- Adds "Food basket front": the food basket without its back, so food can sit inside it.
Nothing is changed in the studio itself.
"""
import json, re, sys

GAME = 'The What If Atlas'
FILL = {
    'Baker': {'sash': '#3f7fc4', 'tray': '#b98650', 'bread': '#e2a24a'},
    'Brewer': {'sash': '#4f9d8c', 'clay': '#cf7442', 'claydark': '#a9552c', 'brew': '#ecb64e'},
    'Pharaoh Khufu': {'collar': '#f2b93b', 'beads': '#2f9fc4', 'kilt': '#fbf8f6', 'sandals': '#c98a4a', 'beard': '#4a3324'},
    'Surprise: Dry year': {'heat': '#ff9f1c'},
    'Scientist full body': {'boots': '#c98a4a', 'glasses': '#e8553a', 'mud': '#8a5a32'},
}
SWAP = {'Pharaoh Khufu': {'crown': ('#f6f2e6', '#fbf9f6')}}

SKIP = {
    'gcmy83ot1m5rln': 'Granite quarry with a crane and a metal saw. The newer one has a lever and pounding stones',
    'gcmy86crwm1vmu': 'Baker in a modern chef hat and shoes. The first one is dressed for ancient Egypt',
    'gcmy86ecwjn69r': 'Brewer in a modern cap and shoes. The first one is dressed for ancient Egypt',
    'gcmy86bekykl36': 'Khufu without the talk, happy and worried animations that the story uses',
    'gcmyad68e2o1yi': 'Scientist full body, first try. Iz made a newer one on 2026-12-31',
    'gcmyad7uxywqna': 'Scientist head and shoulders, first try. Iz made a newer one on 2026-12-31',
    'gcmyad98no7bd8': 'Science kit, first try. Iz made a newer one on 2026-12-31',
}

out = []
for line in open(sys.argv[1]):
    try: r = json.loads(line)
    except ValueError: continue
    d = r.get('data') or {}
    if r.get('id') in SKIP: continue
    if d.get('project') == GAME:
        colors = d.setdefault('colors', {})
        for slot, c in FILL.get(d['name'], {}).items(): colors.setdefault(slot, c)
        for slot, (was, now) in SWAP.get(d['name'], {}).items():
            if colors.get(slot) == was: colors[slot] = now
        gaps = set(re.findall(r'\{\{\s*([\w-]+)\s*\}\}', d.get('svg', ''))) - set(colors)
        if gaps: print('No color for', d['name'], sorted(gaps))
        if d['name'] == 'Food basket':
            f = json.loads(line); b = f['data']; f['id'] += 'front'
            svg, n = re.subn(r'(<g data-part="back"[^>]*>).*?</g>(?=\s*<g data-part)', r'\1</g>', b['svg'], count=1, flags=re.S)
            if not n: sys.exit('The food basket has no back part any more')
            b.update(name='Food basket front', svg=svg, about='Only the front wall of the food basket, drawn over the food inside it.')
            out.append(json.dumps(f))
    out.append(json.dumps(r))
open(sys.argv[2], 'w').write('\n'.join(out) + '\n')
