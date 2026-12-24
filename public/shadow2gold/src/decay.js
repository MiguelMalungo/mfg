import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { W, H, Z_BACK, Z_END, WAINSCOT, CHANDELIERS, MASK_SCONCES } from './house.js';

/*
 * What time has done to the house (2026-12-23), painted by the graphics card once, at load.
 *
 * Each long surface of the corridor (left wall, right wall, ceiling, floor) gets its own picture, fifty metres of it
 * unwrapped in metres, so nothing repeats: paper torn off the plaster, plaster fallen off the laths, water run down
 * from the cornice, soot over the flames, damp at the foot, dust along the skirting, the scrape of the sack. The
 * pictures hold smooth fields, not finished edges; the materials cut the edges themselves with fine tiling noise
 * (`detail`), so a tear is sharp from 48 metres and from ten centimetres.
 *
 *   A (per surface)   r height of the soft relief   g torn (0.5 is the edge)   b fallen through (0.5 is the edge)   a stain
 *   B (per surface)   rg slope of the relief        b wet or polished          a soot, dirt and shadow
 *   u = (z - Z_END) / L along the corridor; v = y / H on a wall, (x + W/2) / W on the floor and ceiling
 *
 *   detail (tiling)   r plaster grain   g paper fibre   b hairline cracks (1 on the crack)   a rough noise for the edges
 *   damask (tiling)   r the printed pattern   g its fine lines   (one repeat is ROLL metres wide)
 */
const L = Z_BACK - Z_END;
export const ROLL = 0.53; // the width of a roll of paper: seams, and the pattern's repeat
const f = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));

const NOISE = /* glsl */ `
  precision highp float; precision highp int;
  float hash(ivec2 p) { uvec2 q = 1103515245u * ((uvec2(p) >> 1u) ^ (uvec2(p).yx)); uint n = 1103515245u * ((q.x) ^ (q.y >> 3u)); return float(n >> 8u) / 16777215.0; }
  float vn(vec2 p) { ivec2 i = ivec2(floor(p)); vec2 w = fract(p); w = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
    return mix(mix(hash(i), hash(i + ivec2(1, 0)), w.x), mix(hash(i + ivec2(0, 1)), hash(i + ivec2(1, 1)), w.x), w.y); }
  float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * vn(p); p = mat2(1.62, 1.18, -1.18, 1.62) * p + 17.3; a *= 0.5; } return s / 0.984; }
  float fbm3(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { s += a * vn(p); p = mat2(1.62, 1.18, -1.18, 1.62) * p + 17.3; a *= 0.5; } return s / 0.875; }
  // the same, tiling with period q
  float hashT(ivec2 p, int q) { return hash(((p % q) + q) % q + 7919); }
  float vnT(vec2 p, int q) { ivec2 i = ivec2(floor(p)); vec2 w = fract(p); w = w * w * (3.0 - 2.0 * w);
    return mix(mix(hashT(i, q), hashT(i + ivec2(1, 0), q), w.x), mix(hashT(i + ivec2(0, 1), q), hashT(i + ivec2(1, 1), q), w.x), w.y); }
  float fbmT(vec2 uv, int q, int oct) { float s = 0.0, a = 0.5, n = 0.0; for (int i = 0; i < 8; i++) { if (i >= oct) break; s += a * vnT(uv * float(q), q); n += a; a *= 0.5; q *= 2; } return s / n; }
  // distance to the nearest edge between cells, tiling
  float cracksT(vec2 uv, int q, float wob) {
    vec2 p = uv * float(q) + wob * (vec2(fbmT(uv, q * 2, 4), fbmT(uv + 0.37, q * 2, 4)) - 0.5);
    ivec2 n = ivec2(floor(p)); vec2 fr = fract(p); vec2 mg, mr; float md = 8.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { ivec2 g = ivec2(i, j); vec2 o = vec2(hashT(n + g, q), hashT(n + g + 31, q)); vec2 r = vec2(g) + o - fr; float d = dot(r, r); if (d < md) { md = d; mr = r; mg = vec2(g); } }
    md = 8.0;
    for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) { ivec2 g = ivec2(mg) + ivec2(i, j); vec2 o = vec2(hashT(n + g, q), hashT(n + g + 31, q)); vec2 r = vec2(g) + o - fr; if (dot(mr - r, mr - r) > 1e-5) md = min(md, dot(0.5 * (mr + r), normalize(r - mr))); }
    return md; }
`;

/* ── the pictures ── */
const listOf = (a) => a.map((v) => f(v)).join(', ');
const FIELD = {
  /*
   * A wall: s metres along the corridor from its far end, y up. `side` is -1 on the left, 1 on the right.
   * The paper went first where the water came in: from the cornice down, along the seams between the rolls.
   */
  wall: /* glsl */ `
    float z = s + ${f(Z_END)};
    vec2 p = vec2(s + (side > 0.0 ? 83.0 : 0.0), y);
    // trouble comes in places, with whole stretches left between; the hall of masks is kept calmer
    float place = smoothstep(0.42, 0.72, vn(vec2(p.x * 0.31, side * 3.0 + 9.0)) * 0.75 + 0.25 * vn(vec2(p.x * 0.9, 4.0)));
    float hall = smoothstep(1.4, 0.0, max(z - -13.0, -19.1 - z));
    place *= 1.0 - 0.72 * hall;
    vec2 q = p + 0.35 * (vec2(fbm3(p * 1.7), fbm3(p * 1.7 + 41.0)) - 0.5);
    float seam = abs(fract(p.x / ${f(ROLL)}) - 0.5) * 2.0; // 1 on a seam
    float body = fbm(vec2(q.x * 1.55, q.y * 0.8));
    float high = smoothstep(1.3, 3.3, y);
    torn = 0.5 + 1.5 * (body - 0.665 + 0.17 * place + 0.10 * high * place + 0.05 * pow(seam, 6.0) * (0.4 + place));
    // a few small nicks everywhere
    torn = max(torn, 0.5 + 1.3 * (fbm(p * vec2(5.5, 3.5) + 9.0) - 0.775));
    // where the paper is long gone the plaster has come away from the laths
    fallen = 0.5 + 1.7 * (fbm(q * vec2(1.9, 1.7) + 23.0) - 0.60) * step(0.5, torn) + 0.9 * (min(torn, 0.85) - 0.80);
    // water: long runs from the cornice, each ending in a tide mark, and blotches with a brown edge
    float run = fbm(vec2(p.x * 5.0, y * 0.22 + 3.0));
    float reach = 0.5 + 2.6 * vn(vec2(p.x * 0.8, 17.0)) * (0.35 + 0.65 * place);
    float wetRun = smoothstep(0.50, 0.74, run) * smoothstep(${f(H)} - reach, ${f(H)} - reach * 0.35, y);
    float blot = fbm(p * vec2(0.8, 1.05) + 61.0);
    float ring = smoothstep(0.022, 0.0, abs(blot - 0.60)) + 0.7 * smoothstep(0.016, 0.0, abs(blot - 0.665));
    stain = clamp(0.75 * wetRun + 0.35 * smoothstep(0.52, 0.72, blot) + 0.55 * ring * smoothstep(0.40, 0.62, vn(p * 1.3 + 5.0)) + 0.25 * place * high, 0.0, 1.0);
    // damp climbing from the chair rail
    stain = max(stain, 0.55 * smoothstep(0.55, 0.0, y - ${f(WAINSCOT)} - 0.5 * fbm3(vec2(p.x * 2.2, 8.0))) * step(${f(WAINSCOT)}, y));
    // soot: a plume above every flame that stands by this wall
    float soot = 0.0;
    ${MASK_SCONCES.map((z) => `if (side > 0.0) { vec2 d = vec2((z - ${f(z)}) / (0.16 + 0.16 * max(0.0, y - 1.9)), y - 2.0); soot += exp(-d.x * d.x) * smoothstep(0.0, 0.35, d.y) * smoothstep(1.7, 0.4, d.y); }`).join('\n    ')}
    if (side < 0.0) { vec2 d = vec2((z + 1.6) / (0.24 + 0.2 * max(0.0, y - 1.1)), y - 1.15); soot += 0.9 * exp(-d.x * d.x) * smoothstep(0.0, 0.4, d.y) * smoothstep(2.4, 0.5, d.y); }
    // a grey ghost where a picture used to hang: cleaner paper, a line of dust round it
    float ghost = 0.0;
    vec4 G[4]; G[0] = vec4(-10.6, 2.02, 0.34, 0.44); G[1] = vec4(-22.7, 1.98, 0.5, 0.36); G[2] = vec4(-29.3, 2.05, 0.3, 0.38); G[3] = vec4(-37.2, 2.0, 0.42, 0.52);
    for (int i = 0; i < 4; i++) { if ((i % 2 == 0) != (side > 0.0)) continue; vec2 d = abs(vec2(z, y) - G[i].xy) - G[i].zw; float e = max(d.x, d.y); ghost = max(ghost, smoothstep(0.004, -0.004, e)); soot += 0.35 * smoothstep(0.03, 0.0, abs(e - 0.012)); }
    stain *= 1.0 - 0.8 * ghost;
    dark = clamp(soot + 0.4 * smoothstep(0.55, 0.0, ${f(H)} - y) * fbm3(p * 2.0) + 0.10 * (1.0 - ghost), 0.0, 1.0);
    shine = clamp(0.8 * wetRun * place + 0.25 * ring, 0.0, 1.0);
    // the plaster under it all was never flat, and the paper has let go of it in blisters
    float blister = smoothstep(0.60, 0.72, fbm(p * vec2(2.6, 1.5) + 71.0)) * (0.3 + 0.7 * place);
    height = 0.012 * fbm3(p * 0.9) + 0.006 * blister + 0.0025 * smoothstep(0.965, 1.0, seam);
    // the panelling below the rail: scuffed at the foot, rubbed pale by hands along the top
    if (y < ${f(WAINSCOT)}) { torn = 0.0; fallen = 0.0; stain = clamp(0.8 * smoothstep(0.5, 0.05, y + 0.25 * fbm3(p * 3.0)) + 0.5 * smoothstep(0.55, 0.75, fbm(p * vec2(3.0, 0.7) + 5.0)), 0.0, 1.0); shine = smoothstep(0.35, 0.7, fbm(p * vec2(1.2, 2.2) + 33.0)); dark = 0.5 * fbm3(p * 1.4); height = 0.004 * fbm3(p * 1.5); }
  `,
  /*
   * The ceiling: a stucco border down both sides, a rose over each chandelier; it has cracked, let water through and
   * flaked, and each chandelier has smoked a black round over itself. y runs across, 0 to W.
   */
  ceil: /* glsl */ `
    float z = s + ${f(Z_END)}, x = y - ${f(W / 2)}, ax = abs(x);
    vec2 p = vec2(s, y);
    float h = 0.0;
    // the border: two raised lines, and between them a running wave of leaves
    float b1 = ax - 1.12, b2 = ax - 0.84;
    h += 0.016 * exp(-b1 * b1 * 5200.0) + 0.010 * exp(-(b1 + 0.035) * (b1 + 0.035) * 9000.0) + 0.012 * exp(-b2 * b2 * 7000.0);
    { float t = s * 3.6; float c = 0.98 + 0.055 * sin(t); float vine = exp(-pow((ax - c) * 95.0, 2.0)); float k = floor(t / 3.14159); float lt = fract(t / 3.14159) - 0.5; float sg = mod(k, 2.0) * 2.0 - 1.0;
      vec2 lf = vec2(lt * 0.87, (ax - 0.98 + sg * 0.022)); lf = mat2(0.86, 0.5, -0.5, 0.86) * lf; float leaf = 1.0 - length(lf * vec2(9.0, 27.0)); h += 0.010 * vine + 0.013 * smoothstep(0.0, 0.7, leaf) * (0.7 + 0.3 * cos(lf.x * 60.0)); }
    // the panels between: a thin frame every 3.2 m
    float cell = 3.2; float cz = abs(fract((z + 9.0) / cell + 0.5) - 0.5) * cell; vec2 fr = vec2(cell * 0.5 - cz - 0.20, 0.62 - ax); float e = min(fr.x, fr.y); float corner = length(max(vec2(0.16) - fr, 0.0)); e = min(e, 0.16 - corner);
    h += 0.009 * exp(-pow((e - 0.02) * 95.0, 2.0)) + 0.006 * exp(-pow((e - 0.055) * 130.0, 2.0));
    float soot = 0.0;
    ${CHANDELIERS.map((z) => `{ vec2 d = vec2(z - ${f(z)}, x); float r = length(d), a = atan(d.y, d.x); if (r < 0.72) { h *= smoothstep(0.60, 0.72, r); float pet = pow(abs(cos(a * 8.0)), 0.6); h += 0.022 * smoothstep(0.16, 0.10, r) + 0.020 * exp(-pow((r - 0.20) * 42.0, 2.0)) + 0.018 * pet * smoothstep(0.24, 0.30, r) * smoothstep(0.50, 0.36, r) * (0.6 + 0.4 * cos((r - 0.3) * 40.0)) + 0.015 * exp(-pow((r - 0.555) * 60.0, 2.0)) + 0.009 * exp(-pow((r - 0.61) * 80.0, 2.0)) * (0.5 + 0.5 * cos(a * 48.0)); } soot += 0.95 * exp(-r * r * 0.9) * (0.65 + 0.5 * fbm3(d * 3.0 + 7.0)) + 0.25 * exp(-r * 0.75); }`).join('\n    ')}
    float place = smoothstep(0.45, 0.7, vn(vec2(s * 0.33, 2.0)) * 0.7 + 0.3 * vn(vec2(s, y) * 0.8));
    vec2 q = p + 0.3 * (vec2(fbm3(p * 1.9), fbm3(p * 1.9 + 41.0)) - 0.5);
    // paint let go in flakes; further in, the plaster is down and the laths show
    torn = 0.5 + 1.5 * (fbm(q * 1.35 + 5.0) - 0.625 + 0.15 * place + 0.05 * smoothstep(1.2, 1.7, ax));
    fallen = 0.5 + 1.6 * (fbm(q * 1.5 + 77.0) - 0.62) * step(0.5, torn) + 0.9 * (min(torn, 0.88) - 0.83);
    float blot = fbm(p * 0.85 + 11.0), ring = smoothstep(0.02, 0.0, abs(blot - 0.58)) + smoothstep(0.014, 0.0, abs(blot - 0.64)) + 0.6 * smoothstep(0.012, 0.0, abs(blot - 0.69));
    stain = clamp(0.45 * smoothstep(0.5, 0.7, blot) + 0.6 * ring * smoothstep(0.35, 0.6, vn(p * 1.1)), 0.0, 1.0);
    shine = 0.5 * smoothstep(0.62, 0.75, blot);
    dark = clamp(soot + 0.55 * smoothstep(1.15, 1.7, ax), 0.0, 1.0);
    height = h * (1.0 - smoothstep(0.5, 0.56, torn) * 0.6) + 0.012 * fbm3(p * 0.7) + 0.004 * fbm3(p * 5.0);
  `,
  /* The floor: polished by feet down the middle, dust and grit toward the walls, water stood in places, the sack's scrape. */
  floor: /* glsl */ `
    float z = s + ${f(Z_END)}, x = y - ${f(W / 2)}, ax = abs(x);
    vec2 p = vec2(s, y);
    float edge = smoothstep(0.75, 1.62, ax + 0.35 * (fbm(p * 1.8) - 0.5));
    float grit = smoothstep(0.44, 0.72, fbm(p * vec2(2.2, 2.6) + 3.0));
    // torn: dust and fallen grit lying (0.5 is its edge); fallen: standing water
    torn = 0.5 + 0.9 * (edge * 0.95 + 0.35 * grit - 0.78);
    float hall = smoothstep(2.4, 0.0, max(z - -12.4, -19.7 - z));
    float pool = fbm(p * vec2(0.62, 1.0) + 19.0) + 0.09 * hall - 0.10 * smoothstep(1.1, 1.6, ax);
    fallen = 0.5 + 1.7 * (pool - 0.655);
    // worn: the boards' polish has gone in patches, and is brightest where people walk
    float walk = exp(-pow(x / 0.62, 2.0)) * (0.55 + 0.6 * fbm3(p * vec2(0.5, 1.6)));
    shine = clamp(walk * 0.85 + 0.6 * hall * (1.0 - edge) + smoothstep(0.05, 0.0, 0.5 - fallen) , 0.0, 1.0);
    // where something heavy was dragged, from under the back wall to where the sack stands
    float path = -0.35 + 0.16 * sin(z * 0.42) + 0.07 * sin(z * 1.3), dx = x - path;
    float drag = smoothstep(0.36, 0.26, abs(dx)) * step(-29.9, z);
    float lines = smoothstep(0.52, 0.86, vn(vec2(dx * 46.0, z * 0.9))) * 0.75 + smoothstep(0.62, 0.9, vn(vec2(dx * 120.0, z * 0.5 + 9.0))) * 0.5;
    stain = clamp(drag * lines * (0.55 + 0.45 * vn(vec2(z * 1.7, 2.0))) + 0.25 * drag, 0.0, 1.0);
    dark = clamp(0.75 * edge + 0.45 * smoothstep(0.52, 0.7, fbm(p * 1.1 + 47.0)), 0.0, 1.0);
    height = 0.006 * fbm3(p * 1.2) + 0.0035 * smoothstep(0.5, 0.75, torn) * fbm3(p * 24.0);
  `,
};

const VS = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
const fieldFS = (body, second, span, side) => /* glsl */ `
  ${NOISE}
  varying vec2 vUv;
  void field(vec2 m, out float height, out float torn, out float fallen, out float stain, out float shine, out float dark) {
    float s = m.x, y = m.y, side = ${f(side)};
    height = torn = fallen = stain = shine = dark = 0.0;
    ${body}
  }
  void main() {
    vec2 m = vUv * vec2(${f(L)}, ${f(span)});
    float h, t, l, s, w, d;
    field(m, h, t, l, s, w, d);
    ${second
    ? `float hx, hy, a1, a2, a3, a4, a5; const float E = 0.006;
       field(m + vec2(E, 0.0), hx, a1, a2, a3, a4, a5); field(m + vec2(0.0, E), hy, a1, a2, a3, a4, a5);
       gl_FragColor = vec4(clamp((vec2(hx, hy) - h) / E * 0.7 + 0.5, 0.0, 1.0), w, d);`
    : `gl_FragColor = vec4(clamp(h * 20.0, 0.0, 1.0), clamp(t, 0.0, 1.0), clamp(l, 0.0, 1.0), s);`}
  }`;

const DETAIL = /* glsl */ `
  ${NOISE}
  varying vec2 vUv;
  void main() {
    float grain = 0.6 * fbmT(vUv, 14, 6) + 0.4 * fbmT(vUv + 0.31, 90, 3);
    float fibre = 0.5 * fbmT(vUv * vec2(1.0, 1.0) + 0.13, 120, 2) + 0.5 * fbmT(vUv, 40, 4);
    float c1 = cracksT(vUv, 5, 1.1), c2 = cracksT(vUv + 0.41, 13, 1.0);
    float on = smoothstep(0.35, 0.65, fbmT(vUv + 0.7, 4, 3));
    float crack = max(smoothstep(0.022, 0.004, c1), 0.7 * on * smoothstep(0.035, 0.008, c2));
    gl_FragColor = vec4(grain, fibre, crack, fbmT(vUv + 0.57, 9, 7));
  }`;

/* A damask: an ogee lattice of leafy bands with a palmette in every eye; printed, so flat, but it takes the light another way. */
const DAMASK = /* glsl */ `
  varying vec2 vUv;
  vec2 turn(vec2 p, float a) { float s = sin(a), k = cos(a); return vec2(k * p.x - s * p.y, s * p.x + k * p.y); } // so a leaf at angle a (from up, toward +x) stands on the y axis
  // a leaf from c, at angle a: len long, wid to each side, notched along its edge, with a slit down the middle
  float leaf(vec2 p, vec2 c, float a, float len, float wid, float bend) {
    p = turn(p - c, a); p.x += bend * p.y * p.y;
    float t = p.y / len; if (t < 0.0 || t > 1.0) return 0.05 + length(vec2(p.x, p.y - clamp(p.y, 0.0, len)));
    float w = wid * pow(sin(3.14159 * pow(t, 0.72)), 0.8) * (0.80 + 0.20 * abs(sin(t * 15.7)));
    return max(abs(p.x) - w, 0.0022 * smoothstep(0.92, 0.5, t) - abs(p.x));
  }
  float dotAt(vec2 p, vec2 c, float r) { return length(p - c) - r; }
  float motif(vec2 p) { // about 0.62 tall, mirrored about x = 0
    p.x = abs(p.x);
    float d = 1.0;
    // the fan: seven tall petals, the middle one highest
    for (int i = 0; i < 4; i++) { float a = float(i) * 0.40; d = min(d, leaf(p, vec2(0.006 * float(i), -0.015), a, 0.285 - 0.030 * float(i) - 0.008 * float(i * i), 0.036 - 0.002 * float(i), 0.9 * float(i) * 0.5)); }
    d = min(d, dotAt(p, vec2(0.0, 0.305), 0.014));
    d = min(d, dotAt(p, vec2(0.118, 0.215), 0.010));
    // the cup it stands in, and leaves falling back from it
    d = min(d, abs(dotAt(vec2(p.x, p.y * 1.5), vec2(0.0, -0.075), 0.052)) - 0.011);
    d = min(d, leaf(p, vec2(0.030, -0.055), 1.95, 0.175, 0.034, -2.2));
    d = min(d, leaf(p, vec2(0.012, -0.090), 2.62, 0.170, 0.030, 1.6));
    d = min(d, leaf(p, vec2(0.0, -0.100), 3.14159, 0.215, 0.022, 0.0));
    return d;
  }
  float ogee(vec2 p) { // the lattice: two waves crossing, as a band with leaves growing off it
    float w = 0.25 + 0.215 * cos(p.y * 6.28318), sl = 0.215 * 6.28318 * sin(p.y * 6.28318), k = 1.0 / sqrt(1.0 + sl * sl);
    float x = (abs(p.x) - w) * k, along = p.y * 9.0;
    float grow = pow(abs(sin(along * 3.14159)), 0.7);
    float band = abs(x) - 0.006;
    float leaves = max(abs(x) - 0.030 * grow * (0.75 + 0.25 * abs(sin(along * 15.7))), 0.011 - abs(x));
    return min(band, leaves);
  }
  void main() {
    // one repeat: a whole cell and its half-drop twin
    vec2 p = fract(vUv + vec2(0.5)) - 0.5;
    vec2 q = fract(vUv) - 0.5;
    float d = min(min(motif(p), motif(q)), ogee(p));
    float ink = smoothstep(0.0028, -0.0028, d);
    // engraved lines inside the shapes
    float lines = smoothstep(0.25, 0.75, 0.5 + 0.5 * sin(d * 620.0)) * ink;
    gl_FragColor = vec4(ink, lines, 0.0, 1.0);
  }`;

/* ── painting ── */
export const paintDecay = (renderer, { lite = false } = {}) => {
  const most = renderer.capabilities.maxTextureSize, aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const big = Math.min(lite ? 4096 : 8192, most);
  const target = (w, h, tile) => {
    const rt = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    rt.texture.wrapS = rt.texture.wrapT = tile ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    rt.texture.anisotropy = aniso;
    return rt;
  };
  const jobs = [];
  const paint = (rt, fragmentShader) => (jobs.push([rt, fragmentShader]), rt.texture);
  const h = big / 16;
  const out = {
    wallL: [paint(target(big, h), fieldFS(FIELD.wall, false, H, -1)), paint(target(big / 2, h / 2), fieldFS(FIELD.wall, true, H, -1))],
    wallR: [paint(target(big, h), fieldFS(FIELD.wall, false, H, 1)), paint(target(big / 2, h / 2), fieldFS(FIELD.wall, true, H, 1))],
    ceil: [paint(target(big / 2, h / 2), fieldFS(FIELD.ceil, false, W, 0)), paint(target(big, h), fieldFS(FIELD.ceil, true, W, 0))],
    floor: [paint(target(big / 2, h), fieldFS(FIELD.floor, false, W, 0)), paint(target(big / 2, h / 2), fieldFS(FIELD.floor, true, W, 0))],
    detail: paint(target(lite ? 512 : 1024, lite ? 512 : 1024, true), DETAIL),
    damask: paint(target(lite ? 512 : 1024, lite ? 512 : 1024, true), DAMASK),
  };
  const run = () => {
    const was = renderer.getRenderTarget(), auto = renderer.autoClear;
    renderer.autoClear = false;
    for (const [rt, fragmentShader] of jobs) {
      const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, depthTest: false, depthWrite: false });
      const q = new FullScreenQuad(m);
      renderer.setRenderTarget(rt);
      q.render(renderer);
      m.dispose();
      q.dispose();
    }
    renderer.setRenderTarget(was);
    renderer.autoClear = auto;
  };
  run();
  // a phone may take the graphics away while the game is in the background: paint again when it gives them back
  renderer.domElement.addEventListener('webglcontextrestored', () => setTimeout(run, 0));

  /** Where paper is torn (for hanging strips and rubble): reads a small copy of a wall's field. Returns torn(z, y) 0..1. */
  const reader = (key, w = 1024, hh = 72) => {
    const small = new THREE.WebGLRenderTarget(w, hh, { depthBuffer: false });
    const src = jobs.find(([rt]) => rt.texture === out[key][0])[1];
    const m = new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: src, depthTest: false, depthWrite: false }), q = new FullScreenQuad(m);
    const was = renderer.getRenderTarget();
    renderer.setRenderTarget(small);
    q.render(renderer);
    const px = new Uint8Array(w * hh * 4);
    renderer.readRenderTargetPixels(small, 0, 0, w, hh, px);
    renderer.setRenderTarget(was);
    small.dispose(), m.dispose(), q.dispose();
    const span = key.startsWith('wall') ? H : W;
    return (z, y, ch = 1) => {
      const i = Math.min(w - 1, Math.max(0, Math.floor(((z - Z_END) / L) * w))), j = Math.min(hh - 1, Math.max(0, Math.floor((y / span) * hh)));
      return px[(j * w + i) * 4 + ch] / 255;
    };
  };
  return { ...out, reader, run };
};

/* ── the materials ── */
const PARS = /* glsl */ `
  #define DC_WET
  uniform sampler2D dcA0, dcB0, dcA1, dcB1, dcDetail, dcDamask; uniform float dcK;
  varying vec3 vDcW;
  // the slope of a height given in metres, turned into a bend of the normal (as three's bump maps do it)
  vec3 dcBump(vec3 pos, vec3 n, float h) {
    vec3 sx = dFdx(pos), sy = dFdy(pos), r1 = cross(sy, n), r2 = cross(n, sx);
    float det = dot(sx, r1); vec3 g = sign(det) * (dFdx(h) * r1 + dFdy(h) * r2);
    return normalize(abs(det) * n - g);
  }
  float dcCut(float v, float soft) { float w = fwidth(v) * 0.75 + soft; return smoothstep(0.5 - w, 0.5 + w, v); }
  bool dcIn() { return vDcW.z > ${f(Z_END - 0.02)} && vDcW.z < ${f(Z_BACK + 0.05)} && vDcW.y > -0.06 && vDcW.y < ${f(H + 0.05)}; }
`;

/* What goes after the maps are read, for each kind of surface. It may change diffuseColor, dcRough, dcH (relief, metres) and dcN (a bend, world space). */
const SURFACE = {
  wall: /* glsl */ `
    bool endWall = abs(vDcW.x) < ${f(W / 2 - 0.03)};
    float al = endWall ? vDcW.x + ${f(W / 2 + 21)} : vDcW.z - ${f(Z_END)};
    vec2 m = vec2(al, vDcW.y), duv = m / vec2(${f(L)}, ${f(H)});
    bool left = endWall ? vDcW.z < -20.0 : vDcW.x < 0.0;
    vec4 A = left ? texture2D(dcA0, duv) : texture2D(dcA1, duv), B = left ? texture2D(dcB0, duv) : texture2D(dcB1, duv);
    float px = length(fwidth(m));
    vec4 k1 = texture2D(dcDetail, m / 0.92), k2 = texture2D(dcDetail, m.yx / 0.21 + 0.37);
    vec4 dm = texture2D(dcDamask, m / vec2(${f(ROLL)}, ${f(ROLL * 1.35)}));
    float rag = (k1.a - 0.5) * 0.16 + (k2.a - 0.5) * 0.07;
    float fT = A.g + rag, fL = A.b + rag * 0.9 + (k1.b * 0.05);
    float torn = dcCut(fT, 0.004), gone = dcCut(fL, 0.006) * torn;
    float lift = smoothstep(0.455, 0.497, fT) * (1.0 - torn); // the paper's edge has curled away from the wall: its pale back shows
    float under = torn * (1.0 - smoothstep(0.5, 0.535, fT)); // and it throws a shadow on what is behind it
    float near = smoothstep(0.02, 0.004, px);
    vec3 photo = diffuseColor.rgb;
    float ph = dot(photo, vec3(0.3, 0.55, 0.15));
    // the paper: a green-gone-brown ground, the damask a shade paler, faded where the light used to fall
    float fade = 0.55 + 0.45 * smoothstep(0.3, 0.7, k1.g + 0.3 * (B.a - 0.3));
    vec3 paper = mix(photo, vec3(ph) * vec3(1.06, 0.98, 0.74), 0.55) * (0.80 + 0.30 * k1.g);
    paper *= mix(vec3(1.0), vec3(1.55, 1.44, 1.18), dm.r * fade * (0.75 + 0.25 * dm.g));
    paper *= mix(vec3(1.0), vec3(0.46, 0.36, 0.24), A.a);
    paper = mix(paper, ph * vec3(1.9, 1.72, 1.36), lift * 0.75);
    vec3 plaster = vec3(0.235, 0.205, 0.155) * (0.55 + 0.75 * k1.r + 0.18 * (k2.r - 0.5)) * mix(vec3(1.0), vec3(0.5, 0.42, 0.32), A.a);
    float crack = max(k1.b, 0.0);
    plaster *= 1.0 - 0.72 * crack;
    // the laths, seen a finger's depth behind the plaster: they slide as you move
    vec3 toEye = normalize(cameraPosition - vDcW); vec3 nn = endWall ? vec3(0.0, 0.0, vDcW.z < -20.0 ? 1.0 : -1.0) : vec3(vDcW.x < 0.0 ? 1.0 : -1.0, 0.0, 0.0);
    float inn = max(dot(toEye, nn), 0.18); vec2 sl = (endWall ? toEye.xy : toEye.zy) / inn * 0.022;
    vec2 lm = m - sl; float ly = lm.y / 0.043 + 0.25 * texture2D(dcDetail, vec2(lm.x / 2.6, floor(lm.y / 0.043) * 0.137)).a; float strip = smoothstep(0.06, 0.16, fract(ly)) * smoothstep(0.86, 0.76, fract(ly));
    float lg = texture2D(dcDetail, vec2(lm.x / 1.9, lm.y / 0.12)).g;
    vec3 lath = vec3(0.105, 0.078, 0.048) * (0.45 + 0.9 * lg) * (0.6 + 0.8 * texture2D(dcDetail, vec2(floor(ly) * 0.173, 0.4)).a) * strip;
    float deep = gone * smoothstep(0.5, 0.60, fL);
    vec3 col = mix(paper, plaster, torn);
    col = mix(col, lath * (0.35 + 0.65 * deep), gone);
    col *= 1.0 - 0.62 * under * (1.0 - gone);
    col *= mix(vec3(1.0), vec3(0.16, 0.14, 0.12), B.a * 0.85);
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dcK);
    dcRough = mix(dcRough, mix(mix(0.80 - 0.22 * dm.r * fade, 0.96, torn), 0.9, gone), dcK);
    dcRough = mix(dcRough, 0.34, B.b * (1.0 - gone) * 0.8 * dcK);
    dcFlat = max(torn, 0.0) * dcK; // the photograph's own relief belongs to the paper
    dcH = near * dcK * (0.0011 * dm.r * (1.0 - torn) + 0.0010 * k2.g * (1.0 - torn) + torn * (0.0042 * k1.r + 0.0012 * k2.r - 0.0030 * crack)) + dcK * (0.0055 * lift - 0.0045 * torn - 0.016 * gone * (1.0 - 0.55 * strip));
    vec2 sw = (B.rg - 0.5) / 0.7;
    dcN = -(endWall ? vec3(sw.x, sw.y, 0.0) : vec3(0.0, sw.y, sw.x)) * 1.5 * dcK * (1.0 - gone);
  `,
  ceil: /* glsl */ `
    vec2 m = vec2(vDcW.z - ${f(Z_END)}, vDcW.x + ${f(W / 2)}), duv = m / vec2(${f(L)}, ${f(W)});
    vec4 A = texture2D(dcA0, duv), B = texture2D(dcB0, duv);
    vec4 k1 = texture2D(dcDetail, m / 1.05), k2 = texture2D(dcDetail, m.yx / 0.24 + 0.37);
    float rag = (k1.a - 0.5) * 0.17 + (k2.a - 0.5) * 0.08;
    float fT = A.g + rag, fL = A.b + rag * 0.9;
    float torn = dcCut(fT, 0.004), gone = dcCut(fL, 0.006) * torn, lift = smoothstep(0.462, 0.497, fT) * (1.0 - torn);
    float ph = dot(diffuseColor.rgb, vec3(0.3, 0.55, 0.15));
    vec3 paint = vec3(0.150, 0.132, 0.098) * (0.7 + 0.5 * k1.g) * (0.55 + 2.2 * ph) * mix(vec3(1.0), vec3(0.45, 0.33, 0.20), A.a);
    paint *= 1.0 + 0.5 * lift; paint *= 1.0 - 0.6 * k1.b * smoothstep(0.42, 0.6, k1.a);
    vec3 plaster = vec3(0.100, 0.084, 0.060) * (0.5 + 0.8 * k1.r) * (1.0 - 0.6 * k1.b);
    float ly = m.y / 0.045; float strip = smoothstep(0.06, 0.2, fract(ly)) * smoothstep(0.86, 0.72, fract(ly));
    vec3 lath = vec3(0.075, 0.055, 0.034) * (0.4 + 0.9 * texture2D(dcDetail, vec2(m.x / 1.9, m.y / 0.12)).g) * strip;
    vec3 col = mix(mix(paint, plaster, torn), lath, gone);
    col *= 1.0 - 0.5 * torn * (1.0 - smoothstep(0.5, 0.53, fT));
    col *= mix(vec3(1.0), vec3(0.10, 0.09, 0.08), B.a * 0.9);
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dcK);
    dcRough = mix(dcRough, mix(0.86, 0.45, B.b), dcK);
    dcFlat = 0.75 * dcK;
    dcH = dcK * (0.0030 * k1.r + 0.0045 * lift - 0.0040 * torn - 0.013 * gone * (1.0 - 0.5 * strip) - 0.0025 * k1.b);
    vec2 sw = (B.rg - 0.5) / 0.7;
    dcN = vec3(-sw.y, 0.0, -sw.x) * 1.7 * dcK * (1.0 - gone);
  `,
  /* The panelling, doors and mouldings: black-brown varnish, crazed and gone dull in patches, dust on every ledge. */
  wood: /* glsl */ `
    bool across = abs(vDcW.x) < ${f(W / 2 - 0.12)};
    vec2 m = vec2(across ? vDcW.x + 23.0 : vDcW.z - ${f(Z_END)}, vDcW.y), duv = m / vec2(${f(L)}, ${f(H)});
    vec4 A = vDcW.x < 0.0 ? texture2D(dcA0, duv) : texture2D(dcA1, duv), B = vDcW.x < 0.0 ? texture2D(dcB0, duv) : texture2D(dcB1, duv);
    vec4 k1 = texture2D(dcDetail, m / 0.78), k2 = texture2D(dcDetail, m.yx / 0.17 + 0.37);
    float low = step(vDcW.y, ${f(WAINSCOT)});
    float st = A.a * low, sh = mix(0.5, B.b, low);
    float ph = dot(diffuseColor.rgb, vec3(0.42, 0.45, 0.13));
    vec3 wd = mix(vec3(ph) * vec3(1.34, 0.92, 0.56), diffuseColor.rgb, 0.16) * 0.52;
    // the varnish has gone at the foot and in patches, and the bare wood is grey under it
    float bare = smoothstep(0.52, 0.66, st * 0.75 + 0.55 * (k1.a - 0.25) + 0.12 * (k2.a - 0.5));
    wd = mix(wd, vec3(ph) * vec3(0.98, 0.84, 0.64) * 0.62 * (0.6 + 0.7 * k2.g), bare * 0.8);
    wd *= 0.62 + 0.62 * k1.g; wd *= 1.0 - 0.45 * k2.b * (1.0 - bare);
    // dust lies on whatever faces up
    vec3 fN = normalize(cross(dFdx(vDcW), dFdy(vDcW))); if (dot(fN, cameraPosition - vDcW) < 0.0) fN = -fN;
    float dust = smoothstep(0.45, 0.85, fN.y) * (0.55 + 0.6 * k1.a);
    wd = mix(wd, vec3(0.115, 0.100, 0.075) * (0.7 + 0.5 * k2.r), dust * 0.75);
    diffuseColor.rgb = mix(diffuseColor.rgb, wd, dcK);
    dcRough = mix(dcRough, clamp(0.50 - 0.24 * sh + 0.34 * bare + 0.22 * (k1.a - 0.4) + 0.5 * dust, 0.14, 1.0), dcK);
    float px = length(fwidth(m));
    #ifndef FLAT_SHADED
      // how the surface turns: rounded edges are rubbed to a dull gold, hollows keep the dirt
      vec3 pX = dFdx(vViewPosition), pY = dFdy(vViewPosition), vN = normalize(vNormal);
      float bow = -(dot(dFdx(vN), pX) + dot(dFdy(vN), pY)) / max(dot(pX, pX) + dot(pY, pY), 1e-8);
      float rub = smoothstep(10.0, 70.0, bow) * (0.35 + 0.9 * k1.a), hollow = smoothstep(-8.0, -60.0, bow);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.200, 0.135, 0.062) * (0.6 + 0.6 * k2.g), dcK * rub * 0.75) * (1.0 - 0.6 * dcK * hollow);
      dcRough = mix(dcRough, 0.34, dcK * rub * 0.7);
    #endif
    dcH = dcK * smoothstep(0.012, 0.003, px) * (-0.0007 * k2.b * (1.0 - bare) + 0.0006 * k2.g + 0.0008 * bare * k1.r);
    float up = vDcW.y - ${f(H)};
    if (up > -0.27) {
      // the cornice: small blocks along the step, leaves standing in the cove; the gilding has mostly gone
      float seen = smoothstep(0.016, 0.004, px);
      float dent = smoothstep(0.10, 0.16, abs(fract(m.x / 0.052) - 0.5)) * step(-0.2325, up) * step(up, -0.199);
      float v = clamp((up + 0.200) / 0.170, 0.0, 1.0), a = m.x / 0.118, u1 = fract(a) - 0.5, u2 = fract(a + 0.5) - 0.5;
      float inCove = step(-0.198, up) * step(up, -0.026);
      float w1 = 0.43 * pow(sin(3.14159 * pow(v * 0.97 + 0.02, 0.75)), 0.6) * (0.80 + 0.20 * abs(sin(v * 15.7)));
      float l1 = clamp(1.0 - pow(abs(u1) / max(w1, 0.02), 2.0), 0.0, 1.0);
      float w2 = 0.20 * smoothstep(0.30, 0.62, v) * smoothstep(1.02, 0.86, v), l2 = clamp(1.0 - pow(abs(u2) / max(w2, 0.02), 2.0), 0.0, 1.0) * step(0.3, v);
      float vein = 0.5 + 0.5 * cos((v * 7.0 - abs(u1) * 7.0) * 6.28318), rib = exp(-pow(u1 / 0.035, 2.0));
      float carve = inCove * max(sqrt(l1) * (0.62 + 0.20 * vein + 0.30 * rib), 0.55 * sqrt(l2));
      float bead = step(up, -0.2325) * sqrt(max(0.0, 1.0 - pow((fract(m.x / 0.026) - 0.5) * 2.2, 2.0)));
      float high = max(max(carve, dent * 0.9), bead * 0.8);
      float lost = smoothstep(0.42, 0.62, k1.a + 0.25 * (k2.a - 0.5));
      vec3 gilt = vec3(0.260, 0.170, 0.066) * (0.55 + 0.7 * k2.g);
      vec3 col = mix(vec3(0.028, 0.021, 0.013), mix(gilt, vec3(0.085, 0.066, 0.042), lost), smoothstep(0.25, 0.85, high));
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.075, 0.055, 0.032), col, 0.35 + 0.65 * seen), dcK * 0.95);
      dcRough = mix(dcRough, mix(0.52, 0.85, max(lost, 1.0 - high)), dcK);
      dcH += dcK * seen * (0.011 * carve + 0.008 * dent + 0.006 * bead);
    }
  `,
  floor: /* glsl */ `
    vec2 m = vec2(vDcW.z - ${f(Z_END)}, vDcW.x + ${f(W / 2)}), duv = m / vec2(${f(L)}, ${f(W)});
    vec4 A = texture2D(dcA0, duv), B = texture2D(dcB0, duv);
    vec4 k1 = texture2D(dcDetail, m / 0.83), k2 = texture2D(dcDetail, m.yx / 0.19 + 0.37);
    float dust = smoothstep(0.38, 0.62, A.g + (k1.a - 0.5) * 0.45 + (k2.a - 0.5) * 0.22);
    float wet = smoothstep(0.455, 0.575, A.b + (k1.a - 0.5) * 0.10) * (1.0 - 0.5 * dust);
    dcWet = smoothstep(0.415, 0.475, A.b + (k1.a - 0.5) * 0.10);
    float damp = smoothstep(0.34, 0.50, A.b + (k1.a - 0.5) * 0.16);
    float ph = dot(diffuseColor.rgb, vec3(0.42, 0.45, 0.13));
    // the red has gone out of the boards: brown-black, gold only where the light slides over them
    vec3 fl = mix(vec3(ph) * vec3(1.20, 0.94, 0.62), diffuseColor.rgb, 0.18) * (0.66 + 0.5 * k1.g) * (1.0 - 0.55 * B.a);
    fl *= 1.0 - 0.62 * damp;
    fl = mix(fl, vec3(0.120, 0.104, 0.078) * (0.45 + 0.8 * k2.r), dust * 0.62);
    fl = mix(fl, vec3(ph) * vec3(1.75, 1.45, 1.05), A.a * 0.55 * (0.5 + 0.7 * k2.g));
    diffuseColor.rgb = mix(diffuseColor.rgb, fl, dcK);
    dcRough = mix(dcRough, clamp(dcRough * (1.02 - 0.42 * B.b) + 0.45 * dust + 0.16 * A.a, 0.05, 1.0), dcK);
    dcRough = mix(dcRough, 0.07, wet * dcK);
    dcFlat = max(wet, dust * 0.6) * dcK;
    dcH = dcK * (0.0016 * dust * k2.r + 0.0008 * A.a * k2.g) * (1.0 - wet);
    vec2 sw = (B.rg - 0.5) / 0.7;
    dcN = vec3(-sw.y, 0.0, -sw.x) * 0.8 * dcK * (1.0 - wet);
  `,
};

/** Lets a corridor material read what was painted for it. Call after every other patch of the material. */
export const ageMaterial = (mat, kind, painted, u) => {
  const pick = { wall: ['wallL', 'wallR'], wood: ['wallL', 'wallR'], ceil: ['ceil', 'ceil'], floor: ['floor', 'floor'] }[kind];
  const uniforms = { dcA0: { value: painted[pick[0]][0] }, dcB0: { value: painted[pick[0]][1] }, dcA1: { value: painted[pick[1]][0] }, dcB1: { value: painted[pick[1]][1] }, dcDetail: { value: painted.detail }, dcDamask: { value: painted.damask }, dcK: u };
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    prev?.call(mat, sh, r);
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vDcW;').replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      vec4 dcP = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        dcP = instanceMatrix * dcP;
      #endif
      vDcW = (modelMatrix * dcP).xyz;`,
    );
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + PARS)
      // the relief of the photograph is flattened where its surface is gone
      .replace('#include <normal_fragment_maps>', `vec3 dcSmooth = normal;\n#include <normal_fragment_maps>\nnormal = normalize(mix(normal, dcSmooth, dcFlat));\nif (dcAged) { normal = dcBump(-vViewPosition, normal, dcH); normal = normalize(normal + (viewMatrix * vec4(dcN, 0.0)).xyz * faceDirection); }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nfloat dcRough = roughnessFactor, dcWet = 0.0, dcH = 0.0, dcFlat = 0.0; vec3 dcN = vec3(0.0); bool dcAged = dcIn() && dcK > 0.0;\nif (dcAged) {${SURFACE[kind]}}\nroughnessFactor = dcRough;`);
  };
  mat.customProgramCacheKey = () => (prevKey ? prevKey.call(mat) : '') + '-decay1-' + kind;
  mat.needsUpdate = true;
};
