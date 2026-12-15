/*
 * The promise's own things: the cloud's light cut from its target painting (refs/moments/M1d-promise-1.jpeg;
 * promise/target.py cuts paint/target-light.png), and the robe in the air, the owner's painted robe (round 10, the lead:
 * refs/gallery/12-robe-mirror-1-2x.jpeg, cut by promise/cut-robe.py into paint/robe-hang.png).
 *
 *   const L = await targetLight(E, scene)   the cloud as the target lights it, one card over the whole painting
 *     L.to(k, sec)                            spread out from the gap between the slabs to k (0..1) of its reach
 *     L.fade(a, sec)                          its strength (1 the target's)
 *     L.spare(a, sec)                         not laid over the room's second picture's event (the robe, the ray)
 *   const R = await paintedRobe(E, scene)   the painted robe, a paper piece turned to the eye, laid over the picture
 *     R.place(px, top, tall)                  its collar's middle at the painting's pixel (px, top), `tall` px tall
 *     R.to(a, sec)                            it comes (0..1), raggedly; R.gone(k, sec): the cloud takes it, raggedly
 *     R.sway(k)                               how much it lives in the air (0..1): a slow shear and bend, a breath
 *   const G = await robeGlow(E, scene)      the only light of the moment: a soft kit wash (K10-3's bloom) on the cloud
 *     G.place(px, py, w, h), G.to(a, sec)     round the robe, only where the painting is pale, no edge anywhere
 * Each has dispose(). All are laid through E.ink (promise/light.js layInk).
 */
import * as THREE from 'three/webgpu';
import { texture, uv, vec2, float, uniform, smoothstep, mx_noise_float, vec3, positionLocal, sin, mix } from 'three/tsl';
import { paint, shotOf, every } from '../kit.js';
import { layInk } from './light.js';

const OWN = 'src/scenes/promise/paint/';
const cache = new Map();
const tex = (f) => {
  if (!cache.has(f)) cache.set(f, paint(OWN + f));
  return cache.get(f);
};
let infoP = null;
// (the room's own painting, as its place file names it: if hallend's backdrop is changed (round 12: the plate painting
// with the event erased), this follows it with no change here)
let roomP = null;
const roomPainting = () =>
  (roomP ??= fetch('assets/places/hallend.json')
    .then((r) => r.json())
    .then((d) => d?.shot?.painting || 'assets/paintings/hallend.jpg')
    .catch(() => 'assets/paintings/hallend.jpg'));
export const targetInfo = () => (infoP ??= fetch(OWN + 'target.json').then((r) => r.json()));
export const preloadTarget = () => Promise.all([targetInfo(), ...['target-light.png', 'glow.png', 'robe-hang.png'].map(tex)]);

/* a tween of game time on a uniform (or a setter) */
function tweener(E) {
  const jobs = new Set();
  const stop = every(E, (dt) => {
    for (const j of [...jobs]) {
      j.k = Math.min(1, j.k + dt / j.sec);
      const e = j.k * j.k * (3 - 2 * j.k);
      j.set(j.from + (j.to - j.from) * e);
      if (j.k >= 1) jobs.delete(j), j.res();
    }
  });
  const go = (get, set, to, sec) =>
    new Promise((res) => {
      for (const j of jobs) if (j.set === set) jobs.delete(j), j.res();
      if (!(sec > 0)) return set(to), res();
      jobs.add({ from: get(), to, sec, set, res, k: 0 });
    });
  return { go, stop: () => (stop(), jobs.forEach((j) => j.res()), jobs.clear()) };
}

const drop = (m) => {
  if (!m) return;
  m.removeFromParent();
  m.geometry.dispose();
  m.material.dispose();
};

/** The cloud lit as the target lights it: the target's own pixels, laid where it differs from our painting. */
// (look 2: o.plate, the room's second picture where it is not "<room>-plate" (a phone's plate-phone.jpg), for spare)
export async function targetLight(E, scene, o = {}) {
  const [T, mist, info, Pt, Pp] = await Promise.all([tex('target-light.png'), paint('assets/paint/mist.png', { repeat: true }), targetInfo(), roomPainting().then((u) => paint(u)), o.plate ? paint(o.plate) : roomPainting().then((u) => paint(u.replace(/(\.[a-z]+)$/i, '-plate$1')))]);
  const shot = shotOf(E);
  if (!T || !shot) return null;
  const [W, H] = info.size;
  const k = uniform(0); // how far it has spread (0..1)
  const a = uniform(1); // its strength
  const t = uniform(0);
  const p = uv();
  // (its reach: from the gap between the slabs, a little above their foot, out to the far corners of the mouth)
  const g = [721 / W, 1 - 300 / H];
  const dist = vec2(p.x.sub(g[0]).mul(W / H), p.y.sub(g[1])).length().div(0.8);
  const n = mist ? texture(mist, vec2(p.x.mul(2.3).add(t.mul(0.004)), p.y.mul(1.7))).r.sub(0.5).mul(0.18) : float(0);
  const front = k.mul(1.4).sub(0.12);
  const shown = smoothstep(front, front.sub(0.16), dist.add(n));
  const c = texture(T, p);
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  // (the painting's own hanging ink stays whole: where it is dark ink the target's light is not laid over it (round 10:
  // over the roof's drips top right it broke one hanging stroke into floating blobs))
  const pl = Pt ? texture(Pt, p) : null;
  // (only the roof's hanging ink: above row 300, clear of the slabs (585..845); below, the target's light is meant to
  // lie over the painting's darker cloud and steps)
  const roof = smoothstep(1 - 320 / 816, 1 - 290 / 816, p.y).mul(float(1).sub(smoothstep(570 / 1456, 590 / 1456, p.x).mul(float(1).sub(smoothstep(840 / 1456, 860 / 1456, p.x)))));
  const inkK = pl ? mix(float(1), smoothstep(0.1, 0.36, pl.r.mul(0.2126).add(pl.g.mul(0.7152)).add(pl.b.mul(0.0722))), roof) : float(1);
  // (the two drip blobs top right (about x 1140..1200, rows 115..290): the target's light has holes there, so left
  // alone below their strands they read as a lone broken scrap (proof, round 10; in round 9 the robe hung over them).
  // A local soft paper wash feathers them out: the target's own light from just left of them, row by row, in a soft
  // ellipse broken by the mist, never over the roof's edge)
  const wq = vec2(p.x.sub(1170 / 1456).mul(1456 / 44), p.y.sub(1 - 200 / 816).mul(816 / 100));
  const wr = wq.length().add(n.mul(1.2));
  const wk = float(1).sub(smoothstep(0.55, 1.0, wr)).mul(float(1).sub(smoothstep(1 - 135 / 816, 1 - 112 / 816, p.y)));
  const wc = texture(T, vec2(1128 / 1456, p.y.clamp(1 - 255 / 816, 1 - 155 / 816))).rgb;
  // (judge round 1, 12-14: once the room shows its second picture (hallend-plate.jpg, the robe and the ray), this
  // light is not laid where that picture differs from the empty one: over the robe it read as a dark blob through its
  // holes at strength 1 and a pale ghost at 0.55. `spare` 0..1 eases that in with the plate's dissolve. The two
  // pictures differ by more than 0.03 only over the robe and the ray (354 stray pixels elsewhere); five taps 4 px apart
  // so the robe's soft edge is spared too)
  const spare = uniform(0);
  let keep = float(1);
  if (Pt && Pp) {
    const dOf = (o) => {
      const q = p.add(vec2(o[0] / W, o[1] / H));
      const a2 = texture(Pp, q).rgb, b2 = texture(Pt, q).rgb;
      const d = a2.sub(b2).abs();
      return d.x.max(d.y).max(d.z);
    };
    const d = [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]].map(dOf).reduce((m, v) => m.max(v));
    keep = float(1).sub(smoothstep(0.02, 0.06, d).mul(spare));
  }
  const ca = c.a.mul(inkK);
  const outA = ca.add(wk.mul(float(1).sub(ca)));
  mat.colorNode = c.rgb.mul(ca).add(wc.mul(wk).mul(float(1).sub(ca))).div(outA.max(0.001));
  mat.opacityNode = outA.mul(shown).mul(a).mul(keep).clamp(0, 1);
  mat.fog = false;
  const mesh = shot.card(0, 0, 1, 1, 60, mat);
  mesh.name = 'promise-light';
  mesh.renderOrder = -3;
  mesh.frustumCulled = false;
  layInk(E, mesh, 'under', scene);
  const tw = tweener(E);
  const clock = every(E, (dt) => (t.value += dt));
  return {
    mesh,
    U: { k, a, spare },
    to: (v, sec) => tw.go(() => k.value, (x) => (k.value = x), v, sec),
    /** Not laid where the room's second picture has its event (0..1). */
    spare: (v, sec) => tw.go(() => spare.value, (x) => (spare.value = x), v, sec),
    fade: (v, sec) => tw.go(() => a.value, (x) => (a.value = x), v, sec),
    dispose() {
      tw.stop();
      clock();
      drop(mesh);
    },
  };
}

/**
 * The painted robe in the air (round 10): the owner's robe of brushed orange-gold, a paper piece with a feathered edge,
 * laid over the picture (E.ink.over: it leaves him from where his shoulders were) and turned to the eye. It hangs from
 * its collar: its hem swings more than its shoulders (a gentle shear), a slow bend runs down it, and it breathes (a
 * little in its width and length). It comes and goes raggedly (a noise field), never at once.
 */
export async function paintedRobe(E, scene) {
  const [T, info] = await Promise.all([tex('robe-hang.png'), fetch(OWN + 'robe-hang.json').then((r) => r.json())]);
  const shot = shotOf(E);
  if (!T || !shot) return null;
  const [W, H] = shot.size;
  const focal = W / 2 / Math.tan((shot.fovH * Math.PI) / 360);
  const U = { a: uniform(0), gone: uniform(0), t: uniform(0), sway: uniform(0), tone: uniform(new THREE.Color(1, 1, 1)) };
  const g = new THREE.PlaneGeometry(1, 1, 6, 28);
  g.translate(0, -0.5, 0); // (its collar at the origin: it hangs from there)
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  const p = positionLocal;
  const v = p.y.negate(); // (0 at the collar, 1 at the hem)
  const t = U.t;
  const k = U.sway;
  // (the hem swings: a shear growing down it; a slow bend runs down it; a breath in its width and length)
  const swing = sin(t.mul(0.62)).mul(0.055).add(sin(t.mul(0.37).add(1.3)).mul(0.025)).mul(v.pow(1.5));
  const bend = sin(v.mul(3.2).sub(t.mul(1.05))).mul(0.014).mul(v);
  const breathe = sin(t.mul(0.9)).mul(0.016);
  mat.positionNode = vec3(p.x.mul(breathe.mul(k).add(1)).add(swing.add(bend).mul(k)), p.y.mul(sin(t.mul(0.9).add(0.8)).mul(0.01).mul(k).add(1)), p.z);
  const c = texture(T, uv());
  const n = mx_noise_float(vec3(uv().x.mul(6.5), uv().y.mul(9), 2.3)).mul(0.5).add(0.5);
  const came = smoothstep(n.sub(0.08), n.add(0.08), U.a.mul(1.25).sub(0.1)); // (it comes in raggedly, strongest first)
  const kept = smoothstep(U.gone.mul(1.25).sub(0.12), U.gone.mul(1.25).sub(0.02), n); // (and goes the same way)
  // (a step toward the reference's deeper ochre: its median on screen 135, 91, 37 against the reference's 129, 85, 32)
  mat.colorNode = c.rgb.mul(U.tone).mul(vec3(0.955, 0.934, 0.865));
  mat.opacityNode = c.a.mul(came).mul(kept).clamp(0, 1);
  mat.fog = false;
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = 'promise-robe-paint';
  mesh.renderOrder = 6;
  mesh.frustumCulled = false;
  mesh.visible = false;
  layInk(E, mesh, 'over', scene);
  const tw = tweener(E);
  const clock = every(E, (dt) => (U.t.value += dt));
  const D = 12; // (metres ahead of the eye: a card over the picture, so its depth only sets its metres)
  const R = {
    mesh,
    U,
    aspect: info.aspect,
    box: [0, 0, 0, 0], // (painting px, as placed, without its sway)
    place(px, top, tall) {
      mesh.position.copy(shot.toWorld(px / W, top / H, D));
      mesh.quaternion.copy(shot.cam.quaternion);
      const m = D / focal;
      mesh.scale.set(tall * info.aspect * m, tall * m, 1);
      R.box = [px - (tall * info.aspect) / 2, top, px + (tall * info.aspect) / 2, top + tall];
      const tn = E.toneAt?.(mesh.position);
      // (half the place's tone: the robe is the painting's own gold, a little in the hall's light)
      if (tn) U.tone.value.setRGB(0.5 + 0.5 * tn.r, 0.5 + 0.5 * tn.g, 0.5 + 0.5 * tn.b);
    },
    to(a, sec) {
      mesh.visible = true;
      return tw.go(() => U.a.value, (x) => ((U.a.value = x), (mesh.visible = x > 0.001 && U.gone.value < 0.999)), a, sec);
    },
    gone: (v, sec) => tw.go(() => U.gone.value, (x) => ((U.gone.value = x), (mesh.visible = x < 0.999 && U.a.value > 0.001)), v, sec),
    sway(v) {
      U.sway.value = v;
    },
    hide(h) {
      mesh.visible = !h && U.a.value > 0.001 && U.gone.value < 0.999;
    },
    dispose() {
      tw.stop();
      clock();
      drop(mesh);
    },
  };
  return R;
}

/**
 * The only light of the moment (round 10: no beam): a soft warm wash on the cloud round the robe, the kit's own bloom
 * (paint/glow.png, cut from K10-3), faded to nothing well inside its reach, so there is no edge anywhere. It is laid on
 * the painting (under the figures) and only where the painting is pale (the cloud): the slabs' dark ink takes none of
 * it (a first pass greyed them).
 */
export async function robeGlow(E, scene) {
  const [T, Pt] = await Promise.all([tex('glow.png'), roomPainting().then((u) => paint(u))]);
  const shot = shotOf(E);
  if (!T || !shot) return null;
  const [W, H] = shot.size;
  const a = uniform(0);
  const C = uniform(new THREE.Vector2(0.5, 0.5));
  const Rr = uniform(new THREE.Vector2(0.05, 0.1));
  const p = uv();
  const q = p.sub(C).div(Rr); // (-1..1 across its reach)
  const r = q.length();
  const bloom = texture(T, q.mul(0.5).add(0.5)).a.div(0.52).clamp(0, 1).pow(1.3).mul(float(1).sub(smoothstep(0.45, 0.95, r)));
  const pl = Pt ? texture(Pt, p) : null;
  const pale = pl ? smoothstep(0.38, 0.62, pl.r.mul(0.2126).add(pl.g.mul(0.7152)).add(pl.b.mul(0.0722))) : float(1);
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  mat.colorNode = vec3(1.0, 0.86, 0.66);
  mat.opacityNode = bloom.mul(pale).mul(a).mul(0.3).clamp(0, 1);
  mat.fog = false;
  const mesh = shot.card(0, 0, 1, 1, 58, mat);
  mesh.name = 'promise-glow-wash';
  mesh.renderOrder = -2;
  mesh.frustumCulled = false;
  mesh.visible = false;
  layInk(E, mesh, 'under', scene);
  const tw = tweener(E);
  return {
    mesh,
    a,
    /** its middle at the painting's pixel (px, py); `w` and `h` its reach across and down (painting px) */
    place(px, py, w, h) {
      C.value.set(px / W, 1 - py / H);
      Rr.value.set(w / 2 / W, h / 2 / H);
    },
    to(v, sec) {
      mesh.visible = true;
      return tw.go(() => a.value, (x) => ((a.value = x), (mesh.visible = x > 0.001)), v, sec);
    },
    dispose() {
      tw.stop();
      drop(mesh);
    },
  };
}
