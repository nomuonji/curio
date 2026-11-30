import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
const base='http://127.0.0.1:4175';
const server=spawn('node',['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4175'],{stdio:'inherit'});
for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));if(i===59){server.kill();throw Error('preview failed');}}
await mkdir('screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const [viewport,width,height] of [['desktop',1280,900],['mobile',390,844]]){
  const context=await browser.newContext({viewport:{width,height}});
  try{
   const page=await context.newPage();
   await page.goto(base+'/p/dopa-drill/',{waitUntil:'domcontentloaded',timeout:25000});
   const host=page.locator('.article [data-dopa-preview]');assert.equal(await host.locator('iframe').count(),0);await host.locator('[data-dopa-open]').click();const frame=host.frameLocator('iframe');
   const bonus=frame.locator('#bonus-ok');
   await frame.locator('#open-settings').waitFor({timeout:15000});
   // Upstream guide.js deliberately marks #app inert during the first-time tutorial.
   const skip=frame.locator('#guide-skip');
   await skip.waitFor({state:'visible',timeout:15000});
   await skip.click();
   await frame.locator('#guide').waitFor({state:'hidden'});
   // The title reward is scheduled after the guide closes.
   await bonus.waitFor({state:'visible',timeout:15000});
   await bonus.click();
   await frame.locator('#bonus').waitFor({state:'hidden'});
   const trophy=frame.locator('#tg-ok');
   // Trophy notification can appear asynchronously after the bonus closes.
   const settings=frame.locator('#open-settings');
   for(let attempt=0;attempt<4;attempt++){
    if(await trophy.isVisible()){await trophy.click();await frame.locator('#trophy-got').waitFor({state:'hidden'});}
    try{await settings.click({timeout:4000});break;}catch(error){if(attempt===3||!(await trophy.isVisible()))throw error;}
   }
   const sound=frame.locator('[data-toggle="sound"]');
   if(await sound.getAttribute('aria-pressed')==='true')await sound.click();
   await frame.locator('#demo-play').click();
   await frame.locator('#screen-play.is-active').waitFor({timeout:15000});
   await frame.locator('#ok').evaluate(el=>new Promise((resolve,reject)=>{const end=Date.now()+25000;const tick=()=>Number(el.textContent)>0&&Number(el.ownerDocument.querySelector('#dopa')?.textContent)>0?resolve(true):Date.now()>end?reject(Error('no demo progress')):setTimeout(tick,250);tick();}));
   const observation=await frame.locator('#ok').evaluate(el=>({correct:Number(el.textContent),dopa:Number(el.ownerDocument.querySelector('#dopa')?.textContent)}));
   await page.screenshot({path:'screenshots/dopa-original-'+viewport+'.png'});
   await host.locator('[data-dopa-close]').click();assert.equal(await host.locator('iframe').count(),0);
   console.log('DOPA_EMBED '+JSON.stringify({viewport,verified:true,...observation,scope:'official autoplay, visible score advances, sound disabled; no learning or listening assessment'}));
  }finally{await context.close();}
 }
}finally{await browser.close();server.kill();}
