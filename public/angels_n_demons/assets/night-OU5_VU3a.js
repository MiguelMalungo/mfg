import{k as e,nn as t,vn as n,yn as r}from"./three.core-CX-HbF2M.js";import{t as i}from"./quad-0J2MwVou.js";import{a,u as o}from"./surfaces-DPtTIPj7.js";import{t as s}from"./night.vert-CJetYLE0.js";var c=`// A clouded night sky, and what stands on the horizon.
in vec3 vWay;
uniform sampler2D tMacro;
uniform float uTime;
uniform vec3 uHigh;       // straight above
uniform vec3 uLow;        // at the horizon
uniform vec4 uClouds;     // how much they show, how large they are, how fast they go, how torn they are
uniform vec4 uGlow;       // where the last light is: yaw, how wide (cosine power), how high it reaches, how strong
uniform vec3 uGlowColour;
uniform vec4 uTrees;      // the black line on the horizon: how high it is, how uneven (as slopes), how fine, and how pale the mist makes it
layout(location = 0) out vec4 outColor;

// One row of trees round the whole circle, \`many\` of them: how high the wood is in this direction.
float row(float turn, float many, float seed, float high, float uneven) {
  many = floor(many);
  float x = (turn / 6.2831853 + 0.5) * many, top = high * 0.45;
  for (int i = -1; i <= 1; i++) {
    float cell = mod(floor(x) + float(i) + many, many);
    vec3 own = fract(sin(vec3(cell, cell + 57.0, cell + 113.0) * 12.9898 + seed) * 43758.5453);
    float off = abs(fract(x) - float(i) - 0.5 - (own.x - 0.5) * 0.8);
    float tall = high + uneven * (own.y * 2.0 - 1.0);
    float spruce = tall * (1.0 - off * (1.1 + 0.8 * own.x)), crown = tall * 0.82 * sqrt(max(0.0, 1.0 - off * off * 1.9));
    top = max(top, own.z > 0.45 ? crown : spruce);
  }
  return top;
}

#ifdef HILLS
uniform vec4 uHills[HILLS];   // the farthest first: which way (a yaw), half as wide (radians), how high (a slope), how much mist lies before it
uniform vec3 uWoods;          // what light their woods give back

// Hills with woods on them: one behind the other, each with more of the mist before it.
vec3 hillsAt(vec3 sky, vec3 haze, float turn, float slope) {
  vec3 color = sky;
  for (int i = 0; i < HILLS; i++) {
    vec4 hill = uHills[i];
    float n = float(i), off = mod(turn + hill.x + 3.1415927, 6.2831853) - 3.1415927;
    float rise = hill.z * (0.5 + 0.5 * cos(clamp(off / hill.y, -1.0, 1.0) * 3.1415927));
    rise *= 0.80 + 0.44 * texture(tMacro, vec2(turn * 0.42 + n * 0.37, 0.21 + n * 0.3)).r;
    if (rise <= 0.0005 || slope > rise + 0.05) continue;
    // Single crowns stand up from the edge; they are small, the farther the smaller.
    float crowns = row(turn, 300.0 + 90.0 * (float(HILLS) - n), 5.1 + n * 7.7, 0.0085, 0.0060) + (texture(tMacro, vec2(turn * 3.1, 0.53 + n * 0.2)).g - 0.5) * 0.014;
    float edge = rise + crowns * smoothstep(0.0, 0.02, rise);
    // Down the slope one crown lies over the next.
    vec2 at = vec2(turn * 7.0 + n * 0.3, slope * 15.0);
    float wood = texture(tMacro, at).g * 0.42 + texture(tMacro, at * 3.3 + 0.4).b * 0.34 + texture(tMacro, at * vec2(8.1, 9.7)).a * 0.24;
    vec3 tone = uWoods * mix(vec3(0.72, 0.80, 0.95), vec3(1.35, 1.05, 0.70), smoothstep(0.40, 0.62, texture(tMacro, at * 0.61 + 0.7).r)) * (0.25 + 1.5 * wood);
    // It gathers in the valley.
    float lies = clamp(hill.w + 0.55 * (1.0 - hill.w) * smoothstep(0.7 * rise, 0.0, slope), 0.0, 1.0);
    color = mix(color, mix(tone, haze, lies), smoothstep(0.0022, -0.0022, slope - edge));
  }
  return color;
}
#endif

#ifdef TRUNKS
uniform vec3 uTrunks;     // how many round the circle in the nearest row, how thick, half the open side (radians)

// One row of trunks: 1 where one stands.
float trunksAt(float turn, float slope, float many, float seed, float share) {
  float x = (turn / 6.2831853 + 0.5) * many;
  float cell = floor(x);
  vec3 own = fract(sin(vec3(cell, cell + 57.0, cell + 113.0) * 12.9898 + seed) * 43758.5453);
  float middle = 0.5 + 0.5 * (own.x - 0.5) + slope * (own.y - 0.5) * 0.22;
  float half_ = uTrunks.y * (0.30 + 0.70 * own.y) * (1.0 - 0.28 * slope);
  float soft = many * 0.00045;
  return step(own.z, share) * smoothstep(half_ + soft, half_ - soft, abs(fract(x) - middle));
}
#endif

#ifdef LAND
uniform vec3 uMist;       // the air between here and the horizon (seen.glsl)
#endif

#ifdef MOON
uniform vec4 uMoon;       // the way to it, and how narrow the patch of light is
uniform vec3 uMoonColour;
#endif

#ifdef SEA
// Water to the horizon: the sky again, broken by the waves, and breakers that come in on the near side.
vec3 seaAt(vec3 D, vec3 sky) {
  float out_ = 1.0 / max(-D.y, 1e-4);                                 // how far out, in heights of the eye
  vec2 p = D.xz * out_ + vec2(0.0, -uTime * 0.05);
  float swell = texture(tMacro, p * vec2(0.021, 0.060)).r * 0.46 + texture(tMacro, p * vec2(0.067, 0.170) + 0.4).g * 0.34 + texture(tMacro, p * vec2(0.19, 0.47) + 0.7).b * 0.20;
  // Far out one sees no waves any more, only lines of them.
  float lines = texture(tMacro, vec2(D.x * 0.7, log(out_) * 1.9 + uTime * 0.003)).g * 0.6 + texture(tMacro, vec2(D.x * 1.9, log(out_) * 5.3)).b * 0.4;
  swell = mix(mix(swell, 0.35 + 0.42 * lines, smoothstep(6.0, 18.0, out_)), 0.55, smoothstep(12.0, 42.0, out_));
  vec3 color = sky * (0.12 + 0.98 * smoothstep(0.41, 0.63, swell));
  // A breaker rises out there, turns white, runs up and is gone.
  float ragged = texture(tMacro, vec2(D.x * out_ * 0.031, uTime * 0.004)).g * 0.6 + texture(tMacro, vec2(D.x * out_ * 0.11, uTime * 0.007 + 0.3)).a * 0.4;
  float row = out_ * 0.115 + uTime * 0.045 + (ragged - 0.5) * 1.1, at = fract(row);
  float foam = smoothstep(0.0, 0.07, at) * smoothstep(0.34, 0.09, at) * smoothstep(0.36, 0.62, ragged + 0.12 * sin(floor(row) * 2.4)) * smoothstep(26.0, 9.0, out_);
  foam *= 0.55 + 0.9 * texture(tMacro, p * vec2(0.31, 0.62)).a;
  return color + sky * 1.35 * foam;
}
#endif

void main() {
  vec3 D = normalize(vWay);
  float up = max(D.y, 0.0);
  vec3 color = mix(uLow, uHigh, 1.0 - exp(-up * 3.2));

  // Clouds lie on a flat sheet far above, so they crowd together toward the horizon.
  vec2 sheet = D.xz / (up + 0.10) * uClouds.y;
  vec2 drift = uTime * uClouds.z * vec2(0.8, 0.6);
  float a = texture(tMacro, sheet * 0.055 + drift).r, b = texture(tMacro, sheet * 0.145 - drift * 1.7 + 0.3).g;
  float c = texture(tMacro, sheet * 0.41 + drift * 2.6 + 0.6).b, f = texture(tMacro, sheet * 0.97 - drift * 3.0).a;
  float cloud = a * 0.50 + b * 0.28 + c * 0.15 + f * 0.07 * (1.0 + uClouds.w);
  float torn = smoothstep(0.50 - 0.16 * (1.0 - uClouds.w), 0.50 + 0.16, cloud);
  color *= 1.0 + uClouds.x * (torn * 2.0 - 1.0);

  // The last light, low down on one side.
  vec2 toward = vec2(-sin(uGlow.x), -cos(uGlow.x));
  float facing = max(dot(normalize(D.xz + 1e-5), toward), 0.0);
  float glow = pow(facing, uGlow.y) * exp(-up / max(uGlow.z, 1e-3)) * uGlow.w;
  color += uGlowColour * glow * (0.45 + 1.1 * torn);

#ifdef MOON
  // One never sees it, only how the clouds before it shine, and most of all where they are thin.
  float toMoon = max(dot(D, uMoon.xyz), 0.0);
  float thin = 0.30 + 0.45 * torn + 2.0 * torn * (1.0 - torn);
  color += uMoonColour * (pow(toMoon, uMoon.w) + 1.7 * pow(toMoon, uMoon.w * 9.0) + 1.5 * pow(toMoon, uMoon.w * 70.0)) * thin;
#endif

  // Trees, far away: a black edge. Drawn with a soft rim, or it would crawl.
  float turn = atan(D.x, -D.z);
  float slope = D.y / max(length(D.xz), 1e-3);
  if (uTrees.x > 0.0) {
    float wood = max(row(turn, 74.0 * uTrees.z, 3.1, uTrees.x * 0.72, uTrees.y * 0.5), row(turn, 47.0 * uTrees.z, 9.7, uTrees.x, uTrees.y));
    wood += (texture(tMacro, vec2(turn * 9.0, 0.37)).g - 0.5) * 0.030 + (texture(tMacro, vec2(turn * 31.0, slope * 9.0)).b - 0.5) * 0.022;
    color *= mix(uTrees.w, 1.0, smoothstep(-0.006, 0.010, slope - wood));
  }

#ifdef HILLS
  color = hillsAt(color, uLow * 0.86 + uGlowColour * 0.5 * pow(facing, uGlow.y) * uGlow.w, turn, slope);
#endif

#ifdef LAND
  color = mix(color, uMist, smoothstep(0.001, -0.010, slope));
#endif

#ifdef SEA
  if (D.y < 0.0) color = seaAt(D, color * 0.8);
  // Where they meet they are hardly to be told apart.
  color *= 1.0 - 0.35 * smoothstep(0.012, 0.0, abs(D.y));
#endif

#ifdef TRUNKS
  float aside = abs(mod(turn + uGlow.x + 3.1415927, 6.2831853) - 3.1415927);
  float closed = smoothstep(uTrunks.z, uTrunks.z + 0.45, aside);
  if (closed > 0.0) {
    vec3 mist_ = uLow + uGlowColour * pow(facing, uGlow.y) * uGlow.w;
    // The farther a row is, the more of the mist lies before it.
    for (int k = 3; k >= 0; k--) {
      float n = float(k);
      float stands = trunksAt(turn, slope, floor(uTrunks.x * (1.0 + 0.62 * n)), 3.7 + 11.3 * n, closed * (0.90 - 0.08 * n));
      color *= mix(1.0, 0.40 + 0.15 * n, stands * smoothstep(-0.25, -0.02, slope));
    }
    // Their crowns grow together.
    float leaves = texture(tMacro, vec2(turn * 1.9, slope * 1.3)).r * 0.55 + texture(tMacro, vec2(turn * 7.0, slope * 5.1)).g * 0.30 + texture(tMacro, vec2(turn * 23.0, slope * 17.0)).b * 0.15;
    float crown = smoothstep(0.02, 0.16, slope * 0.9 - 0.22 + (leaves - 0.5) * 0.9) * smoothstep(-0.04, 0.10, leaves - 0.30);
    color *= mix(1.0, 0.34, closed * crown);
    // And under them it is dark.
    color *= mix(1.0, 0.72, closed * smoothstep(0.10, -0.02, slope));
  }
#endif

  outColor = vec4(color, 90.0);
}
`,l=class{look;mesh;time={value:0};glowing=1;constructor(l,u){this.look=u;let{high:d,low:f,clouds:p={},glow:m,moon:h,trees:g,hills:_,woods:v=[.006,.006,.006],trunks:y,sea:b,land:x}=u;this.mesh=i(new t({glslVersion:e,vertexShader:s,fragmentShader:o(c),depthWrite:!1,uniforms:{tMacro:{value:l},uTime:this.time,uHigh:{value:new n(...d)},uLow:{value:new n(...f)},uClouds:{value:new r(p.shows??.5,p.size??1,(p.speed??1)*.0012,p.torn??.5)},uGlow:{value:new r(m?.yaw??0,m?.narrow??3,m?.high??.2,+!!m)},uGlowColour:{value:new n(...m?.colour??[0,0,0])},uTrees:{value:new r(g?.high??-1,g?.uneven??0,g?.fine??1,g?.pale??.05)},..._&&{uHills:{value:_.map(e=>new r(e.yaw,e.half,e.high,e.mist))},uWoods:{value:new n(...v)}},...y&&{uTrunks:{value:new n(y.many,y.thick,y.open)}},...x&&{uMist:a},...h&&{uMoon:{value:new r(...h.way,h.narrow??7)},uMoonColour:{value:new n(...h.colour)}}},defines:{..._&&{HILLS:_.length},...y&&{TRUNKS:1},...b&&{SEA:1},...x&&{LAND:1},...h&&{MOON:1}}})),this.mesh.renderOrder=5}pass(e){this.time.value=e,this.mesh.material.uniforms.uGlow.value.w=this.look.glow?this.glowing:0}toward(e,t,n=1){let{low:r,glow:i}=this.look,a=i?Math.max(0,Math.cos(e-i.yaw))**(i.narrow??3)*this.glowing:0,[o,s,c]=i?.colour??[0,0,0];t.set(r[0]+o*a,r[1]+s*a,r[2]+c*a).multiplyScalar(n)}};export{l as t};