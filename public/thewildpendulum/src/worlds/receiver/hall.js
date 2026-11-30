/*
 * World 7, The Receiver: the hall and its light.
 * Target picture: the owner's reference 03 (refs/look/03-cone-tree-hall.jpg): a vast hall of brushed metal, cool
 * teal in the shade and gold where low light crosses it.
 *
 * Two pictures are loaded: gravel (the beach's ground, read small), and the light on the floor about the tree's
 * foot (assets/receiver/floor.png, worked out in Blender with the foot itself: blender/build_receiver_base.py). The
 * hall is a round room of metal sheets, 30 m to the wall and 31 m to the roof, with three tall openings high on the
 * side of the sun.
 * The light is worked out in the shader, so that everything agrees: `sunAt(p)` says how much sun reaches a point
 * (through the openings, past the tree's crown), and the wall, the floor, the tree, the horns and the shafts in the
 * air all ask it. What polished and brushed metal mirror is worked out the same way: `envAt(p, d)` follows a ray
 * from p to the hall's skin and gives the colour found there. No all-round picture is needed, and a horn high in
 * the tree mirrors the openings from where it really hangs.
 *
 * The hall is drawn four ways at once and mixed by `u.way` (PLAN.md 5.7): as it is (solid), as a painted dream,
 * as pure pattern in gold line on black, as golden light. `ways(solid, dream, pattern, light)` does the mixing;
 * with all four at nought the hall is dark.
 */
import * as THREE from 'three/webgpu';
import {
  Fn, Loop, uniform, vec2, vec3, float, int, texture, positionWorld, positionView, cameraPosition,
  screenCoordinate, interleavedGradientNoise, normalWorld, normalWorldGeometry,
  max, min, mix, smoothstep, exp, pow, dot, length, normalize, cross, fract, floor, abs, sqrt, atan, reflect, step, hash,
  fog, mx_noise_float, fwidth,
} from 'three/tsl';
import { C, COL, PI, fineLine, leaveLayers } from '../../lib/look.js';
import { makeMist } from '../../lib/air.js';

export const HALL = { R: 30, H: 31, SILL: 14, HEAD: 30, EDGE: 7.4, NEST: 5.3 }; // EDGE: where the polished floor ends and the gravel you arrive on begins (z); NEST: how far the roots at the tree's foot keep you off
/**
 * The openings: three tall ones high on the sun's side, one every P metres across the light, each 2 × HW wide,
 * from SILL to HEAD, with two broad bars across them. They are placed (WC, WSPAN: where across the light) so that
 * the tree and the floor about it stand in the sun and the ground you arrive on does not.
 */
const SLOT = { P: 5.5, HW: 2.1, WC: 0, WSPAN: 7.9, BARS: [19.2, 24.6], BAR: 0.5 };
/**
 * The sun: low, from your right as you arrive and a little ahead. Its light comes down the hall in sheets (one for
 * each row of the openings), and from where you arrive you look along them: that is what shows them as slanting
 * bands on the right of the view, as in the picture. (A ray sees the sheets edge-on where
 * tan(its pitch) = tan(EL) × cos(its angle from the sun along the floor).)
 */
const EL = (28 * PI) / 180;
const SUNH = new THREE.Vector2(0.97, -0.242).normalize();
export const SUNV = new THREE.Vector3(SUNH.x * Math.cos(EL), Math.sin(EL), SUNH.y * Math.cos(EL));
/** The tree's crown, as the light meets it: a broad, flattened round of twigs that lets about half the sun through. */
export const CROWN = { c: new THREE.Vector3(0, 10.2, 0), r: 7.0, flat: 1.55 };

export async function makeHall(E, scene) {
  const { R, H, SILL, HEAD, EDGE } = HALL;
  const FULL = E.Q.full;
  const u = {
    t: uniform(0),
    frame: uniform(0),
    way: uniform(new THREE.Vector4(1, 0, 0, 0)), // solid, dream, pattern, light
    sunK: uniform(1),
    restC: uniform(new THREE.Vector2()),
    restR: uniform(0),
    restAmt: uniform(0),
    restPhase: uniform(0),
    hum: uniform(new THREE.Vector2(0, 0)), // the tree's answer: how far its rings have run (metres), and how strong
  };
  const sun = uniform(SUNV);
  const sunH = vec2(SUNH.x, SUNH.y);
  const across = vec2(-SUNH.y, SUNH.x);
  const dapA = uniform(new THREE.Vector3(-SUNH.y, 0, SUNH.x));
  const dapB = uniform(new THREE.Vector3().crossVectors(SUNV, new THREE.Vector3(-SUNH.y, 0, SUNH.x)).normalize());
  const crownC = uniform(CROWN.c);
  const squeeze = vec3(1, CROWN.flat, 1);
  const sunSq = uniform(new THREE.Vector3(SUNV.x, SUNV.y * CROWN.flat, SUNV.z).normalize());
  const TAN = Math.tan(EL);
  const n2 = (v) => mx_noise_float(v).mul(0.5).add(0.5);
  const UP = vec3(0, 1, 0);

  const SUNC = C('#FFCD8C');
  const AMB = C('#2F6B78'); // the hall's own dim light: teal
  const BOUNCE = C('#C9A46A'); // what the sunlit floor gives back
  const HAZEC = C('#1F525E');
  const CEILC = C('#0A2022');
  const SLABC = C('#A99D86');
  const GRAVC = C('#3A3626');
  const GOLDL = C('#F0D48C'); // golden light
  const PALE = C('#FFF1CF');
  const VOID0 = C('#06222B'); // the dream's deep
  const VOID1 = C('#124A55');
  const FOGK = 0.0052;

  const ways = (solid, dream, pattern, light) => solid.mul(u.way.x).add(dream.mul(u.way.y)).add(pattern.mul(u.way.z)).add(light.mul(u.way.w));
  const things = []; // every solid thing of the hall (hidden when it is quite dark)

  /* ───────── the light ───────── */
  /** One of the openings, seen across the light at w and at height y; `s` softens its edges (metres). */
  const slotAt = (w, y, s) => {
    const f = abs(fract(w.div(SLOT.P).add(0.5)).sub(0.5)).mul(SLOT.P); // (how far from the middle of the nearest opening)
    let m = smoothstep(float(SLOT.HW).add(s), float(SLOT.HW).sub(s), f)
      .mul(smoothstep(float(SLOT.WSPAN).add(s), float(SLOT.WSPAN).sub(s), abs(w.sub(SLOT.WC))))
      .mul(smoothstep(float(SILL).sub(s), float(SILL).add(s), y))
      .mul(smoothstep(float(HEAD).add(s), float(HEAD).sub(s), y));
    for (const yb of SLOT.BARS) m = m.mul(smoothstep(float(SLOT.BAR).sub(s), float(SLOT.BAR).add(s), abs(y.sub(yb))));
    return m;
  };
  /**
   * How much sun reaches p (0..1). The light is parallel, so a point's place across the light is the same at the
   * wall it came through: only the height it came through at has to be worked out. `kind`: 0 on a surface; 1 in
   * what a mirror shows (one size of dapple); 2 in the walk through the air (that, and no care for the tree's foot).
   * `bare`: no care for the tree's foot either (for what has its shadow stored: the foot itself, the floor about it).
   */
  const sunAt = (p, kind = 0, bare = false) => {
    const w = dot(p.xz, across);
    const b = dot(p.xz, sunH);
    const tH = sqrt(max(float(R * R).sub(w.mul(w)), 1)).sub(b); // along the floor to the wall on the sun's side
    const yh = p.y.add(tH.mul(TAN));
    const pen = tH.mul(0.0065).add(0.07); // the sun has a width: edges soften with the way come
    // the crown: a round of twigs and horns between the point and the sun, open in patches
    // (worked out in a space squeezed in height, where the flattened crown is a ball)
    const rel = crownC.sub(p).mul(squeeze);
    const along = dot(rel, sunSq);
    const off2 = dot(rel, rel).sub(along.mul(along));
    const inCrown = smoothstep(CROWN.r ** 2, (CROWN.r * 0.45) ** 2, off2).mul(smoothstep(-2.5, 1.5, along));
    const q = vec2(dot(p, dapA), dot(p, dapB));
    const dap = kind ? n2(q.mul(0.8)) : n2(q.mul(0.8)).mul(0.62).add(n2(q.mul(3.1).add(7)).mul(0.38));
    const crown = float(1).sub(inCrown.mul(smoothstep(0.64, 0.34, dap).mul(0.74).add(0.08)));
    if (kind === 2 || bare) return slotAt(w, yh, pen).mul(crown).mul(u.sunK);
    // the cone and the heap of roots at the tree's foot, as a soft round
    const rel2 = vec3(0, 1.5, 0).sub(p);
    const al2 = dot(rel2, sun);
    const o2 = dot(rel2, rel2).sub(al2.mul(al2));
    const lump = float(1).sub(smoothstep(2.1 ** 2, 1.2 ** 2, o2).mul(step(0.4, al2)).mul(0.88));
    return slotAt(w, yh, pen).mul(crown).mul(lump).mul(u.sunK);
  };
  /** The light on a surface at p facing n: the sun where it reaches, the hall's teal shade, the floor's warmth from below. */
  const lightAt = (p, n, sunny = null) => {
    const direct = SUNC.mul(max(dot(n, sun), 0)).mul(sunny ?? sunAt(p)).mul(4.0);
    const tow = dot(n.xz, sunH).mul(0.5).add(0.5); // (a little more from the side of the openings)
    const amb = AMB.mul(n.y.mul(0.22).add(0.78)).mul(tow.mul(0.55).add(0.6)).mul(0.8);
    const back = BOUNCE.mul(max(n.y.negate().mul(0.6).add(0.5), 0)).mul(smoothstep(12, -8, dot(p.xz, sunH))).mul(exp(p.y.max(0).mul(-0.1))).mul(0.55).mul(u.sunK);
    return direct.add(amb).add(back);
  };
  /** Whether p stands in the part of the hall the sun crosses at all (0..1, soft): the crown's own shade left out. */
  const litZone = (p) => {
    const w = dot(p.xz, across);
    const tH = sqrt(max(float(R * R).sub(w.mul(w)), 1)).sub(dot(p.xz, sunH));
    return slotAt(w, p.y.add(tH.mul(TAN)), float(1.1)).mul(u.sunK);
  };
  /** The evening outside, seen through an opening the way d. */
  const skyOut = (d) => {
    const s = max(dot(d, sun), 0);
    const base = mix(C('#FFE6BC'), C('#C6DAD4'), smoothstep(0.02, 0.6, d.y.max(0)));
    return base.mul(2.4).add(SUNC.mul(pow(s, 24).mul(2.2).add(pow(s, 500).mul(12)).add(pow(s, 7000).mul(140)))).mul(u.sunK.mul(0.92).add(0.08));
  };

  /* ───────── what metal mirrors: a ray followed to the hall's own skin ───────── */
  const hit = (p, d) => {
    const a = dot(d.xz, d.xz).max(1e-5);
    const bq = dot(p.xz, d.xz);
    const cq = dot(p.xz, p.xz).sub(R * R);
    const tc = bq.negate().add(sqrt(max(bq.mul(bq).sub(a.mul(cq)), 0))).div(a);
    const tf = d.y.lessThan(-1e-4).select(p.y.max(0).div(d.y.negate()), float(1e5));
    const th = d.y.greaterThan(1e-4).select(float(H).sub(p.y).div(d.y), float(1e5));
    return { t: min(tc, min(tf, th)), floor: tf.lessThan(min(tc, th)), ceil: th.lessThan(min(tc, tf)) };
  };
  /** The wall as a mirror shows it from afar: steel in shade, darker and bluer with height; and the openings. */
  const wallSeen = (q, d, soft) => {
    const w = dot(q.xz, across);
    const open = slotAt(w, q.y, float(soft)).mul(smoothstep(0, 5, dot(q.xz, sunH)));
    const hgt = q.y.div(H);
    const steel = mix(C('#3A4A44'), mix(C('#1F5058'), C('#07303A'), smoothstep(0.3, 0.95, hgt)), smoothstep(0.0, 0.3, hgt)).mul(0.62);
    return mix(steel, skyOut(d), open);
  };
  const floorSeen = (q) => {
    const slab = smoothstep(EDGE + 0.4, EDGE - 0.4, q.z);
    return mix(GRAVC, SLABC, slab).mul(SUNC.mul(sunAt(q, 1)).mul(Math.sin(EL) * 3.0).add(AMB.mul(0.5)));
  };
  const envAt = (p, d, soft = 0.3, tree = 1) => {
    const h = hit(p, d);
    const q = p.add(d.mul(h.t));
    const col = h.floor.select(floorSeen(q), h.ceil.select(CEILC, wallSeen(q, d, soft)));
    const hazed = mix(col, HAZEC, float(1).sub(exp(h.t.mul(-FOGK))));
    if (!tree) return hazed;
    // the tree itself, where the ray passes through its crown: a soft gold, as the sun has made it
    const rel = crownC.sub(vec3(0, 0.8, 0)).sub(p);
    const along = dot(rel, d);
    const off2 = dot(rel, rel).sub(along.mul(along));
    const crown = smoothstep(6.4 ** 2, 2.2 ** 2, off2).mul(smoothstep(1.5, 6, along)).mul(u.sunK);
    return hazed.add(SUNC.mul(vec3(1.0, 0.8, 0.5)).mul(crown).mul(0.42 * tree));
  };

  /* ───────── the air: haze, and what each way of drawing puts in its place ───────── */
  {
    // the dream's deep (reference 14): long soft strokes of two teals, as if painted; lighter overhead, where
    // what light there is comes from, and darker going down
    const dreamAir = (d) => {
      const stroke = n2(vec3(d.x.mul(1.6), d.y.mul(4.4), d.z.mul(1.6))).mul(0.6).add(n2(vec3(d.x.mul(5), d.y.mul(12), d.z.mul(5)).add(3)).mul(0.4));
      // (a shade darker and bluer than the dream's things: the masks hang before it, as in the picture)
      return mix(VOID0, VOID1, smoothstep(0.25, 0.8, stroke)).mul(smoothstep(-0.5, 0.75, d.y).mul(0.95).add(0.4)).mul(vec3(0.66, 0.72, 0.84));
    };
    const lightAir = (d) => mix(C('#D9B56A'), PALE, smoothstep(-0.3, 0.9, d.y)).mul(0.74);
    const d = normalWorldGeometry; // (for a backdrop this is the way you look)
    scene.backgroundNode = ways(HAZEC, dreamAir(d), COL.black.mul(0.6), lightAir(d));
    const look = normalize(positionWorld.sub(cameraPosition));
    const fogC = ways(HAZEC, dreamAir(look), COL.black.mul(0.5), lightAir(look));
    const k = u.way.x.mul(FOGK).add(u.way.y.mul(0.026)).add(u.way.z.mul(0.004)).add(u.way.w.mul(0.022));
    scene.fogNode = fog(fogC, float(1).sub(exp(positionView.z.mul(k))));
  }

  /** Fine gold rings spreading over floor, wall and roof: Rest's own (from where you stand) and the tree's answer. */
  const ringsOn = (p, far) => {
    const rr = length(p.xz.sub(u.restC)).add(p.y);
    const ring = fineLine(rr.max(0.05).log().div(Math.log(1.1)).sub(u.restPhase), 0.14);
    const pressed = ring.line.mul(ring.dim).mul(smoothstep(u.restR, u.restR.mul(0.8), rr)).mul(smoothstep(0.3, 1, rr)).mul(exp(rr.mul(-1 / 45))).mul(u.restAmt);
    const band = exp(far.sub(u.hum.x).div(4.5).pow(2).negate()).mul(u.hum.y);
    const wave = fineLine(far.sub(u.hum.x).mul(3.2), 0.1);
    return max(pressed.mul(0.6), wave.line.mul(wave.dim).mul(band).mul(0.5));
  };

  /* ───────── the wall: sheets of brushed steel ───────── */
  const NP = 72; // sheets round the hall
  const PW = (2 * PI * R) / NP;
  const PH = H / 5;
  const inward = (geo) => {
    // (a shape seen from inside: its faces turned about, its normals with them)
    const idx = geo.index.array;
    for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    const n = geo.attributes.normal.array;
    for (let i = 0; i < n.length; i++) n[i] = -n[i];
    return geo;
  };
  {
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const th = atan(p.x, p.z.negate()); // (its break lies behind you as you arrive, on a seam)
    const N = normalize(vec3(p.x, 0, p.z)).negate();
    const T = normalize(cross(UP, N));
    const V = normalize(cameraPosition.sub(p));
    const pq = vec2(th.div(2 * PI).mul(NP), p.y.div(PH));
    const cell = floor(pq);
    const f = fract(pq);
    const fwA = fwidth(p.x).add(fwidth(p.z)).add(1e-5);
    const fwY = fwidth(p.y).add(1e-5);
    const ex = min(f.x, f.x.oneMinus()).mul(PW);
    const ey = min(f.y, f.y.oneMinus()).mul(PH);
    const seamX = float(1).sub(smoothstep(max(float(0.011), fwA.mul(0.7)), max(float(0.026), fwA.mul(1.5)), ex));
    const seamY = float(1).sub(smoothstep(max(float(0.011), fwY.mul(0.7)), max(float(0.026), fwY.mul(1.5)), ey));
    // (a seam is never thinner than a pixel; far off it is drawn fainter instead)
    const seam = max(seamX.mul(min(float(1), float(0.03).div(fwA))), seamY.mul(min(float(1), float(0.03).div(fwY))));
    // each sheet a little out of true and a little bellied, so that each mirrors its own piece of the hall
    const h1 = hash(cell.x.add(cell.y.mul(57)).add(300));
    const h2 = hash(cell.x.mul(3.1).add(cell.y.mul(91)).add(17));
    const tiltX = h1.sub(0.5).mul(0.075).add(f.x.sub(0.5).mul(h2.sub(0.5)).mul(0.17));
    const tiltY = h2.sub(0.5).mul(0.05).add(f.y.sub(0.5).mul(h1.sub(0.5)).mul(0.1));
    const Np = normalize(N.add(T.mul(tiltX)).add(UP.mul(tiltY)));
    const Rv = reflect(V.negate(), Np);
    // brushed: what it mirrors is drawn out up and down the sheet (two looks, each frame at other heights; the
    // picture's smoothing over time makes one soft streak of them)
    const jit = FULL ? interleavedGradientNoise(screenCoordinate.add(u.frame.mul(5.588238))) : float(0.5);
    let seen = vec3(0, 0, 0);
    // (on the lighter level nothing smooths the two looks into one: there the openings are mirrored soft-edged instead)
    for (const k of [-0.5, 0.5]) seen = seen.add(envAt(p, normalize(Rv.add(UP.mul(jit.sub(0.5).add(k).mul(0.4)))), FULL ? 0.9 : 2.8, 0.55));
    seen = seen.div(2);
    const arc = th.mul(R);
    const streak = n2(vec2(arc.mul(1.7), p.y.mul(0.16))).mul(0.6).add(n2(vec2(arc.mul(7), p.y.mul(0.4))).mul(0.4));
    const scratch = n2(vec2(arc.mul(3), p.y.mul(260)));
    const tone = h1.mul(0.5).add(0.72).mul(streak.mul(0.9).add(0.52)).mul(h2.mul(0.2).add(0.9)).mul(scratch.mul(0.08).add(0.96));
    // (no sun falls on the wall itself: what comes in lands on the floor first)
    const body = C('#2E6876').mul(lightAt(p, Np, float(0)));
    // (low down it takes the warmth of the sunlit floor, most on the side away from the sun)
    const warm = SUNC.mul(vec3(1.0, 0.78, 0.48)).mul(exp(p.y.mul(-0.2))).mul(smoothstep(16, -12, dot(p.xz, sunH))).mul(u.sunK).mul(0.3);
    let solid = vec3(0.6, 0.84, 0.9).mul(seen).mul(0.82).add(body.mul(float(0.4).sub(p.y.div(H).mul(0.16)))).add(warm).mul(tone).mul(float(1).sub(seam.mul(0.55)));
    // the openings, with their bars; seen through them, the evening
    const w = dot(p.xz, across);
    const aa = fwA.add(fwY).mul(0.7).add(0.004);
    const open = slotAt(w, p.y, aa).mul(step(0, dot(p.xz, sunH)));
    // (fine glazing bars, upright and across)
    const barAt = (c, every) => float(1).sub(smoothstep(float(0.03), float(0.03).add(aa.mul(1.4)), abs(fract(c.div(every)).sub(0.5)).mul(every)));
    const glazing = max(barAt(w, 1.05), barAt(p.y.sub(SILL), 1.56)).mul(min(float(1), float(0.06).div(aa)));
    const outside = skyOut(V.negate()).mul(float(1).sub(glazing.mul(0.75)));
    solid = mix(solid, outside, open);

    // pattern: the wall wound in fine gold thread, with its seams; the openings a brighter weave
    const far = p.y.add(R);
    // (the thread wanders a little as it goes round, as wound thread does, and lies closer low down)
    const wound = fineLine(p.y.add(mx_noise_float(vec2(th.mul(3), p.y.mul(0.2))).mul(0.12)).div(0.22), 0.07);
    const pat = COL.black.mul(1.1)
      .add(COL.line.mul(wound.line.mul(wound.dim).mul(0.42).add(seam.mul(0.14))))
      .add(COL.lit.mul(open).mul(wound.line.mul(wound.dim).mul(0.8).add(0.04)));
    // light: all of it gold, deeper low down, paler with height and where the evening comes in
    const lightC = mix(C('#C9A256'), GOLDL, smoothstep(0, 0.8, p.y.div(H))).mul(0.74).add(PALE.mul(open).mul(0.4));
    // dream: the wall has given way to the deep
    const dream = mix(VOID0, VOID1, n2(vec3(arc.mul(0.05), p.y.mul(0.06), u.t.mul(0.01)))).mul(0.8);
    m.colorNode = ways(solid, dream, pat, lightC).add(COL.glow.mul(ringsOn(p, far)).mul(0.9));
    const wall = new THREE.Mesh(inward(new THREE.CylinderGeometry(R, R, H, 192, 1, true)), m);
    wall.position.y = H / 2;
    scene.add(wall);
    things.push(wall);
  }

  /* ───────── the floor: polished concrete, and a bed of gravel along the side you arrive on ───────── */
  // the gravel is the beach's stone field (made and lit in Blender for it), read small and dark
  const gravelT = await (async () => {
    const img = await new THREE.ImageLoader().loadAsync('assets/beach/ground.jpg');
    const cv = document.createElement('canvas');
    cv.width = cv.height = 1024;
    const cx = cv.getContext('2d');
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, 0, 0, 1024, 1024);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  })();
  // the light about the tree's foot, from Blender: red, how much of the sun the cone and the roots let through;
  // green, how much of the hall a spot of the floor sees; blue, the light the roots throw back on it
  const footT = await new THREE.TextureLoader().loadAsync('assets/receiver/floor.png');
  footT.colorSpace = THREE.NoColorSpace;
  footT.wrapS = footT.wrapT = THREE.ClampToEdgeWrapping;
  footT.anisotropy = 8;
  const FOOT = 16; // (metres square, about the tree: build_receiver_base.py, PATCH)
  {
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const r = length(p.xz);
    const V = normalize(cameraPosition.sub(p));
    const fwR = fwidth(p.x).add(fwidth(p.z)).add(1e-5);
    const onSlab = smoothstep(float(EDGE).add(fwR.mul(0.6)), float(EDGE).sub(fwR.mul(0.6)), p.z);
    const foot = texture(footT, vec2(p.x.div(FOOT).add(0.5), p.z.negate().div(FOOT).add(0.5)));
    const sunny = sunAt(p, 0, true).mul(foot.r);
    // concrete: pale, clouded where it was trowelled, finely speckled, sawn into bays
    const cloud = n2(p.xz.mul(0.33)).mul(0.55).add(n2(p.xz.mul(1.4).add(5)).mul(0.3)).add(n2(p.xz.mul(6).add(9)).mul(0.15));
    const speck = n2(p.xz.mul(95));
    const cutW = max(float(0.006), fwR.mul(0.7));
    const cut = (c) => float(1).sub(smoothstep(cutW, cutW.mul(2), abs(fract(c.div(4).add(0.5)).sub(0.5)).mul(4)));
    const cuts = max(cut(p.x), cut(p.z)).mul(min(float(1), float(0.012).div(fwR)));
    const albedo = mix(C('#8C7A5C'), C('#C8B38A'), cloud).mul(speck.mul(0.1).add(0.95)).mul(float(1).sub(cuts.mul(0.4)));
    // (under the roots the floor sees little of the hall, and takes back a little of the light they throw)
    let slab = albedo.mul(lightAt(p, UP, sunny).mul(foot.g.mul(0.92).add(0.08)).add(SUNC.mul(vec3(1.0, 0.7, 0.4)).mul(foot.b.mul(foot.b)).mul(litZone(p)).mul(1.6)));
    // polished: at a low angle it gives the hall and the lit tree back, softly, and less where the polish is worn
    const fres = mix(float(0.05), float(1), pow(float(1).sub(V.y.max(0)), 5)).mul(cloud.mul(0.5).add(0.6));
    slab = slab.add(envAt(p, reflect(V.negate(), normalize(UP.add(vec3(cloud.sub(0.5), 0, speck.sub(0.5)).mul(0.05)))), 0.8, 1.5).mul(fres).mul(0.32).mul(foot.g));
    // the steel strip along the polished floor's edge
    const hoop = smoothstep(float(0.07).add(fwR), float(0.03), abs(p.z.sub(EDGE + 0.02)));
    // gravel: laid twice at two sizes and patched together (the paler wins where they meet)
    const dl = 82.2 * (PI / 180); // (turned so that the picture's own light comes from this hall's sun)
    const gq = vec2(p.x.mul(Math.cos(dl)).sub(p.z.mul(Math.sin(dl))), p.x.mul(Math.sin(dl)).add(p.z.mul(Math.cos(dl))));
    const uvg = vec2(gq.x, gq.y.negate()).div(2.6);
    let pic = texture(gravelT, uvg).rgb;
    const other = texture(gravelT, uvg.mul(0.71).add(vec2(0.37, 0.61))).rgb;
    pic = mix(pic, other, smoothstep(0.44, 0.56, n2(gq.mul(0.11).add(11)).add(dot(other.sub(pic), vec3(0.3, 0.55, 0.15)).mul(0.4))));
    const broad = n2(p.xz.mul(0.05)).mul(0.6).add(n2(p.xz.mul(0.3)).mul(0.4));
    const gravel = pic.mul(vec3(0.38, 0.36, 0.3)).mul(broad.mul(0.5).add(0.75)).mul(mix(vec3(0.16, 0.22, 0.24), vec3(1.25, 1.12, 0.9), sunny).add(BOUNCE.mul(0.05)));
    let solid = mix(gravel, slab, onSlab);
    solid = mix(solid, C('#8FA09C').mul(lightAt(p, UP, sunny)).mul(0.8), hoop.mul(0.8));

    // pattern: rings about the tree, as about the great sphere of reference 02, and fine spokes
    const ring = fineLine(r.max(0.3).log().div(Math.log(1.085)), 0.12);
    const spoke = fineLine(atan(p.x, p.z).div(2 * PI).mul(144), 0.03);
    const pat = COL.black.mul(1.2).add(COL.line.mul(ring.line.mul(ring.dim).mul(0.75).add(spoke.line.mul(spoke.dim).mul(0.25).mul(smoothstep(2, 9, r)))));
    const lightC = mix(PALE, C('#C9A256'), smoothstep(2, 30, r)).mul(0.72);
    // dream: a dark floor that barely gives back the glow above it
    const dream = mix(VOID0, VOID1, n2(p.xz.mul(0.16)).mul(0.5)).mul(0.5).add(C('#C98A3C').mul(exp(r.mul(-0.16))).mul(0.1));
    m.colorNode = ways(solid, dream, pat, lightC).add(COL.glow.mul(ringsOn(p, r)).mul(0.9));
    const floorMesh = new THREE.Mesh(new THREE.CircleGeometry(R + 0.6, 128), m);
    floorMesh.rotation.x = -PI / 2;
    scene.add(floorMesh);
    things.push(floorMesh);
  }

  /* ───────── the roof, and the trusses under it ───────── */
  {
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const r = length(p.xz);
    const ribs = fineLine(atan(p.x, p.z).div(2 * PI).mul(96), 0.06);
    const far = float(R + H).add(float(R).sub(r));
    const solid = CEILC.mul(n2(p.xz.mul(0.4)).mul(0.4).add(0.8)).mul(float(1).sub(ribs.line.mul(ribs.dim).mul(0.5))).add(BOUNCE.mul(0.012));
    const pat = COL.black.mul(0.9).add(COL.line.mul(ribs.line.mul(ribs.dim)).mul(0.3));
    m.colorNode = ways(solid, VOID0.mul(0.6), pat, PALE.mul(0.78)).add(COL.glow.mul(ringsOn(p, far)).mul(0.6));
    const roof = new THREE.Mesh(new THREE.CircleGeometry(R + 0.6, 96), m);
    roof.rotation.x = PI / 2;
    roof.position.y = H;
    scene.add(roof);
    things.push(roof);

    // trusses: twelve out from a ring over the tree, two hoops of pipe hung under them
    const pos = [], nrm = [], idx = [];
    const A = new THREE.Vector3(), Bv = new THREE.Vector3(), ax = new THREE.Vector3(), s1 = new THREE.Vector3(), s2 = new THREE.Vector3();
    const tube = (a, b, rad, sides = 6) => {
      A.set(...a);
      Bv.set(...b);
      ax.subVectors(Bv, A).normalize();
      s1.set(0, 1, 0);
      if (Math.abs(ax.y) > 0.9) s1.set(1, 0, 0);
      s1.cross(ax).normalize();
      s2.crossVectors(ax, s1);
      const k = pos.length / 3;
      for (let e = 0; e < 2; e++)
        for (let i = 0; i < sides; i++) {
          const an = (i / sides) * 2 * PI, cx = Math.cos(an), sx = Math.sin(an);
          const q = e ? Bv : A;
          pos.push(q.x + (s1.x * cx + s2.x * sx) * rad, q.y + (s1.y * cx + s2.y * sx) * rad, q.z + (s1.z * cx + s2.z * sx) * rad);
          nrm.push(s1.x * cx + s2.x * sx, s1.y * cx + s2.y * sx, s1.z * cx + s2.z * sx);
        }
      for (let i = 0; i < sides; i++) {
        const j = (i + 1) % sides;
        idx.push(k + i, k + sides + i, k + j, k + j, k + sides + i, k + sides + j);
      }
    };
    const yT = H - 0.45, yB = H - 3.5, R0 = 3.2, BAYS = 8;
    for (let k = 0; k < 12; k++) {
      const an = (k / 12) * 2 * PI + 0.13;
      const at = (rr, y) => [Math.cos(an) * rr, y, Math.sin(an) * rr];
      tube(at(R0, yT), at(R, yT), 0.12);
      tube(at(R0, yB), at(R - 1.2, yB + 0.9), 0.11);
      for (let i = 0; i < BAYS; i++) {
        const r0 = R0 + ((R - 1.2 - R0) * i) / BAYS, r1 = R0 + ((R - 1.2 - R0) * (i + 1)) / BAYS;
        const yb0 = yB + (0.9 * i) / BAYS, yb1 = yB + (0.9 * (i + 1)) / BAYS;
        tube(at(r0, yb0), at(r0, yT), 0.06, 5);
        if (i % 2) tube(at(r0, yT), at(r1, yb1), 0.06, 5);
        else tube(at(r0, yb0), at(r1, yT), 0.06, 5);
      }
    }
    for (const [rr, y, rad] of [[R0, yT, 0.12], [R0, yB, 0.12], [12.5, yB + 0.3, 0.075], [22.5, yB + 0.62, 0.075]]) {
      const SEG = 72;
      for (let i = 0; i < SEG; i++) {
        const a0 = (i / SEG) * 2 * PI, a1 = ((i + 1) / SEG) * 2 * PI;
        tube([Math.cos(a0) * rr, y, Math.sin(a0) * rr], [Math.cos(a1) * rr, y, Math.sin(a1) * rr], rad, 5);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setIndex(idx);
    const tm = new THREE.MeshBasicNodeMaterial();
    const N = normalWorld;
    const tsolid = C('#1D3A3C').mul(lightAt(positionWorld, N, float(0)).mul(1.5).add(BOUNCE.mul(max(N.y.negate(), 0)).mul(0.06)));
    tm.colorNode = ways(tsolid, VOID1.mul(0.85), COL.line.mul(0.3), PALE.mul(1.6)); // (in the dream they are all but lost in the deep)
    const trusses = new THREE.Mesh(g, tm);
    scene.add(trusses);
    things.push(trusses);
  }

  /* ───────── the shafts: the same sun, seen in the air it passes through ───────── */
  // A box round the hall, drawn last. Each pixel's ray is walked from the eye to the hall's skin (worked out, not
  // read from the picture's depth), adding up the sun reaching each step. The tree's foot stands in the way of the
  // light behind it: two cones stand for it here, one for the heap of roots and one for the steel cone.
  /** How far along a ray a cone standing on the hall's middle is met (its point at apexY, k its widening squared, between the heights y0 and y1); 1e5 if not. */
  const coneHit = (ro, rd, apexY, k, y0, y1) => {
    const o = ro.sub(vec3(0, apexY, 0));
    const a = dot(rd.xz, rd.xz).sub(rd.y.mul(rd.y).mul(k));
    const b = dot(o.xz, rd.xz).sub(o.y.mul(rd.y).mul(k));
    const c = dot(o.xz, o.xz).sub(o.y.mul(o.y).mul(k));
    const disc = b.mul(b).sub(a.mul(c));
    const sq = sqrt(max(disc, 0));
    const at = (t) => {
      const y = ro.y.add(rd.y.mul(t));
      return t.greaterThan(0).and(y.greaterThan(y0)).and(y.lessThan(y1)).select(t, float(1e5));
    };
    const best = min(at(b.negate().sub(sq).div(a)), at(b.negate().add(sq).div(a)));
    return disc.greaterThan(0).and(abs(a).greaterThan(1e-6)).select(best, float(1e5));
  };
  const footHit = (ro, rd) => min(coneHit(ro, rd, 1.6, 4.0, 0, 1.6), coneHit(ro, rd, 3.95, 0.268, 1.5, 2.87));
  const shaftU = { k: uniform(0.0049), steps: FULL ? 5 : 4 }; // (a little less than before the mist came: the mist now carries part of the light in the air)
  let shafts = null;
  {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.BackSide, blending: THREE.AdditiveBlending });
    m.fog = false;
    if (FULL) leaveLayers(m);
    m.colorNode = Fn(() => {
      const ro = cameraPosition;
      const toP = positionWorld.sub(ro);
      const far = length(toP);
      const rd = toP.div(far);
      const tMax = min(min(far, hit(ro, rd).t), footHit(ro, rd));
      const count = int(shaftU.steps);
      const dt = tMax.div(float(count));
      const jit = FULL ? interleavedGradientNoise(screenCoordinate.add(u.frame.mul(5.588238))) : float(0.5);
      const acc = float(0).toVar();
      Loop(count, ({ i }) => {
        const q = ro.add(rd.mul(dt.mul(float(i).add(jit))));
        acc.addAssign(sunAt(q, 2));
      });
      const toward = dot(rd, sun);
      const phase = pow(max(toward, 0), 3).mul(1.6).add(0.7).add(toward.mul(0.25));
      return mix(SUNC, vec3(1, 1, 1), 0.4).mul(acc.mul(dt)).mul(phase).mul(shaftU.k).mul(u.way.x);
    })();
    shafts = new THREE.Mesh(new THREE.BoxGeometry(2 * R + 2, H + 2, 2 * R + 2), m);
    shafts.position.set(0, H / 2, 0);
    shafts.renderOrder = 20;
    shafts.frustumCulled = false;
    scene.add(shafts);
  }

  /* ───────── mist (lib/air.js; the owner, 2026-11-28: "Yes, the others too") ───────── */
  // Small clouds of mist stand in the hall: in the sheets of light that come down from the openings, low over the
  // gravel you arrive on, and a few great faint ones far off under the roof. The mist has no colour of its own:
  // each point of it takes the hall's teal shade and, where the sun reaches that point (the same sunAt as
  // everything else asks), the sun's gold. So a cloud drifting through a sheet of light is lit only where it is
  // in it. In the dream it is a little teal depth, in the pattern a breath of smoke, in the light pale gold; in
  // the dark it is gone.
  const MISTK = [1, 0.34, 0.1, 0.45]; // how much of it each way of drawing keeps
  const mist = await makeMist(E, {
    count: 64,
    light: new THREE.Vector3(SUNV.x * 60, SUNV.y * 60 + 6, SUNV.z * 60),
    cool: ['#8C9796', '#F4F2EA'],
    warm: ['#8C9796', '#F4F2EA'],
    near: [2, 8],
    fade: u.way.x.mul(MISTK[0]).add(u.way.y.mul(MISTK[1])).add(u.way.z.mul(MISTK[2])).add(u.way.w.mul(MISTK[3])),
    // (the kit dims the colour by the fade as well as thinning it: each way's colour is given that much stronger)
    tint: ways(
      HAZEC.mul(1.1).add(AMB.mul(0.14)).add(SUNC.mul(sunAt(positionWorld, 2)).mul(1.0)).div(MISTK[0]),
      VOID1.mul(1.25).div(MISTK[1]),
      COL.line.mul(0.3).div(MISTK[2]),
      PALE.mul(0.95).div(MISTK[3]),
    ),
    place: (i, r) => {
      if (i < 26) {
        // in the light: long wisps along the three sheets, from where each comes in to where it meets the floor or
        // the far wall, but not about the crown itself (the tree is to be seen, not veiled)
        const cosE = Math.cos(EL), sinE = Math.sin(EL);
        let at = null;
        for (let k = 0; k < 8 && !at; k++) {
          const w = [-SLOT.P, 0, SLOT.P][i % 3] + (r(1 + k * 11) - 0.5) * 3.4; // (across the light)
          const yIn = SILL + 1 + r(2 + k * 11) * (HEAD - SILL - 2); // (the height it came in at)
          const bWall = Math.sqrt(R * R - w * w);
          const tMax = Math.min((yIn - 1.6) / sinE, (2 * bWall - 2.5) / cosE);
          const t = 3 + r(3 + k * 11) * (tMax - 3);
          const b = bWall - cosE * t;
          const q = new THREE.Vector3(-SUNH.y * w + SUNH.x * b, yIn - sinE * t, SUNH.x * w + SUNH.y * b);
          if (q.distanceTo(CROWN.c) > 9.5 || k === 7) at = q;
        }
        const size = 7 + r(4) * 6;
        return { x: at.x, y: at.y, z: at.z, w: size, h: size * (0.28 + r(5) * 0.14), op: 0.07 + r(7) * 0.09, amp: 2.5 };
      }
      if (i < 52) {
        // lying low over the gravel
        const z = EDGE + 1.5 + r(1) * (R - 3.5 - EDGE);
        const half = Math.sqrt(Math.max(1, (R - 2.5) ** 2 - z * z)) * 0.92;
        const size = 7 + r(4) * 7;
        return { x: (r(2) - 0.5) * 2 * half, z, y: 0.3 + r(3) * 0.7, w: size, h: size * (0.12 + r(5) * 0.08), op: 0.11 + r(7) * 0.12, level: true, amp: 1.5 };
      }
      // far off, long and faint: the hall's depth
      const a = 0.9 + r(1) * 4.5, rad = 17 + r(2) * 9;
      const size = 14 + r(4) * 10;
      return { x: Math.sin(a) * rad, z: Math.cos(a) * rad, y: 6 + r(3) * 16, w: size, h: size * (0.22 + r(5) * 0.12), op: 0.035 + r(7) * 0.045, level: true, amp: 2 };
    },
  });
  scene.add(mist.mesh);

  return { u, sun, sunAt, litZone, lightAt, envAt, ways, ringsOn, things, shafts, shaftU, mist, n2, SUNC, AMB, BOUNCE, GOLDL, PALE, VOID0, VOID1, HAZEC };
}
