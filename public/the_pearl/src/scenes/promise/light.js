/*
 * The great forms' light (chapter 1's promise; chapter 7's received): light in the cloud, never a shape drawn over
 * the painting. Where the light is, a thin warm wash is laid on the painting as it is shown, more where the painting is
 * lighter (so the cloud keeps its own texture and a slab stays its own dark), carried on the paint kit's mist sheet
 * drifting (faster while a light moves: the mist goes with it). Its shape: a feathered bloom of wet ink (cut from the
 * paint kit, K10-3) read as light, spreading outward from its heart as a wash bleeds on wet paper, and, over a painted
 * slab, a light that hugs the slab's edges (read from the painting by tools/promise-cut.py).
 *
 *   const L = formLight(E, { at, size, kind: 'father' | 'mother' | 'brother', scene, hug });
 *   L.wake(sec)          gathers: from nothing to full over sec (the bloom spreads from its heart)
 *   L.moveTo(p, sec)     goes to the world point p over sec; the mist under it stirs with it
 *   L.dim(sec)           fades to nothing (L.dim(sec, 0.4): to 0.4 of full)
 *   L.remove()           gone at once
 *   L.at, L.level, L.ready (a promise: its paint is loaded)
 * at: a world point {x, y, z} (its middle); size: its height in metres (default 12 for the father and the mother, 7
 * for the brother); scene: a chapter's scene to lay it in (default the current one's); hug: [r, g, b] the weights of
 * promise-hug.png's channels (the light round the hall's left slab, right slab, the cloud between), only where the
 * painting is the hall's end.
 *
 * All the lights of one scene are one card over the whole painting (laid with E.ink.under), so where two overlap
 * their light adds and no edge of one cuts the other. Four lights a scene at most.
 */
import * as THREE from 'three/webgpu';
import { texture, uv, vec2, vec3, float, uniform, smoothstep, step, dot, max, mix, sin, cos, exp, mx_noise_float } from 'three/tsl';
import { every, paint, shotOf, clamp } from '../kit.js';

const DIR = 'src/scenes/standin/';
const OWN = 'src/scenes/promise/paint/'; // (round 2's pieces: promise/cut.py)
const SLOTS = 4;
const fields = new Map(); // scene -> field
const texCache = new Map();
const tex = (url) => {
  if (!texCache.has(url)) texCache.set(url, paint(url));
  return texCache.get(url);
};
// the light's own tone (screen numbers): a warm paper white, as the painting's own lit cloud
const WARM = new THREE.Color(0xfff1d6);
// the light the slabs catch (warmer: it comes from the gold in the cloud between them) and the Brother's (near white)
const SLABWARM = new THREE.Color(0xf2c88c);
const BROWARM = new THREE.Color(0xfff6e4);
// round 3: the rim of light laid along each slab's outline (a warm paper light, paler than the stone's wash)
const RIMWARM = new THREE.Color(0xffe4b8);

/** Lays obj in an ink layer of the scene (E.ink), or in the scene itself where there are none. */
export function layInk(E, obj, layer, scene = null) {
  if (E.ink?.[layer]) return E.ink[layer](obj, scene && scene !== E.chapter?.scene ? scene : null);
  (scene || E.chapter.scene).add(obj);
  return obj;
}

/* the blooms of each light, in its own units (its half-height 1): offset, radius, the atlas cell, a turn */
const BLOOMS = [
  [[0.0, -0.5], 0.62, 2, 0.3],
  [[-0.12, 0.08], 0.66, 3, -0.4],
  [[0.1, 0.6], 0.5, 1, 1.1],
];

function makeField(E, scene) {
  const shot = shotOf(E);
  const U = {
    t: uniform(0),
    dim: uniform(0),
    slab: uniform(0), // the light the slabs themselves catch (0..1; promise.js steps it: wake, lift, write)
    gain: uniform(1), // the cloud's light, as a whole (stronger as the moment goes on)
    rim: uniform(0), // round 3: the warm rim along each slab's outline, how strong (0..1)
    rimK: uniform(0), // and how far along its strokes it is drawn (0..1.1)
    rays: uniform(0), // the mist rising behind the slabs as they wake (0..1)
    slots: Array.from({ length: SLOTS }, () => ({
      c: uniform(new THREE.Vector2(0.5, 0.5)), // its middle on the painting (texture uv: v up)
      r: uniform(0.1), // its half-height, a share of the painting's height
      asp: uniform(0.7), // its width over its height
      grow: uniform(0),
      i: uniform(0),
      stir: uniform(0),
      hug: uniform(new THREE.Vector4(0, 0, 0, 0)),
      bloom: uniform(0.5), // how much of its light is the bloom (the rest: what hugs a slab)
      upright: uniform(0), // 1: a standing brightness (the Brother: an upright kit stroke as light), not a bloom
      used: false,
      user: null,
    })),
  };
  const field = { E, scene, shot, U, mesh: null, users: 0, stop: null, ready: null, tone: uniform(new THREE.Color(1, 1, 1)) };
  // (the painting's address: the place's file says it; the engine's worked-out shot may hold only its image)
  const ch = E.chapter;
  const painting = ch?.info?.shot?.painting || ch?.own?.shot?.painting || shot?.painting || null;
  const isHall = /hallend/.test(String(painting || ''));
  field.painting = painting;
  field.hug = isHall;
  field.ready = Promise.all([
    painting ? tex(painting) : null,
    tex(DIR + 'promise-light.png'),
    isHall ? tex(DIR + 'promise-hug.png') : null,
    tex('assets/paint/mist.png'),
    isHall ? tex(OWN + 'slabs.png') : null,
    tex(OWN + 'brother.png'),
    tex(OWN + 'glow.png'),
    isHall ? tex(OWN + 'rims.png') : null,
  ]).then(([pT, lT, hT, mT, sT, bT, gT, rT]) => {
    if (field.dead) return;
    const W = shot ? shot.size[0] : 16;
    const H = shot ? shot.size[1] : 9;
    const puv = uv(); // (the card covers the painting exactly: its uv is the painting's)
    let mTot = float(0);
    let stirTot = float(0);
    let broTot = float(0); // (the standing brightnesses: drawn clearer than a bloom, as a light in the cloud)
    for (const s of U.slots) {
      // its own units: half-height 1, the same scale across and up
      const q = vec2(puv.x.sub(s.c.x).mul(W / H).div(s.asp), puv.y.sub(s.c.y)).div(s.r);
      const thr = float(1).sub(s.grow.mul(1.08));
      let bl = float(0);
      // the Brother: an upright stroke of the kit read as light, revealed by its own values (its strongest first),
      // with a pale bloom round it (glow.png); never a face, never a drawn shape
      if (bT) {
        const drift = vec2(sin(U.t.mul(0.23)), cos(U.t.mul(0.19))).mul(0.02);
        const sq = q.sub(drift);
        const su = sq.x.mul(0.5).add(0.5); // (its width is the slot's asp: the stroke's own, about 0.34)
        const sv = sq.y.mul(0.5).add(0.5);
        const inS = step(0, su).mul(step(su, 1)).mul(step(0, sv)).mul(step(sv, 1));
        const a = texture(bT, vec2(su.clamp(0.002, 0.998), sv.clamp(0.002, 0.998))).a.mul(inS);
        // (round 3: the stroke itself is the whole light, its own ragged edges and streaks; no bloom round it, which
        // read as an oval with a tick in it)
        const core = smoothstep(thr, thr.add(0.25), a).mul(a.mul(a));
        broTot = broTot.add(core.mul(s.i).mul(s.upright));
      }
      if (lT) {
        for (const [[ox, oy], rr, cell, turn] of BLOOMS) {
          // (each bloom drifts a little round its place: the light is never still)
          const drift = vec2(sin(U.t.mul(0.21).add(cell * 1.7)), cos(U.t.mul(0.17).add(cell * 2.3))).mul(0.04);
          const d = q.sub(vec2(ox, oy)).sub(drift).div(rr);
          const ct = Math.cos(turn);
          const st = Math.sin(turn);
          const lq = vec2(d.x.mul(ct).sub(d.y.mul(st)), d.x.mul(st).add(d.y.mul(ct))).mul(0.5).add(0.5);
          const inside = step(0, lq.x).mul(step(lq.x, 1)).mul(step(0, lq.y)).mul(step(lq.y, 1));
          const cu = (cell % 2) * 0.5;
          const cv = cell < 2 ? 0.5 : 0;
          const a = texture(lT, vec2(lq.x.clamp(0.002, 0.998).mul(0.5).add(cu), lq.y.clamp(0.002, 0.998).mul(0.5).add(cv))).a.mul(inside);
          // (it spreads from its heart outward: the strongest of its ink first, its fringe last, as a wet bloom)
          const shown = smoothstep(thr, thr.add(0.3), a).mul(a.mul(a).mul(0.6).add(a.mul(0.4)));
          bl = max(bl, shown);
        }
      }
      let hv = float(0);
      if (hT) {
        // (painted to the painting's own slabs, so it needs no bound of its own: no box, no rim)
        hv = dot(texture(hT, puv), s.hug).mul(smoothstep(0.05, 0.85, s.grow));
      }
      const m = max(bl.mul(s.bloom), hv).mul(s.i).mul(float(1).sub(s.upright));
      mTot = mTot.add(m);
      stirTot = stirTot.add(m.add(0.15).mul(s.stir).mul(s.i));
    }
    mTot = mTot.clamp(0, 1.4);
    let col;
    let a;
    // The light is laid on the painting as it is shown (its own living mist and all): a warm pale wash, thin, more
    // where the painting is lighter (so the cloud's own texture shows through it, brighter where it was bright, and the
    // slab stays its own dark), carried on a bank of painted mist (the kit's mist sheet) that drifts, faster where a
    // light is moving: the mist stirs and brightens.
    const warm = vec3(WARM.r, WARM.g, WARM.b).mul(field.tone);
    let lA = mTot.mul(2.3).mul(U.gain);
    if (mT) {
      const drift = U.t.mul(0.006).add(stirTot.mul(0.002));
      const mist = texture(mT, vec2(puv.x.mul(1.7).add(drift), puv.y.mul(2.3).sub(drift.mul(0.4)))).r;
      const mist2 = texture(mT, vec2(puv.x.mul(1.1).sub(drift.mul(0.7)).add(0.37), puv.y.mul(1.6).add(0.21))).r;
      lA = lA.mul(mist.mul(0.55).add(mist2.mul(0.45)).mul(0.9).add(0.45));
    }
    if (pT) {
      const c = texture(pT, puv).rgb;
      const lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
      lA = lA.mul(smoothstep(0.02, 0.22, lum).mul(0.7).add(smoothstep(0.1, 0.6, lum).mul(0.3)));
    }
    // (a soft shoulder, never a clamp: a clamp makes a plateau with a cut edge where the light runs out)
    lA = float(1).sub(exp(lA.mul(-1.6))).mul(0.8);
    let dA = float(0);
    if (hT) dA = texture(hT, puv).a.mul(U.dim).mul(0.5); // (the hall's dark edges, darker while the robe goes)
    const ink = vec3(0.035, 0.028, 0.022);
    // the slabs themselves catch the light: their edges and the faces toward the gap, as a wash (the K10 bloom's
    // values cut into slabs.png, and the kit's mist drifting over it), so a stranger sees the stone wake
    let sA = float(0);
    if (sT) {
      const st = texture(sT, puv);
      let sl = st.r.add(st.g).mul(U.slab);
      if (mT) sl = sl.mul(texture(mT, vec2(puv.x.mul(2.1).add(U.t.mul(0.004)), puv.y.mul(2.6))).r.mul(0.6).add(0.65));
      sA = float(1).sub(exp(sl.mul(-2.3))).mul(0.88);
    }
    // the Brother's light: clear, near white, over the cloud where he stands
    const bA = float(1).sub(exp(broTot.mul(-1.5))).mul(0.62);
    // round 3: the slabs' rims, a real stroke bent along each outline (rims.png R), drawn along its length (G) as they
    // wake; and behind them a few streaks of the kit's mist sheet, drawn out upright and rising (rims.png B)
    let rA = float(0);
    let yA = float(0);
    if (rT) {
      const rt = texture(rT, puv);
      const rag = mx_noise_float(vec3(puv.x.mul(90), puv.y.mul(90), 1.7)).mul(0.06);
      const drawnR = smoothstep(U.rimK, U.rimK.sub(0.06), rt.g.add(rag));
      rA = float(1).sub(exp(rt.r.mul(drawnR).mul(U.rim).mul(-3.0))).mul(0.9);
      if (mT) {
        const rise = U.t.mul(0.012);
        const st1 = texture(mT, vec2(puv.x.mul(9.0).add(0.13), puv.y.mul(0.45).add(rise))).r;
        const st2 = texture(mT, vec2(puv.x.mul(5.0).add(0.61), puv.y.mul(0.3).add(rise.mul(0.7)))).r;
        const streak = smoothstep(0.12, 0.5, st1.mul(0.6).add(st2.mul(0.4)));
        yA = rt.b.mul(streak).mul(U.rays).mul(0.42);
      }
    }
    const rimCol = vec3(RIMWARM.r, RIMWARM.g, RIMWARM.b).mul(field.tone);
    const slabCol = vec3(SLABWARM.r, SLABWARM.g, SLABWARM.b).mul(field.tone);
    const broCol = vec3(BROWARM.r, BROWARM.g, BROWARM.b).mul(field.tone);
    // (each laid over the last, as washes are)
    a = float(1).sub(float(1).sub(lA).mul(float(1).sub(sA)).mul(float(1).sub(bA)).mul(float(1).sub(dA)).mul(float(1).sub(rA)).mul(float(1).sub(yA))).clamp(0, 1);
    const wsum = lA.add(sA).add(bA).add(dA).add(rA).add(yA).max(1e-4);
    col = warm.mul(lA).add(slabCol.mul(sA)).add(broCol.mul(bA)).add(ink.mul(dA)).add(rimCol.mul(rA)).add(warm.mul(yA)).div(wsum);
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
    mat.colorNode = col;
    mat.opacityNode = a;
    mat.fog = false;
    let mesh;
    if (shot) {
      mesh = shot.card(0, 0, 1, 1, 60, mat);
    } else {
      mesh = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), mat);
      mesh.position.set(0, 8, -40);
    }
    mesh.name = 'promise-light';
    mesh.renderOrder = -3;
    mesh.frustumCulled = false;
    field.mesh = mesh;
    field.texs = [];
    layInk(E, mesh, 'under', scene);
  });
  // one clock for all of a scene's lights
  field.stop = every(E, (dt) => {
    U.t.value += dt;
    for (const s of U.slots) if (s.user) s.user.step(dt);
    const tone = E.toneAt?.(field.lastAt || new THREE.Vector3());
    if (tone) field.tone.value.copy(tone);
  });
  field.release = () => {
    field.dead = true;
    field.stop?.();
    if (field.U) (field.U.slab.value = 0), (field.U.gain.value = 1), (field.U.dim.value = 0), (field.U.rim.value = 0), (field.U.rimK.value = 0), (field.U.rays.value = 0);
    if (field.mesh) {
      field.mesh.removeFromParent();
      field.mesh.geometry.dispose();
      field.mesh.material.dispose();
    }
    fields.delete(scene);
  };
  return field;
}

/** The world point p as the painting's texture uv (v up), or null where it is behind the eye. */
function uvOf(shot, p) {
  if (!shot) return null;
  const q = shot.project(p);
  return q.d > 0.1 ? [q.u, 1 - q.v, q.d] : null;
}

export function formLight(E, o = {}) {
  const kind = o.kind || 'brother';
  const scene = o.scene || E.chapter.scene;
  let field = fields.get(scene);
  if (!field || field.dead) {
    field = makeField(E, scene);
    fields.set(scene, field);
  }
  const slot = field.U.slots.find((s) => !s.used);
  if (!slot) throw new Error('formLight: four lights a scene at most');
  slot.used = true;
  field.users++;
  const shot = field.shot;
  const at = new THREE.Vector3(o.at?.x ?? 0, o.at?.y ?? 8, o.at?.z ?? -40);
  const size = o.size ?? (kind === 'brother' ? 7 : 12);
  slot.asp.value = o.asp ?? (kind === 'brother' ? 0.34 : 0.62);
  slot.upright.value = o.upright ?? (kind === 'brother' ? 1 : 0);
  slot.hug.value.set(...(o.hug || [0, 0, 0]), 0);
  slot.bloom.value = o.bloom ?? (o.hug ? 0.25 : 0.42);
  // its size on the painting: its half-height as a share of the painting's height, at its distance
  const place = () => {
    const q = uvOf(shot, at);
    if (!q) return;
    slot.c.value.set(q[0], q[1]);
    const top = uvOf(shot, at.clone().add(new THREE.Vector3(0, size / 2, 0)));
    slot.r.value = top ? Math.max(0.005, Math.abs(top[1] - q[1])) : 0.1;
    field.lastAt = at;
  };
  place();
  // what it is doing: each a tween of game time
  const tw = { grow: null, i: null, move: null };
  let removed = false;
  const tween = (key, from, to, sec, apply) =>
    new Promise((res) => {
      tw[key]?.res?.();
      if (!(sec > 0)) {
        apply(to);
        tw[key] = null;
        return res();
      }
      tw[key] = { k: 0, from, to, sec, apply, res };
    });
  const ease = (k) => k * k * (3 - 2 * k);
  const H = {
    kind,
    at,
    get level() {
      return slot.i.value;
    },
    get grow() {
      return slot.grow.value;
    },
    ready: field.ready,
    step(dt) {
      for (const key of Object.keys(tw)) {
        const t = tw[key];
        if (!t) continue;
        t.k = Math.min(1, t.k + dt / t.sec);
        t.apply(t.from + (t.to - t.from) * ease(t.k), t.k, dt);
        if (t.k >= 1) {
          tw[key] = null;
          t.res();
        }
      }
      // (it settles once it has come: the stir fades when it is not moving)
      if (!tw.move) slot.stir.value = Math.max(0, slot.stir.value - dt * 0.8);
    },
    /** From nothing (or where it is) to full over sec: the bloom spreads from its heart; the light comes up with it. */
    wake(sec = 2.5, to = 1) {
      const g0 = slot.grow.value;
      const i0 = slot.i.value;
      return Promise.all([
        tween('grow', g0, 1, sec * 1.1, (v) => (slot.grow.value = v)),
        tween('i', i0, to, sec, (v) => (slot.i.value = v)),
      ]).then(() => H);
    },
    /** To the world point p over sec; the mist goes with it. */
    moveTo(p, sec = 2) {
      const from = at.clone();
      const to = new THREE.Vector3(p.x, p.y ?? at.y, p.z);
      return tween('move', 0, 1, sec, (k, kk, dt) => {
        at.lerpVectors(from, to, k);
        place();
        // (stirred most at the middle of its going)
        slot.stir.value = Math.max(slot.stir.value, Math.sin(Math.PI * Math.min(1, kk)) * 1.0);
      }).then(() => H);
    },
    /** Fades to `to` (0: nothing) over sec. */
    dim(sec = 1.2, to = 0) {
      return tween('i', slot.i.value, to, sec, (v) => (slot.i.value = v)).then(() => H);
    },
    remove() {
      if (removed) return;
      removed = true;
      for (const k of Object.keys(tw)) tw[k]?.res?.();
      slot.i.value = 0;
      slot.grow.value = 0;
      slot.stir.value = 0;
      slot.upright.value = 0;
      slot.used = false;
      slot.user = null;
      field.users--;
      if (field.users <= 0) field.release();
    },
    /** (for promise.js: the field's own numbers, the hall's dimming) */
    field,
  };
  slot.user = H;
  return H;
}
