type State={saved:string[],feedback:Record<string,string[]>,feedbackAt:Record<string,Record<string,string>>,seen:Record<string,string>,shown:Record<string,string>,magazineShown:Record<string,string>};
const key='curio.reader.v1';
const blank=():State=>({saved:[],feedback:{},feedbackAt:{},seen:{},shown:{},magazineShown:{}});
let state:State=blank();
const refresh=()=>{try{const raw=JSON.parse(localStorage.getItem(key)||'null');if(raw&&Array.isArray(raw.saved)&&raw.feedback&&raw.seen)state={...blank(),...raw};else if(!raw)state=blank();}catch{}};
refresh();
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state));return true;}catch{return false;}};
function mark(id:string){refresh();state.seen[id]=new Date().toISOString();persist();}
const update=()=>{
 document.querySelectorAll<HTMLButtonElement>('[data-save]').forEach(b=>{const on=state.saved.includes(b.dataset.save!);b.hidden=false;b.setAttribute('aria-pressed',String(on));b.textContent=on?'★ 保存済み':'☆ 保存';});
 document.querySelectorAll<HTMLElement>('[data-feedback-panel]').forEach(el=>el.hidden=false);
 document.querySelectorAll<HTMLButtonElement>('[data-feedback]').forEach(b=>{b.hidden=false;b.setAttribute('aria-pressed',String((state.feedback[b.dataset.id!]||[]).includes(b.dataset.feedback!)));});
 document.querySelectorAll<HTMLElement>('[data-history-item]').forEach(el=>{const id=el.dataset.historyItem!;const opened=state.seen[id]||'',shown=state.shown[id]||'';const date=opened>=shown?opened:shown;el.hidden=!date;const label=el.querySelector<HTMLElement>('[data-history-label]');if(label&&date)label.textContent=(opened>=shown?'開いた':'寄り道便で表示')+' · '+new Date(date).toLocaleString('ja-JP');});
 const history=document.querySelector('[data-history-page]');if(history){const grid=history.querySelector('.history-grid');if(grid){[...grid.querySelectorAll<HTMLElement>('[data-history-item]')].sort((a,b)=>{const stamp=(e:HTMLElement)=>[state.seen[e.dataset.historyItem!]||'',state.shown[e.dataset.historyItem!]||''].sort().at(-1)||'';return stamp(b).localeCompare(stamp(a));}).forEach(el=>grid.append(el));}const empty=history.querySelector<HTMLElement>('[data-history-empty]');if(empty)empty.hidden=!!history.querySelector('[data-history-item]:not([hidden])');}
 if(document.querySelector('[data-saved-page]')){let n=0;document.querySelectorAll<HTMLElement>('[data-saved-item]').forEach(el=>{el.hidden=!state.saved.includes(el.dataset.savedItem!);if(!el.hidden)n++;});const empty=document.querySelector<HTMLElement>('[data-saved-empty]');if(empty)empty.hidden=n!==0;const count=document.querySelector<HTMLElement>('[data-saved-count]');if(count)count.textContent=n+'件';}
};
document.addEventListener('click',e=>{
 const t=e.target;if(!(t instanceof Element))return;
 refresh();
 const random=t.closest<HTMLAnchorElement>('[data-random-urls]');
 if(random&&e instanceof MouseEvent&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0){
  try{
   const urls:unknown=JSON.parse(random.dataset.randomUrls||'[]');
   if(Array.isArray(urls)){
    const valid=urls.filter((u):u is string=>typeof u==='string'&&/^\/p\/[a-z0-9-]+\/$/.test(u));
    const id=(u:string)=>u.slice(3,-1);
    const eligible=valid.filter(u=>!(state.feedback[id(u)]||[]).some(v=>v==='known'||v==='topic'));
    const unseen=eligible.filter(u=>!state.seen[id(u)]&&!state.shown[id(u)]);
    const unopened=eligible.filter(u=>!state.seen[id(u)]);
    const pool=unseen.length?unseen:unopened.length?unopened:eligible;
    if(pool.length){e.preventDefault();location.href=pool[Math.floor(Math.random()*pool.length)];return;}else if(valid.length){e.preventDefault();location.href='/browse/?discovery=exhausted';return;}
   }
  }catch{/* preserve ordinary navigation */}
 }
 const save=t.closest<HTMLButtonElement>('[data-save]');
 if(save){const id=save.dataset.save!;state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];if(!persist())alert('端末への保存に失敗しました。');update();return;}
 const feedback=t.closest<HTMLButtonElement>('[data-feedback]');
 if(feedback){const id=feedback.dataset.id!,v=feedback.dataset.feedback!,old=state.feedback[id]||[];const removing=old.includes(v);state.feedback[id]=removing?old.filter(x=>x!==v):[...old,v];const dates=state.feedbackAt[id]??={};if(removing)delete dates[v];else dates[v]=new Date().toISOString();if(!persist())alert('端末への保存に失敗しました。');update();document.querySelector('[data-discovery]')?.dispatchEvent(new CustomEvent('curio:feedback'));return;}
 const film=t.closest<HTMLButtonElement>('[data-play-film]');
 if(film){const frame=film.closest('.film-frame');const video=frame?.querySelector<HTMLVideoElement>('video[data-film-url]');if(!video||!video.dataset.filmUrl)return;video.src=video.dataset.filmUrl;video.hidden=false;film.hidden=true;video.dispatchEvent(new CustomEvent('curio:play',{bubbles:true}));startFilm(video,film);return;}
 const play=t.closest<HTMLButtonElement>('[data-play-video]');
 if(play){const frame=play.closest<HTMLElement>('[data-video]');const id=frame?.dataset.video;if(!frame||!id||!/^[A-Za-z0-9_-]{11}$/.test(id))return;const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1';iframe.title=play.getAttribute('aria-label')||'YouTube';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allowFullscreen=true;frame.replaceChildren(iframe);frame.dispatchEvent(new CustomEvent('curio:play',{bubbles:true}));return;}
 const entry=t.closest<HTMLElement>('[data-pick],[data-entry]');if(entry&&t.closest('a'))mark(entry.dataset.pick||entry.dataset.entry!);
});
document.querySelectorAll<HTMLImageElement>('[data-external-image]').forEach(img=>{const fail=()=>{const full=img.dataset.fullSrc;if(full){delete img.dataset.fullSrc;if(img.src!==full){img.src=full;return;}}img.hidden=true;if(img.hasAttribute('data-film-poster'))return;const parent=img.parentElement as HTMLAnchorElement|null;const fallback=parent?.querySelector<HTMLElement>('.media-fallback');if(parent?.dataset.imageSource)parent.href=parent.dataset.imageSource;if(fallback)fallback.hidden=false;};img.addEventListener('error',fail);if(img.hasAttribute('src')&&img.complete&&!img.naturalWidth)fail();});
const filmTimers=new WeakMap<HTMLVideoElement,number>();
function clearFilmTimer(video:HTMLVideoElement){const timer=filmTimers.get(video);if(timer!==undefined)window.clearTimeout(timer);filmTimers.delete(video);}
function failFilm(video:HTMLVideoElement){clearFilmTimer(video);video.pause();video.removeAttribute('src');video.load();video.hidden=true;const figure=video.closest('.source-film');const button=figure?.querySelector<HTMLButtonElement>('[data-play-film]');if(button)button.hidden=false;const fallback=figure?.querySelector<HTMLElement>('.film-fallback');if(fallback)fallback.hidden=false;}
function startFilm(video:HTMLVideoElement,button:HTMLButtonElement){clearFilmTimer(video);const fallback=button.closest('.source-film')?.querySelector<HTMLElement>('.film-fallback');if(fallback)fallback.hidden=true;filmTimers.set(video,window.setTimeout(()=>failFilm(video),15000));video.play().catch(()=>{if(video.error)failFilm(video);});}
document.querySelectorAll<HTMLVideoElement>('.source-film video').forEach(video=>{
 const fallback=video.closest('.source-film')?.querySelector<HTMLElement>('.film-fallback');
 video.addEventListener('error',()=>{if(video.hasAttribute('src'))failFilm(video);});
 video.addEventListener('playing',()=>{clearFilmTimer(video);if(fallback)fallback.hidden=true;document.querySelectorAll<HTMLMediaElement>('.source-film video,.source-audio audio').forEach(other=>{if(other!==video)other.pause();});});
});
document.querySelectorAll<HTMLAudioElement>('.source-audio audio').forEach(audio=>{
 const fallback=audio.parentElement?.querySelector<HTMLElement>('.audio-fallback');
 const fail=()=>{if(fallback)fallback.hidden=false;};
 audio.addEventListener('error',fail);if(audio.error)fail();
 audio.addEventListener('playing',()=>{if(fallback)fallback.hidden=true;document.querySelectorAll<HTMLMediaElement>('.source-audio audio,.source-film video').forEach(other=>{if(other!==audio)other.pause();});});
});
document.querySelector('[data-export]')?.addEventListener('click',()=>{refresh();const data=new Blob([JSON.stringify({schemaVersion:1,exportedAt:new Date().toISOString(),...state},null,2)],{type:'application/json'});const url=URL.createObjectURL(data);const a=document.createElement('a');a.href=url;a.download='curio-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
document.addEventListener('curio:shown',e=>{const id=(e as CustomEvent).detail?.id;if(typeof id==='string'){refresh();state.shown[id]=new Date().toISOString();persist();}});
const currentEntry=document.querySelector<HTMLElement>('[data-current-entry]')?.dataset.currentEntry;if(currentEntry)mark(currentEntry);
window.addEventListener('pageshow',()=>{refresh();update();});
window.addEventListener('storage',e=>{if(e.key===key||e.key===null){refresh();update();}});

 // On a new visit, expose unseen works before repeating old magazine cards.
 // Heading exposure is local and distinct from opening a work or station history.
 const front=document.querySelector<HTMLElement>('.home-feed'),archive=document.querySelector<HTMLElement>('.archive-feed'),rest=archive?.querySelector<HTMLElement>('.picks');
 if(front&&archive&&rest){
  const all=[...front.querySelectorAll<HTMLElement>('[data-pick]'),...rest.querySelectorAll<HTMLElement>('[data-pick]')];
  const id=(card:HTMLElement)=>card.dataset.pick!;
  const excluded=(card:HTMLElement)=>(state.feedback[id(card)]||[]).some(v=>v==='known'||v==='topic');
  const stamp=(card:HTMLElement)=>[state.seen[id(card)]||'',state.shown[id(card)]||'',state.magazineShown[id(card)]||''].sort().at(-1)||'';
  if(all.some(card=>excluded(card)||stamp(card))){
   const eligible=all.filter(card=>!excluded(card)).sort((a,b)=>stamp(a).localeCompare(stamp(b)));
   const fresh=eligible.filter(card=>!stamp(card)),old=eligible.filter(card=>stamp(card));
   const selected:HTMLElement[]=[];
   for(const pool of [fresh,old]){
    const media=pool.filter(card=>card.classList.contains('has-media')),brief=pool.filter(card=>!card.classList.contains('has-media'));
    while(selected.length<18&&(media.length||brief.length)){
     if(media.length)selected.push(media.shift()!);
     for(let i=0;i<2&&brief.length&&selected.length<18;i++)selected.push(brief.shift()!);
    }
   }
   const remainder=all.filter(card=>!selected.includes(card));
   front.replaceChildren(...selected);rest.replaceChildren(...remainder);archive.hidden=remainder.length===0;
   const summary=archive.querySelector('summary');if(summary)summary.textContent='ほかの拾いものも見る（'+remainder.length+'件）';
   const empty=document.querySelector<HTMLElement>('[data-magazine-empty]');if(empty)empty.hidden=selected.length>0;
  }
  if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(records=>{
    if(document.visibilityState!=='visible')return;
    const visible=records.filter(record=>record.isIntersecting&&record.intersectionRatio>=.5);
    if(!visible.length)return;
    refresh();const now=new Date().toISOString();
    for(const record of visible){const card=record.target.closest<HTMLElement>('[data-pick]');if(card)state.magazineShown[id(card)]=now;observer.unobserve(record.target);}
    persist();
   },{threshold:.5});
   front.querySelectorAll('h3').forEach(heading=>observer.observe(heading));
  }
 }

update();
