// Pure private workflow projection. Does not fetch sources, assert taste, or publish.
export const safeSourceKey=raw=>{try{const u=new URL(raw);if(u.protocol!=='https:'||u.username||u.password)return null;u.hash='';for(const k of [...u.searchParams.keys()])if(k.startsWith('utm_')||['fbclid','gclid'].includes(k))u.searchParams.delete(k);u.searchParams.sort();return u.href.replace(/\/$/,'');}catch{return null;}};
const originId=url=>/^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/status\/(\d{1,24})$/.exec(url??'')?.[1];
const text=v=>typeof v==='string'&&v.trim().length>0;
// A private exported Context is a handoff, not a review signature.
export function contextHandoff(input){
 if(input==null)return {decisions:[],experiments:[],revision:null};
 const wrapper=input.context??input;
 const state=typeof wrapper.currentState==='string'?JSON.parse(wrapper.currentState):wrapper.currentState??wrapper;
 if(state.schemaVersion!==1||!Array.isArray(state.runs))throw Error('Unsupported editorial workflow Context');
 const decisions=new Map(),experiments=[];
 for(const run of state.runs){
  if(typeof run.id!=='string'||!run.id||!Array.isArray(run.candidates))throw Error('Invalid Context run');
  for(const c of run.candidates){
   const url=safeSourceKey(c.source??c.url);
   if(!url||!['hold','rejected','selected','candidate','verified'].includes(c.decision))continue;
   // A provisional selection is a candidate to inspect again, never an independent approval.
   const status=c.decision==='selected'?'verified':c.decision;
   decisions.set(url,{url,status,reason:typeof c.reason==='string'?c.reason:c.reviewReason??'',route:c.route??'context-handoff',runId:run.id,provenance:'private-context',reviewPending:c.decision==='selected',at:c.decidedAt??run.recordedAt??null});
  }
  if(text(run.nextExperiment))experiments.push({runId:run.id,nextExperiment:run.nextExperiment,provenance:'private-context'});
 }
 return {decisions:[...decisions.values()],experiments,revision:wrapper.revision??null};
}
export function makeDiscoveryQueue({saved=[],annotations=[],catalog=[],candidates={},reviews={},feedback=null,context=null,now=Date.now()}){
 const publishedOrigins=new Set(catalog.map(e=>originId(e.originPost?.url)).filter(Boolean));
 const publishedSources=new Set(catalog.flatMap(e=>(e.sources??[]).map(s=>safeSourceKey(s.url))).filter(Boolean));
 const latest=new Map();for(const a of annotations){const p=latest.get(String(a.postId));if(!p||Date.parse(a.annotatedAt)>Date.parse(p.annotatedAt))latest.set(String(a.postId),a);}
 const handoff=contextHandoff(context);
 const decisions=new Map(handoff.decisions.map(d=>[d.url,d]));for(const c of Object.values(candidates)){const last=c.history?.at(-1);const k=safeSourceKey(c.url);if(k&&last)decisions.set(k,last);}
 for(const r of Object.values(reviews))for(const c of r.candidates??[]){const k=safeSourceKey(c.url);const prior=decisions.get(k);if(k&&(!prior||!Number.isFinite(Date.parse(prior.at))||Date.parse(r.recordedAt)>=Date.parse(prior.at)))decisions.set(k,{status:c.decision,reason:c.reviewReason,route:c.route,at:r.recordedAt,runId:r.id});}
 const explicitByTag=new Map(),byId=new Map(catalog.map(e=>[e.id,e]));
 for(const [id,signals] of Object.entries(feedback?.feedback??{})){const row=byId.get(id);if(!row||!Array.isArray(signals))continue;for(const signal of new Set(signals)){if(!['like','more','known','quality','topic'].includes(signal))continue;const t=Date.parse(feedback.feedbackAt?.[id]?.[signal]??'');if(!Number.isFinite(t)||t>now||t<now-30*86400000)continue;for(const label of new Set(row.tags??[])){const prior=explicitByTag.get(label)??[];prior.push({entryId:id,signal,at:new Date(t).toISOString()});explicitByTag.set(label,prior);}}}
 const origins=[],candidateMap=new Map();
 const dataQuality={supplied:saved.length,fullText:0,previewOrMissingText:0,missingOrigin:0,mediaNeedsReview:0,alreadyPublished:0};
 const add=(url,postId,route)=>{const k=safeSourceKey(url);if(!k||publishedSources.has(k)||originId(k))return;const decision=decisions.get(k);if(['selected','rejected'].includes(decision?.status))return;const item=candidateMap.get(k)??{url:k,originIds:[],routes:[],state:decision?.status??'candidate',previousDecision:decision??null};if(!item.originIds.includes(postId))item.originIds.push(postId);if(!item.routes.includes(route))item.routes.push(route);candidateMap.set(k,item);};
 for(const row of saved){
  const id=String(row.postId);if(!row.truncated&&text(row.text))dataQuality.fullText++;else dataQuality.previewOrMissingText++;if(originId(row.url)!==id)dataQuality.missingOrigin++;if(Array.isArray(row.media)&&row.media.length>0&&!latest.get(id)?.mediaReviewed)dataQuality.mediaNeedsReview++;if(publishedOrigins.has(id)){dataQuality.alreadyPublished++;continue;}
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
 return {origins,candidates:[...candidateMap.values()],dataQuality,contextRevision:handoff.revision,learning:{feedbackAvailable:!!feedback,routeOutcomes:outcomes,nextExperiments:[...lastReviews.map(r=>({runId:r.id,nextExperiment:r.nextExperiment,provenance:'local-review'})),...handoff.experiments.filter(e=>!lastReviews.some(r=>r.id===e.runId))],explicitEvidenceCount:[...explicitByTag.values()].flat().length,note:'No automatic quality or preference inference. Review evidence and compare routes; absence of feedback is unknown.'}};
}
