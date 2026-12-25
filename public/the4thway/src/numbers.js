/*
 * Noise and dice in plain numbers, without three.js, so that they can also be worked with beside the page
 * (maps-worker.js). Everybody else takes them from textures.js.
 */

const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Smooth value noise in 0..1. */
export const noise2 = (x, y) => {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
};

export const fbm = (x, y, octaves = 5) => {
  let v = 0;
  let amp = 0.5;
  let f = 1;
  for (let i = 0; i < octaves; i++) {
    v += amp * noise2(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return v;
};

export const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Small seeded random generator. */
export const rng = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/**
 * Smooth noise that tiles: x and y run 0..1 across the tile, `period` lattice cells at the first octave,
 * twice as many at each octave after it. The lattice itself wraps, so there is no seam and no folding.
 * (Laying two circles into a flat noise "on a torus" squeezes it to streaks along the diagonals: that was
 * the wood grain on every stone until 2026-12-24.) `ridged`: creases instead of hills.
 */
export const tileFbm = (period, octaves, seed = 1, ridged = false) => {
  const tabs = [];
  let sum = 0;
  for (let o = 0, amp = 0.5; o < octaves; o++, amp *= 0.5) {
    const P = period << o, r = rng(seed * 131 + o), t = new Float32Array(P * P);
    for (let i = 0; i < t.length; i++) t[i] = r();
    tabs.push([P, t, amp]);
    sum += amp;
  }
  return (x, y) => {
    let v = 0;
    for (let o = 0; o < tabs.length; o++) {
      const P = tabs[o][0], t = tabs[o][1];
      const X = x * P, Y = y * P, ix = Math.floor(X), iy = Math.floor(Y), fx = X - ix, fy = Y - iy;
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const x0 = ((ix % P) + P) % P, y0 = (((iy % P) + P) % P) * P, x1 = x0 + 1 === P ? 0 : x0 + 1, y1 = y0 + P === P * P ? 0 : y0 + P;
      const a = t[y0 + x0], b = t[y0 + x1], c = t[y1 + x0], d = t[y1 + x1];
      let n = a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
      if (ridged) n = 1 - Math.abs(n * 2 - 1);
      v += tabs[o][2] * n;
    }
    return v / sum;
  };
};
