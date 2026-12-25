/*
 * Everything the player's hands do: keys, mouse, trackpad, thumbs. It fills in `keys` (by code, also for the
 * thumb's hurry and the Remember button, which are Shift and Space) and `move` (the thumbstick), and calls
 * look(yaw, pitch) and light(on). Nothing here depends on the browser giving us the mouse (pointer lock):
 * the owner's own window refuses it.
 *
 * Every way of looking puts its turn into one place (`owed`) and is paid out over a few frames, so a coarse
 * trackpad or a thumb is as smooth as a mouse, and one setting makes them all faster or slower.
 */
const GAIN = {
  locked: 0.0022, // radians to a pixel the mouse moved
  free: 0.0032, //   the same without the lock, where the cursor has only the window to move in
  freeY: 0.0023, //  and up and down, where there is less of it and less to see
  wheel: 0.0035, //  two fingers on a trackpad
  thumb: 0.0052, //  a slow thumb; a quick one turns up to three times as far, so facing about is one swipe
};
const R = 50; // points of thumb travel for a full walk; well past it, you hurry

export const createInput = ({ canvas, touch, keys, settings, playing, listening = playing, look, light, menu }) => {
  const move = { x: 0, y: 0, mag: 0 };
  const cursor = { x: 0.5, inside: false, by: '' };
  const owed = { x: 0, y: 0, k: 30 };
  const turned = { total: 0, at: -1e9 }; // how far the player has looked round by hand, for the first lesson
  const isLocked = () => document.pointerLockElement === canvas;

  const turn = (dx, dy, k) => {
    if (!playing()) return;
    owed.x += dx * settings.look;
    owed.y += dy * settings.look;
    owed.k = k;
    turned.total += Math.abs(dx) + Math.abs(dy);
    turned.at = performance.now();
  };

  /* ── asking for the mouse ── */
  let refused = 0, askedAt = 0;
  const lock = () => {
    if (touch || (refused >= 2 && performance.now() - askedAt < 60000)) return;
    askedAt = performance.now();
    try {
      const p = canvas.requestPointerLock?.();
      p?.then?.(() => (refused = 0), () => refused++);
    } catch {
      refused++;
    }
  };

  /* ── the light, on a computer: the mouse button or F, whichever is down (a trackpad's button is hard to hold while the fingers look) ── */
  const lamp = new Set();
  const lamplight = (by, on) => {
    on ? lamp.add(by) : lamp.delete(by);
    if (on ? lamp.size === 1 : !lamp.size) light(on);
  };

  /* ── letting go of everything: the window lost the keyboard, a menu opened, the phone was turned ── */
  const releases = [];
  const release = () => {
    for (const k in keys) keys[k] = false;
    lamp.clear();
    owed.x = owed.y = 0;
    cursor.inside = false;
    light(false);
    for (const f of releases) f();
  };
  addEventListener('blur', release);

  /* ── keys ── */
  addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return; // the browser's own shortcuts
    // (also while a card stands between two levels: whoever holds W through it walks on)
    if (!listening()) return;
    // (on the last card Tab goes to its buttons, and Space presses them)
    if ((playing() || !e.target.closest?.('button')) && (e.code === 'Space' || e.code.startsWith('Arrow') || (e.code === 'Tab' && playing()))) e.preventDefault();
    keys[e.code] = true;
    if (e.code === 'KeyF' && !e.repeat) lamplight('key', true);
  });
  addEventListener('keyup', (e) => {
    keys[e.code] = false;
    if (e.code === 'KeyF') lamplight('key', false);
    // while Cmd is down a Mac never says that the other keys came up
    if (e.key === 'Meta') {
      for (const k in keys) keys[k] = false;
      lamplight('key', false);
    }
  });

  /* ── mouse ── */
  const onScreen = (e) => !e.target.closest?.('.overlay, button, a, input');
  addEventListener('mousedown', (e) => {
    if (e.button !== 0 || !onScreen(e)) return;
    lamplight('mouse', true);
  });
  addEventListener('mouseup', (e) => e.button === 0 && lamplight('mouse', false));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  let fresh = false; // the first move after coming back into the window says how far away it was, not how far to turn
  const away = () => {
    cursor.inside = false;
    fresh = true;
  };
  document.addEventListener('mouseleave', away);
  addEventListener('mousemove', (e) => {
    if (e.sourceCapabilities?.firesTouchEvents) return;
    cursor.x = e.clientX / innerWidth;
    cursor.inside = true;
    const mx = e.movementX || 0, my = e.movementY || 0;
    if (mx || my) cursor.by = 'mouse';
    const jump = fresh;
    fresh = false;
    if (isLocked()) turn(mx * GAIN.locked, my * GAIN.locked, 45);
    else if (!jump && Math.abs(mx) < 260 && Math.abs(my) < 260) turn(mx * GAIN.free, my * GAIN.freeY, 26);
  });

  /* ── two fingers on a trackpad ── */
  addEventListener(
    'wheel',
    (e) => {
      if (!playing()) return; // the menu and the cards scroll
      e.preventDefault();
      cursor.by = 'wheel';
      const k = e.deltaMode === 1 ? 16 : 1; // lines → pixels
      // a mouse's wheel comes in single notches of a hundred or more, straight up or down
      const notch = !e.deltaX && Math.abs(e.deltaY * k) >= 100 && Number.isInteger(e.deltaY) && (e.wheelDeltaY || 0) % 120 === 0 ? 0.3 : 1;
      turn(e.deltaX * k * GAIN.wheel, e.deltaY * k * GAIN.wheel * notch, 20);
    },
    { passive: false },
  );
  // (a pinch would zoom the page)
  for (const g of ['gesturestart', 'gesturechange']) addEventListener(g, (e) => playing() && e.preventDefault(), { passive: false });

  /* ── thumbs: walk wherever the left one lands, look with any other, Light and Remember held ── */
  if (touch) {
    const $ = (id) => document.getElementById(id);
    const stick = $('stick'), nub = $('nub');
    const buttons = { light: $('tLight'), breath: $('tBreath') };
    const held = { light: 0, breath: 0 };
    const fingers = new Map();
    const press = (what, on) => {
      held[what] = Math.max(0, held[what] + (on ? 1 : -1));
      buttons[what].classList.toggle('held', held[what] > 0);
      if (what === 'light') light(held.light > 0);
      else keys.Space = held.breath > 0;
    };
    const over = (what, t) => {
      const b = buttons[what].getBoundingClientRect();
      return Math.hypot(t.clientX - b.x - b.width / 2, t.clientY - b.y - b.height / 2) < b.width / 2 + 6;
    };
    const dropStick = () => {
      move.x = move.y = move.mag = 0;
      keys.ShiftLeft = false;
      stick.classList.remove('on', 'run');
      // back to its resting place
      stick.style.left = stick.style.top = '';
      nub.style.transform = '';
    };
    const lift = (f) => {
      if (f.role === 'stick') dropStick();
      if (f.role === 'light' || f.also === 'light') press('light', false);
      if (f.role === 'breath' || f.also === 'breath') press('breath', false);
    };
    releases.push(() => {
      for (const f of fingers.values()) lift(f);
      fingers.clear();
      dropStick();
    });
    addEventListener('resize', () => releases[0]());
    const put = (t, b, at) => {
      const f = { role: 'look', x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, at, vx: 0, vy: 0, going: false, also: null };
      if (b) f.role = b === buttons.light ? 'light' : 'breath';
      else if (t.clientX < innerWidth * 0.45 && ![...fingers.values()].some((g) => g.role === 'stick')) {
        f.role = 'stick';
        stick.style.left = f.x0 + 'px';
        stick.style.top = f.y0 + 'px';
        nub.style.transform = '';
        stick.classList.add('on');
      }
      fingers.set(t.identifier, f);
      if (f.role === 'light' || f.role === 'breath') press(f.role, true);
      return f;
    };
    addEventListener(
      'touchstart',
      (e) => {
        if (!playing()) return;
        const b = e.target.closest?.('.tbtn');
        if (e.target.closest?.('#tPause')) {
          e.preventDefault();
          menu();
          return;
        }
        // (a phone can lose the end of a touch, to a call or a notice: whoever is no longer on the glass has let go)
        const here = new Set([...e.touches].map((t) => t.identifier));
        for (const t of e.changedTouches) here.delete(t.identifier);
        for (const [id, f] of fingers) if (!here.has(id)) fingers.delete(id), lift(f);
        for (const t of e.changedTouches) put(t, b, e.timeStamp);
        e.preventDefault();
      },
      { passive: false },
    );
    addEventListener(
      'touchmove',
      (e) => {
        if (!playing()) return;
        e.preventDefault();
        for (const t of e.changedTouches) {
          // (a thumb that came down while a card or the menu was open takes hold where it is)
          const f = fingers.get(t.identifier) || put(t, t.target.closest?.('.tbtn'), e.timeStamp);
          if (f.role === 'stick') {
            let dx = t.clientX - f.x0, dy = t.clientY - f.y0;
            const l = Math.hypot(dx, dy);
            // pushed well past the ring, and forward: hurry
            const run = dy < -Math.abs(dx) * 0.6 && l > R * (keys.ShiftLeft ? 1.15 : 1.45);
            keys.ShiftLeft = run;
            stick.classList.toggle('run', run);
            if (l > R) (dx *= R / l), (dy *= R / l);
            nub.style.transform = `translate(${dx * (run ? 1.12 : 1)}px, ${dy * (run ? 1.12 : 1)}px)`;
            move.x = dx / R;
            move.y = dy / R;
            move.mag = Math.min(1, l / R);
            continue;
          }
          // any other thumb looks, also the one that holds a button (a tap on it must not nudge the view)
          const dx = t.clientX - f.x, dy = t.clientY - f.y;
          const ms = Math.max(4, e.timeStamp - f.at);
          f.x = t.clientX;
          f.y = t.clientY;
          f.at = e.timeStamp;
          f.vx += (dx / ms - f.vx) * 0.4;
          f.vy += (dy / ms - f.vy) * 0.4;
          if (!f.going && Math.hypot(f.x - f.x0, f.y - f.y0) < (f.role === 'look' ? 3 : 9)) continue;
          const v = Math.hypot(f.vx, f.vy);
          if (f.going) turn(dx * gain(v), dy * gain(v) * 0.8, 30);
          f.going = true;
          // resting on the other button as well: both are held (attention two ways)
          const other = f.role === 'light' ? 'breath' : f.role === 'breath' ? 'light' : null;
          if (other && !f.also && v < 0.25 && over(other, t)) press((f.also = other), true);
        }
      },
      { passive: false },
    );
    const gain = (v) => {
      const k = Math.min(1, v / 1.1);
      return GAIN.thumb * (1 + 0.5 * k + 1.5 * k * k);
    };
    const end = (e) => {
      for (const t of e.changedTouches) {
        const f = fingers.get(t.identifier);
        if (!f) continue;
        fingers.delete(t.identifier);
        lift(f);
        // a quick swipe runs on a little after the thumb has left
        const v = Math.hypot(f.vx, f.vy);
        if (e.type === 'touchend' && f.going && v > 0.25 && e.timeStamp - f.at < 60) turn(f.vx * 90 * gain(v), f.vy * 60 * gain(v), 9);
      }
    };
    addEventListener('touchend', end);
    addEventListener('touchcancel', end);
  }

  /* ── once a frame ── */
  const rate = { x: 0, y: 0 };
  let rest = 0; // seconds a phone's player has walked without looking
  return {
    move,
    lock,
    release,
    turned,
    locked: isLocked,
    /** Whether the browser keeps the mouse to itself, as far as we know. */
    get refused() {
      return refused > 0;
    },
    /** Pays out the turning. steer: the player has the controls (the keys and the window's edges turn too). */
    update(dt, steer, pitch) {
      let wx = 0, wy = 0;
      if (steer) {
        wx = 1.9 * ((keys.ArrowRight || keys.KeyE ? 1 : 0) - (keys.ArrowLeft || keys.KeyQ ? 1 : 0));
        wy = 1.2 * ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0));
        if (wx || wy) turned.total += (Math.abs(wx) + Math.abs(wy)) * dt;
        // without the lock the cursor stops at the window's edge: resting it there keeps turning
        // (not if two fingers did the last turning: then the cursor only happens to lie there)
        if (!isLocked() && cursor.inside && cursor.by === 'mouse') {
          const m = Math.max(0.05, 34 / innerWidth);
          const e = Math.max(0, cursor.x - (1 - m)) / m - Math.max(0, m - cursor.x) / m;
          wx += Math.sign(e) * Math.min(1, Math.abs(e) * 1.4) ** 1.5 * 1.6;
        }
      }
      const k = 1 - Math.exp(-dt * 10);
      rate.x += (wx - rate.x) * k;
      rate.y += (wy - rate.y) * k;
      const f = 1 - Math.exp(-dt * owed.k);
      let dx = owed.x * f, dy = owed.y * f;
      owed.x -= dx;
      owed.y -= dy;
      dx += rate.x * dt * settings.look;
      dy += rate.y * dt * settings.look;
      // on a phone the view comes back to level by itself while you walk on
      rest = touch && steer && move.mag > 0.5 && performance.now() - turned.at > 1500 ? rest + dt : 0;
      if (rest > 0 && Math.abs(pitch) > 0.1) dy += Math.sign(pitch) * Math.min(1, rest) * 0.4 * dt;
      if (Math.abs(dx) + Math.abs(dy) > 1e-6) look(dx, dy);
    },
  };
};
