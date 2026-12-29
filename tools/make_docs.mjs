#!/usr/bin/env node
/* The What If Atlas: writes CHANGELOG.md, docs/FACTS.md and docs/WORDS.md from the game's own data.
 * TAG: DOCS-BUILD
 * Usage: node tools/make_docs.mjs          writes the files
 *        node tools/make_docs.mjs --check  only checks that they are up to date */
import fs from 'node:fs';
import { CHANGELOG } from '../js/changelog.js';
import { FACTS } from '../js/data/facts.js';
import { PARTS, SAID, WORDS } from '../js/data/words.js';
const root = new URL('../', import.meta.url);
const note = from => `<!-- Written by tools/make_docs.mjs from ${from}. Change that file, not this one. -->\n`;
const files = {
  'CHANGELOG.md': `# Changelog\n${note('js/changelog.js')}\nEvery change Iz can see gets a new version. Newest first.\n` + CHANGELOG.map(e => `\n## ${e.v} (${e.date})\n\n${e.notes.map(n => '- ' + n).join('\n')}\n`).join(''),
  'docs/FACTS.md': `# Checked facts\n${note('js/data/facts.js')}\nEvery historical, geographic and scientific fact in the game, and where it was checked.\n\n| Tag | Fact | Checked in |\n| --- | --- | --- |\n` + Object.entries(FACTS).map(([k, [text, ...src]]) => `| \`${k}\` | ${text} | ${src.map(([n, u]) => `[${n}](${u})`).join('<br>')} |`).join('\n') + '\n',
  'docs/WORDS.md': `# Hard words and the encyclopedia\n${note('js/data/words.js')}\nThe part in capitals is said the loudest.\n\n## How the words are said\n\nEach one is checked in Merriam-Webster or Wikipedia, and written the way Global Gumshoes does it. The ones marked **worked out** are in no dictionary we found. For Egyptian words we follow what experts do today: add an “e” where a vowel is missing, and say “u” as “oo”. For Merimde, Badari, Hermopolis and Coptos we follow the Arabic or Greek spelling.\n\n| Word | Type | Say it | Checked in | Facts |\n| --- | --- | --- | --- | --- |\n` + Object.values(WORDS).map(w => `| ${w.word} | ${PARTS[w.part]} | ${w.say || ''} | ${!w.say ? '' : w.src === 'rule' ? '**worked out**' : `[${SAID[w.src][0]}](${SAID[w.src][1]}${w.page || w.word.replaceAll(' ', '_')})`} | ${w.facts.map(f => `\`${f}\``).join(', ')} |`).join('\n') + '\n',
};
let stale = 0;
for (const [f, text] of Object.entries(files)) {
  const at = new URL(f, root), now = fs.existsSync(at) ? fs.readFileSync(at, 'utf8') : '';
  if (process.argv.includes('--check')) { if (now !== text) { console.log(f + ' is out of date. Run: node tools/make_docs.mjs'); stale++; } }
  else { fs.writeFileSync(at, text); console.log('Wrote ' + f); }
}
process.exit(stale ? 1 : 0);
