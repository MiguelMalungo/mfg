import{B as e,Sn as t,k as n,nn as r,qt as i,vn as a,yn as o,z as s}from"./three.core-CX-HbF2M.js";import{t as c}from"./surface.vert-BgNHbX5I.js";import{t as l}from"./quad.vert-DwOObcSm.js";import{r as u}from"./light-BKrLYgNe.js";import{n as d}from"./quad-0J2MwVou.js";import{n as f}from"./squeeze-DI0YX0V_.js";import{a as p,u as m}from"./surfaces-DPtTIPj7.js";var h=`// The cracks in a wall that burns inside, drawn once into a picture that repeats: r = the light
// in them, g = the heat around them, b = which of them burn longest.
#include "noise"
in vec2 vUv;
out vec4 outColor;

void main() {
  vec2 at = vUv + vec2(fbm(vUv, 5, 101, 5), fbm(vUv, 5, 141, 5)) * 0.10 + vec2(fbm(vUv, 24, 161, 3), fbm(vUv, 24, 181, 3)) * 0.014;
  vec3 large = cells(at, 5, 201), small = cells(at, 13, 231);
  // How far it is to the nearest crack, in shares of the picture.
  float far1 = (large.y - large.x) / 5.0, far2 = (small.y - small.x) / 13.0;
  float open = fbm(vUv, 7, 251, 4);
  float runs = smoothstep(-0.24, 0.10, fbm(vUv, 3, 271, 4)), splits = smoothstep(-0.12, 0.18, fbm(vUv, 6, 291, 3)) * runs;
  float wide = 0.0030 * (0.22 + 2.2 * smoothstep(-0.25, 0.42, open));
  float one = runs * exp(-far1 * far1 / (wide * wide)), two = splits * exp(-far2 * far2 / (wide * wide * 0.16));
  float heat = runs * (0.6 * exp(-far1 * 40.0) + 0.4 * exp(-far1 * 14.0)) * (0.45 + 0.8 * smoothstep(-0.25, 0.42, open)) + 0.35 * splits * exp(-far2 * 80.0);
  outColor = vec4(max(one, 0.75 * two), heat, 0.5 + 0.9 * open, 1.0);
}
`,g=`// Old walls that burn inside: brick or stone as anywhere, with fire in the cracks.
#include "seen"
#include "stone"

uniform vec3 uMortar;
uniform vec4 uDamp;        // how high the water has climbed (m), how wet that is, how wet the runs are, moss
uniform sampler2D tCracks; // r = the light in them, g = the heat around them, b = which burn longest
uniform vec4 uEmbers;      // metres across that picture, how high they reach (m), how bright, how much of the wall has none
uniform float uLeft;       // how much of the fire is left, 0..1
uniform float uTime;

layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  Skin skin = laidFromThreeSides(vPos, N);
  addMortar(skin, uMortar);

  // Metres along the wall, and up. On a vault: across it.
  vec2 along = abs(N.y) > 0.75 ? vPos.xz : vec2(abs(N.x) > abs(N.z) ? vPos.z : vPos.x, vPos.y);
  // Each of the four walls has other ones.
  float wall = abs(N.x) > abs(N.z) ? 2.0 + sign(N.x) : 5.0 + 2.0 * sign(N.z);
  vec4 slow = texture(tMacro, vec2(along.x * 0.047 + wall * 0.31, along.y * 0.06));
  vec4 quick = texture(tMacro, vec2(along.x * 0.43 + 0.3, along.y * 0.39));
  vec3 albedo = skin.color * vTint.rgb * 2.0;
  float rising = uDamp.x > 0.0 ? 1.0 - smoothstep(0.03, uDamp.x, vPos.y + (slow.r - 0.5) * 2.0 * uDamp.x) : 0.0;
  float running = smoothstep(0.55, 0.70, texture(tMacro, vec2(along.x * 0.55, along.y * 0.035)).g) * (1.0 - N.y * N.y);
  float wet = clamp(rising * uDamp.y + running * uDamp.z, 0.0, 1.0);
  float moss = smoothstep(0.50, 0.70, slow.g * 0.60 + quick.b * 0.38 + 0.16 * rising + 0.42 * (0.62 - skin.height) - 0.06) * uDamp.w;
  albedo = mix(albedo, vec3(0.027, 0.034, 0.014) * (0.55 + 1.1 * quick.a), moss);
  albedo *= mix(vec3(1.0), vec3(0.50, 0.54, 0.48), wet * 0.9) * (0.70 + 0.60 * slow.a);
  float rough = mix(skin.rough, 0.24, wet * 0.8 * (1.0 - moss));

  // The cracks climb out of the water, in some places to the vault and in others hardly at all.
  vec4 crack = texture(tCracks, along / uEmbers.x + vec2(wall * 0.37, 0.13));
  float climbs = uEmbers.y * (0.30 + 1.5 * smoothstep(0.34, 0.70, slow.g));
  float here = (1.0 - smoothstep(0.35 * climbs, climbs, vPos.y)) * smoothstep(uEmbers.w, uEmbers.w + 0.16, slow.b);
  // What is left of the fire is in the deepest of them.
  float lives = smoothstep(1.0 - uLeft * 1.25, 1.35 - uLeft * 1.25, crack.b) * smoothstep(0.0, 0.12, uLeft);
  float breath = 0.80 + 0.20 * sin(uTime * 0.7 + slow.r * 40.0) * sin(uTime * 0.23 + slow.a * 25.0) + 0.10 * (texture(tMacro, along * 0.9 + vec2(0.0, -uTime * 0.05)).r - 0.5);
  float core = crack.r * here * lives, heat = crack.g * here * mix(lives, 1.0, 0.2 * uLeft) * uLeft;

  // Where it burns the brick is gone; around it, it is black with soot, and it glows.
  albedo *= 1.0 - 0.75 * smoothstep(0.1, 0.6, crack.r * here) - 0.35 * smoothstep(0.15, 0.7, crack.g * here);
  vec3 color = shade(vPos, skin.normal, toEye / d, albedo, rough, 0.04, vTint.a * skin.open);
  vec3 fire = vec3(1.0, 0.20, 0.022) * core * 2.4 + vec3(1.0, 0.46, 0.10) * core * core * 4.6;
  // It shows through the joints beside them, and the bricks themselves are red.
  float joints = smoothstep(0.46, 0.24, skin.height);
  fire += vec3(1.0, 0.17, 0.016) * heat * heat * (0.10 + 1.9 * joints) + vec3(0.62, 0.070, 0.006) * heat * 0.10;
  color += fire * breath * uEmbers.z;
  outColor = throughAir(color, d);
}
`,_=1024,v=class{left={value:1};time={value:0};cracks;constructor(a){this.cracks=new t(_,_,{depthBuffer:!1,wrapS:i,wrapT:i,magFilter:s,minFilter:e,generateMipmaps:!0,anisotropy:Math.min(4,a.capabilities.getMaxAnisotropy())});let o=new r({glslVersion:n,vertexShader:l,fragmentShader:m(h),depthTest:!1,depthWrite:!1});d(a,o,this.cracks),o.dispose(),f(a,[this.cracks,`colors`])}wall({tile:e,macro:t,bump:i=1,mortar:s=[.12,.11,.09],damp:{rises:l=0,rising:d=0,runs:f=0,moss:h=0}={},metres:_=6,reaches:v,bright:y=1,whole:b=.34}){return new r({glslVersion:n,vertexShader:c,fragmentShader:m(g),uniforms:{...u,uMist:p,tColor:{value:e.color},tDetail:{value:e.detail},tMacro:{value:t},uTile:{value:e.metres},uBump:{value:i},uWet:{value:1},uMortar:{value:new a(...s)},uDamp:{value:new o(l,d,f,h)},tCracks:{value:this.cracks.texture},uEmbers:{value:new o(_,v,y,b)},uLeft:this.left,uTime:this.time}})}get picture(){return this.cracks.texture}dispose(){this.cracks.dispose()}};export{v as t};