(() => {
  const canvas = document.querySelector('#signal-field');
  const toggle = document.querySelector('#motion-toggle');
  const ctx = canvas?.getContext('2d', { alpha: true });
  if (!ctx || !toggle) return;

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let stored;
  try { stored = localStorage.getItem('gene-motion'); } catch {}
  let paused = stored ? stored === 'paused' : preference.matches;
  let width, height, frame = 0, last = 0, elapsed = 0;
  let x = 0, y = 0, aimX = 0, aimY = 0, visible = true;
  const figure = canvas.closest('.signal-figure');
  const background = document.querySelector('#background-field');
  const bg = background?.getContext('2d');
  let bw=0, bh=0, points=[], nextBackdrop=0;
  const random=(i,k)=>{
    const val=Math.sin((i+1)*127.1+k*311.7)*43758.5453;
    return val-Math.floor(val);
  };
  function sizeBackdrop(){
    if (!bg) return;
    bw=background.clientWidth; bh=background.clientHeight;
    const dpr=Math.min(devicePixelRatio||1,1.5);
    background.width=Math.round(bw*dpr); background.height=Math.round(bh*dpr);
    bg.setTransform(dpr,0,0,dpr,0,0);
    const cols=bw<600?5:9, rows=bw<600?8:7;
    points=Array.from({length:cols*rows},(_,i)=>({
      u:((i%cols)+.11+random(i,1)*.78)/cols,
      v:(Math.floor(i/cols)+.11+random(i,2)*.78)/rows,
      a:random(i,3)*7, amp:(bw<600?12:20)+random(i,4)*(bw<600?24:38)
    }));
    drawBackdrop();
  }
  function drawBackdrop(){
    if(!bg||!bw) return;
    bg.clearRect(0,0,bw,bh);
    const spread=Math.max(105,Math.min(210,bw/5.5));
    const point=points.map(p=>({
      x:p.u*bw+Math.sin(elapsed*.87+p.a)*p.amp,
      y:p.v*bh+Math.cos(elapsed*.64+p.a)*p.amp*.72,
      alpha:.23+.77*Math.pow(Math.abs(p.u*2-1),.98)
    }));
    for(let i=0;i<point.length;i++){
      const a=point[i];
      for(let j=i+1;j<point.length;j++){
        const b=point[j], d=Math.hypot(a.x-b.x,a.y-b.y);
        if(d>spread) continue;
        const opacity=(1-d/spread)*(a.alpha+b.alpha)*.25;
        bg.beginPath();bg.moveTo(a.x,a.y);bg.lineTo(b.x,b.y);
        bg.lineWidth=1;bg.strokeStyle='rgba(45,45,45,'+opacity+')';bg.stroke();
        if (!paused && (i*13+j*7)%17===0 && a.alpha+b.alpha>1.1) {
          const progress=(elapsed*.30+(i+j)*.171)%1;
          const fade=Math.sin(Math.PI*progress)*(1-d/spread);
          if(fade>.06){
            bg.beginPath();
            bg.arc(a.x+(b.x-a.x)*progress,a.y+(b.y-a.y)*progress,1.8,0,Math.PI*2);
            bg.fillStyle='rgba(160,65,45,'+(fade*.56)+')';bg.fill();
          }
        }
        const c=point[j+1];
        if((i+j)%4===0&&c&&Math.hypot(c.x-a.x,c.y-a.y)<spread&&Math.hypot(c.x-b.x,c.y-b.y)<spread){
          bg.lineTo(c.x,c.y);bg.closePath();bg.fillStyle='rgba(54,54,54,'+(opacity*.27)+')';bg.fill();
        }
      }
      bg.beginPath();bg.arc(a.x,a.y,1.35,0,Math.PI*2);
      bg.fillStyle='rgba(48,48,48,'+(a.alpha*.33)+')';bg.fill();
    }
  }
  const bars = [.64,.95,.78,1.53,1.33,2.03,2.5];
  const layout = bars.map((h, i) => ({ x: i * .83 - 2.5, z: i % 3 === 0 ? .45 : 0, h }));
  const trail = [[-3.05,.31,1.3],[-2.08,.65,1.26],[-1.2,.49,1.3],[-.28,1.11,1.25],[.59,1.03,1.25],[1.56,1.91,1.2],[2.65,2.25,1.14],[3.09,2.56,1.13]];
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
    sizeBackdrop();
  }
  function draw() {
    if (!width || !height) return;
    ctx.clearRect(0, 0, width, height);
    const yaw = .46 + x * .24 + Math.sin(elapsed * .7) * .064;
    const floor = .52 + y * .12;
    const cs = Math.cos(yaw), sn = Math.sin(yaw), cp = Math.cos(floor), sp = Math.sin(floor);
    const unit = Math.min(width / 7.6, height / 4.65);
    function proj(X,Y,Z) {
      const xx = cs * X - sn * Z, zz = sn * X + cs * Z;
      const yy = cp * Y - sp * zz, d = sp * Y + cp * zz;
      const f = 13 / (13 - d);
      return [width * .51 + xx * f * unit, height * .53 - yy * f * unit];
    }
    function path(points, fill, stroke, lw = 1) {
      ctx.beginPath();
      points.forEach((v,i) => i ? ctx.lineTo(...proj(...v)) : ctx.moveTo(...proj(...v)));
      if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
    }
    path([[-3.5,-.14,-2.24],[3.25,-.14,-2.24],[3.25,-.14,2.14],[-3.5,-.14,2.14]],'#f7f7f7','#dcdcdc');
    for (let q=-3.25; q<=3.26; q+=.5) path([[q,-.13,-2.24],[q,-.13,2.14]],null,'#dfdfdf',.8);
    for (let q=-2.0; q<=2.1; q+=.5) path([[-3.5,-.13,q],[3.25,-.13,q]],null,'#dfdfdf',.8);
    for (let i=0; i<layout.length; i++) {
      const {x: u, z, h: base} = layout[i];
      const h=base + Math.sin(elapsed * 1.05 + i * .62) * .045, a=u-.29, b=u+.29, c=z-.36, d=z+.36;
      path([[a,0,d],[b,0,d],[b,h,d],[a,h,d]],i===6?'#303030':'#e2e2e2','#b9b9b9',.85);
      path([[b,0,d],[b,0,c],[b,h,c],[b,h,d]],i===6?'#121212':'#c6c6c6','#b9b9b9',.85);
      path([[a,h,d],[b,h,d],[b,h,c],[a,h,c]],i===6?'#646464':'#f2f2f2','#b9b9b9',.85);
    }
    ctx.lineJoin='round';ctx.lineCap='round';
    path(trail,null,'#fff',5.5);
    path(trail,null,'#181818',2.6);
    const highlight = paused ? 5 : Math.floor(elapsed * 1.3) % trail.length;
    for (let i=0; i<trail.length; i++){
      const coords = proj(...trail[i]);
      ctx.beginPath();ctx.arc(...coords,i===highlight?4.8:3,0,Math.PI*2);
      ctx.fillStyle=i===highlight?'#181818':'#fff';ctx.fill();
      ctx.lineWidth=1.7;ctx.strokeStyle='#181818';ctx.stroke();
    }
  }
  function animate(now) {
    frame = 0;
    if (paused || document.hidden) return;
    if (!last) last=now;
    if (now-last >= 30) {
      elapsed += Math.min(60,now-last)/1000; last=now;
      x += (aimX-x)*.105; y += (aimY-y)*.105;
      if (visible) draw();
      if (now >= nextBackdrop) { drawBackdrop(); nextBackdrop=now+32; }
    }
    frame = requestAnimationFrame(animate);
  }
  figure.addEventListener('pointermove',e=>{
    if (paused || e.pointerType === 'touch') return;
    const r=figure.getBoundingClientRect();
    aimX=2*(e.clientX-r.left)/r.width-1;
    aimY=2*(e.clientY-r.top)/r.height-1;
  },{passive:true});
  figure.addEventListener('pointerleave',()=>{aimX=0;aimY=0;},{passive:true});
  function syncLoop() {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
  }
  function syncMode() {
    document.documentElement.classList.toggle('motion-off', paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.title = paused ? 'Reanudar animaciones' : 'Pausar animaciones';
    toggle.setAttribute('aria-label',toggle.title);
    draw();
    drawBackdrop();
    syncLoop();
  }
  toggle.addEventListener('click', () => {
    paused = !paused;
    stored = paused ? 'paused' : 'running';
    try { localStorage.setItem('gene-motion', stored); } catch {}
    syncMode();
  });
  preference.addEventListener('change', e => {
    if (stored) return;
    paused = e.matches;
    syncMode();
  });
  document.addEventListener('visibilitychange', syncLoop);
  window.addEventListener('resize', resize, { passive:true });
  resize();
  toggle.hidden = false;
  syncMode();

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; syncLoop(); }).observe(figure);
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        reveal.unobserve(entry.target);
        if (!paused) entry.target.classList.add('motion-enter');
      }
    }, { threshold: .18 });
    for (const el of document.querySelectorAll('.folio-sectionhead, .folio-card, .archive-head, .brandhead, .agency-entry, .brandgrid > div, .portrait-intro, .journeygrid article, .toolkit, .end')) {
      reveal.observe(el);
    }
  }
  for (const link of document.querySelectorAll('.skill-routes a')) {
    link.addEventListener('click', () => {
      const target = document.querySelector(link.hash);
      const panel = target?.querySelector('details');
      if (panel) panel.open = true;
    });
  }
})();
