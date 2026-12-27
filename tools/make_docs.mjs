#!/usr/bin/env node
/* The What If Atlas: writes CHANGELOG.md and docs/FACTS.md from the game's own data.
 * TAG: DOCS-BUILD
 * Usage: node tools/make_docs.mjs          writes the two files
 *        node tools/make_docs.mjs --check  only checks that they are up to date */
import fs from 'node:fs';
import { CHANGELOG } from '../js/changelog.js';
import { FACTS } from '../js/data/facts.js';
const root = new URL('../', import.meta.url);
const note = from => `<!-- Written by tools/make_docs.mjs from ${from}. Change that file, not this one. -->\n`;
const files = {
  'CHANGELOG.md': `# Changelog\n${note('js/changelog.js')}\nEvery change Iz can see gets a new version. Newest first.\n` + CHANGELOG.map(e => `\n## ${e.v} (${e.date})\n\n${e.notes.map(n => '- ' + n).join('\n')}\n`).join(''),
  'docs/FACTS.md': `# Checked facts\n${note('js/data/facts.js')}\nEvery historical, geographic and scientific fact in the game, and where it was checked.\n\n| Tag | Fact | Checked in |\n| --- | --- | --- |\n` + Object.entries(FACTS).map(([k, [text, ...src]]) => `| \`${k}\` | ${text} | ${src.map(([n, u]) => `[${n}](${u})`).join('<br>')} |`).join('\n') + '\n',
};
let stale = 0;
for (const [f, text] of Object.entries(files)) {
  const at = new URL(f, root), now = fs.existsSync(at) ? fs.readFileSync(at, 'utf8') : '';
  if (process.argv.includes('--check')) { if (now !== text) { console.log(f + ' is out of date. Run: node tools/make_docs.mjs'); stale++; } }
  else { fs.writeFileSync(at, text); console.log('Wrote ' + f); }
}
process.exit(stale ? 1 : 0);
