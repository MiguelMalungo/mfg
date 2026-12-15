/*
 * The robe lifted from him (the promise, step 2): the cloth of robe.glb itself, a solid thing lit as a figure
 * (E.look.figure), taken off him in the pose he stands in. It rises off over his head (its sleeves lifted as cloth
 * is lifted by the shoulders), folds itself in the air (the sleeves across its breast, the skirt up behind, then it
 * lies over as folded cloth is carried), and goes up the steps by itself along the place's marks, between the
 * painted treasurers; where the painting's steps end the cloud takes it (it thins away from its edges, raggedly).
 *
 *   const R = await freeRobe(E, { scene })   null where there is no robe.glb
 *   R.root            the group (in the chapter's scene)
 *   R.pose(k)         rise k (0..1): sleeves up;  R.fold(k): folding (0..1);  R.gone(k): the cloud taking it (0..1)
 *   R.centre()        the cloth's middle, world
 *   R.glow(a)         lit as it lifts (0..1): gildRobe's blaze up to 0.3 (the lead: never more here), a warm kit bloom
 *                     behind it (paint/glow.png) and a few leaf flakes of real gold on its folds (paint/gold-flakes.png)
 *   R.dispose()
 *   await gild(E)     robe.glb ON him gilded (scenes/robe.js gildRobe(E): old gold in the hall's light, as the lead
 *                     set it; wear.js does it already, this only makes sure)
 *
 * Round 2: the lifted robe is the same old-gold cloth he wore (gildRobe's material, laid on this copy), never
 * robe.glb's raw materials (which the look dresses dark: round 1's "black blob, like a crow"). No saturated yellow.
 */
import * as THREE from 'three/webgpu';
import { positionLocal, smoothstep, uniform, mx_noise_float, float, texture, uv, vec2, vec3, fract, mix, dot, normalView, normalize, abs, select, frontFacing } from 'three/tsl';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { exists, paint, shotOf } from '../kit.js';
import { gildRobe } from '../robe.js';
import { layInk } from './light.js';

const GLOW = new THREE.Color(0xe9cf9e); // (the warm light round it: pale, matte, never yellow)
const BLAZE = 0.1; // (the most of gildRobe's full gold it takes as it lifts: round 3 caps it at 0.1)
// round 3: in the air it read as "a flat mustard-yellow cut-out with hard edges, the brightest, most saturated thing on
// screen". Its copy of the cloth keeps less of old gold's colour; a kit wash bloom is laid OVER it, bleeding past its
// outline (its edges soften into the air); and a faint brush texture (a real dry stroke's streaks) lies on its cloth.
// round 4 (to the target): the target's robe in the air is a full old gold, so the lifted copy keeps the worn robe's own
// gold and saturation (0.9, gildRobe's) until the target's robe takes its place
const OLD_SAT = 0.9;
// (its gold a little nearer yellow than the worn robe's, so that greyed and in the hall's peach tone it is still old gold
// and not brown: hue about 38 before the tone)
const AIR_GOLD = [0.8, 0.62, 0.3]; // (gildRobe's old gold keeps 0.9 of its colour; this copy keeps this much)
const WASH = new THREE.Color(0xc9a66a); // (the bloom over it: a pale, greyed old gold)
let glowT = null;
let flakeT = null;

export const ROBE_GLB = 'assets/hero/robe.glb';
let glbP = null;

const short = (n) => n.replace(/^mixamorig\d*:?/i, '');
function bonesOf(root) {
  const m = new Map();
  root.traverse((o) => o.isBone && m.set(short(o.name), o));
  return m;
}

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const _qw = new THREE.Quaternion();
const _qp = new THREE.Quaternion();
const _d = new THREE.Quaternion();
const _full = new THREE.Quaternion();
const ID = new THREE.Quaternion();
/** Turns bone (by k) so that it points toward its child along the world direction dir. */
function aim(bone, child, dir, k) {
  if (!bone || !child || !bone.parent || k <= 1e-3) return;
  bone.updateWorldMatrix(true, false);
  child.updateWorldMatrix(false, false);
  bone.getWorldPosition(_a);
  child.getWorldPosition(_b);
  _b.sub(_a);
  if (_b.lengthSq() < 1e-12) return;
  _full.setFromUnitVectors(_b.normalize(), dir);
  _d.slerpQuaternions(ID, _full, k);
  bone.getWorldQuaternion(_qw);
  bone.parent.getWorldQuaternion(_qp);
  bone.quaternion.copy(_qp.invert().multiply(_d.multiply(_qw)));
  bone.updateWorldMatrix(false, true);
}

const meshesOf = (root) => {
  const out = [];
  root.traverse((o) => o.isMesh && out.push(o));
  return out;
};
/** Loads robe.glb ahead (the moment calls it as he comes to the foot, so the lifting waits on nothing). */
export const preloadRobe = (E) => glb(E);
async function glb(E) {
  if (!(await exists(ROBE_GLB))) return null;
  glbP ??= E.loadGLB(ROBE_GLB).catch(() => null);
  return glbP;
}
/** gildRobe on `group` (robe.glb's own, ungilded materials on it): returns its set (set.blaze). */
function gildOn(E, group, gold = null) {
  const hero = E.hero;
  const saved = hero.worn;
  const savedGold = hero.__robeGold; // (gildRobe keeps the gold it was given for every robe after: put back)
  hero.worn = { ...(saved || {}), robe: { ...(saved?.robe || {}), group } };
  let set = null;
  try {
    set = gildRobe(E, gold ? { gold } : {});
  } finally {
    hero.worn = saved;
    hero.__robeGold = savedGold;
  }
  return set;
}
/** The robe on him gilded (gildRobe's old gold); true when he wears it. */
export async function gild(E) {
  const g = E.hero?.worn?.robe?.group;
  if (!g) return false;
  let raw = false;
  g.traverse((o) => o.isMesh && [].concat(o.material).forEach((m) => (raw ||= !m?.userData?.gilded)));
  if (raw) gildRobe(E);
  return true;
}

export async function freeRobe(E, { scene }) {
  const gltf = await glb(E);
  if (!gltf) return null;
  const hero = E.hero;
  const model = SkeletonUtils.clone(gltf.scene);
  model.name = 'promise-robe-model';
  const own = [];
  model.traverse((o) => {
    if (!o.isMesh) return;
    o.frustumCulled = false; // (gildOn gives it materials of its own: the worn robe's are never touched)
  });
  // the pose he stands in, bone by bone (his bones by their short names)
  const his = bonesOf(hero.model);
  const mine = bonesOf(model);
  hero.model.updateMatrixWorld(true);
  for (const [n, b] of mine) {
    const h = his.get(n);
    if (!h) continue;
    b.position.copy(h.position);
    b.quaternion.copy(h.quaternion);
    b.scale.copy(h.scale);
  }
  const rest = new Map([...mine].map(([n, b]) => [n, b.quaternion.clone()]));
  // where he stands, as his model is placed (his facing, his size)
  const root = new THREE.Group();
  root.name = 'promise-robe';
  hero.model.matrixWorld.decompose(root.position, root.quaternion, root.scale);
  root.add(model);
  const scale0 = root.scale.clone();
  scene.add(root);
  root.updateMatrixWorld(true);
  // (round 9: robe.glb's own paint, material by material, before gildOn lays the worn gold over it: in the air the robe
  // takes its colour from its own map, the dark ink and broken gold leaf the character session paints into it)
  const maps = [];
  model.traverse((o) => o.isMesh && [].concat(o.material).forEach((m) => maps.push(m?.map || null)));
  // (the same gold cloth he wore: gildRobe's material on this copy; it marks it a figure for the look)
  const gilt = gildOn(E, model, null); // (round 4: the worn robe's own gold; AIR_GOLD no longer used)
  own.length = 0;
  // the cloud takes it: ragged, from its edges in (on whatever material the look gave it)
  const uGone = uniform(-0.2);
  // (round 9, the lead: in the air it is the game's own robe, a dark garment whose gold catches the light behind it.
  // uInk 0: the worn gold he wore; 1: its own paint (robe.glb's map) in the place's tone, lit from the cloud behind:
  // where its paint is gold leaf, the cloth's turning edges and its lit side catch a warm light)
  const uInk = uniform(0);
  const uCatch = uniform(0);
  const uTone = uniform(new THREE.Color(1, 1, 1));
  let mi = 0;
  model.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      own.push(m);
      const map = maps[mi++];
      if (m.userData?.u?.uOldSat) m.userData.u.uOldSat.value = OLD_SAT;
      if (m.isNodeMaterial && m.colorNode && map) {
        const painted = texture(map, uv()).level(float(1.2)).rgb;
        const lum = dot(painted, vec3(0.2126, 0.7152, 0.0722));
        const leaf = smoothstep(0.035, 0.16, lum); // (its gold leaf: the light parts of its paint)
        const lam = dot(normalView, normalize(vec3(-0.25, 0.7, 0.6))).mul(0.5).add(0.5);
        const rim = float(1).sub(abs(normalView.z)).pow(2.2);
        const shade = mix(float(0.62), float(1.0), lam);
        const catchK = rim.mul(1.3).add(smoothstep(0.75, 0.98, lam).mul(0.5)).mul(uCatch);
        const warm = vec3(1.0, 0.74, 0.42);
        const lit = painted.mul(shade).add(painted.mul(warm).mul(catchK).mul(leaf.mul(1.6).add(0.25))).add(warm.mul(rim.mul(leaf).mul(0.08).mul(uCatch)));
        const inked = select(frontFacing, lit, painted.mul(0.4)).mul(uTone);
        m.colorNode = mix(m.colorNode, inked, uInk);
      }
      if (m.isNodeMaterial) {
        const n = mx_noise_float(positionLocal.mul(7.5)).mul(0.5).add(0.5);
        const kept = smoothstep(uGone.sub(0.05), uGone.add(0.05), n.mul(0.85).add(0.1));
        // (round 9: in the air its edge is feathered, as a wash's: where the cloth turns away from the eye it thins to
        // grain (alpha hashed), never a cut outline; as worn (uInk 0) it is whole)
        const edge = smoothstep(0.04, 0.42, abs(normalView.z)).mul(0.85).add(0.15);
        const feather = mix(float(1), edge, uInk);
        const op = kept.mul(feather);
        m.opacityNode = m.opacityNode ? m.opacityNode.mul(op) : op;
        m.alphaTest = 0;
        m.alphaHash = true;
        m.needsUpdate = true;
      } else {
        m.transparent = true;
      }
    }
  });
  // the cloth's middle in its own space (as he stood: about the height of his belt)
  const mid = new THREE.Vector3(0, hero.height * 0.5 / Math.max(1e-3, root.scale.y), 0);
  // the faint glow behind it: a pale kit bloom (paint/glow.png), laid in the world behind the cloth, facing the eye
  glowT ??= paint('src/scenes/promise/paint/glow.png');
  flakeT ??= paint('src/scenes/promise/paint/gold-flakes.png');
  const [gT, fT] = await Promise.all([glowT, flakeT]);
  const shot = shotOf(E);
  let glowMesh = null;
  if (gT) {
    const gm = new THREE.MeshBasicMaterial({ map: gT, color: GLOW, transparent: true, opacity: 0, depthWrite: false, fog: false });
    glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), gm);
    glowMesh.name = 'promise-robe-glow';
    glowMesh.frustumCulled = false;
    glowMesh.renderOrder = 2;
    layInk(E, glowMesh, 'stand', scene);
  }
  // glints: leaf flakes of real gold where its folds turn (riding its bones), each its own cell of the flake sheet
  const glints = [];
  if (fT) {
    for (const [bone, cell, sz] of [['Spine2', 0, 0.16], ['LeftShoulder', 3, 0.12], ['RightArm', 1, 0.11], ['Spine', 6, 0.13], ['LeftUpLeg', 4, 0.1], ['RightLeg', 7, 0.1]]) {
      const t = fT.clone();
      t.repeat.set(0.25, 0.5);
      t.offset.set((cell % 4) * 0.25, cell < 4 ? 0.5 : 0);
      t.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, fog: false }));
      m.name = 'promise-robe-glint';
      m.frustumCulled = false;
      m.renderOrder = 3;
      layInk(E, m, 'stand', scene);
      glints.push({ m, t, bone, sz });
    }
  }
  // the wash over it: the same kit bloom, laid nearer the eye than the cloth, wider than it, so its outline melts
  let washMesh = null;
  if (gT) {
    const wm = new THREE.MeshBasicMaterial({ map: gT, color: WASH, transparent: true, opacity: 0, depthWrite: false, depthTest: false, fog: false });
    washMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wm);
    washMesh.name = 'promise-robe-wash';
    washMesh.frustumCulled = false;
    washMesh.renderOrder = 4;
    layInk(E, washMesh, 'stand', scene);
  }
  const eye = shot ? shot.cam.position.clone() : new THREE.Vector3(0, 1.6, 0);
  const camQ = shot ? shot.cam.quaternion.clone() : new THREE.Quaternion();
  let tw = 0;
  const up = new THREE.Vector3(0, 1, 0);
  const dir = new THREE.Vector3();
  const B = (n) => mine.get(n);
  const R = {
    root,
    model,
    reset() {
      for (const [n, b] of mine) b.quaternion.copy(rest.get(n));
      model.updateMatrixWorld(true);
    },
    /** Lifted: held up by its shoulders, its sleeves out wide (a robe shown whole); its body hangs straight. */
    pose(k) {
      model.scale.x = 1;
      if (k <= 0) return;
      root.updateMatrixWorld(true);
      const side = new THREE.Vector3(1, 0, 0).applyQuaternion(root.quaternion);
      for (const s of [1, -1]) {
        const pre = s > 0 ? 'Left' : 'Right';
        // (its sleeves out from its sides, a little down: the shape a stranger knows as a robe)
        dir.copy(up).multiplyScalar(-0.32).addScaledVector(side, 1.0 * s).normalize();
        aim(B(pre + 'Arm'), B(pre + 'ForeArm'), dir, k);
        aim(B(pre + 'ForeArm'), B(pre + 'Hand'), dir, k);
      }
      for (const s of ['Left', 'Right']) {
        aim(B(s + 'UpLeg'), B(s + 'Leg'), _b.set(0, -1, 0), k * 0.8);
        aim(B(s + 'Leg'), B(s + 'Foot'), _b.set(0, -1, 0), k * 0.8);
      }
    },
    /**
     * Hanging in the air as a garment is shown (round 9, the robe's sheet: refs/model-sheet/P1-gold-robe-front-*): its
     * sleeves out and down from the shoulders, its body and skirt straight down; `breath` (-1..1) lifts and lowers the
     * sleeves a little, as cloth breathes in moving air.
     */
    hang(k, breath = 0, toward = null) {
      model.scale.x = 1;
      if (k <= 0) return;
      root.updateMatrixWorld(true);
      const side = new THREE.Vector3(1, 0, 0).applyQuaternion(root.quaternion);
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(root.quaternion);
      for (const s of [1, -1]) {
        const pre = s > 0 ? 'Left' : 'Right';
        // (out nearly level, as a robe is hung on a pole to be shown: the shoulder line wide, the sleeves' ends a little lower)
        dir.copy(up).multiplyScalar(-0.3 + 0.06 * breath).addScaledVector(side, 1.0 * s).addScaledVector(fwd, 0.06).normalize();
        aim(B(pre + 'Arm'), B(pre + 'ForeArm'), dir, k);
        dir.copy(up).multiplyScalar(-0.5 + 0.07 * breath).addScaledVector(side, 1.0 * s).normalize();
        aim(B(pre + 'ForeArm'), B(pre + 'Hand'), dir, k);
      }
      // (its skirt straight down, the two sides drawn a little together so the hem does not flare as a bell; and,
      // hung above the eye, leaning a little toward it (`toward`: a world direction, level), so that its face is seen
      // and not the inside of its skirt)
      for (const [s, sg] of [['Left', 1], ['Right', -1]]) {
        _b.set(0, -1, 0).addScaledVector(side, -0.1 * sg);
        if (toward) _b.addScaledVector(toward, 0.32);
        _b.normalize();
        aim(B(s + 'UpLeg'), B(s + 'Leg'), _b, k);
        aim(B(s + 'Leg'), B(s + 'Foot'), _b, k);
      }
    },
    /**
     * Laid flat as a hung garment is (0: round, as he wore it .. 1: its depth front to back 0.4 of its own): a robe
     * hung up to be shown is a flat shape of cloth, its shoulders, sleeves and skirt in one plane, not the round
     * cone of the body that wore it (round 9: round, it read as a bell)
     */
    flat(k) {
      root.scale.z = scale0.z * (1 - 0.6 * Math.max(0, Math.min(1, k)));
      root.updateMatrixWorld(true);
    },
    /** Its own paint (0: the worn gold .. 1: robe.glb's map, lit from behind), and how much its gold catches (0..1). */
    ink(k, c = k) {
      uInk.value = Math.max(0, Math.min(1, k));
      uCatch.value = Math.max(0, Math.min(1.5, c));
      const t = E.toneAt?.(R.centre(_a));
      if (t) uTone.value.copy(t);
    },
    /** The cloth's box in the world now (as posed). */
    box(out = new THREE.Box3()) {
      root.updateMatrixWorld(true);
      return out.setFromObject(model, true);
    },
    /**
     * Folding, in half and in half again: first the skirt turned up behind to its shoulders (k 0..0.5), then its
     * sides and sleeves laid in across it (k 0.45..1), so it is a folded cloth a third of its width.
     */
    fold(k) {
      model.scale.x = 1;
      if (k <= 0) return;
      root.updateMatrixWorld(true);
      const side = new THREE.Vector3(1, 0, 0).applyQuaternion(root.quaternion);
      const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(root.quaternion);
      const k2 = THREE.MathUtils.smoothstep(k, 0, 0.5); // (the skirt up: in half)
      const k1 = THREE.MathUtils.smoothstep(k, 0.45, 1); // (the sides in: in half again)
      model.scale.x = 1 - 0.42 * k1;
      for (const s of [1, -1]) {
        const pre = s > 0 ? 'Left' : 'Right';
        // (each sleeve laid in over the breast, crossing the other, hanging down: the robe stays its own narrow shape)
        dir.copy(up).multiplyScalar(-0.8).addScaledVector(side, -0.3 * s).addScaledVector(fwd, 0.45).normalize();
        aim(B(pre + 'Arm'), B(pre + 'ForeArm'), dir, k1);
        aim(B(pre + 'ForeArm'), B(pre + 'Hand'), dir, k1);
      }
      for (const s of ['Left', 'Right']) {
        // (the skirt turned up behind, as a hem is folded to the shoulders)
        dir.copy(up).addScaledVector(fwd, -0.55).normalize();
        aim(B(s + 'UpLeg'), B(s + 'Leg'), dir, k2 * 0.92);
        aim(B(s + 'Leg'), B(s + 'Foot'), dir, k2 * 0.92);
      }
    },
    gone(k) {
      uGone.value = -0.2 + 1.35 * k;
      R.washK = 1 - k;
      for (const gl of glints) gl.gone = 1 - k;
    },
    /** The faint glow behind it (0..1), where it is now. */
    glow(a, { size = 2.3, back = 0.42, wash = 0.4, flakes = 1 } = {}) {
      if (!glowMesh) return;
      const c = R.centre(_a);
      const away = c.clone().sub(eye).normalize();
      glowMesh.position.copy(c).addScaledVector(away, 0.6);
      glowMesh.quaternion.copy(camQ);
      glowMesh.scale.set(size, size, 1);
      const k = Math.max(0, Math.min(1, a));
      glowMesh.material.opacity = back * k * (R.washK ?? 1);
      gilt?.blaze?.(BLAZE * k);
      if (washMesh) {
        const tw2 = E.toneAt?.(c);
        washMesh.position.copy(c).addScaledVector(away, -0.5);
        washMesh.quaternion.copy(camQ);
        washMesh.scale.set(size * 1.13, size * 1.13, 1);
        washMesh.material.color.copy(WASH);
        if (tw2) washMesh.material.color.lerp(washMesh.material.color.clone().multiply(tw2), 0.4);
        washMesh.material.opacity = wash * k * (R.washK ?? 1);
      }
      // (the flakes on the side toward the eye, glinting by turns)
      const tone = E.toneAt?.(c);
      for (let i = 0; i < glints.length; i++) {
        const gl = glints[i];
        const b = mine.get(gl.bone);
        if (!b) continue;
        b.getWorldPosition(_b);
        const toEye = eye.clone().sub(_b).normalize();
        gl.m.position.copy(_b).addScaledVector(toEye, 0.16);
        gl.m.quaternion.copy(camQ);
        gl.m.scale.setScalar(gl.sz * root.scale.y * 1.6);
        if (tone) gl.m.material.color.copy(tone);
        tw += 0;
        gl.m.material.opacity = flakes * k * (0.55 + 0.45 * Math.sin(tw * 2.1 + i * 1.7)) * (gl.gone ?? 1);
      }
      tw += 1 / 60;
    },
    centre(out = new THREE.Vector3()) {
      return out.copy(mid).applyMatrix4(root.matrixWorld);
    },
    mid,
    dispose() {
      root.removeFromParent();
      if (glowMesh) glowMesh.removeFromParent(), glowMesh.geometry.dispose(), glowMesh.material.dispose();
      if (washMesh) washMesh.removeFromParent(), washMesh.geometry.dispose(), washMesh.material.dispose();
      for (const gl of glints) gl.m.removeFromParent(), gl.m.geometry.dispose(), gl.m.material.dispose(), gl.t.dispose();
      // (its geometry is robe.glb's own, shared with the next lifting: only its own materials go)
      for (const m of own) m.dispose();
    },
  };
  return R;
}
