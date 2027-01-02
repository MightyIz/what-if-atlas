# The What If Atlas

Read `PLAN.md` before designing or building anything. It separates what Iz decided from what was only suggested. Treat a suggestion as open until Iz says yes, then move it to "Decided" with the date.

## Decided

- This is a completely separate game from Civ Iz. Do not change Civ Iz from here.
- Versions use the form v01.xxxx, so the first one is v01.0001. (2026-12-27)
- The version shows on the upper part of the screen, and tapping it updates the game. (2026-12-27)
- Push every update to the GitHub repository. (2026-12-27)
- GitHub is the main copy, and the repository is also backed up to Google Drive in `_____AI/The What If Atlas`. (2026-12-27)
- Keep the changelog up to date with every change. (2026-12-27)
- Keep all code clearly labeled, tagged and organized, so the game can move easily into a code session if it gets too big. (2026-12-27)
- Art is drawn new in Iz's cartoon studio, except the Wise Old Sage, who is reused from Civ Iz. (2026-12-27)
- Every change that Iz can see gets a new version, and changelog entries are in plain words. (2026-12-27)
- The version sits at the top left of the main screen. (2026-12-27)
- Maps use real geography, drawn as cartoon terrain. (2026-12-27)
- Building houses, the flood, the mud and planting crops are played on a tile map in the style of Civilization Revolution. Keep every diagram and all the content, and cut from each diagram back to the map. (2026-12-27)
- Choosing a place is one full-screen map with town names. Tapping a town highlights it and opens its card, and tapping another swaps the card. (2026-12-27)
- Players can drag a hut to a new spot while they are building. (2026-12-27)
- Show people, not just huts. New families arrive as people. (2026-12-27)
- Food is shared by dragging each piece out of a big basket to a family or the store room. (2026-12-27)
- The level of the flood, such as "weak", is in bold when the Sage tells it. (2027-01-02)
- Food never has a person's face. (2027-01-02)
- A wheat total on the map grows with each field that is cut. Fish are kept in their own net, apart from the wheat. (2027-01-02)
- Fishing at the Faiyum lake is a boat game: a big flood means more water and more fish, a small flood means less water, a slower boat and few fish. (2027-01-02)
- The side view of the flood has a moving river. (2026-12-27)
- New graphics are requested from Iz's cartoon studio with a list Iz can copy and paste. (2026-12-27)
- Replay value comes from endings to collect, shown in the journal, and floods that change from game to game. (2026-12-28)
- The repository is public, so children can open the game on their tablets through GitHub Pages. This replaces the decision of 2026-12-27 to keep it private. (2027-01-02)
- Design and test for iPhone and iPad: touch first, 44px targets. (2026-12-27)
- Check every historical, geographic and scientific fact against a reliable source before it goes in the game, and record the source. The facts in `PLAN.md` have not been checked. (2026-12-27)
- "20 Years on the Nile" is a second page of the book. Its first version is for one player with one pyramid. Playing together and more pyramids wait until Iz has tried it. (2026-12-29)
- Show how to say every name, hard word and Egyptian word. (2026-12-29)
- The game has an encyclopedia: tapping a tool or item that was discovered shows what it is. Entries are in `js/data/words.js`. (2026-12-29)
- One Google Sheet, "The What If Atlas Encyclopedia" in the Drive folder, has a row for each entry. Keep it and the game the same with `tools/words_sheet.mjs`. (2026-12-29)
- Iz's notes pencil is on every screen and sends each note to Claude instantly. Keep it a separate piece in `js/notes/`, because it will become a skill for other projects. (2026-12-30)
- The Sage flashes and blinks each time he starts to talk. (2026-12-30)
- Show a Back button most of the time, because children tap ahead by accident. How it works is in `docs/CODE.md`. (2026-12-30)
- A bouncy finger points at the button to tap on certain parts, such as Build on the map: add the class `finger`. Never point it at the answer to a choice or question. (2026-12-30)
- The side view of the river rising and falling fills the screen above the Sage, and the water has a long way to move. (2026-12-30)
- Dates can be tapped, and open a timeline that shows how many years ago something happened. The game writes BCE, not BC. Text that goes through `rich()` gets this by itself. (2026-12-30)
- The year in the story is at the top of every map, and a tap opens the timeline: `yearSign()` in `js/core/words.js`. (2026-12-31)
- Your Egypt is a list of cards, one for each topic. Flipping a card shows Real Egypt with a picture of an Egyptian family. The players' own characters stand at the top. Keep the links to sources. (2026-12-30)
- Every chapter includes arts, science, history and geography. Mark each step with `teaches`, and `npm test` checks that no subject is missing. (2026-12-31)
- Every game has Fact Bombs (fun facts, concepts, complex history) and Big Picture pops (how and why it fits into modern day). (2026-12-31)
- A Fact Bomb comes in with a comic cutscene: a bomb goes BOOM like a firework in front of a crowd of Egyptians who yell "Yeah!", with a giant title. There are several, so each Fact Bomb gets a different one, and then the regular Fact Bomb opens. Serious ones, such as forced work or war, open quietly without it: `quiet: true` in `js/data/pops.js`. (2027-01-02)
- The Nile has eight chapters, listed in `docs/NILE_STORY.md`, and 20 Years on the Nile is The Builders. The Two Lands is chapter 2: Iz approved its design (soldiers are one choice, with a cost, and no fight is ever shown). (2026-12-31)
- Follow `docs/STORY_GUIDE.md` for every What If story and game, not only the Nile. Iz asked for the guidelines; parts not marked **Iz** are still suggestions. (2026-12-31)
- At-home projects live in the Hands On folder, on "Who's playing?". It is open to everyone and is not attached to stars. Each project has a page to print (`npm run pages`). Words are in `js/data/handson.js`. (2027-01-02)
- A scientist character pops up for the science parts, in place of the Sage: `s.host('scientist')` and `lab()`. (2026-12-30)
- Keep personal details about real children out of this repository, including names, ages and journal entries. (2026-12-27)

## Working on the code

- Start with `docs/CODE.md`. Every file has a `TAG:` at the top, and that page lists them all.
- For each change Iz can see, add an entry at the top of `js/changelog.js`, run `npm run docs`, then `npm test`.
- The plan for the Nile chapters is `docs/NILE_STORY.md`. The design of chapter 2 is `docs/TWO_LANDS.md`. After changing any of these or the Story Guide, run `node tools/plan_files.cjs OUT_FOLDER` and give Iz the new .txt and .pdf files.
- New facts go in `js/data/facts.js` with a source before they go in the game.
