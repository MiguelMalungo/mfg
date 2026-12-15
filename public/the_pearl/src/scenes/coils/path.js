/*
 * The spiral's walk (scenes/coils.js): one line from where he stands, down off his rock onto the coils' outer end,
 * and round them inward to the pearl, laid on the sea's plane so that from the painter's eye it lies on the painted
 * strands. From the line: the walk mesh (a triangle strip, nav.js's terms) and the ribbon the path's ink is drawn on.
 *
 *   const P = makePath({ feet, C, sea, pearlR, turns, gap })
 *                (turns: round the pearl, default 2.25; gap: metres from his feet in toward the middle before the
 *                coils begin, default 7.4, the stand-in's rock and ramp; in the real place he stands on the whirl's
 *                level and the coils begin at once)
 *   P.pts        [{ x, y, z, s, tx, tz, w }] every ~0.45 m: the middle of the path, how far along (m), its heading
 *                (unit, seen from above) and its width
 *   P.length, P.land (s where the ramp meets the sea)
 *   P.walkMesh() a Mesh (never drawn but for the tests' wireframe) to hand to makeNav
 *   P.ribbon(width, lift)  a BufferGeometry along the path, uv.x = metres along, uv.y = 0..1 across
 *   P.at(s)      a point and heading at s;  P.near(x, z, hint) the index of the nearest point (searching round hint)
 */
import * as THREE from 'three/webgpu';

const TURNS = 2.25; // (about 45 s at a run; ends beside the pearl, to its right as the painter sees it: never behind
// it, nor in front of it hiding his hands)
const STEP = 0.45;

export function makePath({ feet, C, sea, pearlR, turns = TURNS, gap = 7.4 }) {
  const raw = [];
  const push = (x, y, z, w) => raw.push({ x, y, z, w });
  // where he stands, and the way to the middle
  let dx = C.x - feet.x;
  let dz = C.z - feet.z;
  const dist = Math.hypot(dx, dz);
  dx /= dist;
  dz /= dist;
  const rEnd = pearlR + 1.5;
  const r0 = Math.max(rEnd + 6, dist - gap); // (the coils' outer end, below the rock)
  const phiAt = (x, z) => Math.atan2(x - C.x, z - C.z);
  const spiral = (phi, phi0, phi1) => {
    const k = (phi - phi0) / (phi1 - phi0);
    const r = r0 + (rEnd - r0) * k;
    return { x: C.x + Math.sin(phi) * r, z: C.z + Math.cos(phi) * r, r };
  };
  // 1. a little of the rock behind him, then the ramp straight down toward the middle, to the coils' outer end Q;
  // 2. a round bend (a quarter circle, FILLET m across) from the ramp onto the spiral; 3. the spiral, inward
  const back = 1.6;
  const FILLET = 2.6;
  const phiF = phiAt(feet.x, feet.z);
  const phi0 = phiF; // (the spiral starts right below him: Q, where the ramp meets it)
  const phi1 = phi0 + turns * Math.PI * 2;
  const A = { x: C.x - dx * (r0 + FILLET), z: C.z - dz * (r0 + FILLET) }; // (the bend's start, on the ramp)
  const rampLen = Math.hypot(A.x - feet.x, A.z - feet.z);
  const phiB = phi0 + FILLET / r0;
  const B = spiral(phiB, phi0, phi1);
  // (the spiral's heading at B: d/dphi of (sin, cos) * r, plus the inward drift)
  const dr = (rEnd - r0) / (phi1 - phi0);
  let btx = Math.cos(phiB) * B.r + Math.sin(phiB) * dr;
  let btz = -Math.sin(phiB) * B.r + Math.cos(phiB) * dr;
  const bl = Math.hypot(btx, btz);
  btx /= bl;
  btz /= bl;

  const wRock = 3.0;
  const wPath = 2.6;
  for (let d = -back; d < rampLen; d += STEP) {
    const k = Math.max(0, d / rampLen);
    push(feet.x + dx * d, feet.y, feet.z + dz * d, wRock + (wPath - wRock) * k);
  }
  const kc = FILLET * 0.55; // (a cubic's handles for a quarter circle)
  const c1 = { x: A.x + dx * kc, z: A.z + dz * kc };
  const c2 = { x: B.x - btx * kc, z: B.z - btz * kc };
  const nb = Math.max(6, Math.round((FILLET * 1.6) / STEP));
  for (let i = 0; i < nb; i++) {
    const t = i / nb;
    const a = (1 - t) ** 3, b = 3 * (1 - t) ** 2 * t, c = 3 * (1 - t) * t * t, e = t ** 3;
    push(a * A.x + b * c1.x + c * c2.x + e * B.x, 0, a * A.z + b * c1.z + c * c2.z + e * B.z, wPath);
  }
  for (let phi = phiB; phi <= phi1 + 1e-6; ) {
    const p = spiral(phi, phi0, phi1);
    const k = (phi - phi0) / (phi1 - phi0);
    push(p.x, sea, p.z, wPath - 0.6 * Math.max(0, (k - 0.85) / 0.15));
    phi += STEP / Math.max(1.5, p.r); // (about STEP metres a step)
  }

  // heights: the rock's top until his feet, then down the ramp and the bend to the sea, gently
  let s = 0;
  const pts = raw.map((p, i) => {
    if (i) s += Math.hypot(p.x - raw[i - 1].x, p.z - raw[i - 1].z);
    return { ...p, s };
  });
  const sFeet = back;
  const sLand = pts.find((p) => p.y === sea && p !== pts[0])?.s ?? sFeet + rampLen + FILLET * 1.6;
  for (const p of pts) {
    if (p.s <= sFeet) p.y = feet.y;
    else if (p.s < sLand) {
      const k = (p.s - sFeet) / (sLand - sFeet);
      p.y = feet.y + (sea - feet.y) * (k * k * (3 - 2 * k));
    } else p.y = sea;
  }
  // headings (seen from above)
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    pts[i].tx = (b.x - a.x) / l;
    pts[i].tz = (b.z - a.z) / l;
  }
  const length = pts[pts.length - 1].s;

  /** A strip along the path: two points across each point of the line. */
  function strip(widthOf, lift, withUV) {
    const n = pts.length;
    const pos = new Float32Array(n * 2 * 3);
    const uv = withUV ? new Float32Array(n * 2 * 2) : null;
    pts.forEach((p, i) => {
      const w = widthOf(p) / 2;
      // left of the heading (seen from above, y up): (tz, -tx)... (-tz, tx) is the left of (tx, tz) in x-z with y up
      const lx = p.tz, lz = -p.tx;
      pos.set([p.x + lx * w, p.y + lift, p.z + lz * w, p.x - lx * w, p.y + lift, p.z - lz * w], i * 6);
      if (uv) uv.set([p.s, 0, p.s, 1], i * 4);
    });
    const idx = [];
    for (let i = 0; i < n - 1; i++) {
      const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
      idx.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (uv) g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }

  return {
    pts,
    length,
    feet: sFeet,
    land: sLand,
    C,
    walkMesh() {
      const m = new THREE.Mesh(strip((p) => p.w, 0, false), new THREE.MeshBasicMaterial({ color: 0xffd400, wireframe: true, depthTest: false, fog: false }));
      m.name = 'coils-walk';
      m.visible = false;
      m.renderOrder = 50;
      m.updateMatrixWorld(true);
      return m;
    },
    ribbon: (width, lift = 0.03, from = 0) => strip((p) => (p.s < from ? 0 : width), lift, true),
    at(s) {
      s = Math.max(0, Math.min(length, s));
      let lo = 0, hi = pts.length - 1;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (pts[m].s <= s) lo = m;
        else hi = m;
      }
      const a = pts[lo], b = pts[hi];
      const k = b.s > a.s ? (s - a.s) / (b.s - a.s) : 0;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, z: a.z + (b.z - a.z) * k, tx: a.tx + (b.tx - a.tx) * k, tz: a.tz + (b.tz - a.tz) * k };
    },
    near(x, z, y, hint = -1) {
      let best = 0, bestD = Infinity;
      const lo = hint < 0 ? 0 : Math.max(0, hint - 40);
      const hi = hint < 0 ? pts.length : Math.min(pts.length, hint + 40);
      for (let i = lo; i < hi; i++) {
        const p = pts[i];
        const d = (p.x - x) ** 2 + (p.z - z) ** 2 + 4 * (p.y - y) ** 2;
        if (d < bestD) (bestD = d), (best = i);
      }
      return best;
    },
  };
}
