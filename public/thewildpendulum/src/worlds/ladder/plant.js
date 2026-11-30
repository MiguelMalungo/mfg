/*
 * World 6, The Ladder, second life: a plant.
 *
 * You are rooted, but now you can turn. The world is brightness and water: you see it soft. Turn toward the sun
 * as it crosses the sky and you grow: your own stems and leaves rise about you in fine gold line, and the eye
 * rises with them. Rain makes you grow faster for a while. Grown, you flower, and an ember light comes to you.
 * No words here.
 */
import * as THREE from 'three/webgpu';
import { uniform, float, normalWorldGeometry, normalWorld, positionWorld, cameraPosition, max, mix, pow, dot, normalize, mrt, vec4 } from 'three/tsl';
import { COL, PI, ease, clamp01, leaveLayers } from '../../lib/look.js';

const TAU = 2 * PI;

export function makePlant(E, place) {
  const { player, state } = E;
  const pu = place.u;
  const scene = new THREE.Scene();
  const AT = new THREE.Vector3(2.6, 0, 3.4);
  const u = { lit: uniform(0), flower: uniform(0), rain: uniform(0) };
  scene.backgroundNode = place.skyAt(normalWorldGeometry);
  place.addGround(scene, (lit, p) => lit.mul(place.rockShade(p)));
  place.addRocks(scene);
  const mist = place.addMist(scene);

  /* ───────── yourself, in fine gold line: stems that lean out and up, each with its leaves ───────── */
  const lineMat = (uni, k = 1) => {
    const m = new THREE.LineBasicNodeMaterial();
    m.colorNode = mix(COL.line, COL.glow, uni).mul(float(0.75).add(uni.mul(1.6))).mul(k);
    m.fog = false;
    // (a line has no face of its own: tell the contact-shadow pass it looks straight at you)
    if (E.Q.full) m.mrtNode = mrt({ normal: vec4(0.5, 0.5, 1, 1) });
    return m;
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  /** Builds line pieces, each with the moment (0..1) at which it is grown; returns a mesh that can be drawn up to a moment. */
  const grown = (make, mat) => {
    const segs = [];
    make((a, b, t) => segs.push([a, b, t]));
    segs.sort((p, q) => p[2] - q[2]);
    const pos = new Float32Array(segs.length * 6);
    segs.forEach(([a, b], i) => pos.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mesh = new THREE.LineSegments(geo, mat);
    mesh.frustumCulled = false;
    const times = segs.map((x) => x[2]);
    const upTo = (t) => {
      let lo = 0;
      let hi = times.length;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (times[mid] <= t) lo = mid + 1;
        else hi = mid;
      }
      geo.setDrawRange(0, lo * 2);
    };
    upTo(0);
    return { mesh, upTo };
  };
  /** A leaf: a pointed oval from `base` along `out`, drooping a little, with its midrib. */
  const leaf = (seg, base, out, len, t0, dt) => {
    const side = V(0, 1, 0).cross(out).normalize();
    const M = 14;
    const at = (s, w) => base.clone().addScaledVector(out, len * s).addScaledVector(side, w * len * 0.26 * Math.pow(Math.max(0, Math.sin(PI * Math.min(1, s))), 0.8)).add(V(0, -0.16 * len * s * s, 0));
    for (let k = 0; k < M; k++) {
      const s0 = k / M;
      const s1 = (k + 1) / M;
      const t = t0 + dt * s0;
      seg(at(s0, 1), at(s1, 1), t);
      seg(at(s0, -1), at(s1, -1), t);
      seg(at(s0, 0), at(s1, 0), t);
      if (k % 3 === 1) (seg(at(s0, 0), at(s0 + 0.09, 0.8), t), seg(at(s0, 0), at(s0 + 0.09, -0.8), t)); // veins
    }
  };
  const stemMat = lineMat(u.lit);
  const stems = [];
  for (let j = 0; j < 11; j++) {
    const a = (j / 11) * TAU + 0.3;
    const H = 1.15 + 0.75 * ((j * 7) % 5) / 4;
    const lean = 0.75 + 0.6 * ((j * 3) % 4) / 3;
    const P = (t) => V(Math.cos(a) * (0.12 + lean * t * (0.35 + 0.65 * t)) + 0.04 * Math.sin(t * 5 + j), H * t, Math.sin(a) * (0.12 + lean * t * (0.35 + 0.65 * t)) + 0.04 * Math.cos(t * 4 + j * 2));
    const g = grown((seg) => {
      const N = 48;
      for (let i = 0; i < N; i++) seg(P(i / N), P((i + 1) / N), (i / N) * 0.85);
      [0.42, 0.56, 0.68, 0.79, 0.89, 0.98].forEach((tl, n) => {
        const da = (n % 2 ? 1 : -1) * (0.9 + 0.15 * n);
        leaf(seg, P(tl), V(Math.cos(a + da), 0.35 + 0.6 * tl, Math.sin(a + da)).normalize(), H * 0.34 * (1 - tl * 0.35), tl * 0.85 + 0.03, 0.14);
      });
    }, stemMat);
    g.mesh.position.copy(AT);
    scene.add(g.mesh);
    stems.push({ ...g, start: j * 0.055 });
  }
  // the flower you open at the top: petals in gold line about the eye, and the ember at its heart is you
  const flower = grown((seg) => {
    for (let k = 0; k < 13; k++) {
      const a = (k / 13) * TAU;
      leaf(seg, V(Math.cos(a) * 0.05, 0, Math.sin(a) * 0.05), V(Math.cos(a), 0.5, Math.sin(a)).normalize(), 0.42, (k % 4) * 0.12, 0.5);
    }
  }, lineMat(u.flower, 1.25));
  scene.add(flower.mesh);

  // rain: fine pale strokes falling about you
  const RN = 260;
  const rainPos = new Float32Array(RN * 6);
  const drops = Array.from({ length: RN }, (_, i) => ({ a: i * 2.399, r: 0.6 + ((i * 37) % 100) / 100 * 7, y: ((i * 53) % 100) / 100 * 6, v: 7 + ((i * 11) % 10) * 0.4 }));
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.LineBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  rainMat.colorNode = vec4(0.62, 0.8, 0.84, 1).rgb.mul(0.55);
  rainMat.opacityNode = u.rain;
  if (E.Q.full) leaveLayers(rainMat);
  const rain = new THREE.LineSegments(rainGeo, rainMat);
  rain.frustumCulled = false;
  rain.visible = false;
  scene.add(rain);

  // the one who comes to the flower
  const bee = (() => {
    const m = new THREE.MeshBasicNodeMaterial();
    const Vd = normalize(cameraPosition.sub(positionWorld));
    m.colorNode = mix(COL.emberLit, COL.glow, 0.45).mul(3).mul(float(1).sub(pow(float(1).sub(max(dot(normalWorld, Vd), 0)), 2).mul(0.5)));
    m.fog = false;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.016, 20, 14), m);
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  })();

  const s = { t: 0, h: 0.2, yr: 0.14, day: 0, grow: 0, water: 0, rainAt: 16, raining: 0, facing: 0, slow: 0, phase: 'grow', pt: 0, left: false };
  const f = new THREE.Vector3();
  const beeFrom = new THREE.Vector3();
  const world = {
    name: 'ladder2',
    title: 'The Ladder: a plant',
    scene,
    spawn: [AT.x, AT.z, 2.2, 0.35],
    post: { bloom: [0.55, 0.6, 0.78], exposure: 1.0, bokeh: 0.0, grain: 0.18, ao: 0.4, range: 300, rangeK: 3 },
    arrive: { h: 0, dur: 0.1 },
    eye: 0.2,
    s, u, place,

    enter() {
      Object.assign(s, { t: 0, h: 0.2, yr: 0.14, day: 0, grow: 0, water: 0, rainAt: 16, raining: 0, facing: 0, slow: 0, phase: 'grow', pt: 0, left: false });
      pu.soft.value = 0.5;
      pu.gain.value = 1;
      pu.grey.value = 0;
      pu.trail.value = 0;
      pu.starR.value = 0.004;
      pu.starGold.value = 0;
      pu.sunBand.value = 0;
      bee.visible = false;
      place.setClock(s.h, s.yr, 0);
      place.turnGroundToSun();
    },
    leave() {
      pu.soft.value = 0;
      pu.gain.value = 1;
      pu.starR.value = 0.0016;
    },
    // rooted: you turn, you do not go
    move() {
      player.pos.set(AT.x, 0, AT.z);
      player.moved = 0;
    },

    update(dt) {
      s.t += dt;
      mist.update(s.t);
      s.pt += dt;
      const live = state.started;
      player.pitch = Math.max(-0.12, Math.min(1.35, player.pitch));
      // the hours: a day is about half a minute of light; the nights go by quickly
      const up = place.clock.e > -0.04;
      if (live) {
        s.h += (dt / 34) * (up ? 1 : 7);
        if (s.h >= 1) (s.h -= 1), s.day++;
      }
      place.setClock(s.h, s.yr, s.day);
      place.turnGroundToSun();

      // light taken: how squarely you face the sun
      f.set(-Math.sin(player.yaw) * Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw) * Math.cos(player.pitch));
      const sunUp = clamp01(place.clock.e * 5);
      const facing = Math.max(0, f.dot(place.u.sun.value)) ** 2 * sunUp;
      s.facing += (facing - s.facing) * (1 - Math.exp(-dt * 2.5));
      s.slow = facing < 0.25 && sunUp > 0.5 ? s.slow + dt : 0;
      // water: rain now and then
      if (live && s.phase === 'grow' && s.t > s.rainAt) (s.raining = 7), (s.rainAt = s.t + 30);
      s.raining = Math.max(0, s.raining - dt);
      if (s.raining > 0) s.water = Math.min(1, s.water + dt * 0.5);
      else s.water = Math.max(0, s.water - dt / 22);
      const wet = clamp01(Math.min(s.raining, 7 - s.raining) * 0.8);
      u.rain.value = wet * 0.75;
      rain.visible = wet > 0.01;
      pu.gain.value = 1 - 0.22 * wet;
      if (rain.visible) {
        drops.forEach((d, i) => {
          d.y -= d.v * dt;
          if (d.y < 0) d.y += 6;
          const x = AT.x + Math.cos(d.a) * d.r;
          const z = AT.z + Math.sin(d.a) * d.r;
          rainPos.set([x, d.y, z, x + 0.02, d.y + 0.34, z], i * 6);
        });
        rainGeo.attributes.position.needsUpdate = true;
      }

      // growing
      if (live && s.phase === 'grow') {
        s.grow = Math.min(1, s.grow + dt * (0.004 + 0.016 * s.facing * (0.6 + 0.6 * s.water)));
        if (s.grow >= 1) (s.phase = 'bloom'), (s.pt = 0), E.audio?.bell(392, 0.6);
      }
      u.lit.value = 0.25 + 0.75 * s.facing;
      for (const st of stems) st.upTo(clamp01((s.grow * 1.25 - st.start) / (1 - 0.5)));
      world.eye = 0.16 + 0.62 * ease(s.grow);

      // the flower, and the one who comes
      const b = s.phase === 'grow' ? 0 : s.pt;
      flower.mesh.position.set(AT.x, world.eye - 0.22, AT.z);
      flower.upTo(clamp01(b / 6));
      u.flower.value = 0.4 + 0.6 * clamp01(b / 6);
      if (s.phase !== 'grow') {
        if (b > 4 && !bee.visible) {
          bee.visible = true;
          beeFrom.set(AT.x + f.x * 9 + 3, world.eye + 2.4, AT.z + f.z * 9 - 2);
        }
        if (bee.visible) {
          const k = ease(clamp01((b - 4) / 7));
          bee.position.set(AT.x + f.x * 1.1, world.eye + f.y * 1.1 - 0.12 + 0.03 * Math.sin(s.t * 3), AT.z + f.z * 1.1).lerp(beeFrom, 1 - k);
          bee.position.x += 0.12 * Math.sin(s.t * 2.1) * (1 - k);
          if (b > 11 && b - dt <= 11) E.audio?.bell(493.88, 0.7);
        }
        if (b > 15 && !s.left) {
          s.left = true;
          if (E.worlds.ladder3) E.go('ladder3', { out: 3, in: 3 });
          else E.home();
        }
      }
      E.audio?.set({ air: 0.35 + 0.3 * sunUp + 0.3 * wet, airHz: 200 + 500 * s.facing + 900 * wet, drone: 0.3, droneHz: 49.0, sand: wet * 0.6, rest: 0 });
    },

    reach: () => (s.phase === 'grow' && s.slow > 5 ? 'turn to the light' : ''),
    focus: () => 30,
    status: () => `${s.phase} day ${s.day} h ${s.h.toFixed(2)} grow ${s.grow.toFixed(2)} facing ${s.facing.toFixed(2)} water ${s.water.toFixed(2)}`,
    /** For stills. */
    pose(grow, h = 0.36, bloom = 0) {
      world.enter();
      Object.assign(s, { grow, h, phase: bloom ? 'bloom' : 'grow', pt: bloom });
      place.setClock(h, s.yr, 0);
    },
    /** For stills: turned a little off the sun, as one following it would be. */
    faceSun(off = 0.3, k = 0.6) {
      const sun = place.u.sun.value;
      player.yaw = Math.atan2(-sun.x, -sun.z) + off;
      player.pitch = Math.asin(Math.max(-1, Math.min(1, sun.y))) * k;
      f.set(-Math.sin(player.yaw) * Math.cos(player.pitch), Math.sin(player.pitch), -Math.cos(player.yaw) * Math.cos(player.pitch));
      s.facing = Math.max(0, f.dot(sun)) ** 2;
    },
  };
  world.views = [
    { name: '1-seedling', at: [AT.x, AT.z, 2.2, 0.3], prep: () => world.pose(0.14, 0.3), after: () => world.faceSun(0.2, 0.8) },
    { name: '2-growing', at: [AT.x, AT.z, 2.2, 0.3], prep: () => world.pose(0.62, 0.4), after: () => world.faceSun(0.35, 0.55) },
    { name: '3-flower', at: [AT.x, AT.z, 2.2, 0.3], prep: () => world.pose(1, 0.66, 12), after: () => world.faceSun(0.25, 0.5) },
  ];
  return world;
}
