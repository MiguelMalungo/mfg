/*
 * The guide: it says that each place is a puzzle, what the puzzle is, how it is done, how far along you are, and when
 * it is finished. (The owner, 2026-12-24: "It should more clear if there is a puzzle to complete besides learning
 * about the concepts".)
 *
 *   the card      in the dark before a place opens: its emblem drawing itself, its name, the puzzle in a line or two
 *   the goal      top left: what to do now, how, and a row of small rings, one for each step of the puzzle
 *   the dial      at the foot, where a step is done by tuning: where Tune stands, warmer as you come near. It can be
 *                 taken hold of and drawn along as well (a finger on a phone; the pointer where it is free)
 *   the marker    a small ring over the thing to walk to; an arrow at the edge when it is out of sight
 *   finished      in the dark on the way home, once for each place: its emblem, and the row of nine
 *   the list      Esc, M or the small button at the top right: the nine puzzles, the lines said here, the controls
 *                 and the settings. The place stands still while it is open.
 *
 * What each step is comes from goals.js, the words from texts.js (`guide`), the emblems from emblems.js.
 * Someone who has been at a step a while is given more: first a tip and which way to turn, later where to look.
 */
import { TX } from './texts.js';
import { GOALS, ORDER, LIVES, placeOf, lifeOf } from './goals.js';
import { emblemSVG } from './emblems.js';

const G = TX.guide;
const U = G.ui;
const TIP = 20; // seconds at one step before the tip, and which way to turn
const SHOW = 46; // and before the dial shows where the answer lies
const HOW = 15; // how long the line that says how stays, for a way you have used before

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const br = (s) => esc(s).replace(/\n/g, '<br>');
const el = (tag, cls, html = '', id = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (id) e.id = id;
  e.innerHTML = html;
  return e;
};
const c01 = (x) => Math.max(0, Math.min(1, x));

/* small pictures of what a hand does, one for each way of doing a thing */
const ICON = {
  tune: '<path d="M9 7v10M15 7v10M6.5 9.5 9 7l2.5 2.5M12.5 14.5 15 17l2.5-2.5"/>',
  power: '<path d="M12 19V6M7 11l5-5 5 5M8 21h8"/>',
  rest: '<circle cx="12" cy="12" r="7.5"/><path d="M8.5 12h7"/>',
  walk: '<path d="M12 4v16M4 12h16M9.5 6.5 12 4l2.5 2.5M9.5 17.5 12 20l2.5-2.5M6.5 9.5 4 12l2.5 2.5M17.5 9.5 20 12l-2.5 2.5"/>',
  ride: '<path d="M5 18c4 0 3-11 7-11s3 11 7 11M9.5 9.5 12 7l2.5 2.5"/>',
  look: '<path d="M3 12c3-4.6 6-6.8 9-6.8s6 2.2 9 6.800c-3 4.6-6 6.8-9 6.800S6 16.6 3 12Z"/><circle cx="12" cy="12" r="2.7"/>',
  act: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/>',
};
const icon = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</g></svg>`;

export function makeGuide(E) {
  const { state, tune, save, camera, opt, player } = E;
  const dev = () => (state.device === 'pane' ? 'pane' : state.device);
  const how = (v) => G.by[v][dev()] ?? G.by[v].mouse;
  const verb = (v) => `<span class="v">${icon(v)}<b>${G.verbs[v]}</b> ${esc(how(v))}</span>`;

  /* ───────── what is on the page ───────── */
  const goal = el('div', '', `
    <div class="em"><svg class="arc" viewBox="-50 -50 100 100" aria-hidden="true"><circle r="47.5" pathLength="1"/></svg><div class="pic"></div></div>
    <div class="bd">
      <div class="nm"><span class="n"></span><span class="st"></span></div>
      <div class="tx" role="status" aria-live="polite"></div>
      <div class="br"><i></i></div>
      <div class="hw"></div>
      <div class="tp"></div>
    </div>`, 'goal');
  const marker = el('div', '', '<svg viewBox="-20 -20 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle class="r1" r="9" stroke-width="1.5"/><circle class="r2" r="9" stroke-width="1"/><path class="ch" d="M-4 13 0 17 4 13" stroke-width="1.5"/><path class="ar" d="M-5-9 5 0-5 9" stroke-width="2"/></g></svg>', 'marker');
  const foot = document.getElementById('foot');
  const dial = el('div', 'ui', '<span class="lo"></span><div class="ln"><i class="tk"></i><i class="to"></i><i class="wm"></i><span class="mk"></span><b class="bead"><i class="l"></i><i class="r"></i></b></div><span class="hi"></span>', 'dial');
  const menuBtn = el('button', 'ui', `<kbd>M</kbd><svg viewBox="-12 -12 24 24" aria-hidden="true">${[-1, 0, 1].flatMap((y) => [-1, 0, 1].map((x) => `<circle cx="${x * 6.4}" cy="${y * 6.4}" r="1.9" data-i="${(y + 1) * 3 + x + 1}"/>`)).join('')}</svg><span>${U.menu}</span>`, 'menubtn');
  menuBtn.type = 'button';
  menuBtn.setAttribute('aria-label', U.places);
  const menu = el('div', 'ui', '', 'menu');
  menu.setAttribute('role', 'dialog');
  menu.setAttribute('aria-label', U.places);
  foot.append(dial);
  document.body.append(goal, marker, menu);
  document.getElementById('topright').append(menuBtn);
  const card = document.getElementById('card');
  const q = (s, r = goal) => r.querySelector(s);
  const G_ = { em: q('.em'), pic: q('.pic'), arc: q('.arc circle'), n: q('.nm .n'), st: q('.nm .st'), tx: q('.tx'), br: q('.br'), bar: q('.br i'), hw: q('.hw'), tp: q('.tp') };
  const D_ = { lo: q('.lo', dial), hi: q('.hi', dial), ln: q('.ln', dial), to: q('.to', dial), wm: q('.wm', dial), mk: q('.mk', dial), bead: q('.bead', dial) };

  /* ───────── the goal line ───────── */
  let cur = null; // the step that is shown
  let place = null; // and whose place it is
  let since = 0; // seconds at this step
  let near = 0;
  let count = 0; // of a step that counts (2 of 3)
  let swapping = 0;
  let wait = 0; // seconds until the goal may come in (you have only just arrived)
  let quiet = 0;
  const used = {}; // ways of doing a thing already used to finish a step
  let warned = false;
  const set = (node, key, v) => node[key] !== v && (node[key] = v);
  const cls = (node, c, on) => node.classList.contains(c) !== !!on && node.classList.toggle(c, !!on);

  const read = () => {
    const w = E.world;
    try {
      return w && GOALS[w.name]?.(E, w);
    } catch (e) {
      if (!warned && E.DEBUG) console.warn('guide:', w?.name, e);
      warned = true;
      return null;
    }
  };

  const nameOf = (w) => {
    const l = lifeOf(w);
    return l ? `${T_(w).name} · ${G.ladder.lives[l - 1]}` : T_(w).name;
  };
  const T_ = (w) => G[placeOf(w)] ?? { name: '' };

  const rings = (g) => (g.steps ? Array.from({ length: g.steps }, (_, i) => `<i class="${i < g.step ? 'on' : i === g.step && !g.done ? 'now' : ''}"></i>`).join('') : '');

  function write(g, w) {
    cur = g;
    since = 0;
    G_.tx.innerHTML = br(g.text);
    G_.st.innerHTML = rings(g);
    G_.hw.innerHTML = (g.by || []).map(verb).join('');
    G_.tp.innerHTML = g.tip ? br(g.tip) : '';
    G_.n.textContent = nameOf(w);
  }

  function goalFrame(dt, g, free) {
    const w = E.world?.name;
    const show = !!g && opt.goals && state.started && !state.busy && !state.auto && wait <= 0;
    if (wait > 0 && !state.busy) wait -= dt;
    cls(goal, 'on', show);
    if (!g || !show) return;
    if (!cur || place !== w) {
      // (come into a place: its emblem draws itself, and the first step with it)
      place = w;
      count = g.n ?? 0;
      near = 0;
      G_.pic.innerHTML = emblemSVG(placeOf(w), { ring: false, w: 2 });
      write(g, w);
      goal.classList.remove('drawn');
      void goal.offsetWidth;
      goal.classList.add('drawn');
      E.sfx?.goal();
    } else if (g.id !== cur.id || g.text !== cur.text) {
      if (!swapping) {
        const fwd = (g.step ?? 0) > (cur.step ?? 0);
        const other = g.id !== cur.id;
        if (fwd) {
          for (const v of cur.by || []) used[v] = (used[v] || 0) + 1;
          goal.classList.remove('done');
          void goal.offsetWidth;
          goal.classList.add('done');
          E.sfx?.step(g.step, g.steps);
        } else if (other) E.sfx?.goal();
        goal.classList.add('swap');
        swapping = setTimeout(() => {
          const g2 = read();
          const s0 = since;
          if (g2) write(g2, E.world.name);
          if (!other) since = s0; // (the same step said another way: its clock runs on)
          goal.classList.remove('swap');
          swapping = 0;
        }, 380);
      }
    } else cur = g;
    if (free) since += dt;
    if ((g.n ?? 0) !== count) {
      if ((g.n ?? 0) > count && g.of) E.sfx?.count(g.n, g.of);
      count = g.n ?? 0;
    }

    // how far along: the ring round the emblem, and a line under the words where a step can be nearly done
    const part = g.of ? (g.n ?? 0) / g.of : 0;
    const all = g.steps ? c01(((g.step ?? 0) + (g.done ? 0 : part * 0.95)) / g.steps) : 0;
    const v = all.toFixed(3);
    if (G_.arc.dataset.v !== v) (G_.arc.dataset.v = v), (G_.arc.style.strokeDashoffset = 1 - all);
    near += ((g.near ?? 0) - near) * (1 - Math.exp(-dt * 7));
    const bar = g.near !== undefined && !g.lo && !g.done;
    cls(G_.br, 'on', bar);
    if (bar) G_.bar.style.transform = `scaleX(${near.toFixed(3)})`;
    const cnt = g.of ? `${g.n ?? 0} ${U.of} ${g.of}` : '';
    if (goal.dataset.cnt !== cnt) (goal.dataset.cnt = cnt), G_.tx.setAttribute('data-n', cnt);

    // how it is done: always for a while; for longer if you have not done a thing this way before; and again if you are at it long
    const known = (g.by || []).every((x) => used[x] > 1);
    const late = since > TIP;
    cls(goal, 'how', !!g.by?.length && !g.done && (late || since < (known ? 7 : HOW) || !known));
    cls(goal, 'tip', !!g.tip && late && near < 0.97);
    // it stands back a little once read, and comes forward again when it has something to say
    quiet = since > 9 && !late && known ? 1 : 0;
    cls(goal, 'back', quiet);
  }

  /* ───────── the dial ───────── */
  let held = false; // the bead is held by a finger or the pointer
  let marks = '';
  let ticked = -1;
  function dialFrame(g, free) {
    const on = !!(g?.lo && free && opt.goals && wait <= 0 && !g.done);
    cls(dial, 'on', on);
    if (!on) return;
    set(D_.lo, 'textContent', g.lo);
    set(D_.hi, 'textContent', g.hi);
    const x = `${(tune.n * 100).toFixed(2)}%`;
    set(D_.bead.style, 'left', x);
    set(D_.wm.style, 'left', x);
    D_.wm.style.opacity = (near * 0.95).toFixed(2);
    D_.wm.style.transform = `translate(-50%,-50%) scale(${(0.5 + 0.7 * near).toFixed(2)})`;
    dial.style.setProperty('--near', near.toFixed(2));
    cls(dial, 'busy', held || state.t - tune.last < 1.2);
    const mark = Math.round(tune.n * 24);
    if (mark !== ticked) {
      if (ticked >= 0 && state.t - tune.last < 0.3) E.sfx?.dial(tune.n, near);
      ticked = mark;
    }
    cls(dial, 'near', near > 0.93);
    const help = since > TIP && near < 0.9 && g.dir;
    cls(D_.bead, 'dl', help && g.dir < 0);
    cls(D_.bead, 'dr', help && g.dir > 0);
    const found = since > SHOW && near < 0.97 && g.to !== undefined;
    cls(D_.to, 'on', found);
    if (found) D_.to.style.left = `${(g.to * 100).toFixed(1)}%`;
    const m = (g.marks || []).map((v) => `<i style="left:${(v * 100).toFixed(1)}%"></i>`).join('');
    if (m !== marks) (marks = m), (D_.mk.innerHTML = m);
  }
  dial.addEventListener('pointerdown', (e) => {
    if (!dial.classList.contains('on')) return;
    e.preventDefault();
    held = true;
    try {
      dial.setPointerCapture(e.pointerId);
    } catch {}
    let x = e.clientX;
    const W = D_.ln.getBoundingClientRect().width;
    // (a touch far from the bead draws it there; near it, it is taken where it is)
    const at = (e.clientX - D_.ln.getBoundingClientRect().left) / W;
    if (Math.abs(at - tune.n) > 0.09) E.turnTo(c01(at));
    const move = (ev) => {
      E.turn((ev.clientX - x) / W);
      x = ev.clientX;
    };
    const up = () => {
      held = false;
      dial.removeEventListener('pointermove', move);
      dial.removeEventListener('pointerup', up);
      dial.removeEventListener('pointercancel', up);
    };
    dial.addEventListener('pointermove', move);
    dial.addEventListener('pointerup', up);
    dial.addEventListener('pointercancel', up);
  });

  /* ───────── the marker ───────── */
  const v3 = new E.THREE.Vector3();
  let mShown = 0;
  function markFrame(dt, g, free) {
    let want = 0;
    if (g?.at && free && opt.goals && wait <= 0 && !g.done && since >= (g.late ?? 1.2)) {
      v3.set(g.at[0], g.at[1], g.at[2]);
      const far = v3.distanceTo(camera.position);
      v3.applyMatrix4(camera.matrixWorldInverse);
      const behind = v3.z > -0.05;
      const side = v3.x;
      v3.applyMatrix4(camera.projectionMatrix);
      const W = innerWidth, H = innerHeight;
      const pad = 34;
      let x = (v3.x * 0.5 + 0.5) * W, y = (-v3.y * 0.5 + 0.5) * H;
      // (`bare`: nothing is drawn on the thing itself, it is only pointed back to when you have turned away from it)
      const off = behind || x < pad || x > W - pad || (!g.bare && (y < 6 || y > H - 6));
      if (off) {
        const s = side < 0 ? -1 : 1;
        x = s < 0 ? pad : W - pad;
        y = behind ? H * 0.5 : Math.max(H * 0.32, Math.min(H * 0.68, y));
        // (above or below you, but straight ahead: it stays over the middle, at the top or the foot)
        marker.style.setProperty('--turn', s < 0 ? '180deg' : '0deg');
      }
      cls(marker, 'edge', off);
      marker.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      // (near the thing itself, and looking at it, it is no longer needed)
      want = off ? 1 : g.bare ? 0 : c01((far - 1.6) / 2.4);
    }
    mShown += (want - mShown) * (1 - Math.exp(-dt * 4));
    const o = mShown < 0.02 ? 0 : mShown;
    set(marker.style, 'opacity', o ? (o * 0.92).toFixed(2) : '0');
  }

  /* ───────── the card in the dark ───────── */
  let skip = null;
  let won = null; // a place just finished, not yet shown
  const set0 = save.set;
  save.set = (k, v) => {
    const first = ORDER.includes(k) && v && !save.get(k);
    set0(k, v);
    if (first) {
      won = k;
      if (k === 'ladder') set0('ladderAt', 0);
      E.sfx?.finish();
    }
  };
  const nine = (fresh) => `<div class="nine">${ORDER.map((k) => `<span class="${save.get(k) ? 'on' : ''}${k === fresh ? ' new' : ''}">${emblemSVG(k, { w: 2.2, ring: true })}</span>`).join('')}</div>`;

  /**
   * What stands in the dark while another place is made ready. Called by go() as the view begins to darken; answers
   * a promise that is done when it has been read (or put away with a click), or nothing where there is nothing to say.
   */
  function open(name, home) {
    cur = null;
    wait = 1.3;
    let html = '';
    let sec = 0;
    if (name === home) {
      if (!won) return null;
      const n = ORDER.filter((k) => save.get(k)).length;
      html = `<div class="big won">${emblemSVG(won, { w: 0.9 })}</div><div class="k">${U.complete}</div><div class="t">${esc(G[won].name)}</div>${nine(won)}<div class="c">${n === ORDER.length ? U.all : `${n} ${U.of} ${ORDER.length}`}</div>`;
      won = null;
      sec = 5.2;
    } else {
      const p = placeOf(name);
      const T = G[p];
      if (!T || name === 'beach') return null;
      const life = lifeOf(name);
      if (life && !save.get('ladder')) set0('ladderAt', life); // (leave now, and you come back to this life)
      const aim = life > 1 ? G.ladder[`${LIVES[life - 1]}Aim`] : T.aim;
      const uses = life ? (life > 1 ? G.ladder[`${LIVES[life - 1]}Uses`] : G.ladder.rockUses) : T.uses;
      const k = life ? `${G.ladder.life} ${life} ${U.of} 5` : `${U.puzzle}${save.get(p) ? ` · ${U.again}` : ''}`;
      const t = life > 1 ? G.ladder.lives[life - 1] : T.name;
      html = `<div class="big">${emblemSVG(p, { w: 0.9 })}</div><div class="k">${k}</div><div class="t">${esc(t)}</div><div class="p">${br(aim)}${life === 1 ? `<br><span class="q">${esc(G.ladder.lives[0])}. ${esc(G.ladder.rockAim)}</span>` : ''}</div><div class="u">${uses.map(verb).join('')}</div>`;
      sec = save.get(p) ? 2.6 : life > 1 ? 4 : 6;
    }
    card.innerHTML = `${html}<div class="go">${U.goOn[state.device === 'touch' ? 1 : 0]}</div>`;
    card.classList.remove('on');
    void card.offsetWidth;
    card.classList.add('on');
    card.parentNode.classList.add('has');
    const t0 = performance.now();
    return {
      /** Done when it has stood long enough to be read, or is put away. */
      read: () =>
        new Promise((done) => {
          const end = () => {
            clearTimeout(tm);
            if (!skip) return;
            skip = null;
            done();
          };
          const tm = setTimeout(end, Math.max(0, (sec * (opt.slow ? 1.7 : 1) + 1.2) * 1000 - (performance.now() - t0)));
          skip = end;
          card.classList.add('ready');
        }),
      close: () => {
        card.classList.remove('ready');
        setTimeout(() => !card.parentNode.classList.contains('on') && (card.classList.remove('on'), card.parentNode.classList.remove('has'), (card.innerHTML = '')), 800);
      },
    };
  }
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, (e) => skip && !(e.type === 'keydown' && (e.repeat || e.metaKey || e.ctrlKey)) && skip());

  /* ───────── the list of puzzles ───────── */
  const heard = []; // the lines said in this place, to read again
  let openMenu = false;
  const slider = (k, lo, hi, st = 0.05) => `<label class="s"><span>${U[k]}</span><input type="range" min="${lo}" max="${hi}" step="${st}" value="${opt[k]}" data-k="${k}"></label>`;
  const toggle = (k) => `<button type="button" class="tg" data-t="${k}" aria-pressed="${!!opt[k]}"><span>${U[k]}</span><i></i></button>`;
  function draw() {
    const here = placeOf(E.world.name);
    const opened = !!save.get('rest');
    const n = ORDER.filter((k) => save.get(k)).length;
    const tiles = ORDER.map((k) => {
      const done = !!save.get(k);
      const st = k === here ? U.here : done ? U.done : '';
      return `<button type="button" class="pl${done ? ' done' : ''}${k === here ? ' here' : ''}" data-go="${k}"${opened || done ? '' : ' disabled'}>${emblemSVG(k, { w: 1.9 })}<span class="x"><span class="h">${esc(G[k].name)}${st ? `<em>${st}</em>` : ''}</span><span class="a">${br(G[k].aim).replace(/<br>/g, ' ')}</span></span></button>`;
    }).join('');
    const said = heard.length ? `<section class="said"><h3>${U.said}</h3>${heard.slice(-6).map((l) => `<p>${[l.t, l.p].filter(Boolean).map((x) => br(x).replace(/\*([^*]+)\*/g, '$1').replace(/<br>/g, ' ')).join(' ')}</p>`).join('')}</section>` : '';
    const ctl = ['walk', 'look', 'tune', 'rest', 'act'].map((v) => `<div>${icon(v)}<b>${G.verbs[v]}</b><span>${esc(how(v))}</span></div>`).join('');
    menu.innerHTML = `<div class="sheet">
      <header><div><h2>${U.places}</h2><p>${opened ? U.placesP : U.placesFirst}</p></div><div class="ct">${n} ${U.of} ${ORDER.length}</div></header>
      <div class="acts"><button type="button" class="pr" data-a="back">${U.back}</button>${here !== 'chamber' ? `<button type="button" data-a="home">${U.home}</button>` : ''}</div>
      <div class="tiles">${tiles}</div>
      <div class="cols">${said}
        <section class="ctl"><h3>${U.controls}</h3>${ctl}</section>
        <section class="set"><h3>${U.settings}</h3>${slider('music', 0, 1.3)}${slider('sound', 0, 1.3)}${slider('look', 0.4, 2)}${slider('bright', 0.7, 1.6)}${toggle('goals')}${toggle('slow')}${toggle('calm')}<button type="button" class="fresh" data-a="fresh">${U.fresh}</button></section>
      </div></div>`;
  }
  let freshAsk = 0;
  function show(on) {
    if (on === openMenu) return;
    if (on && (!state.started || state.busy || state.auto || E.noteOpen)) return;
    openMenu = on;
    if (on) draw();
    menu.scrollTop = 0;
    menu.classList.toggle('on', on);
    document.body.classList.toggle('paused', on);
    E.pause(on);
    E.sfx?.page(on);
    if (on) menu.querySelector('.pr')?.focus({ preventScroll: true });
    else document.activeElement?.blur?.();
  }
  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return void (e.target === menu && show(false));
    const { a, go, t } = b.dataset;
    if (t) {
      E.setOpt(t, !opt[t]);
      b.setAttribute('aria-pressed', !!opt[t]);
      E.sfx?.tap();
    } else if (go) {
      show(false);
      if (go !== placeOf(E.world.name)) E.enter(go);
    } else if (a === 'back') show(false);
    else if (a === 'home') {
      show(false);
      E.home();
    } else if (a === 'fresh') {
      // (asked twice, five seconds apart at most: this is the player's own progress)
      if (performance.now() < freshAsk) {
        show(false);
        save.clear();
        location.reload();
      } else {
        freshAsk = performance.now() + 5000;
        b.textContent = U.freshAsk;
        b.classList.add('ask');
      }
    }
  });
  menu.addEventListener('input', (e) => {
    const k = e.target.dataset?.k;
    if (k) E.setOpt(k, Number(e.target.value));
  });
  menuBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    show(!openMenu);
  });
  const dots = [...menuBtn.querySelectorAll('circle')];
  // (the lines of the script stand above whatever is at the foot of the view)
  new ResizeObserver(() => document.body.style.setProperty('--foot', `${foot.offsetHeight + 18}px`)).observe(foot);

  /* ───────── once a frame ───────── */
  let g = null;
  function frame(dt) {
    const free = state.started && !state.auto && !state.busy && !E.noteOpen;
    g = state.started && !state.busy ? read() : null;
    goalFrame(dt, g, free);
    dialFrame(g, free);
    markFrame(dt, g, free);
    cls(menuBtn, 'on', free);
    cls(document.body, 'bright', state.started && !E.noteOpen && E.fx.flash.value.r > 0.3);
    if (state.frame % 30 === 0) dots.forEach((d, i) => cls(d, 'on', save.get(ORDER[i])));
  }

  return {
    frame,
    open,
    show,
    toggle: () => show(!openMenu),
    /** A line that has been said here (engine.js, say). */
    said: (l) => heard.push(l),
    arrived: () => (heard.length = 0),
    get isOpen() { return openMenu; },
    get goal() { return g; },
    get since() { return since; },
    /** How near the answer Tune stands (0..1), where the answer lies somewhere along it: turning slows a little there. */
    get near() { return g && g.lo && g.to > 0.02 && g.to < 0.98 ? g.near ?? 0 : 0; },
    /** For tests. */
    status: () => ({ id: g?.id, text: g?.text, step: g?.step, steps: g?.steps, n: g?.n, of: g?.of, near: g?.near, since: +since.toFixed(1), shown: goal.classList.contains('on'), dial: dial.classList.contains('on'), marker: marker.style.opacity }),
  };
}
