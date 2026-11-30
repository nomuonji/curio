// The wrapper remains sandboxed; only accept messages from its own known frame.
const mountFrame=(mount:HTMLElement)=>{
 if(mount.querySelector('iframe'))return;
 const src=mount.dataset.embedUrl;
 if(!src||!/^\/post-embed\.html#\d{1,24}$/.test(src))return;
 const frame=document.createElement('iframe');
 frame.title='Xの元投稿';frame.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');
 frame.referrerPolicy='no-referrer';frame.style.height='220px';frame.src=src;
 mount.dataset.embedState='loading';mount.append(frame);
};
const observer='IntersectionObserver' in window?new IntersectionObserver(records=>{
 for(const r of records)if(r.isIntersecting){mountFrame(r.target as HTMLElement);observer?.unobserve(r.target);}
},{rootMargin:'200px'}):null;
for(const mount of document.querySelectorAll<HTMLElement>('[data-embed-url]')){
 if(!mount.querySelector('iframe')){if(observer)observer.observe(mount);else mountFrame(mount);}
}
window.addEventListener('message',e=>{
 if(e.origin!=='null'||e.data?.type!=='curio-post-height'||typeof e.data.height!=='number'||!Number.isFinite(e.data.height))return;
 const frame=[...document.querySelectorAll<HTMLIFrameElement>('.trail-embed-mount iframe')].find(f=>f.contentWindow===e.source);
 if(!frame)return;
 frame.style.height=Math.max(60,Math.min(2400,e.data.height))+'px';
 const mount=frame.parentElement!;
 if(['loading','rendered','failed'].includes(e.data.state))mount.dataset.embedState=e.data.state;
 const retry=mount.parentElement?.querySelector<HTMLButtonElement>('[data-embed-retry]');
 if(retry)retry.hidden=e.data.state!=='failed';
});
for(const button of document.querySelectorAll<HTMLButtonElement>('[data-embed-retry]')){
 button.addEventListener('click',()=>{
  const mount=button.parentElement?.querySelector<HTMLElement>('[data-embed-url]');if(!mount)return;
  button.hidden=true;mount.replaceChildren();mountFrame(mount);
 });
}
