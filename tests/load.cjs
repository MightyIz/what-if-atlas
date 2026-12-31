/* The What If Atlas: plays the start of the game on a bad connection.
 * TAG: TESTS-LOAD
 * Every file fails twice. A picture must stay hidden until it loads, never as a "missing picture" sign, and must arrive in the end. */
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), KIND = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
(async () => {
  const problems = [], tries = {}; let bad = '';                                           // `bad`: files that fail every time, for now
  const server = http.createServer((q, r) => {
    const url = q.url.split('?')[0], f = path.join(ROOT, url === '/' ? 'index.html' : url), n = tries[url] = (tries[url] || 0) + 1;
    if (url.startsWith('/assets/') && (n <= 2 || (bad && url.includes(bad)))) { r.writeHead(503); return r.end(); }
    fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': KIND[path.extname(f)] || 'text/plain', 'cache-control': 'no-store' }); r.end(d); });
  }).listen(0);
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on('pageerror', e => problems.push('page error: ' + e.message));
  bad = 'nile_family';
  await page.goto('http://localhost:' + server.address().port);
  await page.getByText('Open the book').click(); await page.locator('.add').click(); await page.locator('#pname').fill('Tester'); await page.locator('[data-level="8"]').click(); await page.getByText('Join the game').click();
  await page.locator('[data-player]').click(); await page.locator('[data-page=lands2] .big').click(); await page.locator('.crowd image').first().waitFor({ state: 'attached' });
  await page.waitForFunction(() => [...document.querySelectorAll('.crowd image')].every(i => i.style.visibility === 'hidden'), null, { timeout: 5000 }).catch(() => problems.push('a picture that failed is not hidden'));
  await page.waitForTimeout(1500);
  if (await page.evaluate(() => [...document.querySelectorAll('.crowd image')].some(i => i.style.visibility !== 'hidden'))) problems.push('a picture that keeps failing came into view');
  bad = '';
  await page.waitForFunction(() => [...document.querySelectorAll('.crowd image')].every(i => i.style.visibility === '' && i.getBBox().width), null, { timeout: 20000 }).catch(() => problems.push('the pictures never arrived'));
  await browser.close(); server.close();
  console.log(problems.length ? problems.join('\n') : 'A bad connection: all good'); process.exit(problems.length ? 1 : 0);
})();
