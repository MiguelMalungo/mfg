import * as THREE from 'three';
import { createWater } from './water.js';
import { buildHeart } from './monuments.js';
import { lakePetals, FLOWER_LOOK } from './lake-petals.js';
import { rng, drawScale } from './textures.js';
import { buildPillar } from './pillar.js';
import { buildLakeCity } from './lake-city.js';
import { buildLakeLamps } from './lake-lamps.js';
import { buildLakeRings } from './lake-rings.js';
import { buildLakeRays } from './lake-rays.js';
import { hz } from './sound.js';

/*
 * Inside the lotus (heart): life's rhythm. After the owner's reference (refs/lotus-beam.webp):
 * a wide black lake at night, ringed far off by a city of needle spires with small amber lights (lake-city.js).
 * In the middle of the lake a luminous lotus flower; from its heart a pillar of light rises to the
 * top of the sky, and a tent of fine rays falls round it. Each heartbeat sends a ring of fire across the
 * water.
 *
 * The trial follows Gurdjieff's Law of Seven: seven lamps on the water (lake-lamps.js) are the seven notes of an
 * octave (do re mi fa sol la si). A ring leaves the flower on each heartbeat and reaches the lamps exactly on the
 * next, so what is seen, what is heard and the moment to raise the lantern are one. Three beats kept, and the
 * lamp is lit and joins the chord. At the two intervals of the octave (after mi, and after si) the heart
 * falters and stops: a shock is needed, given by remembering yourself (stand still, hold Space), and the
 * heart beats again. When the octave completes, the flower opens fully and the heart gives its seed.
 *
 * The pillar reports the trial: it grows with each lamp lit, breaks when the heart falters, flares
 * at the shock, and burns at its full height when the octave is complete.
 *
 * Like the tower's hall it stands far from the plain, reached by walking in between the lotus's petals.
 */

export const LOTUS_IN = new THREE.Vector3(1500, 0, -500);
const TOUCH = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
const R_PLAY = 30; // how far from the flower the player may wander (there is no wall: mist marks it)
const R_FLOWER = 7; // the player keeps this far from the flower
const R_LAMPS = 9; // the lamps' ring
const R_LAMP = 2; // and this far from a lamp (nearer, it lies under your own lantern)
const LAMP_A0 = -0.25; // the first lamp stands before the way in, a little to the left; the others go on round
export const BEAT = 1.15; // the same heartbeat as the lotus outside
export const CROSS = BEAT; // seconds for a beat's ring to reach the lamps: it lands on the next beat
const WINDOW = TOUCH ? 0.38 : 0.31; // how early or late the lantern may rise and still keep time
export const HEART_Y = 2.2; // the heart burns inside the flower, just above the water
const RING_FROM = 5; // a ring comes out from under the flower's petals
const RING_V = (R_LAMPS - RING_FROM) / CROSS;
const RUN = 0.16; // seconds between the notes of the octave, when it is whole
/** The lamps' notes: do re mi fa sol la si do (sound.js: hz). */
export const NOTES = [['do', 0], ['re', 2], ['mi', 4], ['fa', 5], ['sol', 7], ['la', 9], ['si', 11], ['do', 12]].map(([name, semi]) => [name, hz(semi)]);
const hdr = (r, g, b, k) => new THREE.Color(r * k, g * k, b * k);
const ease = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x));

/** Points of light that flicker, each to its own rhythm: a soft glow, or (flame) a small flame. Sizes in metres, clamped in pixels. */
const pointsMaterial = (glowTex, color, size, minPx, maxPx, { fade = 0, flame = false, crowd = false } = {}) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
    uniforms: { time: { value: 0 }, tex: { value: glowTex }, scale: { value: 600 }, color: { value: color }, drawScale, dim: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float seed; uniform float time; uniform float scale; uniform float drawScale; varying float vA; varying float vS;
      void main() {
        vec3 p = position;
        p.y += sin(time * 0.8 + seed * 30.0) * 0.03 * step(p.y, 0.5);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float d = max(-mv.z, 0.05);
        vS = seed;
        vA = (0.6 + 0.4 * sin(time * (1.2 + seed * 3.0) + seed * 40.0)) * exp(-d * ${fade.toFixed(5)});
        ${crowd ? '// (most are small and dim, a few are fires)\n        float big = smoothstep(0.88, 0.96, seed); vA *= mix(0.3 + 0.9 * seed * seed, 1.5, big);' : ''}
        gl_PointSize = clamp(scale * ${size.toFixed(3)} * ${crowd ? '(0.55 + 0.35 * seed + 1.9 * big)' : '(0.7 + seed * 0.6)'} / d, ${minPx.toFixed(1)}, ${maxPx.toFixed(1)}) * drawScale;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D tex; uniform vec3 color; uniform float time; uniform float dim; varying float vA; varying float vS;
      void main() {
        ${flame ? /* glsl */ `
        vec2 q = vec2(gl_PointCoord.x - 0.5, 0.72 - gl_PointCoord.y);
        float h = clamp(q.y / 0.3, 0.0, 1.0);
        float d = abs(q.x + 0.05 * h * h * sin(time * 5.0 + vS * 60.0)) / (0.075 * pow(h + 0.02, 0.4) * pow(1.0 - h, 0.7) + 1e-3);
        float body = smoothstep(1.1, 0.5, d) * step(0.0, q.y) * step(q.y, 0.3), halo = texture2D(tex, gl_PointCoord + vec2(0.0, -0.06)).a * smoothstep(0.71, 0.5, gl_PointCoord.y); // (gone where the water would cut it)
        vec3 c = mix(vec3(1.0, 0.4, 0.1), vec3(1.0, 0.8, 0.45) * 2.6, smoothstep(0.9, 0.1, d)) * body + color * halo * halo * 0.4;
        gl_FragColor = vec4(c * (0.6 + 0.4 * vA) * dim, 1.0);` : /* glsl */ `
        float a = texture2D(tex, gl_PointCoord).a;
        gl_FragColor = vec4(color * vA * a * dim, a);`}
      }`,
  });

const pointsFrom = (pts, mat) => {
  const p = new Float32Array(pts.length * 3);
  const s = new Float32Array(pts.length);
  pts.forEach(([x, y, z, k], i) => {
    p.set([x, y, z], i * 3);
    s[i] = k;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(s, 1));
  const m = new THREE.Points(geo, mat);
  m.frustumCulled = false;
  return m;
};

export const buildLotusInterior = ({ scene, glowTex, normalMap }) => {
  const g = new THREE.Group();
  g.name = 'lotus lake';
  g.position.copy(LOTUS_IN);
  const add = (m) => (g.add(m), m);
  const r = rng(4242);

  /* ── the lake: black, still, a true mirror for the pillar and the city's lights ── */
  const waterObj = createWater({
    geometry: new THREE.CircleGeometry(420, 96),
    normalMap,
    mirrorSize: 768,
    calm: 0.03,
    reflectBase: 0.1,
    reach: 110,
    sparkle: 0.5,
    ripples: true,
    rippleSize: 64,
  });
  // (a breath of air on it, so that lights lie long on the water)
  waterObj.uniforms.wind.value = 0.3;
  waterObj.uniforms.deepColor.value.setRGB(0.021, 0.0195, 0.016);
  {
    // the flower stands near and the city far: a ray that meets the flower goes only as far as it
    const m = waterObj.material, from = 'vec4 mc = textureMatrix * vec4(vWorld + R * reach, 1.0);';
    if (!m.fragmentShader.includes(from)) throw new Error('lake: the water has changed');
    const swap = m.fragmentShader.replaceAll('* reach, 1.0)', '* near, 1.0)').replace(from.replace('* reach', '* near'), `
    vec2 toC = vec2(${LOTUS_IN.x.toFixed(1)}, ${LOTUS_IN.z.toFixed(1)}) - vWorld.xz, Rf = R.xz / max(length(R.xz), 1e-3);
    float ahead = dot(toC, Rf), aside = length(toC - Rf * ahead);
    float near = mix(reach, clamp(ahead / max(length(R.xz), 0.2), 2.0, reach), smoothstep(13.0, 8.0, aside) * smoothstep(-3.0, 3.0, ahead));
    ${from.replace('* reach', '* near')}`);
    // (and near the eye it is drawn out long, or the bright slit between two petals lies on the water as a drawn zigzag)
    const sharp = '* (0.3 + 0.7 * smoothstep(1.0, 16.0, dist));';
    if (!swap.includes(sharp)) throw new Error('lake: the water has changed: ' + sharp);
    m.fragmentShader = swap.replace(sharp, sharp.replace(';', ' + 0.024 * smoothstep(13.0, 4.0, dist);'));
  }
  const water = waterObj.mesh;
  add(water);

  /* ── the flower: five upright petals round the light, seven that lean out, eight that lie like boats on the water ── */
  const FOOT = -0.12, WICK = 1.35; // (the light its petals see stands a little under the ember)
  const flower = lakePetals({
    rings: [
      { n: 5, s: 4.0, half: 0.34, r: 0.8, y: FOOT, off: Math.PI / 5, shut: [0.42, -0.44], open: [1.06, -0.48], cup: 1.2, flick: 0.05 },
      { n: 7, s: 4.7, half: 0.29, r: 1.2, y: FOOT, off: 0, shut: [0.86, -0.34], open: [1.28, -0.38], cup: 1.5, flick: 0.05 },
      { n: 8, s: 4.8, half: 0.235, r: 1.32, y: FOOT, off: 0.2, shut: [1.36, -0.4], open: [1.52, -0.35], cup: 1.8, flick: 0 }, // (its feet are hidden under the ring above)
    ],
    nu: 14, nv: TOUCH ? 20 : 26, shells: 2, reach: 0.34, dew: 0.42, skin: 0xffffff, look: FLOWER_LOOK, r: rng(4243),
  });
  for (let i = 0; i < 192; i++) r(); // (so that the candles stand where they always stood)
  add(flower.mesh);

  /* ── the heart: a white-hot ember inside the flower, in its crown of threads ── */
  const heart = buildHeart(0.5, glowTex, 190, 11);
  heart.group.position.y = HEART_Y;
  // (its light fills the flower, and shows in the slits between the petals)
  heart.halo.scale.set(9, 5.4, 1);
  heart.halo.position.y = -0.75;
  heart.halo.material.color.setRGB(1.0, 0.6, 0.36);
  add(heart.group);
  const heartLight = add(new THREE.PointLight(0xffc49a, 110, 70, 1.8));
  heartLight.position.y = HEART_Y + 0.5;
  // the light of the lamp you stand at, on its leaf, its bowl and your arm
  const lampLight = add(new THREE.PointLight(0xffb47c, 0, 14, 1.8));

  /* ── the pillar of light, and the rays that fall round it ── */
  const pillar = buildPillar({ height: 700, coreWidth: 0.6, sheathWidth: 5 });
  pillar.group.position.y = HEART_Y;
  pillar.sheath.material.uniforms.color.value.setRGB(0.3, 0.2, 0.13);
  add(pillar.group);
  const rays = buildLakeRays();
  pillar.group.add(rays.mesh); // (they lean with it)
  // the false light has a pillar too: one silver thread, that stands upright while the true one leans
  const thread = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0),
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
      uniforms: { power: { value: 0 }, age: { value: 9 } },
      vertexShader: /* glsl */ `varying vec2 vAt; void main() { vAt = vec2(position.x * 2.0, position.y); vec4 mv = modelViewMatrix * vec4(0.0, 0.3 + position.y * 24.0, 0.0, 1.0); mv.x += position.x * 1.8; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `varying vec2 vAt; uniform float power; uniform float age;
        void main() {
          float u = abs(vAt.x), w = max(0.03, fwidth(vAt.x)), k = vAt.y;
          float core = exp(-u * u / (w * w)) * 0.03 / w, halo = exp(-u * 7.0) * (1.0 - smoothstep(0.6, 1.0, u));
          float run = exp(-pow((k - age * 0.55) * 7.0, 2.0)) * exp(-age * 1.2); // (each beat of its own runs up it)
          float side = exp(-pow((u - 0.13 - 0.05 * k) / 0.02, 2.0)) * 0.07 + exp(-pow((vAt.x + 0.24 + 0.1 * k) / 0.02, 2.0)) * 0.05; // (a few finer threads beside it)
          gl_FragColor = vec4(vec3(0.64, 0.84, 1.08) * (core * (0.62 + 1.5 * run) + side + halo * (0.08 + 0.08 * run)) * pow(1.0 - k, 1.4) * smoothstep(0.0, 0.02, k) * power, 1.0);
        }`,
    }),
  );
  thread.frustumCulled = false;
  thread.visible = false;
  add(thread);
  // (in the mirror its core is one coarse line: the water draws that itself, see lake-rings.js)
  const mirror = water.onBeforeRender;
  water.onBeforeRender = (...a) => {
    pillar.core.visible = false;
    mirror(...a);
    pillar.core.visible = true;
  };

  /* ── the rings of glitter on the water ── */
  const rings = buildLakeRings(waterObj, { at: LOTUS_IN, from: RING_FROM, speed: RING_V });

  /* ── the seven lamps, each with its note; and the eighth, the false light of the drift ── */
  const COLD = 7;
  const lampA = (i) => LAMP_A0 - (i / 7) * Math.PI * 2;
  // where it burns: 110° round from the lamp fa, away from the way in, so a player standing at fa sees it
  // across the water past the flower (the plan's 70° put it out of view); it moves on when approached
  let decoyA = lampA(3) - (110 * Math.PI) / 180;
  const places = [];
  for (let i = 0; i < 7; i++) places.push({ x: Math.sin(lampA(i)) * R_LAMPS, z: Math.cos(lampA(i)) * R_LAMPS });
  places.push({ x: Math.sin(decoyA) * 14, z: Math.cos(decoyA) * 14 });
  const lilies = buildLakeLamps(places);
  add(lilies.group);
  lilies.state(COLD).seen = 0;
  lilies.state(COLD).cold = 1;
  const lamps = places.slice(0, 7).map((p, i) => {
    const L = new THREE.Object3D(); // (only its place)
    L.position.set(p.x, 0, p.z);
    add(L);
    return { L, lit: 0, name: NOTES[i][0], freq: NOTES[i][1], open: 0, flare: -99, lean: 0, leanAt: -99 };
  });
  const decoy = { x: places[COLD].x, z: places[COLD].z };
  /*
   * Where to look, for two moments that nobody may miss (main.js turns the view there, gently, and any looking of the
   * player's own ends it). Angles as the player's yaw: left is more.
   */
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // a lamp low in the picture and, if there is room, the flower beside it, where the rings come from
  const sight = ({ pos, half = 0.7, up = 0.54 }, { x, z }) => {
    const px = pos.x - LOTUS_IN.x, pz = pos.z - LOTUS_IN.z, toLamp = Math.atan2(px - x, pz - z), w = wrap(Math.atan2(px, pz) - toLamp);
    const beside = Math.abs(w) > 2 ? -0.16 * half : Math.max(-0.5 * half, Math.min(0.2 * half, w * 0.5)); // (else it stands a little to the left, clear of the lantern)
    return { yaw: toLamp + beside, pitch: Math.max(-0.38, Math.min(-0.02, up * 0.5 - Math.atan2(1.3, Math.hypot(px - x, pz - z)))) };
  };
  // the flower, for the moments when it is the flower that matters: a lamp at your side only if there is room
  const heartSight = ({ pos, half = 0.7 }, { x, z }) => {
    const px = pos.x - LOTUS_IN.x, pz = pos.z - LOTUS_IN.z, toHeart = Math.atan2(px, pz), w = wrap(Math.atan2(px - x, pz - z) - toHeart);
    return { yaw: toHeart + (Math.abs(w) > 1.5 * half ? -0.15 * half : Math.max(-0.4 * half, Math.min(0.3 * half, w * 0.5))), pitch: -0.02 };
  };
  // the leaning pillar and its silver twin, one on each side of the picture
  const pairSight = ({ pos }) => {
    const px = pos.x - LOTUS_IN.x, pz = pos.z - LOTUS_IN.z, toHeart = Math.atan2(px, pz);
    return { yaw: toHeart + 0.5 * wrap(Math.atan2(px - decoy.x, pz - decoy.z) - toHeart), pitch: 0.03 };
  };
  // The false light comes up beside the flower as it is seen from here, not behind it, and rather to the left (the
  // lantern is right), so that one picture holds the leaning pillar and its silver twin, on an upright phone too.
  const seekPlace = (ctx) => {
    const { pos, half = 0.7 } = ctx;
    const px = pos.x - LOTUS_IN.x, pz = pos.z - LOTUS_IN.z, toHeart = Math.atan2(px, pz);
    let least = 1e9;
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * Math.PI * 2, dx = Math.sin(a) * 14 - px, dz = Math.cos(a) * 14 - pz, off = wrap(Math.atan2(-dx, -dz) - toHeart), w = Math.abs(off);
      const clear = Math.hypot(px, pz) * Math.sin(Math.min(w, Math.PI / 2)), d = Math.hypot(dx, dz);
      const cost = Math.abs(w - 1.15 * half) + 4 * Math.max(0, w - 1.35 * half) + 0.6 * Math.max(0, 4.8 - clear) + (off < 0 ? 0.3 : 0) + 0.02 * Math.abs(d - 12) + (d < 5 ? 2 : 0);
      if (cost < least) (least = cost), (decoyA = a);
    }
    placeDecoy();
    return pairSight(ctx);
  };
  const placeDecoy = () => {
    decoy.x = Math.sin(decoyA) * 14;
    decoy.z = Math.cos(decoyA) * 14;
    lilies.move(COLD, decoy.x, decoy.z);
    thread.position.set(decoy.x, 0, decoy.z);
  };

  /* ── the city on the far shore, its lights at the water, and the candle-lit way in and out ── */
  const city = buildLakeCity(rng(77), TOUCH);
  add(city.group);
  const quayMat = pointsMaterial(glowTex, hdr(1.0, 0.5, 0.2, 2.6), 1.7, 1.3, 26, { fade: 0.0012, crowd: true });
  add(pointsFrom(city.quay, quayMat));
  const lane = [];
  for (let z = 14; z < 74; z += 1.5 + r() * 0.8) for (const side of [-1, 1]) lane.push([side * (2.5 + r() * 0.8), 0.13, z + r() * 0.5, r()]);
  const laneMat = pointsMaterial(glowTex, hdr(1.0, 0.45, 0.14, 1.2), 0.62, 2.5, 130, { flame: true });
  add(pointsFrom(lane, laneMat));
  const pointMats = [quayMat, laneMat];

  scene.add(g);
  const resize = () => {
    const k = innerHeight * Math.min(devicePixelRatio, 1.5) * 0.9;
    for (const m of pointMats) m.uniforms.scale.value = k;
  };
  resize();
  addEventListener('resize', resize);

  /*
   * The trial (LOTUS_SHOCKS_PLAN.md). A raise is judged the moment it is made: near the ring's arrival it is kept;
   * between two arrivals it is off (early or late, and the flame leans that way). The octave's two intervals are
   * two different shocks:
   *  - after mi, the drift: the heart keeps beating but bends away, unannounced. Doing more of the
   *    same (raising the lantern at the lamp) or following the false light only makes it worse.
   *    Only stopping to remember yourself (stand still, hold Space) brings it back.
   *  - from fa on, the level carries you less and less (help); remembering yourself renews it.
   *  - after si, the silence: the heart stops. Go back to where you began (do) and give the beat
   *    yourself, three times in its tempo, and the heart answers.
   * Nothing is lost but time.
   */
  const DRIFT_RATE = 1 / 26; // lean per second, left alone
  const HOLLOW_LEAN = 0.08; // each mechanical raise at the lamp
  const DECOY_LEAN = 0.15; // following the false light
  const HELP_FLOOR = 0.45;
  const HELP_FALL = 16; // seconds from 1 to the floor
  const OWN_TOL = 0.36, OWN_TOL_EASY = 0.46;

  /* the trial's state */
  const T = {
    active: 0, // the lamp waiting to be lit
    hits: 0, // beats kept at it (three light it)
    forgiven: false, // one beat let go by at this lamp has been overlooked
    phase: 'beat', // 'beat' | 'drift' | 'silence' | 'done'
    phaseAt: 0,
    lean: 0, // 0..1, how far the heart has drifted
    leanAtShock: 0,
    seen: 0, // how far it shows: it straightens under your eyes as you remember yourself
    calm: 0, // 0..1: you stand still and do nothing, and it leans a little less
    twinAt: -1, // when the false light began to rise: only once you stand at the lamp
    stay: 0, // seconds you have stood still at the waiting lamp, not looking round
    arrived: '', // the lamp the view has settled on
    hollows: 0, // raises made at the lamp in the drift
    hold: 0, // seconds of self-remembering given toward the first shock
    help: 1, // 1..HELP_FLOOR, how much the level carries the player
    helpLow: false, // help has fallen below 0.6 at least once
    remHold: 0,
    own: [], // the player's own beats in the silence
    ownFails: 0,
    pulseBack: false, // the faint pulse returned in the silence
    pulseN: -1,
    lastPress: -99,
    shocks: 0,
    done: false,
    open: 0,
    beatOrigin: 0, // when the current run of beats began (shifts when the heart resumes)
    lastBeat: -1,
    fled: 0, // when the false light last went under
    falseN: -1,
    keptBeat: 0, // the last arrival that has been answered, kept or let go
    pulse: 0,
  };
  // older code asks whether the heart has faltered: at either interval
  Object.defineProperty(T, 'falter', { get: () => T.phase === 'drift' || T.phase === 'silence' });
  // what the pillar and the flower show
  const look = { lastBeatAt: -100, shockAt: -100, doneAt: -1, joltAt: -100, answered: true, open: 0.1, broken: 0, power: 0.15, decoy: 0, coldAt: 0, ran: 8, dim: 1, shown: 0 };
  const local = new THREE.Vector3();
  const leanAxis = new THREE.Vector3();
  const here = new THREE.Vector3();

  const REACH = 6.2; // metres from which the lantern's light counts at a lamp: as far as it looks near enough (they stand 7.8 apart)
  const near = (pos, i, r = REACH) => Math.hypot(pos.x - (LOTUS_IN.x + lamps[i].L.position.x), pos.z - (LOTUS_IN.z + lamps[i].L.position.z)) < r;
  const ring = (tb) => {
    rings.beat(tb);
    look.lastBeatAt = tb;
  };
  const enter = (phase, t) => {
    T.phase = phase;
    T.phaseAt = t;
  };
  const beatAgain = (t) => {
    T.beatOrigin = t;
    T.lastBeat = -1;
    T.keptBeat = 0;
  };
  /** Three beats kept: the lamp is lit; at the octave's intervals the heart drifts, or falls silent. */
  const light = (t, ev, ctx) => {
    lamps[T.active].lit = 1;
    ev.push({ type: 'lit', i: T.active });
    T.active++;
    T.hits = 0;
    T.forgiven = false;
    if (T.active === 3) {
      enter('drift', t);
      T.lean = T.hold = T.hollows = T.calm = T.stay = 0;
      T.twinAt = -1;
      ev.push({ type: 'drift' });
    } else if (T.active === 7) {
      enter('silence', t);
      T.own = [];
      T.ownFails = 0;
      T.pulseBack = false;
      T.pulseN = -1;
      ev.push({ type: 'silence', ...heartSight(ctx, lamps[6].L.position) });
    }
  };
  /** A ring of its own from lamp i: your light has been taken up. */
  const other = { x: 0, z: 0, cold: 0 };
  const from = (x, z, cold) => {
    if (Math.hypot(x - other.x, z - other.z) > 0.01) rings.clearOther();
    Object.assign(other, { x, z, cold });
  };
  const answer = (i, t, k) => {
    from(lamps[i].L.position.x, lamps[i].L.position.z, 0);
    rings.otherBeat(t, k, k < 1 ? 0.9 : 0.13);
  };
  const splash = (i, strength) => waterObj.drop(LOTUS_IN.x + lamps[i].L.position.x, LOTUS_IN.z + lamps[i].L.position.z, 0.6, strength);

  const api = {
    group: g,
    waterObj,
    trial: T,
    lamps,
    pillar,
    centre: LOTUS_IN,
    reach: REACH,
    heartY: HEART_Y,
    entry: LOTUS_IN.clone().add(new THREE.Vector3(0, 0, R_PLAY - 4)),
    contains: (p) => Math.hypot(p.x - LOTUS_IN.x, p.z - LOTUS_IN.z) < R_PLAY + 12,
    atExit: (p) => p.z - LOTUS_IN.z > R_PLAY - 3 && Math.abs(p.x - LOTUS_IN.x) < 4,
    collide(p) {
      local.subVectors(p, LOTUS_IN);
      let d = Math.hypot(local.x, local.z);
      // not into the flower
      if (d < R_FLOWER) {
        const k = R_FLOWER / Math.max(d, 1e-3);
        local.x *= k;
        local.z *= k;
        d = R_FLOWER;
      }
      // nor onto a lamp (nor so near it that it lies below the picture: its ring must be seen to land)
      for (const { L } of lamps) {
        const dx = local.x - L.position.x, dz = local.z - L.position.z, q = Math.hypot(dx, dz);
        if (q < R_LAMP) {
          local.x = L.position.x + (dx / Math.max(q, 1e-3)) * R_LAMP;
          local.z = L.position.z + (dz / Math.max(q, 1e-3)) * R_LAMP;
        }
      }
      // the mist at the edge, except down the candle-lit way out
      const max = R_PLAY - 1;
      const inLane = local.z > 0 && Math.abs(local.x) < 4;
      if (d > max && !inLane) {
        local.x *= max / d;
        local.z *= max / d;
      }
      local.z = Math.min(R_PLAY + 2, local.z);
      p.x = local.x + LOTUS_IN.x;
      p.z = local.z + LOTUS_IN.z;
    },
    groundAt: () => 0,
    lampWorld: (i) => lamps[i].L.getWorldPosition(new THREE.Vector3()),
    /** Testing: light the first n lamps and set the phase that follows (3 → the drift, 7 → the silence). */
    debugLight(n, t) {
      lamps.forEach((L, i) => (L.lit = i < n ? 1 : 0));
      T.active = n;
      T.hits = 0;
      T.shocks = n > 3 ? 1 : 0;
      beatAgain(t);
      T.lean = T.hold = T.hollows = T.seen = T.calm = T.stay = 0;
      T.twinAt = -1;
      T.arrived = '';
      if (n === 3) enter('drift', t);
      else if (n >= 7) enter('silence', t);
      else enter('beat', t);
    },
    /**
     * ctx: { pos (player), pressAt (time the lantern was last raised), breathing (0..1), still (bool), yaw, half and
     * up (half the picture's width and height, as angles), quiet (seconds since the player last looked round) }.
     * Returns events: 'beat' {sing: the lamp whose note it is, or -1}, 'kept' {i, n}, 'off' {side}, 'missed',
     * 'lit' {i}, 'drift', 'false' (the false light beats), 'own' {n, ok}, 'answer', 'pulse', 'remembered', 'complete'; and with {yaw, pitch}, where to look:
     * 'arrive', 'twin', 'hollow', 'silence', 'shock'.
     */
    updateTrial(t, dt, ctx) {
      const ev = [];
      if (T.done) return ev;
      const raised = ctx.pressAt !== T.lastPress;
      T.lastPress = ctx.pressAt;
      const remembering = ctx.breathing > 0.7 && ctx.still;

      // come to the waiting lamp and standing still, the view settles once: the lamp whole, and the flower if there is room
      const at = T.phase === 'silence' ? 0 : Math.min(6, T.active), place = lamps[at].L.position;
      T.stay = ctx.still && (ctx.quiet ?? 9) > 0.5 && near(ctx.pos, at, 4.2) ? T.stay + dt : 0;
      if (T.stay > 0.3 && T.phase !== 'drift' && T.arrived !== T.phase + at) {
        T.arrived = T.phase + at;
        const s = sight(ctx, place);
        if (T.phase === 'silence') ev.push({ type: 'arrive', ...heartSight(ctx, place) });
        else ev.push({ type: 'arrive', ...s }); // (wherever you look: with your eyes on the flower there was no lamp to be seen, though the line spoke of one)
      }

      // the heart beats, true or drifting; in the silence it does not
      if (T.phase === 'beat' || T.phase === 'drift') {
        const n = Math.floor((t - T.beatOrigin) / BEAT);
        if (n !== T.lastBeat) {
          T.lastBeat = n;
          ring(T.beatOrigin + n * BEAT);
          // the lamps you have lit play their notes in turn, one to a beat, and then rest for two
          const lit = T.active, turn = n % (lit + 2), sing = lit && turn < lit && T.phase === 'beat' ? turn : -1;
          if (sing >= 0) lamps[sing].flare = t;
          ev.push({ type: 'beat', sing });
        }
      }

      // keeping time: a raise is judged as it is made (only while the heart is true, and at the waiting lamp)
      const atLamp = T.active < 7 && near(ctx.pos, T.active);
      if (T.phase === 'beat') {
        const lamp = lamps[T.active];
        const n = Math.max(1, Math.round((t - T.beatOrigin) / BEAT)); // the nearest arrival (the first ring arrives at 1)
        const off = t - (T.beatOrigin + n * BEAT);
        if (raised && atLamp) {
          if (Math.abs(off) <= WINDOW && n !== T.keptBeat) {
            T.keptBeat = n;
            // (with the lantern up and yourself remembered at once, a beat counts for two)
            T.hits = Math.min(3, T.hits + (ctx.breathing > 0.5 ? 2 : 1));
            lamp.flare = t;
            splash(T.active, 1.4);
            // (the nearer to the ring's landing, the brighter the answer)
            const fine = 1 - Math.abs(off) / WINDOW;
            answer(T.active, t, (0.3 + 0.18 * T.hits) * (0.6 + 0.8 * fine));
            ev.push({ type: 'kept', i: T.active, n: T.hits, fine });
            if (T.hits >= 3) light(t, ev, ctx);
          } else if (Math.abs(off) > WINDOW) {
            lamp.lean = off > 0 ? 1 : -1;
            lamp.leanAt = t;
            ev.push({ type: 'off', side: Math.sign(off) });
          }
        }
        // a ring let go by: the first is overlooked, after that one kept beat is lost each time (never all of them)
        const gone = Math.floor((t - WINDOW - T.beatOrigin) / BEAT);
        if (T.phase === 'beat' && gone >= 1 && gone > T.keptBeat) {
          T.keptBeat = gone;
          if (T.hits > 0) {
            if (T.forgiven || !atLamp) {
              T.hits--;
              ev.push({ type: 'missed' });
            }
            T.forgiven = !T.forgiven;
          }
        }
      }

      // the first interval: the drift
      if (T.phase === 'drift') {
        T.calm += ((ctx.still && t - ctx.pressAt > 1.2 ? 1 : 0) - T.calm) * (1 - Math.exp(-dt * 1.4));
        if (!remembering) T.lean = Math.min(1, T.lean + DRIFT_RATE * dt);
        // the false light rises where you can see it, once you have stood at the lamp a moment; and it draws the eye
        if (T.twinAt < 0 && (T.stay > 1 || t - T.phaseAt > 10)) {
          T.twinAt = t;
          ev.push({ type: 'twin', ...seekPlace(ctx) });
        }
        // more of the same makes it worse
        if (raised && atLamp) {
          T.lean = Math.min(1, T.lean + HOLLOW_LEAN);
          T.hollows++;
          look.joltAt = t;
          lamps[T.active].lean = T.hollows % 2 ? 1 : -1;
          lamps[T.active].leanAt = t;
          ev.push({ type: 'hollow', ...(T.twinAt >= 0 ? pairSight(ctx) : {}) });
        }
        // and so does following the new impulse: the false light moves on when you reach it
        if (!T.fled && look.decoy > 0.3 && Math.hypot(ctx.pos.x - LOTUS_IN.x - decoy.x, ctx.pos.z - LOTUS_IN.z - decoy.z) < 3) {
          T.lean = Math.min(1, T.lean + DECOY_LEAN);
          T.fled = t;
        }
        // (it goes under first, and comes up elsewhere)
        if (T.fled && t - T.fled > 0.9) {
          T.fled = 0;
          decoyA += (r() < 0.5 ? -1 : 1) * (60 * Math.PI) / 180;
          look.decoy = 0;
          placeDecoy();
        }
        // it has a beat of its own, between the heart's
        const f = Math.floor((t - T.beatOrigin) / BEAT - 0.5);
        if (f !== T.falseN) {
          T.falseN = f;
          if (look.decoy > 0.2 && !T.fled) ev.push({ type: 'false', k: look.decoy * (1 - 0.6 * T.calm) });
        }
        T.hold = remembering ? T.hold + dt : Math.max(0, T.hold - dt * 0.5);
        if (T.hold >= 1.5 + 1.6 * T.lean) {
          T.shocks++;
          T.leanAtShock = T.lean;
          beatAgain(t); // the heart starts again, true, from here
          T.help = 1;
          look.shockAt = t;
          enter('beat', t);
          T.arrived = T.phase + T.active;
          ev.push({ type: 'shock', ...sight(ctx, place) });
        }
      }

      // carrying it: after the first shock the level helps less and less; remembering yourself renews it
      if (T.phase === 'beat' && T.shocks >= 1) {
        T.help = Math.max(HELP_FLOOR, T.help - ((1 - HELP_FLOOR) / HELP_FALL) * dt);
        if (T.help < 0.6) T.helpLow = true;
        if (remembering && T.remHold >= 0) {
          T.remHold += dt;
          if (T.remHold >= 0.8) {
            T.remHold = -1; // until Space is let go
            if (T.help < 0.95) ev.push({ type: 'remembered' });
            T.help = 1;
          }
        } else if (!remembering) T.remHold = 0;
      }

      // the second interval: the silence. Give the beat yourself, at the first lamp
      if (T.phase === 'silence') {
        // (your ring has reached the flower: something stirs in it, and that is the time to raise again)
        if (!look.answered && t >= look.lastBeatAt + BEAT) {
          look.answered = true;
          ev.push({ type: 'answer' });
        }
        T.pulseBack = T.pulseBack || T.ownFails >= 2 || t - T.phaseAt > 40;
        if (T.pulseBack) {
          const n = Math.floor((t - T.phaseAt) / BEAT);
          if (n !== T.pulseN) {
            T.pulseN = n;
            ev.push({ type: 'pulse' });
          }
        }
        if (raised && near(ctx.pos, 0)) {
          const tol = T.pulseBack ? OWN_TOL_EASY : OWN_TOL;
          const last = T.own[T.own.length - 1];
          let ok = true;
          if (last === undefined) T.own = [t];
          else if (Math.abs(t - last - BEAT) <= tol) T.own.push(t);
          else {
            ok = false;
            if (T.own.length >= 2) T.ownFails++;
            T.own = [t];
          }
          // the player is the heart now: the ring goes from them to the flower, and comes to it when the next is due
          answer(0, t, 1.2);
          look.lastBeatAt = t;
          look.answered = false;
          lamps[0].flare = t;
          splash(0, 1.4);
          ev.push({ type: 'own', n: T.own.length, ok });
          if (T.own.length >= 3) {
            T.shocks++;
            beatAgain(t); // the heart answers on the beat
            T.done = true;
            look.shockAt = t;
            look.doneAt = t;
            // the octave runs up through the lamps, and each note sends its ring
            for (let i = 1; i < 8; i++) ring(t + i * RUN);
            look.ran = 0;
            enter('done', t);
            ev.push({ type: 'shock' });
            ev.push({ type: 'complete' });
          }
        }
      }
      return ev;
    },
    update(t, dt, camPos) {
      const drift = T.phase === 'drift';
      const silent = T.phase === 'silence';
      // when it is whole the heart keeps time by itself
      if (T.done && t - look.doneAt > 8 * RUN + 0.4) {
        const n = Math.floor((t - T.beatOrigin) / BEAT);
        if (n !== T.lastBeat) ring(T.beatOrigin + (T.lastBeat = n) * BEAT);
      }
      if (look.ran < 7 && t >= look.doneAt + look.ran * RUN) {
        lamps[look.ran].flare = t;
        splash(look.ran++, 1.6);
      }
      // the heart's pulse: still in the silence (but for the faint returning pulse)
      const age = (((t - T.beatOrigin) % BEAT) + BEAT) % BEAT, ph = age / BEAT;
      let beat = silent ? 0 : Math.exp(-ph * 7) + 0.55 * Math.exp(-Math.abs(ph - 0.27) * 22);
      if (silent && T.pulseBack) beat = 0.25 * Math.exp(-((((t - T.phaseAt) % BEAT) / BEAT) * 7));
      // (in the silence the flower stirs only as your own ring comes to it, a beat after you have raised your light)
      const since = t - look.lastBeatAt - BEAT, mine = silent && T.own.length && since > -0.25 ? Math.min(1, (since + 0.25) * 4) * Math.exp(-Math.max(0, since) * 3) : 0;
      beat = Math.max(beat, mine * 0.7);
      T.pulse = beat;
      look.dim += ((silent ? 0.15 + 0.1 * T.own.length : 1) - look.dim) * (1 - Math.exp(-dt * 3));
      const dim = look.dim;
      const litN = lamps.reduce((n, L) => n + L.lit, 0);
      if (T.done) T.open = Math.min(1, T.open + dt * 0.2);
      // after the shock the drift eases back out over 1.5 s
      if (!drift && T.lean > 0) T.lean = Math.max(0, T.lean - (Math.max(T.leanAtShock, 0.2) / 1.5) * dt);
      // (and while you remember yourself it is seen to come back: let go too soon, and it sinks away again)
      const back = drift ? ease(T.hold / (1.5 + 1.6 * T.lean)) : 0;
      T.seen += (T.lean * (1 - 0.85 * back) * (1 - 0.3 * T.calm) - T.seen) * (1 - Math.exp(-dt * 6));
      // (more of the same: it swings away under the blow)
      const jolt = t - look.joltAt;
      const lean = Math.min(1, T.seen + (drift ? 0.2 * Math.exp(-jolt * 2.4) * Math.abs(Math.cos(jolt * 5)) : 0));

      // the pillar reports the trial
      let power = 0.17 + 0.11 * litN + 0.15 * T.help * Math.max(0, 1 - (t - look.lastBeatAt) / 0.4);
      if (silent) power = 0.03 + (T.pulseBack ? 0.24 * beat : 0) + 0.4 * mine;
      const sinceShock = t - look.shockAt;
      if (sinceShock >= 0 && sinceShock < 1) power = Math.max(power, 1.15 - (1.15 - power) * sinceShock);
      if (look.doneAt >= 0) power = Math.max(power, 0.99 + (1.3 - 0.99) * Math.min(1, (t - look.doneAt) / 3));
      look.power += (power - look.power) * (1 - Math.exp(-dt * 12));
      // only the silence breaks the pillar; in the drift it stays whole, and leans
      look.broken += ((silent ? 1 : 0) - look.broken) * (1 - Math.exp(-dt * 4));
      pillar.power = look.power;
      pillar.broken = look.broken;
      // lean toward the false light, up to about 12°
      leanAxis.set(decoy.z, 0, -decoy.x).normalize();
      pillar.group.quaternion.setFromAxisAngle(leanAxis, 0.21 * ease(lean * 1.2));
      pillar.update(t, camPos || g.position);
      rays.update(t, camPos || here.copy(LOTUS_IN).setZ(LOTUS_IN.z + 20), LOTUS_IN, HEART_Y);
      rays.uniforms.power.value = 0.75 + 0.75 * Math.min(1.2, look.power);
      rays.uniforms.broken.value = look.broken;
      look.shown += ((0.3 + 0.08 * litN + (T.done ? 0.2 * T.open : 0)) - look.shown) * (1 - Math.exp(-dt * 1.2));
      rays.uniforms.shown.value = Math.min(1, look.shown);

      // the heart and the flower
      heart.uniforms.time.value = t;
      heart.uniforms.power.value = (2.2 + beat * 1.6) * dim * (1 - 0.35 * T.open);
      heart.ember.scale.setScalar(0.42 * (1 + beat * 0.12) * (1 - 0.8 * T.open)); // (hardly more than the foot of the pillar; open, the flower has given its seed)
      heart.halo.material.opacity = (0.26 + beat * 0.24) * dim + T.open * 0.2;
      heartLight.intensity = ((90 + beat * 120) * (1 - 0.4 * lean)) * dim + T.open * 190;
      const openTarget = T.done ? 1 : 0.12 + 0.07 * litN;
      look.open += (openTarget - look.open) * (1 - Math.exp(-dt * 0.9));
      const breath = Math.min(1, look.open + beat * 0.03 + 0.015 * Math.sin(t * 0.7));
      flower.lit[0].set((3.4 + 1.6 * Math.min(1, look.power) - 0.9 * T.open) * dim * (1 - 0.35 * lean), 0, breath, WICK - FOOT);
      flower.uniforms.lpAge.value = silent ? Math.max(0, since) : age;
      flower.uniforms.lpBeat.value = (silent ? mine : 1) * (1 - 0.5 * lean) * 2.2;
      flower.uniforms.lpUnder.value = (0.12 + 0.5 * Math.min(1, look.power)) * dim * (0.6 + 0.8 * beat) * (1 - 0.35 * T.open);
      flower.uniforms.lpTime.value = t;

      // the rings of fire: off-centre toward the false light as the heart drifts, and ashen; dimmer as help falls
      const R = rings.uniforms;
      const dl = Math.hypot(decoy.x, decoy.z) || 1;
      R.ringC.value.set(LOTUS_IN.x + (decoy.x / dl) * 3.4 * lean, LOTUS_IN.z + (decoy.z / dl) * 3.4 * lean, 0.85 * ease(lean * 1.6), (0.1 + 0.16 * Math.min(1, look.power)) * (0.4 + 0.6 * T.help) * (silent ? 0.6 : 1));
      R.ringFlood.value = look.doneAt >= 0 ? ease((t - look.doneAt - 0.8) / 1.5) * (0.35 + 0.65 * Math.max(0, 1 - Math.max(0, t - look.doneAt - 7) / 4)) : 0;

      // the false light: it comes up out of the water, silver, and beats between the heart's beats
      const cold = drift && T.twinAt >= 0 ? ease((t - T.twinAt) / 2.4) * (0.6 + 0.4 * T.lean) * (1 - 0.8 * back) * (T.fled ? Math.max(0, 1 - (t - T.fled) / 0.8) : 1) : 0;
      look.decoy += (cold - look.decoy) * (1 - Math.exp(-dt * (drift && !T.fled ? 1.8 : 5)));
      const cn = Math.floor((t - T.beatOrigin) / BEAT - 0.5);
      look.coldAt = T.beatOrigin + (cn + 0.5) * BEAT;
      if (cn !== look.coldN && drift && look.decoy > 0.05 && !T.fled) {
        from(decoy.x, decoy.z, 1);
        rings.otherBeat(look.coldAt, 0.9, 0.35);
      }
      look.coldN = cn;
      R.ringO.value.set(LOTUS_IN.x + other.x, LOTUS_IN.z + other.z, other.cold, 1);
      rings.update(t, 0.35 + 0.65 * T.help, other.cold ? look.decoy : 1, 0.4, other.cold ? 5.2 : 99);
      const C = lilies.state(COLD);
      C.seen = ease(look.decoy * 1.4);
      thread.visible = look.decoy > 0.02;
      thread.material.uniforms.power.value = look.decoy;
      thread.material.uniforms.age.value = t - look.coldAt;
      C.power = 1.5 * look.decoy * (1 + 0.25 * Math.exp(-(t - look.coldAt) * 5));
      C.open = 0.35 + 0.65 * look.decoy;

      // the lamps
      const next = T.beatOrigin + (Math.floor((t - T.beatOrigin) / BEAT) + 1) * BEAT; // the next arrival
      const come = Math.pow(1 - (next - t) / BEAT, 3); // it nears
      let best = 0, bestD = 1e9;
      lamps.forEach((L, i) => {
        const S = lilies.state(i);
        const waiting = i === T.active && (T.phase === 'beat' || drift);
        const own = silent && i === 0 && t - T.phaseAt > 2;
        const flare = Math.exp(-Math.max(0, t - L.flare) * 2.6) * (t >= L.flare ? 1 : 0);
        // its petals open a third with each beat kept
        const count = L.lit ? (silent && i === 0 ? 0.55 + 0.15 * T.own.length : 1) : waiting ? 0.16 + 0.26 * T.hits : 0.02;
        L.open += (count - L.open) * (1 - Math.exp(-dt * 4.5));
        S.open = L.open + flare * 0.08;
        // (from afar a bud with no light in it was not known for a lamp: until you stand at it, it glows and calls)
        const away = camPos ? THREE.MathUtils.smoothstep(Math.hypot(camPos.x - LOTUS_IN.x - S.x, camPos.z - LOTUS_IN.z - S.z), 4, 8) : 0;
        S.call += (((waiting || own) && !lean ? away * (0.7 + 0.3 * come) : 0) - S.call) * (1 - Math.exp(-dt * 3));
        let p = L.lit ? 1.0 + flare * 0.9 : waiting ? (0.5 + 0.2 * T.hits) * (1 - 0.5 * lean) + 0.5 * come * (1 - lean) + flare * 1.3 : 0;
        // in the silence they burn low, and the first one calls
        // (in the heart's own time: from your last raise, once there is one)
        const from1 = t - (T.own.length ? look.lastBeatAt : T.phaseAt), tick = Math.exp(-((from1 / BEAT) % 1) * 4);
        if (silent) p *= own ? 0.7 + 0.5 * tick : 0.3;
        if (T.done) p += 0.4 * T.open;
        p += 0.8 * S.call;
        S.power += (p - S.power) * (1 - Math.exp(-dt * 14));
        S.lean = L.lean * Math.exp(-Math.max(0, t - L.leanAt) * 3.5) * Math.cos(Math.max(0, t - L.leanAt) * 9) + 0.5 * lean * (i % 2 ? 0.6 : -0.6);
        // it rides the water, and lifts as a ring goes under it
        const passed = silent ? t - look.lastBeatAt - CROSS : age;
        S.bob = Math.sin(t * 0.8 + i * 1.9) * 0.018 + (passed >= 0 && passed < 2 ? 0.05 * Math.sin(passed * 9) * Math.exp(-passed * 3.4) * T.help : 0);
        if (camPos) {
          const d = Math.hypot(camPos.x - LOTUS_IN.x - S.x, camPos.z - LOTUS_IN.z - S.z);
          if (d < bestD) (best = i), (bestD = d);
        }
      });
      lilies.update(t, camPos && here.subVectors(camPos, LOTUS_IN));
      const A = lamps[Math.min(6, silent ? 0 : T.active)];
      R.ringAim.value.set(LOTUS_IN.x + A.L.position.x, LOTUS_IN.z + A.L.position.z, T.done || drift || silent ? 0 : 1, 2.4 * look.power * (1 - look.broken));
      lampLight.position.copy(lilies.flame(best, here));
      lampLight.position.y += 0.8;
      lampLight.intensity = 2.2 * lilies.state(best).power;

      city.uniforms.time.value = t;
      if (camPos) city.uniforms.eye.value.subVectors(camPos, LOTUS_IN);
      city.uniforms.power.value = look.power;
      city.uniforms.dim.value = (silent ? 0.55 : 1) * 0.5 + city.uniforms.dim.value * 0.5;
      quayMat.uniforms.dim.value = city.uniforms.dim.value;
      for (const m of pointMats) m.uniforms.time.value = t;
    },
  };
  return api;
};
