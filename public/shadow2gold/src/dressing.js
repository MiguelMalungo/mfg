import { wet } from './drown.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { W, H, Z_BACK, Z_END, MASK_WALL } from './house.js';
import { board } from './joinery.js';

/*
 * The look pass (PLAN.md 10.7, stage C): real surfaces and real objects in the corridor, all from
 * Poly Haven (CC0; credits in assets/house/CREDITS.md).
 *   surfaces   herringbone parquet on the floor, decrepit wallpaper on the walls and ceiling, dark
 *              wood on the doors and panelling (replacing the textures painted in code)
 *   objects    candle chandeliers in place of the coded ones (i25), a carved console with candles
 *              near the start (i10), a grandfather clock behind you (the clock you hear), marble busts
 *              on dark plinths at both ends of the hall of masks (i11), old paintings on the walls
 * Everything is loaded after the first frame; until it arrives the house keeps its coded look.
 */

const tex = (loader, url, srgb, repeat) => {
  const t = loader.load(url);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.repeat.set(repeat, repeat);
  return t;
};

/** Gives a material three Poly Haven maps. `tile`: metres one repeat of the material covers in the house's UVs; `real`: metres the texture shows. */
const surface = (mat, loader, base, ext, tile, real, { color, normal = 1, rough = null, roughMap = true } = {}) => {
  const r = tile / real;
  mat.map = tex(loader, `${base}_diff_${ext}.jpg`, true, r);
  mat.normalMap = tex(loader, `${base}_nor_gl_${ext.replace('2k', '2k')}.jpg`, false, r);
  if (roughMap) mat.roughnessMap = tex(loader, `${base}_rough_1k.jpg`, false, r);
  mat.normalScale.set(normal, normal);
  if (rough != null) mat.roughness = rough;
  if (color) mat.color.copy(color);
  mat.needsUpdate = true;
};

/**
 * A roughness map made rougher: r' = lo + (1 - lo) r. Photographed parquet is waxed and smooth;
 * in the flask's light it read as a sheet of water, and the pattern was lost.
 */
const rougher = (url, lo, repeat) =>
  new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const x = c.getContext('2d');
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.globalAlpha = 1 - lo; // the photograph laid thinly over white
      x.drawImage(img, 0, 0);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat, repeat);
      t.anisotropy = 8;
      res(t);
    };
    img.src = url;
  });

/*
 * The furniture as old as the walls round it (2026-12-23): the red gone out of the wood, the varnish dull in patches
 * and crazed, dust on every top. Worked out from the photograph's own colours, so brass and glass stay what they are.
 */
export const oldWood = (o, { red = 0.3, dark = 0.62 } = {}) => {
  const done = new Map();
  o?.traverse((c) => {
    if (!c.isMesh || !c.material || c.material.transparent) return;
    if (done.has(c.material)) return void (c.material = done.get(c.material));
    const m = c.material.clone();
    done.set(c.material, m);
    c.material = m;
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, { wnD: wet.detail, wnK: wet.k });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOw, vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOw = (modelMatrix * vec4(position, 1.0)).xyz; vOn = mat3(modelMatrix) * normal;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vOw, vOn; uniform float wnK; uniform sampler2D wnD; float owR = 0.0;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          { vec3 c0 = diffuseColor.rgb, an = abs(normalize(vOn)); float l = dot(c0, vec3(0.42, 0.45, 0.13)), hi = max(c0.r, max(c0.g, c0.b)), lo = min(c0.r, min(c0.g, c0.b));
            float wood = smoothstep(0.35, 0.62, (hi - lo) / max(hi, 1e-3)); // (what has a colour of its own is wood; brass and the dial have little)
            vec2 m = an.x > an.z ? vOw.zy : vOw.xy; if (an.y > max(an.x, an.z)) m = vOw.xz;
            vec4 k1 = texture2D(wnD, m / 0.78), k2 = texture2D(wnD, m.yx / 0.17 + 0.37);
            vec3 c = mix(vec3(l) * vec3(1.32, 0.93, 0.58), c0, ${red.toFixed(2)}) * ${dark.toFixed(2)} * (0.62 + 0.62 * k1.g) * (1.0 - 0.45 * k2.b);
            float bare = smoothstep(0.56, 0.68, k1.a + 0.16 * (k2.a - 0.5));
            c = mix(c, vec3(l) * vec3(0.98, 0.84, 0.64) * 0.6 * (0.6 + 0.7 * k2.g), 0.6 * bare);
            float dust = smoothstep(0.45, 0.85, normalize(vOn).y) * (0.5 + 0.6 * k1.a);
            c = mix(c, vec3(0.115, 0.100, 0.075) * (0.7 + 0.5 * k2.r), 0.7 * dust);
            diffuseColor.rgb = mix(c0, c, wood * wnK);
            owR = wood * wnK * (0.18 * bare + 0.4 * dust); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = min(1.0, roughnessFactor + owR);');
    };
    m.customProgramCacheKey = () => `st2g-oldwood-${red}-${dark}`;
  });
};

/** A piece of furniture from assets/house/models, loaded once however many rooms it stands in (its photographs were kept twice). Each asking gets its own copy. */
const pieces = new Map();
export const piece = (id) => {
  if (!pieces.has(id)) pieces.set(id, new GLTFLoader().loadAsync(`./assets/house/models/${id}/${id}_1k.gltf`).then((g) => {
    // (the clock's glass came without its see-through picture: a black pane, and nobody ever saw the dial behind it)
    g.scene.traverse((o) => o.isMesh && /_glass$/.test(o.material.name) && (o.visible = false));
    return g.scene;
  }));
  return pieces.get(id).then((s) => s.clone(true));
};

/** Where a candelabrum's own flames stand (it has them as flat cards, which are put out here), in its own space. */
export const flameTips = (model) => {
  const tips = [];
  model.traverse((o) => {
    if (!o.isMesh || !String(o.material.name).includes('flame')) return;
    o.visible = false;
    const p = o.geometry.attributes.position, groups = new Map();
    for (let i = 0; i < p.count; i++) {
      const k = Math.round(p.getX(i) / 0.04);
      const g = groups.get(k) ?? { x: 0, z: 0, y: 1e9, n: 0 };
      g.x += p.getX(i);
      g.z += p.getZ(i);
      g.y = Math.min(g.y, p.getY(i));
      g.n++;
      groups.set(k, g);
    }
    for (const g of groups.values()) tips.push(new THREE.Vector3(g.x / g.n, g.y, g.z / g.n).applyMatrix4(o.matrix));
  });
  return tips;
};

/** Sets a clock's hands (hours, 11.92 is five to twelve). The model stands at 10:26 by its hour hand and at 37 minutes by its minute hand. */
export const setClock = (clock, hours) => clock.traverse((o) => {
  if (/HourHand$/.test(o.name)) o.rotation.z = -(((hours % 12) / 12) * Math.PI * 2 - 5.463);
  if (/MinuteHand$/.test(o.name)) o.rotation.z = -((hours % 1) * Math.PI * 2 - 3.887);
});

/**
 * lite: the phone setting (main.js). Since 2026-11-26 a phone has the clock, busts, tables and paintings too (they cost
 * almost nothing: about 700 draw calls either way); the chandelier models (about 400 more, their candles) are hung
 * later, by hangChandeliers, once the phone has shown it is fast enough (main.js, quality).
 */
export const dressHouse = async (scene, house, { lite = false, extra = [] } = {}) => {
  const loader = new THREE.TextureLoader();
  const T = './assets/house/tex/';

  /* surfaces */
  // the floor: the house's UVs repeat every 1.28 m; the parquet photo covers 3.4 m
  surface(house.floorMat, loader, T + 'herringbone_parquet', '2k', 1.28, 3.4, { color: new THREE.Color(0.26, 0.2, 0.15), normal: 0.9, rough: 1, roughMap: false });
  rougher(T + 'herringbone_parquet_rough_1k.jpg', 0.5, 1.28 / 3.4).then((t) => {
    house.floorMat.roughnessMap = t;
    house.floorMat.needsUpdate = true;
  });
  // the walls and ceiling: stained old wallpaper, darkened and greyed toward the references
  surface(house.wallMat, loader, T + 'decrepit_wallpaper', '2k', 1.7, 2.5, { color: new THREE.Color(0.5, 0.43, 0.33), normal: 0.8, rough: 1 });
  surface(house.ceilMat, loader, T + 'decrepit_wallpaper', '2k', 2.2, 2.5, { color: new THREE.Color(0.3, 0.27, 0.22), normal: 0.6, rough: 1 });
  /*
   * The woodwork: old lacquered cherry, dark and glossy, so the candles catch in the varnish. (Owner, 2026-11-17:
   * the first wood "looks terrible": its grain ran across every stile and rail, and it was a flat matt brown.)
   * Joinery UVs run the grain along v and repeat every 0.9 m; the photo's grain runs along u and covers 1.2 m,
   * so the maps are turned a quarter round.
   */
  for (const m of [house.joinMat, house.panelMat]) {
    surface(m, loader, T + 'lacquered_cherry_wood', '2k', 0.9, 1.2, { color: new THREE.Color(1.15, 1.0, 0.88), normal: 0.8, rough: 1 });
    for (const t of [m.map, m.normalMap, m.roughnessMap]) (t.rotation = Math.PI / 2), t.center.set(0.5, 0.5);
    m.metalness = 0;
    // varnish needs something to reflect: a dim room with candles in it, seen only in the wood's gloss
    m.envMap = varnishEnv();
    m.envMapIntensity = 0.9;
  }

  /* objects */
  const load = piece;
  const all = ['Chandelier_03', 'ClassicConsole_01', 'vintage_grandfather_clock_01', 'marble_bust_01', 'fancy_picture_frame_01', 'brass_candleholders', 'side_table_tall_01'];
  const inLite = ['ClassicConsole_01', 'brass_candleholders', 'vintage_grandfather_clock_01', 'marble_bust_01', 'fancy_picture_frame_01', 'side_table_tall_01', ...extra];
  const [chandelier, console_, clock, bust, frame, candelabrum, table] = await Promise.all(all.map((id) => (lite && !inLite.includes(id) ? null : load(id))));
  const shadowed = (o, cast = true) => o.traverse((c) => c.isMesh && ((c.castShadow = cast), (c.receiveShadow = true)));
  const colliders = [];
  // what is too heavy to draw twice more: left out of the floor's mirror (main.js), and casting no shadow from the flask
  // (the flask's shadow is a cube map: every caster is drawn six more times). Measured 2026-11-17: the dressing had
  // doubled the draw calls (924 to 1717) and the triangles (0.9 to 2.3 million) of a frame.
  const noMirror = [];

  /*
   * Chandeliers: the coded brass is hidden and the model hangs in its place; flames are set on the
   * model's own candles, found as the tops of the white candle sleeves (local maxima of height in
   * the ring between 0.1 and 0.4 m from the stem).
   */
  const S = 1.15; // a little larger than life, for a high corridor
  let tips = [];
  const hang = (chandelier) => {
  tips = candleTips(chandelier);
  // a hundred years of candles have blackened the brass (i11, i25: dark arms, clear flames). Its own light sits inside
  // it, a hand from every arm, and burnt it white; so the metal is made nearly black and only its edges catch
  chandelier.traverse((o) => {
    if (!o.isMesh) return;
    o.material = o.material.clone();
    // (its glass was marked as letting light through, for which the engine drew the whole house again, twice: once for the
    // view and once for the floor's mirror. A third of a frame, for a cup the size of a thumb)
    if (o.material.transmission > 0) return void (Object.assign(o.material, { transmission: 0, transparent: true, opacity: 0.3, depthWrite: false }), o.material.color.setScalar(0.01));
    o.material.color.multiplyScalar(0.05);
    o.material.envMap = varnishEnv();
    o.material.envMapIntensity = 1;
    o.material.roughness = 0.6;
  });
  for (const g of house.chandeliers) {
    g.traverse((o) => {
      if (o !== g && (o.isMesh || o.isSprite)) o.visible = false;
    });
    const c = chandelier.clone();
    c.scale.setScalar(S);
    c.position.y = 1.05; // the model's top is its origin: hang it from the ceiling
    shadowed(c, false);
    g.add(c);
    noMirror.push(c);
    tips.forEach((p, i) => {
      const fl = house.candle(g, p.x * S, 1.05 + p.y * S, p.z * S, 0.002, 0.085);
      fl.scale.multiplyScalar(0.8);
      // one halo in three: the bloom does the rest
      if (i % 3) house.flames[house.flames.length - 1].halo.visible = false;
      fl.parent.children[fl.parent.children.indexOf(fl) - 1].visible = false; // the coded stick: the model has its own
    });
  }
  };
  if (chandelier) hang(chandelier);

  /* the console against the left wall near the start, with three candles on it (i10) */
  {
    const c = console_.clone();
    c.rotation.y = Math.PI / 2;
    c.scale.setScalar(0.85);
    c.position.set(-W / 2 + 0.24, 0, -1.6);
    shadowed(c);
    scene.add(c);
    colliders.push({ x: -W / 2 + 0.25, z: -1.6, r: 0.55, along: 0.62 });
    const top = 0.949 * 0.85;
    for (const [dz, h] of [[-0.18, 0.16], [0.02, 0.22], [0.2, 0.12]]) house.candle(house.group, -W / 2 + 0.26, top, -1.6 + dz, h, 0.3);
    const l = new THREE.PointLight(new THREE.Color(1.0, 0.56, 0.24), 0.45, 4.5, 2);
    l.position.set(-W / 2 + 0.45, top + 0.35, -1.6);
    l.userData.base = 0.45;
    l.userData.seed = 3.3;
    house.group.add(l);
    house.lights.push(l);
  }

  /* the grandfather clock: behind you at the start, in the corner (the ticking you hear) */
  if (clock) {
    oldWood(clock, { red: 0.28, dark: 0.5 });
    clock.traverse((o) => o.isMesh && (o.material.metalness = 0.45)); // (all metal, its dial had only the dark to mirror)
    const c = clock.clone();
    c.rotation.y = Math.PI; // facing down the corridor
    c.scale.setScalar(0.95);
    c.position.set(W / 2 - 0.42, 0, Z_BACK - 0.3);
    // five to twelve when you wake, and it goes: this is the ticking you hear
    const from = performance.now();
    setClock(c, 11.92);
    c.traverse((o) => /MinuteHand$/.test(o.name) && o.isMesh && (o.onBeforeRender = () => setClock(c, 11.92 + (performance.now() - from) / 3.6e6)));
    shadowed(c, false);
    scene.add(c);
    colliders.push({ x: W / 2 - 0.42, z: Z_BACK - 0.3, r: 0.45 });
  }

  /*
   * Marble busts at both ends of the hall of masks, either side of the corridor (i11), each on a tall
   * round side table in dark polished wood. (Owner, 2026-11-17: the black box plinths looked poor.)
   */
  if (bust && table) {
    oldWood(table);
    const TS = 1.28; // the table a little taller than life, so the bust stands near eye height
    const top = 0.761 * TS;
    for (const z of [MASK_WALL.z0 + 0.85, MASK_WALL.z1 - 0.45])
      for (const s of [-1, 1]) {
        const p = table.clone();
        p.scale.setScalar(TS);
        p.position.set(s * (W / 2 - 0.3), 0, z);
        p.rotation.y = s * 0.4;
        shadowed(p);
        scene.add(p);
        const b = bust.clone();
        b.scale.setScalar(1.3);
        b.position.set(s * (W / 2 - 0.3), top, z);
        b.rotation.y = -s * Math.PI / 2 + (s > 0 ? 0.25 : -0.25); // facing across the corridor, turned a little toward you
        shadowed(b, false);
        noMirror.push(b);
        scene.add(b);
        colliders.push({ x: s * (W / 2 - 0.3), z, r: 0.32 });
      }
  }

  /* old paintings in heavy frames, where the walls are bare */
  if (frame) {
    for (const [s, z] of [[1, -3.3], [-1, -7.6], [1, -21.6], [-1, -27.0], [1, -31.2], [-1, -39.6]]) {
      const f = frame.clone();
      f.scale.setScalar(1.55);
      f.rotation.y = -s * Math.PI / 2;
      f.position.set(s * (W / 2 - 0.005), 1.85, z);
      f.traverse((o) => {
        if (o.isMesh && o.material.name.includes('canvas')) {
          // the painting has gone dark under old varnish
          o.material = o.material.clone();
          o.material.color.setRGB(0.32, 0.27, 0.2);
          o.material.roughness = 0.85; // at 0.45 the varnish mirrored the flask: the painting by the start glowed like a lamp
          // (and seen along the wall it still caught the whole chandelier: the varnish shines, but never burns)
          o.material.onBeforeCompile = (sh) => (sh.fragmentShader = sh.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{ float g = dot(reflectedLight.directSpecular, vec3(0.33)); reflectedLight.directSpecular *= 0.030 / (0.030 + g); }'));
          o.material.customProgramCacheKey = () => 'varnish1';
        }
      });
      shadowed(f, false);
      scene.add(f);
    }
  }

  /*
   * The two sconces that light the white masks: a three-branch brass candelabrum on a small carved bracket
   * of the same cherry as the panelling, in place of the coded brass cup. Its own flames are swapped for
   * the house's (they flicker and bloom with the rest); the sconce's light moves up to them.
   */
  if (candelabrum) {
    const CS = 1.35;
    const tipsC = flameTips(candelabrum);
    const shelfY = 1.47;
    for (const sc of house.sconces) {
      for (const o of sc.parts) o.visible = false;
      const g = new THREE.Group();
      g.position.set(W / 2, 0, sc.z);
      g.rotation.y = -Math.PI / 2; // local +z points out of the wall, into the corridor
      scene.add(g);
      // the bracket: a moulded shelf on a scrolled corbel
      const shelf = new THREE.Mesh(board(0.36, 0.028, 0.17, 0, shelfY, 0.085, 'x'), house.joinMat);
      const lip = new THREE.Mesh(board(0.38, 0.014, 0.185, 0, shelfY + 0.021, 0.0925, 'x'), house.joinMat);
      const corbel = new THREE.Mesh(corbelGeo(), house.joinMat);
      corbel.position.y = shelfY - 0.014;
      for (const m of [shelf, lip, corbel]) ((m.castShadow = true), (m.receiveShadow = true), g.add(m));
      const c = candelabrum.clone();
      c.scale.setScalar(CS);
      c.position.set(0, shelfY + 0.028, 0.09);
      shadowed(c, false);
      g.add(c);
      noMirror.push(c);
      g.updateMatrixWorld(true);
      for (const t of tipsC) {
        const w = t.clone().multiplyScalar(CS).add(c.position);
        const fl = house.candle(g, w.x, w.y - 0.006, w.z, 0.002, 0.26);
        fl.parent.children[fl.parent.children.indexOf(fl) - 1].visible = false; // the model has its own candles
      }
      sc.light.position.set(W / 2 - 0.4, shelfY + 0.45, sc.z);
    }
  }

  /*
   * Soft contact shadow, the part of baked light that matters most: the floor darkens along the foot of
   * each wall and under each piece of furniture, where the room's light cannot reach. Drawn as dark,
   * feathered patches just above the floor (no lights, no cost to speak of).
   */
  {
    const grad = (radial) => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const x = c.getContext('2d');
      const g = radial ? x.createRadialGradient(64, 64, 0, 64, 64, 64) : x.createLinearGradient(0, 0, 128, 0);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(radial ? 0.45 : 0.25, 'rgba(0,0,0,0.55)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      x.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    };
    const shadeMat = (map, opacity) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity, color: 0x000000, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const patch = (w, d, mat, x, z, ry = 0, y = 0.003) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
      m.rotation.set(-Math.PI / 2, 0, ry);
      m.position.set(x, y, z);
      m.renderOrder = -1;
      scene.add(m);
      noMirror.push(m);
      return m;
    };
    const along = shadeMat(grad(false), 0.6), blob = shadeMat(grad(true), 0.75);
    const L = Z_BACK - Z_END, zMid = (Z_BACK + Z_END) / 2;
    // the foot of the walls: the gradient runs from the wall out across 45 cm of floor
    patch(0.45, L, along, -W / 2 + 0.225, zMid);
    patch(0.45, L, along, W / 2 - 0.225, zMid, Math.PI);
    patch(0.45, W, along, 0, Z_BACK - 0.225, Math.PI / 2);
    // under the furniture
    patch(1.5, 0.75, blob, -W / 2 + 0.3, -1.6, Math.PI / 2); // the console
    if (clock) patch(0.9, 0.7, blob, W / 2 - 0.42, Z_BACK - 0.3);
    if (bust && table) for (const z of [MASK_WALL.z0 + 0.85, MASK_WALL.z1 - 0.45]) for (const s of [-1, 1]) patch(0.75, 0.75, blob, s * (W / 2 - 0.3), z);
  }

  /*
   * Metal needs something to reflect, or it renders as flat dark paint (owner, 2026-11-17: "the metal on
   * the lamps" looked poor): every metal surface of the models, and the house's coded brass, gets the
   * candle-lit panorama the varnish uses.
   */
  const metals = new Set([house.brassMat]);
  scene.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [o.material].flat()) if (m.isMeshStandardMaterial && (m.metalnessMap || m.metalness > 0.5)) metals.add(m);
  });
  for (const m of metals) {
    m.envMap = varnishEnv();
    m.envMapIntensity = 1.0;
    m.needsUpdate = true;
  }

  // the photographed parquet is smoother than the coded one: it would mirror like water at the old strength
  /** (a phone: the chandeliers hung later; at most once) */
  let hung = !!chandelier;
  const hangChandeliers = async () => {
    if (hung) return false;
    hung = true;
    hang(await load('Chandelier_03'));
    return true;
  };
  return { colliders, get tips() { return tips; }, noMirror, floorReflection: 2.2, hangChandeliers };
};

/**
 * What the varnished wood reflects: a dark room with a candle glow down the corridor each way and a dimmer
 * warmth at the sides, painted as a small panorama (three.js prefilters it for gloss). Only the woodwork
 * uses it; it is not the scene's light. (A PMREM rendered from a little 3D room came out white on some loads.)
 */
let _env = null;
export const varnishEnv = () => {
  if (_env) return _env;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = 'rgb(10,7,5)';
  x.fillRect(0, 0, 512, 256);
  const blob = (u, v, r, a) => {
    const g = x.createRadialGradient(u, v, 0, u, v, r);
    g.addColorStop(0, `rgba(255,190,120,${a})`);
    g.addColorStop(0.25, `rgba(200,120,60,${a * 0.5})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g;
    x.fillRect(u - r, v - r, 2 * r, 2 * r);
  };
  for (const u of [128, 384]) blob(u, 105, 40, 1), blob(u, 112, 14, 1); // the corridor's two ends
  for (const u of [0, 256, 512]) blob(u, 140, 70, 0.25); // the walls
  _env = new THREE.CanvasTexture(c);
  _env.mapping = THREE.EquirectangularReflectionMapping;
  _env.colorSpace = THREE.SRGBColorSpace;
  return _env;
};

/** A scrolled corbel under the sconce shelf: a quarter-round bracket, thick at the top, flat against the wall. */
const corbelGeo = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0.13, 0);
  s.quadraticCurveTo(0.12, -0.05, 0.06, -0.09);
  s.quadraticCurveTo(0.02, -0.12, 0.03, -0.17);
  s.quadraticCurveTo(0.0, -0.2, 0, -0.22);
  s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -0.035);
  g.rotateY(-Math.PI / 2); // the profile stands out of the wall (+z), the thickness runs along it
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 0.9, p.getY(i) / 0.9);
  return g;
};

/** The tops of the model's candles, in its own space. */
const candleTips = (model) => {
  let geo = null;
  model.traverse((o) => o.isMesh && !geo && !String(o.material.name).includes('glass') && (geo = o.geometry));
  if (!geo) model.traverse((o) => o.isMesh && !geo && (geo = o.geometry));
  const p = geo.attributes.position;
  const cell = 0.012, cells = new Map();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.1 || r > 0.4) continue;
    const k = Math.round(x / cell) + ',' + Math.round(z / cell);
    const c = cells.get(k);
    if (!c || y > c.y) cells.set(k, { x, y, z });
  }
  const tips = [];
  for (const [k, c] of cells) {
    const [i, j] = k.split(',').map(Number);
    let top = true;
    for (let di = -2; di <= 2 && top; di++)
      for (let dj = -2; dj <= 2 && top; dj++) {
        if (!di && !dj) continue;
        const n = cells.get(i + di + ',' + (j + dj));
        if (n && n.y >= c.y) top = false;
      }
    // a candle stands up out of its cup: nothing near it rises as high
    if (top) tips.push(c);
  }
  // keep the ones in the candle tier (not the crown above, not the drops below)
  tips.sort((a, b) => b.y - a.y);
  return tips.filter((t) => t.y < -0.25 && t.y > -0.8).slice(0, 24);
};
