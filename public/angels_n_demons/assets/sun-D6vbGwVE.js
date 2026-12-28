import{A as e,_n as t,a as n,i as r,k as i,nn as a,q as o}from"./three.core-CX-HbF2M.js";import{i as s}from"./surface.vert-BgNHbX5I.js";import{c}from"./plumes-lj0_P0M5.js";var l=`in vec2 vAt;
uniform vec4 uSun;
uniform vec3 uSunLight;
uniform float uSeen;      // how much of it the wings let the lens see
uniform float uReach;
uniform vec2 uGlare;      // how far its light runs in the lens; how much of it stays close
layout(location = 0) out vec4 outColor;
void main() {
  float r = length(vAt) / uSun.w;
#ifdef GLARE
  // Light scattered inside the lens of the phone itself: nobody cleans it.
  float far = 1.0 / (1.0 + r * r * 0.5);
  float edge = smoothstep(1.0, 0.0, length(vAt) / uReach);
  float a = atan(vAt.y, vAt.x);
  float ray = 0.5 + 0.5 * sin(a * 6.0 + 0.7) * sin(a * 11.0 + 2.0);
  outColor = vec4(uSunLight * uSeen * edge * edge * (far * (uGlare.x + 0.012 * ray) + uGlare.y * exp(-r * 1.45)), 1.0);
#else
  float disc = smoothstep(1.0, 0.72, r) + 0.12 * exp(-r * 2.0) * smoothstep(1.6, 0.8, r);
  outColor = vec4(uSunLight * disc / (uSun.w * uSun.w), 1.0);
#endif
}
`,u=`// A card that always faces the lens, around the angel's own light.
#include "day"
uniform float uReach;     // half its width, metres
out vec2 vAt;
void main() {
  vAt = position.xy * uReach;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  gl_Position = projectionMatrix * viewMatrix * vec4(uSun.xyz + right * vAt.x + up * vAt.y, 1.0);
}
`,d=class{group=new e;seen={value:1};constructor(e,{reach:d=5.4,far:f=.034,close:p=.17}={}){let m=new n;m.setAttribute(`position`,new r(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),m.setIndex([0,1,2,0,2,3]);let h=(n,r,d)=>{let h=new o(m,new a({glslVersion:i,vertexShader:c(u),fragmentShader:l,defines:r,uniforms:{...e.uniforms,uReach:{value:n},uSeen:this.seen,uGlare:{value:new t(f,p)}},...s,depthTest:!r.GLARE}));return h.frustumCulled=!1,h.matrixAutoUpdate=!1,h.renderOrder=d,h.layers.set(1),h};this.group.add(h(.72,{},6),h(d,{GLARE:1},9))}follow(e,t){this.group.visible=e>.001,this.seen.value=t}dispose(){this.group.traverse(e=>{e instanceof o&&(e.geometry.dispose(),e.material.dispose())})}};export{d as t};