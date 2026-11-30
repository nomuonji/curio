import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const base=process.env.CURIO_PUBLIC_BASE||'http://127.0.0.1:4175';
const entries=JSON.parse(await readFile('dist/catalog.json','utf8')).items.filter(e=>e.originPost);
const server=process.env.CURIO_PUBLIC_BASE?null:spawn('node',['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4175'],{stdio:'inherit'});
let browser;
const results=[];
const homeMetrics=[];
try{
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,500));if(i===59)throw Error('preview failed');}
 browser=await chromium.launch({headless:true});
 await mkdir('screenshots',{recursive:true});
 // Independent cold-home measurement; real X, no mocked provider. The parent CLS excludes shifts inside cross-origin frames.
 async function homeAudit(target,name,width,height,label){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
  try{
   const page=await context.newPage();const requests=[];
   await page.addInitScript(()=>{window.__curioShifts=[];try{new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.__curioShifts.push({t:e.startTime,v:e.value,sources:e.sources.map(s=>({tag:s.node?.nodeName,cls:String(s.node?.className||'').slice(0,100),from:[s.previousRect.x,s.previousRect.y,s.previousRect.width,s.previousRect.height],to:[s.currentRect.x,s.currentRect.y,s.currentRect.width,s.currentRect.height]}))});}).observe({type:'layout-shift',buffered:true});}catch{}});
   page.on('request',r=>{try{const u=new URL(r.url());if(['twitter.com','x.com','twimg.com'].some(h=>u.hostname===h||u.hostname.endsWith('.'+h)))requests.push({url:u.origin+u.pathname});}catch{}});
   const start=Date.now();await page.goto(target,{waitUntil:'domcontentloaded',timeout:20000});const domMs=Date.now()-start;
   await page.locator('.trail-card:visible [data-embed-state=rendered]').waitFor({timeout:20000});const renderMs=Date.now()-start;
   const frame=page.locator('.trail-card:visible iframe[title="Xの元投稿"]');
   const frameCount=await page.locator('.trail-card iframe[title="Xの元投稿"]').count();
   const actual=await frame.contentFrame().locator('[data-testid=tweetText],article,[data-testid=tweet],[data-testid=Tweet]').first().isVisible();
   await page.waitForTimeout(1500);
   const g=await page.evaluate(()=>{const card=document.querySelector('.trail-card:not([hidden])'),post=card?.querySelector('.trail-post'),expansion=card?.querySelector('.trail-expansion')??card?.querySelector('.trail-heading'),a=post?.getBoundingClientRect(),b=expansion?.getBoundingClientRect();const shifts=window.__curioShifts||[];let max=0,sum=0,last=-10000,first=-10000;for(const s of shifts){if(s.t-last>1000||s.t-first>5000){sum=0;first=s.t;}sum+=s.v;last=s.t;max=Math.max(max,sum);}return {parentCLS:max,shiftEvents:shifts.length,shiftSources:shifts.flatMap(s=>s.sources??[]).slice(0,8),overflow:document.documentElement.scrollWidth>innerWidth+1,postTop:a?.top,postRight:a?.right,expansionTop:b?.top,expansionLeft:b?.left,expansionVisible:!!b&&b.top<innerHeight};});
   const row={label,viewport:name,domMs,renderMs,frameCount,actual,providerRequests:requests.length,embedRequests:requests.filter(r=>r.url.endsWith('/embed/Tweet.html')).length,...g};
   console.log('home-performance '+JSON.stringify(row));homeMetrics.push(row);
   if(label!=='baseline'&&(!actual||frameCount!==1||g.overflow||row.embedRequests!==1))throw Error('home performance invariant failed '+JSON.stringify(row));
   if(label!=='baseline'&&name==='desktop'&&(!(g.expansionLeft>=g.postRight)||!g.expansionVisible))throw Error('desktop editorial expansion not alongside post');
   await page.screenshot({path:'screenshots/'+label+'-home-performance-'+name+'.png'});
  }finally{await context.close();}
 }
 for(const [name,width,height] of [['desktop',1440,1056],['mobile',390,844]]){
  if(!process.env.CURIO_PUBLIC_BASE){try{await homeAudit('https://curio-elq.pages.dev/',name,width,height,'baseline');}catch(e){console.log('baseline unavailable '+e.message);}}
  await homeAudit(base,name,width,height,process.env.CURIO_PUBLIC_BASE?'production':'candidate');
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
 await writeFile('screenshots/'+(process.env.CURIO_PUBLIC_BASE?'live-':'')+'home-performance.json',JSON.stringify(homeMetrics,null,2));
 await writeFile('screenshots/'+(process.env.CURIO_PUBLIC_BASE?'live-':'')+'post-embed-audit.json',JSON.stringify(results,null,2));
 for(const r of results)console.log(JSON.stringify(r));
 console.log(JSON.stringify({total:results.length,real:results.filter(r=>r.realTweet).length,failed:results.filter(r=>!r.realTweet).length}));
 if(results.some(r=>!r.realTweet))process.exitCode=1;
}finally{await browser?.close();server?.kill();}
