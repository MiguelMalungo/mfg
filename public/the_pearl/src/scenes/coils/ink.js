/*
 * The spiral's living ink (scenes/coils.js): the pieces laid over the painting, each from painted textures
 * (standin/coils-*, cut by tools/coils-paint.py from the painting and the paint kit).
 *
 *   loadInk()                      the textures (once; shared by every run)
 *   columnCards(shot, T)           the column cut out (sinks, thins and breaks up as ink) over its under-painting
 *   holeCard(shot, T)              the vortex's middle without the pearl, and the pale hollow of bare paper where it
 *                                  lay (userData.u: op, hollow)
 *   seaCopy(shot, T, C)            the vortex's own strands, a copy laid on the sea's plane that can turn about the
 *                                  middle and brighten (the strands calm at the start, brighten when he takes it), and
 *                                  stream along round him while the coils carry him (carry, carryOn, hero)
 *   pathInk(P, T)                  the path: a dry, broken, pale stroke along the coils, drawn out from the rock
 *   wake(P, T)                     the coil's wake behind him while it carries him: pale strands drawn out, streaming
 *   glint(T), ripple(T), blot(T)   one gold glint / ink ripple / settling blot, on the sea
 *   pearl(painting, shot, P0, R, T) the pearl: the painting's own pearl, cut round and held facing the eye, its gloss
 *                                  taken down (dull); as it rises it becomes a small white light (white)
 *   halo(T)                        its light: a soft warm wash, no flash
 *   liftWash(T)                    the light lifted out of the ink round him (under him and behind him), ragged, warm
 *   endWash(shot, T, at, dist)     the ending: ink spreading from the pearl's empty place, bleeding into the paper
 */
import * as THREE from 'three/webgpu';
import {
  texture, uniform, uv, vec2, vec3, vec4, float, positionWorld, smoothstep, mix, max, cos, sin, dot, step, exp, length, pow,
} from 'three/tsl';
import { paint } from '../kit.js';

const DIR = 'src/scenes/standin/';

/**
 * Reading the painting itself, wherever its texture came from: (uv, y up) -> its colour, linear. A place's painting
 * (chapters/place.js) is loaded unflipped and with no colour space, its numbers as painted; the stand-in stage's is
 * an ordinary sRGB texture.
 */
function paintingOf(painting) {
  const flip = painting.flipY === false;
  const raw = painting.colorSpace !== THREE.SRGBColorSpace;
  return (q) => {
    const c = texture(painting, flip ? vec2(q.x, float(1).sub(q.y)) : q).rgb;
    if (!raw) return c;
    // (the sRGB curve undone, so that the ink layers' own output to sRGB gives back the painted numbers)
    return mix(c.div(12.92), pow(c.add(0.055).div(1.055), vec3(2.4)), step(vec3(0.04045), c));
  };
}
let loaded = null;
/** The painted pieces (once). Every one is there (made by tools/coils-paint.py); the paint kit's blots too. */
export function loadInk() {
  if (loaded) return loaded;
  const data = (t) => {
    if (t) t.colorSpace = THREE.NoColorSpace;
    return t;
  };
  loaded = (async () => {
    const [under, column, sea, hole, matcap, seamask, stroke, ripple, blot, glint, glow, blots] = await Promise.all([
      paint(DIR + 'coils-under.png'),
      paint(DIR + 'coils-column.png'),
      paint(DIR + 'coils-sea.png').then(data),
      paint(DIR + 'coils-hole.png'),
      paint(DIR + 'coils-matcap.png'),
      paint(DIR + 'coils-seamask.png').then(data),
      paint(DIR + 'coils-stroke.png'),
      paint(DIR + 'coils-ripple.png'),
      paint(DIR + 'coils-blot.png'),
      paint(DIR + 'coils-glint.png'),
      paint(DIR + 'coils-glow.png'),
      paint('assets/paint/blots.jpg', { repeat: true }).then(data),
    ]);
    stroke.wrapS = THREE.MirroredRepeatWrapping;
    stroke.needsUpdate = true;
    return { under, column, sea, hole, matcap, seamask, stroke, ripple, blot, glint, glow, blots };
  })();
  return loaded;
}

// (the column's card: the part of the painting tools/coils-shapes.py calls BOX, in shares of the painting)
const BOX = [300 / 1456, 0, 1064 / 1456, 384 / 816];
const PEARL_BOX = [696 / 1456, 404 / 816, 784 / 1456, 492 / 816];
const FAR = 240; // (metres from the eye: the painting's own layer, behind everything that lives in it, and inside
// the engine camera's far plane, 300 m)

/** The column and its under-painting: { under, column, u: { show, sink, thin, gone, clip } }. */
export function columnCards(shot, T) {
  const under = shot.card(...BOX, FAR, new THREE.MeshBasicMaterial({ map: T.under, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  under.name = 'coils-under';
  under.renderOrder = -9;
  const u = { show: uniform(1), sink: uniform(0), thin: uniform(0), gone: uniform(-0.2), clip: uniform(0) };
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false });
  const p = uv();
  const axis = float(0.37); // (the stem's middle, across the card)
  const sx = axis.add(p.x.sub(axis).mul(u.thin.add(1)));
  const sp = vec2(sx, p.y.add(u.sink));
  const c = texture(T.column, sp);
  const inside = step(0, sx).mul(step(sx, 1)).mul(step(sp.y, 1));
  // (it breaks up where the wash is thin first: a blot sheet, drifting down with it)
  const n = texture(T.blots, p.mul(vec2(2.3, 1.15)).add(vec2(0.17, u.sink.mul(0.6)))).r;
  const keep = smoothstep(u.gone.sub(0.14), u.gone.add(0.14), n);
  // (the rim cuts it where it goes down into the vortex: a soft cut, the mask read a little blurred, so no straight
  // piece of the column's foot is left standing on the rim as it sinks)
  const o = 0.014;
  const seaAt = (dx, dy) => texture(T.sea, p.add(vec2(dx, dy))).r;
  const seaSoft = seaAt(0, 0).add(seaAt(o, 0)).add(seaAt(-o, 0)).add(seaAt(0, o * 1.6)).add(seaAt(0, -o * 1.6)).mul(0.2);
  const above = mix(float(1), smoothstep(0.2, 0.9, seaSoft), u.clip);
  // (once it moves, its top, cut by the painting's edge, thins away instead of showing a straight edge; and its foot
  // and sides fade before the card's own edges, and break up first, low down)
  const top = mix(float(1), smoothstep(1.0, 0.72, sp.y), u.clip);
  const sides = smoothstep(0.0, 0.16, p.y).mul(smoothstep(0.0, 0.1, sx)).mul(smoothstep(1.0, 0.9, sx));
  const g0 = u.gone.sub(0.14).add(smoothstep(0.45, 0.0, p.y).mul(0.3).mul(smoothstep(-0.1, 0.3, u.gone)));
  const low = smoothstep(g0, g0.add(0.28), n);
  m.colorNode = c.rgb;
  // (its foot, low on the card where the head met the vortex, goes down first, its edge broken by the blots)
  const footGone = smoothstep(0.04, 0.45, u.thin).mul(smoothstep(0.5, 0.08, p.y.add(n.sub(0.5).mul(0.22))));
  m.opacityNode = c.a.mul(inside).mul(keep).mul(mix(float(1), low.mul(sides), u.clip)).mul(float(1).sub(footGone)).mul(above).mul(top).mul(u.show);
  const column = shot.card(...BOX, FAR - 1, m);
  column.name = 'coils-column';
  column.renderOrder = -8;
  return { under, column, u };
}

/**
 * The vortex's middle without the pearl (hidden until he lifts it). At `dist` metres from the eye: just before the
 * pearl, not far off with the painting, since a place may hold the pearl as a depth-only shape (hide_pearl) that
 * hides whatever lies behind it.
 */
export function holeCard(shot, T, dist = FAR - 2) {
  // (where it lay, a pale hollow of bare paper: the painting keeps the place, its own pearl gone. An oval lying on the
  // sea where the pearl sat, its edge ragged as a wash lifted with a dry brush; `hollow` brings it in)
  const u = { op: uniform(0), hollow: uniform(0) };
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false });
  const p = uv();
  const h = texture(T.hole, p);
  // (the kit's own wash blot, K10-1 (coils-blot.png), laid flat as an oval where the pearl's foot was: the paper
  // shows through it by the blot's own values, its edge the blot's own ragged edge)
  const bq = p.sub(vec2(0.5, 0.3)).div(vec2(0.68, 0.27)).add(0.5);
  const inB = step(0, bq.x).mul(step(bq.x, 1)).mul(step(0, bq.y)).mul(step(bq.y, 1));
  const n = texture(T.blots, p.mul(vec2(1.7, 1.1)).add(vec2(0.41, 0.13))).r;
  const pale = smoothstep(0.03, 0.45, texture(T.blot, bq).a).mul(inB).mul(u.hollow);
  // (the paper showing through the thinned ink: a shade under the painting's pale strands, and its blots)
  const paper = vec3(0.42, 0.355, 0.24).mul(float(0.9).add(n.mul(0.16)));
  m.colorNode = mix(h.rgb, paper, pale.mul(0.45));
  m.opacityNode = h.a.mul(u.op);
  const c = shot.card(...PEARL_BOX, dist, m);
  c.name = 'coils-hole';
  c.renderOrder = -8;
  c.userData.u = u;
  return c;
}

/**
 * The vortex's strands as a copy on the sea's plane (a disc about the middle C): each point shows the painting at
 * where it would be if the sea were turned by `angle` about C. Where the vortex is (coils-seamask) and only while
 * `swirl` or `glow` is up, so at rest it is exactly the painting. `glow` brightens its pale strands toward gold.
 */
export function seaCopy(shot, T, C, painting, R = 1) {
  const IN = 22; // (m from the middle: how far the strands are carried)
  // (carry: the coil under him streams along: round the middle by `carry` (radians, growing while he is carried),
  // only within a few metres of `hero`, and shown there by `carryOn`)
  const u = { angle: uniform(0), swirl: uniform(0), glow: uniform(0), carry: uniform(0), carryOn: uniform(0), hero: uniform(new THREE.Vector3()) };
  const vp = new THREE.Matrix4().multiplyMatrices(shot.cam.projectionMatrix, shot.cam.matrixWorldInverse);
  const uVP = uniform(vp);
  const uC = uniform(new THREE.Vector3(C.x, C.y, C.z));
  const uR = uniform(R);
  const toUV = (q) => {
    const c = uVP.mul(vec4(q, 1));
    return c.xy.div(c.w).mul(0.5).add(0.5);
  };
  const d = positionWorld.sub(uC);
  // (the turn is the middle's: none at all by IN m out, so the copy meets the painting with nothing to tell them apart,
  // and no edge of it ever shows; nor near the pearl, nor anything read from where the pearl is painted)
  const r = length(vec2(d.x, d.z));
  const keepR = float(1).sub(smoothstep(IN * 0.45, IN, r)).mul(smoothstep(uR.mul(1.05), uR.mul(1.9), r));
  const dh = positionWorld.sub(u.hero);
  const near = exp(dot(vec2(dh.x, dh.z), vec2(dh.x, dh.z)).div(-7.5)); // (about 2.7 m round him)
  const ang = u.angle.mul(float(1).sub(smoothstep(IN * 0.3, IN, r))).add(u.carry.mul(near));
  const ca = cos(ang);
  const sa = sin(ang);
  const q = uC.add(vec3(d.x.mul(ca).add(d.z.mul(sa)), d.y, d.z.mul(ca).sub(d.x.mul(sa))));
  const col = paintingOf(painting)(toUV(q));
  // (only the vortex is carried round, and only shown over the vortex: no pearl, rock or figure goes with it)
  // (nor the painted prince on his rock: a box round him, in the painting's uv, v from the bottom)
  const qa = toUV(q);
  const fig = step(0.432, qa.x).mul(step(qa.x, 0.478)).mul(step(0.145, qa.y)).mul(step(qa.y, 0.27));
  const qr = length(vec2(q.x.sub(uC.x), q.z.sub(uC.z)));
  const mask = texture(T.seamask, toUV(positionWorld)).r.mul(texture(T.seamask, qa).r).mul(float(1).sub(fig))
    .mul(keepR).mul(smoothstep(uR.mul(1.2), uR.mul(2.2), qr));
  const lum = dot(col, vec3(0.299, 0.587, 0.114));
  const pale = smoothstep(0.02, 0.18, lum); // (linear: about 0.15 to 0.45 as painted)
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  // (the light: the pale strands warm a little toward the paper's gold; never grey, never white)
  m.colorNode = mix(col, col.mul(vec3(1.18, 1.06, 0.86)).add(vec3(0.05, 0.035, 0.01)), pale.mul(u.glow));
  m.opacityNode = mask.mul(max(max(u.swirl, u.glow.mul(pale).mul(0.7)), u.carryOn.mul(near)));
  const g = new THREE.RingGeometry(0.3, IN + 1, 160, 16);
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, m);
  mesh.position.set(C.x, C.y + 0.012, C.z);
  mesh.name = 'coils-sea';
  mesh.renderOrder = -5;
  mesh.frustumCulled = false;
  return { mesh, u };
}

/**
 * The path's ink: a dry, lighter stroke along the coils (uv.x is metres along), drawn out from the rock as far as
 * `reveal` (m), brighter for a stretch ahead of him (`hero`, m along), quieter where he has walked.
 */
export function pathInk(P, T) {
  const u = { reveal: uniform(0), hero: uniform(0), fade: uniform(1) };
  const g = P.ribbon(0.7, 0.035, P.feet + 1.2);
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const p = uv();
  const s = p.x;
  // (a dry brush dragged along the coil: two strokes of the kit's, at different lengths, and the paper's blots; where
  // the brush ran dry the line breaks, for a hand's width, never for so long that it is lost)
  const a = texture(T.stroke, vec2(s.div(6.5), p.y)).a;
  const a2 = texture(T.stroke, vec2(s.div(2.9).add(0.31), p.y.mul(0.8).add(0.1))).a;
  const bl = texture(T.blots, vec2(s.div(9.0), p.y.mul(0.35).add(0.2))).r;
  const drawn = smoothstep(u.reveal, u.reveal.sub(2.5), s);
  const ahead = s.sub(u.hero);
  const near = exp(ahead.mul(ahead).div(-60)).mul(step(-1.5, ahead)); // (a little more ahead of him, no glow)
  const walked = mix(float(0.35), float(1), smoothstep(-10, 0, ahead)); // (quieter behind him)
  // (the coils' own pale, not white: the strands' lightest as painted, a little warm)
  m.colorNode = vec3(0.4, 0.34, 0.25);
  const across = smoothstep(0.0, 0.3, p.y).mul(smoothstep(1.0, 0.7, p.y)); // (no ruled edge: it thins to its sides)
  const dry = smoothstep(0.2, 0.6, a.mul(a2).add(bl.sub(0.5).mul(0.45))).mul(smoothstep(0.02, 0.3, a));
  m.opacityNode = dry.mul(across.mul(0.7).add(0.3)).mul(drawn).mul(float(0.36).add(near.mul(0.16))).mul(walked).mul(u.fade);
  const mesh = new THREE.Mesh(g, m);
  mesh.name = 'coils-path';
  mesh.renderOrder = -4;
  mesh.frustumCulled = false;
  return { mesh, u };
}

/**
 * The coil's wake while it carries him: pale strands drawn out behind him along the path, streaming (uv.x is metres
 * along; `hero` his place along it, `flow` how far the ink has run, `on` 0..1).
 */
export function wake(P, T) {
  const u = { hero: uniform(0), flow: uniform(0), on: uniform(0) };
  const g = P.ribbon(1.6, 0.04, P.land);
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const p = uv();
  const back = u.hero.sub(p.x); // (metres behind him)
  const len = smoothstep(-0.8, 0.6, back).mul(smoothstep(9, 1.5, back));
  const st = texture(T.stroke, vec2(p.x.sub(u.flow).div(3.2), p.y.mul(1.7).sub(0.35))).a;
  const st2 = texture(T.stroke, vec2(p.x.sub(u.flow.mul(1.3)).div(1.9).add(0.5), p.y.mul(2.3).sub(0.65))).a;
  const across = smoothstep(0.0, 0.35, p.y).mul(smoothstep(1.0, 0.65, p.y));
  m.colorNode = vec3(0.55, 0.47, 0.34);
  m.opacityNode = max(st, st2.mul(0.8)).mul(across).mul(len).mul(u.on).mul(0.55);
  const mesh = new THREE.Mesh(g, m);
  mesh.name = 'coils-wake';
  mesh.renderOrder = -3.8;
  mesh.frustumCulled = false;
  return { mesh, u };
}

const flat = (w, h, mat, name, order) => {
  const g = new THREE.PlaneGeometry(w, h);
  g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, mat);
  m.name = name;
  m.renderOrder = order;
  m.frustumCulled = false;
  return m;
};

/** A gold glint: a short stroke lying on the path, its thick head forward (along +x before it is turned). */
export function glint(T) {
  const mat = new THREE.MeshBasicMaterial({ map: T.glint, color: new THREE.Color(1.0, 0.6, 0.16), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  const m = flat(3.4, 0.3, mat, 'coils-glint', -2);
  m.geometry.scale(-1, 1, 1); // (the stroke's thick end first)
  return m;
}

/** One ripple of pale ink, flat on the sea. */
export function ripple(T) {
  const mat = new THREE.MeshBasicMaterial({ map: T.ripple, color: new THREE.Color(0.9, 0.84, 0.7), transparent: true, opacity: 0, depthWrite: false, fog: false });
  return flat(1, 1, mat, 'coils-ripple', -3);
}

/** A blot of ink settling on the sea. */
export function blot(T) {
  const mat = new THREE.MeshBasicMaterial({ map: T.blot, color: new THREE.Color(0.05, 0.045, 0.04), transparent: true, opacity: 0, depthWrite: false, fog: false });
  return flat(1, 1, mat, 'coils-blot', -6);
}

/**
 * The pearl: the painting's own pearl (its pixels, cut round with a soft edge), on a card that always faces the eye.
 * P0 is its middle in the world and R its radius (m); laid over the painted one it is exactly the painting. `lift`
 * warms it a little as it is lifted; `size` is its radius now (m; the card is scaled to it).
 */
export function pearl(painting, shot, P0, R, T) {
  // round 2 (the judges: "a flat grey 3D ball pasted on the ink", mottled, a face in it): the painted pearl as the
  // painting draws it, no larger, its own shading softened (five taps of the painting, so neither the paper's grain nor
  // the blots of its highlight read as features), a soft edge, and round it the kit's bled wash blot (K10-1,
  // coils-glow.png) as its glow, warm white, faint
  const K = 1.5; // (the card holds the pearl and its glow round it; the pearl itself is 1/K of it)
  const c = shot.project(P0);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(shot.cam.quaternion);
  const e = shot.project(P0.clone().addScaledVector(right, R));
  const ru = (e.u - c.u) * K; // (the card's half width, in shares of the painting's width)
  const rv = ru * shot.aspect; // (and height, in shares of its height)
  // dull: how far its highlight is pressed down (0 as painted); white: 0..1 its light leaving it (the taking);
  // op: its opacity; glow: its glow's strength (1 as it lies)
  const u = { dull: uniform(0), white: uniform(0), op: uniform(1), glow: uniform(1) };
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false });
  const p = uv();
  const read = paintingOf(painting);
  const q = vec2(float(c.u - ru).add(p.x.mul(2 * ru)), float(1 - (c.v + rv)).add(p.y.mul(2 * rv)));
  const du = (ru / K) * 0.14;
  const dv = (rv / K) * 0.14;
  const col = read(q).mul(0.4)
    .add(read(q.add(vec2(du, 0))).mul(0.15)).add(read(q.sub(vec2(du, 0))).mul(0.15))
    .add(read(q.add(vec2(0, dv))).mul(0.15)).add(read(q.sub(vec2(0, dv))).mul(0.15));
  const d = length(p.sub(0.5)).mul(2 * K); // (1 at the pearl's edge)
  const lum = dot(col, vec3(0.299, 0.587, 0.114));
  const mid = vec3(0.42, 0.38, 0.3);
  const hi = smoothstep(0.32, 0.75, lum);
  const base = mix(col, mix(col, mid.mul(1.12), hi.mul(0.6)), u.dull);
  const warm = vec3(1.0, 0.95, 0.84);
  const body = mix(base, warm, u.white);
  // (its glow: the kit's blot, laid round it, strongest at its rim)
  const gA = T ? texture(T.glow, p).a : smoothstep(K, 1.0, d);
  const glowA = gA.mul(smoothstep(0.92, 1.12, d)).mul(0.32).mul(u.glow);
  const edge = smoothstep(1.04, 0.9, d);
  m.colorNode = mix(warm.mul(0.92), body, edge);
  m.opacityNode = edge.add(glowA.mul(float(1).sub(edge))).min(1).mul(u.op);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2 * K, 2 * K), m);
  mesh.name = 'coils-pearl';
  mesh.renderOrder = 4;
  mesh.frustumCulled = false;
  return { mesh, u };
}

export function halo(T) {
  // (a small white light, soft: the pearl on its way into his palm)
  const mat = new THREE.MeshBasicMaterial({ map: T.glow, color: new THREE.Color(1.0, 0.97, 0.9), transparent: true, opacity: 0, depthWrite: false, fog: false });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  m.name = 'coils-halo';
  m.renderOrder = 5;
  m.frustumCulled = false;
  return m;
}

/**
 * The light lifted out of the ink round him, as a painter leaves paper round a figure on a dark wash: a pale oval on
 * the coils under him and a softer one standing behind him, both ragged at the edge (the paper's blots), warm. Laid in
 * `under`, so he is drawn over it. { ground, back, u: { op } }; `back` faces the eye (the caller turns it).
 */
export function liftWash(T) {
  const u = { op: uniform(0), drift: uniform(0) };
  // (each is the kit's wash blot, K10-1 (coils-blot.png), as it was painted: lifted out, so it shows paper where the
  // blot holds ink; the back one mirrored, so the two never repeat each other)
  const make = (sx, sy, cy, strength, seed) => {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const p = uv();
    const q = p.sub(vec2(0.5, cy)).div(vec2(sx, sy)).add(0.5);
    const bq = seed > 0.3 ? vec2(float(1).sub(q.x), q.y) : q;
    const inB = step(0, q.x).mul(step(q.x, 1)).mul(step(0, q.y)).mul(step(q.y, 1));
    const a = smoothstep(0.02, 0.6, texture(T.blot, bq).a).mul(inB);
    const n2 = texture(T.blots, p.mul(3.1).add(seed * 1.9)).r;
    m.colorNode = vec3(0.36, 0.3, 0.21).mul(float(0.94).add(n2.mul(0.1)));
    m.opacityNode = a.mul(strength).mul(u.op);
    return m;
  };
  const gg = new THREE.PlaneGeometry(1, 1);
  gg.rotateX(-Math.PI / 2);
  const ground = new THREE.Mesh(gg, make(1, 1, 0.5, 0.52, 0.11));
  ground.name = 'coils-lift-ground';
  ground.renderOrder = -3.6;
  ground.frustumCulled = false;
  const back = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), make(1.0, 1.0, 0.42, 0.3, 0.53));
  back.name = 'coils-lift-back';
  back.renderOrder = -3.5;
  back.frustumCulled = false;
  return { ground, back, u };
}

/**
 * The ending's wash: ink spreading from the pearl's empty place across the picture, its edge bleeding into the paper
 * (a card over the whole painting, laid `over`). `r` how far it has spread (in the painting's heights from that place),
 * `op` its strength. At = the place, in shares of the painting (u, v from the top).
 */
export function endWash(shot, T, at, dist) {
  const u = { r: uniform(0), op: uniform(1), full: uniform(0), size: uniform(2) };
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false });
  const p = uv();
  // (the kit's wash blot, K10-1 (coils-blot.png), laid over the frame with its middle on the pearl's place, `size`
  // painting heights across, and grown by its own values: its darkest pixels first, `r` 0..1 how far down its values
  // the ink has run. The wash sheet K10-2 (blots.jpg) gives the soaked-in body its grain)
  // (the blot's darkest place, (0.637, 0.605) of it as painted, laid on the pearl's place; read from a smaller copy
  // of itself, so that, laid this large, its fine grain never shows as squares)
  const bq = p.sub(vec2(at[0], 1 - at[1])).mul(vec2(shot.aspect, 1)).div(u.size).add(vec2(0.637, 0.605));
  const inB = step(0, bq.x).mul(step(bq.x, 1)).mul(step(0, bq.y)).mul(step(bq.y, 1));
  // (its values, with the order they are reached in leant toward nearness to the pearl's place, so that it starts
  // there: a blot's darkest pixels are not all at its middle)
  const near = float(1).sub(length(bq.sub(vec2(0.637, 0.605))).mul(2.2)).max(0);
  const v = texture(T.blot, bq).level(2.5).a.mul(1.25).mul(0.5).add(near.mul(0.5)).mul(inB).mul(0.62);
  const n2 = texture(T.blots, p.mul(vec2(5.3, 3.0)).add(vec2(0.7, 0.1))).r;
  const thr = float(1).sub(u.r).mul(0.6);
  const fringe = smoothstep(thr.sub(0.03), thr.add(0.08), v);
  const body = smoothstep(thr.add(0.04), thr.add(0.22), v);
  // (a wash, not a lid: the picture shows through it as it spreads; only `full` closes it at the last)
  const ink = mix(vec3(0.035, 0.03, 0.023), vec3(0.012, 0.01, 0.008), body.add(u.full).min(1));
  m.colorNode = ink.mul(float(0.9).add(n2.mul(0.2)));
  m.opacityNode = mix(fringe.mul(0.45).add(body.mul(0.4)).min(0.82), float(1), u.full).mul(u.op);
  const mesh = shot.card(0, 0, 1, 1, dist, m);
  mesh.name = 'coils-endwash';
  mesh.renderOrder = 20;
  mesh.frustumCulled = false;
  return { mesh, u };
}
