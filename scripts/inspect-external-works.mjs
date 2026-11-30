import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('screenshots',{recursive:true});
const catalog=JSON.parse(await (await import('node:fs/promises')).readFile('dist/catalog.json','utf8'));
const film=catalog.items.find(x=>x.id==='fantasmagorie-cohl').media;
const response=await fetch(film.url,{signal:AbortSignal.timeout(45000)});assert.ok(response.ok,'Film download status '+response.status);
const bytes=Buffer.from(await response.arrayBuffer());assert.ok(bytes.length>10000);
const browser=await chromium.launch({headless:true});
try {
 const visual=await browser.newPage();
 await visual.route('https://curio-review.invalid/**',r=>r.request().url().endsWith('/film.webm')?r.fulfill({status:200,contentType:'video/webm',body:bytes}):r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><video preload="auto" muted src="/film.webm"></video>'}));
 await visual.goto('https://curio-review.invalid/',{waitUntil:'domcontentloaded'});
 await visual.waitForFunction(()=>document.querySelector('video').readyState>=2,{},{timeout:20000});
 const duration=await visual.locator('video').evaluate(v=>v.duration);assert.ok(Math.abs(duration-film.duration)<1);
 for(let offset=0;offset<duration;offset+=24){
   const result=await visual.evaluate(async({offset,duration})=>{
     const v=document.querySelector('video');const c=document.createElement('canvas');c.width=1280;c.height=768;const ctx=c.getContext('2d');ctx.fillStyle='#222';ctx.fillRect(0,0,c.width,c.height);let count=0;
     for(let i=0;i<48;i++){const t=offset+i/2+0.25;if(t>=duration)break;
       await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('seek timeout '+t)),5000);v.addEventListener('seeked',()=>{clearTimeout(timer);resolve()},{once:true});v.currentTime=t;});
       const x=i%8*160,y=Math.floor(i/8)*128;ctx.drawImage(v,x,y,160,120);ctx.fillStyle='white';ctx.font='10px sans-serif';ctx.fillText(t.toFixed(2)+'s',x+4,y+127);count++;
     }
     return {image:c.toDataURL('image/jpeg',0.85).split(',')[1],count};
   },{offset,duration});
   await writeFile('screenshots/film-review-'+String(offset).padStart(3,'0')+'.jpg',Buffer.from(result.image,'base64'));console.log(JSON.stringify({film:'fantasmagorie-cohl',offset,frames:result.count}));
 }
 await visual.close();
 console.log(JSON.stringify({film:'fantasmagorie-cohl',bytes:bytes.length,duration,sampling:'2 frames/s across full duration; no audio judgement'}));
 const page=await browser.newPage({viewport:{width:1280,height:900}});
 // No owner data, real account, or credentials. This is a fictional login defined entirely in the creator's client code.
 await page.route('**/*',r=>/googletagmanager\.com|google-analytics\.com/.test(r.request().url())?r.abort():r.continue());
 const demo=catalog.items.find(x=>x.id==='pippin-office').demo.url;
 await page.goto(demo,{waitUntil:'domcontentloaded',timeout:25000});
 await page.locator('#usernameInput').fill('CurioTest',{timeout:20000});
 await page.locator('#passwordInput').fill('fictional',{timeout:5000});
 await page.getByRole('button',{name:'Login',exact:true}).click();
 await page.getByRole('button',{name:"Let's go!",exact:true}).click({timeout:15000});
 await page.locator('.document-dialog:visible,.email-dialog:visible').first().waitFor({timeout:12000});
 const title=await page.locator('#menubar-job-title-text').innerText();
 const remaining=await page.locator('#menubar-units-text').innerText();
 assert.equal(title,'Intern');assert.ok(Number(remaining)>0);
 console.log(JSON.stringify({demo:'pippin-office',fictionalLogin:true,workDialogVisible:true,jobTitle:title,remainingUnits:remaining,limit:'Start of simulated work only; no real account or user information, no full playthrough.'}));
}finally{await browser.close();}
