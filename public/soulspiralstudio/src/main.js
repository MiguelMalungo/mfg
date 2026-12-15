/*
 * The page's one clock. It reads where the page is, how fast it is being rushed and where the hand is;
 * it opens the doors, fits the type to its bars, runs the footage, and hands the rest to the 3D stage.
 *
 * Address switches (for checking): ?nogl = laid flat, no live scene; ?still = no opening move, no easing (for pictures).
 */
import { roomFor, fitTogether, fitEach } from './fit.js';

const html = document.documentElement;
const q = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const saveData = !!(navigator.connection && navigator.connection.saveData);
const STILL = q.has('still');
const canGL = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
const PLAIN = !canGL || reduced || saveData || q.has('nogl');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- type fitted to its bar (see fit.js) ---------- */
function fitAll() {
  // on a phone each gate's facts lie on a sill across the foot of its doors: the doors' words stop above it
  for (const g of gates) { const sill = $('.gate__sill', g.el); if (sill) g.stage.style.setProperty('--sill-h', (sill.offsetParent ? sill.offsetHeight : 0) + 'px'); }
  const done = new Set();
  for (const g of gates) {
    if (g.hero) continue;
    // a gate's words are one line of type cut by its openings: one size and one baseline for all of them
    const blocks = $$('.gate__title', g.el);
    fitTogether(blocks.flatMap((b) => { const r = roomFor(b, PLAIN); return r.lines.map((ln) => ({ ln, ...r })); }));
    for (const b of blocks) { done.add(b); b.classList.add('is-fit'); }
  }
  // on a narrow screen a headline squeezed to the font's limit runs its letters together: stop a little short of it
  const min = innerWidth < 820 ? 62 : 50;
  for (const block of $$('.fit')) if (!done.has(block)) fitEach(block, PLAIN, min);
}

/* ---------- the parts of the page ---------- */
const parts = $$('[data-pose]');
const END = Math.max(...parts.map((p) => +p.dataset.pose));      // the last view: the mark from above
const gates = $$('.gate').map((el) => ({ el, stage: $('.gate__stage', el), video: $('.reel__video', el), hero: el.classList.contains('gate--hero'), open: -1, playing: false, paused: false }));
const where = $('#where');
const hint = $('#hint');
const ring = $('#ring');
let tops = [];
let slitX = 0.58;
const measure = () => {
  tops = parts.map((s) => { const r = s.getBoundingClientRect(); return [r.top + scrollY, r.height]; });
  slitX = (parseFloat(getComputedStyle(gates[0].stage).getPropertyValue('--x1')) || 58) / 100;      // where the studio's own gap is on this screen
};
const partAt = (y) => { let i = 0; for (let k = 0; k < tops.length; k++) if (y >= tops[k][0]) i = k; return i; };
const NAV = (el) => (el.id === 'studio' ? 'studio' : el.id === 'contact' ? 'contact' : el.matches('.gate--hero, .inside--hero') ? '' : 'games');
let shown = -1;
function showPart(i) {
  if (i === shown) return;
  shown = i;
  where.textContent = parts[i].dataset.where;
  const nav = NAV(parts[i]);
  for (const a of $$('[data-nav]')) a.setAttribute('aria-current', String(a.dataset.nav === nav));
}
/* ---------- things open as they come into view ---------- */
const lit = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-lit'); lit.unobserve(e.target); }
}, { threshold: 0.2, rootMargin: '0px 0px -6% 0px' });
for (const el of $$('[data-open]')) lit.observe(el);

/* ---------- links inside the page glide ---------- */
for (const a of $$('a[href^="#"]')) {
  a.addEventListener('click', (e) => {
    const el = $(a.getAttribute('href'));
    if (!el) return;
    e.preventDefault();
    scrollTo({ top: el.id === 'top' ? 0 : el.getBoundingClientRect().top + scrollY + 2, behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.pathname + location.search + a.getAttribute('href'));
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  });
}

/* ---------- the footage ---------- */
function buildReels(data) {
  for (const g of gates) {
    const key = g.el.dataset.reel;
    if (!key || !data[key]) continue;
    const marks = data[key].marks;
    const list = $('.reel__marks', g.el);
    const pause = $('.reel__pause', g.el);
    const buttons = marks.map((m) => {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = m.name;
      b.addEventListener('click', () => { g.video.currentTime = m.t + 0.02; g.paused = false; pause.setAttribute('aria-pressed', 'false'); g.video.play().catch(() => {}); });
      li.append(b);
      list.append(li);
      return b;
    });
    pause.addEventListener('click', () => {
      g.paused = !g.paused;
      pause.setAttribute('aria-pressed', String(g.paused));
      pause.firstElementChild.textContent = g.paused ? 'Play the footage' : 'Pause the footage';
      if (g.paused) g.video.pause(); else g.video.play().catch(() => {});
    });
    g.video.addEventListener('timeupdate', () => {
      const t = g.video.currentTime;
      let k = 0;
      for (let i = 0; i < marks.length; i++) if (t >= marks[i].t - 0.01) k = i;
      const end = k + 1 < marks.length ? marks[k + 1].t : (g.video.duration || data[key].duration);
      buttons.forEach((b, i) => { b.setAttribute('aria-current', String(i === k)); b.style.setProperty('--p', i === k ? clamp((t - marks[k].t) / (end - marks[k].t), 0, 1) : 0); });
    });
  }
}
fetch('assets/video/reels.json').then((r) => (r.ok ? r.json() : {})).then(buildReels).catch(() => {});

// the trailers: a silent loop in the page, the whole film in its own dark room
const loopSeen = new IntersectionObserver((entries) => {
  for (const e of entries) { if (e.isIntersecting && !reduced) e.target.play().catch(() => {}); else e.target.pause(); }
}, { threshold: 0.25 });
for (const v of $$('.trailer__loop')) loopSeen.observe(v);
const cinema = $('#cinema');
const cinemaVideo = $('#cinema-video');
const TRAILERS = { pl: 'assets/video/pl-trailer.mp4', wp: 'assets/video/wp-trailer.mp4', fw: 'assets/video/fw-trailer.mp4', stg: 'assets/video/stg-trailer.mp4' };
let cinemaFrom = null;
for (const b of $$('[data-cinema]')) {
  b.addEventListener('click', () => {
    cinemaFrom = b;
    cinemaVideo.poster = `assets/video/${b.dataset.cinema}-trailer-poster.webp`;
    cinemaVideo.src = TRAILERS[b.dataset.cinema];
    cinema.showModal();
    cinemaVideo.play().catch(() => {});
  });
}
const closeCinema = () => { if (cinema.open) cinema.close(); };
$('#cinema-close').addEventListener('click', closeCinema);
cinema.addEventListener('close', () => { cinemaVideo.pause(); cinemaVideo.removeAttribute('src'); cinemaVideo.load(); cinemaFrom?.focus(); });
cinema.addEventListener('click', (e) => { if (e.target === cinema) closeCinema(); });

/* ---------- the hand ---------- */
const hand = { tx: 0, ty: 0, x: 0, y: 0, lastMove: -10 };
if (!coarse) addEventListener('pointermove', (e) => { hand.tx = (e.clientX / innerWidth) * 2 - 1; hand.ty = (e.clientY / innerHeight) * 2 - 1; hand.lastMove = performance.now() / 1000; }, { passive: true });

/* ---------- start ---------- */
const countEl = $('#loader-count');
let loadGoal = 0, loadShown = 0;
const countTick = () => {
  loadShown += (loadGoal - loadShown) * 0.14;
  countEl.textContent = String(Math.round(loadShown * 100)).padStart(3, '0');
  if (!html.classList.contains('is-ready')) requestAnimationFrame(countTick);
};

async function start() {
  if (PLAIN) html.classList.add('plain');
  if (document.fonts) await Promise.all([document.fonts.load('850 40px Anybody'), document.fonts.load('500 16px Archivo')]).catch(() => {});
  fitAll();
  measure();
  showPart(partAt(scrollY + innerHeight * 0.5));
  if (PLAIN) {
    html.classList.add('is-ready');
    for (const g of gates) if (g.video) g.video.controls = true;
    const onScroll = () => showPart(partAt(scrollY + innerHeight * 0.5));
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', () => { fitAll(); measure(); });
    onScroll();
    window.__ready = true;
    return;
  }
  requestAnimationFrame(countTick);
  const low = coarse || innerWidth < 820 || (navigator.hardwareConcurrency || 8) <= 4;
  let stage = null;
  try {
    const { createStage } = await import('./scene.js');
    stage = await createStage($('#stage'), { low, onProgress: (v) => { loadGoal = Math.max(loadGoal, v * 0.96); } });
  } catch (err) {
    console.error(err);
    if (!q.has('nogl')) location.replace(location.pathname + '?nogl');
    return;
  }
  loadGoal = 1;
  stage.resize(innerWidth, innerHeight);
  const studio = $('#studio'), endLine = $('.end__line'), frameEl = $('.frame');

  const state = { a: 0, b: 0, mix: 1, f: 0, vf: 0, heroOpen: 0, intro: STILL || scrollY > 40 ? 1 : 0, px: 0, py: 0, t: 0, dt: 0.016, still: STILL, presence: 1 };
  let wasDrawn = false, introFrom = null, last = performance.now(), lampCss = '', frames = 0, lastY = scrollY, speed = 0, presence = 1, calm = 0, hintNow = null, modelsAsked = false;
  const INTRO_S = 2.6;

  function tick(now) {
    const dt = clamp((now - last) / 1000, 0.001, 0.05);
    state.rawDt = wasDrawn ? (now - last) / 1000 : 0.016;     // (a frame after a pause says nothing about speed)
    last = now;
    state.t += dt;
    state.dt = dt;
    const y = scrollY, vh = innerHeight;

    // how present you are: hurrying spends it, holding still fills it again
    const v = Math.abs(y - lastY) / dt;
    speed += (v - speed) * (1 - Math.exp(-dt * 10));
    const hurry = clamp(speed / (vh * 2.4), 0, 1);
    presence += (1 - hurry - presence) * (1 - Math.exp(-dt * (1 - hurry < presence ? 7 : 1.5)));
    calm = speed < 24 ? Math.min(1, calm + dt / 2.8) : Math.max(0, calm - dt * 3);
    if (STILL) { presence = 1; calm = 0; }
    state.presence = presence;
    ring.style.strokeDashoffset = ((1 - presence) * 100).toFixed(1);
    const say = y < 40 ? (coarse ? 'Hold still and it opens' : 'Hold still and it opens. Move to carry the light') : presence < 0.6 ? 'Hurrying dims your light' : '';
    if (say !== hintNow) { hintNow = say; if (say) hint.textContent = say; hint.classList.toggle('is-on', !!say); }
    lastY = y;

    // the lantern and the flask are fetched once the page moves (or after a few idle seconds), not with the first picture
    if (!modelsAsked && (y > 24 || state.t > 5)) { modelsAsked = true; stage.vessels.fetchModels(); }

    // which part of the page, and which two views of the place
    const i = partAt(y + vh * 0.5);
    const f = clamp((y + vh * 0.5 - tops[i][0]) / tops[i][1], 0, 1);
    showPart(i);
    const pose = +parts[i].dataset.pose;
    const prev = i > 0 ? +parts[i - 1].dataset.pose : pose;
    state.a = prev;
    state.b = pose;
    state.mix = prev === pose ? 1 : smooth(0.0, pose === END ? 0.55 : 0.3, f);
    state.f = f;
    state.slitX = slitX;
    state.vf = parts[i].classList.contains('inside') ? f : parts[i].classList.contains('gate') ? 0 : 1;
    // at the end: the clear space between the frame and the last words, where the mark is to stand
    if (pose === END) { state.endTop = frameEl.offsetHeight / vh; state.endBottom = clamp(endLine.getBoundingClientRect().top / vh, 0, 1) - 0.012; }

    // the doors
    let covered = false;
    for (const g of gates) {
      const top = g.el.offsetTop, h = g.el.offsetHeight;
      const near = y + vh * 1.5 > top && y < top + h + vh * 0.5;
      if (!near) { if (g.playing) { g.video.pause(); g.playing = false; } continue; }
      const t = clamp((y - top) / (h - vh), 0, 1);
      const open = STILL ? (t > 0.5 ? 1 : 0) : smooth(g.hero ? 0.1 : 0.16, g.hero ? 0.7 : 0.72, t);
      if (Math.abs(presence - (g.pres ?? 1)) > 0.004) { g.pres = presence; g.stage.style.setProperty('--pres', presence.toFixed(3)); }
      if (Math.abs(open - g.open) > 0.0005) { g.open = open; g.stage.style.setProperty('--open', open.toFixed(4)); g.el.classList.toggle('is-open', open > 0.9); }
      if (g.hero) {
        // the slit: shut until the place is drawn, then as wide as you are still
        const born = state.intro < 1 ? smooth(0.04, 0.5, state.intro) : 1;
        g.stage.style.setProperty('--shut', (1 - born).toFixed(3));
        g.stage.style.setProperty('--gape', (born * calm * Math.min(innerWidth * 0.012, 18)).toFixed(1) + 'px');      // (less than the doors' own margin)
        state.heroOpen = open;
      } else if (g.video) {
        const want = y + vh > top && y < top + h && !g.paused && !document.hidden;
        if (want && !g.playing) { g.video.play().catch(() => {}); g.playing = true; }
        if (!want && g.playing) { g.video.pause(); g.playing = false; }
        if (y >= top && y <= top + h - vh) covered = true;      // doors and footage fill the window: the scene behind is not seen
      }
    }
    if (studio.offsetTop <= y && studio.offsetTop + studio.offsetHeight >= y + vh) covered = true;

    if (introFrom !== null && state.intro < 1) state.intro = clamp((now - introFrom) / 1000 / INTRO_S, 0, 1);
    // with no hand on the page, the light wanders by itself
    const idle = coarse || now / 1000 - hand.lastMove > 5;
    const gx = STILL ? hand.tx : idle ? Math.sin(state.t * 0.21) * 0.55 : hand.tx;
    const gy = STILL ? hand.ty : idle ? Math.cos(state.t * 0.17) * 0.35 : hand.ty;
    const k = 1 - Math.exp(-dt * (idle ? 0.9 : 5));
    hand.x += (gx - hand.x) * k;
    hand.y += (gy - hand.y) * k;
    state.px = hand.x;
    state.py = hand.y;

    const draw = (!covered || frames < 4) && !cinema.open && !document.hidden;
    if (draw) {
      const out = stage.frame(state);
      const c = out.lamp;
      if (state.a === 0 && state.b === 0 && gates[0].open < 0.98) gates[0].stage.style.setProperty('--you', ((0.5 - out.lampScreen.y * 0.5) * 100).toFixed(1) + '%');
      const r = Math.round(clamp(Math.pow(c.r, 1 / 2.2), 0.3, 1) * 255), g2 = Math.round(clamp(Math.pow(c.g, 1 / 2.2), 0.26, 1) * 255), b = Math.round(clamp(Math.pow(c.b, 1 / 2.2), 0.16, 1) * 255);
      const css = `${r}, ${g2}, ${b}`;
      if (css !== lampCss) { lampCss = css; html.style.setProperty('--lamp-rgb', css); html.style.setProperty('--lamp', `rgb(${css})`); }
    }
    wasDrawn = draw;
    if (++frames === 3) {
      html.classList.add('is-ready');
      introFrom = performance.now() + (STILL ? -1e7 : 350);
      window.__ready = true;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  let rz = 0;
  addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { stage.resize(innerWidth, innerHeight); fitAll(); measure(); }); });
  new ResizeObserver(measure).observe($('#main'));
  $('#stage').addEventListener('webglcontextlost', (e) => e.preventDefault());
  $('#stage').addEventListener('webglcontextrestored', () => location.reload());

  // for checking: __s.to('#games', 0.5) puts the window half way through that part
  window.__s = { stage, state, hand, gates, to(sel, f = 0) { const el = $(sel); scrollTo(0, el.offsetTop + f * Math.max(1, el.offsetHeight - innerHeight)); return Math.round(scrollY); } };
}
start();
