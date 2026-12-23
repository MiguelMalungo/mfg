var e=`// Four feathers side by side, laid out flat: across from the ends of the left barbs over
// the shaft to the ends of the right ones, upward along the shaft. The mesh leans the
// barbs forward, so here they run level. The first two are whole, the third is worn, the
// fourth is mostly down.
//   r the hairs of the vane (0.5 even)   g how much of it is there   b how thin it is   a the shaft
#include "noise"
in vec2 vUv;
out vec4 outColor;

const float BARBS = 170.0;

float strands(float e, float v, int fine, int seed) {
  // Long hairs: they change slowly along their own length and quickly from one to the next.
  return noise(vec2(e * 2.0, v * float(fine)), ivec2(16, fine), seed);
}

vec3 chance(float n, int seed) {
  return hash(ivec2(int(n), 3), ivec2(4096), seed);
}

void main() {
  float which = floor(vUv.x * 4.0);
  float worn = which < 1.5 ? 0.0 : which < 2.5 ? 0.42 : 1.0;
  float x = (fract(vUv.x * 4.0) * 2.0 - 1.0) / 0.94;
  float e = abs(x), t = vUv.y;
  int seed = 7 + int(which) * 60 + (x > 0.0 ? 30 : 0);

  // Hairs wander a little on their way out and lie together in locks.
  float wander = noise(vec2(e * 3.0, t * 9.0), ivec2(8, 9), seed + 1) * mix(0.012, 0.030, worn) * e
               + noise(vec2(e * 7.0, t * 31.0), ivec2(16, 31), seed + 2) * mix(0.004, 0.011, worn) * e;
  float v = t + wander;
  float barb = v * BARBS, between = abs(fract(barb) - 0.5) * 2.0;   // 0 on a hair, 1 between two
  vec3 own = chance(floor(barb), seed + 3);
  float lock = v * 30.0 + 0.4 * noise(vec2(v * 11.0, 0.5), ivec2(11, 4), seed + 4);
  vec3 held = chance(floor(lock), seed + 5);

  // Each lock, and each hair in it, ends where it likes; toward its end a hair is thin
  // and stands apart from the next.
  float ends = 1.0 - mix(0.035, 0.14, worn) * own.x - mix(0.022, 0.24, worn) * held.x * held.x;
  // The first of them are short.
  ends *= smoothstep(-0.06, 0.20, t - 0.05 * held.y);
  float apart = smoothstep(mix(0.70, 0.16, worn), 1.0, e / ends);
  float thick = mix(1.35, 0.22, apart);
  float there = smoothstep(thick + 0.16, thick - 0.16, between) * smoothstep(ends + 0.015, ends - mix(0.045, 0.10, worn), e);

  // Here and there the vane has come open, and nobody has closed it again.
  float gap = 1.0;
  for (int k = 0; k < 5; k++) {
    vec3 h = chance(float(k) + 900.0, seed + 6);
    float at = (float(k) + 0.15 + 0.7 * h.x) / 5.0;
    float wide = mix(0.004, 0.016, h.y * h.y) * mix(1.0, 2.6, worn);
    float from = mix(0.72, 0.18, h.z);
    float open = wide * smoothstep(from, 1.0, e) + step(from, e) * 0.0008;
    gap *= smoothstep(-0.0012, 0.0012, abs(v - at) - open);
  }
  there *= mix(1.0, gap, smoothstep(0.12, 0.25, t));

  // Near the quill the hairs are loose down.
  float down = max(smoothstep(0.32, 0.06, t), worn * 0.5);
  float fluff = noise(vec2(e * 5.0 + t * 8.0, t * 34.0 - e * 9.0), ivec2(64, 64), seed + 13);

  float hairs = 0.5 + 0.20 * (own.y - 0.5) + 0.15 * strands(e * 0.8, v, 58, seed + 7) + 0.17 * strands(e * 0.6, v, 19, seed + 9)
              + 0.10 * strands(e * 0.4, v, 7, seed + 11) - 0.13 * smoothstep(0.45, 1.0, between) * (0.35 + 0.65 * apart);
  hairs += 0.10 * smoothstep(0.55, 1.0, e);
  hairs = mix(hairs, 0.46 + 0.26 * fluff, down * 0.6);
  float shaft = smoothstep(0.050 * (1.15 - t), 0.024 * (1.15 - t), e);
  float groove = smoothstep(0.12, 0.05, e) * (1.0 - shaft);
  hairs -= 0.05 * groove;
  float thin = mix(0.35, 1.0, smoothstep(0.0, 0.85, e)) * (1.0 - 0.8 * shaft) * (0.86 + 0.28 * (own.z - 0.5));
  outColor = clamp(vec4(hairs, max(there, shaft), thin * 0.8, shaft * smoothstep(1.0, 0.8, t)), 0.0, 1.0);
}
`;export{e as t};