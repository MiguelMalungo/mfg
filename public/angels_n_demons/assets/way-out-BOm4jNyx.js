import{M as e,N as t,i as n,k as r,nn as i,q as a,rt as o,yn as s}from"./three.core-CX-HbF2M.js";import{o as c,r as l,s as u}from"./surface.vert-BxR-ja2O.js";import{t as d}from"./glsl-CKfxjATY.js";import{t as f}from"./doorway.vert-ClkFy7dk.js";var p=`in vec2 vAt;
in vec3 vLight;
layout(location = 0) out vec4 outColor;

void main() {
  // At the rim of a card this thin \`vAt\` can lie outside it.
  vec2 left = max(vec2(0.0), 1.0 - vAt * vAt);
  outColor = vec4(vLight * left.x * left.y, 1.0);
}
`,m=`// Drops that fall from above, each from its own place, again and again.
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
`,h=class{mesh;time={value:0};constructor(o,s,f){let h=new t;h.setAttribute(`position`,new n(new Float32Array(12),3)),h.setAttribute(`corner`,new n(new Float32Array([-1,-1,1,-1,1,1,-1,1]),2)),h.setIndex([0,1,2,0,2,3]),h.setAttribute(`drip`,new e(new Float32Array(o.flatMap(([e,t,n])=>[e,n,t,f.next()])),4)),h.instanceCount=o.length,this.mesh=new a(h,new i({glslVersion:r,vertexShader:d(m),fragmentShader:p,uniforms:{...c,uTime:this.time,uGround:{value:s},uFocal:l},...u})),this.mesh.frustumCulled=!1,this.mesh.layers.set(1),this.mesh.renderOrder=6}fall(e){this.time.value=e}},g=`// What is behind the way out once it stands open: so much light that the phone sees little else.
in vec2 vUv;
in vec3 vPos;
uniform float uOpen;
uniform vec3 uDayColor;
uniform vec4 uShape;      // half the width, the height, how high the steps climb, strength
uniform sampler2D tMacro;
uniform float uTime;
layout(location = 0) out vec4 outColor;

#if defined(YARD) || defined(COURT) || defined(ROAD)
#define OPEN_AIR
// The open under a grey evening. All of it is seen along the true line of sight, so it stands far
// behind the doorway and not in it.
float skyAt(vec3 D) {
  float up = max(D.y, 0.0);
  float drifts = texture(tMacro, vec2(D.x * 0.55, up * 1.3) + uTime * vec2(0.0022, 0.0006)).r;
  float torn = texture(tMacro, vec2(D.x * 1.7, up * 4.3) + uTime * vec2(0.0035, 0.0) + 0.3).g;
  return mix(1.45, 0.85, smoothstep(0.0, 0.6, up)) * (0.60 + 0.60 * drifts + 0.24 * torn);
}
#endif

#if defined(COURT) || defined(ROAD)
// Something built, \`far\` metres behind the doorway: how much of a point of the picture it covers. It
// ends in battlements. Where they have come down the edge goes in steps, as high as its stones are.
float builtAt(vec2 slope, float far, float middle, float half_, float top, float tooth, float gone) {
  float d = cameraPosition.z - vPos.z + far;
  vec2 at = vec2(cameraPosition.x + slope.x * d - middle, cameraPosition.y + slope.y * d), fine = vec2(fwidth(slope.x), fwidth(slope.y)) * d + 0.01;
  float stone = floor(at.x / 0.42) * 0.42;
  float lost = smoothstep(0.50, 0.64, texture(tMacro, vec2(stone * 0.045 + middle, 0.37 + far * 0.1)).r);
  float stands = tooth * step(0.23, abs(fract(at.x / (tooth * 2.2)) - 0.5)) * step(lost, 0.05);
  float high = top + stands - floor(lost * (gone + 1.6 * (texture(tMacro, vec2(stone * 0.23, far * 0.1)).g - 0.5)) / 0.34 + 0.5) * 0.34;
  return smoothstep(fine.x, -fine.x, abs(at.x) - half_) * smoothstep(fine.y, -fine.y, at.y - high);
}
#endif

#ifdef ROAD
// The other side of the moat: the castle on its hill, a tower much nearer, and bare trees, all of it pale in the mist.
float leftAt(vec3 D) {
  vec2 slope = vec2(D.x, D.y) / max(-D.z, 0.05);
  float left = 1.0;
  float crowns = texture(tMacro, vec2(slope.x * 0.62, 0.31)).r * 0.075 + texture(tMacro, vec2(slope.x * 2.3, 0.63)).g * 0.035 + (texture(tMacro, slope * vec2(13.0, 8.0)).b - 0.5) * 0.03;
  left = mix(left, 0.66, smoothstep(0.006, -0.010, slope.y - crowns));
  left = mix(left, 0.56, builtAt(slope, 185.0, 9.5, 2.4, 20.5, 1.7, 0.0));
  left = mix(left, 0.50, builtAt(slope, 180.0, -1.0, 13.0, 11.2, 1.5, 1.0));
  left = mix(left, 0.42, builtAt(slope, 172.0, -5.6, 3.7, 17.0, 1.7, 0.5));
  left = mix(left, 0.44, builtAt(slope, 96.0, -19.5, 3.4, 15.2, 1.3, 0.4));
  // Mist rises from the water, and hides their feet.
  return mix(left, 0.90, 0.72 * exp(-max(slope.y, 0.0) * 46.0));
}

#endif

#ifdef COURT
// The court of a castle: its outer wall with a round tower, and far behind them the keep, pale in the mist.
float leftAt(vec3 D) {
  vec2 slope = vec2(D.x, D.y) / max(-D.z, 0.05);
  float grain = 0.75 + 0.5 * texture(tMacro, slope * vec2(1.7, 3.1)).g;
#ifdef LOW
  // Through a low gate, from near it, all of this has to end under the arch. Little has come down here, and mist lies in the court.
  float left = mix(1.0, 0.56, builtAt(slope, 58.0, 7.6, 5.0, 13.4, 1.3, 0.3));
  left = mix(left, 0.24 * grain, builtAt(slope, 25.0, -4.9, 2.2, 7.1, 0.75, 0.3));
  left = mix(left, 0.15 * grain, builtAt(slope, 24.0, 0.0, 90.0, 4.1, 0.75, 0.6));
  return mix(left, 0.62, 0.80 * exp(-max(slope.y, 0.0) * 24.0));
#else
  float left = mix(1.0, 0.50, builtAt(slope, 58.0, 12.0, 6.5, 27.0, 1.5, 3.0));
  left = mix(left, 0.17 * grain, builtAt(slope, 25.0, -7.5, 2.9, 11.5, 0.9, 2.2));
  return mix(left, 0.12 * grain, builtAt(slope, 24.0, 0.0, 90.0, 6.4, 0.85, 2.6));
#endif
}
#endif

#ifdef YARD
// A fence, and dark trees behind it: how much of the sky is left between what stands there.
float leftAt(vec3 D) {
  float slope = D.y / max(-D.z, 0.05), aside = D.x / max(-D.z, 0.05);
  float crowns = texture(tMacro, vec2(aside * 0.45, 0.31)).r * 0.17 + texture(tMacro, vec2(aside * 1.7, 0.63)).g * 0.08;
  float twigs = texture(tMacro, vec2(aside * 9.0, slope * 6.0)).b - 0.5;
  float left = mix(0.10, 1.0, smoothstep(-0.012, 0.030, slope - crowns - 0.02 + 0.07 * twigs));
  // The fence: posts of cement, three wires, and a net between them.
  float far = cameraPosition.z - vPos.z + 15.0;
  vec2 at = vec2(cameraPosition.x + aside * far + 0.7, cameraPosition.y + slope * far), fine = vec2(fwidth(at.x), fwidth(at.y)) + 1e-4;
  float post = smoothstep(0.065 + fine.x, 0.065 - fine.x, abs(fract(at.x / 2.6) - 0.5) * 2.6) * smoothstep(2.05 + fine.y, 2.05 - fine.y, at.y);
  float wire = 0.0;
  for (int i = 0; i < 3; i++) wire = max(wire, smoothstep(0.012 + fine.y, 0.0, abs(at.y - 0.55 - 0.62 * float(i) + 0.02 * sin(at.x * 1.2 + float(i)))) * min(1.0, 0.03 / fine.y));
  float net = step(at.y, 1.79) * 0.22;
  return left * (1.0 - max(max(post, wire * 0.8), net) * 0.88);
}
#endif

#ifdef OPEN_AIR
float yardAt(vec3 D) {
  if (D.y > -0.002) return skyAt(D) * leftAt(D);
  vec2 P = cameraPosition.xz + D.xz * (cameraPosition.y / -D.y);
  float lies = texture(tMacro, P * vec2(0.13, 0.07)).r * 0.65 + texture(tMacro, P * 0.31 + 0.4).g * 0.35;
  float grain = texture(tMacro, P * 1.9).a * 0.5 + texture(tMacro, P * 5.7 + 0.2).b * 0.5;
  lies += 0.10 * (grain - 0.5);
#if defined(COURT) || defined(ROAD)
  float water = smoothstep(0.50, 0.57, lies);
#else
  float water = smoothstep(0.44, 0.53, lies);
#endif
  // Wind on it, and the coarse ground where it is only wet.
  vec2 swell = (texture(tMacro, P * vec2(0.9, 0.5) + uTime * vec2(0.02, 0.013)).rg - 0.5) * mix(0.22, 0.022, water);
  vec3 M = normalize(vec3(D.x + swell.x, -D.y + abs(swell.y), D.z));
  float away = pow(1.0 - M.y, 5.0), above = skyAt(M) * leftAt(M);
  float ground = 0.10 * (0.35 + 1.3 * grain) + above * mix(0.07 + 0.24 * away, 0.16 + 0.78 * away, water) * mix(0.55 + 0.9 * grain, 1.0, water);
#if defined(COURT) || defined(ROAD)
  // Setts, as long as they are large enough to be told apart.
  vec2 sett = vec2(P.x * 4.4 + 0.5 * mod(floor(P.y * 6.0), 2.0), P.y * 6.0), edge = abs(fract(sett) - 0.5) * 2.0;
  float worn = (1.0 - pow(edge.x, 7.0)) * (1.0 - pow(edge.y, 7.0));
  ground *= mix(mix(0.30 + 0.80 * worn, 0.86, smoothstep(0.2, 0.8, fwidth(P.y) * 6.0)), 1.0, water);
#ifdef ROAD
  // The road goes on over a hill of rough grass, and far out there is only mist.
  float verge = smoothstep(2.5, 3.1, abs(P.x) + 0.9 * (grain - 0.5));
  ground = mix(ground, 0.075 * (0.3 + 1.4 * grain) + 0.05 * above, verge * (1.0 - 0.6 * water));
  ground = mix(ground, 0.90 * skyAt(vec3(D.x, 0.02, D.z)), 1.0 - exp(-max(vPos.z - P.y, 0.0) / 26.0));
#endif
  return ground;
#else
  // The rails run on into the yard.
  float beside = abs(abs(P.x) - 0.87), thin = fwidth(P.x) + 1e-4;
  ground *= 1.0 - 0.7 * smoothstep(0.12 + thin, 0.06, beside);
  return mix(ground, above * (0.35 + 0.55 * away), smoothstep(0.036 + thin, 0.036 - thin, beside) * min(1.0, 0.09 / thin));
#endif
}
#endif

void main() {
  float x = (vUv.x * 2.0 - 1.0), y = vUv.y;
#ifdef OPEN_AIR
  float light = yardAt(normalize(vPos - cameraPosition));
#else
  float steps = uShape.z / uShape.y;
  // Steps going up into it, each with a bright tread; above them only sky and thin mist.
  float n = floor(y * uShape.y / 0.175), in_ = fract(y * uShape.y / 0.175);
  float climb = clamp(y / max(steps, 1e-3), 0.0, 1.0);
  float stair = mix(0.06, 0.62, climb * climb) * mix(0.60, 1.0, smoothstep(0.80, 0.94, in_)) * mix(1.0, 0.72, smoothstep(0.45, 1.0, abs(x)));
  float sky = steps > 0.0 ? smoothstep(steps - 0.02, steps + 0.12, y + 0.05 * abs(x)) : 1.0;
  float drifts = texture(tMacro, vec2(x * 0.22, y * 0.35) + uTime * vec2(0.011, 0.004)).r;
  float light = mix(stair, 1.05 + 0.6 * drifts, sky);
#endif
  outColor = vec4(uDayColor * light * uOpen * uShape.w, length(cameraPosition - vPos));
}
`,_=class{look;mesh;open=0;time={value:0};constructor(e,t){this.look=t;let{s:n,width:l,height:u,steps:d=0,bright:p=1.6,yard:m=!1,court:h=!1,road:_=!1,dusk:v=0}=t;this.mesh=new a(new o(l,u),new i({glslVersion:r,vertexShader:f,fragmentShader:g,uniforms:{uOpen:{value:0},uDayColor:c.uDayColor,uShape:{value:new s(l/2,u,d,p)},tMacro:{value:e},uTime:this.time},defines:{...m&&{YARD:1},...h&&{COURT:1},...h===`low`&&{LOW:1},..._&&{ROAD:1}}})),this.mesh.position.set(0,u/2,-n),this.mesh.visible=v>0}shine(e){let{s:t,height:n,light:r=5,dusk:i=0}=this.look;this.time.value=e,this.mesh.visible=this.open>0||i>0,this.mesh.material.uniforms.uOpen.value=i+(1-i)*Math.min(1,this.open*1.4),c.uDay.value.set(0,Math.min(1.5,n*.6),-t+.1,this.open*r)}};export{h as n,_ as t};