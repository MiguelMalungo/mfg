/*
 * A plain daylight rig for a place: a sun with soft shadows and a sky light. No look decisions (PLAN.md section 2):
 * neutral white light, values a place may change. The sun's shadow box follows the hero, so a big place needs no
 * huge shadow map.
 *
 *   const day = makeDaylight(scene, { size: 14 })    day.follow(hero.pos) once a frame
 */
import * as THREE from 'three/webgpu';

export function makeDaylight(scene, opt = {}) {
  const size = opt.size ?? 14; // half the shadow box, metres
  const dir = new THREE.Vector3(...(opt.dir ?? [-0.45, 0.8, 0.4])).normalize();
  const sun = new THREE.DirectionalLight(0xffffff, opt.sun ?? 2.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -size;
  sun.shadow.camera.right = size;
  sun.shadow.camera.top = size;
  sun.shadow.camera.bottom = -size;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 80;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = opt.softness ?? 3; // (PCF filter width: soft edges)
  scene.add(sun, sun.target);
  const sky = new THREE.HemisphereLight(opt.skyColor ?? 0xdfe8f2, opt.groundColor ?? 0x6d6a64, opt.sky ?? 1.1);
  scene.add(sky);
  return {
    sun,
    sky,
    follow(p) {
      // (snapped to whole shadow texels, so edges do not crawl as the hero moves; a look may change the map's size)
      const texel = (2 * size) / sun.shadow.mapSize.x;
      const x = Math.round(p.x / texel) * texel;
      const z = Math.round(p.z / texel) * texel;
      sun.target.position.set(x, p.y, z);
      sun.position.set(x + dir.x * 40, p.y + dir.y * 40, z + dir.z * 40);
      sun.target.updateMatrixWorld();
    },
  };
}
