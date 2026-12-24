/*
 * The picture: how a scene becomes the image on screen. Light and look are NOT decided here (that waits for the look
 * test, PLAN.md section 2); this only gives the places to hang them on:
 *
 *   scene pass (4x multisampled)  ->  [glow]  ->  exposure x tint  ->  tone mapping (Neutral) + sRGB
 *     ->  contrast (0 = none)  ->  saturation (1 = as is)  ->  fade (0 black .. 1 shown)
 *
 * Glow (bloom) is off until a place asks for it with setGlow({ strength, radius, threshold }); setGlow(null) takes it
 * out of the chain again (it costs a few passes, so it is not left in at strength 0).
 *
 * A look (look.js, ?look=film or ?look=ink) may add to the chain with setLook(grade): its own tone mapping, exposure,
 * tint, contrast and saturation, and three steps that exist only when asked for:
 *   split     cool shadows, warm highlights: { shadows: [r,g,b], highlights: [r,g,b], amount }
 *   vignette  darker corners (0..1)
 *   outline   ink lines from the depth picture: { color: [r,g,b], cssPx, k0, k1 }. Lines are found where the depth's
 *             second difference (on 1/distance, which is flat across any plane) jumps: silhouettes and creases. Their
 *             width is cssPx CSS pixels at any draw scale, so they hold on a phone.
 *   wash      ink and wash on paper (wash.js): { paper, mist, near, far, fade, low: [top, bottom], grain }. The outline
 *             becomes a brush line (thick and thin over metres, whole runs lost on the lit side, read from the nearer
 *             surface; creases lighter than outlines); then the air thickens to the paper from `near` on (1/e every
 *             `far` metres, at most `fade`) and a low band of mist fills what lies below `low`; saturation applies to
 *             the painted world only (the paper sky keeps its colour); the paper's tooth granulates the washes,
 *             fixed to the screen.
 *             What a material writes into the picture's alpha says how its pixels are treated here: 1 (anything) as
 *             above; 0.5 the figure, whose line is always drawn; 0.75 PAINTED, a thing that carries its own paint
 *             (wash.js): its values are left exactly as they are (no contrast, no saturation, no vignette) and no
 *             line is drawn on it; only the mist with distance and the paper's grain are laid over it. The air itself
 *             can be changed per place with air({ near, far, most, tone, high, low }) (null: the look's own): `high`
 *             is [y0, y1], the air with distance whole below y0 metres and none above y1 (mist lies low: a dark
 *             roof far off stays ink); `low` is the
 *             place's own low cloud, { top, bottom, ragged, most, tone, clear: [d0, d1], beyond: [x, z, x, z], wide,
 *             rise: { seg: [x, z, x, z], by, ragged }, foot: [y0, y1, keep], deep: { tone, top, bottom } } (place.js
 *             says what each is). And the figure's edge with
 *             figure({ line, lost, spill, soft, ink, close }): how heavy his line is against the look's own, how far the half of
 *             his outline that lies on the ground is lost (his line stays on him; ink round him is laid on the
 *             place's paint), how much of the ground's brightness spills over his outline (the place's light coming
 *             round him: where it does, his own line gives way to it), and how far his outline is a wash's soft
 *             edge and not a cut one (0: as drawn); `ink` (1 where not given) is how far his line goes to the ink
 *             where it lies on his own dark wash, `close` (0 where not given) how far a pin-hole in him (ground
 *             seen through a gap a pixel or two wide) is closed with his own tone. The sheet's grain with grain({ wet, even, fine }) (null: the
 *             look's own, which granulates a wash: most in the mid tones, none in the darks): `wet` is how much of
 *             that law is kept, `even` an even grain over every tone (the deviation of a pixel, as shown, is a sixth
 *             of it), and `fine` how far that even grain is a fine one, each pixel its own, and not the paper's
 *             tooth (0: the tooth, which has as much in its blotches of 3 to 6 pixels as from pixel to pixel; 1:
 *             fine, as the grain of a painted picture is: half as much at each coarser size).
 * Without a look the chain is built exactly as before.
 */
import * as THREE from 'three/webgpu';
import {
  pass, renderOutput, uniform, vec2, vec3, vec4, mix, dot, float, abs, smoothstep, screenUV, screenSize, perspectiveDepthToViewZ, length,
  getViewPosition, screenCoordinate, step, texture, exp, log2, normalize, pow, min, max, sin, cos, fract, floor, Fn, If,
} from 'three/tsl';
import { makeLiving, SHEET_TONE } from './living.js';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';

// The fine grain of a painted picture (grain({ fine })): each pixel its own deviation, nothing shared between
// neighbours. Kept as the paper's tooth is (+-3 deviations as 0..1) and made once from a fixed seed, so that it is the
// same sheet every time; it lies on the screen at the size of CSS pixels, as the paper does. FINE_SOFT: read this
// share of a pixel off its centre, each pixel takes a little of its neighbours. The hall's painting (07-2, as shown
// 720 high) has, in its flat roof, sky and cloud, 0.48 to 0.59 as much grain at 1 to 3 pixels as from pixel to pixel
// and 0.23 to 0.27 as much at 3 to 6: a grain quite on its own would have 0.39 and 0.19, at 0.2 it has 0.52 and 0.30
// (and 0.42 of a sixth of `even` is then what a pixel differs by from the mean of its nearest neighbours).
// A light the figure carries (buildShot): how much of it lies on the painting round the thing, on him where the thing
// faces the eye, and on the ground a step ahead of him (shares of glow()'s strength).
const CARRIED = { round: 0.5, him: 0.5, pool: 0.42 };
const FINE = 512;
const FINE_SOFT = 0.2;
// The hand's wobble on painted things (grain({ wobble }), buildWash): the field is the blots sheet read coarse, once
// every 1 / `turns` of the way round the eye (as the ray's x and z over its y + 1.6: smooth wherever a camera looks),
// at mip `level` (so that what is left of it is its slow part); two differences of two readings, which have no lean
// to one side. `gain` brings such a difference to about one: with it, grain({ wobble: 1.5 }) moves an edge by 1.5 CSS
// pixels at its widest and by about half that on the mean.
// In a scene the field is fixed to the painting instead: the sheet once every `px` of the painting's pixels.
const WOBBLE = { turns: 9, level: 6, gain: 1.1, px: 180 };
let fineTex = null;
// A tone's curves as the picture reads them: a strip of 256, one curve a channel. ID_LUT: every level as it is.
const ID_LUT = new Uint8Array(256 * 4);
for (let i = 0; i < 256; i++) ID_LUT.set([i, i, i, 255], i * 4);
function idLut() {
  const t = new THREE.DataTexture(new Uint8Array(ID_LUT), 256, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}
function fineGrain() {
  if (fineTex) return fineTex;
  const data = new Uint8Array(FINE * FINE);
  let seed = 0x9e3779b9;
  const rnd = () => { // (mulberry32)
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const byte = (n) => Math.max(0, Math.min(255, Math.round(127.5 + (n * 255) / 6)));
  for (let i = 0; i < data.length; i += 2) {
    // (two normal deviates from two uniform ones, Box and Muller's way)
    const r = Math.sqrt(-2 * Math.log(1 - rnd())), a = 2 * Math.PI * rnd();
    data[i] = byte(r * Math.cos(a));
    data[i + 1] = byte(r * Math.sin(a));
  }
  fineTex = new THREE.DataTexture(data, FINE, FINE, THREE.RedFormat, THREE.UnsignedByteType);
  fineTex.wrapS = fineTex.wrapT = THREE.RepeatWrapping;
  fineTex.magFilter = fineTex.minFilter = THREE.LinearFilter;
  fineTex.colorSpace = THREE.NoColorSpace;
  fineTex.needsUpdate = true;
  return fineTex;
}

/**
 * A live water's own numbers, worked out from its entry (a scene's `live`, BUILD.md) and the painting's size:
 *   e    its four sides, each (nx, ny, c): a pixel (x, y) of the painting lies nx * x + ny * y + c pixels inside that
 *        side. A plain strip, and a side that lies on the painting's own edge: 1000 inside (never faded, never cut)
 *   hm   three rows: (x, y, 1) through them gives (along, across, 1) times one number. Along runs 0..1 from the
 *        strip's first end to its second and across 0..1 from side to side, as the strip lies in the world (a level
 *        strip seen in perspective: its far half takes fewer pixels than its near half)
 *   sp   [shaped 0|1, how many times longer than wide it really is, g, the pixels its sides fade over]
 *   gl   [how light a ripple's catch is, how light the light that runs along it, how many of those pass a second
 *        (its sign: which way), how many are on it at once]
 *   rp   [how dark a ripple's shaded side goes, the sheet's fineness where things count as 1, h, k]: things show
 *        k / (g * along + h * across + 1) as large as where the strip shows largest inside the painting
 * Pure numbers, so a page or a tool can ask what a shape comes to.
 */
export function waterLie(l, [W, H]) {
  const [x0, y0, x1, y1] = l.rect;
  const q = Array.isArray(l.quad) && l.quad.length === 4 ? l.quad : null;
  // (a plain strip lies along its longer side: from its left end, or from its top)
  const c = q ?? (x1 - x0 >= y1 - y0 ? [[x0, y0], [x0, y1], [x1, y1], [x1, y0]] : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  const mid = [(c[0][0] + c[1][0] + c[2][0] + c[3][0]) / 4, (c[0][1] + c[1][1] + c[2][1] + c[3][1]) / 4];
  const onEdge = (a, b) => (a[0] <= 2 && b[0] <= 2) || (a[1] <= 2 && b[1] <= 2) || (a[0] >= W - 2 && b[0] >= W - 2) || (a[1] >= H - 2 && b[1] >= H - 2);
  const e = c.map((a, i) => {
    const b = c[(i + 1) % 4];
    if (!q || onEdge(a, b)) return [0, 0, 1e3];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0];
    const n = Math.hypot(nx, ny) || 1;
    nx /= n;
    ny /= n;
    let k = -(nx * a[0] + ny * a[1]);
    if (nx * mid[0] + ny * mid[1] + k < 0) (nx = -nx), (ny = -ny), (k = -k);
    return [nx, ny, k];
  });
  // (its lie: (along, across) of (0, 0), (0, 1), (1, 1), (1, 0) are its corners in order: eight numbers from eight lines)
  const from = [[0, 0], [0, 1], [1, 1], [1, 0]];
  const A = [];
  c.forEach(([x, y], i) => {
    const [u, v] = from[i];
    A.push([u, v, 1, 0, 0, 0, -u * x, -v * x, x], [0, 0, 0, u, v, 1, -u * y, -v * y, y]);
  });
  let ok = true;
  for (let i = 0; i < 8 && ok; i++) {
    let p = i;
    for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (Math.abs(A[p][i]) < 1e-9) ok = false;
    else {
      [A[i], A[p]] = [A[p], A[i]];
      for (let r = 0; r < 8; r++) {
        const f = r === i ? 0 : A[r][i] / A[i][i];
        if (f) for (let k = i; k < 9; k++) A[r][k] -= f * A[i][k];
      }
    }
  }
  let hm = [[0, 0, 0], [0, 0, 0], [0, 0, 1]], g = 0, h = 0, fw = null;
  if (ok) {
    const m = A.map((r, i) => r[8] / r[i]); // (a b c / d e f / g h 1: (along, across, 1) -> the pixel, times one number)
    fw = m;
    const [a, b, cc, d, ee, f] = m;
    const C = [ee - f * m[7], -(d - f * m[6]), d * m[7] - ee * m[6]];
    const det = a * C[0] + b * C[1] + cc * C[2];
    const inv = [C[0], -(b - cc * m[7]), b * f - cc * ee, C[1], a - cc * m[6], -(a * f - cc * d), C[2], -(a * m[7] - b * m[6]), a * ee - b * d].map((v) => v / (det || 1));
    const w = inv[6] * mid[0] + inv[7] * mid[1] + inv[8]; // (the one number: 1 at its middle, so above 0 all over it)
    if (Math.abs(det) > 1e-12 && Math.abs(w) > 1e-12) (hm = [0, 3, 6].map((i) => [inv[i] / w, inv[i + 1] / w, inv[i + 2] / w])), (g = m[6]), (h = m[7]);
    else ok = false;
  }
  // (things count as 1 where the strip shows largest inside the painting: `amp` and `edge` are pixels there, wherever
  // its first end lies. A channel may begin under the painting's foot, or half a metre from the eye)
  const first = 1 + h / 2; // (the number at the middle of its first end)
  let most = 0;
  if (ok) for (let i = 0; i <= 200; i++) for (const v of [0, 0.5, 1]) {
    const u = i / 200, w = g * u + h * v + 1;
    if (w <= 1e-6) continue;
    const x = (fw[0] * u + fw[1] * v + fw[2]) / w, y = (fw[3] * u + fw[4] * v + fw[5]) / w;
    if (x >= -1 && x <= W + 1 && y >= -1 && y <= H + 1) most = Math.max(most, 1 / w);
  }
  const k0 = most > 0 ? 1 / most : first;
  const far = first / (g + h / 2 + 1); // (how large things show at the middle of its second end beside its first)
  const span = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const along = span([(c[0][0] + c[1][0]) / 2, (c[0][1] + c[1][1]) / 2], [(c[2][0] + c[3][0]) / 2, (c[2][1] + c[3][1]) / 2]);
  const wide = (span(c[0], c[1]) + span(c[2], c[3])) / 2;
  // (how long it really is, in its own widths: the place works it out from the painter's eye; without that, a guess
  // from how it shows: a floor seen from standing height shows about a third as deep as it is)
  const long = Math.min(400, Math.max(0.2, l.aspect ?? along / Math.max(1, wide) / 0.3));
  const shaped = q && ok ? 1 : 0;
  const patches = Math.min(6, Math.max(1, l.patches ?? 2));
  return {
    e, hm,
    sp: [shaped, long, g, l.edge ?? 3],
    gl: [l.glint ?? 0.05, l.run ? l.shine ?? 0.18 : 0, l.run ? patches / l.run : 0, patches],
    // (the sheet's fineness where things count as 1: its texels to a pixel along the strip there)
    rp: [l.ripple ?? (shaped ? 0.2 : 0), ((256 * long * far) / Math.max(1, along)) * (k0 / first) ** 2, h, k0],
  };
}

/**
 * The paper above and below a moment's band (a tall screen), where the scene names no sheet of its own: the broad
 * tone of what the band shows. `keep`: how much of that tone's own colour the paper keeps (1: all of it; under 1 it
 * goes toward grey; over 1 it is fuller than the average, which a mixing of many colours always leaves a little
 * dull). `gain` and `lift`: a step darker, and a breath of body in the same hue. Until 2026-12-14 it kept 0.6 and
 * its body was grey: every phone judge named the grey fields above and below a band, and the lead asked for "the
 * paper in the painting's own warm tone and never grey". Plain numbers; a page may change them (picture.bandPaper),
 * they are read whenever the band's paper is.
 */
export const BAND_PAPER = { keep: 1.2, gain: 0.94, lift: 0.02 };

/**
 * A scene's mist (its file's living strips of kind 'mist'), as it is laid on the painting: the painting's own tones a
 * little lighter where a wisp of the kit's sheet passes and as much darker where the same row's wisp half a sheet
 * on has gone, so the strip keeps its painting's lightness and its hue, and nothing is repainted. `sway`: how
 * strong, as a share of the strip's own strength (0: a mist does not show on its painting at all).
 * Until 2026-12-14 a mist was a veil: the sheet's bank laid over its strip in a pale cream mixed with the painting's
 * broad colour. That lightened and greyed every painting it lay on (the hall's fog strip 1 to 2 in a hundred lighter
 * and 3 to 5 less in colour; the foot of the House's last picture 10 to 17 lighter; Sarbug's strip 7 to 18 in its
 * brightest tenth), which tools/aspainted.mjs measured, and the lead's rule is that a scene is its painting.
 * Smoke, and a strip its file gives a tone of its own, are laid as they were: those are things, not the air.
 * A plain number; a page may change it (picture.mist), it is read when a scene comes on.
 */
export const MIST = { sway: 0.45 };

export function makePicture(renderer, camera) {
  const pipeline = new THREE.RenderPipeline(renderer);
  pipeline.outputColorTransform = false;
  const scenePass = pass(new THREE.Scene(), camera, { samples: 4 });
  /*
   * Ink laid on a painted scene (E.ink, engine.js): things drawn as they are, unlit, ungraded, with no brush line, in
   * three layers of their own, each its own small scene and pass (made the first time something is laid in it):
   *   under   on the painting, under his shadow and the figures (a moment's living ink: a path, a ring, a column)
   *   stand   in the world: hidden by whatever is nearer in the scene pass's depth (he, the place's hide* shapes),
   *           over whatever is farther (the cast's paper figures, a table's dishes, a robe)
   *   over    over everything (a name in gold rising, the letter)
   * Their colours are read as the screen shows them (a map in sRGB comes out as its own numbers, as the painting
   * does). Only buildShot lays them; elsewhere E.ink puts things in the chapter's own scene.
   * `stand` takes the air with distance, as the figures do (a paper figure far down a hall is in its haze); `under`
   * and `over` are as they are. None takes the hour: whoever lays a thing tints it by E.toneAt(point).
   * (The special scenes session's proposal, web/src/scenes/proposals/, applied 2026-12-09 21:53.)
   */
  const inkLayers = {}; // layer -> { scene, pass }
  // (no multisampling for them on a phone: three more multisampled sheets the size of the screen are more than it has)
  const INK_SAMPLES = globalThis.matchMedia?.('(pointer: coarse)').matches || (globalThis.devicePixelRatio || 1) >= 2.5 ? 0 : 4;
  const u = {
    exposure: uniform(1),
    tint: uniform(new THREE.Color(1, 1, 1)),
    contrast: uniform(0),
    sat: uniform(1),
    fade: uniform(1),
  };
  let glow = null;
  let look = null; // the grade a look asked for (setLook), or null: the plain M0 chain
  const lu = {
    pa: uniform(0.001), // outline: the angle one drawn pixel spans, radians
    px: uniform(1), // outline: half-width of the line's search, in drawn pixels (cssPx x the draw scale)
    vignette: uniform(0),
    splitAmount: uniform(0),
    shadows: uniform(new THREE.Color(1, 1, 1)),
    highlights: uniform(new THREE.Color(1, 1, 1)),
    ink: uniform(new THREE.Color(0, 0, 0)),
    k0: uniform(0.06),
    k1: uniform(0.12),
    projInv: uniform(new THREE.Matrix4()),
    camWorld: uniform(new THREE.Matrix4()),
    css: uniform(1), // drawn pixels to one CSS pixel
    paper: uniform(new THREE.Color(1, 1, 1)),
    mist: uniform(new THREE.Color(1, 1, 1)),
    airNear: uniform(6), // wash: the air begins this far from the eye, metres
    airFar: uniform(26), // and thickens by 1/e every so many metres
    airMost: uniform(0.84), // up to this much
    airHigh: uniform(new THREE.Vector2(1e5, 1e5 + 1)), // whole below .x metres of height, none above .y (a place's own)
    figLine: uniform(1), // wash: the weight of the figure's line against the look's own
    figLost: uniform(0), // how far the half of his outline that lies on the ground is lost (0: drawn, as in daylight)
    figSpill: uniform(0), // how much of the brightness beyond his outline comes over it
    figSoft: uniform(0), // how far his outline is a wash's soft edge (0: cut as drawn, 1: the mean of its neighbourhood)
    figInk: uniform(1), // how far his line goes to the ink where it lies on his own dark wash (1: all the way, as in daylight)
    figClose: uniform(0), // how far a pin-hole in him is closed with his own tone (0: left as drawn)
    // (two patches of the screen where a figure has no line and a soft edge, soften(): its middle and its reach
    // across and down, in shares of the screen, and how far, 0..1)
    softA: uniform(new THREE.Vector4(0.5, 0.5, 1, 1)),
    softAk: uniform(0),
    softB: uniform(new THREE.Vector4(0.5, 0.5, 1, 1)),
    softBk: uniform(0),
    grainWet: uniform(1), // wash: how much of the look's own grain (a wash granulating, most in the mid tones)
    grainEven: uniform(0), // and an even grain over every tone, as a sheet of paper has under a painting
    grainFine: uniform(0), // how far that even grain is fine (each pixel its own) and not the paper's tooth
    wobble: uniform(0), // wash: how far a painted thing's edges wander as a hand's do, CSS pixels (0: as drawn)
    // the low mist: a band below lowTop, all of it below lowBottom (the look's own, or a place's cloud: air())
    lowTop: uniform(0),
    lowBottom: uniform(-1),
    lowRag: uniform(0), // its top ragged by so many metres
    lowMost: uniform(1),
    lowClear: uniform(new THREE.Vector2(-1, 0)), // none nearer the eye than x, all of it from y on (metres)
    lowBeyond: uniform(new THREE.Vector4(0, 0, 0, 1)), // only beyond a line on the ground: none at (x, y), all at (z, w)
    lowBeyondOn: uniform(0),
    lowWide: uniform(1e6), // and only within so many metres of that line, to either side
    lowRise: uniform(new THREE.Vector4(0, 0, 0, 1)), // its top climbs between two points on the ground,
    lowRiseBy: uniform(0), // by so many metres,
    lowRiseRag: uniform(0), // ragged by so many metres along the way
    lowFoot: uniform(new THREE.Vector3(-1001, -1000, 1)), // thinner underneath: z of itself at height x and below, whole from y up
    lowDeep: uniform(new THREE.Color(1, 1, 1)), // darker in its depth: this tone at height lowDeepY.x and below,
    lowDeepY: uniform(new THREE.Vector2(-1001, -1000)), // its own tone from lowDeepY.y up (true heights, metres)
    lowOver: uniform(0), // 1: laid over the air with distance (a place's own cloud), 0: under it (the look's band)
  };
  // a scene's painting (shot()): the picture, its size in its own pixels, the window on it now in force (as shares of
  // it: x, y of its top left corner, its width and height), and how much of the sheet's grain is laid on the painting
  let shotNow = null;
  // The coarse levels of a scene's painting, for what is worked out from it once and not on every pixel (the band's
  // paper): its levels 4 and 7 as the graphics card has them, each level one bilinear read of the level above at each
  // of its own pixels' middles (which is how the card makes them: worked out off-line, 2026-12-14, this gives the
  // paper's tones of the special scenes' pictures to the last level, where a plain average was up to an eighth off).
  // In the painting's own numbers, 0..1. null where the painting cannot be read (the band's paper stays as it was).
  const coarseOf = new WeakMap(); // a painting's image -> { 4: { w, h, d }, 7: { w, h, d } }
  const coarse = (tex) => {
    const img = tex?.image;
    if (!img || typeof document === 'undefined') return null;
    if (coarseOf.has(img)) return coarseOf.get(img);
    let got = null;
    try {
      let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
      const cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      const cx = cv.getContext('2d', { willReadFrequently: true });
      cx.drawImage(img, 0, 0);
      const px = cx.getImageData(0, 0, w, h).data;
      let a = new Float32Array(w * h * 3);
      for (let i = 0, j = 0; i < px.length; i += 4, j += 3) (a[j] = px[i] / 255), (a[j + 1] = px[i + 1] / 255), (a[j + 2] = px[i + 2] / 255);
      got = {};
      for (let n = 1; n <= 7; n++) {
        const w2 = Math.max(1, w >> 1), h2 = Math.max(1, h >> 1), b = new Float32Array(w2 * h2 * 3);
        for (let y = 0; y < h2; y++) {
          const fy0 = Math.min(h - 1, Math.max(0, ((y + 0.5) / h2) * h - 0.5)), y0 = Math.floor(fy0), y1 = Math.min(h - 1, y0 + 1), fy = fy0 - y0;
          for (let x = 0; x < w2; x++) {
            const fx0 = Math.min(w - 1, Math.max(0, ((x + 0.5) / w2) * w - 0.5)), x0 = Math.floor(fx0), x1 = Math.min(w - 1, x0 + 1), fx = fx0 - x0;
            const i00 = (y0 * w + x0) * 3, i01 = (y0 * w + x1) * 3, i10 = (y1 * w + x0) * 3, i11 = (y1 * w + x1) * 3, o = (y * w2 + x) * 3;
            for (let c = 0; c < 3; c++) b[o + c] = (a[i00 + c] * (1 - fx) + a[i01 + c] * fx) * (1 - fy) + (a[i10 + c] * (1 - fx) + a[i11 + c] * fx) * fy;
          }
        }
        (a = b), (w = w2), (h = h2);
        if (n === 4 || n === 7) got[n] = { w, h, d: a };
      }
    } catch {
      got = null;
    }
    coarseOf.set(img, got);
    return got;
  };
  // (one read of a level at a point of the painting, in shares of it, as the card reads it: [r, g, b])
  const readAt = (L, u, v) => {
    const fx0 = Math.min(L.w - 1, Math.max(0, u * L.w - 0.5)), x0 = Math.floor(fx0), x1 = Math.min(L.w - 1, x0 + 1), fx = fx0 - x0;
    const fy0 = Math.min(L.h - 1, Math.max(0, v * L.h - 0.5)), y0 = Math.floor(fy0), y1 = Math.min(L.h - 1, y0 + 1), fy = fy0 - y0;
    const i00 = (y0 * L.w + x0) * 3, i01 = (y0 * L.w + x1) * 3, i10 = (y1 * L.w + x0) * 3, i11 = (y1 * L.w + x1) * 3, out = [0, 0, 0];
    for (let c = 0; c < 3; c++) out[c] = (L.d[i00 + c] * (1 - fx) + L.d[i01 + c] * fx) * (1 - fy) + (L.d[i10 + c] * (1 - fx) + L.d[i11 + c] * fx) * fy;
    return out;
  };
  // The band's paper, worked out: the broad tone of the band's upper half and of its lower half (twenty reads of
  // level 7 each, five across and four down, each weighed by its lightness, lum + 0.1: the paper a painting is on
  // shows in its light parts), and a scene's own sheet at the point it names (one read of level 4). Again only when
  // the painting, the band's rows (by more than a hundredth of the painting's height) or the scene's own point have
  // changed. The first time for a painting takes some hundredths of a second (its levels are made), so shot() does it
  // when the scene comes on, not at a band's first frame.
  const paperFor = { img: null, imgA: null, imgB: null, r0: -9, r1: -9, own: '' };
  const paperNow = () => {
    (su.paperKeep.value = BAND_PAPER.keep), (su.paperGain.value = BAND_PAPER.gain), (su.paperLift.value = BAND_PAPER.lift);
    const sh = shotNow, img = sh?.tex?.image, rows = sh?.win?.bandRows ?? [0, 1];
    // (the painting in force and the one coming: an hour may bring a painting of its own, the court by night. Until
    // 2026-12-14 the paper was read from the place's first painting whatever the hour, so under the court's night
    // the paper stayed the day's: a light field below a dark picture. tone() asks for it too, with a band up)
    const texA = toneA?.tex?.image ? toneA.tex : sh?.tex, texB = toneB?.tex?.image ? toneB.tex : sh?.tex;
    const imgA = texA?.image, imgB = texB?.image;
    const own = su.paperMode.value > 1.5 ? su.paperAt.value.x + ',' + su.paperAt.value.y : '';
    if (!img || (paperFor.img === img && paperFor.imgA === imgA && paperFor.imgB === imgB && Math.abs(rows[0] - paperFor.r0) < 0.01 && Math.abs(rows[1] - paperFor.r1) < 0.01 && paperFor.own === own)) return;
    (paperFor.img = img), (paperFor.imgA = imgA), (paperFor.imgB = imgB), (paperFor.r0 = rows[0]), (paperFor.r1 = rows[1]), (paperFor.own = own);
    const lv = coarse(sh.tex);
    if (!lv) return;
    const lvA = imgA === img ? lv : coarse(texA) ?? lv, lvB = imgB === img ? lv : imgB === imgA ? lvA : coarse(texB) ?? lv;
    const half = (L7, v0, v1) => {
      let r = 0, g = 0, b = 0, n = 0;
      for (const t of [0.125, 0.375, 0.625, 0.875]) for (const u of [0.1, 0.3, 0.5, 0.7, 0.9]) {
        const x = readAt(L7, u, v0 + (v1 - v0) * t);
        const k = 0.2126 * x[0] + 0.7152 * x[1] + 0.0722 * x[2] + 0.1;
        (r += x[0] * k), (g += x[1] * k), (b += x[2] * k), (n += k);
      }
      return [r / n, g / n, b / n];
    };
    const mid = (rows[0] + rows[1]) / 2;
    su.paperTop.value.setRGB(...half(lvA[7], rows[0], mid)); // (as the painting's own numbers: no conversion)
    su.paperLow.value.setRGB(...half(lvA[7], mid, rows[1]));
    su.paperTopB.value.setRGB(...half(lvB[7], rows[0], mid));
    su.paperLowB.value.setRGB(...half(lvB[7], mid, rows[1]));
    if (own) su.paperCol.value.setRGB(...readAt(lv[4], su.paperAt.value.x, su.paperAt.value.y));
  };
  // A figure's soft patches (soften()): the caller's list, and each brought to the screen as the eye has it now
  let softList = null;
  const softV = new THREE.Vector3(), softU = new THREE.Vector3(), softM = new THREE.Matrix4();
  const softNow = () => {
    const U = [[lu.softA, lu.softAk], [lu.softB, lu.softBk]];
    if (softList?.length) softM.copy(camera.matrixWorld).invert();
    for (let i = 0; i < 2; i++) {
      const s = softList?.[i], [at, k] = U[i];
      k.value = 0;
      if (!s || !(s.r > 0) || s.off) continue;
      softV.set(s.x ?? 0, s.y ?? 0, s.z ?? 0).applyMatrix4(softM);
      if (softV.z > -camera.near) continue; // (behind the eye)
      softU.set(softV.x, softV.y + s.r, softV.z).applyMatrix4(camera.projectionMatrix);
      softV.applyMatrix4(camera.projectionMatrix);
      const ry = Math.abs(softU.y - softV.y) / 2, el = renderer.domElement;
      if (!(ry > 1e-5)) continue;
      at.value.set((softV.x + 1) / 2, (1 - softV.y) / 2, (ry * (el.height || 1)) / (el.width || 1), ry);
      k.value = Math.min(1, Math.max(0, s.k ?? 1));
    }
  };
  const blank = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  blank.needsUpdate = true;
  const su = {
    paint: texture(blank),
    size: uniform(new THREE.Vector2(1456, 816)),
    win: uniform(new THREE.Vector4(0, 0, 1, 1)),
    bandRows: uniform(new THREE.Vector2(0, 1)), // the rows the band holds, in shares of the painting's height (paper outside them)
    band: uniform(0), // a moment's band (camera.js band()): 1 where the window runs past the painting's top and foot as paper
    inkIn: uniform(0), // 1 while a thing laid under him asks for it (userData.within): that ink ends at the band's torn edge, as the painting does, and lies on no paper
    rise: uniform(0), // the rise (rise()): 0 the painting, 1 the whole frame bare, lit paper
    sheet: uniform(0),
    // (a scene's own band paper, where its file names one (shot.paper): 0 none (the band's average), 1 a colour, 2 the
    // painting's own sheet at a point of it)
    paperMode: uniform(0),
    paperCol: uniform(new THREE.Color(1, 1, 1)),
    paperAt: uniform(new THREE.Vector2(0.5, 0.05)),
    // (the band's paper where the scene names none: the broad tone of the band's upper half and of its lower half, as
    // the painting has them, worked out from its own coarse levels when the scene comes on and when the band's rows change: paperNow())
    paperTop: uniform(new THREE.Color(1, 1, 1)),
    paperLow: uniform(new THREE.Color(1, 1, 1)),
    // (the same two of the painting the coming hour brings, where it brings one: paperNow)
    paperTopB: uniform(new THREE.Color(1, 1, 1)),
    paperLowB: uniform(new THREE.Color(1, 1, 1)),
    paperKeep: uniform(BAND_PAPER.keep), // (BAND_PAPER, above; set again whenever the band's paper is read)
    paperGain: uniform(BAND_PAPER.gain),
    paperLift: uniform(BAND_PAPER.lift),
    mistSway: uniform(MIST.sway), // (MIST, above; set again when a scene comes on)
    airTone: uniform(0), // (1: the scene's file names its air's tone; 0: the painting's own colour round the figure)
    // the hour's ink (tone()): a tone is its curves (a strip of 256, one curve a channel), its tint and saturation,
    // and maybe a painting of its own; A is the one in force, B the one coming, toneMix how far along
    lutA: texture(idLut()),
    gradeA: uniform(new THREE.Vector4(1, 1, 1, 1)),
    paintB: texture(blank),
    lutB: texture(idLut()),
    gradeB: uniform(new THREE.Vector4(1, 1, 1, 1)),
    toneMix: uniform(0),
    lit: uniform(0), // how far the scene's lamps are lit in the hour in force (by night: 1): its painted flames flicker by it
    drawn: uniform(0), // how far the picture lights the painted flames itself (an hour that is the day's painting in other ink)
    glow: uniform(new THREE.Vector4(0.78, 0.61, 0.27, 0)), // a light the figure carries: its colour, and how strong
    sink: uniform(new THREE.Vector4(0, 0, 0, 0)), // feet in mist (sink()): the row his sink line shows at (a share down the painting), the mist's depth in metres, the level he stands on
    glowAt: uniform(new THREE.Vector4(0.5, 0.5, 60, 1)), // where it shows (shares of the painting), how wide its glow lies (the painting's pixels), and how far the thing is turned to the eye (0: hidden behind him)
    glowLow: uniform(new THREE.Vector4(0.5, 0.5, 0, 0)), // the ground a step ahead of him that takes a little of it: where (shares of the painting), and how wide and how deep its pool lies there (the painting's pixels; 0: none)
  };
  const living = makeLiving(su); // (living.js: a painting's clouds stream, its boughs bend, and it paints itself as he arrives)
  // living ink (a scene's `live`, BUILD.md): how many of each kind a scene may have, and each one's numbers. rect: its
  // strip, in shares of the painting (x0, y0, x1, y1); soft: how far in each side fades (left, top, right, bottom);
  // par: strength, speed, seed, and the distance it lies at (metres; 1e9: behind every figure); tone: its own, and
  // whether its file names one; ext, by kind: mist (drift x, y in the painting's pixels a second; and 1 for smoke), water (how far its
  // pixels tremble), drips (how many drops, how far the tips sway), birds (how many, how large), plume (seconds a
  // breath, where it rises from: x, y in shares of the painting)
  const LIVE_MAX = { mist: 4, water: 4, drips: 3, birds: 2, lamp: 16, plume: 1 };
  const LIVE_STRENGTH = { mist: 0.3, water: 1, drips: 1, birds: 0.85, lamp: 1, plume: 0.55 };
  const slot = () => ({
    rect: uniform(new THREE.Vector4(0, 0, 1, 1)), soft: uniform(new THREE.Vector4(0.01, 0.01, 0.01, 0.01)), par: uniform(new THREE.Vector4(0, 1, 0, 1e9)),
    tone: uniform(new THREE.Vector4(1, 1, 1, 0)), ext: uniform(new THREE.Vector4(0, 0, 0, 0)),
  });
  const lv = Object.fromEntries(Object.entries(LIVE_MAX).map(([k, n]) => [k, Array.from({ length: n }, slot)]));
  // (a water's own: its shape where its file gives one, its glint, its ripples, the light that runs along it:
  // waterLie(), above)
  for (const sl of lv.water) {
    sl.e = [0, 1, 2, 3].map(() => uniform(new THREE.Vector3(0, 0, 1e3)));
    sl.hm = [uniform(new THREE.Vector3(0, 0, 0)), uniform(new THREE.Vector3(0, 0, 0)), uniform(new THREE.Vector3(0, 0, 1))];
    sl.sp = uniform(new THREE.Vector4(0, 1, 0, 3));
    sl.gl = uniform(new THREE.Vector4(0.05, 0, 0, 2));
    sl.rp = uniform(new THREE.Vector4(0, 2, 0, 1));
  }
  // lamps that stand in the scene and ask to be drawn (its `lights` with `draw`): each one's pool of light on the
  // painted ground and its flame, as far as the look says the hour lights them (lamps(), below). pos: where its flame
  // is (x, y, z) and the pool's radius, metres; px: the flame in the painting (x, y in shares of it), its size there
  // in the painting's pixels, and its strength; on: how far its pool and its flame are drawn now
  const LIGHT_MAX = 8;
  const lt = Array.from({ length: LIGHT_MAX }, () => ({
    pos: uniform(new THREE.Vector4(0, 0, 0, 1)), px: uniform(new THREE.Vector4(0, 0, 4, 0)), tone: uniform(new THREE.Vector3(1, 0.74, 0.42)),
    on: uniform(new THREE.Vector2(0, 0)),
  }));
  function lightSet(list, [W, H]) {
    const all = (list || []).slice(0, LIGHT_MAX);
    all.forEach((l, i) => {
      lt[i].pos.value.set(l.x, l.y, l.z, l.r);
      lt[i].px.value.set(l.flame[0] / W, l.flame[1] / H, l.size, l.strength ?? 1);
      lt[i].tone.value.set(...l.tone);
      lt[i].on.value.set(0, 0);
    });
    return all.length;
  }
  /** Fills the slots from a scene's list; returns what the chain is built for: how many of each kind, each flock's size. */
  function liveSet(list, [W, H]) {
    const n = { mist: 0, water: 0, drips: 0, birds: 0, lamp: 0, plume: 0 };
    const birds = [], waters = [];
    for (const l of list || []) {
      const i = n[l.kind];
      if (i === undefined || i >= LIVE_MAX[l.kind]) continue;
      n[l.kind]++;
      const sl = lv[l.kind][i];
      const [x0, y0, x1, y1] = l.rect;
      sl.rect.value.set(x0 / W, y0 / H, x1 / W, y1 / H);
      // (a side that lies on the painting's own edge is not faded: there is nothing beyond it to fade into)
      const soft = Math.max(1, Math.min(x1 - x0, y1 - y0) * (l.kind === 'drips' ? 0.1 : 0.3));
      sl.soft.value.set(x0 <= 2 ? 1e-5 : soft / W, y0 <= 2 ? 1e-5 : soft / H, x1 >= W - 2 ? 1e-5 : soft / W, y1 >= H - 2 ? 1e-5 : soft / H);
      sl.par.value.set(l.strength ?? LIVE_STRENGTH[l.kind], l.speed ?? 1, l.seed ?? i * 7.31 + 1, l.dist ?? 1e9);
      sl.tone.value.set(...(l.tone ?? [1, 1, 1]), l.tone ? 1 : 0);
      if (l.kind === 'mist') sl.ext.value.set(l.drift?.[0] ?? 5, l.drift?.[1] ?? 0, 0, l.smoke ? 1 : 0);
      else if (l.kind === 'water') {
        sl.ext.value.set(l.amp ?? 1.6, 0, 0, 0);
        const lie = waterLie(l, [W, H]);
        lie.e.forEach((v, k) => sl.e[k].value.set(...v));
        lie.hm.forEach((v, k) => sl.hm[k].value.set(...v));
        sl.sp.value.set(...lie.sp);
        sl.gl.value.set(...lie.gl);
        sl.rp.value.set(...lie.rp);
        // (a shaped one fades at its own sides, not at the box round them)
        if (lie.sp[0]) sl.soft.value.set(1e-5, 1e-5, 1e-5, 1e-5);
        // (which of its two ways the chain draws it: 0 the plain sheet, 1 with a shape, shaded ripples or a running light)
        waters.push(lie.sp[0] || lie.rp[0] > 0 || lie.gl[2] !== 0 ? 1 : 0);
      }
      else if (l.kind === 'drips') sl.ext.value.set(l.count ?? Math.min(12, Math.max(2, Math.round((x1 - x0) / 110))), l.sway ?? 1.5, 0, 0);
      else if (l.kind === 'birds') {
        const c = Math.min(40, Math.max(1, l.count ?? 3));
        birds.push(c);
        sl.ext.value.set(c, l.size ?? Math.min(7, Math.max(2.2, (y1 - y0) * 0.035)), 0, 0);
      } else if (l.kind === 'plume') sl.ext.value.set(l.period ?? 8, (l.source?.[0] ?? (x0 + x1) / 2) / W, (l.source?.[1] ?? y1) / H, 0);
      else sl.ext.value.set(0, 0, 0, 0);
    }
    return { live: n, birds, waters };
  }
  /** Sets the two tones (each { tex, lut, tint, sat, lamps } or null: as painted); returns how the chain reads them. */
  let toneA = null, toneB = null;
  function toneSet(a, b, base) {
    toneA = a || null;
    toneB = b || null;
    const fill = (lut, grade, t) => {
      lut.value.image.data.set(t?.lut ?? ID_LUT);
      lut.value.needsUpdate = true;
      grade.value.set(...(t?.tint ?? [1, 1, 1]), t?.sat ?? 1);
    };
    fill(su.lutA, su.gradeA, toneA);
    fill(su.lutB, su.gradeB, toneB);
    su.paint.value = toneA?.tex ?? base;
    su.paintB.value = toneB?.tex ?? base;
    return toneB ? 'x' : toneA ? 'a' : 'n';
  }
  // what a pixel's alpha says it is (the head of this file): 1 where it is a painted thing's
  const paintedBy = (a) => float(1).sub(smoothstep(0.08, 0.2, abs(a.sub(0.75))));

  // ink lines: the second difference of 1/distance, left-right and up-down, relative to the centre's
  function outlineEdge() {
    const depth = scenePass.getTextureNode('depth');
    const near = float(camera.near);
    const far = float(camera.far);
    const inv = (uv) => float(1).div(perspectiveDepthToViewZ(depth.sample(uv), near, far).negate());
    const t = vec2(lu.px).div(screenSize);
    const c = inv(screenUV);
    const l = inv(screenUV.sub(vec2(t.x, 0)));
    const r = inv(screenUV.add(vec2(t.x, 0)));
    const d = inv(screenUV.sub(vec2(0, t.y)));
    const up = inv(screenUV.add(vec2(0, t.y)));
    // a jump (silhouette): the second difference against the depth itself
    const sx = abs(l.add(r).sub(c.mul(2)));
    const sy = abs(d.add(up).sub(c.mul(2)));
    const jump = smoothstep(lu.k0, lu.k1, sx.add(sy).div(c));
    // a crease (a box's edge, where floor meets wall): the second difference against the first, which is large
    // wherever the slope of the surface changes, near or far; the floor term keeps flat faces seen head-on quiet
    const floor = c.mul(lu.px).mul(lu.pa).mul(1.5);
    const crease = sx.div(abs(r.sub(l)).add(floor)).max(sy.div(abs(up.sub(d)).add(floor)));
    const real = smoothstep(8e-5, 2e-4, sx.max(sy).div(c)); // (and not depth's own rounding)
    return jump.max(smoothstep(0.5, 0.7, crease).mul(real));
  }

  // the brush line: like outlineEdge, but heavy and alive. It belongs to the NEARER of the two surfaces it parts: its
  // weight and its breaks are read from a blot fixed to the world at the nearest surface within its longest reach, so
  // both sides of a silhouette agree (read under each pixel, the far side chewed the line into a comb). It runs thick
  // and thin over metres, not centimetres; whole runs of it are lost where the brush lifted, most on the lit side
  // (where the scene is bright), and it thins as it goes; creases lighter than outlines; it fades with distance (the
  // far is carried by tone alone). The blots are read at a level chosen from the distance, never from the screen's
  // own slopes (which jump at every silhouette).
  // how far a pixel lies in a soft patch (soften()): 1 within three quarters of its reach, 0 a little past it
  function softAt(uv) {
    const one = (s, k) => float(1).sub(smoothstep(0.75, 1.15, length(uv.sub(s.xy).div(s.zw)))).mul(k);
    return max(one(lu.softA, lu.softAk), one(lu.softB, lu.softBk));
  }
  function brushEdge(depthC, lit, blots, figHere, lumSpill, o = {}) {
    // (o: where the pixel is read, and what a mark means there; a scene reads its solid layer a little to one side
    // and knows the figure by its own rule: buildShot)
    const screenUV_ = o.at ?? screenUV;
    const figBy = o.figOf ?? ((a) => float(1).sub(smoothstep(0.55, 0.7, a)));
    const paintBy = o.paintedOf ?? paintedBy;
    const depthT = scenePass.getTextureNode('depth');
    const near = float(camera.near);
    const far = float(camera.far);
    const inv = (dz) => float(1).div(perspectiveDepthToViewZ(dz, near, far).negate());
    const tp = vec2(lu.px.mul(1.7)).div(screenSize);
    let best = vec3(screenUV_, depthC);
    for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const q = screenUV_.add(vec2(tp.x.mul(ox), tp.y.mul(oy)));
      const dq = depthT.sample(q).r;
      best = mix(best, vec3(q, dq), step(dq, best.z));
    }
    const vpN = getViewPosition(best.xy, best.z, lu.projInv);
    const wpN = lu.camWorld.mul(vec4(vpN, 1)).xyz;
    const dN = length(vpN);
    const at = wpN.xz.add(wpN.y.mul(vec2(0.37, 0.61)));
    const lod = (scale) => log2(dN.mul(lu.pa).mul(scale * 1024).max(1));
    // (it swells and breaks within one boulder's outline: the blot turns over about every two metres)
    const w = texture(blots, at.mul(0.42)).level(lod(0.42)).r; // (weight)
    const run = texture(blots, at.mul(0.27).add(0.31)).level(lod(0.27)).r; // (where the brush lifted)
    // the figure (his materials write alpha 0.5, wash.js decorate): his line is always drawn, and keeps some body
    const nearest = scenePass.getTextureNode('output').sample(best.xy);
    const fig = figBy(nearest.a);
    const thr = mix(mix(float(0.16), float(0.55), lit), float(0.0), fig);
    const present = smoothstep(thr.sub(0.1), thr.add(0.1), run);
    // (his line is a finer brush's, and it changes too: a hair's width round his pale cloth, heavy round his darks)
    const pale = smoothstep(0.06, 0.34, dot(nearest.rgb, vec3(0.2126, 0.7152, 0.0722)));
    const wt = mix(w.mul(w.sqrt()), mix(float(0.5), float(0.1), pale).mul(w.mul(0.5).add(0.75)).mul(lu.figLine), fig);
    // (a far line is a thin one: the brush's width is a thing's, not the screen's)
    const thin = float(9).div(dN.max(0.001)).clamp(0.3, 1);
    const reach = lu.px.mul(float(0.16).add(wt.mul(1.7))).mul(present.mul(0.7).add(0.3)).mul(thin);
    const c = inv(depthC);
    // two rings of four: the stroke's dark core (both find the edge) inside a half-tone wet fringe (only the wider
    // one does), which also takes the stair-steps out of its border
    const ring = (rr) => {
      const t = vec2(rr).div(screenSize);
      const l = inv(depthT.sample(screenUV_.sub(vec2(t.x, 0))).r);
      const r = inv(depthT.sample(screenUV_.add(vec2(t.x, 0))).r);
      const d = inv(depthT.sample(screenUV_.sub(vec2(0, t.y))).r);
      const up = inv(depthT.sample(screenUV_.add(vec2(0, t.y))).r);
      const sx = abs(l.add(r).sub(c.mul(2)));
      const sy = abs(d.add(up).sub(c.mul(2)));
      const jump = smoothstep(lu.k0, lu.k1, sx.add(sy).div(c));
      const floor = c.mul(rr).mul(lu.pa).mul(1.5);
      const crease = sx.div(abs(r.sub(l)).add(floor)).max(sy.div(abs(up.sub(d)).add(floor)));
      const real = smoothstep(8e-5, 2e-4, sx.max(sy).div(c));
      return jump.max(smoothstep(0.5, 0.75, crease).mul(real).mul(0.4));
    };
    const line = ring(reach).mul(0.3).add(ring(reach.mul(0.6)).mul(0.7));
    const fade = float(1).sub(smoothstep(8.0, 20.0, dN).mul(0.95)); // (no dashes on a far edge: the far is tone alone)
    // (the figure's line, where a place asks: kept on him, lost round him. The half of his outline that lies on the
    // ground is ink laid on the place's own paint, a contour round a cut-out; the half on him is his own drawing, and
    // it stays, but for where brightness lies just beyond his edge: there the light comes over it)
    const found = mix(float(1), figHere.mul(float(1).sub(smoothstep(0.03, 0.15, lumSpill))), fig.mul(lu.figLost));
    // (and none at all where the nearer surface carries its own paint: a painting needs no outline drawn round it)
    // (nor a figure's in a soft patch, soften(): a robe in the air is a wash there, not a drawn thing)
    return line.mul(present).mul(float(0.6).add(w.mul(0.4))).mul(fade).mul(found).mul(float(1).sub(paintBy(nearest.a))).mul(float(1).sub(fig.mul(softAt(screenUV_)))).clamp(0, 1);
  }

  function buildWash(w) {
    const blots = w.sheets.blots;
    const paperT = w.sheets.paper;
    const fineT = fineGrain();
    const out = scenePass.getTextureNode('output');
    // the hand's wobble (grain({ wobble })): a painted thing's edges are a model's, ruled; a brush's wander by a pixel
    // or two. So paint is read a little to one side of where it was drawn, by a slow field that is fixed to the
    // world's directions and not to the screen (turning the camera carries it with the place: nothing swims; walking
    // past a near thing lets its edge crawl a little, as a drawn line boils). Only paint moves, and only onto paint:
    // the figure, and whatever touches him, stay where they are. Flat paint does not change by it; an edge does.
    const ray = normalize(getViewPosition(screenUV, float(0.5), lu.projInv));
    const wray = lu.camWorld.mul(vec4(ray, 0)).xyz;
    const wq = wray.xz.div(wray.y.add(1.6)).mul(WOBBLE.turns);
    const wb = (ox, oy) => texture(blots, wq.add(vec2(ox, oy))).level(WOBBLE.level).r;
    const wob = vec2(wb(0, 0).sub(wb(0.41, 0.17)), wb(0.73, 0.29).sub(wb(0.19, 0.67))).mul(WOBBLE.gain).mul(lu.wobble).mul(lu.css).div(screenSize);
    if (w.debug === 'wobble') {
      // (the field itself, as CSS pixels: grey is none, a full step of red or green is 4 pixels to one side)
      pipeline.outputNode = vec4(wob.mul(screenSize).div(lu.css).div(8).add(0.5), 0.5, 1);
      pipeline.needsUpdate = true;
      return;
    }
    const moved = paintedBy(scenePass.a).mul(paintedBy(out.sample(screenUV.add(wob)).a)).mul(step(1e-4, lu.wobble));
    const uvP = screenUV.add(wob.mul(moved));
    const src = out.sample(uvP);
    const depth = scenePass.getTextureNode('depth').sample(uvP).r;
    const geo = step(depth, 0.99999); // (1 where something was drawn into depth; 0 for the paper sky and the painted distance)
    const vp = getViewPosition(uvP, depth, lu.projInv);
    const wp = lu.camWorld.mul(vec4(vp, 1)).xyz;
    const shown = renderOutput(vec4(src.rgb.mul(u.exposure).mul(u.tint), 1), THREE.NoToneMapping, THREE.SRGBColorSpace).rgb.clamp(0, 1);
    // (a painted thing's values are its own: no contrast, no saturation, no vignette on it)
    const own = paintedBy(src.a);
    const graded = float(1).sub(own);
    const hard = mix(shown, shown.mul(shown).mul(float(3).sub(shown.mul(2))), u.contrast.mul(graded));
    const lum = dot(hard, vec3(0.2126, 0.7152, 0.0722));
    let col = mix(vec3(lum), hard, mix(float(1), u.sat, geo.mul(graded)));
    const dist = length(vp);
    // what lies beyond the figure's outline, as light: the mean of twelve points round each pixel (two rings of six,
    // 2.2 and 5 CSS pixels out), counting only what is not the figure
    let spill = vec3(0);
    for (const [rad, turn, wgt] of [[2.2, 0, 0.6 / 6], [5, Math.PI / 6, 0.4 / 6]]) {
      for (let i = 0; i < 6; i++) {
        const a = turn + (i * Math.PI) / 3;
        const s = out.sample(screenUV.add(vec2(Math.cos(a) * rad, Math.sin(a) * rad).mul(lu.css).div(screenSize)));
        spill = spill.add(s.rgb.mul(smoothstep(0.55, 0.7, s.a)).mul(wgt));
      }
    }
    const lumOf = (c) => dot(c, vec3(0.2126, 0.7152, 0.0722));
    const figHere = float(1).sub(smoothstep(0.55, 0.7, src.a)); // (1 on the figure: his materials write alpha 0.5)
    const edge = brushEdge(depth, smoothstep(0.45, 0.78, lum), blots, figHere, lumOf(spill));
    if (w.debug === 'line') {
      pipeline.outputNode = vec4(vec3(float(1).sub(edge)), 1);
      pipeline.needsUpdate = true;
      return;
    }
    // (his line where it lies on his own dark wash, figure({ ink }): a dark shape with an ink line round it is an
    // outlined cut-out, so there the line goes only part of the way to the ink, a wash laid a little deeper at its
    // edge. Where he is pale, lit cloth, it is the brush line it always was)
    const lineOn = mix(float(1), mix(lu.figInk, float(1), smoothstep(0.25, 0.5, lumOf(col))), figHere);
    col = mix(col, lu.ink, edge.mul(lineOn));
    // the place's brightness comes round the figure (figure({ spill })): what lies beyond his outline, where it is
    // bright, spills a little way over it, so against an opening he is a dark shape with a soft lit edge and not a
    // cut-out. Laid over his line (the light wins), under the air
    // (as light, then shown as the picture shows light: a square root is near enough to sRGB for a glow)
    const spilt = spill.mul(u.exposure).mul(u.tint).clamp(0, 1).sqrt().mul(figHere).mul(lu.figSpill);
    col = float(1).sub(float(1).sub(col).mul(float(1).sub(spilt.clamp(0, 1))));
    // his outline is a wash's edge, not a cut (figure({ soft })): where it passes through a pixel's neighbourhood (the
    // pixel and eight points round it, 1.5 CSS pixels apart, weighted 4, 2 and 1 as a small blur is) the picture is
    // that blur, most where between a quarter and three quarters of the neighbourhood is his, and not at all inside
    // him or away from him. Without it he is the one stair-stepped thing in a painted place. (His line is drawn at
    // each pixel and his neighbours are read without it, so along his outline it thins into the soft edge; inside
    // him it stays as drawn.)
    {
      const asShown = (c) => renderOutput(vec4(c.mul(u.exposure).mul(u.tint), 1), THREE.NoToneMapping, THREE.SRGBColorSpace).rgb.clamp(0, 1);
      let his = figHere.mul(4);
      let blur = col.mul(4);
      let hisOwn = col.mul(figHere).mul(4); // (what is his in that neighbourhood, and only that)
      for (const [ox, oy, wgt] of [[1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1]]) {
        const s = out.sample(screenUV.add(vec2(ox * 1.5, oy * 1.5).mul(lu.css).div(screenSize)));
        const f = float(1).sub(smoothstep(0.55, 0.7, s.a));
        his = his.add(f.mul(wgt));
        blur = blur.add(asShown(s.rgb).mul(wgt));
        hisOwn = hisOwn.add(asShown(s.rgb).mul(f).mul(wgt));
      }
      const share = his.div(16);
      const edgeBand = smoothstep(0, 0.25, share).mul(float(1).sub(smoothstep(0.75, 1, share)));
      col = mix(col, blur.div(16), edgeBand.mul(max(lu.figSoft, softAt(screenUV))));
      // (and a wash closes over a pin-hole, figure({ close }): a pixel that is not his with most of its
      // neighbourhood his (the ground seen between his fingers, between his sleeve and his side) is a speck of
      // light in a dark shape that no brush leaves. It takes his own tone there, and only where that is the darker:
      // his line in a crevice is not lifted, and dark ground seen through pale lit cloth stays. A pixel beside a
      // straight stretch of his outline has a quarter of its neighbourhood his, and is left alone)
      const hisTone = hisOwn.div(his.max(0.001));
      const hole = smoothstep(0.42, 0.62, share).mul(float(1).sub(figHere)).mul(smoothstep(0.0, 0.03, lumOf(col).sub(lumOf(hisTone))));
      col = mix(col, hisTone, hole.mul(lu.figClose));
    }
    // distance fades to the paper; a low band of mist below `low`
    // (the air thickens steadily from `near` on, by 1/e every `far` metres: a tree across the yard already sits back)
    // (and a place may keep it off what is high, air({ high }): mist lies low, and a dark roof seen from far down
    // a hall stays ink where a mist with distance alone would lift it to a brown)
    const far = float(1).sub(exp(dist.sub(lu.airNear).max(0).div(lu.airFar).negate())).mul(lu.airMost)
      .mul(float(1).sub(smoothstep(lu.airHigh.x, lu.airHigh.y, wp.y)));
    // (the low mist is the look's own band, or a place's cloud: air({ low }). How far a point lies along a line on the
    // ground, 0 at its first end and 1 at its second, is what "only beyond" and "rising" are measured by)
    const lowb = texture(blots, wp.xz.mul(0.06)).r;
    const along = (seg, ragM) => {
      const d = seg.zw.sub(seg.xy);
      const dd = dot(d, d).max(1e-6);
      return dot(wp.xz.sub(seg.xy), d).div(dd).add(ragM.div(dd.sqrt()));
    };
    // (and how far it lies to the side of that line, metres)
    const aside = (seg) => {
      const d = seg.zw.sub(seg.xy);
      const p = wp.xz.sub(seg.xy);
      return abs(p.x.mul(d.y).sub(p.y.mul(d.x))).div(dot(d, d).max(1e-6).sqrt());
    };
    const risen = lu.lowRiseBy.mul(smoothstep(0, 1, along(lu.lowRise, lowb.sub(0.5).mul(lu.lowRiseRag))));
    const lowY = wp.y.add(lowb.sub(0.5).mul(lu.lowRag)).sub(risen);
    const low = float(1).sub(smoothstep(lu.lowBottom, lu.lowTop, lowY)).mul(float(0.7).add(lowb.mul(0.3)))
      .mul(mix(lu.lowFoot.z, float(1), smoothstep(lu.lowFoot.x, lu.lowFoot.y, lowY)))
      .mul(mix(float(1), smoothstep(0, 1, along(lu.lowBeyond, float(0))).mul(float(1).sub(smoothstep(lu.lowWide, lu.lowWide.mul(1.25), aside(lu.lowBeyond).add(lowb.sub(0.5).mul(lu.lowRag))))), lu.lowBeyondOn))
      .mul(smoothstep(lu.lowClear.x, lu.lowClear.y, dist)).mul(lu.lowMost);
    // (darker in its depth where a place says so: a bank's foot stands in the place's shadow)
    const lowTone = mix(lu.lowDeep, lu.mist, smoothstep(lu.lowDeepY.x, lu.lowDeepY.y, wp.y));
    // (the look's own band lies under the air, as it always has. A place's own cloud is laid over it, as its
    // sculpted cloud is (a material named cloud takes no air): the cloud's tones are then what is seen of it from
    // any distance, and a thing standing in it goes to the tone of the bank beside it whether it is 15 m off or 40)
    col = mix(col, lowTone, low.mul(geo).mul(float(1).sub(lu.lowOver)));
    col = mix(col, lu.paper, far.mul(geo));
    col = mix(col, lowTone, low.mul(geo).mul(lu.lowOver));
    // the paper sheet over the whole frame, fixed to the screen at the size of CSS pixels (the same on a phone)
    const pc = screenCoordinate.xy.div(lu.css);
    // (the grain granulates a wash: it shows where ink lies and barely on bare paper, so it is not a filter on top)
    const grain = texture(paperT, pc.div(1024)).r.sub(0.5); // (stored: the paper's tooth, +-3 deviations as 0..1)
    const stain = texture(blots, pc.div(2900).add(0.2)).level(2).r.sub(0.5);
    const wet = float(1).sub(smoothstep(0.3, 0.8, dot(col, vec3(0.2126, 0.7152, 0.0722))));
    col = col.mul(float(1).add(grain.mul(0.3).mul(w.grain).mul(wet.mul(0.8).add(0.2)).mul(lu.grainWet)).add(stain.mul(0.04)));
    // (and, where a place asks, the sheet's own even grain: the same in the darks and the lights: grain(). Fine where
    // told so: a pixel's own deviation with nothing shared between neighbours, as a painted picture's grain is)
    const fine = texture(fineT, pc.add(FINE_SOFT).div(FINE)).r.sub(0.5);
    col = col.add(mix(grain, fine, lu.grainFine).mul(lu.grainEven));
    col = col.mul(float(1).sub(lu.vignette.mul(graded).mul(smoothstep(0.35, 0.9, length(screenUV.sub(0.5).mul(vec2(1.25, 1)))))));
    pipeline.outputNode = vec4(inkFade(col.clamp(0, 1), blots), 1);
    pipeline.needsUpdate = true;
  }

  // The fade between chapters in the wash look (u.fade: 0 all gone, 1 shown): ink flooding the sheet from its blots,
  // not a dimmer. At 1 nothing of it is there.
  function inkFade(col, blots) {
    const pc = screenCoordinate.xy.div(lu.css);
    const b = texture(blots, pc.div(1500)).r.mul(0.7).add(texture(blots, pc.div(420).add(0.3)).r.mul(0.3));
    const cover = smoothstep(b.sub(0.12), b.add(0.12), float(1).sub(u.fade).mul(1.35).sub(0.2));
    return mix(col, lu.ink, cover);
  }

  /*
   * A scene (BUILD.md, "A scene as a shot"): the painting itself is the picture, pixel for pixel, and only what is
   * solid is drawn over it. The scene pass holds nothing but the figures (their colour, and in the alpha half of how
   * much of the pixel is theirs: wash.js writes 0.5 for a figure, and nothing else writes at all, so a figure's edge
   * comes out of the multisampling as its true cover) and, in depth only, the things he passes behind and the ground
   * his shadow falls on. Here:
   *
   *   the painting under the window (shot.win, a part of it the shape of the screen)
   *     -> his shadow, a dark wash on the painting's own pixels, wherever something lies in depth at the level of
   *        his feet (the look's own blot, wash.js, asked for the world point under each pixel)
   *     -> the figures over it: graded as the look grades a figure, their brush line, the painting's brightness
   *        spilling over their outline, their outline a wash's soft edge, the air with distance on them alone
   *     -> the sheet's grain: on the figures as strong as the painting's own, on the painting only what su.sheet says
   *
   * The solid layer is read a little to one side by a slow field fixed to the painting (grain({ wobble })): where a
   * hidden thing's ruled edge cuts a figure, the cut wanders as a brush's edge does. The painting itself is never moved.
   */
  function buildShot(w) {
    const blots = w.sheets.blots;
    /**
     * c with the ink of `layer` laid over it (premultiplied in its pass). `deep`: only where nothing in the scene pass
     * is nearer; `air`: { tone, at(metres) }, the air with distance laid on it first, as it is on the figures.
     * (uvF and depth are this function's own, further down: read where the figures are read.)
     */
    const layInk = (c, layer, deep = false, air = null, share = null) => {
      const L = inkLayers[layer];
      if (!L) return c;
      const s = L.pass.getTextureNode('output').sample(uvF);
      let a = s.a.clamp(0, 1);
      if (share) a = a.mul(share); // (how much of it is laid here)
      let shown = renderOutput(vec4(s.rgb.div(s.a.max(1e-3)), 1), THREE.NoToneMapping, THREE.SRGBColorSpace).rgb.clamp(0, 1);
      if (deep) {
        const mine = L.pass.getTextureNode('depth').sample(uvF).r;
        a = a.mul(camera.reversedDepth ? step(depth, mine) : step(mine, depth));
        if (air) shown = mix(shown, air.tone, air.at(length(getViewPosition(uvF, mine, lu.projInv))));
      }
      return mix(c, shown, a);
    };
    const fineT = fineGrain();
    const out = scenePass.getTextureNode('output');
    const depthT = scenePass.getTextureNode('depth');
    const lumOf = (c) => dot(c, vec3(0.2126, 0.7152, 0.0722));
    const figOf = (a) => a.mul(2).clamp(0, 1);
    const pUV = (uv) => su.win.xy.add(uv.mul(su.win.zw));
    const T = w.time ?? float(0);
    // the painting in the ink of the hour (tone()): as painted; or through one tone's curves, tint and saturation; or,
    // while one hour gives way to another, part of the way from the first to the second (which may be its own painting)
    // (in the builders' own order, blender/places-b/tones.py: grey toward its lightness first, then each channel
    // through its curve, then the tint)
    const gradeBy = (c, lut, g) => {
      const at = (v) => vec2(v.clamp(0, 1).mul(255 / 256).add(0.5 / 256), 0.5);
      const d = mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, g.w);
      return vec3(lut.sample(at(d.r)).r, lut.sample(at(d.g)).g, lut.sample(at(d.b)).b).mul(g.xyz);
    };
    const toneKind = shotNow?.sig?.tone ?? 'n';
    const hour = (c) => (toneKind === 'n' ? c : toneKind === 'a' ? gradeBy(c, su.lutA, su.gradeA) : mix(gradeBy(c, su.lutA, su.gradeA), gradeBy(c, su.lutB, su.gradeB), su.toneMix));
    const raw = (q) => su.paint.sample(q).rgb;
    // (`by`: what is done to the painting's own colour before the hour's ink; `level`: read that many steps soft)
    const toned = (q, by = (c) => c, level = null) => {
      const get = (t) => by(level === null ? t.sample(q).rgb : t.sample(q).level(level).rgb);
      return toneKind === 'x' ? mix(gradeBy(get(su.paint), su.lutA, su.gradeA), gradeBy(get(su.paintB), su.lutB, su.gradeB), su.toneMix) : hour(get(su.paint));
    };
    const paint = (uv) => toned(pUV(uv));
    const q0 = pUV(screenUV); // this pixel in the painting: shares of it, and (pp) its own pixels
    const pp = q0.mul(su.size);
    const around = hour(su.paint.sample(q0).level(5).rgb); // (the painting's colour round here, broadly)
    // the wobble, fixed to the painting
    const wq = pp.div(WOBBLE.px);
    const wb = (ox, oy) => texture(blots, wq.add(vec2(ox, oy))).level(WOBBLE.level).r;
    const wob = vec2(wb(0, 0).sub(wb(0.41, 0.17)), wb(0.73, 0.29).sub(wb(0.19, 0.67))).mul(WOBBLE.gain).mul(lu.wobble).mul(lu.css).div(screenSize);
    const uvF = screenUV.add(wob);
    const S = out.sample(uvF);
    const depth = depthT.sample(uvF).r;
    const f = figOf(S.a);
    const geo = step(depth, 0.99999);
    const vp = getViewPosition(uvF, depth, lu.projInv);
    const wp = lu.camWorld.mul(vec4(vp, 1)).xyz;
    const dist = length(vp);

    /* ── living ink (a scene's `live`): small and slow, and made of the painting's own pixels or of the kit's sheets ── */
    const n = shotNow?.sig?.live ?? {};
    const wk = shotNow?.sig?.waters ?? []; // (each water: 0 a plain sheet, 1 one with a shape, shaded ripples or a running light)
    // (a strip that reaches the painting's foot goes on below it, where a tall frame runs past the painting)
    const qy = q0.y.min(0.99999);
    const boxOf = (sl) => {
      const r = sl.rect, e = sl.soft;
      return smoothstep(r.x, r.x.add(e.x), q0.x).mul(float(1).sub(smoothstep(r.z.sub(e.z), r.z, q0.x)))
        .mul(smoothstep(r.y, r.y.add(e.y), qy)).mul(float(1).sub(smoothstep(r.w.sub(e.w), r.w, qy)));
    };
    const rnd = (x) => fract(sin(x).mul(43758.5453));
    let disp = vec2(0, 0); // how far the painting's own pixels are read from where they lie, in its pixels
    let gain = float(1); // a lamp's own glow breathing
    let glow = vec3(0); // lit lamps, by night
    let glint = float(0); // water catching the light
    let ebb = float(0); // a water's ripples, their shaded sides
    let shine = float(0); // the light that runs along a water
    const over = []; // what is laid over it: { a, tone, dist }
    // water: the reflections tremble sideways, in long flat ripples, and a ripple catches the light now and then.
    // One with a shape of its own (its file's `quad`, a channel running away from the eye) keeps all of it inside
    // that shape, and its ripples lie on it as it lies in the world: finer and stiller toward its far end. Its
    // ripples may have a shaded side (`ripple`: on a pale strip added light shows nothing), and a light may run
    // along it (`run`)
    for (let i = 0; i < (n.water ?? 0); i++) {
      const sl = lv.water[i];
      const t = T.mul(sl.par.y);
      if (!wk[i]) {
        // (a plain one is drawn as it always was, and costs what it always did: the sheet read flat on the screen,
        // long and low, over its box)
        const m = boxOf(sl).mul(sl.par.x);
        const wv = pp.div(vec2(560, 110)).add(sl.par.z);
        const a = texture(w.sheets.water, wv.add(vec2(t.mul(0.012), t.mul(0.021)))).level(1).r;
        const b = texture(w.sheets.water, wv.mul(vec2(1.7, 2.3)).add(vec2(t.mul(-0.009), t.mul(0.017))).add(0.37)).level(1).r;
        disp = disp.add(vec2(a.sub(b).mul(2.2), a.add(b).sub(1).mul(0.5)).mul(sl.ext.x).mul(m));
        glint = glint.add(smoothstep(0.34, 0.5, a.sub(b)).mul(m).mul(sl.gl.x));
        continue;
      }
      // (All of its work is done only inside its box: three channels worked out on every pixel of the frame cost the
      // hall 1.6 to 3.4 ms a frame until 2026-12-10, 06:40. What comes back from the box: how far the painting's
      // pixels are moved (x, y), a ripple's catch less its shade (the two never fall on the same pixel), and the
      // running light)
      const box = boxOf(sl);
      const r4 = Fn(() => {
        const got = vec4(0, 0, 0, 0).toVar();
        If(box.greaterThan(0.0005), () => {
          // (where this pixel lies along the strip and across it, and how small things show there beside where the
          // strip shows largest; rows past the painting's foot take the foot's)
          const pq = vec3(pp.x, pp.y.min(su.size.y.sub(0.01)), 1);
          const hw = dot(sl.hm[2], pq).max(1e-4);
          const U = dot(sl.hm[0], pq).div(hw).clamp(0, 1);
          const V = dot(sl.hm[1], pq).div(hw).clamp(0, 1);
          const small = sl.rp.w.div(U.mul(sl.sp.z).add(V.mul(sl.rp.z)).add(1)).clamp(0.02, 50);
          const inside = min(min(dot(sl.e[0], pq), dot(sl.e[1], pq)), min(dot(sl.e[2], pq), dot(sl.e[3], pq)));
          const m = box.mul(smoothstep(0, 1, inside.div(sl.sp.w.mul(small.clamp(0.3, 1))))).mul(sl.par.x);
          // (the sheet: a plain strip reads it flat on the screen, long and low; a shaped one as it lies on the
          // water, four of its widths to a tile, and coarser where the strip is small)
          const wv = mix(pp.div(vec2(560, 110)), vec2(V, U.mul(sl.sp.y)).mul(0.25), sl.sp.x).add(sl.par.z);
          const lod = mix(float(1), log2(sl.rp.y.div(small.mul(small)).max(2)), sl.sp.x);
          const a = texture(w.sheets.water, wv.add(vec2(t.mul(0.012), t.mul(0.021)))).level(lod).r;
          const b = texture(w.sheets.water, wv.mul(vec2(1.7, 2.3)).add(vec2(t.mul(-0.009), t.mul(0.017))).add(0.37)).level(lod.add(sl.sp.x)).r;
          // (the light that runs along it: so many soft patches of it on the strip at once, broken by the ripples)
          const ph = fract(U.mul(sl.gl.w).sub(t.mul(sl.gl.z)).add(sl.par.z.mul(0.37)));
          got.assign(vec4(
            vec2(a.sub(b).mul(2.2), a.add(b).sub(1).mul(0.5)).mul(sl.ext.x).mul(m).mul(small.min(1)),
            smoothstep(0.34, 0.5, a.sub(b)).mul(sl.gl.x).sub(smoothstep(0.1, 0.34, b.sub(a)).mul(sl.rp.x)).mul(m),
            smoothstep(0, 0.28, ph).mul(float(1).sub(smoothstep(0.42, 0.7, ph))).mul(smoothstep(0.02, 0.3, a.sub(b)).mul(0.65).add(0.35)).mul(m).mul(sl.gl.y),
          ));
        });
        return got;
      })();
      disp = disp.add(r4.xy);
      glint = glint.add(r4.z.max(0));
      ebb = ebb.add(r4.z.negate().max(0));
      shine = shine.add(r4.w);
    }
    // drips: the painting's own hanging ink sways at its tips, and a drop falls now and then
    for (let i = 0; i < (n.drips ?? 0); i++) {
      const sl = lv.drips[i];
      const m = boxOf(sl);
      const t = T.mul(sl.par.y);
      const r = sl.rect;
      const v = q0.y.sub(r.y).div(r.w.sub(r.y)).clamp(0, 1); // (0 where it hangs from, 1 at its tips)
      disp = disp.add(vec2(sin(t.mul(0.62).add(pp.x.mul(0.011)).add(sl.par.z)).mul(0.7).add(sin(t.mul(0.23).add(pp.x.mul(0.004)))).mul(0.3).mul(sl.ext.y).mul(v).mul(v).mul(m), 0));
      // (the drops: the strip in as many columns as it has drops; each column lets one fall, then waits)
      const x0 = r.x.mul(su.size.x), y0 = r.y.mul(su.size.y), hh = r.w.sub(r.y).mul(su.size.y);
      const cw = r.z.sub(r.x).mul(su.size.x).div(sl.ext.x);
      const cell = floor(pp.x.sub(x0).div(cw));
      const k = cell.mul(17.31).add(sl.par.z.mul(3.7));
      const cx = x0.add(cell.add(0.2).add(rnd(k).mul(0.6)).mul(cw));
      const ph = fract(t.div(rnd(k.add(1.3)).mul(9).add(7)).add(rnd(k.add(2.6))));
      const fall = ph.div(0.16).clamp(0, 1);
      const y = y0.add(hh.mul(rnd(k.add(4.1)).mul(0.35).add(0.12))).add(hh.mul(0.6).mul(fall).mul(fall));
      const len = fall.mul(9).add(4);
      const along = y.sub(pp.y).div(len); // (0 at the drop's head, 1 at its tail)
      const a = float(1).sub(smoothstep(0.5, 1.3, abs(pp.x.sub(cx)))).mul(step(0, along)).mul(float(1).sub(smoothstep(0.35, 1, along)))
        .mul(step(ph, 0.16)).mul(float(1).sub(smoothstep(0.75, 1, fall))).mul(m).mul(sl.par.x).mul(0.6);
      over.push({ a, tone: mix(around.mul(0.3), sl.tone.xyz, sl.tone.w), dist: sl.par.w });
    }
    // lamps: the flame's own glow breathes and sways a hair; by night it is lit
    for (let i = 0; i < (n.lamp ?? 0); i++) {
      const sl = lv.lamp[i];
      const r = sl.rect;
      const c = r.xy.add(r.zw).mul(0.5), half = r.zw.sub(r.xy).mul(0.5);
      const e = q0.sub(c).div(half);
      const r2 = dot(e, e);
      const m = float(1).sub(smoothstep(0.1, 1, r2));
      const t = T.mul(sl.par.y);
      const sd = sl.par.z;
      const k = sin(t.mul(7.3).add(sd)).mul(0.5).add(sin(t.mul(13.7).add(sd.mul(1.7))).mul(0.3)).add(sin(t.mul(23.1).add(sd.mul(2.9))).mul(0.2));
      disp = disp.add(vec2(sin(t.mul(0.9).add(sd.mul(2.3))).mul(0.8).mul(m), 0));
      gain = gain.add(m.mul(k).mul(0.14).mul(sl.par.x).mul(su.lit.mul(0.8).add(0.2)));
      // (lit: its flame whole, and a wide warm halo round it)
      const halo = float(1).sub(smoothstep(0, 9, r2));
      glow = glow.add(mix(vec3(1.0, 0.74, 0.42), sl.tone.xyz, sl.tone.w).mul(m.mul(0.85).add(halo.mul(halo).mul(0.22))).mul(k.mul(0.12).add(0.88)).mul(sl.par.x).mul(su.drawn));
    }
    // lamps standing in the scene, in an hour that lights them: the pool of light each lays on the painted ground
    // (wherever something lies in depth under it), ragged at its rim, and its flame with a wide warm halo
    let pool = vec3(0);
    for (let i = 0; i < (shotNow?.sig?.lights ?? 0); i++) {
      const L = lt[i];
      const sd = i * 2.39 + 0.7;
      const k = sin(T.mul(7.3).add(sd)).mul(0.5).add(sin(T.mul(13.7).add(sd * 1.7)).mul(0.3)).add(sin(T.mul(23.1).add(sd * 2.9)).mul(0.2));
      const rag = texture(blots, wp.xz.div(3.1).add(i * 0.37)).r.sub(0.5).mul(0.5).add(1);
      const reach = float(1).sub(smoothstep(L.pos.w.mul(0.2), L.pos.w, length(wp.xz.sub(L.pos.xz)).mul(rag)));
      // (on the ground and what stands on it, not on a ledge above the flame)
      const low = float(1).sub(smoothstep(L.pos.y.add(0.3), L.pos.y.add(1.2), wp.y));
      pool = pool.add(L.tone.mul(reach.mul(reach).mul(low).mul(geo).mul(k.mul(0.05).add(0.95)).mul(L.px.w).mul(L.on.x)));
      const e = pp.sub(L.px.xy.mul(su.size)).div(L.px.z);
      const r2 = dot(e, e);
      const halo = float(1).sub(smoothstep(0, 30, r2));
      glow = glow.add(L.tone.mul(float(1).sub(smoothstep(0.1, 1, r2)).mul(0.9).add(halo.mul(halo).mul(0.2))).mul(k.mul(0.1).add(0.9)).mul(L.px.w).mul(L.on.y));
    }
    // mist: the kit's painted wisps drifting across its strip. On the painting they only sway its own tones (MIST),
    // where it is light and not in its darks; a figure farther off than the mist is veiled by it as before
    const mistOf = (sl) => {
      const m = boxOf(sl);
      const r = sl.rect;
      const hpx = r.w.sub(r.y).mul(su.size.y);
      const t = T.mul(sl.par.y);
      const uu = pp.x.sub(sl.ext.x.mul(t)).div(hpx.div(0.7).mul(1536 / 939)).add(sl.par.z.mul(0.37));
      // (the sheet's first row is its foot: its wisps lie 0.7 up it, its bank at the bottom)
      const vv = float(0.7).sub(q0.y.sub(r.y).div(r.w.sub(r.y)).sub(sl.ext.y.mul(t).div(hpx)).clamp(0, 1).mul(0.68));
      const sm = texture(w.sheets.mist, vec2(uu, vv));
      const breathe = sin(T.mul(0.19).add(sl.par.z.mul(5.1))).mul(0.18).add(0.82);
      // (the same row of the sheet half its width on: along a row the two differ by nothing on average, so what
      // they sway is neither lighter nor darker over the strip, and the sheet's solid bank sways nothing)
      const sway = sm.a.sub(texture(w.sheets.mist, vec2(uu.add(0.5), vv)).a);
      return { a: sm.a.mul(m).mul(sl.par.x).mul(breathe), shade: sm.r, sway: sway.mul(m).mul(sl.par.x).mul(breathe) };
    };
    const cream = hour(vec3(0.93, 0.9, 0.82));
    for (let i = 0; i < (n.mist ?? 0); i++) {
      const sl = lv.mist[i];
      const mi = mistOf(sl);
      // (smoke is dark and lies on anything; mist is pale and lies on what is light. Nothing of the painting is moved
      // under either: a field that made its cloud crawl bent the masts and the palms standing in it)
      const smoke = sl.ext.w;
      const tone = mix(mix(mix(around, cream, 0.5), around.mul(0.55), smoke), sl.tone.xyz, sl.tone.w).mul(mi.shade.mul(0.16).add(0.84));
      // (`veil`: 1 for smoke and for a strip with a tone of its own, laid on the painting as they were; 0 for plain mist)
      over.push({ a: mi.a, tone, dist: sl.par.w, onLight: smoke, sway: mi.sway, veil: smoke.add(sl.tone.w).clamp(0, 1) });
    }
    // the plume: far out, a pale breath that rises and sinks
    for (let i = 0; i < (n.plume ?? 0); i++) {
      const sl = lv.plume[i];
      const r = sl.rect;
      const m = boxOf(sl);
      const src = sl.ext.yz; // (where it rises from, in shares of the painting)
      const breath = float(0.5).sub(cos(T.mul(sl.par.y).mul(Math.PI * 2).div(sl.ext.x)).mul(0.5));
      const up = src.y.sub(q0.y).div(src.y.sub(r.y)).clamp(0, 1); // (0 at its foot, 1 at the strip's top)
      const top = breath.mul(0.5).add(0.4);
      const mid = mix(src.x, r.x.add(r.z).mul(0.5), up.mul(0.6)); // (it leans a little from its foot toward the middle of its strip)
      const flow = texture(blots, vec2(pp.x.div(210).add(sl.par.z), pp.y.div(210).add(T.mul(sl.par.y).mul(0.035)))).level(3).r;
      const halfW = r.z.sub(r.x).mul(0.5).mul(pow(up, 0.6).mul(0.3).add(0.1)).mul(flow.mul(0.7).add(0.65));
      const across = abs(q0.x.sub(mid)).div(halfW);
      // (its head is round: it ends sooner at its sides than in its middle)
      const head = top.sub(across.mul(across).mul(0.16));
      const a = float(1).sub(smoothstep(0.35, 1, across)).mul(smoothstep(0, 0.05, up)).mul(float(1).sub(smoothstep(head.sub(0.2), head, up)))
        .mul(float(1).sub(up.mul(0.45))).mul(flow.mul(0.5).add(0.5)).mul(m).mul(sl.par.x);
      over.push({ a, tone: mix(hour(vec3(0.95, 0.93, 0.88)), sl.tone.xyz, sl.tone.w), dist: sl.par.w });
    }
    // birds: a few dabs wheeling slowly
    for (let i = 0; i < (n.birds ?? 0); i++) {
      const sl = lv.birds[i];
      const count = shotNow.sig.birds[i];
      const m = boxOf(sl);
      const r = sl.rect;
      const a = Fn(() => {
        const acc = float(0).toVar();
        If(m.greaterThan(0.002), () => {
          const c = r.xy.add(r.zw).mul(0.5).mul(su.size), half = r.zw.sub(r.xy).mul(0.5).mul(su.size);
          const t = T.mul(sl.par.y);
          for (let j = 0; j < count; j++) {
            // (each bird's own numbers, fixed: where on its round, how wide a round, how fast, how large)
            const h = (k) => { const x = Math.sin((i * 131 + j * 17 + k) * 12.9898) * 43758.5453; return x - Math.floor(x); };
            const way = h(1) < 0.5 ? 1 : -1;
            const th = t.mul((0.09 + 0.08 * h(2)) * way).add(h(3) * 6.2832).add(sl.par.z);
            const at = c.add(vec2(cos(th).mul(half.x.mul(0.3 + 0.62 * h(4))), sin(th.mul(1 + 0.3 * h(5))).mul(half.y.mul(0.25 + 0.65 * h(6)))));
            const d = pp.sub(at);
            const size = sl.ext.y.mul(0.7 + 0.6 * h(7));
            const beat = abs(sin(t.mul(4 + 3 * h(8)).add(h(9) * 6.2832))).mul(0.5).add(0.5); // (its wings open and shut)
            const dab = length(vec2(d.x.div(size.mul(beat)), d.y.add(abs(d.x).mul(0.45)).div(size.mul(0.42))));
            acc.assign(max(acc, float(1).sub(smoothstep(0.6, 1.1, dab))));
          }
        });
        return acc;
      })();
      over.push({ a: a.mul(m).mul(sl.par.x), tone: mix(around.mul(0.22), sl.tone.xyz, sl.tone.w), dist: sl.par.w });
    }

    // a figure's colour as the picture shows it (what the wash chain does to a figure: contrast, saturation)
    const shownOf = (smp, cover) => {
      const c = renderOutput(vec4(smp.rgb.div(cover.max(1e-3)).mul(u.exposure).mul(u.tint), 1), THREE.NoToneMapping, THREE.SRGBColorSpace).rgb.clamp(0, 1);
      const hard = mix(c, c.mul(c).mul(float(3).sub(c.mul(2))), u.contrast);
      return mix(vec3(lumOf(hard)), hard, u.sat);
    };
    const fc = shownOf(S, f);
    // the painting here, alive: its own pixels a little moved, its lamps breathing, and what drifts over it
    if (living.on) disp = disp.add(living.move(pp, T));
    const qd = q0.add(disp.div(su.size));
    // (read and toned once: until 2026-12-10, 06:10 a scene with water did it twice, and that was most of what a
    // frame of the hall had come to cost)
    const base = (living.on ? toned(qd, (c) => living.air(c, qd.mul(su.size), T)) : toned(qd)).mul(gain);
    let P0 = base.add(glint);
    // (a water's ripples darken it on their shaded sides; the light that runs along it is bare paper showing, as the
    // hour has paper: it only ever lightens)
    if (wk.some(Boolean)) P0 = mix(base.mul(float(1).sub(ebb.clamp(0, 0.9))).add(glint), hour(vec3(lu.paper)).max(P0), shine.clamp(0, 1));
    // (in a lamp's pool the painting shows as the lamp would show it: its own day's pixels, warmed and never darker
    // than the hour has them. The ground keeps its own marks in the light: no flat disc)
    // (lamplight on pale ground is pale: half the flame's own colour)
    if (shotNow?.sig?.lights) {
      const lamplight = mix(vec3(lumOf(pool)), pool, 0.5).clamp(0, 1);
      P0 = mix(P0, max(P0, raw(qd).mul(lamplight).mul(0.8)), lumOf(pool).mul(1.3).clamp(0, 1));
    }
    P0 = float(1).sub(float(1).sub(P0.clamp(0, 1)).mul(float(1).sub(glow.clamp(0, 1))));
    // past the painting's foot (a tall frame may run a little below it, camera.js `foot`): the painting's own foot
    // carried on, each row softer and darker, as a floor falls into shadow toward the eye. Its last rows drawn out,
    // not a mirror of what stands above them: under the harbour's strip of sand a mirror laid the night water, a
    // black band below pale ground (2026-12-09 night)
    const past = q0.y.sub(1).max(0);
    const footCol = hour(su.paint.sample(vec2(qd.x, float(1).sub(past.mul(0.15)).clamp(0, 1))).level(past.mul(su.size.y).div(6).clamp(0, 5)).rgb)
      .mul(float(1).sub(smoothstep(0, 0.14, past).mul(0.4)));
    P0 = mix(P0, footCol, step(1.0, q0.y));
    // a moment's band (camera.js band(), a tall screen): above the painting's top and below its foot plain paper, the
    // painting's edge washing out into it over its last rows, a little ragged (as a wash runs out on a sheet), not its
    // rows drawn out, and no hard line where a dark edge of the painting meets the paper
    const pastB = max(su.bandRows.x.sub(q0.y), q0.y.sub(su.bandRows.y)).mul(su.size.y); // (painting pixels beyond the band's rows)
    const ragged = wb(0.37, 0.81).sub(0.5).mul(30); // (also the ink above the painting's top, further down)
    // (the paper above and below the band takes its tone from what the band shows (the lead, 12-10: cream under the
    // court or Sarbug by night was a harsh jump; and from the edge rows alone the bay, a pale painting on warm paper,
    // came out dark grey from its cloud mass): one broad average over the band's upper half for the paper above, and
    // over its lower half for the paper below, twenty samples each from the coarsest levels, in the hour's ink (then a
    // step greyer, until 2026-12-14; in its own hue since: BAND_PAPER); so a dark scene sits on dark paper and a pale
    // one on warm tan near its own, and the torn edge joins them. The sheet's grain is laid on it (below).)
    // (Those averages are two colours a scene, so since 2026-12-14 they are worked out once, when the band's rows
    // change, from the painting's own coarse levels (paperNow, above: the same twenty reads a half of the same level, each
    // weighed by its lightness, as the special scenes' patch of 12-10 had them), and handed in. Until then they were read here:
    // forty-one samples of the painting on every pixel of every frame of every scene, band or no band. The hour's
    // ink is still laid on them here, so an hour on its way to another carries the paper with it.)
    const midB = su.bandRows.x.add(su.bandRows.y).mul(0.5);
    const isTopB = step(q0.y, midB);
    // (each painting's own broad tone in its own hour's ink, mixed as the picture itself is (toned(), above): an hour
    // on its way to another carries the paper with it, and so does a painting on its way to another)
    const edgeA = mix(su.paperLow, su.paperTop, isTopB);
    const edgeC = toneKind === 'x' ? mix(gradeBy(edgeA, su.lutA, su.gradeA), gradeBy(mix(su.paperLowB, su.paperTopB, isTopB), su.lutB, su.gradeB), su.toneMix) : hour(edgeA);
    // (a scene that names its own paper (shot.paper) has it, in the hour's ink: the bay and the road are painted on a
    // pale warm sheet, and an average greyer than that read muddy, the lead, 12-10. Its own sheet is read from a small
    // patch round the point named)
    // (read once too: paperNow puts the patch's colour in su.paperCol)
    const ownPaper = hour(su.paperCol);
    // (the band's own colour, kept (BAND_PAPER.keep), a step darker, and its breath of body laid in the same hue:
    // as plain grey it took the colour out of a dark scene's paper)
    const bandTone = mix(vec3(lumOf(edgeC)), edgeC, su.paperKeep).max(0);
    const bandBody = bandTone.mul(su.paperGain.add(su.paperLift.div(lumOf(bandTone).max(0.004))));
    const bandPaper = mix(bandBody, ownPaper, step(0.5, su.paperMode));
    let bandA = float(0); // (how far the band's paper lies here: for its grain)
    if (w.sheets?.edge) {
      // (the edge ends as a brush runs dry on paper: the kit's own strokes' torn sides (assets/paint/edge-clean.png, from
      // K09-brush-strokes, 64 rows across a stroke's side, its edge at row 38, laid so that row 55 meets the band's last row), laid along the band's top and foot,
      // each its own stretch of the strip; what shows in its streaks is the painting itself, so they are dark where
      // the painting is dark and faint where it is light)
      const across = float(110); // (painting pixels the strip's 64 rows span)
      const isTop = step(q0.y, su.bandRows.x.add(su.bandRows.y).mul(0.5));
      const eu = q0.x.mul(su.size.x).div(across.mul(64)).add(float(1).sub(isTop).mul(0.47));
      const ev = pastB.div(across).add(55 / 64); // (the torn edge a little inside the band's last rows: beyond them is no painting)
      // (beyond the band's last row there is no painting to show, so no ink of the strip counts there, whatever the
      // strip holds. The first strip, edge.png, had other strokes of the kit's sheet caught under its edge, a blurred
      // bar and a dash, and through them the painting's first rows showed in the paper above the band: every phone
      // judge read them as glitches, 2026-12-14. tools/edge.py makes the strip without them, edge-clean.png.)
      const ink = texture(w.sheets.edge, vec2(eu, float(1).sub(ev.clamp(0.004, 0.996)))).r.mul(float(1).sub(smoothstep(-3, 0, pastB))); // (the loader turns the sheet over: its first row is at the top)
      bandA = float(1).sub(smoothstep(0.1, 0.62, ink)).mul(su.band);
    } else {
      bandA = smoothstep(-70, 6, pastB.add(ragged)).mul(su.band);
    }
    P0 = mix(P0, bandPaper, bandA);
    // (o.onLight, where it has one: 0 for what lies only on the light parts of the painting, 1 for what lies on anything)
    for (const o of over) {
      const a = (o.onLight ? o.a.mul(mix(smoothstep(0.05, 0.3, lumOf(P0)), float(1), o.onLight)) : o.a).clamp(0, 1);
      // (plain mist sways the painting's own tones and lays nothing on it: MIST)
      if (o.sway) P0 = mix(P0.mul(float(1).add(o.sway.mul(su.mistSway).mul(smoothstep(0.05, 0.3, lumOf(P0))))), mix(P0, o.tone, a), o.veil);
      else P0 = mix(P0, o.tone, a);
    }
    if (living.on && living.runs) P0 = mix(P0, vec3(0.11, 0.1, 0.09).mul(lumOf(hour(vec3(0.5))).div(0.5).clamp(0.3, 1)), living.ink(pp, T).mul(float(1).sub(bandA)));
    // ink under the figures (E.ink.under): on the painting, his shadow over it
    P0 = layInk(P0, 'under', false, null, float(1).sub(bandA.mul(su.inkIn)));
    // the place painting itself as he arrives (living.js): all of the above comes with its colour
    if (living.on) P0 = living.arrive(P0, pp, (level) => toned(q0.clamp(0, 0.9999), (c) => c, level), vec3(...SHEET_TONE), bandA);
    // his shadow on the painting (as light, then shown: the painting's numbers are the screen's)
    // (where mist lies on the ground, sink(), his shadow falls on the mist: far fainter)
    const sinkOn = step(1e-3, su.sink.y);
    const shadeRaw = w.shadeAt(wp).mul(geo).mul(mix(float(1), float(0.4), sinkOn));
    const shaded = (c, sh) => c.mul(pow(float(1).sub(sh.mul(w.shadeDeep)), 1 / 2.2));
    const P = shaded(P0, shadeRaw.mul(float(1).sub(f)));
    if (w.debug === 'shade') {
      // (for looking: red his shadow, green what lies in depth, blue the figures' cover)
      pipeline.outputNode = vec4(shadeRaw, geo.mul(0.5), f, 1);
      pipeline.needsUpdate = true;
      return;
    }
    if (w.debug === 'live') {
      // (for looking: red what is laid over the painting, green how far its pixels are moved (4 px: full), blue the lamps)
      let all = float(0);
      for (const o of over) all = all.add(o.a);
      pipeline.outputNode = vec4(all.clamp(0, 1), length(disp).div(4).clamp(0, 1), abs(gain.sub(1)).mul(5).add(lumOf(glow)).clamp(0, 1), 1);
      pipeline.needsUpdate = true;
      return;
    }
    // what lies beyond a figure's outline, as the screen shows it: twelve points round each pixel (read as painted,
    // and brought to the hour's ink together)
    let spill = vec3(0);
    for (const [rad, turn, wgt] of [[2.2, 0, 0.6 / 6], [5, Math.PI / 6, 0.4 / 6]]) {
      for (let i = 0; i < 6; i++) {
        const a = turn + (i * Math.PI) / 3;
        const o = vec2(Math.cos(a) * rad, Math.sin(a) * rad).mul(lu.css).div(screenSize);
        spill = spill.add(raw(pUV(screenUV.add(o))).mul(float(1).sub(figOf(out.sample(uvF.add(o)).a))).mul(wgt));
      }
    }
    spill = hour(spill);
    if (living.on) spill = mix(P0.mul(0.12), spill, living.there); // (bare paper lies round him until the painting is there)
    const spillLum = lumOf(spill);
    const edge = brushEdge(depth, smoothstep(0.45, 0.78, lumOf(mix(P, fc, f))), blots, f, spillLum.mul(spillLum),
      { at: uvF, figOf, paintedOf: (a) => float(1).sub(figOf(a)) });
    if (w.debug === 'line') {
      pipeline.outputNode = vec4(vec3(float(1).sub(edge)), 1);
      pipeline.needsUpdate = true;
      return;
    }
    let col = mix(P, fc, f);
    const lineOn = mix(float(1), mix(lu.figInk, float(1), smoothstep(0.25, 0.5, lumOf(fc))), f);
    col = mix(col, lu.ink, edge.mul(lineOn));
    col = float(1).sub(float(1).sub(col).mul(float(1).sub(spill.mul(f).mul(lu.figSpill).clamp(0, 1))));
    // his outline a wash's soft edge, and a pin-hole in him closed (as in buildWash, on the two layers)
    let band = float(0);
    {
      let his = f.mul(4);
      let hisOwn = fc.mul(f).mul(4);
      let figs = fc.mul(f).mul(4); // the figures' part of the blur
      let rest = P.mul(float(1).sub(f)).mul(4); // the painting's part of it (the middle as it is, alive; round it as painted)
      let restRaw = vec3(0);
      let restW = float(0);
      for (const [ox, oy, wgt] of [[1, 0, 2], [-1, 0, 2], [0, 1, 2], [0, -1, 2], [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1]]) {
        const o = vec2(ox * 1.5, oy * 1.5).mul(lu.css).div(screenSize);
        const smp = out.sample(uvF.add(o));
        const fn = figOf(smp.a);
        const cn = shownOf(smp, fn);
        his = his.add(fn.mul(wgt));
        figs = figs.add(cn.mul(fn).mul(wgt));
        restRaw = restRaw.add(raw(pUV(screenUV.add(o))).mul(float(1).sub(fn)).mul(wgt));
        restW = restW.add(float(1).sub(fn).mul(wgt));
        hisOwn = hisOwn.add(cn.mul(fn).mul(wgt));
      }
      const restC = hour(restRaw.div(restW.max(1e-3)));
      rest = rest.add(shaded(living.on ? mix(P0, restC, living.there) : restC, shadeRaw).mul(restW));
      const share = his.div(16);
      band = smoothstep(0, 0.25, share).mul(float(1).sub(smoothstep(0.75, 1, share)));
      col = mix(col, figs.add(rest).div(16), band.mul(max(lu.figSoft, softAt(uvF))));
      const hisTone = hisOwn.div(his.max(0.001));
      const hole = smoothstep(0.42, 0.62, share).mul(float(1).sub(f)).mul(smoothstep(0.0, 0.03, lumOf(col).sub(lumOf(hisTone))));
      col = mix(col, hisTone, hole.mul(lu.figClose));
    }
    // a light he carries (glow(), glowAt(), glowLow()): a small light at the thing itself and nothing else. It lies on
    // the painting round the thing, and on him only as far as the thing is turned to the eye: from behind his body
    // hides it, and what shows is its spill past his side at the height of his chest, and a little warm light on the
    // ground a step ahead of him. No edge of his catches it.
    // (Until 2026-12-10 his edge caught it near the light, a gold rim on his shoulders, arms and sides: round r01's
    // judges read him at the hall's end as "a flat black cut-out with a glowing gold outline, which no brush made" and
    // "the gold-outlined ghost hero". Before that it was twice an even line, round the whole of him and then from head
    // to hips, and both read as a game's mark round a chosen thing. The lead's word now: "The gold is a small light at
    // his chest and nothing else ... seen from behind, no outline at all, at most a faint warm bloom at chest height on
    // the side the patch is nearest and a little warm light on the ground just ahead of him.")
    {
      const ge = pp.sub(su.glowAt.xy.mul(su.size)).div(su.glowAt.z.max(1));
      const beat = sin(T.mul(1.9)).mul(0.05).add(0.95);
      const halo = exp(dot(ge, ge).mul(-1.6));
      const gg = pp.sub(su.glowLow.xy.mul(su.size)).div(su.glowLow.zw.max(1));
      const pool = exp(dot(gg, gg).mul(-1.6)).mul(step(1, su.glowLow.z)).mul(float(1).sub(f));
      const gl = su.glow.xyz.mul(halo.mul(mix(float(CARRIED.round), su.glowAt.w.mul(CARRIED.him), f)).add(pool.mul(CARRIED.pool))).mul(su.glow.w).mul(beat);
      col = col.add(gl.mul(float(1).sub(col.clamp(0, 1))));
    }
    // the air with distance, on the figures alone (the painting has its own): toward the place's own tone of air,
    // or, where its file names none, toward the painting's own colour round him
    const far = float(1).sub(exp(dist.sub(lu.airNear).max(0).div(lu.airFar).negate())).mul(lu.airMost);
    col = mix(col, mix(around, lu.paper, su.airTone), far.mul(f));
    // what drifts nearer the eye than a figure is laid over him too
    for (const o of over) col = mix(col, o.tone, o.a.mul(f).mul(step(o.dist, dist)).clamp(0, 1));
    // feet in mist that lies on the ground (sink(); a scene's `mist_feet`): the lowest part of a figure goes into the
    // painting's own mist, gone at the soles and whole where the mist ends, its top a little uneven and drifting.
    // By the height of each of his points over the level he stands on (so a figure nearer the eye sinks as he
    // does), and only below his own sink line on the screen (at a figure's edge the depth is the far ground's).
    {
      const upM = wp.y.sub(su.sink.z);
      const top = su.sink.y.mul(sin(pp.x.mul(0.11).add(T.mul(0.4))).mul(sin(pp.x.mul(0.037).sub(T.mul(0.23)))).mul(0.2).add(0.85)).max(1e-3);
      const low = float(1).sub(smoothstep(0, top, upM));
      const under = smoothstep(-1.5, 1.5, pp.y.sub(su.sink.x.mul(su.size.y)));
      col = mix(col, shaded(P0, shadeRaw), low.mul(under).mul(max(f, band)).mul(sinkOn).mul(0.94));
    }
    // ink standing in the world (hidden where the scene is nearer), then ink over everything (E.ink)
    col = layInk(col, 'stand', true, {
      tone: mix(around, lu.paper, su.airTone),
      at: (d) => float(1).sub(exp(d.sub(lu.airNear).max(0).div(lu.airFar).negate())).mul(lu.airMost),
    });
    col = layInk(col, 'over');
    // the rise (rise(), E.rise: the game's last picture). In ink on paper light is the paper left bare, so the
    // painting goes to bare, lit paper from the top of the frame down while the frame climbs (camera.js rise()). The
    // light comes down as a bank of the kit's painted mist, its wisps first and then the whole of it: a painted edge
    // as deep as the screen, never a ruled line across it (the sheet's blots, tried first as the edge, showed as a
    // row of the same blob). Everything goes into it: the figures, the ink laid by others. Above the painting's top,
    // which the climbing frame comes to show, there is paper, the painting's edge washing out into it as under a
    // moment's band. The sheet's grain is laid on it all below, as on everything.
    {
      const RISE_DEEP = 0.85; // (from the cloud's lowest wisps to where it is whole, in screen heights)
      const on = smoothstep(0, 0.06, su.rise);
      const d = su.rise.mul(1 + RISE_DEEP + 0.25).sub(0.05).sub(screenUV.y).div(RISE_DEEP); // (0 at its lowest wisps, 1 where it is whole)
      const sm = texture(w.sheets.mist, vec2(
        screenUV.x.mul(screenSize.x.div(screenSize.y)).div((RISE_DEEP / 0.7) * (1536 / 939)).add(T.mul(0.004)),
        float(0.7).mul(float(1).sub(d.clamp(0, 1))).max(0.02)));
      const whole = smoothstep(0.75, 1.15, d);
      const cloud = max(sm.a.mul(smoothstep(0, 0.15, d)), whole).mul(on);
      const above = smoothstep(-70, 6, q0.y.negate().mul(su.size.y).add(ragged)).mul(on);
      const light = mix(lu.paper, vec3(1, 0.975, 0.92), 0.55);
      col = mix(col, light.mul(mix(sm.r.mul(0.1).add(0.9), float(1), whole)), max(cloud, above));
    }
    // the sheet's grain
    const pc = screenCoordinate.xy.div(lu.css);
    const fine = texture(fineT, pc.add(FINE_SOFT).div(FINE)).r.sub(0.5);
    // (on a figure as much as the painting has where it is, and the painting's is as strong as the hour's ink leaves
    // it: by night a figure with the day's grain was a speckled, see-through shape)
    const grainHour = toneKind === 'n' ? float(1) : lumOf(hour(vec3(0.5))).div(0.5).clamp(0.15, 1.2);
    // (the painting carries its own grain, so none is laid on it where it is shown near its own size. Enlarged, as on
    // a phone, whose frame shows a slice 230 to 380 of its pixels wide across 1,170 of the screen's, its flat washes
    // go smooth as plastic: there the sheet's tooth is laid on it too, more the more it is enlarged, at the
    // screen's own sharpness. It cannot sharpen an edge: only a larger copy of the painting does that.)
    const enlarged = screenSize.x.div(su.win.z.mul(su.size.x).max(1));
    // (and on the bare paper of the rise, whatever the size: paper with no tooth is a white screen)
    const sheetK = max(max(su.sheet, smoothstep(1.5, 3.2, enlarged).mul(0.6).mul(grainHour)), su.rise.mul(0.7));
    col = col.add(fine.mul(lu.grainEven).mul(mix(sheetK, grainHour, f)));
    // (the band's paper: a sheet's tooth on it whatever the place's grain, as on the rise's paper; flat dark paper with
    // no tooth reads as an empty screen)
    col = col.add(fine.mul(0.09).mul(bandA).mul(grainHour));
    pipeline.outputNode = vec4(inkFade(col.clamp(0, 1), blots), 1);
    pipeline.needsUpdate = true;
  }

  function build() {
    if (look?.wash) return shotNow ? buildShot(look.wash) : buildWash(look.wash);
    let col = scenePass;
    if (glow) col = scenePass.add(glow.node);
    const exposed = vec4(col.rgb.mul(u.exposure).mul(u.tint), 1);
    const shown = renderOutput(exposed, look ? look.toneMapping : THREE.NeutralToneMapping, THREE.SRGBColorSpace).rgb.clamp(0, 1);
    const hard = mix(shown, shown.mul(shown).mul(float(3).sub(shown.mul(2))), u.contrast);
    let graded = mix(vec3(dot(hard, vec3(0.2126, 0.7152, 0.0722))), hard, u.sat);
    if (look?.split) {
      const lum = dot(graded, vec3(0.2126, 0.7152, 0.0722));
      const toned = graded.mul(mix(lu.shadows, lu.highlights, smoothstep(0.05, 0.85, lum)));
      graded = mix(graded, toned, lu.splitAmount).clamp(0, 1);
    }
    if (look?.outline) graded = mix(graded, lu.ink, outlineEdge());
    if (look?.vignette) graded = graded.mul(float(1).sub(lu.vignette.mul(smoothstep(0.35, 0.85, length(screenUV.sub(0.5).mul(vec2(1.25, 1)))))));
    pipeline.outputNode = vec4(graded.mul(u.fade), 1);
    pipeline.needsUpdate = true;
  }
  build();

  return {
    pipeline,
    scenePass,
    u,
    /** The band's paper where a scene names none (BAND_PAPER): { keep, gain, lift }, plain numbers a trial may change. */
    bandPaper: BAND_PAPER,
    /** The living painting (living.js): begin() bare paper, tick(dt) it paints itself, whole() at once. */
    living,
    /** A scene's mist on its painting (MIST): { sway }, a plain number a trial may change. */
    mist: MIST,
    setScene(scene) {
      scenePass.scene = scene;
    },
    /**
     * Has everything the scene in hand is drawn with built, side by side, before it is first drawn. A browser that
     * comes to it as it draws builds one after another and the page stands still for each: on Safari's engine (every
     * iPhone) thirteen for the stair, two seconds and more. Nothing may be drawn meanwhile (engine.js, `making`).
     * Never more than `most` ms: what is not built by then is built as it is drawn, as it all was before.
     */
    async ready(most = 12000) {
      pipeline._update(); // (before the two settings below are changed: it holds the sheet to those it was made under)
      const tm = renderer.toneMapping, cs = renderer.outputColorSpace, rt = renderer.getRenderTarget(), mrt = renderer.getMRT(), cx = renderer.contextNode;
      let over = false, t = 0;
      renderer.toneMapping = THREE.NoToneMapping; // (as the pipeline draws its passes, or they would be built for nothing)
      renderer.outputColorSpace = THREE.ColorManagement.workingColorSpace;
      const build = async () => {
        for (const p of [scenePass, ...Object.values(inkLayers).filter((l) => l.scene.children.length).map((l) => l.pass)]) if (!over) await p.compileAsync(renderer);
        if (over) return;
        // (then the sheet itself, everything laid together: this place's own; it draws the passes once, whole now. The
        // sheet's corners are three.js's own step, put on it only while it draws: borrowed, or it is built twice)
        const sheet = pipeline._quadMesh, m = sheet.material, before = m.vertexNode;
        let corners = null;
        sheet.render({ render: () => (corners = m.vertexNode) });
        m.vertexNode = corners;
        await renderer.compileAsync(sheet, sheet.camera).finally(() => (m.vertexNode = before));
      };
      try {
        await Promise.race([build(), new Promise((done) => (t = setTimeout(done, most)))]);
      } catch (e) {
        console.warn('picture.ready:', e); // (then it is built as it is drawn, as before)
      } finally {
        over = true;
        clearTimeout(t);
        renderer.toneMapping = tm;
        renderer.outputColorSpace = cs;
        renderer.setRenderTarget(rt); // (a pass that is still being built holds the renderer to its own)
        renderer.setMRT(mrt);
        renderer.contextNode = cx;
      }
    },
    /** The scene of an ink layer ('under' | 'stand' | 'over'), made with its pass the first time it is asked for. */
    ink(layer) {
      if (!['under', 'stand', 'over'].includes(layer)) throw new Error(`picture.ink: no layer ${layer}`);
      if (!inkLayers[layer]) {
        const scene = new THREE.Scene();
        inkLayers[layer] = { scene, pass: pass(scene, camera, { samples: INK_SAMPLES }) };
        if (look?.wash && shotNow) build();
      }
      return inkLayers[layer].scene;
    },
    /** Takes everything out of the ink layers (a chapter is left: the engine keeps each chapter's ink). The passes stay. */
    inkClear() {
      for (const L of Object.values(inkLayers)) L.scene.clear();
    },
    setGlow(g) {
      if (!g) {
        glow = null;
      } else if (glow) {
        glow.node.strength.value = g.strength;
        glow.node.radius.value = g.radius ?? 0.4;
        glow.node.threshold.value = g.threshold ?? 0.8;
        return;
      } else glow = { node: bloom(scenePass, g.strength, g.radius ?? 0.4, g.threshold ?? 0.8) };
      build();
    },
    /** A look's grade (look.js): { toneMapping, exposure, tint, contrast, sat, split, vignette, outline, glow }. */
    setLook(g) {
      look = g;
      if (!g) return build();
      u.exposure.value = g.exposure ?? 1;
      u.tint.value.setRGB(...(g.tint ?? [1, 1, 1]));
      u.contrast.value = g.contrast ?? 0;
      u.sat.value = g.sat ?? 1;
      if (g.split) {
        lu.shadows.value.setRGB(...g.split.shadows);
        lu.highlights.value.setRGB(...g.split.highlights);
        lu.splitAmount.value = g.split.amount;
      }
      lu.vignette.value = g.vignette ?? 0;
      if (g.outline) {
        lu.ink.value.setRGB(...g.outline.color);
        lu.k0.value = g.outline.k0;
        lu.k1.value = g.outline.k1;
      }
      if (g.wash) this.air(null);
      if (g.glow) this.setGlow(g.glow);
      build();
    },
    /**
     * The air of the wash look for the place on screen: { near, far, most, tone } (metres, metres, 0..1, sRGB), or
     * null for the look's own. Distance and the low mist both go toward `tone`.
     */
    air(a) {
      const w = look?.wash;
      if (!w) return;
      const lw = a?.low || null; // (a place's own low cloud; without one, the look's band toward the place's tone)
      lu.paper.value.setRGB(...(a?.tone ?? w.paper));
      lu.mist.value.setRGB(...(lw?.tone ?? a?.tone ?? w.mist));
      lu.airNear.value = a?.near ?? w.near;
      lu.airFar.value = a?.far ?? w.far;
      lu.airMost.value = a?.most ?? w.fade;
      lu.airHigh.value.set(...(a?.high ?? [1e5, 1e5 + 1]));
      lu.lowTop.value = lw?.top ?? w.low[0];
      lu.lowBottom.value = lw?.bottom ?? w.low[1];
      lu.lowRag.value = lw?.ragged ?? 0;
      lu.lowMost.value = lw?.most ?? 1;
      lu.lowClear.value.set(...(lw?.clear ?? [-1, 0]));
      lu.lowBeyondOn.value = lw?.beyond ? 1 : 0;
      if (lw?.beyond) lu.lowBeyond.value.set(...lw.beyond);
      lu.lowWide.value = lw?.wide ?? 1e6;
      lu.lowRiseBy.value = lw?.rise?.by ?? 0;
      lu.lowRiseRag.value = lw?.rise?.ragged ?? 0;
      if (lw?.rise) lu.lowRise.value.set(...lw.rise.seg);
      lu.lowFoot.value.set(...(lw?.foot ?? [-1001, -1000, 1]));
      lu.lowDeep.value.setRGB(...(lw?.deep?.tone ?? lw?.tone ?? a?.tone ?? w.mist));
      lu.lowDeepY.value.set(...(lw?.deep ? [lw.deep.bottom, lw.deep.top] : [-1001, -1000]));
      lu.lowOver.value = lw ? 1 : 0;
    },
    /**
     * A scene's painting, drawn behind everything (buildShot): { tex, size: [W, H], win: { x, y, w, h } } where `win`
     * is the window in force, in the painting's pixels, kept up to date by whoever owns it (camera.js, makeShotCam);
     * null: no scene, the chain as it was. `sheet`: how much of the sheet's own grain is laid on the painting (0..1).
     */
    shot(sh) {
      const was = shotNow?.sig.key ?? '';
      shotNow = sh && sh.tex && sh.win ? sh : null;
      if (shotNow) {
        su.size.value.set(shotNow.size[0], shotNow.size[1]);
        su.sheet.value = shotNow.sheet ?? 0;
        // (`paper`: the band's paper, if the scene names its own: a colour ([r, g, b] 0..1, or '#rrggbb') or
        // { own: [u, v] }, a plain patch of the painting's own sheet in shares of it, its sky say. None: the average)
        const pp = shotNow.paper;
        su.paperMode.value = 0;
        if (pp?.own && pp.own.length === 2) { su.paperMode.value = 2; su.paperAt.value.set(pp.own[0], pp.own[1]); }
        else if (Array.isArray(pp) && pp.length === 3) { su.paperMode.value = 1; su.paperCol.value.setRGB(pp[0], pp[1], pp[2]); } // (as the painting's own numbers: no conversion)
        else if (typeof pp === 'string' && /^#[0-9a-f]{6}$/i.test(pp)) { const n = parseInt(pp.slice(1), 16); su.paperMode.value = 1; su.paperCol.value.setRGB((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255); }
        paperFor.img = null; // (the band's paper is worked out for this scene now, as it comes on: paperNow)
        paperNow();
        su.airTone.value = shotNow.airTone ? 1 : 0;
        // (`live`: its living ink; `tone`, `toneTo`, `toneMix`: the hour's ink, as tone() takes them)
        const sig = liveSet(shotNow.live, shotNow.size);
        sig.lights = lightSet(shotNow.lights, shotNow.size); // (`lights`: [{ x, y, z, r, tone, flame: [px, py], size }])
        su.toneMix.value = shotNow.toneTo ? shotNow.toneMix ?? 0 : 0;
        sig.tone = toneSet(shotNow.tone, shotNow.toneTo, shotNow.tex);
        paperNow(); // (again, now that the scene's hour is known: it may bring a painting of its own)
        su.mistSway.value = MIST.sway;
        su.lit.value = su.drawn.value = 0; // (until the look says: lamps())
        living.set(shotNow.living);
        sig.living = living.on ? `${living.runs}${living.misty}` : '';
        sig.key = JSON.stringify([sig.live, sig.birds, sig.waters, sig.tone, sig.lights, sig.living]);
        shotNow.sig = sig;
      }
      if (was !== (shotNow?.sig.key ?? '') && look?.wash) build();
    },
    /**
     * The hour's ink of the scene on screen: from tone `a` to tone `b`, `mix` of the way (0..1). A tone is
     * { tex, lut, tint, sat, lamps } (its own painting or none, its curves as a strip of 256 x RGBA or none, its tint,
     * its saturation, how far the lamps are lit) or null: as painted. With no `b` the scene simply stands in `a`.
     */
    tone(a, b = null, mix = 0) {
      if (!shotNow) return;
      su.toneMix.value = b ? mix : 0;
      const kind = toneSet(a, b, shotNow.tex);
      // (the band's paper follows the painting in force. With a band up it is read now; with none, at the band's
      // first frame: an hour's own painting takes some hundredths of a second to read the first time, 20 ms on a
      // desk Mac, and a wide screen never shows a band)
      if (su.band.value > 0) paperNow();
      if (kind === shotNow.sig.tone) return;
      shotNow.sig.tone = kind;
      shotNow.sig.key = JSON.stringify([shotNow.sig.live, shotNow.sig.birds, shotNow.sig.waters, kind, shotNow.sig.lights, shotNow.sig.living]);
      if (look?.wash) build();
    },
    toneMix(v) {
      su.toneMix.value = toneB ? Math.min(1, Math.max(0, v)) : 0;
    },
    /**
     * A scene's lamps in the hour in force (the look works it out, wash.js lampsNow): `lit`, how far they are lit
     * (the painted flames flicker by it); `drawn`, how far the picture lights the painted flames itself; `each`, for
     * every lamp the scene asked to have drawn, in its order: [how far its pool of light is drawn, how far its flame].
     */
    lamps(lit = 0, drawn = 0, each = []) {
      su.lit.value = Math.min(1, Math.max(0, lit));
      su.drawn.value = Math.min(1, Math.max(0, drawn));
      lt.forEach((L, i) => L.on.value.set(each[i]?.[0] ?? 0, each[i]?.[1] ?? 0));
    },
    /** A light the figure carries: a soft light of its colour round the thing itself, `v` strong (0: none). */
    glow(v, tone = null) {
      if (tone) su.glow.value.set(tone[0], tone[1], tone[2], su.glow.value.w);
      su.glow.value.w = Math.max(0, v);
    },
    /**
     * Feet in mist that lies on the ground: the row of the painting his sink line shows at (a share down it), how deep
     * the mist lies (metres; 0: none), and the level he stands on (world y).
     */
    sink(row, metres, level) {
      su.sink.value.set(row, Math.max(0, metres), level, 0);
    },
    /** The rise (E.rise): 0 the painting as it is, 1 the whole frame bare, lit paper; between, light from the top down. */
    rise(k) {
      su.rise.value = Number.isFinite(k) ? Math.min(1, Math.max(0, k)) : 0;
    },
    /**
     * Where that light shows: shares of the painting across and down, how wide its glow lies, in the painting's
     * pixels, and how far the thing is turned to the eye (1: facing it; 0: behind him, where none of it lies on him).
     */
    glowAt(x, y, r, see = 1) {
      su.glowAt.value.set(x, y, Math.max(1, r), Math.min(1, Math.max(0, see)));
    },
    /**
     * The ground a step ahead of him, which takes a little of that light: where (shares of the painting), and how
     * wide and how deep its pool lies there, in the painting's pixels (0 wide: none).
     */
    glowLow(x, y, rx, ry) {
      su.glowLow.value.set(x, y, Math.max(0, rx), Math.max(0, ry));
    },
    get shotNow() {
      return shotNow ? { size: shotNow.size, win: { ...shotNow.win }, sheet: su.sheet.value, live: { ...shotNow.sig.live }, waters: [...(shotNow.sig.waters ?? [])], lights: shotNow.sig.lights, lightsOn: lt.slice(0, shotNow.sig.lights).map((L) => [L.on.value.x, L.on.value.y]), tone: shotNow.sig.tone, toneMix: su.toneMix.value, lit: su.lit.value, drawn: su.drawn.value, glow: su.glow.value.w, glowAt: [su.glowAt.value.x, su.glowAt.value.y, su.glowAt.value.z] } : null;
    },
    /** The sheet's grain in the wash look: { wet, even, fine } (the head of this file), or null for the look's own. */
    grain(g) {
      lu.grainWet.value = g?.wet ?? 1;
      lu.grainEven.value = g?.even ?? 0;
      lu.grainFine.value = g?.fine ?? 0;
      lu.wobble.value = g?.wobble ?? 0;
    },
    /** What is in force of the sheet's grain and the figure's edge (for the tests and the debug handle). */
    get sheetNow() {
      return { wet: lu.grainWet.value, even: lu.grainEven.value, fine: lu.grainFine.value, wobble: lu.wobble.value, soft: lu.figSoft.value, ink: lu.figInk.value, close: lu.figClose.value, lowOver: lu.lowOver.value, high: [lu.airHigh.value.x, lu.airHigh.value.y] };
    },
    /**
     * The figure's edge in the wash look: { line, lost, spill, soft }. `line` is how heavy his line is drawn against
     * the look's own (1); `lost` how far the half of his outline that lies on the ground is lost (0: drawn); `spill`
     * how much of the brightness beyond his outline comes over it (0: none); `soft` how far his outline is a wash's
     * soft edge (0: cut as drawn). null: the look's own.
     */
    /**
     * A figure's soft patches (wash.js, look.soften): [{ x, y, z, r, k? }] kept by the caller and read every frame, the
     * first two; null: none. Within a patch, as the eye sees it, a figure has no brush line and a wash's soft edge.
     */
    soften(list) {
      softList = list?.length ? list : null;
      return softList ? Math.min(2, softList.length) : 0;
    },
    figure(f) {
      lu.figLine.value = f?.line ?? 1;
      lu.figLost.value = f?.lost ?? 0;
      lu.figSpill.value = f?.spill ?? 0;
      lu.figSoft.value = f?.soft ?? 0;
      lu.figInk.value = f?.ink ?? 1;
      lu.figClose.value = f?.close ?? 0;
    },
    get look() {
      return look;
    },
    render() {
      if (look?.outline) {
        lu.px.value = look.outline.cssPx * renderer.getPixelRatio();
        const h = renderer.domElement.height || 1;
        lu.pa.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / h;
      }
      if (look?.wash) {
        lu.projInv.value.copy(camera.projectionMatrixInverse);
        lu.camWorld.value.copy(camera.matrixWorld);
        lu.css.value = renderer.getPixelRatio();
      }
      if (shotNow) {
        const wn = shotNow.win, [W, H] = shotNow.size;
        su.win.value.set(wn.x / W, wn.y / H, wn.w / W, wn.h / H);
        su.band.value = wn.band ?? 0;
        su.inkIn.value = su.band.value > 0 && inkLayers.under?.scene.children.some((g) => g.children.some((o) => o.userData.within)) ? 1 : 0;
        if (wn.bandRows) su.bandRows.value.set(wn.bandRows[0], wn.bandRows[1]);
        if (su.band.value > 0) paperNow();
      }
      softNow();
      pipeline.render();
    },
  };
}
