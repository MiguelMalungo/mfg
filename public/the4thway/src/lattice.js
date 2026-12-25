import * as THREE from 'three';

/*
 * 256 × 256 loose random numbers that repeat. A shader that reads it at (cell + smooth fraction + 0.5) / 256
 * gets smooth value noise for one read of a texture, in place of four sines hashed by hand: the clouds
 * (world.js) and the mist on the water (picture.js) are made of it.
 */
let made = null;
export const latticeTexture = () => {
  if (made) return made;
  const N = 256, data = new Uint8Array(N * N);
  let s = 90210; // (its own dice: nobody else's numbers move)
  for (let i = 0; i < data.length; i++) data[i] = ((s = (s * 16807) % 2147483647) / 2147483647) * 256;
  made = new THREE.DataTexture(data, N, N, THREE.RedFormat);
  made.wrapS = made.wrapT = THREE.RepeatWrapping;
  made.magFilter = made.minFilter = THREE.LinearFilter;
  made.generateMipmaps = false;
  made.unpackAlignment = 1;
  made.needsUpdate = true;
  return made;
};

/** The same noise for shapes that are made here, 0 to 1: what is cut into them can then be found again by a shader. */
export const latticeNoise = (x, y) => {
  const L = latticeTexture().image.data, i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, a = fx * fx * (3 - 2 * fx), b = fy * fy * (3 - 2 * fy);
  const at = (p, q) => L[(q & 255) * 256 + (p & 255)] / 255;
  return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
};
