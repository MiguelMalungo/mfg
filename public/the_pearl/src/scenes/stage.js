/*
 * A stand-in painted scene, for the moments' test chapters only (try-*.js), until the places sessions' scene files
 * and the engine's own way of drawing a painted scene land (PLAN.md section 11). It does what that way is to do, in
 * the simplest form:
 *   - the painting is the picture behind everything, pixel for pixel: a flat card filling the painter's own view;
 *   - the eye never moves: the camera stands at the painter's eye and looks where he looked;
 *   - the frame is the engine's own window on the painting (camera.js makeShotCam), which slides to follow the
 *     prince and closes in until he stands a share of its height; a tall phone window shows a tall slice of it;
 *   - the ground he walks on is not drawn: a flat walkable rectangle, placed so that his feet stand where the
 *     painting's own figure stood, at its painted size.
 * It sets `ch.shot` in the form shotOf() (kit.js) reads, so moments place their things on the painting the same way
 * here as in the real scenes.
 *
 *   makeStage(E, {
 *     name,                       the chapter's name (try-bay ...)
 *     paintings: [urls],          the first that loads is the painting (assets/paintings/<scene>.jpg first)
 *     size: [1456, 816],          the painting's pixels
 *     fovH: 50,                   degrees across the painting
 *     pitch: -6,                  degrees the painter looked down (negative) or up
 *     stand: { u, v, h },         where the painted figure's feet are (u, v in 0..1 from the top left) and his
 *                                 painted height as a share of the painting's height
 *     walk: { left, right, near, far },  metres of walkable ground round that spot (near: toward the eye)
 *     facing: Math.PI,            the way he faces at the start (PI: into the picture)
 *     window: { close, tall, slide },  the engine's window numbers, as a place's json gives them (camera.js);
 *                                 { close: 1, tall: 0 } keeps the whole painting in view on a wide screen
 *     tone: 1                     a multiplier for the painting (night: 0.35 ...)
 *   })
 * returns a chapter object (engine.js head) with, besides: shot, backdrop (the card), ground (y of the floor = 0),
 * frame() (the engine's window now: { u0, v0, u1, v1 }, shares of the painting).
 */
import * as THREE from 'three/webgpu';
import { makeNav } from '../nav.js';
import { firstPaint } from './kit.js';

const H = 1.35; // the prince's height (m); his figure measures its own, this only places the eye

export function makeStage(E, cfg) {
  const size = cfg.size || [1456, 816];
  const aspect = size[0] / size[1];
  const fovH = cfg.fovH ?? 50;
  const fovV = (2 * Math.atan(Math.tan((fovH * Math.PI) / 360) / aspect) * 180) / Math.PI;
  const pitch = ((cfg.pitch ?? -6) * Math.PI) / 180;
  const stand = cfg.stand || { u: 0.5, v: 0.85, h: 0.08 };
  const walk = { left: 6, right: 6, near: 2, far: 10, ...(cfg.walk || {}) };

  // the painter's camera: level but for its pitch, looking along -z
  const pcam = new THREE.PerspectiveCamera(fovV, aspect, 0.05, 1000);
  pcam.rotation.set(pitch, 0, 0, 'YXZ');
  pcam.updateMatrixWorld();
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(pcam.quaternion);
  // the ray through his painted feet, and the distance that gives him his painted height
  const ray = new THREE.Vector3(2 * stand.u - 1, 1 - 2 * stand.v, 0.5).unproject(pcam).sub(pcam.position).normalize();
  const depth = H / (stand.h * 2 * Math.tan((fovV * Math.PI) / 360)); // along the view's axis
  const eye = ray.clone().multiplyScalar(-depth / ray.dot(fwd)); // his feet are at the origin
  pcam.position.copy(eye);
  pcam.updateMatrixWorld();
  const target = eye.clone().add(fwd);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1712);
  const ch = {
    name: cfg.name,
    scene,
    nav: null,
    blocks: [],
    walkMesh: null,
    spawn: { x: 0, z: 0, facing: cfg.facing ?? Math.PI },
    light: null,
    shot: {
      painting: null,
      size,
      eye: eye.toArray(),
      target: target.toArray(),
      fovH,
      window: cfg.window ?? null,
    },
    ground: 0,
    backdrop: null,
  };


  ch.load = async () => {
    const tex = await firstPaint(cfg.paintings || []);
    if (!tex) throw new Error(`${cfg.name}: no painting would load (${(cfg.paintings || []).join(', ')})`);
    ch.shot.painting = ch.shot.src = tex.image?.src || cfg.paintings[0]; // (src: kept when the engine works the shot out)
    // the painting: a card far off that fills the painter's view exactly
    const D = 400;
    const hgt = 2 * D * Math.tan((fovV * Math.PI) / 360);
    const card = new THREE.Mesh(
      new THREE.PlaneGeometry(hgt * aspect, hgt),
      new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(cfg.tone ?? 1, cfg.tone ?? 1, cfg.tone ?? 1), depthWrite: false, fog: false }),
    );
    card.name = 'painting';
    card.position.copy(eye).addScaledVector(fwd, D);
    card.quaternion.copy(pcam.quaternion);
    card.renderOrder = -10;
    card.frustumCulled = false;
    scene.add(card);
    ch.backdrop = card;
    pcam.far = D * 1.2;

    // the floor he walks: a flat rectangle at y 0, never drawn
    const g = new THREE.PlaneGeometry(walk.left + walk.right, walk.near + walk.far, 8, 8);
    g.rotateX(-Math.PI / 2);
    g.translate((walk.right - walk.left) / 2, 0, (walk.near - walk.far) / 2);
    const wm = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffd400, wireframe: true }));
    wm.name = 'walk';
    wm.visible = false;
    scene.add(wm);
    wm.updateMatrixWorld(true);
    ch.walkMesh = wm;
    ch.nav = makeNav(wm);

    // light for the figure: soft, from the painting's side
    scene.add(new THREE.HemisphereLight(0xf2e6cc, 0x3a3226, 1.6));
    const sun = new THREE.DirectionalLight(0xfff2d8, 1.4);
    sun.position.set(-4, 8, 6);
    scene.add(sun);

    // his shadow: a soft ink pool under his feet (the engine's painted places will lay their own)
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 2, 32, 32, 31);
    gr.addColorStop(0, 'rgba(20,16,10,0.55)');
    gr.addColorStop(1, 'rgba(20,16,10,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    const st = new THREE.CanvasTexture(c);
    st.colorSpace = THREE.SRGBColorSpace;
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.5), new THREE.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false }));
    pool.rotation.x = -Math.PI / 2;
    pool.renderOrder = -1;
    scene.add(pool);
    ch.pool = pool;
  };


  let far0 = null;
  ch.enter = () => {
    // (the painting card stands at 400 m: the engine's camera sees to 300 m, so reach past it while this stage holds)
    far0 = E.camera.far;
    E.camera.far = Math.max(far0, pcam.far);
    E.camera.updateProjectionMatrix();
    E.input.dragged = true; // (no looking round in a painting: the "drag to look" line is not wanted)
    E.cam.yaw = 0; // his keys are the painter's: forward is into the picture
    if (cfg.sign) E.ui.banner(cfg.sign);
  };
  ch.update = (dt) => {
    E.cam.yaw = 0;
    if (ch.pool) {
      ch.pool.position.set(E.hero.pos.x, E.hero.pos.y + 0.01, E.hero.pos.z);
      ch.pool.visible = E.hero.model.visible;
    }
  };
  ch.leave = () => {
    if (far0 !== null) (E.camera.far = far0), E.camera.updateProjectionMatrix();
    far0 = null;
    E.ui.banner(null);
  };
  ch.frame = () => {
    const w = E.shotCam?.win;
    if (!w) return null;
    return { u0: w.x / size[0], v0: w.y / size[1], u1: (w.x + w.w) / size[0], v1: (w.y + w.h) / size[1] };
  };
  ch.painterCamera = pcam;
  return ch;
}

// The stand-in stage of each moment, as its try chapter sets it (painting, painter's eye, where he stands).
// A chapter that has no painted place of its own can do: makeStage(E, { ...STAGES.bay, name: 'my-chapter' }).
export const STAGES = {
  flight: { paintings: ['src/scenes/standin/10-letter-eagle-3.jpg'], fovH: 50, pitch: -2, stand: { u: 0.573, v: 0.5, h: 0.08 }, walk: { left: 1, right: 1, near: 0.5, far: 0.5 }, tone: 0.45 },
  bay: { paintings: ['assets/paintings/bay.jpg', 'src/scenes/standin/11-serpent-4.jpg'], fovH: 55, pitch: -4, stand: { u: 0.219, v: 0.755, h: 0.087 }, walk: { left: 2.5, right: 3, near: 1, far: 2.5 }, window: { close: 1, tall: 0 } },
  coils: { paintings: ['assets/paintings/coils-2x.jpg', 'assets/paintings/coils.jpg', 'src/scenes/standin/11-serpent-3.jpg'], fovH: 60, pitch: -12, stand: { u: 0.454, v: 0.83, h: 0.08 }, walk: { left: 1.5, right: 1.5, near: 0.8, far: 0.8 } },
  robe: { paintings: ['assets/paintings/robe.jpg', 'src/scenes/standin/12-robe-mirror-1.jpg'], fovH: 50, pitch: -10, stand: { u: 0.318, v: 0.9, h: 0.065 }, walk: { left: 2, right: 2, near: 1.5, far: 3 } },
  court: { paintings: ['assets/paintings/court.jpg', 'src/scenes/standin/court-hall.jpg', 'src/scenes/standin/07-hall-1.jpg'], fovH: 50, pitch: -4, stand: { u: 0.502, v: 0.85, h: 0.06 }, walk: { left: 5, right: 5, near: 9.2, far: 0.4 } },
};
