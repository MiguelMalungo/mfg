/*
 * World 5, its far side: the beach. Short 6, step 3: "Close your eyes. Be at the beach."
 * Target picture: the owner's reference 08 (refs/look/frames/08-mirror-ellipsoids-*.jpg): a dry plain under a
 * clear sky, and great mirror drops hanging over it on threads.
 *
 * You come here through the hatch at the top of the stair in the block (worlds/block.js): between two seconds.
 * Here nothing moves: the drops hang. Out on the plain is a dial drawn in the ground, and over its middle an ember:
 * the part of you that watches, where it went while the watch kept time. Walk to it and you are back.
 *
 * The sky and what the mirrors show are worked out in the shader. The ground is one picture of a stone field,
 * made and lit in Blender (blender/build_beach_ground.py -> assets/beach/ground.jpg) and laid over the plain.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, float, positionWorld, positionLocal, normalWorld, normalWorldGeometry, cameraPosition, positionView,
  max, mix, smoothstep, exp, pow, dot, length, normalize, fract, abs, atan, reflect, step, texture, mrt, vec4,
  fog, mx_noise_float,
} from 'three/tsl';
import { C, COL, PI, fineLine } from '../lib/look.js';
import { TX } from '../texts.js';
import { clouds, makeMist } from '../lib/air.js';

const DEG = PI / 180;
/** The sun stands low behind you as you arrive, a little to the right: the drops show it to you. */
const SUN = new THREE.Vector3(0.36, 0.3, 0.9).normalize(); // (the ground picture is lit from the same side)
/** Where you arrive, and the eye there: the drops are hung to be seen from here as the picture shows them. */
const ARRIVE = [6, 46, 0.2, 0.363];
const EYE0 = new THREE.Vector3(ARRIVE[0], 1.6, ARRIVE[1]);
const DIAL = new THREE.Vector3(3, 0, 8);
/**
 * The drops: where each hangs and its three half-widths [long, thin, across]. They are oval mirrors, not balls.
 * `seen`: [the angle of its long axis on the screen from where you arrive, how much more than "just so" its face
 * leans back]: "just so" is the lean at which the middle of its face shows you the horizon, so that it holds sky
 * above and ground below, as in the picture. `rot` for the far ones, which the picture does not show.
 */
const DROPS = [
  { c: [-29, 63, -34], r: [30, 9.5, 17], seen: [121.5 * DEG, -3 * DEG] },
  { c: [18, 71, -87], r: [16.5, 6.2, 13], seen: [8 * DEG, -1 * DEG] },
  { c: [-520, 90, -260], r: [40, 13, 24], rot: [1.0, 0.5, 0.25] },
  { c: [260, 64, -520], r: [30, 10, 20], rot: [1.15, -0.4, -0.2] },
  { c: [430, 120, -800], r: [48, 15, 30], rot: [1.05, 0.1, 0.5] },
];
function turnSeenFrom(eye, c, roll, lean) {
  const v = eye.clone().sub(c).normalize();
  const right = new THREE.Vector3(0, 1, 0).cross(v).normalize();
  const up = v.clone().cross(right);
  const tilt = Math.asin(-v.y) / 2 + lean;
  const thin = v.clone().multiplyScalar(Math.cos(tilt)).add(up.clone().multiplyScalar(Math.sin(tilt))).normalize();
  const long = right.multiplyScalar(Math.cos(roll)).add(up.multiplyScalar(Math.sin(roll)));
  long.addScaledVector(thin, -long.dot(thin)).normalize();
  const across = new THREE.Vector3().crossVectors(long, thin);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(long, thin, across));
}

export default async function makeBeach(E) {
  const { player, rest, state } = E;
  const scene = new THREE.Scene();
  const u = { restC: uniform(new THREE.Vector2()), restR: uniform(0), restAmt: uniform(0), restPhase: uniform(0), ember: uniform(1), t: uniform(0) };
  const sun = uniform(SUN);
  const n2 = (v) => mx_noise_float(v).mul(0.5).add(0.5);
  // the picture's own measured colours (refs/look/palette.json, 08)
  const ZENITH = C('#0F6079');
  const MID = C('#4C8EA1');
  const LOW = C('#8DACAA');
  const HAZE = C('#C6C0A2');
  const SEA = C('#285A6C');
  const FAR = C('#A4937A');
  const SUNC = C('#FFE2B4');
  const SKYLIGHT = C('#6C97AC');
  // the ground: eight metres of stone field to a side, lit already
  const TILE = 8;
  const groundPic = await new THREE.TextureLoader().loadAsync('assets/beach/ground.jpg');
  groundPic.wrapS = groundPic.wrapT = THREE.RepeatWrapping;
  groundPic.colorSpace = THREE.SRGBColorSpace;
  groundPic.anisotropy = 16;

  /* ───────── sky, plain, and what a mirror shows of them ───────── */
  const skyAt = (d) => {
    const t = d.y.max(0);
    let base = mix(mix(LOW, MID, smoothstep(0.06, 0.3, t)), ZENITH, smoothstep(0.22, 0.8, t));
    base = mix(HAZE, base, smoothstep(0.0, 0.13, t));
    // cloud, banked low all round the horizon and thinning to clear sky overhead; the low sun warms its lit side
    // (lib/air.js; the owner asked for this kind of air in every world, 2026-11-28)
    const cl = clouds(normalize(vec3(d.x, t, d.z)), u.t, sun, { scale: 3.3, bend: 0.45, low: -0.02, high: 0.6 });
    const band = smoothstep(0.015, 0.09, t).mul(float(1).sub(smoothstep(0.14, 0.6, t)).mul(0.9).add(0.1));
    const body = cl.cloud.mul(band);
    // the sun, low, and the brightness about it
    const s = max(dot(d, sun), 0);
    const about = pow(s, 4).mul(0.22).add(pow(s, 40).mul(0.45)).add(pow(s, 500).mul(1.6)).add(pow(s, 9000).mul(30));
    const cloudCol = mix(C('#6C96A6'), C('#F4E9D4'), cl.lit.mul(0.75).add(0.25)).add(SUNC.mul(pow(s, 6)).mul(cl.thin).mul(0.3));
    const sky = mix(base, cloudCol, body.mul(0.7)).add(SUNC.mul(about));
    // the sea, a dark line under the haze
    return mix(SEA, sky, smoothstep(0.0075, 0.0105, t));
  };
  /**
   * The plain at a point of the ground, as the sun and the sky light it (not yet the drops' shadows). `near`:
   * laid twice at two sizes and patched together, so that the eye does not find the picture's repeat; a mirror,
   * far above, needs it only once.
   */
  const plainAt = (p, near = false) => {
    const q = p.xz;
    const uv = vec2(q.x, q.y.negate()).div(TILE);
    let pic = texture(groundPic, uv).rgb;
    if (near) {
      // where the two meet, the paler wins: stones of both lie whole there, and none shows through another
      const other = texture(groundPic, uv.mul(0.71).add(vec2(0.37, 0.61))).rgb;
      const paler = dot(other.sub(pic), vec3(0.3, 0.55, 0.15)).mul(0.4);
      pic = mix(pic, other, smoothstep(0.44, 0.56, n2(q.mul(0.055).add(11)).add(paler)));
    }
    // broad patches of lighter and darker ground, which the picture is too small to hold
    const broad = n2(q.mul(0.011)).mul(0.6).add(n2(q.mul(0.09)).mul(0.4));
    return pic.mul(broad.mul(0.5).add(1.05));
  };
  /** A ray against drop i (0: misses, 1: passes through its middle), in the drop's own squashed space. */
  const drops = DROPS.map((d) => {
    const q = d.seen ? turnSeenFrom(EYE0, new THREE.Vector3(...d.c), d.seen[0], d.seen[1]) : new THREE.Quaternion().setFromEuler(new THREE.Euler(...d.rot));
    const inv = new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q.clone().invert()));
    return { ...d, q, inv: uniform(inv), cu: uniform(new THREE.Vector3(...d.c)), ru: uniform(new THREE.Vector3(...d.r)) };
  });
  const through = (o, dir, d) => {
    const oo = d.inv.mul(o.sub(d.cu)).div(d.ru);
    const dd = d.inv.mul(dir).div(d.ru);
    const a = dot(dd, dd);
    const b = dot(oo, dd);
    const disc = b.mul(b).sub(a.mul(dot(oo, oo).sub(1)));
    return smoothstep(0, 0.22, disc.div(a)).mul(step(b, 0));
  };
  const shadeAt = (p) => {
    let s = float(1);
    for (const d of drops) s = s.mul(float(1).sub(through(p, sun, d).mul(0.8)));
    return s;
  };
  const plainLit = (p, near = false) => plainAt(p, near).mul(mix(vec3(0.4, 0.47, 0.56), vec3(1), smoothstep(0.2, 1, shadeAt(p))));
  const hazed = (col, far) => mix(col, FAR, float(1).sub(exp(far.mul(-0.0026))));
  // (for a backdrop, normalWorldGeometry is the way you look; normalWorld there is turned about)
  scene.backgroundNode = skyAt(normalWorldGeometry);
  scene.fogNode = fog(HAZE, float(1).sub(exp(positionView.z.mul(0.001))));

  // the plain
  {
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const p = positionWorld;
    // the dial drawn on the ground about the ember: rings and sixty marks
    const rel = p.xz.sub(vec2(DIAL.x, DIAL.z));
    const r = length(rel);
    const a = atan(rel.x, rel.y.negate()).div(2 * PI);
    const ringAt = (r0, w) => float(1).sub(smoothstep(w, w * 1.8, abs(r.sub(r0))));
    const mark = (n, w, r0, r1) => float(1).sub(smoothstep(w, w * 1.7, abs(fract(a.mul(n).add(0.5)).sub(0.5)).div(n).mul(2 * PI).mul(r))).mul(step(r0, r)).mul(step(r, r1));
    const fine = fineLine(r.div(0.5), 0.12);
    const dial = max(max(max(ringAt(13, 0.05), ringAt(11.4, 0.03)), max(mark(60, 0.03, 11.4, 13), mark(12, 0.06, 10.2, 13))), fine.line.mul(fine.dim).mul(0.35).mul(step(r, 13)));
    // rest: rings spreading over the ground from where you stand
    const rr = length(p.xz.sub(u.restC));
    const ring = fineLine(rr.max(0.05).log().div(Math.log(1.1)).sub(u.restPhase), 0.14);
    const pressed = ring.line.mul(ring.dim).mul(smoothstep(u.restR, u.restR.mul(0.8), rr)).mul(smoothstep(0.3, 1, rr)).mul(exp(rr.mul(-1 / 45))).mul(u.restAmt);
    // the ember's small warmth on the ground beneath it
    const glow = exp(r.mul(r).mul(-0.18)).mul(u.ember).mul(0.5);
    // (the dial and the rings are fine gold laid over the stones)
    const lit = mix(plainLit(p, true), COL.lit.mul(1.08), max(dial.mul(0.85), pressed.mul(0.6))).add(COL.emberLit.mul(glow));
    m.colorNode = hazed(lit, length(p.sub(cameraPosition)));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), m);
    ground.rotation.x = -PI / 2;
    scene.add(ground);
  }

  // the mirror drops, and what holds them: fine threads to the ground, and one thin mast each
  {
    const m = new THREE.MeshBasicNodeMaterial();
    const V = normalize(cameraPosition.sub(positionWorld));
    // polished, not perfect: the faintest swell in the skin, so that the horizon in it runs a little uneven
    const pl = positionLocal.mul(2.1);
    const swell = vec3(mx_noise_float(pl), mx_noise_float(pl.add(17.3)), mx_noise_float(pl.add(41.9)));
    const N = normalize(normalWorld.add(swell.mul(0.02)));
    const rd = reflect(V.negate(), N);
    const facing = max(dot(N, V), 0);
    const fres = pow(float(1).sub(facing), 5);
    // what it shows. Above the horizon the sky, silvered. Below it the ground the ray comes down on, which
    // polished metal gives back as gold: bright where it meets the horizon, deep and marked straight beneath.
    const tg = positionWorld.y.div(rd.y.negate().max(1e-4));
    const gp = positionWorld.add(rd.mul(tg));
    const down = rd.y.negate().max(0);
    const there = dot(hazed(plainLit(gp), tg), vec3(0.3, 0.55, 0.15));
    const round = normalize(rd.xz.add(vec2(1e-5, 0)));
    const marks = n2(vec3(round.mul(1.7), down.mul(8))).mul(0.6).add(n2(vec3(round.mul(5.5), down.mul(13).add(4))).mul(0.4));
    const gold = mix(C('#F0C272'), mix(C('#B47A24'), C('#4A2D0E'), smoothstep(0.2, 0.9, down)), smoothstep(0.0, 0.2, down));
    const groundSeen = gold.mul(there.mul(2.2).add(0.2)).mul(smoothstep(0.2, 0.75, marks).mul(0.75).add(0.5));
    const skySeen = skyAt(rd).mul(1.1);
    const brim = exp(rd.y.mul(rd.y).mul(-9)).mul(0.26).add(exp(rd.y.mul(rd.y).mul(-160)).mul(0.34)); // the bright haze where the two meet
    const picture = mix(groundSeen, skySeen, smoothstep(-0.004, 0.004, rd.y)).add(C('#FFE7BE').mul(brim));
    const rimLine = smoothstep(0.16, 0.0, facing).mul(0.28);
    m.colorNode = picture.mul(mix(float(0.95), float(1.08), fres)).mul(float(1).sub(rimLine));
    const geo = new THREE.SphereGeometry(1, 128, 80);
    const mast = new THREE.MeshBasicNodeMaterial();
    mast.colorNode = mix(C('#5A4C38'), C('#D9C598'), smoothstep(-0.3, 0.9, dot(normalWorld, sun)));
    const tv = [];
    const Y = new THREE.Vector3(0, 1, 0);
    const way = new THREE.Vector3();
    const at = new THREE.Vector3();
    const foot = new THREE.Vector3();
    const qi = new THREE.Quaternion();
    /** The point of drop d's skin that faces the way `dir` (in the world). */
    const skin = (d, dir, out) => {
      out.copy(dir).applyQuaternion(qi.copy(d.q).invert());
      out.set(out.x * d.r[0] * d.r[0], out.y * d.r[1] * d.r[1], out.z * d.r[2] * d.r[2]);
      const k = Math.sqrt(out.x * out.x / (d.r[0] * d.r[0]) + out.y * out.y / (d.r[1] * d.r[1]) + out.z * out.z / (d.r[2] * d.r[2]));
      return out.multiplyScalar(1 / k).applyQuaternion(d.q).add(way.set(...d.c));
    };
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
    for (const d of drops) {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(...d.c);
      mesh.quaternion.copy(d.q);
      mesh.scale.set(...d.r);
      scene.add(mesh);
      // eight threads from round its under side, spreading as they come down
      for (let k = 0; k < 8; k++) {
        const an = (k / 8) * 2 * PI + d.r[0] * 0.37;
        skin(d, foot.set(Math.cos(an) * 0.62, -0.78, Math.sin(an) * 0.62).normalize(), at);
        tv.push(at.x, at.y, at.z, at.x + (at.x - d.c[0]) * 0.55 + rnd() * 4, 0, at.z + (at.z - d.c[2]) * 0.55 + rnd() * 4);
      }
      // the mast, from its lowest point
      skin(d, foot.set(0, -1, 0), at);
      foot.set(at.x + at.y * 0.07, 0, at.z - at.y * 0.04);
      const len = at.distanceTo(foot);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, len, 10, 1, true), mast);
      pole.position.copy(at).add(foot).multiplyScalar(0.5);
      pole.quaternion.setFromUnitVectors(Y, way.copy(at).sub(foot).normalize());
      scene.add(pole);
    }
    const tgeo = new THREE.BufferGeometry();
    tgeo.setAttribute('position', new THREE.Float32BufferAttribute(tv, 3));
    const tm = new THREE.LineBasicNodeMaterial();
    tm.colorNode = C('#B9AF98');
    // (a line has no face of its own: tell the contact-shadow pass it looks straight at you, or it comes out black)
    if (E.Q.full) tm.mrtNode = mrt({ normal: vec4(0.5, 0.5, 1, 1) });
    scene.add(new THREE.LineSegments(tgeo, tm));
  }

  // the ember over the dial: the one who watches
  const ember = (() => {
    const m = new THREE.MeshBasicNodeMaterial();
    const V = normalize(cameraPosition.sub(positionWorld));
    const rim = pow(float(1).sub(max(dot(normalWorld, V), 0)), 2);
    const lam = max(dot(normalWorld, sun), 0);
    m.colorNode = mix(COL.ember, COL.emberLit, lam.mul(0.6).add(0.3)).mul(float(1.5).add(u.ember.mul(1.4))).mul(float(1).sub(rim.mul(0.5))).add(COL.glow.mul(pow(lam, 20)).mul(0.6));
    m.fog = false;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 32), m);
    mesh.position.set(DIAL.x, 1.3, DIAL.z);
    scene.add(mesh);
    return mesh;
  })();

  // thin mist lying on the plain in the low light (lib/air.js)
  const mist = await makeMist(E, {
    count: 44,
    light: SUN.clone().multiplyScalar(4000),
    cool: ['#7E99A0', '#E4E1D2'],
    warm: ['#B59A78', '#FFF2D8'],
    place: (i, r) => {
      const a = r(1) * 2 * PI;
      const R = 34 + r(2) * 240;
      const w = 42 + r(4) * 70;
      return { x: EYE0.x + Math.cos(a) * R, z: EYE0.z - 70 + Math.sin(a) * R, y: 1.0 + r(3) * 2.6, w, h: w * (0.06 + r(5) * 0.06), op: 0.1 + r(7) * 0.13, level: true, amp: 12, warm: 0.45 + 0.45 * r(6) };
    },
  });
  scene.add(mist.mesh);

  /* ───────── what you do here ───────── */
  const s = { t: 0, stage: 0 };
  const TXB = TX.block;
  const world = {
    name: 'beach',
    title: 'The beach',
    scene,
    spawn: ARRIVE,
    post: { bloom: [0.2, 0.5, 0.95], exposure: 0.96, bokeh: 0.04, grain: 0.16, ao: 0.6, range: 200, rangeK: 3 },
    arrive: { h: 0.0, dur: 0.1 },
    walk: { speed: 3.3, run: 6.5 },
    restReach: 60,
    s, u, DROPS, DIAL,
    steps: 'sand',

    enter() {
      s.t = 0;
      s.stage = 0;
    },

    update(dt) {
      s.t += dt;
      u.t.value = s.t;
      mist.update(s.t);
      // nothing moves here but you (and the mist, a little); the ember breathes
      u.ember.value = 0.75 + 0.25 * Math.sin(s.t * 0.9);
      ember.position.y = 1.3 + 0.05 * Math.sin(s.t * 0.6);
      u.restC.value.copy(rest.c);
      u.restR.value = rest.r;
      u.restAmt.value = rest.amt;
      u.restPhase.value = (state.t - rest.since) * 0.4;

      const far = Math.hypot(player.pos.x - DIAL.x, player.pos.z - DIAL.z);
      if (s.stage === 0 && s.t > 3 && state.started) {
        E.say(TXB.beach, 10);
        s.stage = 1;
      } else if (s.stage === 1 && far < 16) {
        E.say(TXB.kept, 11);
        s.stage = 2;
      } else if (s.stage === 2 && far < 2.4) {
        // you reach yourself, and the watch is running again
        s.stage = 3;
        E.audio?.bell(196, 0.8);
        E.note(TXB.note)
          .then(() => E.note(TXB.own.note2))
          .then(() => {
            E.save.set('block', true);
            E.home();
          });
      }
      E.audio?.set({ air: 0.9, airHz: 520, drone: 0.12, droneHz: 73.4, rest: rest.amt * 0.6 });
    },

    confine(p) {
      const far = Math.hypot(p.x, p.z);
      if (far > 520) {
        p.x *= 520 / far;
        p.z *= 520 / far;
      }
    },
    focus(eye, f) {
      return f.y < -0.03 ? Math.max(3, Math.min(200, eye.y / -f.y)) : 120;
    },
    status: () => `stage ${s.stage}`,
  };
  world.views = [
    { name: '1-drops', at: ARRIVE, fov: 56 }, // the framing of reference 08
    { name: '2-under', at: [-22, 6, 0.1, 1.0] }, // beneath the great drop: the plain in its mirror
    { name: '3-ember', at: [7, 21, 0.3, 0.02] }, // the dial in the ground and the ember over it
    { name: '4-ground', at: [18, 40, 0.9, -0.2] }, // the stones underfoot, and the sea's line
    { name: '5-far', at: [80, 110, 0.62, 0.2] },
    { name: '6-rest', at: [24, 34, 0.5, -0.16], after: () => window.__g.restNow(8) },
  ];
  return world;
}
