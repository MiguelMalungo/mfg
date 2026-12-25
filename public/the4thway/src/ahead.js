import * as THREE from 'three';

/*
 * Made ready ahead of time.
 *
 * The first time a thing is drawn the graphics card is not ready for it: its shader has to be put together, a pipeline
 * made of that for the kind of picture it goes into, and its shape and photographs sent over. On a first visit that is
 * a tenth of a second or more for each kind of thing, and there are some two hundred. Left to the moment each comes
 * into sight, the game stops there (it stood still for a second at the tower's door); all done before the first
 * picture, the page takes ten seconds longer to open.
 * So what the first picture shows is made ready first, while the rest of the world is still being built; and all else
 * behind the title and in the first minutes, a little at a time.
 *
 * It goes in two steps. `ask`: the card puts the shaders together by itself, and nothing stops for that. `make`: each
 * thing is drawn once, for nobody, into the same buffer as the view, with an eye that looks away; for that the picture
 * may stand still a twentieth of a second (three times as long while shaders are still being put together).
 * Never draw a thing whose shader is not there yet, nor its shadow: the whole page waits for all that was asked before.
 * The same goes for the game's own pictures: nothing that is on the screen may be asked for anew. (A material without
 * lamps is one shader everywhere; asked for among another place's lamps it would get a second one, and the next
 * picture would wait for that: the first walk stood still for a second.)
 *
 * asIn(place, act): arranges the scene as it will be drawn in that place (main.js): a shader is built for the lamps
 * it is drawn among, so the lamps must be the right ones.
 */
export const createAhead = ({ renderer, scene, camera, into, asIn }) => {
  const gl = renderer.getContext();
  const met = new Set(); // kinds of things made ready, or waiting for it
  const used = new Set(); // pipelines the card has made
  const eye = new THREE.PerspectiveCamera(1, 1, 0.1, 0.2); // looks at nothing, high over the world
  eye.position.y = 1e5;
  eye.rotation.x = Math.PI / 2;
  eye.updateMatrixWorld();
  eye.layers.enableAll();
  // The scene as the card is shown it here. three.js remembers for every scene which lamps it had, and looks all its
  // materials over when they change: so this one is not the real one, only looks like it.
  const stage = Object.create(scene, { children: { value: [], writable: true }, matrixWorldAutoUpdate: { value: false } });
  const skins = (o) => (Array.isArray(o.material) ? o.material : [o.material]);
  const programs = (o) => skins(o).flatMap((m) => [...(renderer.properties.get(m).programs?.values() ?? [])]);
  const lit = (m) => m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isShadowMaterial || m.lights === true;
  const kind = (o, place) => `${skins(o).some(lit) ? place.id : ''} ${skins(o).map((m) => m.id)} ${o.geometry.id} ${o.isInstancedMesh ? 'many' : ''} ${o.isSkinnedMesh ? 'bones' : ''} ${o.receiveShadow}`;
  // what makes the card build a new pipeline: another shader, another make-up of the shape's numbers, another way of blending
  const layout = (g) => Object.entries(g.attributes).map(([k, a]) => k + a.itemSize + (a.array ?? a.data?.array)?.constructor.name + !!a.normalized).join();
  const pipes = (o) => skins(o).flatMap((m) => [...(renderer.properties.get(m).programs?.values() ?? [])].map((p) => `${p.id} ${layout(o.geometry)} ${m.blending} ${m.transparent} ${m.colorWrite}`));
  const frustum = new THREE.Frustum(), M = new THREE.Matrix4();
  // (measured now, and forgotten again: some of these have not been put in their places yet)
  const sees = (o) => {
    const a = o.boundingSphere, b = o.geometry.boundingSphere;
    const yes = frustum.intersectsObject(o);
    if (a === null) o.boundingSphere = null;
    if (b === null) o.geometry.boundingSphere = null;
    return yes;
  };

  /**
   * The things under these roots that are not ready yet, one of each kind. seenBy: only what this camera sees, and
   * what is marked as needed at once though it is hidden (userData.soon: a second skin that others put on).
   * anew: also what somebody else has asked for already, and may still be waiting for.
   */
  const list = (place, roots, seenBy = null, anew = false) => {
    const own = new Set();
    const things = [];
    if (seenBy) frustum.setFromProjectionMatrix(M.multiplyMatrices(seenBy.projectionMatrix, seenBy.matrixWorldInverse));
    const look = (o) => {
      if (!o.geometry || !o.material) return;
      if (seenBy && !o.layers.mask) return; // (held back)
      if (seenBy && o.frustumCulled && !o.isSprite && !o.userData.soon && !sees(o)) return;
      const k = kind(o, place);
      if (anew ? !own.has(k) : !met.has(k)) things.push(o), met.add(k), own.add(k);
    };
    const walk = (o) => {
      if (!o.visible && !o.userData.soon) return;
      look(o);
      o.children.forEach(walk);
    };
    for (const r of roots) seenBy ? walk(r) : r.traverse(look);
    return things;
  };
  /** What cannot be made out in the first picture, and what is not there yet, stays out of it. Answers with what shows it again. */
  const hold = (roots) => {
    const was = [];
    for (const r of roots) r.traverse((o) => o.material && (was.push([o, o.layers.mask]), (o.layers.mask = 0)));
    return () => was.splice(0).forEach(([o, mask]) => (o.layers.mask = mask));
  };
  const linked = (o) => programs(o).every((p) => p.isReady());
  /**
   * The card is asked for the shaders of these things. turn(): waits for the next moment something may be done.
   * atOnce: no more than so many are left to it at a time. While the game runs that must be few: a picture that needs
   * something new waits for all it is at work on.
   */
  const ask = async (place, things, turn, atOnce = Infinity) => {
    const n = Math.min(6, atOnce);
    const fresh = things.filter((o) => skins(o).some((m) => lit(m) || !renderer.properties.get(m).currentProgram));
    for (let i = 0; i < fresh.length; i += n) {
      if (i) do await turn(); while (fresh.slice(0, i).filter((o) => !linked(o)).length > atOnce - n);
      asIn(place, () => {
        stage.children = scene.children;
        renderer.compile({ traverse: (f) => fresh.slice(i, i + n).forEach(f), traverseVisible() {} }, camera, stage);
      });
    }
  };

  /** Draws these once. */
  const lampsIn = new Map();
  const draw = (place, things) =>
    asIn(place, () => {
      if (!lampsIn.has(place)) {
        lampsIn.set(place, []);
        scene.traverseVisible((o) => o.isLight && o.layers.test(camera.layers) && lampsIn.get(place).push(o));
      }
      const shadows = renderer.shadowMap.needsUpdate;
      const was = things.map((o) => [o, o.visible, o.frustumCulled, o.children, o.mirrored, o.count, o.layers.mask]);
      try {
        stage.children = [...lampsIn.get(place), ...things]; // (nothing else is even looked at)
        renderer.shadowMap.needsUpdate = false;
        for (const o of things) {
          o.visible = true;
          o.layers.enableAll();
          o.frustumCulled = false;
          o.children = []; // (they come by themselves; a lamp among them would be counted twice)
          if (o.isWater) o.mirrored = true; // (no mirror now)
          if (o.isInstancedMesh && !o.count) o.count = 1;
        }
        renderer.setRenderTarget(into);
        renderer.render(stage, eye);
      } finally {
        renderer.shadowMap.needsUpdate = shadows;
        for (const [o, seen, culled, children, mirrored, count, mask] of was) {
          o.visible = seen;
          o.layers.mask = mask;
          o.frustumCulled = culled;
          o.children = children;
          if (o.isWater) o.mirrored = mirrored;
          if (o.isInstancedMesh) o.count = count;
        }
      }
    });

  // the card is asked, without waiting for its answer, whether it has done what it was given last
  let sent = null;
  const idle = () => {
    if (!sent) return true;
    if (!gl.isContextLost() && gl.getSyncParameter(sent, gl.SYNC_STATUS) !== gl.SIGNALED) return false;
    gl.deleteSync(sent);
    sent = null;
    return true;
  };

  const send = () => {
    sent = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
  };
  /** Waits until the card has drawn all it was given. */
  const done = async (turn) => {
    if (!sent) send();
    while (!idle()) await turn();
  };

  /** Each of these is drawn once, when its shader is there; one new pipeline at a time. */
  const make = async (place, things, turn) => {
    const left = [...things];
    while (left.length) {
      await turn();
      if (!idle()) continue;
      const now = [], t0 = performance.now();
      for (let i = 0, heavy = 0; i < left.length && now.length < 12; i++) {
        if (!linked(left[i])) continue;
        const fresh = pipes(left[i]).filter((p) => !used.has(p));
        if (fresh.length && heavy++) continue;
        fresh.forEach((p) => used.add(p));
        now.push(...left.splice(i--, 1));
        if (performance.now() - t0 > 3) break;
      }
      if (!now.length) continue;
      draw(place, now);
      send();
    }
  };

  return {
    list,
    hold,
    ask,
    make,
    done,
    /** The graphics were taken away and given back: nothing is ready any more. */
    forget: () => (met.clear(), used.clear(), lampsIn.clear(), (sent = null)),
  };
};
