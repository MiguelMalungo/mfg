import{a as e,i as t,it as n,k as r,nn as i,vn as a}from"./three.core-CX-HbF2M.js";import{i as o,r as s}from"./surface.vert-BgNHbX5I.js";import{t as c}from"./glsl-DOh0oPSB.js";import{r as l}from"./light-BKrLYgNe.js";var u=`in vec3 vLight;
in float vSoft;
layout(location = 0) out vec4 outColor;
void main() {
  float r = length(gl_PointCoord * 2.0 - 1.0);
  float dot_ = exp(-r * r * 3.2) * smoothstep(1.0, 0.8, r);
  // A blurred speck is a flat disc, soft at the rim.
  float disc = smoothstep(1.0, 0.45, r) * (0.80 + 0.35 * r * r);
  outColor = vec4(vLight * mix(dot_ * 1.3, disc, vSoft), 1.0);
}
`,d=`// Dust hanging in the dark. It exists only where the light finds it.
#include "light"
in vec4 seed;            // three places in the box, and a number of its own
uniform float uTime;
uniform vec3 uBox;
uniform vec3 uCentre;    // the middle of the box: always just ahead of the lens
uniform float uFocal;    // pixels per metre at one metre
uniform float uMost;     // the largest point the phone can draw
out vec3 vLight;
out float vSoft;

void main() {
  float own = seed.w;
  vec3 drift = vec3(0.012 * sin(own * 31.0), 0.004 + 0.007 * sin(own * 57.0), 0.012 * cos(own * 43.0)) * uTime;
  drift += vec3(sin(uTime * 0.31 + own * 90.0), sin(uTime * 0.23 + own * 70.0), cos(uTime * 0.27 + own * 50.0)) * 0.035;
  // The box travels with the player; the dust stays where it is and wraps around.
  vec3 P = mod(seed.xyz * uBox + drift - uCentre + uBox * 0.5, uBox) - uBox * 0.5 + uCentre;
  vec3 to = P - uTorchPos;
  float d = max(length(to), 0.02);

  float grain = 0.00035 + 0.0009 * own * own * own;
  // Close to the lens a speck is out of focus: a wide, faint disc.
  float blur = 0.0034 * abs(1.0 / d - 1.0 / 2.6) * smoothstep(2.2, 0.4, d);
  float size = (grain / d + blur) * uFocal;
  float drawn = clamp(size, 3.4, uMost);
  float spread = min(1.0, (grain / d * uFocal) * (grain / d * uFocal) / (drawn * drawn));
  vec3 light = phoneLight(dot(to / d, uTorchDir), d) * exp(-uHaze * d);
  for (int i = 0; i < CANDLES; i++) {
    vec3 f = uCandles[i].xyz - P;
    light += uFlame * uCandles[i].w / (dot(f, f) + 0.02);
  }
  vec3 out_ = abs(P - uCentre) / uBox;
  float edge = smoothstep(0.5, 0.38, max(out_.x, max(out_.y, out_.z)));
  // Right at the lens the torch is blinding: there a speck fades in, it does not flare.
  vLight = min(light, vec3(14.0)) * spread * edge * smoothstep(0.30, 0.90, d) * (0.3 + 0.7 * fract(own * 7.0)) * 3.0;
  vSoft = clamp((drawn - 4.0) / 6.0, 0.0, 1.0);
  gl_PointSize = drawn;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,f=1200,p=new a(2.8,2.6,3.6),m=class{points;ahead=new a;constructor(m,h){let g=new Float32Array(f*4);for(let e=0;e<g.length;e++)g[e]=m.next();let _=new e;_.setAttribute(`position`,new t(new Float32Array(f*3),3)),_.setAttribute(`seed`,new t(g,4)),this.points=new n(_,new i({glslVersion:r,vertexShader:c(d),fragmentShader:u,uniforms:{...l,uTime:{value:0},uBox:{value:p},uCentre:{value:new a},uFocal:s,uMost:{value:h}},...o})),this.points.frustumCulled=!1,this.points.layers.set(1)}drift(e,t){let n=this.points.material.uniforms;n.uTime.value=t,e.getWorldDirection(this.ahead),n.uCentre.value.copy(e.position).addScaledVector(this.ahead,p.z*.42)}};export{m as t};