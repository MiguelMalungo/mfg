import * as THREE from 'three';

/*
 * The petals on the lake: the flower in its middle, and the lamps round it. A petal is a thin boat of flesh with a
 * light on one side of it. It is bent here, in the vertex shader: it leaves its foot at one angle and goes on
 * bending toward its tip, so a flower opens as flowers do, and nothing has to be moved from outside but one number
 * (`open`). What is seen of it:
 *  - the side that looks at the light is lit plainly, most of all low down, and by the other petals round it;
 *  - from outside only what has come through is seen: little where the flesh is thick (its foot, its ribs), more
 *    toward the edges, where it is thin;
 *  - the petals inside its own ring throw their shapes on it, softly (`before`).
 *
 * A petal's own places: vPet.x from edge to edge (-1..1), vPet.y from foot to tip (0..1), vPet.z which face (1 the
 * outside, -1 the one toward the light; 0: one sheet, and it is asked of the triangle).
 */

/** The sheet every petal is bent from. shells: 2 with a thickness (seen close by), 1 without. */
const sheet = (nu, nv, shells) => {
  const pos = [], idx = [];
  for (const side of shells === 2 ? [1, -1] : [0]) {
    const base = pos.length / 3;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        pos.push(Math.sin(((i / nu) * 2 - 1) * Math.PI * 0.5), 1 - Math.pow(1 - j / nv, 1.3), side); // (closer together toward the edges and the tip)
        if (i < nu && j < nv) {
          const a = base + j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1;
          if (side >= 0) idx.push(a, b, c, c, b, d);
          else idx.push(a, c, b, c, d, b);
        }
      }
  }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  return geo;
};

/**
 * One draw for all petals of all flowers of one kind.
 * rings: [{ n, s (length), half (half its width, in lengths), r and y (where its foot stands), shut, open: [angle at
 * the foot, bend up to the tip], both from upright, cup, flick (its tip turned out) }]; owners: how many flowers.
 * Returns { mesh, at, lit, uniforms }: at[i] = (x, y, z, size), lit[i] = (its light's strength, cold, open, height of
 * the light over at[i].y). With close: [nu, nv] also closeTo(i): flower i is bent from that finer sheet (-1: none is).
 */
export const lakePetals = ({ rings, owners = 1, nu = 12, nv = 20, shells = 1, reach, dew = 0, skin, look, r, close = null }) => {
  const R = rings.length, foot = [], size = [];
  for (let o = 0; o < owners; o++)
    rings.forEach((L, k) => {
      for (let i = 0; i < L.n; i++) {
        foot.push((i / L.n) * Math.PI * 2 + (L.off || 0) + (r() - 0.5) * 0.09, r(), k, o);
        size.push(L.s * (0.94 + 0.12 * r()), L.half * (0.93 + 0.14 * r()), (r() - 0.5) * 2, r());
      }
    });
  const geo = sheet(nu, nv, shells);
  geo.setAttribute('aFoot', new THREE.InstancedBufferAttribute(new Float32Array(foot), 4));
  geo.setAttribute('aSize', new THREE.InstancedBufferAttribute(new Float32Array(size), 4));
  geo.instanceCount = foot.length / 4;
  const at = Array.from({ length: owners }, () => new THREE.Vector4(0, 0, 0, 1)), lit = Array.from({ length: owners }, () => new THREE.Vector4(0, 0, 0, 0));
  const U = {
    lpAt: { value: at },
    lpLit: { value: lit },
    lpFoot: { value: rings.map((L) => new THREE.Vector4(L.r, L.y, L.cup ?? 1.6, L.flick ?? 0.05)) },
    lpTurn: { value: rings.map((L) => new THREE.Vector4(L.shut[0], L.shut[1], L.open[0], L.open[1])) },
    lpBody: { value: rings.map((L) => new THREE.Vector4(L.n, L.off || 0, L.s, L.half)) },
    lpAge: { value: 9 }, // seconds since a beat went out from the light
    lpBeat: { value: 0 }, // and how strong it was
    lpUnder: { value: 0 }, // the rings' light on the water, that reaches the petals from below
    lpTime: { value: 0 }, // (it moves as the water does)
    lpSkip: { value: -1 }, // the flower that is drawn from the finer sheet instead
  };
  const m = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.42, metalness: 0, side: shells === 2 ? THREE.FrontSide : THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    const put = (k, from, to) => {
      if (!sh[k].includes(from)) throw new Error('lake petal: not in the shader: ' + from);
      sh[k] = sh[k].replace(from, () => to);
    };
    const shared = /* glsl */ `
      uniform vec4 lpAt[${owners}]; uniform vec4 lpLit[${owners}]; uniform vec4 lpFoot[${R}]; uniform vec4 lpTurn[${R}]; uniform vec4 lpBody[${R}];
      varying vec3 vPet; varying vec3 vPW; varying vec4 vWho;
      // half its width: drawn in at the foot, widest a little under the middle, a long point
      float lpHalf(float t) { return mix(0.3, 1.0, smoothstep(-0.02, 0.46, t)) * pow(max(1.0 - pow(clamp(t, 0.0, 1.0), 2.7), 0.0), 0.78); }
      // its middle line, an arc: how far out and how high at t
      vec2 lpLine(float a, float k, float t) { k = abs(k) < 0.01 ? 0.01 : k; return vec2(cos(a) - cos(a + k * t), sin(a + k * t) - sin(a)) / k; }`;
    put('vertexShader', '#include <common>', `#include <common>
      attribute vec4 aFoot; attribute vec4 aSize; uniform float lpSkip; ${shared}
      vec3 lpPoint(float u, float t) {
        int k = int(aFoot.z + 0.5), o = int(aFoot.w + 0.5);
        vec4 F = lpFoot[k], T = lpTurn[k];
        // (they do not all open at once)
        float open = smoothstep(0.0, 1.0, clamp(lpLit[o].z * 1.2 - 0.2 * aSize.w, 0.0, 1.0));
        float a = mix(T.x, T.z, open) + (aFoot.y - 0.5) * 0.13, b = mix(T.y, T.w, open) + aSize.z * 0.09, th = a + b * t;
        vec2 line = lpLine(a, b, t);
        vec2 n = vec2(cos(th), -sin(th)); // outward from its middle line (out, up)
        float X = u * aSize.y * lpHalf(t), au = abs(u), ph = aFoot.y * 40.0;
        // the boat: its edges stand up toward the light, and wave a little; a groove runs down the middle
        float z = -X * X * F.z * (1.1 - 0.5 * t) + F.w * pow(t, 5.0) - 0.012 * exp(-u * u * 34.0) * (1.0 - t)
          + au * au * au * smoothstep(0.15, 0.6, t) * (1.0 - 0.6 * t) * (0.017 * sin(t * 9.0 + ph + step(0.0, u) * 2.3) + 0.007 * sin(t * 21.0 + ph * 1.7 + step(0.0, u) * 4.0))
          + 0.009 * sin(u * 6.0 + ph) * smoothstep(0.1, 0.5, t) * (1.0 - t);
        float twist = aSize.z * 0.16 * t + 0.1; // (one edge over its neighbour, the other under the next)
        float side = X * cos(twist) - z * sin(twist) + aSize.z * 0.035 * t * t, off = z * cos(twist) + X * sin(twist);
        return vec3(F.x + (line.x + n.x * off) * aSize.x, F.y + (line.y + n.y * off) * aSize.x, side * aSize.x);
      }
      vec3 lpTurned(vec3 q) { float s = sin(aFoot.x), c = cos(aFoot.x); return vec3(s * q.x + c * q.z, q.y, c * q.x - s * q.z); }`);
    put('vertexShader', '#include <beginnormal_vertex>', `
      vec3 lpP; vec3 objectNormal;
      {
        float u = position.x, t = position.y, tn = min(t, 0.965);
        vec3 p = lpPoint(u, t), du = lpPoint(min(u + 0.06, 1.0), tn) - lpPoint(max(u - 0.06, -1.0), tn), dt = lpPoint(u, tn + 0.03) - lpPoint(u, tn - 0.03);
        vec3 n = lpTurned(normalize(cross(dt, du)));
        int o = int(aFoot.w + 0.5);
        float flesh = position.z * aSize.x * (0.0035 + 0.02 * pow(1.0 - t, 1.5)) * sqrt(max(1.0 - u * u, 0.0));
        lpP = lpAt[o].xyz + (lpTurned(p) + n * flesh) * lpAt[o].w;
        // (toward the edge its two faces turn to meet)
        float round1 = pow(abs(u), 12.0) * sign(u);
        objectNormal = normalize(n * (position.z < 0.0 ? -1.0 : 1.0) + lpTurned(vec3(0.0, 0.0, 1.0)) * round1 * abs(position.z));
      }`);
    put('vertexShader', '#include <begin_vertex>', 'vec3 transformed = lpP;');
    put('vertexShader', '#include <project_vertex>', `#include <project_vertex>
      vPet = position; vWho = vec4(aFoot.y, aFoot.z, aFoot.w, aSize.x); vPW = (modelMatrix * vec4(lpP, 1.0)).xyz;
      if (abs(aFoot.w - lpSkip) < 0.5) gl_Position = vec4(0.0, 0.0, 2.0, 1.0); // (all in one point: nothing is drawn)`);

    put('fragmentShader', '#include <common>', `#include <common>
      ${shared} uniform float lpAge; uniform float lpBeat; uniform float lpUnder; uniform float lpTime; uniform mat4 modelMatrix;
      float peH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float peN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(peH(i), peH(i + vec2(1, 0)), f.x), mix(peH(i + vec2(0, 1)), peH(i + vec2(1, 1)), f.x), f.y); }
      // a vein at every whole number of x: soft, each as strong as its own luck, gone where it is finer than a pixel
      float peV(float x, float w, float s) {
        float a = fwidth(x), d = abs(fract(x + 0.5) - 0.5) / (w + a * 0.7);
        return exp(-d * d) * (0.25 + 0.75 * peH(vec2(floor(x + 0.5), s))) * clamp(1.7 - a * 4.6, 0.0, 1.0);
      }
      float peFace = 1.0, peVein = 0.0, peBlot = 0.0, peDew = 0.0; vec2 peDewN = vec2(0.0);
      // Is a petal of ring k between the light and here? q: from the foot of the light's axis; h: the light's height.
      float before(vec3 q, float h, int k, float open) {
        vec4 F = lpFoot[k], T = lpTurn[k], B = lpBody[k];
        // (that ring's petals taken as straight, from the foot to three quarters of their length)
        vec2 c = lpLine(mix(T.x, T.z, open), mix(T.y, T.w, open), 0.75) / 0.75 * B.z;
        float rho = max(length(q.xz), 0.01), e = (q.y - h) / rho, den = c.y - c.x * e;
        if (den < 0.01) return 0.0;
        float t = (h + e * F.x - F.y) / den;
        if (t > 1.1) return 0.0;
        t = max(t, 0.0);
        float wide = atan(lpHalf(t) * B.w * B.z / (F.x + t * c.x)), part = 6.2831853 / B.x, at = atan(q.x, q.z) - B.y;
        float off = abs(mod(at + part * 0.5, part) - part * 0.5);
        return (1.0 - smoothstep(wide * 0.75, wide * 1.2, off)) * (1.0 - smoothstep(0.6, 1.1, t));
      }`);
    put('fragmentShader', '#include <color_fragment>', `#include <color_fragment>
      {
        float u = vPet.x, t = clamp(vPet.y, 0.0, 1.0), s = vWho.x * 31.0;
        peFace = abs(vPet.z) > 0.5 ? sign(vPet.z) : (gl_FrontFacing ? 1.0 : -1.0);
        peBlot = peN(vec2(u * 2.6 - s, t * 5.0 + s)) * 0.65 + peN(vec2(u * 8.0 + s, t * 15.0)) * 0.35;
        float mid = smoothstep(0.03, 0.3, t) * (1.0 - smoothstep(0.88, 1.0, t)), wob = peN(vec2(u * 2.0 + s, t * 3.0)) - 0.5;
        peVein = 0.5 * peV(u * 6.0 + wob * 0.5, 0.13, s) * mid + 0.4 * mid * peV(u * 15.0 + wob * 1.3 + 0.5, 0.15, s + 3.0) + 0.3 * mid * peV(u * 37.0 + wob * 3.0 + peBlot, 0.18, s + 7.0) + 0.3 * mid * peV(u * 88.0 + wob * 6.0 + t * 9.0 * u, 0.2, s + 11.0);
        peVein *= 0.3 + 0.8 * peN(vec2(u * 3.0 + 5.0, t * 5.0 + s));
        ${look.colour}
        ${dew ? `// dew: beads that lie on it, few, small and larger
        for (int k = 0; k < 2; k++) {
          float n = k == 0 ? ${(dew * 11).toFixed(2)} : ${(dew * 24).toFixed(2)};
          vec2 g = vec2(u * lpHalf(t) * 0.32, t) * n * vWho.w + s + float(k) * 5.0, i = floor(g), f = fract(g) - 0.5;
          float h = peH(i + 0.5);
          if (h > 0.84) {
            f -= (vec2(peH(i + 3.1), peH(i + 7.7)) - 0.5) * 0.5;
            float R = 0.08 + 0.14 * fract(h * 37.0), d = length(f) / R, a = fwidth(g.y) / R;
            float in1 = (1.0 - smoothstep(1.0 - a, 1.0 + a, d)) * clamp(1.4 - a * 1.4, 0.0, 1.0);
            peDew = max(peDew, in1);
            peDewN += in1 * f / R;
          }
        }` : ''}
      }`);
    put('fragmentShader', '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor * (0.8 + 0.4 * peBlot), 0.08, peDew);');
    put('fragmentShader', '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        // the ribs stand out of the back and are pressed into the face
        float h = (peVein * 0.8 + 0.5 * peBlot) * peFace * ${look.relief};
        vec3 X = dFdx(-vViewPosition), Y = dFdy(-vViewPosition), r1 = cross(Y, normal), r2 = cross(normal, X);
        float det = dot(X, r1), flat1 = smoothstep(0.03, 0.3, abs(dot(normal, normalize(vViewPosition)))); // (seen edge on, the ribs would only glitter)
        normal = normalize(max(abs(det), 1e-12) * normal - sign(det) * flat1 * (dFdx(h) * r1 + dFdy(h) * r2));
        ${dew ? 'normal = normalize(normal + (viewMatrix * vec4(peDewN.x, 0.0, 0.0, 0.0)).xyz * 0.6 + vec3(0.0, peDewN.y * 0.6, 0.0));' : ''}
      }`);
    // (the lamps of the world reach it softly: it is lit from within)
    put('fragmentShader', '#include <aomap_fragment>', `#include <aomap_fragment>\n reflectedLight.directDiffuse *= ${look.world}; reflectedLight.directSpecular *= ${look.sheen} * smoothstep(0.03, 0.35, abs(dot(nonPerturbedNormal, geometryViewDir))) * (1.0 - smoothstep(0.84, 0.97, abs(vPet.x))); // (none on its lip: thinner than a pixel, it would glint in dots)`);
    put('fragmentShader', '#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        int o = int(vWho.z + 0.5), ring = int(vWho.y + 0.5);
        vec4 A = lpAt[o], S = lpLit[o];
        float u = vPet.x, t = clamp(vPet.y, 0.0, 1.0), au = abs(u), open = smoothstep(0.0, 1.0, clamp(S.z * 1.2 - 0.1, 0.0, 1.0));
        vec3 q = (vPW - (modelMatrix * vec4(A.xyz, 1.0)).xyz) / max(A.w, 0.01), toL = vec3(0.0, S.w, 0.0) - q; // (as if its flower had size 1)
        float d = length(toL), age = lpAge - d * 0.06;
        vec3 L = toL / max(d, 1e-3), Nw = inverseTransformDirection(normal, viewMatrix), Ns = inverseTransformDirection(nonPerturbedNormal, viewMatrix), Vw = normalize(cameraPosition - vPW);
        float power = S.x + lpBeat * step(0.0, age) * exp(-max(age, 0.0) * 4.5) * smoothstep(0.0, 0.12, age);
        float I = power / (1.0 + d * d * ${reach.toFixed(3)}), c = dot(Nw, L);
        // the petals of the rings inside its own, and their shapes on it
        float shade = 0.0;
        if (ring > 0) shade = before(q, S.w, ring - 1, open);
        if (ring > 1) shade = 1.0 - (1.0 - shade) * (1.0 - 0.7 * before(q, S.w, ring - 2, open));
        vec3 veil = mix(vec3(1.0), ${look.veil}, shade);
        // its flesh: thick at the foot and along the ribs, thin at the edges and the tip
        float thick = (0.28 + 0.9 * pow(1.0 - t, 1.4)) * (1.0 - 0.72 * smoothstep(0.35, 1.0, au)) * (1.0 - 0.45 * smoothstep(0.7, 1.0, t)) * (0.8 + 0.4 * peBlot) + 0.3 * peVein + 0.18 * exp(-u * u * 60.0) * (1.0 - t);
        ${look.light}
        vec3 lpCold = mix(vec3(1.0), vec3(0.42, 0.95, 1.9), S.y);
        totalEmissiveRadiance += (S.y > 0.01 ? mix(lit, vec3(dot(lit, vec3(0.3, 0.45, 0.25))), S.y) : lit) * lpCold;
      }`);
  };
  m.customProgramCacheKey = () => ['lake-petal', R, owners, dew, shells, look.name].join('-');
  const mesh = new THREE.Mesh(geo, m);
  mesh.frustumCulled = false;
  if (!close) return { mesh, at, lit, uniforms: U };

  // One stands an arm's length from a lamp, and there the outline of a coarse sheet has corners and its flesh folds.
  const P = foot.length / owners, geo1 = sheet(...close, shells), one = [foot, size].map(() => new THREE.InstancedBufferAttribute(new Float32Array(P), 4));
  geo1.setAttribute('aFoot', one[0]);
  geo1.setAttribute('aSize', one[1]);
  geo1.instanceCount = P / 4;
  const m1 = m.clone(); // (the same program: only what it leaves out differs)
  m1.customProgramCacheKey = m.customProgramCacheKey;
  m1.onBeforeCompile = (sh) => {
    m.onBeforeCompile(sh);
    sh.uniforms.lpSkip = { value: -1 };
  };
  const near = new THREE.Mesh(geo1, m1);
  near.frustumCulled = near.visible = false;
  mesh.add(near);
  const closeTo = (o) => {
    if (o === U.lpSkip.value) return;
    U.lpSkip.value = o;
    near.visible = o >= 0;
    if (o < 0) return;
    [foot, size].forEach((all, i) => {
      one[i].array.set(all.slice(o * P, (o + 1) * P));
      one[i].needsUpdate = true;
    });
  };
  return { mesh, at, lit, uniforms: U, closeTo };
};

/** The great flower on the lake: apricot flesh, dark against the light it holds. */
export const FLOWER_LOOK = {
  name: 'flower',
  relief: '0.013',
  world: '0.3',
  sheen: '0.5',
  veil: 'vec3(0.42, 0.31, 0.24)',
  colour: /* glsl */ `
        vec3 c = mix(vec3(0.95, 0.74, 0.55), vec3(0.93, 0.62, 0.46), smoothstep(0.3, 1.0, t));
        diffuseColor.rgb *= c * (1.0 - 0.2 * peVein) * (0.84 + 0.32 * peBlot);`,
  light: /* glsl */ `
        // the side that looks at the light: pale, blazing at its foot
        vec3 seen = diffuseColor.rgb * vec3(1.0, 0.74, 0.5) * (0.1 + smoothstep(-0.2, 0.9, c)) * 2.6;
        // from outside: what comes through. Where the sheet stands slantwise to the light, that has further to go in it
        float path = thick / (0.4 + 0.6 * max(-c, 0.0));
        vec3 through = mix(vec3(1.0, 0.6, 0.38), vec3(1.0, 0.5, 0.36), smoothstep(0.3, 1.0, t)) * 1.25 * exp(-vec3(1.6, 1.95, 2.2) * path) * mix(0.95, 0.24, smoothstep(0.02, 0.8, t));
        vec3 lit = mix(through, seen, smoothstep(-0.12, 0.3, c));
        // its lip, thin as paper: there its two faces are one (or the bright one would show in dots along the edge)
        float lip = max(smoothstep(peFace > 0.0 ? 0.95 : 0.88, 1.0, au) * smoothstep(0.0, 0.1, t), smoothstep(0.97, 1.0, t));
        lit = mix(lit, vec3(1.0, 0.6, 0.36) * mix(0.75, 0.3, t) * (0.6 + 0.8 * peBlot), lip);
        // a bead of water gathers the light on its far side
        lit = lit * (1.0 - 0.3 * peDew) + vec3(1.0, 0.8, 0.6) * 1.3 * peDew * pow(max(peDewN.y, 0.0), 2.0);
        lit *= veil * I;
        // the bloom on its skin, seen where it turns away from the eye
        lit += vec3(1.0, 0.6, 0.38) * pow(1.0 - clamp(abs(dot(Ns, Vw)), 0.0, 1.0), 3.0) * 0.05 * S.x * exp(-d * 0.22) * (0.5 + peBlot);
        // the other petals' light
        lit += diffuseColor.rgb * vec3(1.0, 0.56, 0.34) * 0.03 * S.x * exp(-d * 0.3);
        // and the rings', thrown up by the moving water: it plays over the undersides
        vec2 w = vPW.xz * 1.1 + vPW.y * vec2(0.9, 0.5);
        float play = max(1.0 - 2.6 * abs(peN(w + vec2(lpTime * 0.42, 3.0)) - peN(w * 1.27 + vec2(7.0, -lpTime * 0.37))), 0.0);
        lit += vec3(1.0, 0.56, 0.3) * lpUnder * max(-Ns.y * 0.8 + 0.3, 0.0) * exp(-max(q.y, 0.0) * 0.75) * (0.2 + 0.5 * play * play);
        diffuseColor.rgb *= 0.35;`,
};

/** The lamps: cream lilies, flushed at the tips. */
export const LAMP_LOOK = {
  name: 'lamp',
  relief: '0.0022',
  world: '0.55',
  sheen: '0.6',
  veil: 'vec3(0.42, 0.3, 0.23)',
  colour: /* glsl */ `
        vec3 c = mix(vec3(1.0, 0.86, 0.6), vec3(1.0, 0.93, 0.86), smoothstep(0.05, 0.4, t));
        c = mix(c, vec3(0.92, 0.5, 0.5), 0.8 * smoothstep(0.45, 1.05, t + 0.12 * abs(u)));
        diffuseColor.rgb *= c * (1.0 - 0.22 * peVein) * (0.86 + 0.28 * peBlot);`,
  light: /* glsl */ `
        vec3 seen = diffuseColor.rgb * vec3(1.0, 0.86, 0.68) * (0.08 + smoothstep(-0.25, 0.9, c)) * 2.05; // (the film makes it rosier and warmer than this)
        vec3 through = mix(vec3(1.0, 0.74, 0.55), vec3(1.0, 0.6, 0.54), smoothstep(0.3, 1.0, t)) * exp(-vec3(1.3, 1.55, 1.75) * thick / (0.45 + 0.55 * max(-c, 0.0))) * 1.05;
        vec3 lit = mix(through, seen, smoothstep(-0.15, 0.3, c)) * veil * I;
        lit += diffuseColor.rgb * vec3(1.0, 0.64, 0.42) * 0.07 * S.x;
        diffuseColor.rgb *= 0.45;`,
};
