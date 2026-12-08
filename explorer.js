const workTabs=[...document.querySelectorAll('.workbench-tabs [role=tab]')];
function selectCase(index,focus=false){
 workTabs.forEach((tab,i)=>{
  const on=i===index;
  tab.setAttribute('aria-selected',String(on));
  tab.tabIndex=on?0:-1;
  document.getElementById(tab.getAttribute('aria-controls')).hidden=!on;
 });
 if(focus)workTabs[index].focus();
}
workTabs.forEach((tab,index)=>{
 tab.addEventListener('click',()=>selectCase(index));
 tab.addEventListener('keydown',e=>{
  const last=workTabs.length-1;
  const next={ArrowRight:(index+1)%(last+1),ArrowLeft:(index+last)%(last+1),Home:0,End:last}[e.key];
  if(next===undefined)return;
  e.preventDefault();selectCase(next,true);
 });
});

const inlineSimulation=document.getElementById('port-sim');
if(inlineSimulation){
 const values={expected:[2300,3450,4600,5200,3900,2750],critical:[3050,4800,5900,6400,5100,3850]};
 const slider=inlineSimulation.querySelector('#port-capacity');
 const capLabel=inlineSimulation.querySelector('#port-capacity-value');
 const status=inlineSimulation.querySelector('#port-result');
 const plots=[...inlineSimulation.querySelectorAll('.sim-plot li')];
 const chart=inlineSimulation.querySelector('.sim-plot');
 const modes=[...inlineSimulation.querySelectorAll('[data-hero-scenario]')];
 const format=new Intl.NumberFormat('es-CO',{useGrouping:'always'});
 let mode='expected';
 function formatCases(n){return format.format(n);}
 function drawSimulation(){
  const limit=Number(slider.value);
  let over=0;
  const plotHeight=plots[0].querySelector('.plot-cell').clientHeight;
  if(plotHeight)chart.style.setProperty('--threshold-y',plotHeight*limit/7000+'px');
  capLabel.textContent=formatCases(limit)+' casos';
  slider.setAttribute('aria-valuetext',formatCases(limit)+' casos por semana');
  values[mode].forEach((v,index)=>{
   const li=plots[index];
   const flagged=v>limit;
   if(flagged)over++;
   li.style.setProperty('--level',v/70+'%');
   const bar=li.querySelector('.plot-bar');
   bar.classList.toggle('is-over',flagged);
   bar.querySelector('b').textContent=formatCases(v);
   li.setAttribute('aria-label','Semana '+(index+14)+': '+formatCases(v)+' casos'+(flagged?', sobre capacidad':', dentro de capacidad'));
  });
  const output=over+' de 6 semanas';
  const conclusion=over===1?' supera la capacidad.':' superan la capacidad.';
  if(status.textContent!==output+conclusion){
   status.innerHTML='<strong>'+output+'</strong>'+conclusion;
  }
 }
 modes.forEach(b=>b.addEventListener('click',()=>{
  mode=b.dataset.heroScenario;
  modes.forEach(other=>other.setAttribute('aria-pressed',String(other===b)));
  drawSimulation();
 }));
 slider.addEventListener('input',drawSimulation);
 drawSimulation();
 if('ResizeObserver' in window)new ResizeObserver(drawSimulation).observe(plots[0].querySelector('.plot-cell'));
}
