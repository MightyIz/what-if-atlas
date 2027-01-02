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
| `CORE-WORDS` | `js/core/words.js` | Tappable words, how to say them, and the encyclopedia |
| `CORE-DATES` | `js/core/dates.js` | Finds the dates in the game's text and draws the timeline that a tap opens |
| `CORE-FLIPCARDS` | `js/core/flipcards.js` | The cards that flip from Your Egypt to Real Egypt, with the links to sources |
| `CORE-POPS` | `js/core/pops.js` | Shows Fact Bombs and Big Pictures, and their pages in the journal |
| `ART-BOMBS` | `js/art/bombscenes.js` | The cutscenes that bring in a Fact Bomb, and whose turn it is |
| `DATA-POPS` | `js/data/pops.js` | The words of every Fact Bomb and Big Picture, at four levels |
| `CORE-DOM` | `js/core/dom.js` | Small helpers for building the page |
| `LOAD` | `js/core/load.js` | Gets files on a weak signal. Hides a picture that fails, and tries again |
| `NOTES` | `js/notes/notes.js` | Iz's pencil: project notes that go straight to Claude. A separate piece that imports nothing from the game |
| `NOTES-STYLE` | `js/notes/notes.css` | How the pencil and its box look |
| `ART-LOAD` | `js/art/people.js` | Loads the Sage and the players, changes their faces, and places families and farmers |
| `ART-STUDIO` | `js/art/studio.js` | Moving pictures from Iz's cartoon studio |
| `ART-ICONS` | `js/art/icons.js` | Little pictures for buttons and cards |
| `ART-MAP` | `js/art/map.js` | Map board, the full-screen map with its pins, the running flood |
| `ART-VALLEY` | `js/art/valley.js` | The river, fields and huts scene |
| `ART-BOARD` | `js/art/board.js` | The playable map: tiles, huts, flood water, mud, crops |
| `ART-FISHING` | `js/art/fishing.js` | The fishing game on the Faiyum lake. The flood sets the water, the sandbanks and the boat's speed |
| `ART-SHARE` | `js/art/share.js` | The food basket, hungry families and store room |
| `ART-ENDINGS` | `js/art/endings.js` | A picture for each ending |
| `ART-POTPAINT` | `js/art/potpaint.js` | The clay pot players shape, bake and paint, the stone block for a pyramid crew's mark, and their tools |
| `ART-MUSIC` | `js/art/music.js` | The harvest song: the beat board, the sounds and the button that plays it |
| `ART-POTS` | `js/art/pots.js` | The soil experiment's pots |
| `CHAPTER-NILE1` | `js/chapter/nile1.js` | Chapter 1: the order of play and its `RULES` numbers |
| `RULES-ENDINGS` | `js/chapter/endings.js` | The surprise floods, and which ending a village earns |
| `DATA-NILE1` | `js/data/nile1.js` | All of chapter 1's words, at four levels |
| `DATA-LAND` | `js/data/land.js` | The tiles of each village's land, and which flood reaches them |
| `CHAPTER-LANDS2` | `js/chapter/lands2.js` | Chapter 2, The Two Lands: the order of play |
| `RULES-LANDS2` | `js/chapter/rules2.js` | Chapter 2: every number, the towns, the promises and the endings |
| `DATA-LANDS2` | `js/data/lands2.js` | Chapter 2: all the words, at four levels |
| `ART-LANDS2` | `js/art/lands2.js` | Chapter 2: the river map, the towns, the papyrus test, the name sign, the palette and the endings |
| `CHAPTER-NILE20` | `js/chapter/nile20.js` | 20 Years on the Nile: the order of play and its cards |
| `RULES-NILE20` | `js/chapter/rules20.js` | 20 Years on the Nile: every number, the endings, and the Sage's tips |
| `DATA-NILE20` | `js/data/nile20.js` | 20 Years on the Nile: all the words, at four levels |
| `ART-PYRAMID` | `js/art/pyramid.js` | 20 Years on the Nile: the pyramid at its real size, drawn in meters, with zoom |
| `ART-NILE20` | `js/art/nile20.js` | 20 Years on the Nile: the map with towns, boats and the pyramid |
| `DATA-FACTS` | `js/data/facts.js` | Checked facts and their sources |
| `DATA-DATES` | `js/data/dates.js` | What BCE and CE mean, and the landmarks on the timeline |
| `DATA-WORDS` | `js/data/words.js` | Every encyclopedia page: how to say it, what it is, its picture and facts |
| `ART-PEOPLE` | `tools/draw_people.cjs` | Draws the players into `assets/art/` |
| `ART-FISH` | `tools/draw_fish.cjs` | Draws the plain Nile fish that stands in for the studio's fish |
| `ART-PACK` | `tools/pack_art.py` | Packs the studio's art into `assets/studio/` |
| `MAP-BUILD` | `tools/build_map.py` | Builds the maps into `assets/map/` |
| `MAP-RIVER` | `tools/river_line.py` | Writes the line that boats follow into `assets/map/nile.json` |
| `DOCS-BUILD` | `tools/make_docs.mjs` | Writes `CHANGELOG.md` and `docs/FACTS.md` |
| `WORDS-SHEET` | `tools/words_sheet.mjs` | Fills or compares the encyclopedia's Google Sheet |
| `PLAN-FILES` | `tools/plan_files.cjs` | Turns the Nile plan, the Two Lands design and the Story Guide (`docs/`) into .txt and .pdf files for Iz |
| `TESTS-LOAD` | `tests/load.cjs` | Plays the start of the game on a bad connection |
| `TESTS-YEAR` | `tests/year.cjs` | Checks the year at the top of a map, for the other tests |
| `HANDSON` | `js/handson.js` | The Hands On folder: the list of projects, and a page for each |
| `DATA-HANDSON` | `js/data/handson.js` | Every project's words. Used by the folder and by the pages to print |
| `HANDSON-PAGES` | `tools/handson_pages.cjs` | Makes the pages to print (`npm run pages`) in `assets/handson/` |
| `TESTS-HANDSON` | `tests/handson.cjs` | Checks the Hands On folder and its pages to print |
| `TESTS-WORDS` | `tests/words.cjs` | Checks the words and the encyclopedia |
| `TESTS-NOTES` | `tests/notes.cjs` | Checks the pencil, with a stand-in for Claude |
| `TESTS-BACK` | `tests/back.cjs` | Goes back and forth after every step of both games |
| `TESTS-BOMBS` | `tests/bombs.cjs` | Plays every Fact Bomb cutscene on five screen sizes |
| `TESTS` | `tests/play.cjs` | Plays chapter 1 and checks it |
| `TESTS-LANDS2` | `tests/lands2.cjs` | Plays The Two Lands and checks its rules |
| `TESTS-NILE20` | `tests/nile20.cjs` | Plays 20 Years on the Nile and checks its rules |

`assets/art/sage.svg` is the Wise Old Sage from Civ Iz, copied from Iz's cartoon studio.

### Art from the studio

`assets/studio/` holds the people, buildings, boats and food from the game folder "The What If Atlas" in Iz's cartoon studio, listed in its `manifest.json`. To refresh them:

1. Save the studio's collections, then run `python3 tools/studio_colors.py graphics.txt ready.txt`. It fills in colors that were not saved with a drawing, picks which one to use when a graphic is in the folder twice (`SKIP`), and adds the front of the food basket on its own, so food can sit inside it.
2. Export the folder from `ready.txt` at size 512 with the cartoon studio skill (`studio.cjs folder`).
3. Run `python3 tools/pack_art.py EXPORT_FOLDER`. Art in its `LATER` list is ready in the studio but has no place in the game yet. Then run `node tools/draw_fish.cjs`, because the studio's fish has a person's face and Iz does not want it as food. Leave this out once the studio's fish is redrawn.

Where the animals stand: `RIVER_LIFE` in `js/art/board.js` for chapter 1, and `ANIMALS` in `js/art/nile20.js`. The framed pictures for big moments in 20 Years on the Nile are `postcard` in `js/chapter/nile20.js`.

### Art for 20 Years on the Nile

The jobs each graphic does are in `STUDIO` in `js/art/nile20.js`. The town cards' pictures are in `townScene`, and the surprise visitors are in `surprise` in `js/chapter/nile20.js`.

## Common changes

- **Add or change an encyclopedia page:** `js/data/words.js`. Any new name in the game needs a page there, or `npm test` fails. Text on screen goes through `rich()` in `js/core/words.js`, which makes the words tappable.
- **Bring in edits from Iz's Google Sheet:** download it as CSV and run `node tools/words_sheet.mjs --compare FILE`. Check any new fact first and add its source. Then update `js/data/words.js`, and the sheet if the wording changed on the way.
- **Make words bold:** put them between stars, such as `A *weak* flood`. The level of a flood is always bold. This works in text that goes through `rich()`.
- **Change words:** `js/data/nile1.js`.
- **Make it easier or harder:** `RULES` in `js/chapter/nile1.js`.
- **Add or change an ending:** the rule in `js/chapter/endings.js`, the words in `ENDINGS` in `js/data/nile1.js`, and the picture in `js/art/endings.js`.
- **Change a village's land:** the letter grids in `js/data/land.js`.
- **Make 20 Years on the Nile easier or harder:** `RULES.stones` in `js/chapter/rules20.js`.
- **Change the practice year:** `LEARN` (one step at a time) and `HOWTO` (the ? card) in `js/data/nile20.js`. The steps run in `plan` in `js/chapter/nile20.js`.
- **Change a picture in The Two Lands:** `FROM_STUDIO` in `js/art/icons.js` says which studio graphic a short name such as `wine` or `crowns` shows, everywhere in the game. The boats are in `STUDIO`, the endings in `SCENES` and the leaders in `townView`, all in `js/art/lands2.js`.
- **Endings of chapter 2** are saved in a player's `endings2`, and chapter 1's in `endings`. Both shelves are listed in `SHELVES` in `js/screens.js`.
- **Add a Fact Bomb or a Big Picture:** the rules for writing them are in `docs/STORY_GUIDE.md`. Put the fact and its source in `js/data/facts.js` and the words in `js/data/pops.js`. In chapter 1, call `bomb(s, id)` or `bigPicture(s, id)` in `js/chapter/nile1.js`. In 20 Years on the Nile, add a line to `POPS` in `js/chapter/nile20.js` that says when it fits.
- **Add a Fact Bomb cutscene:** a line in `SCENES` in `js/art/bombscenes.js`, and its moves in section 17B of `css/style.css`. `bomb()` picks the next scene by itself. Give a scene `only` if it shows something that did not exist yet in the other stories, such as a pyramid.
- **Change the goals or lessons in 20 Years on the Nile:** `GOALS` and `LESSONS` in `js/data/nile20.js`. `goals` in `js/chapter/rules20.js` counts them.
- **Add a page to the book:** copy the shape of `js/chapter/nile1.js` (`newGame` and `STEPS`), add its words in `js/data/`, mark its steps with `teaches` so that arts, science, history and geography are all there, then list it in `PAGES` in both `js/main.js` and `js/screens.js`.

## The Back button

Back lives in `js/core/play.js`. It replays the step from its start with the answers given so far, and stops at the last one. So in a chapter:

- Everything the player does goes through `s.next`, `s.pick`, `s.ask` or `s.turn(live, redo)`. A plain `new Promise` that waits for a tap breaks Back.
- `live(before)` returns the answer, and starts from `before` when the player came back. `redo(answer)` must do the same thing at once.
- A step marked `keep: true` writes in the players' journals, so Back stops there.
- A question's star needs `s.miss` and `s.fresh`, so going back cannot earn it.

## Publishing

The playable copy is a private Claude artifact holding `index.html`, `css/`, `js/` and `assets/`. After publishing a new version, set `v` in its database document `meta/latest` to the new version number, so that tapping the version finds it.

## Project notes

Iz's pencil saves each note in the artifact's database at `notes/<id>` and sends it to Claude as a comment in the same tap. What goes with a note is set in `whereNow` in `js/main.js`; players' names are taken out there.

The artifact must declare `comments` with `customAnchors`, and `db` with the rule `{path: "notes", read: "owner", write: "owner"}`. The chat that answers must be watching the artifact. For each note, that chat:

1. Sets `status` to `working` in `notes/<id>`.
2. Makes the change as a new version, or sets `status` to `question` with a short `reply` and asks Iz in the chat.
3. Sets `status` to `done` with `version`, and resolves the comment.

Only one chat answers notes. Updating the artifact makes any chat start watching it, so every other chat that updates the game must stop watching afterwards (`unwatch`), or two chats act on one note.

Notes are private. Never copy one that names a child into this repository.
