import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';

/*
 * The look of the references, as a chain of passes over the linear HDR render:
 *   haze (candle light scattered in dusty air) → depth of field → bloom →
 *   finish (film tone curve, the sepia-gold grade measured from the owner's chosen images,
 *   vignette, grain, sRGB) → SMAA.
 * The renderer itself applies no tone mapping; the finish pass does all of it.
 */

const MAX_LIGHTS = 8;
const quadVS = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/*
 * Haze: for every candle light, the light scattered toward the eye along the view ray, in closed
 * form (the integral of 1/d² along the ray up to the first surface). No shadows in it, but it
 * gives each flame its glow in the air and lets the far end of the corridor swim in warm dust.
 */
const HazeShader = {
  uniforms: {
    tDiffuse: { value: null },
    tDepth: { value: null },
    projInv: { value: new THREE.Matrix4() },
    lightPos: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3()) },
    lightCol: { value: Array.from({ length: MAX_LIGHTS }, () => new THREE.Vector3()) },
    count: { value: 0 },
    // 0.003 until 2026-11-23: the whole corridor stood in a beige veil, twice as bright as the trailer frames
    // 0.0014 until 2026-12-23: still a flat veil round every chandelier; now less of it, and uneven, as smoke is
    density: { value: 0.0009 },
    time: { value: 0 },
    camW: { value: new THREE.Matrix4() },
    tAO: { value: null },
    aoK: { value: 0 },
    shBox: { value: new THREE.Vector4(0.5, 0, 1, 0.2) }, // the Shadow on the screen: middle x, foot y, head y, half its width
    shSelf: { value: new THREE.Vector2(0, 5) }, // how much of it is there (0..1), how far away (m)
    // daylight falling through a round opening (the statue's hall, i13a): its axis x and z, its foot and its top; its radius there, how it widens, how strong
    mwA: { value: new THREE.Vector4() }, mwB: { value: new THREE.Vector4() }, mwC: { value: new THREE.Vector4() }, mwO: { value: new THREE.Vector3() }, mwT: { value: null }, // the moon through a row of windows (dream.js, MOON)
    sfA: { value: new THREE.Vector4(0, 0, 0, 1) },
    sfB: { value: new THREE.Vector3(1, 0.05, 0) },
    sfCol: { value: new THREE.Vector3(0.80, 0.88, 1.0) },
    tNoise: { value: null },
    tRays: { value: null }, raOff: { value: new THREE.Vector2() }, raC: { value: new THREE.Vector3(1.0, 0.74, 0.46) },
    raP: { value: new THREE.Vector4(0.5, 0.5, 0, 9) }, // light coming in at a far opening (the cave's, i21): where on the screen, how strong, how far off
  },
  vertexShader: quadVS,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform sampler2D tDepth; uniform mat4 projInv;
    uniform vec3 lightPos[${MAX_LIGHTS}]; uniform vec3 lightCol[${MAX_LIGHTS}]; uniform int count; uniform float density; uniform float time;
    uniform mat4 camW; uniform sampler2D tAO; uniform float aoK; uniform vec4 shBox; uniform vec2 shSelf;
    uniform vec4 mwA, mwB, mwC; uniform vec3 mwO; uniform sampler2D mwT;
    uniform vec4 sfA; uniform vec3 sfB, sfCol; uniform sampler2D tNoise, tRays; uniform vec4 raP; uniform vec2 raOff; uniform vec3 raC;
    float body(vec2 uv) { return smoothstep(20.0, 60.0, texture2D(tDiffuse, uv).a); } // (people.js marks it)
    varying vec2 vUv;
    float h3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    float n3(vec3 p) { vec3 i = floor(p), w = fract(p); w = w * w * (3.0 - 2.0 * w);
      return mix(mix(mix(h3(i), h3(i + vec3(1, 0, 0)), w.x), mix(h3(i + vec3(0, 1, 0)), h3(i + vec3(1, 1, 0)), w.x), w.y),
                 mix(mix(h3(i + vec3(0, 0, 1)), h3(i + vec3(1, 0, 1)), w.x), mix(h3(i + vec3(0, 1, 1)), h3(i + vec3(1, 1, 1)), w.x), w.y), w.z); }
    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      // contact shading (AOPass, below): light does not reach into corners; what glows by itself is left alone
      if (aoK > 0.0) {
        float ao = texture2D(tAO, vUv).r;
        float lum = max(base.r, max(base.g, base.b));
        base.rgb *= mix(1.0, ao, aoK * (1.0 - smoothstep(0.35, 1.2, lum)));
      }
      float d = texture2D(tDepth, vUv).x;
      vec4 v = projInv * vec4(vUv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0);
      vec3 p = v.xyz / v.w;
      float T = min(length(p), 60.0);
      vec3 dir = normalize(p);
      /*
       * The Shadow is a hole in the light (the owner's trailer pictures, i10 and i11): a soft black shape, smeared up and
       * down in ragged columns that creep, and the lit air does not reach it.
       */
      float dark = 0.0;
      if (shSelf.x > 0.0) {
        float tall = shBox.z - shBox.y;
        vec2 r = vec2((vUv.x - shBox.x) / shBox.w, (vUv.y - shBox.y) / tall);
        if (abs(r.x) < 2.4 && r.y > -0.4 && r.y < 1.7) {
          float self = body(vUv);
          float c1 = n3(vec3(r.x * 5.0, r.y * 0.9 - time * 0.22, time * 0.17)), c2 = n3(vec3(r.x * 23.0 + 9.0, r.y * 0.8 - time * 0.35, time * 0.26));
          float run = tall * (0.05 + 0.30 * c1 * c1 + 0.10 * c2), side = (0.62 * c2 + 0.38 * c1 - 0.5) * shBox.w * 0.42;
          float m = 0.0, ws = 0.0;
          for (int i = 0; i < 6; i++) {
            float k = (float(i) + 0.5) / 6.0, w = 1.0 - 0.75 * k;
            m += w * (body(vUv + vec2(side * (0.4 + k), -run * k)) + 0.8 * body(vUv + vec2(side * (0.4 + k), 0.8 * run * k)));
            ws += w * 1.15;
          }
          m = clamp(m / ws, 0.0, 1.0);
          dark = shSelf.x * max(self, m * step(shSelf.y - 0.9, T));
          base.rgb *= 1.0 - 0.93 * dark * (1.0 - self);
        }
      }
      vec3 acc = vec3(0.0);
      for (int i = 0; i < ${MAX_LIGHTS}; i++) {
        if (i >= count) break;
        vec3 q = lightPos[i];
        float h = dot(dir, q);
        float c = sqrt(max(dot(q, q) - h * h, 0.0) + 0.14);
        // the air is not even: candle smoke hangs and drifts, seen where the ray passes nearest the flame
        vec3 w = (camW * vec4(dir * clamp(h, 0.0, T), 1.0)).xyz;
        float s1 = n3(w * vec3(1.5, 2.1, 1.5) + vec3(time * 0.05, -time * 0.10, time * 0.03));
        float s2 = n3(w * vec3(4.3, 5.2, 4.3) + vec3(-time * 0.07, -time * 0.19, s1 * 2.0));
        float smoke = 0.30 + 1.45 * smoothstep(0.25, 0.85, 0.62 * s1 + 0.38 * s2);
        acc += lightCol[i] * (atan((T - h) / c) - atan(-h / c)) / c * smoke;
      }
      // The shaft: walked through step by step as far as the first surface, so columns and people stand before it and in
      // it. Its rays fan out from a sky high above the opening; smoke turns slowly in it.
      vec3 fall = vec3(0.0);
      if (sfB.z > 0.0) {
        vec3 ro = camW[3].xyz, rd = mat3(camW) * dir;
        float R = 1.75 * (sfB.x + sfB.y * (sfA.w - sfA.z));
        vec2 o = ro.xz - sfA.xy;
        float a = max(dot(rd.xz, rd.xz), 1e-5), b = dot(o, rd.xz), q = b * b - a * (dot(o, o) - R * R);
        if (q > 0.0) {
          q = sqrt(q);
          float t0 = max(0.0, (-b - q) / a), t1 = min(T, (q - b) / a);
          if (rd.y > 1e-4) t1 = min(t1, (sfA.w - ro.y) / rd.y);
          if (t1 > t0) {
            // (steps close together near the middle of it, where the light is; what is left of the grain reads as film's)
            float tc = -b / a, wd = 0.75 * R / 1.75, a0 = atan((t0 - tc) / wd), a1 = atan((t1 - tc) / wd), da = (a1 - a0) / float(SHAFT_STEPS);
            float j = fract(sin(dot(gl_FragCoord.xy + 17.0 * mod(floor(time * 24.0), 61.0), vec2(12.9898, 78.233))) * 43758.5453), sum = 0.0;
            for (int i = 0; i < SHAFT_STEPS; i++) {
              float th = tan(a0 + (float(i) + j) * da), dt = wd * (1.0 + th * th) * da;
              vec3 w = ro + rd * (tc + wd * th);
              float down = max(sfA.w - w.y, 0.0), r = sfB.x + sfB.y * down;
              vec2 m = w.xz - sfA.xy, k = m / (down + 7.0);
              float ray = textureLod(tNoise, k * 0.75 + vec2(time * 0.0011, 0.3), 1.0).a;
              float turn = 0.12 * down - time * 0.045, smoke = textureLod(tNoise, vec2(atan(m.y, m.x) * 0.159 + 0.06 * turn, down * 0.055 - time * 0.006) + 0.05 * length(m), 2.0).a;
              // (a body of light that is always there, and the drifting rays and smoke in it: at no moment is one side of the column dark)
              sum += exp(-dot(m, m) / (r * r) * 1.9) * (0.50 + 1.45 * smoothstep(0.44, 0.64, ray)) * (0.42 + 1.7 * smoothstep(0.36, 0.66, smoke)) * (0.13 + exp(-down * 0.27)) * dt;
            }
            fall = sfCol * sum * sfB.z;
          }
        }
        // and round it a wider, quieter glow, as far as the damp air carries the light (i13a): exact, no steps
        {
          float s = 2.3 * (sfB.x + sfB.y * 0.5 * (sfA.w - sfA.z)), sa = sqrt(a), tc = -b / a;
          vec2 m = o + rd.xz * tc;
          float before = clamp((T - tc) * sa / s * 0.6 + 0.5, 0.0, 1.0) - clamp(-tc * sa / s * 0.6 + 0.5, 0.0, 1.0);
          float down = max(sfA.w - ro.y - rd.y * clamp(tc, 0.0, T), 0.0);
          float mist = textureLod(tNoise, vec2(atan(rd.x, -rd.z) * 0.31 + time * 0.0013, rd.y * 0.55 - time * 0.0035), 3.0).a;
          fall += sfCol * sfB.z * 0.13 * exp(-dot(m, m) / (s * s)) * min(1.77 * s / sa, 6.0) * before * (0.12 + exp(-down * 0.22)) * (0.35 + 1.5 * smoothstep(0.34, 0.66, mist));
        }
      }
      // The moon through a row of windows: how long the way to the eye lies in each beam is worked out exactly, no steps.
      if (mwC.w > 0.0) {
        vec3 ro = camW[3].xyz - mwO, rd = mat3(camW) * dir;
        float u0 = mwA.x - ro.x, u1 = -rd.x, ay = ro.y + mwA.y * u0, by = rd.y + mwA.y * u1, az = ro.z - mwA.z * u0, bz = rd.z - mwA.z * u1;
        by = abs(by) < 1e-4 ? 1e-4 : by; bz = abs(bz) < 1e-4 ? 1e-4 : bz;
        vec2 ry = (mwB.zw - ay) / by; float sum = 0.0;
        for (int i = 0; i < 6; i++) {
          vec2 rz = (mwB.x + mwB.y * float(i) + vec2(-mwA.w, mwA.w) - az) / bz;
          float s0 = max(max(min(rz.x, rz.y), min(ry.x, ry.y)), 0.0), s1 = min(min(max(rz.x, rz.y), max(ry.x, ry.y)), T);
          if (s1 > s0) {
            float got = 0.0;
            for (int j = 0; j < MOON_STEPS; j++) {
              vec3 w = ro + rd * mix(s0, s1, (float(j) + 0.5) / float(MOON_STEPS)); float u = mwA.x - w.x;
              vec2 q = vec2(w.z - mwA.z * u - mwB.x - mwB.y * float(i), w.y + mwA.y * u); // where this air's light came through the glass
              float tree = textureLod(mwT, vec2(q.x + mwB.x + mwB.y * float(i) - mwA.z * 5.0, q.y + 2.5) / vec2(16.0, 8.0), 2.6).r;
              float open = 1.0;
              #if MOON_STEPS > 1
                float arch = q.y < mwB.w + 0.12 - mwA.w ? mwA.w - abs(q.x) : mwA.w - length(vec2(q.x, q.y - mwB.w - 0.12 + mwA.w));
                open = smoothstep(0.0, 0.05 + 0.02 * u, arch) * smoothstep(0.004, 0.02 + 0.016 * u, abs(q.x));
              #endif
              got += open * (1.0 - 0.85 * smoothstep(0.08, 0.6, tree)) * (0.55 + 0.9 * n3(w * vec3(2.6, 1.9, 2.6) + vec3(time * 0.05, -time * 0.04, time * 0.03)));
            }
            sum += min(s1 - s0, 1.6) * got / float(MOON_STEPS);
          }
        }
        fall += mwC.rgb * mwC.w * sum * (0.55 + 1.3 * pow(max(dot(rd, normalize(vec3(1.0, mwA.y, -mwA.z))), 0.0), 3.0)); // (brightest looking toward where it comes from)
      }
      // The opening of the cave: what shines beyond it is drawn out along the way to the eye (RaysShader), so the roots
      // before it cut it into rays, and smoke shows them.
      if (raP.z > 0.0) {
        vec2 off = (raP.xy - vUv) * 0.96 * vec2(projInv[0][0] / projInv[1][1], 1.0);
        vec3 r = texture2D(tRays, vUv + raOff).rgb;
        r = mix(vec3(dot(r, vec3(0.4, 0.45, 0.15))) * raC, r, 0.45);
        float smoke = textureLod(tNoise, off * 0.35 + vec2(time * 0.004, -time * 0.007), 2.0).a;
        // (before the opening itself the smoke is thinner: what stands in it stays in sight)
        fall += r * raP.z * exp(-dot(off, off) * 1.1) * mix(0.3, 1.0, smoothstep(0.03, 0.30, length(off))) * (0.35 + 1.5 * smoothstep(0.36, 0.64, smoke));
      }
      // the dust is not even: slow drifts of thicker air
      float n = fract(sin(dot(vUv * vec2(91.7, 57.3) + floor(time * 24.0), vec2(12.9898, 78.233))) * 43758.5453);
      gl_FragColor = vec4(base.rgb + (acc * density + fall) * (0.97 + 0.06 * n) * (1.0 - 0.88 * dark), 1.0);
    }`,
};

/* Depth of field: the hand and vessel (closer than `sharpNear`) stay sharp; the corridor softens with distance. */
const DofShader = {
  uniforms: {
    tDiffuse: { value: null },
    tDepth: { value: null },
    near: { value: 0.03 },
    far: { value: 120 },
    aperture: { value: 16 },
    maxBlur: { value: 5 },
    resolution: { value: new THREE.Vector2(1, 1) },
    focus: { value: 4 },
    sharpNear: { value: 1.0 },
    veil: { value: 0 }, // 0..1: while the flask reacts, everything behind it dims and blurs
  },
  vertexShader: quadVS,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform sampler2D tDepth;
    uniform float near; uniform float far; uniform float aperture; uniform float maxBlur; uniform float focus; uniform float sharpNear; uniform float veil;
    uniform vec2 resolution;
    varying vec2 vUv;
    float dist(vec2 uv) { float d = texture2D(tDepth, uv).x; return near * far / (far - d * (far - near)); }
    // sharp at whatever the eye rests on and a good way round it; only what is far off that softens
    // (while the flask reacts only the flask itself is held: nearer than an arm's length, and with no hard line on the floor or the water)
    float held(float z) { float s = mix(sharpNear, 0.80, veil); return smoothstep(s * (1.0 - 0.12 * veil), s * (1.0 + 0.22 * veil) + 1e-4, z); }
    float coc(float z) { if (z < min(sharpNear, 0.70)) return 0.0; float off = max(0.0, abs(1.0 / focus - 1.0 / z) - 0.10 - 0.16 / focus); return held(z) * clamp(max(off * aperture, veil * maxBlur * 2.4), 0.0, maxBlur * (1.0 + 1.6 * veil)); }
    void main() {
      vec4 base = texture2D(tDiffuse, vUv);
      float z0 = dist(vUv);
      float c = coc(z0);
      // the dimming stops at whatever is held close: the flask, the hand
      float dim = mix(1.0, 0.3, veil * held(z0));
      if (c < 0.6) { gl_FragColor = vec4(base.rgb * dim, base.a); return; }
      vec3 acc = base.rgb;
      float wsum = 1.0;
      for (int i = 0; i < 32; i++) {
        float fi = float(i);
        float r = sqrt((fi + 0.5) / 32.0) * c;
        float a = fi * 2.39996;
        vec2 uv = vUv + vec2(cos(a), sin(a)) * r / resolution;
        float sc = coc(dist(uv));
        float w = clamp(sc - r + 1.0, 0.0, 1.0);
        acc += texture2D(tDiffuse, uv).rgb * w;
        wsum += w;
      }
      gl_FragColor = vec4(acc / wsum * dim, base.a);
    }`,
};

const FinishShader = {
  uniforms: {
    tDiffuse: { value: null },
    time: { value: 0 },
    aspect: { value: 1 },
    exposure: { value: 4.3 },
    grade: { value: 0.85 }, // how far toward the references' sepia-gold
    close: { value: 0 }, // 0..1: the edges close in while you hold the Shadow's gaze
    pale: { value: 0 }, // 0..1: the first whitening, after you have faced it
    silver: { value: 0 }, // 0..1: a place the moon lights (dream.js): the same measured tones, in silver instead of gold
    ruby: { value: 0 }, // 0..1: the red work (rubedo.js): there red is what the light is, not a brown to be toned
    texel: { value: new THREE.Vector2(1 / 1280, 1 / 800) },
    sharp: { value: 0.55 },
    bright: { value: 1 }, // the player's own brightness (the pause card)
    gem: { value: new THREE.Vector4(0.9, 0.12, 0.1, 0) }, // where the flask is (x, y, radius in heights, strength): the one thing in the house that keeps its colour
  },
  vertexShader: quadVS,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float time; uniform float aspect; uniform float exposure; uniform float grade; uniform float close; uniform float pale; uniform float silver; uniform float ruby;
    uniform vec2 texel; uniform float sharp; uniform float bright; uniform vec4 gem;
    varying vec2 vUv;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    vec3 film(vec3 x) { // ACES fit (Narkowicz)
      return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
    }
    void main() {
      vec2 c = vUv - 0.5;
      // a breath of lens colour toward the edges
      vec2 off = c * 0.0011 * (1.0 + close * 4.0);
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      // a little sharper than the lens left it, never past what its neighbours hold (so no bright rims)
      {
        vec3 a = texture2D(tDiffuse, vUv + vec2(texel.x, 0.0)).rgb, b = texture2D(tDiffuse, vUv - vec2(texel.x, 0.0)).rgb;
        vec3 d = texture2D(tDiffuse, vUv + vec2(0.0, texel.y)).rgb, e = texture2D(tDiffuse, vUv - vec2(0.0, texel.y)).rgb;
        vec3 lo = min(min(a, b), min(d, e)), hi = max(max(a, b), max(d, e));
        col = clamp(col + (col - (a + b + d + e) * 0.25) * sharp * 1.6, min(lo, col), max(hi, col));
      }
      col = film(col * exposure * bright);
      col = pow(col, vec3(1.0 / 2.2));
      // the chosen frames are harder than this film curve: their lights stand twice as far over their middles
      col = min(pow(col / 0.17, vec3(1.16)) * 0.17, vec3(1.0));
      // The grade, measured from the chosen Midjourney frames: olive-black shadows (blue at half of
      // green), brown-gold middles (red a fifth over green), pale cream highlights.
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      float rg = 1.0 + 0.21 * smoothstep(0.0, 0.2, l) * (1.0 - 0.9 * smoothstep(0.55, 1.0, l));
      float bg = mix(0.46, 0.86, l);
      vec3 tint = vec3(rg, 1.0, bg);
      tint = mix(tint, mix(vec3(0.93, 0.995, 1.065), vec3(0.99, 1.0, 0.985), smoothstep(0.0, 0.8, l)), silver);
      vec3 toned = tint * (l / dot(tint, vec3(0.299, 0.587, 0.114)));
      // strong reds keep their colour (the crimson mask, the drum, the wax, later the red work)
      float redness = smoothstep(mix(0.46, 0.16, ruby), mix(0.74, 0.50, ruby), (col.r - max(col.g, col.b)) / max(col.r, 1e-3));
      // and so does strong gold (the last stage of the work)
      redness = max(redness, smoothstep(0.55, 0.8, (col.g - col.b) / max(col.g, 1e-3)) * smoothstep(0.25, 0.5, col.r));
      float own = gem.w * smoothstep(gem.z, gem.z * 0.55, length((vUv - gem.xy) * vec2(aspect, 1.0)));
      col = mix(col, toned, grade * (1.0 - 0.85 * redness) * (1.0 - 0.72 * own));
      // after the first facing, a little of the colour drains toward silver
      col = mix(col, vec3(l) * vec3(1.0, 0.99, 0.95), pale * 0.35);
      // crushed, slightly lifted blacks: the toe of the references
      col = max(col - 0.012, 0.0) * 1.03;
      // the vignette is gentler at the bottom, where the hand is
      float rv = length(vec2(c.x, c.y * (c.y < 0.0 ? 0.72 : 1.0)));
      float vig = smoothstep(0.86 - close * 0.42, 0.22 - close * 0.12, rv);
      col *= mix(0.3 - close * 0.22, 1.0, vig);
      col += (hash(vUv * 1000.0 + fract(time * 7.0)) - 0.5) * 0.035 * (0.5 + 0.5 * (1.0 - l));
      gl_FragColor = vec4(col, 1.0);
    }`,
};


/*
 * Contact shading (2026-12-23). Where surfaces meet, light has trouble getting in: behind a mask, under a rail, in a
 * torn edge, round the sack's foot. Read from the depth picture at half size, at two reaches (a hand, an arm), then
 * smoothed without crossing edges. The haze shader lays it on the picture under the haze.
 */
const AOShader = {
  uniforms: { tDepth: { value: null }, projInv: { value: new THREE.Matrix4() }, texel: { value: new THREE.Vector2() }, scale: { value: new THREE.Vector2(1, 1) } },
  vertexShader: quadVS,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDepth; uniform mat4 projInv; uniform vec2 texel; uniform vec2 scale;
    varying vec2 vUv;
    vec3 at(vec2 uv) { float d = texture2D(tDepth, uv).x; vec4 v = projInv * vec4(uv * 2.0 - 1.0, d * 2.0 - 1.0, 1.0); return v.xyz / v.w; }
    float reach(vec3 p, vec3 n, float R, float turn, float j) {
      vec2 k = min(scale * R / -p.z, vec2(0.14));
      float occ = 0.0;
      for (int i = 0; i < 9; i++) {
        float a = (float(i) + turn) * 2.39996, r = sqrt((float(i) + j) / 9.0);
        vec3 v = at(vUv + vec2(cos(a), sin(a)) * r * k) - p;
        float d = length(v) + 1e-4;
        occ += max(0.0, dot(n, v) / d - 0.08) * smoothstep(R, R * 0.35, d);
      }
      return occ / 9.0;
    }
    void main() {
      vec3 p = at(vUv);
      if (-p.z > 45.0 || -p.z < 0.62) { gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); return; }
      vec3 l = p - at(vUv - vec2(texel.x, 0.0)), r = at(vUv + vec2(texel.x, 0.0)) - p;
      vec3 d = p - at(vUv - vec2(0.0, texel.y)), u = at(vUv + vec2(0.0, texel.y)) - p;
      vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(d.z) < abs(u.z) ? d : u));
      float j1 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
      float j2 = fract(j1 * 7.13 + 0.31);
      float o = 1.9 * reach(p, n, 0.17, j1 * 6.2832, j2) + 2.0 * reach(p, n, 0.75, j2 * 6.2832, j1);
      gl_FragColor = vec4(clamp(1.0 - o, 0.0, 1.0), clamp(-p.z / 45.0, 0.0, 1.0), 0.0, 1.0);
    }`,
};
const AOBlur = {
  uniforms: { tAO: { value: null }, dir: { value: new THREE.Vector2() } },
  vertexShader: quadVS,
  fragmentShader: /* glsl */ `
    uniform sampler2D tAO; uniform vec2 dir; varying vec2 vUv;
    void main() {
      vec2 c = texture2D(tAO, vUv).rg; float s = c.r * 0.26, w = 0.26;
      for (int i = 1; i <= 3; i++) {
        float g = i == 1 ? 0.2 : i == 2 ? 0.12 : 0.06;
        for (int k = -1; k <= 1; k += 2) { vec2 q = texture2D(tAO, vUv + dir * float(i * k)).rg; float ww = g * exp(-abs(q.g - c.g) * 900.0 / (1.0 + c.g * 40.0)); s += q.r * ww; w += ww; }
      }
      gl_FragColor = vec4(s / w, c.g, 0.0, 1.0);
    }`,
};
/*
 * Light coming in at a far opening (the cave's, i21), gathered at a quarter of the size along the way from each point to
 * the opening. Every ray starts a little further on, in a fixed pattern of 4 by 4, and the mean over 4 by 4 that follows
 * takes the pattern out whole. (Worked out for each pixel of the picture it left a coarse grain, most of all on a phone.)
 */
const RaysShader = {
  uniforms: { tFar: { value: null }, at: { value: new THREE.Vector2() } },
  vertexShader: quadVS,
  fragmentShader: /* glsl */ `
    uniform sampler2D tFar; uniform vec2 at; varying vec2 vUv;
    float b2(vec2 a) { a = floor(a); return fract(a.x * 0.5 + a.y * a.y * 0.75); }
    void main() {
      vec2 to = (at - vUv) * 0.96;
      float j = b2(gl_FragCoord.xy * 0.5) * 0.25 + b2(gl_FragCoord.xy) + 0.03125, ws = 0.0;
      vec3 r = vec3(0.0);
      for (int i = 0; i < 20; i++) {
        float k = (float(i) + j) / 20.0, w = 0.35 + k;
        vec4 c = texture2D(tFar, vUv + to * k);
        r += min(c.rgb, vec3(0.9)) * c.a * w;
        ws += w;
      }
      gl_FragColor = vec4(r / ws, 1.0);
    }`,
};
const MeanShader = {
  uniforms: { tFar: { value: null }, texel: { value: new THREE.Vector2() } },
  vertexShader: quadVS,
  fragmentShader: /* glsl */ `
    uniform sampler2D tFar; uniform vec2 texel; varying vec2 vUv;
    void main() {
      vec3 c = vec3(0.0);
      for (int i = 0; i < 4; i++) c += texture2D(tFar, vUv + texel * vec2(i < 2 ? -0.5 : 1.5, i == 0 || i == 2 ? -0.5 : 1.5)).rgb;
      gl_FragColor = vec4(c * 0.25, 1.0);
    }`,
};
const plain = (S) => new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.clone(S.uniforms), vertexShader: S.vertexShader, fragmentShader: S.fragmentShader, depthTest: false, depthWrite: false });

/*
 * Draws the scene into its own target (colour and depth), then writes it into the chain through the
 * haze shader. The depth texture stays readable for the lens pass, because nothing later draws into
 * this target.
 */
class SceneHazePass extends Pass {
  constructor(scene, camera, target, { lite = false } = {}) {
    super();
    this.scene = scene;
    this.camera = camera;
    this.target = target;
    this.material = new THREE.ShaderMaterial({ defines: { SHAFT_STEPS: lite ? 9 : 18, MOON_STEPS: lite ? 1 : 3 }, uniforms: THREE.UniformsUtils.clone(HazeShader.uniforms), vertexShader: HazeShader.vertexShader, fragmentShader: HazeShader.fragmentShader, depthTest: false, depthWrite: false });
    this.uniforms = this.material.uniforms;
    this.quad = new FullScreenQuad(this.material);
    this.needsSwap = true;
    this.ao = plain(AOShader);
    this.blur = plain(AOBlur);
    this.aoQuad = new FullScreenQuad(this.ao);
    const rt = () => new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: false });
    this.aoA = rt();
    this.aoB = rt();
    this.uniforms.tAO.value = this.aoA.texture;
    this.behind = rt();
    this.rays = plain(RaysShader);
    this.mean = plain(MeanShader);
    this.raysA = rt();
    this.raysB = rt();
    this.uniforms.tRays.value = this.raysB.texture;
    this.small = { tDiffuse: { value: null }, texel: { value: new THREE.Vector2() }, tDepth: { value: null }, far: { value: new THREE.Vector3() } };
    this.copy = new THREE.ShaderMaterial({ uniforms: this.small, vertexShader: quadVS, depthTest: false, depthWrite: false, fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse, tDepth; uniform vec2 texel; uniform vec3 far; varying vec2 vUv;
      void main() {
        vec3 c = vec3(0.0); float m = 0.0;
        for (int i = 0; i < 4; i++) {
          vec2 uv = vUv + texel * vec2(i < 2 ? -1.0 : 1.0, i == 0 || i == 2 ? -1.0 : 1.0);
          c += min(texture2D(tDiffuse, uv).rgb, vec3(8.0));
          if (far.x > 0.0) m += step(far.x, 1.0 / (far.y * (texture2D(tDepth, uv).x * 2.0 - 1.0) + far.z)); // (its alpha: how much of it lies beyond the cave's opening)
        }
        gl_FragColor = vec4(c * 0.25, m * 0.25); }` });
  }
  setSize(w, h) {
    const hw = Math.max(2, w >> 1), hh = Math.max(2, h >> 1);
    this.aoA.setSize(hw, hh);
    this.aoB.setSize(hw, hh);
    this.ao.uniforms.texel.value.set(1 / w, 1 / h);
    for (const t of [this.behind, this.raysA, this.raysB]) t.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2));
    this.mean.uniforms.texel.value.set(1 / this.raysA.width, 1 / this.raysA.height);
    this.uniforms.raOff.value.copy(this.mean.uniforms.texel.value).multiplyScalar(-0.5); // (the mean over 4 by 4 lies half a step to one side)
    this.small.texel.value.set(1 / w, 1 / h);
  }
  shade(renderer) {
    const u = this.ao.uniforms, P = this.camera.projectionMatrix.elements;
    u.tDepth.value = this.target.depthTexture;
    u.projInv.value.copy(this.camera.projectionMatrixInverse);
    u.scale.value.set(P[0] / 2, P[5] / 2);
    const draw = (m, to) => ((this.aoQuad.material = m), renderer.setRenderTarget(to), this.aoQuad.render(renderer));
    draw(this.ao, this.aoA);
    const b = this.blur.uniforms;
    b.tAO.value = this.aoA.texture;
    b.dir.value.set(1 / this.aoA.width, 0);
    draw(this.blur, this.aoB);
    b.tAO.value = this.aoB.texture;
    b.dir.value.set(0, 1 / this.aoA.height);
    draw(this.blur, this.aoA);
  }
  render(renderer, writeBuffer) {
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(this.scene, this.camera);
    if (this.uniforms.aoK.value > 0) this.shade(renderer);
    // a small copy of the view for the flask's glass, which bends it (it reads the last frame's: vessel.js)
    this.small.tDiffuse.value = this.target.texture;
    this.small.tDepth.value = this.target.depthTexture;
    const ra = this.uniforms.raP.value, pi = this.camera.projectionMatrixInverse.elements;
    this.small.far.value.set(ra.z > 0 ? ra.w : 0, pi[11], pi[15]);
    const quad = (m, from, to) => {
      if (from) m.uniforms.tFar.value = from.texture;
      this.aoQuad.material = m;
      renderer.setRenderTarget(to);
      this.aoQuad.render(renderer);
    };
    quad(this.copy, null, this.behind);
    if (ra.z > 0) {
      this.rays.uniforms.at.value.set(ra.x, ra.y);
      quad(this.rays, this.behind, this.raysA);
      quad(this.mean, this.raysA, this.raysB);
    }
    this.uniforms.tDiffuse.value = this.target.texture;
    this.uniforms.tDepth.value = this.target.depthTexture;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.quad.render(renderer);
  }
  dispose() {
    this.material.dispose();
    this.quad.dispose();
  }
}

const BLOOM = 0.42;
export const makePost = (renderer, scene, camera, { lite = false } = {}) => {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2());
  const sceneRT = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(size.x, size.y) });
  const composer = new EffectComposer(renderer);
  const haze = new SceneHazePass(scene, camera, sceneRT, { lite });
  haze.uniforms.aoK.value = lite ? 0 : 0.9; // (a phone gets it once it has shown it keeps up: main.js, goRich)
  composer.addPass(haze);
  const dof = new ShaderPass(DofShader);
  dof.material.depthTest = false;
  dof.uniforms.tDepth.value = sceneRT.depthTexture;
  dof.uniforms.near.value = camera.near;
  dof.uniforms.far.value = camera.far;
  composer.addPass(dof);
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), BLOOM, 0.7, 0.9);
  // Nothing brighter than 6 (the flames are 5) feeds the bloom: one tiny hot highlight (the flask's light
  // mirrored in the near water reached 240) otherwise floods half the frame with a beige veil.
  bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace(
    'vec4 texel = texture2D( tDiffuse, vUv );',
    'vec4 texel = texture2D( tDiffuse, vUv );\n\t\t\ttexel.rgb *= min(1.0, 6.0 / max(max(texel.r, texel.g), max(texel.b, 1e-4)));',
  );
  bloom.materialHighPassFilter.needsUpdate = true;
  // film's halation: the wider the glow spreads the redder it goes
  if (bloom.bloomTintColors) [[1, 1, 1], [1, 0.93, 0.82], [1, 0.84, 0.63], [1, 0.74, 0.47], [1, 0.66, 0.37]].forEach(([r, g, b], i) => bloom.bloomTintColors[i]?.set(r, g, b));
  composer.addPass(bloom);
  const finish = new ShaderPass(FinishShader);
  composer.addPass(finish);
  const smaa = new SMAAPass();
  composer.addPass(smaa);

  const _v = new THREE.Vector3();
  /** lights: [{ light, weight }] — at most MAX_LIGHTS, nearest first is the caller's job. */
  const setHaze = (list) => {
    const u = haze.uniforms;
    const n = Math.min(MAX_LIGHTS, list.length);
    for (let i = 0; i < n; i++) {
      const { light, weight } = list[i];
      light.getWorldPosition(_v).applyMatrix4(camera.matrixWorldInverse);
      u.lightPos.value[i].copy(_v);
      u.lightCol.value[i].set(light.color.r, light.color.g, light.color.b).multiplyScalar(light.intensity * weight);
    }
    u.count.value = n;
    u.projInv.value.copy(camera.projectionMatrixInverse);
    u.camW.value.copy(camera.matrixWorld);
  };

  /** The daylight falling through a round opening: { x, z, foot, top, r, widen, k } (k 0 or nothing: none). */
  const setShaft = (s, noise) => {
    const u = haze.uniforms;
    u.sfB.value.z = s?.k ?? 0;
    if (!s?.k) return;
    u.sfA.value.set(s.x, s.z, s.foot, s.top);
    u.sfB.value.x = s.r;
    u.sfB.value.y = s.widen;
    if (s.col) u.sfCol.value.set(...s.col);
    u.tNoise.value = noise;
  };

  /** Moonlight in the air under a row of windows (dream.js gives the row); nothing: none. */
  const setMoon = (m, k = 0) => {
    const u = haze.uniforms;
    u.mwC.value.w = m ? k : 0;
    if (!m) return;
    u.mwO.value.copy(m.o);
    u.mwT.value = m.tree;
    u.mwA.value.set(m.hw, m.ky, m.kz, m.half);
    u.mwB.value.set(m.z0, m.step, m.y0, m.y1 - 0.12);
    u.mwC.value.set(m.col[0], m.col[1], m.col[2], k);
  };

  /** Light from a far opening at p (a Vector3 in the world), k strong; nothing: none. */
  const setRays = (p, k, noise, col) => {
    const u = haze.uniforms;
    u.raP.value.z = 0;
    if (!p || !(k > 0)) return;
    if (col) u.raC.value.set(col.r, col.g, col.b);
    _v.copy(p).applyMatrix4(camera.matrixWorldInverse);
    const ahead = -_v.z;
    if (ahead < 1) return;
    _v.copy(p).project(camera);
    const out = Math.max(Math.abs(_v.x), Math.abs(_v.y)); // (1 at the edge of the picture: they fade as the opening leaves it)
    u.raP.value.set(_v.x * 0.5 + 0.5, _v.y * 0.5 + 0.5, k * (1 - THREE.MathUtils.smoothstep(out, 1.0, 1.7)), ahead - 0.7);
    u.tNoise.value = noise;
  };

  const resize = () => {
    const pr = renderer.getPixelRatio();
    composer.setPixelRatio(pr);
    composer.setSize(innerWidth, innerHeight);
    // the bloom's blur is a fixed number of pixels: on a small screen drawn at pixel ratio 1 (phones) it
    // covers far more of the view than on a desktop, so the glow round every flame grows; scale it down
    bloom.strength = BLOOM * THREE.MathUtils.clamp(Math.sqrt((innerHeight * pr) / 1400), 0.55, 1);
    sceneRT.setSize(Math.round(innerWidth * pr), Math.round(innerHeight * pr));
    finish.uniforms.aspect.value = innerWidth / innerHeight;
    finish.uniforms.texel.value.set(1 / (innerWidth * pr), 1 / (innerHeight * pr));
    dof.uniforms.resolution.value.set(innerWidth * pr, innerHeight * pr);
    const k = (innerHeight * pr) / 1080; // blur sizes are in pixels
    dof.uniforms.aperture.value = 14 * k;
    dof.uniforms.maxBlur.value = 3.4 * k;
  };
  resize();
  return { composer, haze, dof, bloom, finish, setHaze, setShaft, setRays, setMoon, resize, sceneRT };
};

/* ───────── sound: everything synthesized (the songs are apart, music.js) ───────── */

/* The bed of atmosphere under the game: the low drone, the air, the clock in the house, the hum of the cave.
 * 0 leaves only the footsteps and the effects (2026-11-26, the owner); 1 is as it was. */
const AMBIENCE = 0;

export class Sound {
  constructor() {
    this.ctx = null;
    this.effects = true;
  }

  /**
   * Either the songs or the world's own sound (2026-11-26, the owner). false silences everything that goes in by
   * `fx` / `fxWet`: steps, atmosphere, doors, fire, breath, whispers. What belongs to the puzzle and its goals
   * (glass, exhale, ring) and the warnings of danger (the heart, the drone's swell) goes in by `bus` and is heard
   * either way.
   */
  setEffects(on) {
    this.effects = on;
    if (!this.ctx) return;
    for (const g of [this.fx, this.fxWet]) g.gain.setTargetAtTime(on ? 1 : 0, this.ctx.currentTime, 0.15);
  }

  start() {
    if (this.ctx) return;
    const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 4);
    this.master.connect(ctx.destination);
    // a long, dark room: feedback delays through a low-pass
    this.wet = ctx.createGain();
    this.wet.gain.value = 0.4;
    const d1 = ctx.createDelay(1), d2 = ctx.createDelay(1);
    d1.delayTime.value = 0.171;
    d2.delayTime.value = 0.263;
    const fb = ctx.createGain();
    fb.gain.value = 0.5;
    const damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 1700;
    this.wet.connect(d1);
    d1.connect(d2);
    d2.connect(damp);
    damp.connect(fb);
    fb.connect(d1);
    damp.connect(this.master);
    this.bus = ctx.createGain();
    this.bus.connect(this.master);
    this.bus.connect(this.wet);
    this.fx = ctx.createGain();
    this.fx.connect(this.bus);
    this.fxWet = ctx.createGain();
    this.fxWet.connect(this.wet);
    this.fx.gain.value = this.fxWet.gain.value = this.effects ? 1 : 0;
    const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = b;
    this._drone();
    this._air();
    this.breathGain = this._band(520, 0.7);
    this.nextTick = ctx.currentTime + 1;
    this.tock = false;
  }

  _band(freq, q) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    src.start();
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(f);
    f.connect(g);
    g.connect(this.fx);
    g.filter = f;
    return g;
  }

  _drone() {
    const ctx = this.ctx;
    this.droneGain = ctx.createGain();
    this.droneGain.gain.value = 0.05 * AMBIENCE;
    this.droneGain.connect(this.bus); // (a warning: heard with the songs too)
    [32.7, 49.0, 65.4, 98.0].forEach((f, i) => {
      [0.996, 1.004].forEach((det) => {
        const o = ctx.createOscillator();
        o.type = 'sine';
        o.frequency.value = f * det;
        const og = ctx.createGain();
        og.gain.value = i === 3 ? 0.12 : 0.5;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.04 + i * 0.025;
        const lg = ctx.createGain();
        lg.gain.value = og.gain.value * 0.45;
        lfo.connect(lg);
        lg.connect(og.gain);
        o.connect(og);
        og.connect(this.droneGain);
        o.start();
        lfo.start();
      });
    });
  }

  _air() {
    const g = this._band(260, 0.5);
    g.gain.value = 0.035 * AMBIENCE;
  }

  _click(freq, amp, dur, pan = 0) {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.6, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(this.fx);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  /** A footfall on old boards: a dull knock and a short creak of grit. stone: on rock, a tighter knock and grit. */
  step(strength = 1, stone = false) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime((stone ? 140 : 95) + Math.random() * 20, t);
    o.frequency.exponentialRampToValueAtTime(stone ? 70 : 48, t + 0.12);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime((stone ? 0.09 : 0.16) * strength, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (stone ? 0.14 : 0.2));
    o.connect(g);
    g.connect(this.fx);
    o.start(t);
    o.stop(t + 0.25);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = (stone ? 2600 : 1400) + Math.random() * 900;
    f.Q.value = 2;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0, t);
    ng.gain.linearRampToValueAtTime((stone ? 0.05 : 0.03) * strength, t + 0.01);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    src.connect(f);
    f.connect(ng);
    ng.connect(this.fx);
    src.start(t, Math.random());
    src.stop(t + 0.12);
    if (stone) (g.connect(this.fxWet), ng.connect(this.fxWet)); // rock gives it back
  }

  /** A child's footfall: small, light, quick. amp 0..1 (how near). */
  childStep(amp = 0.5) {
    if (!this.ctx || amp < 0.02) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 900 + Math.random() * 500;
    f.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09 * amp, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    src.connect(f);
    f.connect(g);
    g.connect(this.fx);
    g.connect(this.fxWet);
    src.start(t, Math.random());
    src.stop(t + 0.12);
  }

  /** The stone hum of the cave, deep and slow: set every frame, 0 is silent. */
  cave(amount) {
    if (!this.ctx || (!this.caveGain && amount <= 0)) return;
    const ctx = this.ctx, t = ctx.currentTime;
    if (!this.caveGain) {
      this.caveGain = ctx.createGain();
      this.caveGain.gain.value = 0;
      this.caveGain.connect(this.fx);
      // two low tones a hair apart, so it swells and falls; and the air moving in the rock
      for (const f of [41.2, 41.55]) {
        const o = ctx.createOscillator();
        o.frequency.value = f;
        o.connect(this.caveGain);
        o.start();
      }
      const air = this._band(110, 1.6);
      air.gain.value = 1.4;
      air.disconnect();
      air.connect(this.caveGain);
    }
    this.caveGain.gain.setTargetAtTime(amount * 0.045 * AMBIENCE, t, 1.2);
  }

  /**
   * The Shadow's footfall: your own step, a little late, lower and duller, from behind.
   * amp 0..1 (its distance); it is heard more than it is seen.
   */
  echoStep(amp = 0.5) {
    if (!this.ctx || amp < 0.01) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + 0.06;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(70 + Math.random() * 12, t);
    o.frequency.exponentialRampToValueAtTime(36, t + 0.16);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.13 * amp, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 420;
    o.connect(g);
    g.connect(lp);
    lp.connect(this.fx);
    lp.connect(this.fxWet); // more room than your own steps: it is further off
    o.start(t);
    o.stop(t + 0.35);
  }

  /** The meeting: a long low breath out, as it passes into you. */
  exhale() {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.setValueAtTime(900, t);
    f.frequency.exponentialRampToValueAtTime(180, t + 2.6);
    f.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.8);
    src.connect(f);
    f.connect(g);
    g.connect(this.bus);
    g.connect(this.wet);
    src.start(t);
    src.stop(t + 3);
  }

  /** The sack scraping over the boards as it is dragged: set every frame, 0 is silent. */
  drag(amount) {
    if (!this.ctx) return;
    if (!this.dragGain) {
      this.dragGain = this._band(620, 0.8);
      this.dragGain.filter.type = 'bandpass';
    }
    const t = this.ctx.currentTime;
    this.dragGain.gain.setTargetAtTime(amount * 0.14, t, 0.08);
    this.dragGain.filter.frequency.setTargetAtTime(420 + amount * 380, t, 0.1);
  }

  /** A door slammed somewhere along the corridor: a deep knock, a rattle of the latch. amp 0..1 (how near). */
  slam(amp = 0.6) {
    if (!this.ctx || amp < 0.01) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(70, t);
    o.frequency.exponentialRampToValueAtTime(34, t + 0.35);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5 * amp, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(g);
    g.connect(this.fx);
    g.connect(this.fxWet);
    o.start(t);
    o.stop(t + 0.55);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0, t);
    ng.gain.linearRampToValueAtTime(0.35 * amp, t + 0.004);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    src.connect(f);
    f.connect(ng);
    ng.connect(this.fx);
    ng.connect(this.fxWet);
    src.start(t, Math.random());
    src.stop(t + 0.2);
    setTimeout(() => this._click(2400, 0.02 * amp, 0.05), 120); // the latch
  }

  /** The fire in the furnace: a low roar and the crackle of it. Set every frame, 0 is silent. */
  fire(amount, dt = 1 / 60) {
    if (!this.ctx) return;
    if (!this.fireGain) ((this.fireGain = this._band(150, 0.35)), (this.fireHiss = this._band(1900, 0.6)));
    const t = this.ctx.currentTime;
    this.fireGain.gain.setTargetAtTime(amount * 0.3, t, 0.2);
    this.fireHiss.gain.setTargetAtTime(amount * amount * 0.02, t, 0.2);
    if (Math.random() < amount * dt * 9) this._click(500 + Math.random() * 2600, 0.004 + 0.02 * Math.random() * amount, 0.02 + 0.03 * Math.random());
  }

  /** The glass ringing under the heat, higher as it rises: k 0..1, amp 0 is silent. It goes past the room (hush). */
  ring(k, amp) {
    if (!this.ctx || (!this.ringGain && amp <= 0)) return;
    const ctx = this.ctx, t = ctx.currentTime;
    if (!this.ringGain) {
      this.ringGain = ctx.createGain();
      this.ringGain.gain.value = 0;
      this.ringGain.connect(this.master);
      this.ringGain.connect(this.wet);
      this.ringOsc = [1, 2.004, 2.76].map((m, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.userMul = m;
        g.gain.value = [1, 0.35, 0.12][i];
        o.connect(g);
        g.connect(this.ringGain);
        o.start();
        return o;
      });
    }
    const f = 174.6 * Math.pow(2, 1.6 * k);
    for (const o of this.ringOsc) o.frequency.setTargetAtTime(f * o.userMul, t, 0.25);
    this.ringGain.gain.setTargetAtTime(amp * 0.05, t, 0.3);
  }

  /** Everything but the ringing glass goes quiet: k 0..1. */
  hush(k) {
    this.hushed = k; // (the song goes quiet with the room: main.js)
    if (this.ctx) this.bus.gain.setTargetAtTime(1 - 0.94 * k, this.ctx.currentTime, 0.4);
  }

  /** A voice without a voice: breath shaped like speech, for as long as a whispered line takes. */
  hiss(amp = 0.5, seconds = 2) {
    if (!this.ctx || amp < 0.01) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 3.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    f.frequency.setValueAtTime(900, t);
    for (let k = 0.05; k < seconds; k += 0.13 + Math.random() * 0.1) {
      f.frequency.linearRampToValueAtTime(600 + Math.random() * 2200, t + k);
      g.gain.linearRampToValueAtTime(amp * 0.07 * (Math.random() < 0.2 ? 0.05 : 0.4 + 0.6 * Math.random()), t + k);
    }
    g.gain.linearRampToValueAtTime(0, t + seconds + 0.3);
    src.connect(f);
    f.connect(g);
    g.connect(this.fx);
    g.connect(this.fxWet);
    src.start(t, Math.random());
    src.stop(t + seconds + 0.4);
  }

  /** A heartbeat: two low thumps. */
  heart(amp) {
    if (!this.ctx || amp < 0.004) return;
    const ctx = this.ctx;
    for (const [dt, a, f] of [[0, 1, 62], [0.19, 0.7, 52]]) {
      const t = ctx.currentTime + dt;
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.55, t + 0.16);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(amp * a, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
      o.connect(g);
      g.connect(this.bus);
      o.start(t);
      o.stop(t + 0.4);
    }
  }

  /** A struck glass tone: one per stage of the work. */
  glass(freq = 523.25, amp = 0.1, decay = 5) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    [[1, 1], [2.76, 0.42], [5.4, 0.2], [8.93, 0.08]].forEach(([m, a], k) => {
      const o = ctx.createOscillator();
      o.frequency.value = freq * m;
      const g = ctx.createGain();
      const d = decay / (1 + k * 0.9);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(amp * a, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d * 2);
      o.connect(g);
      g.connect(this.bus);
      o.start(t);
      o.stop(t + d * 2 + 0.1);
    });
  }

  /**
   * Called every frame. breath 0..1: the sack's breath (already scaled by nearness);
   * dread 0..1: the Shadow's nearness while you face it, which swallows the room's sound.
   */
  update(breath, dread) {
    if (!this.ctx) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    this.breathGain.gain.setTargetAtTime(breath * 0.11, t, 0.12);
    this.breathGain.filter.frequency.setTargetAtTime(380 + breath * 320, t, 0.2);
    this.droneGain.gain.setTargetAtTime(0.05 * AMBIENCE + dread * 0.09, t, 0.5);
    // the clock in the house, somewhere behind you; it stops while you hold the gaze
    if (t >= this.nextTick) {
      if (AMBIENCE && dread < 0.5) this._click(this.tock ? 1250 : 1650, 0.012, 0.03);
      this.tock = !this.tock;
      this.nextTick = t + 1;
    }
  }
}
