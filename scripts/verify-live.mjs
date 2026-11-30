import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const expected=JSON.parse(await readFile('dist/catalog.json','utf8')).items;
const url='https://curio-elq.pages.dev/catalog.json';
const hash=b=>createHash('sha256').update(b).digest('hex');
const localAssets=[...new Set(expected.map(x=>x.media?.localUrl).filter(Boolean))];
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
  ok=true;break;
 }catch(e){console.log(JSON.stringify({attempt,url,error:e.message,match:false}));if(attempt<3)await new Promise(r=>setTimeout(r,15000));}
}
if(!ok)process.exitCode=1;
