const {chromium}=require(process.argv[2]);
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:700,height:1100}});
  await page.goto(pathToFileURL(path.join(__dirname,'video-reference.html')).href);
  await page.waitForFunction(()=>{const v=document.querySelector('video');return v.readyState>=2 && Number.isFinite(v.duration);},{timeout:20000});
  const meta=await page.locator('video').evaluate(v=>({duration:v.duration,width:v.videoWidth,height:v.videoHeight}));
  console.log(JSON.stringify(meta));
  const count=16;
  for(let i=0;i<count;i++){
   const t=Math.min(meta.duration-.05,meta.duration*i/(count-1));
   await page.locator('video').evaluate((v,t)=>new Promise(resolve=>{v.addEventListener('seeked',resolve,{once:true});v.currentTime=t||.01;}),t);
   await page.waitForTimeout(120);
   await page.locator('video').screenshot({path:path.join(__dirname,'video-frame-'+String(i).padStart(2,'0')+'.png')});
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
