# Code map

Every file starts with a `TAG:` line. Search for the tag to jump to it. The game is plain JavaScript modules with nothing to build.

| Tag | File | What it does |
| --- | --- | --- |
| `PAGE` | `index.html` | The page: top bar, version button, what's new box |
| `STYLE` | `css/style.css` | All styles, in numbered sections |
| `MAIN` | `js/main.js` | Starts the game and moves between screens |
| `SCREENS` | `js/screens.js` | Title, who's playing, new player, journal |
| `CHANGELOG` | `js/changelog.js` | Every version. The first entry is the game's version |
| `CORE-PLAY` | `js/core/play.js` | Runs a chapter: the Sage, buttons, questions, turns, saving |
| `CORE-SAVE` | `js/core/store.js` | Players, games and journals, kept on the device |
| `CORE-UPDATE` | `js/core/update.js` | Tap the version to update |
| `CORE-VOICE` | `js/core/voice.js` | Reading aloud |
| `CORE-DRAG` | `js/core/drag.js` | Dragging things by finger or mouse |
| `CORE-DOM` | `js/core/dom.js` | Small helpers for building the page |
| `ART-LOAD` | `js/art/people.js` | Loads the Sage and the players, changes their faces, and places families and farmers |
| `ART-STUDIO` | `js/art/studio.js` | Moving pictures from Iz's cartoon studio |
| `ART-ICONS` | `js/art/icons.js` | Little pictures for buttons and cards |
| `ART-MAP` | `js/art/map.js` | Map board, the full-screen map with its pins, the running flood |
| `ART-VALLEY` | `js/art/valley.js` | The river, fields and huts scene |
| `ART-BOARD` | `js/art/board.js` | The playable map: tiles, huts, flood water, mud, crops |
| `ART-SHARE` | `js/art/share.js` | The food basket, hungry families and store room |
| `ART-ENDINGS` | `js/art/endings.js` | A picture for each ending |
| `ART-POTS` | `js/art/pots.js` | The soil experiment's pots |
| `CHAPTER-NILE1` | `js/chapter/nile1.js` | Chapter 1: the order of play and its `RULES` numbers |
| `RULES-ENDINGS` | `js/chapter/endings.js` | The surprise floods, and which ending a village earns |
| `DATA-NILE1` | `js/data/nile1.js` | All of chapter 1's words, at four levels |
| `DATA-LAND` | `js/data/land.js` | The tiles of each village's land, and which flood reaches them |
| `CHAPTER-NILE20` | `js/chapter/nile20.js` | 20 Years on the Nile: the order of play and its cards |
| `RULES-NILE20` | `js/chapter/rules20.js` | 20 Years on the Nile: every number, the endings, and the Sage's tips |
| `DATA-NILE20` | `js/data/nile20.js` | 20 Years on the Nile: all the words, at four levels |
| `ART-NILE20` | `js/art/nile20.js` | 20 Years on the Nile: the map with towns, boats and the pyramid |
| `DATA-FACTS` | `js/data/facts.js` | Checked facts and their sources |
| `ART-PEOPLE` | `tools/draw_people.cjs` | Draws the players into `assets/art/` |
| `ART-PACK` | `tools/pack_art.py` | Packs the studio's art into `assets/studio/` |
| `MAP-BUILD` | `tools/build_map.py` | Builds the maps into `assets/map/` |
| `MAP-RIVER` | `tools/river_line.py` | Writes the line that boats follow into `assets/map/nile.json` |
| `DOCS-BUILD` | `tools/make_docs.mjs` | Writes `CHANGELOG.md` and `docs/FACTS.md` |
| `TESTS` | `tests/play.cjs` | Plays chapter 1 and checks it |
| `TESTS-NILE20` | `tests/nile20.cjs` | Plays 20 Years on the Nile and checks its rules |

`assets/art/sage.svg` is the Wise Old Sage from Civ Iz, copied from Iz's cartoon studio.

### Art from the studio

`assets/studio/` holds the families, farmers, village child, food, basket and store rooms from the game folder "The What If Atlas" in Iz's cartoon studio, listed in its `manifest.json`. To refresh them:

1. Export the folder at size 512 with the cartoon studio skill (`studio.cjs folder`).
2. Export the food basket again with everything inside its `back` part removed, as `prop/food_basket_front`, so food can sit between the back and the front.
3. Run `python3 tools/pack_art.py EXPORT_FOLDER`.

### Art for 20 Years on the Nile

`js/art/nile20.js` has simple stand-in drawings. When the studio's graphics are packed into `assets/studio/` with these keys, they take over by themselves: `pyramid_stage_1` to `pyramid_stage_5`, `nile_town_small`, `nile_town_medium`, `nile_town_large`, `nile_boat_sail_up`, `nile_boat_sail_down`, `stone_haulers`, `bakery`, `brewery`, `grain_basket`, `granite_block`, `limestone_block`, `hippo`. Check the sizes on screen afterwards.

## Common changes

- **Change words:** `js/data/nile1.js`.
- **Make it easier or harder:** `RULES` in `js/chapter/nile1.js`.
- **Add or change an ending:** the rule in `js/chapter/endings.js`, the words in `ENDINGS` in `js/data/nile1.js`, and the picture in `js/art/endings.js`.
- **Change a village's land:** the letter grids in `js/data/land.js`.
- **Make 20 Years on the Nile easier or harder:** `RULES.stones` in `js/chapter/rules20.js`.
- **Add a page to the book:** copy the shape of `js/chapter/nile1.js` (`newGame` and `STEPS`), add its words in `js/data/`, then list it in `PAGES` in both `js/main.js` and `js/screens.js`.

## Publishing

The playable copy is a private Claude artifact holding `index.html`, `css/`, `js/` and `assets/`. After publishing a new version, set `v` in its database document `meta/latest` to the new version number, so that tapping the version finds it.
