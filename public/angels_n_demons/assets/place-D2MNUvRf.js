import{A as e,K as t,S as n,_n as r,a as i,i as a,k as o,nn as s,q as c,tn as l,vn as u,yn as d}from"./three.core-CX-HbF2M.js";import{n as f,t as p}from"./bake-AytC4jS0.js";import{c as m,l as h,t as g}from"./plumes-BdHEBTV9.js";import{t as _}from"./feather-tile.frag-DdHUWPx3.js";import{a as v,c as y,l as b,n as x}from"./surfaces-BuIKZL9T.js";import{c as S,l as C,o as w,r as T,s as E}from"./feather-mesh-C_Fpinar.js";import{i as D,n as O,r as ee}from"./sky-C2VjDmfe.js";import{t as te}from"./sun-Dp0HllPN.js";import{t as ne}from"./dust-DJ-GA3p8.js";import{n as k,t as A}from"./ease-WNsE76jG.js";import{n as j,t as M}from"./masonry-BkNifW9-.js";import{t as re}from"./foliage-LclP8SK4.js";import{C as N,_ as ie,b as P,f as ae,h as F,n as I,o as oe,t as se,x as ce}from"./stretches-mIM2ggdC.js";import{r as L}from"./light-CRVZG3fp.js";import{t as le}from"./quad-0J2MwVou.js";import{n as ue,r as de}from"./wing--KCy8QOf.js";var et=`// His body: the sculpted picture in the light of this dusk. The great eye in the breast is not the
// painted one: it is made here, behind the sculpted lids, and it lives. It keeps to the lens, it
// blinks, and it widens with his voice.
#include "seen"
#include "pictures"
#include "noise"
#define LIDS 33
in vec2 vUv;
in vec3 vPos;
uniform mat4 modelMatrix;
uniform vec4 uFrame;          // as in plate.glsl: metres wide, metres tall
uniform sampler2D tMacro;
uniform vec4 uBall;           // the ball of the eye, in the picture's own space: middle, radius
uniform vec4 uLook;           // how far the lids are open (1: as they were sculpted); how far it looks aside and up; its pupil
uniform vec2 uLids[LIDS];     // the edges of the upper and of the lower lid (v), evenly from corner to corner
uniform vec2 uCorners;        // from which u to which
uniform vec3 uIris;
uniform vec3 uWhite;
uniform vec3 uInner;          // the light in him, seen through the iris
uniform vec3 uHeart;          // the light that burns before him or behind him (uSun says where)
uniform float uTakes;         // how much of it he takes: so close before him it would leave nothing of his skin but white
uniform vec4 uWater;          // height of the water at his waist, world; how wet he still is all over; how near his own light burns before him; 1: he stands behind the two rocks
layout(location = 0) out vec4 outColor;

const float IRIS = 0.86;      // metres
const float BEHIND = 0.888;   // how far out from the middle of the ball the iris lies, in radii

float sq(float x) { return x * x; }

// What that light gives a white sheet here. It is as large as a man: it reaches round every fold.
vec3 heartOn(vec3 P, vec3 N) {
  vec3 to = uSun.xyz - P;
  float d2 = max(dot(to, to), max(0.6, 4.0 * uSun.w * uSun.w));
  return uHeart * (uTakes * max(0.0, dot(N, to) * inversesqrt(d2) + 0.45) / (1.45 * d2));
}

vec2 lidsAt(float x) {
  float k = clamp(x, 0.0, 1.0) * float(LIDS - 1);
  int i = min(int(k), LIDS - 2);
  float f = k - float(i);
  vec2 a = uLids[max(i - 1, 0)], b = uLids[i], c = uLids[i + 1], e = uLids[min(i + 2, LIDS - 1)];
  return b + 0.5 * f * (c - a + f * (2.0 * a - 5.0 * b + 4.0 * c - e + f * (3.0 * (b - c) + e - a)));
}

// What the wet front of the eye mirrors: the dusk over the lens, and the dark rock it stands on.
vec3 mirrored(vec3 R) {
  return mix(uBounce * 0.25, uSky * 0.36, smoothstep(-0.16, 0.42, R.y));
}

// The eye itself. \`under\`, \`over\`: metres to the edge of the upper and of the lower lid; \`side\`: 0 in a corner, .5 in the middle.
vec3 eyeAt(vec3 lens, vec3 rd, mat3 him, float under, float over, float side) {
  vec3 o = lens - uBall.xyz;
  float b = dot(o, rd), disc = b * b - dot(o, o) + uBall.w * uBall.w;
  vec3 q = (o + rd * (-b - sqrt(max(disc, 0.0)))) / uBall.w;

  // It turns to the lens, but not so far that the lids would hide it.
  vec2 aside = normalize(o).xy;
  aside = clamp(aside, vec2(-0.12, -0.07), vec2(0.12, 0.07)) + uLook.yz;
  vec3 gaze = normalize(vec3(aside, 1.0));
  vec3 gx = normalize(cross(vec3(0.0, 1.0, 0.0), gaze)), gy = cross(gaze, gx);

  // Through the clear front onto the iris, which lies a little behind it.
  vec3 bentRay = refract(rd, q, 0.75);
  float deep = max(dot(q, gaze) - BEHIND, 0.0) * uBall.w;
  vec3 at = q * uBall.w + bentRay * (deep / max(0.2, -dot(bentRay, gaze)));
  vec2 p = vec2(dot(at, gx), dot(at, gy)) / IRIS;
  float r = length(p), turn = atan(p.y, p.x + 1e-6) * 0.15915494;

  // Threads from the pupil to the rim, in bundles, and no two alike; where one ends the next begins.
  float bundles = noise(vec2(turn * 22.0, r * 1.7 + 3.0), ivec2(22, 64), 11);
  float bend = 0.010 * noise(vec2(turn * 9.0, r * 3.1), ivec2(9, 64), 5);
  float threads = noise(vec2((turn + bend) * 74.0, r * 2.3), ivec2(74, 64), 21);
  float fine = noise(vec2((turn - bend) * 170.0, r * 3.7 + 9.0), ivec2(170, 64), 31);
  float bright = pow(1.0 - min(abs(threads + 0.35 * bundles) * 1.9, 1.0), 3.0);
  float dark = smoothstep(0.10, 0.75, -(bundles * 0.75 + threads * 0.55));
  float collar = 0.44 + 0.07 * bundles + 0.03 * threads;                    // the frill round the pupil
  float outside = smoothstep(collar - 0.05, collar + 0.05, r);
  float slow = texture(tMacro, p * 0.21 + 0.3).g;

  vec3 iris = uIris * (0.70 + 0.55 * slow);
  iris = mix(iris * mix(vec3(1.0), vec3(1.22, 1.10, 0.92), 0.6), iris, outside);  // paler and less blue inside the frill
  iris *= 0.78 + 0.30 * fine + 0.95 * bright * mix(1.0, 0.75, outside);
  iris *= 1.0 - 0.62 * dark * outside;
  iris *= 1.0 + 0.55 * exp(-sq((r - collar) / 0.035));
  iris *= 1.0 - 0.82 * smoothstep(0.76, 1.0, r + 0.03 * threads);          // the dark rim
  float pupil = 0.275 * uLook.w;
  float open_ = smoothstep(pupil - 0.012, pupil + 0.030, r + 0.012 * threads);
  iris *= mix(1.0, smoothstep(0.0, 0.16, r - pupil), 0.45);
  vec3 seen = mix(vec3(0.0016, 0.0018, 0.0022), iris, open_);
  // What burns in him shows between the threads.
  vec3 inner = uInner * (open_ * (0.25 + 1.5 * bright) * smoothstep(1.02, 0.55, r) + 0.6 * (1.0 - open_) * smoothstep(0.0, 1.0, 1.0 - r / max(pupil, 0.01)));

  // The white is grey, and old: clouded, with a few threads of blood toward the corners.
  vec4 cloud = texture(tMacro, q.xy * 0.43 + 0.17), vein = texture(tMacro, vec2(q.y * 0.9 + 0.25 * cloud.r, q.x * 0.31));
  float corner = smoothstep(0.30, 0.03, side);
  vec3 white = uWhite * (0.78 + 0.44 * cloud.g) * mix(vec3(1.0), vec3(0.86, 0.66, 0.60), 0.75 * corner);
  float blood = smoothstep(0.030, 0.0, abs(vein.g - 0.52)) * smoothstep(0.45, 0.62, vein.b);
  white = mix(white, vec3(0.150, 0.055, 0.045), 0.42 * blood * smoothstep(1.05, 1.5, r));
  float rim = smoothstep(0.945, 1.075, r + 0.022 * threads);
  vec3 ball = mix(seen, white, rim);

  // The lids shade it, the upper one most; and it is deep in the corners.
  float shade_ = mix(0.13, 1.0, smoothstep(-0.02, 0.66, under)) * mix(0.62, 1.0, smoothstep(0.0, 0.26, over)) * mix(0.42, 1.0, smoothstep(0.0, 0.20, side));
  vec3 N = normalize(him * q);
  vec3 toLens = -normalize(him * rd);
  vec3 light = dayOn(vPos, normalize(N + vec3(0.0, 0.25, 0.0)), 1.0) + heartOn(vPos, N);
  vec3 color = ball * light * shade_ + inner;

  // The wet front: it bulges over the iris.
  vec3 bulge = normalize(q + gaze * 0.34 * smoothstep(1.15, 0.35, r));
  vec3 wn = normalize(him * bulge), R = reflect(-toLens, wn);
  float f = 0.028 + 0.97 * pow(clamp(1.0 - dot(wn, toLens), 0.0, 1.0), 5.0);
  color += mirrored(R) * min(f, 0.4) * 1.7 * smoothstep(0.02, 0.40, under);
  // The last light stands in it: a narrow bright streak, a paler one that runs off from it, and a faint one on the other side.
  vec2 spot = vec2(dot(bulge, gx), dot(bulge, gy)), streak = spot - vec2(-0.100, 0.100);
  streak.x += 0.9 * streak.y * streak.y - 0.10 * streak.y;
  float bright_ = exp(-sq(streak.x / 0.0062)) * smoothstep(0.052, 0.018, abs(streak.y)) * (0.75 + 0.5 * cloud.b);
  float runs = exp(-sq((streak.y - 0.012) / 0.0055)) * smoothstep(-0.105, -0.01, streak.x) * smoothstep(0.012, -0.004, streak.x);
  float faint = smoothstep(1.5, 0.2, length((spot - vec2(0.125, -0.150)) / vec2(0.040, 0.018)));
  color += uSky * ((0.40 * bright_ + 0.085 * runs + 0.040 * faint) * smoothstep(0.02, 0.25, under));
  if (uHeart.g > 0.0) {
    vec3 toSun = uSun.xyz - vPos;
    float d2 = max(dot(toSun, toSun), 1.0);
    color += uHeart * (0.03 * glint(wn, toSun * inversesqrt(d2), toLens, 0.16) / d2 * smoothstep(0.0, 0.2, under));
  }
  // A line of wet along the lower lid.
  color += uSky * (0.16 * exp(-sq((over - 0.030) / 0.016)) * smoothstep(0.02, 0.22, side));
  return color;
}

void main() {
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  float size2 = dot(modelMatrix[1].xyz, modelMatrix[1].xyz);
  mat3 turned = mat3(modelMatrix) / sqrt(size2);

  // ---- the lids: the skin round them gives, as skin does, and is drawn over the ball or away from it.
  float pixel = max(fwidth(vUv.y), 1e-5);
  float x = (vUv.x - uCorners.x) / (uCorners.y - uCorners.x);
  vec2 uv = vUv, lid = vec2(0.0);
  float inside = 0.0, laid = 0.0, edge = 9.0, up = 0.0, down = 0.0;
  if (x > 0.0 && x < 1.0) {
    lid = lidsAt(x);
    float high = max(lid.y - lid.x, 0.0), open_ = uLook.x;
    float meets = lid.x + high * (0.74 + 0.05 * sin(x * 3.1416));
    up = mix(meets, lid.x, open_);
    down = mix(meets, lid.y, min(1.08, 0.35 + 0.65 * open_));
    inside = smoothstep(-0.75, 0.75, min(vUv.y - up, down - vUv.y) / pixel) * step(1e-4, high);
    // From here to there it stretches.
    float top = lid.x - 0.008 - 0.46 * high, bottom = lid.y + 0.006 + 0.30 * high;
    const float KEEP = 0.0022;   // the painted ball shines through right at the sculpted edge
    if (vUv.y > top && vUv.y < 0.5 * (up + down)) uv.y = top + (min(vUv.y, up) - top) * (lid.x - KEEP - top) / max(up - top, 1e-4);
    else if (vUv.y < bottom && vUv.y >= 0.5 * (up + down)) uv.y = bottom - (bottom - max(vUv.y, down)) * (bottom - lid.y - KEEP) / max(bottom - down, 1e-4);
    // Metres over or under the edge of the nearer lid; and how far a lid lies over the ball here.
    edge = (vUv.y < 0.5 * (up + down) ? up - vUv.y : vUv.y - down) * uFrame.y;
    laid = smoothstep(lid.x - 0.10 * high, lid.x + 0.22 * high, vUv.y) * smoothstep(lid.y + 0.10 * high, lid.y - 0.12 * high, vUv.y) * (1.0 - inside);
  }

  vec4 picture = paintAt(uv);
  float there = smoothstep(0.22, 0.78, picture.a);
  if (there < 0.02) discard;
  vec3 shape = shapeAt(uv);
  vec2 lean = (shape.xy * 2.0 - 1.0) * mix(0.94, 0.52, uWater.z);     // so near, every fold would throw a hard shade
  vec3 n = normalize(vec3(lean, max(sqrt(max(1.0 - dot(lean, lean), 0.0)), 0.08)));

  // Where he comes out of the water, or has only just come out, he is dark and shines.
  float high = vPos.y - uWater.x;
  vec4 slow = texture(tMacro, vUv * vec2(1.9, 2.9)), runs = texture(tMacro, vec2(vUv.x * 7.0, vUv.y * 0.9));
  float wet = max(smoothstep(1.9, 0.2, high + 1.6 * (runs.r - 0.5)), uWater.y * smoothstep(0.30, 0.62, runs.g * 0.6 + slow.r * 0.4));
  vec3 skin = picture.rgb * mix(1.0, 0.62, wet) * (0.86 + 0.28 * slow.b);
  // Behind the two rocks the dark of the wood comes up to his waist.
  float open = (1.0 - 0.25 * smoothstep(1.2, 0.0, high)) * (1.0 - 0.86 * uWater.w * smoothstep(1.7, -1.3, vPos.y));

  if (laid > 0.0) {
    // A lid over the ball is as round as the ball, thin, and a little darker.
    vec3 from = (vPos - modelMatrix[3].xyz) * turned / sqrt(size2) - uBall.xyz;
    n = normalize(mix(n, normalize(from) + vec3(n.xy * 0.45, 0.0), 0.72 * laid));
    skin *= mix(vec3(1.0), vec3(0.88, 0.80, 0.77), laid);
  }
  // The very edge of a lid is bare and wet.
  float bare = exp(-sq(edge / 0.045)) * step(edge, 5.0) * (1.0 - inside);
  skin = mix(skin, vec3(0.255, 0.165, 0.150), 0.55 * bare);

  vec3 N = normalize(turned * n);
  vec3 color = byDay(vPos, N, V, skin, mix(mix(0.66, 0.42, wet), 0.26, bare), mix(mix(0.022, 0.034, wet), 0.05, bare), open) + skin * heartOn(vPos, N);
  // The fold over the open eye lies in its own shade.
  if (inside > 0.0) {
    vec3 lens = (cameraPosition - modelMatrix[3].xyz) * turned / sqrt(size2), here = (vPos - modelMatrix[3].xyz) * turned / sqrt(size2);
    vec3 eye = eyeAt(lens, normalize(here - lens), turned, (vUv.y - up) * uFrame.y, (down - vUv.y) * uFrame.y, min(x, 1.0 - x));
    color = mix(color, eye, inside);
  }

  vec4 air = airTo(vPos);
  // Its outline is as soft as it was painted (alpha to coverage); where it is whole the number says how far away it is.
  outColor = vec4(color * air.a + air.rgb, there >= 0.94 ? max(d, 1.0) : there);
}
`,tt=`// The sculpted picture on its relief, as every plate stands (plate.glsl).
#include "plate"
uniform vec4 uShoulders;   // u of the left and of the right one, their v, and how far both arms are turned in (radians)
out vec2 vUv;
out vec3 vPos;

// Both arms turn in the shoulder, until the fists meet over his head. Metres in the picture.
vec3 gathered(vec3 p) {
  float side = uv.x < 0.5 ? -1.0 : 1.0;
  vec2 from = vec2(uv.x - (side < 0.0 ? uShoulders.x : uShoulders.y), uShoulders.z - uv.y) * uFrame.xy;
  float out_ = side * from.x;
  // The upper arm goes with it little by little, all above the elbow wholly; the head between them stays.
  float with_ = max(smoothstep(0.0, 1.4, out_) * smoothstep(-1.0, -0.2, from.y), smoothstep(1.9, 2.6, from.y) * smoothstep(-1.02, -0.84, out_));
  float turn = side * uShoulders.w * with_;
  p.xy += vec2(cos(turn) * from.x - sin(turn) * from.y, sin(turn) * from.x + cos(turn) * from.y) - from;
  return p;
}

void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(gathered(onPlate(uv)), 1.0);
  vPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`,nt=[[.5058,.5058],[.5029,.5122],[.5,.5174],[.4971,.5214],[.4942,.5249],[.4896,.5278],[.485,.5307],[.4803,.5336],[.4757,.537],[.4716,.5405],[.4676,.5428],[.4645,.5451],[.4614,.5475],[.4586,.5497],[.456,.5515],[.4539,.5533],[.4525,.5549],[.4512,.556],[.4504,.5568],[.4501,.5573],[.4502,.5573],[.4509,.5567],[.4524,.5555],[.4544,.5537],[.4571,.5514],[.4608,.5484],[.4654,.5444],[.4708,.5393],[.4775,.5336],[.4852,.5282],[.494,.5221],[.5022,.5162],[.509,.509]],rt=[.4088,.711],it=[.47,1.58,-1.06,2.03],at=[.315,.715,.4],ot=.25,st={seed:.37,order:.1,size:1.7,parts:1},ct=class{plate;mesh;material;look=new d(0,0,0,1);inner=new u;water=new d;shoulders=new d(...at,0);takes={value:1};down=new t;constructor(e,t,n){this.plate=e;let i=e.group.children.find(e=>e instanceof c&&e.renderOrder===2);if(!i)throw Error(`The picture of the body has no surface.`);let a=x(t);this.material=new s({glslVersion:o,vertexShader:m(tt),fragmentShader:m(et,{seen:b,...t.pieces}),side:2,alphaToCoverage:!0,uniforms:{...i.material.uniforms,...L,...a,tMacro:{value:n},uSunLight:{value:new u},uHeart:a.uSunLight,uBall:{value:new d(...it)},uLids:{value:nt.map(([e,t])=>new r(e,t))},uCorners:{value:new r(...rt)},uLook:{value:this.look},uInner:{value:this.inner},uWater:{value:this.water},uShoulders:{value:this.shoulders},uTakes:this.takes,uIris:{value:new u(.17,.182,.192)},uWhite:{value:new u(.3,.285,.272)}}}),this.mesh=new c(i.geometry,this.material),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.renderOrder=1}follow(e,t,n,r){let{size:i,sunk:a,shown:o}=t.body;if(this.mesh.visible=o,!o)return;this.plate.live(e,.12+.5*t.voice),this.mesh.matrix.copy(t.frame).multiply(this.down.makeScale(i,i,i).setPosition(0,4.47*i-a,0)),this.mesh.matrixWorldNeedsUpdate=!0;let{open:s,aside:c,above:l,pupil:u}=T(st,e,t.opened,t.voice);this.look.set(s*1.05+.12*t.over,c*.35,l*.3,u),this.shoulders.w=ot*Math.min(1.1,t.beside),this.takes.value=(1-.35*Math.min(1,t.over))*(1-.62*Math.min(1,t.shut)),this.inner.copy(n),this.water.set(r??-99,1-Math.min(1,t.opened*.8),Math.min(1,t.over),+(r===null))}dispose(){this.material.dispose()}},lt={start:1.4,mouth:8.5,stair:21.4},R={half:1.15,high:2.45,length:7.6},z=-9.6,ut=function(e){let t=e.map((t,n)=>{let[r,i]=[e[Math.max(0,n-1)],e[Math.min(e.length-1,n+1)]];return(i[1]-r[1])/(i[0]-r[0])});return n=>{let r=0;for(;r<e.length-2&&n>e[r+1][0];)r++;let[[i,a],[o,s]]=[e[r],e[r+1]],c=o-i,l=w((n-i)/c),[u,d]=[l*l,l**3];return(2*d-3*u+1)*a+(d-2*u+l)*c*t[r]+(3*u-2*d)*s+(d-u)*c*t[r+1]}}([[-90,44],[-40,22],[-14,11],[-4,6.4],[2,4.3],[6,2.5],[8.2,1.42],[10,1.02],[13,.84],[16.5,.9],[19,1.3],[21.4,2.25],[23.6,2.5],[25.2,2.45],[27,2.1],[30,.9],[36,-4.6],[48,-13],[70,-25],[110,-48],[150,-76]]),B=e=>{let t=Math.max(0,e-21.7);return{x:-.3*Math.max(0,t-3.2)**1.35,y:-Math.min(6.4,.42*t)}},dt=-6.4;function en(e,t){let n=e*t,r=Math.floor(n),i=n-r;return(r+C(.5,1,i)*.86+.14*i)/t}function V(e,t,n=.09){let r=e.range(0,1e3),i=(e,t,n)=>{let i=Math.sin(e*127.1+t*311.7+n*74.7+r)*43758.5453;return i-Math.floor(i)};return(e,r)=>{let[a,o]=[e/t,r/t],[s,c]=[Math.floor(a),Math.floor(o)],[l,u,d]=[9,9,[0,0,0,0]];for(let e=s-1;e<=s+1;e++)for(let t=c-1;t<=c+1;t++){let[n,r]=[a-e-.12-.76*i(e,t,1),o-t-.12-.76*i(e,t,2)],s=Math.hypot(n,r*1.25);s<l?(u=l,[l,d]=[s,[e,t,n,r]]):s<u&&(u=s)}let[f,p,m,h]=d;return{out:i(f,p,3)*2-1+(i(f,p,4)-.5)*1.8*m+(i(f,p,5)-.5)*1.8*h,crack:1-C(0,n/t,u-l)}}}function tn(e,[t,n,r],i,a,o,{thick:s=.55,sides:c=40}={}){let[l,u]=[F(o,1.3),F(o,.34)],d=6+o.int(3),f=Array.from({length:d},(e,t)=>({at:(t+o.range(-.34,.34))/d*Math.PI*2,far:o.range(.8,1),slant:o.range(-.05,.36)})),p=Array.from({length:3},()=>{let e=o.range(0,Math.PI*2);return{x:Math.cos(e),z:Math.sin(e),falls:o.range(.1,.4),from:n*o.range(.84,1.04)}}),m=[.17+o.gauss()*.07,.1+o.gauss()*.07],h=[0];for(;h[h.length-1]<n*.97;)h.push(Math.min(n,h[h.length-1]+s*o.range(.22,1.9)));let g=h.slice(1).map((e,n)=>({from:h[n],to:e,out:o.range(-.045,.035),x:o.gauss()*.01*t,z:o.gauss()*.01*r,gone:f.map(()=>o.chance(.15)?o.range(.07,.24):o.range(0,.02))})),_=[];g.forEach(({from:e,to:t},n)=>{let[r,i]=[t-e,Math.min(.04,(t-e)*.16)],a=Math.max(1,Math.round(r/.17)),s=n===0?0:o.chance(.3)?.05:.016;_.push({y:e,layer:n,in_:s,seam:s>.04?.9:.3});for(let t=0;t<=a;t++)_.push({y:e+i+(r-2*i)*t/a,layer:n,in_:0,seam:0});_.push({y:t,layer:n,in_:.026,seam:.25})});let v=(e,{y:i,layer:a,in_:o})=>{let{out:s,x:c,z:d,gone:p}=g[a],[m,h]=[Math.cos(e),Math.sin(e)],_=2;f.forEach(({at:t,far:r,slant:a},o)=>{let c=Math.cos(e-t);c>.05&&(_=Math.min(_,(r-i/n*a+s-p[o])/c))}),_=Math.min(_,1.13-i/n*.22-.05*l(m*2,a,h*2));let[v,y]=[m*_*t*.5,h*_*r*.5],b=.075*l(v,i,y)+.034*u(v,i,y)-o;return[v+m*b+c,y+h*b+d]},y=(e,i)=>{let a=n;for(let t of p)a=Math.min(a,t.from-t.falls*(t.x*e+t.z*i));let o=.13*n*C(.45,1.05,2*Math.hypot(e/t,i/r))**2;return Math.max(.25*n,a-o)+.055*l(e,3,i)+.022*u(e,3,i)},b=e=>(.25-e/c)*Math.PI*2,x=Array.from({length:c},(e,t)=>_.find(e=>e.y>=y(...v(b(t),e)))?.y??n),S=e=>Math.min(x[e],Math.max(x[(e+1)%c],x[(e+c-1)%c])+.04,Math.max(x[(e+2)%c],x[(e+c-2)%c])+.16),w=Array.from({length:c},(e,t)=>{let[r,i]=[b(t),S(t)],[a,o]=[[0,0],1/0],s=_.map(e=>{if(o===1/0){let[t,n]=v(r,e);if(e.y<Math.min(i,y(t,n))&&e!==_[_.length-1])return a=[t,n],{at:[t,e.y,n],seam:e.seam};o=e.y}let t=1-.88*((e.y-o)/Math.max(.2,n-o))-.02,[s,c]=[a[0]*t,a[1]*t];return{at:[s,y(s,c),c],seam:0}}),[c,,l]=s[s.length-1].at;return[...s,{at:[c*.5,y(c*.5,l*.5),l*.5],seam:0},{at:[0,y(0,0),0],seam:0}]});e.sheet(c,_.length+1,a,(e,t,n)=>{let{at:[r,a,o],seam:s}=w[e%c][t];[n.x,n.y,n.z]=i(r,a+(m[0]*r+m[1]*o)*C(0,.4,a),o),n.joint=s})}function nn(e){let[t,n,r]=[F(e,5.5),F(e,1.7),F(e,.46)],[i,a]=[P(e,26),P(e,2.3)],[o,s]=[V(e,1.25,.13),V(e,.62,.09)],c=e=>ut(e)+.1*a(e,3)*C(4,9,e)+.05*r(e,0,7);return{at:(e,l)=>{let u=B(l),d=e-u.x,[f,p]=[o(e+.35*l,l),s(e-.2*l,l)],m=u.y+.014*n(e*1.4,0,l*1.4)+.008*r(e,2,l)+.012*p.out-.03*p.crack,h=Math.abs(d)-(d<0?.72+.1*a(l,9):.5),g;if(h<=0)return m;if(d<0){let i=S(1.28,.62,C(9,19.5,l))*(1.15*C(0,1.5,h)+1.35*C(1.2,3.8,h)+1.7*C(4,13,h))+.09*Math.max(0,h-12)+(.42*t(e,0,l)+.17*n(e,0,l))*C(0,1.6,h),a=.05*l-.22*e;g=S(i,en(i-a,2.6)+a,.72*C(.05,.6,h)*(1-C(5,9,h)))+(.03*r(e,0,l)+.17*f.out+.075*p.out-.13*f.crack-.05*p.crack)*C(0,.5,h)}else{let t=-.34*Math.min(1.2,h/Math.max(.2,c(l)-u.x-.5))**1.7+(.1*n(e,1,l)+.035*r(e,1,l))*C(0,.35,h);g=S(t,en(t+.1*l,4.2)-.1*l,.5*C(0,.3,h))+(.075*f.out+.05*p.out-.08*f.crack-.05*p.crack)*C(0,.35,h)}let _=dt+.7*i(e,l)+.1*Math.max(0,-e-26)+.02*Math.max(0,l-60);g=S(g,_,C(22.2,37,l+.1*Math.max(0,-e-3)));let v=S(2.6,.95,C(21,22.5,l))*h**1.1;return m+w(g-m,-v,v)},rim:c}}var rn=[0,.1,.21,.33,.46,.6,.75,.9,1.05,1.2,1.36,1.53,1.71,1.9,2.1,2.32,2.57,2.86,3.2,3.6,4.1,4.7,5.5,6.6,8.2,10.6,14,19,26,36,50],an=[1,.88,.77,.67,.58,.5,.425,.36,.302,.25,.205,.166,.132,.103,.079,.058,.041,.027,.016,.007];function on(e,t){let n=[];for(let r=e;r<t;)n.push(r),r+=.125+.085*Math.max(0,7-r,r-24.5);return[...n,t]}function sn(e,t,n){let[r,i,a,o]=[F(n,14),F(n,4.6),F(n,1.5),F(n,.42)],s=Array.from({length:64},()=>n.next()),[c,l]=[V(n,2.3,.22),V(n,.85,.12)],u=on(-90,150);e.sheet(u.length-1,an.length+rn.length-1,{tone:[.5,.5,.5],number:n.next()},(e,n,d)=>{let f=u[e],p=t.rim(f);if(n>=an.length){let e=p-rn[n-an.length];[d.x,d.y,d.z]=[e,t.at(e,f),-f];return}let m=t.at(p,f),h=an[n]*(m-z+1.6),g=m-h,_=(t.rim(f+.6)-t.rim(f-.6))/1.2,v=Math.hypot(1,_),y=(g+.16*f+.9*i(0,g*.4,f)+40)*1.15,[b,x]=[Math.floor(y),y-Math.floor(y)],S=(.12+.44*s[b%s.length])*Math.min(1,x/.16)*(1-.55*x),w=1.15*r(p,g*.3,f)+.55*i(p,g*.5,f)+.2*a(p,g,f)+.06*o(p,g,f),[T,E]=[c(f+.25*g,g*.8+.12*f),l(f-.2*g,g)],D=.34*T.out+.11*E.out-.24*T.crack-.08*E.crack,O=h*.3+(.75*w+S)*C(0,1.6,h)+(D+.05*o(p,g,f))*C(0,.5,h);[d.x,d.y,d.z]=[p+O/v,g,-f+O*_/v],d.joint=Math.max(.5*Math.max(0,1-x/.1),.8*T.crack,.5*E.crack)*C(.1,.6,h)})}function cn(e,t,n){let[r,i]=[Math.cos(e),Math.max(0,Math.sin(e))],a=1.2+.1*n(t,1),o=2.55+.2*n(t,5);return[Math.sign(r)*Math.abs(r)**.55*a-.26*i**3,o*i**.82-.06]}var ln=[15,11.5,9,7.2,5.9,4.9,4.1,3.45,2.9,2.45,2.05,1.7,1.4,1.14,.92,.72,.55,.4,.27,.16,.07],un=[0,.1,.24,.42,.65,.92,1.22,1.55,1.9,2.3,2.7,3.15,3.6,4.1,4.6,5.15,5.7,6.3,6.9,7.5,8,8.3];function dn(e,t){let[n,r,i]=[F(t,3.4),F(t,1.15),F(t,.36)],a=P(t,6),[o,s]=[V(t,1.5,.16),V(t,.6,.08)],c=(e,t)=>a(e,t*7),l=Array.from({length:40},()=>t.next()),u=(e,t,a)=>{let c=(t+.2*e-.1*a+.5*n(e,t*.4,a)+20)*2.1,[u,d]=[Math.floor(c),c-Math.floor(c)],f=(.03+.12*l[u%l.length])*Math.min(1,d/.14)*(1-.5*d),[p,m]=[o(a-.8*e,t+.25*a),s(a+.7*e,t-.2*a)];return[f+(.15*p.out+.06*m.out-.14*p.crack-.05*m.crack)+.18*n(e,t,a)+.07*r(e,t,a)+.025*i(e,t,a),Math.max(1-d/.12,1.4*p.crack,.9*m.crack,0)]};e.sheet(ln.length+un.length,58,{tone:[.5,.5,.5],number:t.next()},(e,t,n)=>{let r=t/58*Math.PI,[i,a]=[Math.cos(r),Math.sin(r)];if(e>=ln.length){let t=un[Math.min(e-ln.length,un.length-1)],o=R.length-t,[s,l]=cn(r,o,c),[d,f]=u(s,l,o),p=.05+.6*C(1.9,2.4,l),m=Math.max(-.3,Math.min(p,d*.8))*C(0,.3,t),h=e-ln.length>=un.length?0:1-.45*C(7.6,8.3,t);[n.x,n.y,n.z]=[(s-m*i)*h,S(1.1,l-m*a,h),-o],n.joint=.5*f;return}let o=ln[e],[s,l]=cn(r,R.length,c),d=Math.max(0,i),f=s+o*i*(i>0?.5:.95),p=l+3.3*(1-Math.exp(-o/2.3))*a*(1-.35*d)-.95*o*d**2,m=R.length+.14+.36*C(0,.6,o)-.055*Math.max(0,o-.5)**1.75-.42*o*d,[h,g]=u(f,p,m),_=Math.max(h,-.12-.3*C(1.2,3,o))*C(0,.35,o),v=C(1.5,6,o);[n.x,n.y,n.z]=[f+_*i*v,p+_*a*v,-(m+_*(1-.6*v))],n.joint=.5*g})}var er=[{x:-2.16,s:22.9,size:[2.3,3.45,2.2],yaw:.35,tip:.07,fine:60,sunk:1},{x:1.74,s:22.7,size:[1.65,2.65,2.2],yaw:-.3,tip:-.07,fine:54,sunk:.95},{x:-4.1,s:24,size:[2.6,2.3,2.4],yaw:1.1,tip:-.08,fine:40},{x:-3.5,s:20.9,size:[1.5,1.5,1.4],yaw:.6,tip:.1,fine:24},{x:1.62,s:20.7,size:[.8,.55,1],yaw:.9,tip:-.1,fine:18},{x:-1.72,s:20.6,size:[.8,.58,.9],yaw:2.1,tip:.1,fine:18}],tr=({size:e,sunk:t=.16+.05*e[1]})=>t;function nr(e,t,n){let r=r=>{let{x:i,s:a,size:o,yaw:s,tip:c,fine:l}=r;tn(e,o,ce([i,t.at(Math.min(i,t.rim(a)-.05),a)-tr(r),-a],s,c),ie(n,.06),n,{thick:Math.min(.62,.55*o[1]),sides:l})};for(let e of er)r(e);for(let e=0;e<17;e++){let e=n.range(8.6,20.5),t=-n.range(1.25,4.6),i=n.range(.22,.72);r({x:t,s:e,size:[i*n.range(1.1,1.7),i*n.range(.6,.95),i*n.range(.9,1.4)],yaw:n.range(0,6.28),tip:n.gauss()*.16,fine:i>.45?18:13})}for(let t=0;t<17;t++){let r=21.98+t*.47,[{x:i},{y:a},o]=[B(r),B(r-.24),B(r+.2).x-B(r-.2).x];ae(e,[n.range(1.25,1.6),.28,n.range(.52,.6)],ce([i+n.gauss()*.05,a-(t===0?.2:.13)+n.gauss()*.012,-r],Math.atan2(-o,.4)+n.gauss()*.06,0),ie(n,.09),n,{breaks:3,lean:.02,worn:.14})}}function rr(e,t,n){let r=Array.from({length:11},()=>n.range(8.4,19));for(let i=0;i<150;i++){let i=n.pick(r)+n.gauss()*.34,a=t.rim(i)-Math.abs(n.gauss())*.26;if(a<.62)continue;let o=.03,s=t.at(a,i),[c,l]=[(t.at(a+o,i)-t.at(a-o,i))/(2*o),(t.at(a,i+o)-t.at(a,i-o))/(2*o)],u=n.range(.014,.034),d=u*n.range(.55,.85),[f,p]=[n.gauss()*.15*u,n.gauss()*.15*u],m=n.range(.9,1.35);e.sheet(9,3,{tone:[.78*m,.77*m,.62*m],number:n.next()},(e,t,n)=>{let r=-e/9*Math.PI*2,o=u*[1.06,.72,.26,0][t]*(1+.05*(e%9%2)),[m,h]=[Math.cos(r)*o+f*t,Math.sin(r)*o+p*t];[n.x,n.y,n.z]=[a+m,s+m*c-h*l+d*[-.25,.42,.9,1][t],-i+h],n.joint=0})}}var ir=[[.176,.148,.1],[.214,.184,.13],[.142,.128,.088],[.152,.12,.078]];function ar(e,t){let n=[],r=(r,i,a,o)=>{let s=t.pick(ir);for(let c=0;c<o;c++){let o=t.range(.7,1.2),[c,l]=[r+t.gauss()*.07*a,i+t.gauss()*.07*a];n.push({kind:t.chance(.7)?`marram`:`grass`,root:[c,e.at(c,l)-.03,-l],yaw:t.chance(.6)?1.3+t.gauss()*.7:t.range(0,6.28),lift:t.range(.95,1.5),bend:t.range(.3,1.1),length:a*t.range(.7,1.25),width:a*t.range(.38,.62),loose:1,colour:[s[0]*o,s[1]*o,s[2]*o],open:.8})}};for(let n=0;n<190;n++){let n=t.range(8,24.5),i=.95+5.2*t.next()**1.7,a=-i;n>20.5&&Math.abs(a-B(n).x)<1.15||Math.abs(e.at(a+.12,n)-e.at(a-.12,n))>.2&&t.chance(.85)||r(a,n,t.range(.24,.62)*(i<1.3?.55:1),6+t.int(6))}for(let n=0;n<26;n++){let n=t.range(9,20.6),i=e.rim(n)-t.range(.03,.16);i>.72&&r(i,n,t.range(.1,.2),3+t.int(3))}return n}function or({at:e,rim:t}){let[n,r,i,a,o]=[.16,-9,-1,80,206],s=new Float32Array(a*o).fill(NaN),c=(t,o)=>{let c=o*a+t;return Number.isNaN(s[c])?s[c]=e(r+t*n,i+o*n):s[c]},[l,u]=[.1,-95],d=new Float32Array(2520).fill(NaN),f=e=>Number.isNaN(d[e])?d[e]=t(u+e*l):d[e];return{at(t,s){let[l,u]=[(t-r)/n,(s-i)/n],[d,f]=[Math.floor(l),Math.floor(u)];return d<0||f<0||d>a-2||f>o-2?e(t,s):S(S(c(d,f),c(d+1,f),l-d),S(c(d,f+1),c(d+1,f+1),l-d),u-f)},rim(e){let n=(e-u)/l,r=Math.floor(n);return r<0||r>d.length-2?t(e):S(f(r),f(r+1),n-r)}}}function sr(e){let t=nn(e.fork(`ground`)),[n,r,i]=Array.from({length:3},()=>new M);sn(n,t,e.fork(`land`)),dn(r,e.fork(`hole`)),nr(i,t,e.fork(`stones`)),rr(i,t,e.fork(`limpets`));let a=or(t),o=(e,t)=>Math.min(R.half+.12-Math.abs(e+.2*C(1,2.4,t)),R.high+.05-t,t+.02),s=(e,t,n)=>{let r=-n,i=e-a.rim(r),o=i>0?Math.hypot(i,Math.max(0,t))*.8:(t-a.at(e,r))*.85;for(let n of er){let{x:i,s:a,size:s}=n,[c,l,u]=[(e-i)/(s[0]*.31),Math.max(0,t)/((s[1]-tr(n))*.55),(r-a)/(s[2]*.31)];o=Math.min(o,(Math.hypot(c,l,u)-1)*Math.min(s[0],s[2])*.31)}return o};return{ground:t,land:n.finish((e,t,n)=>-n<R.length-.1&&Math.abs(e)<1.6&&t<3?o(e,t):s(e,t,n)),hole:r.finish((e,t,n)=>-n<R.length&&Math.abs(e)<1.6&&t<2.95&&!(-n>R.length-.5&&e>1.25-.5*C(1.5,2.6,t))?o(e,t):1.4),stones:i.finish(s),growing:ar(t,e.fork(`grass`)),triangles:n.triangleCount+r.triangleCount+i.triangleCount}}var H={rock:0,wood:.5,trunk:1},cr=[[5.4,13.6,2.6,.9,1.9],[6.9,11.2,1.5,.5,1.3],[4.4,18.4,1.7,.6,1.5],[10.5,7.5,3.2,1.7,2.4],[13.2,9.4,1.7,.6,1.4],[16.5,2,4.2,2.3,3],[22,-9,5,2.8,3.6],[6.4,25.5,1.4,.5,1.2]];function lr(e,t){return cr.map(([n,r,i,a,o])=>(tn(e,[i,a+1.5,o],ce([n,z-1.2,-r],t.range(0,6.28),t.gauss()*.1),ie(t,.05),t,{thick:.8,sides:24}),[n,-r,Math.max(i,o)*.5]))}function ur(e,{line:t,high:n,columns:r,kind:i,slope:a,rough:o},s){let c=N(t.map(([e,t])=>[e,0,t]),10),[l,u,d]=[F(s,40*o),F(s,9*o),F(s,3.2)],f=[0,.16,.34,.55,.76,.92,1];e.sheet(r,f.length-1,{tone:[.5,.5,.5],number:s.next()},(e,t,s)=>{let p=e/r*(c.length-1),m=Math.min(c.length-2,Math.floor(p)),[h,g]=[S(c[m][0],c[m+1][0],p-m),S(c[m][2],c[m+1][2],p-m)],_=Math.hypot(h,g),v=n(e/r)+(i===H.wood?.9*d(h,0,g)+.8*u(h,0,g):1.6*u(h,0,g)*C(0,5,n(e/r)-z)),y=f[t],b=S(z-1,v,y),x=a*(1-y)**1.3*(v-z)+o*(2.6*l(h,b*.6,g)+1*u(h,b,g))*(1-y**4);[s.x,s.y,s.z]=[h*(1-x/_),b,g*(1-x/_)],s.joint=i})}function dr(e,t,n){let r=[],i=[];for(let e=0;e<400&&i.length<17;e++){let e=n.range(29,66),r=-n.range(5.5,8+.42*(e-20));r>t.rim(e)-4||i.some(([t,n])=>Math.hypot(t-r,n-e)<3.1)||i.push([r,e])}for(let[a,o]of i){let[i,s,c]=[n.range(9.5,13.5),n.range(.13,.21),n.range(0,6.28)],l=t.at(a,o)-.2,u=n.range(.05,.16),d=e=>[a-u*e**1.35*.62+.16*Math.sin(e*.6+c),-o+.12*Math.sin(e*.45+c*2)];e.sheet(6,7,{tone:[.5,.5,.5],number:n.next()},(e,t,n)=>{let r=t/7*i,a=-e/6*Math.PI*2,[o,c]=d(r),u=s*(1-r/i*.72)+.1*Math.exp(-r/.4);[n.x,n.y,n.z]=[o+Math.cos(a)*u,l+r,c+Math.sin(a)*u],n.joint=H.trunk});for(let t=0;t<8;t++){let a=(t+n.next()*.8)/8,o=i*(.6+.38*a),[s,c]=d(o),u=t*2.4+n.gauss()*.35,f=1-.42*Math.cos(u),p=n.range(1,1.9)*f*(1.15-.75*a),[m,h,g]=[s+Math.cos(u)*p,l+o+p*n.range(.15,.5),c+Math.sin(u)*p];e.sheet(3,2,{tone:[.5,.5,.5],number:n.next()},(e,t,n)=>{let[r,i,a]=[t/2,-e/3*Math.PI*2,.045*(1-.35*t)];[n.x,n.y,n.z]=[S(s,m,r)-Math.sin(u)*Math.cos(i)*a,S(l+o,h,r**.8)+Math.sin(i)*a,S(c,g,r)+Math.cos(u)*Math.cos(i)*a],n.joint=H.trunk});for(let e=0;e<6;e++){let t=n.range(.75,1.35)*(1.1-.35*a),i=Math.max(.45,1+n.gauss()*.3);r.push({kind:`pine`,root:[m+n.gauss()*.22,h+n.gauss()*.1,g+n.gauss()*.22],yaw:e/6*Math.PI*2+n.gauss()*.4,lift:n.range(.1,.75),bend:n.range(.2,.7),roll:n.gauss()*.4,length:t,width:t*n.range(.62,.85),loose:.03,colour:[.026*i,.036*i,.022*i]})}}}return r}var ei=[[-150,-190],[-70,-232],[-10,-236],[26,-226],[44,-222],[55,-219]],ti=[[60,-216,9,1.9],[69,-219,6,1],[52,-205,7,1.2]];function ni(e,t){let[n,r]=[new M,new M],i=lr(r,t.fork(`skerries`));ur(n,{line:ei,columns:90,kind:H.rock,slope:.9,rough:1,high:e=>z+19*(1-C(.1,.62,e))+7.5*(1-C(.7,1,e))-1.4*C(.94,1,e)},t.fork(`headland`));for(let[e,r,i,a]of ti)ur(n,{line:[[e-i,r-2],[e,r],[e+i,r-3]],columns:12,kind:H.rock,slope:.8,rough:.4,high:e=>z-.6+(a+.6)*Math.sin(Math.PI*e)**.7},t.fork(`reef ${e}`));let a=e=>(z+2.4)*C(.8,1,e)**1.4;ur(n,{line:[[-160,40],[-124,-40],[-92,-84],[-70,-106],[-55,-118]],columns:230,kind:H.wood,slope:.1,rough:.5,high:e=>(6-3.2*C(.5,.9,e))*(1-C(.8,1,e))+a(e)},t.fork(`wood`)),ur(n,{line:[[-90,30],[-72,-30],[-50,-64],[-34,-80]],columns:190,kind:H.wood,slope:.1,rough:.5,high:e=>(4.4-3.4*C(.5,.9,e))*(1-C(.8,1,e))+a(e)},t.fork(`nearer wood`));let o=dr(n,e,t.fork(`pines`));return{far:n.finish(()=>2),skerries:r.finish((e,t)=>.5+Math.max(0,t-z)*.8),crowns:o,feet:i,triangles:n.triangleCount+r.triangleCount}}var ri=`// The dusk over the sea: one low ceiling of cloud that lies in long flat banks toward the edge of
// the world. The sky asks for it, and the water that mirrors it. TAP asks the picture of the
// clouds: whoever includes this says how.
uniform sampler2D tClouds;
uniform vec3 uHeavy;      // where the cloud is thick
uniform vec3 uThin;       // where it is thin
uniform vec3 uGap;        // where hardly any is left
uniform vec3 uFoot;       // the air over the edge of the sea
uniform vec4 uLast;       // where the last light is (a way along the ground, one metre long), how narrow it is, how strong
uniform float uDrift;     // how far the clouds have gone, in pictures
uniform vec3 uOver;       // his own light on the cloud: the way there, one metre long
uniform vec4 uEmber;      // its colour, and how far it reaches

vec3 footOf(vec3 ray) {
  float toward = max(dot(ray.xz, uLast.xy) * inversesqrt(dot(ray.xz, ray.xz) + 1e-6), 0.0);
  return uFoot * (1.0 + uLast.w * pow(toward, uLast.z) * vec3(1.06, 1.0, 0.90));
}

vec3 duskAt(vec3 ray) {
  float up = max(ray.y, 0.0);
  vec2 p = ray.xz / (up + 0.115), wind = vec2(uDrift, uDrift * 0.37);
  vec4 vast = TAP(p * 0.048 + wind + 0.13), large = TAP(p * 0.128 + wind * 1.7 + 0.31), small = TAP(p * 0.36 + wind * 2.6 + 0.57);
  float thick = clamp(0.5 + (vast.r - 0.5) * 1.75 + (large.r - 0.5) * 0.95 + (small.r - 0.5) * 0.34, 0.0, 1.0);
  vec2 swells = (vast.gb - 0.5) * 1.0 + (large.gb - 0.5) * 0.8 + (small.gb - 0.5) * 0.4;
  float torn = smoothstep(0.52, 0.76, large.a * 0.6 + small.a * 0.4) * smoothstep(0.34, 0.62, vast.a);
  // Every bank is a little paler on the side of the last light.
  float lit = dot(swells, uLast.xy);
  vec3 cloud = mix(uThin, uHeavy, smoothstep(0.30, 0.84, thick + 0.25 * torn + 0.55 * lit));
  cloud = mix(cloud, uGap, 0.85 * smoothstep(0.44, 0.18, thick + 0.16 * lit));
  if (uEmber.r > 0.0) {
    float off = 1.0 - dot(ray, uOver);
    cloud += uEmber.rgb * (exp(-off * uEmber.w) * (0.55 + 0.9 * thick));
  }
  // Out there it rains, and nothing has an edge.
  return mix(footOf(ray), cloud, smoothstep(0.01, 0.25, up + 0.07 * (vast.a - 0.5) + 0.035 * (large.a - 0.5)));
}

// The sea where it ends: hardly darker than the air over it, and bluer.
vec3 waterFar(vec3 ray) {
  return footOf(ray) * vec3(0.42, 0.50, 0.58);
}
`,ii=`// Land on the other side of the water, the tops of the wood, and the trunks before it: hardly more
// than outlines.
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
in vec2 vStone;           // y: 0 rock, 0.5 the tops of trees, 1 a trunk
uniform sampler2D tMacro;
layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec4 slow = texture(tMacro, vec2(vPos.x + vPos.z, vPos.y * 2.0) * 0.021), quick = texture(tMacro, vec2(vPos.x - vPos.z, vPos.y * 1.6) * 0.13);
  vec3 albedo;
  float open = 1.0;
  if (vStone.y < 0.25) {
    albedo = mix(vec3(0.024, 0.024, 0.026), vec3(0.082, 0.078, 0.074), smoothstep(0.32, 0.70, quick.g * 0.5 + slow.r * 0.5));
    // Grass on top of the higher parts, and a black line where the water comes.
    albedo = mix(albedo, vec3(0.034, 0.032, 0.018), smoothstep(0.35, 0.75, N.y) * smoothstep(-6.5, -3.0, vPos.y));
    albedo *= mix(0.35, 1.0, smoothstep(-9.4, -8.0, vPos.y));
  } else if (vStone.y < 0.75) {
    albedo = vec3(0.022, 0.029, 0.018) * (0.5 + quick.r);
    open = 0.35 + 0.65 * smoothstep(-3.0, 5.0, vPos.y + 3.0 * (quick.b - 0.5));
  } else {
    albedo = vec3(0.060, 0.044, 0.034) * (0.5 + quick.a);
  }
  outColor = throughAir(albedo * dayOn(vPos, N, open), d);
}
`,ai=`// The dark rock above the sea: wet through, black in its cracks, with flat pale lichen on whatever
// looks at the sky, a yellow crust lower down, and grit where people went.
#include "seen"
#include "stone"
uniform float uTime;
uniform vec3 uGrit;
uniform vec4 uSoles[8];    // where something stands: xz, radius, how firmly
layout(location = 0) out vec4 outColor;

vec3 number3(vec2 p) {
  return fract(sin(vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)))) * 43758.5453);
}

void main() {
  vec4 tint = clamp(vTint, 0.0, 1.0);
  vec3 N = normalize(vNormal), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  Skin skin = laidFromThreeSides(vPos, N);
  // Metres on the face, whichever way it looks.
  vec3 side = abs(N);
  vec2 at = side.y > 0.55 ? vPos.xz : side.x > side.z ? vPos.zy + vec2(0.0, 0.3 * vPos.x) : vPos.xy + vec2(0.0, 0.3 * vPos.z);
  vec4 slow = texture(tMacro, at * 0.11 + 0.17), quick = texture(tMacro, at * 0.43 + 0.53), fine = texture(tMacro, at * 2.1 + 0.71), finer = texture(tMacro, at * 7.3 + 0.29);
  // The hole is a box for the light, and on the right the outside of the rock runs back through that box:
  // whatever faces outward there is lit as if it stood a little farther off. The floor of the hole is no part of it.
  vec3 P = vPos;
  bool out_ = N.x - 0.5 * N.z > 0.1 && P.z < uMouth.z + 3.0;
  if (out_ && (abs(P.y) > 0.3 ? P.x > 0.9 : P.x > 1.2 && N.y < 0.7)) P.x = max(P.x, uMouth.x + 0.71);
  bool within = inPassage(P);

  // The rock itself: dark brown and grey in layers.
  float layer = texture(tMacro, vec2(at.x * 0.05, vPos.y * 0.9 + 0.13 * vPos.z + 0.3 * slow.b)).r;
  vec3 albedo = mix(vec3(0.026, 0.025, 0.026), vec3(0.100, 0.091, 0.082), smoothstep(0.26, 0.80, 0.50 * skin.height + 0.28 * layer + 0.30 * quick.g));
  albedo = mix(albedo, albedo * vec3(1.35, 1.02, 0.74), smoothstep(0.46, 0.64, quick.r));
  albedo *= tint.rgb * 2.0 * (0.62 + 0.76 * fine.a) * (0.80 + 0.40 * finer.g);
  albedo *= mix(1.0, 0.42, smoothstep(0.25, 0.9, vStone.y + 0.3 * (0.6 - skin.height)));

  float up = smoothstep(0.05, 0.75, N.y);
  float spray = smoothstep(-5.0, -8.6, vPos.y);           // nothing lives where the sea beats
  // Grey lichen, in flat patches with torn edges; a yellow one between them.
  float torn = 0.34 * (fine.g - 0.5) + 0.26 * (finer.b - 0.5) + 0.16 * (skin.height - 0.5);
  // Where people go nothing holds on: along the path, and down the steps behind the two rocks (shore.ts knows the same way).
  float steps = smoothstep(21.2, 22.0, -vPos.z) * smoothstep(1.15, 0.55, abs(vPos.x + 0.30 * pow(max(-vPos.z - 24.9, 0.0), 1.35)) + 0.25 * (quick.r - 0.5)) * smoothstep(0.35, 0.7, N.y);
  float bare = max(smoothstep(0.95, 0.45, abs(vPos.x)) * smoothstep(0.35, 0.1, abs(vPos.y)), 2.0 * steps);
  float dry = (1.0 - spray) * (within ? 0.0 : 1.0) * (1.0 - 0.9 * smoothstep(0.2, 0.6, vStone.y));
  float likes = quick.b * 0.55 + slow.r * 0.45 + torn + 0.04 * up - 0.10 * bare;
  float pale = smoothstep(0.630, 0.672, likes) * mix(0.15, 1.0, up) * dry;
  float crust = smoothstep(0.640, 0.70, quick.a * 0.5 + slow.g * 0.5 - torn - 0.08 * bare) * dry * (1.0 - pale);
  albedo = mix(albedo, vec3(0.146, 0.145, 0.140) * (0.50 + 1.0 * finer.r) * (0.75 + 0.5 * skin.height), pale * 0.80);
  albedo = mix(albedo, mix(vec3(0.112, 0.102, 0.050), vec3(0.165, 0.122, 0.036), finer.a) * (0.4 + 1.1 * fine.b), crust * 0.55);
  // Weed, black and slippery, down where the water comes.
  albedo = mix(albedo, vec3(0.012, 0.014, 0.008), smoothstep(-7.9, -8.9, vPos.y + 1.2 * (quick.g - 0.5)) * 0.85);

  // The way: grit and sand in every hollow, and its high places worn smooth.
  float walked = smoothstep(0.86, 0.34, abs(vPos.x) + 0.42 * (quick.r - 0.5) + 0.22 * (fine.r - 0.5)) * smoothstep(0.30, 0.06, abs(vPos.y)) * smoothstep(0.6, 0.85, N.y);
  walked = max(walked, steps);
  float sand = walked * smoothstep(0.62, 0.30, skin.height + 0.35 * (slow.a - 0.5));
  albedo = mix(albedo, uGrit * (0.55 + 0.5 * finer.r + 0.45 * number3(floor(at * 230.0)).x), sand);
  skin.normal = normalize(mix(skin.normal, N, 0.35 * sand));

  // Everything is wet. Water stands in the low places of the way.
  float wet = (0.55 + 0.45 * smoothstep(0.36, 0.60, slow.b * 0.5 + quick.g * 0.5)) * (1.0 - 0.55 * pale) * (1.0 - 0.35 * sand);
  float pool = walked * smoothstep(0.47, 0.40, skin.height * 0.5 + slow.g * 0.5) * smoothstep(0.90, 0.97, N.y);
  albedo *= mix(1.0, 0.62, wet);
  float open = tint.a * skin.open;
  if (vPos.z < -17.5) {
    for (int i = 0; i < 8; i++) {
      if (uSoles[i].w <= 0.0) continue;
      vec2 to = vPos.xz - uSoles[i].xy;
      float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
      open *= 1.0 - uSoles[i].w * (0.72 * exp(-r2 * 1.6) + 0.30 * exp(-r2 * 0.16));
    }
  }

  skin.normal = normalize(mix(skin.normal, N, pool));
  float rough = mix(mix(0.62, 0.23, wet), 0.05, pool);
  vec3 color = byDay(P, skin.normal, V, albedo * (1.0 - 0.6 * pool), rough, 0.035, open);
  // Here and there a wet grain catches the sky, and lets it go again as one moves.
  if (d < 9.0) {
    vec2 grain = at * 61.0;
    vec3 own = number3(floor(grain));
    vec3 leans = normalize(skin.normal + (own - 0.5) * 1.7);
    float spark = step(0.955, own.z) * smoothstep(0.20, 0.05, length(fract(grain) - 0.25 - 0.5 * own.xy)) * smoothstep(0.62, 0.97, reflect(-V, leans).y);
    color += (within ? uMouthLight * 0.05 : uSky) * (0.13 * spark * wet * (1.0 - pale) * open * smoothstep(9.0, 3.0, d));
  }
  outColor = throughAir(color, d);
}
`,oi=`// Heavy water at dusk: nearly black where one looks down into it, the sky's colour far out, and
// on it a net of old foam, thick where something stands in it.
#include "seen"
#define TAP(uv) textureLod(tClouds, uv, 3.0)
#include "dusk"
#include "swell"
#define WAKES 8
uniform sampler2D tWater;     // rg how the small waves lean, b the net of foam, a the fine foam
uniform sampler2D tMacro;
uniform vec4 uWake[WAKES];    // what stands in it: x, z, how wide, how white
uniform vec3 uDeep;           // what the water itself gives back
uniform vec4 uAir;
uniform vec4 uHim;            // where he is in it: x, z; how strongly he shines up through it; how loudly he speaks
uniform vec3 uShine;          // the colour of that light once it has come through the water
in vec3 vPos;
in float vSurf;
layout(location = 0) out vec4 outColor;

void main() {
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec2 p = vPos.xz, across = fwidth(p);
  float spot = max(across.x, across.y);      // so many metres of water are one point of the picture
  vec3 big = swell(p, spot * 2.5);

  // Small waves ride on the great ones, and the wind drives them.
  vec2 q = p + big.yz * 1.6;
  vec4 one = texture(tWater, q / 7.3 + uTime * vec2(-0.034, 0.052)), two = texture(tWater, vec2(q.y, -q.x) / 2.9 + uTime * vec2(0.075, 0.041));
  vec2 lean = big.yz + (one.rg - 0.5) * 0.66 + vec2(0.5 - two.g, two.r - 0.5) * 0.40;
  // His voice goes out over the water in rings.
  vec2 from = p - uHim.xy;
  float away = length(from) + 1e-3;
  float rings = 0.0;
  if (uHim.w > 0.0) {
    float runs = away * 2.0 - uTime * 6.0, fades = smoothstep(1.5, 4.0, away) * exp(-away * 0.075);
    lean += from / away * (uHim.w * 0.34 * sin(runs) * fades);
    rings = uHim.w * smoothstep(0.35, 1.0, sin(runs + 1.2)) * fades;
  }
  vec3 N = normalize(vec3(-lean.x, 1.0, -lean.y));
  vec4 slow = texture(tMacro, p * 0.0115 + uTime * 0.0009);

  // The net: it hangs on whatever stands in the water, and old streaks of it lie along the crests.
  vec4 net = texture(tWater, q / 6.1 + uTime * vec2(-0.004, 0.006)), fine = texture(tWater, q / 2.3 + 0.37 + uTime * vec2(-0.006, 0.010));
  float wash = sin(uTime * 0.83 + dot(p, vec2(0.41, 0.27)) + 5.0 * slow.g);
  float white = vSurf * (0.80 + 0.22 * wash);
  for (int i = 0; i < WAKES; i++) {
    if (uWake[i].w <= 0.0) continue;
    float r = distance(q, uWake[i].xy);
    white = max(white, uWake[i].w * smoothstep(uWake[i].z * 1.35 + 1.5, uWake[i].z * 0.62, r + 0.35 * wash));
  }
  vec2 streak = vec2(dot(q, vec2(0.86, 0.51)) * 0.030, dot(q, vec2(-0.51, 0.86)) * 0.098 + uTime * 0.0035);
  float old = smoothstep(0.585, 0.74, texture(tMacro, streak).g + 0.22 * (slow.r - 0.5) + 0.07 * big.x);
  white = max(white, 0.42 * old);
  // Far out one crest in a hundred breaks.
  white = max(white, 0.62 * smoothstep(0.66, 0.76, texture(tMacro, vec2(dot(p, vec2(0.8, 0.6)) * 0.031, dot(p, vec2(-0.6, 0.8)) * 0.070 + uTime * 0.012)).b + 0.20 * (slow.a - 0.5)) * smoothstep(40.0, 90.0, d));
  white = max(white, 0.95 * rings);              // and each carries a thread of foam with it
  float melts = smoothstep(0.20, 1.1, spot);      // far off the threads run together
  // Lace: threads with clear water between them. The whiter it is, the more of them one sees, and between them it turns milky.
  float lace = mix(max(net.b, 0.80 * fine.b), 0.60, melts), above = mix(1.03, 0.47, white);
  float foam = smoothstep(above, above + mix(0.20, 0.62, melts), lace + 0.16 * (fine.a - 0.5));
  foam = clamp(foam * (0.34 + 0.95 * net.a) + 0.14 * white * white * white * fine.a, 0.0, 1.0);

  // Deep water, and where a crest is thin a little of the sky comes through it.
  vec3 light = dayOn(vPos, N, 1.0);
  vec3 color = uDeep * light * (1.0 + 1.5 * smoothstep(0.35, 1.2, big.x) + 2.2 * white);

  // Before he comes one sees his light far down in it, broken by every wave that goes over it.
  if (uHim.z > 0.0) {
    float r2 = dot(q + lean * 2.6 - uHim.xy, q + lean * 2.6 - uHim.xy);
    float rays = 0.45 + 1.9 * net.b * net.b + 0.55 * fine.b;
    color += uShine * (uHim.z * (exp(-r2 / 24.0) * rays + 0.13 * exp(-r2 / 150.0) * (0.6 + 0.8 * net.b)));
  }

  // It mirrors the sky; but far out one sees many waves at once, and none of them lies flat.
  float many = smoothstep(0.02, 1.0, spot);
  float mirrors = 0.02 + 0.98 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y) + mix(0.05, 0.26, many);
  color += duskAt(normalize(R)) * (mirrors * mix(1.0, 0.62, many));

  // His light runs over it, broken into pieces.
  if (uSunLight.g > 0.0) {
    vec3 toSun = uSun.xyz - vPos;
    float d2 = max(dot(toSun, toSun), 1.0);
    vec3 L = toSun * inversesqrt(d2);
    color += uSunLight * ((0.02 + mirrors) * glint(N, L, V, 0.34) * max(L.y, 0.0) / d2 * sunPast(vPos));
  }
  color = mix(color, vec3(0.285, 0.310, 0.340) * dayOn(vPos, normalize(vec3(N.x * 0.6, 1.0, N.z * 0.6)), 1.0), foam * 0.92);

  vec4 air = airTo(vPos);
  color = color * air.a + air.rgb;
  color = mix(color, waterFar(-V), smoothstep(150.0, 640.0, d));
  outColor = vec4(color + uAir.rgb, d);
}
`,si=`// The grid of the sea, lifted into waves.
#include "swell"
in float surf;
out vec3 vPos;
out float vSurf;

void main() {
  vPos = position;
  // Its squares grow with the distance: what does not fit on them is left to the picture.
  float side = 0.056 * distance(position.xz, vec2(1.0, -14.0));
  vPos.y += swell(position.xz, 2.6 * side).x;
  vSurf = surf;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,ci=`// What keeps the sky from the ground here: the rock with the hole in it, the bank, and he himself
// when he comes down over somebody.
uniform vec4 uRoof;       // the middle of what hangs over the path, and how wide that is (0: nothing)

vec3 skyPast(vec3 P) {
  vec3 free = vec3(1.0);
  // The rock behind the player takes the light from that side, as long as one stands close under it.
  free.x -= 0.35 * smoothstep(12.0, 7.6, -P.z) * smoothstep(5.0, 1.0, P.y);
  free.y -= 0.55 * smoothstep(12.5, 7.6, -P.z) * smoothstep(5.0, 1.0, P.y);
  // That rock itself has the whole open sea before it.
  free.z += 1.1 * smoothstep(9.6, 8.0, -P.z) * smoothstep(0.15, 0.7, P.y);
  if (uRoof.w > 0.0) {
    vec3 to = uRoof.xyz - P;
    for (int i = 0; i < 3; i++) {
      float on = dot(to, uPatch[i]);
      free[i] *= 1.0 - 0.8 * smoothstep(1.5, 0.5, length(to - uPatch[i] * on) / uRoof.w) * smoothstep(-0.6, 1.6, on);
    }
  }
  return free;
}

float sunPast(vec3 P) { return 1.0; }
`,li=`// The whole sky, and under it the end of the sea.
#define TAP(uv) texture(tClouds, uv)
#include "dusk"
in vec3 vRay;
uniform vec4 uAir;        // what the lens makes of the very last light: added to all of it; -
layout(location = 0) out vec4 outColor;

void main() {
  vec3 ray = normalize(vRay);
  float line = fwidth(ray.y);
  vec3 sky = duskAt(ray);
  sky = mix(waterFar(ray), sky, smoothstep(-line, line, ray.y + 0.0004));
  outColor = vec4(sky + uAir.rgb, 90.0);
}
`,ui=`// The swell, as src/render/places/rocks/sea.ts reckons it: sharp crests, broad troughs.
#define WAVES 6
uniform vec4 uWaves[WAVES];   // which way each runs (times 2π through its length), how high, how fast
uniform float uTime;

// How high the water stands (x) and how steep it is (yz). Waves shorter than \`least\` metres are left out.
vec3 swell(vec2 p, float least) {
  vec3 sum = vec3(0.0);
  for (int i = 0; i < WAVES; i++) {
    vec4 w = uWaves[i];
    float there = smoothstep(least, least * 2.2, 6.2832 / length(w.xy));
    if (there <= 0.0) continue;
    float a = dot(w.xy, p) - w.w * uTime, e = exp(sin(a) - 1.0);
    sum += w.z * there * vec3(e - 0.4658, e * cos(a) * w.xy);
  }
  return sum;
}
`,di=`// Water from above, one picture that repeats: rg how its small waves lean, b a net of foam as it
// lies on a heavy sea (1 on its threads, 0 in the middle of its holes), a the fine foam between them.
#include "noise"
in vec2 vUv;

vec2 pushed(vec2 uv, int period, float by, int seed) {
  return uv + by * vec2(fbm(uv, period, seed, 3), fbm(uv, period, seed + 9, 3));
}

#if STAGE == 0
layout(location = 0) out vec4 outRelief;

// Sharp on top, round below.
float crests(vec2 uv, ivec2 period, int seed) {
  float n = 1.0 - abs(noise(uv * vec2(period), period, seed));
  return n * n;
}

// Threads between round holes, high here and hardly there elsewhere.
float threads(vec2 uv, int period, int seed) {
  vec3 c = cells(uv, period, seed);
  float own = 0.5 + 0.5 * noise(uv * float(period / 3), ivec2(period / 3), seed + 5);
  return clamp(1.0 - (c.y - c.x) / 0.62, 0.0, 1.0) * mix(0.62, 1.0, smoothstep(0.20, 0.62, own));
}

void main() {
  vec2 uv = pushed(vUv, 5, 0.030, 3);
  float high = 0.46 * crests(uv, ivec2(6, 10), 11) + 0.30 * crests(pushed(uv, 9, 0.012, 17), ivec2(13, 19), 21) + 0.16 * crests(uv, ivec2(29, 37), 31) + 0.08 * crests(uv, ivec2(61, 71), 41);
  vec2 w = pushed(pushed(vUv, 7, 0.045, 51), 21, 0.012, 61);
  float net = max(threads(w, 10, 71), max(0.84 * threads(w + 0.03, 23, 81), 0.66 * threads(w + 0.07, 51, 87)));
  float fine = clamp(0.5 + 0.9 * fbm(w, 24, 91, 4), 0.0, 1.0) * (0.45 + 0.55 * threads(w, 42, 101));
  outRelief = vec4(high, net, fine, 1.0);
}
#else
uniform sampler2D tRelief;
uniform float uTexel;
uniform float uDepth;
layout(location = 0) out vec4 outColor;
void main() {
  vec4 here = texture(tRelief, vUv);
  vec2 e = vec2(uTexel, 0.0);
  vec2 slope = vec2(texture(tRelief, vUv + e.xy).r - texture(tRelief, vUv - e.xy).r, texture(tRelief, vUv + e.yx).r - texture(tRelief, vUv - e.yx).r) / (2.0 * uTexel);
  outColor = vec4(clamp(slope * uDepth * 0.5 + 0.5, 0.0, 1.0), here.g, here.b);
}
#endif
`,ea=[`lower`,`middle`,`upper`],U=[`lower left`,`lower right`,`middle left`,`middle right`,`upper left`,`upper right`],W=e=>e>>1,G=e=>e%2?1:-1,K=(e,t)=>t.map(([t,n,r])=>[t,n,r,0,e,-1]),ta={chord:1.55,thick:.25,flight:[2.3,2.5],broad:[.4,.33],sky:[[.6,.5,.16],[1,.95,.5]]},na={chord:2.05,thick:.33,flight:[3.7,3.7],broad:[.56,.46],sky:[[.62,.52,.16],[1.05,1,.6]]},ra={chord:2.6,thick:.42,flight:[5.4,5],broad:[.74,.6],sky:[[.75,.66,.25],[1.1,1.05,.8]]},q={"lower left":{...ta,rest:K(.55,[[-1.15,2.3,-.8],[-2.05,2.62,-.8],[-3.05,2.72,-.35],[-4.35,1.75,.2],[-5.35,.25,.45]])},"lower right":{...ta,rest:K(.55,[[1.05,2.26,-.8],[1.95,2.56,-.8],[2.9,2.64,-.35],[4.1,1.62,.2],[4.95,.2,.45]])},"middle left":{...na,rest:K(.5,[[-1.95,5.42,-1],[-3.15,5.62,-1.3],[-4.45,5.92,-1.1],[-6.15,4.7,-.65],[-7.55,2.45,-.3]])},"middle right":{...na,rest:K(.5,[[1.85,5.4,-1],[2.95,5.55,-1.3],[4.1,5.8,-1.1],[5.55,4.55,-.65],[6.75,2.35,-.3]])},"upper left":{...ra,rest:K(.42,[[-1.9,7.6,-1.4],[-3.6,9.55,-2],[-5.2,10.55,-2.1],[-7.45,9.05,-1.8],[-9.4,5.8,-1.3]])},"upper right":{...ra,rest:K(.42,[[1.8,7.7,-1.4],[3.3,10.05,-2],[4.9,11.45,-2.1],[7.1,9.85,-1.8],[9.05,6.2,-1.3]])}},J=Math.PI/180,ia=5,aa=e=>Array.from({length:ia},(t,n)=>e(n/4)),Y={middle:4.4,wide:3.7,high:6.4,deep:3.6,slim:.16};function oa(e,t,n,r){let[i,a]=[e*J,t*J],o=Math.sin(a),s=Math.cos(a)*(1-Y.slim*o),[c,l]=[Math.sin(i)*s,Math.cos(i)*s],d=new u(c/Y.wide,(o+Y.slim*s)/Y.high,l/Y.deep).normalize();return[c*Y.wide*n,Y.middle+o*Y.high,l*Y.deep*n+r,d.x,d.y,d.z]}var sa={lower:{from:152,to:[6,14],up:[2,-7],far:.9},middle:{from:158,to:[14,5],up:[28,19],far:1},upper:{from:170,to:[5,12],up:[76,56],far:1.12}},ca=(e,t=0)=>{let{from:n,to:r,up:i,far:a}=sa[ea[W(e)]];return aa(o=>oa(G(e)*S(n,r[e%2],o),S(i[0],i[1],o)+(e%2?3:-3)*o,a,t))},la=e=>{let[[t,n,r]]=[q[U[e]].rest[0]],i=G(e),[a,o,s]=[[4.4,.9,2.6],[5.6,3.2,2.8],[5.2,6.6,1.2]][W(e)];return aa(e=>[t+i*(a*e+.5*Math.sin(Math.PI*e)),n+o*e*(1.35-.35*e),r+s*e+.8*Math.sin(Math.PI*e),i*S(.8,.45,e),.3,-.55])},ua=e=>{let[[t,n,r]]=[q[U[e]].rest[0]],i=G(e),a=[5.4,7.6,9.4][W(e)],[o,s]=[[82,34],[74,30],[78,46]][W(e)],[c,l]=[0,0];return aa(e=>{if(e>0){let t=S(o,s,C(0,.8,e))*J;c+=Math.cos(t)*a/4,l+=Math.sin(t)*a/4}return[t+i*c,n+l,r-.9*Math.sin(Math.PI*e)+.5*e,i*.1,.22,-1]})},da=e=>{let[[t,n,r]]=[q[U[e]].rest[0]],i=G(e),a=W(e);return aa(e=>[t+i*([4.6,4.4,3.4][a]*e),n+[3,5,6.4][a]*e-.9*e*e,r-1.9*Math.sin(Math.PI*.6*e),i*.3,.15,-1])},eo=[[2.2,2.7,2.7,2.5,2.1],[5.2,5.9,6.1,5.9,5.4],[7.8,9.9,10.6,10.3,9.6]],to=e=>{let t=G(e);return eo[W(e)].map((e,n)=>[t*[2.1,3.9,4.75,5,5.1][n]-.25,e,[-2.2,-1.6,0,1.9,3.6][n],t,.32,[-.5,-.3,-.2,-.1,0][n]])},no=1.15,ro=e=>U.map((t,n)=>e(n)),[io,ao,oo,so,co,lo]=[ro(ca),ro(la),ro(ua),ro(da),ro(to),ro(e=>ca(e,no))],X=(e,t,n,r,i,a,o)=>({face:e,at:t,length:n,wide:r,shape:i,frayed:a,lift:o}),uo=[{...X(-1,.004,.2,.19,.3,.45,.34),turned:.06,close:1},{...X(-1,.026,.27,.18,.28,.34,.3),turned:.12,close:1},{...X(-1,.07,.35,.17,.24,.27,.24),turned:.19,sink:-.006,close:1},{...X(-1,.13,.43,.165,.2,.2,.2),turned:.26,close:1},{...X(-1,.21,.5,.16,.18,.18,.17),turned:.34},{...X(-1,.3,.56,.155,.18,.16,.15),turned:.44},{...X(-1,.41,.62,.15,.2,.16,.12),turned:.58},{...X(-1,.55,.66,.15,.24,.16,.09),turned:.78},{face:-1,at:.66,length:.86,wide:.2,frayed:.1,shape:.86,lift:.07,close:1.25},{face:-1,at:.9,length:1,wide:.2,frayed:.08,shape:.86,lift:.04,close:1.35}],es=[{...X(1,.006,.21,.2,.3,.45,.2),turned:.12,close:.95},{...X(1,.04,.3,.19,.28,.34,.13),turned:.26,close:.95},{...X(1,.12,.4,.18,.24,.26,.09),turned:.42,close:.95},{...X(1,.24,.5,.18,.2,.18,.07),turned:.6},{...X(1,.38,.6,.18,.2,.14,.05),turned:.8},{...X(1,.55,.68,.18,.24,.12,.04),turned:.95}],Z=.24,ts=({chord:e})=>({rows:[...uo,...es],scale:e*Z,uneven:2.2,wild:1,snug:1,hand:{count:11,length:1,from:.46,to:-.08,slim:.066,blunt:.86},along:e=>S(.78,1.06,C(.1,.45,e))*S(1,.72,C(.72,1,e)),tone:(e,t,n,r,i,a)=>{let o=C(.38,.8,i),s=S(.8,.72,o)-.24*n;return r?S(.055,.56,o)*(1-.3*n):S(s,.1,(e>0?C(.26,.38,a):C(.1,.5,a))*(1-o))},colour:(e,t,n,r,i,a,o)=>w(.3+.35*n-.15*i+.7*(o-.5))}),ns=(e,t)=>({length:ue.long(e.rest)*Z,closed:!1,lead:G(t)<0?1:-1,build:t=>({chord:Z*e.chord*(.5+.55*C(0,.34,t)-.52*C(.55,1,t)),thick:Z*e.thick*(.85+.35*C(0,.35,t)-.85*C(.5,1,t)),flight:Z*S(e.flight[0],e.flight[1],C(.3,.9,t))*S(.86,1,C(0,.25,t)),broad:Z*S(e.broad[0],e.broad[1],C(.4,.95,t))*S(.9,1,C(0,.25,t)),sweep:S(S(2.05,1.35,C(0,.42,t)),.34,C(.36,.95,t))})}),rs=[0,62*J,80*J,40*J];function is(e){let t=e.knots-1;for(let n=0;n<t;n++)os[n].copy(e.at[n+1]).sub(e.at[n]);for(let n=1;n<t;n++)as(os[n-1],os[n],rs[n]),e.at[n+1].copy(e.at[n]).add(os[n]);for(let n=1;n<=t;n++)as(e.out[n-1],e.out[n],55*J)}function as(e,t,n){let[r,i]=[e.length(),t.length()];if(r<1e-6||i<1e-6)return;let a=Math.acos(w(e.dot(t)/(r*i),-1,1));if(a<=n)return;let o=Math.sin(a),[s,c]=o<1e-4?[.5,.5]:[Math.sin(a-n)/o,Math.sin(n)/o];t.multiplyScalar(c/i).addScaledVector(e,s/r).setLength(i)}var os=Array.from({length:ia},()=>new u),ss=()=>U.map((e,t)=>({strip:ns(q[e],t),dress:ts(q[e]),eyes:[]})),cs=()=>({frame:new t,at:new u,size:1,spread:U.map(()=>0),raised:[0,0,0],body:{size:1,sunk:0,shown:!1},opened:0,over:0,beside:0,shut:0,closed:1,stands:0,light:0,below:0,foam:0,white:0,aperture:1,voice:0}),ls={sea:{at:new u(9,z-.8,-31.1),lens:new u(0,1.56,-lt.mouth-.38)},near:{at:new u(0,-3,-31.8),lens:new u(0,1.56,-lt.stair+8-.38)}},us=6.05,ds=13.2,ec=.46,tc=1.45;function nc({at:e,lens:t},n){let[r,i]=[t.x-e.x,t.z-e.z];return{round:Math.atan2(r,i),back:Math.atan2(t.y-e.y-us*n,Math.hypot(r,i))}}var rc=class{sea;near;wings=U.map(()=>new ue(ia));phases;held;constructor(e,t,n,r){this.sea=t,this.near=n,this.phases=Array.from({length:16},()=>e.range(0,Math.PI*2)),this.held={at:r.clone().add(new u(0,-.35,-.55)),lens:n.lens}}at(e,{presence:t,voice:n,notches:r,binding:i},a,o){let{phases:s}=this,[c,l]=[w(t),w(i)],u=a?this.near:this.sea,d=C(.05,.42,c);o.spread=U.map((e,t)=>w((c-.4-.06*(2-W(t))-t%2*.014)/.27,0,1.45)),o.closed=1-o.spread.reduce((e,t)=>e+Math.min(1,t),0)/U.length;let f=o.stands=C(.41,.72,c);o.opened=w((c-.76)/.24);let p=w(r,0,3),m=Math.floor(p),h=m+E(p-m);o.raised=[w(h,0,1.2),w(h-1,0,1.2),w(h-2,0,1.2)],m>=1&&(o.raised[0]=1),m>=2&&(o.raised[1]=1);let[g,_,v]=[E(l/.25),E((l-.25)/.25),E((l-.5)/.24)];[o.over,o.beside,o.shut]=[g,_,v],o.size=S(1,ec,w(g));let y=Math.sin(e*.62+s[0]);o.at.copy(u.at),a&&(o.at.z+=tc*h),o.at.lerp(this.held.at,g),o.at.y+=(.05*y+.1*n*Math.sin(e*1.3))*(1-g)-ds*(1-d);let[b,x]=[nc(u,1),nc(this.held,ec)],T=C(.35,.7,c);o.frame.makeRotationFromEuler(ac.set(-S(b.back*T,x.back,w(g))+.006*y,S(b.round,x.round,w(g)),.008*Math.sin(e*.41+s[1]),`YXZ`)),o.frame.scale(ic.setScalar(o.size)).setPosition(o.at),o.body.size=S(.6,1,f)*S(1,.72,w(v)),o.body.sunk=1.1*(1-f)+1.5*w(_)+.8*w(v),o.body.shown=c>.41,o.voice=n;let D=.93+.07*Math.sin(e*.9+s[2])*Math.sin(e*.53+s[3]),O=1-.955*C(.44,.82,c);return o.light=C(.02,.24,c)*O*D*(1+1.7*p+.5*n)*(1+7*v+26*C(.74,.88,l)+260*C(.84,1,l)),o.below=C(0,.12,c)*(1-C(.24,.5,c))*D,o.foam=C(.06,.2,c),o.white=C(.8,1,l)**2,o.aperture=1+7*o.white**2,o}lay(e,t,n){let{phases:r,wings:i}=this,{frame:a,over:o,beside:s,shut:c,size:l,voice:u}=e;U.forEach((d,f)=>{let{chord:p,rest:m,sky:[h,g]}=q[d],[_,v,y,b]=[i[f],G(f),W(f),r[4+f]],x=e.spread[f];de(_,io[f],ao[f],m,Math.min(1,x)),_.toward(oo[f],e.raised[y]);let T=x>.72?Math.sin((x-.72)*8.5)*Math.exp(-(x-.72)*5):0,E=C(.4,1,x),D=E*(1-.7*w(o));_.move((e,t)=>{let r=t*t,i=Math.sin(n*.55+b-1.2*t);e.y+=r*D*(.2*i-.9*T+.18*u*Math.sin(n*1.7+y)),e.x+=v*r*D*(.13*Math.sin(n*.43+b*1.7)+.6*T),e.z+=r*D*(.24*i+.8*T)}),o>0&&_.toward(so[f],o).toward(co[f],s).toward(lo[f],c),is(_);let O=Math.max(1-E,w(c)),ee=1+.012*O*Math.sin(n*1.1+y*.5);_.move((e,t,n)=>{e.x*=ee,e.z*=ee,e.applyMatrix4(a),n.transformDirection(a)});let te=(e,t,n,r)=>{let i=Math.max(C(.05,.62,n),.8*O);for(let e=0;e<3;e++)r[e]=S(h[e],g[e],i);r[3]=1},ne=S(1,[.94,.9,.86][y],O);_.lay(t,f,te,{size:e=>l*ne/Z*(1-O*(.3*C(.35,1,e)+.36*C(.18,0,e))),cup:S(S(.3,.65,w(o))/p,[.91,.98,1.28][y],O),ripple:e=>e*(.03*Math.sin(n*.8-e*5+b)+u*.05*Math.sin(n*8.3-e*9+b))*l})})}static WADES=[[0,.2,2.1],[-3.3,.7,1.5],[3.1,.7,1.5],[-6,.6,1.6],[5.6,.6,1.6],[-8.9,.2,1.7],[8,.2,1.7]]},ic=new u,ac=new n,oc=[{way:.62,length:27,high:.92},{way:.3,length:17.5,high:.62},{way:.95,length:11.6,high:.42},{way:.1,length:7.4,high:.27},{way:.74,length:4.7,high:.165},{way:1.25,length:3.1,high:.1}],sc=9.81,cc=oc.map(({way:e,length:t,high:n})=>{let r=Math.PI*2/t;return new d(-Math.sin(e)*r,Math.cos(e)*r,n,Math.sqrt(sc*r))}),lc=(e,t,n)=>cc.reduce((r,{x:i,y:a,z:o,w:s})=>r+o*(Math.exp(Math.sin(i*e+a*t-s*n)-1)-.4658),0),uc=[1,-14],dc={count:104,from:2.4,to:900},Q={from:-1.15,to:3.45,parts:6,each:32};function el(e,t,n,r,i){let a=0;for(let[n,i,o]of r)a=Math.max(a,1-C(o*.8,o+1.7,Math.hypot(e-n,t-i)));let o=-t;o>-88&&o<148&&(a=Math.max(a,.9*(1-C(3,5.6,e-n(o)))));for(let n=0;n<i.length-1;n++){let[[r,o],[s,c]]=[i[n],i[n+1]],[l,u]=[s-r,c-o],d=w(((e-r)*l+(t-o)*u)/(l*l+u*u));a=Math.max(a,1.5*(1-C(9,24,Math.hypot(e-r-l*d,t-o-u*d))))}return a}var tl=class{material;group=new e;constructor(e,t,n,r){this.material=e;let{count:o,from:s,to:l}=dc,u=e=>s*(l/s)**(e/o);for(let s=0;s<Q.parts;s++){let l=(Q.to-Q.from)/Q.parts,d=new Float32Array((Q.each+1)*(o+1)*3),f=new Float32Array((Q.each+1)*(o+1)),p=[];for(let e=0;e<=o;e++)for(let i=0;i<=Q.each;i++){let a=Q.from+l*(s+i/Q.each),[c,m]=[uc[0]+Math.sin(a)*u(e),uc[1]-Math.cos(a)*u(e)],h=e*(Q.each+1)+i;d.set([c,z,m],h*3),f[h]=el(c,m,t,n,r),e<o&&i<Q.each&&p.push(h,h+1,h+Q.each+2,h,h+Q.each+2,h+Q.each+1)}let m=new i;m.setAttribute(`position`,new a(d,3)),m.setAttribute(`surf`,new a(f,1)),m.setIndex(p),m.computeBoundingSphere();let h=new c(m,e);h.matrixAutoUpdate=!1,h.renderOrder=4,this.group.add(h)}}get triangles(){return Q.parts*Q.each*dc.count*2}},nl=(e=8)=>({value:Array.from({length:e},()=>new d(0,0,1,0))}),$={sky:2.1,dusk:2.9,bounce:.17,thick:.0011,night:.07,afterglow:.18,own:300,below:1.6,wood:120},rl={dark:[.02,.024,.032],pale:[.43,.408,.388],white:[.56,.538,.516],stain:[.3,.272,.246],shaft:[.48,.46,.43],tip:[.82,.84,.88],fringe:.42,deep:1.45,through:.42,iris:[.1,.1,.1],bead:[.1,.1,.1],cloud:0,lid:[.2,.18,.17],lidPale:[.3,.28,.26],down:[.2,.19,.18],downPale:[.3,.29,.28]},il={heavy:[.0265,.032,.042],thin:[.052,.06,.074],gap:[.082,.09,.102],foot:[.056,.066,.082]},al=[.62,.8,1.25],ol=[1,.9,.71],sl=[.42,.88,.8],cl=[-4.6,-.9,-33],ll=[1,.46,.17],ul=7,dl=2.4,eu={length:26,parts:3},tu=e=>({tClouds:{value:e.pictures[0]},uHeavy:{value:new u},uThin:{value:new u},uGap:{value:new u},uFoot:{value:new u},uLast:{value:new d(.93,-.36,5,.6)},uDrift:{value:0},uOver:{value:new u(0,1,0)},uEmber:{value:new d(0,0,0,6)},uRoof:{value:new d},uAir:{value:new d},uTime:{value:0},uHim:{value:new d},uShine:{value:new u}}),nu=class e{renderer;parts;pose;kit=`rocks`;room=.62;mirrored=!1;scene=new l;angel={presence:0,voice:0,notches:0,binding:0};path=lt;mood={ambient:[0,0,0],haze:.004,far:960,look:{meterAim:.15,leastGain:.08,mostGain:.42,gloom:1.6,toe:.35,bloom:.09,noise:1.6,thick:2e-4}};resting=!1;constructor(e,t,n){this.renderer=e,this.parts=t,this.pose=n;let{land:r,sky:i,sea:a,plumes:o,body:s,heart:c,dust:l}=t;this.scene.add(r,i,a.group,o.group,s.mesh,c.group,l.points)}static async build(t,n,r){let{gl:i,macro:a}=t,c=new h({patches:[new u(.62,.66,.42),new u(-.55,.7,.45),new u(.1,.66,-.75)],shares:[.4,.26,.34],thick:$.thick,mouth:[R.half,R.high,-R.length]}),l=new p(i,_,{width:1024,height:1024}),S=O(i);await A();let C=f(i,di,1024,.17,1);await A();let w=tu(S),T={day:c,pieces:{shadow:ci},uniforms:w},E=await g.grow(ss(),{day:c,feather:l.pictures[0],macro:a,colours:rl,stations:17,near:[2.4,.03],fine:!0,closed:.8,drawn:!0,pieces:[[0,1],[1,1],[2,1],[3,1],[4,1],[5,1]],cuts:[{parts:4,long:9,within:14,round:1.2},{parts:3,long:6,within:1/0,round:1.2}],sketch:{every:0,parts:2}},n.fork(`plumage`)),D=ru(E);await A();let ee=new ct(await r(`angel-body`),T,a);await A();let k=le(new s({glslVersion:o,vertexShader:y,fragmentShader:m(li,{dusk:ri}),uniforms:w,side:2,depthWrite:!1}));k.renderOrder=5;let M=sr(n.fork(`shore`));await A();let N=ni(M.ground,n.fork(`coast`));await A();let ie=t.tile(`limestone`);await A();let P={...L,...x(T),tMacro:{value:a}},ae={value:Array.from({length:8},()=>new d(0,0,.2,0))},F=new s({glslVersion:o,vertexShader:j,fragmentShader:m(ai,{seen:b,...T.pieces}),side:0,uniforms:{...P,tColor:{value:ie.color},tDetail:{value:ie.detail},uTile:{value:1.55},uBump:{value:2.5},uWet:{value:1},uGrit:{value:new u(.15,.128,.098)},uSoles:ae}}),I=new se(eu.length,eu.parts),oe=(e,t)=>I.add(e,t,{seenFar:!0});for(let e of[M.land,M.hole,M.stones,N.skerries])oe(e,F);oe(N.far,new s({glslVersion:o,vertexShader:j,fragmentShader:m(ii,{seen:b,...T.pieces}),side:0,uniforms:P}));let ce=new re(t);ce.plant([...M.growing,...N.crowns],I,80,n.fork(`growing`),{seenFar:!0}),v(I.group,T),await A();let ue=nl(),de=new tl(new s({glslVersion:o,vertexShader:m(si,{swell:ui}),fragmentShader:m(oi,{seen:b,dusk:ri,swell:ui,...T.pieces}),side:0,uniforms:{...P,tWater:{value:C.pictures[0]},uWaves:{value:cc},uWake:ue,uDeep:{value:new u(.0095,.016,.0215)}}}),M.ground.rim,N.feet,ei),et=new rc(n.fork(`ways`),ls.sea,ls.near,new u(0,0,-lt.stair));return new e(t,{day:c,painted:[l,S,C],mebahel:et,plumes:E,body:ee,heart:new te(c,{reach:9}),sky:k,sea:de,wake:ue,dust:new ne(n.fork(`dust`),Math.min(t.largestPoint,160)),foliage:ce,land:I.group,numbers:w,dark:D,soles:ae},cs())}get soles(){return this.parts.soles.value}prepare({time:e,torch:t,flash:n,actors:r},i){let{angel:a,pose:o,parts:{day:s,mebahel:c,plumes:l,body:u,heart:d,wake:f,dust:p,foliage:m,numbers:h,dark:g}}=this,_=s.uniforms,v=r.length>0||a.binding>0;c.at(e,a,v,o);let y=a.presence>0;l.group.visible=y,y&&(c.lay(o,l.bones,e),l.follow(e,a.voice,i,()=>0),g.set(...rl.dark).lerp(iu,.85*Math.max(o.closed,w(o.shut))));let b=-i.position.z,x=(1-C(0,.45,a.presence))*C(10,20,b);i.getWorldDirection(su);let{light:T,white:E,aperture:O,shut:te,over:ne,size:k}=o,A=D(R,i.position,su,O,dl);L.uTorch.value*=A*ee(1+ul*x**2,su.y<-.02?-i.position.y/su.y:40),L.uFlash.value*=A;let j=(e,[t,n,r],i)=>e.set(t*S(1,al[0],x),n*S(1,al[1],x),r*S(1,al[2],x)).multiplyScalar(i),M=$.dusk*S(1,$.afterglow,x)*A;j(h.uHeavy.value,il.heavy,M),j(h.uThin.value,il.thin,M),j(h.uGap.value,il.gap,M),j(h.uFoot.value,il.foot,M),h.uDrift.value=.0011*e,h.uTime.value=e,h.uAir.value.set(1,.97,.9,0).multiplyScalar(60*E**3);let re=S(1,$.night,x)*A;j(_.uSky.value,[.9,1,1.16],$.sky*re),j(_.uBounce.value,[.92,1,1.1],$.bounce*re*(1+40*E+300*E**4)),_.uGrey.value.copy(h.uFoot.value),_.uMouthLight.value.copy(_.uSky.value).multiplyScalar(.36).add(_.uBounce.value),cu.set(0,Y.middle+1.2*o.stands,S(-3*o.stands,1.15,w(ne))).applyMatrix4(o.frame),y?(_.uSun.value.set(cu.x,cu.y,cu.z,.9*k),_.uSunLight.value.set(...ol).lerp(ou,w(.3*te+E)).multiplyScalar($.own*T*k*k*O*A)):(_.uSun.value.set(...cl,.7),_.uSunLight.value.set(...ll).multiplyScalar($.wood*x*A*(1+.12*Math.sin(e*5.3)*Math.sin(e*3.1)))),d.follow(y&&te>.5?_.uSunLight.value.y:0,.1*C(.6,1,te)+E),d.group.children[0].visible=E>.05,u.follow(e,o,uu.set(.16,.24,.32).multiplyScalar(.1*w(a.notches,0,3)+.16*a.voice+.6*w(te)),v?null:z+lc(o.at.x,o.at.z,e)),u.mesh.visible&&=y;let N=y&&!v?T:0;y?h.uOver.value.copy(cu).sub(i.position).setY(9).normalize():h.uOver.value.set(-.62,.2,-1).normalize();let[ie,P,ae]=y?ol:ll;h.uEmber.value.set(ie,P,ae,0).multiplyScalar(y?.07*N*M:.01*x*A),h.uEmber.value.w=y?17:30,h.uHim.value.set(o.at.x,o.at.z,v?0:$.below*o.below*A,v?0:a.voice),h.uShine.value.set(...sl),f.value.forEach((e,t)=>{let n=rc.WADES[t];if(!n||!y||v)return void(e.w=0);let[r,i,s]=n,c=1-o.closed;lu.set(r*S(.35,1,c),0,i).applyMatrix4(o.frame);let l=t===0?0:w(o.raised[t-1>>1]);e.set(lu.x,lu.z,s*S(1.35,1,c),o.foam*(t===0?1:.92)*(1-.9*l)*(1+.12*a.voice))}),h.uRoof.value.set(o.at.x,o.at.y+3.2,o.at.z+.6,3.4*w(ne)),m.stir(e),oe.value.copy(_.uGrey.value),p.points.visible=b<R.length-.6&&t+n>0,p.points.visible&&p.drift(i,e),r[0]?(s.on(au,L.uAmbient.value,2.2*(1-.45*w(ne))),L.uDay.value.set(_.uSun.value.x,_.uSun.value.y+.3,_.uSun.value.z-1.6,ne>0?.25*_.uSunLight.value.y:0)):L.uDay.value.w=0}rest(){this.resting=!0;for(let e of this.parts.painted)e.rest()}async wake(){if(this.resting){this.resting=!1;for(let e of this.parts.painted)e.paint(),await k(this.renderer.gl)}}dispose(){let{plumes:e,body:t,heart:n,foliage:r,dust:i,land:a,sky:o,sea:s,painted:c}=this.parts;I(a),I(s.group),o.material.dispose();for(let i of[e,t,n,r,...c])i.dispose();i.points.geometry.dispose(),i.points.material.dispose()}};function ru({group:e}){let[{material:t}]=e.children;return t.uniforms.uDark.value}var iu=new u(.2,.185,.165),au=new u(0,.3,.95).normalize(),ou=new u(1.02,1,.94),[su,cu,lu,uu]=[new u,new u,new u,new u],du=(e,{rng:t,plate:n})=>nu.build(e,t.fork(`rocks`),n);export{du as make};