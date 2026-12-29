import { VASE } from './vase.js';
// The seven openings. One outline for each game, in the order of games.js, used for its door, for the way in and out, for its sign in the menu and in the flat page.
// Metres, y up from the road, x to the right as the walker sees it.
const bez = (a, b, c, d, n = 14) => Array.from({ length: n }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const PI = Math.PI;
export const roundRect = (cx, cy, w, h, r, n = 8) => [
  ...arc(cx + w / 2 - r, cy + h / 2 - r, r, r, 0, PI / 2, n), ...arc(cx - w / 2 + r, cy + h / 2 - r, r, r, PI / 2, PI, n),
  ...arc(cx - w / 2 + r, cy - h / 2 + r, r, r, PI, PI * 1.5, n), ...arc(cx + w / 2 - r, cy - h / 2 + r, r, r, PI * 1.5, PI * 2, n)];
export const heart = (cx, cy, s) => [
  ...bez([0, -1], [0.16, -0.7], [1, -0.28], [1, 0.32]), ...bez([1, 0.32], [1, 0.72], [0.74, 0.94], [0.48, 0.94]), ...bez([0.48, 0.94], [0.22, 0.94], [0.05, 0.76], [0, 0.5]),
  ...bez([0, 0.5], [-0.05, 0.76], [-0.22, 0.94], [-0.48, 0.94]), ...bez([-0.48, 0.94], [-0.74, 0.94], [-1, 0.72], [-1, 0.32]), ...bez([-1, 0.32], [-1, -0.28], [-0.16, -0.7], [0, -1]),
].map(([x, y]) => [cx + x * s, cy + y * s]);
export const egg = (cx, cy, a, b, n = 72) => Array.from({ length: n }, (_, i) => { const t = i / n * PI * 2; return [cx + Math.cos(t) * a * (1 - 0.13 * Math.sin(t)), cy + Math.sin(t) * b]; });
export const arch = (cx, w, h, n = 18, y0 = 0.02) => [[cx + w / 2, y0], ...arc(cx, h - w / 2, w / 2, w / 2, 0, PI, n), [cx - w / 2, y0]];
export const circle = (cx, cy, r, n = 72) => arc(cx, cy, r, r, 0, PI * 2 * (1 - 1 / n), n - 1);


/** Reefbreak: the hollow of a breaking wave, from the point where the lip lands, along the trough, up the face, under the lip and down again (the same numbers as blender/door7.py). */
const barrel = () => [...bez([-4.7, 1.15], [-2.6, 0.85], [0.2, 0.7], [2.0, 1.5]), ...bez([2.0, 1.5], [4.4, 2.6], [5.0, 6.5], [2.9, 8.3]), ...bez([2.9, 8.3], [1.2, 9.7], [-2.0, 9.4], [-2.9, 7.1]), ...bez([-2.9, 7.1], [-3.4, 5.6], [-2.6, 3.0], [-4.7, 1.15])];

export const outline = (k) => [
  () => circle(0, 5.0, 3.75), barrel, () => roundRect(0, 5.55, 4.9, 10, 0.8), () => heart(0, 5.0, 3.0), () => egg(0, 5.0, 2.75, 3.6), () => arch(0, 3.9, 8.8), () => VASE,
][k]();
export const middle = (k) => { const o = outline(k); const xs = o.map((p) => p[0]), ys = o.map((p) => p[1]); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 }; };
export const svgPath = (k) => { const m = middle(k), s = 100 / Math.max(m.w, m.h); return 'M' + outline(k).map(([x, y]) => `${((x - m.x) * s + 50).toFixed(1)} ${(50 - (y - m.y) * s).toFixed(1)}`).join('L') + 'Z'; };
