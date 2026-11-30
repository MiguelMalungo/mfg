/*
 * Sculpture made outside the game (tools/faces_pack.py writes the files): reads one piece into a geometry.
 *
 * A piece's file: a 4-byte length, a JSON header { points, triangles, lo, hi, light?, ref? }, then positions (uint16 x 3,
 * fractions of the box lo..hi, padded to 4 bytes), normals (int8 x 4), marks (uint8 x 4: `c0`), light (uint16 x 4: `c1`,
 * only if the header says so) and triangles (uint32 x 3).
 */
import * as THREE from 'three/webgpu';

export async function loadPiece(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = await res.arrayBuffer();
  const n = new Uint32Array(buf, 0, 1)[0];
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)).replace(/\0+$/, ''));
  const { points: P, triangles: T, lo, hi } = head;
  let o = 4 + n;
  const q = new Uint16Array(buf, o, P * 3);
  o += (P * 6 + 3) & ~3;
  const nq = new Int8Array(buf, o, P * 4);
  o += P * 4;
  const c0 = new Uint8Array(buf.slice(o, o + P * 4));
  o += P * 4;
  const pos = new Float32Array(P * 3);
  const nor = new Float32Array(P * 3);
  for (let i = 0; i < P; i++) {
    for (let k = 0; k < 3; k++) {
      pos[i * 3 + k] = lo[k] + (q[i * 3 + k] / 65535) * (hi[k] - lo[k]);
      nor[i * 3 + k] = nq[i * 4 + k] / 127;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('c0', new THREE.BufferAttribute(c0, 4, true));
  if (head.light) {
    const l = new Uint16Array(buf, o, P * 4);
    o += P * 8;
    const c1 = new Float32Array(P * 4);
    for (let i = 0; i < P * 4; i++) c1[i] = l[i] / 65535;
    geo.setAttribute('c1', new THREE.BufferAttribute(c1, 4));
  }
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(buf.slice(o, o + T * 12)), 1));
  geo.computeBoundingSphere();
  geo.computeBoundingBox();
  return { geo, head };
}
