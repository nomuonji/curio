import {readFile,mkdir} from 'node:fs/promises';
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const expected=JSON.parse(await readFile('dist/catalog.json','utf8')).items;
const url='https://curio-elq.pages.dev/catalog.json';
const hash=b=>createHash('sha256').update(b).digest('hex');
const localAssets=[...new Set(expected.map(x=>x.media?.localUrl).filter(Boolean))];
// The same catalog can accompany stale HTML or client scripts: verify the deployed experience itself.
async function checkPublicHome(){
 const browser=await chromium.launch({headless:true});
 try{
  await mkdir('screenshots',{recursive:true});
  for(const [name,width,height] of [['desktop',1440,1056],['mobile',390,844]]){
   const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'});
   try{
    const page=await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const response=await page.goto(new URL('/',url).href,{waitUntil:'domcontentloaded',timeout:20000});
    assert.ok(response?.ok(),'production homepage unavailable');
    await page.locator('[data-trail-controls][data-trail-ready=yes]').waitFor({state:'visible',timeout:10000});
    assert.equal(await page.locator('[data-discovery],.home-feed').count(),0,'production home must not mount a second stream');
    await page.evaluate(()=>document.fonts.ready);
    const heading=await page.locator('h1').innerText();
    const trail=page.locator('.trail-card').first();await trail.waitFor();const trailTop=await trail.boundingBox();assert.ok(trailTop&&trailTop.y<240,'production post-led article starts too low');assert.equal(await trail.getAttribute('data-trail-entry'),expected.find(e=>e.originPost)?.id);assert.ok(await trail.locator('.trail-branch').count()>=2);assert.equal(await page.locator('input[type=file]').count(),0);
    const postEntries=expected.filter(e=>e.originPost);
    assert.equal(await page.locator('.trail-card:visible').count(),1);
    await page.locator('[data-trail-next]').click();assert.equal(await page.locator('.trail-card:visible').getAttribute('data-trail-entry'),postEntries[1].id);
    await page.locator('[data-trail-prev]').click();assert.equal(await page.locator('.trail-card:visible').getAttribute('data-trail-entry'),postEntries[0].id);
    assert.equal(await page.locator('.trail-card iframe[title="Xの元投稿"]').count(),1);
    await page.locator('[data-trail-mode]').click();assert.deepEqual(await page.locator('.trail-card:visible').evaluateAll(a=>a.map(e=>e.dataset.trailEntry)),postEntries.map(e=>e.id));
    await page.locator('[data-trail-mode]').click();
    assert.equal(heading,'投稿から、寄り道。');
    await page.screenshot({path:'screenshots/live-'+name+'-home.png'});
    await page.getByRole('navigation',{name:'メイン'}).getByRole('link',{name:'寄り道',exact:true}).click();
    assert.equal(new URL(page.url()).pathname,'/archive/');
    await page.locator('[data-next]').waitFor({state:'visible',timeout:10000});
    assert.equal(await page.locator('.trail-card').count(),0,'archive does not mount the new stream');
    const stage=await page.locator('.station-stage').boundingBox();
    const before=await page.locator('.station-card:visible').getAttribute('data-entry');
    assert.ok(stage&&stage.y<350,'production archive first work starts near top');
    assert.ok(before&&expected.some(e=>e.id===before&&!e.originPost),'production archive work exists in built catalog');
    await page.screenshot({path:'screenshots/live-'+name+'-archive.png'});
    await page.locator('[data-next]').click();
    const after=await page.locator('.station-card:visible').getAttribute('data-entry');
    assert.ok(after&&after!==before&&expected.some(e=>e.id===after),'production next-work control failed');
    await page.locator('.station-card:visible h3 a').click();
    await page.locator('article[data-current-entry]').waitFor();
    assert.equal(await page.locator('article[data-current-entry]').getAttribute('data-current-entry'),after);
    const newest=postEntries[0],main=new URL('/',url).origin;
    await page.goto(main+'/from-posts/');assert.deepEqual(await page.locator('.trail-card:visible').evaluateAll(a=>a.map(e=>e.dataset.trailEntry)),postEntries.map(e=>e.id));
    await page.goto(main+'/browse/');await page.locator('#browse-results[data-ready=yes]').waitFor();assert.equal(await page.locator('.browse-item:visible').count(),Math.min(24,expected.length));assert.equal(await page.locator('[data-embed-url],iframe,.source-media').count(),0);await page.screenshot({path:'screenshots/live-'+name+'-browse.png'});assert.deepEqual(await page.locator('.browse-item').evaluateAll(a=>a.map(e=>e.dataset.id)),expected.map(e=>e.id));
    await page.locator('#query').fill(newest.title);await page.waitForFunction(id=>!document.querySelector('.browse-item[data-id="'+id+'"]')?.hidden,newest.id);assert.equal(await page.locator('.browse-item:visible').first().getAttribute('data-id'),newest.id);
    await page.goto(main+'/shelf/'+encodeURIComponent(newest.kind)+'/');assert.deepEqual(await page.locator('.reader-card[data-pick]').evaluateAll(a=>a.map(e=>e.dataset.pick)),expected.filter(e=>e.kind===newest.kind).map(e=>e.id));
    await page.goto(main+newest.path);await page.locator('.article [data-save]').click();await page.goto(main+'/saved/');await page.locator('[data-saved-item="'+newest.id+'"]:visible').waitFor();assert.equal(await page.locator('[data-embed-url],iframe,.source-media').count(),0);assert.equal(await page.locator('[data-saved-item="'+newest.id+'"]:visible [data-origin-post]').count(),1);
    await page.goto(main+'/history/');await page.locator('[data-history-item="'+newest.id+'"]:visible').waitFor();assert.equal(await page.locator('[data-embed-url],iframe,.source-media').count(),0);assert.equal(await page.locator('[data-history-item="'+newest.id+'"]:visible [data-origin-post]').count(),1);
    console.log(JSON.stringify({productionMatrix:name,stream:true,list:true,browse:true,search:true,shelf:true,saved:true,history:true}));
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({productionBrowser:name,heading,trailTop:trailTop.y,stageTop:stage.y,first:before,next:after,detail:true,match:true}));
   }finally{await context.close();}
  }
 }finally{await browser.close();}
}
// Verify the research catalog as well as the original post-led catalog.
async function checkPublicResearch(){
 const built=JSON.parse(await readFile('dist/features/catalog.json','utf8'));
 const origin=new URL(url).origin;
 const get=async path=>{
  const response=await fetch(new URL(path,origin),{signal:AbortSignal.timeout(15000),headers:{'cache-control':'no-cache'}});
  assert.ok(response.ok,'research HTTP '+response.status+' '+path);
  return response;
 };
 const live=await(await get('/features/catalog.json')).json();
 assert.deepEqual(live,built,'production research catalog differs from build');
 const sitemap=await(await get('/sitemap.xml')).text();
 const index=await(await get('/features/')).text();
 assert.ok(sitemap.includes(origin+'/features/'),'missing research index in sitemap');
 assert.ok(index.includes('href="'+origin+'/features/"'),'missing index canonical');
 const heading=html=>html.match(/<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>/)?.[0];
 for(let offset=0;offset<built.items.length;offset+=4){
  await Promise.all(built.items.slice(offset,offset+4).map(async item=>{
   assert.match(item.path,/^\/features\/[a-z0-9-]+\/$/);
   assert.ok(sitemap.includes(origin+item.path),'missing research sitemap '+item.id);
   assert.ok(index.includes('href="'+item.path+'"'),'missing feature index link '+item.id);
   const [html,local]=await Promise.all([get(item.path).then(r=>r.text()),readFile('dist'+item.path+'index.html','utf8')]);
   const title=heading(local);
   assert.ok(title&&heading(html)===title,'research heading mismatch '+item.id);
   assert.ok(html.includes('href="'+origin+item.path+'"'),'research canonical mismatch '+item.id);
   for(const key of ['hero','comparison']){
    assert.ok(html.includes('data-editorial-visual="'+key+'"'),'missing research '+key+' '+item.id);
   }
  }));
 }
 console.log(JSON.stringify({researchCatalog:{built:built.items.length,live:live.items.length,routeChecks:built.items.length,match:true}}));
}
let ok=false;
for(let attempt=1;attempt<=3;attempt++){
 try{
  const r=await fetch(url,{signal:AbortSignal.timeout(15000),headers:{'cache-control':'no-cache'}});
  if(!r.ok)throw Error('HTTP '+r.status);
  const live=await r.json();if(!Array.isArray(live.items))throw Error('catalog schema not recognized');
  const byId=new Map(live.items.map(x=>[x.id,x]));
  const missing=expected.filter(x=>!byId.has(x.id)).map(x=>x.id);
  const changed=expected.filter(x=>byId.has(x.id)&&JSON.stringify(byId.get(x.id))!==JSON.stringify(x)).map(x=>x.id);
  const extra=live.items.filter(x=>!expected.some(e=>e.id===x.id)).map(x=>x.id);
  const match=!missing.length&&!changed.length&&!extra.length;
  console.log(JSON.stringify({attempt,url,built:expected.length,live:live.items.length,missing,changed,extra,match}));
  if(!match)throw Error('catalog mismatch');
  for(const asset of localAssets){
   if(!/^\/media\/[a-zA-Z0-9._-]+$/.test(asset))throw Error('unsafe local asset '+asset);
   const response=await fetch(new URL(asset,url),{signal:AbortSignal.timeout(15000)});
   if(!response.ok)throw Error('asset HTTP '+response.status+' '+asset);
   const actual=Buffer.from(await response.arrayBuffer()),built=await readFile('dist'+asset);
   if(hash(actual)!==hash(built))throw Error('asset hash mismatch '+asset);
   console.log(JSON.stringify({asset,bytes:actual.length,sha256:hash(actual),match:true}));
  }
  await checkPublicResearch();
  await checkPublicHome();
  ok=true;break;
 }catch(e){console.log(JSON.stringify({attempt,url,error:e.message,match:false}));if(attempt<3)await new Promise(r=>setTimeout(r,15000));}
}
if(!ok)process.exitCode=1;
