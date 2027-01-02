import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdir, readFile } from 'node:fs/promises';
const catalog=JSON.parse(await readFile('dist/catalog.json','utf8')).items;const trails=catalog.filter(e=>e.originPost);const newest=trails[0];
import assert from 'node:assert/strict';
const port=4173, base='http://127.0.0.1:'+port;
const server=spawn('node',['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port',String(port)],{stdio:'inherit'});
let browser;
try{
 for(let i=0;i<60;i++){try{if((await fetch(base)).ok)break}catch{} await new Promise(r=>setTimeout(r,500));if(i===59)throw new Error('preview failed');}
 browser=await chromium.launch({headless:true,...(process.env.CURIO_CHROMIUM_EXECUTABLE ? {executablePath:process.env.CURIO_CHROMIUM_EXECUTABLE} : {})});
 await mkdir('screenshots',{recursive:true});
 for(const [name,width,height] of [['desktop',1440,1056],['mobile',390,844]]){
   const context=await browser.newContext({viewport:{width,height}});const page=await context.newPage();
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await context.route('https://platform.twitter.com/embed/Tweet.html?*',route=>route.fulfill({contentType:'text/html',body:"<!doctype html><article data-testid='tweetText'>Post fixture</article><script>const origin=new URL(location.href).searchParams.get('origin');parent.postMessage({'twttr.embed':{method:'twttr.private.resize',params:[{height:160}]}},origin);parent.postMessage({'twttr.embed':{method:'twttr.private.rendered'}},origin);</script>"}));
   await page.clock.install();
   await page.goto(base,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
   assert.equal(await page.locator('h1').innerText(),'投稿から、寄り道。');
   const firstTrail=await page.locator('.trail-card').first().boundingBox();assert.ok(firstTrail&&firstTrail.y<240,'first post-led article begins near top');assert.equal(await page.locator('[data-discovery],.home-feed').count(),0,'home has only one feed');assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'home overflow '+name);await page.screenshot({path:'screenshots/'+name+'-home.png',fullPage:true});await page.getByRole('navigation',{name:'メイン'}).getByRole('link',{name:'寄り道',exact:true}).click();assert.equal(new URL(page.url()).pathname,'/archive/');assert.equal(await page.locator('.trail-card').count(),0,'archive has no new feed');const stationStart=await page.locator('.station-stage').boundingBox();const shortcut=await page.locator('.home-shortcuts').boundingBox();assert.ok(stationStart&&shortcut&&shortcut.y>=stationStart.y+stationStart.height,'optional shortcuts follow first work');
   if(name==='mobile'){
    const placement=await page.locator('.station-card:visible').evaluate(card=>{const media=card.querySelector('.source-media'),copy=card.querySelector('.station-copy');const c=card.getBoundingClientRect(),m=media.getBoundingClientRect(),t=copy.getBoundingClientRect();return {cardTop:c.top,mediaTop:m.top,mediaBottom:m.bottom,copyTop:t.top};});
    assert.ok(placement.mediaTop>=placement.cardTop-1&&placement.mediaBottom<=placement.copyTop+1,'mobile gallery fully starts within channel and does not overlap copy: '+JSON.stringify(placement));console.log('mobile station geometry '+JSON.stringify(placement));
   }
   const total=await page.locator('.station-card').count();assert.ok(total>=2);assert.ok(await page.locator('.pick').count()>=2);
   const urls=await page.locator('.station-card h3 a').evaluateAll(els=>els.map(e=>e.href));
   assert.notEqual(await page.locator('.home-feed .pick').first().getAttribute('data-pick'),await page.locator('.station-card:visible').getAttribute('data-entry'),'magazine and channel should not open with the same work');
   const deferred=page.locator('.station-card[data-entry=netsuke-rats] img[data-deferred-src]');assert.equal(await deferred.count(),3);assert.equal(await deferred.first().getAttribute('src'),null);
   const kinds=await page.locator('.station-card').evaluateAll(cards=>cards.slice(1,6).map(c=>c.dataset.kind));assert.equal(new Set(kinds).size,kinds.length);
   const shelves=await page.locator('.chips a').evaluateAll(els=>els.map(e=>e.href));
   await page.evaluate(async()=>{const imgs=[...document.images].filter(i=>!i.hasAttribute('data-external-image'));imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode()));});
   assert.equal(await page.locator('img:not([data-external-image])').evaluateAll(imgs=>imgs.every(i=>i.complete&&i.naturalWidth>0)),true);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+name);
   assert.ok(await page.locator('.pick-open').first().getAttribute('href').then(x=>x.startsWith('https://')));assert.ok(await page.locator('.station-card:visible .station-read').getAttribute('href').then(x=>x.startsWith('https://')));assert.equal(await page.locator('.home-feed [data-pick=cats-1911] .gallery-image img').count(),3);assert.equal(await page.locator('.station-card[data-entry=unai-toys] .gallery-image img').count(),3);assert.equal(await page.locator('.station-card[data-entry=lathe-patterns] .gallery-image img').count(),3);assert.equal(await page.locator('.station-card[data-entry=phenakistoscope] .gallery-image img').count(),3);assert.equal(await page.locator('.home-feed .pick').count(),18);assert.equal(await page.locator('.home-feed .pick').nth(1).getAttribute('class').then(s=>s.includes('text-pick')),true);assert.equal(await page.locator('.station-card[data-entry=netsuke-rats] .gallery-image img').count(),3);assert.equal(await page.locator('.station-card[data-entry=manzai] [data-play-video]').count(),1);assert.equal(await page.locator('.station-card iframe').count(),0);assert.ok(await page.locator('.station-card audio').count()>=1);if(name==='mobile'){const bounds=await page.locator('.station-stage').boundingBox();assert.ok(bounds.y<300,'archive station begins near top on mobile');const filter=await page.locator('.station-moods').boundingBox();assert.ok(filter.y>=bounds.y+bounds.height,'secondary controls follow current work');}await page.screenshot({path:'screenshots/'+name+'-archive.png',fullPage:true});
   if(process.env.CURIO_MEDIA_CHECK==='1'){const firstGallery=page.locator('.home-feed [data-pick=auto-salute-hat] .gallery-image img');await firstGallery.first().scrollIntoViewIfNeeded();await firstGallery.evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));});assert.ok(await firstGallery.evaluateAll(imgs=>imgs.every(i=>i.naturalWidth>0)),'scrolled real gallery images decoded');await page.screenshot({path:'screenshots/'+name+'-scrolled-gallery.png'});await page.evaluate(()=>scrollTo(0,0));}
   // The real game must be the first actionable destination, not its explanatory page.
   const game=page.locator('.station-card[data-entry=pippin-office]');assert.equal(await game.locator('.station-links a').first().getAttribute('href'),'https://pippinbarr.com/itisasifyouweredoingwork/');assert.equal(await game.locator('.station-source-secondary').getAttribute('href'),'https://pippinbarr.com/itisasifyouweredoingwork/info/');
   // Fake only the clock, not the discovery state: verify timed advancement and pause.
   await page.bringToFront();
    // CSS smooth scrolling can still be in progress after the external-media screenshots.
    // Force an immediate viewport position; use the real intersection state and controls.
    await page.evaluate(()=>{const stage=document.querySelector('.station-stage');const r=stage.getBoundingClientRect();window.scrollTo({top:Math.max(0,scrollY+r.top-(innerHeight-r.height)/2),behavior:'instant'});});
    await page.mouse.move(1,1);
    await page.clock.runFor(500);
    const ready=await page.evaluate(()=>({visibility:document.visibilityState,status:document.querySelector('[data-status]')?.textContent,stageTop:document.querySelector('.station-stage').getBoundingClientRect().top,viewport:innerHeight}));
    console.log('discovery clock readiness '+JSON.stringify(ready));
    assert.equal(ready.visibility,'visible');assert.match(ready.status,/次の話題まで/);
    await page.locator('[data-next]').click();await page.locator('[data-prev]').click();
    assert.equal(await page.locator('[data-position]').innerText(),'1 / '+total);
    const beforeHeight=await page.locator('.station-stage').evaluate(e=>e.getBoundingClientRect().height);
   assert.ok(beforeHeight<=(name==='mobile'?481:361),'channel height bounded');
   assert.ok(await page.locator('.station-card:visible .station-links').evaluate(e=>e.getBoundingClientRect().bottom<=e.closest('.station-card').getBoundingClientRect().bottom+1),'first work controls fit without internal scroll');
   if(name==='desktop')await page.locator('.station-stage').hover({position:{x:10,y:10}});
   await page.clock.runFor(29000);
   assert.equal(await page.locator('[data-position]').innerText(),'2 / '+total);
   assert.ok(Math.abs(await page.locator('.station-stage').evaluate(e=>e.getBoundingClientRect().height)-beforeHeight)<2,'stable discovery stage');
   await page.locator('[data-pause]').click();await page.clock.runFor(29000);
   assert.equal(await page.locator('[data-position]').innerText(),'2 / '+total);
   await page.locator('[data-next]').click();assert.equal(await page.locator('[data-position]').innerText(),'3 / '+total);
   await page.locator('[data-prev]').click();assert.equal(await page.locator('[data-position]').innerText(),'2 / '+total);
   const shownBefore=await page.locator('.station-card:visible').getAttribute('data-entry');await page.reload();assert.equal(await page.locator('[data-pause]').innerText(),'自動再生');assert.notEqual(await page.locator('.station-card:visible').getAttribute('data-entry'),shownBefore);await page.locator('#station-mood').selectOption('笑いたい');assert.equal(await page.locator('.station-card:visible').getAttribute('data-kind'),'笑いたい');await page.locator('[data-next]').click();assert.equal(await page.locator('.station-card:visible').getAttribute('data-kind'),'笑いたい');await page.locator('#station-mood').selectOption('すべて');
   const current=page.locator('.station-card:visible');const knownId=await current.getAttribute('data-entry');await current.locator('[data-feedback=known]').click();assert.equal(await current.locator('[data-feedback=known]').getAttribute('aria-pressed'),'true');await page.locator('[data-next]').click();assert.notEqual(await current.getAttribute('data-entry'),knownId);await page.locator('[data-prev]').click();assert.notEqual(await current.getAttribute('data-entry'),knownId);await page.reload();assert.notEqual(await page.locator('.station-card:visible').getAttribute('data-entry'),knownId);
   await page.locator('#station-mood').selectOption('眺めたい');for(let i=0;i<total&&await page.locator('.station-card:visible').getAttribute('data-entry')!=='netsuke-rats';i++)await page.locator('[data-next]').click();assert.equal(await page.locator('.station-card:visible').getAttribute('data-entry'),'netsuke-rats');assert.ok((await page.locator('.station-card:visible img').first().getAttribute('src')).startsWith('https://'));
   const save=page.locator('.pick [data-save]').first();const saveId=await save.getAttribute('data-save');await save.click();assert.equal(await save.getAttribute('aria-pressed'),'true');await page.goto(base+'/saved/');assert.equal(await page.locator('[data-saved-item]:visible').count(),1);assert.equal(await page.locator('[data-saved-item]:visible').getAttribute('data-saved-item'),saveId);const saved=page.locator('[data-saved-item]:visible');await saved.locator('[data-feedback-panel] summary').click();await saved.locator('[data-feedback=quality]').click();assert.equal(await saved.locator('[data-feedback=quality]').getAttribute('aria-pressed'),'true');await page.reload();assert.equal(await page.locator('[data-saved-item]:visible [data-feedback=quality]').getAttribute('aria-pressed'),'true');await page.goto(base+'/archive/');
   await page.evaluate(()=>localStorage.removeItem('curio.station.paused'));
   await page.clock.resume();
   const gamePage=await context.newPage();await gamePage.goto(base+'/p/pippin-office/');assert.equal(await gamePage.locator('.article-source [data-demo-link]').getAttribute('href'),'https://pippinbarr.com/itisasifyouweredoingwork/');assert.ok(await gamePage.locator('.article-source [data-demo-link]').isVisible());assert.ok(await gamePage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await gamePage.close();
    await page.bringToFront();
   const article=await page.goto(urls[0]);assert.equal(article.status(),200);
   assert.ok(await page.locator('.article h1').isVisible());
   assert.equal(await page.locator('.draft-note').count(),0);assert.ok(await page.locator('.article-source a').isVisible());
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'article overflow '+name);
   if(process.env.CURIO_MEDIA_CHECK==='1'){
    const frames=page.locator('.article .gallery-image img');
    await frames.evaluateAll(async imgs=>{imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode()));});
    const geometry=await frames.evaluateAll(imgs=>imgs.map(i=>{const r=i.getBoundingClientRect(),p=i.parentElement.getBoundingClientRect();return {w:i.naturalWidth,h:i.naturalHeight,frameW:p.width,frameH:p.height,fit:getComputedStyle(i).objectFit,inside:r.left>=p.left-1&&r.top>=p.top-1&&r.right<=p.right+1&&r.bottom<=p.bottom+1};}));
    assert.equal(geometry.length,3,'the first work includes the complete three cat plates');
    assert.ok(geometry.every(g=>g.w>0&&g.h>0&&g.inside&&g.fit==='contain'),'original images must not be clipped by their frames '+JSON.stringify(geometry));
    if(name==='mobile')assert.ok(geometry.every(g=>g.frameW>280),'mobile detail must show each original plate at readable width');
    const mediaTop=await page.locator('.article .source-media').boundingBox(),sourceTop=await page.locator('.article-source').boundingBox();
    assert.ok(mediaTop&&sourceTop&&mediaTop.y<sourceTop.y,'actual artwork precedes source metadata');
    console.log(name+' original gallery geometry '+JSON.stringify(geometry));
   }
   await page.screenshot({path:'screenshots/'+name+'-article.png',fullPage:true});
   for(const url of [...urls,...shelves,base+'/about/']){const response=await page.request.get(url);assert.equal(response.status(),200,url);}
   await page.goto(shelves[0]);assert.ok(await page.locator('.shelf-title h1').isVisible());
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'shelf overflow '+name);
   await page.screenshot({path:'screenshots/'+name+'-shelf.png',fullPage:true});
   await page.goto(base+'/archive/');
   await page.getByRole('navigation',{name:'メイン'}).getByRole('link',{name:'記事一覧'}).click();await page.locator('#browse-results[data-ready=yes]').waitFor();
   assert.equal(await page.locator('.browse-item:visible').count(),Math.min(24,catalog.length));assert.equal(await page.locator('#browse-results .source-media').count(),0);await page.locator('#more-results').click();assert.equal(await page.locator('.browse-item:visible').count(),Math.min(48,catalog.length));await page.reload();await page.locator('#browse-results[data-ready=yes]').waitFor();assert.equal(await page.locator('.browse-item:visible').count(),Math.min(48,catalog.length));
   await page.locator('#query').fill('Jingpo');await page.waitForFunction(()=>document.querySelectorAll('.browse-item:not([hidden])').length===1);assert.ok(await page.locator('#more-results').isHidden());assert.equal(await page.locator('.browse-item:visible').count(),1);
   assert.match(await page.locator('#result-count').innerText(),/1件/);
   await page.reload();assert.equal(await page.locator('#query').inputValue(),'Jingpo');await page.waitForFunction(()=>document.querySelectorAll('.browse-item:not([hidden])').length===1);assert.equal(await page.locator('.browse-item:visible').count(),1);
   await page.locator('#query').fill('not-a-real-query-000');assert.ok(await page.locator('#no-results').isVisible());
   await page.locator('#reset-filters').click();assert.equal(await page.locator('.browse-item:visible').count(),Math.min(24,catalog.length));
   await page.locator('#category').selectOption('変なもの');assert.ok(await page.locator('.browse-item:visible').count()>=1);
   await page.locator('.browse-item:visible .pick-detail').first().click();assert.ok(await page.locator('.article h1').isVisible());
   await page.goBack();assert.equal(await page.locator('#category').inputValue(),'変なもの');assert.ok(await page.locator('.browse-item:visible').count()>=1);
   await page.locator('#category').selectOption('');assert.equal(await page.locator('.browse-item:visible').count(),Math.min(24,catalog.length));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'browse overflow '+name);
   await page.screenshot({path:'screenshots/'+name+'-browse.png',fullPage:true});
   await page.goto(urls[0]);await page.locator('.article-step').first().click();assert.notEqual(page.url(),urls[0]);const previousUrl=page.url();
   await page.locator('#article-random').click();assert.notEqual(page.url(),previousUrl);
   await page.goto(base+'/p/tixy-dots/');const pattern=page.locator('[data-pattern]').first();const circle=pattern.locator('circle').nth(7);const radius=await circle.getAttribute('r');await pattern.locator('[data-pattern-mode=rings]').click();assert.notEqual(await circle.getAttribute('r'),radius);assert.equal(await pattern.locator('[data-pattern-mode=rings]').getAttribute('aria-pressed'),'true');await page.goto(base+'/history/');assert.ok(await page.locator('[data-history-item]:visible').count()>=1);await page.goto(base+'/archive/');await page.locator('.archive-explore summary').click();assert.ok(await page.locator('.collection-card:visible').count()>=2);await Promise.all([page.waitForURL(/\/p\//),page.locator('#random').click()]);assert.ok(urls.includes(page.url()));
   // Random discovery must prefer unread eligible work, including after direct article visits.
   await page.goto(base+'/p/tixy-dots/');
   const directSeen=await page.evaluate(()=>JSON.parse(localStorage.getItem('curio.reader.v1')).seen['tixy-dots']);assert.ok(directSeen);
   const target=urls.find(u=>!u.endsWith('/tixy-dots/'));assert.ok(target);
   const targetId=new URL(target).pathname.slice(3,-1);
   await page.evaluate(({ids,targetId})=>{const state=JSON.parse(localStorage.getItem('curio.reader.v1'));state.feedback=Object.fromEntries(ids.filter(id=>id!==targetId).map(id=>[id,['known']]));delete state.seen[targetId];delete state.shown[targetId];localStorage.setItem('curio.reader.v1',JSON.stringify(state));},{ids:urls.map(u=>new URL(u).pathname.slice(3,-1)),targetId});
   await page.reload();await Promise.all([page.waitForURL(target),page.locator('#article-random').click()]);
   await page.goto(base+'/archive/');await Promise.all([page.waitForURL(target),page.locator('#random').click()]);
   // A session with two nonadjacent unshown items must consume both before repeats.
   const ids=urls.map(u=>new URL(u).pathname.slice(3,-1));
   const fresh=[ids[2],ids[7]];
   await page.goto(base+'/archive/');
   await page.evaluate(({ids,fresh})=>{const shown=Object.fromEntries(ids.filter(id=>!fresh.includes(id)).map(id=>[id,'2020-01-01T00:00:00Z']));localStorage.setItem('curio.reader.v1',JSON.stringify({saved:[],feedback:{},seen:{},shown}));localStorage.setItem('curio.station.paused','1');},{ids,fresh});
   await page.reload();assert.equal(await page.locator('.station-card:visible').getAttribute('data-entry'),fresh[0]);
   await page.locator('[data-next]').click();assert.equal(await page.locator('.station-card:visible').getAttribute('data-entry'),fresh[1]);
   await page.locator('[data-prev]').click();assert.equal(await page.locator('.station-card:visible').getAttribute('data-entry'),fresh[0]);
   // Exhausted selections never silently reintroduce explicitly excluded work.
   await page.evaluate(ids=>{localStorage.setItem('curio.reader.v1',JSON.stringify({saved:[],feedback:Object.fromEntries(ids.map(id=>[id,['known']])),seen:{},shown:{}}));},ids);
   await page.reload();assert.ok(await page.locator('[data-station-empty]').isVisible());assert.equal(await page.locator('.station-card:visible').count(),0);assert.ok(await page.locator('[data-next]').isDisabled());
   await page.locator('[data-include-excluded]').check();assert.equal(await page.locator('.station-card:visible').count(),1);await page.locator('[data-include-excluded]').uncheck();assert.ok(await page.locator('[data-station-empty]').isVisible());
   await Promise.all([page.waitForURL('**/browse/?discovery=exhausted'),page.locator('#random').click()]);
   assert.ok(await page.locator('[data-exhausted-notice]').isVisible());
   // Real catalog text, audio, and video each have distinct dwell times, checked with the UI clock.
   const cases=[['vending-bottle',null],['singing-saw',18000],['fantasmagorie-cohl',35000]];
   for(const [id,ms] of cases){await page.goto(base+'/archive/');await page.evaluate(({ids,id})=>{localStorage.setItem('curio.reader.v1',JSON.stringify({saved:[],feedback:{},seen:{},shown:Object.fromEntries(ids.filter(x=>x!==id).map(x=>[x,'2020-01-01T00:00:00Z']))}));localStorage.setItem('curio.station.paused','1');},{ids,id});await page.reload();await page.locator('.station-stage').scrollIntoViewIfNeeded();await page.mouse.move(1,1);await page.waitForTimeout(150);assert.equal(await page.locator('.station-card:visible').getAttribute('data-entry'),id);const dwell=ms??await page.locator('.station-card:visible .station-teaser').evaluate(e=>Math.max(12000,Math.min(25000,e.textContent.length*120+7000)));await page.locator('[data-pause]').click();await page.clock.runFor(dwell-1000);assert.equal(await page.locator('.station-card:visible').getAttribute('data-entry'),id);await page.clock.runFor(2000);assert.notEqual(await page.locator('.station-card:visible').getAttribute('data-entry'),id);}
   // Restore a valid current slide before the dated feedback tests.
   await page.evaluate(()=>localStorage.setItem('curio.station.paused','1'));await page.reload();
   // New feedback is dated, undo removes its date, legacy flags retain no invented timestamp.
   const feedbackCard=page.locator('.station-card:visible');const ratedId=await feedbackCard.getAttribute('data-entry');const more=feedbackCard.locator('[data-feedback=more]');
   await more.click();assert.ok(await page.evaluate(id=>Number.isFinite(Date.parse(JSON.parse(localStorage.getItem('curio.reader.v1')).feedbackAt[id].more)),ratedId));
   await more.click();assert.equal(await page.evaluate(id=>JSON.parse(localStorage.getItem('curio.reader.v1')).feedbackAt[id].more??null,ratedId),null);
   // Actual catalog tags, not a fabricated data model: fresh related work enters the first three slots.
   const tagRows=await page.locator('.station-card').evaluateAll(cards=>cards.map(c=>({id:c.dataset.entry,tags:JSON.parse(c.dataset.tags)})));
   const seed=tagRows.find(r=>tagRows.filter(t=>t.id!==r.id&&t.tags.some(v=>r.tags.includes(v))).length>=2&&tagRows.filter(t=>!t.tags.some(v=>r.tags.includes(v))).length>=3);
   assert.ok(seed,'real inventory has related and independent works');
   const chosen=tagRows.filter(r=>r.id!==seed.id&&r.tags.some(t=>seed.tags.includes(t))).slice(-2).map(r=>r.id);
   const independent=tagRows.filter(r=>!r.tags.some(t=>seed.tags.includes(t))).slice(0,3).map(r=>r.id);
   await page.evaluate(({ids,seed,chosen,independent})=>{const fresh=[...chosen,...independent];localStorage.setItem('curio.reader.v1',JSON.stringify({saved:[],feedback:{[seed.id]:['more']},feedbackAt:{[seed.id]:{more:new Date().toISOString()}},seen:{},shown:Object.fromEntries(ids.filter(id=>!fresh.includes(id)).map(id=>[id,'2020-01-01T00:00:00Z']))}));},{ids,seed,chosen,independent});
   await page.reload();const firstThree=[];for(let i=0;i<3;i++){firstThree.push(await page.locator('.station-card:visible').getAttribute('data-entry'));if(i<2)await page.locator('[data-next]').click();}
   assert.ok(independent.includes(firstThree[0])&&independent.includes(firstThree[1])&&chosen.includes(firstThree[2]),'recent explicit interest mixed with independent unseen discoveries');
   assert.ok((await page.locator('.station-card:visible .station-facts').innerText()).includes(' · '));
   // Two tabs loaded before the first write must preserve both saves.
   const tab=await page.context().newPage();await tab.goto(urls[2]);
   await page.goto(urls[7]);
   const first=page.locator('[data-save][data-save="'+ids[7]+'"]').first();const second=tab.locator('[data-save][data-save="'+ids[2]+'"]').first();
   await first.click();await second.click();
   await page.goto(base+'/saved/');
   const savedIds=await page.locator('[data-saved-item]:visible').evaluateAll(els=>els.map(e=>e.dataset.savedItem));assert.equal(await page.locator('[data-embed-url],iframe,.source-media').count(),0,'saved library is lightweight');
   assert.ok(savedIds.includes(ids[2])&&savedIds.includes(ids[7]),'cross-tab saves preserved');
   await tab.close();
   await page.goto(base+'/p/fireflies-case/');
   const fire=page.locator('.article [data-fireflies]').first();
   const canvas=fire.locator('canvas');const still=await canvas.evaluate(c=>c.toDataURL());
   await fire.locator('[data-firefly-mode=sync]').click();
   assert.equal(await fire.locator('[data-firefly-mode=sync]').getAttribute('aria-pressed'),'true');
   await page.waitForFunction(old=>document.querySelector('.article [data-fireflies] canvas').toDataURL()!==old,still);
   await fire.locator('[data-firefly-pause]').click();const stopped=await canvas.evaluate(c=>c.toDataURL());await page.waitForTimeout(180);assert.equal(await canvas.evaluate(c=>c.toDataURL()),stopped);
   await fire.locator('[data-firefly-reset]').click();assert.notEqual(await canvas.evaluate(c=>c.toDataURL()),stopped);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   // Verify real one- and two-image layouts, including narrow viewports.
   for(const [id,count] of [['terada-phonograph',1],['auto-salute-hat',2]]){
    await page.goto(base+'/p/'+id+'/');
    const gallery=page.locator('.article .gallery-images').first();
    assert.equal(await gallery.locator('.gallery-image').count(),count);
    const ratio=await gallery.evaluate(el=>el.firstElementChild.getBoundingClientRect().width/el.getBoundingClientRect().width);
    assert.ok(count===1?ratio>.95:ratio>.44&&ratio<.56,id+' actual image width ratio '+ratio);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   }
   if(name==='desktop'&&process.env.CURIO_MEDIA_CHECK==='1'){
     await page.goto(base+'/p/auto-salute-hat/');const images=page.locator('.article .gallery-image img');
     await images.evaluateAll(async imgs=>{imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode()));});
     const dimensions=await images.evaluateAll(imgs=>imgs.map(i=>[i.naturalWidth,i.naturalHeight]));
     assert.ok(dimensions.every(([w,h])=>w>=600&&h>=800),'patent drawings must be legible, not low-resolution thumbnails');console.log('hat scan dimensions '+JSON.stringify(dimensions));
   }
   await page.goto(base+'/p/freud-desk-souvenirs/');const freud=page.locator('.article .gallery-image img');assert.equal(await freud.count(),2);if(process.env.CURIO_MEDIA_CHECK==='1'){await freud.evaluateAll(async imgs=>{imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode()));});assert.ok(await freud.evaluateAll(imgs=>imgs.every(i=>i.naturalWidth>=960&&i.naturalHeight>=640)),'Freud study photos decode');}
   await page.goto(base+'/p/kant-first-question/');const question=page.locator('.article .source-answer');assert.ok(!(await question.getAttribute('open')));assert.ok(!(await question.locator('blockquote').isVisible()));await question.locator('summary').click();assert.ok(await question.locator('blockquote').isVisible());
   for(const [id,n] of [['peanuts-in-cola',2],['lambre-underground',1]]){await page.goto(base+'/p/'+id+'/');const images=page.locator('.article .gallery-image img');assert.equal(await images.count(),n);if(process.env.CURIO_MEDIA_CHECK==='1'){await images.evaluateAll(async imgs=>{imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode()));});assert.ok(await images.evaluateAll(imgs=>imgs.every(i=>i.naturalWidth>0&&i.naturalHeight>0)),id+' source photos decode');}}
   await page.goto(base+'/p/checker-shadow-illusion/');const checker=page.locator('.article .gallery-image img');assert.equal(await checker.count(),1);if(process.env.CURIO_MEDIA_CHECK==='1'){await checker.evaluate(async i=>{i.loading='eager';await i.decode();});assert.ok(await checker.evaluate(i=>i.naturalWidth>0&&i.naturalHeight>0),'checker original image decoded');}
   await page.goto(base+'/p/deep-sea/');const sea=page.locator('.article .gallery-image img');assert.equal(await sea.count(),2);if(process.env.CURIO_MEDIA_CHECK==='1'){await sea.evaluateAll(async imgs=>{imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode()));});const sizes=await sea.evaluateAll(imgs=>imgs.map(i=>[i.naturalWidth,i.naturalHeight]));assert.ok(sizes.every(([w,h])=>w>=800&&h>=400),'NOAA exploration image dimensions');console.log('NOAA original images '+JSON.stringify(sizes));}
   // The exact source gallery is authoritative; an intentional addition must
   // still render every expected plate, in order, with its original URL and alt.
   const goldfishSource=await readFile('src/content/entries/goldfish-two-views.md','utf8');
   const goldfishMedia=JSON.parse(goldfishSource.split('\n---\n',1)[0].match(/^media: (.+)$/m)[1]);
   assert.equal(goldfishMedia.type,'gallery');assert.ok(goldfishMedia.images.length>=2&&goldfishMedia.images.length<=8,'goldfish requires both comparison images and a valid gallery');
   const expectedGoldfish=goldfishMedia.images.map(({url,alt})=>({src:url,href:url,alt}));
   await page.goto(base+'/p/goldfish-two-views/');const goldfish=page.locator('.article .gallery-image img');
   assert.equal(await goldfish.count(),expectedGoldfish.length,'goldfish source/render plate count');
   assert.deepEqual(await goldfish.evaluateAll(imgs=>imgs.map(i=>({src:i.getAttribute('src'),href:i.closest('a').getAttribute('href'),alt:i.getAttribute('alt')}))),expectedGoldfish,'goldfish source/render plate identity and order');
   if(process.env.CURIO_MEDIA_CHECK==='1'){await goldfish.evaluateAll(async imgs=>{imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode()));});const sizes=await goldfish.evaluateAll(imgs=>imgs.map(i=>[i.naturalWidth,i.naturalHeight]));assert.ok(sizes.every(([w,h])=>w>=500&&h>=600),'goldfish original image sizes');console.log('goldfish original image dimensions '+JSON.stringify(sizes));}
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   for(const [id,demo] of [['lo-pi-radio','https://pudding.cool/projects/lopi/'],['cdmx-street-sounds','https://pudding.cool/2022/09/cdmx/'],['dualview','https://www.dualview.ai/']]){await page.goto(base+'/p/'+id+'/');assert.equal(await page.locator('.article [data-demo-link]').first().getAttribute('href'),demo);}
   // Native film: no network until requested, and a failed provider leaves the source reachable.
   await page.goto(base+'/p/fantasmagorie-cohl/');
   const film=page.locator('.article .source-film');const video=film.locator('video');
   assert.equal(await video.getAttribute('src'),null);
   await page.route('**/Fantasmagorie_*.webm',r=>r.abort('failed'));
   await film.locator('[data-play-film]').click();
   await film.locator('.film-fallback').waitFor({state:'visible'});assert.equal(await video.getAttribute('src'),null);assert.ok(await film.locator('[data-play-film]').isVisible());
   assert.ok((await film.locator('.film-fallback a').getAttribute('href')).includes('commons.wikimedia.org'));
   await page.unroute('**/Fantasmagorie_*.webm');
   // A stalled connection (no error response) must also restore the retry control.
   let releaseFilm;const holdFilm=new Promise(resolve=>{releaseFilm=resolve});await page.route('**/Fantasmagorie_*.webm',async r=>{await holdFilm;await r.abort().catch(()=>{});});
   await film.locator('[data-play-film]').click();await page.clock.fastForward(16000);await film.locator('.film-fallback').waitFor({state:'visible'});assert.ok(await film.locator('[data-play-film]').isVisible());releaseFilm();await page.unroute('**/Fantasmagorie_*.webm');
   if(name==='desktop'&&process.env.CURIO_MEDIA_CHECK==='1'){
     await page.goto(base+'/p/fantasmagorie-cohl/');
     await page.locator('.article [data-play-film]').click();
     const movie=page.locator('.article .source-film video');
     await movie.evaluate(v=>{v.muted=true;});
     await page.waitForFunction(()=>{const v=document.querySelector('.article .source-film video');return v.videoWidth>0&&v.currentTime>.2;},{},{timeout:25000});
     const facts=await movie.evaluate(v=>({duration:v.duration,width:v.videoWidth,height:v.videoHeight}));assert.ok(Math.abs(facts.duration-98.2)<3);console.log('native film decoded '+JSON.stringify(facts));
     await movie.evaluate(v=>v.pause());await movie.screenshot({path:'screenshots/film-start.png'});
   }
   await page.goto(base+'/p/ango-wind/');assert.ok((await page.locator('.article .source-quote blockquote').innerText()).includes('十三時'));
   await page.goto(base+'/p/tsukumogami-scroll/');const toolsScroll=page.locator('.article .gallery-image img');assert.equal(await toolsScroll.count(),3);const plateGeometry=await toolsScroll.evaluateAll(imgs=>imgs.map(i=>{const b=i.parentElement.getBoundingClientRect();return [b.width,b.height,b.top,b.bottom]}));const ratios=[994/400,906/400,464/400];for(let i=0;i<3;i++){const [w,h,top]=plateGeometry[i];assert.ok(w>0&&h>0&&Math.abs(w/h-ratios[i])<.04,'measured plate aspect ratio '+i+' '+JSON.stringify(plateGeometry));if(i)assert.ok(top>=plateGeometry[i-1][3],'sequence plates do not overlap');}console.log(name+' scroll plate geometry '+JSON.stringify(plateGeometry));if(process.env.CURIO_MEDIA_CHECK==='1'){await toolsScroll.evaluateAll(async imgs=>{imgs.forEach(i=>i.loading='eager');await Promise.all(imgs.map(i=>i.decode()));});const sizes=await toolsScroll.evaluateAll(imgs=>imgs.map(i=>[i.naturalWidth,i.naturalHeight]));assert.ok(sizes.every(([w,h])=>w>=400&&h>=390),'NDL original images');console.log('NDL original image dimensions '+JSON.stringify(sizes));}
   await page.goto(base+'/p/planet-names/');assert.equal(await page.locator('.article .gallery-image img').count(),1);assert.equal(await page.locator('.article .gallery-image img').getAttribute('src'),'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6d/PIA17655_Jingpo_Lacus_crop.jpg/1280px-PIA17655_Jingpo_Lacus_crop.jpg');
   if(name==='desktop'&&process.env.CURIO_MEDIA_CHECK==='1'){const img=page.locator('.article .gallery-image img');await img.evaluate(async i=>{i.loading='eager';await i.decode()});assert.ok(await img.evaluate(i=>i.naturalWidth>=600));}
   // Simulate a provider outage; the page must expose the original source, not a dead control alone.
   // Licensed local copy should play without contacting the upstream provider.
   await page.goto(base+'/p/singing-saw/');
   const localAudio=page.locator('.article .source-audio audio').first();
   assert.equal(await localAudio.getAttribute('src'),'/media/Zaagfragment.ogg');
   const durationLocal=await localAudio.evaluate(async a=>{a.muted=true;await a.play();return a.duration;});
   assert.ok(Math.abs(durationLocal-14)<1);
   await page.waitForFunction(()=>document.querySelector('.article .source-audio audio')?.currentTime>0.25,{},{timeout:10000});
   await localAudio.evaluate(a=>a.pause());
   console.log(name+' local original audio played: '+durationLocal);
   await page.route('**/media/Zaagfragment.ogg',route=>route.abort('failed'));
   await page.goto(base+'/p/singing-saw/');
   const failedAudio=page.locator('.article .source-audio audio').first();
   await failedAudio.evaluate(a=>a.play().catch(()=>{}));
   const fallback=page.locator('.article .audio-fallback');await fallback.waitFor({state:'visible'});
   assert.ok((await fallback.locator('a').getAttribute('href')).includes('commons.wikimedia.org/wiki/File:'));
   await page.unroute('**/media/Zaagfragment.ogg');
   // External playback is verified only for explicitly requested editorial audits.
   if(name==='desktop'&&process.env.CURIO_MEDIA_CHECK==='1'){
     const mediaFailures=[];
     page.on('response',r=>{if(r.request().resourceType()==='media')console.log('media HTTP '+r.status()+' '+r.url());});
     page.on('requestfailed',r=>{if(r.resourceType()==='media')console.log('media failure '+r.failure()?.errorText+' '+r.url());});
     for(const [id,duration] of [['singing-iceberg',281],['lyrebird-backyard',210],['singing-saw',14]]){try{
       await page.goto(base+'/p/'+id+'/');const audio=page.locator('.article .source-audio audio').first();assert.ok(await audio.count(),id+' audio missing');
       const rights=page.locator('.article .source-audio figcaption a[href^="https://creativecommons.org/"]').first();assert.ok(await rights.count(),id+' license link missing');
       const actual=await audio.evaluate(async a=>{a.muted=true;await Promise.race([a.play(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('media start timeout')),20000))]);return a.duration;});
       assert.ok(Math.abs(actual-duration)<3,id+' actual duration '+actual);
       await page.waitForFunction(()=>document.querySelector('.article .source-audio audio')?.currentTime>0.25,{},{timeout:20000});
       await audio.evaluate(a=>a.pause());console.log('external audio decoded and played: '+id+' ('+actual+'s)');
     }catch(e){mediaFailures.push(id+': '+e.message);console.log('external audio failed: '+id+' '+e.message);}}
     assert.deepEqual(mediaFailures,[],'external audio playback');
   }
   // A return visit prioritizes genuinely unexposed works, without deleting the archive.
   await page.goto(base+'/archive/');
   const allMagazine=await page.locator('#new .pick[data-pick]').evaluateAll(cards=>cards.map(c=>c.dataset.pick));
   const excluded=allMagazine[0],unexposed=allMagazine.slice(-4);
   await page.evaluate(({allMagazine,excluded,unexposed})=>{localStorage.setItem('curio.reader.v1',JSON.stringify({saved:[],feedback:{[excluded]:['known']},seen:{},shown:{},magazineShown:Object.fromEntries(allMagazine.filter(id=>!unexposed.includes(id)).map(id=>[id,'2020-01-01T00:00:00Z']))}));},{allMagazine,excluded,unexposed});
   await page.reload();
   const firstFour=await page.locator('.home-feed .pick').evaluateAll(cards=>cards.slice(0,4).map(c=>c.dataset.pick));
   assert.deepEqual([...firstFour].sort(),[...unexposed].sort());
   assert.equal(await page.locator('.home-feed [data-pick="'+excluded+'"]').count(),0);
   assert.equal(await page.locator('#new .pick[data-pick]').count(),allMagazine.length);
   await page.locator('.archive-feed > summary').click();assert.ok(await page.locator('.archive-feed [data-pick="'+excluded+'"]').isVisible());
   const firstHeading=page.locator('.home-feed .pick h3').first();await firstHeading.scrollIntoViewIfNeeded();
   await page.waitForFunction(id=>!!JSON.parse(localStorage.getItem('curio.reader.v1')).magazineShown[id],firstFour[0]);
   await page.goto(base+'/browse/');const browseGame=page.locator('.browse-item[data-id="pippin-office"] .pick-open');
   assert.equal(await browseGame.count(),1);assert.equal(await browseGame.getAttribute('href'),'https://pippinbarr.com/itisasifyouweredoingwork/');await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem('curio.reader.v1'));delete s.seen['pippin-office'];localStorage.setItem('curio.reader.v1',JSON.stringify(s));});await browseGame.evaluate(a=>{a.addEventListener('click',e=>e.preventDefault(),{once:true});a.click();});assert.ok(await page.evaluate(()=>JSON.parse(localStorage.getItem('curio.reader.v1')).seen['pippin-office']));
   assert.deepEqual(errors,[]);
   await context.close();
   console.log(name+' passed: images, navigation, viewport, articles, shelves, random');
 }


 // A clean browser must see published editorial content, without importing or storing a personal dataset.
 const tc=await browser.newContext({viewport:{width:390,height:844}});
 try{
  await tc.route('https://platform.twitter.com/embed/Tweet.html?*',route=>route.fulfill({contentType:'text/html',body:"<!doctype html><article data-testid='tweetText'>Post fixture</article><script>const origin=new URL(location.href).searchParams.get('origin');parent.postMessage({'twttr.embed':{method:'twttr.private.resize',params:[{height:160}]}},origin);parent.postMessage({'twttr.embed':{method:'twttr.private.rendered'}},origin);</script>"}));
  const p=await tc.newPage();await p.clock.install();await p.goto(base);const cards=p.locator('.trail-card');assert.ok(await cards.count()>=3);
  assert.equal(await p.locator('input[type=file]').count(),0);
  const first=cards.first();assert.equal(await first.getAttribute('data-trail-entry'),newest.id);assert.equal(await first.locator('.trail-branch').count(),newest.originPost.branches.length);const link=await first.locator('.trail-original').getAttribute('href');assert.match(link,/^https:\/\/x\.com\/[^/]+\/status\/\d+$/);
  const id=link.split('/').at(-1);await first.frameLocator('iframe[title="Xの元投稿"]').getByText('Post fixture',{exact:true}).waitFor();await p.waitForFunction(()=>document.querySelector('.trail-card [data-embed-url]')?.dataset.embedState==='rendered');assert.equal(new URL(await first.locator('iframe[title="Xの元投稿"]').getAttribute('src')).searchParams.get('id'),id);assert.equal(await first.locator('iframe[title="Xの元投稿"]').evaluate(e=>e.style.height),'160px');
  await p.locator('[data-trail-next]').click();assert.equal(await p.locator('.trail-card:visible').getAttribute('data-trail-entry'),trails[1].id);
  await p.locator('[data-trail-prev]').click();assert.equal(await p.locator('.trail-card:visible').getAttribute('data-trail-entry'),newest.id);
  // Merely leaving the pointer on a noninteractive card surface must not stop passive delivery.
  await p.locator('.trail-card:visible .trail-date').hover();await p.clock.runFor(60000);assert.notEqual(await p.locator('.trail-card:visible').getAttribute('data-trail-entry'),newest.id);
  await p.mouse.move(0,0);
  await p.locator('[data-trail-pause]').click();const pausedId=await p.locator('.trail-card:visible').getAttribute('data-trail-entry');await p.clock.runFor(95000);assert.equal(await p.locator('.trail-card:visible').getAttribute('data-trail-entry'),pausedId);
  await p.locator('[data-trail-mode]').click();assert.equal(await p.locator('.trail-card:visible').count(),trails.length);
  await p.goto(base+'/browse/');assert.equal(await p.locator('.browse-item').first().getAttribute('data-id'),newest.id);assert.equal(await p.locator('.browse-item').first().locator('[data-origin-post]').count(),1);assert.equal(await p.locator('[data-embed-url],iframe,.source-media').count(),0,'search results do not instantiate media');await p.goto(base);await first.locator('.trail-heading a').click();assert.equal(await p.locator('.article [data-origin-post]').count(),1);assert.equal(await p.locator('.article .trail-branch').count(),newest.originPost.branches.length);
  await p.goto(base+'/from-posts/');assert.ok(await p.locator('.trail-card').count()>=3);assert.equal(await p.locator('input[type=file]').count(),0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('curio.private.trails.v1')),null);
  await p.evaluate(id=>localStorage.setItem('curio.reader.v1',JSON.stringify({saved:[],seen:{[id]:'2026-11-30T07:00:00Z'},feedback:{[id]:['known']}})),newest.id);await p.reload();assert.ok(await p.locator('[data-trail-entry="'+newest.id+'"]').isHidden());await p.locator('[data-trail-include]').check();assert.equal(await p.locator('.trail-card:visible').first().getAttribute('data-trail-entry'),newest.id);
  // Exhausted explicit exclusions must stay empty, and a return visit starts at the newest publication even if seen.
  await p.evaluate(ids=>localStorage.setItem('curio.reader.v1',JSON.stringify({saved:[],seen:{},feedback:Object.fromEntries(ids.map(id=>[id,['known']]))})),trails.map(t=>t.id));await p.reload();assert.equal(await p.locator('.trail-card:visible').count(),0);assert.ok(await p.locator('[data-trail-empty]').isVisible());await p.locator('[data-trail-include]').check();assert.equal(await p.locator('.trail-card:visible').count(),trails.length);
  await p.evaluate(id=>{localStorage.setItem('curio.reader.v1',JSON.stringify({saved:[id],seen:{[id]:'2026-11-30T07:00:00Z'},feedback:{}}));localStorage.setItem('curio.trail.mode','stream');},newest.id);await p.goto(base);assert.equal(await p.locator('.trail-card:visible').getAttribute('data-trail-entry'),newest.id);
  // Network failure is distinct from a successful widget, and the retry must actually load a replacement.
  await tc.unroute('https://platform.twitter.com/embed/Tweet.html?*');await tc.route('https://platform.twitter.com/embed/Tweet.html?*',route=>route.abort('failed'));
  await p.goto(base+newest.path);const mount=p.locator('.article [data-embed-url]');await p.clock.runFor(16000);await p.waitForFunction(()=>document.querySelector('.article [data-embed-url]')?.dataset.embedState==='failed');assert.ok(await p.locator('.article .trail-original').isVisible());assert.ok(await p.locator('.article [data-embed-retry]').isVisible());
  await tc.unroute('https://platform.twitter.com/embed/Tweet.html?*');await tc.route('https://platform.twitter.com/embed/Tweet.html?*',route=>route.fulfill({contentType:'text/html',body:"<!doctype html><article data-testid='tweetText'>Post fixture</article><script>const origin=new URL(location.href).searchParams.get('origin');parent.postMessage({'twttr.embed':{method:'twttr.private.resize',params:[{height:160}]}},origin);parent.postMessage({'twttr.embed':{method:'twttr.private.rendered'}},origin);</script>"}));
  await p.locator('.article [data-embed-retry]').click();await p.waitForFunction(()=>document.querySelector('.article [data-embed-url]')?.dataset.embedState==='rendered');assert.ok(await p.locator('.article [data-embed-retry]').isHidden());
  await p.goto(base+'/p/kurutoga-inside/');const model=p.locator('.article [data-lead-model]');assert.equal(await model.getAttribute('data-phase'),'rest');const angle=await model.locator('[data-rotor]').getAttribute('transform');await model.locator('[data-lead-step]').click();assert.equal(await model.getAttribute('data-phase'),'press');assert.notEqual(await model.locator('[data-rotor]').getAttribute('transform'),angle);await model.locator('[data-lead-step]').click();assert.equal(await model.getAttribute('data-phase'),'rest');assert.equal(await model.locator('[data-lead-count]').innerText(),'1画');assert.notEqual(await model.locator('[data-rotor]').getAttribute('transform'),angle);await model.locator('[data-lead-reset]').click();assert.equal(await model.locator('[data-rotor]').getAttribute('transform'),angle);assert.equal(await model.locator('[data-lead-count]').innerText(),'0画');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  // Explicit no_results from X must fail promptly, keep the independent editorial summary and permit retry.
  await tc.unroute('https://platform.twitter.com/embed/Tweet.html?*');await tc.route('https://platform.twitter.com/embed/Tweet.html?*',r=>r.fulfill({contentType:'text/html',body:"<!doctype html><script>const origin=new URL(location.href).searchParams.get('origin');parent.postMessage({'twttr.embed':{method:'twttr.private.no_results'}},origin);</script>"}));await p.goto(base+newest.path);await p.waitForFunction(()=>document.querySelector('.article [data-embed-url]')?.dataset.embedState==='failed');assert.equal(await p.locator('.article [data-embed-url] iframe').count(),0);assert.ok(await p.locator('.article .trail-summary').isVisible());assert.ok(await p.locator('.article .trail-original').isVisible());assert.ok(await p.locator('.article [data-embed-retry]').isVisible());
  await p.goto(base+'/p/kurutoga-inside/');const related=p.locator('.article [data-related-id="scissors-two-inventions"]');assert.ok(await related.isVisible());await related.click();assert.equal(new URL(p.url()).pathname,'/p/scissors-two-inventions/');assert.equal(await p.locator('.article [data-origin-post]').count(),0);assert.equal(await p.locator('.article [data-related-id="kurutoga-inside"]').count(),1);
  await p.goto(base+'/p/humation-avatar/');const avatar=p.locator('.article [data-avatar-preview]');const avatarImage=avatar.locator('img');await avatarImage.evaluate(e=>e.decode());const initial=await avatarImage.getAttribute('src');await avatar.locator('[data-avatar-head]').click();await avatarImage.evaluate(e=>e.decode());assert.notEqual(await avatarImage.getAttribute('src'),initial);await avatar.locator('[data-avatar-body]').click();await avatarImage.evaluate(e=>e.decode());assert.equal(await avatar.locator('[data-avatar-state]').innerText(),'髪型2・服2');await avatar.locator('[data-avatar-reset]').click();assert.equal(await avatarImage.getAttribute('src'),initial);
  await p.goto(base+'/p/strudel-live-code/');const rhythm=p.locator('.article [data-rhythm-preview]');await rhythm.locator('[data-pattern="4"]').click();assert.equal(await rhythm.locator('[data-beat]:visible').count(),4);await rhythm.locator('[data-rhythm-play]').click();await p.waitForFunction(()=>document.querySelector('.article [data-rhythm-preview]')?.dataset.playing==='true');await rhythm.locator('[data-rhythm-stop]').click();assert.equal(await rhythm.getAttribute('data-playing'),'false');await rhythm.locator('[data-pattern="2"]').click();assert.equal(await rhythm.locator('[data-beat]:visible').count(),2);
  await p.goto(base+'/p/monkey-typewriter/');const monkey=p.locator('.article [data-monkey-preview]');await monkey.locator('[data-monkey-run]').click();assert.match(await monkey.locator('[data-monkey-result]').innerText(),/^500回・一致[0-9]+回$/);assert.match(await monkey.locator('[data-monkey-sample]').innerText(),/^[A-Z]{2}$/);await monkey.locator('[data-monkey-target]').selectOption('HAMLET');assert.equal(await monkey.locator('[data-monkey-result]').innerText(),'0回・一致0回');assert.match(await monkey.locator('[data-monkey-odds]').innerText(),/308,915,776/);await monkey.locator('[data-monkey-run]').click();assert.match(await monkey.locator('[data-monkey-sample]').innerText(),/^[A-Z]{6}$/);
  await tc.route('https://www.redblobgames.com/maps/mapgen4/embed.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><p>Mapgen transport fixture</p>'}));
  await p.goto(base+'/p/paint-a-watershed/');const mapgen=p.locator('.article [data-mapgen-preview]');assert.equal(await mapgen.locator('iframe').count(),0);await mapgen.locator('[data-mapgen-open]').click();await mapgen.frameLocator('iframe').getByText('Mapgen transport fixture').waitFor();assert.equal(await mapgen.locator('iframe').getAttribute('sandbox'),'allow-scripts allow-same-origin');await mapgen.locator('[data-mapgen-close]').click();assert.equal(await mapgen.locator('iframe').count(),0);
  await p.goto(base);await p.evaluate(ids=>{localStorage.setItem('curio.reader.v1',JSON.stringify({feedback:Object.fromEntries(ids.filter(x=>x!=='paint-a-watershed'&&x!=='checker-shadow-illusion').map(x=>[x,['known']]))}));localStorage.setItem('curio.trail.mode','stream');},trails.map(t=>t.id));await p.reload();const activeMap=p.locator('.trail-card:visible [data-mapgen-preview]');await activeMap.locator('[data-mapgen-open]').click();assert.equal(await p.locator('[data-trail-pause]').getAttribute('aria-pressed'),'true');await p.locator('[data-trail-next]').click();assert.equal(await p.locator('[data-mapgen-preview] iframe').count(),0);
  await p.goto(base+'/p/search-berrypicking/');assert.match(await p.locator('.article .source-quote blockquote').innerText(),/query itself/);
  console.log('published post-led articles, original embed integration, editorial branches, fresh browser passed');
 }finally{await tc.close();}

 // Real queue behavior with deterministic transport fixtures (not evidence of live X availability).
 for(const [name,width,height] of [['desktop',1440,1056],['mobile',390,844]]){
  const rc=await browser.newContext({viewport:{width,height},reducedMotion:'no-preference'});
  try{
   const p=await rc.newPage();await p.clock.install();
   const fixture=(delay=0,h=160)=>"<!doctype html><article data-testid='tweetText'>Post fixture</article><script>setTimeout(()=>{const origin=new URL(location.href).searchParams.get('origin');parent.postMessage({'twttr.embed':{method:'twttr.private.resize',params:[{height:"+h+"}]}},origin);parent.postMessage({'twttr.embed':{method:'twttr.private.rendered'}},origin);},"+delay+");</script>";
   const route='https://platform.twitter.com/embed/Tweet.html?*';
   const active=()=>p.locator('.trail-card:visible');
   const current=()=>active().getAttribute('data-trail-entry');
   const status=()=>p.locator('[data-trail-status]').innerText();
   const firstId=newest.originPost.url.split('/').at(-1);
   await rc.route(route,r=>r.fulfill({contentType:'text/html',body:new URL(r.request().url()).searchParams.get('id')===firstId?"<!doctype html><article data-testid='tweetText'>Post fixture</article><script>window.finishFixture=()=>{const origin=new URL(location.href).searchParams.get('origin');parent.postMessage({'twttr.embed':{method:'twttr.private.resize',params:[{height:160}]}},origin);parent.postMessage({'twttr.embed':{method:'twttr.private.rendered'}},origin);};</script>":fixture()}));
   await p.goto(base);await p.locator('[data-trail-controls][data-trail-ready=yes]').waitFor();await p.waitForFunction(()=>document.querySelector('.trail-card:not([hidden]) [data-embed-url]')?.dataset.embedState==='loading');
   await p.clock.runFor(4000);assert.equal(await current(),newest.id);assert.equal(await status(),'元投稿を読み込み中');
   await p.clock.runFor(8000);assert.equal(await status(),'元投稿を読み込み中');const sourceFrame=p.frames().find(f=>f.url().includes('platform.twitter.com/embed/Tweet.html'));assert.ok(sourceFrame);await sourceFrame.evaluate(()=>window.finishFixture());await p.waitForFunction(()=>document.querySelector('.trail-card:not([hidden]) [data-embed-url]')?.dataset.embedState==='rendered');
   await p.clock.runFor(500);assert.equal(await current(),newest.id,'slow load must not consume the viewing interval');
   const countdown=await status();assert.match(countdown,/^約[0-9]+秒で次へ$/);assert.ok(Number(countdown.match(/[0-9]+/)[0])>=13,'reader retains time after loading: '+countdown);
   // Focused links and scroll-away reading prevent automatic replacement.
   await active().locator('.trail-original').focus();await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.clock.runFor(60000);assert.equal(await current(),newest.id,'focused link stays in place');
   await p.evaluate(()=>{document.activeElement.blur();const h=document.querySelector('.trail-card:not([hidden]) .trail-post').getBoundingClientRect();scrollBy({top:h.bottom+30,behavior:'instant'});});
   assert.ok(await p.evaluate(()=>document.querySelector('.trail-card:not([hidden]) .trail-post').getBoundingClientRect().top<-32),'scroll position reached');
   await p.clock.runFor(60000);assert.equal(await current(),newest.id,'scroll-away reading stays in place');
   await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await p.clock.runFor(60000);assert.notEqual(await current(),newest.id,'automatic advance resumes at the reading start');
   // All published origins remain reachable in publication order; hidden embeds are removed.
   await p.evaluate(()=>{localStorage.removeItem('curio.reader.v1');localStorage.setItem('curio.trail.paused','1');});
   await rc.unroute(route);await rc.route(route,r=>r.fulfill({contentType:'text/html',body:fixture(0,Number(new URL(r.request().url()).searchParams.get('id').slice(-1))%2?1100:160)}));
   await p.reload();await p.locator('[data-trail-controls][data-trail-ready=yes]').waitFor();
   for(const [i,item] of trails.entries()){
    assert.equal(await current(),item.id,name+' queue index '+i);
    assert.equal(await p.locator('.trail-card:visible').count(),1);
    assert.equal(await p.locator('.trail-card iframe[title="Xの元投稿"]').count(),1,'only the active original is mounted');
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' queue overflow '+item.id);
    if(i+1<trails.length)await p.locator('[data-trail-next]').click();
   }
   assert.ok(await p.locator('[data-trail-next]').isDisabled());assert.equal(await status(),'最後の投稿');
   await p.locator('[data-trail-prev]').click();assert.equal(await current(),trails.at(-2).id);
   // Media-specific timing and explicit playback pause with actual gallery and local interactive cards.
   const selected=['cloud-pass-ride','checker-shadow-illusion','monkey-typewriter'].filter(id=>trails.some(t=>t.id===id));
   assert.equal(selected.length,3);
   const galleryId='checker-shadow-illusion',monkeyId='monkey-typewriter';
   const older=trails.find(t=>!selected.includes(t.id)&&trails.indexOf(t)>trails.findIndex(x=>x.id===galleryId));
   assert.ok(older);selected.push(older.id);
   await p.evaluate(({selected,ids})=>{localStorage.setItem('curio.reader.v1',JSON.stringify({saved:[],seen:{},shown:{},magazineShown:{},feedbackAt:{},feedback:Object.fromEntries(ids.filter(id=>!selected.includes(id)).map(id=>[id,['known']]))}));localStorage.removeItem('curio.trail.paused');},{selected,ids:trails.map(t=>t.id)});
   await rc.unroute(route);await rc.route(route,r=>r.fulfill({contentType:'text/html',body:fixture()}));await p.reload();await p.locator('[data-trail-controls][data-trail-ready=yes]').waitFor();
   const readSeconds=async()=>{await p.waitForFunction(()=>document.querySelector('.trail-card:not([hidden]) [data-embed-url]')?.dataset.embedState==='rendered');await p.clock.runFor(500);const s=await status();assert.match(s,/^約[0-9]+秒で次へ$/);return Number(s.match(/[0-9]+/)[0]);};
   assert.equal(await current(),'cloud-pass-ride');const textSeconds=await readSeconds();
   await p.locator('[data-trail-next]').click();
   // Monkey is newer than checker; select whichever follows publication order.
   while(await current()!==galleryId){assert.ok(!(await p.locator('[data-trail-next]').isDisabled()));await p.locator('[data-trail-next]').click();}
   const gallerySeconds=await readSeconds();assert.ok(gallerySeconds>textSeconds,'image gallery gets more time than this short text article');
   while(await current()!==monkeyId){assert.ok(!(await p.locator('[data-trail-prev]').isDisabled()));await p.locator('[data-trail-prev]').click();}
   await active().locator('[data-monkey-run]').click();assert.equal(await p.locator('[data-trail-pause]').getAttribute('aria-pressed'),'true');await p.evaluate(()=>{document.activeElement.blur();scrollTo({top:0,behavior:'instant'});});await p.clock.runFor(60000);assert.equal(await current(),monkeyId,'playing a local work explicitly pauses delivery');
   // Optional mood changes the eligible set, never the published order; exclusions still apply.
   await p.evaluate(()=>{localStorage.removeItem('curio.reader.v1');localStorage.setItem('curio.trail.paused','1');});await p.reload();await p.locator('[data-trail-controls][data-trail-ready=yes]').waitFor();
   const mood=p.locator('[data-trail-mood]'),toggle=p.locator('[data-trail-mood-toggle]');
   await toggle.click();await mood.selectOption('watch');const watch=trails.filter(t=>['gallery','youtube','film','audio'].includes(t.media?.type));assert.ok(watch.length>1);
   for(let i=0;i<watch.length;i++){assert.equal(await current(),watch[i].id);if(i<watch.length-1)await p.locator('[data-trail-next]').click();}
   await mood.selectOption('fun');const fun=await p.locator('[data-trail-entry][data-trail-fun=yes]').evaluateAll(cards=>cards.map(c=>c.getAttribute('data-trail-entry')));assert.ok(fun.length>0);assert.equal(await current(),fun[0]);
   await p.evaluate(ids=>{const next=JSON.stringify({saved:[],seen:{},shown:{},magazineShown:{},feedbackAt:{},...JSON.parse(localStorage.getItem('curio.reader.v1')||'{}'),feedback:Object.fromEntries(ids.map(id=>[id,['known']]))});localStorage.setItem('curio.reader.v1',next);window.dispatchEvent(new StorageEvent('storage',{key:'curio.reader.v1',newValue:next}));},fun);await mood.selectOption('all');await mood.selectOption('fun');assert.ok(await p.locator('[data-trail-empty]').isVisible());await p.locator('[data-trail-clear-mood]').click();assert.equal(await mood.inputValue(),'all');assert.equal(await current(),trails.find(t=>!fun.includes(t.id)).id);
   await p.evaluate(()=>localStorage.removeItem('curio.reader.v1'));await p.reload();assert.equal(await mood.inputValue(),'all');assert.equal(await current(),newest.id);
   console.log('reading queue acceptance '+JSON.stringify({viewport:name,origins:trails.length,textSeconds,gallerySeconds,slowLoad:true,focus:true,scroll:true,playbackPause:true,oneMountedOriginal:true,end:true,moodFilter:true}));
  }finally{await rc.close();}
 }
 // Dedicated route/keyboard/viewport acceptance; do not use screenshots as a substitute for assertions.
 for(const width of [320,390,768,1440]){
  const ctx=await browser.newContext({viewport:{width,height:844},reducedMotion:'reduce'});
  try{await ctx.route('https://platform.twitter.com/embed/Tweet.html?*',r=>r.abort());const p=await ctx.newPage();
   for(const path of ['/','/archive/','/browse/','/saved/','/history/',newest.path]){
    await p.goto(base+path);assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'route overflow '+width+' '+path);
    if(['/browse/','/saved/','/history/'].includes(path))assert.equal(await p.locator('[data-embed-url],iframe,.source-media').count(),0);
   }
   await p.goto(base);await p.locator('[data-trail-controls][data-trail-ready=yes]').waitFor();assert.equal(await p.locator('[data-trail-pause]').getAttribute('aria-pressed'),'true');await p.keyboard.press('Tab');assert.ok(await p.locator('.skip').evaluate(e=>document.activeElement===e));
   assert.ok(await p.locator('.mast nav a').evaluateAll(links=>links.every(a=>a.getBoundingClientRect().height>=44)));
   await p.locator('.mast .nav-search').click();
   await p.locator('#query').fill('押見修造');
   await p.locator('#extra-results a[href="/culture/#cur-01"]').click();
   await p.waitForURL('**/culture/#cur-01');
   await p.locator('#cur-01:target').waitFor({state:'visible'});
   await p.locator('#culture-results').getByText(/件表示中/).waitFor();
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'culture overflow '+width);
   await p.locator('#cur-01 [data-culture-save]').click();
   await p.locator('.mast a[href="/saved/"]').click();
   await p.locator('[data-stock-id="cur-01"]').click();
   await p.waitForURL('**/culture/#cur-01');
   await p.locator('#cur-01:target [data-culture-save][aria-pressed=true]').waitFor({state:'visible'});
   await p.locator('#culture-query').fill('押見修造');
   assert.equal(await p.locator('[data-culture-card]:visible').count(),1);
  }finally{await ctx.close();}
 }
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});try{const p=await nojs.newPage();await p.goto(base+'/browse/');assert.equal(await p.locator('.browse-item:visible').count(),catalog.length,'no JS retains all articles');await p.locator('.browse-item .pick-detail').first().click();assert.ok(await p.locator('.article h1').isVisible());}finally{await nojs.close();}
}finally{await browser?.close();server.kill();}

// Verify the independent world feature via the same build's public entry point.
await import('./world-browser-smoke.mjs');
