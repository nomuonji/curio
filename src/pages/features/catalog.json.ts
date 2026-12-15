import {getResearchFeatures,featureUrl} from '../../lib/research-features';
export async function GET(){const items=(await getResearchFeatures()).map(({sections,...item})=>({...item,path:featureUrl(item.id),sectionCount:sections.length}));return new Response(JSON.stringify({schemaVersion:1,items}),{headers:{'Content-Type':'application/json; charset=utf-8'}});}
