import {chromium} from 'playwright';
import {spawn} from 'node:child_process';
import {readFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
const videos=JSON.parse(await readFile('src/data/research-videos.json','utf8'));
const base='http://127.0.0.1:4186',site='https://curio-elq.pages.dev';
const server=spawn('node',['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port','4186'],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(base+'/features/')).ok)break}catch{}if(i===59)throw Error('research preview failed');await new Promise(r=>setTimeout(r,500));}
 const {items}=JSON.parse(await readFile('dist/features/catalog.json','utf8'));
 assert.ok(items.length>0);
 const sitemap=await(await fetch(base+'/sitemap.xml')).text();
 assert.ok(sitemap.includes(site+'/features/'));assert.ok(!sitemap.includes('/saved/'));
 browser=await chromium.launch({headless:true,...(process.env.CURIO_CHROMIUM_EXECUTABLE?{executablePath:process.env.CURIO_CHROMIUM_EXECUTABLE}:{})});
 await mkdir('screenshots',{recursive:true});
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:900},javaScriptEnabled:false});
  try{
   await page.goto(base+'/features/');assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),site+'/features/');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.equal(await page.locator('[data-research-card]').count(),items.length);
   assert.equal(await page.locator('[data-research-card] .feature-cover svg[role=img]').count(),items.length,'missing research card image');
   assert.equal(await page.locator('nav[aria-label="メイン"] a[href="/features/"]').getAttribute('aria-current'),'page');
   assert.equal(await page.locator('nav[aria-label="記事の読み方"] a[href="/from-posts/"]').count(),1);
   for(const item of items){
    assert.ok(sitemap.includes(site+item.path));assert.ok(await page.locator('a[href="'+item.path+'"]').count());
    await page.goto(base+item.path);assert.equal(await page.locator('article h1').innerText(),item.title);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),site+item.path);
    assert.equal(await page.locator('meta[name=description]').getAttribute('content'),item.description);
    assert.equal(await page.locator('article .chapter').count(),item.sectionCount);
    assert.ok(await page.locator('article .sources a').count()>=2);
    const visual=page.locator('article [data-editorial-visual="hero"] svg[role="img"]');assert.equal(await visual.count(),1,'missing hero illustration '+item.id);assert.ok(await visual.isVisible(),'hidden hero illustration '+item.id);assert.ok((await visual.boundingBox()).height>100,'collapsed hero '+item.id);
    const comparisons=page.locator('article [data-editorial-visual="comparison"] svg[role="img"]');assert.ok(await comparisons.count()>=2,'missing explanatory diagrams '+item.id);assert.ok(await comparisons.first().isVisible());
    assert.equal(await page.locator('[data-research-video]').count(),videos[item.id]?1:0);
    assert.equal(await page.locator('[data-research-video] iframe').count(),0,'external video loaded without activation');
    if(videos[item.id])assert.equal(await page.locator('[data-research-video] a[href="https://www.youtube.com/watch?v='+videos[item.id].id+'"]').count(),1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'feature overflow '+width);
    if(width===390||width===1440)await page.screenshot({path:'screenshots/research-'+item.id+'-'+width+'.png',fullPage:true});
    await page.goto(base+'/features/');
   }
  }finally{await page.close();}
 }
 const interactive=await browser.newPage({viewport:{width:390,height:844}});
 try{
  await interactive.route('https://www.youtube-nocookie.com/**',r=>r.fulfill({body:'<html><body>Video fixture</body></html>',contentType:'text/html'}));
  for(const [id,video] of Object.entries(videos)){
   await interactive.goto(base+'/features/'+id+'/');
   await interactive.locator('[data-video-play]').click();
   await interactive.locator('[data-research-video] iframe').waitFor();
   assert.equal(await interactive.locator('[data-research-video] iframe').getAttribute('src'),'https://www.youtube-nocookie.com/embed/'+video.id+'?autoplay=1');
  }
 }finally{await interactive.close();}
}finally{await browser?.close();server.kill();}
console.log('Research pages, canonical, sitemap and responsive no-JS navigation verified');
