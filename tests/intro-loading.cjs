const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const http = require('node:http');
const assert = require('node:assert/strict');

(async () => {
  const root = path.resolve(__dirname, '..');
  const output = fs.mkdtempSync(path.join(os.tmpdir(), 'kad-intro-loading-'));
  const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg' };
  let scenario;
  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      response.writeHead(404); response.end(); return;
    }
    const webp = pathname.endsWith('/ivory-embossed-intro.webp');
    const png = pathname.endsWith('/ivory-embossed-frame-hd.png');
    if ((webp && ['png-fallback', 'both-fail'].includes(scenario.mode)) || (png && scenario.mode === 'both-fail')) {
      response.writeHead(404); response.end(); return;
    }
    const bytes = fs.readFileSync(file);
    response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Content-Length': bytes.length, 'Cache-Control': 'no-store' });
    const hold = (webp && ['delayed-webp', 'stalled-webp'].includes(scenario.mode)) || (png && scenario.mode === 'png-fallback');
    if (hold) {
      const split = Math.floor(bytes.length * .35);
      response.write(bytes.subarray(0, split));
      scenario.gate.then(() => { if (!response.destroyed) response.end(bytes.subarray(split)); });
    } else response.end(bytes);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const [mode, width, height, motion] of [
      ['delayed-webp', 390, 844, 'no-preference'],
      ['delayed-webp', 1440, 900, 'reduce'],
      ['png-fallback', 390, 844, 'reduce'],
      ['both-fail', 390, 844, 'reduce'],
      ['stalled-webp', 390, 844, 'reduce'],
    ]) {
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      scenario = { mode, gate };
      const page = await browser.newPage({ viewport: { width, height }, reducedMotion: motion });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('https://**/*', route => route.abort());
      await page.addInitScript(() => {
        window.audioAttempts = [];
        const play = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () {
          window.audioAttempts.push(navigator.userActivation.isActive);
          return play.call(this);
        };
      });
      await page.goto(`http://127.0.0.1:${server.address().port}/`, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => document.fonts.ready);
      const open = page.locator('#introOpen');
      if (mode !== 'both-fail') {
        assert(await open.isHidden(), 'No panel or seal may appear while flower bytes are incomplete');
        assert(await page.locator('#cardContent').evaluate(el => el.inert));
        assert.equal(await page.locator('.intro-panel-left').evaluate(el => getComputedStyle(el).boxShadow), 'none');
        assert.equal(await page.locator('.intro-panel-right').evaluate(el => getComputedStyle(el).boxShadow), 'none');
        assert.equal(await page.evaluate(() => window.audioAttempts.length), 0);
        if (mode === 'delayed-webp' && width === 390) await page.screenshot({ path: path.join(output, 'waiting-for-whole-flower.png') });
      }
      if (mode === 'stalled-webp') await page.waitForTimeout(8200);
      else release();
      await page.waitForFunction(() => getComputedStyle(document.querySelector('#introOpen')).visibility === 'visible');
      const background = await page.locator('.intro-panel-left').evaluate(el => getComputedStyle(el, '::before').backgroundImage);
      if (mode === 'png-fallback') assert(background.includes('ivory-embossed-frame-hd.png'));
      else if (mode === 'delayed-webp') assert(background.includes('ivory-embossed-intro.webp'));
      else assert.equal(background, 'none');
      if (mode === 'delayed-webp' && width === 390) await page.screenshot({ path: path.join(output, 'first-visible-complete-flower.png') });
      await open.click();
      await page.waitForFunction(() => document.querySelector('#intro').hidden);
      const opened = await page.evaluate(() => ({ inert: document.querySelector('#cardContent').inert, entered: document.querySelector('#invitation').classList.contains('text-entered'), attempts: window.audioAttempts }));
      assert(!opened.inert && opened.entered);
      assert(opened.attempts.length > 0 && opened.attempts[0], 'Music must still be requested in the actual BUKA gesture');
      assert.deepEqual(errors, []);
      release();
      await page.close();
      console.log(`${mode} ${width}x${height}: no partial flower or center seam, BUKA and music gesture passed`);
    }
    console.log('Loading previews: ' + output);
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });