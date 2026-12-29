/* The What If Atlas: checks the hard words and the encyclopedia.
 * TAG: TESTS-WORDS
 * Usage: node tests/words.cjs [folder for screenshots]     Needs Playwright with Chromium. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], problems = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };

(async () => {
  // --- The data: every name in the games has a page, and every page is complete --------------------------------------------
  const { WORDS, PARTS, SAID, split, forVoice } = await import('../js/data/words.js'), { FACTS } = await import('../js/data/facts.js');
  for (const [id, w] of Object.entries(WORDS)) {
    if (!PARTS[w.part] || !w.what?.[6] || !w.facts?.length) problems.push(`${id} is not complete`);
    for (const f of w.facts || []) if (!FACTS[f]) problems.push(`${id}: no fact ${f}`);
    if (!w.plain && w.say && !SAID[w.src]) problems.push(`${id}: no source for how to say it`);
    for (const [form] of w.forms) if (split(form)[0].id !== id) problems.push(`${form} opens ${split(form)[0].id}, not ${id}`);
  }
  if (forVoice('King Khufu') !== 'King Koofoo') problems.push('the reading voice does not get help with Khufu');
  // Names that need no help, or (Lehner) have no source for how they are said
  const EASY = 'Red Blue White Great Sea Pyramid Year Years King Greek English Real Mark Lehner Big River Town Village Fields Friends Hungry Land Many Hilltop Storehouse Green Desert Edge Hill Little Stone Almost Hard Won What If Atlas That Came Back Towns Bakery Brewery Done Finish Sage Wise Old I BC The'.split(' ');
  const strings = []; const walk = x => { if (typeof x === 'string') strings.push(x); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
  walk({ ...await import('../js/data/nile1.js') }); walk({ ...await import('../js/data/nile20.js') });
  for (const t of strings) for (const p of split(t)) if (!p.id) for (const m of p.text.matchAll(/(?<=[a-z,] )[A-Z][a-z]+/g)) if (!EASY.includes(m[0])) problems.push(`the name ${m[0]} has no page: ${t.slice(0, 70)}`);

  // --- Using it by touch ------------------------------------------------------------------------------------------------------
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch();
  await Promise.all([[6, [375, 611]], [8, [390, 744]], [12, [820, 1180]]].map(async ([level, [width, height]]) => {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce' }), page = await ctx.newPage(), bad = m => problems.push(`level ${level}: ${m}`);
    page.setDefaultTimeout(8000); page.on('pageerror', e => bad('error: ' + e.message));
    const look = async name => {
      const r = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return { wide: Math.max(document.documentElement.scrollWidth - innerWidth, d ? d.scrollWidth - d.clientWidth : 0), small: d && [...d.querySelectorAll('button:not(.w)')].map(b => b.getBoundingClientRect()).some(b => b.width < 43.5 || b.height < 43.5) }; });
      if (r.wide > 0) bad(`${name}: ${r.wide}px too wide`); if (r.small) bad(`${name}: a small button`);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `words-${level}-${name}.png`) });
    };
    const entry = () => page.locator('#words[open] .entry').getAttribute('data-entry'), shut = () => page.locator('#words .shut').tap();
    const mine = () => page.evaluate(() => JSON.parse(localStorage['whatif.players'])[0].words || {});
    try {
      // Hear what is sent to the reading voice, since a test cannot listen
      await page.addInitScript(() => { window.said = []; const s = window.speechSynthesis; if (s) s.speak = u => window.said.push(u.text); });
      await page.goto(base); await page.getByText('Open the book').click(); await page.locator('.add').click();
      await page.locator('#pname').fill('Tester'); await page.locator(`[data-level="${level}"]`).click(); await page.getByText('Join the game').click();
      await page.locator('[data-player]').click(); await page.locator('[data-page=nile20] .big').click();
      // The first time a word comes up, how to say it is beside it. A tap opens its page
      await page.locator('.words .w').first().waitFor(); await look('text');
      if (!/Khufu \(KOO-foo\)/.test(await page.locator('.words').textContent())) bad('Khufu is not spelled out');
      const area = await page.locator('.words .w').first().evaluate(e => parseFloat(getComputedStyle(e, '::after').height)); if (area < 44) bad('a word is hard to tap');
      await page.locator('.words [data-word=khufu]').tap(); if (await entry() !== 'khufu') bad('tapping Khufu did not open his page');
      await look('khufu');
      await page.evaluate(() => { window.said = []; }); await page.locator('.sayit').tap(); await page.waitForTimeout(1700); if ((await page.evaluate(() => said))[0] !== 'Koofoo') bad('Say it did not say Khufu: ' + await page.evaluate(() => said));
      await shut();
      await page.locator('.acts .big').tap(); await page.locator('.acts .big').tap(); await page.locator('[data-id=skip]').tap(); await page.locator('.nile20').waitFor();
      if ((await mine()).khufu !== 1) bad('Khufu was not kept in the book');
      // The book: found pages open, and the rest are question marks
      await page.waitForTimeout(100); await page.locator('#wordbook').tap(); if (await page.locator('#words .entry').count()) await page.getByText('All pages').tap();
      await page.locator('#words .wlist').first().waitFor(); await look('book');
      const n = Object.keys(await mine()).length; if (await page.locator('[data-open]').count() !== n || await page.locator('.lost').count() !== Object.keys(WORDS).length - n) bad('the book does not match what was found');
      await page.locator('[data-open=pyramid]').tap(); if (await entry() !== 'pyramid') bad('the pyramid page did not open'); await look('pyramid'); await shut();
      // A picture of an item opens its page too: the grain basket at the top of the map
      await page.locator('.hud .stats span').nth(1).tap(); if (await entry() !== 'basket') bad('tapping the basket did not open its page'); await shut();
      // Every surprise and every town card, straight from its own words
      for (const id of ['hippo', 'elephantine', 'vizier', 'lever', 'papyrus', 'mediterranean']) { await page.evaluate(async id => (await import('./js/core/words.js')).openWord(id), id); await look(id); }
      await shut();
      await page.locator('#home').tap(); await page.locator('[data-player]').tap(); await page.getByText(/My encyclopedia/).tap(); await page.locator('#words .wlist').first().waitFor(); await shut();
      // Chapter 1: a word on the map
      await page.locator('[data-page=nile1] .big').tap(); await page.locator('.map .label [data-word=egypt]').tap(); if (await entry() !== 'egypt') bad('tapping Egypt on the map did not open its page'); await shut(); await look('chapter1');
    } catch (e) { bad('stopped: ' + e.message.split('\n').slice(0, 14).join(' ~ ').slice(0, 900)); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `FAILED-words-${level}.png`) }); }
    await ctx.close();
  }));
  await browser.close(); server.close();
  if (problems.length) { console.log(problems.length + ' problems:\n' + [...new Set(problems)].join('\n')); process.exit(1); }
  console.log('The words and the encyclopedia are fine.');
})();
