(() => {
  const canvas = document.querySelector('#signal-field');
  const toggle = document.querySelector('#motion-toggle');
  const ctx = canvas?.getContext('2d', { alpha: true });
  if (!ctx || !toggle) return;

  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let stored;
  try { stored = localStorage.getItem('gene-motion'); } catch {}
  let paused = stored ? stored === 'paused' : preference.matches;
  let width, height, points, glow, spread;
  let elapsed = 0, last = 0, frame = 0;
  const fractions = (i, n) => {
    const v = Math.sin((i + 1) * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 1.6);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const columns = width < 650 ? 5 : 9;
    const rows = width < 650 ? 9 : 7;
    points = Array.from({ length: columns * rows }, (_, i) => {
      const u = ((i % columns) + .08 + fractions(i, 1) * .86) / columns;
      const v = (Math.floor(i / columns) + .05 + fractions(i, 2) * .9) / rows;
      const edge = Math.pow(Math.abs(u * 2 - 1), 1.45);
      return { x: u * width, y: v * height, phase: fractions(i, 3) * 7,
        amp: 13 + fractions(i, 4) * 43, speed: .32 + fractions(i, 5) * .29,
        alpha: .33 + edge * .62, radius: .8 + fractions(i, 6) * 1.35 };
    });
    spread = Math.min(width < 650 ? 155 : 228, Math.max(125, width / 6.15));
    glow = ctx.createRadialGradient(width * .1, height * .32, 5, width * .1, height * .32, Math.max(width * .68,height * .78));
    glow.addColorStop(0, 'rgba(22,43,78,.27)');
    glow.addColorStop(.64, 'rgba(16,27,52,.13)');
    glow.addColorStop(1, 'rgba(12,19,35,0)');
    draw();
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    const active = points.map(p => ({
      ...p,
      px: p.x + Math.sin(elapsed * p.speed + p.phase) * p.amp,
      py: p.y + Math.cos(elapsed * p.speed * .84 + p.phase) * p.amp
    }));
    ctx.lineWidth = 1.15;
    for (let i = 0; i < active.length; i++) {
      const a = active[i];
      for (let j = i + 1; j < active.length; j++) {
        const b = active[j];
        const dx = a.px - b.px, dy = a.py - b.py;
        if (Math.abs(dx) > spread || Math.abs(dy) > spread) continue;
        const distance = Math.hypot(dx, dy);
        if (distance > spread) continue;
        const ink = (1 - distance / spread) * (a.alpha + b.alpha) * .58;
        ctx.strokeStyle = 'rgba(101,151,230,' + ink + ')';
        ctx.beginPath();
        ctx.moveTo(a.px, a.py);
        ctx.lineTo(b.px, b.py);
        ctx.stroke();
        const c = active[j + 1];
        if ((i + j) % 4 === 0 && c && Math.hypot(c.px-a.px,c.py-a.py)<spread && Math.hypot(c.px-b.px,c.py-b.py)<spread) {
          ctx.fillStyle = 'rgba(38,85,175,' + ink * .21 + ')';
          ctx.beginPath();
          ctx.moveTo(a.px,a.py);
          ctx.lineTo(b.px,b.py);
          ctx.lineTo(c.px,c.py);
          ctx.fill();
        }
      }
      ctx.beginPath();
      ctx.fillStyle = 'rgba(120,171,242,' + a.alpha * .83 + ')';
      ctx.arc(a.px, a.py, a.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function animate(now) {
    frame = 0;
    if (paused || document.hidden) return;
    if (!last) last = now;
    if (now - last >= 23) {
      elapsed += Math.min(70, now - last) / 1000;
      last = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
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
