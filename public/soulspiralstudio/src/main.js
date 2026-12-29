/*
 * The page. Scrolling walks a road: out of The Pearl's footage, up over the whole road (the menu), down to each
 * door and through it into that game's footage, and at the end up again until the road is the studio's mark.
 * The footage are ordinary videos lying behind the live place; the place has holes in it. See ../../DESIGN.md.
 */
import { GAMES } from './games.js';
import { fitBars } from './fit.js';
import { outline, middle } from './shapes.js';

const html = document.documentElement, $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const Q = new URLSearchParams(location.search), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const films = $$('.film'), leaves = $$('.leaf'), sections = $$('.game'), canvas = $('#world'), menu = $('#games'), studio = $('#studio'), rim = $('#rim');
const hasGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
const plain = calm || Q.has('plain') || !hasGL();
if (plain) html.classList.add('plain');
// the live place's own files are asked for at once, side by side, so that the road is there when somebody scrolls straight away
else for (const u of ['vendor/three/build/three.core.min.js', 'vendor/three/build/three.module.min.js', 'vendor/three/min/loaders/GLTFLoader.js', 'src/world.js', 'src/flight.js', 'src/doors.js', 'src/board.js', 'src/roll.js']) document.head.append(Object.assign(document.createElement('link'), { rel: 'modulepreload', href: u }));

const N = GAMES.length, kOf = (id) => GAMES.findIndex((g) => g.id === id);
let W = 1, H = 1, vh = 1, aspect = 1, area = [0, 0, 1, 1], L = null, world = null, flight = null, cover = [], cur = scrollY, busy = false, hot = -1, inFilm = -1;
const small = () => innerWidth <= 820;

/* ------------------------------------------------------------------ the lie of the page, measured */
function measure() {
  vh = innerHeight; W = html.clientWidth; H = canvas.clientHeight || innerHeight - $('.frame').offsetHeight; aspect = W / H;
  fitBars();
  for (const l of leaves) { l.style.setProperty('--leaf-h', l.offsetHeight + 'px'); const w = $('.words', l); l.parentElement.style.setProperty('--lead', (w.offsetTop - 5) + 'px'); }
  const top = (el) => el.getBoundingClientRect().top + scrollY, hold = sections.map((s) => top($('.game__hold', s))), sec = sections.map(top), end0 = hold[0] + $('.game__hold', sections[0]).offsetHeight;
  const m0 = top(menu), m1 = m0 + menu.offsetHeight, st = top(studio);
  L = { hold, sec, out: end0 - 0.62 * vh, map0: m0 - (small() ? 0.35 : 0.25) * vh, map1: m1 - 1.2 * vh, menu: m0, studio: st, end: document.documentElement.scrollHeight - vh,
    from: sec.map((y, k) => (k < 1 ? 0 : k === 1 ? m1 - 0.05 * vh : y - 0.8 * vh)), door: hold.map((y) => y - 0.3 * vh), play: leaves.map((l) => top(l) + $('.words', l).offsetTop) };
  L.from.push(st - 0.8 * vh);
  const side = $('.menu__side'), g = side.offsetLeft; area = small() ? [10, 14, W - 10, top(side) - m0 - (vh - H) - 18] : [g + side.offsetWidth + g, 26, W - g, H - 26];      // what the list leaves free for the map
  // the mark stands above the last words; where the window is too short for both, it is whole a little earlier and the words then slide over it
  const said = top($('.end__say')) - (vh - H); L.free = (said - L.end) / H; L.done = L.end; if (small() && L.free < 0.36) { L.free = 0.46; L.done = Math.min(L.end, said - L.free * H); }
}
/** Where to stand to have game k's footage and its leaf before you. */
const placeOf = (k) => (k === 0 ? 0 : Math.round(small() ? Math.max(L.hold[k] + 0.1 * H, L.play[k] - innerHeight + 12) : L.hold[k] + 0.62 * H));

/* ------------------------------------------------------------------ the footage */
const by = { hand: false };          // paused by hand
const prime = (k) => { const f = films[k]; if (f && f.preload === 'none') { f.preload = 'auto'; f.load(); } };
const run = (k) => { const f = films[k]; if (!f || by.hand || calm) return; prime(k); if (f.paused) f.play().catch(() => {}); };
let shown = -2;
function show(k, rect) {
  if (k !== shown) { films.forEach((f, i) => { f.classList.toggle('is-on', i === k); if (i !== k && !f.classList.contains('is-front')) { f.pause(); } }); shown = k; }
  if (k < 0) return;
  run(k); films[k].style.transform = rect ? `translate(${rect.x.toFixed(1)}px,${rect.y.toFixed(1)}px) scale(${rect.s.toFixed(4)})` : '';
}
const bar = $('#reelbar'), list = $('#scenes'), pause = $('#pause'); let barOf = -1;
function reelbar(k) {
  if (k === barOf) { if (k >= 0) marks(k); return; }
  barOf = k; bar.hidden = k < 0; if (k < 0) return;
  list.replaceChildren(...GAMES[k].scenes.map(([name, at]) => { const li = document.createElement('li'), b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.addEventListener('click', () => { films[k].currentTime = at + 0.02; run(k); }); li.append(b); return li; }));
}
function marks(k) {
  const s = GAMES[k].scenes, f = films[k], t = f.currentTime, end = f.duration || 1;
  [...list.children].forEach((li, i) => { const a = s[i][1], b = s[i + 1] ? s[i + 1][1] : end, on = t >= a && t < b, el = li.firstChild; el.style.setProperty('--p', on ? ((t - a) / (b - a)).toFixed(3) : 0); if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); });
}
pause.addEventListener('click', () => { by.hand = !by.hand; pause.setAttribute('aria-pressed', by.hand); pause.firstElementChild.textContent = by.hand ? 'Play the footage' : 'Pause the footage'; if (by.hand) films.forEach((f) => f.pause()); });

/* ------------------------------------------------------------------ the trailers */
const cinema = $('#cinema'), cv = $('#cinema-video'); let from = null;
for (const b of $$('[data-cinema]')) b.addEventListener('click', () => { from = b; cv.poster = `assets/video/${b.dataset.cinema}-trailer-poster.webp`; cv.src = `assets/video/${b.dataset.cinema}-trailer.mp4`; cinema.showModal(); cv.play().catch(() => {}); });
$('#cinema-close').addEventListener('click', () => cinema.close());
cinema.addEventListener('click', (e) => { if (e.target === cinema) cinema.close(); });
cinema.addEventListener('close', () => { cv.pause(); cv.removeAttribute('src'); cv.load(); from?.focus(); });
const loops = new IntersectionObserver((es) => { for (const e of es) { const v = e.target.firstElementChild; if (e.isIntersecting && !calm) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause(); } }, { rootMargin: '10% 0px' });
for (const b of $$('.trail')) loops.observe(b);

/* ------------------------------------------------------------------ jumping into a game: its shape opens from the middle */
const norm = GAMES.map((_, k) => { const m = middle(k), s = 2 / Math.max(m.w, m.h); return outline(k).map(([x, y]) => [(x - m.x) * s, (y - m.y) * s]); });
const path = (k, s, dx, dy, more = 0) => { const h = H / 2, g = s * h + more; return `path("M${norm[k].map(([x, y]) => `${(W / 2 + x * g + dx * h).toFixed(1)} ${(h - y * g - dy * h).toFixed(1)}`).join('L')}Z")`; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), ready = (f, ms) => Promise.race([wait(ms), new Promise((r) => { if (f.readyState >= 3) r(); else f.addEventListener('canplay', r, { once: true }); })]);
const each = (ms, fn) => new Promise((done) => { const t0 = performance.now(); const go = (n) => { const u = clamp((n - t0) / ms); fn(u); if (u < 1) requestAnimationFrame(go); else done(); }; requestAnimationFrame(go); });
const name = (k) => $('.name', leaves[k]).getAttribute('aria-label');

async function enter(k, { quick = false } = {}) {
  if (busy) return; busy = true;
  if (!quick && !(inFilm === k)) {
    const f = films[k]; prime(k); await ready(f, 900); f.style.transform = ''; f.classList.add('is-front'); run(k);
    rim.style.background = GAMES[k].colour; rim.style.visibility = 'visible';
    const c = cover[k] || { s: 3, x: 0, y: 0 };
    await each(980, (u) => { const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2, s = c.s * 1.05 * Math.pow(0.02, 1 - e); f.style.clipPath = path(k, s, c.x * e, c.y * e); rim.style.clipPath = path(k, s, c.x * e, c.y * e, 9 + 34 * e); });
  }
  go(placeOf(k)); films[k].classList.remove('is-front'); films[k].style.clipPath = ''; rim.style.visibility = 'hidden';
  busy = false; history.replaceState(null, '', location.pathname + location.search + (k ? '#' + GAMES[k].id : ''));      // the whole path, because the published page has a <base>
  const h = $('.name', leaves[k]); h.tabIndex = -1; h.focus({ preventScroll: true });
}
/** Straight to a place on the page behind a sheet of paper, instead of flying through every game on the way. */
async function sheet(name) {
  const to = placeNamed[name]; if (busy || !to) return; busy = true; rim.style.background = getComputedStyle(html).backgroundColor; rim.style.visibility = 'visible';
  const R = Math.hypot(W, H) / 2 + 4; await each(420, (u) => { rim.style.clipPath = `circle(${(R * u * u).toFixed(1)}px at 50% 50%)`; });
  go(Math.round(to())); await wait(60); await each(420, (u) => { rim.style.clipPath = `circle(${(R * (1 - u) * (1 - u)).toFixed(1)}px at 50% 50%)`; });
  rim.style.visibility = 'hidden'; busy = false; history.replaceState(null, '', location.pathname + location.search + '#' + name);
}
const go = (y) => { scrollTo({ top: y, behavior: 'instant' }); cur = scrollY; if (!plain) frame(performance.now(), true); };

/* ------------------------------------------------------------------ the pearl: it rolls out over the map and stops at a game that can be played */
const roll = $('#roll'), say = $('#roll-say'), pearl = $('#pearl'), SAY = say.textContent, open = GAMES.map((g, k) => ($('a.play', leaves[k]) ? k : -1)).filter((k) => k >= 0);
let last = 0, rolling = null, throwing = null, heat = () => {};
roll.addEventListener('click', async () => {
  if (busy) return; let k; do k = open[Math.floor(Math.random() * open.length)]; while (k === last || k === 0); last = k; prime(k);
  if (calm) { say.textContent = name(k); await wait(700); sections[k].scrollIntoView(); say.textContent = SAY; return; }
  if (plain || !throwing) {                         // no map to roll over: it rolls along its own slab
    pearl.classList.add('is-rolling'); await wait(1300); say.textContent = name(k); await wait(600); sections[k].scrollIntoView(); pearl.classList.remove('is-rolling'); say.textContent = SAY; return;
  }
  busy = true; heat(-1); roll.classList.add('is-away');
  if (small()) { scrollTo({ top: L.menu, behavior: 'smooth' }); await wait(520); }      // on a phone the map stands above the list
  say.textContent = 'Rolling'; await wait(120);
  if (throwing.start(k)) {
    rolling = { u: 0, k }; await each(throwing.seconds * 1000, (u) => { rolling.u = u; }); say.textContent = name(k); heat(k); await wait(720);
  }
  busy = false; await enter(k); throwing.stop(); rolling = null; heat(-1); roll.classList.remove('is-away'); say.textContent = SAY;
});

/* ------------------------------------------------------------------ links that move about the page */
const OLD = { 'the-one-pearl': 'the-pearl', 'the-ember': 'the-wild-pendulum', 'the-lantern': 'the-fourth-way', 'the-vessel': 'shadow-to-gold' }, placeNamed = { games: () => L.menu + (small() ? 0 : 2), studio: () => L.studio + 0.75 * vh, contact: () => L.end, top: () => 0 };
if (!plain) {
  addEventListener('click', (e) => {
    const a = e.target.closest?.('a[data-go], a[data-to], a.skip'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault();
    if (a.dataset.go) enter(+a.dataset.go); else sheet(a.dataset.to || 'games');
  });
  heat = (k) => { hot = k; $$('.row').forEach((r, i) => r.classList.toggle('is-hot', i === k)); $$('.pin').forEach((r, i) => r.classList.toggle('is-hot', i === k)); if (k >= 0) prime(k); };
  for (const el of $$('.row, .pin')) { const k = +el.dataset.go, on = () => { if (!busy) heat(k); }, off = () => { if (!busy) heat(-1); }; el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off); el.addEventListener('focus', on); el.addEventListener('blur', off); }
  canvas.addEventListener('pointermove', (e) => { if (busy) return; const k = onMap ? doorAt(e.clientX, e.clientY - canvas.offsetTop) : -1; if (k !== hot) heat(k); canvas.style.cursor = k >= 0 ? 'pointer' : ''; });
  canvas.addEventListener('pointerleave', () => { if (!busy) heat(-1); });
  canvas.addEventListener('click', (e) => { const k = onMap ? doorAt(e.clientX, e.clientY - canvas.offsetTop) : -1; if (k >= 0) enter(k); });
}

/* ------------------------------------------------------------------ the live place */
let onMap = false, spots = [];
const doorAt = (x, y) => { let best = -1, d = 1; spots.forEach((s, k) => { const q = Math.hypot((x - s.x) / s.rx, (y - s.y) / s.ry); if (q < d) { d = q; best = k; } }); return best; };
let P = null;
const spot = (v) => { P.copy(v).project(world.camera); return [(P.x + 1) / 2 * W, (1 - P.y) / 2 * H]; };
const corner = (d, x, y) => { P.set(x, y, 0).applyMatrix4(d.hole.matrixWorld).project(world.camera); return [(P.x + 1) / 2 * W, (1 - P.y) / 2 * H]; };
function boxOf(k) {
  const d = world.doors[k], m = d.mid; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const [x, y] = corner(d, m.x + i * m.w / 2, m.y + j * m.h / 2); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, x1, y0, y1 };
}
/** The film lies behind the opening and keeps its size with it, until both fill the window. */
function rectOf(k) {
  const b = boxOf(k), s = Math.min(1, Math.max((b.x1 - b.x0) / W, (b.y1 - b.y0) / H) * 1.03), put = (mid, full) => clamp(mid - (full * s) / 2, Math.min(0, full - full * s), Math.max(0, full - full * s));
  // The Pearl's upright film has its picture in the upper half, over still water: the ring takes the film along by its upper edge, so that the picture stays in it
  if (!k && films[0].videoHeight > films[0].videoWidth) { const y = Math.max(0, b.y0 - (b.y1 - b.y0) * 0.015); return s >= 1 && !y ? null : { s, x: put((b.x0 + b.x1) / 2, W), y }; }
  return s >= 1 ? null : { s, x: put((b.x0 + b.x1) / 2, W), y: put((b.y0 + b.y1) / 2, H) };
}

let stir = GAMES.map(() => 0), sway = 0, wantSway = 0, t0 = performance.now(), before = t0, slow = 0, was = 0, settled = false, dpr = 1, full = 1, sheetFilm = null;
addEventListener('pointermove', (e) => { wantSway = (e.clientX / innerWidth) * 2 - 1; }, { passive: true });

/** What there is to see at y: a view of the place, the film behind it, and whether we are inside a game. */
function sight(y, t) {
  const F = flight;
  for (let k = 0; k < N; k++) if (y >= (k ? L.door[k] : -1e9) && y < (k ? L.from[k + 1] : L.out)) return { inside: k };
  if (y < L.map0) { const u = (y - L.out) / (L.map0 - L.out), v = F.between(F.walk(0, 1 - smooth(u, 0, 0.6) * 0.86, t, 44, 2.4), F.map(sway, stir, t), clamp((u - 0.44) / 0.56)); v.open = 0.3 + 0.7 * smooth(u, 0.12, 0.6); return { v, film: v.holes[0] > 0 ? 0 : -1, map: u > 0.97 }; }
  if (y < L.map1) return { v: F.map(sway + (y - (L.map0 + L.map1) / 2) / (L.map1 - L.map0) * 0.5, stir, t), film: -1, map: true };
  if (y < L.from[1]) { const u = (y - L.map1) / (L.from[1] - L.map1); return { v: F.between(F.walk(1, 0, t), F.map(sway + 0.25, stir, t), 1 - u), film: -1, map: u < 0.1 }; }
  for (let k = 1; k < N; k++) if (y < L.door[k]) {
    const a = L.from[k], hold = k > 1 ? 0.4 * vh : 0, v = F.walk(k, clamp((y - a - hold) / (L.door[k] - a - hold)), t); let film = v.holes[k] > 0 ? k : -1;
    if (k > 1) { const e = clamp((y - a) / (0.55 * vh)); if (e < 1) { v.exit = opening(k, e); film = k - 1; } }
    return { v, film, rect: film === k };
  }
  const a = L.from[N], v = F.rise(clamp((y - a) / (L.done - a)), t, L.free), e = clamp((y - a) / (0.55 * vh)); if (e < 1) v.exit = opening(0, e);
  return { v, film: e < 1 ? N - 1 : -1, end: y > L.done - 0.35 * vh };
}
const opening = (k, e) => { const c = cover[k], g = Math.pow(0.03, 1 - smooth(e) * 0.6 - e * 0.4); return { k, open: c.s * 1.05 * g, x: c.x * e, y: c.y * e }; };

const signs = $$('.sign'); let sign = -2;
function frame(now, once) {
  if (!once) requestAnimationFrame(frame);
  const dt = Math.min((now - before) / 1000, 0.1); if (!once) before = now;
  const y = clamp(scrollY, 0, L.end); cur += (y - cur) * (1 - Math.exp(-dt * 11)); if (Math.abs(y - cur) < 0.4 || once) cur = y;
  const t = (now - t0) / 1000; sway += (wantSway - sway) * (1 - Math.exp(-dt * 3)); stir = stir.map((s, i) => s + ((i === hot ? 1 : 0) - s) * (1 - Math.exp(-dt * 7)));
  // the leaves come in when their place is reached
  leaves.forEach((l, k) => { if (!l.classList.contains('is-in')) { const r = l.getBoundingClientRect(); if (r.top < innerHeight * 0.86 && r.bottom > 0) l.classList.add('is-in'); } });
  const s = world ? sight(cur, t) : { inside: cur < L.out ? 0 : near(cur) };
  inFilm = s.inside ?? -1; onMap = !!s.map;
  html.classList.toggle('sees-world', !!s.v); html.classList.toggle('sees-map', onMap); html.classList.toggle('sees-end', !!s.end);
  const here = s.inside ?? (cur > L.from[1] && cur < L.from[N] ? L.from.findIndex((a, k) => cur < (L.from[k + 1] ?? 1e9)) : -1);
  if (here !== sign) { sign = here; signs.forEach((a, i) => { if (i === here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }
  reelbar(busy ? -1 : inFilm);
  if (!s.v) { show(s.inside); if (sheetFilm && !sheetFilm.paused) sheetFilm.pause(); if (world && s.inside < N - 1 && films[s.inside].currentTime > 1.5) prime(s.inside + 1); return; }
  if (cinema.open || document.hidden) return;
  if (sheetFilm && sheetFilm.paused && !calm) sheetFilm.play().catch(() => {});
  if (rolling && throwing) { const [x, z] = throwing.step(rolling.u); s.v.rolling = true; stir.forEach((_, i) => { const p = world.doors[i].g.position, d = Math.hypot(p.x - x, p.z - z); if (i && d < 26) stir[i] = Math.max(stir[i], 1 - d / 26); }); }      // the doors it passes feel it
  world.draw(s.v);
  show(s.film, s.rect || (s.film === 0 && s.v.holes[0] > 0) ? rectOf(s.film) : null);
  if (onMap) {
    spots = world.doors.map((d) => { const b = boxOf(d.k), p = d.g.position; const [px, py] = spot(P.clone().set(p.x + Math.sin(d.g.rotation.y) * d.pin + Math.cos(d.g.rotation.y) * d.tag, 0, p.z + Math.cos(d.g.rotation.y) * d.pin - Math.sin(d.g.rotation.y) * d.tag)); return { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2, rx: Math.max(46, (b.x1 - b.x0) * 1.1), ry: Math.max(46, (b.y1 - b.y0) * 0.95), px, py }; });
    $$('.pin').forEach((el, k) => { el.style.transform = `translate(${spots[k].px.toFixed(1)}px,${spots[k].py.toFixed(1)}px) translate(-50%,10px)`; });
  }
  if (s.end) { const [x, y2] = spot(s.v.here); $('#here').style.transform = `translate(${x.toFixed(1)}px,${y2.toFixed(1)}px) translate(-12px,-38px)`; }
  // on a slow machine the place is drawn a little smaller; where that does not help (a phone saving its battery shows 30 pictures a second whatever is drawn) it goes back to full size and stays there
  if (!once && !settled) {
    slow = slow * 0.93 + dt * 1000 * 0.07;
    if (slow > 27 && now - sized > 1500) { if (was && slow > was * 0.88) { dpr = full; settled = true; resize(); } else if (dpr > 0.8) { was = slow; dpr *= 0.82; resize(); } else settled = true; }
  }
}
const near = (y) => { let k = 0; for (let i = 0; i < N; i++) if (y > L.sec[i] - vh * 0.5) k = i; return k; };
let sized = 0;
function resize() { if (!world) return; sized = performance.now(); slow = 16; world.size(W, H, dpr); flight.size(W, H, area); cover = GAMES.map((_, k) => { const f = flight.fits[k], m = middle(k), big = Math.max(m.w, m.h), s = big / (2 * f.h); return { s, x: -((f.x - m.x) * 2 / big) * s, y: -((f.y - m.y) * 2 / big) * s }; }); }

async function raise() {
  const files = GAMES.map((g) => fetch(`assets/models/d${g.door}${small() ? 's' : ''}.glb`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null));
  const [THREE, { GLTFLoader }, { createWorld }, { makeFlight }, R] = await Promise.all([import('three'), import('three/addons/loaders/GLTFLoader.js'), import('./world.js'), import('./flight.js'), import('./roll.js')]);
  const j = (u) => fetch(u).then((r) => r.json()), [mark, letters, walker] = await Promise.all([j('assets/data/mark.json'), j('assets/data/letters.json'), new GLTFLoader().loadAsync('assets/models/walker.glb')]);
  const v = sheetFilm = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'auto', src: small() ? 'assets/video/sheet-s.mp4' : 'assets/video/sheet.mp4' }); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none;z-index:-1'; document.body.append(v);
  P = new THREE.Vector3(); const w = await createWorld({ canvas, atlas: v, data: { mark, letters }, models: { walker }, files, phone: small() });
  const area = W * H, top = small() ? 1.7e6 : 4.2e6; dpr = Q.get('dpr') ? +Q.get('dpr') : Math.min(devicePixelRatio || 1, small() ? 2 : 1.75, Math.sqrt(top / area));
  full = dpr; world = w; flight = makeFlight(w); resize(); await w.parts.put(0); w.draw(flight.walk(0, 0.4, 0)); html.classList.add('is-live'); window.__w = w;
  throwing = R.makeRoll(w);
  for (let k = 1; k < N; k++) { await wait(30); await w.parts.put(k); }
  window.__ready = true;
}

/* ------------------------------------------------------------------ begin */
async function begin() {
  if (document.fonts) await Promise.race([wait(2500), Promise.all([document.fonts.load('850 40px Anybody'), document.fonts.load('500 16px Archivo')]).catch(() => {})]);
  html.classList.add('is-fit'); measure(); measure();
  const hash = decodeURIComponent(location.hash.slice(1)), k = kOf(OLD[hash] ?? hash);
  let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { const w0 = W, rel = L ? inFilm : -1; measure(); resize(); if (!plain && rel > 0 && w0 !== W) go(placeOf(rel)); }); });
  if (plain) {
    const io = new IntersectionObserver((es) => { for (const e of es) { const f = e.target; if (e.isIntersecting && !calm && !by.hand) { prime(films.indexOf(f)); f.play().catch(() => {}); } else f.pause(); } }, { threshold: 0.25 });
    for (const f of films) { if (calm) { f.controls = true; f.autoplay = false; f.pause(); } io.observe(f); }
    leaves.forEach((l) => l.classList.add('is-in')); if (k >= 0) sections[k].scrollIntoView(); window.__ready = true; return;
  }
  if ('scrollRestoration' in history && hash) history.scrollRestoration = 'manual';
  // a link from outside: the browser goes to the name by itself as well, up to the end of loading, and lands short of the place; so ours is said again until a hand moves the page
  const place = k > 0 ? () => placeOf(k) : placeNamed[hash];
  if (place) {
    let mine = true; for (const w of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(w, () => { mine = false; }, { once: true, passive: true });
    const there = () => { if (mine && !busy) go(Math.round(place())); }; there();
    if (document.readyState !== 'complete') addEventListener('load', () => { there(); requestAnimationFrame(() => requestAnimationFrame(there)); }, { once: true }); else requestAnimationFrame(() => requestAnimationFrame(there));
  }
  leaves[0].classList.toggle('is-in', scrollY < vh); requestAnimationFrame(frame);
  await Promise.race([ready(films[Math.max(k, 0)], 1600), wait(1600)]);
  try { await raise(); } catch (e) { console.error(e); html.classList.add('plain'); html.classList.remove('sees-world'); measure(); location.replace(location.pathname + '?plain' + location.hash); }
}
window.__s = { enter, sheet, get rolling() { return rolling; }, get throwing() { return throwing; }, heat: (k) => heat(k), /* the pearl held still on its way to door k */ hold(k, u) { if (k < 0) { throwing.stop(); rolling = null; return; } if (!rolling || rolling.k !== k) throwing.start(k); for (let i = 0; i <= 60; i++) throwing.step(u * i / 60); rolling = { u, k }; go(L.menu + 4); }, get L() { return L; }, get cur() { return cur; }, go, placeOf };
begin();
