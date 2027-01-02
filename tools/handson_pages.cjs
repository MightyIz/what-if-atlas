/* The What If Atlas: makes the Hands On pages to print, one PDF for each project.
 * TAG: HANDSON-PAGES
 * Run: npm run pages     Needs Playwright with Chromium. Reads js/data/handson.js and writes assets/handson/.
 * Each project fits on one sheet of Letter or A4 paper, with room to write, and uses little ink. */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'assets/handson');
const esc = t => t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);

(async () => {
  const { PROJECTS, pageOf } = await import('../js/data/handson.js'), { graphics } = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/studio/manifest.json')));
  const pic = key => {
    const g = graphics.find(x => x.key === key), b = g.still, data = fs.readFileSync(path.join(ROOT, 'assets/studio', g.folder, key + '.png')).toString('base64');
    return `<svg class="pic" viewBox="${b.x} ${b.y} ${b.w} ${b.h}"><svg width="${g.cell.w}" height="${g.cell.h}"><image href="data:image/png;base64,${data}" width="${g.sheet.w}" height="${g.sheet.h}"/></svg></svg>`;
  };
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage();
  for (const p of PROJECTS) {
    const many = p.table.rows.length > 2, tall = many ? 46 : 62, box = many ? 92 : 128;
    await page.setContent(`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>${esc(p.name)}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Grandstander:wght@700;800&display=swap">
<style>
* { box-sizing: border-box; } body { margin: 0; font: 14.5px/1.32 Andika, sans-serif; color: #1b1b1b; } h1, h2 { font-family: Grandstander, sans-serif; margin: 0; line-height: 1.1; }
header { display: flex; align-items: center; gap: 16px; border-bottom: 4px solid #1b1b1b; padding-bottom: 8px; } .pic { width: 120px; height: 88px; flex: none; } h1 { font-size: 32px; } header p { margin: 3px 0 0; font-size: 17px; font-weight: 700; }
.who { display: flex; gap: 20px; margin: 11px 0 9px; } .who span { flex: 1; border-bottom: 2px solid #777; padding-bottom: 2px; }
h2 { font-size: 19px; margin-bottom: 4px; } .cols { display: grid; grid-template-columns: 37% 1fr; gap: 20px; } ul, ol { margin: 0; padding-left: 21px; } li { margin-bottom: 2px; } .need { list-style: '☐  '; }
.care { margin: 8px 0 0; border: 2px solid #1b1b1b; border-radius: 10px; padding: 5px 10px; } section { margin-top: 11px; }
table { width: 100%; border-collapse: collapse; } th, td { border: 2px solid #1b1b1b; padding: 4px 8px; text-align: left; } td { height: ${tall}px; } td:first-child { font-weight: 700; width: 24%; }
.line { border-bottom: 2px solid #999; height: 24px; } .box { border: 2px solid #1b1b1b; border-radius: 10px; height: ${box}px; padding: 5px 10px; font-weight: 700; } .q { margin: 7px 0 0; font-weight: 700; } footer { margin-top: 9px; font-size: 12px; }
</style>
<header>${pic(p.art)}<div><h1>${esc(p.name)}</h1><p>${esc(p.ask)}</p></div></header>
<div class="who"><span>Scientist:</span><span>Date:</span></div>
<div class="cols"><div><h2>You need</h2><ul class="need">${p.need.map(n => `<li>${esc(n)}</li>`).join('')}</ul></div><div><h2>What to do</h2><ol>${p.steps.map(n => `<li>${esc(n)}</li>`).join('')}</ol></div></div>
<p class="care"><b>With a grown-up:</b> ${esc(p.care)}</p>
<section><h2>What I saw</h2><table><tr>${p.table.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${p.table.rows.map(r => `<tr><td>${esc(r)}</td>${'<td></td>'.repeat(p.table.cols.length - 1)}</tr>`).join('')}</table></section>
<section><div class="box">Draw your experiment</div></section>
<section><h2>Think about it</h2>${[...p.think, 'What would you like to test next?'].map(t => `<p class="q">${esc(t)}</p><div class="line"></div>`).join('')}</section>
<footer>The What If Atlas. ${esc(p.from)}. Find out why it happens in the Hands On folder, after you try it.</footer></html>`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    if (!await page.evaluate(() => document.fonts.check('16px Andika') && document.fonts.size > 0)) console.log('The fonts did not load');
    const pdf = await page.pdf({ width: '8.27in', height: '11in', margin: { top: '0.45in', bottom: '0.4in', left: '0.55in', right: '0.55in' }, printBackground: true });   // the part Letter and A4 share
    const sheets = pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length;
    if (sheets !== 1) { console.error(`${p.name} needs ${sheets} sheets. Make it shorter.`); process.exitCode = 1; }
    fs.writeFileSync(path.join(ROOT, pageOf(p)), pdf); console.log(pageOf(p), Math.round(pdf.length / 1024), 'KB');
    if (process.argv[2]) { await page.setViewportSize({ width: 690, height: 975 }); await page.screenshot({ path: path.join(process.argv[2], p.id + '.png') }); }
  }
  await browser.close();
})();
