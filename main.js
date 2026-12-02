/* جَمر — scroll engine + embers */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav + scrollbar */
  const nav = document.getElementById('nav');
  const bar = document.querySelector('#scrollbar i');

  /* pinned scenes */
  const pins = [...document.querySelectorAll('.pin-wrap')].map(wrap => ({
    wrap, stage: wrap.querySelector('.pin-stage'), beats: wrap.querySelectorAll('.stage-cap').length
  }));

  /* parallax layers */
  const layers = [...document.querySelectorAll('.panel .layer')].map(el => ({
    el, panel: el.closest('.panel'), speed: parseFloat(el.dataset.speed || .3)
  }));

  /* menu flame line */
  const menu = document.getElementById('menu');
  const flame = document.querySelector('.flame-line i');

  let ticking = false;
  function update() {
    ticking = false;
    const y = scrollY, vh = innerHeight;
    nav.classList.toggle('solid', y > 40);
    bar.style.setProperty('--sp', (y / (document.body.scrollHeight - vh)).toFixed(4));

    for (const p of pins) {
      const r = p.wrap.getBoundingClientRect();
      const span = r.height - vh;
      const prog = Math.min(1, Math.max(0, -r.top / span));
      p.stage.style.setProperty('--p', prog.toFixed(4));
      if (p.beats > 1) p.stage.dataset.beat = Math.min(p.beats - 1, Math.floor(prog * p.beats));
    }

    for (const l of layers) {
      const r = l.panel.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) continue;
      const off = (r.top + r.height / 2 - vh / 2) / vh; // -0.5..0.5-ish
      l.el.style.setProperty('--py', (off * l.speed * 220).toFixed(1) + 'px');
    }

    if (menu) {
      const r = menu.getBoundingClientRect();
      const prog = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height * .8)));
      flame.style.setProperty('--mp', prog.toFixed(3));
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();

  /* reveals */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .18 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  /* menu items build themselves */
  const dishes = document.querySelectorAll('.dish');
  dishes.forEach((d, i) => d.style.setProperty('--i', i % 4));
  const io2 = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); }
  }), { threshold: .35 });
  dishes.forEach(d => io2.observe(d));

  /* embers canvas */
  if (reduced) return;
  const cv = document.getElementById('embers'), cx = cv.getContext('2d');
  let W, H, parts = [];
  const N = matchMedia('(max-width:760px)').matches ? 26 : 48;
  function size() { W = cv.width = innerWidth * devicePixelRatio; H = cv.height = innerHeight * devicePixelRatio; }
  size(); addEventListener('resize', size);
  function spawn(p = {}) {
    p.x = Math.random() * W;
    p.y = H + Math.random() * H * .3;
    p.r = (Math.random() * 2.2 + .8) * devicePixelRatio;
    p.vy = (Math.random() * .6 + .25) * devicePixelRatio;
    p.vx = (Math.random() - .5) * .3 * devicePixelRatio;
    p.life = Math.random() * .5 + .5;
    p.hue = Math.random() < .7 ? 24 : 42;
    return p;
  }
  for (let i = 0; i < N; i++) parts.push(spawn({}));
  parts.forEach(p => p.y = Math.random() * H);
  let t = 0;
  (function loop() {
    t += .016;
    cx.clearRect(0, 0, W, H);
    cx.globalCompositeOperation = 'lighter';
    for (const p of parts) {
      p.y -= p.vy; p.x += p.vx + Math.sin(t * 2 + p.y * .01) * .3 * devicePixelRatio;
      p.life -= .0012;
      if (p.y < -20 || p.life <= 0) spawn(p);
      const a = Math.max(0, Math.min(1, p.life)) * (.5 + .5 * Math.sin(t * 6 + p.x));
      cx.beginPath();
      cx.fillStyle = `hsla(${p.hue},95%,60%,${a * .8})`;
      cx.shadowColor = `hsla(${p.hue},95%,55%,${a})`;
      cx.shadowBlur = 12 * devicePixelRatio;
      cx.arc(p.x, p.y, p.r, 0, 7);
      cx.fill();
    }
    requestAnimationFrame(loop);
  })();
})();
