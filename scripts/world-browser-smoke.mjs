import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const dir = 'src/data/world-elsewhere';
const names = new Set(['seed.json','art.json','thought.json','living.json','hack.json','culture.json']);
const files = (await readdir(dir)).filter(name => names.has(name));
const cards = (await Promise.all(files.map(async file => JSON.parse(await readFile(dir+'/'+file,'utf8'))))).flat();
const labels = {paid:'報酬あり',funded:'助成・制作支援あり',sales:'販売・委託の窓口あり',offset:'食住などの費用を補える','out-of-pocket':'参加者負担',unconfirmed:'未確認'};
assert.ok(cards.length > 0, 'seed present');
const port = Number(process.env.CURIO_WORLD_TEST_PORT || 4177);
const base = 'http://127.0.0.1:'+port;
const server = spawn('node',['node_modules/astro/astro.js','preview','--host','127.0.0.1','--port',String(port)],{stdio:'inherit'});
let browser;
try {
  for (let retry = 0; retry < 60; retry++) {
    if (server.exitCode !== null) throw new Error('preview exited: '+server.exitCode);
    if (await fetch(base+'/world/').then(r=>r.ok).catch(()=>false)) break;
    if (retry === 59) throw new Error('preview failed');
    await new Promise(resolve => setTimeout(resolve,500));
  }
  browser = await chromium.launch({headless:true,...(process.env.CURIO_CHROMIUM_EXECUTABLE ? {executablePath:process.env.CURIO_CHROMIUM_EXECUTABLE} : {})});
  for (const width of [320,390,1440]) {
    // The public feature should work without client code or external media.
    const context = await browser.newContext({viewport:{width,height:844},javaScriptEnabled:false});
    await context.route('**/*', route=>new URL(route.request().url()).origin === base ? route.continue() : route.abort());
    const page = await context.newPage();
    await page.goto(base+'/');
    await page.getByRole('link',{name:/世界の入り口/}).first().click();
    assert.equal(new URL(page.url()).pathname, '/world/');
    assert.equal(await page.getByRole('heading',{name:'世界の入り口。'}).count(),1);
    assert.equal(await page.locator('.world-card').count(),cards.length,'all batches present');
    const featurePairIds = ['melbourne-esperanto','sticky-institute'];
    if(featurePairIds.every(id=>cards.some(card=>card.id===id))) {
      for(const id of featurePairIds) {
        const link = page.locator('.city-pair a[href="#'+id+'"]');
        await link.click();
        assert.equal(new URL(page.url()).hash,'#'+id);
        assert.equal(await page.locator('article#'+id).count(),1);
      }
    } else {
      assert.equal(await page.locator('.city-pair').count(),0,'no incomplete city pair');
    }
    const categoryLinks = page.getByRole('navigation',{name:'活動テーマ'}).getByRole('link');
    assert.equal(await categoryLinks.count(),new Set(cards.map(card=>card.category)).size);
    for(const link of await categoryLinks.all()) {
      const target = await link.getAttribute('href');
      assert.equal(await page.locator('section'+target).count(),1,'theme anchor resolves');
    }
    await categoryLinks.first().click();
    assert.equal(new URL(page.url()).hash,await categoryLinks.first().getAttribute('href'));
    for(const card of cards) {
      const shown = page.locator('article#'+card.id);
      assert.equal(await shown.count(),1,'one card for '+card.id);
      assert.equal(await shown.locator('.idea-label').innerText(),'編集部の提案');
      assert.equal(await shown.locator('.economy strong').textContent(),labels[card.economy?.kind ?? 'unconfirmed']);
      assert.equal(await shown.locator('.sources a').count(),card.sources.length);
      for(let index=0;index<card.sources.length;index++) {
        assert.equal(await shown.locator('.sources a').nth(index).getAttribute('href'),card.sources[index].url);
      }
    }
    const samples = new Map(cards.map(card=>[card.economy?.kind ?? 'unconfirmed',card]));
    for(const card of samples.values()) {
      const detail = page.locator('article#'+card.id+' details');
      assert.equal(await detail.getAttribute('open'),null);
      await detail.locator('summary').click();
      assert.notEqual(await detail.getAttribute('open'),null);
      assert.ok(await detail.locator('.economy').isVisible());
      assert.match(await detail.locator('.checked').innerText(),/空席・参加可否の保証なし/);
      await detail.locator('summary').click();
      assert.equal(await detail.getAttribute('open'),null);
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no horizontal overflow at '+width);
    await context.close();
    console.log('World feature: '+cards.length+' cards at '+width+'px');
  }
} finally {
  if (browser) await browser.close();
  server.kill();
}
