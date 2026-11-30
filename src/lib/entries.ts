import { getCollection } from 'astro:content';
const issueOrder = ['reading-day','ice-cream','planet-names','editing-tool','underwater','manzai','social-learning','other-things'];
export async function getEntries() {
 const items = await getCollection('entries', ({data}) => process.env.CURIO_INCLUDE_DRAFTS === '1' || !data.draft);
 const primary=new Map<string,string>();
 for(const e of items){if(e.data.draft)continue;const source=e.data.sources[0];if(!source)throw new Error('Missing primary source: '+e.id);const url=new URL(source.url);url.hash='';for(const k of [...url.searchParams.keys()])if(k.startsWith('utm_')||k==='fbclid')url.searchParams.delete(k);url.searchParams.sort();const key=url.href.replace(/\/$/,'');const prior=primary.get(key);if(prior)throw new Error('Duplicate primary source: '+prior+' / '+e.id);primary.set(key,e.id);}
 const rank = (id: string) => { const i = issueOrder.indexOf(id); return i < 0 ? 999 : i; };
 return items.sort((a,b) => b.data.date.getTime()-a.data.date.getTime() || b.data.edition-a.data.edition || (a.data.originPost&&b.data.originPost?a.id.localeCompare(b.id):b.data.priority-a.data.priority || Number(b.data.featured)-Number(a.data.featured) || rank(a.id)-rank(b.id) || a.id.localeCompare(b.id)));
}
// Older works remain a separate rediscovery experience.
export function archiveEntries<T extends {id:string;data:{originPost?:unknown;priority:number;featured:boolean;date:Date}}>(entries:T[]):T[]{
 const rank=(id:string)=>{const i=issueOrder.indexOf(id);return i<0?999:i;};
 return entries.filter(e=>!e.data.originPost).sort((a,b)=>b.data.priority-a.data.priority||Number(b.data.featured)-Number(a.data.featured)||b.data.date.getTime()-a.data.date.getTime()||rank(a.id)-rank(b.id)||a.id.localeCompare(b.id));
}
export const tone = (_art: string, color: string) => color;
export const entryUrl = (id: string) => '/p/'+id+'/';
export const shelfUrl = (kind: string) => '/shelf/'+encodeURIComponent(kind)+'/';

// Preserve featured items and manual priority; mix shelves within each priority tier.
export function diverseEntries<T extends {data:{kind:string;priority:number;featured:boolean}}>(entries:T[]):T[]{
 const groups=new Map<string,T[]>();
 for(const entry of entries){const tier=entry.data.priority+':'+Number(entry.data.featured);const g=groups.get(tier)??[];g.push(entry);groups.set(tier,g);}
 const result:T[]=[];
 for(const group of groups.values()){
  const buckets=new Map<string,T[]>();for(const entry of group){const b=buckets.get(entry.data.kind)??[];b.push(entry);buckets.set(entry.data.kind,b);}
  while(buckets.size){for(const [kind,bucket] of buckets){result.push(bucket.shift()!);if(!bucket.length)buckets.delete(kind);}}
 }
 return result;
}
