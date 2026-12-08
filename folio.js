(() => {
 const gallery=document.querySelector('#proyectos');
 const filters=[...gallery.querySelectorAll('[data-project-filter]')];
 const cards=[...gallery.querySelectorAll('[data-project-category]')];
 const dialogs=[...gallery.querySelectorAll('.folio-dialog')];
 const count=gallery.querySelector('#project-count');
 let focusFrom=null, active=null;
 function filter(key){
  let size=0;
  for(const el of cards){
   el.hidden=key!=='all'&&el.dataset.projectCategory!==key;
   if(!el.hidden){
    size++;
    el.classList.remove('folio-show');
    void el.offsetWidth;
    el.classList.add('folio-show');
   }
  }
  filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.projectFilter===key)));
  count.textContent=size===1?'1 proyecto':' '+size+' proyectos';
 }
 filters.forEach(b=>b.addEventListener('click',()=>filter(b.dataset.projectFilter)));
 document.querySelectorAll('[data-hero-filter]').forEach(b=>b.addEventListener('click',()=>{
  const k=b.dataset.heroFilter;
  filter(k);
  gallery.scrollIntoView({block:'start'});
  filters.find(t=>t.dataset.projectFilter===k)?.focus({preventScroll:true});
 }));
 function launch(dialog,from){
  if(active===dialog&&dialog.open)return;
  if(active?.open)active.close();
  focusFrom=from||cards.find(c=>c.querySelector('a').hash==='#'+dialog.id&&!c.hidden)?.querySelector('a');
  active=dialog;
  dialog.showModal();
  dialog.scrollTop=0;
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const match=dialogs.find(d=>'#'+d.id===link.hash);
  if(match){
   e.preventDefault();
   launch(match,link);
  }else if(active?.contains(link)){ active.close('navigate'); }
 });
 dialogs.forEach(d=>{
  d.addEventListener('click',e=>{if(e.target===d)d.close();});
  d.addEventListener('close',()=>{
   if(active!==d)return;
   if(d.returnValue!=='navigate')focusFrom?.focus({preventScroll:true});
   d.returnValue='';
   active=null;
  });
 });
 function deepLink(){
  const match=dialogs.find(d=>'#'+d.id===location.hash);
  if(match){gallery.scrollIntoView();launch(match);}
 }
 window.addEventListener('hashchange',deepLink);
 deepLink();
})();
