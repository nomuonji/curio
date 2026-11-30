// Only the remote X frame gets its own origin; no external script runs in Curio.
const provider='https://platform.twitter.com';
const timers=new WeakMap<HTMLElement,number>();
function state(mount:HTMLElement,value:'loading'|'rendered'|'failed'){
 mount.dataset.embedState=value;
 const status=mount.querySelector<HTMLElement>('.trail-embed-status');
 if(status){status.hidden=value==='rendered';status.textContent=value==='failed'?'Xの投稿を表示できません。元投稿リンクから確認してください。':'Xの投稿を読み込んでいます…';}
 const retry=mount.parentElement?.querySelector<HTMLButtonElement>('[data-embed-retry]');
 if(retry)retry.hidden=value!=='failed';
 if(value!=='loading'){clearTimeout(timers.get(mount));timers.delete(mount);}
 if(value==='failed')mount.querySelector('iframe')?.remove();
}
let serial=0;
const mountFrame=(mount:HTMLElement)=>{
 if(mount.querySelector('iframe'))return;
 const id=mount.dataset.embedUrl;
 if(!id||!/^\d{1,24}$/.test(id))return;
 const frame=document.createElement('iframe');
 frame.id='curio-x-'+(++serial);
 frame.title='Xの元投稿';
 frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
 frame.referrerPolicy='no-referrer';frame.style.height='220px';
 const u=new URL('/embed/Tweet.html',provider);
 u.search=new URLSearchParams({id,dnt:'true',hideThread:'true',hideCard:'false',theme:'light',lang:'ja',origin:location.origin,embedId:frame.id,frame:'false'}).toString();
 frame.src=u.href;
 state(mount,'loading');
 timers.set(mount,window.setTimeout(()=>state(mount,'failed'),15000));
 frame.addEventListener('error',()=>state(mount,'failed'),{once:true});
 mount.append(frame);
};
window.addEventListener('message',e=>{
 if(e.origin!==provider)return;
 const frame=[...document.querySelectorAll<HTMLIFrameElement>('.trail-embed-mount iframe')].find(f=>f.contentWindow===e.source);
 if(!frame)return;
 let data=e.data;
 if(typeof data==='string'){try{data=JSON.parse(data)}catch{return;}}
 const msg=data?.['twttr.embed'];if(!msg)return;
 const mount=frame.parentElement!;
 if(msg.method==='twttr.private.no_results'){state(mount,'failed');return;}
 if(msg.method==='twttr.private.resize'){
  const h=msg.params?.[0]?.height;
  if(typeof h==='number'&&Number.isFinite(h)&&h>0)frame.style.height=Math.max(60,Math.min(2400,h))+'px';
 }
 if(msg.method==='twttr.private.rendered'||msg.method==='twttr.private.results')state(mount,'rendered');
});
const observer='IntersectionObserver' in window?new IntersectionObserver(records=>{
 for(const r of records)if(r.isIntersecting){mountFrame(r.target as HTMLElement);observer?.unobserve(r.target);}
},{rootMargin:'200px'}):null;
for(const mount of document.querySelectorAll<HTMLElement>('[data-embed-url]')){
 if(mount.dataset.embedEager==='yes'||!observer)mountFrame(mount);else observer.observe(mount);
}
for(const button of document.querySelectorAll<HTMLButtonElement>('[data-embed-retry]')){
 button.addEventListener('click',()=>{
  const mount=button.parentElement?.querySelector<HTMLElement>('[data-embed-url]');if(!mount)return;
  mount.querySelector('iframe')?.remove();mountFrame(mount);
 });
}

const root=document.querySelector<HTMLElement>('[data-post-trails]');
if(root){
 const list=root.querySelector<HTMLElement>('[data-trail-list]')!;
 const cards=[...list.querySelectorAll<HTMLElement>('[data-trail-entry]')];
 const include=root.querySelector<HTMLInputElement>('[data-trail-include]')!;
 const empty=root.querySelector<HTMLElement>('[data-trail-empty]')!;
 const reader=()=>{try{return JSON.parse(localStorage.getItem('curio.reader.v1')||'{}')}catch{return {}}};
 const update=()=>{
  const state=reader(),stamp=(c:HTMLElement)=>state.seen?.[c.dataset.trailEntry!]||state.shown?.[c.dataset.trailEntry!]||'';
  cards.sort((a,b)=>(b.dataset.date||'').localeCompare(a.dataset.date||'')||Number(b.dataset.edition)-Number(a.dataset.edition)||Number(!!stamp(a))-Number(!!stamp(b)));
  let shown=0;
  for(const card of cards){
   const excluded=(state.feedback?.[card.dataset.trailEntry!]||[]).some((v:string)=>v==='known'||v==='topic');
   card.hidden=excluded&&!include.checked;
   if(!card.hidden)shown++;
  }
  // Avoid detaching already loaded iframes when no order change is necessary.
  cards.forEach((card,i)=>{if(list.children[i]!==card)list.insertBefore(card,list.children[i]??null);});
  empty.hidden=shown!==0;
  const first=cards.find(c=>!c.hidden)?.querySelector<HTMLElement>('[data-embed-url]');
  if(first)mountFrame(first);
 };
 root.querySelector<HTMLElement>('[data-trail-filter]')!.hidden=false;
 include.addEventListener('change',update);
 root.addEventListener('click',e=>{const t=e.target;if(t instanceof Element&&t.closest('[data-feedback]'))queueMicrotask(update);});
 window.addEventListener('storage',e=>{if(e.key==='curio.reader.v1'||e.key===null)update();});
 window.addEventListener('pageshow',update);
 update();
}
