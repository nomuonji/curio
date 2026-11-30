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
 console.log('Sequential private intake preserves previous pages, best text and owner-selected signals.');
}finally{await rm(work,{recursive:true,force:true});}
