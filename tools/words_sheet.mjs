#!/usr/bin/env node
/* The What If Atlas: moves the encyclopedia between the game and Iz's Google Sheet.
 * TAG: WORDS-SHEET
 * Usage: node tools/words_sheet.mjs                 prints every entry as CSV, to fill the sheet
 *        node tools/words_sheet.mjs --compare FILE  lists what differs in a CSV downloaded from the sheet
 * Changes are then made by hand in js/data/words.js, so that new facts are checked and get a source first. */
import fs from 'node:fs';
import { PARTS, SAID, WORDS, split } from '../js/data/words.js';
import { FACTS } from '../js/data/facts.js';

const root = new URL('../js/', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8').replace(/^import .*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const used = Object.fromEntries([['Chapter 1: The River', 'nile1'], ['Chapter 2: The Two Lands', 'lands2'], ['20 Years on the Nile', 'nile20']].map(([name, f]) => [name, new Set(split(read(`data/${f}.js`) + read(`chapter/${f}.js`)).map(p => p.id).filter(Boolean))]));
export const HEAD = ['ID (do not change)', 'Name', 'Type', 'How to say it', 'Say-it source', 'What it is, ages 6 and 7', 'What it is, ages 8 to 12', 'Facts behind it', 'Fact sources', 'Checked?', 'Where it comes up', 'Picture', 'Notes from Iz'];
export const rows = () => Object.entries(WORDS).map(([id, w]) => {
  const src = !w.say ? '' : w.src === 'rule' ? 'Worked out, no dictionary lists it' : SAID[w.src][0], links = [...new Map(w.facts.flatMap(f => FACTS[f].slice(1)).map(s => [s[1], s])).values()];
  return [id, w.word, PARTS[w.part], w.say || '', src, w.what[6], w.what[8] || w.what[6], w.facts.map(f => FACTS[f][0]).join('\n'), links.map(([n, u]) => `${n}: ${u}`).join('\n'),
    w.src === 'rule' ? 'Facts yes. How to say it is a best guess' : 'Yes', Object.keys(used).filter(k => used[k].has(id)).join('\n') || 'Encyclopedia only', w.art ? 'Yes' : 'Needs one', ''];
});
const cell = c => /[",\n]/.test(c) ? `"${c.replace(/"/g, '""')}"` : c;
function parse(text) {
  const out = [[]]; let c = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const x = text[i];
    if (q) { if (x === '"' && text[i + 1] === '"') { c += x; i++; } else if (x === '"') q = false; else c += x; }
    else if (x === '"') q = true; else if (x === ',') { out.at(-1).push(c); c = ''; } else if (x === '\n') { out.at(-1).push(c); c = ''; out.push([]); } else if (x !== '\r') c += x;
  }
  out.at(-1).push(c);
  return out.filter(r => r.some(Boolean));
}
const at = process.argv.indexOf('--compare');
if (at < 0) console.log([HEAD, ...rows()].map(r => r.map(cell).join(',')).join('\n'));
else {
  const sheet = parse(fs.readFileSync(process.argv[at + 1], 'utf8')).slice(1), mine = new Map(rows().map(r => [r[0], r])); let n = 0;
  for (const r of sheet) {
    const m = mine.get(r[0]); mine.delete(r[0]);
    if (!m) { n++; console.log(`NEW: ${r.filter(Boolean).join(' | ')}`); continue; }
    HEAD.forEach((name, i) => { const a = (r[i] || '').trim(), b = m[i].trim(); if (a !== b) { n++; console.log(`${m[1]}, ${name}\n  game:  ${b}\n  sheet: ${a}`); } });
  }
  for (const m of mine.values()) { n++; console.log(`NOT IN THE SHEET: ${m[1]}`); }
  console.log(n ? `${n} differences.` : 'The sheet and the game match.');
}
