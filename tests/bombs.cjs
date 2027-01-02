/* The What If Atlas: checks the Fact Bomb cutscenes.
 * TAG: TESTS-BOMBS
 * Usage: node tests/bombs.cjs [folder for screenshots]     Needs Playwright with Chromium.
 * Plays Fact Bombs one after another on four screen sizes, with the animations on. Every scene must come once before one comes
 * again, fit on the screen, stop for Iz's notes, and lead to the Fact Bomb. Skip must work, and Back must not play a scene again. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), SHOTS = process.argv[2], problems = [];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.png': 'image/png' };
const RUNS = [{ name: 'iphone', size: [390, 744], game: 'nile20' }, { name: 'small iphone', size: [375, 553], game: 'nile1' }, { name: 'iphone sideways', size: [844, 390], game: 'lands2' }, { name: 'ipad', size: [820, 1180], game: 'nile20' }, { name: 'less motion', size: [1180, 820], game: 'nile1', still: true }];

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
  }).listen(0);
  const browser = await chromium.launch();
  await Promise.all(RUNS.map(async t => {
    const page = await browser.newPage({ viewport: { width: t.size[0], height: t.size[1] }, reducedMotion: t.still ? 'reduce' : 'no-preference' }), bad = m => problems.push(`${t.name}: ${m}`);
    page.setDefaultTimeout(12000); page.on('pageerror', e => bad('error: ' + e.message));
    try {
      await page.goto(`http://localhost:${server.address().port}/`); await page.getByText('Open the book').click();
      await page.locator('.add').click(); await page.locator('[data-level="12"]').click(); await page.getByText('Join the game').click(); await page.locator('[data-player]').waitFor();
      const all = await page.evaluate(async game => {
        const [{ playChapter, pause }, { bomb }, { players }, { BOMBS }, { SCENES }] = await Promise.all(['core/play', 'core/pops', 'core/store', 'data/pops', 'art/bombscenes'].map(f => import(`./js/${f}.js`)));
        const ids = Object.keys(BOMBS).filter(k => BOMBS[k].game === game && !BOMBS[k].quiet), fits = Object.keys(SCENES).filter(k => !SCENES[k].only || SCENES[k].only.includes(game));
        window.hold = pause;
        playChapter({ chapter: game, players: [players()[0].id], step: 0, turn: 0, stars: 0 }, [{ run: s => s.tell('Ready?', 'face', 'Go') }, ...Array.from({ length: fits.length + 2 }, (_, i) => ({ run: s => bomb(s, ids[i % ids.length]) }))], () => {});
        return fits;
      }, t.game);
      const big = () => page.locator('.acts .big:enabled').click(), scene = page.locator('.cutscene'), seen = [];
      await big();
      for (let i = 0; i <= all.length; i++) {
        await scene.waitFor(); const id = await scene.getAttribute('data-scene'); seen.push(id);
        if (i === 1 && !t.still) {                                            // Iz opens the notes in the middle of a scene
          await page.waitForTimeout(300); await page.evaluate(() => window.hold(true)); await page.waitForTimeout(3200);
          if (await page.locator('.cutscene.bang').count()) bad(`${id} went on while the notes were open`);
          await page.evaluate(() => window.hold(false));
        }
        if (i < all.length) {
          await page.locator('.cutscene.bang').waitFor(); if (!t.still) await page.waitForTimeout(2500);
          const r = await page.evaluate(() => {
            const box = q => [...document.querySelectorAll(q)].map(e => e.getBoundingClientRect()), out = [];
            for (const q of ['.cutboom', '.cuttitle', '.cutyeah', '.cutskip']) for (const b of box(q)) if (b.left < -2 || b.top < -2 || b.right > innerWidth + 2 || b.bottom > innerHeight + 2) out.push(`${q} is cut off (${[b.left, b.top, b.right, b.bottom].map(Math.round)})`);
            const [t] = box('.cuttitle'), yeahs = box('.cutyeah'), people = box('.cutwho').filter(b => b.right > 0 && b.left < innerWidth);
            if (yeahs.length !== 3 || yeahs.some(y => y.top < t.bottom - t.height * .12)) out.push('a speech balloon covers the title');
            if (t.width < Math.min(innerWidth, innerHeight) * .55) out.push('the title is small'); if (people.length < 6) out.push('the crowd is small');
            if (document.documentElement.scrollWidth > innerWidth) out.push('wider than the screen');
            return out;
          });
          r.forEach(m => bad(`${id}: ${m}`));
          if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `bomb-${t.name.replaceAll(' ', '')}-${id}.png`) });
        }
        if (i) await page.locator('.cutskip').click();                        // the first one plays to its end by itself
        await page.locator('.panel[data-pop=bomb]').waitFor(); await scene.waitFor({ state: 'detached' });
        if (i === 2) {                                                        // on, and back again
          await big(); await scene.waitFor(); seen.push(await scene.getAttribute('data-scene')); await page.locator('.cutskip').click(); await scene.waitFor({ state: 'detached' });
          const words = await page.locator('.words').textContent();
          await page.locator('.acts .back').click(); await page.waitForFunction(w => { const e = document.querySelector('.panel[data-pop=bomb] .words'); return e && e.textContent !== w; }, words);
          if (await scene.count()) bad('Back plays a cutscene again');
        }
        await big(); if (i === 2) i++;
      }
      // A serious Fact Bomb opens without the party
      const serious = await page.evaluate(async () => {
        const [{ playChapter }, { bomb }, { players }, { BOMBS }] = await Promise.all(['core/play', 'core/pops', 'core/store', 'data/pops'].map(f => import(`./js/${f}.js`)));
        const ids = Object.keys(BOMBS).filter(k => BOMBS[k].quiet);
        playChapter({ chapter: 'nile20', players: [players()[0].id], step: 0, turn: 0, stars: 0 }, [...ids.map(id => ({ run: s => bomb(s, id) })), { run: s => s.tell('The end', 'face', 'Done') }], () => {});
        return ids;
      });
      if (!['duty', 'howjoined'].every(k => serious.includes(k))) bad('forced work and war must be quiet');
      for (const id of serious) {
        await page.locator('.panel[data-pop=bomb]').waitFor(); if (await scene.count()) bad(`${id} opens with a party`);
        const words = await page.locator('.words').textContent(); await big(); await page.waitForFunction(w => document.querySelector('.words')?.textContent !== w, words);
      }
      // All of them once, then a new round that does not start with the last one
      if (seen[0] !== 'firework') bad('the first scene is not the firework');
      if (new Set(seen.slice(0, all.length)).size !== all.length) bad('a scene came back too soon: ' + seen);
      if (seen.some((id, i) => id === seen[i - 1])) bad('the same scene twice in a row: ' + seen);
      console.log(`✓ ${t.name}: ${seen.join(', ')}`);
    } catch (e) { bad('stopped: ' + e.message.split('\n')[0]); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `FAILED-bomb-${t.name}.png`) }); }
    await page.close();
  }));
  await browser.close(); server.close();
  console.log(problems.length ? '\nProblems:\n' + problems.join('\n') : 'Fact Bomb cutscenes: all good'); process.exit(problems.length ? 1 : 0);
})();
