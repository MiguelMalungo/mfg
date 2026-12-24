import * as THREE from 'three';

/*
 * Procedural textures, drawn once at load. Every surface gets three maps from one height field:
 * colour, normal and roughness. All of them tile.
 */

const hash = (x, y) => {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

/**
 * One photograph, one place on the graphics card (2026-12-23). Walls and ceiling ask for the same wallpaper, doors and
 * panelling for the same cherry, two levels for the same brick: each asking loaded the picture and sent it over again,
 * 22 MB a time for the large ones, and a phone has little room. From the second asking on, the first one's picture is
 * shared (the engine keys what it holds by picture and settings); every surface keeps its own scale and turn.
 */
{
  const seen = new Map(), load = THREE.TextureLoader.prototype.load;
  THREE.TextureLoader.prototype.load = function (url, onLoad, onProgress, onError) {
    const key = (this.path ?? '') + url;
    let e = seen.get(key);
    if (!e) {
      seen.set(key, (e = { ready: false, wait: [] }));
      e.first = load.call(this, url, (t) => { e.ready = true; onLoad?.(t); e.wait.splice(0).forEach((w) => w.done()); }, onProgress, (err) => { seen.delete(key); onError?.(err); e.wait.splice(0).forEach((w) => w.fail?.(err)); });
      return e.first;
    }
    const t = new THREE.Texture();
    t.source = e.first.source;
    const done = () => { t.version++; onLoad?.(t); }; // (needsUpdate would send the picture again)
    if (e.ready) Promise.resolve().then(done);
    else e.wait.push({ done, fail: onError });
    return t;
  };
}

/** The random numbers of one tiling, worked out once. (Each corner worked out again for each pixel was most of the loading time.) */
const lattices = new Map();
const lattice = (px, py) => {
  const key = px * 8192 + py;
  let t = lattices.get(key);
  if (!t) {
    t = new Float64Array(px * py);
    for (let y = 0; y < py; y++) for (let x = 0; x < px; x++) t[y * px + x] = hash(x, y);
    lattices.set(key, t);
  }
  return t;
};

/** Value noise with separate periods along x and y, for stretched grain that still tiles. */
const tnoise2 = (x, y, px, py) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const T = lattice(px, py);
  const x0 = ((xi % px) + px) % px, y0 = (((yi % py) + py) % py) * px;
  const x1 = x0 + 1 === px ? 0 : x0 + 1, y1 = y0 + px === px * py ? 0 : y0 + px;
  const a = T[y0 + x0], b = T[y0 + x1], c = T[y1 + x0], d = T[y1 + x1];
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};

/** Stretched tiling fractal noise: `fu` cells across and `fv` cells up at the first octave. */
export const tfbm2 = (u, v, fu, fv, oct = 4) => {
  let s = 0, a = 0.5, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * tnoise2(u * fu, v * fv, fu, fv);
    n += a;
    a *= 0.5;
    fu *= 2;
    fv *= 2;
  }
  return s / n;
};

/** Tiling fractal noise on the unit square; `freq` lattice cells across at the first octave. */
export const tfbm = (u, v, freq = 4, oct = 5) => {
  let s = 0, a = 0.5, f = freq, n = 0;
  for (let i = 0; i < oct; i++) {
    s += a * tnoise2(u * f, v * f, f, f);
    n += a;
    a *= 0.5;
    f *= 2;
  }
  return s / n;
};

export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const rng = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) | 0;
  return (seed >>> 0) / 4294967295;
};

const canvasTex = (data, size, srgb) => {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  ctx.putImageData(new ImageData(data, size, size), 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/**
 * Builds { map, normalMap, roughnessMap } from a per-pixel function.
 * fn(u, v) → { h, r, g, b, rough }: height (any range), linear-ish colour 0..1, roughness 0..1.
 */
export const surface = (size, fn, bump = 2) => {
  const H = new Float32Array(size * size);
  const col = new Uint8ClampedArray(size * size * 4);
  const rgh = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const o = fn((x + 0.5) / size, (y + 0.5) / size);
      const i = y * size + x;
      H[i] = o.h;
      col[i * 4] = Math.pow(Math.max(0, o.r), 1 / 2.2) * 255;
      col[i * 4 + 1] = Math.pow(Math.max(0, o.g), 1 / 2.2) * 255;
      col[i * 4 + 2] = Math.pow(Math.max(0, o.b), 1 / 2.2) * 255;
      col[i * 4 + 3] = 255;
      // three reads roughness from G and metalness from B
      rgh[i * 4] = 255;
      rgh[i * 4 + 1] = o.rough * 255;
      rgh[i * 4 + 2] = 0;
      rgh[i * 4 + 3] = 255;
    }
  const nrm = new Uint8ClampedArray(size * size * 4);
  const at = (x, y) => H[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * bump * size * 0.01;
      const dy = (at(x, y + 1) - at(x, y - 1)) * bump * size * 0.01;
      const l = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      nrm[i] = (-dx / l) * 127.5 + 127.5;
      // canvas rows run top to bottom, texture v runs bottom to top
      nrm[i + 1] = (dy / l) * 127.5 + 127.5;
      nrm[i + 2] = (1 / l) * 127.5 + 127.5;
      nrm[i + 3] = 255;
    }
  return { map: canvasTex(col, size, true), normalMap: canvasTex(nrm, size, false), roughnessMap: canvasTex(rgh, size, false) };
};

/** The same three maps in one flat colour (0..255), to hold a surface's place until its photographs are here: with the maps there from the start, nothing is compiled twice. */
export const plain = (r, g, b, rough = 200) => {
  const one = (c, srgb) => {
    const t = new THREE.DataTexture(new Uint8Array([...c, 255]), 1, 1);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  };
  return { map: one([r, g, b], true), normalMap: one([128, 128, 255]), roughnessMap: one([255, rough, 0]) };
};

/**
 * Herringbone parquet, worn and polished (the corridor floor of the references).
 * Planks are 1×N cells; the pattern repeats every 2N cells, so `cells` must be a multiple of 2N.
 */
export const parquet = (size = 1024, N = 4, cells = 16) => {
  const P = 2 * N;
  return surface(size, (u, v) => {
    const x = u * cells, y = v * cells;
    const i = Math.floor(x), j = Math.floor(y);
    const s = (((i - j) % P) + P) % P;
    let along, across, id;
    if (s < N) {
      along = (s + (x - i)) / N;
      across = y - j;
      id = hash((((i - s) % cells) + cells) % cells, j + 31);
    } else {
      const t = s - N;
      along = (N - 1 - t + (y - j)) / N;
      across = x - i;
      id = hash(i + 57, (((j - (N - 1 - t)) % cells) + cells) % cells);
    }
    // the gaps between planks
    const edge = Math.min(across, 1 - across, along * N, (1 - along) * N);
    const groove = smooth(0.0, 0.07, edge);
    // grain runs along the plank
    const gu = s < N ? u : v, gv = s < N ? v : u;
    const grain = tfbm2(gu + id * 0.37, gv + id * 0.61, 12, 180, 4);
    const pores = tfbm2(gu + 0.3, gv, 60, 700, 2);
    const wear = tfbm(u + 0.3, v + 0.7, 3, 4); // big soft patches where the polish has gone
    const stain = tfbm(u + id, v, 6, 3);
    const tone = 0.55 + 0.6 * id + 0.35 * (grain - 0.5);
    const base = [0.105 * tone, 0.062 * tone, 0.03 * tone];
    const dirt = (1 - groove) * 0.85 + smooth(0.55, 0.8, stain) * 0.35;
    const k = 1 - Math.min(1, dirt);
    return {
      h: groove * 0.8 + grain * 0.12 + pores * 0.05 + (id - 0.5) * 0.12,
      r: base[0] * k,
      g: base[1] * k,
      b: base[2] * k,
      // polished where walked on, dull in the gaps and the worn patches
      rough: Math.min(1, 0.2 + 0.3 * smooth(0.45, 0.75, wear) + 0.25 * (pores - 0.5) + (1 - groove) * 0.5 + 0.1 * id),
    };
  }, 2.4);
};

/** Old wallpaper over plaster: faint vertical stripes and a damask, grime running down, cracks. */
export const wallpaper = (size = 1024) =>
  surface(size, (u, v) => {
    const n = tfbm(u, v, 5, 5);
    const fine = tfbm(u, v, 180, 2); // paper fibre
    const streak = tfbm2(u, v + 0.4, 26, 2, 3); // long vertical runs (v is up)
    const stripe = 0.5 + 0.5 * Math.cos(u * Math.PI * 2 * 8);
    const dam = Math.sin(u * Math.PI * 2 * 8) * Math.sin(v * Math.PI * 2 * 8 + Math.sin(u * Math.PI * 16) * 1.2);
    const pattern = smooth(0.25, 0.6, dam) * 0.5 + stripe * 0.25;
    const grime = smooth(0.4, 0.75, streak) * 0.6 + smooth(0.5, 0.8, n) * 0.4;
    // hairline cracks only where the paper is already stained
    const crack = smooth(0.0028, 0.0, Math.abs(tfbm(u + 3.1, v + 1.7, 3, 4) - 0.5)) * smooth(0.45, 0.7, n);
    const t = (0.75 + 0.3 * pattern) * (1 - 0.6 * grime) * (1 - 0.5 * crack);
    return {
      h: fine * 0.1 + pattern * 0.12 - crack * 0.5 + n * 0.03,
      r: 0.16 * t,
      g: 0.125 * t,
      b: 0.07 * t,
      rough: Math.min(1, 0.78 + 0.2 * grime - 0.12 * pattern),
    };
  }, 1.6);

/** Dark wood panelling: `cols` framed panels across the tile, with grain. */
export const panelling = (size = 1024, cols = 2) =>
  surface(size, (u, v) => {
    const pu = (u * cols) % 1;
    const m = 0.11; // frame width as a fraction of the panel
    const inner = Math.min(pu - m, 1 - m - pu, v - 0.1, 0.9 - v);
    const frame = smooth(-0.012, 0.012, -inner); // 1 on the frame, 0 in the field
    const bevel = smooth(0.0, 0.05, inner) * (1 - frame);
    // grain: vertical on the field and the stiles, horizontal on the rails
    const rail = v < 0.1 || v > 0.9;
    const g = rail ? tfbm2(u, v, 6, 160, 4) : tfbm2(u, v, 160, 5, 4);
    const big = tfbm(u, v, 4, 4);
    const t = (0.7 + 0.6 * (g - 0.5) + 0.3 * (big - 0.5)) * (0.75 + 0.25 * frame);
    return {
      h: frame * 0.9 + bevel * 0.5 + g * 0.035,
      r: 0.055 * t,
      g: 0.034 * t,
      b: 0.018 * t,
      rough: 0.45 + 0.2 * (g - 0.5) + 0.2 * (1 - smooth(0.3, 0.7, big)),
    };
  }, 1.5);

/**
 * Old dark wood, plain: long grain running along v, wider figure across it, worn and stained in
 * patches. For the modelled doors and panelling (joinery.js), which bring their own relief.
 */
export const wood = (size = 512) =>
  surface(size, (u, v) => {
    const fig = tfbm2(u, v, 9, 2, 4); // the figure of the board: slow bands across it
    const g = tfbm2(u + fig * 0.01, v, 110, 2, 4); // fine grain lines along it
    const pore = tfbm2(u, v, 260, 14, 2);
    const stain = tfbm(u + 0.3, v + 0.7, 3, 4);
    const t = (0.66 + 0.45 * (fig - 0.5) + 0.3 * (g - 0.5)) * (0.72 + 0.5 * stain);
    return {
      h: g * 0.5 + pore * 0.25 + fig * 0.2,
      r: 0.074 * t,
      g: 0.043 * t,
      b: 0.021 * t,
      // polished where hands and years have rubbed it, dull in the stains
      rough: 0.52 + 0.2 * (1 - smooth(0.35, 0.7, stain)) + 0.1 * (pore - 0.5),
    };
  }, 1.1);

/** Coarse burlap: an over-under weave with slubs. */
export const burlap = (size = 512, threads = 48) =>
  surface(size, (u, v) => {
    const x = u * threads, y = v * threads;
    const wob = tfbm(u, v, 8, 3) - 0.5;
    const fx = x + wob * 0.6, fy = y + wob * 0.6;
    const cx = Math.floor(fx), cy = Math.floor(fy);
    const over = (cx + cy) % 2 === 0;
    const a = Math.sin((fx - cx) * Math.PI), b = Math.sin((fy - cy) * Math.PI);
    const warp = b * (over ? 1 : 0.55), weft = a * (over ? 0.55 : 1);
    const h = Math.max(warp, weft);
    const slub = tfbm(u, v, 24, 2);
    const hole = (1 - a) * (1 - b);
    const big = tfbm(u + 0.5, v, 3, 4);
    const t = (0.55 + 0.5 * h) * (0.75 + 0.5 * slub) * (0.7 + 0.5 * big) * (1 - 0.7 * smooth(0.5, 1, hole));
    return { h: h + slub * 0.3, r: 0.105 * t, g: 0.078 * t, b: 0.043 * t, rough: 0.95 };
  }, 3);

/** Stone flags for the stair behind the door. */
export const stone = (size = 512) =>
  surface(size, (u, v) => {
    const n = tfbm(u, v, 6, 5);
    const f = tfbm(u, v, 40, 3);
    const t = 0.6 + 0.6 * n;
    return { h: n * 0.8 + f * 0.25, r: 0.085 * t, g: 0.075 * t, b: 0.055 * t, rough: 0.8 + 0.15 * f };
  }, 2.5);

/** Soft round glow for halos. */
/** The glow round one candle flame: bright at the wick, gone within a hand, with no edge (a straight ramp showed as a disc). */
export const flameGlowTexture = (size = 128) => {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d'), d = x.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const r = Math.min(1, Math.hypot((i % size) + 0.5 - size / 2, Math.floor(i / size) + 0.5 - size / 2) / (size / 2));
    const a = Math.pow(1 - r, 2.4) / (1 + Math.pow(r / 0.075, 1.9));
    d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255 * Math.pow(a, 1 / 2.2);
    d.data[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/**
 * A glow: bright and small in the middle, then a long soft fall that ends without an edge. (A painted gradient ended in
 * a visible rim, and its 256 steps showed as rings: this one is worked out, in half floats.)
 */
export const glowTexture = (size = 128) => {
  const d = new Uint16Array(size * size * 4), one = THREE.DataUtils.toHalfFloat(1);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const r2 = (((x + 0.5) / size) * 2 - 1) ** 2 + (((y + 0.5) / size) * 2 - 1) ** 2, i = (y * size + x) * 4;
      const end = Math.max(0, 1 - r2);
      d[i] = d[i + 1] = d[i + 2] = one;
      d[i + 3] = THREE.DataUtils.toHalfFloat(end * end * (0.62 * Math.exp(-r2 / 0.0085) + 0.30 * Math.exp(-r2 / 0.055) + 0.13 * Math.exp(-r2 / 0.30)));
    }
  const t = new THREE.DataTexture(d, size, size, THREE.RGBAFormat, THREE.HalfFloatType);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
};
