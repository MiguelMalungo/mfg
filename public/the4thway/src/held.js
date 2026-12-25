/*
 * What is held in the hand is never cut away by what stands before it. The lantern hangs two thirds of a metre
 * from the eye, so standing close to a stone or a root it would be inside the rock. It is drawn in the near half
 * of the depth buffer, and everything further than ten centimetres lies in the far half. (The lens leaves whatever
 * is nearer than 1.3 m sharp, and in the near half all of it reads as nearer still: see picture.js.)
 */
export const keepInFront = (renderer, camera, root) => {
  const gl = renderer.getContext();
  root.traverse((o) => {
    if (o.userData.inFront || !(o.isMesh || o.isSprite || o.isPoints)) return;
    o.userData.inFront = true;
    // (not in the water's mirror: there it stands where it stands)
    o.onBeforeRender = (r, s, eye) => eye === camera && gl.depthRange(0, 0.5);
    o.onAfterRender = () => gl.depthRange(0, 1);
  });
};

/** Seen through everything in the world, and still behind the lantern: the gold column that shows the way. */
export const behindTheHand = (renderer, sprite) => {
  const gl = renderer.getContext();
  sprite.material.depthTest = true;
  sprite.onBeforeRender = () => gl.depthRange(0.5, 0.501);
  sprite.onAfterRender = () => gl.depthRange(0, 1);
};
