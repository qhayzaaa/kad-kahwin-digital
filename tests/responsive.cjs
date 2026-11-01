const {chromium} = require(process.argv[2] || 'playwright');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
(async () => {
  const browser = await chromium.launch({channel:'msedge', headless:true});
  const results=[];
  try {
    for(const [width,height] of [[320,568],[360,640],[390,844],[430,932],[768,1024],[844,390]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      await page.route('https://**/*', route=>route.abort());
      await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href, {waitUntil:'load'});
      await page.evaluate(()=>document.fonts.ready);
      await page.waitForTimeout(250);
      const metrics=await page.evaluate(()=>{
        const pages=[...document.querySelectorAll('section.page')];
        return {
          overflow:document.documentElement.scrollWidth > innerWidth + 1,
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
        await page.screenshot({path:path.join(__dirname,`responsive-${width}.png`)});
      }
      if(width===390) {
        await page.locator('#names').scrollIntoViewIfNeeded();
        await page.waitForTimeout(350);
        await page.screenshot({path:path.join(__dirname,'coastal-family.png')});
        await page.evaluate(()=>scrollTo(0,innerHeight * .6));
        await page.waitForTimeout(350);
        await page.screenshot({path:path.join(__dirname,'coastal-transition.png')});
      }
      if(width===390) {
        for(const id of ['invitation','names','details','rsvp','wishes','thanks']) {
          await page.locator('#'+id).scrollIntoViewIfNeeded();
          await page.waitForTimeout(250);
          await page.screenshot({path:path.join(__dirname,'ivory-'+id+'-390.png')});
        }
      }
      await page.locator('#rsvp input[name="nama"]').focus();
      const inputReadable=await page.locator('#rsvp input[name="nama"]').evaluate(el=>getComputedStyle(el).fontSize==='16px');
      results.push({width,height,...metrics,inputReadable});
      await page.close();
    }
    results.forEach(r=>console.log(r.width+'x'+r.height+': '+r.pages.filter(p=>p.fits).length+'/6 pages fit; horizontal overflow: '+r.overflow+'; input 16px: '+r.inputReadable));
    if(results.some(r=>r.overflow || !r.inputReadable || r.pages.some(p=>!p.fits)))process.exitCode=1;
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
