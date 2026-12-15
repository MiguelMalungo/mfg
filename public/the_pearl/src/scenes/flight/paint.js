/*
 * The flight's paint: the sheets it is made of (loaded once, kept between runs) and its light along the way.
 * Every shape is painted: the paint kit's sheets (assets/paint/) and the flight's own cut-outs (standin/flight-*,
 * made by tools/flight-cut.py from the owner's eagle painting and the kit's strokes and blots, and by
 * tools/flight-strips.py from the owner's paintings of the way, refs/flight/F1 to F4).
 */
import * as THREE from 'three/webgpu';
import { paint } from '../kit.js';

const KIT = 'assets/paint/';
const OWN = 'src/scenes/standin/flight-';
const INK = 'src/scenes/flight/ink/';
const CAST = 'assets/cast/';

let sheets = null;
/** All the sheets, loaded once. */
export async function loadSheets() {
  if (sheets) return sheets;
  const L = async (url, o = {}) => {
    const t = await paint(url, o);
    if (!t) throw new Error(`flight: ${url} would not load`);
    return t;
  };
  const strip = async (url) => {
    // (a band of distance: repeats sideways, its foot and head held)
    const t = await L(url);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    t.colorSpace = THREE.NoColorSpace; // (a density, not a colour)
    t.needsUpdate = true;
    return t;
  };
  const data = (t) => ((t.colorSpace = THREE.NoColorSpace), (t.needsUpdate = true), t);
  const [far, near, mist, paper, blots, ...rest] = await Promise.all([
    strip(KIT + 'far.jpg'),
    strip(KIT + 'near.jpg'),
    strip(KIT + 'mist.png').then((t) => ((t.wrapT = THREE.MirroredRepeatWrapping), (t.needsUpdate = true), t)), // (below the sheet it goes on mirrored: its last row clamped drew upright streaks)
    L(KIT + 'paper.jpg', { repeat: true }),
    L(KIT + 'blots.jpg', { repeat: true }),
    ...[0, 1, 2, 3].map((i) => L(OWN + `blot-${i}.png`)),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => L(OWN + `arm-${i}.png`)),
  ]);
  for (const t of [paper, blots]) t.colorSpace = THREE.NoColorSpace;
  // the flight's own living ink, cut from the kit by flight/cut.py (densities, not colours)
  const [b0, b1, ring, s0, s1, s2] = await Promise.all([
    L(INK + 'bloom-0.png').then(data),
    L(INK + 'bloom-1.png').then(data),
    L(INK + 'ring.png'),
    L(INK + 'spray-0.png').then(data),
    L(INK + 'spray-1.png').then(data),
    L(INK + 'spray-2.png').then(data),
  ]);
  const ink = { blooms: [b0, b1], ring, sprays: [s0, s1, s2] };
  // the cast's paper eagle (assets/cast/cast.json: who "letter", kind "paper"): three poses, the folded letter, the seal
  let cast = null;
  try {
    const list = await fetch(CAST + 'cast.json').then((r) => r.json());
    const all = Array.isArray(list) ? list : Object.values(list.cast ?? list.figures ?? list);
    const me = all.find((x) => x && x.who === 'letter' && x.kind === 'paper');
    const look = me && Object.values(me.looks ?? {})[0];
    if (look?.poses) {
      const tex = {};
      await Promise.all(Object.entries(look.poses).map(async ([k, p]) => (tex[k] = await L(CAST + p.file))));
      cast = { poses: look.poses, tex, span: me.height };
      const parts = me.parts ?? {};
      if (parts.letter_folded) (cast.letter = await L(CAST + parts.letter_folded.file)), (cast.letterPivot = parts.letter_folded.pivot);
      if (parts.seal) cast.seal = await L(CAST + parts.seal.file);
    }
  } catch (e) {
    console.warn('flight: the cast paper eagle would not load', e);
  }
  // the owner's own paintings of the way, each whole (tools/flight-strips.py), and Sarbug's ridge cut from its own
  const info = await fetch(OWN + 'strips.json').then((r) => r.json());
  const ways = {};
  for (const key of ['east', 'sarbug', 'egypt']) {
    const w = { info: info[key] };
    w.plate = await L(OWN + `${key}-plate.jpg`);
    if (info[key].ridge) w.ridge = await L(OWN + `${key}-ridge.png`);
    for (const t of [w.plate, w.ridge]) if (t) (t.anisotropy = 4, (t.needsUpdate = true));
    ways[key] = w;
  }
  sheets = { far, near, mist, paper, blots, drops: rest.slice(0, 4), arms: rest.slice(4, 12), ways, armInfo: info.arms, ink, cast };
  return sheets;
}

/* ───────── the light along the way ─────────
   p is how far the letter has come (0 the East, 1 Egypt). sRGB triples, eased between keys. */
const KEYS = [
  // the East: warm gold, the sun low on the right
  { p: 0.0, top: [0.78, 0.63, 0.41], low: [0.98, 0.87, 0.63], sun: [1.0, 0.86, 0.52], sunK: 0.55, far: [0.5, 0.4, 0.28], near: [0.3, 0.23, 0.16], land: [0.21, 0.16, 0.11], mist: [0.96, 0.88, 0.7], bird: [1, 1, 1] },
  { p: 0.2, top: [0.76, 0.64, 0.45], low: [0.95, 0.86, 0.66], sun: [1.0, 0.88, 0.6], sunK: 0.35, far: [0.48, 0.41, 0.31], near: [0.29, 0.24, 0.18], land: [0.2, 0.17, 0.13], mist: [0.94, 0.88, 0.74], bird: [1, 1, 1] },
  // grey: the middle of the way, cloud
  { p: 0.34, top: [0.64, 0.63, 0.6], low: [0.84, 0.82, 0.78], sun: [0.95, 0.93, 0.88], sunK: 0.08, far: [0.47, 0.46, 0.45], near: [0.3, 0.3, 0.3], land: [0.2, 0.2, 0.2], mist: [0.88, 0.87, 0.84], bird: [0.95, 0.95, 0.95] },
  { p: 0.45, top: [0.44, 0.43, 0.44], low: [0.62, 0.6, 0.59], sun: [0.8, 0.8, 0.8], sunK: 0.0, far: [0.34, 0.34, 0.35], near: [0.2, 0.2, 0.21], land: [0.12, 0.12, 0.13], mist: [0.66, 0.65, 0.65], bird: [0.85, 0.85, 0.85] },
  // Sarbug: night over a dark land
  { p: 0.53, top: [0.17, 0.17, 0.2], low: [0.35, 0.34, 0.36], sun: [0.6, 0.62, 0.7], sunK: 0.0, far: [0.2, 0.2, 0.23], near: [0.08, 0.08, 0.09], land: [0.025, 0.022, 0.025], mist: [0.3, 0.3, 0.33], bird: [0.7, 0.68, 0.68] },
  { p: 0.77, top: [0.16, 0.16, 0.19], low: [0.33, 0.32, 0.35], sun: [0.6, 0.62, 0.7], sunK: 0.0, far: [0.19, 0.19, 0.22], near: [0.075, 0.075, 0.085], land: [0.02, 0.018, 0.02], mist: [0.29, 0.29, 0.32], bird: [0.7, 0.68, 0.68] },
  // Egypt at dusk
  { p: 0.87, top: [0.42, 0.33, 0.35], low: [0.9, 0.63, 0.43], sun: [1.0, 0.62, 0.34], sunK: 0.45, far: [0.4, 0.3, 0.29], near: [0.22, 0.16, 0.15], land: [0.13, 0.09, 0.09], mist: [0.82, 0.64, 0.52], bird: [0.9, 0.8, 0.74], town: [1.0, 0.8, 0.66] },
  { p: 1.0, top: [0.33, 0.26, 0.3], low: [0.8, 0.52, 0.36], sun: [0.95, 0.52, 0.3], sunK: 0.35, far: [0.33, 0.25, 0.25], near: [0.18, 0.13, 0.13], land: [0.1, 0.07, 0.07], mist: [0.72, 0.55, 0.46], bird: [0.85, 0.74, 0.68], town: [0.92, 0.7, 0.58] },
];
const ease3 = (k) => k * k * (3 - 2 * k);
/** The light at p: { name: THREE.Color (linear) } for every colour key, and sunK. */
export function lightAt(p, out = {}) {
  let i = 0;
  while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
  const a = KEYS[i];
  const b = KEYS[i + 1];
  const k = ease3(Math.max(0, Math.min(1, (p - a.p) / (b.p - a.p))));
  for (const key of ['top', 'low', 'sun', 'far', 'near', 'land', 'mist', 'bird', 'town']) {
    const x = a[key] || [1, 1, 1];
    const y = b[key] || [1, 1, 1];
    out[key] = (out[key] || new THREE.Color()).setRGB(x[0] + (y[0] - x[0]) * k, x[1] + (y[1] - x[1]) * k, x[2] + (y[2] - x[2]) * k, THREE.SRGBColorSpace);
  }
  out.sunK = a.sunK + (b.sunK - a.sunK) * k;
  return out;
}
