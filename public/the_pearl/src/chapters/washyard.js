/*
 * The wash yard: a small corner to judge ?look=wash on (ink and wash on paper). A LOOK TEST, NOT A LEVEL, and never
 * to be shown as the game. Made by blender/standin_washyard.py, which describes every piece. Reached with ?at=washyard.
 *
 * Three.js coordinates: x as in Blender, z = -(Blender y). So the spawn is at (0, 10) on the low ground facing north;
 * the stair runs from z 1.75 (foot) to z -8 (the top, 6 m up), straight through the taq at z -12.5; the cliff and its
 * three ledges stand north-west (face near z -2); the pool of ink is at (-8, 6); the standing rocks are east.
 */
import * as THREE from 'three/webgpu';
import { readPlace } from './place.js';

export default function makeWashYard(E) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xd9ccb0);
  const ch = {
    name: 'washyard',
    scene,
    nav: null,
    blocks: [],
    walkMesh: null,
    water: [],
    spawn: { x: 0, z: 10, facing: Math.PI },
    light: null,
  };

  // (read as every place is: walk, block*, ink_water and the baked ink colour; place.js says how)
  ch.load = () => readPlace(E, ch, 'assets/standin/washyard.glb');

  ch.enter = () => {
    E.ui.banner('LOOK TEST, NOT A LEVEL');
  };
  ch.update = () => {};
  ch.leave = () => {
    E.ui.banner(null);
  };
  return ch;
}
