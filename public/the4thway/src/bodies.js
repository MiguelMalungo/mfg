/*
 * One dressed body as tools/drape/make.mjs wrote it (assets/people/<who>/body.bin): a scanned head and hands in
 * cloth that was cut, sewn and dropped on them, standing at ease on the 27 bones that ever move, and the walk.
 * All in one skin and one draw call. Two nets in one index: the full one, and a third of it for whoever is far
 * off or only seen in the water (the first `near` numbers, the next `far`: see people.js `onBeforeRender`).
 */
import * as THREE from 'three';
import { fetchFile } from './files.js';

export const loadBody = async (url) => {
  const buf = await (await fetchFile(url)).arrayBuffer(), size = new DataView(buf).getUint32(0, true);
  const H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, size)));
  let at = 4 + size;
  const take = (T, n) => {
    const a = new T(buf, at, n);
    at += Math.ceil((n * T.BYTES_PER_ELEMENT) / 4) * 4;
    return a;
  };
  const B = H.bones.length, V = H.v;
  const bind = take(Float32Array, B * 16), pos = take(Int16Array, V * 3), uv = take(Int16Array, V * 2), nor = take(Int8Array, V * 3);
  const wear = take(Uint8Array, V * 4), si = take(Uint8Array, V * 4), sw = take(Uint8Array, V * 4);
  const index = take(Uint16Array, H.near), light = take(Uint16Array, H.far), quats = take(Int16Array, B * H.frames * 4), hips = take(Float32Array, H.frames * 3);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(pos, (x) => x / 100), 3)); // centimetres
  geo.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(nor, (x) => x / 127), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from(uv, (x) => x / 16384), 2));
  // wear: 0 the scan, 0.5 a bare foot, 1 linen · how open to the sky · how far from a hem (1: six centimetres) · how near the scan's old clothes
  // The trousers are the parts of the linen that reach below the knee. They are marked (0.9 for 1), so that people.js can
  // draw them a little further from the eye: at each step the thigh came through the tunic's hem at the back.
  {
    const up = Uint16Array.from({ length: V }, (_, i) => i), top = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
    const same = new Map(), low = new Int16Array(V).fill(32767);
    for (let i = 0; i < V; i++) {
      const k = `${pos[i * 3]},${pos[i * 3 + 1]},${pos[i * 3 + 2]}`, o = same.get(k);
      if (o === undefined) same.set(k, i);
      else up[top(i)] = top(o);
    }
    for (let t = 0; t < H.near; t += 3) for (const j of [1, 2]) up[top(index[t + j])] = top(index[t]);
    for (let i = 0; i < V; i++) if (wear[i * 4] > 191) low[top(i)] = Math.min(low[top(i)], pos[i * 3 + 1]);
    for (let i = 0; i < V; i++) if (wear[i * 4] > 191 && low[top(i)] < 3000) wear[i * 4] = 230;
  }
  geo.setAttribute('wear', new THREE.BufferAttribute(wear, 4, true));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4, true));
  const all = new Uint16Array(H.near + H.far);
  all.set(index);
  all.set(light, H.near);
  geo.setIndex(new THREE.BufferAttribute(all, 1));
  // the feet, and the cloth that hangs about them: what is under the water is drawn by itself (people.js)
  const feet = new THREE.BufferGeometry();
  for (const k of ['position', 'normal', 'wear', 'skinIndex', 'skinWeight']) feet.setAttribute(k, geo.attributes[k]);
  const low3 = [];
  for (let t = 0; t < H.near; t += 3) if ([0, 1, 2].some((j) => pos[index[t + j] * 3 + 1] < 1800)) low3.push(index[t], index[t + 1], index[t + 2]);
  feet.setIndex(new THREE.BufferAttribute(new Uint16Array(low3), 1));
  geo.userData = { crown: new THREE.Vector3().fromArray(H.crown), near: H.near, far: H.far, feet };

  const bones = H.bones.map((b) => {
    const o = new THREE.Bone();
    o.name = b.name;
    o.position.fromArray(b.t);
    o.quaternion.fromArray(b.q);
    return o;
  });
  const src = new THREE.Group();
  H.bones.forEach((b, i) => (b.parent < 0 ? src : bones[b.parent]).add(bones[i]));
  const mesh = new THREE.SkinnedMesh(geo, undefined);
  src.add(mesh);
  src.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(bones, bones.map((_, i) => new THREE.Matrix4().fromArray(bind, i * 16).invert())), new THREE.Matrix4());

  const times = Float32Array.from({ length: H.frames }, (_, k) => k / H.fps);
  const walk = new THREE.AnimationClip('walk', -1, [
    ...H.bones.map((b, i) => new THREE.QuaternionKeyframeTrack(`${b.name}.quaternion`, times, Float32Array.from(quats.subarray(i * H.frames * 4, (i + 1) * H.frames * 4), (x) => x / 32767))),
    new THREE.VectorKeyframeTrack('hip.position', times, hips.slice()),
  ]);
  return { src, walk, look: new THREE.Quaternion().fromArray(H.look) };
};
