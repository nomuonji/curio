import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
await mkdir('screenshots',{recursive:true});
const catalog=JSON.parse(await (await import('node:fs/promises')).readFile('dist/catalog.json','utf8'));
const film=catalog.items.find(x=>x.id==='fantasmagorie-cohl').media;
const response=await fetch(film.url,{signal:AbortSignal.timeout(45000)});assert.ok(response.ok,'Film download status '+response.status);
const bytes=Buffer.from(await response.arrayBuffer());assert.ok(bytes.length>10000);
await writeFile('/tmp/curio-film.webm',bytes);
// Sample every half second over the complete duration, not just the opening frame.
execFileSync('ffmpeg',['-v','error','-y','-i','/tmp/curio-film.webm','-vf','fps=2,scale=160:-2,tile=8x6','-q:v','3','screenshots/film-review-%02d.jpg'],{timeout:60000});
console.log(JSON.stringify({film:'fantasmagorie-cohl',bytes:bytes.length,duration:film.duration,sampling:'2 frames/s across full duration; no audio judgement'}));
const browser=await chromium.launch({headless:true});
try {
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
