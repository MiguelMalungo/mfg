/* The second page ("Other projects"): fits the type to its slabs and runs each piece of footage while it is on screen. */
import { fitBars } from './fit.js';

const html = document.documentElement, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const panes = [...document.querySelectorAll('.window')].map((el) => ({ el, video: el.querySelector('video'), pause: el.querySelector('button'), hand: false, seen: false }));
const run = (p) => { if (p.seen && !p.hand && !reduced && !document.hidden) p.video.play().catch(() => {}); else p.video.pause(); };
const io = new IntersectionObserver((es) => { for (const e of es) { const p = panes.find((x) => x.el === e.target); p.seen = e.isIntersecting; run(p); } }, { threshold: 0.3 });
for (const p of panes) {
  if (reduced) { p.video.controls = true; p.pause.hidden = true; }
  p.pause.addEventListener('click', () => { p.hand = !p.hand; p.pause.setAttribute('aria-pressed', p.hand); p.pause.firstElementChild.textContent = p.hand ? 'Play the footage' : 'Pause the footage'; run(p); });
  io.observe(p.el);
}
document.addEventListener('visibilitychange', () => panes.forEach(run));
const laid = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { e.target.classList.add('is-in'); laid.unobserve(e.target); } }, { threshold: 0.12 });

if (document.fonts) await Promise.all([document.fonts.load('850 40px Anybody'), document.fonts.load('500 16px Archivo')]).catch(() => {});
html.classList.add('is-fit'); fitBars();
document.querySelectorAll('.leaf').forEach((l) => laid.observe(l));      // the slabs are laid when the leaf comes into view
let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => fitBars()); });
window.__ready = true;
