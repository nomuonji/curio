import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const base='http://127.0.0.1:4175';
const server=spawn('node',['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4175'],{stdio:'inherit'});
let browser;
const reports=[];
try{
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));if(i===59)throw Error('preview failed');}
 browser=await chromium.launch({headless:true});
 await mkdir('screenshots',{recursive:true});
 for(const [viewport,width,height] of [['desktop',1440,1056],['mobile',390,844]])for(const [id,vid] of [['yotsuya-goat-retirement','33X9JwDwRc8'],['murakami-stage-worlds','0azWQfQ-Bt0']]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  try{
   const page=await ctx.newPage();page.setDefaultTimeout(15000);
   await page.goto(base+'/p/'+id+'/',{waitUntil:'domcontentloaded'});
   const host=page.locator('.article .source-video');
   assert.equal(await host.locator('iframe').count(),0);
   assert.equal(await host.getByRole('link',{name:'YouTubeで開く ↗'}).getAttribute('href'),'https://www.youtube.com/watch?v='+vid);
   await host.locator('[data-play-video]').click();
   const iframe=host.locator('iframe');await iframe.waitFor();
   assert.ok((await iframe.getAttribute('src')).includes('/embed/'+vid));
   const frame=iframe.contentFrame();
   let status='unconfirmed';
   try{
    await frame.locator('video').first().waitFor({timeout:12000});
    const v=frame.locator('video').first();
    await v.evaluate(el=>{el.muted=true;});
    const play=frame.locator('.ytp-large-play-button:visible,.ytp-play-button:visible').first();
    if(await play.count())await play.click({timeout:5000}).catch(()=>{});
    await frame.locator('video').first().evaluate(el=>new Promise((resolve,reject)=>{const start=el.currentTime;const end=Date.now()+10000;const tick=()=>el.currentTime>start+.25?resolve(true):Date.now()>end?reject(Error('no playback advance')):setTimeout(tick,250);tick();}));
    status='playback-advanced';
   }catch(e){status='external playback not verified: '+String(e).slice(0,250);}
   await host.screenshot({path:'screenshots/official-video-'+id+'-'+viewport+'.png'});
   const rec={id,viewport,transport:'verified',playback:status};reports.push(rec);console.log(JSON.stringify(rec));
  }finally{await ctx.close();}
 }
 await writeFile('screenshots/official-video-audit.json',JSON.stringify(reports,null,2));
}finally{await browser?.close();server.kill();}
