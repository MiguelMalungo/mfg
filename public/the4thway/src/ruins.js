import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng, noise2 } from './textures.js';
import { applyStone } from './stone.js';

/*
 * What is left of a great work, far out on the plain behind you and to its sides: an arcade that once carried
 * something across the water, broken, going off into the mist; and two pieces of it standing alone. They give the
 * empty side of the plain a distance to look into. One mesh, one draw call; nothing about them is asked of the player.
 *
 * A bay is cut out of a wall drawn from the front (its broken top follows the courses of blocks), and dressed with
 * what gives masonry its depth: a ring of arch stones, a band where the arch springs, a moulding, buttresses.
 */

const COURSE = 0.62; // metres, one row of blocks (stone.js draws the joints; the breaks follow them)

const slab = (outline, holes, depth, z, bevel = 0.07) => {
  const s = new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  const g = new THREE.ExtrudeGeometry(s, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 1, curveSegments: 1 });
  g.translate(0, 0, z - depth / 2 + bevel);
  g.deleteAttribute('uv');
  return g;
};

/** The two sides of a pointed arch of the given half width, from where it springs to its point: [x, y] from left to right. */
const arch = (half, spring, n = 9, out = 0) => {
  // each side is part of a circle whose centre lies beyond the middle
  const R = half * 1.32, cx = R - half, top = Math.acos(cx / R), p = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * top;
    p.push([cx - Math.cos(a) * (R + out), spring + Math.sin(a) * (R + out)]);
  }
  p[n][0] = Math.min(p[n][0], 0);
  return [...p, ...p.slice(0, n).reverse().map(([x, y]) => [-x, y])];
};

/**
 * One wall of bays along x, from 0. tops: for each bay's left pier, its middle and the next pier, how high it still
 * stands (metres); a bay whose middle is lower than its arch has fallen, and only the stumps lean toward each other.
 */
const wall = (r, bays, { W, H, spring, half, thick }) => {
  const parts = [];
  const pier = W / 2 - half;
  const cornice = H - 1.5;
  const ragged = (x0, y0, x1, y1) => {
    // up and down by whole courses, in steps a block or two wide
    const p = [], n = Math.max(1, Math.round(Math.abs(x1 - x0) / 0.95));
    for (let i = 0; i < n; i++) {
      const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, k = (i + 0.5) / n;
      const y = Math.round((y0 + (y1 - y0) * k + (r() - 0.5) * 1.5) / COURSE) * COURSE;
      p.push([a + (r() - 0.5) * 0.12, y + (r() - 0.5) * 0.16], [b - 0.04, y + (r() - 0.5) * 0.16]);
    }
    return p;
  };
  const whole = (y) => y >= H - 0.01;
  bays.forEach(([l, m, q], i) => {
    const x = i * W, at = (g) => (g.translate(x + W / 2, 0, 0), parts.push(g));
    const up = arch(half, spring), peak = up[Math.floor(up.length / 2)][1];
    if (m > peak + 0.8) {
      // the bay stands: wall, arch and what is left over it
      const top = whole(l) && whole(m) && whole(q) ? [[-W / 2, H], [W / 2, H]] : [...ragged(-W / 2, l, 0, m), ...ragged(0, m, W / 2, q)];
      const o = [[-W / 2, -1], ...top.map(([a, b]) => [a, Math.max(b, Math.abs(a) < half ? peak + 0.5 : 0)]), [W / 2, -1], [half, -1], ...up.slice().reverse(), [-half, -1]];
      at(slab(o, [], thick, 0));
      // the arch stones stand out a hand's width, and their edge is worn
      const outer = arch(half + 0.02, spring, 9, 0.62);
      at(slab([...up.map(([a, b]) => [a * 1.004, b]), ...outer.slice().reverse()], [], thick + 0.34, 0, 0.09));
      const low = Math.min(l, m, q);
      if (low > cornice + 0.5) at(slab([[-W / 2, cornice], [-W / 2, cornice + 0.5], [W / 2, cornice + 0.5], [W / 2, cornice]], [], thick + 0.6, 0, 0.12));
    } else {
      // fallen: what still leans out from each side
      for (const [s, h] of [[-1, l], [1, q]]) {
        if (h < 1) continue;
        const lean = h > spring + 1 ? up.slice(0, 4 + Math.floor(r() * 3)) : [];
        const end = lean.length ? lean[lean.length - 1] : [-half, Math.min(h, spring)];
        const o = [[-W / 2, -1], ...ragged(-W / 2, h, end[0], Math.max(end[1] + 0.5, h * 0.72)), ...lean.slice().reverse(), [-half, -1]];
        const g = slab(o, [], thick, 0);
        if (s > 0) g.rotateY(Math.PI);
        at(g);
      }
    }
    // the piers: a buttress on each face, a foot in the water, a band where the arch springs
    for (const [px, h, w] of [[-W / 2, l, i ? 0 : 1], [W / 2, q, 1]]) {
      if (!w && i) continue;
      if (h < 1) continue;
      const b = Math.min(h, cornice - 0.4), wide = pier * 0.62;
      const slope = b < cornice - 0.5 ? [[-wide, b - r() * 1.6], [wide * 0.2, b - r()], [wide, b - 1.2 - r()]] : [[-wide, b - 1.1], [0, b], [wide, b - 1.1]];
      at(slab([[px - wide, -1], ...slope.map(([a, c]) => [px + a, c]), [px + wide, -1]], [], thick + 1.5, 0, 0.12));
      at(slab([[px - pier - 0.32, -1], [px - pier - 0.32, 0.62], [px + pier + 0.32, 0.62], [px + pier + 0.32, -1]], [], thick + 2.1, 0, 0.16));
      if (h > spring + 0.3) at(slab([[px - pier - 0.2, spring - 0.42], [px - pier - 0.2, spring], [px + pier + 0.2, spring], [px + pier + 0.2, spring - 0.42]], [], thick + 0.5, 0, 0.1));
    }
  });
  return parts;
};

/** Blocks that came down, lying as they fell. */
const fallen = (r, n, x0, x1, spread) =>
  Array.from({ length: n }, () => {
    const w = 0.7 + r() * 1.2, h = COURSE * (r() < 0.3 ? 2 : 1), d = 0.7 + r() * 0.9;
    const g = slab([[-w / 2, -h / 2], [-w / 2, h / 2], [w / 2, h / 2 - r() * 0.2], [w / 2, -h / 2]], [], d, 0, 0.1);
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.9, r() * 6.3, (r() - 0.5) * 0.9)));
    g.translate(x0 + r() * (x1 - x0), r() * 0.3 - 0.1, (r() - 0.5) * spread);
    return g;
  });

/** Adds the ruins to `scene` (the plain) and to its colliders. Returns { mesh, show(0..1) }. */
export const buildRuins = ({ scene, colliders }) => {
  const r = rng(4102);
  const all = [];
  /** A run of bays from (x, z), heading along `yaw`; what is solid in it is remembered. */
  const put = (x, z, yaw, bays, size, blocks) => {
    const parts = wall(r, bays, size), m = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, 0, z);
    parts.push(...fallen(r, blocks, 0, bays.length * size.W, 9));
    for (const g of parts) all.push(g.applyMatrix4(m));
    for (let i = 0; i <= bays.length; i++) {
      const h = i < bays.length ? bays[i][0] : bays[i - 1][2];
      if (h >= 1) colliders.push({ x: x + Math.cos(yaw) * i * size.W, z: z - Math.sin(yaw) * i * size.W, r: size.W / 2 - size.half + 0.9 });
    }
  };
  const A = { W: 11, H: 17, spring: 6.8, half: 3.9, thick: 2.6 }, H = A.H;
  // the arcade: from near the right hand behind you, away to the left, into the mist
  put(46, 84, Math.PI + 0.86, [
    [3.4, 0, 9.5], [9.5, 15.2, 16.4], [16.4, 15.8, H], [H, H, H], [H, 16, 12.4], [12.4, 0, 6.5], [6.5, 0, 14], [14, 16.6, H], [H, H, H], [H, H, H], [H, 16, 15.5], [15.5, 0, 8], [8, 0, 12], [12, 15, 10],
  ], A, 46);
  // two pieces by themselves, on the open sides: a great gate, and three piers of another line
  const B = { W: 19, H: 27, spring: 10.5, half: 6.6, thick: 4 };
  put(-128, 34, Math.PI / 2 - 0.35, [[21, 25.4, 24], [24, 0, 7]], B, 22);
  put(122, -8, Math.PI / 2 + 0.3, [[14, 0, 9], [9, 15.6, 16.2], [16.2, 15.4, 6]], A, 18);

  const geo = mergeGeometries(all.map((g) => (g.index ? g.toNonIndexed() : g)));
  all.forEach((g) => g.dispose());
  // nothing here is straight any more: the walls lean and swell a little
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    p.setX(i, x + (noise2(z * 0.13 + 7, y * 0.16) - 0.5) * 0.5 + (noise2(x * 0.9 + y, z * 0.9 + y * 0.7) - 0.5) * 0.16);
    p.setZ(i, z + (noise2(x * 0.13 + 3, y * 0.16) - 0.5) * 0.5 + (noise2(x * 0.9 - y + 40, z * 0.9 + y * 0.7) - 0.5) * 0.16);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0x6d6e6b, roughness: 0.92, metalness: 0 });
  const there = { value: 1 };
  mat.onBeforeCompile = (sh) => {
    applyStone(sh, { scale: 0.24, bump: 0.09, contrast: 0.8, wet: 1, lichen: 0.35, course: COURSE });
    sh.uniforms.there = there;
    const at = '#include <clipping_planes_fragment>';
    if (!sh.fragmentShader.includes(at)) throw new Error('ruins: not in the shader: ' + at);
    sh.fragmentShader = 'uniform float there;\n' + sh.fragmentShader.replace(at, at + '\n if (there < 1.0 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) >= there) discard;');
  };
  mat.customProgramCacheKey = () => 'ruins-v1';
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'ruins';
  mesh.userData.noShadow = true; // (they stand far beyond the moon's shadow box)
  scene.add(mesh);
  return {
    mesh,
    /** 1: standing; 0: gone (the ending's night has its own horizon, and they dissolve into it). */
    show(k) {
      there.value = k;
      mesh.visible = k > 0;
    },
  };
};
