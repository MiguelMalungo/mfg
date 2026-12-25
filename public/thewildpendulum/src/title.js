/*
 * Puts the pendulum's figure behind the title (title-worker.js draws it). Loaded by itself, before the game, so it is
 * there from the first moment; put away when the game begins.
 */
const page = document.getElementById('start');
const both = ['lines', 'bead'].map((id) => {
  const c = document.createElement('canvas');
  c.className = 'figure ' + id;
  page.prepend(c);
  return c;
});
const size = () => {
  const D = Math.min(2, devicePixelRatio || 1);
  return { W: Math.round(innerWidth * D), H: Math.round(innerHeight * D), D };
};
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
try {
  calm ||= !!JSON.parse(localStorage.getItem('wildpendulum.settings.1') || '{}').calm;
} catch {}
let run;
if (both[0].transferControlToOffscreen && typeof Worker !== 'undefined') {
  const w = new Worker(new URL('./title-worker.js', import.meta.url), { type: 'module' });
  const [lines, bead] = both.map((c) => c.transferControlToOffscreen());
  w.postMessage({ do: 'start', lines, bead, calm, ...size() }, [lines, bead]);
  run = { resize: (o) => w.postMessage({ do: 'resize', ...o }), stop: () => w.terminate() };
} else {
  // (a browser that cannot draw in a worker draws it here)
  const m = await import('./title-worker.js');
  m.start({ lines: both[0], bead: both[1], calm, ...size() });
  run = m;
}
let wait = 0;
const again = () => (clearTimeout(wait), (wait = setTimeout(() => run.resize(size()), 200)));
addEventListener('resize', again);
const seen = new MutationObserver(() => {
  if (!page.classList.contains('hidden')) return;
  seen.disconnect();
  removeEventListener('resize', again);
  setTimeout(() => (run.stop(), both.forEach((c) => c.remove())), 2500);
});
seen.observe(page, { attributes: true, attributeFilter: ['class'] });
