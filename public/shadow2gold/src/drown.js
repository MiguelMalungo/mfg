import * as THREE from 'three';
import { WATER, ROOM_W, Z_END, RISE, RUN } from './house.js';

/*
 * What water has done under the house (2026-12-23; i14, i15, iflood, i16): the stair and the flooded corridor.
 *
 * candleFill   the light of candles that are not lamps (a lamp costs on every pixel of the frame): up to FILL_N
 *              clusters of flames laid on as light with a fall-off, now with the glint each one leaves on a wet
 *              surface, and the slow bright threads the water throws up on the walls and the ceiling round it
 * drown        what a surface has come to: plaster fallen off the brick of the stair; paper and plaster gone from the
 *              laths, old high-water marks and running damp in the corridor; paint in flakes on the doors
 * makePages    letters nobody will read, afloat: their ink run, their seals gone (only the three to be read are sealed)
 * makeSunkLight  the light under the next letter: it comes up from below, through the moving water
 *
 * Everything is cut from decay.js's tiling noise (`detail`: r grain, g fibre, b cracks, a rough noise) at several sizes
 * and in world metres, so nothing repeats in sight. No picture is loaded.
 */
export const FILL_N = 12;
const f = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(+v.toFixed(5)));
/** Shared by everything here: the time, the noise and the damask (main.js sets them), and k = 0 to see it undone (?noage). */
export const wet = { time: { value: 0 }, detail: { value: null }, damask: { value: null }, k: { value: 0 } };

const WARM = 'vec3(1.0, 0.60, 0.29)';
/* Light through moving water: a net of bright threads (the noise's cracks, out of focus), carried about by two slow drifts. */
const NET = /* glsl */ `
  float dwNet(sampler2D d, vec2 p, float t, float blur) {
    vec2 w = vec2(texture2D(d, p * 0.31 + t * vec2(0.013, 0.008), 2.5).a, texture2D(d, p * 0.29 + vec2(0.37, 0.61) - t * vec2(0.009, 0.014), 2.5).a) - 0.5;
    float n = texture2D(d, p * 0.62 + 0.30 * w, blur).b + 0.45 * texture2D(d, p * 0.53 - 0.34 * w + 0.4, blur).b;
    return smoothstep(0.03, 0.75, n);
  }
`;

/**
 * soft: how near a flame its light still grows (0.1 for a candle by a wall, 0.8 for a whole room's glow); spec: the
 * glints; lap: the threads of light thrown up by the water; rim: light catching the edge of a body.
 */
export const candleFill = (mat, fill, { lowY, highY, key, soft = 0.8, spec = 0, lap = 0, rim = 0, wrap = 0.35 }) => {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r);
    sh.uniforms.cfP = fill.P;
    sh.uniforms.cfN = fill.N;
    sh.uniforms.dwT = wet.time;
    sh.uniforms.dwDetail = wet.detail;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCfW;').replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vec4 cfp = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        cfp = instanceMatrix * cfp;
      #endif
      vCfW = (modelMatrix * cfp).xyz;`,
    );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform vec4 cfP[${FILL_N}]; uniform int cfN; uniform float dwT; uniform sampler2D dwDetail; varying vec3 vCfW;${lap ? NET : ''}`)
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        {
          vec3 cfW = inverseTransformDirection(normal, viewMatrix), cfV = normalize(cameraPosition - vCfW);
          float e = 0.0, s = 0.0, a2 = max(material.roughness * material.roughness * material.roughness * material.roughness, 0.0012);
          for (int i = 0; i < ${FILL_N}; i++) {
            if (i >= cfN) break;
            vec3 l = cfP[i].xyz - vCfW;
            float d2 = dot(l, l); l *= inversesqrt(d2);
            float at = cfP[i].w / (d2 + ${f(soft)}), nl = dot(cfW, l);
            e += at * (${f(wrap)} + ${f(1 - wrap)} * max(nl, 0.0));
            ${spec ? 'float nh = max(dot(cfW, normalize(l + cfV)), 0.0), q = nh * nh * (a2 - 1.0) + 1.0; s += at * smoothstep(0.0, 0.25, nl) * min(a2 / (q * q), 60.0);' : ''}
          }
          float cs = 1.0 - 0.6 * (1.0 - smoothstep(${f(lowY)}, ${f(lowY + 0.6)}, vCfW.y)) - 0.5 * smoothstep(${f(highY - 0.7)}, ${f(highY)}, vCfW.y);
          ${lap
          ? `vec2 lp = abs(cfW.y) > 0.6 ? vCfW.xz : vec2(vCfW.x + vCfW.z, vCfW.y * 0.7);
          e *= 0.86 + ${f(lap)} * dwNet(dwDetail, lp * 0.42, dwT, 3.0) * exp(-max(vCfW.y - ${f(WATER)}, 0.0) * 0.42);`
          : ''}
          reflectedLight.indirectDiffuse += material.diffuseColor * ${WARM} * e * clamp(cs, 0.0, 1.0);
          ${spec ? `reflectedLight.directSpecular += ${WARM} * s * ${f(0.02 * spec)};` : ''}
          ${rim ? `reflectedLight.directSpecular += ${WARM} * e * ${f(rim)} * pow(1.0 - max(dot(cfW, cfV), 0.0), 3.0) * (0.3 + 0.7 * max(cfW.y, 0.0));` : ''}
        }`,
      );
  };
  mat.customProgramCacheKey = () => 'st2g-fill2-' + key;
  mat.needsUpdate = true;
  return mat;
};

const PARS = /* glsl */ `
  uniform sampler2D dwDamask; uniform float dwK; uniform vec2 dwOff;
  varying vec3 vDwL;
  vec3 dwBump(vec3 pos, vec3 n, float h) {
    vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, n), r2 = cross(n, sx);
    float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
    return normalize(abs(det) * n - g);
  }
  float dwCut(float v, float soft) { float w = fwidth(v) * 0.75 + soft; return smoothstep(0.5 - w, 0.5 + w, v); }
  // laths behind fallen plaster, seen a finger's depth in: they slide as you move
  vec4 dwLath(vec2 m, vec2 slide) {
    vec2 q = m - slide; float ly = q.y / 0.043 + 0.25 * texture2D(dwDetail, vec2(q.x / 2.6, floor(q.y / 0.043) * 0.137)).a;
    float strip = smoothstep(0.06, 0.16, fract(ly)) * smoothstep(0.86, 0.76, fract(ly));
    return vec4(vec3(0.105, 0.078, 0.048) * (0.45 + 0.9 * texture2D(dwDetail, vec2(q.x / 1.9, q.y / 0.12)).g) * (0.6 + 0.8 * texture2D(dwDetail, vec2(floor(ly) * 0.173, 0.4)).a) * strip, strip);
  }
  float dwLum(vec3 c) { return dot(c, vec3(0.36, 0.5, 0.14)); }
`;

/* Each may change diffuseColor, dwRough, dwH (relief, metres), dwFlat (how much of the photograph's own relief goes). */
export const SURFACE = {
  /*
   * The stair (i14). Left: plaster above a timber that runs down with the steps, brick below it. Right: most of the
   * plaster is off. Water runs down both, the foot is black with damp, and over each candle its smoke has climbed.
   */
  stair: /* glsl */ `
    float right = step(0.0, vCfW.x);
    vec2 m = vec2(vCfW.z + right * 31.7, vCfW.y);
    float hs = vCfW.y - min(0.0, ${f(RISE / RUN)} * (vCfW.z - ${f(Z_END - 1)}) - ${f(RISE / 2)});
    vec4 k00 = texture2D(dwDetail, m / 5.3 + 0.13), k0 = texture2D(dwDetail, m.yx / 2.3 + 0.2), k1 = texture2D(dwDetail, m / 0.92), k2 = texture2D(dwDetail, m.yx / 0.21 + 0.37);
    float big = 0.55 * k00.a + 0.45 * k0.a, rag = (k1.a - 0.5) * 0.34 + (k2.a - 0.5) * 0.12;
    float keep = big - 0.5 + mix(0.30 * smoothstep(0.90, 1.12, hs) - 0.17, 0.12 * smoothstep(0.6, 2.2, hs) - 0.055, right);
    float fP = 0.5 + 2.6 * keep + rag;
    float pl = dwCut(fP, 0.01), lip = smoothstep(0.60, 0.51, fP) * pl, under = (1.0 - pl) * smoothstep(0.34, 0.5, fP);
    float thin = pl * smoothstep(0.62, 0.40, k0.a + 0.35 * (k1.a - 0.5)); // the finishing coat gone, the rough one under it
    float run = texture2D(dwDetail, vec2(m.x / 0.50, m.y / 7.0)).a, wetR = 0.8 * smoothstep(0.54, 0.70, run) * smoothstep(0.42, 0.62, k0.a);
    float foot = smoothstep(0.62, 0.02, hs + 0.7 * (k1.a - 0.5));
    float ph = dwLum(diffuseColor.rgb);
    vec3 brick = mix(diffuseColor.rgb, vec3(ph) * vec3(1.22, 0.94, 0.64), 0.7) * (0.50 + 0.85 * k1.g);
    vec3 pla = vec3(0.074, 0.059, 0.039) * (0.30 + 0.95 * k1.r + 0.35 * (k2.r - 0.5)) * (1.0 - 0.50 * k1.b * step(0.5, k0.g)) * mix(1.0, 0.58, thin);
    pla *= 0.55 + 0.9 * smoothstep(0.30, 0.70, k0.a);
    float soot = 0.0;
    for (int i = 0; i < ${FILL_N}; i++) { if (i >= cfN) break; vec3 d = vCfW - cfP[i].xyz; if (abs(d.x) < 0.42) soot += exp(-pow(d.z / (0.05 + 0.15 * max(d.y, 0.0)), 2.0)) * smoothstep(0.02, 0.22, d.y) * smoothstep(1.25, 0.25, d.y); }
    vec3 col = mix(brick, pla, pl) * (1.0 - 0.62 * under) * (1.0 + 0.55 * lip);
    float damp = max(0.72 * wetR, 0.85 * foot);
    col *= 1.0 - 0.66 * damp; col *= 1.0 - 0.72 * min(soot, 1.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dwK);
    dwRough = mix(dwRough, mix(0.92, 0.30, max(wetR, 0.8 * foot)), dwK);
    dwFlat = pl * 0.92 * dwK;
    dwH = dwK * (0.013 * pl + pl * (0.0040 * k1.r + 0.0012 * k2.r - 0.0012 * k1.b * step(0.5, k0.g) - 0.0025 * thin) + (1.0 - pl) * 0.0020 * k2.r);
  `,
  /* The flooded corridor's paper: the house's own, drowned. Old high-water marks; above the water a black shining band. */
  wall: /* glsl */ `
    bool endW = abs(vCfW.x) < ${f(ROOM_W / 2 - 0.05)};
    vec2 m = vec2(endW ? vCfW.x + 40.0 : vCfW.z + (vCfW.x > 0.0 ? 17.3 : 0.0), vCfW.y);
    float up = vCfW.y - ${f(WATER)};
    vec4 k00 = texture2D(dwDetail, m / 6.1 + 0.41), k0 = texture2D(dwDetail, m.yx / 2.6 + 0.7), k1 = texture2D(dwDetail, m / 0.92), k2 = texture2D(dwDetail, m.yx / 0.21 + 0.37), k3 = texture2D(dwDetail, m / 3.4 + 0.9);
    float rag = (k1.a - 0.5) * 0.24 + (k2.a - 0.5) * 0.09, big = 0.55 * k00.a + 0.45 * k0.a;
    float fT = 0.5 + 2.3 * (big - 0.565 + 0.115 * smoothstep(1.5, 0.3, up) + 0.07 * smoothstep(2.3, 3.4, up)) + rag * 0.8;
    float fL = 0.5 + 2.1 * (k3.a - 0.535) + 0.9 * (min(fT, 0.9) - 0.80) + rag * 0.8;
    float torn = dwCut(fT, 0.004), gone = dwCut(fL, 0.006) * torn;
    float lift = smoothstep(0.452, 0.497, fT) * (1.0 - torn), under = torn * (1.0 - smoothstep(0.5, 0.54, fT));
    float wob = 0.10 * (k0.a - 0.5) + 0.03 * (k1.a - 0.5), run = texture2D(dwDetail, vec2(m.x / 0.62, m.y / 8.0)).a;
    float wetR = smoothstep(0.52, 0.68, run) * smoothstep(0.42, 0.60, k00.a + 0.1 * smoothstep(1.5, 3.4, up));
    // high-water marks: under each line the wall is darker, and the line itself is a pale rim of salt
    float mk = 0.0, salt = 0.0;
    for (int i = 0; i < 3; i++) { float y0 = i == 0 ? 0.36 : i == 1 ? 0.71 : 1.24; float d = up - y0 - wob * (1.0 + float(i) * 0.6); mk += 0.20 * smoothstep(0.02, -0.02, d); salt += smoothstep(0.022, 0.0, abs(d)) * (0.5 + 0.8 * k1.a) * (1.0 - 0.25 * float(i)); }
    float sog = smoothstep(0.20, 0.06, up + wob * 1.6); // the soaked band just over the water
    float mould = smoothstep(0.56, 0.70, texture2D(dwDetail, m / 1.9 + 0.25).a) * (0.35 + 0.65 * smoothstep(2.2, 0.3, up));
    vec4 dm = texture2D(dwDamask, m / vec2(0.53, 0.7155));
    float ph = dwLum(diffuseColor.rgb), fade = 0.35 + 0.45 * smoothstep(0.3, 0.7, k1.g);
    vec3 paper = mix(diffuseColor.rgb, vec3(ph) * vec3(1.10, 0.97, 0.70), 0.65) * (0.70 + 0.45 * k1.g) * mix(vec3(1.0), vec3(1.42, 1.32, 1.12), dm.r * fade);
    paper = mix(paper, vec3(ph) * vec3(1.9, 1.7, 1.3), lift * 0.8);
    vec3 pla = vec3(0.105, 0.087, 0.059) * (0.38 + 0.95 * k1.r + 0.2 * (k2.r - 0.5)) * (1.0 - 0.6 * k1.b) * (0.62 + 0.7 * smoothstep(0.3, 0.7, k0.a));
    vec3 toEye = normalize(cameraPosition - vCfW); vec3 nn = endW ? vec3(0.0, 0.0, vCfW.z > cameraPosition.z ? -1.0 : 1.0) : vec3(vCfW.x < 0.0 ? 1.0 : -1.0, 0.0, 0.0);
    vec4 lath = dwLath(m, (endW ? toEye.xy : toEye.zy) / max(dot(toEye, nn), 0.18) * 0.022);
    vec3 col = mix(mix(paper, pla, torn), lath.rgb * 0.8, gone);
    col *= 1.0 - 0.6 * under * (1.0 - gone);
    col *= 1.0 - min(mk, 0.6); col *= 1.0 - 0.55 * wetR; col *= 1.0 - 0.6 * mould;
    col += vec3(0.026, 0.023, 0.017) * salt * (1.0 - gone) * (1.0 - sog);
    col *= 1.0 - 0.72 * sog;
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dwK);
    dwRough = mix(dwRough, mix(mix(0.84, 0.95, torn), 0.26, max(sog, 0.75 * wetR)), dwK);
    dwFlat = torn * dwK;
    dwH = dwK * (torn * (0.0040 * k1.r + 0.0012 * k2.r - 0.0020 * k1.b) + 0.0055 * lift - 0.0045 * torn - 0.016 * gone * (1.0 - 0.55 * lath.a) + 0.0008 * dm.r * (1.0 - torn) + 0.003 * k0.r);
  `,
  /* Its ceiling: distemper in flakes, brown rings where the water came through, laths. */
  ceil: /* glsl */ `
    vec2 m = vCfW.zx;
    vec4 k00 = texture2D(dwDetail, m / 5.7 + 0.3), k0 = texture2D(dwDetail, m.yx / 2.4 + 0.1), k1 = texture2D(dwDetail, m / 1.05), k2 = texture2D(dwDetail, m.yx / 0.24 + 0.37);
    float rag = (k1.a - 0.5) * 0.24 + (k2.a - 0.5) * 0.10, big = 0.5 * k00.a + 0.5 * k0.a;
    float fT = 0.5 + 2.4 * (big - 0.535) + rag, fL = 0.5 + 2.2 * (texture2D(dwDetail, m / 3.1 + 0.6).a - 0.56) + 0.9 * (min(fT, 0.9) - 0.82) + rag * 0.7;
    float torn = dwCut(fT, 0.004), gone = dwCut(fL, 0.006) * torn, lift = smoothstep(0.458, 0.497, fT) * (1.0 - torn);
    float bl = 0.6 * k00.a + 0.4 * k0.a, ring = smoothstep(0.020, 0.0, abs(bl - 0.50)) + 0.8 * smoothstep(0.013, 0.0, abs(bl - 0.545)) + 0.5 * smoothstep(0.010, 0.0, abs(bl - 0.58));
    float ph = dwLum(diffuseColor.rgb);
    vec3 paint = mix(diffuseColor.rgb, vec3(ph) * vec3(1.12, 0.95, 0.66), 0.7) * (0.6 + 0.6 * k1.g) * (1.0 - 0.45 * ring) * (1.0 + 0.6 * lift);
    vec3 pla = vec3(0.090, 0.075, 0.052) * (0.4 + 0.9 * k1.r) * (1.0 - 0.6 * k1.b);
    vec4 lath = dwLath(m, vec2(0.0));
    vec3 col = mix(mix(paint, pla, torn), lath.rgb * 0.55, gone) * (1.0 - 0.5 * torn * (1.0 - smoothstep(0.5, 0.54, fT)));
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dwK);
    dwRough = mix(dwRough, 0.9 - 0.45 * smoothstep(0.52, 0.60, bl), dwK);
    dwFlat = 0.8 * dwK;
    dwH = dwK * (0.0030 * k1.r + 0.0050 * lift - 0.0042 * torn - 0.013 * gone * (1.0 - 0.5 * lath.a) - 0.0025 * k1.b);
  `,
  /* Panelling, frames and doors: no red left in the wood; paint in flakes; soaked at the water, a line of scum over it. */
  wood: /* glsl */ `
    vec2 m = vec2(vCfW.x + vCfW.z, vCfW.y);
    #ifdef DW_LOCAL
      m = vDwL.xy + dwOff; // (a door that swings keeps its paint)
    #endif
    float up = vCfW.y - ${f(WATER)};
    vec4 k0 = texture2D(dwDetail, m * vec2(1.25, 0.55) + 0.2), k1 = texture2D(dwDetail, m / 0.78), k2 = texture2D(dwDetail, m.yx / 0.17 + 0.37), gr = texture2D(dwDetail, vec2(m.x / 0.16, m.y / 2.4));
    float ph = dwLum(diffuseColor.rgb), wob = 0.10 * (k0.a - 0.5) + 0.05 * (k1.a - 0.5);
    float fP = 0.5 + 1.5 * (0.55 * k0.a + 0.45 * k1.a - PAINT) + 0.34 * (k2.a - 0.5) + 0.42 * (gr.a - 0.5) - 0.30 * smoothstep(0.75, 0.15, up);
    float paint = mix(0.25, 1.0, dwCut(fP, 0.03)), lift = smoothstep(0.60, 0.51, fP) * paint;
    vec3 bare = vec3(0.066, 0.050, 0.033) * (0.45 + 0.9 * gr.g + 0.35 * (k2.g - 0.5)) * (0.7 + 1.6 * ph);
    vec3 col = mix(bare, PAINTCOL * (0.55 + 0.7 * k1.g) * (1.0 - 0.45 * k2.b) * (1.0 + 0.35 * lift), paint);
    float sog = smoothstep(0.42, 0.10, up + wob * 1.8), scum = smoothstep(0.018, 0.0, abs(up - 0.075 - 0.4 * wob)) * (0.4 + 0.9 * k2.a);
    float run = smoothstep(0.52, 0.70, texture2D(dwDetail, vec2(m.x / 0.33, m.y / 5.0)).a);
    col *= 1.0 - 0.70 * sog; col *= 1.0 - 0.38 * run; col = mix(col, vec3(0.050, 0.047, 0.032), scum * 0.7);
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dwK);
    dwRough = mix(dwRough, mix(mix(0.80, 0.66, paint), 0.28, max(sog, 0.6 * run)), dwK);
    dwFlat = 0.35 * dwK;
    #ifndef FLAT_SHADED
      vec3 pX = dFdx(vViewPosition), pY = dFdy(vViewPosition), vN = normalize(vNormal);
      float bow = -(dot(dFdx(vN), pX) + dot(dFdy(vN), pY)) / max(dot(pX, pX) + dot(pY, pY), 1e-8);
      float rub = smoothstep(10.0, 70.0, bow) * (0.35 + 0.9 * k1.a), hollow = smoothstep(-8.0, -60.0, bow);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.145, 0.108, 0.064) * (0.6 + 0.6 * k2.g), dwK * rub * 0.6) * (1.0 - 0.6 * dwK * hollow);
    #endif
    dwH = dwK * smoothstep(0.014, 0.003, length(fwidth(m))) * (0.0011 * paint + 0.0006 * lift + 0.0009 * gr.g + 0.0004 * k2.g);
  `,
  /* Treads and stones: worn pale in the middle, black and wet at the sides, wax and grit. */
  tread: /* glsl */ `
    vec2 m = vec2(vCfW.x + 9.0, vCfW.z + vCfW.y * 0.7);
    vec4 k0 = texture2D(dwDetail, m / 1.9), k1 = texture2D(dwDetail, m / 0.71 + 0.3), k2 = texture2D(dwDetail, m.yx / 0.16 + 0.37);
    float ph = dwLum(diffuseColor.rgb), side = smoothstep(0.22, 0.60, abs(vCfW.x) + 0.35 * (k1.a - 0.5)), wetF = smoothstep(0.47, 0.60, k0.a + 0.10 * side);
    vec3 col = mix(diffuseColor.rgb, vec3(ph) * vec3(1.20, 0.95, 0.66), 0.7) * (0.45 + 0.85 * k1.r) * (1.0 - 0.45 * side) * (1.0 - 0.45 * wetF) * (1.0 - 0.5 * k1.b);
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dwK);
    dwRough = mix(dwRough, mix(0.85, 0.16, wetF), dwK);
    dwFlat = 0.6 * wetF * dwK;
    dwH = dwK * (0.0022 * k1.r + 0.0010 * k2.r - 0.0030 * k1.b) * (1.0 - 0.7 * wetF);
  `,
};

/** After candleFill (it reads the place it hands down). paint: how much old paint is left on wood, and its colour. */
export const drown = (mat, kind, { paint = 0.52, colour = [0.115, 0.1, 0.07], local = false, off = [0, 0], pars = '', uniforms = {} } = {}) => {
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  const uOff = { value: new THREE.Vector2(...off) };
  const body = SURFACE[kind].replace('PAINTCOL', `vec3(${colour.map(f).join(', ')})`).replace('PAINT)', `${f(paint)})`);
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r);
    Object.assign(sh.uniforms, { dwDamask: wet.damask, dwK: wet.k, dwOff: uOff }, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDwL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDwL = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + (local ? '#define DW_LOCAL\n' : ''))
      // (the pars go after candleFill's own, which declare the noise they read)
      .replace('varying vec3 vCfW;', 'varying vec3 vCfW;\n' + PARS + pars + '\n')
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nfloat dwRough = roughnessFactor, dwH = 0.0, dwFlat = 0.0;\nif (dwK > 0.0) {${body}}\nroughnessFactor = clamp(dwRough, 0.04, 1.0);`)
      .replace('#include <normal_fragment_maps>', 'vec3 dwSmooth = normal;\n#include <normal_fragment_maps>\nnormal = normalize(mix(normal, dwSmooth, dwFlat));\nif (dwK > 0.0) normal = dwBump(-vViewPosition, normal, dwH);');
  };
  mat.customProgramCacheKey = () => (prevKey ? prevKey.call(mat) : '') + `-drown1-${kind}${local ? 'L' : ''}${f(paint)}${colour}`;
  mat.needsUpdate = true;
  return mat;
};

/* ── light and paper on the water ── */
const SWELL = /* glsl */ `
  float dwSwell(vec2 p, float t) { return 0.010 * sin(2.3 * dot(vec2(0.86, 0.51), p) - 1.1 * t) + 0.006 * sin(3.7 * dot(vec2(-0.39, 0.92), p) - 1.6 * t + 1.3) + 0.003 * sin(6.1 * dot(vec2(0.97, -0.24), p) - 2.3 * t + 4.1); }
`;

/** The next letter's light, coming up through the water: gold, in slow threads, soft to nothing. `k` 0..1. */
export const makeSunkLight = () => {
  const u = { t: wet.time, d: wet.detail, k: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, transparent: true, depthWrite: false, fog: false, toneMapped: false,
    // (added to the picture; its alpha is left alone: the haze reads a mark there)
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    vertexShader: 'varying vec2 q; varying vec3 w; void main() { q = position.xy; vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: /* glsl */ `
      uniform sampler2D d; uniform float t, k; varying vec2 q; varying vec3 w;
      ${NET}
      void main() {
        vec2 p = w.xz;
        float a = texture2D(d, p * 0.31 + t * vec2(0.014, 0.009), 2.2).a;
        float r = length(q + 0.5 * (a - 0.5)) / 1.25, thr = dwNet(d, p, t * 1.6, 1.6);
        float g = exp(-r * r * 5.5) * smoothstep(1.0, 0.7, r);
        gl_FragColor = vec4(vec3(1.0, 0.56, 0.20) * g * (0.045 + 0.170 * thr) * k, 1.0);
      }`,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), mat);
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = 2;
  return { mesh: m, u };
};

/* Four soaked papers on one picture: two pages of writing run in the wet, an envelope's face, an envelope's back torn open. */
const pageTexture = () => {
  const N = 1024, c = document.createElement('canvas');
  c.width = c.height = N;
  const x = c.getContext('2d');
  let s = 4711;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const word = (px, py, w, h) => {
    // a word in a sloping hand: loops up and down along the line
    x.beginPath();
    x.moveTo(px, py);
    for (let q = 0; q < w; q += h * (0.32 + R() * 0.3)) {
      const tall = R() < 0.24 ? 1.9 : R() < 0.12 ? -1.3 : 0.75;
      x.bezierCurveTo(px + q + h * 0.1, py - h * tall, px + q + h * 0.45, py - h * tall, px + q + h * 0.22, py + h * 0.1);
    }
    x.stroke();
  };
  for (let v = 0; v < 4; v++) {
    const ox = (v % 2) * 512, oy = Math.floor(v / 2) * 512, W = 512, H = 512;
    x.save();
    x.beginPath();
    // a soft, eaten outline
    for (let k = 0; k <= 72; k++) {
      const a = k / 72, side = Math.floor(a * 4) % 4, q = (a * 4) % 1, w = 10 + R() * 9;
      const pt = side === 0 ? [w + q * (W - 2 * w), w] : side === 1 ? [W - w, w + q * (H - 2 * w)] : side === 2 ? [W - w - q * (W - 2 * w), H - w] : [w, H - w - q * (H - 2 * w)];
      k ? x.lineTo(ox + pt[0], oy + pt[1]) : x.moveTo(ox + pt[0], oy + pt[1]);
    }
    x.closePath();
    x.clip();
    const g = x.createRadialGradient(ox + 256, oy + 240, 60, ox + 256, oy + 256, 380);
    g.addColorStop(0, ['#b9a47a', '#ad986d', '#a58d62', '#a08960'][v]);
    g.addColorStop(0.65, '#8f7a52');
    g.addColorStop(1, '#4c3b24');
    x.fillStyle = g;
    x.fillRect(ox, oy, W, H);
    for (let i = 0; i < 1500; i++) ((x.fillStyle = `rgba(${60 + R() * 60},${44 + R() * 44},${22 + R() * 24},${R() * 0.09})`), x.fillRect(ox + R() * W, oy + R() * H, 1 + R() * 6, 1 + R() * 2));
    x.lineCap = 'round';
    if (v < 2) {
      for (let l = 0; l < 13; l++) {
        const py = oy + 62 + l * 32 + R() * 4;
        let px = ox + 44 + R() * 14;
        while (px < ox + 440 - R() * 60) {
          const w = 18 + R() * 62;
          x.strokeStyle = `rgba(26,17,9,${0.32 + R() * 0.42})`;
          x.lineWidth = 1.5 + R() * 1.6;
          word(px, py, w, 11);
          px += w + 13 + R() * 8;
        }
      }
      // the ink has run
      for (let i = 0; i < 26; i++) {
        const cx = ox + R() * W, cy = oy + R() * H, r = 14 + R() * 58, q = x.createRadialGradient(cx, cy, 0, cx, cy, r);
        q.addColorStop(0, `rgba(30,20,12,${0.10 + R() * 0.16})`);
        q.addColorStop(1, 'rgba(30,20,12,0)');
        x.fillStyle = q;
        x.fillRect(cx - r, cy - r, 2 * r, 2 * r);
      }
    } else {
      x.strokeStyle = 'rgba(40,27,14,0.55)';
      x.lineWidth = 3;
      if (v === 2) {
        for (let l = 0; l < 3; l++) ((x.strokeStyle = 'rgba(26,17,9,0.6)'), (x.lineWidth = 2.6), word(ox + 130 + l * 34, oy + 230 + l * 62, 190 - l * 30, 20));
        x.strokeRect(ox + 392, oy + 52, 64, 78); // where a stamp was
      } else {
        x.beginPath();
        x.moveTo(ox + 14, oy + 14);
        x.lineTo(ox + 256, oy + 290);
        x.lineTo(ox + 498, oy + 14);
        x.moveTo(ox + 14, oy + 498);
        x.lineTo(ox + 200, oy + 240);
        x.moveTo(ox + 498, oy + 498);
        x.lineTo(ox + 312, oy + 240);
        x.stroke();
        // the seal is gone: a ring of old red on the paper
        x.strokeStyle = 'rgba(110,34,20,0.30)';
        x.lineWidth = 6;
        x.beginPath();
        x.arc(ox + 256, oy + 286, 24, 0.4, 4.6);
        x.stroke();
      }
    }
    for (let i = 0; i < 5; i++) {
      const cx = ox + R() * W, cy = oy + R() * H, r = 50 + R() * 150, q = x.createRadialGradient(cx, cy, r * 0.6, cx, cy, r);
      q.addColorStop(0, 'rgba(50,32,14,0.10)');
      q.addColorStop(0.9, 'rgba(50,32,14,0.30)');
      q.addColorStop(1, 'rgba(50,32,14,0)');
      x.fillStyle = q;
      x.fillRect(ox, oy, W, H);
    }
    x.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/** Pages afloat between z0 and z1 (n of them), clear of `keep` ([{x, z}], the letters to be read). They ride the swell. */
export const makePages = ({ n, z0, z1, keep, fill, halfWidth }) => {
  const geo = new THREE.PlaneGeometry(0.25, 0.25, 12, 12);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ map: pageTexture(), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.55, color: new THREE.Color(0.42, 0.38, 0.31) });
  candleFill(mat, fill, { lowY: -100, highY: 100, key: 'pages', soft: 0.12, spec: 1.6 });
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nattribute vec4 aPage; uniform float dwT;\n${SWELL}`)
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = (uv + aPage.xy) * 0.5;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          // limp: it lies on the swell, and a corner or two stand up out of the water
          vec2 at = (instanceMatrix * vec4(position, 1.0)).xz; float sd = aPage.z * 40.0;
          transformed.y += dwSwell(at, dwT) + 0.004 * sin(position.x * 31.0 + sd) * sin(position.z * 27.0 + sd * 1.7) + aPage.w * pow(max(0.0, dot(position.xz, vec2(cos(sd), sin(sd))) / 0.17), 3.0) * 0.03;
        }`,
      )
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{ float sd = aPage.z * 40.0; objectNormal = normalize(objectNormal + vec3(-0.12 * cos(position.x * 31.0 + sd) * sin(position.z * 27.0 + sd * 1.7), 0.0, -0.10 * sin(position.x * 31.0 + sd) * cos(position.z * 27.0 + sd * 1.7))); }');
  };
  mat.customProgramCacheKey = () => 'st2g-pages1';
  const mesh = new THREE.InstancedMesh(geo, mat, n);
  const at = new Float32Array(n * 4), m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3();
  let s = 90210;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const spots = [];
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 30; k++) {
      p.set((R() * 2 - 1) * halfWidth, WATER + 0.006, z0 + (z1 - z0) * Math.pow(R(), 0.85));
      if (keep.every((o) => Math.hypot(o.x - p.x, o.z - p.z) > 0.62) && spots.every((o) => Math.hypot(o.x - p.x, o.z - p.z) > 0.30)) break;
    }
    spots.push(p.clone());
    const v = Math.floor(R() * 4), big = 0.85 + R() * 0.5;
    q.setFromAxisAngle(up, R() * Math.PI * 2);
    mesh.setMatrixAt(i, m4.compose(p, q, sc.set(big, 1, big * (v < 2 ? 1.25 : 0.68))));
    at.set([v % 2, 1 - Math.floor(v / 2), R(), R() < 0.5 ? 0 : R()], i * 4);
  }
  geo.setAttribute('aPage', new THREE.InstancedBufferAttribute(at, 4));
  mesh.frustumCulled = false;
  mesh.receiveShadow = true;
  return mesh;
};
