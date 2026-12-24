var e=`// What a thousand years of rain have left on old stone: black where it soaks, moss in every
// joint and on every ledge, pale lichen on whatever looks at the sky.
uniform vec4 uGrown;      // how much moss, how much lichen, how wet all of it is, how pale the lichen is

struct Grown {
  vec3 albedo;
  float moss;
  float lichen;
  float wet;
};

vec3 number3(vec2 p) {
  return fract(sin(vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)))) * 43758.5453);
}

// Rosettes with lobed edges, one here and there in squares of \`size\` metres: how much of one is here, and how near its middle.
vec2 rosette(vec2 at, float size, float many, float ragged) {
  vec2 cell = floor(at / size);
  vec3 own = number3(cell);
  vec2 off = fract(at / size) - 0.5 - (own.xy - 0.5) * 0.42;
  float wide = mix(0.09, 0.30, own.z * own.z), r = length(off * vec2(1.0, 0.8 + 0.5 * own.x)) + ragged;
  float there = step(number3(cell + 17.0).x, many);
  return vec2(smoothstep(wide, wide - 0.030, r) * there, clamp(1.0 - r / wide, 0.0, 1.0));
}

// \`at\`: metres on the face; \`up\`: how much it looks at the sky; \`joint\`: 1 at the bottom of one; \`walked\`: how much feet have kept it bare.
Grown grownOver(vec3 stone, vec2 at, float up, float height, float joint, float walked) {
  vec4 slow = texture(tMacro, at * 0.12), quick = texture(tMacro, at * 0.47 + 0.3), fine = texture(tMacro, at * 2.3 + 0.7), finer = texture(tMacro, at * 7.1 + 0.2);
  Grown g;
  float black = smoothstep(0.30, 0.72, slow.g * 0.55 + quick.a * 0.45);
  g.albedo = stone * mix(1.0, 0.40, black) * (0.62 + 0.76 * slow.a) * (0.80 + 0.40 * fine.a);

  g.moss = smoothstep(0.50, 0.68, slow.r * 0.42 + quick.b * 0.36 + 0.22 * max(up, 0.0) + 0.17 * joint + 0.40 * (0.60 - height) - 0.20 * walked) * uGrown.x;
  vec3 green = mix(vec3(0.034, 0.033, 0.012), vec3(0.088, 0.068, 0.024), fine.b) * (0.45 + 0.7 * fine.r + 0.5 * finer.r);
  g.albedo = mix(g.albedo, green, g.moss);

  // It likes the light and hates moss, and where there is one there are many.
  float likes = uGrown.y * smoothstep(0.40, 0.66, quick.g * 0.6 + slow.b * 0.4 + 0.12 * up) * mix(0.4, 1.0, smoothstep(-0.1, 0.8, up)) * (1.0 - 0.7 * walked);
  float ragged = 0.85 * (fine.g - 0.5) + 0.55 * (finer.b - 0.5);
  vec2 one = rosette(at, 0.31, likes, ragged), two = rosette(at + 0.37, 0.13, likes, ragged * 1.2), three = rosette(at + 0.71, 0.052, 0.8 * likes, ragged);
  float ring = 0.72 + 0.28 * smoothstep(0.75, 0.25, one.y);          // the old ones are hollow in the middle
  g.lichen = clamp(max(one.x * ring, max(two.x * 0.9, three.x * 0.7)) * (0.55 + 0.9 * finer.g), 0.0, 1.0) * (1.0 - g.moss) * (1.0 - 0.8 * smoothstep(0.3, 0.8, joint));
  vec3 pale = mix(vec3(0.30, 0.305, 0.30), vec3(0.23, 0.175, 0.075), step(0.88, number3(floor(at / 0.31) + 5.0).y));
  g.albedo = mix(g.albedo, pale * uGrown.w * (0.70 + 0.55 * fine.b), g.lichen);

  g.wet = uGrown.z * (1.0 - g.moss) * (1.0 - 0.7 * g.lichen);
  return g;
}
`;export{e as t};