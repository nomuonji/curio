import {getEntries,entryUrl} from '../lib/entries';
export async function GET(){
 const entries=(await getEntries()).filter(e=>!e.data.draft);
 return new Response(JSON.stringify({schemaVersion:1,items:entries.map(e=>({id:e.id,path:entryUrl(e.id),title:e.data.title,description:e.data.description,teaser:e.data.teaser,kind:e.data.kind,format:e.data.format,tags:e.data.tags,checked:e.data.checked,verification:e.data.verification??null,sources:e.data.sources,media:e.data.media??null,originPost:e.data.originPost??null,demo:e.data.demo??null,creator:e.data.creator??null,language:e.data.language??null,access:e.data.access??null,originalDate:e.data.originalDate??null,date:e.data.date.toISOString().slice(0,10)}))}),{headers:{'Content-Type':'application/json; charset=utf-8'}});
}