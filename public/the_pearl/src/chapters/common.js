/*
 * What the chapters share: the guides who go ahead and behind, the torches of the night road, the sleepers'
 * chase (the chasers session's drop-in, when it is there), and small made things for the test ground.
 */
import * as THREE from 'three/webgpu';
import { wear } from '../wear.js';

/**
 * The two guides: one goes ahead along `path` (marks) and waits at each point (a torch) until he comes near; the
 * other keeps `trail` metres behind him. Returns stop(). Also used by the letter as his lamp in chapter 6.
 */
export function escort(S, { ahead, behind, path = [], near = 3.2, trail = 2.6, wait = 7 }) {
  const a = ahead && S.cast.get(ahead);
  const b = behind && S.cast.get(behind);
  const pts = path.map((n) => S.mark(n));
  let i = 0, back = false;
  const h = S.E.hero;
  a?.face(null);
  b?.face(null);
  return S.every(() => {
    if (a && !a.moving && i < pts.length) {
      const d = Math.hypot(h.pos.x - a.pos.x, h.pos.z - a.pos.z);
      if (d < near || (i === 0 && !back)) (back = false), a.walkTo(pts[i++], { speed: 1.5 });
      else if (d > wait && i > 0) {
        // (he has fallen behind, or gone another way: the one ahead comes back toward him and waits in his own light,
        // a few steps on, where he can be seen; then leads on again. The lead, 12-14: the road found without knowing it)
        const k = (d - near * 1.1) / d, to = { x: a.pos.x + (h.pos.x - a.pos.x) * k, z: a.pos.z + (h.pos.z - a.pos.z) * k };
        if (!S.ch.nav?.locate || S.ch.nav.locate(to.x, to.z, h.pos.y)) a.walkTo(to, { speed: 1.6 }).then(() => a.face('hero'));
        else a.face('hero');
        if (!back) i = Math.max(0, i - 1); // (the point he walked from is the next again)
        back = true;
      } else a.face('hero');
    }
    if (b && !b.moving) {
      const dx = b.pos.x - h.pos.x;
      const dz = b.pos.z - h.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > trail + 1.2) b.walkTo({ x: h.pos.x + (dx / d) * trail, z: h.pos.z + (dz / d) * trail }, { speed: d > 6 ? 2.6 : 1.4, run: d > 6 });
      else b.face('hero');
    }
  });
}

/** The guides close beside him, one on each side across the picture (about `side` m), walking as he walks: in a
 * crowded place they read as his, not as passers-by (the cast's judges, Maishan r15). Returns a stop function. */
export function flank(S, ids, { side = 1.1, away = null } = {}) {
  // (away: metres beyond him as seen from the eye, never between him and us: the stair, where the judges saw the two
  // guides fill the screen in front of him and merge (r09 D28-D31); the second walks half a metre further on)
  const gs = ids.map((id) => S.cast.get(id)).filter(Boolean);
  const h = S.E.hero, camR = new THREE.Vector3(), camF = new THREE.Vector3(), nav = S.ch.nav, pv = new THREE.Vector3();
  const inView = (x, z) => (pv.set(x, h.pos.y + 0.9, z).project(S.E.camera), pv.z < 1 && Math.abs(pv.x) < 0.86);
  gs.forEach((g) => g.face(null));
  return S.every(() => {
    camR.setFromMatrixColumn(S.E.camera.matrixWorld, 0);
    camR.y = 0;
    camR.normalize();
    S.E.camera.getWorldDirection(camF); // (along the ground, away from the eye)
    camF.y = 0;
    if (camF.lengthSq() < 1e-6) camF.set(-camR.z, 0, camR.x); // (looking straight down: the picture's up)
    camF.normalize();
    gs.forEach((g, i) => {
      const s = i === 0 ? -1 : 1;
      // (beside him and a little behind, so his face stays clear; on the walk: else further behind, then behind him;
      // with `away`, beside him and a little beyond him from the eye)
      const bx = away != null ? camF.x : -Math.sin(h.facing ?? 0), bz = away != null ? camF.z : -Math.cos(h.facing ?? 0);
      // (on a tall screen the slice is narrow and the nearer, wider spots fall outside it: the guide fell back to half a
      // metre and stood in him, "pushed into the right parent"; there they go further beyond him first, keeping a
      // figure's width of air; the lead after r09 quick look 4)
      const tall = innerHeight > innerWidth;
      const steps = away != null
        ? tall
          ? [[side, away + 0.5 * i], [side, away + 1.0 + 0.5 * i], [side * 0.85, away + 1.6 + 0.5 * i], [side * 0.75, away + 2.2 + 0.5 * i]]
          : [[side, away + 0.5 * i], [side * 0.7, away + 0.4 + 0.5 * i], [0.5, away + 0.9 + 0.5 * i]]
        : [[side, 0.4], [side * 0.6, 1.0], [0.45, 1.4]];
      let tx = null, tz = null;
      for (const [k, back] of steps) {
        const x = h.pos.x + camR.x * s * k + bx * back, z = h.pos.z + camR.z * s * k + bz * back;
        // (and inside the window: a guide waiting at the frame's edge was cut by it; cast-r20)
        if ((!nav || nav.locate(x, z, h.pos.y)) && inView(x, z)) {
          (tx = x), (tz = z);
          break;
        }
      }
      // (no room on his side (at the walk's edge): any spot on the walk a step from him, never on top of him)
      if (tx == null) {
        const other = gs[1 - i]?.pos;
        for (let a = 0; a < 12 && tx == null; a++) {
          const ang = (a / 12) * Math.PI * 2, x = h.pos.x + Math.sin(ang) * 1.2, z = h.pos.z + Math.cos(ang) * 1.2;
          if (away != null && (x - h.pos.x) * camF.x + (z - h.pos.z) * camF.z < 0.3) continue; // (never nearer the eye)
          if (nav.locate(x, z, h.pos.y) && (!other || Math.hypot(x - other.x, z - other.z) > 0.8)) (tx = x), (tz = z);
        }
        if (tx == null) return;
      }
      const d = Math.hypot(tx - g.pos.x, tz - g.pos.z);
      // (ahead of him they must keep up with his run (3 m/s): left behind, they walked between him and us)
      if (away != null && d > 0.5) g.walkTo({ x: tx, z: tz }, { speed: d > 1.2 ? 3.5 : Math.max(1.0, Math.min(2.6, d * 2)), run: d > 1.2 });
      else if (d > 0.5) g.walkTo({ x: tx, z: tz }, { speed: d > 3 ? 2.6 : Math.max(1.0, Math.min(2.4, d * 1.4)), run: d > 3 });
      else if (!g.moving) g.face('hero');
    });
  });
}

/** Torches on the test ground (a post with a flame and a warm ring on the ground); returns their lights. */
export function torches(S, names, { rings = true } = {}) {
  const out = [];
  for (const n of names) {
    const m = S.mark(n);
    const g = new THREE.Group();
    g.name = 'torch_' + n;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.8, 8), new THREE.MeshStandardMaterial({ color: 0x4a3a2c, roughness: 1, name: 'wood' }));
    post.position.y = 0.9;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.36, 10), new THREE.MeshBasicMaterial({ color: 0xffc56a }));
    flame.position.y = 1.95;
    const ring = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshBasicMaterial({ color: 0xffcf8a, transparent: true, opacity: 0.22, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.03;
    g.add(post, flame);
    if (rings) g.add(ring);
    g.position.set(m.x, m.y ?? 0, m.z);
    S.ch.scene.add(g);
    out.push({ name: n, x: m.x, z: m.z, flame });
  }
  return out;
}

/** The chasers session's sleepers in a scene, if its drop-in (sleepers/chase.js) is there; else null. */
export async function chase(S, o) {
  const have = await fetch('src/sleepers/', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.text() : ''))
    .catch(() => '');
  if (!have.includes('href="chase.js"')) {
    console.info(`story: ${S.def.name} has no sleepers yet (waiting for sleepers/chase.js from the chasers session)`);
    return null;
  }
  // the scene's own file when it stands in its place (its lights and sleeper marks); on the test ground, the lists
  const mod = await import('../sleepers/chase.js');
  // in its place: the scene's own file, with its name (the chasers' TUNE.scenes holds each scene's feel: which lamps
  // give safe light); on the test ground, the lists given here
  const src = S.ch.ground ? { lights: o.lights || [], sleepers: o.sleepers || [], bottles: o.bottles || [], road: o.road || [] } : S.ch.info;
  const opts = { jump: S.jump, scene: S.ch.placeName ?? S.def.name };
  if (o.set) opts.set = o.set;
  if (o.bottleSet) opts.bottles = o.bottleSet;
  if (o.spawn) opts.spawn = o.spawn;
  const c = await mod.makeChase(S.E, S.ch, src, opts);
  S.obj.chase = c; // (for the bot's report: his energy and sleeps when stuck)
  c.enter();
  // the energy measure under the gold line (the chasers session draws its fill; its place is the HUD's)
  const row = document.getElementById('pl-heart');
  const bar = c.hud?.energyEl;
  if (row && bar) {
    Object.assign(bar.style, { position: 'absolute', left: '0', right: '0', top: '100%', marginTop: '7px', width: 'auto', transform: 'none', bottom: 'auto' });
    row.appendChild(bar);
  }
  S.every((dt) => c.update(dt));
  S.onLeave(() => c.leave());
  return c;
}

/** A small bundle, the stand-in of a thing (the load, a jar): cloth with a gold ring. */
export function bundle(color = 0x9a8f7c) {
  const g = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color, roughness: 1, name: 'cloth' });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.5, metalness: 0.3, name: 'gold' });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.3), cloth);
  b.position.y = 0.25;
  const k = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 16), gold);
  k.position.set(0, 0.52, 0);
  k.rotation.x = Math.PI / 2;
  g.add(b, k);
  g.traverse((o) => o.isMesh && (o.castShadow = true));
  return g;
}

/** He carries the load on his back (from the hall on; a resume gives it back). */
export function carryLoad(S) {
  const h = S.E.hero;
  if (h.worn?.load) return null; // (the character session's load, on his back already)
  let b = h.root.getObjectByName('thing_load');
  if (!b) {
    b = bundle();
    b.name = 'thing_load';
    h.root.add(b);
  }
  b.position.set(0, h.height * 0.42, -0.22);
  b.scale.setScalar(0.62);
  // the real one when its file is there: the stand-in goes
  wear(S.E, 'load').then((ok) => ok && b.removeFromParent());
  return b;
}

/** A stone, a jar, a boat: a plain shape for the test ground. */
export function stone(S, mark, { w = 0.5, h = 0.9, d = 0.4, color = 0x7d776c, name = 'stone' } = {}) {
  const m = S.mark(mark);
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 1, name: 'stone' }));
  o.name = name;
  o.position.set(m.x, (m.y ?? 0) + h / 2, m.z);
  o.castShadow = o.receiveShadow = true;
  S.ch.scene.add(o);
  return o;
}

/* a point over his head, carried with him: a word for something he does to himself (let go, bow, wake) sits there,
   never on his figure (the lead's rule for words) */
export function overHead(S) {
  const h = S.E.hero;
  let p = h.root.getObjectByName('over-head');
  if (!p) {
    p = new THREE.Object3D();
    p.name = 'over-head';
    p.position.set(0, h.height * 1.3, 0);
    h.root.add(p);
  }
  return p;
}

/** A word of where to go next, laid at a point of the picture (a world point, or a figure's head) for a few seconds,
 * kept inside the window: after he speaks to someone something always follows at once (the lead, 12-14: nothing a
 * player does ends in silence). `at`: { x, y, z } or an Object3D (its head: userData.tall). */
export function pointOn(S, at, word, sec = 3.5) {
  const E = S.E, v = new THREE.Vector3();
  const spot = () => {
    if (at?.isObject3D) at.getWorldPosition(v), (v.y += (at.userData?.tall ?? 1.7) + 0.15);
    else v.set(at.x, at.y ?? 1.2, at.z);
    v.project(E.camera);
    if (v.z > 1) return null;
    return [Math.max(70, Math.min(innerWidth - 70, (v.x * 0.5 + 0.5) * innerWidth)), Math.max(90, Math.min(innerHeight - 210, (-v.y * 0.5 + 0.5) * innerHeight))];
  };
  const p = spot();
  if (!p) return null;
  const m = E.ui.mark?.(word, { x: p[0], y: p[1], kind: 'task', key: false, inSec: 0.4 });
  // (over a figure, the word goes with it: left where the guide stood, "a ghost of the word 'follow' is still
  // faintly visible in the clouds", r09 quick look)
  const stop = at?.isObject3D && m ? S.every?.(() => { const q = spot(); if (q) m.at(q[0], q[1]); }) : null;
  S.wait(sec).then(() => m?.fade?.(0.8)).then(() => stop?.());
  S.onLeave?.(() => (stop?.(), m?.remove?.()));
  return m;
}
