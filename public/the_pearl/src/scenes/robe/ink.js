/*
 * The mirror's living ink, round 4 (briefs/robe-round4.md, living-ink.md): the drain and the fall, each made from the
 * kit's real marks and the painting's own pixels (cut by tools/robe-ink.py into standin/), only moved.
 *
 *   loadInk()        the cut pieces, or null where they are not there (robe.js then keeps round 3's own drain)
 *   makeDrain(...)   the gold leaves the painted robe in wet blooms: real wash blots set on the robe at a few places,
 *                    grown from their darkest pixels out (robe-bloom.png R), each front ragged as its blot, a slightly
 *                    darker tide line just behind it as water dries on paper, and where two blooms met a faint tide
 *                    line stays (G). What is left is robe-drain.png: what lies either side carried in (the paper, the
 *                    hills at its foot), the kit paper's grain, a faint broken ink line where the darkest folds were.
 *                    uW: 0 none, 1 all (a little over 1 to be sure).
 *   makeFall(...)    one fall of gold: G1-1's stream (broad where it leaves, thinning into threads, breaking into
 *                    drops), slid out of the robe drop-end first, held, and dried away from the top. Matte: the
 *                    kit's own values on a pale gold, never past it (no highlight), times the place's tone.
 */
import * as THREE from 'three/webgpu';
import { texture, uv, vec2, vec3, float, uniform, smoothstep, mix, max, abs } from 'three/tsl';
import { paint, exists } from '../kit.js';

const DIR = 'src/scenes/standin/';

/** The cut pieces: { info, drain, bloom, pour, drops, flake, halo }, or null. */
export async function loadInk() {
  if (!(await exists(DIR + 'robe-ink.json')) || !(await exists(DIR + 'robe-drain.png'))) return null;
  let info = null;
  try {
    info = await (await fetch(DIR + 'robe-ink.json')).json();
  } catch {
    return null;
  }
  const names = ['robe-drain.png', 'robe-bloom.png', 'robe-pour.png', 'robe-drops.png', 'robe-flake-1.png', 'robe-halo.png'];
  const [drain, bloom, pour, drops, flake, halo] = await Promise.all(names.map((f) => (exists(DIR + f).then((y) => (y ? paint(DIR + f) : null)))));
  if (!drain || !bloom) return null;
  for (const t of [drain, bloom]) {
    t.anisotropy = 1;
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
  }
  bloom.colorSpace = THREE.NoColorSpace; // (numbers, not colours)
  return { info, drain, bloom, pour, drops, flake, halo, dispose: () => [drain, bloom, pour, drops, flake, halo].forEach((t) => t?.dispose()) };
}

/**
 * The drain card: over the robe's box in the painting (fit it to ink.info.uv), drawn E.ink.under. `paintingT` the
 * painting itself (for the gold still there, pooled a little darker just ahead of each front).
 */
export function makeDrain(ink, paintingT) {
  const uW = uniform(0);
  const box = ink.info.uv; // [u0, v0, u1, v1] down the painting
  const pu = float(box[0]).add(uv().x.mul(box[2] - box[0]));
  const pv = float(box[1]).add(float(1).sub(uv().y).mul(box[3] - box[1]));
  const c = paintingT ? texture(paintingT, vec2(pu, float(1).sub(pv))).rgb : vec3(0.6, 0.45, 0.2);
  const b = texture(ink.bloom, uv());
  const d = texture(ink.drain, uv());
  // (round 2, briefs/robe-r2.md 6: a wash, not a dissolve: the gold runs down and thins from the top, its front soft
  // and ragged by the blooms' own field, so no hard edge or loose half shows)
  const f = float(1).sub(uv().y).mul(0.82).add(b.r.mul(0.18));
  const x = uW.sub(f); // (> 0: drained here)
  const drained = smoothstep(-0.03, 0.1, x);
  // (the tide line: just behind each front, the paper a little darker, as a wet edge dries; it fades as the front
  // moves on, and where two blooms met it stays, faint)
  const tide = float(1).sub(smoothstep(0.004, 0.03, x)).mul(drained);
  const met = b.g.mul(drained).mul(0.11);
  const stain = b.b.mul(drained).mul(0.035);
  // (repair pass: no lighter ghost of the robe left: its fill leans halfway to what the painting has either side of
  // the robe on that row, above the twins' heads (rows past 0.66 of the painting would take the twins in))
  const P_ = (u, v) => (paintingT ? texture(paintingT, vec2(float(u), float(1).sub(v))).rgb : d.rgb);
  const side = mix(P_(box[0] - 0.006, pv), P_(box[2] + 0.006, pv), uv().x);
  const fillC = mix(d.rgb, side, float(0.5).mul(float(1).sub(smoothstep(0.62, 0.7, pv))));
  const paper = fillC.mul(float(1).sub(tide.mul(0.17)).sub(met).sub(stain));
  // (and its dark head at the top (painting px 672 to 734, rows 9 to 72), which is not gold and so not in the robe's
  // outline, goes with it, filled from either side of it on its row: no floating black blob after)
  const UC = 703 / 1456, HW = 31 / 1456;
  const hx = abs(pu.sub(UC)).div(HW);
  const head = float(1).sub(smoothstep(0.8, 1.15, hx)).mul(float(1).sub(smoothstep(66 / 816, 76 / 816, pv)));
  const headFill = mix(P_(UC - HW * 1.45, pv), P_(UC + HW * 1.45, pv), smoothstep(-1, 1, pu.sub(UC).div(HW)));
  // (just ahead of the front the gold is wet and pooled, a little darker)
  const ahead = float(1).sub(smoothstep(0.0, 0.06, x.negate())).mul(float(1).sub(drained));
  const gold = c.mul(float(1).sub(ahead.mul(0.22)));
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false });
  m.colorNode = mix(mix(gold, paper, drained), headFill, head.mul(drained).mul(float(1).sub(d.a)));
  m.opacityNode = max(d.a.mul(max(drained, ahead)), head.mul(drained));
  m.fog = false;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
  mesh.name = 'robe-emptied';
  mesh.renderOrder = -4;
  mesh.frustumCulled = false;
  mesh.userData.dispose = () => (m.dispose(), mesh.geometry.dispose());
  return { mesh, uW };
}

/**
 * The fall: a strip of N segments from A (on the robe's lower front) to B (his shoulders), facing the eye, with
 * G1-1's stream along it. set(A, B, width) each frame; uHead 0..1 how far it has slid out (its drops first), uTail
 * 0..1 where its top has dried away to, uDry 0..1 how far the rest has dried (its thin threads first), uA its strength,
 * uTone the place's tone.
 */
export function makeFall(shot, ink) {
  const N = 24;
  const pos = new Float32Array((N + 1) * 6);
  const uvs = new Float32Array((N + 1) * 4);
  const idx = [];
  for (let i = 0; i <= N; i++) {
    uvs.set([0, i / N, 1, i / N], i * 4);
    if (i < N) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const geo = new THREE.BufferGeometry();
  const pa = new THREE.BufferAttribute(pos, 3);
  pa.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', pa);
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  const uHead = uniform(0), uTail = uniform(0), uDry = uniform(0), uA = uniform(1);
  const uTone = uniform(new THREE.Color(1, 1, 1));
  const t = uv().y; // 0 at the top (A), 1 at B
  // (it slides out of the robe drop-end first: at uHead h the strip's [0, h] shows the stroke's last h of its length)
  const tv = t.add(float(1).sub(uHead));
  const s = texture(ink.pour, vec2(uv().x, float(1).sub(tv.min(1))));
  const inside = float(1).sub(smoothstep(0.995, 1.0, tv));
  const top = smoothstep(uTail.sub(0.05), uTail, t);
  const a = smoothstep(uDry, uDry.add(0.3), s.a); // (drying: its faintest, thinnest ink goes first)
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  m.colorNode = s.rgb.mul(uTone).mul(vec3(0.9, 0.68, 0.38)); // (repair pass: the robe's own gold, no cream pennant under it; 1, 0.84, 0.6 still read cream)
  m.opacityNode = a.mul(inside).mul(top).mul(uA);
  m.fog = false;
  const mesh = new THREE.Mesh(geo, m);
  mesh.name = 'robe-stream';
  mesh.frustumCulled = false;
  mesh.renderOrder = 6;
  mesh.visible = false;
  const P = new THREE.Vector3(), T = new THREE.Vector3(), S = new THREE.Vector3();
  const pts = Array.from({ length: N + 1 }, () => new THREE.Vector3());
  return {
    mesh, geo, mat: m, uHead, uTail, uDry, uA, uTone,
    /** The strip from A to B (world points), `width` metres across at the top: a fall, straight down the picture. */
    set(A, B, width) {
      const a0 = shot.project(A);
      const b0 = shot.project(B);
      const d = Math.max(0.5, b0.d - 0.3);
      for (let i = 0; i <= N; i++) {
        const k = i / N;
        const ku = k * k; // (it leaves the robe straight down, then bends toward him as it falls)
        pts[i].copy(shot.toWorld(a0.u + (b0.u - a0.u) * ku, a0.v + (b0.v - a0.v) * k, d));
      }
      for (let i = 0; i <= N; i++) {
        T.copy(pts[Math.min(N, i + 1)]).sub(pts[Math.max(0, i - 1)]);
        S.crossVectors(T, shot.fwd).normalize().multiplyScalar(width / 2);
        P.copy(pts[i]).add(S);
        pos.set([P.x, P.y, P.z], i * 6);
        P.copy(pts[i]).sub(S);
        pos.set([P.x, P.y, P.z], i * 6 + 3);
      }
      pa.needsUpdate = true;
    },
  };
}
