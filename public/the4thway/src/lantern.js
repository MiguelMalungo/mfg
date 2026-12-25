import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { lampLight } from './menhir.js';
import { PANE, aged, framed, glassMaterial, hexMould, laceTexture, metalMaterial, ribs, turned } from './lanternwork.js';

/*
 * The bronze lantern the player carries. Its flame is the player's attention.
 *
 * It is on screen the whole game, a hand's length from the eye, so it is built as a real one is (after the
 * key art): a splayed foot, a six-sided cage of framed panes with pierced brackets at their head and foot, a
 * broad rim, a domed roof with a few cuts in it, a flared neck, a stepped cap and a ball, an eye and the
 * carrying ring; inside, a small gilt dish on a stem, with the light burning on its wax. The pieces and the
 * metal are made in lanternwork.js. The flame lights it from inside, and only through its windows; the lamp
 * that lights the ground (it hangs below, out of sight) is kept off the lantern's own metal.
 *
 * Two groups: `group` hangs from the camera and holds the ring, the arm and the lamp; `body` is the lantern
 * itself, which hangs from the ring: it swings a little, and is turned so that a pane, never a post, stands
 * between the eye and the flame.
 */

/** The carrying ring is turned this far about the upright, so its top lies square across the fist that
 *  holds it (the forearm comes from the lower right). Keep in step with RING_TURN in blender/02_arm.py. */
const RING_TURN = (32 * Math.PI) / 180;

/** The dome's side: [corner radius, height], from the rim up to its neck. */
const DOME = [[0.0705, 0.1015], [0.0708, 0.1055], [0.0703, 0.111], [0.0686, 0.1185], [0.0652, 0.127], [0.06, 0.1352], [0.053, 0.1432], [0.0452, 0.1505], [0.0375, 0.1572], [0.0312, 0.1637], [0.0268, 0.1698], [0.0248, 0.1745]];
/** Where the flame stands on its wick, and its bright middle. */
const WICK = -0.0665, FLAME = new THREE.Vector3(0, -0.046, 0);

export const buildLantern = (glowTex) => {
  const group = new THREE.Group();
  const LOOP = 0.249; // where the lantern hangs from
  const body = new THREE.Group();
  body.position.y = LOOP;
  group.add(body);
  const inner = new THREE.Group(); // (so that everything below keeps the heights it was modelled with)
  inner.position.y = -LOOP;
  body.add(inner);
  // the flame's place in the eye's space, its light, and the air's light: update() keeps them. (flameIn, eyeIn: the
  // flame and the eye in the lantern's own space)
  const uniforms = { flameAt: { value: new THREE.Vector3() }, flameCol: { value: new THREE.Color() }, airCol: { value: new THREE.Color() }, flameIn: { value: FLAME }, eyeIn: { value: new THREE.Vector3(0, 0.3, 1) } };
  const inBody = (geo, mat, y = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.y = y;
    m.frustumCulled = false;
    inner.add(m);
    return m;
  };

  /* the solid metal, all one mesh */
  const parts = [];
  // the foot: a flat underside, a lip, a long slope up to the cage, and the floor the dish stands on
  parts.push(hexMould([[0, -0.163], [0.0975, -0.163, 0.002], [0.1015, -0.1605, 0.002], [0.1015, -0.1535, 0.0022], [0.0975, -0.151], [0.0925, -0.1445, 0.006], [0.0862, -0.1345, 0.006], [0.0838, -0.1265], [0.0838, -0.1205, 0.0018], [0.0792, -0.1178, 0.0018], [0.0782, -0.1165], [0.05, -0.1165], [0, -0.1165]], { corner: 0.0046 }));
  {
    // (the floor inside: dark, and it mirrors nothing)
    const g = parts[0], p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > -0.1168 && n.getY(i) > 0.9) g.attributes.age.setX(i, -1);
  }
  // the rim under the dome: a cove that steps out from the cage, a heavy lip, a shelf where the wet has stood
  parts.push(hexMould([[0.058, 0.0745], [0.0795, 0.0745, 0.0014], [0.0795, 0.0795], [0.0815, 0.0852, 0.006], [0.0868, 0.0902, 0.006], [0.0945, 0.0925], [0.0985, 0.0925, 0.0016], [0.1, 0.0948, 0.0016], [0.1, 0.0998, 0.0022], [0.0968, 0.1018, 0.002], [0.074, 0.1024], [0.0702, 0.1036]], { corner: 0.0042 }));
  // where rain runs down and stands, the green sits: at the head of the foot's slope, on the shelf round the dome
  const wet = (g, how) => {
    const p = g.attributes.position, n = g.attributes.normal, q = g.attributes.age;
    for (let i = 0; i < p.count; i++) q.setX(i, Math.max(-1, q.getX(i) - Math.max(0, how(Math.hypot(p.getX(i), p.getZ(i)), p.getY(i), n.getY(i)))));
    return g;
  };
  wet(parts[0], (r, y, up) => (y > -0.15 && y < -0.119 && up > 0.1 ? 0.75 * Math.min(1, (y + 0.15) / 0.02) : 0));
  wet(parts[1], (r, y, up) => (up > 0.7 && y > 0.1 ? 0.85 * Math.min(1, Math.max(0, (0.092 - r) / 0.018)) : 0));
  // the cage's ceiling, with a hole for the smoke. (Without it one looked through the cuts of the dome and out by the
  // panes to the water, and they were not to be seen.) On top it lies in the dark of the dome; the flame warms its underside
  {
    const g = hexMould([[0.0588, 0.0764], [0.0215, 0.0764], [0.0215, 0.0748], [0.0588, 0.0748]], { edge: 0 }), n = g.attributes.normal;
    for (let i = 0; i < n.count; i++) g.attributes.age.setX(i, n.getY(i) > 0.5 ? -1 : -0.25);
    parts.push(g);
  }
  // the dome's ribs, its neck, then the round cap and the ball
  parts.push(ribs(DOME));
  parts.push(hexMould([[0.0232, 0.1735], [0.0262, 0.1748, 0.0012], [0.0262, 0.1772], [0.0238, 0.1795], [0.0236, 0.1845, 0.003], [0.0262, 0.1905, 0.004], [0.0302, 0.1942, 0.0015], [0.0308, 0.1978, 0.0016], [0.028, 0.1996], [0, 0.1996]], { corner: 0.0034 }));
  parts.push(turned([[0.0262, 0.1994], [0.0272, 0.2008, 0.0012], [0.0268, 0.2036, 0.0014], [0.0232, 0.2052], [0.0224, 0.2084, 0.0016], [0.0188, 0.2118, 0.003], [0.0126, 0.2146], [0.0088, 0.2172, 0.0015], [0.0078, 0.2196]], 26));
  {
    const ball = [];
    for (let i = 0; i <= 9; i++) {
      const a = -1.12 + (i / 9) * 2.4;
      ball.push([Math.cos(a) * 0.0114, 0.2288 + Math.sin(a) * 0.0108, 0.001]);
    }
    parts.push(turned(ball, 22));
  }
  // the cage: six framed windows, moulded outside, plain inside
  const SIDE = 0.0785, AP = SIDE * Math.cos(Math.PI / 6), TOP = 0.0752, FOOT = -0.1172;
  const onSide = (g, i, out) => {
    const b = (i / 6) * Math.PI * 2 + Math.PI / 3;
    return g.rotateY(-b + Math.PI / 2).translate(Math.cos(b) * out, 0, Math.sin(b) * out);
  };
  for (let i = 0; i < 6; i++) {
    const W = SIDE, H = TOP - FOOT, y = (TOP + FOOT) / 2;
    const face = framed(W, H, [[0, -0.0022], [0.0017, 0, 0.0012], [0.0098, 0, 0.0014], [0.0112, -0.0026], [0.0128, -0.0026, 0.001], [0.0142, -0.0044, 0.001], [0.0142, -0.0105]]);
    const back = framed(W - 0.0118, H, [[0, 0], [0.0083, 0]], 0.0142 / 0.0083).rotateY(Math.PI);
    parts.push(onSide(face.translate(0, y, 0), i, AP), onSide(back.translate(0, y, 0), i, AP - 0.0105));
  }
  // the door's two hinges and its hook, on the post at the lantern's left edge
  {
    const a = (210 * Math.PI) / 180, x = Math.cos(a), z = Math.sin(a), on = 0.0792;
    for (const y of [-0.072, 0.034]) {
      const barrel = turned([[0, y - 0.0125], [0.0026, y - 0.0125, 0.0008], [0.0034, y - 0.0105, 0.001], [0.0034, y + 0.0105, 0.001], [0.0026, y + 0.0125, 0.0008], [0, y + 0.0125]], 10);
      parts.push(barrel.translate(x * on, 0, z * on));
    }
    const hook = new THREE.TorusGeometry(0.0062, 0.0014, 7, 14, Math.PI * 1.25).rotateZ(Math.PI * 0.62).rotateY(-a).translate(x * 0.0845, -0.019, z * 0.0845);
    parts.push(aged(hook, 0.45, [0.03, 0.01]));
  }
  const plain = (gs) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)));
  const bronze = metalMaterial(uniforms, { color: 0x5e4c38 });
  inBody(plain(parts), bronze);
  // the ring and the eye it hangs in: they belong to the hand, and keep still when the lantern turns
  {
    const eye = new THREE.TorusGeometry(0.0104, 0.0034, 10, 22).rotateY(Math.PI / 2 + RING_TURN).translate(0, LOOP, 0);
    const ring = new THREE.TorusGeometry(0.046, 0.0047, 12, 64).rotateY(RING_TURN).translate(0, 0.298, 0);
    const m = new THREE.Mesh(plain([aged(eye, 0.15, [0.065, 0.02]), aged(ring, (x, y) => 0.12 + 0.75 * Math.max(0, Math.min(1, (y - 0.3) / 0.03)), [0.29, 0.03])]), bronze);
    m.frustumCulled = false;
    group.add(m);
  }
  const GRIP = new THREE.Vector3(0, 0.298 + 0.046, 0);

  /*
   * The pierced work: the dome and the brackets in the panes. Laid over what is behind them with soft edges, so
   * the far half is drawn before the flame and the near half after it (the lantern keeps one side to the eye:
   * the sides 0, 1 and 2 are the near ones, see body.rotation below).
   */
  {
    const at = [0];
    for (let i = 1; i < DOME.length; i++) at.push(at[i - 1] + Math.hypot(DOME[i][0] - DOME[i - 1][0], DOME[i][1] - DOME[i - 1][1]));
    const rise = at[at.length - 1];
    const width = (s) => {
      const q = s * rise;
      let i = 1;
      while (i < at.length - 1 && at[i] < q) i++;
      return DOME[i - 1][0] + ((DOME[i][0] - DOME[i - 1][0]) * (q - at[i - 1])) / (at[i] - at[i - 1]);
    };
    const pierced = metalMaterial(uniforms, { color: 0x5e4c38, lace: laceTexture(width, rise) });
    for (const [sides, order] of [[[3, 4, 5], 1], [[0, 1, 2], 4]]) {
      const lace = [wet(hexMould(DOME, { soft: true, lace: [0, 0.5], sides, edge: 0.25 }), (r, y) => 0.7 * Math.max(0, 1 - (y - 0.1015) / 0.016) + 0.45 * Math.max(0, (y - 0.158) / 0.0165))];
      for (const i of sides) {
        const pane = new THREE.PlaneGeometry(PANE.w, PANE.h), uv = pane.attributes.uv;
        const g = aged(pane, 0.05, [PANE.w, PANE.h]);
        for (let k = 0; k < g.attributes.uv.count; k++) g.attributes.uv.setX(k, 0.5 + 0.5 * g.attributes.uv.getX(k));
        lace.push(onSide(g.translate(0, (TOP + FOOT) / 2, 0), i, AP - 0.0062));
      }
      inBody(plain(lace), pierced).renderOrder = order;
    }
  }

  /* the glass, behind the pierced work */
  {
    const panes = [];
    for (let i = 0; i < 6; i++) panes.push(onSide(new THREE.PlaneGeometry(PANE.w + 0.002, PANE.h + 0.002).translate(0, (TOP + FOOT) / 2, 0), i, AP - 0.0088));
    inBody(plain(panes), glassMaterial(uniforms)).renderOrder = 3;
  }

  /* the light: a shallow gilt dish on a stem, and the wax that has melted in it */
  inBody(turned([[0, -0.1166], [0.0165, -0.1166], [0.0168, -0.1146, 0.001], [0.0098, -0.1124, 0.002], [0.0046, -0.1085, 0.002], [0.004, -0.1], [0.0062, -0.0978, 0.0015], [0.0062, -0.0955, 0.0015], [0.0042, -0.093], [0.0052, -0.0885, 0.002], [0.0145, -0.0842, 0.004], [0.0255, -0.0782, 0.004], [0.0298, -0.0712, 0.003], [0.0314, -0.0668, 0.001], [0.034, -0.0656, 0.0012], [0.0342, -0.0636, 0.0014], [0.0318, -0.0626, 0.0014], [0.0294, -0.0646, 0.0014], [0.0284, -0.0698], [0.02, -0.0715]], 30), metalMaterial(uniforms, { color: 0xb07c30, metalness: 0.88, patina: 0.35 }));
  const wax = new THREE.ShaderMaterial({
    uniforms: { ...uniforms },
    vertexShader: /* glsl */ `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main() { vP = position; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform vec3 flameCol; uniform vec3 airCol; uniform vec3 flameAt;
      void main() {
        // the flame shines down into the wax: bright by the wick, deep orange toward the rim
        float r = length(vP.xz) / 0.029;
        vec3 thru = mix(vec3(1.0, 0.70, 0.34), vec3(0.62, 0.2, 0.04), smoothstep(0.1, 0.95, r)) * (0.10 + 0.9 * exp(-r * r * 3.4));
        // melted, it mirrors: the flame's own image lies in it, drawn long toward the eye
        vec3 e = normalize(-vV), m = reflect(-e, normalize(vN)), l = normalize(flameAt - vV);
        float f = 0.04 + 0.96 * pow(1.0 - clamp(dot(vN, e), 0.0, 1.0), 5.0);
        vec3 col = vec3(0.85, 0.72, 0.52) * (airCol * 0.12) + flameCol * thru * 0.16 + (flameCol * 1.5 * pow(clamp(dot(m, l), 0.0, 1.0), 60.0) + airCol * 0.5) * f;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  inBody(turned([[0.0288, -0.0668], [0.0275, -0.0679], [0.0245, -0.0684], [0.006, -0.0684], [0.0025, -0.0676], [0, -0.0674]], 28), wax);
  inBody(new THREE.CylinderGeometry(0.0007, 0.001, 0.0085, 6).rotateZ(0.16).translate(0.0005, WICK + 0.0025, 0), new THREE.MeshBasicMaterial({ color: 0x120a05 }));

  // The flame: always turned to the eye. A pale body, an orange rim, a dark heart round the wick, blue at the foot.
  const flameMat = (dim, shift, size) =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { time, power: { value: 1 }, lean, tall, gust, both, dim: { value: dim }, shift: { value: shift }, size: { value: size } },
      vertexShader: /* glsl */ `varying vec2 vUv; uniform float tall; uniform float size; uniform vec3 shift;
        void main() {
          vUv = uv;
          vec4 at = modelViewMatrix * vec4(0.0, ${(WICK - 0.0008).toFixed(4)}, 0.0, 1.0);
          vec3 up = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), side = normalize(cross(up, normalize(-at.xyz)));
          float s = length(modelViewMatrix[0].xyz);
          at.xyz += s * (shift + side * (uv.x - 0.5) * 0.050 * size + up * (uv.y - 0.1) * 0.061 * tall * size);
          gl_Position = projectionMatrix * at;
        }`,
      fragmentShader: /* glsl */ `
        varying vec2 vUv; uniform float time; uniform float power; uniform float lean; uniform float dim; uniform float both; uniform float gust;
        float n(float x) { return sin(x) * 0.5 + sin(x * 2.3 + 1.7) * 0.3 + sin(x * 5.1 + 0.4) * 0.2; }
        void main() {
          float y = (vUv.y - 0.1) / 0.86, h = clamp(y, 0.0, 1.0);
          // the sway and the ripple that climb it
          float x = (vUv.x - 0.5) * 0.82 - ((n(time * 2.1) * (0.022 + 0.05 * gust) + lean) * h * h + (0.009 + 0.03 * gust) * sin(h * 8.0 - time * 8.0) * h * h) * (1.0 - 0.75 * both);
          float wide = 0.292 * pow(h + 0.012, 0.52) * pow(1.0 - h, 0.84);
          float d = abs(x) / max(wide, 1e-3);
          float inside = smoothstep(1.04, 0.8, d) * smoothstep(-0.015, 0.03, y) * smoothstep(1.0, 0.96, y);
          float heart = smoothstep(0.98, 0.3, d) * smoothstep(1.03, 0.8, h);
          vec3 col = mix(vec3(1.0, 0.34, 0.05) * 1.1, vec3(1.0, 0.76, 0.38) * 2.6, heart);
          // attention two ways at once: it burns white-gold
          col = mix(col, mix(vec3(1.0, 0.62, 0.26) * 1.3, vec3(1.0, 0.93, 0.76) * 2.9, heart), both);
          // clear and dim at the foot, where the wax's breath has not caught yet, darkest about the wick
          col *= 0.26 + 0.74 * smoothstep(0.04, 0.4, h + 0.1 * (1.0 - d));
          col *= 1.0 - 0.6 * exp(-pow(x / 0.032, 2.0) - pow((h - 0.06) / 0.12, 2.0));
          vec3 blue = vec3(0.05, 0.15, 0.8) * smoothstep(0.24, 0.02, h) * smoothstep(0.15, 0.85, d) * 0.8;
          // the faint skin of heat round it
          float skin = exp(-max(d - 0.9, 0.0) * 4.5) * smoothstep(-0.05, 0.12, y) * smoothstep(1.02, 0.7, y) * 0.085;
          gl_FragColor = vec4(((col + blue) * inside + vec3(1.0, 0.38, 0.08) * skin) * power * dim, 1.0);
        }`,
    });
  const time = { value: 0 }, lean = { value: 0 }, tall = { value: 1 }, gust = { value: 0 }, both = { value: 0 };
  const flames = [flameMat(1, new THREE.Vector3(), 1), flameMat(0.11, new THREE.Vector3(0.03, 0.024, -0.03), 0.72)]; // (the second: its image in the far pane)
  for (const m of flames) inBody(new THREE.PlaneGeometry(1, 1), m).renderOrder = 2;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffa04a, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
  glow.position.copy(FLAME);
  glow.scale.set(0.14, 0.14, 1);
  inner.add(glow);
  const AMBER = new THREE.Color(0xffc488), WHITE_GOLD = new THREE.Color(0xffe6bd), GLOW = glow.material.color.clone();
  const light = new THREE.PointLight(AMBER, 16, 30, 1.7);
  // well below and ahead of the lantern: it lights the ground and the faces you approach
  light.position.set(-0.05, -0.6, -0.5);
  group.add(light);

  let hand = null;
  // where the elbow lies: low, the arm reaches out; raised, the elbow drops toward you so the arm
  // still runs off the bottom of the screen (never a floating arm)
  const ELBOW_LOW = new THREE.Vector3(0.8, -0.8, 1);
  const ELBOW_HIGH = new THREE.Vector3(1.0, -1.25, 0.8);
  const elbow = new THREE.Vector3();
  let lastRaise = -1;
  // the modelled arm (arm.js): one mesh with two poses, carried and lifted, blended as the lantern rises
  let arm = null;
  // seeds of light gathered from the three centers: small motes that circle the flame
  const seeds = [];
  // the swing of the body on its loop
  const swing = { a: 0, v: 0, t: 0, yaw: 0, rate: 0 };
  const _m = new THREE.Matrix4(), _f = new THREE.Vector3(), _w = new THREE.Vector3(), _v = new THREE.Vector3(), _q = new THREE.Quaternion();
  // the air the flame meets as it is carried, in the eye's space, and where it was a moment ago
  const air = new THREE.Vector3(), was = new THREE.Vector3();
  let dt = 0;
  const mix = (a, b, k) => a + (b - a) * k;
  // Where the thumb's buttons begin on this screen (a part of its height; 1: there are none). They are looked at now
  // and then, wherever they have been put, and followed without a jump. (Where the page draws the Light button round
  // the lantern itself, body.atlantern, there is nothing to keep clear of: it hangs where it always hung.)
  const rides = [...document.styleSheets].some((sheet) => {
    try {
      return [...sheet.cssRules].some((r) => r.selectorText?.includes('.atlantern'));
    } catch {
      return false; // (a sheet from elsewhere may not be read)
    }
  });
  let buttons = 1, begins = 1, looked = -9, before = 0;
  const buttonsFrom = (t) => {
    if (!rides && Math.abs(t - looked) > 0.7) {
      looked = t;
      const b = document.getElementById('tLight')?.getBoundingClientRect();
      begins = b && b.width && b.top > innerHeight * 0.45 ? b.top / innerHeight : 1;
    }
    buttons += (begins - buttons) * (1 - Math.exp(-Math.min(0.1, Math.max(0, t - before)) * 3));
    before = t;
    return buttons;
  };

  return {
    group,
    /** Where the flame is in the eye's space (kept by update()): the phone's button is drawn round it. */
    flameAt: uniforms.flameAt.value,
    /** A seed from a woken center joins the flame (color: THREE.Color). */
    addSeed(color) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.scale.setScalar(0.028);
      inner.add(sp);
      seeds.push(sp);
    },
    /** The finale: the oldest seed leaves the flame. */
    removeSeed() {
      const sp = seeds.shift();
      if (sp) inner.remove(sp);
    },
    /** The modelled arm (what arm.js's loadArm gives): its meshes are already in this group's space. */
    attachArm(a) {
      arm = a;
      group.add(a.root);
    },
    /** Puts the player's hand (from people.js) on the ring. */
    attachHand(h) {
      hand = h;
      group.add(h.root);
      h.place(GRIP, ELBOW_LOW); // the arm runs off the lower right of the screen
    },
    /**
     * @param t        time in seconds
     * @param presence 0..1, how awake the player is; dims the flame
     * @param raise    0..1, how far the lantern is lifted
     * @param stride   walking phase, for sway
     * @param moving   0..1
     * @param camera   the eye it hangs from: its shape and angle of view decide where the lantern is carried
     * @param two      0..1, attention two ways at once (the light out, yourself remembered): the light goes white-gold
     * @param reading  0..1 (to 1.8 when you stand close), a stone's words are before you: the light is held further aside
     */
    update(t, presence, raise, stride, moving, camera, reading = 0, two = 0) {
      const flick = 0.9 + 0.06 * Math.sin(t * 11.3) + 0.04 * Math.sin(t * 23.7 + 1.3);
      const p = 0.18 + 0.82 * presence;
      /*
       * Where it is carried. (The arm's two poses were modelled for 70 degrees, a wide window, and the
       * places (0.36, -0.30, -0.72) and (0.198, -0.08, -0.66): POSES in blender/02_arm.py. Smaller, or
       * moved outward or down, the sleeve still runs off the screen's edge; moved inward or up, it would
       * show its end.) `zoom` keeps the picture when the angle of view is another one.
       *   wide: lower right; raised, it comes up beside what you look at, not over it.
       *   upright and narrow: smaller, nearer the edge and lower; raised, it stands at the right edge with
       *   its flame still in the picture, and leaves the middle to the stone. Where a thumb has its buttons
       *   it hangs just above them, smaller again (the Light button sat on the flame).
       */
      const aspect = camera.aspect, zoom = Math.tan((camera.fov * Math.PI) / 360) / 0.7002;
      const q = Math.min(1, Math.max(0, (1.25 - aspect) / 0.6)), narrow = q * q * (3 - 2 * q);
      const s0 = Math.min(1, Math.max(0.74, aspect / 1.6)), half = 0.504 * zoom * aspect;
      const thumbs = Math.min(1, Math.max(0, (0.97 - buttonsFrom(t)) / 0.14));
      const s = mix(s0 * zoom, 0.63 - 0.05 * raise * Math.min(1, reading) - thumbs * (0.105 - 0.045 * raise), narrow);
      const r = raise, aside = raise * reading;
      const wideX = Math.min(0.36 * zoom, half * 0.62) * (1 - 0.13 * r) + 0.045 * aside;
      const wideY = (-0.3 * (0.75 + 0.25 * s0) + 0.215 * r) * zoom;
      const tallX = half * (0.67 + 0.05 * thumbs + 0.035 * r * (1 - thumbs) + 0.095 * raise * Math.min(1, reading) * (1 - 0.5 * thumbs));
      const over = (1 - 2 * (buttons - 0.014)) * 0.504 * zoom + 0.208 * (0.63 - 0.105 * thumbs), tallY = Math.max(-0.315 * Math.max(1, zoom), over) + (0.2 - 0.04 * thumbs) * r;
      group.scale.setScalar(s);
      group.position.set(mix(wideX, tallX, narrow) + Math.sin(stride) * 0.012 * moving, mix(wideY, tallY, narrow) + Math.abs(Math.cos(stride)) * 0.012 * moving, -0.72 + r * 0.06);
      group.rotation.set(0.06 - r * 0.12, -0.3, Math.sin(stride) * 0.05 * moving + Math.sin(t * 1.3) * 0.015);

      // the lantern hangs: it lags behind a turn, and settles
      {
        dt = Math.min(0.05, Math.max(0, t - swing.t));
        swing.t = t;
        if (dt > 0) {
          let dy = camera.rotation.y - swing.yaw;
          dy = Math.atan2(Math.sin(dy), Math.cos(dy));
          swing.yaw = camera.rotation.y;
          const rate = Math.max(-3, Math.min(3, dy / dt)), pull = Math.max(-30, Math.min(30, (rate - swing.rate) / dt));
          swing.rate = rate;
          swing.v += (-42 * swing.a - 2.6 * swing.v + pull * 0.55 + Math.sin(stride) * moving * 1.6) * dt;
          swing.a = Math.max(-0.22, Math.min(0.22, swing.a + swing.v * dt));
        }
        // a pane toward the eye: the posts stand a sixth of a turn apart, and the flame between two of them
        const eye = Math.atan2(-group.position.x, -group.position.z);
        body.rotation.set(swing.v * 0.012, eye + 0.42 - group.rotation.y + Math.sin(t * 0.7) * 0.03 + swing.a * 0.5, swing.a);
      }

      // the flame in the eye's space (the group hangs from the camera) and in the world
      group.updateMatrix();
      body.updateMatrix();
      _f.copy(FLAME);
      _f.y -= LOOP;
      _f.applyMatrix4(_m.multiplyMatrices(group.matrix, body.matrix));
      uniforms.flameAt.value.copy(_f);
      // (the eye in the lantern's own space: for the thickness of the pierced metal)
      uniforms.eyeIn.value.set(0, 0, 0).applyMatrix4(_m.invert());
      uniforms.eyeIn.value.y += LOOP;

      /*
       * The flame is alive: it leans away from where it is carried, a little behind (turn, and it trails; walk on,
       * and it cowers and trembles), is pressed down when the lantern is lifted, and stands up again when you stand.
       */
      _w.copy(_f).applyMatrix4(camera.matrixWorld);
      if (dt > 0) {
        _v.subVectors(_w, was).divideScalar(dt);
        // (carried somewhere else at once: that is no wind)
        if (_v.lengthSq() > 100) _v.set(0, 0, 0);
        _v.applyQuaternion(_q.setFromRotationMatrix(camera.matrixWorld).invert());
        air.lerp(_v, 1 - Math.exp(-dt * 7));
      }
      was.copy(_w);
      const wind = Math.min(1, air.length() / 2.6);
      time.value = t;
      both.value = two;
      gust.value = wind;
      lean.value = Math.max(-0.26, Math.min(0.26, -air.x * 0.115)) + swing.a * 0.35;
      tall.value = (0.64 + 0.36 * p) * (0.92 + 0.12 * flick) * (1 + 0.14 * r) * (1 - 0.13 * wind - Math.max(-0.08, Math.min(0.16, air.y * 0.14)));
      const power = p * (0.85 + 0.15 * flick) * (1 + 0.12 * r);
      flames[0].uniforms.power.value = flames[1].uniforms.power.value = power;
      flames[1].uniforms.shift.value.x = 0.03 - swing.a * 0.12; // the pane it stands in turns under it
      uniforms.flameCol.value.setRGB(1.0, 0.52 + 0.24 * two, 0.18 + 0.32 * two).multiplyScalar(5.2 * p * flick * (1 + 0.3 * r));
      if (arm) {
        arm.setRaise(Math.min(1, Math.max(0, raise)));
        // the flame's light on the fist and the sleeve
        arm.uniforms.uLampPos.value.copy(_f);
        arm.uniforms.uLampCol.value.setRGB(1.0, 0.56 + 0.2 * two, 0.22 + 0.28 * two).multiplyScalar(0.95 * p * flick);
        // (never quite dark, in the tower either: it is a hand's length from the eye)
        const sky = arm.uniforms.uFillCol.value;
        uniforms.airCol.value.setRGB(Math.max(sky.r, 0.084), Math.max(sky.g, 0.08), Math.max(sky.b, 0.076));
      } else uniforms.airCol.value.setRGB(0.22, 0.25, 0.29);
      // what it throws on the standing stones
      lampLight.at.value.copy(_w);
      // (attention both ways: the rock goes dimmer, not paler, so that the gold in the words stands out)
      lampLight.col.value.setRGB(1.0, 0.62 + 0.06 * two, 0.31 + 0.08 * two).multiplyScalar(p * flick * (0.55 + 1.9 * r) * (1 - 0.45 * two));
      if (hand && Math.abs(raise - lastRaise) > 0.002) {
        lastRaise = raise;
        hand.place(GRIP, elbow.copy(ELBOW_LOW).lerp(ELBOW_HIGH, raise));
      }
      seeds.forEach((sp, i) => {
        const a = t * 1.3 + (i * Math.PI * 2) / 3;
        sp.position.set(Math.cos(a) * 0.03, -0.03 + Math.sin(t * 2 + i) * 0.006, Math.sin(a) * 0.03);
      });
      glow.material.opacity = (0.26 + 0.12 * r) * p * flick;
      glow.scale.setScalar(0.09 + 0.04 * p + r * 0.05 + two * 0.04);
      glow.material.color.copy(GLOW).lerp(WHITE_GOLD, two);
      const wide = two * (1 - 0.85 * Math.min(1, reading)); // (not on a stone you are reading)
      light.color.copy(AMBER).lerp(WHITE_GOLD, wide);
      light.intensity = (1.0 + 2.6 * p + raise * 3.0 * p) * flick * (1 + 0.5 * wide);
    },
  };
};
