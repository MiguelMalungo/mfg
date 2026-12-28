import{M as e,N as t,i as n,k as r,nn as i,q as a,vn as o}from"./three.core-CX-HbF2M.js";import{r as s}from"./light-BKrLYgNe.js";import{a as c,u as l}from"./surfaces-DPtTIPj7.js";var u=`// Old cloth: faded, stained by years of rain, and torn. Two colours, sewn together; they say nothing.
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec4 vAt;
in vec4 vTone;
in vec4 vOther;
flat in float vOwn;
uniform sampler2D tMacro;
uniform vec3 uThrough;   // the night that shines through it from behind
layout(location = 0) out vec4 outColor;

void main() {
  vec3 tone = clamp(vTone.rgb, 0.0, 1.0), other = clamp(vOther.rgb, 0.0, 1.0);
  float torn = clamp(vTone.a, 0.0, 1.0), kind = floor(vOther.a + 0.5);
  float u = vAt.x, v = vAt.y;
  vec2 p = vec2(u * vAt.z, v * vAt.w);
  vec2 own = fract(vOwn * vec2(37.7, 91.3));
  vec4 slow = texture(tMacro, p * vec2(0.45, 0.19) + own), quick = texture(tMacro, p * vec2(1.9, 0.26) + own.yx), fine = texture(tMacro, p * vec2(5.3, 3.1) + own * 3.0);

  // How far it is, in metres, to where it is torn off. The lower end hangs in rags,
  float rag = texture(tMacro, vec2(p.x * 0.31 + own.x, own.y)).r * 0.62 + texture(tMacro, vec2(p.x * 1.7 + own.y, own.x)).g * 0.38;
  float left = (1.0 - v) * vAt.w - torn * vAt.w * 1.25 * max(0.0, rag - 0.30) - 0.05 * fine.r;
  // tears run up from there,
  left = min(left, (0.70 - 0.25 * torn * smoothstep(0.25, 1.0, v) - quick.g) * 0.45);
  // and moths, weather and time have made holes.
  left = min(left, (0.80 - 0.15 * torn - 0.05 * v - slow.b * 0.75 - fine.g * 0.25) * 0.9);
  left = min(left, (1.0 - abs(u)) * vAt.z - 0.020 * torn * fine.b - 0.03 * torn * max(0.0, quick.r - 0.5));
  float there = clamp(left / max(fwidth(left), 0.003) + 0.5, 0.0, 1.0);
  if (there < 0.3) discard;

  // How the two colours are divided, with a seam between them.
  float seam = 1.0;
  if (kind == 0.0) seam = u;
  else if (kind == 1.0) seam = max(abs(u) - 0.74, 0.055 - v) * 1.0;
  else if (kind == 2.0) seam = abs(fract(v * vAt.w / 1.3 + 0.1) - 0.5) - 0.27;
  else seam = 0.085 - abs(v - 0.30 - 0.16 * (1.0 - abs(u)));
  seam += 0.012 * (quick.a - 0.5);
  float share = smoothstep(-0.008, 0.008, seam);
  vec3 albedo = mix(tone, other, share) * (1.0 - 0.30 * exp(-abs(seam) * 90.0));

  // The sun has bleached it in the folds, the rain has washed the dye down, mould came last.
  float runs = texture(tMacro, vec2(p.x * 1.3 + own.x, p.y * 0.07)).g;
  albedo = mix(albedo, vec3(dot(albedo, vec3(0.4, 0.4, 0.2))) * vec3(1.15, 1.08, 0.96) + 0.010, 0.20 + 0.45 * smoothstep(0.45, 0.72, slow.r));
  albedo *= mix(1.0, 0.45, smoothstep(0.46, 0.66, runs * 0.75 + 0.35 * v));
  albedo = mix(albedo, vec3(0.020, 0.024, 0.013), 0.85 * smoothstep(0.56, 0.74, fine.a * 0.45 + slow.g * 0.45 + 0.22 * v));
  // Threads, and frayed edges.
  albedo *= 0.80 + 0.40 * texture(tMacro, p * vec2(21.0, 27.0)).a;
  albedo *= 1.0 - 0.35 * smoothstep(0.035, 0.0, left);

  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 N = normalize(vNormal);
  if (dot(N, toEye) < 0.0) N = -N;
  vec3 color = shade(vPos, N, toEye / d, albedo, 0.95, 0.018, 0.92) + uThrough * albedo * (0.5 + 0.5 * abs(N.y));
  vec4 seen_ = throughAir(color, d);
  // As with leaves (leaf.frag.glsl): its edge covers only some of the samples of a pixel.
  outColor = vec4(seen_.rgb, there >= 0.94 ? max(d, 1.0) : there);
}
`,d=`// A torn cloth that hangs from its upper edge. The wind runs down it in waves, and the free end has the most of it.
in vec2 at;        // -1..1 across, 0..1 down
in vec4 iTop;      // the middle of its upper edge, and a number of its own
in vec4 iEdge;     // along that edge: which way, times half its width; and how long the cloth is
in vec4 iTone;     // its colour, and how torn it is
in vec4 iOther;    // its second colour, and how the two are divided
uniform float uTime;
uniform float uWind;
out vec3 vPos;
out vec3 vNormal;
out vec4 vAt;      // where on the cloth: across and down (shares), and its size in metres
out vec4 vTone;
out vec4 vOther;
flat out float vOwn;

vec3 hang(vec2 p) {
  float own = iTop.w, half_ = length(iEdge.xyz), u = p.x * half_, down = p.y * iEdge.w;
  vec3 S = iEdge.xyz / half_, F = normalize(vec3(-S.z, 0.0, S.x));
  // It never hung quite straight: folds that begin where it is tied.
  float n = (0.034 * sin(u * 7.1 + own * 40.0 + 0.6 * sin(down * 1.7 + own * 9.0)) + 0.013 * sin(u * 17.0 + own * 71.0 + down * 0.6)) * (1.0 - 0.35 * p.y);
  float t = uTime + own * 60.0, free_ = p.y * p.y;
  // A draught that never quite stops, and now and then a gust.
  float gust = uWind * (0.28 + 0.72 * pow(0.5 + 0.5 * sin(t * 0.33 + iTop.z * 0.11), 2.0));
  n += gust * (0.46 * free_ * (0.72 + 0.28 * sin(t * 0.9)) + p.y * (0.13 * sin(down * 2.1 - t * 2.3 + u * 0.9) + 0.05 * sin(down * 4.3 - t * 3.9 - u * 2.3)));
  // Between its ties it sags. And what swings out comes up: cloth does not stretch.
  float slack = 0.028 * abs(sin(p.x * 7.854)) * exp(-down * 4.0);
  return iTop.xyz + S * (u * (1.0 - 0.06 * p.y) + gust * 0.10 * free_ * sin(t * 1.3)) + F * n - vec3(0.0, down + slack - 0.5 * n * n / max(down, 0.4), 0.0);
}

void main() {
  vPos = hang(at);
  vec3 across_ = hang(at + vec2(0.03, 0.0)) - hang(at - vec2(0.03, 0.0)), down_ = hang(at + vec2(0.0, 0.012)) - hang(at - vec2(0.0, 0.012));
  vNormal = normalize(cross(down_, across_));
  vAt = vec4(at, length(iEdge.xyz), iEdge.w);
  vTone = iTone;
  vOther = iOther;
  vOwn = iTop.w;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,f={halves:0,border:1,bars:2,angle:3},[p,m]=[12,26],h=e=>e*p*m*2,g=class{mesh;time={value:0};wind={value:1};constructor(h,g,{through:_=[0,0,0]}={}){let v=new t,y=[],b=[];for(let e=0;e<=m;e++)for(let t=0;t<=p;t++)y.push(t/p*2-1,e/m);for(let e=0;e<m;e++)for(let t=0;t<p;t++){let n=e*(p+1)+t;b.push(n,n+p+1,n+p+2,n,n+p+2,n+1)}v.setAttribute(`position`,new n(new Float32Array(y.length/2*3),3)),v.setAttribute(`at`,new n(new Float32Array(y),2)),v.setIndex(b);let x=(t,n)=>v.setAttribute(t,new e(new Float32Array(g.flatMap(n)),4));x(`iTop`,({from:e,to:t,number:n})=>[...e.map((e,n)=>(e+t[n])/2),n]),x(`iEdge`,({from:e,to:t,long:n})=>[...e.map((e,n)=>(t[n]-e)/2),n]),x(`iTone`,({colours:[e],torn:t})=>[...e,t]),x(`iOther`,({colours:[,e],divided:t})=>[...e,f[t]]),v.instanceCount=g.length,this.mesh=new a(v,new i({glslVersion:r,vertexShader:d,fragmentShader:l(u),side:2,alphaToCoverage:!0,uniforms:{...s,uMist:c,tMacro:{value:h},uTime:this.time,uWind:this.wind,uThrough:{value:new o(..._)}}})),this.mesh.frustumCulled=!1,this.mesh.visible=g.length>0}blow(e){this.time.value=e}};export{h as n,g as t};