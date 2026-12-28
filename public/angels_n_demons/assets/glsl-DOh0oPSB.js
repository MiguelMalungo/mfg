import{W as e,vn as t}from"./three.core-CX-HbF2M.js";var n={innerDegrees:8,outerDegrees:22,range:14,spill:.06,spillFade:.5,reference:4,power:2.3},r=t=>Math.cos(e.degToRad(t));function i(e){let t=(1-e)/(1-r(n.outerDegrees)),i=(1-e)/(1-r(n.innerDegrees));return .7*Math.max(0,1-t)**2+(.3-n.spill)*Math.exp(-i*1.4)+n.spill*Math.exp(-t*n.spillFade)}function a(t){let r=e.clamp(1-(t/(n.range*1.25))**4,0,1);return(n.reference**2+.35)/(t**2+.35)*r**2}var o=new t;function s(t,n,r){o.copy(t).sub(n);let s=o.length(),c=s>1e-6?e.clamp(o.dot(r)/s,-1,1):1;return{light:i(c)*a(s),degrees:e.radToDeg(Math.acos(c)),metres:s}}var c=12;function l(t,i){return 8*(.12+.88*e.smoothstep(r(t),.62,.95))*(n.reference**2+.35)/(i**2+.8)*e.clamp(1-(i/c)**4,0,1)**2}var u={develop:`// How the phone turns light into colours, and what is needed to go back from colours to light.

const vec3 LUMA = vec3(0.25, 0.65, 0.10);

vec3 film(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

// The light that the film shows as this.
vec3 unfilm(vec3 y) {
  vec3 a = 2.51 - 2.43 * y;
  vec3 b = 0.59 * y - 0.03;
  return (b + sqrt(b * b + 0.56 * a * y)) / (2.0 * a);
}

// Less light toward the corners. \`r2\`: the distance from the middle, squared.
float corners(float r2) {
  return 1.0 - 0.34 * smoothstep(0.15, 1.7, r2);
}

// Cold shadows, warm highlights.
vec3 grade(float tone) {
  return mix(vec3(0.90, 1.00, 1.07), vec3(1.035, 1.0, 0.955), smoothstep(0.0, 0.42, tone));
}
`,light:`// The one light model. The torch sits at the lens, so what it does to a surface is a
// function of the angle from the beam's axis and the distance, and it casts no shadow
// the lens can see. Same numbers as src/render/torch.ts.

#define CANDLES 4

uniform vec3 uTorchPos;
uniform vec3 uTorchDir;
uniform float uTorch;          // how strong: 0 is off
uniform float uFlash;          // how strong the burst is, on the same scale
uniform vec4 uBeam;            // 1/(1-cos outer), 1/(1-cos inner), spill, 1/(range * 1.25)
uniform vec4 uCandles[CANDLES]; // position, strength (already flickering)
uniform vec3 uFlame;           // the colour of every flame here
uniform vec4 uDay;             // an open doorway with the day behind it: position, strength
uniform vec3 uDayColor;
uniform vec3 uAmbient;
uniform vec4 uGlow;            // walls to the left and right that glow: their light, and how far from the path they are (m)
uniform float uHaze;           // how much the air swallows, per metre

const vec3 TORCH_COLOR = vec3(0.97, 1.0, 1.02);
const vec3 FLASH_COLOR = vec3(1.0, 0.985, 0.96);

float beamShape(float c) {
  float t = (1.0 - c) * uBeam.x;
  float hot = (1.0 - c) * uBeam.y;
  float body = max(0.0, 1.0 - t);
  return 0.70 * body * body + (0.30 - uBeam.z) * exp(-hot * 1.4) + uBeam.z * exp(-t * 0.5);
}

float torchFalloff(float d) {
  float w = d * uBeam.w;
  w = clamp(1.0 - w * w * w * w, 0.0, 1.0);
  return 16.35 / (d * d + 0.35) * w * w;
}

vec3 torchLight(float c, float d) {
  return TORCH_COLOR * (uTorch * beamShape(c) * torchFalloff(d));
}

vec3 flashLight(float c, float d) {
  if (uFlash <= 0.0) return vec3(0.0);
  float wide = 0.12 + 0.88 * smoothstep(0.62, 0.95, c);
  float reach = clamp(1.0 - d * d * d * d / 20736.0, 0.0, 1.0);   // nothing left at twelve metres
  return FLASH_COLOR * (uFlash * 8.0 * wide * 16.35 / (d * d + 0.8) * reach * reach);
}

// Everything that leaves the phone toward a point: torch and flash together.
vec3 phoneLight(float c, float d) {
  return torchLight(c, d) + flashLight(c, d);
}

// How long it is does not matter, only where it points. What points nowhere stays nothing, instead of no number at all:
// that would be a black square on the screen.
vec3 pointing(vec3 v) {
  return v * inversesqrt(max(dot(v, v), 1e-12));
}

// A mirror-ish highlight for a surface of a given roughness.
float glint(vec3 N, vec3 L, vec3 V, float rough) {
  float nh = max(dot(N, normalize(L + V)), 0.0);
  float a = rough * rough;
  float a2 = a * a;
  float q = nh * nh * (a2 - 1.0) + 1.0;
  return min(a2 / (4.0 * q * q), 24.0);
}

// P, N: where and which way. V: toward the eye. \`rough\` 0 mirror .. 1 chalk.
// \`shine\`: how much of the light bounces off the top (0.04 stone, 0.6 metal).
// \`open\`: how open the spot is to the room (ambient occlusion).
vec3 shade(vec3 P, vec3 N, vec3 V, vec3 albedo, float rough, float shine, float open) {
  vec3 toLight = uTorchPos - P;
  float d = length(toLight);
  vec3 L = toLight / d;
  float nl = dot(N, L);

  // Rough things lit from the eye itself look flat, like the full moon and like
  // people in flash photographs (Oren-Nayar, seen from the lamp).
  float facing = max(nl, 0.0);
  float flat_ = (0.784 * facing + 0.331 * (1.0 - facing * facing)) * smoothstep(-0.3, 0.12, nl);
  vec3 arriving = phoneLight(dot(-L, uTorchDir), d) * exp(-uHaze * d);
  float crease = mix(open, 1.0, 0.25);
  vec3 color = arriving * (albedo * flat_ * crease + shine * glint(N, L, V, rough) * facing * open);

  for (int i = 0; i < CANDLES; i++) {
    float strength = uCandles[i].w;
    if (strength <= 0.0) continue;
    vec3 toFlame = uCandles[i].xyz - P;
    float d2 = dot(toFlame, toFlame);
    float reach = max(0.0, 1.0 - d2 / 49.0);
    vec3 F = toFlame * inversesqrt(d2);
    float nf = dot(N, F);
    float wrapped = max(0.0, (nf + 0.18) / 1.18);
    float arrives = strength * reach * reach / (d2 + 0.012);
    color += uFlame * arrives * open *
      (albedo * wrapped + shine * glint(N, F, V, max(rough, 0.12)) * max(nf, 0.0));
  }

  if (uDay.w > 0.0) {
    vec3 toDoor = uDay.xyz - P;
    float d2 = dot(toDoor, toDoor);
    vec3 F = toDoor * inversesqrt(d2);
    float nf = dot(N, F);
    float arrives = uDay.w * max(-F.z, 0.0) / (d2 + 1.2);
    color += uDayColor * arrives * open *
      (albedo * max(0.0, (nf + 0.1) / 1.1) + shine * glint(N, F, V, max(rough, 0.2)) * max(nf, 0.0));
  }

  if (uGlow.w > 0.0) {
    // Each is a long strip of embers, three metres high: soft light from the side, and a streak in whatever shines.
    vec2 away = uGlow.w + vec2(P.x, -P.x);
    vec2 arrives = 3.0 * inversesqrt(away * away + 9.0) * step(0.0, away);
    vec2 facing = 0.5 + 0.5 * vec2(-N.x, N.x);
    facing *= facing * (1.0 - 0.72 * N.y * N.y);
    float sees = abs(reflect(-V, N).x);
    color += uGlow.rgb * dot(arrives, facing) * albedo * open;
    // What is as smooth as water has a true mirror already.
    color += uGlow.rgb * dot(arrives, vec2(0.5)) * shine * open * smoothstep(0.35 * rough, 1.0, sees) * smoothstep(0.10, 0.26, rough) * (1.6 - rough);
  }

  return color + uAmbient * albedo * open * (0.65 + 0.35 * N.y);
}

// What the air between a point and the eye lets through.
float clearAir(float d) {
  return exp(-uHaze * d);
}
`,noise:`// Noise that repeats exactly every \`period\` cells, so textures made from it tile.

uvec3 pcg(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}

vec3 hash(ivec2 cell, ivec2 period, int seed) {
  cell = ((cell % period) + period) % period;
  return vec3(pcg(uvec3(uvec2(cell), uint(seed)))) * (1.0 / 4294967295.0);
}

// Smooth noise, about -1..1.
float noise(vec2 p, ivec2 period, int seed) {
  vec2 f = fract(p);
  ivec2 i = ivec2(floor(p));
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash(i, period, seed).xy * 2.0 - 1.0, f);
  float b = dot(hash(i + ivec2(1, 0), period, seed).xy * 2.0 - 1.0, f - vec2(1.0, 0.0));
  float c = dot(hash(i + ivec2(0, 1), period, seed).xy * 2.0 - 1.0, f - vec2(0.0, 1.0));
  float d = dot(hash(i + ivec2(1, 1), period, seed).xy * 2.0 - 1.0, f - vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y) * 1.5;
}

float fbm(vec2 uv, int period, int seed, int octaves) {
  float sum = 0.0, size = 0.5;
  for (int i = 0; i < octaves; i++) {
    sum += noise(uv * float(period), ivec2(period), seed + i) * size;
    period *= 2;
    size *= 0.5;
  }
  return sum;
}

// Long grain running along the direction (1, slope): chisel strokes, wood, scratches.
float grain(vec2 uv, int along, int across, int seed) {
  return noise(vec2(uv.x * float(along), uv.y * float(across)), ivec2(along, across), seed);
}

float slant(vec2 uv, int fine, int coarse, int seed) {
  vec2 p = vec2((uv.x + uv.y) * float(fine), (uv.y - uv.x) * float(coarse));
  return noise(p, ivec2(fine, coarse), seed);
}

// Cells: x = distance to the nearest centre, y = to the second nearest, z = a number per cell.
vec3 cells(vec2 uv, int period, int seed) {
  vec2 p = uv * float(period);
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  float first = 8.0, second = 8.0, id = 0.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec3 h = hash(i + ivec2(x, y), ivec2(period), seed);
      vec2 to = vec2(x, y) + h.xy - f;
      float d = dot(to, to);
      if (d < first) { second = first; first = d; id = h.z; }
      else if (d < second) second = d;
    }
  }
  return vec3(sqrt(first), sqrt(second), id);
}
`,pictures:`// The four textures of a plate, as plate-pack.ts leaves them on the graphics chip. Whoever wants
// to know something about a spot of it asks here, and nowhere else.
uniform sampler2D tPicture;   // colour
uniform sampler2D tCover;     // opacity; gloss: 1 shines like metal, 0 not at all
uniform sampler2D tShape;     // normal x (right) and y (up)
uniform sampler2D tDepth;     // how far it stands out

// Colour and opacity.
vec4 paintAt(vec2 uv) {
  return vec4(texture(tPicture, uv).rgb, texture(tCover, uv).r);
}

// The same without its small things: 1 at half the size, 2 at a quarter, and so on.
vec4 paintAt(vec2 uv, float halved) {
  return vec4(textureLod(tPicture, uv, halved).rgb, textureLod(tCover, uv, halved).r);
}

// Normal x and y, gloss.
vec3 shapeAt(vec2 uv) {
  return vec3(texture(tShape, uv).rg, texture(tCover, uv).g);
}

// 0 furthest from the lens, 1 nearest.
float depthAt(vec2 uv) {
  return textureLod(tDepth, uv, 0.0).r;
}
`,plate:`// Where a point of the picture stands in the world, before the plate is turned to the
// lens: x right, y up from the soles, z toward the viewer. Pushed out by the depth
// map, then moved by the soft handles that make a still picture breathe.

#include "pictures"

#define HANDLES 8

uniform vec4 uFrame;             // metres wide, metres tall, v of the ground, metres from there to the creature's middle
uniform vec2 uCameraWas;         // the camera that took the picture: metres up, metres away
uniform float uRelief;           // metres between black and white in the depth map
uniform vec4 uHandle[HANDLES];   // u, v, radius in metres (0 is unused), turn in radians
uniform vec4 uShift[HANDLES];    // metres right, up and toward the lens; swell

vec3 onPlate(vec2 uv) {
  float z = (depthAt(uv) - 0.5) * uRelief;
  // Undo the perspective of the picture (plate-shape.ts does the same sum).
  float k = 1.0 - z / uCameraWas.y;
  vec3 p = vec3((uv.x - 0.5) * uFrame.x * k - uFrame.w,
                uCameraWas.x + ((uFrame.z - uv.y) * uFrame.y - uCameraWas.x) * k, z);
  vec3 moved = p;
  for (int i = 0; i < HANDLES; i++) {
    float r = uHandle[i].z;
    if (r <= 0.0) continue;
    vec2 from = vec2((uv.x - uHandle[i].x) * uFrame.x, (uHandle[i].y - uv.y) * uFrame.y);
    float w = exp(-2.0 * dot(from, from) / (r * r));
    moved += uShift[i].xyz * w;
    moved.xy += (from * uShift[i].w + vec2(-from.y, from.x) * uHandle[i].w) * w;
  }
  return moved;
}
`,stone:`// What every built surface shares: the coded tiles laid on without hand-made UVs, one
// piece of the tile per stone, mortar in the joints, and the damp of the place.

uniform sampler2D tColor;
uniform sampler2D tDetail;
uniform sampler2D tMacro;
uniform float uTile;   // metres across one tile
uniform float uBump;
uniform float uWet;

in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;   // rgb = this stone's own tone, a = how open the spot is to the room
in vec2 vStone;  // x = a number per stone, y = 1 at the bottom of a joint

struct Skin {
  vec3 color;
  vec3 normal;
  float open;
  float rough;
  float height;
};

vec3 pieceOf(float number) {
  return fract(number * vec3(13.137, 7.731, 29.417)) * 7.0;
}

void lay(inout Skin skin, vec2 uv, vec2 dx, vec2 dy, float weight, out vec2 bump) {
  vec4 c = textureGrad(tColor, uv, dx, dy);
  vec4 d = textureGrad(tDetail, uv, dx, dy);
  skin.color += c.rgb * c.rgb * weight;
  skin.open += c.a * weight;
  skin.rough += d.b * weight;
  skin.height += d.a * weight;
  bump = (d.rg * 2.0 - 1.0) * weight * uBump;
}

// Laid on from three sides, blended by which way the surface faces.
Skin laidFromThreeSides(vec3 P, vec3 N) {
  vec3 w = N * N;
  w *= w;
  w /= w.x + w.y + w.z;
  vec3 p = P / uTile + pieceOf(vStone.x);
  vec3 dx = dFdx(P) / uTile;
  vec3 dy = dFdy(P) / uTile;
  Skin skin = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  vec2 b;
  vec3 n = N;
  float used = 0.0;
  if (w.x > 0.04) { lay(skin, p.zy, dx.zy, dy.zy, w.x, b); n += vec3(0.0, b.y, b.x); used += w.x; }
  if (w.y > 0.04) { lay(skin, p.xz, dx.xz, dy.xz, w.y, b); n += vec3(b.x, 0.0, b.y); used += w.y; }
  if (w.z > 0.04) { lay(skin, p.xy, dx.xy, dy.xy, w.z, b); n += vec3(b.x, b.y, 0.0); used += w.z; }
  float fix_ = 1.0 / used;
  skin.color *= fix_;
  skin.open *= fix_;
  skin.rough *= fix_;
  skin.height *= fix_;
  skin.normal = normalize(n);
  return skin;
}

Skin laidFromAbove(vec3 P, vec3 N) {
  vec2 piece = pieceOf(vStone.x).xz;
  Skin skin = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  vec2 b;
  lay(skin, P.xz / uTile + piece, dFdx(P.xz) / uTile, dFdy(P.xz) / uTile, 1.0, b);
  skin.normal = normalize(N + vec3(b.x, 0.0, b.y));
  return skin;
}

void addMortar(inout Skin skin, vec3 mortar) {
  float joint = smoothstep(0.45, 0.92, vStone.y + (skin.height - 0.6) * 0.5);
  skin.color = mix(skin.color, mortar * (0.55 + 0.75 * skin.height), joint);
  skin.rough = mix(skin.rough, 0.95, joint);
}
`,wet:`// Whoever stands in water: nothing of him is seen below it, not in the mirror either, and what the water has just run off is darker.
#ifdef WET
in float vHigh;               // metres above the water
uniform float uWet;           // up to where it has run off him

// 0 dry .. 1 wet. What is under the water is not there. \`off\`: metres that it has climbed higher here than elsewhere.
float wetness(float off) {
  if (vHigh < 0.0) discard;
  return smoothstep(uWet, uWet * 0.2, vHigh - off);
}

// Where water still runs down him.
float runs(vec3 p) {
  float a = sin(p.x * 211.0 + 2.6 * sin(p.y * 6.1 + p.z * 19.0)), b = sin(p.x * 147.0 - 2.2 * sin(p.y * 9.7 - p.x * 13.0) + 2.0);
  return smoothstep(0.86, 0.99, max(a, b)) * smoothstep(-0.2, 0.7, sin(p.y * 13.0 + p.x * 61.0) + sin(p.y * 7.3 - p.x * 37.0));
}
#endif
`};function d(e){return e.replace(/^[ \t]*#include "(\w+)"[ \t]*$/gm,(e,t)=>{let n=u[t];if(n===void 0)throw Error(`No shader piece called "${t}"`);return d(n)})}export{a,s as i,n,l as r,d as t};