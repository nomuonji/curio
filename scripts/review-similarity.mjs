import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {items}=JSON.parse(await readFile(process.argv[2]||'dist/catalog.json','utf8'));
const normalize=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s]/gu,'');
const urlKey=raw=>{const u=new URL(raw);u.hash='';for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_')||['fbclid','gclid'].includes(k))u.searchParams.delete(k);u.searchParams.sort();return u.href.replace(/\/$/,'')};
const grams=s=>{const a=[...normalize(s)],out=new Set();for(let i=0;i+2<a.length;i++)out.add(a.slice(i,i+3).join(''));return out};
const compare=(a,b)=>{let overlap=0;for(const x of a)if(b.has(x))overlap++;return a.size&&b.size?overlap/(a.size+b.size-overlap):0};
const rows=items.map(e=>({id:e.id,title:normalize(e.title),creator:normalize(e.creator),name:normalize(e.sources[0].title),urls:new Set(e.sources.map(s=>urlKey(s.url))),description:normalize(e.teaser),text:grams([e.title,e.description,e.teaser].join(' '))}));
const pairs=[],exact=[];
for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
 const a=rows[i],b=rows[j],signals=[];
 if(a.title===b.title)signals.push('same-title');
 if(a.description.length>=20&&a.description===b.description)signals.push('same-teaser');
 if(a.name.length>=8&&a.name===b.name)signals.push('same-primary-work-name');
 const shared=[...a.urls].filter(u=>b.urls.has(u));if(shared.length)signals.push('shared-source');
 const similarity=compare(a.text,b.text);if(similarity>=0.35)signals.push('similar-text');
 if(signals.length){const row={a:a.id,b:b.id,signals,similarity:Number(similarity.toFixed(3)),shared};pairs.push(row);if(signals.includes('same-title')||signals.includes('same-teaser'))exact.push(row);}
}
console.log(JSON.stringify({items:rows.length,compared:rows.length*(rows.length-1)/2,threshold:0.35,reviewPairs:pairs,exactDuplicates:exact.length,limit:'Lexical candidates, not semantic duplicate or reader-quality proof. Shared archival sources can be intentional.'},null,2));
assert.equal(exact.length,0,'Exact repeated title or substantial teaser; editorial review needed.');
