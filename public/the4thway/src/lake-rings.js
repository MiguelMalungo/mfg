import * as THREE from 'three';
import { painted, rng } from './textures.js';

/*
 * The rings of glitter on the lake inside the lotus (refs/lotus-beam.webp): many thin circles, a metre apart, that
 * always stand on the water like embers, and the heart's beats, each one bright crest that runs out through them and
 * leaves them glowing behind it. All of it is drawn by the water itself (its shader is given these lines): one layer
 * less to lay over half the picture, and the crest bends what the water mirrors, as a real wave would.
 *
 * One ring, unrolled, is a small painted picture (`ringPicture`): 2.5 m along by 1 m across, that meets itself on all
 * sides. Red: the crest, a few threads of light that wander round each other. Green: its glitter, short dashes along
 * the ring. Blue: the soft skirt on the side of the heart. A painted picture has its own smaller copies, so a ring
 * is as fine at 2 m as it is quiet at 30.
 *
 * Where the crests are is worked out here, not for every pixel: `run` is a picture 256 wide and 2 high, by the
 * distance from the middle. Red: metres to the nearest crest, green: how bright it is, blue: how much the water there
 * still glows, alpha: a number of its own. Its first row is for the rings of the heart, its second for those that
 * come from somewhere else (`other`): the false light's, or your own in the silence.
 */
const TILE = 2.5; // metres along the ring
export const CREST = 0.64; // where the crest lies across the picture (0 the heart's side)
const FAR = 40, BINS = 256;

let made = null;
export const ringPicture = () => {
  if (made) return made;
  const W = 1024, H = 512, Y = H * CREST;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'lighter';
  g.lineCap = 'round';
  const r = rng(90211);
  // a line that wanders, and meets itself at the end of the picture
  const wander = (n) => {
    const a = Array.from({ length: n }, () => r() * 2 - 1);
    return (x) => {
      const u = (((x / W) % 1) + 1) % 1 * n, i = Math.floor(u), f = u - i, k = f * f * (3 - 2 * f);
      return a[i % n] * (1 - k) + a[(i + 1) % n] * k;
    };
  };
  const line = (x0, y0, x1, y1, w, style) => {
    g.lineWidth = w;
    g.strokeStyle = style;
    for (const s of [0, x1 > W ? -W : x0 < 0 ? W : 0]) {
      g.beginPath();
      g.moveTo(x0 + s, y0);
      g.lineTo(x1 + s, y1);
      g.stroke();
      if (!(x1 > W || x0 < 0)) break;
    }
  };
  const slow = wander(5), quick = wander(17);
  const crestAt = (x) => Y + slow(x) * 7 + quick(x) * 3;
  // the skirt: long soft streaks on the inner side, fainter the further in
  for (let i = 0; i < 900; i++) {
    const x = r() * W, back = 190 * Math.pow(r(), 1.9), len = 30 + 130 * r(), y = crestAt(x) - 3 - back;
    line(x, y, x + len, crestAt(x + len) - 3 - back + (r() - 0.5) * 7, 1.5 + 9 * r(), `rgba(0,0,255,${(0.17 * Math.pow(1 - back / 200, 1.4) * r()).toFixed(3)})`);
  }
  // the threads of the crest: one that holds all the way round, others that leave it and come back
  for (let k = 0; k < 9; k++) {
    const a = wander(4 + k), b = wander(21 + 3 * k), luck = wander(9 + 2 * k), main = k === 0;
    for (let x = 0; x < W; x += 6) {
      const off = (u) => (main ? 0 : -3 + a(u) * (6 + k * 2.1) - k * 1.4) + b(u) * 1.7;
      const on = main ? 0.55 + 0.45 * luck(x) : Math.max(0, luck(x) + 0.1);
      if (on <= 0.02) continue;
      line(x, crestAt(x) + off(x), x + 6, crestAt(x + 6) + off(x + 6), main ? 2 + 2.2 * Math.max(0, luck(x)) : 0.8 + 1.6 * on, `rgba(255,0,0,${Math.min(1, main ? 0.5 + 0.5 * on : 0.8 * on).toFixed(3)})`);
    }
  }
  // the glitter: short dashes that lie along the ring, thick at the crest and few further off
  for (let i = 0; i < 4200; i++) {
    const x = r() * W, q = r(), far = q > 0.9;
    const d = far ? (r() - CREST) * H : q > 0.68 ? -Math.log(1 - r()) * 11 : Math.log(1 - r()) * 34;
    const y = far ? CREST * H + d : crestAt(x) + d, len = 1.5 + 11 * r() * r(), b = Math.pow(r(), 2.2) * (far ? 0.5 : 1);
    line(x, y, x + len, y + (r() - 0.5) * 2.4, 0.9 + 1.3 * r(), `rgba(0,255,0,${b.toFixed(3)})`);
  }
  made = painted(c);
  made.flipY = false;
  made.wrapS = made.wrapT = THREE.RepeatWrapping;
  made.anisotropy = 8;
  return made;
};

const HEAD = /* glsl */ `
  uniform sampler2D ringPic; uniform sampler2D ringRun;
  uniform vec4 ringC; // the heart's rings: their middle (x, z), how ashen they are, how brightly they stand
  uniform vec4 ringO; // the others: their middle (x, z), how cold, how bright
  uniform vec4 ringAim; // the lamp that waits: where (x, z), how much a crest flares as it meets it; the pillar's light
  uniform float ringFlood; // the end: all of them alight
  // a piece of the unrolled ring (its slopes are given: the angle has a seam, and each ring its own measure)
  vec3 ringCut(float turn, vec2 gTurn, float many, float off, float d, vec2 gD, float wide) {
    return textureGrad(ringPic, vec2(turn * many + off, ${CREST.toFixed(2)} + d / wide), vec2(gTurn.x * many, gD.x / wide), vec2(gTurn.y * many, gD.y / wide)).rgb;
  }
  vec4 ringRow(float r, float row) { return texture2D(ringRun, vec2((r * ${((BINS - 1) / FAR).toFixed(4)} + 0.5) / ${BINS.toFixed(1)}, row)); }
  // the light of one crest at d metres from it, and the slope of its wave
  vec3 ringCrest(vec3 cut, float d, float soft) {
    float w = 0.016 + soft, core = exp(-d * d / (w * w)) * 0.016 / w;
    float in1 = step(${(-CREST * 1.4).toFixed(3)}, d) * step(d, ${((1 - CREST) * 1.4).toFixed(3)});
    return vec3(1.0, 0.74, 0.5) * ((cut.r * 2.6 + cut.g * 1.5) * in1 + core * (0.35 + 0.9 * cut.r)) + vec3(1.0, 0.36, 0.13) * cut.b * 0.9 * in1;
  }
`;

const RINGS = /* glsl */ `
    vec3 fire = vec3(0.0);
    vec2 wave = vec2(0.0);
    vec2 ringDx = dFdx(p), ringDy = dFdy(p), ringQ = p - ringC.xy;
    float ringR = length(ringQ);
    if (ringR < ${FAR.toFixed(1)} && ringR > 0.5) {
      vec2 e = ringQ / ringR, s = vec2(-e.y, e.x);
      vec2 gD = vec2(dot(ringDx, e), dot(ringDy, e)), gT = vec2(dot(ringDx, s), dot(ringDy, s)) / (ringR * 6.2831853);
      float turn = atan(ringQ.y, ringQ.x) / 6.2831853, r = ringR + swell.x * 0.05;
      vec4 run = ringRow(r, 0.25);
      float edge = smoothstep(${FAR.toFixed(1)}, 24.0, r) * smoothstep(2.0, 4.0, r);
      // the circles that stand: two copies of each slide past one another, so that its threads are never still
      float k = floor(r + 0.5), d = r - k, many = max(floor(k * ${((2 * Math.PI) / TILE).toFixed(5)} + 0.5), 1.0), luck = fract(k * 0.618), way = mod(k, 2.0) * 2.0 - 1.0;
      vec3 a = ringCut(turn, gT, many, luck + way * time * 0.012, d, gD, 1.0), b = ringCut(turn, gT, many, luck * 7.3 - way * time * 0.019, d, gD, 1.0);
      float shimmer = 0.55 + 0.9 * smoothstep(-0.25, 0.35, fine.x + 0.4 * swell.y);
      float glow = ringC.w * shimmer + run.b * 1.3 + ringFlood * (0.7 + 0.5 * shimmer);
      float crest = a.r * b.r * 1.6 + 0.55 * (a.r + b.r), dust = max(a.g, b.g) * shimmer;
      fire += (vec3(1.0, 0.66, 0.4) * crest + vec3(1.0, 0.56, 0.3) * dust * 0.8 + vec3(1.0, 0.34, 0.11) * (a.b + b.b) * 0.34) * glow;
      wave += e * sin(d * 6.2831853) * 0.012;
      // the beat: its crest, and the glow it leaves in them
      if (run.g > 0.003) {
        float near = ringAim.z * exp(-dot(p - ringAim.xy, p - ringAim.xy) * 0.45);
        vec3 f = ringCut(turn, gT, 11.0, run.a + time * 0.05, run.r, gD, 1.4) + 0.5 * ringCut(turn, gT, 13.0, run.a - time * 0.07, run.r, gD, 1.4);
        fire += ringCrest(f, run.r, length(gD) * 0.7) * run.g * (1.0 + 1.5 * near);
        wave -= e * run.r * 3.0 * exp(-run.r * run.r * 20.0) * run.g * 0.3;
      }
      fire = mix(fire, dot(fire, vec3(0.3, 0.5, 0.2)) * vec3(0.7, 0.72, 0.74), ringC.z) * edge;
    }
    if (ringO.w > 0.003) {
      vec2 q = p - ringO.xy;
      float r = max(length(q), 0.2);
      vec4 run = ringRow(r, 0.75);
      if (run.g > 0.003 && r < ${FAR.toFixed(1)}) {
        vec2 e = q / r, s = vec2(-e.y, e.x);
        vec2 gD = vec2(dot(ringDx, e), dot(ringDy, e)), gT = vec2(dot(ringDx, s), dot(ringDy, s)) / (r * 6.2831853);
        vec3 f = ringCut(atan(q.y, q.x) / 6.2831853, gT, 7.0, run.a + time * 0.05, run.r, gD, 1.4);
        vec3 c = ringCrest(f, run.r, length(gD) * 0.7);
        fire += mix(c, dot(c, vec3(0.3, 0.5, 0.2)) * vec3(0.55, 0.85, 1.15), ringO.z) * run.g * ringO.w;
        wave -= e * run.r * 3.0 * exp(-run.r * run.r * 20.0) * run.g * 0.3;
      }
    }
`;

/*
 * The pillar in the water. The mirror is too coarse for it near the eye (it broke into one pale zigzag), so here it
 * is found for each pixel: the ray thrown back by the small waves passes the pillar at some distance aside, and where
 * that is less than the pillar's width there is light. On waves this small those places are thin closed loops, a net
 * of them near the eye that draws together into one line further off.
 */
const PATH = /* glsl */ `
    if (ringAim.w > 0.002) {
      vec2 toC = ringC.xy - p;
      vec2 small = nrm(p * 0.37 + vec2(time * 0.017, -time * 0.023)) * 0.5 + nrm(p * 0.93 - vec2(time * 0.031, time * 0.043)) * 0.55 + nrm(p * 2.1 + vec2(time * 0.07, -time * 0.05)) * 0.34 + nrm(p * 4.6 - vec2(time * 0.09, time * 0.06)) * 0.16;
      vec2 lean = tilt + rip + wave + small * 0.16;
      vec3 back = reflect(-V, normalize(vec3(-lean.x, 1.0, -lean.y)));
      float flat1 = max(length(back.xz), 1e-3);
      vec2 f = back.xz / flat1;
      float aside = f.x * toC.y - f.y * toC.x, ahead = dot(f, toC), w = 0.15, ws = w + 0.7 * fwidth(aside) + 1.1 * smoothstep(12.0, 3.0, length(cameraPosition.xz - p));
      // (near the flower its petals stand between; from further off the light fills them too, and the whole line is there)
      float dist = length(cameraPosition.xz - p), far1 = smoothstep(13.0, 20.0, length(cameraPosition.xz - ringC.xy));
      float net = exp(-aside * aside / (ws * ws)) * w / ws;
      // (at your feet its loops are wide and few, and would look drawn: there it is only a glimmer)
      fire += vec3(1.0, 0.8, 0.6) * net * step(0.0, ahead) * far1 * (0.12 + 0.88 * smoothstep(3.0, 9.0, dist) + 1.6 * smoothstep(7.0, 22.0, dist)) * ringAim.w;
    }
`;

export const buildLakeRings = (waterObj, { at, from, speed }) => {
  const m = waterObj.material, half = THREE.DataUtils.toHalfFloat;
  const data = new Uint16Array(BINS * 2 * 4);
  const run = new THREE.DataTexture(data, BINS, 2, THREE.RGBAFormat, THREE.HalfFloatType);
  run.minFilter = run.magFilter = THREE.LinearFilter;
  run.needsUpdate = true;
  const U = {
    ringPic: { value: ringPicture() },
    ringRun: { value: run },
    ringC: { value: new THREE.Vector4(at.x, at.z, 0, 0.2) },
    ringO: { value: new THREE.Vector4(at.x, at.z, 0, 0) },
    ringAim: { value: new THREE.Vector4(at.x, at.z, 0, 0) },
    ringFlood: { value: 0 },
  };
  Object.assign(m.uniforms, U);
  const put = (at1, text) => {
    if (m.fragmentShader.split(at1).length !== 2) throw new Error('lake: the water has changed: ' + at1);
    m.fragmentShader = m.fragmentShader.replace(at1, () => text);
  };
  put('void main() {', HEAD + '\n  void main() {');
  put('vec3 N = normalize(vec3(-(tilt.x + rip.x), 1.0, -(tilt.y + rip.y)));', RINGS + '\n    vec3 N = normalize(vec3(-(tilt.x + rip.x + wave.x), 1.0, -(tilt.y + rip.y + wave.y)));');
  put('gl_FragColor = vec4(mix(body, refl, fres), 1.0);', PATH + '\n    gl_FragColor = vec4(mix(body, refl, fres) + fire, 1.0);');

  // each: when it set out, its own number
  const heart = [], other = [];
  const row = (list, j, t, start, live, reach) => {
    for (let i = 0; i < BINS; i++) {
      const r = (i / (BINS - 1)) * FAR;
      let d = 9, next = 9, s = 0, own = 0, glow = 0;
      for (const b of list) {
        const age = t - b.t;
        if (age < 0) continue;
        const q = r - (start + age * speed), k = Math.min(1, age / 0.12) * Math.exp(-Math.max(0, age - 1.15) * b.die) * b.k;
        if (Math.abs(q) < Math.abs(d)) (next = d), (d = q), (s = k), (own = b.n);
        else if (Math.abs(q) < Math.abs(next)) next = q;
        if (q < 0.1) glow = Math.max(glow, k * Math.exp(Math.min(q, 0) * 0.62));
      }
      // (half way between two crests the distance jumps: there must be no light there)
      if (Math.abs(d) > 1 || Math.abs(next) - Math.abs(d) < 0.32) s = 0;
      const far = Math.exp(-((r / reach) ** 2));
      (s *= far), (glow *= far);
      data.set([half(Math.max(-2, Math.min(2, d))), half(s * live), half(glow * live), half(own)], (j * BINS + i) * 4);
    }
  };
  let count = 0;
  const add = (list, t, k, die) => {
    list.push({ t, k, die, n: (count++ * 0.618) % 1 });
    if (list.length > 12) list.shift();
  };
  return {
    uniforms: U,
    /** A crest sets out from the heart at time t (k: how bright, die: how soon it fades), or from the other middle. */
    beat: (t, k = 1, die = 0.13) => add(heart, t, k, die),
    otherBeat: (t, k = 1, die = 0.13) => add(other, t, k, die),
    clearOther: () => (other.length = 0),
    /** live, otherLive: how bright the crests are (0 to 1 and over); otherReach: metres, how far the others are seen. */
    update(t, live, otherLive = 0, otherFrom = 0.4, otherReach = 99) {
      row(heart, 0, t, from, live, 99);
      row(other, 1, t, otherFrom, otherLive, otherReach);
      U.ringO.value.w = otherLive > 0.003 && other.length ? 1 : 0;
      run.needsUpdate = true;
    },
  };
};
