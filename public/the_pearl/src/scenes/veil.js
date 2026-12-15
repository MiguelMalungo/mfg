/*
 * The paper between rooms, for a moment's own way in and out of a plate (the lead, 12-14 night: the court is a large
 * scene whose far view differs from its painting, so its plate is not a dissolve over the live frame but through paper,
 * as play goes between rooms). It is play's own sheet, #pp-veil (ui.js), with play's tone and times (0.35 s over,
 * 0.6 s off), driven here only while play is not using it (E.ui.veiled false). ui.js exposes no call for the sheet
 * alone (holdFrame / releaseFrame also grab the frame, and a held test page cannot be read), so this drove the
 * element; since 12-14 late play's E.ui.veil(on) is live (its own times; no sec) and is used whenever it is there.
 *
 *   import { paper } from './veil.js';
 *   const V = paper(E);
 *   await V.up();     // the sheet over the picture (0.35 s)
 *   await V.down();   // it lifts (0.6 s)
 *   V.state           // { a, own } (own: false when play's call or no sheet was used)
 */
import { every, smooth } from './kit.js';

/* (12-14 23:00, the lead after the joint look: paper inside a scene "washes out to a flat pale beige for two frames ...
 * a flash, not a held place", and in a night scene a pale page is the brightest thing there. So no paper inside a scene:
 * where the live view and the painting do not match, a DIP through the scene's own dark, never lighter than the scene:
 * about 0.4 s down to its darkest ink tone, the painting comes up out of it, and the same way back. Paper stays only
 * between rooms (play's). The calls are unchanged (up / down / clear / state), so every moment using them now dips.) */
export const VEIL_IN = 0.4, VEIL_OUT = 0.4;
export const DIP_INK = '#0d0b09'; // (the darkest ink tone of the paintings, a little warm)

export function paper(E, { ink = DIP_INK } = {}) {
  let el = null;
  if (typeof document !== 'undefined') {
    el = document.getElementById('pp-dip');
    if (!el) {
      el = document.createElement('div');
      el.id = 'pp-dip';
      // (look 2, names phone: "the dip darkens the paper text panel and the controls to a flat muddy brown". Now under
      // every layer of the page (z-index 1: the canvas is auto, every word, mark, control and play's own sheets 2 and
      // up), and on a moment's band (camera.js, body.banded) only over the band's rows, feathered into its torn edges:
      // the paper above and below, where the words and the controls sit, keeps its own tone)
      el.style.cssText = 'position:fixed;left:0;right:0;top:0;bottom:0;pointer-events:none;z-index:1;display:none;opacity:0;';
      document.body.append(el);
    }
    el.style.background = ink;
  }
  const S = { a: 0, own: true, dip: true, rect: null };
  // (the band's rows on the screen, CSS px, or the whole screen; the mask feathers 6 % of the band's height in from
  // each edge, where the band's torn edge lies over the painting's last rows)
  const fit = () => {
    if (!el) return;
    const r = E.shotCam?.bandRect && document.body.classList.contains('banded') ? E.shotCam.bandRect : null;
    const key = r ? `${Math.round(r.top)},${Math.round(r.bottom)}` : '';
    if (key === (S.rect || '')) return;
    S.rect = key || null;
    if (!r) {
      el.style.top = '0';
      el.style.bottom = '0';
      el.style.height = '';
      el.style.maskImage = el.style.webkitMaskImage = '';
      return;
    }
    const h = Math.max(1, r.bottom - r.top), f = Math.round(Math.min(40, h * 0.06));
    el.style.top = `${Math.round(r.top)}px`;
    el.style.bottom = 'auto';
    el.style.height = `${Math.round(h)}px`;
    el.style.maskImage = el.style.webkitMaskImage = `linear-gradient(to bottom, transparent 0, #000 ${f}px, #000 calc(100% - ${f}px), transparent 100%)`;
  };
  const go = (to, sec) =>
    new Promise((res) => {
      if (!el) return (S.a = to), res(false);
      const a0 = +el.style.opacity || 0;
      fit();
      el.style.display = 'block';
      let k = 0;
      const stop = every(E, (dt) => {
        k = Math.min(1, k + dt / Math.max(0.01, sec));
        S.a = a0 + (to - a0) * smooth(0, 1, k);
        fit();
        el.style.opacity = S.a.toFixed(3);
        if (k >= 1) {
          stop();
          if (to <= 0) el.style.display = 'none';
          res(true);
        }
      });
    });
  return {
    state: S,
    up: (sec = VEIL_IN) => go(1, sec),
    down: (sec = VEIL_OUT) => go(0, sec),
    /** At once off (a moment's cleanup). */
    clear() {
      S.a = 0;
      if (el) (el.style.opacity = '0'), (el.style.display = 'none');
    },
  };
}
