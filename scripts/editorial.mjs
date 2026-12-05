import {readFile,writeFile,mkdir,rename,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {makeDiscoveryQueue} from './lib/editorial-queue.mjs';
import {learningActions,evaluateFollowup,buildReviewPacket,validateReviewReceipt} from './lib/evidence-loop.mjs';
const dir=resolve('.private/curio');
const key=(raw)=>{const u=new URL(raw);assert.equal(u.protocol,'https:','HTTPS required');assert.ok(!u.username&&!u.password,'Credentials forbidden');u.hash='';for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_')||['fbclid','gclid'].includes(k))u.searchParams.delete(k);u.searchParams.sort();return u.href.replace(/\/$/,'');};
const write=async(name,value)=>{await mkdir(dir,{recursive:true,mode:0o700});const target=resolve(dir,name),tmp=target+'.'+process.pid+'.tmp';try{await writeFile(tmp,JSON.stringify(value,null,2)+'\n',{mode:0o600,flag:'wx'});await rename(tmp,target);}finally{await unlink(tmp).catch(()=>{});}};
const read=async(path)=>JSON.parse(await readFile(path,'utf8'));
const loadPrivate=async(name,fallback)=>{try{return await read(resolve(dir,name))}catch(e){if(e.code==='ENOENT')return fallback;throw e}};
const [cmd,...args]=process.argv.slice(2);
if(cmd==='inventory'){
 const catalog=await read(args[0]||'dist/catalog.json');
 const rows=catalog.items;const counts={};const hosts={};const formats={};let missingVerification=0,media=0;
 for(const row of rows){counts[row.kind]=(counts[row.kind]||0)+1;const h=new URL(row.sources[0].url).hostname;hosts[h]=(hosts[h]||0)+1;if(!row.verification)missingVerification++;if(row.media)media++;const format=row.media?.type??'text';formats[format]=(formats[format]||0)+1;}
 const min=Number(args[1]||30);assert.ok(Number.isInteger(min)&&min>0);console.log(JSON.stringify({published:rows.length,target:min,shortfall:Math.max(0,min-rows.length),byKind:counts,byHost:hosts,byMedia:formats,largestHostShare:Math.max(0,...Object.values(hosts))/Math.max(1,rows.length),withMedia:media,missingVerification},null,2));
}else if(cmd==='intake'){
 if(!args.length)throw Error('Provide explicit owner-authorized saved export page(s)');
 const prior=await loadPrivate('saved.json',null);if(prior){assert.equal(prior.schemaVersion,1);assert.equal(prior.dataset,'saved');assert.ok(Array.isArray(prior.items)&&Array.isArray(prior.pages));}
 const merged=new Map((prior?.items??[]).map(row=>[String(row.postId),row]));let rejected=prior?.rejected??0;const pages=[...(prior?.pages??[])];
 for(const file of args){const data=await read(file);assert.equal(data.dataset,'saved','Only owner-selected saved corpus');assert.ok(Array.isArray(data.items));const receipt={returned:data.items.length,nextCursor:data.nextCursor??null,exhausted:data.exhausted===true};pages.push(receipt);
  for(const row of data.items){const sources=row.sources??{};if(!/^\d{1,24}$/.test(String(row.postId))||sources.timeline||!(sources.likes===true||sources.bookmarks===true)){rejected++;continue;}
   const id=String(row.postId),old=merged.get(id),text=typeof row.text==='string'?row.text:'',truncated=row.truncated===true;
   const next={postId:id,url:row.url??null,handle:row.handle??null,text,truncated,textStatus:row.textStatus??null,postedAt:row.postedAt??null,savedAt:row.savedAt??null,sources:{likes:!!(sources.likes||old?.sources.likes),bookmarks:!!(sources.bookmarks||old?.sources.bookmarks)},context:row.context??{},media:row.media??[],provenance:row.provenance??null};
   if(old&&((!old.truncated&&next.truncated)||(old.truncated===next.truncated&&old.text.length>next.text.length)))merged.set(id,{...old,sources:next.sources});else merged.set(id,next);
  }
 }
 await write('saved.json',{schemaVersion:1,dataset:'saved',importedAt:new Date().toISOString(),pages,coverage:'accumulated supplied pages only; complete range not inferred',items:[...merged.values()],rejected});console.log(JSON.stringify({accepted:merged.size,rejected,coverage:'accumulated supplied pages only',output:'.private/curio/saved.json'}));
}else if(cmd==='annotate'){
 const saved=await loadPrivate('saved.json',null);assert.ok(saved,'Run intake first');assert.ok(args[0],'Provide reviewed annotation JSON');
 const incoming=await read(args[0]);assert.ok(Array.isArray(incoming));const ids=new Set(saved.items.map(x=>x.postId));const old=await loadPrivate('annotations.json',[]);const map=new Map(old.map(x=>[x.postId+':'+x.version,x]));const unique=new Set();
 for(const a of incoming){assert.ok(ids.has(a.postId),'Unknown post');assert.ok(typeof a.version==='string'&&a.version.length>0);assert.ok(Number.isFinite(Date.parse(a.annotatedAt)));for(const k of ['domains','topics','entities','missingFields'])assert.ok(Array.isArray(a[k])&&a[k].every(s=>typeof s==='string'),k);assert.ok(typeof a.format==='string');assert.ok(a.mediaReviewed===undefined||typeof a.mediaReviewed==='boolean','mediaReviewed must be boolean');assert.ok(Array.isArray(a.interestHypotheses));for(const h of a.interestHypotheses){assert.ok(typeof h.reason==='string'&&typeof h.evidence==='string');assert.ok(typeof h.confidence==='number'&&h.confidence>=0&&h.confidence<=1);}const k=a.postId+':'+a.version;assert.ok(!unique.has(k),'Duplicate annotation in input');unique.add(k);assert.ok(!map.has(k),'Version already exists; use new version to correct');map.set(k,a);}
 await write('annotations.json',[...map.values()]);console.log(JSON.stringify({newAnnotations:incoming.length,totalVersions:map.size,distinctPosts:new Set([...map.values()].map(x=>x.postId)).size,sourcePosts:ids.size}));
}else if(cmd==='interests'){
 const saved=await loadPrivate('saved.json',null);assert.ok(saved,'Run intake first');const data=await loadPrivate('annotations.json',[]);const latest=new Map();for(const a of data){const old=latest.get(a.postId);if(!old||a.annotatedAt>old.annotatedAt)latest.set(a.postId,a);}
 const count=(field)=>{const m={};for(const a of latest.values())for(const v of new Set(a[field]||[]))m[v]=(m[v]||0)+1;return Object.entries(m).sort((a,b)=>b[1]-a[1]);};const out={note:'Annotation counts are hypotheses, not direct preference strength; coverage only supplied pages.',sourcePosts:saved.items.length,annotated:latest.size,domains:count('domains'),topics:count('topics'),entities:count('entities')};await write('interest-summary.json',out);console.log(JSON.stringify({sourcePosts:out.sourcePosts,annotated:out.annotated,output:'.private/curio/interest-summary.json'}));
}else if(cmd==='candidate'){
 const [url,status,reason,route='manual']=args;assert.ok(url&&reason,'Usage: candidate URL status reason [route]');assert.ok(['candidate','verified','selected','rejected','hold'].includes(status));const id=key(url);const history=await loadPrivate('candidates.json',{});const previous=history[id]||{url:id,history:[]};previous.history.push({status,reason,route,at:new Date().toISOString()});history[id]=previous;await write('candidates.json',history);console.log(JSON.stringify({count:Object.keys(history).length,status}));
}else if(cmd==='feedback'){
 assert.ok(args[0],'Provide explicitly exported feedback JSON');const d=await read(args[0]);assert.equal(d.schemaVersion,1);assert.ok(Array.isArray(d.saved)&&d.feedback&&typeof d.feedback==='object');const catalog=await read(args[1]||'dist/catalog.json');const rows=new Map(catalog.items.map(x=>[x.id,x]));const out={},recentByTag={},dated={recent:0,older:0,unknown:0};const now=Date.now();
 for(const [id,values] of Object.entries(d.feedback)){const row=rows.get(id);if(!row||!Array.isArray(values))continue;const host=new URL(row.sources[0].url).hostname;const bucket=out[host]??={like:0,more:0,known:0,quality:0,topic:0};for(const v of new Set(values))if(Object.hasOwn(bucket,v)){bucket[v]++;const at=Date.parse(d.feedbackAt?.[id]?.[v]||'');const recent=Number.isFinite(at)&&at<=now&&at>=now-30*86400000;dated[recent?'recent':Number.isFinite(at)&&at<=now?'older':'unknown']++;if(recent)for(const tag of new Set(row.tags||[])){const t=recentByTag[tag]??={like:0,more:0,known:0,quality:0,topic:0};t[v]++;}}}
 await write('feedback-import.json',{...d,importedAt:new Date().toISOString(),byHost:out,recentByTag,dated,interpretation:'30-day explicit ratings only; undated legacy ratings are not recent evidence. Quality and topic remain separate.'});console.log(JSON.stringify({rated:Object.keys(d.feedback).length,matched:Object.keys(d.feedback).filter(id=>rows.has(id)).length,output:'.private/curio/feedback-import.json'}));
 }else if(cmd==='plan'){
 // A private, read-only preparation snapshot for a manual editorial run. Counts are evidence, not taste scores.
 const catalog=await read(args[0]||'dist/catalog.json');
 const saved=await loadPrivate('saved.json',null), annotations=await loadPrivate('annotations.json',[]), candidates=await loadPrivate('candidates.json',{}), feedback=await loadPrivate('feedback-import.json',null);
 const rows=catalog.items;const postLed=rows.filter(r=>r.originPost), archive=rows.filter(r=>!r.originPost);
 const statuses={};for(const c of Object.values(candidates)){const s=c.history?.at(-1)?.status||'unknown';statuses[s]=(statuses[s]||0)+1;}
 const sourceIds=new Set((saved?.items??[]).map(r=>String(r.postId)));const reviewed=new Set(annotations.filter(a=>sourceIds.has(String(a.postId))).map(a=>String(a.postId)));
 const plan={schemaVersion:1,mode:'manual',preparedAt:new Date().toISOString(),publicInventory:{postLed:postLed.length,archive:archive.length,postLedWithMedia:postLed.filter(r=>r.media).length},privateInputs:{savedSnapshotPresent:!!saved,coverage:saved?.coverage??'not loaded; consult canonical My Portal MCP',suppliedPosts:sourceIds.size,annotatedPosts:reviewed.size,candidateStages:statuses,feedbackImportedAt:feedback?.importedAt??null},nextSteps:['Refresh canonical saved posts and private Context; do not infer full coverage from local snapshots','Review explicit feedback if provided; separate quality, topic and known','Explore at least two routes; record candidate dispositions and verified public source','Compare original material and edited output independently; reject weak candidates','Publish selected Markdown only after existing checks; preserve private data boundary','Record result, rejected alternatives and next experiment in the existing run log']};
 const reviews=await loadPrivate('review-runs.json',{});
 const context=args[1]?await read(args[1]):null;
 const queue=makeDiscoveryQueue({saved:saved?.items??[],annotations,catalog:rows,candidates,reviews,feedback,context});
 plan.privateInputs.dataQuality=queue.dataQuality;plan.privateInputs.contextRevision=queue.contextRevision;
 plan.pendingOrigins=queue.origins.map(o=>({...o,status:o.state}));
 plan.candidateReview=queue.candidates;
 const actionHistory=await loadPrivate('learning-actions.json',{});
 const actions=learningActions({catalog:rows,feedback,prior:actionHistory});
 for(const a of actions)actionHistory[a.id]=a;
 if(actions.length)await write('learning-actions.json',actionHistory);
 const links=await loadPrivate('learning-followups.json',{});
 const outcomes=Object.values(links).map(l=>{const a=actionHistory[l.actionId],target=rows.find(e=>e.id===l.targetId);return a&&target?{...evaluateFollowup(a,target,feedback),rationale:l.rationale}:null;}).filter(Boolean);
 plan.learning={...queue.learning,recentByTag:feedback?.recentByTag??{},actions,outcomes,actionState:actions.length?'explicit-evidence-available':'no-current-explicit-feedback'};
 await write('run-plan.json',plan);console.log(JSON.stringify({output:'.private/curio/run-plan.json',mode:'manual',publicInventory:plan.publicInventory},null,2));
 }else if(cmd==='review-run'){
 // Private handoff of a real manual review. A record cannot establish that its claims are true.
 const [input,catalogPath='dist/catalog.json']=args;assert.ok(input,'Provide private reviewed run JSON');
 const r=await read(input),catalog=await read(catalogPath);
 const nonempty=v=>typeof v==='string'&&v.trim().length>0;
 assert.equal(r.schemaVersion,1);assert.match(r.id,/^[a-z0-9-]{1,80}$/);assert.ok(nonempty(r.sourceCheckpoint)&&nonempty(r.editor)&&nonempty(r.reviewer)&&r.editor!==r.reviewer,'Separate editor and reviewer required');
 assert.ok(Array.isArray(r.routes)&&new Set(r.routes.filter(nonempty)).size>=2,'Compare two distinct exploration routes');
 assert.ok(Array.isArray(r.candidates)&&r.candidates.length>0);
 const seen=new Set(),usedRoutes=new Set(),ids=new Set(catalog.items.map(e=>e.id)),published=[];
 for(const c of r.candidates){
  const url=key(c.url);assert.ok(!seen.has(url),'Duplicate candidate');seen.add(url);
  assert.ok(r.routes.includes(c.route)&&nonempty(c.sourceEvidence)&&nonempty(c.reviewReason),'Missing source, route or editorial decision');usedRoutes.add(c.route);
  assert.ok(['selected','rejected','hold'].includes(c.decision));
  if(c.decision==='selected'){
   assert.ok(nonempty(c.rightsScope)&&nonempty(c.inspectionScope)&&nonempty(c.comparison),'Selected candidate requires rights, inspection and independent comparison');
   if(c.entryId){assert.ok(ids.has(c.entryId),'Unknown published entry');const entry=catalog.items.find(e=>e.id===c.entryId);assert.ok(entry.originPost&&entry.sources.some(s=>key(s.url)===url),'Published candidate must match a cited source');published.push(c.entryId);}
  }else assert.ok(!c.entryId,'Rejected or held candidates cannot claim publication');
 }
 assert.ok(usedRoutes.size>=2,'Actual evidence from two routes required');
 assert.ok(nonempty(r.feedbackStatus)&&nonempty(r.nextExperiment),'Record feedback availability and next experiment');
 const records=await loadPrivate('review-runs.json',{});assert.ok(!Object.hasOwn(records,r.id),'Run ID already exists; use new ID for a follow-up');
 records[r.id]={...r,recordedAt:new Date().toISOString(),catalogMatched:[...new Set(published)]};
 await write('review-runs.json',records);console.log(JSON.stringify({output:'.private/curio/review-runs.json',candidateCount:r.candidates.length,catalogMatched:published.length}));
}else if(cmd==='review-packet'){
 const [id,editor,catalogPath='dist/catalog.json']=args;assert.match(id??'',/^[a-z0-9-]+$/);assert.ok(editor?.trim(),'Editor identity required');
 const catalog=await read(catalogPath),entry=catalog.items.find(e=>e.id===id);assert.ok(entry,'Published article required');
 const markdown=await readFile(resolve('src/content/entries',id+'.md'),'utf8');
 const packet=buildReviewPacket(entry,markdown);
 const records=await loadPrivate('review-packets.json',{});
 const existing=records[packet.packetDigest];assert.ok(!existing||existing.editor===editor,'Packet already registered to another editor');
 records[packet.packetDigest]=existing??{entryId:id,editor,createdAt:new Date().toISOString()};
 const filename='review-packet-'+id+'-'+packet.packetDigest.slice(0,16)+'.json';await write(filename,packet);await write('review-packets.json',records);
 console.log(JSON.stringify({output:'.private/curio/'+filename,packetDigest:packet.packetDigest,entryId:id}));
}else if(cmd==='review-result'){
 const [file,catalogPath='dist/catalog.json']=args;assert.ok(file,'Provide actual external review JSON');const response=await read(file);
 const records=await loadPrivate('review-packets.json',{});const manifest=records[response.packetDigest];assert.ok(manifest,'Unknown review packet');
 const catalog=await read(catalogPath),entry=catalog.items.find(e=>e.id===manifest.entryId);assert.ok(entry,'Article not in current public catalog');
 const markdown=await readFile(resolve('src/content/entries',manifest.entryId+'.md'),'utf8');const packet=buildReviewPacket(entry,markdown);
 const receipt=validateReviewReceipt(packet,manifest,response);
 const prior=await loadPrivate('external-review-receipts.json',{});assert.ok(!Object.hasOwn(prior,packet.packetDigest),'Review already recorded for this revision');
 prior[packet.packetDigest]=receipt;await write('external-review-receipts.json',prior);console.log(JSON.stringify({entryId:receipt.entryId,verdict:receipt.verdict,provenanceStatus:receipt.provenanceStatus}));
}else if(cmd==='learn-link'){
 const [actionId,targetId,rationale,catalogPath='dist/catalog.json']=args;assert.ok(rationale?.trim(),'Explain how the action changed actual exploration');
 const actions=await loadPrivate('learning-actions.json',{}),action=actions[actionId];assert.ok(action,'Unknown recorded learning action');
 const catalog=await read(catalogPath),target=catalog.items.find(e=>e.id===targetId);assert.ok(target,'Published follow-up required');
 const feedback=await loadPrivate('feedback-import.json',null);assert.ok(learningActions({catalog:catalog.items,feedback,prior:actions}).some(a=>a.id===actionId),'Source rating withdrawn or no longer recent; replan before linking');
 const result=evaluateFollowup(action,target,feedback);
 const links=await loadPrivate('learning-followups.json',{}),id=actionId+':'+targetId;assert.ok(!Object.hasOwn(links,id),'Follow-up already linked');
 links[id]={actionId,targetId,rationale,recordedAt:new Date().toISOString()};await write('learning-followups.json',links);console.log(JSON.stringify(result));
}else throw Error('Commands: inventory | intake | annotate | interests | candidate | feedback | plan | review-run | review-packet | review-result | learn-link');
