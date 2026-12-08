const filterButtons=[...document.querySelectorAll('[data-archive-filter]')];
const archiveItems=[...document.querySelectorAll('[data-archive-kind]')];
const archiveCount=document.querySelector('#archive-count');
filterButtons.forEach(button=>button.addEventListener('click',()=>{
 const filter=button.dataset.archiveFilter;
 filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 let n=0;
 archiveItems.forEach(item=>{
  const visible=filter==='all'||item.dataset.archiveKind===filter;
  if(!visible){const frame=item.querySelector('iframe');if(frame){frame.remove();const play=item.querySelector('.reel-play');play.hidden=false;}}
  item.hidden=!visible;
  if(visible){item.style.setProperty('--appear-delay',n*32+'ms');n++;}
 });
 archiveCount.textContent=n===1?'1 pieza':n+' piezas';
}));
document.querySelectorAll('.reel-play').forEach(button=>button.addEventListener('click',()=>{
 const screen=button.closest('[data-video]');
 const id=screen.dataset.video;
 if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;
 const frame=document.createElement('iframe');
 frame.title=button.getAttribute('aria-label');
 frame.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1';
 frame.allow='accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen';
 frame.allowFullscreen=true;
 frame.referrerPolicy='strict-origin-when-cross-origin';
 screen.append(frame);
 button.hidden=true;
 frame.focus();
}));
const toolButtons=[...document.querySelectorAll('[data-tool-filter]')];
const toolPanels=[...document.querySelectorAll('[data-tool-panel]')];
toolButtons.forEach(button=>button.addEventListener('click',()=>{
 toolButtons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 toolPanels.forEach(panel=>panel.hidden=panel.dataset.toolPanel!==button.dataset.toolFilter);
}));
document.querySelectorAll('.tool-panel a[href^="#"], .work-caption a[href^="#"]').forEach(a=>a.addEventListener('click',()=>{
 document.querySelector(a.getAttribute('href')+' .case-body')?.setAttribute('open','');
}));
