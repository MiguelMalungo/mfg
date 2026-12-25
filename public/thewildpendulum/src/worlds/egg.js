/*
 * World 8: The Cosmic Egg. Short 9, "The Universe Is an Egg".
 * Target pictures: refs/look/01-two-spheres.jpg (two spheres wound in fine gold lines, joined at a neck, with a
 * small ember sphere at the heart of the lower one, on a black ground with fine vertical ribs), and since 2026-11-30
 * two more the owner sent "to inspire": 17-bubble-of-now.jpg (the owner's "vibrating bubble of now": a great
 * see-through sphere wound with fine pale threads, a glowing worked heart in it with filaments raying out; beside it
 * a plume of striped ribbons, strings of beads, small marbled globes, hair-fine orbits looping through the black, a
 * small pale moon on a thread) and video/18-figure-of-light.mp4 ("sun behind a human figure shining over
 * everything": curtains of fine threads of light, the trace of something that moved).
 *
 * Read as Bentov's fountain: on the upper sphere the threads run from the place where everything pours out (its far
 * pole) down to the neck; there they crowd together, fan out over the lower sphere and wind in to the ember, which
 * swallows them. The two ends are back to back: go into the ember and you rise again at the fountain.
 *
 * What the two new pictures gave it (BUILD.md, world 8): the upper sphere is a see-through bubble of fine thread
 * with a worked, glowing heart (the now); at its far pole matter rises as plumes of striped ribbon and falls back
 * onto it; strings of beads and small marbled globes ride the stream with the specks; fine orbits loop through the
 * black; a small pale moon hangs on a thread, a pendulum that swings only while you travel. And the way you have come
 * hangs behind you as a curtain of fine threads of light: once you are drawn away, you see the whole of it round the
 * egg. (Nothing human: the figure of 18 is not here, only what its moving left in the air.)
 *
 * What you do: you are a speck in the stream. W (or Tune) carries you along the threads, A and D across them.
 * Time here is distance travelled: the stream moves only while you do, and a count of ticks climbs only then.
 * Go once round, through the ember; then you are drawn away, the whole figure hangs before you, and it
 * shrinks to a seed.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, vec4, float, int, uint, ivec2, positionWorld, positionGeometry, positionLocal, normalWorld, normalWorldGeometry, cameraPosition, uv, faceDirection,
  max, min, mix, smoothstep, step, exp, pow, dot, cross, length, normalize, fract, floor, abs, sin, cos, hash, sqrt, atan, select, clamp, fwidth,
  mx_noise_float, instanceIndex, time, attribute, varying, Fn, positionPrevious, velocity, modelWorldMatrix, modelWorldMatrixInverse,
  cameraWorldMatrix, textureLoad, instancedBufferAttribute,
} from 'three/tsl';
import { C, COL, PI, fineLine, ease, clamp01, leaveLayers, faceTheEye } from '../lib/look.js';
import { TX } from '../texts.js';

const RA = 34; // the upper sphere
const RB = 13; // the lower one is a horn torus of this radius (26 m across at its widest), its axis toward you
const CB = new THREE.Vector3(20, 0, 0);
const ZED = new THREE.Vector3(0, 0, 1);
const NXY = new THREE.Vector3(-1, 1, 0).normalize(); // in the picture's plane: from the lower sphere's middle to the neck
const AX = new THREE.Vector3(-1, 1, 0.16).normalize(); // the upper sphere's axis, from the neck to the fountain: it leans a little toward you
const NECK = CB.clone().addScaledVector(NXY, 2 * RB);
const OVER = 0.7; // the two spheres run into each other a very little: a narrow neck, where the threads are gathered
const CA = NECK.clone().addScaledVector(AX, RA - OVER);
const E1 = ZED.clone().addScaledVector(AX, -ZED.dot(AX)).normalize();
const E2 = new THREE.Vector3().crossVectors(AX, E1).normalize();
const B2 = new THREE.Vector3().crossVectors(ZED, NXY).normalize();
const QA = 0.72; // the upper sphere's share of the way round
const TWIST = 5.2; // how far the threads wind round on their way in to the ember
const RH = 11; // the bubble's heart (in 17 it is a third of the bubble across)
const smooth = (x) => ease(clamp01(x));
const CENTRE = CA.clone().add(CB).multiplyScalar(0.5).add(new THREE.Vector3(2, -2, 0));

/** The owner's reference 17, its colours as measured part by part (the plume, the heart, the beads, the bubble's skin). */
const P17 = {
  coral: '#CF7552', salmon: '#DC9A80', pink: '#DDA8A2', cream: '#E8D8BE', straw: '#E3CC8E', lilac: '#A694A6', mauve: '#BCA8AE',
  paleBlue: '#A3B3CA', dusk: '#77809E', amber: '#C9873F', foam: '#DA6A3C', gold: '#A88F5A', goldPale: '#C2A876',
};
const lin = (hex) => new THREE.Color(hex); // (a colour stored on a thread's points: THREE.Color keeps it linear)
/** Dice of a part's own, so that changing how many of one thing are made does not change another (BUILD.md, world 3). */
const dice = (s) => {
  let x = s;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
};

/** A point on the way round. q: 0 at the fountain, QA at the neck, 1 in the ember. lon: which thread. off: metres off the surface. */
function wayPoint(q, lon, off, out) {
  if (q < QA) {
    const th = (q / QA) * PI;
    const st = Math.sin(th);
    out.copy(E1).multiplyScalar(Math.cos(lon) * st).addScaledVector(E2, Math.sin(lon) * st).addScaledVector(AX, Math.cos(th));
    // (at the neck the two spheres touch: you pass on the side that faces out of the picture)
    const w = smooth((q / QA - 0.9) / 0.1);
    const nx = out.x * (1 - w), ny = out.y * (1 - w), nz = out.z * (1 - w) + w;
    // (and the way is drawn across the overlap to the neck itself, so that it meets the lower sphere's way)
    out.multiplyScalar(RA).add(CA).addScaledVector(AX, OVER * w);
    out.x += nx * off;
    out.y += ny * off;
    out.z += nz * off;
  } else {
    const t = (q - QA) / (1 - QA);
    const v = 0.985 * PI * t;
    const fan = smooth(t / 0.3);
    const phi = (lon - PI) * fan * 0.9 + t * t * TWIST;
    const cr = Math.cos(phi), sr = Math.sin(phi);
    const rho = RB * (1 + Math.cos(v));
    const w = 1 - smooth(t / 0.12);
    // the tube's own outward direction: outward round the rim, toward you over the face
    const nr = Math.cos(v) * (1 - w), nzz = Math.sin(v) * (1 - w) + w;
    out.copy(CB)
      .addScaledVector(NXY, cr * (rho + nr * off))
      .addScaledVector(B2, sr * (rho + nr * off))
      .addScaledVector(ZED, RB * Math.sin(v) + nzz * off);
  }
  return out;
}

/* ───────── fine thread ─────────
   Every thread here is a ribbon two triangles to a length, which the card turns square to your eye and shades as the
   round wire it stands for; a bead is a small flat disc shaded as a ball. As the Descent's iris is drawn (BUILD.md,
   world 3, "The lens: the iris"): a thread is never drawn finer than a pixel and a quarter (finer than that it breaks
   into dots as the eye turns): it is drawn that wide and as much dimmer. (The old threads were lines drawn on the
   spheres' own surface, a fixed share of the room between two lines: from close they were broad flat bands.) */
class Grow {
  constructor(T = Float32Array, n = 1 << 15) {
    this.T = T;
    this.a = new T(n);
    this.n = 0;
  }
  room(k) {
    if (this.n + k <= this.a.length) return;
    const b = new this.T(Math.max(this.a.length * 2, this.n + k));
    b.set(this.a);
    this.a = b;
  }
  put(...v) {
    this.room(v.length);
    for (const x of v) this.a[this.n++] = x;
  }
  get view() {
    return this.a.subarray(0, this.n);
  }
}
const ALONG = new THREE.Vector3();
class Threads {
  constructor() {
    this.pos = new Grow();
    this.alo = new Grow();
    this.wid = new Grow();
    this.cor = new Grow();
    this.col = new Grow();
    this.idx = new Grow(Uint32Array);
    this.lines = 0;
    this.beads = 0;
  }
  get points() {
    return this.pos.n / 3;
  }
  /** A thread through `pts`. w: how stout (half its width, metres), c: its colour (THREE.Color), tone: how bright;
   * each a number, or a function of (point i, t from 0 to 1 along it). */
  line(pts, w, c, tone = 1) {
    const n = pts.length;
    if (n < 2) return;
    this.lines++;
    const base = this.points;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      ALONG.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize();
      const ww = typeof w === 'function' ? w(i, t) : w;
      const cc = typeof c === 'function' ? c(i, t) : c;
      const tt = typeof tone === 'function' ? tone(i, t) : tone;
      for (const side of [-1, 1]) {
        this.pos.put(pts[i].x, pts[i].y, pts[i].z);
        this.alo.put(ALONG.x, ALONG.y, ALONG.z);
        this.wid.put(ww, tt, 0);
        this.cor.put(side, 0);
        this.col.put(cc.r, cc.g, cc.b);
      }
    }
    for (let i = 0; i < n - 1; i++) {
      const a = base + i * 2;
      this.idx.put(a, a + 1, a + 2, a + 2, a + 1, a + 3);
    }
  }
  /** A small ball: a disc of eight sides, a little larger than the ball, so that the ball lies within it. */
  bead(p, r, c, tone = 1) {
    this.beads++;
    const base = this.points, RIM = 8, OUT = 1 / Math.cos(PI / RIM);
    for (let k = 0; k <= RIM; k++) {
      this.pos.put(p.x, p.y, p.z);
      this.alo.put(0, 1, 0);
      this.wid.put(r, tone, 1);
      if (k) this.cor.put(Math.cos((k / RIM) * 2 * PI) * OUT, Math.sin((k / RIM) * 2 * PI) * OUT);
      else this.cor.put(0, 0);
      this.col.put(c.r, c.g, c.b);
      if (k) this.idx.put(base, base + k, base + 1 + (k % RIM));
    }
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.view.slice(), 3));
    g.setAttribute('along', new THREE.BufferAttribute(this.alo.view.slice(), 3));
    g.setAttribute('wide', new THREE.BufferAttribute(this.wid.view.slice(), 3));
    g.setAttribute('corner', new THREE.BufferAttribute(this.cor.view.slice(), 2));
    g.setAttribute('tint', new THREE.BufferAttribute(this.col.view.slice(), 3));
    g.setIndex(new THREE.BufferAttribute(this.idx.view.slice(), 1));
    g.computeBoundingSphere();
    return g;
  }
}

/**
 * How a thread is drawn. own: how much it shines of itself; lamp: how much it takes the light (from over your shoulder,
 * a little above and to the left, wherever you are: as the spheres were always lit here); shine: its glint.
 * far: { at, dim }: a thread on a see-through ball (centre `at`) is dimmer on the ball's far side, or the two sides'
 * threads fight. heat: { at, k }: the ember's glow on threads near it. beads: discs among the threads (they need
 * their corners cut away). gain: a number node the whole is multiplied by. light: a thread of light, added over what
 * is behind it (a dim thread finer than a pixel, drawn solid, would be darker than the ground it crosses).
 */
function threadMaterial(E, { least = 1.25, own = 0.3, lamp = 0.9, shine = 0.45, far = null, heat = null, beads = false, gain = null, light = false } = {}) {
  const FULL = E.Q.full;
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  if (light) Object.assign(m, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  m.fog = false;
  const wide = attribute('wide', 'vec3'), corner = attribute('corner', 'vec2'), along = attribute('along', 'vec3'), tint = attribute('tint', 'vec3');
  // (all of this in the figure's own frame and measure: it shrinks at the end)
  const eye = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz.sub(positionGeometry);
  const away = length(eye), toEye = eye.div(away);
  const across = normalize(cross(along, toEye).add(vec3(1e-6, 0, 0)));
  const toward = normalize(mix(cross(across, along), toEye, wide.z)); // (a thread's back is square to it; a bead's faces you)
  const up = cross(toward, across);
  // (within a metre and a half of the eye a thread thins away to a pixel's width: a centimetre of wire passing a hand's
  // breadth from the eye is drawn as a plank. Through the neck you pass among them.)
  const near = smoothstep(0.15, 1.5, away.mul(modelWorldMatrix.mul(vec4(1, 0, 0, 0)).xyz.length()));
  const drawn = max(wide.x.mul(near), E.pixelAngle.mul(away).mul((FULL ? least : Math.max(least, 1.6)) / 2));
  const placed = positionGeometry.add(across.mul(corner.x).add(up.mul(corner.y)).mul(drawn));
  m.positionNode = Fn(() => {
    positionPrevious.assign(placed); // (it moves as the card turns it: the smoothing over time needs to know)
    return placed;
  })();
  const world = (v) => modelWorldMatrix.mul(vec4(v, 0)).xyz;
  const aW = varying(normalize(world(across))), uW = varying(normalize(world(up))), tW = varying(normalize(world(toward)));
  const Vw = varying(normalize(world(toEye)));
  const c = varying(corner);
  let k = wide.x.mul(near).div(drawn).mul(wide.y);
  if (far) {
    const out = normalize(positionGeometry.sub(vec3(far.at.x, far.at.y, far.at.z)));
    k = k.mul(mix(float(far.dim), float(1), smoothstep(-0.3, 0.15, dot(out, toEye))));
  }
  const kv = varying(k);
  let col = varying(tint);
  if (heat) col = col.add(varying(COL.emberLit.mul(exp(length(positionGeometry.sub(vec3(heat.at.x, heat.at.y, heat.at.z))).mul(-heat.k))).mul(1.1)));
  const Nw = aW.mul(c.x).add(uW.mul(c.y)).add(tW.mul(sqrt(float(1).sub(dot(c, c).min(1)))));
  const side = normalize(vec3(Vw.z, 0, Vw.x.negate()).add(vec3(1e-5, 0, 0)));
  const L = normalize(Vw.mul(0.6).add(side.mul(-0.5)).add(vec3(0, 0.45, 0)));
  const nl = dot(Nw, L);
  const lam = max(nl, 0);
  const R = Nw.mul(nl.mul(2)).sub(L);
  const sp = pow(max(dot(R, Vw), 0), 14);
  let colour = col.mul(float(own).add(lam.mul(lamp))).add(col.add(0.3).mul(sp.mul(shine))).mul(kv);
  if (gain) colour = colour.mul(gain);
  m.colorNode = colour;
  if (beads) {
    m.opacityNode = step(dot(c, c), 1);
    m.alphaTest = 0.5;
  }
  if (light) {
    if (FULL) leaveLayers(m);
  } else if (FULL) {
    faceTheEye(m);
    m.mrtNode.outputNodes.velocity = velocity;
  }
  return m;
}

export default async function makeEgg(E) {
  const { player, rest, state, tune } = E;
  const FULL = E.Q.full;
  const STOUT = FULL ? 1 : 1.4; // (the lighter level has no smoothing over time: fewer threads there, each stouter)
  const scene = new THREE.Scene();
  // (thread: how much of the threads is left as the whole shrinks to a seed: they close up into beads of gold)
  const u = { travel: uniform(0), glow: uniform(1), seed: uniform(0), thread: uniform(1), heart: uniform(1), skin: uniform(1), beat: uniform(0.7), trailN: uniform(0) };
  const figure = new THREE.Group(); // the whole egg: it shrinks to a seed at the end
  scene.add(figure);
  const counts = {};

  // the ground of reference 01: black, with fine upright ribs of old gold all round you
  {
    const d = normalWorldGeometry; // (for a backdrop this is the way you look; normalWorld there is turned about)
    const az = atan(d.z, d.x).div(2 * PI);
    const rib = fineLine(az.mul(900), 0.1);
    const lvl = float(1).sub(pow(abs(d.y), 3));
    // (a breath of smoke in the dark behind the ribs. The owner's pictures for this place are clean black, and the
    // owner asked for it to be kept clean, so it is only just there. It was lib/air.js's cloud, some fifteen looks at
    // the noise for every pixel of the dark: measured on 2026-11-30, a third of the whole frame when the egg is seen
    // whole. One look now, slow and soft.)
    const sm = mx_noise_float(normalize(vec3(d.x, abs(d.y), d.z)).mul(2.2).add(vec3(0, time.mul(-0.004), time.mul(0.002)))).mul(0.5).add(0.5);
    const smoke = C('#3A2A12').mul(smoothstep(0.45, 0.85, sm)).mul(exp(abs(d.y).mul(-2.4))).mul(0.14);
    scene.backgroundNode = C('#0E0C04').add(COL.line.mul(rib.line.mul(rib.dim)).mul(lvl).mul(0.15)).add(C('#1B1608').mul(exp(abs(d.y).mul(-5))).mul(0.5)).add(smoke);
  }

  /* ───────── the bubble: the upper sphere, see-through, wound in fine thread ───────── */
  const bubble = new Threads();
  {
    // the threads of the stream, from the fountain to the neck: mostly old gold, some cream, coral and pale blue
    // (reference 01's gold, and 17's pale threads)
    const rnd = dice(17);
    const NM = FULL ? 300 : 120, NP = FULL ? 150 : 90;
    const GOLD = [lin(P17.gold), lin('#B79C66'), lin('#9A8455')], CREAM = lin(P17.cream), CORAL = lin(P17.coral);
    for (let i = 0; i < NM; i++) {
      const lon0 = ((i + 0.5 + (rnd() - 0.5) * 0.5) / NM) * 2 * PI;
      const th0 = (0.012 + 0.03 * rnd()) * PI;
      const a1 = (rnd() - 0.5) * 0.05, k1 = 1.5 + 2 * rnd(), p1 = rnd() * 2 * PI;
      const a2 = (rnd() - 0.5) * 0.016, k2 = 5 + 5 * rnd(), p2 = rnd() * 2 * PI;
      const lift = 0.03 + 0.05 * rnd(), p3 = rnd() * 2 * PI;
      const pick = rnd();
      const col = pick < 0.88 ? GOLD[i % 3] : pick < 0.96 ? CREAM : CORAL;
      const w = (0.011 + 0.01 * rnd() ** 2) * STOUT, tone = 0.8 + 0.4 * rnd();
      const pts = [];
      for (let j = 0; j <= NP; j++) {
        const th = th0 + (PI - 0.003 - th0) * (j / NP);
        const st = Math.sin(th);
        const lon = lon0 + (a1 * Math.sin(k1 * th + p1) + a2 * Math.sin(k2 * th + p2)) * Math.sqrt(st);
        const r = RA + lift + 0.05 * Math.sin(3 * th + p3);
        pts.push(new THREE.Vector3().copy(E1).multiplyScalar(Math.cos(lon) * st).addScaledVector(E2, Math.sin(lon) * st).addScaledVector(AX, Math.cos(th)).multiplyScalar(r).add(CA));
      }
      bubble.line(pts, w, col, tone);
    }
    // and threads that wander over it, looping: most near the fountain (reference 01's tangle at the far pole), some
    // anywhere, a few a little inside or outside the skin (17's)
    const NT = FULL ? 100 : 40;
    const d = new THREE.Vector3(), t = new THREE.Vector3(), tmp = new THREE.Vector3();
    const PALE = [lin(P17.paleBlue), lin(P17.cream), lin(P17.cream), lin(P17.coral), lin(P17.goldPale)];
    for (let i = 0; i < NT; i++) {
      const nearPole = rnd() < 0.65;
      const th = nearPole ? Math.acos(1 - rnd() * (1 - Math.cos(0.3 * PI))) : Math.acos(1 - 2 * rnd());
      const lon = rnd() * 2 * PI;
      d.copy(E1).multiplyScalar(Math.cos(lon) * Math.sin(th)).addScaledVector(E2, Math.sin(lon) * Math.sin(th)).addScaledVector(AX, Math.cos(th));
      t.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(d).normalize();
      let curv = (rnd() - 0.5) * 0.3, rr = RA + (rnd() - 0.6) * 1.4;
      const n = 30 + Math.floor(rnd() * 80), stepLen = 0.75;
      const pts = [];
      for (let k = 0; k < n; k++) {
        pts.push(tmp.copy(d).multiplyScalar(rr).add(CA).clone());
        d.addScaledVector(t, stepLen / RA).normalize();
        t.addScaledVector(d, -t.dot(d)).normalize();
        curv = Math.max(-0.4, Math.min(0.4, curv + (rnd() - 0.5) * 0.1));
        t.applyAxisAngle(d, curv * stepLen);
        rr = Math.max(RA - 1.6, Math.min(RA + 0.9, rr + (rnd() - 0.5) * 0.14));
      }
      const tone = 0.35 + 0.4 * rnd();
      bubble.line(pts, (0.006 + 0.007 * rnd()) * STOUT, PALE[Math.floor(rnd() * PALE.length)], (k2, tt) => tone * Math.sqrt(Math.sin(PI * tt)));
    }
    const mesh = new THREE.Mesh(bubble.geometry(), threadMaterial(E, { own: 0.32, lamp: 0.95, far: { at: CA, dim: 0.15 }, gain: u.glow.mul(u.thread) }));
    mesh.frustumCulled = false;
    figure.add(mesh);
    counts.bubble = { threads: bubble.lines, points: bubble.points };
  }
  // The far wall of the bubble, from within: dark, as reference 01's spheres are. What is inside the bubble (its heart,
  // its far threads) shows through the near threads; what lies beyond it does not (the lower sphere seen through it
  // was a muddle of wire).
  {
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
    m.fog = false;
    m.colorNode = C('#0B0903');
    const wall = new THREE.Mesh(new THREE.SphereGeometry(RA + 0.3, FULL ? 96 : 64, FULL ? 64 : 48), m);
    wall.position.copy(CA);
    wall.name = 'wall';
    figure.add(wall);
  }
  // the skin of the bubble: a faint film, seen only toward its edge
  {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    m.fog = false;
    const V = normalize(cameraPosition.sub(positionWorld));
    const nv = abs(dot(normalWorld, V));
    const rim = pow(float(1).sub(nv), 6);
    const off = smoothstep(30, 80, length(cameraPosition.sub(positionWorld)));
    m.colorNode = C(P17.mauve).mul(rim.mul(0.3)).mul(off).mul(u.skin).mul(u.seed.oneMinus());
    if (FULL) leaveLayers(m);
    const skin = new THREE.Mesh(new THREE.SphereGeometry(RA + 0.02, FULL ? 160 : 96, FULL ? 120 : 64), m);
    skin.position.copy(CA);
    skin.renderOrder = 2;
    figure.add(skin);
  }

  /* ───────── the bubble's heart: a swirled core ringed with cupped petals, glowing; filaments ray out of it ─────────
     17's heart is a rosette: a swirled middle of pale blue, lilac and cream, a ring of rounded scallops round it, coral
     toward its edge. Here it is seen from every side, so it is a ball of cupped petals set as a flower sets them (each
     a little further round than the last), coloured by the same swirl as the core beneath them and coral toward the
     edge as you see it, their hollows in shade; and the petals that face you sink into the core, so that from
     wherever you are its face is the swirl and its edge the ring of scallops. As you go round it they rise and sink:
     the "vibrating bubble of now". (A first try, knobs in colours thrown by dice, was a ball of sweets; the petals
     all standing were a golf ball.) */
  {
    const rnd = dice(29);
    const centreW = modelWorldMatrix.mul(vec4(CA.x, CA.y, CA.z, 1)).xyz;
    /** The swirl of the heart, for a way out from its middle. */
    const swirl = (n) => {
      const warp = mx_noise_float(n.mul(2.1).add(3.7));
      const warp2 = mx_noise_float(n.mul(4.3).add(warp.mul(1.4)));
      const band = sin(n.y.mul(7).add(n.x.mul(4)).add(warp.mul(6)).add(warp2.mul(2.2))).mul(0.5).add(0.5);
      const eddy = sin(length(n.xz.add(vec2(warp, warp2).mul(0.35))).mul(24).add(warp2.mul(3))).mul(0.5).add(0.5);
      const base = mix(mix(C(P17.dusk), C(P17.paleBlue), band), mix(C(P17.lilac), C(P17.cream), band), eddy);
      return mix(base, C(P17.salmon), smoothstep(0.35, 0.7, warp2).mul(0.55)); // (and a warm streak here and there)
    };
    const shadeHeart = (n, N, hollow = null, edge = 0.8) => {
      const V = normalize(cameraPosition.sub(positionWorld));
      const limb = smoothstep(0.62, 0.12, max(dot(n, V), 0));
      const side = normalize(vec3(V.z, 0, V.x.negate()).add(vec3(1e-5, 0, 0)));
      const L = normalize(V.mul(0.6).add(side.mul(-0.5)).add(vec3(0, 0.45, 0)));
      const lam = max(dot(N, L), 0);
      let c = mix(swirl(n), C(P17.coral), limb.mul(edge)).mul(float(0.4).add(lam.mul(0.45)));
      if (hollow) c = c.mul(hollow);
      return c.mul(u.heart).mul(u.glow);
    };
    // the core
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    m.colorNode = shadeHeart(normalize(positionGeometry), normalWorld);
    const core = new THREE.Mesh(new THREE.SphereGeometry(RH * 0.8, FULL ? 128 : 64, FULL ? 96 : 48), m);
    core.position.copy(CA);
    figure.add(core);
    // the petals: open cups, their mouths outward
    const NK = FULL ? 900 : 380;
    const feet = new Float32Array(NK * 3);
    const km = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    km.fog = false;
    km.colorNode = shadeHeart(normalize(positionWorld.sub(centreW)), normalWorld.mul(faceDirection), faceDirection.lessThan(0).select(float(0.55), float(1)), 0.75);
    {
      // (each petal sinks toward its foot on the core as it comes to face you: `foot` is where it stands, in the figure's frame)
      const foot = instancedBufferAttribute(new THREE.InstancedBufferAttribute(feet, 3));
      const eyeF = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz;
      const facing = dot(normalize(foot.sub(vec3(CA.x, CA.y, CA.z))), normalize(eyeF.sub(foot)));
      const stand = mix(float(0.08), float(1), smoothstep(0.82, 0.38, facing));
      km.positionNode = foot.add(positionLocal.sub(foot).mul(stand));
    }
    const cup = new THREE.SphereGeometry(1, FULL ? 14 : 10, FULL ? 7 : 5, 0, 2 * PI, 0, 0.5 * PI);
    const knobs = new THREE.InstancedMesh(cup, km, NK);
    const golden = PI * (3 - Math.sqrt(5));
    const mat4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3(), dir = new THREE.Vector3();
    const Y = new THREE.Vector3(0, 1, 0);
    const room = RH * 0.8 * Math.sqrt((4 * PI) / NK); // (how far apart the petals stand)
    const tilt = new THREE.Quaternion(), ax = new THREE.Vector3();
    for (let i = 0; i < NK; i++) {
      const y = 1 - (2 * (i + 0.5)) / NK, r = Math.sqrt(1 - y * y), a = golden * i;
      dir.set(Math.cos(a) * r, y, Math.sin(a) * r);
      const size = room * (0.48 + 0.3 * rnd());
      p4.copy(dir).multiplyScalar(RH * 0.8 + size * 0.45).add(CA);
      feet.set([CA.x + dir.x * RH * 0.8, CA.y + dir.y * RH * 0.8, CA.z + dir.z * RH * 0.8], i * 3);
      q4.setFromUnitVectors(Y, dir.clone().negate()); // (its closed end toward the middle)
      ax.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
      q4.premultiply(tilt.setFromAxisAngle(ax, 0.35 * rnd())); // (each leans a little its own way)
      s4.set(size, size * 0.85, size);
      knobs.setMatrixAt(i, mat4.compose(p4, q4, s4));
    }
    knobs.instanceMatrix.needsUpdate = true;
    knobs.frustumCulled = false;
    figure.add(knobs);
    // filaments raying out from it, coral and pale, kinked, thinning away
    const fil = new Threads();
    const NF = FULL ? 380 : 140;
    const FPAL = [lin(P17.coral), lin(P17.coral), lin(P17.amber), lin(P17.cream), lin(P17.paleBlue), lin(P17.salmon)];
    const t1 = new THREE.Vector3(), t2 = new THREE.Vector3();
    for (let i = 0; i < NF; i++) {
      dir.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
      t1.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(dir).normalize();
      t2.crossVectors(dir, t1);
      const r0 = RH * 0.84, r1 = RH + 1 + (RA - RH - 2) * rnd() ** 1.8;
      const a = 0.25 + 0.9 * rnd(), k = 2 + 4 * rnd(), ph = rnd() * 2 * PI, b = (rnd() - 0.5) * 0.8;
      const n = 22, pts = [];
      for (let j = 0; j <= n; j++) {
        const tt = j / n, r = r0 + (r1 - r0) * tt;
        pts.push(dir.clone().multiplyScalar(r).addScaledVector(t1, a * tt * Math.sin(k * tt * PI + ph)).addScaledVector(t2, b * tt * tt * (r1 - r0) * 0.15).add(CA));
      }
      const tone = 0.75 + 0.55 * rnd();
      fil.line(pts, (j, tt) => (0.012 + 0.008 * rnd()) * (1 - 0.6 * tt) * STOUT, FPAL[Math.floor(rnd() * FPAL.length)], (j, tt) => tone * (1 - 0.75 * tt));
    }
    const fm = new THREE.Mesh(fil.geometry(), threadMaterial(E, { own: 0.7, lamp: 0.45, shine: 0.25, gain: u.heart.mul(u.glow) }));
    fm.frustumCulled = false;
    figure.add(fm);
    counts.heart = { petals: NK, filaments: fil.lines };
  }

  /* ───────── the fountain: from the far pole matter rises in a column of striped ribbons and falls back all round ─────────
     Bentov's fountain, after 17's plume: a column of fine ribbons rises from the bright point, and at its top every
     ribbon bends outward its own way and arcs down onto the bubble, where the threads take it on. Each ribbon is a
     band of fine strands in one of 17's colours (coral, salmon, pink, cream, straw, lilac; some gold); some carry a
     string of small beads along their edge, and a foam of small coral beads rises with the column (17's coral foam).
     You begin under it, and ride out from beneath. (Six separate plumes were tried first: from outside they read as
     claws, and from beneath as a wall of sweets.) */
  {
    const rnd = dice(31);
    const strands = new Threads(), beads = new Threads();
    const PAL = [[P17.coral, 0.2], [P17.salmon, 0.18], [P17.pink, 0.14], [P17.cream, 0.14], [P17.straw, 0.1], [P17.lilac, 0.09], [P17.goldPale, 0.1], [P17.mauve, 0.05]];
    const pick = () => {
      let x = rnd();
      for (const [h, w] of PAL) if ((x -= w) <= 0) return h;
      return PAL[0][0];
    };
    const F = CA.clone().addScaledVector(AX, RA - 0.2); // where it pours out
    const NRIB = FULL ? 64 : 30, PER = FULL ? 9 : 6, NP = FULL ? 90 : 56;
    const radial = (ph, o) => o.copy(E1).multiplyScalar(Math.cos(ph)).addScaledVector(E2, Math.sin(ph));
    const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), P3 = new THREE.Vector3(), rd = new THREE.Vector3(), tg = new THREE.Vector3();
    const bez = (t, o) => {
      const a = 1 - t;
      return o.copy(P0).multiplyScalar(a * a * a).addScaledVector(P1, 3 * a * a * t).addScaledVector(P2, 3 * a * t * t).addScaledVector(P3, t * t * t);
    };
    for (let r = 0; r < NRIB; r++) {
      const ph = ((r + 0.5 + (rnd() - 0.5) * 0.6) / NRIB) * 2 * PI;
      radial(ph, rd);
      tg.crossVectors(AX, rd).normalize(); // (across the ribbon)
      const H = 10 + 7 * rnd(); // how high it rises before it bends
      const reach = 0.36 + 0.24 * rnd(); // how far from the pole it comes down (an angle on the bubble)
      const wide = 0.8 + 0.8 * rnd(); // the ribbon across, at its broadest
      const twist = (rnd() - 0.5) * 0.9; // (how far round the column it winds as it rises)
      const band = pick();
      // its line: up the column, then out, over and down onto the bubble
      const top = F.clone().addScaledVector(AX, H);
      const land = CA.clone().addScaledVector(AX, RA * Math.cos(reach)).addScaledVector(rd, RA * Math.sin(reach));
      const nL = land.clone().sub(CA).normalize();
      P0.copy(top);
      P1.copy(top).addScaledVector(AX, H * 0.45).addScaledVector(rd, 1.5);
      P2.copy(land).addScaledVector(nL, H * 0.9).addScaledVector(rd, 2);
      P3.copy(land);
      const COL = H / (H + 1.6 * F.distanceTo(land)); // (the column's share of the way)
      const line = [];
      for (let j = 0; j <= NP; j++) {
        const s = j / NP;
        const p = new THREE.Vector3();
        if (s < COL) {
          const t = s / COL, ang = ph + twist * (1 - t);
          p.copy(F).addScaledVector(AX, H * t).addScaledVector(radial(ang, new THREE.Vector3()), 0.25 + 0.55 * t);
        } else bez((s - COL) / (1 - COL), p);
        line.push(p);
      }
      const across = (s) => wide * (0.18 + 0.82 * Math.min(1, Math.max(0, (s - COL * 0.6) / 0.3))) * (1 - 0.35 * s);
      for (let k = 0; k < PER; k++) {
        const c = (k + 0.5) / PER - 0.5;
        const col = lin(rnd() < 0.18 ? pick() : band).multiplyScalar(0.8 + 0.35 * rnd());
        const end = 0.92 + 0.08 * rnd(), wob = rnd() * 6;
        const pts = [];
        for (let j = 0; j <= NP; j++) {
          const s = j / NP;
          if (s > end) break;
          const q = line[j].clone().addScaledVector(tg, c * across(s) + 0.02 * Math.sin(11 * s + wob));
          if (s > COL && q.distanceTo(CA) < RA + 0.12) break; // (where it has come down onto the bubble, it ends)
          pts.push(q);
        }
        const n = pts.length, tone = 0.85 + 0.3 * rnd();
        strands.line(pts, (j) => Math.max(0.0035, (across(j / NP) / PER) * 0.55) * (j > n - 6 ? (n - j) / 6 : 1), col, tone);
      }
      // a string of small beads along the outer edge of one ribbon in three
      if (rnd() < 0.34) {
        const bc = lin(rnd() < 0.5 ? P17.lilac : P17.mauve);
        for (let j = Math.round(NP * COL * 0.5); j < NP; j += 1) {
          const s = j / NP, q = line[j].clone().addScaledVector(tg, 0.5 * across(s) + 0.06);
          if (s > COL && q.distanceTo(CA) < RA + 0.2) break;
          beads.bead(q, 0.05 + 0.025 * Math.sin(j * 0.7), bc.clone().multiplyScalar(0.85 + 0.3 * rnd()), 0.95);
        }
      }
    }
    // the coral foam that rises with the column
    const FOAM = [lin(P17.foam), lin(P17.coral), lin(P17.amber), lin(P17.salmon), lin(P17.cream)];
    const NFm = FULL ? 1400 : 420;
    for (let i = 0; i < NFm; i++) {
      const t = rnd() ** 1.6, ang = rnd() * 2 * PI;
      const q = F.clone().addScaledVector(AX, 13 * t).addScaledVector(radial(ang, rd), (0.3 + 0.75 * t) * (0.7 + 0.6 * rnd()));
      beads.bead(q, 0.025 + 0.06 * rnd() ** 2, FOAM[Math.floor(rnd() * FOAM.length)], 0.9 + 0.3 * rnd());
    }
    const sm = new THREE.Mesh(strands.geometry(), threadMaterial(E, { own: 0.5, lamp: 0.6, shine: 0.3, gain: u.glow.mul(u.thread) }));
    const bm = new THREE.Mesh(beads.geometry(), threadMaterial(E, { own: 0.3, lamp: 0.85, shine: 0.6, beads: true, gain: u.glow.mul(u.thread) }));
    sm.frustumCulled = bm.frustumCulled = false;
    figure.add(sm, bm);
    counts.fountain = { strands: strands.lines, beads: beads.beads };
  }


  /* ───────── the lower sphere: rings winding in to the ember, on a dark body ───────── */
  {
    const rnd = dice(59);
    const rings = new Threads();
    const NR = FULL ? 124 : 72;
    const GOLD = [lin('#9A8455'), lin(P17.gold), lin('#A18E61')];
    for (let k = 0; k < NR; k++) {
      const v = ((k + 0.5) / NR) * 2 * PI; // round the tube: nought at the outer rim, half a turn at the ember
      if (Math.abs(v - PI) < 0.045 * PI) continue;
      const rho = RB * (1 + Math.cos(v)), z = RB * Math.sin(v);
      const n = Math.max(24, Math.round((2 * PI * rho) / 0.55));
      const p1 = rnd() * 2 * PI, p2 = rnd() * 2 * PI, p3 = rnd() * 2 * PI;
      const pts = [];
      for (let j = 0; j <= n; j++) {
        const a = (j / n) * 2 * PI;
        const rr = rho + 0.05 * Math.sin(5 * a + p1) + 0.025 * Math.sin(13 * a + p2) + 0.04 * Math.cos(v);
        pts.push(new THREE.Vector3(CB.x + Math.cos(a) * rr, CB.y + Math.sin(a) * rr, CB.z + z + 0.04 * Math.sin(v) + 0.03 * Math.sin(7 * a + p3)));
      }
      rings.line(pts, (0.011 + 0.008 * rnd()) * STOUT, GOLD[k % 3], 0.85 + 0.3 * rnd());
    }
    // the threads of the stream as they come through the neck and fan out over its face (reference 01's funnel),
    // fading as they wind in among the rings
    const NFAN = FULL ? 150 : 60;
    for (let i = 0; i < NFAN; i++) {
      const lon = ((i + 0.5 + (rnd() - 0.5) * 0.4) / NFAN) * 2 * PI;
      const pts = [];
      for (let j = 0; j <= 70; j++) pts.push(wayPoint(QA + (1 - QA) * 0.4 * (j / 70), lon, 0.07, new THREE.Vector3()));
      rings.line(pts, (0.009 + 0.006 * rnd()) * STOUT, GOLD[i % 3], (j, t) => 1.1 * (1 - smooth(t)));
    }
    // The neck: where reference 01 has a flowing funnel, the two spheres only touched. Threads now sweep off the
    // bubble a little before the neck, gather round it into a narrow waist, and spread again over the lower sphere's
    // rim: an hourglass of thread in the crotch between the two, through the middle of which your way passes.
    // (Each is a curve that leaves the bubble along its own thread and comes onto the lower sphere along the
    // matching way round the neck; their pulls toward one another make the waist.)
    {
      const NW = FULL ? 160 : 64;
      const from = new THREE.Vector3(), into = new THREE.Vector3(), tS = new THREE.Vector3(), tE = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
      const P0 = new THREE.Vector3(), P1 = new THREE.Vector3(), P2 = new THREE.Vector3(), P3 = new THREE.Vector3();
      // a point of the lower sphere, so far (`d`, metres) from the neck, in the way `rw` (square to the neck's axis)
      const lowerAt = (d, rw, o) => {
        const ph = (d / (2 * RB)) * rw.dot(B2), v = (d / RB) * rw.dot(ZED);
        const rr = RB * (1 + Math.cos(v));
        return o.copy(CB).addScaledVector(NXY, rr * Math.cos(ph)).addScaledVector(B2, rr * Math.sin(ph)).addScaledVector(ZED, RB * Math.sin(v) + 0.06);
      };
      const upperAt = (al, rw, o) => o.copy(CA).addScaledVector(AX, -RA * Math.cos(al)).addScaledVector(rw, (RA + 0.06) * Math.sin(al)).addScaledVector(AX, -0.06 * Math.cos(al));
      const rw = new THREE.Vector3();
      for (let i = 0; i < NW; i++) {
        const ps = ((i + 0.5 + (rnd() - 0.5) * 0.5) / NW) * 2 * PI;
        rw.copy(E1).multiplyScalar(Math.cos(ps)).addScaledVector(E2, Math.sin(ps));
        const al = 0.34 + 0.12 * rnd(), d = 9 + 5 * rnd();
        upperAt(al, rw, from);
        upperAt(al - 0.01, rw, a);
        tS.subVectors(a, from).normalize(); // (along the bubble's thread, toward the neck)
        lowerAt(d, rw, into);
        lowerAt(d - 0.1, rw, b);
        tE.subVectors(b, into).normalize(); // (along the lower sphere, back toward the neck)
        const k = 0.62 * (from.distanceTo(NECK) + into.distanceTo(NECK)) * (0.45 + 0.1 * rnd());
        P0.copy(from);
        P1.copy(from).addScaledVector(tS, k);
        P2.copy(into).addScaledVector(tE, k);
        P3.copy(into);
        const pts = [];
        for (let j = 0; j <= 48; j++) {
          const t = j / 48, m = 1 - t;
          pts.push(new THREE.Vector3().copy(P0).multiplyScalar(m * m * m).addScaledVector(P1, 3 * m * m * t).addScaledVector(P2, 3 * m * t * t).addScaledVector(P3, t * t * t));
        }
        rings.line(pts, (0.01 + 0.007 * rnd()) * STOUT, GOLD[i % 3], (j, t) => (0.75 + 0.4 * rnd()) * Math.min(1, Math.sin(PI * t) * 3));
      }
    }
    const rm = new THREE.Mesh(rings.geometry(), threadMaterial(E, { own: 0.3, lamp: 1.0, heat: { at: CB, k: 5.5 / (2 * RB) }, gain: u.glow.mul(u.thread) }));
    rm.frustumCulled = false;
    figure.add(rm);
    counts.lower = { threads: rings.lines };
  }
  // its dark body (and, as the whole shrinks, its bead)
  const lowerBody = (() => {
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const beadLight = max(dot(normalWorld, normalize(vec3(-0.4, 0.7, 0.6))), 0).mul(0.9).add(0.25);
    m.colorNode = mix(C('#0A0803'), COL.line.mul(beadLight), smoothstep(0.16, 0.6, u.seed));
    // (a horn torus closes over its middle: the ember there would be shut inside it. Open it about the ember.)
    m.opacityNode = step(RB * 0.42, length(positionGeometry.xy));
    m.alphaTest = 0.5;
    const mesh = new THREE.Mesh(new THREE.TorusGeometry(RB, RB * 0.9985, FULL ? 200 : 120, FULL ? 160 : 96), m);
    mesh.position.copy(CB);
    figure.add(mesh);
    return mesh;
  })();
  // the ember: itself finely lined (as reference 02's heart, worlds/plain.js)
  {
    const er = RB * 0.3;
    const emat = new THREE.MeshBasicNodeMaterial();
    emat.fog = false;
    const eN = normalWorld;
    const eV = normalize(cameraPosition.sub(positionWorld));
    const eSide = normalize(vec3(eV.z, 0, eV.x.negate()).add(vec3(1e-5, 0, 0)));
    const eL = normalize(eV.mul(0.6).add(eSide.mul(-0.7)).add(vec3(0, 0.25, 0)));
    const eLam = max(dot(eN, eL), 0);
    const rim = pow(float(1).sub(max(dot(eN, eV), 0)), 2.2);
    const eq = uv().y.mul(46);
    const efw = fwidth(eq);
    const eline = float(1).sub(smoothstep(0.1, float(0.1).add(efw), abs(fract(eq).sub(0.5)))).mul(float(1).sub(smoothstep(0.3, 0.9, efw)));
    const ember = mix(COL.emberShade, mix(COL.ember, COL.emberLit, 0.55), eLam.pow(0.9)).mul(float(1).sub(rim.mul(0.75))).mul(float(1).sub(eline.mul(0.22)));
    emat.colorNode = ember.mul(float(0.82).add(u.beat.mul(0.38))).add(COL.glow.mul(pow(eLam, 24)).mul(0.3)).mul(u.glow);
    const heart = new THREE.Mesh(new THREE.SphereGeometry(er, 72, 48), emat);
    heart.rotation.x = PI / 2; // its lines circle the same axis as the sphere's
    heart.position.copy(CB);
    figure.add(heart);
  }

  /* ───────── orbits: hair-fine threads looping through the black, far about the figure (17's) ───────── */
  {
    const rnd = dice(71);
    const orbits = new Threads();
    const NO = FULL ? 42 : 18;
    const OPAL = [lin('#8E9AA8'), lin('#8E9AA8'), lin('#C9BDA8'), lin('#C9BDA8'), lin(P17.amber), lin(P17.coral), lin(P17.goldPale)];
    const ax = new THREE.Vector3(), u0 = new THREE.Vector3(), v0 = new THREE.Vector3(), o = new THREE.Vector3();
    for (let i = 0; i < NO; i++) {
      // (large, and behind the figure as you see it whole: they are the dark's own threads, never across the egg)
      const a = 100 + 160 * rnd() ** 1.3, b = a * (0.45 + 0.55 * rnd());
      ax.set((rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.6, 1).normalize();
      u0.set(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(ax).normalize();
      v0.crossVectors(ax, u0);
      o.copy(CENTRE).add(new THREE.Vector3((rnd() - 0.5) * 60, (rnd() - 0.5) * 40, -60 - 60 * rnd()));
      const from = rnd() * 2 * PI, span = (0.35 + 0.65 * rnd()) * 2 * PI, wob = rnd() * 2 * PI;
      const n = Math.max(40, Math.round((span * a) / 2.4)), pts = [];
      for (let j = 0; j <= n; j++) {
        const t = from + (span * j) / n;
        pts.push(o.clone().addScaledVector(u0, a * Math.cos(t)).addScaledVector(v0, b * Math.sin(t)).addScaledVector(ax, 0.04 * a * Math.sin(3 * t + wob)));
      }
      const tone = 0.18 + 0.3 * rnd();
      orbits.line(pts, 0.012, OPAL[Math.floor(rnd() * OPAL.length)], (j, t) => tone * Math.min(1, Math.sin(PI * t) * 4));
    }
    const om = new THREE.Mesh(orbits.geometry(), threadMaterial(E, { least: 1.1, own: 0.8, lamp: 0.25, shine: 0, light: true, gain: u.glow.mul(u.thread.mul(0.6).add(0.4)) }));
    om.frustumCulled = false;
    figure.add(om);
    counts.orbits = orbits.lines;
  }

  /* ───────── the moon on its thread: a pendulum, low to the right, that swings only while you travel ───────── */
  const pendulum = (() => {
    const anchor = CENTRE.clone().add(new THREE.Vector3(-120, 140, -50));
    const bob = CENTRE.clone().add(new THREE.Vector3(-46, -40, -6));
    const g = new THREE.Group();
    g.position.copy(anchor);
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const lam = dot(normalWorld, normalize(vec3(-0.55, 0.55, 0.6))).mul(0.5).add(0.5);
    m.colorNode = C('#E6DFCF').mul(pow(lam, 1.6).mul(0.95).add(0.06)).mul(u.glow);
    const moon = new THREE.Mesh(new THREE.SphereGeometry(2.4, 64, 48), m);
    moon.position.copy(bob).sub(anchor);
    const th = new Threads();
    const pts = [];
    for (let j = 0; j <= 80; j++) pts.push(new THREE.Vector3().lerpVectors(new THREE.Vector3(), moon.position, j / 80).add(new THREE.Vector3(0, 0, 3 * Math.sin((PI * j) / 80))));
    th.line(pts, 0.03, lin('#C9BDA8'), 0.6);
    const tm = new THREE.Mesh(th.geometry(), threadMaterial(E, { own: 0.8, lamp: 0.2, shine: 0, gain: u.glow }));
    tm.frustumCulled = false;
    g.add(moon, tm);
    figure.add(g);
    const swingAxis = new THREE.Vector3().subVectors(bob, anchor).cross(ZED).normalize();
    return { g, swingAxis };
  })();

  /* ───────── the stream: specks, strings of beads and small marbled globes along the threads. They move only as far as you do. ───────── */
  const vA = uniform(AX), vZ = uniform(ZED), vE1 = uniform(E1), vE2 = uniform(E2), vN = uniform(NXY), vB2 = uniform(B2), vCA = uniform(CA), vCB = uniform(CB);
  /** The way round as the card works it out (wayPoint, above, as numbers for the card): lift is metres off the surface. */
  const flowAt = (q, lane, lift) => {
    const th = q.div(QA).mul(PI);
    const dirA = vE1.mul(cos(lane).mul(sin(th))).add(vE2.mul(sin(lane).mul(sin(th)))).add(vA.mul(cos(th)));
    const posA = vCA.add(dirA.mul(lift.add(RA)));
    const t = q.sub(QA).div(1 - QA).clamp(0, 1);
    const v = t.mul(0.985 * PI);
    const phi = lane.sub(PI).mul(smoothstep(0, 0.3, t)).mul(0.9).add(t.mul(t).mul(TWIST));
    const out = cos(v).add(1).mul(RB).add(cos(v).mul(lift));
    const posB = vCB.add(vN.mul(cos(phi).mul(out))).add(vB2.mul(sin(phi).mul(out))).add(vZ.mul(sin(v).mul(RB).add(sin(v).max(0.25).mul(lift))));
    return select(q.lessThan(QA), posA, posB);
  };
  const COUNT = FULL ? (E.quality === 'high' ? 200000 : 120000) : 50000;
  {
    const i = instanceIndex;
    const lane = hash(i).mul(2 * PI);
    const p0 = hash(i.add(COUNT));
    const r1 = hash(i.add(COUNT * 2));
    const q = fract(p0.add(u.travel.mul(r1.mul(1.3).add(1.4))));
    // (a little spray where it pours out)
    const th = q.div(QA).mul(PI);
    const lift = select(q.lessThan(QA), exp(th.mul(-5)).mul(r1).mul(0.16 * RA).add(r1.mul(0.2)), r1.mul(0.14));
    const world = flowAt(q, lane, lift);
    const m = new THREE.SpriteNodeMaterial();
    m.transparent = false;
    m.depthWrite = true;
    m.fog = false;
    m.positionNode = world;
    const dist = length(world.sub(cameraPosition));
    const own = float(0.022).mul(r1.mul(0.9).add(0.55));
    const pixel = dist.mul(E.pixelAngle).mul(1.1);
    // (from far off the figure is a drawing in line: the specks are for when you are among them; and none in your face)
    const nearby = smoothstep(125, 70, dist), close = smoothstep(0.7, 2.2, dist);
    m.scaleNode = max(own, pixel).mul(close).mul(u.seed.oneMinus().max(0.02)).mul(nearby.greaterThan(0.01).select(float(1), float(0)));
    const d = length(uv().sub(0.5));
    m.opacityNode = smoothstep(0.5, 0.44, d);
    m.alphaTest = 0.5;
    const tone = mix(COL.line, COL.lit, fract(r1.mul(7.31)).pow(2));
    // brightest where it pours out and where it is swallowed
    const hot = exp(q.mul(-14)).add(smoothstep(0.93, 1.0, q).mul(1.2));
    m.colorNode = tone.mul(float(0.7).add(hot.mul(1.6))).mul(clamp(own.div(pixel), 0.3, 1.0)).mul(nearby).mul(float(1).sub(smoothstep(0.93, 0.996, q).mul(0.85))).mul(u.glow);
    const stream = new THREE.Sprite(m);
    stream.count = COUNT;
    stream.frustumCulled = false;
    stream.name = 'specks';
    figure.add(stream);
  }
  /** A small ball for the card: drawn as a disc that faces you, its round worked out from where in the disc a pixel is. */
  const ballShade = (col, { light = 0.95, low = 0.2, glint = 0.5 } = {}) => {
    const d = uv().sub(0.5).mul(2);
    const rr = dot(d, d);
    const nV = vec3(d.x, d.y, sqrt(float(1).sub(rr).max(0)));
    const Lv = normalize(vec3(-0.45, 0.62, 0.64));
    const lam = max(dot(nV, Lv), 0);
    const sp = pow(max(dot(nV, normalize(Lv.add(vec3(0, 0, 1)))), 0), 40);
    return { colour: col.mul(float(low).add(lam.mul(light))).add(sp.mul(glint)), opacity: step(rr, 1), nV };
  };
  const BEAD_PER = 12, BEAD_STRINGS = FULL ? 650 : 240;
  {
    // strings of beads riding the threads: a dozen to a string, one after another along the same thread
    const j = instanceIndex.div(uint(BEAD_PER)), k = float(instanceIndex.mod(uint(BEAD_PER)));
    const lane = hash(j.add(7)).mul(2 * PI), p0 = hash(j.add(9101)), r1 = hash(j.add(3301)), sz = hash(j.add(5501));
    const q = fract(p0.add(u.travel.mul(r1.mul(1.1).add(1.2))).sub(k.mul(0.0017)));
    const lift = float(0.2).add(r1.mul(0.45)).add(sin(k.mul(0.8).add(r1.mul(20))).mul(0.05));
    const world = flowAt(q, lane, lift);
    const m = new THREE.SpriteNodeMaterial();
    m.transparent = false;
    m.depthWrite = true;
    m.fog = false;
    m.positionNode = world;
    const dist = length(world.sub(cameraPosition));
    const own = float(0.032).add(sz.mul(0.03)).mul(select(k.equal(5), float(1.6), float(1)));
    const pixel = dist.mul(E.pixelAngle).mul(1.2);
    const nearby = smoothstep(140, 80, dist), close = smoothstep(0.6, 1.6, dist);
    m.scaleNode = max(own, pixel).mul(close).mul(u.seed.oneMinus().max(0.02)).mul(nearby.greaterThan(0.01).select(float(1), float(0)));
    const h = hash(instanceIndex.add(911));
    const col = select(h.lessThan(0.4), C('#B39A62'), select(h.lessThan(0.6), C(P17.cream), select(h.lessThan(0.78), C(P17.coral), select(h.lessThan(0.9), C(P17.salmon), C(P17.paleBlue)))));
    const b = ballShade(col);
    m.opacityNode = b.opacity;
    m.alphaTest = 0.5;
    m.colorNode = b.colour.mul(clamp(own.div(pixel), 0.3, 1)).mul(nearby).mul(float(1).sub(smoothstep(0.95, 0.996, q).mul(0.85))).mul(u.glow);
    const s = new THREE.Sprite(m);
    s.count = BEAD_PER * BEAD_STRINGS;
    s.frustumCulled = false;
    figure.add(s);
  }
  const GLOBES = FULL ? 70 : 28;
  {
    // small marbled globes, carried a little above the threads
    const i = instanceIndex;
    const lane = hash(i.add(31)).mul(2 * PI), p0 = hash(i.add(57)), r1 = hash(i.add(83)), sz = hash(i.add(101)), hc = hash(i.add(131));
    const q = fract(p0.add(u.travel.mul(r1.mul(0.6).add(0.9))));
    const rad = float(0.06).add(sz.mul(sz).mul(0.2));
    const world = flowAt(q, lane, rad.add(0.8).add(r1.mul(3.2)));
    const m = new THREE.SpriteNodeMaterial();
    m.transparent = false;
    m.depthWrite = true;
    m.fog = false;
    m.positionNode = world;
    const dist = length(world.sub(cameraPosition));
    const pixel = dist.mul(E.pixelAngle).mul(1.5);
    const nearby = smoothstep(160, 90, dist), close = smoothstep(1.6, 4.5, dist);
    m.scaleNode = max(rad.mul(2), pixel).mul(close).mul(u.seed.oneMinus().max(0.02)).mul(nearby.greaterThan(0.01).select(float(1), float(0)));
    // two colours each, marbled: bands turned about by the noise, in the globe's own frame (the view's, turned by its number)
    const c1 = select(hc.lessThan(0.3), C(P17.coral), select(hc.lessThan(0.55), C(P17.cream), select(hc.lessThan(0.75), C(P17.paleBlue), C(P17.straw))));
    const c2 = select(hc.lessThan(0.2), C(P17.lilac), select(hc.lessThan(0.5), C(P17.salmon), select(hc.lessThan(0.8), C(P17.dusk), C(P17.coral))));
    const b0 = ballShade(vec3(1), { glint: 0 });
    const nW = cameraWorldMatrix.mul(vec4(b0.nV, 0)).xyz;
    const g = nW.add(vec3(sz.mul(17), r1.mul(13), p0.mul(11)));
    const w = mx_noise_float(g.mul(1.6));
    const bands = sin(nW.y.mul(5).add(nW.x.mul(2.2)).add(w.mul(4.5)).add(sz.mul(30))).mul(0.5).add(0.5);
    const col = mix(c1, c2, smoothstep(0.3, 0.7, bands));
    const b = ballShade(col, { light: 0.9, low: 0.18, glint: 0.4 });
    m.opacityNode = b.opacity;
    m.alphaTest = 0.5;
    m.colorNode = b.colour.mul(clamp(rad.mul(2).div(pixel), 0.4, 1)).mul(nearby).mul(u.glow);
    const s = new THREE.Sprite(m);
    s.count = GLOBES;
    s.frustumCulled = false;
    figure.add(s);
  }

  /* ───────── the way you have come: a curtain of fine threads of light (reference 18) ─────────
     Each point of your way (every 40 cm; when there is no more room, every other one is let go and the gap doubled)
     is written into a small picture: where it was, a little above your eye, and the thread beneath it. From
     each, fine threads hang down to the threads below, a little behind and to one side, as the light hangs from the
     moving arms in the owner's video; a brighter one runs along the way itself. Read by the card, so that a step
     costs the writing of one point. */
  const trail = (() => {
    const MAX = FULL ? 1024 : 512, H = FULL ? 4 : 2, NPH = 8;
    const data = new Float32Array(MAX * 2 * 4);
    const tex = new THREE.DataTexture(data, MAX, 2, THREE.RGBAFormat, THREE.FloatType);
    tex.minFilter = tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    const tr = { MAX, n: 0, gap: 0.4, stroke: 1, last: new THREE.Vector3(), lastQ: 0 };
    tr.clear = () => {
      data.fill(0);
      tr.n = 0;
      tr.gap = 0.4;
      tr.stroke = 1;
      tex.needsUpdate = true;
      u.trailN.value = 0;
    };
    tr.add = (top, foot, newStroke = false) => {
      if (newStroke) tr.stroke++;
      if (tr.n >= MAX) {
        for (let i = 0; i < MAX / 2; i++) {
          data.copyWithin(i * 4, i * 8, i * 8 + 4);
          data.copyWithin((MAX + i) * 4, (MAX + 2 * i) * 4, (MAX + 2 * i) * 4 + 4);
        }
        data.fill(0, (MAX / 2) * 4, MAX * 4);
        data.fill(0, (MAX + MAX / 2) * 4);
        tr.n = MAX / 2;
        tr.gap *= 2;
      }
      const i = tr.n++;
      data.set([top.x, top.y, top.z, tr.stroke], i * 4);
      data.set([foot.x, foot.y, foot.z, tr.stroke], (MAX + i) * 4);
      tr.last.copy(foot);
      tex.needsUpdate = true;
      u.trailN.value = tr.n - 1;
    };
    // the hanging threads
    {
      const n = MAX * H;
      const hang = new Float32Array(n * NPH * 2 * 3), cor = new Float32Array(n * NPH * 2 * 2), idx = new Uint32Array(n * (NPH - 1) * 6);
      let v = 0, x = 0;
      for (let t = 0; t < n; t++) {
        const base = v;
        for (let j = 0; j < NPH; j++) for (const side of [-1, 1]) {
          hang.set([Math.floor(t / H), t % H, j / (NPH - 1)], v * 3);
          cor.set([side, 0], v * 2);
          v++;
        }
        for (let j = 0; j < NPH - 1; j++) {
          const a = base + j * 2;
          idx.set([a, a + 1, a + 2, a + 2, a + 1, a + 3], x);
          x += 6;
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v * 3), 3));
      g.setAttribute('hang', new THREE.BufferAttribute(hang, 3));
      g.setAttribute('corner', new THREE.BufferAttribute(cor, 2));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      const m = curtainMaterial(false);
      const mesh = new THREE.Mesh(g, m);
      mesh.frustumCulled = false;
      figure.add(mesh);
    }
    // the way itself
    {
      const hang = new Float32Array(MAX * 2 * 2 * 3), cor = new Float32Array(MAX * 2 * 2 * 2), idx = new Uint32Array(MAX * 6);
      let v = 0;
      for (let i = 0; i < MAX; i++) {
        for (const tt of [0, 1]) for (const side of [-1, 1]) {
          hang.set([i, 0, tt], v * 3);
          cor.set([side, 0], v * 2);
          v++;
        }
        const a = i * 4;
        idx.set([a, a + 1, a + 2, a + 2, a + 1, a + 3], i * 6);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(v * 3), 3));
      g.setAttribute('hang', new THREE.BufferAttribute(hang, 3));
      g.setAttribute('corner', new THREE.BufferAttribute(cor, 2));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      const mesh = new THREE.Mesh(g, curtainMaterial(true));
      mesh.frustumCulled = false;
      figure.add(mesh);
    }
    function curtainMaterial(isWay) {
      const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      m.fog = false;
      const hg = attribute('hang', 'vec3'), corner = attribute('corner', 'vec2');
      const i = hg.x, tt = hg.z;
      const id = uint(i.mul(4).add(hg.y));
      const h1 = hash(id), h2 = hash(id.add(7919)), h3 = hash(id.add(104729));
      const top = textureLoad(tex, ivec2(int(i), int(0)));
      let a, b, ok;
      if (isWay) {
        const nx = textureLoad(tex, ivec2(int(min(i.add(1), MAX - 1)), int(0)));
        a = top.xyz;
        b = nx.xyz;
        ok = step(0.5, top.w).mul(step(abs(nx.w.sub(top.w)), 0.01));
      } else {
        const bot = textureLoad(tex, ivec2(int(i), int(1)));
        // (straight down to the threads below, as a fringe hangs; a little to one side, and swaying out between its ends)
        const aside = vec3(h2.sub(0.5), h3.sub(0.5), h1.sub(0.5)).mul(0.45);
        a = top.xyz;
        b = bot.xyz.add(aside);
        ok = step(0.5, top.w).mul(step(abs(bot.w.sub(top.w)), 0.01));
      }
      const pt = mix(a, b, tt).add(isWay ? vec3(0) : vec3(h3.sub(0.5), h1.sub(0.5), h2.sub(0.5)).mul(sin(tt.mul(PI))).mul(0.22));
      const along = normalize(b.sub(a).add(vec3(0, 1e-5, 0)));
      const eye = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz.sub(pt);
      const away = length(eye), toEye = eye.div(away);
      const across = normalize(cross(along, toEye).add(vec3(1e-6, 0, 0)));
      const w = isWay ? float(0.01) : float(0.005).add(h2.mul(0.005));
      const drawn = max(w, E.pixelAngle.mul(away).mul(FULL ? 0.62 : 0.8));
      const placed = mix(a, pt.add(across.mul(corner.x).mul(drawn)), ok);
      m.positionNode = Fn(() => {
        positionPrevious.assign(placed);
        return placed;
      })();
      // brightest along the way and where it hangs from it; the newest few come in gently, and none in your face
      const age = u.trailN.sub(i);
      const tone = isWay ? float(0.8) : float(1).sub(tt.mul(0.45)).mul(h3.mul(0.6).add(0.7));
      const k = varying(w.div(drawn).mul(tone).mul(smoothstep(0, 4, age)).mul(smoothstep(0.9, 2.6, away)));
      m.colorNode = vec3(1.0, 0.7, 0.34).mul(k).mul(1.1).mul(u.glow).mul(u.thread);
      if (FULL) leaveLayers(m);
      return m;
    }
    return tr;
  })();

  /* ───────── as the whole shrinks: the threads close up, and it is two beads of gold ───────── */
  const body = (() => {
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const beadLight = max(dot(normalWorld, normalize(vec3(-0.4, 0.7, 0.6))), 0).mul(0.9).add(0.25);
    m.colorNode = mix(C('#0C0A03'), COL.line.mul(beadLight), smoothstep(0.16, 0.6, u.seed));
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(RA + 0.35, 96, 64), m);
    mesh.position.copy(CA);
    mesh.visible = false;
    figure.add(mesh);
    return mesh;
  })();

  /** How far the whole has closed up into a seed (0 to 1): the threads go out as the bodies behind them turn to gold
   * (a thread drawn solid and dimmed to nothing is black, and would cover the bead; and bodies left dark once the
   * threads had gone hung there for a moment as two dark balls). */
  const specks = figure.getObjectByName('specks');
  const wall = figure.getObjectByName('wall');
  const threadMeshes = [];
  figure.traverse((o) => o.isMesh && o.geometry.getAttribute('wide') && threadMeshes.push(o));
  const seedAt = (k) => {
    u.seed.value = k;
    u.thread.value = 1 - smooth((k - 0.1) / 0.3);
    for (const m of threadMeshes) m.visible = u.thread.value > 0.005 || m.material.transparent;
    body.visible = k > 0.2;
  };

  /* ───────── the hours: twelve rings standing across the stream ─────────
     Time here is the way travelled, so the hours are places on it. Each ring is a clock's face of fine gold wire, with a
     bead for every hour gone: one on the first, a full round on the twelfth. Steer through one and it rings and stays
     lit. They stand to the left and right of a straight ride, so you have to cross the threads to reach them.
     (2026-12-24, for the owner's "it should be more clear if there is a puzzle to complete"; not from the script.) */
  const HOURS = 12, RING = 3.7;
  const gates = [];
  const hourU = { lit: null, next: uniform(-1), k: uniform(1) };
  const hoursG = new THREE.Group();
  hoursG.name = 'hours';
  {
    // evenly spaced along the way itself
    const way = [[0, 0.03]];
    const p0 = wayPoint(0.03, 0.2, 2.6, new THREE.Vector3()), p1 = new THREE.Vector3();
    for (let i = 1; i <= 600; i++) {
      const q = 0.03 + (0.945 - 0.03) * (i / 600);
      wayPoint(q, 0.2, 2.6, p1);
      way.push([way[i - 1][0] + p1.distanceTo(p0), q]);
      p0.copy(p1);
    }
    const total = way[600][0];
    const qAt = (m) => way[way.findIndex((w) => w[0] >= m)]?.[1] ?? 0.945;
    const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1);
    for (let k = 0; k < HOURS; k++) {
      const q = qAt(13 + ((total - 13) * k) / (HOURS - 1));
      const lon = 0.2 + 0.42 * Math.sin(k * 1.25 + 0.6) * (q < 0.12 ? 1.5 : 1);
      const at = wayPoint(q, lon, 2.6, new THREE.Vector3());
      wayPoint(q + 0.002, lon, 2.6, Z).sub(at).normalize();
      wayPoint(q, lon, 3.6, Y).sub(at);
      Y.addScaledVector(Z, -Y.dot(Z)).normalize();
      X.crossVectors(Y, Z);
      // (at the rim of the ember the way is narrow, and the last ones with it)
      const r = RING * (1 - 0.34 * smooth((q - 0.84) / 0.1));
      gates.push({ q, lon, at, r, rung: false, m: M.makeBasis(X, Y, Z).setPosition(at).scale(ONE.setScalar(r / RING)).clone() });
      ONE.set(1, 1, 1);
    }
    const lit = (hourU.lit = new THREE.InstancedBufferAttribute(new Float32Array(HOURS * 2), 2)); // how lit it is; how long ago it rang (1 to 0)
    lit.setUsage(THREE.DynamicDrawUsage);
    // the wire: two rings, and twelve short marks
    const pos = [], nor = [], idx = [];
    const add = (g) => {
      const b = pos.length / 3;
      pos.push(...g.attributes.position.array);
      nor.push(...g.attributes.normal.array);
      for (const i of g.index.array) idx.push(b + i);
    };
    add(new THREE.TorusGeometry(RING, 0.05, 8, 160));
    add(new THREE.TorusGeometry(RING - 0.34, 0.02, 6, 140));
    for (let i = 0; i < 12; i++) {
      const g = new THREE.CylinderGeometry(0.022, 0.022, i % 3 ? 0.2 : 0.42, 6);
      const a = (i / 12) * 2 * PI, R0 = RING - (i % 3 ? 0.13 : 0.24);
      g.applyMatrix4(new THREE.Matrix4().makeRotationZ(-a).multiply(new THREE.Matrix4().makeTranslation(0, R0, 0)));
      add(g);
    }
    const wire = new THREE.BufferGeometry();
    wire.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    wire.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    wire.setAttribute('lit', lit);
    wire.setIndex(idx);
    const shade = (tint, which, state) => {
      const n = normalWorld, V = normalize(cameraPosition.sub(positionWorld));
      const lamp = max(dot(n, normalize(vec3(-0.4, 0.7, 0.6))), 0).mul(0.75).add(pow(max(dot(n, V), 0), 2).mul(0.35)).add(0.2);
      const on = state.x, just = state.y;
      const nextUp = smoothstep(0.6, 0.0, abs(which.sub(hourU.next)));
      const breath = sin(time.mul(3.1)).mul(0.5).add(0.5);
      return mix(tint.mul(lamp.mul(0.62)), COL.glow.mul(lamp.mul(0.8).add(0.55)), max(on, nextUp.mul(breath.mul(0.3).add(0.32)))).mul(just.mul(1.8).add(1)).mul(u.thread).mul(hourU.k);
    };
    const wm = new THREE.MeshBasicNodeMaterial();
    wm.fog = false;
    wm.colorNode = shade(COL.lineHi, float(instanceIndex), attribute('lit', 'vec2'));
    const wires = new THREE.InstancedMesh(wire, wm, HOURS);
    gates.forEach((g, k) => wires.setMatrixAt(k, g.m));
    // the beads: as many as the hours gone
    const N = (HOURS * (HOURS + 1)) / 2;
    const bg = new THREE.SphereGeometry(0.17, 20, 14);
    const own = new THREE.InstancedBufferAttribute(new Float32Array(N), 1);
    const beadLit = new THREE.InstancedBufferAttribute(new Float32Array(N * 2), 2);
    beadLit.setUsage(THREE.DynamicDrawUsage);
    bg.setAttribute('gate', own);
    bg.setAttribute('lit', beadLit);
    const bm = new THREE.MeshBasicNodeMaterial();
    bm.fog = false;
    bm.colorNode = shade(COL.emberLit.mul(1.25), attribute('gate', 'float'), attribute('lit', 'vec2'));
    const beads = new THREE.InstancedMesh(bg, bm, N);
    let i = 0;
    gates.forEach((g, k) => {
      for (let h = 1; h <= k + 1; h++, i++) {
        const a = (h / 12) * 2 * PI;
        own.array[i] = k;
        beads.setMatrixAt(i, M.makeTranslation(Math.sin(a) * RING, Math.cos(a) * RING, 0).premultiply(g.m));
      }
    });
    // and the ring that runs out from one as it sounds
    const rg = new THREE.PlaneGeometry(RING * 4.4, RING * 4.4);
    rg.setAttribute('lit', lit);
    const rm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    rm.fog = false;
    const rr = length(uv().sub(0.5)).mul(4.4 * RING).div(RING); // (1 at the ring's own wire)
    const just = attribute('lit', 'vec2').y;
    const go = just.oneMinus();
    const wave = (d) => exp(rr.sub(go.mul(1.15).add(1 - d)).div(0.022).pow(2).negate()).mul(step(1 - d, rr));
    rm.colorNode = COL.glow.mul(wave(0).add(wave(0.12).mul(0.5)).add(wave(0.24).mul(0.25)).add(exp(abs(rr.sub(1)).mul(-7)).mul(0.35))).mul(just.mul(just)).mul(smoothstep(2.2, 1.8, rr)).mul(u.thread);
    if (FULL) leaveLayers(rm);
    const waves = new THREE.InstancedMesh(rg, rm, HOURS);
    gates.forEach((g, k) => waves.setMatrixAt(k, g.m));
    waves.renderOrder = 6;
    for (const me of [wires, beads, waves]) (me.frustumCulled = false), hoursG.add(me);
    figure.add(hoursG);
    hourU.show = () => {
      let b = 0;
      gates.forEach((g, k) => {
        const [on, just2] = [g.on ?? 0, g.just ?? 0];
        lit.array[k * 2] = on, lit.array[k * 2 + 1] = just2;
        for (let h = 0; h <= k; h++, b++) (beadLit.array[b * 2] = on), (beadLit.array[b * 2 + 1] = just2);
      });
      lit.needsUpdate = beadLit.needsUpdate = true;
      waves.visible = gates.some((g) => (g.just ?? 0) > 0.002);
    };
    hourU.show();
  }
  /** From where you were to where you are: an hour you have gone through rings. */
  const passHours = (q0, q1) => {
    if (Math.abs(q1 - q0) > 0.2) return;
    for (const [k, g] of gates.entries()) {
      if (g.rung || (g.q - q0) * (g.q - q1) > 0) continue;
      if (wayPoint(g.q, s.lon, 2.6, dA).distanceTo(g.at) > g.r * 0.98) continue;
      g.rung = true;
      g.just = 1;
      s.lastHour = k;
      s.hours++;
    }
  };

  /* ───────── what you do here ───────── */
  const s = { hours: 0, lastHour: -1, vs: 0, q: 0.03, lon: 0.2, travel: 0, metres: 0, ticks: 0, t: 0, stage: 0, phase: 'ride', pt: 0, lookIdle: 0, ly: 0, lp: 0, steer: -1, flash: -1, target: new THREE.Vector3(), said: {} };
  const TXE = TX.egg;
  const here = new THREE.Vector3();
  const from = new THREE.Vector3();
  // Where the eye rests once you are drawn away, and where you are drawn to: a little higher and further than before
  // the fountain was there, so that it stands in the picture too (it was 140 m off, looking at the middle).
  const AIM = CENTRE.clone().add(new THREE.Vector3(0, 6, 0));
  const VANTAGE = AIM.clone().add(new THREE.Vector3(0, 0, 150));
  const say = (k, sec = 9) => {
    if (s.said[k]) return;
    s.said[k] = true;
    E.say(TXE[k], sec);
  };
  // The eye here is not the walker's (which keeps its head level): the stream banks you with the surface it runs
  // over, so that the threads are always beneath you. fwd/up: where the eye rests; s.ly/s.lp: your own glance,
  // off that line.
  const fwd = new THREE.Vector3(0, 0, -1);
  const up = new THREE.Vector3(0, 1, 0);
  const rgt = new THREE.Vector3();
  const tf = new THREE.Vector3();
  const tu = new THREE.Vector3();
  const basis = new THREE.Matrix4();
  const dA = new THREE.Vector3();
  const dB = new THREE.Vector3();
  const top = new THREE.Vector3();
  const foot = new THREE.Vector3();
  /** How many metres of the way one whole unit of q is worth, here (the threads swing wide round the lower sphere). */
  const metresPerQ = (q, lon) => {
    wayPoint(Math.max(0, q - 5e-4), lon, 2.6, dA);
    wayPoint(Math.min(1, q + 5e-4), lon, 2.6, dB);
    return Math.max(25, dA.distanceTo(dB) / 1e-3);
  };
  const frame = (k) => {
    if (s.phase === 'ride' || s.phase === 'rise') {
      // the eye rests on the threads some nine metres on
      wayPoint(Math.min(0.995, s.q + 9 / metresPerQ(s.q, s.lon)), s.lon, 0.4, here);
      tf.copy(here).sub(player.pos).normalize();
      wayPoint(s.q, s.lon, 3.6, here);
      tu.copy(here).sub(player.pos).normalize();
    } else {
      tf.copy(s.phase === 'look' ? s.target : AIM).sub(player.pos).normalize();
      tu.set(0, 1, 0);
    }
    fwd.lerp(tf, k).normalize();
    up.lerp(tu, k).normalize();
  };
  /** Your way, written for the curtain: a point where you are now (unless the last is still near), or a new stroke. */
  const mark = (newStroke = false) => {
    wayPoint(s.q, s.lon, 0.06, foot);
    if (!newStroke && trail.n && foot.distanceTo(trail.last) < trail.gap) return;
    wayPoint(s.q, s.lon, 4.2, top);
    trail.add(top, foot, newStroke);
  };
  /** A way as if ridden, for stills: from q0 to q1 along the threads, steering a little to and fro. */
  const markWay = (q0, q1, lon0, sway = 0.6) => {
    const save = { q: s.q, lon: s.lon };
    const n = Math.ceil(Math.abs(q1 - q0) * 900);
    for (let i = 0; i <= n; i++) {
      s.q = q0 + ((q1 - q0) * i) / n;
      s.lon = lon0 + sway * Math.sin(s.q * 9);
      mark(i === 0);
    }
    Object.assign(s, save);
  };

  const world = {
    name: 'egg',
    title: 'The Cosmic Egg',
    scene,
    eye: 0,
    spawn: [0, 0, 0, 0],
    post: { bloom: [0.3, 0.45, 0.6], exposure: 1, bokeh: 0.3, grain: 0.2, range: 60, rangeK: 2 },
    tuneScale: 1,
    s, u, figure, wayPoint, counts, trail, markWay, gates, hoursG, CA, CB, AX, E1, E2, CENTRE, RA, RB,
    /** The twelve hours: how many have rung, and the next one on your way. */
    hours: { of: HOURS, rung: () => s.hours, next: () => gates.find((g) => !g.rung && g.q > s.q + 0.004) },

    enter() {
      for (const g of gates) Object.assign(g, { rung: false, on: 0, just: 0 });
      hourU.show();
      Object.assign(s, { hours: 0, lastHour: -1, vs: 0, q: 0.03, lon: 0.2, t: 0, stage: 0, phase: 'ride', pt: 0, lookIdle: 9, ly: 0, lp: 0, said: {} });
      figure.scale.setScalar(1);
      figure.position.set(0, 0, 0);
      seedAt(0);
      tune.n = s.q;
      tune.prev = s.q;
      trail.clear();
      wayPoint(s.q, s.lon, 2.6, player.pos);
      player.yaw = 0;
      player.pitch = 0;
      frame(1);
    },

    orient(camera) {
      rgt.crossVectors(fwd, up).normalize();
      tu.crossVectors(rgt, fwd);
      tf.copy(fwd).applyAxisAngle(tu, s.ly);
      rgt.crossVectors(tf, tu).normalize();
      tf.applyAxisAngle(rgt, s.lp);
      tu.crossVectors(rgt, tf);
      camera.quaternion.setFromRotationMatrix(basis.makeBasis(rgt, tu, tf.negate()));
    },

    // the stream carries you: forward and back along a thread, and across the threads
    move(dt, { ix, iz, run }) {
      // your glance: the mouse turns the eye off the stream's line; left alone while you travel, it comes back
      s.ly = Math.atan2(Math.sin(s.ly + player.yaw), Math.cos(s.ly + player.yaw));
      s.lp = Math.max(-1.25, Math.min(1.25, s.lp + player.pitch));
      player.yaw = 0;
      player.pitch = 0;
      s.lookIdle = player.lookRate > 0.05 ? 0 : s.lookIdle + dt;
      if (s.phase === 'ride' || s.phase === 'rise') {
        const auto = s.phase === 'rise' ? 1 : 0;
        const tuning = state.t - tune.last < 0.25;
        let dq = 0;
        const speed = (run ? 24 : 11) * (-iz + auto * 0.9);
        const per = 1 / metresPerQ(s.q, s.lon);
        if (tuning && !auto) dq = tune.n - s.q;
        else dq = speed * dt * per;
        if (dq > 0.5) dq -= 1;
        if (dq < -0.5) dq += 1;
        const q0 = s.q;
        s.q += dq;
        s.q = Math.max(0.004, s.q);
        // A and D: across the threads, D always to your right. (Round the upper sphere the threads are numbered the
        // other way about from the lower: until 2026-11-30 D went left there and right on the lower.)
        // (It leans into it and out again, never faster than twelve metres a second across: where the threads stand wide
        // apart, the same half turn a second threw you eighteen metres to the side. And as you come up to an hour you
        // are nearly in line with, the stream takes you the rest of the way.)
        wayPoint(s.q, s.lon + 0.01, 2.6, dA);
        wayPoint(s.q, s.lon - 0.01, 2.6, dB);
        const d = dA.sub(dB).dot(rgt.crossVectors(fwd, up));
        const wide = Math.abs(dA.length()) / 0.02; // metres across for one of lon
        if (ix && Math.abs(d) > 1e-3) s.steer = Math.sign(d);
        const want = ix * Math.min(0.55, 12 / Math.max(wide, 1)) * s.steer;
        s.vs += (want - s.vs) * (1 - Math.exp(-dt * (ix ? 7 : 10)));
        s.lon += s.vs * dt;
        if (!auto && Math.abs(dq) > 1e-6) {
          const g = world.hours.next();
          const ahead = g ? (g.q - s.q) / per : 99, off = g ? Math.abs(g.lon - s.lon) * wide : 99;
          if (ahead < 13 && off < g.r * 1.7) s.lon += (g.lon - s.lon) * (1 - Math.exp(-dt * 2.4));
          passHours(q0, s.q);
        }
        s.travel += dq;
        s.metres += Math.abs(dq) / per;
        tune.n = Math.min(0.999, s.q);
        tune.prev = tune.n;
        player.moved = Math.abs(dq) / per / Math.max(dt, 1e-4);
        if (Math.abs(dq) > 1e-6) E.active();
        // into the ember, and out at the fountain: the two ends are back to back
        if (s.q >= 0.992 && s.phase === 'ride') {
          s.q = 0.012;
          s.phase = 'rise';
          s.pt = 0;
          s.flash = 0;
          E.audio?.bell(98, 1);
          say('inside', 8);
          wayPoint(s.q, s.lon, 2.6, player.pos);
          mark(true);
          frame(1);
        }
        wayPoint(s.q, s.lon, 2.6, player.pos);
        if (Math.abs(dq) > 0) mark();
        if ((s.lookIdle > 1.2 && player.moved > 1) || auto) {
          const back = Math.exp(-dt * (auto ? 3 : 1.1));
          s.ly *= back;
          s.lp *= back;
        }
        frame(1 - Math.exp(-dt * 3.5));
      } else if (s.phase === 'look') {
        // (a still from anywhere: world.lookAt)
        frame(1);
        player.moved = 0;
      } else {
        // drawn away: the whole figure comes into view, as in the picture
        const k = s.phase === 'seed' ? 1 : smooth(s.pt / 9);
        player.pos.lerpVectors(from, VANTAGE, k);
        const back = Math.exp(-dt * 2);
        s.ly *= back;
        s.lp *= back;
        frame(1 - Math.exp(-dt * 2.2));
        player.moved = 0;
      }
    },

    update(dt) {
      s.t += dt;
      s.pt += dt;
      u.travel.value = s.travel;
      {
        // the hours: what has rung stays lit; the next one breathes
        const nx = s.phase === 'ride' ? gates.indexOf(world.hours.next()) : -1;
        hourU.next.value = nx < 0 ? -9 : nx;
        hourU.k.value = s.phase === 'ride' || s.phase === 'rise' ? 1 : 1 - 0.35 * smooth(s.pt / 6);
        for (const g of gates) {
          g.on += ((g.rung ? 1 : 0) - g.on) * (1 - Math.exp(-dt * 9));
          g.just = g.just > 0.002 ? g.just * Math.exp(-dt * 1.7) : 0;
        }
        hourU.show();
        hoursG.visible = u.thread.value > 0.01;
      }
      // Passing through the ember: a soft warm light that comes up over two fifths of a second and goes in two.
      // (It was a jump to near white: one flash only, never repeated, but a whole screen's worth at once. PLAN.md 11.)
      if (s.flash !== undefined && s.flash >= 0) {
        s.flash += dt;
        const k = s.flash < 0.4 ? smooth(s.flash / 0.4) : Math.exp(-(s.flash - 0.4) * 1.4);
        E.fx.flash.value.setRGB(0.62 * k, 0.46 * k, 0.28 * k);
        if (s.flash > 4) {
          s.flash = -1;
          E.fx.flash.value.setRGB(0, 0, 0);
        }
      }
      // a tick for every stretch travelled: time is distance
      const ticks = Math.floor(s.metres / 7);
      if (ticks !== s.ticks) {
        s.ticks = ticks;
        if (dt > 0 && s.phase !== 'away' && s.phase !== 'seed') E.audio?.tick(0.22);
      }
      u.beat.value = 0.7 + 0.5 * smooth((s.q - 0.8) / 0.2);
      // (the specks are drawn only within 125 m of you: drawn away, they are not worked out at all. A million and a
      // fifth of corners to place for nothing cost a millisecond and more.)
      specks.visible = player.pos.distanceTo(CENTRE) < 150 && u.seed.value < 0.2;
      // (the bubble's dark far wall is for looking at it from outside: at the neck your way crosses a little inside it)
      wall.visible = player.pos.distanceTo(CA) > RA + 0.4;
      // (and the lower sphere's dark body, when your eye passes within a metre and a half of it: at the neck it grazes
      // the rim, and the body filled half the view with black. Its rings stay.)
      {
        const dx = player.pos.x - CB.x, dy = player.pos.y - CB.y, dz = player.pos.z - CB.z;
        const off = Math.abs(Math.hypot(Math.hypot(dx, dy) - RB, dz) - RB);
        lowerBody.visible = off > 1.5 || u.seed.value > 0;
      }
      // the pendulum swings only as you go
      pendulum.g.quaternion.setFromAxisAngle(pendulum.swingAxis, 0.05 * Math.sin(s.metres / 8));
      // the bubble's film shows most once you are drawn away from it
      u.skin.value = s.phase === 'ride' || s.phase === 'rise' ? 0.45 : 0.45 + 0.55 * smooth(s.pt / 6);

      if (s.phase === 'ride') {
        if (s.t > 4 && state.started) say('rises', 9);
        if (s.q > 0.3) say('time', 10);
        if (s.q > QA - 0.06) say('swallows', 10);
      } else if (s.phase === 'rise' && s.pt > 6) {
        s.phase = 'away';
        s.pt = 0;
        from.copy(player.pos);
      } else if (s.phase === 'away' && s.pt > 15) {
        s.phase = 'seed';
        s.pt = 0;
        say('seed', 10);
      } else if (s.phase === 'seed') {
        // it shrinks to a seed wound in thread
        const k = smooth(s.pt / 7);
        figure.scale.setScalar(1 - 0.93 * k);
        figure.position.copy(CENTRE).multiplyScalar(0.93 * k);
        u.seed.value = k;
        seedAt(k);
        if (s.pt > 12 && s.stage === 0) {
          s.stage = 1;
          E.note(TXE.note)
            .then(() => E.say(TXE.above, 7))
            .then(() => new Promise((r) => setTimeout(r, 5500)))
            .then(() => {
              E.save.set('egg', true);
              E.home();
            });
        }
      }
      E.audio?.set({ air: 0.25, airHz: 120 + player.moved * 14, drone: 0.55, droneHz: 41.2 + 8 * smooth((s.q - 0.7) / 0.3), rest: rest.amt * 0.5 });
    },

    leave() {
      E.fx.flash.value.setRGB(0, 0, 0);
      s.flash = -1;
      figure.scale.setScalar(1);
      figure.position.set(0, 0, 0);
    },
    reach() {
      return s.phase === 'ride' && player.moved > 0.5 ? `tick ${String(s.ticks).padStart(4, '0')}` : '';
    },
    focus(eye, f) {
      return s.phase === 'ride' || s.phase === 'rise' ? 30 : eye.distanceTo(CENTRE);
    },
    status: () => `q ${s.q.toFixed(3)} lon ${s.lon.toFixed(2)} ${s.phase} ticks ${s.ticks}`,
    /** For stills: a place on the way round (and how far the stream has run), or the whole figure from outside. */
    pose: (q = 0.2, lon = 0.2, travel = 0.37, way = true) => {
      Object.assign(s, { q, lon, travel, phase: 'ride', pt: 0, flash: -1 });
      E.fx.flash.value.setRGB(0, 0, 0);
      figure.scale.setScalar(1);
      figure.position.set(0, 0, 0);
      seedAt(0);
      u.travel.value = travel;
      trail.clear();
      if (way && q > 0.05) markWay(0.03, q - 0.004, lon, 0);
      wayPoint(q, lon, 2.6, player.pos);
      s.ly = 0;
      s.lp = 0;
      frame(1);
    },
    /** For stills: the eye at `pos`, looking at `target` (the whole as it is, and your way as if ridden to q). */
    lookAt: (pos, target, q = 0.6) => {
      world.pose(q, 0.2);
      s.phase = 'look';
      s.target.copy(target);
      player.pos.copy(pos);
      frame(1);
    },
    whole: (seed = 0, way = true) => {
      Object.assign(s, { phase: seed ? 'seed' : 'away', pt: seed ? 7 * seed : 9, flash: -1 });
      E.fx.flash.value.setRGB(0, 0, 0);
      trail.clear();
      if (way) {
        markWay(0.03, 0.992, 0.2, 0.7);
        markWay(0.012, 0.09, 0.2 + 0.7 * Math.sin(0.992 * 9), 0);
      }
      from.copy(VANTAGE);
      player.pos.copy(VANTAGE);
      s.ly = 0;
      s.lp = 0;
      frame(1);
      figure.scale.setScalar(1 - 0.93 * seed);
      figure.position.copy(CENTRE).multiplyScalar(0.93 * seed);
      u.seed.value = seed;
      seedAt(seed);
      u.skin.value = 1;
    },
  };
  // (stills: the engine puts you at `at`, then `after` puts you on the way round)
  const at = [0, 0, 0, 0];
  world.views = [
    { name: '1-whole', at, fov: 50, after: () => world.whole(0) }, // the framing of reference 01
    { name: '2-fountain', at, after: () => world.pose(0.05, 0.4) },
    { name: '3-threads', at, after: () => world.pose(0.33, 0.9) },
    { name: '4-neck', at, after: () => world.pose(QA - 0.07, 0.3) },
    { name: '5-ember', at, after: () => world.pose(0.9, 0.2) },
    { name: '6-seed', at, fov: 50, after: () => world.whole(0.86) },
    // (since 2026-11-30: the two new things you see from the ride)
    { name: '7-heart', at, after: () => (world.pose(0.3, 0.2), (s.lp = -0.75)) }, // the bubble's heart, below you
    { name: '8-fountain', at, after: () => (world.pose(0.03, 0.2), (s.ly = PI), (s.lp = 0.45)) }, // where you begin, looking back up at the fountain
  ];
  return world;
}
