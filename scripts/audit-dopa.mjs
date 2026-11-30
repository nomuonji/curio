import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
await mkdir('screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
try{
 for(const [viewport,width,height] of [['desktop',1280,900],['mobile',390,844]]){
  const context=await browser.newContext({viewport:{width,height}});
  try{
   const page=await context.newPage();
   const response=await page.goto('https://dopa-drill.tanosix.com/',{waitUntil:'domcontentloaded',timeout:25000});
   if([403,429,503].includes(response?.status())){console.log('DOPA '+JSON.stringify({viewport,verified:false,http:response.status()}));continue;}
   assert.ok(response?.ok(),'original game unavailable');
   const bonus=page.locator('#bonus-ok');
   await page.locator('#open-settings').waitFor({timeout:15000});
   // Upstream guide.js deliberately marks #app inert during the first-time tutorial.
   const skip=page.locator('#guide-skip');
   await skip.waitFor({state:'visible',timeout:15000});
   await skip.click();
   await page.locator('#guide').waitFor({state:'hidden'});
   // The title reward is scheduled after the guide closes.
   await bonus.waitFor({state:'visible',timeout:15000});
   await bonus.click();
   await page.locator('#bonus').waitFor({state:'hidden'});
   const trophy=page.locator('#tg-ok');
   // Trophy notification can appear asynchronously after the bonus closes.
   const settings=page.locator('#open-settings');
   for(let attempt=0;attempt<4;attempt++){
    if(await trophy.isVisible()){await trophy.click();await page.locator('#trophy-got').waitFor({state:'hidden'});}
    try{await settings.click({timeout:4000});break;}catch(error){if(attempt===3||!(await trophy.isVisible()))throw error;}
   }
   const sound=page.locator('[data-toggle="sound"]');
   if(await sound.getAttribute('aria-pressed')==='true')await sound.click();
   await page.locator('#demo-play').click();
   await page.locator('#screen-play.is-active').waitFor({timeout:15000});
   await page.waitForFunction(()=>Number(document.querySelector('#ok')?.textContent)>0 && Number(document.querySelector('#dopa')?.textContent)>0,{},{timeout:25000});
   const observation=await page.evaluate(()=>({correct:Number(document.querySelector('#ok')?.textContent),dopa:Number(document.querySelector('#dopa')?.textContent)}));
   await page.screenshot({path:'screenshots/dopa-original-'+viewport+'.png'});
   console.log('DOPA '+JSON.stringify({viewport,verified:true,...observation,scope:'official autoplay, visible score advances, sound disabled; no learning or listening assessment'}));
  }finally{await context.close();}
 }
}finally{await browser.close();}
