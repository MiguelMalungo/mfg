/*
 * What a mask says: its name and its line, set as words on the page, just under the face that speaks them. (Letters
 * drawn in the hall were too small to read on a phone, and went with the mask as it fell.) They follow the face,
 * keep inside the screen and clear of the goal line, and stay a while after the mask has broken.
 */
import * as THREE from 'three';

const STAY = 3.6; // seconds, after the mask is gone

export const createMaskWords = () => {
  const el = document.createElement('div');
  el.id = 'mask-words';
  el.setAttribute('aria-live', 'polite');
  const css = document.createElement('style');
  css.textContent = `
    #mask-words { position: fixed; left: 0; top: 0; width: min(21em, 78vw); text-align: center; pointer-events: none; opacity: 0; z-index: 3;
      font-family: var(--serif); font-size: calc(clamp(20px, 1.2vw + 13px, 32px) * var(--big, 1)); line-height: 1.22; text-wrap: balance; color: #fff3dc; text-shadow: 0 0 2px #000, 0 1px 12px #000, 0 0 30px rgba(0, 0, 0, 0.9);
      padding: 0.7em 1.6em 0.9em; background: radial-gradient(closest-side, rgba(8, 6, 4, 0.72), rgba(8, 6, 4, 0.5) 55%, rgba(8, 6, 4, 0)); }
    #mask-words b { display: block; font-weight: 400; font-size: 0.72em; letter-spacing: 0.26em; margin: 0 -0.26em 0.3em 0; color: #ffcf85; }
    #mask-words i { display: block; height: 1px; margin: 0.5em auto 0; width: 58%; background: linear-gradient(90deg, transparent, #f0b969, transparent); transform-origin: center; }
    #mask-words span { transition: color 2.4s ease 0.8s; }
    #mask-words.gone span { color: #b3a894; }`;
  document.head.appendChild(css);
  const name = document.createElement('b'), line = document.createElement('span'), bar = document.createElement('i');
  el.append(name, line, bar);
  document.body.appendChild(el);
  const p = new THREE.Vector3();
  let mask = null, left = 0, seen = 0, x = 0, y = 0, fresh = true, gone = false;
  return {
    /** aimed: the mask in your light, or null. Every frame; `on`: are we in the hall, playing. */
    update(dt, aimed, camera, on) {
      if (aimed && aimed !== mask && (!gone || left < STAY - 2.2)) {
        mask = aimed;
        name.textContent = mask.label;
        line.textContent = mask.line;
        fresh = true;
        gone = false;
      }
      if (mask) left = mask === aimed ? 0.7 : mask.faced && !gone ? STAY : left - dt;
      if (mask?.faced && !gone) (gone = true), (left = STAY);
      const show = on && mask && left > 0;
      seen += ((show ? 1 : 0) - seen) * (1 - Math.exp(-dt * (show ? 7 : 3)));
      if (!on) seen = 0;
      if (seen < 0.01) {
        if (!show) mask = null, (gone = false);
        if (el.style.opacity !== '0') el.style.opacity = '0';
        return;
      }
      if (!gone && mask) {
        // just under its chin; never off the page, nor over the lines at its top and foot
        mask.m.getWorldPosition(p);
        p.y -= 0.36 * mask.mask.size;
        p.project(camera);
        const w = innerWidth, h = innerHeight, half = el.offsetWidth / 2, tall = el.offsetHeight, top = w < 700 ? 0.2 : 0.1;
        const tx = Math.min(w - half - 6, Math.max(half + 6, (p.x * 0.5 + 0.5) * w)), ty = Math.min(h * 0.74 - tall, Math.max(h * top, (0.5 - p.y * 0.5) * h));
        const k = fresh ? 1 : 1 - Math.exp(-dt * 9);
        fresh = false;
        x += (tx - x) * k;
        y += (ty - y) * k;
        el.style.transform = `translate(${(x - half).toFixed(1)}px, ${y.toFixed(1)}px)`;
        bar.style.transform = `scaleX(${Math.min(1, mask.hold / 2.6).toFixed(3)})`;
      }
      el.classList.toggle('gone', gone);
      el.style.opacity = seen.toFixed(3);
    },
  };
};
