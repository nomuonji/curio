import {chromium,request} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import assert from 'node:assert/strict';
const {items}=JSON.parse(await readFile('dist/catalog.json','utf8'));
const out=[];
await mkdir('screenshots',{recursive:true});
const browser=await chromium.launch({headless:true});
const api=await request.newContext({timeout:25000,extraHTTPHeaders:{'User-Agent':'Mozilla/5.0 Curio editorial source verification'}});
try{
 const context=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1});
 const page=await context.newPage();
 try{
  await page.goto('https://tixy.land/',{waitUntil:'domcontentloaded',timeout:25000});
  const input=page.locator('#input'),canvas=page.locator('#output');
  await input.fill('1');await page.waitForFunction(()=>{const c=document.querySelector('#output');return c?.getContext('2d').getImageData(8,8,1,1).data[1]===255});
  const white=await canvas.evaluate(c=>Array.from(c.getContext('2d').getImageData(8,8,1,1).data));
  await input.fill('-1');await page.waitForFunction(()=>{const c=document.querySelector('#output');return c?.getContext('2d').getImageData(8,8,1,1).data[1]===34});
  const red=await canvas.evaluate(c=>Array.from(c.getContext('2d').getImageData(8,8,1,1).data));
  await input.press('Enter');assert.equal(new URL(page.url()).searchParams.get('code'),'-1');
  await page.reload({waitUntil:'domcontentloaded'});await input.waitFor();assert.equal(await input.inputValue(),'-1');
  await page.screenshot({path:'screenshots/tixy-original-operation.png'});
  out.push({id:'tixy-dots',passed:true,white,red,persisted:true,scope:'original browser input, canvas pixel change, URL state; not an aesthetic evaluation'});
 }catch(e){out.push({id:'tixy-dots',passed:false,error:e.message});}
 // Browser decodes the complete public sound file. This is not listening or subjective review.
 for(const item of items.filter(e=>e.media?.type==='audio')){
  let response;
  try{
   let bytes;const delivery=item.media.localUrl??item.media.url;
   if(item.media.localUrl){
    const file=resolve('dist','.'+item.media.localUrl);assert.ok(file.startsWith(resolve('dist')+sep),'invalid local media path');
    bytes=await readFile(file);
   }else{
    response=await api.get(delivery,{timeout:25000,failOnStatusCode:false});
    if([429,403,503].includes(response.status())){
     out.push({id:item.id,passed:null,status:'external-unavailable',http:response.status(),delivery:'remote',scope:'provider refused request; audio not verified; no retry or bypass'});
     continue;
    }
    assert.ok(response.ok(),'HTTP '+response.status());bytes=await response.body();
   }
   const signal=await page.evaluate(async (b64)=>{
    const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
    const ctx=new AudioContext();
    try{const buf=await ctx.decodeAudioData(bytes.buffer);let sum=0,peak=0,n=0;
      for(let ch=0;ch<buf.numberOfChannels;ch++){const values=buf.getChannelData(ch);for(let i=0;i<values.length;i+=32){const v=values[i];sum+=v*v;peak=Math.max(peak,Math.abs(v));n++;}}
      return {duration:buf.duration,channels:buf.numberOfChannels,sampleRate:buf.sampleRate,rms:Math.sqrt(sum/n),peak};
    }finally{await ctx.close();}
   },bytes.toString('base64'));
   assert.ok(signal.duration>0&&signal.rms>0&&signal.peak>0,'empty signal');
   if(item.media.duration)assert.ok(Math.abs(signal.duration-item.media.duration)<3,'duration differs from catalog');
   out.push({id:item.id,passed:true,status:'decoded',delivery:item.media.localUrl?'bundled':'remote',bytes:bytes.length,...signal,scope:'complete audio decoding and sampled signal, not listening'});
  }catch(e){out.push({id:item.id,passed:false,error:e.message});}
  finally{await response?.dispose();}
 }
 await context.close();
}finally{await api.dispose();await browser.close();}
for(const e of out)console.log('ORIGINAL_EXPERIENCE '+JSON.stringify(e));
await writeFile('screenshots/original-experiences.json',JSON.stringify(out,null,2)+'\n');
const summary={passed:out.filter(e=>e.passed===true).length,failed:out.filter(e=>e.passed===false).length,unverified:out.filter(e=>e.passed===null).length};
console.log('ORIGINAL_EXPERIENCE_SUMMARY '+JSON.stringify(summary));
if(summary.failed)process.exitCode=1;
if(summary.unverified)console.log('::warning::External availability incomplete; blocked items are NOT verified.');
