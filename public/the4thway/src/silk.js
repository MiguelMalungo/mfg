import * as THREE from 'three';
import { fibreTexture } from './fibres.js';

/*
 * The ascending spiral as living silk (refs/ending-film-1.jpg, -2.jpg): a band of light that leaves the flower's
 * right-hand rim, sweeps round behind the spires, comes over the avenue high above their tips, turns once more and
 * thins to three threads that wind close round the pillar up to the star.
 *
 *  - `cloth`: the band itself, folded lengthwise and slowly waving. It is thicker to look through where a fold
 *    stands edge-on, so folds and turns shine and the flat of it lets the rays through; it lies over what is
 *    behind it (not only added to it), or it would burn white in front of the pillar.
 *  - `loose`: the same cloth twice as wide and nearly all gone: only stray threads, drifting beside it.
 *  - `threads`: the three that go on to the star.
 *
 * The flat measure is s, 0 at the flower to 1 at the star; the band is spent at BAND.
 */

const BAND = 0.74; // how much of the climb is cloth; the rest is thread
const LENGTH = 520; // metres of cloth, roughly (the folds are measured by it)
const TURNS = 1.98;

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const mix = (a, b, k) => a + (b - a) * k;

const VERT = /* glsl */ `
  attribute vec3 wide; attribute vec3 up; attribute vec2 at;
  uniform float time; uniform float spread; uniform float shift;
  varying vec3 vN; varying vec3 vV; varying vec2 vAt; varying vec3 vIn;
  void main() {
    float x = at.y, l = at.x * ${LENGTH.toFixed(1)}, hw = max(length(wide), 0.05);
    vec3 W = wide / hw, N = up, T = cross(W, N);
    float room = smoothstep(0.3, 5.0, hw); // (no folds where it is only a tip)
    // the cloth waves, and lies in folds along its length: how far out of its own plane, and how steeply that changes
    float a = l * 0.075 + x * 1.3 - time * 0.33 + shift, b = l * 0.19 - x * 2.1 + time * 0.47 + shift * 2.0;
    float w = 1.5 * sin(l * 0.031 + time * 0.16 + shift), c = x * 5.0 + l * 0.04 + w;
    float e = 0.4 + 0.6 * x * x;
    float f = 1.7 * sin(a) + 0.8 * e * sin(b) + 0.7 * sin(c);
    float fx = 1.7 * 1.3 * cos(a) + 0.8 * (1.2 * x * sin(b) - 2.1 * e * cos(b)) + 0.7 * 5.0 * cos(c);
    float fl = 1.7 * 0.075 * cos(a) + 0.8 * e * 0.19 * cos(b) + 0.7 * 0.04 * cos(c);
    vec3 p = position + wide * x * spread + N * f * room * spread;
    vec3 n = N - (W * (fx / hw) + T * fl) * room;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vN = normalMatrix * n;
    vV = -mv.xyz;
    vIn = normalMatrix * vec3(-p.x, 0.0, -p.z);
    vAt = vec2(at.x, x);
    gl_Position = projectionMatrix * mv;
  }`;

const FRAG = /* glsl */ `
  uniform sampler2D fibres; uniform float draw; uniform float power; uniform float time; uniform float loose; uniform float flare;
  varying vec3 vN; varying vec3 vV; varying vec2 vAt; varying vec3 vIn;
  void main() {
    float s = vAt.x, x = vAt.y, l = s * ${LENGTH.toFixed(1)};
    vec4 f = texture2D(fibres, vec2(x * 0.16 + 0.05 * sin(l * 0.017), l * 0.0052 - time * 0.012));
    vec4 g = texture2D(fibres, vec2(x * 0.41 + 0.37, l * 0.0031 + 0.2 - time * 0.007));
    // the point it is drawn from is frayed: some threads run ahead of the others
    float ahead = draw - s - 0.035 * (f.g - 0.5);
    float on = smoothstep(0.0, 0.05, ahead);
    if (on <= 0.0) discard;
    float tip = exp(-max(ahead, 0.0) * 26.0) * step(draw, 0.999);
    vec3 n = normalize(vN), v = normalize(vV);
    float nv = abs(dot(n, v));
    float rim = abs(x) + 0.22 * (f.b - 0.5) + 0.12 * (g.g - 0.5); // the hems are frayed too
    float body = smoothstep(1.02, 0.78, rim);
    float thread = f.g * f.b, stray = pow(f.g * g.b * 1.5, 3.0);
    vec3 col; float a;
    // it glows from inside: the pillar shines through it from its other side
    float lit = 0.5 + 0.5 * dot(n, normalize(vIn)) * sign(dot(n, v));
    float run = 0.82 + 0.4 * pow(texture2D(fibres, vec2(0.13, l * 0.0021 - time * 0.02)).r, 2.0);
    if (loose > 0.5) {
      a = clamp(stray * 1.9, 0.0, 1.0) * smoothstep(1.0, 0.6, abs(x)) * 0.36;
      col = vec3(1.0, 0.56, 0.3) * 0.8;
    } else {
      float dens = (0.85 + 0.45 * f.r * f.r + 0.22 * thread) * mix(1.0, 0.8, g.a);
      a = 1.0 - exp(-dens * 0.85 / max(nv, 0.22));
      a *= smoothstep(0.0, 0.14, nv) * body;
      float deep = clamp(0.04 + 0.3 * thread + 0.85 * lit * (0.78 + 0.22 * f.g), 0.0, 1.0);
      col = mix(vec3(0.5, 0.125, 0.036), vec3(1.0, 0.46, 0.21), deep) * (0.42 + 0.5 * lit);
      col += vec3(1.0, 0.66, 0.44) * (stray * 0.4 + 0.45 * exp(-pow((x - 0.8 + 0.1 * (g.g - 0.5)) / 0.05, 2.0)));
      col += vec3(1.0, 0.6, 0.38) * pow(1.0 - nv, 4.0) * 0.16;
    }
    a *= on * smoothstep(0.0, 0.05, s);
    col = col * run * power * (1.0 + flare * 0.35) + vec3(1.0, 0.8, 0.6) * tip * 1.5;
    gl_FragColor = vec4(col * a, a * 0.85);
  }`;

const THREADS_VERT = /* glsl */ `
  attribute vec3 way; attribute vec2 at; uniform float tall;
  varying vec2 vAt; varying float vThin;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 d = normalize((modelViewMatrix * vec4(way, 0.0)).xyz);
    vec3 side = normalize(cross(d, normalize(mv.xyz)) + 1e-5);
    float px = 2.0 * max(-mv.z, 1.0) / (projectionMatrix[1][1] * tall), w = max(0.42, px * 1.8);
    vThin = 0.42 / w;
    mv.xyz += side * at.y * w;
    vAt = at;
    gl_Position = projectionMatrix * mv;
  }`;
const THREADS_FRAG = /* glsl */ `
  uniform float draw; uniform float power; uniform float time; varying vec2 vAt; varying float vThin;
  void main() {
    float ahead = draw - vAt.x;
    float on = smoothstep(0.0, 0.004, ahead);
    float run = 0.65 + 0.35 * sin(vAt.x * 160.0 - time * 2.2);
    float tip = exp(-max(ahead, 0.0) * 40.0) * step(draw, 0.999);
    gl_FragColor = vec4(vec3(1.0, 0.68, 0.44) * exp(-vAt.y * vAt.y * 3.0) * vThin * (on * run * 1.5 + on * tip * 3.0) * smoothstep(${(BAND - 0.14).toFixed(3)}, ${(BAND + 0.03).toFixed(3)}, vAt.x) * power, 1.0);
  }`;

/** foot: the flower's rim (y); top: the star (y); both over the group's own origin, which stands on the pillar's axis. */
export const buildSilk = ({ foot, top }) => {
  const g = new THREE.Group();
  /** The middle of the band, for k = 0..1 along it. */
  const path = (k, out) => {
    const R = mix(25, 47 - 12 * k, ease(k / 0.2));
    const th = Math.PI / 2 - 0.15 + k * TURNS * Math.PI * 2; // from the right, round behind, to the left, over the avenue
    return out.set(Math.sin(th) * R, foot + (top * 0.6 - foot) * Math.pow(k, 1.12), Math.cos(th) * R);
  };
  const strand = (k, n, out) => {
    // k 0..1 from a little before the band's end to the star
    const a = Math.max(0, k * 1.14 - 0.14);
    path(0.86 + 0.14 * Math.min(1, k / 0.14), out);
    const R0 = Math.hypot(out.x, out.z), th0 = Math.atan2(out.x, out.z), y0 = out.y;
    const R = mix(R0, 0.7, 1 - Math.pow(1 - a, 1.7)) + Math.sin(k * 9 + n * 2.1) * 1.6 * (1 - a) * Math.min(1, k * 6);
    const th = th0 + a * 1.55 * Math.PI * 2 + n * 0.16 * (1 - a) + (n * 2.1) * a;
    return out.set(Math.sin(th) * R, y0 + (top - y0) * Math.pow(a, 1.05) + (n - 1) * 1.5 * (1 - a), Math.cos(th) * R);
  };

  const ALONG = 460, ACROSS = 14;
  const pos = [], wide = [], up = [], at = [], idx = [];
  {
    const c = new THREE.Vector3(), d = new THREE.Vector3(), T = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3();
    for (let i = 0; i <= ALONG; i++) {
      const k = i / ALONG;
      path(k, c);
      path(Math.min(1, k + 0.001), d);
      path(Math.max(0, k - 0.001), T);
      T.subVectors(d, T).normalize();
      // it leans outward like a banked road, now more, now less
      const out = 0.62 + 0.34 * Math.sin(k * 8.5 + 0.6);
      const r = Math.hypot(c.x, c.z);
      W.set((c.x / r) * out, 0.78, (c.z / r) * out);
      W.addScaledVector(T, -W.dot(T)).normalize();
      N.crossVectors(T, W).normalize();
      const hw = 0.12 + 8.8 * ease(k / 0.2) * (1 - 0.3 * k) * Math.pow(ease((1 - k) / 0.24), 0.75);
      for (let j = 0; j <= ACROSS; j++) {
        pos.push(c.x, c.y, c.z);
        wide.push(W.x * hw, W.y * hw, W.z * hw);
        up.push(N.x, N.y, N.z);
        at.push(k, (j / ACROSS) * 2 - 1);
        if (i < ALONG && j < ACROSS) {
          const a = i * (ACROSS + 1) + j, b = a + ACROSS + 1;
          idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('wide', new THREE.Float32BufferAttribute(wide, 3));
  geo.setAttribute('up', new THREE.Float32BufferAttribute(up, 3));
  geo.setAttribute('at', new THREE.Float32BufferAttribute(at, 2));
  geo.setIndex(idx);
  const shared = { fibres: { value: fibreTexture() }, power: { value: 1 }, time: { value: 0 }, flare: { value: 0 }, draw: { value: 0 } };
  const sheet = (loose) => {
    const m = new THREE.Mesh(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        fog: false,
        side: THREE.DoubleSide,
        // laid over what is behind it, and shining by itself
        blending: THREE.CustomBlending,
        blendSrc: THREE.OneFactor,
        blendDst: THREE.OneMinusSrcAlphaFactor,
        uniforms: { ...shared, loose: { value: loose }, spread: { value: loose ? 1.45 : 1 }, shift: { value: loose ? 1.9 : 0 } },
        vertexShader: VERT,
        fragmentShader: FRAG,
      }),
    );
    m.frustumCulled = false;
    m.renderOrder = 3;
    g.add(m);
    return m;
  };
  const cloth = sheet(0), stray = sheet(1);

  // the threads
  const tPos = [], tWay = [], tAt = [], tIdx = [];
  {
    const N = 260, c = new THREE.Vector3(), d = new THREE.Vector3();
    for (let n = 0; n < 3; n++)
      for (let i = 0; i <= N; i++) {
        const k = i / N;
        strand(k, n, c);
        strand(Math.min(1, k + 0.002), n, d);
        if (i === N) strand(0.997, n, d), d.subVectors(c, d);
        else d.sub(c);
        const s = BAND - 0.1 + (1 - BAND + 0.1) * k, a = tPos.length / 3;
        for (const side of [-1, 1]) tPos.push(c.x, c.y, c.z), tWay.push(d.x, d.y, d.z), tAt.push(s, side);
        if (i < N) tIdx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
      }
  }
  const tGeo = new THREE.BufferGeometry();
  tGeo.setAttribute('position', new THREE.Float32BufferAttribute(tPos, 3));
  tGeo.setAttribute('way', new THREE.Float32BufferAttribute(tWay, 3));
  tGeo.setAttribute('at', new THREE.Float32BufferAttribute(tAt, 2));
  tGeo.setIndex(tIdx);
  const tU = { draw: { value: 0 }, power: shared.power, time: shared.time, tall: { value: 900 } };
  const threads = new THREE.Mesh(tGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: tU, vertexShader: THREADS_VERT, fragmentShader: THREADS_FRAG }));
  threads.onBeforeRender = (renderer) => (tU.tall.value = renderer.getRenderTarget()?.height || 900);
  threads.frustumCulled = false;
  threads.renderOrder = 3;
  g.add(threads);

  return {
    group: g,
    cloth,
    stray,
    /** Where the climb has come to, s = 0..1 (the group's own space). */
    at: (s, out) => (s < BAND ? path(s / BAND, out) : strand(Math.min(1, 0.14 + (0.86 * (s - BAND)) / (1 - BAND)), 1, out)),
    /** draw: how far it has climbed, 0..1; power: its light; flare: the star's, falling on it. */
    update(t, draw, power, flare = 0) {
      g.visible = draw > 0.001;
      shared.time.value = t;
      shared.power.value = power;
      shared.flare.value = flare;
      // (the frayed front needs a little more than the end to be whole)
      shared.draw.value = draw >= BAND ? 1.2 : (draw / BAND);
      tU.draw.value = draw >= 0.999 ? 1.1 : draw;
    },
  };
};

/* ───────────────────────── the last steps ───────────────────────── */

const FOLD_VERT = /* glsl */ `
  attribute float hang;
  uniform float time;
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vHang;
  void main() {
    // a cloth that hangs: deep slow folds across, a little more of them toward the foot, swaying
    float x = position.x, y = position.y, k = hang * 2.4, low = 1.25 - 0.4 * clamp(y / 30.0, 0.0, 1.0);
    float a = x * 0.41 + k + time * 0.13 + 0.5 * sin(y * 0.07 + k), b = x * 0.93 - k * 1.7 - time * 0.19 + 0.35 * sin(y * 0.11), c = x * 0.17 + k * 0.6 - time * 0.07;
    float f = (1.5 * sin(a) + 0.6 * sin(b)) * low + 2.2 * sin(c);
    float fx = (1.5 * 0.41 * cos(a) + 0.6 * 0.93 * cos(b)) * low + 2.2 * 0.17 * cos(c);
    vec4 mv = modelViewMatrix * vec4(x, y, position.z + f, 1.0);
    vN = normalMatrix * vec3(-fx, 0.0, 1.0);
    vV = -mv.xyz;
    vP = position;
    vHang = hang;
    gl_Position = projectionMatrix * mv;
  }`;
const FOLD_FRAG = /* glsl */ `
  uniform sampler2D fibres; uniform float time; uniform float power;
  varying vec3 vN; varying vec3 vV; varying vec3 vP; varying float vHang;
  void main() {
    float near = length(vV), nv = abs(dot(normalize(vN), vV / max(near, 0.01)));
    // threads of light from top to foot, broad ones and fine ones; brighter where the cloth stands edge-on to the eye
    vec4 f = texture2D(fibres, vec2(vP.x * 0.021 + vHang * 0.37, vP.y * 0.006 - time * 0.011));
    vec4 g = texture2D(fibres, vec2(vP.x * 0.056 + vHang * 0.71, 0.4 + vP.y * 0.004 - time * 0.017));
    float thread = f.r * f.r * 0.8 + 0.5 * f.g * g.g + 0.7 * pow(g.r * f.a, 2.0);
    float fold = (1.0 - exp(-0.34 / max(nv, 0.16))) * smoothstep(0.0, 0.12, nv);
    // it comes down out of the light above and is spent before the water; its sides are lost in the dark
    float foot = smoothstep(0.0, 9.0 + 7.0 * g.a, vP.y) * smoothstep(46.0, 20.0, vP.y);
    float side = max(1.0 - vP.x * vP.x / 625.0, 0.0);
    // (there is no wall of it: it parts as you come up to it, and one never sees it from far off)
    float here = smoothstep(1.5, 9.0, near) * smoothstep(52.0, 24.0, near);
    vec3 col = mix(vec3(1.0, 0.43, 0.17), vec3(1.0, 0.78, 0.6), clamp(vHang * 0.3 + 0.5 * f.r - 0.1, 0.0, 1.0));
    gl_FragColor = vec4(col * thread * fold * foot * side * side * here * power, 1.0);
  }`;

/**
 * Folds of light that hang across the last steps, one behind the other: the light one walks into has a near and a far.
 * at: where each hangs (z). All one mesh, one draw.
 */
export const buildFolds = (at) => {
  const NX = 72, NY = 8, W = 25, H = 46;
  const pos = [], hang = [], idx = [];
  // (the farthest first: they lie over one another in that order)
  [...at.keys()].sort((a, b) => at[a] - at[b]).forEach((n) => {
    const base = pos.length / 3;
    for (let j = 0; j <= NY; j++)
      for (let i = 0; i <= NX; i++) {
        pos.push(((i / NX) * 2 - 1) * W, (j / NY) * H, at[n]);
        hang.push(n);
        if (i < NX && j < NY) {
          const a = base + j * (NX + 1) + i, b = a + NX + 1;
          idx.push(a, a + 1, b, b, a + 1, b + 1);
        }
      }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('hang', new THREE.Float32BufferAttribute(hang, 1));
  geo.setIndex(idx);
  const uniforms = { fibres: { value: fibreTexture() }, time: { value: 0 }, power: { value: 0 } };
  const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms, vertexShader: FOLD_VERT, fragmentShader: FOLD_FRAG }));
  m.frustumCulled = false;
  m.renderOrder = 12; // (before everything: over the water and the silk)
  return m;
};
