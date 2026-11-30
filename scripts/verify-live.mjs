import {readFile} from 'node:fs/promises';
const expected=JSON.parse(await readFile('dist/catalog.json','utf8')).items;
const url='https://curio-elq.pages.dev/catalog.json';
try{
 const r=await fetch(url,{signal:AbortSignal.timeout(15000),headers:{'cache-control':'no-cache'}});
 if(!r.ok)throw Error('HTTP '+r.status);
 const live=await r.json();if(!Array.isArray(live.items))throw Error('catalog schema not recognized');
 const byId=new Map(live.items.map(x=>[x.id,x]));
 const missing=expected.filter(x=>!byId.has(x.id)).map(x=>x.id);
 const changed=expected.filter(x=>byId.has(x.id)&&JSON.stringify(byId.get(x.id))!==JSON.stringify(x)).map(x=>x.id);
 const extra=live.items.filter(x=>!expected.some(e=>e.id===x.id)).map(x=>x.id);
 console.log(JSON.stringify({url,built:expected.length,live:live.items.length,missing,changed,extra,match:!missing.length&&!changed.length&&!extra.length}));
 if(missing.length||changed.length||extra.length)process.exitCode=1;
}catch(e){console.log(JSON.stringify({url,error:e.message,match:false}));process.exitCode=1;}
