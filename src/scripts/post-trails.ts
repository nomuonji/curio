type Branch={entryId:string;reason:string};
type Trail={postUrl:string;title:string;summary:string;branches:Branch[]};
const key='curio.private.trails.v1';
const validPost=(url:unknown)=>{
 if(typeof url!=='string')return null;
 const m=url.match(/^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d{1,24})\/?$/);
 return m?{url:'https://x.com/'+m[1]+'/status/'+m[2],id:m[2]}:null;
};
const str=(x:unknown,n:number):x is string=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
function parse(value:any):Trail[]{
 if(!value||value.schemaVersion!==1||!Array.isArray(value.trails)||value.trails.length>200)throw Error('形式が違います');
 const seen=new Set<string>();
 return value.trails.map((t:any)=>{
  const p=validPost(t?.postUrl);if(!p||seen.has(p.id)||!str(t.title,120)||!str(t.summary,500)||!Array.isArray(t.branches)||!t.branches.length||t.branches.length>6)throw Error('投稿データが不正です');
  seen.add(p.id);const ids=new Set<string>();
  const branches=t.branches.map((b:any)=>{if(!b||!str(b.entryId,100)||!/^[a-z0-9-]+$/.test(b.entryId)||ids.has(b.entryId)||!str(b.reason,240))throw Error('関連作品が不正です');ids.add(b.entryId);return {entryId:b.entryId,reason:b.reason};});
  return {postUrl:p.url,title:t.title,summary:t.summary,branches};
 });
}
const make=(tag:string,cls='',value='')=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value)el.textContent=value;return el;};
const read=()=>{try{return parse(JSON.parse(localStorage.getItem(key)||'{"schemaVersion":1,"trails":[]}'));}catch{return [];}};
for(const root of document.querySelectorAll<HTMLElement>('[data-post-trails]')){
 const list=root.querySelector<HTMLElement>('[data-trail-list]')!,empty=root.querySelector<HTMLElement>('[data-trail-empty]')!,status=root.querySelector<HTMLElement>('[data-trail-status]')!,input=root.querySelector<HTMLInputElement>('[data-trail-import]')!,clear=root.querySelector<HTMLButtonElement>('[data-trail-clear]')!,template=root.querySelector<HTMLTemplateElement>('[data-trail-catalog]')!;
 const works=new Map([...template.content.querySelectorAll<HTMLElement>('[data-work-id]')].map(e=>[e.dataset.workId!,e]));
 const home=root.dataset.home==='yes';let active=read();let observer:IntersectionObserver|undefined;
 const frames=new Map<Window,HTMLIFrameElement>();
 window.addEventListener('message',e=>{const f=frames.get(e.source as Window);if(!f||e.origin!=='null'||e.data?.type!=='curio-post-height'||typeof e.data.height!=='number'||!Number.isFinite(e.data.height))return;f.style.height=Math.max(120,Math.min(2400,e.data.height))+'px';});
 const render=()=>{
  observer?.disconnect();frames.clear();list.replaceChildren();root.hidden=home&&!active.length;empty.hidden=!!active.length;clear.hidden=!active.length;
  for(const t of active){
   const p=validPost(t.postUrl)!;const card=make('article','trail-card');const heading=make('h3','trail-heading',t.title);card.append(heading);
   const post=make('div','trail-post');const label=make('span','trail-label','起点の投稿');const summary=make('p','trail-summary',t.summary);const a=make('a','trail-original','Xで元投稿を開く ↗') as HTMLAnchorElement;a.href=p.url;a.target='_blank';a.rel='noopener noreferrer';
   const button=make('button','trail-embed','投稿をここで表示') as HTMLButtonElement;button.type='button';
   const mount=make('div','trail-embed-mount');
   button.addEventListener('click',()=>{
    if(mount.childElementCount){for(const f of mount.querySelectorAll('iframe'))if(f.contentWindow)frames.delete(f.contentWindow);mount.replaceChildren();button.textContent='投稿をここで表示';button.setAttribute('aria-expanded','false');return;}
    const f=document.createElement('iframe');f.title='Xの元投稿';f.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');f.referrerPolicy='no-referrer';f.src='/post-embed.html#'+p.id;f.style.height='220px';mount.append(f);if(f.contentWindow)frames.set(f.contentWindow,f);button.textContent='投稿を閉じる';button.setAttribute('aria-expanded','true');
   });button.setAttribute('aria-expanded','false');post.append(label,summary,button,a,mount);card.append(post);
   const branch=make('section','trail-branches');branch.append(make('h4','','ここから広がったもの'));
   for(const b of t.branches){const item=works.get(b.entryId);if(!item)continue;const row=make('div','trail-branch');row.append(make('p','trail-reason',b.reason),item.cloneNode(true));branch.append(row);}
   if(branch.childElementCount===1)branch.append(make('p','','対応する作品が見つかりません。'));
   card.append(branch);list.append(card);
  }
 };
 input.addEventListener('change',async()=>{const f=input.files?.[0];if(!f)return;try{if(f.size>1500000)throw Error('ファイルが大きすぎます');const next=parse(JSON.parse(await f.text()));const missing=next.flatMap(t=>t.branches).filter(b=>!works.has(b.entryId));if(missing.length)throw Error('未掲載の関連作品があります');localStorage.setItem(key,JSON.stringify({schemaVersion:1,trails:next}));active=next;render();status.textContent=next.length+'件の寄り道を読み込みました。';}catch(e){status.textContent=e instanceof Error?e.message:'読み込みに失敗しました';}finally{input.value='';}});
 clear.addEventListener('click',()=>{try{localStorage.removeItem(key);active=[];render();status.textContent='この端末の寄り道データを消しました。';}catch{status.textContent='削除できませんでした。';}});
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){active=read();render();}});
 render();
}
