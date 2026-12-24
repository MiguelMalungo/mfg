import * as THREE from 'three';
import { WATER } from './house.js';
import { wet } from './drown.js';

/*
 * The statue's hall (2026-12-23; i13a, i13b): one light, falling through a round opening eleven metres up.
 *
 * The light itself hangs in the air (fx.js walks through it, so columns and people stand before it and in it). Here is
 * what it does to everything round it, with no lamp added (a lamp costs on every pixel of the frame):
 *   hallStone   the lit air as a standing column of light: the inner sides of the columns, the walls, the arches take
 *               it up; and what two hundred years of rain have done to them (runs, lime, cracks, a black foot)
 *   wetFlags    the broken floor under a film of water: the light stands in it as gold shards, broken by every ripple
 *   SHARD       the same mirror image for the open water between the flags (water.js)
 *   makeSky     what is seen up the well: lit cloud going over, not a white disc
 */
const f = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(+v.toFixed(5)));
export const DAY = [1.0, 0.755, 0.41]; // the trailer's: late gold, not noon (measured on i13a, i13b)
/** A: the axis x and z, the foot, the top. B: its radius at the top, how it widens (per metre), how strong, the opening's radius. */
export const day = { A: { value: new THREE.Vector4(0, 0, 0, 1) }, B: { value: new THREE.Vector4(0.62, 0.055, 0, 1) } };
/** { x, z, foot, top, r, widen, k, open }: the same numbers the air is drawn from. */
export const setDay = (s) => {
  day.A.value.set(s.x, s.z, s.foot, s.top);
  day.B.value.set(s.r, s.widen, s.k, s.open);
};

export const SHARD = /* glsl */ `
  uniform vec4 dyA, dyB;
  float dyAt(float y) { return step(y, dyA.w) * (0.20 + exp(-max(dyA.w - y, 0.0) * 0.24)); }
  // the column of light, and the opening over it, mirrored along a ray that leaves the floor
  float dyShard(vec3 P, vec3 R) {
    float rl = max(length(R.xz), 1e-4); vec2 rd = R.xz / rl, o = dyA.xy - P.xz;
    float tc = dot(o, rd), d = o.x * rd.y - o.y * rd.x, y = P.y + R.y / rl * max(tc, 0.0), r = 0.8 * (dyB.x + dyB.y * max(dyA.w - y, 0.0));
    float s = step(0.0, tc) * exp(-d * d / (r * r)) * dyAt(y);
    vec2 h = P.xz + R.xz * (dyA.w - P.y) / max(R.y, 1e-3) - dyA.xy;
    return min(s + 0.8 * smoothstep(dyB.w * 1.2, dyB.w * 0.6, length(h)) * step(0.0, R.y), 0.9) * dyB.z;
  }
`;
const FILL = /* glsl */ `
  float dyFill(vec3 P, vec3 N, float wrap) {
    float e = 0.0;
    for (int i = 0; i < 4; i++) {
      float y = mix(dyA.z + 0.8, dyA.w - 0.7, (float(i) + 0.5) / 4.0);
      vec3 l = vec3(dyA.x, y, dyA.y) - P; float d2 = dot(l, l);
      e += dyAt(y) * max(mix(dot(N, l) * inversesqrt(d2), 1.0, wrap), 0.0) / (d2 + 1.5);
    }
    return e * dyB.z;
  }
  vec3 dyBump(vec3 pos, vec3 n, float h) {
    vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, n), r2 = cross(n, sx);
    float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
    return normalize(abs(det) * n - g);
  }
`;
const COL = `vec3(${DAY.map(f).join(', ')})`;

const patch = (mat, key, { surface, after = '', gain, wrap }) => {
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r);
    Object.assign(sh.uniforms, { dyA: day.A, dyB: day.B, dyD: wet.detail, dyK: wet.k, dyT: wet.time });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDyW;').replace('#include <project_vertex>', '#include <project_vertex>\nvDyW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform sampler2D dyD; uniform float dyK, dyT; varying vec3 vDyW;\n${SHARD}${FILL}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nfloat dyRough = roughnessFactor, dyH = 0.0, dyFilm = 0.0;\n{ ${surface} }\nroughnessFactor = clamp(dyRough, 0.05, 1.0);`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (dyK > 0.0) normal = dyBump(-vViewPosition, normal, dyH);')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>\nif (dyB.z > 0.0) reflectedLight.indirectDiffuse += material.diffuseColor * ${COL} * ${f(gain)} * dyFill(vDyW, inverseTransformDirection(normal, viewMatrix), ${f(wrap)});`)
      .replace('#include <opaque_fragment>', `${after}\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => (prevKey ? prevKey.call(mat) : '') + '-day1-' + key;
  mat.needsUpdate = true;
  return mat;
};

/** Columns, arches, walls. */
export const hallStone = (mat, { gain = 80, wrap = 0.06 } = {}) =>
  patch(mat, `stone${gain}`, {
    gain,
    wrap,
    surface: /* glsl */ `
      vec2 m = vec2(vDyW.x * 0.9 + vDyW.z, vDyW.y);
      vec4 k0 = texture2D(dyD, m / 3.7 + 0.13), k1 = texture2D(dyD, m.yx / 1.05 + 0.4), k2 = texture2D(dyD, m / 0.24);
      float run = texture2D(dyD, vec2(m.x / 0.42, m.y / 9.0)).a, lime = smoothstep(0.50, 0.75, texture2D(dyD, vec2(m.x / 0.95 + 0.5, m.y / 5.0)).a) * smoothstep(0.42, 0.66, k0.a) * smoothstep(0.3, 0.7, k2.a);
      float up = vDyW.y - ${f(WATER)}, foot = smoothstep(1.7, 0.1, up + 1.6 * (k0.a - 0.5)), damp = max(0.85 * smoothstep(0.52, 0.68, run) * smoothstep(0.30, 0.55, k0.a), foot);
      float ph = dot(diffuseColor.rgb, vec3(0.36, 0.5, 0.14)), off = smoothstep(0.52, 0.60, k1.a + 0.35 * (k0.a - 0.5) + 0.12 * (k2.a - 0.5)); // the smooth face gone
      vec3 col = mix(diffuseColor.rgb, vec3(ph) * vec3(1.16, 0.96, 0.70), 0.7) * (0.55 + 0.75 * k1.r) * mix(1.0, 0.62, off) * (1.0 - 0.65 * k1.b);
      col = mix(col, vec3(0.15, 0.135, 0.105) * (0.5 + 0.8 * k2.g), 0.28 * lime) * (1.0 - 0.62 * damp);
      diffuseColor.rgb = mix(diffuseColor.rgb, col, dyK);
      dyRough = mix(dyRough, 0.95 - 0.5 * damp, dyK);
      dyH = dyK * (0.0035 * k1.r + 0.0012 * k2.r - 0.0060 * off - 0.0040 * k1.b) * smoothstep(0.02, 0.004, length(fwidth(m)));`,
  });

/** The floor's flags: worn stone under a film of water that lies in every hollow. */
export const wetFlags = (mat, { gain = 95 } = {}) =>
  patch(mat, 'flags', {
    gain,
    wrap: 0.1,
    surface: /* glsl */ `
      vec2 m = vDyW.xz;
      vec4 k0 = texture2D(dyD, m / 2.9 + 0.13), k1 = texture2D(dyD, m.yx / 0.83 + 0.4), k2 = texture2D(dyD, m / 0.19);
      float top = smoothstep(0.55, 0.9, inverseTransformDirection(normalize(vNormal), viewMatrix).y);
      dyFilm = dyK * top * smoothstep(0.40, 0.56, 0.62 * k0.a + 0.38 * k1.a + 0.10 * (k2.a - 0.5));
      float ph = dot(diffuseColor.rgb, vec3(0.36, 0.5, 0.14)), leaf = smoothstep(0.60, 0.68, k2.a + 0.4 * (k1.a - 0.5));
      vec3 col = mix(diffuseColor.rgb, vec3(ph) * vec3(1.16, 0.96, 0.70), 0.7) * (0.5 + 0.8 * k1.r) * (1.0 - 0.6 * k1.b) * (1.0 - 0.55 * dyFilm);
      col = mix(col, vec3(0.030, 0.023, 0.014), 0.7 * leaf);
      diffuseColor.rgb = mix(diffuseColor.rgb, col, dyK);
      dyRough = mix(dyRough, mix(0.85, 0.14, dyFilm * (1.0 - leaf)), dyK);
      dyH = dyK * (1.0 - 0.8 * dyFilm) * (0.0030 * k1.r + 0.0012 * k2.r - 0.0040 * k1.b);
      dyFilm *= 1.0 - leaf;`,
    after: /* glsl */ `
      if (dyB.z > 0.0 && dyFilm > 0.01) {
        // the film's skin: every hollow and grain under it tilts it a little, so the light breaks into crumbs
        vec2 m = vDyW.xz + dyT * vec2(0.0011, 0.0007), g = (vec2(texture2D(dyD, m / 1.10).a, texture2D(dyD, m / 1.10 + 0.5).a) - 0.5) * 0.9
          + (vec2(texture2D(dyD, m.yx / 0.23, -1.0).a, texture2D(dyD, m.yx / 0.23 + 0.37, -1.0).a) - 0.5) * 1.7;
        vec3 V = normalize(vDyW - cameraPosition), R = reflect(V, normalize(vec3(-g.x, 1.0, -g.y)));
        float F = 0.075 + 0.925 * pow(1.0 - clamp(-V.y, 0.0, 1.0), 5.0);
        float sh = dyShard(vDyW, R) / max(dyB.z, 1e-4);
        outgoingLight += ${COL} * SHARD_K * dyB.z * F * dyFilm * sh * sh * (0.10 + sh);
      }`.replace('SHARD_K', '95.0'),
  });

/** What is seen up the well: cloud, lit from behind, going slowly over. */
export const makeSky = (radius) => {
  const mat = new THREE.ShaderMaterial({
    uniforms: { t: wet.time, d: wet.detail },
    fog: false,
    vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform float t; uniform sampler2D d; varying vec2 q;
      void main() {
        vec2 w = vec2(texture2D(d, q / 6.1 + t * 0.0021, 1.0).a, texture2D(d, q.yx / 5.3 - t * 0.0016, 1.0).a) - 0.5;
        float c = 0.6 * texture2D(d, q / 4.2 + 0.5 * w + vec2(t * 0.0035, 0.0), 1.5).a + 0.4 * texture2D(d, q / 1.7 + 0.8 * w + vec2(t * 0.006, 0.2), 1.5).a;
        float r = length(q) / ${f(radius)};
        gl_FragColor = vec4(${COL} * (0.030 + 0.24 * smoothstep(0.38, 0.64, c)) * (1.0 - 0.45 * r * r), 1.0);
      }`,
  });
  return new THREE.Mesh(new THREE.CircleGeometry(radius, 48), mat);
};
