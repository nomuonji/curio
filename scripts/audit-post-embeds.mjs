import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const base=process.env.CURIO_PUBLIC_BASE||'http://127.0.0.1:4175';
const entries=JSON.parse(await readFile('dist/catalog.json','utf8')).items.filter(e=>e.originPost);
const server=process.env.CURIO_PUBLIC_BASE?null:spawn('node',['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4175'],{stdio:'inherit'});
let browser;
const results=[];
try{
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));if(i===59)throw Error('preview failed');}
 browser=await chromium.launch({headless:true});
 await mkdir('screenshots',{recursive:true});
 for(const [name,width,height] of [['desktop',1440,1056],['mobile',390,844]]){
  const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  const page=await ctx.newPage();
 await page.addInitScript(()=>{window.__embedMessages=[];window.addEventListener('message',e=>{if(e.origin==='https://platform.twitter.com'){let d=e.data;try{if(typeof d==='string')d=JSON.parse(d)}catch{};window.__embedMessages.push(d?.['twttr.embed']?.method??'other');}});});
  for(const e of entries){
   const network=[],errors=[],messages=[];
   
   const record=r=>{const u=new URL(r.url());if(/(^|\.)(twitter\.com|x\.com|twimg\.com)$/.test(u.hostname))network.push({url:u.origin+u.pathname,status:r.status()});};
   const failed=r=>{const u=new URL(r.url());if(/(^|\.)(twitter\.com|x\.com|twimg\.com)$/.test(u.hostname))network.push({url:u.origin+u.pathname,failed:r.failure()?.errorText});};
   const consoleRecord=m=>{if(m.type()==='error'||m.type()==='warning')errors.push(m.text().slice(0,300));};
   page.on('response',record);page.on('requestfailed',failed);page.on('console',consoleRecord);
   try{
    await page.goto(base+e.path,{waitUntil:'domcontentloaded',timeout:20000});
    const mount=page.locator('.article [data-embed-url]');
    await mount.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>['rendered','failed'].includes(document.querySelector('.article [data-embed-url]')?.dataset.embedState),{},{timeout:20000}).catch(()=>{});
    await page.waitForTimeout(1200);const state=await mount.getAttribute('data-embed-state');messages.push(...await page.evaluate(()=>window.__embedMessages||[]));
    const frames=page.frames().filter(f=>/^https:\/\/(platform\.(twitter|x)\.com|syndication\.twitter\.com)\//.test(f.url()));
    let visibleTweet=false;const geometry=[];
    for(const frame of frames){try{
     const observation=await frame.evaluate(()=>{const body=document.body;const t=body?.innerText??'';const article=body?.querySelector('[data-testid=tweetText],article,[data-testid=tweet], [data-testid=Tweet]');return {length:t.length,article:!!article,visible:!!article&&article.getBoundingClientRect().height>0,bodyHeight:body?.scrollHeight,viewportHeight:innerHeight};});
     geometry.push(observation);if(observation.visible&&observation.length>15)visibleTweet=true;
    }catch{}}
    await page.screenshot({path:'screenshots/'+(process.env.CURIO_PUBLIC_BASE?'live-':'')+'embed-'+name+'-'+e.id+'.png'});
    const fallback=await page.locator('.article .trail-original').getAttribute('href')===e.originPost.url;
    results.push({viewport:name,id:e.id,state,realTweet:state==='rendered'&&visibleTweet,fallback,geometry,network,messages,errors:errors.slice(-10),officialFrames:frames.map(f=>new URL(f.url()).origin+new URL(f.url()).pathname)});
   }catch(err){results.push({viewport:name,id:e.id,error:err.message,realTweet:false,network,errors:errors.slice(-10)});}
   finally{page.off('response',record);page.off('requestfailed',failed);page.off('console',consoleRecord);}
  }
  await ctx.close();
 }
 await writeFile('screenshots/'+(process.env.CURIO_PUBLIC_BASE?'live-':'')+'post-embed-audit.json',JSON.stringify(results,null,2));
 for(const r of results)console.log(JSON.stringify(r));
 console.log(JSON.stringify({total:results.length,real:results.filter(r=>r.realTweet).length,failed:results.filter(r=>!r.realTweet).length}));
 if(results.some(r=>!r.realTweet))process.exitCode=1;
}finally{await browser?.close();server?.kill();}
