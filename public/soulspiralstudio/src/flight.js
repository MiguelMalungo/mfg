/*
 * Where the eye is. The page's scroll is cut into stretches (main.js measures them); each function here gives the view
 * for a place along one of them, in the words world.draw() understands.
 */
import * as THREE from 'three';
import { outline, middle } from './shapes.js';

const V3 = THREE.Vector3, RAD = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const smoother = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };

const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };

/** The largest window of the given proportion that fits in a door's opening: its middle and half its height, in the door's own metres. */
export function fitIn(k, aspect) {
  const p = outline(k), m = middle(k); let best = { x: m.x, y: m.y, h: 0.3 };
  for (let iy = 0; iy <= 24; iy++) for (let ix = -4; ix <= 4; ix++) {
    const x = m.x + (ix / 4) * m.w * 0.16, y = m.y + (iy / 24 - 0.5) * m.h * 0.8; let lo = 0.3, hi = m.h / 2;
    const ok = (h) => { for (let i = -6; i <= 6; i++) { const u = (i / 6) * h * aspect, v = (i / 6) * h; if (!inside(p, x + u, y + h) || !inside(p, x + u, y - h) || !inside(p, x + h * aspect, y + v) || !inside(p, x - h * aspect, y + v)) return false; } return true; };
    if (!ok(lo + 0.02)) continue;
    for (let n = 0; n < 10; n++) { const mid = (lo + hi) / 2; if (ok(mid)) lo = mid; else hi = mid; }
    const far = Math.abs(y - m.y) / m.h + Math.abs(x - m.x) / m.w, score = lo * (1 - 0.12 * far); if (score > (best.score || 0)) best = { x, y, h: lo, score };
  }
  return best;
}

export function makeFlight(world) {
  const { doors, arms, TALL } = world;
  let aspect = 1.6, fits = [], air = null;
  const tall = () => doors.map(() => 1), none = () => doors.map(() => 0);
  const deg = (d) => (d.yaw / RAD);
  const upright = new V3(0, 1, 0);

  /** Where to look down from, so that the road with all its doors fills the free part of the window whatever its shape: how far, how steeply, and how much the picture is moved. */
  function above(w, h, area) {
    const aw = area[2] - area[0], ah = area[3] - area[1], sq = 1 - smooth(aw / ah, 1, 1.32), e = mix(45, 58, sq) * RAD, fov = mix(38, 42, sq), tan = Math.tan((fov / 2) * RAD);
    const at = new V3(0, 0, 4), way = (sway) => { const a = 11.5 * RAD + sway * 0.17; return new V3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); };
    const back = way(0), right = new V3().crossVectors(new V3(0, 1, 0), back).normalize(), up = new V3().crossVectors(back, right), P = new V3();
    const seen = (d) => {
      const eye = at.clone().addScaledVector(back, d), b = [1e9, 1e9, -1e9, -1e9];
      const put = (x, y, z, more = 0) => { P.set(x, y, z).sub(at); const q = (h / 2) / (tan * (d - P.dot(back))), u = P.dot(right) * q, v = -P.dot(up) * q; b[0] = Math.min(b[0], u); b[1] = Math.min(b[1], v); b[2] = Math.max(b[2], u); b[3] = Math.max(b[3], v + more); };
      for (const o of doors) {
        const g = o.g.position, s = TALL * o.high0, [l, r, t, k, f] = o.box; let y = Math.atan2(eye.x - g.x, eye.z - g.z) - o.yaw; y = o.yaw + Math.atan2(Math.sin(y), Math.cos(y)) * 0.92;
        for (const i of [l * 0.96, r * 0.96]) for (const j of [0, t * 0.94]) for (const m of [k, f]) put(g.x + (i * Math.cos(y) + m * Math.sin(y)) * s, j * s, g.z + (m * Math.cos(y) - i * Math.sin(y)) * s);
        put(g.x + Math.sin(y) * o.pin, 0, g.z + Math.cos(y) * o.pin, 46);      // its name hangs below this point
      }
      for (const a of arms) for (let m = 60; m <= a.L; m += 12) { const [x, z] = a.pos(m), l = Math.hypot(x, z), far = 1 + 5.5 / l; put(x * far, 0, z * far); }
      return b;
    };
    let lo = 90, hi = 3000; for (let i = 0; i < 26; i++) { const d = Math.sqrt(lo * hi), b = seen(d); if (b[2] - b[0] <= aw && b[3] - b[1] <= ah) hi = d; else lo = d; }
    const b = seen(hi); return { d: hi, way, at, fov, off: [((area[0] + area[2]) / 2 - w / 2 - (b[0] + b[2]) / 2) / w, ((area[1] + area[3]) / 2 - h / 2 - (b[1] + b[3]) / 2) / h] };
  }

  const api = {
    /** w, h: the stage in px; area: the part of it that the map may fill, x0, y0, x1, y1. */
    size(w, h, area) { aspect = w / h; fits = doors.map((d) => fitIn(d.k, aspect)); air = above(w, h, area); },
    get upright() { return aspect < 1; }, get fits() { return fits; },

    /** Walking up to door k. p: 0 far down the road, 1 so near that its opening fills the window. */
    walk(k, p, t = 0, far = 44, lift = 0) {
      const d = doors[k], f = fits[k], fov = aspect < 1 ? 58 : 44, tan = Math.tan((fov / 2) * RAD);
      const end = (f.h * 0.965 * TALL) / tan, M = aspect < 1 ? far * 1.12 : far;
      const m = M * Math.pow(end / M, p);
      const r = d.way.pos(Math.min(m, d.far)), g = d.g.position;
      const n = [Math.sin(d.yaw), Math.cos(d.yaw)], side = [Math.cos(d.yaw), -Math.sin(d.yaw)];      // out of the door, and along it
      const w = smooth(m, M * 0.62, end * 1.5), cx = f.x * TALL, cy = f.y * TALL;                      // how far the eye has come round to stand square before the opening
      const bob = Math.sin(m * 2.1) * 0.05 * smooth(m, 7, 16);
      const eye = new V3(mix(r[0], g.x + n[0] * m + side[0] * cx, w), mix(7.2, cy, smooth(w, 0.1, 1)) + bob, mix(r[1], g.z + n[1] * m + side[1] * cx, w));
      const q = d.way.pos(d.s ? 3 : 0), at = new V3(mix(q[0], g.x - n[0] * 6 + side[0] * cx, w), mix((aspect < 1 ? 6.4 : 5.6) + lift, cy, w), mix(q[1], g.z - n[1] * 6 + side[1] * cx, w));
      const holes = none(); holes[k] = smooth(p, 0.56, 0.78);
      const lead = 13, ws = Math.max(m - lead, -14), wp = d.way.pos(ws), wd = d.way.dir(ws);
      return { eye, at, fov, sun: [deg(d) + 16, 19], focus: new V3(mix(wp[0], g.x, 0.6), 0, mix(wp[1], g.z, 0.6)), span: 46,
        walk: { pos: new V3(wp[0], 0, wp[1]), turn: Math.atan2(wd[0], wd[1]), phase: -m / 5.4 }, holes, tall: tall(), face: none(), open: 1, near: none().map((_, i) => (i === k ? smooth(m, 40, 14) : 0)), to: k, left: m, fog: [90, 420], t };      // to, left: which door, and how many metres are left to it
    },

    /** The whole road from the air, the doors turned to whoever looks. sway: -1..1 round it. */
    map(sway = 0, stir = none(), t = 0) {
      return { eye: air.at.clone().addScaledVector(air.way(sway), air.d), at: air.at, fov: air.fov, off: air.off, sun: [215, 33], focus: new V3(0, 0, 0), span: 150, walk: null, holes: none(), tall: doors.map((d, i) => d.high0 * (1 + (stir[i] || 0) * 0.09)), face: doors.map(() => 0.92), stir, open: 1, near: none(), fog: [air.d * 2, air.d * 5], t };
    },

    /** Between a place on the ground and the air: w 0 is a, 1 is b. Heights grow by the same share each moment, so it never lurches. */
    between(a, b, w) {
      if (w <= 0) return a; if (w >= 1) return b;
      const e = smoother(w), y = a.eye.y * Math.pow(b.eye.y / a.eye.y, e), u = (y - a.eye.y) / (b.eye.y - a.eye.y), la = smooth(w, 0, 0.8);
      const eye = new V3(mix(a.eye.x, b.eye.x, u), y, mix(a.eye.z, b.eye.z, u));
      const lu = smooth(u, 0.015, 0.92), at = new V3(mix(a.at.x, b.at.x, lu), mix(a.at.y, b.at.y, smooth(w, 0, 0.5)), mix(a.at.z, b.at.z, lu));      // the door stays before the eye until it is high
      const turn = ((b.sun[0] - a.sun[0] + 540) % 360) - 180, arr = (p, q) => p.map((x, i) => mix(x, q[i], smooth(w, 0.12, 0.92)));
      return { ...a, eye, at, fov: mix(a.fov, b.fov, la), off: [0, 1].map((i) => mix(a.off?.[i] || 0, b.off?.[i] || 0, lu)), sun: [a.sun[0] + turn * smooth(w), mix(a.sun[1], b.sun[1], smooth(w))], focus: a.focus.clone().lerp(b.focus, smooth(w, 0.1, 0.8)), span: mix(a.span, b.span, smooth(w, 0, 0.7)),
        walk: w < 0.35 ? a.walk : null, holes: a.holes.map((x) => x * (1 - smooth(w, 0, 0.25))), tall: arr(a.tall, b.tall), face: arr(a.face, b.face), stir: b.stir, near: a.near.map((x) => x * (1 - w)), open: 1, fog: [mix(a.fog[0], b.fog[0], u), mix(a.fog[1], b.fog[1], u)] };
    },

    /** The end: from right above whoever walks here, up until the road is the mark. u 0..1; free: the share of an upright window above the last words. */
    rise(u, t = 0, free = 0.4) {
      const arm = arms[0], start = arm.pos(arm.L), out = arm.dir(arm.L), up = aspect < 1;      // they come in from the blank paper to where the road begins
      const go = up ? mix(60, -5, smooth(u, 0.5, 0.85)) : mix(44, -5, smooth(u, 0, 0.5)),      // upright, the road waits until the words have gone by
        wx = start[0] - out[0] * go, wz = start[1] - out[1] * go;
      const fov = 40, tan = Math.tan((fov / 2) * RAD), whole = up ? 236 / (2 * tan * Math.min(aspect * 0.8, free - 0.07)) : 128 / tan;
      const low = 27, y = low * Math.pow(whole / low, smoother(u, 0.18, 1)), k = Math.pow(clamp((y - low) / (whole - low)), 1.1);
      const a = -0.35 + u * 0.5 + t * 0.012, ux = Math.sin(a), uz = -Math.cos(a), rx = -uz, rz = ux;       // up and right on the sheet, as the window sees them
      const half = y * tan, sx = up ? 0 : half * aspect * mix(0.14, 0.42, smooth(k, 0, 0.6)), sy = up ? -half * mix(0.35, 1 - free, k) : half * 0.3 * (1 - k);
      const cx = mix(wx, 0, k) - rx * sx + ux * sy, cz = mix(wz, 0, k) - rz * sx + uz * sy;
      const wd = [-out[0], -out[1]];
      return { eye: new V3(cx, y, cz), at: new V3(cx, 0, cz), up: new V3(ux, 0, uz), fov, sun: [Math.atan2(-ux, -uz) / RAD + 24, mix(25, 34, k)], focus: new V3(mix(wx, 0, smooth(k, 0.1, 0.5)), 0, mix(wz, 0, smooth(k, 0.1, 0.5))), span: mix(44, 150, smooth(k, 0.1, 0.5)),
        walk: { pos: new V3(wx, 0, wz), turn: Math.atan2(-wd[0], -wd[1]), phase: -go / 5.4 + t * (u > 0.93 ? 0 : 0) }, holes: none(), tall: tall().map(() => 1 - smooth(u, 0.5, 0.92) * 0.985), face: none(), open: 1, near: none(), fog: [1200, 2600], t, here: new V3(wx, 0, wz) };
    },
  };
  return api;
}
