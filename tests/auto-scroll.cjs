const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const errors = [];
  const url = pathToFileURL(path.resolve(__dirname, '../index.html')).href;
  const currentY = page => page.evaluate(() => scrollY);
  async function setup({ width = 390, height = 844, motion = 'no-preference', preview = false } = {}) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: motion, isMobile: width < 600, hasTouch: width < 600 });
    page.on('pageerror', error => errors.push(error.message));
    await page.route('https://**/*', route => route.abort());
    await page.goto(url + (preview ? '?p=details' : ''));
    await page.evaluate(() => document.fonts.ready);
    if (!preview) await page.waitForFunction(() => !document.documentElement.classList.contains('intro-art-pending'));
    await page.clock.install({ time: new Date('2026-12-20T08:00:00Z') });
    await page.clock.pauseAt(new Date('2026-12-20T08:00:01Z'));
    return page;
  }
  async function open(page) {
    await page.locator('#introOpen').click({ force: true });
    await page.clock.runFor(1300);
    assert(await page.locator('#intro').isHidden());
    assert.equal(await page.locator('#cardContent').evaluate(el => el.inert), false);
  }
  const sectionTop = (page, id) => page.locator('#' + id).evaluate(el => el.getBoundingClientRect().top + scrollY);
  const near = (actual, expected, label) => assert(Math.abs(actual - expected) < 3, `${label}: ${actual} vs ${expected}`);
  try {
    const page = await setup();
    await page.clock.runFor(90000);
    near(await currentY(page), 0, 'Closed intro must never auto scroll');
    assert.equal(await page.locator('body').evaluate(el => el.classList.contains('navigation-visible')), false);
    await open(page);
    await page.clock.runFor(4500);
    near(await currentY(page), 0, 'Cover must wait five seconds');
    assert(await page.locator('body').evaluate(el => el.classList.contains('navigation-visible')), 'Menu must remain visible while idle');
    const namesTop = await sectionTop(page, 'names');
    await page.clock.runFor(900);
    const duringMove = await currentY(page);
    assert(duringMove > 0 && duringMove < namesTop - 5, 'Five-second delay must lead to a smooth glide');
    assert(await page.locator('body').evaluate(el => el.classList.contains('navigation-visible')), 'Menu must remain visible during auto scroll');
    await page.clock.runFor(1400);
    near(await currentY(page), namesTop, 'Family invitation target');
    await page.clock.runFor(6500);
    near(await currentY(page), await sectionTop(page, 'details'), 'Details after five-second family pause');
    await page.clock.runFor(6500);
    near(await currentY(page), await sectionTop(page, 'rsvp'), 'RSVP after five-second details pause');
    await page.clock.runFor(6500);
    const end = await currentY(page);
    near(end, await page.evaluate(() => document.documentElement.scrollHeight - innerHeight), 'Prayer end');
    await page.clock.runFor(120000);
    near(await currentY(page), end, 'Tour must not loop');
    assert(await page.locator('.bottom-nav').isVisible(), 'Menu must remain visible at the end');
    console.log('390x844: timed sections, smooth movement, visible menu, final stop passed');
    await page.close();

    const small = await setup({ width: 320, height: 568 });
    await open(small);
    await small.clock.runFor(17500);
    const smallY = await currentY(small);
    const detailsTop = await sectionTop(small, 'details');
    const rsvpTop = await sectionTop(small, 'rsvp');
    assert(smallY > detailsTop + 100 && smallY < rsvpTop - 10, 'A short phone must pause at the lower part of long details');
    await small.clock.runFor(15000);
    near(await currentY(small), await small.evaluate(() => document.documentElement.scrollHeight - innerHeight), 'Small phone final target');
    console.log('320x568: tall sections read in smaller steps; tour completes');
    await small.close();

    for (const interaction of ['pointer', 'wheel', 'keyboard', 'manual-scroll', 'navigation']) {
      const manual = await setup();
      await open(manual);
      await manual.clock.runFor(5400);
      if (interaction === 'pointer') await manual.mouse.click(3, 10);
      if (interaction === 'wheel') await manual.mouse.wheel(0, 80);
      if (interaction === 'keyboard') await manual.keyboard.press('ArrowDown');
      if (interaction === 'manual-scroll') {
        await manual.clock.runFor(2500);
        await manual.evaluate(() => {
          scrollTo({ top: scrollY + 30, behavior: 'instant' });
          // Flush the external scroll notification while the browser clock is paused.
          dispatchEvent(new Event('scroll'));
        });
      }
      if (interaction === 'navigation') {
        // Native CSS smooth scrolling uses the browser compositor, outside the fake clock.
        await manual.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
        await manual.locator('.bottom-nav a[href="#rsvp"]').click({ force: true });
      }
      await manual.clock.runFor(2500);
      const stopped = await currentY(manual);
      if (interaction === 'navigation') near(stopped, await sectionTop(manual, 'rsvp'), 'RSVP menu link must still work');
      await manual.clock.runFor(90000);
      near(await currentY(manual), stopped, interaction + ' takeover must stop future movement');
      assert(await manual.locator('.bottom-nav').isVisible(), 'Menu must stay visible after manual control');
      await manual.close();
    }
    console.log('Guest control: pointer, wheel, keyboard, manual scroll and menu links stop auto scroll');

    const form = await setup();
    await open(form);
    await form.clock.runFor(20000);
    near(await currentY(form), await sectionTop(form, 'rsvp'), 'Before filling RSVP');
    await form.locator('#rsvpForm input[name=nama]').fill('Ujian auto scroll');
    const formY = await currentY(form);
    await form.clock.runFor(90000);
    near(await currentY(form), formY, 'RSVP editing must not be interrupted');
    assert.equal(await form.locator('#rsvpForm input[name=nama]').inputValue(), 'Ujian auto scroll');
    console.log('RSVP focus and input: scroll stops and entered data remains; no submission');
    await form.close();

    const hidden = await setup();
    await open(hidden);
    await hidden.clock.runFor(2000);
    await hidden.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await hidden.clock.runFor(90000);
    near(await currentY(hidden), 0, 'Hidden tab must pause');
    await hidden.evaluate(() => {
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await hidden.clock.runFor(7000);
    near(await currentY(hidden), await sectionTop(hidden, 'names'), 'Resume remaining reading time');
    await hidden.close();
    console.log('Tab visibility: pauses while hidden and resumes remaining reading time');

    for (const options of [{ motion: 'reduce' }, { preview: true }]) {
      const staticPage = await setup(options);
      if (!options.preview) await open(staticPage);
      const startY = await currentY(staticPage);
      await staticPage.clock.runFor(120000);
      near(await currentY(staticPage), startY, 'Reduced motion and page preview must not auto scroll');
      if (!options.preview) assert(await staticPage.locator('.bottom-nav').isVisible(), 'Menu must be available without automatic motion');
      await staticPage.close();
    }
    assert.deepEqual(errors, []);
    console.log('Reduced motion and isolated previews: no auto scroll; no browser errors');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });