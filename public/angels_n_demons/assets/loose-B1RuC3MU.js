import{M as e,N as t,_n as n,k as r,nn as i,q as a,vn as o}from"./three.core-CX-HbF2M.js";import{t as s}from"./feather-mesh-C_Fpinar.js";import{c,s as l}from"./plumes-BQVweT6l.js";var u=`// Feathers an angel has shed: each falls its own way, rocking, and begins again when it lands.
#include "day"
#include "shadow"
in vec4 barb;    // as in feather.vert.glsl
in vec4 iFall;   // where it falls: x, z; a number of its own; its length
uniform float uTime;
uniform float uShed;    // how many there are: 0 none .. 1
uniform vec2 uTop;      // the height they come from, and where they land
uniform vec3 uPale;
out vec4 vVane;
centroid out vec3 vFront;
centroid out vec3 vBehind;
centroid out vec4 vTone;
centroid out vec4 vAir;
centroid out vec2 vSpot;

void main() {
  float seed = iFall.z, high = uTop.x - uTop.y;
  float speed = 0.42 + 0.35 * fract(seed * 7.3);
  float fallen = fract(uTime * speed / high + seed * 5.0) * high;
  float beat = uTime * (1.5 + fract(seed * 3.7)) + seed * 40.0;
  // It slides to one side, stalls, and slides back.
  float slide = sin(beat), tip = cos(beat);
  float way = seed * 40.0 + uTime * 0.12;
  vec3 X = vec3(cos(way), 0.0, sin(way)), Z = vec3(-X.z, 0.0, X.x);
  vec3 at = vec3(iFall.x, uTop.x - fallen + 0.12 * cos(beat * 2.0), iFall.y) + X * slide * 0.45 + Z * 0.2 * sin(uTime * 0.7 + seed * 9.0);
  // One that passes right in front of the lens would cover half the picture.
  float tall = iFall.w * step(seed, uShed) * smoothstep(0.8, 2.2, distance(at, cameraPosition));
  vec3 D = normalize(X * cos(tip * 0.8) + vec3(0, 1, 0) * sin(tip * 0.8) * 0.9 + Z * 0.3 * sin(seed * 60.0));
  vec3 N = normalize(cross(Z, D)), S = cross(D, N);

  float side = barb.x, edge = barb.y, t = barb.z;
  float s = t + edge * 0.30 * (1.0 - t) * smoothstep(-0.12, 0.35, t);
  float toTip = max(0.0, (s - 0.5) / 0.5);
  float wide = sqrt(max(0.0, 1.0 - toTip * toTip)) * smoothstep(-0.14, 0.32, s) * tall * 0.2;
  float bend = 0.9;
  vec3 P = at + D * ((s - 0.5) * tall) + S * (side * edge * wide) + N * ((0.25 * s - 0.5 * bend * s * s) * tall + edge * wide * 0.25);
  vec3 n = normalize(N + D * (bend * s - 0.25) + S * (side * edge * 0.4));

  vec2 sky = skyOn(n, skyPast(P));
  vec3 toSun = sunAt(P) - P;
  float d2 = max(dot(toSun, toSun), 0.6);
  vec3 L = toSun * inversesqrt(d2);
  float c = dot(n, L);
  vec3 own = uSunLight * (sunPast(P) / d2);
  vFront = uSky * sky.x + uBounce * 0.36 + own * max(0.0, (c + 0.22) / 1.22);
  vBehind = uSky * sky.y + uBounce * 0.36 + own * max(0.0, (0.22 - c) / 1.22);
  vTone = vec4(uPale, 1.0);
  vVane = vec4(side * edge, t, floor(seed * 2.999), s);
  vSpot = vec2(1.0, distance(P, cameraPosition));
  vAir = airTo(P);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,d=class{mesh;time={value:0};shed={value:0};constructor(d,f,{count:p,around:m,from:h,to:g,top:_,ground:v=0,length:y,colour:b},x,{pieces:S={},uniforms:C={}}={}){let w=new Float32Array(p*4);for(let e=0;e<p;e++){let t=Math.sqrt(x.range(h**2,g**2)),n=x.range(0,Math.PI*2);w.set([m[0]+Math.cos(n)*t,m[1]+Math.sin(n)*t,x.next(),x.range(...y)],e*4)}let T=new t,E=s(6);T.setIndex(E.getIndex());for(let e of[`position`,`barb`])T.setAttribute(e,E.getAttribute(e));T.setAttribute(`iFall`,new e(w,4)),T.instanceCount=p,this.mesh=new a(T,new i({glslVersion:r,vertexShader:c(u,S),fragmentShader:l,side:2,alphaToCoverage:!0,uniforms:{...d.uniforms,...C,tFeather:{value:f},uTime:this.time,uShed:this.shed,uTop:{value:new n(_,v)},uPale:{value:new o(...b)},uShaft:{value:new o(.42,.36,.28)},uThrough:{value:.5},uFringe:{value:.12}}})),this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!1,this.mesh.layers.set(1)}fall(e,t){this.time.value=e,this.shed.value=t,this.mesh.visible=t>0}dispose(){this.mesh.geometry.dispose(),this.mesh.material.dispose()}};export{d as t};