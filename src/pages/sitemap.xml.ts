import {getEntries,entryUrl} from '../lib/entries';
import {getResearchFeatures,featureUrl} from '../lib/research-features';
const base='https://curio-elq.pages.dev';
const escape=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export async function GET(){
 const picks=(await getEntries()).filter(e=>!e.data.draft);
 const features=await getResearchFeatures();
 const rows=[...['/','/archive/','/browse/','/world/','/features/'].map(path=>({path,lastmod:''})),...picks.map(e=>({path:entryUrl(e.id),lastmod:e.data.checked??e.data.date.toISOString().slice(0,10)})),...features.map(e=>({path:featureUrl(e.id),lastmod:e.updated}))];
 const unique=new Map(rows.map(x=>[x.path,x]));
 const body='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+[...unique.values()].map(e=>'<url><loc>'+escape(new URL(e.path,base).href)+'</loc>'+(e.lastmod?'<lastmod>'+escape(e.lastmod)+'</lastmod>':'')+'</url>').join('')+'</urlset>';
 return new Response(body,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
}
