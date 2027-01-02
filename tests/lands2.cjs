/* The What If Atlas: plays The Two Lands in a real browser, and checks its rules.
 * TAG: TESTS-LANDS2
 * Usage: node tests/lands2.cjs [folder for screenshots]     Needs Playwright with Chromium.
 * MOTION=1 keeps the animations on. ONLY='level 6' plays one run. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const yearOn = require('./year.cjs');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], problems = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const RUNS = [
  { name: 'level 6', size: [390, 744], levels: [6], idea: 'city', style: 'kind' },
  { name: 'level 8', size: [375, 611], levels: [8], idea: 'write', style: 'kind', back: true },
  { name: 'level 10', size: [820, 1180], levels: [10], idea: 'crown', style: 'forget', wrong: true },
  { name: 'level 12', size: [1180, 820], levels: [12], idea: 'write', style: 'soldiers' },
  { name: 'together', size: [390, 744], levels: [6, 10], idea: 'crown', style: 'kind' },
];

(async () => {
  // --- The rules: thousands of games by numbers ------------------------------------------------------------------
  {
    const R = await import('../js/chapter/rules2.js'), T = await import('../js/data/lands2.js'), { FACTS } = await import('../js/data/facts.js'), seen = {}, any = a => a[Math.floor(Math.random() * a.length)];
    const play = (idea, smart) => {
      const g = R.newState(Math.random() < .5), goods = () => R.GOODS.reduce((n, x) => n + g.store[x], 0);
      for (let trip = 1; trip <= 3; trip++) {
        if (trip === 2) R.floodComes(g); if (trip === 3) R.choose(g, idea);
        const have = R.supplies(g), due = id => g.towns[id].promise === 'made' && (id === g.hungry || trip === 3);
        const go = smart ? [...R.TOWNS].sort((a, b) => due(b) - due(a) || g.towns[a].joined - g.towns[b].joined || (trip === 1 ? R.isNorth(b) - R.isNorth(a) : 0)).slice(0, R.stops(g)) : [...R.TOWNS].sort(() => Math.random() - .5).slice(0, R.stops(g));
        const load = smart ? go.map(id => due(id) && have.food ? 'food' : g.towns[id].wants.find(x => have[x])).filter(Boolean) : [];
        while (load.length < R.room(g)) load.push(smart && have.food ? 'food' : any(Object.keys(have).filter(x => have[x] > load.filter(y => y === x).length)));
        const before = goods(); R.load(g, load.slice(0, R.room(g)));
        for (const id of go) for (let n = 0; n < R.asks(g); n++) {
          const w = R.ways(g, id); if (!w.length) break;
          const way = smart ? w.find(x => x === 'keep') || w.find(x => g.towns[id].wants.includes(x.slice(6))) || w.find(x => x === 'feast' || x === 'promise') : any(w);
          if (way) R.ask(g, id, way);
          for (const [k, t] of Object.entries(g.towns)) if (t.hearts < 0 || t.hearts > 3 || (t.hearts === 3 && !t.joined) || (t.soldiers && !t.joined)) problems.push(`${k} has impossible numbers: ${JSON.stringify(t)}`);
        }
        R.unload(g); if (goods() < 0 || Object.values(g.store).some(n => n < 0) || before < 0) problems.push('the store went below nothing');
        if (trip > 1) R.promisesDue(g);
      }
      if (R.TOWNS.some(id => g.towns[id].promise === 'made')) problems.push('a promise was never counted');
      const e = R.endingsOf(g); for (const x of e) { seen[x] = 1; if (!T.ENDINGS[x]) problems.push('no words for ending ' + x); }
      return e;
    };
    let good = 0; for (let i = 0; i < 1500; i++) good += play(['crown', 'write', 'city'][i % 3], true)[0] !== 'friends';
    if (good < 1200) problems.push(`a careful player wins only ${good} of 1500 games`);
    for (let i = 0; i < 3000; i++) play(['crown', 'write', 'city'][i % 3], false);
    for (const e in T.ENDINGS) { if (!seen[e]) problems.push(`the ending ${e} never came up`); for (const f of T.ENDINGS[e].facts) if (!FACTS[f]) problems.push('no fact ' + f); }
    for (const k in T.QUESTIONS) for (const l of [6, 8, 10, 12]) if (!T.QUESTIONS[k][l]) problems.push(`no ${k} question at level ${l}`);
  }

  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch();

  await Promise.all(RUNS.filter(t => !process.env.ONLY || process.env.ONLY === t.name).map(async t => {
    const [width, height] = t.size, ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' }), page = await ctx.newPage();
    page.setDefaultTimeout(process.env.MOTION ? 15000 : 8000);
    const bad = m => problems.push(`${t.name}: ${m}`);
    page.on('pageerror', e => bad('error: ' + e.message)); page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) bad('console: ' + m.text()); });
    let n = 0;
    const look = async name => {
      const r = await page.evaluate(() => {
        const box = e => e.getBoundingClientRect(), all = s => [...document.querySelectorAll(s)], chips = all('.chip').map(box), panel = document.querySelector('.full .panel:not([hidden])'), p = panel && box(panel);
        return { odd: document.body.innerText.match(/.{0,20}(\[object|undefined|NaN|\bnull\b|\{\w+\}).{0,20}/)?.[0], wide: document.documentElement.scrollWidth - innerWidth,
          small: all('button:not(.w), textarea, summary').filter(e => e.offsetParent).map(e => [e, box(e)]).filter(([, b]) => b.width && (b.width < 43.5 || b.height < 43.5)).map(([e, b]) => `${e.className} ${e.textContent.slice(0, 20)} ${Math.round(b.width)}x${Math.round(b.height)}`),
          clash: chips.some((a, i) => chips.some((b, j) => j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)), cut: chips.some(c => c.left < 0 || c.right > innerWidth),
          under: p && !document.querySelector('.head')?.childElementCount && chips.some(c => c.bottom > p.top + 2 && c.right > p.left && c.left < p.right) };
      });
      if (r.odd) bad(`${name}: broken text: ${r.odd}`); if (r.wide > 0) bad(`${name}: ${r.wide}px wider than the screen`); if (r.small.length) bad(`${name}: small targets: ${r.small.join(' | ')}`);
      if (r.clash) bad(`${name}: map buttons overlap`); if (r.cut) bad(`${name}: a map button is cut off`); if (r.under) bad(`${name}: the words cover a town`);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `l2-${t.name.replace(' ', '')}-${String(++n).padStart(2, '0')}-${name}.png`) });
    };
    const big = () => page.locator('.acts .big:enabled').last().click({ force: true });
    const words = () => page.locator('.words').textContent();
    const game = () => page.evaluate(() => Object.entries(JSON.parse(localStorage['whatif.games'] || '{}')).find(([k]) => k.endsWith('@lands2'))?.[1]);
    const R = await import('../js/chapter/rules2.js');
    let trip = 0, plan = [], stopped = 0, backed = false, reloaded = false, pops = 0, askQ = 0;
    const names = { hierakonpolis: 'Hierakonpolis', naqada: 'Naqada', buto: 'Buto', farkha: 'Tell el-Farkha' };
    /** Looks at the screen, and does the next sensible thing. Gives back false at the end. */
    const act = async () => {
      await page.waitForFunction(() => document.querySelector('.who, .acts button:not(:disabled), .pull:not(:disabled), .atlas'));
      if (await page.locator('.who').count()) return false;
      const has = s => page.locator(s).count();
      if (await has('.cutskip')) { await page.locator('.cutskip').click(); await page.locator('.cutscene').waitFor({ state: 'detached' }); }
      if (await has('.bomb, .bigpic, .pop-bomb, .banner')) { pops++; await look('pop'); await big(); return true; }
      if (await has('.packing')) {
        const g = await game(); trip++; stopped = 0;
        const have = R.supplies(g), due = id => g.towns[id].promise === 'made';
        plan = [...R.TOWNS].sort((a, b) => due(b) - due(a) || g.towns[a].joined - g.towns[b].joined || (trip === 1 ? R.isNorth(b) - R.isNorth(a) : 0)).slice(0, R.stops(g));
        const want = t.style === 'soldiers' && trip < 3 ? ['soldiers', 'soldiers', 'food'] : plan.map(id => due(id) && t.style !== 'forget' && have.food ? 'food' : g.towns[id].wants.find(x => have[x])).filter(Boolean);
        await look('load' + trip);
        for (const x of [...want, 'food', 'food', 'ivory', 'ebony']) { const b = page.locator(`[data-good="${x}"]:enabled`); if (await b.count()) await b.click(); }
        if (trip === 1) { await page.locator('button.slot').first().click(); if (await page.locator('button.slot').count() !== 2) bad('nothing came off the boat'); await page.locator(`[data-good="${want[0]}"]`).click(); }
        await look('loaded' + trip); await big(); return true;
      }
      if (await has('.atlas')) {
        if (await has('.acts .big')) { await look('sailed'); await big(); return true; }
        if (!trip) {
          await look('map'); await yearOn(page, bad, 'the towns', '3150 BCE'); for (const id of R.TOWNS) { await page.locator('.chip', { hasText: names[id] }).click(); await page.locator('.head h2').waitFor(); if (id === 'buto' || id === 'hierakonpolis') await look('card-' + id); await page.locator(id === 'naqada' ? '.shut' : '.acts .big').first().click(); if (id === 'naqada') await page.locator('.chip', { hasText: 'Abydos' }).click(), await page.locator('.acts .big').click(); }
          await page.locator('.acts .big', { hasText: 'Load up' }).waitFor(); await look('ready'); await big(); return true;
        }
        await look('choose'); const to = plan[stopped++];
        await page.locator('.chip', { hasText: names[to] }).click(); await page.locator('.acts .big', { hasText: 'Sail here' }).click();
        await page.locator('.acts .big', { hasText: 'Go ashore' }).waitFor(); return true;
      }
      if (await has('.town-view') && await has('.acts .card')) {
        const ids = await page.locator('.acts .card').evaluateAll(a => a.map(e => e.dataset.id));
        if (stopped === 1 || trip === 3) await look('town' + trip);
        const g = await game(), at = g.towns[g.at], pick = t.style === 'soldiers' && ids.includes('soldiers') ? 'soldiers' : (t.style !== 'forget' && ids.find(x => x === 'keep')) || ids.find(x => at.wants.includes(x.slice(6))) || ids.find(x => x === 'promise') || ids.find(x => x === 'feast') || ids[0];
        await page.locator(`.acts [data-id="${pick}"]`).click(); await look('did-' + pick.split(':')[0]);
        if (t.back && !backed) {                                                    // Back takes the choice again, and the game is as it was
          backed = true; await page.locator('.back').click(); await page.locator('.acts .card').first().waitFor();
          if ((await page.locator('.acts .card').evaluateAll(a => a.map(e => e.dataset.id))).join() !== ids.join()) bad('Back did not offer the same choices'); await page.locator(`.acts [data-id="${pick}"]`).click();
        }
        await big(); return true;
      }
      if (await has('.pull')) {
        await look('pull'); const all = ['0updown', '1sideways', '1updown', '0sideways'];
        for (const p of all) { await page.locator(`[data-pull="${p}"]`).click(); await page.waitForTimeout(process.env.MOTION ? 1500 : 40); if (p !== '0sideways' && !/holds/.test(await words())) bad(`pulling ${p} should hold: ${await words()}`); }
        await page.locator('.acts .big').waitFor(); await look('pulled'); await big(); return true;
      }
      if (await has('[data-sign]')) { await look('sign'); for (const x of ['sun', 'boat', 'fish']) await page.locator(`[data-sign=${x}]`).click(); if (!/Boat Fish/.test(await page.locator('.signname').textContent())) bad('the name sign is wrong'); await look('signed'); await big(); return true; }
      if (await has('.working .canvas')) {
        const b = await page.locator('.canvas').boundingBox(); await page.locator('[data-tool=hippo]').click(); await page.touchscreen.tap(b.x + b.width * .4, b.y + b.height * .62); await page.locator('[data-tool=boat]').click(); await page.touchscreen.tap(b.x + b.width * .62, b.y + b.height * .66); await page.touchscreen.tap(b.x + b.width * .5, b.y + b.height * .5);
        if (await page.locator('[data-marks] .cut').count() !== 3) bad('carving did not work'); await page.locator('.wipe').click(); if (await page.locator('[data-marks] .cut').count() !== 2) bad('Undo did not work'); await look('carve'); await big(); return true;
      }
      if (await has('.acts [data-id=crown]')) { await look('idea'); await page.locator(`.acts [data-id=${t.idea}]`).click(); await big(); return true; }
      if (await has('.acts [data-id=turtle]')) { await look('shape'); await page.locator('.acts [data-id=turtle]').click(); return true; }
      if (await has('.acts [data-id=two]')) { await look('guess'); await page.locator(`.acts [data-id=${t.wrong ? 'one' : 'two'}]`).click(); return true; }
      if (await has('.acts [data-id="0"]')) { askQ++; await look('question'); if (t.wrong) await page.locator('.acts [data-id="1"]').click(); await page.locator('.acts [data-id="0"]').click(); await big(); return true; }
      if (await has('.times')) { await look('times'); for (const f of await page.locator('.side.mine .flip').all()) await f.click(); await page.waitForTimeout(process.env.MOTION ? 900 : 50); await look('real'); if (SHOTS) await page.locator('.times').screenshot({ path: path.join(SHOTS, `l2-${t.name.replace(' ', '')}-cards.png`) }); await big(); return true; }
      if (await has('.show .page')) { if (await has('.chips.word')) { await page.locator('.chips.picture button').first().click(); await page.locator('.chips.word button').first().click(); } else for (const x of await page.locator('textarea').all()) await x.fill('With <b>gifts</b>.'); await look('journal'); await big(); await page.waitForTimeout(60); return true; }
      if (await has('.finale')) { await look('ending'); console.log(`  ${t.name}: ${(await game()).ending}`); }
      else if (await has('.gossip, .crowd, .lab') || /flood|promise/.test(await words())) await look('say');
      if (trip === 2 && !reloaded && !await has('.town-view')) { reloaded = true; const s = (await game()).step; await page.reload(); await page.locator('.play').waitFor(); if ((await game()).step !== s) bad('the step changed after a reload'); return true; }
      await big(); return true;
    };
    try {
      await page.goto(base); await page.getByText('Open the book').click();
      for (const [i, l] of t.levels.entries()) { await page.locator('.add').click(); await page.locator('#pname').fill('Tester' + i); await page.locator(`[data-level="${l}"]`).click(); await page.getByText('Join the game').click(); }
      for (const p of await page.locator('[data-player]').all()) await p.click();
      await look('pages'); await page.locator('[data-page=lands2] .big').click(); await page.locator('.play').waitFor();
      let k = 0; while (k++ < 220 && await act()) await page.waitForTimeout(process.env.MOTION ? 350 : 25);
      if (k > 200) bad('the chapter never ended: ' + await words());
      if (trip !== 3) bad(`played ${trip} trips`); if (pops !== 8) bad(`saw ${pops} pops, not 8`); if (askQ !== 3) bad(`saw ${askQ} questions`);
      if (await game()) bad('a finished game was not cleared');
      await page.locator('[data-player]').first().click(); await page.getByText('My journal').click(); await look('book');
      const text = await page.locator('.book').innerText();
      if (!/Ending: /.test(text) || !/The Two Lands. Found: 1 of 6/.test(text) || await page.locator('.book .mypot .icon').count() < 1) bad('the journal page is missing something');
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `l2-${t.name.replace(' ', '')}-book-all.png`), fullPage: true });
      console.log(`✓ ${t.name}`);
    } catch (e) {
      bad('stopped: ' + e.message.split('\n')[0] + ' | words: ' + await words().catch(() => ''));
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `FAILED-l2-${t.name}.png`) });
    }
    await ctx.close();
  }));
  // Every chapter has to teach all four subjects
  { const page = await browser.newPage(); await page.goto(base); const has = await page.evaluate(async () => (await import('./js/chapter/lands2.js')).STEPS.flatMap(s => s.teaches || [])); for (const x of ['arts', 'science', 'history', 'geography']) if (!has.includes(x)) problems.push(`The Two Lands does not teach ${x}`); }
  await browser.close(); server.close();
  if (problems.length) { console.log('\n' + problems.length + ' problems:\n' + [...new Set(problems)].join('\n')); process.exit(1); }
  console.log('All checks passed.');
})();
