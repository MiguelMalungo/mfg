import{k as e,nn as t,q as n,vn as r,yn as i}from"./three.core-CX-HbF2M.js";import{o as a}from"./surface.vert-BxR-ja2O.js";import{a as o,n as s,s as c,t as l}from"./surfaces-DFgGb_Ka.js";import{r as u}from"./foliage-auv01Vpn.js";import{c as d}from"./plumes-BQVweT6l.js";import{t as f}from"./pane.frag-D4ctRvss.js";var p=`// The surfaces of the shared kit (src/render/kit/glsl) in the light of an angel's place: they
// ask for \`shade\` and \`throughAir\`, and get the day and the angel's own light as well.
#include "light"
#include "day"
#include "shadow"
#include "lamps"
uniform vec3 uMouthLight;   // how bright it is out there, seen from inside the passage

// Which part of all that a spot sees is the mouth of the passage (Lambert, for four corners).
float mouthSeen(vec3 P, vec3 N) {
  vec3 at[4];
  at[0] = normalize(vec3(-uMouth.x, 0.0, uMouth.z) - P);
  at[1] = normalize(vec3(uMouth.x, 0.0, uMouth.z) - P);
  at[2] = normalize(vec3(uMouth.x, uMouth.y, uMouth.z) - P);
  at[3] = normalize(vec3(-uMouth.x, uMouth.y, uMouth.z) - P);
  float sum = 0.0;
  for (int i = 0; i < 4; i++) {
    vec3 a = at[(i + 1) & 3], b = at[i];
    vec3 n = cross(a, b);
    float l = max(length(n), 1e-5);
    sum += acos(clamp(dot(a, b), -0.99999, 0.99999)) * dot(n / l, N);
  }
  return clamp(sum / 6.2831853, 0.0, 1.0);
}

bool inPassage(vec3 P) {
  return uMouth.w > 0.5 && P.z > uMouth.z && abs(P.x) < uMouth.x + 0.7 && P.y < uMouth.y + 0.6;
}

// Everything the day and the angel give a white sheet at P. \`open\`: how open the spot is.
vec3 dayOn(vec3 P, vec3 N, float open) {
  if (inPassage(P)) {
    // Light only comes in at the mouth. The sky itself is steep, and reaches a few steps in.
    float inside = P.z - uMouth.z;
    float steep = smoothstep(2.9, 0.0, inside + P.y * 1.1) * max(0.0, N.y * 0.75 - N.z * 0.35);
    float round_ = 0.040 * exp(-inside * 0.42) + 0.0025;
    return uMouthLight * ((mouthSeen(P, N) + round_) * open) + uSky * (steep * 0.15 * open);
  }
  vec3 light = uSky * (skyOn(N, skyPast(P)).x * open);
  vec3 toSun = uSun.xyz - P;
  float d2 = max(dot(toSun, toSun), 4.0 * uSun.w * uSun.w);
  float c = dot(N, toSun) * inversesqrt(d2);
  if (c > 0.0 && uSunLight.g > 0.0) light += uSunLight * (c / d2 * sunPast(P) * mix(open, 1.0, 0.4));
  return light + uBounce * ((0.62 + 0.14 * N.y) * open) + lampsOn(P, N) * open;
}

// Nor does the shade of a passage begin at a line.
vec3 dayAcross(vec3 P, vec3 N, float open) {
  float sill = P.z - uMouth.z;
  if (uMouth.w < 0.5 || abs(sill) > 0.9 || abs(P.x) > uMouth.x + 0.6) return dayOn(P, N, open);
  float in_ = smoothstep(-0.9, 0.9, sill) * smoothstep(uMouth.x + 0.55, uMouth.x - 0.15, abs(P.x));
  return mix(dayOn(vec3(P.xy, min(P.z, uMouth.z - 0.02)), N, open), dayOn(vec3(P.xy, max(P.z, uMouth.z + 0.02)), N, open), in_);
}

vec3 byDay(vec3 P, vec3 N, vec3 V, vec3 albedo, float rough, float shine, float open) {
  vec3 color = albedo * dayOn(P, N, open);
  // What is wet or smooth mirrors the sky, and the glare of her light.
  float smooth_ = (0.7 - rough) / 0.7;
  if (smooth_ > 0.0) {
    float away = 1.0 - clamp(dot(N, V), 0.0, 1.0);
    vec3 R = reflect(-V, N);
    float f = (shine + (1.0 - shine) * away * away * away * away * away) * smooth_ * smooth_;
    vec3 over = inPassage(P) ? uMouthLight * (0.3 * smoothstep(0.55, 0.95, -R.z)) : mix(uBounce * 0.5, uSky * 0.42, smoothstep(-0.1, 0.45, R.y));
    color += over * (f * open);
    if (uSunLight.g > 0.0 && !inPassage(P)) {
      vec3 toSun = uSun.xyz - P;
      float d2 = dot(toSun, toSun);
      vec3 L = toSun * inversesqrt(d2);
      color += uSunLight * (shine * glint(N, L, V, max(rough, 0.2)) * max(dot(N, L), 0.0) / d2 * sunPast(P) * open);
    }
  }
  if (uTorch + uFlash > 0.0) color += shade(P, N, V, albedo, rough, shine, open);
  return color;
}

// Only what the phone's own light adds.
vec3 byPhone(vec3 P, vec3 N, vec3 V, vec3 albedo, float rough, float shine, float open) {
  return shade(P, N, V, albedo, rough, shine, open);
}

vec4 throughDay(vec3 color, float d, vec3 P) {
  vec4 air = airTo(P);
  return vec4(color * air.a + air.rgb, d);
}

#define shade byDay
#define throughAir(color, d) throughDay(color, d, vPos)
`,m=`// The whole picture, behind everything else.
out vec3 vRay;
void main() {
  gl_Position = vec4(position.xy, 1.0, 1.0);
  vec4 far = inverse(projectionMatrix) * vec4(position.xy, 1.0, 1.0);
  vRay = transpose(mat3(viewMatrix)) * (far.xyz / far.w);
}
`,h=`// The shared stone (src/render/glsl/stone.glsl), laid on the way its maker says: courses of
// brick run round a dome and over a vault, and are not cut by the axes of the world.
#include "stone"
in vec2 vLaid;

Skin laidByHand(vec3 P, vec3 N) {
  vec2 dx = dFdx(vLaid) / uTile, dy = dFdy(vLaid) / uTile;
  vec3 px = dFdx(P), py = dFdy(P);
  vec3 a = cross(py, N), b = cross(N, px);
  vec3 T = a * dx.x + b * dy.x, B = a * dx.y + b * dy.y;
  float k = inversesqrt(max(max(dot(T, T), dot(B, B)), 1e-20));
  Skin skin = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
  vec2 bump;
  lay(skin, vLaid / uTile + pieceOf(vStone.x).xy, dx, dy, 1.0, bump);
  skin.normal = normalize(N + (T * bump.x + B * bump.y) * k);
  return skin;
}
#define laidFromThreeSides laidByHand
`,g=`// A surface whose maker says how the tile lies on it: round a wall, over a vault.
in vec4 tint;
in vec2 stone;
in vec2 laid;      // metres along and up on the surface itself
out vec3 vPos;
out vec3 vNormal;
out vec4 vTint;
out vec2 vStone;
out vec2 vLaid;
void main() {
  vPos = position;
  vNormal = normal;
  vTint = tint;
  vStone = stone;
  vLaid = laid;
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}
`,_=`// Leaves of the shared kit (src/render/kit/foliage.ts) in daylight: the sky shines through them.
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec3 vAcross;
in vec4 vTint;
in vec3 vAt;
uniform sampler2D tLeaf;    // r unevenness, g how much of it is there, b how thin, a ribs
layout(location = 0) out vec4 outColor;

void main() {
  vec2 uv = vec2((floor(vAt.z + 0.5) + 0.5 + vAt.x * 0.46) / 8.0, vAt.y);
  vec4 leaf = texture(tLeaf, uv);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d, flat_ = normalize(vNormal);
  // Far away its fine parts melt together. Seen along its own face it is hardly there at all.
  vec2 blur = fwidth(uv) * 1024.0;
  float edge = 0.5 - 0.11 * smoothstep(1.0, 5.0, max(blur.x, blur.y));
  float there = clamp((leaf.g - edge) / max(fwidth(leaf.g), 0.05) + 0.5, 0.0, 1.0) * smoothstep(0.02, 0.20, abs(dot(flat_, V)));
  if (there < 0.25) discard;

  vec3 N = flat_ * (dot(flat_, V) > 0.0 ? 1.0 : -1.0);
  N = normalize(N + normalize(vAcross) * (leaf.r - 0.5) * 0.7);
  vec3 albedo = vTint.rgb * (0.45 + 1.1 * leaf.r);
  albedo = mix(albedo, albedo * 1.3 + 0.010, leaf.a * 0.6);
  vec3 color = byDay(vPos, N, V, albedo, 0.55, 0.03, vTint.a);
  if (!inPassage(vPos)) color += albedo * vec3(1.0, 0.98, 0.88) * uSky * (skyOn(N, skyPast(vPos)).y * (0.30 + 0.5 * leaf.b) * vTint.a);
  outColor = vec4(throughDay(color, d, vPos).rgb, there >= 0.94 ? max(d, 1.0) : there);
}
`,v=`// Old glass in daylight (src/render/kit/glsl/pane.frag.glsl): the dirt on it is lit from both sides.
#include "seen"
uniform vec3 uMist;

vec3 paneByDay(vec3 P, vec3 N, vec3 V, vec3 albedo, float rough, float shine, float open) {
  vec3 color = byDay(P, N, V, albedo, rough, shine, open);
  return color + albedo * uSky * (skyOn(N, skyPast(P)).y * 0.8 * open);
}
#undef shade
#define shade paneByDay
`,y=`// Standing water, and ground that is only damp: both show the place as it is seen from below
// (tMirror), and how the angel's own light shines in them.
uniform sampler2D tMirror;
uniform mat4 uMirror;

float number2(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 78.233))) * 43758.5453); }

// Drops from above: rings that cross the water. \`each\`: metres from one place where they fall to the next.
vec2 drops(vec2 p, float time, float each) {
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 2; i++) {
    float n = float(i);
    vec2 cell = floor(p / each + n * 0.5);
    float own = number2(cell + n * 13.0);
    float period = 3.0 + 5.0 * own;
    float cycle = time / period + own * 7.0;
    float age = fract(cycle) * period;
    vec2 centre = (cell - n * 0.5 + 0.25 + 0.5 * vec2(number2(cell + floor(cycle)), number2(cell + floor(cycle) + 31.0))) * each;
    vec2 to = p - centre;
    float r = length(to) + 1e-4, front = age * 0.42;
    slope += to / r * sin((r - front) * 70.0) * exp(-abs(r - front) * 12.0) * exp(-age * 1.9) * step(age, 2.2);
  }
  return slope * 0.05;
}

float mirrors(vec3 N, vec3 V) {
  return 0.022 + 0.978 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
}

// What a sight line sees once it has been thrown back at P. \`away\`: about how far off that is (m).
vec3 imageAt(vec3 P, vec3 bounced, float away, float blur) {
  bounced.y = max(bounced.y, 0.03);
  vec4 seen = uMirror * vec4(P + bounced * away, 1.0);
  return min(textureLod(tMirror, seen.xy / seen.w * 0.5 + 0.5, blur).rgb, 60.0);
}

// The angel's light is left out of that picture: none could hold a thing so small and so bright.
// In water it is a disc with a glare round it.
vec3 sunInWater(vec3 P, vec3 bounced) {
  vec3 toSun = uSun.xyz - P;
  float beside = dot(bounced, toSun) > 0.0 ? length(cross(bounced, toSun)) / uSun.w : 1e3;
  if (beside > 9.0) return vec3(0.0);
  return min(uSunLight / (uSun.w * uSun.w), 1200.0) * (smoothstep(1.0, 0.72, beside) + 0.24 * exp(-beside * 0.9));
}

// On what is only damp, a long smear.
float smearOn(vec3 P, vec3 N, vec3 V) {
  vec3 toSun = uSun.xyz - P;
  float d2 = dot(toSun, toSun);
  return exp((dot(N, normalize(V + toSun * inversesqrt(d2))) - 1.0) * 130.0) / d2;
}
`,b=({day:e,uniforms:t={}})=>({...e.uniforms,...t,uAmbient:{value:new r},uDay:{value:new i}});function x(e,t,n,r={}){return Object.assign(e.uniforms,b(n)),e.fragmentShader=d(t,{seen:p,...n.pieces,...r}),e}function S(e,t,{courses:n=!1}={}){let r=x(l(e),c,t,n?{stone:h}:{});return n&&(r.vertexShader=g),r}var C=(e,t)=>x(s(e),o,t);function w(e,t){return x(e.material,f.replace(`#include "seen"`,v),t),e}function T(e,t){let r=new Set;e.traverse(e=>{if(!(e instanceof n))return;let t=e.material;(`tLeaf`in(t.uniforms??{})||`BLADE`in(t.defines??{}))&&r.add(t)});for(let e of r)x(e,`tLeaf`in e.uniforms?_:u,t)}var E=(n,{tile:r,macro:i,mirror:o,bump:s=1},c,l)=>new t({glslVersion:e,vertexShader:g,fragmentShader:d(n,{seen:p,stone:h,wet:y,...c.pieces}),side:0,uniforms:{...a,...b(c),tColor:{value:r.color},tDetail:{value:r.detail},tMacro:{value:i},uTile:{value:r.metres},uBump:{value:s},uWet:{value:1},tMirror:{value:o.target.texture},uMirror:{value:o.matrix},...l}});export{T as a,m as c,C as i,p as l,b as n,w as o,E as r,y as s,S as t};