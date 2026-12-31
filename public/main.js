const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

$$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

const menu = $('.menu');
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', $('.top nav').classList.toggle('open'));
});

// Fade sections in as they arrive; count the numbers up once.
function countUp(el) {
  const end = +el.dataset.count, suffix = el.dataset.suffix || '', t0 = performance.now();
  const step = t => {
    const p = Math.max(0, Math.min(1, (t - t0) / 1200));
    el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
const seen = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  if (!still) $$('[data-count]', e.target).forEach(countUp);
  seen.unobserve(e.target);
}), { threshold: 0.12 });
$$('.reveal').forEach(el => seen.observe(el));

// Light follows the pointer across cards.
$$('.card').forEach(card => card.addEventListener('pointermove', e => {
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', `${e.clientX - r.left}px`);
  card.style.setProperty('--my', `${e.clientY - r.top}px`);
}));

// Gallery: open a picture full size; click anywhere or press Esc to close.
const zoom = $('#zoom');
if (zoom) {
  $$('[data-zoom]').forEach(b => b.addEventListener('click', () => {
    const img = $('img', zoom);
    img.src = b.dataset.zoom;
    img.alt = $('img', b).alt;
    zoom.showModal();
  }));
  zoom.addEventListener('click', () => zoom.close());
}

// Terminal typing.
const term = $('[data-type]');
if (term && !still) {
  const text = term.textContent;
  term.textContent = '';
  const watch = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    watch.disconnect();
    let i = 0;
    const tick = setInterval(() => {
      term.textContent = text.slice(0, ++i);
      if (i >= text.length) clearInterval(tick);
    }, 22);
  });
  watch.observe(term);
}

function fit(canvas) {
  const dpr = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

// Background: drifting stars that link into a small network near the pointer.
(() => {
  const canvas = $('#stars');
  let view, stars, mouse = { x: -999, y: -999 };
  const reset = () => {
    view = fit(canvas);
    stars = Array.from({ length: Math.min(150, (view.w * view.h) / 9000) }, () => ({
      x: Math.random() * view.w, y: Math.random() * view.h, r: Math.random() * 1.4 + .3,
      vx: (Math.random() - .5) * .12, vy: (Math.random() - .5) * .12, p: Math.random() * 7,
    }));
  };
  const draw = t => {
    const { ctx, w, h } = view;
    ctx.clearRect(0, 0, w, h);
    for (const s of stars) {
      s.x = (s.x + s.vx + w) % w;
      s.y = (s.y + s.vy + h) % h;
      ctx.fillStyle = `rgba(220,226,255,${.35 + .35 * Math.sin(t / 900 + s.p)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 7);
      ctx.fill();
      const d = Math.hypot(s.x - mouse.x, s.y - mouse.y);
      if (d < 150) {
        ctx.strokeStyle = `rgba(47,150,255,${(1 - d / 150) * .5})`;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
    if (!still) requestAnimationFrame(draw);
  };
  addEventListener('resize', () => { reset(); if (still) draw(0); });
  addEventListener('pointermove', e => { mouse = { x: e.clientX, y: e.clientY }; });
  reset();
  draw(0);
})();

// Quantum page: a qubit's state turning on the Bloch sphere.
(() => {
  const canvas = $('#bloch');
  if (!canvas) return;
  let view = fit(canvas);
  addEventListener('resize', () => { view = fit(canvas); if (still) draw(1500); });
  function draw(t) {
    const { ctx, w, h } = view, R = Math.min(w, h) * .38, cx = w / 2, cy = h / 2;
    const spin = t / 4000, tilt = .35;
    const project = (x, y, z) => {
      const X = x * Math.cos(spin) - y * Math.sin(spin), Y = x * Math.sin(spin) + y * Math.cos(spin);
      return [cx + X * R, cy - (z * Math.cos(tilt) - Y * Math.sin(tilt)) * R];
    };
    const path = (fn, style, width = 1) => {
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let i = 0; i <= 90; i++) ctx.lineTo(...project(...fn(i / 90 * Math.PI * 2)));
      ctx.stroke();
    };
    ctx.clearRect(0, 0, w, h);
    path(a => [Math.cos(a), Math.sin(a), 0], 'rgba(41,216,240,.55)');
    path(a => [Math.cos(a), 0, Math.sin(a)], 'rgba(160,170,255,.28)');
    path(a => [0, Math.cos(a), Math.sin(a)], 'rgba(160,170,255,.28)');
    ctx.strokeStyle = 'rgba(160,170,255,.35)';
    ctx.beginPath();
    ctx.moveTo(...project(0, 0, -1));
    ctx.lineTo(...project(0, 0, 1));
    ctx.stroke();
    const theta = 1.1 + .55 * Math.sin(t / 1700), phi = t / 1100;
    const tip = project(Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), Math.cos(theta));
    ctx.strokeStyle = '#FFB55C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(...tip);
    ctx.stroke();
    ctx.fillStyle = '#FFB55C';
    ctx.shadowColor = '#FFB55C';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(...tip, 7, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#F3F4FF';
    ctx.font = '15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    const top = project(0, 0, 1), bottom = project(0, 0, -1);
    ctx.fillText('|0⟩', top[0], top[1] - 12);
    ctx.fillText('|1⟩', bottom[0], bottom[1] + 24);
    if (!still) requestAnimationFrame(draw);
  }
  draw(still ? 1500 : 0);
})();
