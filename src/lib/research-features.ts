import {getEntries} from './entries';
import {validateFeatures} from './research-feature-guard.mjs';
import registry from '../data/research-features.json';
const world=import.meta.glob('../data/world-elsewhere/{seed,art,thought,living,hack,culture}.json',{eager:true,import:'default'});
export const featureUrl=(id:string)=>'/features/'+id+'/';
export async function getResearchFeatures(){
 const picks=(await getEntries()).filter(e=>!e.data.draft).map(e=>({id:e.id,title:e.data.title,sources:e.data.sources}));
 const other=Object.values(world).flatMap(batch=>(batch as {id:string;name:string;sources:{url:string}[]}[]).map(e=>({id:e.id,title:e.name,sources:e.sources})));
 validateFeatures(registry,[...picks,...other]);
 return [...registry.items].sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id));
}
