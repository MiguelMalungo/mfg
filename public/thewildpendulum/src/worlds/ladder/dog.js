/*
 * World 6, The Ladder, third life: a dog.
 *
 * At last you run. It is dusk and you see little colour, but the dark is not dark to you. Scent hangs in the air
 * as gold ribbons: the fresher, the brighter. Sounds spread over the ground as rings: your pack calls from far up
 * the valley, and when you call (click) they answer. They are three ember lights in the distance. Follow the
 * scent and the calls, find them, and run with them.
 * No words here.
 */
import * as THREE from 'three/webgpu';
import { uniform, vec2, float, uv, normalWorldGeometry, normalWorld, positionWorld, cameraPosition, max, mix, smoothstep, exp, pow, dot, length, sin, normalize } from 'three/tsl';
import { COL, PI, ease, clamp01, fineLine, leaveLayers } from '../../lib/look.js';

const TAU = 2 * PI;

export function makeDog(E, place) {
  const { player, state } = E;
  const pu = place.u;
  const scene = new THREE.Scene();
  const START = new THREE.Vector3(5, 0, 6);
  const u = {
    t: uniform(0),
    callA: uniform(new THREE.Vector4(0, 0, -1, 0)), // the pack's call: x, z, how far it has spread, how strong
    callB: uniform(new THREE.Vector4(0, 0, -1, 0)), // yours
    pack: Array.from({ length: 3 }, () => uniform(new THREE.Vector3())), // x, z, brightness
  };
  scene.backgroundNode = place.skyAt(normalWorldGeometry);

  /* ───────── the ground: sounds as rings spreading over it, and the pack's small light ───────── */
  place.addGround(scene, (lit, p) => {
    let col = lit.mul(place.rockShade(p));
    const rings = (c) => {
      const d = length(p.xz.sub(c.xy)).sub(c.z);
      const line = fineLine(d.div(2.6), 0.11);
      return line.line.mul(line.dim).mul(smoothstep(-11, -8, d)).mul(smoothstep(0.6, -0.4, d)).mul(c.w).mul(exp(c.z.mul(-1 / 300)));
    };
    col = mix(col, COL.lit.mul(1.1), max(rings(u.callA), rings(u.callB)).mul(0.85));
    for (const L of u.pack) {
      const r = length(p.xz.sub(L.xy));
      col = col.add(COL.emberLit.mul(exp(r.mul(r).mul(-0.45))).mul(L.z).mul(1.1));
    }
    return col;
  });
  place.addRocks(scene);
  const mist = place.addMist(scene);

  /* ───────── scent: ribbons of gold hanging in the air along a trail ───────── */
  let sd = 77;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const TRAIL = [[5, 6]];
  for (let i = 1; i <= 15; i++) TRAIL.push([5 + 24 * Math.sin(i * 0.55) + rnd() * 9 + i * 3.5, 6 - i * 23 + rnd() * 5]);
  const END = new THREE.Vector3(TRAIL[15][0], 0, TRAIL[15][1]);
  /** A scent: a thin sleeve of gold lines hanging in the air along a trail (seen from any side, also along it). */
  const scent = (pts, fresh0, fresh1) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z], i) => new THREE.Vector3(x, 0.42 + 0.1 * Math.sin(i * 1.9) + 0.05 * Math.sin(i * 4.3), z)));
    const dist = curve.getLength();
    const g = new THREE.TubeGeometry(curve, Math.round(dist / 0.8), 0.17, 10, false);
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const along = uv().x.mul(dist);
    const round = uv().y;
    const flow = fineLine(round.mul(5).add(sin(along.mul(0.7).sub(u.t.mul(0.8))).mul(0.6)), 0.2);
    const fresh = mix(float(fresh0), float(fresh1), uv().x);
    const near = smoothstep(80, 16, length(positionWorld.sub(cameraPosition))).mul(smoothstep(0.7, 2.6, length(positionWorld.sub(cameraPosition))));
    const ends = smoothstep(0, 4, along).mul(smoothstep(dist, dist - 4, along));
    m.colorNode = COL.glow.mul(1.4);
    m.opacityNode = flow.line.mul(flow.dim).mul(0.85).add(0.035).mul(fresh).mul(near).mul(ends);
    m.fog = false;
    if (E.Q.full) leaveLayers(m);
    const mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  scent(TRAIL, 0.4, 1);
  // an older trail that leads off and thins to nothing
  scent([[TRAIL[4][0], TRAIL[4][1]], [TRAIL[4][0] + 28, TRAIL[4][1] - 6], [TRAIL[4][0] + 60, TRAIL[4][1] + 14], [TRAIL[4][0] + 96, TRAIL[4][1] + 4]], 0.3, 0.02);

  // the pack: three ember lights
  const packMat = new THREE.MeshBasicNodeMaterial();
  {
    const V = normalize(cameraPosition.sub(positionWorld));
    packMat.colorNode = mix(COL.emberLit, COL.glow, 0.5).mul(3.4).mul(float(1).sub(pow(float(1).sub(max(dot(normalWorld, V), 0)), 2).mul(0.5)));
    packMat.fog = false;
  }
  const pack = [0, 1, 2].map((i) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), packMat);
    scene.add(mesh);
    return { mesh, x: 0, z: 0, i, flare: 0 };
  });

  const s = { t: 0, h: 0.795, yr: 0.14, phase: 'seek', pt: 0, nextCall: 6, callA: -1, callB: -1, answer: -1, left: false, ran: 0 };
  const world = {
    name: 'ladder3',
    title: 'The Ladder: a dog',
    scene,
    spawn: [START.x - 1.7, START.z + 2.5, -0.6, 0.0], // a few steps short of where the scent begins, looking along it
    post: { bloom: [0.5, 0.6, 0.75], exposure: 1.0, bokeh: 0.03, grain: 0.2, ao: 0.5, range: 200, rangeK: 3 },
    arrive: { h: 0, dur: 0.1 },
    eye: 0.55,
    walk: { speed: 8.5, run: 13 },
    s, u, place, TRAIL, END,
    steps: 'gravel',

    enter() {
      Object.assign(s, { t: 0, h: 0.795, yr: 0.14, phase: 'seek', pt: 0, nextCall: 6, callA: -1, callB: -1, answer: -1, left: false, ran: 0 });
      pu.soft.value = 0.1;
      pu.gain.value = 1.45;
      pu.grey.value = 0.82;
      pu.trail.value = 0;
      pu.starR.value = 0.0018;
      pu.starGold.value = 0;
      pu.sunBand.value = 0;
      place.setClock(s.h, s.yr, 0);
      place.turnGroundToSun();
      pack.forEach((p) => ((p.x = END.x), (p.z = END.z), (p.flare = 0)));
    },
    leave() {
      pu.soft.value = 0;
      pu.gain.value = 1;
      pu.grey.value = 0;
    },

    update(dt) {
      s.t += dt;
      mist.update(s.t);
      s.pt += dt;
      u.t.value = s.t;
      const live = state.started;
      if (live) s.h = Math.min(0.93, s.h + dt / 900);
      place.setClock(s.h, s.yr, 0);

      // calls: the pack's from time to time, yours when you make it, and their answer
      const spread = (c, since) => c.value.set(c.value.x, c.value.y, since < 0 ? -1 : since * 62, since < 0 ? 0 : clamp01(1.2 - since / 9));
      if (live && s.phase === 'seek' && s.t > s.nextCall) {
        s.callA = 0;
        s.nextCall = s.t + 8.5;
        u.callA.value.x = pack[0].x;
        u.callA.value.y = pack[0].z;
        pack.forEach((p) => (p.flare = 1));
        E.audio?.bell(146.83, 0.3);
      }
      if (s.answer > 0 && s.t > s.answer) (s.answer = -1), (s.nextCall = s.t);
      if (s.callA >= 0) (s.callA += dt), s.callA > 10 && (s.callA = -1);
      if (s.callB >= 0) (s.callB += dt), s.callB > 10 && (s.callB = -1);
      spread(u.callA, s.callA);
      spread(u.callB, s.callB);

      // the pack: waiting where the scent ends, then running with you
      const far = Math.hypot(player.pos.x - END.x, player.pos.z - END.z);
      if (s.phase === 'seek' && far < 9) {
        s.phase = 'pack';
        s.pt = 0;
        E.audio?.bell(392, 0.7);
        setTimeout(() => E.audio?.bell(493.88, 0.6), 350);
        setTimeout(() => E.audio?.bell(587.33, 0.6), 700);
      }
      const fx = -Math.sin(player.yaw);
      const fz = -Math.cos(player.yaw);
      pack.forEach((p) => {
        let tx;
        let tz;
        if (s.phase === 'seek') {
          const a = s.t * 0.5 + p.i * 2.1;
          tx = END.x + Math.cos(a) * (2.2 + p.i);
          tz = END.z + Math.sin(a) * (2.2 + p.i);
        } else {
          // beside you and a little ahead, weaving
          const side = (p.i - 1) * 2.6 + Math.sin(s.t * 1.3 + p.i * 2) * 0.8;
          const ahead = 3.5 + 1.5 * Math.sin(s.t * 0.9 + p.i);
          tx = player.pos.x + fx * ahead - fz * side;
          tz = player.pos.z + fz * ahead + fx * side;
        }
        const k = 1 - Math.exp(-dt * (s.phase === 'seek' ? 2 : 3.2));
        p.x += (tx - p.x) * k;
        p.z += (tz - p.z) * k;
        p.flare = Math.max(0, p.flare - dt * 0.5);
        p.mesh.position.set(p.x, 0.42 + 0.08 * Math.sin(s.t * 6 + p.i * 2), p.z);
        p.mesh.scale.setScalar(1 + 1.6 * p.flare);
        u.pack[p.i].value.set(p.x, p.z, 0.9 + 1.5 * p.flare);
      });
      if (s.phase === 'pack') {
        s.ran += player.moved * dt;
        if ((s.ran > 150 || s.pt > 26) && !s.left) {
          s.left = true;
          if (E.worlds.ladder4) E.go('ladder4', { out: 3, in: 3.4 });
          else E.home();
        }
      }
      E.audio?.set({ air: 0.5 + 0.4 * clamp01(player.moved / 13), airHz: 260 + 500 * clamp01(player.moved / 13), drone: 0.3, droneHz: 55, rest: 0 });
    },

    confine(p) {
      const far = Math.hypot(p.x, p.z + 170);
      if (far > 560) (p.x *= 560 / far), (p.z = (p.z + 170) * (560 / far) - 170);
    },
    reach: () => (s.phase === 'seek' ? 'call' : ''),
    act() {
      if (s.phase !== 'seek' || s.callB >= 0) return;
      s.callB = 0;
      u.callB.value.x = player.pos.x;
      u.callB.value.y = player.pos.z;
      E.audio?.tick(1);
      E.audio?.bell(220, 0.25);
      s.answer = s.t + 1.6; // they answer
      E.active();
    },
    focus: (eye, f) => (f.y < -0.03 ? Math.max(2, Math.min(120, eye.y / -f.y)) : 60),
    status: () => `${s.phase} far ${Math.hypot(player.pos.x - END.x, player.pos.z - END.z).toFixed(0)} ran ${s.ran.toFixed(0)} h ${s.h.toFixed(3)}`,
    /** For stills. */
    pose(what) {
      world.enter();
      if (what === 'call') (s.callA = 2.2), (u.callA.value.x = END.x), (u.callA.value.y = END.z), pack.forEach((p) => (p.flare = 0.6));
      if (what === 'pack') (s.phase = 'pack'), (s.h = 0.84), pack.forEach((p) => ((p.x = TRAIL[12][0] + 14 + (p.i - 1) * 2.4), (p.z = TRAIL[12][1] - 6 - p.i * 0.8)));
    },
  };
  world.views = [
    { name: '1-scent', at: [START.x - 1.7, START.z + 2.5, -0.6, 0.0], prep: () => world.pose() },
    { name: '2-call', at: [TRAIL[9][0] + 6, TRAIL[9][1] + 20, 0.25, 0.0], prep: () => world.pose('call') },
    { name: '3-pack', at: [TRAIL[12][0] + 14, TRAIL[12][1], 0.0, 0.02], prep: () => world.pose('pack') },
  ];
  return world;
}
