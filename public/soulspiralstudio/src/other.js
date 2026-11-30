/*
 * The second page ("Other projects"): paper all the way down, with windows cut in it.
 * No live scene here. It fits the type to its bars, opens each thing from a slit as it comes into view,
 * and runs the footage while it is on screen.
 */
import { fitEach } from './fit.js';

const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
if (reduced) html.classList.add('plain');

const fitAll = () => { const min = innerWidth < 820 ? 62 : 50; for (const block of $$('.fit')) fitEach(block, reduced, min); };

// things open as they come into view: from a slit to their full width
const lit = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-lit'); lit.unobserve(e.target); }
}, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

// the footage runs while its window is on screen, unless it was paused by hand
const windows = $$('.window').map((el) => ({ el, video: el.querySelector('video'), pause: el.querySelector('.reel__pause'), paused: false, seen: false }));
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const w = windows.find((x) => x.el === e.target);
    w.seen = e.isIntersecting;
    if (w.seen && !w.paused && !reduced) w.video.play().catch(() => {}); else w.video.pause();
  }
}, { threshold: 0.3 });

for (const w of windows) {
  if (reduced) { w.video.controls = true; w.pause.hidden = true; }
  w.pause.addEventListener('click', () => {
    w.paused = !w.paused;
    w.pause.setAttribute('aria-pressed', String(w.paused));
    w.pause.firstElementChild.textContent = w.paused ? 'Play the footage' : 'Pause the footage';
    if (w.paused) w.video.pause(); else w.video.play().catch(() => {});
  });
  seen.observe(w.el);
}
document.addEventListener('visibilitychange', () => {
  for (const w of windows) { if (document.hidden) w.video.pause(); else if (w.seen && !w.paused && !reduced) w.video.play().catch(() => {}); }
});

async function start() {
  if (document.fonts) await Promise.all([document.fonts.load('850 40px Anybody'), document.fonts.load('500 16px Archivo')]).catch(() => {});
  fitAll();
  html.classList.add('is-ready');
  for (const el of $$('[data-open]')) lit.observe(el);
  let rz = 0;
  addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(fitAll); });
  window.__ready = true;
}
start();
