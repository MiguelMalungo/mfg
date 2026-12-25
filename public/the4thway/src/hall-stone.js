import * as THREE from 'three';
import { stoneMap } from './stone.js';
import { latticeTexture } from './lattice.js';

/*
 * The stone of the tower's hall, and the light in its air.
 *
 * Masonry. Every surface of the hall carries its own coordinates in metres (uv: along the course and up; for an arch
 * or a rib, along it), and the size of its blocks (attribute `block`: length, height, how much the lengths vary, and
 * what kind of place it is: see KIND). So a block is a block everywhere, courses run level, voussoirs follow their
 * arch, and nothing stretches. Under it lies the same weathered stone as everywhere else in the game (stone.js).
 * `shade` is how open a place is, baked with the shapes; where a wall meets the floor, a pier its base and so on is
 * worked out here, as all of it stands on a grid.
 *
 * Moonlight. The moon stands straight behind the apse, so its rays run down the nave without leaving their own x.
 * Whether a point is moonlit is therefore a sum: follow the ray back to the wall of windows and ask whether it goes
 * through a lancet (`moonAt`). That gives soft pools with the windows' shape for nothing, and the light hanging in the
 * dust along a line of sight exactly, without steps (`airLight`): the line, seen from the moon, is a line across the
 * windows, and only the piece of it that lies inside one counts. Things that move (the masks) still
 * throw their shadows through the moon's shadow map; the hall itself is left out of it.
 *
 * The candles in the walls' niches and the light at the door are sums as well. The fire is a real lamp, made into the
 * light of something as wide as a man is tall (`hearth`): close by it no longer climbs, so what stands beside it is lit
 * and not burnt; its licking runs over the stone; and the piers, which stand on a grid, shade it by a sum, more softly
 * the further their shadow falls (its shadow map holds only what moves: the masks). What the fire lights sends its
 * warmth on to whatever turns away from it (`hearthBounce`).
 */

export const KIND = { plain: 0, floor: 1, pier: 2, aisle: 3, vault: 4, dais: 5 };

/* the three windows that face the moon: x, half width, sill, spring, top, z of the glass at x, how z changes away from the middle */
export const WINDOWS = [
  { x: 0, w: 1.25, y0: 14, ys: 25.2, y1: 27.4, z: -44.2, k: 0 },
  { x: 5.75, w: 0.71, y0: 14, ys: 22.6, y1: 24.3, z: -41.75, k: 1 },
  { x: -5.75, w: 0.71, y0: 14, ys: 22.6, y1: 24.3, z: -41.75, k: -1 },
];
const f = (n) => n.toFixed(4);

export const HALL_AT = 1500; // its place in the world (x)
export const FIRE_REACH = 61; // metres: the fire's lamp's own, by which the shaders know it
/** What the hall's shaders share, turned by tower-interior.js every frame. */
export const hall = {
  time: { value: 0 },
  fire: { value: new THREE.Vector4(0, 3.1, -16, 1) }, // where the flame's light sits, and how much of it there is
  glow: { value: new THREE.Vector4(1, 1, 1, 0.3) }, // moonlight; light in the air; candles; light at the door
  near: { value: 1 }, // how much weaker the fire's lamp itself was made for what you hold in your hand (hall-fire.js)
  lattice: { value: latticeTexture() },
};

/** For any material in the hall: how much moon reaches a point, and the light hanging between the eye and it. */
export const AIR = /* glsl */ `
  uniform float hallTime; uniform vec4 hallFire; uniform vec4 hallGlow; uniform float hallNear; uniform sampler2D hallLattice;
  float hallN(vec2 p) { vec2 i = floor(p), g = p - i; return texture2D(hallLattice, (i + g * g * (3.0 - 2.0 * g) + 0.5) / 256.0).r; }
  const float RISE = 0.44444; // the moon's rays: this much up for each metre toward the windows
  float lancetAt(vec2 q, float w, float y0, float ys, float y1, float e) {
    float k = clamp((q.y - ys) / (y1 - ys), 0.0, 1.0), hw = w * (sqrt(max(4.0 - 3.0 * k * k, 0.0)) - 1.0);
    float a = smoothstep(hw + e, hw - e, abs(q.x)) * smoothstep(y0 - e, y0 + e, q.y) * smoothstep(y1 + e, y1 - e, q.y);
    // the stone bar down its middle, and the iron ones across, as far as the distance lets them be seen
    return a * (1.0 - 0.55 * smoothstep(0.1 + e * 0.6, 0.0, abs(q.x)) * step(q.y, ys)) * (1.0 - 0.22 * smoothstep(0.32, 0.5, abs(fract((q.y - y0) / 1.45) - 0.5)));
  }
  float moonAt(vec3 p) {
    if (p.z < -43.6 || abs(p.x) > 7.4) return 0.0;
    float s = 0.0, e, z;
    ${WINDOWS.map(
      (W) => `z = ${f(W.z)} + ${W.k ? `${f(W.k)} * (p.x - ${f(W.x)})` : '0.0'}; e = 0.03 + 0.0075 * max(p.z - z, 0.0);
    if (z < p.z && abs(p.x - ${f(W.x)}) < ${f(W.w)} + e) s += lancetAt(vec2(p.x - ${f(W.x)}, p.y + (p.z - z) * RISE), ${f(W.w)}, ${f(W.y0)}, ${f(W.ys)}, ${f(W.y1)}, e);`,
    ).join('\n    ')}
    return s;
  }
  // the fire's light at p, against that of a point: see above
  float hearth(vec3 p) {
    vec3 d = p - hallFire.xyz;
    float r = max(length(d), 0.05), x = pow(r, 1.75);
    float k = 1.3 * x / (x + 24.0) * (0.8 + 0.4 * hallN(vec2(d.x + d.y * 0.7, d.z - d.y * 0.5) / r * 2.6 + vec2(hallTime * 0.9, -hallTime * 1.6)));
    if (abs(p.x) > 6.7) {
      float s = d.x < 0.0 ? -1.0 : 1.0, z = hallFire.z + d.z * (s * 8.0 - hallFire.x) / (abs(d.x) < 0.1 ? 0.1 * s : d.x);
      vec2 c = vec2(s * 8.0, clamp(18.0 - 6.0 * floor((18.0 - z) / 6.0 + 0.5), -36.0, 18.0)) - hallFire.xz;
      float dd = dot(d.xz, d.xz), t = dot(c, d.xz) / dd;
      if (t < 0.985) { float soft = 0.05 + 0.45 * (1.0 - t); k *= smoothstep(1.17 - soft, 1.17 + soft, sqrt(max(dot(c, c) - t * t * dd, 0.0))); }
    }
    return k * hallNear;
  }
  // and what the lit floor and walls send back, to a side that looks along n
  vec3 hearthBounce(vec3 p, vec3 n) {
    vec3 d = p - vec3(0.0, 1.0, -16.0);
    return vec3(1.0, 0.40, 0.14) * hallFire.w * (0.62 - 0.30 * n.y) * 0.62 / (1.0 + dot(d, d) / 30.0);
  }
  // how much of the line from a to b (a share of 1) lies in the light of a window
  vec2 inBeam(vec3 a, vec3 b, float x, float w, float y0, float y1, float z0, float k) {
    vec2 p = vec2(a.x - x, a.y + (a.z - z0 - k * (a.x - x)) * RISE), q = vec2(b.x - x, b.y + (b.z - z0 - k * (b.x - x)) * RISE), d = q - p;
    d += vec2(lessThan(abs(d), vec2(1e-4))) * 1e-4;
    vec2 u = (vec2(-w, y0) - p) / d, v = (vec2(w, y1) - p) / d;
    float t0 = max(max(min(u.x, v.x), min(u.y, v.y)), 0.0), t1 = min(min(max(u.x, v.x), max(u.y, v.y)), 1.0);
    return vec2(max(t1 - t0, 0.0), 0.5 * (t0 + t1));
  }
  vec3 airLight(vec3 eye, vec3 p) {
    vec3 ray = p - eye;
    float len = max(length(ray), 1e-3);
    vec3 dir = ray / len, sum = vec3(0.0);
    ${WINDOWS.map(
      (W) => `{ vec2 k = inBeam(eye, p, ${f(W.x)}, ${f(W.w * 0.97)}, ${f(W.y0)}, ${f(W.ys + (W.y1 - W.ys) * 0.62)}, ${f(W.z)}, ${f(W.k)});
      if (k.x > 0.0) { vec3 m = eye + ray * k.y; k.x *= smoothstep(${f(W.w * 1.02)}, ${f(W.w * 0.35)}, abs(m.x - ${f(W.x)})); float lift = m.y + (m.z - ${f(W.z)} - ${f(W.k)} * (m.x - ${f(W.x)})) * RISE; k.x *= smoothstep(${f(W.ys + (W.y1 - W.ys) * 0.62)}, ${f(W.ys - 2.6)}, lift) * smoothstep(${f(W.y0)}, ${f(W.y0 + 2.2)}, lift); sum.x += k.x * (0.55 + 0.9 * hallN(vec2(m.x * 0.5 + m.z * 0.13, m.y * 0.33 + m.z * 0.09 - hallTime * 0.05))); } }`,
    ).join('\n    ')}
    // (seen against the light the dust is bright, with it behind you hardly there)
    float toward = max(dot(dir, vec3(0.0, 0.4061, -0.9138)), 0.0);
    vec3 col = vec3(0.60, 0.76, 1.0) * sum.x * min(len, 60.0) * (0.0044 + 0.0132 * toward * toward) * hallGlow.x;
    // the fire's own light in the air round it
    vec3 c = hallFire.xyz - eye;
    float b = dot(c, dir), h = sqrt(max(dot(c, c) - b * b, 0.0) + 0.5);
    col += vec3(1.0, 0.42, 0.12) * hallFire.w * (atan((len - b) / h) + atan(b / h)) / h * 0.028;
    return col * hallGlow.y;
  }`;

/** Puts the hall's uniforms into a shader. */
export const withHall = (sh) => {
  sh.uniforms.hallTime = hall.time;
  sh.uniforms.hallFire = hall.fire;
  sh.uniforms.hallGlow = hall.glow;
  sh.uniforms.hallNear = hall.near;
  sh.uniforms.hallLattice = hall.lattice;
};

const put = (sh, from, to, key = 'fragmentShader') => {
  if (!sh[key].includes(from)) throw new Error('hall stone: not in the shader: ' + from);
  sh[key] = sh[key].replace(from, to);
};
/** The moon's own lamp (the first of the directional ones, here the only one that is on) reaches only where a window lets it. `at`: the place, in the hall. */
export const moonThroughWindows = (sh, at) => {
  let chunk = THREE.ShaderChunk.lights_fragment_begin;
  // a lamp behind the surface, or out of reach, costs nothing: neither its shadow nor its shine is worked out
  const swap = (from, to) => {
    if (!chunk.includes(from)) throw new Error('hall stone: not among the lamps: ' + from);
    chunk = chunk.replaceAll(from, to);
  };
  const sees = 'directLight.visible = directLight.visible && dot( geometryNormal, directLight.direction ) > 0.0;';
  // (a side turned from the lamp is dark, whatever its scratches say; and the fire is known by its reach: see hall-fire.js)
  swap('getPointLightInfo( pointLight, geometryPosition, directLight );', `getPointLightInfo( pointLight, geometryPosition, directLight ); ${sees} directLight.color *= smoothstep( - 0.08, 0.34, dot( nonPerturbedNormal, directLight.direction ) ); if ( directLight.visible && abs( pointLight.distance - ${FIRE_REACH.toFixed(1)} ) < 0.25 ) directLight.color *= hearth( ${at} );`);
  // (2.2: her moon is dimmer in here than the eye, grown used to the dark, would have it)
  swap('getDirectionalLightInfo( directionalLight, directLight );', `getDirectionalLightInfo( directionalLight, directLight ); ${sees} directLight.color *= moonHere; directLight.visible = directLight.visible && moonHere > 0.002;`);
  swap('RE_Direct( directLight', 'if ( directLight.visible ) RE_Direct( directLight');
  put(sh, '#include <lights_fragment_begin>', `float moonHere = dot(normal, (viewMatrix * vec4(0.0, 0.4061, -0.9138, 0.0)).xyz) > 0.0 ? moonAt(${at}) * hallGlow.x * 2.2 : 0.0;\n` + chunk);
};

/*
 * The mist in the hall: the plain's own (atmosphere.js), by the same sum, but without what cannot be seen in here (the
 * three great lights of the plain), and with its banks read from the lattice. Every pixel of the hall pays for it.
 */
const MIST = /* glsl */ `
  uniform vec3 fogColor; uniform float fogDensity;
  vec3 hallMist(vec3 col, vec3 eye, vec3 p) {
    vec3 ray = p - eye;
    float d2 = dot(ray, ray), len = sqrt(d2), y0 = max(eye.y, 0.0), y1 = max(p.y, 0.0), dy = y1 - y0, e0 = exp(-y0 / 2.2);
    float low = 0.008 * (0.45 + 0.9 * hallN(p.xz * 0.05 + 11.0)) * len * (abs(dy) > 1e-3 ? (e0 - exp(-y1 / 2.2)) * 2.2 / dy : e0), thick = fogDensity * fogDensity * d2 + low;
    float moon = max(dot(ray, vec3(0.0, 0.4061, -0.9138)) / max(len, 1e-3), 0.0); moon *= moon; moon *= moon; moon *= moon;
    return mix(fogColor * (1.0 + 0.25 * low / (thick + 1e-4)) * (1.0 + 0.25 * moon), col, exp(-thick));
  }
  // what the sky's map gives a dull side that looks along n: a little from all round, more from where the moon stands
  vec3 hallSky(vec3 n) {
    float up = max(dot(n, vec3(0.0, 0.4061, -0.9138)), 0.0);
    return vec3(0.072, 0.093, 0.108) + up * (vec3(0.09, 0.06, 0.06) + up * vec3(0.13, 0.176, 0.192));
  }`;

/*
 * The hall's stone. One material for all of it: what differs lies in the shapes' own attributes.
 *
 * It fills the picture, so its sum is written out here from end to end, and only what this stone needs is in it: no sky
 * mirrored in it, no lamp that is out of reach, a shine only where it is wet or worn
 * smooth. three's own long way round (stone.js on MeshStandardMaterial, as everywhere else in the game) took twice as long
 * for the same picture. Its grain is the same map (stone.js), laid on once by the surface's own metres, each block from
 * another place of it, as if cut from another bed.
 */
const STONE = { scale: 0.34, bump: 0.036, contrast: 0.95 };
const FRAGMENT = /* glsl */ `
  #define STANDARD
  uniform vec3 diffuse; uniform float roughness; uniform sampler2D stoneMap;
  varying vec3 vViewPosition; varying vec3 vL; varying vec3 vN; varying vec2 vM; varying vec4 vBlock; varying float vShade;
  #include <common>
  #include <lights_pars_begin>
  #include <shadowmap_pars_fragment>
  ${AIR}
  ${MIST}
  float hh(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
  float mD, mH; vec2 mG;
  // which block this is, how far its nearest edge, and which way that lies
  void masonry(vec2 q, vec3 b) {
    float row = floor(q.y / b.y), len = b.x * (1.0 - 0.5 * b.z + b.z * hh(vec2(row, 3.1)));
    float x = q.x / len + hh(vec2(row, 7.7)) * 3.0, i = floor(x), j0 = i + (hh(vec2(i, row + 0.5)) - 0.5) * 0.5 * b.z, j1 = i + 1.0 + (hh(vec2(i + 1.0, row + 0.5)) - 0.5) * 0.5 * b.z;
    if (x < j0) { j1 = j0; i -= 1.0; j0 = i + (hh(vec2(i, row + 0.5)) - 0.5) * 0.5 * b.z; }
    else if (x > j1) { j0 = j1; i += 1.0; j1 = i + 1.0 + (hh(vec2(i + 1.0, row + 0.5)) - 0.5) * 0.5 * b.z; }
    float a = (x - j0) * len, c = (j1 - x) * len, e = fract(q.y / b.y) * b.y, g = b.y - e;
    float u = min(a, c), v = min(e, g);
    mH = hh(vec2(i + 3.0, row));
    if (u < v) { mD = u; mG = vec2(a < c ? 1.0 : -1.0, 0.0); } else { mD = v; mG = vec2(0.0, e < g ? 1.0 : -1.0); }
  }
  // (seen aslant, one look at the map can cost the card eight: here never more than about three)
  vec4 grainAt(vec2 q, vec2 dx, vec2 dy) {
    float a = dot(dx, dx) + 1e-12, b = dot(dy, dy) + 1e-12, m = max(a, b) / 9.0;
    return textureGrad(stoneMap, q, dx * sqrt(max(1.0, m / a)), dy * sqrt(max(1.0, m / b)));
  }
  // what a lamp adds: c, its light where it falls; l, the way to it
  vec3 lit = vec3(0.0), shine = vec3(0.0);
  void lamp(vec3 n, vec3 v, vec3 l, vec3 c, float rough) {
    float nl = clamp(dot(n, l), 0.0, 1.0);
    lit += c * nl;
    if (rough < 0.86) { // (dry stone has no shine; it comes on as it grows wet)
      vec3 h = normalize(l + v);
      float a2 = rough * rough * rough * rough, nh = clamp(dot(n, h), 0.0, 1.0), nv = clamp(dot(n, v), 0.0, 1.0), d = nh * nh * (a2 - 1.0) + 1.0, f = 1.0 - clamp(dot(v, h), 0.0, 1.0);
      shine += min((0.86 - rough) * 8.0, 1.0) * c * nl * a2 / (d * d + 1e-6) * 0.5 / max(nl * sqrt(a2 + (1.0 - a2) * nv * nv) + nv * sqrt(a2 + (1.0 - a2) * nl * nl), 1e-4) * (0.04 + 0.96 * f * f * f * f * f);
    }
  }
  #if defined(USE_SHADOWMAP) && NUM_POINT_LIGHT_SHADOWS > 0 && defined(SHADOWMAP_TYPE_PCF)
    // the masks' shadows, as three draws them, by three looks where it takes five
    float maskShade(samplerCubeShadow map, PointLightShadow s, vec3 to) {
      vec3 q = abs(to); float z = max(max(q.x, q.y), q.z), r = length(to);
      if (z > s.shadowCameraFar || z < s.shadowCameraNear) return 1.0;
      float range = s.shadowCameraFar - s.shadowCameraNear, a = s.shadowCameraFar / range + s.shadowBias, b = -s.shadowCameraNear * s.shadowCameraFar / (range * r);
      vec3 d = to / r, t = normalize(cross(d, q.x > q.z ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), u = cross(d, t);
      float turn = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832, sum = 0.0;
      vec2 o = vec2(cos(turn), sin(turn)) * s.shadowRadius / s.shadowMapSize.x * 0.8;
      for (int i = 0; i < 3; i++) {
        vec3 at = d + t * o.x + u * o.y, w = abs(at);
        sum += texture(map, vec4(at, a + b / max(max(w.x, w.y), w.z)));
        o = vec2(-0.5 * o.x - 0.866 * o.y, 0.866 * o.x - 0.5 * o.y);
      }
      return mix(1.0, sum / 3.0, s.shadowIntensity);
    }
  #endif

  void main() {
    vec3 L = vL, gn = normalize(vN), eye = cameraPosition - vec3(${HALL_AT.toFixed(1)}, 0.0, 0.0), look = L - eye;
    float side = abs(L.x), dist = length(look), joint = 0.0; int kind = int(vBlock.w + 0.5);
    look /= max(dist, 1e-3);
    vec3 colour = diffuse;

    // ── how the surface's own metres run over it ──
    vec2 t1 = dFdx(vM), t2 = dFdy(vM);
    vec3 p1 = dFdx(L), p2 = dFdy(L), a = cross(p2, gn), b = cross(gn, p1);
    float det = dot(p1, a), over = sign(det) / (abs(det) + 1e-9), px = length(vec2(length(t1), length(t2)));
    vec3 du = (a * t1.x + b * t2.x) * over, dv = (a * t1.y + b * t2.y) * over;
    float pz = mod(L.z - 18.0 + 3.0, 6.0) - 3.0; // from the nearest pair of piers
    bool blocks = vBlock.x > 0.0;
    mD = 9.0; mH = 0.5; mG = vec2(0.0);
    if (blocks) masonry(vM, vBlock.xyz);

    // ── its grain: chips and cracks, broad stains, and close by the crystals ──
    vec2 q = vM, q1 = t1, q2 = t2; vec3 U = du, W = dv;
    if (kind == 1 || kind == 5 && gn.y > 0.7) { q = L.xz; q1 = p1.xz; q2 = p2.xz; U = vec3(1.0, 0.0, 0.0); W = vec3(0.0, 0.0, 1.0); }
    else if (!blocks) { q = L.zy + L.xx; q1 = p1.zy + p1.xx; q2 = p2.zy + p2.xx; U = W = vec3(0.0); }
    // (the piers are one shape set down twenty times: each from its own bed)
    if (kind == 2) q += vec2((L.z - pz) * 0.73 + sign(L.x) * 2.9, sign(L.x) * 1.7);
    float lod = 0.5 * log2(max(dot(q1, q1), dot(q2, q2)) * ${f((STONE.scale * 0.19 * 1024) ** 2)} + 1e-6) - 1.0;
    vec4 s1 = grainAt(q * ${f(STONE.scale)} + vec2(mH * 7.3, mH * 23.7), q1 * ${f(STONE.scale)}, q2 * ${f(STONE.scale)}), s2 = textureLod(stoneMap, q * ${f(STONE.scale * 0.19)} + 7.3, lod);
    vec2 slope = s1.gb - 0.502 + 0.35 * (s2.gb - 0.502);
    float tone = s1.r * 0.6 + s2.r * 0.4, near = smoothstep(9.0, 2.5, dist);
    if (near > 0.0) { vec4 c = textureGrad(stoneMap, q * 1.9, q1 * 1.9, q2 * 1.9); slope += (c.gb - 0.502) * near * 0.4; tone += (c.r - textureLod(stoneMap, q * 1.9, 5.0).r) * near * 1.1; }
    tone = clamp(tone, 0.02, 1.0);
    float grain = tone;
    // (a hint of warmth in the pale parts, cool in the dark)
    colour *= mix(vec3(1.0), 2.0 * tone * vec3(0.97 + 0.07 * tone, 1.0, 1.04 - 0.08 * tone), ${f(STONE.contrast)});

    float wet = 0.0, glaze = 0.0, soot = 0.0, open = vShade, n1 = hallN(L.xz * 0.9 + L.y * 1.3), n2 = hallN(vec2(L.x + L.z, L.y) * 0.31 + 5.0);
    if (blocks) {
      // the edge wavers with the grain; the joint is narrow, and grows fainter where a pixel is wider than it
      float d = mD + (grain - 0.5) * 0.022 + (n1 - 0.5) * 0.012;
      joint = (1.0 - smoothstep(0.002, 0.016 + px, d)) * clamp(0.022 / (px + 0.012), 0.0, 1.0);
      joint *= 0.35 + 0.65 * smoothstep(0.25, 0.7, n2 + 0.3 * n1); // (here and there it is filled and hardly shows)
      float edge = (1.0 - smoothstep(0.0, 0.05 + px, d));
      colour *= (0.8 + 0.4 * mH) * (1.0 - 0.62 * joint) * (1.0 - 0.1 * edge);
      // each block of its own bed: a little warmer or greyer
      colour *= mix(vec3(1.03, 1.0, 0.94), vec3(0.95, 1.0, 1.05), hh(vec2(mH * 91.0, 4.0)));
    }
    // ── the shade that gathers where stone meets stone ──
    if (kind == 1) {
      float dp = length(vec2(side - 8.0, pz)) - 1.62, dd = length(L.xz - vec2(0.0, -16.0)) - 4.62;
      float free = (L.z > -36.0 ? smoothstep(-0.25, 1.9, dp) * smoothstep(-0.2, 1.8, 12.5 - side) : 1.0) * smoothstep(-0.15, 1.3, dd) * smoothstep(-0.2, 1.8, 20.4 - L.z);
      if (L.z < -34.0) free *= smoothstep(-0.2, 1.6, 7.9 - length(L.xz - vec2(0.0, -36.0)));
      open *= 0.25 + 0.75 * free;
      // trodden smooth down the middle; water stands in the low places
      float low = hallN(L.xz * 0.27 + 3.0) * 0.62 + hallN(L.xz * 0.83 + 9.0) * 0.38;
      wet = 0.16 + 0.84 * smoothstep(0.44, 0.70, low + 0.05 * (grain - 0.5) + 0.06 * joint);
      glaze = 0.55 * smoothstep(4.2, 1.0, side + n1) * (1.0 - joint);
    } else if (kind == 2) {
      open *= mix(0.38, 1.0, smoothstep(0.0, 1.7, L.y)) * mix(0.55, 1.0, smoothstep(9.5, 8.2, L.y) + step(9.7, L.y));
    } else if (kind == 3) {
      open *= mix(0.4, 1.0, smoothstep(0.0, 1.5, L.y)) * mix(0.5, 1.0, smoothstep(10.2, 7.0, L.y));
      wet = 0.8 * smoothstep(1.5, 0.1, L.y - 0.9 * n2 - 0.4 * n1);
      // what the candles in the niches have done to the stone
      float cz = mod(L.z - 15.0 + 3.0, 6.0) - 3.0;
      if (L.z > -36.0 && L.z < 18.0) soot = 0.92 * smoothstep(0.95, 0.1, abs(cz) - 0.12 * (L.y - 1.4) * (n1 - 0.2)) * smoothstep(1.45, 2.3, L.y) * smoothstep(5.6, 2.2, L.y + 1.6 * n2);
    } else if (kind == 4) {
      // under the ribs
      float dg = (L.x + 8.0) / 16.0 * 6.0, m = mod(L.z - 18.0, 6.0), rib = min(abs(pz), min(abs(m - dg), abs(m - 6.0 + dg)) * 0.93);
      open *= mix(0.42, 1.0, smoothstep(0.1, 1.1, rib));
      soot = 0.75 * exp(-dot(L.xz - vec2(0.0, -16.0), L.xz - vec2(0.0, -16.0)) / 60.0) * (0.7 + 0.6 * n2);
    } else if (kind == 5) {
      float r = length(L.xz - vec2(0.0, -16.0));
      // (under each step's roll, and in the corner where the next one stands on it)
      float up = fract(L.y / 0.32 + 0.002) * 0.32, onTop = smoothstep(0.7, 0.95, gn.y), next = r > 3.72 ? r - 3.72 : r > 2.82 ? r - 2.82 : 1.0;
      open *= mix(mix(0.55, 1.0, smoothstep(0.0, 0.10, up)) * mix(1.0, 0.42, smoothstep(0.15, 0.23, up) * step(up, 0.25)), mix(0.45, 1.0, smoothstep(0.0, 0.22, next)), onTop);
      soot = 0.6 * smoothstep(1.5, 0.5, r + n1 * 0.4);
    }
    colour *= mix(vec3(1.0), vec3(0.13, 0.125, 0.12), clamp(soot, 0.0, 0.95));
    // damp darkens it, and leaves a green breath
    colour *= mix(vec3(1.0), kind == 1 ? vec3(0.5, 0.52, 0.54) : vec3(0.46, 0.52, 0.44), wet);
    colour *= 0.35 + 0.65 * open;

    // ── the way it faces: its relief, the block's own lean, the slope into the joint ──
    vec3 G = (U * slope.x + W * slope.y) * ${f(2 * 0.11 * 1024 * STONE.scale * STONE.bump)} * (1.0 - 0.75 * max(glaze, kind == 1 ? wet * 0.6 : 0.0));
    if (blocks) {
      float down = (1.0 - smoothstep(0.004, 0.05 + px, mD)) * clamp(0.05 / (px + 0.03), 0.0, 1.0) * 1.1;
      vec2 lean = (vec2(hh(vec2(mH * 77.0, 1.0)), hh(vec2(mH * 51.0, 2.0))) - 0.5) * (kind == 1 ? 0.035 : 0.075);
      G += (du * (mG.x * down + lean.x) + dv * (mG.y * down + lean.y)) * mix(1.0, 0.45, kind == 1 ? wet : 0.0);
    }
    vec3 wn = normalize(gn - G);
    float rough = clamp(mix(mix(roughness * (0.8 + 0.46 * tone), 0.5, max(glaze, 0.0)), kind == 1 ? 0.3 : 0.5, wet), 0.16, 1.0);

    // ── the lamps ── (a side turned from one is dark, whatever its scratches say)
    vec3 at = -vViewPosition, n = (viewMatrix * vec4(wn, 0.0)).xyz, flat_ = (viewMatrix * vec4(gn, 0.0)).xyz, v = normalize(vViewPosition);
    #if NUM_POINT_LIGHTS > 0
      PointLight one;
      #pragma unroll_loop_start
      for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
        one = pointLights[ i ];
        {
          vec3 to = one.position - at; float d2 = dot(to, to);
          if (d2 < one.distance * one.distance && dot(n, to) > 0.0 && one.color.r > 0.0) {
            float d = sqrt(d2); to /= max(d, 1e-3);
            float much = smoothstep(-0.08, 0.34, dot(flat_, to)) * getDistanceAttenuation(d, one.distance, one.decay);
            // (the fire is known by its reach: see hall-fire.js)
            if (abs(one.distance - ${FIRE_REACH.toFixed(1)}) < 0.25) much *= hearth(L);
            #if defined(USE_SHADOWMAP) && UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS && defined(SHADOWMAP_TYPE_PCF)
              if (receiveShadow && much > 0.0) much *= maskShade(pointShadowMap[ i ], pointLightShadows[ i ], vPointShadowCoord[ i ].xyz);
            #endif
            lamp(n, v, to, one.color * much, rough);
          }
        }
      }
      #pragma unroll_loop_end
    #endif
    #if NUM_DIR_LIGHTS > 0
      // the moon (the first of them; the others are out in here), where a window lets it in.
      // (2.2: it is dimmer in here than the eye, grown used to the dark, would have it)
      if (dot(n, directionalLights[0].direction) > 0.0) {
        float much = moonAt(L) * hallGlow.x * 2.2;
        if (much > 0.002) {
          #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
            // (a window is a wide lamp: what hangs ten metres over the floor throws a pale smudge there, not a cut-out)
            if (receiveShadow) {
              #define SMUDGE(k) getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius * k, vDirectionalShadowCoord[0])
              much *= 0.12 + 0.88 * (0.5 * SMUDGE(1.8) + 0.5 * SMUDGE(4.0));
            }
          #endif
          lamp(n, v, directionalLights[0].direction, directionalLights[0].color * much, rough);
        }
      }
    #endif
    vec3 air = ambientLightColor + hallSky(wn);
    #if NUM_HEMI_LIGHTS > 0
      air += mix(hemisphereLights[0].groundColor, hemisphereLights[0].skyColor, 0.5 * dot(n, hemisphereLights[0].direction) + 0.5);
    #endif
    vec3 light = (colour * (lit + air * (0.3 + 0.7 * open)) + shine) * RECIPROCAL_PI;

    // (much warm light on it, and the eye still knows the stone for grey: it does not go the flame's own orange)
    {
      float most = max(light.r, light.g), warm = smoothstep(0.35, 0.75, 1.0 - light.b / max(light.r, 1e-3));
      light = mix(light, dot(light, vec3(0.3, 0.59, 0.11)) * vec3(1.16, 0.99, 0.74), 0.3 * warm * smoothstep(0.04, 0.4, most));
    }

    // light bounces in a hall: the fire's, and in the aisles the candles' and the night's from the windows over them
    light += colour * hearthBounce(L, wn) * (0.3 + 0.7 * open);
    float cz = mod(L.z - 15.0 + 3.0, 6.0) - 3.0, row = floor((L.z - 15.0 + 3.0) / 6.0);
    if (side > 7.0 && L.z > -36.0) light += colour * smoothstep(7.0, 9.5, side) * open * (vec3(0.150, 0.083, 0.036) * hallGlow.z * smoothstep(7.0, 0.5, L.y) * (0.75 + 0.25 * cos(cz * 1.047)) + vec3(0.046, 0.062, 0.090) * hallGlow.x * (0.7 + 0.5 * wn.y));
    // the candles of the nearest niche on each side: a warm pool on the wall, the floor, the backs of the piers
    if (L.z > -36.0 && side > 5.5 && L.y < 6.6) {
      vec3 to = vec3(sign(L.x) * 12.42 - L.x, 1.62 - L.y, -cz);
      float d2 = dot(to, to), flick = 0.86 + 0.14 * sin(hallTime * (7.0 + mod(row, 3.0)) + row * 2.1 + L.x) * sin(hallTime * 3.1 + row);
      float ndl = max(dot(wn, to) / sqrt(d2 + 0.02) + 0.12, 0.0) / 1.12;
      float much = step(abs(row + 4.0), 4.5) * ndl * flick / (0.16 + d2) * smoothstep(5.4, 1.5, sqrt(d2)) * (kind == 3 ? 1.0 : open);
      light += colour * vec3(1.0, 0.47, 0.17) * 1.7 * much * hallGlow.z * smoothstep(5.5, 6.5, side);
    }
    // the light that lies in through the door
    if (hallGlow.w > 0.0 && L.z > 4.0) {
      float dz = 21.0 - L.z, wide = 2.0 + 0.16 * dz;
      float lie = smoothstep(wide + 0.25 * dz + 0.1, wide - 0.25, side) * (kind == 1 ? max(wn.y, 0.0) * exp(-dz * 0.16) : 0.4 * max(wn.z, 0.0) * exp(-dz * 0.12) * smoothstep(7.0, 1.0, L.y));
      light += colour * vec3(0.66, 0.82, 1.0) * lie * 4.2 * hallGlow.w * (0.4 + 0.6 * open);
    }
    if (kind == 1) {
      // (the moon on wet stone, straight ahead, would burn a hole in the picture)
      float much = max(light.b, light.r), moonlit = smoothstep(0.10, 0.45, light.b);
      light *= 1.0 / (1.0 + max(much - 0.27, 0.0) * 2.1);
      // the windows and the fire stand in the wet floor, stretched by it
      // (far off, where it is seen aslant, a grain of roughness would tear the picture to shreds)
      float gloss = max(wet, 0.45 * glaze) * (1.0 - joint);
      if (gloss > 0.01) {
        vec3 R = reflect(look, normalize(mix(gn, wn, 0.45 * clamp(-look.y * 3.2, 0.08, 1.0))));
        float fres = 1.0 + dot(look, wn); fres = clamp(fres, 0.0, 1.0); fres = 0.03 + 0.97 * fres * fres * fres * fres * fres;
        vec3 seen = vec3(0.0);
        if (R.z < -0.05) {
          float t = (-43.0 - L.z) / R.z, e = 0.25 + t * mix(0.05, 0.012, wet);
          vec2 g = vec2(L.x + R.x * t, L.y + R.y * t);
          seen += vec3(0.62, 0.78, 1.0) * 0.95 * hallGlow.x * (lancetAt(g, 1.25, 14.0, 25.2, 27.4, e) + lancetAt(g - vec2(5.7, 0.0), 0.8, 14.0, 22.6, 24.3, e) + lancetAt(g + vec2(5.7, 0.0), 0.8, 14.0, 22.6, 24.3, e));
        }
        vec2 fd = hallFire.xz - L.xz, rd = R.xz;
        float ft = dot(fd, rd) / max(dot(rd, rd), 1e-3);
        if (ft > 0.0) {
          // (a tall flame, broken into licks, and the more smeared the rougher the stone and the further off)
          float off = (fd.x * rd.y - fd.y * rd.x) / max(length(rd), 1e-3), y = L.y + R.y * ft - 1.7, smear = 0.14 + 0.045 * length(fd) + 0.7 * (1.0 - wet);
          off += (hallN(vec2(y * 1.7 - hallTime * 2.2, 3.0)) - 0.5) * 0.5 * smoothstep(0.0, 1.5, y) * smoothstep(0.9, 0.3, smear);
          float wide = 0.62 * smoothstep(2.9 + smear, 0.2, y) + smear, lick = exp(-off * off / (wide * wide)) * smoothstep(-0.5 - smear, 0.3, y) * smoothstep(3.0 + 2.0 * smear, 0.6, y);
          seen += mix(vec3(1.0, 0.36, 0.09), vec3(1.0, 0.60, 0.26), lick) * 2.1 * hallFire.w * lick * 0.62 / wide * (1.0 - 0.8 * moonlit);
        }
        light += seen * min(fres * 1.4, 0.42) * gloss * (0.55 + 0.45 * open);
      }
    }
    gl_FragColor = vec4(light + airLight(eye, L), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    gl_FragColor.rgb = hallMist(gl_FragColor.rgb, eye, L);
  }`;

export const hallStone = () => {
  const m = new THREE.MeshStandardMaterial({ color: 0x948d80, roughness: 0.88, metalness: 0, envMapIntensity: 0 });
  m.onBeforeCompile = (sh) => {
    withHall(sh);
    sh.uniforms.stoneMap = { value: stoneMap() };
    put(sh, '#include <common>', '#include <common>\nattribute vec4 block; attribute float shade; varying vec3 vL; varying vec3 vN; varying vec2 vM; varying vec4 vBlock; varying float vShade;', 'vertexShader');
    // (its own place in the hall, not in the world: out at 1500 metres a number no longer holds a millimetre)
    put(sh, '#include <project_vertex>', `#include <project_vertex>
      vL = transformed; vN = objectNormal; vM = uv; vBlock = block; vShade = shade;
      #ifdef USE_INSTANCING
        vL = (instanceMatrix * vec4(transformed, 1.0)).xyz; vN = mat3(instanceMatrix) * objectNormal;
      #endif`, 'vertexShader');
    sh.fragmentShader = FRAGMENT;
  };
  m.customProgramCacheKey = () => 'hall-stone-9';
  return m;
};

/** Any other solid thing in the hall (bronze, wax, the masks): the same moon through the windows, the same air and mist. */
export const inHall = (m, key, more = null) => {
  m.onBeforeCompile = (sh) => {
    withHall(sh);
    put(sh, '#include <common>', '#include <common>\nvarying vec3 vHallP;', 'vertexShader');
    put(sh, '#include <project_vertex>', `#include <project_vertex>\n vHallP = cameraPosition + transpose(mat3(viewMatrix)) * mvPosition.xyz - vec3(${HALL_AT.toFixed(1)}, 0.0, 0.0);`, 'vertexShader');
    put(sh, '#include <common>', `#include <common>\nvarying vec3 vHallP;\n${AIR}\n${MIST}`);
    moonThroughWindows(sh, 'vHallP');
    const eye = `cameraPosition - vec3(${HALL_AT.toFixed(1)}, 0.0, 0.0)`;
    put(sh, '#include <opaque_fragment>', `outgoingLight += airLight(${eye}, vHallP);\n#include <opaque_fragment>`);
    put(sh, '#include <fog_pars_fragment>', '');
    put(sh, '#include <fog_fragment>', `gl_FragColor.rgb = hallMist(gl_FragColor.rgb, ${eye}, vHallP);`);
    more?.(sh, put);
  };
  m.customProgramCacheKey = () => 'hall-2-' + key;
  return m;
};
