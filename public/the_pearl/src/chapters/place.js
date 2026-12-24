/*
 * A place opened by its name. ?at=<name>, for any name that is not a registered chapter, reads two files:
 *
 *   assets/places/<name>.glb     the place (made in blender/places/)
 *   assets/places/<name>.json    { "spawn": { "x": 0, "z": 19, "facing": 3.14159 },   where he arrives (y is optional)
 *                                  "sign": "FIRST PASS, NOT YET A LEVEL",              words kept on screen (optional)
 *                                  "accent": "#b23a2c",                                the look's one colour, only if
 *                                                                                      it differs (optional)
 *                                  "camera": { "pitch": 0.0, "dist": 4.5,              how the camera rests here
 *                                              "lookUp": 0.25 },                       (optional; below)
 *                                  "painted": true, "light": {...}, "mist": {...},     a painted place (below; optional)
 *                                  "figure": {...} }
 *                                anything else in the file is left alone (the builders keep their views and hints there)
 *
 * The GLB is read exactly as the wash yard's is (readPlace below, which the wash yard uses too):
 *
 *   walk         the mesh he walks on (nav.js). Not drawn; yellow wire with ?debug
 *   block*       meshes the camera may not pass
 *   ink_water    pools and channels of ink: the wash look paints them (found by the material name `water`)
 *   COLOR_0      the baked ink the wash look reads (R metres below an overhang / 8, G under one, B cavity, A tone).
 *                Without a look it is switched off, since glTF would multiply it into the colour
 *   shadows      every mesh takes them, and all but block_ground cast them
 *
 * The camera (optional "camera"): the follow camera's rest in this place, for as long as the hero is in it. `pitch` is
 * how high it stands above his shoulder (radians; 0.3 is the engine's own, which looks down on him and shows mostly
 * floor; 0 is level, and shows a hall), `dist` how far behind (metres, 1.8 to 9), `lookUp` how far above his shoulder
 * it looks (metres; with a level camera this lifts the view into the room). The player's hands still turn and zoom it.
 * And its lens: `fov` is the angle up a wide window (degrees, 25 to 70; the engine's own is 40), `rise` raises the
 * view as a painter's viewpoint does, by a share of the picture's height (-0.3 to 0.3): everything in the picture,
 * the figure too, moves down by that share, so a level camera shows more of a tall room's roof and less of the floor
 * under his feet. It is the MOST the view is raised: the engine gives it up, eased, wherever it would put his feet
 * lower than 0.95 of the way down the picture (a wall shortening the camera's arm, the player's own zoom or tilt;
 * engine.js, fitRise), so his feet never leave the picture for it. Blender's shift_y is a share of the picture's
 * width: times the picture's width over its height gives this.
 *
 * A PAINTED place (2026-12-09). A place whose materials carry their paint already (a painting projected onto the
 * model and baked into its base-colour textures, as blender/places/hall/project.py does) is not painted again by the
 * wash look: it is drawn unlit, its own values untouched, with no light or shade worked out on it and no brush line.
 * Only three things are laid over it: the figure's shadow (a dark wash with a bleeding edge), mist (with distance,
 * and the place's own low cloud if its file names one), and the paper's grain over the frame (wash.js, "painted";
 * picture.js). How a place says it is painted:
 *
 *   "painted": true   in its json: every material of the place is drawn as its own paint. (A GLB whose scene carries
 *                     the extras `pearl_projected`, which project.py writes, counts as saying so; "painted": false
 *                     in the json, or ?painted=no in the address, draws it the worked-out way, for comparing.)
 *   painted_<name>    a material whose name begins so is drawn as its own paint in any place, painted or not.
 *
 * In a painted place a material named `sky` (or painted_sky) is the place's own far distance: drawn behind everything,
 * never misted, and the look's own painted peaks are left out. `ink_water` is drawn as its paint too.
 * A material named `cloud` (cloud_bank, painted_cloud) is the place's own sculpted cloud, in any place: its paint laid
 * over what is behind it, gone near the eye and whole from a way off (mist to walk into, never a wall), soft at its
 * outline. Its mesh must not be `walk` or a `block*` (he and the camera pass through it), needs its normals, and is
 * best one-sided. The mist with distance is not laid on it (it takes what lies behind it), so paint it the tone it
 * should have. "cloud" below sets its distances.
 * What else its json may say (all optional):
 *
 *   "light":  { "x": 0, "y": 0.15, "z": -1 }   the way TO the brightness (a direction, any length). The figure's lit
 *                                              side faces it, his shadow lies away from it. Without it:
 *                                              from the spawn toward the middle of hints.light.opening ({ x: [a, b],
 *                                              y: [a, b], z }), if the file has one; else from straight above
 *   "mist":   { "near": 6, "far": 60, "most": 0.4, "tone": "#e3c19f" }
 *                                              the air: none nearer than `near` metres, then thickening by 1/e every
 *                                              `far` metres up to `most` (0..1), toward `tone`. Without them: near
 *                                              from hints.haze.start (else 6), far 60, most 0.4, and the tone taken
 *                                              from the bright part of the place's own `sky` paint (else the look's mist)
 *     "high": [9, 12.5]                        (inside "mist") mist lies low: the air with distance is whole below
 *                                              9 m of height and none above 12.5 m, so a dark roof seen from far
 *                                              down a hall stays ink. Without it: the air at every height
 *     "low":  { "top": 1.0, "bottom": -1.4,    (inside "mist") the place's own low cloud: none above `top` metres,
 *               "ragged": 1.0, "most": 0.8,     all of it below `bottom`, its top ragged by so many metres, never
 *               "tone": [0.84, 0.73, 0.6],      more than `most`, toward its own tone (else the mist's);
 *               "clear": [4, 16],               none nearer the eye than 4 m and all of it from 16 m (he walks in
 *                                               thin air and the bank reads at a distance);
 *               "beyond": { "from": [0, -22], "to": [0, -24.5], "wide": 10.5 },
 *                                               only beyond a line on the ground ([x, z]): none at `from`, all at
 *                                               `to`, and (`wide`) only within so many metres to either side of it;
 *               "rise": { "from": [0, -23.5], "to": [0, -32], "by": 4.4, "ragged": 0.8 },
 *                                               the whole bank lifted by so many metres between two points (a bank
 *                                               piling up beyond a terrace's edge);
 *               "foot": { "from": -2.2, "to": -4.2, "keep": 0.4 },
 *                                               thinner under itself: whole from `from` metres up, down to `keep`
 *                                               of itself at `to` and below (heights as top and bottom are, before
 *                                               any rise);
 *               "deep": { "tone": [0.47, 0.4, 0.32], "top": 3.0, "bottom": 0.0 } }
 *                                               darker in its depth: its own tone from `top` metres up, this one
 *                                               at `bottom` and below (true heights, whatever the rise): a bank's
 *                                               foot stands in the place's shadow. Only top and bottom are needed
 *   "figure": { "shade": 0.12, "flat": 0.6 }   how dark his unlit side goes in this place (1 = as in daylight), and
 *                                              how far that side is one flat wash whatever his own colours (0..1):
 *                                              with both he is a dark shape against the place's light. Without
 *                                              them: the look's own (wash.js, FIG)
 *   "figure": { "under": 0.66 }                the share of the paint round his feet that his unlit side is held at
 *                                              (as light as the screen shows both; it only takes him down from
 *                                              `shade`, on dark paint). 0: not taken from the paint. Without it: the
 *                                              look's own (wash.js, FIG.under; underfoot.js reads the paint)
 *   "cloud":  { "clear": [4, 16], "edge": 0.5 } the place's sculpted cloud (materials named `cloud`): none of it nearer
 *                                              the eye than 4 m, all of it from 16 m; and how soft its outline is
 *                                              (0: a cut edge; 1: soft all the way to where it faces the eye).
 *                                              Without them: the look's own (wash.js, CLOUD)
 *
 * FOUND, below, holds what was found for a place before its own file says it (today: the hall's camera, lens and mist).
 * A key in the place's json always wins.
 *
 * A place has no things to act on yet: it is somewhere to walk and look. The engine (engine.js, placeOf) asks for
 * the json first; if there is none, the name is not a place and the game starts where it always does.
 */
import { loadLiving } from '../living.js';
import * as THREE from 'three/webgpu';
import { makeNav } from '../nav.js';
import { makeDaylight } from '../light.js';

export const PLACE_NAME = /^[a-z0-9][a-z0-9_-]*$/;
export const placeFiles = (name) => ({ glb: `assets/places/${name}.glb`, json: `assets/places/${name}.json` });

/** The place's json, or null if there is no such place. */
export async function readPlaceInfo(name) {
  if (!PLACE_NAME.test(name)) return null;
  try {
    const r = await fetch(placeFiles(name).json, { cache: 'no-cache' });
    if (!r.ok) return null;
    const info = await r.json();
    return info && typeof info === 'object' ? info : null;
  } catch {
    return null;
  }
}

/** Reads a place's GLB into a chapter object `ch` (scene, blocks, water, walkMesh, nav, light). */
export async function readPlace(E, ch, url) {
  const gltf = await E.loadGLB(url);
  const root = gltf.scene;
  ch.scene.add(root);
  root.updateMatrixWorld(true);
  // a painted place: its json says so, or its GLB does (the extras project.py writes); ?painted=no for comparing
  const info = ch.own || ch.info || {};
  ch.painted = E.params?.get('painted') !== 'no' && (info.painted === true || (info.painted !== false && !!root.userData?.pearl_projected));
  if (ch.painted) ch.paint = paintOf(info, ch.spawn);
  root.traverse((o) => {
    if (!o.isMesh) return;
    // (glTF multiplies a vertex colour into the base colour; here it is the baked ink, for the wash look to read)
    if (!E.look && o.material) o.material.vertexColors = false;
    if (o.name === 'walk') ch.walkMesh = o;
    else if (o.name === 'ink_water') ch.water.push(o);
    else {
      if (o.name.startsWith('block')) ch.blocks.push(o);
      o.castShadow = o.name !== 'block_ground';
      o.receiveShadow = true;
    }
  });
  if (!ch.walkMesh) throw new Error(`${url} has no mesh named walk`);
  ch.nav = makeNav(ch.walkMesh);
  ch.walkMesh.material = new THREE.MeshBasicMaterial({ color: 0xffd400, wireframe: true });
  ch.walkMesh.position.y += 0.02;
  ch.walkMesh.visible = false;
  ch.light = makeDaylight(ch.scene, { size: 16 });
  return ch;
}

/* ───────── a scene: one painting seen from its painter's eye (BUILD.md, "A scene as a shot") ───────── */
const fin = (v) => typeof v === 'number' && Number.isFinite(v);
/** A point however a file writes it: { x, y, z }, { at: [x, y, z] } or [x, y, z]; null if it is none of them. */
export function pointOf(p) {
  if (Array.isArray(p)) return p.length >= 3 && p.slice(0, 3).every(fin) ? { x: p[0], y: p[1], z: p[2] } : null;
  if (!p || typeof p !== 'object') return null;
  if (Array.isArray(p.at)) return pointOf(p.at);
  return fin(p.x) && fin(p.z) ? { x: p.x, y: fin(p.y) ? p.y : 0, z: p.z } : null;
}
// (a file of the game's own, by its address from web/: nothing with a scheme, a leading slash or a way up)
const ownFile = (v, ext) => (typeof v === 'string' && new RegExp(`^assets/[\\w\\-./]+\\.(${ext})$`, 'i').test(v.trim()) && !v.includes('..') ? v.trim() : null);
const PICTURE = 'jpe?g|png|webp';

/**
 * A scene's shot from its file, with its numbers worked out: { painting, size: [W, H], eye, target, focal,
 * principal: [px, py], window }, or null where the file has none (or it is not sound). Pixels are the painting's, x
 * from the left and y from the top. `fov_h` is the angle across the painting's whole width and `shift` Blender's
 * lens shift, a share of the painting's wider side (sy above 0 raises the frame, so the lens's axis lies below the
 * middle); `focal` and `principal` say the same in pixels, and win.
 * `cut`, where the file has one, is how many rows of black bar the painting has at its top and at its foot.
 */
export function shotOf(info) {
  const sh = info?.shot;
  if (!sh || typeof sh !== 'object') return null;
  const eye = pointOf(sh.eye), target = pointOf(sh.target);
  if (!eye || !target || Math.hypot(target.x - eye.x, target.y - eye.y, target.z - eye.z) < 1e-6) return null;
  const pair = (v) => Array.isArray(v) && v.length === 2 && v.every(fin);
  const [W, H] = [sh.size, info.size].find((v) => pair(v) && v[0] > 0 && v[1] > 0) || [1456, 816];
  const fovH = [sh.fov_h, sh.fov_h_deg, sh.horizontal_fov_deg, sh.horizontal_fov].find(fin);
  let focal = [sh.focal, sh.focal_px].find((v) => fin(v) && v > 0);
  if (!focal) {
    if (!fin(fovH) || fovH < 1 || fovH > 170) return null;
    focal = W / 2 / Math.tan((fovH * Math.PI) / 360);
  }
  let principal = [sh.principal, sh.principal_px].find(pair);
  if (!principal) {
    const sx = pair(sh.shift) ? sh.shift[0] : fin(sh.shift_x) ? sh.shift_x : 0;
    const sy = pair(sh.shift) ? sh.shift[1] : fin(sh.shift_y) ? sh.shift_y : 0;
    const M = Math.max(W, H);
    principal = [W / 2 - sx * M, H / 2 + sy * M];
  }
  return {
    painting: ownFile(sh.painting, PICTURE) ?? ownFile(info.painting, PICTURE),
    size: [W, H],
    eye: new THREE.Vector3(eye.x, eye.y, eye.z),
    target: new THREE.Vector3(target.x, target.y, target.z),
    focal,
    principal: [principal[0], principal[1]],
    window: sh.window && typeof sh.window === 'object' ? sh.window : null,
    ...(pair(sh.cut) ? { cut: sh.cut } : {}), // (rows of black bar at its top and foot the frame never shows: camera.js)
    paper: sh.paper ?? null, // (the band's paper, if the file names its own: picture.js shot())
  };
}

/** For a shot: where a point of the world shows in its painting, as (x, y, z) -> [px, py, metres ahead of the eye]. */
export function pixelOf(shot) {
  const fwd = shot.target.clone().sub(shot.eye).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd);
  const v = new THREE.Vector3();
  const [px, py] = shot.principal;
  return (x, y, z) => {
    v.set(x, y, z).sub(shot.eye);
    const d = v.dot(fwd);
    const k = shot.focal / (Math.abs(d) < 1e-6 ? 1e-6 : d);
    return [px + v.dot(right) * k, py - v.dot(up) * k, d];
  };
}

/** The named spots of a scene: name -> { x, y, z, facing? } (the file's map, or its list of { name, ... }). */
export function marksOf(info) {
  const out = {};
  const put = (name, m) => {
    const q = pointOf(m);
    if (q && typeof name === 'string' && name) out[name] = fin(m.facing) ? { ...q, facing: m.facing } : q;
  };
  const m = info?.marks;
  if (Array.isArray(m)) for (const k of m) put(k?.name, k);
  else if (m && typeof m === 'object') for (const [k, v] of Object.entries(m)) put(k, v);
  return out;
}

/**
 * The ways out of a scene: [{ name, to, arrive, has(pos), ... }]. An exit's ground is a circle (x, z, r) or a box
 * ({ x: [a, b], z: [a, b], y: [a, b] }, any of them left out, a bound null for open).
 */
export function exitsOf(info, toPixel = null) {
  const e0 = info?.exits;
  const list = Array.isArray(e0) ? e0 : e0 && typeof e0 === 'object' ? Object.entries(e0).map(([name, e]) => ({ name, ...e })) : [];
  const out = [];
  const range = (v) => (Array.isArray(v) && v.length === 2 && (fin(v[0]) || fin(v[1])) ? [fin(v[0]) ? v[0] : -Infinity, fin(v[1]) ? v[1] : Infinity] : null);
  for (const e of list) {
    if (!e || typeof e !== 'object' || typeof e.to !== 'string' || !PLACE_NAME.test(e.to)) continue;
    const x = { name: typeof e.name === 'string' ? e.name : e.to, to: e.to, arrive: typeof e.arrive === 'string' ? e.arrive : null };
    // (by the story, not by walking: whoever runs the story opens it; has() still says whether he stands there)
    if (typeof e.trigger === 'string') x.trigger = e.trigger;
    const w = e.where && typeof e.where === 'object' ? e.where : {};
    const b = e.box || e.region || { x: [w.x_min ?? null, w.x_max ?? null], z: [w.z_min ?? null, w.z_max ?? null] };
    const bx = range(b?.x), by = range(b?.y), bz = range(b?.z);
    // (or by where his feet show in the painting: pixels of it)
    const px = toPixel ? range([w.x_min_px ?? null, w.x_max_px ?? null]) : null;
    const py = toPixel ? range([w.y_min_px ?? null, w.y_max_px ?? null]) : null;
    if (bx || bz) {
      x.box = { x: bx, y: by, z: bz };
      x.has = (p) => (!bx || (p.x >= bx[0] && p.x <= bx[1])) && (!bz || (p.z >= bz[0] && p.z <= bz[1])) && (!by || (p.y >= by[0] - 0.5 && p.y <= by[1] + 0.5));
    } else if (px || py) {
      x.px = { x: px, y: py };
      x.has = (p) => {
        const q = toPixel(p.x, p.y, p.z);
        return q[2] > 0 && (!px || (q[0] >= px[0] && q[0] <= px[1])) && (!py || (q[1] >= py[0] && q[1] <= py[1]));
      };
    } else if (fin(e.x) && fin(e.z)) {
      Object.assign(x, { x: e.x, z: e.z, r: fin(e.r) && e.r > 0 ? e.r : 1.2 });
      if (fin(e.y)) x.y = e.y;
      x.has = (p) => Math.hypot(p.x - x.x, p.z - x.z) <= x.r && (x.y === undefined || Math.abs(p.y - x.y) < 2);
    } else continue;
    out.push(x);
  }
  return out;
}

/** A scene's lamps: [{ name, x, y, z, r, tone }]. */
function lightsOf(info) {
  // (`draw`: what of a lamp the picture itself draws in an hour that lights it: true or "both" its flame and its
  // pool of light on the painted ground, "pool", "flame". Left out or false: nothing, the painting shows its lamp)
  const drawOf = (v) => (v === true || v === 'both' ? 'both' : v === 'pool' || v === 'flame' ? v : null);
  return (Array.isArray(info?.lights) ? info.lights : []).map((l, i) => {
    const q = pointOf(l);
    if (!q) return null;
    const hex = Array.isArray(l.tone) ? null : hexOf(l.tone);
    const tone = Array.isArray(l.tone) && l.tone.length === 3 && l.tone.every(fin) ? [...l.tone]
      : hex === null ? null : [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
    return { name: typeof l.name === 'string' ? l.name : `light${i}`, ...q, r: fin(l.r) && l.r > 0 ? l.r : 4, tone, draw: drawOf(l.draw) };
  }).filter(Boolean);
}

/** Where a scene's numbers are taken: [{ name, x, y, z, feet: [px, py] | null, height: px | null }]. */
function checksOf(info, marks) {
  const list = Array.isArray(info?.checks) ? info.checks : Array.isArray(info?.check_marks) ? info.check_marks
    : Array.isArray(info?.sheet_marks) ? info.sheet_marks.map((n) => ({ mark: n })) : [];
  const pair = (v) => (Array.isArray(v) && v.length === 2 && v.every(fin) ? [v[0], v[1]] : null);
  return list.map((c, i) => {
    const named = c && typeof c.mark === 'string' ? c.mark : null;
    const raw = named ? info.marks?.[named] : null;
    const q = named ? marks[named] : pointOf(c);
    if (!q) return null;
    return {
      name: named ?? (typeof c?.name === 'string' ? c.name : `check${i + 1}`), x: q.x, y: q.y, z: q.z,
      feet: pair(c?.feet) ?? pair(c?.feet_px) ?? pair(raw?.px),
      height: [c?.height, c?.height_px, raw?.painted_h_px].find(fin) ?? null,
    };
  }).filter(Boolean);
}

/** The living ink of a scene, as the picture takes it: [{ kind, rect: [x0, y0, x1, y1], dist, strength, ... }]. */
function liveOf(info, shot = null) {
  const KIND = { mist: 'mist', smoke: 'mist', cloud: 'mist', water: 'water', drips: 'drips', drip: 'drips', birds: 'birds', lamp: 'lamp', lamps: 'lamp', torch: 'lamp', torches: 'lamp', plume: 'plume' };
  const out = [];
  const four = (v) => (Array.isArray(v) && v.length === 4 && v.every(fin) && v[2] > v[0] && v[3] > v[1] ? [...v] : null);
  const two = (v) => (Array.isArray(v) && v.length === 2 && v.every(fin) ? [...v] : null);
  // (a water's own shape: four corners in order round it, never folded and never dented)
  const quadOf = (v) => {
    if (!Array.isArray(v) || v.length !== 4 || !v.every((q) => two(q))) return null;
    const turn = v.map((a, i) => {
      const b = v[(i + 1) % 4], c = v[(i + 2) % 4];
      return (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    });
    return turn.every((t) => t > 1e-6) || turn.every((t) => t < -1e-6) ? v.map((q) => [q[0], q[1]]) : null;
  };
  // (how many times longer than wide such a strip really is, taking it as lying level under the painter's eye: any
  // level below the eye gives the same shape. null where a corner shows at the horizon or over it, or with no shot)
  const longOf = (p) => {
    if (!shot) return null;
    const fwd = shot.target.clone().sub(shot.eye).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd);
    const g = p.map(([x, y]) => {
      const d = fwd.clone().multiplyScalar(shot.focal).addScaledVector(right, x - shot.principal[0]).addScaledVector(up, shot.principal[1] - y);
      return d.y < -1e-4 * d.length() ? d.multiplyScalar(-1 / d.y) : null;
    });
    if (g.some((q) => !q)) return null;
    const wide = (g[0].distanceTo(g[1]) + g[2].distanceTo(g[3])) / 2, long = (g[1].distanceTo(g[2]) + g[3].distanceTo(g[0])) / 2;
    return wide > 1e-6 ? long / wide : null;
  };
  // (or where it lies in the world, a level box: `lies: { x: [a, b], z: [c, d], y }` (y left out: 0). Its corners
  // are found through the painter's eye; its ends are its short sides, the first the one nearer the eye. A box that
  // runs up to the eye or past it is cut off half a metre in front of it. null with no shot, or where it lies
  // wholly behind the eye)
  const liesOf = (v) => {
    if (!shot || !v || typeof v !== 'object' || !two(v.x) || !two(v.z)) return null;
    const y = fin(v.y) ? v.y : 0;
    const xa = Math.min(...v.x), xb = Math.max(...v.x), za = Math.min(...v.z), zb = Math.max(...v.z);
    if (xb - xa < 1e-3 || zb - za < 1e-3) return null;
    const alongZ = zb - za >= xb - xa;
    let ends = alongZ ? [[[xa, za], [xb, za]], [[xb, zb], [xa, zb]]] : [[[xa, za], [xa, zb]], [[xb, zb], [xb, za]]];
    const off = (e) => Math.hypot((e[0][0] + e[1][0]) / 2 - shot.eye.x, (e[0][1] + e[1][1]) / 2 - shot.eye.z);
    if (off(ends[1]) < off(ends[0])) ends = [ends[1], ends[0]];
    const toPx = pixelOf(shot);
    // (how far ahead of the eye each end's middle is; the near end is drawn back along the box to half a metre ahead)
    const ahead = (e) => toPx((e[0][0] + e[1][0]) / 2, y, (e[0][1] + e[1][1]) / 2)[2];
    const d0 = ahead(ends[0]), d1 = ahead(ends[1]);
    let cut = 0;
    if (d1 <= 0.5) return null;
    if (d0 < 0.5) {
      cut = (0.5 - d0) / (d1 - d0);
      ends[0] = ends[0].map((q, i) => { const r = ends[1][1 - i]; return [q[0] + (r[0] - q[0]) * cut, q[1] + (r[1] - q[1]) * cut]; });
    }
    const p = [...ends[0], ...ends[1]].map(([x, z]) => toPx(x, y, z));
    if (p.some((q) => !(q[2] > 0.1))) return null;
    const quad = quadOf(p.map((q) => [q[0], q[1]]));
    return quad ? { quad, aspect: ((alongZ ? (zb - za) / (xb - xa) : (xb - xa) / (zb - za)) * (1 - cut)) } : null;
  };
  // (the same thing listed twice is one thing)
  const seen = new Set();
  const put = (l) => {
    const key = `${l.kind}:${l.rect.map((v) => Math.round(v)).join(',')}${l.quad ? `:${l.quad.flat().map((v) => Math.round(v)).join(',')}` : ''}`;
    if (!seen.has(key)) seen.add(key), out.push(l);
  };
  (Array.isArray(info?.live) ? info.live : []).forEach((l, i) => {
    const kind = l && KIND[l.kind];
    if (!kind) return;
    const px = l.px && typeof l.px === 'object' && Array.isArray(l.px.x) && Array.isArray(l.px.y) ? [l.px.x[0], l.px.y[0], l.px.x[1], l.px.y[1]] : null;
    // (a water may have a shape of its own: `quad`, four corners round it in the painting's pixels, the first two
    // one of its ends and the last two the other; or `lies`, where it lies in the world. Its rect is then the box
    // round its corners)
    const lies = kind === 'water' ? liesOf(l.lies) : null;
    const quad = kind === 'water' ? quadOf(l.quad ?? l.quad_px) ?? lies?.quad ?? null : null;
    const rect = quad ? [Math.min(...quad.map((q) => q[0])), Math.min(...quad.map((q) => q[1])), Math.max(...quad.map((q) => q[0])), Math.max(...quad.map((q) => q[1]))]
      : four(l.rect) ?? four(l.rect_px) ?? four(px);
    const within = (v, lo, hi) => (fin(v) ? Math.min(hi, Math.max(lo, v)) : null);
    const one = {
      kind, dist: fin(l.dist) && l.dist > 0 ? l.dist : null, strength: fin(l.strength) ? Math.min(1, Math.max(0, l.strength)) : null,
      speed: fin(l.speed) ? Math.max(0, l.speed) : null, tone: Array.isArray(l.tone) && l.tone.length === 3 && l.tone.every(fin) ? [...l.tone] : null,
      count: fin(l.count) ? Math.max(1, Math.round(l.count)) : null, seed: fin(l.seed) ? l.seed : i * 7.31 + 1,
      drift: two(l.drift), period: fin(l.period) && l.period > 0 ? l.period : null, source: two(l.source) ?? two(l.source_px),
      smoke: l.kind === 'smoke' || l.smoke === true, amp: fin(l.amp) ? Math.max(0, l.amp) : null, sway: fin(l.sway) ? Math.max(0, l.sway) : null, size: fin(l.size) && l.size > 0 ? l.size : null,
    };
    // (a water's own: how light a ripple's catch is, how dark its shaded side, the light that runs along it (seconds
    // from end to end, its sign which way; how light; how many on it at once), how many pixels a shape's sides fade
    // over, and how many times longer than wide it really is)
    if (kind === 'water') Object.assign(one, {
      quad, glint: within(l.glint, 0, 0.6), ripple: within(l.ripple, 0, 0.9), run: fin(l.run) && Math.abs(l.run) >= 0.5 ? l.run : null,
      shine: within(l.shine, 0, 1), patches: within(l.patches, 1, 6), edge: within(l.edge, 0.5, 40),
      aspect: fin(l.aspect) && l.aspect > 0 ? l.aspect : quad ? (quad === lies?.quad ? lies.aspect : longOf(quad)) : null,
    });
    if (rect) return put({ ...one, rect });
    // (lamps by their flames: a small strip round each)
    const pts = [l.points, l.points_px].find((v) => Array.isArray(v) && v.every((q) => two(q)));
    if (kind === 'lamp' && pts) pts.forEach((q, j) => put({ ...one, seed: one.seed + j * 3.1, rect: [q[0] - 14, q[1] - 18, q[0] + 14, q[1] + 18] }));
  });
  return out;
}

/**
 * The same scene in other ink, by the hour: name -> { name, painting, lut, tint: [r, g, b], sat, lamps }. A tone may be
 * a painting of its own, or the day's painting through curves ([[in, out], ...] for all three channels as `curve`, or
 * one each as `curves: { r, g, b }`), a tint and a saturation; `lamps`: how far the scene's lamps are lit in it
 * (by night: 1). `lut` is the curves as the picture reads them (256 x RGBA), or null: every level as it is.
 * The order, everywhere (picture.js gradeBy, wash.js inTone, and the builders' own blender/places-b/tones.py): grey
 * toward its lightness by (1 - sat), with the weights 0.299, 0.587, 0.114; then each channel through its curve; then
 * the tint.
 */
function tonesOf(info) {
  const out = {};
  const t = info?.tones;
  if (!t || typeof t !== 'object') return out;
  const pts = (v) => {
    const c = Array.isArray(v) ? v.filter((q) => Array.isArray(q) && q.length === 2 && q.every(fin)).slice(0, 16).sort((a, b) => a[0] - b[0]) : [];
    return c.length >= 2 ? c : null;
  };
  const through = (c, x) => {
    if (x <= c[0][0]) return c[0][1];
    for (let i = 1; i < c.length; i++) if (x <= c[i][0]) return c[i - 1][1] + ((c[i][1] - c[i - 1][1]) * (x - c[i - 1][0])) / Math.max(1e-6, c[i][0] - c[i - 1][0]);
    return c[c.length - 1][1];
  };
  for (const [name, v] of Object.entries(t)) {
    if (!v || typeof v !== 'object') continue;
    // (a curve for each channel, `curves`, is the whole of a tone's colour: where a file has them, its `curve` and
    // `tint` are the same thing said more roughly, and are left alone. Else one curve for all three, and the tint)
    const cs = v.curves && typeof v.curves === 'object' ? v.curves : {};
    const each = [pts(cs.r), pts(cs.g), pts(cs.b)];
    const own = each.some(Boolean);
    const all = own ? null : pts(v.curve);
    const curves = own ? each : [all, all, all];
    let lut = null;
    if (curves.some(Boolean)) {
      lut = new Uint8Array(256 * 4);
      for (let i = 0; i < 256; i++) {
        for (let k = 0; k < 3; k++) lut[i * 4 + k] = curves[k] ? Math.round(255 * Math.min(1, Math.max(0, through(curves[k], i / 255)))) : i;
        lut[i * 4 + 3] = 255;
      }
    }
    const sat = [v.sat, v.saturation].find(fin);
    out[name] = {
      name,
      painting: ownFile(v.painting, PICTURE),
      lut,
      tint: !own && Array.isArray(v.tint) && v.tint.length === 3 && v.tint.every(fin) ? [...v.tint] : null,
      sat: fin(sat) ? Math.min(2, Math.max(0, sat)) : null,
      lamps: fin(v.lamps) ? Math.min(1, Math.max(0, v.lamps)) : /night/i.test(name) ? 1 : /dusk|dawn/i.test(name) ? 0.35 : 0,
    };
  }
  return out;
}

/** A picture of the game's own as a texture the painting's way: raw sRGB, its first row at the top. */
async function loadPainting(url) {
  const tex = await new THREE.TextureLoader().loadAsync(url);
  tex.flipY = false;
  tex.colorSpace = THREE.NoColorSpace; // (the picture's own numbers go to the screen as they are: pixel for pixel)
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}
/** A small copy of a painting that can be read here: at(px, py) in the painting's own pixels -> [r, g, b] 0..1, or null. */
function readable(tex, [W, H]) {
  try {
    const img = tex.image;
    const k = Math.min(1, 728 / img.width);
    const w = Math.max(1, Math.round(img.width * k)), h = Math.max(1, Math.round(img.height * k));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    const at = (px, py) => {
      const x = Math.floor((px / W) * w), y = Math.floor((py / H) * h);
      if (x < 0 || y < 0 || x >= w || y >= h) return null;
      const i = (y * w + x) * 4;
      return [d[i] / 255, d[i + 1] / 255, d[i + 2] / 255];
    };
    // where the painting's brightness is: the middle of its lightest twentieth, in its own pixels (a painting is lit
    // from where it is lightest: the figure in it is seen against that), and how light that is
    const lum = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
    const cut = Float32Array.from(lum).sort()[Math.floor(w * h * 0.95)];
    let sx = 0, sy = 0, n = 0;
    for (let i = 0; i < w * h; i++) {
      if (lum[i] < cut) continue;
      sx += i % w;
      sy += Math.floor(i / w);
      n++;
    }
    at.bright = n ? { px: ((sx / n + 0.5) / w) * W, py: ((sy / n + 0.5) / h) * H, level: cut } : null;
    return at;
  } catch {
    return () => null;
  }
}

/**
 * A shape of the painting as an upright card in the world, for depth only: `poly_px` its outline in the painting's
 * pixels, `foot_v` the row its foot stands on. It stands where the painter's ray through its foot meets his floor
 * (else the level he starts on), facing the painter, so that from the painter's eye it covers exactly its shape.
 */
function hideCard(ch, h, material) {
  const sh = ch.shot;
  const poly = Array.isArray(h?.poly_px) ? h.poly_px.filter((q) => Array.isArray(q) && q.length === 2 && q.every(fin)) : [];
  if (!sh || poly.length < 3 || !fin(h.foot_v)) return null;
  const fwd = sh.target.clone().sub(sh.eye).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd);
  const rayOf = (px, py) => fwd.clone().addScaledVector(right, (px - sh.principal[0]) / sh.focal).addScaledVector(up, (sh.principal[1] - py) / sh.focal).normalize();
  const down = rayOf(poly.reduce((sum, q) => sum + q[0], 0) / poly.length, h.foot_v);
  let foot = ch.walkMesh ? new THREE.Raycaster(sh.eye, down).intersectObject(ch.walkMesh, false)[0]?.point ?? null : null;
  if (!foot) {
    if (down.y > -1e-4) return null; // (its foot is not on any ground the painter looks down on)
    foot = sh.eye.clone().addScaledVector(down, ((ch.spawn.y ?? 0) - sh.eye.y) / down.y);
  }
  const face = new THREE.Vector3(fwd.x, 0, fwd.z).normalize();
  const ahead = foot.clone().sub(sh.eye).dot(face);
  const pos = [];
  for (const [px, py] of poly) {
    const r = rayOf(px, py);
    const p = sh.eye.clone().addScaledVector(r, ahead / Math.max(1e-6, r.dot(face)));
    pos.push(p.x, p.y, p.z);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(THREE.ShapeUtils.triangulateShape(poly.map(([x, y]) => new THREE.Vector2(x, y)), []).flat());
  const m = new THREE.Mesh(g, material);
  m.name = typeof h.name === 'string' && h.name.startsWith('hide') ? h.name : `hide_${h.name ?? 'card'}`;
  m.renderOrder = -20;
  m.castShadow = false;
  m.receiveShadow = false;
  m.userData.foot = [foot.x, foot.y, foot.z];
  return m;
}

/**
 * Reads a scene's GLB and its painting into its chapter object. Nothing of the GLB is drawn as itself: `walk` is his
 * floor, `hide*` and `shadow*` are drawn into depth only (he passes behind the first; his shadow is laid on the
 * painting where the second lie), `block*` are kept for rays, and the rest is left out.
 */
export async function readScene(E, ch, url) {
  const gltf = await E.loadGLB(url);
  const root = gltf.scene;
  ch.root = root; // (the scene's own model: nothing of it is drawn as itself)
  ch.scene.add(root);
  root.updateMatrixWorld(true);
  const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide });
  depthOnly.name = 'scene_depth';
  root.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = false;
    o.receiveShadow = false;
    if (o.name === 'walk') ch.walkMesh = o;
    else if (/^(hide|shadow)/.test(o.name)) {
      o.material = depthOnly;
      o.renderOrder = -20; // (before every figure: what is behind them fails their depth)
      ch.solid.push(o);
    } else {
      if (o.name.startsWith('block')) ch.blocks.push(o);
      o.visible = false;
    }
  });
  if (!ch.walkMesh) throw new Error(`${url} has no mesh named walk`);
  ch.nav = makeNav(ch.walkMesh);
  ch.walkMesh.material = new THREE.MeshBasicMaterial({ color: 0xffd400, wireframe: true });
  ch.walkMesh.position.y += 0.02;
  ch.walkMesh.visible = false;
  ch.light = makeDaylight(ch.scene, { size: 16 });
  ch.painted = true;
  ch.paint = paintOf(ch.own || ch.info || {}, ch.spawn, true);
  const sh = ch.shot;
  sh.tex = await loadPainting(sh.painting);
  sh.living = await loadLiving(ch.name, ch.own || ch.info || {}); // (living.js: what of the painting moves; null: it stands still)
  sh.at = readable(sh.tex, sh.size);
  // the way to the brightness, where the file names no light: toward where the painting is lightest, far off along
  // the painter's own line of sight to it (so a figure between the eye and the light is a dark shape against it)
  if (!ch.paint.light && sh.at.bright) {
    const fwd = sh.target.clone().sub(sh.eye).normalize();
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd);
    const b = sh.at.bright;
    const ray = fwd.clone().addScaledVector(right, (b.px - sh.principal[0]) / sh.focal).addScaledVector(up, (sh.principal[1] - b.py) / sh.focal).normalize();
    const to = sh.eye.clone().addScaledVector(ray, 80).sub(new THREE.Vector3(ch.spawn.x, ch.spawn.y ?? 0, ch.spawn.z));
    // (never from below the ground he stands on, and never flat along it: a shadow has an end)
    to.normalize();
    to.y = Math.max(0.22, to.y);
    ch.paint.light = to.normalize();
    ch.paint.lightFrom = 'painting';
  }
  for (const t of Object.values(ch.tones)) {
    if (!t.painting) continue;
    t.tex = await loadPainting(t.painting);
    t.at = readable(t.tex, sh.size);
  }
  // an hour's own things he passes behind (a lamp post only the night painting has): a tone's `hides`, each a shape
  // in the painting's pixels and the row its foot stands on, made an upright card in depth; and any `hide*` mesh of
  // the model named for an hour (`hide_night_*`). In depth only while that hour is in force (wash.js sees to it).
  const said = (ch.own || ch.info || {}).tones || {};
  for (const hourName of Object.keys(ch.tones)) {
    for (const o of ch.solid) if (o.name.startsWith(`hide_${hourName}_`)) (o.userData.hour = hourName), (o.visible = false);
    for (const h of Array.isArray(said[hourName]?.hides) ? said[hourName].hides : []) {
      const m = hideCard(ch, h, depthOnly);
      if (!m) continue;
      m.userData.hour = hourName;
      m.visible = false;
      root.add(m);
      ch.solid.push(m);
    }
  }
  if (!E.look) ch.scene.background = new THREE.Color(0x6f675a); // (no look draws the painting: a plain ground for him)
  return ch;
}

// What was found for a place before its own file says it. A key in the place's json always wins; when the json
// carries them, the entry here goes.
//   hall (2026-12-09): the camera resting level, so that the game opens on the picture and not on the floor; and the
//   mist its paint was baked for: the places session's own fit of its painting's haze
//   (blender/places/look/out/project/haze.json: none nearer than 14.5 m, then 1/e every 124 m, toward its cream).
//   Its json's hint (haze from 6 m) is older than that fit and lifts every near dark. The low cloud: the bake
//   holds the far pillars and the far floor without the painting's cloud bank (its makers' own Blender picture lays
//   one back: blender/places/look/places/hall.json, low_*), so without one the pillars' feet stand dark and sharp
//   and the floor ends in a ruled line. These values were fitted here against the painting from its painter's eye
//   (2026-12-09; the far end's mean difference in lightness 0.027 with no cloud, 0.028 with the Blender picture's
//   settings, which whiten the plinths, 0.021 with these): a thin haze on the nave's far floor, and beyond the
//   hall's end a bank standing 3.4 to 4.6 m up, soft to 7 m, thinner under itself. The lens: as wide as its
//   painter's (75 degrees across a 16:9 picture is 46.7 up it), so the dark roof stands over the opening as in the
//   painting. And raised as his is, as far as the prince's feet allow (2026-12-09 afternoon: the v2 hall opens with
//   him at z 5.5, so the camera stands at the painter's eye, z 12, its whole arm free). The painter's rise is 0.263
//   of the height with his figure 12.6 m off; ours stands 6.5 m off, so at 0.263 his feet are below the picture.
//   The camera level (lookUp 0: the rise lifts the view, not a tilt, so posts stay upright as painted) and 0.22
//   puts his feet 0.92 of the way down a wide window; the first frame then holds the roof and its drips across the
//   top, and of the floor the painter never saw (the bake's fill) 4% of the height where it held 26%. Where the
//   arm is shortened the engine gives the rise up to keep his feet in (engine.js, fitRise).
const FOUND = {
  // (the hall as a scene: how the air takes a figure with distance there. No tone: he goes toward the painting's own
  // colour behind him. First the bake's numbers (near 14.5, far 124.3, most 1), which were thin because the bake's
  // surfaces carried the painting's haze already: far down the hall he was the same near-black as at its start
  // (0.14 on the screen at 35 m, in fog of 0.42), a black paper cut-out pasted on the haze, where the painting's own
  // darks lift with distance. Measured on the painting, the darkest tenth of each floor row against that row's
  // distance from the painter's eye: 0.03 at 8 m, 0.07 at 12 m, 0.15 at 17 m, 0.21 at 24 m, 0.26 at 35 m, 0.33 at
  // 48 m, 0.37 from 80 m on, toward the haze's 0.53. These numbers are that curve.)
  hall: { mist: { near: 10, far: 20, most: 0.7 } },
  // (the baked hall: since 2026-12-09 evening `hall` is the scene in its new form, a painting seen from its painter's
  // eye, and the bake lives on as hall_bake for the tests and for comparing)
  hall_bake: {
    camera: { pitch: 0, dist: 6.5, lookUp: 0, fov: 46.7, rise: 0.22 },
    // (the mist: the hall's own file says one since its v2 bake, so this is only what the engine falls back on. Its
    // low cloud as measured on the bake of 2026-12-09 17:02 (the places session's round 8: the banks painted to the
    // painting's own values). The sculpted banks stand before the thrones and cover them to 4.4 to 5.1 m, and the
    // low cloud is laid on the thrones' own points behind them, so under the crests it must change nothing: its
    // tones are what the bank reads beside the thrones, by height (0.50 from the floor to 1 m, 0.53 at 2 m, 0.60 at
    // 3 m, 0.67 at 3.9 m, 0.70 at 4.4 m). A fit whose tones are paler than the bank shows the thrones through it as
    // pale blocks ("pale ghosts", round 5; the 16:01 bake's tones on this bank are 0.04 to 0.07 too pale below
    // 3 m). Above the crests it is what takes the thrones into the bank: whole to 4.4 m at the thrones and thinning
    // out by 7.5 m, raggedly, where the bank's crest in front of them was a cut line ("the pillars stop dead on
    // it"). On the floor as before: whole at floor level, coming in from z -11 to the walk's end. Laid over the
    // air. THE TONES ARE A BAKE'S: a bank painted darker or paler needs them measured again (16:01: tone
    // [0.803, 0.684, 0.556] over deep [0.66, 0.568, 0.459] from 0 to 5.5 m).
    // No `high`: the hall's far ceiling is the painting's hazy mass over the opening, and the air belongs on it)
    mist: {
      near: 14.5, far: 124.3, most: 1, tone: [0.89, 0.757, 0.62],
      low: {
        top: 3.3, bottom: 0.2, ragged: 1.0, most: 0.95, tone: [0.815, 0.693, 0.564], clear: [4, 16],
        beyond: { from: [0, -11], to: [0, -24.3], wide: 10.5 },
        rise: { from: [0, -24.6], to: [0, -28.2], by: 4.2, ragged: 1.6 },
        deep: { tone: [0.568, 0.491, 0.395], top: 5.0, bottom: 0.5 },
      },
    },
  },
};
/** A place's json with what FOUND holds for it laid under (the json's own keys win), and which keys came from FOUND. */
export function withFound(name, info = {}) {
  const f = FOUND[name] || {};
  const from = Object.keys(f).filter((k) => info[k] === undefined);
  return { own: { ...f, ...info }, from };
}

/** A painted place's own light, air and figure, from its json (the head of this file says which keys). */
function paintOf(info, spawn = {}, scene = false) {
  let light = null; // the way to the brightness (unit), or null: from above
  const l = info.light;
  const o = info.hints?.light?.opening;
  if (l && fin(l.x) && fin(l.y) && fin(l.z) && Math.hypot(l.x, l.y, l.z) > 1e-6) light = new THREE.Vector3(l.x, l.y, l.z).normalize();
  else if (o && Array.isArray(o.x) && Array.isArray(o.y) && fin(o.z)) {
    const to = new THREE.Vector3((o.x[0] + o.x[1]) / 2 - (spawn.x ?? 0), (o.y[0] + o.y[1]) / 2 - (spawn.y ?? 0), o.z - (spawn.z ?? 0));
    if (to.length() > 1e-6) light = to.normalize();
  }
  const m = info.mist || {};
  // (a tone: "#e3c19f", or three numbers 0..1; sRGB, as the picture uses it)
  const toneOf = (v) => {
    const hex = hexOf(v);
    return Array.isArray(v) && v.length === 3 && v.every((c) => fin(c) && c >= 0 && c <= 1) ? [...v]
      : hex === null ? null : [((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255];
  };
  const tone = toneOf(m.tone);
  const unit = (v) => (fin(v) ? Math.min(1, Math.max(0, v)) : undefined);
  // the place's own low cloud (the head of this file): only what is sound, each part on its own
  const pair = (v) => (Array.isArray(v) && v.length === 2 && v.every(fin) ? [...v] : null);
  const seg = (s) => (s && pair(s.from) && pair(s.to) && Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]) > 1e-3 ? [...s.from, ...s.to] : null);
  const lw = m.low && typeof m.low === 'object' ? m.low : null;
  let low = null;
  if (lw && fin(lw.top) && fin(lw.bottom) && lw.top > lw.bottom) {
    const clear = pair(lw.clear);
    const rise = seg(lw.rise);
    low = {
      top: lw.top,
      bottom: lw.bottom,
      ragged: fin(lw.ragged) && lw.ragged > 0 ? lw.ragged : 0,
      most: unit(lw.most) ?? 1,
      tone: toneOf(lw.tone),
      clear: clear && clear[1] > clear[0] ? clear : null,
      beyond: seg(lw.beyond),
      wide: seg(lw.beyond) && fin(lw.beyond.wide) && lw.beyond.wide > 0 ? lw.beyond.wide : null,
      rise: rise && fin(lw.rise.by) ? { seg: rise, by: lw.rise.by, ragged: fin(lw.rise.ragged) && lw.rise.ragged > 0 ? lw.rise.ragged : 0 } : null,
      // (thinner underneath: [the height it is down to `keep` of itself, the height it is whole from, keep])
      foot: lw.foot && fin(lw.foot.from) && fin(lw.foot.to) && lw.foot.from > lw.foot.to && fin(lw.foot.keep) ? [lw.foot.to, lw.foot.from, unit(lw.foot.keep)] : null,
      // (darker in its depth: { its tone down there, the height its own tone holds from, the height that one holds to })
      deep: lw.deep && toneOf(lw.deep.tone) && fin(lw.deep.top) && fin(lw.deep.bottom) && lw.deep.top > lw.deep.bottom
        ? { tone: toneOf(lw.deep.tone), top: lw.deep.top, bottom: lw.deep.bottom } : null,
    };
  }
  const cc = info.cloud && typeof info.cloud === 'object' ? info.cloud : null;
  const cclear = cc ? pair(cc.clear) : null;
  return {
    light,
    mist: {
      near: fin(m.near) ? m.near : fin(info.hints?.haze?.start) ? info.hints.haze.start : 6,
      far: fin(m.far) && m.far > 0 ? m.far : 60,
      // (a scene's painting has its own air: its file's mist is laid on the figures only, and none where it is silent)
      most: unit(m.most) ?? (scene ? (info.mist ? 0.4 : 0) : 0.4),
      tone,
      high: pair(m.high) && m.high[1] > m.high[0] ? pair(m.high) : null,
      low,
    },
    // (left undefined where the file does not say: the look has its own, wash.js FIG)
    shade: fin(info.figure?.shade) ? Math.min(1, Math.max(0.02, info.figure.shade)) : undefined,
    flat: unit(info.figure?.flat),
    under: fin(info.figure?.under) ? Math.min(1.5, Math.max(0, info.figure.under)) : undefined,
    // the place's own sculpted cloud (a material named cloud): how near the eye it is gone and whole from, and how
    // soft its outline is; each on its own, the look's where the file is silent
    cloud: cc ? { clear: cclear && cclear[0] >= 0 && cclear[1] > cclear[0] ? cclear : undefined, edge: unit(cc.edge) } : undefined,
  };
}

/** "#b23a2c", "b23a2c", "0xb23a2c" or a number: the colour as a number, or null. */
function hexOf(v) {
  if (typeof v === 'number' && Number.isFinite(v)) return v & 0xffffff;
  if (typeof v !== 'string') return null;
  const m = /^(?:#|0x)?([0-9a-f]{6})$/i.exec(v.trim());
  return m ? parseInt(m[1], 16) : null;
}

export default function makePlace(E, name, file = {}) {
  // (what the file says, with what was found for this place laid under it)
  const { own: info, from } = withFound(name, file);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd9ccb0);
  const sp = { ...(info.spawn || {}), ...(pointOf(info.spawn) && !Number.isFinite(+info.spawn?.x) ? pointOf(info.spawn) : {}) };
  const num = (v, d = 0) => (Number.isFinite(+v) ? +v : d);
  const marks = marksOf(info);
  const shot = shotOf(info);
  const exits = exitsOf(info, shot ? pixelOf(shot) : null);
  const ch = {
    name,
    place: true,
    info: file, // (the file as it is)
    own: info, // (the file with what FOUND holds for this place laid under it)
    found: from, // (which keys came from FOUND: empty once the file says them all)
    scene,
    nav: null,
    blocks: [],
    walkMesh: null,
    water: [],
    spawn: { x: num(sp.x), z: num(sp.z), facing: num(sp.facing), ...(sp.y != null ? { y: num(sp.y) } : {}) },
    light: null,
    // a scene (BUILD.md, "A scene as a shot"): its shot, or null for a place walked with the follow camera; and what
    // every place may name: spots, ways out, lamps
    shot: shot && (shot.painting || info.shot?.painting === undefined) ? shot : null,
    solid: [], // (its hide* and shadow* meshes: drawn into depth only)
    // (how deep every foot stands in mist that lies on the ground, metres; 0: none. `mist_feet.sink_m`, or a `live`
    // mist's own `sink_m`)
    sink: Math.min(0.6, [info.mist_feet?.sink_m, ...(Array.isArray(info.live) ? info.live.map((l) => l?.sink_m) : [])].find((v) => fin(v) && v > 0) ?? 0),
    marks,
    exits,
    exitAt: (pos) => exits.find((e) => e.has(pos)) ?? null,
    lights: lightsOf(info),
    // (how far its lamps are lit in the painting as it stands, 0..1; null: the file does not say)
    lamps: fin(info.lamps) ? Math.min(1, Math.max(0, info.lamps)) : null,
    checks: checksOf(info, marks),
    live: liveOf(info, shot),
    tones: tonesOf(info),
    tone: [info.tone, info.tones?.default].find((v) => typeof v === 'string') ?? null, // (the hour it opens in, by name)
    /** Where a point of the world shows in the scene's painting: [px, py, metres ahead of the eye], or null (no shot). */
    toPixel: shot ? pixelOf(shot) : () => null,
  };
  const glb = placeFiles(name).glb; // (a place's model is the one of its own name: a `glb` key in its file is a note)
  const sign = typeof info.sign === 'string' && info.sign.trim() ? info.sign.trim() : null;
  const accent = hexOf(info.accent);
  // how the camera rests here: only what the file names, each kept inside what the camera allows
  const c = info.camera && typeof info.camera === 'object' ? info.camera : {};
  const rest = {};
  if (Number.isFinite(c.pitch)) rest.restPitch = Math.min(E.cam.maxPitch, Math.max(E.cam.minPitch, c.pitch));
  if (Number.isFinite(c.dist)) rest.dist = Math.min(E.cam.maxDist, Math.max(E.cam.minDist, c.dist));
  if (Number.isFinite(c.lookUp)) rest.lookUp = Math.min(4, Math.max(-1, c.lookUp));
  ch.camera = Object.keys(rest).length ? rest : null;
  // and its lens: the angle up a wide window, and how far the picture is raised (a share of its height)
  const lens = {};
  if (Number.isFinite(c.fov)) lens.fov = Math.min(70, Math.max(25, c.fov));
  if (Number.isFinite(c.rise)) lens.rise = Math.min(0.3, Math.max(-0.3, c.rise));
  ch.lens = Object.keys(lens).length ? lens : null;
  let before = null;

  ch.load = () => (ch.shot?.painting ? readScene(E, ch, glb) : readPlace(E, ch, glb));
  ch.enter = () => {
    E.ui.banner(sign);
    if (accent !== null) E.look?.setAccent?.(accent);
    if (ch.camera && !ch.shot) {
      before = Object.fromEntries(Object.keys(rest).map((k) => [k, E.cam[k]]));
      Object.assign(E.cam, rest);
      if ('restPitch' in rest) E.cam.pitch = rest.restPitch;
      E.cam.snap(E.hero, ch.blocks);
    }
    if (ch.lens && !ch.shot) E.lens(ch.lens);
  };
  ch.update = () => {};
  ch.leave = () => {
    E.ui.banner(null);
    if (accent !== null) E.look?.setAccent?.(null); // (back to the look's own)
    if (before) Object.assign(E.cam, before), (before = null);
    if (ch.lens && !ch.shot) E.lens(null);
  };
  return ch;
}
