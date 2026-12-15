/*
 * The test yard (M0): grey stand-ins for the engine to walk, climb and bump into. NOT the game's look, and never to be
 * shown as the game (PLAN.md section 2). Made by blender/standin_yard.py, which describes every piece.
 *
 * Three.js coordinates: x as in Blender, z = -(Blender y). So the wall is at z = -10, the platform at x 2..8,
 * z -8..-2 (1.5 m up), the ramp up its south side (x 3.5..6.5, z 4 -> -2), the steps up its west side
 * (x -1 -> 2, z -6.5..-3.5), the usable box at (3, 9).
 */
import * as THREE from 'three/webgpu';
import { makeNav } from '../nav.js';
import { makeDaylight } from '../light.js';
import { POEM, OWN } from '../texts.js';

export default function makeYard(E) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xa7b4c0);
  const ch = {
    name: 'yard',
    scene,
    nav: null,
    blocks: [],
    walkMesh: null,
    spawn: { x: 0, z: 8, facing: Math.PI }, // facing north (-z), toward the platform and the wall
    light: null,
    box: null,
  };

  ch.load = async () => {
    const gltf = await E.loadGLB('assets/standin/yard.glb');
    const root = gltf.scene;
    scene.add(root);
    root.updateMatrixWorld(true);
    root.traverse((o) => {
      if (!o.isMesh) return;
      if (o.name === 'walk') ch.walkMesh = o;
      else if (o.name.startsWith('block')) {
        ch.blocks.push(o);
        o.castShadow = o.name !== 'block_ground';
        o.receiveShadow = true;
        if (o.userData.usable) ch.box = o;
      }
    });
    if (!ch.walkMesh) throw new Error('yard.glb has no mesh named walk');
    ch.nav = makeNav(ch.walkMesh);
    // the walk mesh is never drawn, except as a wireframe with ?debug
    ch.walkMesh.material = new THREE.MeshBasicMaterial({ color: 0xffd400, wireframe: true });
    ch.walkMesh.position.y += 0.02;
    ch.walkMesh.visible = false;
    // a metre grid on the ground, so movement reads (test marking, not a look)
    const grid = new THREE.GridHelper(30, 30, 0x5a5f66, 0x5a5f66);
    grid.position.y = 0.004;
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    scene.add(grid);
    ch.light = makeDaylight(scene, { size: 14 });
  };

  const onAct = () => {
    const n = E.save.get('yard.box', 0) + 1;
    E.save.set('yard.box', n);
    // alternately a poem line and one of ours, so both styles can be seen; the gold line steps through three brightnesses
    E.ui.card(n % 2 ? POEM.J1 : OWN.yardBox, 5);
    E.ui.heart([0.35, 1, 0.1][n % 3]);
  };

  ch.enter = () => {
    E.ui.banner("TEST YARD, NOT THE GAME'S LOOK");
    E.ui.heart(0.35);
    if (ch.box) E.usable(ch.box, { word: 'touch the box', onAct, radius: 1.6 });
    E.ui.card(OWN.yardHello, 6);
  };
  ch.update = () => {};
  ch.leave = () => {
    E.ui.banner(null);
    E.ui.heart(0);
  };
  return ch;
}
