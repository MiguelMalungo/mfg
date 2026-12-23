var e=`// Old glass: a film of dirt that the torch lights up, algae along the bars, and in every pane
// that faces the lens the torch itself.
#include "seen"
in vec3 vPos;
in vec3 vNormal;
in vec2 vAt;
in vec4 vPane;
uniform sampler2D tMacro;
uniform vec4 uDirt;       // its colour, and how thick it lies
layout(location = 0) out vec4 outColor;

void main() {
  vec3 toEye = cameraPosition - vPos;
  float d = length(toEye);
  vec3 V = toEye / d;
  // No two panes were set quite alike, and none of them is flat.
  vec2 own = fract(vPane.z * vec2(17.31, 41.77)) - 0.5;
  vec4 bulge = texture(tMacro, vAt * 0.33 + vPane.z * 7.0);
  vec3 N = normalize(vNormal);
  vec3 U = normalize(cross(N, vec3(0.0, 0.0, 1.0)) + 1e-4), W = cross(N, U);
  N = normalize(N + U * (own.x * 0.075 + (bulge.r - 0.5) * 0.050) + W * (own.y * 0.075 + (bulge.g - 0.5) * 0.050));
  if (dot(N, V) < 0.0) N = -N;

  vec2 rim = min(vAt, vPane.xy - vAt);
  float edge = min(rim.x, rim.y);
  float runs = texture(tMacro, vec2(vAt.x * 1.9 + vPane.z * 5.0, vAt.y * 0.16)).b;
  float spots = texture(tMacro, vAt * 1.7 + vPane.z * 3.0).a;
  float film = 0.22 + 0.55 * smoothstep(0.42, 0.70, runs) + 0.40 * smoothstep(0.50, 0.72, spots) * fract(vPane.z * 91.7);
  film += 0.75 * smoothstep(0.075, 0.0, edge + 0.05 * (spots - 0.5)) + 0.45 * smoothstep(0.20, 0.0, vAt.y);
  film = clamp(film * (0.5 + fract(vPane.z * 29.3)) * uDirt.a, 0.0, 0.92);

  vec3 dirt = uDirt.rgb * (0.7 + 0.6 * spots);
  vec3 color = shade(vPos, N, V, dirt, 0.9, 0.0, 1.0) * film;
  // The glass itself. Dirt takes the edge off what it mirrors.
  float bare = 1.0 - 0.75 * film;
  float away = 0.045 + 0.955 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
  color += shade(vPos, N, V, vec3(0.0), 0.060, away * 1.3 * bare, 1.0) + shade(vPos, N, V, vec3(0.0), 0.26, 0.022 * film, 1.0);
  // Where it broke it shines green-white along the edge, but only where the edge happens to face the light.
  float broken = smoothstep(1.0 - 1.2 * fwidth(vPane.w) - 0.006, 1.0, vPane.w);
  // Some have only cracked: a line that wanders right across, and one that leaves it on the way.
  if (fract(vPane.z * 53.1) > 0.76) {
    vec2 from = vPane.xy * (0.25 + 0.5 * fract(vPane.z * vec2(7.7, 13.3))), to = vAt - from;
    float turn = fract(vPane.z * 23.9) * 6.283, bend = 0.16 * (texture(tMacro, vAt * 0.55 + vPane.z * 19.0).b - 0.5);
    float line = 0.8 * fwidth(vAt.x + vAt.y) + 0.0002;
    vec2 way = vec2(cos(turn), sin(turn)), aside = vec2(cos(turn + 1.1 + own.x), sin(turn + 1.1 + own.x));
    float off = abs(to.x * way.y - to.y * way.x + bend * smoothstep(0.0, 0.1, length(to)));
    float off2 = abs(to.x * aside.y - to.y * aside.x + bend * smoothstep(0.0, 0.1, length(to)));
    broken = max(broken, 0.6 * max(smoothstep(line, 0.0, off), smoothstep(line, 0.0, off2) * step(0.0, dot(to, aside))));
  }
  broken *= 0.12 + 0.88 * smoothstep(0.46, 0.66, texture(tMacro, vAt * 2.3 + vPane.z * 11.0).g);
  color += shade(vPos, normalize(V + N * 0.4), V, vec3(0.42, 0.56, 0.50), 0.4, 0.2, 1.0) * broken * 0.7;

  float cover = clamp(max(film, broken * 0.8), 0.0, 1.0);
  outColor = vec4(max(vec3(0.0), color) * clearAir(d) + uMist * (1.0 - clearAir(d)) * cover, cover);
}
`;export{e as t};