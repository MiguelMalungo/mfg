/*
 * The surfaces of the monument, the wet ground and the sky, as additions to three.js's own materials.
 *
 * Every vertex of the monument carries (see blender/monument.py):
 *   uv  = (metres along its arm, 1 - height)        tops: (metres along, 1 - metres across)
 *   uv1 = (height of the wall's top here, 1 - (arm * 8 + face))      [glTF export flips the second number: v -> 1 - v]
 *   color.r = how much sky the point sees (baked in Blender)
 */

const BUMP = /* glsl */ `
vec3 monBump(vec3 p, vec3 n, float h) {
  vec3 dpx = dFdx(p), dpy = dFdy(p);
  float hx = dFdx(h), hy = dFdy(h);
  vec3 r1 = cross(dpy, n), r2 = cross(n, dpx);
  float det = dot(dpx, r1);
  if (abs(det) < 1e-14) return n;
  return normalize(n - (hx * r1 + hy * r2) / det);
}`;

const VERT_PARS = /* glsl */ `
attribute vec2 uv1;
varying vec2 vU0;
varying vec2 vMeta;
varying vec3 vWPos;`;
const VERT_MAIN = /* glsl */ `
vU0 = uv;
vMeta = uv1;
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`;

const FRAG_PARS = /* glsl */ `
uniform sampler2D tCarve;
uniform sampler2D tGrain;
uniform vec4 uText[3];    // per arm: start along the arm, foot height, length, height (metres)
uniform vec4 uTextUV[3];  // per arm: top row, bottom row on the sheet (0..1 from the top), mirrored?, -
uniform vec4 uEmb[3];     // per arm: start along the arm, foot height, size, mirrored?
uniform vec4 uEmbUV[3];   // per arm: x, y, w, h on the sheet (from the top left)
varying vec2 vU0;
varying vec2 vMeta;
varying vec3 vWPos;
float monH = 0.0, monRough = 0.6, monMetal = 0.0, monAO = 1.0;
${BUMP}
// a thin line at whole numbers of q, w wide (in the same units as sp), that fades instead of flickering far away
float cutLine(float q, float sp, float w) {
  float dist = abs(q - floor(q + 0.5)) * sp;
  float aa = fwidth(q) * sp;
  return (1.0 - smoothstep(w - aa, w + aa, dist)) * clamp(w / max(aa, 1e-5) * 1.6, 0.0, 1.0);
}`;

/** Dark honed stone: lines cut parallel to the top, the games' words and emblems gilded into it, wet at the foot. */
const STONE_COLOR = /* glsl */ `
{
  float code = (1.0 - vMeta.y) + 0.01;   // the exporter turns the second number of every pair upside down (1 - v)
  float arm = floor(code / 8.0);
  float face = floor(mod(code, 8.0));
  float hTop = vMeta.x;
  float u = vU0.x;
  float y = vWPos.y;
  bool wall = face < 1.5 || (face > 3.5 && face < 5.5);
  vec2 gp = wall ? vec2(u, y) : vWPos.xz;
  float g1 = texture2D(tGrain, gp * 0.31).r;
  float g2 = texture2D(tGrain, gp * 1.9 + 0.37).r;
  vec3 alb = mix(vec3(0.026, 0.028, 0.033), vec3(0.092, 0.089, 0.086), g1 * 0.7 + g2 * 0.3);
  float rgh = 0.68 - 0.24 * g2;
  float met = 0.0;
  float h = (g1 - 0.5) * 0.0045 + (g2 - 0.5) * 0.0024;
  vec3 gold = vec3(1.0, 0.73, 0.31);
  if (wall) {
    float band = 0.0;
    if (face < 0.5 && arm < 2.5) {
      int a = int(arm);
      vec4 T = uText[a];
      vec4 TU = uTextUV[a];
      vec2 tuv = vec2((u - T.x) / T.z, (y - T.y) / T.w);
      if (tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0) {
        band = smoothstep(0.0, 0.08, tuv.y) * smoothstep(1.0, 0.92, tuv.y);
        float tx = TU.z > 0.5 ? 1.0 - tuv.x : tuv.x;
        float sdf = texture2D(tCarve, vec2(tx, 1.0 - mix(TU.y, TU.x, tuv.y))).r;
        float aa = clamp(fwidth(sdf) * 0.8, 0.004, 0.2);
        float m = smoothstep(0.5 - aa, 0.5 + aa, sdf);
        h -= clamp((sdf - 0.44) * 4.5, 0.0, 1.0) * 0.013;
        alb = mix(alb, gold, m);
        met = max(met, m);
        rgh = mix(rgh, 0.3, m);
      }
      vec4 E = uEmb[a];
      vec4 EU = uEmbUV[a];
      vec2 euv = vec2((u - E.x) / E.z, (y - E.y) / E.z);
      if (euv.x > 0.0 && euv.x < 1.0 && euv.y > 0.0 && euv.y < 1.0) {
        band = max(band, smoothstep(0.0, 0.06, euv.y) * smoothstep(1.0, 0.94, euv.y) * smoothstep(0.0, 0.06, euv.x) * smoothstep(1.0, 0.94, euv.x));
        float ex = E.w > 0.5 ? 1.0 - euv.x : euv.x;
        float sdf = texture2D(tCarve, vec2(EU.x + ex * EU.z, 1.0 - (EU.y + (1.0 - euv.y) * EU.w))).r;
        float aa = clamp(fwidth(sdf) * 0.8, 0.004, 0.2);
        float m = smoothstep(0.5 - aa, 0.5 + aa, sdf);
        h -= clamp((sdf - 0.44) * 4.5, 0.0, 1.0) * 0.011;
        alb = mix(alb, gold, m);
        met = max(met, m);
        rgh = mix(rgh, 0.3, m);
      }
    }
    // lines cut parallel to the top of the wall; every third one is filled with gold
    float sp = 0.46;
    float q = (hTop - y) / sp;
    float id = floor(q + 0.5);
    float gr = cutLine(q, sp, 0.0105) * step(0.5, id) * (1.0 - band);
    float isGold = step(mod(id, 3.0), 0.5);
    h -= gr * 0.007;
    alb = mix(alb, mix(alb * 0.4, gold, isGold), gr);
    met = max(met, gr * isGold);
    rgh = mix(rgh, mix(0.85, 0.3, isGold), gr);
    // dark and glossy where the water reaches
    float wet = smoothstep(1.25, 0.04, y + (g1 - 0.5) * 0.8);
    alb *= mix(1.0, 0.5, wet * (1.0 - met));
    rgh = mix(rgh, 0.18, wet * (1.0 - met));
  } else {
    rgh = 0.42 - 0.12 * g2;
  }
  diffuseColor.rgb = alb;
  monH = h; monRough = rgh; monMetal = met; monAO = vColor.r;
}`;

/** The gold on top of every wall: brushed, with rungs cut across it like a ladder; rings on the drum. */
const GOLD_COLOR = /* glsl */ `
{
  float code = (1.0 - vMeta.y) + 0.01;   // the exporter turns the second number of every pair upside down (1 - v)
  float face = floor(mod(code, 8.0));
  float u = vU0.x;
  float across = 1.0 - vU0.y;
  vec3 alb = vec3(1.0, 0.74, 0.32);
  float h = 0.0;
  float rgh;
  if (face < 5.5) {
    float g = texture2D(tGrain, vec2(u * 0.45, across * 5.0)).r;
    rgh = 0.2 + 0.2 * g;
    float inside = smoothstep(0.66, 0.6, abs(across));
    float rung = cutLine(u / 0.42, 0.42, 0.009) * inside;
    float rail = cutLine((abs(across) - 0.6) / 1.0, 1.0, 0.008) * step(abs(abs(across) - 0.6), 0.4);
    float c = max(rung, rail);
    h -= c * 0.006;
    alb *= mix(1.0, 0.42, c);
    rgh = mix(rgh, 0.62, c);
    h += (g - 0.5) * 0.0012;
  } else {
    float r = length(vWPos.xz);
    float g = texture2D(tGrain, vec2(atan(vWPos.z, vWPos.x) * 0.6, r * 4.0)).r;
    rgh = 0.18 + 0.2 * g;
    float ring = cutLine(r / 0.17, 0.17, 0.007) * step(0.3, r);
    h -= ring * 0.005;
    alb *= mix(1.0, 0.42, ring);
    rgh = mix(rgh, 0.6, ring);
  }
  diffuseColor.rgb = alb;
  monH = h; monRough = rgh; monMetal = 1.0; monAO = vColor.r;
}`;

/** Wires the monument code into a MeshStandardMaterial. */
export function patchMonument(material, uniforms, kind) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\n' + VERT_PARS)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VERT_MAIN);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + FRAG_PARS)
      .replace('#include <color_fragment>', kind === 'gold' ? GOLD_COLOR : STONE_COLOR)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = monRough;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = monMetal;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = monBump(-vViewPosition, normal, monH);')
      .replace('#include <aomap_fragment>', /* glsl */ `
        float aoF = mix(0.22, 1.0, monAO);
        reflectedLight.indirectDiffuse *= aoF;
        reflectedLight.indirectSpecular *= aoF;
        reflectedLight.directDiffuse *= mix(0.7, 1.0, monAO);`);
  };
  material.customProgramCacheKey = () => 'monument-' + kind;
  return material;
}

/** The ground: dark paving under a film of water. It takes the lamp's light and shadows, and mirrors the place. */
export function patchGround(material, uniforms) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform mat4 uMirrorMatrix;\nvarying vec4 vMirror;\nvarying vec3 vWPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvec4 wp4 = modelMatrix * vec4(transformed, 1.0);\nvWPos = wp4.xyz;\nvMirror = uMirrorMatrix * wp4;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', /* glsl */ `#include <common>
        uniform sampler2D tMirror;
        uniform sampler2D tGrain;
        uniform float uTime;
        uniform float uMirrorOn;
        uniform vec3 uRing;      // xz of the lamp, and how strong the rings on the water are
        varying vec4 vMirror;
        varying vec3 vWPos;
        float gH = 0.0, gRough = 0.2;
        vec2 gRipple = vec2(0.0);
        ${BUMP}
        float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`)
      .replace('#include <color_fragment>', /* glsl */ `
        {
          vec2 P = vWPos.xz;
          float r = length(P);
          float ang = atan(P.y, P.x);
          // paving laid in rings round the monument
          float ringW = 1.5;
          float ri = floor(r / ringW);
          float n = max(6.0, floor(6.2832 * (ri + 0.5) * ringW / 2.3));
          float seg = ang / 6.2832 * n + 0.5 * mod(ri, 2.0);
          float si = floor(seg);
          float dr = min(fract(r / ringW), 1.0 - fract(r / ringW)) * ringW;
          float da = min(fract(seg), 1.0 - fract(seg)) * (6.2832 * max(r, 0.5) / n);
          float dj = min(dr, da);
          float aa = fwidth(r) * 1.2;
          float joint = (1.0 - smoothstep(0.012 - aa, 0.012 + aa, dj)) * clamp(0.02 / max(aa, 1e-5), 0.0, 1.0);
          float tone = hash21(vec2(ri, si));
          float g1 = texture2D(tGrain, P * 0.11).r;
          float g2 = texture2D(tGrain, P * 0.9 + 0.2).r;
          vec3 alb = mix(vec3(0.020, 0.022, 0.026), vec3(0.060, 0.060, 0.060), tone * 0.5 + g2 * 0.5);
          alb *= mix(1.0, 0.45, joint);
          // where the water lies deeper the ground is a mirror; elsewhere wet stone
          float pool = smoothstep(0.42, 0.62, g1);
          gRough = mix(0.34 - 0.12 * g2, 0.045, pool);
          gH = -joint * 0.006 * (1.0 - pool) + (g2 - 0.5) * 0.0025 * (1.0 - pool);
          // the water never lies quite still
          vec2 w1 = texture2D(tGrain, P * 0.23 + vec2(uTime * 0.012, uTime * 0.007)).rg;
          float w2 = texture2D(tGrain, P * 0.51 - vec2(uTime * 0.016, -uTime * 0.011)).r;
          float wv = (w1.x + w2 - 1.0);
          // slow rings spreading from under the light
          float rd = length(P - uRing.xy);
          float rings = sin(rd * 7.0 - uTime * 1.6) * exp(-rd * 0.22) * uRing.z;
          gH += (wv * 0.0016 + rings * 0.0012) * mix(0.35, 1.0, pool);
          gRipple = vec2(dFdx(wv + rings * 0.7), dFdy(wv + rings * 0.7));
          diffuseColor.rgb = alb;
        }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = monBump(-vViewPosition, normal, gH);')
      // at a low angle a wet floor throws a lamp or the moon back as one huge white smear: hold that down
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(0.42));')
      .replace('#include <opaque_fragment>', /* glsl */ `
        {
          vec3 vdir = normalize(vViewPosition);
          float ndv = clamp(dot(normal, vdir), 0.0, 1.0);
          float fres = 0.028 + 0.972 * pow(1.0 - ndv, 5.0);
          // ripples smear what the water mirrors, mostly toward the eye
          vec2 dn = texture2D(tGrain, vWPos.xz * 0.33 + vec2(uTime * 0.021, uTime * 0.013)).rg - 0.5;
          vec2 muv = vMirror.xy / vMirror.w + vec2(dn.x * 0.005, dn.y * 0.022) * (1.0 - gRough);
          vec3 refl = min(texture2D(tMirror, clamp(muv, 0.001, 0.999)).rgb, vec3(1.5));
          float gloss = clamp(1.0 - gRough * 2.1, 0.0, 1.0);
          outgoingLight += refl * fres * mix(0.2, 0.8, gloss) * uMirrorOn;
        }
        #include <opaque_fragment>`);
  };
  material.customProgramCacheKey = () => 'ground';
  return material;
}

export const SKY_VERT = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0);
  gl_Position = p.xyww;
}`;

export const SKY_FRAG = /* glsl */ `
uniform vec3 uZenith, uHorizon, uGlow, uMoonCol, uMoonDir;
uniform float uMoon, uStars, uTime, uCloud;
uniform sampler2D tMoon;
varying vec3 vDir;
float hash31(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x), mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x), mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.02 + 7.3; a *= 0.5; } return s; }
void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, 0.0, 1.0);
  vec3 col = mix(uHorizon, uZenith, pow(h, 0.38));
  vec2 mdir = normalize(uMoonDir.xz);
  float toward = max(dot(normalize(d.xz + 1e-5), mdir), 0.0);
  col += uGlow * pow(1.0 - h, 7.0) * (0.3 + 0.7 * toward * toward);
  // stars: one in a few hundred cells of the sky holds a point
  vec3 q = d * 300.0;
  vec3 c = floor(q);
  float rnd = hash31(c);
  float tw = 0.6 + 0.4 * sin(uTime * (0.6 + rnd * 2.4) + rnd * 60.0);
  float star = step(0.9962, rnd) * smoothstep(0.42, 0.0, length(fract(q) - 0.5)) * tw;
  col += vec3(0.82, 0.9, 1.0) * star * uStars * smoothstep(0.03, 0.3, d.y) * (0.4 + 1.6 * fract(rnd * 91.7));
  // long thin cloud low in the sky, silvered where it passes the moon
  float ang = acos(clamp(dot(d, uMoonDir), -1.0, 1.0));
  vec3 cp = vec3(d.x, d.y * 6.5, d.z) * 2.6 + vec3(uTime * 0.004, 0.0, uTime * 0.002);
  float cl = smoothstep(0.46, 0.82, fbm(cp)) * smoothstep(0.0, 0.05, d.y) * smoothstep(0.55, 0.12, d.y);
  vec3 cloudCol = uHorizon * 1.35 + uMoonCol * uMoon * (0.03 + 0.2 * exp(-ang * 5.0));
  col = mix(col, cloudCol, cl * uCloud);
  float R = 0.058;
  if (ang < R) {
    vec3 mx = normalize(cross(vec3(0.0, 1.0, 0.0), uMoonDir));
    vec3 my = cross(uMoonDir, mx);
    vec2 p = vec2(dot(d, mx), dot(d, my)) / sin(R);
    float r2 = dot(p, p);
    float z = sqrt(max(1.0 - r2, 0.0));
    vec3 nrm = vec3(p, z);
    vec2 muv = vec2(atan(nrm.x, nrm.z) / 6.2832 + 0.5, asin(clamp(nrm.y, -1.0, 1.0)) / 3.14159 + 0.5);
    vec3 tex = texture2D(tMoon, muv).rgb;
    float limb = smoothstep(1.0, 0.9, sqrt(r2));
    col = mix(col, tex * uMoonCol * (0.95 + 0.75 * z), limb * uMoon);
  }
  col += uMoonCol * uMoon * (0.045 * exp(-ang * 7.0) + 0.12 * exp(-ang * 26.0));
  gl_FragColor = vec4(col, 1.0);
}`;

/** Last touches on the picture before it is shown: darker corners and a little film grain. */
export const FINISH = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVignette: { value: 0.9 }, uGrain: { value: 0.035 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float uTime, uVignette, uGrain; varying vec2 vUv;
    float hash(vec2 p) { p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
    void main() {
      vec2 c = vUv - 0.5;
      float r2 = dot(c, c);
      // a little colour fringing toward the corners, as a lens has
      vec2 off = c * r2 * 0.012;
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      col *= 1.0 - uVignette * smoothstep(0.12, 0.85, r2 * 1.9);
      float n = hash(vUv * vec2(1920.0, 1080.0) + fract(uTime) * 91.7) - 0.5;
      col += n * uGrain * (0.25 + sqrt(max(dot(col, vec3(0.3, 0.6, 0.1)), 0.0)));
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`,
};
