/*
 * A moment's key beat as a plate (the lead, 2026-12-14, after three tries at drawing the event in code were judged
 * pasted): at the beat the frame becomes the target painting itself, whole. The target was painted over the scene's
 * own painting from the same eye, so the place holds still and only the event appears. Shared by the six moments.
 *
 *   import { plate } from './plate.js';
 *   const PL = await plate(E, run, {
 *     img: 'src/scenes/promise/paint/target.jpg',   // the target (served copy; refs/ is not served)
 *     plateImg: '…/target-plate.jpg',                // the gallery's boy-less plate, if one is chosen
 *     mode: 'auto' | 'whole' | 'backdrop',           // the form (below); 'auto' by default
 *     scene, name,                                   // the chapter's scene (for the ink layers); the mesh's name
 *     desk: { push: 0.04, at: [px, py] },            // a slow push in (a share of the frame) toward that pixel
 *     phone: { from, to, back, travel },             // a tall screen holds the camera's crop (no pan) unless travel:
 *                                                    // true; then the view travels across the key span, from
 *                                                    // where the frame is (about `from`, the figure) to `to`, and
 *                                                    // (whole mode, unless back: false) back inside the hold
 *     hold: 5, least: 1.5,                           // seconds held (a press after `least` ends it sooner)
 *     presses: () => n,                              // the moment's own presses since its last call, where it catches
 *                                                    // them (kit.js hands().catchActs: E.state.acts does not see them)
 *     inSec: 0.8, outSec: 0.8, backSec: 1.2,         // the dissolves, and the window's ease back before the second
 *     standAt: { x, z, facing } | () => ({...}),     // where he stands when the live frame comes back
 *     verse: [{ line, sec }],                        // cards shown as it comes (play's own LINES; none by default)
 *     hidden: async () => {},                        // run while the plate covers him (target mode)
 *     beforeOut: async () => {},                     // the moment's own framing for the way back (set before it)
 *     stay: false,                                   // true: the plate becomes the room's backdrop and stays: no way
 *                                                    // back, no dissolve out; it is there until PL.dispose() (the
 *                                                    // scene's cleanup). No push on a desk (desk.push 0 unless given);
 *                                                    // presses do not cut the hold short
 *     swap: async () => bool,                        // (stay) at the dissolve's end: the room's own painting takes
 *                                                    // the plate's picture; true: the card goes (state.swapped)
 *     phone: { glance: [px, py], ease: 1.5, free,    // (stay, backdrop) a tall screen's frame eases toward that pixel
 *              fit: [x0, x1], fitMargin: 24 },       // (fit: instead the least move that holds x0..x1 in the slice)
 *                                                    // over `ease` s as the plate comes, holds, and eases back to
 *                                                    // where it was over `ease` s by the hold's end (he always wins
 *                                                    // in the camera: it goes as far as he lets it, unless free:
 *                                                    // true, the camera's free lean, for a moment that holds him still)
 *   });
 *   await PL.play();       // in, hold, out; resolves when the live frame is back (stay: when the hold is over,
 *                          // the plate still there)
 *   PL.mode                // 'whole': the target drawn over everything, he and every code-drawn piece fade with the
 *                          // dissolve; 'backdrop': the gallery's plate (the target with its painted figure erased)
 *                          // drawn under the figures, over the scene's painting, so he stays live in every frame.
 *                          // 'auto' takes plateImg if given and there, else "<name>-plate.<ext>" if there, else whole
 *   PL.state               // { a, phase, pw: [x, y, w, h], mode, held, pressed, glance } (phase 'stay' after a
 *                          // stay's hold)
 * The plate lies over whatever painting the room draws (it covers the window whole): a room whose backdrop is changed
 * (the plate painting with its event erased) needs no change here.
 *   PL.dispose()
 *
 * Registration: the plate is a card that covers exactly the window the camera shows (E.shotCam.win, in the painting's
 * pixels, laid as kit.js shotOf().card lays a painting's part), and its texture is read through the plate's own window
 * `pw` (painting pixels). While pw is the camera's window, the plate lies exactly on the painting: the dissolve is a
 * pure crossfade with no shift. In whole mode pw may travel on its own while the plate covers everything (a phone's
 * travel from the figure to the event, which the live window could not do: he always wins in it); it comes back to
 * the camera's window before the plate dissolves out. In backdrop mode the window is the camera's own (he
 * is seen), and the travel is a lean of it.
 * The look's own paper grain, if it draws one over the ink layers, lies over it as it lies over the painting; none is
 * added here.
 */
import * as THREE from 'three/webgpu';
import { texture, uniform, uv, vec2, float } from 'three/tsl';
import { every, wait, exists, paint, shotOf, smooth } from './kit.js';

/** The plate's own file for a target: "<name>-plate.<ext>" beside it, if it is there. */
const plateOf = (img) => img.replace(/(\.[a-z]+)$/i, '-plate$1');

export async function plate(E, run = null, o = {}) {
  const sc = E.shotCam;
  const shot = shotOf(E);
  if (!sc?.on || !shot) return null;
  // which form (the lead's rule): 'whole' the target as it is, over everything, he fading with the dissolve; 'backdrop'
  // the gallery's boy-less plate under him, he kept live (an error if there is none); 'auto' (the default) the plate
  // named by plateImg, else "<name>-plate.<ext>" beside the target, if either is there, else whole
  const ask = o.mode === 'whole' || o.mode === 'backdrop' ? o.mode : 'auto';
  const own = o.plateImg || plateOf(o.img);
  const hasOwn = ask !== 'whole' && (await exists(own));
  if (ask === 'backdrop' && !hasOwn) throw new Error(`plate(): no backdrop plate at ${own}`);
  const mode = ask === 'whole' ? 'whole' : hasOwn ? 'backdrop' : 'whole';
  const T = await paint(mode === 'backdrop' ? own : o.img);
  if (!T) return null;
  T.wrapS = T.wrapT = THREE.ClampToEdgeWrapping;
  const [W, H] = shot.size;
  const stops = [];
  const ride = (fn) => {
    const s = (run?.ride || ((f) => every(E, f)))(fn);
    stops.push(s);
    return s;
  };
  const U = { a: uniform(0), pw: uniform(new THREE.Vector4(0, 0, W, H)) };
  // (the card's uv runs 0..1 over the screen; through pw to the painting's pixels, then to the plate's texture)
  const px = U.pw.x.add(uv().x.mul(U.pw.z));
  const py = U.pw.y.add(float(1).sub(uv().y).mul(U.pw.w));
  const c = texture(T, vec2(px.div(W), float(1).sub(py.div(H))));
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
  mat.colorNode = c.rgb;
  mat.opacityNode = U.a;
  mat.fog = false;
  const geo = new THREE.PlaneGeometry(1, 1);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = o.name || 'plate';
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.renderOrder = 50; // (last in its layer: over the moment's own light laid on the painting)
  const layer = mode === 'backdrop' ? 'under' : 'over';
  if (E.ink?.[layer]) E.ink[layer](mesh, o.scene && o.scene !== E.chapter?.scene ? o.scene : null);
  else (o.scene || E.chapter.scene).add(mesh);
  const D = 30; // (metres ahead of the eye: a card over the picture, so its depth only sets its metres)
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(shot.cam.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(shot.cam.quaternion);
  const A = new THREE.Vector3(), B = new THREE.Vector3();
  /** The card over the camera's window, now. */
  const cover = () => {
    const w = sc.win;
    A.copy(shot.toWorld(w.x / W, w.y / H, D));
    B.copy(shot.toWorld((w.x + w.w) / W, (w.y + w.h) / H, D));
    const ab = B.clone().sub(A);
    mesh.scale.set(Math.abs(ab.dot(right)), Math.abs(ab.dot(up)), 1);
    mesh.position.copy(A).add(B).multiplyScalar(0.5);
    mesh.quaternion.copy(shot.cam.quaternion);
  };
  const S = { a: 0, phase: 'set', mode, pw: [0, 0, W, H], held: 0, pressed: false, travel: null };
  // the plate's window: the camera's own, unless it is let travel (target mode, while it covers everything)
  let own0 = null; // { x, y, w, h } where it travels from, or null: the camera's window
  let ownNow = null;
  let backK = 0; // (0..1: from its own window back to the camera's)
  const setPw = (x, y, w, h) => {
    U.pw.value.set(x, y, w, h);
    S.pw = [+x.toFixed(1), +y.toFixed(1), +w.toFixed(1), +h.toFixed(1)];
  };
  ride(() => {
    cover();
    const w = sc.win;
    if (ownNow) {
      const k = backK;
      setPw(ownNow.x + (w.x - ownNow.x) * k, ownNow.y + (w.y - ownNow.y) * k, ownNow.w + (w.w - ownNow.w) * k, ownNow.h + (w.h - ownNow.h) * k);
    } else setPw(w.x, w.y, w.w, w.h);
  });
  const tween = (sec, fn) =>
    new Promise((res) => {
      let k = 0;
      const stop = ride((dt) => {
        k = Math.min(1, k + dt / sec);
        fn(k, dt);
        if (k >= 1) stop(), res();
      });
    });
  const fadeTo = (v, sec) => {
    const a0 = U.a.value;
    mesh.visible = true;
    return tween(sec, (k) => {
      U.a.value = a0 + (v - a0) * smooth(0, 1, k);
      S.a = +U.a.value.toFixed(3);
      mesh.visible = U.a.value > 0.001;
    });
  };
  const tall = () => {
    const cv = E.canvas;
    return cv ? cv.clientWidth < cv.clientHeight : innerWidth < innerHeight;
  };
  const standAt = () => {
    const s = typeof o.standAt === 'function' ? o.standAt() : o.standAt;
    const h = E.hero;
    if (!s || !h) return;
    const far = Math.hypot(s.x - h.pos.x, s.z - h.pos.z);
    if (far > 0.05) {
      if (h.place && E.chapter?.nav) h.place(E.chapter.nav, s.x, s.z, Number.isFinite(s.facing) ? s.facing : h.facing, h.pos.y);
      else h.pos.x = s.x, h.pos.z = s.z;
    }
    if (Number.isFinite(s.facing)) h.facing = s.facing;
  };

  const inSec = o.inSec ?? 0.8, outSec = o.outSec ?? 0.8, backSec = o.backSec ?? 1.2;
  const holdSec = o.hold ?? 5, least = o.least ?? 1.5;
  const PL = {
    mode,
    mesh,
    U,
    state: S,
    async play() {
      // he is at the figure's place before it comes (backdrop mode: he is seen in it; he stands still through it)
      if (mode === 'backdrop') standAt();
      S.phase = 'in';
      // (12-14 23:10, play on the lead's word: E.momentHold is true for exactly the plate's showing; story.js then sets
      // body.pp-plate and ui.js quiets the heart line, the stick, the jump, the way's strokes and the toasts)
      E.momentHold = true;
      for (const v of o.verse || []) E.ui?.card?.(v.line, v.sec);
      // (a stay's glance on a tall screen, backdrop only: a lean of the camera's own window, from the dissolve's start
      // toward the event over `ease` s as it appears, held, and back to where it was by the hold's end)
      const gph = o.phone || null;
      const glancing = !!(o.stay && tall() && mode === 'backdrop' && gph?.glance);
      let glanceDone = null;
      if (glancing) {
        const w0 = sc.win, ease = gph.ease ?? 1.5, span = inSec + holdSec;
        const g0 = [w0.x + w0.w / 2, w0.y + w0.h / 2], close = Math.min(1, w0.h / H);
        // (only as far as the camera lets the frame go: he always wins in it, his figure at least 8 % of the window's
        // width in from its side (camera.js place()); a lean past that stopped the frame dead and, on the way back,
        // held it there until the lean came back past it, then let it go in a rush: the phone run of round 12 (c), a
        // step of 90 px in a quarter second. A full-height slice does not move up or down)
        const hp = E.hero ? sc.toPixel(E.hero.pos.x, E.hero.pos.y, E.hero.pos.z) : null;
        const m = 0.08 * w0.w + 4, half = w0.w / 2;
        // (unless free (phone.free, round 12d): the camera's free lean lets the frame leave him for the glance, he held
        // still; it comes back to him eased)
        const free = gph.free === true;
        let tx = gph.glance[0];
        // (fit: [x0, x1], painting px: the least move from where the frame is that holds that span in the slice, with
        // fitMargin px to spare (judge round 1, the promise: the robe x 1073..1202 wholly in a 377 px slice))
        if (Array.isArray(gph.fit)) {
          const mg = gph.fitMargin ?? 24;
          tx = Math.max(gph.fit[1] + mg - half, Math.min(gph.fit[0] - mg + half, g0[0]));
        }
        if (!free && hp && hp[2] > 0.2) tx = Math.max(hp[0] + m - half, Math.min(hp[0] - m + half, tx));
        const to = [tx, close >= 0.999 ? g0[1] : gph.glance[1]];
        S.glanceTo = [Math.round(to[0]), Math.round(to[1])];
        let tg = 0;
        S.glance = 0;
        glanceDone = new Promise((res) => {
          const stop = ride((dt) => {
            tg += dt;
            const e = smooth(0, 1, tg / ease) * (1 - smooth(0, 1, (tg - (span - ease)) / ease));
            S.glance = +e.toFixed(3);
            sc.lean([g0[0] + (to[0] - g0[0]) * e, g0[1] + (to[1] - g0[1]) * e], 1, close, free ? { free: true } : null);
            if (tg >= span) stop(), res();
          });
        });
      }
      await fadeTo(1, inSec);
      // (a stay that the room takes over: its own painting is now the plate's picture, so the card goes; the
      // washes go on over it as over any painting)
      if (o.stay && o.swap && (await o.swap())) {
        S.swapped = true;
        mesh.visible = false;
      }
      // covered: the moment's own changes (whole mode: he is not seen; his robe, his place)
      if (mode === 'whole') standAt();
      await o.hidden?.();
      // the hold, with one slow move
      S.phase = 'hold';
      const w = sc.win;
      const from = { x: w.x, y: w.y, w: w.w, h: w.h };
      const acts0 = E.state.acts;
      o.presses?.(); // (the moment's own presses before the hold are not counted)
      let own = 0;
      let t = 0;
      const phone = tall();
      if (mode === 'whole') ownNow = { ...from };
      const desk = o.desk || {}, ph = o.phone || null;
      const push = desk.push ?? (o.stay ? 0 : 0.04);
      const at = desk.at || [from.x + from.w / 2, from.y + from.h / 2];
      // (a phone holds the live camera's own crop, no pan, unless phone.travel: round 12, proof saw its crop slide
      // right, him leave the frame, then snap back; a desk pushes in only once the dissolve has finished, here)
      const travel = phone && ph && ph.travel === true;
      S.travel = travel ? { from: ph.from, to: ph.to } : phone ? null : push > 0 ? { push, at } : null;
      await new Promise((res) => {
        const stop = ride((dt) => {
          t += dt;
          S.held = +t.toFixed(2);
          const k = smooth(0, 1, Math.min(1, t / holdSec));
          if (glancing) {
            // (a stay's glance moves the frame, below)
          } else if (phone && !travel) {
            // (still: the camera's own crop)
          } else if (!S.travel) {
            // (still: a desk with no push)
          } else if (travel) {
            // (out to the event and, in whole mode, back again inside the hold: the plate's window must be the
            // camera's own (about him) when it dissolves out, and a quick pan back after the hold read as a jump)
            const back = mode === 'whole' && ph.back !== false;
            const kp = back ? smooth(0, 1, t / (holdSec * 0.48)) * (1 - smooth(0, 1, (t - holdSec * 0.56) / (holdSec * 0.44))) : k;
            // (the view travels across the key span at the plate's full height)
            // (from where the frame is, about the figure, to the event; never past the painting's sides)
            const c0 = from.x + from.w / 2;
            const cx = c0 + (ph.to[0] - c0) * kp;
            const nx = Math.min(W - from.w / 2, Math.max(from.w / 2, cx)) - from.w / 2;
            if (mode === 'whole') ownNow = { x: nx, y: from.y, w: from.w, h: from.h };
            else sc.lean([cx, ph.from[1] + (ph.to[1] - ph.from[1]) * kp], 1, from.h / H);
          } else {
            // (a slight push in toward `at`)
            const s = 1 - push * k;
            const nw = from.w * s, nh = from.h * s;
            const nx = from.x + (at[0] - (from.x + from.w / 2)) * push * k * 2 + (from.w - nw) / 2;
            const ny = from.y + (at[1] - (from.y + from.h / 2)) * push * k * 2 + (from.h - nh) / 2;
            if (mode === 'whole') ownNow = { x: nx, y: ny, w: nw, h: nh };
            else sc.lean([nx + nw / 2, ny + nh / 2], 1, nh / H);
          }
          own += o.presses?.() || 0;
          const pressed = !o.stay && (E.state.acts > acts0 || own > 0) && t >= least;
          if (pressed) S.pressed = true;
          if (t >= holdSec || pressed) stop(), res();
        });
      });
      // a stay: the plate is now the room's backdrop, until the scene's cleanup (dispose)
      if (o.stay) {
        await glanceDone;
        E.momentHold = false;
        S.phase = 'stay';
        return PL;
      }
      // the way back: the moment's own framing for the live frame; the plate's window eases back to it
      S.phase = 'back';
      await o.beforeOut?.();
      if (mode === 'whole') {
        await tween(backSec, (k) => (backK = smooth(0, 1, k)));
        ownNow = null;
      } else await wait(E, backSec);
      S.phase = 'out';
      await fadeTo(0, outSec);
      S.phase = 'done';
      E.momentHold = false;
      mesh.visible = false;
      return PL;
    },
    dispose() {
      for (const s of stops.splice(0)) s();
      E.momentHold = false;
      mesh.removeFromParent();
      geo.dispose();
      mat.dispose();
      S.phase = 'gone';
    },
  };
  return PL;
}
