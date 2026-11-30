import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir,writeFile } from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const base=process.env.CURIO_PUBLIC_BASE||'http://127.0.0.1:4175';
const server=process.env.CURIO_PUBLIC_BASE?null:spawn('node',['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4175'],{stdio:'inherit'});
let browser;
const report=[];
try{
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));if(i===59)throw Error('preview failed');}
 browser=await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
 await mkdir('screenshots',{recursive:true});
 for(const [name,width,height] of [['desktop',1440,1056],['mobile',390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  try{
   const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(20000);
   await page.goto(base+'/p/paint-a-watershed/',{waitUntil:'domcontentloaded'});
   const host=page.locator('.article [data-mapgen-preview]');
   assert.equal(await host.locator('iframe').count(),0);
   await host.locator('[data-mapgen-open]').click();
   const frame=host.frameLocator('iframe');
   const canvas=frame.locator('#mapgen4'), ocean=frame.locator('#ocean'), reset=frame.locator('#button-reset');
   await canvas.waitFor({state:'visible'});
   await frame.locator('#slider-seed input').waitFor({state:'attached'});
   await frame.locator('#large').click();await ocean.click();
   await canvas.scrollIntoViewIfNeeded();
   await page.waitForTimeout(1500);
   const hash=async()=>createHash('sha256').update(await canvas.screenshot({timeout:10000})).digest('hex');
   const before=await hash();
   const bounds=await canvas.boundingBox();assert.ok(bounds&&bounds.width>120&&bounds.height>120);
   await page.mouse.move(bounds.x+bounds.width*.42,bounds.y+bounds.height*.42);
   await page.mouse.down();await page.mouse.move(bounds.x+bounds.width*.62,bounds.y+bounds.height*.62,{steps:8});await page.mouse.up();
   let after=before;
   for(let i=0;i<12&&after===before;i++){await page.waitForTimeout(500);after=await hash();}
   assert.notEqual(after,before,'actual terrain canvas changes after drawing');
   await canvas.screenshot({path:'screenshots/mapgen-'+name+'.png'});
   await host.locator('[data-mapgen-close]').click();assert.equal(await host.locator('iframe').count(),0);
   const result={viewport:name,drawChanged:true,closed:true,before,after,errors};report.push(result);console.log(JSON.stringify(result));
  }catch(e){report.push({viewport:name,drawChanged:false,error:String(e)});console.error(name,e);}
  finally{await ctx.close();}
 }
 await writeFile('screenshots/mapgen-audit.json',JSON.stringify(report,null,2));
 if(report.some(r=>!r.drawChanged))process.exitCode=1;
}finally{await browser?.close();server?.kill();}
