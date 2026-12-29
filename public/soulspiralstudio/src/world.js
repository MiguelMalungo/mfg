// The live place: a sheet of paper in the sun, the road, seven doors with film moving in them, and the shadow of whoever walks here.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { S, HALF, PLACES, PAINT, makeArms, buildBoard } from './board.js';
import * as SH from './shapes.js';
import { buildDoors } from './doors.js';

const V3 = THREE.Vector3, clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), mix = (a, b, t) => a + (b - a) * t;
const lin = (h) => new THREE.Color(h);

const TALL = 1.36;                 // the doors stand this much larger than they were drawn

export async function createWorld({ canvas, atlas, data, models, files, phone = false }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.autoClear = false;

  const scene = new THREE.Scene();
  const paper = lin(PAINT.bone);
  scene.background = paper.clone();
  scene.fog = new THREE.Fog(paper.clone(), 90, 420);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 1400);

  // ---------------------------------------------------------------- light: one sun, and the paper all round
  const sun = new THREE.DirectionalLight(0xfff1d8, 2.15);
  sun.castShadow = true;
  const smap = phone ? 2048 : 4096;
  sun.shadow.mapSize.set(smap, smap);
  sun.shadow.radius = 2.2; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight(0xe9ecf6, 0xd8c39a, 0.92));
  let mirror = null;
  { // what polished things mirror: the paper, the sky a little brighter toward the sun, a dark line at the horizon
    const env = new THREE.Scene(), g = new THREE.SphereGeometry(50, 48, 24);
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p;void main(){vec3 d=normalize(p);float up=d.y;vec3 c=mix(vec3(.80,.66,.45),vec3(.93,.86,.72),smoothstep(-.5,.05,up));
        c=mix(c,vec3(1.25,1.18,1.02),smoothstep(.0,.9,up));c=mix(c,vec3(.10,.08,.07),smoothstep(.10,.0,abs(up-.02))*.8);
        float s=max(dot(d,normalize(vec3(-.6,.55,.6))),0.);c+=vec3(1.,.93,.8)*(pow(s,220.)*14.+pow(s,18.)*.55);
        c+=vec3(1.)*smoothstep(.96,1.,cos((atan(d.z,d.x)-2.4)*1.))*smoothstep(.1,.5,up)*.9;gl_FragColor=vec4(c,1.);}` });
    env.add(new THREE.Mesh(g, m));
    const pm = new THREE.PMREMGenerator(renderer);
    mirror = pm.fromScene(env, 0.012).texture; pm.dispose(); g.dispose(); m.dispose();
  }

  // ---------------------------------------------------------------- paint: paper, road and letters share one flat, sunlit material
  const film = atlas ? new THREE.VideoTexture(atlas) : null;
  if (film) { film.colorSpace = THREE.NoColorSpace; film.minFilter = THREE.LinearFilter; film.generateMipmaps = false; }
  const N = PLACES.length, tiles = PLACES.map((_, k) => new THREE.Vector4((k % 4) / 4, k < 4 ? 0.5 : 0, 1 / 4, 1 / 2));      // the doors' film: four pictures above, three below (tools/sheetfilm.py)
  const shared = {
    uShade: { value: new THREE.Color(0.50, 0.475, 0.555) }, uFilm: { value: film }, uTiles: { value: tiles }, uGlow: { value: new Float32Array(N).fill(1) },
    uDoor: { value: PLACES.map(() => new THREE.Vector4()) }, uFoot: { value: PLACES.map(() => new THREE.Vector4(5, 1, 0, 0)) }, uTime: { value: 0 },
  };
  const paint = (opt = {}) => {
    const base = THREE.ShaderLib.shadow;
    const m = new THREE.ShaderMaterial({
      lights: true, fog: true, vertexColors: !!opt.vertexColors, polygonOffset: !!opt.offset, polygonOffsetFactor: opt.offset || 0, polygonOffsetUnits: opt.offset || 0,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, THREE.UniformsLib.fog, { uColor: { value: lin(opt.color || '#ffffff') }, uSun: { value: 1 } }]),
      vertexShader: base.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; varying vec3 vN; varying vec3 vC;')
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n vW = worldPosition.xyz; vN = normalize(mat3(modelMatrix) * objectNormal);\n #ifdef USE_COLOR\n vC = color;\n #else\n vC = vec3(1.0);\n #endif'),
      fragmentShader: `uniform vec3 uColor; uniform vec3 uShade; uniform sampler2D uFilm; uniform vec4 uTiles[${N}]; uniform float uGlow[${N}]; uniform vec4 uDoor[${N}]; uniform vec4 uFoot[${N}];
        varying vec3 vW; varying vec3 vN; varying vec3 vC;
        #include <common>
        #include <fog_pars_fragment>
        #include <bsdfs>
        #include <lights_pars_begin>
        #include <shadowmap_pars_fragment>
        #include <shadowmask_pars_fragment>
        float h21(vec2 p){ p = fract(p*vec2(123.34,345.45)); p += dot(p,p+34.345); return fract(p.x*p.y); }
        float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
        void main(){
          vec3 base = uColor * vC;
          float dist = length(cameraPosition - vW);
          float near = exp(-dist*.035);
          float g = (vn(vW.xz*9.)-.5)*.07*near + (vn(vW.xz*31.)-.5)*.06*exp(-dist*.09) + (vn(vW.xz*.23)-.5)*.035;
          base *= 1. + g;
          vec3 n = normalize(vN);
          vec3 L = normalize((vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz);
          float flatSun = max(L.y, .08);
          float face = clamp(dot(n, L) / flatSun, 0., 1.35);          // the ground in full sun is exactly the colour it was given
          float lit = getShadowMask() * mix(face, 1., step(.98, n.y));
          vec3 glow = vec3(0.); float ao = 1.;
          for (int i = 0; i < ${N}; i++) {
            vec2 q = vW.xz - uDoor[i].xy;
            if (dot(q,q) > 1600.) continue;
            vec2 r = vec2(dot(q, vec2(uDoor[i].w, -uDoor[i].z)), dot(q, vec2(uDoor[i].z, uDoor[i].w)));   // across, and out in front
            vec2 e = max(abs(r - vec2(uFoot[i].z, 0.)) - uFoot[i].xy, 0.);
            ao *= 1. - .55 * exp(-length(e) * 1.05) * uFoot[i].w;
            if (r.y > 0. && uGlow[i] > 0.) {
              vec4 t = uTiles[i]; vec3 f = vec3(0.);
              f += texture2D(uFilm, t.xy + t.zw*vec2(.3,.35)).rgb; f += texture2D(uFilm, t.xy + t.zw*vec2(.7,.3)).rgb;
              f += texture2D(uFilm, t.xy + t.zw*vec2(.5,.55)).rgb; f += texture2D(uFilm, t.xy + t.zw*vec2(.5,.8)).rgb;
              f = pow(f*.25, vec3(2.2));
              float w = smoothstep(uFoot[i].x*.8 + r.y*.42, 0., abs(r.x)) * exp(-r.y*.12) * smoothstep(0., .8, r.y);
              glow += f * w * uGlow[i];
            }
          }
          vec3 col = base * mix(uShade, vec3(1.), lit) * mix(ao, 1., lit*.45);
          col += (base*.75 + .25) * glow * 1.5;
          gl_FragColor = vec4(col, 1.);
          #include <colorspace_fragment>
          #include <fog_fragment>
        }`,
    });
    Object.assign(m.uniforms, shared);
    return m;
  };
  // fog is mixed in the colours as they are shown, so its colour has to be given that way
  const fogShown = paper.clone().convertLinearToSRGB();
  const fixFog = (m) => { m.uniforms.fogColor = { value: fogShown }; return m; };

  const arms = makeArms(data.mark);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600, 1, 1).rotateX(-Math.PI / 2), fixFog(paint({ color: PAINT.bone })));
  ground.receiveShadow = true; scene.add(ground);
  const board = buildBoard(arms, data.letters);
  const road = new THREE.Mesh(board.geometry, fixFog(paint({ vertexColors: true })));
  road.receiveShadow = true; road.castShadow = false; scene.add(road);

  // ---------------------------------------------------------------- the doors
  const doors = PLACES.map((p, k) => {
    const arm = arms[p.arm], c = p.at || arm.pos(p.door), d = p.at ? [-Math.sin(p.yaw), -Math.cos(p.yaw)] : arm.dir(p.door), g = new THREE.Group();
    g.position.set(c[0], 0.0, c[1]); g.rotation.y = Math.atan2(-d[0], -d[1]);
    shared.uDoor.value[k].set(c[0], c[1], -d[0], -d[1]);
    scene.add(g);
    // the way up to it: along its arm, or straight out from the middle; m metres before the door
    const way = p.at ? { pos: (m) => [c[0] - d[0] * m, c[1] - d[1] * m], dir: () => d } : { pos: (m) => arm.pos(p.door + m), dir: (m) => arm.dir(p.door + m) };
    return { k, g, arm, way, pin: p.pin, side: p.side || 0, tag: (p.side || 0) + (p.tag || 0), box: p.box, high0: p.high || 1.8, far: p.at ? 60 : arm.L - p.door - 0.5, s: p.door, mid: SH.middle(k), dir: d, yaw: g.rotation.y };
  });
  const holeMat = (k) => {
    const m = SH.middle(k), t = tiles[k];
    return new THREE.ShaderMaterial({
      uniforms: { uFilm: shared.uFilm, uHole: { value: 0 }, uT: { value: t }, uBox: { value: new THREE.Vector4(m.x, m.y, m.w, m.h) }, uLit: { value: 1 } }, blending: THREE.NoBlending,
      vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D uFilm; uniform float uHole; uniform vec4 uT, uBox; varying vec2 q;
        void main(){ float a = .8, s = max(uBox.z / a, uBox.w); vec2 p = (q - uBox.xy) / vec2(s * a, s) + .5;      // the sheet's pictures are 4 wide to 5 high
          vec3 c = texture2D(uFilm, uT.xy + clamp(p, .004, .996) * uT.zw).rgb; gl_FragColor = vec4(c, 1.) * (1. - uHole); }`,
    });
  };
  const flat = (pts, holes = []) => { const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); holes.forEach((h) => s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))))); return s; };
  for (const d of doors) {
    d.hole = new THREE.Mesh(new THREE.ShapeGeometry(flat(SH.outline(d.k)), 1), holeMat(d.k));
    d.g.add(d.hole);
  }
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), load = async (u, file) => { const b = file && await file; return b ? loader.parseAsync(b, '') : loader.loadAsync(u); };
  const parts = await buildDoors({ doors, load, files, env: mirror, shared, phone });

  // ---------------------------------------------------------------- the walker: never seen, only the shadow
  let walker = null;
  if (models.walker) {
    const g = models.walker.scene; const clip = models.walker.animations.find((a) => /walk/i.test(a.name)) || models.walker.animations[0];
    const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    g.traverse((o) => { if (o.isMesh) { o.material = ghost; o.castShadow = true; o.frustumCulled = false; } });
    const mixer = new THREE.AnimationMixer(g), act = mixer.clipAction(clip); act.play();
    const box = new THREE.Box3().setFromObject(g), h = box.max.y - box.min.y;
    g.scale.multiplyScalar(5.2 / h); const holder = new THREE.Group(); holder.add(g); scene.add(holder);
    walker = { holder, mixer, dur: clip.duration, h: 5.2 };
  }

  // ---------------------------------------------------------------- the ways in and out: shapes laid over the picture
  const over = new THREE.Scene(), flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
  const clear = new THREE.ShaderMaterial({ blending: THREE.NoBlending, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }', fragmentShader: 'void main(){ gl_FragColor = vec4(0.); }', side: THREE.DoubleSide });
  const irises = PLACES.map((_, k) => {
    const m = SH.middle(k), s = 2 / Math.max(m.w, m.h), pts = SH.outline(k).map(([x, y]) => [(x - m.x) * s, (y - m.y) * s]);
    const big = [[-900, -900], [900, -900], [900, 900], [-900, 900]];
    const wider = pts.map(([x, y]) => [x * 1.05, y * 1.05]);
    const ink = new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
    const inn = new THREE.Mesh(new THREE.ShapeGeometry(flat(pts), 1), clear), out = new THREE.Mesh(new THREE.ShapeGeometry(flat(big, [pts]), 1), clear);
    const rim = new THREE.Mesh(new THREE.ShapeGeometry(flat(wider), 1), ink); rim.renderOrder = 1; inn.renderOrder = 2; out.renderOrder = 2;
    const g = new THREE.Group(); g.add(rim, inn, out); g.visible = false; over.add(g);
    return { g, rim, inn, out };
  });

  let W = 1, H = 1, off = [0, 0];
  const api = {
    renderer, scene, camera, arms, doors, board, sun, shared, parts, walker, THREE,
    size(w, h, dpr) { W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); flatCam.left = -w / h; flatCam.right = w / h; flatCam.updateProjectionMatrix(); },
    /** v: { eye, at, fov, off: [x, y] the picture moved in the window by these shares of it, sun: [azimuth, height] in degrees, span, walk: {k, m, side, phase}|null, holes: [one for each door], exit: {k, open}|null, iris: {k, open, rim}|null, tall, fog: [near, far], t } */
    draw(v) {
      camera.position.copy(v.eye); camera.up.set(0, 1, 0); if (v.up) camera.up.copy(v.up); camera.lookAt(v.at);
      if (v.roll) camera.rotateZ(v.roll);
      const near = clamp(v.eye.y * 0.09, 0.3, 30); const o = v.off || [0, 0]; if (camera.fov !== v.fov || Math.abs(camera.near - near) > 0.02 || o[0] !== off[0] || o[1] !== off[1]) { off = [...o]; camera.fov = v.fov; camera.near = near; if (o[0] || o[1]) camera.setViewOffset(W, H, -o[0] * W, -o[1] * H, W, H); else { camera.clearViewOffset(); camera.aspect = W / H; camera.updateProjectionMatrix(); } }      // from high up the near things are far, and the paint must not flicker
      scene.fog.near = v.fog[0]; scene.fog.far = v.fog[1];
      const az = v.sun[0] * Math.PI / 180, el = v.sun[1] * Math.PI / 180, dir = new V3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      const c = v.focus || v.at, span = v.span || 60, cam = sun.shadow.camera;
      // the shadow picture moves in whole steps of its own grain, so edges do not crawl
      const step = span * 2 / smap, zx = new V3().crossVectors(new V3(0, 1, 0), dir).normalize(), zy = new V3().crossVectors(dir, zx);
      const px = Math.round(c.dot(zx) / step) * step, py = Math.round(c.dot(zy) / step) * step, pz = c.dot(dir), f = new V3().addScaledVector(zx, px).addScaledVector(zy, py).addScaledVector(dir, pz);
      sun.target.position.copy(f); sun.position.copy(f).addScaledVector(dir, 260);
      if (cam.right !== span) { cam.left = cam.bottom = -span; cam.right = cam.top = span; cam.near = 10; cam.far = 620; cam.updateProjectionMatrix(); }
      sun.shadow.normalBias = 0.02 + span * 0.0007;
      if (walker) {
        walker.holder.visible = !!v.walk;
        if (v.walk) { walker.holder.position.copy(v.walk.pos); walker.holder.rotation.y = v.walk.turn; walker.mixer.setTime(((v.walk.phase % 1) + 1) % 1 * walker.dur); }
      }
      doors.forEach((d, i) => { d.hole.material.uniforms.uHole.value = v.holes?.[i] ?? 0; const s = TALL * (v.tall?.[i] ?? v.tall ?? 1); d.g.scale.setScalar(s); d.high = d.mid.y * s;
        // seen from above, the doors turn round to whoever looks at them
        const f = v.face?.[i] ?? v.face ?? 0, p = d.g.position; let a = Math.atan2(camera.position.x - p.x, camera.position.z - p.z) - d.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); const y = d.yaw + a * f + (v.twist?.[i] || 0);
        d.g.rotation.y = y; shared.uDoor.value[i].set(p.x, p.z, Math.sin(y), Math.cos(y)); });
      parts.update(v);
      shared.uTime.value = v.t;
      renderer.clear();
      renderer.render(scene, camera);
      const ir = v.exit || v.iris; irises.forEach((q) => { q.g.visible = false; });
      if (ir) {
        const q = irises[ir.k], s = ir.open; q.g.visible = true; q.g.scale.set(s, s, 1); q.g.position.set(ir.x || 0, ir.y || 0, 0);
        q.inn.visible = !v.exit; q.out.visible = !!v.exit; q.rim.visible = !v.exit; if (ir.rim) q.rim.material.color.set(ir.rim);
        renderer.clearDepth(); renderer.render(over, flatCam);
      }
    },
  };
  api.TALL = TALL;
  return api;
}
