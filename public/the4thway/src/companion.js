import * as THREE from 'three';

/*
 * How the companion walks once she is awake. She is not a sign on wheels: she goes a few steps ahead of the
 * player, toward the place she knows of (`goal`), a little to one side; when the player stops she stops and turns
 * to them; when they fall behind she waits; when they wander off she comes along. If an "I" takes the player over
 * while she is near, she comes to them (`rescue`), and main.js lets that wake them.
 *
 * companion = { pos, goal, free, hold, direct, rescue, ... }:
 *   goal    where she leads (null: she stays by the player)      free    where she stands, once she has left her circle
 *   hold    the player is in a place she does not enter: she waits where she is
 *   linger  seconds she stays where she is, facing the player
 *   direct  walk to the goal itself, whatever the player does (the ending)
 *   beside  how fast the player goes: she keeps up, also with one who hurries (left at 0, she feels it herself: `with`)
 *   keep    the side of the way she is asked to keep to: 1 left, -1 right, 0 as it comes (the left, if she can)
 */
// how far in front of the player she keeps, and how far aside; in an upright picture further on and nearer the middle,
// or she would walk beside them, outside it
const AHEAD = [4.2, 6.5], ASIDE = [1.7, 1.2];
const FASTEST = 2.9; // of her own accord (the player walks at 2.4, and 4.4 in a hurry)

const between = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from)); // the short way round
const TURN = 2.7, GATHER = 9; // how fast she turns at most, and how fast she gets into it (radians, seconds)

export const createCompanion = () => ({
  pos: new THREE.Vector3(),
  awake: 0,
  waking: 0,
  facing: 0,
  goal: null,
  free: null,
  walking: 0,
  speed: 0,
  turn: 0, // how fast she is turning
  step: 0, // how fast her feet go: walking, or stepping round on the spot
  with: { x: null, z: 0, vx: 0, vz: 0 }, // the player's own pace, as she feels it
  pace: FASTEST,
  hold: false,
  direct: false,
  brisk: 0, // how fast she goes when she goes straight there (0: at a stroll)
  beside: 0,
  keep: 0,
  rescue: false,
  reached: false, // she has come to the sleeping player, and wakes them
  linger: 0,
  called: false, // asleep still, but her stones are read: she keeps near the player
  heed: false, //   the player's light is raised
  arrived: null,
  side: 0, // 1: on the player's left, -1: on the right, 0: not chosen yet
});

/**
 * The last stone may be read sixty metres from her circle, and a sleeper who walks on is a poor thing to chase. So
 * while she is far and out of sight her way is laid nearer: fifteen metres off, just outside the player's view, so
 * nobody ever sees her come or go. yaw: which way they look. d: her circle (sleepers.js). Returns whether she was moved.
 */
export const callNear = (c, d, player, yaw, seen, solids) => {
  if (Math.hypot(c.pos.x - player.x, c.pos.z - player.z) < 24 || seen(c.pos.x, c.pos.z)) return false;
  const front = yaw + Math.PI, was = Math.atan2(c.pos.x - player.x, c.pos.z - player.z) - front;
  const side = Math.sin(was) < 0 ? -1 : 1;
  for (const far of [15, 18, 12]) {
    for (let k = 0; k < 16; k++) {
      const a = front + side * (k % 2 ? -1 : 1) * (1.25 + Math.floor(k / 2) * 0.27);
      const x = player.x + Math.sin(a) * far, z = player.z + Math.cos(a) * far, rad = Math.hypot(x, z);
      if (rad < 9 || rad > 78 || seen(x, z) || solids.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 2)) continue;
      d.rad = rad;
      d.a = Math.atan2(z, x);
      d.off = d.offV = 0;
      return true;
    }
  }
  return false;
};

/**
 * One frame. player: { x, z }; seen(x, z): whether that spot is in the player's view; solids: circles { x, z, r }
 * nothing walks through.
 */
export const leadOn = (c, dt, player, seen, solids) => {
  const f = c.free, upright = c.keep || innerWidth < innerHeight ? 1 : 0;
  const dp = Math.hypot(player.x - f.x, player.z - f.z);
  let tx = null, tz = null, near = 0.5;
  // she goes before the player, not after them: their pace is hers (a jump is none)
  const w = c.with, wx = w.x === null || dt <= 0 ? 0 : (player.x - w.x) / dt, wz = w.x === null || dt <= 0 ? 0 : (player.z - w.z) / dt, k = 1 - Math.exp(-dt * 2.5), walks = Math.hypot(wx, wz) < 6;
  w.vx += ((walks ? wx : 0) - w.vx) * k;
  w.vz += ((walks ? wz : 0) - w.vz) * k;
  w.x = player.x;
  w.z = player.z;
  const go = c.beside || Math.hypot(w.vx, w.vz);
  if (c.goal && c.arrived !== c.goal) c.arrived = null;
  c.linger = Math.max(0, c.linger - dt);
  if (c.rescue) {
    // in front of them, face to face
    const k = 1.15 / Math.max(dp, 0.01);
    tx = player.x + (f.x - player.x) * k;
    tz = player.z + (f.z - player.z) * k;
    near = 0.15;
  } else if (c.direct) {
    if (c.goal) (tx = c.goal.x), (tz = c.goal.z);
  } else if (c.goal && !c.hold && !c.linger) {
    const gx = c.goal.x - player.x, gz = c.goal.z - player.z;
    const dg = Math.hypot(gx, gz);
    if (c.arrived && dg > 34) c.arrived = null; // they went off again: go with them
    if (!c.arrived) {
      if (Math.hypot(c.goal.x - f.x, c.goal.z - f.z) < 0.7) c.arrived = c.goal;
      else if (dg < AHEAD[upright] + 1) (tx = c.goal.x), (tz = c.goal.z);
      else {
        // on the player's left, where the lantern does not hide her. (Someone who comes along on the right goes over
        // once they are well ahead, not under the player's feet; and then stays there.)
        const lat = ((f.x - player.x) * gz - (f.z - player.z) * gx) / dg, ahead = ((f.x - player.x) * gx + (f.z - player.z) * gz) / dg;
        if (c.keep) c.side = c.keep;
        else if (!c.side || dp > 9) c.side = lat < -0.6 && ahead < 2.5 ? -1 : 1;
        else if (ahead > 2.5) c.side = 1;
        const aside = upright ? Math.min(ASIDE[1], Math.max(0.6, ahead * 0.24)) : ASIDE[0]; // (close before you, a step aside is already out of an upright picture)
        const far = Math.min(dg, AHEAD[upright] + Math.max(0, go - 2.4) * 0.8); // (the faster, the more she lags behind this)
        tx = player.x + (gx / dg) * far + (gz / dg) * c.side * aside;
        tz = player.z + (gz / dg) * far - (gx / dg) * c.side * aside;
        // left far behind and out of sight, she is simply nearer when next looked for
        if (dp > 26 && !seen(f.x, f.z)) {
          for (const [ax, sx] of [[15, 5], [9, 9], [-9, 4]]) {
            const x = player.x + (gx / dg) * Math.min(ax, dg) + (gz / dg) * c.side * sx;
            const z = player.z + (gz / dg) * Math.min(ax, dg) - (gx / dg) * c.side * sx;
            if (seen(x, z) || solids.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 1)) continue;
            f.x = x;
            f.z = z;
            break;
          }
        }
      }
    }
  }
  let want = 0, dx = 0, dz = 0;
  if (tx !== null) {
    dx = tx - f.x;
    dz = tz - f.z;
    const d = Math.hypot(dx, dz);
    if (d > (c.going ? near : near + 1.1)) c.going = true;
    else c.going = false;
    if (c.going) {
      // (left behind, where nobody sees her, she makes up for it quickly)
      want = c.direct ? Math.min(c.brisk || 1.5, d + (c.brisk ? 0.8 : 0)) : Math.min(Math.max(c.pace, go + (go < 1 ? 0 : seen(f.x, f.z) ? 1.2 : 3)), 0.35 + d * 1.1 + go * 0.5);
      dx /= d;
      dz /= d;
    }
  } else c.going = false;
  if (c.going) {
    // round the player and round anything solid
    const round = (x, z, r) => {
      const rx = x - f.x, rz = z - f.z;
      const ahead = rx * dx + rz * dz;
      const lat = rx * dz - rz * dx; // positive: it lies on one side, so she bears to the other
      if (ahead < -0.2 || ahead > 3 || Math.abs(lat) > r) return;
      const k = (1 - Math.abs(lat) / r) * 1.7 * (1 - ahead / 4), s = lat > 0 ? -1 : 1;
      const nx = dx + dz * s * k, nz = dz - dx * s * k, l = Math.hypot(nx, nz);
      dx = nx / l;
      dz = nz / l;
    };
    if (!c.rescue) round(player.x, player.z, 1.3);
    for (const o of solids) if (o.r < 8 && Math.abs(o.x - f.x) < 12 && Math.abs(o.z - f.z) < 12) round(o.x, o.z, o.r + 0.8);
  }
  // she turns before she goes: nobody walks backwards into where they are going
  if (c.going) want *= 0.05 + 0.95 * Math.max(0, Math.min(1, (Math.cos(between(c.facing, Math.atan2(dx, dz))) - 0.1) / 0.6));
  c.speed += Math.max(-4 * dt, Math.min((go > FASTEST ? 5 : 2.2) * dt, want - c.speed));
  if (c.speed > 0.02) {
    if (c.going) (c.dirX = dx), (c.dirZ = dz);
    f.x += (c.dirX || 0) * c.speed * dt;
    f.z += (c.dirZ || 0) * c.speed * dt;
  }
  for (const o of solids) {
    const ox = f.x - o.x, oz = f.z - o.z, d = Math.hypot(ox, oz);
    if (d < o.r + 0.4 && d > 1e-3) {
      f.x = o.x + (ox / d) * (o.r + 0.4);
      f.z = o.z + (oz / d) * (o.r + 0.4);
    }
  }
  // she gives way: whoever walks up to her finds her a step further on
  if (dp < 1.05 && dp > 1e-3) {
    const k = Math.min(1.05 - dp, dt * 1.6) / dp;
    f.x += (f.x - player.x) * k;
    f.z += (f.z - player.z) * k;
  }
  // walking, she faces where she goes; standing, she turns to the player. A turn has a beginning and an end
  // (and she turns to them once her last steps are done)
  const off = between(c.facing, c.going ? Math.atan2(dx, dz) : c.speed > 0.7 ? Math.atan2(c.dirX, c.dirZ) : Math.atan2(player.x - f.x, player.z - f.z));
  const best = Math.sign(off) * Math.min(TURN, Math.sqrt(GATHER * Math.abs(off)) * 0.9, Math.abs(off) * 5);
  c.turn += Math.max(-GATHER * dt, Math.min(GATHER * dt, best - c.turn));
  c.facing += c.turn * dt;
  // and takes her feet with it, in small steps
  c.step = Math.max(c.speed, Math.min(0.55, Math.abs(c.turn) * 0.24));
  c.walking += (Math.min(1, Math.max(c.speed / 0.6, (c.step - 0.12) * 1.3)) - c.walking) * (1 - Math.exp(-dt * 6));
};
