/* The What If Atlas: checks the Hands On folder and its pages to print.
 * TAG: TESTS-HANDSON
 * Usage: node tests/handson.cjs [folder for screenshots]     Needs Playwright with Chromium. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], problems = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png', '.pdf': 'application/pdf' };

(async () => {
  const { PROJECTS, pageOf, fileOf } = await import('../js/data/handson.js'), { FACTS } = await import('../js/data/facts.js');
  for (const p of PROJECTS) {
    for (const f of p.facts) if (!FACTS[f]) problems.push(`${p.id}: no fact ${f}`);
    if (!p.facts.length || !p.care || !p.why[6] || p.steps.length < 4 || !p.steps.some(s => s.startsWith('Guess'))) problems.push(`${p.id} is not complete`);
    const f = path.join(ROOT, pageOf(p));
    if (!fs.existsSync(f)) problems.push(`${p.id} has no page to print. Run npm run pages`);
    else if (fs.readFileSync(f, 'latin1').match(/\/Type\s*\/Page\b/g)?.length !== 1) problems.push(`${p.id}: the page to print is not one sheet`);
  }
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const browser = await chromium.launch();
  await Promise.all([['small', 320, 568], ['phone', 390, 743], ['ipad', 820, 1180], ['wide', 1180, 820]].map(async ([name, width, height]) => {
    for (const inClaude of [true, false]) {
      const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce', acceptDownloads: true }), page = await ctx.newPage(), bad = m => problems.push(`${name}: ${m}`);
      page.setDefaultTimeout(8000); page.on('pageerror', e => bad('error: ' + e.message));
      // A stand-in for Claude that keeps what is saved
      if (inClaude) await page.addInitScript(() => { window.saved = []; window.claude = { use: async n => n === 'downloads' ? { save: async ({ filename, data }) => { window.saved.push([filename, data.size]); return { status: 'saved' }; } } : null }; });
      const look = async n => {
        const r = await page.evaluate(() => ({ wide: document.documentElement.scrollWidth - innerWidth, small: [...document.querySelectorAll('#app button:not(.w), #app summary')].filter(e => e.getBoundingClientRect().height < 44).map(e => e.textContent) }));
        if (r.wide > 0) bad(`${n}: ${r.wide}px too wide`); if (r.small.length) bad(`${n}: too small to tap: ${r.small}`);
        if (SHOTS && inClaude) await page.screenshot({ path: path.join(SHOTS, `hands-${name}-${n}.png`), fullPage: n !== 'who' });
      };
      try {
        await page.goto(`http://localhost:${server.address().port}/`); await page.getByText('Open the book').tap();
        await look('who'); await page.locator('.handsbtn').tap();                                 // no player has been made: the folder is open anyway
        await look('folder');
        if (await page.locator('[data-project]').count() !== PROJECTS.length || await page.locator('[data-project]:disabled').count()) bad('a project is missing or locked');
        for (const p of PROJECTS) {
          await page.locator(`[data-project=${p.id}]`).tap(); await look(p.id);
          if (await page.locator('details p').isVisible()) bad(`${p.id}: the answer shows too early`);
          await page.locator('summary').tap(); if (!await page.locator('details p').isVisible()) bad(`${p.id}: the answer does not open`);
          const button = page.locator('.printme .big');
          if (inClaude) { await button.tap(); await page.waitForFunction(f => window.saved.some(([n, size]) => n === f && size > 9000), fileOf(p)); }
          else { const [d] = await Promise.all([page.waitForEvent('download'), button.tap()]); if (d.suggestedFilename() !== fileOf(p)) bad(`${p.id}: saved as ${d.suggestedFilename()}`); }
          await page.locator('.back').tap();
        }
        await page.locator('.go .big').tap(); await page.locator('.handsbtn').waitFor();
      } catch (e) { bad('stopped: ' + e.message.split('\n').slice(0, 4).join(' ~ ')); }
      await ctx.close();
    }
  }));
  await browser.close(); server.close();
  if (problems.length) { console.log(problems.length + ' problems:\n' + [...new Set(problems)].join('\n')); process.exit(1); }
  console.log('Hands On: all good');
})();
