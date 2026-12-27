/* The What If Atlas: plays the whole chapter in a real browser and checks the rules.
 * TAG: TESTS
 * Usage: node tests/play.cjs [folder for screenshots]     Needs Playwright with Chromium.
 * MOTION=1 keeps the animations on. ONLY='level 6' plays one run.
 * Plays every level on iPhone and iPad sizes, plus one group game, and checks:
 *   no errors, nothing wider than the screen, tap targets of at least 44 by 44, saving and resuming. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const SCREENS = { iphone: [390, 844], small: [375, 667], ipad: [820, 1180], wide: [1180, 820] };
const RUNS = [
  { name: 'level 6', screen: 'iphone', levels: [6], site: 'Merimde', home: 'high', idea: 'ditch' },
  { name: 'level 8', screen: 'small', levels: [8], site: 'Faiyum lake', home: 'bank', idea: 'move', desertFirst: true },
  { name: 'level 10', screen: 'ipad', levels: [10], site: 'Badari', home: 'desert', idea: 'trade', wrong: true },
  { name: 'level 12', screen: 'wide', levels: [12], site: 'Merimde', home: 'bank', idea: 'ditch' },
  { name: 'together', screen: 'iphone', levels: [6, 10], site: 'Merimde', home: 'high', idea: 'ditch', together: true },
];
const problems = [];

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch();

  // Each run has its own browser window, so they can all play at once
  await Promise.all(RUNS.filter(t => !process.env.ONLY || t.name === process.env.ONLY).map(async t => {
    const [width, height] = SCREENS[t.screen];
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' }), page = await ctx.newPage();
    page.setDefaultTimeout(process.env.MOTION ? 15000 : 8000);
    const bad = m => problems.push(`${t.name}: ${m}`);
    page.on('pageerror', e => bad('error: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) bad('console: ' + m.text()); });
    let n = 0;
    const look = async name => {
      const r = await page.evaluate(() => {
        const small = [...document.querySelectorAll('button, a, input, textarea, summary, .picking .hit')].filter(e => e.offsetParent !== null || e.classList.contains('hit')).map(e => [e, e.getBoundingClientRect()])
          .filter(([, b]) => b.width && (b.width < 43.5 || b.height < 43.5) ).filter(([e]) => e.tagName !== 'A').map(([e, b]) => `${e.className.baseVal ?? e.className ?? ''}#${e.id} ${e.textContent.slice(0, 20)} ${Math.round(b.width)}x${Math.round(b.height)}`);
        const chips = [...document.querySelectorAll('.chip')].map(e => e.getBoundingClientRect()), map = document.querySelector('.map')?.getBoundingClientRect();
        const clash = chips.some((a, i) => chips.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)), cut = map && chips.some(c => c.left < map.left || c.right > map.right || c.top < map.top || c.bottom > map.bottom);
        const odd = document.body.innerText.match(/.{0,20}(\[object|undefined|NaN|\bnull\b).{0,20}/)?.[0];
        return { odd, wide: document.documentElement.scrollWidth - innerWidth, small, clash, cut };
      });
      if (r.odd) bad(`${name}: broken text: ${r.odd}`);
      if (r.wide > 0) bad(`${name}: ${r.wide}px wider than the screen`);
      if (r.small.length) bad(`${name}: small targets: ${r.small.join(' | ')}`);
      if (r.clash) bad(`${name}: map buttons overlap`);
      if (r.cut) bad(`${name}: a map button is cut off`);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${t.name.replace(' ', '')}-${String(++n).padStart(2, '0')}-${name}.png`), fullPage: false });
    };
    const big = () => page.locator('.acts .big:enabled').click();
    const card = id => page.locator(`.acts .card[data-id="${id}"]`).click();
    const words = () => page.locator('.words').textContent();
    const pass = async () => { if (t.together) { await page.locator('.passing').waitFor(); await look('pass'); await big(); await page.locator('.passing').waitFor({ state: 'detached' }); } };
    const answer = async () => { await page.locator('.acts .cards').waitFor(); await look('question'); if (t.wrong) { await card(1); if (!/hint/i.test(await words())) bad('no hint after a wrong answer'); } await card(0); await big(); };

    try {
      await page.goto(base); await page.locator('.cover').waitFor(); await look('title');
      if (await page.locator('#vnum').textContent() !== 'v01.0001' && !/^v\d\d\.\d{4}$/.test(await page.locator('#vnum').textContent())) bad('version is missing');
      const v = await page.locator('#version').boundingBox(); if (v.x > 40 || v.y > 40) bad('version is not at the top left');
      await page.locator('#version').click(); await page.locator('#log[open]').waitFor(); await look('changelog');
      if (!/newest version/.test(await page.locator('#status').textContent())) bad('update check failed');
      await page.locator('#logclose').click();
      await page.getByText('Open the book').click();
      for (const [i, l] of t.levels.entries()) {
        await page.locator('.add').click();
        await page.locator('#pname').fill('Tester ' + (i + 1));
        await page.locator('.faces button').nth(i + 1).click();
        await page.locator(`[data-level="${l}"]`).click();
        await look('new'); await page.getByText('Join the game').click();
      }
      for (const b of await page.locator('[data-player]').all()) await b.click();
      await look('who'); await page.locator('.go .big').click();

      await pass(); await look('river');                                                      // 1 the river
      await page.locator('.chip', { hasText: 'Big lake' }).click(); await page.locator('.chip', { hasText: 'Mountains' }).click();
      await page.locator('.acts .big').waitFor(); await look('flood'); await big(); await big(); await answer();
      await pass(); await look('settle');                                                     // 2 settle
      if (t.desertFirst) await page.locator('.chip', { hasText: 'Open desert' }).click();
      await page.locator('.chip', { hasText: t.site }).click(); await card('yes');
      await pass(); await page.locator('.acts .cards').waitFor(); await look('build'); await card(t.home); await big();   // 3 build
      await pass(); await look('soil'); await card(t.wrong ? 'sand' : 'mud');                 // 4 soil
      if (t.levels.length === 1 ? t.levels[0] >= 10 : false) await card(0);
      if (await page.locator('.acts .card').count()) await card(0);
      for (const c of await page.locator('.cell').all()) await c.click();
      await big(); await look('grown'); await big(); await big(); await big(); await answer();

      for (let y = 1; y <= 3; y++) {                                                           // 5 the three years
        if (y === 3) {
          await pass(); await big(); await look('idea');
          for (const _ of t.levels) await card(t.idea);
          await big();
        }
        await pass(); await big(); await page.locator('.acts .big').waitFor(); await look('flood' + y); await big();
        while (!await page.locator('.picking').count()) { if (await page.locator('.acts .big:enabled').count()) await big(); await page.waitForTimeout(60); }
        await look('plant' + y);
        for (let f = 0; f < 5 && await page.locator('.acts .big:disabled').count(); f++) await page.locator(`[data-field="${f}"] .hit`).click();
        await page.waitForTimeout(80); await big(); await page.locator('.sums').waitFor(); await look('harvest' + y); await big();
        for (;;) {                                                                               // messages, and maybe welcome a family
          await page.waitForTimeout(80);
          const s = await page.evaluate(() => JSON.parse(localStorage['whatif.games'] || '{}')), g = Object.values(s)[0];
          if (g.years.length >= y || !await page.locator('.scene').count()) break;
          if (await page.locator('.stepper').count()) { await look('spare' + y); if (y === 1) await page.locator('.step').nth(1).click(); }
          await big();
        }
        if (await page.locator('.scene').count() && await page.locator('.acts .big').count()) await page.waitForTimeout(50);
        if (y === 2) await answer();
        if (y === 1) {                                                                          // leave, come back, reload
          const step = await page.evaluate(() => Object.values(JSON.parse(localStorage['whatif.games']))[0].step);
          await page.reload(); await page.locator('.play').waitFor();
          const after = await page.evaluate(() => Object.values(JSON.parse(localStorage['whatif.games']))[0].step);
          if (after !== step) bad('the game did not resume at the same step');
          await page.locator('#home').click(); await page.locator('.who').waitFor();
          for (const b of await page.locator('[data-player]').all()) await b.click();
          await page.getByText('Keep playing').click();
        }
      }
      await pass(); await page.locator('.times').waitFor(); await look('timelines');            // 6 timelines
      if (SHOTS) await page.locator('.times').screenshot({ path: path.join(SHOTS, `${t.name.replace(' ', '')}-times.png`) });
      await big(); await page.locator('.acts .card').first().click(); await big();
      for (const l of t.levels) {                                                                // 7 journal
        await pass(); await page.locator('.page').waitFor();
        if (l === 6) { await page.locator('.chips.picture button').first().click(); await page.locator('.chips.word button').nth(1).click(); }
        else for (const x of await page.locator('textarea').all()) await x.fill('We tested <b>this</b> & it worked.');
        await look('journal'); await big();
      }
      await page.locator('.crowd').waitFor(); await look('end'); await big();
      await page.locator('.who').waitFor(); await page.locator('[data-player]').first().click();
      if (await page.getByText('Keep playing').count()) bad('a finished game was not cleared');
      await page.getByText('My journal').click(); await page.locator('.book .page').waitFor(); await look('book');
      if (t.levels[0] > 6 && !(await page.locator('.book .page').innerText()).includes('We tested <b>this</b> & it worked.')) bad('the journal lost what was typed');
      if (await page.locator('.book .page b').count()) bad('journal text was treated as HTML');
      console.log(`✓ ${t.name} on ${t.screen}`);
    } catch (e) {
      bad('stopped: ' + e.message.split('\n')[0] + ' | words: ' + await words().catch(() => ''));
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'FAILED-' + t.name.replace(' ', '') + '.png') });
    }
    await ctx.close();
  }));

  // The rules: check harvest reach for every place, flood and idea
  const page = await browser.newPage(); await page.goto(base);
  const r = await page.evaluate(async () => { const m = await import('./js/chapter/nile1.js'); return [m.reach({ site: 'merimde' }, 'normal'), m.reach({ site: 'badari' }, 'low'), m.reach({ site: 'faiyum', idea: 'ditch' }, 'low'), m.reach({ site: 'merimde', idea: 'ditch' }, 'high'), m.planters({ families: 3, home: 'desert' }), m.planters({ families: 6, home: 'high' })]; });
  if (r.join() !== '4,2,3,5,2,5') problems.push('rules: got ' + r.join());
  await browser.close(); server.close();
  if (problems.length) { console.log('\n' + problems.length + ' problems:\n' + problems.join('\n')); process.exit(1); }
  console.log('All checks passed.');
})();
