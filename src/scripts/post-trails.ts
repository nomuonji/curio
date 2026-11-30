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
const measuredHeights=new Map<string,number>();
const heightKey=(mount:HTMLElement)=>mount.dataset.embedUrl+':'+Math.round(Math.min(550,mount.clientWidth)/20);
const initialHeight=(mount:HTMLElement)=>{const width=Math.min(550,mount.clientWidth);const desktop=Number(mount.dataset.reserveDesktop)||320,mobile=Number(mount.dataset.reserveMobile)||320;const fraction=Math.max(0,Math.min(1,(width-294)/(550-294)));return measuredHeights.get(heightKey(mount))??Math.round(mobile+(desktop-mobile)*fraction);};
let serial=0;
const mountFrame=(mount:HTMLElement)=>{
 if(mount.querySelector('iframe'))return;
 const id=mount.dataset.embedUrl;
 if(!id||!/^\d{1,24}$/.test(id))return;
 const frame=document.createElement('iframe');
 frame.id='curio-x-'+(++serial);
 frame.title='Xの元投稿';
 frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
 frame.referrerPolicy='no-referrer';frame.style.height=initialHeight(mount)+'px';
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
  if(typeof h==='number'&&Number.isFinite(h)&&h>0){const height=Math.max(60,Math.min(2400,h));frame.style.height=height+'px';measuredHeights.set(heightKey(mount),height);}
 }
 if(msg.method==='twttr.private.rendered'||msg.method==='twttr.private.results')state(mount,'rendered');
});
const observer='IntersectionObserver' in window?new IntersectionObserver(records=>{
 for(const r of records)if(r.isIntersecting){const mount=r.target as HTMLElement;if(!mount.closest('[hidden]')&&mount.dataset.embedState==='pending')mountFrame(mount);}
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
 const mood=root.querySelector<HTMLSelectElement>('[data-trail-mood]')!;
 const moodPanel=root.querySelector<HTMLElement>('[data-trail-mood-panel]')!;
 const moodToggle=root.querySelector<HTMLButtonElement>('[data-trail-mood-toggle]')!;
 const clearMood=root.querySelector<HTMLButtonElement>('[data-trail-clear-mood]')!;
 const emptyMessage=root.querySelector<HTMLElement>('[data-trail-empty-message]')!;
 const matchesMood=(c:HTMLElement)=>{const media=c.dataset.trailMedia??'text';switch(mood.value){case 'watch':return ['gallery','youtube','film','audio'].includes(media);case 'read':return ['text','quote'].includes(media)&&c.dataset.trailDemo!=='yes';case 'play':return c.dataset.trailDemo==='yes'||['mechanism','avatar','rhythm','monkey','mapgen4','dopa','pattern','fireflies'].includes(media);case 'fun':return c.dataset.trailFun==='yes';default:return true;}};
 const controls=root.querySelector<HTMLElement>('[data-trail-controls]')!;
 const position=root.querySelector<HTMLElement>('[data-trail-position]')!;
 const next=root.querySelector<HTMLButtonElement>('[data-trail-next]')!;
 const prev=root.querySelector<HTMLButtonElement>('[data-trail-prev]')!;
 const pause=root.querySelector<HTMLButtonElement>('[data-trail-pause]')!;
 const mode=root.querySelector<HTMLButtonElement>('[data-trail-mode]')!;
 const status=root.querySelector<HTMLElement>('[data-trail-status]')!;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const reader=()=>{try{return JSON.parse(localStorage.getItem('curio.reader.v1')||'{}')}catch{return {}}};
 let sequential=root.dataset.trailHome==='yes',paused=motion.matches,queue:HTMLElement[]=[],index=0,elapsed=0,last=performance.now();
 let interacting=false,focused=false;
 try{const stored=localStorage.getItem('curio.trail.mode');if(stored&&root.dataset.trailHome==='yes')sequential=stored==='stream';if(localStorage.getItem('curio.trail.paused')==='1')paused=true;}catch{}
 const reset=()=>{elapsed=0;last=performance.now();};
 const stopMedia=(card:HTMLElement)=>{card.dispatchEvent(new CustomEvent('curio:stop'));card.querySelectorAll('audio,video').forEach(m=>(m as HTMLMediaElement).pause());for(const frame of card.querySelectorAll<HTMLElement>('[data-video]')){if(!frame.querySelector('iframe'))continue;const b=document.createElement('button');b.type='button';b.setAttribute('data-play-video','');b.textContent='▶ 動画を再生';frame.replaceChildren(b);}};
 const unloadEmbed=(mount:HTMLElement)=>{clearTimeout(timers.get(mount));timers.delete(mount);mount.querySelector('iframe')?.remove();mount.dataset.embedState='pending';const s=mount.querySelector<HTMLElement>('.trail-embed-status');if(s){s.hidden=false;s.textContent='Xの投稿を読み込んでいます…';}const retry=mount.parentElement?.querySelector<HTMLButtonElement>('[data-embed-retry]');if(retry)retry.hidden=true;};
 const duration=()=>{
  const card=queue[index];const type=card?.dataset.trailMedia||'text';const text=card?.querySelector('.trail-teaser')?.textContent?.length||0;
  const bounds:Record<string,[number,number]>={text:[16000,32000],quote:[16000,28000],gallery:[24000,45000],mechanism:[26000,50000],avatar:[24000,45000],rhythm:[24000,45000],monkey:[24000,45000],mapgen4:[26000,55000],dopa:[26000,55000],pattern:[26000,50000],fireflies:[26000,50000],audio:[26000,55000],youtube:[26000,55000],film:[26000,55000]};
  const [min,max]=bounds[type]??bounds.text;return Math.min(max,min+text*75);
 };
 const record=()=>{const card=queue[index];if(!card||document.hidden)return;const h=card.querySelector('.trail-post')?.getBoundingClientRect();if(h&&h.top<innerHeight&&h.bottom>0)root.dispatchEvent(new CustomEvent('curio:shown',{bubbles:true,detail:{id:card.dataset.trailEntry}}));};
 const render=()=>{
  const active=queue[index];root.dataset.trailLayout=sequential?'stream':'list';
  for(const card of cards){
   const hidden=!queue.includes(card)||(sequential&&card!==active);
   if(hidden&&!card.hidden){stopMedia(card);card.querySelectorAll<HTMLElement>('[data-embed-url]').forEach(unloadEmbed);}
   card.hidden=hidden;card.inert=hidden;
  }
  if(active){const mount=active.querySelector<HTMLElement>('[data-embed-url]');if(mount&&mount.dataset.embedState!=='failed')mountFrame(mount);}
  empty.hidden=queue.length>0;emptyMessage.textContent=mood.value==='all'?'新しい候補はすべて除外されています。':'この気分で表示できる記事がありません。';clearMood.hidden=mood.value==='all';moodToggle.textContent=mood.value==='all'?'気分':(mood.selectedOptions[0]?.textContent??'気分');position.textContent=sequential?(queue.length?index+1:0)+' / '+queue.length:queue.length+'件';
  prev.hidden=next.hidden=pause.hidden=!sequential;
  prev.disabled=index<=0;next.disabled=index>=queue.length-1;
  mode.textContent=sequential?'一覧で読む':'順に流す';mode.setAttribute('aria-pressed',String(!sequential));
  pause.textContent=paused?'自動再生':'一時停止';pause.setAttribute('aria-pressed',String(paused));
  status.textContent=!queue.length?'候補なし':!sequential?'新しい順':index===queue.length-1?'最後の投稿':paused?'停止中':focused||interacting?'操作中は待ちます':'約'+Math.ceil((duration()-elapsed)/1000)+'秒で次へ';
 };
 const update=(keep=true)=>{
  const old=keep?queue[index]:undefined,state=reader(),stamp=(c:HTMLElement)=>state.seen?.[c.dataset.trailEntry!]||state.shown?.[c.dataset.trailEntry!]||'';
  cards.sort((a,b)=>(b.dataset.date||'').localeCompare(a.dataset.date||'')||Number(b.dataset.edition)-Number(a.dataset.edition)||Number(!!stamp(a))-Number(!!stamp(b))||a.dataset.trailEntry!.localeCompare(b.dataset.trailEntry!));
  queue=cards.filter(c=>matchesMood(c)&&(include.checked||!(state.feedback?.[c.dataset.trailEntry!]||[]).some((v:string)=>v==='known'||v==='topic')));
  index=Math.max(0,queue.indexOf(old!));
  if(!sequential)cards.forEach((card,i)=>{if(list.children[i]!==card)list.insertBefore(card,list.children[i]??null);});
  reset();render();
 };
 const step=(direction:number,manual=false)=>{const n=index+direction;if(n<0||n>=queue.length)return;index=n;reset();render();if(manual&&root.getBoundingClientRect().top<0)controls.scrollIntoView({block:'start',behavior:'instant'});record();};
 root.querySelector<HTMLElement>('[data-trail-filter]')!.hidden=false;
 controls.hidden=false;
 // Hidden cards never trigger a third-party load; visible cards load via the existing observer.
 update(false);
 controls.dataset.trailReady='yes';
 include.addEventListener('change',()=>update(false));
 moodToggle.addEventListener('click',()=>{moodPanel.hidden=!moodPanel.hidden;moodToggle.setAttribute('aria-expanded',String(!moodPanel.hidden));});
 mood.addEventListener('change',()=>update(false));
 clearMood.addEventListener('click',()=>{mood.value='all';update(false);moodToggle.focus();});
 next.addEventListener('click',()=>step(1,true));prev.addEventListener('click',()=>step(-1,true));
 pause.addEventListener('click',()=>{paused=!paused;try{localStorage.setItem('curio.trail.paused',paused?'1':'0');}catch{}reset();render();});
 mode.addEventListener('click',()=>{sequential=!sequential;try{localStorage.setItem('curio.trail.mode',sequential?'stream':'list');}catch{}update();});
 root.addEventListener('click',e=>{const t=e.target;if(t instanceof Element&&t.closest('[data-feedback]'))queueMicrotask(()=>update());});
 root.addEventListener('curio:play',()=>{paused=true;reset();render();});
 root.addEventListener('play',e=>{if(e.target instanceof HTMLMediaElement){paused=true;reset();render();}},true);
 list.addEventListener('pointerdown',()=>{interacting=true;reset();});window.addEventListener('pointerup',()=>{interacting=false;reset();});window.addEventListener('pointercancel',()=>{interacting=false;reset();});
 list.addEventListener('focusin',()=>{focused=true;reset();});list.addEventListener('focusout',e=>{if(!(e.relatedTarget instanceof Node)||!list.contains(e.relatedTarget)){focused=false;reset();}});
 window.addEventListener('storage',e=>{if(e.key==='curio.reader.v1'||e.key===null)update();});
 window.addEventListener('pageshow',()=>update());
 motion.addEventListener('change',()=>{if(motion.matches){paused=true;reset();render();}});
 document.addEventListener('visibilitychange',reset);
 let recorded='';
 window.setInterval(()=>{
  const now=performance.now(),card=queue[index],header=card?.querySelector('.trail-post')?.getBoundingClientRect();
  const visible=!!header&&header.top<innerHeight&&header.bottom>0&&!document.hidden;
  const readingStart=visible&&header!.top>=-32;
  const frameActive=card?.contains(document.activeElement)&&document.activeElement instanceof HTMLIFrameElement;
  if(sequential&&visible&&card?.dataset.trailEntry!==recorded){recorded=card?.dataset.trailEntry||'';record();}
  // Network latency must not consume the reader's viewing time. A failed embed still has a readable editorial fallback.
  const embedState=card?.querySelector<HTMLElement>('[data-embed-url]')?.dataset.embedState;
  const loading=embedState==='pending'||embedState==='loading';
  const canAdvance=readingStart&&!focused&&!interacting&&!frameActive&&!loading&&moodPanel.hidden;
  if(sequential&&!paused&&canAdvance&&index<queue.length-1){elapsed+=Math.min(now-last,500);if(elapsed>=duration())step(1);}
  last=now;
  if(sequential&&!paused&&index<queue.length-1)status.textContent=loading?'元投稿を読み込み中':canAdvance?'約'+Math.ceil(Math.max(0,duration()-elapsed)/1000)+'秒で次へ':'操作中・画面外では待ちます';
 },250);
}
