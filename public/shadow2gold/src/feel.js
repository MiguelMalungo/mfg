import * as THREE from 'three';

/*
 * How the game is held (2026-12-23): the player's own settings, a game controller, the mouse where a browser will not
 * let a page hold it, and the spark that shows the way to someone who has been wandering.
 */

/* ── settings: kept in their own slot, so "Start again" does not touch them and they never touch the progress ── */
const KEY = new URLSearchParams(location.search).has('test') ? 'st2g.set.test.v1' : 'st2g.set.v1';
const DEFAULTS = { look: 1, bright: 1, sway: 1, words: 1 };
const LIMITS = { look: [0.4, 2.4], bright: [0.7, 1.8], sway: [0, 1], words: [1, 1e6] };
const readSettings = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
    const out = { ...DEFAULTS };
    for (const k in DEFAULTS) if (Number.isFinite(d[k])) out[k] = Math.min(LIMITS[k][1], Math.max(LIMITS[k][0], d[k]));
    return out;
  } catch {
    return { ...DEFAULTS };
  }
};
export const settings = readSettings();
const setSetting = (k, v) => {
  settings[k] = v;
  try {
    localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {}
};
/** The rows on the pause card. T: SETTINGS in texts.js. */
export const buildSettings = (root, T, onChange = () => {}) => {
  const slider = (k, min, max, step) => {
    const row = document.createElement('label');
    row.className = 'set';
    row.innerHTML = `<span>${T[k]}</span><input type="range" min="${min}" max="${max}" step="${step}" aria-label="${T[k]}" />`;
    const i = row.querySelector('input');
    i.value = settings[k];
    i.addEventListener('input', () => (setSetting(k, Number(i.value)), onChange(k)));
    // (a press on the card's own things must not reach the game behind it)
    for (const e of ['mousedown', 'touchstart', 'touchmove', 'keydown']) i.addEventListener(e, (x) => x.stopPropagation(), { passive: true });
    root.appendChild(row);
  };
  const cycle = (k, options) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'set set-b';
    const show = () => (b.innerHTML = `<span>${T[k]}</span><i>${options[Math.max(0, options.findIndex(([v]) => v === settings[k]))][1]}</i>`);
    const next = (e) => {
      e.preventDefault();
      e.stopPropagation();
      const at = options.findIndex(([v]) => v === settings[k]);
      setSetting(k, options[(at + 1) % options.length][0]);
      show();
      onChange(k);
    };
    b.addEventListener('click', next);
    b.addEventListener('touchend', next, { passive: false });
    show();
    root.appendChild(b);
  };
  slider('look', ...LIMITS.look, 0.1);
  slider('bright', ...LIMITS.bright, 0.05);
  cycle('sway', T.swayIs);
  cycle('words', T.wordsAre);
};

/* ── a game controller ── */
/** on: { press, release, leave, turn, pause, first }. read(look) is called every frame, also while paused. */
export const makePad = (on) => {
  const pad = { lx: 0, ly: 0, hurry: false, used: false };
  const was = [];
  const dz = (v) => (Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84);
  let dead = !navigator.getGamepads;
  pad.read = (dt, look) => {
    pad.lx = pad.ly = 0;
    pad.hurry = false;
    if (dead) return;
    let gp = null;
    try {
      for (const p of navigator.getGamepads()) if (p?.connected && p.axes.length >= 4 && p.buttons.length >= 10) gp ??= p;
    } catch {
      dead = true; // (a page inside another may not be allowed to ask)
    }
    if (!gp) return;
    const [x, y, u, v] = gp.axes.map(dz);
    pad.lx = x;
    pad.ly = y;
    // slow near the middle, for aiming; quick at the edge, for turning round
    if (u || v) look(u * (0.35 + 0.65 * Math.abs(u)) * 2.9 * dt, v * (0.35 + 0.65 * Math.abs(v)) * 1.9 * dt);
    const down = (i) => !!gp.buttons[i]?.pressed;
    const hit = (i) => {
      const d = down(i), first = d && !was[i], up = !d && was[i];
      was[i] = d;
      return first ? 1 : up ? -1 : 0;
    };
    if (!pad.used && (x || y || u || v || gp.buttons.some((b) => b.pressed))) {
      pad.used = true;
      on.first();
    }
    const a = hit(0);
    if (a > 0) on.press();
    if (a < 0) on.release();
    if (hit(1) > 0) on.leave();
    if (hit(3) > 0) on.turn();
    if (hit(9) > 0) on.pause();
    pad.hurry = down(6) || down(7) || down(5) || down(10);
  };
  return pad;
};

/*
 * The spark. The alchemists saw sparks of light in the black matter, scintillae, and Jung took them for the small lights
 * of awareness in the dark of the unconscious (CW 8, "On the Nature of the Psyche"). One leaves the flask for someone who
 * has gone a while without getting anywhere, runs ahead along the corridor toward what waits, and goes out.
 */
export const makeSpark = (scene) => {
  const N = 110;
  const pos = new Float32Array(N * 3), life = new Float32Array(N * 2).fill(1), vel = new Float32Array(N * 3), span = new Float32Array(N).fill(1);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('life', new THREE.BufferAttribute(life, 2)); // age 0..1, size
  const mat = new THREE.ShaderMaterial({
    uniforms: { px: { value: innerHeight } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute vec2 life; uniform float px; varying vec2 vL;
      void main() {
        vL = life;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = life.x >= 1.0 ? 0.0 : max(1.5, px * 0.11 * life.y / max(-mv.z, 0.12));
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vL;
      void main() {
        if (vL.x >= 1.0) discard;
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float core = smoothstep(0.24, 0.05, r), glow = pow(max(0.0, 1.0 - r), 2.6);
        float a = (1.0 - vL.x) * (1.0 - vL.x);
        gl_FragColor = vec4((vec3(5.0, 2.7, 0.9) * core + vec3(0.55, 0.22, 0.05) * glow) * a, 1.0);
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  points.renderOrder = 6;
  points.visible = false;
  scene.add(points);
  const st = { on: false, s: 0, len: 1, rest: 0, next: 1 };
  let path = null;
  const p = new THREE.Vector3();
  const shed = (i, x, y, z, size, seconds, spread) => {
    pos.set([x, y, z], i * 3);
    vel.set([(Math.random() - 0.5) * spread, (Math.random() - 0.3) * spread, (Math.random() - 0.5) * spread], i * 3);
    life.set([0, size], i * 2);
    span[i] = seconds;
  };
  return {
    points,
    st,
    /** through: THREE.Vector3s, the first in the flask. */
    go(through) {
      path = new THREE.CatmullRomCurve3(through, false, 'centripetal');
      Object.assign(st, { on: true, s: 0, len: path.getLength(), rest: 0 });
      points.visible = true;
    },
    update(dt, t) {
      if (!points.visible) return;
      mat.uniforms.px.value = innerHeight * Math.min(devicePixelRatio || 1, 2);
      if (st.on) {
        // it starts slowly out of the glass, runs, and lingers at the end of its way
        st.s = Math.min(st.len, st.s + dt * 2.5 * Math.min(1, 0.25 + st.s * 1.6) * Math.min(1, 0.22 + (st.len - st.s) * 1.1));
        path.getPointAt(Math.min(1, st.s / st.len), p);
        const w = Math.min(1, st.s);
        p.x += 0.07 * w * Math.sin(t * 2.3) + 0.03 * w * Math.sin(t * 5.1);
        p.y += 0.06 * w * Math.sin(t * 1.9 + 1.0) + 0.02 * w * Math.sin(t * 6.3);
        shed(0, p.x, p.y, p.z, 1.15 + 0.2 * Math.sin(t * 17), 1e3, 0); // the spark itself: always the first point
        st.next -= dt * 34;
        while (st.next < 0) {
          st.next += 1;
          st.at = 1 + ((st.at ?? 0) % (N - 1));
          shed(st.at, p.x, p.y, p.z, 0.16 + Math.random() * 0.34, 0.9 + Math.random() * 1.5, 0.16);
        }
        if (st.s >= st.len - 0.02) st.rest += dt;
        if (st.rest > 1.6) {
          st.on = false;
          life[0] = 1;
          for (let i = 0; i < 16; i++) shed((st.at = 1 + (st.at % (N - 1))), p.x, p.y, p.z, 0.2 + Math.random() * 0.4, 0.8 + Math.random() * 1.2, 0.6);
        }
      }
      let alive = st.on;
      for (let i = 1; i < N; i++) {
        if (life[i * 2] >= 1) continue;
        alive = true;
        life[i * 2] = Math.min(1, life[i * 2] + dt / span[i]);
        for (let k = 0; k < 3; k++) pos[i * 3 + k] += vel[i * 3 + k] * dt;
        vel[i * 3 + 1] -= 0.12 * dt; // the spent ones sink
      }
      geo.attributes.position.needsUpdate = geo.attributes.life.needsUpdate = true;
      points.visible = alive;
    },
  };
};

/*
 * How wide the eye sees. 58 degrees from top to bottom as always; but a window taller than it is wide saw a slit 28 degrees
 * across, too narrow to walk by. There the view opens until it is about 50 across, as far as 76 from top to bottom.
 */
export const fovFor = (aspect) => Math.min(76, Math.max(58, (Math.atan(Math.tan((25.5 * Math.PI) / 180) / aspect) * 360) / Math.PI));
