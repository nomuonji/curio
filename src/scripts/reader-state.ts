type State={saved:string[],feedback:Record<string,string[]>,seen:Record<string,string>};
const key='curio.reader.v1';
const blank=():State=>({saved:[],feedback:{},seen:{}});
let state:State=blank();
try{const raw=JSON.parse(localStorage.getItem(key)||'null');if(raw&&Array.isArray(raw.saved)&&raw.feedback&&raw.seen)state=raw;}catch{}
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(state));return true;}catch{return false;}};
function mark(id:string){state.seen[id]=new Date().toISOString();persist();}
const update=()=>{
 document.querySelectorAll<HTMLButtonElement>('[data-save]').forEach(b=>{const on=state.saved.includes(b.dataset.save!);b.hidden=false;b.setAttribute('aria-pressed',String(on));b.textContent=on?'★ 保存済み':'☆ 保存';});
 document.querySelectorAll<HTMLElement>('[data-feedback-panel]').forEach(el=>el.hidden=false);
 document.querySelectorAll<HTMLButtonElement>('[data-feedback]').forEach(b=>b.setAttribute('aria-pressed',String((state.feedback[b.dataset.id!]||[]).includes(b.dataset.feedback!))));
 if(document.querySelector('[data-saved-page]')){let n=0;document.querySelectorAll<HTMLElement>('[data-saved-item]').forEach(el=>{el.hidden=!state.saved.includes(el.dataset.savedItem!);if(!el.hidden)n++;});const empty=document.querySelector<HTMLElement>('[data-saved-empty]');if(empty)empty.hidden=n!==0;const count=document.querySelector<HTMLElement>('[data-saved-count]');if(count)count.textContent=n+'件';}
};
document.addEventListener('click',e=>{
 const t=e.target;if(!(t instanceof Element))return;
 const save=t.closest<HTMLButtonElement>('[data-save]');
 if(save){const id=save.dataset.save!;state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];if(!persist())alert('端末への保存に失敗しました。');update();return;}
 const feedback=t.closest<HTMLButtonElement>('[data-feedback]');
 if(feedback){const id=feedback.dataset.id!,v=feedback.dataset.feedback!,old=state.feedback[id]||[];state.feedback[id]=old.includes(v)?old.filter(x=>x!==v):[...old,v];if(!persist())alert('端末への保存に失敗しました。');update();return;}
 const play=t.closest<HTMLButtonElement>('[data-play-video]');
 if(play){const frame=play.closest<HTMLElement>('[data-video]');const id=frame?.dataset.video;if(!frame||!id||!/^[A-Za-z0-9_-]{11}$/.test(id))return;const iframe=document.createElement('iframe');iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1';iframe.title=play.getAttribute('aria-label')||'YouTube';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.allowFullscreen=true;frame.replaceChildren(iframe);frame.dispatchEvent(new CustomEvent('curio:play',{bubbles:true}));return;}
 const entry=t.closest<HTMLElement>('[data-pick],[data-entry]');if(entry&&t.closest('a'))mark(entry.dataset.pick||entry.dataset.entry!);
});
document.querySelectorAll<HTMLImageElement>('[data-external-image]').forEach(img=>{const fail=()=>{img.hidden=true;const fallback=img.parentElement?.querySelector<HTMLElement>('.media-fallback');if(fallback)fallback.hidden=false;};img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail();});
document.querySelector('[data-export]')?.addEventListener('click',()=>{const data=new Blob([JSON.stringify({schemaVersion:1,exportedAt:new Date().toISOString(),...state},null,2)],{type:'application/json'});const url=URL.createObjectURL(data);const a=document.createElement('a');a.href=url;a.download='curio-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
window.addEventListener('pageshow',update);
update();
