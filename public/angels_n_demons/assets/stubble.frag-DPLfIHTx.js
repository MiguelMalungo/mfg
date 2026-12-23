var e=`centroid in vec3 vLight;
centroid in vec4 vAir;
in vec4 vAt;
flat in vec2 vOwn;
uniform sampler2D tStubble;
layout(location = 0) out vec4 outColor;

void main() {
  vec4 stalk = texture(tStubble, vAt.xy);
  // Gold where the sun has bleached it, brown and grey farther down.
  float pale = clamp(stalk.r + 0.34 * (vOwn.x - 0.5), 0.0, 1.0);
  vec3 color = mix(vec3(0.110, 0.058, 0.020), vec3(0.430, 0.272, 0.108), pale);
  color = mix(color * vec3(0.78, 0.74, 0.70), color, smoothstep(0.05, 0.7, vAt.y));
  color = mix(color, vec3(0.52, 0.39, 0.21), 0.6 * stalk.a);
  float round_ = 0.72 + 0.42 * (vOwn.y > 0.0 ? stalk.b : 1.0 - stalk.b);
  float there = clamp((stalk.g - 0.5) * 3.2 + 0.5, 0.0, 1.0);
  // From afar the stalks are finer than a pixel, and what is left of them is how many there are.
  there = mix(there, stalk.g * 1.12, smoothstep(7.0, 22.0, vAt.w));
  outColor = vec4(color * vLight * round_ * vAir.a + vAir.rgb, there >= 0.94 ? max(vAt.w, 1.0) : there);
}
`;export{e as t};