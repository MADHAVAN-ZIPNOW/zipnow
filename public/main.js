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
