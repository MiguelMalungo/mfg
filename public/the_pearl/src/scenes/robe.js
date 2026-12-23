/*
 * The mirror (scene `robe`, chapter 6c; SCRIPT.md chapter 6, briefs/robe.md, robe-round2.md and the lead's ruling at
 * its end). The chapter calls it in the poem's order:
 *   const still = await mirror(E, { lines, onPour });  ...the robe's speech...  await still.reach();
 * (play(E, o) runs it all through without the pause.)
 *
 * To its target (briefs/robe-target.md, target-method.md; refs/moments/M4c-mirror-4.jpeg), one thing at a time:
 *   1. come     he comes in under the robe to where the target has him, between the twins ("run to it" over him)
 *   2. raise    'raise your hand' (the act): his hand goes up; form: the gold figure forms facing him, his own model
 *               posed as he is, mirrored, in the robe's full gold, a soft light round it; LINES.mirror
 *   3. beat     the frame holds on the target's picture (BEAT s): the robe, the twins, he with his hand raised, his gold
 *               image, their hands almost touching, its gold reflection in the quay under it; wide the painting's whole
 *               view, tall the tall slice (the painting's whole height) holding the twins and the robe above them:
 *               no band (the lead's rule, 12-14). LINES.divided as it ends.
 *      still    (mirror() resolves here) it stands facing him and breathes, for the robe's speech
 *   4. reach    (still.reach()) it goes to him, the gold begins to leave the painted robe in blooms; LINES.yearning
 *      pour     one fall of gold from the robe's lower front onto his shoulders, the figure steps into him, he wears
 *               robe.glb in the full gold (o.onPour(E.hero) if given); the frame close on him, then back to the
 *               scene's own framing for the closing hold, and the full gold eases to old gold. LINES.poured, arrayed.
 *               Resolves {}. The painted robe hangs emptied (robe-emptied stays laid) unless o.emptied === false;
 *               unrobe(E) takes it and the dress away again.
 * Read from the place's marks: the twins (treasurer_l, treasurer_r: the target's places between them), robe_middle's
 * px_box and robe_hem. Without the twins, the figure stands at o.at or the mark `mirror`, else o.gap ahead.
 * The figure: SkeletonUtils.clone of the prince himself (his whole outline, so it reads as him), painted with the
 * robe's gold cloth and marked as a figure for the look (E.look.figure). It sits under a group whose matrix is the
 * reflection in the mirror plane, and each frame its bones copy his by name after his own animation has run.
 * Ink (the pool, the pull, the drops and streams, the grey) goes through E.ink, and all but the grey is taken away.
 *
 * Options: lines (default true), onPour(hero), at ({x, z}: where the figure stands, over the mark), gap, emptied,
 * moment (an object this fills with its debug state, for tests: phase, moved, raised, dist, mirrorErr, measure()...).
 *
 * The plate round (12-14 night, the lead's ruling for a small room: no paper; briefs/robe-state.md "Plate round" and
 * "Plate round 2"): the room's painting is the target with the event erased (places A: assets/paintings/robe.jpg is
 * M4c-mirror-4-empty, robe-plate.jpg M4c-mirror-4-plate, the shot the whole painting), so the event is a dissolve that
 * stays (plate.js `stay`, as the promise's round 13):
 *   - he walks the room's own floor to the painted boy's place (feet at px PLATE.boy), facing the double;
 *   - at 'form' (the act answered, his hand up: where the double appears) robe-plate.jpg dissolves in over 1 s as a
 *     form-b card under him; at its end the room's own painting texture takes the plate's picture and the card goes.
 *     It stays: no dissolve back. Desk holds still; a phone's slice eases toward the double (1.5 s), holds for the
 *     verse, and eases back. He is held (hands().still: E.heldStill) from his arrival to the reach, backlit (look.backlit) as the
 *     painting lights him: from behind, the bright mist at his back, as it paints the boy. The code-drawn double (its
 *     reflection, its light, its drops, round 2's key picture) is not drawn while the plate is there: its code stays,
 *     unused;
 *   - after the mirror the plate holds through the reach; as the robe pours over him the double leaves the picture:
 *     the room's painting goes back to the empty picture under the card, which thins away over 1.6 s (it goes into
 *     him). dropPlates() (the run's end, unrobe(), the chapter's leave) puts robe.jpg back.
 * Judge round 1 (review/game/quick-plates-1, sheet 5; robe-state.md "Judge round 1"):
 *   - the painted robe stays as painted: no drain, no mask, nothing code-drawn over it (the code-drawn drain blotted it
 *     into "a flat beige robe-shaped block"); the verse cards keep off it (its box goes to ui.figures with the others);
 *   - he is grown to the double's height in the painting (PLATE.doubleH) under the dissolve, as coils.js and court.js
 *     scale him (his root and hero.height; his outline the same), and back as the frame opens after the pour;
 *   - the full gold on him is his ink robe's own paint lifted to gold, not a flat tint (wornMaterial, ROBE_INK).
 */
import * as THREE from 'three/webgpu';
import {
  texture, positionGeometry, positionWorld, uv, vec2, vec3, float, uniform, normalView, frontFacing, mix, smoothstep, select, abs, dot,
  normalize, sin, mx_noise_float, atan,
} from 'three/tsl';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { every, hands, prompt, shotOf, paint, exists, inkMat, clamp, smooth, lerp } from './kit.js';
import { plate } from './plate.js';
import { LINES, OWN } from './lines.js';
import { makeSound } from './sound.js';
import { loadInk, makeDrain, makeFall } from './robe/ink.js';
import { arrived } from '../ahead.js';

const V3 = THREE.Vector3;
const Q = THREE.Quaternion;
const DIR = 'src/scenes/standin/';
const ROBE_GLB = 'assets/hero/robe.glb';
// where the robe hangs in the painting, and the patch that paints over it (tools/robe-cut.py prints these)
const CLOTH = [0.25137, 0.2598, 0.38462, 0.81618];
const UNDER = [0.23352, 0.25245, 0.40247, 0.84804];
const GOLD = new THREE.Color(0xc98f2e);
const PALE = new THREE.Color(0xf3d58a);
const HIDE_WHEN_WORN = ['tunic', 'trousers', 'belt'];

const MIN_HALF = 1.0; // the most he is kept from the mirror (they stand 2 m apart at the closest; less in a short gap)
const GAP_MIN = 1.2; // the least distance between him and it at the start (m)
const ARM = 0.95; // the pour begins at this distance (m, centre to centre)
// the pour, in seconds from its start: the fall's head lands on his shoulders, the robe comes onto him from the
// shoulders down, the fall's tail lets go, his feet are his again, and the frame (held close on him) lets go
const CLOSE_POUR = 0.6; // (the least share of the painting's height shown while it pours over him: the lead's floor)
// (round 4: the fall full from land to tail, 2.5 s; from `open` the frame eases back to the scene's own framing, the
// closing hold of him gold under the drained robe; from `blaze` the full gold eases to old gold over 3 s; then the end)
const POUR = { land: 0.7, robeFrom: 0.8, robeTo: 3.8, tail: 3.2, free: 4.2, open: 5.0, opened: 7.0, blaze: 8.0, end: 11.2 };
// the target (refs/moments/M4c-mirror-4.jpeg, briefs/robe-target.md, 12-10): the two of them under the robe's hem,
// halfway 0.4725 of the way from the left twin to the right, facing, their hands almost touching: from his middle to
// its middle 0.6 of his height (target px 436 and 483, he 72 px tall, the twins at 342 and 585)
const TARGET = { mid: 0.485, gapH: 0.6 }; // (mid 0.4725 showed their middle at 0.46 of the way: target 0.4835)
// the gold figure as the target has it (sRGB 0.96 0.78 0.46, lighter than the air round it): the gold wornMaterial is
// given (the look lifts and greys a figure: 0.36 0.2 0.055 showed 0.59 0.48 0.33, darker than the air; 1.0 0.72 0.33 a
// cream)
// (round 1 of 2, 12-14: [1.05, 0.62, 0.13] showed 0.79 0.68 0.48 against the target's 0.87 0.72 0.46: warmer, brighter)
const FIG_GOLD = [1.45, 0.76, 0.1]; // ([1.3, 0.72, 0.11] showed 0.82 0.705 0.47, still short of the target's red)
const FIG_CORE = [1.55, 1.15, 0.5]; // (round 2: its light cream core, the target's sRGB 0.96 0.78 0.46 at its lightest)
// its reflection in the quay (the target's: sRGB 0.62 0.46 0.21 to 0.69 0.51 0.23 on the quay's 0.06), under it only
const QUAY_GOLD = [0.6, 0.32, 0.065]; // ([0.4, 0.21, 0.045] read 0.39 0.31 0.17 under it, the target's 0.63 0.47 0.22)
const BEAT = 3.5; // (seconds the frame holds on the target picture)
// his backlit dark against the bright air behind him, as the target paints the boy: the look's own call where it has
// one (proposals/backlit.patch), eased (as promise.js); in from his arrival, out as his image goes to him
const BACK_EASE = 0.8;
// (look 2: "both attendants are black silhouettes, while he is lit flat from the front in pale grey". The plate round:
// backlit through the whole moment, eased in at its start and given back (0) at its end, as promise.js; 1 is the rule
// for a backlit room, 1.43 the old whole; the value measured against the attendants in a frame of the beat)
const BACKLIT = 1.43;
// (look 2, proof via play: the press word "read as a label, not ink", pale over the left attendant. In the plate round
// it lies beside the event, off every figure: on the dark quay to the right of the double's reflection, between it
// and the right twin (painting px: its middle across, its top row), only while the press is wanted)
const WORD_AT = [533, 748];
const WORD_REFL = [458, 503]; // (the double's reflection across the quay, painting px)
// (tall, 12-14: the slice's middle, painting px: between the twins (577 and 827 in the key picture) under the robe
// (607..799 across), the painting's whole height; eased in from the window the moment finds over SLICE_EASE s)
const SLICE = [463, 408]; // (round 2 of the plate round: the whole painting's px, between its twins)
const SLICE_EASE = 1.5;
const CLOSE_HOLD = 0.5; // (tall: the closing hold's share of the painting's height, and where his feet stand down it)
const FEET_HOLD = 0.78;
// the plate round: the room's second picture (places A's), and the places in it (px of 1456 x 816, measured on the
// gallery's files: the boy's feet x 437, row 741; the double 462..500, feet 741; the twins 342 and 585)
const PLATE = {
  plate: 'assets/paintings/robe-plate.jpg',
  room: /assets\/paintings\/robe\.jpg$/, // (the room whose painting is its empty picture)
  boy: [437, 741], // (the painted boy's feet: where he stands, live)
  double: [481, 741], // (the painted double's feet: where the mirror's plane puts its image)
  twins: [342, 585], // (the picture's twins: the tall slice's middle between them)
  // (judge round 1: the double's height in robe-plate.jpg, measured against robe.jpg: crown ~660, feet on the quay 741
  // (the painted boy of the target is 79 with his hair); he is grown to it while it stands before him: 48 px at the
  // room's own scale, "half the height of his own golden mirror figure")
  doubleH: 80,
  growMost: 2.2,
  inSec: 1.0, // (the event's dissolve)
  hold: 6.0, // (with inSec: the verse's 7 s, LINES.mirror; a phone's glance comes back by its end)
};
// (the plate's picture, asked for once, so the event's swap has it ready: but not as the module loads. The hall
// imports this file for the robe he wears there, and every first visit paid 1.8 MB for chapter 6's picture before the
// title. Asked for when the mirror is made ready, 12-15; by then ahead.js has it here, brought while he is in this
// room, 12-23: it was a timer's before, a minute into the game, and took the line from whatever place he was in then)
let PLATE_IMG = null;
const plateImage = () =>
  (PLATE_IMG ||= typeof Image === 'undefined' ? Promise.resolve(null) : (async () => {
    const im = new Image();
    im.src = await arrived(PLATE.plate);
    return im.decode().then(() => im, () => null);
  })());
/** The room's painting back to its own picture, the card taken away, the chapter's leave given back. */
function dropPlates(E, ch = E.chapter, keep = false) {
  const P = ch?.__robePlates;
  if (!P) return;
  ch.__robePlates = null;
  // (judge round 1: his own size and the words' figures back, should the moment be left before its end; `keep`: the
  // run's own end, which eases them back itself, after())
  if (!keep) {
    unGrow(E);
    P.unfigs?.();
  }
  P.card?.dispose();
  if (P.tex && P.orig) {
    P.tex.image = P.orig;
    P.tex.needsUpdate = true;
  }
  if (ch.leave === P.leave) ch.leave = P.leave0;
}
/** (judge round 1) His own size back at once, and any ease of it stopped. */
function unGrow(E) {
  const g = E.hero?.__robeGrow;
  if (!g) return;
  E.hero.__robeGrow = null;
  g.stop?.();
  E.hero.root.scale.copy(g.s0);
  E.hero.height = g.h0;
}
const GROW_BACK = 3.0; // (s after the moment: he goes back to the room's scale as the camera eases to the room's framing)
const CLOSE_MIRROR = 0.8; // (wide: while it is his mirror the frame shows this share of the scene's own height: 1.25 times closer)

// (repair pass: when the gold reaches each place of a figure, round it and down it: the kit's own drips (K05), cut by
// robe/target-cut.py, so the robe comes onto him, and the double forms, in strokes running down his shape)
let RUNS = null;
const runsTex = () => {
  if (!RUNS) {
    RUNS = new THREE.TextureLoader().load('src/scenes/robe/cut/robe-runs.png');
    RUNS.wrapS = THREE.RepeatWrapping;
    RUNS.colorSpace = THREE.NoColorSpace;
  }
  return RUNS;
};
const short = (n) => n.replace(/^mixamorig\d*:?/i, '');
function bonesOf(root) {
  const m = new Map();
  root.traverse((o) => {
    if (o.isBone) m.set(short(o.name), o);
  });
  return m;
}
/** [source, destination] for every destination bone that has a source of the same name. */
function pairsOf(src, dst) {
  const s = bonesOf(src);
  const out = [];
  for (const [n, b] of bonesOf(dst)) if (s.has(n)) out.push([s.get(n), b]);
  return out;
}

/* ───────── posing by aim (world space, whatever the rig's own axes) ───────── */
const _a = new V3();
const _b = new V3();
const _qw = new Q();
const _qp = new Q();
const _d = new Q();
const _full = new Q();
const ID = new Q();
/** Turns `bone` (by a share k) so that it points from itself toward its `child` along the world direction `dir`. */
function aim(bone, child, dir, k) {
  if (!bone || !child || !bone.parent || k <= 1e-3) return;
  bone.getWorldPosition(_a);
  child.getWorldPosition(_b);
  _b.sub(_a);
  if (_b.lengthSq() < 1e-12) return;
  _full.setFromUnitVectors(_b.normalize(), dir);
  _d.slerpQuaternions(ID, _full, k);
  turnWorld(bone, _d);
}
/** Applies a world rotation q to a bone (before its own), written back as its turn inside its parent. */
function turnWorld(bone, q) {
  bone.getWorldQuaternion(_qw);
  bone.parent.getWorldQuaternion(_qp);
  bone.quaternion.copy(_qp.invert().multiply(_d.copy(q).multiply(_qw)));
  bone.updateMatrixWorld(true);
}

/* ───────── the painted robe, read from the painting (round 3) ───────── */
const ss = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
/** A box blur of radius r over a w x h field (twice separable, running sums). */
function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  const n = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    const o = y * w;
    let s = 0;
    for (let x = -r; x <= r; x++) s += src[o + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      tmp[o + x] = s / n;
      s += src[o + Math.min(w - 1, x + r + 1)] - src[o + Math.max(0, x - r)];
    }
  }
  for (let x = 0; x < w; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      out[y * w + x] = s / n;
      s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x];
    }
  }
  return out;
}
/**
 * The painted robe's own outline, read from the painting's pixels inside its box (the marks' px_box, in the
 * painting's pixels): where it is gold (saturated, the paper and the hills are not), cleaned of specks and its seam
 * closed, then feathered by a few pixels, so the drained robe has the painting's outline and never a card's edge.
 * Returns { tex (R: the robe, feathered; G: its outline), paper (the paper's own tone round it, linear), gold (the
 * robe's own gold, linear), lum (the robe's mean light, linear) }, or null where the pixels cannot be read.
 */
function robeMaskOf(img, box, scale) {
  try {
    const x0 = Math.max(0, Math.floor(box[0] * scale));
    const y0 = Math.max(0, Math.floor(box[1] * scale));
    const w = Math.max(8, Math.ceil(box[2] * scale) - x0);
    const h = Math.max(8, Math.ceil(box[3] * scale) - y0);
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, x0, y0, w, h, 0, 0, w, h);
    const px = cx.getImageData(0, 0, w, h).data;
    const g = new Float32Array(w * h);
    const paper = [0, 0, 0];
    let pn = 0;
    for (let i = 0; i < w * h; i++) {
      const r = px[i * 4] / 255, gg = px[i * 4 + 1] / 255, b = px[i * 4 + 2] / 255;
      const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      const sat = (mx - mn) / Math.max(mx, 1e-3);
      g[i] = ss(0.48, 0.6, sat) * ss(0.06, 0.14, mx);
      if (g[i] < 0.02 && mx > 0.55 && sat < 0.47) (paper[0] += lin(r)), (paper[1] += lin(gg)), (paper[2] += lin(b)), pn++;
    }
    // (a median of sorts, twice: specks of paper go, the seam and the dark folds close)
    let m = boxBlur(g, w, h, 3).map((v) => (v > 0.5 ? 1 : 0));
    m = boxBlur(m, w, h, 3).map((v) => (v > 0.5 ? 1 : 0));
    const gold = [0, 0, 0];
    let gn = 0;
    for (let i = 0; i < w * h; i++) {
      if (!m[i] || g[i] < 0.9) continue;
      gold[0] += lin(px[i * 4] / 255);
      gold[1] += lin(px[i * 4 + 1] / 255);
      gold[2] += lin(px[i * 4 + 2] / 255);
      gn++;
    }
    if (gn < 50) return null;
    const dil = boxBlur(m, w, h, 2).map((v) => (v > 0.15 ? 1 : 0)); // (two pixels out: the feather lies on the paper)
    const f = boxBlur(boxBlur(dil, w, h, 2), w, h, 2);
    const data = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const v = f[y * w + x];
        const j = ((h - 1 - y) * w + x) * 4; // (row 0 is the foot: v = 0 at the bottom, as the card's uv)
        data[j] = Math.round(v * 255);
        data[j + 1] = Math.round(clamp(4 * v * (1 - v)) * 255);
        data[j + 3] = 255;
      }
    const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat);
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    const gl = gold.map((v) => v / gn);
    return {
      tex,
      paper: pn > 30 ? paper.map((v) => v / pn) : [0.45, 0.3, 0.16],
      gold: gl,
      lum: 0.2126 * gl[0] + 0.7152 * gl[1] + 0.0722 * gl[2],
    };
  } catch {
    return null;
  }
}

/**
 * The gold he wears (robe.glb on him): the painted robe's own gold, the robe's folds (its own paint's light) darker,
 * its hem and its trim lighter; it comes onto him from the shoulders down (uIn 0 none, 1.3 all), its wet front pale.
 */
// (true once robe.glb is the ink-and-gold-leaf robe: its everyday look is its own paint; false: the flat old gold)
const ROBE_INK = true;
function wornMaterial({ map, bbox, gold, pale, trim = false, tone = null, core = null }) {
  const uIn = uniform(1.3);
  // (uBlaze 1: the full gold, for the one breath in the mirror when the gold comes onto him; 0: old gold sitting in
  // the place's ink, the robe's everyday look. uTone: what the place does to a figure where he stands, each frame)
  const uBlaze = uniform(0);
  const uTone = uniform(new THREE.Color(1, 1, 1));
  if (tone) uTone.onFrameUpdate(() => { const t = tone(); if (t) uTone.value.copy(t); return uTone.value; });
  const size = bbox.getSize(new V3());
  const min = bbox.min;
  const tall = Math.max(size.y, 1e-6);
  const pv = positionGeometry.y.sub(min.y).div(tall); // 0 at the hem, 1 at the collar
  // (round 4: its paint read soft, from a lower mip, and its folds shallower: close up it is a wash, not a brocade)
  const L = map ? dot(texture(map, uv()).level(float(3)).rgb, vec3(0.2126, 0.7152, 0.0722)) : float(0.02);
  const fold = smoothstep(0.002, 0.06, L).mul(0.24).add(0.76); // (its folds darker; its lights never past the gold)
  const Ld = normalize(vec3(-0.35, 0.6, 0.72));
  const lam = dot(normalView, Ld).mul(0.5).add(0.5);
  const shade = mix(float(0.74), float(1.0), lam);
  const G = vec3(...gold);
  const P = vec3(...pale);
  const base = trim ? mix(G, P, 0.22) : G;
  const hemK = float(1).sub(smoothstep(0.0, 0.16, pv));
  let col = base.mul(fold).mul(shade);
  col = mix(col, G.mul(1.25), hemK.mul(0.5)); // (the hem a little lighter)
  const n = mx_noise_float(positionGeometry.sub(vec3(min.x, min.y, min.z)).div(tall).mul(6.5)).mul(0.5).add(0.5);
  // (the shoulders first, in strokes running down him: round him (x) and down him (y) through the kit's drips)
  const ctr = bbox.getCenter(new V3());
  const around = atan(positionGeometry.z.sub(ctr.z), positionGeometry.x.sub(ctr.x)).div(Math.PI * 2).add(0.5);
  const runs = texture(runsTex(), vec2(around.mul(2), pv)).r;
  const s = runs.mul(0.85).add(n.mul(0.15));
  const inA = smoothstep(s.sub(0.05), s.add(0.05), uIn);
  const wet = float(1).sub(smoothstep(0.0, 0.1, uIn.sub(s))).mul(inA);
  col = mix(col, P, wet.mul(0.55));
  // (old gold: darker, half its saturation, its folds kept, and a few small lights where the cloth turns to the light,
  // all of it in the place's tone; the robed figure on the palace stair, refs/gallery/06-palace-stair-1.jpeg)
  const lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  const uOldSat = uniform(0.9), uOldK = uniform(0.24); // (how much of its colour and its light old gold keeps)
  const dull = mix(vec3(lum, lum, lum), col, uOldSat).mul(uOldK);
  const glint = smoothstep(0.9, 0.99, lam).mul(smoothstep(0.55, 0.8, n)).mul(0.22);
  // (12-14, the lead's word via the character session: robe.glb is repainted as an umber-black ink robe with broken
  // gold leaf, from refs/gallery/05-prince-glory-*; its everyday look then takes its colour from that paint itself, in
  // the place's tone, with the glint kept; the full gold, blaze 1, stays for the mirror only. ROBE_INK switches it on
  // once the new robe.glb is in.)
  const inked = ROBE_INK && map && !core;
  const paint0 = inked ? texture(map, uv()).level(float(1.5)).rgb : null;
  const painted = inked ? paint0.mul(shade) : null;
  const old = (inked ? painted : dull).add(G.mul(glint)).mul(uTone);
  if (inked) {
    // (judge round 1: the full gold read "a flat yellow ... a tint, not paint" (sheet 5, 24 to 28). Now it is the ink
    // robe's own paint lifted to gold: its light (its leaf, its washes, its dark strokes; linear, the texture's mean
    // 0.03) sets how bright the gold is at each place, from umber in its strokes to pale leaf, and the gold itself a
    // little greyer than the painted robe's)
    const pl = dot(paint0, vec3(0.2126, 0.7152, 0.0722));
    const lift = pl.div(0.03).sqrt().clamp(0.28, 1.7);
    const gl = dot(G, vec3(0.2126, 0.7152, 0.0722));
    const leaf = mix(vec3(gl, gl, gl), G, 0.78).mul(lift).mul(shade);
    // (where the paint is dark the stroke keeps its own umber under the gold)
    const inkGold = mix(paint0.mul(1.6), leaf, smoothstep(0.004, 0.03, pl).mul(0.75).add(0.25));
    col = mix(inkGold, P, wet.mul(0.45));
  }
  col = mix(old, col, uBlaze);
  const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  if (core) {
    // (the mirror figure only, round 2: the target's double has a light cream core and soft gold toward its edges,
    // and its outline is soft: where it turns from the eye it thins)
    const face = abs(normalView.z);
    col = mix(col, vec3(...core), face.mul(face).mul(0.42)); // ([1.6, 1.25, 0.62] at 0.6 read 0.83 0.74 0.55: too pale
    m.colorNode = col;
    m.transparent = true;
    m.depthWrite = true;
    m.opacityNode = inA.mul(smoothstep(0.04, 0.42, face).mul(0.7).add(0.3));
  } else {
    m.colorNode = select(frontFacing, col, vec3(0.07, 0.05, 0.03));
    m.opacityNode = inA;
    m.alphaTest = 0.5;
  }
  m.fog = false;
  m.userData.u = { uIn, uBlaze, uTone, uOldSat, uOldK };
  m.userData.gilded = true;
  return m;
}
/**
 * Gives robe.glb on him (when he wears it) the robe's gold, as the mirror figure is drawn: in the wash look a figure
 * is drawn dark, and the robe must read gold on him. For the play session after a reload: `gildRobe(E)` once robe.glb
 * is on him again. Returns set(k) (how far it has come onto him, 0 to 1.3), or null when he does not wear it;
 * set.blaze(k): 0 old gold in the place's light (the default, wherever the robe is worn), 1 the full gold (the
 * mirror's one breath, when the gold comes onto him).
 * The place's tone: E.look.figureTone(point) where the look gives one (what the place does to a figure there), else
 * E.toneAt(point), else none.
 */
export function gildRobe(E, { gold = null, pale = null, shown = 1.3, blaze = 0 } = {}) {
  const g = E.hero?.worn?.robe?.group;
  if (!g) return null;
  const G = gold || E.hero.__robeGold || [GOLD.r * 1.1, GOLD.g * 1.1, GOLD.b * 1.1];
  const P = pale || [PALE.r, PALE.g, PALE.b];
  const mats = [];
  g.traverse((o) => {
    if (!o.isMesh) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const list = [].concat(o.material).map((m) => {
      if (m?.userData?.gilded) return m;
      const nm = m.name;
      const nw = wornMaterial({ map: m?.map || null, bbox: o.geometry.boundingBox, gold: G, pale: P, trim: /trim/i.test(nm || ''), tone: robeTone(E) });
      nw.name = nm;
      return nw;
    });
    mats.push(...list);
    o.material = Array.isArray(o.material) ? list : list[0];
  });
  E.look?.figure?.(g);
  E.hero.__robeGold = G;
  const set = (k) => mats.forEach((m) => (m.userData.u.uIn.value = k));
  set.blaze = (k) => mats.forEach((m) => (m.userData.u.uBlaze.value = k));
  set(shown);
  set.blaze(blaze);
  return set;
}
function robeTone(E) {
  return () => {
    const p = E.hero?.pos;
    if (!p) return null;
    return E.look?.figureTone?.(p) ?? E.toneAt?.(p) ?? null;
  };
}

/* ───────── the dress he keeps ───────── */
/** Takes off the default dress (stand-in gold, or robe.glb's meshes) put on by a pour; nothing if none. */
export function unrobe(E) {
  dropPlates(E);
  unGrow(E); // (the plate round: the pictures laid by the last run, and the chapter's own floor back)
  E.hero.__robe?.undo();
  E.hero.__robe = null;
  const e = E.chapter?.__robeEmptied;
  if (e) {
    e.removeFromParent();
    e.userData.dispose?.();
    E.chapter.__robeEmptied = null;
  }
}
/**
 * Puts the robe on him the way the game wears things (wear.js: robe.glb's armature takes his pose by name each frame,
 * wearUpdate; his tunic, trousers and belt hidden), marked as a figure for the look. False where there is no robe.glb.
 */
async function wearRobe(E, look = {}) {
  if (!(await exists(ROBE_GLB))) return false;
  const W = await import('../wear.js');
  if (!(await W.wear(E, 'robe', true))) return false;
  const w = E.hero.worn?.robe;
  // (gold, as the mirror figure is drawn; it comes onto him from the shoulders down, so what it hides stays shown
  // until it has: cover(k))
  const setIn = gildRobe(E, { ...look, shown: 0 });
  setIn?.blaze?.(1); // (the full gold for the breath it comes onto him)
  const hides = new Set(w?.hides || []);
  const cover = (k) => {
    setIn?.(k);
    const under = k < 1.25;
    E.hero.model.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of [].concat(o.material)) if (m?.name && hides.has(m.name)) m.visible = under;
    });
  };
  cover(0);
  W.wearUpdate(E);
  E.hero.__robe = { kind: 'robe.glb', cover, blaze: (k) => setIn?.blaze?.(k), undo: () => W.wear(E, 'robe', false) };
  return true;
}
function tintStandin(E, k) {
  if (!E.hero.__robe) {
    const mats = [];
    E.hero.model.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        const nm = (m.name || '').toLowerCase();
        if (/skin|hair|eye/.test(nm) || mats.some((x) => x.m === m)) continue;
        mats.push({ m, c: m.color?.clone(), e: m.emissive?.clone() });
      }
    });
    E.hero.__robe = {
      kind: 'standin',
      mats,
      undo() {
        for (const x of mats) {
          if (x.c) x.m.color.copy(x.c);
          if (x.e) x.m.emissive.copy(x.e);
        }
      },
    };
  }
  const gold = new THREE.Color(0.9, 0.64, 0.25);
  const glow = new THREE.Color(0.12, 0.075, 0.012);
  for (const x of E.hero.__robe.mats) {
    if (x.c) x.m.color.copy(x.c).lerp(gold, k);
    if (x.e) x.m.emissive.copy(x.e).lerp(glow, k);
  }
}
/* ───────── the moment ───────── */
export async function play(E, o = {}) {
  const lines = o.lines !== false;
  const M = o.moment || {};
  Object.assign(M, { landed: false, streamMax: 0, phase: 'load', t: 0, moved: 0, raised: 0, stray: 0, dist: 0, mirrorErr: 0, raiseK: 0, heroHandY: 0, figHandY: 0, figure: null, hanging: false, dressed: null });
  const shot = shotOf(E);
  const hero = E.hero;
  const scene = E.chapter.scene;
  M.heroH = +hero.height.toFixed(3);
  const S = makeSound(E);
  const H = hands(E);
  H.still(true);
  E.ink?.ready?.(['under', 'stand', 'over']); // (the passes built ahead, so the pour does not hitch)
  H.catchActs(true);
  // (the plate round: an earlier run's plate away first; whether this run has one: the room's painting is its empty
  // picture and the plate's is there, on the same grid)
  dropPlates(E);
  const plateImg = shot?.size && E.shotCam?.on && PLATE.room.test(String(shot.painting || '')) ? await plateImage() : null;
  // (12-14 22:16 the room's paintings went to twice their size (2912 x 1632; the -1x files beside them): the plate must
  // be the room picture's own size, on the place's grid (shot.size, 1456 x 816) by its aspect)
  const roomImg = E.chapter?.shot?.tex?.image;
  const roomW = roomImg?.naturalWidth || roomImg?.width || 0, roomH = roomImg?.naturalHeight || roomImg?.height || 0;
  const plateOn = !!(plateImg && E.chapter?.shot?.tex && plateImg.naturalWidth === roomW && plateImg.naturalHeight === roomH && Math.abs(roomW / roomH - shot.size[0] / shot.size[1]) < 2e-3);
  // (tall, 12-14 night: the tall slice set at once, before anything is loaded and so before the moment's first drawn
  // frame; the per-frame code below holds it and eases only later moves. The plate round: its middle between the
  // picture's own twins)
  {
    const sc = E.shotCam;
    const mk = E.chapter.marks || {};
    if (sc?.on && sc.toPixel && innerHeight > innerWidth) {
      const tl_ = mk.treasurer_l, tr_ = mk.treasurer_r;
      const sx = plateOn ? (PLATE.twins[0] + PLATE.twins[1]) / 2 : tl_ && tr_ && Number.isFinite(tl_.x) && Number.isFinite(tr_.x) ? (sc.toPixel(tl_.x, hero.pos.y, tl_.z)[0] + sc.toPixel(tr_.x, hero.pos.y, tr_.z)[0]) / 2 : SLICE[0];
      sc.lean([sx, SLICE[1]], 1, 1);
      sc.snap?.(hero, innerWidth / innerHeight);
    }
  }

  /* ── the plate round: the event's card made ready (robe-plate.jpg); at the dissolve's end the room's own painting
     takes its picture and the card goes (the promise's round 13) ── */
  let PL = null; // { d, boy, dbl, event, rec }
  if (plateOn) {
    const ch = E.chapter;
    const [W_, H_] = shot.size;
    const zMid = Number.isFinite(ch.marks?.mirror?.z) ? ch.marks.mirror.z : hero.pos.z;
    const d = shot.project(new V3(hero.pos.x, hero.pos.y, zMid)).d; // (his depth, on the room's floor)
    const boy = shot.toWorld(PLATE.boy[0] / W_, PLATE.boy[1] / H_, d);
    const dbl = shot.toWorld(PLATE.double[0] / W_, PLATE.double[1] / H_, d);
    boy.y = dbl.y = hero.pos.y;
    boy.z = dbl.z = zMid;
    const rec = { card: null, tex: ch.shot.tex, orig: null, leave0: ch.leave, leave: null };
    const swap = async () => {
      if (ch.__robePlates !== rec || E.chapter !== ch) return false;
      rec.orig ??= rec.tex.image;
      rec.tex.image = plateImg;
      rec.tex.needsUpdate = true;
      M.room = 'plate';
      return true;
    };
    const event = await plate(E, null, {
      img: PLATE.plate,
      plateImg: PLATE.plate,
      mode: 'backdrop',
      name: 'robe-plate',
      scene: ch.scene,
      stay: true,
      swap,
      inSec: PLATE.inSec,
      hold: PLATE.hold,
      desk: { push: 0 }, // (a desk holds still)
      // (a phone's slice eases toward the double as it appears, holds for the verse, eases back; he and it are both
      // in the slice, so the camera's own lean is enough: he never has to leave it)
      phone: { glance: [PLATE.double[0], PLATE.double[1] - 40], ease: 1.5 },
    });
    if (event) {
      rec.card = event;
      // (the chapter left: the room's own picture back; nothing is left on it)
      rec.leave = function (to) {
        dropPlates(E, ch);
        return rec.leave0?.call(this, to);
      };
      ch.leave = rec.leave;
      ch.__robePlates = rec;
      PL = { d, boy, dbl, event, rec };
      M.room = 'empty';
      M.plate = { event: event.state, boy: PLATE.boy, double: PLATE.double, twins: PLATE.twins };
    }
  }
  M.plateOn = !!PL;

  // what this run owns, to take away at the end
  const group = new THREE.Group();
  group.name = 'robe-moment';
  const own = { geos: [], mats: [], texs: [] };
  const keep = (x, kind) => (x && own[kind].push(x), x);
  // living ink goes through the engine's ink layers where it has them (E.ink: under on the painting, stand hidden
  // by what is nearer, over on top), and into this moment's own group otherwise; all of it is taken away at the end
  const laid = [];
  const lay = (obj, layer) => {
    if (E.ink?.[layer]) E.ink[layer](obj);
    else group.add(obj);
    if (obj.name !== 'robe-emptied') laid.push(obj);
    return obj;
  };

  /* ── what it is made of ── */
  M.figure = 'stand-in'; // (his own clone, painted with the robe's cloth: the mirror is a boy of his shape)
  const washT = keep(await paint(DIR + 'robe-wash.png'), 'texs'); // (the splashes, where the kit's flake is missing)
  // (round 4: the drain, the fall, its drops and flakes, cut from the kit and the painting by tools/robe-ink.py)
  const ink = await loadInk();
  for (const t of [ink?.pour, ink?.drops, ink?.flake]) keep(t, 'texs');
  /* ── the figure ── */
  const figModel = SkeletonUtils.clone(hero.model);
  figModel.position.copy(hero.model.position);
  figModel.quaternion.copy(hero.model.quaternion);
  figModel.scale.copy(hero.model.scale);
  const bbox = new THREE.Box3();
  figModel.traverse((m) => {
    if (!m.isMesh) return;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    bbox.union(m.geometry.boundingBox);
  });
  const robeMats = [];
  figModel.traverse((m) => {
    if (!m.isMesh) return;
    m.frustumCulled = false;
    m.castShadow = false;
    // (his own model, posed as he is, in the robe's full gold: the mirror's one breath; it forms from the shoulders
    // down, uIn 0 to 1.3, and goes into him the other way)
    const mat = wornMaterial({ map: [].concat(m.material)[0]?.map || null, bbox, gold: FIG_GOLD, pale: [PALE.r, PALE.g, PALE.b], core: FIG_CORE });
    mat.userData.u.uBlaze.value = 1;
    mat.userData.u.uIn.value = 0;
    keep(mat, 'mats');
    robeMats.push(mat);
    m.material = mat;
  });
  const setU = (k, v) => robeMats.forEach((m) => (m.userData.u[k].value = v));
  const figRoot = new THREE.Group();
  figRoot.add(figModel);
  const mirror = new THREE.Group();
  mirror.name = 'robe-mirror';
  mirror.matrixAutoUpdate = false;
  mirror.add(figRoot);
  group.add(mirror);
  // (in the wash look a figure is drawn over the painting only when marked as one: the look's line round it, too)
  E.look?.figure?.(figModel);
  // its reflection in the quay (the target's, under it only): its own model once more, turned over at his feet's
  // height, posed as it is each frame; unlit gold that fades and breaks in the quay's streaks, laid on the painting
  const quayModel = SkeletonUtils.clone(hero.model);
  const uQuayK = uniform(0);
  const uFeetY = uniform(hero.pos.y);
  {
    const dn = uFeetY.sub(positionWorld.y).div(Math.max(hero.height, 0.3)); // (0 at its feet, 1 a height down)
    const streak = mx_noise_float(vec3(positionWorld.x.mul(9), positionWorld.y.mul(70), 0.3)).mul(0.5).add(0.5);
    const op = float(1).sub(smoothstep(0.0, 0.5, dn)).mul(smoothstep(0.15, 0.7, streak).mul(0.55).add(0.45)).mul(uQuayK);
    const qm = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, depthTest: false });
    qm.colorNode = vec3(...QUAY_GOLD).mul(streak.mul(0.3).add(0.85));
    qm.opacityNode = op.clamp(0, 1);
    qm.fog = false;
    keep(qm, 'mats');
    quayModel.traverse((m) => {
      if (!m.isMesh) return;
      m.frustumCulled = false;
      m.castShadow = false;
      m.material = qm;
    });
  }
  const quayRoot = new THREE.Group();
  quayRoot.add(quayModel);
  const quay = new THREE.Group();
  quay.name = 'robe-quay';
  quay.matrixAutoUpdate = false;
  quay.add(quayRoot);
  quay.visible = false;
  const fromFig = pairsOf(figModel, quayModel);
  const QUAY_SQUASH = 0.55; // (the reflection shorter than it: the painting's quay below the feet is narrow)
  const fromHero = pairsOf(hero.model, figModel);
  const figBones = bonesOf(figModel);
  const figSpine = figBones.get('Spine1') || figBones.get('Spine');
  let stillBase = null;
  const heroBones = bonesOf(hero.model);
  const figHead = null; // (round 2: a whole gold boy of his outline, head and hands too, so it reads as him)

  // the mirror plane: upright, halfway between him and where the figure is to stand: the scene's mark `mirror` (or
  // o.at), on the terrace facing him; where the scene has no such mark, straight into the picture, o.gap ahead
  // (the place's marks as the chapter keeps them, x y z and facing; and as its file says them, with their pixel boxes)
  const marks = E.chapter.marks || {};
  const markFile = (k) => E.chapter.own?.marks?.[k] || E.chapter.info?.marks?.[k] || marks[k] || null;
  // (the target's two places, read from the twins' marks; else o.at or the mark `mirror` for it, he where he is)
  const tl = marks.treasurer_l, tr = marks.treasurer_r;
  let spotB = hero.pos.clone();
  let spotF = null;
  if (PL) {
    // (the plate round: he at the painted boy's place, his image at the painted double's, on the picture's quay)
    spotB = PL.boy.clone();
    spotF = PL.dbl.clone();
  } else if (!o.at && tl && tr && Number.isFinite(tl.x) && Number.isFinite(tr.x)) {
    const z = Number.isFinite(marks.mirror?.z) ? marks.mirror.z : hero.pos.z;
    const mx = lerp(tl.x, tr.x, TARGET.mid);
    const half = (TARGET.gapH * hero.height) / 2 * Math.sign(tr.x - tl.x || 1);
    spotB = new V3(mx - half, hero.pos.y, z);
    spotF = new V3(mx + half, hero.pos.y, z);
  }
  const spot = spotF || o.at || marks.mirror || null;
  const n = new V3();
  let gap = o.gap ?? 4;
  if (spot && Number.isFinite(spot.x)) {
    n.set(spot.x - spotB.x, 0, spot.z - spotB.z);
    gap = spotF ? n.length() : Math.max(GAP_MIN, n.length()); // (the target's two: as close as it has them)
  } else if (shot) n.copy(shot.fwd);
  else n.set(0, 0, -1).applyQuaternion(E.camera.quaternion);
  n.y = 0;
  if (n.lengthSq() < 1e-6) n.set(0, 0, -1);
  n.normalize();
  const P0 = spotB.clone().addScaledVector(n, gap / 2);
  M.spot = spotB.toArray().map((v) => +v.toFixed(3));
  // which way the keys take him toward it (x: right, y: into the picture), for tests and words
  {
    const cq = shot ? shot.cam.quaternion : E.camera.quaternion;
    const r = new V3(1, 0, 0).applyQuaternion(cq).setY(0).normalize();
    const f = new V3(0, 0, -1).applyQuaternion(cq).setY(0).normalize();
    M.toward = { x: +n.dot(r).toFixed(3), y: +n.dot(f).toFixed(3) };
  }
  const reflect = (p, out = new V3()) => out.copy(p).addScaledVector(n, -2 * (p.clone().sub(P0).dot(n)));
  const setMirror = () => {
    const d = P0.dot(n);
    mirror.matrix.set(
      1 - 2 * n.x * n.x, -2 * n.x * n.y, -2 * n.x * n.z, 2 * d * n.x,
      -2 * n.y * n.x, 1 - 2 * n.y * n.y, -2 * n.y * n.z, 2 * d * n.y,
      -2 * n.z * n.x, -2 * n.z * n.y, 1 - 2 * n.z * n.z, 2 * d * n.z,
      0, 0, 0, 1,
    );
    mirror.matrixWorldNeedsUpdate = true;
  };
  setMirror();
  // the quay's turn: over at his feet's height, shortened, after the mirror's
  {
    const y0 = hero.pos.y;
    const flip = new THREE.Matrix4().set(1, 0, 0, 0, 0, -QUAY_SQUASH, 0, y0 * (1 + QUAY_SQUASH), 0, 0, 1, 0, 0, 0, 0, 1);
    quay.matrix.multiplyMatrices(flip, mirror.matrix);
    quay.matrixWorldNeedsUpdate = true;
    uFeetY.value = y0;
  }
  lay(quay, 'under');

  // the ghost: an unseen double, posed for the reach; the figure is its reflection
  const ghost = SkeletonUtils.clone(hero.model);
  const ghostRoot = new THREE.Group();
  ghostRoot.add(ghost);
  const ghostMixer = new THREE.AnimationMixer(ghost);
  const gIdle = ghostMixer.clipAction(hero.clips.Idle).play();
  const gWalk = hero.clips.Walk ? ghostMixer.clipAction(hero.clips.Walk).play() : null;
  gWalk?.setEffectiveWeight(0);
  let gWalkK = 0;
  const heroToGhost = pairsOf(hero.model, ghost);
  const fromGhost = pairsOf(ghost, figModel);
  const gb = bonesOf(ghost);
  let snap = null; // the figure's pose when it stopped copying

  /* ── the painted robe: where it hangs (the place's marks), and the grey that empties it ── */
  const unit = keep(new THREE.PlaneGeometry(1, 1), 'geos');
  const camQ = shot ? shot.cam.quaternion : E.camera.quaternion;
  const _r = new V3();
  const _u = new V3();
  /** Fits a unit card to the painting's (u0, v0)-(u1, v1), d metres from the eye. */
  const fit = (mesh, u0, v0, u1, v1, d) => {
    const a = shot.toWorld(u0, v0, d);
    const b = shot.toWorld(u1, v1, d);
    _r.set(1, 0, 0).applyQuaternion(camQ);
    _u.set(0, 1, 0).applyQuaternion(camQ);
    const ab = b.clone().sub(a);
    mesh.position.copy(a).add(b).multiplyScalar(0.5);
    mesh.quaternion.copy(camQ);
    mesh.scale.set(Math.abs(ab.dot(_r)), Math.abs(ab.dot(_u)), 1);
  };
  const figFeet = reflect(spotB);
  const figDepth = shot ? shot.project(figFeet).d : 10;
  // (every pixel from the marks: robe_middle's px_box in the painting as the scene shows it; the stand-in copy of
  // the painting, with no marks, has its own numbers)
  const size = E.shotCam?.on ? [E.shotCam.W, E.shotCam.H] : shot?.size || null;
  const pb = markFile('robe_middle')?.px_box || markFile('robe')?.px_box || null;
  const hb = markFile('robe_hem')?.px_box || null; // (the hem's point reaches below the middle's box)
  const src = String(shot?.painting || '');
  const robeUV = pb && size
    ? [Math.min(pb.x[0], hb?.x[0] ?? 1e9) / size[0], pb.y[0] / size[1], Math.max(pb.x[1], hb?.x[1] ?? -1e9) / size[0], Math.max(pb.y[1], hb?.y[1] ?? -1e9) / size[1]]
    : /12-robe-mirror/.test(src) ? CLOTH : null;
  M.robeUV = robeUV;
  // the hem's middle, where the gold leaves it (an air mark), else the foot of the robe's box at the figure's distance
  const hemMk = markFile('robe_hem');
  const hem = hemMk && Number.isFinite(hemMk.y) ? new V3(hemMk.x, hemMk.y, hemMk.z) : robeUV && shot ? shot.toWorld((robeUV[0] + robeUV[2]) / 2, robeUV[3], figDepth) : null;
  // (the hem's half width in metres, at the hem's distance)
  const hemW = robeUV && shot && hem ? shot.toWorld(robeUV[0], robeUV[3], shot.project(hem).d).distanceTo(shot.toWorld(robeUV[2], robeUV[3], shot.project(hem).d)) * 0.3 : 0;
  // the gold drains out of the painted robe from the top as it leaves it: inside the robe's own painted outline (read
  // from the painting's pixels in its box, feathered), the robe goes to the painting's own paper, its folds left as a
  // faint ink ghost; the wet front is soft and ragged, with drip-fingers, and the gold pools a little darker just
  // under it. Left on when it has poured (the robe hangs emptied), taken away by unrobe()
  let emptied = null;
  let uW = uniform(0);
  const paintingT = robeUV && shot?.painting ? await paint(shot.painting) : null;
  const img = paintingT?.image;
  const imgW = img?.naturalWidth || img?.width || 0;
  const mk = img && imgW && size ? robeMaskOf(img, [robeUV[0] * size[0], robeUV[1] * size[1], robeUV[2] * size[0], robeUV[3] * size[1]], imgW / size[0]) : null;
  M.mask = mk ? { paper: mk.paper.map((v) => +v.toFixed(3)), gold: mk.gold.map((v) => +v.toFixed(3)) } : null;
  // the robe's own gold, a little lifted (it is drawn on him in the figure's light), for what he wears and the stream
  const robeGold = mk ? mk.gold.map((v) => v * 1.25) : [GOLD.r, GOLD.g, GOLD.b];
  const robePale = [PALE.r, PALE.g, PALE.b];
  // (the cut drain pieces were cut in the old crop's px: only where they lie on the robe as the marks have it; else the
  // drain is read from the painting's own pixels in the marks' box)
  const inkOnRobe = !!(robeUV && ink?.info?.px && size && Math.abs(ink.info.px[0] - robeUV[0] * size[0]) < 30 && Math.abs(ink.info.px[2] - robeUV[2] * size[0]) < 30);
  const inkFits = !!(ink && paintingT && hem && size && inkOnRobe && /robe\.jpg$/.test(src) && ink.info?.size?.[0] === size[0] && ink.info?.size?.[1] === size[1]);
  // (judge round 1: with the plate the painted robe stays as painted. The drain, drawn over it, blotted it into "a flat
  // beige robe-shaped block ... a huge flat beige cut-out hanging over the mountains": none is made)
  M.drain = PL ? 'none' : inkFits ? 'blooms' : 'round 3';
  M.origin = inkFits ? ink.info.origin : 0.75; // (when the drain reaches where the fall starts, 0..1)
  if (PL) paintingT?.dispose(), mk?.tex?.dispose();
  else if (inkFits) {
    const D = makeDrain(ink, paintingT);
    emptied = D.mesh;
    uW = D.uW;
    const [u0, v0, u1, v1] = ink.info.uv;
    fit(emptied, u0, v0, u1, v1, Math.min(300, Math.max(2, shot.project(hem).d)));
    emptied.visible = false;
    lay(emptied, 'under');
    const dispose0 = emptied.userData.dispose;
    emptied.userData.dispose = () => (dispose0(), paintingT.dispose(), ink.drain.dispose(), ink.bloom.dispose());
  } else if (paintingT && hem) {
    const pu = float(robeUV[0]).add(uv().x.mul(robeUV[2] - robeUV[0]));
    const pv = float(robeUV[1]).add(float(1).sub(uv().y).mul(robeUV[3] - robeUV[1])); // (down the painting)
    const c = texture(paintingT, vec2(pu, float(1).sub(pv))).rgb;
    let inRobe;
    let edge = float(0);
    if (mk) {
      const s = texture(mk.tex, uv());
      inRobe = s.r;
      edge = s.g;
    } else {
      // (no pixels to read: the robe by its saturation in sRGB, feathered off the box's sides)
      const cs = c.pow(1 / 2.2);
      const mxc = cs.x.max(cs.y).max(cs.z);
      const sat = mxc.sub(cs.x.min(cs.y).min(cs.z)).div(mxc.max(0.02));
      const side = smoothstep(0, 0.04, uv().x).mul(smoothstep(0, 0.04, float(1).sub(uv().x))).mul(smoothstep(0, 0.02, uv().y));
      inRobe = smoothstep(0.48, 0.6, sat).mul(smoothstep(0.06, 0.14, mxc)).mul(side);
    }
    const tone = E.toneAt?.(hem);
    const toneV = tone?.isColor ? vec3(tone.r, tone.g, tone.b) : Array.isArray(tone) ? vec3(...tone) : vec3(1, 1, 1);
    const paper = vec3(...(mk ? mk.paper : [0.45, 0.3, 0.16])).mul(toneV);
    const lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    const ghost = smoothstep(0.1, 0.7, float(1).sub(lum.div(mk ? mk.lum : 0.12))).mul(0.6).add(edge.mul(0.45)).clamp(0, 1);
    // (what lies either side of the robe on this row, a little way out: the hills and the mist below, the paper above)
    const side = (du) => texture(paintingT, vec2(float(du), float(1).sub(pv))).rgb;
    const du = (robeUV[2] - robeUV[0]) * 0.08;
    const row = side(robeUV[0] - du).add(side(robeUV[0] - 2 * du)).add(side(robeUV[2] + du)).add(side(robeUV[2] + 2 * du)).mul(0.25);
    const ground = mix(paper, row, 0.35);
    const drained = mix(ground.mul(float(1).sub(ghost.mul(0.45))), c, 0.05);
    const yt = float(1).sub(uv().y); // 0 at the top
    const n1 = mx_noise_float(vec3(uv().x.mul(6), yt.mul(2.2), 0.5)).mul(0.045);
    const n2 = mx_noise_float(vec3(uv().x.mul(21), yt.mul(6), 1.7)).mul(0.015);
    const fingers = mx_noise_float(vec3(uv().x.mul(15), 3.3, 0.2)).max(0).pow(2).mul(0.16);
    const front = uW.mul(1.2).sub(0.1).add(n1).add(n2).add(fingers);
    const d = yt.sub(front); // (below the front: > 0)
    const covered = float(1).sub(smoothstep(-0.035, 0.012, d));
    const wetBehind = float(1).sub(smoothstep(0.0, 0.08, d.negate())).mul(covered);
    const pooled = float(1).sub(smoothstep(0.0, 0.07, d)).mul(smoothstep(-0.004, 0.006, d));
    const gold = c.mul(float(1).sub(pooled.mul(0.25)));
    const wetPaper = mix(drained.mul(float(1).sub(wetBehind.mul(0.12))), c.mul(0.85), wetBehind.mul(0.3));
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false });
    m.colorNode = mix(gold, wetPaper, covered);
    m.opacityNode = inRobe.mul(covered.max(pooled));
    m.fog = false;
    emptied = new THREE.Mesh(unit, m);
    emptied.name = 'robe-emptied';
    emptied.renderOrder = -4;
    emptied.frustumCulled = false;
    fit(emptied, ...robeUV, Math.min(300, Math.max(2, shot.project(hem).d)));
    emptied.visible = false;
    lay(emptied, 'under');
    const mkTex = mk?.tex;
    emptied.userData.dispose = () => (m.dispose(), paintingT.dispose(), mkTex?.dispose());
  } else paintingT?.dispose();
  if (!inkFits) ink?.drain?.dispose(), ink?.bloom?.dispose();
  // one fall of gold ink from the hem (the figure's feet as it appears; his shoulders as it pours)
  const stream = shot && hem && ink?.pour ? makeFall(shot, ink) : null;
  if (stream) {
    own.geos.push(stream.geo);
    own.mats.push(stream.mat);
    lay(stream.mesh, 'over');
  }
  /** Where the stream starts: on the robe's lower front, `lift` of its height above the hem, as near over `p` as the
   * robe's width allows (the hem hangs only a little above his head: the gold runs down the robe and off its hem). */
  const hemOver = (p, lift = 0.2) => {
    if (!robeUV) return hem.clone();
    const hp = shot.project(hem);
    const q = shot.project(p);
    const span = (robeUV[2] - robeUV[0]) * 0.24; // (inside the robe's outline that high up)
    const u = clamp(q.u, hp.u - span, hp.u + span);
    return shot.toWorld(u, hp.v - lift * (robeUV[3] - robeUV[1]), hp.d);
  };

  /* ── the key beat (round 2, briefs/robe-r2.md): the target's slab and slim robe and its cloud bank, cut from it by
     robe/target-cut.py and set on our painting (our own robe hidden under what lies behind it), one picture over the
     whole painting, laid on it under the figures; in as the figure forms, out after the beat ── */
  const keyT = shot && size && (await exists('src/scenes/robe/cut/robe-key.png')) ? keep(await paint('src/scenes/robe/cut/robe-key.png'), 'texs') : null;
  // (repair pass: it comes in as a wash from the top down over 1.5 s, its front the kit's drips and blots
  // (robe-key-in.png), and goes the same way back; never a fade of the whole at once)
  const keyIn = keyT && (await exists('src/scenes/robe/cut/robe-key-in.png')) ? keep(await paint('src/scenes/robe/cut/robe-key-in.png'), 'texs') : null;
  if (keyIn) keyIn.colorSpace = THREE.NoColorSpace;
  const uKey = uniform(0);
  let keyMat = null;
  if (keyT) {
    keyMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false });
    const kc = texture(keyT, uv());
    const f = keyIn ? texture(keyIn, uv()).r : float(1).sub(uv().y);
    keyMat.colorNode = kc.rgb;
    keyMat.opacityNode = kc.a.mul(smoothstep(f.sub(0.1), f, uKey.mul(1.1)));
    keyMat.fog = false;
    keep(keyMat, 'mats');
  }
  const keyCard = keyT ? new THREE.Mesh(unit, keyMat) : null;
  if (keyCard) {
    keyCard.name = 'robe-key';
    keyCard.renderOrder = -3;
    keyCard.frustumCulled = false;
    fit(keyCard, 0, 0, 1, 1, Math.min(300, Math.max(2, shot.project(hem || figFeet).d + 0.5)));
    keyCard.visible = false;
    lay(keyCard, 'under');
  }
  let keyK = 0;
  // (where its twins stand, painting px, for the test's pair: the box is carried by them)
  const keyInfo = keyCard ? await fetch('src/scenes/robe/cut/robe-key.json').then((r) => (r.ok ? r.json() : null)).catch(() => null) : null;
  M.keyTwins = keyInfo?.twins_px || null;
  // (round 2's key picture was cut in the old crop's px: drawn only where its robe lies on the marks' robe)
  const keyFits = !!(keyInfo?.robe_px && robeUV && size && Math.abs(keyInfo.robe_px[0] - robeUV[0] * size[0]) < 30);

  /* ── the glow round it, the splashes ── */
  // the target's light round the gold figure: a soft wash blot, pale gold, under the figures
  const halo = ink?.halo ? new THREE.Mesh(unit, keep(inkMat({ map: ink.halo, color: 0xf3dcaa, opacity: 0 }), 'mats')) : null;
  if (halo) {
    halo.name = 'robe-halo';
    halo.renderOrder = -2;
    halo.quaternion.copy(camQ);
    halo.visible = false;
    lay(halo, 'under');
  }
  const sprites = [];
  const up0 = new V3(0, 1, 0);
  /** A falling wash or streak of gold, facing the eye: from (world) to (world), growing, then gone. */
  // (round 4: the kit's own gold pieces carry their colour; they take only the place's tone)
  const tone0 = E.toneAt?.(hero.pos);
  const inkTone = tone0?.isColor ? tone0.clone() : new THREE.Color(1, 1, 1);
  const spawn = (tex, from, to, s0, s1, life, op, aspect = 1, color = inkTone) => {
    if (!tex) return;
    const m = new THREE.Mesh(unit, keep(inkMat({ map: tex, color, opacity: 0 }), 'mats'));
    m.quaternion.copy(camQ);
    m.rotateZ((Math.random() - 0.5) * (aspect === 1 ? 6 : 0.15));
    lay(m, 'over');
    sprites.push({ m, from, to, s0, s1, life, op, aspect, age: 0 });
  };
  const stepSprites = (dt) => {
    for (let i = sprites.length - 1; i >= 0; i--) {
      const s = sprites[i];
      s.age += dt;
      const k = clamp(s.age / s.life);
      s.m.position.lerpVectors(s.from, s.to, 1 - (1 - k) * (1 - k));
      const sc = lerp(s.s0, s.s1, k);
      s.m.scale.set(sc * s.aspect, sc, 1);
      s.m.material.opacity = s.op * smooth(0, 0.15, k) * (1 - smooth(0.55, 1, k));
      if (k >= 1) {
        s.m.removeFromParent();
        sprites.splice(i, 1);
      }
    }
  };

  scene.add(group);
  /** The drawn figures' world bounds (skinned, as posed now): { fig, hero }, each { min, max, foot, height }. */
  M.measure = () => {
    const box = (root) => {
      const b = new THREE.Box3();
      root.updateMatrixWorld(true);
      root.traverse((x) => {
        if (!x.isSkinnedMesh || !x.visible || [].concat(x.material).every((m) => m.visible === false)) return;
        x.skeleton.update();
        x.computeBoundingBox();
        b.union(x.boundingBox.clone().applyMatrix4(x.matrixWorld));
      });
      return { min: b.min.toArray(), max: b.max.toArray(), foot: b.min.y, height: b.max.y - b.min.y };
    };
    return { fig: box(figModel), hero: box(hero.model), ground: hero.pos.y };
  };

  /* ── each frame ── */
  const F = new V3(); // the figure's feet (world)
  const G = new V3(); // the ghost's feet
  let gFacing = 0;
  let phase = 'come';
  let formK = 0; // (how far the gold figure has formed)
  let raised = false;
  let pt = 0; // seconds in this phase
  let raiseUntil = -1;
  let rk = 0;
  let dividedAt = -1;
  let dressed = false;
  let slice0 = null; // (tall: where the window was on the moment's first frame, eased from to the slice over SLICE_EASE)
  let sliceT = 0;
  let backNow = 0;
  let deskHold = null; // (the plate round: a desk's frame held from the event on)
  let close0 = 0;
  let wAtPour = 0;
  const lastF = new V3();
  let finished = false;
  let resolveIt;
  const done = new Promise((r) => (resolveIt = r));
  // (o.pause, mirror(): the robe stands still after the mirror, and the chapter goes on with reach())
  let resolveStill = null;
  const still = new Promise((r) => (resolveStill = r));
  const handle = {
    /** The reaching, his run and the pour; resolves {} when it has poured over him. */
    reach: () => {
      if (phase === 'still') {
        H.still(false);
        beginReach();
      }
      return done;
    },
  };
  const go = (p) => {
    phase = p;
    pt = 0;
    M.phase = p;
  };
  /** The mirror ends: it stops copying him, opens its arms and comes toward him (phase reach). */
  function beginReach() {
    // it stops copying: the ghost takes his pose and place, and poses itself from now on
    snap = fromGhost.map(([, d]) => ({ p: d.position.clone(), q: d.quaternion.clone() }));
    G.copy(hero.pos);
    gFacing = hero.facing;
    for (const [s, d] of heroToGhost) {
      d.position.copy(s.position);
      d.quaternion.copy(s.quaternion);
    }
    if (lines) E.ui.card(LINES.yearning, 5);
    // (the gold begins to leave the robe as its image goes to him)
    drainAt = 0;
    M.ran = 0;
    S.breath('in', 2.6, 0.5);
    go('reach');
  }
  // our words on the picture, above their two heads (play's ui.mark), else on the prompt line
  let word = null;
  let drainAt = -1;
  function say(text, key = true) {
    if (word?.text === text) return;
    if (word?.mk) word.mk.fade(0.35);
    word = null;
    M.word = text || null;
    if (!text) return;
    word = { text, key, mk: E.ui.mark ? E.ui.mark(text, { kind: 'task', key, inSec: 0.4, x: innerWidth / 2, y: innerHeight / 2 }) : null };
  }
  const arrive = new V3();
  H.still(false); // (he comes in on his own feet)
  M.phase = phase;
  const up = new V3(0, 1, 0);
  const fwdOf = (f) => new V3(Math.sin(f), 0, Math.cos(f));
  const rightOf = (f) => new V3(-Math.cos(f), 0, Math.sin(f));
  const dA = new V3();
  const dB = new V3();
  const lean = new Q();

  /** His right hand, raised by a share k (after his own animation has posed him). */
  const raise = (k) => {
    if (k <= 1e-3) return;
    const e = k * k * (3 - 2 * k);
    const f = hero.facing;
    // (the upper arm forward and a little up, the forearm up, the hand at his head's height toward his image's: as
    // the target's boy holds it, the two hands almost touching)
    // (12-14: the forearm stood more upright, the hand at his face, as the target's boy lifts it, palm to its palm)
    dA.copy(up).multiplyScalar(0.02).addScaledVector(fwdOf(f), 0.97).addScaledVector(rightOf(f), -0.12).normalize();
    dB.copy(up).multiplyScalar(0.75).addScaledVector(fwdOf(f), 0.64).addScaledVector(rightOf(f), -0.08).normalize();
    aim(heroBones.get('RightArm'), heroBones.get('RightForeArm'), dA, e);
    aim(heroBones.get('RightForeArm'), heroBones.get('RightHand'), dB, e);
  };
  /** The ghost's reach: both arms open toward him, a lean. */
  const reachPose = (k, t) => {
    if (k <= 1e-3) return;
    ghostRoot.updateMatrixWorld(true);
    const f = gFacing;
    const fw = fwdOf(f);
    const ri = rightOf(f);
    const br = 0.04 * Math.sin(t * 1.7);
    const spine = gb.get('Spine1') || gb.get('Spine');
    if (spine) turnWorld(spine, lean.setFromAxisAngle(ri.clone().negate(), (0.2 + br) * k));
    for (const side of [1, -1]) {
      const pre = side > 0 ? 'Right' : 'Left';
      dA.copy(fw).addScaledVector(ri, 0.62 * side).addScaledVector(up, 0.1 + br).normalize();
      dB.copy(fw).addScaledVector(ri, 0.22 * side).addScaledVector(up, 0.18).normalize();
      aim(gb.get(pre + 'Arm'), gb.get(pre + 'ForeArm'), dA, k);
      aim(gb.get(pre + 'ForeArm'), gb.get(pre + 'Hand'), dB, k);
    }
  };
  const copy = (pairs, k = 1) => {
    for (let i = 0; i < pairs.length; i++) {
      const [s, d] = pairs[i];
      if (k >= 1 || !snap) {
        d.position.copy(s.position);
        d.quaternion.copy(s.quaternion);
      } else {
        d.position.lerpVectors(snap[i].p, s.position, k);
        d.quaternion.slerpQuaternions(snap[i].q, s.quaternion, k);
      }
      d.scale.copy(s.scale);
    }
    if (figHead) figHead.scale.setScalar(0.02); // (no head in it)
  };
  const handY = (bones, rootY) => {
    const b = bones.get('RightHand');
    return b ? b.getWorldPosition(_a).y - rootY : 0;
  };
  const toFigure = (p) => reflect(p, F); // world point of the figure for a ghost point (and the other way)

  // (look 2: "frame 2 has the prince small and alone in the middle with no golden mirror figure; at frame 3 he jumps to
  // a new spot, larger". The plate round: he is at the painted boy's place, facing where his image will stand, from
  // the moment's first frame (its cut in), at his final size (below, startGrow); no coming in, no growth at the event)
  const placed = !!(PL && E.chapter.nav);
  if (placed) {
    hero.place(E.chapter.nav, spotB.x, spotB.z, Math.atan2(n.x, n.z), hero.pos.y);
    H.still(true);
    arrive.copy(hero.pos);
    go('arrive');
  }
  // (tall, 12-14 night, the coordinator: the tall slice from the very first drawn frame, set before it, not eased in from
  // the scene's own close crop; the eases are only for moves after it)
  {
    const sc = E.shotCam;
    if (sc?.on && sc.toPixel && innerHeight > innerWidth) {
      const tl_ = marks.treasurer_l, tr_ = marks.treasurer_r;
      const sx = PL ? (PLATE.twins[0] + PLATE.twins[1]) / 2 : tl_ && tr_ && Number.isFinite(tl_.x) && Number.isFinite(tr_.x) ? (sc.toPixel(tl_.x, hero.pos.y, tl_.z)[0] + sc.toPixel(tr_.x, hero.pos.y, tr_.z)[0]) / 2 : SLICE[0];
      sc.lean([sx, SLICE[1]], 1, 1);
      sc.snap?.(hero, innerWidth / innerHeight);
      slice0 = { x: sx, y: SLICE[1], h: sc.H };
      sliceT = SLICE_EASE;
    }
  }

  // (judge round 1: "about half the height of his own golden mirror figure". While it stands before him he is grown to
  // the double's height in the painting (PLATE.doubleH), under the event's dissolve, as coils.js and court.js scale him:
  // his root and hero.height, about his feet, so his outline is the same; back as the frame opens after the pour)
  let grow = null;
  const startGrow = () => {
    const sc = E.shotCam;
    if (grow || !PL || !hero.root || !sc?.toPixel) return;
    const f = sc.toPixel(hero.pos.x, hero.pos.y, hero.pos.z);
    const t = sc.toPixel(hero.pos.x, hero.pos.y + hero.height, hero.pos.z);
    const now = f[1] - t[1];
    if (!(now > 4)) return;
    unGrow(E); // (an earlier run's ease back, if any, ended first: his own size is the one kept)
    const s0 = hero.root.scale.clone();
    const h0 = hero.height;
    grow = { s0, h0, k: clamp(PLATE.doubleH / now, 1, PLATE.growMost), e: 0 };
    hero.__robeGrow = { s0, h0, stop: null };
    M.grow = { k: +grow.k.toFixed(3), fromPx: +now.toFixed(1), toPx: PLATE.doubleH, h0: +h0.toFixed(3), e: 0, s: 1 };
  };
  const setGrow = (e) => {
    if (!grow || Math.abs(e - grow.e) < 1e-5) return;
    grow.e = e;
    const s = lerp(1, grow.k, e);
    hero.root.scale.copy(grow.s0).multiplyScalar(s);
    hero.height = grow.h0 * s;
    M.grow.e = +e.toFixed(3);
    M.grow.s = +s.toFixed(3);
  };
  if (placed) {
    // (the camera on him where he now stands; a desk in the whole view at once: the event may come within a second,
    // and from it a desk holds where the frame is)
    const sc = E.shotCam;
    if (sc?.on && !(innerHeight > innerWidth)) sc.lean([sc.W / 2, sc.H / 2], 1, 1);
    if (sc?.on) sc.snap?.(hero, innerWidth / innerHeight);
    startGrow();
    setGrow(1);
  }
  // (judge round 1: the verse "printed across" the robe. The painted robe's box goes to the words with the other
  // figures (ui.figures, which the story sets a few times a second: wrapped for the moment, given back by dropPlates),
  // so a card keeps off it as it keeps off him)
  const figs0 = PL && E.ui.figures && robeUV && hem && shot ? E.ui.__robeFigs0 || E.ui.figures : null;
  const figCh = E.chapter;
  let figWrap = null;
  let figList = [];
  const robeBox = () => {
    const d = shot.project(hem).d;
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const [u, v] of [[robeUV[0], robeUV[1]], [robeUV[2], robeUV[1]], [robeUV[0], robeUV[3]], [robeUV[2], robeUV[3]]]) {
      const q = shot.toWorld(u, v, d).project(E.camera);
      const x = ((q.x + 1) / 2) * innerWidth, y = ((1 - q.y) / 2) * innerHeight;
      (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  if (figs0) {
    E.ui.__robeFigs0 = figs0;
    figWrap = (list) => {
      figList = Array.isArray(list) ? list : [];
      if (E.chapter !== figCh) return figs0.call(E.ui, figList);
      const rb = robeBox();
      M.robeBox = [rb.x, rb.y, rb.w, rb.h].map(Math.round);
      figs0.call(E.ui, [...figList, rb]);
    };
    E.ui.figures = figWrap;
    PL.rec.unfigs = () => {
      if (E.ui.figures !== figWrap) return; // (a later run's own, or given back already)
      E.ui.figures = figs0;
      E.ui.__robeFigs0 = null;
      figs0.call(E.ui, figList);
    };
  }

  const stop = every(E, (dt) => {
    if (finished) return;
    pt += dt;
    M.t += dt;
    const acts = H.acts();

    // his hand: raised by the press once he stands under the robe, and held up through the target's picture
    if (phase === 'raise' && acts && !raised) {
      raised = true;
      M.raised++;
      S.bell(880, 0.035);
    } else if (acts) M.stray += acts;
    const up1 = raised && (phase === 'raise' || phase === 'form' || (phase === 'beat' && pt < BEAT + 0.4));
    rk = clamp(rk + (up1 ? dt : -dt) / 0.45);
    M.raiseK = +rk.toFixed(3);
    raise(rk);

    if (phase === 'come') {
      // 1. he comes in under the robe, to where the target has him ("run to it")
      say(OWN.mirrorRun.t, false);
      // (the plate round: he comes from the right, past where his image will stand, so by how far he is from it)
      const left = PL ? Math.hypot(spotB.x - hero.pos.x, spotB.z - hero.pos.z) : spotB.clone().sub(hero.pos).dot(n);
      M.left = +left.toFixed(3);
      if (left < 0.12 || pt > 25) {
        H.still(true);
        arrive.copy(hero.pos);
        go('arrive');
      }
    } else if (phase === 'arrive') {
      // (he settles on the target's place, facing where his image will stand)
      const k = smooth(0, 0.45, pt);
      const p = arrive.clone().lerp(spotB, k);
      const want = Math.atan2(n.x, n.z);
      const f = hero.facing + Math.atan2(Math.sin(want - hero.facing), Math.cos(want - hero.facing)) * k;
      if (E.chapter.nav) hero.place(E.chapter.nav, p.x, p.z, f, hero.pos.y);
      if (pt >= 0.5) {
        say('raise your hand');
        go('raise');
      }
    } else if (phase === 'raise') {
      // 2. the act: his hand goes up, and the gold figure forms facing him
      say(raised ? null : 'raise your hand');
      if (raised && rk > 0.6) {
        if (lines) E.ui.card(LINES.mirror, 7);
        S.sing(587.33, 2.4, 0.04);
        go('form');
        // (the plate round: the event. robe-plate.jpg dissolves in over the room's painting (1 s), which then takes its
        // picture: only the double and its reflection arrive; it stays)
        if (PL) {
          M.eventAt = +M.t.toFixed(2);
          PL.event.play().then(() => (M.eventPlayed = true));
          startGrow();
        }
      }
    } else if (phase === 'form') {
      formK = smooth(0, 1.8, pt);
      if (pt >= 2.0) go('beat');
    } else if (phase === 'beat') {
      // 3. the frame holds on the target's picture: the robe, the twins, he with his hand raised, his gold image
      M.beatT = +pt.toFixed(2);
      if (pt >= BEAT + 0.9 && rk < 0.05) {
        if (lines) E.ui.card(LINES.divided, 5);
        if (o.pause) {
          // it stands still, his mirror facing him, and he with it, until the chapter calls reach()
          go('still');
          stillBase = figSpine ? figSpine.quaternion.clone() : null;
          resolveStill?.(handle);
          resolveStill = null;
        } else beginReach();
      }
    }
    // (judge round 1: his growth rides the event's dissolve in; out as the frame opens after the pour)
    // (out after the moment, finish(): as the camera eases to the room's own framing, so he keeps his size on the screen)
    if (grow && phase !== 'pour') setGrow(Math.max(grow.e, clamp(PL.event.state.a ?? 0)));
    if (figWrap && E.ui.figures === figWrap) figWrap(figList);
    setU('uIn', phase === 'pour' ? 1.3 * (1 - smooth(1.0, 2.4, pt)) : 1.3 * formK);
    M.formK = +formK.toFixed(2);

    if (phase === 'reach' || phase === 'pour') {
      // the figure goes toward him (slowly; he runs), and turns to face him
      toFigure(G);
      if (!lastF.lengthSq()) lastF.copy(F);
      const to = hero.pos.clone().sub(F);
      to.y = 0;
      const d = to.length();
      M.dist = +d.toFixed(3);
      if (phase === 'reach') {
        M.ran += hero.lastMoveDist || 0;
        const sp = 0.42 * smooth(1.0, 2.2, pt);
        if (d > ARM * 0.9) F.addScaledVector(to, (sp * dt) / Math.max(d, 1e-6));
        if (d < ARM && pt > 2.4) {
          say(null);
          if (drainAt < 0) drainAt = pt;
          go('pour');
          wAtPour = uW.value;
          H.still(true);
          S.sing(392, 3.4, 0.06);
          S.sing(493.88, 3.4, 0.05);
          S.sing(587.33, 3.4, 0.05);
          M.pours = (M.pours || 0) + 1;
        }
      } else {
        // it steps into him
        const stepK = smooth(0.3, 1.8, pt);
        if (stepK > 0) F.addScaledVector(to, Math.min(1, (dt * 1.1 * stepK) / Math.max(d, 0.05)));
      }
      // (it walks: the ghost's walk weighed by how fast it goes)
      const spd = _b.copy(F).sub(lastF).setY(0).length() / Math.max(dt, 1e-4);
      lastF.copy(F);
      gWalkK += (clamp(spd / 0.7) - gWalkK) * (1 - Math.exp(-dt * 6));
      if (gWalk) {
        gWalk.setEffectiveWeight(gWalkK);
        gIdle.setEffectiveWeight(1 - gWalkK);
      }
      if (d > 0.05) {
        const want = Math.atan2(to.x, to.z);
        // (the ghost's facing is the reflection of the figure's)
        const gd = fwdOf(want).addScaledVector(n, -2 * fwdOf(want).dot(n));
        const gw = Math.atan2(gd.x, gd.z);
        gFacing += Math.atan2(Math.sin(gw - gFacing), Math.cos(gw - gFacing)) * (1 - Math.exp(-dt * 4));
      }
      reflect(F, G);
      G.y = hero.pos.y;
      ghostRoot.position.copy(G);
      ghostRoot.rotation.y = gFacing;
      ghostMixer.update(dt);
      const reachK = phase === 'reach' ? smooth(0.2, 1.4, pt) : 1 - smooth(0.2, 1.0, pt);
      reachPose(reachK, M.t);
    }

    // the figure: where its source stands, mirrored; its pose, copied bone by bone
    if (phase !== 'still' && phase !== 'reach' && phase !== 'pour') {
      figRoot.position.copy(hero.pos);
      figRoot.rotation.y = hero.facing;
      copy(fromHero);
    } else if (phase === 'still') {
      // it holds its last mirrored pose, and breathes: a slow sway, so the frame is not dead while it speaks
      if (figSpine && stillBase) {
        const b = Math.sin(M.t * 1.25);
        figSpine.quaternion.copy(stillBase).multiply(_d.setFromAxisAngle(_a.set(1, 0, 0), 0.045 * b));
        figRoot.position.y = hero.pos.y + 0.006 * (1 + Math.sin(M.t * 1.25 - 0.6));
      }
    } else {
      figRoot.position.copy(G); // (on the ground, always: it walks)
      figRoot.rotation.y = gFacing;
      copy(fromGhost, phase === 'reach' ? smooth(0, 0.7, pt) : 1);
    }
    mirror.updateMatrixWorld(true);
    figRoot.visible = !PL && formK > 0.001 && !(phase === 'pour' && pt > 2.6); // (the plate round: the plate's double)
    // its reflection: where it stands, posed as it is, as strong as it has formed; gone as it goes into him
    {
      const qk = formK * (phase === 'pour' ? 1 - smooth(0.4, 2.2, pt) : 1);
      uQuayK.value = qk;
      quay.visible = figRoot.visible && qk > 0.003;
      if (quay.visible) {
        quayRoot.position.copy(figRoot.position);
        quayRoot.quaternion.copy(figRoot.quaternion);
        for (const [s_, d_] of fromFig) {
          d_.position.copy(s_.position);
          d_.quaternion.copy(s_.quaternion);
          d_.scale.copy(s_.scale);
        }
        quay.updateMatrixWorld(true);
      }
      M.quayK = +qk.toFixed(2);
    }
    if (phase === 'raise' || phase === 'form' || phase === 'beat') {
      const err = reflect(hero.pos).distanceTo(figRoot.getWorldPosition(_b));
      M.mirrorErr = Math.max(M.mirrorErr, +err.toFixed(4));
      M.heroHandY = +handY(heroBones, hero.pos.y).toFixed(3);
      M.figHandY = +handY(figBones, figRoot.getWorldPosition(_b).y).toFixed(3);
      M.dist = +reflect(hero.pos).distanceTo(hero.pos).toFixed(3);
      // (his raised hand and its: almost touching, as in the target)
      const hb = heroBones.get('RightHand'), fb = figBones.get('RightHand');
      if (hb && fb) M.handGap = +(hb.getWorldPosition(_a).distanceTo(fb.getWorldPosition(_b)) / hero.height).toFixed(3);
    }
    const figAt = figRoot.getWorldPosition(new V3());

    // the target's light round the gold figure, as it forms, held through the picture, gone as it goes into him
    if (halo) {
      const k = formK * (phase === 'pour' ? 1 - smooth(0.6, 2.2, pt) : phase === 'reach' ? 1 - 0.3 * smooth(0, 2, pt) : 1);
      halo.position.copy(figAt).addScaledVector(up, hero.height * 0.55).addScaledVector(shot ? shot.fwd : n, 0.3);
      halo.scale.set(hero.height * 1.5, hero.height * 1.7, 1);
      halo.material.opacity = 0.35 * k; // (the target's double has a little light round it, not a glow)
      halo.visible = !PL && k > 0.003;
    }

    // his backlit dark: in from his arrival through the target's picture and the speech, out as it goes to him
    {
      const to = PL || phase === 'arrive' || phase === 'raise' || phase === 'form' || phase === 'beat' || phase === 'still' ? 1 : 0;
      backNow += (to - backNow) * (1 - Math.exp(-dt / BACK_EASE));
      if (Math.abs(to - backNow) < 1e-3) backNow = to;
      // (12-14 night, the lead: backlit only where the place lights him from behind. The plate round 2: the room's
      // painting does, the bright mist at his back and its boy and twins dark against it)
      E.look?.backlit?.(PL ? BACKLIT * backNow : 0);
      M.backlit = +backNow.toFixed(3);
      M.backlitCall = !!E.look?.backlit;
    }

    // the key beat's picture: in through the figure's forming (from 0.8 s), whole for the beat, out as the beat ends
    if (keyCard) {
      const to = phase === 'form' || phase === 'beat' ? 1 : 0; // (in over 1.5 s from the forming; whole at the beat)
      keyK = clamp(keyK + (to ? dt : -dt) / 1.5);
      uKey.value = keyK;
      keyCard.visible = !PL && keyFits && keyK > 1e-3; // (the plate round: the plate is the picture)
      M.keyK = +keyK.toFixed(2);
    }

    // the frame. Wide: the scene's own framing while he comes in; from his arrival the target's whole view (the
    // painting's whole height), held through its picture, the speech and the reach; close on him for the pour, then
    // back to the scene's own framing for the closing hold. Tall (12-14, the lead's rule: no band where the key things
    // fit a tall slice): from the first frame the painting's whole height with the twins and the robe above them in it,
    // eased in over SLICE_EASE s from where the window was, and held to the moment's end, the pour and the closing hold
    // included (finish() lets it go; the camera eases back to the scene's own).
    const sc = E.shotCam;
    if (sc?.on && sc.toPixel) {
      const tall = innerHeight > innerWidth;
      const closing = phase === 'pour' && pt >= POUR.open;
      // (tall: the slice's middle between the twins, where the place's marks have them)
      const tl_ = marks.treasurer_l, tr_ = marks.treasurer_r;
      const twinPx = PL ? PLATE.twins : tl_ && tr_ && Number.isFinite(tl_.x) && Number.isFinite(tr_.x) ? [sc.toPixel(tl_.x, hero.pos.y, tl_.z)[0], sc.toPixel(tr_.x, hero.pos.y, tr_.z)[0]] : null;
      if (tall) {
        if (!slice0) slice0 = { x: sc.win.x + sc.win.w / 2, y: sc.win.y + sc.win.h / 2, h: sc.win.h };
        sliceT += dt;
        const ks = smooth(0, SLICE_EASE, sliceT);
        const sx = twinPx ? (twinPx[0] + twinPx[1]) / 2 : SLICE[0];
        const hNow = slice0.h * Math.pow(sc.H / Math.max(1, slice0.h), ks); // (its height by equal ratios: a steady zoom)
        sc.lean([lerp(slice0.x, sx, ks), lerp(slice0.y, SLICE[1], ks)], 1, Math.min(1, hNow / sc.H));
        M.slice = +ks.toFixed(2);
      }
      const a = sc.toPixel(hero.pos.x, hero.pos.y + hero.height * 0.5, hero.pos.z);
      const b = sc.toPixel(figAt.x, figAt.y + hero.height * 0.5, figAt.z);
      const rm = markFile('robe_middle');
      const c = rm && Number.isFinite(rm.y) ? sc.toPixel(rm.x, rm.y, rm.z) : robeUV ? [((robeUV[0] + robeUV[2]) / 2) * sc.W, ((robeUV[1] + robeUV[3]) / 2) * sc.H] : null;
      const f = sc.toPixel(hero.pos.x, hero.pos.y, hero.pos.z);
      const hm = hem ? sc.toPixel(hem.x, hem.y, hem.z) : [f[0], f[1] - 0.12 * sc.H];
      const whole = [sc.W / 2, sc.H / 2];
      if (phase === 'pour' && c) {
        // (close on him, the hem and the fall above him in it; from POUR.open eased back to the scene's own framing)
        const near = smooth(0, 3.0, pt); // (round 2: slower, so the drips, the pine and the twins leave one by one)
        const k = 1 - smooth(POUR.open, POUR.opened, pt);
        const to = [f[0], (hm[1] + f[1]) / 2];
        if (tall) {
          // (the tall slice above holds the robe, the fall and him while it pours; the robe drained (POUR.tail + 1.4),
          // the closing hold eases over SLICE_EASE s from POUR.open to a closer frame on him (12-14 night, the
          // coordinator: the slice was mostly empty paper, he tiny at its foot): CLOSE_HOLD of the painting's height,
          // his feet FEET_HOLD of the way down it, its middle on him, the twins at or just past its edges)
          // (judge round 1, the lead's ruling: with the plate no reframing where the live view is the painting: the
          // slice holds to the end, as the desk's whole view; the close-up made the robe huge and the words crossed him)
          const kh = PL ? 0 : smooth(POUR.open, POUR.open + SLICE_EASE, pt);
          if (kh > 0) {
            const hh = CLOSE_HOLD * sc.H;
            const sx = slice0 ? slice0.x : SLICE[0];
            sc.lean([lerp(sx, f[0], kh), lerp(SLICE[1], f[1] - (FEET_HOLD - 0.5) * hh, kh)], 1, Math.pow(CLOSE_HOLD, kh));
          }
          M.hold = +kh.toFixed(2);
        } else if (PL && deskHold) {
          // (judge round 1, the lead's ruling: no reframing where the live view is the painting. A desk holds the
          // painting's whole view through the pour and the closing hold too (the close-up made the robe "huge" and put
          // the verse across it); finish() lets it go)
          sc.lean(deskHold.c, 1, deskHold.close);
        } else if (k <= 0) sc.lean(null);
        else sc.lean([lerp(whole[0], to[0], near), lerp(whole[1], to[1], near)], k, lerp(1, CLOSE_POUR, near));
        M.close = tall ? 1 : PL && deskHold ? +deskHold.close.toFixed(2) : +lerp(1, CLOSE_POUR, near * k).toFixed(2);
      } else if (tall) {
        // (the tall slice, above)
      } else if (PL && (phase === 'form' || phase === 'beat' || phase === 'still' || phase === 'reach')) {
        // (the plate round, a desk holds still: from the event on, the frame stays where it is (the camera's own ease
        // into the whole view may not have finished when he arrives so near his place))
        deskHold ??= { c: [sc.win.x + sc.win.w / 2, sc.win.y + sc.win.h / 2], close: Math.min(1, sc.win.h / sc.H) };
        sc.lean(deskHold.c, 1, deskHold.close);
      } else sc.lean(whole, 1, 1); // (round 2: the whole picture from the first frame, he runs in; camera.js eases it)
    }

    // tell the words where the two of them are, so a card does not cover them
    if (E.ui.figure) {
      const box = [hero.pos, hero.pos.clone().addScaledVector(up, hero.height), figAt, figAt.clone().addScaledVector(up, hero.height)];
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const p of box) {
        const q = p.clone().project(E.camera);
        const x = ((q.x + 1) / 2) * innerWidth;
        const y = ((1 - q.y) / 2) * innerHeight;
        x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
      }
      const pad = (y1 - y0) * 0.15;
      E.ui.figure({ x: x0 - pad, y: y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad });
    }

    // our words, above their two heads (the higher of them), each frame
    if (word) {
      const h1 = hero.pos.clone().addScaledVector(up, hero.height * 1.04).project(E.camera);
      const h2 = figAt.clone().addScaledVector(up, hero.height * 1.04).project(E.camera);
      const top = ((1 - Math.max(h1.y, h2.y)) / 2) * innerHeight;
      const x = (((h1.x + h2.x) / 2 + 1) / 2) * innerWidth;
      M.headsTop = +top.toFixed(1);
      if (word.mk && PL && E.shotCam?.win) {
        // (look 2: beside the event, off every figure: WORD_AT, its top there; left of the act button on a phone)
        const w = E.shotCam.win, el = word.mk.el;
        let wx = ((WORD_AT[0] - w.x) / w.w) * innerWidth;
        const wy = ((WORD_AT[1] - w.y) / w.h) * innerHeight + (el?.offsetHeight || 0);
        const act = document.getElementById('pp-act');
        const ar = act && getComputedStyle(act).display !== 'none' && +getComputedStyle(act).opacity > 0.05 ? act.getBoundingClientRect() : null;
        const half = (el?.offsetWidth || 0) / 2;
        // (where the act button stands there, the other side of the double's reflection (458..503), on the same quay)
        if (ar && ar.width && wy > ar.top - 4 && wx + half > ar.left - 8) wx = ((WORD_REFL[0] - w.x) / w.w) * innerWidth - 8 - half;
        word.mk.at(wx, wy);
        M.wordAt = [Math.round(wx), Math.round(wy)];
      } else if (word.mk) word.mk.at(x, top - 14);
      else prompt(E, word.text); // (the engine clears the prompt line every tick)
    }

    // the gold leaves the painted robe in wet blooms (from when he moves to it), and never comes back; one fall of
    // gold runs from its lower front onto his shoulders as it pours: slid out drop-end first, held full from
    // POUR.land to POUR.tail while the drain comes down to where it starts, then dried away from the top as the drain
    // passes below it (so no gold hangs where the robe is already paper)
    const wEnd = M.drain === 'blooms' ? 1.05 : 1.15;
    if (emptied) {
      let w = uW.value;
      if (phase === 'reach') w = drainAt < 0 ? 0 : 0.42 * smooth(0.1, 3.5, pt - drainAt);
      else if (phase === 'pour') w = pt < POUR.tail ? lerp(wAtPour, Math.max(wAtPour, M.origin), smooth(0, POUR.tail, pt)) : lerp(Math.max(wAtPour, M.origin), wEnd, smooth(POUR.tail, POUR.tail + 1.4, pt));
      uW.value = Math.max(uW.value, w);
      emptied.visible = uW.value > 0.001;
      M.emptied = +uW.value.toFixed(3);
    }
    if (!PL && phase === 'form' && ink?.drops && hem && pt < 1.6 && Math.floor(pt / 0.3) !== Math.floor((pt - dt) / 0.3)) {
      // (a faint falling of gold flecks from the hem to where the figure rises: G1-1's own drops)
      const r = hero.height;
      const j = new V3((Math.random() - 0.5) * 0.25 * r, 0, (Math.random() - 0.5) * 0.15 * r);
      spawn(ink.drops, hemOver(figFeet, 0).add(j), figFeet.clone().add(j).addScaledVector(up, r * 0.1), r * 0.14, r * 0.16, 1.0, 0.45, 44 / 168);
    }
    if (stream) {
      let on = false;
      if (phase === 'pour' && pt < POUR.tail + 1.8) {
        on = true;
        const B = hero.pos.clone().addScaledVector(up, hero.height * 0.8);
        const A = hemOver(B);
        stream.set(A, B, A.distanceTo(B) * (130 / 540) * 1.15); // (repair pass: narrower, no pennant)
        stream.uHead.value = smooth(0, POUR.land, pt);
        stream.uTail.value = smooth(POUR.tail, POUR.tail + 1.3, pt);
        stream.uDry.value = 0.85 * smooth(POUR.tail + 0.4, POUR.tail + 1.8, pt);
        stream.uTone.value.copy(inkTone);
        if (sc?.toPixel) M.streamPx = [sc.toPixel(A.x, A.y, A.z), sc.toPixel(B.x, B.y, B.z)].map((q) => [Math.round(q[0]), Math.round(q[1])]);
        const pa = A.clone().project(E.camera), pb = B.clone().project(E.camera);
        M.streamScreen = [pa, pb].map((q) => [+(((q.x + 1) / 2) * innerWidth).toFixed(1), +(((1 - q.y) / 2) * innerHeight).toFixed(1)]);
      }
      stream.mesh.visible = on;
      M.stream = on ? +stream.uHead.value.toFixed(2) : 0;
      M.streamFull = on && pt >= POUR.land && pt < POUR.tail;
      if (phase === 'pour') M.streamMax = Math.max(M.streamMax || 0, M.stream);
    }

    // (the plate round: as it pours over him the double leaves the picture: the room's painting goes back to its empty
    // picture under the card (the same picture as the room showed), which thins away: it goes into him)
    if (PL && phase === 'pour' && PL.event.state.phase === 'stay') {
      const rec = PL.rec;
      if (rec.orig && rec.tex.image !== rec.orig) {
        PL.event.U.a.value = 1;
        PL.event.mesh.visible = true;
        rec.tex.image = rec.orig;
        rec.tex.needsUpdate = true;
        M.room = 'empty';
      }
      const a = 1 - smooth(0.4, 2.0, pt);
      if (a < PL.event.U.a.value) PL.event.U.a.value = a;
      PL.event.mesh.visible = PL.event.U.a.value > 0.001;
      M.doubleA = +PL.event.U.a.value.toFixed(3);
    }

    // the pour
    if (phase === 'pour') {
      if (pt >= POUR.land && !M.landed) {
        M.landed = true;
        if (lines) {
          E.ui.card(LINES.poured, 5.5); // (as the gold reaches him)
          E.ui.card(LINES.arrayed, 6.5);
        }
      }
      // where the fall lands: a few soft splashes of gold ink on his shoulders, running down
      if (pt > POUR.land && pt < POUR.tail + 0.6 && Math.floor(pt / 0.4) !== Math.floor((pt - dt) / 0.4)) {
        const r = hero.height;
        const off = new V3((Math.random() - 0.5) * 0.3 * r, 0, (Math.random() - 0.5) * 0.2 * r);
        const from = hero.pos.clone().add(off).addScaledVector(up, r * 0.82);
        const to = hero.pos.clone().add(off.multiplyScalar(1.4)).addScaledVector(up, r * (0.35 + Math.random() * 0.2));
        if (ink?.flake) spawn(ink.flake, from, to, r * 0.07, r * (0.13 + Math.random() * 0.05), 0.9 + Math.random() * 0.4, 0.6);
        else spawn(washT, from, to, r * 0.16, r * (0.34 + Math.random() * 0.12), 0.9 + Math.random() * 0.4, 0.5);
      }
      if (!dressed) {
        dressed = true;
        if (o.onPour) {
          o.onPour(hero);
          M.dressed = 'onPour';
        } else {
          M.dressed = 'robe.glb?';
          wearRobe(E, { gold: robeGold, pale: robePale }).then((on) => (M.dressed = on ? 'robe.glb' : 'stand-in'));
        }
      }
      const robeK = 1.3 * smooth(POUR.robeFrom, POUR.robeTo, pt);
      if (M.dressed === 'robe.glb') hero.__robe?.cover?.(robeK);
      if (M.dressed === 'stand-in') tintStandin(E, smooth(POUR.robeFrom, POUR.robeTo, pt));
      M.robeK = +robeK.toFixed(2);
      // (the full gold is for this one breath: after the closing hold it eases to old gold, in the place's ink)
      const bl = 1 - smooth(POUR.blaze, POUR.blaze + 3, pt);
      hero.__robe?.blaze?.(bl);
      M.blaze = +bl.toFixed(2);
      if (pt > POUR.free) H.still(false);
      if (pt > POUR.end) finish();
    }
    stepSprites(dt);
  });

  function finish() {
    if (finished) return;
    finished = true;
    stop();
    H.release();
    prompt(E, null);
    word?.mk?.remove();
    word = null;
    group.removeFromParent();
    for (const x of laid) x.removeFromParent();
    E.ui.figure?.(null);
    E.look?.backlit?.(0);
    E.shotCam?.lean?.(null);
    // (the painted robe hangs emptied: its grey stays laid on the chapter until unrobe())
    if (emptied && o.emptied === false) {
      emptied.removeFromParent();
      emptied.userData.dispose?.();
    } else if (emptied) {
      uW.value = M.drain === 'blooms' ? 1.05 : 1.15;
      emptied.visible = true;
      E.chapter.__robeEmptied?.removeFromParent();
      E.chapter.__robeEmptied = emptied;
    }
    // (the plate round: the double has gone into him and the room shows its own picture: the card goes, robe.jpg is
    // back on its texture)
    if (PL && E.chapter.__robePlates === PL.rec) {
      // (judge round 1: as the camera eases from the painting's whole view to the room's own framing, he goes back to
      // the room's scale over GROW_BACK s, and the words keep off the robe until then; the chapter left before that:
      // both at once)
      const ch = E.chapter;
      const unfigs = PL.rec.unfigs;
      dropPlates(E, ch, true);
      const leave0 = ch.leave;
      let tb = 0;
      const g = hero.__robeGrow;
      const e0 = grow ? grow.e : 0;
      const after = function (to) {
        stopBack();
        return leave0?.call(this, to);
      };
      const stopBack = () => {
        stopT?.();
        stopT = null;
        if (g && hero.__robeGrow === g) unGrow(E);
        unfigs?.();
        if (ch.leave === after) ch.leave = leave0;
      };
      let stopT = every(E, (dt) => {
        tb += dt;
        if (g && hero.__robeGrow === g && grow) {
          const e = e0 * (1 - smooth(0, GROW_BACK, tb));
          hero.root.scale.copy(grow.s0).multiplyScalar(lerp(1, grow.k, e));
          hero.height = grow.h0 * lerp(1, grow.k, e);
          M.grow.e = +e.toFixed(3);
          if (tb >= GROW_BACK) {
            // (his own size again, exactly; the rider runs on a while for the words)
            hero.__robeGrow = null;
            hero.root.scale.copy(g.s0);
            hero.height = g.h0;
          }
        }
        if (tb >= GROW_BACK + 6) stopBack(); // (the words keep off the robe until the moment's last verse has gone)
      });
      if (g) g.stop = () => (stopT?.(), (stopT = null));
      ch.leave = after;
    }
    ghostMixer.stopAllAction();
    ghostMixer.uncacheRoot(ghost);
    for (const g of own.geos) g.dispose();
    for (const m of own.mats) m.dispose();
    for (const t of own.texs) t?.dispose();
    M.phase = 'done';
    resolveIt({});
    resolveStill?.(handle);
  }
  return o.pause ? still : done;
}

/**
 * The mirror alone (the poem's order: it is his mirror, then it speaks, then it reaches; the chapter shows its speech
 * between): the descent and the mirroring, ending with the robe still and facing him and him held. Resolves
 * { reach() }; reach() runs the reaching, his run and the pour and resolves {} when it has poured.
 *   const still = await mirror(E, { lines, onPour });  ...the speech...  await still.reach();
 */
export function mirror(E, o = {}) {
  return play(E, { ...o, pause: true });
}
