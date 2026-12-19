// Render the sharing image from the existing floral artwork and original card fonts.
// This template is separate from the invitation; it never changes its visible content.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE_PATH || 'playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 900 }, deviceScaleFactor: 1 });
    await page.route('https://**/*', route => route.abort());
    await page.goto(pathToFileURL(path.join(__dirname, 'whatsapp-preview.html')).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      const image = new Image();
      image.src = '../assets/ivory-embossed-frame-hd.png';
      await image.decode();
      if (!['Family Pinyon', 'Video Cover Original Serif'].every(name => [...document.fonts].some(face => face.family.replace(/['"']+/g, '') === name && face.status === 'loaded'))) {
        throw new Error('The original preview fonts could not be loaded.');
      }
    });
    const output = path.join(__dirname, '../assets/whatsapp-preview-azim-adawiyah-v2.png');
    await page.screenshot({ path: output, type: 'png' });
    const bytes = fs.statSync(output).size;
    if (bytes >= 600000) throw new Error('The preview image must stay below 600 KB.');
    console.log(JSON.stringify({ output, width: 900, height: 900, bytes }));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });