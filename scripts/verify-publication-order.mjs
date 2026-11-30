import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const path='docs/editorial/publication-order.json';
export function verifyPublication(items, ledger, prior){
 assert.equal(ledger.version,1);
 const rows=Object.entries(ledger.entries), editions=new Set();
 for(const [id,row] of rows){
  assert.match(id,/^[a-z0-9-]+$/);
  assert.match(row.date,/^\d{4}-\d{2}-\d{2}$/);
  assert.equal(new Date(row.date).toISOString().slice(0,10),row.date);
  assert.ok(Number.isInteger(row.edition)&&row.edition>=41,'invalid edition '+id);
  if(row.edition>=43){assert.ok(!editions.has(row.edition),'duplicate edition '+id);editions.add(row.edition);}
 }
 if(prior){
  assert.equal(prior.version,1);
  const old=Object.values(prior.entries), maxEdition=Math.max(0,...old.map(r=>r.edition)), maxDate=old.map(r=>r.date).sort().at(-1)||'';
  for(const [id,row] of Object.entries(prior.entries))assert.deepEqual(ledger.entries[id],row,'published metadata changed or removed: '+id);
  for(const [id,row] of rows)if(!Object.hasOwn(prior.entries,id)){
   assert.ok(row.edition>maxEdition&&row.date>=maxDate,'new publication must append: '+id);
  }
 }
 for(const item of items.filter(e=>e.originPost)){
  const row=ledger.entries[item.id];assert.ok(row,'publication missing from ledger '+item.id);
  assert.equal(item.date.slice(0,10),row.date,'initial date changed '+item.id);
  assert.equal(item.edition,row.edition,'edition changed '+item.id);
 }
}
const ledger=JSON.parse(readFileSync(path,'utf8'));
const items=JSON.parse(readFileSync('dist/catalog.json','utf8')).items;
const base=process.env.CURIO_BASE_SHA;
let prior;
if(base&&!/^0+$/.test(base)){
 assert.match(base,/^[a-f0-9]{40}$/);
 execFileSync('git',['cat-file','-e',base+'^{commit}']);
 const exists=execFileSync('git',['ls-tree',base,'--',path],{encoding:'utf8'}).trim();
 if(exists)prior=JSON.parse(execFileSync('git',['show',base+':'+path],{encoding:'utf8'}));
}
verifyPublication(items,ledger,prior);
const published=items.find(e=>e.originPost);
const altered=structuredClone(items);altered.find(e=>e.id===published.id).date='2099-01-01';
assert.throws(()=>verifyPublication(altered,ledger,ledger),/initial date changed/);
const rewrite=structuredClone(ledger);rewrite.entries[published.id].date='2099-01-01';
assert.throws(()=>verifyPublication(items,rewrite,ledger),/published metadata changed/);
const appended=structuredClone(ledger);appended.entries['test-old-edition']={date:'2020-01-01',edition:Math.max(...Object.values(ledger.entries).map(r=>r.edition))+1};
assert.throws(()=>verifyPublication(items,appended,ledger),/must append/);
console.log('Immutable publication ledger verified; mutation and backdating rejected; '+Object.keys(ledger.entries).length+' registered');
