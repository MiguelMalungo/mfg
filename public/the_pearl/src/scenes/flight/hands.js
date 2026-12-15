/*
 * The hands of Sarbug: dark arms of ink reaching up out of the land at the letter. Each is one of the arms of the
 * owner's own painting (refs/flight/F4-ink-hands-3, each cut out on its own by tools/flight-strips.py), laid along a
 * curve that bends as it rises and reaches for the bird: an open hand first, and as it comes near, the same reach
 * with a clutching hand (a second arm of the painting, faded in over the first). They cannot hold it: when a hand
 * comes close the seal flares, and the hand breaks into ink (eaten away by a blot's shapes) and sinks, shedding drops.
 *
 * An arm is a ribbon: a strip of quads laid along a curve each frame, the painted arm running along it (its hand at
 * the far end, its foot, which fades into mist, below the frame).
 */
import * as THREE from 'three/webgpu';
import { texture, uv, uniform, vec2, vec3, float, smoothstep, mix } from 'three/tsl';

const Z = -12.5; // a little behind the eagle (at -12)
const N = 22; // quads along an arm
const OPEN = [0, 1, 2, 3]; // the painting's open hands, and the clutching ones that take their place near the bird
const SHUT = [6, 4, 5, 7];

function ribbon(n) {
  const g = new THREE.BufferGeometry();
  const pos = new Float32Array((n + 1) * 6);
  const uvs = new Float32Array((n + 1) * 4);
  const idx = [];
  for (let i = 0; i <= n; i++) {
    uvs.set([0, i / n, 1, i / n], i * 4);
    if (i < n) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
  }
  g.setIndex(idx);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return g;
}
const _t = new THREE.Vector2();
/** Lays the ribbon along pts (Vector2s), `w` wide. */
function lay(g, pts, w, z = 0) {
  const pos = g.attributes.position.array;
  const n = pts.length - 1;
  for (let i = 0; i <= n; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(n, i + 1)];
    _t.set(b.x - a.x, b.y - a.y).normalize();
    const h = w / 2;
    const p = pts[i];
    pos.set([p.x + _t.y * h, p.y - _t.x * h, z, p.x - _t.y * h, p.y + _t.x * h, z], i * 6);
  }
  g.attributes.position.needsUpdate = true;
}
const bez = (a, b, c, d, t, out) => {
  const u = 1 - t;
  return out.set(
    u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
    u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
  );
};
const smooth = (a, b, x) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function makeHands(scene, sheets, drops) {
  const tint = uniform(new THREE.Color(1, 1, 1));
  const wash = uniform(new THREE.Color(0.5, 0.48, 0.45)); // (the wash it breaks into: the veil's own tone, a little darker)
  const live = [];
  let made = 0;

  // one painted arm: its own colours and alpha, eaten away by blots as the hand breaks
  function armMat(map, dis, share, seed) {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const s = texture(map, uv());
    const n = texture(sheets.blots, uv().mul(vec2(0.6, 2.6)).add(vec2(seed, seed * 0.37))).r;
    const thr = dis.mul(1.2).sub(0.12);
    // (ink: its own light and dark, warm and darker than the painting's grey-blue; as it breaks it pales into wash)
    const l = s.r.mul(0.2126).add(s.g.mul(0.7152)).add(s.b.mul(0.0722));
    const ink = vec3(1.0, 0.93, 0.85).mul(l.mul(0.55)).mul(vec3(tint));
    m.colorNode = mix(ink, vec3(wash), dis.mul(0.85).clamp(0, 1));
    m.opacityNode = s.a.pow(0.7).mul(smoothstep(thr.sub(0.1), thr, n)).mul(float(1).sub(dis.mul(0.45))).mul(share).mul(smoothstep(0.0, 0.2, uv().y)); // (its foot goes into the mist)
    return m;
  }

  function spawn({ x, bottom, reach = 2.8 }) {
    const i = made++;
    const seed = (i * 0.618) % 1;
    const dis = uniform(0);
    const open = uniform(1);
    const shut = uniform(0);
    const group = new THREE.Group();
    group.position.z = Z - (i % 3) * 0.06;
    group.name = 'flight_hand';
    scene.add(group);
    const which = [OPEN[i % 4], SHUT[i % 4]];
    const pieces = which.map((k, j) => {
      const m = new THREE.Mesh(ribbon(N), armMat(sheets.arms[k], dis, j ? shut : open, seed + j * 0.31));
      m.renderOrder = 7.2 + j * 0.01;
      m.frustumCulled = false;
      group.add(m);
      return m;
    });
    const aspect = which.map((k) => {
      const a = sheets.armInfo?.[k];
      return a ? a.w / a.h : 0.25;
    });
    const h = {
      i, group, dis, open, shut, pieces, aspect,
      base: new THREE.Vector2(x, bottom - 1.0),
      t: 0,
      T: reach,
      r: 0,
      state: 'rise',
      fall: 0,
      sink: 0,
      tip: new THREE.Vector2(),
      seed,
      pts: Array.from({ length: N + 1 }, () => new THREE.Vector2()),
      shed: 0,
    };
    live.push(h);
    return h;
  }

  const _a = new THREE.Vector2();
  const _b = new THREE.Vector2();
  const _c = new THREE.Vector2();
  const _d = new THREE.Vector2();
  const _p = new THREE.Vector3();

  /** ctx: { target(h) -> Vector3 (a point under the eagle, world), drift (m/s the land goes by), onTouch(h) }. */
  function update(dt, t, ctx) {
    for (let k = live.length - 1; k >= 0; k--) {
      const h = live[k];
      h.t += dt;
      h.base.x -= ctx.drift * dt;
      const tg = ctx.target(h);
      if (h.state === 'rise') {
        // up out of the dark, reaching ever faster for where the bird is; the hand closes as it comes near
        h.r = 0.98 * smooth(0, h.T, h.t) ** 0.8;
        h.shut.value = smooth(0.72, 0.94, h.r);
        h.open.value = 1 - h.shut.value;
        if (h.r > 0.95) {
          h.state = 'held';
          h.held = 0;
          ctx.onTouch(h);
        }
      } else if (h.state === 'held') {
        // the seal blooms in its face: it stops, its hand clenched on nothing, for as long as the bloom holds
        h.held += dt;
        h.r = 0.96 + 0.02 * Math.sin(h.held * 9) * (1 - h.held);
        if (h.held > 1.0) {
          h.state = 'fall';
          h.fall = 0;
        }
      } else {
        // the seal flares: it lets go, breaks into ink and sinks
        h.fall += dt;
        h.r = Math.max(0.5, h.r - dt * 0.4);
        h.sink += dt * (1 + h.fall * 4);
        h.dis.value = smooth(0.05, 1.7, h.fall);
        h.shed += dt;
        if (h.shed > 0.06 && h.fall < 1.2) {
          h.shed = 0;
          const fp = h.pts[N - 1 - Math.floor(Math.random() * N * 0.5)];
          _p.set(fp.x + (Math.random() - 0.5) * 0.5, fp.y, Z).applyMatrix4(h.group.parent.matrixWorld);
          drops.shed(_p, new THREE.Vector3((Math.random() - 0.5) * 0.6, -0.4 - Math.random(), 0), 0.14 + Math.random() * 0.22, 1.2 + Math.random() * 0.6, 1.5);
        }
        if (h.fall > 1.9) {
          scene.remove(h.group);
          for (const m of h.pieces) (m.geometry.dispose(), m.material.dispose());
          live.splice(k, 1);
          continue;
        }
      }
      // the arm: from below the frame to just under the bird, an S that sways
      const start = _a.set(h.base.x, h.base.y - h.sink);
      const goal = _b.set(tg.x, tg.y);
      const end = h.tip.copy(start).lerp(goal, h.r);
      const len = Math.max(0.5, start.distanceTo(end));
      const nx = -(end.y - start.y) / len;
      const ny = (end.x - start.x) / len;
      const sw = (Math.sin(t * 1.5 + h.seed * 9) * 0.1 + 0.06) * len;
      const c1 = _c.set(start.x + (end.x - start.x) * 0.33 + nx * sw, start.y + (end.y - start.y) * 0.33 + ny * sw);
      // (the forearm comes up near upright under the hand, as painted)
      const c2 = _d.set(end.x - nx * sw * 0.5 - (end.x - start.x) * 0.12, end.y - len * 0.28);
      for (let j = 0; j <= N; j++) bez(start, c1, c2, end, j / N, h.pts[j]);
      h.pieces.forEach((m, j) => lay(m.geometry, h.pts, Math.max(1.5, len * h.aspect[j] * 2.9)));
    }
  }

  return {
    tint,
    wash,
    live,
    spawn,
    update,
    dispose() {
      for (const h of live) {
        scene.remove(h.group);
        for (const m of h.pieces) (m.geometry.dispose(), m.material.dispose());
      }
      live.length = 0;
    },
  };
}
