import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { W, H, Z_BACK, Z_END, WAINSCOT, CHANDELIERS, MASK_WALL } from './house.js';
import { rng } from './textures.js';

/*
 * What has gathered in the house (2026-12-23), all made in code: strips of paper hanging off the walls where decay.js
 * tore it, threads and webs, plaster and paper fallen under the torn places, and the light that shows under some of the
 * doors, with someone's feet passing in it.
 * Everything still is merged or instanced: about a dozen draw calls in all.
 */
/** Where dressing.js hangs its paintings: [side, z]. */
const PAINTINGS = [[1, -3.3], [-1, -7.6], [1, -21.6], [-1, -27.0], [1, -31.2], [-1, -39.6]];
const R = rng(20261223);
const rand = (a = 1, b = null) => (b == null ? R() * a : a + R() * (b - a));

const canvas = (w, h, draw, srgb = true) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/* ── a spider's web in a corner: threads from the corner, and the sagging rounds between them ── */
const webTexture = () =>
  canvas(512, 512, (x, w) => {
    x.clearRect(0, 0, w, w);
    x.lineCap = 'round';
    const n = 11, ends = [];
    for (let i = 0; i < n; i++) ends.push([(Math.PI / 2) * ((i + rand(-0.25, 0.25) * (i && i < n - 1 ? 1 : 0)) / (n - 1)), w * rand(0.72, 0.99)]);
    const at = (i, k) => [Math.cos(ends[i][0]) * ends[i][1] * k, Math.sin(ends[i][0]) * ends[i][1] * k];
    x.strokeStyle = 'rgba(255,255,255,0.62)';
    for (let i = 0; i < n; i++) {
      x.lineWidth = rand(0.9, 1.7);
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(...at(i, 1));
      x.stroke();
    }
    for (let r = 0.1; r < 0.97; r += rand(0.022, 0.05)) {
      for (let i = 0; i < n - 1; i++) {
        if (R() < 0.1 + r * 0.16) continue; // broken here
        const a = at(i, r * rand(0.985, 1.015)), b = at(i + 1, r * rand(0.985, 1.015)), sag = 0.93 - 0.05 * R();
        x.strokeStyle = `rgba(255,255,255,${(0.16 + 0.34 * R()).toFixed(2)})`;
        x.lineWidth = rand(0.6, 1.2);
        x.beginPath();
        x.moveTo(...a);
        x.quadraticCurveTo(((a[0] + b[0]) / 2) * sag, ((a[1] + b[1]) / 2) * sag, ...b);
        x.stroke();
      }
    }
    // dust caught in it, and the grey veil of older threads by the corner
    for (let i = 0; i < 260; i++) {
      const r = w * Math.pow(R(), 1.4) * 0.8, a = (R() * Math.PI) / 2;
      x.fillStyle = `rgba(255,255,255,${(0.1 + 0.4 * R()).toFixed(2)})`;
      x.fillRect(Math.cos(a) * r, Math.sin(a) * r, rand(0.8, 2.4), rand(0.8, 2.4));
    }
    const g = x.createRadialGradient(0, 0, 0, 0, 0, w * 0.5);
    g.addColorStop(0, 'rgba(255,255,255,0.34)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, w, w);
  });

const strip = (len, wid, curl, twist) => {
  // paper hanging from its top edge: down the wall, out, and rolled back on itself at the end
  const nx = 4, ny = 14, g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, c = new Float32Array(p.count * 3);
  const ragged = Array.from({ length: nx + 1 }, () => rand(-0.05, 0.05));
  let y = 0, o = 0.004, a = 0;
  const line = [];
  for (let j = 0; j <= ny; j++) {
    line.push([y, o, a]);
    const t = j / ny;
    a = curl * Math.pow(t, 1.7) + 0.16 * Math.sin(t * 5 + twist * 9);
    y -= (Math.cos(a) * len) / ny;
    o += (Math.sin(a) * len) / ny;
  }
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const k = j * (nx + 1) + i, u = i / nx - 0.5, t = j / ny;
      const narrow = 1 - 0.55 * Math.pow(t, 1.3) + ragged[i] * (0.4 + t);
      p.setXYZ(k, line[j][0], u * wid * narrow + twist * t * t * wid, line[j][1] + 0.12 * wid * twist * u * t * 4 + Math.max(0, 0.012 * (1 - 4 * u * u)) * t);
      const s = 0.55 + 0.45 * R() * (0.6 + 0.4 * t);
      c[k * 3] = s, (c[k * 3 + 1] = s * 0.93), (c[k * 3 + 2] = s * 0.78);
    }
  // (x: up; y: along the wall; z: out from it) turned by the caller
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
};

/**
 * torn: { L(z, y), R(z, y) } from decay.js (reader); doors: house.doors. Returns { group, update(t, player), noMirror }.
 */
export const buildDecor = ({ scene, house, torn, lite = false }) => {
  const group = new THREE.Group();
  scene.add(group);
  const noMirror = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  const uTime = { value: 0 };
  const doorAt = (side, z, pad = 0.62) => house.doors.some((d) => d.side === side && Math.abs(d.z - z) < pad);

  /* ── torn paper hanging ── */
  {
    const list = [];
    for (const side of [-1, 1]) {
      const f = side < 0 ? torn.L : torn.R;
      for (let z = Z_BACK - 0.4; z > Z_END + 0.4; z -= 0.11) {
        for (let y = H - 0.25; y > WAINSCOT + 0.35; y -= 0.07) {
          // the lower lip of the paper above a bare place: that is where a strip still holds
          if (!(f(z, y) < 0.47 && f(z, y - 0.09) > 0.53) || R() < 0.45 || doorAt(side, z, 0.5)) continue;
          if (PAINTINGS.some(([ps, pz]) => ps === side && Math.abs(pz - z) < 0.85 && y > 1.2 && y < 2.75)) continue;
          if (z < MASK_WALL.z0 + 0.6 && z > MASK_WALL.z1 - 0.6 && y < 3.0) continue; // clear of the masks
          if (list.some((s) => s.side === side && Math.abs(s.z - z) < 0.17 && Math.abs(s.y - y) < 0.4)) continue;
          let room = 0;
          while (room < 1.0 && f(z, y - 0.1 - room) > 0.5) room += 0.07;
          list.push({ side, z, y, len: Math.min(rand(0.16, 0.62), room * rand(0.8, 1.15) + 0.1) });
          break;
        }
      }
    }
    const parts = [];
    for (const s of list) {
      const g = strip(s.len, rand(0.09, 0.24), rand(1.6, 4.6), rand(-0.5, 0.5));
      // (up, along, out) → (y, z, x)
      m4.set(0, 0, -s.side, (s.side * W) / 2 - s.side * 0.002, 1, 0, 0, s.y, 0, -s.side, 0, s.z, 0, 0, 0, 1);
      g.applyMatrix4(m4);
      parts.push(g);
    }
    if (parts.length) {
      const mat = new THREE.MeshStandardMaterial({ vertexColors: true, color: new THREE.Color(0.23, 0.19, 0.135), roughness: 0.92, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(mergeGeometries(parts), mat);
      mesh.castShadow = !lite;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    group.userData.strips = list;
  }

  /* ── what has fallen: plaster, grit, flakes of paper; thick under the bare places, thin elsewhere ── */
  {
    const lump = new THREE.IcosahedronGeometry(1, 1), lp = lump.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < lp.count; i++) {
      v.fromBufferAttribute(lp, i);
      const n = 0.72 + 0.5 * Math.abs(Math.sin(v.x * 5.1 + v.y * 3.7) * Math.cos(v.z * 4.3 - v.y * 2.1));
      lp.setXYZ(i, v.x * n, Math.max(-0.35, v.y * n * 0.62), v.z * n);
    }
    lump.computeVertexNormals();
    const N = lite ? 420 : 1100;
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.97, flatShading: true });
    const stones = new THREE.InstancedMesh(lump, mat, N), col = new THREE.Color();
    const under = (side, z) => {
      const f = side < 0 ? torn.L : torn.R;
      let k = 0;
      for (let y = WAINSCOT + 0.2; y < H; y += 0.25) k += f(z, y) > 0.53 ? 1 : 0;
      return k / 9;
    };
    let n = 0;
    for (let guard = 0; n < N && guard < N * 30; guard++) {
      const side = R() < 0.5 ? -1 : 1, z = rand(Z_END + 0.3, Z_BACK - 0.2), k = under(side, z);
      if (R() > 0.1 + 1.2 * k || doorAt(side, z, 0.5)) continue;
      const away = Math.pow(R(), 2.4) * (0.35 + 0.75 * k), s = 0.003 + 0.03 * Math.pow(R(), 5) * (0.4 + k * 1.2) + 0.004 * R();
      m4.compose(v.set(side * (W / 2 - 0.045 - away), s * 0.3, z), q.setFromEuler(e.set(rand(-0.5, 0.5), rand(6.3), rand(-0.5, 0.5))), one.set(s * rand(0.7, 1.5), s * rand(0.5, 1), s * rand(0.7, 1.4)));
      stones.setMatrixAt(n, m4);
      const b = rand(0.10, 0.26);
      stones.setColorAt(n++, col.setRGB(b, b * 0.88, b * 0.68));
    }
    stones.count = n;
    stones.castShadow = false;
    stones.receiveShadow = true;
    stones.frustumCulled = false;
    group.add(stones);
    noMirror.push(stones);

    // flakes: thin curled scraps of the paper
    const flake = new THREE.PlaneGeometry(1, 1, 3, 1);
    flake.rotateX(-Math.PI / 2);
    const fp = flake.attributes.position;
    for (let i = 0; i < fp.count; i++) fp.setY(i, 0.32 * Math.pow(fp.getX(i) * 1.6, 2));
    flake.computeVertexNormals();
    const M = lite ? 160 : 460;
    const flakes = new THREE.InstancedMesh(flake, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, side: THREE.DoubleSide }), M);
    n = 0;
    for (let guard = 0; n < M && guard < M * 30; guard++) {
      const side = R() < 0.5 ? -1 : 1, z = rand(Z_END + 0.3, Z_BACK - 0.2), k = under(side, z);
      if (R() > 0.12 + k) continue;
      const s = rand(0.012, 0.06), away = Math.pow(R(), 1.5) * (0.5 + 0.8 * k);
      m4.compose(v.set(side * (W / 2 - 0.05 - away), 0.004, z), q.setFromEuler(e.set(rand(-0.25, 0.25), rand(6.3), rand(-0.2, 0.2))), one.set(s, s * rand(0.5, 1), s * rand(0.6, 2.2)));
      flakes.setMatrixAt(n, m4);
      const b = rand(0.07, 0.24);
      flakes.setColorAt(n++, col.setRGB(b, b * 0.86, b * 0.64));
    }
    flakes.count = n;
    flakes.receiveShadow = true;
    flakes.frustumCulled = false;
    group.add(flakes);
    noMirror.push(flakes);
    one.set(1, 1, 1);
  }

  /* ── webs: in the corners under the ceiling, over the doors, from the chandeliers' chains ── */
  {
    const parts = [];
    const web = (o, a, b, s, sag = 0.14) => {
      // o: the corner; a, b: the two edges it hangs between (unit vectors); a small quad grid that sags in the middle
      const g = new THREE.PlaneGeometry(1, 1, 5, 5), p = g.attributes.position, uv = g.attributes.uv, d = new THREE.Vector3().crossVectors(a, b).normalize();
      for (let i = 0; i < p.count; i++) {
        const u = uv.getX(i), w = uv.getY(i), k = sag * s * Math.sin(Math.min(1, u) * Math.PI * 0.8) * Math.sin(Math.min(1, w) * Math.PI * 0.8);
        p.setXYZ(i, o.x + (a.x * u + b.x * w) * s + d.x * k, o.y + (a.y * u + b.y * w) * s + d.y * k - 0.10 * s * u * w, o.z + (a.z * u + b.z * w) * s + d.z * k);
        uv.setXY(i, u, 1 - w);
      }
      parts.push(g);
    };
    const V = (x, y, z) => new THREE.Vector3(x, y, z), D = V(0, -1, 0);
    for (let z = Z_BACK - 0.05, i = 0; z > Z_END; z -= rand(2.2, 4.6), i++) {
      const side = i % 2 ? 1 : -1, s = rand(0.35, 0.95);
      // from the cornice down the wall and out under the ceiling
      web(V(side * (W / 2 - 0.03), H - 0.05, z), V(-side * 0.86, -0.06, rand(-0.4, 0.4)).normalize(), V(-side * 0.12, -1, rand(-0.5, 0.5)).normalize(), s, rand(-0.2, 0.2));
    }
    for (const d of house.doors) if (R() < 0.75) web(V((d.side * W) / 2 - d.side * 0.05, 2.33, d.z + (R() < 0.5 ? 0.6 : -0.6) * 0.95), V(-d.side * 0.3, 0, R() < 0.5 ? 1 : -1).normalize(), V(-d.side * 0.1, 0.9, 0.1).normalize(), rand(0.28, 0.5));
    for (const z of CHANDELIERS) for (const k of [0, 1, 2]) web(V(0.02, H - 0.1, z), V(Math.cos(k * 2.1 + 0.4), -0.02, Math.sin(k * 2.1 + 0.4)).normalize(), D, rand(0.5, 0.8), 0.1);
    for (const x of [-1, 1]) (web(V(x * (W / 2 - 0.03), H - 0.05, Z_BACK - 0.02), V(-x, 0, -0.2).normalize(), V(0, -1, -0.1).normalize(), 1.05), web(V(x * (W / 2 - 0.02), WAINSCOT + 0.05, Z_END + 0.03), V(-x, 0, 0.1).normalize(), V(0, 1, 0.1).normalize(), 0.5));
    const mat = new THREE.MeshStandardMaterial({ map: webTexture(), color: new THREE.Color(0.55, 0.5, 0.42), roughness: 1, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
    // (it stirs in the air)
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float k = uv.x * (1.0 - uv.x) * uv.y * 4.0; transformed += k * 0.016 * vec3(sin(uTime * 0.7 + position.z * 3.0), 0.4 * sin(uTime * 0.9 + position.x * 5.0), cos(uTime * 0.6 + position.z * 2.0)); }');
    };
    const mesh = new THREE.Mesh(mergeGeometries(parts), mat);
    mesh.renderOrder = 3;
    group.add(mesh);
    noMirror.push(mesh);
  }

  /* ── threads hanging from the ceiling (i10, i11): hair-thin, a little dust on them, stirring ── */
  {
    const N = lite ? 60 : 150, g = new THREE.InstancedBufferGeometry(), base = new THREE.PlaneGeometry(1, 1, 1, 10);
    base.translate(0, -0.5, 0);
    g.index = base.index;
    g.attributes = { ...base.attributes };
    const at = new Float32Array(N * 4), w = new Float32Array(N * 2);
    for (let i = 0; i < N; i++) {
      const z = rand(Z_END + 0.5, Z_BACK - 0.3), x = (R() < 0.7 ? Math.sign(R() - 0.5) * (0.85 + 0.8 * R()) : rand(-0.8, 0.8));
      at.set([x, H - 0.01, z, 0.12 + 0.75 * Math.pow(R(), 2)], i * 4);
      w.set([0.0011 + 0.0016 * R(), R()], i * 2);
    }
    g.setAttribute('at', new THREE.InstancedBufferAttribute(at, 4));
    g.setAttribute('wide', new THREE.InstancedBufferAttribute(w, 2));
    g.instanceCount = N;
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(0.16, 0.135, 0.1), roughness: 1, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = uTime;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime; attribute vec4 at; attribute vec2 wide;').replace('#include <begin_vertex>', `
        float t = -position.y;
        vec3 transformed = vec3(at.x, at.y - t * at.w, at.z);
        transformed.x += t * t * at.w * 0.07 * sin(uTime * 0.6 + wide.y * 40.0) + 0.02 * sin(t * 9.0 + wide.y * 20.0) * t;
        transformed.z += t * t * at.w * 0.07 * cos(uTime * 0.47 + wide.y * 30.0) + 0.02 * cos(t * 7.0 + wide.y * 33.0) * t;
        vec3 sideways = normalize(cross(vec3(0.0, 1.0, 0.0), cameraPosition - transformed));
        // never thinner than a pixel's worth, or it would crawl
        float d = distance(cameraPosition, transformed);
        transformed += sideways * position.x * max(wide.x, d * 0.0007);`);
    };
    const mesh = new THREE.Mesh(g, mat);
    mesh.frustumCulled = false;
    group.add(mesh);
    noMirror.push(mesh);
  }

  /* ── light under the doors: some rooms are not empty ── */
  const leaks = [];
  {
    const g = new THREE.PlaneGeometry(1.5, 1.05, 1, 1);
    g.rotateX(-Math.PI / 2);
    for (const [i, d] of house.doors.entries()) {
      if (![0, 2, 4, 6].includes(i)) continue;
      const u = { k: { value: 0 }, feet: { value: new THREE.Vector4(9, 9, 0.05, 0) }, t: uTime, seed: { value: i * 7.3 } };
      const mat = new THREE.ShaderMaterial({
        uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
          varying vec2 vUv; uniform float k; uniform vec4 feet; uniform float t; uniform float seed;
          void main() {
            // x across the door (metres from its middle), d out into the corridor
            float x = (vUv.x - 0.5) * 1.5, d = (1.0 - vUv.y) * 1.05;
            float open = 0.45 + d * 0.22; // the gap's light spreads as it comes out
            float across = smoothstep(open + 0.02, open - 0.26 - d * 0.5, abs(x));
            float fall = (1.0 * exp(-d * 110.0) + 0.085 * exp(-d * 8.0) + 0.014 * exp(-d * 2.4)) * smoothstep(1.05, 0.3, d);
            // whoever stands behind the door: two feet, sharp at the gap, soft further out
            float w = 0.045 + d * 0.06;
            float shade = 1.0 - 0.94 * max(smoothstep(w + 0.02 + d * 0.12, w * 0.6, abs(x - feet.x * (1.0 + d * 0.25))), smoothstep(w + 0.02 + d * 0.12, w * 0.6, abs(x - feet.y * (1.0 + d * 0.25)))) * exp(-d * 0.9);
            float fl = 0.88 + 0.12 * sin(t * 7.0 + seed) * sin(t * 4.3 + seed * 2.0);
            gl_FragColor = vec4(vec3(1.0, 0.62, 0.30) * across * fall * shade * fl * k, 1.0);
          }`,
      });
      const m = new THREE.Mesh(g, mat);
      m.position.set((d.side * W) / 2 - d.side * 0.03, 0.012, d.z);
      m.rotation.y = d.side < 0 ? Math.PI / 2 : -Math.PI / 2;
      m.translateZ(0.5);
      m.renderOrder = 2;
      group.add(m);
      leaks.push({ d, u, m, walk: null, next: 6 + rand(10), base: 0.11 });
    }
  }
  const update = (t, dt, player) => {
    uTime.value = t;
    for (const l of leaks) {
      const near = Math.abs(l.d.z - player.z);
      l.m.visible = near < 26;
      l.u.k.value += ((l.dark ? 0 : l.base) - l.u.k.value) * (1 - Math.exp(-dt * 3));
      // someone crosses the room behind the door; when you come close they stop, and listen
      if (!l.walk && t > l.next && near < 12) l.walk = { x: -0.8, v: 0.55, step: 0, wait: 0 };
      const w = l.walk;
      if (w) {
        const stop = near < 2.4 && Math.abs(w.x) < 0.16 && w.wait < 5;
        if (stop) w.wait += dt;
        else (w.x += w.v * dt), (w.step += dt * 5);
        l.u.feet.value.x = w.x - 0.09 + (stop ? 0 : 0.10 * Math.sin(w.step));
        l.u.feet.value.y = w.x + 0.09 - (stop ? 0 : 0.10 * Math.sin(w.step));
        if (w.x > 0.85) (l.walk = null), (l.next = t + 14 + rand(22)), l.u.feet.value.set(9, 9, 0, 0);
      }
    }
  };
  return { group, update, noMirror, leaks };
};
