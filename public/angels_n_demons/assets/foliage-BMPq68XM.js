import{B as e,Gt as t,M as n,N as r,a as i,c as a,i as o,in as s,k as c,nn as l,q as u,qt as d,vn as f,z as p}from"./three.core-CX-HbF2M.js";import{t as m}from"./bake-Nj3jGyph.js";import{r as h}from"./light-BKrLYgNe.js";import{t as g}from"./rng-tb-Lp7GF.js";import{a as _,u as v}from"./surfaces-DPtTIPj7.js";var[y,b]=[256,1024];function x(){let n=document.createElement(`canvas`);[n.width,n.height]=[y*8,b];let r=n.getContext(`2d`);r.fillStyle=`#000`,r.fillRect(0,0,n.width,b),r.lineCap=`round`;for(let e=0;e<8;e++){let t=S(new g(`spray ${e}`));r.save(),r.beginPath(),r.rect(e*y+1,0,y-2,b),r.clip();for(let[n,i]of[[`rgba(255, 255, 255, 0.24)`,3.2],[`#fff`,0]]){r.strokeStyle=n;for(let[n,a,o,s,c]of t)r.lineWidth=c+i,r.beginPath(),r.moveTo((e+.5)*y+n,b-a),r.lineTo((e+.5)*y+o,b-s),r.stroke()}r.restore()}let i=new a(n);return Object.assign(i,{wrapS:d,minFilter:e,magFilter:p,generateMipmaps:!0,anisotropy:4,format:t}),i.flipY=!0,i}function S(e){let t=[],n=b/y/1.9,r=(i,a,o,s,c,l)=>{let u=l===0?9:l===1?5:3;for(let d=0;d<u;d++){o+=e.gauss()*(l===0?.1:.17)-(l===0?o*.12:0);let[f,p]=[i+Math.sin(o)*s/u,a+Math.cos(o)*s/u*n],m=Math.max(1.35,c*(1-.75*d/u));if(t.push([i,a,f,p,m]),[i,a]=[f,p],l<3&&d>0-l&&e.chance(l===0?.92:l===1?.8:.6)){let t=(d+l)%2?1:-1,n=1-d/u*(l===0?.55:.4);r(i,a,o+t*e.range(.45,.95),s*e.range(.3,.46)*n,m*.55,l+1)}}};return r(0,0,e.gauss()*.06,b/n*.93,6.5,0),t}var C=`// Leaves of every kind (leaf-tile.frag.glsl). The strip is cut out by the picture on it.
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec3 vAcross;
in vec4 vTint;
in vec3 vAt;
uniform sampler2D tLeaf;
#ifdef SKYLIT
uniform vec3 uSky;
#endif
layout(location = 0) out vec4 outColor;

void main() {
  vec2 uv = vec2((floor(vAt.z + 0.5) + 0.5 + vAt.x * 0.46) / 8.0, vAt.y);
  vec4 leaf = texture(tLeaf, uv);
#ifdef BARE
  leaf = vec4(0.46, leaf.r, 0.0, 0.0);   // bare wood: its picture only says where it is
#endif
  // Far away its fine parts melt together; then less has to be there for it to be seen.
  float blur = length(fwidth(uv) * vec2(1024.0, 1024.0));
  float edge = 0.5 - 0.20 * smoothstep(1.0, 6.0, blur);
  float there = clamp((leaf.g - edge) / max(fwidth(leaf.g), 0.04) + 0.5, 0.0, 1.0);
  if (there < 0.3) discard;

  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 N = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
  N = normalize(N + normalize(vAcross) * (leaf.r - 0.5) * 0.7);
  vec3 albedo = vTint.rgb * (0.40 + 1.2 * leaf.r) * (gl_FrontFacing ? 1.0 : 0.78);
  albedo = mix(albedo, albedo * 1.35 + 0.012, leaf.a * 0.6);
  // A leaf shines when it faces the torch. What lets no light through is a twig, and round.
  vec3 color = shade(vPos, N, toEye / d, albedo, leaf.b < 0.06 && leaf.a < 0.5 ? 0.95 : 0.42, 0.045, clamp(vTint.a, 0.0, 1.0));
#ifdef SKYLIT
  color += uSky * albedo * (0.6 + 0.4 * N.y) * clamp(vTint.a, 0.0, 1.0);
#endif
  // What a flame behind it lets through.
  for (int i = 0; i < CANDLES; i++) {
    if (uCandles[i].w <= 0.0) continue;
    vec3 to = uCandles[i].xyz - vPos;
    float d2 = dot(to, to), reach = max(0.0, 1.0 - d2 / 49.0);
    color += uFlame * vec3(0.9, 1.0, 0.6) * albedo * (leaf.b * 0.7 * uCandles[i].w * reach * reach * max(0.0, -dot(N, to) * inversesqrt(d2)) / (d2 + 0.02));
  }
  vec4 seen_ = throughAir(color, d);
  // Its edge covers only some of the samples of a pixel (alpha to coverage). Where the leaf is
  // whole the same number says how far away it is.
  outColor = vec4(seen_.rgb, there >= 0.94 ? max(d, 1.0) : there);
}
`,w=`// Eight leaves side by side, laid out flat, each growing upward from the bottom of its strip:
// fern, dead fern, palm, torn palm, ivy, a small dry leaf, straw, a strap leaf.
//   r its unevenness (0.5 even)   g how much of it is there (0.5 is the edge)   b how thin   a ribs
#include "noise"
in vec2 vUv;
out vec4 outColor;

const float TALL = 1024.0;   // pixels

vec3 chance(float n, int seed) {
  return hash(ivec2(int(n), 5), ivec2(4096), seed);
}

float rounded(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(b, a, h) + k * h * (1.0 - h);
}

// A pinnate leaf: a stem with leaflets on both sides. Returns pixels from the edge, inward.
vec3 pinnate(float x, float t, float pairs, float lean, float thick, float toothed, float torn, float wide0, int seed) {
  float e = abs(x);
  int side = x > 0.0 ? 40 : 0;
  float bare = 0.07;
  float up = t - lean * e * (1.0 - 0.35 * e) + 0.006 * noise(vec2(e * 3.0, t * 9.0), ivec2(8, 9), seed);
  float own = floor(up * pairs);
  vec3 h = chance(own, seed + side);
  float at = clamp((own + 0.5) / pairs, 0.0, 1.0);
  float along = clamp((at - bare) / (1.0 - bare), 0.0, 1.0);
  float reach = wide0 * pow(max(sin(3.14159 * pow(along, 0.60)), 0.0), 0.80) * step(bare, at);
  reach *= 1.0 - 0.10 * h.x - torn * 0.75 * h.y * h.y;
  if (h.z < torn * 0.45) reach *= 0.12;
  float u = e / max(reach, 1e-3);
  float v = (fract(up * pairs) - 0.5) + 0.10 * (h.x - 0.5) * u;
  float half_ = thick * pow(max(1.0 - u, 0.0), 0.62) * (0.80 + 0.20 * smoothstep(0.0, 0.10, u));
  half_ *= 1.0 - toothed * (0.5 + 0.5 * cos(u * 6.2832 * 11.0));
  float leaflet = (half_ - abs(v)) * TALL / pairs;
  if (u > 1.0) leaflet = -(u - 1.0) * reach * 64.0 - 1.0;
  float stem = (0.034 * (1.10 - t) - e) * 64.0;
  float rib = max(smoothstep(0.10, 0.02, abs(v)) * step(u, 0.95) * 0.7, smoothstep(-0.5, 1.0, stem));
  return vec3(max(leaflet, stem), rib, 0.5 + 0.55 * (h.y - 0.5) + 0.25 * (0.5 - abs(v)));
}

float pointed(vec2 p, vec2 from, float turn, float long_, float wide) {
  p -= from;
  float s = sin(turn), c = cos(turn);
  float along = (p.x * s + p.y * c) / long_, over = abs(p.x * c - p.y * s);
  if (along < 0.0) return -length(p) + 0.0;
  return min(wide * pow(max(sin(3.14159 * pow(clamp(along, 0.0, 1.0), 0.62)), 0.0), 0.85) - over, (1.0 - along) * long_);
}

void main() {
  int which = int(floor(vUv.x * 8.0));
  float x = (fract(vUv.x * 8.0) * 2.0 - 1.0) / 0.92, t = vUv.y;
  float grit = fbm(vec2(vUv.x * 2.0, t), 24, 91, 4);
  float edge = -4.0, rib = 0.0, tone = 0.5, thin = 0.7;

  if (which == 0) {
    vec3 leaf = pinnate(x, t, 34.0, 0.115, 0.60, 0.26, 0.0, 0.97, 11);
    edge = leaf.x; rib = leaf.y; tone = leaf.z;
  } else if (which == 1) {
    vec3 leaf = pinnate(x, t, 25.0, 0.10, 0.34, 0.42, 0.9, 0.90, 23);
    edge = leaf.x + 3.0 * grit; rib = leaf.y; tone = leaf.z; thin = 0.4;
  } else if (which == 2) {
    vec3 leaf = pinnate(x, t, 44.0, 0.30, 0.40, 0.0, 0.10, 0.98, 37);
    edge = leaf.x; rib = leaf.y; tone = leaf.z; thin = 0.5;
  } else if (which == 3) {
    vec3 leaf = pinnate(x, t, 38.0, 0.24, 0.34, 0.0, 1.0, 0.98, 53);
    edge = leaf.x + 1.5 * grit; rib = leaf.y; tone = leaf.z; thin = 0.4;
  } else if (which == 4) {
    // Ivy: five points, and a stalk. Drawn square: one across is one up.
    vec2 p = vec2(x, t * 2.0 - 0.45);
    p += 0.03 * vec2(noise(p * 4.0, ivec2(64), 71), noise(p * 4.0, ivec2(64), 72));
    float leaf = pointed(p, vec2(0.0, -0.10), 0.0, 1.55, 0.36);
    leaf = rounded(leaf, pointed(vec2(abs(p.x), p.y), vec2(0.0, 0.05), 0.95, 1.02, 0.27), 0.10);
    leaf = rounded(leaf, pointed(vec2(abs(p.x), p.y), vec2(0.0, 0.12), 2.05, 0.80, 0.24), 0.10);
    edge = leaf * 62.0;
    if (t < 0.3) edge = max(edge, (0.035 - abs(x)) * 62.0);
    vec2 q = vec2(abs(p.x), p.y - 0.02);
    float vein = min(abs(q.x), min(abs(q.x * cos(0.95) - q.y * sin(0.95)) + step(q.y, 0.0), abs(q.x * cos(2.05) - q.y * sin(2.05)) + step(0.1, q.y)));
    rib = smoothstep(0.040, 0.008, vein);
    tone = 0.5 + 0.25 * grit; thin = 0.55;
  } else if (which == 5) {
    float wide = 0.80 * pow(max(sin(3.14159 * pow(t, 0.72)), 0.0), 0.9) * (1.0 + 0.22 * noise(vec2(t * 13.0, x > 0.0 ? 1.0 : 3.0), ivec2(13, 8), 81));
    edge = (wide - abs(x)) * 60.0;
    edge = min(edge, 60.0 * (0.30 - fbm(vec2(vUv.x * 1.0, t * 0.5), 20, 83, 3)));
    rib = max(smoothstep(0.07, 0.02, abs(x)), 0.4 * smoothstep(0.12, 0.0, abs(fract(t * 7.0 - abs(x) * 0.8) - 0.5)));
    tone = 0.5 + 0.45 * grit; thin = 0.5;
  } else if (which == 6) {
    // Straw: a few stalks that lean apart, one of them broken over.
    for (int k = 0; k < 5; k++) {
      vec3 h = chance(float(k), 97);
      float up = 0.55 + 0.45 * h.x;
      float bend = (h.y - 0.5) * 1.5 * t * t + (h.z - 0.5) * 0.35;
      float line = min((0.075 * (1.0 - 0.4 * t) - abs(x - bend)) * 60.0, (up - t) * TALL * 0.25);
      if (line > edge) { edge = line; tone = 0.35 + 0.3 * h.y + 0.35 * smoothstep(-0.07, 0.07, x - bend); rib = smoothstep(0.012, 0.004, abs(fract(t * 3.7 + h.x) - 0.5)); }
    }
    thin = 0.25;
  } else {
    float wide = 0.90 * pow(max(sin(3.14159 * pow(t * 0.97 + 0.03, 0.80)), 0.0), 0.75);
    edge = (wide - abs(x)) * 60.0 - 14.0 * max(0.0, fbm(vec2(vUv.x, t), 12, 103, 4) - 0.12);
    rib = smoothstep(0.08, 0.03, abs(x));
    tone = 0.5 + 0.20 * noise(vec2(x * 9.0 + 9.0, t * 2.0), ivec2(64, 2), 105) + 0.2 * grit;
  }
  tone += 0.15 * grit;
  outColor = clamp(vec4(tone, 0.5 + edge * 0.11, thin * (1.0 - 0.6 * rib), rib), 0.0, 1.0);
}
`,T=`// A leaf is a strip that grows out of a point: up at first, then over, in an even bend.
in vec2 leaf;      // -1..1 across, 0..1 along
in vec4 iRoot;     // where it grows, and a number of its own
in vec4 iGrow;     // which way (as a yaw: 0 along the path, positive to the left), how steeply up, how far it bends over, its roll; radians
in vec4 iSize;     // length, width, which picture, how freely it moves
in vec4 iTone;     // its colour, and how open it is to the place
uniform float uTime;
out vec3 vPos;
out vec3 vNormal;
out vec3 vAcross;
out vec4 vTint;
out vec3 vAt;      // across, along, which picture

void main() {
  float t = leaf.y, own = iRoot.w;
  // A draught that never quite stops, and now and then something more.
  float beat = uTime * (0.8 + 0.7 * own) + own * 50.0;
  float gust = 0.6 + 0.9 * max(0.0, sin(uTime * 0.37 + iRoot.x * 0.4 + iRoot.z * 0.23));
  float stir = iSize.w * gust * (sin(beat) + 0.45 * sin(beat * 2.63 + 1.0));
  float yaw = iGrow.x + stir * 0.35;
  float lift = iGrow.y + stir * 0.22;
  float bend = iGrow.z + stir * 0.5;
  if (abs(bend) < 1e-3) bend = 1e-3;
  float a = lift - bend * t;
  vec3 F = vec3(-sin(yaw), 0.0, -cos(yaw)), Y = vec3(0.0, 1.0, 0.0);
  vec3 D = F * cos(a) + Y * sin(a);
  vec3 U = Y * cos(a) - F * sin(a);
  vec3 S = cross(D, U);
  float c = cos(iGrow.w), s = sin(iGrow.w);
  vec3 side = S * c + U * s;
  U = U * c - S * s;
#ifdef BLADE
  // So thin a thing is seen from every side, and never thinner than a point of the picture.
  vec3 spot = iRoot.xyz + iSize.x * (F * (sin(lift) - sin(a)) + Y * (cos(a) - cos(lift))) / bend;
  vec3 eye = cameraPosition - spot;
  float far_ = length(eye);
  vec3 flat_ = cross(D, eye / max(far_, 1e-3));
  float seen_ = length(flat_);
  flat_ = seen_ > 0.05 ? flat_ / seen_ : side;
  side = normalize(mix(side * (dot(side, flat_) < 0.0 ? -1.0 : 1.0), flat_, 0.72));
  float taper = iSize.z < 16.5 ? (1.0 - t * t) * (0.55 + 0.45 * smoothstep(0.0, 0.3, t)) : 1.0;
  vPos = spot + side * (leaf.x * 0.5 * max(iSize.y * taper, 0.00075 * far_ * min(1.0, 3.0 * (1.0 - t) + step(16.5, iSize.z))));
  vNormal = normalize(cross(side, D) * (dot(cross(side, D), eye) < 0.0 ? -1.0 : 1.0) + side * (leaf.x * 0.8) + Y * 0.35);
  vAcross = side;
  vTint = vec4(iTone.rgb, iTone.a * mix(0.30, 1.0, smoothstep(0.0, 0.4, t)));
  vAt = vec3(leaf.x, t, iSize.z);
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
  return;
#endif
  // Its two halves hang a little from the rib.
  float half_ = 0.5 * iSize.y;
  vPos = iRoot.xyz + iSize.x * (F * (sin(lift) - sin(a)) + Y * (cos(a) - cos(lift))) / bend
       + side * (leaf.x * half_) - U * (abs(leaf.x) * half_ * 0.22);
  vNormal = normalize(U + side * (leaf.x * 0.22));
  vAcross = side;
  vTint = vec4(iTone.rgb, iTone.a * mix(0.45, 1.0, smoothstep(0.0, 0.5, t)));
  vAt = vec3(leaf.x, t, iSize.z);
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,E=`// A blade of grass or a stalk: too thin for a picture on it (leaf.vert.glsl with BLADE).
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec3 vAcross;
in vec4 vTint;
in vec3 vAt;
#ifdef SKYLIT
uniform vec3 uSky;
#endif
layout(location = 0) out vec4 outColor;

void main() {
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  // Where a stalk was cut it is pale, and hollow.
  float cut_ = step(16.5, vAt.z) * smoothstep(0.93, 0.97, vAt.y);
  vec3 albedo = vTint.rgb * (0.72 + 0.42 * vAt.y) * (1.0 + 0.8 * cut_ * (abs(vAt.x) > 0.45 ? 1.0 : -0.7));
  vec3 color = shade(vPos, normalize(vNormal), toEye / d, albedo, 0.5, 0.04, clamp(vTint.a, 0.0, 1.0));
#ifdef SKYLIT
  color += uSky * albedo * (0.6 + 0.4 * normalize(vNormal).y) * clamp(vTint.a, 0.0, 1.0);
#endif
  outColor = throughAir(color, d);
}
`,D=`// Eight more leaves side by side, from the open country, laid out as in leaf-tile.frag.glsl:
// a pine branch, a dead twig, marram grass, grass, stubble, barley, dead bracken, an umbel.
//   r its unevenness (0.5 even)   g how much of it is there (0.5 is the edge)   b how thin   a ribs
#include "noise"
in vec2 vUv;
out vec4 outColor;

vec3 chance(float n, int seed) {
  return hash(ivec2(int(n), 9), ivec2(4096), seed);
}

/** What has been drawn so far: how far inside its edge we are (in hundredths of its width), its tone, its rib. */
vec3 drawn;

void draw(float inside, float tone, float rib) {
  if (inside > drawn.x) drawn = vec3(inside, tone, rib);
}

// A stroke from a to b that gets thinner. All in half widths of the strip.
void stroke(vec2 p, vec2 a, vec2 b, float thick, float thin_, float tone) {
  vec2 way = b - a;
  float t = clamp(dot(p - a, way) / dot(way, way), 0.0, 1.0);
  float off = length(p - a - way * t);
  draw((mix(thick, thin_, t) - off) * 64.0, tone + 0.25 * sign(way.x * (p.y - a.y) - way.y * (p.x - a.x)) * step(0.004, thick), 0.0);
}

// A brush of needles at the end of a twig that grows toward \`way\`.
void brush(vec2 p, vec2 at, float way, float long_, float many, int seed) {
  vec2 q = p - at;
  float r = length(q);
  if (r > long_ * 1.05) return;
  float turn = atan(q.x, q.y) - way;
  turn = mod(turn + 3.14159, 6.28318) - 3.14159;
  for (int layer = 0; layer < 2; layer++) {
    float a = (turn / 6.28318 + 0.5) * many + 0.37 * float(layer);
    vec3 h = chance(floor(a), seed + layer);
    float ahead = 0.5 + 0.5 * cos(turn);                 // hardly any point back
    float reach = long_ * (0.45 + 0.55 * h.x) * smoothstep(0.02, 0.55, ahead + 0.25 * h.y);
    float off = abs(fract(a) - 0.25 - 0.5 * h.z) * 6.28318 / many * max(r, 0.02);
    draw(min((0.0105 * (1.15 - 0.6 * r / max(reach, 1e-3)) - off) * 64.0, (reach - r) * 24.0), 0.30 + 0.45 * h.y, 0.0);
  }
}

// A blade that leans out as it rises.
void blade(vec2 p, float foot, float tip, float top, float wide, float bend, float tone) {
  float t = p.y / top;
  if (t > 1.0) return;
  float middle = mix(foot, tip, pow(t, bend));
  float half_ = wide * (1.0 - pow(t, 2.5));
  float slope = (tip - foot) * bend * pow(max(t, 1e-3), bend - 1.0) / top;
  float off = (p.x - middle) / sqrt(1.0 + slope * slope);
  draw((half_ - abs(off)) * 64.0, tone + 0.22 * sign(off), smoothstep(0.35, 0.05, abs(off) / max(half_, 1e-4)));
}

void main() {
  int which = int(floor(vUv.x * 8.0));
  float x = (fract(vUv.x * 8.0) * 2.0 - 1.0) / 0.92, t = vUv.y;
  float grit = fbm(vec2(vUv.x * 2.0, t), 24, 93, 4), thin_ = 0.5;
  drawn = vec3(-4.0, 0.5, 0.0);

  if (which == 0) {
    // Drawn for a branch that is 2.2 times as long as it is wide.
    vec2 p = vec2(x, t * 4.4);
    float bow = 0.10 * sin(p.y * 1.3);
    for (int k = 0; k < 17; k++) {
      vec3 h = chance(float(k), 121);
      float side = k % 2 == 0 ? 1.0 : -1.0, up = 0.45 + 0.225 * float(k) + 0.12 * h.x;
      float out_ = side * (0.24 + 0.42 * h.y) * (1.0 - 0.55 * smoothstep(2.6, 4.4, up));
      vec2 from = vec2(0.10 * sin((up - 0.45) * 1.3), up - 0.45), to = vec2(out_ + bow * 0.3, min(up, 4.0));
      stroke(p, from, to, 0.016, 0.008, 0.25);
      brush(p, to, atan(to.x - from.x, to.y - from.y) * 0.8, 0.36 + 0.10 * h.z, 46.0, 131 + 2 * k);
    }
    stroke(p, vec2(0.0), vec2(0.12, 2.0), 0.034, 0.024, 0.3);
    stroke(p, vec2(0.12, 2.0), vec2(-0.02, 4.1), 0.024, 0.010, 0.3);
    brush(p, vec2(-0.02, 3.95), 0.0, 0.42, 46.0, 177);
    thin_ = 0.35;
  } else if (which == 1) {
    // Bare and brittle; twice as long as wide. It changes its mind at every knot.
    vec2 p = vec2(x, t * 4.0) + 0.035 * vec2(noise(vec2(t * 21.0, x * 3.0 + 9.0), ivec2(21, 32), 145), noise(vec2(t * 17.0, x * 5.0 + 9.0), ivec2(17, 32), 146));
    vec2 at = vec2(0.0);
    for (int k = 0; k < 10; k++) {
      vec3 h = chance(float(k), 141), g = chance(float(k), 143), m = chance(float(k), 147);
      float left = 1.0 - 0.092 * float(k), thick = max(0.036 * left, 0.013);
      vec2 next = at + vec2((h.x - 0.5) * 0.34 - at.x * 0.25, 0.30 + 0.14 * m.x);
      stroke(p, at, next, thick, max(thick * 0.88, 0.012), 0.42);
      float side = h.z > 0.42 == (k % 2 == 0) ? 1.0 : -1.0, long_ = (0.25 + 0.72 * h.y) * (0.45 + 0.55 * left);
      vec2 way = normalize(vec2(side * (0.55 + 0.6 * g.y), 0.35 + 0.5 * g.x)), from = mix(at, next, m.y);
      vec2 mid = from + way * long_ * 0.5, end = mid + normalize(way + vec2(side * (m.z - 0.6), g.z - 0.25) * 0.9) * long_ * 0.55;
      stroke(p, from, mid, max(thick * 0.55, 0.013), 0.013, 0.45);
      stroke(p, mid, end, 0.013, 0.010, 0.45);
      for (int n = 0; n < 3; n++) {
        vec3 o = chance(float(k * 3 + n), 149);
        vec2 off = mix(from, n == 0 ? mid : end, 0.35 + 0.6 * o.x), turn = vec2(way.y, -way.x) * (o.y > 0.5 ? 1.0 : -1.0);
        stroke(p, off, off + normalize(way * 0.8 + turn * (0.6 + o.z)) * (0.08 + 0.24 * o.x) * (0.5 + 0.5 * left), 0.012, 0.009, 0.5);
      }
      at = next;
    }
    thin_ = 0.0;
  } else if (which == 2) {
    for (int k = 0; k < 34; k++) {
      vec3 h = chance(float(k), 151), g = chance(float(k), 153);
      blade(vec2(x, t), (h.x - 0.5) * 0.30, (g.x - 0.5) * 2.1, 0.42 + 0.56 * h.y, 0.013 + 0.006 * g.y, 1.7 + 1.9 * h.z, 0.35 + 0.35 * g.z);
    }
  } else if (which == 3) {
    for (int k = 0; k < 24; k++) {
      vec3 h = chance(float(k), 161), g = chance(float(k), 163);
      blade(vec2(x, t), (h.x - 0.5) * 1.1, (h.x - 0.5) * 1.1 + (g.x - 0.5) * 1.3, 0.26 + 0.72 * h.y * h.y, 0.020 + 0.022 * g.y, 1.5 + 1.4 * h.z, 0.3 + 0.4 * g.z);
    }
  } else if (which == 4) {
    // What the scythe has left: hollow stalks, cut at the same height, and a few dry leaves.
    for (int k = 0; k < 11; k++) {
      vec3 h = chance(float(k), 171), g = chance(float(k), 173);
      float foot = (h.x - 0.5) * 1.0, lean = foot * 0.45 + (g.x - 0.5) * 0.36, top = 0.72 + 0.24 * g.y;
      float off = x - foot - lean * t - (g.z - 0.5) * 0.10 * t * t;
      float wide = 0.038 + 0.014 * h.y;
      draw(min((wide - abs(off)) * 64.0, (top + 0.05 * off / wide - t) * 160.0), 0.34 + 0.30 * h.z + 0.24 * off / wide, smoothstep(0.012, 0.004, abs(t - top * (0.45 + 0.2 * g.x))));
      if (h.y > 0.62) blade(vec2(x - foot - lean * 0.35, t - 0.30), 0.0, (h.z - 0.5) * 1.6, 0.42, 0.045, 1.6, 0.5);
    }
    thin_ = 0.2;
  } else if (which == 5) {
    for (int k = 0; k < 6; k++) {
      vec3 h = chance(float(k), 181), g = chance(float(k), 183);
      float top = 0.68 + 0.16 * h.y, foot = (h.x - 0.5) * 0.7, tip = foot + (g.x - 0.5) * 0.9;
      blade(vec2(x, t), foot, tip, top + 0.05, 0.020, 2.2, 0.45);
      // The ear, with its awns.
      vec2 q = vec2(x - tip, (t - top) * 7.0);
      float lean = (tip - foot) * 0.35;
      q.x -= lean * q.y * 0.4;
      float body = 0.085 * sqrt(max(0.0, 1.0 - pow((q.y - 0.55) / 0.55, 2.0))) * (0.85 + 0.3 * abs(fract(q.y * 7.0) - 0.5));
      if (q.y > 0.0 && q.y < 1.1) draw((body - abs(q.x)) * 64.0, 0.45 + 0.4 * abs(fract(q.y * 7.0 + sign(q.x) * 0.25) - 0.5), 0.0);
      for (int n = 0; n < 5; n++) {
        float a = (float(n) - 2.0) * 0.16;
        stroke(q, vec2(a * 0.2, 0.35 + 0.1 * float(n % 2)), vec2(a, 1.75 + 0.2 * h.z), 0.011, 0.004, 0.6);
      }
    }
    thin_ = 0.3;
  } else if (which == 6) {
    // Bracken: a bare stalk, then a triangle of fronds that are fronds themselves, half of them curled and gone.
    float up = t - 0.20 * abs(x) * (1.0 - 0.45 * abs(x)) + 0.008 * noise(vec2(x * 3.0 + 9.0, t * 9.0), ivec2(16, 9), 191);
    float pairs = 15.0, own = floor(up * pairs);
    vec3 h = chance(own, x > 0.0 ? 193 : 195);
    float at = clamp((own + 0.5) / pairs, 0.0, 1.0), along = clamp((at - 0.26) / 0.74, 0.0, 1.0);
    float reach = 0.98 * pow(1.0 - along, 0.80) * step(0.26, at) * (1.0 - 0.45 * h.x * h.x);
    if (h.y < 0.10) reach *= 0.25;
    float u = abs(x) / max(reach, 1e-3), v = fract(up * pairs) - 0.5 + 0.16 * (h.z - 0.5) * u;
    float lobe = 0.5 + 0.5 * cos(u * 6.2832 * (4.0 + 7.0 * reach));
    float half_ = 0.44 * pow(max(1.0 - u, 0.0), 0.55) * (0.42 + 0.58 * lobe) + 0.03;
    float frond = u > 1.0 ? -(u - 1.0) * reach * 64.0 - 0.6 : (half_ - abs(v)) * 1024.0 / pairs * 0.5;
    draw(frond + 2.2 * grit, 0.42 + 0.35 * (h.z - 0.5) + 0.25 * v + 0.2 * lobe, smoothstep(0.10, 0.02, abs(v)) * 0.6);
    draw((0.042 * (1.12 - t) - abs(x)) * 64.0, 0.42 + 6.0 * x, 1.0);
  } else {
    // Cow parsley, dead since the autumn; three times as high as wide.
    vec2 p = vec2(x, t * 6.0);
    stroke(p, vec2(0.0), vec2(0.05, 2.6), 0.050, 0.042, 0.45);
    stroke(p, vec2(0.05, 2.6), vec2(0.0, 4.9), 0.042, 0.026, 0.45);
    stroke(p, vec2(0.05, 2.6), vec2(0.62, 4.0), 0.026, 0.016, 0.45);
    stroke(p, vec2(0.03, 3.5), vec2(-0.55, 4.6), 0.022, 0.014, 0.45);
    for (int k = 0; k < 13; k++) {
      vec3 h = chance(float(k), 201);
      float a = (float(k) / 12.0 - 0.5) * 2.7;
      vec2 end = vec2(sin(a) * 0.80, 4.9 + cos(a) * 0.62 + 0.18 * h.x);
      stroke(p, vec2(0.0, 4.9), end, 0.013, 0.009, 0.5);
      for (int n = 0; n < 4; n++) stroke(p, end, end + vec2((float(n) - 1.5) * 0.055, 0.10 + 0.03 * h.y), 0.009, 0.016, 0.4);
      if (k < 7) {
        vec2 small = vec2(0.62 + sin(a * 0.9 + 0.8) * 0.26, 4.0 + cos(a * 0.9 + 0.8) * 0.34);
        stroke(p, vec2(0.62, 4.0), small, 0.011, 0.012, 0.5);
        vec2 left = vec2(-0.55 + sin(a * 0.9 + 0.8) * 0.28, 4.6 + cos(a * 0.9 + 0.8) * 0.36);
        stroke(p, vec2(-0.55, 4.6), left, 0.011, 0.012, 0.5);
      }
    }
    thin_ = 0.0;
  }
  float tone = drawn.y + 0.15 * grit;
  outColor = clamp(vec4(tone, 0.5 + drawn.x * 0.11, thin_ * (1.0 - 0.6 * drawn.z), drawn.z), 0.0, 1.0);
}
`,O={fern:0,deadFern:1,palm:2,tornPalm:3,ivy:4,dry:5,straw:6,strap:7,pine:8,twig:9,marram:10,grass:11,stubble:12,barley:13,bracken:14,umbel:15,blade:16,stalk:17,spray:24},k={fern:7,deadFern:7,palm:7,tornPalm:7,strap:7,ivy:1,dry:1,straw:1,pine:7,twig:1,marram:1,grass:1,stubble:1,barley:1,bracken:7,umbel:1,blade:3,stalk:1,spray:1},A=({kind:e,flat:t})=>t?1:k[e];function j(e){let t=[],n=[];for(let r=0;r<=e;r++)t.push(-1,r/e,1,r/e),r<e&&n.push(2*r,2*r+1,2*r+3,2*r,2*r+3,2*r+2);let r=new i;return r.setAttribute(`position`,new o(new Float32Array(t.length/2*3),3)),r.setAttribute(`leaf`,new o(new Float32Array(t),2)),r.setIndex(n),r}var M=e=>e.reduce((e,t)=>e+A(t)*2,0),N=class{renderer;sky;time={value:0};beds=[null,null,null,null];constructor(e,t){this.renderer=e,this.sky=t}bedOf(e){let t=O[e]>>3,{sky:n}=this,r=n?{uSky:{value:new f(...n)}}:{},i=n?{SKYLIT:1}:{},a=this.beds[t];if(!a&&t===2&&(a=this.beds[t]={picture:null,material:new l({glslVersion:c,vertexShader:T,fragmentShader:v(E),side:2,defines:{BLADE:``,...i},uniforms:{...h,...r,uMist:_,uTime:this.time}})}),!a){let e=t===3?x():new m(this.renderer.gl,[w,D][t],{width:1024,height:1024});a=this.beds[t]={picture:e,material:new l({glslVersion:c,vertexShader:T,fragmentShader:v(C),side:2,alphaToCoverage:!0,defines:{...t===3&&{BARE:1},...i},uniforms:{...h,...r,uMist:_,tLeaf:{value:e instanceof m?e.pictures[0]:e},uTime:this.time}})}}return a}plant(e,t,n,r,{seenFar:i=!1,layer:a=0}={}){let o=new Map;for(let t of e){let e=`${Math.floor(-t.root[2]/n)} ${A(t)} ${O[t.kind]>>3}`,r=o.get(e);r?r.push(t):o.set(e,[t])}for(let[e,s]of o){let[o,c]=e.split(` `).map(Number),l=new u(this.bed(s,c,r),this.bedOf(s[0].kind).material);l.matrixAutoUpdate=!1,l.layers.set(a),t.put(l,o*n,(o+1)*n,i)}}bed(e,t,i){let[a,o,c,l]=[0,1,2,3].map(()=>new Float32Array(e.length*4)),[u,d]=[new f(1/0,1/0,1/0),new f(-1/0,-1/0,-1/0)],p=new f;e.forEach((e,t)=>{a.set([...e.root,i.next()],t*4),o.set([e.yaw,e.lift,e.bend,e.roll??0],t*4),c.set([e.length,e.width,e.kind===`spray`?O.spray+i.int(8):O[e.kind],e.loose??.05],t*4),l.set([...e.colour,e.open??1],t*4),p.set(...e.root),u.min(p.addScalar(-e.length)),d.max(p.addScalar(2*e.length))});let m=new r,h=j(t);m.setIndex(h.getIndex());for(let e of[`position`,`leaf`])m.setAttribute(e,h.getAttribute(e));for(let[e,t]of[[`iRoot`,a],[`iGrow`,o],[`iSize`,c],[`iTone`,l]])m.setAttribute(e,new n(t,4));m.instanceCount=e.length;let g=u.clone().add(d).multiplyScalar(.5);return m.boundingSphere=new s(g,g.distanceTo(d)),m}stir(e){this.time.value=e}dispose(){for(let e of this.beds)e?.picture?.dispose(),e?.material.dispose()}};export{M as n,E as r,N as t};