/* The What If Atlas: turns the plan and the Story Guide into .txt and .pdf files for Iz.
 * TAG: PLAN-FILES
 * Run: node tools/plan_files.cjs OUT_FOLDER
 * Reads the pages in FILES. Handles only the Markdown those pages use.
 * `<!-- art: PATH -->` under a heading puts that studio picture's still frame beside it in the PDF. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.resolve(process.argv[2] || '.');
const FILES = [['docs/NILE_STORY.md', 'nile-story-plan'], ['docs/TWO_LANDS.md', 'the-two-lands-design'], ['docs/STORY_GUIDE.md', 'what-if-story-guide']];
const WIDTH = 88;

const cells = (row) => row.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
/** Splits Markdown into blocks: {type, ...}. */
function blocks(md) {
  const out = [], lines = md.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]; let m;
    if (!l.trim()) continue;
    if ((m = l.match(/^<!-- art: (\S+) -->/))) out.push({ type: 'art', src: m[1] });
    else if ((m = l.match(/^(#+) (.*)/))) out.push({ type: 'h', n: m[1].length, text: m[2] });
    else if (l.startsWith('|')) { const rows = []; while (i < lines.length && lines[i].startsWith('|')) rows.push(cells(lines[i++])); i--; rows.splice(1, 1); out.push({ type: 'table', rows }); }
    else if (l.startsWith('>')) { const q = []; while (i < lines.length && lines[i].startsWith('>')) q.push(lines[i++].replace(/^> ?/, '')); i--; out.push({ type: 'quote', lines: q }); }
    else if ((m = l.match(/^( *)(-|\d+\.) (\[ \] )?(.*)/))) out.push({ type: 'li', deep: m[1].length > 0, mark: m[2], box: !!m[3], text: m[4] });
    else out.push({ type: 'p', text: l });
  }
  return out;
}

// --- Plain text ---------------------------------------------------------------------------------
const plain = (t) => t.replace(/\[([^\]]+)\]\((\S+?)\)/g, '$1 ($2)').replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*(.+?)\*/g, '$1').replace(/`(.+?)`/g, '$1');
function wrap(text, first = '', rest = first) {
  const lines = []; let line = first, empty = true;
  for (const w of text.split(/\s+/)) {
    if (!empty && line.length + w.length + 1 > WIDTH) { lines.push(line); line = rest; empty = true; }
    line += (empty ? '' : ' ') + w; empty = false;
  }
  return [...lines, line].join('\n');
}
function toText(bs) {
  let out = '', last = '';
  for (const b of bs) {
    if (b.type === 'art') continue;
    if (!(b.type === 'li' && last === 'li')) out += '\n';
    if (b.type === 'h') { const t = plain(b.text); out += b.n === 1 ? `${t.toUpperCase()}\n${'='.repeat(t.length)}\n` : b.n === 2 ? `\n${t.toUpperCase()}\n${'-'.repeat(t.length)}\n` : `${t}\n`; }
    else if (b.type === 'table') {
      const [head, ...rows] = b.rows;
      out += rows.map((r) => wrap(`${plain(r[0])}${head[0] === '#' ? `. ${plain(r[1])}` : ''}`) + '\n' + r.map((c, i) => (i <= (head[0] === '#' ? 1 : 0) ? '' : wrap(`${plain(head[i])}: ${plain(c)}`, '    ', '      ') + '\n')).join('')).join('\n');
    } else if (b.type === 'quote') out += b.lines.map((q) => wrap(plain(q), '    ')).join('\n') + '\n';
    else if (b.type === 'li') { const pad = b.deep ? '      ' : '  ', mark = b.box ? '[ ]' : b.mark; out += wrap(plain(b.text), `${pad}${mark} `, pad + ' '.repeat(mark.length + 1)) + '\n'; }
    else out += wrap(plain(b.text)) + '\n';
    last = b.type;
  }
  return out.trim() + '\n';
}

// --- PDF ------------------------------------------------------------------------------------------
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const rich = (t) => esc(t).replace(/\[([^\]]+)\]\((\S+?)\)/g, '<a href="$2">$1</a>').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>').replace(/`(.+?)`/g, '<code>$1</code>');
function stills() {
  const found = {};
  (function walk(o) { if (o && typeof o === 'object') { if (o.key && o.still) found[o.key] = o.still; Object.values(o).forEach(walk); } })(JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/studio/manifest.json'))));
  return found;
}
function art(src) {
  const s = stills()[path.basename(src, '.png')], k = Math.min(120 / s.w, 92 / s.h);
  const data = fs.readFileSync(path.join(ROOT, src)), full = data.readUInt32BE(16);
  return `<div class="art" style="width:${s.w * k}px;height:${s.h * k}px"><img style="width:${full * k}px;left:${-s.x * k}px;top:${-s.y * k}px" src="data:image/png;base64,${data.toString('base64')}"></div>`;
}
function toHtml(bs) {
  let out = '';
  bs.forEach((b, i) => {
    if (b.type === 'h') out += `<h${b.n}>${rich(b.text)}</h${b.n}>`;
    else if (b.type === 'art') out += art(b.src);
    else if (b.type === 'table') out += `<table><thead><tr>${b.rows[0].map((c) => `<th>${rich(c)}</th>`).join('')}</tr></thead>${b.rows.slice(1).map((r) => `<tr>${r.map((c) => `<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    else if (b.type === 'quote') out += `<blockquote>${b.lines.map((q) => `<p>${rich(q)}</p>`).join('')}</blockquote>`;
    else if (b.type === 'li') out += `<div class="li${b.deep ? ' deep' : ''}"><span>${b.box ? '☐' : b.mark === '-' ? '•' : b.mark}</span><div>${rich(b.text)}</div></div>`;
    else out += `<p>${rich(b.text)}</p>`;
  });
  return `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:ital,wght@0,400;0,700;1,400&family=Grandstander:wght@700;800&display=swap"><style>
body{font:10.6pt/1.45 Andika,sans-serif;color:#1b1b1b;margin:0}
h1,h2,h3{font-family:Grandstander,Andika,sans-serif;line-height:1.15;break-after:avoid}
h1{font-size:30pt;color:#17588c;margin:0 0 10pt}h2{font-size:19pt;color:#0f3f66;margin:24pt 0 8pt;padding-top:8pt;border-top:3px solid #ffc93c;clear:both}h3{font-size:13.5pt;color:#b5362d;margin:14pt 0 5pt}
p{margin:0 0 7pt}a{color:#17588c}
table{border-collapse:collapse;width:100%;margin:6pt 0 11pt;font-size:9.5pt;line-height:1.35}th{background:#17588c;color:#fff;text-align:left}th,td{padding:5pt 7pt;border:1px solid #cdbf98;vertical-align:top}tr{break-inside:avoid}tr:nth-child(even) td{background:#fff8e3}
.li{display:flex;gap:7pt;margin:0 0 4pt;break-inside:avoid}.li>span{flex:none;min-width:11pt}.li>div{flex:1}.deep{margin-left:20pt}
blockquote{margin:8pt 0;padding:9pt 13pt;background:#fff8e3;border-left:5px solid #ffc93c;break-inside:avoid}blockquote p{margin:0 0 4pt}
.art{float:right;position:relative;overflow:hidden;margin:0 0 6pt 14pt}.art img{position:absolute;max-width:none}
</style>${out}`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage();
  for (const [src, name] of FILES) {
    const bs = blocks(fs.readFileSync(path.join(ROOT, src), 'utf8'));
    fs.writeFileSync(path.join(OUT, `${name}.txt`), toText(bs));
    await page.setContent(toHtml(bs), { waitUntil: 'networkidle' });
    console.log(name, 'fonts loaded:', await page.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter((f) => f.status === 'loaded').length; }));
    await page.pdf({ path: path.join(OUT, `${name}.pdf`), format: 'Letter', printBackground: true, displayHeaderFooter: true, headerTemplate: '<span></span>', footerTemplate: '<div style="font:8pt sans-serif;color:#666;width:100%;text-align:center">The What If Atlas · <span class="pageNumber"></span></div>', margin: { top: '0.7in', bottom: '0.7in', left: '0.75in', right: '0.75in' } });
  }
  await browser.close();
})();
