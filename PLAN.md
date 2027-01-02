# The What If Atlas: game plan

Written 2026-12-27 from the brainstorm in the Civ Iz project.

- **Decided** is what Iz said.
- **Suggested** is what Claude proposed. Iz has seen these ideas but has not approved them.
- **Open** lists the questions Iz was asked, and whether each is answered.

## Decided

| Topic | Iz's decision |
| --- | --- |
| Name | The What If Atlas |
| Separate game | Completely separate from Civ Iz, with its own project and repository |
| Subjects | Arts, science, history and geography, all four in every chapter (arts added 2026-12-31) |
| Changing history | Players can change history, then compare it with what really happened |
| People | Leaders of all kinds, not just rulers |
| Civil rights | A scenario on the spread of the civil rights movement, and others like it |
| Modes | Both solo and playing together |
| Device | One shared device |
| Sitting | About 20 minutes, maybe longer once everything works |
| Money | Iz may want to monetize it at some point |
| First build | The Nile, chapter 1 only: settle, farm the flood soil, do the experiment, compare the two timelines. Children try it before more is made (2026-12-27) |
| Chapter 1 contents | The flood soil experiment, the two timelines, a short journal and Sage questions, at all four levels: ages 6, 8, 10 and 12. Place cards, the passport, the mystery and the other experiments wait for later (2026-12-27) |
| Code | A fresh start. Small useful parts of Civ Iz, such as tap to update, can be copied in, but the two games never share code (2026-12-27) |
| Art | Reuse the Wise Old Sage from Civ Iz as the host of the book. The Nile, its people and the maps are drawn new in Iz's cartoon studio (2026-12-27) |
| Maps | Use the real map for the terrain, drawn as a cartoon, so players get an idea of the real place (2026-12-27) |
| Playable map | Building houses, the flood, the mud and planting crops all happen on a playable map in the style of Civilization Revolution. Players choose where each house goes, hills included. Every diagram stays, and the game cuts from it back to the map. Keep all the content, and keep the map fun (2026-12-27) |
| Choosing a town | One map fills the whole screen, with town names. Tapping a town highlights it and pulls up its card. Tapping another closes that card and opens the new one, with no extra button to press (2026-12-27) |
| Moving huts | Players can drag a hut to a new location while building, because children change their minds (2026-12-27) |
| People | Adding families shows people, not just huts (2026-12-27) |
| Sharing food | A food basket in the middle of the screen. Players drag each piece of food out of it to a store room or a family (2026-12-27) |
| River | The side view of the flood has an animated river (2026-12-27) |
| New graphics | Claude writes a request to copy and paste, and Iz makes the graphics in the studio (2026-12-27) |
| Replay value | Endings to collect, shown on a journal page, and surprise floods that change from game to game (2026-12-28) |
| Hard words | Show how to say every name, hard word and Egyptian word, like in Global Gumshoes (2026-12-29) |
| Encyclopedia | Tapping a tool or item that was discovered brings up what it is. One Google Sheet holds every entry (2026-12-29) |
| Project notes | A button on every screen opens a text box for project changes, and each note goes to Claude instantly. Notes can also be copied as text to paste into the chat. It becomes a skill for other projects after Iz has used it for a few days (2026-12-30) |
| Back button | A Back button most of the time, because children click forward by accident (2026-12-30) |
| Bouncy finger | A bouncy pointing finger on certain parts, such as Build on the map (2026-12-30) |
| River picture | The river rising and falling is shown big on the screen, not small and wide (2026-12-30) |
| Dates | Tapping a date opens a timeline that shows how many years ago it was, and teaches BCE (2026-12-30) |
| Your Egypt, Real Egypt | A list of cards, one for each topic. Flipping one shows Real Egypt with an Egyptian family. Iz loves the links to sources (2026-12-30) |
| Scientist | A scientist character who pops up for the science parts. In the game since v01.0023, with Iz's studio art (2026-12-30) |
| Sage gets attention | The Sage flashes or blinks each time he starts to talk, so children look at him for messages (2026-12-30) |
| Versions | v01.xxxx, shown on the upper part of the screen. Tapping it updates the game (2026-12-27) |
| Updates | Every update is pushed to the GitHub repository and written in the changelog (2026-12-27) |
| Screens | iPhone and iPad, touch first (2026-12-27) |
| 20 Years on the Nile | A new game mode: 20 years to grow the population, build bakeries, breweries and a pyramid, found towns, and ship food and people up and down the Nile. The first version has three towns, one pyramid, surprise years and new towns to found. Playing together and more pyramids wait until Iz has tried it (2026-12-29) |
| Fact Bombs | Pops with fun facts, concepts and even complex parts of the history, in every game, chapter 1 included (2026-12-31). Each comes in with a different exploding cutscene and a cheering crowd (2027-01-02) |
| Big Picture | Pops that tell how and why an event or idea fits into modern day, in every game, chapter 1 included (2026-12-31) |
| Story guidelines | One set of guidelines for creating every What If story and game, not only the Nile: `docs/STORY_GUIDE.md`. Its details are suggestions until Iz approves them (2026-12-31) |
| The Nile saga | Eight chapters: The River, The Two Lands, The Builders (20 Years on the Nile), The Voyage to Punt, The Great Peace, The Kings from the South, The Queen, and The River Today. The Two Lands came first, and is in the game as v01.0028. See `docs/NILE_STORY.md` (2026-12-31) |
| Hands On folder | At-home projects have their own folder, open to everyone and not attached to stars (2027-01-02) |
| Tutorials | Clearer tutorials, starting with 20 Years on the Nile (2026-12-31) |
| Working rules | The rules in `CLAUDE.md` all apply, including checking every fact and keeping real children's details out (2026-12-27) |
| Backup | GitHub is the main copy, and the repository is also backed up to Google Drive in `_____AI/The What If Atlas` (2026-12-27) |
| Code organization | All code is clearly labeled, tagged and organized, so the game can move easily into a code session if it gets too big (2026-12-27) |

The game is for ages 6 to 12.

Iz's starting idea was to teach geography and history together, perhaps with historic scenarios in real geography.

## Built

v01.0001 (2026-12-27) is chapter 1 of the Nile. These parts were Claude's choices and are open for Iz to change:

- three floods in a set order (good, very high, low); at level 12 the last two can swap. Replaced in v01.0009
- three village places, each with its own strength, and an open desert that sends you back to the river
- one "big idea" that changes history: dig a ditch, move to high ground, or share with neighbors
- the "Who's playing?" screen, up to four players, and a job for each turn
- saves and journals stay on the device

v01.0002 (2026-12-27) added the playable map. These parts were also Claude's choices:

- each village's land is 7 by 8 tiles, and faces the way the real place does
- any flood washes away huts it reaches, and players build them again for free. Saved food is lost in proportion, up to half
- each family plants two fields. A muddy field gives 2 baskets, and two dry fields give 1
- huts in the desert mean 1 or 2 fewer fields planted each year
- players tap the wheat to harvest it

v01.0009 (2026-12-28) added endings and surprise floods. These parts were also Claude's choices:

- the 8 endings, their names, and what earns each one (`js/chapter/endings.js`)
- a player's first game has a good flood first, then a very high and a low one in either order. After that the floods can come in any mix, but never the same three as the game before
- endings not found yet show a shadow and a "What if" clue

v01.0010 (2026-12-29) added 20 Years on the Nile. These parts were Claude's choices:

- the player is King Khufu's vizier, and each year is one turn: the flood, sometimes a surprise, planning, then everyone eats and builds
- the first towns are Memphis, Abydos and Elephantine. Bubastis, Hermopolis, Coptos and Edfu can be founded, and each has its own gift
- one bakery and one brewery feed 4 builders. The pyramid stops halfway until 6 loads of granite arrive from Elephantine
- the game ends early if the pyramid is finished early. There are 5 endings
- the Sage gives a tip for every step, except at level 12
- the first boat each way asks whether the sail goes up or down, and year 4 has the damp sand test

v01.0014 (2026-12-29): Iz asked for a small tutorial. It is a practice year in 20 Years on the Nile, offered before year 1 and from the ? button on the map. Nothing in it is saved. These parts were Claude's choices.

v01.0024 (2026-12-31): Iz asked for more arts in chapter 1. These parts were Claude's choices:

- every player shapes, bakes and paints a clay pot after year 1. Baking it teaches how air changes the color of clay
- one player makes an 8-beat harvest song after year 3, with a flute, clappers and stamping feet
- the pot and the song are kept in the journal

## Suggested

### The main idea

- **The lesson has to help you succeed.** Players skip pop-up facts, but they remember the Alps if crossing them cost half their army.
- **Look:** the title screen is a big old book kept by a Wise Old Sage. Each scenario is a page, and each player fills in their own copy.
- **Tagline:** Change history. Then find out what really happened.

### Three kinds of scenario

- **Builders**, such as the Nile
- **Explorers**, such as the Silk Road
- **Changemakers**, such as the civil rights movement

### First build

Iz chose chapter 1 of the Nile as the first build (see Decided). Still suggested: Montgomery comes next, so that it gets the care it deserves, and the first build has:

- a "Who's playing?" screen
- chapter 1 of the Nile, with its experiment
- the two timelines
- a short journal
- solo and together modes

Children try it before chapters 2 and 3 are made.

### The Nile, in chapters

This was the first idea. Iz replaced it with eight chapters on 2026-12-31 (see Decided). The design for The Two Lands is in `docs/TWO_LANDS.md`. Iz approved it on 2026-12-31.

Each chapter takes about 20 minutes and saves at the end.

1. **The River:** settle, farm the flood soil, and see how floods leave rich soil for crops.
2. **The Builders:** quarry stone, float it down the river and raise the Great Pyramid. The experiment is moving heavy blocks.
3. **The Queen:** Cleopatra faces Rome. Pick allies, and trade or fight.

### Civil rights

Players grow a movement instead of an army, and the map shows it spreading city by city. **Courage, supporters, attention and unity** replace attack and defense.

- **Montgomery, 1955:** keep a bus boycott going by organizing carpools and keeping spirits up.
- **Greensboro, 1960:** four students sit down at a lunch counter, and the idea spreads across the South.
- **Freedom Rides, 1961:** plan the bus routes and face real danger without fighting back.
- **Birmingham and Washington, 1963:** young people marched too.
- **Selma, 1965:** walk to Montgomery, and see the Voting Rights Act follow.

Handle with care:

- "What if" changes the strategy, such as where to march or who to ask for help. Players always work for justice, never for the other side.
- Be truthful at each age: "unfair laws" at 6, and more of the violence and its cost at 12.
- Include lesser-known people, such as Claudette Colvin.

### More scenario ideas

- **Rulers and generals:** All Roads Lead to Rome (Caesar), How Far Can You Go? (Alexander), One China (Qin Shi Huang), Riders of the Steppe (Genghis Khan), City on a Lake (Montezuma), Hannibal in the Alps
- **Explorers and travelers:** the Silk Road, Vikings, Lewis and Clark
- **Changemakers:** Harriet Tubman, Votes for Women, Gandhi's Salt March, Nelson Mandela
- **Science leaders:** John Snow mapping cholera, Katherine Johnson's math for spaceflight, Wangari Maathai planting trees

Conquerors such as Genghis Khan need a telling that is truthful and right for children.

### Science through experiments

A quick hands-on experiment unlocks each technology, and doing it well makes it cheaper. Each could end with a "try it at home" card.

| Unlocks | Experiment | Science |
| --- | --- | --- |
| Bronze | Mix copper and tin to find the strongest blend | Materials |
| Wheel | Drag a stone, then roll it on logs | Friction |
| Masonry | Build an arch that holds weight | Forces |
| Mathematics | Set a catapult's angle to hit a target | Motion |
| Sailing | Load a boat until it floats too low, then catch the wind | Buoyancy |
| Granary | Keep grain dry so it doesn't spoil | Biology |
| Farming the Nile | See how floods leave rich soil | Earth science |

### Ways to teach

- **Two timelines:** the ending shows "Your Egypt" beside "Real Egypt" and asks why they turned out differently.
- **Journal:** players record what they changed and why. The youngest pick pictures and a word or two, and the oldest write a paragraph.
- **Wise Old Sage:** answer a question for a reward. A wrong answer gets a hint, not a punishment.
- **Real places:** find the Nile, the Alps or the Great Pyramid to collect a card.
- **Passport:** a stamp for each region, with a blank map to fill in from memory.
- **Mystery:** a thief steals a treasure from history, and clues lead across the map.

### Levels

| Age | What it is like |
| --- | --- |
| 6 | Picture questions, text read aloud, an easy rival |
| 8 | Find it on the map, simple facts |
| 10 | Why did they build there? |
| 12 | Harder choices, causes and effects, no hints |

### Sharing one device

- **Solo:** each player taps their own character to open their level, passport and journal. Saves are separate, so nobody can wreck someone else's game.
- **Together:** players share one game and each has a job, such as explorer, builder, scientist or general. Questions match whoever's turn it is.
- A "Pass to…" screen shows whose turn is next. Turns last about a minute, and everyone votes on big decisions.

### If it is sold

- No ads and no loot boxes. The first scenario is free, then families pay once for more packs.
- Homeschool families and teachers could be buyers too, with printable journals and lesson guides.
- Keep names and journals on the device and collect nothing, because children's privacy laws are strict.
- Use original art, words and rules.
- Get a proper trademark check on the name. Only a quick web search has been done. It found no game with this name, and the closest was a children's activity book, *The Book of What If...?*
- Get legal advice before using Dr. King's speeches or likeness, or those of other modern figures.

## Open

All five questions were answered on 2026-12-27.

1. **What gets built first?** Answered 2026-12-27: the Nile, chapter 1 only. See Decided.
2. **Does it start from Civ Iz code?** Answered 2026-12-27: a fresh start that borrows small parts. See Decided.
3. **Does it reuse Civ Iz art?** Answered 2026-12-27: only the Sage. See Decided.
4. **Which experiments, levels and teaching ideas stay?** Answered 2026-12-27: a core set for chapter 1, with all four levels. The other ideas stay suggested for later. See Decided.
5. **Do the Civ Iz rules in `CLAUDE.md` carry over as they are?** Answered 2026-12-27: yes, with iPad added. See Decided.

## Facts to check

**Every fact in this plan came from memory and is unchecked**, including the dates, people and science above. Check each one before it goes in the game. These specific claims also came up in the brainstorm:

- The Nile's current carries boats north, and the wind helps them sail south.
- Cleopatra lived closer in time to the Moon landing than to the building of the Great Pyramid.
- Nile chapters 2 and 3 are about 2,500 years apart.
- The Montgomery bus boycott lasted 381 days.
- The Selma to Montgomery march was 54 miles.
- Claudette Colvin was 15 when she refused to give up her seat, before Rosa Parks did.
- Votes for women came down to one vote in Tennessee.
- Tenochtitlan was built on an island, with causeways and floating gardens.
