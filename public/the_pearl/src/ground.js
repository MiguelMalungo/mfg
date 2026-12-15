/*
 * A plain test ground for a scene whose place has not landed yet (story.js). NOT the game's look: the banner says
 * "TEST GROUND". It is built from the scene's own layout in its chapter file, so the beats can be played and tested
 * before the painting and its walk floor exist.
 *
 *   ground: {
 *     x: [x0, x1], z: [z0, z1],                    the floor's extent (metres); he walks toward -z
 *     pits: [{ x: [a, b], z: [c, d], depth, back }]   channels and gaps: a floor at -depth (the jump lands across
 *                                                      them; one who falls in is set back at the mark `back`)
 *     posts: [{ x, z, r, h }]                       pillars: holes in the floor, and blocks for the camera
 *     steps: { z: [z0, z1], y }                      a drop (or rise) of y over that span, for a stair
 *     tone: '#cfc6b2'
 *   }
 *
 * Returns { scene, walk, blocks, light, pits, gate(name, x, z) }.
 */
import * as THREE from 'three/webgpu';
import { gridFloor } from './sleepers/floor.js';
import { makeDaylight } from './light.js';

const R = 0.25; // the hero's radius: the floor stops this far from a post

export function buildGround(g) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd8d0bf);
  scene.fog = new THREE.Fog(0xd8d0bf, 18, 60);
  const M = {
    ground: new THREE.MeshStandardMaterial({ color: g.tone || '#cfc6b2', roughness: 1, name: 'ground' }),
    stone: new THREE.MeshStandardMaterial({ color: '#8e877a', roughness: 1, name: 'stone' }),
    water: new THREE.MeshStandardMaterial({ color: '#3b4a57', roughness: 0.4, name: 'stone' }),
    wood: new THREE.MeshStandardMaterial({ color: '#5b4a3a', roughness: 1, name: 'wood' }),
  };
  const [x0, x1] = g.x;
  const [z0, z1] = g.z; // z0 < z1
  const pits = g.pits || [];
  const posts = g.posts || [];
  const steps = g.steps || null;
  const yAt = (x, z) => {
    if (!steps) return 0;
    const [a, b] = steps.z; // a < b
    if (z >= b) return 0;
    if (z <= a) return steps.y;
    return (steps.y * (b - z)) / (b - a);
  };
  const holes = posts.map((p) => [p.x - p.r - R, p.x + p.r + R, p.z - p.r - R, p.z + p.r + R]);
  const parts = [{ x: [x0, x1], z: [z0, z1], y: yAt, holes: pits.map((p) => [p.x[0], p.x[1], p.z[0], p.z[1]]) }];
  for (const p of pits) parts.push({ x: p.x, z: p.z, y: -p.depth });
  const walk = gridFloor(parts, holes);
  walk.visible = false;
  scene.add(walk);

  // what is seen: the floor (a strip per metre so the stair reads), the pits' water, the posts
  const blocks = [];
  const floorGeo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, Math.max(1, Math.round(z1 - z0)));
  floorGeo.rotateX(-Math.PI / 2);
  floorGeo.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const pa = floorGeo.attributes.position;
  for (let i = 0; i < pa.count; i++) pa.setY(i, yAt(pa.getX(i), pa.getZ(i)) - 0.01);
  floorGeo.computeVertexNormals();
  const floor = new THREE.Mesh(floorGeo, M.ground);
  floor.name = 'block_ground';
  floor.receiveShadow = true;
  scene.add(floor);
  blocks.push(floor);
  for (const p of pits) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(p.x[1] - p.x[0], p.depth, p.z[1] - p.z[0]), M.water);
    w.position.set((p.x[0] + p.x[1]) / 2, -p.depth / 2 + 0.005, (p.z[0] + p.z[1]) / 2);
    w.name = 'pit';
    scene.add(w);
  }
  for (const p of posts) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r * 1.05, p.h || 4, 14), M.stone);
    m.position.set(p.x, (p.h || 4) / 2 + yAt(p.x, p.z), p.z);
    m.castShadow = m.receiveShadow = true;
    m.name = 'block_post';
    scene.add(m);
    blocks.push(m);
  }
  const light = makeDaylight(scene, { size: 16, sun: 1.6, sky: 0.8, skyColor: 0xd8dce4, groundColor: 0x6a6050 });

  /** A gate (two posts and a lintel) at an exit, with a glow that shows when it is open. */
  function gate(name, x, z, facing = 0) {
    const grp = new THREE.Group();
    grp.name = 'gate_' + name;
    const y = yAt(x, z);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.6, 0.22), M.wood);
      post.position.set(s * 0.9, 1.3, 0);
      post.castShadow = true;
      grp.add(post);
    }
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.22, 0.3), M.wood);
    lintel.position.y = 2.65;
    grp.add(lintel);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(0.9, 24), new THREE.MeshBasicMaterial({ color: 0xfff1c8, transparent: true, opacity: 0, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.03;
    grp.add(glow);
    grp.position.set(x, y, z);
    grp.rotation.y = facing;
    scene.add(grp);
    return {
      group: grp,
      open(on) {
        glow.material.opacity = on ? 0.55 : 0;
      },
    };
  }
  return { scene, walk, blocks, light, pits, gate, yAt, M };
}
