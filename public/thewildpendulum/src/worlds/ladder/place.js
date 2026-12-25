/*
 * World 6, The Ladder: the place its lives share. One wide dry valley under a clear sky (the plain and sky of the
 * owner's reference 08, which the beach also has), with ranges of hills along both sides.
 *
 * Here the sky turns. The sun's way over it is the real one for a place at 38 degrees north: it rises in the
 * east (+x), stands in the south (+z) at noon, sets in the west, and rides higher in summer than in winter. The
 * stars wheel about the pole in the north. Both are worked out in the shader, so time can run as fast as a life
 * needs it to: `trail` draws each star as the arc it has turned through, and at a full turn the night sky is
 * rings of fine gold about the pole.
 *
 * The colours of each hour are a short table (KEYS), from night through dusk and the gold hour to the day of
 * reference 08. The ground is the beach's picture of a stone field (lit in Blender from one side): it is turned
 * so that its light comes from where a stage's sun stands, and dimmed and coloured by the hour.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, float, positionWorld, normalWorld, cameraPosition, max, min, mix, smoothstep, exp, pow, dot, length,
  normalize, fract, abs, atan, asin, floor, cos, sin, step, texture, fwidth, hash, mx_noise_float, mx_noise_vec3, Fn, If,
} from 'three/tsl';
import { C, COL, PI } from '../../lib/look.js';
import { clouds, mistPicture, mistOf } from '../../lib/air.js';

const TAU = 2 * PI;
const DEG = PI / 180;
const LAT = 38 * DEG;
// the sky's own directions here: the pole, the point of the sky's equator due south, and the west
const POLE = new THREE.Vector3(0, Math.sin(LAT), -Math.cos(LAT));
const MERID = new THREE.Vector3(0, Math.cos(LAT), Math.sin(LAT));
const WEST = new THREE.Vector3(-1, 0, 0);
/** The ground picture is lit from this side (blender/build_beach_ground.py), as an angle in the x-z plane. */
const PIC_LIGHT = Math.atan2(0.9, 0.36);
const TILE = 8;

/** The colours of the hours, by how high the sun stands (the sine of its height). */
const KEYS = [
  { e: -0.3, zen: '#020609', mid: '#04101A', low: '#07141A', haze: '#091418', warm: '#000000', sun: '#000000', gl: [0.05, 0.078, 0.1], r: ['#08141A', '#060E13', '#040A0E'], stars: 1 },
  { e: -0.1, zen: '#061722', mid: '#0E2C3B', low: '#2B4450', haze: '#4A4A4C', warm: '#7A3A1C', sun: '#000000', gl: [0.115, 0.14, 0.175], r: ['#1B2932', '#111C23', '#0A1217'], stars: 0.55 },
  { e: -0.02, zen: '#0C3346', mid: '#2B5F72', low: '#8C7F70', haze: '#C98E5C', warm: '#E8873E', sun: '#FF8A3C', gl: [0.3, 0.26, 0.26], r: ['#5C5A5E', '#34373E', '#1C2026'], stars: 0.08 },
  { e: 0.09, zen: '#145A72', mid: '#5C93A0', low: '#C8B18C', haze: '#EFC388', warm: '#FFC074', sun: '#FFD49A', gl: [0.98, 0.8, 0.6], r: ['#A9987F', '#7C6D5E', '#55483B'], stars: 0 },
  { e: 0.3, zen: '#0F6079', mid: '#4C8EA1', low: '#8DACAA', haze: '#C6C0A2', warm: '#000000', sun: '#FFE2B4', gl: [1, 1, 1], r: ['#93A8A6', '#7C8E88', '#6B6B5A'], stars: 0 },
];
for (const k of KEYS) {
  for (const n of ['zen', 'mid', 'low', 'haze', 'warm', 'sun']) k[n] = new THREE.Color(k[n]);
  k.gl = new THREE.Color().setRGB(...k.gl);
  k.r = k.r.map((h) => new THREE.Color(h));
}

export async function makePlace(E) {
  const u = {
    sun: uniform(new THREE.Vector3(0, 1, 0)),
    zen: uniform(new THREE.Color()), mid: uniform(new THREE.Color()), low: uniform(new THREE.Color()), haze: uniform(new THREE.Color()),
    warm: uniform(new THREE.Color()), sunCol: uniform(new THREE.Color()), gl: uniform(new THREE.Color()),
    r0: uniform(new THREE.Color()), r1: uniform(new THREE.Color()), r2: uniform(new THREE.Color()),
    stars: uniform(0), // how much of the stars shows
    spin: uniform(0), // how far the sky has turned (radians)
    trail: uniform(0), // the arc each star is drawn through (radians)
    starR: uniform(0.0016), // a star's size (radians)
    starGold: uniform(0), // 0: white stars; 1: the gold of the game's line
    soft: uniform(0), // 0: you see sharply; 1: you barely see
    gain: uniform(1), // the whole place brighter or dimmer (a life that sees little)
    grey: uniform(0), // 0: colour; 1: none (a dog's dusk)
    picTurn: uniform(0), // the ground picture turned, so that its light comes from the sun's side
    sunBand: uniform(0), // time runs so fast that the sun is a band of light along its day's way (0..1)
    decl: uniform(0), // how far north of the sky's equator the sun rides this season (radians)
    t: uniform(0),
  };
  const clock = { h: 0.5, yr: 0.25, day: 0, e: 1 };
  const sunV = new THREE.Vector3();
  const tmpC = new THREE.Color();

  const groundPic = await new THREE.TextureLoader().loadAsync('assets/beach/ground.jpg');
  groundPic.wrapS = groundPic.wrapT = THREE.RepeatWrapping;
  groundPic.colorSpace = THREE.SRGBColorSpace;
  groundPic.anisotropy = 16;
  const n2 = (v) => mx_noise_float(v).mul(0.5).add(0.5);

  /** Where the sun stands at hour h (0..1, 0.5 is noon) of a day in the year yr (0..1, 0.25 is midsummer). */
  const sunAt = (h, yr, out = new THREE.Vector3()) => {
    const H = TAU * (h - 0.5);
    const dl = 23.4 * DEG * Math.sin(TAU * yr);
    return out.copy(MERID).multiplyScalar(Math.cos(H)).addScaledVector(WEST, Math.sin(H)).multiplyScalar(Math.cos(dl)).addScaledVector(POLE, Math.sin(dl));
  };
  const lerpKey = (e, f) => {
    let i = 0;
    while (i < KEYS.length - 2 && e > KEYS[i + 1].e) i++;
    const a = KEYS[i];
    const b = KEYS[i + 1];
    f(a, b, Math.max(0, Math.min(1, (e - a.e) / (b.e - a.e))));
  };
  /**
   * Sets the hour. h: 0..1 of the day; yr: 0..1 of the year; day: whole days gone by (the stars turn with it).
   * `blur`: time runs so fast that day and night are seen at once (0..1): the hour's colours give way to their
   * average over the day, and the stars stay.
   */
  const setClock = (h, yr = clock.yr, day = clock.day, blur = 0) => {
    clock.h = h;
    clock.yr = yr;
    clock.day = day;
    sunAt(h, yr, sunV);
    clock.e = sunV.y;
    u.sun.value.copy(sunV);
    u.decl.value = 23.4 * DEG * Math.sin(TAU * yr);
    u.spin.value = (TAU * (day + h + yr)) % TAU;
    lerpKey(sunV.y, (a, b, k) => {
      for (const n of ['zen', 'mid', 'low', 'haze', 'warm', 'gl']) u[n].value.lerpColors(a[n], b[n], k);
      u.sunCol.value.lerpColors(a.sun, b.sun, k);
      u.r0.value.lerpColors(a.r[0], b.r[0], k);
      u.r1.value.lerpColors(a.r[1], b.r[1], k);
      u.r2.value.lerpColors(a.r[2], b.r[2], k);
      u.stars.value = a.stars + (b.stars - a.stars) * k;
    });
    if (blur > 0) {
      // a whole day at a glance: dusk's colours, a little lifted, and the stars through them
      const d = KEYS[1];
      const g = KEYS[2];
      for (const n of ['zen', 'mid', 'low', 'haze', 'gl']) u[n].value.lerp(tmpC.lerpColors(d[n], g[n], n === 'haze' || n === 'low' ? 0.3 : 0.08), blur);
      u.warm.value.lerp(tmpC.copy(g.warm).multiplyScalar(0.2), blur);
      u.r0.value.lerp(d.r[0], blur);
      u.r1.value.lerp(d.r[1], blur);
      u.r2.value.lerp(d.r[2], blur);
      u.stars.value += (0.9 - u.stars.value) * blur;
      u.sunCol.value.multiplyScalar(1 - blur); // (the sun itself is then the band of light: sunBand)
    }
  };
  /** Turns the ground picture so that its light comes from the side the sun is on now (its shadows do not move). */
  const turnGroundToSun = () => (u.picTurn.value = Math.atan2(sunV.z, sunV.x) - PIC_LIGHT);

  /* ───────── the sky ───────── */
  const vP = vec3(POLE.x, POLE.y, POLE.z);
  const vM = vec3(MERID.x, MERID.y, MERID.z);
  const vW = vec3(WEST.x, WEST.y, WEST.z);
  const DV = 0.0125; // the stars are kept in bands this high (radians), five to a band
  const PER = 5;
  /** The light of the stars the way d (and of the arcs they have turned through). */
  const starsAt = (d) => {
    const dec = asin(dot(d, vP).clamp(-1, 1));
    const ha = atan(dot(d, vW), dot(d, vM)).sub(u.spin);
    const band = floor(dec.div(DV));
    const cosd = cos(band.add(0.5).mul(DV)).max(0.04);
    let light = float(0);
    for (let k = 0; k < PER; k++) {
      const id = band.add(200).mul(PER).add(k);
      const ra0 = hash(id).mul(TAU);
      const dec0 = band.add(hash(id.add(5000)).mul(0.7).add(0.15)).mul(DV);
      const m = hash(id.add(10000));
      // (near the pole a band is a small circle: fewer of its stars are kept, so the sky is evenly sown)
      const kept = step(hash(id.add(15000)), cosd.mul(1.1));
      // how far behind the star's head this point is, along its turn
      const x = fract(ra0.sub(ha).div(TAU)).mul(TAU);
      const along = max(float(0), min(x.sub(u.trail), float(TAU).sub(x))).mul(cosd);
      const across = dec.sub(dec0);
      const r2 = along.mul(along).add(across.mul(across)).div(u.starR.mul(u.starR));
      const tail = mix(float(1), float(0.45), smoothstep(0, 1, x.div(u.trail.max(1e-4)))).mul(step(x, u.trail)).add(step(u.trail, x));
      light = light.add(exp(r2.negate()).mul(pow(m, 6).mul(1.5).add(0.07)).mul(tail).mul(kept));
    }
    return light;
  };
  /**
   * The Milky Way: a band of far stars and dust, tied to the stars and turning with them. It goes as the stars begin
   * to draw their arcs (a night at a glance has no single place for it).
   */
  const GAL = new THREE.Vector3(0.62, 0.42, 0.46).normalize(); // its pole, among the stars
  const milky = Fn(([d]) => {
    const out = vec3(0).toVar();
    const flat = vec2(dot(d, vM), dot(d, vW));
    const cs = cos(u.spin), sn = sin(u.spin);
    const e = vec3(flat.x.mul(cs).add(flat.y.mul(sn)), flat.y.mul(cs).sub(flat.x.mul(sn)), dot(d, vP)).toVar();
    const lat0 = dot(e, vec3(GAL.x, GAL.y, GAL.z)).toVar();
    // (layers of noise, and dear: none of them is worked out by day, under the horizon, or away from the band)
    If(u.stars.greaterThan(0.35).and(u.trail.lessThan(0.35)).and(d.y.greaterThan(0.02)).and(abs(lat0).lessThan(0.6)), () => {
      const broad = mx_noise_vec3(e.mul(3.4)).toVar(); // (three at the price of two: its clouds, its lanes, and how it wanders)
      const lat = lat0.add(broad.z.mul(0.05)).toVar();
      const cloud = broad.x.mul(0.5).add(mx_noise_float(e.mul(9.5)).mul(0.36)).mul(0.5).add(0.5).toVar();
      const wide = exp(lat.mul(lat).mul(-13)), core = exp(lat.mul(lat).mul(-70)).toVar();
      // (dark lanes of dust lie along its middle, broken and thin)
      const lane = smoothstep(0.5, 0.72, broad.y.mul(0.5).add(0.5).add(core.mul(0.1))).mul(core);
      // the far stars themselves, too many and too faint to be told apart: a fine dust, brighter toward the middle
      const dust = pow(mx_noise_float(e.mul(310)).mul(0.5).add(0.5), 5).mul(5).mul(float(1).sub(u.soft.mul(0.6)).max(0));
      const col = mix(C('#6E93AC'), C('#E6D6B8'), core.mul(0.7).add(cloud.sub(0.5).mul(0.6)).clamp(0, 1));
      out.assign(col.mul(wide.mul(0.13).add(core.mul(0.24))).mul(cloud.mul(cloud).mul(1.5).add(0.4)).mul(dust.mul(0.55).add(0.62)).mul(float(1).sub(lane.mul(0.6))).mul(smoothstep(0.35, 0.02, u.trail)).mul(smoothstep(0.6, 0.46, abs(lat0))));
    });
    return out;
  });
  /** The sky the way d: its colours by height, the warm side at dusk, the sun, the stars, and the ranges. */
  const skyAt = (d, { ranges = true } = {}) => {
    const up = d.y.max(0);
    let col = mix(mix(u.low, u.mid, smoothstep(0.06, 0.3, up)), u.zen, smoothstep(0.22, 0.8, up));
    col = mix(u.haze, col, smoothstep(0.0, 0.13, up));
    // dusk and dawn: warm along the horizon on the sun's side
    const flat = normalize(d.xz.add(vec2(1e-5, 0)));
    const sunFlat = normalize(u.sun.xz.add(vec2(1e-5, 0)));
    const toSun = dot(flat, sunFlat).mul(0.5).add(0.5);
    col = col.add(u.warm.mul(exp(up.mul(-7))).mul(pow(toSun, 2.2)).mul(0.9));
    // the sun and the brightness about it (softer and wider for a life that barely sees)
    const s = max(dot(d, u.sun), 0);
    const sharp = float(1).sub(u.soft);
    const about = pow(s, 4).mul(0.2).add(pow(s, 40).mul(0.4)).add(pow(s, 500).mul(1.4).mul(sharp)).add(pow(s, 9000).mul(26).mul(sharp)).add(pow(s, 12).mul(0.9).mul(u.soft));
    col = col.add(u.sunCol.mul(about));
    // years at a glance: the sun is a band of light along the way it goes, higher in summer, lower in winter
    const off = asin(dot(d, vP).clamp(-1, 1)).sub(u.decl);
    col = col.add(C('#FFD9A0').mul(exp(off.mul(off).mul(-520)).mul(0.5).add(exp(off.mul(off).mul(-40)).mul(0.16))).mul(u.sunBand).mul(smoothstep(-0.02, 0.2, d.y)));
    // cloud (lib/air.js; the owner asked for this kind of air in every world, 2026-11-28): banked along the horizon and
    // thinner overhead, in the hour's own colours: pale by day, warm on the sun's side at dusk and dawn, dark at night
    const cl = clouds(normalize(vec3(d.x, up, d.z)), u.t, u.sun, { scale: 3.0, bend: 0.5, low: 0.0, high: 0.62 });
    const body = cl.cloud.mul(smoothstep(0.02, 0.1, up)).mul(float(1).sub(smoothstep(0.12, 0.7, up)).mul(0.8).add(0.2)).mul(float(1).sub(u.soft.mul(0.6)));
    const cloudCol = mix(mix(u.zen, u.mid, 0.6).mul(0.8).add(u.haze.mul(0.12)), u.haze.mul(1.08).add(u.warm.mul(pow(toSun, 2)).mul(0.7)), cl.lit.mul(0.8).add(0.2));
    col = mix(col, cloudCol, body.mul(0.72));
    // the stars (hidden where the cloud is)
    const st = starsAt(d).mul(u.stars).mul(smoothstep(0.0, 0.1, up)).mul(float(1).sub(u.soft.mul(0.85))).mul(float(1).sub(body.mul(0.9)));
    col = col.add(mix(vec3(0.82, 0.9, 1.0), COL.glow, u.starGold).mul(st));
    col = col.add(milky(d).mul(smoothstep(0.35, 1.0, u.stars)).mul(smoothstep(0.02, 0.3, up)).mul(float(1).sub(u.soft.mul(0.5))).mul(float(1).sub(body.mul(0.9))));
    // (a life that sees little colour sees little in the sky too)
    const washed = (c) => mix(c, vec3(0.9, 0.98, 1.08).mul(dot(c, vec3(0.3, 0.55, 0.15))), u.grey.mul(0.8));
    if (!ranges) return washed(col).mul(u.gain);
    // the ranges along both sides of the valley, three deep: paler the farther
    const side = pow(abs(flat.x), 1.3).mul(0.85).add(0.15);
    const aa = fwidth(d.y).mul(1.2).add(u.soft.mul(0.03));
    const ridge = (base, amp, f, seed) => float(base).add(n2(flat.mul(f).add(seed)).mul(0.62).add(n2(flat.mul(f * 2.7).add(seed + 5)).mul(0.26)).add(n2(flat.mul(f * 6.1).add(seed + 9)).mul(0.12)).mul(amp)).mul(side);
    const h0 = ridge(0.016, 0.085, 2.2, 3.1);
    const h1 = ridge(0.004, 0.125, 3.6, 17.4);
    const h2 = ridge(-0.05, 0.24, 5.5, 41.0);
    // (and their feet stand in the haze of the plain: no hard line where they meet it)
    const foot = smoothstep(0.024, 0.0, up).mul(0.86);
    const mist = (c, k) => mix(c, u.haze, max(float(k).mul(smoothstep(0.1, 0.0, up)), foot));
    col = mix(col, mist(u.r0, 0.5), smoothstep(h0.add(aa), h0.sub(aa), d.y));
    col = mix(col, mist(u.r1, 0.3), smoothstep(h1.add(aa), h1.sub(aa), d.y));
    col = mix(col, mist(u.r2, 0.12), smoothstep(h2.add(aa), h2.sub(aa), d.y));
    return washed(col).mul(u.gain);
  };

  /* ───────── the ground ───────── */
  const turned = (q) => {
    const c = cos(u.picTurn);
    const s = sin(u.picTurn);
    return vec2(q.x.mul(c).add(q.y.mul(s)), q.y.mul(c).sub(q.x.mul(s)));
  };
  /** The plain at a point, in the hour's light. A life that barely sees gets it soft: brightness without stones. */
  const plainAt = (p) => {
    const q = turned(p.xz);
    const uv = vec2(q.x, q.y.negate()).div(TILE);
    const bias = u.soft.mul(7);
    let pic = texture(groundPic, uv).bias(bias).rgb;
    const other = texture(groundPic, uv.mul(0.71).add(vec2(0.37, 0.61))).bias(bias).rgb;
    const paler = dot(other.sub(pic), vec3(0.3, 0.55, 0.15)).mul(0.4);
    pic = mix(pic, other, smoothstep(0.44, 0.56, n2(p.xz.mul(0.055).add(11)).add(paler)));
    const broad = n2(p.xz.mul(0.011)).mul(0.6).add(n2(p.xz.mul(0.09)).mul(0.4));
    const lit = pic.mul(broad.mul(0.5).add(1.05)).mul(u.gl);
    const g = dot(lit, vec3(0.3, 0.55, 0.15));
    return mix(lit, vec3(g, g, g).mul(vec3(0.86, 0.97, 1.1)), u.grey);
  };
  const hazed = (col, far) => mix(col, u.haze, float(1).sub(exp(far.mul(-0.0022)))).mul(u.gain);
  /**
   * Lays the plain into a scene. `over(lit, p)` may draw on it (rings, glows, lines) before the distance's haze.
   */
  const addGround = (scene, over = null) => {
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const p = positionWorld;
    const lit = plainAt(p);
    m.colorNode = hazed(over ? over(lit, p) : lit, length(p.sub(cameraPosition)));
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(12000, 12000), m);
    mesh.rotation.x = -PI / 2;
    scene.add(mesh);
    return mesh;
  };

  /* ───────── boulders ───────── */
  // one shape, worn and chiselled: a ball pushed about by slow noise, then cut by a few flat planes
  const rockGeo = (seed, flatness = 0.5) => {
    const g = new THREE.IcosahedronGeometry(1, 5);
    const pos = g.attributes.position;
    let sd = seed * 9301 + 49297;
    const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const planes = [];
    for (let i = 0; i < 9; i++) {
      const n = new THREE.Vector3(rnd() * 2 - 1, (rnd() * 2 - 1) * 0.8, rnd() * 2 - 1).normalize();
      planes.push([n, 0.62 + rnd() * 0.3 * (1 - flatness) + 0.08]);
    }
    const v = new THREE.Vector3();
    const lump = (x, y, z) => Math.sin(x * 2.1 + seed) * Math.sin(y * 1.7 + seed * 1.3) * Math.sin(z * 2.4 + seed * 0.7);
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      v.multiplyScalar(1 + 0.16 * lump(v.x, v.y, v.z) + 0.05 * lump(v.x * 3.1, v.y * 2.9, v.z * 3.3));
      for (const [n, dist] of planes) {
        const over = v.dot(n) - dist;
        if (over > 0) v.addScaledVector(n, -over * 0.92);
      }
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
  };
  const rockMat = (() => {
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const p = positionWorld;
    // the skin is rough: its facing is pushed about a little, in broad dents and fine pits
    const N = normalize(normalWorld.add(mx_noise_vec3(p.mul(1.7)).mul(0.22)).add(mx_noise_vec3(p.mul(9)).mul(0.16)).add(mx_noise_vec3(p.mul(31)).mul(0.08)));
    // stone: the ground's own browns and greys, in broad stains and fine grain
    const stain = n2(p.mul(0.55)).mul(0.6).add(n2(p.mul(2.3)).mul(0.4));
    const grain = n2(p.mul(19)).mul(0.6).add(n2(p.mul(47)).mul(0.4));
    const base = mix(C('#5E4A36'), C('#8A7861'), stain).mul(grain.mul(0.35).add(0.8));
    const sunL = max(dot(N, u.sun), 0);
    const skyL = N.y.mul(0.5).add(0.5);
    // lit by the sun's side, the sky above, and the ground's own light from below; darker where it meets the ground
    const light = u.gl.mul(smoothstep(0.0, 0.55, sunL).mul(1.5)).add(u.mid.mul(skyL).mul(0.5)).add(u.zen.mul(skyL).mul(0.25)).add(u.gl.mul(C('#6E5033')).mul(float(1).sub(skyL)).mul(0.45));
    const foot = smoothstep(-0.05, 0.9, p.y);
    const lit = base.mul(light).mul(foot.mul(0.6).add(0.4));
    const g = dot(lit, vec3(0.3, 0.55, 0.15));
    m.colorNode = hazed(mix(lit, vec3(g, g, g).mul(vec3(0.86, 0.97, 1.1)), u.grey), length(p.sub(cameraPosition)));
    return m;
  })();
  const ROCKS = [
    // [x, z, size, squash, seed]: the first is the one you are
    [0, 0, 1.5, 0.72, 3],
    [-7.5, -4.5, 2.6, 0.8, 11], [9, 6, 0.9, 0.7, 5], [-3.2, 8.5, 0.6, 0.65, 8], [14, -12, 3.4, 0.85, 21], [-19, 5, 1.9, 0.75, 14],
    [26, 18, 4.6, 0.9, 31], [-34, -22, 5.5, 0.95, 44], [5, -27, 2.2, 0.8, 9], [-12, 31, 3.1, 0.82, 17], [48, -6, 2.4, 0.7, 26], [-55, 14, 6.5, 1.0, 52],
  ];
  const geos = new Map();
  /** Stands the boulders into a scene (leave out the first for a life lived from inside it). */
  const addRocks = (scene, { own = true } = {}) => {
    ROCKS.forEach(([x, z, size, squash, seed], i) => {
      if (i === 0 && !own) return;
      if (!geos.has(seed)) geos.set(seed, rockGeo(seed));
      const mesh = new THREE.Mesh(geos.get(seed), rockMat);
      mesh.position.set(x, size * squash * 0.42, z);
      mesh.scale.set(size, size * squash, size * (0.8 + ((seed * 7) % 5) * 0.08));
      mesh.rotation.y = seed * 1.7;
      scene.add(mesh);
    });
  };
  /** The dark the boulders lay on the ground: under each, and drawn out away from the sun. */
  const rockShade = (p) => {
    let s = float(1);
    for (const [x, z, size] of ROCKS) {
      const rel = p.xz.sub(vec2(x, z));
      const away = normalize(u.sun.xz.add(vec2(1e-5, 0))).negate();
      const len = float(size).mul(float(1.1).div(u.sun.y.max(0.06))).min(size * 9);
      const al = dot(rel, away);
      const ac = length(rel.sub(away.mul(al)));
      const under = smoothstep(size * 1.25, size * 0.5, length(rel));
      const cast = smoothstep(size * 0.95, size * 0.45, ac).mul(smoothstep(-size * 0.5, 0, al)).mul(smoothstep(len, len.mul(0.55), al)).mul(smoothstep(-0.02, 0.06, u.sun.y));
      s = s.mul(float(1).sub(max(under.mul(0.55), cast.mul(0.62))));
    }
    return s;
  };

  /**
   * Mist lying in the valley, in the hour's own light (lib/air.js). Each life's scene gets its own; call its
   * update(t) every frame. `own`: another mist altogether (the sea at the top has its own).
   */
  const mistPic = await mistPicture();
  const addMist = (scene, own = null) => {
    const far = new THREE.Vector3();
    const mist = mistOf(E, mistPic, own || {
      count: 46,
      light: () => far.copy(u.sun.value).multiplyScalar(4000),
      cool: ['#8C9499', '#F4F0E6'],
      warm: ['#A39A8C', '#FFF6E6'],
      tint: u.haze.mul(0.95).add(u.warm.mul(0.25)).mul(u.gain),
      place: (i, r) => {
        const a = r(1) * 2 * PI;
        const R = 30 + r(2) * 260;
        const w = 44 + r(4) * 80;
        return { x: Math.cos(a) * R, z: Math.sin(a) * R, y: 1.2 + r(3) * 3.2, w, h: w * (0.06 + r(5) * 0.07), op: 0.1 + r(7) * 0.14, level: true, amp: 12, warm: r(6) };
      },
    });
    scene.add(mist.mesh);
    return mist;
  };
  return { u, clock, sunAt, setClock, turnGroundToSun, skyAt, starsAt, plainAt, hazed, addGround, addRocks, addMist, rockShade, ROCKS, KEYS, n2, POLE, LAT };
}
