/*
 * The writing on the heart (SCRIPT.md, "The writing on the heart"): a thin line of gold writing at the foot of the
 * screen, and its glow on his chest. It is the game's compass: it brightens as he turns and goes toward what he was
 * sent for (a mark in the scene, `pull`). In chapter 3 the feast takes five things, one a dish; in chapter 4 the
 * letter gives them back one a line. The five are the game's own:
 *
 *   purpose   the line that says what he came for              (the words at the right of the line)
 *   pull      the brightening toward what he was sent for
 *   name      `son of kings`, or `servant`                      (the words at the left)
 *   colour    the colour of his clothes                         (the look's saturation on him: story.js asks the look)
 *   gold      the gold writing itself                           (the line and the chest glow)
 *
 *   const heart = makeHeart(E)
 *   heart.set({ on, bright, pull: {x, z} | null, name: 'son of kings' | 'servant', purpose: true | false,
 *               colour: true | false, gold: true | false })      any subset; eased
 *   heart.take(thing) / heart.give(thing)    one of the five, by name ('purpose', 'pull', 'name', 'colour', 'gold')
 *   heart.update(dt)                          once a step
 *   heart.state()                             what is shown now
 *
 * Our own words in it ("son of kings", "servant", "the pearl, in the sea") are in our lettering, not the poem's.
 */
import * as THREE from 'three/webgpu';
import { OWN } from './texts.js';

const CSS = `
#pl-heart { position: fixed; left: 50%; bottom: calc(24px + env(safe-area-inset-bottom)); transform: translateX(-50%); width: min(calc(100vw - 40px), 440px); display: flex; justify-content: space-between; align-items: baseline; pointer-events: none; z-index: 3; opacity: 0; transition: opacity 1.2s ease; font-family: "Avenir Next", "Avenir", "Gill Sans", system-ui, sans-serif; font-size: 10.5px; letter-spacing: 0.24em; text-transform: lowercase; color: #e8c46a; text-shadow: 0 0 6px rgba(232, 196, 106, 0.9), 0 0 1px rgba(40, 24, 0, 0.9); white-space: nowrap; }
#pl-heart span { transition: opacity 1.4s ease, color 1.4s ease; }
/* the gold line at the very top on every screen (the lead, 12-10: in these paintings the ground and the figures are at
   the foot, the dark ink at the top; thin gold on dark reads and covers nobody). The poem's cards stand beneath it. On a
   phone it keeps left of the sound and pause; with a band it is on the paper above the band. */
#pl-heart { top: calc(12px + env(safe-area-inset-top)) !important; bottom: auto !important; }
#heart { top: calc(33px + env(safe-area-inset-top)) !important; bottom: auto !important; }
/* (larger: the judges, r08, could not read the bar on either screen at 10.5 px) */
#pl-heart { font-size: 16px; letter-spacing: 0.16em; font-weight: 600; width: min(calc(100vw - 40px), 560px); text-shadow: 0 0 2px rgba(20, 12, 0, 0.95), 0 0 9px rgba(20, 12, 0, 0.7); } /* (readable at a glance: r09's judge still read it "tiny, close to illegible"; the lead) */
body.touch #pl-heart { font-size: 14px; letter-spacing: 0.1em; }
/* (on the phone page's plain paper above the band, the gold darker: pale gold on pale paper could not be read) */
body.banded #pl-heart { color: #7d5c12; text-shadow: 0 0 1px rgba(255, 246, 225, 0.6); }
body.touch #pl-heart { left: 14px; transform: none; width: calc(100vw - 124px); }
body.touch #heart { left: 14px; transform: none; width: calc(100vw - 124px); }
@media (max-width: 699px) {
  #pl-heart { left: 14px; transform: none; width: calc(100vw - 124px); }
  #heart { left: 14px; transform: none; width: calc(100vw - 124px); }
}
#pl-heart .name.servant { color: #b9b2a4; text-shadow: 0 0 2px rgba(0, 0, 0, 0.6); }
#heart { transition: opacity 0.4s ease, filter 1.4s ease; }
/* (the top line in the verse's italic, muted, with a dark ink bleed and no glow; and the heart's line a brush stroke
   in gold ink, not a ruled line: the lead after r09 quick look 3) */
#pl-heart { font-family: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif !important; font-style: italic; font-weight: 400 !important; letter-spacing: 0.05em !important; color: #cdb98c; text-shadow: 0 0 2px rgba(20, 12, 0, 0.95), 0 0 7px rgba(20, 12, 0, 0.55) !important; }
body.touch #pl-heart { letter-spacing: 0.03em !important; }
#pl-heart .name.servant { color: #b3a996; }
#heart { height: 9px !important; background: none !important; box-shadow: none !important; border-radius: 0 !important; margin-top: -3px; }
#heart svg { display: block; width: 100%; height: 100%; overflow: visible; }
`;
const STROKE = `<svg viewBox="0 0 400 9" preserveAspectRatio="none" aria-hidden="true"><path d="M3 5.2 C60 3.6 130 3.4 200 4.1 C270 4.7 340 4.4 397 3.6 L397 4.6 C340 5.9 270 6.4 200 6 C130 5.6 60 5.8 3 5.6 Z" fill="#c9a24c" filter="url(#pp-rough-s)" opacity=".9"/><path d="M40 4.6 C120 4 260 4.4 360 4.2" stroke="#ead08a" stroke-width=".8" fill="none" opacity=".55"/></svg>`;

export function makeHeart(E) {
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.append(style);
  const el = document.createElement('div');
  el.id = 'pl-heart';
  el.innerHTML = `<span class="name"></span><span class="purpose"></span>`;
  document.body.append(el);
  const nameEl = el.querySelector('.name');
  const purposeEl = el.querySelector('.purpose');
  const lineEl = document.getElementById('heart');
  if (lineEl && !lineEl.querySelector('svg')) lineEl.innerHTML = STROKE;

  // the glow on his chest: a soft gold disc that always faces the camera
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,240,190,1)');
  gr.addColorStop(0.25, 'rgba(240,200,110,0.75)');
  gr.addColorStop(1, 'rgba(230,180,80,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  glow.name = 'heart_glow';
  glow.renderOrder = 5;
  glow.scale.setScalar(0.22);
  E.hero.root.add(glow);

  const s = {
    on: false,
    bright: 0.8, // the base brightness, 0..1
    pull: null, // { x, z }: what he was sent for, in this scene
    name: OWN.sonOfKings?.t ?? 'son of kings',
    purpose: true,
    colour: true,
    gold: true,
    shown: 0, // eased brightness, 0..1
    toward: 0, // how much he is going toward the pull now, -1..1
  };
  const hide = { purpose: false, pull: false, name: false, colour: false, gold: false };

  function draw() {
    nameEl.textContent = s.name;
    nameEl.classList.toggle('servant', s.name !== (OWN.sonOfKings?.t ?? 'son of kings'));
    purposeEl.textContent = 'the pearl, in the sea';
    purposeEl.style.opacity = s.purpose ? '1' : '0';
  }
  draw();

  // (the special scenes' names for the five: scenes/README.md)
  const ALIAS = { aim: 'purpose', writing: 'gold', picture: null };
  const name5 = (w) => (w in ALIAS ? ALIAS[w] : w);
  const heart = {
    set(o = {}) {
      for (const k of ['on', 'bright', 'pull', 'name', 'purpose', 'colour', 'gold']) if (k in o) s[k] = o[k];
      draw();
      return heart;
    },
    take(what) {
      what = name5(what);
      if (!what) return;
      if (what === 'name') s.name = OWN.servant?.t ?? 'servant';
      else if (what === 'pull') s.pull = null;
      else s[what] = false;
      hide[what] = true;
      draw();
    },
    give(what, pull) {
      what = name5(what);
      if (!what) return;
      if (what === 'name') s.name = OWN.sonOfKings?.t ?? 'son of kings';
      else if (what === 'pull') s.pull = pull ?? s.pull;
      else s[what] = true;
      hide[what] = false;
      draw();
    },
    update(dt) {
      const h = E.hero;
      // toward what he was sent for: how far his going (or facing, standing) points at it, and how near
      let toward = 0;
      if (s.pull && s.on && s.gold) {
        const dx = s.pull.x - h.pos.x;
        const dz = s.pull.z - h.pos.z;
        const d = Math.hypot(dx, dz) || 1;
        const vx = h.speed > 0.2 ? h.vel.x : Math.sin(h.facing);
        const vz = h.speed > 0.2 ? h.vel.z : Math.cos(h.facing);
        const vl = Math.hypot(vx, vz) || 1;
        toward = (dx * vx + dz * vz) / (d * vl);
      }
      s.toward += (toward - s.toward) * (1 - Math.exp(-dt * 3));
      const want = !s.on || !s.gold ? 0 : Math.max(0.15, Math.min(1, s.bright * (s.pull ? 0.65 + 0.35 * s.toward : 1)));
      s.shown += (want - s.shown) * (1 - Math.exp(-dt * 2.2));
      E.ui.heart(s.shown);
      el.style.opacity = s.on && s.gold ? String(Math.min(1, 0.35 + s.shown)) : '0';
      if (lineEl) lineEl.style.filter = s.gold ? '' : 'grayscale(1) brightness(0.4)';
      // the writing on his chest: the look's own light on the character session's `heart_gold` when the engine has
      // it (E.glow, the looks session's); until then a soft sprite stands in
      const lit = s.on && s.gold ? 0.25 + 0.6 * s.shown : 0;
      if (typeof E.glow === 'function') {
        E.glow('heart_gold', lit);
        glow.visible = false;
      } else {
        glow.position.set(0, h.height * 0.66, 0.1);
        glow.material.opacity = lit;
        glow.visible = lit > 0.01;
      }
    },
    state: () => ({ on: s.on, shown: +s.shown.toFixed(3), toward: +s.toward.toFixed(2), name: s.name, purpose: s.purpose, colour: s.colour, gold: s.gold, pull: s.pull }),
    dispose() {
      el.remove();
      style.remove();
      glow.removeFromParent();
    },
  };
  return heart;
}
