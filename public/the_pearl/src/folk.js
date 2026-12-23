/*
 * People with real bodies, in place of the flat paper ones (2026-12-22, the owner: the zombies "were already ok as they
 * came from mixamo. the other characters are way worst"). Each is a figure on Mixamo's skeleton with a captured walk
 * and idle fitted to it, dressed after the owner's own painting of that person, in assets/cast/folk_<who>_<letter>.glb.
 * They are made whole by tools/folk/people.py: the clothes fall and swing as cloth there, over the walking body, and
 * the file keeps twelve moments of one cycle as shapes; here they are only blended by where the step is.
 *
 *   folkFile(who, variant, have) -> the file's name, or null (then cast.js lays the paper figure, as before)
 *   await addFolk({ E, scene, nav, until }, o, file, tall) -> the same calls as every figure of cast.js, and the paper
 *       ones' p.paper.answer() (a bow), p.paper.lean(deg, sec), p.paper.look
 */
import * as THREE from 'three/webgpu';
import { vec3, float, mix, dot, uv, fract, abs, smoothstep, length, uniform, output, vec4, normalView, positionViewDirection } from 'three/tsl';

const UP = new THREE.Vector3(0, 1, 0);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const HEIGHT = 1.79; // (soles to crown of the body they all have, metres, before each one's own size)
const FOOT = 1.86; // (metres a second its planted foot passes under it at the captured pace)

const warm = (hex) => vec3(...new THREE.Color(hex).toArray());
/* A lit paper lantern: pale at its middle, amber where it turns away, its hoops thin lines round it. */
function lanternPaper(m, hour) {
  const face = abs(dot(normalView, positionViewDirection)).clamp(0, 1);
  const hoop = smoothstep(0.80, 0.98, abs(fract(uv().y.mul(9)).sub(0.5)).mul(2));
  // (by day the paper only: cream, its amber faint; `hour` goes to 1 as the light goes)
  const day = mix(warm(0xa98a5c), warm(0xe2c898), smoothstep(0.05, 0.9, face)), night = mix(warm(0xb9702c), warm(0xffeec2), smoothstep(0.05, 0.95, face));
  m.colorNode = mix(day.mul(0.8), night, hour).mul(float(1).sub(hoop.mul(0.22)));
  m.outputNode = vec4(output.rgb, 0.5);
  m.needsUpdate = true;
}
/* The light round it: a soft warm wash laid in the air before the picture, turned to the eye. */
function lanternGlow(k) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, name: 'figure_glow' });
  const d = float(1).sub(length(uv().sub(0.5)).mul(2)).clamp(0, 1);
  m.colorNode = warm(0xffcf86);
  m.opacityNode = d.mul(d).mul(k);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), m);
  g.name = 'lantern_glow';
  g.frustumCulled = false;
  g.castShadow = false;
  return g;
}

/**
 * 'a_stair', 'a_gate', 'a' are one man: the letter names him, the rest the cut-out's painting. One with something in his
 * hands ('b_lamp', 'a_offer') has a file of his own, and that comes first.
 */
export function folkFile(who, variant, have) {
  const v = variant || 'a';
  return [v, v.split('_')[0]].map((n) => `folk_${who}_${n}.glb`).find((f) => have.includes(f)) ?? null;
}

/**
 * Makes a hidden figure ready to be shown in a single frame: its parts are drawn beforehand, one more a frame, far under
 * the floor. (A part's paint is made the first time it is drawn. A whole body's at once held a slow phone's picture for
 * 0.3 s, and in chapter 1 that was the very moment the bundle is given.) `every` is the scene's S.every. Returns a
 * function that ends it at once and leaves the figure as it was, hidden.
 */
export function readyFolk(p, every) {
  const parts = [], y = p.root.position.y;
  p.root.traverse((n) => n.isMesh && n.visible && parts.push(n));
  for (const n of parts) n.visible = false;
  p.root.position.y = y - 40;
  p.show(true);
  let i = 0, rest = 0, stop = null;
  const end = () => {
    if (!stop) return;
    stop();
    stop = null;
    for (const n of parts) n.visible = true;
    p.root.position.y = y;
    p.show(false);
  };
  stop = every(() => {
    if (i < parts.length) parts[i++].visible = true;
    else if (++rest > 6) end();
  });
  return end;
}

export async function addFolk({ E, scene, nav, until }, o, file, tall) {
  const g = await E.loadGLB(`assets/cast/${file}`);
  const body = g.scene;
  const root = new THREE.Group();
  root.name = 'person_' + o.id;
  root.userData.tall = tall;
  root.add(body);
  // (what the builder says of him: how tall he stands with what is on his head; whether his arms are full; asleep)
  const { size = HEIGHT, still = false, asleep = false, faces = 0 } = body.userData;
  const s = tall / size;
  body.scale.setScalar(s);
  const cloths = [];
  const bone = {};
  let hook = null;
  body.traverse((n) => {
    if (n.isBone) bone[n.name.replace(/^mixamorig\d*:?/i, '')] = n;
    if (n.name === 'lantern_hook') hook = n;
    if (!n.isMesh) return;
    n.castShadow = true;
    n.frustumCulled = false;
    if (n.morphTargetInfluences?.length) cloths.push(n);
  });
  scene.add(root);
  if (hook) {
    // (the skeleton is in centimetres: the lantern on it is in metres, at his own size)
    root.updateMatrixWorld(true);
    hook.scale.setScalar(s / hook.parent.getWorldScale(new THREE.Vector3()).x);
  }
  E.look?.figure?.(root, { tall, ...(o.look || {}) });
  const lamp = body.getObjectByName('lantern');
  const lampHour = uniform(1), glowK = uniform(0.2);
  let glow = null, cord = 0.3;
  if (lamp) {
    lamp.geometry.computeBoundingBox();
    cord = -(lamp.geometry.boundingBox.min.y + lamp.geometry.boundingBox.max.y) / 2; // (how far under its hook it hangs)
    lanternPaper(lamp.material, lampHour);
    glow = lanternGlow(glowK);
    glow.scale.setScalar(s);
    if (E.ink?.stand) E.ink.stand(glow);
    else scene.add(glow);
  }
  const mixer = new THREE.AnimationMixer(body);
  const clip = (name) => g.animations.find((c) => c.name === name);
  const A = { idle: mixer.clipAction(clip('FolkIdle')), walk: clip('FolkWalk') ? mixer.clipAction(clip('FolkWalk')) : null }; // (the kings and the sleepers have no walk)
  for (const a of Object.values(A)) a?.play();
  A.idle.time = Math.random() * A.idle.getClip().duration; // (no two breathe together)
  A.idle.setEffectiveWeight(1);
  if (A.walk) (A.walk.time = Math.random() * A.walk.getClip().duration), A.walk.setEffectiveWeight(0);
  const cycle = A.walk?.getClip().duration ?? 1;
  const nat = FOOT * s;

  // (a sleeper is turned as his own file says, so that he is seen from the side with his head on his arms)
  const p = { id: o.id, who: o.who, root, pos: root.position, facing: (asleep ? faces : null) ?? o.at?.facing ?? 0, faceTo: o.face ?? null, moving: null, held: null, speed: 0, standin: false, mixer, folk: true, w: 0 };
  const place = (x, z, y) => {
    const at = nav?.nearest?.(x, z, y ?? 0);
    root.position.set(x, at && (y == null || Math.abs(at.y - y) < 0.8) ? at.y : y ?? 0, z);
  };
  place(o.at?.x ?? 0, o.at?.z ?? 0, o.at?.y);
  root.rotation.y = p.facing;
  p.walkTo = (to, opt = {}) => {
    if (!opt.errand) p.errand = null; // (called by the story: his own errand is over)
    p.moving = { to: { x: to.x, z: to.z }, run: !!opt.run, speed: opt.speed ?? (opt.run ? 2.4 : 1.2) };
    return until(() => !p.moving);
  };
  p.path = async (pts, opt) => {
    for (const q of pts) await p.walkTo(q, opt);
  };
  /** About his own errand: from one point to the next, a rest at each, until the story moves him or roam(null). */
  p.roam = (pts, { speed = 0.8, rest = [2, 5] } = {}) => {
    const mine = (p.errand = pts ? {} : null);
    if (!pts) return void (p.moving = null);
    (async () => {
      for (let i = 0; p.errand === mine; i = (i + 1) % pts.length) {
        await p.walkTo(pts[i], { speed, errand: true });
        const t0 = E.state.t, r = rest[0] + Math.random() * (rest[1] - rest[0]);
        await until(() => p.errand !== mine || E.state.t - t0 > r);
      }
    })();
  };
  p.face = (f) => (p.faceTo = f);
  p.place = (x, z, facing) => {
    place(x, z);
    if (facing != null) (p.facing = facing), (root.rotation.y = facing);
    p.moving = null;
  };
  p.hold = (obj) => {
    p.held = obj;
    obj.position.set(0, tall * 0.55, 0.32);
    root.add(obj);
  };
  p.drop = () => {
    const h = p.held;
    p.held = null;
    h?.removeFromParent();
    return h;
  };
  p.show = (on) => (root.visible = on);
  let away = 0, awayTo = 0, breath = Math.random() * 6;
  p.pose = (name) => ((awayTo = name === 'turn' ? 1 : 0), name === 'turn' || name === 'stand'); // ('turn': he draws back from him)
  let bow = 0, lean = 0, leanTo = 0, leanRate = 3, look = 0;
  p.answer = () => void (asleep || (bow = 1));
  const right = new THREE.Vector3();
  p.paper = { look: o.variant ?? null, painted: 'body', tall, root, get side() { return right.setFromMatrixColumn(E.camera.matrixWorld, 0), right.x * Math.sin(p.facing) + right.z * Math.cos(p.facing) < 0 ? -1 : 1; }, // (which side of the picture he faces)
    answer: p.answer, lean: (deg = 0, sec = 0.8) => void ((leanTo = (deg * Math.PI) / 180), (leanRate = 3 / Math.max(0.1, sec))) };

  // a joint turned about an axis of the world, over what the captured move gave it
  const q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), ax = new THREE.Vector3(), wp = new THREE.Vector3(), e = new THREE.Euler();
  // (each keeps what the move gave it and has it back before the next: the mixer writes a joint only when its value
  // changes, so on a still sleeper, or while the game is paused, the turns would pile up)
  const kept = new Map();
  const turnBone = (b, axis, a) => {
    if (!b || Math.abs(a) < 1e-4) return;
    let k = kept.get(b);
    if (!k) kept.set(b, (k = { q: new THREE.Quaternion(), on: false }));
    if (!k.on) (k.on = true), k.q.copy(b.quaternion);
    b.parent.getWorldQuaternion(q0);
    ax.copy(axis).applyQuaternion(q1.copy(q0).invert());
    b.quaternion.premultiply(q1.setFromAxisAngle(ax, a));
    b.updateMatrixWorld(true);
  };
  const side = new THREE.Vector3(), ahead = new THREE.Vector3(), last = new THREE.Vector3(), vel = new THREE.Vector3(), was = new THREE.Vector3();
  let swingA = 0, swingV = 0, tiltA = 0, tiltV = 0, first = true;

  p.update = (dt) => {
    let want = 0, turning = 0;
    if (p.moving) {
      const dx = p.moving.to.x - root.position.x, dz = p.moving.to.z - root.position.z, d = Math.hypot(dx, dz);
      const step = p.moving.speed * dt;
      if (d <= Math.max(0.05, step)) {
        place(p.moving.to.x, p.moving.to.z, root.position.y);
        p.moving = null;
      } else {
        place(root.position.x + (dx / d) * step, root.position.z + (dz / d) * step, root.position.y);
        turning = wrap(Math.atan2(dx, dz) - p.facing);
        p.facing += turning * (1 - Math.exp(-dt * 7));
        want = p.moving.speed;
      }
    } else if (p.faceTo != null && !asleep) {
      let a = null;
      if (p.faceTo === 'hero') a = Math.atan2(E.hero.pos.x - root.position.x, E.hero.pos.z - root.position.z);
      else if (typeof p.faceTo === 'number') a = p.faceTo;
      else if (p.faceTo.x != null) a = Math.atan2(p.faceTo.x - root.position.x, p.faceTo.z - root.position.z);
      if (a != null) {
        turning = wrap(a - p.facing);
        // (his head follows him first; the feet only when he has gone well round)
        if (Math.abs(turning) > 0.7 || p.turnsNow) p.turnsNow = Math.abs(turning) > 0.12;
        turning = p.turnsNow ? turning : 0;
        p.facing += turning * (1 - Math.exp(-dt * 3.2));
      }
    }
    root.rotation.y = p.facing;
    p.speed += (want - p.speed) * (1 - Math.exp(-dt * 8));
    // the step: shorter when he goes slowly, and small steps on the spot when he turns
    const stride = p.speed > 0.08 ? clamp(p.speed / (1.15 * s), 0.38, 1) : clamp(Math.abs(turning) * 0.6, 0, 0.32);
    p.w += (stride - p.w) * (1 - Math.exp(-dt * 7));
    if (A.walk) {
      A.walk.setEffectiveWeight(p.w);
      A.idle.setEffectiveWeight(1 - p.w);
      A.walk.timeScale = clamp(p.speed / (nat * Math.max(0.38, p.w)), 0.62, 1.7);
    }
    for (const [b, k] of kept) if (k.on) (k.on = false), b.quaternion.copy(k.q);
    mixer.update(dt);
    // his clothes, where the step is
    if (cloths.length && A.walk) {
      const n = cloths[0].morphTargetInfluences.length, f = ((A.walk.time / cycle) % 1) * n, i = Math.floor(f) % n, k = f - Math.floor(f);
      for (const c of cloths) {
        const m = c.morphTargetInfluences;
        for (let j = 0; j < n; j++) m[j] = 0;
        m[i] = (1 - k) * p.w;
        m[(i + 1) % n] = k * p.w;
      }
    }
    if (glow) glow.visible = root.visible && (root.parent?.visible ?? true);
    if (!root.visible) return;
    root.updateWorldMatrix(true, true);
    side.set(Math.cos(p.facing), 0, -Math.sin(p.facing));
    if (asleep) {
      // (only his back rises and falls)
      breath += dt;
      const k = Math.sin(breath * 1.45);
      turnBone(bone.Spine1, side, -0.012 * k);
      turnBone(bone.Spine2, side, -0.010 * k);
      turnBone(bone.Neck, side, 0.022 * k);
      return;
    }
    // spoken to, he bows (with a jar on her head or a tray in her hands, only the head)
    if (bow > 0) {
      bow = Math.max(0, bow - dt / 1.5);
      const k = Math.sin(Math.PI * Math.min(1, (1 - bow) * 1.15)) ** 2 * (still ? 0.35 : 1);
      for (const [b, a] of [['Spine', 0.07], ['Spine1', 0.09], ['Spine2', 0.06], ['Neck', 0.12], ['Head', 0.1]]) turnBone(bone[b], side, a * k);
    }
    lean += (leanTo - lean) * (1 - Math.exp(-dt * leanRate));
    if (Math.abs(lean) > 1e-3) turnBone(bone.Spine, E.camera.getWorldDirection(ahead), lean);
    // he draws back from him, his face turned aside
    away += (awayTo - away) * (1 - Math.exp(-dt * 3.5));
    if (away > 1e-3) for (const [b, a] of [['Spine', -0.05], ['Spine1', -0.06], ['Spine2', -0.05], ['Neck', 0.05]]) turnBone(bone[b], side, a * away * (still ? 0.6 : 1));
    // he looks at him when he is near
    let to = 0;
    if (E.hero?.pos && !(o.look?.blind)) {
      const dx = E.hero.pos.x - root.position.x, dz = E.hero.pos.z - root.position.z, d = Math.hypot(dx, dz);
      if (d < 5 && d > 0.3) {
        const a = wrap(Math.atan2(dx, dz) - p.facing);
        if (Math.abs(a) < 2.2) to = clamp(a, -1, 1) * (p.moving ? 0.35 : 0.85) * (still ? 0.45 : 1);
        if (awayTo) to = (a > 0 ? -1 : 1) * (still ? 0.25 : 0.55);
      }
    }
    look += (to - look) * (1 - Math.exp(-dt * 2.6));
    turnBone(bone.Neck, UP, look * 0.4);
    turnBone(bone.Head, UP, look * 0.6);
    // the lantern hangs, and swings as its hook is moved
    if (hook) {
      hook.getWorldPosition(wp);
      if (first) last.copy(wp), was.set(0, 0, 0), (first = false);
      if (dt > 0) {
        vel.subVectors(wp, last).divideScalar(dt);
        last.copy(wp);
        const axs = clamp((vel.x - was.x) / dt, -12, 12), azs = clamp((vel.z - was.z) / dt, -12, 12);
        was.copy(vel);
        const L = (cord + 0.06) * s, fwd = axs * Math.sin(p.facing) + azs * Math.cos(p.facing), lat = axs * side.x + azs * side.z, h = Math.min(dt, 1 / 30);
        swingV += (-(9.8 / L) * Math.sin(swingA) - (fwd / L) * 0.35 - swingV * 1.6) * h;
        tiltV += (-(9.8 / L) * Math.sin(tiltA) - (lat / L) * 0.35 - tiltV * 1.6) * h;
        swingA = clamp(swingA + swingV * h, -0.6, 0.6);
        tiltA = clamp(tiltA + tiltV * h, -0.5, 0.5);
      }
      hook.parent.getWorldQuaternion(q0).invert();
      hook.quaternion.copy(q0).multiply(q1.setFromEuler(e.set(-swingA, p.facing, tiltA, 'YXZ')));
      hook.updateMatrixWorld(true);
      if (glow) {
        lamp.getWorldPosition(glow.position);
        glow.position.y -= cord * s;
        E.camera.getWorldDirection(ahead);
        glow.position.addScaledVector(ahead, -0.16 * s);
        E.camera.getWorldQuaternion(glow.quaternion);
        // (by night it is what is seen first; by day only a little warmth)
        const t = E.toneAt?.(root.position) ?? E.hourTint, l = t ? clamp(0.3 * t.r + 0.6 * t.g + 0.1 * t.b, 0, 1) : 1;
        glowK.value = 0.1 + 0.5 * (1 - l);
        lampHour.value = clamp((1 - l) * 1.6, 0, 1);
      }
    }
  };
  p.gone = () => glow?.removeFromParent();
  p.update(0);
  return p;
}
