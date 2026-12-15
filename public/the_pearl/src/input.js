/*
 * Hands: keys, mouse, trackpad, fingers. NO pointer lock anywhere: the owner plays in the Claude app's browser pane,
 * which refuses it (wild-pendulum-game/web/BUILD.md, "Looking"). Everything here is read once a frame by the engine:
 *
 *   input.move()      -> { x, y, mode, k }  x right, y forward (camera-relative), |(x, y)| <= 1;
 *                        mode 'run' | 'walk' (Shift, or a small tilt of the stick); k = share of that mode's speed
 *   input.takeLook()  -> { yaw, pitch }  radians to turn the camera by, gathered since the last call
 *   input.takeZoom()  -> factor change of the camera's distance (0 = none)
 *   input.takeActs()  -> how many acts were asked for since the last call
 *   input.lastLook    game time of the last turn by hand (the camera drifts behind you after 1.5 s without one)
 *   input.dragged     the player has dragged to look at least once (the instruction then goes)
 *
 * Keys: WASD and arrows move; Shift walks; Space, E or Enter act.
 * Mouse: press and drag turns the camera; a press that did not drag is the act; the wheel zooms.
 * Trackpad: two-finger scroll turns the camera (deltaX: round, deltaY: up and down); pinch (ctrl + wheel) zooms.
 * Touch: a thumb on the left half is a stick; a finger on the right half drags the camera round; a tap is the act.
 */
export function makeInput({ canvas, now, touchUI }) {
  const keys = Object.create(null);
  const tapped = Object.create(null); // keys pressed since the last frame (a tap shorter than a frame still counts once)
  const pressed = new Map(); // code -> game time to let go (__g.press)
  const look = { yaw: 0, pitch: 0, px: 0, py: 0 }; // (px, py: the same turn in screen pixels, view right and up positive, for a painted scene's frame)
  let zoom = 0;
  let acts = 0;
  const api = { lastLook: -1e9, dragged: false, touchUI, stick: { x: 0, y: 0, on: false }, wheelLog: [] };

  const turn = (dyaw, dpitch, px = 0, py = 0) => {
    look.yaw += dyaw;
    look.pitch += dpitch;
    look.px += px;
    look.py += py;
    if (Math.abs(dyaw) + Math.abs(dpitch) > 1e-4) api.lastLook = now();
  };
  const act = () => acts++;

  /* ───────── keys ───────── */
  const ACT_KEYS = new Set(['Space', 'KeyE', 'Enter', 'NumpadEnter']);
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (ACT_KEYS.has(e.code) && !e.repeat) act();
    keys[e.code] = true;
    tapped[e.code] = true;
    if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Enter') e.preventDefault();
  });
  addEventListener('keyup', (e) => (keys[e.code] = false));
  addEventListener('blur', () => {
    for (const k in keys) keys[k] = false;
  });
  const down = (code) => keys[code] || tapped[code] || (pressed.has(code) && now() < pressed.get(code));

  /* ───────── mouse and fingers (pointer events) ───────── */
  const DRAG_PX = 5; // a press that moves less than this is a click (the act), not a look
  const MOUSE_K = 0.0055; // radians a pixel
  const TOUCH_K = 0.0065;
  const STICK_R = 50; // px of thumb travel for a full push
  const stickEl = document.getElementById('stick');
  const nubEl = document.getElementById('nub');
  const fingers = new Map(); // pointerId -> { kind: 'mouse' | 'stick' | 'look', x0, y0, x, y, t0, moved }

  const stickRest = () => {
    if (!stickEl) return;
    stickEl.style.left = '';
    stickEl.style.top = '';
    stickEl.style.bottom = '';
    stickEl.style.margin = '';
    stickEl.classList.remove('held');
    if (nubEl) nubEl.style.transform = '';
  };

  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus({ preventScroll: true });
    const touch = e.pointerType === 'touch';
    if (!touch && e.button !== 0) return;
    const f = { kind: 'mouse', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t0: e.timeStamp, moved: 0 };
    if (touch) {
      document.body.classList.add('touch');
      const hasStick = [...fingers.values()].some((o) => o.kind === 'stick');
      // (while a painting holds (body.pp-plate) there is no stick and no button: a tap anywhere is the press; the lead,
      // after proof's plate look 2, "a grey rounded box marked 'speak' ... a bare interface label")
      const plate = document.body.classList.contains('pp-plate');
      if (e.clientX < innerWidth * 0.5 && !hasStick && !plate) {
        f.kind = 'stick';
        api.stick.on = true;
        if (stickEl) {
          // the ring comes to the thumb
          stickEl.style.left = `${e.clientX}px`;
          stickEl.style.top = `${e.clientY}px`;
          stickEl.style.bottom = 'auto';
          stickEl.style.margin = '-52px 0 0 -52px';
          stickEl.classList.add('held');
        }
      } else f.kind = 'look';
    }
    fingers.set(e.pointerId, f);
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
    e.preventDefault();
  });

  canvas.addEventListener('pointermove', (e) => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    const dx = e.clientX - f.x;
    const dy = e.clientY - f.y;
    f.x = e.clientX;
    f.y = e.clientY;
    f.moved += Math.abs(dx) + Math.abs(dy);
    if (f.kind === 'stick') {
      let sx = f.x - f.x0;
      let sy = f.y - f.y0;
      const l = Math.hypot(sx, sy);
      if (l > STICK_R) (sx *= STICK_R / l), (sy *= STICK_R / l);
      if (nubEl) nubEl.style.transform = `translate(${sx}px, ${sy}px)`;
      const dead = l < 6 ? 0 : 1; // (a resting thumb does not creep)
      api.stick.x = (dead * sx) / STICK_R;
      api.stick.y = (dead * -sy) / STICK_R;
      return;
    }
    // a drag pulls the world round with the hand: right turns the view to the left of the hero, down looks from higher
    const k = f.kind === 'look' ? TOUCH_K : MOUSE_K;
    if (f.moved >= DRAG_PX) {
      if (!f.dragging) {
        // (the first few pixels were held back to tell a click from a drag: count them now)
        f.dragging = true;
        turn(-(f.x - f.x0) * k, (f.y - f.y0) * k, -(f.x - f.x0), f.y - f.y0);
      } else turn(-dx * k, dy * k, -dx, dy);
      if (f.moved > 30) api.dragged = true;
    }
  });

  const release = (e, cancelled) => {
    const f = fingers.get(e.pointerId);
    if (!f) return;
    fingers.delete(e.pointerId);
    if (f.kind === 'stick') {
      api.stick.x = api.stick.y = 0;
      api.stick.on = false;
      stickRest();
    }
    const tap = !f.dragging && (f.kind === 'mouse' ? f.moved < DRAG_PX : f.moved < 12 && e.timeStamp - f.t0 < 350); // (a drag is never an act)
    if (!cancelled && tap) act();
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch {}
  };
  canvas.addEventListener('pointerup', (e) => release(e, false));
  canvas.addEventListener('pointercancel', (e) => release(e, true));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  /* ───────── wheel: a mouse wheel zooms; two fingers on a trackpad turn; a pinch zooms ─────────
     A trackpad's scroll and a mouse wheel arrive as the same event. Chrome and Safari give a trackpad's legacy
     wheelDeltaY as exactly -3 x deltaY, and a wheel notch as a multiple of 120 that is not; any sideways part
     (deltaX) is a trackpad too. Firefox gives a wheel in lines (deltaMode 1). */
  let padUntil = 0;
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
      const dx = e.deltaX * unit;
      const dy = e.deltaY * unit;
      if (e.ctrlKey) {
        // a pinch (the browser sends it as ctrl + wheel): fingers apart = closer
        zoom += dy * 0.01;
        return;
      }
      let wheel;
      if (e.deltaMode !== 0) wheel = true;
      else if (dx !== 0 || e.timeStamp < padUntil) wheel = false; // (a gesture that went sideways once is a trackpad's)
      else if (e.wheelDeltaY) wheel = Math.abs(e.wheelDeltaY + 3 * e.deltaY) > 1;
      else wheel = Math.abs(dy) >= 50 && Number.isInteger(dy);
      if (!wheel) padUntil = e.timeStamp + 300;
      if (api.wheelLog.length < 20) api.wheelLog.push({ dx: e.deltaX, dy: e.deltaY, mode: e.deltaMode, wdy: e.wheelDeltaY, wheel });
      if (wheel) zoom += Math.sign(dy) * Math.min(Math.abs(dy), 120) * 0.0012;
      else turn(dx * 0.0045, -dy * 0.0035, dx, -dy);
    },
    { passive: false },
  );

  /* ───────── what the engine reads ───────── */
  api.move = () => {
    let x = (down('KeyD') || down('ArrowRight') ? 1 : 0) - (down('KeyA') || down('ArrowLeft') ? 1 : 0);
    let y = (down('KeyW') || down('ArrowUp') ? 1 : 0) - (down('KeyS') || down('ArrowDown') ? 1 : 0);
    const shift = down('ShiftLeft') || down('ShiftRight');
    if (x || y) {
      const l = Math.hypot(x, y);
      return { x: x / l, y: y / l, mode: shift ? 'walk' : 'run', k: 1 };
    }
    const s = api.stick;
    const m = Math.min(1, Math.hypot(s.x, s.y));
    if (m > 0.02) {
      // a small tilt walks (and slowly when very small); pushed past six tenths, a run
      const walk = m < 0.6;
      return { x: s.x / m, y: s.y / m, mode: walk ? 'walk' : 'run', k: walk ? Math.max(0.35, m / 0.6) : 1 };
    }
    return { x: 0, y: 0, mode: 'run', k: 0 };
  };
  api.takeLook = () => {
    const r = { yaw: look.yaw, pitch: look.pitch, px: look.px, py: look.py };
    look.yaw = look.pitch = look.px = look.py = 0;
    return r;
  };
  api.takeZoom = () => {
    const z = zoom;
    zoom = 0;
    return z;
  };
  api.takeActs = () => {
    const n = acts;
    acts = 0;
    return n;
  };
  /** Holds a key for `sec` seconds of game time (for tests; works with __g.step). An act key also acts once. */
  api.press = (code, sec = 0.1) => {
    if (ACT_KEYS.has(code)) act();
    pressed.set(code, now() + sec);
  };
  api.keys = keys;
  api.down = down; // (a key held by the hand or by __g.press)
  /** Called by the engine at the end of each step. */
  api.endFrame = () => {
    for (const k in tapped) delete tapped[k];
  };
  api.release = () => {
    pressed.clear();
    for (const k in keys) keys[k] = false;
  };
  return api;
}
