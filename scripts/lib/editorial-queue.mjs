// Pure private workflow projection. Does not fetch sources, assert taste, or publish.
export const safeSourceKey=raw=>{try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password)return null;u.hash='';for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_')||['fbclid','gclid'].includes(k))u.searchParams.delete(k);u.searchParams.sort();return u.href.replace(/\/$/,'');}catch{return null;}};
const originId=url=>/^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/status\/(\d{1,24})$/.exec(url??'')?.[1];
const text=v=>typeof v==='string'&&v.trim().length>0;
export function makeDiscoveryQueue({saved=[],annotations=[],catalog=[],candidates={},reviews={},feedback=null,now=Date.now()}){
 const publishedOrigins=new Set(catalog.map(e=>originId(e.originPost?.url)).filter(Boolean));
 const publishedSources=new Set(catalog.flatMap(e=>(e.sources??[]).map(s=>safeSourceKey(s.url))).filter(Boolean));
 const latest=new Map();for(const a of annotations){const p=latest.get(String(a.postId));if(!p||Date.parse(a.annotatedAt)>Date.parse(p.annotatedAt))latest.set(String(a.postId),a);}
 const decisions=new Map();for(const c of Object.values(candidates)){const last=c.history?.at(-1);const k=safeSourceKey(c.url);if(k&&last)decisions.set(k,last);}
 for(const r of Object.values(reviews))for(const c of r.candidates??[]){const k=safeSourceKey(c.url);const prior=decisions.get(k);if(k&&(!prior||Date.parse(r.recordedAt)>=Date.parse(prior.at)))decisions.set(k,{status:c.decision,reason:c.reviewReason,route:c.route,at:r.recordedAt,runId:r.id});}
 const explicitByTag=new Map(),byId=new Map(catalog.map(e=>[e.id,e]));
 for(const [id,signals] of Object.entries(feedback?.feedback??{})){const row=byId.get(id);if(!row||!Array.isArray(signals))continue;for(const signal of new Set(signals)){if(!['like','more','known','quality','topic'].includes(signal))continue;const t=Date.parse(feedback.feedbackAt?.[id]?.[signal]??'');if(!Number.isFinite(t)||t>now||t<now-30*86400000)continue;for(const label of new Set(row.tags??[])){const prior=explicitByTag.get(label)??[];prior.push({entryId:id,signal,at:new Date(t).toISOString()});explicitByTag.set(label,prior);}}}
 const origins=[],candidateMap=new Map();
 const add=(url,postId,route)=>{const k=safeSourceKey(url);if(!k||publishedSources.has(k)||originId(k))return;const decision=decisions.get(k);if(['selected','rejected'].includes(decision?.status))return;const item=candidateMap.get(k)??{url:k,originIds:[],routes:[],state:decision?.status??'candidate',previousDecision:decision??null};if(!item.originIds.includes(postId))item.originIds.push(postId);if(!item.routes.includes(route))item.routes.push(route);candidateMap.set(k,item);};
 for(const row of saved){
  const id=String(row.postId);if(publishedOrigins.has(id))continue;
  const a=latest.get(id);const sourceValid=originId(row.url)===id;
  const missing=[...new Set([...(a?.missingFields??[]),...(row.context?.missing??[]).filter(x=>typeof x==='string')])];
  const hasMedia=Array.isArray(row.media)&&row.media.length>0;
  const blockers=[...(!sourceValid?['origin-url']:[]),...(row.truncated||!text(row.text)?['full-text']:[]),...(hasMedia&&!a?.mediaReviewed?['media-inspection']:[]),...missing];
  const labels=[...new Set([...(a?.domains??[]),...(a?.topics??[]),...(a?.entities??[])])];
  const signals=labels.flatMap(l=>(explicitByTag.get(l)??[]).map(s=>({...s,label:l})));
  const routes=[];
  if(sourceValid&&!row.truncated&&text(row.text)){
   for(const l of row.context?.links??[])if(l&&typeof l==='object')add(l.url,id,'original-link');
   if(text(row.handle))routes.push({route:'creator',query:row.handle,reason:'public creator'});
   for(const entity of (a?.entities??[]).slice(0,2))if(text(entity))routes.push({route:'entity',query:entity,reason:'annotated entity'});
   for(const topic of (a?.topics??[]).slice(0,2))if(text(topic))routes.push({route:'independent-topic',query:topic,reason:'alternative discovery path'});
  }
  origins.push({postId:id,url:sourceValid?row.url:null,state:blockers.length?'source-review':!a?'annotation-needed':'ready-for-editorial-review',blockers:[...new Set(blockers)],annotationVersion:a?.version??null,interestHypotheses:a?.interestHypotheses??[],signals,routes});
 }
 // Previous holds are carried forward even if the source is not in this supplied page.
 for(const [url,d] of decisions)if(['candidate','verified','hold'].includes(d.status)&&!publishedSources.has(url)&&!candidateMap.has(url))candidateMap.set(url,{url,originIds:[],routes:[d.route??'previous-run'],state:d.status,previousDecision:d});
 const lastReviews=Object.values(reviews).sort((a,b)=>String(b.recordedAt).localeCompare(String(a.recordedAt))).slice(0,10);
 const outcomes=lastReviews.flatMap(r=>(r.candidates??[]).filter(c=>c.entryId&&byId.has(c.entryId)).map(c=>({runId:r.id,entryId:c.entryId,route:c.route,explicitSignals:feedback?.feedback?.[c.entryId]??[],recordedAt:r.recordedAt})));
 return {origins,candidates:[...candidateMap.values()],learning:{feedbackAvailable:!!feedback,routeOutcomes:outcomes,nextExperiments:lastReviews.map(r=>({runId:r.id,nextExperiment:r.nextExperiment})),explicitEvidenceCount:[...explicitByTag.values()].flat().length,note:'No automatic quality or preference inference. Review evidence and compare routes; absence of feedback is unknown.'}};
}
