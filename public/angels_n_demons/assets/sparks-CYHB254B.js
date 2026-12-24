import{a as e,i as t,it as n,k as r,nn as i}from"./three.core-CX-HbF2M.js";import{r as a,s as o}from"./surface.vert-BxR-ja2O.js";var s=`in float vGlow;
layout(location = 0) out vec4 outColor;
void main() {
  vec2 p = gl_PointCoord * 2.0 - 1.0;
  float disc = max(0.0, 1.0 - dot(p, p));
  outColor = vec4(mix(vec3(1.0, 0.16, 0.015), vec3(1.0, 0.46, 0.11), disc) * (disc * vGlow * 5.0), 0.0);
}
`,c=class{points;constructor(c,l,u,d){let f=new Float32Array(l*4);for(let e=0;e<f.length;e++)f[e]=c.next();let p=new e;p.setAttribute(`position`,new t(new Float32Array(l*3),3)),p.setAttribute(`seed`,new t(f,4)),this.points=new n(p,new i({glslVersion:r,vertexShader:u,fragmentShader:s,...o,uniforms:{uTime:{value:0},uPixels:a,...d}})),this.points.frustumCulled=!1,this.points.renderOrder=8}fly(e){this.points.material.uniforms.uTime.value=e}dispose(){this.points.geometry.dispose(),this.points.material.dispose()}};export{c as t};