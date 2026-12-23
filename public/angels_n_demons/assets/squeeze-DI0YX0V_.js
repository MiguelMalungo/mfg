import{$t as e,B as t,Ht as n,Sn as r,Z as i,_ as a,ft as o,k as s,nn as c,pn as l,s as u,w as d,yn as f,z as p}from"./three.core-CX-HbF2M.js";import{n as m,t as h}from"./ease-WNsE76jG.js";import{t as g}from"./quad.vert-DwOObcSm.js";import{n as _,t as v}from"./quad-0J2MwVou.js";var y=`// Four by four dots become one block of sixteen bytes that the graphics chip can read by itself.
// There are two ways to write one. Colours, with a fourth number or without: the two ends of a line, and
// for each dot how far along it lies (ASTC 4x4). Two numbers that have nothing to do with each other: for
// each of them a middle, and steps up and down from there (EAC RG11). Which bit goes where is written in
// the Khronos Data Format Specification 1.4, "ETC2 Compressed Texture Image Formats" and "ASTC".
//
// Single numbers only, no vectors, one declaration a line: blocks.test.ts reads this file as JavaScript.

float red[16];      // the dots, row after row, 0..255
float green[16];
float blue[16];
float rest[16];     // a fourth number
float counts[16];   // how much it matters that this one is right
float level[16];    // or one number of each dot, 0..2047, column after column
uint block[4];      // what is written, 32 bits at a time

// The eight values that such a number can have in this block. By name: the chip is slow with lists.
float shade0;
float shade1;
float shade2;
float shade3;
float shade4;
float shade5;
float shade6;
float shade7;

// Sixteen sets of steps: four down, four up.
const int STEPS[128] = int[128](
  -3, -6, -9, -15, 2, 5, 8, 14,
  -3, -7, -10, -13, 2, 6, 9, 12,
  -2, -5, -8, -13, 1, 4, 7, 12,
  -2, -4, -6, -13, 1, 3, 5, 12,
  -3, -6, -8, -12, 2, 5, 7, 11,
  -3, -7, -9, -11, 2, 6, 8, 10,
  -4, -7, -8, -11, 3, 6, 7, 10,
  -3, -5, -8, -11, 2, 4, 7, 10,
  -2, -6, -8, -10, 1, 5, 7, 9,
  -2, -5, -8, -10, 1, 4, 7, 9,
  -2, -4, -8, -10, 1, 3, 7, 9,
  -2, -5, -7, -10, 1, 4, 6, 9,
  -3, -4, -7, -10, 2, 3, 6, 9,
  -1, -2, -3, -10, 0, 1, 2, 9,
  -4, -6, -8, -9, 3, 5, 7, 8,
  -3, -5, -7, -9, 2, 4, 6, 8
);

float shade(int set, int which, float base, float times) {
  return clamp(base * 8.0 + 4.0 + float(STEPS[set * 8 + which]) * (times > 0.0 ? times * 8.0 : 1.0), 0.0, 2047.0);
}

// How wrong the dots would be. None at all and all of it have to stay exactly that.
float missed(int set, float base, float times) {
  shade0 = shade(set, 0, base, times);
  shade1 = shade(set, 1, base, times);
  shade2 = shade(set, 2, base, times);
  shade3 = shade(set, 3, base, times);
  shade4 = shade(set, 4, base, times);
  shade5 = shade(set, 5, base, times);
  shade6 = shade(set, 6, base, times);
  shade7 = shade(set, 7, base, times);
  float sum = 0.0;
  for (int i = 0; i < 16; i++) {
    float x = level[i];
    float down = min(min(abs(x - shade0), abs(x - shade1)), min(abs(x - shade2), abs(x - shade3)));
    float up = min(min(abs(x - shade4), abs(x - shade5)), min(abs(x - shade6), abs(x - shade7)));
    float off = min(down, up);
    sum += off * off * (x < 1.0 || x > 2046.0 ? 16.0 : 1.0);
  }
  return sum;
}

// These formats have their highest byte first, and the chip its lowest.
uint turned(uint x) {
  return ((x >> 24) & 255u) | ((x >> 8) & 65280u) | ((x & 65280u) << 8) | (x << 24);
}

// One number of each dot, in half a block: 0 the first half, 2 the second.
void writeNumber(int half_) {
  float low = 2047.0;
  float high = 0.0;
  for (int i = 0; i < 16; i++) {
    low = min(low, level[i]);
    high = max(high, level[i]);
  }
  // If all are alike, the set with the smallest steps will do.
  int set = 13;
  float base = min(floor(low / 8.0), 255.0);
  float times = 0.0;
  if (high - low >= 1.0) {
    float best = 1.0e12;
    for (int s = 0; s < 16; s++) {
      float down = float(STEPS[s * 8 + 3]);
      float up = float(STEPS[s * 8 + 7]);
      float fits = floor((high - low) / (up - down) / 8.0);
      for (int k = 0; k < 2; k++) {
        float t = min(fits + float(k), 15.0);
        float stride = t > 0.0 ? t * 8.0 : 1.0;
        float b = clamp(floor(((low + high - (up + down) * stride) * 0.5 - 4.0) / 8.0 + 0.5), 0.0, 255.0);
        float wrong = missed(s, b, t);
        if (wrong < best) {
          best = wrong;
          set = s;
          base = b;
          times = t;
        }
      }
    }
    // Perhaps a middle that is a little higher or lower suits the dots better.
    float middle = base;
    for (int k = -2; k <= 2; k++) {
      float b = clamp(middle + float(k), 0.0, 255.0);
      float wrong = missed(set, b, times);
      if (wrong < best) {
        best = wrong;
        base = b;
      }
    }
  }
  uint first = (uint(base) << 24) | (uint(times) << 20) | (uint(set) << 16);
  uint second = 0u;
  for (int i = 0; i < 16; i++) {
    float off = 4096.0;
    uint which = 0u;
    for (int j = 0; j < 8; j++) {
      float to = abs(level[i] - shade(set, j, base, times));
      if (to < off) {
        off = to;
        which = uint(j);
      }
    }
    // Three bits each, the first dot in the highest ones; the sixth lies across the middle.
    int bit = 45 - 3 * i;
    if (bit > 30) first |= which << (bit - 32);
    if (bit == 30) first |= which >> 2;
    if (bit <= 30) second |= which << bit;
  }
  block[half_] = turned(first);
  block[half_ + 1] = turned(second);
}

// The nearest value that an end of the line can have. Of every four one is missing.
float written(float x) {
  float y = clamp(x > 127.5 ? 255.0 - x : x, 0.0, 126.0);
  float n = floor(y + 0.5);
  if (n - 4.0 * floor(n / 4.0) > 2.5) n += y > n ? 1.0 : -1.0;
  return x > 127.5 ? 255.0 - n : n;
}

// Such a value is written as a number from 0 to 2 …
uint third(float x) {
  float n = x > 127.5 ? 255.0 - x : x;
  return uint(n - 4.0 * floor(n / 4.0));
}

// … and six bits.
uint six(float x) {
  return x > 127.5 ? uint(floor((255.0 - x) / 4.0)) * 2u + 1u : uint(floor(x / 4.0)) * 2u;
}

// Five numbers from 0 to 2 in eight bits.
uint five(uint a, uint b, uint c, uint d, uint e) {
  uint low = c == 2u ? (b == 2u ? 12u | a : (b << 4) | (a << 2) | 3u) : (c << 4) | (b << 2) | a;
  if (d == 2u && e == 2u) return ((low >> 2) << 5) | 28u | (low & 3u);
  if (e == 2u) return (d << 7) | 96u | low;
  return (e << 7) | (d << 5) | low;
}

// How far along the line one of the places is, if \`last\` is the number of the last one.
float along(float place, float last) {
  if (last < 7.5) return (9.0 * place + (place > 3.5 ? 1.0 : 0.0)) / 64.0;
  return (4.0 * place + floor(place / 4.0) + (place > 7.5 ? 1.0 : 0.0)) / 64.0;
}

// The fourth number may be further off than a colour: nobody sees it by itself.
const float LESS = 0.5;

// The two ends of the line that comes nearest to all the dots.
float R0;
float G0;
float B0;
float A0;
float R1;
float G1;
float B1;
float A1;

void findLine(float last) {
  float all = 0.0;
  float mr = 0.0;
  float mg = 0.0;
  float mb = 0.0;
  float ma = 0.0;
  for (int i = 0; i < 16; i++) {
    all += counts[i];
    mr += counts[i] * red[i];
    mg += counts[i] * green[i];
    mb += counts[i] * blue[i];
    ma += counts[i] * rest[i];
  }
  mr /= all;
  mg /= all;
  mb /= all;
  ma /= all;

  // The direction in which they are spread out most.
  float rr = 0.0;
  float rg = 0.0;
  float rb = 0.0;
  float ra = 0.0;
  float gg = 0.0;
  float gb = 0.0;
  float ga = 0.0;
  float bb = 0.0;
  float ba = 0.0;
  float aa = 0.0;
  for (int i = 0; i < 16; i++) {
    float r = red[i] - mr;
    float g = green[i] - mg;
    float b = blue[i] - mb;
    float a = rest[i] - ma;
    rr += counts[i] * r * r;
    rg += counts[i] * r * g;
    rb += counts[i] * r * b;
    ra += counts[i] * r * a;
    gg += counts[i] * g * g;
    gb += counts[i] * g * b;
    ga += counts[i] * g * a;
    bb += counts[i] * b * b;
    ba += counts[i] * b * a;
    aa += counts[i] * a * a;
  }
  float x = rr;
  float y = rg;
  float z = rb;
  float w = ra;
  float widest = max(max(rr, gg), max(bb, aa));
  if (aa == widest) {
    x = ra;
    y = ga;
    z = ba;
    w = aa;
  }
  if (bb == widest) {
    x = rb;
    y = gb;
    z = bb;
    w = ba;
  }
  if (gg == widest) {
    x = rg;
    y = gg;
    z = gb;
    w = ga;
  }
  for (int k = 0; k < 6; k++) {
    float r = rr * x + rg * y + rb * z + ra * w;
    float g = rg * x + gg * y + gb * z + ga * w;
    float b = rb * x + gb * y + bb * z + ba * w;
    float a = ra * x + ga * y + ba * z + aa * w;
    float most = max(max(max(abs(r), abs(g)), max(abs(b), abs(a))), 1.0e-9);
    x = r / most;
    y = g / most;
    z = b / most;
    w = a / most;
  }

  // From one end of them to the other.
  float size = max(x * x + y * y + z * z + w * w, 1.0e-9);
  float from = 0.0;
  float to = 0.0;
  for (int i = 0; i < 16; i++) {
    float t = ((red[i] - mr) * x + (green[i] - mg) * y + (blue[i] - mb) * z + (rest[i] - ma) * w) / size;
    from = min(from, t);
    to = max(to, t);
  }
  float r0 = mr + x * from;
  float g0 = mg + y * from;
  float b0 = mb + z * from;
  float a0 = ma + w * from;
  float r1 = mr + x * to;
  float g1 = mg + y * to;
  float b1 = mb + z * to;
  float a1 = ma + w * to;

  float best = 1.0e12;
  for (int k = 0; k < 3; k++) {
    r0 = written(r0);
    g0 = written(g0);
    b0 = written(b0);
    a0 = written(a0 / LESS) * LESS;
    r1 = written(r1);
    g1 = written(g1);
    b1 = written(b1);
    a1 = written(a1 / LESS) * LESS;
    // The darker end comes first; the other way round would mean something else.
    if (r0 + g0 + b0 > r1 + g1 + b1) {
      float r = r0;
      float g = g0;
      float b = b0;
      float a = a0;
      r0 = r1;
      g0 = g1;
      b0 = b1;
      a0 = a1;
      r1 = r;
      g1 = g;
      b1 = b;
      a1 = a;
    }
    float dr = r1 - r0;
    float dg = g1 - g0;
    float db = b1 - b0;
    float da = a1 - a0;
    float far = max(dr * dr + dg * dg + db * db + da * da, 1.0e-9);
    float wrong = 0.0;
    float ss = 0.0;
    float st = 0.0;
    float tt = 0.0;
    float sr = 0.0;
    float sg = 0.0;
    float sb = 0.0;
    float sa = 0.0;
    float tr = 0.0;
    float tg = 0.0;
    float tb = 0.0;
    float ta = 0.0;
    for (int i = 0; i < 16; i++) {
      float place = clamp(((red[i] - r0) * dr + (green[i] - g0) * dg + (blue[i] - b0) * db + (rest[i] - a0) * da) / far, 0.0, 1.0);
      float t = along(floor(place * last + 0.5), last);
      float s = 1.0 - t;
      float r = red[i] - r0 - dr * t;
      float g = green[i] - g0 - dg * t;
      float b = blue[i] - b0 - db * t;
      float a = rest[i] - a0 - da * t;
      wrong += counts[i] * (r * r + g * g + b * b + a * a);
      ss += counts[i] * s * s;
      st += counts[i] * s * t;
      tt += counts[i] * t * t;
      sr += counts[i] * s * red[i];
      sg += counts[i] * s * green[i];
      sb += counts[i] * s * blue[i];
      sa += counts[i] * s * rest[i];
      tr += counts[i] * t * red[i];
      tg += counts[i] * t * green[i];
      tb += counts[i] * t * blue[i];
      ta += counts[i] * t * rest[i];
    }
    if (wrong < best) {
      best = wrong;
      R0 = r0;
      G0 = g0;
      B0 = b0;
      A0 = a0;
      R1 = r1;
      G1 = g1;
      B1 = b1;
      A1 = a1;
    }
    // With the dots at these places, the ends would better be here.
    float by = ss * tt - st * st;
    if (by < 1.0e-5 * all * all) break;
    r0 = (sr * tt - tr * st) / by;
    g0 = (sg * tt - tg * st) / by;
    b0 = (sb * tt - tb * st) / by;
    a0 = (sa * tt - ta * st) / by;
    r1 = (tr * ss - sr * st) / by;
    g1 = (tg * ss - sg * st) / by;
    b1 = (tb * ss - sb * st) / by;
    a1 = (ta * ss - sa * st) / by;
  }
}

// The place on the line that is nearest to a dot, its lowest bit first as the format has it: \`bits\` of them.
uint placeOf(int i, int bits) {
  float dr = R1 - R0;
  float dg = G1 - G0;
  float db = B1 - B0;
  float da = A1 - A0;
  float far = max(dr * dr + dg * dg + db * db + da * da, 1.0e-9);
  float place = clamp(((red[i] - R0) * dr + (green[i] - G0) * dg + (blue[i] - B0) * db + (rest[i] - A0) * da) / far, 0.0, 1.0);
  uint n = uint(floor(place * (bits > 3 ? 15.0 : 7.0) + 0.5));
  if (bits > 3) return ((n & 1u) << 3) | ((n & 2u) << 1) | ((n & 4u) >> 1) | ((n & 8u) >> 3);
  return ((n & 1u) << 2) | (n & 2u) | ((n & 4u) >> 2);
}

// Red, green and blue: sixteen places along the line.
void writeColors() {
  for (int i = 0; i < 16; i++) rest[i] = 0.0;
  findLine(15.0);
  // What kind of block it is, and the ends.
  uint t = five(third(R0), third(R1), third(G0), third(G1), third(B0));
  block[0] = 66114u | (six(R0) << 17) | ((t & 3u) << 23) | (six(R1) << 25) | ((t & 4u) << 29);
  block[1] = ((t >> 3) & 1u) | (six(G0) << 1) | (((t >> 4) & 1u) << 7) | (six(G1) << 8) | (((t >> 5) & 3u) << 14)
    | (six(B0) << 16) | (((t >> 7) & 1u) << 22) | (six(B1) << 23) | (third(B1) << 29);
  // The places, from the far end of the block and back to front.
  block[2] = 0u;
  block[3] = 0u;
  for (int i = 0; i < 16; i++) {
    if (i < 8) block[3] |= placeOf(i, 4) << (28 - 4 * i);
    else block[2] |= placeOf(i, 4) << (60 - 4 * i);
  }
}

// Four numbers: only eight places, because the ends need more room.
void writeFour() {
  for (int i = 0; i < 16; i++) rest[i] *= LESS;
  findLine(7.0);
  uint t = five(third(R0), third(R1), third(G0), third(G1), third(B0));
  uint u = five(third(B1), third(A0 / LESS), third(A1 / LESS), 0u, 0u);
  block[0] = 98387u | (six(R0) << 17) | ((t & 3u) << 23) | (six(R1) << 25) | ((t & 4u) << 29);
  block[1] = ((t >> 3) & 1u) | (six(G0) << 1) | (((t >> 4) & 1u) << 7) | (six(G1) << 8) | (((t >> 5) & 3u) << 14)
    | (six(B0) << 16) | (((t >> 7) & 1u) << 22) | (six(B1) << 23) | ((u & 3u) << 29) | (six(A0 / LESS) << 31);
  block[2] = (six(A0 / LESS) >> 1) | (((u >> 2) & 3u) << 5) | (six(A1 / LESS) << 7) | (((u >> 4) & 1u) << 13);
  block[3] = 0u;
  for (int i = 0; i < 16; i++) {
    int bit = 125 - 3 * i;
    uint back = placeOf(i, 3);
    if (bit >= 96) block[3] |= back << (bit - 96);
    if (bit == 95) block[3] |= back >> 1;
    if (bit <= 95) block[2] |= back << (bit - 64);
  }
}
`,b=`// Every pixel that this draws is a block: sixteen dots of a picture (blocks.glsl comes before this).
uniform sampler2D tFrom;
uniform int uSize;        // 0 the whole picture, 1 the same at half the size, and so on
layout(location = 0) out uvec4 outBlock;

// Colours are kept as they were painted, and the chip may hand them over as amounts of light.
float painted(float x) {
#ifdef LIGHT
  x = x <= 0.0031308 ? 12.92 * x : 1.055 * pow(x, 1.0 / 2.4) - 0.055;
#endif
  return floor(x * 255.0 + 0.5);
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy) * 4;
  ivec2 last = textureSize(tFrom, uSize) - 1;
#if HOLDS > 2
  for (int i = 0; i < 16; i++) {
    vec4 dot_ = texelFetch(tFrom, min(at + ivec2(i & 3, i >> 2), last), uSize);
    red[i] = painted(dot_.r);
    green[i] = painted(dot_.g);
    blue[i] = painted(dot_.b);
    rest[i] = floor(dot_.a * 255.0 + 0.5);
    // What is clear is not seen, but the dots next to it are mixed with it.
    counts[i] = HOLDS == 3 ? dot_.a + 1.0 / 64.0 : 1.0;
  }
#if HOLDS == 3
  writeColors();
#else
  writeFour();
#endif
#else
  for (int i = 0; i < 16; i++) level[i] = texelFetch(tFrom, min(at + ivec2(i >> 2, i & 3), last), uSize).r * 2047.0;
  writeNumber(0);
  for (int i = 0; i < 16; i++) level[i] = texelFetch(tFrom, min(at + ivec2(i >> 2, i & 3), last), uSize).g * 2047.0;
  writeNumber(2);
#endif
  outBlock = uvec4(block[0], block[1], block[2], block[3]);
}
`,x=4e4,S={colors:.4,two:1,four:.4};function C(e,t,n,r=!0){let i=[],a=0;do{let[n,r]=[Math.ceil(e/4),Math.ceil(t/4)],o=n*r*16;i.push({wide:e,tall:t,across:n,down:r,from:a,bytes:o}),a+=o,[e,t]=[Math.max(1,e>>1),Math.max(1,t>>1)]}while(r&&(n===`two`?Math.min(e,t)>=16:Math.max(e,t)>=4));return i}var w=e=>e>32?32+Math.ceil(e/32):32-Math.clz32(e-1),T=({across:e,down:t},n,[r])=>w(Math.ceil(r.across/2**n))!==w(e)||w(Math.ceil(r.down/2**n))!==w(t),E=typeof location<`u`&&new URLSearchParams(location.search).get(`chip`)===`plain`,D=null,O=Promise.resolve();async function k(e,...t){if(await A(e)){for(let n of t)O=O.then(()=>H(e,n)).catch(e=>console.warn(`A picture stays as large as it was:`,e));return O}}var A=e=>D??=E?Promise.resolve(!1):G(e).then(()=>!0,e=>(console.warn(`Pictures stay as large as they are:`,e),!1)),j=(e,t,n)=>new c({glslVersion:s,vertexShader:g,fragmentShader:e,defines:t,depthTest:!1,depthWrite:!1,blending:0,uniforms:Object.fromEntries(Object.entries(n).map(([e,t])=>[e,{value:t}]))});async function M(e,t){let n=new u;for(let r of t)await e.compileAsync(v(r),n)}var N=new Map;function P(e,t){let n=`${e}/${t}`,r=N.get(n);if(!r){let i={HOLDS:{two:2,colors:3,four:4}[e],...t?{LIGHT:1}:{}};N.set(n,r=j(`${y}
${b}`,i,{tFrom:null,uSize:0}))}return r}var[F,I]=[128,12],L={colors:new f(1,1,1,0),two:new f(1,1,0,0),four:new f(1,1,1,1)},R=j(`// Are blocks still the picture they were made from? One row for every size of it, and in each row the
// same spots twice: as they were painted, and as the chip finds them in the blocks (squeeze.ts).
in vec2 vUv;
uniform sampler2D tFrom;
uniform sampler2D tBlocks;
uniform float uLast;       // the smallest size that there is in blocks: 0 the whole picture, 1 half of it, and so on
uniform vec4 uKept;        // 1 for every number that the blocks were to keep
uniform float uLight;      // 1: the chip hands the colours over as amounts of light
layout(location = 0) out vec4 outColor;

void main() {
  ivec2 at = ivec2(vUv * vec2(SPOTS * 2, SIZES));
  // All over the picture, and somewhere else in every size of it.
  vec2 uv = fract(float(at.x % SPOTS + at.y * SPOTS) * vec2(0.7548777, 0.5698403));
  float size = min(float(at.y), uLast);
  vec4 was = textureLod(tFrom, uv, size);
  vec4 spot = at.x < SPOTS ? was : textureLod(tBlocks, uv, size);
  spot.rgb = mix(spot.rgb, sqrt(spot.rgb), uLight);
  // Where the fourth number is not kept, it says how much the others matter.
  outColor = spot * uKept * mix(was.a, 1.0, uKept.a);
}
`,{SPOTS:F,SIZES:I},{tFrom:null,tBlocks:null,uLast:0,uKept:L.four,uLight:0});function z(e,t,n=F){let r=n*4,i=0;for(let n=0;n<e.length;n+=r*2){let[a,o]=[0,0];for(let t=n;t<n+r;t++)a+=e[t],o+=Math.abs(e[t]-e[t+r]);if(o>a*t+r)return!1;i+=a}return i>0}var B=new WeakSet,V=(e,t)=>e.properties.get(t);async function H(t,[n,...a],s=.25){let c=t.getContext(),u=0,d=a.flatMap((e,r)=>{let i=n.textures[r],a=V(t,i).__webglTexture;if(!e||!a||B.has(a))return[];let o=C(n.width,n.height,e,i.generateMipmaps),s=u;return u=o.reduce((e,t)=>e+t.bytes,s),[{texture:i,holds:e,was:a,sizes:o,from:s}]});if(d.length===0)return;let f=c.createBuffer();c.bindBuffer(c.PIXEL_PACK_BUFFER,f),c.bufferData(c.PIXEL_PACK_BUFFER,u,c.STREAM_COPY),c.bindBuffer(c.PIXEL_PACK_BUFFER,null);let[{across:p,down:g}]=d[0].sizes,v=new r(p,g,{format:o,type:l,internalFormat:`RGBA32UI`,minFilter:i,magFilter:i,depthBuffer:!1});v.scissorTest=!0;let y=0,b=()=>d.every(({texture:e,was:n})=>V(t,e).__webglTexture===n);for(let{texture:n,holds:r,sizes:i,from:a}of d){let o=P(r,n.colorSpace===e);for(let[e,s]of i.entries()){let i=Math.max(1,Math.floor(x/S[r]/s.across));for(let a=0;a<s.down&&b();a+=i){let l=Math.min(i,s.down-a),u=l*s.across*S[r];y+u>x&&(t.setRenderTarget(null),c.flush(),await h(),y=0),y+=u,o.uniforms.tFrom.value=n,o.uniforms.uSize.value=e,v.scissor.set(0,a,s.across,l),_(t,o,v)}c.bindBuffer(c.PIXEL_PACK_BUFFER,f),c.readPixels(0,0,s.across,s.down,c.RGBA_INTEGER,c.UNSIGNED_INT,a+s.from),c.bindBuffer(c.PIXEL_PACK_BUFFER,null)}o.uniforms.tFrom.value=null}t.setRenderTarget(null),await m(t),v.dispose();let w=new Map(b()?d.map(e=>[e.texture,W(t,e,f)]):[]);if(c.deleteBuffer(f),w.size===0)return;let T=await U(t,d,w).then(e=>d.filter((t,n)=>!z(e[n],s)),()=>d),E=T.length===0;if(!E||!b()){for(let e of w.values())c.deleteTexture(e);if(!E)throw Error(`${T.map(({holds:e,sizes:[{wide:t,tall:n}]})=>`${e}, ${t} × ${n}`).join(`; `)}: its blocks do not look like it`);return}let D=n.textures.map(e=>{let n=w.get(e),{__webglTexture:r}=V(t,e);return n?(B.add(n),n):(V(t,e).__webglTexture=void 0,r)});n.dispose();for(let[e,r]of n.textures.entries())V(t,r).__webglTexture=D[e];let O=()=>{n.removeEventListener(`dispose`,O);for(let[e,r]of n.textures.entries())c.deleteTexture(D[e]??null),t.properties.remove(r)};n.addEventListener(`dispose`,O)}async function U(e,t,n){let[i,a]=[F*2,I],o=new r(i,a,{depthBuffer:!1}),{uniforms:s}=R,c=t.map(({texture:t,holds:r,sizes:c})=>(s.tFrom.value=t,s.tBlocks.value=new d(n.get(t)),s.uLast.value=c.length-1,s.uKept.value=L[r],s.uLight.value=+(t.colorSpace===`srgb`),_(e,R,o),e.readRenderTargetPixelsAsync(o,0,0,i,a,new Uint8Array(i*a*4))));return e.setRenderTarget(null),s.tFrom.value=s.tBlocks.value=null,o.dispose(),Promise.all(c)}function W(e,{texture:t,holds:n,sizes:r,from:i},a){let o=e.getContext(),s=o.getExtension(`WEBGL_compressed_texture_astc`),c=o.getExtension(`WEBGL_compressed_texture_etc`),l=n===`two`?c.COMPRESSED_RG11_EAC:t.colorSpace===`srgb`?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR,u=o.createTexture();e.state.bindTexture(o.TEXTURE_2D,u),o.texStorage2D(o.TEXTURE_2D,r.length,l,r[0].wide,r[0].tall),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,t.wrapS===1e3?o.REPEAT:o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,t.wrapT===1e3?o.REPEAT:o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,r.length>1?o.LINEAR_MIPMAP_LINEAR:o.LINEAR);let d=o.getExtension(`EXT_texture_filter_anisotropic`);d&&o.texParameterf(o.TEXTURE_2D,d.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,e.capabilities.getMaxAnisotropy()));for(let[e,t]of r.entries()){let{wide:n,tall:s,bytes:c}=t;if(T(t,e,r)){let r=new Uint8Array(c);o.bindBuffer(o.COPY_READ_BUFFER,a),o.getBufferSubData(o.COPY_READ_BUFFER,i+t.from,r),o.bindBuffer(o.COPY_READ_BUFFER,null),o.compressedTexSubImage2D(o.TEXTURE_2D,e,0,0,n,s,l,r)}else o.bindBuffer(o.PIXEL_UNPACK_BUFFER,a),o.compressedTexSubImage2D(o.TEXTURE_2D,e,0,0,n,s,l,c,i+t.from),o.bindBuffer(o.PIXEL_UNPACK_BUFFER,null)}return e.state.unbindTexture(),u}async function G(i){let o=i.getContext();if(!o.getExtension(`WEBGL_compressed_texture_astc`)||!o.getExtension(`WEBGL_compressed_texture_etc`))throw Error(`this chip knows no such blocks`);let s=new a(new Uint8Array(Array.from({length:1024},(e,t)=>{let n=t%32+Math.floor(t/32);return[40+3*n,240-3*n,90+n,255]}).flat()),32,32);s.needsUpdate=!0;let c=j(`in vec2 vUv;
uniform sampler2D tFrom;
layout(location = 0) out vec4 outColor;
void main() { outColor = texture(tFrom, vUv); }`,{},{tFrom:s});await M(i,[c,R,P(`colors`,!0),P(`two`,!1),P(`four`,!1)]);let l={depthBuffer:!1,generateMipmaps:!0,minFilter:t,magFilter:p},u=[{colorSpace:e},{format:n},{}].map(e=>new r(32,32,{...l,...e}));for(let e of u)_(i,c,e);i.setRenderTarget(null);try{for(let[e,t]of[`colors`,`two`,`four`].entries())await H(i,[u[e],t],.03)}finally{for(let e of[...u,s,c])e.dispose()}}export{k as n,M as t};