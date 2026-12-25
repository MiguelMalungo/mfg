/*
 * The nine emblems, one for each place, and one for the home room: fine line drawings worked out from the thing itself
 * (the Plain's is worked out as Chladni's figures are, the Pond's three real sets of rings, the Egg's the field of a ring).
 * Nothing here is a picture file.
 *
 *   EMBLEMS[name]          a list of strokes, each a list of points [x, y], in a square from -50 to 50 (y downward)
 *   emblemSVG(name, opts)  the same as an <svg> string; with `draw` the strokes draw themselves (index.html, ".emb")
 *   paintEmblem(ctx, …)    the same on a 2D canvas (the home room's inlays are made from it)
 */
const TAU = Math.PI * 2;
const arc = (cx, cy, r, a0 = 0, a1 = TAU, n = Math.max(10, Math.ceil(Math.abs(a1 - a0) * Math.sqrt(r) * 3.2)), ry = r) =>
  Array.from({ length: n + 1 }, (_, i) => [cx + r * Math.cos(a0 + ((a1 - a0) * i) / n), cy + ry * Math.sin(a0 + ((a1 - a0) * i) / n)]);
const line = (x0, y0, x1, y1) => [[x0, y0], [x1, y1]];
const curve = (f, n = 48) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
const R = 44; // the ring round each of them

/** Keeps the parts of a stroke that lie where `ok` says. */
const clip = (pts, ok) => {
  const out = [];
  let run = [];
  for (const p of pts) {
    if (ok(p[0], p[1])) run.push(p);
    else if (run.length) (run.length > 1 && out.push(run)), (run = []);
  }
  if (run.length > 1) out.push(run);
  return out;
};

/** The lines where f is zero, over a square of half-size h: marching squares, the pieces joined end to end. */
const zeroLines = (f, h, n = 64) => {
  const c = (2 * h) / n;
  const v = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) v.push(f(-h + i * c, -h + j * c));
  const at = (i, j) => v[j * (n + 1) + i];
  const segs = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const cr = [[0, 0], [1, 0], [1, 1], [0, 1]];
      const pts = [];
      for (let e = 0; e < 4; e++) {
        const a = q[e], b = q[(e + 1) % 4];
        if (a > 0 === b > 0) continue;
        const k = a / (a - b), A = cr[e], B = cr[(e + 1) % 4];
        pts.push([-h + (i + A[0] + (B[0] - A[0]) * k) * c, -h + (j + A[1] + (B[1] - A[1]) * k) * c]);
      }
      for (let k = 0; k + 1 < pts.length; k += 2) segs.push([pts[k], pts[k + 1]]);
    }
  const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < c * 0.02;
  const lines = [];
  while (segs.length) {
    const l = segs.pop().slice();
    for (let grew = true; grew; ) {
      grew = false;
      for (let k = segs.length - 1; k >= 0; k--) {
        const [a, b] = segs[k];
        if (near(l[l.length - 1], a)) l.push(b);
        else if (near(l[l.length - 1], b)) l.push(a);
        else if (near(l[0], a)) l.unshift(b);
        else if (near(l[0], b)) l.unshift(a);
        else continue;
        segs.splice(k, 1);
        grew = true;
      }
    }
    if (l.length > 3) lines.push(l);
  }
  return lines;
};

const inRing = (x, y) => Math.hypot(x, y) < R - 2.5;

const make = {
  // the home room: the jewel on its line, at rest
  chamber() {
    const J = (k) => curve((t) => [Math.sin(Math.PI * t) ** 0.8 * 15 * k, -16 + 44 * t], 40);
    return [line(0, -R, 0, -16), J(1), J(-1), J(0.45), J(-0.45), curve((t) => [-14.5 + 29 * t, -1 + 5 * Math.sin(Math.PI * t)], 16), curve((t) => [-11 + 22 * t, 12 + 4 * Math.sin(Math.PI * t)], 16), arc(0, 33, 1.8)];
  },
  // the Sounding Plain: after the figures sand draws on a square plate that sings (Chladni's), a hair beside the note
  plain() {
    const f = (x, y) => {
      const a = (x / 92 + 0.5) * Math.PI, b = (y / 92 + 0.5) * Math.PI;
      return Math.cos(6 * a) * Math.cos(4 * b) + Math.cos(4 * a) * Math.cos(6 * b) + 0.22;
    };
    return zeroLines(f, R).flatMap((l) => clip(l, inRing));
  },
  // the Still Pond: three pebbles, and the rings of each through the others'
  pond() {
    const out = [];
    // (every ring whole: one cut off by the edge looks like a mistake)
    for (const [x, y] of [[-14, 8.5], [14, 8.5], [0, -15.5]]) {
      out.push(arc(x, y, 1.5));
      for (const r of [7, 13, 19, 25]) out.push(arc(x, y, r, 0, TAU, 90));
    }
    return out;
  },
  // the Descent: rings going down, each a power smaller, to one point
  descent() {
    const out = [];
    for (let k = 0; k < 9; k++) {
      const s = 0.74 ** k;
      out.push(arc(0, -17 + 50 * (1 - s), 36 * s, 0, TAU, 90, 13 * s));
    }
    out.push(arc(0, 33.4, 1.4));
    return out;
  },
  // the Tide: a ragged trace that turns smooth, over the Earth coming up
  tide() {
    const out = [];
    const yOf = (x) => {
      const k = (x + 38) / 76, w = 7 * Math.sin((x / 76) * TAU * 3);
      const rag = 7.5 * Math.sin(x * 0.95) + 4 * Math.sin(x * 1.7 + 1);
      const m = k < 0.35 ? 0 : k > 0.62 ? 1 : (k - 0.35) / 0.27;
      return -17 + w * m + rag * (1 - m) * 0.8;
    };
    out.push(...clip(curve((t) => [-40 + 80 * t, yOf(-40 + 80 * t)], 150), inRing));
    out.push(line(-R * 0.86, 21, R * 0.86, 21));
    const E = 24;
    out.push(arc(0, 21, E, Math.PI, TAU));
    for (const k of [0.36, 0.76]) for (const s of [-1, 1]) out.push(curve((t) => [s * E * k * Math.cos((t * Math.PI) / 2), 21 - E * Math.sin((t * Math.PI) / 2)], 20));
    out.push(curve((t) => [-20.6 + 41.2 * t, 8.6 + 1.6 * Math.sin(Math.PI * t)], 12));
    return out;
  },
  // the Watch That Stops: a dial, and the plates of a stair winding in to its middle
  block() {
    const out = [];
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU, r0 = k % 3 ? 38.5 : 35;
      out.push(line(r0 * Math.cos(a), r0 * Math.sin(a), 41 * Math.cos(a), 41 * Math.sin(a)));
    }
    for (let k = 0; k < 22; k++) {
      const a = -0.6 + k * 0.3, r = 29 - k * 0.95, w = 4.6 - k * 0.09;
      const c = Math.cos(a), s = Math.sin(a), h = 1.5;
      out.push([[-w, -h], [w, -h], [w, h], [-w, h], [-w, -h]].map(([u, v]) => [c * (r + u) - s * v, s * (r + u) + c * v]));
    }
    return out;
  },
  // the Ladder: his curve, rising to a line it never quite reaches; and on it a rock, a plant, a dog, you
  ladder() {
    const f = (t) => [-36 + 72 * t, 27 - 47 * (1 - Math.exp(-3.4 * t))];
    const out = [line(-33, -23.5, 33, -23.5), curve(f, 60).filter(([x, y]) => inRing(x, y))];
    [[0.12, 1], [0.3, 2], [0.5, 3], [0.74, 4]].forEach(([t, n]) => {
      const [x, y] = f(t);
      for (let k = 0; k < n; k++) out.push(arc(x, y, 1.6 + k * 2.3));
    });
    return out;
  },
  // the Receiver: a tree whose boughs end in open horns
  receiver() {
    const out = [curve((t) => [-2.6 - 3.5 * t * t, 6 + 33 * t], 12), curve((t) => [2.6 + 3.5 * t * t, 6 + 33 * t], 12)];
    for (let k = -3; k <= 3; k++) {
      const a = -Math.PI / 2 + k * 0.44, L = 27 - Math.abs(k) * 1.2;
      const c = Math.cos(a), s = Math.sin(a);
      // each horn: two lines that open like a bell, and the ellipse of its mouth
      const side = (g) => curve((t) => {
        const w = g * (0.7 + 5.6 * t ** 3.2), d = 3 + L * t;
        return [c * d - s * w, 7 + s * d + c * w];
      }, 18);
      out.push(side(1), side(-1));
      const m = 3 + L;
      out.push(Array.from({ length: 25 }, (_, i) => {
        const q = (i / 24) * TAU, u = 1.7 * Math.cos(q), w = 6.3 * Math.sin(q);
        return [c * (m + u) - s * w, 7 + s * (m + u) + c * w];
      }));
    }
    return out;
  },
  // the Cosmic Egg: out at the top, over, and in again below: the lines of a ring's field, drawn out to an egg
  egg() {
    const out = [];
    for (const k of [11, 18, 26, 35]) for (const g of [-1, 1])
      out.push(curve((t) => {
        const a = t * Math.PI, r = k * Math.sin(a) ** 2;
        const y = -r * Math.cos(a);
        return [g * r * Math.sin(a) * 0.82, y * 2.6 - 3];
      }, 60));
    out.push(arc(0, -3, 2.4));
    return out;
  },
  // the Joke: a pendulum's swing, and it smiles
  joke() {
    const P = [0, -43], L = 62, a = 0.56;
    const at = (q) => [P[0] + L * Math.sin(q), P[1] + L * Math.cos(q)];
    const b = at(a);
    const u = [(b[0] - P[0]) / L, (b[1] - P[1]) / L];
    return [curve((t) => at(-a + 2 * a * t), 40), line(P[0], P[1], b[0] - u[0] * 5, b[1] - u[1] * 5), arc(b[0], b[1], 5), arc(-12, -8, 2.8), arc(12, -8, 2.8), arc(P[0], P[1], 1.4)];
  },
};
make.beach = make.block;
for (const k of [2, 3, 4, 5]) make[`ladder${k}`] = make.ladder;

const made = {};
/** The strokes of a place's emblem (without the ring round it). */
export const emblem = (name) => (made[name] ??= (make[name] ?? make.chamber)());

const d1 = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
/** An emblem as an <svg> string. `cls` its class; `ring` false leaves out the ring; `w` the weight of its lines. */
export const emblemSVG = (name, { cls = 'emb', ring = true, w = 1.3 } = {}) =>
  `<svg class="${cls}" viewBox="-50 -50 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ring ? `<circle class="ring" r="47.5" pathLength="1"/>` : ''}${emblem(name).map((p) => `<path pathLength="1" d="${d1(p)}"/>`).join('')}</g></svg>`;

/** Paints an emblem on a 2D canvas: middle at (cx, cy), `size` pixels across. */
export const paintEmblem = (ctx, name, cx, cy, size, w = 1.3, ring = true) => {
  const k = size / 100;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(k, k);
  ctx.lineWidth = w;
  ctx.lineCap = ctx.lineJoin = 'round';
  const go = (pts) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  };
  if (ring) go(arc(0, 0, 47.5, 0, TAU, 160));
  emblem(name).forEach(go);
  ctx.restore();
};
