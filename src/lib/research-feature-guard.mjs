const normalize = value => String(value??'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'');
const text = value => typeof value==='string' && value.trim().length>0;
const slug = value => typeof value==='string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const day = value => /^\d{4}-\d{2}-\d{2}$/.test(value??'') && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10)===value;
const err = (id,why) => { throw new Error('Research feature '+id+': '+why); };
export function sourceKey(value) {
 const u=new URL(value); if(u.protocol!=='https:' || u.username || u.password) throw new Error('Public HTTPS source required');
 if(/(^|\.)chatgpt\.com$|(^|\.)chat\.openai\.com$|(^|\.)localhost$/.test(u.hostname))throw new Error('Private workspace source forbidden');
 u.hash=''; for(const k of [...u.searchParams.keys()])if(/^utm_/i.test(k)||['fbclid','gclid','ref_src'].includes(k))u.searchParams.delete(k);
 u.searchParams.sort(); return u.href.replace(/\/$/,'');
}
const keys = (o,allowed,id) => {for(const k of Object.keys(o)) if(!allowed.includes(k))err(id,'unknown field '+k);};
const own=(map,key,id,label)=>{if(map.has(key)&&map.get(key)!==id)err(id,label+' already owned by '+map.get(key));map.set(key,id);};
const shingles = s => { const a=Array.from(normalize(s));return new Set(a.slice(0,-2).map((_,i)=>a.slice(i,i+3).join(''))); };
function similarity(a,b){if(a.size<12||b.size<12)return 0;let common=0;for(const x of a)if(b.has(x))common++;return common/(a.size+b.size-common);}
export function validateFeatures(data,legacy=[]){
 if(data?.version!==1||!Array.isArray(data.items))throw new Error('Invalid research feature registry');
 keys(data,['version','items'],'registry');
 const ids=new Map(),topics=new Map(),intents=new Map(),keywords=new Map(),sources=new Map(),titles=new Map(),bodies=[];
 const old=legacy.filter(e=>e&&text(e.id)&&text(e.title)).map(e=>({id:e.id,title:normalize(e.title),sources:(e.sources??[]).map(s=>sourceKey(s.url))}));
 for(const row of data.items){
  const id=row?.id??'?'; if(!row||!slug(id))err(id,'invalid id');
  keys(row,['id','subjectKey','intentKey','primaryKeyword','relatedKeywords','aliases','title','description','date','updated','category','sources','sections','verification','relatedIds'],id);
  if(ids.has(id))err(id,'duplicate id');ids.set(id,id);
  if(!slug(row.subjectKey)||!slug(row.intentKey))err(id,'stable subject and intent keys required');
  if(!text(row.title)||!text(row.description)||row.description.length>180||!text(row.category)||!text(row.primaryKeyword)||!text(row.verification))err(id,'missing editorial or SEO metadata');
  if(!day(row.date)||!day(row.updated)||row.updated<row.date)err(id,'invalid date');
  for(const field of ['relatedKeywords','aliases','relatedIds'])if(!Array.isArray(row[field])||row[field].some(x=>!text(x)))err(id,'invalid '+field);
  if(!Array.isArray(row.sources)||row.sources.length<2||!Array.isArray(row.sections)||row.sections.length<2)err(id,'need original sources and substantive sections');
  own(topics,row.subjectKey,id,'subject');own(intents,row.intentKey,id,'intent');
  own(titles,normalize(row.title),id,'title');
  const allKeys=[row.primaryKeyword,...row.relatedKeywords,...row.aliases].map(normalize);
  for(const k of allKeys){if(!k)err(id,'empty normalized keyword');own(keywords,k,id,'keyword/alias');}
  const src=new Set();
  for(const s of row.sources){keys(s,['title','url'],id);if(!text(s.title)||!text(s.url))err(id,'source incomplete');const k=sourceKey(s.url);if(src.has(k))err(id,'duplicate source');src.add(k);}
  const primary=sourceKey(row.sources[0].url);own(sources,primary,id,'primary source');
  for(const s of row.sections){keys(s,['heading','paragraphs','sourceIndexes'],id);if(!text(s.heading)||!Array.isArray(s.paragraphs)||!s.paragraphs.length||s.paragraphs.some(p=>!text(p))||!Array.isArray(s.sourceIndexes)||!s.sourceIndexes.length||s.sourceIndexes.some(i=>!Number.isInteger(i)||i<0||i>=row.sources.length))err(id,'section needs traceable source indexes');}
  for(const prev of old){
   if(prev.id===id||prev.title===normalize(row.title)||prev.sources.includes(primary)||[row.primaryKeyword,...row.aliases].map(normalize).some(a=>a.length>=3&&prev.title.includes(a)))err(id,'possible existing article collision: '+prev.id+'; update/link it instead');
  }
  const body=shingles(row.sections.flatMap(s=>s.paragraphs).join(''));
  for(const prev of bodies)if(similarity(body,prev.body)>=0.8)err(id,'near-duplicate body: '+prev.id);
  bodies.push({id,body});
  if(/chatgpt\.com\/space\/|page_[a-f0-9]{24,}|(?:^|\s)[AEO]-\d{3}(?=\s|$)/.test(JSON.stringify(row)))err(id,'private research reference');
 }
 for(const row of data.items)for(const other of row.relatedIds)if(other===row.id||(!ids.has(other)&&!old.some(e=>e.id===other)))err(row.id,'broken related id '+other);
 return data.items;
}
