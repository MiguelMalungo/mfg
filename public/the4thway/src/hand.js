import * as THREE from 'three';

/*
 * What lies under the skin of the player's hand. The scanned hand was posed for the ring in Blender, and lost its
 * bones on the way: from the eye its back was one smooth pink cushion. Here the knuckles are raised again, the
 * hollows between them sunk, the tendons that run from each to the wrist and a few veins laid under the skin.
 *
 * The lines are places on the hand's own surface, in the lantern group's space, in tenths of a millimetre.
 */
const KNUCKLES = [[-164, 3728, 388], [4, 3749, 336], [162, 3744, 279], [331, 3699, 231]];
const HOLLOWS = [
  [[-84, 3716, 399], [-10, 3574, 492], [90, 3401, 632]],
  [[80, 3732, 339], [133, 3587, 465], [216, 3418, 619]],
  [[246, 3714, 273], [275, 3572, 433], [330, 3405, 607]],
];
const TENDONS = [
  [[-159, 3693, 410], [-73, 3537, 506], [60, 3336, 676], [206, 3159, 830], [343, 3021, 983]],
  [[1, 3704, 387], [76, 3544, 514], [188, 3344, 687], [305, 3175, 834], [401, 3044, 980]],
  [[160, 3702, 335], [213, 3538, 498], [296, 3343, 677], [382, 3182, 825], [451, 3063, 961]],
  [[322, 3653, 301], [349, 3507, 472], [394, 3335, 661], [447, 3189, 803], [502, 3076, 925]],
  [[-278, 3049, 403], [-139, 3080, 618], [40, 3053, 775], [214, 2995, 922], [342, 2932, 1066]], // the thumb's
];
const VEINS = [
  [[-86, 3612, 462], [-12, 3493, 547], [31, 3385, 633], [136, 3307, 713], [208, 3199, 804], [275, 3070, 910], [359, 2914, 1094]],
  [[214, 3615, 410], [243, 3494, 538], [204, 3381, 654], [229, 3295, 730], [222, 3187, 815]],
  [[-187, 3256, 559], [-88, 3213, 661], [42, 3166, 765], [170, 3110, 846], [272, 3077, 903]],
  [[34, 3381, 637], [120, 3406, 631], [205, 3385, 650]],
  [[380, 3551, 394], [413, 3418, 549], [348, 3298, 711], [406, 3159, 848], [479, 3007, 1039]],
];

/** A line through the places, as short straight pieces: [x, y, z, how far along (0 to 1)] in metres. */
const line = (pts) => {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z).multiplyScalar(1e-4))), n = (pts.length - 1) * 5;
  return Array.from({ length: n + 1 }, (_, i) => [...c.getPoint(i / n).toArray(), i / n]);
};
/** How far the point is from the line (metres, squared), and how far along it the nearest place is. */
const near = [0, 0];
const toLine = (l, x, y, z) => {
  let best = 1, at = 0;
  for (let i = 0; i < l.length - 1; i++) {
    const a = l[i], b = l[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy + (z - a[2]) * dz) / (dx * dx + dy * dy + dz * dz)));
    const ex = x - a[0] - dx * t, ey = y - a[1] - dy * t, ez = z - a[2] - dz * t, d = ex * ex + ey * ey + ez * ez;
    if (d < best) (best = d), (at = a[3] + (b[3] - a[3]) * t);
  }
  near[0] = best;
  near[1] = at;
};
const smooth = (a, b, x) => ((x = Math.max(0, Math.min(1, (x - a) / (b - a)))), x * x * (3 - 2 * x));

/** Models the hand's back into its mesh, and tells the skin where the veins, the knuckles and the valleys between them are (`under`: x, y, z). */
export const carve = (geo) => {
  const P = geo.attributes.position, N = geo.attributes.normal, n = P.count, under = new Float32Array(n * 3);
  const hollows = HOLLOWS.map(line), tendons = TENDONS.map(line), veins = VEINS.map(line);
  const hill = (d2, s) => Math.exp(-d2 / (s * s));
  for (let i = 0; i < n; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    // (the back of the hand only: it looks up and toward the eye)
    const up = N.getY(i) * 0.62 + N.getZ(i) * 0.78 - N.getX(i) * 0.1;
    if (up < 0.05 || y < 0.27 || z < 0.0) continue;
    const back = smooth(0.05, 0.4, up);
    let h = 0, red = 0, blue = 0, dip = 0;
    KNUCKLES.forEach((k, j) => {
      const d2 = (x - k[0] * 1e-4) ** 2 + (y - k[1] * 1e-4) ** 2 + (z - k[2] * 1e-4) ** 2;
      h += [0.0022, 0.0024, 0.002, 0.0016][j] * hill(d2, 0.0078);
      red += hill(d2, 0.0095);
    });
    for (const l of hollows) {
      toLine(l, x, y, z);
      h -= 0.0017 * hill(near[0], 0.0046) * (1 - 0.75 * near[1]);
      dip = Math.max(dip, hill(near[0], 0.0038) * (1 - 0.8 * near[1]));
    }
    tendons.forEach((l, j) => {
      toLine(l, x, y, z);
      h += [0.00105, 0.00125, 0.0011, 0.0009, 0.0011][j] * hill(near[0], j === 4 ? 0.0034 : 0.0025) * smooth(0, 0.16, near[1]) * (1 - 0.55 * near[1]);
    });
    veins.forEach((l, j) => {
      toLine(l, x, y, z);
      const v = hill(near[0], j === 3 ? 0.0013 : 0.0017) * smooth(0, 0.1, near[1]) * smooth(1.04, 0.9, near[1]);
      h += (j === 3 ? 0.0005 : 0.00075) * v;
      blue = Math.max(blue, v);
    });
    h *= back;
    P.setXYZ(i, x + N.getX(i) * h, y + N.getY(i) * h, z + N.getZ(i) * h);
    under[i * 3] = blue * back;
    under[i * 3 + 1] = Math.min(1, red) * back;
    under[i * 3 + 2] = dip * back;
  }
  geo.setAttribute('under', new THREE.BufferAttribute(under, 3));
  P.needsUpdate = true;
  // how the light falls on it now: directions gathered from the faces, across the seams of its picture
  const was = N.array.slice(), sum = new Map(), key = new Array(n), I = geo.index.array;
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(P.getX(i) * 5e4)},${Math.round(P.getY(i) * 5e4)},${Math.round(P.getZ(i) * 5e4)}`;
    let s = sum.get(k);
    if (!s) sum.set(k, (s = [0, 0, 0]));
    key[i] = s;
  }
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2], ax = P.getX(a), ay = P.getY(a), az = P.getZ(a);
    const ux = P.getX(b) - ax, uy = P.getY(b) - ay, uz = P.getZ(b) - az, vx = P.getX(c) - ax, vy = P.getY(c) - ay, vz = P.getZ(c) - az;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const q of [a, b, c]) (key[q][0] += nx), (key[q][1] += ny), (key[q][2] += nz);
  }
  for (let i = 0; i < n; i++) {
    const s = key[i], l = Math.hypot(s[0], s[1], s[2]);
    // (a sliver has no direction: it keeps the one it had)
    if (l > 1e-12 && s[0] * was[i * 3] + s[1] * was[i * 3 + 1] + s[2] * was[i * 3 + 2] > 0) N.setXYZ(i, s[0] / l, s[1] / l, s[2] / l);
  }
  N.needsUpdate = true;
  return geo;
};
