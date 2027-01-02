/* The What If Atlas: plays the whole chapter in a real browser and checks the rules.
 * TAG: TESTS
 * Usage: node tests/play.cjs [folder for screenshots]     Needs Playwright with Chromium.
 * MOTION=1 keeps the animations on. ONLY='level 6' plays one run.
 * Plays every level on iPhone and iPad sizes, plus one group game, and checks:
 *   no errors, nothing wider than the screen, tap targets of at least 44 by 44, saving and resuming. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const yearOn = require('./year.cjs');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const SCREENS = { iphone: [390, 744], small: [375, 667], ipad: [820, 1180], wide: [1180, 820] };
const RUNS = [
  { name: 'level 6', screen: 'iphone', levels: [6], site: 'Merimde', home: 'high', idea: 'ditch' },
  { name: 'level 8', screen: 'small', levels: [8], site: 'Faiyum lake', home: 'bank', idea: 'move', desertFirst: true, rebuild: 'bank', floods: ['low', 'high', 'low'] },
  { name: 'level 10', screen: 'ipad', levels: [10], site: 'Badari', home: 'desert', idea: 'trade', wrong: true, floods: ['high', 'normal', 'low'] },
  { name: 'level 12', screen: 'wide', levels: [12], site: 'Merimde', home: 'bank', idea: 'ditch', rebuild: 'high', floods: ['low', 'normal', 'high'] },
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
    await page.addInitScript(() => new MutationObserver(all => all.forEach(m => { if (m.target.matches?.('.sage.talking')) window.flashes = (window.flashes || 0) + 1; })).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] }));
    const look = async name => {
      const r = await page.evaluate(() => {
        const small = [...document.querySelectorAll('button:not(.w), a, input, textarea, summary, .hit')].filter(e => e.offsetParent !== null || e.classList.contains('hit')).map(e => [e, e.getBoundingClientRect()])
          .filter(([, b]) => b.width && (b.width < 43.5 || b.height < 43.5) ).filter(([e]) => e.tagName !== 'A').map(([e, b]) => `${e.className.baseVal ?? e.className ?? ''}#${e.id} ${e.textContent.slice(0, 20)} ${Math.round(b.width)}x${Math.round(b.height)}`);
        const chips = [...document.querySelectorAll('.chip')].map(e => e.getBoundingClientRect()), map = document.querySelector('.map, .atlas')?.getBoundingClientRect();
        const clash = chips.some((a, i) => chips.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)), cut = map && chips.some(c => c.left < map.left || c.right > map.right || c.top < map.top || c.bottom > map.bottom);
        const odd = document.body.innerText.match(/.{0,20}(\[object|undefined|NaN|\bnull\b).{0,20}/)?.[0];
        return { odd, wide: document.documentElement.scrollWidth - innerWidth, small, clash, cut };
      });
      if (await page.evaluate(() => /\*/.test(document.body.innerText))) bad(`${name}: a star that marks bold words can be seen`);
      if (r.odd) bad(`${name}: broken text: ${r.odd}`);
      if (r.wide > 0) bad(`${name}: ${r.wide}px wider than the screen`);
      if (r.small.length) bad(`${name}: small targets: ${r.small.join(' | ')}`);
      if (r.clash) bad(`${name}: map buttons overlap`);
      if (r.cut) bad(`${name}: a map button is cut off`);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${t.name.replace(' ', '')}-${String(++n).padStart(2, '0')}-${name}.png`), fullPage: false });
    };
    const big = () => page.locator('.acts .big:enabled').click();
    const card = id => page.locator(`.acts .card[data-id="${id}"]`).click();
    /** A Fact Bomb or a Big Picture: checks that it is there, then closes it. */
    const seen = [], scenes = [], pop = async (kind, scientist = false) => {
      if (kind === 'bomb') { const scene = page.locator('.cutscene'); await scene.waitFor(); scenes.push(await scene.getAttribute('data-scene')); await look('cutscene' + scenes.length); if (scenes.at(-1) === scenes.at(-2)) bad('the same Fact Bomb cutscene twice in a row'); await page.locator('.cutskip').click(); await scene.waitFor({ state: 'detached' }); }
      await page.locator(`.panel[data-pop=${kind}]`).waitFor(); await look(kind + (seen.filter(k => k === kind).length + 1)); seen.push(kind);
      if (scientist && !await page.locator('.sage.scientist').count()) bad('the scientist does not tell the How it works Fact Bomb');
      if (!(await words()).trim()) bad('a pop-up has no words');
      await big(); await page.locator('.panel[data-pop]').waitFor({ state: 'detached' });
    };
    // Taps tiles of one kind until no hut is left to place
    const huts = async kind => {
      await page.locator('.board.picking').waitFor();
      const m = await page.evaluate(async ([kind, site]) => { const m = await import('./js/data/land.js'); return m.buildable(site, kind); }, [kind, { Merimde: 'merimde', 'Faiyum lake': 'faiyum', Badari: 'badari' }[t.site]]);
      for (const tile of m) { if (!await page.locator('.acts .big:disabled').count()) break; const hit = page.locator(`.hit[data-tile="${tile}"]:not([aria-label^="Hut"])`); if (await hit.count()) await hit.click(); }
      if (await page.locator('.acts .big:disabled').count()) bad('could not place every hut');
    };
    // Shares the food by touch: one piece to a family, one offered to a full family, one taken back, and the rest by tapping
    const shareFood = async y => {
      await page.waitForFunction(() => document.querySelector('.sharing') || /neighbors/.test(document.querySelector('.words')?.textContent));
      if (!await page.locator('.sharing').count()) await big();
      await page.locator('.sharing').waitFor(); await page.waitForTimeout(process.env.MOTION ? 500 : 30); await look('share' + y);
      const cdp = await ctx.newCDPSession(page), send = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
      const count = async id => +(await page.locator(`[data-spot="${id}"]`).getAttribute('aria-label')).match(/: (\d+)/)[1];
      const mid = async id => { const b = await page.locator(`[data-spot="${id}"]`).boundingBox(), panel = await page.locator('.panel').boundingBox(); return { x: b.x + b.width / 2, y: b.y + (b.y + b.height > panel.y && panel.x < b.x + b.width ? Math.min(b.height, panel.y - b.y) : b.height) * .55 }; };
      const drag = async (a, b, shot) => {
        const p = await mid(a), q = await mid(b);
        await send('touchStart', p); for (let i = 1; i <= 5; i++) await send('touchMove', { x: p.x + (q.x - p.x) * i / 5, y: p.y + (q.y - p.y) * i / 5 });
        if (shot) await look(shot);
        await send('touchEnd');
      };
      const FISH = { low: 1, normal: 2, high: 4 }[t.floods?.[y - 1]];
      const net = await page.locator('[data-spot=net]').count();
      if (net !== +(t.site === 'Faiyum lake')) bad('the fishing net is wrong'); if (net && await count('net') !== FISH) bad('the fish are not in the net');
      const all = async () => await count('basket') + (net ? await count('net') : 0) + await count('store') + (await Promise.all((await page.locator('[aria-label^="Family"]').all()).map(async (_, i) => count(i)))).reduce((a, b) => a + b, 0);
      if (!/drag/i.test(await page.locator('.words').textContent())) bad('the food screen does not say how to drag');
      const hand = () => page.evaluate(() => { const h = document.querySelector('#s-hand'); return h && { x: Math.round(h.getBoundingClientRect().x), seen: +getComputedStyle(h).opacity }; });
      await page.locator('#s-hand').waitFor({ state: 'attached', timeout: 2000 }).catch(() => {});
      const looks = [await hand()]; if (process.env.MOTION) for (let i = 0; i < 6; i++) { await page.waitForTimeout(300); looks.push(await hand()); }
      if (!looks.some(l => l?.seen > .9)) bad('the hand that shows how to drag cannot be seen');
      if (process.env.MOTION && new Set(looks.map(l => l?.x)).size < 3) bad('the hand that shows how to drag does not move');
      const total = await all(), had = await count('basket');
      if (had) { await drag('basket', 0, 'drag-food' + y); if (await count(0) !== 1 || await count('basket') !== had - 1) bad('dragging food to a family did not work'); }
      if (had && await page.locator('#s-hand').count()) bad('the hand stayed after food was moved');
      if (had > 2) {
        await drag('basket', 0); await drag('basket', 0); if (await count(0) !== 2) bad('a full family took more food');
        const s = await count('store'); await drag(0, 'store'); if (await count(0) !== 1 || await count('store') !== s + 1) bad('food could not be taken back from a family');
        await drag('store', 0); if (await count(0) !== 2 || await count('store') !== s) bad('food could not be taken out of the store room');
      }
      if (net) {
        const wheat = await count('basket'), f = await page.locator('[aria-label^="Family"]').count() - 1;
        await drag('net', 'basket'); if (await count('net') !== FISH || await count('basket') !== wheat) bad('a fish got into the wheat basket');
        await drag('net', f, 'drag-fish' + y); if (await count('net') !== FISH - 1 || await count(f) !== 1) bad('a fish could not be dragged to a family');
        await drag(f, 'net'); if (await count('net') !== FISH) bad('a fish could not go back into the net');
      }
      if (await page.locator('.ghost').count()) bad('food was left in the air');
      for (let i = 0; i < 40 && await page.locator('.acts .big:disabled').count(); i++) await page.locator(`[data-spot="${await count('basket') ? 'basket' : net && await count('net') ? 'net' : 'store'}"]`).click();
      if (await page.evaluate(() => !!document.activeElement?.dataset?.spot)) bad('a tap left a focus box behind');
      if (await all() !== total) bad('food was lost or made while sharing');
      await look('shared' + y); await big(); await page.locator('.sharing').waitFor({ state: 'detached' });
    };
    // Drags a hut by touch: to a free tile, onto the river (it goes back), and home again
    const dragHuts = async () => {
      const cdp = await ctx.newCDPSession(page), spots = () => page.locator('.hit[aria-label^="Hut"]').evaluateAll(a => a.map(e => +e.dataset.tile));
      const [from, free, water] = await page.evaluate(async site => { const m = await import('./js/data/land.js'), used = [...document.querySelectorAll('.hit')].map(e => +e.dataset.tile); return [used[0], m.buildable(site).filter(x => !used.includes(x)).at(-1), m.everyTile.find(x => m.letter(site, x) === 'w')]; }, { Merimde: 'merimde', 'Faiyum lake': 'faiyum', Badari: 'badari' }[t.site]);
      const drag = async (a, b, shot) => {
        const [p, q] = await page.evaluate(ids => { const el = document.querySelector('.board'), m = el.getScreenCTM(); return ids.map(i => ({ x: m.e + m.a * (i % 7 * 100 + 50), y: m.f + m.d * (104 + Math.floor(i / 7) * 84 + 42) })); }, [a, b]);
        const scroll = await page.evaluate(() => scrollY), send = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
        await send('touchStart', p);
        for (let i = 1; i <= 6; i++) await send('touchMove', { x: p.x + (q.x - p.x) * i / 6, y: p.y + (q.y - p.y) * i / 6 });
        if (shot) await look(shot);
        await send('touchEnd');
        if (await page.evaluate(() => scrollY) !== scroll) bad('the page scrolled while a hut was dragged');
        if (await page.locator('.ghost').count()) bad('a dragged hut was left in the air');
      };
      const before = await spots();
      await drag(from, free, 'drag');
      let now = await spots(); if (!now.includes(free) || now.includes(from) || now.length !== before.length) bad(`dragging a hut did not move it: ${before} became ${now}`);
      await drag(free, water); now = await spots(); if (!now.includes(free) || now.length !== before.length) bad('a hut dropped in the river did not go back');
      await drag(free, from); now = await spots(); if (now.join() !== before.join()) bad('a hut could not be dragged home again');
    };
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
      await look('who'); await page.locator('[data-page=nile1] .big').click();

      const firstFloods = await page.evaluate(() => Object.values(JSON.parse(localStorage['whatif.games']))[0].floods);
      if (firstFloods[0] !== 'normal' || new Set(firstFloods).size !== 3) bad('a first game should meet all three floods, the good one first: ' + firstFloods);
      if (t.floods) {                                                                          // play floods that only later games can bring
        await page.evaluate(f => { const all = JSON.parse(localStorage['whatif.games']); Object.values(all)[0].floods = f; localStorage['whatif.games'] = JSON.stringify(all); }, t.floods);
        await page.reload(); await page.locator('.play').waitFor();
      }
      await pass(); await look('river'); await yearOn(page, bad, 'the river', '5000 BCE');                                                      // 1 the river
      await page.locator('.chip', { hasText: 'Big lake' }).click(); await page.locator('.chip', { hasText: 'Mountains' }).click();
      await page.locator('.acts .big').waitFor(); await look('flood'); await big(); await big(); await answer(); await pop('bomb');
      await pass(); await page.waitForFunction(() => document.querySelector('.sheet')?.style.width); await look('settle'); await yearOn(page, bad, 'choosing a town', '5000 BCE');                                                     // 2 settle
      for (const name of ['Open desert', 'Badari', 'Merimde', 'Faiyum lake', t.site]) {        // every town is one tap away from the last
        if (name === 'Open desert' && !t.desertFirst) continue;
        await page.locator('.chip', { hasText: name }).click();
        await page.locator('.head h2', { hasText: name }).waitFor();
        if (await page.locator('.chip[aria-pressed="true"]').count() !== 1 || await page.locator('.pin.on').count() !== 1) bad(`${name}: exactly one town should be highlighted`);
        await page.waitForTimeout(300); await look('town-' + name.split(' ')[0].toLowerCase());
        const hidden = await page.evaluate(() => { const p = document.querySelector('.panel').getBoundingClientRect(); return [...document.querySelectorAll('.chip, .pin')].some(e => { const b = e.getBoundingClientRect(); return b.left < p.right && b.right > p.left && b.bottom > p.top && b.top < p.bottom; }); });
        if (hidden) bad(`${name}: the card covers a town`);
      }
      await page.locator('.shut').click(); if (await page.locator('.panel').isVisible() || await page.locator('.chip[aria-pressed="true"]').count()) bad('the card did not close');
      await page.locator('.chip', { hasText: t.site }).click(); await big();
      await pass(); await page.locator('.places').waitFor(); await look('build'); await big(); await huts(t.home); await look('huts'); await dragHuts(); await big(); await pop('bomb');   // 3 build
      await pass(); await page.waitForTimeout(1300); await look('scientist');
      if (!await page.locator('.lab .whole').isVisible() || !await page.locator('.sage.scientist').count()) bad('the scientist does not pop up for the soil test');
      await big(); await look('soil'); await card(t.wrong ? 'sand' : 'mud');                 // 4 soil
      if (t.levels.length === 1 ? t.levels[0] >= 10 : false) await card(0);
      if (await page.locator('.acts .card').count()) await card(0);
      for (const c of await page.locator('.cell').all()) await c.click();
      await big(); await look('grown'); await big(); await big(); await look('try-at-home'); await big(); await look('soil-question'); await answer();
      await pop('bomb', true);
      if (await page.locator('.sage.scientist').count()) bad('the Sage does not come back after the soil test');

      for (let y = 1; y <= 3; y++) {                                                           // 5 the three years
        if (y === 3) {
          await pass(); await pop('big'); await big(); await look('idea');
          for (const _ of t.levels) await card(t.idea);
          if (t.idea === 'ditch') { await look('ditch'); await big(); }
          if (t.idea === 'move') { await huts('high'); await look('move'); await big(); }
          await page.locator('.land').waitFor(); await big(); await pop('bomb');
          if (t.idea === 'move') await page.waitForTimeout(60);
        }
        await pass(); await page.locator('.land').waitFor(); await look('map' + y); await yearOn(page, bad, 'year ' + y, { Merimde: '5000 BCE', 'Faiyum lake': '4000 BCE', Badari: '4400 BCE' }[t.site]); await big();
        await page.locator('.scene').waitFor(); await page.locator('.acts .big').waitFor(); await look('flood' + y);
        if (!/good|huge|high|low|weak|right/.test(await page.locator('.words b').allTextContents())) bad('the level of the flood is not bold'); await big();
        await page.locator('.land').waitFor(); await page.locator('.acts .big').waitFor(); await look('mapflood' + y); await big();
        while (!await page.locator('.board.picking').count()) { if (await page.locator('.acts .big:enabled').count()) { if (await page.locator('.scene').count()) await look('mud' + y); await big(); } await page.waitForTimeout(60); }
        if (/Huts left/.test(await page.locator('.left').textContent())) { await look('rebuild' + y); await huts(t.rebuild || t.home); await big(); await page.locator('.left', { hasText: 'Fields' }).waitFor(); }
        await look('plant' + y);
        const order = await page.evaluate(async site => { const m = await import('./js/data/land.js'); return m.everyTile.filter(x => m.kindOf(site, x) !== 'high' && m.kindOf(site, x)).sort((a, b) => m.level(site, a) - m.level(site, b)); }, { Merimde: 'merimde', 'Faiyum lake': 'faiyum', Badari: 'badari' }[t.site]);
        for (const f of order) { if (!await page.locator('.acts .big:disabled').count()) break; const x = page.locator(`.hit[data-tile="${f}"]`); if (await x.count()) await x.click(); }
        await look('sown' + y); await big();
        await page.locator('.scene').waitFor(); await look('grow' + y); await big();
        await page.locator('.acts .big', { hasText: 'Cut it all' }).waitFor(); await look('ripe' + y);
        const tally = n => page.locator('.tally b').nth(n).textContent(); if (await tally(0) !== '0') bad('the wheat total does not start at 0');
        await page.locator('.board .hit').first().click(); if (!/^(2|½)$/.test(await tally(0))) bad('the wheat total did not grow: ' + await tally(0)); await look('tally' + y); await big();
        if (t.site === 'Faiyum lake') {
          const many = { low: 1, normal: 2, high: 4 }[t.floods[y - 1]];
          await big(); await page.locator('.lake').waitFor(); await look('fishing' + y);
          if (await page.locator('.lake [data-fish]').count() !== many) bad('the flood did not set the number of fish');
          for (let i = 0; i < 2 * many && await page.locator('.lake [data-fish]').count(); i++) {      // hold a finger on a fish until the boat gets there
            const had = await page.locator('.lake [data-fish]').count(), b = await page.evaluate(() => { const g = document.querySelector('.lake [data-fish]'), m = g.getScreenCTM(); return { x: m.e, y: m.f }; });
            await page.touchscreen.tap(b.x, b.y);
            await page.waitForFunction(n => document.querySelectorAll('.lake [data-fish]').length < n, had, { timeout: 9000 }).catch(() => bad('the boat could not reach a fish')); await page.waitForTimeout(1200);
          }
          await page.locator('.acts .big', { hasText: 'Next' }).waitFor(); if (await tally(1) !== String(many)) bad('the fish total is wrong'); await look('caught' + y); await big();
        }
        await page.locator('.sums').waitFor(); await look('harvest' + y); await big(); await shareFood(y);
        for (;;) {                                                                               // messages, and maybe welcome a family
          await page.waitForTimeout(80);
          const s = await page.evaluate(() => JSON.parse(localStorage['whatif.games'] || '{}')), g = Object.values(s)[0];
          if (g.years.length >= y || !await page.locator('.land').count()) break;
          if (await page.locator('.stepper').count()) { await look('spare' + y); if (y === 1) await page.locator('.step').nth(1).click(); await big(); if (y === 1) { await huts('high'); await look('welcome'); } }
          await big();
        }
        if (y === 2) await answer();
        if (y === 3) {                                                                          // the harvest song
          await pass(); await pop('big'); await big(); await page.locator('.song').waitFor();
          const note = (r, b) => page.locator('.beats').nth(r).locator('.note').nth(b);
          for (const [r, b] of [[0, 0], [2, 3], [3, 1], [3, 5]]) await note(r, b).click();
          if (await page.locator('.note[aria-pressed=true]').count() !== 6) bad('the song has the wrong notes');
          await page.locator('.song .listen').click(); await page.locator('.note.now').first().waitFor(); await look('song');
          await page.locator('.song .listen').click(); if (await page.locator('.note.now').count()) bad('the song did not stop');
          await big(); await big(); await look('party'); await big(); await answer(); await pop('bomb');
        }
        if (y === 1) {                                                                          // leave, come back, reload
          const step = await page.evaluate(() => Object.values(JSON.parse(localStorage['whatif.games']))[0].step);
          await page.reload(); await page.locator('.play').waitFor();
          const after = await page.evaluate(() => Object.values(JSON.parse(localStorage['whatif.games']))[0].step);
          if (after !== step) bad('the game did not resume at the same step');
          await page.locator('#home').click(); await page.locator('.who').waitFor();
          for (const b of await page.locator('[data-player]').all()) await b.click();
          await page.locator('[data-page=nile1]').getByText('Keep playing').click();
          await pop('big');
          for (const _ of t.levels) {                                                            // everyone paints a pot
            await pass(); await page.locator('.crowd [data-item=potter]').waitFor(); await look('pot'); await card('jar'); await look('bake'); await card('black'); await big();
            const box = await page.locator('.canvas').boundingBox(), at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
            await page.locator('[data-tool=zigzag]').click(); await page.locator('[data-paint=yellow]').click(); await page.mouse.click(...at(.5, .72));
            await page.locator('[data-tool=boat]').click(); await page.locator('[data-paint=white]').click(); await page.mouse.click(...at(.5, .5));
            await page.locator('[data-tool=brush]').click(); await page.mouse.move(...at(.3, .4)); await page.mouse.down(); for (let i = 1; i < 9; i++) await page.mouse.move(...at(.3 + i * .05, .4 + (i % 2) * .04)); await page.mouse.up();
            await page.locator('[data-tool=dots]').click(); await page.mouse.click(...at(.5, .6)); await page.locator('.wipe').click();
            if (await page.locator('.canvas [data-paint] path').count() !== 3) bad('the pot has the wrong paint on it');
            await look('painted'); await big(); await big();
          }
          await look('pots'); await big(); await answer();
        }
      }
      await page.locator('.finale').waitFor(); await look('ending');
      const earned = await page.evaluate(() => Object.values(JSON.parse(localStorage['whatif.games']))[0].ending), name = await page.locator('.finale h1').textContent();
      if (!/1 of 8/.test(await page.locator('.finale').innerText())) bad('the ending was not counted');
      await page.reload(); await page.locator('.finale').waitFor(); if (await page.locator('.finale h1').textContent() !== name || !await page.locator('.new').count()) bad('the ending changed after a reload');
      await big();
      await pass(); await page.locator('.times').waitFor(); await look('timelines');            // 6 timelines
      if (await page.locator('.times .folk .person').count() !== t.levels.length) bad('the players are not on Your Egypt');
      const deck = page.locator('.deck article'), n = await deck.count();
      for (let i = 0; i < n; i++) {
        if (await deck.nth(i).locator('.finger').count() !== 1) bad(`the finger does not point at card ${i + 1}`);
        if (i % 2) await deck.nth(i).locator('.side.mine .flip').click(); else await deck.nth(i).locator('.side.mine').click({ position: { x: 60, y: 14 } });
        await deck.nth(i).locator('.side.real .kin').waitFor();
      }
      if (!/every card/.test(await page.locator('.flips').textContent())) bad('the flipped cards are not counted');
      await page.waitForTimeout(450); await look('real'); if (SHOTS) await page.locator('.times').screenshot({ path: path.join(SHOTS, `${t.name.replace(' ', '')}-real.png`) });
      await deck.first().locator('.side.real .flip').click(); await deck.first().locator('.side.mine').waitFor();
      await big(); await page.locator('.acts .card').first().click(); await big();
      for (const l of t.levels) {                                                                // 7 journal
        await pass(); await page.locator('.page').waitFor();
        if (l === 6) { await page.locator('.chips.picture button').first().click(); await page.locator('.chips.word button').nth(1).click(); }
        else for (const x of await page.locator('textarea').all()) await x.fill('We tested <b>this</b> & it worked.');
        await look('journal'); await big();
      }
      if (seen.join() !== 'bomb,bomb,bomb,big,big,bomb,big,bomb') bad('the pop-ups came in the wrong order: ' + seen);
      await page.locator('.crowd').waitFor(); await look('end'); if (!/What if/.test(await words())) bad('no clue for another ending'); await big();
      await page.locator('.who').waitFor(); await page.locator('[data-player]').first().click();
      if (await page.getByText('Keep playing').count()) bad('a finished game was not cleared');
      await page.getByText('My journal (1 of 14 endings)').click(); await page.locator('.book .page').first().waitFor(); await look('book');
      if (t.levels[0] > 6 && !(await page.locator('.book .page:not(.endings):not(.found)').first().innerText()).includes('We tested <b>this</b> & it worked.')) bad('the journal lost what was typed');
      if (await page.locator('.shelf .got').count() !== 1 || await page.locator('.shelf article').count() !== 14 || await page.locator('.shelf .got').getAttribute('data-ending') !== earned) bad('the journal does not show the ending that was found');
      if (await page.locator('.found [data-pop]').count() !== 8) bad('the journal did not keep the Fact Bombs and Big Pictures');
      await page.locator('.found summary').first().click(); await look('collection');
      if (SHOTS) await page.locator('.endings').first().screenshot({ path: path.join(SHOTS, `${t.name.replace(' ', '')}-endings.png`) });
      if (await page.locator('.book .mypot [data-paint] path').count() !== 3 || await page.locator('.book .mypot .listen').count() !== 1) bad('the journal lost the pot or the song');
      if (await page.locator('.book .page:not(.endings):not(.found) b').count()) bad('journal text was treated as HTML');
      // Play again: the floods are different, and the Sage says so
      await page.locator('.go .big').click(); await page.locator('.who').waitFor(); await page.locator('[data-player]').first().click(); await page.locator('[data-page=nile1] .big').click(); await page.locator('.play').waitFor();
      const again = await page.evaluate(() => Object.values(JSON.parse(localStorage['whatif.games'])).at(-1));
      if (!again.again || again.floods.join() === (t.floods || firstFloods).join()) bad('the next game brought the same floods');
      if (!(await page.evaluate(() => window.flashes) > 3)) bad('the Sage does not flash when he starts to talk');
      console.log(`✓ ${t.name} on ${t.screen}`);
    } catch (e) {
      bad('stopped: ' + e.message.split('\n')[0] + ' | words: ' + await words().catch(() => ''));
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'FAILED-' + t.name.replace(' ', '') + '.png') });
    }
    await ctx.close();
  }));

  // The rules: check harvest reach for every place, flood and idea
  const page = await browser.newPage(); await page.goto(base);
  const r = await page.evaluate(async () => { const m = await import('./js/chapter/nile1.js'); return [m.reach({ site: 'merimde' }, 'normal'), m.reach({ site: 'badari' }, 'low'), m.reach({ site: 'faiyum', idea: 'ditch' }, 'low'), m.reach({ site: 'merimde', idea: 'ditch' }, 'high'), m.reach({ site: 'faiyum', idea: 'ditch' }, 'low', false),
    m.plots({ families: 3, site: 'merimde', huts: [0, 1, 7] }), m.plots({ families: 6, site: 'merimde', huts: [2] }), m.spoiled({ stored: 7, huts: [1, 2, 3] }, 3), m.spoiled({ stored: 6, huts: [1, 2, 3] }, 1),
    m.homes(m.giveTiles({ site: 'badari', home: 'bank', families: 3 })).join('')]; });   // a game saved by v01.0001
  if (r.join() !== '4,2,3,5,1,4,10,4,1,bankbankbank') problems.push('rules: got ' + r.join());
  // Every chapter teaches all four subjects, and games saved before the arts were added open at the right step
  const taught = await page.evaluate(async () => { const m = await import('./js/chapter/nile1.js'), all = m.STEPS.flatMap(x => x.teaches || []), name = (step, more) => m.STEPS[m.openGame({ step, ...more }).step].run.name;
    return [['arts', 'science', 'history', 'geography'].filter(x => !all.includes(x)).join(), [name(4), name(5), name(6), name(8), name(8, { ending: 'hill' }), name(9)].join(), m.openGame({ step: 6, arts: true }).step]; });
  if (taught[0]) problems.push('chapter 1 does not teach: ' + taught[0]);
  if (taught[1] !== ',clay,idea,party,ending,timelines' && taught[1] !== 'run,clay,idea,party,ending,timelines' || taught[2] !== 6) problems.push('old saved games open at the wrong step: ' + taught);
  // The land: every village has two fields at each level, room on the hills for six huts, and fields the water can reach
  const land = await page.evaluate(async () => {
    const m = await import('./js/data/land.js'), out = [];
    for (const site in m.LANDS) {
      for (let n = 1; n <= 5; n++) if (m.everyTile.filter(t => m.level(site, t) === n).length !== 2) out.push(`${site}: level ${n} does not have two fields`);
      if (m.buildable(site, 'high').length < 6) out.push(`${site}: too few hills`);
      for (const t of m.everyTile.filter(t => m.level(site, t) < 9)) if (![t - m.COLS, t + m.COLS, t % m.COLS ? t - 1 : -1, (t + 1) % m.COLS ? t + 1 : -1].some(u => u >= 0 && u < m.COLS * m.ROWS && (/[wr]/.test(m.letter(site, u)) || m.level(site, u) < m.level(site, t)))) out.push(`${site}: water cannot reach tile ${t}`);
    }
    return out;
  });
  problems.push(...land);
  // Replay: plays the numbers of every kind of game, and checks that each ending can be earned
  const replay = await page.evaluate(async () => {
    const m = await import('./js/chapter/nile1.js'), e = await import('./js/chapter/endings.js'), d = await import('./js/data/land.js'), { ENDINGS } = await import('./js/data/nile1.js'), { FACTS } = await import('./js/data/facts.js');
    const R = m.RULES, out = [], seen = {};
    const game = (site, floods, home, grow, idea) => {
      const g = { site, families: R.families, stored: 0, years: [], huts: [] };
      const place = (n, kind) => { for (let i = 0; i < n; i++) { const k = kind === 'mix' ? ['high', 'bank', 'desert'][i % 3] : kind, free = x => d.buildable(site, x).reverse().find(t => !g.huts.includes(t)); g.huts.push(free(k) ?? free()); } };
      place(R.families, home);
      for (let n = 1; n <= 3; n++) {
        if (n === 3) {
          if (idea === 'trade' && g.stored < R.trade || idea === 'move' && m.homes(g).every(k => k === 'high')) return;
          g.idea = idea; if (idea === 'trade') g.stored -= R.trade;
          if (idea === 'move') { g.huts = g.huts.filter(t => d.kindOf(site, t) === 'high'); place(g.families - g.huts.length, 'high'); }
        }
        const wet = m.reach(g, floods[n - 1]), hit = g.huts.filter(t => d.level(site, t) <= m.reach(g, floods[n - 1], false));
        if (hit.length) g.stored -= m.spoiled(g, hit.length);
        g.huts = g.huts.filter(t => !hit.includes(t)); place(hit.length, home);
        const fields = d.everyTile.filter(t => d.kindOf(site, t) && d.kindOf(site, t) !== 'high' && !g.huts.includes(t)), seeds = Math.min(m.plots(g), fields.length), mud = Math.min(seeds, fields.filter(t => d.level(site, t) <= wet).length);
        let left = g.stored + Math.floor(mud * R.mudField + (seeds - mud) * R.dryField) + (site === 'faiyum' ? R.fish[floods[n - 1]] : 0) - g.families * R.eats, gone = 0;
        if (left < 0 && g.idea === 'trade') left += R.help;
        if (left < 0) { gone = Math.min(g.families - 1, Math.ceil(-left / R.eats)); g.families -= gone; left = 0; }
        g.huts = g.huts.slice(0, g.families); g.stored = left;
        const joined = n < 3 ? Math.max(0, Math.min(grow, Math.floor(left / R.welcome), R.maxFamilies - g.families)) : 0;
        g.families += joined; g.stored -= joined * R.welcome; place(joined, home);
        g.years.push({ flood: floods[n - 1], gone, hit: hit.length });
      }
      return e.endingOf(g);
    };
    let games = 0;
    for (const site in d.LANDS) for (const floods of e.FLOOD_PLANS) for (const home of ['high', 'bank', 'desert', 'mix']) for (const grow of [0, 1, 9]) for (const idea of ['ditch', 'move', 'trade']) { const x = game(site, floods, home, grow, idea); if (x) { games++; seen[x] = (seen[x] || 0) + 1; } }
    for (const id in ENDINGS) { if (!(seen[id] > games * .03)) out.push(`ending ${id} is too rare: ${seen[id] || 0} of ${games} games`); if (seen[id] > games * .3) out.push(`ending ${id} is too common`); if (!FACTS[ENDINGS[id].fact]) out.push(`ending ${id} has no checked fact`); }
    for (const id in seen) if (!ENDINGS[id]) out.push(`ending ${id} has no words`);
    for (let i = 0; i < 400; i++) { const last = e.pickFloods(false).join(), next = e.pickFloods(false, last); if (next.join() === last || new Set(next).size < 2) { out.push('floods repeated'); break; } }
    return out;
  });
  problems.push(...replay);
  await browser.close(); server.close();
  if (problems.length) { console.log('\n' + problems.length + ' problems:\n' + problems.join('\n')); process.exit(1); }
  console.log('All checks passed.');
})();
