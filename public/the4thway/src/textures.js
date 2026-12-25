import * as THREE from 'three';
import { noise2, fbm, smoothstep, rng, tileFbm } from './numbers.js';

/**
 * On phones, drawn pixels for each pixel of a one-to-a-point picture, where the look was made (main.js
 * draws finer than that); 1 on computers. What is sized by drawn pixels (point sprites, hair-thin
 * threads, the pillar's thin core) uses it to look as it did there. The water's mirror, which has a
 * size of its own, sets it to 1 while it draws.
 */
export const drawScale = { value: 1 };

/* Procedural textures and noise. Nothing is loaded from disk. */

export { noise2, fbm, smoothstep, rng, tileFbm };

/** Tileable normal map built from summed sine waves (used for water ripples and stone grain). */
export const tileNormalMap = (size = 256, waves = 18, strength = 2.2, seed = 7) => {
  const r = rng(seed);
  const comps = [];
  for (let i = 0; i < waves; i++) {
    const kx = Math.round((r() * 2 - 1) * 9);
    const ky = Math.round((r() * 2 - 1) * 9);
    const k = Math.hypot(kx, ky) || 1;
    comps.push({ kx, ky, amp: 1 / k, ph: r() * Math.PI * 2 });
  }
  // The height at each pixel, once. Every wave runs a whole number of times across the tile, so its
  // value at a pixel depends only on (kx·x + ky·y) modulo the size: one table of sines for each wave,
  // instead of a sine for every wave at four points round every pixel (thirty-six million of them
  // for the two maps the game makes at load; this is the same picture in a twentieth of the time).
  const H = new Float64Array(size * size);
  const table = new Float64Array(size);
  for (const c of comps) {
    for (let n = 0; n < size; n++) table[n] = c.amp * Math.sin((2 * Math.PI * n) / size + c.ph);
    const kx = ((c.kx % size) + size) % size, ky = ((c.ky % size) + size) % size;
    for (let y = 0; y < size; y++) {
      let n = (ky * y) % size;
      const row = y * size;
      for (let x = 0; x < size; x++) {
        H[row + x] += table[n];
        n += kx;
        if (n >= size) n -= size;
      }
    }
  }
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    const up = ((y + 1) % size) * size, down = ((y + size - 1) % size) * size, row = y * size;
    for (let x = 0; x < size; x++) {
      const dx = (H[row + ((x + 1) % size)] - H[row + ((x + size - 1) % size)]) * strength;
      const dy = (H[up + x] - H[down + x]) * strength;
      const len = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      data[i] = (-dx / len * 0.5 + 0.5) * 255;
      data[i + 1] = (-dy / len * 0.5 + 0.5) * 255;
      data[i + 2] = (1 / len * 0.5 + 0.5) * 255;
      data[i + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.needsUpdate = true;
  return tex;
};

/**
 * A texture from a finished drawing that keeps its own copy of the pixels, in ordinary memory.
 * A canvas lives with the graphics: when a phone takes the graphics away from a game left in the
 * background and gives them back, a canvas can come back empty (the standing stones turned black,
 * the lantern lost its pierced metal). These pixels stay, and three.js sends them up again by itself.
 * Use it in place of THREE.CanvasTexture, once the drawing is complete.
 */
const taken = new WeakMap(); // (a drawing used as colour and as relief is copied once, not twice)
export const painted = (canvas) => {
  let pixels = taken.get(canvas);
  if (!pixels) taken.set(canvas, (pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)));
  const t = new THREE.Texture(pixels);
  t.needsUpdate = true;
  return t;
};

/** Soft round glow for sprites. */
export const glowTexture = () => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.25, 'rgba(255,255,255,0.42)');
  grad.addColorStop(0.6, 'rgba(255,255,255,0.09)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return painted(c);
};

/* 3D value noise, so the moon's map has no seam and no pinching at the poles. */
const hash3 = (x, y, z) => {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return n - Math.floor(n);
};
const noise3 = (x, y, z) => {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
  const fx = x - ix, fy = y - iy, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy), uz = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t;
  return l(
    l(l(hash3(ix, iy, iz), hash3(ix + 1, iy, iz), ux), l(hash3(ix, iy + 1, iz), hash3(ix + 1, iy + 1, iz), ux), uy),
    l(l(hash3(ix, iy, iz + 1), hash3(ix + 1, iy, iz + 1), ux), l(hash3(ix, iy + 1, iz + 1), hash3(ix + 1, iy + 1, iz + 1), ux), uy),
    uz,
  );
};
const fbm3 = (x, y, z, oct) => {
  let v = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    v += a * noise3(x * f, y * f, z * f);
    f *= 2.07;
    a *= 0.5;
  }
  return v;
};

/**
 * The moon's face, as an equirectangular map: bright highlands, dark maria (the "seas"),
 * thousands of craters with bright rims, and a few young craters with rays.
 */
export const moonTexture = () => {
  const W = 2048, H = 1024;
  // 1) albedo from noise at half resolution
  const w = W / 2, h = H / 2;
  const base = document.createElement('canvas');
  base.width = w;
  base.height = h;
  const bg = base.getContext('2d');
  const img = bg.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    const lat = (0.5 - (y + 0.5) / h) * Math.PI;
    const cl = Math.cos(lat), sl = Math.sin(lat);
    for (let x = 0; x < w; x++) {
      const lon = ((x + 0.5) / w) * Math.PI * 2;
      const px = cl * Math.cos(lon), py = sl, pz = cl * Math.sin(lon);
      // maria: large connected dark plains, warped so their shores are irregular
      const wx = fbm3(px * 2.1 + 5, py * 2.1, pz * 2.1, 3) - 0.5;
      const m = fbm3(px * 1.25 + wx * 0.9 + 11, py * 1.25 + wx * 0.6, pz * 1.25 + 3, 5);
      // seas with a firm shore and a soft shelf around it
      const mare = (0.62 * smoothstep(0.588, 0.622, m) + 0.38 * smoothstep(0.545, 0.66, m)) * (1 - Math.abs(py) ** 3);
      const rough = fbm3(px * 9, py * 9, pz * 9, 5);
      const fine = fbm3(px * 40, py * 40, pz * 40, 3);
      let v = 0.86 + (rough - 0.5) * 0.26 + (fine - 0.5) * 0.1; // highlands
      v = v * (1 - mare) + (0.55 + (rough - 0.5) * 0.3 + (fine - 0.5) * 0.08) * mare;
      const i = (y * w + x) * 4;
      img.data[i] = 255 * Math.min(1, v * 0.98);
      img.data[i + 1] = 255 * Math.min(1, v);
      img.data[i + 2] = 255 * Math.min(1, v * 1.035);
      img.data[i + 3] = 255;
    }
  }
  bg.putImageData(img, 0, 0);
  // 2) craters at full resolution
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(base, 0, 0, W, H);
  const r = rng(11);
  const crater = (x, y, rad, depth) => {
    const sx = 1 / Math.max(0.25, Math.cos((0.5 - y / H) * Math.PI)); // undo the map's stretch near the poles
    g.save();
    g.translate(x, y);
    g.scale(sx, 1);
    // floor: darker, offset shadow on one side, light on the other (sun from the upper left)
    let grad = g.createRadialGradient(rad * 0.18, rad * 0.18, 0, 0, 0, rad);
    grad.addColorStop(0, `rgba(60,64,74,${0.13 * depth})`);
    grad.addColorStop(0.75, `rgba(60,64,74,${0.09 * depth})`);
    grad.addColorStop(1, 'rgba(60,64,74,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(0, 0, rad, 0, Math.PI * 2);
    g.fill();
    // rim: bright crescent toward the light, dark crescent inside the opposite wall
    g.lineWidth = Math.max(0.8, rad * 0.14);
    g.strokeStyle = `rgba(255,255,255,${0.26 * depth})`;
    g.beginPath();
    g.arc(0, 0, rad, Math.PI * 0.15, Math.PI * 1.15);
    g.stroke();
    g.strokeStyle = `rgba(40,44,54,${0.14 * depth})`;
    g.beginPath();
    g.arc(0, 0, rad * 0.86, Math.PI * 1.1, Math.PI * 2.1);
    g.stroke();
    g.restore();
  };
  // rays first, so later craters sit on top of them
  const rayed = [];
  for (let i = 0; i < 9; i++) rayed.push([r() * W, H * (0.2 + r() * 0.6), 4 + r() * 6]);
  for (const [x, y, rad] of rayed) {
    const sx = 1 / Math.max(0.25, Math.cos((0.5 - y / H) * Math.PI));
    g.save();
    g.translate(x, y);
    g.scale(sx, 1);
    const n = 14 + Math.floor(r() * 12);
    for (let k = 0; k < n; k++) {
      const a = r() * Math.PI * 2;
      const len = rad * (8 + r() * 30);
      const grad = g.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
      grad.addColorStop(0, 'rgba(255,255,255,0.22)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = grad;
      g.lineWidth = 1 + r() * rad * 0.35;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * len, Math.sin(a) * len);
      g.stroke();
    }
    const halo = g.createRadialGradient(0, 0, 0, 0, 0, rad * 3.2);
    halo.addColorStop(0, 'rgba(255,255,255,0.4)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = halo;
    g.beginPath();
    g.arc(0, 0, rad * 3.2, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  for (let i = 0; i < 9000; i++) {
    const big = r();
    const rad = big > 0.992 ? 7 + r() * 9 : big > 0.93 ? 3 + r() * 4 : 0.8 + r() * r() * 2.6;
    crater(r() * W, r() * H, rad, 0.5 + r() * 0.5);
  }
  for (const [x, y, rad] of rayed) crater(x, y, rad, 1);
  const tex = painted(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};

/** Carved text for inscriptions: light letters on transparent. */
export const textTexture = (lines, { width = 1024, height = 512, size = 64, image = null, imageH = 0 } = {}) => {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const g = c.getContext('2d');
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  const font = (px) => `500 ${px}px "Cormorant Garamond", Georgia, "Times New Roman", serif`;
  g.font = font(size);
  // shrink to fit the widest line, so long inscriptions are never cut at the edges
  // a little open tracking, like letters cut by hand (real letter-spacing, not inserted spaces)
  const track = (px) => {
    if ('letterSpacing' in g) g.letterSpacing = `${Math.round(px * 0.06)}px`;
  };
  track(size);
  const widest = Math.max(...lines.map((l) => g.measureText(l).width));
  if (widest > width * 0.95) {
    size = Math.floor((size * width * 0.95) / widest);
    g.font = font(size);
    track(size);
  }
  g.fillStyle = '#ffffff';
  const lh = size * 1.35;
  // an optional carved image above the words
  if (image) g.drawImage(image, (width - image.width * (imageH / image.height)) / 2, 0, image.width * (imageH / image.height), imageH);
  const y0 = imageH + (height - imageH) / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((line, i) => {
    g.fillText(line, width / 2, y0 + i * lh);
  });
  const tex = painted(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
};
