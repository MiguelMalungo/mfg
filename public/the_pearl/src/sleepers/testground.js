/*
 * The sleepers' test place: built here in code (boxes and a walk floor), so every rule of the sleepers can be tried in
 * a minute. NOT a place of the game: its sign says so. Three.js coordinates, metres; he arrives at the south end
 * (z = +13.5) facing north (-z).
 *
 *   south   z 18 .. -12   the first light (2.2, 15.5); two walkers and a runner on open ground with a rock; a light to
 *                         the west (-7, 2); a wall across at z = -4 with a gateway 1.5 m wide, a crawler lying in it
 *   middle  z -4 .. -12   the fast crawler; a rock; a light (-6, -9)
 *   gap     z -12 .. -13.5   a ditch 1.5 m across and 1.2 m deep: a running jump clears it, a walking one falls in;
 *                         from its bottom a sunken lane (x 7 .. 9) climbs back up to the south ground
 *   break   x 6 .. 10, z -17.5 .. -16.5   a broken place in the ground, 1 m across, with open air under it (a scene's
 *                         `gap`): a running jump clears it; a walking one comes down in it and he is back at its edge
 *   north   z -13.5 .. -30   a ledge 0.6 m high (x -8.25 .. -4.75, z -24.25 .. -20.75) with a bottle on it, where no
 *                         sleeper can follow; a light (5, -20); a walker and a runner; the last light (0, -27.5)
 *
 * Bottles: by the west light, by the middle light, on the ledge, by the north light.
 * Material names choose the wash look's paint (wash.js, washRole): ground, stone, rock, wood.
 */
import * as THREE from 'three/webgpu';
import { gridFloor } from './floor.js';

const R = 0.25; // his radius: the floor stops this far from anything standing on it

export const LAYOUT = {
  spawn: { x: 0, z: 13.5, facing: Math.PI },
  lights: [
    { x: 2.2, z: 15.5, name: 'first' }, // (to one side: behind him on the camera's line it hid him at the start; 3 m off, he still starts in its light)
    { x: -7, z: 2, name: 'west' },
    { x: -6, z: -9, name: 'middle' },
    { x: 5, z: -20, name: 'north' },
    { x: 0, z: -27.5, name: 'last' },
  ],
  sleepers: [
    { kind: 'walker', x: 4, z: 6, facing: 0 },
    { kind: 'walker', x: -2, z: 3, facing: 0.6 },
    { kind: 'runner', x: 7, z: 0, facing: -0.8 },
    { kind: 'crawler', x: 0, z: -4, facing: 0 },
    { kind: 'fastcrawler', x: 3, z: -9, facing: 0.4 },
    { kind: 'walker', x: 1, z: -22, facing: 2.5 },
    { kind: 'runner', x: -3, z: -17, facing: 3.0 },
  ],
  bottles: [
    { x: -8.2, z: 3.2 },
    { x: -7.3, z: -10.2 },
    { x: -6.5, z: -22.5, y: 0.6 },
    { x: 6.4, z: -21.2 },
  ],
  // the letter's road (&letter): from the first light, through the gateway, over the ditch, to the last light
  road: [
    { x: 1.2, z: 14 },
    { x: 1, z: 7 },
    { x: 0, z: 0.5 },
    { x: 0, z: -4 },
    { x: 0.5, z: -9 },
    { x: 0.5, z: -12.75 },
    { x: 0.5, z: -16 },
    { x: 1.5, z: -21.5 },
    { x: 0, z: -27 },
  ],
  rocks: [
    { x: -3, z: 8 },
    { x: 4, z: -8 },
    { x: 3, z: -26 },
  ],
  gate: { z: -4, open: 0.75, h: 2.2, t: 0.25 },
  ditch: { z0: -13.5, z1: -12, y: -1.2 },
  lane: { x0: 7, x1: 9, z0: -12, z1: -6 },
  brk: { x0: 6, x1: 10, z0: -17.5, z1: -16.5 },
  gaps: [{ x: 8, z: -17, across: Math.PI, len: 1.8, wide: 4.4 }],
  ledge: { x0: -8.25, x1: -4.75, z0: -24.25, z1: -20.75, y: 0.6 },
  bounds: { x0: -10, x1: 10, z0: -30, z1: 18 },
};

const box = (x0, x1, y0, y1, z0, z1) => {
  const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0);
  g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  return g;
};

/** Builds the place into `scene`: returns { walk (the walk mesh), blocks (meshes the camera may not pass) }. */
export function buildTestGround(scene) {
  const L = LAYOUT;
  const mat = (name, color) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.95 });
    m.name = name;
    return m;
  };
  const M = { ground: mat('ground', 0xb9b2a4), stone: mat('stone', 0x9d978c), rock: mat('rock', 0x7d7870), wood: mat('wood', 0x5b4a3a) };
  const blocks = [];
  const add = (name, geo, m, block = true) => {
    const o = new THREE.Mesh(geo, m);
    o.name = name;
    o.castShadow = !name.startsWith('block_ground');
    o.receiveShadow = true;
    scene.add(o);
    if (block) blocks.push(o);
    return o;
  };
  const { x0: X0, x1: X1, z0: Z0, z1: Z1 } = L.bounds;
  const { ditch, lane, ledge, gate } = L;
  const B = -2.5; // how deep the ground's blocks go

  // the ground: south (with the lane cut out of it), the ditch's bottom, the lane, north
  add('block_ground_s', box(X0, X1, B, 0, lane.z1, Z1), M.ground);
  add('block_ground_s2', box(X0, lane.x0, B, 0, lane.z0, lane.z1), M.ground);
  add('block_ground_s3', box(lane.x1, X1, B, 0, lane.z0, lane.z1), M.ground);
  add('block_ground_ditch', box(X0, X1, B, ditch.y, ditch.z0, ditch.z1), M.ground);
  const K = L.brk;
  add('block_ground_n', box(X0, X1, B, 0, K.z1, ditch.z0), M.ground);
  add('block_ground_n2', box(X0, K.x0, B, 0, K.z0, K.z1), M.ground);
  add('block_ground_n3', box(X0, X1, B, 0, Z0, K.z0), M.ground);
  add('block_break_bottom', box(K.x0, K.x1, B - 0.3, B, K.z0, K.z1), M.rock, false);
  {
    // the lane: a slope from the ditch's bottom (z -12) up to the ground (z -6)
    const g = box(lane.x0, lane.x1, B, 0, lane.z0, lane.z1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > B + 0.01) p.setY(i, laneY(p.getZ(i)));
    g.computeVertexNormals();
    add('block_ground_lane', g, M.ground);
  }
  // a low wall round the place, so its edge reads
  const wl = 0.9, wt = 0.3;
  add('block_edge_w', box(X0 - wt, X0, ditch.y, wl, Z0 - wt, Z1 + wt), M.stone);
  add('block_edge_e', box(X1, X1 + wt, ditch.y, wl, Z0 - wt, Z1 + wt), M.stone);
  add('block_edge_s', box(X0, X1, 0, wl, Z1, Z1 + wt), M.stone);
  add('block_edge_n', box(X0, X1, 0, wl, Z0 - wt, Z0), M.stone);
  // the wall with the gateway
  add('block_gate_w', box(X0, -gate.open, 0, gate.h, gate.z - gate.t, gate.z + gate.t), M.stone);
  add('block_gate_e', box(gate.open, X1, 0, gate.h, gate.z - gate.t, gate.z + gate.t), M.stone);
  add('block_gate_lintel', box(-gate.open - 0.2, gate.open + 0.2, gate.h - 0.35, gate.h, gate.z - gate.t - 0.05, gate.z + gate.t + 0.05), M.wood);
  // the ledge
  add('block_ledge', box(ledge.x0, ledge.x1, 0, ledge.y, ledge.z0, ledge.z1), M.stone);
  // rocks, 1.5 m across
  for (const r of L.rocks) {
    const g = new THREE.DodecahedronGeometry(0.85, 0);
    g.scale(1, 0.75, 1);
    g.translate(r.x, 0.5, r.z);
    add('block_rock', g, M.rock);
  }

  /* the walk floor */
  const grow = ([a, b, c, d], k = R) => [a - k, b + k, c - k, d + k];
  const holes = [
    grow([X0 - 1, -gate.open, gate.z - gate.t, gate.z + gate.t]),
    grow([gate.open, X1 + 1, gate.z - gate.t, gate.z + gate.t]),
    ...L.rocks.map((r) => grow([r.x - 0.75, r.x + 0.75, r.z - 0.75, r.z + 0.75])),
    ...L.lights.map((l) => [l.x - 0.5, l.x + 0.5, l.z - 0.5, l.z + 0.5]), // (each torch stands on a stone)
  ];
  const ledgeHole = grow([ledge.x0, ledge.x1, ledge.z0, ledge.z1]);
  const walk = gridFloor(
    [
      { x: [X0, X1], z: [lane.z1, Z1], y: 0 },
      { x: [X0, lane.x0], z: [lane.z0, lane.z1], y: 0 },
      { x: [lane.x1, X1], z: [lane.z0, lane.z1], y: 0 },
      { x: [lane.x0, lane.x1], z: [lane.z0, lane.z1], y: (x, z) => laneY(z) },
      { x: [X0, X1], z: [ditch.z0, ditch.z1], y: ditch.y },
      { x: [X0, X1], z: [Z0, ditch.z0], y: 0, holes: [ledgeHole, [K.x0, K.x1 + 1, K.z0, K.z1]] },
      // the ledge's top reaches as far as the hole round it, so he can land on it from the air (his middle may stand
      // his own radius past its edge: his foot is then on the edge)
      { x: [ledgeHole[0], ledgeHole[1]], z: [ledgeHole[2], ledgeHole[3]], y: ledge.y },
    ],
    holes,
  );
  scene.add(walk);
  return { walk, blocks, M };
}

/** The lane's floor: from the ditch's bottom at z -12 up to the ground at z -6. */
export function laneY(z) {
  const { lane, ditch } = LAYOUT;
  const t = Math.min(1, Math.max(0, (z - lane.z0) / (lane.z1 - lane.z0)));
  return ditch.y * (1 - t);
}
