/*
 * The light and its four vessels. One point of light travels the whole page; what holds it changes:
 *   0  bare: the light on its own (the mark's centre dot)
 *   1  the lantern of The Fourth Way (blender/lantern_build.py)
 *   2  the sealed vessel of Shadow to Gold (blender/flask.py); its contents turn black, white, red, gold
 *   3  the ember in its sphere of gold rings, of The Wild Pendulum
 *   4  the pearl of The Pearl: the light is the thing itself
 * Each vessel is real geometry round the light, so the light throws that vessel's own shadows on the walls.
 */
import * as THREE from 'three';

const col = (hex) => new THREE.Color(hex);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function canvasTex(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const NOISE = /* glsl */ `
float h13(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vnoise(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h13(i), h13(i + vec3(1,0,0)), f.x), mix(h13(i + vec3(0,1,0)), h13(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h13(i + vec3(0,0,1)), h13(i + vec3(1,0,1)), f.x), mix(h13(i + vec3(0,1,1)), h13(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 11.7; a *= 0.5; } return s; }`;

/** A surface a hand's width from the flame would burn the picture out: cap what the flame itself puts on it. */
function tame(material, diffuse, specular, key) {
  material.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.directDiffuse = min(reflectedLight.directDiffuse, vec3(${diffuse.map((v) => v.toFixed(3)).join(', ')}));
      reflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(${specular.map((v) => v.toFixed(3)).join(', ')}));`);
  };
  material.customProgramCacheKey = () => 'tame-' + key;
  return material;
}

export function makeVessels({ rig, lamp, gltfLoader, low, time }) {
  const groups = [0, 1, 2, 3, 4].map(() => { const g = new THREE.Group(); rig.add(g); return g; });
  const color = new THREE.Color();
  const tmpC = new THREE.Color();

  /* a soft halo round the light, in the air */
  const glowTex = canvasTex(128, (g, s) => {
    const r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.12, 'rgba(255,255,255,0.55)');
    r.addColorStop(0.35, 'rgba(255,255,255,0.13)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, s, s);
  });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  rig.add(halo);

  /* ---- 0: the bare light ---- */
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }));
  groups[0].add(core);

  // the two models are fetched when the page asks (it does once it moves, or after a few idle seconds)
  let fetchModels;
  const asked = new Promise((go) => { fetchModels = go; });

  /* ---- 1: the lantern ---- */
  const lantern = { ready: false, flameY: 0, root: null };
  const flameTex = canvasTex(128, (g, s) => {
    g.clearRect(0, 0, s, s);
    const grd = g.createRadialGradient(s * 0.5, s * 0.66, 0, s * 0.5, s * 0.6, s * 0.46);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.35, 'rgba(255,224,150,0.95)');
    grd.addColorStop(0.7, 'rgba(255,150,50,0.5)'); grd.addColorStop(1, 'rgba(255,110,20,0)');
    g.fillStyle = grd;
    g.beginPath();
    g.moveTo(s * 0.5, s * 0.02);
    g.bezierCurveTo(s * 0.78, s * 0.42, s * 0.76, s * 0.9, s * 0.5, s * 0.97);
    g.bezierCurveTo(s * 0.24, s * 0.9, s * 0.22, s * 0.42, s * 0.5, s * 0.02);
    g.fill();
  });
  const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false, color: new THREE.Color(3.4, 2.5, 1.3) }));
  flame.center.set(0.5, 0.18);
  flame.scale.set(0.03, 0.062, 1);
  groups[1].add(flame);
  asked.then(() => Promise.all([gltfLoader.loadAsync('assets/models/lantern.glb'), fetch('assets/models/lantern.json').then((r) => r.json())])).then(([g, info]) => {
    const root = g.scene;
    const fp = info.FlamePoint || [0, 0.129, 0];
    const FLAME_UP = 0.024;                       // the light is the middle of the flame, not the tip of the wick
    lantern.flameY = fp[1];
    root.position.set(-fp[0], -(fp[1] + FLAME_UP), -fp[2]);
    flame.position.y = -FLAME_UP + 0.004;
    root.traverse((o) => {
      if (!o.isMesh) return;
      const name = o.material.name || '';
      o.receiveShadow = false;
      if (/glass/i.test(name)) {
        // panes: nothing of their own, only what glances off them
        o.material = new THREE.MeshPhysicalMaterial({ color: 0x000000, transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0, envMapIntensity: 2.4, depthWrite: false, emissive: col('#ffb45e'), emissiveIntensity: 0.035, side: THREE.DoubleSide });
        o.castShadow = false;
        o.renderOrder = 3;
      } else {
        o.castShadow = true;
        o.material.envMapIntensity = 1.5;
        tame(o.material, [0.2, 0.1, 0.034], [0.5, 0.27, 0.1], 'lantern');
        if (/bronze/i.test(name)) lantern.bronze = o.material;
      }
    });
    groups[1].add(root);
    lantern.root = root;
    lantern.ready = true;
  }).catch((e) => console.warn('lantern not loaded', e));

  /* ---- 2: the sealed vessel ---- */
  const flask = { ready: false };
  const brewU = { uTime: time, uStage: { value: 0 }, uGlow: { value: 1 } };
  const brew = new THREE.Mesh(new THREE.SphereGeometry(0.0735, 40, 28), new THREE.ShaderMaterial({
    uniforms: brewU, fog: false,
    vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float uTime, uStage, uGlow; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
      void main(){
        float ndv = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        vec3 p = vP * 26.0;
        float t = uTime * 0.16;
        // cloud turning slowly, rising in the middle
        float sw = fbm(p + vec3(sin(p.y * 0.6 + t) * 1.6, -t * 2.0, cos(p.x * 0.5 - t) * 1.6));
        float sw2 = fbm(p * 2.1 - vec3(0.0, t * 3.0, t));
        float cloud = smoothstep(0.28, 0.75, sw * 0.7 + sw2 * 0.45);
        // black, white, red, gold: the four colours of the work
        vec3 c0 = vec3(0.012, 0.012, 0.016), c1 = vec3(1.0, 0.96, 0.86), c2 = vec3(0.86, 0.07, 0.035), c3 = vec3(1.0, 0.66, 0.17);
        float s = uStage;
        vec3 a = s < 1.0 ? mix(c0, c1, s) : (s < 2.0 ? mix(c1, c2, s - 1.0) : mix(c2, c3, s - 2.0));
        float lum = s < 1.0 ? mix(0.16, 0.95, s * s) : (s < 2.0 ? mix(0.95, 0.9, s - 1.0) : mix(0.9, 1.2, s - 2.0));
        vec3 col = a * lum * (0.16 + 1.15 * cloud * cloud) * (0.3 + 0.7 * ndv);
        // in the black there are still a few sparks
        float spark = step(0.985, h13(floor(p * 1.4 + vec3(0.0, -t * 6.0, 0.0)))) * (1.0 - smoothstep(0.0, 1.0, s));
        col += vec3(1.0, 0.72, 0.3) * spark * 2.2;
        gl_FragColor = vec4(col * uGlow, 1.0);
      }`,
  }));
  groups[2].add(brew);
  asked.then(() => gltfLoader.loadAsync('assets/models/flask.glb')).then((g) => {
    const root = g.scene;
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.receiveShadow = false;
      const name = o.material.name || '';
      if (/glass/i.test(name)) {
        // glass: nothing of its own, a bright rim, and the sky glancing off it
        o.material = new THREE.MeshPhysicalMaterial({ color: 0x000000, transparent: true, opacity: 0.06, roughness: 0.03, metalness: 0, envMapIntensity: 3.0, depthWrite: false, side: THREE.DoubleSide });
        o.material.onBeforeCompile = (sh) => {
          sh.fragmentShader = sh.fragmentShader
            .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
              reflectedLight.directSpecular = min(reflectedLight.directSpecular, vec3(0.5));`)
            .replace('#include <opaque_fragment>', `
              float rimG = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.4);
              diffuseColor.a = clamp(diffuseColor.a + rimG * 0.5, 0.0, 1.0);
              outgoingLight += vec3(0.85, 0.92, 1.0) * rimG * 0.16;
              #include <opaque_fragment>`);
        };
        o.material.customProgramCacheKey = () => 'flask-glass';
        o.castShadow = false;
        o.renderOrder = 4;
      } else {
        o.castShadow = true;
        o.material.envMapIntensity = 1.2;
        tame(o.material, [0.16, 0.12, 0.09], [0.3, 0.24, 0.18], 'flask');
      }
    });
    groups[2].add(root);
    flask.ready = true;
  }).catch(() => { /* the contents alone still read as a light */ });

  /* ---- 3: the ember in its sphere of gold rings ---- */
  {
    const R = 0.2, N = low ? 30 : 42;
    const pos = [], nor = [], idx = [];
    const SEG = low ? 56 : 80, SID = 5, tube = 0.0013;
    let base = 0;
    for (let i = 0; i < N; i++) {
      const lat = (-78 + (156 * i) / (N - 1)) * Math.PI / 180;
      const rr = R * Math.cos(lat), y = R * Math.sin(lat);
      for (let a = 0; a <= SEG; a++) {
        const th = (a / SEG) * Math.PI * 2;
        const cx = Math.cos(th), cz = Math.sin(th);
        for (let b = 0; b < SID; b++) {
          const ph = (b / SID) * Math.PI * 2;
          // the ring's own cross-section, turned to lie on the sphere
          const nx = Math.cos(ph) * Math.cos(lat) * cx - Math.sin(ph) * Math.sin(lat) * cx * 0 + 0, ny = 0, nz = 0;
          const ox = Math.cos(ph), oy = Math.sin(ph);
          // radial (outward on the sphere) and vertical directions at this point of the ring
          const rx = Math.cos(lat) * cx, ry = Math.sin(lat), rz = Math.cos(lat) * cz;
          const ux = -Math.sin(lat) * cx, uy = Math.cos(lat), uz = -Math.sin(lat) * cz;
          const dx = rx * ox + ux * oy, dy = ry * ox + uy * oy, dz = rz * ox + uz * oy;
          pos.push(rr * cx + dx * tube, y + dy * tube, rr * cz + dz * tube);
          nor.push(dx, dy, dz);
        }
      }
      for (let a = 0; a < SEG; a++) for (let b = 0; b < SID; b++) {
        const b2 = (b + 1) % SID;
        const p0 = base + a * SID + b, p1 = base + (a + 1) * SID + b, p2 = base + (a + 1) * SID + b2, p3 = base + a * SID + b2;
        idx.push(p0, p1, p2, p0, p2, p3);
      }
      base += (SEG + 1) * SID;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    const ringMat = new THREE.MeshStandardMaterial({ color: col('#f0b955'), metalness: 1, roughness: 0.3, envMapIntensity: 1.6, emissive: col('#ff7a2a'), emissiveIntensity: 0.05 });
    tame(ringMat, [0.3, 0.14, 0.03], [1.5, 0.7, 0.16], 'rings');
    const rings = new THREE.Mesh(g, ringMat);
    rings.castShadow = true;
    rings.receiveShadow = false;
    const emberU = { uTime: time };
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.034, 28, 18), new THREE.ShaderMaterial({
      uniforms: emberU, fog: false,
      vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform float uTime; varying vec3 vP; varying vec3 vN; varying vec3 vV; ${NOISE}
        void main(){ float n = fbm(vP * 70.0 + vec3(0.0, uTime * 0.25, uTime * 0.1)); float ndv = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
          float hot = smoothstep(0.3, 0.75, n) * (0.75 + 0.25 * sin(uTime * 1.7 + n * 9.0));
          vec3 c = mix(vec3(0.5, 0.03, 0.0), vec3(1.0, 0.42, 0.08), hot) * (0.9 + 3.2 * hot) * (0.4 + 0.6 * ndv);
          gl_FragColor = vec4(c, 1.0); }`,
    }));
    const ball = new THREE.Group();
    ball.add(rings, ember);
    groups[3].add(ball);
    groups[3].userData.ball = ball;
  }

  /* ---- 4: the pearl ---- */
  const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 72, 48), new THREE.ShaderMaterial({
    uniforms: { uTime: time }, fog: false,
    vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; varying float vUp; void main(){ vP = position; vN = normalize(normalMatrix * normal); vUp = normal.y; vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: `uniform float uTime; varying vec3 vP; varying vec3 vN; varying vec3 vV; varying float vUp; ${NOISE}
      void main(){
        vec3 n = normalize(vN), vw = normalize(vV);
        float ndv = clamp(dot(n, vw), 0.0, 1.0);
        // nacre: thin layers of shell, rose to cream to sea green with the angle they are seen at, drifting slowly
        float lay = fbm(vP * vec3(6.0, 11.0, 6.0) + vec3(0.0, uTime * 0.035, uTime * 0.02));
        float ang = ndv * 1.15 + lay * 0.8 + vUp * 0.22;
        vec3 orient = 0.5 + 0.5 * cos(6.283 * (ang + vec3(0.0, 0.14, 0.3)));
        float film = 0.18 + 0.34 * (1.0 - ndv);
        vec3 body = mix(vec3(1.0, 0.93, 0.82), orient * vec3(1.08, 0.98, 0.94) + 0.12, film);
        // lit from the low sky behind and above, dark gold where it turns to the ground, a light of its own at the heart
        float sky = smoothstep(-0.75, 0.95, vUp);
        vec3 shade = mix(vec3(0.2, 0.135, 0.07), vec3(1.0), sky);
        float heart = 0.5 + 0.4 * pow(ndv, 1.6);
        float bounce = smoothstep(-0.35, -0.95, vUp) * 0.34;
        float edge = pow(1.0 - ndv, 3.2) * 0.42 * sky;
        vec3 l1 = normalize(vec3(-0.42, 0.8, 0.5));
        float rr = max(dot(reflect(-l1, n), vw), 0.0);
        float sp = pow(rr, 120.0) * 2.2 + pow(rr, 14.0) * 0.2;
        gl_FragColor = vec4(body * (shade * heart + bounce * vec3(1.0, 0.86, 0.66) + edge) * 0.98 + vec3(1.0, 0.96, 0.9) * sp, 1.0); }`,
  }));
  groups[4].add(pearl);

  const BASE = [col('#ffc995'), col('#ffb45e'), col('#f4eedd'), col('#ff8a3c'), col('#fff0d6')];
  const STAGE = [col('#9aa3b0'), col('#fff4df'), col('#ff4a38'), col('#ffc35a')];
  const HALO = [1.25, 0.3, 0.42, 0.6, 1.7];
  const HALO_I = [0.42, 0.22, 0.2, 0.34, 0.16];
  const POWER = [1, 1, 1, 1, 1];
  let stage = 0;
  const vel = new THREE.Vector3(), last = new THREE.Vector3(), tilt = new THREE.Vector2();

  function update({ w, f, turn, t, dt, lampNow, camera, power }) {
    // the vessel's contents: black while you arrive, then white, red, gold as you read down the chapter
    const goal = turn < 0 ? 0 : turn > 0 ? 3 : clamp((f + 0.02) / 0.5, 0, 1) * 3;
    stage += (goal - stage) * (1 - Math.exp(-dt * 2.2));
    brewU.uStage.value = stage;
    const si = Math.min(2, Math.floor(stage)), sf = stage - si;
    tmpC.lerpColors(STAGE[si], STAGE[si + 1], sf);
    const stagePower = stage < 1 ? 0.3 + 0.7 * stage * stage : 1.0;

    color.setRGB(0, 0, 0);
    let sum = 0, haloS = 0, haloI = 0, pw = 0;
    for (let k = 0; k < groups.length; k++) {
      const wk = w[k];
      groups[k].visible = wk > 0.003;
      if (!groups[k].visible) continue;
      const s = Math.max(1e-3, wk);
      groups[k].scale.setScalar(k === 0 ? 1 : 0.35 + 0.65 * s);
      const c = k === 2 ? tmpC : BASE[k];
      color.r += c.r * wk; color.g += c.g * wk; color.b += c.b * wk;
      sum += wk; haloS += HALO[k] * wk; haloI += HALO_I[k] * wk; pw += POWER[k] * (k === 2 ? stagePower : 1) * wk;
    }
    if (sum > 1e-4) color.multiplyScalar(1 / sum);
    const dip = Math.min(1, sum);                 // between two vessels the light all but goes out
    lamp.color.copy(color);
    lamp.intensity = power * pw * (0.55 + 0.45 * dip);

    // the bare light
    core.material.color.copy(color).multiplyScalar(9 * w[0]);
    core.scale.setScalar(0.7 + 0.3 * w[0]);
    // the halo in the air
    halo.material.color.copy(color).multiplyScalar(haloI * dip * (w[2] > 0.5 ? 0.3 + 0.7 * stagePower : 1));
    const hs = Math.max(0.05, haloS * (0.9 + 0.1 * Math.sin(t * 9.0)));
    halo.scale.set(hs, hs, 1);

    // the lantern hangs: it leans a little the way it is being carried, and comes back
    vel.copy(lampNow).sub(last).multiplyScalar(1 / Math.max(dt, 1e-3));
    last.copy(lampNow);
    tilt.x += ((clamp(vel.x, -2, 2) * 0.1) - tilt.x) * (1 - Math.exp(-dt * 3.0));
    tilt.y += ((clamp(vel.z, -2, 2) * 0.1) - tilt.y) * (1 - Math.exp(-dt * 3.0));
    groups[1].rotation.set(-tilt.y + Math.sin(t * 0.8) * 0.012, t * 0.05, tilt.x + Math.sin(t * 0.63) * 0.012);
    groups[2].rotation.set(-tilt.y * 0.6, t * 0.07, tilt.x * 0.6);
    const fl = 1 + 0.12 * Math.sin(t * 13.0) * Math.sin(t * 5.3);
    flame.scale.set(0.03 * (2 - fl), 0.064 * fl, 1);
    flame.material.opacity = w[1];
    // the sphere turns to show its rings, and turns slowly on its axis
    const ball = groups[3].userData.ball;
    ball.rotation.set(0.5 + Math.sin(t * 0.21) * 0.25, t * 0.09, 0.2 + Math.cos(t * 0.17) * 0.2);
    return { color, stage };
  }

  return { update, lantern, flask, groups, fetchModels };
}
