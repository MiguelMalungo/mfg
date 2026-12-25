/*
 * The figure behind the title: a pendulum swinging free in two directions at once, drawing where it goes. It turns a
 * little with every swing and loses a little of its reach, so its line never closes. The line is brightest where the
 * weight is slowest, at the ends of the swing: the first thing the game has to say, before a word of it.
 * It runs in a worker of its own, so it goes on evenly while the game is being made ready beside it (title.js).
 */
let lines, bead, lx, bx, W = 0, H = 0, D = 1, raf = 0, calm = false, going = false;
let t = 0, last = 0, px = 0, py = 0, C = null;
const TAU = Math.PI * 2;

/** Where the weight is at t (one swing is TAU): the two swings are not quite of one length, and a slower third bends them. */
const at = (t) => {
  const left = 1 - 0.34 * (1 - Math.exp(-t / 520)); // what is left of its reach
  const turn = t * C.turn;
  const a = C.a * left, b = C.b * left;
  const x = a * Math.cos(t) + C.m * left * Math.cos(C.k * t + 0.6);
  const y = b * Math.sin(t * C.off) + C.m * left * Math.sin(C.k * t);
  const c = Math.cos(turn), s = Math.sin(turn);
  return [W / 2 + (x * c - y * s) * D, H * C.cy + (x * s + y * c) * D];
};
const choose = () => {
  // (the open middle is where the words stand: the swing goes round them on a wide window, over and under them on a tall one)
  const w = W / D, h = H / D, tall = h > w * 1.15;
  const R = tall ? h * 0.47 : Math.max(w * 0.44, h * 0.6);
  C = { a: R, b: R * (tall ? 0.86 : 0.74), m: R * 0.075, k: 6.0085, off: 1.0006, turn: 0.0119, cy: 0.5 };
};
const seg = (n, dt) => {
  for (let i = 0; i < n; i++) {
    t += dt;
    const [x, y] = at(t);
    const v = Math.hypot(x - px, y - py) / (dt * C.a * D); // how fast, 1 = the middle of a plain swing
    const slow = Math.min(1, 0.32 / Math.max(0.2, v)) ** 1.6;
    lx.strokeStyle = `rgba(${Math.round(150 + 84 * slow)},${Math.round(122 + 74 * slow)},${Math.round(72 + 62 * slow)},${(0.2 + 0.62 * slow).toFixed(3)})`;
    lx.beginPath();
    lx.moveTo(px, py);
    lx.lineTo(x, y);
    lx.stroke();
    px = x;
    py = y;
  }
};
const setUp = () => {
  lines.width = bead.width = W;
  lines.height = bead.height = H;
  lx.lineWidth = 0.9 * D;
  lx.lineCap = 'round';
  lx.globalCompositeOperation = 'lighter';
  choose();
  t = 0;
  [px, py] = at(0);
  // it has been swinging a while when you come: a few turns are there already
  seg(calm ? 26000 : 5200, 0.045);
};
const frame = (now) => {
  if (!going) return;
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  const speed = 5.2; // (a swing in a little over a second)
  const n = Math.max(1, Math.round((dt * speed) / 0.03));
  seg(n, (dt * speed) / n);
  bx.clearRect(0, 0, W, H);
  const g = bx.createRadialGradient(px, py, 0, px, py, 26 * D);
  g.addColorStop(0, 'rgba(255,236,190,0.95)');
  g.addColorStop(0.09, 'rgba(240,206,132,0.85)');
  g.addColorStop(0.2, 'rgba(214,150,70,0.26)');
  g.addColorStop(1, 'rgba(168,82,17,0)');
  bx.fillStyle = g;
  bx.fillRect(px - 26 * D, py - 26 * D, 52 * D, 52 * D);
  if (t > 900) (t = 0), setUp(); // (after some minutes it begins again)
  raf = self.requestAnimationFrame ? requestAnimationFrame(frame) : setTimeout(() => frame(performance.now()), 16);
};
export const start = (o) => {
  ({ lines, bead, W, H, D, calm } = o);
  lx = lines.getContext('2d');
  bx = bead.getContext('2d');
  setUp();
  going = !calm;
  last = performance.now();
  if (going) raf = self.requestAnimationFrame ? requestAnimationFrame(frame) : setTimeout(() => frame(performance.now()), 16);
};
export const resize = (o) => ((W = o.W), (H = o.H), (D = o.D), setUp());
export const stop = () => {
  going = false;
  self.cancelAnimationFrame?.(raf);
};
// as a worker: the same three, by message
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = (e) => ({ start, resize, stop })[e.data.do](e.data);
