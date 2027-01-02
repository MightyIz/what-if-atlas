/* The What If Atlas: plays "20 Years on the Nile" in a real browser, and checks its rules.
 * TAG: TESTS-NILE20
 * Usage: node tests/nile20.cjs [folder for screenshots]     Needs Playwright with Chromium.
 * MOTION=1 keeps the animations on. ONLY='level 6' plays one run. YEARS=3 stops early.
 * Follows the Sage's tips by touch at every level, on iPhone and iPad sizes. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const yearOn = require('./year.cjs');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json' };
const RUNS = [{ level: 6, size: [390, 744] }, { level: 8, size: [375, 611] }, { level: 10, size: [820, 1180] }, { level: 12, size: [1180, 820], lazy: true }];
const problems = [];

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const base = `http://localhost:${server.address().port}/`, browser = await chromium.launch();

  // --- The rules: whole games played by numbers -----------------------------------------------------------
  {
    const page = await browser.newPage(); await page.goto(base);
    problems.push(...await page.evaluate(async () => {
      const R = await import('./js/chapter/rules20.js'), T = await import('./js/data/nile20.js'), { FACTS } = await import('./js/data/facts.js'), { compare, STEPS } = await import('./js/chapter/nile20.js'), out = [];
      const play = (level, acts, skip) => {
        const g = R.newState(level);
        while (g.year <= 20 && !R.done(g)) {
          const before = R.grain(g), got = R.riverRises(g), total = Object.values(got).reduce((a, b) => a + b, 0);
          if (R.grain(g) !== before + total) out.push('the harvest does not add up');
          if (g.year === 4) g.damp = true;                       // the damp sand test always ends with the right answer
          for (let i = 0; i < acts; i++) { if (Math.random() < skip) continue; const a = R.advice(g); if (a.tip === 'done') break; if (!T.TIPS[a.tip]) out.push('no words for tip ' + a.tip); if (!R.follow(g, a)) { out.push(`the tip ${a.tip} cannot be done`); break; } }
          R.endYear(g);
          for (const id of R.ids(g)) { const t = g.towns[id]; if (t.people < 1 || t.grain < 0 || t.workers < 0 || t.workers > t.people || t.people > R.mostOf(id)) out.push(`${id} has impossible numbers: ${JSON.stringify(t)}`); }
          if (g.blocks > R.roof(g)) out.push('the pyramid went past the granite');
        }
        return g;
      };
      const rate = (n, ...a) => { let k = 0; for (let i = 0; i < n; i++) k += R.done(play(...a)); return k / n; };
      for (const l of [6, 8, 10, 12]) if (rate(80, l, 6, 0) < .97) out.push(`level ${l}: following every tip does not finish the pyramid`);
      if (rate(400, 6, 4, .5) < .7) out.push('level 6 is too hard');
      if (rate(150, 12, 3, .4) > .5) out.push('level 12 is too easy');
      const idle = play(8, 0, 0); if (idle.blocks) out.push('a pyramid was built without bread');
      const seen = new Set(); for (let i = 0; i < 900; i++) seen.add(R.endingOf(play([6, 8, 10, 12][i % 4], 1 + i % 4, (i % 7) / 9)));
      for (const e in T.ENDINGS) if (!seen.has(e)) out.push(`the ending ${e} never came up`);
      for (let i = 0; i < 200; i++) { const f = R.pickFloods(6), e = Object.values(R.pickEvents()); if (f.length !== 20 || f[0] !== 'normal' || f.filter(x => x === 'low').length !== 5) out.push('the floods are wrong'); if (new Set(e).size !== 7) out.push('a surprise is missing or repeated'); }
      for (const n of Object.values(T.PLACE_NOTES)) if (!FACTS[n.fact]) out.push('no fact ' + n.fact);
      for (const n of Object.values(T.EVENTS)) if (!FACTS[n.fact]) out.push('no fact ' + n.fact);
      for (const y in T.QUESTIONS) for (const l of [6, 8, 10, 12]) if (!T.QUESTIONS[y][l]) out.push(`no question for year ${y} at level ${l}`);
      { const g = R.newState(8); R.riverRises(g); const was = JSON.stringify(g); R.forecast(g); if (JSON.stringify(g) !== was) out.push('looking ahead changed the game'); }
      for (const [id] of R.goals(R.newState(8))) if (!T.GOALS[id]) out.push('no words for the goal ' + id);
      for (const k in T.LESSONS) if (!T.TIPS[k]) out.push('a lesson without a tip: ' + k);
      const g = play(8, 6, 0); g.took = g.year - 1; g.crew = { name: 'Stars of Khufu', marks: [] }; for (const r of compare(g)) for (const f of r.facts) if (!FACTS[f]) out.push('no fact ' + f);
      for (const x of ['arts', 'science', 'history', 'geography']) if (!STEPS.some(p => p.teaches?.includes(x))) out.push(`20 Years on the Nile does not teach ${x}`);
      return [...new Set(out)];
    }));
    await page.close();
  }

  // --- Playing it by touch ------------------------------------------------------------------------------------
  await Promise.all(RUNS.filter(t => !process.env.ONLY || process.env.ONLY === 'level ' + t.level).map(async t => {
    const [width, height] = t.size, ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: process.env.MOTION ? 'no-preference' : 'reduce' }), page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
    page.setDefaultTimeout(9000);
    const bad = m => problems.push(`level ${t.level}: ${m}`);
    page.on('pageerror', e => bad('error: ' + e.message));
    page.on('console', m => { if (m.type() === 'error' && !/fonts\.g|ERR_|Failed to load/.test(m.text())) bad('console: ' + m.text()); });
    let n = 0;
    const look = async name => {
      const r = await page.evaluate(() => {
        const box = e => e.getBoundingClientRect(), shown = e => e.offsetParent !== null || e.classList.contains('hit');
        const small = [...document.querySelectorAll('button:not(.w), textarea, summary, .hit')].filter(shown).map(e => [e, box(e)]).filter(([, b]) => b.width && (b.width < 43.5 || b.height < 43.5)).map(([e, b]) => `${e.className.baseVal ?? e.className} ${e.textContent.slice(0, 20)} ${Math.round(b.width)}x${Math.round(b.height)}`);
        const map = document.querySelector('.egypt'), panel = document.querySelector('.panel'), p = panel && box(panel), plan = !!document.querySelector('.nile20.open') && !document.querySelector('.head')?.childElementCount;
        const covered = plan && !document.querySelector('.learning') ? [...document.querySelectorAll('.nile20 .hit')].filter(e => { const b = box(e); return b.left < -1 || b.right > innerWidth + 1 || (b.bottom > p.top + 3 && b.right > p.left && b.left < p.right) || b.top < box(document.querySelector('.hud')).top; }).map(e => e.dataset.place) : [];
        return { odd: document.body.innerText.match(/.{0,20}(\[object|undefined|NaN|\bnull\b|\{\w+\}).{0,20}/)?.[0], wide: document.documentElement.scrollWidth - innerWidth, small, covered, scrolls: map && document.documentElement.scrollHeight - innerHeight > 1 };
      });
      if (r.odd) bad(`${name}: broken text: ${r.odd}`);
      if (r.wide > 0) bad(`${name}: ${r.wide}px wider than the screen`);
      if (r.small.length) bad(`${name}: small targets: ${r.small.join(' | ')}`);
      if (r.covered.length) bad(`${name}: cannot reach ${r.covered}`);
      if (r.scrolls) bad(`${name}: the map screen scrolls`);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `n20-${t.level}-${String(++n).padStart(2, '0')}-${name}.png`) });
    };
    const game = () => page.evaluate(() => Object.entries(JSON.parse(localStorage['whatif.games'] || '{}')).find(([k]) => k.endsWith('@nile20'))?.[1]);
    const advise = () => page.evaluate(async () => { const g = Object.entries(JSON.parse(localStorage['whatif.games'])).find(([k]) => k.endsWith('@nile20'))[1]; return (await import('./js/chapter/rules20.js')).advice(g); });
    const big = () => page.locator('.acts .big:enabled').last().click();
    const place = id => page.locator(`[data-place="${id}"] rect`).first().click();
    const drag = async (a, b, shot) => {
      const [p, q] = await page.evaluate(ids => ids.map(i => { const r = document.querySelector(`[data-place="${i}"] rect`).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }), [a, b]);
      const send = (type, at) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: at ? [at] : [] });
      await send('touchStart', p); for (let i = 1; i <= 6; i++) await send('touchMove', { x: p.x + (q.x - p.x) * i / 6, y: p.y + (q.y - p.y) * i / 6 });
      if (shot) await look(shot);
      await send('touchEnd'); if (await page.locator('.ghost').count()) bad('a boat was left in the air');
    };
    const kinds = [];
    /** After the report: the pyramid at its real size, a Fact Bomb or a Big Picture, at most one a year. Resolves with what came. */
    const extras = async () => {
      let came = '';
      for (let i = 0; i < 40; i++) {
        if (await page.locator('.bigpyramid').count()) {
          came += 'pyramid '; await look('size-block');
          for (const id of ['crew', 'whole']) { await page.locator(`[data-stop=${id}]`).click(); if (process.env.MOTION) await page.waitForTimeout(3200); await look('size-' + id); }
          const v = await page.evaluate(() => { const c = document.querySelector('.bigpyramid canvas'), b = c.getBoundingClientRect(), { view } = document.querySelector('.bigpyramid').view; return { k: view.k, w: b.width, h: b.height, x: b.x + b.width / 2, y: b.y + b.height / 2 }; });
          if (v.w / v.k < 235 || v.h / v.k < 150 || v.h < 200) bad('the whole pyramid does not fit on its screen');
          const two = (type, gap) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: gap ? [{ x: v.x - gap, y: v.y, id: 1 }, { x: v.x + gap, y: v.y, id: 2 }] : [] });
          await two('touchStart', 30); for (const gap of [45, 60, 90]) await two('touchMove', gap); await two('touchEnd');
          if (!(await page.evaluate(() => document.querySelector('.bigpyramid').view.view.k) > v.k * 2)) bad('two fingers do not zoom in on the pyramid');
          await page.locator('.bigpyramid .big').click(); return came;
        }
        if (await page.locator('.cutskip').count()) { await page.locator('.cutskip').click(); await page.locator('.cutscene').waitFor({ state: 'detached' }); }
        if (await page.locator('.panel[data-pop]').count()) { const k = await page.locator('.panel').getAttribute('data-pop'); kinds.push(k); came += k; await look(k + kinds.length); await big(); return came; }
        if (await page.locator('.finale, .times').count() || (await game())?.step > y0) return came;
        await page.waitForTimeout(25);
      }
      return came;
    };
    let y0 = 0;
    const sailQuestion = async () => {                                            // only the first boat each way asks. Answers wrongly first
      if (!await page.locator('.acts [data-id="up"]').count()) return;
      await look('sail'); const north = /north/.test(await page.locator('.words').textContent());
      await page.locator(`.acts [data-id="${north ? 'up' : 'down'}"]`).click(); await page.locator(`.acts [data-id="${north ? 'down' : 'up'}"]`).click(); await big();
    };
    /** The practice year, with a few wrong turns on the way. */
    const learn = async () => {
      const tap = s => page.locator(s).last().click({ force: true }),   // force: the button to tap next never stops moving
         told = async (re, name) => { await page.waitForFunction(r => new RegExp(r).test(document.querySelector('.words').textContent), re); await look('learn-' + name); };
      await told('goal', 'goal'); await big(); await told('Egypt', 'look'); await big(); await told('Tap Memphis', 'tap');
      await place('abydos'); await place('edfu'); await place('pyramid'); await told('Tap Memphis', 'still');
      await place('memphis'); await told('Tap Bakery', 'bakery'); if (await page.locator('.town button:enabled').count() !== 1) bad('practice: more than one button works');
      await tap('.shut'); await told('Memphis again', 'again'); await place('memphis'); await told('Tap Bakery', 'back');
      await tap('[data-make=bakery]'); await told('Tap Brewery', 'brewery'); await tap('[data-make=brewery]'); await told('4 builders', 'builders');
      for (let i = 0; i < 4; i++) await page.locator('.step').nth(1).click({ force: true });
      await told('Tap Done', 'done'); await tap('.town .big'); await told('Abydos', 'drag');
      await drag('memphis', 'abydos'); await told('Abydos', 'wrong-way'); await drag('abydos', 'memphis'); await told('[Tt]ap the grain', 'grain');
      await tap('.shut'); await told('Abydos', 'closed'); await drag('abydos', 'memphis'); await tap('.acts [data-id=grain]');
      await told('Tap Finish', 'finish'); await tap('.acts .big'); await told('4 stones', 'end'); await big();
    };
    const ready = () => page.locator('.acts .big', { hasText: 'Finish year' }).waitFor();
    let boats = 0;
    const act = async a => {
      const before = JSON.stringify((await game()).towns);
      if (a.to) {
        if (boats % 3 === 1) { await place(a.id); await page.locator('.send').click(); await place(a.to); } else await drag(a.id, a.to, boats ? '' : 'dragging');
        boats++;
        if (a.what) { await page.locator('.acts .card').first().waitFor(); if (boats === 1) await look('cargo'); await page.locator(`.acts [data-id="${a.what}"]`).click(); }
        await sailQuestion(); await ready();
      } else {
        await place(a.id); await page.locator('.town').waitFor();
        const make = page.locator(`[data-make="${a.tip}"]`), up = a.tip === 'builders' || a.tip === 'cutters';
        if (await make.count()) await make.click(); else for (let i = 0; i < (a.tip === 'nocutters' ? 3 : 1); i++) if (await page.locator('.job .step').nth(up ? 1 : 0).isEnabled()) await page.locator('.job .step').nth(up ? 1 : 0).click();
        await look('town'); await page.locator('.town .big').click(); await ready();
      }
      if (JSON.stringify((await game()).towns) === before) bad(`the tip ${a.tip} did nothing`);
    };
    try {
      await page.goto(base); await page.getByText('Open the book').click(); await page.locator('.add').click();
      await page.locator('#pname').fill('Tester'); await page.locator(`[data-level="${t.level}"]`).click(); await page.getByText('Join the game').click();
      await page.locator('[data-player]').click(); await look('pages'); await page.locator('[data-page=nile20] .big').click();
      await look('intro'); await big(); await big(); await look('ask');
      if (t.level % 4 === 2) { await page.locator('[data-id=learn]').click(); await learn(); } else await page.locator('[data-id=skip]').click();
      for (let y = 1; y <= Math.min(20, process.env.YEARS || 20); y++) {
        await page.locator('.nile20').waitFor(); await page.locator('.acts button').first().waitFor(); if (y < 3) await look('flood');
        if ((await game()).year !== y) bad(`expected year ${y}`);
        for (let i = 0; i < 9 && !await page.locator('.acts .big', { hasText: 'Finish year' }).count(); i++) {      // the harvest, then maybe a surprise
          if (await page.locator('.acts .card').count()) { await look('surprise'); await page.locator('.acts .card:enabled').first().click(); } else await big();
          await page.waitForTimeout(process.env.MOTION ? 200 : 30);
        }
        await ready(); if (y < 4 || y % 6 === 0) await look('plan' + y); if (y === 1) await yearOn(page, bad, 'the plan', '2600 BCE');
        const under = await page.evaluate(() => { const r = document.querySelector('[data-place="bubastis"] rect').getBoundingClientRect(), on = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return on?.closest('.hud') && on.className; }); if (under) bad(`year ${y}: Bubastis is under ${under}`);
        if (y === 1 && t.level === 8) {                                              // practice from the ? button leaves the game as it was
          const was = JSON.stringify(await game()); await page.locator('.help').click(); await look('howto'); await page.locator('.acts .big').click(); await learn(); await ready();
          if (JSON.stringify(await game()) !== was) bad('the practice year changed the real game');
        }
        if (y === 1) {                                                               // cards swap and close, and Undo takes a choice back
          await place('pyramid'); await look('pyramid'); await page.locator('.shut').click(); await ready();
          await page.locator('.goal').click(); await look('goals'); if (await page.locator('.goals li').count() !== 6) bad('the goals are missing'); await page.locator('.shut').click(); await ready();
          await place('edfu'); await look('site'); await page.locator('.shut').click(); await ready();
          const was = JSON.stringify((await game()).towns); await place('memphis'); await page.locator('[data-make=store]').click(); await page.locator('.town .big').click(); await ready();
          await page.locator('.undo').click(); if (JSON.stringify((await game()).towns) !== was) bad('Undo did not work');
        }
        if (y === 2) { await page.reload(); await page.locator('.nile20').waitFor(); await ready(); if ((await game()).year !== 2) bad('the year changed after a reload'); }
        for (let i = 0; i < (t.lazy ? 1 : 7); i++) { const a = await advise(); if (a.tip === 'done') break; await act(a); }
        await big(); await page.waitForTimeout(20);
        if (await page.locator('[data-id="anyway"]').count()) { await look('hungry'); await page.locator('[data-id="anyway"]').click(); }
        await page.locator('.sums .icon').first().waitFor(); y0 = (await game()).step; if (y < 3 || y % 6 === 0) await look('report' + y);
        await big();
        const g = await game();
        if ([5, 10, 15].includes(y) && g.blocks < g.need) { await page.locator('.acts .card').first().waitFor(); await look('question'); await page.locator('.acts [data-id="0"]').click(); await big(); }
        if (y === 1) {                                                               // the crew picks a name and paints its mark, which then stands beside the player
          await page.locator('.acts .card').first().waitFor(); y0 = 2; await look('crew-name'); await page.locator('.acts .card').first().click();
          await page.locator('.working .canvas').waitFor(); await look('crew-blank');
          await page.locator('[data-tool=star]').click(); const b = await page.locator('.working .canvas').boundingBox(), at = (x, y) => [b.x + b.width * x, b.y + b.height * y]; await page.touchscreen.tap(...at(.3, .5));
          await page.locator('[data-paint=black]').click(); await page.locator('[data-tool=brush]').click(); await page.mouse.move(...at(.5, .7)); await page.mouse.down(); await page.mouse.move(...at(.65, .3), { steps: 5 }); await page.mouse.move(...at(.8, .7), { steps: 5 }); await page.mouse.up();
          await look('crew-paint'); await big(); await page.locator('.bigpyramid').waitFor();
          const c = (await game()).crew; if (c?.name !== 'Stars of Khufu' || c.marks.length !== 2 || c.marks[0].t !== 'star' || c.marks[1].p.length < 8) bad('the crew’s mark was not kept: ' + JSON.stringify(c));
          if (!/mark/.test(await page.locator('.bigpyramid .words').textContent())) bad('the pyramid screen does not mention the mark');
        }
        const came = await extras();
        if (y === 1 && await extras() !== 'bomb') bad('no Fact Bomb after the crew’s mark');
        if (y === 1 && t.level < 12 && !/pyramid/.test(came)) bad('the pyramid screen did not open after the first stones');
        if (g.blocks >= g.need) { if (!/pyramid/.test(came)) bad('the pyramid screen did not open at the end'); break; }
      }
      if (!process.env.YEARS) {
        await page.locator('.finale').waitFor(); const g = await game(); await look('ending'); console.log(`  level ${t.level}: ${g.ending}, ${g.blocks} of ${g.need} stones in ${g.took} years`);
        await big(); await page.locator('.panel[data-pop=big]').waitFor(); await look('big-last'); await big();
        if (kinds.length < 3 || !kinds.includes('big') || kinds[0] !== 'bomb') bad('too few pop-ups, or in the wrong order: ' + kinds);
        await page.locator('.times').waitFor(); await look('times'); if (SHOTS) await page.locator('.times').screenshot({ path: path.join(SHOTS, `n20-${t.level}-times.png`) });
        for (const f of await page.locator('.side.mine .flip').all()) await f.click(); await page.locator('.side.real .kin').last().waitFor(); await look('real');
        await big(); await page.locator('.acts .card').first().click();
        await page.locator('.page').waitFor();
        if (t.level === 6) { await page.locator('.chips.picture button').first().click(); await page.locator('.chips.word button').first().click(); } else for (const x of await page.locator('textarea').all()) await x.fill('I built <b>it</b>.');
        await look('journal'); await big(); await page.locator('.crowd').waitFor(); await big(); await page.locator('.who').waitFor();
        if (await game()) bad('a finished game was not cleared');
        await page.locator('[data-player]').click(); await page.getByText('My journal').click(); await look('book');
        if (!/Ending: /.test(await page.locator('.book .page:not(.endings):not(.found)').first().innerText())) bad('the journal page is missing');
        if (await page.locator('.book .mypot').count() !== 1) bad('the crew’s mark is not in the journal');
      }
      console.log(`✓ level ${t.level}`);
    } catch (e) {
      bad('stopped: ' + e.message.split('\n')[0] + ' | words: ' + await page.locator('.words').textContent().catch(() => ''));
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `FAILED-n20-${t.level}.png`) });
    }
    await ctx.close();
  }));
  // --- The studio's pictures for big moments, and the animals: each from a game set up to reach it ------------------
  await Promise.all([[375, 611], [820, 1180], [1180, 820]].filter(() => !process.env.ONLY || process.env.ONLY === 'pictures').map(async ([width, height]) => {
    const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce' }), page = await ctx.newPage(), bad = m => problems.push(`pictures at ${width}: ${m}`);
    page.setDefaultTimeout(9000); page.on('pageerror', e => bad('error: ' + e.message));
    const card = () => page.locator('.postcard svg').first(), snap = async name => { await page.waitForTimeout(500); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `n20-card-${width}-${name}.png`) }); };
    const seen = async (name, on = true) => {
      if (on) await card().waitFor().catch(() => bad(`no picture for ${name}`)); await snap(name);
      if (!on) return await page.locator('.postcard').count() && bad(`the picture stayed after ${name}`);
      const over = await page.evaluate(() => { const [a, b] = ['.postcard', '.panel'].map(q => document.querySelector(q)?.getBoundingClientRect()); return !a || a.left < 0 || a.top < 60 || (a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom); });
      if (over) bad(`the picture for ${name} touches the words or the edge`);
    };
    const big = () => page.locator('.acts .big:enabled').last().click();
    try {
      await page.goto(base); await page.getByText('Open the book').click(); await page.locator('.add').click();
      await page.locator('#pname').fill('Tester'); await page.locator('[data-level="8"]').click(); await page.getByText('Join the game').click();
      await page.locator('[data-player]').click(); await page.locator('[data-page=nile20] .big').click(); await big(); await big(); await page.locator('[data-id=skip]').click(); await page.locator('.nile20').waitFor();
      const start = async (flood, event) => {
        await page.locator('#home').click(); await page.locator('[data-player]').waitFor();
        await page.evaluate(([flood, event]) => { const all = JSON.parse(localStorage['whatif.games']), g = Object.entries(all).find(([k]) => k.endsWith('@nile20'))[1]; g.floods[0] = flood; g.year = 1; g.phase = 'flood'; g.events = event ? { 1: event } : {}; g.towns.memphis.grain = 40; localStorage['whatif.games'] = JSON.stringify(all); }, [flood, event]);
        await page.reload(); await page.getByText('Open the book').click(); await page.locator('[data-player]').click(); await page.locator('[data-page=nile20] .big').click(); await page.locator('.nile20').waitFor();
      };
      for (const flood of ['high', 'low']) { await start(flood); await seen(flood); await page.locator('.acts .big').waitFor(); await big(); await page.locator('.acts .big', { hasText: 'Finish year' }).waitFor(); await seen('after-' + flood, false); }
      for (const pet of ['ibis', 'donkey', 'cattle', 'crocodile']) { const spot = await page.locator(`[data-animal]:has([data-item=${pet}]) rect`).first().boundingBox(); if (spot.width < 43.5 || spot.height < 43.5) bad(`the ${pet} is hard to tap`); await page.touchscreen.tap(spot.x + spot.width / 2, spot.y + spot.height * .6); if (await page.locator('#words[open] .entry').getAttribute('data-entry') !== pet) bad(`tapping the ${pet} did not open its page`); await snap(pet); await page.locator('#words .shut').tap(); }
      for (const [event, pick] of [['stuck', 'pull'], ['feast', 'yes'], ['cedar']]) {
        await start('normal', event); await page.locator('.acts .big').waitFor(); await big(); if (event !== 'feast') await seen(event);
        if (pick) { await page.locator(`.acts [data-id=${pick}]`).click(); await seen(event + '-' + pick); }
        for (let i = 0; i < 4 && !await page.locator('.acts .big', { hasText: 'Finish year' }).count(); i++) { await big(); await page.waitForTimeout(400); }
        await seen('after-' + event, false);
      }
      console.log(`✓ pictures at ${width}`);
    } catch (e) { bad('stopped: ' + e.message.split('\n')[0]); await snap('FAILED'); }
    await ctx.close();
  }));
  await browser.close(); server.close();
  if (problems.length) { console.log('\n' + problems.length + ' problems:\n' + [...new Set(problems)].join('\n')); process.exit(1); }
  console.log('All checks passed.');
})();
