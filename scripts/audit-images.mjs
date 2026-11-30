import {chromium,request} from 'playwright';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
// Explicit editorial audit; no private data, no retry storm, no media downloaded into Git.
const catalog=JSON.parse(await readFile('dist/catalog.json','utf8'));
const assets=new Map();
for(const e of catalog.items){
 const urls=e.media?.type==='gallery'?e.media.images.flatMap(x=>[x.url,...(x.previewUrl?[x.previewUrl]:[])]):e.media?.type==='film'?[e.media.poster]:[];
 for(const url of urls){const works=assets.get(url)||[];works.push(e.id);assets.set(url,works);}
}
const entries=[...assets];const results=[];let next=0;
const browser=await chromium.launch({headless:true});
const api=await request.newContext({timeout:15000,extraHTTPHeaders:{'User-Agent':'Mozilla/5.0 Curio source-image audit (manual editorial check)'}});
try{
 await Promise.all(Array.from({length:3},async()=>{
  const page=await browser.newPage();
  try{for(;;){
   const i=next++;if(i>=entries.length)return;
   const [url,works]=entries[i];let record={url,works,status:null,bytes:null,width:null,height:null,error:null};
   try{
    const u=new URL(url);assert.equal(u.protocol,'https:');assert.ok(!u.username&&!u.password);
    const response=await api.get(url,{timeout:15000,maxRedirects:5,failOnStatusCode:false});
    record.status=response.status();
    record.finalUrl=response.url();
    const mime=response.headers()['content-type']?.split(';')[0]||'';
    record.contentType=mime;
    if(!response.ok()){record.error='HTTP '+record.status;await response.dispose();results[i]=record;console.log(JSON.stringify(record));continue;}
    const bytes=await response.body();record.bytes=bytes.length;await response.dispose();
    if(!mime.startsWith('image/'))throw Error('Non-image response');
    const decoded=await page.evaluate(async ({mime,b64})=>{
     const img=new Image();img.src='data:'+mime+';base64,'+b64;
     await img.decode();return {width:img.naturalWidth,height:img.naturalHeight};
    },{mime,b64:bytes.toString('base64')});
    Object.assign(record,decoded);
    if(!(record.width>0&&record.height>0))throw Error('Invalid dimensions');
   }catch(e){record.error=String(e.message);}
   results[i]=record;console.log(JSON.stringify(record));
  }}finally{await page.close();}
 }));
}finally{await api.dispose();await browser.close();}
const ok=results.filter(x=>!x.error);
const report={checked:entries.length,decoded:ok.length,review:results.length-ok.length,payloadBytes:ok.reduce((a,x)=>a+x.bytes,0),largestPayloads:[...ok].sort((a,b)=>b.bytes-a.bytes).slice(0,5),results};
await mkdir('screenshots',{recursive:true});await writeFile('screenshots/source-image-audit.json',JSON.stringify(report,null,2)+'\n');
console.log('SOURCE_IMAGE_AUDIT '+JSON.stringify({...report,results:undefined}));
assert.equal(results.length,entries.length);
const byUrl=new Map(results.map(x=>[x.url,x]));for(const e of catalog.items)if(e.media?.type==='gallery')for(const x of e.media.images)if(x.previewUrl){const a=byUrl.get(x.url),b=byUrl.get(x.previewUrl);assert.ok(a&&!a.error&&b&&!b.error,'both source and preview must decode');assert.ok(b.bytes<a.bytes,'preview must reduce payload');assert.ok(Math.abs(a.width/a.height-b.width/b.height)<.025,'preview must preserve composition');console.log('PREVIEW_SAVINGS '+JSON.stringify({id:e.id,original:a.bytes,preview:b.bytes,saved:a.bytes-b.bytes,dimensions:[b.width,b.height]}));}
if(ok.length!==entries.length)process.exitCode=1;
