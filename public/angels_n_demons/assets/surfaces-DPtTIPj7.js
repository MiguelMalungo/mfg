import{_n as e,k as t,nn as n,vn as r,yn as i}from"./three.core-CX-HbF2M.js";import{t as a}from"./surface.vert-BgNHbX5I.js";import{r as o}from"./light-BKrLYgNe.js";import{t as s}from"./glsl-DOh0oPSB.js";var c={seen:`// The light, and what the air of a place does to it on the way to the eye: it swallows some,
// and in the open the mist gives back a little of the night.
#include "light"
uniform vec3 uMist;    // what one would see if there were nothing but air

#ifdef MOONLIT
in float vMoon;           // how much of the moon arrives here, 0..1
uniform vec3 uMoonWay;    // the way to it
uniform vec3 uMoonLight;

// Behind clouds it is a wide patch of light: soft on what is rough, a broad sheen on what is wet.
vec3 moonlight(vec3 N, vec3 V, vec3 albedo, float rough, float shine) {
  float facing = dot(N, uMoonWay);
  return uMoonLight * clamp(vMoon, 0.0, 1.0) * (albedo * max(0.0, (facing + 0.12) / 1.12) + shine * glint(N, uMoonWay, V, max(rough, 0.30)) * max(facing, 0.0));
}
#endif

#ifdef ROWLIT
uniform vec4 uRows[ROWS];     // where the first light of a row stands and how far it is to the next (m along the path), how far beside it, how high
uniform vec2 uRowMany[ROWS];  // how many there are on each side, and how strong one is
uniform vec3 uRowLight;       // their colour, and how much of it is left
uniform float uRowTime;

// Clusters of candles that stand along both walls of a passage at even distances. Of every row the three nearest
// on each side count; the others are too far away to be missed.
vec3 rowsOfLight(vec3 P, vec3 N, vec3 V, vec3 albedo, float rough, float shine, float open) {
  vec3 sum = vec3(0.0);
  for (int r = 0; r < ROWS; r++) {
    float nearest = floor((-P.z - uRows[r].x) / uRows[r].y + 0.5);
    for (int i = -1; i <= 1; i++) {
      float n = nearest + float(i);
      if (n < 0.0 || n > uRowMany[r].x - 0.5) continue;
      for (int side = -1; side <= 1; side += 2) {
        vec3 to = vec3(float(side) * uRows[r].z, uRows[r].w, -(uRows[r].x + n * uRows[r].y)) - P;
        float d2 = dot(to, to), reach = max(0.0, 1.0 - d2 / 64.0);
        vec3 L = to * inversesqrt(d2);
        float facing = dot(N, L), beat = n * 5.3 + float(side) * 2.1 + float(r) * 3.7;
        float burns = 1.0 + 0.05 * sin(uRowTime * 2.3 + beat) + 0.05 * sin(uRowTime * 6.1 + beat * 2.0) * sin(uRowTime * 1.3 + beat);
        float arrives = uRowMany[r].y * burns * reach * reach / (d2 + 0.05);
        sum += arrives * (albedo * max(0.0, (facing + 0.22) / 1.22) + shine * glint(N, L, V, max(rough, 0.16)) * max(facing, 0.0));
      }
    }
  }
  return uRowLight * sum * open;
}
#endif

vec4 throughAir(vec3 color, float d) {
  float clear = clearAir(d);
  // Never less than nothing: from one point below zero the phone's meter would make a black picture.
  return vec4(max(vec3(0.0), color) * clear + uMist * (1.0 - clear), d);
}
`};function l(e){return s(e.replace(/^[ \t]*#include "(\w+)"[ \t]*$/gm,(e,t)=>t in c?l(c[t]):e))}var u=`// Everything that was built or grew hard: iron, brick, timber, black stone, bark.
#include "seen"
#include "stone"

uniform vec4 uDamp;      // how high it has climbed (m), how wet that is, how wet the runs are, how much moss
uniform vec3 uMortar;    // what fills the joints between the pieces
uniform float uShine;
#ifdef PAINTED
uniform vec4 uPaint;     // its colour, and how much of it is left
#endif

#ifdef TURNED
// As laidFromThreeSides, and every stone has its piece of the tile turned another way: no crack comes twice.
Skin laidTurned(vec3 P, vec3 N) {
  vec3 w = N * N;
  w *= w;
  w /= w.x + w.y + w.z;
  float angle = fract(vStone.x * 57.31) * 6.2832, size = 0.82 + 0.5 * fract(vStone.x * 91.7);
  mat2 turn = mat2(cos(angle), sin(angle), -sin(angle), cos(angle));
  vec3 p = P * size / uTile, dx = dFdx(P) * size / uTile, dy = dFdy(P) * size / uTile, own = pieceOf(vStone.x);
  Skin skin = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  vec2 b;
  vec3 n = N;
  float used = 0.0;
  if (w.x > 0.04) { lay(skin, turn * p.zy + own.xy, turn * dx.zy, turn * dy.zy, w.x, b); b = b * turn; n += vec3(0.0, b.y, b.x); used += w.x; }
  if (w.y > 0.04) { lay(skin, turn * p.xz + own.yz, turn * dx.xz, turn * dy.xz, w.y, b); b = b * turn; n += vec3(b.x, 0.0, b.y); used += w.y; }
  if (w.z > 0.04) { lay(skin, turn * p.xy + own.zx, turn * dx.xy, turn * dy.xy, w.z, b); b = b * turn; n += vec3(b.x, b.y, 0.0); used += w.z; }
  float fix_ = 1.0 / used;
  skin.color *= fix_;
  skin.open *= fix_;
  skin.rough *= fix_;
  skin.height *= fix_;
  skin.normal = normalize(n);
  return skin;
}
#endif

#ifdef WRAPPED
in vec2 vWrap;   // where it is on the tile: around, along

// The tile is wound around it. Which way is around and which is along follows from the pixels beside this one.
Skin laidAround(vec3 N) {
  vec2 dx = dFdx(vWrap), dy = dFdy(vWrap);
  vec3 a = cross(dFdy(vPos), N), b = cross(N, dFdx(vPos));
  vec3 around = a * dx.x + b * dy.x, along = a * dx.y + b * dy.y;
  float size = inversesqrt(max(max(dot(around, around), dot(along, along)), 1e-20));
  Skin skin = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  vec2 bump;
  lay(skin, vWrap + pieceOf(vStone.x).xy, dx, dy, 1.0, bump);
  skin.normal = normalize(N + (around * bump.x + along * bump.y) * size);
  return skin;
}
#endif

#ifdef FLAKED
uniform sampler2D tUnder;        // the stone under the plaster
uniform sampler2D tUnderDetail;
uniform vec4 uFlakes;            // metres across its tile, how much has come off, how large its blocks are
uniform vec3 uUnderTone;

vec3 number3(vec2 p) {
  return fract(sin(vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)))) * 43758.5453);
}

// Leans the surface as if it were \`high\` metres higher here (Mikkelsen's way, no directions needed).
vec3 raised(vec3 N, float high) {
  vec3 px = dFdx(vPos), py = dFdy(vPos);
  vec3 a = cross(py, N), b = cross(N, px);
  float det = dot(px, a);
  // Beside a pixel that was left out there may be no direction at all.
  return normalize((abs(det) + 1e-12) * N - sign(det) * (dFdx(high) * a + dFdy(high) * b));
}

// Old plaster has come off in places. Under it are blocks in uneven rows, and it breaks off with a thick edge.
void flake(inout Skin skin, vec3 N, vec2 at, vec4 slow, vec4 quick) {
  float field = texture(tMacro, at * vec2(0.071, 0.083) + 0.17).r * 0.50 + texture(tMacro, at * 0.27 + 0.61).g * 0.30
    + texture(tMacro, at * 0.93).b * 0.15 + texture(tMacro, at * 3.1).a * 0.09 + 0.05 * (0.6 - skin.height);
  float lost = 0.745 - 0.44 * uFlakes.y;
  float gone = smoothstep(lost - 0.004, lost + 0.006, field);
  if (gone > 0.0) {
    vec2 p = at + 0.05 * (slow.rg - 0.5) + 0.018 * (quick.ba - 0.5);
    float row = floor(p.y / (uFlakes.w));
    vec3 own = number3(vec2(row, 3.7));
    float wide = uFlakes.z * (0.75 + 0.6 * own.x);
    float x = p.x / wide + own.y * 9.0;
    vec3 stone = number3(vec2(floor(x), row));
    vec2 edge = 0.5 - abs(vec2(fract(x), fract(p.y / uFlakes.w)) - 0.5);
    float joint = 1.0 - smoothstep(0.004, 0.020, min(edge.x * wide, edge.y * uFlakes.w));
    vec2 uv = at / uFlakes.x + stone.xy * 5.0, dx = dFdx(at) / uFlakes.x, dy = dFdy(at) / uFlakes.x;
    vec4 c = textureGrad(tUnder, uv, dx, dy), e = textureGrad(tUnderDetail, uv, dx, dy);
    vec3 color = c.rgb * c.rgb * uUnderTone * (0.72 + 0.56 * stone.z);
    color = mix(color, uMortar * (0.4 + 0.6 * e.a), joint);
    // Right under the broken edge it is dark.
    float near = 1.0 - smoothstep(0.0, 0.05, field - lost);
    skin.color = mix(skin.color, color, gone);
    skin.open = mix(skin.open, c.a * (1.0 - 0.45 * near) * (1.0 - 0.4 * joint), gone);
    skin.rough = mix(skin.rough, e.b, gone);
    skin.height = mix(skin.height, e.a * (1.0 - 0.5 * joint), gone);
    vec3 side = normalize(vec3(N.z, 0.0, -N.x) + 1e-4), up = cross(N, side);
    vec2 b = (e.rg * 2.0 - 1.0) * uBump;
    skin.normal = normalize(mix(skin.normal, normalize(N + side * b.x + abs(up) * b.y), gone));
  } else {
    // Fresh and pale where it broke, and hollow for a hand's breadth around.
    float rim = smoothstep(lost - 0.030, lost - 0.004, field);
    skin.color *= 1.0 + 0.35 * rim * rim;
  }
  skin.normal = normalize(skin.normal + (raised(N, -0.016 * gone) - N) * 0.9);
}
#endif

#ifdef SKYLIT
in float vSky;
uniform vec3 uSky;       // the night in the windows
#endif
#ifdef FIRELIT
in float vFire;          // light of the fires that are too far away to be worked out here
#endif

#ifdef HOLED
uniform vec4 uHole;      // a hole in a vault: its middle (x, z) and its size
uniform float uThick;    // how thick the vault is

// Below 0 where nothing is left of it.
float leftAt(vec2 p) {
  vec2 q = (p - uHole.xy) / uHole.zw;
  return length(q) - 1.0 + 0.9 * (textureLod(tMacro, p * 0.17, 0.0).r - 0.5) + 0.42 * (textureLod(tMacro, p * 0.53, 0.0).g - 0.5) + 0.12 * (textureLod(tMacro, p * 1.7, 0.0).b - 0.5);
}
#endif

layout(location = 0) out vec4 outColor;

void main() {
  // At the rim of something thinner than a pixel the chip guesses from beside it, and far too much or less than nothing.
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);

#ifdef HOLED
  // Decided at the end: the pixels beside the edge still have to compare themselves with this one.
  bool nothing = false, edge = false;
  vec4 rim = vec4(0.0);
  if (leftAt(vPos.xz) < 0.0) {
    // Through the hole one sees how thick the vault is: the line of sight is followed upward to where it is broken off.
    vec3 way = -toEye / d;
    float whole = uThick / max(way.y, 0.05), t = 0.0;
    bool met = false;
    for (int i = 1; i <= 7 && !met; i++) {
      t = whole * float(i) / 7.0;
      met = leftAt(vPos.xz + way.xz * t) >= 0.0;
    }
    nothing = !met;
    vec3 at = vPos + way * t;
    vec4 grit = textureLod(tMacro, at.xz * 1.9 + at.y * 2.3, 0.0), fine = textureLod(tMacro, at.zy * 5.1 + at.x * 3.0, 0.0);
    vec3 side = normalize(vec3(uHole.x - at.x, 0.0, uHole.y - at.z) + (grit.rgb - 0.5) * 1.6 + (fine.rgb - 0.5) * 0.8);
    vec3 stone = mix(uMortar, vec3(0.21, 0.195, 0.165), smoothstep(0.35, 0.65, grit.g)) * (0.5 + fine.r);
    vec3 seen = shade(at, side, -way, stone, 0.9, 0.03, 0.75);
#ifdef SKYLIT
    seen += uSky * stone * 0.55 * (0.4 + 0.6 * t / whole);
#endif
    rim = throughAir(seen, d + t);
    edge = met;
  }
#endif

#ifdef WRAPPED
  Skin skin = laidAround(N);
#elif defined(TURNED)
  Skin skin = laidTurned(vPos, N);
#else
  Skin skin = laidFromThreeSides(vPos, N);
#endif
  addMortar(skin, uMortar);
  float shine = uShine;

  vec2 along = vec2(vPos.x + vPos.z, vPos.y);
#ifdef PASSAGE
  if (abs(vNormal.z) < 0.6) along.x = vPos.z;
#endif
#ifdef ACROSS
  along.x = vPos.x;
#endif
  vec4 slow = texture(tMacro, vec2(along.x * 0.11, along.y * 0.13 + vPos.x * 0.2));
  vec4 quick = texture(tMacro, vec2(along.x * 0.43 + 0.3, along.y * 0.39 - vPos.z * 0.2));
#ifdef FLAKED
  flake(skin, N, abs(N.y) > 0.7 ? vPos.xz : along, slow, quick);
#endif

#ifdef PAINTED
  // The tile is the bare metal. It also knows where the paint lets go first; here it is
  // decided how far that has gone, and the rust bleeds down over what is left.
  float field = skin.rough;
  float lost = 0.5 + 0.44 * (1.0 - 2.0 * uPaint.a) + 0.20 * (slow.b - 0.5) + 0.16 * (quick.r - 0.5);
  float paint = smoothstep(lost - 0.012, lost + 0.022, field);
  float bleeds = smoothstep(lost + 0.24, lost, field) * paint;
  vec3 coat = uPaint.rgb * (0.80 + 0.40 * quick.g) * (0.78 + 0.44 * skin.height);
  coat = mix(coat, coat * vec3(0.72, 0.52, 0.34), bleeds * 0.75);
  coat *= mix(1.0, 0.55, smoothstep(0.50, 0.75, slow.g + 0.35 * (1.0 - tint.a)));   // soot and algae
  skin.color = mix(skin.color, coat, paint) * tint.rgb * 2.0;
  skin.rough = mix(0.90, 0.46, paint);
  shine = mix(uShine, 0.05, paint);
  vec3 albedo = skin.color;
#else
  vec3 albedo = skin.color * tint.rgb * 2.0;
#endif

  // Water climbs up from the ground and runs down from above. What is wet for long turns green.
  float rising = uDamp.x > 0.0 ? 1.0 - smoothstep(0.03, uDamp.x, vPos.y + (slow.r - 0.5) * 2.0 * uDamp.x) : 0.0;
#ifdef PASSAGE
  // It finds its way from stone to stone, and on the vault it only seeps.
  float bends = 0.13 * (quick.r - 0.5) + 0.05 * (texture(tMacro, along * 1.3).b - 0.5);
  float running = smoothstep(0.52, 0.76, texture(tMacro, vec2(along.x * 0.47 + bends, along.y * 0.07)).g) * (1.0 - 0.8 * smoothstep(0.1, 0.6, abs(N.y)));
#else
  float running = smoothstep(0.55, 0.70, texture(tMacro, vec2(along.x * 0.55, along.y * 0.035)).g) * (1.0 - N.y * N.y);
#endif
  float wet = clamp(rising * uDamp.y + running * uDamp.z, 0.0, 1.0);
  // It starts in the joints and in the pits, and only covers the stone where it is wet all year.
  float moss = smoothstep(0.50, 0.70, slow.g * 0.60 + quick.b * 0.38 + 0.16 * rising + 0.14 * N.y - 0.10 + 0.14 * vStone.y + 0.42 * (0.62 - skin.height)) * uDamp.w;
  albedo = mix(albedo, vec3(0.027, 0.034, 0.014) * (0.55 + 1.1 * quick.a), moss);
  skin.rough = mix(skin.rough, 0.95, moss);
  albedo *= mix(vec3(1.0), vec3(0.50, 0.54, 0.48), wet * 0.9);
  albedo *= 0.70 + 0.60 * slow.a;
  float rough = mix(skin.rough, 0.24, wet * 0.8 * (1.0 - moss));

  vec3 color = shade(vPos, skin.normal, toEye / d, albedo, rough, shine, tint.a * skin.open);
#ifdef SKYLIT
  color += uSky * albedo * clamp(vSky, 0.0, 4.0) * tint.a * skin.open;
#endif
#ifdef FIRELIT
  color += uFlame * albedo * clamp(vFire, 0.0, 40.0) * tint.a * skin.open;
#endif
#ifdef MOONLIT
  color += moonlight(skin.normal, toEye / d, albedo, rough, shine) * tint.a * skin.open;
#endif
#ifdef ROWLIT
  color += rowsOfLight(vPos, skin.normal, toEye / d, albedo, rough, shine, tint.a * skin.open);
#endif
  outColor = throughAir(color, d);
#ifdef HOLED
  if (edge) outColor = rim;
  if (nothing) discard;
#endif
}
`,d=`// As surface.vert.glsl, with what only some meshes of the kit know: how much of the night comes in
// to a point (SKYLIT, kit/skylight.ts), how much light of the fires that are far from the lens (FIRELIT,
// kit/firelight.ts), and where it is on a tile wound around it (WRAPPED, kit/wrapped.ts).
in vec4 tint;
in vec2 stone;
out vec3 vPos;
out vec3 vNormal;
out vec4 vTint;
out vec2 vStone;
#ifdef SKYLIT
in float sky;
out float vSky;
#endif
#ifdef FIRELIT
in vec4 fireA;
in vec4 fireB;
uniform vec4 uFar[2];
out float vFire;
#endif
#ifdef MOONLIT
in float moon;
out float vMoon;
#endif
#ifdef WRAPPED
in vec2 wrap;
out vec2 vWrap;
#endif

void main() {
  vPos = position;
  vNormal = normal;
  vTint = tint;
  vStone = stone;
#ifdef SKYLIT
  vSky = sky;
#endif
#ifdef FIRELIT
  vFire = dot(fireA * fireA, uFar[0]) + dot(fireB * fireB, uFar[1]);
#endif
#ifdef MOONLIT
  vMoon = moon;
#endif
#ifdef WRAPPED
  vWrap = wrap;
#endif
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`,f=`// Ground: earth, paving, concrete, sand. With WET it holds water wherever it lies lower than
// the water does, and that mirrors the place (tMirror is the place seen from under the ground).
#include "seen"
#include "stone"

uniform vec3 uMortar;    // what lies in the joints
uniform vec4 uLay;       // metres the tile's relief stands for, shine, how strongly the large stains show, how damp all of it is
uniform float uGlitter;  // how much its wet grains sparkle in the torch
#ifdef WET
uniform sampler2D tMirror;
uniform mat4 uMirror;
uniform float uTime;
uniform vec4 uSoles[8];  // where something stands: xz, radius, how firmly
uniform vec4 uWater;     // the height of the water, how much drops disturb it, how far off is what it mirrors (m), how strongly it mirrors
#ifdef RAIN
uniform float uRain;     // how much rain disturbs it
#endif
uniform vec3 uMurk;      // how much of the ground is seen through it, how much less with every metre of depth, how much more it mirrors from above
#endif

#ifdef SKYLIT
in float vSky;
uniform vec3 uSky;       // the night in the windows
#endif
#ifdef FIRELIT
in float vFire;          // light of the fires that are too far away to be worked out here
#endif
#ifdef CALM
uniform float uCalm;     // metres from here on the picture cannot tell one small stone from the next
#endif

layout(location = 0) out vec4 outColor;

float number2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

#ifdef WET
// Drops from above: rings that cross the water and break the mirror. One place in three by three metres.
vec2 drops(vec2 p) {
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 cell = floor(p / 1.9 + n * 0.5);
    float own = number2(cell + n * 13.0);
    float period = 3.0 + 5.0 * own;
    float cycle = uTime / period + own * 7.0;
    float age = fract(cycle) * period;
    if (age > 2.4) continue;
    vec2 centre = (cell - n * 0.5 + 0.25 + 0.5 * vec2(number2(cell + floor(cycle)), number2(cell + floor(cycle) + 31.0))) * 1.9;
    vec2 to = p - centre;
    float r = length(to) + 1e-4, front = age * 0.46;
    slope += to / r * sin((r - front) * 66.0) * exp(-abs(r - front) * 12.0) * exp(-age * 1.7) * smoothstep(2.4, 1.6, age);
  }
  return slope * 0.05;
}
#endif

#ifdef RAIN
// Rain on it: small rings everywhere, one beside the other, none of them for long.
vec2 rainOn(vec2 p) {
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 q = p / (0.23 + 0.11 * n) + n * vec2(0.37, 0.61), cell = floor(q);
    float own = number2(cell + n * 19.0), beat = uTime * (1.5 + 0.8 * own) + own * 11.0, cycle = floor(beat), age = beat - cycle;
    if (number2(cell + cycle * 0.31 + 7.0) > 0.62) continue;
    vec2 to = q - cell - 0.5 - 0.22 * (vec2(number2(cell + cycle), number2(cell + cycle + 31.0)) - 0.5);
    float r = length(to) + 1e-4, front = 0.42 * age;
    slope += to / r * sin((r - front) * 48.0) * exp(-abs(r - front) * 20.0) * (1.0 - age) * smoothstep(0.5, 0.36, r);
  }
  return slope * uRain;
}
#endif

// The same tile a second time, turned and larger, so that it never comes round again.
void layAgain(inout Skin skin, vec3 P, vec3 N, float share) {
  mat2 turn = mat2(0.788, 0.616, -0.616, 0.788);
  vec2 p = turn * P.xz / (uTile * 1.37) + 0.37;
  Skin other = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  vec2 b;
  lay(other, p, turn * dFdx(P.xz) / (uTile * 1.37), turn * dFdy(P.xz) / (uTile * 1.37), 1.0, b);
  b = b * turn;
  other.normal = normalize(N + vec3(b.x, 0.0, b.y));
  skin.color = mix(skin.color, other.color, share);
  skin.open = mix(skin.open, other.open, share);
  skin.rough = mix(skin.rough, other.rough, share);
  skin.height = mix(skin.height, other.height, share);
  skin.normal = normalize(mix(skin.normal, other.normal, share));
}

#ifdef STREWN
uniform sampler2D tOver;
uniform sampler2D tOverDetail;
uniform vec4 uOver;      // the colour of what has fallen on the ground, metres across its tile

// Straw, needles: where little lies only the uppermost stalks are there, and the ground between them.
void strew(inout Skin skin, vec3 P, vec3 N) {
  vec2 p = P.xz / uOver.w, dx = dFdx(P.xz) / uOver.w, dy = dFdy(P.xz) / uOver.w;
  // One of two ways in which the same tile lies, so that nobody sees it come again.
  mat2 turn = texture(tMacro, P.xz * 0.23 + 0.55).g > 0.5 ? mat2(1.0) : mat2(0.545, 0.839, -0.839, 0.545) * 0.87;
  vec4 c = textureGrad(tOver, turn * p, turn * dx, turn * dy), e = textureGrad(tOverDetail, turn * p, turn * dx, turn * dy);
  float lies = vStone.y + 0.34 * (texture(tMacro, P.xz * 0.37 + 0.2).b - 0.5) + 0.10 * (0.5 - skin.height);
  float share = smoothstep(-0.05, 0.05, e.a - 0.97 * (1.0 - lies)) * step(0.02, vStone.y);
  vec2 b = ((e.rg * 2.0 - 1.0) * uBump) * turn / length(turn[0]);
  skin.color = mix(skin.color, c.rgb * c.rgb * uOver.rgb * 2.0, share);
  skin.open = mix(skin.open * (1.0 - 0.35 * clamp(lies, 0.0, 1.0)), c.a, share);
  skin.rough = mix(skin.rough, e.b, share);
  skin.height = mix(skin.height, e.a, share);
  skin.normal = normalize(mix(skin.normal, normalize(N + vec3(b.x, 0.0, b.y)), share));
}
#endif

void main() {
  // At the rim of something thinner than a pixel the chip guesses from beside it, and far too much or less than nothing.
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
#ifdef CALM
  // It sees all of them at once, and together they are flat: else every one of them would flicker.
  N = normalize(mix(N, vec3(0.0, 1.0, 0.0), 0.92 * smoothstep(uCalm * 0.3, uCalm, d)));
#endif

  Skin skin = laidFromAbove(vPos, N);
  vec4 slow = texture(tMacro, vPos.xz * 0.083);
  vec4 quick = texture(tMacro, vPos.xz * 0.31 + 0.4);
#ifdef TWICE
  float share = smoothstep(0.42, 0.58, texture(tMacro, vPos.xz * 0.21 + 0.7).b + 0.3 * (skin.height - 0.5));
  if (share > 0.0) layAgain(skin, vPos, N, share);
#endif
#ifdef STREWN
  strew(skin, vPos, N);
#else
  addMortar(skin, uMortar);
#endif
  vec3 albedo = skin.color * tint.rgb * 2.0;
  albedo *= 1.0 + uLay.z * (quick.a - 0.5) + 0.7 * uLay.z * (slow.b - 0.5);

  float damp = clamp(uLay.w * (0.35 + 0.9 * smoothstep(0.34, 0.66, quick.g)), 0.0, 1.0);
  float open = tint.a * skin.open;
#ifdef STREWN
  open /= 1.0 - 0.62 * vStone.y;   // the mesh thinks of a joint, and has darkened it
#endif
#ifdef WET
  float depth = uWater.x - (vPos.y + (skin.height - 0.6) * uLay.x);
  float water = smoothstep(-0.0004, 0.0018, depth);
  damp = max(damp, smoothstep(-0.016, 0.0, depth));
  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = vPos.xz - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    float cover = uSoles[i].w * (0.72 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
    open *= 1.0 - cover;
    albedo *= 1.0 - 0.55 * cover;
  }
#endif
  albedo *= mix(1.0, 0.50, damp);
  float rough = mix(skin.rough, 0.20, damp * 0.9);

  // What is wet glitters: every grain that happens to face the lens sends the torch straight back.
  vec3 grain = normalize(skin.normal + (skin.normal - N) * 3.2 * damp);
  vec3 color = shade(vPos, skin.normal, V, albedo, mix(rough, 0.6, damp), uLay.y, open);
  if (damp > 0.02) color += shade(vPos, grain, V, vec3(0.0), 0.27, 0.18 * uGlitter * damp * smoothstep(0.70, 0.96, N.y), open);

#ifdef SKYLIT
  color += uSky * albedo * clamp(vSky, 0.0, 4.0) * open;
#endif
#ifdef FIRELIT
  color += uFlame * albedo * clamp(vFire, 0.0, 40.0) * open;
#endif
#ifdef ROWLIT
  color += rowsOfLight(vPos, skin.normal, V, albedo, mix(rough, 0.34, damp), mix(uLay.y, 0.05, damp), open);
#endif
#ifdef MOONLIT
  // The rims of the stones do not shine: every one of them would have a bright line round it.
  color += moonlight(skin.normal, V, albedo, mix(rough, 0.42, damp), mix(uLay.y, 0.07, damp) * smoothstep(0.80, 0.985, N.y)) * open;
#endif

#ifdef WET
  // The mirror, bent by the unevenness of the ground or by the rings in the water. The bounced
  // sight line is followed a little way: where it lands in the picture from below is what is seen here.
  vec2 swell = (texture(tMacro, vPos.xz * 0.9 + uTime * vec2(0.013, 0.009)).rg - 0.5) * 0.010;
  if (water > 0.0) swell += drops(vPos.xz) * uWater.y;
#ifdef RAIN
  // Farther off they melt together: the mirror only gets a little dull.
  swell += rainOn(vPos.xz) * smoothstep(13.0, 5.0, d);
#endif
  vec3 waterN = normalize(vec3(swell.x, 1.0, swell.y));
  vec3 mirrorN = normalize(mix(skin.normal, waterN, water));
  vec3 bounced = reflect(-V, mirrorN);
  bounced.y = max(bounced.y, 0.03);
  vec4 seen_ = uMirror * vec4(vPos + bounced * uWater.z, 1.0);
  vec2 at = seen_.xy / seen_.w * 0.5 + 0.5;
  float away = pow(1.0 - clamp(dot(mirrorN, V), 0.0, 1.0), 5.0);
  vec3 image = min(textureLod(tMirror, at, mix(3.4, 0.5, water)).rgb, 60.0);
  float mirror = mix(damp * 0.55 * open, 1.0, water) * (0.03 + uMurk.z * water + 0.97 * away) * uWater.w;
  color *= mix(1.0, uMurk.x * exp(-max(depth, 0.0) * uMurk.y), water);
  if (water > 0.0) color += shade(vPos, waterN, V, vec3(0.0), 0.07, 0.03, 1.0) * water;
  outColor = throughAir(color, d);
  outColor.rgb += image * min(mirror, 0.9);
#else
  outColor = throughAir(color, d);
#endif
}
`,p={value:new r},m=t=>({uRows:{value:t.map(({first:e,each:t,beside:n,high:r})=>new i(e,t,n,r))},uRowMany:{value:t.map(({count:t,strength:n})=>new e(t,n))},uRowLight:{value:new r},uRowTime:{value:0}}),h={uCandles:{value:Array.from({length:4},()=>new i(0,0,0,0))},uGlow:{value:new i(0,0,0,0)}},g=({tile:e,macro:t,bump:n=1,mortar:i=[.12,.11,.09],sky:a,fires:s,moon:c,rows:l})=>({...o,...l&&{...l,...h},uMist:p,tColor:{value:e.color},tDetail:{value:e.detail},tMacro:{value:t},uTile:{value:e.metres},uBump:{value:n},uWet:{value:1},uMortar:{value:new r(...i)},...a&&{uSky:{value:new r(...a)}},...s&&{uFar:s.far},...c&&{uMoonWay:{value:new r(...c.way)},uMoonLight:{value:new r(...c.light)}}}),_=({sky:e,fires:t,moon:n,wrapped:r})=>e||t||n||r?d:a,v=({sky:e,fires:t,moon:n,rows:r,wrapped:i})=>({...r&&{ROWLIT:1,ROWS:r.uRows.value.length},...e&&{SKYLIT:1},...t&&{FIRELIT:1},...n&&{MOONLIT:1},...i&&{WRAPPED:1}});function y(e){let{damp:{rises:a=0,rising:o=0,runs:s=0,moss:c=0}={},paint:d,flakes:f,hole:p,shine:m=.04,bothSides:h=!1}=e;return new n({glslVersion:t,vertexShader:_(e),fragmentShader:l(u),uniforms:{...g(e),uDamp:{value:new i(a,o,s,c)},uShine:{value:m},...d&&{uPaint:{value:new i(...d.colour,d.left)}},...f&&{tUnder:{value:f.under.color},tUnderDetail:{value:f.under.detail},uFlakes:{value:new i(f.under.metres,f.gone,...f.blocks??[.62,.31])},uUnderTone:{value:new r(...f.tone??[1,1,1])}},...p&&{uHole:{value:new i(p.x,p.z,p.wide,p.long)},uThick:{value:p.thick}}},defines:{...v(e),...d&&{PAINTED:1},...f&&{FLAKED:1},...p&&{HOLED:1},...e.turned&&{TURNED:1},...e.passage&&{PASSAGE:1},...e.across&&{ACROSS:1}},side:h?2:0})}var b=8,x=e=>({...g(e),uLay:{value:new i(e.relief??.014,e.shine??.03,e.stains??.7,e.damp??0)},uGlitter:{value:e.glitter??1},...e.over&&{tOver:{value:e.over.tile.color},tOverDetail:{value:e.over.tile.detail},uOver:{value:new i(...e.over.tone,e.over.tile.metres)}},...e.calm&&{uCalm:{value:e.calm}}}),S=e=>({...v(e),...e.twice&&{TWICE:1},...e.over&&{STREWN:1},...e.calm&&{CALM:1}}),C=e=>new n({glslVersion:t,vertexShader:_(e),fragmentShader:l(f),uniforms:x(e),defines:S(e),side:0});function w(e,a,o){let s=Array.from({length:b},()=>new i(0,0,.2,0)),c={value:0},u=new i(a.level,a.drops??1,a.away??2.2,a.gain??2.1);return{soles:s,time:c,level:e=>void(u.x=e),material:new n({glslVersion:t,vertexShader:_(e),fragmentShader:l(f),uniforms:{...x(e),tMirror:{value:o.target.texture},uMirror:{value:o.matrix},uTime:c,uSoles:{value:s},uWater:{value:u},uMurk:{value:new r(a.clear??.42,a.murky??0,a.steep??0)},...a.rain&&{uRain:{value:a.rain}}},defines:{...S(e),WET:1,...a.rain&&{RAIN:1}},side:0})}}export{p as a,d as c,w as i,u as l,y as n,m as o,C as r,f as s,h as t,l as u};