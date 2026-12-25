import * as THREE from 'three';
import { noise2, rng } from './textures.js';
import { mergeGeos } from './monuments.js';
import { forestBark } from './bark.js';
import { tube, curveTube } from './wood.js';

/*
 * The hollow at the root tree's foot, facing the channel: arch within arch of root, going down into the tree, with the
 * light at the far end of them (refs/forest-film-*.jpg). The arches in front are modelled. Those behind them are worked
 * out for each pixel along the line of sight, so they shift against each other as you walk, as a real passage does;
 * the passage's floor is water, and mirrors them.
 *
 * power: how bright (dim until the companion wakes); open: 0, then 1 when the tree has woken: the arches part, and the
 * light comes forward. Then a road of light lies on the water, and runs toward the door.
 */
const smooth = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};
const RX = 2.15, RY = 2.75, SPRING = 1.15; // the arch: half its width, its height above the springing line, and that line's height

/** A point of the arch's line at u (0: its left foot, 1: its right), `out` metres wider. */
const onArch = (u, wide) => {
  const rx = RX + wide, ry = RY + wide, leg = SPRING + 1.4, arc = Math.PI * 0.5 * (rx + ry), all = 2 * leg + arc, s = u * all;
  if (s < leg) return [-rx - (1 - s / leg) ** 2 * 0.9, -1.4 + s];
  if (s > leg + arc) return [rx + ((s - leg - arc) / leg) ** 2 * 0.9, SPRING - (s - leg - arc)];
  const a = Math.PI * (1 - (s - leg) / arc);
  return [rx * Math.cos(a), SPRING + ry * Math.sin(a)];
};

/**
 * What stands at the end of the passage: a tree of light. red: its wood; green: the same, spread (the light it gives the
 * mist round it). Its foot is at the bottom edge, on the water.
 */
const lightTree = () => {
  const W = 256, H = 384, c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d'), r = rng(4177);
  const draw = (into) => {
    into.lineCap = into.lineJoin = 'round';
    for (const [x0, y0, x1, y1, w, k] of lines) {
      into.strokeStyle = `rgba(255,255,255,${k})`;
      into.lineWidth = w;
      into.beginPath();
      into.moveTo(x0, y0);
      into.lineTo(x1, y1);
      into.stroke();
    }
  };
  const lines = [];
  const limb = (x, y, a, len, w, depth) => {
    const n = Math.max(4, Math.round(len / 5));
    let bend = (r() - 0.5) * 0.12;
    for (let i = 0; i < n; i++) {
      const t = i / n, nx = x + Math.cos(a) * 5, ny = y - Math.sin(a) * 5;
      lines.push([x, y, nx, ny, Math.max(1.1, w * (1 - 0.62 * t)), 0.6 + 0.4 * Math.min(1, w / 9)]);
      (x = nx), (y = ny);
      a += bend + (r() - 0.5) * 0.16 + (Math.PI / 2 - a) * 0.02;
      if (r() < 0.14) bend = -bend;
      if (depth > 0 && t > 0.3 && r() < (depth > 2 ? 0.24 : 0.3)) limb(x, y, a + (r() < 0.5 ? -1 : 1) * (0.4 + r() * 0.55), len * (0.42 + r() * 0.26), w * (1 - 0.6 * t) * 0.6, depth - 1);
    }
  };
  // the trunk is several stems that wind together, as the arches do; its roots run out over the water
  for (const [dx, a, w] of [[-8, 1.72, 9], [7, 1.43, 10], [0, 1.57, 12]]) limb(W / 2 + dx, H - 6, a, 225, w, 4);
  for (let k = 0; k < 7; k++) limb(W / 2 + (k - 3) * 4, H - 16 - r() * 12, k < 3 ? Math.PI + 0.5 - r() * 0.28 : -0.5 + r() * 0.28, 40 + r() * 40, 6, 0);
  draw(g);
  const crisp = g.getImageData(0, 0, W, H);
  // (spread by hand: a canvas's own blur is not in every browser)
  let soft = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) soft[i] = crisp.data[i * 4 + 3];
  for (const R of [9, 9, 9]) {
    for (const [one, L, next, M] of [[1, W, W, H], [W, H, 1, W]]) {
      const to = new Float32Array(W * H);
      for (let p = 0; p < M; p++) {
        let sum = 0;
        for (let q = 0; q < R; q++) sum += soft[p * next + q * one];
        for (let q = 0; q < L; q++) {
          if (q + R < L) sum += soft[p * next + (q + R) * one];
          if (q - R - 1 >= 0) sum -= soft[p * next + (q - R - 1) * one];
          to[p * next + q * one] = sum / (2 * R + 1);
        }
      }
      soft = to;
    }
  }
  for (let i = 0; i < W * H; i++) {
    crisp.data[i * 4] = crisp.data[i * 4 + 3];
    crisp.data[i * 4 + 1] = Math.min(255, soft[i] * 1.2);
    crisp.data[i * 4 + 2] = 0;
    crisp.data[i * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(crisp.data, W, H, THREE.RGBAFormat);
  t.flipY = true;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};

export const buildHollow = ({ shared, out, yaw, lite, hush }) => {
  const group = new THREE.Group();
  const power = { value: 0.55 }, open = { value: 0 }, time = shared.barkTime, phase = { value: 0 }; // (phase: how far the arches have come)
  const r = rng(6121);
  /* the arches of root in front: each three roots that wind round one another over the opening */
  {
    const parts = [];
    const depth = [8.1, 9.1, 10.3, 11.8];
    depth.forEach((d, k) => {
      const wide = 0.12 + k * 0.42, n = k === 3 ? 0 : 3;
      for (let q = 0; q < n; q++) {
        const ph = r() * 6.28 + (q * 6.28) / n, turns = 2.2 + r() * 1.4, w = 0.2 + r() * 0.1 + k * 0.035;
        const N = lite ? 34 : 60, pts = [], rad = [];
        for (let i = 0; i <= N; i++) {
          const v = i / N, u = v, a = u * turns * 6.28 + ph;
          const [x, y] = onArch(u, wide + Math.cos(a) * 0.21 + (noise2(u * 9 + k * 5, q * 3) - 0.5) * 0.5);
          pts.push(new THREE.Vector3(x, y, d + Math.sin(a) * 0.24 + (noise2(u * 7 + 40, k + q * 2) - 0.5) * 0.5));
          rad.push(w * (1 + 0.9 * Math.pow(Math.abs(2 * u - 1), 5)) * (1 + (noise2(u * 22 + q * 9, k * 4) - 0.5) * 0.5));
        }
        parts.push(tube(pts, rad, lite ? 7 : 10, 1, (a, i) => 1 + 0.13 * Math.sin(a * 3 + i * 0.3 + ph)));
      }
      // the outer two are roots that lean on the others: each comes up on its own side, goes over the top, and sinks into
      // the arch behind it on the way down
      if (k === 3) for (const side of [-1, 1]) {
        const ph = 1.3 + side * 2, N = lite ? 36 : 70, u1 = side < 0 ? 0.86 : 0.6, inner = side < 0 ? 0 : 0.34, pts = [], rad = [];
        for (let i = 0; i <= N; i++) {
          const v = i / N, u = v * u1, in_ = smooth((v - 0.35) / 0.65), a = u * 9 + ph;
          const [x, y] = onArch(u, wide - inner - (0.5 - inner) * in_ + (0.16 + 0.1 * side) * Math.cos(a) + (noise2(u * 9 + 15, side * 3 + 5) - 0.5) * 0.5);
          pts.push(new THREE.Vector3(-side * x, y, d - 0.25 - inner - (0.95 - inner) * in_ + Math.sin(a) * 0.24 + (noise2(u * 7 + 40, side * 2 + 9) - 0.5) * 0.5));
          rad.push((0.38 * (1 + 0.8 * Math.pow(1 - v, 6)) * (1 - 0.72 * Math.pow(v, 1.4))) * (1 + (noise2(u * 20 + side * 7, 3.1) - 0.5) * 0.5));
        }
        parts.push(tube(pts, rad, lite ? 8 : 12, 1, (a, i) => 1 + 0.14 * Math.sin(a * 3 + i * 0.2 + ph) + 0.06 * Math.sin(a * 5 - i * 0.3)));
      }
      // roots that run from its feet out over the pool
      for (const side of [-1, 1]) for (let q = 0; q < 2; q++) {
        const [x, y] = onArch(side < 0 ? 0.09 : 0.91, wide + 0.2);
        const len = 2 + r() * 3, turn = 0.5 + r() * 1.1;
        const pts = [];
        for (let i = 0; i <= 6; i++) {
          const u = i / 6;
          pts.push(new THREE.Vector3(x + side * (u * len * turn + Math.sin(u * 6 + q * 2) * 0.25), y * (1 - u) ** 2 * 0.9 + 0.12 * Math.sin(u * 9 + k) - u * 0.75, d + u * len * 0.7));
        }
        parts.push(curveTube(pts, 0.3 + r() * 0.12, (u) => 1 - 0.75 * u, lite ? 10 : 18, lite ? 6 : 8, 1));
      }
      // threads that hang in the opening's upper edge
      if (k < 3) for (let q = 0; q < 5; q++) {
        const [x, y] = onArch(0.3 + r() * 0.4, wide - 0.1), L = 0.3 + r() * r() * 1.1;
        parts.push(curveTube([new THREE.Vector3(x, y, d), new THREE.Vector3(x + 0.06, y - L * 0.5, d + 0.05), new THREE.Vector3(x - 0.03, y - L, d)], 0.022, (u) => 1 - 0.7 * u, 5, 4, 1));
      }
    });
    const mesh = new THREE.Mesh(mergeGeos(parts), forestBark(shared, 0.75, { near: !lite }));
    mesh.name = 'hollow';
    mesh.userData.noShadow = true;
    group.add(mesh);
    group.userData.bark = mesh.material;
  }
  /* the passage */
  const D = 8.0;
  const passage = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 6.6),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { time, phase, power, open, veinMap: shared.veinMap, treeMap: { value: lightTree() }, back: { value: 0 } },
      vertexShader: /* glsl */ `varying vec3 vP; varying vec3 vRay; varying float vFar;
        void main() { vP = position + vec3(0.0, 2.7, 0.0); vec3 e = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz; vRay = position - e; vFar = length(vRay); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec3 vP; varying vec3 vRay; varying float vFar;
        uniform float time; uniform float phase; uniform float power; uniform float open; uniform float back; uniform sampler2D veinMap; uniform sampler2D treeMap;
        // how far out a point lies in the arch: 1 on its line
        float arch(vec2 q) { q.y -= ${SPRING.toFixed(2)}; return q.y > 0.0 ? length(vec2(q.x / ${RX.toFixed(2)}, q.y / ${RY.toFixed(2)})) : abs(q.x) / ${RX.toFixed(2)}; }
        void main() {
          vec3 d = normalize(vRay);
          vec2 slip = d.xy / max(-d.z, 0.12); // sideways, for each metre in
          vec2 at = vP.xy - slip * back; // (where this line of sight crosses the opening)
          float edge = arch(at);
          float mouth = 1.0 - smoothstep(1.12, 1.2, edge);
          if (mouth <= 0.0 || (at.y < -0.3 && back == 0.0)) discard;
          vec3 teal = vec3(0.05, 0.85, 0.6), pale = vec3(0.55, 1.0, 0.86);
          vec3 col = vec3(0.0);
          float afar = smoothstep(22.0, 50.0, vFar) * (1.0 - open); // (from the channel's far end the arches themselves are the light you go to)
          float seen = 1.0; // what the arches in front leave open
          float drift = fract(phase);
          const float GAP = 1.0;
          const int N = 8;
          for (int i = 0; i < N; i++) {
            // (they come slowly forward, one after another, as if you were already going in)
            float fi = float(i) + 1.0 - drift, z = fi * GAP;
            vec2 q = at + slip * z;
            float low = 1.0;
            if (q.y < 0.0) { q.y = -q.y; q.x += sin(q.y * 9.0 + time * 1.5 + z) * 0.05; low = 0.5; }
            float id = float(i) + floor(phase);
            float a = atan(q.x, q.y - ${SPRING.toFixed(2)});
            // each arch is root, not a drawn line: its inner edge wanders
            float rough = texture2D(veinMap, vec2(a * 0.12 + id * 0.37, id * 0.21)).a + 0.5 * texture2D(veinMap, vec2(a * 0.6 + id * 0.11, id * 0.43)).b;
            float gate = 1.0 - 0.062 * fi * (1.0 - 0.7 * open) - 0.15 * rough;
            float f = arch(q);
            float wall = smoothstep(gate - 0.02, gate + 0.02, f) * smoothstep(0.0, 0.6, fi);
            float deep = fi / float(N);
            // the wood of it is dark, with the light from behind along its inner edge; further in, it is all light
            // (open, the arches stand close behind one another: with a wide edge each, the passage was one pale wall)
            float rim = exp(-max(f - gate, 0.0) * mix(9.0, 26.0, open));
            float vein = texture2D(veinMap, vec2(f * 0.35 + id * 0.3, a * 0.5)).r;
            vec3 wood = teal * (0.012 + 0.07 * deep * deep + rim * (0.16 + mix(0.8, 0.4, open) * deep * deep + 0.26 * afar) + smoothstep(0.6, 0.95, vein) * 0.16 * (1.0 - deep)) + pale * rim * (deep * deep * mix(0.35, 0.07, open) + 0.16 * afar);
            col += wood * wall * seen * low;
            // lit mist hangs between one arch and the next
            col += teal * 0.022 * (1.0 + 2.0 * deep) * seen * (1.0 - wall);
            seen *= 1.0 - wall;
          }
          // the light at the end
          vec2 q = at + slip * GAP * float(N);
          q.y = abs(q.y);
          float f = arch(q);
          float heart = exp(-f * f * mix(5.0, 4.2, open));
          // a tree of light stands there, on the water, in the mist it lights; a fainter one behind it
          float under = step(at.y + slip.y * GAP * float(N), 0.0); // (below the line of the water it is only the mirror of itself)
          q.x += under * sin(q.y * 14.0 + time * 1.7) * 0.07 * q.y;
          float big = mix(1.0, 0.72, open);
          vec2 tq = vec2(q.x * 0.5 * big + 0.5, q.y * 0.4 * big + 0.015), q2 = at + slip * GAP * float(N) * 1.5;
          vec2 tree = texture2D(treeMap, tq).rg, back = texture2D(treeMap, vec2(0.5 - q2.x * 0.27, abs(q2.y) * 0.25 + 0.02)).rg;
          float inside = step(abs(tq.x - 0.5), 0.5) * step(tq.y, 1.0);
          float breath = 0.94 + 0.06 * sin(time * 0.8 - q.y * 1.7);
          vec3 end = teal * (0.12 + 0.2 * heart);
          // (the mist is thickest and brightest behind its crown)
          vec2 m = vec2(q.x * 1.05, (q.y - 1.5) * 0.8) * big;
          float veil = exp(-dot(m, m) * 1.5) * (0.75 + 0.5 * texture2D(veinMap, q * 0.11 + vec2(time * 0.006, 0.3)).a);
          end += (teal * 0.3 + pale * mix(0.12, 0.09, open)) * veil;
          end *= mix(1.0, 0.6, open); // (the tree is the brightest thing there, not the mist behind it)
          end += (teal * 0.34 + pale * 0.1) * tree.g * inside + teal * 0.2 * back.r;
          end = mix(end, vec3(0.74, 1.0, 0.9) * breath * mix(0.95, 1.12, open) * mix(mix(0.66, 0.85, open), 1.0, smoothstep(0.25, 0.75, tree.g)) * (0.82 + 0.3 * texture2D(veinMap, q * vec2(0.5, 0.16)).a), smoothstep(0.15, 0.85, tree.r) * inside * (0.62 + 0.38 * smoothstep(2.6, 0.2, q.y)));
          end *= 1.0 - 0.6 * under;
          col += end * seen;
          // (the mist lies between: from far off only the light comes through it, never the dark of the wood)
          float haze = exp(-pow(vFar * 0.021, 2.0));
          col *= power * (1.0 + 0.6 * afar);
          col /= 1.0 + 0.55 * max(0.0, col.g - 0.5); // (it brightens without burning out)
          float lum = max(col.g, col.b);
          gl_FragColor = vec4(col, mouth * smoothstep(0.0, 0.25, power) * mix(clamp(lum * 1.5, 0.0, 1.0), 1.0, haze));
        }`,
    }),
  );
  passage.position.set(0, 2.7, D);
  passage.renderOrder = 1;
  passage.name = 'passage';
  group.add(passage);
  // The water mirrors only what stands above it, and its ripples look a little below that: there, along the foot of the
  // opening, the mirror showed the bare trunk, a black line before the light. A low strip further in shows it the same
  // passage; from above the water the opening hides it.
  const foot = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.6), passage.material.clone());
  Object.assign(foot.material.uniforms, passage.material.uniforms, { back: { value: 1.3 } });
  foot.geometry.translate(0, 0.3 - 2.7, 0);
  foot.position.set(0, 2.7, D - 1.3);
  foot.renderOrder = 0;
  foot.name = 'passage foot';
  group.add(foot);
  /* the road: light that lies on the water before the door, once it stands open; it runs toward it */
  const road = new THREE.PlaneGeometry(5.2, 17);
  road.rotateX(-Math.PI / 2);
  const roadMesh = new THREE.Mesh(
    road,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -4,
      uniforms: { time, open, hush, veinMap: shared.veinMap },
      vertexShader: /* glsl */ `varying vec2 vP; void main() { vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec2 vP; uniform float time; uniform float open; uniform float hush; uniform sampler2D veinMap;
        void main() {
          float u = (8.5 - vP.y) / 17.0; // 1 at the door
          float wide = mix(0.75, 2.1, u);
          float x = vP.x + sin(vP.y * 1.3 + time * 0.8) * 0.12;
          float body = exp(-x * x / (wide * wide) * 1.6);
          // the way the water breaks it
          float a = texture2D(veinMap, vec2(x * 0.07 + 0.1, vP.y * 0.55 + time * 0.03)).a, b = texture2D(veinMap, vec2(x * 0.1 - 0.3, vP.y * 0.93 - time * 0.05)).a;
          float glitter = smoothstep(0.9, 1.35, a + b);
          float wave = pow(0.5 + 0.5 * sin(vP.y * 0.9 + time * 2.6), 6.0); // it runs in
          float k = open * hush * body * smoothstep(0.0, 0.6, u) * (1.0 - smoothstep(0.84, 1.0, u)) * (0.1 + 0.4 * glitter + 0.5 * wave * (0.35 + 0.65 * glitter)) * (0.35 + 0.65 * u);
          gl_FragColor = vec4((vec3(0.12, 0.9, 0.66) + vec3(0.25, 0.25, 0.2) * wave) * k, 1.0);
        }`,
    }),
  );
  roadMesh.position.set(0, 0.018, D + 9.4);
  roadMesh.renderOrder = 2;
  roadMesh.layers.set(1);
  roadMesh.visible = false;
  group.add(roadMesh);
  group.rotation.y = yaw;
  return {
    group,
    power,
    open,
    bark: group.userData.bark,
    /** Where the light is, for the sprites and lamps that belong to it: metres along the channel, and up. */
    at: out.clone().multiplyScalar(D).setY(2.4),
    update(dt) {
      phase.value += dt * (0.05 + 0.11 * open.value);
      roadMesh.visible = open.value > 0.01;
    },
  };
};
