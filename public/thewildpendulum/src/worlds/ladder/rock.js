/*
 * World 6, The Ladder, first life: a rock.
 *
 * You cannot move and you barely see: warm, cold, light, dark. You lie looking up. Days pass in seconds. The sun
 * warms you, and you have one response: when a small ember light comes to you in the cold of the night, you can
 * give your warmth back (click). Each one you warm stays with you, and you see a little more.
 * Then time runs away: the days blur into one light, the sun becomes a band that rides higher and lower with the
 * seasons, and the stars turn into rings about the pole. At last you are the spirit of the place: you rise over
 * the valley and can play one small trick on a visitor, and lights gather round your rock, and leave again.
 * No words here: they come back with the fourth life.
 */
import * as THREE from 'three/webgpu';
import { uniform, float, normalWorldGeometry, normalWorld, positionWorld, cameraPosition, max, mix, smoothstep, exp, pow, dot, length, acos, normalize } from 'three/tsl';
import { COL, PI, ease, clamp01, leaveLayers } from '../../lib/look.js';
import { TXL } from './words.js';

const TAU = 2 * PI;
const NV = 5; // ember lights that can lie against you
const NG = 14; // ember lights on the plain, seen from above
const NOTES = [329.63, 392.0, 493.88, 587.33, 659.26];

export function makeRock(E, place) {
  const { player, state } = E;
  const pu = place.u;
  const scene = new THREE.Scene();
  // where a rock "looks": up, between the zenith and the pole, with north at the top
  const VC = new THREE.Vector3(0, 1, 0).add(place.POLE).normalize();
  const NORTH = new THREE.Vector3(0, 0, -1);
  const VU = NORTH.clone().addScaledVector(VC, -NORTH.dot(VC)).normalize(); // the top of the view: north
  const VR = new THREE.Vector3().crossVectors(VC, VU); // its right: west, as for anyone lying on their back
  const u = {
    vc: uniform(VC.clone()),
    warm: uniform(0), // the warmth you hold
    glow: uniform(0), // how bright you have become
    rim: uniform(1),
    vis: Array.from({ length: NV }, () => uniform(new THREE.Vector4(0, 1, 0, 0))), // each one's direction, and how bright
    lights: Array.from({ length: NG }, () => uniform(new THREE.Vector3(0, 0, 0))), // x, z, brightness
  };

  /* ───────── what a rock sees: the sky, and at the edge of it its own warmth and those who share it ───────── */
  {
    const d = normalWorldGeometry;
    const ang = acos(dot(d, u.vc).clamp(-1, 1));
    const edge = smoothstep(0.8, 1.3, ang);
    let rim = COL.emberLit.mul(edge.mul(edge)).mul(u.warm.mul(0.42).add(u.glow.mul(0.14)));
    for (const v of u.vis) {
      const a = acos(dot(d, normalize(v.xyz)).clamp(-1, 1));
      rim = rim.add(mix(COL.emberLit, COL.glow, 0.4).mul(exp(a.mul(a).mul(-90))).mul(v.w).mul(1.7)).add(COL.ember.mul(exp(a.mul(a).mul(-10))).mul(v.w).mul(0.9));
    }
    scene.backgroundNode = place.skyAt(d).add(rim.mul(u.rim));
  }
  place.addGround(scene, (lit, p) => {
    let col = lit.mul(place.rockShade(p));
    for (const L of u.lights) {
      const r = length(p.xz.sub(L.xy));
      col = col.add(COL.emberLit.mul(exp(r.mul(r).mul(-0.5))).mul(L.z).mul(1.1));
    }
    return col;
  });
  place.addRocks(scene);
  const mist = place.addMist(scene);

  // the ember lights on the plain
  const lightMat = new THREE.MeshBasicNodeMaterial();
  {
    const V = normalize(cameraPosition.sub(positionWorld));
    const rim = pow(float(1).sub(max(dot(normalWorld, V), 0)), 2);
    lightMat.colorNode = mix(COL.emberLit, COL.glow, 0.5).mul(3.2).mul(float(1).sub(rim.mul(0.5)));
    lightMat.fog = false;
  }
  const lightGeo = new THREE.SphereGeometry(0.16, 20, 14);
  const lights = Array.from({ length: NG }, () => {
    const m = new THREE.Mesh(lightGeo, lightMat);
    m.visible = false;
    scene.add(m);
    return { mesh: m, x: 0, z: 0, tx: 0, tz: 0, b: 0, tb: 0, sp: 4 };
  });
  // the trick: a little whirl of gold dust, as a few fine rings that rise and widen
  const whirl = (() => {
    const g = new THREE.Group();
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const op = uniform(0);
    m.colorNode = COL.glow.mul(1.6);
    m.opacityNode = op;
    if (E.Q.full) leaveLayers(m);
    const geo = new THREE.TorusGeometry(1, 0.018, 6, 72);
    const rings = [0, 1, 2, 3, 4].map((i) => {
      const r = new THREE.Mesh(geo, m);
      r.rotation.x = PI / 2;
      g.add(r);
      return r;
    });
    g.visible = false;
    scene.add(g);
    return { g, rings, op, t: -1 };
  })();

  /* ───────── the life ───────── */
  const s = {
    t: 0, phase: 'learn', pt: 0, h: 0.2, yr: 0.1, day: 0, dayLen: 9, blur: 0,
    W: 0, G: 0, vis: Array.from({ length: NV }, (_, i) => ({ state: 'away', k: 0, a: 0, i })), nextVisit: 0, wasNight: true,
    cam: 0, tricked: false, gather: 0, done: false,
  };
  const eyeUp = new THREE.Vector3(0, 0.5, 0);
  const eyeOver = new THREE.Vector3(-11, 21, 36);
  const lookOver = new THREE.Vector3(3, 0.5, -6);
  const qUp = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new THREE.Vector3(), VC, VU));
  const qOver = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(eyeOver, lookOver, new THREE.Vector3(0, 1, 0)));
  const dir = new THREE.Vector3();
  const visitor = lights[0];
  const baseFov = () => (innerWidth >= innerHeight ? 52 : 72);

  const rimDir = (a, out, r = 0.98) => out.copy(VC).multiplyScalar(Math.cos(r)).addScaledVector(VR, Math.sin(r) * Math.cos(a)).addScaledVector(VU, Math.sin(r) * Math.sin(a));
  const asking = () => s.vis.find((v) => v.state === 'asking');
  const nested = () => s.vis.filter((v) => v.state === 'nested').length;
  const visit = () => {
    const v = s.vis.find((x) => x.state === 'away');
    if (!v) return;
    v.state = 'coming';
    v.k = 0;
    // along the lower edge of what you see, each in its own place
    v.a = -PI / 2 + (v.i - (NV - 1) / 2) * 0.42 + (Math.random() - 0.5) * 0.1;
  };
  const give = (v) => {
    v.state = 'nested';
    v.k = 1;
    s.W = Math.max(0, s.W - 0.45);
    s.G++;
    E.audio?.bell(NOTES[(s.G - 1) % NOTES.length], 0.6);
    E.active();
  };

  const world = {
    name: 'ladder',
    title: 'The Ladder: a rock',
    scene,
    spawn: [0, 0, 0, 0],
    post: { bloom: [0.5, 0.7, 0.8], exposure: 1.0, bokeh: 0.0, grain: 0.2, ao: 0.4, range: 400, rangeK: 3 },
    arrive: { h: 0, dur: 0.1 },
    eye: 0,
    s, u, place,
    /** The traveller is near enough for your one small trick. */
    trickNow: () => s.phase === 'spirit' && !s.tricked && s.cam > 0.8 && Math.hypot(visitor.x, visitor.z) < 34,

    enter() {
      Object.assign(s, { t: 0, phase: 'learn', pt: 0, h: 0.2, yr: 0.1, day: 0, dayLen: 12, blur: 0, W: 0, G: 0, nextVisit: 0, wasNight: true, cam: 0, tricked: false, gather: 0, done: false, said: false, left: false });
      for (const v of s.vis) (v.state = 'away'), (v.k = 0);
      for (const L of lights) (L.b = L.tb = 0), (L.mesh.visible = false);
      whirl.g.visible = false;
      whirl.t = -1;
      pu.gain.value = 1;
      pu.grey.value = 0;
      pu.sunBand.value = 0;
      place.setClock(s.h, s.yr, 0);
      place.turnGroundToSun();
    },
    leave() {
      E.camera.fov = baseFov();
      E.camera.updateProjectionMatrix();
      pu.soft.value = 0;
      pu.trail.value = 0;
      pu.starR.value = 0.0016;
      pu.starGold.value = 0;
      pu.sunBand.value = 0;
    },

    // a rock goes nowhere; as the spirit of the place it rises over the valley
    move() {
      const k = ease(s.cam);
      player.pos.lerpVectors(eyeUp, eyeOver, k);
      player.yaw = 0;
      player.pitch = 0;
      player.moved = 0;
    },
    orient(camera) {
      const k = ease(s.cam);
      camera.quaternion.slerpQuaternions(qUp, qOver, k);
      const fov = 86 + (baseFov() - 86) * k;
      if (Math.abs(camera.fov - fov) > 0.01) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    },

    update(dt) {
      s.t += dt;
      mist.update(s.t);
      s.pt += dt;
      const live = state.started;
      // (the level's one line before the words go: they come back with the fourth life)
      if (live && !s.said && s.t > 1.5) (s.said = true), E.say(TXL.four, 7);

      // the hours
      if (s.phase === 'learn') s.dayLen = 12;
      else if (s.phase === 'ages') s.dayLen = Math.max(0.05, 12 * Math.exp(-s.pt * 0.36));
      else s.dayLen += (520 - s.dayLen) * (1 - Math.exp(-dt * 0.8));
      // (before the days come faster than one a second they are already one even light: nothing may flash)
      s.blur += ((s.phase === 'ages' ? clamp01((3.6 - s.dayLen) / 2.4) : 0) - s.blur) * (1 - Math.exp(-dt * (s.phase === 'ages' ? 2.6 : 0.7)));
      if (live) {
        s.h += dt / s.dayLen;
        if (s.h >= 1) (s.h -= Math.floor(s.h)), s.day++;
        if (s.phase === 'ages') s.yr = (s.yr + dt * (0.004 + 0.14 * s.blur)) % 1;
        // (as the spirit you come to rest in the gold hour of one evening, and it slowly falls to night)
        if (s.phase !== 'learn' && s.phase !== 'ages' && s.pt < 4) s.h += (0.762 - s.h) * (1 - Math.exp(-dt * 1.2));
      }
      place.setClock(s.h, s.yr, s.day, s.blur);
      if (s.phase !== 'learn' && s.phase !== 'ages') place.turnGroundToSun();
      const night = place.clock.e < -0.03;
      const sunUp = Math.max(0, place.clock.e);

      // what you can see: little, then more with each one you have warmed, and with the ages
      const seen = clamp01(0.12 * s.G + (s.phase === 'ages' ? s.pt / 34 : 0) + (s.phase === 'learn' ? 0 : 0.2));
      const k = ease(s.cam);
      pu.soft.value += (Math.max(0, 0.9 - 0.75 * seen) * (1 - k) - pu.soft.value) * (1 - Math.exp(-dt * 0.8));
      // (a star drawn out into an arc is a fine line, however little you see)
      pu.starR.value = 0.0013 + 0.0032 * pu.soft.value * (1 - clamp01(pu.trail.value / 1.6));
      // each star is drawn as the arc it turns through in a third of a second: a point, then an arc, then a ring
      pu.trail.value += ((s.phase === 'ages' ? TAU * clamp01(0.3 / s.dayLen) : 0) - pu.trail.value) * (1 - Math.exp(-dt * (s.phase === 'ages' ? 3 : 0.6)));
      pu.starGold.value = Math.min(1, pu.trail.value / 1.5);
      pu.sunBand.value = s.blur;
      u.rim.value = 1 - k;

      // warmth: the day fills you, the night draws it off
      s.W = clamp01(s.W + dt * (s.phase === 'ages' ? 0.12 : 0.26 * sunUp - (night ? 0.015 : 0)));
      u.warm.value += (s.W - u.warm.value) * (1 - Math.exp(-dt * 2));
      u.glow.value += (Math.min(1.6, s.G * 0.4) - u.glow.value) * (1 - Math.exp(-dt * 0.8));

      // those who come to you in the cold
      if (live && (s.phase === 'learn' || s.phase === 'ages')) {
        if (s.phase === 'learn' && night && !s.wasNight && !asking()) visit();
        if (s.phase === 'ages' && s.t > s.nextVisit && !asking()) (visit(), (s.nextVisit = s.t + 6.5));
        // (one you did not warm stays until the sun has done it)
        if (s.phase === 'learn' && place.clock.e > 0.2) for (const v of s.vis) if (v.state === 'asking' || v.state === 'coming') v.state = 'leaving';
      }
      s.wasNight = night;
      for (const v of s.vis) {
        if (v.state === 'coming') {
          v.k = Math.min(1, v.k + dt / 1.6);
          if (v.k >= 1) (v.state = 'asking'), (v.t0 = s.t);
        } else if (v.state === 'asking' && s.phase === 'ages' && s.t - v.t0 > 5.5) v.state = 'leaving';
        else if (v.state === 'leaving') {
          v.k = Math.max(0, v.k - dt / 2);
          if (v.k <= 0) v.state = 'away';
        }
        const b = v.state === 'nested' ? 0.75 + 0.2 * Math.sin(s.t * 1.3 + v.i * 2.1) : v.state === 'asking' ? 0.42 + 0.2 * Math.sin(s.t * 3.2) : 0.5 * ease(v.k);
        const uv = u.vis[v.i].value;
        rimDir(v.a, dir, v.state === 'nested' ? 0.9 : 1.32 - 0.36 * ease(v.k));
        uv.set(dir.x, dir.y, dir.z, v.state === 'away' ? 0 : b);
      }

      // the life's course
      if (live && s.phase === 'learn' && ((s.G >= 2 && !night && s.day >= 2) || s.day >= 4)) (s.phase = 'ages'), (s.pt = 0), (s.nextVisit = s.t + 5);
      else if (s.phase === 'ages' && s.pt > 34) {
        s.phase = 'spirit';
        s.pt = 0;
        for (const v of s.vis) if (v.state !== 'nested') v.state = v.k > 0 ? 'leaving' : 'away';
        // those you warmed lie about your rock; and far off, someone is coming up the valley
        const n = Math.max(2, s.G);
        lights.forEach((L, i) => {
          L.b = L.tb = 0;
          if (i >= 1 && i <= n) {
            const a = i * 2.4;
            L.x = L.tx = Math.cos(a) * 1.7;
            L.z = L.tz = Math.sin(a) * 1.7;
            L.tb = 0.8;
          }
        });
        Object.assign(visitor, { x: 74, z: -58, tx: 7, tz: -9, tb: 1, sp: 5.2 });
      }
      if (s.phase === 'spirit' || s.phase === 'gathered') {
        s.cam = Math.min(1, s.cam + dt / 9);
        const far = Math.hypot(visitor.x, visitor.z);
        if (s.phase === 'spirit' && !s.tricked && far < 13 && Math.hypot(visitor.x - visitor.tx, visitor.z - visitor.tz) < 0.5) Object.assign(visitor, { tx: -70, tz: 44 }); // it walks on by
        if (s.phase === 'spirit' && (s.pt > 44 || (far > 60 && s.pt > 20))) s.done = true;
        if (s.phase === 'gathered') {
          s.gather += dt;
          if (s.callAt && s.t > s.callAt) (s.callAt = 0), world.gatherNow();
          if (s.gather > 17 && s.gather - dt <= 17) lights.forEach((L, i) => {
            // they leave again, each its own way; your own few stay a little longer
            const a = i * 1.9 + 0.4;
            Object.assign(L, { tx: Math.cos(a) * 130, tz: Math.sin(a) * 130, tb: 0, sp: 6 + (i % 3) });
          });
          if (s.gather > 25) s.done = true;
        }
      }
      for (const L of lights) {
        const dx = L.tx - L.x;
        const dz = L.tz - L.z;
        const dl = Math.hypot(dx, dz);
        if (dl > 0.01) {
          const st = Math.min(dl, L.sp * dt);
          L.x += (dx / dl) * st;
          L.z += (dz / dl) * st;
        }
        L.b += (L.tb - L.b) * (1 - Math.exp(-dt * 1.2));
      }
      lights.forEach((L, i) => {
        const pulse = s.phase === 'gathered' ? 0.8 + 0.25 * Math.sin(s.t * 2.2) : 0.85 + 0.15 * Math.sin(s.t * 1.7 + i);
        L.mesh.visible = L.b > 0.02 && s.cam > 0.02;
        L.mesh.position.set(L.x, 0.3, L.z);
        L.mesh.scale.setScalar(0.6 + 0.6 * L.b);
        u.lights[i].value.set(L.x, L.z, L.b * pulse * ease(s.cam));
      });
      if (whirl.t >= 0) {
        whirl.t += dt;
        const w = whirl.t / 3.2;
        whirl.g.visible = w < 1;
        whirl.op.value = Math.sin(Math.min(1, w) * PI) * 0.9;
        whirl.rings.forEach((r, i) => {
          const q = clamp01(w * 1.5 - i * 0.12);
          r.position.y = 0.2 + q * (2.2 + i * 0.5);
          r.scale.setScalar(0.25 + q * (0.9 + i * 0.25));
          r.rotation.z = s.t * (2 + i);
        });
      }
      if (s.done && !s.left) {
        s.left = true;
        if (E.worlds.ladder2) E.go('ladder2', { out: 3.2, in: 3 }).then(() => (s.left = false));
        else E.home().then(() => (s.left = false));
      }

      const dayK = clamp01(sunUp * 4);
      E.audio?.set({ air: 0.3 + 0.35 * dayK, airHz: 140 + 260 * dayK, drone: 0.35 + 0.2 * s.blur, droneHz: 41.2, whirr: s.blur * 0.25, whirrHz: 240, rest: 0 });
    },

    reach() {
      if ((s.phase === 'learn' || s.phase === 'ages') && asking()) return s.W > 0.12 ? 'give your warmth' : '';
      if (world.trickNow()) return 'play a trick';
      return '';
    },
    act() {
      const v = asking();
      if ((s.phase === 'learn' || s.phase === 'ages') && v && s.W > 0.12) return void give(v);
      if (world.trickNow()) {
        // a whirl of gold dust in its path: it stops, and others come to see
        s.tricked = true;
        s.phase = 'gathered';
        s.gather = 0;
        whirl.g.position.set(visitor.x - 1.2, 0, visitor.z + 0.8);
        whirl.t = 0;
        Object.assign(visitor, { tx: visitor.x, tz: visitor.z, tb: 1.6 });
        E.audio?.bell(NOTES[2], 0.8);
        s.callAt = s.t + 2.6;
      }
    },
    /** After the trick: the visitor comes to your rock, and others from all round the valley. */
    gatherNow() {
      Object.assign(visitor, { tx: 4.4, tz: -1.5, tb: 1.2, sp: 3 });
      lights.forEach((L, i) => {
        if (i === 0) return;
        const a = (i / (NG - 1)) * TAU + 0.5;
        if (L.b < 0.05) Object.assign(L, { x: Math.cos(a * 1.7) * (80 + 9 * i), z: Math.sin(a * 1.7) * (80 + 9 * i) });
        Object.assign(L, { tx: Math.cos(a) * 4.6, tz: Math.sin(a) * 4.6, tb: 1, sp: 9 + (i % 4) * 2 });
      });
    },
    focus: () => 60,
    status: () => `${s.phase} day ${s.day} h ${s.h.toFixed(2)} W ${s.W.toFixed(2)} G ${s.G} soft ${pu.soft.value.toFixed(2)} trail ${pu.trail.value.toFixed(2)} cam ${s.cam.toFixed(2)}`,
    /** For stills: a moment of the life. */
    pose(what) {
      world.enter();
      if (what === 'day') Object.assign(s, { h: 0.42, W: 0.7, G: 1 });
      if (what === 'night') (Object.assign(s, { h: 0.93, W: 0.6, G: 1, wasNight: true }), (s.vis[2].state = 'asking'), (s.vis[2].k = 1), (s.vis[2].a = -PI / 2), (s.vis[1].state = 'nested'), (s.vis[1].a = -PI / 2 - 0.5));
      if (what === 'rings') Object.assign(s, { phase: 'ages', pt: 30, G: 3, h: 0.9, day: 400 });
      if (what === 'spirit') Object.assign(s, { phase: 'spirit', pt: 12, cam: 1, G: 3, h: 0.764 });
      if (what === 'gathered') Object.assign(s, { phase: 'gathered', pt: 20, cam: 1, G: 3, tricked: true, gather: 9, h: 0.83 });
      // (a still has no time in it: what would have eased into place is put there)
      pu.soft.value = Math.max(0, 0.9 - 0.75 * Math.min(1, 0.12 * s.G));
      pu.trail.value = 0;
      u.warm.value = s.W;
      u.glow.value = Math.min(1.6, s.G * 0.4);
      s.blur = 0;
      if (what === 'rings') (pu.trail.value = TAU), (s.blur = 1), (pu.soft.value = 0.22);
      if (what === 'spirit' || what === 'gathered') {
        pu.soft.value = 0;
        lights.forEach((L, i) => {
          const a = (i / (NG - 1)) * TAU + 0.5;
          const r = what === 'gathered' ? 4.6 : i <= 3 ? 1.7 : 0;
          Object.assign(L, { x: Math.cos(a) * r, z: Math.sin(a) * r, tx: Math.cos(a) * r, tz: Math.sin(a) * r, b: r ? 1 : 0, tb: r ? 1 : 0 });
        });
        if (what === 'spirit') Object.assign(visitor, { x: 22, z: -17, tx: 22, tz: -17, b: 1, tb: 1 });
      }
    },
  };
  world.views = [
    { name: '1-rock-day', at: [0, 0, 0, 0], prep: () => world.pose('day') },
    { name: '2-rock-night', at: [0, 0, 0, 0], prep: () => world.pose('night') },
    { name: '3-rock-rings', at: [0, 0, 0, 0], prep: () => world.pose('rings') },
    { name: '4-spirit', at: [0, 0, 0, 0], prep: () => world.pose('spirit') },
    { name: '5-gathered', at: [0, 0, 0, 0], prep: () => world.pose('gathered') },
  ];
  return world;
}
