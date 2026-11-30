/*
 * World 7, The Receiver: the sparks. A thought, as the short has it, begins as a tiny impulse and then grows: here
 * it is born deep in the throat of one of the tree's horns as a point, and comes to you along a trail of fine gold
 * line, growing all the way. Each keeps its whole way (96 points along it), so that one can be followed back.
 */
import * as THREE from 'three/webgpu';
import { uniform, float, uv, attribute, positionLocal, cameraPosition, length, normalize, cross, max, exp, smoothstep, mix, step } from 'three/tsl';
import { C, COL, leaveLayers } from '../../lib/look.js';

const NP = 96;

export function makeSparks(E, scene, tree, N = 7) {
  const FULL = E.Q.full;
  const pool = [];
  for (let k = 0; k < N; k++) {
    // the trail: a ribbon along the whole way, lit from where the spark began up to where it is now
    const pos = new Float32Array(NP * 2 * 3), dir = new Float32Array(NP * 2 * 3), side = new Float32Array(NP * 2), along = new Float32Array(NP * 2);
    const idx = [];
    for (let i = 0; i < NP; i++) {
      side[i * 2] = -1;
      side[i * 2 + 1] = 1;
      along[i * 2] = along[i * 2 + 1] = i / (NP - 1);
      if (i < NP - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
    g.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
    g.setAttribute('aAlong', new THREE.BufferAttribute(along, 1));
    g.setIndex(idx);
    const su = { head: uniform(0), k: uniform(0), tail: uniform(2.2) };
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    m.fog = false;
    if (FULL) leaveLayers(m);
    const aDir = attribute('aDir', 'vec3'), aSide = attribute('aSide', 'float'), aAlong = attribute('aAlong', 'float');
    const toCam = cameraPosition.sub(positionLocal);
    // a hair where it begins, a finger's width where it ends: the line grows with the thought
    const rad = float(0.004).add(aAlong.mul(aAlong).mul(0.013));
    const wide = max(rad, length(toCam).mul(E.pixelAngle).mul(1.1));
    m.positionNode = positionLocal.add(normalize(cross(aDir, toCam)).mul(aSide.mul(wide)));
    const behind = su.head.sub(aAlong);
    const lit = step(0, behind).mul(exp(behind.mul(su.tail).negate()).mul(0.85).add(0.15));
    const soft = float(1).sub(aSide.mul(aSide));
    m.colorNode = mix(COL.glow, C('#FFB45A'), 0.35).mul(lit).mul(soft).mul(su.k).mul(rad.div(wide).pow(0.35)).mul(3.2);
    const line = new THREE.Mesh(g, m);
    line.frustumCulled = false;
    line.visible = false;
    line.renderOrder = 12;
    // the spark itself: a small hot light, gold at its heart and ember about it
    const sk = uniform(0);
    const sm = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    sm.fog = false;
    if (FULL) leaveLayers(sm);
    const d = length(uv().sub(0.5)).mul(2);
    sm.colorNode = mix(C('#E0661A'), C('#FFF0CC'), exp(d.mul(d).mul(-60))).mul(exp(d.mul(d).mul(-48)).mul(4.5).add(exp(d.mul(d).mul(-9)).mul(0.7)).add(exp(d.mul(-3.2)).mul(0.18))).mul(smoothstep(1, 0.8, d)).mul(sk);
    const spark = new THREE.Sprite(sm);
    spark.visible = false;
    spark.renderOrder = 13;
    scene.add(line, spark);
    pool.push({ g, pos, dir, su, sk, line, spark, pts: [], len: 1, state: 'idle', s: 0, t: 0, dur: 8, fade: 0, horn: null, bright: 1, to: new THREE.Vector3() });
  }

  const P = new THREE.Vector3(), Q = new THREE.Vector3();
  /**
   * Lays a spark's way: straight up its horn from throat to mouth, then one long bend to `to` (it leaves along the
   * horn's own line, and comes to you from a little above and to one side). The way is cut into NP even steps.
   */
  const FINE = 160;
  const raw = Array.from({ length: FINE + 1 }, () => new THREE.Vector3());
  const cum = new Float32Array(FINE + 1);
  const lay = (sp, horn, to, bow = 1) => {
    sp.horn = horn;
    sp.to.copy(to);
    const far = horn.mouth.distanceTo(to);
    // the bend's two handles: on from the mouth along the horn; and back from you toward the horn, lifted
    const c1 = horn.mouth.clone().addScaledVector(horn.axis, Math.min(far * 0.45, 2 + horn.r * 3));
    const c2 = to.clone().addScaledVector(Q.subVectors(horn.mouth, to).normalize(), Math.min(far * 0.4, 3.2));
    c2.y += (0.4 + 1.3 * sp.bowY) * bow;
    c2.x += (sp.bowX - 0.5) * 3.4 * bow;
    c2.z += (sp.bowZ - 0.5) * 3.4 * bow;
    c2.y = Math.max(c2.y, 1.0);
    const inHorn = horn.len / (horn.len + far * 1.15); // the share of the way that lies inside the horn
    for (let i = 0; i <= FINE; i++) {
      const t = i / FINE;
      if (t <= inHorn) raw[i].copy(horn.throat).lerp(horn.mouth, t / inHorn);
      else {
        const e = (t - inHorn) / (1 - inHorn), f = 1 - e;
        raw[i].copy(horn.mouth).multiplyScalar(f * f * f).addScaledVector(c1, 3 * f * f * e).addScaledVector(c2, 3 * f * e * e).addScaledVector(to, e * e * e);
      }
      cum[i] = i ? cum[i - 1] + raw[i].distanceTo(raw[i - 1]) : 0;
    }
    sp.len = cum[FINE];
    sp.pts = sp.pts.length === NP ? sp.pts : Array.from({ length: NP }, () => new THREE.Vector3());
    let j = 0;
    for (let i = 0; i < NP; i++) {
      const want = (i / (NP - 1)) * sp.len;
      while (j < FINE - 1 && cum[j + 1] < want) j++;
      sp.pts[i].copy(raw[j]).lerp(raw[j + 1], Math.min(1, (want - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j])));
    }
    for (let i = 0; i < NP; i++) {
      const p = sp.pts[i], a = sp.pts[Math.max(0, i - 1)], c = sp.pts[Math.min(NP - 1, i + 1)];
      Q.subVectors(c, a).normalize();
      for (let e = 0; e < 2; e++) {
        sp.pos.set([p.x, p.y, p.z], (i * 2 + e) * 3);
        sp.dir.set([Q.x, Q.y, Q.z], (i * 2 + e) * 3);
      }
    }
    sp.g.attributes.position.needsUpdate = true;
    sp.g.attributes.aDir.needsUpdate = true;
  };
  /** The place a spark's way passes at s (0 its beginning, 1 its end). */
  const pointAt = (sp, s, out) => {
    const f = Math.max(0, Math.min(1, s)) * (NP - 1);
    const i = Math.min(NP - 2, Math.floor(f));
    return out.copy(sp.pts[i]).lerp(sp.pts[i + 1], f - i);
  };
  /** How large the spark's glow is at s (metres across, its hot heart a tenth of that): small at the throat, wide when it reaches you. */
  const sizeAt = (s) => 0.2 + 0.6 * Math.pow(Math.max(0, s), 2.0);
  const show = (sp) => {
    pointAt(sp, sp.s, P);
    sp.spark.position.copy(P);
    const far = P.distanceTo(E.camera.position);
    // (never smaller than a few pixels: a point of light, however far)
    sp.spark.scale.setScalar(Math.max(sizeAt(sp.s), far * E.pixelAngle.value * 64));
    sp.sk.value = sp.bright * sp.fade * (0.55 + 0.45 * Math.min(1, sp.s * 3));
    sp.su.head.value = sp.s;
    sp.su.k.value = sp.bright * sp.trail * (sp.mute ? 0.3 : 1); // (those that only pass you by leave a fainter line)
    sp.line.visible = sp.spark.visible = true;
  };

  const api = {
    pool, pointAt, sizeAt, lay, NP,
    onArrive: null,
    /** Sends a spark from `horn` to `to`, taking `dur` seconds. */
    spawn(horn, to, dur = 8, bright = 1, bow = 1) {
      const sp = pool.find((x) => x.state === 'idle');
      if (!sp) return null;
      Object.assign(sp, { state: 'come', s: 0, t: 0, dur, fade: 1, trail: 1, bright, mute: false, bowX: Math.random(), bowY: Math.random(), bowZ: Math.random() });
      lay(sp, horn, to, bow);
      show(sp);
      return sp;
    },
    /** A horn fit to send a thought to someone standing at `to`: its mouth turned more or less that way. */
    hornFor(to) {
      // (a bell, whose throat is deep and narrow: the point a thought begins as is seen in it)
      const bells = tree.horns.filter((h) => h.station === undefined && h.type === 1 && h.r > 0.2);
      const ok = bells.filter((h) => P.subVectors(to, h.mouth).normalize().dot(h.axis) > 0.45);
      const from = ok.length ? ok : bells;
      return from[Math.floor(Math.random() * from.length)];
    },
    /** The spark in flight nearest the middle of the view, or null. */
    inView(maxAngle = 0.5) {
      E.camera.getWorldDirection(Q);
      let best = null, bestDot = Math.cos(maxAngle);
      for (const sp of pool) {
        if (sp.state !== 'come' || sp.s < 0.12 || sp.s > 0.97) continue;
        pointAt(sp, sp.s, P).sub(E.camera.position).normalize();
        const dt = P.dot(Q);
        if (dt > bestDot) (bestDot = dt), (best = sp);
      }
      return best;
    },
    update(dt) {
      for (const sp of pool) {
        if (sp.state === 'idle') continue;
        if (sp.state === 'come') {
          sp.t += dt;
          const k = Math.min(1, sp.t / sp.dur);
          sp.s = Math.pow(k, 1.6); // slow out of the horn, then quicker
          if (k >= 1) {
            sp.state = 'fade';
            api.onArrive?.(sp);
          }
        } else if (sp.state === 'fade') {
          // arrived: the light goes into you, and its trail thins away behind it
          sp.fade = Math.max(0, sp.fade - dt / 0.7);
          sp.trail = Math.max(0, sp.trail - dt / 5);
          if (sp.trail <= 0) {
            sp.state = 'idle';
            sp.line.visible = sp.spark.visible = false;
            continue;
          }
        }
        // ('held': someone is following it back, and moves it themself)
        show(sp);
      }
    },
    clear() {
      for (const sp of pool) {
        sp.state = 'idle';
        sp.line.visible = sp.spark.visible = false;
      }
    },
    show,
  };
  return api;
}
