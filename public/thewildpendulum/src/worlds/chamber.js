/*
 * The home place: the teal chamber (PLAN.md section 3), with the pendulum hanging in it as a jewel.
 * Target pictures: refs/look/frames/06-chrysalis-*.jpg, and the Cycles render of the same scene,
 * refs/targets/chamber-target.png.
 *
 * It is built in Blender (blender/build_chamber.py), and its light is stored there by Cycles
 * (blender/export_chamber.py -> assets/chamber/). Here the walls, floor and ledges show that stored light, turned by
 * each face's own relief (tools/home_room.py; "Relief" below); what moves (the jewel, its chain, the beads) is lit by
 * an all-round picture of the room and one warm lamp. The jewel and the pieces on the ledges are finely made things
 * from blender/build_home.py. How each was made, and how to make it again: web/BUILD.md, "The home room's polish".
 *
 * Blender's x, y, z (z up) are the game's x, height, -z.
 *
 * What you do: walk up to the jewel and hold it at the end of its swing (world 0, the Rest Point). The pieces
 * on the ledges open into the other worlds: stand before one and click.
 */
import * as THREE from 'three/webgpu';
import {
  texture, uniform, vec2, vec3, float, positionWorld, positionLocal, normalWorld, normalWorldGeometry, cameraPosition, uv, attribute, positionView,
  max, min, mix, smoothstep, exp, log, pow, dot, length, normalize, cross, fract, floor, abs, sin, cos, hash, step, clamp, sqrt, select,
  reflector, fog, mx_noise_float, transformNormalToView, instanceIndex, atan, reflect, sign, fwidth,
} from 'three/tsl';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { C, COL, PI, fineLine, zeroLine, ease, leaveLayers } from '../lib/look.js';
import { TX } from '../texts.js';
import { MODES } from './plain.js';
import { clouds, makeMist } from '../lib/air.js';
import { emblem } from '../emblems.js';
import { ORDER } from '../goals.js';

const DIR = './assets/chamber/';
/** Which piece opens which world. A piece is shown once its world is built. */
const PIECES = { plain: 'plain', pond: 'pond', lens: 'descent', jar: 'tide', watch: 'block', ladder: 'ladder', receiver: 'receiver', egg: 'egg', cup: 'joke' };

export default async function makeChamber(E) {
  const { player, rest, state, tune } = E;
  const info = await (await fetch(DIR + 'chamber.json')).json();
  const { W, Y0, Y1, H, roofL } = info.room;
  const L = Y1 - Y0;
  const FLR = info.room.floor;
  const REF = info.light.ref;
  /** A point given the Blender way. */
  const B = (x, y, z) => new THREE.Vector3(x, z, -y);

  const scene = new THREE.Scene();
  const u = {
    t: uniform(0),
    lightK: uniform(1.15), // how bright the stored light is shown
    sky: uniform(1.25),
    restC: uniform(new THREE.Vector3()),
    restR: uniform(0),
    restAmt: uniform(0),
    restPhase: uniform(0),
    burst: uniform(0), // the first expansion: everything drawn in gold line for an instant
    you: uniform(new THREE.Vector3()), // you: an ember light
    jewel: uniform(new THREE.Vector3()), // where the jewel is now
    jewelGlow: uniform(1),
    pool: {}, // a pool of light over each ledge that has its piece
  };
  // the sky beyond the window: pale, with soft cloud (lib/air.js; the owner asked for this kind of air in every world)
  {
    const cl = clouds(normalWorldGeometry, u.t, vec3(0.3, 0.55, -0.78), { scale: 2.2, bend: 0.5, low: -0.15, high: 0.5 });
    scene.backgroundNode = mix(C('#A9D6E4'), mix(C('#C9DCDD'), C('#F6F2E6'), cl.lit), cl.cloud.mul(0.85)).mul(u.sky);
  }
  // a thin haze: the far end softens, as in the Cycles picture
  const hazeK = uniform(0.012);
  scene.fogNode = fog(C('#4A8587'), float(1).sub(exp(positionView.z.mul(hazeK))));

  /* ───────── the stored pictures ───────── */
  const tl = new THREE.TextureLoader();
  const load = async (name, srgb, flipY = true) => {
    const t = await tl.loadAsync(DIR + name + '.jpg');
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.flipY = flipY;
    t.anisotropy = 8;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  };
  const tex = {};
  await Promise.all(
    ['wallL', 'wallR', 'wallB', 'wallF', 'ceil', 'floor'].flatMap((n) => [
      load(n + '_albedo', true).then((t) => (tex[n + '_albedo'] = t)),
      load(n + '_light', false).then((t) => (tex[n + '_light'] = t)),
    ]),
  );
  // relief (tools/home_room.py): cast concrete seen close (it repeats), the flagstones' own shape, and where water lies
  tex.concrete = await load('concrete_relief', false);
  tex.concrete.wrapS = tex.concrete.wrapT = THREE.RepeatWrapping;
  tex.floor_relief = await load('floor_relief', false);
  tex.floor_wet = await tl.loadAsync(DIR + 'floor_wet.png');
  tex.floor_wet.colorSpace = THREE.NoColorSpace;
  tex.floor_wet.anisotropy = 8;
  tex.props_albedo = await load('props_albedo', true, false);
  tex.props_light = await load('props_light', false, false);
  // the jewel's wings: their colour, and (red) how thick their film is, (green) how near a vein
  tex.wing = await load('jewel_wing', true, false);
  tex.wingX = await load('jewel_wing_x', false, false);
  tex.wing.wrapS = tex.wingX.wrapS = THREE.RepeatWrapping;
  const env = await new HDRLoader().loadAsync(DIR + 'env.hdr');
  env.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = env;
  scene.environmentIntensity = 0.75;

  /* ───────── light that is not stored: pools over the pieces, the jewel's glow, your own ember, and Rest ───────── */
  const ledgeAt = (n) => B(info.ledges[n].x, info.ledges[n].y, info.ledges[n].z);
  for (const n of Object.keys(info.ledges)) u.pool[n] = uniform(0);
  const GROW = Math.log(1.05); // each shell a twentieth wider than the one inside it: fine lines, many
  /** Light arriving at a point with normal n, beyond what Cycles stored. */
  const moreLight = (p, n) => {
    let sum = vec3(0, 0, 0);
    // a small lamp above each ledge that has its piece, pointing down
    for (const name of Object.keys(info.ledges)) {
      const c = ledgeAt(name);
      const lp = vec3(c.x * 0.9, c.y + 0.85, c.z * (info.ledges[name].wall === 'B' ? 0.985 : 1));
      const to = lp.sub(p);
      const d2 = dot(to, to);
      const l = to.div(sqrt(d2));
      const cone = smoothstep(0.72, 0.93, l.y);
      sum = sum.add(C('#FFD9A0').mul(max(dot(n, l), 0)).mul(cone).mul(u.pool[name]).mul(0.75).div(d2.add(0.04)));
    }
    // the jewel glows a little on what is near it
    const tj = u.jewel.sub(p);
    const dj = dot(tj, tj);
    sum = sum.add(C('#F0D48C').mul(max(dot(n, tj.div(sqrt(dj))), 0)).mul(u.jewelGlow).mul(0.05).div(dj.add(0.05)));
    // you are an ember light: a faint warmth on what you stand near
    const ty = u.you.sub(p);
    const dy = dot(ty, ty);
    sum = sum.add(COL.emberLit.mul(max(dot(n, ty.div(sqrt(dy))), 0).mul(0.6).add(0.4)).mul(0.11).div(dy.add(0.35)));
    return sum;
  };
  /** Rest: fine gold shells spread from you; where they meet a wall or the floor they draw rings. */
  const shells = (p) => {
    const d = length(p.sub(u.restC));
    const wob = mx_noise_float(p.mul(0.9)).mul(0.5);
    const ring = fineLine(log(max(d, 0.05)).div(GROW).add(wob).sub(u.restPhase), 0.1);
    const inside = smoothstep(u.restR, u.restR.mul(0.8), d).mul(smoothstep(0.3, 0.9, d));
    return COL.lineHi.mul(ring.line.mul(ring.dim)).mul(inside).mul(exp(d.mul(-1 / 30))).mul(u.restAmt.mul(0.55).add(u.burst.mul(1.5)));
  };
  const grain = (p) => mx_noise_float(p.mul(85)).mul(0.07).add(1);

  /*
   * Relief. The stored light is that of flat faces; here each face is given its real one, and the light is turned by
   * it: the worn edge of every cast panel beside its joint, the dished holes the ties left, the concrete's own
   * unevenness and pits (the owner's "polish and model better all in first intro level", 2026-11-28).
   */
  const SL = 0.6 * 2; // (tools/home_room.py writes a slope of 0.6 as 1)
  const fineAt = (q) => texture(tex.concrete, q).rgb;
  const DZ = H / 7; // a panel's height (blender/build_chamber.py: seven to a wall)
  const wallRelief = (uu, vv, du) => {
    const near = smoothstep(0.02, 0.005, fwidth(vv)); // (from far off a joint is finer than a point of the picture: left flat there)
    const su = fract(uu.div(du).add(0.5)).sub(0.5).mul(du); // how far, with its side, from the nearest upright joint
    const sv = fract(vv.div(DZ).add(0.5)).sub(0.5).mul(DZ);
    const edge = (d) => {
      const k = abs(d).sub(0.012).div(0.006);
      return sign(d).mul(exp(k.mul(k).negate())).mul(0.85);
    };
    // the ties' holes: two to a panel, each a shallow dish
    const half = du.mul(0.5);
    const hu = fract(uu.div(half)).sub(0.5).mul(half);
    const hv = fract(vv.div(DZ)).sub(0.5).mul(DZ);
    const r = length(vec2(hu, hv));
    const dish = smoothstep(0.02, 0.015, r).mul(r.div(0.016)).mul(1.15).div(max(r, 1e-4));
    const f1 = fineAt(vec2(uu, vv).div(0.8));
    const f2 = fineAt(vec2(uu, vv).div(2.9).add(0.37));
    return {
      du: edge(su).add(hu.mul(dish)).mul(near).add(f1.r.sub(0.5).mul(SL * 0.85)).add(f2.r.sub(0.5).mul(SL * 0.5)),
      dv: edge(sv).add(hv.mul(dish)).mul(near).add(f1.g.sub(0.5).mul(SL * 0.85)).add(f2.g.sub(0.5).mul(SL * 0.5)),
      pit: f1.b,
    };
  };
  // the open sky over the far end: what a damp face mirrors when you look along it
  const skyAt = vec3(0.3, H + 3, -(Y0 + roofL + 2.4));
  const sheenOf = (p, n, tight, gain) => {
    const V = normalize(cameraPosition.sub(p));
    const Rv = reflect(V.negate(), n);
    const glance = pow(float(1).sub(max(dot(n, V), 0)), 5).mul(0.9).add(0.035);
    return C('#C6E8EE').mul(pow(max(dot(Rv, normalize(skyAt.sub(p))), 0), tight)).mul(glance).mul(u.sky.mul(gain)).mul(u.lightK.div(1.15));
  };
  const turned = (n, N, Ld, k = 1.1) => clamp(dot(n, Ld).sub(dot(N, Ld)).mul(k).add(1), 0.5, 1.7);
  // (the owner's picture: the room's teal leans to blue, with almost no red in it. The stored light is given that
  // cast; the lamps, the jewel's glow and your own stay warm.)
  const COOL = vec3(0.86, 1.0, 1.1);

  /** A surface that shows its stored colour and light. `face`: its own directions, for its relief. */
  const stored = (name, uvNode, normal, face = null) => {
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    let a = texture(tex[name + '_albedo'], uvNode).rgb.mul(grain(p));
    const l = texture(tex[name + '_light'], uvNode).rgb;
    let light = l.mul(l).mul(REF).mul(u.lightK).mul(COOL);
    let n = normal;
    let sheen = vec3(0, 0, 0);
    if (face) {
      const rl = wallRelief(face.uu, face.vv, face.du);
      n = normalize(normal.sub(face.T.mul(rl.du)).sub(face.B.mul(rl.dv)));
      a = a.mul(smoothstep(0.1, 0.45, rl.pit).mul(0.22).add(0.78));
      light = light.mul(turned(n, normal, face.Ld));
      sheen = sheenOf(p, n, 12, 0.55);
    }
    light = light.add(moreLight(p, n));
    // the first expansion: for an instant the room is only its gold lines
    m.colorNode = a.mul(light).add(sheen).mul(float(1).sub(u.burst.mul(0.85))).add(shells(p));
    return m;
  };
  const by = positionWorld.z.negate(); // Blender's y
  const UV = {
    ceil: vec2(positionWorld.x.add(W / 2).div(W), by.sub(Y0).div(roofL)),
    floor: vec2(positionWorld.x.add(FLR.W / 2).div(FLR.W), by.sub(FLR.Y0).div(FLR.L)),
  };
  const UP = vec3(0, 1, 0);
  const dirOf = (x, y, z) => {
    const v = new THREE.Vector3(x, y, z).normalize();
    return vec3(v.x, v.y, v.z);
  };
  // (how far along a wall you are, its own directions and its normal: numbers, so that the four share one program)
  const wallOf = (ax, az, off, len, du, T, Ld, N) => {
    const uu = positionWorld.x.mul(uniform(ax)).add(positionWorld.z.mul(uniform(az))).add(uniform(off));
    const N3 = uniform(new THREE.Vector3(...N));
    return { uv: vec2(uu.div(uniform(len)), positionWorld.y.div(H)), n: N3, face: { uu, vv: positionWorld.y, du: uniform(du), T: uniform(new THREE.Vector3(...T)), B: UP, Ld: uniform(new THREE.Vector3(...Ld).normalize()) } };
  };
  const WALL = {
    L: wallOf(0, -1, -Y0, L, L / 5, [0, 0, -1], [0.5, 0.62, -0.6], [1, 0, 0]),
    R: wallOf(0, -1, -Y0, L, L / 5, [0, 0, -1], [-0.5, 0.62, -0.6], [-1, 0, 0]),
    B: wallOf(1, 0, W / 2, W, W / 4, [1, 0, 0], [0, 0.9, 0.45], [0, 0, 1]),
    F: wallOf(1, 0, W / 2, W, W / 2, [1, 0, 0], [0, 0.5, -0.7], [0, 0, -1]),
  };
  const wallMat = (k) => stored('wall' + k, WALL[k].uv, WALL[k].n, WALL[k].face);

  /* ───────── the room ───────── */
  const plane = (w, h, mat, pos, rot) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.copy(pos);
    m.rotation.set(...rot);
    scene.add(m);
    return m;
  };
  const midZ = -(Y0 + Y1) / 2;
  plane(L, H, wallMat('L'), new THREE.Vector3(-W / 2, H / 2, midZ), [0, PI / 2, 0]);
  plane(L, H, wallMat('R'), new THREE.Vector3(W / 2, H / 2, midZ), [0, -PI / 2, 0]);
  // the far wall: whole on the left, and up to the sill of the opening on the right
  const win = info.room.window;
  const matB = wallMat('B');
  plane(W / 2, H, matB, new THREE.Vector3(-W / 4, H / 2, -Y1), [0, 0, 0]);
  plane(W / 2, win.z0, matB, new THREE.Vector3(W / 4, win.z0 / 2, -Y1), [0, 0, 0]);
  plane(W, H, wallMat('F'), new THREE.Vector3(0, H / 2, -Y0), [0, PI, 0]);
  plane(W, roofL, stored('ceil', UV.ceil, vec3(0, -1, 0)), new THREE.Vector3(0, H, -(Y0 + roofL / 2)), [PI / 2, 0, 0]);
  // the edge of the roof slab, against the sky
  const edge = new THREE.MeshBasicNodeMaterial();
  edge.colorNode = C('#16373A');
  plane(W, 0.22, edge, new THREE.Vector3(0, H + 0.11, -(Y0 + roofL)), [0, 0, 0]);

  // the floor: wet flagstones. Each stone has its own worn shoulders down into its joint (floor_relief); water lies
  // in the low places and in the joints near them (floor_wet), flat, and mirrors the room; the stone only glistens.
  const refl = reflector({ resolutionScale: 0.6 });
  refl.target.rotateX(-PI / 2);
  refl.target.position.y = 0.002;
  scene.add(refl.target);
  const floorMat = new THREE.MeshBasicNodeMaterial();
  floorMat.userData.mirror = true; // (see ask, engine.js)
  {
    const p = positionWorld;
    const rel = texture(tex.floor_relief, UV.floor).rgb;
    const wet = texture(tex.floor_wet, UV.floor).r;
    const dry = float(1).sub(wet);
    const fine = fineAt(vec2(p.x, p.z).div(0.62));
    // (the floor's picture runs toward the far end, which is the game's -z)
    const n = normalize(vec3(
      rel.r.sub(0.5).mul(SL).add(fine.r.sub(0.5).mul(SL * 0.7).mul(dry)).negate(), 1,
      rel.g.sub(0.5).mul(SL).sub(fine.g.sub(0.5).mul(SL * 0.7).mul(dry))));
    const a = texture(tex.floor_albedo, UV.floor).rgb.mul(grain(p)).mul(smoothstep(0.1, 0.45, fine.b).mul(0.2).mul(dry).add(float(1).sub(dry.mul(0.2))));
    const l = texture(tex.floor_light, UV.floor).rgb;
    // the jewel's shadow in the pool of warm light: it moves with the swing
    const sh = vec2(p.x.sub(u.jewel.x.sub(0.16)), p.z.sub(u.jewel.z.add(1.03)));
    const shadow = float(1).sub(exp(dot(sh, sh).mul(-28)).mul(0.55));
    const light = l.mul(l).mul(REF).mul(u.lightK).mul(COOL).mul(shadow).mul(turned(n, UP, dirOf(0.12, 0.8, -0.58), 1.5)).add(moreLight(p, n));
    const V = normalize(cameraPosition.sub(p));
    const fres = pow(float(1).sub(max(dot(V, n), 0)), 4).mul(0.94).add(0.06);
    // a slow tremble on the water; on the stone the mirror breaks over every unevenness
    const rip = vec2(mx_noise_float(vec3(p.x.mul(5), p.z.mul(5), u.t.mul(0.35))), mx_noise_float(vec3(p.z.mul(5), p.x.mul(5), u.t.mul(0.3).add(7))));
    refl.uvNode = refl.uvNode.add(rip.mul(wet.mul(0.0035))).add(vec2(n.x, n.z).mul(0.07));
    // (the sky is many times brighter than it can be shown: what the water mirrors of it is given that back, or a
    // wet floor under an open roof comes out dull)
    const skyish = smoothstep(0.7, 1.05, dot(refl.rgb, vec3(0.2126, 0.7152, 0.0722)));
    const mirror = refl.rgb.mul(skyish.mul(4).add(1)).mul(fres).mul(wet.mul(0.86).add(0.1));
    floorMat.colorNode = a.mul(light).add(sheenOf(p, n, 26, 0.5).mul(dry)).add(sheenOf(p, n, 7, 0.55).mul(wet.mul(0.7).add(0.3))).mul(float(1).sub(u.burst.mul(0.85))).add(mirror.mul(float(1).sub(u.burst.mul(0.7)))).add(shells(p));
  }
  plane(FLR.W, FLR.L, floorMat, new THREE.Vector3(0, 0, -(FLR.Y0 + FLR.L / 2)), [-PI / 2, 0, 0]);

  /* ───────── fin, window posts, ledges; the jewel ───────── */
  const gl = new GLTFLoader();
  const propsGltf = await gl.loadAsync(DIR + 'props.glb');
  const propsMat = new THREE.MeshBasicNodeMaterial();
  {
    // (their faces look along the room's own directions: the unevenness is laid on each by the two it lies in)
    const p = positionWorld;
    const N = normalWorld;
    const isTop = abs(N.y).greaterThan(0.7);
    const isSide = abs(N.x).greaterThan(0.7);
    const q = select(isTop, vec2(p.x, p.z), select(isSide, vec2(p.z, p.y), vec2(p.x, p.y)));
    const T = select(isTop, vec3(1, 0, 0), select(isSide, vec3(0, 0, 1), vec3(1, 0, 0)));
    const Bt = select(isTop, vec3(0, 0, 1), vec3(0, 1, 0));
    const f1 = fineAt(q.div(0.7).add(0.19));
    const n = normalize(N.sub(T.mul(f1.r.sub(0.5).mul(SL))).sub(Bt.mul(f1.g.sub(0.5).mul(SL))));
    const a = texture(tex.props_albedo, uv()).rgb.mul(grain(p)).mul(smoothstep(0.1, 0.45, f1.b).mul(0.22).add(0.78));
    const l = texture(tex.props_light, uv()).rgb;
    const light = l.mul(l).mul(REF).mul(u.lightK).mul(COOL).mul(turned(n, N, dirOf(0.1, 0.75, -0.6))).add(moreLight(p, n));
    propsMat.colorNode = a.mul(light).add(sheenOf(p, n, 14, 0.5)).mul(float(1).sub(u.burst.mul(0.85))).add(shells(p));
  }
  propsGltf.scene.traverse((o) => o.isMesh && (o.material = propsMat));
  scene.add(propsGltf.scene);

  const J = info.jewel;
  const pend = new THREE.Group(); // hangs from the roof
  pend.position.copy(B(J.x, J.y, H));
  scene.add(pend);
  const jewel = new THREE.Group();
  jewel.position.y = -(H - J.z);
  pend.add(jewel);
  // (each point of the jewel carries how much open air it sees, in red, worked out in Blender: blender/build_home.py)
  const air = attribute('color', 'vec4');
  const metal = (hex, rough, o = {}) => new THREE.MeshStandardNodeMaterial({ color: new THREE.Color(hex), metalness: 1, roughness: rough, ...o });
  const jmetal = (hex, rough) => {
    const m = metal(hex, rough);
    m.aoNode = air.r;
    return m;
  };
  // the wings: a thin film over a pale membrane, its colours those of the film's own thickness (thicker, thinner, cell by cell)
  const shellMat = new THREE.MeshPhysicalNodeMaterial({
    map: tex.wing, roughness: 0.17, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05,
    iridescence: 1, iridescenceIOR: 1.45,
    emissive: new THREE.Color('#ffffff'), emissiveMap: tex.wing, emissiveIntensity: 0.42,
  });
  shellMat.iridescenceThicknessNode = mix(float(300), float(860), texture(tex.wingX, uv()).r);
  shellMat.aoNode = air.r;
  // the insect: dark bronze, bright gold where it is marked (its eyes), smoother there
  // (the owner's picture: plates of warm gold-bronze that catch the light, dark green in the seams between them.
  // A point deep in a seam sees little open air: that is what tells plate from seam.)
  const bodyMat = new THREE.MeshStandardNodeMaterial({ metalness: 1 });
  const open = smoothstep(0.3, 0.8, air.r);
  bodyMat.colorNode = mix(mix(C('#0E2B22'), C('#8E6425'), open), C('#E8C468'), air.g);
  bodyMat.roughnessNode = mix(mix(float(0.4), float(0.22), open), float(0.12), air.g);
  bodyMat.aoNode = air.r.mul(0.6).add(0.4);
  bodyMat.envMapIntensity = 1.5;
  const jewelMats = {
    jewel_shell_iridescent: shellMat,
    jewel_gold_old: jmetal('#C9A04A', 0.3),
    jewel_unit: jmetal('#C9A04A', 0.3),
    jewel_gold_bright: jmetal('#E2BC62', 0.16),
    jewel_bronze_dark: bodyMat,
    jewel_vein_bronze: jmetal('#4A3A1C', 0.34),
    jewel_bead_teal: new THREE.MeshPhysicalNodeMaterial({ color: new THREE.Color('#1F8F8A'), roughness: 0.18, clearcoat: 0.6 }),
  };
  const jg = await gl.loadAsync(DIR + 'jewel.glb');
  let unit = null;
  jg.scene.traverse((o) => {
    if (!o.isMesh) return;
    o.material = jewelMats[o.name.split('__')[0]] || jewelMats.jewel_gold_old;
    if (o.name === 'jewel_unit') unit = o;
  });
  jewel.add(jg.scene);
  // the chain: one link, repeated up to the roof
  if (unit) {
    const n = Math.ceil((H - J.z - J.chainFrom) / J.chainUnit);
    const links = new THREE.InstancedMesh(unit.geometry, unit.material, n);
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) links.setMatrixAt(i, m4.makeTranslation(0, J.chainFrom + i * J.chainUnit, 0));
    links.frustumCulled = false;
    unit.parent.remove(unit);
    jewel.add(links);
  }
  // the one warm lamp: the shaft that falls on the jewel
  const shaftFrom = B(...info.shaft.at);
  const lamp = new THREE.SpotLight(new THREE.Color(...info.shaft.color), 700, 0, (info.shaft.cone * PI) / 360 * 1.25, 0.6, 2);
  lamp.position.copy(shaftFrom);
  lamp.target.position.copy(B(J.x, J.y, J.z));
  scene.add(lamp, lamp.target);

  /* ───────── strands of small gold beads, hanging from the roof ───────── */
  {
    const R = 0.0016; // (the owner's picture has them as fine as thread)
    const pos = [];
    const aSide = [];
    const aAlong = [];
    const aSeed = [];
    const aPitch = [];
    const aAccent = [];
    const idx = [];
    info.strands.forEach((s, i) => {
      const top = B(s.x, s.y, H);
      // (they end about the jewel's head, as in the picture, and do not hang down past it)
      const len = H - (1.74 + (s.bottom - 1.38) * 0.85);
      const k = pos.length / 3;
      for (const [al, sd] of [[0, -1], [0, 1], [len, -1], [len, 1]]) {
        pos.push(top.x, top.y - al, top.z);
        aSide.push(sd);
        aAlong.push(al);
        aSeed.push(i * 0.618 + 0.1);
        aPitch.push(s.pitch);
        aAccent.push(s.accent ? 1 : 0);
      }
      idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aSide', new THREE.Float32BufferAttribute(aSide, 1));
    g.setAttribute('aAlong', new THREE.Float32BufferAttribute(aAlong, 1));
    g.setAttribute('aSeed', new THREE.Float32BufferAttribute(aSeed, 1));
    g.setAttribute('aPitch', new THREE.Float32BufferAttribute(aPitch, 1));
    g.setAttribute('aAccent', new THREE.Float32BufferAttribute(aAccent, 1));
    g.setIndex(idx);
    const side = attribute('aSide', 'float');
    const along = attribute('aAlong', 'float');
    const seed = attribute('aSeed', 'float');
    const pitch = attribute('aPitch', 'float');
    const accent = attribute('aAccent', 'float');
    const m = new THREE.MeshStandardNodeMaterial({ metalness: 1, roughness: 0.4, side: THREE.DoubleSide });
    // each strand leans a very little, as a thing hung from a height does
    const sway = vec3(sin(u.t.mul(1.1).add(seed.mul(40))).mul(0.0035), 0, cos(u.t.mul(0.93).add(seed.mul(23))).mul(0.0028)).mul(along);
    const centre = positionLocal.add(sway);
    const flat = (v) => normalize(vec3(v.x, 0, v.z));
    const toCamV = flat(cameraPosition.sub(centre));
    const rightV = normalize(cross(vec3(0, 1, 0), toCamV));
    // (never thinner than most of a pixel)
    const wideV = max(float(1), length(cameraPosition.sub(centre)).mul(E.pixelAngle).mul(0.75).div(R));
    m.positionNode = centre.add(rightV.mul(side.mul(R).mul(wideV)));
    // a row of round beads on a thread, drawn on a ribbon that turns to face you
    const wide = max(float(1), length(cameraPosition.sub(positionWorld)).mul(E.pixelAngle).mul(0.75).div(R));
    const far = smoothstep(1.3, 2.2, wide);
    const bead = floor(along.div(pitch));
    const fy = fract(along.div(pitch)).sub(0.5).mul(pitch).div(R);
    const r2 = side.mul(side).add(fy.mul(fy));
    const thread = step(abs(side), 0.16);
    m.opacityNode = mix(max(step(r2, float(1)), thread), float(1), far);
    m.alphaTest = 0.5;
    const toCam = flat(cameraPosition.sub(positionWorld));
    const right = normalize(cross(vec3(0, 1, 0), toCam));
    const nz = sqrt(max(float(1).sub(r2), 0.02));
    m.normalNode = transformNormalToView(normalize(right.mul(side).add(vec3(0, 1, 0).mul(fy)).add(toCam.mul(nz))));
    // most beads gold; on some strands a few of coral and of teal
    const h = hash(bead.add(seed.mul(977)));
    const isCoral = accent.mul(step(h, 0.035));
    const isTeal = accent.mul(step(0.035, h)).mul(step(h, 0.06));
    const gold = mix(C('#A07C3A'), C('#6A4E20'), step(r2, float(1)).oneMinus().mul(far.oneMinus()));
    m.colorNode = mix(mix(gold, C('#B2372A'), isCoral), C('#1F8F8A'), isTeal).mul(mix(float(1), float(1).div(sqrt(wide)), far));
    m.metalnessNode = float(1).sub(max(isCoral, isTeal).mul(0.9));
    m.roughnessNode = float(0.4);
    const strands = new THREE.Mesh(g, m);
    strands.frustumCulled = false;
    scene.add(strands);
  }

  /* ───────── the shaft of light, and dust in it ───────── */
  const shaftTo = B(J.x - 0.16, J.y - 1.03, 0);
  {
    const axis = shaftTo.clone().sub(shaftFrom);
    const len = axis.length();
    const rad = len * Math.tan((info.shaft.cone * PI) / 360) * 1.05;
    const g = new THREE.CylinderGeometry(0.02, rad, len, 48, 1, true);
    g.translate(0, -len / 2, 0); // its tip at the lamp
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    m.fog = false;
    const V = normalize(cameraPosition.sub(positionWorld));
    // brightest where you look through most of it; gone above the walls, where there is no haze to show it
    const through = pow(abs(dot(normalWorld, V)), 1.6);
    const inRoom = smoothstep(H + 0.6, H - 1.8, positionWorld.y);
    // (and it thins out above the floor and close to the eye: or, looking down from inside it, you see the ring
    // where its edge meets the ground as a hard line)
    const soft = smoothstep(0.05, 2.2, positionWorld.y).mul(smoothstep(0.6, 3.0, length(cameraPosition.sub(positionWorld))));
    m.colorNode = C('#FFE0B0').mul(through).mul(inRoom).mul(soft).mul(0.035).mul(float(1).sub(u.burst));
    if (E.Q.full) leaveLayers(m);
    const cone = new THREE.Mesh(g, m);
    cone.position.copy(shaftFrom);
    cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), axis.clone().normalize());
    cone.renderOrder = 5;
    scene.add(cone);

    // dust: small lights drifting down the shaft
    const N = E.Q.full ? 420 : 160;
    const dm = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    dm.fog = false;
    const i = instanceIndex;
    const h1 = hash(i);
    const h2 = hash(i.add(1000));
    const h3 = hash(i.add(2000));
    const tt = fract(h1.add(u.t.mul(float(0.006).add(h3.mul(0.006))))); // along the shaft, from the roof's height down
    const a0 = uniform(shaftFrom);
    const ax = uniform(axis.clone().normalize());
    const side1 = uniform(new THREE.Vector3(1, 0, 0).cross(axis).normalize());
    const side2 = uniform(axis.clone().normalize().cross(new THREE.Vector3(1, 0, 0).cross(axis).normalize()));
    const s = tt.mul(0.72).add(0.28).mul(len);
    const ang = h2.mul(6.283).add(u.t.mul(h3.sub(0.5)).mul(0.2));
    const rr = sqrt(hash(i.add(3000))).mul(s.div(len)).mul(rad).mul(0.9);
    const wpos = a0.add(ax.mul(s)).add(side1.mul(cos(ang).mul(rr))).add(side2.mul(sin(ang).mul(rr)));
    dm.positionNode = wpos;
    dm.scaleNode = max(float(0.006).add(h3.mul(0.007)), length(wpos.sub(cameraPosition)).mul(E.pixelAngle).mul(1.2));
    const d = length(uv().sub(0.5));
    const tw = sin(u.t.mul(float(0.7).add(h2.mul(1.3))).add(h1.mul(30))).mul(0.5).add(0.5);
    dm.colorNode = C('#FFE2B4').mul(smoothstep(0.5, 0.1, d)).mul(tw.mul(0.8).add(0.2)).mul(0.22).mul(smoothstep(0.0, 0.08, tt).mul(smoothstep(1.0, 0.92, tt)));
    if (E.Q.full) leaveLayers(dm);
    const dust = new THREE.Sprite(dm);
    dust.count = N;
    dust.frustumCulled = false;
    dust.renderOrder = 6;
    scene.add(dust);
  }

  /* ───────── the pieces on their ledges ───────── */
  const pieces = [];
  const addPiece = (name, build) => {
    const at = ledgeAt(name);
    const g = new THREE.Group();
    g.position.copy(at);
    // (each faces into the room)
    const wall = info.ledges[name].wall;
    g.rotation.y = wall === 'L' ? PI / 2 : wall === 'R' ? -PI / 2 : 0;
    build(g);
    scene.add(g);
    pieces.push({ name, world: PIECES[name], at, group: g });
  };
  /*
   * The pieces are finely made things (blender/build_home.py -> assets/chamber/pieces.glb): turned brass, bronze, glass,
   * enamel, porcelain, stone. Each mesh is named piece__material__part. They are lit by the room's own all-round picture
   * (as the jewel is), shaded by how much open air each point sees (stored on the points), and by the small lamp over
   * their own ledge. What each one keeps from its world (a figure, rings, an ember) is drawn here as before.
   */
  const piecesGltf = await gl.loadAsync(DIR + 'pieces.glb');
  const partsOf = {};
  const nodeOf = {};
  // (an empty that belongs to a piece is named for it: watch_lean, receiver_spark)
  for (const o of [...piecesGltf.scene.children]) (partsOf[o.name.split('__')[0].replace(/_(lean|spark)$/, '')] ||= []).push(o);
  const makers = {}; // (what makes a piece's materials, by piece: the emblems over them are made the same way)
  /** A piece dressed in its materials. `extra`: materials of its own, by name; each is made by `make(colour, how)`. */
  const dress = (name, extra = () => ({})) => {
    const c = ledgeAt(name);
    // (What differs from piece to piece and from metal to metal is handed over as numbers, not written into the program:
    // so all of them share a few programs. Written in, each had its own, twice over for the wet floor's mirror: 158 to
    // make before the room could be seen, half a minute of work on a first visit.)
    const lp = uniform(new THREE.Vector3(c.x * 0.9, c.y + 0.85, c.z * (info.ledges[name].wall === 'B' ? 0.985 : 1)));
    const to = lp.sub(positionWorld);
    const d2 = dot(to, to);
    const l = to.div(sqrt(d2));
    // the lamp over this ledge
    const lampCol = C('#FFD9A0').mul(smoothstep(0.72, 0.93, l.y)).mul(u.pool[name]).mul(0.75).div(d2.add(0.04));
    const V = normalize(cameraPosition.sub(positionWorld));
    const lam = max(dot(normalWorld, l), 0);
    const dim = u.lightK.div(1.15); // (before dawn they are in the dark like the room)
    // What a polished thing shows of its lamp: not the lamp alone (a point: one small glint) but the wall behind and
    // above it, which the lamp lights. Without it, metal and glass in this dim room come out black.
    const wl = info.ledges[name].wall;
    const patch = new THREE.Vector3(wl === 'L' ? -1 : wl === 'R' ? 1 : 0, 1.05, wl === 'B' ? -1 : 0).normalize();
    const Rv = reflect(V.negate(), normalWorld);
    const toPatch = dot(Rv, uniform(patch));
    const warm = C('#FFD9A0').mul(u.pool[name]);
    const shade = air.r.mul(0.75).add(0.25); // (the hollows keep less of the lamp too)
    // (the lit ledge and wall give some of the lamp back to what does not face it: the side of a cup, the underside of a bowl)
    const fill = C('#D6D8B0').mul(u.pool[name]).mul(float(0.3).sub(normalWorld.y.mul(0.14)));
    const make = (hex, { metal: mt = 0, rough = 0.4, shine = 60, phys = null, glow = null, col = null, sheen = 1 } = {}) => {
      const m = phys ? new THREE.MeshPhysicalNodeMaterial({ metalness: mt, roughness: rough, ...phys }) : new THREE.MeshStandardNodeMaterial({ metalness: mt, roughness: rough });
      const base = col || C(hex);
      m.colorNode = base.mul(dim);
      m.aoNode = air.r;
      if (mt) m.envMapIntensity = 1.9; // (gold in a teal room carries the room's teal: the owner's picture has it so)
      const how = (v) => uniform(v);
      const metal = how(mt);
      const hl = pow(max(dot(normalWorld, normalize(l.add(V))), 0), how(shine));
      // (a rougher thing shows the lit wall wider and fainter; a thing that is not metal shows it most at a glancing angle)
      const soft = smoothstep(how(0.42 - rough * 0.9), 1.0, toPatch).mul(how(1 - rough * 0.55));
      const glance = pow(float(1).sub(max(dot(normalWorld, V), 0)), 4).mul(0.5).add(0.05);
      const mirror = mix(vec3(1, 1, 1).mul(glance), base, metal);
      let e = base.mul(float(1).sub(metal)).mul(lampCol.mul(lam).add(fill))
        .add(mix(vec3(0.04, 0.04, 0.04), base, metal).mul(hl).mul(lampCol).mul(how(mt ? 2.2 : 0.8)))
        .add(mirror.mul(warm).mul(soft).mul(how(sheen * (mt ? 0.85 : 1.1))))
        .mul(shade)
        .add(shells(positionWorld));
      if (glow) e = e.add(glow);
      m.emissiveNode = e;
      return m;
    };
    const glassy = (m) => {
      m.transparent = true;
      m.depthWrite = false;
      if (E.Q.full) leaveLayers(m);
      return m;
    };
    const lib = {
      brass: () => make('#B08D45', { metal: 1, rough: 0.28 }),
      bronze: () => make('#5A4020', { metal: 1, rough: 0.36 }),
      gold: () => make('#C9A04A', { metal: 1, rough: 0.3 }),
      goldbright: () => make('#E2BC62', { metal: 1, rough: 0.16 }),
      steel: () => make('#9FB0BE', { metal: 1, rough: 0.12 }),
      enamelblack: () => make('#0B0C0C', { rough: 0.18, phys: { clearcoat: 1, clearcoatRoughness: 0.06 } }),
      ivory: () => make('#EDE4CC', { rough: 0.26, phys: { clearcoat: 1, clearcoatRoughness: 0.08 } }),
      bluesteel: () => make('#0E1B45', { rough: 0.22, phys: { clearcoat: 1, clearcoatRoughness: 0.1 } }),
      porcelain: () => make('#EFE7D6', { rough: 0.3, phys: { clearcoat: 0.8, clearcoatRoughness: 0.1 } }),
      pebble: () => make('#4E5552', { rough: 0.5 }),
      // glass shows only what it mirrors (the tall window, the lamp-lit wall), laid over what is behind it
      glass: () => {
        // (and its own edge, pale where you look along it: without that a clear jar is not there at all)
        const rim = pow(float(1).sub(max(dot(normalWorld, V), 0)), 2.6);
        const m = glassy(make('#000000', { rough: 0.03, shine: 260, sheen: 0.9, phys: { clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide }, glow: C('#BFE6DC').mul(rim).mul(0.34).mul(dim) }));
        m.blending = THREE.AdditiveBlending;
        m.envMapIntensity = 2.6;
        return m;
      },
      ...extra({ make, glassy, lampCol, lam, V, dim }),
    };
    makers[name] = make;
    const made = {};
    const grp = new THREE.Group();
    for (const o of partsOf[name] || []) {
      o.traverse((x) => {
        if (x.isMesh) {
          const k = x.name.split('__')[1];
          x.material = made[k] ||= (lib[k] || lib.gold)();
          nodeOf[x.name] = x;
        } else nodeOf[x.name] = x;
      });
      grp.add(o);
    }
    return grp;
  };
  // the plate of sand, on its turned stand: once you have been there, the sand keeps its figure
  const plateU = { fig: uniform(0), lit: u.pool.plain };
  addPiece('plain', (g) => {
    g.add(dress('plain'));
    const m = new THREE.MeshBasicNodeMaterial();
    const q = uv();
    const f = cos(q.x.mul(MODES[1].n * PI)).mul(cos(q.y.mul(MODES[1].m * PI))).add(cos(q.x.mul(MODES[1].m * PI)).mul(cos(q.y.mul(MODES[1].n * PI))).mul(MODES[1].s));
    // sand is grains: each small square of the plate has one or has none
    const grain = hash(floor(q.x.mul(300)).add(floor(q.y.mul(300)).mul(311)));
    const loose = step(0.74, grain).mul(float(1).sub(plateU.fig)).mul(0.55);
    const heap = float(1).sub(smoothstep(0.02, 0.1, abs(f).add(grain.mul(0.05)))).mul(grain.mul(0.5).add(0.5)).mul(plateU.fig);
    const lit = plateU.lit.mul(0.9).add(0.12);
    m.colorNode = C('#1A150B').add(C('#F0DDAA').mul(max(heap, loose))).mul(lit).mul(u.lightK.div(1.15).mul(0.8).add(0.2)).add(shells(positionWorld));
    const top = new THREE.Mesh(new THREE.PlaneGeometry(0.234, 0.234), m);
    top.rotation.x = -PI / 2;
    top.position.y = 0.1213;
    g.add(top);
  });
  // the dish of still water, and three pebbles beside it; once you have been there, their rings stay in it
  const dishU = { rings: uniform(0) };
  addPiece('pond', (g) => {
    g.add(dress('pond'));
    const m = new THREE.MeshBasicNodeMaterial();
    const q = uv().sub(0.5).mul(2);
    const V = normalize(cameraPosition.sub(positionWorld));
    const fres = pow(float(1).sub(max(V.y, 0)), 3);
    const lit = u.pool.pond.mul(0.9).add(0.14);
    // three sets of rings, crossing, in fine gold
    let rings = float(0);
    for (const [cx, cy] of [[-0.3, 0.22], [0.34, 0.1], [-0.02, -0.36]]) {
      const d = length(q.sub(vec2(cx, cy)));
      const ln = fineLine(d.mul(7.5), 0.16);
      rings = max(rings, ln.line.mul(ln.dim).mul(smoothstep(1.3, 0.2, d)));
    }
    m.colorNode = C('#07191A').mul(lit).add(C('#8FB8B6').mul(fres).mul(0.2).mul(lit)).add(COL.lit.mul(rings).mul(dishU.rings).mul(lit).mul(0.9)).add(shells(positionWorld));
    const waterTop = new THREE.Mesh(new THREE.CircleGeometry(0.111, 64), m);
    waterTop.rotation.x = -PI / 2;
    waterTop.position.y = 0.0315;
    g.add(waterTop);
  });
  // the lens on its stand: a glass in a milled steel ring, its iris a web of fine silver round a dark middle
  // (after the owner's reference 11); once you have been down, an ember shows in the middle
  const lensU = { lit: uniform(0) };
  addPiece('lens', (g) => {
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    const q = uv().sub(0.5).mul(2);
    const r = length(q);
    const a = atan(q.y, q.x);
    // the iris: fine threads running in to the middle, braided as they go
    const wander = mx_noise_float(vec2(a.mul(5), r.mul(4))).mul(0.5);
    const spokes = fineLine(a.div(2 * PI).mul(54).add(wander.mul(1.6)), 0.3);
    const braid = fineLine(r.mul(11).add(mx_noise_float(vec2(a.mul(9), r.mul(7))).mul(0.8)), 0.24);
    const web = max(spokes.line.mul(spokes.dim), braid.line.mul(braid.dim).mul(0.7)).mul(smoothstep(0.34, 0.42, r));
    const pupil = smoothstep(0.4, 0.34, r);
    const lit = u.pool.lens.mul(0.9).add(0.16);
    const star = exp(r.mul(r).mul(-420)).mul(1.4).add(exp(r.mul(r).mul(-60)).mul(lensU.lit).mul(0.9));
    m.opacityNode = max(max(web, pupil), step(0.93, r));
    m.alphaTest = 0.5;
    m.colorNode = mix(C('#D9E2E8').mul(web).mul(lit), C('#05090A').mul(lit), pupil).add(COL.emberLit.mul(star).mul(lensU.lit.mul(0.9).add(0.25))).add(shells(positionWorld));
    const iris = new THREE.Mesh(new THREE.CircleGeometry(0.0672, 96), m);
    iris.position.y = 0.176;
    iris.rotation.x = -0.12;
    g.add(iris, dress('lens'));
  });
  // the watch on its wire stand: a gold case, an ivory dial with black batons, blued hands, its small second hand keeping time
  const watchU = { sec: uniform(0) };
  addPiece('watch', (g) => {
    g.add(dress('watch'));
    // (ten past ten, as a watch is shown)
    if (nodeOf.watch_hand_h) nodeOf.watch_hand_h.rotation.z = -(10.17 / 12) * 2 * PI;
    if (nodeOf.watch_hand_m) nodeOf.watch_hand_m.rotation.z = -0.14 * 2 * PI;
  });

  // the jar: thick glass, amber syrup, and the peach afloat in it; once you have found the tide, the peach glows
  const jarU = { lit: uniform(0) };
  addPiece('jar', (g) => {
    g.add(dress('jar', ({ make, glassy, V }) => ({
      peach: () => make('#F08A3A', { rough: 0.7, shine: 12, sheen: 0.4, glow: C('#C2501A').mul(0.22).mul(u.pool.jar).add(COL.emberLit.mul(jarU.lit).mul(1.1)) }),
      syrup: () => {
        // amber, paler toward the top where the lamp comes in; its flat top a brighter face that glints
        // (it keeps its own depth: without it the lens blurs it as if it were the wall behind)
        const sm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: true });
        const lit = u.pool.jar.mul(0.9).add(0.16);
        const top = smoothstep(0.5, 0.9, normalWorld.y);
        const high = smoothstep(0.0, 0.09, positionLocal.y);
        const glint = pow(max(dot(reflect(V.negate(), normalWorld), vec3(0, 1, 0)), 0), 30).mul(top).mul(0.5);
        const body = mix(C('#8A3F06'), C('#E9963A'), high.mul(high));
        sm.colorNode = mix(body, C('#F3B25E'), top).add(vec3(1, 0.9, 0.7).mul(glint)).mul(lit.mul(1.05).add(jarU.lit.mul(0.5)));
        sm.opacityNode = mix(float(0.5), float(0.72), top);
        if (E.Q.full) leaveLayers(sm);
        return sm;
      },
    })));
    if (nodeOf.jar__glass__body) nodeOf.jar__glass__body.renderOrder = 3;
    if (nodeOf.jar__syrup__syrup) nodeOf.jar__syrup__syrup.renderOrder = 2;
  });
  // the stone: a piece of broken rock with one sprout of gold out of its crack; once you have climbed the ladder, it is warm inside
  const stoneU = { lit: uniform(0) };
  addPiece('ladder', (g) => {
    g.add(dress('ladder', ({ make, V }) => ({
      stone: () => {
        // grey rock: fine grain, slow bands of paler and darker, here and there a fleck that catches the light
        const grainy = mx_noise_float(positionWorld.mul(420)).mul(0.5).add(0.5);
        const banded = mx_noise_float(positionWorld.mul(vec3(30, 75, 30))).mul(0.5).add(0.5);
        const fleck = smoothstep(0.62, 0.8, mx_noise_float(positionWorld.mul(1500)));
        const col = mix(C('#343A39'), C('#8A908C'), grainy.mul(0.4).add(banded.mul(0.6))).add(C('#C8CCC6').mul(fleck).mul(0.35));
        return make('#62686A', { rough: 0.88, shine: 8, col, sheen: 0.4, glow: COL.emberLit.mul(stoneU.lit).mul(pow(max(dot(normalWorld, V), 0), 3)).mul(0.5) });
      },
      gold: () => make('#E2BC62', { metal: 1, rough: 0.18, glow: COL.emberLit.mul(stoneU.lit).mul(0.35) }),
    })));
  });
  // the cup, steaming: the ending. Once you have drunk, it is empty and the room has its morning.
  const cupU = { full: uniform(1) };
  addPiece('cup', (g) => {
    g.add(dress('cup', ({ make }) => ({ coffee: () => make('#160C05', { rough: 0.06, shine: 200 }) })));
    const sm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    const sv = uv();
    const curl = sin(sv.y.mul(9).sub(u.t.mul(1.6))).mul(0.16).mul(sv.y);
    sm.colorNode = C('#FFF2DC').mul(0.45);
    sm.opacityNode = exp(sv.x.sub(0.5).sub(curl).pow(2).mul(-60)).mul(sin(sv.y.mul(PI))).mul(mx_noise_float(vec2(sv.y.mul(4).sub(u.t.mul(0.9)), 2)).mul(0.35).add(0.65)).mul(0.45).mul(cupU.full);
    if (E.Q.full) leaveLayers(sm);
    const steam = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.26), sm);
    steam.position.y = 0.2;
    g.add(steam);
  });
  // the egg: dark enamel wound in gold wire, on its tripod; once you have been round, it glows from inside
  const eggU = { lit: uniform(0) };
  addPiece('egg', (g) => {
    g.add(dress('egg', ({ make, V }) => ({
      enamelblack: () => make('#0B0C0C', { rough: 0.18, phys: { clearcoat: 1, clearcoatRoughness: 0.06 }, glow: COL.emberLit.mul(eggU.lit).mul(pow(max(dot(normalWorld, V), 0), 1.5)).mul(0.8) }),
      gold: () => make('#E2BC62', { metal: 1, rough: 0.2, glow: COL.glow.mul(eggU.lit).mul(0.25) }),
    })));
  });
  // the small tree hung with polished horns, its foot in a cone of spun steel on a nest of twigs (modelled with the
  // other pieces: blender/build_home.py); once you have been there, one spark stays in the mouth of its largest horn
  const receiverU = { lit: uniform(0) };
  addPiece('receiver', (g) => {
    g.add(dress('receiver', ({ make }) => ({
      steel: () => make('#CBD3D6', { metal: 1, rough: 0.1 }),
      wood: () => make('#5E3D22', { rough: 0.72, shine: 10, sheen: 0.35 }),
    })));
    const sm = new THREE.MeshBasicNodeMaterial();
    sm.colorNode = COL.emberLit.mul(receiverU.lit.mul(4.5));
    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.003, 12, 8), sm);
    if (nodeOf.receiver_spark) spark.position.copy(nodeOf.receiver_spark.position);
    g.add(spark);
  });

  /* ───────── the emblem of each place, in raised brass on the wall over its piece ─────────
     Dull until you have done what the place asks; then it is gold and keeps a light of its own, so that one look down
     the room says how far you are. The one that is next breathes. When you come back from a place you have just done,
     its lines take the gold one after another before your eyes. (The lines are worked out in emblems.js.) */
  const EMB = { y: 1.68, size: 0.46, w: 0.0062, h: 0.0036 };
  const inlay = (strokes) => {
    const pos = [], nrm = [], air4 = [], run = [], idx = [];
    const k = EMB.size / 100, SIDES = 6;
    strokes.forEach((pts, n) => {
      // (evenly spaced along its way, so that the gold runs evenly; the ends drawn out to a point)
      const P = pts.map(([x, y]) => [x * k, -y * k]);
      const closed = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-5;
      let total = 0;
      const at = P.map((p, i) => (i ? (total += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])) : 0));
      if (total < 1e-5) return;
      const from = (0.55 * n) / strokes.length;
      const ring = (x, y, tx, ty, w, t) => {
        const base = pos.length / 3;
        for (let j = 0; j <= SIDES; j++) {
          const a = (j / SIDES) * PI, c = Math.cos(a), s = Math.sin(a);
          pos.push(x - ty * c * w * EMB.w * 0.5, y + tx * c * w * EMB.w * 0.5, s * w * EMB.h);
          const l = Math.hypot(c * EMB.h, s * EMB.w * 0.5);
          nrm.push((-ty * c * EMB.h) / l, (tx * c * EMB.h) / l, (s * EMB.w * 0.5) / l);
          air4.push(1, 1, 1, 1);
          run.push(from + 0.45 * t);
        }
        return base;
      };
      let last = -1;
      const join = (b) => {
        if (last >= 0) for (let j = 0; j < SIDES; j++) idx.push(last + j, last + j + 1, b + j, b + j, last + j + 1, b + j + 1);
        last = b;
      };
      for (let i = 0; i < P.length; i++) {
        const a = P[i ? i - 1 : closed ? P.length - 2 : 0], b = P[i < P.length - 1 ? i + 1 : closed ? 1 : i];
        let tx = b[0] - a[0], ty = b[1] - a[1];
        const l = Math.hypot(tx, ty) || 1;
        (tx /= l), (ty /= l);
        const cap = EMB.w * 0.5;
        if (!i && !closed) for (const [o, w] of [[1, 0.05], [0.7, 0.7]]) join(ring(P[i][0] - tx * cap * o, P[i][1] - ty * cap * o, tx, ty, w, 0));
        join(ring(P[i][0], P[i][1], tx, ty, 1, at[i] / total));
        if (i === P.length - 1 && !closed) for (const [o, w] of [[0.7, 0.7], [1, 0.05]]) join(ring(P[i][0] + tx * cap * o, P[i][1] + ty * cap * o, tx, ty, w, 1));
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(air4, 4));
    g.setAttribute('run', new THREE.Float32BufferAttribute(run, 1));
    g.setIndex(idx);
    return g;
  };
  const emblems = {};
  for (const p of pieces) {
    const wall = info.ledges[p.name].wall;
    const e = (emblems[p.world] = { run: uniform(0), next: uniform(0) });
    const along = attribute('run', 'float');
    const gold = smoothstep(e.run, e.run.sub(0.03), along);
    const head = exp(along.sub(e.run).div(0.016).pow(2).negate()).mul(step(0.001, e.run)).mul(step(e.run, 1.02));
    // (its own lamp is below it: what reaches it is what the ledge gives back, less and less going up)
    const wash = u.pool[p.name].mul(smoothstep(EMB.y + 0.34, EMB.y - 0.3, positionWorld.y));
    const m = makers[p.name]('#C9A04A', {
      metal: 1, rough: 0.3, sheen: 1,
      col: mix(C('#6B5230'), C('#F0C86C'), gold),
      glow: mix(C('#8A6A38').mul(wash.mul(0.2).add(0.028).add(e.next.mul(0.3))), C('#F2C766').mul(wash.mul(0.24).add(0.34)), gold).add(C('#FFE7B0').mul(head.mul(2.2).add(e.next.mul(gold).mul(0.8)))).mul(u.lightK.div(1.15)),
    });
    const g = new THREE.Group();
    g.name = 'emblem_' + p.world;
    g.position.set(wall === 'L' ? -W / 2 : wall === 'R' ? W / 2 : p.at.x, EMB.y, wall === 'B' ? -Y1 : p.at.z);
    g.rotation.y = p.group.rotation.y;
    const circle = Array.from({ length: 129 }, (_, i) => [47.5 * Math.cos((i / 128) * 2 * PI - PI / 2), 47.5 * Math.sin((i / 128) * 2 * PI - PI / 2)]);
    g.add(new THREE.Mesh(inlay([circle, ...emblem(p.world)]), m));
    // the warmth it throws on the wall about it
    const hm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const r2 = dot(uv().sub(0.5).mul(2), uv().sub(0.5).mul(2));
    hm.colorNode = C('#F0D9A0'); // (pale: an orange light on a teal wall comes out brown, like rust)
    hm.opacityNode = exp(r2.mul(-4.2)).sub(0.015).max(0).mul(smoothstep(0.2, 1.05, e.run).mul(0.085).add(e.next.mul(0.07))).mul(u.lightK.div(1.15)).mul(float(1).sub(u.burst.mul(0.7)));
    if (E.Q.full) leaveLayers(hm);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), hm);
    halo.position.z = 0.002;
    g.add(halo);
    scene.add(g);
  }

  /* ───────── the book with pale pages: it keeps the field note of every place you have finished (PLAN.md 5) ───────── */
  const NOTES = [['rest', () => TX.chamber.note], ['plain', () => TX.plain.note], ['pond', () => TX.pond.note], ['descent', () => TX.descent.note], ['tide', () => TX.tide.note],
    ['block', () => TX.block.note], ['ladder', () => TX.ladder.note], ['receiver', () => TX.receiver.note], ['egg', () => TX.egg.note], ['joke', () => TX.joke.bentov]];
  const pagesNow = () => NOTES.filter(([k]) => E.save.get(k)).map(([, f]) => f()).filter(Boolean);
  const book = (() => {
    const at = ledgeAt('book');
    const g = new THREE.Group();
    g.position.copy(at);
    g.rotation.y = info.ledges.book.wall === 'L' ? PI / 2 : -PI / 2;
    // (leather boards, two leaves of pages rising from the spine, a ribbon in the gutter)
    g.add(dress('book', ({ make }) => ({
      leather: () => {
        // worn brown leather: a fine grain, paler where it has been handled
        const grainy = mx_noise_float(positionWorld.mul(900)).mul(0.5).add(0.5);
        const worn = mx_noise_float(positionWorld.mul(26)).mul(0.5).add(0.5);
        return make('#3B2314', { rough: 0.6, shine: 14, sheen: 0.6, col: mix(C('#2B180D'), C('#5A3A20'), grainy.mul(0.35).add(worn.mul(0.5))) });
      },
      coral: () => make('#B2372A', { rough: 0.5, shine: 20 }),
      paper: () => {
        // faintly ruled, a little darker toward the gutter; where the leaves end you see them as fine lines, one on another
        const up = step(0.5, normalWorld.y);
        const rule = fineLine(positionLocal.z.mul(-1).mul(118), 0.1);
        const leaves = fineLine(positionLocal.y.mul(1500), 0.3);
        const face = float(1).sub(rule.line.mul(rule.dim).mul(0.2)).mul(smoothstep(0.0, 0.03, abs(positionLocal.x)).mul(0.25).add(0.75));
        const edge = float(0.9).sub(leaves.line.mul(leaves.dim).mul(0.3));
        return make('#E9DFC6', { rough: 0.9, shine: 6, sheen: 0.3, col: C('#E9DFC6').mul(mix(edge, face, up)) });
      },
    })));
    scene.add(g);
    return { at, group: g, book: true, name: 'book', reading: false };
  })();

  /* ───────── the shade each piece lays on its ledge (worked out in Blender: blender/build_home.py) ───────── */
  {
    const sh = await (await fetch(DIR + 'pieces_shade.json')).json();
    const st = await tl.loadAsync(DIR + 'pieces_shade.png');
    st.colorSpace = THREE.NoColorSpace;
    st.anisotropy = 4;
    const [lw, ld] = sh.ledge;
    const IN = 0.016; // (it stops short of the ledge's rounded edge)
    const shadeOn = (name, group) => {
      const cell = sh.cells[name];
      if (!cell) return;
      const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
      const q = uv().sub(0.5).mul(vec2((lw - IN) / lw, (ld - IN) / ld)).add(0.5).mul(uniform(new THREE.Vector2(cell[2], cell[3]))).add(uniform(new THREE.Vector2(cell[0], cell[1])));
      m.colorNode = vec3(0, 0.012, 0.014);
      // (deeper under its lamp; without the lamp there is only the room's dim light to be kept off)
      // (it thins to nothing toward the ledge's own edges, or its outline shows as a line there)
      const e = uv().sub(0.5).abs().mul(2);
      const inside = smoothstep(1.0, 0.86, e.x).mul(smoothstep(1.0, 0.72, e.y));
      m.opacityNode = float(1).sub(texture(st, q).r).mul(u.pool[name].mul(0.5).add(0.4)).mul(inside);
      if (E.Q.full) leaveLayers(m);
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(lw - IN, ld - IN), m);
      pl.rotation.x = -PI / 2;
      pl.position.y = 0.0009;
      pl.renderOrder = 1;
      group.add(pl);
    };
    for (const p of pieces) shadeOn(p.name, p.group);
    shadeOn('book', book.group);
  }

  /* ───────── what you do here ───────── */
  const s = { t: 0, swing: 0, phase: 0, held: 0, heldFor: 4.2, crowning: false, burstT: -1, said: false, tick: 0, near: null, didRest: !!E.save.get('rest'), wake: 1, wakeHeld: false };
  const SWING = 0.045; // radians
  const PERIOD = 2 * PI * Math.sqrt((H - J.z) / 9.81);
  const tmp = new THREE.Vector3();
  const jw = new THREE.Vector3();
  const fwd = new THREE.Vector3();
  const here = (name) => !!E.worlds[PIECES[name]];

  // a little mist lying over the wet floor toward the far end (lib/air.js), in the room's own light
  const mist = await makeMist(E, {
    count: 16,
    light: new THREE.Vector3(1.2, 4.5, -Y1),
    reach: 5,
    cool: ['#0C3436', '#5FA7A3'],
    warm: ['#2A5E60', '#BFE3DC'],
    tint: u.lightK.div(1.15),
    near: [0.7, 2.6],
    along: [0.3, 0.62], // (it lies low: seen along the floor it shows, looked down through it does not)
    place: (i, r) => {
      const w = 1.5 + r(4) * 1.3;
      return { x: (r(1) - 0.5) * (W - 1.2), z: -Y1 + 0.8 + r(2) * (Y1 - Y0) * 0.8, y: 0.1 + r(3) * 0.22, w, h: w * (0.14 + r(5) * 0.1), op: 0.1 + r(7) * 0.1, level: true, amp: 0.25 };
    },
  });
  scene.add(mist.mesh);

  const world = {
    name: 'chamber',
    title: 'The chamber',
    scene,
    spawn: [0.35, 3.2, 0.12, 0.02],
    post: { bloom: [0.2, 0.5, 0.92], exposure: 1.0, bokeh: 1.25, grain: 0.18, ao: 0.25, range: 2.6, rangeK: 1.3 },
    // a lens: the nearer the thing you look at, the softer everything behind it
    bokeh: (d) => Math.max(1.0, Math.min(7.5, 9 / (d + 0.2))),
    walk: { speed: 1.9, run: 3.4 },
    restReach: 16,
    info, u, s, pieces, emblems, jewel, jw, book, pend, lamp, hazeK,
    steps: 'stone',

    enter(from) {
      s.t = s.wt = 0;
      // each piece you have come back from keeps what happened there
      plateU.fig.value = E.save.get('plain') ? 1 : 0;
      eggU.lit.value = E.save.get('egg') ? 1 : 0;
      dishU.rings.value = E.save.get('pond') ? 1 : 0;
      lensU.lit.value = E.save.get('descent') ? 1 : 0;
      stoneU.lit.value = E.save.get('ladder') ? 1 : 0;
      receiverU.lit.value = E.save.get('receiver') ? 1 : 0;
      jarU.lit.value = E.save.get('tide') ? 1 : 0;
      // after the ending the cup is empty, and it is morning: the sky over the room is brighter
      cupU.full.value = E.save.get('joke') ? 0 : 1;
      u.sky.value = E.save.get('joke') ? 2.1 : 1.25;
      // until the first expansion the room is as before dawn (PLAN.md 0)
      s.didRest = s.didRest || !!E.save.get('rest');
      s.wake = s.didRest ? 1 : 0;
      s.wakeHeld = false;
      // what was done before you came is gold already; what you have just done takes its gold while you look (update)
      const back = from && PIECES_BACK[from];
      const fresh = back && emblems[PIECES[back]].run.value === 0 && E.save.get(PIECES[back]);
      for (const [k, e] of Object.entries(emblems)) if (E.save.get(k) && !(fresh && k === PIECES[back])) e.run.value = 1.1;
      if (back) {
        // (a step farther off and the eyes up, if there is an emblem to be seen taking its gold)
        const c = ledgeAt(back);
        const wall = info.ledges[back].wall;
        const o = fresh ? 1.05 : 0.75;
        const off = wall === 'L' ? [o, 0] : wall === 'R' ? [-o, 0] : [0, o + 0.15];
        E.teleport(c.x + off[0], c.z + off[1], wall === 'L' ? PI / 2 : wall === 'R' ? -PI / 2 : 0, fresh ? -0.1 : -0.25);
      }
    },
    began() {
      if (!s.didRest && !s.said) {
        s.said = true;
        E.say(TX.chamber.pendulum, 9);
      }
    },

    update(dt) {
      s.t += dt;
      u.t.value = s.t;
      mist.update(s.t);
      // the pendulum; held, it stays at the end of its swing
      const slow = 1 - 0.7 * rest.amt;
      if (s.held <= 0) s.phase += (dt * slow * 2 * PI) / PERIOD;
      s.swing = SWING * Math.sin(s.phase);
      pend.rotation.x = s.swing;
      pend.rotation.z = SWING * 0.12 * Math.sin(s.phase * 0.5 + 1);
      jewel.rotation.y = (J.turn * PI) / 180 + 0.5 * Math.sin(s.t * 0.11);
      jewel.getWorldPosition(jw);
      u.jewel.value.copy(jw);
      // a soft knock at each end of the swing
      const end = Math.floor(s.phase / PI + 0.5);
      if (end !== s.tick) {
        s.tick = end;
        if (state.started && dt > 0) E.audio?.tick(0.16);
      }

      // world 0, the Rest Point: you held it at the end of its swing, and for an instant it was everywhere
      if (s.held > 0) {
        s.held -= dt;
        const k = 1 - Math.max(0, s.held) / s.heldFor;
        u.burst.value = Math.sin(Math.min(1, k * 1.15) * PI) ** 1.5;
        u.restC.value.copy(jw);
        u.restR.value = 2 + 40 * ease(k);
        u.restPhase.value = s.t * 2.2;
        if (s.held <= 0) {
          u.burst.value = 0;
          if (s.crowning) {
            s.crowning = false;
            E.save.set('crown', true);
            E.sfx?.finish?.();
            E.say(TX.chamber.you, 9);
          } else if (!s.didRest) {
            s.didRest = true;
            E.save.set('rest', true);
            E.note(TX.chamber.note).then(() => E.say(TX.chamber.you, 8));
          }
        }
      } else {
        u.burst.value = 0;
        u.restC.value.set(rest.c.x, 1.25, rest.c.y);
        u.restR.value = rest.r;
        u.restPhase.value = (state.t - rest.since) * 0.9;
      }
      u.restAmt.value = rest.amt;
      u.you.value.set(player.pos.x, player.pos.y + 1.2, player.pos.z);
      // (the jewel keeps a little more light for every place you have finished)
      u.jewelGlow.value = 1 + 0.07 * ORDER.filter((k) => E.save.get(k)).length + 2.5 * u.burst.value + 0.6 * rest.amt;
      shellMat.emissiveIntensity = 0.3 + 0.9 * u.burst.value + 0.12 * rest.amt;
      // before the first expansion all but the jewel is in the dark; after it, day comes into the room
      if (!s.wakeHeld) s.wake += ((s.didRest ? 1 : 0) - s.wake) * (1 - Math.exp(-dt * 0.45));
      u.lightK.value = 1.15 * (0.16 + 0.84 * s.wake);
      u.sky.value = (E.save.get('joke') ? 2.1 : 1.25) * (0.1 + 0.9 * s.wake);
      u.jewelGlow.value *= 1 + 1.1 * (1 - s.wake);

      // the pieces: a pool of light over each one that can be entered; at rest they answer more brightly
      for (const p of pieces) {
        const on = here(p.name) ? 1 : 0;
        // (in the first expansion every piece answers at once: all the worlds are there about you)
        const pulse = on * (s.wake * (1 + rest.amt * (0.8 + 0.5 * Math.sin(s.t * 2.2 + p.at.z))) + 2.2 * u.burst.value);
        u.pool[p.name].value += (pulse - u.pool[p.name].value) * (1 - Math.exp(-dt * 2));
        p.group.visible = !!on;
      }
      // the emblems: gold for what is done, a slow breath for what is next
      const nextUp = s.didRest ? ORDER.find((k) => !E.save.get(k) && E.worlds[k]) : null;
      const all = ORDER.every((k) => E.save.get(k));
      for (const [k, e] of Object.entries(emblems)) {
        const done = !!E.save.get(k);
        if (!done) e.run.value = 0;
        else if (e.run.value < 1.1 && s.t > 1.1) {
          if (!e.run.value) E.sfx?.gilt?.();
          e.run.value = Math.min(1.1, e.run.value + dt / 3.4);
        }
        // (with all nine done, a light goes round the room from each to the next, in the order of the places; and when
        // you catch the jewel for the last time they answer one after another, and stay lit until it swings on)
        const since = s.crowning ? s.heldFor - s.held : -1;
        const answer = since < 0 ? 0 : 1.7 * Math.max(0, Math.min(1, (since - 0.4 - 0.36 * ORDER.indexOf(k)) / 0.16)) * Math.max(0, Math.min(1, (s.heldFor - 0.3 - since) / 1.8));
        const turn = all ? (((s.t * 0.13 - ORDER.indexOf(k) / ORDER.length) % 1) + 1) % 1 : 0;
        const want = s.crowning ? answer : k === nextUp ? 0.5 + 0.5 * Math.sin(s.t * 1.7) : all ? Math.exp(-(((turn - 0.12) / 0.07) ** 2)) : 0;
        e.next.value += (want - e.next.value) * (1 - Math.exp(-dt * (s.crowning ? 14 : all ? 6 : 3)));
      }
      // the watch on its stand. Once you have been through its world it does what the watch there does: look at it
      // quietly and its second hand hovers; look away, or start, and it runs to catch up
      {
        const at = pieces.find((p) => p.name === 'watch').at;
        tmp.set(at.x, at.y + 0.15, at.z).sub(E.camera.position);
        E.camera.getWorldDirection(fwd);
        const quiet = E.save.get('block') && tmp.length() < 2.4 && tmp.normalize().dot(fwd) > 0.9 && player.lookRate < 0.25 && player.moved < 0.3;
        s.hover = quiet ? (s.hover ?? 0) + dt : 0;
        s.wt = s.hover > 1.2 ? s.wt : Math.min(s.t, s.wt + dt * (s.t - s.wt > 0.3 ? 9 : 1.02));
      }
      watchU.sec.value = (Math.floor(s.wt) % 60) / 60;
      if (nodeOf.watch_hand_s) nodeOf.watch_hand_s.rotation.z = -watchU.sec.value * 2 * PI;
      if (nodeOf.cup__coffee__coffee) nodeOf.cup__coffee__coffee.visible = cupU.full.value > 0.5;

      // what is within reach
      E.camera.getWorldDirection(fwd);
      s.near = null;
      tmp.copy(jw).sub(E.camera.position);
      if (tmp.length() < 1.5 && tmp.normalize().dot(fwd) > 0.8 && s.held <= 0) s.near = { jewel: true };
      for (const p of pieces) {
        if (!here(p.name)) continue;
        tmp.copy(p.at).sub(E.camera.position);
        if (tmp.length() < 1.9 && tmp.normalize().dot(fwd) > 0.72) s.near = p;
      }
      // the book: lit once it holds a page
      const pages = pagesNow().length;
      u.pool.book.value += ((pages ? s.wake * (1 + rest.amt * 0.8) : 0.15 * s.wake) - u.pool.book.value) * (1 - Math.exp(-dt * 2));
      tmp.copy(book.at).sub(E.camera.position);
      if (pages && !book.reading && tmp.length() < 1.9 && tmp.normalize().dot(fwd) > 0.72) s.near = book;

      E.audio?.set({ air: 0.5, airHz: 210, drone: 0.25 + 0.5 * u.burst.value, droneHz: 48.99, rest: rest.amt });
    },

    reach() {
      if (!s.near) return '';
      if (s.near.book) return 'read';
      if (s.near.jewel) return Math.abs(Math.sin(s.phase)) > 0.9 ? 'hold' : { w: 'wait for the end of its swing', wait: true };
      return `enter ${TX.guide[s.near.world].name}`;
    },
    act() {
      if (!s.near) return;
      if (s.near.jewel) {
        if (Math.abs(Math.sin(s.phase)) <= 0.9) return;
        // (the last thing there is to do is the first thing you did: with all nine places done you catch the jewel once
        // more, and this time the whole room answers. See goals.js, 'last')
        s.crowning = ORDER.every((k) => E.save.get(k)) && !E.save.get('crown');
        s.held = s.heldFor = s.crowning ? 7.5 : 4.2;
        E.audio?.bell(196, 0.9);
        if (s.crowning) E.sfx?.crown?.();
        else E.say(TX.chamber.spreads, 8);
        return;
      }
      if (s.near.book) {
        // page after page: each click turns to the next
        const pages = pagesNow();
        book.reading = true;
        (async () => {
          for (const pg of pages) await E.note(pg);
          book.reading = false;
        })();
        return;
      }
      E.enter(s.near.world, { out: 1.8 });
    },

    confine(p) {
      p.x = Math.max(-W / 2 + 0.48, Math.min(W / 2 - 0.48, p.x));
      p.z = Math.max(-Y1 + 0.55, Math.min(-Y0 - 0.4, p.z));
      // not through the jewel
      const dx = p.x - jw.x;
      const dz = p.z - jw.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.5 && d > 0) {
        p.x = jw.x + (dx / d) * 0.5;
        p.z = jw.z + (dz / d) * 0.5;
      }
    },

    // sharp on the jewel if you look at it; else on the wall or floor you look at
    focus(eye, f) {
      tmp.copy(jw).sub(eye);
      const along = tmp.dot(f);
      const off = Math.sqrt(Math.max(0, tmp.lengthSq() - along * along));
      if (along > 0 && off < 0.45) return along;
      let t = 60;
      if (f.x > 1e-4) t = Math.min(t, (W / 2 - eye.x) / f.x);
      if (f.x < -1e-4) t = Math.min(t, (-W / 2 - eye.x) / f.x);
      if (f.z < -1e-4) t = Math.min(t, (-Y1 - eye.z) / f.z);
      if (f.z > 1e-4) t = Math.min(t, (-Y0 - eye.z) / f.z);
      if (f.y < -1e-4) t = Math.min(t, -eye.y / f.y);
      if (f.y > 1e-4) t = Math.min(t, (H - eye.y) / f.y);
      return Math.max(0.4, t);
    },
    status: () => `swing ${s.swing.toFixed(3)} held ${s.held.toFixed(1)} near ${s.near ? s.near.name || 'jewel' : '-'}`,
    /** For stills: the pendulum at a place in its swing (-1..1), and the first expansion at k (0..1). */
    pose: (swing = 0, burst = 0, wake = 1) => {
      for (const p of pieces) u.pool[p.name].value = here(p.name) ? wake : 0;
      for (const [k, e] of Object.entries(emblems)) e.run.value = E.save.get(k) ? 1.1 : 0;
      u.pool.book.value = wake;
      s.wake = wake;
      s.wakeHeld = true;
      s.phase = Math.asin(Math.max(-1, Math.min(1, swing)));
      s.heldFor = 4.2;
      s.held = burst > 0 ? 4.2 * (1 - burst) : 0;
    },
  };
  // (the beach is the far side of the watch's world: you come back to the watch)
  const PIECES_BACK = { ...Object.fromEntries(Object.entries(PIECES).map(([piece, w]) => [w, piece])), beach: 'watch', ladder2: 'ladder', ladder3: 'ladder', ladder4: 'ladder', ladder5: 'ladder' };

  world.views = [
    // the framing of reference 06 and of the Cycles target (Blender camera at -0.50, -1.12, 1.50; 46 mm)
    { name: '1-jewel', at: [-0.5, 1.12, -0.027, -0.04], y: 1.5 - 1.68, fov: 42.7, prep: () => world.pose(0) },
    { name: '2-arrive', at: [0.35, 3.2, 0.12, 0.02], prep: () => world.pose(0.6) },
    { name: '3-from-the-far-end', at: [0.5, -7.4, PI - 0.16, 0.12], prep: () => world.pose(-0.5) },
    { name: '4-plate', at: [0.78, 0.86, -PI / 2 + 0.06, -0.6], prep: () => world.pose(0) },
    { name: '5-up', at: [0.2, 2.2, 0.25, 1.05], prep: () => world.pose(0.3) },
    { name: '6-rest', at: [0.4, 2.4, 0.2, -0.12], prep: () => world.pose(0), after: () => window.__g.restNow(7) },
    { name: '7-before-dawn', at: [0.35, 3.2, 0.12, 0.02], prep: () => world.pose(0.6, 0, 0) },
    { name: '8-book', at: [-0.72, 2.0, PI / 2, -0.55], prep: () => world.pose(0) },
  ];
  return world;
}
