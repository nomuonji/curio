// The embed's sandbox has an opaque origin; only accept messages from its known frame.
window.addEventListener('message',e=>{
 if(e.origin!=='null'||e.data?.type!=='curio-post-height'||typeof e.data.height!=='number'||!Number.isFinite(e.data.height))return;
 const frame=[...document.querySelectorAll<HTMLIFrameElement>('.trail-embed-mount iframe')].find(f=>f.contentWindow===e.source);
 if(frame)frame.style.height=Math.max(100,Math.min(2400,e.data.height))+'px';
});
