import{k as e,nn as t,vn as n,yn as r}from"./three.core-CX-HbF2M.js";import{i}from"./torch-Df27TcOZ.js";import{o as a}from"./surface.vert-BxR-ja2O.js";import{t as o}from"./quad-0J2MwVou.js";import{n as s}from"./bake-B6ESHk4f.js";import{c}from"./plumes-BQVweT6l.js";import{c as l}from"./surfaces-CIueP0s3.js";import{l as u}from"./feather-mesh-C_Fpinar.js";var d=6.5,f=.075;function p({half:e,high:t,length:n},r,i){if(r.z<-n)return 1/0;let a=Math.min(i.x?(Math.sign(i.x)*e-r.x)/i.x:1/0,i.y?((i.y>0?t:0)-r.y)/i.y:1/0,i.z>0?-r.z/i.z:1/0);return r.z+i.z*a<-n?1/0:a}var m=new n;function h(e,t,n,r=1,i=d){return m.copy(n),r*g(1+i*u(-.6,e.length-1.4,e.length+t.z),p(e,t,m))}function g(e,t){let n=f*a.uTorch.value*i(t);return e/Math.cbrt(1+(e*n)**3)}var _=`// Clouds from below, one picture that repeats: r how thick they are, gb which way they swell
// (so that they can be lit from anywhere), a fine shreds.
#include "noise"
in vec2 vUv;

vec2 pushed(vec2 uv, int period, float by, int seed) {
  return uv + by * vec2(fbm(uv, period, seed, 4), fbm(uv, period, seed + 9, 4));
}

// Heaps without an edge between them.
float heaped(vec2 uv, int period, int seed) {
  vec2 p = uv * float(period);
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  float sum = 0.0, all = 0.0;
  for (int y = -1; y <= 2; y++) {
    for (int x = -1; x <= 2; x++) {
      vec3 h = hash(i + ivec2(x, y), ivec2(period), seed);
      vec2 to = vec2(x, y) + h.xy - f;
      float w = exp(-dot(to, to) * 4.5);
      sum += w * h.z;
      all += w;
    }
  }
  return sum / max(all, 1e-4);
}

#if STAGE == 0
layout(location = 0) out vec4 outRelief;
void main() {
  vec2 uv = pushed(vUv, 4, 0.030, 11);
  float mass = 0.5 + 0.62 * fbm(uv, 3, 51, 7);
  float heaps = 0.5 * heaped(uv, 5, 61) + 0.3 * heaped(pushed(uv, 12, 0.012, 31), 11, 71) + 0.2 * heaped(pushed(uv, 24, 0.008, 41), 23, 81);
  float shreds = 0.5 + 0.75 * fbm(pushed(vUv, 7, 0.045, 101), 8, 111, 6);
  outRelief = vec4(0.62 * mass + 0.38 * heaps, shreds, 0.0, 1.0);
}
#else
uniform sampler2D tRelief;
uniform float uTexel;
uniform float uDepth;
layout(location = 0) out vec4 outColor;
void main() {
  vec4 here = texture(tRelief, vUv);
  // The slope over a few steps at once: a cloud has no sharp edges.
  vec2 slope = vec2(0.0);
  for (int i = 1; i <= 3; i++) {
    float e = uTexel * float(i * i);
    slope += vec2(texture(tRelief, vUv - vec2(e, 0)).r - texture(tRelief, vUv + vec2(e, 0)).r,
                  texture(tRelief, vUv - vec2(0, e)).r - texture(tRelief, vUv + vec2(0, e)).r) / (2.0 * e) / 3.0;
  }
  outColor = vec4(here.r, clamp(slope * uDepth * 0.5 + 0.5, 0.0, 1.0), here.g);
}
#endif
`,v=`// The sky over an angel's place: two layers of clouds that drift, thick or thin, torn or whole,
// and at the foot of it the land, lost in the air.
#include "day"
#include "heaven"
in vec3 vRay;
uniform sampler2D tMacro;
uniform vec4 uLand;        // how high it stands (tangent), how ragged it is, how far it is lost in the air, how fine it is
layout(location = 0) out vec4 outColor;
#include "opening"

void main() {
  vec3 ray = normalize(vRay);
  float thick;
  vec3 sky = heavenAt(ray, thick);
  sky = opened(sky, ray, thick);

  // Trees and roofs far off, only just darker than the air before them.
  if (uLand.x > 0.0) {
    float turn = atan(ray.x, -ray.z), steep = ray.y / max(length(ray.xz), 1e-3);
    float crest = texture(tMacro, vec2(turn * 0.32, 0.31)).r * 0.6 + texture(tMacro, vec2(turn * 1.27, 0.77)).b * 0.4;
    float twigs = texture(tMacro, vec2(turn * uLand.w, steep * uLand.w)).g * 0.6 + texture(tMacro, vec2(turn, steep) * uLand.w * 2.7).a * 0.4;
    float top = uLand.x * (0.35 + 1.3 * crest) + uLand.x * uLand.y * (twigs - 0.5);
    float land = smoothstep(top + 0.006, top - 0.010, steep);
    sky = mix(sky, sky * uLand.z, land);
    // Nearer, and darker: a hedge, a bank, whatever stands there.
    float bank = texture(tMacro, vec2(turn * 0.71 + 0.4, 0.13)).g * 0.7 + texture(tMacro, vec2(turn * 3.1, 0.52)).r * 0.3;
    float before = uLand.x * (1.1 * bank - 0.62) + uLand.x * uLand.y * 0.7 * (twigs - 0.5);
    sky *= 1.0 - 0.42 * smoothstep(before + 0.008, before - 0.014, steep) * (0.8 + 0.4 * twigs);
  }
  vec4 air = airTo(cameraPosition + ray * 90.0);
  outColor = vec4(sky * mix(air.a, 1.0, 0.8) + (air.rgb - uGrey * (1.0 - air.a) * 0.8), 90.0);
}
`,y=e=>s(e,_,1024,.17,1),b=class{weather;mesh;deep=new n;bright=new n;gap=new n;foot=new n;behind=new r(0,1,0,8);behindLight=new n;material;heaven;drift=new r;constructor(n,i,a,s,u={},d={}){this.weather=s;let{lay:f,land:p=[0,0,1,1]}=s;this.heaven={tClouds:{value:i},uThickCloud:{value:this.deep},uThinCloud:{value:this.bright},uClearing:{value:this.gap},uFoot:{value:this.foot},uBehind:{value:this.behind},uBehindLight:{value:this.behindLight},uLay:{value:new r(...f)},uDrift:{value:this.drift}},this.material=new t({glslVersion:e,vertexShader:l,fragmentShader:c(v,u),side:2,depthWrite:!1,uniforms:{...n.uniforms,...this.heaven,...d,tMacro:{value:a},uLand:{value:new r(...p)}}}),this.mesh=o(this.material),this.mesh.renderOrder=5}at(e){this.drift.set(...this.weather.wind).multiplyScalar(e)}dispose(){this.material.dispose()}};export{h as i,y as n,g as r,b as t};