/*
 * The first picture: the plain itself, alive, behind the title. The eye hangs a little above the water and sways
 * like something half asleep, without the lantern; when the player wakes, it comes down to a person's height and
 * the arm brings the lantern up into view. (Before that, while everything loads, index.html draws the spiral.)
 */
const ease = (k) => k * k * (3 - 2 * k);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0.15 : 1;

export const createOpening = () => {
  let asleep = true; // before the player wakes
  let at = -1; // when they woke, on the game's clock
  let armed = Infinity; // when the arm was there: its file is the last to come
  let eye = 1, arm = 1; // 1: the first picture; 0: in play
  return {
    wake: (t) => ((asleep = false), (at = t)),
    /** Straight into play (another place, a test). */
    skip: () => ((asleep = false), (at = -1e9), (eye = 0)),
    /** The arm that holds the lantern is there (until then the lantern waits below the picture). */
    armed: (t) => (armed = t),
    /** Call after the camera has been set for play. */
    camera(t, camera) {
      if (!asleep) {
        eye = 1 - ease(Math.min(1, Math.max(0, (t - at) / 2.8)));
        arm = 1 - ease(Math.min(1, Math.max(0, (t - Math.max(at + 0.9, armed)) / 1.9)));
      }
      if (eye <= 0) return;
      const s = eye * still;
      camera.position.x += Math.sin(t * 0.11) * 0.7 * s;
      camera.position.y += (0.75 + Math.sin(t * 0.17) * 0.22) * eye;
      camera.position.z += (0.4 + Math.cos(t * 0.09) * 0.6) * s;
      camera.rotation.y += Math.sin(t * 0.083) * 0.07 * s;
      // (upright, the moon stands above the title: higher still on a short window)
      camera.rotation.x += ((camera.aspect > 1 ? 0.17 : innerHeight < 760 ? 0.015 : 0.07) + Math.sin(t * 0.13 + 1) * 0.012 * still) * eye;
      camera.rotation.z += Math.sin(t * 0.07) * 0.008 * s;
    },
    /** Call after the lantern has been placed: it waits below the picture. (Hiding it would change the number of
        lamps, and every shader would be built again.) */
    lantern(group) {
      if (arm > 0) group.position.y -= arm * 1.1;
    },
    /** The eye is nearly down: the words and the thumbs' signs may come. */
    get over() {
      return eye < 0.35;
    },
  };
};
