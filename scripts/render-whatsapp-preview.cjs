// Render the compact A | A preview mark over the existing subtle white floral background.
// Keep both initials inside the central crop used by narrow mobile link thumbnails.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 1200 }, deviceScaleFactor: 1 });
    await page.route('https://**/*', route => route.abort());
    await page.goto(pathToFileURL(path.join(__dirname, 'whatsapp-preview.html')).href);
    const ink = await page.evaluate(async () => {
      await document.fonts.ready;
      const image = new Image();
      image.src = '../assets/whatsapp-preview-background-v4.png';
      await image.decode();
      const loaded = [...document.fonts].filter(face => face.status === 'loaded').map(face => face.family.replace(/['"]/g, ''));
      if (!['Video Cover Original Serif'].every(name => loaded.includes(name))) {
        throw new Error('The original preview fonts could not be loaded.');
      }
      const context = document.createElement('canvas').getContext('2d');
      return [...document.querySelectorAll('.initial')].map(el => {
        const style = getComputedStyle(el), rect = el.getBoundingClientRect();
        context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const text = context.measureText(el.textContent), stroke = parseFloat(style.webkitTextStrokeWidth) / 2;
        return { text: el.textContent, left: rect.left - text.actualBoundingBoxLeft - stroke, right: rect.left + text.actualBoundingBoxRight + stroke };
      });
    });
    assert.equal(ink.length, 2, 'Both logo initials must be present');
    assert(ink.every(initial => initial.left >= 210 && initial.right <= 990), JSON.stringify({ cropSafetyFailed: ink }));
    const output = path.join(__dirname, '../assets/whatsapp-preview-aa-v5.jpg');
    let bytes, quality;
    for (quality of [96, 94, 92]) {
      await page.screenshot({ path: output, type: 'jpeg', quality });
      bytes = fs.statSync(output).size;
      if (bytes < 250000) break;
    }
    if (bytes >= 300000) throw new Error('The lightweight preview must stay below 300 KB.');
    console.log(JSON.stringify({ output, width: 1200, height: 1200, bytes, quality, safeLogoBounds: ink }));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });