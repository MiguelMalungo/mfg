import{A as e,K as t,M as n,N as r,_n as i,a,i as o,it as s,k as c,nn as l,q as u,tn as d,vn as f,yn as p}from"./three.core-CX-HbF2M.js";import{n as m,t as h}from"./bake-Nj3jGyph.js";import{c as g,l as _,t as v}from"./plumes-lj0_P0M5.js";import{a as y,l as b,n as x,o as S,s as C,t as w}from"./surfaces-0j-rpsZS.js";import{t as ee}from"./loose-a8LihW0_.js";import{c as T,l as E,o as D,s as O}from"./feather-mesh-C_Fpinar.js";import{i as te,n as ne,r as re,t as ie}from"./sky-QUmpQK6d.js";import{t as ae}from"./sun-D6vbGwVE.js";import{i as oe,o as k,r as A,t as se}from"./surface.vert-BgNHbX5I.js";import{t as ce}from"./dust-vr6zT4Tn.js";import{n as le,t as ue}from"./ease-WNsE76jG.js";import{t as j}from"./quad.vert-DwOObcSm.js";import{t as de}from"./foliage-BMPq68XM.js";import{n as et,t as tt}from"./panes-D5QS_qbW.js";import{_ as M,a as N,i as P,m as F,n as nt,p as rt,s as it,t as at,u as ot,v as st}from"./stretches-D0oGmKmN.js";import{a as ct}from"./surfaces-DPtTIPj7.js";import{r as I}from"./light-BKrLYgNe.js";import{t as lt}from"./quad-0J2MwVou.js";import{t as ut}from"./masonry-DeGYeOVu.js";import{a as dt,d as en,l as tn}from"./gothic-CMcL3Hub.js";import{t as nn}from"./wrapped-pSamK091.js";import{t as rn}from"./feather-tile.frag-DdHUWPx3.js";import{i as an,n as on}from"./wing--KCy8QOf.js";var sn=`// Crushed stone in tar, one picture that repeats: r how pale it is, gb how its surface leans,
// a how high it stands. The tar between the stones has long since worn down.
#include "noise"
in vec2 vUv;

#if STAGE == 0
layout(location = 0) out vec4 outRelief;
void main() {
  float high = 0.12 + 0.07 * fbm(vUv, 56, 5, 3), tone = 0.0;
  // Three sizes of stone, broken: the cells of one of them have corners.
  for (int i = 0; i < 3; i++) {
    int period = i == 0 ? 53 : i == 1 ? 96 : 178;
    vec3 c = cells(vUv + float(i) * 0.31, period, 11 + i * 17);
    float lies = fract(c.z * 7.31 + 0.13), rim = smoothstep(0.05, 0.36, c.y - c.x);
    float top = rim * (0.42 + 0.58 * fract(c.z * 3.7)) * (i == 0 ? 1.0 : i == 1 ? 0.80 : 0.52) * step(i == 0 ? 0.46 : 0.30, lies);
    if (top > high) {
      high = top;
      tone = fract(c.z * 13.7);
    }
  }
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
  float bare = smoothstep(0.24, 0.44, here.r);
  outColor = vec4(bare * (0.18 + 0.82 * here.g * here.g), clamp(slope * uDepth * 0.5 + 0.5, 0.0, 1.0), clamp(here.r, 0.0, 1.0));
}
#endif
`,cn=class{baked;constructor(e){this.baked=m(e,sn,1024,.011,1)}get picture(){return this.baked.pictures[0]}paint(){this.baked.paint()}rest(){this.baked.rest()}dispose(){this.baked.dispose()}},ln=`// Wire netting: single wires where it is near, a grey breath farther away.
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
in vec2 vStone;
uniform sampler2D tMacro;
uniform float uHigh;
layout(location = 0) out vec4 outColor;

float wires(float x, float pixel) {
  const float EACH = 0.055, THICK = 0.0032;
  float away = abs(fract(x / EACH) - 0.5) * EACH, soft = max(pixel, 0.0015);
  return clamp((THICK * 0.5 - away) / soft + 0.5, 0.0, 1.0) * min(1.0, THICK / soft + 0.15);
}

void main() {
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  float along = abs(vNormal.x) > 0.5 ? vPos.z : vPos.x;
  vec2 p = vec2(along + vPos.y, along - vPos.y) * 0.7071;
  vec2 pixel = fwidth(p);
  float net = max(wires(p.x, pixel.x), wires(p.y, pixel.y));
  net = mix(net, 0.115, smoothstep(0.020, 0.045, max(pixel.x, pixel.y)));
  // A tensioned wire at the top, one in the middle; and it sags and is torn at the foot.
  float line = max(smoothstep(0.012, 0.004, abs(vPos.y - uHigh + 0.02)), smoothstep(0.010, 0.003, abs(vPos.y - uHigh * 0.5)));
  float foot = 0.10 + 0.5 * smoothstep(0.62, 0.80, texture(tMacro, vec2(along * 0.07, 0.2)).r);
  net *= smoothstep(foot - 0.02, foot + 0.02, vPos.y);
  float all = max(net, line * min(1.0, 0.006 / max(fwidth(vPos.y), 0.003)));
  if (all < 0.01) discard;
  vec3 albedo = mix(vec3(0.150, 0.150, 0.152), vec3(0.085, 0.052, 0.034), texture(tMacro, vec2(along * 0.11, vPos.y * 0.3)).g);
  vec3 color = albedo * dayOn(vPos, normalize(vec3(0.0, 0.5, 0.0) + toEye / d), 0.8);
  if (uTorch + uFlash > 0.0) color += byPhone(vPos, toEye / d, toEye / d, albedo, 0.5, 0.1, 1.0);
  outColor = vec4(throughDay(color, d, vPos).rgb * all, all);
}
`,un=`// Leaves lying over one another, one picture that repeats: r the smallest number of all that
// cover a spot (1: none does), g how much light that one gets. A tree is dense where all numbers
// are let through, and thins out leaf by leaf where only the small ones are.
#include "noise"
in vec2 vUv;
layout(location = 0) out vec4 outColor;

void main() {
  float least = 1.0, light = 0.5;
  for (int k = 0; k < 3; k++) {
    int period = k == 0 ? 19 : k == 1 ? 27 : 38;
    vec2 p = vUv * float(period) + float(k) * 0.37;
    ivec2 i = ivec2(floor(p));
    vec2 f = fract(p);
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec3 h = hash(i + ivec2(x, y), ivec2(period), 7 + k * 19), j = hash(i + ivec2(x, y), ivec2(period), 91 + k * 23);
        vec2 to = f - vec2(x, y) - h.xy;
        float a = j.x * 6.2832;
        to = mat2(cos(a), sin(a), -sin(a), cos(a)) * to;
        float wide = 0.30 * (1.0 - to.x * to.x * 1.9);
        if (abs(to.x) < 0.70 && abs(to.y) < wide && h.z < least) {
          least = h.z;
          light = 0.25 + 0.75 * j.y + 0.25 * sign(to.y) * (j.z - 0.3);
        }
      }
    }
  }
  outColor = vec4(least, clamp(light, 0.0, 1.0), 0.0, 1.0);
}
`,dn=`// A dark tree in leaf against the evening: a trunk, a dozen heaps of leaves, and at their edge
// single leaves with the sky between them.
#include "seen"
in vec3 vPos;
in vec2 vAt;
flat in vec4 vTree;
flat in vec4 vSelf;
uniform sampler2D tLeaves;    // leaves-tile.frag.glsl
uniform sampler2D tMacro;
uniform float uTime;
layout(location = 0) out vec4 outColor;

vec2 number2(vec2 n) { return fract(sin(vec2(dot(n, vec2(12.9898, 78.233)), dot(n, vec2(39.346, 11.135)))) * 43758.5453); }

void main() {
  float wide = vTree.z, high = vTree.w;
  vec2 p = vAt;
  bool low = high < 6.0;
  // The wind goes through them, the tops first.
  float up = p.y / high;
  p.x += up * up * 0.22 * (sin(uTime * 0.7 + vSelf.x * 40.0 + p.y * 0.5) + 0.5 * sin(uTime * 1.9 + vSelf.y * 40.0));
  vec4 rough = texture(tMacro, p * 0.050 + vSelf.xy), fine = texture(tMacro, p * 0.17 + vSelf.zx);
  p += (rough.rg - 0.5) * (low ? 0.9 : 2.3) + (fine.rg - 0.5) * 0.9;
  // The heart of the crown, that all heaps hang on.
  vec2 core = (p - vec2(0.0, high * (low ? 0.30 : 0.56))) / vec2(wide * 0.27, high * (low ? 0.34 : 0.27));
  float dense = 1.0 - length(core), lit = 0.5 * smoothstep(-0.2, 0.8, dense);
  for (int i = 0; i < 17; i++) {
    vec2 a = number2(vec2(float(i) + vSelf.z * 97.0, vSelf.w * 53.0)), b = number2(a * 31.0 + float(i));
    // The first ones are at the edge of the crown, the others fill it.
    float at = low ? 0.04 + 0.78 * a.y : 0.27 + 0.62 * a.y;
    float reach = sin(3.1416 * clamp(at * 0.86 + (low ? 0.30 : 0.10), 0.0, 1.0));
    float across = i < 9 ? sign(a.x - 0.5) * (0.55 + 0.45 * abs(a.x * 2.0 - 1.0)) : a.x * 2.0 - 1.0;
    vec2 middle = vec2(across * wide * 0.36 * reach, at * high);
    float r = high * (0.062 + 0.078 * b.x) * (low ? 2.0 : 1.18 - 0.42 * at);
    vec2 q = (p - middle) / (r * vec2(1.35, 0.90));
    float here = 1.0 - length(q);
    if (here > dense) dense = here;
    lit = max(lit, smoothstep(-0.25, 0.55, here) * (0.5 + 0.5 * q.y));
  }
  vec2 uv = p / 2.6 + vSelf.zw * 7.0;
  vec4 leaf = texture(tLeaves, uv);
  float soft = max(fwidth(leaf.r), 0.06);
  float let_ = smoothstep(-0.52, 0.42, dense) * 1.10 - 0.02;
  float there = clamp((let_ - leaf.r) / soft + 0.5, 0.0, 1.0) * step(-0.52, dense);
  // The trunk and two limbs, seen where the leaves are thin.
  float thick = wide * 0.026 * (1.25 - up);
  float bow = 0.35 * sin(p.y * 0.55 + vSelf.x * 9.0);
  float wood = low ? 0.0 : smoothstep(0.05, 0.0, abs(p.x - bow) - thick) * step(up, 0.72);
  for (int i = low ? 2 : 0; i < 2; i++) {
    float side = i == 0 ? 1.0 : -1.0, from = high * (0.26 + 0.14 * vSelf[i + 1]);
    float rise = p.y - from;
    wood = max(wood, smoothstep(0.05, 0.0, abs(p.x - bow - side * rise * 0.62) - thick * 0.5) * step(0.0, rise) * step(rise, high * 0.34));
  }
  float all = max(there, wood);
  if (all < 0.25) discard;

  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 N = normalize(vec3(toEye.x, 0.0, toEye.z) / d + vec3(0.0, 0.9 * (lit * 2.0 - 0.6), 0.0));
  // Darker where two heaps of leaves meet, lighter toward the top of the crown.
  float heaps = 0.55 + 0.30 * lit + 0.50 * (fine.b - 0.5) + 0.35 * up;
  vec3 green = mix(vec3(0.026, 0.031, 0.020), vec3(0.042, 0.037, 0.023), vSelf.y) * (0.30 + 1.15 * leaf.g) * heaps;
  vec3 albedo = mix(vec3(0.026, 0.023, 0.019), green, there);
  vec3 color = albedo * dayOn(vPos, N, 0.75);
  outColor = vec4(throughDay(color, d, vPos).rgb, all >= 0.94 ? max(d, 1.0) : all);
}
`,er=`// A tree far off is a card that faces the yard: what it looks like is worked out in tree.frag.glsl.
in vec2 corner;     // -0.5..0.5 across, 0..1 up
in vec4 iTree;      // where it stands: x, z; how wide and how high it is
in vec4 iSelf;      // four numbers of its own
out vec3 vPos;
out vec2 vAt;       // metres from its foot: across, up
flat out vec4 vTree;
flat out vec4 vSelf;
uniform vec2 uFrom; // where they are looked at from
void main() {
  vec2 way = normalize(uFrom - iTree.xy);
  vec2 side = vec2(way.y, -way.x);
  vAt = vec2(corner.x * iTree.z, corner.y * iTree.w);
  vPos = vec3(iTree.x + side.x * vAt.x, vAt.y - 0.1, iTree.y + side.y * vAt.x);
  vTree = iTree;
  vSelf = iSelf;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,tr=`#include "seen"
in vec3 vPos;
in float vThere;
layout(location = 0) out vec4 outColor;
void main() {
  float d = length(cameraPosition - vPos);
  vec3 color = vec3(0.020, 0.020, 0.021) * dayOn(vPos, vec3(0.0, 1.0, 0.0), 1.0);
  outColor = vec4(throughDay(color, d, vPos).rgb * vThere, vThere);
}
`,nr=`// A wire against the sky: never thinner than a point of the picture. What is too thin is fainter instead.
in vec3 way;        // which way it runs here
in float side;      // -1, 1
uniform float uFocal;
uniform float uThick;
out vec3 vPos;
out float vThere;
void main() {
  vec3 toEye = cameraPosition - position;
  float d = length(toEye), least = 0.75 * d / uFocal, half_ = max(uThick, least);
  vec3 across = normalize(cross(way, toEye));
  vPos = position + across * (side * half_);
  vThere = uThick / half_;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,L={start:1.4,mouth:9,stair:26},R={half:1.5,high:3.15,length:8},rr={speaks:17,binds:28.2},z={x:5.6,from:21,to:47,high:9.6,back:13,panel:1.13,plinth:1.05},B={left:-15.5,high:5.2,deep:.34},V={s:31,left:-1.45,high:2.92,deep:3.4,half:.68,door:2.28},H={x:0,y:2.6,s:V.s-.2},ir=[-3.05,-8.6],ar={inner:.72,head:.07,gap:.055},U={left:-15.2,far:53,high:2.35},or=[[-10.9,15.5,7.6],[-10.6,33,7.4],[-10.2,50.5,7.5],[-9.6,70,7.4]],sr={left:-46,right:13.4,far:92},cr=[[.2,15.5,2.5,2.1],[-1.7,11.3,1.25,1.5],[2.9,12.1,1.15,.95],[3.3,19.3,1.5,1.3],[-4.9,21.6,1.5,2.9],[.45,23.7,1.9,3.3],[8.8,14.6,2.5,1.8]];function lr(e){let t=[],n=(n,r,i,a,o)=>{for(let s=0;s<i;s++){let c=(s+e.range(.1,.9))/i,l=a*e.range(.72,1.18);t.push([n[0]+(r[0]-n[0])*c+e.gauss()*o,n[1]+(r[1]-n[1])*c+e.gauss()*o,l*e.range(.82,1.12),l])}};return n([-23,4],[-25,44],9,10.5,1.4),n([-24,46],[-11,62],6,10,1.2),n([-31,10],[-33,60],8,13,1.5),n([-22,72],[-4,84],7,9,1.5),n([-3,88],[18,90],7,6.4,1.2),t}function ur(e){return Array.from({length:26},(t,n)=>{let r=(n+e.range(.1,.9))/26,[i,a]=r<.5?[-18.5-e.range(0,3),8+r*92]:[-18+(r-.5)*2*34,56+e.range(0,6)+(r-.5)*34],o=e.range(2.2,4.2);return[i,a,o*e.range(1.5,2.3),o]})}function dr(e,t,n,r=18){return Array.from({length:r+1},(i,a)=>{let o=a/r;return[e[0]+(t[0]-e[0])*o,e[1]+(t[1]-e[1])*o-n*4*o*(1-o),e[2]+(t[2]-e[2])*o]})}function ei(e){let t=[],n=(e,t,n)=>{let[r,i,a]=or[e];return[r+n*(t?.68:.81),a-(t?.62:.14),-i+.14]};for(let r=0;r+1<or.length;r++)for(let i of[0,1])for(let a of[-1,1])t.push(dr(n(r,i,a),n(r+1,i,a),e.range(.32,.46)));for(let e of[-1,1])t.push(dr([-9.2+e*.6,B.high-.35,-R.length-.2],n(0,0,e),.12));return t.push(dr(n(1,0,1),[z.x,8.95,-36.2],.55,24),dr(n(1,1,1),[z.x,8.5,-36.6],.62,24),dr(n(0,0,1),[z.back,9.1,-12.6],.6,24)),t}var ti=class{group=new e;painted;time={value:0};constructor(e,t,a,s){this.painted=new h(e,un,{width:512,height:512});let d={seen:b,...a.pieces},f={...I,...x(a),tMacro:{value:t},uTime:this.time},p=(e,t)=>{let n=new u(e,t);n.matrixAutoUpdate=!1,n.frustumCulled=!1,this.group.add(n)},m=[...lr(s.fork(`trees`)),...ur(s.fork(`bushes`))].sort((e,t)=>Math.hypot(e[0],e[1]-9)-Math.hypot(t[0],t[1]-9)),_=new r;_.setAttribute(`position`,new o(new Float32Array(12),3)),_.setAttribute(`corner`,new o(new Float32Array([-.5,0,.5,0,.5,1,-.5,1]),2)),_.setIndex([0,1,2,0,2,3]),_.setAttribute(`iTree`,new n(new Float32Array(m.flatMap(([e,t,n,r])=>[e,-t,n*1.35,r*1.12])),4));let v=s.fork(`own`);_.setAttribute(`iSelf`,new n(new Float32Array(m.flatMap(()=>[v.next(),v.next(),v.next(),v.next()])),4)),_.instanceCount=m.length,p(_,new l({glslVersion:c,vertexShader:er,fragmentShader:g(dn,d),side:2,alphaToCoverage:!0,uniforms:{...f,tLeaves:{value:this.painted.pictures[0]},uFrom:{value:new i(0,-9)}}}));let y=new ut,S={tone:[.5,.5,.5],number:0};y.sheet(10,1,S,(e,t,n)=>[n.x,n.y,n.z]=[U.left,t*U.high,-(R.length+.2)-(U.far-R.length-.2)*e/10]),y.sheet(8,1,S,(e,t,n)=>[n.x,n.y,n.z]=[U.left+(z.x+6-U.left)*e/8,t*U.high,-U.far]),p(y.finish(()=>1),new l({glslVersion:c,vertexShader:se,fragmentShader:g(ln,d),side:2,uniforms:{...f,uHigh:{value:U.high}},...k})),p(ni(ei(s.fork(`wires`))),new l({glslVersion:c,vertexShader:nr,fragmentShader:g(tr,d),side:2,uniforms:{...f,uFocal:A,uThick:{value:.0075}},...k}))}stir(e){this.time.value=e}dispose(){this.painted.dispose(),this.group.traverse(e=>{e instanceof u&&(e.geometry.dispose(),e.material.dispose())})}};function ni(e){let[t,n,r,i]=[[],[],[],[]];for(let a of e)a.forEach((e,o)=>{let[s,c]=[a[Math.max(0,o-1)],a[Math.min(a.length-1,o+1)]],l=[c[0]-s[0],c[1]-s[1],c[2]-s[2]],u=t.length/3;t.push(...e,...e),n.push(...l,...l),r.push(-1,1),o+1<a.length&&i.push(u,u+1,u+3,u,u+3,u+2)});let s=new a;return s.setAttribute(`position`,new o(new Float32Array(t),3)),s.setAttribute(`way`,new o(new Float32Array(n),3)),s.setAttribute(`side`,new o(new Float32Array(r),1)),s.setIndex(i),s}var ri=[1,0,0],W=[0,0,1],G=-.5,ii=(e,t=.44)=>{let{tone:[n,r,i]}=ot(e,.05,[t*.8,t*.9,t*.98]);return{tone:[n,r,i],number:e.int(64)/64}},K=(e,t=[.46,.455,.47],n=.09)=>ot(e,n,t),q=(e,t=[.4,.39,.385])=>ot(e,.08,t),J=(e,t=[.2,.19,.175])=>ot(e,.2,t);function ai(e,t,n){let r=-n,{half:i,high:a,length:o}=R,s=(e,n)=>t<n?e:Math.hypot(Math.max(0,e),t-n);if(r<o)return Math.abs(e)<i+.3?Math.min(i-Math.abs(e),a-t,t,r+.05):1;let c=Math.hypot(Math.max(0,Math.abs(e)-i),Math.max(0,t-a))+(r-o),l=Math.min(s(r-o,B.high),Math.abs(e)<i&&t<a?c:1/0),u=r>z.from?s(z.x-e,z.high):Math.min(s(z.back-e,z.high),e>z.x?s(z.from-r,z.high):1/0),d=1/0;return r>V.s-1.5&&(Math.abs(e)<V.half&&t<V.door&&r>V.s?d=Math.min(V.half-Math.abs(e),V.door-t,.35):r<V.s?d=e>V.left?s(V.s-r,V.high):Math.hypot(V.s-r,V.left-e):e<V.left&&(d=s(V.left-e,V.high))),Math.min(t+.02,l,u,d)}function oi(e){let t={brick:new ut,concrete:new ut,iron:new ut,wood:new nn(1.1),panes:[],growing:[]},n=new ut;si(t,e.fork(`gateway`)),di(t,e.fork(`shed`)),ea(t,e.fork(`porch`)),ta(t,e.fork(`poles`)),na(t,e.fork(`things`)),ra(t.growing,e.fork(`growing`)),function(e){let t=[sr.left,-30,-20,-12,-6,-3,0,3,6,9.5,sr.right],n=[-.4,4,8,11,14,17,20,24,28,33,39,46,54,64,77,sr.far];e.sheet(t.length-1,n.length-1,{tone:[.5,.5,.5],number:.37},(e,r,i)=>{[i.x,i.y,i.z]=[t[e],0,-n[r]]})}(n);let{brick:r,concrete:i,iron:a,wood:o,panes:s,growing:c}=t;return{brick:r.finish(ai),concrete:i.finish(ai),iron:a.finish(ai),wood:o.finish(ai),ground:n.finish(()=>1),panes:s,growing:c,triangles:[r,i,a,o,n].reduce((e,t)=>e+t.triangleCount,0)}}function Y(e,t,[n,r],[i,a],o,{cell:s=1.3,tone:c=.44,uneven:l=.012}={}){let u=rt(o,3.1),[d,f]=[Math.max(1,Math.round((r-n)/s)),Math.max(1,Math.round((a-i)/s))];e.sheet(d,f,ii(o,c),(e,o,s)=>{let[c,p]=[n+(r-n)*e/d,i+(a-i)*o/f];[s.x,s.y,s.z]=t(c,p,e%d&&o?l*u(c,p):0)})}function si({brick:e,concrete:t,iron:n,wood:r},i){let{half:a,high:o,length:s}=R;for(let t of[-1,1]){Y(e,en(t,a,s/2),[-s/2,s/2],[G,o+.14],i,{tone:.4,cell:.8}),P(n,[[t*(a+.012),G,-s-.012],[t*(a+.012),1.75,-s-.012]],[.1,.1],ri,q(i,[.3,.29,.28]),{edge:.1,closed:!0});let c=.05;for(let e of it(s-.4,1.9,2.6,i))P(r,[[t*(a-.05),.62,-c],[t*(a-.05),.62+i.gauss()*.006,-(c+e-.012)]],[.07,.2],ri,J(i),{edge:.2,closed:!0}),c+=e}for(let e=-a-.06;e<a+.04;){let t=Math.min(i.range(.19,.25),a+.06-e),[n,c,l]=[e,i.gauss()*.004,J(i,[.22,.205,.185])];r.sheet(2,6,l,(e,r,i)=>{i.x=n+t-t*e/2,i.y=o+c+(e===1?0:.012),i.z=-(s*r)/6,i.joint=e===1?0:.8}),e+=t}e.sheet(1,4,{tone:[.02,.02,.02],number:0},(e,t,n)=>[n.x,n.y,n.z]=[(1-e*2)*(a+.3),o+.05,-(s*t)/4]);for(let e=0;e<6;e++){let t=-(.55+e*1.42);P(r,[[-a-.05,o-.1,t],[0,o-.115+i.gauss()*.006,t],[a+.05,o-.1,t]],[.17,.24],W,J(i,[.19,.175,.16]),{edge:.14})}let c=tn(0);for(let e=0;e<14;e++){let t=2*a/14,n=-a+e*t,s=i.gauss()*.004;r.sheet(3,3,J(i,[.21,.2,.18]),(e,r,i)=>{let a=e===0||e===3;[i.x,i.y,i.z]=c(n+[0,.012,t-.012,t][e],G+(o-G)*r/3,.02+s-(a?.014:0)),i.joint=a?.8:0})}for(let e of[.45,1.6,2.75])P(r,[c(-a,e,.06),c(a,e,.06)],[.06,.18],W,J(i),{edge:.15});let l=tn(s),u=(e,t)=>[-t,-e];Y(e,l,u(a,z.back),[G,B.high],i,{cell:1.5}),Y(e,l,u(B.left,-a),[G,B.high],i,{cell:1.5}),Y(e,l,[-a,a],[o+.34,B.high],i,{cell:1.5}),P(t,[[-a-.35,o+.17,-s+.1],[a+.35,o+.17,-s+.1]],[.36,.34],W,K(i),{edge:.06,closed:!0});let d=B.left-.1;for(let e of it(z.back-d,.9,1.3,i)){let n=B.high+.05+i.gauss()*.006;P(t,[[d+.006,n,-s+.1],[d+e-.006,n+i.gauss()*.006,-s+.1]],[.5,.11],W,K(i,[.4,.4,.4]),{edge:.14,closed:!0}),d+=e}Y(e,(e,t,n)=>[B.left-n,t,-s+.4-e],[0,.4],[G,B.high],i),ci(n,[3.4,B.high-.1,-s-.11],i)}function ci(e,[t,n,r],i,a=[0,0,-1]){let[o,s]=[.055,q(i,[.36,.35,.35])];M(e,[[t,n,r],[t,n*.5,r],[t,.26,r],[t+a[0]*.05,.16,r+a[2]*.05],[t+a[0]*.17,.1,r+a[2]*.17]],o,s,{sides:8});for(let i=.7;i<n;i+=2.05)M(e,[[t,i-.05,r],[t,i+.05,r]],o*1.3,s,{sides:8,closed:!0})}var li={joint:.014,groove:.045,round:.016,cell:1.6,rough:.003},X={sill:6.75,high:1.35};function ui({brick:e,concrete:t,iron:n,panes:r},i,a,o,s=!0){let c=Math.round(a/z.panel),l=a/c,{plinth:u,high:d}=z;Y(e,i,[-a/2,a/2],[G,u],o,{cell:1.6,tone:.36}),P(t,[i(-a/2,u,0),i(a/2,u,0)],[.09,.09],[0,1,0],K(o,[.38,.38,.38]),{edge:.2});let f=(e,n,r)=>{let s=o.gauss()*.006,c=K(o,[.435,.42,.455],.075);t.block(l,r-n,c,li,o,(t,r,o,c)=>{[c.x,c.y,c.z]=i(-a/2+e*l+t,n+r,o+s-.02)})};for(let e=0;e<c;e++){if(!(s&&e%4==2)){f(e,u+.05,d);continue}f(e,u+.05,X.sill),f(e,X.sill+X.high,d);let c=-a/2+(e+.5)*l,p=l/2-.02,[m,h]=[X.sill+.02,X.sill+X.high-.02];t.sheet(4,1,{tone:[.2,.195,.205],number:.1},(e,t,n)=>{let[r,a]=[[-p,h],[-p,m],[p,m],[p,h],[-p,h]][4-e];[n.x,n.y,n.z]=i(c+r,a,t?0:-.22)}),t.sheet(1,1,{tone:[.02,.02,.022],number:.3},(e,t,n)=>{[n.x,n.y,n.z]=i(c+(e*2-1)*p,t?h:m,-.21)});let g=q(o,[.3,.3,.31]),_=i(0,0,1).map((e,t)=>e-i(0,0,0)[t]);for(let e of[-p,-p/3,p/3,p])P(n,[i(c+e,m,-.12),i(c+e,h,-.12)],[.03,.035],_,g,{edge:0});for(let e of[m,(m+h)/2,h])P(n,[i(c-p,e,-.12),i(c+p,e,-.12)],[.03,.035],_,g,{edge:0});for(let e=0;e<3;e++)for(let t=0;t<2;t++){if(o.chance(.12))continue;let[n,a]=[c-p+e*2*p/3+.02,m+t*(h-m)/2+.02],[s,l]=[n+2*p/3-.04,a+(h-m)/2-.04];r.push({corners:[i(n,a,-.12),i(s,a,-.12),i(s,l,-.12),i(n,l,-.12)],broken:o.chance(.25)?o.range(.2,.8):0})}}P(n,[i(-a/2-.05,d+.03,0),i(0,d+.03,0),i(a/2+.05,d+.03,0)],[.12,.16],[0,1,0],q(o,[.34,.34,.35]),{edge:.12,closed:!0})}function di(e,t){let{x:n,from:r,to:i,back:a,high:o}=z;ui(e,en(1,n,(r+i)/2),i-r,t.fork(`long`)),ui(e,(e,t,i)=>dt(r)(e+(n+a)/2,t,i),a-n,t.fork(`step`),!1),ui(e,en(1,a,(R.length+r)/2),r-R.length,t.fork(`near`));let s=(e,t,r)=>[n+e,t,-i-r];e.concrete.sheet(1,1,K(t),(e,t,n)=>[n.x,n.y,n.z]=s(e?0:8,t?o:G,0));for(let r of[22.7,33.9,45.6])ci(e.iron,[n-.12,o-.1,-r],t,[-1,0,0]);M(e.iron,[[n-.05,3.62,-21.1],[n-.05,3.6,-28],[n-.05,3.63,-38],[n-.05,3.61,-46.6]],.022,q(t,[.3,.3,.3]),{sides:5}),M(e.iron,[[n-.02,5.35,-40],[n-.5,5.62,-40],[n-.95,5.66,-40]],.028,q(t),{sides:6}),st(e.iron,[[.05,.16],[.09,.1],[.24,0],[.23,-.012],[.02,.03]],12,q(t,[.32,.34,.33]),F([n-.98,5.5,-40]))}function ea({brick:e,concrete:t,iron:n,wood:r},i){let{s:a,left:o,high:s,deep:c,half:l,door:u}=V,d=dt(a),f=.42;Y(e,d,[o,-l],[G,s],i,{cell:.7,tone:f}),Y(e,d,[l,z.x+.02],[G,s],i,{cell:.9,tone:f}),Y(e,d,[-l,l],[u+.2,s],i,{cell:.7,tone:f});let p=(e,t,n)=>[o-n,t,-a-c/2+e-0];e.sheet(4,4,ii(i,f),(e,t,n)=>{[n.x,n.y,n.z]=p(-c/2+c*e/4,G+(s-G)*t/4,0)});for(let t of[-1,1])e.sheet(2,3,ii(i,.34),(e,n,r)=>{[r.x,r.y,r.z]=[t*l,G+(u-G)*n/3,-a-.95*(t<0?e:2-e)]});e.sheet(1,1,{tone:[.03,.03,.03],number:0},(e,t,n)=>[n.x,n.y,n.z]=d((e*2-1)*l,t?u:G,-1.88)),e.sheet(1,1,{tone:[.1,.1,.1],number:0},(e,t,n)=>[n.x,n.y,n.z]=[(1-e*2)*l,u,-a-1.9*t]),P(t,[d(-l-.24,u+.1,-.08),d(l+.24,u+.1,-.08)],[.22,.2],W,K(i),{edge:.06,closed:!0});let[m,h,g,_]=[2.75,1.42,.52,.42];P(t,[d(m-g-.1,h-.05,.03),d(m+g+.1,h-.05,.03)],[.16,.09],W,K(i),{edge:.08,closed:!0}),P(t,[d(m-g-.12,h+2*_+.08,.004),d(m+g+.12,h+2*_+.08,.004)],[.1,.17],W,K(i),{edge:.06,closed:!0}),e.sheet(1,1,{tone:[.022,.024,.028],number:0},(e,t,n)=>[n.x,n.y,n.z]=d(m+(e*2-1)*g,h+t*2*_,.012));for(let e=0;e<=5;e++)P(n,[d(m-g+e*2*g/5,h,.03),d(m-g+e*2*g/5,h+2*_,.03)],[.022,.022],ri,q(i),{edge:0});P(n,[d(m-g,h+_,.036),d(m+g,h+_,.036)],[.012,.035],W,q(i),{edge:0}),P(r,[[-l+.035,.03,-a-.55],[-l+.035,u-.03,-a-.55]],[.045,.86],ri,J(i,[.23,.25,.24]),{edge:.05,closed:!0});let v=(o+z.x)/2;t.block(z.x-o+.28,.2,K(i,[.42,.42,.43]),{...li,cell:2.4,groove:.004},i,(e,t,n,r)=>{[r.x,r.y,r.z]=[o-.28+e,s+t,-a+.3+n]}),t.sheet(6,3,K(i,[.36,.37,.36]),(e,t,n)=>[n.x,n.y,n.z]=[o-.28+(z.x-o+.28)*e/6,s+.2,-a+.29-(c+.3)*t/3]),t.sheet(6,1,K(i,[.3,.3,.3]),(e,t,n)=>[n.x,n.y,n.z]=[z.x-(z.x-o+.28)*e/6,s,-a+.29-.31*t]),t.sheet(1,1,K(i,[.4,.4,.4]),(e,t,n)=>[n.x,n.y,n.z]=[o-.28,s+.2*t,-a-c+(c+.29)*e]),t.sheet(1,1,K(i,[.3,.3,.3]),(e,t,n)=>[n.x,n.y,n.z]=[o-.28*e,s,-a+.29-(c+.29)*t]),P(t,[d(-l-.12,.012,.02),d(l+.12,.012,.02)],[.44,.09],W,K(i,[.47,.47,.46]),{edge:.2,closed:!0});let y=[H.x,H.y,-H.s];M(n,[[y[0],y[1]+.02,-a],[y[0],y[1]+.02,-a+.05]],.085,q(i),{sides:12,closed:!0});for(let e=0;e<4;e++){let t=e/4*Math.PI+.4,[r,o]=[Math.cos(t)*.066,Math.sin(t)*.066];P(n,[[y[0]+r,y[1]+o,-a+.05],[y[0]+r,y[1]+o,-a+.19],[y[0],y[1],-a+.235],[y[0]-r,y[1]-o,-a+.19],[y[0]-r,y[1]-o,-a+.05]],[.006,.006],[-Math.sin(t),Math.cos(t),0],q(i),{edge:0})}M(n,[[y[0]+.02,H.y+.1,-a+.03],[y[0]+.02,s-.02,-a+.03]],.012,q(i),{sides:5}),ci(n,[v+1.4,s+.05,-a+.09],i,[0,0,1])}function ta({iron:e,wood:t},n){for(let[r,i,a]of or){let o=n.gauss()*.012;M(t,[[r,-.1,-i],[r+o*a*.5,a/2,-i],[r+o*a,a,-i]],e=>.135-.045*e,J(n,[.17,.155,.14]),{sides:8,closed:!0});for(let[s,c]of[[.3,.95],[.78,.8]]){let[l,u]=[r+o*(a-s),a-s];P(t,[[l-c,u,-i+.14],[l+c,u,-i+.14]],[.09,.11],W,J(n),{edge:.12,closed:!0});for(let t of[-.85,-.45,.45,.85])st(e,[[.02,0],[.03,.04],[.045,.06],[.03,.1],[.04,.13],[0,.16]],6,q(n,[.62,.62,.6]),F([l+t*c,u+.055,-i+.14]))}}let r=(t,r)=>M(e,[[t,-.1,-r],[t,U.high+.06,-r]],.028,q(n,[.34,.34,.34]),{sides:5,closed:!0});for(let e=9.4;e<U.far;e+=2.9)r(U.left,e);for(let e=U.left;e<z.x;e+=2.9)r(e,U.far)}function na({iron:e,wood:t,concrete:n,brick:r},i){let[a,o]=[-6.05,18.6];for(let[e,n]of[[0,5],[1,4],[2,2]])for(let r=0;r<n;r++){let s=[a+(r-(n-1)/2)*.33+i.gauss()*.025,.08+e*.155,-o+i.gauss()*.14];N(t,[.25,.145,2.5],F(s,i.gauss()*.045,0,0),J(i,[.15,.135,.12]),i,{breaks:2,worn:.08,lean:.02})}let s=(t,n,r,a=0)=>{st(e,[[0,.02],[.27,.02],[.285,0],[.292,.02],[.285,.05],[.285,.28],[.297,.295],[.285,.31],[.285,.57],[.297,.585],[.285,.6],[.285,.83],[.292,.86],[.285,.88],[.27,.86],[0,.855]],16,q(i,r),F([t,a?.29:0,-n],i.range(0,6),a))};s(12.4,20.3,[.42,.22,.15]),s(11.7,20.5,[.22,.3,.4]),s(12.3,19.6,[.27,.27,.25]),s(10.4,19.9,[.4,.22,.15],Math.PI/2),M(e,[[4.75,-.1,-44.3],[4.75,1.15,-44.3]],.075,{tone:[.95,.72,.16],number:i.next()},{sides:10,closed:!0});for(let[e,t]of[[z.x-.2,z.from-.15],[V.left-.14,V.s-.14]])N(n,[.36,.66,.36],F([e,.28,-t],i.gauss()*.1,0,0),K(i),i,{breaks:3,worn:.12});let[c,l,u]=[-5.85,24.6,3.75],d=()=>q(i,[.3,.31,.32]);st(e,[[.3,0],[.3,.1],[.22,.14],[.17,.2],[.15,.32],[.13,1.6],[.15,1.63],[.15,1.7],[.12,1.73],[.11,u-.2],[.16,u-.14],[.16,u+.06],[.05,u+.16],[0,u+.34]],12,d(),F([c,0,-l])),M(e,[[c,u-.05,-l],[c+.8,u+.02,-l+.1],[c+1.65,u,-l+.2],[c+2.05,u-.12,-l+.25],[c+2.12,u-.45,-l+.26]],e=>.1-.012*e,d(),{sides:10}),M(e,[[c+.05,u-.9,-l],[c+1.1,u-.08,-l+.13]],.022,d(),{sides:5}),M(e,[[c,1.05,-l+.13],[c,1.05,-l+.3]],.02,d(),{sides:5}),M(e,Array.from({length:15},(e,t)=>[c+Math.cos(t/14*Math.PI*2)*.19,1.05+Math.sin(t/14*Math.PI*2)*.19,-l+.31]),.014,d(),{sides:5,side:W});for(let e=0;e<26;e++){let[t,n]=e%2?[z.x-.15-Math.abs(i.gauss())*.35,i.range(21.5,30.5)]:[i.range(-14,12),R.length+.2+Math.abs(i.gauss())*.4];Math.abs(t)<1.7||N(r,[.23*i.range(.4,1),.07,.11],F([t,.03,-n],i.range(0,6.3),i.gauss()*.2,i.gauss()*.2),ii(i,.42),i,{small:!0,breaks:2,worn:.09})}}function ra(e,t){let n=(n,r,i,a)=>{for(let o=0;o<a;o++){let a=t.range(.7,1.25),o=t.chance(.45);e.push({kind:`blade`,root:[n+t.gauss()*.05,0,-r+t.gauss()*.05],yaw:t.range(0,6.3),lift:t.range(1,1.5),bend:t.range(.3,1.5),length:i*t.range(.6,1.2),width:.006,loose:.1,colour:o?[.15*a,.125*a,.075*a]:[.05*a,.066*a,.03*a],open:.8})}};for(let e=21.4;e<46;e+=t.range(.22,.8))(e<V.s-.2||e>V.s+V.deep)&&n(z.x-.04-Math.abs(t.gauss())*.07,e,t.range(.1,.34),7);for(let e=0;e<60;e++){let[e,r]=[t.range(B.left+.5,z.back-.4),R.length+.04+Math.abs(t.gauss())*.05];Math.abs(e)>1.75&&n(e,r,t.range(.1,.36),6)}for(let e=0;e<90;e++)n(U.left+t.gauss()*.4,t.range(9,U.far),t.range(.25,.7),8);let r=(n,r,i,a)=>{for(let o=0;o<a;o++){let[a,o]=[t.range(0,Math.PI*2),t.next()],s=i*.52*Math.sqrt(t.next())*Math.sin(Math.PI*(.16+.8*o)),c=.55+.6*o+t.range(-.15,.15);e.push({kind:`ivy`,root:[n+Math.cos(a)*s,i*o,-r+Math.sin(a)*s],yaw:t.range(0,6.3),lift:t.range(-.5,.9),bend:t.range(0,.6),roll:t.gauss()*.5,length:t.range(.11,.19),width:t.range(.1,.17),loose:.1,colour:[.04*c,.054*c,.026*c],open:.35+.65*o})}};r(4.6,46.8,2.1,260),r(3.4,47.7,1.6,180),r(12.1,9,1.7,200)}L.start,L.stair;var ia=`#include "seen"
in vec3 vPos;
in vec2 vAt;
in float vThere;
layout(location = 0) out vec4 outColor;
void main() {
  // None falls in the gateway, nor in the porch.
  bool dry = inPassage(vPos) || (vPos.z < uStep.w && vPos.x > uPorch.x && vPos.y < uPorch.y);
  float there = vThere * (1.0 - vAt.x * vAt.x) * smoothstep(0.0, 0.2, vAt.y) * smoothstep(1.0, 0.6, vAt.y);
  if (dry || there <= 0.002) discard;
  // A drop holds the whole sky, upside down.
  outColor = vec4(uSky * 0.28 * there * 0.40, there * 0.40);
}
`,aa=`// Thin rain round the lens: every drop is a short streak that keeps falling through the same box.
in vec2 corner;      // -1..1 across, 0..1 along
in vec4 iDrop;       // where it is in the box (0..1), and a number of its own
uniform float uTime;
uniform float uFocal;
out vec3 vPos;
out vec2 vAt;
out float vThere;
const vec3 BOX = vec3(8.0, 6.0, 9.0);
void main() {
  // They fall slowly, and the wind takes them along.
  vec3 fall = vec3(0.55 + 0.35 * sin(uTime * 0.31), -(3.1 + 1.6 * iDrop.w), 0.35);
  vec3 ahead = normalize(vec3(viewMatrix[0][2], 0.0, viewMatrix[2][2]) + 1e-5) * -3.6;
  vec3 middle = cameraPosition + ahead;
  vec3 at = mod(iDrop.xyz * BOX + fall * uTime - middle, BOX) - 0.5 * BOX + middle;
  vec3 toEye = cameraPosition - at;
  float d = length(toEye);
  // How far it falls while the picture is taken.
  vec3 streak = fall * (1.0 / 95.0);
  float thick = 0.0011, half_ = max(thick, 0.62 * d / uFocal);
  vPos = at + streak * corner.y + normalize(cross(streak, toEye)) * (corner.x * half_);
  vAt = corner;
  vThere = thick / half_ * smoothstep(0.35, 0.9, d) * smoothstep(5.2, 3.6, d) * step(0.02, vPos.y);
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,oa=class{mesh;time={value:0};constructor(e,t){let i=new r;i.setAttribute(`position`,new o(new Float32Array(12),3)),i.setAttribute(`corner`,new o(new Float32Array([-1,0,1,0,1,1,-1,1]),2)),i.setIndex([0,1,2,0,2,3]),i.setAttribute(`iDrop`,new n(new Float32Array(3600).map(()=>t.next()),4)),i.instanceCount=900,this.mesh=new u(i,new l({glslVersion:c,vertexShader:aa,fragmentShader:g(ia,{seen:b,...e.pieces}),side:2,uniforms:{...I,...x(e),uTime:this.time,uFocal:A},...k})),this.mesh.matrixAutoUpdate=!1,this.mesh.frustumCulled=!1,this.mesh.renderOrder=30,this.mesh.layers.set(1)}fall(e){this.time.value=e}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose()}},sa=`// The bulb over the door of the porch. The wall it hangs on keeps it from what lies behind.
uniform vec4 uBulb;        // where it is; how strong it burns
uniform vec3 uBulbColor;

vec3 lampsOn(vec3 P, vec3 N) {
  if (uBulb.w <= 0.0) return vec3(0.0);
  vec3 to = uBulb.xyz - P;
  float d2 = dot(to, to), c = dot(N, to) * inversesqrt(d2 + 1e-4);
  float past = smoothstep(-0.35, 0.10, P.z - uBulb.z + 0.2 + 0.4 * max(0.0, 2.2 - P.y));
  return uBulbColor * (uBulb.w * max(0.0, (c + 0.08) / 1.08) / (d2 + 0.02) * past);
}
`,ca=`// What keeps the sky from the yard: its own walls, the porch, and he himself. Each of the three
// places in the sky stands for a good part of it, so no shade here has an edge.
uniform vec4 uShed;       // the long wall: its x, z where it begins and where it ends, how high
uniform vec4 uStep;       // where the shed steps back to; z of the wall with the gateway, how high that is; z of the porch
uniform vec4 uPorch;      // the porch: its left corner, how high; the door: half its width, its height
uniform vec4 uBody;       // he: x, z, how wide with his wings, how high (0: he is not here)
uniform vec4 uLow;        // how far his hooves are above the ground
uniform vec4 uRoof;       // the wings when they are closed round somebody: where, how far they reach

float wallIn(vec3 P, vec3 way, float x, float z0, float z1, float high) {
  float t = (x - P.x) / way.x;
  if (t <= 0.0) return 0.0;
  vec3 at = P + way * t;
  float soft = 0.4 + 0.22 * t;
  return smoothstep(high + soft, high - soft, at.y) * smoothstep(z0 + soft, z0 - soft, at.z) * smoothstep(z1 - soft, z1 + soft, at.z);
}

vec3 skyPast(vec3 P) {
  vec3 seen = vec3(1.0);
  // The shed, on the right.
  seen.y *= 1.0 - 0.94 * max(wallIn(P, uPatch[1], uShed.x, uShed.y, uShed.z, uShed.w), wallIn(P, uPatch[1], uStep.x, uStep.y, uShed.y, uShed.w));
  // The wall behind whoever has come out of the gateway.
  float out_ = max(0.0, uStep.y - P.z);
  for (int i = 0; i < 2; i++) {
    float t = out_ / uPatch[i].z;
    seen[i] *= 1.0 - 0.94 * smoothstep(uStep.z + 0.4 + 0.2 * t, uStep.z - 0.4 - 0.2 * t, P.y + uPatch[i].y * t);
  }
  // The porch, and inside it nothing at all.
  float before = P.z - uStep.w;
  if (before < 3.0) {
    float t = before / -uPatch[2].z;
    if (before > 0.0) seen.z *= 1.0 - 0.9 * smoothstep(uPorch.y + 0.5, uPorch.y - 0.5, P.y + uPatch[2].y * t) * smoothstep(uPorch.x - 0.6, uPorch.x + 0.4, P.x);
    else if (abs(P.x) < uPorch.z + 0.02 && P.y < uPorch.w + 0.02) seen *= 0.55 * exp(before * 2.6) * smoothstep(-0.2, 1.4, P.y + 1.1);
  }
  if (uBody.w > 0.0) {
    vec2 to = uBody.xy - P.xz;
    for (int i = 0; i < 3; i++) {
      float flat_ = max(length(uPatch[i].xz), 0.05);
      vec2 way = uPatch[i].xz / flat_;
      float on = dot(to, way), beside = abs(to.x * way.y - to.y * way.x), high = P.y + max(on, 0.0) * uPatch[i].y / flat_;
      float soft = 0.5 + 0.22 * abs(on);
      seen[i] *= 1.0 - 0.80 * smoothstep(uBody.z + soft, uBody.z - soft, beside) * smoothstep(-1.4, 1.2, on)
        * smoothstep(uLow.x - 1.0, uLow.x + 0.4, high) * smoothstep(uBody.w + 1.5, uBody.w - 2.0, high);
    }
  }
  if (uRoof.w > 0.0) {
    vec3 to = P - uRoof.xyz;
    to.y *= 0.6;
    seen *= 1.0 - 0.86 * exp(-dot(to, to) / (uRoof.w * uRoof.w));
  }
  return seen;
}

float sunPast(vec3 P) { return 1.0; }
`,la=`// It comes out of the clouds: what is still up there looks as the sky does behind it.
#define TAP(uv) textureLod(tClouds, uv, 2.0)
#include "heaven"
uniform vec2 uCeiling;   // the height at which the clouds begin, and from which on nothing else is seen
vec3 cloudThere = vec3(0.0);

float veiled(vec3 P) {
  float ragged = 2.4 * sin(P.x * 0.31 + P.z * 0.17) + 1.6 * sin(P.x * 0.13 - P.z * 0.37 + 1.7);
  float lost = smoothstep(uCeiling.x, uCeiling.y, P.y + ragged);
  if (lost > 0.0) {
    float thick;
    cloudThere = heavenAt(normalize(P - cameraPosition), thick);
  }
  return lost;
}
#define uVeil cloudThere
`,ua=`// At the end of the binding there is nothing but light.
uniform vec3 uWhite;
layout(location = 0) out vec4 outColor;
void main() { outColor = vec4(uWhite, 0.0); }
`,da=`// The yard's ground: asphalt with its gravel worn bare, mended in pieces, two tracks let into it,
// concrete before the porch and along the shed; and on all of it water: a film that draws every
// light into a long smear, and puddles that hold the whole sky.
#include "seen"
#include "wet"
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
in vec2 vStone;
uniform sampler2D tMacro;
uniform sampler2D tAsphalt;   // asphalt-tile.frag.glsl
uniform float uTime;
uniform vec4 uTrack;       // x of both tracks; half the way between the rails; how wide a rail is
uniform vec4 uPools[7];    // where water stands: the middle (xz), half its width and its length
uniform vec4 uRings[4];    // where something came down (xz), how far the rings have run, how high they are
uniform vec2 uFence;       // x of the fence on the left; metres in of the one at the far end
uniform float uTremble;    // how much his voice shakes the water
uniform float uPast;       // how much of his own light gets past the feathers to the water
uniform vec4 uSoles[8];    // where something stands: xz, radius, how firmly
layout(location = 0) out vec4 outColor;

vec2 ringed(vec2 p) {
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    if (uRings[i].w <= 0.0) continue;
    vec2 to = p - uRings[i].xy;
    float r = length(to) + 1e-3, behind = uRings[i].z - r;
    float train = smoothstep(-0.25, 0.2, behind) * exp(-max(behind, 0.0) * 0.55);
    slope += to / r * (sin(behind * mix(5.0, 11.0, clamp(behind / 4.0, 0.0, 1.0))) * train * uRings[i].w / (1.0 + 0.22 * r));
  }
  return slope;
}

// 1 between two edges, soft over what one pixel covers.
float band(float x, float from, float to, float soft) {
  return clamp((x - from) / soft + 0.5, 0.0, 1.0) * clamp((to - x) / soft + 0.5, 0.0, 1.0);
}

void main() {
  vec3 N = vec3(0.0, 1.0, 0.0), toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  vec2 p = vPos.xz;
  float s = -p.y;
  vec2 px = dFdx(p), py = dFdy(p);
  float grainX = abs(px.x) + abs(py.x) + 0.002, grainS = abs(px.y) + abs(py.y) + 0.002;
  bool within = inPassage(vPos);
  vec4 slow = texture(tMacro, p * 0.031 + 0.13), mid = texture(tMacro, p * 0.133 + 0.4), quick = texture(tMacro, p * 0.61);

  // ---- asphalt
  vec4 stones = texture(tAsphalt, p / 1.05), coarse = texture(tAsphalt, p.yx / 1.71 + 0.37);
  float gravel = stones.a;
  vec2 lean = (stones.gb - 0.5) * 1.1;
  float pale = mix(stones.r, coarse.r, 0.35);
  vec3 color = mix(vec3(0.0165, 0.0165, 0.0178), vec3(0.205, 0.196, 0.186), pale * (0.55 + 0.45 * smoothstep(0.30, 0.62, mid.a)));
  color *= 0.72 + 0.56 * slow.a;
  // Mended: pieces cut out and filled again, darker or paler, with a seam of tar.
  vec2 cell = vec2(3.7, 5.2);
  float column = floor((p.x + 1.9) / cell.x), shift = 2.3 * number2(vec2(column, 5.0));
  vec2 field = vec2(column, floor((s + shift) / cell.y));
  vec2 in_ = vec2(fract((p.x + 1.9) / cell.x), fract((s + shift) / cell.y)) * cell;
  float chosen = step(0.62, number2(field + 1.7));
  vec2 size = cell * vec2(0.45 + 0.4 * number2(field + 3.1), 0.35 + 0.45 * number2(field + 6.3));
  vec2 hem = min(in_ - 0.35, size - in_);
  float inside = min(hem.x, hem.y) + 0.03 * (quick.g - 0.5);
  float mended = chosen * smoothstep(-0.01, 0.01, inside);
  color *= mix(1.0, 0.50 + 0.85 * number2(field + 9.0), mended);
  float seam = chosen * band(inside, -0.022, 0.022, max(grainX, 0.012));
  // A trench that was dug across and filled.
  float trench = abs(s - 13.35 - 0.075 * p.x + 0.05 * (quick.r - 0.5));
  color *= mix(1.0, 0.60, smoothstep(0.42, 0.40, trench));
  seam = max(seam, band(trench, 0.40, 0.44, max(grainS, 0.012)));
  // Cracks that were poured out with tar.
  float crack = abs(p.x - 2.1 + 1.7 * (texture(tMacro, vec2(0.3, s * 0.019)).r - 0.5) + 0.16 * (quick.b - 0.5));
  seam = max(seam, band(crack, -0.02, 0.02, max(grainX, 0.012)) * smoothstep(0.42, 0.50, texture(tMacro, vec2(0.7, s * 0.043)).g));
  color = mix(color, vec3(0.0095), seam * 0.9);
  lean *= 1.0 - 0.8 * seam;
  float high = gravel, open = 1.0, rough = 0.62;

  // ---- concrete: before the porch, and along the foot of the shed
  float along = p.x - (uShed.x - 1.05) + 0.05 * (quick.a - 0.5);
  float apron = max(band(along, 0.0, 9.0, max(grainX, 0.01)) * step(p.y, uShed.y),
    band(p.x, uPorch.x - 0.42, 9.0, max(grainX, 0.01)) * band(s, -uStep.w - 2.6 + 0.04 * (quick.r - 0.5), 60.0, max(grainS, 0.01)) * step(uStep.w - 4.0, p.y));
  if (within) apron = 0.0;
  if (apron > 0.0) {
    vec2 plate = vec2(p.x - uPorch.x, s) / vec2(2.35, 1.9);
    vec2 edge = (0.5 - abs(fract(plate) - 0.5)) * vec2(2.35, 1.9);
    float joint = max(band(edge.x, -1.0, 0.012, max(grainX, 0.01)), band(edge.y, -1.0, 0.012, max(grainS, 0.01)));
    vec3 cement = vec3(0.158, 0.153, 0.147) * (0.62 + 0.38 * number2(floor(plate) + 2.0)) * (0.55 + 0.9 * mid.r) * (0.86 + 0.28 * pale);
    color = mix(color, mix(cement, vec3(0.012), joint * 0.85), apron);
    lean *= 1.0 - 0.7 * apron;
    high = mix(high, 0.55 + 0.25 * (quick.g - 0.5) - 0.8 * joint, apron);
  }

  // ---- the tracks
  float steel = 0.0;
  for (int i = 0; i < 2; i++) {
    float away = abs(p.x - uTrack[i]) - uTrack.z;
    float head = band(away, 0.0, uTrack.w, grainX), groove = band(away, -0.055, 0.0, grainX), beside = band(away, uTrack.w, uTrack.w + 0.03, grainX);
    // Along them the ground is dirt more than anything, and it has sunk.
    float dirt = smoothstep(0.42, 0.06, abs(away)) * smoothstep(0.34, 0.58, mid.b + 0.2 * (quick.r - 0.5));
    color = mix(color, vec3(0.030, 0.025, 0.018) * (0.6 + 0.8 * quick.a), dirt * 0.8);
    color = mix(color, vec3(0.008, 0.0075, 0.007), max(groove, beside * 0.7));
    high -= 0.45 * groove + 0.10 * dirt;
    vec3 iron = mix(vec3(0.115, 0.062, 0.036), vec3(0.060, 0.056, 0.054), smoothstep(0.35, 0.60, slow.g + 0.3 * (quick.g - 0.5)));
    color = mix(color, iron, head);
    steel = max(steel, head);
  }
  lean *= 1.0 - steel;
  high = mix(high, 0.72, steel);

  // Moss and mud where nobody walks.
  float foot = 9.0;
  if (p.y < uShed.y) foot = min(foot, uShed.x - p.x);
  else if (!within) foot = min(foot, min(uStep.x - p.x, p.x > uShed.x ? p.y - uShed.y : 9.0));
  if (!within) foot = min(foot, abs(uStep.y - p.y));
  if (p.y > uStep.w && p.x > uPorch.x) foot = min(foot, p.y - uStep.w);
  if (within) foot = min(foot, uMouth.x - abs(p.x));
  float moss = smoothstep(0.55, 0.0, foot + 0.35 * (quick.b - 0.5)) * smoothstep(0.35, 0.60, mid.g + 0.25 * (quick.a - 0.5));
  color = mix(color, vec3(0.026, 0.031, 0.013) * (0.5 + quick.r), moss * 0.8);
  open *= mix(0.42, 1.0, smoothstep(-0.05, 0.75, foot));

  // Beyond the fence nobody ever laid anything: rank grass, black with wet.
  float wild = within ? 0.0 : max(smoothstep(uFence.x + 0.5, uFence.x - 0.5, p.x + 0.9 * (quick.r - 0.5)), smoothstep(uFence.y - 0.6, uFence.y + 0.5, s + 0.9 * (quick.g - 0.5)));
  if (wild > 0.0) {
    vec3 grass = mix(vec3(0.030, 0.034, 0.016), vec3(0.074, 0.063, 0.034), smoothstep(0.35, 0.70, mid.a + 0.35 * (quick.b - 0.5))) * (0.45 + quick.a);
    color = mix(color, grass, wild);
    lean *= 1.0 - 0.6 * wild;
  }

  // ---- water
  float stands = -1.0;
  vec2 bent = p + (mid.rg - 0.5) * 1.5 + (quick.rg - 0.5) * 0.34;
  for (int i = 0; i < 7; i++) {
    vec2 q = (bent - uPools[i].xy) / uPools[i].zw;
    stands = max(stands, 1.0 - dot(q, q));
  }
  float hollow = (slow.r - 0.5) * 3.1 + (mid.b - 0.5) * 1.5 - 0.62;
  float depth = max(stands, hollow) - 0.55 * (high - 0.40) - 0.25 * apron - 1.2 * moss - 3.0 * wild;
  if (within) depth = (mid.b - 0.5) * 1.6 + (slow.r - 0.5) - 0.30 - 0.5 * (high - 0.4);
  float water = smoothstep(-0.05, 0.10, depth);
  float film = (within ? smoothstep(3.0, 7.6, s) * 0.8 : 1.0) * (0.62 + 0.38 * smoothstep(-0.9, 0.0, depth)) * (1.0 - 0.6 * moss) * (1.0 - 0.94 * wild);
  color *= mix(1.0, 0.44, film);
  // Through the shallow rim one still sees the stones, farther in it is black.
  color *= mix(1.0, 0.42, smoothstep(0.0, 0.7, depth));

  for (int i = 0; i < 8; i++) {
    if (uSoles[i].w <= 0.0) continue;
    vec2 to = p - uSoles[i].xy;
    float r2 = dot(to, to) / (uSoles[i].z * uSoles[i].z);
    open *= 1.0 - uSoles[i].w * (0.72 * exp(-r2 * 1.6) + 0.26 * exp(-r2 * 0.18));
  }

  vec3 lies = normalize(N + vec3(lean.x, 0.0, lean.y) * (1.0 - water));
  vec3 lit = color * dayAcross(vPos, lies, open);
  if (uTorch + uFlash > 0.0 && d < 18.0) lit += byPhone(vPos, lies, V, color, mix(0.42, 0.20, film), 0.05, open);

  // ---- what stands in it. The film follows the gravel, so what is mirrored is drawn out toward whoever looks.
  vec2 swell = vec2(0.0);
  if (water > 0.0) {
    swell = (texture(tMacro, p * 1.3 + uTime * vec2(0.024, 0.015)).rg - 0.5) * 0.009 + (texture(tMacro, p * 4.1 + uTime * vec2(-0.06, 0.09)).rg - 0.5) * 0.006;
    // The rings of the rain are a hand wide: gone before one pixel would hold half of one.
    swell += drops(p, uTime, 1.7) * smoothstep(0.050, 0.018, max(grainX, grainS)) + ringed(p);
    swell += (texture(tMacro, p * 3.3 + uTime * vec2(0.37, -0.29)).ba - 0.5) * 0.075 * uTremble;
  }
  vec2 rises = (texture(tMacro, p * 0.93 + 0.7).rg - 0.5) * 0.045 + lean * 0.10;
  vec3 M = normalize(N + vec3(mix(rises, swell, water), 0.0).xzy);
  vec3 toward = normalize(vec3(V.x, 0.0, V.z) + 1e-5);
  float spread = mix(mix(0.110, 0.060, film), 0.008, water);
  float jitter = number2(floor(gl_FragCoord.xy)) - 0.5;
  vec3 image = vec3(0.0);
  float all = 0.0;
  for (int i = 0; i < 5; i++) {
    float t = (float(i) - 2.0 + jitter) * 0.5, weight = exp(-t * t * 1.7);
    vec3 R = reflect(-V, normalize(M + toward * (t * spread)));
    image += (min(imageAt(vPos, R, 26.0, mix(2.0, 0.3, water)), 30.0) + (uSunLight.g > 0.0 ? min(sunInWater(vPos, R) * uPast, vec3(30.0)) : vec3(0.0))) * weight;
    all += weight;
  }
  image /= all;
  if (within) image *= smoothstep(-0.3, 1.0, s - 1.0);
  float shines = mirrors(normalize(mix(N, V, 0.02)), V) * mix(film * mix(0.78, 0.55, apron) * mix(0.70, 1.0, high), 1.0, water) * mix(open, 1.0, 0.5);
  // Iron mirrors from every side, but it is not clean.
  shines = mix(shines, 0.12 + 0.62 * shines, steel * (1.0 - water));
  outColor = throughDay(lit + image * min(shines, 0.92), d, vPos);
}
`,eo=8.5,to=.14,no=.48,ro=40,io=92,ao=1.3,oo=1.15,so=.8,co={upTo:.74,seconds:4.35},lo=[1.3,2.35,3.4],uo=[1,.34,.94],es=1.2,ts=.17,ns=.045,rs=e=>.5-Math.sin(Math.asin(D(1-2*e,-1,1))/3),is=()=>({came:0,rise:ro,back:io,crouch:0,lean:0,struck:-9,stepped:-9,answered:0,blow:-1,since:0,open:[0,0],raised:0,over:[0,0],tight:0,opened:0,answers:[0,0,0],glow:0,white:0});function as({presence:e,voice:t,notches:n,binding:r},i,a,o=0){let s=a.came=e>0?D(rs(e)-ns*Math.max(0,o-.3)):0,c=D((s-to)/.33999999999999997);a.struck=(s-no)*eo,a.stepped=(s-so)*eo;let l=a.crouch=E(no,.492,s)*(1-os(D((s-.555)/.165))),u=E(.7150000000000001,so,s);a.rise=ro*(1-c*c)-ao*l+.055*Math.sin(Math.PI*u)*(u<1),a.back=io*(1-c)+oo*(1-u);let d=a.stepped>0?.012*Math.sin(a.stepped*5)*Math.exp(-a.stepped*2.2):0;a.lean=ts*E(.02,.52,r)+.0035*Math.sin(i*.43)+.01*t+d+.06*l,a.open[0]=D((s-.6)/.27),a.open[1]=D((s-.555)/.25),a.opened=D((s-.75)/.23)*(1-.75*E(.55,.74,r)),a.raised=0;for(let e=0;e<3;e++){let t=D(n-e);a.raised+=O(t),a.answers[e]=E(.25,1,t)}a.answered=n%1>0?es*rs(n%1):0;let f=co.seconds*rs(D(r/co.upTo));return a.blow=lo.filter(e=>f>e).length-1,a.since=a.blow<0?0:f-lo[a.blow],a.over[1]=O(D((r-.02)/.23)),a.over[0]=O(D((r-.24)/.26)),a.tight=O(D((r-.52)/.22)),a.glow=E(.52,.66,r)*(.35+.65*E(.48,.76,r))+5*E(.76,1,r)**2,a.white=E(.79,1,r)**2,a}var os=e=>e*e*(3-2*e),ss=[`left`,`right`,`lowLeft`,`lowRight`],Z=e=>e.map(([e,t,n,r,i,a])=>[-e,t,n,-r,i,a]),cs={light:1,folded:[[.6,5.45,-.55,.6,.3,-.7],[1.22,6.95,-.15,.95,.3,.1],[1.1,6.3,.95,.75,.2,.65],[.78,4.7,1.45,.45,.05,.9],[.42,3,1.5,.25,0,.97]],hung:[[.61,5.45,-.58,.3,.2,-.9],[1.8,6.85,-.45,.75,.3,-.5],[2.6,6.45,.15,.95,.15,-.15],[2.95,5.05,.6,1,.05,.05],[3,3.45,.7,1,0,.05]],spread:[[.62,5.45,-.6,0,.1,-1],[2.05,6.55,-.85,.1,.1,-1],[3.45,7.2,-.75,.15,.1,-1],[4.6,7.35,-.55,.2,.05,-1],[5.6,7,-.3,.25,0,-1]],rest:[[.62,5.45,-.6,0,.1,-1],[1.18,6.85,-.95,-.12,.08,-1],[1.42,8.35,-1.1,-.1,.06,-1],[1.72,9.85,-1.12,-.05,.04,-1],[2.22,11.2,-1.05,0,.02,-1]],raised:[[.62,5.45,-.6,0,.1,-1],[1.5,7.02,-.86,-.08,.08,-1],[2.2,8.7,-.86,-.02,.04,-1],[3.02,10.3,-.7,.05,0,-1],[4.02,11.65,-.42,.14,-.05,-1]],narrow:[[.62,5.45,-.6,0,.1,-1],[1.18,6.85,-.95,-.12,.08,-1],[1.42,8.35,-1.1,-.1,.06,-1],[1.72,9.85,-1.12,-.05,.04,-1],[2.22,11.2,-1.05,0,.02,-1]],over:[[.62,5.45,-.45,.4,.8,-.4],[2.1,6.15,.45,.6,.8,0],[2.65,5.65,2.05,.85,.5,.15],[2.25,4.45,3.45,.75,.35,.55],[1.35,3.15,4.25,.45,.2,.87]],tight:[[.62,5.45,-.45,.4,.8,-.4],[1.9,5.95,.55,.6,.8,0],[2.1,5.1,2.05,.85,.5,.15],[1.6,3.75,3.2,.7,.35,.62],[.72,2.45,3.7,.35,.2,.92]]},ls={light:.62,folded:[[.72,5.25,-.6,.5,.1,-.85],[1.5,5.1,-.25,.97,.1,-.1],[1.62,3.85,.55,.9,0,.4],[1.28,2.55,1.1,.7,0,.7],[.8,1.4,1.3,.45,0,.9]],spread:[[.74,5.25,-.62,0,.1,-1],[1.95,6.05,-.75,.05,.1,-1],[3.25,6.35,-.6,.1,.05,-1],[4.4,6,-.35,.15,0,-1],[5.2,5.15,-.05,.25,0,-1]],rest:[[.74,5.25,-.62,0,.1,-1],[1.8,5.72,-.85,0,.08,-1],[2.95,5.8,-.9,.05,.05,-1],[4.05,5.45,-.8,.1,0,-1],[4.95,4.75,-.62,.2,0,-1]],raised:[[.74,5.25,-.62,0,.1,-1],[1.8,6,-.5,.25,.1,-.95],[2.95,6.3,.1,.5,.05,-.85],[3.85,6.15,1,.72,0,-.65],[4.35,5.55,1.95,.9,0,-.4]],narrow:[[.74,5.25,-.62,0,.1,-1],[1.75,5.75,-.55,.25,.1,-.95],[2.85,5.7,.05,.5,.05,-.85],[3.65,5.2,.95,.72,0,-.65],[4.05,4.4,1.85,.9,0,-.4]],over:[[.74,5.25,-.5,.6,.6,-.5],[2.05,5,.35,.85,.5,-.1],[2.45,3.85,1.65,.95,.25,.1],[2.05,2.75,2.85,.85,.15,.45],[1.25,1.95,3.55,.55,.1,.8]],tight:[[.74,5.25,-.5,.6,.6,-.5],[1.75,4.8,.45,.85,.5,-.1],[1.85,3.45,1.7,.95,.25,.1],[1.42,2.25,2.7,.8,.15,.55],[.68,1.4,3.15,.45,.1,.88]]},us=e=>({light:e.light,folded:Z(e.folded),hung:e.hung&&Z(e.hung),spread:Z(e.spread),rest:Z(e.rest),raised:Z(e.raised),narrow:Z(e.narrow),over:Z(e.over),tight:Z(e.tight)}),ds=(e,t,n)=>e.map(([e,r,i,a,o,s],c)=>[e+t*c/4,r+n*c/4,i,a,o,s]),ec=us(cs),tc=us(ls),nc={left:{...ec,rest:ds(ec.rest,.28,.45),raised:ds(ec.raised,.18,.35),narrow:ds(ec.narrow,.28,.45)},right:{...cs,raised:ds(cs.raised,-.42,.1),over:cs.over.map(([e,t,n,r,i,a],o)=>[e-[0,.12,.28,.12,0][o],t,n,r,i,a])},lowLeft:{...tc,rest:ds(tc.rest,-.15,-.35)},lowRight:ls},rc=e=>e===`left`||e===`right`,ic=e=>e===`right`||e===`lowRight`?1:-1,ac=rn.replace(`BARBS = 170.0`,`BARBS = 430.0`),Q=(e,t,n,r,i,a,o)=>({face:e,at:t,length:n,wide:r,shape:i,frayed:a,lift:o}),oc=[{...Q(-1,.05,.16,.38,.15,.78,.3),turned:-.3},{...Q(-1,.04,.17,.36,.15,.72,.3),turned:.5},{...Q(-1,.09,.18,.38,.15,.68,.26),turned:.95,sink:-.008},Q(-1,.16,.21,.4,.2,.62,.22),Q(-1,.25,.26,.4,.3,.56,.19),Q(-1,.37,.34,.37,.45,.48,.16),Q(-1,.55,.47,.33,.6,.4,.13),{face:-1,at:.9,length:.98,wide:.2,frayed:.17,shape:1.15,lift:.05,close:1.4}],sc=[{...Q(1,.03,.15,.38,.15,.74,.26),turned:-.24},{...Q(1,.05,.19,.37,.15,.62,.2),turned:.7},Q(1,.14,.23,.39,.15,.55,.16),Q(1,.25,.28,.39,.25,.5,.14),Q(1,.39,.37,.36,.4,.42,.13),Q(1,.57,.5,.32,.7,.34,.11),{face:1,at:.88,length:1,wide:.2,frayed:.17,shape:1.2,lift:.07,close:1.1}],cc={great:{tucked:.4,chord:1.18,thick:.19,flight:[1.75,3.15],broad:[.265,.3],sweep:[1.4,.55]},low:{tucked:.72,chord:1.04,thick:.16,flight:[1.7,2.75],broad:[.245,.27],sweep:[1.42,.5]}},lc={great:[[1.62,.36,.165,.1],[2.42,.34,.19,0],[3.2,.36,.18,.22],[3.98,.34,.158,.45],[4.72,.33,.14,.62],[5.38,.31,.12,.4,3]],low:[[1.1,.36,.15,.4,1],[2.02,.34,.16,.55],[2.95,.33,.14,.75],[3.82,.3,.118,.4,2]]};function uc(e,t){let n=rc(e)?`great`:`low`,r=cc[n],{rest:i,spread:a}=nc[e],o={length:Math.max(on.long(i),on.long(a)),closed:!1,lead:ic(e)>0?-1:1,build:e=>({chord:r.chord*(.72+.3*E(0,.28,e)-.56*E(.55,1.03,e)),thick:r.thick*(1.15-.8*e),flight:T(r.flight[0],r.flight[1],E(.3,.95,e))*T(r.tucked,1,E(.1,.36,e)),broad:T(r.broad[0],r.broad[1],E(.45,.95,e)),sweep:T(r.sweep[0],r.sweep[1],E(.34,1,e))})},s={rows:[...oc,...sc],scale:r.chord,uneven:2.6,wild:2.8,snug:1,hand:{count:9,length:.98,from:.6,to:-.18,slim:.075,blunt:1.1},tone:(e,t,n,r,i,a)=>(e<0?.7:.56)*(r?.86:T(.66,.96,E(.05,.5,a)))-.4*n*(r?.8:1)-.16*E(.2,0,i)-.42*t,colour:(e,t,n,r,i,a,o)=>D((r?.1:T(.75,.35,a))+.4*n+.7*(o-.5))+(o>.78?.5*n+.22:0)+.5*t};return{strip:o,eyes:lc[n].map(([e,n,r,i,a])=>({along:e+t.gauss()*.05,over:n+t.gauss()*.015,face:-1,size:r*t.range(1.05,1.2),tilt:t.gauss()*.16,seed:t.next(),order:i,waits:a,round:.42,clear:1.05})),dress:s}}var dc=e=>ss.map(t=>uc(t,e.fork(t))),el=class{frame=new t;wings=ss.map(e=>new on(nc[e].rest.length));stand({rise:e,back:t,lean:n},r){return this.frame.set(1,0,0,0,0,1,0,e,0,n,1,-r-t,0,0,0,1)}lay(e,t,n,r,i){let a=E(0,.6,e.back/io);ss.forEach((o,s)=>{let c=nc[o],l=+!rc(o),[u,d,f]=[e.open[l],e.over[l],ic(o)],p=an(this.wings[s],c.hung?[c.folded,c.hung,c.spread,c.rest]:[c.folded,c.spread,c.rest],D(u*(f>0?1.06:1)));p.toward(c.narrow,i*u).toward(c.raised,e.raised/3*u).toward(c.over,d).toward(c.tight,e.tight);let[m,h]=[(.055+.075*r)*u*(1-.7*d),1-u];p.move((t,r)=>{let o=r*r;t.y+=o*m*Math.sin(n*.62+s*1.3-r*1.4),t.x+=o*m*.8*Math.sin(n*.47+s*2.3),t.z+=o*(m*Math.sin(n*.53+s*2.1)+a*.1*Math.sin(n*23+s*1.9-r*5)),t.y+=a*.5*r+e.crouch*1.45*r,t.x+=e.crouch*.2*f*r,t.z+=e.crouch*.12*r,f>0&&(t.x-=i*4*d*(1-d)*.62*r),t.applyMatrix4(this.frame)});for(let e of p.out)e.transformDirection(this.frame);p.lay(t,s,(e,t,n,r)=>{let i=T(.5,1,E(0,.35,n))*T(1,.8,d)*T(1,.85,h)*(l?T(c.light,1,.5*d+.5*h):1),a=.5+.5*f*t.x;r[0]=i*(f<0?1:T(.62,.3,d*a)),r[1]=i*(f>0?1:T(.62,.3,d*a)),r[2]=i*T(1,.7,d),r[3]=1},{cup:.07,follows:.3})})}},tl=(e,t,n,r,i)=>i.set(t,n,r).applyMatrix4(e),nl=`#include "seen"
in vec3 vPos;
in vec2 vAt;
in float vThere;
in float vLarge;
layout(location = 0) out vec4 outColor;
void main() {
  // Drawn out by its flight, and thin at both ends.
  float x = vAt.x / max(2.0 * sqrt(max(vAt.y * (1.0 - vAt.y), 0.0)), 0.02), across = max(1.0 - x * x, 0.0);
  // One sees through it: only its rim holds the clouds, about as bright as they are. A small one is a glint.
  float rim = mix(0.65, 1.0 - across * across, vLarge);
  float there = vThere * smoothstep(0.0, 0.8, across) * mix(0.30, 0.85, rim);
  if (there < 0.004) discard;
  vec3 color = uVeil * mix(0.75, 1.25, rim);
  vec3 toEye = cameraPosition - vPos;
  if (uTorch + uFlash > 0.0) color += byPhone(vPos, normalize(toEye), normalize(toEye), vec3(0.10), 1.0, 0.0, 1.0);
  outColor = vec4(throughDay(color, length(toEye), vPos).rgb * there, there);
}
`,rl=`// Water that something heavy has thrown up: drops and strings of water, every one on its way
// through the air. Where each is follows from the seconds since the blow alone; before it there are none.
in vec2 corner;      // -1..1 across, 0..1 along
in vec4 iDrop;       // which way it flies (radians), how far from the middle it starts (m), how fast it goes up and out (m/s)
in vec4 iOwn;        // how thick it is (m), how long the string is (s), how much later it comes, which of the blows threw it
uniform vec4 uBlows[3];   // where (xz), seconds since, how hard
uniform float uFocal;
out vec3 vPos;
out vec2 vAt;
out float vThere;
out float vLarge;      // 1 where it is large enough in the picture to be seen as a drop
const float OPEN = 0.014;   // so long the phone looks for one picture (s): what flies is drawn out to a line, and pale
void main() {
  vec4 blow = uBlows[int(iOwn.w + 0.5)];
  float t = blow.z - iOwn.z * (0.4 + 0.6 * blow.w), hard = sqrt(max(blow.w, 1e-3));
  vec3 way = vec3(cos(iDrop.x), 0.0, sin(iDrop.x));
  // The air holds back what flies outward.
  float drag = 1.1, slow = exp(-drag * max(t, 0.0));
  vec3 at = vec3(blow.x, 0.02, blow.y) + way * (iDrop.y + iDrop.w * hard * (1.0 - slow) / drag) + vec3(0.0, iDrop.z * hard * t - 4.905 * t * t, 0.0);
  vec3 v = way * (iDrop.w * hard * slow) + vec3(0.0, iDrop.z * hard - 9.81 * t, 0.0);
  float speed = length(v), water = 2.0 * iOwn.x + speed * iOwn.y, line = water + speed * OPEN;
  vec3 streak = v / max(speed, 1e-3) * line;
  vec3 toEye = cameraPosition - at;
  // Right before the lens it is out of focus: wider, and only a haze.
  float d = length(toEye), half_ = max(iOwn.x, 0.8 * d / uFocal) + 0.006 * max(0.0, 3.5 - d);
  vPos = at + streak * (corner.y - 0.5) + normalize(cross(streak, toEye) + 1e-6) * (corner.x * half_);
  vAt = corner;
  vThere = step(0.0, t) * step(1e-3, blow.w) * smoothstep(-0.02, 0.05, at.y) * min(1.0, iOwn.x / half_ + 0.1) * pow(water / line, 0.7);
  vThere *= smoothstep(0.4, 1.6, d);
  vLarge = smoothstep(2.5, 7.0, half_ * uFocal / d);
  gl_Position = vThere > 0.0 ? projectionMatrix * viewMatrix * vec4(vPos, 1.0) : vec4(0.0, 0.0, 2.0, 1.0);
}
`,il=`#include "seen"
in vec3 vPos;
in vec2 vAt;
in vec3 vOwn;
uniform sampler2D tMacro;
layout(location = 0) out vec4 outColor;
void main() {
  // A sheet of water, torn along the way it flies: strands, and between them holes that grow.
  vec2 p = vec2(vAt.x * 0.55, vAt.y * 0.11 - vOwn.z * 0.10) + vOwn.y * vec2(7.3, 3.1);
  float strands = texture(tMacro, p).g * 0.5 + texture(tMacro, p * vec2(4.1, 3.1) + 0.31).b * 0.5;
  float drops = texture(tMacro, vAt * vec2(1.7, 1.2) + vOwn.y * vec2(3.7, 5.9)).r;
  float body = 1.0 - length(vec2(vAt.x, vAt.y * 0.86 + 0.14));
  float torn = strands * 0.72 + drops * 0.28 + 0.34 * min(body, 0.55) - 0.20 * vOwn.z;
  float there = smoothstep(0.50, 0.74, torn) * smoothstep(0.0, 0.30, body) * vOwn.x * smoothstep(-0.02, 0.25, vPos.y);
  if (there < 0.004) discard;
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  // White water: light goes round in it many times.
  vec3 color = mix(0.16, 0.46, smoothstep(0.52, 0.86, torn)) * dayOn(vPos, normalize(vec3(0.0, 0.8, 0.0) + toEye / d), 1.0);
  outColor = vec4(throughDay(color, d, vPos).rgb, 1.0) * min(0.62, there * 0.72);
}
`,al=`// Sheets of water torn to spray: a few soft clouds that rise with the drops and are gone before them.
in vec2 corner;      // -1..1
in vec4 iPuff;       // which way (radians), how far it starts, how fast up and out
in vec4 iOwn;        // how large it grows (m), how long it lasts (s), a number of its own, which of the blows threw it
uniform vec4 uBlows[3];
out vec3 vPos;
out vec2 vAt;
out vec3 vOwn;       // how much of it is there, a number of its own, how old it is
void main() {
  vec4 blow = uBlows[int(iOwn.w + 0.5)];
  float t = blow.z - 0.03 * iOwn.z, hard = sqrt(max(blow.w, 1e-3)), age = t / (iOwn.y * (0.5 + 0.5 * hard));
  vec3 way = vec3(cos(iPuff.x), 0.0, sin(iPuff.x));
  float slow = exp(-1.9 * max(t, 0.0));
  float size = iOwn.x * hard * (0.35 + 0.95 * sqrt(clamp(age, 0.0, 1.0)));
  vec3 at = vec3(blow.x, 0.0, blow.y) + way * (iPuff.y + iPuff.w * hard * (1.0 - slow) / 1.9);
  at.y = max(iPuff.z * hard * t - 3.6 * t * t, -0.3) + size * 0.55;
  vec3 right = vec3(viewMatrix[0][0], 0.0, viewMatrix[2][0]);
  vec3 lean = normalize(vec3(way.x * iPuff.w, iPuff.z * 1.3, way.z * iPuff.w));
  vPos = at + right * (corner.x * size * 0.75) + mix(vec3(0.0, 1.0, 0.0), lean, 0.6) * (corner.y * size);
  vAt = corner;
  vOwn = vec3(step(0.0, t) * step(age, 1.0) * step(1e-3, blow.w) * smoothstep(0.0, 0.05, age) * (1.0 - age) * (1.0 - age), iOwn.z, age);
  gl_Position = vOwn.x > 0.0 ? projectionMatrix * viewMatrix * vec4(vPos, 1.0) : vec4(0.0, 0.0, 2.0, 1.0);
}
`,ol=3400,sl=40,cl=(e,t)=>e>t*.76?1+e%2:0,ll=e=>{let t=new r;return t.setAttribute(`position`,new o(new Float32Array(12),3)),t.setAttribute(`corner`,new o(new Float32Array(e),2)),t.setIndex([0,1,2,0,2,3]),t},ul=class{group=new e;blows={value:[0,1,2].map(()=>new p(0,0,-1,0))};constructor(e,t,r){let i=r.fork(`drops`),[a,o]=[new Float32Array(ol*4),new Float32Array(ol*4)];for(let e=0;e<ol;e++){let t=i.range(0,Math.PI*2),n=i.chance(.38),r=(.8+.35*Math.abs(Math.cos(t)))*(n?i.range(3.6,7.4):i.range(1.6,5.2)*i.range(.75,1)),s=n?i.range(.2,1.7):i.range(1.2,4.6),c=i.chance(.22),l=cl(e,ol);a.set([t,l?i.range(.34,.46):i.range(2,2.75),r,s],e*4);let u=i.next()**3;o.set([c?.004+.009*u:.0022+.0085*u,c?i.range(.012,.045):i.range(.001,.005),i.range(0,.16),l],e*4)}let[s,d]=[new Float32Array(160),new Float32Array(160)];for(let e=0;e<sl;e++){let t=e%3!=0,n=cl(e,sl);s.set([e/sl*Math.PI*2*7+i.gauss()*.3,n?i.range(.32,.42):i.range(2.1,2.7),t?i.range(3.2,5.6):i.range(1.7,3.2),t?i.range(.2,1.1):i.range(1.2,3.2)],e*4),d.set([i.range(.75,1.45),i.range(.6,1.1),i.next(),n],e*4)}let f={...I,...x(e),uBlows:this.blows,uFocal:A,tMacro:{value:t}},p=(t,n,r,i)=>{let a=new u(t,new l({glslVersion:c,vertexShader:n,fragmentShader:g(r,{seen:b,...e.pieces}),side:2,uniforms:f,...k}));a.matrixAutoUpdate=!1,a.frustumCulled=!1,a.renderOrder=i,this.group.add(a)},m=ll([-1,-1,1,-1,1,1,-1,1]);m.setAttribute(`iPuff`,new n(s,4)),m.setAttribute(`iOwn`,new n(d,4)),m.instanceCount=sl,p(m,al,il,11);let h=ll([-1,0,1,0,1,1,-1,1]);h.setAttribute(`iDrop`,new n(a,4)),h.setAttribute(`iOwn`,new n(o,4)),h.instanceCount=ol,p(h,rl,nl,12)}blow(e,t,n,r,i){this.blows.value[e].set(t,n,r,r>0&&r<2?i:0),this.group.visible=this.blows.value.some(e=>e.w>0)}dispose(){this.group.traverse(e=>{e instanceof u&&(e.geometry.dispose(),e.material.dispose())})}},$={sky:3.9,bounce:.42,thick:.0011,dusk:.07,afterglow:.16,bulb:3.4,heart:34},dl={dark:[.105,.08,.07],pale:[.56,.42,.37],white:[.7,.57,.485],stain:[.36,.24,.195],shaft:[.46,.37,.3],tip:[.52,.44,.4],fringe:.14,deep:1.25,through:.38,iris:[.062,.036,.023],bead:[.03,.02,.015],cloud:0,lid:[.15,.098,.082],lidPale:[.33,.245,.21],lids:[.7,.8,0],ball:[.1,.08,.07],irisSize:1,down:[.3,.225,.195],downPale:[.52,.425,.37]},eu=[21,34],tu={deep:[.142,.16,.19],bright:[.4,.44,.485],gap:[.72,.755,.78],foot:[.56,.568,.585]},nu=[.62,.8,1.25],ru=7,iu={length:48,parts:6},au=()=>({uShed:{value:new p(z.x,-z.from,-z.to,z.high)},uStep:{value:new p(z.back,-R.length,B.high,-V.s)},uPorch:{value:new p(V.left,V.high,V.half,V.door)},uBody:{value:new p},uLow:{value:new p},uRoof:{value:new p},uBulb:{value:new p(H.x,H.y,-H.s,0)},uBulbColor:{value:new f(1,.72,.4)},uCandles:{value:Array.from({length:4},()=>new p)}}),ou=()=>({uTime:{value:0},uTremble:{value:0},uPast:{value:1},uFence:{value:new i(U.left,U.far)},uTrack:{value:new p(ir[0],ir[1],ar.inner,ar.head)},uPools:{value:cr.map(([e,t,n,r])=>new p(e,-t,n,r))},uRings:{value:Array.from({length:4},()=>new p)},uSoles:{value:Array.from({length:8},()=>new p(0,0,.2,0))}}),su=class t{renderer;parts;kit=`yard`;room=1.1;scene=new d;angel={presence:0,voice:0,notches:0,binding:0};path=L;mood={ambient:[0,0,0],haze:.004,far:430,look:{meterAim:.32,leastGain:.08,mostGain:.42,gloom:1.6,toe:.35,bloom:.09,noise:1.6,thick:4e-4}};pose=is();figure=new e;white;floorInView=!0;resting=!1;constructor(e,t){this.renderer=e,this.parts=t;let{yard:n,sky:r,beyond:i,drizzle:a,dust:o,body:u,plumes:d,splash:p,loose:m,heart:h}=t;this.figure.matrixAutoUpdate=!1,u&&(u.stand({s:0,x:0,y:0},0),this.figure.add(u.group),u.group.traverse(e=>{e instanceof s&&(e.visible=!1)})),this.white=lt(new l({glslVersion:c,vertexShader:j,fragmentShader:ua,uniforms:{uWhite:{value:new f}},...oe,depthTest:!1})),this.white.renderOrder=50,this.white.layers.set(1),this.scene.add(n,r.mesh,i.group,a.mesh,o.points,this.figure,d.group,p.group,m.mesh,h.group,this.white)}static async build(n,{rng:r,plate:a}){let o=r.fork(`yard`),{gl:s,macro:d,mirror:p}=n,m=new _({patches:[new f(-.5,.7,.5),new f(.55,.66,.5),new f(0,.6,-.8)],shares:[.42,.28,.3],thick:$.thick,mouth:[R.half,R.high,-R.length]}),T=ne(s);await ue();let E=new ie(m,T.pictures[0],d,{lay:[.24,.95,.3,.55],wind:[.0014,8e-4,6e-4,4e-4],land:[.018,.9,.16,6]}),D=new cn(s),O=new h(s,ac,{width:1024,height:1024});await ue();let te={pieces:{veil:la},uniforms:{...E.heaven,uCeiling:{value:new i(...eu)}}},re=await v.grow(dc(o.fork(`wings`)),{day:m,feather:O.pictures[0],macro:d,colours:dl,stations:15,near:[1.6,.03],fine:!0,pieces:ss.map((e,t)=>[t,1]),cuts:[{parts:8,within:9,round:2},{parts:5,within:1/0,round:2.2}],sketch:{every:3,parts:2},own:te},o.fork(`plumage`));await ue();let oe=await a(`angel-body`).catch(()=>null),k=oi(o.fork(`yard`));await ue();for(let e of[`brick`,`concrete`,`iron`,`wood`])n.tile(e),await ue();let[A,le]=[au(),ou()],j={day:m,pieces:{shadow:ca,lamps:sa},uniforms:A},M=new at(iu.length,iu.parts),N=(e,t,n=0)=>{M.add(e,t,{seenFar:!0,layer:n})};N(k.brick,w({tile:n.tile(`brick`),macro:d,bump:1.1,mortar:[.075,.07,.062],damp:{rises:.8,rising:.8,runs:.8,moss:.5}},j)),N(k.concrete,w({tile:{...n.tile(`concrete`),metres:4.1},macro:d,bump:.8,mortar:[.03,.029,.029],damp:{rises:.7,rising:.7,runs:1,moss:.35}},j)),N(k.iron,w({tile:n.tile(`iron`),macro:d,bump:.8,shine:.05,paint:{colour:[.062,.066,.068],left:.72}},j)),N(k.wood,w({tile:n.tile(`wood`),macro:d,bump:1.1,mortar:[.008,.007,.006],wrapped:!0},j));let P=new de(n);P.plant(k.growing,M,iu.length/iu.parts,o.fork(`growing`),{seenFar:!0}),y(M.group,j);let F=new e;F.add(M.group,S(et(tt(k.panes,o.fork(`glass`)),d,[.2,.205,.2],.8),j));let nt=new u(k.ground,new l({glslVersion:c,vertexShader:se,fragmentShader:g(da,{seen:b,wet:C,...j.pieces}),side:0,uniforms:{...I,...x(j),...le,tMacro:{value:d},tAsphalt:{value:D.picture},uTile:{value:1},uBump:{value:1},uWet:{value:1},tMirror:{value:p.target.texture},uMirror:{value:p.matrix}}}));return nt.layers.set(1),nt.matrixAutoUpdate=!1,nt.renderOrder=4,F.add(nt),new t(n,{day:m,painted:[O,T],haziel:new el,body:oe,plumes:re,splash:new ul(j,d,o.fork(`splash`)),heart:new ae(m,{reach:6}),loose:new ee(m,O.pictures[0],{count:16,around:[0,-rr.speaks+.6],from:.8,to:4.2,top:11,length:[.13,.3],colour:[.5,.42,.37]},o.fork(`loose`)),asphalt:D,sky:E,beyond:new ti(s,d,j,o.fork(`beyond`)),drizzle:new oa(j,o.fork(`drizzle`)),dust:new ce(o.fork(`dust`),Math.min(n.largestPoint,160)),foliage:P,yard:F,numbers:A,water:le})}get mirrored(){return this.floorInView}get soles(){return this.parts.water.uSoles.value}prepare({time:e,torch:t,flash:n,actors:r},i){let{angel:a,pose:o,parts:{day:s,sky:c,beyond:l,drizzle:u,dust:d,foliage:f,water:p,numbers:m}}=this,h=s.uniforms,g=-i.position.z;as(a,e,o,r[0]?0:g-L.mouth);let _=o.came>0,v=r[0]?rr.binds:rr.speaks,y=(1-E(0,.45,a.presence))*E(10,22,g);i.getWorldDirection(du);let b=1-.5*E(.55,.9,a.binding),x=te(R,i.position,du,b);I.uTorch.value*=x*re(1+ru*y**2,du.y<-.02?-i.position.y/du.y:40),I.uFlash.value*=x;let S=T(1,$.dusk,y)*x,C=(e,[t,n,r],i)=>e.set(t*T(1,nu[0],y),n*T(1,nu[1],y),r*T(1,nu[2],y)).multiplyScalar(i),w=T(1,$.afterglow,y)*x;C(c.deep,tu.deep,w),C(c.bright,tu.bright,w),C(c.gap,tu.gap,w),C(c.foot,tu.foot,w),C(h.uSky.value,[.97,1,1.05],$.sky*S),C(h.uBounce.value,[.98,1,1.02],$.bounce*S*(1+24*o.white)),h.uGrey.value.copy(c.foot),h.uVeil.value.copy(c.bright),h.uMouthLight.value.copy(h.uSky.value).multiplyScalar(.36).add(h.uBounce.value),this.light(c,i,v,w),c.at(e),m.uBulb.value.w=$.bulb*E(.25,.6,y)*(1+.05*Math.sin(e*31)*Math.sin(e*2.3)),l.stir(e),u.fall(e),f.stir(e),p.uTime.value=e,p.uTremble.value=a.voice*a.presence,ct.value.copy(h.uGrey.value);let ee=Math.asin(D(du.y,-1,1))-i.fov*Math.PI/360*1.08;if(this.floorInView=ee<-.01,this.figure.visible=this.parts.plumes.group.visible=_,_)this.appear(e,v,+!!r[0],i);else{this.parts.splash.group.visible=this.parts.loose.mesh.visible=this.parts.heart.group.visible=!1,m.uBody.value.w=m.uRoof.value.w=h.uSunLight.value.x=h.uSunLight.value.y=h.uSunLight.value.z=0;for(let e of p.uRings.value)e.w=0}let{uWhite:O}=this.white.material.uniforms;this.white.visible=o.white>0,O.value.set(1,.96,.89).multiplyScalar(60*o.white**1.4),d.points.visible=g<R.length-.4&&t+n>0,d.points.visible&&d.drift(i,e),s.on(lu,I.uAmbient.value,_||r[0]?.95*(1-.35*Math.max(...o.over)):0);let[ne,ie,ae,oe]=I.uCandles.value;I.uFlame.value.set(.86,.96,1.1),I.uFlameAir.value=0;let[k,A]=[-v-o.back,_?S:0];ne.set(-3.2,8.6+o.rise,k+3.9,22*A),ie.set(2.6,6.4+o.rise,k+4.2,7*A),ae.set(-2.6,3.4+o.rise,k+4.2,8*A*T(.12,1,E(0,.5,(o.open[0]+o.open[1])/2)));let se=(o.over[0]+o.over[1])/2;oe.set(1.5,3.2,-L.stair+2.7,r[0]?7*S*(1-se):0),o.glow>0?I.uDay.value.set(0,2.9,-L.stair-2.2,4.5*o.glow):I.uDay.value.w=0,I.uDayColor.value.set(...uu)}light(e,t,n,r){let{angel:i,pose:a}=this,{came:o}=a,s=E(no+.02,.9,o);ed.set(0,46,-n-96).sub(t.position).normalize(),td.set(-.7,7.2,-n-1.5).sub(t.position).normalize(),ed.lerp(td,s).normalize();let c=E(0,to+.02,o)*(1-.72*E(to+.05,no,o)),l=D(Math.max(c,s)*1.5);ed.lerp(cu,1-l).normalize(),e.behind.set(ed.x,ed.y,ed.z,T(9,T(26,13,s),l)),e.behindLight.set(1.02,1,.95).multiplyScalar((.34*(1-l)+1.5*c*(1-s)+(.36+.22*i.voice+.17*a.raised)*s)*r)}appear(e,t,n,r){let{angel:i,pose:a,parts:{day:o,haziel:s,body:c,plumes:l,splash:u,loose:d,heart:f,water:p,numbers:m}}=this,h=s.stand(a,t);s.lay(a,l.bones,e,i.voice,n),l.follow(e,i.voice,r,(e,t)=>{let n=t.waits;return n?a.answers[n-1]*a.opened*1.2:a.opened}),this.figure.visible=a.rise<eu[0],this.figure.matrix.copy(h),this.figure.updateMatrixWorld(!0);let{uSoles:{value:g},uRings:{value:_}}=p;if(c){c.live(e,i.voice,0),c.tread(g,4);let t=D(1-Math.max(0,a.rise)*1.6);for(let e=4;e<8;e++)g[e].w*=t}let v=-t-1.1;u.blow(0,.05,v+.15,a.struck,1);for(let e of[0,1])u.blow(1+e,g[4+e].x,g[4+e].y,a.stepped-.12*e,c?.16:0);let y=(e,t,n,r,i,a,o=3.9)=>{e.set(t,n,r*o,r>0&&r<a?i*(1-E(.45*a,a,r)):0)};y(_[0],.1,v,a.struck,.25,2.9),y(_[1],-.35,-t+.4,a.stepped,.08,1.8),y(_[2],.1,-t+.2,a.answered,.12,1.2),a.blow<0?_[3].w=0:y(_[3],.1,-L.stair+2.7,a.since,[.16,.24,.2][a.blow],uo[a.blow],a.blow===1?6.5:3.9),d.fall(e,n?0:.8*E(no,.62,a.came)*(1-.6*E(.8,1,a.came)));let b=(a.open[0]+a.open[1])/2,x=tl(h,0,0,-.4,nd);m.uBody.value.set(x.x,x.z,T(1.2,3.3,b),7+3.6*b+a.rise),m.uLow.value.x=a.rise;let S=(a.over[0]+a.over[1])/2;m.uRoof.value.set(0,1.4,-L.stair-.6,3.4*S);let C=o.uniforms;C.uSun.value.set(0,2.25,-L.stair-1.2,.07+.05*D(a.glow)),C.uSunLight.value.set(...uu).multiplyScalar($.heart*a.glow),p.uPast.value=T(1,.05,S)+a.white,f.follow(a.glow>.02?C.uSunLight.value.y:0,.55*E(.3,1,a.tight)+a.white)}rest(){this.resting=!0;for(let e of[...this.parts.painted,this.parts.asphalt,this.parts.beyond.painted])e.rest()}async wake(){if(this.resting){this.resting=!1;for(let e of[...this.parts.painted,this.parts.asphalt,this.parts.beyond.painted])e.paint(),await le(this.renderer.gl)}}dispose(){let{sky:e,foliage:t,dust:n,yard:r,painted:i,asphalt:a,beyond:o,drizzle:s,body:c,plumes:l,splash:u,loose:d,heart:f}=this.parts;nt(r),this.white.material.dispose();for(let n of[e,t,a,o,s,c,l,u,d,f,...i])n?.dispose();n.points.geometry.dispose(),n.points.material.dispose()}},cu=new f(-.1,.2,-.97).normalize(),lu=new f(0,.3,.95).normalize(),uu=[1,.955,.88],[du,ed,td,nd]=[new f,new f,new f,new f],rd=(e,t)=>su.build(e,t);export{rd as make};