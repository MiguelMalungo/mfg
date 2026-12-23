import{a as e,i as t,k as n,nn as r,q as i,vn as a,yn as o}from"./three.core-CX-HbF2M.js";import{o as s,r as c}from"./light-CRVZG3fp.js";import{l,o as u}from"./stretches-mIM2ggdC.js";var d=`// Mist on the ground. The flatter one looks through it, the more of it there is.
#include "seen"
in vec3 vPos;
flat in float vHigh;
uniform sampler2D tMacro;
uniform float uTime;
uniform vec4 uBank;     // how high it stands (m), how thick, how torn, how fast it goes
uniform vec3 uPale;     // how much of the light it gives back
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

  vec3 toLight = vPos - uTorchPos;
  float far = length(toLight);
  vec3 color = phoneLight(dot(toLight / far, uTorchDir), far) * exp(-uHaze * far) * uPale;
  if (uDay.w > 0.0) {
    vec3 toDoor = uDay.xyz - vPos;
    float d2 = dot(toDoor, toDoor);
    color += uDayColor * uDay.w * max(-toDoor.z * inversesqrt(d2), 0.0) / (d2 + 1.2) * uPale;
  }
  float clear = clearAir(d);
  color = color * clear + uMist * (0.55 + 0.45 * (1.0 - clear));
  outColor = vec4(color * thick, thick);
}
`,f=`// Sheets of mist, one above the other, that go with the player as far as one sees.
uniform vec4 uBank;     // how high it stands (m), how thick, how torn, how fast it goes
out vec3 vPos;
flat out float vHigh;   // 0 on the ground, 1 at its top

void main() {
  vPos = vec3(cameraPosition.x + position.x * 45.0, position.y * uBank.x, cameraPosition.z + position.z * 45.0);
  vHigh = position.y;
  gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.0);
}
`,p=6,m=class{mesh;time={value:0};constructor(m,{high:h=.6,thick:g=.05,torn:_=.5,speed:v=1,pale:y=.26}={}){let b=[],x=[];for(let e=0;e<p;e++){let t=(e+.7)/p;b.push(-1,t,1,1,t,1,1,t,-1,-1,t,-1),x.push(...[0,1,2,0,2,3].map(t=>t+e*4))}let S=new e;S.setAttribute(`position`,new t(new Float32Array(b),3)),S.setIndex(x),this.mesh=new i(S,new r({glslVersion:n,vertexShader:f,fragmentShader:l(d),...s,uniforms:{...c,uMist:u,tMacro:{value:m},uTime:this.time,uBank:{value:new o(h,g,_,v)},uPale:{value:new a(y,y,y)}}})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=6,this.mesh.layers.set(1)}drift(e){this.time.value=e}};export{m as t};