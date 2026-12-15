/*
 * Doing (SCRIPT.md, "How it plays"): one button does whatever the nearest usable thing offers: speak, take, carry,
 * put on, take off, drink, read, bow (held). A small word by the thing says which. The button is Space, E or Enter,
 * a click that did not drag, or the touch ACT button (ui.touch). The jump is not here: it is its own key (F) and its
 * own touch button (sleepers/jump.js, through story.js).
 *
 * While a story scene runs, the engine's own acts are taken here (E.input.takeActs is wrapped, as the sleepers'
 * test place does), so the engine's usables stay empty and its prompt unused.
 *
 *   const act = makeAct(E)
 *   act.attach() / act.detach()                     while a story scene is in force
 *   const th = act.thing({ id, at: { x, y, z } | Object3D, word, radius = 1.6, hold = 0 (seconds to hold),
 *                          onAct(th), facing = true, enabled = true })      th.remove(), th.enabled
 *   act.onPress(fn) -> undo                          every press, whatever is near (special scenes: the names)
 *   act.update(dt)                                   once a step (story.js)
 *   act.near, act.holding (0..1 of a held act), act.state()
 */
import * as THREE from 'three/webgpu';

const v = new THREE.Vector3();

export function makeAct(E) {
  const things = [];
  const listeners = new Set();
  let pending = 0;
  let passing = false; // (act.pass)
  let passWord = null; // (act.pass's word: fn() -> the word on the act button while a moment's press is open, or null)
  let passed = 0;
  let saved = null;
  let touchDown = false;
  let holdT = 0;
  let holdDone = false;
  const st = { presses: 0, done: 0, last: null };

  const where = (th, out) => {
    if (th.at?.isObject3D) return th.at.getWorldPosition(out);
    return out.set(th.at.x, th.at.y ?? E.hero.pos.y + 0.6, th.at.z);
  };

  function nearest() {
    const h = E.hero;
    const fx = Math.sin(h.facing);
    const fz = Math.cos(h.facing);
    let best = null;
    let bestD = Infinity;
    for (const th of things) {
      if (!th.enabled) continue;
      where(th, v);
      const dx = v.x - h.pos.x;
      const dz = v.z - h.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > th.radius || Math.abs(v.y - h.pos.y) > 2.8) continue;
      // (it must be roughly before him, unless very near)
      if (th.facing && d > 0.7 && (dx * fx + dz * fz) / d < 0.2) continue;
      if (d < bestD) (bestD = d), (best = th);
    }
    return best;
  }

  const heldNow = () => {
    const d = E.input.down || ((c) => (E.input.keys || {})[c]);
    return touchDown || ['Space', 'KeyE', 'Enter', 'NumpadEnter'].some((c) => d(c));
  };

  const act = {
    near: null,
    holding: 0,
    attach() {
      if (saved) return;
      const input = E.input;
      saved = { takeActs: input.takeActs, usable: E.usable, unusable: E.unusable };
      input.takeActs = () => {
        const n = saved.takeActs() + passed;
        passed = 0;
        if (passing) return n;
        pending += n;
        return 0;
      };
      // what other sessions' modules offer through the engine (the chasers' bottles: E.usable) is offered here too,
      // so one button and one word serve everything; its radius is read live (a drunk bottle sets it to -1)
      let n = 0;
      const byObject = new Map(); // object -> [[u, th], ...]
      E.usable = (object, o = {}) => {
        const u = saved.usable(object, o);
        const th = act.thing({ id: `${o.word || 'use'}${n++}`, at: object, word: o.word ?? 'use', facing: false, onAct: () => u.onAct?.(u) });
        Object.defineProperty(th, 'radius', { get: () => u.radius, set: (r) => (u.radius = r) });
        if (!byObject.has(object)) byObject.set(object, []);
        byObject.get(object).push([u, th]);
        return u;
      };
      /** Withdraws what an object offered (the court's moments, inside one long chapter): gone, not just out of reach. */
      E.unusable = (object) => {
        for (const [u, th] of byObject.get(object) || []) {
          u.radius = -1;
          th.remove();
        }
        byObject.delete(object);
        saved.unusable?.(object);
      };
    },
    detach() {
      if (!saved) return;
      E.input.takeActs = saved.takeActs;
      E.usable = saved.usable;
      if (saved.unusable) E.unusable = saved.unusable;
      else delete E.unusable;
      saved = null;
      pending = 0;
    },
    /** The touch ACT button (ui.touch): down and up, so a held act (the bow) works with a thumb too. */
    touch(down) {
      if (down && !touchDown) {
        if (passing) passed++;
        else pending++;
      }
      touchDown = down;
    },
    /** While on, presses go straight to whoever takes the engine's acts (a moment that counts presses itself). */
    pass(on, word = null) {
      passing = !!on;
      passWord = on && typeof word === 'function' ? word : null;
      passed = 0;
    },
    thing(o) {
      const th = { radius: 1.6, hold: 0, facing: true, enabled: true, ...o };
      th.remove = () => {
        const i = things.indexOf(th);
        if (i >= 0) things.splice(i, 1);
      };
      things.push(th);
      return th;
    },
    clear() {
      things.length = 0;
    },
    onPress(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    get things() {
      return things;
    },
    update(dt) {
      const n = pending;
      pending = 0;
      const near = nearest();
      act.near = near;
      // the word by the thing
      const ui = E.ui;
      if (near) {
        if (near.wordAt) where({ at: near.wordAt }, v); // (a thing whose word sits elsewhere: the nurses' "take" over the bundle)
        else where(near, v);
        // (a person's word floats over the head, never on the figure: the judges read "speak" on guide a's robe)
        if (near.wordAt) v.y += 0.15;
        else if (near.top != null) v.y += near.top + 0.15; // (a thing that says how tall it is: the word just over it)
        else if (near.at?.isObject3D && near.at.name?.startsWith('person_')) {
          if (near._top == null) {
            const box = new THREE.Box3().setFromObject(near.at);
            near._top = near.at.userData?.tall ? near.at.userData.tall + 0.05 : box.isEmpty() ? 1.8 : Math.max(0.6, box.max.y - near.at.getWorldPosition(new THREE.Vector3()).y);
          }
          v.y += near._top + 0.15;
        } else v.y += 0.35;
        v.project(E.camera);
        const r = E.canvas.getBoundingClientRect();
        const x = r.left + ((v.x + 1) / 2) * r.width;
        const y = r.top + ((1 - v.y) / 2) * r.height;
        const word = near.hold ? `hold to ${near.word}` : near.word;
        if (ui.word) ui.word(v.z < 1 ? word : null, x, y);
        else ui.prompt(`<b>${document.body.classList.contains('touch') ? 'tap' : 'E'}</b>${word}`);
        ui.touchWord?.(near.word);
      } else {
        ui.word?.(null);
        if (!ui.word) ui.prompt(null);
        // (a moment's own press, open now: its word on the button; faint and empty otherwise (the lead, after the r09
        // phone stranger's "the action button is usually blank"))
        ui.touchWord?.((passing && passWord?.()) || null);
      }
      // presses
      for (let i = 0; i < n; i++) {
        st.presses++;
        for (const fn of [...listeners]) fn();
      }
      if (near && near.hold) {
        if (n > 0 && !heldNow()) {
          /* a tap on a held thing: nothing (the word says hold) */
        }
        if (heldNow()) {
          holdT += dt;
          if (holdT >= near.hold && !holdDone) {
            holdDone = true;
            st.done++;
            st.last = near.id;
            near.onAct?.(near);
          }
        } else (holdT = 0), (holdDone = false);
        act.holding = Math.min(1, holdT / near.hold);
      } else {
        holdT = 0;
        holdDone = false;
        act.holding = 0;
        if (n > 0 && near && E.hero.acting === 0) {
          if (near.anim !== false) E.hero.act();
          st.done++;
          st.last = near.id;
          near.onAct?.(near);
        }
      }
    },
    state: () => ({ near: act.near?.id ?? null, word: act.near?.word ?? null, holding: +act.holding.toFixed(2), presses: st.presses, done: st.done, last: st.last, things: things.filter((t) => t.enabled).map((t) => t.id) }),
  };
  return act;
}
