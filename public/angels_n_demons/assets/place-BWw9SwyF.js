import{A as e,K as t,M as n,N as r,_n as i,a,i as o,k as s,nn as c,q as l,tn as u,vn as d,x as f,yn as p}from"./three.core-CX-HbF2M.js";import{n as m,t as h}from"./bake-Nj3jGyph.js";import{c as g,l as _,n as v,t as y}from"./plumes-lj0_P0M5.js";import{a as b,l as x,n as S,s as C,t as w}from"./surfaces-0j-rpsZS.js";import{c as T,l as E,o as D,s as O}from"./feather-mesh-C_Fpinar.js";import{i as k,n as A,r as j,t as M}from"./sky-QUmpQK6d.js";import{t as ee}from"./dust-vr6zT4Tn.js";import{n as N,t as P}from"./ease-WNsE76jG.js";import{i as F,o as I,t as L}from"./surface.vert-BgNHbX5I.js";import{t as te}from"./fires-CZNCu2sG.js";import{t as ne}from"./foliage-BMPq68XM.js";import{_ as R,a as re,g as ie,i as z,m as B,n as V,p as ae,s as H,t as oe,u as se,v as ce}from"./stretches-D0oGmKmN.js";import{a as le}from"./surfaces-DPtTIPj7.js";import{r as ue}from"./light-BKrLYgNe.js";import{n as de}from"./wing--KCy8QOf.js";import{r as et}from"./old-stair-Cs881cQf.js";import{a as tt,c as nt,i as rt,l as it,n as at,t as ot}from"./gothic-CMcL3Hub.js";import{t as st}from"./masonry-DeGYeOVu.js";var ct=`// Four plumes side by side, laid out flat like the feathers of feather-tile.frag.glsl: across
// from the left edge over the middle to the right one, upward from the quill to the tip. But
// they are no vanes: long soft hair that runs the length of them, held together at the quill
// and ending like a brush. Each is looser than the one before; the fourth is only hair.
//   r the hairs (0.5 even)   g how much of it is there   b how thin it is   a the shaft
#include "noise"
in vec2 vUv;
out vec4 outColor;

const float HAIRS = 34.0;       // on one side
const float LOCKS = 5.0;

vec3 chance(float n, int seed) {
  return hash(ivec2(int(n) + 512, 3), ivec2(4096), seed);
}

void main() {
  float which = floor(vUv.x * 4.0);
  float loose = which < 1.5 ? 0.25 * which : which < 2.5 ? 0.55 : 1.0;
  float x = (fract(vUv.x * 4.0) * 2.0 - 1.0) / 0.94;
  float e = abs(x), t = vUv.y;
  int seed = 311 + int(which) * 60 + (x > 0.0 ? 30 : 0);

  // A hair leaves the middle low down and comes to the edge far up; on its way it wanders.
  float wander = (noise(vec2(e * 2.0, t * 5.0), ivec2(8, 5), seed + 1) * 0.07 + noise(vec2(e * 5.0, t * 13.0), ivec2(16, 13), seed + 2) * 0.022) * mix(0.7, 1.5, loose);
  float h = e - mix(0.50, 0.66, loose) * t + wander + 2.0;
  float hair = h * HAIRS, between = abs(fract(hair) - 0.5) * 2.0;    // 0 on a hair, 1 between two
  vec3 own = chance(floor(hair), seed + 3);
  float lock = h * LOCKS + 0.3 * noise(vec2(h * 3.0, t * 2.0), ivec2(16, 4), seed + 4);
  float parting = abs(fract(lock) - 0.5) * 2.0;                       // 1 where two locks part
  vec3 held = chance(floor(lock), seed + 5);

  // Every lock ends where it likes, and every hair in it; toward its end a hair stands alone.
  float side = (1.0 - mix(0.10, 0.34, loose) * own.x - mix(0.05, 0.22, loose) * held.x) * (1.0 - 0.90 * pow(smoothstep(0.34, 1.0, t), 1.35));
  float tip = 1.0 - (mix(0.14, 0.26, loose) * own.y + mix(0.14, 0.28, loose) * held.y) * mix(0.2, 1.0, smoothstep(0.0, 0.45, e));
  float gone = max(e / side, t / tip);
  float apart = smoothstep(mix(0.74, 0.40, loose), 1.0, gone);
  float thick = mix(1.4, 0.20, apart);
  float there = smoothstep(thick + 0.22, thick - 0.22, between) * smoothstep(1.02, 0.95, gone);
  // Out there the locks part, and one sees between them.
  float gap = smoothstep(mix(0.98, 0.60, smoothstep(0.45, 1.0, gone)), 1.0, parting) * smoothstep(0.40, 0.75, gone);
  there *= 1.0 - gap * mix(0.75, 1.0, loose);

  // From afar one sees no hairs, only that they lie in locks: so the broad ones count most.
  float hairs = 0.5 + 0.16 * (own.z - 0.5) + 0.34 * noise(vec2(h * 22.0, t * 3.0), ivec2(256, 8), seed + 7) + 0.62 * noise(vec2(h * 9.0, t * 2.0), ivec2(128, 8), seed + 9)
              + 0.50 * noise(vec2(h * 3.6, t * 3.0), ivec2(64, 8), seed + 11);
  hairs -= 0.24 * smoothstep(0.50, 1.0, parting) * smoothstep(0.10, 0.45, t) + 0.10 * smoothstep(0.5, 1.0, between) * apart;
  // The middle lies highest, and the ends are pale.
  hairs += 0.05 * smoothstep(0.35, 0.0, e) + 0.09 * smoothstep(0.55, 1.0, gone);
  float shaft = smoothstep(0.045, 0.015, e) * smoothstep(0.62, 0.20, t) * (1.0 - loose) * 0.6;
  float thin = mix(0.40, 1.0, smoothstep(0.1, 0.95, gone)) * (0.86 + 0.28 * (own.z - 0.5)) * (1.0 - 0.5 * shaft);
  outColor = clamp(vec4(hairs, max(there, shaft), thin * 0.8, shaft), 0.0, 1.0);
}
`,lt=`// Gravel in tar, one picture that repeats: r how pale a stone is, gb how its surface leans,
// a how high it stands. Wheels have ground the tops of the stones flat.
#include "noise"
in vec2 vUv;

// The highest stone over this spot: its height and its tone.
vec2 stones(vec2 uv, int period, int seed, float size) {
  vec2 p = uv * float(period);
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p), best = vec2(0.0, 0.0);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec3 h = hash(i + ivec2(x, y), ivec2(period), seed), j = hash(i + ivec2(x, y), ivec2(period), seed + 7);
      vec2 to = vec2(x, y) + 0.5 + 0.72 * (h.xy - 0.5) - f;
      float turn = j.x * 6.2832;
      to = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * to * vec2(1.0, 1.0 + 0.7 * j.y);
      // Broken stones have corners.
      float r = pow(pow(abs(to.x), 3.0) + pow(abs(to.y), 3.0), 0.3333) * 0.6 + 0.4 * max(abs(to.x + 0.45 * to.y), abs(to.y));
      float here = (0.45 + 0.55 * h.z) * smoothstep(1.0, 0.62, r / (size * (0.65 + 0.55 * j.z)));
      if (here > best.x) best = vec2(here, j.y);
    }
  }
  return best;
}

#if STAGE == 0
layout(location = 0) out vec4 outRelief;
void main() {
  vec2 a = stones(vUv, 74, 3, 0.62), b = stones(vUv + 0.37, 139, 19, 0.60), c = stones(vUv + 0.11, 251, 41, 0.6);
  float high = a.x, tone = a.y;
  if (b.x * 0.74 > high) { high = b.x * 0.74; tone = b.y; }
  if (c.x * 0.42 > high) { high = c.x * 0.42; tone = c.y * 0.6; }
  high += 0.05 * fbm(vUv, 90, 7, 3);
  outRelief = vec4(high, tone, 0.0, 1.0);
}
#else
uniform sampler2D tRelief;
uniform float uTexel;
uniform float uDepth;
layout(location = 0) out vec4 outColor;
void main() {
  vec4 here = texture(tRelief, vUv);
  float e = uTexel;
  vec2 slope = vec2(texture(tRelief, vUv - vec2(e, 0)).r - texture(tRelief, vUv + vec2(e, 0)).r,
                    texture(tRelief, vUv - vec2(0, e)).r - texture(tRelief, vUv + vec2(0, e)).r) / (2.0 * e);
  float bare = smoothstep(0.30, 0.52, here.r);
  outColor = vec4(bare * (0.25 + 0.75 * here.g), clamp(slope * uDepth * 0.5 + 0.5, 0.0, 1.0), clamp(here.r, 0.0, 1.0));
}
#endif
`,ut=`// Everything here that is not stone. The mesh says what it is made of (houses.ts, MADE).
#include "seen"
#include "round_about"
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
in vec2 vStone;   // a number, and what it is made of, in tenths
uniform sampler2D tMacro;
uniform float uTime;
layout(location = 0) out vec4 outColor;

float number2(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  float made = floor(vStone.y * 10.0 + 0.5), own = vStone.x;
  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  float open = min(tint.a / max(1.0 - 0.062 * made, 0.3), 1.0);
  vec2 at = abs(vNormal.x) > abs(vNormal.z) ? vPos.zy : vPos.xy;
  vec4 slow = texture(tMacro, at * 0.13 + own), quick = texture(tMacro, vec2(vPos.x + vPos.z, vPos.y - vPos.z) * 1.9 + own);
  vec4 fine = texture(tMacro, vec2(vPos.x + vPos.z * 0.7, vPos.y + vPos.z * 0.4) * 7.3);
  vec3 albedo = tint.rgb;
  float rough = 0.42, shine = 0.05, gloss = 0.0, through = 0.0;
  vec3 glows = vec3(0.0);

  if (made < 0.5) {                      // iron, painted over and over, wet
    albedo *= 0.7 + 0.6 * quick.g;
    rough = 0.36;
    gloss = 0.25;
  } else if (made < 1.5) {               // slates in rows, each a little different
    float row = floor(vPos.y / 0.150), shift = 0.5 * mod(row, 2.0);
    vec2 in_ = vec2(fract(at.x / 0.23 + shift), fract(vPos.y / 0.150));
    float tone = number2(vec2(floor(at.x / 0.23 + shift), row));
    float far = clamp(length(vec2(dFdx(vPos.y), dFdy(vPos.y))) / 0.075, 0.0, 1.0);
    float lap = (1.0 - smoothstep(0.0, 0.16, in_.y)) * 0.55 + (1.0 - smoothstep(0.0, 0.05, min(in_.x, 1.0 - in_.x))) * 0.35;
    albedo *= mix((0.62 + 0.76 * tone) * (1.0 - lap), 0.80, far);
    albedo = mix(albedo, vec3(0.030, 0.036, 0.018), 0.45 * smoothstep(0.52, 0.72, slow.g));
    rough = 0.34 + 0.10 * tone;
    gloss = 0.30;
  } else if (made < 2.5) {               // zinc: standing seams, dull, streaked
    float seam = abs(fract(at.x / 0.62) - 0.5) * 0.62;
    albedo *= (0.62 + 0.76 * slow.r) * (1.0 - 0.45 * smoothstep(0.022, 0.006, seam) * step(6.0, vPos.y));
    rough = 0.40;
    shine = 0.12;
    gloss = 0.35;
  } else if (made < 3.5) {               // paint, polished once; rain stands on it in beads
    albedo *= 0.86 + 0.28 * slow.a;
    rough = 0.16;
    gloss = 1.0;
  } else if (made < 4.5) {               // glass over the dark inside of a car
    rough = 0.10;
    gloss = 1.25;
  } else if (made < 5.5) {               // rubber
    rough = 0.70;
    shine = 0.03;
    gloss = 0.06;
  } else if (made < 6.5) {               // the bark of planes comes off in plates
    float plate = smoothstep(0.44, 0.52, texture(tMacro, vec2(at.x * 1.1 + vPos.x, vPos.y * 0.55)).r * 0.62 + quick.b * 0.38);
    albedo = mix(albedo * 0.75, albedo * 1.7 * vec3(1.02, 1.0, 0.88), plate) * (0.75 + 0.5 * fine.g);
    N = normalize(N + (quick.rgb - 0.5) * 0.7 + (fine.rgb - 0.5) * 0.5);
    rough = 0.46;
    gloss = 0.10;
  } else if (made < 7.5) {               // cloth, soaked
    albedo *= 0.80 + 0.40 * slow.g;
    N = normalize(N + (quick.rgb - 0.5) * 0.16);
    rough = 0.50;
    gloss = 0.18;
    through = 0.35;
  } else if (made < 8.5) {               // wood under old paint
    albedo *= 0.72 + 0.56 * texture(tMacro, vec2((vPos.x + vPos.z) * 5.0 + own, vPos.y * 0.35)).b;
    rough = 0.34;
    gloss = 0.35;
  } else if (made < 9.5) {               // leather, creased and wet
    N = normalize(N + (fine.rgb - 0.5) * 0.45);
    albedo *= 0.65 + 0.70 * quick.r;
    rough = 0.30;
    gloss = 0.45;
  } else {                               // the lenses of a signal: red above, green below
    float turn = mod(uTime + 7.0, 38.0), go = step(own, 0.5) > 0.5 ? 1.0 - step(24.0, turn) : step(24.0, turn);
    glows = tint.rgb * (0.05 + 11.0 * go) * (0.8 + 0.2 * cos(quick.r * 6.0));
    albedo = tint.rgb * 0.04;
  }

  // Beads of rain on whatever is smooth, on its upper sides.
  float smooth_ = step(2.5, made) * step(made, 4.5);
  if (smooth_ > 0.0 && d < 16.0) {
    vec2 p = abs(N.y) > 0.6 ? vPos.xz : at;
    float bead = smoothstep(0.60, 0.68, texture(tMacro, p * 9.0 + own).r * 0.6 + texture(tMacro, p * 21.0).g * 0.4) * smoothstep(16.0, 8.0, d);
    N = normalize(N + (texture(tMacro, p * 33.0).rgb - 0.5) * 1.3 * bead);
  }

  vec3 color = byDay(vPos, N, V, albedo, max(rough, 0.2), shine, open) + glows;
  if (through > 0.0) color += albedo * through * (uSky * skyOn(N, skyPast(vPos)).y + lampsOn(vPos, -N));
  float f = 0.045 + 0.955 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
  if (!inPassage(vPos)) {
    color += streetIn(vPos, reflect(-V, N)) * (min(f * 1.2, 0.85) * gloss * mix(open, 1.0, 0.4));
    color += lampsIn(vPos, N, V, max(rough, 0.13)) * (0.05 * min(gloss, 1.0) * open);
    if (uSunLight.g > 0.0) {
      vec3 toSun = uSun.xyz - vPos, R = reflect(-V, N);
      color += uSunLight * (gloss * f * sunPast(vPos) * (exp((dot(R, normalize(sunAt(vPos + R * 40.0) - vPos)) - 1.0) * mix(30.0, 260.0, smoothstep(0.45, 0.12, rough))) * 0.5) / dot(toSun, toSun));
    }
  }
  outColor = throughDay(color, d, vPos);
}
`,dt=`// Pale dressed stone after a hundred and fifty years in a city: joints no wider than a blade,
// deep grooves on the ground floor, soot where the rain never comes, runs where it always does.
#include "seen"
#include "stone"
uniform vec3 uMortar;
layout(location = 0) out vec4 outColor;

float number1(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  bool within = inPassage(vPos);
  // The rows of houses run down the street; the two at its ends stand across it.
  float across = step(abs(vNormal.x), abs(vNormal.z));
  vec2 at = vec2(mix(vPos.z, vPos.x, across), vPos.y);
  vec2 grain = vec2(length(vec2(dFdx(at.x), dFdy(at.x))), length(vec2(dFdx(at.y), dFdy(at.y))));

  const float COURSE = 0.42, LONG = 0.92;
  float row = floor(at.y / COURSE);
  float shift = number1(vec2(row, vStone.x * 40.0));
  vec2 cell = vec2(floor(at.x / LONG + shift), row), in_ = vec2(fract(at.x / LONG + shift), fract(at.y / COURSE)) * vec2(LONG, COURSE);
  vec2 edge = min(in_, vec2(LONG, COURSE) - in_);
  float own = number1(cell + vStone.x * 17.0);
  // Only where there is a wall to be built of blocks; the passage is cut stone by itself.
  float built = within ? 0.0 : 1.0 - smoothstep(0.2, 0.7, abs(N.y));
  built *= 1.0 - step(-uMouth.z - 0.1, -vPos.z) * step(-vPos.z, -uMouth.z + 0.6) * step(length(vec2(vPos.x, max(vPos.y - (uMouth.y - uMouth.x), 0.0))), uMouth.x + 0.62) * step(vPos.y, uMouth.y + 0.65);

  // Every block has a piece of the tile of its own.
  vec3 w = N * N;
  w *= w;
  w /= w.x + w.y + w.z;
  vec2 lies = w.y > 0.5 ? vPos.xz : at;
  vec2 piece = fract((within ? vStone.x : own) * vec2(13.137, 7.731)) * 7.0;
  vec2 bump;
  Skin skin = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  lay(skin, lies / uTile + piece, dFdx(lies) / uTile, dFdy(lies) / uTile, 1.0, bump);
  vec3 along = across > 0.5 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0);
  skin.normal = normalize(N + (w.y > 0.5 ? vec3(bump.x, 0.0, bump.y) : along * bump.x + vec3(0.0, bump.y, 0.0)));
  addMortar(skin, uMortar);

  vec2 lines = clamp(1.0 - (edge - 0.0025) / max(grain * 1.2, 0.003), 0.0, 1.0) * min(vec2(1.0), 0.007 / max(grain, 1e-4));
  float joint = max(lines.x, lines.y) * built;
  // The ground floor is laid in heavy courses.
  float low = built * (1.0 - smoothstep(4.02, 4.06, vPos.y)) * step(0.5, vPos.y) * (1.0 - step(0.5, vStone.y));
  float groove = (1.0 - smoothstep(0.012, 0.020 + grain.y, edge.y)) * low * min(1.0, 0.05 / max(grain.y, 1e-4));
  joint = max(joint, groove);
  skin.normal = normalize(skin.normal + vec3(0.0, sign(in_.y - 0.5 * COURSE) * 0.7 * groove, 0.0));

  vec4 slow = texture(tMacro, at * vec2(0.043, 0.051) + vStone.x), mid = texture(tMacro, at * vec2(0.17, 0.13) + 0.3), quick = texture(tMacro, at * 0.71);
  vec3 albedo = skin.color * tint.rgb * 2.0 * (0.90 + 0.20 * (within ? 0.5 : own));
  albedo *= 0.72 + 0.56 * slow.a;
  // Runs below every sill, soot under every cornice.
  float runs = smoothstep(0.50, 0.72, texture(tMacro, vec2(at.x * 0.61 + 0.05 * (quick.r - 0.5), at.y * 0.041 + 0.2)).g) * (1.0 - smoothstep(0.3, 0.8, abs(N.y)));
  float soot = smoothstep(0.42, 0.70, mid.g * 0.55 + slow.r * 0.50 + 0.35 * (1.0 - tint.a) - 0.10 * N.y);
  albedo *= mix(vec3(1.0), vec3(0.50, 0.48, 0.455), 0.62 * runs + 0.0);
  albedo = mix(albedo, vec3(0.040, 0.038, 0.035) * (0.7 + 0.6 * quick.g), 0.55 * soot);
  albedo *= 1.0 - 0.62 * joint;
  // The foot of a wall is wet and dirty, and what lies flat is black.
  float foot = 1.0 - smoothstep(0.05, 1.0, vPos.y + 0.9 * (mid.r - 0.5));
  albedo *= mix(vec3(1.0), vec3(0.46, 0.45, 0.43), foot);
  albedo *= mix(1.0, 0.42, smoothstep(0.4, 0.9, N.y));
  float rough = mix(skin.rough, 0.34, 0.6 * foot + 0.3 * runs);

  vec3 color = byDay(vPos, skin.normal, toEye / d, albedo, rough, 0.03, tint.a * mix(1.0, skin.open, 0.7) * (1.0 - 0.45 * joint));
  outColor = throughDay(color, d, vPos);
}
`,en=`// The light of the street itself: two rows of lamps, shops that are still lit, and the torch
// that burns under the old gate. A lamp hands over to the next one halfway, so that never more
// than two of a row are worked out.
uniform vec4 uRow[2];       // x of a row, how far along (s) its first lamp stands, metres to the next, how high they hang
uniform vec4 uShop[3];      // x of the front, from where to where, how strongly
uniform vec3 uLampLight;    // a white sheet one metre from a lamp
uniform vec3 uShopLight;
uniform vec4 uTorchAt;      // the torch under the gate: where, and how strongly it burns just now

vec3 lampsOn(vec3 P, vec3 N) {
  float s = -P.z, lamps = 0.0, shops = 0.0;
  for (int row = 0; row < 2; row++) {
    vec4 r = uRow[row];
    float k = (s - r.y) / r.z, first = floor(k);
    for (int n = 0; n < 2; n++) {
      float which = max(first + float(n), 0.0);
      vec3 to = vec3(r.x, r.w, -(r.y + which * r.z)) - P;
      float d2 = dot(to, to);
      lamps += max(dot(N, to) * inversesqrt(d2) + 0.06, 0.0) / (d2 + 0.25) * smoothstep(1.0, 0.45, abs(k - which)) ;
    }
  }
  for (int i = 0; i < 3; i++) {
    vec4 shop = uShop[i];
    vec3 to = vec3(shop.x - P.x, 1.75 - P.y, 0.0);
    float r2 = dot(to, to) + 0.35, a = s - shop.y, b = shop.z - s;
    // A long low window: what a line of light gives.
    float seen_ = b / sqrt(b * b + r2) + a / sqrt(a * a + r2);
    shops += shop.w * max(seen_, 0.0) * max(dot(N, to) * inversesqrt(r2) + 0.10, 0.0) / r2;
  }
  vec3 light = uLampLight * lamps + uShopLight * shops;
  if (uTorchAt.w > 0.0 && P.y < 3.0 && P.z < uGate.x + 9.0) {
    vec3 to = uTorchAt.xyz - P;
    float d2 = dot(to, to);
    float there = 1.0;
    if (P.z > uGate.x) {
      // From outside one sees it only through the arch.
      vec3 at = P + to * clamp((P.z - uGate.x) / (P.z - uTorchAt.z), 0.0, 1.0);
      float top = uGate.z + (uGate.w - uGate.z) * sqrt(max(0.0, 1.0 - at.x * at.x / (uGate.y * uGate.y)));
      there = smoothstep(uGate.y + 0.12, uGate.y - 0.22, abs(at.x)) * smoothstep(top + 0.15, top - 0.25, at.y);
    } else there = smoothstep(uGate.y + 0.5, uGate.y + 0.2, abs(P.x));
    light += vec3(1.0, 0.50, 0.17) * (uTorchAt.w * there * max(dot(N, to) * inversesqrt(d2) + 0.12, 0.0) / (d2 + 0.2));
  }
  return light;
}
`,tn=`// A window: its frame, the glass, and behind it a room that is worked out from the line of
// sight, so that one looks up to its ceiling from the street. Where nobody is, the evening.
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec2 vAt;
flat in vec2 vSize;
flat in vec4 vOwn;
uniform sampler2D tMacro;
uniform float uTime;
uniform vec3 uHomes;       // the light in the rooms
uniform vec3 uEvening;     // the sky as an old pane shows it
layout(location = 0) out vec4 outColor;

float number1(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
// How much of a pixel a bar of this width covers, whose middle is so far off.
float bar(float off, float half_, float grain) {
  return clamp((half_ - abs(off)) / max(grain, 1e-4) + 0.5, 0.0, 1.0) * min(1.0, 2.0 * half_ / max(grain, 1e-4) + 0.0);
}

void main() {
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d, N = normalize(vNormal), T = normalize(cross(vec3(0.0, 1.0, 0.0), N));
  float seed = vOwn.x * 100.0, lit = vOwn.y, warm = vOwn.z, kind = vOwn.w;
  float half_ = vSize.x, high = vSize.y, x = vAt.x, y = vAt.y;
  vec2 grain = vec2(length(vec2(dFdx(x), dFdy(x))), length(vec2(dFdx(y), dFdy(y))));
  bool shop = kind > 0.5 && kind < 1.5, roof = kind > 1.5 && kind < 2.5;

  // ---- its frame
  float wood = max(bar(abs(x) - half_ + 0.03, 0.035, grain.x), max(bar(y - 0.03, 0.05, grain.y), bar(y - high + 0.02, 0.04, grain.y)));
  if (shop) {
    float each = 2.0 * half_ / max(1.0, floor(half_ * 2.0 / 1.25));
    float post = abs(fract((x + half_) / each + 0.5) - 0.5) * each;
    wood = max(wood, bar(post, 0.022, grain.x));
    wood = max(wood, bar(y - high + 0.62, 0.025, grain.y));
  } else {
    float middle = bar(x, 0.042, grain.x);
    float each = roof ? high / 3.0 : (high - 0.42) / 4.0, from = roof ? 0.0 : 0.42;
    float up = (y - from) / each, line = abs(fract(up + 0.5) - 0.5) * each;
    wood = max(wood, max(middle, bar(line, 0.014, grain.y) * step(from - 0.1, y)));
    if (!roof) wood = max(wood, (1.0 - smoothstep(0.36, 0.38 + grain.y, y)) * step(1.9, high) * 0.96);   // panels below
  }
  vec3 paint = mix(vec3(0.34, 0.33, 0.30), vec3(0.20, 0.20, 0.19), number1(seed + 3.0));
  if (shop) paint = vec3(0.030, 0.026, 0.024);
  vec3 frame = byDay(vPos, N, V, paint, 0.5, 0.04, 0.55 + 0.45 * smoothstep(0.0, 0.5, high - y));

  // ---- the room behind it
  vec3 way = vec3(dot(-V, T), -V.y, max(dot(V, N), 0.02));
  float deep = shop ? 4.5 : roof ? 2.4 : 3.6, wide = shop ? half_ + 0.02 : 1.7 + 0.6 * number1(seed + 1.0);
  float ceil_ = high + (shop ? 0.05 : 0.40), floor_ = shop ? -0.4 : 0.0;
  vec3 room = vec3(0.0);
  float beside = shop ? 0.0 : (number1(seed + 2.0) - 0.5) * (wide - half_) * 1.6;
  if (lit > 0.0) {
    float px = x + beside;
    float tx = ((way.x > 0.0 ? wide : -wide) - px) / (abs(way.x) < 1e-3 ? 1e-3 : way.x);
    float ty = ((way.y > 0.0 ? ceil_ : floor_) - y) / (abs(way.y) < 1e-3 ? 1e-3 : way.y);
    float tz = deep / way.z, t = min(min(abs(tx), abs(ty)), tz);
    vec3 at = vec3(px, y, 0.0) + way * t;
    vec3 lamp = shop ? vec3(floor(at.x / 1.6 + 0.5) * 1.6, ceil_ - 0.35, 1.4) : vec3((number1(seed + 5.0) - 0.5) * wide, ceil_ - 0.55 - 0.5 * number1(seed + 6.0), deep * 0.55);
    vec3 to = lamp - at;
    float near = 1.0 / (0.55 + dot(to, to));
    vec3 wall = mix(vec3(0.62, 0.50, 0.36), vec3(0.50, 0.44, 0.38), number1(seed + 7.0));
    if (t == abs(ty)) wall = way.y > 0.0 ? vec3(0.80, 0.74, 0.62) : vec3(0.22, 0.15, 0.09);
    else if (t == tz) {
      // Shelves, a picture, a door: whatever stands there is darker than its wall.
      vec2 q = vec2(at.x * (shop ? 2.6 : 1.1) + seed, at.y * (shop ? 2.2 : 1.3));
      float things = step(0.52, number1(floor(q.x) * 7.0 + floor(q.y) * 13.0 + floor(seed))) * step(0.10, fract(q.x)) * step(0.10, fract(q.y));
      wall *= mix(1.0, shop ? 0.25 : 0.38, things * (shop ? 1.0 : step(at.y, 1.9)));
      if (shop) wall *= 0.55 + 1.1 * number1(floor(q.x * 3.0) + floor(q.y) * 31.0);
    }
    room = wall * (0.16 + (shop ? 1.5 : 2.1) * near);
    // The lamp itself.
    vec3 from = vec3(px, y, 0.0) - lamp;
    float b = dot(from, way), c = dot(from, from);
    float miss = sqrt(max(c - b * b / dot(way, way), 0.0));
    room += vec3(1.0, 0.86, 0.60) * (smoothstep(shop ? 0.10 : 0.17, 0.02, miss) * (shop ? 7.0 : 5.0));
    // Curtains hang at its sides, and before some of them a thin one everywhere.
    if (!shop) {
      float drawn = mix(0.10, 0.62, number1(seed + 8.0) * number1(seed + 9.0));
      float folds = 0.55 + 0.45 * sin(x * 58.0 + 5.0 * texture(tMacro, vec2(x * 0.5 + seed, y * 0.06)).r);
      float cloth = smoothstep(half_ * (1.0 - drawn) - 0.03, half_ * (1.0 - drawn) + 0.03, abs(x)) * step(0.25, number1(seed + 10.0));
      float net = 0.75 * step(0.62, number1(seed + 11.0)) ;
      vec3 veil = vec3(0.66, 0.52, 0.36) * (0.30 + 0.55 * folds) * (0.55 + 0.45 * smoothstep(0.0, high, y));
      room = mix(room, veil * 1.1, max(cloth * 0.92, net));
      // Somebody walks by in there.
      if (number1(seed + 12.0) > 0.82) {
        float walk = sin(uTime * 0.23 + seed) * 1.4, body = smoothstep(0.24, 0.16, length(vec2(x - walk, max(y - 1.05, 0.0) * 0.8)));
        float head = smoothstep(0.13, 0.10, length(vec2(x - walk - 0.02, y - 1.52)));
        room *= 1.0 - 0.72 * max(body, head);
      }
    }
    float shake = warm < 0.2 ? 0.55 + 0.45 * texture(tMacro, vec2(uTime * 0.31 + seed, 0.37)).r * (0.7 + 0.6 * texture(tMacro, vec2(uTime * 0.9, seed)).b) : 1.0;
    room *= mix(vec3(0.42, 0.62, 1.0) * 0.08 * uHomes.g, uHomes, smoothstep(0.1, 0.5, warm)) * lit * shake * (shop ? 0.85 : 1.0);
  }
  if (kind > 2.5) {
    // A telephone that still shines.
    outColor = throughDay(vec3(0.75, 0.90, 1.0) * 5.0 * lit * smoothstep(0.0, 0.012, half_ - abs(x)) * smoothstep(0.0, 0.012, min(y, high - y)), d, vPos);
    return;
  }

  // ---- the glass: never quite flat, each pane its own way
  vec2 leaf = vec2(step(0.0, x), floor(y / 0.55));
  vec2 bow = (vec2(number1(seed + leaf.x * 3.0 + leaf.y * 7.0), number1(seed + leaf.y * 5.0 + leaf.x)) - 0.5) * 0.035 + (texture(tMacro, vec2(x, y) * 0.5 + seed).rg - 0.5) * 0.020;
  vec3 G = normalize(N + T * bow.x + vec3(0.0, bow.y, 0.0)), R = reflect(-V, G);
  float f = 0.05 + 0.95 * pow(1.0 - clamp(dot(G, V), 0.0, 1.0), 5.0);
  // Over the roofs across the street it is the sky one sees in it.
  float over = vPos.y + 23.0 * R.y / max(length(R.xz), 0.05);
  vec3 image = mix(uBounce * 0.10 + uEvening * 0.12, uEvening, smoothstep(15.0, 25.0, over));
  if (uSunLight.g > 0.0) {
    vec3 L = normalize(sunAt(vPos + R * 40.0) - vPos), toSun = uSun.xyz - vPos;
    image += uSunLight * (0.45 * exp((dot(R, L) - 1.0) * 420.0) + 0.05 * exp((dot(R, L) - 1.0) * 40.0)) / dot(toSun, toSun);
  }
  vec3 color = room * (1.0 - f) + image * min(f * 1.6, 1.0) + uEvening * 0.010;
  if (uTorch + uFlash > 0.0) color += byPhone(vPos, G, V, vec3(0.01), 0.12, 0.05, 1.0);
  color = mix(color, frame, clamp(wood, 0.0, 1.0));
  outColor = throughDay(color, d, vPos);
}
`,nn=`in vec4 pane;   // metres from the middle and from the sill; half its width, its height
in vec4 own;    // a number; how brightly somebody lives there; how warm that light is; what is behind it
out vec3 vPos;
out vec3 vNormal;
out vec2 vAt;
flat out vec2 vSize;
flat out vec4 vOwn;
void main() {
  vPos = position;
  vNormal = normal;
  vAt = pane.xy;
  vSize = pane.zw;
  vOwn = own;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`,rn=`// Wrought iron before the windows: bars, a hand rail, and rings between them. Seen through.
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
in vec2 vStone;   // a number, and how far up: 0 its foot, 1 its hand rail
layout(location = 0) out vec4 outColor;

float bar(float off, float half_, float grain) {
  return clamp((half_ - abs(off)) / max(grain, 1e-4) + 0.5, 0.0, 1.0) * min(1.0, 2.0 * half_ / max(grain, 1e-4));
}
float ring(vec2 p, float r, float half_, float grain) {
  return bar(length(p) - r, half_, grain);
}

void main() {
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  float u = abs(vNormal.x) > abs(vNormal.z) ? vPos.z : vPos.x, y = vStone.y * 0.92;
  float gu = length(vec2(dFdx(u), dFdy(u))), gy = length(vec2(dFdx(y), dFdy(y))), g = max(gu, gy);
  const float EACH = 0.118;
  float c = (fract(u / EACH) - 0.5) * EACH, k = floor(u / EACH);
  float there = bar(c, 0.0075, gu) * step(y, 0.90);
  there = max(there, bar(y - 0.895, 0.020, gy));
  there = max(there, bar(y - 0.10, 0.010, gy));
  there = max(there, bar(y - 0.70, 0.008, gy));
  // Between the upper bars rings, below them scrolls that hold one another.
  float between = (fract(u / EACH + 0.5) - 0.5) * EACH;
  there = max(there, ring(vec2(between, y - 0.79), 0.050, 0.006, g));
  float odd = mod(k, 2.0) * 2.0 - 1.0;
  there = max(there, ring(vec2(c + 0.030 * odd, y - 0.42), 0.055, 0.007, g) * step(abs(y - 0.42), 0.06));
  there = max(there, ring(vec2(c - 0.030 * odd, y - 0.28), 0.055, 0.007, g) * step(abs(y - 0.28), 0.06));
  if (there < 0.04) discard;
  vec3 N = normalize(vNormal);
  vec3 V = toEye / d;
  if (dot(N, V) < 0.0) N = -N;
  vec3 color = byDay(vPos, normalize(N + vec3(0.0, 0.35, 0.0)), V, vec3(0.022, 0.024, 0.023), 0.45, 0.05, 0.85);
  outColor = vec4(throughDay(color, d, vPos).rgb, there >= 0.94 ? max(d, 1.0) : there);
}
`,an=`// What a smooth wet thing shows of the street round it: the sky over the roofs, the dark
// fronts with their warm foot, and the lamps as points of light.
uniform vec3 uEvening;     // the sky
uniform vec2 uFronts;      // x of both rows of houses

vec3 streetIn(vec3 P, vec3 R) {
  float t = min((R.x > 0.0 ? uFronts.y - P.x : uFronts.x - P.x) / (abs(R.x) < 1e-3 ? 1e-3 : R.x), 140.0);
  float high = P.y + R.y * t;
  vec3 house = uBounce * 0.16 + uEvening * 0.10 + uShopLight * (0.012 * smoothstep(3.6, 2.4, high) * smoothstep(0.0, 0.8, high));
  vec3 seen = mix(house, uEvening, smoothstep(17.0, 23.0, high));
  return mix(uBounce * 0.05, seen, smoothstep(-0.14, 0.02, R.y));
}

vec3 lampsIn(vec3 P, vec3 N, vec3 V, float rough) {
  float s = -P.z, sum = 0.0;
  for (int row = 0; row < 2; row++) {
    vec4 r = uRow[row];
    float k = (s - r.y) / r.z, first = floor(k);
    for (int n = 0; n < 3; n++) {
      float which = max(first + float(n) - 0.0, 0.0);
      vec3 to = vec3(r.x, r.w, -(r.y + which * r.z)) - P;
      float d2 = dot(to, to);
      vec3 L = to * inversesqrt(d2);
      sum += glint(N, L, V, rough) * max(dot(N, L), 0.0) / (d2 + 0.25) * smoothstep(2.0, 1.2, abs(k - which));
    }
  }
  return uLampLight * sum;
}
`,on=`// What keeps the sky off: the houses across the street, the pit, the vault of the gate.
uniform vec4 uHollow;       // the pit: half its width, z of its near and far edge, how deep
uniform vec4 uGate;         // the old gate: z of its front; half its arch; where that springs; how high it is
uniform vec4 uRoof;         // the wings when they are close over somebody: where, how far they reach

vec3 skyPast(vec3 P) {
  float high = smoothstep(-1.0, 17.0, P.y);
  vec3 seen = mix(vec3(0.50, 0.50, 0.66), vec3(1.0), high);
  // Down in the pit only a strip of it is left.
  float down = smoothstep(0.0, uHollow.w, -P.y) * step(P.z, uHollow.y + 0.05) * step(uHollow.z - 0.3, P.z);
  seen *= 1.0 - 0.62 * down;
  // And under the gate none.
  float in_ = smoothstep(0.35, -1.7, P.z - uGate.x) * step(abs(P.x), uGate.y + 0.30) * step(P.y, uGate.w + 0.30);
  seen *= 1.0 - 0.985 * in_;
  if (uRoof.w > 0.0) {
    vec3 to = P - uRoof.xyz;
    to.y *= 0.5;
    seen *= 1.0 - 0.88 * exp(-dot(to, to) / (uRoof.w * uRoof.w));
  }
  return seen;
}

float sunPast(vec3 P) {
  float in_ = smoothstep(0.2, -1.0, P.z - uGate.x) * step(abs(P.x), uGate.y + 0.30) * step(P.y, uGate.w + 0.30);
  return 1.0 - in_;
}
`,sn=`// Her mantles are lost in the clouds they grow out of: far from the cut, at its top, and here and
// there where a torn piece drifts before them. What one sees there is the evening sky itself.
#define TAP(uv) textureLod(tClouds, uv, 2.0)
#include "heaven"
uniform mat4 uInto;       // from the world to her own space
uniform vec4 uLost;       // metres past the edge where that begins and where nothing is left; how far the cut is open; how much of all this
uniform float uLow;       // how far down its tip has come
uniform vec4 uGlowAt;     // her light as the whole street has it: the damp air round it glows
uniform vec3 uGlowLight;

// Half the opening, as she hangs there.
float halfAt(float y) {
  float q = y > 4.0 ? (y - 4.0) / 17.6 : (4.0 - y) / 30.0;
  return 7.8 * (y > 4.0 ? max(1.0 - q * q, 0.0) : max(1.0 - (sqrt(q * q + 0.0225) - 0.15) / 0.861, 0.0));
}

float veiled(vec3 P) {
  if (uLost.w <= 0.0) return 0.0;
  vec3 p = (uInto * vec4(P, 1.0)).xyz;
  vec2 at = p.xy * 0.0125 + uDrift.xy * 3.0;
  vec4 big = TAP(at), small = TAP(at * 2.6 + 0.4);
  float drift = big.r * 0.6 + small.a * 0.4 - 0.5;
  p.y = p.y < 2.9 ? 2.9 + (p.y - 2.9) / uLow : p.y;
  float past = abs(p.x) - halfAt(p.y) * uLost.z;
  // Toward her tip there is less and less of her.
  float low = smoothstep(-7.0, -24.0, p.y);
  float lost = smoothstep(uLost.x - 0.28 * uLost.y * low, uLost.y * (1.0 - 0.60 * low), past + 0.87 * uLost.y * drift * (1.0 - 0.5 * low) + 0.25 * max(-p.z - 2.0, 0.0));
  lost = max(lost, 0.96 * smoothstep(12.0, 21.5, p.y + 14.0 * drift + 0.30 * abs(p.x)));
  // Torn pieces: before the top, and before the right wing.
  float shred = smoothstep(0.46, 0.66, small.a * 0.5 + big.r * 0.5 + 0.02);
  float where = max(smoothstep(9.0, 16.0, p.y + 0.15 * p.x), smoothstep(6.0, 12.0, p.x) * smoothstep(3.0, 9.0, p.y));
  lost = max(lost, 0.75 * shred * where);
  return clamp(lost * uLost.w, 0.0, 1.0);
}

vec3 inHeaven(vec3 P, float lost) {
  if (lost < 0.004) return vec3(0.0);
  // As the sky itself is drawn (sky.frag.glsl), or one would see the wings as holes in it.
  vec3 ray = normalize(P - cameraPosition);
  float thick, from = airFrom(ray, 90.0), clear = exp(-uThick * (90.0 - from));
  return heavenAt(ray, thick) * mix(clear, 1.0, 0.8) + uGrey * ((1.0 - clear) * 0.2) + uGlowLight * (glowOf(uGlowAt, ray, 90.0, from) * uThick * 0.16);
}
#define uVeil inHeaven(P, lost)
`,cn=`// The ground: asphalt that has been mended too often, a worn crossing, granite slabs on the
// pavements, old setts round the gate and in the passage; and on all of it a skin of water that
// pulls every light into a long streak.
#include "seen"
#include "wet"
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
in vec2 vStone;
uniform sampler2D tMacro;
uniform sampler2D tAsphalt;   // asphalt-tile.frag.glsl
uniform float uTime;
uniform vec4 uKerbs;       // x of both kerbs; where the crossing begins and ends
uniform vec4 uSoles[8];    // where something stands: xz, radius, how firmly
layout(location = 0) out vec4 outColor;

struct Ground {
  vec3 color;
  vec2 lean;       // how its surface leans
  float joint;     // 1 in a joint
  float high;      // 0 deep .. 1 worn smooth on top
};

// Stones in rows, each its own size and tone, rounded by feet and wheels.
Ground setts(vec2 p, vec2 size, float dome, float joint, float grain) {
  float row = floor(p.y / size.y);
  float own = number2(vec2(row, 3.7)), wide = size.x * (0.85 + 0.3 * number2(vec2(row, 9.1)));
  float x = p.x / wide + own * 7.0;
  vec2 cell = vec2(floor(x), row);
  vec2 q = vec2(fract(x) - 0.5, fract(p.y / size.y) - 0.5);
  q += (vec2(number2(cell + 5.0), number2(cell + 8.0)) - 0.5) * 0.08;
  vec2 edge = (0.5 - abs(q)) * vec2(wide, size.y);
  float near = min(edge.x, edge.y) + 0.010 * (texture(tMacro, p * 3.7).r - 0.5);
  float line = 1.0 - smoothstep(joint, joint * 2.4 + grain, near);
  Ground g;
  float tone = number2(cell + 1.3);
  g.color = mix(vec3(0.105, 0.102, 0.098), vec3(0.200, 0.190, 0.174), tone) * (0.75 + 0.5 * texture(tMacro, p * 1.7 + tone).a);
  g.lean = q * dome * smoothstep(0.0, 0.25, max(abs(q.x), abs(q.y)));
  g.joint = line;
  g.high = 1.0 - line;
  return g;
}

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec2 p = vPos.xz;
  float s = -p.y, grain = length(vec2(length(dFdx(p)), length(dFdy(p)))) * 0.7;
  bool within = inPassage(vPos);
  vec4 slow = texture(tMacro, p * 0.037 + 0.2), mid = texture(tMacro, p * 0.147 + 0.4), quick = texture(tMacro, p * 0.63);

  // ---- what lies where
  float pave_ = step(p.x, uKerbs.x) + step(uKerbs.y, p.x);
  float border = 0.16 * (quick.r - 0.5);
  float old = within ? 1.0 : smoothstep(-0.02, 0.02, min(min(5.55 - abs(p.x), s - 21.6), 35.6 - s) + 0.0) * (1.0 - pave_);
  // Asphalt: gravel in tar, polished where wheels go.
  vec4 stones = texture(tAsphalt, p / 0.93);
  vec2 bumps = (stones.gb - 0.5) * 2.0;
  float gravel = stones.a;
  vec3 color = mix(vec3(0.021, 0.021, 0.022), vec3(0.155, 0.148, 0.138), stones.r) * (0.70 + 0.60 * mid.a);
  // Where the wheels go the tar has come up between the stones.
  color *= mix(1.0, 0.72, smoothstep(0.42, 0.62, slow.g));
  vec2 lean = bumps * 0.55;
  float high = gravel, joint = 0.0;
  // Mended: pieces cut out and filled again, darker, with a seam of tar.
  vec2 field = vec2(floor((p.x + 0.8) / 3.1), floor((s + 1.7 * number2(vec2(floor((p.x + 0.8) / 3.1), 2.0))) / 4.3));
  vec2 in_ = vec2(fract((p.x + 0.8) / 3.1), fract((s + 1.7 * number2(vec2(field.x, 2.0))) / 4.3));
  float chosen = number2(field + 4.4);
  vec2 hem = min(in_ - vec2(0.10, 0.18), vec2(0.72, 0.80) - in_) * vec2(3.1, 4.3);
  float mended = step(0.66, chosen) * smoothstep(-0.01, 0.01, min(hem.x, hem.y) + 0.02 * (quick.g - 0.5));
  color *= mix(1.0, 0.55 + 0.7 * number2(field), mended);
  float seam = step(0.66, chosen) * smoothstep(0.040, 0.015, abs(min(hem.x, hem.y) + 0.02 * (quick.g - 0.5)));
  // And a long crack that was poured out with tar.
  float crack = abs(p.x - 2.6 + 0.9 * (texture(tMacro, vec2(0.3, s * 0.021)).r - 0.5) * 2.0 + 0.12 * (quick.b - 0.5));
  seam = max(seam, smoothstep(0.035, 0.012, crack) * step(0.45, texture(tMacro, vec2(0.7, s * 0.05)).g));
  color = mix(color, vec3(0.013), seam * 0.85);
  lean *= 1.0 - 0.8 * seam;
  // White paint, worn off by wheels.
  float worn = smoothstep(0.30, 0.62, (1.0 - gravel) * 0.42 + mid.g * 0.62 + 0.16 * (quick.r - 0.5));
  float stripe = smoothstep(0.26 + grain, 0.25, abs(fract((p.x + 0.55) / 1.02) - 0.5) * 1.02);
  float white = stripe * smoothstep(-0.02 - grain, 0.02, min(s - uKerbs.z, uKerbs.w - s)) * smoothstep(-0.05, 0.05, min(p.x - uKerbs.x - 0.55, uKerbs.y - 0.55 - p.x));
  float dash = smoothstep(0.065 + grain, 0.055, abs(p.x - 1.1)) * step(fract((s - 36.5) / 4.5), 0.4) * step(36.5, s) * min(1.0, 0.13 / grain);
  color = mix(color, vec3(0.40, 0.39, 0.37) * (0.7 + 0.6 * mid.r), max(white, dash) * (1.0 - 0.72 * worn));
  high = max(high, 0.62 * max(white, dash));

  if (old > 0.0 || pave_ > 0.5) {
    Ground g;
    if (pave_ > 0.5) {
      // Slabs of granite, laid across.
      g = setts(vec2(p.y, p.x), vec2(0.84, 0.52), 0.02, 0.004, grain);
      g.color *= 1.05;
    } else g = setts(p + (mid.rg - 0.5) * 0.12, within ? vec2(0.17, 0.115) : vec2(0.21, 0.150), 0.42, 0.007, grain);
    vec3 dirt = vec3(0.022, 0.020, 0.016);
    g.color = mix(g.color, dirt, g.joint * 0.9);
    color = mix(color, g.color, max(old, pave_));
    lean = mix(lean, g.lean * smoothstep(34.0, 10.0, d) + bumps * 0.12, max(old, pave_));
    joint = g.joint * max(old, pave_);
    high = mix(high, g.high, max(old, pave_));
  }

  // ---- water: in the gutters, in every hollow, and a film of it everywhere else
  float gutter = within ? 0.0 : (smoothstep(0.55, 0.05, abs(p.x - uKerbs.x - 0.10)) + smoothstep(0.55, 0.05, abs(p.x - uKerbs.y + 0.10))) * (1.0 - pave_);
  float hollow = (slow.r - 0.5) * 1.05 + (mid.b - 0.5) * 0.62 + (quick.g - 0.5) * 0.16;
  float depth = hollow - mix(0.115, 0.20, within ? 1.0 : pave_) + 0.30 * gutter - 0.10 * (high - 0.5) - 0.05 * old + 0.03 * joint;
  float water = smoothstep(-0.004, 0.030, depth);
  float film = (within ? smoothstep(3.2, 7.2, s) * 0.75 : 1.0) * (0.66 + 0.34 * smoothstep(-0.32, 0.05, depth));
  color *= mix(1.0, 0.50, film);
  color = mix(color, color * 0.62 + vec3(0.0020, 0.0019, 0.0016), water);

  float open = tint.a * (1.0 - 0.45 * joint);
  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = p - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    open *= 1.0 - uSoles[i].w * (0.70 * exp(-r2 * 1.6) + 0.28 * exp(-r2 * 0.18));
  }

  vec3 lies = normalize(N + vec3(lean.x, 0.0, lean.y) * (1.0 - water));
  vec3 lit = color * dayAcross(vPos, lies, open);
  if (uTorch + uFlash > 0.0 && d < 18.0) lit += byPhone(vPos, lies, V, color, mix(0.42, 0.20, film), 0.05, open);

  // ---- what stands in it. The film follows the gravel, so a light becomes a streak toward whoever looks.
  vec2 swell = vec2(0.0);
  if (water > 0.0) swell = (texture(tMacro, p * 1.7 + uTime * vec2(0.021, 0.013)).rg - 0.5) * 0.010 + drops(p, uTime, 2.6);
  vec2 rises = (texture(tMacro, p * 1.13 + 0.7).rg - 0.5) * 0.05 + lean * 0.10;
  vec3 M = normalize(N + vec3(mix(rises, swell, water), 0.0).xzy);
  vec3 toward = normalize(vec3(V.x, 0.0, V.z) + 1e-5);
  float spread = mix(mix(0.060, 0.105, 1.0 - film) , 0.010, water) * mix(1.0, 1.5, old * (1.0 - water));
  float jitter = number2(floor(gl_FragCoord.xy)) - 0.5;
  vec3 image = vec3(0.0);
  float all = 0.0;
  for (int i = 0; i < 5; i++) {
    float t = (float(i) - 2.0 + jitter) * 0.5, weight = exp(-t * t * 1.7);
    vec3 R = reflect(-V, normalize(M + toward * (t * spread)));
    image += min(imageAt(vPos, R, 24.0, mix(2.0, 0.4, water)), 30.0) * weight;
    all += weight;
  }
  image /= all;
  if (within) image *= smoothstep(-0.3, 1.0, s - 1.0);
  float shines = mirrors(normalize(mix(N, V, 0.02)), V) * mix(film * mix(0.62, 0.30, max(joint, 0.0)) * mix(0.75, 1.0, high), 1.0, water) * mix(open, 1.0, 0.5);
  outColor = throughDay(lit + image * min(shines, 0.92), d, vPos);
}
`,ln=`// The inside of the cut: torn cloud that is lit from within, and in its middle the light.
in vec4 vCut;
in vec2 vHigh;
centroid in vec4 vAir;
centroid in float vFar;
uniform sampler2D tMacro;
uniform float uTime;
uniform vec3 uCore;       // the light itself
uniform vec3 uWall;       // the inside of the cloud, away from it
uniform float uAround;    // how far it shines into the clouds beside it: not where wings hang before them
uniform float uRoom;      // 1 when it stands behind the bound one: straight, and whole
layout(location = 0) out vec4 outColor;

void main() {
  float x = vCut.x, past = vCut.y, half_ = vCut.z, wide = vCut.w;
  vec2 at = vec2(x, vHigh.x);
  vec4 slow = texture(tMacro, at * 0.027 + vec2(0.17, uTime * 0.0021));
  vec4 mid = texture(tMacro, at * vec2(0.071, 0.057) + 0.34 * (slow.rg - 0.5) - vec2(0.0, uTime * 0.0040));
  vec4 fine = texture(tMacro, at * vec2(0.190, 0.23) + 0.42 * (mid.rg - 0.5) + vec2(uTime * 0.003, 0.0));
  float opened = smoothstep(0.4, 3.0, half_);

  // It does not run straight, and it is torn at both sides.
  float aside = x - (1.0 - 0.8 * uRoom) * (wide * mix(0.5, 1.0, opened) * 1.7 + 0.22 * min(half_, 3.0)) * (texture(tMacro, vec2(0.13, vHigh.x * 0.049)).r - 0.5) * 2.0
              - vHigh.y * 0.9 * min(half_, 1.0) * (texture(tMacro, vec2(0.71, vHigh.x * 0.137)).g - 0.5);
  float torn = wide * mix(1.0, 0.45 + 1.1 * mid.b + 0.6 * (fine.b - 0.5), 0.6 + 0.4 * opened);
  float r = length(vec2(aside, past * 1.2)) / max(torn, 1e-3);
  // Here it breaks through, there a cloud stands before it.
  float breaks = mix(1.0, mix(0.10, 1.0, smoothstep(0.36, 0.56, texture(tMacro, vec2(0.41 + uTime * 0.0007, vHigh.x * mix(0.115, 0.061, opened))).g * 0.6 + mid.a * 0.4)), max(opened, vHigh.y) * (1.0 - 0.8 * uRoom));
  float core = exp(-r * r * 0.9) * smoothstep(0.0, 0.42, wide) * breaks;
  float d = length(vec2(max(abs(aside) - wide * 0.8, 0.0), past));
  float near = exp(-d * 1.15), glow = exp(-d * 0.36), far_ = 1.0 / (1.0 + d * d * 0.09);

  // Folds of cloud: their edges toward the light burn, what lies behind them is brown shade.
  float folds = mid.r * 0.50 + fine.g * 0.12 + slow.b * 0.38;
  float lit = smoothstep(0.30, 0.70, folds);
  vec3 wall = uWall * (0.45 + 0.75 * lit) * (0.10 + 1.2 * far_ * far_) + uCore * vec3(1.0, 0.76, 0.50) * (glow * mix(0.18, 0.11, smoothstep(1.5, 5.0, half_)) * (0.45 + 0.85 * lit));
  float within = smoothstep(-1.60, -0.40, half_ - abs(x) + 1.1 * (fine.r - 0.5)) * smoothstep(0.15, 1.3, half_) * vHigh.y * mix(smoothstep(20.5, 15.0, vHigh.x), 1.0, uRoom);

  // Past the edges it only shines through what cloud there is.
  float thin = 0.45 + 1.1 * smoothstep(0.70, 0.30, slow.a * 0.6 + mid.g * 0.4);
  float ends = smoothstep(12.0, 5.0, max(abs(x) - half_, 0.0)) * smoothstep(15.0, 7.0, past);
  // At its top it is lost in the clouds, once there is more than a light.
  float top = mix(1.0, smoothstep(19.5, 10.0, vHigh.x), vHigh.y);
  vec3 light = uCore * (core + near * 0.11) + uCore * vec3(1.0, 0.86, 0.66) * ((glow * 0.030 + far_ * 0.010) * thin * ends * (1.0 - 0.7 * within) * mix(1.0, uAround, smoothstep(0.0, 1.5, max(abs(x) - half_, past))));
  outColor = vec4((wall * within + light * top) * vAir.a + vAir.rgb * within, within);
}
`,un=`// A ribbon that hangs on the two edges of the cut.
#include "day"
in vec4 cut;      // metres from the middle of the light; metres past the end; half the opening; half the light
in vec2 high;     // her own height; how much of the inside has formed
out vec4 vCut;
out vec2 vHigh;
centroid out vec4 vAir;
centroid out float vFar;
void main() {
  vCut = cut;
  vHigh = high;
  // Not lost in the cloud that hides her wings: it is what lights it.
  vec3 ray = position - cameraPosition;
  float d = length(ray), clear = exp(-uThick * max(d - airFrom(ray, d), 0.0));
  vAir = vec4(uGrey * (1.0 - clear), clear);
  vFar = d;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`,dn=`// What the damp air before the cut, and the lens, make of a light nobody can look into.
in vec4 vCut;
in vec2 vHigh;
centroid in vec4 vAir;
uniform sampler2D tMacro;
uniform float uTime;
uniform vec3 uCore;
uniform float uSpills;    // how much of it there is
layout(location = 0) out vec4 outColor;

void main() {
  float d = length(vec2(max(abs(vCut.x) - vCut.w * 0.6, 0.0), vCut.y));
  float ends = smoothstep(16.0, 8.0, abs(vCut.x)) * smoothstep(15.0, 7.0, vCut.y) * mix(1.0, smoothstep(19.5, 9.0, vHigh.x), vHigh.y);
  // The great eye stands before the light: there is next to none of it there, or one would not see it.
  ends *= 1.0 - 0.86 * vHigh.y * smoothstep(1.35, 0.55, length(vec2(vCut.x / (0.30 + 0.64 * min(vCut.z, 7.8)), (vHigh.x - 2.9) / (0.2 + 0.40 * min(vCut.z, 7.8)))));
  float drift = texture(tMacro, vec2(vCut.x, vHigh.x) * 0.043 + uTime * vec2(0.0017, -0.003)).r;
  float spill = 0.15 * exp(-d * 0.75) + 0.0120 * exp(-d * 0.24);
  outColor = vec4(uCore * vec3(1.0, 0.87, 0.68) * (uSpills * spill * (0.7 + 0.6 * drift) * ends * vAir.a * smoothstep(0.0, 0.30, vCut.w)), 1.0);
}
`,er=[`left`,`right`,`farLeft`,`farRight`],tr=[[-.95,-.55,21.6],[-4.1,3.6,16.6],[-6.8,6.6,11.4],[-8,7.6,5.8],[-7.3,6.8,.2],[-5.5,5.3,-5.4],[-3.8,3.8,-11.4],[-1.9,2.3,-18.2],[.12,.48,-26]],nr=tr.length,rr=tr[0][2],ir=tr[nr-1][2],U=2.9,ar=e=>T(.3,-.75,(e-ir)/(rr-ir))+.42*Math.sin(e*.29+.6);function or(e){let t=0;for(;t<nr-2&&tr[t+1][2]>e;)t++;let[[n,r,i],[a,o,s]]=[tr[t],tr[t+1]],c=D((i-e)/(i-s));return{left:T(n,a,c),right:T(r,o,c)}}var sr={left:{side:-1,chord:5.6,thick:.62,flight:[7.8,9.8,4.4],broad:2.2,sweep:[.76,.66,.18],off:0,back:0,tone:[.98,.86,.74],warm:.72},right:{side:1,chord:5.4,thick:.6,flight:[7.4,9.4,4.4],broad:2.15,sweep:[.72,.6,.16],off:0,back:0,tone:[.95,.82,.7],warm:.65},farLeft:{side:-1,chord:5.4,thick:.5,flight:[9.8,11.8,5],broad:2.6,sweep:[1,.82,.24],off:3.4,back:2.6,tone:[.8,.68,.56],warm:.4},farRight:{side:1,chord:5.2,thick:.5,flight:[9.4,11.4,5],broad:2.5,sweep:[.96,.78,.22],off:3.2,back:2.6,tone:[.76,.64,.52],warm:.35}},cr=([e,t,n],r)=>T(T(e,t,E(.05,.36,r)),n,E(.42,.95,r)),lr=({side:e,chord:t,thick:n,flight:r,broad:i,sweep:a})=>({length:49,closed:!1,lead:e<0?1:-1,build:e=>{let o=(.46+.54*E(0,.2,e))*(1-.6*E(.52,1,e));return{chord:t*o,thick:n*(.35+.65*o),flight:cr(r,e),broad:i*(.55+.45*o),sweep:cr(a,e)}}}),W=(e,t,n,r,i,a,o={})=>({face:1,at:e,length:t,wide:n,shape:r,frayed:i,lift:a,...o}),ur=[W(.012,.34,.15,.3,1,.14,{turned:-.12,close:.8}),W(.03,.6,.18,.3,.9,.09,{turned:.06,close:.8}),W(.08,.95,.24,.3,.45,.07,{turned:.2,close:.8,shows:.4}),W(.23,1.25,.27,.35,.3,.06,{turned:.46,close:.85,shows:.42}),W(.46,1.5,.255,.45,.3,.05,{turned:.76,close:.9,shows:.42}),W(.72,1.66,.24,.6,.3,.05,{turned:.95,shows:.4}),W(.95,1,.14,.9,.2,.04,{close:1.1,shows:.34})],dr=({chord:e,tone:[t,n,r],warm:i})=>({rows:ur,scale:e,lit:!0,hollow:!0,snug:1,uneven:1,wild:1,along:e=>T(1,.66,E(.5,.95,e))*T(.72,1,E(0,.2,e)),tone:(e,i,a,o,s,c)=>o?r-.06*a:T(t,n,E(.1,.7,c))-.14*a,colour:(e,t,n,r,a,o,s)=>D(i*E(.85,.05,o)+.2*n+.5*(s-.5))}),G=(e,t,n,r,i,a,o,s=.1,c=.4+.75*i)=>{let{left:l,right:u}=or(t);return{side:e,y:t,rises:n,end:r+e*.12*(u-l),chord:i,flight:a,arch:s,deep:c,eye:o}},ei=[G(-1,18.2,2.2,0,2.6,1.1,{at:.6,size:.6,round:.34,order:.9}),G(-1,14.8,3.6,-.6,3.4,1.3,{at:.58,size:1.05,round:.28,order:.75}),G(-1,11.1,4.4,.4,4,1.5,{at:.53,size:1.2,round:.25,order:.42}),G(-1,7.3,4.6,-1,4.3,1.6,{at:.47,size:1.5,round:.24,order:.18}),G(-1,3.6,3.2,-3.1,4.4,1.5,{at:.58,size:1.6,round:.26,order:.1}),G(-1,-.2,.9,-2.7,4.2,1.5,{at:.52,size:1.3,round:.28,order:.26}),G(-1,-3.6,.2,.9,3.6,1.5,{at:.42,size:1,round:.34,order:.55}),G(-1,-7,-1.9,-2.3,3.9,1.4,{at:.55,size:.95,round:.34,order:.5,waits:2}),G(-1,-10.4,-.8,1.5,2.9,1.3,{at:.42,size:.7,round:.38,order:.68}),G(-1,-13,-2.9,-1.5,3,1.2,{at:.56,size:.66,round:.42,order:.85}),G(-1,-16.2,-1.6,1.2,2.2,1.1,{at:.5,size:.4,round:.5,order:.97}),G(-1,-18.7,-2.6,-.8,2,.9,{at:.6,size:.3,round:.55,order:1}),G(-1,-21.2,-1.5,.8,1.4,.8,{at:.6,size:.2,round:.7,order:1}),G(-1,-23.3,-1.7,.2,1.2,.7,{at:.7,size:.14,round:.7,order:1}),G(1,16.6,2.9,-.4,3.1,1.2,{at:.58,size:.8,round:.32,order:.88}),G(1,13,4.2,.9,3.9,1.4,{at:.53,size:1.1,round:.27,order:.5}),G(1,9.2,4.6,-.5,4.2,1.6,{at:.47,size:1.2,round:.28,order:.34,waits:1}),G(1,5.5,3.6,2.7,4.3,1.5,{at:.56,size:1.35,round:.28,order:.14}),G(1,1.8,2.1,3.1,4.1,1.5,{at:.55,size:1.05,round:.32,order:.3}),G(1,-1.9,-.6,2.3,4,1.5,{at:.55,size:1.1,round:.3,order:.22,waits:3}),G(1,-5.6,.1,-1.5,3.4,1.5,{at:.4,size:1.3,round:.25,order:.2}),G(1,-8.7,-2.2,2.3,3.5,1.4,{at:.56,size:.85,round:.36,order:.6}),G(1,-12,-1.1,-1.4,2.7,1.2,{at:.46,size:.66,round:.4,order:.8}),G(1,-14.8,-2.8,1.7,2.7,1.1,{at:.58,size:.5,round:.45,order:.95}),G(1,-17.8,-1.7,-.6,1.9,1,{at:.56,size:.34,round:.55,order:.99}),G(1,-20.2,-2.3,.9,1.7,.8,{at:.66,size:.24,round:.65,order:1}),G(1,-22.6,-1.5,0,1.2,.7,{at:.7,size:.16,round:.7,order:1})],ti=({side:e,y:t})=>e<0?or(t).left-3:or(t).right+3,ni=e=>Math.hypot(e.end-ti(e),e.rises)*1.06,ri=e=>({length:ni(e),closed:!1,lead:e.side<0?1:-1,build:t=>({chord:e.chord*(1-.46*E(.45,1,t)),thick:e.chord*.115*(1-.62*t),flight:e.flight*T(1,.8,t),broad:.12*e.chord,sweep:T(.46,.2,E(.1,.9,t))})}),ii=[W(.03,.55,.17,.3,.9,.09,{turned:.2,close:.8}),W(.16,.62,.17,.3,.7,.07,{turned:.6,close:.8}),W(.33,.62,.16,.3,.6,.07,{close:.8}),W(.52,.58,.16,.3,.6,.07,{close:.8}),W(.72,.52,.16,.3,.6,.08,{close:.85}),W(.955,1,.1,.9,.5,.09)],ai=e=>T(.14,1,E(.16,.72,e)),oi=e=>({rows:ii,scale:e,lit:!0,hollow:!0,snug:1,uneven:.35,wild:.8,bald:[.1,.94],shaded:ai,hand:{count:9,length:1.15,from:.62,to:-.5,slim:.15,blunt:.9},tone:(e,t,n,r,i,a)=>(T(.72,1,i)-.1*n)*T(.34,1,E(.08,.7,a)),colour:(e,t,n,r,i,a,o)=>D(.5+.4*i+.15*n+.25*(o-.5))}),si=(e,t)=>{let{at:n,size:r,round:i,tilt:a=0,order:o,waits:s}=e.eye,c=Math.atan2(e.rises,Math.abs(e.end-ti(e)));return{along:n*ni(e),over:e.chord*.62,face:1,size:r,round:i,tilt:.5*c+a+t.gauss()*.05,seed:t.next(),order:o,parts:t.range(.52,.66),clear:.95,lit:.42,iris:1.12,waits:s}},ci={round:6.2,wide:.86,chord:6.4,front:-1},li={length:2*ci.wide*ci.round,closed:!1,lead:1,build:e=>({chord:ci.chord*(.3+.7*Math.sin(Math.PI*D(e))**.8),thick:.5,flight:1.9,broad:.42,sweep:Math.PI/2})},ui={rows:[W(.03,.8,.09,.3,.9,.14,{turned:.1}),W(.09,.8,.09,.3,.9,.12,{turned:.12}),W(.9,.8,.09,.3,.9,.14,{turned:.1}),W(.96,.8,.09,.3,.9,.16,{turned:.16})],scale:1.7,lit:!0,hollow:!0,snug:1,bald:[.05,.95],shaded:1,uneven:1,wild:1.3,tone:(e,t,n)=>.98-.12*n,colour:(e,t,n,r,i,a,o)=>D(.8+.1*n+.4*(o-.5))},di=[{high:2.75,half:4.6,sinks:2.6,chord:2,front:-.62},{high:3.75,half:5.4,sinks:2.9,chord:2.1,front:-.5},{high:4.85,half:5.6,sinks:3.1,chord:2.2,front:-.36}],ea=({half:e,sinks:t,chord:n})=>({length:2*Math.hypot(e,t)*1.06,closed:!1,lead:1,build:e=>({chord:n*(.26+.74*Math.sin(Math.PI*D(e))**.7),thick:n*.13,flight:.9,broad:.24,sweep:T(.1,.42,e)})}),ta={size:3.5,round:.24,seed:.37};function na(e){let t=e.fork(`eyes`);return[...er.map(e=>({strip:lr(sr[e]),dress:dr(sr[e]),eyes:[]})),...ei.map(e=>({strip:ri(e),dress:oi(e.chord),eyes:[si(e,t)]})),...di.map(e=>({strip:ea(e),dress:{...oi(e.chord),hand:void 0},eyes:[]})),{strip:li,dress:ui,eyes:[{along:li.length/2,over:ci.chord*.52,size:ta.size,face:1,tilt:-.03,round:ta.round,seed:ta.seed,order:0,parts:.86,clear:1.1,lit:.62,blinks:.55}]}]}var ra=er.length+ei.length,ia=ra+di.length,aa=ei.filter(({side:e})=>e<0).length,oa=[...er.map((e,t)=>[t,1]),[er.length,aa],[er.length+aa,ei.length-aa],[ra,di.length+1]],sa=()=>Array.from({length:nr},()=>new d),ca=()=>({frame:new t,middle:new d,size:1,left:sa(),right:sa(),tall:0,low:0,light:0,spindle:0,open:0,parted:0,grown:0,around:1,opened:0,great:0,lifted:0,answers:[0,0,0],down:0,beside:0,shut:0,cloud:1,white:0,aperture:1,voice:0}),la=Math.PI/180*30,ua=.235,da=Math.PI/180*5,eo=class{hangs;him;mantles=er.map(()=>new de(nr));folds=ei.map(()=>new de(5));arches=di.map(()=>new de(7));brow=new de(5);phases;over;constructor(e,t,n){this.hangs=t,this.him=n,this.phases=Array.from({length:40},()=>e.range(0,Math.PI*2)),this.over=n.clone().add(new d(0,-ir*ua-.7,-3.3))}at(e,{presence:t,voice:n,notches:r,binding:i},a){let{phases:o,hangs:s,over:c,him:l}=this,u=D(t),d=D(i);a.tall=T(.05,1,E(.09,.3,u)**1.4),a.low=T(.66,1,E(.4,.9,u));let f=E(.12,.28,u)*(1-E(.31,.42,u));a.open=.94*(.27*E(.26,.36,u)+.73*O(D((u-.42)/.52))),a.parted=E(.24,.36,u),a.around=1-E(.29,.38,u),a.grown=E(.44,.94,u),a.great=E(.36,.6,u),a.lifted=E(.46,.82,u),a.opened=D((u-.66)/.33);let p=D(r,0,3),m=Math.floor(p),h=m+O(p-m);a.answers=[0,1,2].map(e=>D((p-e)*1.4-.4));let g=Math.sin(e*.42+o[0]);a.open*=1+.045*h+.012*g+.02*n*Math.sin(e*1.3);let[_,v,y]=[O(d/.25),O((d-.25)/.25),O((d-.5)/.24)];[a.down,a.beside,a.shut]=[_,v,y],a.size=T(1,ua,D(1-(1-D(_))**2.4));let b=_<=1?_**1.7:_;a.middle.set(s.x+.25*Math.sin(e*.11+o[1]),s.y+.35*Math.sin(e*.19+o[2]),s.z).lerp(c,b),a.voice=n,a.cloud=1-D(_*1.6);let x=.94+.06*Math.sin(e*.9+o[3])*Math.sin(e*.53+o[4]);a.light=(.35*E(0,.1,u)+.65*E(.1,.28,u)+2.6*f-.25*E(.36,.46,u)*(1-E(.5,.8,u)))*x*(1+.14*p+.35*n)*(1+.6*y+5*E(.74,.9,d)+30*E(.86,1,d)),a.spindle=.2+2.1*f+.42*(1-E(.08,.2,u)),a.white=E(.8,1,d)**2,a.aperture=1+7*a.white**2;let{size:S,middle:C}=a;a.frame.makeRotationX(T(la,da,D(_))).scale(to.set(S,S,S)).setPosition(C);let w=a.tall;return tr.forEach(([t,n,r],i)=>{let s=T(ar(U),ar(r),w),c=i/(nr-1),u=Math.abs(c-.36)/.64,d=a.open*E(0,.4,D(a.open*4-.9*u)),f=.1*Math.sin(e*.37+o[5]-c*4)*d;for(let[e,u,p]of[[a.left,t,-1],[a.right,n,1]]){let t=e[i].set(s+(u-s)*d+p*f,this.lowered(T(U,r,w),a.low),.9*Math.sin(Math.PI*c)*d).applyMatrix4(a.frame);v>0&&(t.lerp(no.set(l.x+p*(.12+1.7*Math.sin(Math.PI*c**.92)**1.1),l.y+T(7.8,-.25,c),l.z+.4+.9*Math.sin(Math.PI*c)),v),t.x+=p*1.1*Math.sin(Math.PI*D(v))*E(.45,.75,c)*E(1,.8,c),t.lerp(no.set(l.x+p*.045+.05*Math.sin(c*9+o[6]),l.y+T(7.6,-.2,c),l.z+.9+1.35*Math.sin(Math.PI*c**.9)**1.3),y))}}),a}lowered(e,t){return e<2.9?U+(e-U)*t:e}lay(e,t,n){let{phases:r}=this,{frame:i,size:a,open:o,parted:s,grown:c,lifted:l,down:u,beside:d,shut:f,voice:p}=e,m=D(o),h=T(.52,1,E(.22,.9,o)),g=1-E(.05,.4,c),_=(1-E(.02,.45,e.around))*(1-E(.35,.95,f)),y=1+5*D(d);er.forEach((o,s)=>{let{side:l,chord:h,off:g,back:_}=sr[o],y=lr(sr[o]),b=l<0?e.left:e.right,x=this.mantles[s],S=r[8+s];for(let e=0;e<nr;e++){let t=e/(nr-1),[r,o]=[b[Math.max(0,e-1)],b[Math.min(nr-1,e+1)]];ro.copy(o).sub(r).normalize();let s=D(c*1.4-.4*Math.abs(t-.4)/.6),u=.05*Math.sin(n*.46+S-t*3.2)+.05*p*Math.sin(n*1.9-t*6+S),h=T(.42,.16,E(0,1,s))+u+.16*D(d)+.12*D(f);io.set(0,0,1).transformDirection(i),io.lerp(oo.set(0,T(-.62,.06,E(0,.6,t)),1).normalize(),D(d)),ao.crossVectors(ro,io).multiplyScalar(l<0?1:-1).normalize(),io.multiplyScalar(Math.cos(h)).addScaledVector(ao,Math.sin(h)),ao.crossVectors(ro,io).multiplyScalar(l<0?1:-1).normalize();let C=y.build(t).chord*v+g*T(.35,1,m)*T(1,.55,D(d))+2.6*(1-E(0,.35,s));x.at[e].copy(b[e]).addScaledVector(ao,C*a).addScaledVector(io,-_*a*T(1,1.25,D(d))),x.out[e].copy(io)}let C=s>1;x.lay(t,s,(e,t,n,r)=>{let i=T(.75,1,E(.5,0,n));[r[0],r[1],r[2],r[3]]=[i,i,C?.8:1,C?.45:1.5]},{size:e.around<.001?a:0,cup:(.35+.1*D(d)+.1*D(f))/(h*2.2),ripple:e=>(.1*Math.sin(n*.7-e*9+S)+.12*p*Math.sin(n*6.1-e*17+S))*a,turned:u>0?e=>l*D(u)*(C?.6:.44)*E(.95,.35,e):void 0})}),ei.forEach((o,c)=>{let{side:l,y:u,rises:f,end:b,chord:x,arch:S,deep:C}=o,w=this.folds[c],O=r[12+c%26],[k,A]=[ti(o),ni(o)],{left:j,right:M}=or(u),ee=E(.3,3,(M-j)/2*m),N=E(.08,.6,ee),P=D(s*1.35-.35*Math.abs(u-U)/24);w.at.forEach((t,r)=>{let a=T(1-N,1,r/4),o=T(k,b,a)+l*3.9*D(d),s=this.lowered(u,e.low)+f*T(a,E(0,1,a),.4)+S*A*Math.sin(Math.PI*a)-v*x*.7,c=ar(s),h=p*.1*a*Math.sin(n*7.3+O-a*3)+.07*a*Math.sin(n*.55+O);t.set(c+(o-c)*m,s+h-.4*(1-P)*Math.sign(f)*A*a,T(T(.35,-.9,ee),T(.2,-C,ee),E(0,.9,a))+.6*h),w.out[r].set(-l*T(.3,.55,a),.22+.1*Math.sin(n*.4+O),1),t.applyMatrix4(i),w.out[r].transformDirection(i)});let F=(e,t,n,r)=>{[r[0],r[1],r[2],r[3]]=[.3,.3,.26,T(.22*y*y,1.25*y,n**3)]},I=a*T(.3,1,E(0,1,P))*E(0,.12,s)*h*_*N;w.lay(t,er.length+c,F,{size:g>0?e=>I*(1-g*(1-E(-.05,.5,e))):I,cup:.16/x})}),di.forEach(({high:e,half:o,sinks:c,front:u},d)=>{let f=this.arches[d],p=.06*Math.sin(n*.5+r[7]);f.at.forEach((t,n)=>{let r=T(-1,1,n/6),a=1-Math.cos(Math.PI/2*r);t.set(ar(U)+r*o*T(.25,1,m),U+(e-1.7*(1-l))*h+p*(d+1)-c*h*a,u+.55*(1-l)-1.7*r*r),f.out[n].set(.34*r,.24,1),t.applyMatrix4(i),f.out[n].transformDirection(i)}),f.lay(t,ra+d,(e,t,n,r)=>void([r[0],r[1],r[2],r[3]]=[2,2,1.4,.8*y]),{size:a*T(.2,1,E(.1,.9,s))*E(0,.1,s)*h*_})}),this.brow.at.forEach((e,t)=>{let a=T(-ci.wide,ci.wide,t/4),o=T(.25,1,m);e.set(ar(U)+Math.sin(a)*ci.round*o,U+.35*Math.cos(a*1.6)-.1+.05*Math.sin(n*.5+r[7]),ci.front-ci.round*(1-Math.cos(a))+.12*Math.sin(n*.33)),this.brow.out[t].set(Math.sin(a),0,Math.cos(a)),e.applyMatrix4(i),this.brow.out[t].transformDirection(i)}),this.brow.lay(t,ia,(e,t,n,r)=>void([r[0],r[1],r[2],r[3]]=[2.8,2.8,1.9,y]),{size:a*T(.2,1,E(.1,.9,s))*E(0,.1,s)*T(.36,1,E(.22,.92,o))*_,cup:.85/ci.round})}},[to,no,ro,io,ao,oo]=Array.from({length:6},()=>new d),so=30,co=[15,9.5,5.5,2.8,1.1],lo=31+2*co.length,uo=[0,.34,.68,1],es=[[0,1],[.75,1],[1.6,.94],[1,0]],ts=[.9,2.6,6,12],ns=[0,.7,1.6,3.2,6,10,16],rs=2*(uo.length+ts.length)-1,is=e=>e<co.length?co[e]:e>co.length+so?co[lo-1-e]:0,as=class{group=new e;core=new d;wall=new d;ribbons;time={value:0};around={value:1};spills={value:1};room={value:0};high=new Float32Array(lo);halves=new Float32Array(lo);lights=new Float32Array(lo);constructor(e,t,n){let r=[...uo,...ts],i={...e.uniforms,...n.uniforms,tMacro:{value:t},uTime:this.time,uAround:this.around,uSpills:this.spills,uRoom:this.room,uCore:{value:this.core},uWall:{value:this.wall}},a=(e,t,r,a)=>{let o=[...a.slice(1).map(e=>-e).reverse(),...a],u=new l(os(o.length),new c({glslVersion:s,vertexShader:g(un,n.pieces),fragmentShader:g(e,n.pieces),uniforms:i,side:2,...t}));return u.frustumCulled=!1,u.matrixAutoUpdate=!1,u.renderOrder=r,this.group.add(u),{mesh:u,across:o}};if(this.ribbons=[a(ln,I,6,r.map((e,t)=>t)),a(dn,F,8,ns)],this.ribbons[0].across.length!==rs)throw Error(`The ribbon has lost a column.`)}follow(e,t,n){let{left:r,right:i,size:a,tall:o,low:s,open:c,spindle:l,parted:u,beside:d,shut:f}=e;this.time.value=t,this.around.value=e.around;let p=D(d);this.spills.value=T(1,.03,E(0,.4,d)*(1-D(f))),this.room.value=p,cs.set(1,0,0).transformDirection(e.frame);let m=r.length-1;ds.set(0,-1,0).transformDirection(e.frame);let[h,g]=this.ribbons.map(({mesh:e})=>e.geometry.attributes),{high:_,halves:v,lights:y}=this;for(let e=0;e<lo;e++){let t=D((e-co.length)/so);ss(r,t*m,ls),ss(i,t*m,us);let n=ls.distanceTo(us)/2/a,d=Math.min(m-1,Math.floor(t*m)),h=T(U,T(tr[d][2],tr[d+1][2],t*m-d),o);_[e]=(h<2.9?U+(h-U)*s:h)+(e<co.length?1:-1)*is(e),v[e]=n;let g=t<.4?(.4-t)/.42:(t-.4)/.6,b=l*Math.max(0,1-g*g)**T(.5,1.2,E(.05,.3,o)),x=(.18+T(.62,.25,E(1.8,6,n))*n)*T(.55,1,E(.12,.4,t))*E(.02,.2,t)*T(1,.75,E(.6,1,t));y[e]=T(b,x,E(.05,.24,c))*T(1,1.25,p)*T(1,E(.06,.34,t),u)+.45*D(f)*E(0,.3,t)+.3*E(.9,1,t)*E(.3,.6,c)}for(let e=0;e<lo;e++){let t=D((e-co.length)/so),[o,s]=[is(e),v[e]];ss(r,t*m,ls),ss(i,t*m,us),ec.copy(ls).add(us).multiplyScalar(.5),tc.copy(us).sub(ls).normalize().lerp(cs,D(1-s*2)).addScaledVector(ds,-tc.dot(ds)).normalize(),nc.crossVectors(ds,tc),o>0&&ec.addScaledVector(ds,(e<co.length?-o:o)*a);let[c,l]=[1/0,0];for(let t=co.length;t<=co.length+so;t++){let n=Math.abs(_[e]-_[t])+7*(1-E(0,.3,y[t]));n<c&&([c,l]=[n,y[t]])}y[e]>=.3&&o===0&&([c,l]=[0,y[e]]),c=Math.min(c,15);let d=2.8*E(.3,3,s)*(1-.7*p),b=4.4*E(0,4,s)*(1-.7*p),x=5.9*(1-E(.82,1,f))/a*E(.4,4,s),S=u*(1-D(f)),C=({position:t,cut:r,high:i},u,d,f,p,m,h,g=0)=>{let v=e*d+u;rc.copy(ec).addScaledVector(tc,p*a).addScaledVector(nc,m*a),g>0&&rc.lerp(n,Math.min(.6,g/rc.distanceTo(n))),t.setXYZ(v,rc.x,rc.y,rc.z),r.setXYZW(v,f,c,o>0?0:s,Math.max(l,.02)),i.setXY(v,_[e],h)};this.ribbons[0].across.forEach((e,t,{length:n})=>{let[r,i]=[Math.sign(e),Math.abs(e)],a=i<uo.length,o=r*(a?uo[i]*s:s+ts[i-uo.length]);a?C(h,t,n,o,T(o,r*es[i][0]*s,p),T(-.6-d-b*Math.sqrt(1-uo[i]**2),-.2-x*es[i][1],p),S):C(h,t,n,o,o,-.7-d-.05*ts[i-uo.length],S)}),this.ribbons[1].across.forEach((e,t,{length:n})=>C(g,t,n,e,e,0,u*(1-p),(1.9+1.5*p+8*D(f))*a))}for(let{mesh:e}of this.ribbons)for(let t of[`position`,`cut`,`high`])e.geometry.attributes[t].needsUpdate=!0}dispose(){for(let{mesh:e}of this.ribbons)e.geometry.dispose(),e.material.dispose()}};function os(e){let t=new a;for(let[n,r]of[[`position`,3],[`cut`,4],[`high`,2]]){let i=new o(new Float32Array(lo*e*r),r);i.setUsage(f),t.setAttribute(n,i)}let n=[];for(let t=0;t<lo-1;t++)for(let r=0;r<e-1;r++){let i=t*e+r;n.push(i,i+e,i+1,i+1,i+e,i+e+1)}return t.setIndex(n),t}function ss(e,t,n){let r=e.length-1,i=Math.min(r-1,Math.floor(t)),a=t-i,[o,s]=[e[i],e[i+1]],[c,l]=[e[Math.max(0,i-1)],e[Math.min(r,i+2)]],[u,d]=[a*a,a*a*a];n.set(0,0,0).addScaledVector(c,.5*(-d+2*u-a)).addScaledVector(o,.5*(3*d-5*u+2)).addScaledVector(s,.5*(-3*d+4*u+a)).addScaledVector(l,.5*(d-u))}var[cs,ls,us,ds,ec,tc,nc,rc]=Array.from({length:8},()=>new d),ic={room:0,shop:1,dormer:2,light:3},ac=class{positions=[];normals=[];sizes=[];selves=[];index=[];get triangleCount(){return this.index.length/3}add(e,[t,n],[r,i],a,{lit:o,warm:s,kind:c,number:l},u=0){let f=this.positions.length/3,[p,m]=[(n-t)/2,i-r],h=[[t,r,a],[n,r,a],[n,i,a-u],[t,i,a-u]].map(([t,n,r])=>new d(...e(t,n,r))),g=h[1].clone().sub(h[0]).cross(h[3].clone().sub(h[0])).normalize();h.forEach((e,t)=>{this.positions.push(e.x,e.y,e.z),this.normals.push(g.x,g.y,g.z),this.sizes.push(t===0||t===3?-p:p,t<2?0:m,p,m),this.selves.push(l,o,s,c)}),this.index.push(f,f+1,f+2,f,f+2,f+3)}finish(){let e=new a;return e.setAttribute(`position`,new o(new Float32Array(this.positions),3)),e.setAttribute(`normal`,new o(new Float32Array(this.normals),3)),e.setAttribute(`pane`,new o(new Float32Array(this.sizes),4)),e.setAttribute(`own`,new o(new Float32Array(this.selves),4)),e.setIndex(new o(new Uint32Array(this.index),1)),e.computeBoundingSphere(),e}},K={half:1.6,springs:2,high:3.6,length:7.4},oc={start:1.4,mouth:8.6,stair:25},q={left:-10.2,right:13.2,kerbLeft:-6.6,kerbRight:8.8,kerb:.13,end:146},J={half:4.55,from:25.35,to:33.9,deep:3.24,stair:1.75,steps:18,tread:.3},sc=J.deep/J.steps,Y={front:32.7,half:1.72,springs:-1.1,crown:1.05,deep:9,tower:{x:3.28,z:32.95,round:1.25,high:3.5},wall:2.75},cc={each:14,left:{x:-7.15,first:13},right:{x:9.4,first:19},high:3.95,until:140},lc=e=>{let{x:t,first:n}=cc[e];return Array.from({length:Math.floor((cc.until-n)/cc.each)+1},(e,r)=>[t,cc.high,-(n+r*cc.each)])},uc=[{side:-1,from:21.4,to:36.6,strong:1},{side:1,from:40.5,to:53,strong:.7},{side:-1,from:66,to:82,strong:.8}],dc=[{x:1.42,s:14.1,turn:.1,kind:`laced`},{x:-1.55,s:15,turn:-.16,kind:`boots`},{x:2.75,s:16.2,turn:.22,kind:`heels`},{x:-2.65,s:17.5,turn:-.05,kind:`laced`},{x:-1.98,s:17.7,turn:.14,kind:`child`},{x:1.75,s:18.9,turn:-.12,kind:`boots`},{x:3.9,s:19.6,turn:.3,kind:`laced`},{x:-1.35,s:20.6,turn:.06,kind:`heels`},{x:2.45,s:22.4,turn:-.2,kind:`laced`},{x:-3.5,s:21.7,turn:-.28,kind:`boots`},{x:5.4,s:24.2,turn:.1,kind:`laced`},{x:-5.3,s:25.6,turn:0,kind:`heels`}],el=[{x:2.35,s:14.9,turn:.7,over:1.86},{x:-3.25,s:16.4,turn:-.9,over:2.6,rocks:!0},{x:3.3,s:21.1,turn:2.2,over:1.95},{x:-2.25,s:22.7,turn:-2,over:1.8},{x:6.2,s:28.5,turn:.4,over:2.7}],tl=[[.02,.021,.024],[.055,.056,.06],[.026,.032,.046],[.05,.016,.014],[.115,.115,.112],[.03,.036,.03],[.075,.07,.062]],nl={from:15.4,to:18.6};function rl(e){let t=[],n=(n,r,i,a)=>{let o=r;for(;o<i;){let r=e.chance(.16)?`van`:e.chance(.55)?`small`:`long`,i=o<nl.from-2.4||o>nl.to+2.4;!e.chance(.16)&&i&&t.push({x:n+e.gauss()*.06,s:o+e.range(0,.3),heading:a,kind:r,paint:e.pick(tl)}),o+=e.range(5.1,5.9)}};return n(q.kerbLeft+1.02,12.4,22,1),n(q.kerbLeft+1.02,38.5,112,1),n(q.kerbRight-1.02,12,118,-1),t}function il(e){let t=(t,n,r,i)=>Array.from({length:i},(i,a)=>({x:t+e.gauss()*.08,s:n+a*r+e.gauss()*.4,high:e.range(12,15.5),wide:e.range(3,3.9)}));return[...t(-7.5,17.4,9.4,11),...t(9.9,14.2,9.4,11)]}var al=(e,t)=>.008*Math.sin(t*.93+e*.7)+.006*Math.sin(t*.41-e*1.3+2);function ol(e,t){if(t<K.length+.35)return .4*al(e,t);if(e<q.kerbLeft||e>q.kerbRight)return q.kerb;let n=(e-(q.kerbLeft+q.kerbRight)/2)/((q.kerbRight-q.kerbLeft)/2);return .05-.095*n*n+al(e,t)}function sl(e){let{half:t,springs:n}=K,r=Math.PI*t;if(e<n)return{x:-t,y:e,nx:1,ny:0};if(e>n+r)return{x:t,y:2*n+r-e,nx:-1,ny:0};let i=(e-n)/t;return{x:-t*Math.cos(i),y:n+t*Math.sin(i),nx:Math.cos(i),ny:-Math.sin(i)}}function cl(e,t,n){let r=-n,{half:i,springs:a,length:o}=K;if(r<o+.3&&Math.abs(e)<i+.4&&t<K.high+.4){let n=t<a?i-Math.abs(e):i-Math.hypot(e,t-a);return Math.max(0,Math.min(n,t-ol(e,r),r-.05,2))}if(t<-.02&&r>J.from-.1&&r<J.to+.1&&Math.abs(e)<J.half+.1)return ll(e,t,r);if(r>Y.front&&Math.abs(e)<Y.half+.2&&t<Y.crown+.2)return function(e,t){let{half:n,springs:r}=Y;return Math.max(0,Math.min(t<r?n-Math.abs(e):n-Math.hypot(e,t-r)+.35,t+J.deep))}(e,t);let s=Math.min(e-q.left,q.right-e),c=Math.min(...[-1,1].map(t=>Math.hypot(e-t*Y.tower.x,r-Y.tower.z)-Y.tower.round))+Math.max(0,t-Y.tower.high);return Math.max(0,Math.min(s,t-(Math.abs(e)<J.half&&r>J.from&&r<J.to?-J.deep:ol(e,r)),c))}function ll(e,t,n){let r=Math.min(J.deep,Math.max(0,(n-J.from)/J.tread*sc)),i=Math.abs(e)<J.stair?(t+r)*.9:Math.hypot(Math.abs(e)-J.stair,Math.max(0,t+r)),a=Math.min(J.half-Math.abs(e),n-J.from+ +(Math.abs(e)<J.stair)),o=Math.min(...[-1,1].map(t=>Math.hypot(e-t*Y.tower.x,n-Y.tower.z)-Y.tower.round));return Math.max(0,Math.min(i,a,t+J.deep,o))}var X={iron:0,slate:.1,zinc:.2,paint:.3,glass:.4,rubber:.5,bark:.6,cloth:.7,wood:.8,leather:.9,lens:1},ul=class extends st{made=X.iron;of(e){return this.made=e,this}sheet(e,t,n,r){super.sheet(e,t,n,(e,t,n)=>{r(e,t,n),n.joint=this.made})}},dl=()=>({stone:new st,dark:new ul,rails:new st,panes:new ac,shapes:new st});function Z(e,t,[n,r],[i,a],o,s,c=o){e.sheet(1,1,s,(e,s,l)=>[l.x,l.y,l.z]=t(e?r:n,s?a:i,s?c:o))}var Q={front:1,left:2,right:4,top:8,below:16},eu=31;function $(e,t,[n,r],[i,a],[o,s],c,l=eu){let u=n=>e.sheet(1,1,c,(e,r,i)=>[i.x,i.y,i.z]=t(...n(e,r)));l&Q.front&&u((e,t)=>[e?r:n,t?a:i,s]),l&Q.left&&u((e,t)=>[n,t?a:i,e?s:o]),l&Q.right&&u((e,t)=>[r,t?a:i,e?o:s]),l&Q.top&&u((e,t)=>[e?r:n,a,t?o:s]),l&Q.below&&u((e,t)=>[e?r:n,i,t?s:o])}function tu(e,t,[n,r],i,a,o,s,c=0){let l=[[c,i],[c+(o-c)*.45,i+a*.3],[o,i+a*.62],[o,i+a],[c,i+a*1.1]];e.sheet(1,l.length-1,s,(e,i,a)=>[a.x,a.y,a.z]=t(e?r:n,l[i][1],l[i][0]));for(let i of[0,1])e.sheet(1,l.length-1,s,(e,a,o)=>[o.x,o.y,o.z]=t(i?r:n,l[a][1],(i?e===0:e===1)?l[a][0]:c))}var nu=({tone:[e,t,n],number:r},i)=>({tone:[e*i,t*i,n*i],number:r}),ru=[[.5,.475,.435],[.46,.44,.405],[.53,.495,.445],[.43,.415,.39],[.49,.455,.405]],iu=[.115,.014,.012];function au(e,t,n,r=`none`){let i=[e.range(3.35,3.6),e.range(3.2,3.4),e.range(3.05,3.2),...e.chance(.72)?[e.range(2.8,3)]:[]];return{from:t,to:n,ground:e.range(4.25,4.5),storeys:i,bays:Math.max(3,Math.round((n-t)/e.range(2.65,3.05))),roof:e.range(2.6,3.1),tone:e.pick(ru),shop:r,balconies:[1,i.length-1],awning:r===`lit`?iu:null,awake:e.range(.16,.36)}}function ou(e){let t=(t,n)=>{let r=K.length;return n.map(n=>{let[i,a]=[r,r+n];return r=a,au(e,i,a,uc.some(e=>e.side===t&&e.from<a-1&&e.to>i+1)?`lit`:e.chance(.5)?`shut`:`none`)})};return{left:t(-1,[14,15.2,13.4,16,16.8,13.6,15.4,14.2,12]),right:t(1,[16.4,16.7,12.6,15.6,14,17.2,13.2,15.4,9.6])}}var su=({ground:e,storeys:t})=>e+t.reduce((e,t)=>e+t,0);function cu(e,t,n,r,i,{passage:a=!1,end:o=!1}={}){let{stone:s,dark:c,rails:l,panes:u,shapes:d}=e,{from:f,to:p,ground:m,storeys:h,bays:g,roof:_,tone:v,shop:y,balconies:b,awning:x,awake:S}=n,C={tone:v,number:i.next()},w=nu(C,1.1),T=nu(C,.62),E=[f,p],D=(p-f)/g,O=su(n),k=e=>f+D*(e+.5),A=e=>{if(!i.chance(e))return{lit:0,warm:1};let t=i.chance(.08)?.1:i.range(.55,1);return{lit:i.range(.35,1),warm:t}};if(!a){if(y===`none`){let e=i.int(g),n=.6;Z(s,t,E,[0,1.15],0,C),Z(s,t,E,[3.35,m],0,C);for(let e=0;e<=g;e++){let[r,i]=[e===0?f:k(e-1)+n,e===g?p:k(e)-n];Z(s,t,[r,i],[1.15,3.35],0,C)}for(let a=0;a<g;a++){let[o,l]=[k(a)-n,k(a)+n];r>0&&lu(s,t,[o,l],[1.15,3.35],.3,C),a===e?$(c.of(X.wood),t,[o-.12,l+.12],[0,3.35],[0,.03],{tone:[.02,.026,.024],number:i.next()},Q.front):u.add(t,[o,l],[1.15,3.35],-.28,{...A(S*.5),kind:ic.room,number:i.next()})}}else{let e=Math.max(2,Math.round((p-f)/3.3)),n=(p-f)/e,a=.24,o={tone:y===`lit`?[.03,.011,.01]:i.pick([[.014,.02,.018],[.022,.02,.018],[.012,.016,.026]]),number:i.next()};Z(s,t,E,[3.78,m],0,C),$(c.of(X.paint),t,[f+.1,p-.1],[3.12,3.78],[0,.14],o,Q.front|Q.top|Q.below|Q.left|Q.right);for(let s=0;s<e;s++){let[l,d]=[f+n*s,f+n*(s+1)];$(c.of(X.paint),t,[l-(s?a:0),l+a],[0,3.12],[0,.1],o,eu&~Q.top),Z(c.of(X.paint),t,[l+a,d-a],[0,.52],.02,o);let p=s===e-1;if(u.add(t,[l+a,d-a],[p?.12:.52,3.12],-.12,{lit:y===`lit`?i.range(.75,1):i.chance(.2)?.1:0,warm:i.range(.7,1),kind:ic.shop,number:i.next()}),x&&r>0){let[e,n]=[l+.02,d-.02],r={tone:x,number:i.next()},[a,o,s]=[3.18,2.62,1.25];for(let i of[0,1])c.of(X.cloth).sheet(4,2,nu(r,i?.9:1),(r,c,l)=>{let u=c/2,d=i?1-r/4:r/4;[l.x,l.y,l.z]=t(e+(n-e)*d,o+(a-o)*u-.05*Math.sin(Math.PI*u)-i*.012,.12+s*(1-u))});Z(c.of(X.cloth),t,[e,n],[o-.24,o],.12+s,nu(r,.92)),c.sheet(1,1,nu(r,.7),(r,i,a)=>{[a.x,a.y,a.z]=t(r?e:n,o-.24+.24*i,.115+s)})}}Z(s,t,E,[0,3.8],-.13,T)}}tu(s,t,E,m-.22,.24,.2,w);let j=m;if(h.forEach((e,n)=>{let a=n===h.length-1,o=a?.52:.58,c=j+(n<2?.1:.34),d=j+e-(n===0?.72:.62),m=a?j+e:j+e+(n+1<2?.1:.34);n===0&&Z(s,t,E,[j,c],0,C),Z(s,t,E,[d,m],0,C);for(let e=0;e<=g;e++)Z(s,t,[e===0?f:k(e-1)+o,e===g?p:k(e)-o],[c,d],0,C);let _=b.includes(n);for(let e=0;e<g;e++){let a=[k(e)-o,k(e)+o],{lit:f,warm:p}=A(S);if(u.add(t,a,[c,d],r>0?-.27:-.02,{lit:f,warm:p,kind:ic.room,number:i.next()}),r===0)continue;lu(s,t,a,[c,d],.27,C);let m=.15;$(s,t,[a[0]-m,a[0]],[c,d+m],[0,.055],w,Q.front|Q.left),$(s,t,[a[1],a[1]+m],[c,d+m],[0,.055],w,Q.front|Q.right),$(s,t,a,[d,d+m],[0,.055],w,Q.front|Q.below),r>1&&n<2&&tu(s,t,[a[0]-m-.07,a[1]+m+.07],d+m+.06,.16,.24,w),_||($(s,t,[a[0]-m,a[1]+m],[c-.12,c],[0,.16],w,eu),du(l,t,[a[0]-.02,a[1]+.02],[c,c+.86],.11,i))}if(_){let e=n===1?.78:.58,[a,o]=[f+.22,p-.22];if($(s,t,[a,o],[c-.2,c-.02],[0,e],w,eu),r>1)for(let e=0;e<=g*2;e++){let r=a+.25+(o-a-.5)*e/(g*2);uu(s,t,r,c-.2,n===1?.52:.38,T)}du(l,t,[a,o],[c-.02,c+.92],e-.05,i);for(let n of[a,o])ed(l,t,n,[c-.02,c+.92],e-.05)}else n>0&&r>0&&tu(s,t,E,j-.05,.14,.09,w);j+=e}),tu(s,t,[f-.01,p+.01],O-.2,.5,.52,w),r>1)for(let e=f+.2;e<p-.1;e+=.42)$(s,t,[e,e+.16],[O-.26,O-.04],[0,.3],T,Q.front|Q.left|Q.right|Q.below);let M=O+.3,ee={tone:[.058,.06,.064],number:C.number},N={tone:[.12,.122,.124],number:C.number},[P,F]=[-1,-4.8];c.of(X.slate).sheet(1,4,ee,(e,n,r)=>{let i=n/4;[r.x,r.y,r.z]=t(e?p:f,M+_*i,-.06+(P+.06)*i**1.6)}),Z(c.of(X.zinc),t,E,[M+_,M+_+1.35],P,N,F),$(c.of(X.zinc),t,E,[M+_-.05,M+_+.1],[P,P+.12],N,Q.front|Q.top|Q.below);for(let e=0;e<g;e++){if(r===0&&e%2)continue;let n=k(e),{lit:a,warm:o}=A(S*1.1),[s,l,d]=[.46,M+.28,M+1.92];u.add(t,[n-s,n+s],[l,d],-.12,{lit:a,warm:o,kind:ic.dormer,number:i.next()}),$(c.of(X.zinc),t,[n-s-.16,n-s],[l-.18,d+.1],[-.95,-.04],N,Q.front|Q.left),$(c.of(X.zinc),t,[n+s,n+s+.16],[l-.18,d+.1],[-.95,-.04],N,Q.front|Q.right),$(c.of(X.zinc),t,[n-s-.16,n+s+.16],[l-.18,l],[-.3,-.02],N,Q.front|Q.top),c.sheet(r>0?6:2,1,N,(e,i,a)=>{let o=e/(r>0?6:2)*Math.PI;[a.x,a.y,a.z]=t(n-Math.cos(o)*(s+.22),d+.06+Math.sin(o)*.26,i?-1:.05)}),c.sheet(1,r>0?3:1,N,(e,i,a)=>{let o=Math.PI/2*(i/(r>0?3:1));[a.x,a.y,a.z]=t(n+(e?1:-1)*Math.cos(o)*(s+.18),d+.05+Math.sin(o)*.24,-.02)})}let I=[[0,M],[-.1,M+_*.4],[P,M+_+.25],[F,M+_+1.6],[-9,M+_+1.6]];for(let[e,n]of[[f,!0],[p,!1]])(o||n!==!1||r!==0)&&s.sheet(I.length-1,1,nu(C,.86),(r,i,a)=>{let[o,s]=I[n?I.length-1-r:r];[a.x,a.y,a.z]=t(e+(n?.02:-.02),i?s:0,o)});let L=se(i,.08,[v[0]*.8,v[1]*.74,v[2]*.7]),[te,ne,R]=[-i.range(4.6,5.4),-i.range(1.7,2.3),M+_+1.35+i.range(1.3,2.3)];$(s,t,[f+.02,f+.62],[M+_,R],[te,ne],L,eu),tu(s,t,[f-.03,f+.67],R-.12,.14,ne+.07,L,ne);for(let e=te+.3;e<ne-.1;e+=i.range(.34,.46)){let n={tone:[.235,.12,.075],number:i.next()},[a,o]=[i.range(.09,.12),i.range(.35,.75)];ce(s,[[a,0],[a*1.05,o*.9],[a*1.25,o],[a*.8,o]],r>0?6:4,n,(n,r,i)=>{let[a,o,s]=t(f+.32,R,e);return[a+n,o+r,s+i]})}Z(d,t,E,[m,M],0,nu(C,.92)),Z(d,t,E,[0,m],0,nu(C,y===`none`?.8:.3)),Z(d,t,E,[M,M+_],-.1,ee,P),$(d,t,[f,f+.62],[M+_,R],[te,ne],L,Q.front|Q.left|Q.right)}function lu(e,t,[n,r],[i,a],o,s){let c=(n,r)=>e.sheet(1,1,nu(s,n),(e,n,i)=>{[i.x,i.y,i.z]=t(...r(e,n)),i.joint=0});c(.78,(e,t)=>[n,t?a:i,e?-o:0]),c(.78,(e,t)=>[r,t?a:i,e?0:-o]),c(.45,(e,t)=>[e?r:n,a,t?0:-o]),c(.95,(e,t)=>[e?r:n,i,t?-o:0])}function uu(e,t,n,r,i,a){let o=.09,s=[[.02,r-.48],[i*.32,r-.36],[i*.55,r-.18],[i,r-.1],[i,r]];e.sheet(1,s.length-1,a,(e,r,i)=>[i.x,i.y,i.z]=t(n+(e?o:-.09),s[r][1],s[r][0]));for(let r of[0,1])e.sheet(1,s.length-1,a,(e,i,a)=>[a.x,a.y,a.z]=t(n+(r?o:-.09),s[i][1],(r?e===0:e===1)?s[i][0]:0))}function du(e,t,[n,r],[i,a],o,s){e.sheet(1,1,{tone:[.5,.5,.5],number:s.next()},(e,s,c)=>{[c.x,c.y,c.z]=t(e?r:n,s?a:i,o),c.joint=s})}function ed(e,t,n,[r,i],a){e.sheet(1,1,{tone:[.5,.5,.5],number:.3},(e,o,s)=>{[s.x,s.y,s.z]=t(n,o?i:r,e?a:.02),s.joint=o})}var td=(e,t,n)=>[q.left+n,t,-e],nd=(e,t,n)=>[q.right-n,t,e];function rd(e,t){let{left:n,right:r}=ou(t.fork(`plans`)),i=e=>e<62?2:+(e<90);n.forEach((r,a)=>cu(e,td,r,i(r.from),t.fork(`left ${a}`),{end:a===n.length-1})),r.forEach((n,r)=>cu(e,nd,{...n,from:-n.to,to:-n.from},i(n.from),t.fork(`right ${r}`),{end:!0}));let a=au(t.fork(`last`),-31,29);cu(e,tt(q.end),{...a,bays:21,awake:.42,storeys:[3.5,3.4,3.2,3]},0,t.fork(`last house`)),ad(e,t.fork(`near`))}var id={joint:.005,groove:.013,round:.012,cell:.7,rough:.0016};function ad(e,t){let{stone:n,dark:r}=e,{half:i,springs:a,length:o}=K,s={...au(t.fork(`plan`),-q.right,-q.left,`none`),bays:8,tone:[.49,.465,.425],awake:.25},c=it(o+.06);cu(e,c,s,2,t.fork(`front`),{passage:!0,end:!0});let l={tone:s.tone,number:.37},u=i+.46,d=Array.from({length:27},(e,t)=>{if(t===0)return[-u,0];if(t===26)return[u,0];let n=Math.PI*(1-(t-1)/24);return[Math.cos(n)*u,a+Math.sin(n)*u]}),f=d.map(([,e],t)=>t<6?[s.from,t===5?s.ground:e]:t>20?[s.to,t===21?s.ground:e]:[s.from+(s.to-s.from)*(t-5)/16,s.ground]);at(n,c,d,f,l,{rows:1});let p=2*a+Math.PI*i,m=0;for(let e of[...H(a,.42,.6,t),...Array.from({length:13},()=>Math.PI*i/13),...H(a,.42,.6,t)]){let r=m,i=Math.abs(r+e/2-p/2)<.1;n.block(e,.47,se(t,.05,s.tone),{...id,round:.02,cell:.24},t,(e,t,n,a)=>{let{x:o,y:s,nx:l,ny:u}=sl(r+e);[a.x,a.y,a.z]=c(o-l*t*(i?1.25:1),s-u*t*(i?1.25:1),n+(i?.09:.03))}),m+=e}n.sheet(4,26,{tone:[.12,.112,.1],number:.2},(e,t,n)=>{let{x:r,y:i,nx:a,ny:s}=sl(p*t/26);[n.x,n.y,n.z]=[r-a*.06,i-s*.06,-(o*e)/4]});let h=[...H(a,.38,.44,t.fork(`courses`))],g=Array.from({length:12},()=>Math.PI*i/12);m=0;for(let e of[...h,...g,...h.slice().reverse()]){let r=m>a-.05&&m<p-a-.05?{...id,cell:.24}:id,i=0;for(let a of H(o,.6,1.15,t)){let[o,s,c]=[i,m,t.gauss()*.002];n.block(a,e,se(t,.055,[.44,.415,.375]),r,t,(e,t,n,r)=>{let{x:i,y:a,nx:l,ny:u}=sl(s+t);[r.x,r.y,r.z]=[i+l*(n+c),a+u*(n+c),-(o+e)]}),i+=a}m+=e}let _={tone:[.022,.034,.03],number:.6},v=(e,t,n)=>[-e,t,-.1-n];Z(r.of(X.wood),v,[-i-.1,i+.1],[0,K.high+.1],0,nu(_,.7));for(let e of[-1,1]){let t=(t,n)=>e<0?[-n,-t]:[t,n];$(r.of(X.wood),v,t(.012,.14),[.02,3.5],[0,.07],_),$(r.of(X.wood),v,t(1.46,1.6),[.02,2.5],[0,.07],_);for(let[e,n]of[[.02,.28],[1.12,.18],[2.3,.18]])$(r.of(X.wood),v,t(.14,1.46),[e,e+n],[0,.066],_);for(let[e,n]of[[.4,.62],[1.4,.8],[2.58,.5]])$(r.of(X.wood),v,t(.27,e>2?.95:1.33),[e,e+n],[0,.045],nu(_,.92))}R(r.of(X.iron),[[-.42,1.06,-.2],[.42,1.05,-.205]],.018,{tone:[.05,.045,.04],number:.4},{sides:7,closed:!0});for(let e of[-.34,.02,.34])$(r.of(X.iron),v,[e-.03,e+.03],[1,1.11],[.06,.13],{tone:[.05,.046,.04],number:.4})}var od=[.205,.195,.18],sd=(e,t=.13)=>se(e,t,od),cd={tone:[.05,.047,.043],number:.2},ld={joint:.011,groove:.03,round:.026,cell:.34,rough:.011},ud=[[-1.52,Y.springs+.2,-34.7],[1.5,Y.springs+.1,-38.2]];function dd(e,t,n){let{half:r,from:i,to:a,deep:o,stair:s,steps:c,tread:l}=J,u=(t,r)=>{let i=-o-.05;for(let a of H(o-.12,.26,.42,n)){let o=0;for(let s of H(t,.45,1.05,n)){let[t,c,l]=[o,i,n.gauss()*.02];e.block(s,a,sd(n,.16),ld,n,(e,n,i,a)=>[a.x,a.y,a.z]=r(t+e,c+n,i+l)),o+=s}i+=a}e.sheet(1,1,cd,(e,n,i)=>[i.x,i.y,i.z]=r(e*t,n?-.04:-o,-.05))};u(a-i,(e,t,n)=>[-r+n,t,-(i+e)]),u(a-i,(e,t,n)=>[r-n,t,-(a-e)]);for(let t of[-1,1])e.sheet(1,1,{tone:od,number:.7},(e,n,a)=>[a.x,a.y,a.z]=[t<0?e?-r:-s:e?s:r,n?-.05:-o,-i]);let d={tone:[.1,.095,.085],number:.4};e.sheet(1,1,d,(e,t,n)=>[n.x,n.y,n.z]=[e?r:-r,-o-.045,-(t?a+.3:i)]),e.sheet(1,1,d,(e,t,n)=>[n.x,n.y,n.z]=[e?Y.half+.1:-Y.half-.1,-o-.045,-(t?Y.front+Y.deep:a)]);let f=i+.02;for(let t of H(Y.front+Y.deep-i,.7,1.2,n)){let[a,u,d]=f>Y.front-.4?[Y.half+.04,.5,1.1]:[r,.6,1.3],p=-a;for(let r of H(2*a,u,d,n)){let[a,u,d,m]=[p,f,n.gauss()*.012,n.gauss()*.012];p+=r,Math.abs(a+r/2)<s-.7&&u+t<i+c*l-.4||e.block(r,t,se(n,.15,[.25,.235,.21]),{...ld,cell:.5},n,(e,t,n,i)=>[i.x,i.y,i.z]=[a+e,-o+n+d+m*(e-r/2),-(u+t)])}f+=t}et(e,{half:s,from:-i,steps:c,rise:sc,tread:l},n,.33);for(let r of[-1,1]){for(let t=0;t<c;t++){let[n,a,c]=[-(i+t*l),-(i+(t+1)*l+.005),-sc*(t+1)-.01];e.sheet(1,1,{tone:od,number:.3},(e,t,i)=>[i.x,i.y,i.z]=[r*s,t?c:-o,r<0==(e===0)?a:n].map((t,i)=>i===2?r<0?e?n:a:e?a:n:t))}let a=r*(s-.09),u={tone:[.02,.022,.021],number:n.next()},d=i+c*l;R(t.of(X.iron),[[a,.86,-(i-.12)],[a,.92,-i],[a,.94-o,-d],[a,.9-o,-(d+.25)]],.021,u,{sides:7,closed:!0});for(let e of[.02,.34,.66,.98])R(t,[[a,.93-o*e,-(i+(d-i)*e)],[a,-o*e-.1,-(i+(d-i)*e)]],.015,u,{sides:6})}let p=()=>se(n,.05,[.43,.425,.41]),m=q.kerb*.5-.03;for(let t of[-1,1])for(let[o,c]of[[[t*(s+.02),-i+.16],[t*(r+.32),-i+.16]],[[t*(r+.16),-i+.32],[t*(r+.16),-a]]]){let t=H(Math.hypot(c[0]-o[0],c[1]-o[1]),.8,1.3,n),r=t.reduce((e,t)=>e+t,0),i=0;for(let n of t){let t=e=>[o[0]+(c[0]-o[0])*e,m+ol(0,20)*0,o[1]+(c[1]-o[1])*e];z(e,[t((i+.004)/r),t((i+n/2)/r),t((i+n-.004)/r)],[.32,.2],o[1]===c[1]?[0,0,1]:[1,0,0],p(),{edge:.08,closed:!0}),i+=n}}}function ef(e,t,n,r){let{front:i,half:a,springs:o,crown:s,deep:c,tower:l,wall:u}=Y,d=-J.deep,f=tt(i),p=new ot(a,s-o),m=(e,t=0)=>e<o?a+t:p.back(Math.max(0,e-o-t*.6))+t,h=ae(r,2.6),[g,_]=[d-.05,l.high];for(let n of[-1,1]){let i=(e,t,r)=>{let i=l.round*(1+.1*Math.max(0,1-(t-d)/1.3)**2)+r,a=e/l.round;return[n*l.x+Math.sin(a)*i,t,-l.z+Math.cos(a)*i]},a=l.round*2.05;e.sheet(12,1,cd,(e,t,n)=>[n.x,n.y,n.z]=i(-a+2*a*e/12,t?_-1.5:g,-.045));let o=g;for(let t of H(_-g,.28,.43,r)){let s=-a;for(let c of H(2*a,.4,.88,r)){let[a,u,d]=[s,o,r.gauss()*.013];if(s+=c,!(_-u<.5+1.15*Math.max(0,h(a*1.4+n*7,3)+.25)&&u>_-1.6)){if(u+t>_-1.5){let n=i(a+c/2,u+t/2,d-.25);re(e,[c*1.03,t*1.05,.55],B(n,(a+c/2)/l.round,0,r.gauss()*.014),sd(r,.16),r,{breaks:3,worn:.11,small:!0})}else e.block(c,t,sd(r),ld,r,(e,t,n,r)=>[r.x,r.y,r.z]=i(a+e,u+t,n+d))}}o+=t}e.sheet(12,1,cd,(e,t,n)=>[n.x,n.y,n.z]=i(-a+2*a*e/12,t?_-1.5:_-1.6,t?-l.round*.98:-.05));for(let[a,o]of[[-n*.42,2.35],[n*.35,.15]]){let n=a*l.round;t.of(X.rubber).sheet(1,1,{tone:[.002,.002,.002],number:.5},(e,t,r)=>[r.x,r.y,r.z]=i(n+(e?.045:-.045),o+t*.92,.022)),e.block(.36,.2,sd(r,.06),{...ld,cell:.2},r,(e,t,r,a)=>[a.x,a.y,a.z]=i(n-.18+e,o+.92+t,r+.03))}}let v=nt(a,d,o,s-o,{jambs:6,arcs:12}),y=rt(v,34),b=y.map((e,t)=>{let[n,r]=[y[Math.max(0,t-1)],y[Math.min(34,t+1)]],i=Math.hypot(r[0]-n[0],r[1]-n[1]);return[-(r[1]-n[1])/i,(r[0]-n[0])/i]}),x=(e,t,n)=>[y[e][0]+(y[e+1][0]-y[e][0])*t+(b[e][0]+(b[e+1][0]-b[e][0])*t)*n,y[e][1]+(y[e+1][1]-y[e][1])*t+(b[e][1]+(b[e+1][1]-b[e][1])*t)*n];for(let t=0;t<34;t++){let n=Math.hypot(y[t+1][0]-y[t][0],y[t+1][1]-y[t][1]),i=r.gauss()*.008;e.block(n,.36,sd(r,.1),{...ld,cell:.2},r,(e,r,a,o)=>[o.x,o.y,o.z]=f(...x(t,e/n,r),a+.1+i));let a=-.1;for(let i of[.55,.7,.62,.8,.75,.68]){let[o,s]=[a,r.gauss()*.01];e.block(i,n,sd(r,.12),{...ld,cell:.4},r,(e,r,i,a)=>{let[c,l]=x(t,r/n,-i-s);[a.x,a.y,a.z]=f(c,l,-(o+e))}),a+=i}}e.sheet(4,34,cd,(e,t,n)=>[n.x,n.y,n.z]=f(...y[t].map((e,n)=>e+b[t][n]*.05),-e*(c/4))),e.sheet(1,1,{tone:[.004,.004,.004],number:.1},(e,t,n)=>[n.x,n.y,n.z]=f(e?a+.1:-a-.1,t?s+.1:d,-c));let S=d,C=e=>{let t=0;for(let n=0;n<=34;n++)y[n][1]+b[n][1]*.33>=e&&(t=Math.max(t,Math.abs(y[n][0]+b[n][0]*.33)));return t};for(let t of H(u+.3-S,.27,.4,r)){let[n,i]=[C(S),C(S+t)],a=l.x-l.round*.8;for(let o of n>0?[-1,1]:[0]){let[s,c]=o?[n,a]:[-a,a];if(c-s<.05)continue;let l=s;for(let a of c-s<.45?[c-s]:H(c-s,.4,.9,r)){let[c,d,p,m]=[l,S,r.gauss()*.013,l===s];if(l+=a,o){let[s,l]=[d,c+a],u=e=>m?n+(i-n)*Math.min(1,Math.max(0,e/t)):c;e.block(a,t,sd(r),ld,r,(e,t,n,r)=>{let i=o>0?e/a:1-e/a,c=u(t)+(l-u(t))*i;[r.x,r.y,r.z]=f(o*c,s+t,n+p)})}else if(d+t>u-.5){if(u+.3-d<.45+.7*h(c*1.7,9))continue;re(e,[a*1.03,t*1.05,.6],B(f(c+a/2,d+t/2,p-.28),0,0,r.gauss()*.014),sd(r,.16),r,{breaks:3,worn:.11,small:!0})}else e.block(a,t,sd(r),ld,r,(e,t,n,r)=>[r.x,r.y,r.z]=f(c+e,d+t,n+p))}}S+=t}let w=y.map(([e,t],n)=>[e+b[n][0]*.3,t+b[n][1]*.3]),[T,E]=[w.findIndex(([,e])=>e>=o),w.length-1-[...w].reverse().findIndex(([,e])=>e>=o)],[D,O]=[u-.4-o,5],k=w.map(([e,t],n)=>{if(t<o)return[Math.sign(e)*2.5,t];let r=(n-T)/(E-T)*(2*D+O);return r<D?[-2.5,o+r]:r<D+O?[-2.5+r-D,o+D]:[2.5,o+2*D+O-r]});at(e,(e,t,n)=>f(e,t,n-.05),w,k,cd);let A={tone:[.03,.021,.015],number:r.next()};t.of(X.iron);for(let e=-5;e<=5;e++){let n=e*.285,[i,a]=[o+p.at(n)+.15,s-.62+r.gauss()*.015];z(t,[f(n,i,-.42),f(n,a,-.42)],[.052,.04],[1,0,0],A,{edge:.1}),z(t,[f(n,a,-.42),f(n,a-.17,-.42)],[.052,.04],[1,0,0],A,{edge:0}),t.sheet(4,1,A,(e,t,r)=>{let i=e/4*Math.PI*2+Math.PI/4,o=t?.034:.001;[r.x,r.y,r.z]=f(n+Math.cos(i)*o,a-.17-(t?0:.1),-.42-Math.sin(i)*-o)})}for(let e of[s-.46,s-.16]){let n=m(e)+.1;z(t,[f(-n,e,-.385),f(n,e,-.385)],[.048,.03],[0,1,0],A,{edge:.1})}for(let[e,n,i]of ud){let a=Math.sign(e),o={tone:[.045,.03,.02],number:r.next()};R(t.of(X.wood),[[e+a*.1,n-.62,i],[e,n-.03,i]],e=>.018+.016*e,o,{sides:6,closed:!0}),R(t.of(X.iron),[[e+a*.26,n-.34,i],[e+a*.05,n-.34,i]],.012,A,{sides:5}),R(t,Array.from({length:9},(t,r)=>{let o=r/8*Math.PI*2;return[e+a*.05+Math.cos(o)*.045,n-.34,i+Math.sin(o)*.045]}),.009,A,{sides:4,side:[0,1,0]})}let j=(e,t,i)=>{for(let a=0;a<i;a++){let i=r.range(.55,1);n.push({kind:`grass`,root:[e[0]+r.gauss()*.05,e[1],e[2]+r.gauss()*.05],yaw:r.range(0,6.28),lift:r.range(.9,1.5),bend:r.range(.3,1.1),length:t*r.range(.7,1.2),width:t*r.range(.45,.7),loose:1,colour:[.16*i,.15*i,.07*i],open:.8})}};for(let e=0;e<26;e++){let e=r.chance(.5)?1:-1,t=r.range(-1.4,1.4);j([e*l.x+Math.sin(t)*(l.round-.12),_-.55-Math.max(0,h(t*l.round*1.4+e*7,3)),-l.z+Math.cos(t)*(l.round-.12)],r.range(.2,.45),4)}for(let e=0;e<9;e++)j([r.range(-1.9,1.9),u-.15-.4*Math.max(0,h(e,9)),-i-.2],r.range(.2,.4),4)}function tf(e){let t={tone:od,number:.5},n=tt(Y.front);for(let n of[-1,1])e.sheet(6,1,t,(e,t,r)=>{let i=-1.6+3.2*e/6;[r.x,r.y,r.z]=[n*Y.tower.x+Math.sin(i)*Y.tower.round,t?Y.tower.high-.6:0,-Y.tower.z+Math.cos(i)*Y.tower.round]});Z(e,n,[-2.1,2.1],[Y.crown,Y.wall-.1],0,t);for(let r of[-1,1])$(e,n,r<0?[-2.1,-1.2]:[1.2,2.1],[0,Y.crown],[-.1,0],t,1)}function nf(e,t,n){let r={tone:[.5,.5,.5],number:.5},{left:i,right:a,kerbLeft:o,kerbRight:s,kerb:c,end:l}=q,u=([t,n],[i,a],c)=>{let[l,u]=[Math.max(1,Math.round((n-t)/1.4)),Math.max(1,Math.round((a-i)/c))];e.sheet(l,u,r,(e,r,c)=>{let[d,f]=[t+(n-t)*e/l,i+(a-i)*r/u];[c.x,c.y,c.z]=[d,ol(Math.min(s-.001,Math.max(o+.001,d)),f),-f]})},d=J.half+.02;u([-K.half-.05,K.half+.05],[-.05,K.length],.9),u([o,s],[K.length,J.from],1.2),u([o,-d],[J.from,J.to],1.4),u([d,s],[J.from,J.to],1.4);let f=Y.front+Y.deep+.4;u([o,-d],[J.to,f],1.4),u([d,s],[J.to,f],1.4),u([o,s],[f,48],1.6),u([o,s],[48,84],4),u([o,s],[84,l+1],10);for(let[t,n]of[[i-.1,o-.29],[s+.29,a+.1]])e.sheet(2,16,r,(e,r,i)=>{let a=K.length+(l-K.length)*(r/16)**1.8;[i.x,i.y,i.z]=[t+(n-t)*e/2,c,-a]});for(let[e,r]of[[o,1],[s,-1]]){let i=K.length;for(;i<100;){let a=i<50?n.range(.9,1.4):8,[o,s,l]=[i,n.gauss()*.004,c+n.gauss()*.004],u=[[.015,-.12],[.005,l-.045],[-.012,l-.012],[-.045,l],[-.3,l]];t.sheet(u.length-1,2,se(n,.09,[.4,.39,.375]),(t,n,i)=>{let[c,l]=u[r<0?t:u.length-1-t],d=[.004,a/2,a-.004][n];[i.x,i.y,i.z]=[e+r*c,l+s*(d/a-.5),-(o+d)],i.joint=n===1?0:.35}),i+=a}t.sheet(1,1,{tone:[.06,.058,.054],number:.5},(t,n,i)=>[i.x,i.y,i.z]=[e-r*.02,n?c-.015:-.15,r<0==(t===0)?-100:-K.length]),t.sheet(1,1,{tone:[.06,.058,.054],number:.5},(t,n,i)=>[i.x,i.y,i.z]=[e-r*(r<0==(t===0)?.02:.32),c-.012,n?-100:-K.length])}}var rf=`in vec2 vAt;
in vec4 vLamp;
uniform vec3 uGlow;
layout(location = 0) out vec4 outColor;
void main() {
  float r = length(vAt), globe = r / vLamp.x;
  float body = smoothstep(1.06, 0.90, globe) * (0.80 + 0.20 * sqrt(max(0.0, 1.0 - globe * globe)));
  float edge = smoothstep(1.0, 0.0, r);
  float halo = edge * edge * (0.050 / (0.35 + globe * globe * 0.16) + 0.012 * vLamp.w);
  outColor = vec4(uGlow * (vLamp.y * vLamp.z) * (body + halo), 1.0);
}
`,af=`// A street lamp: a card that always faces the lens, with the globe and the glare round it.
#include "day"
in vec4 iLamp;          // where; how strongly it burns
uniform vec2 uGlobe;    // radius of the globe, half the width of the card
uniform float uGrain;   // how wide a pixel is, one metre away
out vec2 vAt;
out vec4 vLamp;         // how large the globe is on the card; how strong; what the air leaves of it; how thick the glare is
void main() {
  vec3 P = iLamp.xyz;
  float d = distance(P, cameraPosition);
  // However far away, it stays a point of light.
  float globe = max(uGlobe.x, d * uGrain * 1.3), wide = max(uGlobe.y, globe * 3.0);
  vAt = position.xy;
  vec4 air = airTo(P);
  vLamp = vec4(globe / wide, iLamp.w * uGlobe.x * uGlobe.x / (globe * globe), air.a, smoothstep(10.0, 90.0, d));
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  gl_Position = projectionMatrix * viewMatrix * vec4(P + (right * position.x + up * position.y) * wide, 1.0);
}
`,of=class{mesh;glow=new d;grain={value:.001};constructor(e){let t=new r;t.setAttribute(`position`,new o(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),t.setIndex([0,1,2,0,2,3]);let a=[...lc(`left`),...lc(`right`)];t.setAttribute(`iLamp`,new n(new Float32Array(a.flatMap(([e,t,n],r)=>[e,t,n,.86+.28*(r*.618%1)])),4)),t.instanceCount=a.length,this.mesh=new l(t,new c({glslVersion:s,vertexShader:g(af),fragmentShader:rf,uniforms:{...e.uniforms,uGlobe:{value:new i(.2,1.9)},uGrain:this.grain,uGlow:{value:this.glow}},...F})),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.renderOrder=7}follow(e){this.grain.value=e}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose()}},sf=()=>[`left`,`right`].map(e=>[cc[e].x,cc[e].first,cc.each,cc.high]);function cf(e,t){if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++){let[r,i]=[e[n-1],e[n]];if(t<=i[0])return r[1]+(i[1]-r[1])*(t-r[0])/(i[0]-r[0])}return e[e.length-1][1]}var lf={small:{long:4,half:.87,wheels:[-1.24,1.27],round:.31,belt:[[-2,.6],[-1.965,.9],[-1.88,.97],[.75,.935],[1.25,.88],[1.68,.79],[1.9,.68],[2,.52]],wide:[[-2,.74],[-1.9,.83],[-1.4,.87],[1.2,.87],[1.65,.82],[1.9,.72],[2,.58]],cabin:{foot:[-1.93,.86],roof:[-1.42,-.02],high:1.47,wide:.585}},long:{long:4.62,half:.9,wheels:[-1.38,1.42],round:.325,belt:[[-2.31,.58],[-2.27,.88],[-2.18,.97],[-1.6,.985],[.85,.935],[1.5,.87],[2,.77],[2.22,.66],[2.31,.5]],wide:[[-2.31,.76],[-2.2,.85],[-1.6,.9],[1.4,.9],[1.95,.84],[2.2,.74],[2.31,.6]],cabin:{foot:[-1.78,.98],roof:[-1.02,.02],high:1.44,wide:.6}},van:{long:4.9,half:.95,wheels:[-1.5,1.52],round:.33,belt:[[-2.45,.6],[-2.43,1],[-2.38,1.05],[1.15,1.02],[1.7,.98],[2.15,.86],[2.38,.72],[2.45,.54]],wide:[[-2.45,.84],[-2.38,.92],[-1.8,.95],[1.6,.95],[2.1,.88],[2.35,.78],[2.45,.64]],cabin:{foot:[-2.42,1.42],roof:[-2.3,.62],high:1.92,wide:.74}}},uf=[.01,.01,.011];function df(e,{x:t,s:n,heading:r,kind:i,paint:a},o,s){let{long:c,half:l,belt:u,wide:d,cabin:f,wheels:p,round:m}=lf[i],h=B([t,ol(t,n)-.01,-n],(r>0?Math.PI:0)+s.gauss()*.012),g=s.next(),_={tone:a,number:g},v={tone:[.012,.014,.015],number:g},y={tone:uf,number:g},b=(e,t,n,r)=>[e.x,e.y,e.z]=h(t,n,r),x=o?14:8,S=[-1,...Array.from({length:x+1},(e,t)=>t/x),2],C=e=>-c/2+c*(e<.5?.5*(2*e)**1.5:1-.5*(2-2*e)**1.5),w=[[-.9,()=>.19],[-.985,()=>.3],[-1,()=>.56],[-.985,e=>e-.13],[-.91,e=>e-.015],[-.5,e=>e+.03],[0,e=>e+.042],[.5,e=>e+.03],[.91,e=>e-.015],[.985,e=>e-.13],[1,()=>.56],[.985,()=>.3],[.9,()=>.19]];e.of(X.paint).sheet(S.length-1,w.length-1,_,(e,t,n)=>{let r=Math.min(1,Math.max(0,S[e])),i=C(r),a=cf(u,i),[o,s]=w[t],c=Math.min(s(a),a+.045);S[e]<0||S[e]>1?b(n,0,.42,i):b(n,o*cf(d,i),Math.max(.19,c),i)});let{foot:T,roof:E,high:D,wide:O}=f,k=D-.07,A=e=>cf(u,e)-.01,j=l*.915;for(let t of[-1,1])e.of(X.glass).sheet(3,1,v,(e,n,r)=>{let i=t<0?e/3:1-e/3,a=n?E[0]+(E[1]-E[0])*i:T[0]+(T[1]-T[0])*i;b(r,t*(n?O+.012:j),n?k:A(a),a)});let M=(t,n,r,i)=>e.of(X.glass).sheet(4,1,v,(e,a,o)=>{let s=(i?1:-1)*(e/2-1),c=.1*(1-s*s)*(i?1:-.5);b(o,s*(a?O:r),a?k+.03*(1-s*s):A(t)+.03*(1-s*s),(a?n:t)+c)});M(T[1],E[1],j*.95,!0),M(T[0],E[0],j*.93,!1),e.of(X.paint).sheet(4,4,_,(e,t,n)=>{let[r,i]=[e/2-1,t/4],a=E[1]+.03+(E[0]-.03-E[1]-.03)*i;b(n,r*(O+.015),k+(D-k)*(1-.9*r**4)*Math.sin(Math.PI*(.18+.64*i))**.5,a+(t===0?.1*(1-r*r):0))});for(let t of[-1,1]){let n=(n,r,i)=>z(e.of(X.paint),[h(t*j,A(n),n),h(t*(O+.014),k+.01,r)],[i,.03],h(0,0,1).map((e,t)=>e-h(0,0,0)[t]),_,{edge:0});n(T[1]-.02,E[1],.055),n((T[0]+T[1])/2-.05,(E[0]+E[1])/2+.02,.07),n(T[0]+.12,E[0]+.04,i===`long`?.1:.16)}let ee=o?14:8;for(let t of p)for(let n of[-1,1]){let r=cf(d,t)*n,i=s.range(0,6),a=(i,a,o,s,c=0,l=Math.PI*2)=>e.of(o).sheet(ee,i.length-1,a,(e,a,o)=>{let u=c+(l-c)*e/ee,[d,f]=i[a];b(o,r+n*f,s+Math.sin(u)*d,t-n*Math.cos(u)*d)});a([[m+.065,.004],[0,.004]],y,X.rubber,m+.02,-.25,Math.PI+.25),a([[m,-.18],[m,-.015],[m-.02,.012],[m*.7,.016]],{tone:[.014,.014,.014],number:g},X.rubber,m),o?a([[m*.7,.014],[m*.62,-.012],[m*.24,.004],[0,.008]],{tone:[.12,.12,.125],number:i},X.zinc,m):a([[m*.7,.014],[0,0]],{tone:[.08,.08,.085],number:i},X.zinc,m)}if(!o)return;let N=(t,n,r)=>e.of(t).sheet(1,1,{tone:n,number:g},(e,t,n)=>b(n,...r[t?e?2:3:e])),P=c/2;for(let t of[-1,1]){let[n,r]=[cf(d,P-.14),cf(d,P-.42)],a=[[t*n*.62,.6,P-.035],[t*r*1.005,.62,P-.4],[t*r*.99,.755,P-.42],[t*n*.66,.7,P-.075]];N(X.glass,[.1,.1,.1],t>0?a:[a[1],a[0],a[3],a[2]]);let o=cf(d,-P+.05),s=[[t*o*1.02,.7,-P+.1],[t*o*.7,.7,-P+.012],[t*o*.7,.9,-P+.028],[t*o*1.02,.9,-P+.12]];N(X.glass,[.13,.008,.006],t>0?s:[s[1],s[0],s[3],s[2]]);let c=T[1]-.16;e.of(X.paint),z(e,[h(t*(j-.02),A(c)+.05,c),h(t*(j+.17),A(c)+.08,c-.02)],[.075,.12],h(0,0,1).map((e,t)=>e-h(0,0,0)[t]),_,{closed:!0});for(let e of[T[1]-.1,(T[0]+T[1])/2-.03,T[0]+(i===`van`?.9:.55)]){let n=cf(d,e)*1.003,r=[[t*n,.3,e],[t*n,.3,e-t*.011],[t*n*.99,A(e)-.12,e-t*.011],[t*n*.99,A(e)-.12,e]];N(X.rubber,uf,r)}}N(X.zinc,[.3,.3,.28],[[-.26,.4,P+.012],[.26,.4,P+.012],[.26,.51,P+.008],[-.26,.51,P+.008]]),N(X.zinc,[.3,.3,.28],[[.26,.6,-P-.012],[-.26,.6,-P-.012],[-.26,.71,-P-.004],[.26,.71,-P-.004]])}var ep={laced:[.026,.017,.012],boots:[.013,.012,.012],heels:[.07,.01,.012],child:[.3,.19,.022]};function tp(e,{x:t,s:n,turn:r,kind:i},a){let o=i===`child`?.66:i===`heels`?.86:1,s=ep[i],c=i===`heels`?.062:0,l=[[0,0],[.02,.024],[.09,.034],[.25,.034],[.42,.032],[.58,.041],[.72,.047],[.86,.041],[.95,.027],[1,0]],u=i===`boots`?.185:i===`child`?.21:0,d=i===`heels`?[[0,.045],[.06,.062],[.25,.045],[.6,.03],[.78,.04],[1,.02]]:[[0,.066],[.05,.078],[.25,.068],[.4,.078],[.52,.074],[.74,.05],[.92,.04],[1,.022]],f=i===`heels`?[.04,.72]:[.05,.42];for(let p of[-1,1]){let m=t+p*.075*o*(i===`child`?1.25:1)+a.gauss()*.012,h=n+a.gauss()*.035,g=B([m,ol(m,h)+.004,-h],Math.PI+r-p*.13+a.gauss()*.06),_=a.next(),v=e=>(-.115+.285*e)*o,y=e=>c*o*Math.max(0,1-e/.62)**.8,b={tone:s,number:_},x=e=>-p*.01*o*Math.sin(Math.PI*e);e.of(X.leather).sheet(11,8,b,(e,t,n)=>{let r=(.5-.5*Math.cos(Math.PI*e/11))*.6+e/11*.4,[i,a]=[cf(l,r)*o,cf(d,r)*o],[s,c]=(r>f[0]&&r<f[1]?[[-1,0],[-1.04,.5],[-.88,1],[-.7,.98],[0,.34],[.7,.98],[.88,1],[1.04,.5],[1,0]]:[[-1,0],[-1.02,.42],[-.82,.78],[-.45,.96],[0,1.02],[.45,.96],[.82,.78],[1.02,.42],[1,0]])[t];[n.x,n.y,n.z]=g(x(r)+s*i,.02*o+y(r)+c*(a-.012*o),v(r))});let S={tone:i===`child`?[.1,.06,.01]:[.012,.011,.01],number:_};if(e.of(X.rubber).sheet(11,3,S,(e,t,n)=>{let r=e/11,i=(cf(l,r)+.004)*o,[a,s]=[[-1,0],[-1,.022],[1,.022],[1,0]][t];[n.x,n.y,n.z]=g(x(r)+a*i,y(r)+s*o,v(r)+(r===0?-.004:r===1?.005:0))}),c>0&&R(e.of(X.rubber),[g(0,0,v(.09)),g(0,c*o,v(.1))],e=>.007+.013*e,S,{sides:5}),u>0){let[t,n,r]=[v(.22),.04*o,.052*o],i=i=>e.of(X.leather).sheet(10,3,{tone:i?[s[0]*.4,s[1]*.4,s[2]*.4]:s,number:_},(e,a,s)=>{let c=e/10*Math.PI*2*(i?-1:1),l=a/3,d=.055*o+(u*o-.055*o)*l,f=(1+.16*l+.05*Math.sin(c*2+l*5))*(i?.94:1);[s.x,s.y,s.z]=g(Math.cos(c)*n*f,d+.006*Math.sin(c),t-Math.sin(c)*r*f-.012*l*o)});i(!1),i(!0)}}}var np={wide:.52,deep:.19,shaft:.8};function rp(e,{x:t,s:n,turn:r,over:i},a,o,s){let c=(e,t)=>{let n=Math.abs(e*8%1-.5)*2,r=1-.075*(1-n**2)*t,i=np.wide*Math.sin(t*1.28)/Math.sin(1.28)*r,a=e*Math.PI*2;return[Math.cos(a)*i,np.shaft-np.deep*t**1.9-.012*(1-n**2)*t,-Math.sin(a)*i]},l=s;if(!l){let e=B([0,0,0],r,i),a=Math.min(...Array.from({length:32},(t,n)=>e(...c(n/32,1))[1]),e(0,-.03,0)[1],e(0,np.shaft+.04,0)[1]);l=B([t,ol(t,n)-a,-n],r,i)}let u=l,d=o.next();for(let t of[!1,!0])e.of(X.cloth).sheet(24,5,{tone:t?[a[0]*.6,a[1]*.6,a[2]*.6]:a,number:d},(e,n,r)=>{let[i,a,o]=c(t?1-e/24:e/24,1-n/5);[r.x,r.y,r.z]=u(i,a-(t?.004:0),o)});let f={tone:[.16,.16,.165],number:d},p=(t,n,r,i=f,a=X.zinc)=>R(e.of(a),t.map(e=>u(...e)),n,i,{sides:r});for(let e=0;e<8;e++){p([.02,.35,.7,1].map(t=>{let[n,r,i]=c(e/8,t);return[n,r-.008,i]}),.0024,3);let[t,n,r]=c(e/8,.5);p([[0,np.shaft-.3,0],[t,n-.008,r]],.0018,3)}p([[0,.02,0],[0,np.shaft+.045,0]],.0055,6),p(ie([[0,.12,0],[0,0,0],[.012,-.045,0],[.045,-.062,0],[.076,-.04,0],[.08,-.008,0]],3),.0105,6,{tone:[.03,.016,.01],number:d},X.wood)}var ip=[.016,.019,.018];function ap(e,t){let n=[[.17,0],[.17,.1],[.125,.16],[.115,.62],[.135,.7],[.08,.8],[.062,1.2],[.045,3.45],[.06,3.52],[.045,3.58],[.105,3.68],[.13,3.74],[.1,3.76]];for(let[r,,i]of[...lc(`left`),...lc(`right`)])ce(e.of(X.iron),n,-i<62?9:5,{tone:ip,number:t.next()},B([r,q.kerb,i],0,t.gauss()*.004)),ce(e,[[.09,4.16],[.05,4.22],[.012,4.3],[0,4.34]],7,{tone:ip,number:.4},B([r,0,i]))}function op(e,t){for(let[n,r,i]of[[q.kerbLeft-.32,9.6,34],[q.kerbRight+.32,9.2,40]])for(let a=r;a<i;a+=1.55)t.chance(.06)||ce(e.of(X.iron),[[.038,0],[.038,.82],[.05,.85],[.052,.93],[.03,.985],[0,.99]],7,{tone:ip,number:t.next()},B([n,q.kerb,-a],t.range(0,6),Math.abs(t.gauss())*.03))}var sp=[{x:-6.98,s:15.1,turn:Math.PI/2},{x:9.16,s:18.95,turn:-Math.PI/2}];function cp(e){for(let{x:t,s:n,turn:r}of sp){let i=B([t,q.kerb,-n],r);R(e.of(X.iron),[i(0,0,0),i(0,2.75,0)],.042,{tone:ip,number:.5},{sides:8}),z(e,[i(0,2.02,.1),i(0,2.62,.1)],[.24,.16],i(1,0,0).map((e,t)=>e-i(0,0,0)[t]),{tone:uf,number:.5},{closed:!0});for(let[t,n,r]of[[2.46,[1,.1,.06],.25],[2.2,[.1,1,.42],.75]])e.of(X.lens).sheet(10,1,{tone:n,number:r},(e,n,r)=>{let a=e/10*Math.PI*2;[r.x,r.y,r.z]=i(Math.cos(a)*.082*(1-n),t+Math.sin(a)*.082*(1-n),.186+.006*n)})}}function lp(e,t){let[n,r]=[q.kerb-.03,1.02],[i,a]=[-J.from+.16,-(Y.tower.z-.6)],o=J.half+.16,s=[];for(let e of[-1,1])s.push([[e*(J.stair+.1),n,i],[e*o,n,i]],[[e*o,n,i],[e*o,n,a]]);let c=()=>({tone:ip,number:t.next()});e.of(X.iron);for(let[i,a]of s){let o=Math.hypot(a[0]-i[0],a[2]-i[2]),s=[(a[0]-i[0])/o,0,(a[2]-i[2])/o],l=(e,t)=>[i[0]+s[0]*e,n+t,i[2]+s[2]*e];for(let[t,n]of[[r,.045],[.14,.032]])z(e,[l(0,t),l(o,t)],[n,n*.7],[-s[2],0,s[0]],c(),{edge:.2});let u=Math.round(o/.128);for(let n=0;n<=u;n++){let i=o*n/u,a=n%11==0||n===u,d=t.gauss()*.004;a?(R(e,[l(i,-.02),l(i,r+.1)],.024,c(),{sides:6}),ce(e,[[.024,0],[.036,.03],[.03,.062],[0,.075]],6,c(),(e,t,n)=>{let a=l(i,r+.09);return[a[0]+e,a[1]+t,a[2]+n]})):z(e,[l(i,.12),l(i+d,r)],[.014,.014],[s[2],0,-s[0]],c(),{edge:0})}}}var up=([e,t,n])=>{let r=Math.hypot(e,t,n)||1;return[e/r,t/r,n/r]};function dp(e,t,n,r,i,a){let o=[e],[s,c]=[e,up(t)];for(let e=0;e<r;e++)c=up([c[0]+a.gauss()*.17,c[1]+a.gauss()*.12+i/r,c[2]+a.gauss()*.17]),s=[s[0]+c[0]*n/r,s[1]+c[1]*n/r,s[2]+c[2]*n/r],o.push(s);return o}var em=(e,t)=>{let n=Math.min(e.length-1.001,Math.max(0,t*(e.length-1))),[r,i]=[Math.floor(n),n%1],[a,o]=[e[r],e[r+1]];return{at:[a[0]+(o[0]-a[0])*i,a[1]+(o[1]-a[1])*i,a[2]+(o[2]-a[2])*i],run:up([o[0]-a[0],o[1]-a[1],o[2]-a[2]])}};function tm(e,t,{x:n,s:r,high:i,wide:a},o,s,c){let l={tone:[.07,.066,.056],number:s.next()};e.of(X.bark);let u=i*.0135,d=i*s.range(.3,.36),f=dp([n,q.kerb-.05,-r],[s.gauss()*.05,1,s.gauss()*.05],i*.8,o?9:6,.25,s);R(e,f,e=>u*(1.25-e)*(1+.55*Math.exp(-e*26)),l,{sides:o?8:6,knots:s,uneven:o?.05:0});let p=(e,n,r)=>{let i=up([n[0]*.8+s.gauss()*.55,n[1]*.8+.3+s.gauss()*.45,n[2]*.8+s.gauss()*.55]),a=s.range(.75,1.2);t.push({kind:`twig`,root:e,yaw:Math.atan2(-i[0],-i[2]),lift:Math.asin(i[1]),bend:s.range(-.45,.05),roll:s.range(0,Math.PI),length:r,width:r*s.range(.42,.62),loose:.1,colour:[.062*a,.056*a,.047*a],open:.9})},m=o?13:9;for(let t=0;t<m;t++){let n=d/(i*.8)+(1-d/(i*.8))*((t+s.range(0,.6))/m)**.9*.96,{at:r}=em(f,n),h=t*2.4+s.gauss()*.4,g=c&&t===2?Math.hypot(c[0]-r[0],c[1]-r[1],c[2]-r[2]):a*(1.35-.75*n)*s.range(.85,1.15),_=dp(r,c&&t===2?[c[0]-r[0],c[1]-r[1]-g*.12,c[2]-r[2]]:[Math.cos(h),.55+.9*n,Math.sin(h)],g,o?6:4,.55,s),v=u*(.6-.36*n);R(e,_,e=>v*(1-.8*e),l,{sides:o?5:4});let y=o?8:6;for(let t=0;t<y;t++){let n=.22+.78*(t+s.range(0,.8))/y,{at:r,run:i}=em(_,n),a=s.range(0,Math.PI*2),c=dp(r,up([i[0]*.75+Math.cos(a)*.75,i[1]*.75+.35+.2*s.gauss(),i[2]*.75+Math.sin(a)*.75]),g*s.range(.3,.52)*(1.15-.5*n),o?4:2,.45,s);R(e,c,e=>v*.42*(1-.35*n)*(1-.78*e),l,{sides:3});let u=o?8:6;for(let e=0;e<u;e++){let{at:t,run:n}=em(c,.25+.75*(e+s.range(0,.9))/u);p(t,n,s.range(.7,1.35)*(o?1:1.35))}p(c[c.length-1],em(c,.99).run,s.range(.6,1))}p(_[_.length-1],em(_,.99).run,s.range(.7,1.1))}let{at:h,run:g}=em(f,.99);for(let e=0;e<4;e++)p(h,g,s.range(.7,1.1))}var nm=[[.016,.016,.018],[.14,.016,.018],[.02,.03,.05],[.24,.2,.13],[.018,.034,.026]];function*rm(e){let t=dl();rd(t,e.fork(`houses`)),yield;let[n,r,i,a]=[new st,new st,new ul,new ul],[o,s]=[[],[]];dd(n,i,e.fork(`pit`)),ef(n,i,o,e.fork(`gate`)),tf(t.shapes),yield,nf(r,t.stone,e.fork(`paving`));let c=e.fork(`left behind`);for(let e of dc)tp(i,e,c);el.forEach((e,t)=>rp(e.rocks?a:i,e,nm[t%nm.length],c,e.rocks?(e,t,n)=>[e,t,n]:void 0));let[l,u]=[1.62,15.35],d=B([l,ol(l,u)+.012,-u],.5,-Math.PI/2);t.panes.add((e,t,n)=>d(e,t-.07,n),[-.034,.034],[0,.145],0,{lit:1,warm:0,kind:ic.light,number:.5}),ap(i,c),op(i,c),cp(i),lp(i,c),yield;let f=e.fork(`cars`);for(let e of rl(f))df(i,e,e.s<44,f);yield;let p=e.fork(`trees`);return il(p).forEach((e,t)=>tm(i,s,e,e.s<48,p.fork(`tree ${t}`),t===0?[-3.1,8.6,-14.6]:void 0)),{town:t,gate:n,ground:r,things:i,rocking:a,growing:o,twigs:s}}var im={sky:4.3,shown:.98,bounce:.85,grey:.8,thick:.0042,lamp:48,shop:3.4,torch:9,homes:7,globe:60,dusk:.1},am={deep:[.7,.71,.76],bright:[1.06,1.05,1.08],gap:[1.1,1.12,1.18],foot:[.8,.735,.655]},om=[.62,.78,1.2],sm=[1,.66,.35],cm={dark:[.13,.108,.09],pale:[.52,.449,.402],white:[.69,.606,.535],stain:[.48,.385,.315],shaft:[.5,.435,.37],tip:[.9,.91,.94],fringe:.1,deep:.46,through:.55,halo:.55,soft:.8,grain:.12,combed:1,shrinks:.55,iris:[.15,.128,.1],bead:[.165,.14,.11],cloud:.3,glint:.5,lid:[.25,.172,.13],lidPale:[.54,.452,.372],lids:[.4,.3,0],ball:[.43,.38,.32],irisSize:.52,down:[.39,.315,.25],downPale:[.66,.57,.47]},lm={feathers:165,street:3600,core:26,wall:.8,round:1.45},um=[1,.81,.61],dm={left:105,right:45},eh=new d(0,31.6,-60.6),th=2.2,nh={length:150,parts:4},rh=()=>({uCandles:{value:Array.from({length:4},()=>new p)},uRow:{value:sf().map(e=>new p(...e))},uShop:{value:uc.map(({side:e,from:t,to:n,strong:r})=>new p(e<0?q.left+.25:q.right-.25,t,n,r))},uLampLight:{value:new d},uShopLight:{value:new d},uTorchAt:{value:new p},uGate:{value:new p(-Y.front,Y.half,Y.springs,Y.crown)},uHollow:{value:new p(J.half,-J.from,-J.to,J.deep)},uRoof:{value:new p},uFronts:{value:new i(q.left,q.right)},uEvening:{value:new d},uHomes:{value:new d},uTime:{value:0}}),ih=()=>({uSun:{value:new p(0,0,0,.3)},uSunLine:{value:new d},uSunLight:{value:new d},uBounce:{value:new d},uInto:{value:new t},uLost:{value:new p(5,15,1,1)},uLow:{value:1},uGlowAt:{value:new p},uGlowLight:{value:new d}}),ah=class e{renderer;parts;pose;kit=`street`;room=1.05;scene=new u;angel={presence:0,voice:0,notches:0,binding:0};path=oc;mood={ambient:[0,0,0],haze:.004,far:320,day:[1,.86,.7],look:{meterAim:.3,leastGain:.11,mostGain:.22,gloom:1.6,toe:.35,bloom:.13,noise:1.6,thick:4e-4}};floorInView=!0;resting=!1;constructor(e,t,n){this.renderer=e,this.parts=t,this.pose=n;let{walls:r,sky:i,lamps:a,fires:o,umbrella:s,dust:c,plumes:l,cut:u}=t;this.scene.add(r,i.mesh,s,l.group,u.group,a.mesh,o.mesh,c.points)}static async build(t,n){let{gl:r,macro:i,mirror:a}=t,o=new _({patches:[new d(-.72,.68,-.1),new d(.72,.68,-.1),new d(0,.62,-.78)],shares:[.32,.3,.38],thick:im.thick,mouth:[K.half,K.high,-K.length]}),u=A(r);await P();let f=m(r,lt,1024,.006,1);await P();let v=new h(r,ct,{width:1024,height:1024});await P();let T=new M(o,u.pictures[0],i,{lay:[.21,1.25,0,.8],wind:[.0011,6e-4,5e-4,3e-4]}),E=ih(),D={pieces:{veil:sn},uniforms:{...T.heaven,...E}},O=await y.grow(na(n.fork(`leuviah`)),{day:o,feather:v.pictures[0],macro:i,colours:cm,stations:17,near:[1.4,.05],fine:!0,drawn:!0,pieces:oa,cuts:[{parts:4,long:12,within:13,round:1.6},{parts:3,long:4,within:1/0,round:1.4}],sketch:{every:3,parts:2},own:D},n.fork(`plumage`));await P();let k=rh(),j={shadow:on,lamps:en,round_about:an},N={day:o,pieces:j,uniforms:k},F=await oh(rm(n.fork(`street`)));for(let e of[`limestone`])t.tile(e),await P();let I=(e,t={},n=L,r=0)=>new c({glslVersion:s,vertexShader:n,fragmentShader:g(e,{seen:x,wet:C,...j}),side:r,uniforms:{...ue,...S(N),tMacro:{value:i},...t}}),R=t.tile(`limestone`),re=e=>({tColor:{value:R.color},tDetail:{value:R.detail},uTile:{value:R.metres},uBump:{value:e},uWet:{value:1}}),ie={value:Array.from({length:8},()=>new p(0,0,.2,0))},z={stone:I(dt,{...re(.7),uMortar:{value:new d(.1,.092,.08)}}),dark:I(ut,{},L,2),rails:I(rn,{},L,2),panes:I(tn,{},nn),gate:w({tile:R,macro:i,bump:1.4,shine:.035,mortar:[.03,.028,.024],damp:{rises:0,rising:0,runs:.9,moss:.75}},N),ground:I(cn,{uSoles:ie,tAsphalt:{value:f.pictures[0]},uKerbs:{value:new p(q.kerbLeft,q.kerbRight,nl.from,nl.to)},tMirror:{value:a.target.texture},uMirror:{value:a.matrix}})};z.rails.alphaToCoverage=!0;let B=new oe(nh.length,nh.parts),V=(e,t,n=0,r=0)=>B.add(e,t,{seenFar:!0,layer:n,order:r}),{town:ae,gate:H,ground:se,things:ce,rocking:le,growing:de,twigs:et}=F,tt=(e,t,n)=>cl(e,t,n);V(ae.stone.finish(tt),z.stone,1),await P(),V(ae.dark.finish(tt),z.dark,1),V(ae.rails.finish(()=>1),z.rails,1),V(ae.panes.finish(),z.panes),V(ae.shapes.finish(()=>1),z.stone,2),await P(),V(H.finish(tt),z.gate,1),await P(),V(ce.finish(tt),z.dark,1),await P(),V(se.finish(tt),z.ground,1);let nt=new ne(t);nt.plant([...de,...et],B,nh.length/nh.parts,n.fork(`growing`),{seenFar:!0,layer:1}),b(B.group,N);let rt=new l(le.finish(()=>1),z.dark);rt.matrixAutoUpdate=!1,rt.layers.set(1);let it=new te(i,ud.map(([e,t,n])=>({x:e,y:t-.05,z:n,tall:.42,wide:.2,wild:.9,strength:0})),n.fork(`torches`));return it.mesh.layers.set(1),new e(t,{day:o,painted:[u,f,v],sky:T,leuviah:new eo(n.fork(`ways`),eh,new d(0,0,-oc.stair)),plumes:O,cut:new as(o,i,D),hers:E,lamps:new of(o),fires:it,dust:new ee(n.fork(`dust`),Math.min(t.largestPoint,160)),foliage:nt,walls:B.group,umbrella:rt,soles:ie,numbers:k},ca())}get mirrored(){return this.floorInView}get soles(){return this.parts.soles.value}prepare({time:e,torch:t,flash:n,actors:r},i){let{angel:a,pose:o,parts:{day:s,sky:c,lamps:l,fires:u,dust:d,foliage:f,umbrella:p,numbers:m,leuviah:h,plumes:g,cut:_,hers:v}}=this,y=s.uniforms;h.at(e,a,o);let b=a.presence>0;g.group.visible=b&&o.parted>0,_.group.visible=b,b&&_.follow(o,e,i.position),g.group.visible&&(h.lay(o,g.bones,e),g.follow(e,a.voice,i,(e,t)=>{if(t.seed===ta.seed)return .32*o.great;let n=t.waits;return n?o.answers[n-1]*o.opened*1.2:o.opened}));let x=-i.position.z,S=(1-E(0,.45,a.presence))*E(10,20.5,x);i.getWorldDirection(lh);let{light:C,white:w,aperture:O,size:A,middle:M,down:ee,beside:N,shut:P}=o,F=k(K,i.position,lh,(1+1.3*S)*O);ue.uTorch.value*=F*j(1+th*S**2,lh.y<-.02?-i.position.y/lh.y:40),ue.uFlash.value*=F;let I=T(1,im.dusk,S)*F,L=(e,[t,n,r],i)=>e.set(t*T(1,om[0],S),n*T(1,om[1],S),r*T(1,om[2],S)).multiplyScalar(i);L(y.uSky.value,[.97,.99,1.06],im.sky*I),L(y.uBounce.value,[1.04,.98,.92],im.bounce*T(1,.3,S)*F*(1+30*w+260*w**4)),L(y.uGrey.value,am.foot,im.grey*T(1,.14,S)*F),y.uMouthLight.value.copy(y.uSky.value).multiplyScalar(.36).add(y.uBounce.value);let te=im.shown*T(1,.12,S)*F;L(c.deep,am.deep,te),L(c.bright,am.bright,te),L(c.gap,am.gap,te),L(c.foot,am.foot,te),L(m.uEvening.value,am.bright,te),c.at(e);let ne=b?C*F:0,R=ne*A*A;uh.copy(o.left[0]).add(o.right[0]).multiplyScalar(.5),dh.copy(o.left[8]).add(o.right[8]).multiplyScalar(.5),tg.set(1,0,0).transformDirection(o.frame),eg.set(0,0,-1).transformDirection(o.frame),v.uSunLine.value.copy(dh).sub(uh).multiplyScalar(.4),uh.add(dh).multiplyScalar(.5).addScaledVector(eg,2.4*A).addScaledVector(tg,.8*A),v.uSun.value.set(uh.x,uh.y,uh.z,.5*A),v.uSunLight.value.set(...um).lerp(ch,D(w+.3*P)).multiplyScalar(lm.feathers*R*(1+1.2*(1-E(.25,.9,o.open)))),v.uInto.value.copy(o.frame).invert();let re=E(.12,1,o.grown);v.uLost.value.set(T(-.8,5,re),T(1.2,15,re),o.open,o.cloud),L(v.uBounce.value,[1,.945,.87],lm.round*I*(1+.25*C)*(1+30*w+260*w**4)),y.uSun.value.set(M.x,M.y,M.z,3*A),y.uSunLight.value.set(...um).multiplyScalar(lm.street*R),v.uLow.value=o.low,v.uGlowAt.value.copy(y.uSun.value),v.uGlowLight.value.copy(y.uSunLight.value),_.core.set(1,.91,.78).lerp(ch,D(w)).multiplyScalar(lm.core*ne),_.wall.set(1,.8,.6).multiplyScalar(lm.wall*I*(.35+.65*C)),ng.copy(M).sub(i.position).normalize(),c.behind.set(ng.x,ng.y,ng.z,26),c.behindLight.set(1,.86,.68).multiplyScalar(.48*ne*(1-.8*D(ee))),m.uRoof.value.set(0,3,-oc.stair,3.2*D(N)),m.uTime.value=e,m.uLampLight.value.set(...sm).multiplyScalar(im.lamp*F),m.uShopLight.value.set(1,.68,.36).multiplyScalar(im.shop*F),m.uHomes.value.set(1,.64,.3).multiplyScalar(im.homes*F),l.glow.set(1,.76,.46).multiplyScalar(im.globe*F),l.follow(Math.tan(i.fov*Math.PI/360)/437),u.burn(e,i.position,F);let[ie,z,B]=ud[0];m.uTorchAt.value.set(ie+.35,z+.35,B,im.torch*F*(1+.1*Math.sin(e*13.1)*Math.sin(e*5.3)+.06*Math.sin(e*27.7))),f.stir(e);let{x:V,s:ae,turn:H,over:oe}=el.find(({rocks:e})=>e)??el[0],se=.1*Math.max(0,Math.sin(e*.31)*Math.sin(e*.17+1))**.7*Math.sin(e*2.1)+.04*Math.sin(e*.9);p.matrix.makeRotationY(H+.5*se).multiply(rg.makeRotationX(oe+se)).setPosition(V+.12*se,ol(V,ae)+.4-.05*Math.abs(se),-ae),p.matrixWorldNeedsUpdate=!0,le.value.copy(y.uGrey.value);let ce=Math.asin(D(lh.y,-1,1))-i.fov*Math.PI/360*1.08;if(this.floorInView=ce<-.01,d.points.visible=x<K.length+1.2&&t+n>0,d.points.visible&&d.drift(i,e),r[0]){s.on(sh,ue.uAmbient.value,3.6*(1-.75*D(N)));let{x:e,y:t,z:n}=M,r=D(N);ue.uDay.value.set(T(e,0,r),T(t,3.4,r),T(n,-oc.stair-2.2,r),.5*y.uSunLight.value.y);let[i,a]=ue.uCandles.value;ue.uFlame.value.set(1,.83,.62),ue.uFlameAir.value=0,i.set(-1.8,5.4,-oc.stair+3,dm.left*F*(1-r)),a.set(3.4,3.2,-oc.stair+2.2,dm.right*F*(1-r))}else ue.uDay.value.w=0}rest(){this.resting=!0;for(let e of this.parts.painted)e.rest()}async wake(){if(this.resting){this.resting=!1;for(let e of this.parts.painted)e.paint(),await N(this.renderer.gl)}}dispose(){let{sky:e,lamps:t,fires:n,foliage:r,dust:i,walls:a,umbrella:o,painted:s,plumes:c,cut:l}=this.parts;V(a),V(o);for(let n of[e,t,r,c,l,...s])n.dispose();for(let{geometry:e,material:t}of[i.points,n.mesh])e.dispose(),t.dispose()}};async function oh(e){for(;;){let{done:t,value:n}=e.next();if(t)return n;await P()}}var sh=new d(0,.3,.95).normalize(),ch=new d(1.02,1,.95),[lh,uh,dh,eg,tg,ng]=[new d,new d,new d,new d,new d,new d],rg=new t,ig=(e,{rng:t})=>ah.build(e,t.fork(`street`));export{ig as make};