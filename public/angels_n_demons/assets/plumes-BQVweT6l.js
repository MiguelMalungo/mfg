import{A as e,E as t,L as n,M as r,N as i,P as a,Z as o,_ as s,_n as c,a as l,dt as u,i as d,in as f,k as p,nn as m,q as h,vn as g,x as _,yn as v}from"./three.core-CX-HbF2M.js";import{o as y}from"./surface.vert-BxR-ja2O.js";import{t as b}from"./glsl-CKfxjATY.js";import{t as x}from"./ease-WNsE76jG.js";import{c as S,i as C,l as w,n as T,o as E,r as D,t as O,u as k}from"./feather-mesh-C_Fpinar.js";var A=class{uniforms={uSky:{value:new g},uPatch:{value:[new g,new g,new g]},uShare:{value:new g},uBounce:{value:new g},uGrey:{value:new g},uVeil:{value:new g},uThick:{value:0},uSun:{value:new v(0,0,0,.3)},uSunLine:{value:new g},uSunLight:{value:new g},uMouth:{value:new v(0,0,0,0)},uMouthLight:{value:new g}};constructor({patches:e,shares:t,thick:n,mouth:r}){let{uPatch:i,uShare:a,uThick:o,uMouth:s}=this.uniforms;e.forEach((e,t)=>i.value[t].copy(e).normalize()),a.value.set(...t),o.value=n,r&&s.value.set(...r,1)}get patches(){return this.uniforms.uPatch.value}on(e,t,n=1){let{uSky:r,uShare:i,uBounce:a}=this.uniforms,o=i.value,s=this.patches.reduce((t,n,r)=>t+Math.max(0,(e.dot(n)+.2)/1.2)*o.getComponent(r),0);return t.copy(r.value).multiplyScalar(s*n).addScaledVector(a.value,.65)}},j={day:`// The light where an angel is met: the sky's, and its own. All light is written as the
// brightness a white sheet would show in it, so a surface is simply its colour times the light.
uniform vec3 uSky;          // a white sheet that lies open to the whole sky
uniform vec3 uPatch[3];     // three places in the sky that stand for all of it
uniform vec3 uShare;        // how much comes from each
uniform vec3 uBounce;       // light that has been round everything else
uniform vec3 uGrey;         // what the damp air looks like where it is thick
uniform float uThick;       // how much of it there is, per metre
uniform vec4 uSun;          // the angel's own light: where, and how large
uniform vec3 uSunLine;      // it may be long instead of round: from its middle to its end
uniform vec3 uSunLight;     // a white sheet one metre from it
uniform vec3 uVeil;         // the clouds something is lost in
uniform vec4 uMouth;        // where a passage opens: half its width, its height, z of its outer edge; 1 if there is one

// The sky's light on a sheet: x on the side N looks to, y on the other. \`seen\`: how much of each place gets there.
vec2 skyOn(vec3 N, vec3 seen) {
  vec3 c = vec3(dot(N, uPatch[0]), dot(N, uPatch[1]), dot(N, uPatch[2])), share = uShare * seen;
  return vec2(dot(max((c + 0.20) / 1.20, 0.0), share), dot(max((0.20 - c) / 1.20, 0.0), share));
}

// The part of the angel's light that is nearest to a spot.
vec3 sunAt(vec3 P) {
  return uSun.xyz + uSunLine * clamp(dot(P - uSun.xyz, uSunLine) / max(dot(uSunLine, uSunLine), 1e-6), -1.0, 1.0);
}

// Someone who is still in a passage looks through dark air first: where the lit air begins.
float airFrom(vec3 ray, float d) {
  float inside = cameraPosition.z - uMouth.z;
  if (uMouth.w < 0.5 || inside <= 0.0) return 0.0;
  return ray.z < 0.0 ? min(inside / -ray.z * d, d) : d;
}

// The glow of the damp air round a light, between the eye and a point. Exact for even air.
float glowOf(vec4 sun, vec3 way, float d, float from) {
  vec3 to = sun.xyz - cameraPosition;
  float along = dot(to, way);
  float off = sqrt(max(dot(to, to) - along * along, sun.w * sun.w));
  return (atan((d - along) / off) - atan((from - along) / off)) / off;
}
float sunVeil(vec3 way, float d, float from) {
  return glowOf(uSun, way, d, from);
}

#include "veil"

// What the air adds on the way (rgb) and what it lets through (a).
vec4 airTo(vec3 P) {
  vec3 ray = P - cameraPosition;
  float d = length(ray), from = airFrom(ray, d);
  float clear = exp(-uThick * (d - from)), lost = veiled(P);
  return vec4(mix(uGrey * (1.0 - clear) + uSunLight * (sunVeil(ray / d, d, from) * uThick * 0.16), uVeil, lost), clear * (1.0 - lost));
}
`,heaven:`// The clouds over a place: for whoever looks up (sky.frag.glsl), and for whatever is lost in them
// (a place's \`veil\` may include this too; without a pixel to go by it says itself how fine to look).
uniform sampler2D tClouds;
uniform vec3 uThickCloud;  // a thick cloud from below
uniform vec3 uThinCloud;   // a thin one
uniform vec3 uClearing;    // what is behind them
uniform vec3 uFoot;        // the air at the edge of the sky
uniform vec4 uLay;         // how small they are; how much they differ; how much gap there is; how they swell in the light
uniform vec4 uDrift;       // how far the two layers have drifted
uniform vec4 uBehind;      // where light stands behind them; how tightly
uniform vec3 uBehindLight;
#ifndef TAP
#define TAP(uv) texture(tClouds, uv)
#endif

vec3 heavenAt(vec3 ray, out float thick) {
  // A flat ceiling of cloud, bent down a little toward the edge so that it does not crowd there.
  float up = max(ray.y, 0.0) + 0.16;
  vec2 at = ray.xz / up;
  vec4 low = TAP(at * uLay.x + uDrift.xy);
  vec4 high = TAP(at * uLay.x * 0.43 + 0.37 + uDrift.zw);
  vec4 near = TAP(at * uLay.x * 1.9 + 0.61 + uDrift.xy * 2.2);
  thick = clamp(0.5 + ((low.r - 0.5) * 1.1 + (high.r - 0.5) * 1.2) * uLay.y, 0.0, 1.0);
  // Torn pieces hang lower and drift faster.
  float shreds = smoothstep(0.50, 0.74, near.a * 0.62 + low.r * 0.38);
  thick = min(1.0, thick + 0.34 * shreds * uLay.y * (0.4 + 0.6 * high.a));
  vec2 swell = (low.gb - 0.5) + (high.gb - 0.5) * 0.7;

  float beside = max(dot(ray, uBehind.xyz), 0.0);
  float glow = pow(beside, uBehind.w), wide = pow(beside, uBehind.w * 0.22);
  vec2 toward = normalize(uBehind.xz / (abs(uBehind.y) + 0.16) - at + 1e-4);
  float lit = dot(swell, toward) * uLay.w;
  vec3 cloud = mix(uThinCloud, uThickCloud, smoothstep(0.18, 0.86, thick + 0.35 * lit));
  cloud += uBehindLight * (glow * (1.25 - thick) + wide * 0.16 * (1.1 - thick) + max(-lit, 0.0) * wide * 0.8);
  float gap = smoothstep(uLay.z, uLay.z * 0.55, thick) * step(0.001, uLay.z);
  vec3 sky = mix(cloud, uClearing + uBehindLight * (glow * 1.5 + 0.2 * wide), gap);
  return mix(uFoot + uBehindLight * wide * 0.12, sky, smoothstep(-0.02, 0.30, ray.y));
}
`,lamps:`// What lamps and lit windows of a place add on a sheet. None, unless the place says otherwise:
// it hands over a piece of the same name.
vec3 lampsOn(vec3 P, vec3 N) { return vec3(0.0); }
`,opening:`// Whatever else is in the sky of a place. Nothing, unless it hands over a piece of the same name.
vec3 opened(vec3 sky, vec3 ray, float thick) { return sky; }
`,shadow:`// What an angel and its place keep from the ground. Nothing, unless the place says otherwise:
// it hands over a piece of the same name.
vec3 skyPast(vec3 P) { return vec3(1.0); }              // of the three places in the sky
float sunPast(vec3 P) { return 1.0; }                   // of the angel's own light
`,strip:`// Strips of skin (strip.ts): a few stations along each, and everything between them.
uniform highp sampler2D tBones;     // four rows for every strip, one column for every station

struct Bone {
  vec3 at;      // the line of the strip
  float size;   // how large everything is here: 0 is not grown yet
  vec3 along;   // the way it runs
  float bend;   // how it bends along the way, one over metres: its back is round where this is more than 0
  vec3 out_;    // the way its back faces
  float cup;    // the same across, one over metres of the strip as it was built
  vec4 seen;    // what gets here of three places in the sky, and of her own light
};

// \`x\` counts stations.
Bone boneAt(float strip, float x) {
  int last = textureSize(tBones, 0).x - 2;
  int i = clamp(int(x), 0, last);
  float f = clamp(x - float(i), 0.0, 1.0);
  ivec2 a = ivec2(i, int(strip) * 4), b = a + ivec2(1, 0);
  vec4 p0 = texelFetch(tBones, a, 0), p1 = texelFetch(tBones, b, 0);
  vec4 t0 = texelFetch(tBones, a + ivec2(0, 1), 0), t1 = texelFetch(tBones, b + ivec2(0, 1), 0);
  vec4 n = mix(texelFetch(tBones, a + ivec2(0, 2), 0), texelFetch(tBones, b + ivec2(0, 2), 0), f);
  Bone bone;
  // The line runs round from one station to the next, not in straight pieces.
  float g = 1.0 - f, far = distance(p0.xyz, p1.xyz);
  bone.at = p0.xyz * (g * g * (1.0 + 2.0 * f)) + p1.xyz * (f * f * (3.0 - 2.0 * f)) + (t0.xyz * (f * g * g) - t1.xyz * (f * f * g)) * far;
  bone.size = mix(p0.w, p1.w, f);
  vec4 t = mix(t0, t1, f);
  bone.along = normalize(t.xyz);
  bone.bend = t.w;
  bone.out_ = normalize(n.xyz - bone.along * dot(n.xyz, bone.along));
  bone.cup = n.w;
  bone.seen = mix(texelFetch(tBones, a + ivec2(0, 3), 0), texelFetch(tBones, b + ivec2(0, 3), 0), f);
  return bone;
}

// A place on the skin and which way is which there.
struct Skin3 {
  vec3 at;
  vec3 normal;
  vec3 back;    // over the skin, straight away from the edge of the arm
};

// \`spot\`: metres across and out from the line. \`tilt\`: which way the skin faces. \`face\`: 1 the back, -1 the inside.
Skin3 skinOf(Bone bone, vec2 spot, float tilt, float face) {
  vec3 across = cross(bone.along, bone.out_);
  tilt += spot.x * bone.cup;
  float c = cos(tilt), s = sin(tilt);
  Skin3 skin;
  skin.at = bone.at + (across * spot.x + bone.out_ * (spot.y - 0.5 * spot.x * spot.x * bone.cup)) * bone.size;
  skin.normal = bone.out_ * c + across * s;
  skin.back = (across * c - bone.out_ * s) * face;
  return skin;
}
`,veil:`// How much cloud there is between the lens and a place: 0 none, 1 nothing else is seen. None,
// unless the place says otherwise: it hands over a piece of the same name.
float veiled(vec3 P) { return 0.0; }
`};function M(e,t={}){let n=(e,r)=>e.replace(/^[ \t]*#include "(\w+)"[ \t]*$/gm,(e,i)=>{let a=[t,j].filter(e=>i in e)[r.filter(e=>e===i).length]?.[i];return a===void 0?e:n(a,[...r,i])});return b(n(e,[]))}var N=`#include "day"
in vec3 vAt;
in vec3 vEye;
flat in vec4 vLook;
flat in vec4 vSelf;
flat in mat3 vToWorld;
centroid in vec4 vAir;
centroid in vec4 vLight;
flat in vec3 vCentre;
uniform sampler2D tMacro;
uniform vec3 uIris;       // the colour of the great ones, and of the small round ones
uniform vec3 uBead;
uniform float uCloud;     // 1: old eyes, clouded, the pupil a soft darkness. 0: clear
uniform vec3 uLid;        // the bare skin at the edge of the lids, and farther out
uniform vec3 uLidPale;
uniform vec4 uBall;       // the ball beside the iris; radius of the iris: 1.06 fills nearly all one sees
uniform vec3 uLids;       // how heavily they hang, in thick folds; how bare the skin is round them; how far the pupil is lost in the cloud
uniform float uHalo;      // how much of the angel's own light comes back to it from all that hangs round it
uniform float uGlint;     // how large the angel's own light stands in it: 1 as a small sun does
uniform vec3 uDown;       // the wisps round them: the darker, and the paler ones
uniform vec3 uDownPale;
uniform vec3 uDark;        // the feathers themselves
uniform vec3 uPale;
layout(location = 0) out vec4 outColor;

const float BALL = 1.35;        // radius of the eyeball, in half lengths of the eye
const vec3 MIDDLE = vec3(0.0, 0.0, -1.14);

float sq(float x) { return x * x; }

// Where the lids end, over a point x between the corners: an almond, or for the small
// ones a bead.
vec2 lids(float x, float open) {
  float c = max(0.0, 1.0 - x * x), bead = sqrt(c);
  float up = mix(0.60 * pow(c, 0.66) * (1.0 + 0.14 * x), 0.88 * bead, vSelf.y);
  float down = -mix(0.50 * pow(c, 0.82) * (1.0 - 0.16 * x), 0.80 * bead, vSelf.y);
  // Where they meet when it is shut: a hanging bow, or under heavy lids nearly level.
  float shut = mix(-0.20 * c, -0.24 - 0.03 * x + 0.07 * c, uLids.x);
  return vec2(mix(shut, up, open), mix(shut, down, min(1.0, 0.30 + 0.70 * open)));
}

// What a wet surface mirrors: the sky, and what is not sky.
vec3 mirrored(vec3 R, float blur) {
  return mix(uBounce * 0.4, uSky, smoothstep(-blur, blur, R.y - 0.12));
}

void main() {
  // Heavy lids take their room from the eye: it is smaller in its hollow, and the folds are wide.
  float room = mix(1.0, 0.72, uLids.x);
  vec3 lens = vEye / room, rd = normalize(vAt - vEye);
  float x = vAt.x / room, y = vAt.y / room;
  float seed = vSelf.x, bead = vSelf.y;
  float open = vLook.x;
  vec2 lid = lids(x, open), rest = lids(x, 0.95);
  // How much of the eye one point of the picture covers. Measured here and not between the
  // lids, where neighbouring points may not have been worked out at all.
  float grain = fwidth(y);
  float width = grain * 0.75 + 0.008;
  float inside = abs(x) < 1.0 ? min(lid.x - y, y - lid.y) : -1.0;
  float seen = smoothstep(-width, width, inside);

  vec4 light4 = max(vLight, 0.0);
  vec3 skyHere = uSky * light4.x, bounce = uBounce * light4.w;
  vec3 toSun = normalize(sunAt(vCentre) - vCentre) * vToWorld;

  // ---- the lids. Bare skin lies in fine folds round the ball; farther out it goes over
  // into wisps of down.
  float over = y - lid.x, below = lid.y - y;
  bool upper = over > below;
  // Beyond the corners it is counted from them; what is over and under the eye goes over into that without a seam.
  float beyond = max(abs(x) - 1.0, 0.0), rounded = mix(1.0, 0.8, smoothstep(0.0, 0.3, beyond));
  float corner = length(vec2(beyond, max(max(over, below), 0.0) * rounded));
  float away = max(abs(x) >= 1.0 ? corner : max(over, below), 0.0);             // from the edge of the lid as it is
  float out_ = max(abs(x) >= 1.0 ? length(vec2(beyond, max(max(y - rest.x, rest.y - y), 0.0) * rounded)) : max(y - rest.x, rest.y - y), 0.0);  // from where it is when open
  // The folds do not come to a point where the lids do: they run past the corners and meet behind them.
  float runs = max(0.0, 1.0 - sq(x / 1.30)), past_ = max(abs(x) - 1.30, 0.0);
  float over2 = y - mix(lid.x, 0.60 * runs * (1.0 + 0.14 * x), open), below2 = mix(lid.y, -0.50 * runs * (1.0 - 0.16 * x), open) - y;
  float drawn = max(over2, below2);
  drawn = past_ > 0.0 ? length(vec2(past_, max(drawn, 0.0))) : drawn;
  drawn = mix(drawn, away, bead);
  // A heavy lid slides out from under its crease: that stays where it is, also when the eye is shut.
  float kept = max(y - 0.60 * runs * (1.0 + 0.14 * x), -0.50 * runs * (1.0 - 0.16 * x) - y);
  kept = mix(drawn, past_ > 0.0 ? length(vec2(past_, max(kept, 0.0))) : kept, uLids.x);
  vec4 slow = texture(tMacro, vec2(x * 0.31 + seed * 7.0, y * 0.37 + seed));
  float turn = atan(y * 1.45, x) * 0.15915494;                                  // once round is 1
  float bent = turn + 0.012 * (slow.g - 0.5) + 0.03 * out_ * (slow.b - 0.5);
  float heavy = uLids.x, bare = uLids.y;
  float wavy = drawn + mix(0.05, 0.16, heavy) * (slow.r - 0.5) + 0.02 * x;
  float fold = 0.5 + 0.5 * sin(wavy * mix(62.0, 47.0, heavy));
  float crease = exp(-sq((kept - mix(0.115, 0.235, heavy) - 0.03 * x) / mix(0.026, 0.050, heavy))) * (upper ? 1.0 : mix(0.35, 0.8, heavy)) * mix(open, 1.0, heavy);
  // A heavy lid is a thick roll: its back catches the sky, under it and over it there is shade.
  float roll = smoothstep(0.02, 0.09, drawn) * smoothstep(0.23, 0.13, drawn) * mix(0.15, 1.0, smoothstep(0.0, 0.35, open));
  float second = exp(-sq((wavy - drawn + kept - 0.40) / 0.045)) * (upper ? 1.0 : 0.6) * mix(open, 1.0, heavy);
  // Shut, there are finer ones between them, where the skin was folded away.
  second = max(second, heavy * (1.0 - open) * 0.55 * exp(-sq((wavy - drawn + kept - 0.02) / 0.035)) * (upper ? 1.0 : 0.0));
  // Shut, a lid is drawn thin and pale over the ball, and there is down on it.
  float shut = 1.0 - open;
  float laid = max(out_, shut * min(away * 1.9, 0.44));
  vec3 skin = mix(uLid, uLidPale, smoothstep(0.0, 0.26, laid)) * (0.80 + 0.40 * slow.a);
  // Bare skin stays dark and red far out, and pale only where it is stretched.
  skin = mix(skin, mix(uLid, uLidPale, 0.75 * roll + 0.55 * smoothstep(0.46, 0.66, slow.g * 0.6 + slow.b * 0.4)) * (0.70 + 0.60 * slow.a), bare);
  skin *= 1.0 - (0.13 + 0.07 * heavy) * fold * mix(1.0, smoothstep(0.35, 0.65, slow.b), heavy) * smoothstep(0.02, 0.06, away) - mix(0.34, 0.66, heavy) * crease;
  skin *= 1.0 + heavy * (0.30 * roll - 0.42 * second);
  // Wet and dark where it meets the ball; the lower lid has a pale rim that catches the sky.
  skin = mix(skin, uLid * 0.36, 0.80 * smoothstep((upper ? 0.034 : 0.012) * mix(0.45, 1.0, open), 0.0, away));
  if (!upper) skin = mix(skin, uLidPale * 1.12, 0.62 * (1.0 - heavy * (1.0 - open)) * exp(-sq((away - 0.026) / 0.013)) * smoothstep(0.1, 0.4, open));
  float strands = texture(tMacro, vec2(bent * 29.0 + seed, out_ * 0.55 + seed * 3.0)).r * 0.5
                + texture(tMacro, vec2(bent * 53.0, out_ * 0.8 + seed)).b * 0.5;
  float wisps = 0.8 * smoothstep(0.62 - 0.50 * smoothstep(0.10, 0.50, laid), 0.86 - 0.16 * smoothstep(0.10, 0.50, laid), strands);
  vec3 down_ = mix(uDown, uDownPale, smoothstep(0.36, 0.72, strands)) * vSelf.w;
  // One that sleeps is nearly lost: fine down lies over the lid, tuft over tuft, away from the slit.
  float asleep = smoothstep(0.70, 1.0, shut) * smoothstep(0.012, 0.05, away) * (1.0 - bare);
  float lean = x * (1.0 - 0.22 * away) + (upper ? 0.0 : 0.37);
  float hairs = texture(tMacro, vec2(lean * 2.3 + seed, away * 0.21 + seed * 3.0)).r * 0.55 + texture(tMacro, vec2(lean * 5.3, away * 0.33 + seed)).b * 0.45;
  float broad = texture(tMacro, vec2(lean * 0.83 + seed * 5.0, away * 0.4 + seed)).g;
  float tuft = fract(away * 5.0 + 1.9 * (broad - 0.5) + 1.3 * (hairs - 0.5));
  vec3 laidDown = mix(uDark, uPale, 0.84) * vSelf.w * (0.92 + 0.62 * hairs) * mix(0.80, 1.0, smoothstep(0.0, 0.34, tuft));
  down_ = mix(down_, laidDown, asleep);
  wisps = mix(wisps, 1.0, asleep);
  laid = max(laid, 0.16 * asleep);
  skin = mix(skin, down_, wisps * smoothstep(0.03, 0.16, laid) * (1.0 - bare));

  // They bulge over the ball and sink away around it.
  vec3 ln = normalize(vec3(x * 0.55, y * 0.95 + (upper ? 0.10 : -0.10) + heavy * smoothstep(0.0, 0.45, open) * (upper ? 1.0 : -0.5) * 2.2 * (smoothstep(0.08, 0.16, drawn) - smoothstep(0.16, 0.30, drawn) - 0.4 * smoothstep(0.08, 0.0, drawn) * step(-0.02, drawn)), 1.0));
  float ls = max(0.0, (dot(ln, toSun) + 0.25) / 1.25);
  float hollow = mix(0.68, 1.0, smoothstep(0.0, 0.40, laid + shut * 0.2)) * (upper ? mix(1.0, 0.90, open) : 1.0);
  const vec3 WARM = vec3(1.05, 0.95, 0.85);
  vec3 color = skin * (skyHere * (0.74 + 0.40 * ln.y) + bounce * WARM + uSunLight * light4.y * max(ls, uHalo)) * hollow;

  // ---- the ball
  if (seen > 0.0) {
    vec3 o = lens - MIDDLE;
    float b = dot(o, rd), c = dot(o, o) - BALL * BALL;
    float disc = max(b * b - c, 0.0);
    vec3 q = (o + rd * (-b - sqrt(disc))) / BALL;    // on the ball, unit
    // The pupil turns to the lens, but never so far that the lids would hide it.
    vec2 aside = normalize(o).xy;
    aside /= max(1.0, length(aside / mix(vec2(0.40, 0.23), vec2(0.36), bead)));
    vec3 gaze = vec3(aside, sqrt(1.0 - dot(aside, aside)));
    vec3 gx = normalize(cross(vec3(0, 1, 0), gaze)), gy = cross(gaze, gx);
    gaze = normalize(gaze + gx * vLook.y + gy * vLook.z);
    gx = normalize(cross(vec3(0, 1, 0), gaze));
    gy = cross(gaze, gx);

    // Look through the clear front of the eye onto the iris, which lies a little behind it.
    vec3 bentRay = refract(rd, q, 0.75);
    float depth = max(0.0, dot(q, gaze) - 0.80) * BALL;
    vec3 iris = q * BALL + bentRay * (depth / max(0.15, -dot(bentRay, gaze)));
    vec2 p = vec2(dot(iris, gx), dot(iris, gy)) / (uBall.w * vSelf.z);
    float r = length(p);
    float turnAt = atan(p.y, p.x + 1e-6) * 0.15915494;
    float fibre = texture(tMacro, vec2(turnAt * 9.0 + seed * 3.0, r * 0.30 + seed)).b * 0.6 + texture(tMacro, vec2(turnAt * 23.0 + seed, r * 0.22)).r * 0.4;
    float milk = texture(tMacro, p * 0.13 + seed * 5.0).a * 0.6 + texture(tMacro, p * 0.37 + seed).r * 0.4;

    // Old eyes are almost even, clouded: a paler ring, then the dark rim of the iris, and the
    // pupil a soft darkness with no edge. In clear ones the threads of the iris show, and it is black.
    float clear_ = 1.0 - uCloud * (1.0 - bead);
    vec3 slate = mix(uIris, uBead, 0.72 * bead);
    slate *= 0.74 + 0.52 * milk;
    slate *= 1.0 + mix(0.34, 1.30, clear_) * (fibre - 0.5) * smoothstep(0.20, 0.60, r);
    float blind = uLids.z;
    slate = mix(slate, uIris * 1.34, 0.36 * exp(-sq((r - 0.72) / 0.18)) * (1.0 - 0.6 * bead) * (1.0 - 0.6 * blind));
    slate *= 1.0 - mix(0.38, 0.72, clear_) * smoothstep(0.76, 1.02, r);
    float pupil = mix(0.44, 0.42, uCloud) * vLook.w;
    vec3 dark = mix(mix(vec3(0.190, 0.188, 0.208), vec3(0.014), clear_ * 0.96), uIris * 0.60, blind);
    float soft = mix(0.05, 0.25, 1.0 - clear_);
    slate = mix(dark, slate, smoothstep(pupil - soft, pupil + soft, r));
    // What shows beside it is dark and wet, darkest in the corners.
    float far = smoothstep(0.55, 1.0, abs(x));
    vec3 white = mix(uBall.rgb, uBall.rgb * vec3(0.868, 0.667, 0.628), far) * (0.7 + 0.6 * milk);
    vec3 ball = mix(slate, white, smoothstep(0.93, 1.13, r));
    float edge = smoothstep(0.0, 0.30, disc);
    ball = mix(vec3(0.230, 0.160, 0.154), ball, edge);

    // The lids shade it, the upper one most.
    float under = mix(0.54, 0.16, heavy) + mix(0.46, 0.84, heavy) * smoothstep(0.0, mix(0.36, 0.52, heavy), lid.x - y);
    under *= 0.76 + 0.24 * smoothstep(0.0, 0.14, y - lid.y);
    under *= 1.0 - 0.24 * far;
    float bs = max(0.0, (dot(q, toSun) + 0.15) / 1.15);
    // Clouded as it is, an eye holds light like milk in a glass: it is never quite in shade.
    float held = mix(1.45, 1.0, clear_);
    vec3 lit = ball * (((skyHere * (0.78 + 0.30 * q.y) + bounce) * held + uSunLight * light4.y * max(bs, uHalo)) * under);

    // The wet front mirrors the sky; on the small ones that is most of what one sees.
    vec3 bulge = normalize(q + gaze * 0.28 * smoothstep(1.1, 0.4, r));
    vec3 mirror = reflect(rd, bulge);
    float f = 0.026 + 0.97 * pow(clamp(1.0 + dot(rd, bulge), 0.0, 1.0), 5.0);
    lit += mirrored(vToWorld * mirror, 0.30) * min(f, 0.25) * mix(0.26, 1.7, bead) * smoothstep(0.05, 0.34, lid.x - y) * edge;
    vec3 lamp = normalize(vec3(0.16, 0.90, 0.40)) * vToWorld;
    float spark = dot(bulge, normalize(normalize(lamp + gaze * 0.9) - rd));
    lit += uSky * ((0.24 - 0.19 * blind) * smoothstep(0.9978 - 0.06 * grain, 0.9994, spark) * smoothstep(0.0, 0.08, inside));
    // Her own light stands in every one of them.
    float own = dot(bulge, normalize(normalize(toSun + gaze * 0.55) - rd));
    lit += uSunLight * light4.y * (0.9 * smoothstep(1.0 - sq(uGlint) * mix(0.0028, 0.0008, heavy) - 0.08 * grain, 1.0 - sq(uGlint) * mix(0.0004, 0.0001, heavy), own) * smoothstep(0.0, 0.08, inside));
    // A line of wet along the lower lid, too fine to be seen from afar.
    float line = 0.010 + 0.5 * grain;
    lit += (skyHere + bounce) * (0.0010 / line) * exp(-sq((y - lid.y - 0.016) / line)) * smoothstep(0.9, 0.5, abs(x));
    color = mix(color, lit, seen);
  }
  // Outward the skin is lost among the feathers, wisp by wisp (alpha to coverage; where it
  // is whole the number says how far away it is).
  float rim = length(vAt.xy / vec2(1.44, mix(1.02, 1.34, bead)));
  float there = smoothstep(1.0, 0.74, rim + mix(0.42, 0.20, bare) * (0.56 - strands));
  outColor = vec4(color * vAir.a + vAir.rgb, there >= 0.94 ? max(vLight.z, 1.0) : there);
}
`,P=`// A living eye in its lids. The mesh is only a low mound; the lids, the opening and the
// ball behind it are worked out for every point of the picture (eye.frag.glsl).
#include "day"
#include "strip"
in vec4 iPlace;   // which strip (and half more on its inside); where along it; metres across and out from its line
in vec4 iTurn;    // which way the skin faces; how far the eye is turned; half its length; how round it is
in vec4 iLook;    // how far open; pupil aside; pupil above; size of the pupil
in vec4 iSelf;    // a number of its own; how bright its white down is; how much of her own light gets to it; how large its iris is
uniform vec2 uNear;
uniform float uShrinks;  // how much smaller one is that has never opened: it lies hidden in the skin

out vec3 vAt;        // on the mound, in lengths of the eye
out vec3 vEye;       // where the lens is, the same way
flat out vec4 vLook;
flat out vec4 vSelf;       // a number of its own; how round; how large its iris is; its down
flat out mat3 vToWorld;
centroid out vec4 vAir;
centroid out vec4 vLight;  // sky here, her own light here, how far, what goes round
flat out vec3 vCentre;

void main() {
  float face = fract(iPlace.x) < 0.25 ? 1.0 : -1.0;
  Bone bone = boneAt(floor(iPlace.x), iPlace.y * float(textureSize(tBones, 0).x - 1));
  Skin3 skin = skinOf(bone, iPlace.zw, iTurn.x, face);
  vec3 z = skin.normal, y = bone.along * sin(iTurn.y) - skin.back * cos(iTurn.y), x = cross(y, z);
  float size = iTurn.z * bone.size * (1.0 - uShrinks * (1.0 - smoothstep(0.0, 0.6, iLook.w)));

  vec2 at = position.xy;                      // -1..1 both ways
  float r2 = dot(at, at);
  float mound = mix(0.20, 0.27, min(iLook.x, 1.0)) * pow(max(0.0, 1.0 - r2 / 0.74), 0.8) - 0.15 * smoothstep(0.52, 1.0, r2);
  // Seen from the side an eye is lost among the feathers.
  vec3 from = normalize(cameraPosition - skin.at);
  mound -= 0.40 * smoothstep(0.30, 0.04, dot(z, from));
  vec3 local = vec3(at * vec2(1.44, mix(1.02, 1.34, iTurn.w)), mound);

  vCentre = skin.at + z * (size * 0.02);
  vToWorld = mat3(x, y, z);
  vec3 P = vCentre + vToWorld * (local * size);
  vAt = local;
  vEye = (cameraPosition - vCentre) * vToWorld / max(size, 1e-4);
  vLook = iLook;
  vSelf = vec4(iSelf.x, iTurn.w, iSelf.w, iSelf.y);

  vec3 toSun = sunAt(vCentre) - vCentre;
  float d2 = max(dot(toSun, toSun), uNear.x), strong = iSelf.z * bone.seen.w * uSunLight.g / d2;
  vLight = vec4(skyOn(z, bone.seen.xyz).x, strong / (1.0 + strong * uNear.y) / max(uSunLight.g, 1e-4), distance(P, cameraPosition), 0.36 - 0.16 * z.y);
  vAir = airTo(P);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,F=`in vec4 vVane;
centroid in vec3 vFront;
centroid in vec3 vBehind;
centroid in vec4 vTone;
centroid in vec4 vAir;
centroid in vec2 vSpot;

uniform sampler2D tFeather;   // r the hairs of the vane, g how much of it is there, b how thin it is, a the shaft
uniform float uThrough;       // how much light comes through a vane
uniform vec3 uShaft;
uniform float uFringe;        // how much paler the edge of a feather is than the rest of it
#ifdef FINE
uniform sampler2D tMacro;
#endif
#ifdef CLOSED
in vec2 vOwn;                 // how closed its edge is; a number of its own
#endif

layout(location = 0) out vec4 outColor;

// Light that has gone from feather to feather is as warm as they are.
const vec3 AMONG = vec3(1.030, 0.974, 0.898);

void main() {
  vec2 uv = vec2((vVane.z + 0.5 + vVane.x * 0.47) * 0.25, vVane.y);
  float relief = 1.0, shaft = 0.22;
#ifdef CLOSED
  // The hairs of a giant's feather hold together to the very end, and so many end there that one
  // sees only a line, never quite an even one.
  float closed = vOwn.x, thin = max(fwidth(vVane.x), 0.002);
  uv.x -= vVane.x * 0.03 * closed;
#else
  const float closed = 0.0;
#endif
  vec4 hair = texture(tFeather, uv);
#ifdef FINE
  // So near that the picture on it runs out of hairs, finer ones take over: they run the same way.
  float close_ = smoothstep(0.85, 0.20, length(vec2(dFdx(vVane.y), dFdy(vVane.y))) * 1024.0);
  float strand = texture(tMacro, vec2(abs(vVane.x) * 0.55 + vVane.z * 0.31, vVane.y * 17.0)).b * 0.6 + texture(tMacro, vec2(abs(vVane.x) * 0.9 + 0.4, vVane.y * 41.0)).r * 0.4 - 0.5;
  hair.r += max(close_, 0.6 * closed) * strand * 0.75;
  hair.g = mix(hair.g, clamp(texture(tFeather, uv, 3.5).g * 1.35 - 0.22 + strand * 1.1 * smoothstep(0.35, 1.0, abs(vVane.x)) * (1.0 - 0.8 * closed), 0.0, 1.0), close_);
#endif
#ifdef CLOSED
  float way = vVane.y + vOwn.y * 7.0 + 0.37 * step(0.0, vVane.x);
  float ends = 1.0 - 0.09 * texture(tMacro, vec2(way * 0.8, 0.31)).r - 0.05 * texture(tMacro, vec2(way * 3.1, 0.77)).b;
  hair.g *= mix(1.0, clamp((ends - abs(vVane.x)) / thin + 0.5, 0.0, 1.0), closed);
  // Its shaft is as thick as an arm, and throws a shade on the vane beside it.
  float quill = max(0.066 * (1.15 - vVane.y), 0.008);
  relief -= 0.40 * closed * smoothstep(0.3, 0.9, vVane.x / quill) * smoothstep(3.0, 0.9, vVane.x / quill) * smoothstep(0.10, 0.03, thin);
  shaft = mix(shaft, 0.62, closed);
#endif
  vec3 here = max(gl_FrontFacing ? vFront : vBehind, 0.0);
  vec3 behind = max(gl_FrontFacing ? vBehind : vFront, 0.0);

  // The underside of a feather is duller than its back.
  vec3 color = vTone.rgb * (gl_FrontFacing ? vec3(1.0) : vec3(0.80, 0.775, 0.765));
  float shade = vSpot.x * (0.74 + 0.52 * hair.r) * relief;
  vec3 light = here * shade * mix(AMONG, vec3(1.0), clamp(shade * 1.1, 0.0, 1.0));
  // What comes through a vane from behind has become warmer on the way, and there is more
  // of it where the hairs end.
  float rim = smoothstep(0.55, 1.0, max(abs(vVane.x), vVane.w * 1.02));
  light += behind * vec3(1.0, 0.92, 0.80) * (uThrough * vTone.a * hair.b * (1.0 + 0.6 * rim) * (0.4 + 0.6 * vSpot.x));
  color = mix(color, uShaft, hair.a * shaft) * light * (1.0 + uFringe * rim);

  // Its edge is hairs, and a hair covers only some of the samples of a pixel (alpha to
  // coverage). Where the feather is whole the same number says how far away it is.
  // What the clouds have swallowed altogether is not there at all: it may hang before a house.
  float there = hair.g * 1.12 * smoothstep(0.0, 0.12, vAir.a);
  outColor = vec4(color * vAir.a + vAir.rgb, there >= 0.94 ? max(vSpot.y, 1.0) : there);
}
`,I=`// One feather: a shaft and two vanes, bent and lit here; its hairs, its worn places and its
// soft edge are drawn on it (feather-tile.frag.glsl). A SKETCH is what water shows: fewer, broader.
#include "day"
#include "strip"
#ifdef TORCHED
#include "light"
#endif

in vec4 barb;     // side (-1, 1; 0 the shaft); 0 at the shaft, 1 at the end of the barb; where on the shaft it grows; -
in vec4 iRoot;    // the numbers of plumage.ts
in vec4 iLie;
in vec4 iLook;
in vec4 iBend;
in vec4 iLight;

uniform float uTime;
uniform float uStir;      // how much the air moves the feathers
uniform vec3 uDark;       // the colour of the darkest of them, and of the two palest
uniform vec3 uPale;
uniform vec3 uWhite;
uniform vec3 uStain;      // what has run into some of them
uniform vec3 uTip;        // the long ones toward their tips: how much of their colour is left
uniform float uDeep;      // how deep the shade is where one feather lies on another: 1 as on a clean bird
uniform float uSoft;      // how far round a feather her own light reaches: the larger the light, the more
uniform float uHalo;      // how much of her own light comes back from the cloud behind it: what is thin glows in it
uniform vec2 uNear;       // so near her own light a feather burns out no further: how near counts; how much is held back
uniform float uDrawn;     // 1: what is small here has been drawn together, and is not still growing

out vec4 vVane;             // side; along the shaft; which picture; how near the tip
centroid out vec3 vFront;   // the light on its back, and on its underside
centroid out vec3 vBehind;
centroid out vec4 vTone;    // colour of the feather, how much light goes through
centroid out vec4 vAir;
centroid out vec2 vSpot;    // how open the spot is; distance
#ifdef CLOSED
uniform float uClosed;      // how closed the edges of the long feathers are: 1 as on a giant, whose hairs are too fine to be seen
out vec2 vOwn;              // the same for this one; a number of its own
#endif

float chance(float n) {
  return fract(sin(n * 12.9898) * 43758.5453);
}

void main() {
  float side = barb.x, edge = barb.y, t = barb.z;
  float seed = iLook.x * 40.0, frayed = iLook.y, shape = min(iLook.w, 1.0);
  float face = fract(iRoot.x) < 0.25 ? 1.0 : -1.0;
  Bone bone = boneAt(floor(iRoot.x), iRoot.y * float(textureSize(tBones, 0).x - 1));
  Skin3 skin = skinOf(bone, iRoot.zw, iLie.x, face);

  float grown = max(clamp(bone.size, 0.0, 1.0), uDrawn);
  float tall = iLie.z * bone.size, half_ = iLie.w * bone.size * mix(0.45, 1.0, grown);
#ifdef SKETCH
  half_ *= 1.55;
#endif

  // Barbs lean toward the tip.
  float s = t + edge * mix(0.34, 0.20, shape) * (1.0 - t) * smoothstep(-0.12, 0.35, t);

  // The outline: round for the small ones, long and even for the great ones, never quite
  // the same on both sides.
  float round_ = mix(0.44, 0.74, iLook.w);     // beyond 1 it ends blunt
  float toTip = max(0.0, (s - round_) / (1.0 - round_));
  float wide = sqrt(max(0.0, 1.0 - toTip * toTip)) * smoothstep(-0.16, mix(0.34, 0.20, shape), s);
  wide *= (1.0 + side * shape * 0.28) * (1.0 + 0.10 * sin(s * 7.0 + seed + side * 2.0));

  // It stirs, seldom, and never with its neighbours.
  float gust = sin(uTime * 0.37 + seed * 3.0) * sin(uTime * 0.23 + skin.at.x * 0.6 + seed);
  float stir = uStir * iLight.z * smoothstep(0.35, 0.9, gust) * sin(uTime * (7.0 + 5.0 * iLook.x) + seed);
  stir += uStir * 0.10 * sin(uTime * 0.9 + dot(skin.at, vec3(1.7, 1.3, 1.1)));

  float cs = cos(iLie.y), sn = sin(iLie.y);
  vec3 D = bone.along * cs + skin.back * sn, N = skin.normal, X = cross(D, N);
  // Like cards in a hand: each lies with one side over its neighbour.
  float roll = (0.055 + 0.04 * chance(seed + 9.0)) * (iLie.y >= 0.0 ? face : -face);
  N = N * cos(roll) + X * sin(roll);
  X = cross(D, N);

  // Where the skin falls away under a long feather it follows; where it comes up it is lifted.
  float follow = (cs * cs * bone.bend * tall + sn * sn * bone.cup * iLie.z) * dot(skin.normal, bone.out_);
  float lift = iBend.x + stir * 0.22 + (1.0 - grown) * 0.8;
  float bend = iBend.y + follow;
  float slope = lift - bend * s;
  float across = side * edge * wide * half_;
  float rise = (lift * s - 0.5 * bend * s * s) * tall - edge * half_ * wide * (0.10 + 0.10 * s);
  // Some lie a little askew along their length.
  float curl = (chance(seed + 5.0) - 0.5) * 0.16 * tall * s * s;
  vec3 P = skin.at + D * (s * tall) + X * (across + curl) + N * rise;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);

  // For the light a feather is half itself and half the wing it lies on, or a wing would
  // glitter like a heap of leaves.
  float arch = 0.12;
#ifdef CLOSED
  vOwn = vec2(uClosed * step(0.85, shape), iLook.x);
  arch = mix(arch, 0.36, vOwn.x);     // on so large a vane one sees that it is arched
#endif
  vec3 n = normalize(N - D * slope * 0.42 + X * edge * side * arch);
  vec2 sky = skyOn(n, bone.seen.xyz);
  vec3 toSun = sunAt(P) - P;
  float d2 = max(dot(toSun, toSun), uNear.x);
  vec3 L = toSun * inversesqrt(d2);
  float c = dot(n, L);
  // So near the light a feather would burn out altogether; the phone keeps a little of it.
  // A little always gets through a wing.
  float strong = (1.0 - 0.84 * mix(iLight.x, iLight.y, s)) * bone.seen.w * uSunLight.g / d2;
  vec3 own = uSunLight / max(uSunLight.g, 1e-4) * (strong / (1.0 + strong * uNear.y));
  vec2 round2 = vec2(0.36) + vec2(-0.16, 0.16) * n.y;     // the wings keep some of what goes round from one another
  vFront = uSky * sky.x + uBounce * round2.x + own * max(0.0, (c + uSoft) / (1.0 + uSoft));
  vBehind = uSky * sky.y + uBounce * round2.y + own * (max(0.0, (uSoft - c) / (1.0 + uSoft)) + uHalo);
#ifdef TORCHED
  vec3 toLamp = uTorchPos - P;
  float far = length(toLamp), k = dot(n, toLamp) / far;
  vec3 lamp = phoneLight(-dot(toLamp, uTorchDir) / far, far) * exp(-uHaze * far);
  vFront += lamp * max(0.0, (k + 0.25) / 1.25);
  vBehind += lamp * max(0.0, (0.25 - k) / 1.25);
#endif

  // Dark at the root, where the row before lies over it, and on the side its neighbour
  // covers. Most lie close; now and then one stands off, and the gap is deep.
  float out_ = smoothstep(iBend.z - 0.12, iBend.z + 0.20, s);
  float beside = smoothstep(-0.2, 1.0, side * edge * wide);
  float deep = chance(seed + 2.0);
  float covered = mix(mix(0.66, 0.30, deep * deep * deep), 1.0, out_) * mix(1.0, 0.90, beside * (1.0 - 0.5 * s));
  // Where the great ones lie over one another like tiles, each throws its shade on the next.
  float tile = step(0.85, shape) * (uDeep - 1.0) * (0.5 + 0.5 * side * edge) * (1.0 - 0.35 * s);
  vSpot = vec2(iBend.w * pow(covered, uDeep) * (1.0 - 0.72 * min(tile, 1.0)), distance(P, cameraPosition));

  vec3 colour = mix(mix(uPale, uWhite, min(iLight.w, 1.0)), uStain, clamp(iLight.w - 1.0, 0.0, 1.0));
  // The paler a wing, the less of that.
  colour = mix(uDark, colour, iLook.z) * mix(vec3(1.0), uTip, smoothstep(0.42, 0.95, s) * step(0.85, shape) * clamp(1.75 - 1.65 * iLook.z, 0.0, 1.0));
  vTone = vec4(colour * (0.95 + 0.09 * iLook.x), mix(0.5, 1.0, s) * mix(0.8, 1.1, edge));
  float picture = frayed < 0.24 ? floor(iLook.x * 1.999) : frayed < 0.55 ? 2.0 : 3.0;
  vVane = vec4(side * edge, t, picture, s);
  vAir = airTo(P);
}
`,L=`centroid in vec3 vLight;
centroid in vec4 vAir;
in vec3 vAt;
in vec2 vPale;
uniform sampler2D tMacro;
uniform vec3 uDark;
uniform vec3 uPale;
uniform vec3 uLid;
uniform vec3 uLidPale;
uniform float uGrain;     // how fine all of it is drawn
uniform float uCombed;    // 1: soft long hair lies along it, also where it is bare: no folds in it, and no dirt
layout(location = 0) out vec4 outColor;

void main() {
  // Down lies in small soft wisps, so close that hardly any skin shows between them.
  vec2 at = vAt.xy * uGrain;
  float a = texture(tMacro, vec2(at.y * 0.21 + at.x * 0.4, at.x * 1.7)).b;
  float b = texture(tMacro, vec2(at.y * 0.6 + at.x * 1.1, at.x * 5.3)).r;
  float c = texture(tMacro, vec2(at.y * 2.6 + at.x * 2.1 + a, at.x * 9.0 - at.y * 1.3 + b)).g;
  float e = texture(tMacro, vec2(at.y * 7.3 - at.x * 6.0 + b, at.x * 21.0 + at.y * 3.1 + a * 2.0)).b;
  float tuft = smoothstep(0.30, 0.74, a * 0.26 + b * 0.26 + c * 0.28 + e * 0.26);
  vec3 color = mix(uDark * 0.8, mix(uDark, uPale, 0.55 + 0.35 * vPale.x), 0.25 + 0.75 * tuft);
  // Bare, it is an old hide: drawn in folds between the eyes, dark in their depth, and never clean.
  float drawn = a * 0.30 + b * 0.30 + c * 0.40;
  vec3 hide = mix(uLid, uLidPale, 0.8 * smoothstep(0.42, 0.68, drawn)) * (0.66 + 0.58 * smoothstep(0.30, 0.66, c * 0.6 + e * 0.4));
  hide *= 1.0 - 0.30 * smoothstep(0.07, 0.0, abs(c - 0.47)) * smoothstep(0.35, 0.6, b);
  color = mix(color, hide, smoothstep(0.25, 0.75, vPale.y + 0.7 * (tuft - 0.5)));
  float hair = texture(tMacro, vec2(vAt.y * 0.045 + vAt.x * 0.13, vAt.x * 1.9 + 0.3 * a)).b * 0.6 + texture(tMacro, vec2(vAt.y * 0.10, vAt.x * 4.7)).r * 0.4;
  vec3 soft = mix(mix(uDark, uPale, 0.45 + 0.75 * (hair - 0.2)), mix(uLid, uLidPale, smoothstep(0.30, 0.70, hair)), smoothstep(0.25, 0.75, vPale.y));
  color = mix(color, soft * (0.80 + 0.40 * hair), uCombed);
  outColor = vec4(color * vec3(1.030, 0.974, 0.898) * vLight * vAir.a + vAir.rgb, vAt.z);
}
`,R=`// What the feathers grow from: a downy skin, seen only where they part.
#include "day"
#include "strip"
in vec4 spot;   // which strip (and half more on its inside); where along it; metres across and out from its line
in vec4 fold;   // which way it faces; how open it is, and two more where it is bare; two directions for the down
uniform vec2 uNear;
uniform float uHalo;     // how much of the angel's own light goes round to where it does not shine
centroid out vec3 vLight;
centroid out vec4 vAir;
out vec3 vAt;    // across, along, distance
out vec2 vPale;  // 1 on the back of the wing, 0 on its inside; 1 where it is bare

void main() {
  float face = fract(spot.x) < 0.25 ? 1.0 : -1.0, bare = step(1.5, fold.y), open = fold.y - 2.0 * bare;
  Bone bone = boneAt(floor(spot.x), spot.y * float(textureSize(tBones, 0).x - 1));
  Skin3 skin = skinOf(bone, spot.zw, fold.x, face);
  vec3 P = skin.at, n = skin.normal;
  vec3 toSun = sunAt(P) - P;
  float d2 = max(dot(toSun, toSun), uNear.x);
  float strong = max(uHalo, (dot(n, toSun) * inversesqrt(d2) + 0.2) / 1.2) * bone.seen.w * uSunLight.g / d2;
  vLight = (uSky * skyOn(n, bone.seen.xyz).x + uBounce * (0.36 - 0.16 * n.y)
         + uSunLight / max(uSunLight.g, 1e-4) * (strong / (1.0 + strong * uNear.y))) * open;
  vAir = airTo(P);
  vAt = vec3(fold.zw, distance(P, cameraPosition));
  vPale = vec2(face * 0.5 + 0.5, bare);
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}
`,z=.44,B=.6,V=()=>({across:0,out:0,tilt:0});function H({chord:e,thick:t},n,r,i){let a=t*(n>0?1:B)*2.6,o=r*r,[s,c]=[2*r*e,a*(1-3*o)];return i.across=(o-z)*e,i.out=n*a*r*Math.max(0,1-o),i.tilt=Math.atan2(-c,n*s),i}var U=class e{static PLACES=24;static STEPS=32;table;constructor(t){let{PLACES:n,STEPS:r}=e,i=e=>{let i=new Float32Array((n+1)*(r+1));for(let a=0;a<=n;a++){let{chord:o,thick:s}=t.build(a/n),c=s*(e>0?1:B)*2.6,l=0;for(let e=1;e<=r;e++){let t=(e-.5)/r;l+=Math.hypot(2*t*o,c*(1-3*t*t))/r,i[a*(r+1)+e]=l}}return i};this.table={1:i(1),[-1]:i(-1)}}over(t,n,r){let i=E(n)*e.PLACES,a=Math.min(e.PLACES-1,Math.floor(i)),o=a*(e.STEPS+1)+r,s=this.table[t];return s[o]+(s[o+e.STEPS+1]-s[o])*(i-a)}wide(t,n){return this.over(t,n,e.STEPS)}around(t,n,r){let[i,a]=[0,e.STEPS];for(;a-i>1;){let e=i+a>>1;this.over(t,n,e)<r?i=e:a=e}let[o,s]=[this.over(t,n,i),this.over(t,n,a)];return E((i+(r-o)/Math.max(1e-6,s-o))/e.STEPS)}},W=4,G=class{strips;stations;texture;data;row;constructor(e,n){this.strips=e,this.stations=n,this.row=n*4,this.data=new Float32Array(this.row*W*e),this.texture=new s(this.data,n,W*e,u,t),this.texture.minFilter=this.texture.magFilter=o}at(e,t,n){return(e*W+n)*this.row+t*4}put(e,t,n,r,i,a=1,o=0){let{data:s}=this,c=this.at(e,t,0);s[c]=n.x,s[c+1]=n.y,s[c+2]=n.z,s[c+3]=a,c+=this.row,s[c]=r.x,s[c+1]=r.y,s[c+2]=r.z,c+=this.row,s[c]=i.x,s[c+1]=i.y,s[c+2]=i.z,s[c+3]=o}light(e,t,n,r,i,a){this.data.set([n,r,i,a],this.at(e,t,3))}bend(e,t=1/0){let{data:n,stations:r}=this;for(let i=0;i<r;i++){let[a,o]=[Math.max(0,i-1),Math.min(r-1,i+1)],[s,c,l]=[this.at(e,a,0),this.at(e,o,0),this.at(e,i,1)],u=Math.hypot(n[c]-n[s],n[c+1]-n[s+1],n[c+2]-n[s+2]),d=0;for(let e=0;e<3;e++)d+=(n[c+2*this.row+e]-n[s+2*this.row+e])*n[l+e];n[l+3]=u>1e-5?Math.max(-t,Math.min(t,d/u)):0}}middle(e,t,n){return n.fromArray(this.data,this.at(e,t,0))}outward(e,t,n){return n.fromArray(this.data,this.at(e,t,2))}size(e,t){return this.data[this.at(e,t,0)+3]}send(){this.texture.needsUpdate=!0}dispose(){this.texture.dispose()}},[K,q]=[new g,new g];function ee(e,t,n,r,i){K.crossVectors(e,t);let[a,o]=[Math.cos(n),Math.sin(n)];q.copy(e),e.multiplyScalar(a).addScaledVector(t,o),t.multiplyScalar(a).addScaledVector(q,-o);let[s,c]=[Math.cos(r),Math.sin(r)];q.copy(e),e.multiplyScalar(s).addScaledVector(K,c),K.multiplyScalar(s).addScaledVector(q,-c),t.multiplyScalar(Math.cos(i)).addScaledVector(K,Math.sin(i))}var J={floats:20,root:0,lie:4,look:8,bend:12,light:16},te=e=>k(e+Math.PI)-Math.PI,Y={lengths:[.66,.5,.37,.27,.2],asides:[0,.3,-.3,.6,-.6,.95,-.95]};function ne(e,t,n,r,i,a=1){let o=Array.from({length:a},()=>[]),{length:s,closed:c,lead:l}=e,{scale:u,uneven:d=1,wild:f=1,bald:p=[2,2],snug:m=0}=i,h=new U(e),[g,_]=[V(),V()],v=(e,t)=>h.wide(t,e/s),y=e=>Math.max(...Array.from({length:17},(t,n)=>h.wide(e,n/16))),b=(e,t)=>c?k(e-t+s/2,s)-s/2:e-t,x=e=>c?k(e,s):E(e,0,s),D=[0,1,2].map(()=>r.range(0,Math.PI*2)),O=[4.9,2.03,1.1].map(e=>(c?Math.max(1,Math.round(s/e))/s:1/e)*Math.PI*2),A=(e,t)=>.5*Math.sin(e*O[0]+t*2.1+D[0])+.3*Math.sin(e*O[1]-t*3.4+D[1])+.2*Math.sin(e*O[2]+t*5+D[2]),j={1:new re(s,y(1),c,u),[-1]:new re(s,y(-1),c,u)},[M,N,P]=[X(r,s,u),X(r,s,u),X(r,s,u)],F=(n,c,d,f,{length:p,half:y,frayed:b,tone:S,shape:C,lift:T,shows:D,open:O,sink:k=.018,near:A=0,aged:M=0})=>{n=x(n),j[d].lay(n,c,f,p,y);let N=n/s,P=v(n,d);H(e.build(N),d,h.around(d,N,Math.min(c,P)),g);let F=C<.85?m:0,I=t=>te(H(e.build(N),d,h.around(d,N,E(c+t*p*Math.sin(f),0,P)),_).tilt-g.tilt),[L,R]=F?[F*I(.5),F*d*I(1)]:[0,0],z=e=>c+p*e*Math.sin(f),B=e=>d<0||i.lit?0:1-.78*w(P*.86,P*1.3,z(e)),V=k*Math.max(Math.min(1,u*1.5),u),[U,W,G,K]=[r.next(),r.gauss(),r.next(),r.next()];o[Math.min(a-1,Math.floor(N*a))].push(t+(d>0?0:.5),N,(g.across-Math.sin(g.tilt)*V)*l,g.out-Math.cos(g.tilt)*V,(g.tilt+L)*l,f*l,p,y,U,b,S,C,T+R/2+F*V/p,T*1.25+W*.05+R,D,O,B(.1),B(1),G**3,i.colour?.(d,A,M,C>=.85,N,Math.min(1,c/P),K)??K)},I=(e,t,r,i,a,o)=>{let s=1;for(let c of n){if(c.face!==r)continue;let[n,l]=[b(e,c.along),t-c.over];if(Math.hypot(n,l)>a+c.size*1.6+o)continue;let[u,d]=[Math.cos(c.tilt),Math.sin(c.tilt)],f=T(c),p=c.size*f.long*.96+o*.75,m=c.size*f.high*.96+o*.75,[h,g]=[(n*u+l*d)/p,(l*u-n*d)/m],[_,v]=[Math.cos(i)*a,Math.sin(i)*a],[y,x]=[(_*u+v*d)/p,(v*u-_*d)/m],S=h*h+g*g-1;if(S<=0)return 0;let C=y*y+x*x,w=h*y+g*x,E=w*w-C*S;w<0&&E>0&&(s=Math.min(s,(-w-Math.sqrt(E))/C))}return Math.max(0,s)},L=(e,t,n)=>{let[r,i,a,o]=[b(t,e.along),n-e.over,Math.cos(e.tilt),Math.sin(e.tilt)],{long:s,high:c}=T(e);return Math.hypot((r*a+i*o)/s,(i*a-r*o)/c)/e.size},R=(e,t,n)=>L(e,t,n)<1.05,z=(e,t,r)=>{let i=0;for(let a of n)a.face===r&&(i=Math.max(i,1-w(.9,2.1,L(a,e,t))));return i};for(let t of i.rows){let n=t.shape>=.85,{face:a}=t,o=r.next()*.2*u;for(;o<s;){let c=o/s,l=e.build(c),p=v(o,a),m=A(o,t.at*2),h=t.at*p,g=N(o,h*a),_=(n?t.length*l.flight:t.length*u*(.9+.22*c)*(i.along?.(c)??1))*(1+.1*g)*(1+r.range(-.1,.1)*(.5+.5*d)),y=(n&&l.broad?l.broad:_*t.wide)*r.range(.9,1.1)/2,b=l.sweep*(t.turned??(n?1:S(.9,1.08,t.at)))+m*.1+(M(o,h*a)*(n?.09:.2)+r.gauss()*(n?.02:.04))*(n?.6+.4*f:f),[x,C]=[Math.cos(b),Math.sin(b)],T=1/Math.hypot(C/(y*2*.53),x/(_*.27))/(t.close??1),D=o;o+=T*r.range(.86,1.14);let O=Math.max(0,h+(n?r.gauss()*.02*u:(m*.045+r.gauss()*.016*f)*p*(t.turned===void 0?1:.3))),k=I(D,O,a,b,_,y);if(k<.3)continue;let j=z(D,O,a),L=w(.25,.8,A(D*.45+2,t.at));F(D,O,a,b,{length:_*S(.985,1,k)*k,half:y*Math.sqrt(k),frayed:E(t.frayed+(n?0:r.range(-.2,.2))+(k<1?.2:0)+(r.chance(.05)?.4:0)),tone:E(i.tone(a,j,L,n,c,t.at)+(P(D,h*a)*.07+r.gauss()*.02)*d),shape:t.shape,lift:t.lift*r.range(.85,1.15)+Math.max(0,g)*.09+Math.max(0,m-.35)*.12+(n&&c>.8?.05:0),shows:t.shows??(n?.22:t.turned===void 0?.42:-.2),open:(a>0?1:.86)*S(1,.78,j)*(.95+.05*r.next()),near:j,aged:L,...t.sink===void 0?{}:{sink:t.sink}})}}i.hand&&!c&&function({count:t,length:n,from:a,to:o,slim:c=.11,blunt:l=1}){let{flight:u}=e.build(1);for(let e=0;e<t;e++){let f=e/Math.max(1,t-1),p=u*n*S(1,.86,f*f)*r.range(.93,1.05),m=e%2?1:-1,h=v(s,m);F(s*S(.965,.985,r.next()),h*S(.94,.2,f),m,S(a,o,f)+r.gauss()*.02,{length:p,half:p*c*r.range(.91,1.09),frayed:.05,tone:E(i.tone(m,0,0,!0,1,1)+r.gauss()*.02*d),shape:l,lift:.03+.03*r.next(),shows:.16,open:.96})}}(i.hand);for(let e of n)W(e);return B(1),i.hollow||B(-1),o;function B(t){let a=n.filter(e=>e.face===t),o=(e,t)=>!a.some(n=>R(n,e,t)),l=e=>e<.96&&(t<0||e<p[0]||e>p[1]),f=j[t].bare().filter(([e,n])=>l(n/v(e,t))&&o(e,n));for(let n=f.length-1;n>=0;n--){let a=r.int(n+1),[l,p]=f[a];if(f[a]=f[n],j[t].at(l,p))continue;let m=e.build(l/s).sweep;e:for(let e of Y.lengths)for(let n of Y.asides){let a=e*u*r.range(.92,1.08),f=a*r.range(.15,.18),h=m+n+r.gauss()*.07,g=p-Math.sin(h)*a*.4,_=l-Math.cos(h)*a*.4;if(g<.01||g>v(x(_),t)||!c&&(_<0||_>s)||!o(_,g)||I(_,g,t,h,a,f)<1)continue;let y=z(_,g,t);F(_,g,t,h,{near:y,length:a,half:f,frayed:r.range(.35,.8),tone:E(i.tone(t,y,0,!1,x(_)/s,g/v(x(_),t))+r.gauss()*.04*d),shape:.2,lift:r.range(.07,.13),shows:.05,open:.93,sink:.01});break e}}}function W(t){let{size:a,face:o,tilt:l,round:d}=t,{long:f,high:m}=T(t),[h,g]=[Math.cos(l),Math.sin(l)],_=(r,i,l,u)=>{let[f,p]=[(r*h-i*g)*a,(r*g+i*h)*a],[m,_]=[t.along+f,t.over+p];_<0||!c&&(m<0||m>s)||_>v(x(m),o)||n.some(e=>e!==t&&e.face===o&&R(e,m,_))||F(m,_,o,l(e.build(x(m)/s).sweep),{near:1,...u,sink:.012-(u.above??0)-C(d,r,i)*a})},y=t.over/v(t.along,o),b=i.tone(o,1,0,!1,t.along/s,y);if(o>0&&y>p[0]&&y<p[1])return;let w=Math.round(12+a*44);for(let e of a>.2?[0,1,2]:[0,1])for(let t=0;t<w;t++){let n=(t+r.range(-.4,.4)+e*.5)/w*Math.PI*2,[i,o]=[Math.cos(n),Math.sin(n)],s=.93+e*.15+r.range(-.04,.07),c=Math.atan2(o/m*h+i/f*g,i/f*h-o/m*g),l=r.gauss()*.13,d=e=>{let t=Math.atan2(Math.sin(c-e),Math.cos(c-e)),n=c-Math.PI/2*(t<0?-1:1),[r,i]=[.35+Math.abs(Math.sin(t)),.25+Math.max(0,Math.cos(t))];return Math.atan2(r*Math.sin(n)+i*Math.sin(e)+.36*Math.sin(c),r*Math.cos(n)+i*Math.cos(e)+.36*Math.cos(c))+l},p=a*r.range(.46,.8)*(.85+e*.3)+.05*u;_(i*f*s,o*m*s,d,{length:p,half:p*r.range(.09,.15),frayed:r.range(.5,1),tone:E(b*S(.78,1.02,e/2)+r.gauss()*.08),shape:.15,lift:r.range(.03,.14),shows:-.1,open:.78+.09*e})}if(G(t,b),a<.2)return;let D=Math.round(8+a*12);for(let e=0;e<D;e++){let n=-1.02+1.75*(e+r.range(-.3,.3))/D,c=-m*(.96+.26*Math.sqrt(Math.max(0,1-n*n))+r.range(-.04,.1)),u=l+r.range(.06,.32)+.2*n,d=a*r.range(.7,1.05);_(n,c,e=>S(u,e,.25),{length:d,half:d*r.range(.11,.15),frayed:r.range(.35,.8),tone:E(i.tone(o,.35,0,!1,t.along/s,y)+r.gauss()*.05),shape:.2,lift:r.range(.05,.15),shows:-.1,open:.96,above:.012})}}function G(t,n){let{size:i,face:a,tilt:o}=t,{long:l,high:d}=T(t),f=e.build(t.along/s).sweep;for(let p of[0,1]){let m=Math.round((3+i*9)*(1+p*.3));for(let h=0;h<m;h++){let g=f+((h+.5+r.range(-.3,.3))/m-.5)*2.5,_=i*(1/Math.hypot(Math.cos(g-o)/l,Math.sin(g-o)/d)*(1.04+.05*r.next())+.02)+p*r.range(.12,.2)*u,[y,b]=[t.along+Math.cos(g)*_,t.over+Math.sin(g)*_],C=v(x(y),a);if(b<.02||b>C*.92||!c&&(y<0||y>s))continue;let w=e.build(x(y)/s).sweep+(g-f)*.16+r.gauss()*.06,T=u*S(.72,1.05,Math.min(1,b/C))*r.range(.85,1.1),D=T*r.range(.14,.165),O=I(y,b,a,w,T,D);O<.45||F(y,b,a,w,{near:.6,length:T*O,half:D*Math.sqrt(O),frayed:r.range(.3,.8),tone:E(n*1.12+r.gauss()*.05),shape:.22,lift:r.range(.07,.13),shows:.12,open:.92,sink:.012-p*.012})}}}}var re=class{closed;side;around;across;laid;constructor(e,t,n,r){this.closed=n,this.around=Math.max(1,Math.round(e/(.06*Math.max(Math.min(1,r*1.4),r)))),this.side=e/this.around,this.across=Math.ceil(t/this.side),this.laid=new Uint8Array(this.around*this.across)}index(e,t){let n=Math.floor(e/this.side);this.closed&&(n=k(n,this.around));let r=Math.floor(t/this.side);return n<0||n>=this.around||r<0||r>=this.across?-1:n*this.across+r}lay(e,t,n,r,i){let[a,o]=[Math.cos(n),Math.sin(n)],s=this.side*.7,c=i*.62;for(let n=r*.15;n<r*.8;n+=s)for(let r=-c;r<=c;r+=Math.min(s,c)){let i=this.index(e+n*a-r*o,t+n*o+r*a);i>=0&&(this.laid[i]=1)}}at(e,t){let n=this.index(e,t);return n<0||this.laid[n]===1}bare(){let e=[];return this.laid.forEach((t,n)=>{t||e.push([(Math.floor(n/this.across)+.5)*this.side,(n%this.across+.5)*this.side])}),e}};function X(e,t,n){let r=Math.max(6,Math.round(t/(.62*n))),i=Array.from({length:r*24},()=>e.range(-1,1));return(e,a)=>{let o=k(e,t)/t*r,s=a/(.4*n)+960,[c,l]=[Math.floor(o),Math.floor(s)],[u,d]=[w(0,1,o-c),w(0,1,s-l)],f=(e,t)=>i[(c+e)%r*24+(l+t)%24];return S(S(f(0,0),f(1,0),u),S(f(0,1),f(1,1),u),d)}}var ie=[{parts:9,within:4},{parts:6,within:9},{parts:4,within:1/0}],ae=class t{limbs;making;group=new e;bones;eyes;pieces=[];time={value:0};stir={value:1};bases=new Map;cuts;looks=null;count=0;constructor(e,t){this.limbs=e,this.making=t,this.bones=new G(e.length,t.stations),this.cuts=t.cuts??ie,this.eyes=e.flatMap(({eyes:e},t)=>e.map(e=>({limb:t,eye:e})))}static async grow(e,n,r){let i=new t(e,n),a=n.parts??1,o=[],s=performance.now();for(let[t,{strip:n,eyes:i,dress:c}]of e.entries())o.push(ne(n,t,i,r.fork(`limb ${t}`),c,a)),performance.now()-s>14&&(await x(4),s=performance.now());return i.dress(o,a),i}dress(e,t){let{day:n,feather:r,macro:i,colours:o,sketch:s={every:2,parts:2},near:l=[.6,.018],torched:u=!1,fine:d=!1,closed:_=0,drawn:b=!1,own:{pieces:x={},uniforms:S={}}={}}={...this.making},C=e=>({value:new g(...e)}),w={...n.uniforms,...S,tBones:{value:this.bones.texture},tMacro:{value:i},uTime:this.time,uNear:{value:new c(...l)},uDark:C(o.dark),uPale:C(o.pale),uWhite:C(o.white),uStain:C(o.stain??o.white),uTip:C(o.tip??[1,1,1]),uLid:C(o.lid),uLidPale:C(o.lidPale),uDeep:{value:o.deep??1},uHalo:{value:o.halo??0},uSoft:{value:o.soft??.22},uGrain:{value:o.grain??1},uCombed:{value:o.combed??0}},T=e=>new m({glslVersion:p,vertexShader:M(I,x),fragmentShader:F,side:2,alphaToCoverage:!0,defines:{...e,...u?{TORCHED:1}:{},...d?{FINE:1}:{},...d&&_>0?{CLOSED:1}:{}},uniforms:{...u?y:{},...w,uStir:this.stir,uDrawn:{value:+!!b},...d&&_>0?{uClosed:{value:_}}:{},tFeather:{value:r},uShaft:C(o.shaft),uThrough:{value:o.through},uFringe:{value:o.fringe??.12}}}),E=this.making.pieces.flatMap(e=>Array.from({length:t},(t,n)=>({limbs:e,part:n}))),D=E.map(({limbs:[t,n],part:r})=>e.slice(t,t+n).map(e=>e[r])),O=new Float32Array(D.flat().reduce((e,t)=>e+t.length,0)),k=new a(O,J.floats,1),A=T({}),j=this.cuts.some(({long:e})=>e!==void 0),N=0;if(E.forEach(({limbs:e,part:n},r)=>{let i=N,a=0,o=[];for(let e of D[r])for(let t=0;t<e.length;t+=J.floats){a=Math.max(a,Math.abs(e[t+2])+e[t+J.lie+2]);let n=e.slice(t,t+J.floats);j&&n[J.look+3]>=.85?o.push(...n):(O.set(n,N),N+=J.floats)}let s=N;if(O.set(o,N),(N+=o.length)===i)return;let c=new f;this.pieces.push({sphere:c,limbs:e,from:n/t,to:(n+1)/t,reach:a,cuts:this.cuts.map(({parts:e,long:t=e,round:n})=>[[e,i,s],[t,s,N]].filter(([,e,t])=>t>e).map(([e,t,r])=>{let i=new h(this.cut(e,!1,n,k,t/J.floats,(r-t)/J.floats),A);return i.geometry.boundingSphere=c,i.layers.set(1),this.group.add(i),i}))})}),this.count=O.length/J.floats,s.every>0){let e=oe(O,J.floats,s.every),t=new h(this.cut(s.parts,s.parts<3,void 0,new a(e,J.floats,1),0,e.length/J.floats),T({SKETCH:1}));t.layers.set(2),t.frustumCulled=!1,this.group.add(t)}let P=new h(se(this.limbs,this.making.stations),new m({glslVersion:p,vertexShader:M(R,x),fragmentShader:L,uniforms:w,side:0}));P.frustumCulled=!1,this.group.add(P),this.eyes.length>0&&this.group.add(this.openEyes({...w,uIris:C(o.iris),uBead:C(o.bead),uCloud:{value:o.cloud},uDown:C(o.down),uDownPale:C(o.downPale),uShrinks:{value:o.shrinks??0},uGlint:{value:o.glint??1},uLids:C(o.lids??[0,0,0]),uBall:{value:new v(...o.ball??[.38,.36,.366],o.irisSize??1.06)}})),this.group.traverse(e=>e.matrixAutoUpdate=!1)}cut(e,t,r,a,o,s){let c=`${e}${t?`.`:``} ${r}`,l=this.bases.get(c);l||this.bases.set(c,l=O(e,t,r));let u=new i;u.setIndex(l.getIndex());for(let e of[`position`,`barb`])u.setAttribute(e,l.getAttribute(e));let d=o*J.floats;for(let[e,t]of[[`iRoot`,J.root],[`iLie`,J.lie],[`iLook`,J.look],[`iBend`,J.bend],[`iLight`,J.light]])u.setAttribute(e,new n(a,4,d+t));return u.instanceCount=s,u}openEyes(e){let t=new i,n=ce(14,7);t.setIndex(n.getIndex()),t.setAttribute(`position`,n.getAttribute(`position`));let[a,o,s]=[[],[],[]],c=V(),l=this.limbs.map(({strip:e})=>new U(e));for(let{limb:e,eye:t}of this.eyes){let{strip:n,dress:r}=this.limbs[e],i=t.along/n.length;H(n.build(i),t.face,l[e].around(t.face,i,t.over),c),a.push(e+(t.face>0?0:.5),i,c.across*n.lead,c.out),o.push(c.tilt*n.lead,n.lead>0?t.tilt:Math.PI-t.tilt,t.size,t.round),s.push(t.seed,.4+.65*r.tone(t.face,1,0,!1,i,t.over/l[e].wide(t.face,i)),t.lit??1,t.iris??1)}let u=new r(new Float32Array(this.eyes.length*4),4);u.setUsage(_),this.looks=u,t.setAttribute(`iPlace`,new r(new Float32Array(a),4)),t.setAttribute(`iTurn`,new r(new Float32Array(o),4)),t.setAttribute(`iSelf`,new r(new Float32Array(s),4)),t.setAttribute(`iLook`,u),t.instanceCount=this.eyes.length;let{pieces:d}=this.making.own??{},f=new h(t,new m({glslVersion:p,vertexShader:M(P,d),fragmentShader:M(N,d),uniforms:e,side:0,alphaToCoverage:!0}));return f.frustumCulled=!1,this.making.eyesMirrored||f.layers.set(1),f}follow(e,t,n,r){let{bones:i,cuts:a}=this;this.time.value=e,this.stir.value=1+.8*t,i.send();for(let{cuts:e,sphere:t,limbs:[r,o],from:s,to:c,reach:l}of this.pieces){let u=i.stations-1;Z.set(1/0,1/0,1/0),Q.set(-1/0,-1/0,-1/0);let d=0;for(let e=r;e<r+o;e++)for(let t=Math.floor(s*u);t<=Math.ceil(c*u);t++)i.middle(e,t,$),Z.min($),Q.max($),d=Math.max(d,i.size(e,t));t.center.copy(Z).add(Q).multiplyScalar(.5),t.radius=t.center.distanceTo(Q)+l*d;let f=t.distanceToPoint(n.position),p=d>0?a.findIndex(({within:e})=>f<e):-1;e.forEach((e,t)=>e.forEach(e=>e.visible=t===p))}this.eyes.forEach(({limb:n,eye:i},a)=>{let{open:o,aside:s,above:c,pupil:l}=D(i,e,r(n,i),t);this.looks?.setXYZW(a,o,s,c,l)}),this.looks&&(this.looks.needsUpdate=!0)}get featherCount(){return this.count}dispose(){this.group.traverse(e=>{e instanceof h&&(e.geometry.dispose(),e.material.dispose())});for(let e of this.bases.values())e.dispose();this.bones.dispose()}},[Z,Q,$]=[new g,new g,new g];function oe(e,t,n){let r=Math.ceil(e.length/t/n),i=new Float32Array(r*t);for(let a=0;a<r;a++)i.set(e.subarray(a*n*t,(a*n+1)*t),a*t);return i}function se(e,t){let n=[];for(let e of[1,.88,.66,.42,.2])n.push({face:-1,around:e});for(let e of[0,.2,.42,.66,.88,1])n.push({face:1,around:e});let[r,i,a]=[[],[],[]],o=V();e.forEach(({strip:e,dress:{bald:s=[2,2],shaded:c=1}},l)=>{let u=typeof c==`number`?()=>c:c,d=Math.max((t-1)*2,Math.round(e.length/.35)),f=r.length/4;for(let t=0;t<=d;t++){let a=t/d,c=e.build(a);for(let{face:t,around:d}of n){H(c,t,d,o);let n=Math.min(.03,c.chord*.02)*d*(1-d)*4;r.push(l+(t>0?0:.5),a,(o.across-Math.sin(o.tilt)*n)*e.lead,o.out-Math.cos(o.tilt)*n);let f=t>0&&d>s[0]-.12&&d<s[1]+.12;i.push(o.tilt*e.lead,f?2+.92*u(d*d):t>0?.62:.5,t*d*1.7,a*e.length+l*3.7)}}let p=n.length;for(let t=0;t<d;t++)for(let n=0;n<p-1;n++){let r=f+t*p+n,[i,o,s]=[r+1,r+p+1,r+p];e.lead>0?a.push(r,i,o,r,o,s):a.push(r,o,i,r,s,o)}});let s=new l;return s.setAttribute(`position`,new d(new Float32Array(r.length/4*3),3)),s.setAttribute(`spot`,new d(new Float32Array(r),4)),s.setAttribute(`fold`,new d(new Float32Array(i),4)),s.setIndex(a),s}function ce(e,t){let n=[0,0,0],r=[];for(let r=1;r<=t;r++){let i=Math.sqrt(r/t)*.45+r/t*.55;for(let t=0;t<e;t++){let r=t/e*Math.PI*2;n.push(Math.cos(r)*i,Math.sin(r)*i,0)}}for(let t=0;t<e;t++)r.push(0,1+t,1+(t+1)%e);for(let n=1;n<t;n++)for(let t=0;t<e;t++){let i=(t+1)%e,[a,o]=[1+(n-1)*e+t,1+(n-1)*e+i],[s,c]=[a+e,o+e];r.push(a,s,c,a,c,o)}let i=new l;return i.setAttribute(`position`,new d(new Float32Array(n),3)),i.setIndex(r),i}export{V as a,M as c,ee as i,A as l,z as n,H as o,U as r,F as s,ae as t};