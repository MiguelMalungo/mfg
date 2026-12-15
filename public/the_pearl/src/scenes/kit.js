/*
 * What the five special moments share (README.md in this folder says how a chapter calls them).
 *
 * A moment runs inside whatever chapter is current. Nothing of the engine is changed: a moment
 *   - gets its frames by `every(E, fn)` (it rides on the current chapter's update, which the engine calls after the
 *     hero and the camera have moved and before the picture is drawn), and lets go when it ends;
 *   - takes the hands for a while with `hands(E)` (stills his feet, catches the act presses for itself, reads the
 *     keys or the stick for its own use) and gives them back;
 *   - places its things on the painting with `shotOf(E)` (the painter's eye of the current scene: a point of the
 *     painting, from u, v in 0..1 and a distance, is a point in the world; and the other way round).
 *
 * Everything is in game time (E.state.t), so a test driving the game with __g.step sees exactly what a player does.
 */
import * as THREE from 'three/webgpu';

/* ───────── frames ───────── */

/**
 * Calls fn(dt, t) once a frame from now on, on the chapter current now. Returns stop(). Several moments (and the
 * stage) can ride at once; they run in the order they asked.
 */
export function every(E, fn) {
  const ch = E.chapter;
  if (!ch) throw new Error('every(): no chapter yet');
  if (!ch.__riders) {
    ch.__riders = [];
    const own = ch.update;
    ch.update = function (dt) {
      own?.call(ch, dt);
      for (const r of [...ch.__riders]) r(dt, E.state.t);
    };
  }
  ch.__riders.push(fn);
  return () => {
    const i = ch.__riders.indexOf(fn);
    if (i >= 0) ch.__riders.splice(i, 1);
  };
}

/** Resolves after `sec` seconds of game time. */
export const wait = (E, sec) =>
  new Promise((res) => {
    const t0 = E.state.t;
    const stop = every(E, (dt, t) => {
      if (t - t0 >= sec) {
        stop();
        res();
      }
    });
  });

/** Resolves when test() is true (checked once a frame). */
export const until = (E, test) =>
  new Promise((res) => {
    const stop = every(E, () => {
      if (test()) {
        stop();
        res();
      }
    });
  });

/** Eases the picture's fade (0 black, 1 clear) to `to` over `sec` game seconds. */
export function fade(E, to, sec = 0.8) {
  const u = E.picture.u.fade;
  const from = u.value;
  let k = 0;
  return new Promise((res) => {
    if (sec <= 0) {
      u.value = to;
      return res();
    }
    const stop = every(E, (dt) => {
      k = Math.min(1, k + dt / sec);
      const e = k * k * (3 - 2 * k);
      u.value = from + (to - from) * e;
      if (k >= 1) {
        stop();
        res();
      }
    });
  });
}

/* ───────── hands ───────── */

/**
 * Takes over parts of the engine's hands while a moment runs:
 *   still(true)      his feet do not move (the keys and the stick still reach move()); the on-screen stick is hidden
 *   catchActs(true)  the act presses (Space, E, Enter, a click, a tap) come to the moment, not to the engine
 *   acts()           how many presses were caught since the last call
 *   move()           the keys or the stick as they are now ({ x, y }: x right, y up / forward)
 *   release()        gives everything back
 */
export function hands(E) {
  const inp = E.input;
  const move0 = inp.move;
  const take0 = inp.takeActs;
  let still = false;
  let mine = false;
  let got = 0;
  const myMove = () => (still ? { x: 0, y: 0, mode: 'run', k: 0 } : move0());
  const myTake = () => {
    const n = take0();
    if (mine) {
      got += n;
      return 0;
    }
    return n;
  };
  inp.move = myMove;
  inp.takeActs = myTake;
  // (the touch stick is no use while his feet are held: hide it, and give it back on release)
  const stickEl = typeof document !== 'undefined' ? document.getElementById('stick') : null;
  const vis0 = stickEl?.style.visibility ?? '';
  const showStick = (on) => stickEl && (stickEl.style.visibility = on ? vis0 : 'hidden');
  return {
    still: (v = true) => {
      still = v;
      showStick(!v);
      // (12-14 late, with play: the story and the tools see a moment holding him: E.heldStill. Not E.state.hold, the
      // engine's own freeze of the frame loop; E.momentHold is plate.js's, true only while a plate shows)
      E.heldStill = !!v;
    },
    catchActs: (v = true) => {
      mine = v;
      if (v) got = 0;
    },
    acts: () => {
      const n = got;
      got = 0;
      return n;
    },
    move: () => move0(),
    release: () => {
      showStick(true);
      E.heldStill = false;
      if (inp.move === myMove) inp.move = move0;
      if (inp.takeActs === myTake) inp.takeActs = take0;
    },
  };
}

/** 'tap' on a touch screen, the key's letter otherwise: for prompts ("<b>E</b>speak"). */
export const pressWord = () => (document.body.classList.contains('touch') ? 'tap' : 'E');
/** Shows the engine's prompt line for a moment's own press (null hides it). The engine sets the prompt every tick
 * (to a near usable thing's word, or nothing), so a moment that wants its own word shown calls this every frame. */
export const prompt = (E, word) => E.ui.prompt(word ? `<b>${pressWord()}</b>${word}` : null);

/* ───────── the painting ───────── */

/**
 * The painter's eye of the current scene. Reads `E.chapter.shot` (the stage in this folder sets it; the engine's
 * painted scenes are to say the same, PLAN.md section 11): { painting, size: [w, h], eye: [x, y, z],
 * target: [x, y, z], fovH (degrees across the painting), shift?: [x, y] }; a place's json says `fov_h` and
 * `shift` (Blender's lens shift, fractions of the width), and both are read.
 * Returns null when the chapter has no shot. Otherwise:
 *   cam                 a camera seeing exactly the whole painting
 *   toWorld(u, v, d)    the point d metres from the eye (along the view's axis) seen at (u, v) of the painting
 *                       (u from the left, v from the top, 0..1)
 *   onGround(u, v, y)   where the ray through (u, v) meets the level y (null if it never does)
 *   project(p)          { u, v, d } of a world point
 *   card(u0, v0, u1, v1, d, material)  a flat card d metres from the eye that covers exactly that part of the
 *                       painting, facing the eye (for living ink laid over the painting)
 */
export function shotOf(E) {
  const s = E.chapter?.shot;
  if (!s) return null;
  const [w, h] = s.size;
  const aspect = w / h;
  // (the places' files say fov_h and a Blender lens shift [x, y] in fractions of the width; the stage says fovH)
  // (the engine works a chapter's shot out into focal and principal, painting pixels, and keeps the rest: those win)
  const M = Math.max(w, h);
  const fovH = Number.isFinite(s.focal) ? (2 * Math.atan(w / 2 / s.focal) * 180) / Math.PI : s.fovH ?? s.fov_h ?? s.fov_h_deg;
  const [sx, sy] = Array.isArray(s.principal) ? [(w / 2 - s.principal[0]) / M, (s.principal[1] - h / 2) / M] : s.shift || [0, 0];
  const fovV = (2 * Math.atan(Math.tan((fovH * Math.PI) / 360) / aspect) * 180) / Math.PI;
  const cam = new THREE.PerspectiveCamera(fovV, aspect, 0.05, 1000);
  const pt = (q) => (Array.isArray(q) ? q : [q.x, q.y ?? 0, q.z]);
  cam.position.set(...pt(s.eye));
  cam.lookAt(...pt(s.target));
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  if (sx || sy) {
    cam.projectionMatrix.elements[8] = 2 * sx;
    cam.projectionMatrix.elements[9] = 2 * sy * aspect;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  const ray = (u, v) => new THREE.Vector3(2 * u - 1, 1 - 2 * v, 0.5).unproject(cam).sub(cam.position).normalize();
  const toWorld = (u, v, d) => {
    const r = ray(u, v);
    return cam.position.clone().addScaledVector(r, d / r.dot(fwd));
  };
  const onGround = (u, v, y = 0) => {
    const r = ray(u, v);
    if (Math.abs(r.y) < 1e-6) return null;
    const k = (y - cam.position.y) / r.y;
    return k > 0 ? cam.position.clone().addScaledVector(r, k) : null;
  };
  const project = (p) => {
    const q = p.clone().project(cam);
    return { u: (q.x + 1) / 2, v: (1 - q.y) / 2, d: p.clone().sub(cam.position).dot(fwd) };
  };
  const card = (u0, v0, u1, v1, d, material) => {
    const a = toWorld(u0, v0, d);
    const b = toWorld(u1, v1, d);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
    const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
    const ab = b.clone().sub(a);
    const geo = new THREE.PlaneGeometry(Math.abs(ab.dot(right)), Math.abs(ab.dot(up)));
    // (the card's own uvs run 0..1; give the material a texture whose repeat/offset pick the part, see cutUV)
    const m = new THREE.Mesh(geo, material);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.copy(cam.quaternion);
    return m;
  };
  // (the painting's address: the engine's worked-out shot sets `painting` to null, so read it where it is kept)
  const painting = s.painting || s.src || s.tex?.image?.src || E.chapter?.backdrop?.material?.map?.image?.src || null;
  return { ...s, painting, fovH, shift: [sx, sy], aspect, fovV, cam, fwd, ray, toWorld, onGround, project, card };
}

/** Makes a texture show only the part (u0, v0)-(u1, v1) of itself (v from the top), for shotOf().card. */
export function cutUV(tex, u0, v0, u1, v1) {
  tex.repeat.set(u1 - u0, v1 - v0);
  tex.offset.set(u0, 1 - v1);
  return tex;
}

const loader = new THREE.TextureLoader();
/** A painted texture (sRGB), or null if the file is not there. */
export async function paint(url, { repeat = false } = {}) {
  try {
    const t = await loader.loadAsync(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  } catch {
    return null;
  }
}
/** The first of these urls that loads. */
export async function firstPaint(urls, o) {
  for (const u of urls) {
    if (!(await exists(u))) continue;
    const t = await paint(u, o);
    if (t) return t;
  }
  return null;
}
/**
 * Whether a file is there, without asking for it (a request for a missing file is an error in the console, which
 * the tests count): read from the dev server's listing of its folder, walking down from the first folder that is
 * there. Where no listing is served (a static host), says true, and the load itself decides.
 */
const listings = new Map();
const listing = (dir) => {
  if (!listings.has(dir))
    listings.set(
      dir,
      fetch(dir)
        .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('html') ? r.text() : null))
        .then((t) => (t ? new Set([...t.matchAll(/href="([^"?#]+)"/g)].map((m) => decodeURIComponent(m[1]))) : null))
        .catch(() => null),
    );
  return listings.get(dir);
};
export async function exists(url) {
  // (the top folder, assets/ or src/, is taken to be there: the page's own root serves index.html, not a listing)
  const parts = url.split('/');
  let dir = parts[0] + '/';
  for (let i = 1; i < parts.length; i++) {
    const names = await listing(dir);
    if (!names) return true; // (no listing: cannot tell)
    const last = i === parts.length - 1;
    if (!names.has(last ? parts[i] : parts[i] + '/')) return false;
    dir += parts[i] + '/';
  }
  return true;
}

/** An unlit ink material: a painted texture or a flat ink tone, see-through where the paint is. */
export function inkMat({ map = null, color = 0xffffff, opacity = 1, additive = false, depthWrite = false, side = THREE.FrontSide } = {}) {
  return new THREE.MeshBasicMaterial({
    map,
    color,
    transparent: true,
    opacity,
    depthWrite,
    side,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    fog: false,
  });
}

/* ───────── little numbers ───────── */
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, k) => a + (b - a) * k;
/** Eases v toward `to` with a rate (1/s), frame-rate independent. */
export const ease = (v, to, rate, dt) => v + (to - v) * (1 - Math.exp(-rate * dt));
