import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const work=await mkdtemp(join(tmpdir(),'curio-intake-'));
const cli=fileURLToPath(new URL('./editorial.mjs',import.meta.url));
const run=(...args)=>execFileSync(process.execPath,[cli,...args],{cwd:work,encoding:'utf8'});
try{
 const save=(postId,text,truncated=false,sources={likes:true})=>({postId,text,truncated,sources});
 const page=(items,nextCursor)=>({dataset:'saved',items,nextCursor});
 await writeFile(join(work,'a.json'),JSON.stringify(page([save('101','complete original'),save('102','second')],'cursor-a')));
 await writeFile(join(work,'b.json'),JSON.stringify(page([save('101','short',true,{bookmarks:true}),save('103','third'),save('104','automatic',false,{timeline:true,likes:true})],null)));
 run('intake','a.json');run('intake','b.json');
 const out=JSON.parse(await readFile(join(work,'.private/curio/saved.json'),'utf8'));
 assert.deepEqual(out.items.map(x=>x.postId),['101','102','103']);
 assert.equal(out.items[0].text,'complete original');
 assert.deepEqual(out.items[0].sources,{likes:true,bookmarks:true});
 assert.equal(out.pages.length,2);assert.equal(out.pages[0].nextCursor,'cursor-a');assert.equal(out.rejected,1);
 await writeFile(join(work,'feedback.json'),JSON.stringify({schemaVersion:1,saved:[],feedback:{a:['more','quality'],b:['topic']},feedbackAt:{a:{more:new Date().toISOString(),quality:'2020-01-01T00:00:00Z'}}}));
 await writeFile(join(work,'catalog.json'),JSON.stringify({items:[{id:'a',sources:[{url:'https://example.com/a'}],tags:['音']},{id:'b',sources:[{url:'https://example.com/b'}],tags:['音']}]}));
 run('feedback','feedback.json','catalog.json');const ratings=JSON.parse(await readFile(join(work,'.private/curio/feedback-import.json'),'utf8'));
 assert.deepEqual(ratings.dated,{recent:1,older:1,unknown:1});assert.equal(ratings.recentByTag['音'].more,1);assert.equal(ratings.recentByTag['音'].quality,0);assert.equal(ratings.byHost['example.com'].topic,1);
 console.log('Sequential private intake and dated feedback aggregation preserve provenance.');
}finally{await rm(work,{recursive:true,force:true});}
