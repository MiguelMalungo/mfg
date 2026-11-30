/*
 * World 7, The Receiver: the masks of the painted dream. After the owner's reference 14
 * (refs/look/video/14-masks-void.mp4): carved masks, black, red earth and weathered pale, adrift in a deep teal
 * void, trailing dark fibres.
 *
 * In the dream the hall's walls have given way to the deep, the tree's twigs are dark fibres, and where its horns
 * hung there hang faces: still, carved, eyes closed (nothing human is animated: they drift as carved wood drifts,
 * and do nothing else). What you look straight at moves aside: here things give way when you push.
 *
 * The four masks are sculpture (tools/receiver_masks.py: clay by numbers; thinned and lit in Blender,
 * blender/build_receiver_masks.py; assets/receiver/mask0..3.bin): one with a round open mouth and a crest of
 * horns, a long one with a square mouth and a plaited band, an egg of a face with its crown carved in rows, and
 * one with ringed horns and a beard. Each point carries what it is (face or crest), how proud of the surface it
 * stands (paint wears off there first), and how much open air it sees. Their paint is laid on here, from where a
 * point is on the mask, so nothing was unwrapped.
 *
 * Eighty hang in the dream, and each carving in two paints, so that there are eight kinds to the eye: white clay
 * and worn gilding; polished black and stained bone; red earth and yellow ochre; chipped black and ember red.
 * (The owner, shown forty of them in the picture's own dark paints: "more quantitty you can repeat them twice or
 * something and maybe at a different color since i dont even see them".) They are lit to stand out of the deep:
 * a soft light from the side you stand on, and a pale edge all round.
 * The fibres are part of each mask: fine cords tied on behind, never drawn thinner than most of a pixel.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, float, attribute, texture, positionGeometry, positionLocal, normalLocal, positionWorld, normalWorld, cameraPosition, instanceIndex, screenCoordinate, interleavedGradientNoise,
  max, min, mix, smoothstep, pow, dot, length, normalize, step, hash, mx_worley_noise_vec2,
} from 'three/tsl';
import { C } from '../../lib/look.js';
import { loadPiece } from '../../lib/statue.js';

const DIR = 'assets/receiver/';
const KINDS = 4;
const TALL = 1.9; // a mask's face is this many times its `size` high (metres)
const THREAD = 0.006; // a fibre's thickness is stored against this (tools/receiver_masks.py, pack)
const PAINTS = 2; // each carving hangs in two paints
const COUNT = 80;

/**
 * A square of four unlike noises that repeats without a seam. The masks' paint looks its unevenness up here: a
 * look-up costs far less than working noise out, and it is paid for at every point of every mask on screen.
 */
function noiseSquare(size = 256) {
  const data = new Uint8Array(size * size * 4);
  let seed = 97;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const acc = new Float32Array(size * size);
  for (let ch = 0; ch < 4; ch++) {
    acc.fill(0);
    let amp = 1;
    for (const cells of [8, 16, 32]) {
      // (three sizes of unevenness in each)
      const lat = Float32Array.from({ length: cells * cells }, rnd);
      const at = (i, j) => lat[(j % cells) * cells + (i % cells)];
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const fx = (x / size) * cells, fy = (y / size) * cells, i = Math.floor(fx), j = Math.floor(fy);
          let a = fx - i, b = fy - j;
          a = a * a * (3 - 2 * a);
          b = b * b * (3 - 2 * b);
          acc[y * size + x] += amp * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b);
        }
      amp *= 0.5;
    }
    let lo = Infinity, hi = -Infinity;
    for (const v of acc) (lo = Math.min(lo, v)), (hi = Math.max(hi, v));
    for (let k = 0; k < size * size; k++) data[k * 4 + ch] = Math.round(((acc[k] - lo) / (hi - lo)) * 255);
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.colorSpace = THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

/** `clear`: a place they keep away from (where you sit), so that none hangs in your face. */
export async function makeMasks(E, scene, hall, tree, clear = null) {
  const { u, VOID0, VOID1 } = hall;
  const FULL = E.Q.full;
  const pieces = await Promise.all([...Array(KINDS).keys()].map((k) => loadPiece(`${DIR}mask${k}.bin`)));
  // a mask's own axes are x forward, y up, z its right: turned here so that its face looks along +z
  for (const { geo } of pieces) {
    for (const name of ['position', 'normal']) {
      const a = geo.attributes[name].array;
      for (let i = 0; i < a.length; i += 3) {
        const x = a[i], z = a[i + 2];
        a[i] = -z;
        a[i + 2] = x;
      }
    }
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
  }
  const noiseT = noiseSquare();

  // where they hang: where the larger horns hung and farther out, some much farther (they fill the deep about the
  // tree, not only its crown), each clear of the others; the four carvings in turn, and each in its two paints in turn
  const spots = [];
  const frac = (x) => x - Math.floor(x);
  let n = 0;
  for (const h of tree.horns.filter((h) => h.station === undefined && h.mid.y > 4.6).sort((a, b) => b.r - a.r)) {
    n++;
    const out = 1.12 + 0.8 * frac(n * 0.618034);
    const base = new THREE.Vector3(h.mid.x * out, h.mid.y * (0.94 + 0.2 * frac(n * 0.381966)), h.mid.z * out), size = 0.44 + h.r * 0.8;
    if (clear && base.distanceTo(clear) < 6.5) continue;
    if (spots.every((o) => o.base.distanceTo(base) > (o.size + size) * 1.5)) spots.push({ base, size });
    if (spots.length >= COUNT) break;
  }
  let seed = 41;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const items = spots.map((sp, i) => ({
    base: sp.base, size: sp.size, kind: i % KINDS, paint: (i >> 2) % PAINTS,
    // (no two of a kind quite alike: each a little broader or longer than the next, as carvings of one pattern are)
    wide: 0.9 + rnd() * 0.22, long: 0.93 + rnd() * 0.16,
    yaw: (rnd() - 0.5) * 1.5, pitch: (rnd() - 0.5) * 0.6, roll: (rnd() - 0.5) * 0.5,
    f: [0.07 + rnd() * 0.06, 0.06 + rnd() * 0.05, 0.05 + rnd() * 0.06], ph: [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28],
    push: new THREE.Vector3(),
  }));

  // the dream's own light: pale, soft, from above and to the left of wherever you stand
  const KEY = vec3(0.86, 0.9, 0.84);
  const keyDir = uniform(new THREE.Vector3(-0.42, 0.6, 0.68).normalize());
  const L = keyDir;
  const meshes = [];
  for (let kind = 0; kind < KINDS; kind++)
    for (let paint = 0; paint < PAINTS; paint++) {
      const mine = items.filter((it) => it.kind === kind && it.paint === paint);
      if (!mine.length) continue;
      const g = pieces[kind].geo.clone();
      g.setAttribute('iScale', new THREE.InstancedBufferAttribute(new Float32Array(mine.map((it) => it.size * TALL)), 1));
      const m = new THREE.MeshBasicNodeMaterial();
      const c0 = attribute('c0', 'vec4'), c1 = attribute('c1', 'vec4'), big = attribute('iScale', 'float');
      const fibre = c0.w;
      const pg = positionGeometry; // the mask's own measure: x across, y up (the face from -0.5 to 0.5), z out of the face
      const V = normalize(cameraPosition.sub(positionWorld));
      const tone = hash(instanceIndex.add(kind * 31 + paint * 17 + 7));
      const crest = c0.x, proud = c0.y, air = c1.x;
      // the wood's and the paint's own unevenness, three sizes of it and the grain, each mask's its own: looked up
      // in the square of noises, laid flat on the face
      const q = pg.add(tone.mul(13));
      const flat = vec2(q.x.add(q.z.mul(0.37)), q.y.add(q.z.mul(0.21)));
      const broad = texture(noiseT, flat.mul(0.42)).r;
      const mid = texture(noiseT, flat.mul(1.5).add(0.31)).g;
      const fine = texture(noiseT, flat.mul(6.5).add(0.17)).b;
      const grain = texture(noiseT, vec2(flat.x.mul(8), flat.y.mul(0.7)).add(0.53)).a; // the wood's grain runs up the mask
      // (cut wood and old paint are never smooth: the light meets a slightly rough face)
      const rough = vec3(fine, grain, mid).sub(0.5);
      const polished = kind === 1 && paint === 0;
      const N = normalize(normalize(normalWorld).add(rough.mul(polished ? 0.12 : 0.3)));
      const hollow = smoothstep(0.95, 0.45, air); // where dirt gathers and paint stays
      const ridge = smoothstep(0.56, 0.86, proud); // where hands and weather reach first
      const band = smoothstep(0.08, 0.3, crest).mul(smoothstep(0.98, 0.7, crest)); // the plait across the brow (carvings 1 and 3)
      const wear = (at) => smoothstep(at, at + 0.035, broad.mul(0.5).add(mid.mul(0.34)).add(fine.mul(0.2)).sub(ridge.mul(0.2)).add(hollow.mul(0.1)));
      const chips = (at) => smoothstep(at, at + 0.035, mid.mul(0.5).add(fine.mul(0.3)).add(broad.mul(0.28)).add(ridge.mul(0.16)).sub(hollow.mul(0.3)));
      // (a crack runs where two cells of dried clay meet; the cells are laid flat on the face too)
      const cracked = () => {
        const cell = mx_worley_noise_vec2(flat.mul(10));
        const side = smoothstep(-0.12, 0.1, pg.x.mul(tone.sub(0.5).sign())).mul(0.85).add(0.15); // (more on one side of the head, as in the picture)
        return smoothstep(0.07, 0.015, cell.y.sub(cell.x)).mul(smoothstep(0.35, 0.6, texture(noiseT, flat.mul(0.2).add(0.7)).g)).mul(side);
      };
      const darkWood = mix(C('#2A231B'), C('#4A3C2C'), grain);
      let albedo, sheenK = float(0);
      if (kind === 0 && paint === 0) {
        // white clay over dark wood, flaked off in patches, first where the form stands proud; a dark crest
        const clay = mix(C('#8F8A74'), C('#DDD6BC'), mid.mul(0.6).add(fine.mul(0.4))).mul(float(1).sub(hollow.mul(0.45)));
        const face = mix(darkWood, clay, wear(0.41).mul(fine.mul(0.25).add(0.8)));
        albedo = mix(face, mix(C('#14110D'), C('#33281E'), grain).mul(mid.mul(0.5).add(0.7)), crest);
        sheenK = crest.mul(0.35);
      } else if (kind === 0) {
        // gilded once: gold leaf worn through to its red ground; the crest dark, gold left on its edges
        const ground = mix(C('#2E150D'), C('#4E2414'), grain);
        const gold = mix(C('#8E6C24'), C('#E2BC64'), mid.mul(0.5).add(fine.mul(0.5))).mul(float(1).sub(hollow.mul(0.55)));
        const kept = smoothstep(0.4, 0.44, mid.mul(0.45).add(fine.mul(0.35)).add(broad.mul(0.24)).sub(ridge.mul(0.16)).add(hollow.mul(0.1)));
        const face = mix(ground, gold.mul(0.82), kept);
        const cap = mix(mix(C('#0E1C1F'), C('#20383C'), grain), gold.mul(0.7), ridge.mul(0.55));
        albedo = mix(face, cap, crest);
        sheenK = kept.mul(1.3); // (gold is known by its gleam more than by its colour)
      } else if (kind === 1 && paint === 0) {
        // black and polished, greyed a little where it is worn; its band a plait of pale fibre
        const black = mix(C('#1A242E'), C('#3A4C5A'), broad.mul(0.5).add(ridge.mul(0.5))).mul(grain.mul(0.3).add(0.82)).mul(float(1).sub(hollow.mul(0.5)));
        albedo = mix(black, mix(C('#6E5632'), C('#C0A066'), fine), band.mul(0.85));
        sheenK = float(1).sub(band).mul(1.6);
      } else if (kind === 1) {
        // bone: pale, stained brown where it was handled and in every hollow; its band dyed red
        const bone = mix(C('#8E866E'), C('#E6DEC4'), mid.mul(0.5).add(broad.mul(0.5))).mul(fine.mul(0.2).add(0.86));
        const stained = mix(bone, C('#4A3826'), smoothstep(0.58, 0.72, broad.mul(0.6).add(mid.mul(0.4))).mul(0.55)).mul(float(1).sub(hollow.mul(0.7)));
        albedo = mix(stained, mix(C('#5E1E10'), C('#A23C20'), fine), band.mul(0.9));
        sheenK = float(0.25);
      } else if (kind === 2) {
        // dried earth, cracked: red, or yellow ochre; dusty where it stands proud, darker in the cuts
        const earth = (paint === 0 ? mix(C('#4E1E11'), C('#A24827'), broad.mul(0.5).add(mid.mul(0.5))) : mix(C('#4E3A14'), C('#C2943E'), broad.mul(0.55).add(mid.mul(0.45)))).mul(fine.mul(0.35).add(0.8));
        const dusty = mix(earth, paint === 0 ? C('#B57E5C') : C('#DCC489'), ridge.mul(mid).mul(0.55));
        albedo = dusty.mul(float(1).sub(cracked().mul(0.8))).mul(float(1).sub(hollow.mul(0.5))).mul(broad.mul(0.3).add(0.82));
      } else if (paint === 0) {
        // black, its paint chipped to the pale wood on cheek and brow and nose; ringed horns of grey horn; a pale plait
        const black = mix(C('#18222A'), C('#32424C'), broad).mul(grain.mul(0.3).add(0.82)).mul(float(1).sub(hollow.mul(0.5)));
        const chipped = chips(0.6);
        const face = mix(black, mix(C('#7A6238'), C('#D0C090'), fine), chipped.mul(0.9));
        const horn = mix(C('#3A3228'), C('#7C705E'), grain).mul(float(1).sub(smoothstep(0.5, 0.3, proud).mul(0.5)));
        albedo = mix(mix(face, mix(C('#6E5632'), C('#C0A066'), fine), band.mul(0.85)), horn, smoothstep(0.9, 1.0, crest));
        sheenK = float(1).sub(chipped).mul(1.2);
      } else {
        // ember red, chipped to dark wood; a gilded plait; dark horns with their rings worn pale
        const red = mix(C('#701F10'), C('#D0562C'), broad.mul(0.5).add(mid.mul(0.5))).mul(fine.mul(0.3).add(0.82)).mul(float(1).sub(hollow.mul(0.45)));
        const chipped = chips(0.62);
        const face = mix(red, darkWood, chipped.mul(0.9));
        const horn = mix(mix(C('#241C14'), C('#4E4030'), grain), C('#B9A070'), smoothstep(0.62, 0.9, proud).mul(0.6));
        albedo = mix(mix(face, mix(C('#8E6C28'), C('#E6BE62'), fine), band.mul(0.9)), horn, smoothstep(0.9, 1.0, crest));
        sheenK = float(1).sub(chipped).mul(0.4);
      }
      const lam = pow(dot(N, L).mul(0.5).add(0.5), 1.6);
      // (what is polished shows its form by what it gives back: a broad pale gleam from the light)
      const hv = max(dot(normalize(L.add(V)), N), 0);
      const rim = pow(float(1).sub(max(dot(N, V), 0)), 3);
      const sheen = pow(hv, 40).mul(1.3).add(pow(hv, 7).mul(0.34)).add(rim.mul(0.5)).mul(sheenK);
      const light = KEY.mul(lam.mul(1.7).add(sheen)).add(VOID1.mul(N.y.mul(0.3).add(0.7)).mul(1.1)).mul(air.mul(0.92).add(0.08));
      // (and a pale edge all round, so that each stands off the deep behind it)
      const face = albedo.mul(light).add(vec3(0.3, 0.52, 0.55).mul(rim).mul(air).mul(0.32));
      // the fibres: all but black, a little of the deep's own light along their edges
      const cord = VOID0.mul(0.22).add(VOID1.mul(rim).mul(0.14));
      m.colorNode = mix(face, cord, fibre).mul(u.way.y);

      // a fibre is never drawn thinner than most of a pixel: it is widened, and what was added is thinned out again
      const thick = c1.z.mul(THREAD).mul(big);
      const least = (p) => length(cameraPosition.sub(p)).mul(E.pixelAngle).mul(0.55);
      m.positionNode = positionLocal.add(normalize(normalLocal).mul(max(least(positionLocal).sub(thick), 0)).mul(fibre));
      // they come out of the deep as the dream comes, and go back into it
      const grainy = FULL ? interleavedGradientNoise(screenCoordinate.add(u.frame.mul(5.588238))) : float(0.5);
      const cover = mix(float(1), min(float(1), thick.div(least(positionWorld))).mul(c1.y.mul(c1.y).mul(-0.55).add(1)), fibre);
      m.opacityNode = step(grainy, u.way.y.mul(1.2).sub(0.08).mul(cover));
      m.alphaTest = 0.5;
      const mesh = new THREE.InstancedMesh(g, m, mine.length);
      mesh.frustumCulled = false;
      mesh.visible = false;
      scene.add(mesh);
      meshes.push({ mesh, mine });
    }

  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(0, 0, 0, 'YXZ'), sc = new THREE.Vector3(), at = new THREE.Vector3();
  const f = new THREE.Vector3(), v = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0);
  return {
    items, meshes,
    /** Sets every face where it drifts now; `eye`, `fwd`: what you look along (what lies on it gives way). */
    update(dt, t, eye, fwd, toward) {
      const on = u.way.value.y > 0.004;
      for (const { mesh } of meshes) mesh.visible = on;
      if (!on) return;
      keyDir.value.set(-0.42, 0.6, 0.68).normalize().applyAxisAngle(UPV, toward);
      for (const { mesh, mine } of meshes) {
        mine.forEach((it, i) => {
          at.set(it.base.x + Math.sin(t * it.f[0] + it.ph[0]) * 0.55, it.base.y + Math.sin(t * it.f[1] + it.ph[1]) * 0.5, it.base.z + Math.cos(t * it.f[2] + it.ph[2]) * 0.55);
          // what you look straight at moves aside
          v.subVectors(at, eye);
          const along = v.dot(fwd);
          f.copy(v).addScaledVector(fwd, -along);
          const off = f.length();
          const want = along > 0.5 && off < 2.8 ? (1 - off / 2.8) * 1.5 : 0;
          if (off > 1e-3) f.multiplyScalar(want / off);
          else f.set(want, 0, 0);
          it.push.lerp(f, 1 - Math.exp(-dt * 1.4));
          at.add(it.push);
          // (hung to be seen from below: the higher it hangs over you, the more it looks down)
          const down = Math.atan2(at.y - eye.y, Math.hypot(at.x - eye.x, at.z - eye.z)) * 0.55;
          eu.set(down + it.pitch * 0.6 + Math.sin(t * it.f[2] + it.ph[0]) * 0.08, toward + it.yaw + Math.sin(t * it.f[0] * 0.7 + it.ph[1]) * 0.12, it.roll + Math.sin(t * it.f[1] + it.ph[2]) * 0.06);
          mesh.setMatrixAt(i, mx.compose(at, q.setFromEuler(eu), sc.set(it.wide, it.long, 1).multiplyScalar(it.size * TALL)));
        });
        mesh.instanceMatrix.needsUpdate = true;
      }
    },
  };
}
