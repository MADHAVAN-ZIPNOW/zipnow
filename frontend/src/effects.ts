import { useEffect } from 'react';
import { still } from './site';

// Scroll reveals, pointer light on cards and the star field. Runs once, after the page is drawn.
export function useEffects() {
  useEffect(() => {
    const seen = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      seen.unobserve(e.target);
    }), { threshold: 0.08 });
    document.documentElement.classList.add('js');
    document.querySelectorAll('.reveal').forEach(el => seen.observe(el));

    const light = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>('.card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    addEventListener('pointermove', light);
    const stopStars = stars(document.getElementById('stars') as HTMLCanvasElement);
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();

    return () => { seen.disconnect(); removeEventListener('pointermove', light); stopStars(); };
  }, []);
}

function stars(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  const mouse = { x: -999, y: -999 };
  let w = 0, h = 0, frame = 0;
  let list: { x: number; y: number; r: number; vx: number; vy: number; p: number }[] = [];
  const draw = (t: number) => {
    ctx.clearRect(0, 0, w, h);
    for (const s of list) {
      s.x = (s.x + s.vx + w) % w;
      s.y = (s.y + s.vy + h) % h;
      ctx.fillStyle = `rgba(220,226,255,${0.35 + 0.35 * Math.sin(t / 900 + s.p)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, 7);
      ctx.fill();
      const d = Math.hypot(s.x - mouse.x, s.y - mouse.y);
      if (d < 150) {
        ctx.strokeStyle = `rgba(47,150,255,${(1 - d / 150) * 0.5})`;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }
    }
    if (!still()) frame = requestAnimationFrame(draw);
  };
  const reset = () => {
    // phones change height as the address bar hides: only start again when the width changes
    if (canvas.clientWidth === w) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    list = Array.from({ length: Math.min(150, (w * h) / 9000) }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.4 + 0.3,
      vx: (Math.random() - 0.5) * 0.12, vy: (Math.random() - 0.5) * 0.12, p: Math.random() * 7,
    }));
  };
  const move = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
  addEventListener('resize', reset);
  addEventListener('pointermove', move);
  reset();
  draw(0);
  return () => { cancelAnimationFrame(frame); removeEventListener('resize', reset); removeEventListener('pointermove', move); };
}
