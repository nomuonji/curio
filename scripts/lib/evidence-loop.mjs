import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {safeSourceKey} from './editorial-queue.mjs';
const nonempty=v=>typeof v==='string'&&v.trim().length>0;
const digest=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const stamp=s=>Date.parse(s??'');
const TYPES={more:'expand-topic',like:'compare-related',known:'find-unfamiliar-angle',quality:'find-better-original',topic:'try-different-topic'};
const INSTRUCTIONS={'expand-topic':'同じ題材で異なる作者または媒体の実物を探索する。','compare-related':'共通する魅力を持つ別の実物を比較する。','find-unfamiliar-angle':'既知の対象の繰り返しではなく、未知の作者・時代・仕組みを探索する。','find-better-original':'題材は維持し、解像度・内容・権利・閲覧性の良い原典に変更する。','try-different-topic':'別の題材を比較する。元の題材全体を恒久除外しない。','resolve-conflict':'同じ題材の異なる魅力と素材品質を比較する。好みを確定しない。'};
function datedSignals(feedback,id,now,windowDays=30){
 const values=feedback?.feedback?.[id];if(!Array.isArray(values))return [];
 return [...new Set(values)].filter(s=>Object.hasOwn(TYPES,s)).map(signal=>({signal,at:feedback.feedbackAt?.[id]?.[signal]})).filter(s=>Number.isFinite(stamp(s.at))&&stamp(s.at)<=now&&stamp(s.at)>=now-windowDays*86400000).sort((a,b)=>a.signal.localeCompare(b.signal));
}
export function learningActions({catalog,feedback,prior={},now=Date.now()}){
 const actions=[];const baselineEdition=Math.max(0,...catalog.map(e=>e.edition??0));
 for(const item of catalog){
  const evidence=datedSignals(feedback,item.id,now);if(!evidence.length)continue;
  const set=new Set(evidence.map(e=>e.signal));
  const conflict=set.has('topic')&&(set.has('more')||set.has('like'));
  const kinds=conflict?['resolve-conflict']: [...new Set(evidence.map(e=>TYPES[e.signal]))];
  for(const kind of kinds){
   const signals=conflict?evidence:evidence.filter(e=>TYPES[e.signal]===kind);
   const id=digest({entryId:item.id,kind,signals}).slice(0,24);
   actions.push(prior[id]??{id,entryId:item.id,baselineEdition,kind,evidence:signals,topics:[...new Set(item.tags??[])],source:safeSourceKey(item.sources?.[0]?.url),instruction:INSTRUCTIONS[kind],createdAt:new Date(now).toISOString()});
  }
 }
 return actions;
}
export function evaluateFollowup(action,target,feedback,now=Date.now()){
 assert.ok(action&&target&&action.entryId!==target.id,'Follow-up must be a new, different article');
 assert.ok(target.originPost&&Number.isInteger(target.edition)&&target.edition>action.baselineEdition,'Follow-up requires newer published origin-led entry');
 assert.ok(safeSourceKey(target.sources?.[0]?.url)&&safeSourceKey(target.sources[0].url)!==action.source,'Do not repeat the same primary source');
 const cutoff=Math.max(stamp(action.createdAt),stamp(target.date));
 const outcomes=datedSignals(feedback,target.id,now,Infinity).filter(e=>Number.isFinite(cutoff)&&stamp(e.at)>=cutoff);
 return {actionId:action.id,targetId:target.id,state:outcomes.length?'observed':'awaiting-feedback',outcomes,note:'Observation is not a causal effect or independent quality approval.'};
}
export function buildReviewPacket(entry,markdown){
 assert.ok(entry?.originPost&&Array.isArray(entry.sources)&&entry.sources.length>=2,'Published origin-led article with two sources required');
 assert.ok(nonempty(markdown),'Article text required');
 const fields=['id','path','title','description','teaser','kind','format','tags','checked','verification','sources','media','originPost','demo','creator','language','access','originalDate','date','edition'];
 const publicEntry=Object.fromEntries(fields.filter(k=>Object.hasOwn(entry,k)).map(k=>[k,entry[k]]));
 const payload={schemaVersion:1,entry:publicEntry,markdown,questions:['元投稿と実物の関係は正確か。','原典の具体的魅力は何か。','掲載画像・引用の権利と確認範囲は正しいか。','既存の説明に引きずられず、他の候補と比較して採否を判断する。'],responseContract:{packetDigest:'copy from packet',reviewer:'external reviewer identity or agent/run id',runRef:'actual review provenance',reviewedAt:'ISO timestamp',verdict:'approve | revise | hold',evidence:[{url:'origin or cited source',status:'inspected | unavailable',observation:'concrete observation'}],comparison:'independent comparison',rights:'rights finding',limits:'verification limits',reason:'verdict reason'}};
 return {...payload,packetDigest:digest(payload)};
}
export function validateReviewReceipt(packet,manifest,response,now=Date.now()){
 assert.equal(response.packetDigest,packet.packetDigest,'Review must match exact article revision');
 assert.ok(nonempty(response.reviewer)&&response.reviewer!==manifest.editor&&nonempty(response.runRef),'Separate reviewer and actual provenance required');
 assert.ok(Number.isFinite(stamp(response.reviewedAt))&&stamp(response.reviewedAt)>=stamp(manifest.createdAt)&&stamp(response.reviewedAt)<=now,'Review time invalid');
 assert.ok(['approve','revise','hold'].includes(response.verdict));
 for(const k of ['comparison','rights','limits','reason'])assert.ok(nonempty(response[k]),k+' required');
 const allowed=new Set([packet.entry.originPost.url,...packet.entry.sources.map(s=>s.url)].map(safeSourceKey));
 const inspected=new Set(),seen=new Set();assert.ok(Array.isArray(response.evidence)&&response.evidence.length>=2,'Two distinct source observations required');
 for(const e of response.evidence){const key=safeSourceKey(e.url);assert.ok(key&&allowed.has(key)&&!seen.has(key),'Evidence must refer to a distinct cited source');seen.add(key);assert.ok(['inspected','unavailable'].includes(e.status)&&nonempty(e.observation));if(e.status==='inspected')inspected.add(key);}
 if(response.verdict==='approve')assert.ok(inspected.has(safeSourceKey(packet.entry.originPost.url))&&inspected.has(safeSourceKey(packet.entry.sources[0].url)),'Approval requires inspection of origin and main source');
 return {packetDigest:packet.packetDigest,entryId:packet.entry.id,reviewer:response.reviewer,runRef:response.runRef,reviewedAt:response.reviewedAt,verdict:response.verdict,evidence:response.evidence,comparison:response.comparison,rights:response.rights,limits:response.limits,reason:response.reason,provenanceStatus:'externally-supplied-unverified',recordedAt:new Date(now).toISOString()};
}
