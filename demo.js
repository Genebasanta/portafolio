const root=document.querySelector('#demo');
const buttons=[...document.querySelectorAll('[data-mode]')];
const fmt=new Intl.NumberFormat('es-CO');
const samples={
 clear:{comment:'Compré el producto de la promoción A, pero el código no funciona.',label:'Sin etiqueta',status:'Error',why:'El mensaje identifica la promoción A y el calendario ficticio confirma que está vigente. Corresponde corregir la etiqueta.'},
 unclear:{comment:'No me aparece el beneficio. ¿Me ayudan?',label:'Promoción A',status:'Revisar',why:'La frase no identifica la promoción. No se recomienda una etiqueta nueva sin más información.'},
 valid:{comment:'¿Hasta cuándo puedo usar el código de la promoción A?',label:'Promoción A',status:'Correcto',why:'El comentario coincide con la etiqueta oficial y la vigencia del calendario ficticio.'}
};
function render(mode){
 if(mode==='forecast'){
  root.innerHTML='<p>Cambia de escenario o ajusta la capacidad para ver qué semanas ficticias requieren atención.</p><div class="switch scenario" aria-label="Escenario de demanda" role="group"><button type="button" data-scenario="expected" aria-pressed="true">Esperado</button><button type="button" data-scenario="critical" aria-pressed="false">Crítico</button></div><div class="democontrol"><label for="capacity">Capacidad semanal</label><input type="range" id="capacity" min="1000" max="6000" step="100" value="4000"><span id="threshold"></span></div><ul class="weeklist" id="weeks"></ul><p class="demostatus" id="forecast-status" aria-live="polite"></p>';
  const input=root.querySelector('#capacity');
  root.closest('.lab').dataset.current='forecast';
  let scenario='expected';
  const scenarioButtons=[...root.querySelectorAll('[data-scenario]')];
  const update=()=>{
   const capacity=Number(input.value);
   const cases=scenario==='expected'?[2600,4200,5100]:[3700,4800,5900];
   root.querySelector('#threshold').textContent=fmt.format(capacity)+' casos';
   const over=cases.filter(n=>n>capacity).length;
   const list=root.querySelector('#weeks');
   if(!list.children.length) list.innerHTML=cases.map((n,i)=>'<li><b>Semana '+(i+1)+'</b><span class="casevolume"></span><div class="meter" aria-hidden="true"><i class="meterfill"></i><i class="metercap"></i></div><small></small></li>').join('');
   cases.forEach((n,i)=>{const item=list.children[i];item.classList.toggle('over',n>capacity);item.style.setProperty('--cap',capacity/60+'%');item.style.setProperty('--volume',n/60+'%');item.querySelector('.casevolume').textContent=fmt.format(n)+' casos';item.querySelector('small').textContent=n>capacity?'Sobre capacidad':'Dentro de capacidad';});
   root.querySelector('#forecast-status').textContent=over===1?'1 de 3 semanas supera la capacidad.':over+' de 3 semanas superan la capacidad.';
  };
  scenarioButtons.forEach(b=>b.addEventListener('click',()=>{scenario=b.dataset.scenario;scenarioButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));update();}));
  input.addEventListener('input',update);update();
 }else{
  root.closest('.lab').dataset.current='audit';
  root.innerHTML='<p>Selecciona un comentario ficticio y compara la decisión con el criterio aplicado.</p><div class="democontrol"><label for="audit-case">Ejemplo</label><select id="audit-case"><option value="clear">Promoción clara sin etiqueta</option><option value="unclear">Comentario ambiguo</option><option value="valid">Etiqueta y comentario coinciden</option></select></div><div class="auditsample" id="audit-result" aria-live="polite"></div>';
  const select=root.querySelector('#audit-case');
  const update=()=>{const s=samples[select.value];root.querySelector('#audit-result').innerHTML='<p>«'+s.comment+'»</p><p>Etiqueta recibida: '+s.label+'</p><p class="demostatus">'+s.status+'</p><p>'+s.why+'</p>';};
  select.addEventListener('change',update);update();
 }
}
buttons.forEach(b=>b.addEventListener('click',()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render(b.dataset.mode);}));
document.querySelectorAll('[data-focus-demo]').forEach(a=>a.addEventListener('click',()=>{const b=buttons.find(x=>x.dataset.mode===a.dataset.focusDemo);if(b)b.click();}));
render('forecast');
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const visible=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('entered');visible.unobserve(target);}
 }),{threshold:.16});
 document.querySelectorAll('.feature,.lab,.profile').forEach(element=>visible.observe(element));
}
