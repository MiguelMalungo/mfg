/*
 * The far country under the letter: a sky of paper, then bands of painted distance, each a card at its own depth
 * sliding past at the same speed in metres, so the far ranges creep and the near cloud sweeps (parallax). The bands are
 * the paint kit's sheets (far.jpg, near.jpg: ink density, ends joined; mist.png: shade and cover), repeated sideways;
 * each range stands in its own cloud (a veil that thickens to its foot, its top edge a blot's), so no band ends in a
 * ruled line. Behind them, the owner's own paintings of the way (way(): the East, Sarbug, Egypt), each whole, as one plate.
 *
 * Heights are given as angles from the eye (degrees, + up), so the land lies the same on any screen; a tall phone sees
 * more sky above and more land below.
 */
import * as THREE from 'three/webgpu';
import { texture, uv, uniform, vec2, vec3, float, mix, smoothstep, sin, distance, max } from 'three/tsl';

const tanD = (d) => Math.tan((d * Math.PI) / 180);
const HALF_W = 0.9; // the widest half-angle seen sideways (tan): a wide screen with room for the eye's drift
const WHITE = new THREE.Color(1, 1, 1);
// Egypt's plate: its sky's ruled line (row 222 of 640) cut off; the arch of its ring of rocks (u, v of the plate as shown)
export const EGYPT_CROP = 228 / 640;
export const RING = [1470 / 1904, (401 - 228) / (640 - 228)];

export function makeLand(scene, sheets, { metresPerP = 480 } = {}) {
  const parts = [];
  const U = {
    top: uniform(new THREE.Color()),
    low: uniform(new THREE.Color()),
    sun: uniform(new THREE.Color()),
    sunK: uniform(0),
    flash: uniform(0),
    far: uniform(new THREE.Color()),
    near: uniform(new THREE.Color()),
    land: uniform(new THREE.Color()),
    mist: uniform(new THREE.Color()),
    town: uniform(new THREE.Color()),
  };

  /* ───────── the sky: paper, light at the horizon, the sun's glow ───────── */
  {
    const d = 420;
    const yb = d * tanD(-50);
    const yt = d * tanD(50);
    const w = 2 * d * HALF_W + 40;
    const geo = new THREE.PlaneGeometry(w, yt - yb);
    const mat = new THREE.MeshBasicNodeMaterial({ depthWrite: false, fog: false });
    const y = uv().y.mul(yt - yb).add(yb);
    const x = uv().x.sub(0.5).mul(w);
    const k = smoothstep(d * tanD(-4), d * tanD(30), y);
    let col = mix(vec3(U.low), vec3(U.top), k);
    // the sun (or the dusk) low on the right: a broad warm glow
    const sd = distance(vec2(x, y), vec2(d * 0.42, d * tanD(3)));
    const glow = float(1).sub(smoothstep(0, d * 0.6, sd)).pow(2.2).mul(U.sunK);
    col = mix(col, vec3(U.sun), glow);
    // the paper's tooth, and a slow mottling of the wash
    const tooth = texture(sheets.paper, uv().mul(vec2(6, 6 * ((yt - yb) / w)))).r.sub(0.5).mul(0.16);
    const mott = texture(sheets.blots, uv().mul(vec2(1.3, 1.3 * ((yt - yb) / w)))).r.sub(0.5).mul(0.08);
    col = col.mul(float(1).add(tooth).add(mott)).add(vec3(1, 0.85, 0.5).mul(U.flash));
    mat.colorNode = col;
    const m = new THREE.Mesh(geo, mat);
    m.position.set(0, (yt + yb) / 2, -d);
    m.renderOrder = 0;
    m.frustumCulled = false;
    m.name = 'flight_sky';
    scene.add(m);
    parts.push({ m });
  }

  /**
   * A band of distance. tex: its sheet; d: depth (m); span: [top, bottom] the sheet's own rows, as angles; plane:
   * [top, bottom] the card's, as angles (below the sheet its last row goes on); veil: [start, full] angles where its
   * own cloud thickens to its foot (null: none); kind 'ink' (a density) or 'mist' (shade and cover).
   */
  function band({ name, tex, d, span, plane, veil = null, kind = 'ink', ink, inkK = 1, order, speed = 1, flipX = false, gaps = null, foot = null, phase = 0, tone = null }) {
    const yt = d * tanD(plane[0]);
    const yb = d * tanD(plane[1]);
    const st = d * tanD(span[0]);
    const sb = d * tanD(span[1]);
    const aspect = tex.image.width / tex.image.height;
    const tileW = (st - sb) * aspect;
    const w = 2 * d * HALF_W + 12;
    const rep = w / tileW;
    const scroll = uniform(phase);
    const vis = uniform(1);
    const geo = new THREE.PlaneGeometry(w, yt - yb);
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false });
    const y = uv().y.mul(yt - yb).add(yb);
    const qx = uv().x.mul(flipX ? -rep : rep).add(scroll);
    const q = vec2(qx, y.sub(sb).div(st - sb));
    let opacity;
    if (kind === 'ink') {
      const a = texture(tex, q).r.mul(inkK).clamp(0, 1);
      let both = a;
      let inkShare = float(1);
      if (veil) {
        // its foot stands in cloud; the cloud's top edge is a blot's, not a rule
        const edge = texture(sheets.blots, q.mul(vec2(0.5, 0.35))).r.sub(0.5).mul((st - sb) * 0.35);
        const v = float(1).sub(smoothstep(d * tanD(veil[1]), d * tanD(veil[0]), y.add(edge))).mul(0.95);
        both = a.add(v).sub(a.mul(v));
        inkShare = a.mul(float(1).sub(v.mul(0.8))).div(max(both, 0.001)).clamp(0, 1);
      }
      mat.colorNode = mix(vec3(U.mist), vec3(ink), inkShare);
      opacity = both;
    } else {
      const s = texture(tex, q);
      const mc = tone ? vec3(tone) : vec3(U.mist);
      mat.colorNode = mix(mc, mc.mul(vec3(0.62, 0.62, 0.66)), s.r.mul(tone ? 0.35 : 0.7));
      opacity = s.a.mul(float(1).sub(smoothstep(0.88, 1.0, q.y))); // (its sheet's top row is not carried up the sky)
    }
    if (gaps) {
      // banks with open sky between them
      // (shaped by a blot's wash, across and up: no straight upright edge where a bank begins or ends)
      const n = texture(sheets.blots, vec2(qx.mul(gaps[0] * 1.7), q.y.mul(0.55).add(qx.mul(0.13)))).r.sub(0.5).mul(2.4);
      const g = sin(qx.mul(6.2832 * gaps[0]).add(1.7)).add(sin(qx.mul(6.2832 * gaps[1]).add(0.3)).mul(0.6)).mul(0.6).add(n);
      opacity = opacity.mul(smoothstep(gaps[2], gaps[2] + 1.1, g));
    }
    if (foot) opacity = opacity.mul(smoothstep(d * tanD(foot[1]), d * tanD(foot[0]), y)); // (thins away at its foot)
    mat.opacityNode = opacity.mul(vis);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(0, (yt + yb) / 2, -d);
    m.renderOrder = order;
    m.frustumCulled = false;
    m.name = `flight_${name}`;
    scene.add(m);
    const part = { m, name, scroll, vis, tileW, speed };
    parts.push(part);
    return part;
  }

  // (no band has gaps cut in it any more: the gaps' ends read as panels and seams; the mist sheet's own shapes only)
  const B = {
    mistFar: band({ name: 'mistFar', tex: sheets.mist, d: 170, span: [5, -9], plane: [6, -50], kind: 'mist', order: 2, phase: 0.3 }),
    mistMid: band({ name: 'mistMid', tex: sheets.mist, d: 60, span: [-3, -17], plane: [-2, -55], kind: 'mist', order: 5, flipX: true }),
    mistLow: band({ name: 'mistLow', tex: sheets.mist, d: 24, span: [-12, -26], plane: [-11, -60], kind: 'mist', order: 7, phase: 0.6 }),
    // in front of the eagle: cloud sweeping past close by, low; and a bank right across where one land becomes another
    front: band({ name: 'front', tex: sheets.mist, d: 7, span: [-15, -33], plane: [-14, -60], kind: 'mist', order: 20, speed: 0.55 }),
    // (the bank is drawn under the bird though it passes nearer: the bird is never lost in it)
    bank: band({ name: 'bank', tex: sheets.mist, d: 8, span: [22, -14], plane: [22, -40], kind: 'mist', order: 8.4, speed: 0.6, flipX: true }),
  };

  /* ───────── the owner's paintings of the way: each slides past WHOLE, as one plate ─────────
     A plate is far off: it covers the frame's height (and a margin) whatever the screen's shape, its own shape kept
     (never scaled on one axis; a tall phone sees a narrower part of it), and slides slowly across, from the column
     `from` to the column `to` of the painting at the frame's middle over its share of the way (clamped so the frame
     never runs off its ends). The sense of speed is the mist and the wind's strokes passing in front, not the
     painting. Sarbug alone has a second layer: its ridge with the wall and towers, cut along its painted skyline,
     sliding a very little faster than the plate under it (the plate is left whole). */
  const plateGeo = new THREE.PlaneGeometry(1, 1);
  function plate(tex, order, name, crop) {
    const tint = uniform(new THREE.Color(1, 1, 1));
    const vis = uniform(0);
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false });
    const q = vec2(uv().x, uv().y.mul(1 - crop).add(0)); // (the rows below its crop: the plate's top row is `crop` down)
    const s = texture(tex, q);
    mat.colorNode = s.rgb.mul(vec3(tint));
    // it comes in (and goes) through a wash of the kit's blots, never as a dissolve of the whole or an edge:
    // its darkest blots first, all of it at vis 1
    const m = texture(sheets.blots, uv().mul(0.9).add(0.05)).r; // (one sheet of blots across the plate: no tile's edge in it)
    const w = 0.5;
    const t = vis.mul(1 + 2 * w).sub(w).add(m.sub(0.5).mul(2 * w));
    mat.opacityNode = s.a.mul(smoothstep(0, 1, t.clamp(0, 1)));
    const mesh = new THREE.Mesh(plateGeo, mat);
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    mesh.name = name;
    mesh.visible = false;
    scene.add(mesh);
    parts.push({ m: mesh, own: true });
    return { m: mesh, tint, vis };
  }
  const PD = 400; // (its distance: far beyond everything else)
  /** key: the painting; span: [from, to] share of the way; cols: [from, to] its column at the frame's middle (to may be
   * a function of the frame's half width in the plate, for an end that must stand at one place on any screen); crop:
   * the share of its rows cut off the top (Egypt's sky ends in a ruled line, the painting's own panel edge). */
  function way(key, span, cols, order, crop = 0) {
    const w = sheets.ways[key];
    const aspect = w.info.aspect / (1 - crop);
    const main = plate(w.plate, order, `flight_${key}`, crop);
    const ridge = w.ridge ? plate(w.ridge, order + 2, `flight_${key}_ridge`, crop) : null;
    const at = { x: 0, y: 0, wd: 1, h: 1, half: 0.5 };
    return {
      key, main, ridge, at,
      /** p: share of the way; v: how much it shows; cam: the frame (fov, aspect, position); tone: a Color. */
      set(p, v, cam, tone) {
        const on = v > 0.002;
        main.m.visible = on;
        if (ridge) ridge.m.visible = on;
        const vf = (cam.fov * Math.PI) / 180;
        const ang = vf + 0.2; // (the frame's height and a margin)
        const h = 2 * PD * Math.tan(ang / 2);
        const wd = h * aspect;
        const sw = 2 * PD * Math.tan(vf / 2) * cam.aspect; // (the frame's width there)
        const half = Math.min(0.5, sw / wd / 2 + 0.004);
        const t = Math.max(0, Math.min(1, (p - span[0]) / (span[1] - span[0])));
        const c1 = typeof cols[1] === 'function' ? cols[1](half) : cols[1];
        const u = Math.max(half, Math.min(1 - half, cols[0] + (c1 - cols[0]) * t));
        const y = cam.position.y * 0.3 + PD * Math.tan(-0.5 * Math.PI / 180);
        Object.assign(at, { x: cam.position.x - (u - 0.5) * wd, y, wd, h, half });
        if (!on) return;
        for (const [pl, du] of [[main, 0], [ridge, 0.022 * (t - 0.5)]]) {
          if (!pl) continue;
          pl.m.scale.set(wd, h, 1);
          pl.m.position.set(cam.position.x - (u + du - 0.5) * wd, y, -PD);
          pl.vis.value = v;
          pl.tint.value.copy(tone);
        }
      },
      /** A point of the painting (u, v of the plate as shown, from its top left) in the world, as last laid. */
      point(u, v, out = new THREE.Vector3()) {
        return out.set(at.x + (u - 0.5) * at.wd, at.y + (0.5 - v) * at.h, -PD);
      },
    };
  }
  // the East at dawn: from its gold cloud sea to its tree mass; Sarbug: its wall and towers come overhead as the
  // hands rise thickest; Egypt: the flight ends over the ring of black rocks, its arch a little right of the middle
  const W = {
    east: way('east', [0.0, 0.44], [0.2, 0.78], 0.5),
    sarbug: way('sarbug', [0.36, 0.88], [0.3, 0.84], 0.6),
    egypt: way('egypt', [0.78, 1.0], [0.32, (half) => RING[0] - 0.3 * half], 0.7, EGYPT_CROP),
  };

  /* ───────── a pale veil low behind the hands of Sarbug (they are dark: against it they read) ───────── */
  const veilTone = uniform(new THREE.Color(0.8, 0.74, 0.62));
  B.veil = band({ name: 'veil', tex: sheets.mist, d: 15, span: [16, -24], plane: [17, -70], kind: 'mist', order: 7.1, flipX: true, phase: 0.4, tone: veilTone });
  B.veil.vis.value = 0;

  return {
    U,
    bands: B,
    ways: W,
    veilTone,
    /** Moves the country by `metres` (the world going by) and sets its light. */
    update(dt, metres, light, p, vis, cam = null, tone = null) {
      for (const b of Object.values(B)) b.scroll.value += (metres * b.speed) / b.tileW;
      U.top.value.copy(light.top);
      U.low.value.copy(light.low);
      U.sun.value.copy(light.sun);
      U.sunK.value = light.sunK;
      U.far.value.copy(light.far);
      U.near.value.copy(light.near);
      U.land.value.copy(light.land);
      U.mist.value.copy(light.mist);
      U.town.value.copy(light.town);
      for (const k in vis) if (B[k]) B[k].vis.value = vis[k];
      if (cam) for (const k in W) W[k].set(p, vis[k] ?? 0, cam, tone ?? WHITE);
    },
    dispose() {
      const geos = new Set();
      for (const { m } of parts) {
        scene.remove(m);
        geos.add(m.geometry);
        m.material.dispose();
      }
      for (const g of geos) g.dispose();
    },
  };
}
