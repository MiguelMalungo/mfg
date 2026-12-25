import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { latticeTexture } from './lattice.js';

/*
 * From the drawn scene to the screen, in one chain written for this game (until 2026-12-24 it was
 * three's stock passes, whose bloom gave back 3.2 times the light above white and burnt every lamp to a
 * white hole):
 *
 *   scene → depth of field → glow (and the eye) → mist → the last pass → edges smoothed (SMAA)
 *
 *  - The glow is a pyramid of ever smaller pictures. Only what is brighter than white enters it, and only
 *    the part above white, so a lamp gives a halo of its own colour. Its smallest picture is always 5
 *    pixels high: a halo covers the same part of the view at any resolution, on any screen.
 *  - The eye is one pixel that remembers how bright the picture was. It closes quickly and opens slowly,
 *    within limits set for each place (`place` below), and jumps when the player is carried elsewhere.
 *  - The mist lies on the plain's water: a few steps through the lowest metres of air, at half the size.
 *  - The last pass does everything that needs only its own pixel at once: fringe, mist, glow, exposure,
 *    grade, remembering and forgetting, the film curve, vignette, grain.
 *
 * The forest and the ending keep the owner's approved picture: there (`old` = 1) the glow and the curve
 * are the ones their look was made with, and the eye stands still.
 */

const VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const quad = (uniforms, fragmentShader, vertexShader = VERT) => new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, depthTest: false, depthWrite: false, toneMapped: false });
const u = (value) => ({ value });
const LUMA = 'vec3(0.2126, 0.7152, 0.0722)';

/*
 * A body's bones are worked out, and sent to the graphics card, once for a picture and before any of it is drawn.
 * three.js does that anew for every drawing of the scene: twice here (the water's mirror, the view), and in the middle
 * of the drawing, where the card has to put its half-drawn picture away and fetch it again.
 */
const bodies = new Set(); // the skeletons that were in the last picture
let pictures = 0, drawing = 0; // how many there have been, and which one is being drawn (0: none)
const pose = THREE.Skeleton.prototype.update;
THREE.Skeleton.prototype.update = function () {
  if (drawing) {
    bodies.add(this);
    if (this.posedFor === drawing) return;
    this.posedFor = drawing;
  }
  pose.call(this);
};
const poseAhead = (renderer) => {
  for (const s of bodies) {
    pose.call(s);
    s.posedFor = pictures;
    if (s.boneTexture) renderer.initTexture(s.boneTexture);
  }
  bodies.clear(); // (it fills again as they are drawn)
};

/*
 * Depth of field, like a camera lens: whatever is at the centre of the view is in focus; nearer and
 * farther things soften. The hand and the lantern (closer than 1.3 m) always stay sharp. 12 taps on a
 * golden-angle disc (it is never wider than three pixels or so); a sample only spreads into a pixel if
 * its own blur is at least that wide, so sharp things don't bleed onto blurred ones.
 */
const dofMaterial = () =>
  quad(
    { tDiffuse: u(null), tDepth: u(null), near: u(0.05), far: u(4000), aperture: u(16), maxBlur: u(5), resolution: u(new THREE.Vector2(1, 1)), focus: u(8) },
    /* glsl */ `
    uniform sampler2D tDiffuse; uniform sampler2D tDepth;
    uniform float near; uniform float far; uniform float aperture; uniform float maxBlur; uniform float focus;
    uniform vec2 resolution;
    varying vec2 vUv;
    float coc(vec2 uv) {
      float near1 = (1.0 - texture2D(tDepth, uv).x * (1.0 - near / far)) / near; // one over the distance
      // (only what lies behind: a sleeper who passes close by stays clear, blurred he had a torn grey fringe)
      return near1 > 1.0 / 1.3 ? 0.0 : clamp((1.0 / focus - near1) * aperture, 0.0, maxBlur);
    }
    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      float c = coc(vUv);
      if (c < 0.6) { gl_FragColor = base; return; }
      vec3 acc = base.rgb;
      float wsum = 1.0;
      vec2 dir = vec2(1.0, 0.0);
      const mat2 TURN = mat2(-0.737369, 0.675490, -0.675490, -0.737369); // the golden angle
      for (int i = 0; i < 12; i++) {
        float r = sqrt((float(i) + 0.5) / 12.0) * c;
        vec2 uv = vUv + dir * r / resolution;
        float w = clamp(coc(uv) - r + 1.0, 0.0, 1.0);
        acc += texture2D(tDiffuse, uv).rgb * w;
        wsum += w;
        dir = TURN * dir;
      }
      gl_FragColor = vec4(acc / wsum, base.a);
    }`,
  );

/*
 * Light shafts (made for the first ending's diamond; finale.shafts is 0 now, so it stays off): the
 * frame's brightest pixels are smeared outward from the light's position on screen.
 */
const shaftMaterial = () =>
  quad(
    { tDiffuse: u(null), lightPos: u(new THREE.Vector2(0.5, 0.7)), shafts: u(0), threshold: u(1.05), tint: u(new THREE.Color(1.0, 0.82, 0.55)), time: u(0) },
    /* glsl */ `
    uniform sampler2D tDiffuse; uniform vec2 lightPos; uniform float shafts; uniform float threshold; uniform vec3 tint; uniform float time;
    varying vec2 vUv;
    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      const int N = 48;
      vec2 delta = (vUv - lightPos) * 0.9 / float(N);
      // jitter the start so the steps don't band
      float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy + time * 60.0, vec2(0.06711056, 0.00583715))));
      vec2 uv = vUv - delta * j;
      float illum = 1.0;
      vec3 acc = vec3(0.0);
      for (int i = 0; i < N; i++) {
        uv -= delta;
        vec3 smp = texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).rgb;
        acc += max(smp - threshold, 0.0) * illum;
        illum *= 0.965;
      }
      gl_FragColor = vec4(base.rgb + acc * (0.5 / float(N)) * 3.2 * tint * shafts, base.a);
    }`,
  );

/* ───────── the glow, and the eye ───────── */

const mix = THREE.MathUtils.lerp;

const SMALLEST = 5; // the smallest picture's height
const LEVELS = 8;
// how much of each level is what comes up from the smaller ones (from the largest level down)
const UP = [0.72, 0.68, 0.62, 0.58, 0.55, 0.5, 0.45];
const UP_OLD = [1, 0.84, 0.905, 0.791, 0.8, 0.678, 0.543]; // (fitted to the stock bloom's halo, to a few in a hundred at every distance)

class Glow {
  constructor(q) {
    this.q = q;
    const mk = () => new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false });
    this.down = Array.from({ length: LEVELS }, mk);
    this.up = Array.from({ length: LEVELS - 1 }, mk);
    this.eye = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }));
    this.from = 0; // the first level in use
    this.jump = true;
    this.first = quad(
      { t: u(null), px: u(new THREE.Vector2()), T: u(0.9), knee: u(0.6), cap: u(14), old: u(0) },
      /* glsl */ `
      uniform sampler2D t; uniform vec2 px; uniform float T; uniform float knee; uniform float cap; uniform float old; varying vec2 vUv;
      // one broken pixel (a NaN) would spread over the whole picture here, and stay in the eye for ever
      vec3 S(vec2 o) { vec3 c = texture2D(t, vUv + o * px).rgb; return (c.r >= 0.0 && c.g >= 0.0 && c.b >= 0.0 && c.r + c.g + c.b < 90000.0) ? c * mix(1.0, smoothstep(T, T + 0.01, dot(c, vec3(0.299, 0.587, 0.114))), old) : vec3(0.0); }
      // a lone hot pixel counts for little: no sparkle
      vec4 K(vec3 c) { return vec4(c, 1.0) / (1.0 + max(c.r, max(c.g, c.b)) * (1.0 - old)); }
      void main() {
        vec3 a = S(vec2(-2, 2)), b = S(vec2(0, 2)), c = S(vec2(2, 2)), d = S(vec2(-2, 0)), e = S(vec2(0)), f = S(vec2(2, 0)), g = S(vec2(-2, -2)), h = S(vec2(0, -2)), i = S(vec2(2, -2));
        vec3 j = S(vec2(-1, 1)), k = S(vec2(1, 1)), l = S(vec2(-1, -1)), m = S(vec2(1, -1));
        vec4 s = K((j + k + l + m) * 0.25) * 0.5 + (K((a + b + d + e) * 0.25) + K((b + c + e + f) * 0.25) + K((d + e + g + h) * 0.25) + K((e + f + h + i) * 0.25)) * 0.125;
        vec3 col = s.rgb / s.a;
        float mx = max(col.r, max(col.g, col.b));
        float lum = dot(col, ${LUMA});
        float soft = clamp(mx - T + knee, 0.0, 2.0 * knee);
        float over = max(soft * soft / (4.0 * knee), mx - T); // the light above the knee, not all of it
        over = over / (1.0 + over / cap); // and a furnace glows no more than a lamp
        // (old: the whole light of whatever is brighter than T, taken in S, as the forest and the ending were made)
        float share = mix(over / max(mx, 1e-4), 1.0, old);
        gl_FragColor = vec4(col * share, log2(max(lum, 1e-4)));
      }`,
    );
    this.dn = quad(
      { t: u(null), px: u(new THREE.Vector2()) },
      /* glsl */ `
      uniform sampler2D t; uniform vec2 px; varying vec2 vUv; vec4 S(float x, float y) { return texture2D(t, vUv + vec2(x, y) * px); }
      void main() {
        vec4 e = (S(0., 0.) + S(-1., 1.) + S(1., 1.) + S(-1., -1.) + S(1., -1.)) * 0.125;
        e += (S(-2., 0.) + S(2., 0.) + S(0., 2.) + S(0., -2.)) * 0.0625 + (S(-2., 2.) + S(2., 2.) + S(-2., -2.) + S(2., -2.)) * 0.03125;
        gl_FragColor = e;
      }`,
    );
    this.upm = quad(
      { t: u(null), b: u(null), px: u(new THREE.Vector2()), w: u(1) },
      /* glsl */ `
      uniform sampler2D t; uniform sampler2D b; uniform vec2 px; uniform float w; varying vec2 vUv; vec3 S(float x, float y) { return texture2D(t, vUv + vec2(x, y) * px).rgb; }
      void main() {
        vec3 c = S(0., 0.) * 4.0 + (S(-1., 0.) + S(1., 0.) + S(0., 1.) + S(0., -1.)) * 2.0 + S(-1., 1.) + S(1., 1.) + S(-1., -1.) + S(1., -1.);
        gl_FragColor = vec4(mix(texture2D(b, vUv).rgb, c / 16.0, w), 1.0);
      }`,
    );
    this.look = quad(
      { t: u(null), was: u(null), jump: u(1), dt: u(0.016) },
      /* glsl */ `
      uniform sampler2D t; uniform sampler2D was; uniform float jump; uniform float dt;
      void main() {
        float lg = 0.0, ar = 0.0, W = 0.0;
        for (int y = 0; y < 8; y++) for (int x = 0; x < 12; x++) {
          vec2 uv = (vec2(x, y) + 0.5) / vec2(12.0, 8.0);
          vec2 c = uv - 0.5;
          float w = 1.0 - 1.1 * dot(c, c); // a little more for the middle
          vec4 s = texture2D(t, uv);
          lg += s.a * w;
          ar += min(exp2(s.a) + dot(s.rgb, ${LUMA}), 4.0) * w;
          W += w;
        }
        float now = 0.5 * (lg / W + log2(max(ar / W, 1e-4))); // half the geometric, half the plain mean: a small furnace counts too
        float old = texture2D(was, vec2(0.5)).r;
        float a = jump > 0.5 || !(old > -20.0 && old < 20.0) ? 1.0 : 1.0 - exp(-dt * (now > old ? 2.5 : 0.8)); // quick to close, slow to open
        gl_FragColor = vec4(a >= 1.0 ? now : mix(old, now, a), 0.0, 0.0, 1.0);
      }`,
    );
  }
  setSize(w, h) {
    // heights of 640, 320 ... 5 whatever the screen; a small picture starts one or two levels down
    this.from = 0;
    while (this.from < 2 && SMALLEST * 2 ** (LEVELS - 1 - this.from) > h * 0.78) this.from++;
    for (let i = 0; i < LEVELS; i++) {
      const lh = SMALLEST * 2 ** (LEVELS - 1 - i), lw = Math.max(1, Math.round((lh * w) / h));
      this.down[i].setSize(lw, lh);
      if (i < LEVELS - 1) this.up[i].setSize(lw, lh);
    }
  }
  /** How much of a level comes up from the smaller ones. */
  part(i) {
    return mix(UP[i], UP_OLD[i], this.first.uniforms.old.value);
  }
  /** The levels left out had a share of their own: without them the wide glow would count for more. */
  get share() {
    let s = 1;
    for (let i = 0; i < this.from; i++) s *= this.part(i);
    return s;
  }
  render(source, dt) {
    let src = source;
    for (let i = this.from; i < LEVELS; i++) {
      const m = i === this.from ? this.first : this.dn;
      m.uniforms.t.value = src.texture;
      if (i === this.from) m.uniforms.px.value.set((0.5 * src.height) / this.down[i].height / src.width, 0.5 / this.down[i].height);
      else m.uniforms.px.value.set(1 / src.width, 1 / src.height);
      this.q(m, this.down[i]);
      src = this.down[i];
    }
    const L = this.look.uniforms;
    L.t.value = this.down[LEVELS - 3].texture; // (20 pixels high)
    L.was.value = this.eye[0].texture;
    L.jump.value = this.jump ? 1 : 0;
    L.dt.value = dt || 0.016;
    this.q(this.look, this.eye[1]);
    this.eye.reverse();
    this.jump = false;
    for (let i = LEVELS - 2; i >= this.from; i--) {
      const U = this.upm.uniforms;
      U.t.value = src.texture;
      U.b.value = this.down[i].texture;
      U.px.value.set(1 / src.width, 1 / src.height);
      U.w.value = this.part(i);
      this.q(this.upm, this.up[i]);
      src = this.up[i];
    }
    this.texture = src.texture;
  }
}

/* ───────── the mist on the water ───────── */

/*
 * Banks of mist lying on the plain's water, drifting: ten steps along each ray through the lowest
 * metres of air, stopped by whatever stands there (the scene's depth). At half the size; its own depth is
 * kept beside it so that it can be laid behind the edges of near things (see `mistAt` in the last pass).
 */
const mistMaterial = (noise) =>
  quad(
    { tDepth: u(null), invVP: u(new THREE.Matrix4()), eyeAt: u(new THREE.Vector3()), time: u(0), noise: u(noise), near: u(0.05), far: u(4000) },
    /* glsl */ `
    uniform sampler2D tDepth; uniform sampler2D noise; uniform mat4 invVP; uniform vec3 eyeAt; uniform float time; uniform float near; uniform float far;
    varying vec2 vUv;
    float vn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return texture2D(noise, (i + f + 0.5) / 256.0).r; }
    void main() {
      float d = texture2D(tDepth, vUv).x;
      float z = near * far / (far - d * (far - near));
      gl_FragColor = vec4(0.0, 0.0, min(z, 1000.0), 1.0);
      vec4 w = invVP * vec4(vec3(vUv, d) * 2.0 - 1.0, 1.0);
      vec3 ray = w.xyz / w.w - eyeAt;
      float len = length(ray);
      vec3 dir = ray / max(len, 1e-4);
      const float TOP = 9.0;
      float t0 = 7.0, t1 = min(len, 210.0);
      if (dir.y > 0.0) t1 = min(t1, max(TOP - eyeAt.y, 0.0) / max(dir.y, 1e-4));
      else t1 = min(t1, eyeAt.y / max(-dir.y, 1e-4));
      if (t1 <= t0) return;
      // (the steps stretch with the ray, so they slide without a seam: jittering them only left a weave of dots)
      float T = 1.0, a = t0, k = pow(t1 / t0, 0.1);
      vec2 drift = vec2(time * 0.022, time * 0.009);
      float reach = 1.0;
      for (int i = 0; i < 10; i++) {
        float b = a * k, t = 0.5 * (a + b), y = max(eyeAt.y + dir.y * t, 0.0);
        vec2 q = (eyeAt.xz + dir.xz * t) * vec2(0.022, 0.034) + drift;
        float n = vn(q) * 0.6 + vn(q * 2.7 + 3.7 + vec2(y * 0.3, -time * 0.012)) * 0.4;
        // (whole reaches of water lie clear between one bank and the next)
        if (i % 2 == 0) reach = 0.55 + 0.75 * smoothstep(0.32, 0.66, vn(q * 0.42 + 9.3));
        n *= reach;
        float bank = smoothstep(0.38, 0.74, n);
        // (thin over the way to the lotus, so that it is never hidden)
        float open = mix(0.3, 1.0, smoothstep(5.0, 30.0, abs(eyeAt.x + dir.x * t)));
        float dens = open * bank * exp(-y / (0.35 + 6.0 * n * n * n)) * smoothstep(TOP, TOP * 0.35, y);
        T *= exp(-dens * 0.07 * (b - a));
        a = b;
      }
      // under the moon (north) the same mist is bright
      float moon = pow(max(dot(normalize(vec3(dir.x, 0.0, dir.z) + 1e-5), vec3(0.0, 0.0, -1.0)), 0.0), 6.0);
      gl_FragColor.rg = vec2(1.0 - T, moon);
    }`,
  );

/* ───────── the last pass ───────── */

const lastMaterial = () =>
  quad(
    {
      tDiffuse: u(null), tDepth: u(null), tGlow: u(null), tEye: u(null), tMist: u(null),
      time: u(0), sleep: u(0), aware: u(0), dim: u(0), way: u(0), aspect: u(1), near: u(0.05), far: u(4000),
      lake: u(0), forest: u(0), old: u(0), glow: u(0.6), key: u(0.1), adapt: u(0.4), evLo: u(0.6), evHi: u(1.4),
      hue: u(0.7), exposure: u(0.95), mist: u(0), mistCol: u(new THREE.Color(0.2, 0.25, 0.28)), mistPx: u(new THREE.Vector2(1, 1)), corner: u(0.5), full: u(1.25), ember: u(0.8), vigil: u(0), white: u(new THREE.Vector3(0.5, 0.5, 0)),
    },
    /* glsl */ `
    uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform sampler2D tGlow; uniform sampler2D tMist;
    uniform float time; uniform float sleep; uniform float aware; uniform float dim; uniform float way; uniform float aspect; uniform float near; uniform float far;
    uniform float lake; uniform float forest; uniform float glow;
    uniform float hue; uniform float exposure; uniform float mist; uniform vec3 mistCol; uniform vec2 mistPx; uniform float corner; uniform float full; uniform float ember; uniform float vigil; uniform vec3 white;
    varying vec2 vUv; varying float eye;

    float grainHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

    // the half-size mist, laid on by the four nearest of its pixels that are about as far away as this one
    vec2 mistAt(float z) {
      vec2 g = vUv * mistPx - 0.5, f = fract(g);
      ivec2 i = ivec2(floor(g)), top = ivec2(mistPx) - 1;
      vec2 acc = vec2(0.0); float ws = 0.0;
      for (int k = 0; k < 4; k++) {
        ivec2 o = ivec2(k & 1, k >> 1);
        vec3 s = texelFetch(tMist, clamp(i + o, ivec2(0), top), 0).rgb;
        float w = (o.x == 1 ? f.x : 1.0 - f.x) * (o.y == 1 ? f.y : 1.0 - f.y) + 0.02;
        w /= 0.03 + abs(s.b - min(z, 1000.0)) / max(min(z, 1000.0), 0.1);
        acc += s.rg * w; ws += w;
      }
      return acc / ws;
    }

    // three's ACES film curve, which the look was made with
    vec3 fit(vec3 v) { return (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081); }
    const mat3 IN = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
    const mat3 OUT = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
    vec3 film(vec3 c) {
      c *= exposure / 0.6;
      vec3 a = clamp(OUT * fit(IN * c), 0.0, 1.0); // greys and darks stay as they were
      // A coloured light keeps its colour as it burns: its strongest channel follows the curve, the others
      // keep their share of it, and only a true furnace goes white.
      float m = max(c.r, max(c.g, c.b));
      if (hue * (m - 0.35) <= 0.0) return a; // (most of a night)
      float f = clamp(fit(vec3(m)).r, 0.0, 1.0);
      vec3 r = clamp(c / max(m, 1e-4), 0.0, 1.0);
      float tinted = 1.0 - min(r.r, min(r.g, r.b));
      r = pow(max(r, 1e-4), vec3(mix(1.0, 0.45, smoothstep(2.0, 16.0, m)))); // the hotter, the paler
      return mix(a, r * f, hue * smoothstep(0.35, 1.6, m) * smoothstep(0.24, 0.6, tinted));
    }
    vec3 encode(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

    void main() {
      vec2 c = vUv - 0.5;
      c.x *= aspect;
      float r = length(c);
      float z = near * far / (far - texture2D(tDepth, vUv).x * (far - near));
      // while an "I" has the controls, the edges blur and drain of colour
      // (a real lens also fringes a little toward the corners; not on the hand and the lantern)
      vec2 off = c * (sleep * 0.012 + r * r * 0.0004 * step(1.3, z));
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      if (!(col.r >= 0.0 && col.g >= 0.0 && col.b >= 0.0)) col = vec3(0.0);

      if (mist > 0.0) {
        vec2 ms = mistAt(z);
        col = mix(col, mistCol * (0.72 + 0.75 * ms.g), ms.r * mist);
      }
      col += texture2D(tGlow, vUv).rgb * glow;
      // the eye
      col *= eye;

      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      // The grade of the key art: a silver, nearly monochrome night in which only light itself
      // keeps its colour (the flame, the lotus, the rings, the green of the tree).
      float warm = clamp((col.r - col.b) * 2.5, 0.0, 1.0);
      float mx = max(col.r, max(col.g, col.b));
      float mnc = min(col.r, min(col.g, col.b));
      float vivid = smoothstep(0.45, 0.8, (mx - mnc) / max(mx, 1e-4)) * smoothstep(0.02, 0.12, mx);
      float keep = max(max(warm, vivid), smoothstep(0.35, 1.1, mx));
      col = mix(vec3(lum) * vec3(0.95, 1.0, 1.07), col, mix(mix(mix(0.5, 1.0, keep), full, lake), 1.12, forest));
      // in the forest (the owner's film): the darks green-black, the mist teal
      col = mix(col, col * mix(vec3(0.72, 1.0, 0.8), vec3(0.94, 1.03, 1.0), smoothstep(0.01, 0.2, lum)), forest * 0.8);
      // over the lotus's lake (refs/lotus-beam.webp): an ember grade, the light amber, the shadows teal-black
      col = mix(col, col * mix(vec3(0.75, 0.9, 1.0), vec3(1.15, 0.78, 0.5), smoothstep(0.02, 0.5, lum)), lake * ember);
      // the ending's night (refs/ending-film-*.jpg): green-black where no light falls, peach and white where it does
      if (vigil > 0.0) {
        float warm = clamp((col.r - col.b) / max(max(col.r, col.g), 0.004), 0.0, 1.0); // (what is warm already stays so, however faint)
        col = mix(col, col * mix(vec3(0.72, 1.0, 0.86), vec3(1.1, 0.95, 0.84), max(smoothstep(0.015, 0.3, lum), smoothstep(0.1, 0.4, warm))), vigil);
      }
      // lifted, slightly cool blacks, like haze in front of the lens
      col = col * 0.97 + vec3(0.0022, 0.0029, 0.0042);
      // a film-like contrast curve round middle grey: deeper shadows, cleaner lights
      col = 0.16 * pow(max(col, 0.0) / 0.16, vec3(1.13));

      // Remembering yourself opens and warms the picture; forgetting drains it (and at the end of that,
      // sleep). Where the grade is already full (the lake, the ending) a third of it is enough.
      float amt = 1.0 - 0.67 * lake;
      float l2 = dot(col, vec3(0.299, 0.587, 0.114));
      // (warm light keeps most of its colour: orange drained toward a cold grey goes pink)
      col = mix(col, vec3(l2) * mix(vec3(0.8, 0.88, 1.0), vec3(1.0, 0.86, 0.72), warm), dim * mix(0.7, 0.4, warm) * amt);
      col *= 1.0 - dim * 0.35 * amt * smoothstep(0.15, 0.85, r);
      col = max(mix(vec3(l2), col, 1.0 + 0.3 * aware * amt), 0.0) * (1.0 + aware * amt * vec3(0.5, 0.31, 0.08));
      col = mix(col, vec3(l2) * vec3(0.85, 0.9, 1.0), sleep * 0.75);
      // and the way, when it lies outside the view, leans in from its side as a breath of gold
      float side = max(vUv.x * 2.0 - 1.0, 0.0) * max(way, 0.0) + max(1.0 - vUv.x * 2.0, 0.0) * max(-way, 0.0);
      col += vec3(1.0, 0.56, 0.18) * side * side * side * (0.10 + 0.5 * l2) * (1.0 - 0.7 * abs(vUv.y - 0.5) * 2.0);

      float vig = 1.0 - smoothstep(0.3 - sleep * 0.15 - dim * 0.2 * amt, 1.0 + 0.5 * aware * amt, r);
      col *= mix(corner, 1.0, vig);
      // walking into the light at the end (white: where the flower's heart is on the screen, and how far in one is):
      // a ball of light that grows round the heart, never an even veil. What is far drowns in it first, the hand last.
      if (white.z > 0.0) {
        float w = white.z;
        vec2 q = vUv - white.xy, qa = vec2(q.x * aspect, q.y);
        // beams: what is bright on the way to the heart, drawn outward (so petals and towers throw their shadows into the air)
        float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy + floor(fract(time) * 60.0) * 5.588238, vec2(0.06711056, 0.00583715))));
        vec3 beam = vec3(0.0); float ws = 0.0;
        for (int i = 0; i < 13; i++) {
          float k = (float(i) + j) / 13.0, g = 1.0 - 0.75 * k;
          vec3 s = texture2D(tDiffuse, clamp(vUv - q * k * 0.92, 0.001, 0.999)).rgb;
          s = max(s, 0.0);
          beam += s / (0.6 + dot(s, vec3(0.3, 0.59, 0.11))) * g; ws += g;
        }
        beam /= ws;
        float bl = dot(beam, vec3(0.3, 0.59, 0.11)), air = 1.0 - exp(-max(z - 1.2, 0.0) / mix(170.0, 30.0, w));
        float ball = exp(-pow(length(qa) / (0.12 + (1.6 + 1.2 * w * w * w * w) * w * w * w * (0.55 + 1.1 * bl)), 1.6));
        vec3 tone = mix(vec3(1.0, 0.38, 0.14), vec3(1.0, 0.8, 0.6), clamp(ball * 1.3 + 0.5 * w - 0.35, 0.0, 1.0)); // ember, then gold, then pearl
        col = col * (1.0 + 1.1 * w * (1.0 + 3.0 * w * w)) + beam * tone * w * 2.6 * (0.25 + bl) * (0.25 + 0.75 * air) + tone * ball * air * w * w * 4.4 * (0.2 + bl);
        // the last of it, once through (finale.js): it comes out from the heart until nothing else is left
        float last = smoothstep(0.0, 1.0, (w - 0.86) / 0.14 * (2.0 + bl) - length(qa) * mix(2.2, 1.1, min(aspect, 1.0)));
        col = col * (1.0 + 3.0 * last) + vec3(6.0, 5.4, 4.6) * last * last * last;
      }
      col = encode(film(col));
      // fine grain, strongest in the mid-darks, none in the lights; never less than what hides the 256 steps
      float g = grainHash(gl_FragCoord.xy + floor(fract(time * 0.731) * 97.0) * vec2(17.0, 31.0)) - 0.5;
      float shown = dot(col, vec3(0.299, 0.587, 0.114));
      col += g * mix(0.018, 0.006, smoothstep(0.12, 0.6, shown));
      gl_FragColor = vec4(col, 1.0);
    }`,
    /* glsl */ `
    uniform sampler2D tEye; uniform float key; uniform float adapt; uniform float evLo; uniform float evHi; uniform float old;
    varying vec2 vUv; varying float eye;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
      // how far the eye is open: the same for the whole picture
      eye = mix(clamp(pow(key / exp2(texture2D(tEye, vec2(0.5)).r), adapt), evLo, evHi), 1.0, old);
    }`,
  );

export const makePost = (renderer, scene, camera, { mist: withMist = true } = {}) => {
  const fsq = new FullScreenQuad(null);
  const q = (material, target) => {
    fsq.material = material;
    renderer.setRenderTarget(target);
    fsq.render(renderer);
  };
  const type = THREE.HalfFloatType;
  // the scene, with its depth; what the lens makes of it; the finished picture, before its edges are smoothed
  const drawn = new THREE.WebGLRenderTarget(2, 2, { type });
  drawn.depthTexture = new THREE.DepthTexture(2, 2);
  const seen = new THREE.WebGLRenderTarget(2, 2, { type, depthBuffer: false });
  const done = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false });
  const banks = withMist ? new THREE.WebGLRenderTarget(2, 2, { type, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }) : null;

  const pass = (material) => ({ material, uniforms: material.uniforms, enabled: true });
  const dof = pass(dofMaterial());
  const shaft = pass(shaftMaterial());
  shaft.enabled = false;
  const finish = pass(lastMaterial());
  const fog = withMist ? pass(mistMaterial(latticeTexture())) : null;
  const glow = new Glow(q);
  // its two working pictures hold only fractions of one: half the size does as well
  const smaa = new SMAAPass();
  // (a night picture: the step from a dark sleeve to a dark sky is small, and has to be smoothed too)
  smaa._materialEdges.defines.SMAA_THRESHOLD = '0.05';
  smaa._edgesRT.texture.type = smaa._weightsRT.texture.type = THREE.UnsignedByteType;
  smaa.renderToScreen = true;

  for (const p of [dof, fog, finish]) {
    if (!p) continue;
    p.uniforms.tDepth.value = drawn.depthTexture;
    p.uniforms.near.value = camera.near;
    p.uniforms.far.value = camera.far;
  }
  finish.uniforms.tMist.value = banks?.texture ?? null;

  let waters = null; // (gathered at the first picture, when every place is built)
  const inSight = (o) => o.visible && (!o.parent || inSight(o.parent));
  /** Is there anything below the horizon in the picture? (If not, no water, and no mirror is needed.) */
  const looksDown = () => {
    const e = camera.matrixWorld.elements, up = Math.tan((camera.fov * Math.PI) / 360);
    return -e[9] - Math.abs(e[5]) * up - Math.abs(e[1]) * up * camera.aspect < 0.01;
  };
  /** The mirror of the water in sight, before the view that shows it (see water.js). */
  const mirror = (water) => {
    const shadows = renderer.shadowMap.needsUpdate; // (they are drawn with the view: its camera sees more)
    renderer.shadowMap.needsUpdate = false;
    if (looksDown()) water.onBeforeRender(renderer, scene, camera);
    renderer.shadowMap.needsUpdate = shadows;
    water.mirrored = true;
  };

  const at = new THREE.Vector3(), was = new THREE.Vector3(1e9, 0, 0);
  const render = (dt) => {
    // Every picture begins empty, also where all of it is painted over: to keep what was in it costs a phone (and
    // Apple's cards) a trip to memory. And the smoothing leaves out of its first picture what is no edge: what was
    // there before stayed, for good, and after a minute's walk three quarters of the view were being smoothed.
    const auto = renderer.autoClear;
    renderer.autoClear = true;
    // where everything stands is worked out once, for the mirror and the view
    scene.updateMatrixWorld();
    const walks = scene.matrixWorldAutoUpdate;
    scene.matrixWorldAutoUpdate = false;
    pictures++;
    poseAhead(renderer);
    drawing = pictures;
    if (!waters) scene.traverse((o) => o.isWater && (waters ??= []).push(o));
    const water = waters?.find(inSight);
    if (water) mirror(water);
    renderer.setRenderTarget(drawn);
    renderer.render(scene, camera);
    if (water) water.mirrored = false;
    drawing = 0;
    scene.matrixWorldAutoUpdate = walks;
    let now = drawn;
    if (dof.enabled) {
      dof.uniforms.tDiffuse.value = now.texture;
      q(dof.material, seen);
      now = seen;
    }
    if (shaft.enabled) {
      shaft.uniforms.tDiffuse.value = now.texture;
      const to = now === seen ? done : seen; // (off in this game; `done` would cut its lights at white)
      q(shaft.material, to);
      now = to;
    }
    // carried somewhere else (a door, a test's jump): the eye does not have to get used to it
    at.setFromMatrixPosition(camera.matrixWorld);
    if (at.distanceToSquared(was) > 36) glow.jump = true;
    was.copy(at);
    glow.render(now, dt);
    const F = finish.uniforms;
    if (fog && F.mist.value > 0.001) {
      fog.uniforms.eyeAt.value.copy(at);
      fog.uniforms.invVP.value.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).invert();
      fog.uniforms.time.value = F.time.value;
      q(fog.material, banks);
    }
    F.tDiffuse.value = now.texture;
    F.tGlow.value = glow.texture;
    F.tEye.value = glow.eye[0].texture;
    F.exposure.value = renderer.toneMappingExposure;
    q(finish.material, done);
    smaa.render(renderer, null, done);
    renderer.autoClear = auto;
  };

  /**
   * The lens's own shaders, made ready while the world is being built (ahead.js does it for the world; these are drawn
   * by themselves, among no lamps). turn(): waits for the next moment something may be done.
   */
  const makeReady = async (turn) => {
    const own = [[glow.first, glow.down[0]], [glow.dn, glow.down[1]], [glow.upm, glow.up[0]], [glow.look, glow.eye[1]], [finish.material, done], [smaa._materialEdges, smaa._edgesRT], [smaa._materialWeights, smaa._weightsRT], [smaa._materialBlend, null]];
    if (dof.enabled) own.push([dof.material, seen]);
    if (fog) own.push([fog.material, banks]);
    const into = (target, act) => {
      const was = renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      act();
      renderer.setRenderTarget(was);
    };
    for (const [m, to] of own) into(to, () => ((fsq.material = m), renderer.compile(fsq._mesh, camera)));
    for (const [m, to] of own) {
      while (![...(renderer.properties.get(m).programs?.values() ?? [])].every((p) => p.isReady())) await turn(); // (none: the graphics were taken away meanwhile)
      into(to, () => q(m, to));
      await turn();
    }
  };

  /** The two things a slow machine does without: the mist's own pass, and the lens's softness. */
  let extra = true, shown = 1;
  const extras = (on, lens = true) => {
    extra = on;
    dof.enabled = on && lens;
  };

  let dofK = 1;
  const resize = () => {
    const pr = renderer.getPixelRatio();
    const w = Math.max(1, Math.floor(innerWidth * pr)), h = Math.max(1, Math.floor(innerHeight * pr));
    for (const t of [drawn, seen, done]) t.setSize(w, h);
    if (banks) {
      const mw = Math.ceil(w / 2), mh = Math.ceil(h / 2);
      banks.setSize(mw, mh);
      finish.uniforms.mistPx.value.set(mw, mh);
    }
    glow.setSize(w, h);
    smaa.setSize(w, h);
    finish.uniforms.aspect.value = innerWidth / innerHeight || 1;
    dof.uniforms.resolution.value.set(w, h);
    // blur sizes are in pixels: scale them with the height of the image
    // gentle: the distance softens, it doesn't smear
    dofK = h / 1080;
    dof.uniforms.maxBlur.value = 2.8 * dofK;
  };

  /*
   * What each place asks of the lens, every frame: how far into the forest, the lake inside the lotus and
   * the ending's night you are (0 to 1), whether you are in the tower's hall or the thread scene, and how
   * much mist lies on the plain (0 to 1) and of what colour.
   */
  const place = ({ forest = 0, lake = 0, vigil = 0, avenue = 0, hall = false, scene: cut = false, mist = 0, air = null }) => {
    const F = finish.uniforms, G = glow.first.uniforms;
    const old = Math.max(THREE.MathUtils.smoothstep(forest, 0.05, 0.6), vigil);
    const amber = Math.max(lake, vigil); // the ending's night is the lake's picture brought out onto the plain
    F.lake.value = amber;
    F.vigil.value = Math.max(vigil, 0.9 * lake); // (the lake inside the lotus has the same night: green-black darks, peach light)
    F.full.value = 1.06;
    F.ember.value = mix(0.2, 0.3, vigil);
    F.forest.value = forest;
    F.old.value = old;
    G.old.value = old;
    G.T.value = mix(mix(0.9, 0.85, lake), 0.92 - 0.07 * vigil * 0.45, old);
    G.knee.value = mix(0.6, 0.05, old);
    // (3.4 and 4: what the stock bloom gave back at the strengths those places were made with)
    F.glow.value = mix(cut ? 0.9 : hall ? 1.5 : mix(0.62, 1.1, lake), 3.4 - 0.5 * vigil, old) * glow.share;
    F.hue.value = (0.72 - 0.57 * lake) * (1 - old);
    // the eye: how bright a picture it is content with, how far it goes to get there
    F.key.value = hall ? 0.085 : mix(mix(0.115, 0.105, avenue), 0.03, lake);
    F.adapt.value = cut ? 0 : hall ? 0.4 : mix(0.42, 0.3, lake);
    F.evLo.value = hall ? 0.8 : mix(0.62, 1.12, lake); // (over the lake the eye stays as it is: when the light goes out it is to be dark)
    F.evHi.value = hall ? 1.6 : mix(1.35, 1.12, lake);
    // the plain's corners are not as dark as they were: a grey night, not a black one
    F.corner.value = cut || hall ? 0.5 : mix(0.66, 0.5, Math.max(old, lake));
    // (it goes and comes slowly when it is a slow machine that asks)
    shown += ((extra ? 1 : 0) - shown) * 0.02;
    F.mist.value = fog ? mist * shown : 0;
    if (air) F.mistCol.value.copy(air);
    // a shallower depth of field over the lake, so the rings at your feet stay crisp
    dof.uniforms.aperture.value = (11 - 9.5 * amber) * dofK;
  };
  resize();
  place({});
  return { composer: { renderTarget1: drawn, render }, render, makeReady, glow, finish, dof, shaft, smaa, resize, place, extras, /** the eye adjusts at once on the next picture */ blink: () => (glow.jump = true) };
};
