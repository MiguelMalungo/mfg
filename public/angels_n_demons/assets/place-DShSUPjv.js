import{A as e,E as t,K as n,M as r,N as i,Z as a,_ as o,_n as s,a as c,dt as l,i as u,k as d,nn as f,q as p,tn as m,vn as h,yn as g}from"./three.core-CX-HbF2M.js";import{t as _}from"./bake-Nj3jGyph.js";import{l as v,t as y}from"./plumes-lj0_P0M5.js";import{t as ee}from"./feather-tile.frag-DdHUWPx3.js";import{c as b,l as x,o as S,s as C}from"./feather-mesh-C_Fpinar.js";import{t as w}from"./sparks-BkAHzufb.js";import{i as T,t as E}from"./surface.vert-BgNHbX5I.js";import{t as te}from"./dust-vr6zT4Tn.js";import{n as ne,t as D}from"./ease-WNsE76jG.js";import{t as re}from"./quad.vert-DwOObcSm.js";import{t as ie}from"./embers-CiVwCgaf.js";import{a as O,i as ae,n as oe,u as se}from"./surfaces-DPtTIPj7.js";import{n as ce}from"./low-mist-SSo9rf58.js";import{_ as le,a as ue,i as de,l as et,m as tt,n as nt,p as rt,s as it,t as at,u as k}from"./stretches-D0oGmKmN.js";import{r as A}from"./light-BKrLYgNe.js";import{t as ot}from"./quad-0J2MwVou.js";import{n as st,t as ct}from"./old-stair-Cs881cQf.js";import{r as lt}from"./gothic-CMcL3Hub.js";import{t as ut}from"./masonry-DeGYeOVu.js";import{n as dt,r as en}from"./wing--KCy8QOf.js";var j={half:1.05,springs:1.35,high:2.4,length:5.7},M={s:15.8,radius:10.2,high:34},tn={start:1.2,mouth:7.2,stair:17.2},N={half:.74,from:-17.6,to:-21.3,steps:13,rise:.19,tread:.285,way:2.4,wayHigh:1.72},P=19.4,nn=-.001,rn=1.05,an=-.055,F=-.35,I={at:[18,54,90,126,158],half:.52,out:.42},on=[5.2,11.6,19],sn=[1,0,0],cn=[0,0,1],ln=[.31,.295,.275],L=[.34,.345,.35];function un(e,t,n){let r=M.radius-n;return[Math.sin(e)*r,t,-M.s-Math.cos(e)*r]}var dn=Math.asin(j.half/M.radius),er=e=>j.springs+Math.sqrt(Math.max(0,j.half**2-e*e));function tr(e){let[t,n,r,i]=Array.from({length:4},()=>new ut);return nr(t,e.fork(`shaft`)),rr({walls:t,stone:n,wood:i},e.fork(`passage`)),ir(r,e.fork(`floor`)),ct(n,N,e.fork(`steps`)),ar(n,e.fork(`curb`)),or(n,e.fork(`fallen`)),{walls:t.finish(R),stone:n.finish(R),floor:r.finish(R),wood:i.finish(R),distance:R,triangles:[t,n,r,i].reduce((e,t)=>e+t.triangleCount,0)}}function R(e,t,n){let r=-n;if(t<-.05&&Math.abs(e)<N.half+.05&&n<N.from+.05&&n>N.to-N.way-.1)return st(N,e,t,n);if(r<j.length)return Math.min(t-an,j.half-Math.abs(e),(er(e)-t)*.8,r);let i=Math.hypot(e,r-M.s),a=Math.abs(Math.atan2(e,r-M.s)),o=I.at.reduce((e,t)=>{let n=Math.abs(a-t*Math.PI/180)*i-I.half;return Math.min(e,Math.max(n,M.radius-I.out-i))},1/0);return Math.min(t-an,Math.max(0,M.radius-i),o)}function nr(e,t){let n=rt(t,2.6),r=rt(t.fork(`bumps`),.9),i=e=>F+(M.high-F)*(e/22)**1.45,a=(e,t,i,a=0)=>{let o=e*M.radius;[i.x,i.y,i.z]=un(e,t,a+.045*n(o,t)+.018*r(o,t))},[o,s]=[-Math.PI+dn,Math.PI-dn];for(let n=0;n<6;n++){let[r,c]=[n,n+1].map(e=>o+(s-o)*e/6);e.sheet(18,22,k(t,.03,L),(e,t,n)=>a(r+(c-r)*e/18,i(t),n))}e.sheet(8,12,k(t,.03,L),(e,t,n)=>{let r=Math.PI-dn+2*dn*e/8,i=er(Math.sin(r)*M.radius)-.02;a(r,i+(M.high-i)*(t/12)**1.6,n)});for(let n of I.at)for(let r of[-1,1]){let o=r*n*Math.PI/180,s=I.half/M.radius,c=[[-s,-.05],[-s,I.out-.03],[-s+.004,I.out],[0,I.out],[s-.004,I.out],[s,I.out-.03],[s,-.05]],l=t.gauss()*.02;e.sheet(c.length-1,16,k(t,.05,L),(e,t,n)=>{let r=i(t*22/16),[s,u]=c[e],d=.16*Math.exp(-Math.max(0,r)/.5);a(o+s*(1+d),r,n,u*(1+d)+l*Math.sin(r*.6))})}for(let n of on){let r=[[-.02,-.02],[0,.17],[.24,.19],[.3,.1],[.36,-.02]],i=rt(t.fork(`ring ${n}`),1.4);e.sheet(84,r.length-1,k(t,.05,ln),(e,t,c)=>{let l=o+(s-o)*e/84,u=i(l*M.radius,n)>.62?.25:1;a(l,n+r[t][0],c,r[t][1]*u)})}}function rr({walls:e,stone:t,wood:n},r){let{half:i,springs:a,length:o}=j,s=[[-i,F],[-i,.3],[-i,a*.6]];for(let e=0;e<=12;e++)s.push([-Math.cos(Math.PI*e/12)*i,a+Math.sin(Math.PI*e/12)*i]);s.push([i,a*.6],[i,.3],[i,F]);let c=rt(r,1.3);e.sheet(9,s.length-1,k(r,.03,L),(e,t,n)=>{let r=(o+.02)*e/9,[i,l]=s[t],u=1-.018*(1+c(r,t*.4))*(e===9?0:1);[n.x,n.y,n.z]=[i*u,l>a?a+(l-a)*u:l,-r]});let l=[];for(let e=0;e<=26;e++){let t=e/26*Math.PI;l.push([-Math.cos(t)*(i+.15),a+Math.sin(t)*(i+.15),-o-.03])}l.unshift([-i-.15,-.1,-o-.03],[-i-.15,a*.5,-o-.03]),l.push([i+.15,a*.5,-o-.03],[i+.15,-.1,-o-.03]),lt(t,l,[.3,.34],cn,r,{long:.36,edge:.1,tone:ln,spread:.12}),e.sheet(6,8,k(r,.03,L),(e,t,n)=>{let r=i-2*i*e/6;[n.x,n.y,n.z]=[r,F+(er(r)+.03-F)*(t/8),0]});for(let e=0;e<6;e++){let[t,i]=[.72-1.44*e/6,.72-1.44*(e+1)/6],a=r.gauss()*.004,o=[t,t-.007,(t+i)/2,i+.007,i];n.sheet(4,5,k(r,.18,[.24,.21,.19]),(e,t,n)=>{let r=e===0||e===4;[n.x,n.y,n.z]=[o[e],.02+1.96*t/5,-.05-a+(r?.012:0)],n.joint=r?.7:0})}let u={tone:[.12,.1,.09],number:.3};for(let e of[.36,1,1.62])de(n,[-1,0,1].map(t=>[-t*.7,e,-.066]),[.09,.02],[0,1,0],u,{closed:!0})}function ir(e,t){let n={tone:[.02,.021,.021],number:t.next()},{radius:r,s:i}=M,[a,o,s]=[-N.from-.1,-N.to+.12,N.half+.12];for(let[t,c,l,u]of[[-r-.1,r+.1,0,a],[-r-.1,-s,a,o],[s,r+.1,a,o],[-r-.1,r+.1,o,i+r+.1]]){let[r,i]=[Math.max(2,Math.round((c-t)/1.6)),Math.max(2,Math.round((u-l)/1.4))];e.sheet(r,i,n,(e,n,a)=>{[a.x,a.y,a.z]=[t+(c-t)*e/r,an,-l-(u-l)*n/i]})}let c={joint:.01,groove:.075,round:.018,dome:-.007},l=()=>-.035,u=n=>{let r=t.chance(.12)?t.range(.006,.018):0;et(e,n,c,{height:.035+.004+t.gauss()*.0035-r,tiltX:t.gauss()*.007,tiltS:t.gauss()*.006},l,k(t,.14,[.4,.385,.36]))},d=-.1,[f,p,m]=[-1.05,rn,0],h=-N.from+.02;for(let e of it(h-d,.7,1.35,t)){let[n,r,i]=[-1.05+t.gauss()*.03,rn+t.gauss()*.03,t.range(-.35,.35)];d+e>h-.05||t.chance(.3)?u([[f,d],[p,d],[r,d+e],[n,d+e]]):(u([[f,d],[m,d],[m+.012,d+e],[n,d+e]]),u([[m,d],[p,d],[r,d+e],[m+.012,d+e]])),[f,p,m]=[n,r,i],d+=e}}function ar(e,t){let[n,r]=[N.half+.09,-.03],i={long:.46,edge:.1,tone:ln,spread:.12},a=(e,t)=>Array.from({length:9},(n,r)=>[e[0]+(t[0]-e[0])*r/8,e[1],e[2]+(t[2]-e[2])*r/8]);lt(e,a([-n,r,N.from+.06],[-n,r,N.to-.2]),[.2,.26],sn,t,i),lt(e,a([n,r,N.from+.06],[n,r,N.to-.2]),[.2,.26],sn,t,i),lt(e,a([-n,r,N.to-.1],[n,r,N.to-.1]),[.22,.28],cn,t,i)}function or(e,t){for(let n=0;n<24;n++){let r=t.range(-2.7,2.7),i=t.range(.18,.62)*(n%5==0?1.5:1),[a,,o]=un(r,0,t.range(.5,1.9));ue(e,[i*t.range(1.1,1.7),i*t.range(.7,1),i],tt([a,i*t.range(-.1,.24),o],t.range(0,6.3),t.gauss()*.35,t.gauss()*.35),k(t,.14,ln),t)}}var sr=`// Dark gold: black where a thousand years have lain on it, bright where something still touches it.
#include "seen"
#include "heart"
uniform sampler2D tMacro;
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
in vec3 vAt;
layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  float old = texture(tMacro, vAt.xy * 0.9 + vAt.z).g, fine = texture(tMacro, vAt.yz * 3.1 + vAt.x * 2.0).r;
  float black = smoothstep(0.36, 0.62, 0.65 * old + 0.35 * fine);
  vec3 gold = vTint.rgb * 2.0 * vec3(1.05, 0.98, 0.80);
  vec3 albedo = mix(gold * 0.20, vec3(0.014, 0.011, 0.009), black);
  float rough = mix(0.32, 0.62, black), shine = mix(0.46, 0.06, black);
  // What is gold throws light back in its own colour.
  vec3 color = shade(vPos, N, V, albedo, rough, 0.0, 1.0);
  vec3 bright = shade(vPos, N, V, vec3(0.0), rough, shine, 1.0) + heartOn(vPos, N, V, albedo + 0.12 * gold, rough, shine, 1.0);
  color += bright * mix(vec3(1.0), vec3(1.0, 0.70, 0.34), 0.8);
  outColor = throughAir(color, d);
}
`,cr=`in vec4 tint;
in vec2 stone;
out vec3 vPos;
out vec3 vNormal;
out vec4 vTint;
out vec3 vAt;
void main() {
  vec4 at = modelMatrix * vec4(position, 1.0);
  vPos = at.xyz;
  vNormal = mat3(modelMatrix) * normal;
  vTint = tint;
  vAt = position;
  gl_Position = projectionMatrix * viewMatrix * at;
}
`,lr=`// What glows in Sitael: something between a fire and a dawn, seen a long way off.
uniform sampler2D tMacro;
uniform float uTime;
uniform vec3 uBurns;
in vec2 vAt;
layout(location = 0) out vec4 outColor;
void main() {
  float x = vAt.x, y = vAt.y;
#ifdef HALO
  vec2 from = vec2(x * 1.9, (y - 0.5) * 1.5);
  vec3 light = vec3(1.0, 0.42, 0.14) * 0.030 * exp(-3.2 * dot(from, from)) * smoothstep(1.0, 0.55, abs(x));
#else
  // A thin bright line that is never quite still, warm smoke round it, and tongues that let go of it and rise.
  float drift = texture(tMacro, vec2(0.13, y * 0.55 - uTime * 0.050)).g - 0.5;
  float sway = 0.42 * drift + 0.16 * sin(y * 9.0 - uTime * 0.7);
  float at = x - sway;
  float wisps = texture(tMacro, vec2(x * 0.30 + 0.5 * drift, y * 0.62 - uTime * 0.085)).r;
  float fine = texture(tMacro, vec2(x * 0.75 + 0.3, y * 1.9 - uTime * 0.21)).b;
  float torn = smoothstep(0.40, 0.68, wisps + 0.25 * (fine - 0.5));
  float ends = smoothstep(0.0, 0.10, y) * smoothstep(1.02, 0.62, y);
  float line = exp(-pow(at / (0.055 + 0.05 * wisps), 2.0)) * (0.45 + 0.75 * torn);
  float body = exp(-pow(at / 0.34, 2.0)) * torn;
  float edge = max(0.0, 1.0 - x * x);
  float sparks = smoothstep(0.735, 0.80, texture(tMacro, vec2(x * 1.3 + 0.11, y * 3.1 - uTime * 0.16)).b) * edge;
  vec3 light = (vec3(1.0, 0.80, 0.52) * line * 2.3 + vec3(1.0, 0.36, 0.09) * body * 0.62 + vec3(1.0, 0.22, 0.05) * 0.055 * edge) * ends + vec3(1.0, 0.50, 0.16) * sparks * 0.9 * smoothstep(1.05, 0.9, y) * smoothstep(-0.02, 0.05, y);
#endif
  outColor = vec4(uBurns * light, 0.0);
}
`,ur=`// A card that stands in the middle of the cage and always turns to the lens, but stays upright in it.
uniform vec3 uLow;
uniform vec3 uHigh;
uniform vec2 uWide;   // half its width; how far it goes on past both ends
out vec2 vAt;
void main() {
  vec3 low = (modelMatrix * vec4(uLow, 1.0)).xyz, high = (modelMatrix * vec4(uHigh, 1.0)).xyz;
  vec3 up = high - low;
  float tall = length(up);
  up /= tall;
  vec3 middle = 0.5 * (low + high);
  vec3 right = normalize(cross(up, cameraPosition - middle));
  float t = mix(-uWide.y, tall + uWide.y, position.y);
  vAt = vec2(position.x, t / tall);
  gl_Position = projectionMatrix * viewMatrix * vec4(low + up * t + right * position.x * uWide.x, 1.0);
}
`,dr=`// The light inside Sitael: a column that glows in the cage of the body, and what it gives everything round it.
uniform vec4 uHeartLow;   // its lower end in the room; how thick it is (m)
uniform vec4 uHeartHigh;  // its upper end
uniform vec3 uHeart;      // what it gives a white sheet one metre away

vec3 toHeart(vec3 P) {
  vec3 along = uHeartHigh.xyz - uHeartLow.xyz;
  float t = clamp(dot(P - uHeartLow.xyz, along) / dot(along, along), 0.0, 1.0);
  return uHeartLow.xyz + along * t - P;
}
vec3 heartOn(vec3 P, vec3 N, vec3 V, vec3 albedo, float rough, float shine, float open) {
  if (uHeart.g <= 0.0) return vec3(0.0);
  vec3 to = toHeart(P);
  float d2 = dot(to, to) + 0.10;
  vec3 L = to * inversesqrt(d2);
  float c = dot(N, L);
  return uHeart / d2 * (albedo * max(0.0, (c + 0.25) / 1.25) * open + shine * glint(N, L, V, max(rough, 0.2)) * max(c, 0.0));
}
// What shines through thin things that stand before it.
vec3 heartThrough(vec3 P, vec3 V) {
  vec3 to = toHeart(P);
  float d2 = dot(to, to) + 0.25;
  float before = max(0.0, dot(to * inversesqrt(d2), -V));
  return uHeart / d2 * before * before;
}
`,z={low:[-.33,8.5,-1.8],high:[-.3,15.2,-1.7],wide:1.31,deep:.94};function ei(e){let t=[[0,.86],[.12,.92],[.3,.88],[.56,.98],[.8,1.02],[.93,.95],[1,.84]],n=Math.max(1,t.findIndex(([t])=>t>=e)),[[r,i],[a,o]]=[t[n-1],t[n]],s=Math.min(1,Math.max(0,(e-r)/(a-r)));return i+(o-i)*s*s*(3-2*s)}function ti(e,t,n=0){let r=ei(e);return[b(z.low[0],z.high[0],e)+Math.sin(t)*(z.wide*r+n),b(z.low[1],z.high[1],e),b(z.low[2],z.high[2],e)+Math.cos(t)*(z.deep*r+n)]}var ni=[.42,.29,.12],B=Math.PI*2;function ri(e){let t=new ut,n=()=>k(e,.14,ni),r=(r,i,a,o,s)=>{let[c,l]=[e.gauss()*.1,e.range(0,6)];le(t,Array.from({length:21},(e,t)=>{let n=t/20;return ti(n,r+i*B*n+c*Math.sin(l+n*7),o)}),e=>a*(.85+.3*Math.sin(l+e*9)**2),n(),{sides:s})};for(let t=0;t<11;t++)r((t+e.range(-.3,.3))/11*B,e.gauss()*.012,.052,0,6);for(let t=0;t<9;t++)r((t+e.range(-.32,.32))/9*B,.44+e.gauss()*.1,.024*e.range(.7,1.35),.05,5),r((t+.5+e.range(-.32,.32))/9*B,-.44+e.gauss()*.1,.024*e.range(.7,1.35),.085,5);for(let[r,i]of[[0,.12],[.03,.07],[.17,.05],[.34,.054],[.51,.05],[.68,.06],[.84,.052],[.965,.07],[1,.11]]){let[a,o]=[.008+.018*e.next(),e.range(0,6)];le(t,Array.from({length:33},(e,t)=>ti(Math.min(1,Math.max(0,r+a*Math.sin(o+t/32*B*2))),t/32*B,.055)),i,n(),{sides:6,side:[0,1,0]})}return t}var ii=class{group=new e;glow;constructor(e,t,n){let r=new p(ri(n).finish(()=>1),new f({glslVersion:d,vertexShader:cr,fragmentShader:se(sr.replace(`#include "heart"`,dr)),side:0,uniforms:{...A,uMist:O,tMacro:{value:e},...t}}));r.frustumCulled=!1,this.glow={uTime:{value:0},uBurns:{value:new h},uAsh:{value:0}};let i=new c;i.setAttribute(`position`,new u(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),i.setIndex([0,1,2,0,2,3]);let a=new h(...z.low),o=new h(...z.high);this.group.add(r);for(let[t,n]of[[0,4],[1,7]]){let r=new p(i,new f({glslVersion:d,vertexShader:ur,fragmentShader:lr,side:2,...T,depthTest:!t,defines:t?{HALO:1}:{},uniforms:{...this.glow,tMacro:{value:e},uLow:{value:a},uHigh:{value:o},uWide:{value:t?new s(5.6,3.6):new s(1.22,.3)}}}));r.frustumCulled=!1,r.renderOrder=n,this.group.add(r)}}burn(e,t){this.glow.uTime.value=e,this.glow.uBurns.value.copy(t)}dispose(){this.group.traverse(e=>{e instanceof p&&(e.geometry.dispose(),e.material.dispose())})}},ai=`// Old skin over long muscles and bones, dusky rose.
#include "seen"
#include "heart"
uniform sampler2D tMacro;
// The grey light from above, as the feathers have it (src/render/angels/day.ts).
uniform vec3 uSky;
uniform vec3 uPatch[3];
uniform vec3 uShare;
uniform vec3 uBounce;
in vec3 vPos;
in vec3 vNormal;
in vec4 vLook;
in float vSeed;
layout(location = 0) out vec4 outColor;

// Pushes the normal about by a height that is only known at every pixel.
vec3 bumped(vec3 P, vec3 N, float h) {
  vec3 dx = dFdx(P), dy = dFdy(P), a = cross(dy, N), b = cross(N, dx);
  float det = dot(dx, a);
  vec3 slope = sign(det) * (dFdx(h) * a + dFdy(h) * b);
  return normalize(abs(det) * N - slope);
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  float along = vLook.x, round_ = vLook.y, hand = step(0.5, vLook.z), nail = smoothstep(1.4, 1.8, vLook.z);
  // Long strands under the skin that wind slowly round the arm, blotches on it, and fine wrinkles.
  float wind = round_ + 0.05 * sin(along * 1.1 + vSeed * 9.0) + 0.03 * sin(along * 2.7 + vSeed * 31.0);
  float a = texture(tMacro, vec2(along * 0.055 + vSeed * 3.7, wind * 2.0)).r;
  float b = texture(tMacro, vec2(along * 0.13 + vSeed * 5.3, wind * 4.0 + 0.2)).g;
  float c = texture(tMacro, vec2(along * 0.34 + vSeed, round_ * 1.0 + 0.6)).b;
  float e = texture(tMacro, vec2(along * 1.9, round_ * 3.0 + vSeed)).r;
  float strands = smoothstep(0.22, 0.78, 0.7 * a + 0.3 * b);
  float height = 0.011 * strands + 0.007 * smoothstep(0.35, 0.65, c) + 0.0025 * e;
  N = bumped(vPos, N, height * mix(1.0, 0.45, hand));

  // Raw old rose, as if it had no skin or a very thin one; paler and yellower toward the hands.
  float deep = 0.6 * texture(tMacro, vec2(along * 0.55 + vSeed * 7.0, round_ + 0.3)).g + 0.4 * c;
  vec3 raw = mix(vec3(0.300, 0.190, 0.172), vec3(0.188, 0.106, 0.098), smoothstep(0.35, 0.66, deep));
  vec3 pale = vec3(0.420, 0.312, 0.245);
  vec3 albedo = mix(raw, pale, 0.80 * smoothstep(2.6, 4.1, along + 0.5 * (c - 0.5)));
  albedo *= (0.93 + 0.14 * strands) * (0.88 + 0.24 * c);
  // Blood stands close under the knuckles; nails like horn.
  albedo = mix(albedo, vec3(0.235, 0.112, 0.096), 0.7 * hand * smoothstep(0.46, 0.64, texture(tMacro, vec2(along * 1.3 + vSeed, round_ * 1.0)).g));
  albedo = mix(albedo, vec3(0.085, 0.066, 0.052), nail);
  float open = 0.70 + 0.30 * smoothstep(0.15, 0.6, strands * 0.6 + 0.4 * c);
  vec3 color = shade(vPos, N, V, albedo, mix(0.52, 0.30, nail), 0.045, open);
  vec3 toSky = max((vec3(dot(N, uPatch[0]), dot(N, uPatch[1]), dot(N, uPatch[2])) + 0.20) / 1.20, 0.0);
  color += albedo * open * (uSky * dot(toSky, uShare) + uBounce * 0.5);
  color += heartOn(vPos, N, V, albedo, 0.5, 0.05, open);
  // Light comes through what is thin.
  color += heartThrough(vPos, V) * albedo * vec3(1.0, 0.34, 0.20) * (0.06 + 0.22 * hand);
  outColor = throughAir(color, d);
}
`,oi=`// One of many arms: every point belongs to one bone, or to two where a joint bends (hands.ts).
precision highp sampler2D;
uniform sampler2D tBones;
in vec4 joint;   // the bone, the next one, how much it belongs to that, how long the bone is
in vec4 look;    // metres along the arm, once round it 0..1, what it is, how open
in float seed;
out vec3 vPos;
out vec3 vNormal;
out vec4 vLook;
out float vSeed;

const float FORE = 2.05;   // LONG.fore in hands.ts

void place(float bone, vec3 p, vec3 n, out vec3 P, out vec3 N) {
  int x = int(bone + 0.5) * 3;
  vec4 X = texelFetch(tBones, ivec2(x, gl_InstanceID), 0), Y = texelFetch(tBones, ivec2(x + 1, gl_InstanceID), 0), O = texelFetch(tBones, ivec2(x + 2, gl_InstanceID), 0);
  vec3 Z = cross(X.xyz, Y.xyz) * Y.w;
  // The forearm turns on its way to the wrist.
  if (X.w != 0.0) {
    float turn = X.w * smoothstep(0.12, 0.95, p.x / FORE), c = cos(turn), s = sin(turn);
    p.yz = vec2(c * p.y - s * p.z, s * p.y + c * p.z);
    n.yz = vec2(c * n.y - s * n.z, s * n.y + c * n.z);
  }
  P = O.xyz + X.xyz * p.x * O.w + Y.xyz * p.y + Z * p.z;
  N = X.xyz * n.x + Y.xyz * n.y + Z * n.z;
}

void main() {
  vec3 P, N;
  place(joint.x, position, normal, P, N);
  if (joint.z > 0.0) {
    vec3 P2, N2;
    place(joint.y, position - vec3(joint.w, 0.0, 0.0), normal, P2, N2);
    P = mix(P, P2, joint.z);
    N = mix(N, N2, joint.z);
  }
  vPos = P;
  vNormal = N;
  vLook = look;
  vSeed = seed;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,si=`// Rings that run out over the water from where something heavy has come down, or stirs.
uniform vec4 uRings[4];  // where (x, z), how far they have run (m), how high they are
vec2 ringed(vec2 p) {
  vec2 slope = vec2(0.0);
  for (int i = 0; i < 4; i++) {
    if (uRings[i].w <= 0.0) continue;
    vec2 to = p - uRings[i].xy;
    float r = length(to) + 1e-3, front = uRings[i].z, behind = front - r;
    // Long waves in front, shorter ones after them, and they lose their height on the way.
    float train = smoothstep(-0.25, 0.2, behind) * exp(-max(behind, 0.0) * 0.55);
    slope += to / r * sin(behind * mix(5.0, 11.0, clamp(behind / 4.0, 0.0, 1.0))) * train * uRings[i].w / (1.0 + 0.22 * r);
  }
  return slope;
}
`,ci=`// What rises from the fire: small sparks that go up the shaft, sway, and die.
uniform float uTime;
uniform float uPixels;   // how many pixels one metre is at one metre
uniform vec4 uShaft;     // how wide it is, z of its middle, how high they go, how loud the fire is
in vec4 seed;
out float vGlow;

void main() {
  float lasts = 5.0 + 7.0 * seed.z, t = uTime / lasts + seed.w * 17.0, age = fract(t), again = floor(t);
  vec2 other = fract(seed.xy + again * vec2(0.618, 0.755));
  float r = uShaft.x * (0.30 + 0.66 * sqrt(other.y)), turn = other.x * 6.2832;
  float y = age * uShaft.z * (0.35 + 0.65 * seed.y);
  vec3 P = vec3(sin(turn) * r, y, uShaft.y - cos(turn) * r);
  P.xz += (0.10 + 0.5 * age) * vec2(sin(uTime * 0.9 + seed.x * 40.0 + y * 0.8), cos(uTime * 0.7 + seed.y * 50.0 + y * 0.6));
  float flicker = 0.6 + 0.4 * sin(uTime * (7.0 + 9.0 * seed.x) + seed.z * 60.0);
  vGlow = smoothstep(0.0, 0.06, age) * pow(1.0 - age, 1.4) * flicker * uShaft.w;
  vec4 at = viewMatrix * vec4(P, 1.0);
  gl_Position = projectionMatrix * at;
  float wide = (0.010 + 0.012 * seed.z) * uPixels / max(0.4, -at.z);
  // Smaller than a pixel it is as large as one, and fainter.
  gl_PointSize = clamp(wide, 1.6, 14.0);
  vGlow *= min(1.0, (wide / 1.6) * (wide / 1.6)) * exp(-0.03 * -at.z);
}
`,li=`// The wall of the shaft: brick that burns inside, all the way round. As src/render/kit/glsl/embers.frag.glsl,
// but the brick is laid round the well, and the fire can climb.
#include "seen"
#include "stone"

uniform vec3 uMortar;
uniform sampler2D tCracks; // r = the light in them, g = the heat around them, b = which burn longest
uniform vec4 uEmbers;      // metres across that picture, how high they reach (m), how bright, how much of the wall has none
uniform vec4 uWell;        // how wide the shaft is, z of its middle, z of the mouth of the passage, metres in which its light is lost upward
uniform vec3 uFire;        // what all that fire gives a white sheet at the foot of the wall
uniform float uTime;
uniform vec2 uVault;       // the passage: half its width, where its vault begins
uniform vec4 uKindled;     // a wave of light that runs up the wall: how high it is, how wide, how strong; how loud the fire is

layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  float inside = vPos.z - uWell.z;             // metres into the passage
  bool passage = inside > 0.06;

  // Metres round the wall, and up. On the sides of a pillar: out from the wall.
  vec3 from = vec3(vPos.x, 0.0, vPos.z - uWell.y);
  float r = length(from), turn = atan(from.x, -from.z);
  vec3 T = vec3(cos(turn), 0.0, sin(turn)), R = from / max(r, 1e-3);
  bool side = abs(dot(N, T)) > 0.72, level = abs(N.y) > 0.75;
  vec3 U = side ? R : T, W = level ? R : vec3(0.0, 1.0, 0.0);
  vec2 along = vec2(side ? r + turn * 3.0 : turn * uWell.x, level ? r : vPos.y);
  vec3 px = dFdx(vPos), py = dFdy(vPos);
  Skin skin;
  if (passage) {
    skin = laidFromThreeSides(vPos, N);
    // Up one side, over the vault and down the other.
    float over = vPos.y > uVault.y ? atan(vPos.y - uVault.y, -vPos.x) : 0.0;
    along = vec2(vPos.z, vPos.y > uVault.y ? uVault.y + uVault.x * over : vPos.x < 0.0 ? vPos.y : 2.0 * uVault.y + 3.1416 * uVault.x - vPos.y);
  } else {
    // Large old bricks: the tile is laid on at more than its own size.
    float metres = uTile * 2.9;
    skin = Skin(vec3(0.0), N, 0.0, 0.0, 0.0);
    vec2 b;
    lay(skin, along / metres + pieceOf(vStone.x).xy, vec2(dot(px, U), dot(px, W)) / metres, vec2(dot(py, U), dot(py, W)) / metres, 1.0, b);
    skin.normal = normalize(N + U * b.x + W * b.y);
  }
  // Soot and dust have taken the red out of it.
  skin.color = mix(skin.color, vec3(dot(skin.color, vec3(0.32, 0.48, 0.20))) * vec3(1.06, 1.0, 0.95), 0.62);
  addMortar(skin, uMortar);

  vec4 slow = textureLod(tMacro, vec2(along.x * 0.041 + 0.17, along.y * 0.047), 0.0);
  vec4 quick = texture(tMacro, vec2(along.x * 0.43 + 0.3, along.y * 0.39));
  vec3 albedo = skin.color * vTint.rgb * 2.0;
  float rising = 1.0 - smoothstep(0.03, 1.5, vPos.y + (slow.r - 0.5) * 2.6);
  float running = smoothstep(0.55, 0.70, texture(tMacro, vec2(along.x * 0.55, along.y * 0.028)).g) * (1.0 - N.y * N.y);
  float wet = clamp(rising * 0.95 + running * 0.6, 0.0, 1.0);
  albedo *= mix(vec3(1.0), vec3(0.50, 0.52, 0.50), wet * 0.9) * (0.62 + 0.70 * slow.a);
  float rough = mix(skin.rough, 0.24, wet * 0.8);

  // The fire is in the joints and in old cracks. It climbs out of the water in tall runs, in some
  // places far up and in others not at all, and it is broken everywhere: a glow here, a spark there.
  vec4 crack = texture(tCracks, along / uEmbers.x + vec2(0.37, 0.13));
  vec4 broken = texture(tMacro, along * vec2(1.10, 0.74) + 0.31);
  float runs = smoothstep(0.50, 0.62, textureLod(tMacro, vec2(along.x * 0.115 + 0.62, along.y * 0.021 + 0.4), 0.0).r);
  float climbs = uEmbers.y * (0.25 + 1.6 * smoothstep(0.36, 0.68, slow.g));
  float here = (1.0 - smoothstep(0.30 * climbs, climbs, vPos.y)) * smoothstep(uEmbers.w, uEmbers.w + 0.13, slow.b) * (0.10 + 0.90 * runs);
  if (passage) here *= smoothstep(1.9, 0.1, inside) * 0.7;
  float breath = 0.80 + 0.20 * sin(uTime * 0.7 + slow.r * 40.0) * sin(uTime * 0.23 + slow.a * 25.0) + 0.10 * (texture(tMacro, along * 0.9 + vec2(0.0, -uTime * 0.05)).r - 0.5);
  float wave = uKindled.z * exp(-pow((vPos.y - uKindled.x) / uKindled.y, 2.0));
  float loud = uKindled.w * (1.0 + 2.2 * wave);
  here = clamp(here + 0.5 * wave * smoothstep(0.30, 0.55, slow.b), 0.0, 1.0);
  float joints = smoothstep(0.50, 0.22, skin.height);
  float glows = smoothstep(0.40, 0.66, broken.g + 0.30 * crack.b);
  float core = here * glows * max(crack.r * (0.45 + 0.55 * joints), joints * smoothstep(0.28, 0.75, crack.g));
  float heat = crack.g * here;

  // Where it burns the brick is gone; around it, it is black with soot, and it glows.
  albedo *= 1.0 - 0.75 * smoothstep(0.1, 0.6, crack.r * here) - 0.35 * smoothstep(0.15, 0.7, heat);
  float open = vTint.a * skin.open;
  vec3 color = shade(vPos, skin.normal, toEye / d, albedo, rough, 0.04, open);

  // The light of all the other walls: it comes from low down, and there is none left far above.
  float low = exp(-max(0.0, vPos.y) / uWell.w);
  float faces = 0.62 + 0.38 * dot(skin.normal, normalize(vec3(-R.x, -0.55, -R.z)));
  if (passage) {
    // In the passage only what comes in at its mouth.
    faces = 0.10 + 0.9 * max(0.0, -skin.normal.z * 0.8 + 0.35);
    low = exp(-inside * 0.62);
  }
  color += uFire * uKindled.w * albedo * open * low * faces * (1.0 + 1.3 * wave);

  vec3 fire = vec3(1.0, 0.19, 0.028) * core * 2.6 + vec3(1.0, 0.44, 0.12) * core * core * 5.2;
  fire += vec3(1.0, 0.17, 0.020) * heat * heat * joints * 1.1 + vec3(0.62, 0.075, 0.010) * heat * 0.085;
  color += fire * breath * uEmbers.z * loud;
  // Nobody has ever seen the top.
  if (!passage) color *= 1.0 - smoothstep(uWell.w * 1.5, uWell.w * 3.4, vPos.y);
  outColor = throughAir(color, d);
}
`,ui=`// When the hands have closed there is nothing but light.
uniform vec3 uWhite;
layout(location = 0) out vec4 outColor;
void main() { outColor = vec4(uWhite, 0.0); }
`,V=2.05,di=1.9,H={upper:1.95,fore:2.05,palm:.3*V},ea=.955,ta=({at:e,bones:t,thick:n,aside:r})=>({at:[e[0]*V,e[1]*V,e[2]*V],bones:t.map(e=>e*V),thick:n*V,aside:r}),na=ta({at:[.075,-.018,.085],bones:[.165,.135],thick:.037,aside:0}),ra=[{at:[.292,.002,.098],bones:[.19,.13,.095],thick:.0315,aside:1},{at:[.305,.008,.034],bones:[.21,.145,.1],thick:.0325,aside:.25},{at:[.298,.004,-.031],bones:[.195,.135,.095],thick:.0305,aside:-.45},{at:[.272,-.006,-.09],bones:[.15,.1,.085],thick:.027,aside:-1.2}].map(e=>ta({...e,at:[e.at[0],e.at[1],e.at[2]]})),ia=3,aa=()=>({shoulder:new h,wrist:new h,elbow:new h(0,1,0),points:new h(0,-1,0),back:new h(0,0,1),grasp:{curl:.3,spread:.3,thumb:.3},stirs:0,restless:.3}),[U,W,oa,G,K,q,J,Y,sa,ca]=Array.from({length:10},()=>new h);function la(e,t,n,r){q.subVectors(t,e);let i=q.length();q.multiplyScalar(1/Math.max(i,1e-6));let a=Math.max(1,i/((H.upper+H.fore)*ea)),[o,s]=[H.upper*a,H.fore*a],c=(o*o-s*s+i*i)/(2*Math.max(i,1e-6)),l=Math.sqrt(Math.max(0,o*o-c*c));return K.copy(n).addScaledVector(q,-n.dot(q)),K.lengthSq()<1e-6&&K.set(q.y,-q.x,0),K.normalize(),r.copy(e).addScaledVector(q,c).addScaledVector(K,l),a}var ua=class{thumbs;texture;data;constructor(e){this.thumbs=e,this.data=new Float32Array(e.length*17*ia*4),this.texture=new o(this.data,51,e.length,l,t),this.texture.minFilter=this.texture.magFilter=a}write(e,t,n,r,i,a=0,o=1){let s=(e*17+t)*ia*4;this.data.set([n.x,n.y,n.z,a,r.x,r.y,r.z,this.thumbs[e],i.x,i.y,i.z,o],s)}end(e,t,n,r){let i=(e*17+t)*ia*4,a=this.data,o=n*a[i+11];return r.set(a[i+8]+a[i]*o,a[i+9]+a[i+1]*o,a[i+10]+a[i+2]*o)}put(e,{shoulder:t,wrist:n,elbow:r,points:i,back:a,grasp:o,stirs:s,restless:c},l){let u=this.thumbs[e],d=la(t,n,r,G);W.copy(K),U.subVectors(G,t).normalize(),W.addScaledVector(U,-W.dot(U)).normalize(),this.write(e,0,U,W,t,0,d),ca.copy(n),U.subVectors(ca,G).normalize(),W.copy(K).addScaledVector(U,-K.dot(U)).normalize(),Y.copy(i).normalize(),sa.copy(a).addScaledVector(Y,-a.dot(Y)).normalize(),J.copy(sa).addScaledVector(U,-sa.dot(U));let f=0;J.lengthSq()>1e-4&&(J.normalize(),oa.crossVectors(U,W),f=Math.atan2(J.dot(oa),J.dot(W))),this.write(e,1,U,W,G,f*u,d),this.write(e,2,Y,sa,ca);let[p,m]=[Y.clone(),sa.clone()];oa.crossVectors(p,m).multiplyScalar(u);let h=oa.clone(),g=(e,t)=>t.copy(ca).addScaledVector(p,e[0]).addScaledVector(m,e[1]).addScaledVector(h,e[2]),_=e=>c*(.5*Math.sin(l*.83+s*5.1+e*1.9)+.5*Math.sin(l*1.37+s*3.3+e*2.7));g(na.at,G);let v=o.thumb;U.copy(p).multiplyScalar(.62).addScaledVector(m,-.28-.55*v).addScaledVector(h,.78-.75*v).normalize(),W.copy(h).multiplyScalar(.55+.4*v).addScaledVector(m,.75),W.addScaledVector(U,-W.dot(U)).normalize();let y=3;na.bones.forEach((t,n)=>{n>0&&da(U,W,.18+.7*o.curl+.1*_(9)),this.write(e,y++,U,W,G),G.addScaledVector(U,t)}),ra.forEach(({at:t,bones:n,aside:r},i)=>{g(t,G);let a=r*(.035+.24*o.spread)*(1-.8*o.curl);U.copy(p).multiplyScalar(Math.cos(a)).addScaledVector(h,Math.sin(a)),W.copy(m);let s=o.curl*(1+.1*(i-1))+.05*i,c=[.95*s-.06,1.45*s+.1,+s+.05];n.forEach((t,n)=>{da(U,W,c[n]+.16*_(i+n*.35)),this.write(e,y++,U,W,G),G.addScaledVector(U,t)})})}send(){this.texture.needsUpdate=!0}dispose(){this.texture.dispose()}};function da(e,t,n){let[r,i]=[Math.cos(n),Math.sin(n)],[a,o,s]=[e.x,e.y,e.z];e.set(r*a-i*t.x,r*o-i*t.y,r*s-i*t.z),t.set(r*t.x+i*a,r*t.y+i*o,r*t.z+i*s)}var eo=class{position=[];joint=[];look=[];index=[];tube(e,t,n,r,i=!0){let a=this.position.length/3,o=r;e.forEach((r,i)=>{let{bone:a,x:s,high:c,wide:l,low:u=0,next:d,square:f=2,kind:p}=r;i>0&&(o+=Math.max(.002,e[i-1].bone===a?s-e[i-1].x:s+n(e[i-1].bone)-e[i-1].x));for(let e=0;e<=t;e++){let r=e/t*Math.PI*2,[i,m]=[Math.cos(r),Math.sin(r)],h=(Math.abs(i)**f+Math.abs(m)**f)**(-1/f);this.position.push(s,u+i*h*c,m*h*l),this.joint.push(a,d?d[0]:a,d?d[1]:0,d?n(a):0),this.look.push(o,e/t,p===2&&i<.35?1:p,1)}});let s=t+1;for(let n=0;n<e.length-1;n++)for(let e=0;e<t;e++){let t=a+n*s+e;this.index.push(t,t+s,t+s+1,t,t+s+1,t+1)}if(!i)return;let c=a+(e.length-1)*s;for(let e=1;e<t-1;e++)this.index.push(c,c+e,c+e+1)}},to=e=>e===0?H.upper:e===1?H.fore:e===2?H.palm:e<5?na.bones[e-3]:ra[Math.floor((e-5)/3)].bones[(e-5)%3];function no(e,t){let n=new eo,{upper:a,fore:o}=H,s=[],c=(e,t,n,r)=>s.push({bone:0,x:e*a,high:t*di,wide:n*di,next:r,kind:0});c(-.03,.02,.02),c(0,.13,.12),c(.035,.168,.15),c(.09,.17,.15),c(.18,.152,.13),c(.32,.142,.118),c(.5,.13,.108),c(.68,.108,.098),c(.82,.092,.096),c(.9,.098,.108,[1,.08]),c(.955,.108,.12,[1,.28]),c(1,.12,.124,[1,.5]);let l=(e,t,n,r)=>s.push({bone:1,x:e*o,high:t*di,wide:n*di,next:r,kind:0});l(.045,.108,.122),l(.1,.104,.12),l(.2,.116,.122),l(.34,.106,.11),l(.52,.08,.088),l(.7,.061,.072),l(.86,.054,.072),l(.95,.06,.09,[2,.15]),l(1,.061,.096,[2,.5]);let d=H.palm/V,f=(e,t,n,r=0,i=2.6)=>s.push({bone:2,x:e*V,high:t*V,wide:n*V,low:r*V,square:i,kind:1});f(.03,.05,.082),f(.08,.05,.098,-.002),f(.14,.049,.116,-.004),f(.21,.045,.129,-.003,3),f(.27,.04,.134,0,3.4),f(d+.012,.03,.13,.002,3.6),f(d+.03,.012,.118,.002,3.6),n.tube(s,14,to,0);let p=({bones:e,thick:t},r)=>{let i=[];e.forEach((n,a)=>{let o=r+a,s=t*[1,.86,.73][a]*(e.length===2&&a===1?1.06:1),c=t*[.9,.78,.5][a],l=a===e.length-1;a===0&&i.push({bone:o,x:-.045*V,high:s*.7,wide:s*.8,kind:1},{bone:o,x:0,high:s*1.12,wide:s*1.05,kind:1}),i.push({bone:o,x:n*.1,high:s*1.1,wide:s*1.04,kind:1},{bone:o,x:n*.3,high:s*.88,wide:s*.9,kind:1},{bone:o,x:n*.62,high:s*.84,wide:s*.88,kind:1}),l?i.push({bone:o,x:n*.82,high:c*1.25,wide:c*1.45,kind:2},{bone:o,x:n*.97,high:c*.9,wide:c*1.15,low:c*.1,kind:2},{bone:o,x:n*1.14,high:c*.32,wide:c*.62,low:c*.25,kind:2}):i.push({bone:o,x:n*.88,high:c*1.1,wide:c*1.08,next:[o+1,.18],kind:1},{bone:o,x:n,high:c*1.18,wide:c*1.1,next:[o+1,.5],kind:1})}),n.tube(i,8,to,a+o+H.palm)};p(na,3),ra.forEach((e,t)=>p(e,5+t*3));let m=new i,h=new Float32Array(n.position);return m.setAttribute(`position`,new u(h,3)),m.setAttribute(`normal`,new u(ro(n),3)),m.setAttribute(`joint`,new u(new Float32Array(n.joint),4)),m.setAttribute(`look`,new u(new Float32Array(n.look),4)),m.setIndex(n.index),m.setAttribute(`seed`,new r(new Float32Array(t),1)),m.instanceCount=e,m}function ro({position:e,joint:t,index:n}){let r=e.length/3,i=new Float32Array(r*3),a=Array.from({length:17},(e,t)=>{if(t===0)return 0;if(t===1)return H.upper;if(t===2)return H.upper+H.fore;let n=t<5?3:5+Math.floor((t-5)/3)*3,r=0;for(let e=n;e<t;e++)r+=to(e);return r});for(let n=0;n<r;n++)i.set([e[n*3]+a[t[n*4]],e[n*3+1],e[n*3+2]],n*3);let o=new c;o.setAttribute(`position`,new u(i,3)),o.setIndex(n),o.computeVertexNormals();let s=o.getAttribute(`normal`).array,l=new Map;for(let e=0;e<r;e++){let n=`${t[e*4]} ${i[e*3].toFixed(4)} ${i[e*3+1].toFixed(4)} ${i[e*3+2].toFixed(4)}`;l.set(n,[...l.get(n)??[],e])}for(let e of l.values()){if(e.length<2)continue;let t=e.reduce((e,t)=>e.add(G.fromArray(s,t*3)),new h).normalize();for(let n of e)t.toArray(s,n*3)}return s}var io=8.5,ao=27,oo=.8,so=.27,co=.26,lo=e=>.5-Math.sin(Math.asin(S(1-2*e,-1,1))/3),uo=()=>({rise:ao,lean:0,step:0,open:0,over:0,burns:0,fire:1,climbs:0,white:0,held:Array.from({length:12},()=>0),down:Array.from({length:12},()=>0),grips:Array.from({length:12},()=>0),joined:Array.from({length:6},()=>0)}),es=[2,1,3,0];function ts({presence:e,voice:t,notches:n,binding:r},i,a){let o=lo(e),s=S((o-.07)/.73);a.rise=e<=0?ao:ao*(1-s)**1.3;let c=o>.8?.05*Math.sin((o-oo)*io*7)*Math.exp(-(o-oo)*io*3.2):0;a.lean=so*x(.02,.36,r)+.004*Math.sin(i*.37)-c*.35,a.step=+x(.04,co,r),a.open=S((o-.48)/.52),a.over=x(.1,.62,r),a.white=x(.8,1,r)**2;let l=1+.07*Math.sin(i*.9)+.05*Math.sin(i*2.7+1);a.burns=x(.6,.98,o)*l*(.62+.7*t+.14*n)*(1+1.6*x(.16,.74,r))+26*a.white,a.fire=b(1,.34,x(0,.16,o)*(1-x(.78,.8600000000000001,o)))*(1+.1*n)*(1+.5*x(.5,.8,r));let u=0;es.forEach((e,t)=>{let i=C(S(n-t));u+=i,a.joined[e]=i*(1-x(.02,.2,r))}),a.climbs=1.7*u;for(let e=0;e<12;e++){let[t,n]=[e>>1,.5*(e&1)];a.held[e]=x(0,1,S((o-.56-.032*(t+n))/.26)),a.down[e]=x(0,1,S((r-.08-.026*(5-t+n))/.34)),a.grips[e]=C(S((r-.46-.018*(t+n))/.15))}return a}var X=Math.PI/180,ns=[{root:[.965,100*X],rest:{wrist:[4.35,15.6,-1.2],points:[.8,.18,.3],back:[.05,.9,.42],elbow:[.05,1,-.3],curl:.26,spread:.6},takes:[3.45,150*X,0]},{root:[.86,72*X],rest:{wrist:[3.75,12.9,-.7],points:[.6,-.74,.3],back:[.5,.42,.76],elbow:[.2,1,.1],curl:.2,spread:.7},takes:[3.2,44*X,0]},{root:[.72,96*X],rest:{wrist:[2.65,11.5,-.9],points:[.06,-.98,.14],back:[.22,.1,.97],elbow:[1,.55,-.1],curl:.4,spread:.2},takes:[2.9,98*X,.1]},{root:[.58,62*X],rest:{wrist:[3.3,10.2,.3],points:[.34,-.9,.24],back:[.48,.14,.86],elbow:[.7,.9,.1],curl:.26,spread:.45},takes:[2.15,74*X,.65]},{root:[.42,92*X],rest:{wrist:[3.75,8.3,-1.1],points:[.14,-.98,.1],back:[.3,.08,.95],elbow:[1,.6,-.1],curl:.34,spread:.25},takes:[1.5,116*X,-.35]},{root:[.24,60*X],rest:{wrist:[2.45,7.1,.5],points:[.26,-.94,.22],back:[.4,.14,.9],elbow:[1,.5,.2],curl:.42,spread:.3},takes:[1,66*X,.75]}],rs=(e,t,n,r)=>{let i=([e,r,i],a)=>[t*(e+n.gauss()*a),r+n.gauss()*a,i+n.gauss()*a];return{wrist:i(e.wrist,.26*r),points:i(e.points,.08*r),back:i(e.back,.06*r),elbow:i(e.elbow,.1*r),curl:e.curl*n.range(.7,1.3),spread:e.spread*n.range(.7,1.2)}},is=()=>Array.from({length:12},(e,t)=>t&1?-1:1),as=class{frame=new n;arms;reaching=aa();wings=cs.map(e=>new dt(tc[e].rest.length));constructor(e){this.arms=Array.from({length:12},(t,n)=>{let[r,i]=[n>>1,is()[n]],a=e.fork(`arm ${n}`),{root:o,rest:s,takes:c}=ns[r],l=9.3+1.02*(5-r)+(i>0?.42:0);return{side:i,pair:r,stirs:a.range(0,9),root:[o[0]+a.gauss()*.012,o[1]+a.gauss()*.05],takes:[c[0]+(i>0?0:.36),c[1]+a.gauss()*.08,c[2]],rest:rs(s,i,a,i>0?.4:1),folded:{wrist:[-.33+i*.45,l,-.42+n%4*.09],points:[-i*.96,.16,.1],back:[i*.1,.15,.98],elbow:[i,-.35,.45],curl:.3,spread:.1}}})}stand({rise:e,lean:t,step:n}){return this.frame.set(1,0,0,0,0,1,0,e,0,t,1,-P+n,0,0,0,1)}reach(e,t,n,r){let{reaching:i,frame:a}=this;this.arms.forEach(({side:o,pair:s,stirs:c,root:l,rest:u,folded:d,takes:f},p)=>{let[m,h,g,_]=[e.held[p],e.down[p],e.grips[p],e.joined[s]],[v,y,ee]=ti(l[0],o*l[1],-.06);i.shoulder.set(v,y,ee).applyMatrix4(a),ss(i.wrist,d.wrist,u.wrist,m),ss(i.points,d.points,u.points,m),ss(i.back,d.back,u.back,m),ss(i.elbow,d.elbow,u.elbow,m);let x=Math.sin(Math.PI*m);i.points.z+=1.1*x,i.back.y+=.9*x;let[C,w,T]=[b(d.curl,u.curl,m),b(d.spread,u.spread,m),.25];if(_>0){let e=os[s]+o*.17,[,,t]=ti((e-z.low[1])/(z.high[1]-z.low[1]),o*.35,.3);i.wrist.lerp(Z.set(z.low[0]+o*1.12,e-.1,t-.1+.9*Math.sin(Math.PI*S(_))),_),i.points.lerp(Z.set(-o*.95,.24,.06),_),i.back.lerp(Z.set(o*.18,.1,.97),_),i.elbow.lerp(Z.set(o,-.25,.65),_),C=b(C,.1,_),w=b(w,.85,_)}let E=(.1+.17*r)*m*(1-_)*(1-.8*g);i.wrist.x+=E*Math.sin(n*.43+c),i.wrist.y+=E*(Math.sin(n*.31+c*2.3)+.5*r),i.wrist.z+=E*Math.sin(n*.37+c*1.7),i.wrist.applyMatrix4(a);for(let e of[i.points,i.back,i.elbow])e.transformDirection(a);if(h>0){let e=o*f[1],[t,r]=[Math.sin(e),Math.cos(e)],a=S((f[0]-2.5)/.7),s=h*(.45+.55*S(g)),l=b(3.3,b(1.22,1.16,a),s),u=Math.sin(Math.PI*h)*1.2;i.wrist.lerp(Z.set(t*(l+u),f[0]+(.6+.1*Math.sin(n*.6+c))*(1-S(g)),-tn.stair+r*(l+u)),h);let d=-o*f[2];i.points.lerp(Z.set(-t*.72+r*d,b(-.3,-.16,a),-r*.72-t*d),h).normalize(),i.back.lerp(Z.set(t*b(.85,.25,a),b(.5,1,a),r*b(.85,.25,a)),h),i.elbow.lerp(Z.set(t,.25,r*.9),h),C=b(b(C,.1,h),.62,S(g)),w=b(b(w,.95,h),.35,S(g)),T=b(.25,.75,S(g))}i.points.normalize(),Object.assign(i.grasp,{curl:Math.max(0,C-.12*r*(1-h)),spread:w+.25*r*(1-h),thumb:T}),i.stirs=c,i.restless=(.3+.75*r)*(1-.8*_)*(1-.85*S(g)),t.put(p,i,n)}),t.send()}lay(e,t,n,r){cs.forEach((i,a)=>{let{folded:o,spread:s,rest:c,over:l,side:u,light:d}=tc[i],f=en(this.wings[a],o,s,c,S(e.open*1.12-(a>1?.12:0)));f.toward(l,e.over),f.move((e,t)=>{let i=t*t;e.y+=i*(.16+.16*r)*Math.sin(n*.52+a*1.3-t*1.4),e.z+=i*.14*Math.sin(n*.41+a*2.1),e.applyMatrix4(this.frame)});for(let e of f.out)e.transformDirection(this.frame);f.lay(t,a,(t,n,r,i)=>{let a=b(.42,1,x(0,.35,r))*b(1,.75,e.over);i[0]=(u<0?1:.3)*a,i[1]=(u<0?.3:1)*a,i[2]=d*a,i[3]=1},{cup:.06})})}},os=[14.35,12.95,11.55,10.15,0,0],Z=new h,ss=(e,t,n,r)=>void e.set(b(t[0],n[0],r),b(t[1],n[1],r),b(t[2],n[2],r)),cs=[`left`,`right`,`lowLeft`,`lowRight`],ls=e=>e.map(([e,t,n,r,i,a])=>[-e,t,n,-r,i,a]),us={folded:[[.9,13.4,-2.6,.5,.4,-.7],[2.5,14.3,-1.7,.9,.3,-.2],[2.9,12.2,-.1,.9,.1,.45],[2.3,9.4,1.2,.6,.1,.8],[1.2,6.6,1.9,.35,.05,.94]],spread:[[.9,13.4,-2.7,0,.3,-1],[3,15.2,-2.9,.1,.3,-1],[5,15.2,-2.5,.2,.2,-1],[6.4,13.6,-1.9,.3,.1,-1],[7.2,11.2,-1.3,.4,0,-1]],rest:[[.9,13,-2.7,0,.2,-1],[2.4,14.9,-3.3,0,.2,-1],[3.95,16.5,-3.55,.05,.15,-1],[5.4,17.2,-3.5,.1,.1,-1],[6.7,16.8,-3.2,.15,.1,-1]],over:[[.9,13,-2.6,.3,.8,-.5],[3.1,14,-1.5,.75,.65,0],[3.9,11.6,.5,.95,.3,.1],[3.5,8.2,2,.95,.15,.3],[2.75,5.2,2.7,.85,.1,.55]]},ds={folded:[[.9,11.2,-2.6,.4,.2,-.9],[2.2,11.2,-2.2,.9,.1,-.3],[2.8,9.2,-1.1,.95,0,.2],[2.7,6.8,-.1,.9,0,.45],[2.2,4.5,.5,.8,0,.6]],spread:[[.8,11,-2.7,0,.2,-1],[2.8,11.8,-3.2,.1,.2,-1],[4.7,11.2,-3.3,.15,.1,-1],[6.1,9.4,-3.1,.2,.1,-1],[6.9,7.2,-2.8,.25,0,-1]],rest:[[.8,10.9,-2.7,0,.2,-1],[2.5,11.9,-3.3,.05,.15,-1],[4.2,11.4,-3.6,.1,.1,-1],[5.5,9.7,-3.55,.15,.05,-1],[6.3,7.4,-3.4,.2,0,-1]],over:[[.8,10.9,-2.6,.3,.5,-.7],[2.9,11.4,-2.1,.85,.4,-.2],[3.9,9.3,-.9,.97,.2,0],[3.9,6.6,.1,.97,.1,.15],[3.3,4.2,.9,.95,.05,.3]]},ec=e=>({folded:ls(e.folded),spread:ls(e.spread),rest:ls(e.rest),over:ls(e.over)}),tc={left:{side:-1,light:1,...ec(us)},right:{side:1,light:1,...us},lowLeft:{side:-1,light:.55,...ec(ds)},lowRight:{side:1,light:.55,...ds}},Q=(e,t,n,r,i,a,o)=>({face:e,at:t,length:n,wide:r,shape:i,frayed:a,lift:o}),nc=[{...Q(-1,.04,.18,.34,.15,.7,.22),turned:.4},{...Q(-1,.08,.2,.36,.15,.65,.18),turned:.9,sink:-.008},Q(-1,.15,.24,.38,.2,.6,.16),Q(-1,.25,.29,.38,.3,.55,.15),Q(-1,.38,.37,.35,.45,.48,.14),Q(-1,.56,.48,.32,.6,.4,.12),{face:-1,at:.9,length:.98,wide:.2,frayed:.16,shape:1.15,lift:.04,close:1.4}],rc=[{...Q(1,.05,.19,.36,.15,.6,.18),turned:.7},Q(1,.14,.23,.38,.15,.55,.15),Q(1,.25,.28,.38,.25,.5,.14),Q(1,.39,.37,.35,.4,.42,.13),Q(1,.57,.5,.31,.7,.34,.11),{face:1,at:.88,length:1,wide:.2,frayed:.16,shape:1.2,lift:.07,close:1.1}],ic={great:{chord:2.05,thick:.27,flight:[3.4,5.9],broad:[.5,.56],sweep:[1.46,.62]},low:{chord:1.75,thick:.23,flight:[3,4.8],broad:[.44,.48],sweep:[1.4,.42]}};function ac(e){let t=ic[e.startsWith(`low`)?`low`:`great`],{side:n,rest:r,spread:i}=tc[e];return{strip:{length:Math.max(dt.long(r),dt.long(i)),closed:!1,lead:n>0?-1:1,build:e=>({chord:t.chord*(.7+.32*x(0,.28,e)-.58*x(.55,1.03,e)),thick:t.thick*(1.15-.82*e),flight:b(t.flight[0],t.flight[1],x(.35,.95,e)),broad:b(t.broad[0],t.broad[1],x(.45,.95,e)),sweep:b(t.sweep[0],t.sweep[1],x(.34,1,e))})},eyes:[],dress:{rows:[...nc,...rc],scale:t.chord,uneven:3,wild:2.6,snug:1,hand:{count:9,length:.98,from:.62,to:-.2,slim:.075,blunt:1.1},tone:(e,t,n,r,i,a)=>(e<0?.62:.52)*(r?.95:b(.52,.92,x(.05,.6,a)))-.42*n*(r?.7:1)-.18*x(.2,0,i),colour:(e,t,n,r,i,a,o)=>S((r?.15:b(.8,.3,a))+.4*n+.7*(o-.5))+(o>.8?.45*n+.2:0)}}}var oc=()=>cs.map(ac),sc=[.62,.25,.1],cc=[.33,.185,.112],lc=[.0105,.0088,.0084],uc=[.0062,.003,.0017],$=[.92,.97,1],dc=[1,.46,.13],el=[2.7,1.38,.62],tl={dark:[.066,.056,.05],pale:[.29,.255,.225],white:[.38,.34,.3],stain:[.19,.122,.095],shaft:[.3,.255,.215],tip:[.42,.37,.33],fringe:.14,deep:2.1,through:.34,iris:[.5,.5,.5],bead:[.3,.3,.3],cloud:0,lid:[.2,.15,.13],lidPale:[.3,.24,.2],down:[.4,.35,.3],downPale:[.5,.45,.4]},nl=class t{renderer;kit=`firewell`;mirrored=!0;room=.72;path=tn;scene=new m;angel={presence:0,voice:0,notches:0,binding:0};mood={ambient:lc,haze:.022,far:60,flame:$,look:{thick:25e-5}};floor;stretches;embers;sparks;shaft={value:new g(M.radius,-M.s,15,1)};dust;low;wall;rings={value:Array.from({length:4},()=>new g)};heart;white;figure=new e;pose=uo();resting=!1;static async build(e,{rng:n,plate:r}){let i=tr(n.fork(`fire well`));await D();for(let t of[`brick`,`limestone`,`flag`,`wood`])e.tile(t),await D();let a=new v({patches:[new h(-.62,.42,.66),new h(.7,.3,.65),new h(.05,.94,.34)],shares:[.46,.26,.28],thick:.012,mouth:[j.half,j.high,-j.length]}),o=new _(e.gl,ee,{width:1024,height:1024});await D();let s=await y.grow(oc(),{day:a,feather:o.pictures[0],macro:e.macro,colours:tl,stations:15,near:[1.6,.03],fine:!0,pieces:cs.map((e,t)=>[t,1]),cuts:[{parts:8,within:9,round:2},{parts:5,within:1/0,round:2.2}],sketch:{every:3,parts:2}},n.fork(`plumage`));await D();let c=await r(`angel-body`).catch(()=>null);return new t(e,i,n,t=>{let r=new as(n.fork(`sitael`)),i=new ua(is()),l=new p(no(12,r.arms.map(e=>e.stirs/9)),new f({glslVersion:d,vertexShader:oi,fragmentShader:se(ai.replace(`#include "heart"`,dr)),side:0,uniforms:{...A,uMist:O,tMacro:{value:e.macro},tBones:{value:i.texture},...t,uSky:a.uniforms.uSky,uPatch:a.uniforms.uPatch,uShare:a.uniforms.uShare,uBounce:a.uniforms.uBounce}}));return l.frustumCulled=!1,{day:a,feather:o,sitael:r,body:c,cage:new ii(e.macro,t,n.fork(`cage`)),arms:l,bones:i,plumes:s}})}parts;constructor(e,t,n,r){this.renderer=e;let{macro:i}=e;this.embers=new ie(e.gl);let a=e.tile(`brick`);this.wall={uKindled:{value:new g(0,1,0,1)},uEmbers:{value:new g(6.5,9,1.7,.25)},uFire:{value:new h(...cc)},uTime:{value:0}};let o=new f({glslVersion:d,vertexShader:E,fragmentShader:se(li),uniforms:{...A,uMist:O,tColor:{value:a.color},tDetail:{value:a.detail},tMacro:{value:i},uTile:{value:a.metres},uBump:{value:1.6},uWet:{value:1},uMortar:{value:new h(.05,.043,.036)},tCracks:{value:this.embers.picture},uWell:{value:new g(M.radius,-M.s,-j.length,6.5)},uVault:{value:new s(j.half,j.springs)},...this.wall}});this.stretches=new at(M.s+M.radius+1,4),this.stretches.add(t.walls,o,{seenFar:!0}),this.stretches.add(t.stone,oe({tile:e.tile(`limestone`),macro:i,turned:!0,bump:1.1,mortar:[.045,.04,.034],damp:{rises:.6,rising:1,runs:.7,moss:.15}}),{seenFar:!0}),this.stretches.add(t.wood,oe({tile:e.tile(`wood`),macro:i,mortar:[.01,.008,.006],damp:{rises:.9,rising:1,runs:.6,moss:.2}})),this.floor=ae({tile:e.tile(`flag`),macro:i,bump:.9,mortar:[.026,.024,.021],damp:1.3,relief:.012,stains:.9,glitter:.8},{level:nn,away:9,drops:.45,gain:2.4,clear:.5,murky:60,steep:.03},e.mirror),this.disturb(this.floor.material),this.stretches.add(t.floor,this.floor.material,{layer:1,seenFar:!0}),this.sparks=new w(n.fork(`sparks`),260,ci,{uShaft:this.shaft}),this.dust=new te(n.fork(`dust`),Math.min(e.largestPoint,160)),this.low=new ce(i,{high:.55,thick:.03,torn:.8,speed:.6,pale:.2}),this.heart={uHeartLow:{value:new g(0,0,0,.3)},uHeartHigh:{value:new g},uHeart:{value:new h}},this.parts=r(this.heart),this.white=ot(new f({glslVersion:d,vertexShader:re,fragmentShader:ui,uniforms:{uWhite:{value:new h}},...T,depthTest:!1})),this.white.renderOrder=50,this.white.layers.set(1);let{body:c,cage:l,arms:u,plumes:p}=this.parts;this.figure.matrixAutoUpdate=!1,this.figure.add(l.group),c&&(c.stand({s:0,x:0,y:0},0),this.figure.add(c.group)),this.scene.add(this.stretches.group,this.sparks.points,this.dust.points,this.low.group,this.figure,u,p.group,this.white)}disturb(e){let[t,n]=[`swell += drops(vPos.xz) * uWater.y;`,`void main() {`],r=e.fragmentShader;if(!r.includes(t))throw Error(`The water of the kit has changed: the well cannot make rings in it`);e.fragmentShader=r.replace(t,`${t}
  if (water > 0.0) swell += ringed(vPos.xz);`).replace(n,`${si}
${n}`),e.uniforms.uRings=this.rings}get soles(){return this.floor.soles}prepare({time:e,actors:t},n){let{angel:r,pose:i,wall:a,parts:{day:o,sitael:s,body:c,cage:l,arms:u,bones:d,plumes:f}}=this;ts(r,e,i);let p=r.presence>0,m=lo(r.presence),h=i.fire*(1+.05*Math.sin(e*.9)+.03*Math.sin(e*2.3)),g=(m-oo)*8.5,_=r.notches%1,v=_>0?{y:_*13,strong:1.3*Math.sin(Math.PI*_)}:{y:g*8,strong:g>0?2.2*(1-x(.3,1.6,g)):0};a.uKindled.value.set(v.y,1.6,v.strong,h),a.uEmbers.value.y=9+i.climbs,a.uTime.value=e;let y=h*(1+.35*v.strong);A.uGlow.value.set(sc[0]*y,sc[1]*y,sc[2]*y,M.radius),O.value.set(...uc).multiplyScalar(h),this.floor.time.value=e,this.floor.material.uniforms.uWater.value.y=.45+1.2*r.voice*!!p,this.shaft.value.w=h,this.sparks.fly(e),this.dust.drift(n,e),this.low.drift(e);let[ee,C,w,T]=this.rings.value,E=-P-.4;ee.set(0,-P,m*8.5*4.5,p&&m<1?.05*x(0,.03,m)*(1-x(.14,.3,m)):0);let te=g>0?.16*(1-x(.9,1.68,g)):0;C.set(-1.75,E,g*3.9,te),w.set(1.85,E,g*3.9+.4,te);let ne=(r.binding-co)*6;T.set(-1.75,E+i.step,ne*3,ne>0?.1*(1-x(.7,1.7,ne)):0);let D=x(.16,.62,m),[re,ie,ae,oe]=A.uCandles.value,se=A.uFlame.value;p?se.set(...$):se.set(...dc),A.uFlameAir.value=+!p,re.set(-4,7.8+i.rise*.5,-P+5,31*D),ie.set(.3,2.3,-P+4.2+1.6*i.over,13*D*(1-.55*i.over)),ae.set(-3.4,14.6+i.rise*.7,-P+3.6,26*D),oe.set(0,N.rise*-N.steps+1.25,N.to-1.3,p?0:.9*(1+.06*Math.sin(e*9.1)+.05*Math.sin(e*5.3))),A.uAmbient.value.set(lc[0]+.03*D,lc[1]+.031*D,lc[2]+.032*D),this.figure.visible=u.visible=f.group.visible=p;let{uWhite:ce}=this.white.material.uniforms;if(this.white.visible=i.white>0,ce.value.set(1,.95,.86).multiplyScalar(60*i.white**2.4),p){let t=s.stand(i);this.figure.matrix.copy(t),this.figure.matrixWorldNeedsUpdate=!0,s.reach(i,d,e,r.voice),s.lay(i,f.bones,e,r.voice),f.follow(e,r.voice,n,()=>0),c?.live(e,r.voice,S(.15+.35*i.burns));let{uHeartLow:a,uHeartHigh:u,uHeart:p}=this.heart,m=rl.set(...z.low).applyMatrix4(t);a.value.set(m.x,m.y+.4,m.z,.5);let h=rl.set(...z.high).applyMatrix4(t);u.value.set(h.x,h.y-.4,h.z,0),p.value.set(...el).multiplyScalar(i.burns),l.burn(e,il.set(1,b(1,1.2,i.over),b(1,1.8,i.over)).multiplyScalar(1.15*i.burns));let g=o.uniforms,_=.72*D;g.uSky.value.set($[0],$[1],$[2]).multiplyScalar(_),g.uBounce.value.set(.2,.1,.052).multiplyScalar(y).addScaledVector(g.uSky.value,.1),g.uGrey.value.copy(O.value),g.uSun.value.set((a.value.x+u.value.x)/2,(a.value.y+u.value.y)/2,(a.value.z+u.value.z)/2,.5),g.uSunLight.value.copy(p.value).multiplyScalar(1.6),this.floor.soles.length>=8&&c?.tread(this.floor.soles,4)}if(p){let e=t[0]?i.over:0;A.uDay.value.set(-.33,b(10.2,5.4,e)+i.rise,-P+b(-1.8,.4,e),5.5*i.burns),A.uDayColor.value.set(...el).multiplyScalar(1/el[0])}else A.uDay.value.w=0;this.stretches.reach(n.position,[])}rest(){this.resting=!0,this.parts.feather.rest()}async wake(){this.resting&&(this.resting=!1,this.parts.feather.paint(),await ne(this.renderer.gl))}dispose(){let{feather:e,body:t,cage:n,bones:r,plumes:i}=this.parts;for(let a of[e,t,n,r,i])a?.dispose();this.embers.dispose(),this.sparks.dispose(),nt(this.scene)}},rl=new h,il=new h,al=(e,t)=>nl.build(e,t);export{al as make};