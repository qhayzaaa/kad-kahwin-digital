const {chromium}=require(process.argv[2]);
const fs=require('node:fs');const path=require('node:path');const {pathToFileURL}=require('node:url');
(async()=>{
 const out=path.join(__dirname,'previews','prayer-animation-'+Date.now());fs.mkdirSync(out,{recursive:true});
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  for(const reducedMotion of ['no-preference','reduce']){
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion});
   await page.route('https://**/*',r=>r.abort());
   await page.goto(pathToFileURL(path.join(__dirname,'../index.html')).href,{waitUntil:'load'});
   await page.evaluate(()=>document.fonts.ready);if(await page.locator('#introOpen').count()){await page.locator('#introOpen').click();await page.waitForFunction(()=>document.querySelector('#intro').hidden);}
   await page.locator('#thanks').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector('#thanks').classList.contains('text-entered'));
   const count=await page.locator('.prayer-reveal-line').count();
   if(count!==13)throw Error('Expected 13 revealed lines, got '+count);
   if(reducedMotion==='no-preference'){
    await page.waitForTimeout(1800);
    const opacities=await page.locator('.prayer-reveal-line').evaluateAll(rows=>rows.map(e=>Number(getComputedStyle(e).opacity)));
    if(!(opacities[0]>.5 && opacities.at(-1)<.01))throw Error('Lines are not appearing progressively: '+opacities);
    await page.screenshot({path:path.join(out,'early.png')});
    await page.waitForTimeout(8500);
   }
   const visible=await page.locator('.prayer-reveal-line').evaluateAll(rows=>rows.every(e=>Number(getComputedStyle(e).opacity)>.99));
   if(!visible)throw Error('Not all prayer lines became visible');
   await page.screenshot({path:path.join(out,reducedMotion+'.png')});
   console.log('PASS '+reducedMotion+': 13 prayer lines, correct visibility.');
   await page.close();
  }
  console.log('Preview folder: '+out);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
