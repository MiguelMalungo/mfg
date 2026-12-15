/*
 * Ink that falls: drops of the kit's blots (standin/flight-blot-*), shed by the eagle as it flies and by the hands as
 * they break. A small pool of cards, reused; each drop falls, trails behind with the wind, stretches and fades.
 */
import * as THREE from 'three/webgpu';

export function makeDrops(scene, sheets, { count = 24, order = 11 } = {}) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const pool = [];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({ map: sheets.drops[i % sheets.drops.length], transparent: true, depthWrite: false, fog: false });
    const m = new THREE.Mesh(geo, mat);
    m.visible = false;
    m.renderOrder = order;
    m.frustumCulled = false;
    scene.add(m);
    pool.push({ m, life: 0, age: 0, v: new THREE.Vector3(), size: 0.2, drag: 2 });
  }
  let next = 0;
  const color = new THREE.Color(0.05, 0.045, 0.04);
  return {
    pool,
    color,
    /** A drop at p (world), with a starting velocity, size (m) and life (s). */
    shed(p, v, size = 0.2, life = 1.5, drag = 2.5) {
      const d = pool[next];
      next = (next + 1) % pool.length;
      d.m.position.copy(p);
      d.v.copy(v);
      d.size = size;
      d.life = life;
      d.age = 0;
      d.drag = drag;
      d.m.rotation.z = Math.random() * 0.4 - 0.2;
      d.m.visible = true;
      return d;
    },
    /** wind: how fast the air goes by, m/s (drops are carried back by it). */
    update(dt, wind = 2.5) {
      let live = 0;
      for (const d of pool) {
        if (!d.m.visible) continue;
        d.age += dt;
        if (d.age >= d.life) {
          d.m.visible = false;
          continue;
        }
        live++;
        d.v.y -= 5.5 * dt;
        d.v.x += (-wind - d.v.x) * (1 - Math.exp(-d.drag * dt));
        d.m.position.addScaledVector(d.v, dt);
        const k = d.age / d.life;
        const stretch = 1 + Math.min(1.6, Math.abs(d.v.y) * 0.25);
        d.m.scale.set(d.size * (1 - 0.3 * k), d.size * stretch, 1);
        d.m.rotation.z = Math.atan2(d.v.x, -d.v.y) * 0.6;
        d.m.material.color.copy(color);
        d.m.material.opacity = (1 - k * k) * Math.min(1, d.age * 8);
      }
      return live;
    },
    dispose() {
      for (const d of pool) {
        scene.remove(d.m);
        d.m.material.dispose();
      }
      geo.dispose();
    },
  };
}
