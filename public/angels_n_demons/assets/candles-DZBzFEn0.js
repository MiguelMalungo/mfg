import{A as e,M as t,N as n,i as r,k as i,nn as a,q as o,yn as s}from"./three.core-CX-HbF2M.js";import{i as c,t as l}from"./surface.vert-BgNHbX5I.js";import{t as u}from"./glsl-DOh0oPSB.js";import{t as d}from"./masonry-DeGYeOVu.js";import{r as f}from"./light-BKrLYgNe.js";var p=`in vec2 vAt;
in float vPower;
in float vSeed;
in float vDistance;
uniform float uTime;
uniform float uHaze;
layout(location = 0) out vec4 outColor;

void main() {
  float y = vAt.y * 0.5 + 0.5;
  // A drop: round at the wick, drawn out to a thread at the tip.
  float up = clamp((y - 0.12) / 0.80, 0.0, 1.0);
  float wide = 0.40 * pow(max(sin(3.14159 * pow(up, 0.56)), 0.0), 0.85) * (1.0 - 0.35 * up);
  float wobble = 0.05 * sin(up * 9.0 - uTime * 11.0 + vSeed) * up;
  float across = abs(vAt.x + wobble) / max(wide, 1e-3);
  float body = smoothstep(1.0, 0.25, across) * step(0.001, up) * step(up, 0.999);
  float core = smoothstep(0.75, 0.0, across) * smoothstep(0.02, 0.30, up) * smoothstep(1.0, 0.45, up);
  vec3 color = vec3(1.0, 0.36, 0.055) * body * 5.0 + vec3(1.0, 0.78, 0.42) * core * 16.0;
  color += vec3(0.10, 0.22, 0.9) * body * smoothstep(0.22, 0.0, up) * 1.2;
  color *= smoothstep(0.02, 0.12, vPower);
  outColor = vec4(color * exp(-uHaze * vDistance), 1.0);
}
`,m=`// A flame is a small upright card that always turns to the lens.
in vec4 flame;    // xyz = the wick, w = a number of its own
in float lit;     // which flame it is
uniform vec4 uFlames[8];
uniform float uTime;
out vec2 vAt;
out float vPower;
out float vSeed;
out float vDistance;

void main() {
  float power = uFlames[int(lit + 0.5)].w;
  vPower = power;
  vSeed = flame.w * 40.0;
  vAt = position.xy;
  float tall = 0.036 * (0.75 + 1.1 * power);
  // It leans away from draughts.
  float t = uTime * 1.3 + vSeed;
  float lean = (sin(t * 1.7) * 0.5 + sin(t * 2.9 + 1.0) * 0.3 + sin(t * 7.3) * 0.12) * 0.006;
  float up = position.y * 0.5 + 0.5;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 P = flame.xyz + right * (position.x * 0.021 + lean * up * up) + vec3(0.0, (up * 1.5 - 0.22) * tall, 0.0);
  vec4 seen = viewMatrix * vec4(P, 1.0);
  vDistance = length(seen.xyz);
  gl_Position = projectionMatrix * seen;
}
`,h=`// Candle wax: lit like everything else, and glowing from inside near its own flame.
#include "light"

in vec3 vPos;
uniform vec4 uFlames[8];
in vec3 vNormal;
in vec4 vTint;
in vec2 vStone;
layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 albedo = vec3(0.60, 0.53, 0.39) * vTint.rgb * 2.0;
  vec3 color = shade(vPos, N, toEye / d, albedo, 0.38, 0.04, vTint.a);
  for (int i = 0; i < 8; i++) {
    if (uFlames[i].w <= 0.0) continue;
    float near = length(uFlames[i].xyz - vPos);
    color += vec3(1.0, 0.42, 0.10) * uFlames[i].w * 9.0 * exp(-near * 34.0);
  }
  outColor = vec4(color * clearAir(d), d);
}
`,g=.25;function _(e,t){let n=e+t*37,r=Math.sin(n*1.9)*.05+Math.sin(n*3.7+1.3)*.04,i=Math.max(0,Math.sin(n*.43)*Math.sin(n*.71+2)-.55)/.45,a=(Math.sin(n*17.3)+Math.sin(n*23.9+.7))*.5;return 1+r-i*(.28+.16*a)}var v=2,y=8;function b(e,t){if(e.length<=t)return e.map(()=>1);let n=[...e].sort((e,t)=>e-t)[t];return e.map(e=>Math.min(1,Math.max(0,(n-e)/v)))}var x=class{group=new e;lit;glows=[];flameTime={value:0};burning={value:Array.from({length:y},()=>new s)};constructor(e,t){let n=new d;for(let r of e)this.melt(n,r,t);this.group.add(new o(n.finish(()=>1),new a({glslVersion:i,vertexShader:l,fragmentShader:u(h),uniforms:{...f,uFlames:this.burning},side:0}))),this.lit=e.filter(e=>e.lit).slice(0,y).map(({x:e,y:n,z:r,tall:i})=>({x:e,y:n+i+.024,z:r,seed:t.next()})),this.lit.forEach((e,t)=>{let n=this.glows.find(t=>Math.hypot(t.x-e.x,t.z-e.z)<2.2);if(!n)return void this.glows.push({x:e.x,y:e.y,z:e.z,flames:[t]});let r=n.flames.push(t);for(let t of[`x`,`y`,`z`])n[t]+=(e[t]-n[t])/r}),this.lit.length>0&&this.group.add(this.flames())}melt(e,{x:t,y:n,z:r,tall:i,lit:a},o){let s=o.range(.021,.029),c=.5+o.gauss()*.05,l={tone:[c,c*.98,c*.93],number:o.next()},u=Array.from({length:3},()=>({at:o.range(0,Math.PI*2),wide:o.range(3,9),size:o.range(.003,.009)})),d={x:o.gauss()*.02,z:o.gauss()*.02},f=(e,t)=>({y:n+e,halfX:t,halfZ:t,power:2}),p=s*o.range(1.7,2.4),m=[f(-.001,p),f(.004,p*.94),f(.007,p*.74),f(.012,s*1.16),f(i*.35,s*1.03),f(i*.7,s),f(i-.004,s*1.01),f(i,s*.9),f(i-(a?.007:.003),s*.6),f(i-(a?.009:.003),.0025)];e.loft(t,r,m,18,l,(e,t,r)=>{let a=t.y-n,o=0;for(let t of u)o+=t.size*Math.max(0,Math.cos(e-t.at))**t.wide;a<i-.003&&(r.x+=Math.cos(e)*o,r.z+=Math.sin(e)*o),r.x+=d.x*a,r.z+=d.z*a});let h={tone:[.05,.045,.045],number:0},g=i-(a?.009:.003);e.loft(t+d.x*i,r+d.z*i,[f(g,.0016),f(g+.008,.0015),f(g+.013,4e-4)],5,h)}flames(){let e=new n;e.setAttribute(`position`,new r(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),e.setIndex([0,1,2,0,2,3]),e.setAttribute(`flame`,new t(new Float32Array(this.lit.flatMap(e=>[e.x,e.y-.012,e.z,e.seed])),4)),e.setAttribute(`lit`,new t(new Float32Array(this.lit.map((e,t)=>t)),1)),e.instanceCount=this.lit.length;let s=new o(e,new a({glslVersion:i,vertexShader:m,fragmentShader:p,uniforms:{uFlames:this.burning,uHaze:f.uHaze,uTime:this.flameTime},...c}));return s.frustumCulled=!1,s}burn(e,t){this.flameTime.value=e,this.lit.forEach(({x:t,y:n,z:r,seed:i},a)=>this.burning.value[a].set(t,n,r,g*_(e,i)));let n=b(this.glows.map(e=>Math.hypot(e.x-t.x,e.z-t.z)),4),r=this.glows.map((e,t)=>({glow:e,share:n[t]})).filter(({share:e})=>e>0);f.uCandles.value.forEach((e,t)=>{let{glow:n,share:i}=r[t]??{glow:null,share:0};n?e.set(n.x,n.y,n.z,i*n.flames.reduce((e,t)=>e+this.burning.value[t].w,0)):e.set(0,0,0,0)})}};export{_ as n,b as r,x as t};