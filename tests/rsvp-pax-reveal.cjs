const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    for (const [width, height, motion] of [[320, 568, 'no-preference'], [390, 844, 'no-preference'], [390, 844, 'reduce']]) {
      const page = await browser.newPage({
        viewport: { width, height }, reducedMotion: motion, isMobile: true, hasTouch: true,
      });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.route('https://**/*', route => route.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
      await page.evaluate(() => document.fonts.ready);
      await page.locator('#introOpen').tap();
      await page.waitForFunction(() => document.querySelector('#intro').hidden);
      const pax = page.locator('#paxField');
      assert.equal(await pax.evaluate(el => el.classList.contains('seq-done')), false,
        'Pax must not be marked finished before its first scroll reveal');
      await page.locator('#rsvp').scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('#rsvp').classList.contains('seq-entered'));
      if (motion === 'no-preference') {
        const initial = await pax.evaluate(el => {
          const style = getComputedStyle(el);
          return { animation: style.animationName, opacity: Number(style.opacity) };
        });
        assert.equal(initial.animation, 'page-seq-focus');
        assert(initial.opacity < .01, 'Pax must wait for its original stagger delay instead of appearing immediately');
      }
      await page.waitForFunction(() => {
        const style = getComputedStyle(document.querySelector('#paxField'));
        return style.opacity === '1' && style.filter === 'none';
      });
      const no = page.locator('.choice label').filter({ has: page.locator('input[name=hadir][value="0"]') });
      const yes = page.locator('.choice label').filter({ has: page.locator('input[name=hadir][value="1"]') });
      await no.tap();
      assert(await pax.isHidden());
      assert(await page.locator('select[name=bilangan]').isDisabled());
      await yes.tap();
      assert(await pax.isVisible());
      assert(await page.locator('select[name=bilangan]').isEnabled());
      const shown = await pax.evaluate(el => {
        const style = getComputedStyle(el);
        return { animation: style.animationName, opacity: style.opacity, settled: el.classList.contains('seq-done') };
      });
      assert.deepEqual(shown, { animation: 'none', opacity: '1', settled: true },
        'Attendance changes must show pax immediately without replaying the scroll animation');
      await page.locator('select[name=bilangan]').selectOption('2');
      assert.equal(await page.locator('select[name=bilangan]').inputValue(), '2');
      await page.evaluate(() => scrollTo(0, 0));
      await page.locator('#rsvp').scrollIntoViewIfNeeded();
      assert.equal(await pax.evaluate(el => getComputedStyle(el).animationName), 'none');
      assert.deepEqual(errors, []);
      console.log(`${width}x${height} ${motion}: pax first-scroll reveal, attendance toggles, selection and no replay passed; no submissions`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });