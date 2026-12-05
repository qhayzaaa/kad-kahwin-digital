const {chromium} = require(process.argv[2] || 'playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const fs = require('node:fs');
const outputDir=path.join(__dirname,'previews','responsive-'+Date.now());
fs.mkdirSync(outputDir,{recursive:true});
console.log('Preview folder: '+outputDir);
(async () => {
  const browser = await chromium.launch({channel:'msedge', headless:true});
  const results=[];
  try {
    for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[768,1024],[844,390]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      await page.route('https://**/*', route=>route.abort());
      await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href, {waitUntil:'load'});
      await page.evaluate(()=>document.fonts.ready);if(await page.locator('#introOpen').count()){await page.locator('#introOpen').click();await page.waitForFunction(()=>document.querySelector('#intro').hidden);}
      await page.waitForTimeout(250);
      const metrics=await page.evaluate(()=>{
        const pages=[...document.querySelectorAll('section.page')];
        return {
          overflow:document.documentElement.scrollWidth > innerWidth + 1,
          familyCentered: (()=>{
            const poster=document.querySelector('#names .video-reference-family').getBoundingClientRect();
            return [...document.querySelectorAll('#names .family-copy .video-family-line')].every(el=>{
              const r=el.getBoundingClientRect();
              return Math.abs((r.left+r.right)/2-(poster.left+poster.right)/2)<1 && r.top>=poster.top-1 && r.bottom<=poster.bottom+1;
            });
          })(),
          familyFontsSharp: document.fonts.check('400 16px "Video Cover Original Serif"') &&
            [...document.querySelectorAll('#names .family-copy .video-family-line:not(.video-family-salam):not(.video-family-connector)')].every(el=>parseFloat(getComputedStyle(el).fontSize)>0 && getComputedStyle(el,'::before').content==='none') &&
            (()=>{const style=getComputedStyle(document.querySelector('#names .video-family-connector'),'::before');return style.content.includes('\ue214') && parseFloat(style.fontSize)>0 && document.fonts.check('400 16px "VideoFamily connector"');})(),
          pages:pages.map(page=>{
            const bounds=page.getBoundingClientRect();
            const content=page.querySelector('.page-content').getBoundingClientRect();
            return {id:page.id, zoom:page.querySelector('.page-content').style.zoom,
              fits:content.left>=bounds.left-1 && content.right<=bounds.right+1 && content.top>=bounds.top-1 && content.bottom<=bounds.bottom+1};
          })
        };
      });
      if(width===390 || width===320){
        await page.locator('#rsvp').scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await page.screenshot({path:path.join(outputDir,`family-responsive-${width}.png`)});
      }
      if(width===390) {
        await page.locator('#names').scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await page.screenshot({path:path.join(outputDir,'family-ref-preview.png')});
        await page.evaluate(()=>scrollTo(0,innerHeight * .6));
        await page.waitForTimeout(350);
        await page.screenshot({path:path.join(outputDir,'family-ref-transition.png')});
      }
      if(width===390) {
        for(const id of ['invitation','names','details','rsvp','thanks']) {
          await page.locator('#'+id).scrollIntoViewIfNeeded();
          await page.waitForTimeout(250);
          await page.screenshot({path:path.join(outputDir,'family-match-'+id+'-390.png')});
        }
      }
      await page.locator('#rsvp input[name="nama"]').focus();
      const inputReadable=await page.locator('#rsvp input[name="nama"]').evaluate(el=>getComputedStyle(el).fontSize==='16px');
      results.push({width,height,...metrics,inputReadable});
      await page.close();
    }
    results.forEach(r=>console.log(r.width+'x'+r.height+': '+r.pages.filter(p=>p.fits).length+'/'+r.pages.length+' pages fit; horizontal overflow: '+r.overflow+'; input 16px: '+r.inputReadable+'; family centered: '+r.familyCentered+'; sharp type: '+r.familyFontsSharp));
    if(results.some(r=>r.overflow || !r.inputReadable || !r.familyCentered || !r.familyFontsSharp || r.pages.some(p=>!p.fits)))process.exitCode=1;
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
