var e=`// Water from above, one picture that repeats: rg how its small waves lean, b a net of foam as it
// lies on a heavy sea (1 on its threads, 0 in the middle of its holes), a the fine foam between them.
#include "noise"
in vec2 vUv;

vec2 pushed(vec2 uv, int period, float by, int seed) {
  return uv + by * vec2(fbm(uv, period, seed, 3), fbm(uv, period, seed + 9, 3));
}

#if STAGE == 0
layout(location = 0) out vec4 outRelief;

// Sharp on top, round below.
float crests(vec2 uv, ivec2 period, int seed) {
  float n = 1.0 - abs(noise(uv * vec2(period), period, seed));
  return n * n;
}

// Threads between round holes, high here and hardly there elsewhere.
float threads(vec2 uv, int period, int seed) {
  vec3 c = cells(uv, period, seed);
  float own = 0.5 + 0.5 * noise(uv * float(period / 3), ivec2(period / 3), seed + 5);
  return clamp(1.0 - (c.y - c.x) / 0.62, 0.0, 1.0) * mix(0.62, 1.0, smoothstep(0.20, 0.62, own));
}

void main() {
  vec2 uv = pushed(vUv, 5, 0.030, 3);
  float high = 0.46 * crests(uv, ivec2(6, 10), 11) + 0.30 * crests(pushed(uv, 9, 0.012, 17), ivec2(13, 19), 21) + 0.16 * crests(uv, ivec2(29, 37), 31) + 0.08 * crests(uv, ivec2(61, 71), 41);
  vec2 w = pushed(pushed(vUv, 7, 0.045, 51), 21, 0.012, 61);
  float net = max(threads(w, 10, 71), max(0.84 * threads(w + 0.03, 23, 81), 0.66 * threads(w + 0.07, 51, 87)));
  float fine = clamp(0.5 + 0.9 * fbm(w, 24, 91, 4), 0.0, 1.0) * (0.45 + 0.55 * threads(w, 42, 101));
  outRelief = vec4(high, net, fine, 1.0);
}
#else
uniform sampler2D tRelief;
uniform float uTexel;
uniform float uDepth;
layout(location = 0) out vec4 outColor;
void main() {
  vec4 here = texture(tRelief, vUv);
  vec2 e = vec2(uTexel, 0.0);
  vec2 slope = vec2(texture(tRelief, vUv + e.xy).r - texture(tRelief, vUv - e.xy).r, texture(tRelief, vUv + e.yx).r - texture(tRelief, vUv - e.yx).r) / (2.0 * uTexel);
  outColor = vec4(clamp(slope * uDepth * 0.5 + 0.5, 0.0, 1.0), here.g, here.b);
}
#endif
`;export{e as t};