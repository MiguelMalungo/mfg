import * as THREE from 'three';
import { painted, tileFbm } from './textures.js';

/*
 * The smith's work on the lantern (lantern.js puts it together and makes it live): how its metal is turned,
 * framed and pierced, and what old bronze and old glass do with light.
 *
 * Every piece carries, beside its place and its direction, two things of its own:
 *   age   1 = an edge that hands and cloth have rubbed bright, 0 = plain, -1 = a hollow that keeps the dirt
 *   skin  where on the metal it lies, in metres (across, up), so its stains are drawn at one size everywhere
 *
 * Nothing on it is finer than about two and a half millimetres: held where it is held, that is two points of
 * an ordinary screen. Finer work breaks into dashes as the lantern swings.
 */

const HEX = Math.PI / 3;

/** Gives a stock shape its age and its skin (from its own uvs, `size` metres across and up). */
export const aged = (geo, age = 0, size = [0.1, 0.1]) => {
  const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, uv = g.attributes.uv, n = P.count;
  const a = new Float32Array(n), s = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    a[i] = typeof age === 'function' ? age(P.getX(i), P.getY(i), P.getZ(i)) : age;
    s[i * 2] = uv ? uv.getX(i) * size[0] : P.getX(i);
    s[i * 2 + 1] = uv ? uv.getY(i) * size[1] : P.getY(i);
  }
  g.setAttribute('age', new THREE.BufferAttribute(a, 1));
  g.setAttribute('skin', new THREE.BufferAttribute(s, 2));
  return g;
};

/**
 * A drawn profile [[out, up, round?], ...] made ready to be carried round: straight runs keep one direction,
 * a corner with `round` (metres) is really rounded, one without stays sharp.
 * Gives runs [[from, to], ...] of { x, y, nx, ny, w (its age), s (the way along) }.
 */
const profile = (pts) => {
  const n = pts.length, dir = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dy) || 1e-9;
    dir.push([dx / l, dy / l, l]);
  }
  const runs = [];
  let s = 0, last = null;
  const to = (x, y, nx, ny, w) => {
    const p = { x, y, nx, ny, w, s: 0 };
    if (last) (s += Math.hypot(x - last.x, y - last.y)), (p.s = s);
    return p;
  };
  const go = (p) => {
    if (last) runs.push([last, p]);
    last = p;
  };
  for (let i = 0; i < n; i++) {
    const [x, y, q = 0] = pts[i], a = dir[i - 1], b = dir[i];
    if (!a || !b) {
      const d = a || b;
      go(to(x, y, d[1], -d[0], 0));
      continue;
    }
    const bend = a[0] * b[1] - a[1] * b[0]; // above zero: it turns inward, an edge; below: a hollow
    const w = Math.max(-1, Math.min(1, bend * 1.5));
    if (q > 0) {
      const c = Math.min(q, a[2] * 0.48, b[2] * 0.48), M = 3;
      for (let k = 0; k <= M; k++) {
        const t = k / M, u = 1 - t;
        const px = u * u * (x - a[0] * c) + 2 * u * t * x + t * t * (x + b[0] * c), py = u * u * (y - a[1] * c) + 2 * u * t * y + t * t * (y + b[1] * c);
        const nx = u * a[1] + t * b[1], ny = -(u * a[0] + t * b[0]), l = Math.hypot(nx, ny) || 1;
        go(to(px, py, nx / l, ny / l, w * (k === 0 || k === M ? 0.25 : 1)));
      }
    } else {
      go(to(x, y, a[1], -a[0], w * 0.6));
      last = { ...last, nx: b[1], ny: -b[0] };
    }
  }
  return runs;
};

const built = () => ({ pos: [], nor: [], uv: [], skin: [], age: [] });
const finish = (o) => {
  const g = new THREE.BufferGeometry();
  for (const [k, name, size] of [['pos', 'position', 3], ['nor', 'normal', 3], ['uv', 'uv', 2], ['skin', 'skin', 2], ['age', 'age', 1]]) g.setAttribute(name, new THREE.Float32BufferAttribute(o[k], size));
  return g;
};

/**
 * A six-sided moulding: the profile [[corner radius, height, round?], ...] from the outside bottom round to the
 * top, carried round six flat sides whose corners are really rounded. soft: the profile is one curve, not a row
 * of steps. uv: across one side, and along the profile. sides: which of the six (a post stands at `side`·60°+30°).
 */
export const hexMould = (prof, { soft = false, lace = null, sides = [0, 1, 2, 3, 4, 5], corner = 0.0036, edge = 0.8 } = {}) => {
  let runs = profile(prof);
  if (soft) {
    // one curve: the directions meet half way
    for (let i = 0; i < runs.length - 1; i++) {
      const a = runs[i][1], b = runs[i + 1][0], x = a.nx + b.nx, y = a.ny + b.ny, l = Math.hypot(x, y) || 1;
      a.nx = b.nx = x / l;
      a.ny = b.ny = y / l;
      a.w = b.w = 0;
    }
  }
  const total = runs[runs.length - 1][1].s, o = built(), M = 2;
  // across one side: half the corner before it, the flat, half the corner after it
  const across = (r) => {
    const c = Math.min(corner, r * 0.14), q = c / 0.57735, ap = r * 0.866025, list = [];
    for (let k = -M; k <= M; k++) {
      if (!k) continue;
      const t = ((Math.abs(k) - 1) / (M - 1)) * (Math.PI / 6), sg = Math.sign(k);
      list.push([(r / 2 - c + q * Math.sin(t)) * sg, ap - q * (1 - Math.cos(t)), t * sg, Math.abs(k) === M ? edge : 0]);
    }
    return list;
  };
  const put = (p, side, k) => {
    const [along, out, tilt, rub] = across(p.x)[k], mid = Math.PI / 6 + (side + 0.5) * HEX;
    const c = Math.cos(mid), s = Math.sin(mid), nc = Math.cos(mid + tilt), ns = Math.sin(mid + tilt);
    o.pos.push(c * out - s * along, p.y, s * out + c * along);
    o.nor.push(nc * p.nx, p.ny, ns * p.nx);
    const u = Math.min(1, Math.max(0, along / Math.max(p.x, 1e-6) + 0.5));
    o.uv.push(lace ? lace[0] + (lace[1] - lace[0]) * u : 0, p.s / total);
    o.skin.push(along + side * 0.093, p.s + 0.031);
    // (a rubbed corner only where the metal stands out: not across a hollow or on a flat top)
    o.age.push(Math.max(-1, Math.min(1, p.w + rub * Math.abs(p.nx) * (p.w < 0 ? 0.4 : 1))));
  };
  for (const [a, b] of runs)
    for (const side of sides)
      for (let k = 0; k < 2 * M - 1; k++) {
        put(a, side, k), put(b, side, k), put(a, side, k + 1);
        put(a, side, k + 1), put(b, side, k), put(b, side, k + 1);
      }
  return finish(o);
};

/** A round piece turned on the lathe, from the same kind of profile. */
export const turned = (prof, n = 24) => {
  const o = built();
  const put = (p, i) => {
    const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    o.pos.push(c * p.x, p.y, s * p.x);
    o.nor.push(c * p.nx, p.ny, s * p.nx);
    o.uv.push(0, 0);
    o.skin.push((i / n) * 0.11, p.s + 0.017);
    o.age.push(p.w);
  };
  for (const [a, b] of profile(prof))
    for (let i = 0; i < n; i++) {
      put(a, i), put(b, i), put(a, i + 1);
      put(a, i + 1), put(b, i), put(b, i + 1);
    }
  return finish(o);
};

/**
 * A moulded frame round an opening, mitred at its corners: the profile [[inset, depth, round?], ...] runs from its
 * outer edge to its inner one. It lies in the plane x, y and looks along z. `rail`: how much wider the rails (head
 * and foot) are than the stiles.
 */
export const framed = (W, H, prof, rail = 1) => {
  const o = built();
  const put = (p, e, end) => {
    const hw = W / 2 - p.x, hh = H / 2 - p.x * rail;
    // the four sides, each from corner to corner; `in` points to the opening
    const [x, y, ix, iy] = [[-end * hw, -hh, 0, 1], [hw, -end * hh, -1, 0], [end * hw, hh, 0, -1], [-hw, end * hh, 1, 0]][e];
    o.pos.push(x, y, p.y);
    // (the profile lies on its side here: its "out" is the way in, its "up" the way to the eye)
    o.nor.push(-p.nx * ix, -p.nx * iy, -p.ny);
    o.uv.push(0, 0);
    o.skin.push(e & 1 ? p.s : x, e & 1 ? y : p.s);
    o.age.push(-p.w); // (and what turns down here is an edge, not a hollow)
  };
  for (const [a, b] of profile(prof))
    for (let e = 0; e < 4; e++) {
      put(a, e, -1), put(b, e, -1), put(a, e, 1);
      put(a, e, 1), put(b, e, -1), put(b, e, 1);
    }
  return finish(o);
};

/** A thin raised rib along a corner of a six-sided piece: the profile's points, `half` metres wide to each side. */
export const ribs = (prof, half = 0.0021, high = 0.0013) => {
  const o = built(), runs = profile(prof);
  for (const [a, b] of runs) {
    // (one curve again)
    const put = (p, side, k) => {
      const ang = Math.PI / 6 + side * HEX, c = Math.cos(ang), s = Math.sin(ang), t = (k * Math.PI) / 5;
      const w = Math.sin(t) * half * Math.min(1, 0.45 + p.x * 11), h = (Math.cos(t) - 0.35) * high;
      const r = p.x * 0.985 + p.nx * h, y = p.y + p.ny * h;
      o.pos.push(c * r - s * w, y, s * r + c * w);
      const nn = Math.cos(t), nt = Math.sin(t);
      o.nor.push(c * p.nx * nn - s * nt, p.ny * nn, s * p.nx * nn + c * nt);
      o.uv.push(0, 0);
      o.skin.push(w + side * 0.05, p.s);
      o.age.push(k ? -0.15 : 0.85);
    };
    for (let side = 0; side < 6; side++)
      for (let k = -2; k < 2; k++) {
        put(a, side, k), put(b, side, k), put(a, side, k + 1);
        put(a, side, k + 1), put(b, side, k), put(b, side, k + 1);
      }
  }
  return finish(o);
};

/* ───────── the metal's own picture ───────── */

/** Old bronze: r = where it has gone dark, g = where the green sits, b = fine wear and pits; and how it is dented (a second picture). Tiles. */
let metal = null;
export const metalMaps = () => {
  if (metal) return metal;
  const S = 256, N = S * S, data = new Uint8Array(N * 4), dent = new Float32Array(N), slope = new Uint8Array(N * 4);
  const age = tileFbm(3, 5, 301), green = tileFbm(5, 5, 302), warp = tileFbm(3, 3, 303), dust = tileFbm(26, 3, 304), beat = tileFbm(7, 3, 306), pit = tileFbm(40, 2, 307);
  const put = (v) => Math.max(0, Math.min(1, v)) * 255;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const u = x / S, v = y / S, w = (warp(u, v) - 0.5) * 0.14, k = y * S + x, i = k * 4;
      data[i] = put(0.5 + (age(u + w, v - w) - 0.5) * 2);
      data[i + 1] = put(0.5 + (green(u - w, v + w) - 0.5) * 2.2);
      data[i + 2] = put(0.5 + (dust(u, v) - 0.5) * 1.5);
      data[i + 3] = 255;
      // beaten and cast, never quite flat; here and there a pit
      dent[k] = beat(u + w * 0.5, v) * 1.0 + dust(u, v) * 0.1 - Math.max(0, pit(u, v) - 0.68) * 0.9;
    }
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const k = y * S + x, r = y * S + ((x + 1) % S), l = y * S + ((x + S - 1) % S), d = ((y + 1) % S) * S + x, t = ((y + S - 1) % S) * S + x;
      slope[k * 4] = put(0.5 - (dent[r] - dent[l]) * 2.6);
      slope[k * 4 + 1] = put(0.5 - (dent[d] - dent[t]) * 2.6);
      slope[k * 4 + 2] = 255;
      slope[k * 4 + 3] = 255;
    }
  const tex = (d) => {
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };
  return (metal = { stain: tex(data), dent: tex(slope) });
};

/* ───────── the pierced work ───────── */

/** One pane's opening, and one side of the dome: metres. The picture is drawn in these measures. */
export const PANE = { w: 0.0508, h: 0.166 };

/**
 * The pierced work (white = metal, black = hole). Left half: one side of the dome, from the eave (the foot of the
 * picture) to its collar; right half: one pane. `width(s)` gives how wide the dome's side is, s (0 to 1) of the way
 * up, and `rise` how long that way is, both in metres, so that what is drawn there comes out in its true shape.
 */
export const laceTexture = (width, rise) => {
  const P = 320, W = P * 2, H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, P, H);
  g.fillStyle = '#000';
  g.fillRect(P, 0, P, H);
  g.lineCap = g.lineJoin = 'round';

  /** Fills a closed shape given in millimetres, through `at` (millimetres → the picture). */
  const shape = (at, pts, colour) => {
    g.fillStyle = colour;
    g.beginPath();
    pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](...at(x, y)));
    g.closePath();
    g.fill();
  };
  // a leaf with its stalk at (x, y), `long` in the direction a (0 = up), `wide` across its fullest place; hook bends its tip
  const leaf = (x, y, a, long, wide, hook = 0) => {
    const out = [], N = 14;
    for (const s of [1, -1])
      for (let i = 0; i <= N; i++) {
        const t = s > 0 ? i / N : 1 - i / N, w = (wide / 2) * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.85) * s, l = t * long, b = hook * t * t;
        const px = w + b, py = l;
        out.push([x + Math.cos(a) * px + Math.sin(a) * py, y - Math.sin(a) * px + Math.cos(a) * py]);
      }
    return out;
  };
  // a line of real width, `a` at its start and `b` at its end
  const band = (pts, a, b = a) => {
    const l = [], r = [], n = pts.length;
    pts.forEach(([x, y], i) => {
      const [x0, y0] = pts[Math.max(0, i - 1)], [x1, y1] = pts[Math.min(n - 1, i + 1)], d = Math.hypot(x1 - x0, y1 - y0) || 1, w = (a + ((b - a) * i) / (n - 1)) / 2;
      l.push([x - ((y1 - y0) / d) * w, y + ((x1 - x0) / d) * w]);
      r.unshift([x + ((y1 - y0) / d) * w, y - ((x1 - x0) / d) * w]);
    });
    return [...l, ...r];
  };
  const round = (x, y, r, squash = 1) => Array.from({ length: 24 }, (_, i) => [x + Math.cos((i / 24) * Math.PI * 2) * r, y + Math.sin((i / 24) * Math.PI * 2) * r * squash]);

  /* the dome: a row of dots, a palmette, three small leaves */
  {
    const L = rise * 1000;
    const at = (x, y) => [P / 2 + (x / (width(Math.min(1, y / L)) * 1000)) * P, H - (y / L) * H];
    const cut = (pts) => shape(at, pts, '#000');
    // (no two holes over one: a row of dots and a curve make a face)
    for (const x of [-26.6, -13.3, 0, 13.3, 26.6]) cut(round(x, 13.2, 2.7));
    // the palmette
    cut(leaf(0, 31.6, 0, 19.5, 7.0));
    for (const s of [-1, 1]) {
      cut(leaf(s * 3.3, 29.6, s * 0.6, 18.4, 6.0, s * 1.5));
      cut(leaf(s * 5.0, 26.0, s * 1.16, 15.6, 5.0, s * 1.8));
      cut(leaf(s * 5.6, 56.5, s * 0.12, 8.6, 3.6));
    }
    cut(round(0, 25.2, 2.3));
    cut(leaf(0, 57.2, 0, 11.4, 3.9));
    cut(round(0, 75.6, 1.9));
  }

  /* the pane: two brackets that meet in an arch at its head, and two more, upside down, at its foot */
  {
    const w = PANE.w * 1000, h = PANE.h * 1000;
    g.save();
    g.beginPath();
    g.rect(P, 0, P, H);
    g.clip();
    for (const up of [1, -1])
      for (const s of [-1, 1]) {
        // millimetres from the corner of the opening: x inward, y away from the rail
        const at = (x, y) => [P + ((s < 0 ? x : w - x) / w) * P, ((up > 0 ? y : h - y) / h) * H];
        const half = w / 2, k = up > 0 ? 1 : 0.92;
        // the bracket's edge, from the stile to the middle: a cusp, a long swelling curve, a second cusp, the point
        const edge = [];
        const bez = (a, b, c2, d) => {
          for (let i = 0; i <= 16; i++) {
            const t = i / 16, q = 1 - t;
            edge.push([0, 1].map((j) => q * q * q * a[j] + 3 * q * q * t * b[j] + 3 * q * t * t * c2[j] + t * t * t * d[j]));
          }
        };
        bez([0, 39 * k], [2.2, 37.5 * k], [3.4, 35 * k], [3.2, 32 * k]);
        bez([3.2, 32 * k], [3.4, 25.5 * k], [8, 24.6 * k], [12.2, 23.4 * k]);
        bez([12.2, 23.4 * k], [17.6, 21.6 * k], [18.2, 17.4 * k], [17.2, 14.2 * k]);
        bez([17.2, 14.2 * k], [20.6, 13.4 * k], [half - 1.6, 9.4 * k], [half + 0.2, 2.6]);
        const all = [[-1, -1], [-1, 39 * k], ...edge, [half + 0.2, -1]];
        shape(at, all, '#000');
        const bend = (pts) => pts.map(([x, y]) => [x, y * k]);
        // inside a rim that follows the edge: a vine that rolls up in the corner, a smaller one toward the point
        // and another down the stile, each ending in a bud, with leaves in the gaps they leave
        const coil = (cx, cy, r0, r1, from, turns, way = 1) => Array.from({ length: 49 }, (_, i) => {
          const t = i / 48, a = from + way * t * turns * Math.PI * 2, r = r0 + (r1 - r0) * Math.pow(t, 0.85);
          return [cx + Math.sin(a) * r, cy + Math.cos(a) * r];
        });
        const vine = (pts, a, b = a) => shape(at, bend(band(pts, a, b)), '#fff');
        const bud = (x, y, r) => shape(at, bend(round(x, y, r)), '#fff');
        const twig = (...q) => shape(at, bend(leaf(...q)), '#fff');
        vine(coil(9.3, 10.2, 6.5, 2.3, 3.6, 1.32), 2.0, 1.5);
        bud(9.6, 10.0, 1.9);
        vine(coil(18.6, 6.7, 3.7, 1.2, 4.4, 1.2, 1), 1.8, 1.4);
        bud(18.6, 6.7, 1.25);
        vine(coil(6.6, 21.4, 3.3, 1.1, 2.6, 1.15, -1), 1.8, 1.4);
        bud(6.6, 21.4, 1.2);
        vine([[1.4, 33], [2.4, 29], [3.4, 26.4], [4.6, 24.4]], 1.8);
        vine([[13.6, 14.6], [14.8, 17], [15.2, 19.4], [14.6, 22]], 1.8, 2.2);
        vine([[9.6, 23.2], [11.4, 20.6], [13, 17.4]], 1.7);
        twig(4.4, 5.4, 3.9, 5.6, 2.6);
        twig(13.4, 5.6, 2.7, 5.0, 2.4);
        twig(3.6, 15.4, 5.2, 3.6, 2.2);
        twig(13.4, 12.4, 1.6, 4.4, 2.4);
        twig(9.0, 17.0, 0.2, 2.6, 2.0);
        shape(at, band([...edge], 3.2, 3.2), '#fff');
      }
    // where the two meet hangs a drop
    for (const up of [1, -1]) shape((x, y) => [P + (x / w) * P, ((up > 0 ? y : h - y) / h) * H], leaf(w / 2, -1, 0, up > 0 ? 12.5 : 11, 4.6), '#fff');
    // the opening's own rim
    g.strokeStyle = '#fff';
    g.lineWidth = 9;
    g.strokeRect(P + 3, 3, P - 6, H - 6);
    g.restore();
  }
  const t = painted(c);
  t.anisotropy = 8;
  t.userData = { canvas: c };
  return t;
};

/* ───────── the light of the flame, inside a cage ───────── */

/**
 * The flame shines out through six windows only. How much of it reaches the point P of the lantern from
 * inside (1: it stands in the cage), so that the foot and the rim lie dark where the frame hides it.
 */
const THROUGH = /* glsl */ `
  uniform vec3 flameIn;
  // the dish the flame stands in keeps its light off all that lies below: the dish's own foot, the floor, the splayed foot
  float dish(vec3 P) {
    float h = flameIn.y - P.y;
    return h < 0.0176 ? 1.0 : mix(0.13, 1.0, smoothstep(0.020, 0.042, length(P.xz) * 0.0176 / h));
  }
  float through(vec3 P) {
    vec3 d = P - flameIn;
    float side = floor((atan(d.z, d.x) - 0.5235988) / 1.0471976) + 0.5, mid = 0.5235988 + side * 1.0471976;
    vec2 n = vec2(cos(mid), sin(mid));
    float k = 0.0655 / max(dot(d.xz, n), 1e-4);
    if (k >= 1.0) return 1.0;
    vec3 X = flameIn + d * k;
    float lat = abs(dot(X.xz, vec2(-n.y, n.x)));
    float top = 0.060 - 0.026 * smoothstep(0.004, 0.022, lat), foot = -0.093 + 0.024 * smoothstep(0.004, 0.022, lat);
    return smoothstep(0.027, 0.02, lat) * smoothstep(foot - 0.007, foot + 0.007, X.y) * smoothstep(top + 0.007, top - 0.007, X.y);
  }`;

/** Bronze, brass and the pierced work: old metal lit by the flame inside it. One shader for all (`lace`: with holes). */
export const metalMaterial = (uniforms, { color, metalness = 0.7, patina = 1, lace = null }) => {
  const maps = metalMaps();
  // (the pierced sheets are laid over what is behind them with soft edges: the picture has no other smoothing for them)
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.52, metalness, envMapIntensity: 1.15, side: lace ? THREE.DoubleSide : THREE.FrontSide, transparent: !!lace, depthWrite: true });
  if (lace) m.defines = { ...m.defines, LACE: '' };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms, { metalMap: { value: maps.stain }, dentMap: { value: maps.dent }, patina: { value: patina } });
    if (lace) sh.uniforms.laceMap = { value: lace };
    const put = (k, from, to) => {
      if (!sh[k].includes(from)) throw new Error('lantern: not in the shader: ' + from);
      sh[k] = sh[k].replace(from, to);
    };
    put('vertexShader', '#include <common>', `#include <common>
      attribute float age; attribute vec2 skin;
      varying float vAge; varying vec2 vSkin; varying vec3 vMP; varying vec3 vMN; varying vec2 vLace;`);
    put('vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\n vAge = age; vSkin = skin; vMP = position; vMN = normal; vLace = uv;');
    put('fragmentShader', '#include <common>', `#include <common>
      varying float vAge; varying vec2 vSkin; varying vec3 vMP; varying vec3 vMN; varying vec2 vLace;
      uniform sampler2D metalMap; uniform sampler2D dentMap; uniform float patina; uniform vec3 flameAt; uniform vec3 flameCol; uniform vec3 airCol; uniform vec3 eyeIn;
      ${THROUGH}
      #ifdef LACE
        uniform sampler2D laceMap;
      #endif
      float metalGreen; float metalWorn; float metalFine; float metalWall; float metalSoot;`);
    put('fragmentShader', '#include <color_fragment>', `#include <color_fragment>
      metalWall = 0.0;
      #ifdef LACE
      {
        // pierced metal has a thickness: where the sheet is open, the wall of the hole may still stand in the way
        vec3 px = dFdx(vMP), py = dFdy(vMP), N = normalize(vMN);
        vec2 ux = dFdx(vLace), uy = dFdy(vLace);
        vec3 r1 = cross(py, N), r2 = cross(N, px);
        float det = dot(px, r1);
        vec3 gu = (r1 * ux.x + r2 * uy.x) / (abs(det) < 1e-12 ? 1e-12 : det), gv = (r1 * ux.y + r2 * uy.y) / (abs(det) < 1e-12 ? 1e-12 : det);
        vec3 E = normalize(eyeIn - vMP);
        float en = dot(E, N);
        vec3 slide = -(E - N * en) / max(abs(en), 0.22) * 0.0021;
        vec2 step1 = vec2(dot(gu, slide), dot(gv, slide));
        // (never across to the other half of the picture)
        vec2 lo = vec2(vLace.x < 0.5 ? 0.002 : 0.502, 0.002), hi = vec2(vLace.x < 0.5 ? 0.498 : 0.998, 0.998);
        float front = texture2D(laceMap, vLace).r;
        float deep = max(texture2D(laceMap, clamp(vLace + step1 * 0.5, lo, hi)).r, texture2D(laceMap, clamp(vLace + step1, lo, hi)).r);
        float w = max(fwidth(front), 0.02);
        float a = clamp((front - 0.5) / w + 0.5, 0.0, 1.0), b = clamp((deep - 0.5) / max(fwidth(deep), 0.02) + 0.5, 0.0, 1.0);
        metalWall = b * (1.0 - a);
        diffuseColor.a = max(a, b);
        if (diffuseColor.a < 0.06) discard;
      }
      #endif
      {
        vec3 s = texture2D(metalMap, vSkin * 13.0).rgb, l = texture2D(metalMap, vSkin * vec2(6.3, 2.9) + 0.37).rgb;
        float mott = (s.r - 0.5) * 0.75 + (l.r - 0.5) * 0.8 + (s.b - 0.5) * 0.35, hollow = max(-vAge, 0.0);
        metalFine = s.b;
        // rubbed along its edges, and not evenly; green where the wet has sat, and in faint runs below
        metalWorn = smoothstep(0.42, 1.05, max(vAge, 0.0) + (s.b - 0.5) * 0.7 + mott * 0.5) * patina;
        metalGreen = smoothstep(0.42, 0.95, hollow * 0.85 + (l.g - 0.5) * 0.75 + (s.g - 0.5) * 0.45 + 0.16) * patina * (1.0 - metalWorn);
        diffuseColor.rgb *= 1.0 + mott * 0.6 * patina;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.052, 0.098, 0.09), metalGreen * 0.7);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.175, 0.095), metalWorn * 0.62);
        diffuseColor.rgb *= 1.0 - 0.4 * hollow - 0.45 * metalWall;
        // the top of the eave: years of soot and rain lie on it (bare, it was the palest thing in the hand whenever the
        // moon and the bright sky stood over it)
        metalSoot = smoothstep(0.5, 0.85, normalize(vMN).y) * smoothstep(0.084, 0.09, vMP.y) * smoothstep(0.112, 0.103, vMP.y);
        diffuseColor.rgb *= 1.0 - metalSoot * clamp(0.3 + 0.5 * (l.r - 0.5), 0.1, 0.5);
      }`);
    // (roughness never falls low: each flat side would be a mirror for the moon, and flash as you turn)
    put('fragmentShader', '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor + 0.16 * (metalFine - 0.5) + 0.32 * metalGreen - 0.06 * metalWorn, 0.42, 0.95);');
    put('fragmentShader', '#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor *= 1.0 - 0.8 * metalGreen;');
    put('fragmentShader', '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        // beaten by hand
        vec2 dn = (texture2D(dentMap, vSkin * 7.0).xy - 0.5) * 0.3 * patina;
        vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition);
        vec2 s0 = dFdx(vSkin), s1 = dFdy(vSkin);
        vec3 a = cross(q1, normal), b = cross(normal, q0), T = a * s0.x + b * s1.x, B = a * s0.y + b * s1.y;
        float m2 = max(dot(T, T), dot(B, B));
        if (m2 > 0.0) normal = normalize(normal + (T * dn.x + B * dn.y) * inversesqrt(m2) * faceDirection);
      }`);
    // the lamp that lights the ground hangs a forearm below: it would burn the foot white. Not on this metal.
    const lamps = THREE.ShaderChunk.lights_fragment_begin, each = 'getPointLightInfo( pointLight, geometryPosition, directLight );';
    if (!lamps.includes(each)) throw new Error('lantern: the lamp loop reads differently');
    put('fragmentShader', '#include <lights_fragment_begin>', lamps.replace(each, each + ' if ( distance( pointLight.position, flameAt ) < 1.3 ) directLight.color *= 0.0;'));
    put('fragmentShader', '#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        float hollow = max(-vAge, 0.0);
        reflectedLight.indirectSpecular *= (1.0 - 0.8 * hollow - 0.5 * metalWall) * (1.0 - 0.25 * metalSoot); // what lies deep sees no sky
        reflectedLight.indirectDiffuse *= 1.0 - 0.6 * hollow;
        // (and what lies inside, no moon)
        float shut = 1.0 - 0.94 * smoothstep(0.9, 1.0, hollow);
        // (what lies flat took it full on: the eave looked snowed on, and the ledge behind the glass drew a dashed line.
        // On the one lies soot and old rain, over the other stands the roof)
        shut *= 1.0 - (vMP.y > 0.12 ? 0.0 : vMP.y > 0.085 ? 0.74 : 0.92) * smoothstep(0.7, 0.96, normalize(vMN).y);
        reflectedLight.directDiffuse *= shut;
        reflectedLight.directSpecular *= shut * (1.0 - 0.85 * metalSoot); // (it was the moon's shine that whitened it, not its colour)
        // the flame, from inside
        vec3 toL = flameAt - geometryPosition;
        float d2 = dot(toL, toL);
        vec3 l = toL * inversesqrt(d2 + 1e-6);
        float nl = clamp(dot(geometryNormal, l), 0.0, 1.0);
        // (above the cage it fills the dome: seen through the cuts, the inside glows. It must be clearly brighter than the
        // outside is in moonlight, or the cuts are not seen at all)
        float see = vMP.y > 0.1 ? (gl_FrontFacing ? 0.12 : 9.0) : through(vMP) * dish(vMP);
        // a hole's wall catches it whichever way the sheet looks
        nl = mix(nl, 0.32, metalWall);
        see = mix(see, vMP.y > 0.1 ? 4.5 : 0.75, metalWall);
        // (what turns by more than a little within one point of the screen, a rounded edge seen from afar or along
        // its side, would light up in dots: there the light is spread)
        float fine = length(fwidth(vMN)), calm = 1.0 / (1.0 + 14.0 * fine * fine);
        // (and an edge just turning away from the eye would flash, thinner than a point: it fades instead)
        calm *= smoothstep(0.0, 0.32, dot(normalize(vNormal) * faceDirection, geometryViewDir));
        vec3 lit = flameCol * nl * see / (1.0 + d2 * 420.0) * calm;
        reflectedLight.directDiffuse += (material.diffuseColor + 0.22 * diffuseColor.rgb) * lit;
        vec3 moonShine = reflectedLight.directSpecular * calm;
        moonShine /= 1.0 + 6.0 * max(moonShine.r, max(moonShine.g, moonShine.b)); // (a flat eave under the moon looked snowed on)
        reflectedLight.directSpecular = moonShine + min(BRDF_GGX(l, geometryViewDir, geometryNormal, material) * 0.5, vec3(0.45)) * lit * (1.0 - metalWall);
        // the air's light on the side turned to the eye, so the metal keeps its form in the dark
        reflectedLight.directDiffuse += diffuseColor.rgb * airCol * 1.35 * (0.25 + 0.75 * clamp(dot(geometryNormal, normalize(vec3(-0.5, 0.7, 0.5))), 0.0, 1.0));
      }`);
    put('fragmentShader', '#include <opaque_fragment>', `// a hand's length from the eye: roll the bright spots off, so that nothing on it flashes
      outgoingLight /= 1.0 + 1.1 * max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'lantern-metal-v7' + (lace ? '-lace' : '');
  return m;
};

/** Old glass: nearly nothing where you look straight through; it catches the sky at a slant, and its dust the flame. */
export const glassMaterial = (uniforms) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    premultipliedAlpha: true,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...uniforms, metalMap: { value: metalMaps().stain } },
    vertexShader: /* glsl */ `varying vec3 vV; varying vec3 vN; varying vec2 vUv;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = mv.xyz; vN = normalize(normalMatrix * normal); vUv = uv; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec3 vV; varying vec3 vN; varying vec2 vUv;
      uniform sampler2D metalMap; uniform vec3 flameAt; uniform vec3 flameCol; uniform vec3 airCol;
      void main() {
        vec3 e = normalize(-vV);
        // blown by hand: not quite flat
        vec3 s = texture2D(metalMap, vUv * vec2(0.35, 0.8)).rgb;
        vec3 n = normalize(vN + (s.rrg - 0.5) * vec3(0.12, 0.1, 0.0));
        float f = 0.04 + 0.96 * pow(1.0 - clamp(dot(n, e), 0.0, 1.0), 5.0);
        vec3 r = reflect(-e, n);
        // dust gathers along the frame and in the corners, most at the foot
        vec2 b = min(vUv, 1.0 - vUv) * vec2(0.05, 0.166);
        float dust = (0.22 + 0.78 * exp(-min(b.x, b.y) * 190.0) + 0.3 * smoothstep(0.5, 0.0, vUv.y)) * (0.35 + 0.9 * s.b * s.g * 2.0);
        // how near the line of sight passes to the flame
        vec3 d = normalize(vV);
        float miss = length(flameAt - d * dot(flameAt, d));
        float halo = 1.0 / (1.0 + miss * miss * 2600.0);
        vec3 col = airCol * (f * (0.7 + 1.6 * smoothstep(-0.2, 0.8, r.y)) + dust * 0.06);
        col += flameCol * (dust * 0.05 + 0.012) * halo;
        gl_FragColor = vec4(col, dust * 0.1 + f * 0.25);
      }`,
  });
