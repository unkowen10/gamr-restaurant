/* جَمر — scroll engine */
(() => {
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const pins = [...document.querySelectorAll('.pin-wrap')].map(el => ({
    el, stage: el.querySelector('.pin-stage'),
    caps: [...el.querySelectorAll('.cap')],
    ings: [...el.querySelectorAll('.ing')],
    id: el.id
  }));
  const panels = [...document.querySelectorAll('.panel')];
  const menu = document.querySelector('.menu');
  const menuLine = document.querySelector('.flame-line i');
  const bar = document.querySelector('#scrollbar i');
  const nav = document.querySelector('#nav');

  // ingredient start offsets (unit circle) + spin
  pins.forEach(p => p.ings.forEach((ing, i) => {
    const a = (i / p.ings.length) * Math.PI * 2 + 0.35;
    const r = 46 + (i % 3) * 9;
    ing._x = Math.cos(a) * r; ing._y = Math.sin(a) * r;
    ing._rot = (i % 2 ? 1 : -1) * (18 + i * 7);
    ing._d = (i % 4) * 0.05;
  }));

  let vw = innerWidth, vh = innerHeight;
  const resize = () => { vw = innerWidth; vh = innerHeight; };

  function frame() {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - vh;
    bar.style.setProperty('--sp', max > 0 ? clamp(y / max) : 0);
    nav.classList.toggle('solid', y > 40);

    for (const p of pins) {
      const top = p.el.offsetTop;
      const span = p.el.offsetHeight - vh;
      const p0 = span > 0 ? clamp((y - top) / span) : (y >= top ? 1 : 0);
      p.stage.style.setProperty('--p', p0.toFixed(4));

      if (p.caps.length) {
        const n = p.caps.length;
        const idx = Math.min(n - 1, Math.floor(p0 * n * 1.02));
        p.caps.forEach((c, i) => c.classList.toggle('on', i === idx));
      }
      if (p.ings.length) {
        const base = Math.min(vw, 620);
        for (const ing of p.ings) {
          const t = clamp((p0 - ing._d) / 0.55);
          const e = t * t * (3 - 2 * t);
          const spread = (1 - e) * base * 0.62;
          const scale = 1.15 - e * 0.92;
          ing.style.setProperty('--sx', (ing._x / 100 * spread).toFixed(1) + 'px');
          ing.style.setProperty('--sy', (ing._y / 100 * spread).toFixed(1) + 'px');
          ing.style.setProperty('--sc', scale.toFixed(3));
          ing.style.setProperty('--rot', (ing._rot * (1 - e)).toFixed(1) + 'deg');
          ing.style.setProperty('--so', clamp(1 - Math.max(0, t - 0.72) / 0.28).toFixed(3));
        }
      }
    }

    for (const panel of panels) {
      const r = panel.getBoundingClientRect();
      const prog = clamp((vh - r.top) / (vh + r.height));
      panel.style.setProperty('--py', ((prog - 0.5) * -90).toFixed(1));
    }

    if (menu && menuLine) {
      const r = menu.getBoundingClientRect();
      const prog = clamp((vh * 0.85 - r.top) / (r.height * 0.9));
      menuLine.style.setProperty('--mp', prog.toFixed(3));
    }
    requestAnimationFrame(frame);
  }

  // reveals
  const io = new IntersectionObserver(es => {
    for (const e of es) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { threshold: 0.18 });
  document.querySelectorAll('.reveal,.dish,.menu-title,.kicker,.visit-inner').forEach(el => io.observe(el));

  // embers
  const cv = document.querySelector('#embers');
  const ctx = cv.getContext('2d');
  let W, H, parts = [], dpr = Math.min(devicePixelRatio || 1, 2);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const count = () => (innerWidth < 700 ? 34 : 78);

  function size() {
    W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
    cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px';
  }
  function seed() {
    parts = Array.from({ length: count() }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: (Math.random() * 1.7 + 0.5) * dpr,
      vy: -(Math.random() * 0.34 + 0.08) * dpr,
      vx: (Math.random() - 0.5) * 0.22 * dpr,
      a: Math.random() * 0.6 + 0.25, ph: Math.random() * Math.PI * 2
    }));
  }
  function embers() {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y += p.vy; p.x += p.vx + Math.sin((p.y + p.ph * 40) / 90) * 0.16 * dpr;
      if (p.y < -20) { p.y = H + 12; p.x = Math.random() * W; }
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      g.addColorStop(0, `rgba(255,150,70,${p.a})`);
      g.addColorStop(0.45, `rgba(255,90,30,${p.a * 0.42})`);
      g.addColorStop(1, 'rgba(255,60,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 5, 0, 7); ctx.fill();
    }
    if (!reduce) requestAnimationFrame(embers);
  }

  addEventListener('resize', () => { resize(); size(); seed(); }, { passive: true });
  resize(); size(); seed(); embers(); frame();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(frame));
})();
