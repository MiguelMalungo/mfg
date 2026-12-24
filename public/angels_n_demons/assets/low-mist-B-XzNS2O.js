import{A as e,a as t,i as n,k as r,nn as i,q as a,vn as o,yn as s}from"./three.core-CX-HbF2M.js";import{l as c,o as l}from"./surface.vert-BxR-ja2O.js";import{c as u,i as d}from"./surfaces-DFgGb_Ka.js";var f=`// Mist on the ground. The flatter one looks through it, the more of it there is.
#include "seen"
in vec3 vPos;
flat in float vHigh;
in float vAhead;
uniform sampler2D tMacro;
uniform float uTime;
uniform vec4 uBank;     // how high it stands (m), how thick, how torn, how fast it goes
uniform vec3 uPale;     // how much of the light it gives back
#ifdef WITHIN
uniform vec3 uWithin;   // it ends there: x from, x to, and over how many metres
#endif
layout(location = 0) out vec4 outColor;

void main() {
  vec3 way = vPos - cameraPosition;
  float d = length(way);
  way /= d;
  vec2 p = vPos.xz, wind = uTime * uBank.w * vec2(0.012, 0.005);
  float slow = texture(tMacro, (p + wind * 9.0) * 0.045 + vHigh * 0.13).r, quick = texture(tMacro, (p + wind * 14.0) * 0.13 - vHigh * 0.31).g;
  float fine = texture(tMacro, (p + wind * 22.0) * 0.41 + vHigh * 0.57).b;
  float cloud = slow * 0.50 + quick * 0.34 + fine * 0.16;
  // Near the ground it is everywhere, its top is in shreds.
  float there = smoothstep(0.50 - 0.30 * uBank.z * (1.4 - 1.6 * vHigh), 0.66 + 0.10 * uBank.z, cloud + 0.10 - 0.12 * vHigh);
  float thick = 1.0 - exp(-uBank.y * there / max(-way.y, 0.035));
  thick *= smoothstep(0.7, 3.2, d) * smoothstep(44.0, 26.0, d);
#ifdef WITHIN
  thick *= smoothstep(0.0, uWithin.z, vPos.x - uWithin.x + (slow - 0.5) * 1.6) * smoothstep(0.0, uWithin.z, uWithin.y - vPos.x + (quick - 0.5) * 1.6);
#endif

  // It passes softly from behind them to in front of them: no sheet ends on a leg in a line.
  float over = smoothstep(0.0, 1.0, vAhead);
#ifdef BEHIND
  over = 1.0 - over;
#endif
  thick *= over;

  vec3 toLight = vPos - uTorchPos;
  float far = length(toLight);
  vec3 color = phoneLight(dot(toLight / far, uTorchDir), far) * exp(-uHaze * far) * uPale;
  if (uDay.w > 0.0) {
    vec3 toDoor = uDay.xyz - vPos;
    float d2 = dot(toDoor, toDoor);
    color += uDayColor * uDay.w * max(-toDoor.z * inversesqrt(d2), 0.0) / (d2 + 1.2) * uPale;
  }
#ifdef FLAMES
  for (int i = 0; i < CANDLES; i++) {
    vec3 to = uCandles[i].xyz - vPos;
    float d2 = dot(to, to), reach = max(0.0, 1.0 - d2 / 49.0);
    color += uFlame * (uCandles[i].w * reach * reach / (d2 + 0.3)) * uPale;
  }
#endif
  float clear = clearAir(d);
  color = color * clear + uMist * (0.55 + 0.45 * (1.0 - clear));
  outColor = vec4(color * thick, thick);
}
`,p=`// Sheets of mist, one above the other, as far as one sees: what lies behind whoever stands in it, or all the rest.
uniform vec4 uBank;     // how high it stands (m), how thick, how torn, how fast it goes
uniform vec4 uMidst;    // where they stand, and the way there from the lens
out vec3 vPos;
flat out float vHigh;   // 0 on the ground, 1 at its top
out float vAhead;       // 0 where they begin, 1 where all of it lies in front of them

const float FAR = 45.0, SOFT = 0.9;

void main() {
  vec2 way = uMidst.zw;
  float near = position.z * 0.5 + 0.5;
#ifdef BEHIND
  float along = mix(FAR, -SOFT, near);
#else
  float along = -near * (distance(uMidst.xy, cameraPosition.xz) + FAR); // to behind the player, who may turn around
#endif
  vec2 at = uMidst.xy + way * along + vec2(-way.y, way.x) * position.x * FAR;
  vPos = vec3(at.x, position.y * uBank.x, at.y);
  vAhead = -along / SOFT;
  vHigh = position.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,m=6,h={value:new s(0,0,0,-1)},g=class{group=new e;time={value:0};constructor(e,{high:g=.6,thick:_=.05,torn:v=.5,speed:y=1,pale:b=.26,within:x,flames:S=!1}={}){let C=[],w=[];for(let e=0;e<m;e++){let t=(e+.7)/m;C.push(-1,t,1,1,t,1,1,t,-1,-1,t,-1),w.push(...[0,1,2,0,2,3].map(t=>t+e*4))}let T=new t;T.setAttribute(`position`,new n(new Float32Array(C),3)),T.setIndex(w);for(let t of[!0,!1]){let n=new a(T,new i({glslVersion:r,vertexShader:p,fragmentShader:u(f),...c,uniforms:{...l,uMist:d,uMidst:h,tMacro:{value:e},uTime:this.time,uBank:{value:new s(g,_,v,y)},uPale:{value:new o(b,b,b)},...x&&{uWithin:{value:new o(x.from,x.to,x.soft)}}},defines:{...t&&{BEHIND:1},...x&&{WITHIN:1},...S&&{FLAMES:1}}}));n.frustumCulled=!1,n.renderOrder=t?.5:6,n.layers.set(1),this.group.add(n)}}drift(e){this.time.value=e}};export{h as n,g as t};