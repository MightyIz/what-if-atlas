/* The What If Atlas: checks the Back button.
 * TAG: TESTS-BACK
 * Usage: node tests/back.cjs [folder for screenshots]     Needs Playwright with Chromium.
 * Plays both games. After every single tap forward it goes Back, checks that the page before is there again with the same
 * numbers, and then goes forward again, which must lead to the same page as the first time. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], problems = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const RUNS = [
  { name: 'river alone', game: 'nile1', levels: [8], size: [375, 611] },
  { name: 'river together', game: 'nile1', levels: [12, 6], size: [390, 743], town: 'Faiyum lake' },
  { name: 'pyramid', game: 'nile20', levels: [6], size: [390, 743], years: 6 },
  { name: 'pyramid with practice', game: 'nile20', levels: [12], size: [820, 1180], years: 3, learn: true },
];

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch();

  await Promise.all(RUNS.map(async t => {
    const ctx = await browser.newContext({ viewport: { width: t.size[0], height: t.size[1] }, hasTouch: true, reducedMotion: 'reduce' }), page = await ctx.newPage(), bad = m => problems.push(`${t.name}: ${m}`);
    page.setDefaultTimeout(6000); page.on('pageerror', e => bad('error: ' + e.message));
    const big = () => page.locator('.acts .big:enabled, .bigpyramid .big').last().click(), back = page.locator('.acts .back, .bigpyramid .back');      // the pyramid screen has its own buttons
    /** What the player sees, without the how-to-say notes (shown once) and with a question's answers in a fixed order. */
    const see = () => page.evaluate(() => {
      const text = e => { const c = e.cloneNode(true); c.querySelectorAll('.say, .back').forEach(x => x.remove()); return c.textContent.replace(/\s+/g, ' ').replace(/ ([.,:!?])/g, '$1').trim(); };
      const over = document.querySelector('.bigpyramid'), acts = over || document.querySelector('.acts');
      return JSON.stringify([text((over || document).querySelector('.words')), [...acts.querySelectorAll('button:not(.back)')].map(text).sort(), [...document.querySelectorAll('.show .stats, .show h1, .show .when, .show .cell')].map(text), document.querySelectorAll('.board [data-on] .drop').length]);
    });
    /** Waits until the page has something to tap and has stopped changing. */
    const still = async () => {
      let was = '';
      for (let i = 0; i < 80; i++) {
        if (await page.locator('.cutskip').count()) { await page.locator('.cutskip').click(); await page.locator('.cutscene').waitFor({ state: 'detached' }); }
        const now = await page.evaluate(() => document.querySelector('.who, .crowd, .page') ? 'over' : document.querySelector('.acts button:enabled, .bigpyramid .big, .cell:enabled, .chip:enabled') ? document.querySelector('.panel').textContent + document.querySelectorAll('.show *, .bigpyramid *').length : '');
        if (now && now === was) return now; was = now; await page.waitForTimeout(45);
      }
      throw Error('the page never settled');
    };
    let built = 0;
    /** Does the one thing this page asks for. */
    const forward = async () => {
      if (await page.locator('.acts .cards').count()) { const right = page.locator('.acts [data-id="0"], .acts [data-id=damp], .acts [data-id=mud], .acts [data-id=ditch], .acts [data-id=anyway]'); return (t.learn && await page.locator('[data-id=learn]').count() ? page.locator('[data-id=learn]') : await right.count() ? right.first() : page.locator('.acts .card:enabled, .acts .cards button:enabled').last()).click(); }
      if (await page.locator('.cell:enabled').count()) { for (const c of await page.locator('.cell').all()) await c.click(); return; }
      if (await page.locator('.sharing').count()) { for (let i = 0; i < 40 && await page.locator('.acts .big:disabled').count(); i++) { const spot = n => page.locator(`[data-spot="${n}"]`), left = +(await spot('basket').getAttribute('aria-label')).match(/: (\d+)/)[1]; const net = await spot('net').count() && +(await spot('net').getAttribute('aria-label')).match(/: (\d+)/)[1]; await spot(left ? 'basket' : net ? 'net' : 'store').click(); } return big(); }
      if (await page.locator('.lake [data-fish]').count()) { while (await page.locator('.lake [data-fish]').count()) { await page.locator('.acts .big', { hasText: 'Help me' }).click(); await page.waitForTimeout(1200); } return; }
      if (await page.locator('.board.picking').count()) { for (let i = 0; i < 60 && await page.locator('.acts .big:disabled').count(); i++) await page.locator('.hit').nth(i).click(); return big(); }
      if (await page.locator('.atlas .chip').count()) { await page.locator('.chip', { hasText: t.town || 'Merimde' }).click(); await page.locator('.acts .big', { hasText: 'Settle here' }).click(); return; }
      if (await page.locator('.map .chip:enabled').count()) return page.locator('.chip', { hasText: 'Mountains' }).click();
      if (await page.locator('.learning').count()) return lesson();
      if (await page.locator('.nile20.open').count() && built++ < 9) {      // build one thing, then finish the year
        await page.locator('[data-place=memphis] rect').first().click(); await page.locator('.town').waitFor();
        const make = page.locator('.make:enabled').first(); if (await make.count()) await make.click();
        await page.locator('.town .big').click(); await page.locator('.acts .big', { hasText: 'Finish year' }).waitFor();
        await big(); await page.waitForTimeout(30); if (await page.locator('[data-id=anyway]').count()) await page.locator('[data-id=anyway]').click(); return;
      }
      return big();
    };
    const lesson = async () => {
      const tap = q => page.locator(q).last().click({ force: true }), told = r => page.waitForFunction(r => new RegExp(r).test(document.querySelector('.words').textContent), r), at = async id => { const b = await page.locator(`[data-place="${id}"] rect`).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
      await told('goal'); await big(); await told('Egypt'); await big(); await told('Tap Memphis'); await page.locator('[data-place=memphis] rect').first().click(); await told('Tap Bakery'); await tap('[data-make=bakery]'); await told('Tap Brewery'); await tap('[data-make=brewery]'); await told('4 builders');
      for (let i = 0; i < 4; i++) await page.locator('.step').nth(1).click({ force: true });
      await told('Tap Done'); await tap('.town .big'); await told('Abydos');
      const cdp = await ctx.newCDPSession(page), p = await at('abydos'), q = await at('memphis'), send = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: x ? [{ x, y }] : [] });
      await send('touchStart', ...p); for (let i = 1; i <= 6; i++) await send('touchMove', p[0] + (q[0] - p[0]) * i / 6, p[1] + (q[1] - p[1]) * i / 6); await send('touchEnd');
      await told('[Tt]ap the grain'); await tap('.acts [data-id=grain]'); await told('Tap Finish'); await tap('.acts .big');
    };
    let steps = 0, before = '';
    try {
      await page.goto(base); await page.getByText('Open the book').click();
      for (const [i, l] of t.levels.entries()) { await page.locator('.add').click(); await page.locator('#pname').fill('P' + i); await page.locator(`[data-level="${l}"]`).click(); await page.getByText('Join the game').click(); }
      for (const b of await page.locator('[data-player]').all()) await b.click();
      await page.locator(`[data-page=${t.game}] .big`).click(); await still();
      if (await back.count()) bad('Back shows on the very first page');
      for (; steps < 150; steps++) {
        if (t.years && +(await page.evaluate(() => Object.values(JSON.parse(localStorage['whatif.games']))[0].year)) > t.years) break;
        const here = before = await see(), hud = await page.evaluate(() => !!document.querySelector('.finale .new'));
        if (hud) { if (await back.count()) bad('Back shows on chapter 1’s ending'); await big(); await still(); if (await back.count()) bad('Back goes behind the ending'); await big(); await still(); }
        const from = hud ? await see() : here;
        const river = page.locator('.valley.tall'); if (await river.count() && (await river.boundingBox()).height < t.size[1] * .4) bad('the flood picture is small');
        const lost = await page.evaluate(() => [...document.querySelectorAll('.acts .big:enabled')].find(b => /^(Build on the map|Share out the food|Grow the wheat)$/.test(b.textContent) && !b.matches('.finger'))?.textContent);
        if (lost) bad(`no finger points at ${lost}`);
        await forward(); if (await still() === 'over') break;
        const there = await see();
        if (!await back.count() && (await page.locator('.finale .new').count() || /Pass to/.test(there) && /Good thinking/.test(from))) continue;   // the ending, or the journals
        if (!await back.count()) { bad(`no Back after: ${from.slice(0, 90)}`); continue; }
        if (SHOTS && steps % 6 === 1) await page.screenshot({ path: path.join(SHOTS, `back-${t.name.replaceAll(' ', '')}-${String(steps).padStart(3, '0')}.png`) });
        const b = await back.boundingBox(); if (b.width < 44 || b.height < 44) bad('Back is too small');
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (wide > 0) bad(`${wide}px too wide: ${there.slice(0, 80)}`);
        await back.click(); await still();
        const again = await see();
        // Work done on a page (huts, fields, plans) is still there after Back, so there only the Sage's words must match
        const [w1, a1, h1] = JSON.parse(from), [w2, a2, h2] = JSON.parse(again), kept = await page.locator('.board.picking, .nile20.open, .atlas, .sharing').count();
        if (!kept && JSON.stringify([w1, a1, h1]) !== JSON.stringify([w2, a2, h2])) bad(`Back led somewhere else:\n     was ${from.slice(0, 260)}\n     now ${again.slice(0, 260)}`);
        if (kept && await page.locator('.board.picking').count() && await page.locator('.acts .big:disabled').count()) bad('huts or fields were lost by going back');
        if (await page.locator('.nile20.open').count() && !await page.locator('.learning').count()) await big(); else await forward();
        await page.waitForTimeout(30); if (await page.locator('[data-id=anyway]').count()) await page.locator('[data-id=anyway]').click();
        await still();
        const twice = await see();
        if (twice !== there) bad(`forward again led somewhere else:\n     was ${there.slice(0, 260)}\n     now ${twice.slice(0, 260)}`);
      }
      if (steps < 12) bad(`only ${steps} steps were played`);
      console.log(`✓ ${t.name}: ${steps} steps, each one back and forth`);
    } catch (e) { bad(`stopped after ${steps} steps: ${e.message.split('\n')[0]} | ${before.slice(0, 200)}`); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `FAILED-back-${t.name.replaceAll(' ', '')}.png`) }); }
    await ctx.close();
  }));

  // A missed question gives no star after going back, and a wrong choice can be changed
  const page = await browser.newPage({ viewport: { width: 390, height: 743 }, reducedMotion: 'reduce' }); page.setDefaultTimeout(6000);
  try {
    await page.goto(base); await page.getByText('Open the book').click(); await page.locator('.add').click(); await page.locator('[data-level="8"]').click(); await page.getByText('Join the game').click(); await page.locator('[data-player]').click(); await page.locator('[data-page=nile1] .big').click();
    await page.locator('.chip', { hasText: 'Mountains' }).click(); await page.locator('.acts .big').click(); await page.locator('.acts .big').click();
    await page.locator('.acts [data-id="1"]').click(); await page.locator('.acts .card:disabled').waitFor(); await page.locator('.back').click(); await page.locator('.acts .card:disabled').waitFor({ state: 'detached' });
    await page.locator('.acts [data-id="0"]').click(); await page.locator('.acts .big').waitFor();
    if (/star/.test(await page.locator('.words').textContent())) problems.push('going back earned a star for a missed question');
  } catch (e) { problems.push('stars: ' + e.message.split('\n')[0]); }

  await browser.close(); server.close();
  if (problems.length) { console.log(problems.length + ' problems:\n' + [...new Set(problems)].join('\n')); process.exit(1); }
  console.log('Back: all good');
})();
