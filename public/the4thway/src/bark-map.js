import { fbm, rng } from './numbers.js';

/*
 * The two maps of the forest's wood, in plain numbers (what they hold: bark.js). The longest single work of the
 * loading, and nothing of it is seen from the start: made beside the page, see maps.js.
 */

// metres of bark covered by one tile of the maps: along the wood, and round it
export const TILE_U = 4.8, TILE_V = 3.2;
export const DEEP = 0.085; // metres from the floor of a furrow to the top of a plate
export const SLOPE = 2.4; // the steepest slope the map can hold

const smooth01 = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Smooth noise that tiles (sampled on a torus), about `f` blobs across the tile, on a grid C points square. */
const tileNoise = (f, seed, oct, C) => {
  const c = new Float32Array(C * C);
  for (let y = 0; y < C; y++)
    for (let x = 0; x < C; x++) {
      const a = (x / C) * Math.PI * 2, b = (y / C) * Math.PI * 2;
      c[y * C + x] = fbm(Math.cos(a) * f + Math.cos(b) * f * 0.7 + seed, Math.sin(a) * f + Math.sin(b) * f * 0.7 + seed * 1.7, oct);
    }
  return c;
};
/** A tiling grid of numbers, read smoothly between its points. */
const stretch = (c, C) => (u, v) => {
  const X = (u - Math.floor(u)) * C, Y = (v - Math.floor(v)) * C, x0 = X | 0, y0 = Y | 0;
  const tx = X - x0, ty = Y - y0;
  const x1 = (x0 + 1) % C, a = (y0 % C) * C, b = ((y0 + 1) % C) * C, xa = x0 % C;
  return (c[a + xa] * (1 - tx) + c[a + x1] * tx) * (1 - ty) + (c[b + xa] * (1 - tx) + c[b + x1] * tx) * ty;
};

/**
 * Cells on an nx by ny grid that tiles: how far a point is from the nearest border between two of them (0 on a
 * border), in cell units. Worked out on a coarser grid of C points and stretched: a distance stretches cleanly.
 * drop: the share of seeds taken away, so that the cells come in very different sizes, as the plates of old bark do.
 */
const cells = (nx, ny, r, drop, C, wu, wv) => {
  const px = new Float32Array(nx * ny), py = new Float32Array(nx * ny);
  for (let k = 0; k < nx * ny; k++) {
    px[k] = 0.5 + (r() - 0.5) * 0.95;
    py[k] = 0.5 + (r() - 0.5) * 0.95;
    if (r() < drop) px[k] = 1e6;
  }
  const out = new Float32Array(C * C);
  for (let y = 0; y < C; y++)
    for (let x = 0; x < C; x++) {
      const uu = x / C, vv = y / C;
      const u = (uu + wu(uu, vv)) * nx, v = (vv + wv(uu, vv)) * ny, ci = Math.floor(u), cj = Math.floor(v);
      let q1 = 81, q2 = 81;
      for (let dj = -2; dj <= 2; dj++)
        for (let di = -2; di <= 2; di++) {
          const k = ((((cj + dj) % ny) + ny) % ny) * nx + ((((ci + di) % nx) + nx) % nx);
          const dx = px[k] + ci + di - u, dy = py[k] + cj + dj - v, q = dx * dx + dy * dy;
          if (q < q1) (q2 = q1), (q1 = q);
          else if (q < q2) q2 = q;
        }
      out[y * C + x] = Math.sqrt(q2) - Math.sqrt(q1);
    }
  return stretch(out, C);
};

/** A box blur that wraps round the edges of a W by H tile, twice over both ways. */
const blurred = (src, W, H, rx, ry) => {
  const pass = (from, rad, along) => {
    if (!rad) return from;
    const to = new Float32Array(W * H), w = 1 / (2 * rad + 1), L = along ? W : H, M = along ? H : W, one = along ? 1 : W, next = along ? W : 1;
    for (let p = 0; p < M; p++) {
      const at = p * next;
      let sum = 0;
      for (let q = -rad; q <= rad; q++) sum += from[at + ((q + L) % L) * one];
      for (let q = 0; q < L; q++) {
        to[at + q * one] = sum * w;
        const add = q + rad + 1, sub = q - rad;
        sum += from[at + (add >= L ? add - L : add) * one] - from[at + (sub < 0 ? sub + L : sub) * one];
      }
    }
    return to;
  };
  let g = src;
  for (let k = 0; k < 2; k++) g = pass(pass(g, rx, true), ry, false);
  return g;
};

/**
 * The ways the light climbs: paths that keep to the furrows, found as water finds them. `cost` is what a step through
 * each point of a C by C grid costs (little in a furrow, much across a plate). A few run the whole length of the tile
 * (and come back to where they began, so it tiles); the others leave them, climb, and thin out. Each path is a list of
 * [x, y, strength]; y may run past the tile's edge.
 */
const ways = (cost, C, r) => {
  const N = C * C, dist = new Float32Array(N), from = new Int32Array(N);
  const heap = new Int32Array(N * 9), key = new Float32Array(N * 9);
  const flood = (seeds, stop = -1) => {
    dist.fill(1e9);
    let n = 0;
    const push = (i, k) => {
      let c = n++;
      while (c > 0) {
        const p = (c - 1) >> 1;
        if (key[p] <= k) break;
        (heap[c] = heap[p]), (key[c] = key[p]), (c = p);
      }
      (heap[c] = i), (key[c] = k);
    };
    for (const i of seeds) (dist[i] = 0), (from[i] = -1), push(i, 0);
    while (n) {
      const i = heap[0], k = key[0], e = heap[--n], ek = key[n];
      let c = 0;
      for (;;) {
        let q = 2 * c + 1;
        if (q >= n) break;
        if (q + 1 < n && key[q + 1] < key[q]) q++;
        if (key[q] >= ek) break;
        (heap[c] = heap[q]), (key[c] = key[q]), (c = q);
      }
      (heap[c] = e), (key[c] = ek);
      if (k > dist[i]) continue;
      if (i === stop) return;
      const x = i % C, y = (i / C) | 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          if ((!dx && !dy) || x + dx < 0 || x + dx >= C) continue;
          const j = ((y + dy + C) % C) * C + x + dx;
          // (going back down the wood is dear)
          const d = k + cost[j] * (dx && dy ? 1.41 : 1) * (dx > 0 ? 1 : 1.35);
          if (d < dist[j]) (dist[j] = d), (from[j] = i), push(j, d);
        }
    }
  };
  const trace = (i) => {
    const out = [];
    let py = null;
    for (; i >= 0; i = from[i]) {
      const x = i % C;
      let y = (i / C) | 0;
      if (py !== null) y += Math.round((py - y) / C) * C;
      out.push([x, y, 1]);
      py = y;
    }
    return out;
  };
  const paths = [], mains = [];
  const NV = 4;
  for (let k = 0; k < NV; k++) {
    // begin at the deepest furrow near its place, and make room round the veins already laid
    let y0 = 0, best = 1e9;
    for (let q = 0; q < C / NV; q++) {
      const y = Math.floor((k / NV) * C) + q;
      if (cost[y * C] < best) (best = cost[y * C]), (y0 = y);
    }
    flood([y0 * C], y0 * C + C - 1);
    const p = trace(y0 * C + C - 1);
    if (Math.abs(p[0][1] - p[p.length - 1][1]) < 2) paths.push(p); // (one that comes back round the tile elsewhere would leave a seam)
    for (const [x, y] of p) {
      const i = ((y % C) + C) % C * C + x;
      mains.push(i);
      cost[i] += 2;
    }
  }
  flood(mains);
  for (let k = 0, left = 34; k < 260 && left > 0; k++) {
    const x = Math.floor(r() * C), y = Math.floor(r() * C);
    // from the deepest point near here back to the vein it hangs on
    let at = y * C + x;
    for (let q = 0; q < 14; q++) if (cost[((y + q) % C) * C + x] < cost[at]) at = ((y + q) % C) * C + x;
    const p = trace(at);
    if (p.length < 8 || p.length > 110) continue;
    // (light climbs: a way that turns back on itself draws letters on the bark)
    let back = 0;
    for (let i = 1; i < p.length; i++) back += Math.max(0, p[i][0] - p[i - 1][0]);
    if (back > 5) continue;
    left--;
    p.forEach((s, i) => (s[2] = 0.18 + 0.72 * Math.pow(i / p.length, 0.8)));
    paths.push(p);
  }
  return paths;
};

export const BARK = 1024; // the bark's map is so many points square, the light's half that
/** Both maps, as arrays of bytes. */
export const barkMaps = (S = BARK) => {
  const r = rng(977);
  const N = S * S;
  // the slow noises, all on one grid of G points: everything wanders a little, so no plate has a straight side
  const G = 128, wu = new Float32Array(G * G), wv = new Float32Array(G * G);
  const lump = tileNoise(3, 8.4, 3, G), slow = tileNoise(1.6, 27.3, 3, G), patch = stretch(tileNoise(5, 61.7, 2, G), G);
  {
    const a = tileNoise(3, 5.3, 2, G), b = tileNoise(3, 17.9, 2, G), c = tileNoise(7, 31.1, 2, G), d = tileNoise(7, 44.7, 2, G);
    for (let i = 0; i < G * G; i++) (wu[i] = (a[i] - 0.5) * 0.1 + (c[i] - 0.5) * 0.05), (wv[i] = (b[i] - 0.5) * 0.07 + (d[i] - 0.5) * 0.028);
  }
  const atU = stretch(wu, G), atV = stretch(wv, G);
  const plates = cells(4, 15, r, 0.22, 384, atU, atV), splits = cells(11, 38, r, 0.3, 512, atU, atV);
  // the fibres: fine threads along the wood
  const FU = 256, FV = 1024, fibre = new Float32Array(FU * FV);
  {
    const seed = new Float32Array(FU * FV);
    for (let i = 0; i < FU * FV; i++) seed[i] = r();
    const long = blurred(seed, FU, FV, 7, 0), fine = blurred(seed, FU, FV, 3, 1);
    for (let i = 0; i < FU * FV; i++) fibre[i] = (long[i] - 0.5) * 2.9 + (fine[i] - 0.5) * 1.9;
  }
  const h = new Float32Array(N), grain = new Float32Array(N), gap = new Float32Array(N);
  for (let y = 0; y < S; y++) {
    const v = y / S, gy = v * G, y0 = gy | 0, ty = gy - y0, A = y0 * G, B = ((y0 + 1) % G) * G;
    for (let x = 0; x < S; x++) {
      const i = y * S + x, u = x / S, gx = u * G, x0 = gx | 0, tx = gx - x0, x1 = (x0 + 1) % G;
      const k00 = (1 - tx) * (1 - ty), k10 = tx * (1 - ty), k01 = (1 - tx) * ty, k11 = tx * ty;
      const L = lump[A + x0] * k00 + lump[A + x1] * k10 + lump[B + x0] * k01 + lump[B + x1] * k11;
      const du = wu[A + x0] * k00 + wu[A + x1] * k10 + wu[B + x0] * k01 + wu[B + x1] * k11;
      const dv = wv[A + x0] * k00 + wv[A + x1] * k10 + wv[B + x0] * k01 + wv[B + x1] * k11;
      // (a fibre: read between its points round the wood, where they are close)
      const fy = (((v + dv) % 1) + 1) * FV, f0 = fy | 0, fx = (((u + du * 0.6) % 1) + 1) * FU, e0 = fx | 0, fk = fy - f0, ek = fx - e0;
      const P0 = (f0 % FV) * FU, P1 = ((f0 + 1) % FV) * FU, E0 = e0 % FU, E1 = (e0 + 1) % FU;
      const F = (fibre[P0 + E0] * (1 - ek) + fibre[P0 + E1] * ek) * (1 - fk) + (fibre[P1 + E0] * (1 - ek) + fibre[P1 + E1] * ek) * fk;
      // a plate is a rounded ridge; a furrow is narrow at its floor
      const P = plates(u, v), plate = Math.pow(Math.min(1, P / (0.62 + 0.5 * L)), 0.62);
      const s = smooth01(splits(u, v) / 0.4);
      h[i] = plate * (0.72 + 0.56 * (L - 0.2)) * (0.7 + 0.3 * s) + F * 0.075 * (0.3 + 0.7 * plate);
      grain[i] = 0.47 + F * 0.42;
      gap[i] = P;
    }
  }
  // the light: it runs along the floors of the furrows. Each thread is stored soft and wide, and the shader takes
  // its middle: so it stays sharp close up, though the map is half the bark's size
  const T = S / 2, CC = 256, q4 = S / CC, q2 = T / CC, cost = new Float32Array(CC * CC);
  for (let y = 0; y < CC; y++) for (let x = 0; x < CC; x++) cost[y * CC + x] = 0.12 + Math.min(1, gap[y * q4 * S + x * q4] / 0.35) * 1.6;
  const light = new Float32Array(T * T), near = new Float32Array(T * T);
  const dab = (x, y, rad, k, into) => {
    const R = Math.ceil(rad), X = Math.round(x), Y = Math.round(y), q = 1 / (rad * rad);
    for (let j = -R; j <= R; j++)
      for (let i = -R; i <= R; i++) {
        const d = ((X + i - x) ** 2 + (Y + j - y) ** 2) * q;
        if (d >= 1) continue;
        const at = (((Y + j) % T) + T) % T * T + ((((X + i) % T) + T) % T);
        const v = k * (1 - d);
        if (v > into[at]) into[at] = v;
      }
  };
  for (const p of ways(cost, CC, r)) {
    // (the way was found on a coarse grid: its corners are rounded off)
    for (let pass = 0; pass < 3; pass++) for (let i = 1; i < p.length - 1; i++) p[i][1] = (p[i - 1][1] + 2 * p[i][1] + p[i + 1][1]) / 4;
    for (let i = 0; i < p.length - 1; i++)
      for (let m = 0; m < 2; m++) {
        const t = m / 2, x = (p[i][0] + (p[i + 1][0] - p[i][0]) * t + 0.5) * q2, y = (p[i][1] + (p[i + 1][1] - p[i][1]) * t + 0.5) * q2, k = p[i][2];
        dab(x, y, 4, 0.5 + 0.5 * k * (0.7 + 0.6 * patch(x / T, y / T)), light);
        if (m === 0) dab(x, y, 9, k, near);
      }
  }
  const bark = new Uint8Array(N * 4), glow = new Uint8Array(T * T * 4);
  const mx = (DEEP / ((2 * TILE_U) / S) / SLOPE) * 127.5, my = (DEEP / ((2 * TILE_V) / S) / SLOPE) * 127.5;
  const b8 = (k) => (k < 0 ? 0 : k > 255 ? 255 : k + 0.5);
  for (let y = 0; y < S; y++) {
    const up = ((y + 1) % S) * S, dn = ((y + S - 1) % S) * S, me = y * S;
    for (let x = 0; x < S; x++) {
      const i = me + x;
      bark[i * 4] = b8(127.5 + (h[me + ((x + 1) % S)] - h[me + ((x + S - 1) % S)]) * mx);
      bark[i * 4 + 1] = b8(127.5 + (h[up + x] - h[dn + x]) * my);
      bark[i * 4 + 2] = b8(h[i] * 255);
      bark[i * 4 + 3] = b8(grain[i] * 255);
    }
  }
  const spread = blurred(light, T, T, 6, 4), slowAt = stretch(slow, G);
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      const i = y * T + x, P = gap[y * 2 * S + x * 2];
      glow[i * 4] = b8((light[i] + near[i] * Math.max(0, 1 - P / 0.07) * 0.35) * 255);
      glow[i * 4 + 1] = b8(Math.max(0, 1 - P / 0.1) * 255);
      glow[i * 4 + 2] = b8(spread[i] * 1.9 * 255);
      glow[i * 4 + 3] = b8(((slowAt(x / T, y / T) - 0.5) * 1.7 + 0.5) * 255);
    }
  return { bark, glow };
};
