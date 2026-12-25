import { rng, tileFbm } from './numbers.js';

/*
 * The picture of the stone, in plain numbers (what it holds: stone.js). It takes half a second on a computer and
 * more than two on a phone, so it is made beside the page while the world is being built: see maps.js.
 */
export const SLOPE = 0.11; // the steepest slope the map can hold: height (0..1) from one texel to the next
export const SIZE = 1024;

export const stonePixels = () => {
  const S = SIZE, N = S * S;
  const r = rng(977);
  const height = new Float32Array(N), tone = new Float32Array(N), moss = new Float32Array(N);

  const step = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };
  // the broad, slow noises are worked out on a quarter-size grid and drawn out smoothly between its points
  const grid = (fn, n = 256) => {
    const g = new Float32Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) g[j * n + i] = fn(i / n, j / n);
    return (u, v) => {
      const X = (u - Math.floor(u)) * n, Y = (v - Math.floor(v)) * n, i = X | 0, j = Y | 0, fx = X - i, fy = Y - j;
      const i1 = (i + 1) % n, j0 = (j % n) * n, j1 = ((j + 1) % n) * n;
      return (g[j0 + (i % n)] * (1 - fx) + g[j0 + i1] * fx) * (1 - fy) + (g[j1 + (i % n)] * (1 - fx) + g[j1 + i1] * fx) * fy;
    };
  };
  // broken faces: the stone parts along small planes, each tipped its own way
  const cells = (P, seed) => {
    const q = rng(seed), px = new Float32Array(P * P), py = new Float32Array(P * P), a = new Float32Array(P * P), b = new Float32Array(P * P);
    for (let i = 0; i < P * P; i++) (px[i] = q()), (py[i] = q()), (a[i] = q() * 2 - 1), (b[i] = q() * 2 - 1);
    return (x, y) => {
      const X = x * P, Y = y * P, ix = Math.floor(X), iy = Math.floor(Y);
      let d1 = 9, k1 = 0, ex = 0, ey = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const k = (((iy + j) % P) + P) % P * P + ((((ix + i) % P) + P) % P);
          const dx = X - (ix + i + px[k]), dy = Y - (iy + j + py[k]);
          const d = dx * dx + dy * dy;
          if (d < d1) (d1 = d), (k1 = k), (ex = dx), (ey = dy);
        }
      return ex * a[k1] + ey * b[k1];
    };
  };
  const warpA = grid(tileFbm(5, 4, 47)), warpB = grid(tileFbm(5, 4, 53));
  const broad = grid(tileFbm(3, 5, 11)), rough = tileFbm(22, 4, 71, true), mid = tileFbm(9, 6, 23);
  const chipA = grid(cells(6, 5), 512), chipB = grid(cells(17, 15), 512);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x, u = x / S, v = y / S;
      const wu = warpA(u, v) - 0.5, wv = warpB(u, v) - 0.5;
      const B = broad(u + 0.06 * wu, v + 0.06 * wv) - 0.5, M = mid(u + 0.03 * wu, v + 0.03 * wv) - 0.5, R = rough(u, v) - 0.6;
      const c = chipA(u + 0.16 * wu + 0.012 * M, v + 0.16 * wv) * 0.3 + chipB(u + 0.07 * wv, v + 0.07 * wu + 0.01 * M) * 0.13;
      const grain = r(); // the crystals: pale feldspar, black mica
      height[i] = 0.5 + M * 0.66 + B * 0.4 + c + R * 0.24 + (grain - 0.5) * 0.03;
      tone[i] = 0.5 + B * 0.8 + M * 0.5 + c * 0.28 + R * 0.2;
    }
  // marks are stamped on: each wraps round the tile's edges
  const disc = (cx, cy, rad, fn) => {
    const R2 = Math.ceil(rad * 1.5), x0 = Math.round(cx), y0 = Math.round(cy);
    for (let j = -R2; j <= R2; j++)
      for (let i = -R2; i <= R2; i++) {
        const d = Math.hypot(x0 + i - cx, y0 + j - cy) / rad;
        if (d < 1.5) fn((((y0 + j) % S + S) % S) * S + (((x0 + i) % S + S) % S), d, x0 + i, y0 + j);
      }
  };
  // crystals a few millimetres across
  for (let n = 0; n < 21000; n++) {
    const dark = r() < 0.55, k = dark ? -0.1 - r() * 0.13 : 0.06 + r() * 0.09;
    disc(r() * S, r() * S, 0.8 + r() * r() * 2.6, (i, d) => (tone[i] += k * (1 - step(0.55, 1.15, d))));
  }
  // cracks: they run on in one direction, turn at an angle, and thin out; some fork
  const crack = (x, y, a, len, w) => {
    const home = a;
    for (let q = 0, turn = 0; q < len; q += 0.7) {
      if (q >= turn) (a = home + (r() - 0.5) * 1.1), (turn = q + 14 + r() * 50);
      x += Math.cos(a) * 0.7;
      y += Math.sin(a) * 0.7;
      const k = w * Math.min(1, (len - q) / (len * 0.6)) * (0.75 + 0.25 * Math.sin(q * 0.21));
      disc(x, y, 0.7 + k * 1.1, (i, d) => {
        const m = (1 - step(0.2, 1.1, d)) * k;
        cut[i] = Math.max(cut[i], m);
      });
      if (r() < 0.0035 && len > 120) crack(x, y, home + (r() < 0.5 ? 0.9 : -0.9), (len - q) * 0.45, w * 0.7);
    }
  };
  const cut = new Float32Array(N);
  for (let n = 0; n < 6; n++) crack(r() * S, r() * S, Math.PI * (0.25 + r() * 0.5) + (r() < 0.25 ? 1.4 : 0), 160 + r() * 460, 0.45 + r() * 0.55);
  for (let i = 0; i < N; i++) if (cut[i]) (height[i] -= cut[i] * 0.32), (tone[i] -= cut[i] * 0.3);
  for (let n = 0; n < 800; n++) {
    const rad = 1.2 + r() * r() * 5, deep = 0.05 + r() * 0.13;
    disc(r() * S, r() * S, rad, (i, d) => {
      const k = 1 - step(0.4, 1.15, d);
      height[i] -= k * deep;
      tone[i] -= k * deep * 0.9;
    });
  }
  // lichen: crusts that grow outward in uneven rounds, in families
  for (let f = 0; f < 40; f++) {
    const fx = r() * S, fy = r() * S, spread = 25 + r() * 70, n = 5 + Math.floor(r() * 18);
    for (let k = 0; k < n; k++) {
      const a = r() * 6.283, q = Math.sqrt(r()) * spread, rad = 3 + r() * r() * 24, bite = 26 / S;
      disc(fx + Math.cos(a) * q, fy + Math.sin(a) * q, rad, (i, d, X, Y) => {
        const e = d + (mid(X / S * 3 + 0.31, Y / S * 3) - 0.5) * 1.5 + (warpA(X * bite, Y * bite) - 0.5) * 0.5;
        // a pale rim, a greyer heart
        const m = (1 - step(0.82, 1.0, e)) * (0.6 + 0.4 * step(0.4, 0.85, e));
        if (m > moss[i]) moss[i] = m;
      });
    }
  }

  const data = new Uint8Array(N * 4);
  const byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
  let mean = 0;
  for (let i = 0; i < N; i++) mean += tone[i];
  mean /= N;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      const dx = (height[y * S + ((x + 1) & (S - 1))] - height[y * S + ((x - 1) & (S - 1))]) / 2;
      const dy = (height[((y + 1) & (S - 1)) * S + x] - height[((y - 1) & (S - 1)) * S + x]) / 2;
      data[i * 4] = byte((tone[i] - mean + 0.5) * 255);
      data[i * 4 + 1] = byte(128 + (dx / SLOPE) * 127);
      data[i * 4 + 2] = byte(128 + (dy / SLOPE) * 127);
      data[i * 4 + 3] = byte(moss[i] * (0.75 + 0.5 * (tone[i] - mean)) * 255);
    }
  return data;
};
