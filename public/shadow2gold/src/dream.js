import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { board, doorLeaf, doorCase, moulding, wainscotBay } from './joinery.js';
import { candleFill, drown, SURFACE, FILL_N, wet } from './drown.js';
import { rng } from './textures.js';

/*
 * The rooms behind the letters (2026-12-23), in code like the rest of that pass. They are dreams of the same house, so
 * no water has been in them: old, kept, and never lived in.
 *
 * library    the secret room. The letter says it was furnished, and warm; in the dream Jung tells of (Memories, Dreams,
 *            Reflections, ch. 7) the unknown wing held a library of fat old folios with engravings he could not read. So:
 *            cases of books on both sides, a rug, a ladder, candles among the books, and one folio lying open.
 * moonHall   the corridor where something follows you. Albedo is the moon's work: tall windows on one side and one at
 *            the end, a bare tree moving outside, and the moon lying in patches on the floor. What comes, comes
 *            through them: lit, dark, lit, its face always above the light.
 *
 * The moon is worked out, not a lamp (a lamp costs on every pixel of the whole game): for each point, where the way back
 * to the moon passes the wall of windows, and whether there is glass there, a bar, or a branch five metres outside.
 */
const f = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(+v.toFixed(5)));

/* ── dry surfaces, for drown.js's machine ── */
const PLACE = `vec3 gN = normalize(cross(dFdx(vCfW), dFdy(vCfW))); bool endW = abs(gN.z) > 0.6;`;
Object.assign(SURFACE, {
  // the house's damask as it was: the pattern whole, the ground smoked darker toward the ceiling, the seams showing
  paper: /* glsl */ `
    ${PLACE}
    vec2 m = vec2(endW ? vCfW.x + 40.0 : vCfW.z + (vCfW.x > 0.0 ? 17.3 : 0.0), vCfW.y);
    vec4 k00 = texture2D(dwDetail, m / 6.1 + 0.41), k0 = texture2D(dwDetail, m.yx / 2.6 + 0.7), k1 = texture2D(dwDetail, m / 0.92), k2 = texture2D(dwDetail, m.yx / 0.21 + 0.37);
    vec4 dm = texture2D(dwDamask, m / vec2(0.53, 0.7155));
    float ph = dwLum(diffuseColor.rgb), fade = 0.5 + 0.7 * smoothstep(0.3, 0.7, k1.g);
    vec3 col = mix(diffuseColor.rgb, vec3(ph) * vec3(1.14, 0.96, 0.66), 0.75) * (0.62 + 0.55 * k1.g) * mix(vec3(1.0), vec3(2.05, 1.86, 1.44), dm.r * fade);
    float bl = 0.6 * k00.a + 0.4 * k0.a, ring = smoothstep(0.016, 0.0, abs(bl - 0.545)) * smoothstep(1.2, 2.6, vCfW.y);
    col *= (1.0 - 0.42 * ring) * (1.0 - 0.45 * smoothstep(1.7, 3.1, vCfW.y + 0.9 * (k0.a - 0.5))) * (0.72 + 0.5 * smoothstep(0.35, 0.65, k0.a));
    float seam = abs(fract(m.x / 0.53 + 0.5) - 0.5) * 0.53;
    col *= 1.0 - 0.5 * smoothstep(0.0022, 0.0006, seam);
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dwK);
    dwRough = mix(dwRough, 0.86 - 0.22 * dm.r, dwK);
    dwFlat = 0.55 * dwK;
    dwH = dwK * (0.0010 * dm.r + 0.0006 * k2.g + 0.0030 * k0.r + 0.0010 * smoothstep(0.010, 0.0, seam));
  `,
  // its ceiling: whitewash gone brown, fine cracks, a black breath over every candle
  dryceil: /* glsl */ `
    vec2 m = vCfW.zx;
    vec4 k00 = texture2D(dwDetail, m / 5.7 + 0.3), k0 = texture2D(dwDetail, m.yx / 2.1 + 0.1), k1 = texture2D(dwDetail, m / 0.95);
    float ph = dwLum(diffuseColor.rgb), bl = 0.6 * k00.a + 0.4 * k0.a, ring = smoothstep(0.018, 0.0, abs(bl - 0.50)) + 0.7 * smoothstep(0.012, 0.0, abs(bl - 0.545));
    float soot = 0.0;
    for (int i = 0; i < ${FILL_N}; i++) { if (i >= cfN) break; vec2 d = vCfW.xz - cfP[i].xz; soot += cfP[i].w * exp(-dot(d, d) * 5.0); }
    vec3 col = mix(diffuseColor.rgb, vec3(ph) * vec3(1.12, 0.97, 0.72), 0.8) * (0.62 + 0.6 * k1.g) * (1.0 - 0.42 * ring) * (1.0 - 0.6 * k0.b) * (1.0 - 0.6 * min(soot, 1.0));
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dwK);
    dwRough = mix(dwRough, 0.95, dwK); dwFlat = 0.7 * dwK;
    dwH = dwK * (0.0020 * k1.r - 0.0030 * k0.b);
  `,
  // the parquet, waxed once: grey with dust along the walls, a path rubbed down the middle. With DR_RUG a rug lies on it
  dryfloor: /* glsl */ `
    vec2 q = vCfW.xz - drO.xy, m = q + 31.0;
    vec4 k0 = texture2D(dwDetail, m / 1.9), k1 = texture2D(dwDetail, m / 0.71 + 0.3), k2 = texture2D(dwDetail, m.yx / 0.16 + 0.37);
    float ph = dwLum(diffuseColor.rgb), side = smoothstep(0.62, 0.10, min(drO.z - abs(q.x), drO.w - abs(q.y)) + 0.35 * (k1.a - 0.5));
    vec3 col = mix(diffuseColor.rgb, vec3(ph) * vec3(1.22, 0.95, 0.62), 0.55) * (0.55 + 0.8 * k1.g);
    col = mix(col, vec3(0.060, 0.052, 0.040) * (0.6 + 0.8 * k2.r), 0.62 * side);
    float rough = mix(0.34 + 0.26 * k0.a, 0.86, side);
    dwH = dwK * 0.0007 * k2.r; dwFlat = 0.25 * dwK;
    #ifdef DR_RUG
      vec2 r = q - drR.xy, e = drR.zw - abs(r) - 0.006 * (k2.a - 0.5);
      float on = dwCut(0.5 + min(e.x, e.y) * 90.0, 0.0), near = smoothstep(0.004, 0.0012, length(fwidth(r)));
      vec4 kn = texture2D(dwDetail, r * vec2(9.0, 27.0)), dye = texture2D(dwDetail, vec2(0.37, r.y * 0.23)); // the knots in their rows; and each batch of wool took the dye its own way
      float knot = 0.70 + 0.60 * kn.g, rib = 1.0 - 0.16 * near * (0.5 - 0.5 * sin(r.y * 1050.0));
      vec3 pile = texture2D(drRug, r / drR.zw * 0.5 + 0.5).rgb * knot * rib * (0.66 + 0.62 * dye.a) * (0.72 + 0.5 * k1.a);
      // worn to its strings where feet have gone, from the door to the table: the high knots go first
      float worn = smoothstep(0.50, 0.70, 0.40 * k0.a + 0.26 * k1.a + 0.34 * kn.a + 0.13 * smoothstep(0.75, 0.0, abs(r.x + 0.12 * sin(r.y * 1.7))) - 0.05);
      pile = mix(pile, vec3(0.128, 0.098, 0.060) * (0.55 + 0.9 * kn.r) * rib, 0.72 * worn);
      // the warp's ends, a hand long
      float fr = -e.y * step(0.0, e.x), str = smoothstep(0.30, 0.55, abs(fract((r.x + 0.010 * sin(fr * 60.0 + r.x * 90.0)) / 0.0125) - 0.5) + 0.18 * (k2.a - 0.5)) * step(0.0, e.x) * step(0.0005, fr) * smoothstep(0.075, 0.055, fr + 0.03 * k2.r);
      float shade = smoothstep(0.035, 0.0, max(-e.x, -e.y)) * (1.0 - on); // the dark line under its edge
      col = mix(mix(col * (1.0 - 0.75 * shade), vec3(0.120, 0.094, 0.060) * (0.6 + 0.7 * k2.g), str * (1.0 - on)), pile, on); rough = mix(rough, 0.97, max(on, str)); dwFlat = mix(dwFlat, 1.0, on);
      dwH = dwK * mix(dwH + 0.002 * str, 0.007 + 0.0011 * knot - 0.002 * worn, on);
    #endif
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dwK);
    dwRough = mix(dwRough, rough, dwK);
  `,
  // the library's walnut: the photograph's own grain, dark varnish, edges rubbed by hands, dust on what faces up
  walnut: /* glsl */ `
    vec2 m = vec2(vCfW.x + vCfW.z, vCfW.y);
    vec4 k0 = texture2D(dwDetail, m * vec2(1.25, 0.55) + 0.2), k1 = texture2D(dwDetail, m / 0.78), k2 = texture2D(dwDetail, m.yx / 0.17 + 0.37);
    float ph = dwLum(diffuseColor.rgb), up = smoothstep(0.7, 0.95, inverseTransformDirection(normalize(vNormal), viewMatrix).y * (gl_FrontFacing ? 1.0 : -1.0));
    vec3 col = vec3(0.060, 0.030, 0.0145) * (0.35 + 9.0 * ph) * (0.60 + 0.70 * k1.g) * (0.75 + 0.5 * k0.a);
    #ifndef FLAT_SHADED
      vec3 pX = dFdx(vViewPosition), pY = dFdy(vViewPosition), vN = normalize(vNormal);
      float bow = -(dot(dFdx(vN), pX) + dot(dFdy(vN), pY)) / max(dot(pX, pX) + dot(pY, pY), 1e-8);
      col = mix(col, vec3(0.150, 0.088, 0.044) * (0.6 + 0.6 * k2.g), smoothstep(10.0, 70.0, bow) * (0.25 + 0.6 * k1.a)) * (1.0 - 0.55 * smoothstep(-8.0, -60.0, bow));
    #endif
    float dust = up * (0.35 + 0.5 * k1.a);
    col = mix(col, vec3(0.085, 0.070, 0.050) * (0.7 + 0.5 * k2.r), dust);
    diffuseColor.rgb = mix(diffuseColor.rgb, col, dwK);
    dwRough = mix(dwRough, clamp(0.36 + 0.30 * k1.a + 0.5 * dust, 0.0, 1.0), dwK);
    dwFlat = 0.3 * dwK; dwH = dwK * 0.0005 * k2.g;
  `,
  // a book: raised bands and gilt lines on its back, a title piece, the head and the joints rubbed pale, dust on top
  book: /* glsl */ `
    float sd = vBr.x; vec2 sp = vBp.xy * vBs.xy;
    vec4 n1 = texture2D(dwDetail, sp.yx / 0.33 + sd * 7.31), n2 = texture2D(dwDetail, vec2(sp.x + vBp.z * vBs.z, sp.y) / 0.075 + sd * 3.17);
    float fb = 9.0, seg = 0.0, nb = floor(3.0 + 3.99 * fract(sd * 5.7)), back = smoothstep(0.35, 0.6, vBn.z);
    seg = vBp.y * (nb + 1.0); fb = seg > 0.5 && seg < nb + 0.5 ? abs(fract(seg + 0.5) - 0.5) / (nb + 1.0) * vBs.y : 9.0;
    float band = smoothstep(0.0062, 0.0030, fb) * back, aa = fwidth(fb) + 0.0003;
    float gilt = smoothstep(0.0006 + aa, 0.0004, abs(fb - 0.0098)) * step(0.35, fract(sd * 13.1)) * (0.25 + 1.1 * n2.a) * back;
    vec3 lea = diffuseColor.rgb * (0.50 + 0.75 * n1.a + 0.35 * (n2.g - 0.5));
    float comp = floor(seg), cy = (fract(seg) - 0.5) / (nb + 1.0) * vBs.y, half_ = 0.36 / (nb + 1.0) * vBs.y; // the title piece, second space from the top
    float ttl = step(comp, nb - 0.5) * step(nb - 1.5, comp) * step(abs(cy), half_) * step(abs(vBp.x), 0.42) * step(0.45, fract(sd * 3.3)) * back;
    lea = mix(lea, (fract(sd * 9.7) > 0.5 ? vec3(0.070, 0.018, 0.012) : vec3(0.016, 0.014, 0.012)) * (0.7 + 0.6 * n1.a), ttl);
    float row = abs(fract(cy / 0.0105) - 0.5), word = step(0.34, texture2D(dwDetail, vec2(vBp.x * 0.33 + sd, floor(cy / 0.0105) * 0.17 + sd * 2.0)).g);
    gilt = max(gilt, ttl * word * smoothstep(0.30, 0.16, row) * step(abs(vBp.x), 0.33) * smoothstep(0.004, 0.0015, aa) * 0.75);
    float rub = max(smoothstep(0.42, 0.50, abs(vBp.x)) * back, max(smoothstep(0.012, 0.0, sp.y), smoothstep(0.014, 0.0, vBs.y - sp.y))) * (0.3 + 0.9 * n2.a) + 0.55 * band * n2.a;
    lea = mix(lea, lea * 1.9 + vec3(0.030, 0.022, 0.012), min(rub, 1.0) * 0.8);
    float top = step(0.5, vBn.y), fore = step(0.5, -vBn.z), edge = step(0.0035, (0.5 - abs(vBp.x)) * vBs.x);
    vec3 leaf = vec3(0.185, 0.150, 0.098) * (0.45 + 0.35 * texture2D(dwDetail, vec2(vBp.x * vBs.x / 0.012, 0.3 + sd)).g + 0.4 * n1.a);
    lea = mix(lea, leaf * mix(1.0, 0.72, top), max(top, fore) * edge);
    lea = mix(lea, vec3(0.26, 0.165, 0.058), min(gilt, 1.0) * 0.85);
    lea *= mix(1.0, 0.16 + 0.84 * smoothstep(-0.01, 0.16, vBr.z - sp.y), step(0.0, vBr.z)); // deep under the next shelf it is dark
    diffuseColor.rgb = lea;
    dwRough = mix(0.62 + 0.25 * n1.a, 0.34, min(gilt, 1.0)); dwRough = mix(dwRough, 0.95, max(top, fore));
    dwFlat = 0.0; dwH = 0.0026 * band + 0.0007 * n2.r + 0.0006 * ttl;
  `,
});

/** A surface of these rooms: the house's own photographs, the light of the room's candles, and one of the kinds above. */
const dressed = (src, kind, fill, { key, color, spec = 0, soft = 0.35, highY = 3.1, ...opt } = {}) => {
  const m = src.clone();
  if (color) m.color = new THREE.Color(...color);
  candleFill(m, fill, { lowY: 0, highY, key: 'dream-' + key, soft, spec });
  return drown(m, kind, opt);
};
const emptyFill = () => ({ P: { value: Array.from({ length: FILL_N }, () => new THREE.Vector4()) }, N: { value: 0 }, base: [] });
const meshIn = (group, geo, mat, cast = false) => {
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  m.castShadow = cast;
  group.add(m);
  return m;
};
/** Skirting, rail and cornice along the two end walls (the side walls have theirs from the shell). */
const endMouldings = (group, mats, w, len, h, { far = ['skirting', 'chairRail', 'cornice'], near = ['skirting', 'cornice'] } = {}) => {
  for (const [s, kinds] of [[-1, far], [1, near]]) for (const k of kinds) {
    const m = meshIn(group, moulding(k, w), (k === 'cornice' && mats.cornice) || mats.wood);
    m.rotation.y = (s * Math.PI) / 2;
    m.position.set((s * w) / 2, k === 'skirting' ? 0 : k === 'chairRail' ? 1.0 : h, (s * len) / 2);
  }
};
const panels = (group, mat, list, bay, backs) => {
  for (const b of backs) meshIn(group, board(...b), mat); // (the wood behind the raised fields)
  const inst = new THREE.InstancedMesh(wainscotBay(bay, 1.0), mat, list.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  list.forEach(([x, z, ry], i) => inst.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0, z), q.setFromAxisAngle(up, ry), one)));
  inst.receiveShadow = true;
  inst.frustumCulled = false;
  group.add(inst);
};

/* ═════════════ the library ═════════════ */

/*
 * The rug, two and a quarter metres by three and a third: a quarter of it drawn (in millimetres, from its corner to its
 * middle) and turned over twice, as a weaver's pattern is. A guard of diamonds, a wide border on a wandering vine, a
 * second guard, and in the madder field a lobed medallion with its quarters again in the corners, all of it grown over.
 */
const rugTexture = (lite) => {
  const W = lite ? 256 : 512, H = W * 1.5, q = document.createElement('canvas'), x = q.getContext('2d'), R = rng(11), T = Math.PI * 2;
  q.width = W; q.height = H;
  x.scale(W / 1120, W / 1120);
  const C = { red: '#5b2017', deep: '#3f1510', ink: '#14161d', blue: '#233044', straw: '#957c4e', ivory: '#b3a078', rust: '#7c4325', moss: '#3b3f2c' };
  const rect = (a, b, c) => { x.fillStyle = c; x.fillRect(a, a, 1200, b - a); x.fillRect(a, a, b - a, 1800); };
  const line = (a, c, w = 4) => rect(a, a + w, c);
  const flower = (cx, cy, r, n, c1, c2, c3, turn = 0) => {
    for (const [k, c, w] of [[1.08, C.ink, 0.36], [1, c1, 0.30], [0.62, c2, 0.24]]) { x.fillStyle = c; for (let i = 0; i < n; i++) { const a = turn + (i / n) * T; x.beginPath(); x.ellipse(cx + Math.cos(a) * r * k * 0.56, cy + Math.sin(a) * r * k * 0.56, r * k * 0.46, r * w * (8 / n) ** 0.7, a, 0, T); x.fill(); } }
    x.fillStyle = C.ink; x.beginPath(); x.arc(cx, cy, r * 0.27, 0, T); x.fill(); x.fillStyle = c3; x.beginPath(); x.arc(cx, cy, r * 0.19, 0, T); x.fill();
  };
  const leaf = (px, py, a, l, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(px + Math.cos(a) * l * 0.6, py + Math.sin(a) * l * 0.6, l * 0.55, l * 0.19, a, 0, T); x.fill(); };
  /* a tendril: a curl drawn from outside in, leaves on it, a flower at its heart */
  const curl = (cx, cy, r, from, dir, stem, l1, l2, bloom) => {
    let px, py;
    x.strokeStyle = stem; x.lineWidth = 3.6; x.beginPath();
    const at = (t) => { const a = from + dir * t * 7.2, rr = r * (1 - 0.8 * t); return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, a + dir * 1.9]; };
    for (let i = 0; i <= 46; i++) { [px, py] = at(i / 46); x[i ? 'lineTo' : 'moveTo'](px, py); }
    x.stroke();
    for (let i = 1; i < 15; i++) { const [u, v, a] = at(i / 15); leaf(u, v, a + (i % 2 ? 0.75 : -0.75), 15 + 8 * R(), i % 3 ? l1 : l2); }
    bloom(cx, cy);
  };
  const small = (c1, c2) => (u, v) => flower(u, v, 24 + 6 * R(), 6, c1, c2, C.ivory, R());
  /* the field and what grows in it */
  x.fillStyle = C.red; x.fillRect(0, 0, 1200, 1800);
  for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const u = 352 + i * 158 + (j % 2) * 34, v = 356 + j * 160; curl(u, v, 86, R() * T, (i + j) % 2 ? 1 : -1, C.straw, C.moss, C.rust, small((i + j) % 3 ? C.ivory : C.blue, C.rust)); }
  /* a lobed figure: outlines, then a ground, then its own tendrils inside */
  const lobed = (cx, cy, rx, ry, n, rings) => { for (const [k, c] of rings) { x.fillStyle = c; x.beginPath(); for (let i = 0; i <= 480; i++) { const a = (i / 480) * T, l = k * (0.90 + 0.13 * Math.abs(Math.cos((a * n) / 2)) ** 0.7); x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rx * l, cy + Math.sin(a) * ry * l); } x.fill(); } };
  lobed(278, 278, 400, 500, 16, [[1, C.ink], [0.985, C.ivory], [0.955, C.rust], [0.90, C.ink], [0.885, C.blue]]);
  for (const [u, v] of [[372, 372], [500, 350], [370, 520], [490, 480]]) curl(u, v, 64, R() * T, u > v ? 1 : -1, C.straw, C.straw, C.moss, small(C.rust, C.ivory));
  lobed(1120, 1680, 520, 760, 16, [[1, C.ink], [0.985, C.ivory], [0.965, C.deep], [0.92, C.straw], [0.905, C.ink], [0.895, C.blue]]);
  for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * (Math.PI / 2); curl(1120 + Math.cos(a) * 385, 1680 + Math.sin(a) * 560, 66, a, i % 2 ? 1 : -1, C.straw, C.ivory, C.moss, small(i % 2 ? C.rust : C.ivory, C.red)); }
  lobed(1120, 1680, 290, 420, 8, [[1, C.ink], [0.98, C.straw], [0.94, C.rust], [0.88, C.ink], [0.86, C.deep]]);
  for (let i = 0; i < 5; i++) { const a = Math.PI + (i / 4) * (Math.PI / 2); curl(1120 + Math.cos(a) * 178, 1680 + Math.sin(a) * 262, 48, a, i % 2 ? 1 : -1, C.straw, C.ivory, C.moss, small(C.ivory, C.blue)); }
  flower(1120, 1680, 132, 12, C.ivory, C.rust, C.blue); flower(1120, 1680, 60, 8, C.straw, C.red, C.ivory);
  flower(1120, 850, 62, 8, C.ivory, C.rust, C.blue);
  /* the guards and the border over the field's edge */
  rect(0, 14, C.deep); rect(14, 52, C.ivory); line(52, C.ink); rect(56, 236, C.ink); line(236, C.straw); rect(240, 274, C.rust); line(274, C.ink); line(278, C.ivory, 3);
  for (let i = 0; i < 60; i++) for (const s of [0, 1]) { const d = 33 + i * 34; x.save(); x.translate(s ? 33 : d, s ? d : 33); x.rotate(Math.PI / 4); x.fillStyle = i % 2 ? C.red : C.blue; x.fillRect(-10, -10, 20, 20); x.fillStyle = C.ivory; x.fillRect(-3.5, -3.5, 7, 7); x.restore(); }
  for (let i = 0; i < 48; i++) for (const s of [0, 1]) { const d = 257 + i * 40; flower(s ? 257 : d, s ? d : 257, 13, 4, C.ivory, C.ink, C.red); }
  for (const s of [0, 1]) {
    const p = (d, o) => (s ? [146 + o, d] : [d, 146 + o]), way = (d) => 40 * Math.sin((d / 250) * T);
    x.strokeStyle = C.straw; x.lineWidth = 4.5; x.beginPath(); for (let d = 146; d < 1800; d += 6) x[d === 146 ? 'moveTo' : 'lineTo'](...p(d, way(d))); x.stroke();
    for (let d = 170; d < 1800; d += 21) { const [u, v] = p(d, way(d)), a = Math.atan2(40 * (T / 250) * Math.cos((d / 250) * T), 1), b = s ? Math.PI / 2 - a : a; leaf(u, v, b + (Math.round(d / 21) % 2 ? 0.9 : -0.9), 25, Math.round(d / 21) % 3 ? C.moss : C.rust); }
    for (let i = 0; i < 14; i++) { const d = 146 + 62.5 + i * 125, o = i % 2 ? 14 : -14, [u, v] = p(d, o); flower(u, v, 52, i % 2 ? 8 : 10, i % 2 ? C.red : C.ivory, i % 2 ? C.straw : C.blue, C.ivory, i); }
  }
  flower(146, 146, 66, 8, C.ivory, C.rust, C.blue);
  const o = document.createElement('canvas'), y = o.getContext('2d');
  o.width = W * 2; o.height = H * 2;
  for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { y.setTransform(sx, 0, 0, sy, sx < 0 ? W * 2 : 0, sy < 0 ? H * 2 : 0); y.drawImage(q, 0, 0); }
  const t = new THREE.CanvasTexture(o);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/* The open folio: print on the left leaf, on the right an engraving: a sealed glass between sun and moon, a serpent round it. */
const folioTexture = () => {
  const c = document.createElement('canvas'), x = c.getContext('2d'), R = rng(5);
  c.width = 1024; c.height = 720;
  x.fillStyle = '#b8a37a'; x.fillRect(0, 0, 1024, 720);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(92,62,26,${0.03 + 0.05 * R()})`; x.beginPath(); x.arc(R() * 1024, R() * 720, 4 + R() * 46, 0, 7); x.fill(); }
  x.strokeStyle = x.fillStyle = '#2a1c10'; x.lineCap = 'round';
  for (let j = 0; j < 27; j++) { let u = j < 6 ? 178 : 70; const v = 88 + j * 21; while (u < 448) { const w = 8 + R() * 34; x.lineWidth = 5; x.globalAlpha = 0.72; x.beginPath(); for (let s = 0; s < w; s += 4) { x.moveTo(u + s, v - 3 - R() * 5); x.lineTo(u + s, v + 3); } x.lineWidth = 1.7; x.stroke(); u += w + 8; } }
  x.globalAlpha = 1; x.fillRect(70, 74, 92, 116); x.fillStyle = '#b8a37a'; x.beginPath(); x.arc(116, 132, 34, 0, 7); x.arc(116, 132, 22, 0, 7, true); x.fill(); // the initial
  const cx = 772, cy = 392;
  x.lineWidth = 3; x.strokeRect(576, 66, 392, 588); x.lineWidth = 1.2; x.strokeRect(584, 74, 376, 572);
  for (let i = 0; i < 90; i++) { const v = 80 + i * 3.1; x.globalAlpha = 0.42 * (1 - i / 90); x.beginPath(); x.moveTo(588, v); x.lineTo(956, v); x.stroke(); } // the engraved sky
  x.globalAlpha = 1;
  const disc = (a, b, r) => { x.fillStyle = '#b8a37a'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.lineWidth = 2.4; x.stroke(); };
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 50 : 62; x.lineWidth = 2.6; x.beginPath(); x.moveTo(656 + Math.cos(a) * 34, 156 + Math.sin(a) * 34); x.lineTo(656 + Math.cos(a) * r, 156 + Math.sin(a) * r); x.stroke(); }
  disc(656, 156, 32); disc(884, 156, 36); x.fillStyle = '#2a1c10'; x.beginPath(); x.arc(884, 156, 35, -1.2, 1.9); x.arc(866, 150, 34, 1.5, -0.75, true); x.fill();
  x.lineWidth = 9; x.beginPath(); x.arc(cx, cy, 168, 0.32, Math.PI * 2 + 0.12); x.stroke(); x.lineWidth = 2; for (let i = 0; i < 96; i++) { const a = 0.34 + i * 0.0625; x.beginPath(); x.moveTo(cx + Math.cos(a) * 160, cy + Math.sin(a) * 160); x.lineTo(cx + Math.cos(a + 0.05) * 177, cy + Math.sin(a + 0.05) * 177); x.stroke(); }
  x.fillStyle = '#2a1c10'; x.beginPath(); x.ellipse(cx + 170, cy + 34, 12, 25, 0.25, 0, 7); x.fill();
  x.fillStyle = '#b8a37a'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 17, cy - 128); x.lineTo(cx - 17, cy - 52); x.arc(cx, cy + 24, 84, -1.78, Math.PI + 1.78 + Math.PI * 0, false); x.stroke(); x.beginPath(); x.moveTo(cx + 17, cy - 128); x.lineTo(cx + 17, cy - 54); x.stroke(); x.fillStyle = '#2a1c10'; x.fillRect(cx - 23, cy - 146, 46, 20);
  for (let i = 0; i < 26; i++) { const v = cy + 24 + i * 3.1, l = Math.sqrt(Math.max(0, 80 * 80 - (i * 3.1) ** 2)); x.lineWidth = 1.5; x.beginPath(); x.moveTo(cx - l, v); x.lineTo(cx + l, v); x.stroke(); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; x.lineWidth = i % 2 ? 2 : 4; x.beginPath(); x.moveTo(cx, cy - 6); x.lineTo(cx + Math.cos(a) * 30, cy - 6 + Math.sin(a) * 30); x.stroke(); }
  const g = x.createLinearGradient(478, 0, 546, 0); g.addColorStop(0, 'rgba(40,26,10,0)'); g.addColorStop(0.5, 'rgba(24,15,6,0.9)'); g.addColorStop(1, 'rgba(40,26,10,0)'); x.fillStyle = g; x.fillRect(478, 0, 68, 720);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

/* One book, one metre each way: its back round (z = 0, toward the room), leaves on top and behind. */
const bookGeometry = () => {
  const p = [], n = [], ix = [], N = 6, v = (x, y, z, a, b, c) => (p.push(x, y, z), n.push(a, b, c), p.length / 3 - 1);
  const bulge = (x) => 0.055 * (1 - 4 * x * x), quad = (a, b, c, d) => ix.push(a, b, c, a, c, d);
  for (let i = 0; i < N; i++) {
    const a = -0.5 + i / N, b = a + 1 / N, na = [a * 1.1, 0, 1], nb = [b * 1.1, 0, 1];
    quad(v(a, 0, bulge(a), ...na), v(b, 0, bulge(b), ...nb), v(b, 1, bulge(b), ...nb), v(a, 1, bulge(a), ...na));
    ix.push(v(a, 1, bulge(a), 0, 1, 0), v(b, 1, bulge(b), 0, 1, 0), v(0, 1, -0.5, 0, 1, 0));
  }
  ix.push(v(0.5, 1, 0, 0, 1, 0), v(0.5, 1, -1, 0, 1, 0), v(0, 1, -0.5, 0, 1, 0), v(0.5, 1, -1, 0, 1, 0), v(-0.5, 1, -1, 0, 1, 0), v(0, 1, -0.5, 0, 1, 0), v(-0.5, 1, -1, 0, 1, 0), v(-0.5, 1, 0, 0, 1, 0), v(0, 1, -0.5, 0, 1, 0));
  quad(v(0.5, 0, 0, 1, 0, 0), v(0.5, 0, -1, 1, 0, 0), v(0.5, 1, -1, 1, 0, 0), v(0.5, 1, 0, 1, 0, 0));
  quad(v(-0.5, 0, -1, -1, 0, 0), v(-0.5, 0, 0, -1, 0, 0), v(-0.5, 1, 0, -1, 0, 0), v(-0.5, 1, -1, -1, 0, 0));
  quad(v(0.5, 0, -1, 0, 0, -1), v(-0.5, 0, -1, 0, 0, -1), v(-0.5, 1, -1, 0, 0, -1), v(0.5, 1, -1, 0, 0, -1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  g.setIndex(ix);
  return g;
};
const LEATHER = [[0.074, 0.040, 0.019], [0.052, 0.027, 0.013], [0.034, 0.018, 0.010], [0.090, 0.055, 0.027], [0.022, 0.016, 0.012], [0.062, 0.015, 0.010], [0.022, 0.026, 0.015], [0.128, 0.094, 0.055]]; // calf, brown and dark, pigskin, black, old red, old green, vellum

const CASE = { x: 1.9, z0: -2.32, z1: 2.24, bays: 4, shelves: [0.12, 0.60, 1.03, 1.42, 1.78, 2.11, 2.42] };
/**
 * group: the room (its middle at 0, 0, 0; w by len by h). candle(group, x, y, z, h, halo): the house's own candle.
 * Gives back what the shell is to be made of, how far you can walk to the sides, and a flicker to call.
 */
export const buildLibrary = ({ group, house, candle, glowTex, lite = false, w, len, h }) => {
  const fill = emptyFill(), at = group.position, uO = { value: new THREE.Vector4(at.x, at.z, w / 2 - 0.3, len / 2) };
  const rug = { drO: uO, drR: { value: new THREE.Vector4(0, 0.05, 1.12, 1.68) }, drRug: { value: rugTexture(lite) } };
  const mats = {
    wall: dressed(house.wallMat, 'paper', fill, { key: 'lib-wall', color: [0.62, 0.52, 0.38] }),
    ceil: dressed(house.ceilMat, 'dryceil', fill, { key: 'lib-ceil', color: [0.4, 0.36, 0.29] }),
    floor: dressed(house.floorMat, 'dryfloor', fill, { key: 'lib-floor', color: [0.30, 0.23, 0.16], spec: 0.8, pars: '#define DR_RUG\nuniform vec4 drO, drR; uniform sampler2D drRug;', uniforms: rug }),
    wood: dressed(house.joinMat, 'walnut', fill, { key: 'lib-wood', spec: 0.7, soft: 0.2 }),
  };
  mats.cornice = mats.ceil; // (plaster)
  endMouldings(group, mats, w, len, h);
  panels(group, mats.wood, [-2, -1, 0, 1, 2].map((i) => [i * 0.75, -len / 2 + 0.004, 0]), 0.75, [[w, 1.0, 0.004, 0, 0.5, -len / 2 + 0.002, 'y']]);

  /* the cases */
  const parts = [], L = CASE.z1 - CASE.z0, zc = (CASE.z0 + CASE.z1) / 2, d = w / 2 - CASE.x, bay = L / CASE.bays;
  for (const s of [-1, 1]) {
    const x = s * (CASE.x + d / 2);
    for (let i = 0; i <= CASE.bays; i++) parts.push(board(d, 2.5, 0.036, x, 1.25, CASE.z0 + i * bay, 'y'), board(0.018, 2.42, 0.062, s * (CASE.x - 0.008), 1.26, CASE.z0 + i * bay, 'y'));
    for (const y of CASE.shelves) parts.push(board(d, 0.026, L, x, y - 0.013, zc, 'z'));
    parts.push(board(0.01, 2.44, L, s * (w / 2 - 0.006), 1.26, zc, 'y'), board(d, 0.1, L, x + s * 0.012, 0.05, zc, 'z'), board(d + 0.05, 0.05, L + 0.09, x - s * 0.025, 2.5, zc, 'z'), board(d + 0.09, 0.035, L + 0.15, x - s * 0.045, 2.542, zc, 'z'));
  }
  const cases = meshIn(group, mergeGeometries(parts.map((g) => (g.index ? g.toNonIndexed() : g))), mats.wood);
  // the ladder, against the left case
  const lad = new THREE.Group();
  meshIn(lad, mergeGeometries([-1, 1].map((s) => board(0.05, 2.42, 0.028, 0, 1.21, s * 0.19, 'y')).concat([0.3, 0.62, 0.94, 1.26, 1.58, 1.90, 2.2].map((y) => board(0.036, 0.024, 0.37, 0, y, 0, 'z'))).map((g) => (g.index ? g.toNonIndexed() : g))), mats.wood, true);
  lad.position.set(-1.53, 0, 0.62);
  lad.rotation.z = 0.147;
  group.add(lad);

  /* the books */
  const R = rng(20231), M = [], S = [], Q = [], C = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), Zx = new THREE.Vector3(0, 0, 1);
  const put = (pos, quat, t, hh, dd, clear) => {
    M.push(m4.compose(pos, quat, new THREE.Vector3(t, hh, dd)).clone());
    S.push(t, hh, dd);
    Q.push(R(), 0, clear, 0);
    const c = LEATHER[Math.floor(R() ** 1.15 * LEATHER.length)], k = 0.75 + 0.5 * R();
    C.push(c[0] * k, c[1] * k, c[2] * k);
  };
  /* candles standing among the books: [side, shelf, z] */
  const stands = [[-1, 3, -1.02], [1, 3, 0.86], [1, 2, -1.52], [-1, 2, 1.72]];
  for (const s of [-1, 1]) for (let k = 0; k < CASE.shelves.length - 1; k++) for (let b = 0; b < CASE.bays; b++) {
    const y = CASE.shelves[k], room = CASE.shelves[k + 1] - y - 0.03, za = CASE.z0 + b * bay + 0.024, zb = za + bay - 0.05;
    let z = za, lean = 0;
    while (z < zb - 0.02) {
      const hole = stands.find((c) => c[0] === s && c[1] === k && z > c[2] - 0.11 && z < c[2] + 0.11);
      if (hole) { z = hole[2] + 0.11; continue; }
      if (R() < 0.035) { z += 0.05 + 0.13 * R(); lean = R() < 0.7 ? 0.1 + 0.16 * R() : 0; continue; }
      const big = k < 2 ? 1 : k < 4 ? 0.72 : 0.5;
      const hh = room * (0.62 + 0.36 * Math.sqrt(R()));
      if (R() < 0.03 && zb - z > 0.36) { // a few lying flat
        let yy = y;
        for (let i = 0; i < 2 + R() * 3 && yy < y + room * 0.6; i++) { const t = 0.035 + 0.04 * R(), l = 0.24 + 0.09 * R(); q.setFromAxisAngle(Y, s < 0 ? Math.PI / 2 : -Math.PI / 2).multiply(q2.setFromAxisAngle(Zx, Math.PI / 2)); put(new THREE.Vector3(s * (CASE.x + 0.012 + 0.03 * R()), yy + t / 2, s < 0 ? z + 0.02 : z + 0.02 + l), q.clone(), t, l, 0.2 + 0.05 * R(), -1); yy += t; }
        z += 0.36;
        continue;
      }
      const t = (0.022 + 0.062 * R() ** 1.7) * (0.6 + 0.55 * big), next = z + t;
      if (next > zb) break;
      q.setFromAxisAngle(Y, s < 0 ? Math.PI / 2 : -Math.PI / 2);
      if (lean) q.multiply(q2.setFromAxisAngle(Zx, s < 0 ? -lean : lean));
      put(new THREE.Vector3(s * (CASE.x + 0.014 + 0.03 * R() * R()), y, z + t / 2 + (lean ? 0.02 : 0)), q.clone(), t - 0.0012, hh, Math.min(d - 0.05, 0.17 + 0.09 * R()), room + 0.01);
      z = next + (lean ? 0.03 : 0);
      lean *= R() < 0.55 ? 0 : 0.7;
    }
  }
  // piles on the floor, and one on the case
  const pile = (x, z, n, turn) => { let y = 0; for (let i = 0; i < n; i++) { const t = 0.045 + 0.05 * R(), l = 0.42 - i * 0.022 + 0.03 * R(), a = turn + (R() - 0.5) * 0.7; q.setFromAxisAngle(Y, a).multiply(q2.setFromAxisAngle(Zx, Math.PI / 2)); const o = new THREE.Vector3(l / 2, 0, 0.14).applyAxisAngle(Y, a); put(new THREE.Vector3(x + o.x, y + t / 2, z + o.z), q.clone(), t, l, 0.29 - i * 0.012, -1); y += t; } return y; };
  const p1 = pile(1.50, -0.42, 5, 0.3), p2 = pile(-1.46, -1.62, 4, -0.5);
  pile(1.42, 1.62, 3, 1.1);
  const geo = bookGeometry();
  const bookMat = drown(candleFill(new THREE.MeshStandardMaterial({ roughness: 0.7 }), fill, { lowY: 0, highY: 9, key: 'dream-book', soft: 0.26, spec: lite ? 0 : 0.9 }), 'book', { pars: 'varying vec3 vBp, vBs, vBn; varying vec4 vBr;' });
  const prev = bookMat.onBeforeCompile;
  bookMat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aS; attribute vec4 aR; varying vec3 vBp, vBs, vBn; varying vec4 vBr;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBp = position; vBs = aS; vBn = normal; vBr = aR;');
  };
  const books = new THREE.InstancedMesh(geo, bookMat, M.length);
  M.forEach((m, i) => (books.setMatrixAt(i, m), books.setColorAt(i, new THREE.Color(C[i * 3], C[i * 3 + 1], C[i * 3 + 2]))));
  geo.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(S), 3));
  geo.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(Q), 4));
  books.receiveShadow = true;
  books.frustumCulled = false;
  group.add(books);

  /* the open folio: two curved leaves on their block (put where dressRoom says, by the caller) */
  const folio = new THREE.Group();
  {
    const page = (s) => {
      const g = new THREE.PlaneGeometry(0.215, 0.31, 10, 1), p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) { const k = (p.getX(i) + 0.1075) / 0.215, a = Math.min(1, Math.max(0, s < 0 ? 1 - k : k)); p.setZ(i, 0.0165 + 0.016 * Math.sin(Math.PI * Math.min(1, a ** 0.6)) - 0.008 * Math.exp(-a * 14)); p.setX(i, s * a * 0.212); uv.setX(i, 0.5 + (s * a) / 2); }
      g.rotateX(-Math.PI / 2);
      g.computeVertexNormals();
      return g;
    };
    const paperMat = candleFill(new THREE.MeshStandardMaterial({ map: folioTexture(), color: new THREE.Color(0.62, 0.6, 0.55), roughness: 0.95, side: THREE.DoubleSide }), fill, { lowY: -9, highY: 9, key: 'dream-folio', soft: 0.1 });
    for (const s of [-1, 1]) meshIn(folio, page(s), paperMat);
    meshIn(folio, board(0.446, 0.006, 0.326, 0, 0.003, 0, 'x'), mats.wood, true);
    const leaves = candleFill(new THREE.MeshStandardMaterial({ color: new THREE.Color(0.20, 0.15, 0.09), roughness: 1 }), fill, { lowY: -9, highY: 9, key: 'dream-leaves', soft: 0.1 });
    for (const s of [-1, 1]) meshIn(folio, board(0.205, 0.012, 0.308, s * 0.107, 0.010, 0, 'x'), leaves);
  }

  /* the music box: walnut and brass; inside, the drum with its pins and the comb they play */
  const box = new THREE.Group();
  {
    const flat = (l) => mergeGeometries(l.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
    const brass = candleFill(new THREE.MeshStandardMaterial({ color: new THREE.Color(0.23, 0.132, 0.045), metalness: 0.35, roughness: 0.34 }), fill, { lowY: -9, highY: 9, key: 'dream-brass', soft: 0.2, spec: 3 });
    const W = 0.27, H = 0.095, D = 0.17, t = 0.013;
    meshIn(box, flat([board(W, H, t, 0, H / 2, D / 2 - t / 2, 'x'), board(W, H, t, 0, H / 2, -D / 2 + t / 2, 'x'), board(t, H, D, -W / 2 + t / 2, H / 2, 0, 'z'), board(t, H, D, W / 2 - t / 2, H / 2, 0, 'z'), board(W + 0.018, 0.014, D + 0.018, 0, 0.007, 0, 'x'), board(W + 0.006, 0.007, D + 0.006, 0, 0.018, 0, 'x')]), mats.wood, true);
    const metal = [];
    for (const s of [-1, 1]) { metal.push(board(0.022, H - 0.022, 0.003, s * (W / 2 - 0.010), H / 2 + 0.011, D / 2 + 0.0008, 'y'), board(0.003, H - 0.022, 0.022, s * (W / 2 + 0.0008), H / 2 + 0.011, D / 2 - 0.010, 'y')); }
    const plate = new THREE.CylinderGeometry(0.017, 0.017, 0.004, 20).rotateX(Math.PI / 2).translate(0, H * 0.66, D / 2 + 0.001), ring = new THREE.TorusGeometry(0.0105, 0.0018, 6, 18).translate(0, H * 0.5, D / 2 + 0.005);
    metal.push(plate, ring);
    meshIn(box, flat(metal), brass, true);
    meshIn(box, board(0.004, 0.013, 0.001, 0, H * 0.66, D / 2 + 0.0036, 'y'), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
    const lid = new THREE.Group();
    lid.position.set(0, H, -D / 2);
    const dome = new THREE.CylinderGeometry(0.155, 0.155, W + 0.012, 18, 1, false, -0.585, 1.17).rotateZ(Math.PI / 2).rotateX(-Math.PI / 2);
    // (a slice of a drum, lying on its cut: its top a hand's breadth across, gently round)
    { const p = dome.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getY(i), b = p.getZ(i); p.setY(i, Math.max(0, a - 0.129) + 0.010); p.setZ(i, b); } dome.computeVertexNormals(); }
    const lidWood = [board(W + 0.012, 0.012, D + 0.010, 0, 0.006, D / 2, 'x'), dome.translate(0, 0, D / 2)];
    meshIn(lid, flat(lidWood), mats.wood, true);
    const star = new THREE.Shape(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 + Math.PI / 8, r = i % 2 ? 0.0090 : 0.0215; star[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); }
    meshIn(lid, flat([new THREE.ShapeGeometry(star).rotateX(-Math.PI / 2).translate(0, 0.0368, D / 2), new THREE.TorusGeometry(0.0255, 0.0012, 4, 40).rotateX(-Math.PI / 2).translate(0, 0.0352, D / 2), board(0.03, 0.026, 0.003, 0, -0.004, D + 0.0062, 'y')]), brass);
    box.add(lid);
    // the works
    const drum = [new THREE.CylinderGeometry(0.021, 0.021, 0.17, 24).rotateZ(Math.PI / 2)], RR = rng(8);
    for (let i = 0; i < 90; i++) { const a = RR() * Math.PI * 2, g = new THREE.BoxGeometry(0.0014, 0.004, 0.0014); g.translate(0, 0.0225, 0); g.rotateX(a); g.translate(-0.08 + 0.16 * (Math.floor(RR() * 36) / 36), 0, 0); drum.push(g); }
    const roll = meshIn(box, flat(drum), brass);
    roll.position.set(0, 0.054, -0.022);
    const comb = []; for (let i = 0; i < 30; i++) comb.push(new THREE.BoxGeometry(0.0038, 0.0016, 0.034).translate(-0.082 + i * 0.00565, 0.060, 0.022)); comb.push(new THREE.BoxGeometry(0.18, 0.006, 0.022).translate(0, 0.057, 0.048));
    meshIn(box, flat(comb), brass);
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, D - 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.20, 0.105, 0.034), fog: false }));
    inside.rotation.x = -Math.PI / 2;
    inside.position.y = 0.022;
    inside.visible = false;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(0.5, 0.30, 0.11), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    glow.scale.setScalar(0.5);
    glow.position.y = 0.15;
    box.add(inside, glow);
    Object.assign(box.userData, { lid, inside, glow, roll });
  }

  /* candles, and the light they lay on everything */
  const lamp = (x, y, z, k) => { fill.P.value[fill.N.value].set(at.x + x, at.y + y, at.z + z, k); fill.base[fill.N.value++] = k; };
  for (const [s, k, z] of stands) { const y = CASE.shelves[k], hh = 0.09 + 0.05 * R(); candle(group, s * (CASE.x + 0.075), y, z, hh, 0.26); lamp(s * (CASE.x - 0.02), y + hh + 0.03, z, 0.20); }
  for (const [x, z, y] of [[1.62, -0.30, p1], [-1.32, -1.52, p2]]) { candle(group, x, y, z, 0.07, 0.26); candle(group, x + 0.07, y, z + 0.05, 0.035, 0.2); lamp(x, y + 0.13, z, 0.22); }
  lamp(-0.45, 1.30, -2.42, 0.62); // the candelabrum on the table
  const boxLamp = fill.N.value;
  lamp(0.15, 1.02, -2.38, 0); // and what shines out of the box
  return {
    mats, folio, cases, halfWidth: CASE.x - 0.05,
    tone: { grade: 0.62, pale: 0, silver: 0 }, // the one warm room of the white level: its reds and browns keep their own colour
    casket: box, open: (k) => { fill.base[boxLamp] = 0.07 * k; box.userData.inside.visible = k > 0; box.userData.glow.material.opacity = 0.5 * k; },
    /** Candlelight for a piece of furniture (its materials are changed to copies). */
    lit: (o, k = 1) => {
      const done = new Map();
      o.traverse((c) => {
        if (!c.isMesh || !c.material || c.material.transparent || !c.material.isMeshStandardMaterial) return;
        if (!done.has(c.material)) { const m = c.material, n = Object.hasOwn(m, 'customProgramCacheKey') ? m : m.clone(), key = 'dream-piece' + (n === m ? m.customProgramCacheKey() : ''); n.color.multiplyScalar(k); done.set(m, candleFill(n, fill, { lowY: -9, highY: 9, key, soft: 0.2, spec: 1 })); }
        c.material = done.get(c.material);
      });
    },
    flicker: (t) => { if (box.userData.inside.visible) box.userData.roll.rotation.x = t * 0.7; for (let i = 0; i < fill.N.value; i++) fill.P.value[i].w = fill.base[i] * (1 + 0.08 * Math.sin(t * 6.7 + i * 2.1) + 0.06 * Math.sin(t * 11.3 + i * 4.7) + 0.05 * Math.sin(t * 2.1 + i)); },
  };
};

/* ═════════════ the moonlit corridor ═════════════ */
/* The windows on the right-hand wall (metres from the corridor's middle), and the way of the light: for each metre in from the glass it falls KY and drifts KZ toward you. */
export const MOON = { hw: 1.3, n: 6, z0: -6.55, step: 2.5, half: 0.47, y0: 1.07, y1: 2.74, ky: 0.88, kz: 0.42, col: [0.80, 0.90, 1.0] };
const END = { half: 0.62, y0: 0.5, y1: 2.80 };
const TREE_UP = 2.5; // how far up the tree the light passes (its crown, not its trunk; fx.js has the same number)
const uMoon = { time: wet.time, tree: { value: null }, k: { value: 1 }, o: { value: new THREE.Vector3() } };
const MOONLIGHT = /* glsl */ `
  uniform sampler2D moTree; uniform float moT, moK; uniform vec3 moO;
  float moArch(vec2 q, float hw, float y0, float y1) { float yc = y1 - hw; return max(q.y < yc ? abs(q.x) - hw : length(vec2(q.x, q.y - yc)) - hw, y0 - q.y); }
  // bare branches five metres outside, stirring; at: along and up, in metres; soft: how blurred
  float moBranch(vec2 at, float soft) { at.x += 0.05 * sin(moT * 0.41 + at.y * 0.35) * at.y * 0.4 + 0.02 * sin(moT * 1.3 + at.x); return textureLod(moTree, at / vec2(16.0, 8.0), soft).r; }
  float moBars(vec2 q, float w) { float h = abs(fract((q.y - ${f(MOON.y0)}) / 0.40 + 0.5) - 0.5) * 0.40; return smoothstep(0.013 - w, 0.013 + w, abs(q.x)) * smoothstep(0.011 - w, 0.011 + w, h); }
  /* how much of the moon reaches p (from the corridor's middle, on its floor) */
  float moonAt(vec3 p) {
    float u = ${f(MOON.hw)} - p.x, z = p.z - ${f(MOON.kz)} * u, y = p.y + ${f(MOON.ky)} * u, i = floor((z - ${f(MOON.z0)}) / ${f(MOON.step)} + 0.5);
    if (u < 0.0 || i < 0.0 || i > ${f(MOON.n - 1)}) return 0.0;
    vec2 q = vec2(z - ${f(MOON.z0)} - i * ${f(MOON.step)}, y); float w = 0.004 + 0.0085 * u;
    float d = moArch(q, ${f(MOON.half)}, ${f(MOON.y0)}, ${f(MOON.y1)});
    return d > w ? 0.0 : smoothstep(w, -w, d) * moBars(q, w) * (1.0 - 0.86 * smoothstep(0.10, 0.75, moBranch(vec2(z - ${f(MOON.kz * 5)}, y + ${f(TREE_UP)}), 2.0)));
  }
`;
const moonUniforms = { moTree: uMoon.tree, moT: uMoon.time, moK: uMoon.k, moO: uMoon.o };
const TO_MOON = new THREE.Vector3(1, MOON.ky, -MOON.kz).normalize();
// where it hangs in the sky: lower than its light would have it, so that you see it, window after window, as you walk
const HANGS = new THREE.Vector3(1, 0.50, -1.38).normalize();
const vec = (v) => `vec3(${f(v.x)}, ${f(v.y)}, ${f(v.z)})`;

/** Moonlight on a surface of the corridor (after drown: it reads the place). mirror: the windows stand in the waxed floor. */
const moonlit = (mat, key, { mirror = false } = {}) => {
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    Object.assign(sh.uniforms, moonUniforms);
    sh.fragmentShader = sh.fragmentShader
      .replace('varying vec3 vCfW;', 'varying vec3 vCfW;\n' + MOONLIGHT)
      .replace('#include <opaque_fragment>', `{
        vec3 moN = inverseTransformDirection(normal, viewMatrix), moP = vCfW - moO;
        float nl = dot(moN, ${vec(TO_MOON)}), mo = nl > 0.0 ? nl * moonAt(moP) : 0.0;
        // and what the panes themselves give: strongest across from each, dying down the wall
        float pane = 0.62 + 0.38 * cos((moP.z - ${f(MOON.z0 + 0.6)}) * ${f((Math.PI * 2) / MOON.step)});
        float air = (0.30 + 0.70 * max(moN.x, 0.0) + 0.25 * max(moN.y, 0.0)) * pane * exp(-1.1 * abs(moP.y - 1.5)) + 0.9 * max(-moN.x, 0.0) * 0.12;
        outgoingLight += diffuseColor.rgb * vec3(${MOON.col.map(f).join(', ')}) * moK * (1.15 * mo + 0.16 * air);
        ${mirror ? `
        vec3 moV = normalize(cameraPosition - vCfW), moR = reflect(-moV, normalize(vec3(moN.x * 0.35, 1.0, moN.z * 0.35)));
        float fr = 0.035 + 0.75 * pow(1.0 - max(moV.y, 0.0), 5.0), t1 = (${f(MOON.hw)} - moP.x) / max(moR.x, 1e-3), t2 = (${f(-8)} - moP.z) / min(moR.z, -1e-3);
        vec3 h1 = moP + moR * t1, h2 = moP + moR * t2; float i1 = clamp(floor((h1.z - ${f(MOON.z0)}) / ${f(MOON.step)} + 0.5), 0.0, ${f(MOON.n - 1)});
        float s1 = 0.02 + 0.07 * t1 * roughnessFactor, s2 = 0.02 + 0.05 * t2 * roughnessFactor;
        float g1 = t1 < t2 ? smoothstep(s1, -s1, moArch(vec2(h1.z - ${f(MOON.z0)} - i1 * ${f(MOON.step)}, h1.y), ${f(MOON.half)}, ${f(MOON.y0)}, ${f(MOON.y1)})) : 0.0;
        float g2 = t2 < t1 ? smoothstep(s2, -s2, moArch(vec2(h2.x, h2.y), ${f(END.half)}, ${f(END.y0)}, ${f(END.y1)})) : 0.0;
        outgoingLight += vec3(${MOON.col.map(f).join(', ')}) * moK * fr * (1.0 - 0.8 * roughnessFactor) * (0.08 * g1 + 0.035 * g2);` : ''}
      }
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => (prevKey ? prevKey.call(mat) : '') + '-moon2' + key + (mirror ? 'm' : '');
  mat.needsUpdate = true;
  return mat;
};
/** For the figure (an unlit body, albedo.js: dreamMaterial): the moon on it as it passes. It hands down vRN, its normal in the eye's space. */
export const moonOnFigure = (mat) => {
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, r) => {
    prev(sh, r);
    Object.assign(sh.uniforms, moonUniforms);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMoW;').replace('#include <project_vertex>', '#include <project_vertex>\nvMoW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMoW;\n' + MOONLIGHT)
      .replace('#include <opaque_fragment>', `{ float nl = dot(inverseTransformDirection(normalize(vRN), viewMatrix), ${vec(TO_MOON)}); outgoingLight += vec3(0.105, 0.112, 0.118) * moK * 0.95 * smoothstep(-0.05, 1.0, nl) * moonAt(vMoW - moO); }\n#include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => (prevKey ? prevKey.call(mat) : '') + '-moonfig2';
  mat.needsUpdate = true;
  return mat;
};

/* The tree outside: bare limbs, white on black, sixteen metres by eight, the same again beyond its sides. */
const treeTexture = () => {
  const W = 1024, H = 512, c = document.createElement('canvas'), x = c.getContext('2d'), R = rng(77);
  c.width = W; c.height = H;
  x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#fff'; x.lineCap = 'round';
  const limb = (px, py, a, l, w) => {
    const bend = a + (R() - 0.5) * 0.35, mx = px + Math.cos(a) * l * 0.5, my = py + Math.sin(a) * l * 0.5, ex = mx + Math.cos(bend) * l * 0.5, ey = my + Math.sin(bend) * l * 0.5;
    x.lineWidth = w;
    x.beginPath();
    for (const o of [-W, 0, W]) (x.moveTo(px + o, py), x.quadraticCurveTo(mx + o, my, ex + o, ey));
    x.stroke();
    if (w < 0.9 || l < 6) return;
    limb(ex, ey, bend + (0.18 + 0.38 * R()), l * (0.72 + 0.16 * R()), w * 0.68);
    limb(ex, ey, bend - (0.18 + 0.38 * R()), l * (0.72 + 0.16 * R()), w * 0.66);
    if (R() < 0.42) limb(mx, my, a + (R() < 0.5 ? 1 : -1) * (0.6 + 0.5 * R()), l * 0.55, w * 0.42);
  };
  for (const [px, l, w] of [[150, 96, 17], [470, 84, 13], [800, 104, 19]]) limb(px, H + 14, -Math.PI / 2 + (R() - 0.5) * 0.2, l, w);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
};

/* A window: one pane of picture in the wall's face. The hole behind it is worked out (how deep, its sides, the bars, the night). */
const windowMaterial = (o, end) => new THREE.ShaderMaterial({
  uniforms: { ...moonUniforms, dt: wet.detail },
  vertexShader: `varying vec3 vP, vE, vW; void main() { vP = position; vE = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    varying vec3 vP, vE, vW; uniform sampler2D dt; ${MOONLIGHT}
    void main() {
      vec3 d = normalize(vP - vE);
      float a = moArch(vP.xy, ${f(o.half)}, ${f(o.y0)}, ${f(o.y1)}), aw = fwidth(a);
      if (a > aw) discard;
      float s = 0.17 / max(-d.z, 0.05);
      vec2 g = vP.xy + d.xy * s; float b = moArch(g, ${f(o.half - 0.035)}, ${f(o.y0 + 0.035)}, ${f(o.y1 - 0.035)}), px = fwidth(b) + 0.0015;
      // each old pane lies a little differently, and none of them is flat
      vec2 pane = floor(vec2(sign(g.x), (g.y - ${f(MOON.y0)}) / 0.40)); vec4 wv = texture2D(dt, g * 0.9 + pane * 0.37);
      vec3 dw = normalize(mat3(${end ? '1.0, 0.0, 0.0, 0.0, 1.0, 0.0, 0.0, 0.0, 1.0' : '0.0, 0.0, 1.0, 0.0, 1.0, 0.0, -1.0, 0.0, 0.0'}) * (d + vec3((wv.a - 0.5) * 0.045 + 0.012 * sin(pane.y * 7.1 + pane.x), (wv.r - 0.5) * 0.045, 0.0)));
      float m = max(dot(dw, ${vec(HANGS)}), 0.0), up = clamp(dw.y, 0.0, 1.0);
      vec2 cl = dw.${end ? 'xy' : 'zy'} / max(${end ? '-dw.z' : 'dw.x'}, 0.15);
      float cloud = smoothstep(0.38, 0.66, texture2D(dt, cl * vec2(0.09, 0.17) + vec2(moT * 0.0016, 0.2)).a * 0.62 + texture2D(dt, cl * vec2(0.27, 0.45) - vec2(moT * 0.0022, 0.0)).a * 0.38);
      vec3 sky = vec3(0.0150, 0.0175, 0.0205) * (1.35 - 0.7 * up) * (0.35 + 1.25 * cloud) + vec3(0.80, 0.90, 1.0) * (0.018 * pow(m, 7.0) * (0.25 + 1.3 * cloud) + 0.030 * pow(m, 90.0) * (0.5 + 0.8 * cloud) + 0.05 * pow(m, 900.0));
      { vec4 sea = texture2D(dt, dw.zy * 3.1 + 0.3); sky += vec3(0.95, 0.98, 1.0) * 0.62 * smoothstep(0.99918, 0.99934, m) * (0.62 + 0.55 * smoothstep(0.35, 0.65, sea.a)) * (1.0 - 0.5 * cloud); }
      // the tree stands five metres off
      float far = ${end ? '(moO.z - 13.0 - vW.z) / min(dw.z, -0.05)' : `(moO.x + ${f(MOON.hw + 5)} - vW.x) / max(dw.x, 0.05)`};
      vec3 tp = vW + dw * far - moO;
      sky *= 1.0 - 0.93 * smoothstep(0.12, 0.6, moBranch(${end ? 'vec2(tp.x + 5.2, tp.y)' : 'tp.zy'}, 0.6));
      sky *= 0.62 + 0.5 * wv.g; // dust on the glass
      vec2 pq = vec2(abs(fract(g.y / 0.40 - ${f(MOON.y0 / 0.4)}) - 0.5), 0.0); sky *= 1.0 - 0.5 * smoothstep(0.40, 0.5, pq.x) - 0.35 * smoothstep(-0.05, 0.0, b);
      float bars = moBars(vec2(g.x, g.y), max(fwidth(g.y), fwidth(g.x)) * 0.8 + 0.001);
      vec3 col = mix(vec3(0.0035, 0.0035, 0.004), sky * moK, bars);
      // the sides of the opening: plaster, the moon along the one it can reach
      vec3 side = vec3(0.0125, 0.0122, 0.0115) * (0.5 + 0.8 * wv.g) * (0.35 + 1.5 * step(${end ? '9.0' : '0.0'}, g.x) + 0.9 * step(g.y, ${f(o.y0 + 0.06)}));
      col = mix(col, side * moK, smoothstep(-px, px, b));
      gl_FragColor = vec4(col, 1.0);
    }`,
});

/** w by len by h, its middle at group.position. */
export const buildMoonHall = ({ group, house, lite = false, w, len, h }) => {
  uMoon.tree.value = treeTexture();
  uMoon.o.value.copy(group.position);
  const fill = emptyFill(), uO = { value: new THREE.Vector4(group.position.x, group.position.z, w / 2, len / 2) };
  const mats = {
    wall: moonlit(dressed(house.wallMat, 'paper', fill, { key: 'moon-wall', color: [0.50, 0.44, 0.34] }), 'wall'),
    ceil: moonlit(dressed(house.ceilMat, 'dryceil', fill, { key: 'moon-ceil', color: [0.3, 0.27, 0.22] }), 'ceil'),
    floor: moonlit(dressed(house.floorMat, 'dryfloor', fill, { key: 'moon-floor', color: [0.32, 0.26, 0.19], pars: 'uniform vec4 drO;', uniforms: { drO: uO } }), 'floor', { mirror: true }),
    wood: moonlit(dressed(house.joinMat, 'wood', fill, { key: 'moon-wood', paint: 0.62, colour: [0.052, 0.044, 0.032] }), 'wood'),
  };
  endMouldings(group, mats, w, len, h, { far: ['skirting', 'cornice'] });
  const bay = 0.8, n = Math.round(len / bay), list = [];
  const doors = [4.35, -0.65, -5.65];
  for (let i = 0; i < n; i++) { const z = len / 2 - (i + 0.5) * bay; if (!doors.some((d) => Math.abs(d - z) < 0.72)) list.push([-w / 2 + 0.004, z, Math.PI / 2]); list.push([w / 2 - 0.004, z, -Math.PI / 2]); }
  panels(group, mats.wood, list, bay, [-1, 1].map((s) => [0.004, 1.0, len, s * (w / 2 - 0.002), 0.5, 0, 'y']));
  // three closed doors across from the windows
  const leaf = doorLeaf(0.95, 2.2, 0.045), cs = doorCase(0.95, 2.2);
  for (const z of doors) for (const [g, x] of [[leaf, -w / 2 + 0.024], [cs, -w / 2]]) { const m = meshIn(group, g, mats.wood); m.rotation.y = Math.PI / 2; m.position.set(x, 0, z); }
  /* the windows, each in its moulded frame */
  const frameOf = (o) => {
    const yc = o.y1 - o.half, a = o.half + 0.03, t = new THREE.TorusGeometry(a, 0.034, 6, 22, Math.PI);
    t.translate(0, yc, 0);
    return mergeGeometries([t, board(0.068, yc - o.y0, 0.05, -a, (yc + o.y0) / 2, 0, 'y'), board(0.068, yc - o.y0, 0.05, a, (yc + o.y0) / 2, 0, 'y'), board(o.half * 2 + 0.22, 0.04, 0.12, 0, o.y0 - 0.016, 0.03, 'x')].map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }));
  };
  const paneOf = (o) => new THREE.PlaneGeometry(o.half * 2, o.y1 - o.y0).translate(0, (o.y0 + o.y1) / 2, 0);
  const fr = frameOf(MOON), pn = paneOf(MOON), pm = windowMaterial(MOON, false);
  for (let i = 0; i < MOON.n; i++) for (const [g, m, off] of [[fr, mats.wood, 0], [pn, pm, 0.004]]) { const o = meshIn(group, g, m); o.rotation.y = -Math.PI / 2; o.position.set(w / 2 - off, 0, MOON.z0 + i * MOON.step); }
  for (const [g, m, off] of [[frameOf(END), mats.wood, 0], [paneOf(END), windowMaterial(END, true), 0.004]]) meshIn(group, g, m).position.set(0, 0, -len / 2 + off);
  return {
    mats, beams: { o: group.position, tree: uMoon.tree.value, ...MOON }, tone: { grade: 1, pale: 0, silver: 1 },
    /** The small light you carry (or nothing) falls on what is near it. */
    carry: (p, t) => { fill.N.value = p ? 1 : 0; if (p) fill.P.value[0].set(p.x, p.y, p.z, 0.10 * (1 + 0.1 * Math.sin(t * 5.3) + 0.06 * Math.sin(t * 11.7))); },
  };
};
