import{M as e,N as t,i as n,k as r,nn as i,q as a}from"./three.core-CX-HbF2M.js";import{i as o,r as s}from"./surface.vert-BgNHbX5I.js";import{t as c}from"./glsl-DOh0oPSB.js";import{r as l}from"./light-BKrLYgNe.js";var u=`in vec2 vAt;
in vec3 vLight;
layout(location = 0) out vec4 outColor;

void main() {
  // At the rim of a card this thin \`vAt\` can lie outside it.
  vec2 left = max(vec2(0.0), 1.0 - vAt * vAt);
  outColor = vec4(vLight * left.x * left.y, 1.0);
}
`,d=`// Drops that fall from above, each from its own place, again and again.
#include "light"
in vec4 drip;      // where it falls: x, z; from how high; a number of its own
in vec2 corner;
uniform float uTime;
uniform float uGround;     // where they end
uniform float uFocal;      // pixels per metre at one metre
out vec2 vAt;
out vec3 vLight;

void main() {
  float own = drip.w;
  float period = 1.7 + 4.3 * fract(own * 17.0);
  float cycle = uTime / period + own * 9.0;
  float age = fract(cycle) * period;
  float fallen = 4.905 * age * age;
  float high = drip.z - uGround;
  float there = step(fallen, high);
  vec2 stray = 0.02 * vec2(sin(floor(cycle) * 12.9 + own * 40.0), cos(floor(cycle) * 7.7 + own * 90.0));
  vec3 P = vec3(drip.x + stray.x, drip.z - fallen, drip.y + stray.y);
  vec3 to = P - uTorchPos;
  float d = max(length(to), 0.05);
  // A thirtieth of a second of its fall: a short bright line.
  float streak = min(9.81 * age / 30.0, 0.30) + 0.004;
  float wide = max(0.0016, 1.1 * d / uFocal);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  P += right * corner.x * wide + vec3(0.0, corner.y * streak * 0.5, 0.0);
  vec3 light = phoneLight(dot(to / d, uTorchDir), d);
  for (int i = 0; i < CANDLES; i++) {
    vec3 f = uCandles[i].xyz - P;
    light += uFlame * uCandles[i].w / (dot(f, f) + 0.05);
  }
  // It sends the light back from one small spot; the longer the streak, the thinner that is spread.
  vLight = min(light, vec3(20.0)) * there * (0.0016 / wide) * 0.40 * exp(-uHaze * d) * smoothstep(0.25, 0.8, d) / (1.0 + streak * 9.0);
  vAt = corner;
  gl_Position = there > 0.0 ? projectionMatrix * viewMatrix * vec4(P, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
}
`,f=class{mesh;time={value:0};constructor(f,p,m){let h=new t;h.setAttribute(`position`,new n(new Float32Array(12),3)),h.setAttribute(`corner`,new n(new Float32Array([-1,-1,1,-1,1,1,-1,1]),2)),h.setIndex([0,1,2,0,2,3]),h.setAttribute(`drip`,new e(new Float32Array(f.flatMap(([e,t,n])=>[e,n,t,m.next()])),4)),h.instanceCount=f.length,this.mesh=new a(h,new i({glslVersion:r,vertexShader:c(d),fragmentShader:u,uniforms:{...l,uTime:this.time,uGround:{value:p},uFocal:s},...o})),this.mesh.frustumCulled=!1,this.mesh.layers.set(1),this.mesh.renderOrder=6}fall(e){this.time.value=e}};export{f as t};