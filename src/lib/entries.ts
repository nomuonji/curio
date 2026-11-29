import { getCollection } from 'astro:content';
const issueOrder = ['reading-day','ice-cream','planet-names','editing-tool','underwater','manzai','social-learning','other-things'];
export async function getEntries() {
 const items = await getCollection('entries', ({data}) => process.env.CURIO_INCLUDE_DRAFTS === '1' || !data.draft);
 const rank = (id: string) => { const i = issueOrder.indexOf(id); return i < 0 ? 999 : i; };
 return items.sort((a,b) => b.data.priority-a.data.priority || Number(b.data.featured)-Number(a.data.featured) || b.data.date.getTime()-a.data.date.getTime() || rank(a.id)-rank(b.id) || a.id.localeCompare(b.id));
}
export const tone = (art: string, color: string) => ({ice:'pink',planet:'blue',robot:'green',curtain:'purple',laugh:'yellow',thought:'pink',misc:'purple'}[art] || color);
export const entryUrl = (id: string) => '/p/'+id+'/';
export const shelfUrl = (kind: string) => '/shelf/'+encodeURIComponent(kind)+'/';
