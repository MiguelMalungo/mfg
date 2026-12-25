import * as THREE from 'three';

/*
 * One small picture of threads, 512 across and 128 along, that repeats both ways: across it changes quickly,
 * along it slowly. The rays of the pillar (pillar.js), the silk (silk.js) and the star (finale.js) are read from
 * it, stretched. It has smaller copies of itself (mip levels), so threads finer than a pixel melt into an even
 * glow instead of crawling.
 *   r: broad (32 across)   g: middle (96)   b: fine (512)   a: broad again, with other dice
 */
let made = null;
export const fibreTexture = () => {
  if (made) return made;
  const W = 512, H = 128;
  let s = 71993; // (its own dice: nobody else's numbers move)
  const dice = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const smooth = (x) => x * x * (3 - 2 * x);
  const layer = (nx, ny) => {
    const g = Float32Array.from({ length: nx * ny }, dice);
    return (x, y) => {
      const u = (x / W) * nx, v = (y / H) * ny;
      const i = Math.floor(u), j = Math.floor(v), f = smooth(u - i), k = smooth(v - j);
      const at = (a, b) => g[(b % ny) * nx + (a % nx)];
      return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - k) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * k;
    };
  };
  const layers = [layer(32, 8), layer(96, 12), layer(512, 16), layer(32, 8)];
  const data = new Uint8Array(W * H * 4);
  for (let y = 0, p = 0; y < H; y++) for (let x = 0; x < W; x++) for (const l of layers) data[p++] = l(x, y) * 255;
  made = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  made.wrapS = made.wrapT = THREE.RepeatWrapping;
  made.magFilter = THREE.LinearFilter;
  made.minFilter = THREE.LinearMipmapLinearFilter;
  made.generateMipmaps = true;
  made.anisotropy = 4;
  made.needsUpdate = true;
  return made;
};
