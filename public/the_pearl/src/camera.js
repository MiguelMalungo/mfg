/*
 * The follow camera: a spring arm behind and above the hero, eased like a film camera.
 *
 *   yaw     which side of the hero the camera stands on: its offset from the hero is (sin yaw, ·, cos yaw), so
 *           yaw = facing + PI stands behind a hero facing `facing` (three.js: a model faces +Z at rotation 0)
 *   pitch   how high it stands, as an angle above the hero's shoulder (radians)
 *   dist    the arm's length wanted (zoom); `arm` is the length it has, shortened where a `block*` mesh is in the way
 *
 * It never passes through meshes named block* (the place gives them as `blocks`): three rays are cast from the
 * shoulder to where the camera wants to be (the middle and a little to each side), and the arm stops short of the
 * nearest hit (rays.js answers them from a tree of the blocks' triangles: three's own raycast, asked six to
 * twenty-one times a frame, was most of what a place of few large meshes cost). It shortens at once and lengthens again slowly. When the arm would be short (a wall right behind the
 * hero), the camera rises over him instead: it looks for the least extra pitch (up to 1.3 rad, about 75 degrees) that
 * gives the arm room again, and eases up to it (and back down once there is room). Only if even that is too short does
 * the engine hide the hero rather than let the camera into him. When the hero moves and the player has not turned the
 * camera for 1.5 s, the camera drifts round behind the way the hero is going, so keys alone are enough to play.
 */
import * as THREE from 'three/webgpu';
import { raysFor } from './rays.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function makeFollowCam(camera, opts = {}) {
  const c = {
    yaw: Math.PI,
    pitch: 0.3,
    dist: opts.dist ?? 3.8,
    minDist: 1.8,
    maxDist: 9,
    minPitch: -0.25,
    maxPitch: 1.2,
    restPitch: 0.3,
    arm: opts.dist ?? 3.8,
    // height of the point the arm hangs from, above the hero's feet. The engine sets it from the figure itself:
    // 0.85 of his height (engine.js, AIM), so 0.94 m for the 1.1 m mannequin and about 1.15 m for a 1.35 m prince
    shoulder: opts.shoulder ?? 0.95,
    lookUp: 0.12, // look a little above the shoulder: the hero sits a little below the middle of the picture
    pad: 0.3, // the camera stops this far short of a wall
    drift: true,
    driftAfter: 1.5,
    target: new THREE.Vector3(),
    hit: false,
    lift: 0, // extra pitch while rising over the hero (a wall behind him), radians
    maxLiftPitch: 1.3,
  };
  const dir = new THREE.Vector3();
  const origin = new THREE.Vector3();
  const side = new THREE.Vector3();
  const look = new THREE.Vector3();

  const offsetDir = (out, pitch = c.pitch + c.lift) => out.set(Math.sin(c.yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(c.yaw) * Math.cos(pitch));

  /** How long the arm can be at `pitch` (default: as it stands) before it meets a block, less the pad. */
  function armFree(blocks, want, pitch) {
    if (!blocks?.length) return want;
    offsetDir(dir, pitch);
    side.set(Math.cos(c.yaw), 0, -Math.sin(c.yaw)); // the camera's right
    let free = want;
    const rays = raysFor(blocks);
    for (const s of [0, -0.22, 0.22]) {
      origin.copy(c.target).addScaledVector(side, s * 0.5);
      const hit = rays.hit(origin, dir, want + c.pad);
      if (hit < Infinity) free = Math.min(free, hit - c.pad);
    }
    return Math.max(0.12, free);
  }

  /** The extra pitch wanted: 0 when the arm has room at the player's pitch, else the least rise that gives it room. */
  function liftWanted(blocks) {
    const need = Math.min(c.dist, 1.6);
    const free0 = armFree(blocks, c.dist, c.pitch);
    c.hit = free0 < c.dist - 1e-3; // (blocked at the player's own pitch)
    if (free0 >= need || c.pitch >= c.maxLiftPitch) return 0;
    let best = 0;
    let bestArm = free0;
    for (let k = 1; k <= 6; k++) {
      const p = c.pitch + ((c.maxLiftPitch - c.pitch) * k) / 6;
      const f = armFree(blocks, c.dist, p);
      if (f >= need * 0.9) return p - c.pitch;
      if (f > bestArm + 0.05) (bestArm = f), (best = p - c.pitch);
    }
    return best;
  }

  /** Puts the camera at once where it should be (arriving, teleports). */
  c.snap = (hero, blocks) => {
    c.target.set(hero.pos.x, hero.pos.y + c.shoulder, hero.pos.z);
    c.lift = liftWanted(blocks);
    c.arm = armFree(blocks, c.dist);
    place();
  };

  /** dt: seconds; hero: { pos, vel, speed }; look: { yaw, pitch } by hand; zoom: factor change; t: game time. */
  c.update = (dt, hero, blocks, turn, zoom, t, lastLook) => {
    // by hand
    c.yaw = wrap(c.yaw + turn.yaw);
    c.pitch = Math.min(c.maxPitch, Math.max(c.minPitch, c.pitch + turn.pitch));
    if (zoom) c.dist = Math.min(c.maxDist, Math.max(c.minDist, c.dist * Math.exp(zoom)));

    // follow the shoulder: quick across, slower up and down (steps should not jolt the picture)
    const kx = 1 - Math.exp(-dt * 12);
    const ky = 1 - Math.exp(-dt * 7);
    c.target.x += (hero.pos.x - c.target.x) * kx;
    c.target.z += (hero.pos.z - c.target.z) * kx;
    c.target.y += (hero.pos.y + c.shoulder - c.target.y) * ky;

    // drift round behind the way of travel, when the hands have left the camera alone
    if (c.drift && t - lastLook > c.driftAfter && hero.speed > 0.4) {
      const travel = Math.atan2(hero.vel.x, hero.vel.z);
      const diff = wrap(travel + Math.PI - c.yaw);
      // (running straight at the camera does not swing it round: only a way that is not toward it)
      if (Math.abs(diff) < 2.5) {
        const rate = 1.6 * Math.min(1, hero.speed / 3) * (1 - Math.exp(-Math.abs(diff) * 2));
        c.yaw = wrap(c.yaw + diff * (1 - Math.exp(-dt * rate)));
      }
      c.pitch += (c.restPitch - c.pitch) * (1 - Math.exp(-dt * 0.6));
    }

    // rise over the hero when the arm has no room behind him (quickly up, slowly down)
    const lw = liftWanted(blocks);
    c.lift += (lw - c.lift) * (1 - Math.exp(-dt * (lw > c.lift ? 8 : 2.5)));
    // the arm: shortened at once where something is in the way, let out again slowly
    const free = armFree(blocks, c.dist);
    if (free < c.arm) c.arm += (free - c.arm) * (1 - Math.exp(-dt * 30));
    else c.arm += (free - c.arm) * (1 - Math.exp(-dt * 2.5));
    if (free < c.arm) c.arm = free; // (never inside the wall, even for a frame)
    place();
  };

  function place() {
    offsetDir(dir);
    camera.position.copy(c.target).addScaledVector(dir, c.arm);
    look.copy(c.target);
    look.y += c.lookUp;
    camera.lookAt(look);
    camera.updateMatrixWorld();
  }

  return c;
}

/*
 * The camera of a scene (BUILD.md, "A scene as a shot"): it stands at the painter's eye and never moves. What moves is
 * the frame, a window on the painter's whole picture: it has the shape of the screen, it slides after the hero, and it
 * closes in a little when he is far. Because the eye stays where the painter stood, the painting behind everything
 * and the solid things drawn over it keep meeting, whatever the window shows.
 *
 * Everything is counted in the painting's own pixels (x from the left, y from the top): `focal` is the lens's focal
 * length and `principal` the pixel its axis passes through, so a point X to the right, Y up and D ahead of the eye
 * shows at [px + focal X / D, py - focal Y / D].
 *
 *   set(shot)                 takes the eye: { size: [W, H], eye, target (Vector3), focal, principal: [px, py], window }
 *   update(dt, hero, turn, aspect, t, lastLook)
 *                             the window for this frame (eased), and the camera's projection from it
 *   snap(hero, aspect)        the same at once (arriving, a new shape of screen)
 *   off()                     gives the camera back to whoever had it
 *   toPixel(x, y, z)          where a point of the world shows in the painting: [px, py, metres ahead]
 *   hold([figures])           figures the window keeps wholly in frame with him (Object3Ds on their feet, or {x, y, z, h}); null lets go
 *   inFrame(x, y, z)          whether that point shows inside the painting (a margin at its sides; true with no window)
 *   win                       the window in force: { x, y, w, h } (its top left corner, its size)
 *   lean([px, py], k, close)  a moment's own framing: the frame's middle leans `k` (0..1) of the way from where it
 *                             rests on him toward that pixel of the painting, and, with `close`, shows that share
 *                             of the painting's height (eased like everything else); lean(null) lets go. A new
 *                             scene starts with none.
 *   lean(at, k, close, { free: true })  the same, and while it is on he need not win: the frame may leave him (a
 *                             moment's glance while he is held still, the promise's on a phone, round 12d). Held
 *                             figures and the painting's edges still hold. Eased in and out (freeK), so when it is let
 *                             go with him outside the frame, the frame comes back to him eased, never a snap.
 *   band(share)               a moment's band, for a tall screen (the lead's ruling, 2026-12-09): where a moment needs
 *                             two things seen together that a tall slice cannot hold, the window shows `share` (0.2
 *                             to 0.5) of the painting's width, across the middle of the screen, with plain paper above
 *                             (the words) and below (the gold line, the hand's controls); band(null) lets go. Only on a
 *                             screen narrower than the band would be: on a wide one it does nothing. Eased in and out;
 *                             the window and the band never leave the painting's sides. A new scene starts with none.
 *   rise(k)                   the rise (the game's last picture, E.rise): the frame climbs `k` (0..1) of RISE of
 *                             its own height, past the painting's top if it must (the picture lays light there);
 *                             not eased here: the engine moves it. A new scene starts with none.
 *   bandK                     how far the band is in (0..1); the window carries it as `win.band` for the picture,
 *                             which lays paper where the window runs past the painting's top and foot
 *   bandRect                  where the band lies on the screen, in CSS pixels: { top, bottom } (null with none);
 *                             also on the page as body.banded and the CSS variables --band-top and --band-bottom
 *   yaw                       what the hero's movement takes for the camera's yaw: forward on the keys is the way
 *                             the painter looked, along the ground; right is the picture's right
 *
 * Window, by its numbers (shot.window, each optional): `close` the least share of the painting's height the frame
 * may show; `tall` it closes in until he stands this share of the frame's height (or `close` is reached); `slide` how
 * far the player's own look slides the frame, as a share of its width; `foot` how far a tall frame may run past the
 * painting's foot, a share of the painting's height. FEET: where his feet rest down the frame once
 * it is shorter than the painting; LEAD: how far ahead of him it looks along his way, in seconds of his own speed.
 */
// `foot` (2026-12-09 night): a TALL frame may run this share of the painting's height past the painting's foot, so
// that his feet, near the painting's lower edge, clear the hand's controls at the bottom of a phone (at the hall's
// start, 390 x 844, his feet were 0.91 down the frame, under the jump button). The picture carries the painting's
// foot on down there, softer and darker (picture.js, buildShot). None of it in a wide frame: it comes in as the frame
// gets taller than it is wide, whole from 0.65 wide to its height. And only as much of it as his feet need to stand
// FOOT_FEET of the way down the frame: on the harbour's shore, which lies along the painting's very foot, a flat 0.12
// left them 0.85 down it; now 0.80 there and at the hall's start, with 0.17 and 0.11 of the painting's height shown
// below it; `foot` is the most there may be.
const SHOT = { close: 0.55, tall: 0.12, slide: 0.06, foot: 0.2 };
const FEET = 0.72;
const FOOT_FEET = 0.8;
const LEAD = 0.5;
// the band (band()): the least and most share of the painting's width it shows, the paper it keeps above it (the
// poem's cards) and below it (the gold line and the hand's controls: the stick's top is 202 px up), in CSS pixels,
// and how fast it eases in and out (1/e in 1/ease s)
// (the paper above shrinks on a short screen, 18 % of its height and at least 96 px: on the owner's 341 x 670 pane
// that is 121, so the painting keeps more of its height)
// (12-14, the lead's page for a phone: the upper paper holds only the top line (its gold words and the two round
// buttons, ending ~48 px down); the band lies straight under it; everything left goes below, where the poem's line sits
// under the band like the text under a picture in a book, and the stick and the two buttons at the foot's corners)
const BAND = { least: 0.2, most: 0.5, top: 56, topShare: 0, topLeast: 56, foot: 300, ease: 2.4 }; // (foot: the controls' ~214 px and two lines of the card)
// the rise (rise()): how far the frame climbs, as a share of its own height
const RISE = 0.45;
export function makeShotCam(camera) {
  const s = {
    on: false,
    W: 1456, H: 816, focal: 950, px: 728, py: 408,
    eye: new THREE.Vector3(), fwd: new THREE.Vector3(0, 0, -1), right: new THREE.Vector3(1, 0, 0), up: new THREE.Vector3(0, 1, 0),
    close: SHOT.close, tall: SHOT.tall, slide: SHOT.slide, foot: SHOT.foot, cut: [0, 0],
    under: 0, // how far past the painting's foot the frame may run now, in its pixels (a tall frame)
    win: { x: 0, y: 0, w: 1456, h: 816 },
    zoom: 1, // the window's share of the widest window this screen's shape allows
    yaw: Math.PI,
    look: { x: 0, y: 0 }, // the player's own slide, in shares of the window
    bandK: 0, // how far a moment's band is in (band())
    bandRect: null, // where it lies on the screen, CSS pixels
  };
  const v = new THREE.Vector3();
  let kept = null; // what the camera was before (its own way of making a projection)
  let cx = 0, cy = 0; // the window's middle
  let leanTo = null; // a moment's own framing (lean()): { x, y, k, close, free }
  let freeWant = 0; // (a lean's free: he need not win while it is on; s.freeK eases to it)
  s.freeK = 0;
  s.looked = false; // the player has looked round by hand (once, for the hint)
  s.looking = false; // the frame is off him by the player's hand now
  // the player's look (2026-12-15): the frame slides over the whole painting by hand. cx, cy: where the hand has put its middle
  // (painting pixels); k: how much of the frame's place is the hand's (1 while looking, easing to 0 on the way back to him);
  // kz: the same for zoom; zt: the zoom wanted (a share of the widest frame); t: when the hand last moved; rate: the way back
  const lk = { on: false, cx: 0, cy: 0, k: 0, kz: 0, zt: 1, t: -1e9, rate: 6 };
  let lkFree = 0;
  let bandAsk = null; // a moment's band (band()): the share of the painting's width it asks for
  let bandOn = false; // (what the page was last told)
  let riseK = 0; // the rise (rise()): how far the frame has climbed, 0..1

  s.rise = (k) => {
    riseK = Number.isFinite(k) ? Math.min(1, Math.max(0, k)) : 0;
    return riseK;
  };

  s.lean = (pt, k = 1, close = null, opts = null) => {
    leanTo = Array.isArray(pt) && Number.isFinite(pt[0]) && Number.isFinite(pt[1])
      ? { x: pt[0], y: pt[1], k: Math.min(1, Math.max(0, Number.isFinite(k) ? k : 1)), close: Number.isFinite(close) ? Math.min(1, Math.max(0.15, close)) : null, free: !!opts?.free }
      : null;
    freeWant = leanTo?.free ? 1 : 0;
    return leanTo;
  };

  s.band = (share) => {
    bandAsk = Number.isFinite(share) ? Math.min(BAND.most, Math.max(BAND.least, share)) : null;
    return bandAsk;
  };
  /** The screen's height in CSS pixels (the canvas's, else the page's). */
  const screenH = () => {
    const c = typeof document !== 'undefined' ? document.querySelector('canvas') : null;
    return (c && c.clientHeight) || (typeof innerHeight !== 'undefined' ? innerHeight : 844);
  };
  /** Tells the page where the band lies (for the cards and the hand's controls), only when it changes much. */
  function tellPage(rect) {
    if (typeof document === 'undefined') return;
    const on = !!rect;
    const b = document.body;
    if (on) {
      b.style.setProperty('--band-top', `${Math.round(rect.top)}px`);
      b.style.setProperty('--band-bottom', `${Math.round(rect.bottom)}px`);
    }
    if (on !== bandOn) {
      b.classList.toggle('banded', on);
      if (!on) b.style.removeProperty('--band-top'), b.style.removeProperty('--band-bottom');
      bandOn = on;
    }
  }

  s.toPixel = (x, y, z) => {
    v.set(x, y, z).sub(s.eye);
    const d = v.dot(s.fwd);
    const k = s.focal / (Math.abs(d) < 1e-6 ? 1e-6 : d);
    return [s.px + v.dot(s.right) * k, s.py - v.dot(s.up) * k, d];
  };

  /** Whether a point of the world shows inside the painting (with a little margin at its sides), so he can be kept
   * within what the painting shows: near the eye the floor may run wider than the painting does (the hall, 12-10: he
   * walked off its right edge and the window, which never leaves the painting, could not follow). True while no
   * painting's window holds the view. */
  s.inFrame = (x, y, z) => {
    if (!s.on) return true;
    const [px, py, d] = s.toPixel(x, y, z);
    const m = 0.025 * s.W;
    // (at the foot, a few rows only: a near floor often runs to the painting's very foot, and all the court's work
    // stands there, rows 780..805 of 816; a margin as wide as the sides' shut him out of it once he had walked up
    // into the hall: play's bot, court#2, 12-10)
    return d > 0.3 && px >= m && px <= s.W - m && py <= s.H - s.cut[1] + (s.under || 0) - 0.005 * s.W; // (s.under: how far a tall frame runs past the foot now)
  };

  /** Whether a point of the world shows inside the window the player sees now (the slice or band on a phone), with a
   * margin of 2.5% of its width: for tests and proof. (The camera keeps him inside it every frame: place().) */
  s.inView = (x, y, z, margin = 0.025) => {
    if (!s.on) return true;
    const [px, py, d] = s.toPixel(x, y, z);
    const w = s.win, m = margin * w.w;
    const banded = s.bandK > 0.5 && s.win.bandRows; // (a band shows only its rows; paper above and below)
    const top = banded ? s.win.bandRows[0] * s.H : w.y, foot = banded ? s.win.bandRows[1] * s.H : w.y + w.h;
    return d > 0.3 && px >= w.x + m && px <= w.x + w.w - m && py >= top && py <= foot + (s.under || 0);
  };

  /** The camera's projection from the window in force. (Also what camera.updateProjectionMatrix does while a shot holds it.) */
  function project() {
    const n = camera.near;
    const w = s.win;
    const k = n / s.focal;
    camera.projectionMatrix.makePerspective((w.x - s.px) * k, (w.x + w.w - s.px) * k, (s.py - w.y) * k, (s.py - w.y - w.h) * k, n, camera.far, camera.coordinateSystem, camera.reversedDepth);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    // (for whoever reads them: the angle up the window and its shape)
    camera.aspect = w.w / w.h;
    camera.fov = (2 * Math.atan(w.h / 2 / s.focal) * 180) / Math.PI;
  }

  s.set = (shot) => {
    holdList = null; // (a new scene holds no one)
    heldB = null;
    holdBand = null;
    heroB = null;
    const num = (x, d) => (Number.isFinite(x) ? x : d);
    [s.W, s.H] = shot.size;
    s.focal = shot.focal;
    [s.px, s.py] = shot.principal;
    const win = shot.window || {};
    s.close = Math.min(1, Math.max(0.2, num(win.close, SHOT.close)));
    s.tall = Math.min(0.6, Math.max(0, num(win.tall, SHOT.tall)));
    s.slide = Math.min(0.3, Math.max(0, num(win.slide, SHOT.slide)));
    s.foot = Math.min(0.3, Math.max(0, num(win.foot, SHOT.foot)));
    // (a painting that came with black bars along its top and foot, as the bay's did: how many of its rows, at the top
    // and at the foot, no window and no band ever shows; the place's file says it, "shot": { "cut": [27, 29] })
    s.cut = [0, 1].map((i) => Math.min(0.1 * s.H, Math.max(0, num(shot.cut?.[i], 0))));
    s.eye.copy(shot.eye);
    camera.position.copy(shot.eye);
    camera.up.set(0, 1, 0);
    camera.lookAt(shot.target);
    camera.updateMatrixWorld();
    s.fwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
    s.right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    s.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    // forward on the keys: the way the painter looked, along the ground (looking straight down: the picture's up)
    const g = Math.hypot(s.fwd.x, s.fwd.z) > 0.05 ? s.fwd : s.up;
    s.yaw = Math.atan2(-g.x, -g.z);
    s.look.x = s.look.y = 0;
    leanTo = null;
    freeWant = 0;
    s.freeK = 0;
    lk.on = false; lk.k = lk.kz = 0; lkFree = 0; s.looking = false;
    bandAsk = null;
    s.bandK = 0;
    riseK = 0;
    if (!s.on) {
      kept = { fov: camera.fov, aspect: camera.aspect, own: Object.prototype.hasOwnProperty.call(camera, 'updateProjectionMatrix') ? camera.updateProjectionMatrix : null };
      if (camera.view?.enabled) camera.clearViewOffset();
      camera.updateProjectionMatrix = project;
      s.on = true;
    }
  };

  s.off = () => {
    if (!s.on) return;
    s.on = false;
    s.bandK = 0;
    s.bandRect = null;
    tellPage(null);
    if (kept.own) camera.updateProjectionMatrix = kept.own;
    else delete camera.updateProjectionMatrix;
    camera.fov = kept.fov;
    camera.aspect = kept.aspect;
    camera.updateProjectionMatrix();
    kept = null;
  };

  /** Lets the camera go for a while (a held view for pictures), and takes it back. */
  s.pause = () => {
    if (!s.on || !kept) return;
    if (kept.own) camera.updateProjectionMatrix = kept.own;
    else delete camera.updateProjectionMatrix;
  };
  s.resume = (shot) => {
    if (!s.on) return;
    camera.updateProjectionMatrix = project;
    camera.position.copy(s.eye);
    camera.up.set(0, 1, 0);
    camera.lookAt(shot.target);
    camera.updateMatrixWorld();
    project();
  };

  /** Figures the window must keep wholly in frame with him (the stair's guides, 12-10: closing in on the boy far down
   * the stair cut off the guide near the frame's foot). Each an Object3D standing on its feet (its world position) or
   * { x, y, z }, with its height `h` (or .userData.height, else 1.7 m); null or [] lets them go. */
  let holdList = null;
  let heldB = null;
  let heroB = null; // (his own box in the painting this frame: the window always holds it, place())
  let holdBand = null; // (a band the hold asks for on a tall screen, where no moment asks for one)
  s.hold = (list) => {
    holdList = list && list.length ? list : null;
    return !!holdList;
  };
  const hp = new THREE.Vector3();
  function heldBox(hero) {
    if (!holdList) return null;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const take = (p, h) => {
      const f = s.toPixel(p.x, p.y, p.z), t = s.toPixel(p.x, p.y + h, p.z);
      if (f[2] < 0.2 || t[2] < 0.2) return;
      const half = (f[1] - t[1]) * 0.25; // (his shoulders' half-width, near enough)
      x0 = Math.min(x0, f[0] - half); x1 = Math.max(x1, f[0] + half);
      y0 = Math.min(y0, t[1]); y1 = Math.max(y1, f[1]);
    };
    take(hero.pos, hero.height || 1.3);
    for (const o of holdList) {
      const obj = o?.isObject3D ? o : o?.obj?.isObject3D ? o.obj : null;
      if (obj) obj.getWorldPosition(hp);
      else if (o && Number.isFinite(o.x)) hp.set(o.x, o.y ?? 0, o.z);
      else continue;
      take(hp, o.h ?? obj?.userData?.height ?? 1.7);
    }
    if (!(x1 > x0)) return null;
    const pad = 0.05 * s.H;
    return { x0: x0 - pad, x1: x1 + pad, y0: y0 - pad, y1: y1 + pad };
  }

  /** The window wanted for him now: its zoom and its middle. */
  function wanted(hero, aspect) {
    const paint = s.W / s.H;
    const full = aspect >= paint ? { w: s.W, h: s.W / aspect } : { w: s.H * aspect, h: s.H };
    const feet = s.toPixel(hero.pos.x, hero.pos.y, hero.pos.z);
    const head = s.toPixel(hero.pos.x, hero.pos.y + (hero.height || 1.3), hero.pos.z);
    const ahead = feet[2] > 0.2 && head[2] > 0.2;
    const zMin = Math.min(1, (s.close * s.H) / full.h);
    let z = 1;
    if (ahead && s.tall > 0) z = Math.max(zMin, Math.min(1, (feet[1] - head[1]) / (s.tall * full.h)));
    // (a moment's own framing may ask for its own share of the painting's height)
    if (leanTo?.close) z += (Math.min(1, (leanTo.close * s.H) / full.h) - z) * leanTo.k;
    // (and never so close that a held figure leaves the frame)
    heldB = heldBox(hero);
    if (heldB) z = Math.max(z, Math.min(1, Math.max((heldB.x1 - heldB.x0) / full.w, (heldB.y1 - heldB.y0) / full.h)));
    // (where even the whole slice cannot hold them all, as on a phone: a band wide enough, up to the band's most; past
    // that the held figures give way, never he: heroB, place())
    holdBand = heldB && aspect < 1 && heldB.x1 - heldB.x0 > full.w ? Math.min(BAND.most, (heldB.x1 - heldB.x0) / s.W) : null;
    heroB = ahead ? { x0: Math.min(feet[0], head[0]), x1: Math.max(feet[0], head[0]), y0: head[1], y1: feet[1] } : null;
    // (a tall frame past the painting's foot: as far as his feet need, and no farther than `foot`)
    const most = s.foot * s.H * Math.min(1, Math.max(0, (1 - aspect) / 0.35));
    s.under = ahead ? Math.max(0, Math.min(most, feet[1] + (1 - FOOT_FEET) * full.h * z - s.H)) : 0;
    return { full, feet, ahead, z };
  }
  function place(full, x, y, z) {
    z = Math.min(z, (s.H - s.cut[0] - s.cut[1]) / full.h); // (no higher than the painting without its black bars: s.cut)
    const w = full.w * z, h = full.h * z;
    const bx = x, by = y; // (the middle asked for, before the slice's own holds: a band holds them at its own width)
    // (held figures: the middle moves as little as it must to hold them all)
    if (heldB) {
      x = Math.min(heldB.x0 + w / 2, Math.max(heldB.x1 - w / 2, x));
      y = Math.min(heldB.y0 + h / 2, Math.max(heldB.y1 - h / 2, y));
    }
    // (and he, always, wins over any hold or lean: his whole figure inside what is seen, with a margin; the lead's rule,
    // 12-10, after he walked off a phone's slice on the stair while it held a guide)
    if (heroB) {
      const mx = Math.min(0.08 * w, Math.max(0, (w - (heroB.x1 - heroB.x0)) / 2 - 1));
      const my = Math.min(0.05 * h, Math.max(0, (h - (heroB.y1 - heroB.y0)) / 2 - 1));
      const hx = Math.max(heroB.x1 + mx - w / 2, Math.min(heroB.x0 - mx + w / 2, x));
      const hy = Math.max(heroB.y1 + my - h / 2, Math.min(heroB.y0 - my + h / 2, y));
      // (a free lean lets him go, eased: freeK 0 is the rule as it always was)
      const fk = Math.max(s.freeK, lkFree);
      x = fk > 0 ? hx + (x - hx) * fk : hx;
      y = fk > 0 ? hy + (y - hy) * fk : hy;
    }
    // (inside the painting, always: there is nothing beyond its edge; but a tall frame may run a little past its foot)
    const mx = Math.min(s.W - w / 2, Math.max(w / 2, x));
    const my = Math.min(s.H - s.cut[1] + s.under - h / 2, Math.max(s.cut[0] + h / 2, y));
    s.win.x = mx - w / 2;
    s.win.y = my - h / 2;
    s.win.w = w;
    s.win.h = h;
    cx = mx;
    cy = my;
    bandIn(full, bx, by);
    // (for the picture: the paper comes in at once as the band starts, not a grey half-way; and the rows the band
    // holds, in shares of the painting's height, outside which it lays paper)
    // (coming in, the paper is whole by a quarter of the way; going out it stays whole until the window is all but back:
    // let go early, the rows past the painting's top and foot showed the foot's row drawn out, a squashed smear: bay r2)
    s.win.band = bandWant ? Math.min(1, s.bandK * 4) : s.bandK > 0.02 ? 1 : 0;
    s.win.bandRows = bandRows;
    // (the rise: the frame climbs, past the painting's top if it must: the picture has laid light there by then.
    // The window's own middle is left where it was, so that letting the rise go gives the frame back)
    // (a held figure's feet stay in through the rise too)
    if (riseK > 0) s.win.y -= Math.min(riseK * RISE * s.win.h, heldB ? Math.max(0, s.win.y + s.win.h - heldB.y1) : Infinity);
    project();
  }
  /** The band wanted on this screen (bandFor), as a window: or null where the window already shows that much. */
  function bandFor(full, x, y) {
    const ask = bandAsk ?? holdBand;
    if (ask === null) return null;
    const aspect = full.w / full.h;
    const Hs = screenH(), Ws = Hs * aspect;
    const paperTop = Math.min(BAND.top, Math.max(BAND.topLeast, Math.round(BAND.topShare * Hs)));
    const avail = Math.max(80, Hs - paperTop - BAND.foot);
    // (the painting's whole height, where the room between the papers allows: wider than asked if need be, up to the
    // most; a band of only some of its rows would show the painting, not paper, above and below it)
    const H = s.H - s.cut[0] - s.cut[1]; // (without its black bars: s.cut)
    const bw = Math.min(BAND.most * s.W, Math.max(ask * s.W, (H * Ws) / avail));
    if (bw <= full.w * 1.02) return null; // (the window already shows that much of the painting's width)
    const scale = Ws / bw; // (CSS pixels a painting pixel)
    const rows = Math.min(H, avail / scale);
    const top = paperTop; // (straight under the top line; the rest of the room is the page's foot, for the words)
    // (12-14, the feast on a phone: the band's middle took the tall slice's, held to him at the slice's width, so a
    // band leaning to the king at x 730 stopped near 735 and cut him through his middle. The band now holds the held
    // figures and him at its own width: held ones where they fit, he always)
    if (heldB) {
      x = Math.min(heldB.x0 + bw / 2, Math.max(heldB.x1 - bw / 2, x));
      y = Math.min(heldB.y0 + rows / 2, Math.max(heldB.y1 - rows / 2, y));
    }
    if (heroB) {
      const m = Math.min(0.08 * bw, Math.max(0, (bw - (heroB.x1 - heroB.x0)) / 2 - 1));
      x = Math.max(heroB.x1 + m - bw / 2, Math.min(heroB.x0 - m + bw / 2, x));
      y = Math.max(heroB.y1 - rows / 2, Math.min(heroB.y0 + rows / 2, y));
    }
    const y0 = Math.min(s.H - s.cut[1] - rows, Math.max(s.cut[0], y - rows / 2));
    const x0 = Math.min(s.W - bw, Math.max(0, x - bw / 2));
    return { x: x0, y: y0 - top / scale, w: bw, h: bw / aspect, rows: [y0, y0 + rows], rect: { top, bottom: top + rows * scale } };
  }
  let bandWant = 0; // (0 or 1: the band asked for and wanted on this screen)
  function bandIn(full, x, y) {
    const b = bandFor(full, x, y);
    bandWant = b ? 1 : 0;
    if (!b) {
      if (s.bandK > 0 && lastBand) mixIn(lastBand, s.bandK); // (going out: toward the last band it had)
      else s.bandRect = null;
      if (s.bandK <= 0) (s.bandRect = null), tellPage(null);
      return;
    }
    lastBand = b;
    mixIn(b, s.bandK);
  }
  let lastBand = null;
  const bandRows = [0, 1];
  function mixIn(b, k) {
    bandRows[0] = b.rows[0] / s.H;
    bandRows[1] = b.rows[1] / s.H;
    if (k <= 0) return;
    const w0 = s.win.w, x0 = s.win.x, y0 = s.win.y;
    // (the window's shape is the screen's either way: easing its width, its height follows)
    s.win.w = w0 + (b.w - w0) * k;
    s.win.h = s.win.w * (b.h / b.w);
    s.win.x = x0 + (b.x - x0) * k;
    s.win.y = y0 + (b.y - y0) * k;
    s.bandRect = k > 0.5 ? b.rect : null;
    tellPage(s.bandRect);
  }
  const middle = (wt, z, hero) => {
    // him across the frame, a little ahead of him along his way; his feet FEET of the way down it
    let x = wt.feet[0], y = wt.feet[1];
    if (wt.ahead && hero.vel && hero.speed > 0.2) {
      const a = s.toPixel(hero.pos.x + hero.vel.x * LEAD, hero.pos.y, hero.pos.z + hero.vel.z * LEAD);
      if (a[2] > 0.2) x += Math.max(-0.15 * wt.full.w * z, Math.min(0.15 * wt.full.w * z, a[0] - wt.feet[0]));
    }
    const h = wt.full.h * z, w = wt.full.w * z;
    let mx = x + s.look.x * w, my = y - (FEET - 0.5) * h + s.look.y * h;
    if (leanTo) (mx += (leanTo.x - mx) * leanTo.k), (my += (leanTo.y - my) * leanTo.k);
    return [mx, my];
  };

  s.snap = (hero, aspect) => {
    if (!s.on) return;
    const wt = wanted(hero, aspect);
    s.zoom = wt.z;
    const [x, y] = wt.ahead ? middle(wt, s.zoom, hero) : [s.W / 2, s.H / 2];
    s.bandK = bandFor(wt.full, x, y) ? 1 : 0;
    s.freeK = freeWant;
    place(wt.full, x, y, s.zoom);
  };

  s.update = (dt, hero, turn, aspect, t = 0, lastLook = -1e9, ext = null) => {
    if (!s.on) return;
    // a moment's own framing, a band, a hold, the rise, or the engine's word (a story moment, a plate, busy): the look
    // is shut, and what it had eased back; the old small slide stays as it was
    const shut = !!(ext?.locked || leanTo || bandAsk !== null || holdList || bandWant || s.bandK > 0.02 || riseK > 0);
    // (the old small slide of the frame by the hand is gone: the look below replaces it, and while a moment holds the frame nothing moves it)
    s.look.x = s.look.y = 0;
    const wt = wanted(hero, aspect);
    // (it closes in slowly and slides a little faster: a film camera's hand, never a jump)
    s.zoom += (wt.z - s.zoom) * (1 - Math.exp(-dt * 1.3));
    if (Math.abs(s.zoom - wt.z) < 1e-4) s.zoom = wt.z;
    // (a band comes in and goes out at its own pace; bandWant is what the last frame found)
    s.bandK += (bandWant - s.bandK) * (1 - Math.exp(-dt * BAND.ease));
    if (Math.abs(s.bandK - bandWant) < 1e-3) s.bandK = bandWant;
    // (a free lean's letting go: eased both ways, about 1.5 s to all but whole)
    s.freeK += (freeWant - s.freeK) * (1 - Math.exp(-dt * 2.5));
    if (Math.abs(s.freeK - freeWant) < 1e-3) s.freeK = freeWant;

    // the player's look: the frame follows the hand over the whole painting, one to one
    const px = shut ? 0 : ext?.px || 0, py = shut ? 0 : ext?.py || 0, zin = shut ? 0 : ext?.zoom || 0;
    const input = Math.abs(px) + Math.abs(py) + Math.abs(zin) > 1e-6;
    const recent = t - lk.t < 0.3;
    if (lk.on) {
      // (he walks or acts: the frame comes back to him in 0.7 s; untouched for 5 s: over 1.5 s. A hand that is still moving
      // while he walks keeps it, only so far as he stays wholly in frame)
      if (shut || ext?.acted || (ext?.moving && !recent)) (lk.on = false), (lk.rate = 6);
      else if (t - lk.t > 5) (lk.on = false), (lk.rate = 3.2);
    }
    const full = wt.full;
    const zLo = Math.min(1, (0.5 * s.H) / full.h); // (pinch and wheel go down to half the painting's height)
    const zlow = Math.min(zLo, s.zoom);
    if (input && !shut) {
      if (!lk.on) {
        lk.on = true;
        s.looked = true;
        lk.cx = cx;
        lk.cy = cy;
        lk.k = 1;
        // (where the frame shows nearly the whole painting, the first look closes it in to 0.62 of its height, room to look)
        // (and on a wide, low screen, a phone on its side, where it shows the painting's whole width but not its height)
        const whole = s.zoom * full.h > 0.85 * s.H || s.zoom * full.w > 0.85 * s.W;
        lk.zt = (px || py) && whole ? Math.min(1, Math.max(zlow, Math.min((0.62 * s.H) / full.h, (0.7 * s.W) / full.w))) : s.zoom;
      }
      lk.t = t;
      if (px || py) {
        const sc = s.win.w / Math.max(1, ext?.screenW || (typeof innerWidth !== 'undefined' ? innerWidth : s.win.w));
        lk.cx += px * sc;
        lk.cy -= py * sc;
      }
      if (zin) lk.zt = Math.min(1, Math.max(zlow, lk.zt * Math.exp(zin * 0.9)));
    }
    if (lk.on) lk.kz += (1 - lk.kz) * (1 - Math.exp(-dt * 6));
    else {
      const e = Math.exp(-dt * lk.rate);
      lk.k *= e;
      lk.kz *= e;
      if (lk.k < 0.01) lk.k = 0;
      if (lk.kz < 0.01) lk.kz = 0;
    }
    s.looking = lk.k > 0.02;
    const zUse = lk.kz > 0 ? s.zoom + (lk.zt - s.zoom) * lk.kz : s.zoom;
    // (he may leave the frame while looking; walking and dragging at once, he stays in it)
    lkFree = lk.k > 0 && !(ext?.moving && recent) ? lk.k : 0;

    let x = cx, y = cy;
    if (wt.ahead) {
      const [mx, my] = middle(wt, s.zoom, hero);
      const k = 1 - Math.exp(-dt * 3.2);
      x += (mx - x) * k;
      y += (my - y) * k;
    }
    if (lk.k > 0) {
      x += (lk.cx - x) * lk.k;
      y += (lk.cy - y) * lk.k;
    }
    place(wt.full, x, y, zUse);
    // (what the painting's edges and he allowed is where the hand's frame is now: no winding up past an edge)
    if (lk.on) (lk.cx = cx), (lk.cy = cy);
  };
  return s;
}
