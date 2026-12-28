import{M as e,N as t,_n as n,i as r,k as i,nn as a,q as o,yn as s}from"./three.core-CX-HbF2M.js";import{i as c,t as l}from"./surface.vert-BgNHbX5I.js";import{n as u,r as d}from"./candles-DZBzFEn0.js";import{r as f}from"./light-BKrLYgNe.js";import{a as p,u as m}from"./surfaces-DPtTIPj7.js";function h(e,t){if(t.length>8)throw Error(`A mesh keeps the light of 8 fires at most`);let n=e.getAttribute(`position`).array,i=e.getAttribute(`normal`).array,a=n.length/3,o=[new Uint8Array(a*4),new Uint8Array(a*4)];return t.forEach(({x:e,y:t,z:r,tall:s},c)=>{let l=o[c>>2],u=t+s*.45;for(let t=0;t<a;t++){let[a,o,s]=[e-n[t*3],u-n[t*3+1],r-n[t*3+2]],d=a*a+o*o+s*s;if(d>49)continue;let f=(a*i[t*3]+o*i[t*3+1]+s*i[t*3+2])/Math.sqrt(d),p=(1-d/49)**2/(d+.012)*Math.max(0,(f+.18)/1.18);l[t*4+(c&3)]=Math.round(Math.sqrt(Math.min(1,p/12))*255)}}),e.setAttribute(`fireA`,new r(o[0],4,!0)),e.setAttribute(`fireB`,new r(o[1],4,!0)),e}function g(e,t,n=11){let i=e.getAttribute(`position`).array,a=e.getAttribute(`normal`).array,o=i.length/3,s=new Float32Array(o*8);t.forEach(({x:e,y:t,z:r},c)=>{for(let l=0;l<o;l++){let[o,u,d]=[e-i[l*3],t-i[l*3+1],r-i[l*3+2]],f=o*o+u*u+d*d;if(f>n*n)continue;let p=(o*a[l*3]+u*a[l*3+1]+d*a[l*3+2])/Math.sqrt(f);s[l*8+c%8]+=(1-f/n**2)**2/(f+.05)*Math.max(0,(p+.25)/1.25)}});let c=[new Uint8Array(o*4),new Uint8Array(o*4)];for(let e=0;e<o;e++)for(let t=0;t<8;t++)c[t>>2][e*4+(t&3)]=Math.round(Math.sqrt(Math.min(1,s[e*8+t]/12))*255);return e.setAttribute(`fireA`,new r(c[0],4,!0)),e.setAttribute(`fireB`,new r(c[1],4,!0)),e}var _=()=>({value:[new s,new s]}),v=`in vec2 vAt;
in vec4 vFire;
uniform sampler2D tMacro;
uniform float uTime;
uniform float uHaze;
uniform vec3 uFlame;       // the colour of its light
#ifdef LEANS
in float vOver;            // how far over it lies: its foot still stands upright, so it is bent
#endif
layout(location = 0) out vec4 outColor;

void main() {
  float y = vAt.y * 0.5 + 0.5, wild = vFire.z;
  float up = clamp((y - 0.10) / 0.86, 0.0, 1.0);
  // Tongues: the air that rises pulls the fire apart, more the higher it is.
  vec2 rises = vec2(vAt.x * 0.16 + vFire.y, y * 0.21 - uTime * 0.62);
  float a = texture(tMacro, rises).r - 0.5, b = texture(tMacro, rises * 2.3 + 0.4).g - 0.5;
  float x = vAt.x + (0.05 * sin(up * 9.0 - uTime * 11.0 + vFire.y)) * up * (1.0 - wild) + wild * (a * 1.5 + b * 0.7) * up;
#ifdef LEANS
  x += vOver * (0.75 * up * (1.0 - up) * 2.0 - 0.10);
#endif
  float wide = mix(0.40, 0.62, wild) * pow(max(sin(3.14159 * pow(up, mix(0.56, 0.46, wild))), 0.0), 0.85) * (1.0 - 0.35 * up);
  wide *= 1.0 + wild * (b * 1.6 + a * 0.8) * smoothstep(0.1, 0.7, up);
  float across = abs(x) / max(wide, 1e-3);
  float body = smoothstep(1.0, 0.25, across) * step(0.001, up) * smoothstep(1.0, 0.86, up);
  float core = smoothstep(0.80, 0.0, across) * smoothstep(0.02, 0.26, up) * smoothstep(mix(1.0, 0.80, wild), 0.30, up);
  float torn = 1.0 - wild * smoothstep(0.02, 0.22, up * 0.30 - 0.06 - a * 0.5);
  body *= clamp(torn, 0.0, 1.0);
  vec3 color = mix(vec3(1.0, 0.36, 0.055), uFlame, 0.35) * body * 5.0 + vec3(1.0, 0.78, 0.42) * core * mix(16.0, 9.0, wild);
  color += vec3(0.10, 0.22, 0.9) * body * smoothstep(0.22, 0.0, up) * 1.2 * (1.0 - wild);
  color *= smoothstep(0.02, 0.30, vFire.x);
  outColor = vec4(color * exp(-uHaze * vFire.w), 1.0);
}
`,y=`// A fire is an upright card that always turns to the lens.
in vec4 fire;      // where it burns, and a number of its own
in vec4 shape;     // how tall it is, how wide, how wild (0 a wick in a glass .. 1 a torch in the wind), which one it is
uniform vec4 uFires[12];   // where each is just now, and how strongly it burns
uniform float uTime;
out vec2 vAt;
out vec4 vFire;    // strength, own number, wild, distance
#ifdef LEANS
uniform vec2 uLeans[12];   // which way each is drawn (x, z), and how strongly: a length of 0..1
out float vOver;           // how far over it lies in the picture, to the right or left of its own way
#endif

void main() {
  vec4 now = uFires[int(shape.w + 0.5)];
  float wild = shape.z;
  float t = uTime * 1.3 + fire.w * 40.0;
  float up = position.y * 0.5 + 0.5;
  float lean = (sin(t * 1.7) * 0.5 + sin(t * 2.9 + 1.0) * 0.3 + sin(t * 7.3) * 0.12) * (0.16 + 0.12 * wild) * shape.x;
  float tall = shape.x * (0.86 + 0.14 * now.w);
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 P = now.xyz + right * (position.x * shape.y + lean * up * up) + vec3(0.0, (up * 1.25 - 0.17) * tall, 0.0);
#ifdef LEANS
  // It lies over toward whoever draws it, and grows longer; as a card it turns about its own way to the lens.
  vec2 drawn = uLeans[int(shape.w + 0.5)];
  float by = length(drawn);
  vec3 way = vec3(drawn.x, 0.0, drawn.y) / max(by, 1e-4) * sin(by * LIES) + vec3(0.0, cos(by * LIES), 0.0);
  vec3 across = cross(way, cameraPosition - now.xyz);
  across = normalize(across / max(length(across), 1e-4) + right * 0.02);
  float far = tall * (1.0 + 0.45 * by);
  P = now.xyz + across * (position.x * shape.y + lean * up * up * (1.0 - 0.6 * by)) + way * ((up * 1.25 - 0.17) * far);
  vOver = dot(vec3(drawn.x, 0.0, drawn.y), across);
#endif
  vec4 seen = viewMatrix * vec4(P, 1.0);
  vAt = position.xy;
  vFire = vec4(now.w, fire.w * 40.0, wild, length(seen.xyz));
  gl_Position = projectionMatrix * seen;
}
`,b=`// Thick candle wax: lit like everything else, and glowing from inside under its own flame.
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec4 vTint;
in vec2 vStone;
uniform vec4 uFires[12];
uniform sampler2D tMacro;
layout(location = 0) out vec4 outColor;

void main() {
  vec3 N = normalize(gl_FrontFacing ? vNormal : -vNormal);
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  float dust = smoothstep(0.42, 0.68, texture(tMacro, vec2(vPos.x + vPos.z, vPos.y) * 1.9).g + 0.25 * N.y);
  vec3 albedo = vec3(0.52, 0.46, 0.34) * vTint.rgb * 2.0 * mix(1.0, 0.45, dust);
  vec3 color = shade(vPos, N, toEye / d, albedo, 0.42, 0.04, clamp(vTint.a, 0.0, 1.0));
  for (int i = 0; i < 12; i++) {
    if (uFires[i].w <= 0.0) continue;
    vec3 to = uFires[i].xyz - vPos;
    color += uFlame * vec3(1.0, 0.72, 0.50) * uFires[i].w * (1.1 * exp(-length(to) * 17.0) + 0.16 * exp(-length(to) * 5.0));
  }
  outColor = throughAir(color, d);
}
`,x=12,S=1.08,C=class{mesh;far=_();fires;time={value:0};burning={value:Array.from({length:x},()=>new s)};leans={value:Array.from({length:x},()=>new n)};constructor(n,s,l,{leaning:u=!1}={}){if(s.length>x)throw Error(`No more than ${x} fires in one place`);this.fires=s.map(e=>({...e,own:l.next()}));let d=new t;d.setAttribute(`position`,new r(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),d.setIndex([0,1,2,0,2,3]),d.setAttribute(`fire`,new e(new Float32Array(this.fires.flatMap(e=>[e.x,e.y,e.z,e.own])),4)),d.setAttribute(`shape`,new e(new Float32Array(this.fires.flatMap((e,t)=>[e.tall,e.wide,e.wild,t])),4)),d.instanceCount=this.fires.length,this.mesh=new o(d,new a({glslVersion:i,vertexShader:y,fragmentShader:v,uniforms:{uFires:this.burning,uHaze:f.uHaze,uFlame:f.uFlame,uTime:this.time,tMacro:{value:n},...u&&{uLeans:this.leans}},defines:u?{LEANS:1,LIES:S}:{},...c})),this.mesh.frustumCulled=!1,this.mesh.visible=this.fires.length>0}wax(e){return new a({glslVersion:i,vertexShader:l,fragmentShader:m(b),uniforms:{...f,uMist:p,uFires:this.burning,tMacro:{value:e}}})}get count(){return this.fires.length}move(e,t,n,r){Object.assign(this.fires[e],{x:t,y:n,z:r})}lean(e,t,n){this.leans.value[e].set(t,n)}middle(e,t){let{x:n,y:r,z:i,tall:a}=this.fires[e],o=this.leans.value[e],s=o.length();if(s<1e-4)return t.set(n,r+a*.45,i,0);let[c,l]=[a*.45*(1+.45*s),Math.sin(s*S)/s];return t.set(n+o.x*l*c,r+Math.cos(s*S)*c,i+o.y*l*c,0)}burn(e,t,n=1){this.time.value=e;let r=this.fires.map(t=>{let r=u(e,t.own),i=.13*Math.sin(e*13.1+t.own*50)*Math.sin(e*5.3+t.own*9)+.07*Math.sin(e*27.7+t.own*31);return n*(1+(r-1)*(.35+.65*Math.min(1,t.wild*2))+i*t.wild)});this.fires.forEach(({x:e,y:t,z:n},i)=>this.burning.value[i].set(e,t,n,r[i]));let i=d(this.fires.map(({x:e,z:n})=>Math.hypot(e-t.x,n-t.z)),4);this.fires.slice(0,8).forEach(({strength:e},t)=>this.far.value[t>>2].setComponent(t&3,(1-i[t])*r[t]*e*12));let a=this.fires.map((e,t)=>({which:t,light:i[t]*r[t]*e.strength})).filter(({light:e})=>e>0);f.uCandles.value.forEach((e,t)=>{let n=a[t];n?this.middle(n.which,e).w=n.light:e.set(0,0,0,0)})}};export{g as i,_ as n,h as r,C as t};