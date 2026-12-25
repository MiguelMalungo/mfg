/*
 * World 3: The Descent. Short 4, "Where Did the Bone Go?".
 * Target pictures: the owner's reference 10 (refs/look/10-orbit-void.jpg: a vast dark sphere drawn in faint
 * scratched orbits over a pale plain, one small witness) for the emptiness inside the atom; reference 02
 * (02-sphere-ripples.jpg) for the pulse; 01 for thread; 05 for the ornament of skin; 11 for the lens you fall into.
 *
 * One unbroken fall, drawn in gold line on black once you are through the lens: the lens itself is reference 11's
 * great eye of steel, standing in a stone cloister in daylight (it turns to look at you; its dark middle is where
 * you go in). You do not move: you stand before the lens and turn up the
 * power, and the world grows round the point you look into. Every stage is a small scene of its own, hung at that
 * point and scaled by how far the power has been turned past it (PLAN.md section 5: "the camera stays where it is
 * and the world grows around it"), so nothing is cut and nothing grows too large to draw: a stage is let go once
 * it has passed you. The scale between the atom and its nucleus is the real one (sixty thousand to one): that
 * stretch is nearly all emptiness, and it is flown slowly, toward one far spark.
 *
 *   the lens -> skin, as dense carved ornament -> cells, as soft ember lanterns -> fibres, as wound gold thread
 *   -> the crystal of bone, its atoms swaying like a field of ripe wheat at night (Bentov's image) -> one atom
 *   -> emptiness -> the spark: not a ball but a pulse -> inside it, a web of fields, each beating at its own rate.
 *
 * What you do: W (or Tune) turns the power up, S down. In the web, look at a field and click to nudge it: the
 * disturbance spills into the others. Tune sets the rate of the field you look at; set all three in step with
 * the heart and the whole fall runs backward.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, vec4, float, uv, attribute, positionWorld, positionLocal, positionGeometry, normalWorld, normalWorldGeometry, cameraPosition, faceDirection,
  max, min, mix, smoothstep, exp, pow, dot, length, normalize, cross, fract, floor, abs, sin, cos, sqrt, atan, asin, step, clamp, hash,
  mx_noise_float, instanceIndex, fwidth, texture, cubeTexture, reflect, modelWorldMatrix, instancedBufferAttribute, log2, exp2, varying, dFdx, dFdy,
  Fn, velocity, positionPrevious, modelWorldMatrixInverse,
} from 'three/tsl';
import { C, COL, PI, fineLine, zeroLine, ease, clamp01, leaveLayers, faceTheEye, toHalf } from '../lib/look.js';
import { TX } from '../texts.js';
import { makeSphere } from './plain.js';
import { makeMist } from '../lib/air.js';

const D = 12; // how far before you the point you look into hangs
const K = 34; // how fast things grow as the power is turned: e^K for the whole range
/** Where along the turn of the power (0..1) each stage is at its own size. */
const AT = { lens: 0.0, skin: 0.125, cells: 0.245, fibres: 0.355, wheat: 0.455, atom: 0.55, pulse: 0.9, web: 0.972 };
const END = 0.985; // as far as the power turns: you are inside the pulse, among its fields
const sizeAt = (d, at) => Math.exp(K * (d - at));
const band = (x, a, b, c, e) => ease(clamp01((x - a) / (b - a))) * (1 - ease(clamp01((x - c) / (e - c))));

/**
 * The relief of skin as a picture, made once: plates lying edge to edge, as skin's are. Red: how far a point is
 * from the middle of its own plate; green: how near it is to the furrow between two plates (0 in the furrow);
 * blue: a number of the plate's own. The game draws its fine lines along these (rings round each plate, the
 * furrows between), so the lines stay sharp however far the power is turned. It repeats without a seam.
 * (Working the plates out afresh for every pixel of every frame cost 13 ms a frame.)
 */
function skinRelief(N = 1024, G = 20) {
  let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const px = new Float32Array(G * G), py = new Float32Array(G * G), own = new Float32Array(G * G);
  for (let k = 0; k < G * G; k++) {
    px[k] = 0.15 + rnd() * 0.7;
    py[k] = 0.15 + rnd() * 0.7;
    own[k] = rnd();
  }
  const f = new Float32Array(N * N * 4);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = (x / N) * G, v = (y / N) * G;
      const cx = Math.floor(u), cy = Math.floor(v);
      let f1 = 9, f2 = 9, id = 0;
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const k = ((cy + dy + G) % G) * G + ((cx + dx + G) % G);
          const d = Math.hypot(u - (cx + dx + px[k]), v - (cy + dy + py[k]));
          if (d < f1) {
            f2 = f1;
            f1 = d;
            id = k;
          } else if (d < f2) f2 = d;
        }
      const o = (y * N + x) * 4;
      f[o] = f1;
      f[o + 1] = f2 - f1;
      f[o + 2] = own[id];
      f[o + 3] = 1;
    }
  const t = new THREE.DataTexture(toHalf(new Uint32Array(f.buffer), new Uint16Array(N * N * 4)), N, N, THREE.RGBAFormat, THREE.HalfFloatType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/**
 * The great eye's steel, sculpted outside the game (tools/descent_eye.py writes the file): a 4-byte length, a JSON
 * header { points, triangles, lo, hi }, then positions (uint16 x 3, fractions of the box lo..hi, padded to 4 bytes),
 * which way each point faces (int16 x 4: kept fine, since a mirror shows every step of a coarser number), marks
 * (uint8 x 4: how much of the round about the point can see; whether it is on the inside of the skin) and triangles.
 */
async function loadEye(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = await res.arrayBuffer();
  const n = new Uint32Array(buf, 0, 1)[0];
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)).replace(/\0+$/, ''));
  const { points: P, triangles: T, lo, hi } = head;
  let o = 4 + n;
  const q = new Uint16Array(buf, o, P * 3);
  o += (P * 6 + 3) & ~3;
  const nq = new Int16Array(buf, o, P * 4);
  o += P * 8;
  const marks = new Uint8Array(buf.slice(o, o + P * 4));
  o += P * 4;
  const pos = new Float32Array(P * 3), nor = new Float32Array(P * 3);
  for (let i = 0; i < P; i++)
    for (let k = 0; k < 3; k++) {
      pos[i * 3 + k] = lo[k] + (q[i * 3 + k] / 65535) * (hi[k] - lo[k]);
      nor[i * 3 + k] = nq[i * 4 + k] / 32767;
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  geo.setAttribute('marks', new THREE.BufferAttribute(marks, 4, true));
  geo.setIndex(new THREE.BufferAttribute(new Uint32Array(buf.slice(o, o + T * 12)), 1));
  geo.computeBoundingSphere();
  return geo;
}

export default async function makeDescent(E) {
  const { player, rest, state, tune } = E;
  const scene = new THREE.Scene();
  const FULL = E.Q.full;
  // the great eye: its steel, and how it stands and turns (both written by tools/descent_eye.py)
  const EYE = await (await fetch('assets/descent/eye.json')).json();
  const eyeGeo = await loadEye('assets/descent/eye.bin');
  const F = new THREE.Vector3(0, 0, -D);
  const u = {
    t: uniform(0),
    d: uniform(0),
    inAtom: uniform(0), // how far inside the atom: the orbits are then all round you
    atomTurn: uniform(0),
    teal: uniform(0), // the black turns from warm to the dark grey-teal of reference 10
    plain: uniform(0), // how far above the field of atoms you are: from there it is a pale plain
    restAmt: uniform(0),
    fall: uniform(0), // how far you have come in all (for what streams past)
    cellsSize: uniform(1), // how large the stage of cells is drawn (its kernels are worked out in the world's own measure)
  };
  const n2 = (v) => mx_noise_float(v).mul(0.5).add(0.5);

  /* ───────── orbits: the scratched lines of reference 10, on any direction from a middle ───────── */
  // Rings round the line from the middle to your eye (as the picture has them: circle within circle), and a few
  // round leaning axes that cross them. Each line is a scratch: it comes and goes along its length.
  const AXES = [[0.1, 0.06, 1, 13, 0.009, 0.8], [0.4, 0.3, 0.86, 5.5, 0.007, 0.75], [-0.52, 0.5, 0.69, 3.4, 0.007, 0.9]].map(([x, y, z, n, w, k]) => ({ ax: new THREE.Vector3(x, y, z).normalize(), n, w, k }));
  const orbitLines = (dir, turn = float(0)) => {
    let sum = float(0);
    AXES.forEach(({ ax, n, w, k }, i) => {
      const side = new THREE.Vector3(0, 1, 0).cross(ax).normalize();
      const upv = ax.clone().cross(side);
      const c = dot(dir, vec3(ax.x, ax.y, ax.z)).clamp(-1, 1);
      const ang = c.acos();
      const along = atan(dot(dir, vec3(upv.x, upv.y, upv.z)), dot(dir, vec3(side.x, side.y, side.z)));
      const q = ang.mul(n).add(turn.mul(0.12 + i * 0.05)).add(i * 0.37);
      const ln = fineLine(q, w);
      const id = floor(q.add(0.5));
      const broken = smoothstep(0.4, 0.72, n2(vec2(along.mul(0.7 + i * 0.4).add(id.mul(1.7)), id.mul(3.1)))).mul(pow(hash(id.add(40 + i * 13)), 2).mul(0.9).add(0.1));
      sum = sum.add(ln.line.mul(ln.dim).mul(broken).mul(k));
    });
    return sum;
  };
  /* ───────── scratches ───────── */
  // Reference 10 is scored all over: long fine scratches, arcs of circles, small marks like chalked figures, pits.
  // They are drawn once, on a canvas, by hand as it were (some eighteen hundred strokes), and laid on the wall and
  // on the atom as a picture. It repeats without a seam.
  const scratchT = (() => {
    const N = FULL ? 2048 : 1024, k = N / 2048;
    const c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    g.fillStyle = '#000';
    g.fillRect(0, 0, N, N);
    let seed = 77;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const marks = [];
    for (let i = 0; i < 520; i++) marks.push({ t: 0, x: rnd() * N, y: rnd() * N, a: rnd() * PI * 2, L: (30 + rnd() * rnd() * 620) * k, bend: (rnd() - 0.5) * 0.5, w: (0.5 + rnd() * 0.9) * k, o: 0.06 + rnd() * rnd() * 0.6 });
    for (let i = 0; i < 260; i++) marks.push({ t: 1, x: rnd() * N, y: rnd() * N, r: (40 + rnd() * rnd() * 900) * k, a0: rnd() * PI * 2, da: 0.15 + rnd() * 2.2, w: (0.5 + rnd() * 0.8) * k, o: 0.05 + rnd() * rnd() * 0.5 });
    for (let i = 0; i < 150; i++) {
      const pts = [];
      let x = rnd() * N, y = rnd() * N;
      for (let j = 0, n = 3 + Math.floor(rnd() * 7); j < n; j++) {
        pts.push([x, y]);
        x += (rnd() - 0.3) * 16 * k;
        y += (rnd() - 0.5) * 18 * k;
      }
      marks.push({ t: 2, pts, w: (0.6 + rnd() * 0.8) * k, o: 0.1 + rnd() * 0.5 });
    }
    for (let i = 0; i < 900; i++) marks.push({ t: 3, x: rnd() * N, y: rnd() * N, r: (0.4 + rnd() * rnd() * 2.2) * k, o: 0.1 + rnd() * 0.6 });
    g.lineCap = 'round';
    g.strokeStyle = g.fillStyle = '#fff';
    for (const ox of [-N, 0, N])
      for (const oy of [-N, 0, N]) {
        g.save();
        g.translate(ox, oy);
        for (const m of marks) {
          g.globalAlpha = m.o;
          g.lineWidth = m.w ?? 1;
          g.beginPath();
          if (m.t === 0) {
            const ex = m.x + Math.cos(m.a) * m.L, ey = m.y + Math.sin(m.a) * m.L;
            g.moveTo(m.x, m.y);
            g.quadraticCurveTo((m.x + ex) / 2 - Math.sin(m.a) * m.L * m.bend, (m.y + ey) / 2 + Math.cos(m.a) * m.L * m.bend, ex, ey);
            g.stroke();
          } else if (m.t === 1) {
            g.arc(m.x, m.y, m.r, m.a0, m.a0 + m.da);
            g.stroke();
          } else if (m.t === 2) {
            m.pts.forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y)));
            g.stroke();
          } else {
            g.arc(m.x, m.y, m.r, 0, PI * 2);
            g.fill();
          }
        }
        g.restore();
      }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.NoColorSpace;
    t.anisotropy = 4;
    return t;
  })();
  const scored = (q) => texture(scratchT, q).r;
  // Cloudy noise as a picture, four different ones in its four layers (each: lumps an eighth of the picture across,
  // with three finer sizes laid over). The atom, the wall and the plain read it instead of working noise out afresh
  // for every pixel: with some nineteen noises worked out per pixel the atom cost 11 ms a frame more than the skin.
  const noiseT = (() => {
    // (gradient noise, not noise of values: each crossing of the grid has a slope, not a height, so the grid does
    // not show. With heights the atom's dust came out in small crosses.)
    const N = 512, data = new Uint8Array(N * N * 4);
    let seed = 1234;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let ch = 0; ch < 4; ch++) {
      const acc = new Float32Array(N * N);
      let amp = 0.5;
      for (let cells = 8; cells <= 64; cells *= 2) {
        const gx = new Float32Array(cells * cells), gy = new Float32Array(cells * cells);
        for (let i = 0; i < gx.length; i++) {
          const a = rnd() * 2 * PI;
          gx[i] = Math.cos(a);
          gy[i] = Math.sin(a);
        }
        const stepN = N / cells;
        for (let y = 0; y < N; y++) {
          const fy = y / stepN, y0 = Math.floor(fy), ty = fy - y0, sy = ty * ty * ty * (ty * (ty * 6 - 15) + 10);
          const r0 = (y0 % cells) * cells, r1 = ((y0 + 1) % cells) * cells;
          for (let x = 0; x < N; x++) {
            const fx = x / stepN, x0 = Math.floor(fx), tx = fx - x0, sx = tx * tx * tx * (tx * (tx * 6 - 15) + 10);
            const c0 = x0 % cells, c1 = (x0 + 1) % cells;
            const a = gx[r0 + c0] * tx + gy[r0 + c0] * ty, b = gx[r0 + c1] * (tx - 1) + gy[r0 + c1] * ty;
            const c = gx[r1 + c0] * tx + gy[r1 + c0] * (ty - 1), d = gx[r1 + c1] * (tx - 1) + gy[r1 + c1] * (ty - 1);
            acc[y * N + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy);
          }
        }
        amp *= 0.5;
      }
      // (brought to a middle of one half and the spread the first, value kind had, so that what reads it need not change)
      let mean = 0, sq = 0;
      for (let i = 0; i < N * N; i++) mean += acc[i];
      mean /= N * N;
      for (let i = 0; i < N * N; i++) sq += (acc[i] - mean) ** 2;
      const k = 0.18 / Math.sqrt(sq / (N * N));
      for (let i = 0; i < N * N; i++) data[i * 4 + ch] = Math.max(0, Math.min(255, Math.round(((acc[i] - mean) * k + 0.5) * 255)));
    }
    const t = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.needsUpdate = true;
    return t;
  })();
  const nz = (q) => texture(noiseT, q);
  /**
   * The picture's last step (the engine's "neutral" tone curve) takes from every colour most of its darkest part:
   * a dark grey comes out as a strong dark colour (a slate written #181F23 was shown as #051419). This gives a
   * colour beforehand what will be taken from it, so that what is written here is what is shown.
   */
  const shownAs = (c) => {
    const m = min(min(c.r, c.g), c.b).max(0);
    return c.add(m.lessThan(0.04).select(sqrt(m.div(6.25)).sub(m), float(0.04)));
  };
  /** The dark wall of reference 10: slate, mottled, browner above, scored all over. `d`: the way you look. */
  const slate = (d) => {
    const q = vec2(atan(d.x, d.z.negate()).mul(3 / (2 * PI)), d.y.mul(0.5));
    const big = nz(q.mul(0.55)), small = nz(q.mul(4.3));
    const mott = big.r.mul(0.6).add(big.g.mul(0.4));
    const fine = small.b.mul(0.6).add(small.a.mul(0.4));
    const base = mix(C('#080B0C'), C('#1D262B'), mott.mul(0.9).add(d.y.negate().mul(0.25)).add(0.02).clamp(0, 1)).mul(fine.mul(0.5).add(0.75));
    const brown = C('#2C2218').mul(smoothstep(0.05, 0.6, d.y)).mul(big.b).mul(0.8);
    const marks = scored(q).mul(0.55).add(scored(q.mul(2.3).add(0.31)).mul(0.3));
    return shownAs(base.add(brown).add(C('#9A9588').mul(marks).mul(0.34)));
  };

  /* ───────── the black all round ───────── */
  /** The warm black of the backdrop, a shade lighter level with the eye. `d`: the way you look. */
  const warmBlack = (d) => C('#0D0B03').add(C('#1A1508').mul(exp(abs(d.y).mul(-5))).mul(0.45));
  {
    const d = normalWorldGeometry; // (for a backdrop this is the way you look)
    const warm = warmBlack(d);
    // inside the atom the orbits are all round you, and drift
    const inside = orbitLines(d, u.atomTurn).mul(u.inAtom.mul(0.3).add(u.teal.mul(0.22)));
    scene.backgroundNode = mix(warm, slate(d), u.teal).add(C('#8E8A7C').mul(inside));
  }

  /* ───────── the stages: each a group hung at the point you look into ───────── */
  const stages = {};
  const stage = (name, { from = 0.02, full = 0.07, out = 5, gone = 11 } = {}) => {
    const g = new THREE.Group();
    g.position.copy(F);
    scene.add(g);
    const st = { name, g, k: uniform(0), from, full, out, gone, size: 1 };
    stages[name] = st;
    return st;
  };
  const gold = (lam) => mix(COL.line, COL.glow, lam);

  // 0. The lens (reference 11): a great eye of polished steel standing in the ruin of a stone cloister in low sun.
  //    Its iris is a funnel of silver wire round a dark middle with one small star, and the middle is where you go in.
  //    The steel is a true mirror, which deepens what it gives back. The gravel it gives back is worked out where
  //    each mirrored line of sight lands (so the wall's shadow and the eye's own lie in it, close under the steel);
  //    walls and sky are an all-round picture of the cloister, taken as you arrive.
  //    Its colours and its light were set against the picture part by part (BUILD.md, world 3, the sixth round;
  //    tools/descent_lens_measure.py says how each part stands).
  {
    const st = stage('lens', { from: 0, full: 0, out: 2.6, gone: 6.5 });
    // (the whole place is tipped back a little, so that you stand low and look up at the eye: the picture's view.
    // Tipped the other way, as it first was, you look down on the ground from above. No further than this: the
    // eye's foot hangs lower than the old ball's did, and tipped further the gravel would rise over your own eye.)
    st.g.rotation.x = -EYE.tilt;
    st.sizeU = uniform(1); // how large the stage is drawn (set where the stages are placed)
    const ct = Math.cos(EYE.tilt), sn = Math.sin(EYE.tilt);
    /** A world direction in the place's own frame; a place direction in the world's; a world point in the place's. */
    const inPlace = (d) => vec3(d.x, d.y.mul(ct).sub(d.z.mul(sn)), d.y.mul(sn).add(d.z.mul(ct)));
    const inWorld = (d) => vec3(d.x, d.y.mul(ct).add(d.z.mul(sn)), d.z.mul(ct).sub(d.y.mul(sn)));
    const placeAt = (w) => inPlace(w.sub(vec3(F.x, F.y, F.z))).div(st.sizeU);
    // The way to the sun, in the place's own frame: low, straight on your left. So the tall wall, which begins on that
    // side a little beyond the eye, shades the wall before you and the gravel at its foot to a line just behind the
    // eye's foot (`wallShade`); the gravel before the eye is in the sun; the wall far round on your right is lit;
    // and the eye's shadow runs off to the right along the foot of the wall, as the picture's does.
    // (It stood a little beyond the eye, -0.2: the wall's shadow then came well before the eye's foot, and the
    // band of steel under the rim, which mirrors the gravel there, had nothing lit to give back.)
    // (From before the eye it would clear the eye's own shadow out of that band and turn it gold, as the picture's
    // is, but it would also light the wall behind the eye, which the picture's is not. Asked on 2026-11-29 whether
    // to try that, the owner answered "Keep sun on left". Settled.)
    const SUN = new THREE.Vector3(-0.944, 0.33, -0.02).normalize();
    const sunP = vec3(SUN.x, SUN.y, SUN.z);
    const sw = SUN.clone().applyEuler(st.g.rotation);
    const sunW = vec3(sw.x, sw.y, sw.z);
    const SUNC = C('#FFE9D2');
    // (what the sky gives a face in shade, and what the lit gravel throws back up: without these a wall the sun
    // does not reach is black)
    const SKYFILL = C('#8FA6B4'), BOUNCE = C('#C2A786');
    // how strong each is on stone; `fall`: how fast the gravel's warmth dies away with height. (Found from the
    // picture's plaster, which is brown and dim at 3 m and half as light again, and greyer, at 9 m: the sky's share
    // doubles on the way up while the gravel's falls to a third.)
    const LIT = { sun: 1.1, sky: 0.38, up: 0.47, upLeast: 0.05, fall: 0.177 };
    // (1 while the picture the steel mirrors is taken: stone is then drawn without its finest grain and joints)
    const forSteel = uniform(0);
    const fineK = forSteel.oneMinus();
    const shadeAt = uniform(new THREE.Vector2()); // where the eye stands on the ground, (across, toward the far wall)
    const asPictured = uniform(1); // 1 while the eye stands as the picture has it, 0 once it has begun to turn (`MIRROR.until`)
    const GY = EYE.ground; // the ground (the eye stands on it, on its foot)
    const DEG = PI / 180;
    const ssJ = (e0, e1, x) => ease(clamp01((x - e0) / (e1 - e0)));

    /* ── the cloister's measures ── */
    // A round of fifty-eight narrow bays, its middle well behind you, so that the wall passes close behind the eye
    // (in the picture the wall meets the gravel just above the eye's foot, and the eye's shadow runs along it).
    // Before you and round to your right it stands to its full height; on your left, where the sun comes in, and
    // behind you it is a low broken wall.
    const NB = 58, WR = 22, WH = 22, WZ = 14.5, BW = (2 * PI * WR) / NB;
    const HS = 8.3; // where the shafts end and the ribs spring
    const PIER = 0.78; // how wide a pier's cluster of shafts is
    const PH = 0.57; // (so that the piers fall about where the picture's do)
    const TALL = [-46, -32, 142, 122]; // where round the place the wall rises to its full height, and falls again (degrees)
    /** How far the wall stands to its full height at `a` round the place (nought: straight ahead; above nought: to your right). */
    const tallAt = (a) => ssJ(TALL[0] * DEG, TALL[1] * DEG, a) * ssJ(TALL[2] * DEG, TALL[3] * DEG, a);
    /** The same in the shader, and how high the wall's broken top stands there (metres above the gravel). */
    const tallN = (a) => smoothstep(TALL[0] * DEG, TALL[1] * DEG, a).mul(smoothstep(TALL[2] * DEG, TALL[3] * DEG, a));
    /** The same again for a point of the round wall, told by which way it lies from the round's middle (`ux` across,
     *  `uz` toward you; of length one): the two edges of the tall part are told by which side of each the point is
     *  on, and no angle need be found (that is two arc tangents spared on every pixel of steel). */
    const tallU = (ux, uz) =>
      smoothstep(-0.122, 0.122, ux.mul(0.777).sub(uz.mul(0.629))).mul(smoothstep(-0.174, 0.174, ux.mul(0.669).sub(uz.mul(0.743))));
    const wallTop = (a, tall = tallN(a)) => {
      const tn = nz(vec2(a.div(2 * PI).mul(5), 0.3)).r, tn2 = nz(vec2(a.div(2 * PI).mul(23), 0.7)).g;
      return mix(tn.mul(1.5).add(tn2.mul(0.5)).add(1.5), tn.mul(2.4).add(tn2.mul(0.9)).add(13.2), tall);
    };
    /**
     * How far a point of the place lies in the round wall's own shadow (0: the sun reaches it). The way from the
     * point to the sun leaves the round somewhere; if it passes there lower than the wall stands, the wall is in
     * the way. So the tall wall on the sun's side shades the back of the court and the wall behind the eye, as in
     * the picture (its gravel is in shade to a line just before the eye's foot), and the low wall on your left
     * shades a strip along its own foot.
     */
    // `how`: 'gravel', for the gravel you look at: every pixel, the low wall's true gaps (its small teeth reckoned).
    // 'steel', for the gravel the steel mirrors: every pixel, the top reckoned plainly (nobody can tell).
    // 'stone' (walls, shafts, ribs): reckoned plainly at the corners of the stone only and carried across, since up
    // a wall the way to the sun rises evenly with height; it is half the picture, and this is what kept the lens
    // from costing more than it did.
    const SUNF2 = SUN.x * SUN.x + SUN.z * SUN.z;
    const wallShade = (p, how = 'stone') => {
      const reckon = () => {
        const ox = p.x, oz = p.z.sub(WZ);
        const qb = ox.mul(SUN.x).add(oz.mul(SUN.z)), qc = ox.mul(ox).add(oz.mul(oz)).sub(WR * WR);
        const t = qb.negate().add(sqrt(qb.mul(qb).sub(qc.mul(SUNF2)).max(0))).div(SUNF2);
        const hx = ox.add(t.mul(SUN.x)), hz = oz.add(t.mul(SUN.z)); // where the way to the sun leaves the round
        let top;
        if (how === 'steel') top = mix(float(2.5), float(14.85), tallU(hx.div(WR), hz.div(WR)));
        else {
          const a = atan(hx, hz.negate());
          top = how === 'gravel'
            ? mix(nz(vec2(a.div(2 * PI).mul(5), 0.3)).r.mul(1.5).add(sin(a.mul(23).add(2)).mul(0.22)).add(1.75), float(14.85), tallN(a))
            : mix(sin(a.mul(31).add(1.3)).mul(0.45).add(2.5), float(14.85), tallN(a));
        }
        // (how far above the wall's top the way to the sun passes; how soft the shadow's edge is there; inside the round?)
        return vec3(p.y.sub(GY).add(t.mul(SUN.y)).sub(top), t.mul(0.014).add(0.12), qc);
      };
      const v = how === 'stone' ? varying(reckon()) : reckon();
      const shade = smoothstep(v.y, v.y.negate(), v.x);
      return how === 'gravel' ? shade.mul(step(v.z, 0)) : shade;
    };

    /* ── the eye's own shadow ── */
    // Its outline as the sun sees it, drawn into a small picture whenever the eye turns; the gravel and the walls
    // ask that picture whether a point lies behind the eye. Read softer the further from the foot.
    const SH = 5.6, SHC = new THREE.Vector3(-0.5, -0.3, -1.1); // the picture is this far across (half), about this point
    const shadeRT = new THREE.RenderTarget(FULL ? 768 : 384, FULL ? 768 : 384, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    const shadeCam = new THREE.OrthographicCamera(-SH, SH, SH, -SH, 1, 120);
    shadeCam.position.copy(SHC).addScaledVector(SUN, 50);
    shadeCam.lookAt(SHC);
    shadeCam.updateMatrixWorld(true);
    shadeCam.updateProjectionMatrix();
    const shadeM = uniform(new THREE.Matrix4().multiplyMatrices(shadeCam.projectionMatrix, shadeCam.matrixWorldInverse));
    /** How deep in the eye's shadow a point of the place lies (0: in the sun). `soft`: 0 sharp .. 1 very soft. */
    const eyeShade = (p, soft = float(0)) => {
      const c = shadeM.mul(vec4(p, 1));
      const inside = step(abs(c.x), 0.98).mul(step(abs(c.y), 0.98));
      return texture(shadeRT.texture, vec2(c.x.mul(0.5).add(0.5), c.y.mul(0.5).add(0.5))).level(soft.mul(5)).r.mul(inside);
    };

    /* ── sky, gravel ── */
    // The sky over the ruin, written as it is shown, and read off the picture's blue face point by point (what each
    // point of our steel mirrors is known: which way, how high). A deep clear blue with almost no red in it; low
    // down a darker, greener blue, but pale under the sun; darker again high up; a thin pale veil right overhead,
    // most of it on the side away from the sun. The steel gives all of it back deeper (`steelLook`): these are the
    // tones that come out there as the picture's steel blue.
    const sunFlat = new THREE.Vector3(SUN.x, 0, SUN.z).normalize();
    // Along the horizon lies dark far land with a ragged top (the low wall lets you see over to it): the picture's
    // steel goes black below some eight degrees, where ours had only sky.
    const skyCol = (d) => {
      const toSunFlat = dot(normalize(vec3(d.x, 0, d.z).add(vec3(0, 0, 1e-4))), vec3(sunFlat.x, 0, sunFlat.z));
      const round = atan(d.x, d.z);
      // (Its top nearly level: the steel's broad face draws every rise in it out into a long dark tongue. And no
      // higher than six or seven degrees: the picture's face is a lighter blue right down to that line. Stood higher
      // and softer, as it first was, it darkened the whole lower third of the face.)
      const top = nz(vec2(round.mul(0.16), 0.21)).r.mul(0.03).add(0.1); // (the sine of how high the land stands)
      const land = smoothstep(0.012, -0.006, d.y.sub(top));
      const low = mix(C('#084F72'), C('#487AAF'), pow(toSunFlat.max(0), 150)); // (pale only right under the sun)
      const deep = mix(mix(low, C('#0E5F91'), smoothstep(0.14, 0.26, d.y)), C('#105780'), smoothstep(0.45, 0.8, d.y));
      const veiled = mix(deep, C('#6A7683'), smoothstep(0.75, 0.95, d.y).mul(toSunFlat.mul(-0.3).add(0.6)));
      // (toward the sun the land is against the light, a dark slate; away from it the sun is full on it)
      return shownAs(mix(veiled, mix(C('#273D47'), C('#8A7359'), smoothstep(0.2, -0.7, toSunFlat)), land));
    };
    {
      const m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
      // (and the sun itself, low on your left over the broken wall: a small disc and its haze. Left out of the
      // picture the steel mirrors, which has the sun's glint of its own.)
      const dSky = normalize(positionLocal);
      const toSun = max(dot(dSky, sunP), 0);
      m.colorNode = skyCol(dSky).add(SUNC.mul(pow(toSun, 40000).mul(30).add(pow(toSun, 700).mul(0.3))).mul(fineK)).mul(st.k);
      st.g.add(new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), m));
    }
    const WIT = EYE.witness; // where the picture's figure in silver stands (in the game: an ember light)
    const emberAt = new THREE.Vector3(WIT.feet[0], WIT.feet[1] + WIT.tall * 0.74, WIT.feet[2]);
    /**
     * Pale gravel in low sun, at a point of the ground (across, and toward you): drifts of paler and darker gravel;
     * its grain, pebbles two or three pixels across however far off; a few long thin shadows such as low light
     * draws out of unevenness; the round wall's shadow and the eye's; the ember's glow. `inMirror`: as the steel
     * gives it back, one smooth tone, without the grain.
     */
    // The shade the steel gives back round the eye's own foot, while the eye stands as the picture has it (metres
    // from the foot: `front` nearer you, `right` to your right). Read off the picture: its band of steel under the
    // rim, laid over ours pixel for pixel, says what ground its steel sees lit and what in shade (ours can say, for
    // every pixel, where on the gravel the mirrored line of sight lands). It sees shade in one quarter only: to the
    // right of the foot and behind a line a stride before it; everything before the foot is in the sun, and so is
    // the ground behind the foot on its left. `front`: where that shade begins, and is whole; `right`: the same,
    // across; `tail`: beyond this far to the right the eye's true shadow takes over again; `bay`: how far to the
    // left of the foot the round wall's shadow is left out. `until`: how far the eye has turned (of its whole turn)
    // when the steel has its true shadows back: an eighth, a second and a half after it begins. No longer than
    // that: on a wide window the word at the foot of the view ("turn up the power", which comes up as the eye
    // begins to turn) lies across the eye's foot, and on gold it could hardly be read; under the true shadow the
    // foot is dark, as it was when the words were last gone over.
    const MIRROR = { front: [1.16, 0.46], right: [0.1, 1.1], tail: [4.0, 5.5], bay: [-2.2, -1.2], until: 0.12 };
    const groundCol = (gx, gz, inMirror = false) => {
      const gp = vec2(gx, gz.negate());
      const far = length(gp.sub(shadeAt));
      const pG = vec3(gx, GY, gz);
      const shade0 = eyeShade(pG, far.div(inMirror ? 6 : 15).clamp(inMirror ? 0.3 : 0.04, 1)).mul(0.94);
      let shade = shade0, wallSh = wallShade(pG, inMirror ? 'steel' : 'gravel');
      if (inMirror) {
        // For the steel only, and only while the eye stands as the picture has it, the shade round the foot is the
        // picture's (`MIRROR`, above), not what our sun throws. Our sun, on your left, throws the eye's shadow
        // straight across the gravel before the foot, which is the very gravel the band of steel under the rim
        // mirrors: that band was a dark patch, where the picture's is gold from the rim down and black only at the
        // underside. (The gravel you look at keeps its true shadows. The sun stays where it is: asked, the owner
        // answered "Keep sun on left". And as the eye begins to turn the steel has its true shadows back: that
        // stance is no longer the picture's, and the words lie across the eye's lower part.)
        const right = gx.sub(shadeAt.x), front = gz.add(shadeAt.y);
        const toRight = smoothstep(MIRROR.right[0], MIRROR.right[1], right);
        const tail = smoothstep(MIRROR.tail[0], MIRROR.tail[1], right);
        const quarter = smoothstep(MIRROR.front[0], MIRROR.front[1], front).mul(toRight).mul(tail.oneMinus());
        shade = mix(shade0, max(quarter, shade0.mul(tail)), asPictured);
        wallSh = wallSh.mul(toRight.oneMinus().mul(smoothstep(MIRROR.bay[0], MIRROR.bay[1], right)).mul(asPictured).oneMinus());
      }
      const sunIn = shade.oneMinus().mul(wallSh.oneMinus()); // (neither the eye nor the round wall in the sun's way)
      // (the steel draws every drift out long: kept faint there, and read once)
      const driftN = nz(gp.mul(0.11));
      const drift = inMirror ? driftN.r.mul(0.35).add(0.325) : driftN.r.mul(0.6).add(driftN.g.mul(0.4));
      // (along the sun's own way across the ground, and across it)
      const al = gx.mul(sunFlat.x).add(gz.mul(sunFlat.z)), ac = gx.mul(sunFlat.z).sub(gz.mul(sunFlat.x));
      // (few, and none longer than a few strides: drawn long and strong they lay on the court like wheel tracks,
      // all running to one point when you looked toward the sun)
      const long = inMirror ? float(0) : smoothstep(0.6, 0.7, nz(vec2(al.mul(0.13), ac.mul(1.9))).b).mul(0.3);
      // (the picture's gravel is a pale pinkish grey that the low sun warms; it was a tan, which the sun made orange)
      // (Polished steel gives the gravel back as one smooth tone: no single stones in the mirror. Seen straight it
      // has its grain, below. Before that, each stone a few centimetres across had a tone of its own where a pixel
      // covered less than a stone: but the numbers handed to `hash` fell below nought on your side of the eye,
      // where every one counts as nought, so the half of the court you stand on had one tone for all its stones.
      // The grain's numbers are kept above nought: hence the 60000s.)
      let gravel = mix(C('#70675F'), C('#C9BBB2'), drift.mul(0.75).add(0.13));
      if (!inMirror) {
        // its grain, a pixel or two across however far off: fine gravel glitters all the way to the wall. Two sizes
        // of cell, each twice the last, chosen by how much ground a pixel covers and blended, so nothing jumps.
        // (Each way across the ground has its own size: seen low over the gravel a pixel covers a hand's breadth
        // across and a stride in depth, and cells made square to the larger lay on the ground like tiles.)
        // (But no cell more than five times as deep as it is wide: longer than that they read as brushed streaks.)
        // (How much ground a cell needs each way to be one pixel long on the screen, reckoned truly: the plain
        // measure of how fast the ground changes from pixel to pixel made the cells four times too wide toward the
        // sides of the view, where the ground slides sideways as it recedes.)
        const ga = dFdx(gp), gb = dFdy(gp);
        const gd = abs(ga.x.mul(gb.y).sub(ga.y.mul(gb.x))).max(1e-9);
        const wx = gd.div(length(vec2(ga.y, gb.y)).max(1e-6)).max(1e-4), wy = gd.div(length(vec2(ga.x, gb.x)).max(1e-6)).max(1e-4);
        const grainAt = (k, seed) => {
          const lx = log2(wx.mul(k)), ly = log2(wy.min(wx.mul(5)).mul(k));
          const x0 = exp2(floor(lx)), y0 = exp2(floor(ly));
          const cell = (sx, sy) => hash(floor(gp.x.div(sx)).add(60000).add(floor(gp.y.div(sy)).add(60000).mul(131)).add(seed));
          const fx = fract(lx), fy = fract(ly);
          return mix(mix(cell(x0, y0), cell(x0.mul(2), y0), fx), mix(cell(x0, y0.mul(2)), cell(x0.mul(2), y0.mul(2)), fx), fy);
        };
        // (pebbles two or three pixels across. A finer grit among them was tried too: the smoothing of edges took
        // most of it away again, and it cost four more reckonings on every pixel of gravel.)
        gravel = gravel.mul(grainAt(2.6, 0).sub(0.5).mul(1.6).mul(fineK).add(1));
      }
      const glow = COL.emberLit.mul(exp(dot(gp.sub(vec2(emberAt.x, -emberAt.z)), gp.sub(vec2(emberAt.x, -emberAt.z))).mul(-0.55))).mul(0.5);
      const light = SUNC.mul(sunIn).mul(long.oneMinus()).mul(0.86).add(SKYFILL.mul(0.27));
      return shownAs(gravel.mul(light).add(gravel.mul(glow)).mul(smoothstep(44, 24, length(gp))));
    };
    {
      const m = new THREE.MeshBasicNodeMaterial();
      m.colorNode = groundCol(positionLocal.x, positionLocal.y.negate()).mul(st.k);
      const ground = new THREE.Mesh(new THREE.CircleGeometry(46, 72), m);
      ground.rotation.x = -PI / 2;
      ground.position.set(0, GY, 0);
      st.g.add(ground);
    }

    /* ── the cloister ── */
    // (its measures are above, with its shadow.) Where it stands to its full height: between each two bays a pier
    // of clustered shafts that runs up into a fan of ribs (what is left of the vault), and in each bay a tall
    // pointed recess of old stained plaster. Where it is low the steel, which faces you, has a great deal of sky to
    // give back: the picture's eye is blue with it.
    // Light on stone. The sun, where neither the round wall nor the eye stands in its way (so nothing you see as
    // you arrive has the sun on it: the picture's stone is softly lit). The sky: it comes from the open side, your
    // left and above, so stone that faces that way has more of it. And the warmth the sunlit gravel throws back:
    // the court's floor is the largest lamp here, and it lights what faces it, most of all low down.
    const OPEN = new THREE.Vector3(-0.62, 0.55, 0.56).normalize();
    const openP = vec3(OPEN.x, OPEN.y, OPEN.z);
    // (How far the stone faces the sun, the open sky and the court is found at its corners and carried across, with
    // the wall's shadow: these change slowly over a wall or round a shaft. `n`, `p`: which way the stone faces and
    // where it is, in the place's frame; `hh`: metres above the gravel; `k.flip`: for a thing seen from both sides,
    // which side this is; `k.low`: how much of the sky reaches its foot; `k.eye`: false where the eye's shadow
    // never falls.)
    const stoneLight = (n, p, hh, k = {}) => {
      const toCourt = normalize(vec3(p.x.negate(), float(GY - 1).sub(p.y), float(5).sub(p.z)));
      const faces = varying(vec4(dot(n, sunP), dot(n, openP), dot(n, toCourt), mix(float(1.15), float(0.62), smoothstep(-10, 10, p.x))));
      const flip = k.flip ?? float(1);
      const sunOn0 = faces.x.mul(flip).max(0).mul(wallShade(p).oneMinus());
      const sunOn = k.eye === false ? sunOn0 : sunOn0.mul(eyeShade(p, float(0.55)).mul(0.85).oneMinus());
      const sky = faces.y.mul(flip).mul(0.5).add(0.5).mul(mix(float(k.low ?? 0.7), float(2.0), smoothstep(0, 10, hh))).mul(faces.w);
      const up = faces.z.mul(flip).mul(0.5).add(0.5).mul(exp(hh.mul(-LIT.fall)));
      return SUNC.mul(sunOn.mul(LIT.sun)).add(SKYFILL.mul(sky.mul(LIT.sky * (k.sky ?? 1)))).add(BOUNCE.mul(up.mul(LIT.up * (k.up ?? 1)).add(LIT.upLeast)));
    };
    {
      const m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
      const pl = positionLocal; // (the wall's own frame is the place's, but for where it stands)
      const a = atan(pl.x, pl.z.negate());
      const hh = pl.y.add(WH / 2); // metres above the ground
      const arc = a.mul(WR); // metres round the wall
      const bx = fract(a.div(2 * PI).mul(NB).sub(PH)).sub(0.5).mul(BW); // metres across the bay, nought at its middle
      const tall = tallN(a);
      // the recess: pointed, each side an arc struck from well beyond the foot of the other (a lancet)
      const aw = (BW - PIER) / 2, ar = aw * 2.6, ah = Math.sqrt(2 * ar * aw - aw * aw);
      const over = hh.sub(HS).clamp(0, ah);
      const halfW = sqrt(float(ar * ar).sub(over.mul(over)).max(0)).sub(ar - aw);
      const edge = abs(bx).sub(halfW); // (below nought: in the recess)
      const inRecess = smoothstep(0.05, -0.05, edge).mul(step(hh, HS + ah));
      const reveal = smoothstep(-0.5, 0.0, edge).mul(inRecess); // (darker just inside its edge, where the reveal shades it)
      const mould = smoothstep(0.12, 0.05, abs(edge.sub(0.07))).mul(step(hh, HS + ah + 0.25)); // the moulding round it
      // old plaster, ochre and umber, blotched; lost in patches, where the coursed stone shows
      const n1 = nz(vec2(arc.div(7), hh.div(7))), n2 = nz(vec2(arc.div(1.9).add(0.37), hh.div(1.9)));
      const n3 = nz(vec2(arc.div(0.33), hh.div(0.33)));
      const plaster = mix(C('#5A5140'), C('#8E8468'), n1.r.mul(0.55).add(n2.g.mul(0.45)).add(n3.b.sub(0.5).mul(0.2).mul(fineK)));
      const lost = smoothstep(0.6, 0.74, n1.b.mul(0.6).add(n2.a.mul(0.4))).mul(0.6);
      const row = floor(hh.div(0.3));
      const course = fineLine(hh.div(0.3), 0.05), perp = fineLine(arc.div(0.62).add(row.mul(0.5)), 0.035);
      const joints = max(course.line.mul(course.dim), perp.line.mul(perp.dim)).mul(fineK);
      const block = hash(row.mul(57).add(floor(arc.div(0.62).add(row.mul(0.5)))));
      const ashlar = mix(C('#453F35'), C('#857B6B'), n2.r.mul(0.5).add(block.mul(0.35)).add(0.08)).mul(joints.mul(-0.35).add(1));
      const face = mix(ashlar, plaster, inRecess.mul(lost.oneMinus())).mul(mould.mul(0.35).add(1));
      // stains: damp risen from the ground, its upper edge ragged; dark runs from above; black blotches
      const damp = smoothstep(n2.b.mul(2.6).add(0.7), 0.1, hh);
      const down = nz(vec2(arc.mul(0.8), hh.mul(0.05).add(0.2))); // (drawn out long down the face)
      const runs = smoothstep(0.56, 0.8, down.g).mul(smoothstep(1.0, 5, hh));
      const blot = smoothstep(0.58, 0.82, n2.r.mul(0.7).add(n1.a.mul(0.3)));
      const stained = face.mul(damp.mul(-0.3).add(1)).mul(runs.mul(-0.42).add(1)).mul(blot.mul(-0.38).add(1));
      // (the picture's wall is dim and brown to twice a man's height and half as light again, and greyer, under the
      // vault: grime below, bleached plaster above)
      const grime = mix(float(0.62), mix(float(1.0), float(1.75), inRecess), smoothstep(3.5, 9.5, hh.add(n1.g.sub(0.5).mul(3))));
      const crust = down.r.sub(0.5).mul(0.5).mul(fineK).add(1); // (thin runs and crusts down the face)
      const stone = mix(stained, stained.mul(vec3(0.82, 1.0, 0.8)), damp.mul(0.55)).mul(grime).mul(crust);
      // light (`stoneLight`). Above where the ribs spring, the wall is in the vault's shade.
      const nIn = vec3(pl.x.negate(), 0, pl.z.negate()).div(WR);
      const vault = mix(float(1), smoothstep(HS + 3.0, HS + 0.8, hh).mul(0.7).add(0.3), tall);
      const light = stoneLight(nIn, vec3(pl.x, hh.add(GY), pl.z.add(WZ)), hh);
      m.colorNode = shownAs(stone.mul(light).mul(reveal.mul(-0.4).add(1)).mul(vault)).mul(st.k);
      // Its broken top: the wall's upper corners (half a metre apart) are set down to where the wall is broken off.
      // (It was cut away pixel by pixel. But a thing with pieces cut out of it is worked out in full wherever it
      // lies, even behind the eye and the shafts, on the cards these machines have; a thing left whole is worked
      // out only where it shows. The wall lies behind most of the picture.)
      const pg = positionGeometry, aTop = atan(pg.x, pg.z.negate());
      m.positionNode = vec3(pg.x, mix(pg.y, wallTop(aTop).sub(WH / 2), step(0, pg.y)), pg.z);
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(WR, WR, WH, 256, 1, true), m);
      wall.position.set(0, GY + WH / 2, WZ);
      wall.frustumCulled = false; // (its box is the uncut cylinder's)
      st.g.add(wall);
    }
    // where each pier stands
    const piersAt = [...Array(NB).keys()].map((i) => {
      const a = ((i + PH) / NB) * 2 * PI - PI; // (the bay's end: fract(...) = 0 there)
      const an = Math.atan2(Math.sin(a), Math.cos(a));
      return { a: an, tall: tallAt(an) > 0.5, h: 0.5 + 1.3 * Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1) };
    });
    // the shafts: five to a pier, the middle one stout, coursed in drums; where the wall is low they are stumps
    {
      const SHAFTS = [[0, 0.16, 0.2], [-0.22, 0.08, 0.085], [0.22, 0.08, 0.085], [-0.335, 0.03, 0.052], [0.335, 0.03, 0.052]]; // (along the wall, proud of it, radius)
      const hs = new Float32Array(NB * SHAFTS.length);
      const aH = instancedBufferAttribute(new THREE.InstancedBufferAttribute(hs, 1));
      const m = new THREE.MeshBasicNodeMaterial();
      // (the shaft's own shape, before it is stood in its place: for a thing drawn many times over, `positionLocal`
      // is already each copy's place. Asked for the height up the shaft it gave the height in the cloister, and the
      // shafts' feet glared.)
      const pl = positionGeometry;
      const hh = pl.y.add(0.5).mul(aH);
      const round = atan(pl.z, pl.x);
      const drum = floor(hh.div(0.3));
      const broad = nz(vec2(round.div(2 * PI).add(hash(instanceIndex)), hh.mul(0.05)));
      const tone = hash(drum.mul(13).add(instanceIndex.mul(7))).mul(0.3).add(broad.r.mul(0.5));
      const joint = fineLine(hh.div(0.3), 0.05);
      const cap = smoothstep(0.38, 0.28, aH.sub(hh)).mul(step(HS - 0.1, aH)); // the band at its head
      // (old stone: blotched in broad patches, dark runs down it, each drum its own tone)
      const own = hash(instanceIndex.add(2));
      const patchy = mix(float(0.7), float(1.14), broad.g);
      const run = smoothstep(0.62, 0.95, sin(round.mul(9).add(own.mul(40)).add(sin(hh.mul(0.6).add(own.mul(9))).mul(1.4))).mul(0.5).add(0.5)).mul(broad.b).mul(-0.55).mul(fineK).add(1);
      const stump = step(aH, HS - 0.1).mul(-0.38).add(1); // (what is left of a pier on the low wall is as grimed as that wall)
      const stone = mix(C('#7F7260'), C('#C2B198'), tone.add(0.1))
        .mul(patchy).mul(run).mul(stump)
        .mul(joint.line.mul(joint.dim).mul(fineK).mul(-0.3).add(1))
        .mul(float(1).sub(hh.div(1.5).clamp(0, 1)).mul(-0.2).add(1))
        .mul(cap.mul(0.2).add(1));
      const light = stoneLight(inPlace(normalWorld), placeAt(positionWorld), hh, { low: 1.8 });
      m.colorNode = shownAs(stone.mul(light).mul(float(1).sub(hh.sub(HS - 3.5).div(3.5).clamp(0, 1).mul(0.3)))).mul(st.k);
      const shafts = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 14, 1, true), m, NB * SHAFTS.length);
      const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
      piersAt.forEach((p, i) => {
        const height = p.tall ? HS : p.h;
        SHAFTS.forEach(([off, proud, r], k) => {
          const a2 = p.a + off / WR, rad = WR - proud;
          pos.set(Math.sin(a2) * rad, GY + height / 2, -Math.cos(a2) * rad + WZ);
          sc.set(r, height, r);
          shafts.setMatrixAt(i * SHAFTS.length + k, mat.compose(pos, q, sc));
          hs[i * SHAFTS.length + k] = height;
        });
      });
      shafts.frustumCulled = false;
      st.g.add(shafts);
    }
    // the fans: from the head of each standing pier the ribs spread, on a trumpet-shaped web, to meet their neighbours'
    // along the middle of each bay; the outer edge is broken away
    {
      const Hf = 3.3, Rf = 2.3, r0 = 0.26;
      const pts = [];
      for (let i = 0; i <= 18; i++) {
        const t = (i / 18) * 0.985;
        pts.push(new THREE.Vector2(r0 + Rf * (1 - Math.sqrt(1 - t * t)), t * Hf));
      }
      const standing = piersAt.filter((p) => p.tall);
      const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
      const pl = positionGeometry; // (the fan's own shape: see the shafts)
      const phi = atan(pl.x, pl.z); // (nought: straight out from the wall)
      const ribs = fineLine(phi.div(PI / 11), 0.2), thin = fineLine(phi.div(PI / 22).add(0.5), 0.12), rings = fineLine(pl.y.div(1.25).add(0.35), 0.035);
      const own = hash(instanceIndex.add(5));
      const webN = nz(vec2(phi.mul(0.55).add(own), pl.y.mul(0.17)));
      const web = mix(C('#353D37'), C('#646C62'), webN.r);
      // (no two ribs alike, and the whole web blotched: the picture's vault is worn and uneven)
      const ribTone = mix(C('#6B685B'), C('#A39D8B'), hash(floor(phi.div(PI / 22).add(40.5)).add(instanceIndex.mul(53))).mul(0.65).add(webN.g.mul(0.35)));
      const patch = mix(float(0.5), float(1.2), smoothstep(0.3, 0.7, webN.b));
      const stone = mix(web, ribTone, max(max(ribs.line, thin.line.mul(thin.dim).mul(0.5)), rings.line.mul(0.2)))
        .mul(float(1).sub(pl.y.div(Hf).mul(0.45))).mul(patch);
      const pp = placeAt(positionWorld);
      const light = stoneLight(inPlace(normalWorld), pp, pp.y.sub(GY).mul(0.35), { sky: 1.9, eye: false, flip: faceDirection }); // (the web's underside looks down on the lit court: its warmth dies away slowly here; and the eye's shadow never reaches so high)
      m.colorNode = shownAs(stone.mul(light)).mul(st.k);
      // (cut where it would pass into the next bay; broken off toward its outer edge)
      const brk = nz(vec2(phi.mul(0.9).add(own.mul(3)), own)).g;
      m.opacityNode = step(abs(pl.x), float(BW / 2).mul(float(1).sub(pl.z.div(WR)))).mul(step(pl.y, brk.mul(1.7).add(Hf - 1.25)));
      m.alphaTest = 0.5;
      const fans = new THREE.InstancedMesh(new THREE.LatheGeometry(pts, FULL ? 40 : 24, -PI / 2, PI), m, standing.length);
      const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3();
      const up = new THREE.Vector3(0, 1, 0);
      standing.forEach((p, i) => {
        const rad = WR - 0.16;
        pos.set(Math.sin(p.a) * rad, GY + HS, -Math.cos(p.a) * rad + WZ);
        q.setFromAxisAngle(up, -p.a); // (its own "out" turned to point at the middle of the place)
        fans.setMatrixAt(i, mat.compose(pos, q, sc));
      });
      fans.frustumCulled = false;
      st.g.add(fans);
    }
    // the picture's witness, the figure in silver: here one ember light, standing where it stands
    {
      const em = new THREE.MeshBasicNodeMaterial();
      em.colorNode = mix(COL.emberLit, COL.glow, 0.25).mul(7).mul(st.k);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), em);
      ember.position.copy(emberAt);
      st.g.add(ember);
    }

    /* ── the eye ── */
    // As reference 11 has it: one broad band of polished steel flowing round on itself, with thick rounded edges, a
    // narrow slot above, a tall opening below and a small socket at its foot; the iris set in a rim on its face. It
    // is sculpture, made outside the game (tools/descent_eye.py: a smooth body whose outline, seen from where you
    // arrive, is the picture's outline; a thick skin on it, opened where the picture is open; the rim one piece with it).
    // (Before that it was a flattened ball with four holes cut in it, and before that three separate rings.)
    // When you arrive it stands as in the picture, turned well away from you. Then it turns to look at you (slowly,
    // once you have stood a few seconds; at once if you turn up the power), and its dark middle is where you go in.
    // (The turning is not in the picture: it was added so that you go in through the eye's middle and not aslant.
    // Asked on 2026-11-29 whether to keep it or hold the eye still, the owner answered "Keep it turning". Settled.)
    const eye = new THREE.Group(); // stands, and turns, in the place's own frame
    // (no larger than this: the picture is taken from far off with a long lens, and a larger eye, seen from the
    // twelve metres you stand at, swells toward you until its iris hides its body)
    const eyeIn = new THREE.Group();
    eyeIn.scale.setScalar(EYE.scale);
    eye.add(eyeIn);
    st.g.add(eye);
    // the same eye again, as the sun sees it, for its shadow
    const shadeScene = new THREE.Scene();
    const sEye = new THREE.Group(), sIn = new THREE.Group();
    sIn.scale.setScalar(EYE.scale);
    sEye.add(sIn);
    shadeScene.add(sEye);
    {
      const solid = new THREE.MeshBasicNodeMaterial();
      solid.colorNode = vec3(1, 1, 1);
      const half = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }); // (the iris's wires let half the light by)
      half.colorNode = vec3(0.5, 0.5, 0.5);
      // (nor does the dark middle let the sun through: there is a dark glass behind it)
      const glass = new THREE.Mesh(new THREE.CircleGeometry(EYE.iris.pupilR, 48), new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }));
      glass.material.colorNode = vec3(1, 1, 1);
      glass.position.z = EYE.iris.pupilZ;
      sIn.add(new THREE.Mesh(eyeGeo, solid), new THREE.Mesh(new THREE.RingGeometry(EYE.iris.pupilR, EYE.iris.r, 48), half), glass);
    }
    let shadeStale = true, turnedTo = -1;
    /** Draws the eye's shadow afresh, if the eye has turned since it was last drawn. */
    st.castShade = () => {
      if (!shadeStale) return;
      shadeStale = false;
      sEye.quaternion.copy(eye.quaternion);
      sEye.position.copy(eye.position);
      const was = E.renderer.getRenderTarget();
      E.renderer.setRenderTarget(shadeRT);
      E.renderer.render(shadeScene, shadeCam);
      E.renderer.setRenderTarget(was);
    };
    // As the picture has it (turned away, upright in the place), and looking straight at you (leaning forward by as
    // much as the place is tipped back). It stands on its foot all the while: the file says how far it must be
    // lifted at each stage of the turn, and where the foot then is.
    const qArrive = new THREE.Quaternion(...EYE.arrive), qFace = new THREE.Quaternion(...EYE.face);
    const along = (list, k) => {
      const x = clamp01(k) * (list.length - 1), i = Math.min(list.length - 2, Math.floor(x)), f = x - i;
      return typeof list[i] === 'number' ? list[i] + (list[i + 1] - list[i]) * f : list[i].map((a0, j) => a0 + (list[i + 1][j] - a0) * f);
    };
    /** How far the eye has turned to face you: 0 as the picture has it, 1 looking straight at you. */
    st.turn = (k) => {
      k = clamp01(k);
      if (Math.abs(k - turnedTo) < 1e-5) return;
      turnedTo = k;
      shadeStale = true;
      eye.quaternion.slerpQuaternions(qArrive, qFace, k);
      eye.position.y = along(EYE.lift, k);
      const [fx, fz] = along(EYE.foot, k);
      shadeAt.value.set(fx, -fz);
      // (the steel has the picture's shade round its foot only until the eye has begun to turn: `MIRROR.until`)
      asPictured.value = 1 - ease(clamp01(k / MIRROR.until));
    };
    st.turn(0);
    const envRT = new THREE.CubeRenderTarget(FULL ? 1024 : 384, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    const envCam = new THREE.CubeCamera(0.5, 300, envRT);
    envCam.position.copy(F);
    /** Takes the all-round picture the steel mirrors (the cloister without the eye). Call with the stage at its own size. */
    st.takeEnv = () => {
      shadeStale = true;
      st.castShade();
      eye.visible = false;
      forSteel.value = 1;
      envCam.update(E.renderer, scene);
      forSteel.value = 0;
      eye.visible = true;
    };
    const V = normalize(cameraPosition.sub(positionWorld));
    /**
     * What a mirror at this point of the place gives back along the way `R` (both in the place's frame). If the way
     * lands on the gravel inside the wall, the gravel there, worked out afresh. Otherwise the all-round picture, read
     * in the direction of the point of the wall the way arrives at (the picture is taken from the middle of the
     * place, the steel stands off it); what passes over the wall's top is far off (sky, the far land, the glow under
     * the sun), and is read along the way itself, wherever it is seen from. (Until the sky had anything in it but
     * blue, everything under 24 m was read as wall: the far land then stood in the steel twice as high as it is.)
     */
    const mirrored = (P, R, soften = null) => {
      const tG = float(GY).sub(P.y).div(R.y.min(-1e-4));
      const hitG = P.add(R.mul(tG));
      const onGravel = R.y.lessThan(-1e-3).and(length(vec2(hitG.x, hitG.z.sub(WZ))).lessThan(WR - 0.35));
      const o = vec2(P.x, P.z.sub(WZ)), dir = vec2(R.x, R.z);
      const qa = dot(dir, dir).max(1e-6), qb = dot(o, dir), qc = dot(o, o).sub(WR * WR);
      const hitW = P.add(R.mul(qb.negate().add(sqrt(qb.mul(qb).sub(qa.mul(qc)).max(0))).div(qa)));
      const topW = mix(float(2.6), float(14.85), tallU(hitW.x.div(WR), hitW.z.sub(WZ).div(WR))); // (the wall's top there, reckoned plainly)
      const toward = normalize(mix(normalize(hitW), R, smoothstep(0.3, 1.8, hitW.y.sub(GY).sub(topW))));
      const far = cubeTexture(envRT.texture, inWorld(toward));
      // (`soften`: how many steps softer than the card would choose to read the all-round picture)
      return onGravel.select(groundCol(hitG.x, hitG.z, true), (soften === null ? far : far.bias(soften)).rgb);
    };
    /** What the picture's last step leaves of a colour written here (the reverse of `shownAs`). */
    const asShown = (c) => {
      const m = min(min(c.r, c.g), c.b).max(0);
      return c.sub(m.lessThan(0.08).select(m.sub(m.mul(m).mul(6.25)), float(0.04))).max(0);
    };
    // How the steel deepens what it gives back: each colour, as it is shown, raised to this power and then
    // strengthened a little. Read off the picture: its sunlit gravel is #B29684 seen straight and #A17F5F in the
    // steel's lower band. So what is light and warm stays so, what is dark goes to near black (the picture's dark
    // bronze and black), and a clear sky comes back as deep steel blue. (Before: everything times a pale blue.)
    // And a faint gold of its own: by the same pair the steel keeps eight tenths of the red, seven of the green
    // and half of the blue, which the deepening alone does not give.
    const STEEL = { deep: 1.4, gain: 1.1, tint: vec3(1.0, 0.94, 0.8) };
    /**
     * Polished steel: a mirror of the cloister, deeper than what it mirrors, with the sun's own flare.
     * `open`: how much of the round about the point can see (the hollow inside is dark); `inner`: 1 on the skin's inside.
     */
    const steelLook = (open = float(1), inner = float(0)) => {
      const Rw = reflect(V.negate(), normalWorld);
      const P = placeAt(positionWorld), R = inPlace(Rw);
      const hot = max(dot(Rw, sunW), 0);
      // (the card chooses how fine to read the all-round picture: read at one set fineness, a strongly curved part,
      // which gathers a wide sweep of the place into a few pixels, showed every stone of the wall as grain)
      // (The inside, and whatever is shut in, gives back mostly its own hollow: very soft, and dark. One reading
      // of the all-round picture serves for both: it is read softer the more shut in the point is. There were two,
      // on every pixel of steel.)
      const shut = max(inner.mul(0.9), smoothstep(0.7, 0.18, open));
      const shown = asShown(mirrored(P, R, shut.mul(6)));
      const got = pow(shown, vec3(STEEL.deep)).mul(STEEL.gain).mul(STEEL.tint);
      const hollow = mix(shown, vec3(dot(shown, vec3(0.3, 0.55, 0.15))).mul(vec3(1.05, 0.95, 0.8)), 0.7).mul(0.22);
      const seen = mix(got, hollow, shut);
      return shownAs(seen.add(SUNC.mul(pow(hot, 30000).mul(6)).mul(shut.oneMinus()))).mul(st.k);
    };
    const marks = attribute('marks', 'vec4');
    const steel = new THREE.MeshBasicNodeMaterial();
    steel.colorNode = steelLook(marks.x, marks.y);
    const body = new THREE.Mesh(eyeGeo, steel);
    eyeIn.add(body);
    st.parts = { eye, body };

    /* ── the iris ── */
    // A funnel of fine silver filigree, from the rim back to the ring round the dark middle, as the picture's: a row
    // of small beads round the inside of the rim; out of it a close fringe of roots that arch over and meet; from
    // there a net of thin wire that parts and joins again in long leaves and loops; wires that cross over the
    // rest, and a few that run round; then fine straight threads to a thin bright beaded ring. Behind it a floor of dark
    // polished metal in small flat panes with dark lines between, a patch of them blue on the eye's far side (the
    // tenth round). Round wire, each catching the light on its own back, standing clear of the floor (as you fall
    // in, the wires stream past before it).
    // The wire is as if drawn out by hand: it sways and jogs aside, is stout and webbed where it joins and thin
    // between, is tied to its neighbours by short threads, and is streaked with short white lights (the ninth round).
    // How many, how bright and where was set against the picture ring by ring and part by part
    // (tools/descent_iris_sheet.py: `count`, `parts`, `spread`, `cuts`, `zoom`, `floor`). BUILD.md, world 3, "The
    // lens: the iris", "The lens: the iris's kinks and glints" and "The lens: the iris's floor".
    // (Before this: 62 stout wires forking to the two rings, with spokes. Before that: lines drawn on a flat disc.)
    const IR = EYE.iris;
    {
      let seed = 31;
      const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      // Every wire is a flat ribbon two triangles to a length, which the card turns to face you and shades as the round
      // wire it stands for (`silver`, below); every bead a small flat disc, shaded as a ball. For each point: where the
      // wire's middle runs, which way it runs (`along`), how stout it is there, its own tone and whether it is a bead
      // (`wide`), and which edge of the ribbon, or which point of the disc's rim, the point is (`corner`).
      // (They were true round tubes of four to six sides: a hundred thousand slivers each under a pixel wide, which
      // cost the card more than everything else in the eye's face together.)
      const pos = [], alo = [], wid = [], cor = [], idx = [];
      let nWires = 0, nBeads = 0, nWebs = 0, nTies = 0;
      // How the light falls across the iris (`silver`, below): brightest on the side near you as you arrive and at its
      // foot, dim at its top and on its far side (the first two: across, and up); the fourth lifts top and foot a
      // little against the two sides. `litAt`: how bright, at the angle `an` round it.
      const LIT = [-0.6, -0.48, -0.19, 0.07];
      const litAt = (an) => Math.exp(LIT[0] * Math.cos(an) + LIT[1] * Math.sin(an) + LIT[2] + LIT[3] * (Math.sin(an) ** 2 - Math.cos(an) ** 2));
      const tmpN = new THREE.Vector3(), tmpT = new THREE.Vector3();
      const cone = new THREE.Vector3(IR.pupilZ, 0, IR.r - IR.pupilR).normalize(); // (the funnel's own way out, at the angle nought)
      /** A point of the funnel: `f` nought at the rim, one at the inner ring; `an` round it; `lift` proud of it. */
      const at = (f, an, lift, out) => {
        const r = IR.r + (IR.pupilR - IR.r) * f, cs = Math.cos(an), sn2 = Math.sin(an);
        tmpN.set(cone.x * cs, cone.x * sn2, cone.z);
        return out.set(r * cs, r * sn2, IR.pupilZ * f).addScaledVector(tmpN, lift);
      };
      /** One wire along a line of points [{f, an, lift, w}] (a point may have a tone of its own). */
      const tube = (line, tone = 1) => {
        nWires++;
        const base = pos.length / 3, n = line.length;
        const pts = line.map((p) => at(p.f, p.an, p.lift, new THREE.Vector3()));
        for (let i = 0; i < n; i++) {
          tmpT.subVectors(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]).normalize();
          for (const side of [-1, 1]) {
            pos.push(pts[i].x, pts[i].y, pts[i].z);
            alo.push(tmpT.x, tmpT.y, tmpT.z);
            wid.push(line[i].w, line[i].tone ?? tone, 0);
            cor.push(side, 0);
          }
        }
        for (let i = 0; i < n - 1; i++) {
          const a = base + i * 2;
          idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3);
        }
      };
      /** A small ball of silver: a bead. (A disc of eight sides, a little larger than the ball, so that the ball lies within it.) */
      const ballAt = new THREE.Vector3(), RIM = 8, OUT = 1 / Math.cos(PI / RIM);
      const ball = (f, an, lift, r, tone = 1) => {
        nBeads++;
        const base = pos.length / 3;
        at(f, an, lift, ballAt);
        for (let k = 0; k <= RIM; k++) {
          pos.push(ballAt.x, ballAt.y, ballAt.z);
          alo.push(-Math.sin(an), Math.cos(an), 0);
          wid.push(r, tone, 1);
          if (k) cor.push(Math.cos((k / RIM) * 2 * PI) * OUT, Math.sin((k / RIM) * 2 * PI) * OUT);
          else cor.push(0, 0);
          if (k) idx.push(base, base + k, base + 1 + (k % RIM));
        }
      };
      /** A fine ring all the way round at one depth of the funnel. `even`: as bright as this all the way round. */
      const hoop = (f, lift, w, even = 0) => {
        const n = FULL ? 220 : 120, line = [];
        for (let k = 0; k <= n; k++) {
          const an = (k / n) * 2 * PI;
          line.push({ f, an, lift, w, tone: even ? even / litAt(an) : undefined });
        }
        tube(line, 0.9);
      };

      const ez = (t) => t * t * (3 - 2 * t);
      const wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI)); // (an angle, brought to within half a turn of nought)
      // (the lighter level has no smoothing over time, and a wire finer than its pixels breaks into dots: fewer there, each stouter)
      const STOUT = FULL ? 1 : 1.5;
      const HOT = FULL ? 3 : 2; // (how much brighter than its wires a knot that catches the light is)
      const SEG = FULL ? 8 : 6; // (how many even lengths to a wire between two joins, before its corners are put in)
      // How many: counted off the picture along rings of its iris (bright lines crossing each ring: some 140 in its
      // outer third, 125 at its middle, 100 toward the dark middle; counted the same way, ours show about two in
      // three of the wires that are there, the rest lying too close to tell apart).
      const HOW = FULL
        ? { roots: 236, rows: [118, 96, 84], two: [0.5, 0.9], ends: 150, beads: 420, ribs: 0.45, over: 26, round: 16, ties: 180 }
        : { roots: 96, rows: [46, 36, 34], two: [0.45, 0.9], ends: 64, beads: 200, ribs: 0.2, over: 8, round: 5, ties: 50 };
      // Where the rows of joins lie, from the rim's inner ring to the ring round the dark middle, and how far a join
      // may lie from its row (the first row's lie anywhere in the outer third: the roots' arches are of every height).
      const LEV = [0.075, 0.26, 0.46, 0.66, 1], SPREAD = [0, 0.22, 0.16, 0.1, 0];
      const U = (2 * PI) / 100; // (about a join's room round the iris: sways and corners are measured by it)
      // (how stout a wire is where it runs into a join; between joins it is drawn out thinner: `thin`, in `strand`)
      const wireW = () => (0.0085 + 0.0155 * rnd() ** 2) * STOUT;
      const row = (n, f0, jf, phase, lo, hi) => {
        const out = [];
        for (let i = 0; i < n; i++) out.push({ f: f0 + (rnd() - 0.5) * jf, an: ((i + phase + (rnd() - 0.5) * 0.7) / n) * 2 * PI, lift: lo + (hi - lo) * rnd(), w: wireW(), n: 0, big: 0, out: [], inc: [] });
        return out;
      };
      const rows = [row(HOW.roots, LEV[0], 0, 0, 0.012, 0.012)];
      HOW.rows.forEach((n, i) => rows.push(row(n, LEV[i + 1], SPREAD[i + 1], (i % 2) * 0.5, 0.016, 0.1)));
      rows.push(row(HOW.ends, 1, 0, 0, 0.012, 0.012));
      const NR = HOW.rows.length;
      /** The two of a row that `a` stands between, and how far round each is from it. */
      const between = (a, B) => {
        let l = null, r = null, dl = 9, dr = 9;
        for (const b of B) {
          const d = wrap(b.an - a.an);
          if (d <= 0 && -d < dl) { dl = -d; l = b; }
          if (d > 0 && d < dr) { dr = d; r = b; }
        }
        return { l, r, dl, dr };
      };
      /**
       * One wire from join `a` to join `b`, as the picture's wires go: not evenly, but as if drawn out by hand. It
       * sways a little from side to side (`sway`), jogs sharply aside once or twice (`kinks`, some with a knot of
       * silver at the corner), and is stout where it runs into a join and drawn out thin between (`thin`: how thin,
       * as a share of its ends). `bend(t)`: how much of the way round it has gone at `t` of the way in (a wire that
       * leaves and arrives straight in makes, with its fellow, a pointed leaf; one that leaves and arrives aslant,
       * a long loop). `bow`: how far it rises between its ends. Brighter the stouter it is.
       */
      const strands = [];
      const strand = (a, b, { bend = ez, bow = 0, w0 = a.w, w1 = b.w, seg = SEG, sway = 1, kinks = 2, thin = 0.24 + 0.4 * rnd(), tone = null } = {}) => {
        const da = wrap(b.an - a.an);
        const s1 = (rnd() - 0.5) * 0.52 * U * sway, k1 = 2 + Math.floor(rnd() * 2);
        const s2 = (rnd() - 0.5) * 0.2 * U * sway, k2 = 4 + Math.floor(rnd() * 3), p2 = rnd() * 2 * PI;
        const ks = [];
        for (let i = 0; i < kinks; i++) if (rnd() < 0.4) ks.push({ t: 0.2 + 0.6 * rnd(), h: 0.035 + 0.045 * rnd(), k: (rnd() < 0.5 ? -1 : 1) * (0.22 + 0.4 * rnd()) * U * sway });
        const wm = Math.min(w0, w1) * thin;
        const at = (t) => {
          let off = s1 * Math.sin(PI * k1 * t) + s2 * Math.sin(PI * k2 * t + p2) * Math.sin(PI * t), knot = 0;
          // (a corner is a jog: the wire has been drifting a little to one side, and there it steps back)
          for (const q of ks) {
            off += q.k * (ez(clamp01((t - q.t + q.h) / (2 * q.h))) - t);
            knot = Math.max(knot, Math.max(0, 1 - Math.abs(t - q.t) / q.h));
          }
          return { f: a.f + (b.f - a.f) * t, an: a.an + da * bend(t) + off, lift: a.lift + (b.lift - a.lift) * ez(t) + bow * Math.sin(PI * t) + 0.012 * knot, w: (wm + ((t < 0.5 ? w0 : w1) - wm) * (2 * t - 1) ** 2) * (1 + 0.45 * knot) };
        };
        // (its points: the even ones, and three at each corner, so that the corner is a corner)
        const ts = [];
        for (let k = 0; k <= seg; k++) ts.push(k / seg);
        for (const q of ks) ts.push(q.t - q.h, q.t, q.t + q.h);
        ts.sort((x, y) => x - y);
        const line = [];
        let last = -1;
        for (const t of ts) if (t - last > 0.028 || t === 1) {
          if (t === 1 && 1 - last <= 0.028) line.pop();
          line.push(at(t));
          last = t;
        }
        const stout = clamp01((Math.max(w0, w1) / STOUT - 0.0085) / 0.0155);
        const tn = tone ?? 0.18 + 1.36 * (0.6 * stout + 0.4 * rnd()) ** 1.25;
        tube(line, tn);
        // a knot of silver at most of its corners; some catch the light
        for (const q of ks) if (rnd() < 0.35) {
          const p = at(q.t);
          ball(p.f, p.an, p.lift, p.w * 1.2, rnd() < 0.35 ? HOT : tn);
        }
        a.n++;
        b.n++;
        a.big = Math.max(a.big, w0);
        b.big = Math.max(b.big, w1);
        const s = { a, b, at, tone: tn, id: strands.length };
        strands.push(s);
        return s;
      };
      // (three ways a wire of the net may go from join to join: leaving and arriving straight in; leaving and arriving
      // aslant; and straight across)
      const BENDS = [ez, (t) => t + 0.1 * Math.sin(2 * PI * t), (t) => t];
      const anyBend = () => BENDS[rnd() < 0.4 ? 0 : rnd() < 0.67 ? 1 : 2];
      // the roots: a close fringe standing all round the rim's inner ring; each runs straight in and then leans over
      // to a join of the first row, so that two or three make a pointed arch
      for (const a of rows[0]) {
        const { l, r, dl, dr } = between(a, rows[1]), two = rnd() < 0.12;
        const w0 = (0.0088 + 0.0046 * rnd()) * STOUT;
        const root = (b) => b.inc.push(strand(a, b, { bend: (t) => t ** 2.3, w0, w1: Math.min(b.w, 0.013 * STOUT), bow: 0.02 * rnd(), sway: 0.55, kinks: 1, thin: 0.55 + 0.35 * rnd() }));
        if (two || dl <= dr) root(l);
        if (two || dr < dl) root(r);
      }
      // the net: every join of a row gives a wire to one or both of the two joins of the next row it stands between
      for (let i = 1; i < NR; i++) {
        const net = (a, b) => {
          const s = strand(a, b, { bend: anyBend(), bow: (rnd() - 0.5) * 0.06 });
          a.out.push(s);
          b.inc.push(s);
        };
        for (const a of rows[i]) {
          const { l, r, dl, dr } = between(a, rows[i + 1]), two = rnd() < HOW.two[i - 1];
          if (two || dl <= dr) net(a, l);
          if (two || dr < dl) net(a, r);
        }
        // (and none of the next row is left without one)
        for (const b of rows[i + 1]) if (!b.n) {
          const { l, r, dl, dr } = between(b, rows[i]);
          net(dl <= dr ? l : r, b);
        }
      }
      // a fine wire down the middle of many a mesh, from the join at its outer point to the one at its inner
      for (const a of rows[1]) if (rnd() < HOW.ribs) {
        const { l, r, dl, dr } = between(a, rows[NR]);
        strand(a, dl <= dr ? l : r, { bow: 0.02 + 0.05 * rnd(), w0: 0.0072 * STOUT, w1: 0.0072 * STOUT, seg: SEG + 4, sway: 1.2, thin: 0.75 });
      }
      // the threads: from each place on the ring round the dark middle a fine wire runs straight out, and only at
      // its outer end leans over to a join of the last row (these are the picture's finer, straighter threads: they
      // sway a little, and turn no corners)
      for (const b of rows[NR + 1]) {
        const { l, r, dl, dr } = between(b, rows[NR]), two = rnd() < 0.1;
        const w1 = (0.007 + 0.0027 * rnd()) * STOUT;
        const thread = (a) => a.out.push(strand(a, b, { bend: (t) => 1 - (1 - t) ** 3, w0: Math.min(a.w, 0.012 * STOUT), w1, sway: 0.3, kinks: 0, thin: 0.6 + 0.3 * rnd() }));
        if (two || dl <= dr) thread(l);
        if (two || dr < dl) thread(r);
      }
      // wires that cross over the rest: from a join to one of the next row two or three places round, riding high
      for (let i = 0; i < HOW.over; i++) {
        const ra = 1 + Math.floor(rnd() * (NR - 1)), A = rows[ra], B = rows[ra + 1];
        const a = A[Math.floor(rnd() * A.length)];
        const want = a.an + (rnd() < 0.5 ? -1 : 1) * (2 + rnd() * 1.5) * ((2 * PI) / B.length);
        const b = B.reduce((best, c) => (Math.abs(wrap(c.an - want)) < Math.abs(wrap(best.an - want)) ? c : best));
        strand(a, b, { bow: 0.04 + 0.04 * rnd(), w0: 0.0075 * STOUT, w1: 0.0075 * STOUT, sway: 0.8, kinks: 1, thin: 0.8 });
      }
      // and a few that run round, from a join to one some places along its own row
      for (let i = 0; i < HOW.round; i++) {
        const R = rows[1 + Math.floor(rnd() * NR)], j = Math.floor(rnd() * R.length), a = R[j], b = R[(j + 2 + Math.floor(rnd() * 4)) % R.length];
        const da = wrap(b.an - a.an), sag = (rnd() - 0.5) * 0.09, line = [];
        const n = SEG + 6;
        for (let k = 0; k <= n; k++) {
          const t = k / n;
          line.push({ f: a.f + (b.f - a.f) * t + sag * Math.sin(PI * t) + (rnd() - 0.5) * 0.012 * Math.sin(PI * t), an: a.an + da * t, lift: a.lift + (b.lift - a.lift) * t + 0.05 * Math.sin(PI * t), w: 0.007 * STOUT });
        }
        tube(line, 0.6 + 0.4 * rnd());
      }
      // Where two wires leave a join side by side, or come into one, the silver has run together between them: a web
      // in the crotch, as wide as the two are apart, as far as they are not yet far apart (`G`).
      const webOf = (A, B, from) => {
        const G = (0.009 + 0.008 * rnd()) * STOUT, line = [];
        const gap = (t) => {
          const p = A.at(t), q = B.at(t);
          return { p, q, sep: ((IR.r + (IR.pupilR - IR.r) * p.f) * Math.abs(wrap(p.an - q.an))) / 2 };
        };
        let reach = 0;
        for (let d = 0.04; d <= 0.24; d += 0.04) {
          if (gap(from ? 1 - d : d).sep > G) break;
          reach = d;
        }
        if (reach < 0.08) return;
        for (let k = 0; k <= 3; k++) {
          const d = (reach * k) / 3, { p, q, sep } = gap(from ? 1 - d : d);
          line.push({ f: (p.f + q.f) / 2, an: p.an + wrap(q.an - p.an) / 2, lift: (p.lift + q.lift) / 2 - 0.004, w: Math.max(sep, Math.min(p.w, q.w) * 0.6) });
        }
        tube(line, (A.tone + B.tone) * 0.45);
        nWebs++;
      };
      for (let i = 1; i <= NR; i++) for (const a of rows[i]) {
        for (let k = 0; k + 1 < a.out.length; k++) webOf(a.out[k], a.out[k + 1], false);
        for (let k = 0; k + 1 < a.inc.length; k++) if (a.inc[k].a !== a.inc[k + 1].a && rnd() < 0.45) webOf(a.inc[k], a.inc[k + 1], true);
      }
      // Short threads tie a wire to its neighbour here and there, at any slant: the rungs of the picture's net.
      {
        const NBIN = 400, bins = Array.from({ length: NBIN }, () => []);
        const binOf = (an) => ((Math.floor((an / (2 * PI)) * NBIN) % NBIN) + NBIN) % NBIN;
        const places = [];
        for (const s of strands) for (const t of [0.2, 0.35, 0.5, 0.65, 0.8]) {
          const p = s.at(t);
          p.id = s.id;
          places.push(p);
          bins[binOf(p.an)].push(p);
        }
        let made = 0;
        for (let tries = 0; tries < HOW.ties * 6 && made < HOW.ties; tries++) {
          const p = places[Math.floor(rnd() * places.length)], b0 = binOf(p.an), near = [];
          for (let d = -5; d <= 5; d++) for (const q of bins[(b0 + d + NBIN) % NBIN]) {
            const da = Math.abs(wrap(q.an - p.an));
            if (q.id !== p.id && da > 0.012 && da < 0.075 && Math.abs(q.f - p.f) < 0.075) near.push(q);
          }
          if (!near.length) continue;
          const q = near[Math.floor(rnd() * near.length)], da = wrap(q.an - p.an), sag = (rnd() - 0.5) * 0.03, w = (0.0042 + 0.0025 * rnd()) * STOUT, line = [];
          for (let k = 0; k <= 3; k++) {
            const t = k / 3;
            line.push({ f: p.f + (q.f - p.f) * t + sag * Math.sin(PI * t), an: p.an + da * t, lift: p.lift + (q.lift - p.lift) * t + 0.006 * Math.sin(PI * t), w: w * (1 + 0.8 * (2 * t - 1) ** 2) });
          }
          tube(line, 0.3 + 0.3 * rnd());
          made++;
          nTies++;
        }
      }
      // (each join is rounded off with a small ball as stout as the wires that run into it; at one in four the silver
      // catches the light: a bright point, as all over the picture's)
      for (let i = 1; i <= NR; i++) for (const a of rows[i]) if (a.n) ball(a.f, a.an, a.lift, a.big * 1.05, rnd() < 0.25 ? HOT : 0.9);
      // the rim: a fine ring, a row of small beads all round inside it, a second fine ring, and out of that the roots
      hoop(0.004, 0.014, 0.011 * STOUT);
      for (let i = 0; i < HOW.beads; i++) ball(0.038, ((i + 0.5 + (rnd() - 0.5) * 0.3) / HOW.beads) * 2 * PI, 0.014, (FULL ? 0.014 : 0.025) * (0.7 + 0.6 * rnd()), 0.7 + 0.6 * rnd());
      hoop(LEV[0], 0.012, 0.011 * STOUT);
      // the ring round the dark middle: thin and bright all the way round, with a small bead where each thread comes in
      hoop(1, 0.014, 0.0165 * STOUT, 1.2);
      for (const b of rows[NR + 1]) ball(0.985, b.an, 0.016, 0.0155 * STOUT, 1.05 / litAt(b.an));

      const wires = new THREE.BufferGeometry();
      wires.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      wires.setAttribute('along', new THREE.Float32BufferAttribute(alo, 3));
      wires.setAttribute('wide', new THREE.Float32BufferAttribute(wid, 3));
      wires.setAttribute('corner', new THREE.Float32BufferAttribute(cor, 2));
      wires.setIndex(idx);
      wires.computeBoundingSphere();
      st.irisCount = { wires: nWires, webs: nWebs, ties: nTies, beads: nBeads, points: pos.length / 3, triangles: idx.length / 3 }; // (`wires` counts webs and ties too)
      /**
       * Silver wire, and silver beads. The card stands each ribbon square to your eye and as wide as the wire is
       * stout, but never finer than a pixel and a quarter (finer than that a wire breaks into dots as the eye turns):
       * such a wire is drawn that wide and as much dimmer instead. Across the ribbon the wire's round back is worked
       * out, and from it what a polished wire gives: its own pale silver, bright along its back and darker at its
       * edges; what its mirror gathers of the place (the sunlit gravel's warmth where it looks down, the sky's blue
       * where it looks up: reckoned, not read from the all-round picture, which cost as much again as drawing the
       * wires at all); and its glints.
       * The glints (`LAMPS`, `GLINT`): a polished wire gives a bright thing back only along the stretch that lies
       * square to the line half way between your eye and that thing, so a wire that turns corners is streaked with
       * short white lights, which run along it as the eye turns. Three bright things streak it: the sun, the pale
       * sky overhead, and the sunlit gravel and wall on your right (all in one warm white: a streak is a pixel or two
       * wide, and its colour could not be told). A bead or a knot gives the sun back as a point.
       * A streak is found at the wire's points and carried along it, and is the same right across the wire (a true
       * one would be a line finer than a pixel, and would flicker).
       * The picture's soft contact shadow is not for these: worked out on wire a pixel or two across it came out as
       * black specks all over the silver. So for that layer the wire only faces the eye.
       */
      // (the lighter level's glow takes hold of anything bright: its silver is a little dimmer)
      const SILVER = { own: FULL ? 0.46 : 0.38, gathers: FULL ? 1 : 0.85, gravel: vec3(0.32, 0.24, 0.17), sky: vec3(0.11, 0.15, 0.21), least: FULL ? 1.25 : 1.6, endOn: 0.5 };
      const GLINT = { streak: FULL ? 2.3 : 1.2, tight: 60, point: FULL ? 16 : 9, tint: vec3(1.0, 0.92, 0.84) };
      const upP = new THREE.Vector3(0, 1, 0).applyEuler(st.g.rotation), upW = vec3(upP.x, upP.y, upP.z); // (the place's own upright)
      // (the bright things a polished wire gives back, as ways to them in the place's own frame, and how bright each is)
      const LAMPS = [
        { to: SUN.clone(), lit: 1 },
        { to: new THREE.Vector3(0.3, 0.86, 0.42), lit: 0.56 },
        { to: new THREE.Vector3(0.72, -0.38, 0.58), lit: 0.62 },
      ].map(({ to, lit }) => {
        const w = to.normalize().applyEuler(st.g.rotation);
        return { to: vec3(w.x, w.y, w.z), lit };
      });
      const silver = () => {
        const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
        const wide = attribute('wide', 'vec3'), corner = attribute('corner', 'vec2'), along = attribute('along', 'vec3');
        // (all of this in the iris's own frame and measure)
        const eye = modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz.sub(positionGeometry);
        const away = length(eye), toEye = eye.div(away);
        const across = normalize(cross(along, toEye).add(vec3(1e-6, 0, 0)));
        const toward = normalize(mix(cross(across, along), toEye, wide.z)); // (a wire's back is square to the wire; a bead's faces you)
        const up = cross(toward, across);
        const drawn = max(wide.x, E.pixelAngle.mul(away).mul(SILVER.least / 2));
        const placed = positionGeometry.add(across.mul(corner.x).add(up.mul(corner.y)).mul(drawn));
        m.positionNode = Fn(() => {
          positionPrevious.assign(placed); // (it moves as its wire moves: the smoothing over time needs to know)
          return placed;
        })();
        const world = (v) => modelWorldMatrix.mul(vec4(v, 0)).xyz;
        const aW = varying(normalize(world(across))), uW = varying(normalize(world(up))), tW = varying(normalize(world(toward)));
        const eyeW = normalize(world(toEye)), runW = normalize(world(along));
        const Vw = varying(eyeW);
        // (a wire's streaks, found at its points and carried along it as one number: how bright; a bead carries -1 in
        // its place. One number, not a colour and a mark: each thing carried is paid for on every pixel of wire.)
        let streakAt = float(0);
        for (const lamp of LAMPS) {
          const d = dot(runW, normalize(eyeW.add(lamp.to)));
          streakAt = streakAt.add(pow(d.mul(d).oneMinus().max(0), GLINT.tight).mul(lamp.lit));
        }
        const sb = varying(streakAt.mul(GLINT.streak).mul(wide.z.oneMinus()).sub(wide.z));
        const streak = max(sb, 0), bead = max(sb.negate(), 0);
        // Where round the iris a wire is: the picture's silver is brightest on the side near you and at its foot, and
        // dim at its top and on its far side (the low sun rakes across it; the lit gravel throws light up into its
        // foot). And a wire seen along its length mirrors more than one seen square on, as polished metal does.
        const where = normalize(positionGeometry.xy.add(vec2(1e-5, 0)));
        const lit = exp(where.x.mul(LIT[0]).add(where.y.mul(LIT[1])).add(LIT[2]).add(where.y.mul(where.y).sub(where.x.mul(where.x)).mul(LIT[3])));
        const endOn = dot(along, toEye).mul(wide.z.oneMinus());
        const c = varying(corner), k = varying(wide.x.div(drawn).mul(wide.y).mul(lit)), sheen = varying(endOn.mul(endOn).mul(SILVER.endOn));
        const Nw = aW.mul(c.x).add(uW.mul(c.y)).add(tW.mul(sqrt(float(1).sub(dot(c, c).min(1))))); // (of length one near enough: the three stand square to one another)
        const nv = max(dot(Nw, Vw), 0);
        const Rw = Nw.mul(nv.mul(2)).sub(Vw); // (the way its mirror looks)
        const high = dot(Rw, upW);
        // (a bead's point of light: the sun, where the bead's mirror looks straight at it. Only the sun: the other two
        // bright things would be two more reckonings on every pixel of wire, for points too small to tell apart.)
        const hot = max(dot(Rw, LAMPS[0].to), 0), h2 = hot.mul(hot), h4 = h2.mul(h2), h8 = h4.mul(h4);
        const glints = GLINT.tint.mul(streak.mul(nv).mul(nv).add(h8.mul(h8).mul(bead).mul(GLINT.point)));
        const gathered = SILVER.gravel.mul(smoothstep(-0.1, -0.6, high)).add(SILVER.sky.mul(smoothstep(0.1, 0.6, high))).mul(SILVER.gathers);
        m.colorNode = C('#E6DCCB').mul(SILVER.own).add(gathered).mul(nv.mul(0.75).add(0.25).add(sheen)).add(glints).mul(k).mul(st.k);
        if (FULL) {
          faceTheEye(m);
          m.mrtNode.outputNodes.velocity = velocity;
        }
        return m;
      };
      const web = new THREE.Mesh(wires, silver());
      // the short tube of the ring round the dark middle (its far wall catches the light)
      const tubeM = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
      // (a warm bronze, lightest where it faces you: in the picture a tan crescent on the far side of the dark middle)
      tubeM.colorNode = shownAs(C('#9A7F62').mul(pow(max(dot(normalWorld.mul(faceDirection), V), 0), 0.8).mul(0.95).add(0.12))).mul(st.k);
      const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(IR.pupilR, IR.pupilR * 0.98, 0.26, FULL ? 96 : 48, 1, true), tubeM);
      ferrule.rotation.x = PI / 2;
      ferrule.position.z = IR.pupilZ - 0.13;
      // the small star at the middle of the dark: four long thin points and four short, and the fine thread it hangs by
      // (it is as it was before the wires were made again: its points are thrown by dice of their own, taken up
      // where the old wires left theirs, so that nothing done to the wires changes it)
      let starSeed = FULL ? 1992104358 : 428324580;
      const starRnd = () => (starSeed = (starSeed * 16807) % 2147483647) / 2147483647;
      const sp = [], sn3 = [], si = [];
      const spike = (dir, L, w) => {
        const b0 = sp.length / 3;
        const side = new THREE.Vector3(0, 0, 1).cross(dir).normalize(), upv = new THREE.Vector3(0, 0, 1);
        [[side, 1], [upv, 1], [side, -1], [upv, -1]].forEach(([v, s]) => {
          sp.push(v.x * w * s, v.y * w * s, v.z * w * s);
          sn3.push(v.x * s, v.y * s, v.z * s);
        });
        sp.push(dir.x * L, dir.y * L, dir.z * L);
        sn3.push(dir.x, dir.y, dir.z);
        for (let k = 0; k < 4; k++) si.push(b0 + k, b0 + ((k + 1) % 4), b0 + 4);
      };
      for (let i = 0; i < 8; i++) {
        const an = 0.5 + (i / 8) * 2 * PI + (starRnd() - 0.5) * 0.25, L = i % 2 ? 0.06 + 0.035 * starRnd() : 0.16 + 0.085 * starRnd();
        spike(new THREE.Vector3(Math.cos(an), Math.sin(an), 0), L, 0.017);
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
      starGeo.setAttribute('normal', new THREE.Float32BufferAttribute(sn3, 3));
      starGeo.setIndex(si);
      const starM = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
      starM.colorNode = C('#D9D4C8').mul(1.25).mul(st.k);
      const star = new THREE.Mesh(starGeo, starM);
      star.position.z = IR.pupilZ;
      const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 1, 5, 1, true), starM);
      {
        const to = new THREE.Vector3(Math.cos(1.15) * IR.pupilR * 0.98, Math.sin(1.15) * IR.pupilR * 0.98, 0);
        thread.position.set(to.x / 2, to.y / 2, IR.pupilZ);
        thread.scale.y = to.length();
        thread.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().normalize());
      }
      // The iris's floor, close behind the wires: dark polished metal in small flat panes, as the picture's. Long
      // narrow slabs and small blocks, running in toward the dark middle; each of very nearly one tone, with a hard
      // edge, tipped a little its own way, so that each gives back its own part of the place (brown stone, tan
      // gravel, black); a dark line between pane and pane; and on the eye's far side, as you arrive, a patch of
      // panes of the sky's steel blue.
      // The blue is laid on, pane by pane, where the picture has it (the picture was asked place by place, in the
      // eye's own terms: tools/descent_iris_floor_probe.js), and it stays in those panes as the eye turns. (A true
      // mirror, as this floor was, turns the whole lower half of the floor blue once the eye faces you.) Where a
      // pane that is not one of the blue ones looks at the sky, it gives back a dark slate.
      const FLOOR = {
        tilt: 0.4, soft: 4, deep: 1.25, gain: 0.72, cap: 0.062, least: '#14110B', roof: 0.3, lean: 0.14,
        gap: 0.008, line: '#191611', // (half the dark line between two panes, in the eye's own measure; its colour)
        slate: '#1D242A', blue: '#30537A', // (what a pane that looks at the sky gives back; the far side's blue panes)
        // where the blue patch is: degrees round the iris from its far side (its middle; whole within; none beyond), and how far in
        far: { at: -4, whole: 14, none: 32, deep: [0.44, 0.68] },
      };
      const fp = [], fn = [], fmid = [], fpaint = [], fi = [], bp = [], bn = [], bi = [];
      let nPanes = 0, nBlue = 0;
      {
        const NA = FULL ? 104 : 72, LONG = FULL ? 1 : 1.4, SLANT = Math.hypot(IR.r - IR.pupilR, IR.pupilZ), DEG = PI / 180;
        const p = new THREE.Vector3(), n = new THREE.Vector3();
        const sstep = (e0, e1, x) => ez(clamp01((x - e0) / (e1 - e0)));
        /** How far a place of the floor lies in the far side's blue patch (1: well in it). */
        const farAt = (an, f) => (1 - sstep(FLOOR.far.whole * DEG, FLOOR.far.none * DEG, Math.abs(wrap(an - FLOOR.far.at * DEG)))) * (1 - sstep(FLOOR.far.deep[0], FLOOR.far.deep[1], f));
        // Strips running in toward the dark middle, of very uneven width (many narrow, some five times as wide),
        // their sides not straight but wandering a little; each cut across, aslant, at places of its own, into panes
        // of uneven length. So no two panes are alike, and none is a brick.
        const widths = [];
        for (let j = 0; j < NA; j++) widths.push(0.4 + 1.6 * rnd() ** 2);
        const all = widths.reduce((sum, w) => sum + w, 0);
        const sides = [];
        let a = 0;
        for (let j = 0; j < NA; j++) {
          const least = (Math.min(widths[j], widths[(j + NA - 1) % NA]) / all) * 2 * PI;
          sides.push({ a, sway: (rnd() - 0.5) * 0.5 * least, k: 1.5 + 3 * rnd(), ph: rnd() * 2 * PI });
          a += (widths[j] / all) * 2 * PI;
        }
        sides.push({ ...sides[0], a: 2 * PI });
        const sideAt = (j, f) => sides[j].a + sides[j].sway * Math.sin(PI * sides[j].k * f + sides[j].ph);
        for (let j = 0; j < NA; j++) {
          // (where it is cut across: how far in, on its one side and on its other)
          const cuts = [[-0.1, -0.1]];
          let c = -0.1;
          for (;;) {
            c += (0.1 + 0.3 * rnd() ** 1.4) * LONG;
            if (c > 0.93) break;
            const slant = (rnd() - 0.5) * 0.07;
            cuts.push([c - slant, c + slant]);
          }
          cuts.push([1, 1]);
          for (let b = 0; b + 1 < cuts.length; b++) {
            const q = [[sideAt(j, cuts[b][0]), cuts[b][0]], [sideAt(j + 1, cuts[b][1]), cuts[b][1]], [sideAt(j, cuts[b + 1][0]), cuts[b + 1][0]], [sideAt(j + 1, cuts[b + 1][1]), cuts[b + 1][1]]];
            const am = (q[0][0] + q[1][0] + q[2][0] + q[3][0]) / 4, fMid = (q[0][1] + q[1][1] + q[2][1] + q[3][1]) / 4, cs = Math.cos(am), sn2 = Math.sin(am);
            const base = fp.length / 3, ta = (rnd() - 0.5) * FLOOR.tilt, tb = (rnd() - 0.5) * FLOOR.tilt;
            n.set(cone.x * cs - sn2 * ta + cs * tb, cone.x * sn2 + cs * ta + sn2 * tb, cone.z).normalize();
            // its tone (half the panes dark, most of the rest of a middle tone, a few light); whether it is one of
            // the blue ones (three in four of those well inside the patch, fewer toward its edge); and how light a blue
            const t = rnd(), tone = t < 0.5 ? 0.55 + 0.4 * rnd() : t < 0.88 ? 0.85 + 0.6 * rnd() : 1.6 + 1.2 * rnd();
            const blue = rnd() < farAt(am, fMid) * 0.72 ? 1 : 0, bt = rnd();
            const blueTone = bt < 0.35 ? 0.4 + 0.2 * rnd() : bt < 0.8 ? 0.7 + 0.3 * rnd() : 1.05 + 0.3 * rnd();
            at(fMid, am, -0.028, p);
            const mid = [p.x, p.y, p.z], rMid = IR.r + (IR.pupilR - IR.r) * fMid;
            for (const [an, f] of q) {
              // (each corner drawn in toward the pane's middle, by the dark line's half width: but a small pane no
              // more than a third of the way)
              const dx = (am - an) * rMid, dy = (fMid - f) * SLANT, far = Math.hypot(dx, dy) || 1, pull = Math.min(FLOOR.gap * 1.4, far * 0.33) / far;
              at(f + (fMid - f) * pull, an + (am - an) * pull, -0.028, p);
              fp.push(p.x, p.y, p.z);
              fn.push(n.x, n.y, n.z);
              fmid.push(mid[0], mid[1], mid[2]);
              const sheen = 0.88 + 0.24 * rnd(); // (a pane is not quite of one tone from corner to corner)
              fpaint.push(tone * sheen, blue, blueTone * sheen);
            }
            fi.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
            nPanes++;
            nBlue += blue;
          }
        }
        // behind the panes, what shows between them: one dark funnel
        const NS = FULL ? 96 : 64;
        for (let j = 0; j <= NS; j++) {
          const an = (j / NS) * 2 * PI;
          for (const f of [-0.1, 1]) {
            at(f, an, -0.04, p);
            bp.push(p.x, p.y, p.z);
            bn.push(cone.x * Math.cos(an), cone.x * Math.sin(an), cone.z);
          }
          if (j < NS) bi.push(j * 2, j * 2 + 2, j * 2 + 1, j * 2 + 1, j * 2 + 2, j * 2 + 3);
        }
      }
      st.irisCount.panes = nPanes;
      st.irisCount.bluePanes = nBlue;
      const floorGeo = new THREE.BufferGeometry();
      floorGeo.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
      floorGeo.setAttribute('normal', new THREE.Float32BufferAttribute(fn, 3));
      floorGeo.setAttribute('mid', new THREE.Float32BufferAttribute(fmid, 3)); // (the middle of the pane a point belongs to)
      floorGeo.setAttribute('paint', new THREE.Float32BufferAttribute(fpaint, 3)); // (the pane's tone; whether it is a blue one; how light a blue)
      floorGeo.setIndex(fi);
      const fm = new THREE.MeshBasicNodeMaterial();
      {
        // (What a pane gives back is found once for the whole pane, at its middle, and is the same at its four
        // corners: a flat tone with a hard edge, as the picture's panes have (its `paint` differs a very little from
        // corner to corner, which is all the shading it has). Nothing is worked out on its pixels.)
        const mid = attribute('mid', 'vec3'), paint = attribute('paint', 'vec3');
        const midW = modelWorldMatrix.mul(vec4(mid, 1)).xyz;
        const Rw = normalize(reflect(normalize(midW.sub(cameraPosition)), normalWorld).add(upW.mul(FLOOR.lean))); // (leaning a little toward the sky)
        const back = asShown(cubeTexture(envRT.texture, Rw).level(FLOOR.soft).rgb);
        const deep = pow(back, vec3(FLOOR.deep)).mul(FLOOR.gain);
        const sky = smoothstep(0.04, 0.3, back.b.sub(back.r)); // (how much of what it gives back there is sky)
        // (bright things come back dimmed; and what looks straight up comes back dark: the picture's eye stands under
        // a vault, ours under the open sky)
        const stone = deep.div(deep.div(FLOOR.cap).add(1)).mul(STEEL.tint);
        const plain = mix(stone, C(FLOOR.slate), sky).mul(mix(float(1), float(FLOOR.roof), smoothstep(0.45, 0.85, dot(Rw, upW)))).add(C(FLOOR.least)).mul(paint.x);
        // (the lighter level has a third of the wires, so more of the floor shows between them: it is drawn a little
        // lighter there, or the whole iris comes out too dark)
        fm.colorNode = varying(shownAs(mix(plain, C(FLOOR.blue).mul(paint.z), paint.y).mul(FULL ? 1 : 1.45))).mul(st.k);
      }
      const floor = new THREE.Mesh(floorGeo, fm);
      const backGeo = new THREE.BufferGeometry();
      backGeo.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
      backGeo.setAttribute('normal', new THREE.Float32BufferAttribute(bn, 3));
      backGeo.setIndex(bi);
      const backM = new THREE.MeshBasicNodeMaterial();
      backM.colorNode = shownAs(C(FLOOR.line)).mul(st.k);
      const backing = new THREE.Mesh(backGeo, backM);
      // behind the dark middle: the backdrop's own warm black (so that nothing changes when the eye is let go; what
      // you fall toward shows before it), with a dark glass round it that gives back a little of the sky
      const dm = new THREE.MeshBasicNodeMaterial();
      {
        const Rw = reflect(V.negate(), normalWorld);
        const sheen = cubeTexture(envRT.texture, Rw).level(4).rgb.mul(0.16).add(C('#0A1418'));
        dm.colorNode = mix(warmBlack(normalize(positionWorld.sub(cameraPosition))), sheen.mul(st.k), smoothstep(IR.pupilR * 0.92, IR.pupilR * 1.25, length(positionLocal.xy)));
      }
      const dark = new THREE.Mesh(new THREE.CircleGeometry(3.02, 96), dm);
      dark.position.z = IR.pupilZ - 0.27;
      eyeIn.add(web, ferrule, star, thread, floor, backing, dark);
      st.parts.iris = { web, floor, backing, ferrule, star };
    }
  }

  // 1. Skin, as dense carved ornament: plates and whorls in fine gold, and one pore you go down
  const skinT = skinRelief(FULL ? 1024 : 512);
  const SKIN_REPEAT = 31; // the picture of the relief lies this many of the stage's units across, and repeats
  {
    const st = stage('skin', { out: 4.5, gone: 12 });
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionLocal.xy;
    const r = length(p);
    const rel = texture(skinT, p.div(SKIN_REPEAT));
    // each plate is a boss with its own rings; between plates a furrow, and fine lines lying along it
    const uneven = n2(p.mul(0.45));
    const boss = rel.r.mul(rel.b.mul(0.5).add(0.75)).add(uneven.mul(0.34)).add(rel.b.mul(0.3));
    const rings = fineLine(boss.mul(12), 0.16);
    const scales = fineLine(rel.g.mul(10).add(rel.b.mul(2)), 0.14);
    const furrow = smoothstep(0.07, 0.015, rel.g);
    const cellsN = rel.r;
    // the pore: everything winds down into it
    const a = atan(p.y, p.x);
    const whirl = fineLine(a.div(2 * PI).mul(40).add(r.max(0.05).log().mul(5)), 0.2);
    const pore = smoothstep(2.4, 0.5, r);
    const lam = uneven.mul(0.6).add(cellsN.mul(0.6));
    const lines = mix(max(rings.line.mul(rings.dim), scales.line.mul(scales.dim).mul(0.45)).mul(furrow.oneMinus()), whirl.line.mul(whirl.dim), pore);
    const fadeEdge = smoothstep(26, 12, r);
    // (its black is the backdrop's own warm black: plain black, the square of the plate showed against it, small,
    // just after you have passed through the eye)
    m.colorNode = gold(lam.clamp(0, 1)).mul(lines).mul(lam.mul(0.9).add(0.35)).mul(smoothstep(0.4, 0.9, r)).mul(fadeEdge).mul(st.k).add(warmBlack(normalize(positionWorld.sub(cameraPosition))));
    // (the pore is open: the next stage shows at the bottom of it)
    m.opacityNode = smoothstep(0.4, 0.46, r);
    m.alphaTest = 0.5;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), m);
    st.g.add(mesh);
  }

  // 2. Cells, as ember lanterns you pass among. Each is a skin you see through: thin and bright at its edge, where
  //    you look along it, its glow thicker toward the middle; and inside it a kernel, a real ball that the eye's
  //    ray is followed into, so that it moves within its cell as you pass.
  {
    const st = stage('cells', { out: 3.2, gone: 9 });
    const N = 78;
    const cen = new Float32Array(N * 4); // where each is, and how big
    const m = new THREE.MeshBasicNodeMaterial();
    const aC = instancedBufferAttribute(new THREE.InstancedBufferAttribute(cen, 4));
    const V = normalize(cameraPosition.sub(positionWorld));
    const facing = max(dot(normalWorld, V), 0);
    const h = hash(instanceIndex.add(3)), h2 = hash(instanceIndex.add(71));
    const beat = sin(u.t.mul(h.mul(0.5).add(0.5)).add(h.mul(40))).mul(0.1).add(0.92);
    const skin = pow(float(1).sub(facing), 2.6);
    const limb = smoothstep(0.2, 0.04, facing); // the fine bright line of its edge
    const body = mix(COL.emberShade.mul(0.3), COL.ember.mul(0.75), pow(facing, 0.8));
    // the kernel
    const big = aC.w.mul(u.cellsSize);
    const off = vec3(h.sub(0.5), h2.sub(0.5), hash(instanceIndex.add(19)).sub(0.5)).mul(0.5);
    const kc = modelWorldMatrix.mul(vec4(aC.xyz.add(off.mul(aC.w)), 1)).xyz;
    const kr = big.mul(h2.mul(0.1).add(0.3));
    const rd = V.negate();
    const oc = cameraPosition.sub(kc);
    const bq = dot(oc, rd);
    const disc = bq.mul(bq).sub(dot(oc, oc).sub(kr.mul(kr)));
    const hit = smoothstep(0.0, kr.mul(kr).mul(0.12), disc);
    const kn = normalize(cameraPosition.add(rd.mul(bq.negate().sub(sqrt(disc.max(0))))).sub(kc));
    const kf = max(dot(kn, V), 0);
    const kl = fineLine(asin(kn.y.clamp(-1, 1)).mul(9), 0.14);
    const kernel = mix(COL.ember, mix(COL.emberLit, COL.glow, 0.4), pow(kf, 2.2)).mul(pow(kf, 1.3).mul(1.0).add(0.12)).mul(kl.line.mul(kl.dim).mul(-0.3).add(1)).mul(hit);
    // grains adrift in it, and the fine threads that hold it up
    const pl = positionLocal;
    const sq = vec2(atan(pl.z, pl.x).div(2 * PI), pl.y.mul(0.5));
    const grain = smoothstep(0.72, 0.84, nz(pl.xy.mul(1.9).add(h.mul(7))).b).mul(smoothstep(0.25, 0.7, facing));
    const threads = fineLine(nz(sq.mul(1.6).add(h2.mul(5))).r.mul(11), 0.1);
    const farOff = smoothstep(-13, 3, aC.z).mul(0.8).add(0.2); // (those further down the fall are dimmer)
    m.colorNode = body
      .add(COL.emberLit.mul(skin).mul(0.9))
      .add(mix(COL.emberLit, COL.glow, 0.5).mul(limb).mul(0.55))
      .add(kernel.mul(0.85))
      .add(COL.glow.mul(grain).mul(0.22))
      .add(COL.line.mul(threads.line.mul(threads.dim)).mul(0.12).mul(facing))
      .mul(beat).mul(farOff).mul(st.k);
    const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 48, 32), m, N);
    const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
    let seed = 5;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < N; i++) {
      const ang = rnd() * 2 * PI, rad = 2.3 + rnd() * 6.5 + (i >= 46 ? 3 + rnd() * 5 : 0), z = i >= 46 ? -14 + rnd() * 10 : -9 + rnd() * 19;
      const sz = 0.75 + rnd() * 1.0;
      pos.set(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.85, z);
      q.setFromEuler(new THREE.Euler(rnd() * 3, rnd() * 3, rnd() * 3));
      sc.set(sz, sz * (0.82 + rnd() * 0.3), sz);
      inst.setMatrixAt(i, mat.compose(pos, q, sc));
      cen.set([pos.x, pos.y, pos.z, sz * 0.92], i * 4);
    }
    inst.frustumCulled = false;
    st.g.add(inst);
  }

  // 3. Fibres, as wound gold thread: ropes running down the way you fall
  {
    const st = stage('fibres', { from: 0.05, full: 0.14, out: 3.4, gone: 10 });
    const m = new THREE.MeshBasicNodeMaterial();
    const V = normalize(cameraPosition.sub(positionWorld));
    const lam = max(dot(normalWorld, normalize(V.add(vec3(-0.5, 0.6, 0.2)))), 0);
    const h = hash(instanceIndex.add(17));
    const wind = fineLine(uv().y.mul(260).add(uv().x.mul(3)).add(h.mul(5)), 0.34);
    const strand = fineLine(uv().x.mul(9).add(uv().y.mul(21)), 0.2);
    const lines = max(wind.line.mul(wind.dim), strand.line.mul(strand.dim).mul(0.5));
    m.colorNode = gold(lam.mul(0.8)).mul(lines).mul(lam.mul(1.1).add(0.22)).mul(st.k);
    const N = 22;
    const inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 40, 1, true), m, N);
    const mat = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3();
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < N; i++) {
      const ang = (i / N) * 2 * PI + rnd() * 0.5, rad = 1.9 + rnd() * 5.6;
      const rr = 0.32 + rnd() * 0.6;
      pos.set(Math.cos(ang) * rad, Math.sin(ang) * rad, 0);
      // (lying along the fall, each a little askew, as fibres in a bundle are)
      q.setFromEuler(new THREE.Euler(PI / 2 + (rnd() - 0.5) * 0.09, 0, (rnd() - 0.5) * 0.09));
      sc.set(rr, 70, rr);
      inst.setMatrixAt(i, mat.compose(pos, q, sc));
    }
    inst.frustumCulled = false;
    st.g.add(inst);
  }

  // 4. The crystal of bone: its atoms sway like a field of ripe wheat at night. Seen from above it, a pale plain.
  const WHEAT = { n: 120, pitch: 0.42, y: -1.5 };
  {
    const st = stage('wheat', { from: 0.03, full: 0.1, out: 260, gone: 900 });
    st.g.rotation.x = -0.4;
    const gm = new THREE.MeshBasicNodeMaterial();
    const gp = positionLocal.xy;
    const sand = n2(gp.mul(0.5)).mul(0.5).add(n2(vec2(gp.x.mul(0.12), gp.y.mul(1.6))).mul(0.5));
    // (seen from far above: low dunes, wind-laid streaks, a track or two, as the plain of reference 10)
    const dune = nz(gp.mul(0.011)).r.mul(0.6).add(nz(vec2(gp.x.mul(0.004), gp.y.mul(0.056))).g.mul(0.4));
    const grit = nz(gp.mul(0.21)).b;
    const pale = shownAs(mix(C('#3D3B37'), C('#8E877A'), smoothstep(0.25, 0.75, dune)).mul(grit.mul(0.34).add(0.83)).add(C('#C9C1AE').mul(scored(gp.mul(0.009))).mul(0.14)).mul(smoothstep(300, 40, length(gp)).mul(0.78).add(0.22)));
    // (close to, it is night between the stalks; from far above the ears run together into a pale plain)
    gm.colorNode = mix(C('#17140B').mul(sand.mul(0.5).add(0.6)), pale, u.plain).mul(smoothstep(380, 120, length(gp)).mul(u.plain).add(smoothstep(46, 20, length(gp)).mul(u.plain.oneMinus()))).mul(st.k);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(400, 96), gm);
    ground.rotation.x = -PI / 2;
    ground.position.set(0, WHEAT.y, -6);
    st.g.add(ground);
    const N = WHEAT.n * WHEAT.n;
    const geo = new THREE.PlaneGeometry(1, 1, 1, 6);
    geo.translate(0, 0.5, 0);
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    const i = instanceIndex;
    const fi = float(i);
    const row = floor(fi.div(WHEAT.n));
    const ix = fi.sub(row.mul(WHEAT.n)).sub(WHEAT.n / 2), iz = row.sub(WHEAT.n * 0.62);
    const hgt = hash(i.add(9)).mul(0.25).add(0.8);
    const base = vec3(ix.mul(WHEAT.pitch), WHEAT.y, iz.mul(WHEAT.pitch));
    // the wind goes over it in long waves: every ear leans with its neighbours
    const lean = sin(base.x.mul(0.35).add(base.z.mul(0.22)).add(u.t.mul(0.9))).mul(0.22).add(sin(base.x.mul(0.13).sub(base.z.mul(0.31)).add(u.t.mul(0.55))).mul(0.16));
    const up = positionLocal.y;
    const bend = up.mul(up).mul(lean);
    // a stalk a hair wide that turns to face you (never thinner than a pixel), with a full ear at its top
    const ear = smoothstep(0.82, 0.97, up);
    const wide = float(0.012).add(ear.mul(0.03));
    m.positionNode = base.add(vec3(positionLocal.x.mul(wide).add(bend), up.mul(hgt), bend.mul(0.4)));
    const glint = hash(i.add(31)).mul(0.6).add(0.4);
    m.colorNode = mix(COL.line.mul(0.35), C('#E9DCB4'), ear).mul(glint).mul(ear.mul(0.85).add(0.15)).mul(st.k);
    // (from far above no stalk can be told from the next: they are let go, and the plain is what is left)
    m.opacityNode = step(hash(i.add(77)), u.plain.oneMinus().mul(1.04));
    m.alphaTest = 0.5;
    const mesh = new THREE.Mesh(geo, m);
    mesh.count = N;
    mesh.frustumCulled = false;
    st.g.add(mesh);
    // the one who watches: one ear of ember, out on the plain (the small figure of reference 10)
    const em = new THREE.MeshBasicNodeMaterial();
    em.colorNode = COL.emberLit.mul(2.2).mul(st.k);
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), em);
    ember.position.set(0.25, WHEAT.y + 0.06, -7.2);
    st.g.add(ember);
  }

  // 5. One atom (reference 10): a vast dark sphere drawn in faint scratched orbits, dust along its lower rim,
  //    and at its heart a small spiral round a bright ring
  {
    const st = stage('atom', { from: 0.015, full: 0.06, out: 1.75, gone: 2.3 });
    const dir = normalize(positionLocal);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ATK = (stages.atom.K = { dust: uniform(0.82) });
    // Not a lit ball but the thing reference 10 shows: a dark that is deepest a little to the right of its middle,
    // the sphere's own grey-teal showing toward the upper left, a soft pale rim within, and just inside its edge a
    // ring of dust (rust on the left, grey-white on the right, thick below and gone at the top). It has no hard
    // edge: at its rim it is the wall behind it.
    const ndv = abs(dot(normalWorld, V));
    const rr = sqrt(float(1).sub(ndv.mul(ndv))); // 0 in the middle of what you see of it, 1 at its edge
    const hole = smoothstep(0.95, 0.2, length(dir.xy.sub(vec2(0.2, -0.04))));
    const P = dir.xy, round2 = vec2(atan(dir.y, dir.x).div(2 * PI), rr); // (across it; and round it and out from its middle)
    const nA = nz(P.mul(0.275)), nB = nz(P.mul(0.69).add(0.3)), nG = nz(P.mul(12));
    // (round the atom the picture is read at a stated fineness: where the way round begins again the card would
    // otherwise take the two ends for neighbours and read a blur, a grey line down the left)
    const nS = nz(round2.mul(vec2(1, 2.75))).level(1.5), nS2 = nz(round2.mul(vec2(3, 9)).add(0.5)).level(3);
    const haze = nA.r.mul(0.5).add(0.5);
    const inner = exp(rr.sub(0.68).div(0.09).pow(2).negate()).mul(smoothstep(0.6, -0.5, dir.x).mul(0.7).add(0.3));
    const lowness = smoothstep(0.85, -0.6, dir.y.add(dir.x.mul(0.15)));
    const ragged = nS.a.mul(0.2);
    const ring = smoothstep(ragged.add(0.56), ragged.add(0.86), rr).mul(smoothstep(1.0, 0.93, rr)).mul(lowness);
    // (dust drawn out along the ring, in clumps, with bright grains in it)
    const streak = nS.r.mul(0.6).add(nS2.g.mul(0.4));
    const clump = smoothstep(0.3, 0.72, nB.g.mul(0.5).add(nG.a.mul(0.5)));
    const gritty = nG.r.mul(1.1).add(0.45);
    const grains = smoothstep(0.66, 0.9, nG.b).mul(0.8).add(scored(dir.xy.mul(3.3)).mul(0.5));
    const side = smoothstep(-0.35, 0.5, dir.x);
    const dustCol = mix(mix(C('#5A3A2A'), C('#9A6F58'), streak), mix(C('#5C676C'), C('#B9C0C0'), streak), side);
    const dust = dustCol.mul(streak.mul(1.1).add(0.15)).mul(clump.mul(0.55).add(0.45)).mul(gritty).add(C('#DAD8CC').mul(grains).mul(side.mul(0.7).add(0.15)).mul(clump));
    const marks = scored(dir.xy.mul(0.85).add(0.13)).mul(0.6).add(scored(dir.xy.mul(2.1).add(0.57)).mul(0.3));
    const within = mix(C('#222E33').mul(haze), C('#030506'), hole)
      .add(C('#33434A').mul(inner).mul(0.3))
      .add(dust.mul(ring).mul(ATK.dust))
      .add(C('#A8A496').mul(marks).mul(0.16).mul(hole.mul(-0.5).add(1)));
    const body = new THREE.MeshBasicNodeMaterial();
    body.colorNode = mix(shownAs(within), slate(V.negate()), smoothstep(0.955, 0.998, rr));
    const globe = new THREE.Mesh(new THREE.SphereGeometry(6, 96, 64), body);
    st.g.add(globe);
    // beyond its edge: a few great circles scratched on the wall round it
    {
      const hm2 = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
      if (FULL) leaveLayers(hm2);
      const hq = uv().sub(0.5).mul(2);
      const hr = length(hq).mul(13 / 6); // in the atom's own radii
      const hround = hq.div(length(hq).add(1e-4));
      const thin = (r0) => float(1).sub(smoothstep(0.6, 1.6, abs(hr.sub(r0)).div(fwidth(hr))));
      const broken = (k) => smoothstep(0.3, 0.62, n2(vec3(hround.mul(1.6 + k), k * 3.1)));
      const circles = thin(1.12).mul(broken(1).mul(0.6).add(smoothstep(0.3, -0.6, hround.x.sub(hround.y.mul(0.5))).mul(1.6))).add(thin(1.2).mul(broken(2)).mul(0.5)).add(thin(1.42).mul(broken(3)).mul(0.55)).add(thin(1.8).mul(broken(4)).mul(0.35));
      hm2.colorNode = C('#B9B4A2').mul(circles).mul(0.3).mul(st.k);
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), hm2);
      halo.position.z = -0.6;
      st.g.add(halo);
    }
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    if (FULL) leaveLayers(m);
    m.colorNode = C('#B5B1A2').mul(orbitLines(dir)).mul(0.17).mul(st.k);
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(6.03, 96, 64), m);
    st.g.add(sphere);
    // the heart: a fine spiral, and the ring it winds to
    const hm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    if (FULL) leaveLayers(hm);
    const q = uv().sub(0.5).mul(2);
    const r = length(q);
    const a = atan(q.y, q.x);
    const sp = fineLine(a.div(2 * PI).add(r.max(0.02).log().mul(0.58)), 0.007);
    const spiral = sp.line.mul(sp.dim).mul(smoothstep(1.0, 0.45, r)).mul(smoothstep(0.035, 0.1, r)).mul(n2(vec2(a.mul(2), r.mul(7))).mul(0.7).add(0.3));
    const rg = fineLine(r.mul(4.3), 0.008);
    const rings2 = rg.line.mul(rg.dim).mul(smoothstep(1.0, 0.3, r)).mul(0.28).mul(smoothstep(0.4, 0.75, n2(vec2(a.mul(1.6), floor(r.mul(4.3))))));
    const eye = smoothstep(0.006, 0.0, abs(r.sub(0.024))).add(exp(r.mul(r).mul(-5200)).mul(0.4));
    hm.colorNode = C('#C4BFAC').mul(spiral.add(rings2)).mul(0.3).add(C('#F2EEDD').mul(eye).mul(0.7)).mul(st.k);
    const heart = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), hm);
    heart.position.set(1.3, -0.5, 6.1);
    heart.rotation.set(-0.2, 0.15, 0.2);
    st.g.add(heart);
    stages.atom.heart = heart;
  }

  // What streams past in the emptiness: a little dust, far apart. It is the only thing that tells you you are moving.
  {
    const N = FULL ? 260 : 120;
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    if (FULL) leaveLayers(m);
    const i = instanceIndex;
    const h1 = hash(i), h2 = hash(i.add(500)), h3 = hash(i.add(900));
    const ang = h1.mul(2 * PI);
    const rad = h2.sqrt().mul(26).add(1.2);
    const z = fract(h3.add(u.fall.mul(h2.mul(0.6).add(0.7)))).mul(-150).add(8);
    m.positionNode = vec3(cos(ang).mul(rad), sin(ang).mul(rad), z);
    const far = length(vec3(cos(ang).mul(rad), sin(ang).mul(rad), z));
    m.scaleNode = max(float(0.02).add(h1.mul(0.03)), far.mul(E.pixelAngle).mul(1.3));
    const d = length(uv().sub(0.5)).mul(2);
    m.colorNode = C('#9B978A').mul(smoothstep(1, 0.2, d)).mul(smoothstep(-150, -110, z).mul(smoothstep(8, -4, z))).mul(h3.mul(0.5).add(0.25)).mul(u.inAtom);
    const dust = new THREE.Sprite(m);
    dust.count = N;
    dust.frustumCulled = false;
    scene.add(dust);
  }

  // 6. The spark, which is not a ball but a pulse: shells of gold line breathing round an ember heart
  //    (reference 02), and the field it beats in, spreading under it as rings
  // (more and finer lines than the plain's sphere, and its inside fainter: reference 02 is some fifty fine rings, one shell)
  const pulse = makeSphere({ lines: Math.round(E.Q.lines * 1.6), R: 5.2, y: 0, lamp: false, inside: 0.2 });
  const sparkU = { k: uniform(0), far: uniform(0) };
  {
    const st = stage('pulse', { from: 0.0, full: 0.02, out: 2.4, gone: 5 });
    st.g.add(pulse.group);
    // (its axis leans down toward you a little, so that the heart lies low in it, as in reference 02)
    pulse.group.rotation.x = 0.56;
    // the field under it
    const fm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    if (FULL) leaveLayers(fm);
    const p = positionLocal.xy;
    const r = length(p);
    const dirp = p.div(r.add(1e-4));
    const wob = mx_noise_float(vec3(dirp.mul(1.7), r.mul(0.11))).mul(0.42).add(mx_noise_float(vec3(dirp.mul(5.0), r.mul(0.3))).mul(0.12));
    // (evenly spaced, as rings on water are: fine and many from under the pulse out to where they run together)
    const ring = fineLine(r.div(0.42).add(wob.mul(2.2)).sub(u.t.mul(0.5)), 0.18);
    fm.colorNode = COL.lineHi.mul(ring.line.mul(ring.dim)).mul(exp(r.mul(-1 / 34))).mul(smoothstep(0.4, 2.5, r)).mul(0.78).mul(st.k);
    const floor_ = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), fm);
    floor_.rotation.x = -PI / 2 - 0.06;
    floor_.position.y = -6.9;
    st.g.add(floor_);
    // far off it is one ember spark: a point of light a few pixels wide, however far
    const sm = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    if (FULL) leaveLayers(sm);
    const d = length(uv().sub(0.5)).mul(2);
    sm.colorNode = mix(COL.emberLit, COL.glow, 0.35).mul(exp(d.mul(d).mul(-9)).mul(1.6).add(exp(d.mul(-4)).mul(0.25))).mul(smoothstep(1, 0.7, d)).mul(sparkU.k);
    sm.scaleNode = float(D).mul(E.pixelAngle).mul(float(7).add(sparkU.far.mul(9)));
    const spark = new THREE.Sprite(sm);
    spark.position.copy(F);
    scene.add(spark);
  }

  // 7. Inside the pulse: fields about one heart, each beating at its own rate
  /*
   * Each field is a round thing made of nothing but fine line: rings about its own axis, and over them the figure of
   * the note that stands in it (the still lines, as the sand shows them on the Plain's plate, but on a globe). It
   * swells and sinks at its own rate. Out of step it is cool and its skin is restless; in step with the heart it is
   * smooth and gold. A sheaf of threads joins each to the heart, and every heartbeat runs out along them: a field is
   * in step when it answers just as the beat arrives. (Until 2026-12-24 they were three flat strips of lines about a
   * flat disc, and nothing said which was in step or which you were looking at.)
   */
  const FIELDS = [
    { rate: 0.58, phase: 0, at: [-4.7, 1.75, -1.3], tall: [-2.1, 4.7, -1.3], r: 2.95, tallR: 2.65, tilt: [0.35, 0.55], spin: 0.09, lock: false, kick: 0, glow: 0 },
    { rate: 1.22, phase: 0, at: [4.6, 1.95, -0.7], tall: [2.35, 2.9, -0.7], r: 2.75, tallR: 2.48, tilt: [0.5, -0.7], spin: -0.12, lock: false, kick: 0, glow: 0 },
    { rate: 0.94, phase: 0, at: [0.12, -3.85, -0.9], tall: [0.0, -4.5, 0.1], r: 2.2, tallR: 2.77, tilt: [-0.4, 0.12], spin: 0.075, lock: false, kick: 0, glow: 0 },
  ];
  const HEART_RATE = 0.8; // beats a second: the rate the three are to be brought to
  const webU = {
    k: uniform(0), heart: uniform(0), hp: uniform(0), any: uniform(0), all: uniform(0),
    fields: FIELDS.map(() => ({ phase: uniform(0), kick: uniform(0), glow: uniform(0), sel: uniform(0) })),
  };
  const web = new THREE.Group();
  web.position.copy(F);
  scene.add(web);
  const HEART = new THREE.Vector3(0, 0.2, -3);
  let layWeb;
  {
    const COOL = C('#7FB0A8');
    const globe = new THREE.SphereGeometry(1, FULL ? 160 : 96, FULL ? 104 : 64);
    /** The three figures, each a function on a globe of radius 1; its zero lines are what keeps still. */
    const FIG = [
      (n) => { const g = 2.618; return n.x.mul(n.x).mul(g).sub(n.y.mul(n.y)).mul(n.y.mul(n.y).mul(g).sub(n.z.mul(n.z))).mul(n.z.mul(n.z).mul(g).sub(n.x.mul(n.x))).mul(1.5); },
      (n) => { const q = n.mul(3.5); return sin(q.x).mul(cos(q.y)).add(sin(q.y).mul(cos(q.z))).add(sin(q.z).mul(cos(q.x))).mul(0.8); },
      (n) => { const q = n.mul(n); return dot(q, q).sub(0.6).mul(2.4).add(n.x.mul(n.y).mul(n.z).mul(3.2)); },
    ];
    FIELDS.forEach((f, i) => {
      const fu = webU.fields[i];
      const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      if (FULL) leaveLayers(m);
      const n = positionGeometry;
      const swing = sin(fu.phase.mul(2 * PI));
      const beat = pow(cos(fu.phase.mul(2 * PI)).mul(0.5).add(0.5), 3);
      const fig = FIG[i](n);
      const loose = float(1).sub(fu.glow);
      // (out of step its skin shivers; a nudge runs over it from pole to pole)
      const shiver = sin(dot(n, vec3(9, 13, 7)).add(u.t.mul(2.3))).mul(sin(dot(n, vec3(-11, 5, 12)).sub(u.t.mul(1.9)))).mul(loose).mul(0.026);
      const run = exp(n.y.sub(fu.kick.mul(2.8).sub(1.4)).div(0.17).pow(2).negate()).mul(0.09).mul(step(0.0005, fu.kick));
      m.positionNode = n.mul(float(1).add(fig.mul(swing).mul(0.085)).add(shiver).add(run).add(beat.mul(0.035)).add(fu.sel.mul(0.03)));
      const lat = fineLine(asin(clamp(n.y, -1, 1)).div(PI).mul(46), 0.15);
      const V = normalize(cameraPosition.sub(positionWorld));
      const rim = pow(float(1).sub(abs(dot(normalWorldGeometry, V))), 2);
      const near = step(0, dot(normalWorldGeometry, V)).mul(0.62).add(0.38); // (its far side, seen through it, is fainter)
      const still = zeroLine(fig);
      const halo = exp(abs(fig).div(fwidth(fig).max(1e-6)).mul(-0.16)).mul(0.2);
      const lit = beat.mul(0.72).add(0.3).add(fu.glow.mul(0.32)).add(fu.sel.mul(0.42)).mul(float(1).sub(webU.any.mul(float(1).sub(fu.sel)).mul(loose).mul(0.5)));
      const hue = mix(COOL, mix(COL.line, COL.glow, beat.mul(0.4).add(0.55)), fu.glow);
      m.colorNode = hue.mul(lat.line.mul(lat.dim).mul(rim.mul(1.5).add(0.3)).add(still.mul(0.62).add(halo).mul(fu.glow.mul(0.5).add(0.62))).add(run.mul(6))).mul(lit).mul(near).mul(webU.k);
      const mesh = new THREE.Mesh(globe, m);
      mesh.rotation.set(f.tilt[0], 0, f.tilt[1], 'ZXY');
      web.add(mesh);
      f.mesh = mesh;

      // the threads that join it to the heart: close together at both ends, spread between; each beat runs out along them
      const tm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      if (FULL) leaveLayers(tm);
      const q = uv();
      const wide = pow(sin(q.x.mul(PI)).max(0), 0.7).mul(0.86).add(0.14);
      const y = q.y.sub(0.5).mul(2).div(wide).add(sin(q.x.mul(7).add(u.t.mul(0.5)).add(i * 2)).mul(0.12));
      const ln = fineLine(y.mul(5.5), 0.12);
      const beatAt = exp(q.x.sub(fract(webU.hp)).div(0.075).pow(2).negate());
      tm.colorNode = mix(COOL, COL.glow, fu.glow).mul(ln.line.mul(ln.dim)).mul(smoothstep(1.06, 0.86, abs(y))).mul(smoothstep(0, 0.08, q.x)).mul(smoothstep(1, 0.9, q.x))
        .mul(float(0.13).add(fu.glow.mul(0.4)).add(fu.sel.mul(0.12)).add(beatAt.mul(fu.glow.mul(1.1).add(0.42)))).mul(webU.k);
      f.thread = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), tm);
      web.add(f.thread);
    });
    /** Where they hang: wide of the heart on a wide view, over and under it on a tall one. */
    const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), M = new THREE.Matrix4(), eye = new THREE.Vector3();
    layWeb = () => {
      const k = ease(clamp01((1.15 - E.camera.aspect) / 0.45));
      web.worldToLocal(eye.copy(E.camera.position));
      for (const f of FIELDS) {
        f.mesh.position.set(...f.at.map((v, j) => v + (f.tall[j] - v) * k));
        f.mesh.scale.setScalar((f.r + ((f.tallR ?? f.r * 0.84) - f.r) * k));
        f.mesh.rotation.y = s.t * f.spin;
        X.copy(f.mesh.position).sub(HEART);
        const len = X.length();
        X.divideScalar(len);
        f.thread.position.copy(HEART).addScaledVector(X, len / 2);
        Z.copy(eye).sub(f.thread.position).addScaledVector(X, -Z.dot(X)).normalize();
        Y.crossVectors(Z, X);
        f.thread.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z));
        f.thread.scale.set(len, 2.1, 1);
      }
    };
    // finer threads behind them all, which carry what spills from one to the next
    const tm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    if (FULL) leaveLayers(tm);
    const q = uv();
    const sway = sin(q.x.mul(9).add(u.t.mul(0.6))).mul(0.02).add(mx_noise_float(vec2(q.x.mul(3), u.t.mul(0.15))).mul(0.03));
    const ln = fineLine(q.y.add(sway).mul(60), 0.1);
    const spill = max(max(webU.fields[0].kick, webU.fields[1].kick), webU.fields[2].kick);
    const ends = smoothstep(0, 0.3, q.x).mul(smoothstep(1, 0.7, q.x)); // (they thin away: no sheet has an edge)
    tm.colorNode = COL.line.mul(ln.line.mul(ln.dim)).mul(smoothstep(0.5, 0.12, abs(q.y.sub(0.5)))).mul(ends).mul(float(0.15).add(sin(spill.mul(PI)).mul(0.5)).add(webU.heart.mul(0.1)).add(webU.all.mul(0.2))).mul(webU.k);
    for (let i = 0; i < 5; i++) {
      const t = new THREE.Mesh(new THREE.PlaneGeometry(32, 10), tm);
      t.position.set((i - 2) * 1.5, Math.sin(i * 2.2) * 2.2, -6 - i * 1.6);
      t.rotation.set(0.4 * Math.sin(i * 1.7), 0.3 * Math.cos(i), i * 0.63 + 0.3);
      web.add(t);
    }
    // the heart they all hang about: an ember, its skin always moving, and the light round it
    const em = new THREE.MeshBasicNodeMaterial();
    const V = normalize(cameraPosition.sub(positionWorld));
    const face = max(dot(normalWorldGeometry, V), 0);
    const p = positionGeometry;
    const boil = mx_noise_float(p.mul(3.1).add(vec3(0, u.t.mul(0.16), 0))).add(mx_noise_float(p.mul(7.5).sub(vec3(u.t.mul(0.12), 0, u.t.mul(0.2)))).mul(0.55));
    const skin = mix(COL.emberShade, COL.emberLit, smoothstep(-0.55, 0.45, boil));
    em.colorNode = mix(skin, COL.glow, smoothstep(0.1, 0.95, boil).mul(webU.heart.mul(0.55).add(0.28))).mul(pow(face, 0.75).mul(0.85).add(0.3)).mul(webU.heart.mul(0.95).add(0.85)).mul(webU.k);
    em.positionNode = p.mul(float(1).add(boil.mul(0.02)).add(webU.heart.mul(0.05)));
    const heart = new THREE.Mesh(new THREE.SphereGeometry(0.95, 64, 44), em);
    heart.position.copy(HEART);
    web.add(heart);
    const gm = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    if (FULL) leaveLayers(gm);
    const o = uv().sub(0.5).mul(2);
    const r = length(o);
    const rays = mx_noise_float(vec3(o.div(r.max(0.02)).mul(2.6), u.t.mul(0.13))).mul(0.5).add(0.5);
    // (every beat sends one fine ring out over the fields)
    const go = fract(webU.hp);
    const wave = exp(r.sub(go.mul(0.98).add(0.1)).div(0.0065).pow(2).negate()).mul(pow(float(1).sub(go), 1.4)).mul(webU.all.mul(0.5).add(0.26));
    gm.colorNode = mix(COL.emberLit, COL.glow, 0.25).mul(exp(r.mul(-9)).mul(rays.mul(0.9).add(0.55)).mul(webU.heart.mul(0.75).add(0.55).add(webU.all.mul(0.5)))).add(COL.glow.mul(wave)).mul(smoothstep(1, 0.8, r)).mul(webU.k);
    const glow = new THREE.Sprite(gm);
    glow.scale.setScalar(19);
    glow.position.copy(HEART);
    web.add(glow);
  }

  /* ───────── the air (lib/air.js; the owner asked for this kind of air in every world, 2026-11-28) ───────── */
  // As in reference 10: a grey-teal dust hangs about the atom and over the pale plain below it, rust-warm on the
  // side its rim is rusted. Only from the field of atoms down to the emptiness; the gold-line stages stay clean.
  const mist = await makeMist(E, {
    count: 30,
    light: new THREE.Vector3(-400, 60, -300),
    reach: 900,
    cool: ['#1B2321', '#5E6966'],
    warm: ['#4A3020', '#A77E5C'],
    near: [8, 30],
    place: (i, r) => {
      const a = (r(1) - 0.5) * 2.6, R = 40 + r(2) * 120;
      const w = 30 + r(4) * 60;
      const low = r(3) < 0.6;
      return { x: Math.sin(a) * R, z: -Math.cos(a) * R, y: low ? -14 + r(5) * 8 : -6 + r(5) * 30, w, h: w * (low ? 0.15 : 0.4 + r(6) * 0.3), op: 0.1 + r(7) * 0.12, level: low, amp: 6 };
    },
  });
  scene.add(mist.mesh);

  /* ───────── what you do here ───────── */
  const TXD = TX.descent;
  const s = { d: 0, t: 0, phase: 'fall', said: {}, sel: -1, selT: 0, done: false, back: 0, fallen: 0, vel: 0, steps: 0, lastBeat: [0, 0, 0], heartBeat: 0, heartPhase: 0, noted: false, eyeTurn: 0 };
  const fwd = new THREE.Vector3(), tmp = new THREE.Vector3();
  const say = (k, sec = 9) => {
    if (s.said[k]) return;
    s.said[k] = true;
    E.say(TXD[k], sec);
  };
  const rateOf = (n) => 0.4 + 1.1 * n; // Tune as a field's rate, beats a second
  const tuneOf = (r) => (r - 0.4) / 1.1;
  /** How fast the power may be turned here, in parts of the whole a second: slowly through the atom's emptiness. */
  const paceAt = (d) => {
    const empty = band(d, AT.atom + 0.03, AT.atom + 0.06, AT.pulse - 0.05, AT.pulse - 0.02);
    return 0.03 * (1 - empty) + 0.0095 * empty;
  };
  /* ───────── how you see the eye as you arrive: reference 11's own framing ─────────
     The picture is taken through a long lens, looking a little left of the eye's middle and a little down
     (tools/descent_eye.py found both together with the eye's stance: EYE.view). You arrive seeing just that. As the
     eye turns to look at you, your look comes round to its middle (added to wherever you look yourself, never
     instead of it); as you fall in, the lens opens to the usual one, evenly with the eye's growing, and is the usual
     one by the time the eye has gone: everything after the lens is as it was.
     Shown the eye small in the view as played and asked on 2026-11-29 "Frame the arrival like your picture, with the
     eye filling the view?", the owner answered "Yes, frame it". */
  const turnNow = () => Math.max(ease(s.eyeTurn), ease(clamp01((stages.lens.size - 1) / 0.9)));
  const LENS_GONE = Math.log(6.5) / K; // the power at which the eye has gone (its stage's `gone`)
  const tanHalf = (deg) => Math.tan((deg * PI) / 360);
  const usualLens = (aspect) => (aspect >= 1 ? 52 : 72); // (the engine's own rule: resize() in engine.js)
  /** The lens for this moment, in degrees up the view. The picture is square: its lens is laid across the view's smaller side. */
  const lensNow = (aspect) => {
    const k = 1 - clamp01(s.d / LENS_GONE);
    if (k <= 0) return usualLens(aspect);
    const usual = tanHalf(usualLens(aspect));
    const pic = tanHalf(EYE.view.fov) / Math.min(1, aspect);
    return (Math.atan(usual ** (1 - k) * pic ** k) * 360) / PI;
  };
  const setLens = (camera, fov) => {
    if (Math.abs(camera.fov - fov) < 0.005) return;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    E.pixelAngle.value = (2 * tanHalf(fov)) / E.renderer.domElement.height;
  };
  const lookE = new THREE.Euler(0, 0, 0, 'YXZ');

  // The words over this place. Its gravel is as pale as the picture's since the colour round, and gold words on it
  // were hard to read on a tall window, "turn up the power" at the foot of the view most of all. While you are here
  // they carry a deeper shadow of their own; the words themselves are as they were, and the later stages are dark,
  // where the deeper shadow does not show. (The page's own shadow, in index.html, suits the dark places.)
  const WORD_SHADE = '0 0 3px rgba(12,10,4,0.95), 0 0 9px rgba(12,10,4,0.9), 0 0 20px rgba(12,10,4,0.85), 0 0 34px rgba(12,10,4,0.6)';
  const wordShade = (on) => {
    for (const q of ['#hint', '#say .k', '#say .t', '#say .p']) {
      const el = document.querySelector(q);
      if (el) el.style.textShadow = on ? WORD_SHADE : '';
    }
  };

  const place = () => {
    const d = s.d;
    u.d.value = d;
    for (const st of Object.values(stages)) {
      const size = sizeAt(d, AT[st.name]);
      st.size = size;
      st.g.scale.setScalar(size);
      if (st.sizeU) st.sizeU.value = size;
      const a = st.from === st.full ? 1 : ease(clamp01((size - st.from) / (st.full - st.from)));
      const b = 1 - ease(clamp01((size - st.out) / (st.gone - st.out)));
      st.k.value = a * b;
      st.g.visible = st.k.value > 0.002;
    }
    u.cellsSize.value = stages.cells.size;
    stages.lens.turn(turnNow());
    // the atom: once its shell has passed you, its orbits are all round you
    u.inAtom.value = band(d, AT.atom + 0.012, AT.atom + 0.03, AT.pulse - 0.045, AT.pulse - 0.012);
    u.teal.value = band(d, AT.wheat + 0.02, AT.atom - 0.02, AT.pulse - 0.075, AT.pulse - 0.035);
    u.plain.value = ease(clamp01((stages.wheat.size - 2.5) / 7));
    // the spark: there from the moment you are inside the atom, a point of light that will not grow for a long while
    const sizeP = sizeAt(d, AT.pulse);
    sparkU.k.value = band(d, AT.atom + 0.02, AT.atom + 0.05, AT.pulse - 0.07, AT.pulse - 0.035) * 0.9;
    sparkU.far.value = clamp01((d - AT.atom) / (AT.pulse - AT.atom)) ** 4;
    // the web: inside the pulse
    webU.k.value = ease(clamp01((d - (AT.web - 0.02)) / 0.02));
    web.scale.setScalar(Math.min(1, sizeAt(d, AT.web)) * 1.0);
    web.visible = webU.k.value > 0.002;
  };

  const world = {
    name: 'descent',
    title: 'The Descent',
    scene,
    eye: 0,
    spawn: [0, 0, 0, 0],
    post: { bloom: [0.3, 0.45, 0.6], exposure: 1, bokeh: 0.3, grain: 0.2, range: 60, rangeK: 2 },
    arrive: { h: 0.0, dur: 0.1 },
    s, u, stages, AT, END, FIELDS, webU,
    /** Where a field still out of step stands: the one nearest to where you look (goals.js points at it). */
    aField: () => {
      let to = null;
      let best = -2;
      E.camera.getWorldDirection(fwd);
      for (const f of FIELDS) {
        if (f.lock) continue;
        const d = f.mesh.getWorldPosition(tmp).sub(E.camera.position).normalize().dot(fwd);
        if (d > best) (best = d), (to = f.mesh.getWorldPosition(tmp).toArray());
      }
      return to;
    },
    HEART_RATE, // (the music follows this: music.js, DRIVE.descent)

    async enter() {
      Object.assign(s, { d: 0, t: 0, phase: 'fall', said: {}, sel: -1, selT: 0, done: false, back: 0, fallen: 0, vel: 0, steps: 0, heartPhase: 0, noted: false, eyeTurn: 0 });
      FIELDS.forEach((f, i) => Object.assign(f, { rate: [0.58, 1.22, 0.94][i], phase: i * 0.31, lock: false, kick: 0, glow: 0 }));
      tune.n = 0;
      tune.prev = 0;
      player.pos.set(0, 0, 0);
      place();
      // (the steel eye mirrors the cloister it stands in: the picture is taken now, with the place at its own size)
      wordShade(true);
      await E.once(stages.lens.takeEnv);
    },

    // the picture's look and lens before the eye (see "how you see the eye as you arrive", above)
    orient(camera) {
      const k = 1 - turnNow();
      if (k > 1e-4) {
        lookE.setFromQuaternion(camera.quaternion, 'YXZ');
        lookE.y += EYE.view.yaw * k;
        lookE.x += EYE.view.pitch * k;
        camera.quaternion.setFromEuler(lookE);
      }
      // (a still with a lens of its own keeps it: the views of the atom and the pulse)
      if (!state.fov) setLens(camera, lensNow(camera.aspect));
    },
    leave() {
      // (the next place has the usual lens, and the page's own shadow under its words)
      setLens(E.camera, usualLens(E.camera.aspect));
      wordShade(false);
    },

    // you do not walk here: W and S (or Tune) turn the power
    move(dt, { iz, run }) {
      player.pos.set(0, 0, 0);
      player.yaw = Math.max(-1.25, Math.min(1.25, player.yaw));
      if (s.phase === 'fall') {
        const pace = paceAt(s.d) * (run ? 1.6 : 1);
        const tuning = state.t - tune.last < 0.25;
        let want = -iz * pace;
        if (tuning) want = Math.max(-pace * 2, Math.min(pace * 2, (tune.n - s.d / END) * END * 4));
        s.vel += (want - s.vel) * (1 - Math.exp(-dt * 5));
        const before = s.d;
        s.d = Math.max(0, Math.min(END, s.d + s.vel * dt));
        s.fallen += Math.abs(s.d - before);
        if (!tuning) {
          tune.n = s.d / END;
          tune.prev = tune.n;
        }
        player.moved = (Math.abs(s.d - before) / Math.max(dt, 1e-4)) * 100;
        if (Math.abs(s.d - before) > 1e-7) E.active();
        if (s.d >= END - 1e-4 && s.phase === 'fall') {
          // you are inside the pulse: Tune is now the rate of the field you look at
          s.phase = 'web';
          s.vel = 0;
          s.sel = -1;
        }
      } else if (s.phase === 'back') {
        // the whole fall runs backward in a few seconds
        s.back += dt;
        const k = ease(clamp01(s.back / 6.5));
        s.d = END * (1 - k);
        s.fallen += dt * 0.12;
        player.moved = 30;
        if (k >= 1 && !s.noted) {
          s.noted = true;
          E.note(TXD.note).then(() => {
            E.save.set('descent', true);
            E.home();
          });
        }
      } else {
        player.moved = 0;
      }
      place();
    },

    update(dt) {
      s.t += dt;
      u.t.value = s.t;
      u.restAmt.value = rest.amt;
      u.fall.value = s.fallen * 14;
      u.atomTurn.value += dt * (0.05 + Math.abs(s.vel) * 30);
      // the great eye turns to look at you: slowly, once you have stood before it a few seconds; at once if you turn up the power
      if (s.t > 3.5) s.eyeTurn = Math.min(1, s.eyeTurn + dt / 7);
      stages.lens.turn(turnNow());
      if (stages.lens.g.visible) stages.lens.castShade();
      mist.update(s.t, dt);
      // (gone before the pulse: its place, like reference 02, is clean black)
      mist.strength.value = Math.max(u.plain.value * 0.8 * stages.wheat.k.value, u.teal.value) * (1 - 0.82 * u.teal.value) * (1 - 0.6 * u.inAtom.value) * (1 - ease(clamp01((s.d - 0.8) / 0.06)));
      const calm = 1 - 0.7 * rest.amt;
      // the pulse breathes
      const breath = Math.sin(s.t * 2 * PI * 0.32);
      pulse.group.scale.setScalar(1 + 0.045 * breath);
      pulse.u.beat.value = 0.75 + 0.45 * (0.5 + 0.5 * breath);
      pulse.u.glow.value = 0.66;
      // (the pulse is fine line on black, as reference 02 is: it wants its lines crisp, so the picture's glow is turned down about it)
      if (E.bloom) E.bloom.strength.value = 0.3 - 0.17 * stages.pulse.k.value * (1 - webU.k.value);
      // (it keeps its axis on you, as the great sphere of the plain does)
      stages.atom.heart.rotation.z += dt * 0.05;

      // words along the way
      if (state.started) {
        if (s.phase === 'fall') {
          if (s.t > 2.5) say('microscope', 9);
          if (s.d > AT.cells + 0.03) say('fibers', 9);
          if (s.d > AT.wheat - 0.02) say('crystal', 10);
          if (s.d > AT.atom + 0.035) say('nothing', 12);
          if (s.d > AT.pulse - 0.03) say('pulse', 10);
        } else if (s.phase === 'web') {
          say('pulse', 6);
          if (s.t - s.selT > 0) say('fields', 12);
        } else if (s.phase === 'back' && s.back > 1.2) say('bone', 7);
      }

      // the web of fields
      if (s.phase === 'web' || s.phase === 'back') {
        const active = s.phase === 'web';
        s.heartPhase += dt * calm * HEART_RATE;
        webU.heart.value = Math.pow(0.5 + 0.5 * Math.cos(s.heartPhase * 2 * PI), 6);
        webU.hp.value = s.heartPhase;
        layWeb();
        const hb = Math.floor(s.heartPhase);
        if (hb !== s.heartBeat) {
          s.heartBeat = hb;
          if (dt > 0 && active) E.audio?.thump?.(98, 0.5);
        }
        // which field you look at
        E.camera.getWorldDirection(fwd);
        let best = -1, bestDot = 0.97; // (you have to turn to it: looking at the heart you look at none of them)
        FIELDS.forEach((f, i) => {
          f.mesh.getWorldPosition(tmp).sub(E.camera.position).normalize();
          const dt2 = tmp.dot(fwd);
          if (dt2 > bestDot) { bestDot = dt2; best = i; }
        });
        if (active && best !== s.sel) {
          s.sel = best;
          if (best >= 0 && !FIELDS[best].lock) {
            tune.n = tuneOf(FIELDS[best].rate);
            tune.prev = tune.n;
          }
        }
        FIELDS.forEach((f, i) => {
          const fu = webU.fields[i];
          // Tune sets the rate of the one you look at; near the heart's rate it falls in step and stays
          if (active && i === s.sel && !f.lock) {
            f.rate = rateOf(tune.n);
            if (Math.abs(f.rate - HEART_RATE) < 0.035 && state.t - tune.last > 0.3) {
              f.lock = true;
              f.rate = HEART_RATE;
              f.phase = s.heartPhase;
              E.audio?.bell(196 * [1, 1.5, 2][i], 0.5);
            }
          }
          if (f.lock) f.phase += (s.heartPhase - f.phase) * (1 - Math.exp(-dt * 4));
          else f.phase += dt * calm * f.rate;
          const b = Math.floor(f.phase);
          if (b !== s.lastBeat[i]) {
            s.lastBeat[i] = b;
            if (dt > 0 && active && !f.lock) E.audio?.thump?.([147, 220, 330][i], 0.22);
          }
          // a nudge runs along it, and spills into the others as it dies
          if (f.kick > 0) {
            f.kick = Math.min(1, f.kick + dt * 0.55);
            if (f.kick > 0.45 && !f.spilt) {
              f.spilt = true;
              FIELDS.forEach((o) => { if (o !== f && o.kick === 0) { o.kick = 0.001; o.spilt = true; } });
            }
            if (f.kick >= 1) { f.kick = 0; f.spilt = false; }
          }
          f.glow += ((f.lock ? 1 : 0) - f.glow) * (1 - Math.exp(-dt * 2.5));
          fu.phase.value = f.phase;
          fu.kick.value = f.kick;
          fu.glow.value = f.glow;
          fu.sel.value += ((active && i === s.sel ? 1 : 0) - fu.sel.value) * (1 - Math.exp(-dt * 6));
        });
        const ease3 = 1 - Math.exp(-dt * 3);
        webU.any.value += ((active && s.sel >= 0 && !FIELDS[s.sel].lock ? 1 : 0) - webU.any.value) * ease3;
        webU.all.value += ((s.done || s.phase === 'back' ? 1 : 0) - webU.all.value) * ease3;
        if (active && FIELDS.every((f) => f.lock) && !s.done) {
          s.done = true;
          s.doneT = s.t;
          E.audio?.bell(98, 1);
        }
        if (active && s.done && s.t - s.doneT > 4.5) {
          s.phase = 'back';
          s.back = 0;
        }
      }
      const inEmpty = u.inAtom.value;
      E.audio?.set({ air: 0.22 + 0.15 * inEmpty, airHz: 140 + 900 * Math.abs(s.vel) * 20, drone: 0.4 + 0.2 * inEmpty, droneHz: 55 * Math.pow(2, -s.d * 0.9), rest: rest.amt * 0.5 });
    },

    act() {
      if (s.phase !== 'web' || s.sel < 0) return;
      const f = FIELDS[s.sel];
      if (f.kick > 0) return;
      f.kick = 0.001;
      f.spilt = false;
      E.audio?.thump?.([147, 220, 330][s.sel], 0.6);
    },
    ribbon() {
      if (s.phase !== 'web' || s.sel < 0 || FIELDS[s.sel].lock) return null;
      return { mine: FIELDS[s.sel].rate * 200, other: HEART_RATE * 200 };
    },
    focus() {
      return D;
    },
    status: () => `d ${s.d.toFixed(4)} ${s.phase} sel ${s.sel} rates ${FIELDS.map((f) => f.rate.toFixed(2) + (f.lock ? '*' : '')).join(' ')}`,

    /* for stills and tests */
    /** Puts the power at d (0..1 of the whole), or in the web with `locks` fields already in step. */
    pose: (d = 0, phase = 'fall', locks = 0) => {
      Object.assign(s, { d, phase, done: false, back: 0, vel: 0, sel: -1, heartPhase: 0.12, eyeTurn: d > 0.001 ? 1 : 0, t: d > 0.001 ? s.t : 0 });
      FIELDS.forEach((f, i) => Object.assign(f, { rate: i < locks ? HEART_RATE : [0.58, 1.22, 0.94][i], phase: i < locks ? 0.12 : 0.2 + i * 0.27, lock: i < locks, kick: 0, glow: i < locks ? 1 : 0 }));
      FIELDS.forEach((f, i) => {
        webU.fields[i].phase.value = f.phase;
        webU.fields[i].glow.value = f.glow;
        webU.fields[i].kick.value = 0;
      });
      webU.heart.value = 0.6;
      webU.hp.value = 0.55;
      webU.any.value = webU.all.value = 0;
      layWeb();
      tune.n = d / END;
      tune.prev = tune.n;
      place();
    },
  };
  const at = (yaw = 0, pitch = 0) => [0, 0, yaw, pitch];
  const sizeTo = (name, size) => AT[name] + Math.log(size) / K;
  world.views = [
    { name: '1-atom', at: at(0.05, -0.1), fov: 57, after: () => world.pose(sizeTo('atom', 0.8)) }, // the framing of reference 10
    // before the lens: the framing of reference 11 (the lens and the way it looks are found with the eye's stance, so
    // that rim, iris and dark middle fall where the picture's do: tools/descent_eye.py)
    { name: '2-lens', at: at(0, 0), after: () => world.pose(0) }, // (what you see as you arrive: the look and the lens are the place's own now, `orient`)
    { name: '3-skin', at: at(0.1, -0.05), after: () => world.pose(sizeTo('skin', 0.8)) },
    { name: '4-cells', at: at(-0.1, 0.05), after: () => world.pose(sizeTo('cells', 1.1)) },
    { name: '5-pulse', at: at(0, 0.0), fov: 50, after: () => world.pose(sizeTo('pulse', 0.47)) }, // the framing of reference 02
    { name: '6-fields', at: at(0, 0.02), after: () => world.pose(END, 'web', 1) },
  ];
  return world;
}
