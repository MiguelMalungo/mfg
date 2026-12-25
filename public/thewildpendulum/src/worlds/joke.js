/*
 * World 9, The Joke: the ending. Short 10: "Why would anything make a universe?"
 *
 * 1. An empty dark. You stand on a sea so calm it cannot be seen, and your first step is the first ripple.
 * 2. A seed hangs over the water. Plant it, and a tree of gold grows, with one bough for each world you have
 *    finished. Two currents come over the sea from either side and rub where they meet; Tune moves the place
 *    where they meet, and at the tree it grows fastest.
 * 3. The great jewel returns as a pendulum across the whole sky. Take hold as it passes and you ride one slow
 *    swing up over everything you have seen; at the end of the swing, be still, and you are everywhere.
 * 4. Then two great carved faces, eyes closed, turned toward each other, and between them two hands holding a
 *    small light, all standing in the sea (the owner's reference 05). They are sculpture: modelled as clay by
 *    numbers and lit in Blender (tools/faces_sculpt.py, blender/faces_scene.py; web/BUILD.md, World 9, says how),
 *    read here with lib/statue.js. The carving is two repeating pictures laid on from three sides. On a ledge at
 *    the foot of the hands stands the cup. You drink, and it is morning in the home room.
 *
 * The owner's references for it: 05 (two faces and a held light), 07 (the first stirring under a golden sky),
 * 03 (the tree). Nothing human moves: the faces and the hands are stone.
 *
 * ?at=joke&faces starts before the faces at once.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, float, uv, positionWorld, positionLocal, normalWorld, normalWorldGeometry, cameraPosition, max, min, mix, smoothstep, exp, pow, dot,
  length, abs, atan, sin, cos, step, normalize, reflect, texture, mx_noise_float, attribute, normalLocal, modelNormalMatrix, reflector,
  Fn, If,
} from 'three/tsl';
import { C, COL, PI, ease, clamp01, fineLine, zeroLine, leaveLayers, faceTheEye } from '../lib/look.js';
import { TX } from '../texts.js';
import { loadPiece } from '../lib/statue.js';
import { clouds, makeMist, makeDiscs } from '../lib/air.js';

const TAU = 2 * PI;
const ND = 8; // the rings of your last steps
const WORLDS = ['plain', 'pond', 'descent', 'tide', 'block', 'ladder', 'receiver', 'egg']; // (the save's names for them)
const RING = 62; // how far from the tree their signs lie on the sea
const PIVOT = new THREE.Vector3(0, 348, 0); // (the jewel passes well over the tree's crown)
const ARM = 280;
const FZ = -150; // where the faces stand

export default async function makeJoke(E) {
  const { player, rest, state, tune } = E;
  const scene = new THREE.Scene();
  const u = {
    t: uniform(0),
    me: uniform(new THREE.Vector2()),
    drops: Array.from({ length: ND }, () => uniform(new THREE.Vector3(0, 0, -100))),
    seen: uniform(0), // the sea, found
    dawn: uniform(0), // the golden sky, coming
    cur: uniform(0), // the two currents
    meet: uniform(-24), // where they meet (x, metres)
    grow: uniform(0), // the tree
    signs: uniform(0), // the worlds' signs on the sea
    on: WORLDS.map(() => uniform(0)), // which you have finished
    burst: uniform(0), // everywhere at once
    burstAt: uniform(new THREE.Vector2()),
    faces: uniform(0),
    orbK: uniform(1), // the held light, breathing
    skyK: uniform(0.8),
  };
  const n2 = (v) => mx_noise_float(v).mul(0.5).add(0.5);
  const wallPic = await new THREE.TextureLoader().loadAsync('assets/chamber/wallL_albedo.jpg');
  wallPic.wrapS = wallPic.wrapT = THREE.RepeatWrapping;
  wallPic.colorSpace = THREE.SRGBColorSpace;
  wallPic.anisotropy = 16;
  const GOLD = C('#F2C98A');
  const TEALG = C('#2B8286');

  /* ───────── the sky ───────── */
  // before the faces: nothing, and then a golden dawn all round
  const skyEarly = (d) => {
    const up = d.y.max(0);
    const night = mix(C('#030B0C'), C('#010304'), smoothstep(0, 0.5, up));
    const day = mix(mix(C('#F6D7A0'), GOLD, smoothstep(0, 0.08, up)), mix(C('#3E8A8E'), C('#0B3A44'), smoothstep(0.25, 0.9, up)), smoothstep(0.03, 0.42, up));
    // the dawn comes first as a line of light along the horizon
    const line = exp(up.mul(-26)).mul(smoothstep(0, 0.35, u.dawn)).mul(float(1).sub(smoothstep(0.5, 1, u.dawn)));
    return mix(night, day, smoothstep(0.25, 1, u.dawn)).add(GOLD.mul(line).mul(0.7));
  };
  // where the gold stands behind and between the two faces: soft ovals about that middle (so wide, so tall, in radians)
  const glowAt = (dn) => {
    const ax = atan(dn.x, dn.z.negate());
    const ay = dn.y.asin().sub(0.4);
    // (falling away slowly at its rim, so that it has no edge)
    const oval = (sx, sy, dy = 0) => {
      const a = ax.div(sx), b = ay.add(dy).div(sy);
      return exp(a.mul(a).add(b.mul(b)).add(1e-4).pow(0.72).mul(-1.15));
    };
    return { glow: oval(0.28, 0.6), core: oval(0.12, 0.26, 0.14), wide: oval(0.7, 0.75) };
  };
  // Before the two faces (the owner's reference 05): cloud. Deep teal billows all round, the gold standing behind and
  // between the faces as a tall glow that the cloud half hides and whose light catches the cloud's edges.
  const skyCloud = (d) => {
    const dn = normalize(vec3(d.x, d.y.max(0), d.z));
    // (where the cloud thins toward the glow, that edge is lit)
    const { dens, cloud, lit, thin } = clouds(dn, u.t, vec3(0, 0.3, -0.954));
    const { glow, core, wide } = glowAt(dn);
    // the teal: dark where the cloud is thin, a little lighter in its body, its edges catching the glow near it
    const teal = mix(C('#0A2A31'), C('#15494F'), cloud).add(C('#3C929A').mul(lit).mul(cloud).mul(wide.mul(0.85).add(0.1)).mul(0.5)).mul(wide.mul(0.35).add(0.68));
    // the gold: bright where the cloud is thin before it, amber where it is thick
    const gold = mix(C('#CF9550'), C('#F6D69C'), thin.mul(0.85).add(lit.mul(0.25)).min(1)).add(C('#FFEFC8').mul(core).mul(thin.mul(0.6).add(0.4)).mul(0.4));
    // (between the two it goes by way of a pale sea-green haze, never through brown)
    // (and the cloud itself decides where the one gives way to the other: the rim is ragged, as cloud is)
    const g1 = glow.mul(thin.mul(0.4).add(0.6)).add(dens.mul(glow).mul(float(1).sub(glow)).mul(0.9)).clamp(0, 1);
    const haze = C('#8FBFAE').mul(g1.mul(float(1).sub(g1)).mul(1.5));
    return mix(teal, gold, smoothstep(0.1, 0.8, g1)).add(haze.mul(0.35)).mul(0.95);
  };
  // the same sky without its cloud: for what is thin and far and need not show it (it costs a twentieth)
  const skyPlain = (d) => {
    const { glow, wide } = glowAt(normalize(vec3(d.x, d.y.max(0), d.z)));
    return mix(C('#10393F').mul(wide.mul(0.35).add(0.68)), C('#E2B273'), smoothstep(0.12, 0.85, glow.mul(0.8))).mul(0.95);
  };
  // (the cloud is worked out only while the faces are there: a real branch, not a blend of both)
  // The dawn before them (the owner's reference 07): cloud banked along the horizon, dark teal with gold on the side
  // of the coming light, brighter as the dawn comes on.
  const dawnCloud = (d, base) => {
    const up = d.y.max(0);
    // (long banks, not billows: the dome is pressed flat before the cloud is laid on it. Each has a dark body of the sky's
    // own teal, and only the side toward the light under the horizon is gold: the nearer to that light, the more)
    const dn = normalize(vec3(d.x, up, d.z));
    const cl = clouds(vec3(dn.x, dn.y.mul(2.5), dn.z), u.t, vec3(0, 0.12, -0.997), { scale: 2.5, bend: 0.32, low: 0.02, high: 0.62, reach: 0.12, octaves: 6 });
    const body = cl.cloud.mul(smoothstep(0.01, 0.09, up)).mul(float(1).sub(smoothstep(0.12, 0.62, up)).mul(0.8).add(0.2)).mul(smoothstep(0.04, 0.35, u.dawn));
    const toward = max(dot(dn, vec3(0, 0.12, -0.9928)), 0).pow(2.2).mul(0.75).add(0.25);
    const edge = smoothstep(0.5, 0.98, cl.lit).mul(toward);
    const shade = mix(C('#0F3A42'), C('#4F8E86'), cl.lit.mul(0.55).add(smoothstep(0.35, 0.0, up).mul(0.45)));
    const cloudCol = mix(shade, C('#FFE2AB'), edge.mul(0.92)).mul(smoothstep(0.05, 0.6, u.dawn).mul(0.85).add(0.15));
    return mix(base, cloudCol, body.mul(0.78));
  };
  const skyAt = Fn(([d]) => {
    const col = vec3(skyEarly(d)).toVar();
    If(u.dawn.greaterThan(0.03).and(u.faces.lessThan(0.999)), () => {
      col.assign(dawnCloud(d, col));
    });
    If(u.faces.greaterThan(0.001), () => {
      col.assign(mix(col, skyCloud(d), u.faces));
    });
    return col;
  });
  scene.backgroundNode = skyAt(normalWorldGeometry);

  /* ───────── the sea ───────── */
  const SIGN = WORLDS.map((_, i) => {
    const a = (i / WORLDS.length) * TAU + 0.3;
    return [Math.cos(a) * RING, Math.sin(a) * RING];
  });
  const refl = reflector({ resolutionScale: E.Q.full ? 0.5 : 0.35 });
  refl.target.rotateX(-PI / 2);
  scene.add(refl.target);
  {
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const p = positionWorld;
    const q = p.xz;
    const far = length(p.sub(cameraPosition));
    let grad = vec2(0, 0);
    for (const dp of u.drops) {
      const rel = q.sub(dp.xy);
      const r = length(rel).add(1e-3);
      const tau = u.t.sub(dp.z);
      const x = r.sub(tau.mul(1.5));
      const env = exp(x.mul(x).mul(-0.42)).mul(exp(tau.mul(-0.2))).mul(smoothstep(0.0, 0.25, tau)).div(r.mul(0.35).add(1));
      grad = grad.add(rel.div(r).mul(cos(x.mul(7)).mul(env).mul(0.26)));
    }
    grad = grad.add(vec2(0, n2(vec2(q.x.mul(0.04), q.y.mul(1.3))).sub(0.5).mul(0.05)).mul(u.seen));
    const N = normalize(vec3(grad.x.negate(), 1, grad.y.negate()));
    const V = normalize(cameraPosition.sub(p));
    const R = reflect(V.negate(), N);
    const fres = mix(float(0.08), float(1), pow(float(1).sub(max(dot(N, V), 0)), 4));
    // (before the faces the sea holds them as a mirror would, a little shaken by its ripples)
    refl.uvNode = refl.uvNode.add(grad.mul(0.35));
    // (from the first light on it holds the cloud and the tree as well: its own plain sky only in the dark)
    let col = mix(skyEarly(normalize(vec3(R.x, abs(R.y).add(0.002), R.z))), refl.rgb, max(u.faces, smoothstep(0.05, 0.3, u.dawn))).mul(mix(fres, fres.mul(0.75).add(0.25), u.faces));
    // your own ember light, caught where the water is not flat
    col = col.add(COL.emberLit.mul(length(grad).min(0.5)).mul(exp(length(q.sub(u.me)).mul(-0.4))).mul(0.7));
    // the two currents: fine gold lines running in from either side, wavering where they meet
    const side = q.x.sub(u.meet);
    const near = exp(abs(side).mul(-1 / 26));
    const rub = exp(side.mul(side).mul(-0.06));
    const run = fineLine(q.y.div(2.2).add(sin(q.x.mul(0.11).sub(u.t.mul(0.7).mul(side.sign()))).mul(0.35)).add(n2(vec2(q.y.mul(0.9), u.t.mul(0.9))).sub(0.5).mul(rub).mul(1.6)), 0.05);
    const reach = smoothstep(180, 30, length(q));
    col = col.add(COL.lit.mul(run.line.mul(run.dim)).mul(near.mul(0.75).add(0.12)).mul(reach).mul(u.cur).mul(0.8)).add(COL.glow.mul(rub).mul(reach).mul(u.cur).mul(0.16));
    // the signs of the worlds, in a round about the tree: rings of gold, bright for those you have finished
    let signs = float(0);
    SIGN.forEach(([sx, sz], i) => {
      const rel = q.sub(vec2(sx, sz));
      const r = length(rel);
      const a = atan(rel.y, rel.x);
      const rim = max(zeroLine(r.sub(11)), zeroLine(r.sub(9.4)).mul(0.5));
      // (each has its own figure inside: so many petals, so many rings)
      const fig = fineLine(r.div(1.5).add(sin(a.mul(i + 2)).mul(0.5)), 0.06);
      signs = signs.add(max(rim, fig.line.mul(fig.dim).mul(step(r, 9.2)).mul(0.7)).mul(u.on[i].mul(0.88).add(0.12)));
    });
    col = col.add(COL.lit.mul(signs).mul(u.signs).mul(0.9));
    // everywhere at once: shells of gold running out over the whole sea
    const br = length(q.sub(u.burstAt));
    const shells = fineLine(br.max(0.1).log().div(Math.log(1.07)).sub(u.t.mul(1.6)), 0.16);
    col = col.add(COL.glow.mul(shells.line.mul(shells.dim)).mul(u.burst).mul(0.9));
    // the light under the tree
    col = col.add(GOLD.mul(exp(length(q).mul(-0.09))).mul(u.grow).mul(0.25));
    m.colorNode = col.mul(exp(far.mul(-0.00035)));
    m.userData.mirror = true; // (see ask, engine.js)
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), m);
    mesh.rotation.x = -PI / 2;
    scene.add(mesh);
  }

  // mist lying on the sea about the tree, in the dawn's light; it is gone when the faces come (lib/air.js)
  const seaMist = await makeMist(E, {
    count: 44,
    light: new THREE.Vector3(0, 60, -4000),
    cool: ['#07272C', '#56A39C'],
    warm: ['#7E5522', '#FFE1A8'],
    fade: smoothstep(0.08, 0.4, u.dawn).mul(float(1).sub(u.faces)),
    place: (i, r) => {
      const a = r(1) * TAU;
      const R = 26 + r(2) * 230;
      const w = 40 + r(4) * 70;
      return { x: Math.cos(a) * R, z: Math.sin(a) * R, y: 1.2 + r(3) * 3.4, w, h: w * (0.06 + r(5) * 0.07), op: 0.1 + r(7) * 0.15, level: true, amp: 12, warm: 0.25 + 0.6 * Math.max(0, -Math.sin(a)) };
    },
  });
  scene.add(seaMist.mesh);

  /* ───────── things drawn in fine gold line that grow ───────── */
  const lineMat = (k = 1) => {
    const m = new THREE.LineBasicNodeMaterial();
    m.colorNode = COL.glow.mul(k);
    m.fog = false;
    if (E.Q.full) faceTheEye(m);
    return m;
  };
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
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  let sd = 5;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647) * 2 - 1;

  /* ───────── the seed, and the tree: one bough for each world you have finished ───────── */
  const seed = (() => {
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const q = uv();
    const wind = fineLine(q.y.mul(26).add(q.x.mul(4)), 0.3);
    const Vd = normalize(cameraPosition.sub(positionWorld));
    const facing = max(dot(normalWorld, Vd), 0);
    m.colorNode = C('#17130A').add(COL.lit.mul(wind.line.mul(wind.dim)).mul(1.2)).add(COL.emberLit.mul(pow(facing, 3)).mul(1.6));
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 48, 32), m);
    mesh.scale.set(1, 1.3, 1);
    mesh.visible = false;
    scene.add(mesh);
    return mesh;
  })();
  let tree = null;
  const buds = [];
  const budMat = new THREE.MeshBasicNodeMaterial();
  {
    const Vd = normalize(cameraPosition.sub(positionWorld));
    budMat.colorNode = mix(COL.emberLit, COL.glow, 0.45).mul(3.2).mul(float(1).sub(pow(float(1).sub(max(dot(normalWorld, Vd), 0)), 2).mul(0.5)));
    budMat.fog = false;
  }
  const treeMat = lineMat(1.25);
  /** Builds the tree for the worlds finished (called on arriving, when that is known). */
  const buildTree = (done) => {
    if (tree) (scene.remove(tree.mesh), tree.mesh.geometry.dispose());
    buds.forEach((b) => scene.remove(b));
    buds.length = 0;
    sd = 5;
    const n = Math.max(1, done.length);
    tree = grown((seg) => {
      const curve = (pts, t0, t1, strands = 1, spread = 0) => {
        const c = new THREE.CatmullRomCurve3(pts);
        const N = 26;
        for (let k = 0; k < strands; k++) {
          const off = V3(rnd() * spread, rnd() * spread * 0.3, rnd() * spread);
          let prev = null;
          for (let i = 0; i <= N; i++) {
            const pt = c.getPoint(i / N).addScaledVector(off, Math.sin((i / N) * PI) * 0.6 + 0.4);
            if (prev) seg(prev, pt, t0 + (t1 - t0) * (i / N));
            prev = pt;
          }
        }
      };
      // the trunk: a sheaf of strands that rise turning about one another, with roots spread on the water
      for (let k = 0; k < 16; k++) {
        const a = (k / 16) * TAU;
        const tw = 1.4 + rnd() * 0.4;
        curve([V3(Math.cos(a) * 3.4, 0.05, Math.sin(a) * 3.4), V3(Math.cos(a + 0.5) * 1.2, 1.4, Math.sin(a + 0.5) * 1.2), V3(Math.cos(a + tw) * 0.6, 6, Math.sin(a + tw) * 0.6), V3(Math.cos(a + tw * 1.7) * 0.75, 12, Math.sin(a + tw * 1.7) * 0.75)], 0, 0.34);
      }
      // the boughs
      for (let b = 0; b < n; b++) {
        const a = (b / n) * TAU + 0.4 + rnd() * 0.15;
        const reach = 12 + rnd() * 2.5;
        const top = 27 + rnd() * 5;
        const tip = V3(Math.cos(a) * reach, top, Math.sin(a) * reach);
        const bough = [V3(Math.cos(a) * 0.7, 11.5, Math.sin(a) * 0.7), V3(Math.cos(a) * reach * 0.42, 15.5, Math.sin(a) * reach * 0.42), V3(Math.cos(a) * reach * 0.86, 21.5, Math.sin(a) * reach * 0.86), tip];
        curve(bough, 0.3, 0.72, 4, 0.35);
        const c = new THREE.CatmullRomCurve3(bough);
        for (let j = 0; j < 7; j++) {
          const at = c.getPoint(0.3 + j * 0.1);
          const da = a + (j % 2 ? 1 : -1) * (0.7 + rnd() * 0.3);
          const len = 4.2 - j * 0.3;
          const end = V3(at.x + Math.cos(da) * len, at.y + 2.6 + rnd(), at.z + Math.sin(da) * len);
          curve([at, V3((at.x + end.x) / 2, at.y + 0.6, (at.z + end.z) / 2), end], 0.55 + j * 0.03, 0.9, 2, 0.12);
          for (let t = 0; t < 3; t++) curve([end, V3(end.x + rnd() * 1.4, end.y + 1 + rnd() * 0.6, end.z + rnd() * 1.4)], 0.82, 1, 1, 0);
        }
        const bud = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 14), budMat);
        bud.position.copy(tip);
        bud.visible = false;
        scene.add(bud);
        buds.push(bud);
      }
    }, treeMat);
    scene.add(tree.mesh);
  };
  // sparks where the currents rub
  const sparkMat = new THREE.MeshBasicNodeMaterial();
  sparkMat.colorNode = COL.glow.mul(3);
  sparkMat.fog = false;
  const sparks = Array.from({ length: 70 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), sparkMat);
    m.visible = false;
    scene.add(m);
    return { m, z: ((i * 61) % 97) / 97 * 120 - 60, y: ((i * 37) % 53) / 53 * 5, v: 0.7 + ((i * 13) % 10) * 0.12, x: ((i * 29) % 31) / 31 - 0.5 };
  });

  /* ───────── the pendulum: the jewel as great as the sky, wound in gold, on its chain of beads ───────── */
  const bob = (() => {
    const g = new THREE.Group();
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const q = uv();
    const wind = fineLine(q.y.mul(40).add(q.x.mul(5)), 0.3);
    const cross = fineLine(q.y.mul(11).sub(q.x.mul(16)), 0.16);
    const Vd = normalize(cameraPosition.sub(positionWorld));
    const facing = max(dot(normalWorld, Vd), 0);
    m.colorNode = C('#12100A').add(COL.lit.mul(max(wind.line.mul(wind.dim), cross.line.mul(cross.dim).mul(0.6))).mul(1.1)).add(COL.emberLit.mul(pow(facing, 2.5)).mul(0.9)).add(GOLD.mul(pow(float(1).sub(facing), 3)).mul(0.35));
    const body = new THREE.Mesh(new THREE.SphereGeometry(9, 64, 48), m);
    body.scale.set(1, 1.5, 1);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(3.6, 7, 32), m);
    cap.position.y = 15;
    g.add(body, cap);
    g.visible = false;
    scene.add(g);
    const beads = Array.from({ length: 34 }, () => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 8), budMat);
      b.visible = false;
      scene.add(b);
      return b;
    });
    return { g, beads };
  })();

  /* ───────── the two faces: sculpture, made as clay by numbers and lit in Blender (tools/faces_*.py, blender/faces_scene.py) ───────── */
  const faces = await (async () => {
    const grp = new THREE.Group();
    const lay = await (await fetch('assets/faces/layout.json')).json();
    const S = lay.scale; // metres to a head-height
    const [bustP, hairP, handsP, twigsP, locksP] = await Promise.all(['bust', 'hair', 'hands', 'twigs', 'locks'].map((n) => loadPiece(`assets/faces/${n}.bin`)));
    const pic = async (name) => {
      const t = await new THREE.TextureLoader().loadAsync(`assets/faces/${name}.jpg`);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.flipY = false;
      t.anisotropy = 8;
      return t;
    };
    const [cellsT, cellsM, swirlsT, swirlsM] = await Promise.all(['cells', 'cells_m', 'swirls', 'swirls_m'].map(pic));
    // the sculpture's own axes (head-heights, the sea at lay.sea) to the world's
    const toWorld = new THREE.Matrix4().makeTranslation(0, -lay.sea * S, FZ).multiply(new THREE.Matrix4().makeScale(S, S, S));
    const orbAt = new THREE.Vector3(...lay.orb).applyMatrix4(toWorld);
    const uOrb = uniform(orbAt.clone());
    const warm = C('#FFB45E'); // the held light
    const skyUp = C('#1F7C86'); // what the open sky gives from above
    const skyLow = C('#E9BC7C'); // and the dawn and the sea from the side and below
    const SLOPE = 160; // (as the carving pictures were written)

    /**
     * The carving: a picture that repeats, laid on from three sides and blended by which way the surface faces.
     * Gives its height, its slope as a vector in the piece's own axes (for `depth` head-heights of relief), and its marks.
     */
    const P = positionLocal;
    const nl = normalize(normalLocal);
    const w0 = pow(abs(nl), vec3(4, 4, 4));
    const w = w0.div(w0.x.add(w0.y).add(w0.z));
    const carve = (T, M, size, depth) => {
      const ux = P.zy.div(size), uy = P.xz.div(size), uz = P.xy.div(size);
      const tx = texture(T, ux), ty = texture(T, uy), tz = texture(T, uz);
      const mx = texture(M, ux), my = texture(M, uy), mz = texture(M, uz);
      const d = (t) => t.rg.sub(0.5).mul(2 * SLOPE * depth / size);
      const dx = d(tx), dy = d(ty), dz = d(tz);
      const g = vec3(0, dx.y, dx.x).mul(w.x).add(vec3(dy.x, 0, dy.y).mul(w.y)).add(vec3(dz.x, dz.y, 0).mul(w.z));
      const mm = mx.rgb.mul(w.x).add(my.rgb.mul(w.y)).add(mz.rgb.mul(w.z));
      return { h: tx.b.mul(w.x).add(ty.b.mul(w.y)).add(tz.b.mul(w.z)), g, gold: mm.r, rnd: mm.g, boss: mm.b };
    };
    const blend = (a, b, t) => ({ h: mix(a.h, b.h, t), g: mix(a.g, b.g, t), gold: mix(a.gold, b.gold, t), rnd: mix(a.rnd, b.rnd, t), boss: mix(a.boss, b.boss, t) });

    /** Stone, enamel and gold under the held light and the sky. kind: 'bust' | 'hair' | 'hands'; side: 0 the left one, 1 the right. */
    const statue = (kind, side, ref) => {
      const m = new THREE.MeshBasicNodeMaterial();
      m.fog = false;
      const c0 = attribute('c0', 'vec4');
      const c1 = attribute('c1', 'vec4');
      const li = side ? c1.zw : c1.xy;
      let pat, amount, alb, gloss, cool = float(0); // cool: how far a surface keeps its own blue under the warm light
      if (kind === 'hair') {
        pat = blend(carve(cellsT, cellsM, 0.15, 0.0026), carve(swirlsT, swirlsM, 0.21, 0.0026), smoothstep(0.45, 0.55, c0.g));
        amount = float(0.3);
        // each form its own colour: teal, deep sea, turquoise, cream, copper, ember
        const r = c0.r;
        let col = mix(C('#1C7F98'), C('#12507A'), smoothstep(0.28, 0.32, r));
        col = mix(col, C('#58BFC6'), smoothstep(0.48, 0.52, r));
        col = mix(col, C('#E3CFA6'), smoothstep(0.68, 0.72, r));
        col = mix(col, C('#B5692C'), smoothstep(0.8, 0.84, r));
        col = mix(col, C('#A44A14'), smoothstep(0.93, 0.96, r));
        col = col.mul(c0.g.mul(0.5).add(0.75));
        alb = mix(col, C('#D29A4A'), pat.gold.mul(0.45));
        gloss = float(0.7);
        cool = float(0.5).mul(float(1).sub(smoothstep(0.66, 0.7, r)));
      } else {
        const orn = kind === 'hands' ? c0.r : c0.r;
        const fine = carve(cellsT, cellsM, 0.23, 0.004);
        const wide = carve(cellsT, cellsM, 0.36, 0.0062);
        const coil = carve(swirlsT, swirlsM, 0.3, 0.0036);
        const body = kind === 'hands' ? float(0) : smoothstep(-0.78, -1.02, P.y);
        // near the plain of the face the carving thins into coils of wire; further off it is cells, larger on the body,
        // with fields of coils among them
        const patch = smoothstep(0.52, 0.6, n2(P.mul(2.3)));
        pat = blend(coil, blend(blend(fine, wide, body), coil, patch), smoothstep(0.35, 0.8, orn));
        amount = orn;
        const skin = C('#DCCDBE');
        const inCell = smoothstep(0.3, 0.8, orn).mul(float(1).sub(pat.gold));
        let cell = mix(C('#1A7F9A'), C('#58C3C8'), pat.rnd);
        cell = mix(cell, C('#2A62A0'), smoothstep(0.7, 0.74, pat.rnd));
        cell = mix(cell, C('#B5612A'), smoothstep(0.94, 0.96, pat.rnd));
        alb = mix(skin, cell, inCell.mul(0.88));
        alb = mix(alb, C('#C98A3C'), pat.gold.mul(amount));
        alb = mix(alb, C('#DB8F7E'), c0.g.mul(0.6)); // the lips
        alb = mix(alb, C('#2C1B08'), c0.b); // the lashes
        gloss = mix(float(0.16), float(0.85), inCell).add(pat.gold.mul(amount).mul(0.5));
        cool = inCell.mul(0.6);
      }
      // which way the carved surface faces: the smooth form's facing, leaned by the carving's slope
      const lean = pat.g.mul(amount);
      const nd = normalize(nl.sub(lean.sub(nl.mul(dot(lean, nl)))));
      const Nd = normalize(modelNormalMatrix.mul(nd));
      const Ns = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const toOrb = uOrb.sub(positionWorld);
      const Ld = normalize(toOrb);
      // the held light as Blender found it on the smooth form (with its shadows and what the stone throws back), shaped by the carving
      const shape = dot(Nd, Ld).add(0.3).div(max(dot(Ns, Ld), 0).add(0.3)).clamp(0, 2.2);
      const I = li.x.mul(li.x).mul(ref).mul(shape).mul(u.orbK);
      const orbL = I.div(I.mul(0.42).add(1));
      const sky = li.y;
      const amb = mix(skyLow.mul(0.5), skyUp, smoothstep(-0.35, 0.55, Nd.y)).mul(sky).mul(u.skyK);
      const hollow = mix(float(1), pat.h.mul(0.3).add(0.76), amount);
      const H = normalize(Ld.add(V));
      const spec = pow(max(dot(Nd, H), 0), 42).mul(gloss).mul(orbL.min(1.6));
      const rim = pow(float(1).sub(max(dot(Nd, V), 0)), 3).mul(sky);
      const held = mix(warm, vec3(0.78, 0.86, 0.9), cool);
      let col = alb.mul(hollow).mul(held.mul(orbL).mul(1.1).add(amb)).add(warm.mul(spec).mul(0.9)).add(skyLow.mul(rim).mul(0.3));
      if (kind === 'hands') col = col.add(alb.mul(C('#FF7A2E')).mul(exp(length(toOrb).mul(-1 / (0.42 * S)))).mul(0.3).mul(u.orbK)); // the light coming through them
      m.colorNode = col.mul(u.faces);
      return m;
    };
    /** The cords of hair that fall over the shoulders: copper to gold, each its own tone. */
    const cords = (side, ref) => {
      const m = new THREE.MeshBasicNodeMaterial();
      m.fog = false;
      const c0 = attribute('c0', 'vec4');
      const c1 = attribute('c1', 'vec4');
      const li = side ? c1.zw : c1.xy;
      const Nw = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const Ld = normalize(uOrb.sub(positionWorld));
      const I = li.x.mul(li.x).mul(ref).mul(u.orbK);
      const orbL = I.div(I.mul(0.28).add(1));
      const amb = mix(skyLow.mul(0.5), skyUp, smoothstep(-0.35, 0.55, Nw.y)).mul(li.y).mul(u.skyK);
      const alb = mix(mix(mix(C('#6B3A17'), C('#A8682C'), smoothstep(0.15, 0.45, c0.r)), C('#D2A45E'), smoothstep(0.62, 0.74, c0.r)), C('#1F6F78'), smoothstep(0.8, 0.84, c0.r));
      const spec = pow(max(dot(Nw, normalize(Ld.add(V))), 0), 26).mul(0.55).mul(orbL.min(1.6));
      m.colorNode = alb.mul(warm.mul(orbL).mul(1.2).add(amb)).add(warm.mul(spec)).mul(u.faces);
      return m;
    };
    const twigMat = new THREE.MeshBasicNodeMaterial();
    {
      twigMat.fog = false;
      const Nw = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const toOrb = uOrb.sub(positionWorld);
      const lit = max(dot(Nw, normalize(toOrb)).mul(0.6).add(0.4), 0).mul(float(S * S * 0.5).div(dot(toOrb, toOrb).add(S * S * 0.1))).mul(u.orbK);
      const up = smoothstep(-0.4, 0.6, Nw.y);
      twigMat.colorNode = C('#33291C').mul(warm.mul(lit).mul(0.8).add(mix(skyLow.mul(0.5), skyUp, up).mul(0.6).mul(u.skyK)))
        .add(skyLow.mul(pow(float(1).sub(max(dot(Nw, V), 0)), 2.5)).mul(0.1)).mul(u.faces);
    }
    for (const [side, name] of [[0, 'L'], [1, 'R']]) {
      const M = new THREE.Matrix4().fromArray(lay.busts[name].flat()).transpose();
      const at = toWorld.clone().multiply(M);
      for (const [geo, mat] of [[bustP.geo, statue('bust', side, bustP.head.ref)], [hairP.geo, statue('hair', side, hairP.head.ref)], [locksP.geo, cords(side, locksP.head.ref)], [twigsP.geo, twigMat]]) {
        const mesh = new THREE.Mesh(geo, mat);
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(at);
        mesh.frustumCulled = false;
        grp.add(mesh);
      }
    }
    {
      const mesh = new THREE.Mesh(handsP.geo, statue('hands', 0, handsP.head.ref));
      mesh.matrixAutoUpdate = false;
      mesh.matrix.copy(toWorld);
      mesh.frustumCulled = false;
      grp.add(mesh);
    }

    /* ───────── the air about them (the cloud of the owner's picture): far boughs half lost in it, puffs of mist over
       the sea and behind the two, and soft discs of light in the gold between them ───────── */
    {
      // far boughs: the same branches again, great and far off, standing out of the sea and taken by the cloud
      const farMat = new THREE.MeshBasicNodeMaterial();
      farMat.fog = false;
      const toEye = positionWorld.sub(cameraPosition);
      const lost = float(1).sub(exp(length(toEye).mul(-1 / 420)));
      farMat.colorNode = mix(C('#06262D'), skyPlain(normalize(toEye)), lost.mul(0.8).add(0.04)).mul(u.faces);
      for (let i = 0; i < 15; i++) {
        const a = ((-60 + i * 8.6 + (((i * 37) % 7) - 3)) * PI) / 180; // round behind the faces, from one side to the other
        const R = 215 + ((i * 53) % 130);
        const k = 2.9 + ((i * 29) % 10) * 0.2;
        const mesh = new THREE.Mesh(twigsP.geo, farMat);
        mesh.matrixAutoUpdate = false;
        mesh.matrix.compose(
          new THREE.Vector3(Math.sin(a) * R, -0.55 * S * k, FZ - Math.cos(a) * R),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, (i * 2.399) % TAU, ((i % 3) - 1) * 0.12)),
          new THREE.Vector3(S * k, S * k * (0.9 + (i % 4) * 0.08), S * k),
        );
        mesh.frustumCulled = false;
        grp.add(mesh);
      }
    }
    // mist: small clouds standing in the place, each turned so that its lit side faces the held light (lib/air.js)
    const mist = await makeMist(E, {
      count: 104,
      light: orbAt,
      reach: 1.5 * S,
      fade: u.faces,
      place: (i, r) => {
        if (i < 40) {
          // low over the sea, in front of the two and out to the sides (never through them)
          const a = (r(1) - 0.5) * 2.6;
          const R = 46 + r(2) * 120;
          const x = Math.sin(a) * R * 1.25;
          const w = 34 + r(4) * 46;
          return { x, z: FZ + 34 + Math.abs(Math.cos(a)) * R * 0.5 - (Math.abs(x) > 60 ? 70 * r(6) : 0), y: 2 + r(3) * 4.5, w, h: w * (0.15 + r(5) * 0.1), op: 0.14 + r(7) * 0.16, level: true, amp: 14 };
        }
        if (i < 84) {
          // behind them and above, banked up into the cloud
          const w = 52 + r(4) * 74;
          return { x: (r(1) - 0.5) * 330, z: FZ - 45 - r(2) * 150, y: 14 + r(3) * r(3) * 120, w, h: w * (0.5 + r(5) * 0.35), op: 0.2 + r(7) * 0.26, amp: 14 };
        }
        // the gold air rising from the light, a little behind the hands
        const w = 16 + r(4) * 26;
        return { x: (r(1) - 0.5) * 22, z: FZ - 10 - r(2) * 26, y: orbAt.y + 6 + r(3) * 82, w, h: w * (0.7 + r(5) * 0.5), op: 0.14 + r(7) * 0.18, amp: 3, warm: 1 };
      },
    });
    grp.add(mist.mesh);
    // soft discs of light in the gold (as a lens shows points of light it cannot hold sharp)
    const discs = makeDiscs(E, { count: 54, origin: new THREE.Vector3(orbAt.x, orbAt.y + 4, orbAt.z - 4), height: S * 3.1, spread: [3, 20], size: [1.6, 8.1], gain: u.orbK.mul(u.faces) });
    grp.add(discs.mesh);
    const atmos = (t, dt) => {
      mist.update(t);
      discs.update(t, dt);
    };

    // the held light: a small sun, its halo, and the gold air between the faces
    const orbMat = new THREE.MeshBasicNodeMaterial();
    orbMat.fog = false;
    {
      const Vd = normalize(cameraPosition.sub(positionWorld));
      orbMat.colorNode = mix(C('#FFE9B8'), C('#FF9A3C'), pow(float(1).sub(max(dot(normalWorld, Vd), 0)), 1.5)).mul(5.5).mul(u.orbK).mul(u.faces);
    }
    const orb = new THREE.Mesh(new THREE.SphereGeometry(lay.orbRadius * S, 40, 28), orbMat);
    orb.position.copy(orbAt);
    grp.add(orb);
    const glowOf = (size, strength, shape) => {
      const gm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
      gm.fog = false;
      const q = uv().sub(0.5).mul(2);
      gm.colorNode = shape(q).mul(strength).mul(u.orbK).mul(u.faces);
      if (E.Q.full) leaveLayers(gm);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size[0], size[1]), gm);
      grp.add(mesh);
      return mesh;
    };
    const halo = glowOf([S * 1.5, S * 1.5], 1, (q) => warm.mul(exp(length(q).mul(-5.5)).mul(0.9).add(exp(length(q).mul(-16)).mul(2))));
    halo.position.copy(orbAt);
    // (a tall soft column of lit air rising from it, as in the owner's picture)
    const air = glowOf([S * 2.6, S * 4.4], 1, (q) => {
      const wide = exp(q.x.mul(q.x).mul(-7).div(q.y.add(1.3).mul(0.5).add(0.12))).sqrt();
      const rise = smoothstep(-1.0, -0.6, q.y).mul(float(1).sub(smoothstep(0.1, 0.95, q.y)));
      const drift = n2(vec3(q.x.mul(2.2), q.y.mul(1.4).sub(u.t.mul(0.05)), u.t.mul(0.03))).mul(0.6).add(0.55);
      return mix(warm, C('#FFE3B0'), 0.4).mul(wide.mul(wide)).mul(rise).mul(drift).mul(0.07);
    });
    air.position.set(orbAt.x, orbAt.y + S * 1.55, orbAt.z - 2);
    // sparks rising from it between the faces, up among the branches
    const NS = 320;
    const sparkM = new THREE.MeshBasicNodeMaterial();
    sparkM.fog = false;
    sparkM.colorNode = mix(C('#FFD9A0'), C('#FF9A3C'), 0.35).mul(4.2).mul(u.orbK).mul(u.faces);
    const sparksUp = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), sparkM, NS);
    sparksUp.frustumCulled = false;
    grp.add(sparksUp);
    const seedOf = Array.from({ length: NS }, (_, i) => {
      const r = (k) => {
        const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
        return x - Math.floor(x);
      };
      return { y: r(1), a: r(2) * TAU, rad: Math.sqrt(r(3)), v: 0.035 + r(4) * 0.05, size: 0.07 + r(5) * r(5) * 0.26, wob: r(6) * TAU };
    });
    const m4s = new THREE.Matrix4();
    const sparkle = (t, dt) => {
      for (let i = 0; i < NS; i++) {
        const sp = seedOf[i];
        sp.y = (sp.y + sp.v * dt) % 1;
        // the column widens as it rises, and each spark wanders in it
        const wide = (0.6 + 13 * sp.y ** 0.8) * sp.rad;
        const a = sp.a + 0.6 * Math.sin(t * 0.3 + sp.wob) + sp.y * 2;
        const sc = sp.size * Math.sin(Math.PI * Math.min(1, sp.y * 1.15)) ** 0.7 * (0.65 + 0.35 * Math.sin(t * 3.1 + sp.wob * 7));
        m4s.makeScale(sc, sc, sc);
        m4s.setPosition(orbAt.x + Math.cos(a) * wide, orbAt.y + sp.y * S * 2.9, orbAt.z + Math.sin(a) * wide * 0.6);
        sparksUp.setMatrixAt(i, m4s);
      }
      sparksUp.instanceMatrix.needsUpdate = true;
    };
    sparkle(0, 0);

    // The ledge at the foot of the hands, and the cup on it. It is a ledge of the home room's: a slab of the same teal
    // stone, its edge gilt and worn, on a narrower foot; and let into its top, in gold, the rings that run out from the
    // still point, with the cup standing at their middle. (Made again 2026-12-24: it was a plain box.)
    const CUPK = 1.42; // (a little larger than life: it is what you have come for, and it is seen from across the sea)
    const table = new THREE.Group();
    table.position.set(0, 0, FZ + 9);
    {
      const TOP = 1.0, THICK = 0.085;
      const stoneMat = (slab) => {
        const m = new THREE.MeshBasicNodeMaterial();
        m.fog = false;
        const p = positionWorld, n = normalWorld;
        const up = step(0.5, n.y);
        const L = normalize(uOrb.sub(p)), V = normalize(cameraPosition.sub(p));
        const grain = texture(wallPic, mix(vec2(p.x.add(p.z), p.y), p.xz, up).mul(0.42)).rgb;
        // lit warm from the light above and behind it; what faces you has only the teal of the cloud
        const lam = max(dot(n, L), 0);
        const stone = grain.mul(C('#3E8E92').mul(up.mul(0.35).add(0.62)).add(C('#FFD9A0').mul(lam).mul(0.75)));
        if (!slab) {
          // (the slab's own shadow lies on the foot, and the foot goes down into the mist)
          const under = smoothstep(0.3, 0.0, float(TOP - THICK).sub(p.y));
          m.colorNode = stone.mul(under.mul(-0.72).add(1)).mul(smoothstep(-0.1, 0.75, p.y).mul(0.6).add(0.4)).mul(1.2).mul(u.faces);
          return m;
        }
        const r = length(p.xz.sub(vec2(0, FZ + 9)));
        const cupR = 0.0795 * CUPK;
        const rings = fineLine(r.max(0.02).log().div(Math.log(1.24)).sub(u.t.mul(0.11)), 0.1);
        const inlay = rings.line.mul(rings.dim).mul(up).mul(smoothstep(cupR * 1.12, cupR * 1.5, r)).mul(smoothstep(1.15, 0.45, r));
        const pool = exp(r.mul(r).mul(-3.2)).mul(up);
        const shade = float(1).sub(exp(r.div(cupR).pow(2).mul(-0.75)).mul(0.72).mul(up)); // (where the saucer stands)
        // the edge: gold leaf over the stone, rubbed through where hands have been
        const side = float(1).sub(up);
        const leaf = smoothstep(0.31, 0.45, n2(vec2(p.x.add(p.z).mul(4.3), p.y.mul(46))).mul(0.5).add(n2(vec2(p.x.add(p.z).mul(31), p.y.mul(90))).mul(0.5)));
        const Hh = normalize(L.add(V));
        const gold = C('#B98A45').mul(p.y.sub(TOP - THICK).div(THICK).mul(0.6).add(0.45)).add(C('#FFE3AE').mul(pow(max(dot(n, Hh), 0), 8)).mul(0.5));
        const lip = smoothstep(TOP - 0.007, TOP - 0.002, p.y).mul(side); // (and the arris itself shines)
        m.colorNode = mix(stone, gold, side.mul(leaf.mul(0.9)))
          .mul(shade)
          .add(grain.mul(C('#FFDDA6')).mul(pool).mul(0.8).mul(shade))
          .add(COL.glow.mul(inlay).mul(pool.mul(0.9).add(0.45)))
          .add(COL.glow.mul(lip).mul(0.55))
          .mul(1.2).mul(u.faces);
        return m;
      };
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.2, THICK, 1.1), stoneMat(true));
      slab.position.y = TOP - THICK / 2;
      const footOf = new THREE.Mesh(new THREE.BoxGeometry(1.92, TOP - THICK, 0.84), stoneMat(false));
      footOf.position.y = (TOP - THICK) / 2;
      table.add(slab, footOf);

      // the cup: porcelain, thin at the lip, a gilt line round it and round its saucer; the light stands behind it, so
      // its edge burns and its near side is in shade
      const glaze = (gilt) => {
        const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
        m.fog = false;
        const p = positionWorld, n = normalWorld;
        const L = normalize(uOrb.sub(p)), V = normalize(cameraPosition.sub(p));
        const half = dot(n, L).mul(0.5).add(0.5);
        const shine = pow(max(dot(n, normalize(L.add(V))), 0), 70);
        const rimLight = pow(float(1).sub(max(dot(n, V), 0)), 3).mul(half);
        const body = mix(C('#8D8E78'), C('#FFF0D2'), smoothstep(0.08, 0.9, half)).mul(0.96);
        const g = gilt ? gilt(positionLocal) : float(0);
        m.colorNode = mix(body, C('#C08F42').mul(half.mul(0.9).add(0.35)), g).add(C('#FFF1D4').mul(shine.mul(1.1).add(rimLight.mul(0.55)))).mul(u.faces);
        return m;
      };
      const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 72), mat);
      const set = new THREE.Group();
      set.scale.setScalar(CUPK);
      set.position.y = TOP;
      set.rotation.y = -0.35; // (its handle toward your right hand)
      const line = (a, b) => smoothstep(a - 0.0006, a, b).mul(smoothstep(a + 0.0042, a + 0.0036, b));
      const saucer = lathe([[0, 0], [0.03, 0], [0.033, 0.0022], [0.037, 0.0026], [0.058, 0.0072], [0.0765, 0.0142], [0.0795, 0.0165], [0.0785, 0.018], [0.0755, 0.0172], [0.057, 0.0102], [0.039, 0.0062], [0.034, 0.0072], [0.031, 0.0056], [0, 0.0054]], glaze((q) => line(0.0735, length(q.xz))));
      const FOOT = 0.0056;
      const cup = lathe([[0, 0.002], [0.024, 0.002], [0.0255, 0], [0.0285, 0], [0.0295, 0.004], [0.0285, 0.0075], [0.037, 0.0165], [0.0465, 0.032], [0.0525, 0.05], [0.0555, 0.068], [0.057, 0.084], [0.0574, 0.0868], [0.0566, 0.0882], [0.0554, 0.0868], [0.0538, 0.068], [0.0505, 0.05], [0.0445, 0.0335], [0.034, 0.0195], [0.018, 0.012], [0, 0.011]], glaze((q) => smoothstep(0.0815, 0.0822, q.y)));
      cup.position.y = FOOT;
      const curve = new THREE.CatmullRomCurve3([[0.0535, 0.07], [0.066, 0.0765], [0.0795, 0.0705], [0.083, 0.055], [0.074, 0.038], [0.06, 0.0295], [0.0465, 0.0305]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
      const handle = new THREE.Mesh(new THREE.TubeGeometry(curve, 56, 0.0042, 14), glaze(null));
      handle.scale.z = 1.35; // (flatter than round, as a handle is)
      handle.position.y = FOOT;
      // the coffee: nearly black, a brown line where it meets the cup, and the held light lying in it
      const cfm = new THREE.MeshBasicNodeMaterial();
      cfm.fog = false;
      {
        const p = positionWorld;
        const r = length(positionLocal.xy).div(0.0552);
        const V = normalize(cameraPosition.sub(p));
        const wav = vec2(n2(p.xz.mul(60).add(u.t.mul(0.5))), n2(p.zx.mul(60).sub(u.t.mul(0.4)))).sub(0.5).mul(0.05);
        const back = reflect(V.negate(), normalize(vec3(wav.x, 1, wav.y)));
        const seenLight = pow(max(dot(back, normalize(uOrb.sub(p))), 0), 26);
        cfm.colorNode = mix(C('#160A04'), C('#7A451D'), smoothstep(0.8, 1, r)).add(C('#FFDFA6').mul(seenLight).mul(1.1)).add(C('#2C6A6C').mul(0.12)).mul(u.faces);
      }
      const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.0552, 48), cfm);
      coffee.rotation.x = -PI / 2;
      coffee.position.y = FOOT + 0.0785;
      set.add(saucer, cup, handle, coffee);
      table.add(set);
    }
    // steam: a few soft threads rising
    const sm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    sm.fog = false;
    const sv = uv();
    const curl = sin(sv.y.mul(9).sub(u.t.mul(1.6))).mul(0.16).mul(sv.y);
    sm.colorNode = C('#FFF2DC').mul(0.5);
    sm.opacityNode = exp(sv.x.sub(0.5).sub(curl).pow(2).mul(-60)).mul(sin(sv.y.mul(PI))).mul(n2(vec2(sv.y.mul(4).sub(u.t.mul(0.9)), 2)).mul(0.7).add(0.3)).mul(0.5);
    if (E.Q.full) leaveLayers(sm);
    const steam = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.5), sm);
    steam.position.set(0, 1.4, FZ + 9);
    grp.add(table, steam);
    grp.visible = false;
    scene.add(grp);
    atmos(0, 0);
    return { grp, steam, halo, air, sparkle, atmos, orbAt, S, cupAt: new THREE.Vector3(0, 0, FZ + 9) };
  })();

  /* ───────── what happens ───────── */
  const T = TX.joke;
  const s = { t: 0, phase: 'dark', pt: 0, walked: 0, lx: 0, lz: 0, since: 0, nd: 0, grow: 0, th: 0.5, dir: -1, ride: 0, still: 0, flash: 0, done: [], said: {}, homeAt: 0 };
  const bobAt = (th, out) => out.set(0, PIVOT.y - ARM * Math.cos(th), PIVOT.z + ARM * Math.sin(th));
  const seat = new THREE.Vector3();
  const look = new THREE.Vector3();
  const m4 = new THREE.Matrix4();
  const next = (ph) => ((s.phase = ph), (s.pt = 0));
  const say = (key, sec) => !s.said[key] && ((s.said[key] = true), E.say(T[key], sec));
  const world = {
    name: 'joke',
    title: 'The Joke',
    scene,
    spawn: [0, 30, 0, 0.02],
    post: { bloom: [0.55, 0.7, 0.75], exposure: 1.0, bokeh: 0.03, grain: 0.18, ao: 0.3, range: 300, rangeK: 3 },
    arrive: { h: 0, dur: 0.1 },
    walk: { speed: 3.3, run: 6.5 },
    tuneScale: 1.2,
    s, u, bob, cupAt: faces.cupAt,
    steps: '', // (each step here drops a ring, and is heard as a drop)

    enter() {
      Object.assign(s, { t: 0, phase: 'dark', pt: 0, walked: 0, lx: player.pos.x, lz: player.pos.z, since: 0, nd: 0, grow: 0, th: 0.5, dir: -1, ride: 0, still: 0, flash: 0, said: {}, homeAt: 0 });
      s.done = WORLDS.filter((w) => E.save.get(w));
      WORLDS.forEach((w, i) => (u.on[i].value = E.save.get(w) ? 1 : 0));
      buildTree(s.done);
      for (const d of u.drops) d.value.set(0, 0, -100);
      for (const k of ['seen', 'dawn', 'cur', 'grow', 'signs', 'burst', 'faces']) u[k].value = 0;
      tune.n = 0.2;
      tune.prev = 0.2;
      seed.visible = false;
      bob.g.visible = false;
      bob.beads.forEach((b) => (b.visible = false));
      faces.grp.visible = false;
      world.eye = undefined;
      E.fx.flash.value.setRGB(0, 0, 0);
      // (?at=joke&faces: straight to the two faces, to look at them without playing the ending through)
      if (E.params.has('faces') && !s.posing) {
        s.posing = true;
        world.pose('faces');
        s.posing = false;
        s.said = {};
        E.teleport(0, FZ + 118, 0, 0.24);
        s.lx = player.pos.x;
        s.lz = player.pos.z;
      }
    },
    leave() {
      E.fx.flash.value.setRGB(0, 0, 0);
    },

    // on the jewel, it carries you
    move: null,
    orient(camera) {
      if (s.phase !== 'ride' && s.phase !== 'top') return;
      // you look back and down, at the tree and all the signs about it; your own glance turns the eye a little
      look.set(0, 6, 0);
      m4.lookAt(camera.position.copy(seat), look, V3(0, 1, 0));
      camera.quaternion.setFromRotationMatrix(m4);
    },

    update(dt) {
      s.t += dt;
      s.pt += dt;
      u.t.value = s.t;
      const live = state.started;
      // each step sends out a ring
      const moved = Math.hypot(player.pos.x - s.lx, player.pos.z - s.lz);
      s.lx = player.pos.x;
      s.lz = player.pos.z;
      if (live && moved < 3 && s.phase !== 'ride' && s.phase !== 'top') {
        s.walked += moved;
        s.since += moved;
        if (s.since > 1.25) {
          s.since = 0;
          u.drops[s.nd++ % ND].value.set(player.pos.x, player.pos.z, s.t);
          E.audio?.drip?.(0.3);
        }
      }
      u.me.value.set(player.pos.x, player.pos.z);
      const ease1 = (uni, to, rate) => (uni.value += (to - uni.value) * (1 - Math.exp(-dt * rate)));
      const after = (ph) => ['dark', 'sea', 'seed', 'tree', 'currents', 'pendulum', 'ride', 'top', 'faces', 'drunk'].indexOf(s.phase) >= ['dark', 'sea', 'seed', 'tree', 'currents', 'pendulum', 'ride', 'top', 'faces', 'drunk'].indexOf(ph);
      ease1(u.seen, after('sea') ? 1 : 0, 0.5);
      ease1(u.dawn, after('faces') ? 1 : after('ride') ? 0.62 : after('pendulum') ? 0.45 : after('currents') ? 0.3 : after('tree') ? 0.16 : 0, 0.3);
      ease1(u.cur, s.phase === 'currents' || s.phase === 'pendulum' ? 1 : after('faces') ? 0 : after('ride') ? 0.35 : 0, 0.6);
      ease1(u.signs, after('faces') ? 0 : after('ride') ? 1 : 0, 0.4);
      ease1(u.faces, after('faces') ? 1 : 0, 0.8);

      if (s.phase === 'dark') {
        if (s.pt > 2.5 && live) say('why', 9);
        if (s.walked > 1.3) next('sea');
      } else if (s.phase === 'sea') {
        if (s.pt > 1.5) say('stirs', 10);
        if (s.pt > 9 || s.walked > 14) (next('seed'), (seed.visible = true));
      } else if (s.phase === 'tree') {
        if (s.pt > 2) say('know', 11);
        s.grow = Math.min(0.5, s.grow + dt * 0.045);
        if (s.grow >= 0.5 && s.pt > 13) next('currents');
      } else if (s.phase === 'currents') {
        if (s.pt > 1.5) say('good', 12);
        // Tune moves the place where they meet; at the tree it grows fastest
        u.meet.value += ((tune.n - 0.5) * 80 - u.meet.value) * (1 - Math.exp(-dt * 3));
        const at = Math.abs(u.meet.value) < 3.5;
        if (live && at && state.t - tune.last > 0.35) tune.n += (0.5 - tune.n) * (1 - Math.exp(-dt * 1.5));
        s.grow = Math.min(1, s.grow + dt * (at ? 0.07 : 0.008));
        if (s.grow >= 1) (E.audio?.bell(392, 0.7), next('pendulum'), (s.th = 0.52), (s.dir = -1));
      }
      u.grow.value = s.grow;
      if (tree) tree.upTo(s.grow);
      buds.forEach((b, i) => (b.visible = s.grow > 0.74 && i < Math.max(1, s.done.length)));
      // the seed, turning a little over the water; planted, it goes down into it
      if (seed.visible) {
        seed.position.set(0, s.phase === 'seed' ? 1.15 + 0.05 * Math.sin(s.t * 1.3) : Math.max(-0.5, 1.15 - s.pt * 0.9), 0);
        seed.rotation.y = s.t * 0.4;
        if (s.phase !== 'seed' && s.pt > 2.2) seed.visible = false;
      }
      // sparks along the line where the currents rub
      const sparking = u.cur.value > 0.3 && s.phase === 'currents';
      for (const sp of sparks) {
        sp.m.visible = sparking;
        if (!sparking) continue;
        sp.y += sp.v * dt;
        if (sp.y > 5) sp.y -= 5;
        sp.m.position.set(u.meet.value + sp.x * (1 + sp.y * 0.5), sp.y, sp.z * (Math.abs(u.meet.value) < 3.5 ? 0.25 : 1));
      }

      // the pendulum
      const swinging = s.phase === 'pendulum' || s.phase === 'ride' || s.phase === 'top';
      bob.g.visible = swinging;
      if (swinging) {
        if (s.phase === 'pendulum') {
          // one slow swing after another, across the whole sky
          s.th += s.dir * dt * 0.26 * Math.sqrt(Math.max(0.02, Math.cos(s.th) - Math.cos(0.56)));
          if (Math.abs(s.th) > 0.54) (s.dir = -Math.sign(s.th)), (s.th = Math.sign(s.th) * 0.54);
          if (s.pt > 1) say('pendulum', 11);
        } else if (s.phase === 'ride') {
          s.ride += dt;
          s.th += dt * 0.26 * Math.sqrt(Math.max(0.0006, Math.cos(s.th) - Math.cos(0.56)));
          if (s.th >= 0.555) (next('top'), (s.still = 0));
        } else if (s.phase === 'top') {
          // for one instant it stops: be still, and you are everywhere
          s.still = rest.amt > 0.8 ? s.still + dt : 0;
          if ((s.still > 1.6 || s.pt > 14) && !s.flash) {
            s.flash = 0.001;
            E.audio?.bell(587.33, 0.8);
            u.burstAt.value.set(0, 0);
          }
        }
        bobAt(s.th, bob.g.position);
        bob.g.rotation.x = -s.th;
        seat.copy(bob.g.position).add(V3(0, 20 * Math.cos(s.th), -20 * Math.sin(s.th)));
        bob.beads.forEach((b, i) => {
          b.visible = true;
          const k = (i + 1) / (bob.beads.length + 1);
          b.position.lerpVectors(PIVOT, seat, k);
        });
        if (s.phase === 'ride' || s.phase === 'top') player.pos.copy(seat);
      }
      // everywhere, and then before the faces
      if (s.flash > 0) {
        s.flash += dt;
        const w = s.flash < 3 ? s.flash / 3 : Math.max(0, 1 - (s.flash - 3) / 3);
        u.burst.value = Math.min(1, s.flash / 1.2) * (s.flash < 3 ? 1 : w);
        E.fx.flash.value.setRGB(1.0 * w * w, 0.9 * w * w, 0.72 * w * w);
        if (s.flash >= 3 && s.phase === 'top') {
          next('faces');
          world.eye = undefined;
          world.move = null;
          bob.g.visible = false;
          bob.beads.forEach((b) => (b.visible = false));
          faces.grp.visible = true;
          E.teleport(0, FZ + 118, 0, 0.24);
          s.lx = player.pos.x;
          s.lz = player.pos.z;
        }
        if (s.flash > 6) (s.flash = 0), E.fx.flash.value.setRGB(0, 0, 0), (u.burst.value = 0);
      }
      if (s.phase === 'faces') {
        const far = Math.hypot(player.pos.x - faces.cupAt.x, player.pos.z - faces.cupAt.z);
        if (far < 34) say('book', 13);
      } else if (s.phase === 'drunk') {
        const w = clamp01((s.pt - 9) / 4);
        E.fx.flash.value.setRGB(1.0 * w * w, 0.93 * w * w, 0.8 * w * w);
        if (s.pt > 13.2 && !s.noted) {
          s.noted = true;
          E.note(T.bentov).then(() => {
            E.say(T.read, 8);
            E.save.set('joke', true);
            s.homeAt = s.t + 8.6;
          });
        }
      }
      if (s.homeAt && s.t > s.homeAt) (s.homeAt = 0), E.home();
      faces.steam.lookAt(E.camera.position.x, faces.steam.position.y, E.camera.position.z);
      if (u.faces.value < 0.999 && u.dawn.value > 0.03) seaMist.update(s.t);
      seaMist.mesh.visible = u.faces.value < 0.999 && u.dawn.value > 0.03;
      if (faces.grp.visible) {
        faces.sparkle(s.t, dt);
        faces.atmos(s.t, dt);
        u.orbK.value = 1 + 0.06 * Math.sin(s.t * 1.7) + 0.03 * Math.sin(s.t * 4.3);
        faces.halo.quaternion.copy(E.camera.quaternion);
        faces.air.lookAt(E.camera.position.x, faces.air.position.y, E.camera.position.z);
      }

      E.audio?.set({ air: 0.25 + 0.2 * u.dawn.value, airHz: 180 + 200 * u.dawn.value, drone: 0.35 + 0.3 * s.grow, droneHz: 41.2 + 7.8 * u.dawn.value, rest: rest.amt * 0.5 });
    },

    confine(p) {
      if (s.phase === 'faces' || s.phase === 'drunk') {
        p.z = Math.max(FZ + 9.9, Math.min(FZ + 150, p.z));
        // (the shoulders of the two stand out toward you on either side: the way in is between them)
        const room = p.z < FZ + 40 ? 9 : p.z < FZ + 56 ? 9 + (p.z - FZ - 40) * 3.2 : 60;
        p.x = Math.max(-room, Math.min(room, p.x));
      } else {
        const far = Math.hypot(p.x, p.z);
        if (far > 150) (p.x *= 150 / far), (p.z *= 150 / far);
        // (the tree's foot is not to be walked through)
        if (s.grow > 0.1 && far < 3.8) (p.x *= 3.8 / Math.max(far, 0.01)), (p.z *= 3.8 / Math.max(far, 0.01));
      }
    },
    reach() {
      if (s.phase === 'seed') return Math.hypot(player.pos.x, player.pos.z) < 3.4 ? 'plant the seed' : '';
      if (s.phase === 'pendulum') return Math.abs(s.th) < 0.2 ? 'take hold' : { w: 'wait until it is at the bottom', wait: true };
      if (s.phase === 'faces' && Math.hypot(player.pos.x - faces.cupAt.x, player.pos.z - faces.cupAt.z) < 2.6) return 'drink';
      return '';
    },
    act() {
      if (s.phase === 'seed' && Math.hypot(player.pos.x, player.pos.z) < 3.4) {
        next('tree');
        u.drops[s.nd++ % ND].value.set(0, 0, s.t);
        E.audio?.drip?.(0.8);
        E.audio?.bell(196, 0.6);
      } else if (s.phase === 'pendulum' && Math.abs(s.th) < 0.2) {
        // you take hold as it passes, and it lifts you
        next('ride');
        s.ride = 0;
        s.th = Math.max(-0.02, Math.min(0.02, s.th));
        world.eye = 0;
        world.move = () => {};
        E.audio?.bell(293.66, 0.7);
      } else if (s.phase === 'faces' && Math.hypot(player.pos.x - faces.cupAt.x, player.pos.z - faces.cupAt.z) < 2.6) {
        next('drunk');
        E.say(T.joke, 11);
        E.audio?.bell(659.26, 0.6);
      }
    },
    focus: (eye, f) => (s.phase === 'faces' ? 60 : f.y < -0.03 ? Math.max(3, Math.min(200, eye.y / -f.y)) : 80),
    status: () => `${s.phase} t ${s.pt.toFixed(0)} walked ${s.walked.toFixed(0)} grow ${s.grow.toFixed(2)} meet ${u.meet.value.toFixed(0)} th ${s.th.toFixed(2)} dawn ${u.dawn.value.toFixed(2)} worlds ${s.done.length}`,
    /** For stills: a moment of the ending. `done`: how many worlds count as finished. */
    pose(what, done = 8) {
      world.enter();
      s.done = WORLDS.slice(0, done);
      WORLDS.forEach((w, i) => (u.on[i].value = i < done ? 1 : 0));
      buildTree(s.done);
      const set = (o) => Object.entries(o).forEach(([k, v]) => (u[k].value = v));
      s.said = Object.fromEntries(Object.keys(T).map((k) => [k, true]));
      if (what === 'seed') (next('seed'), (seed.visible = true), set({ seen: 1, dawn: 0 }), u.drops[0].value.set(0.6, 22, s.t - 2.5), u.drops[1].value.set(0.2, 19, s.t - 1.2));
      if (what === 'tree') (next('currents'), (s.grow = 0.62), set({ seen: 1, dawn: 0.3, cur: 1, meet: -22 }), (tune.n = 0.22));
      if (what === 'grown') (next('pendulum'), (s.grow = 1), (s.th = -0.3), set({ seen: 1, dawn: 0.45, cur: 1, meet: 0 }), (tune.n = 0.5));
      if (what === 'ride') (next('top'), (s.grow = 1), (s.th = 0.52), (world.eye = 0), (world.move = () => {}), set({ seen: 1, dawn: 0.62, cur: 0.35, signs: 1, meet: 0 }));
      if (what === 'faces') (next('faces'), (s.grow = 1), (faces.grp.visible = true), set({ seen: 1, dawn: 1, faces: 1, signs: 0, cur: 0, meet: 0 }));
      u.grow.value = s.grow;
    },
  };
  world.views = [
    { name: '1-seed', at: [0.4, 9, 0, -0.03], prep: () => world.pose('seed') },
    { name: '2-tree-and-currents', at: [10, 46, 0.2, 0.22], prep: () => world.pose('tree') },
    { name: '3-tree-grown', at: [14, 58, 0.22, 0.3], prep: () => world.pose('grown') },
    { name: '4-ride', at: [0, 0, 0, 0], prep: () => world.pose('ride') },
    { name: '5-faces', at: [0, FZ + 122, 0, 0.3], prep: () => world.pose('faces') },
    { name: '6-cup', at: [0.5, FZ + 11.6, 0.2, -0.12], prep: () => world.pose('faces') },
    { name: '7-between', at: [0, FZ + 30, 0, 0.75], prep: () => world.pose('faces') },
    { name: '8-left-face', at: [5, FZ + 46, 0.5, 0.59], prep: () => world.pose('faces') },
    { name: '9-right-face', at: [-5, FZ + 46, -0.5, 0.68], prep: () => world.pose('faces') },
  ];
  return world;
}
