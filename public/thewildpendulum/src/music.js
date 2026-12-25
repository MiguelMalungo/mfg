/*
 * Music: recorded songs, played in layers that follow what you do.
 *
 * Every song is cut into a few layers (deep, pad, bells, beat, air), each a loop of the same length, and every
 * song is in the same key. So any layer of any song fits any other, and a place can open and close layers, slow
 * the whole song like a tape, turn it backward, hold one moment of it, or let one layer waver out of tune.
 * The list of songs is assets/music/index.json (made by tools/music_build.py from the owner's Suno songs).
 * The playing itself is done on the sound thread by music-worklet.js; this file decides what it plays.
 *
 * What each place does with its song is in DRIVE below, one entry per place. An entry is called once a frame
 * and answers:
 *   song     which song is this place's
 *   mix      { layer: 0..1 } how open each of its layers is
 *   also     [[song, 0..1], …] the one "gather" layer of other songs, played on top (the home room uses it: every
 *            world you have finished adds its melody there)
 *   rate     the speed of the tape (1 as recorded; 0.5 an octave down and half as fast; negative is backward)
 *   freeze   0..1 hold the moment
 *   detune   { layer: cents } that layer alone a little out of tune
 *   bright   0..1 how open the whole sound is (0 is muffled)
 *   echo     0..1 how much of the place's long echo
 *   level    0..1 how loud the music is against the game's own sounds
 *   rest     false: standing still does not hold the song here (the place does that itself)
 *   warm     [song, …] songs whose layers are fetched now though not yet heard (a place that changes from one
 *            song to another on the way: without it the second would begin with a second or two of silence)
 * Left to itself, Rest holds the song everywhere: stand still and it stays on the moment it had reached.
 *
 * Nothing here is needed for the game to run: with no index, or a browser without worklets, it stays silent.
 * The engine is not changed for it: makeMusic(E) wraps E.add, so each place's update() is followed by frame().
 */
const SLOTS = 14; // (the same number as in music-worklet.js: the home room's five layers and a melody for each of eight worlds, and one to spare)
const DIR = 'assets/music/';
const BASE = 0.8; // the music's loudness against the game's own sounds
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ───────── what each place does with its song ───────── */
const DRIVE = {
  // the home room: its own song, and the melody of every world you have finished
  chamber(E, w) {
    const burst = w.u?.burst?.value ?? 0;
    const also = [];
    for (const [flag, song] of [['plain', 'plain'], ['block', 'watch'], ['egg', 'egg'], ['pond', 'pond'], ['descent', 'descent'], ['tide', 'tide'], ['receiver', 'receiver'], ['ladder', 'ladder']]) if (E.save.get(flag)) also.push([song, 0.5]);
    return { song: 'chamber', mix: { deep: 0.9, pad: 0.8 + 0.2 * burst, bells: 0.6 + 0.4 * burst, beat: 0.5, air: 0.6 }, also, echo: 0.35 + 0.4 * burst };
  },

  // the Sounding Plain: the song is in tune only when you are. The beat follows the running sand, and each
  // figure you find lets more of the song in.
  plain(E, w) {
    const s = w.s;
    let off = 0;
    if (s.hz > 0) {
      off = 1e9;
      for (const md of w.MODES) {
        const c = 1200 * Math.log2(s.hz / md.hz);
        if (Math.abs(c) < Math.abs(off)) off = c;
      }
    }
    const ring = Math.max(s.ring[0], s.ring[1]);
    const found = (s.found[0] ? 1 : 0) + (s.found[1] ? 1 : 0);
    const sour = clamp(off / 60, -1, 1) * 24;
    return {
      song: 'plain',
      mix: { deep: 0.85, pad: 0.4 + 0.5 * ring, beat: 0.12 + 0.88 * s.moving, bells: found ? 0.3 + 0.25 * found + 0.3 * s.door : 0.06, air: 0.5 + 0.3 * s.door },
      detune: { pad: sour, bells: sour * 0.5 },
      echo: 0.3,
    };
  },

  // the Still Pond: the song is still water. Each pebble lets a voice in, and their rings are its bells. Freeze
  // the pond and the song is frozen with it, one held moment. Turning the sheet to the light, and then finding
  // its note, brings it into tune; broken, every voice rings. Then the pond cannot be seen: the song is far off
  // and muffled, except where you stir the water.
  pond(E, w) {
    const s = w.s;
    const n = Math.min(3, s.landed) / 3;
    if (s.stage >= 7) {
      const stir = clamp((w.fields?.[3]?.peak ?? 0) * 40, 0, 1);
      const dark = s.unseen;
      return {
        song: 'pond',
        mix: { deep: 0.7, pad: 0.6 - 0.35 * dark + 0.4 * stir, bells: 0.9 - 0.8 * dark + 0.7 * stir * dark, beat: 0.4 * (1 - dark), air: 0.5 },
        bright: 1 - 0.85 * dark + 0.75 * stir * dark,
        echo: 0.45 + 0.2 * dark,
        level: 1 - 0.4 * dark + 0.4 * stir * dark,
      };
    }
    // out of tune by how far the sheet stands from the light, then by how far your note is from the sheet's
    let sour = 0;
    if (s.stage === 4) sour = clamp((E.tune.n - (w.T_ANGLE ?? 0.64)) / 0.2, -1, 1) * 30 * (1 - s.flare);
    else if (s.stage === 5 && s.hz > 0) sour = clamp((1200 * Math.log2(s.hz / (w.NOTE ?? 196))) / 60, -1, 1) * 24;
    const glass = s.stage >= 3 && s.stage <= 5; // the pond is held as glass
    const d = {
      song: 'pond',
      mix: { deep: 0.45 + 0.45 * n, pad: 0.4 + 0.4 * n + 0.2 * s.shat, bells: 0.06 + 0.55 * n + 0.39 * s.shat, beat: 0.1 * n + 0.5 * s.shat, air: 0.6 },
      freeze: glass ? s.frozen * (0.92 - 0.25 * s.flare) : 0,
      detune: { pad: sour, bells: sour * 0.5 },
      echo: 0.35 + 0.3 * s.shat + (glass ? 0.15 * s.frozen : 0),
    };
    if (glass) d.rest = false;
    return d;
  },

  // the Tide: the song is in tune only when your beat is on the place's own time. Off it the long tones waver (up to
  // 24 cents) and the beat is thin; in step the beat comes in whole and the tone is true. Then you are asked to
  // stand still, so Rest does not hold the song here: stillness lets the bells in, and as the Earth rises the
  // beat draws off and the rest of it opens. (The song was made on 2026-12-01.)
  tide(E, w) {
    const s = w.s;
    const step = w.u.step.value;
    const calm = w.u.smooth.value;
    const open = w.u.open.value;
    const sour = s.stage >= 3 ? 0 : clamp((s.period - w.TURN) / 0.5, -1, 1) * 24 * (1 - step);
    const d = {
      song: 'tide',
      mix: { deep: 0.7 + 0.2 * step, pad: 0.45 + 0.3 * step + 0.25 * open, bells: 0.08 + 0.25 * step + 1.1 * Math.max(0, calm - 0.5), beat: (0.2 + 0.6 * step) * (1 - 0.6 * open), air: 0.5 + 0.3 * open },
      detune: { pad: sour, bells: sour * 0.5 },
      echo: 0.35 + 0.3 * open,
    };
    if (s.stage >= 3) d.rest = false;
    return d;
  },

  // the Descent has two songs (the owner chose both versions): the first, the brighter, down to the atom; the
  // second, darker, from the emptiness on. One melody is still heard a little while the other takes over.
  // The further the power takes you down, the slower the tape runs and the less of the song is left; in the
  // emptiness inside the atom only its air and one far deep note. Turn the power back and the tape runs backward.
  // The pulse brings the song back. In the web each field is one voice, running out of step until its field
  // beats with the heart; all three in step and the song is whole. Then the whole fall runs backward.
  descent(E, w) {
    const s = w.s;
    const warm = ['descent', 'descent2'];
    const deepSide = s.d > 0.52; // inside the atom, and below
    const song = deepSide ? 'descent2' : 'descent';
    // the other song's melody, fading: the second comes up as you near the atom, the first lingers a little inside it
    const also = deepSide ? [['descent', 0.5 * (1 - smooth((s.d - 0.52) / 0.07))]] : [['descent2', 0.45 * smooth((s.d - 0.4) / 0.12)]];
    if (s.phase === 'back') return { song, also, warm, mix: { deep: 0.9, pad: 0.8, bells: 0.8, beat: 0.6, air: 0.6 }, rate: -1.6, echo: 0.5, rest: false };
    if (s.phase === 'web') {
      const F = w.FIELDS;
      const heart = w.HEART_RATE ?? 0.8;
      const off = (i) => (F[i].lock ? 0 : clamp((F[i].rate - heart) / 0.42, -1, 1) * 40);
      const g = (i) => 0.4 + 0.6 * F[i].glow;
      return { song: 'descent2', warm, mix: { deep: 0.9, pad: g(0), bells: g(1), beat: 0.9 * g(2), air: 0.5 }, detune: { pad: off(0), bells: off(1), beat: off(2) }, echo: 0.4, rest: false };
    }
    const depth = smooth(s.d / 0.55); // from the lens down to the atom
    const empty = w.u.inAtom.value; // inside the atom: nearly all emptiness
    const near = smooth((s.d - 0.86) / 0.1); // the pulse, and what is inside it
    const rate = (1 - 0.5 * depth - 0.12 * empty) * (1 - near) + near;
    return {
      song, also, warm,
      mix: { deep: 0.9, pad: 0.8 * (1 - 0.7 * empty), bells: 0.6 * (1 - 0.92 * empty) * (1 - 0.5 * depth) + 0.5 * near, beat: 0.5 * (1 - depth) + 0.7 * near, air: 0.4 + 0.5 * empty },
      rate: s.vel < -1e-4 ? -rate : rate,
      bright: 1 - 0.6 * empty * (1 - near),
      echo: 0.3 + 0.5 * empty,
      level: 1 - 0.45 * empty * (1 - near),
    };
  },

  // the Watch That Stops: the song is the place's time. Calm slows it like a tape and at full calm holds it;
  // turn time by hand and it runs with your hand, forward or backward.
  block(E, w) {
    const s = w.s;
    const tuning = E.state.t - E.tune.last < 0.25;
    const scrub = clamp(E.tune.vel * 9, -1, 1) * 2.2;
    const al = w.u.aligned.value;
    return {
      song: 'watch',
      mix: { deep: 0.9, pad: 0.75, bells: 0.3 + 0.7 * Math.max(al, s.calm * 0.6), beat: 0.8 * (1 - 0.75 * s.calm), air: 0.5 },
      rate: tuning ? scrub : 0.35 + 0.65 * (1 - s.calm),
      freeze: tuning ? 0 : smooth((s.calm - 0.72) / 0.28) * 0.9,
      bright: 0.45 + 0.55 * (1 - s.calm),
      echo: 0.3 + 0.3 * s.calm,
      rest: false,
    };
  },

  // the beach, the watch's far side: the same song at half speed (the time you did not keep), without its beat;
  // its melody comes nearer as you near yourself
  beach(E, w) {
    const far = Math.hypot(E.player.pos.x - w.DIAL.x, E.player.pos.z - w.DIAL.z);
    const near = 1 - smooth((far - 5) / 36);
    return { song: 'watch', rate: 0.5, mix: { deep: 0.6, pad: 0.9, bells: 0.12 + 0.88 * near, beat: 0, air: 0.7 }, echo: 0.55, bright: 0.9 };
  },

  // the Cosmic Egg: time is the way you have travelled. The song runs only while you move and holds when you
  // stop; through the ember it runs backward for a moment; drawn away, all of it opens; the seed keeps the bells.
  egg(E, w) {
    const s = w.s;
    const v = clamp(E.player.moved / 11, 0, 1.6);
    if (s.phase === 'ride') return { song: 'egg', mix: { deep: 0.9, pad: 0.7, bells: 0.35 + 0.5 * smooth(s.q), beat: 0.75 * Math.min(1, v), air: 0.5 }, rate: 0.55 + 0.45 * Math.min(1.25, v), freeze: 1 - smooth(v / 0.35), echo: 0.3, rest: false };
    if (s.phase === 'rise') return { song: 'egg', mix: { deep: 0.9, pad: 0.8, bells: 0.8, beat: 0.6, air: 0.7 }, rate: s.pt < 2.6 ? -1 : 1, echo: 0.5, rest: false };
    if (s.phase === 'away') return { song: 'egg', mix: { deep: 1, pad: 1, bells: 1, beat: 0.5 * (1 - smooth(s.pt / 12)), air: 0.9 }, echo: 0.6, rest: false };
    return { song: 'egg', mix: { deep: 0.5, pad: 0.3, bells: 0.9, beat: 0, air: 0.4 }, rate: 0.5, echo: 0.7, rest: false };
  },

  // the Receiver: the song is the loud station. Sit still and it is turned down: the beat goes, the rest draws
  // off, and each thought that arrives rings the bells. Follow one back and the tape runs backward to the horn,
  // where it is held on the one moment; coming down it runs on. Then Tune chooses the horn: off a station the
  // song wavers out of tune; on one, with the loud one turned down, it is the same song heard another way (the
  // dream slow, low and far; the pattern only beat and bells, dry; the light only what shimmers). In the dark
  // it is one held breath, and the last spark brings the bells with it.
  receiver(E, w) {
    const s = w.s;
    const q = smooth(s.quiet); // how far the loud one is turned down
    const d = { song: 'receiver', rest: false };
    if (s.stage === 4 && s.ride) {
      const r = s.ride;
      if (r.phase === 'out') return { ...d, mix: { deep: 0.7, pad: 0.8, bells: 0.7, beat: 0.25, air: 0.5 }, rate: -1, echo: 0.55 };
      if (r.phase === 'back') return { ...d, mix: { deep: 0.8, pad: 0.75, bells: 0.6, beat: 0.35 * smooth(r.t / 5), air: 0.55 }, echo: 0.5 };
      // at the horn's mouth (and in a still of it)
      return { ...d, mix: { deep: 0.5, pad: 0.65, bells: 0.55, beat: 0, air: 0.7 }, freeze: 0.92 * smooth((r.t ?? 9) / 1.5), bright: 0.85, echo: 0.7 };
    }
    if (s.stage >= 7) {
      // darkness, held; the last spark brings the bells nearer; arrived, the whole song opens
      const dk = smooth(s.dark);
      const near = s.last ? s.last.s : 0;
      const open = s.done ? smooth(s.doneT / 2.4) : 0;
      return {
        ...d,
        mix: { deep: 0.5 - 0.3 * dk + 0.6 * open, pad: 0.5 - 0.2 * dk + 0.5 * open, bells: 0.85 * near * near + 0.15 * open, beat: 0.45 * open, air: 0.6 + 0.2 * open },
        freeze: 0.9 * dk * (1 - open),
        bright: 1 - 0.55 * dk * (1 - open),
        echo: 0.6,
        level: 1 - 0.55 * dk * (1 - near) * (1 - open),
      };
    }
    if (s.stage >= 5) {
      const loud = 1 - q;
      const wt = s.w; // how much of each station is heard where Tune stands
      const F = [
        { deep: 0.6, pad: 0.55, bells: 0.3, beat: 0.2, air: 0.6, rate: 1, echo: 0.5, bright: 0.8 }, // the hall itself, turned down
        { deep: 0.5, pad: 0.95, bells: 0.25, beat: 0, air: 0.8, rate: 0.5, echo: 0.8, bright: 0.7 }, // the dream
        { deep: 0.3, pad: 0.1, bells: 0.7, beat: 0.7, air: 0.2, rate: 1, echo: 0.12, bright: 1 }, // the pattern
        { deep: 0.25, pad: 0.8, bells: 0.95, beat: 0, air: 0.9, rate: 1, echo: 0.75, bright: 1 }, // the light
      ];
      const LOUD = { deep: 0.85, pad: 0.7, bells: 0.5, beat: 0.6, air: 0.55 };
      const sum = Math.max(1e-3, wt[0] + wt[1] + wt[2] + wt[3]);
      const at = (k) => F[0][k] * wt[0] + F[1][k] * wt[1] + F[2][k] * wt[2] + F[3][k] * wt[3];
      const answer = Math.exp(-Math.max(0, s.t - s.humT) / 2.5); // the tree's answer rings on a little
      const mix = {};
      for (const k of ['deep', 'pad', 'bells', 'beat', 'air']) mix[k] = loud * LOUD[k] + q * at(k);
      mix.bells = Math.min(1, mix.bells + 0.3 * answer);
      const sour = clamp((s.sel - Math.round(s.sel)) / 0.5, -1, 1) * 30; // off a station, out of tune
      return { ...d, mix, rate: loud + (q * at('rate')) / sum, detune: { pad: sour, bells: sour * 0.5 }, echo: loud * 0.5 + (q * at('echo')) / sum + 0.15 * answer, bright: loud + (q * at('bright')) / sum };
    }
    // arriving, and sitting still while thoughts arrive
    const ring = Math.exp(-Math.max(0, s.t - (s.arriveT ?? -100)) / 2.5);
    return { ...d, mix: { deep: 0.85 - 0.25 * q, pad: 0.7 - 0.25 * q, bells: 0.45 * (1 - q) + 0.85 * ring, beat: 0.6 * (1 - q), air: 0.6 + 0.2 * q }, bright: 1 - 0.35 * q, echo: 0.5 + 0.2 * q, level: 1 - 0.2 * q };
  },

  // the Ladder: one song for its five places, and each rung lets in one more of it. The rock hears only the deep and
  // the air, slow as a rock; the plant adds the long tones as it grows; the dog brings the beat when it runs; you
  // hear it whole; and on the calm sea it thins again to what shimmers, and opens as the light comes.
  ladder(E, w) {
    const woke = w.s.phase === 'spirit' || w.s.phase === 'gathered';
    return { song: 'ladder', mix: { deep: 0.85, pad: 0.12, bells: woke ? 0.5 : 0.05, beat: 0, air: 0.6 }, rate: 0.5, echo: 0.6, bright: 0.7 };
  },
  ladder2(E, w) {
    const g = clamp(w.s.grow ?? 0, 0, 1);
    return { song: 'ladder', mix: { deep: 0.8, pad: 0.3 + 0.6 * g, bells: 0.1 + 0.35 * g, beat: 0, air: 0.6 }, rate: 0.75, echo: 0.5, bright: 0.85 };
  },
  ladder3(E) {
    const run = clamp(E.player.moved / 4, 0, 1);
    return { song: 'ladder', mix: { deep: 0.85, pad: 0.6, bells: 0.3, beat: 0.15 + 0.75 * run, air: 0.5 }, echo: 0.35 };
  },
  ladder4() {
    return { song: 'ladder', mix: { deep: 0.9, pad: 0.8, bells: 0.75, beat: 0.5, air: 0.6 }, echo: 0.4 };
  },
  ladder5(E, w) {
    const l = clamp((w.s.stage ?? 0) / 3, 0, 1);
    return { song: 'ladder', mix: { deep: 0.5, pad: 0.85, bells: 0.4 + 0.5 * l, beat: 0, air: 0.8 }, rate: 0.5 + 0.5 * l, echo: 0.7, bright: 0.9 };
  },

  // the ending: the home room's song again. In the dark it is one held breath; found, it flows. The tree brings
  // in the melody of each world you finished, and at the top of the pendulum's swing your stillness holds it.
  joke(E, w) {
    const s = w.s;
    const g = w.u.grow.value;
    const dawn = w.u.dawn.value;
    const seen = w.u.seen.value;
    const also = [];
    for (const [flag, song] of [['plain', 'plain'], ['block', 'watch'], ['egg', 'egg'], ['pond', 'pond'], ['descent', 'descent'], ['tide', 'tide'], ['receiver', 'receiver'], ['ladder', 'ladder']]) if (E.save.get(flag)) also.push([song, 0.5 * smooth((g - 0.3) / 0.6)]);
    const d = {
      song: 'chamber',
      mix: { deep: 0.5 + 0.4 * seen, pad: 0.3 + 0.6 * dawn, bells: 0.2 + 0.7 * g, beat: s.phase === 'currents' ? 0.5 : 0.15 * dawn, air: 0.5 },
      also,
      rate: s.phase === 'top' ? 0.6 : 1,
      freeze: s.phase === 'dark' ? 0.9 : 0,
      echo: 0.4 + 0.3 * dawn,
      level: 0.3 + 0.7 * seen,
    };
    if (s.phase !== 'top') d.rest = false;
    return d;
  },
};

export function makeMusic(E) {
  const { rest } = E;
  let index = null;
  let ctx = null;
  let node = null;
  let out = null;
  let hush = null;
  let send = null;
  let meter = null;
  let booting = null;
  let dead = false;
  let place = null;
  const slots = [];
  const bank = new Map(); // layer id ("song/layer") -> { ready }
  const clock = { pos: 0, rate: 1, at: 0 };
  const last = { song: null, rate: 1, freeze: 0, want: new Map(), warm: null, level: 0 };
  let ducked = false; // the list of puzzles is open: the song goes on, further off
  const loud = () => last.level * (E.opt?.music ?? 1) * (ducked ? 0.4 : 1);


  fetch(DIR + 'index.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (index = j))
    .catch(() => (dead = true));

  async function boot() {
    ctx = E.audio.ctx;
    if (!ctx.audioWorklet) throw new Error('no worklets here');
    await ctx.audioWorklet.addModule(new URL('./music-worklet.js', import.meta.url).href);
    node = new AudioWorkletNode(ctx, 'layers', { numberOfInputs: 0, numberOfOutputs: SLOTS, outputChannelCount: new Array(SLOTS).fill(2) });
    node.port.onmessage = (e) => e.data.t === 'pos' && Object.assign(clock, e.data);
    node.port.postMessage({ t: 'loop', sec: index.loop });

    const mix = ctx.createGain();
    hush = ctx.createBiquadFilter();
    hush.type = 'lowpass';
    hush.frequency.value = 16000;
    hush.Q.value = 0.4;
    out = ctx.createGain();
    out.gain.value = 0;
    // the place's echo: long and quiet, made from decaying noise (as the game's own sounds have)
    const conv = ctx.createConvolver();
    const len = Math.floor(ctx.sampleRate * 5);
    const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < len; i++) {
        const t = i / len;
        lp += (Math.random() * 2 - 1 - lp) * (0.45 - 0.38 * t);
        d[i] = lp * Math.pow(1 - t, 2.4) * (i < 600 ? i / 600 : 1);
      }
    }
    conv.buffer = ir;
    send = ctx.createGain();
    send.gain.value = 0.3;
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    for (let i = 0; i < SLOTS; i++) {
      const gain = ctx.createGain();
      gain.gain.value = 0;
      node.connect(gain, i, 0);
      gain.connect(mix);
      slots.push({ id: null, gain, target: 0, quietAt: null, cents: 0 });
    }
    mix.connect(hush);
    mix.connect(send).connect(conv).connect(wet).connect(hush);
    hush.connect(out);
    out.connect(ctx.destination);
    if (E.audio.tap?.stream) out.connect(E.audio.tap); // (recordings take the sound from there)
    meter = ctx.createAnalyser();
    meter.fftSize = 2048;
    out.connect(meter);
  }

  /** Fetches one layer, unpacks it at the rate the list asks for, and hands it to the sound thread. */
  function load(id) {
    if (bank.has(id)) return;
    const b = { ready: false };
    bank.set(id, b);
    const [sg, ly] = id.split('/');
    const L = index.songs[sg].layers[ly];
    (async () => {
      const raw = await (await fetch(DIR + L.file)).arrayBuffer();
      const sr = L.sr || 48000;
      const chn = L.ch || 2;
      const ab = await new OfflineAudioContext(chn, 1, sr).decodeAudioData(raw);
      const pre = Math.round((index.pre ?? 0.25) * sr);
      const turn = Math.round(index.loop * sr);
      const need = pre + turn + 4;
      const ch = [];
      for (let c = 0; c < Math.min(chn, ab.numberOfChannels); c++) {
        const f = ab.getChannelData(c);
        const d = new Int16Array(need);
        const n = Math.min(need, f.length);
        for (let i = 0; i < n; i++) d[i] = Math.max(-32768, Math.min(32767, Math.round(f[i] * 32767)));
        for (let i = n; i < need; i++) d[i] = i >= turn ? d[i - turn] : 0; // (a file a little short: the loop come round again)
        ch.push(d);
      }
      node.port.postMessage({ t: 'layer', id, ch, sr, pre }, ch.map((c) => c.buffer));
      b.ready = true;
    })().catch((e) => {
      bank.delete(id);
      if (E.DEBUG) console.warn('music: layer not loaded', id, e);
    });
  }

  const give = (s, i, id) => {
    const t = ctx.currentTime;
    s.gain.gain.cancelScheduledValues(t);
    s.gain.gain.setValueAtTime(0, t);
    s.id = id;
    s.quietAt = null;
    s.cents = 0;
    node.port.postMessage({ t: 'slot', i, id });
  };

  /** Layers of songs that are neither playing nor wanted here are let go, to give their memory back. */
  function tidy() {
    const keep = new Set([...last.want.keys(), ...slots.map((s) => s.id)]);
    for (const [id, b] of bank) {
      if (!b.ready || keep.has(id)) continue;
      const sg = id.split('/')[0];
      if (sg === last.song || sg === 'chamber' || last.warm?.includes(sg)) continue;
      node.port.postMessage({ t: 'drop', id });
      bank.delete(id);
    }
  }

  /** Once a frame, after the place has moved on. */
  function frame(dt, w) {
    if (dead || !index) return;
    if (!node) {
      if (E.audio && !booting) booting = boot().catch((e) => ((dead = true), E.DEBUG && console.warn('music: off', e)));
      return;
    }
    const t = ctx.currentTime;
    const name = w?.name ?? null;
    let d = {};
    try {
      d = (DRIVE[name] ? DRIVE[name](E, w, dt) : null) || {};
    } catch (e) {
      d = {};
    }
    const S = d.song ? index.songs[d.song] : null;

    // which layers are wanted, and how loud
    const want = new Map();
    if (S) for (const [ly, g] of Object.entries(d.mix || {})) if (S.layers[ly] && g > 0.001) want.set(`${d.song}/${ly}`, g * (S.layers[ly].gain ?? 1) * (S.gain ?? 1));
    for (const [sg, g] of d.also || []) {
      const O = index.songs[sg];
      if (O?.gather && O.layers[O.gather] && sg !== d.song) want.set(`${sg}/${O.gather}`, g * (O.layers[O.gather].gain ?? 1) * (O.gain ?? 1));
    }
    last.want = want;
    last.song = d.song || null;
    last.warm = d.warm || null;
    for (const sg of d.warm || []) for (const ly of Object.keys(index.songs[sg]?.layers || {})) load(`${sg}/${ly}`);
    if (name !== place) {
      place = name;
      setTimeout(tidy, 6000);
    }

    // a slot whose layer is no longer wanted falls quiet, and is then free
    slots.forEach((s, i) => {
      if (!s.id) return;
      if (want.has(s.id)) s.quietAt = null;
      else {
        s.target = 0;
        if (s.quietAt === null) s.quietAt = t + 1.8;
        else if (t > s.quietAt) give(s, i, null);
      }
    });
    // a wanted layer gets a slot as soon as it has arrived
    for (const [id, g] of want) {
      let s = slots.find((x) => x.id === id);
      if (!s) {
        const b = bank.get(id);
        if (!b) load(id);
        if (!b?.ready) continue;
        const i = slots.findIndex((x) => !x.id);
        if (i < 0) continue;
        s = slots[i];
        give(s, i, id);
      }
      s.target = g;
    }
    slots.forEach((s, i) => {
      s.gain.gain.setTargetAtTime(s.id ? s.target : 0, t, 0.45);
      if (!s.id) return;
      const cents = d.detune?.[s.id.split('/')[1]] ?? 0;
      if (Math.abs(cents - s.cents) > 0.2) node.port.postMessage({ t: 'detune', i, cents: (s.cents = cents) });
    });

    // the tape, the held moment, and how open the sound is
    const still = d.rest === false ? 0 : smooth(rest.amt);
    const rate = d.rate ?? 1;
    const freeze = Math.max(d.freeze ?? 0, still * 0.88);
    node.parameters.get('rate').setTargetAtTime(rate, t, 0.05);
    node.parameters.get('freeze').setTargetAtTime(freeze, t, 0.12);
    const bright = clamp((d.bright ?? 1) * (1 - 0.45 * still), 0, 1);
    hush.frequency.setTargetAtTime(260 * Math.pow(62, bright), t, 0.3);
    send.gain.setTargetAtTime(clamp((d.echo ?? 0.3) + 0.35 * still, 0, 1), t, 0.5);
    last.level = S ? BASE * (index.level ?? 1) * (d.level ?? 1) * (1 - 0.3 * still) : 0; // (Rest hushes)
    out.gain.setTargetAtTime(loud(), t, S ? 0.9 : 0.5);
    last.rate = rate;
    last.freeze = freeze;
  }

  // every place's own step is followed by the music's (the engine itself is left as it is)
  const add0 = E.add;
  E.add = (w) => {
    const up = w.update;
    w.update = function (dt) {
      up?.call(this, dt);
      frame(dt, this);
    };
    return add0(w);
  };

  return {
    frame,
    DRIVE,
    duck: (on) => ((ducked = on), out?.gain.setTargetAtTime(loud(), ctx.currentTime, 0.25)),
    /** The player has moved the loudness. */
    levels: () => out?.gain.setTargetAtTime(loud(), ctx.currentTime, 0.05),
    get index() { return index; },
    get on() { return !!node && !dead; },
    /** Where the song is (seconds into its loop), for anything that wants to move with it. */
    get pos() { return ctx ? (((clock.pos + (ctx.currentTime - clock.at) * clock.rate * (1 - last.freeze)) % index.loop) + index.loop) % index.loop : 0; },
    /** For tests: what is playing, and how loud it comes out (the last 43 ms). */
    status() {
      let rms = 0;
      let peak = 0;
      if (meter) {
        const b = new Float32Array(meter.fftSize);
        meter.getFloatTimeDomainData(b);
        for (const v of b) (rms += v * v), (peak = Math.max(peak, Math.abs(v)));
        rms = Math.sqrt(rms / b.length);
      }
      return {
        on: !!node && !dead, place, song: last.song, rate: +last.rate.toFixed(3), freeze: +last.freeze.toFixed(3), pos: ctx ? +clock.pos.toFixed(2) : 0,
        slots: slots.map((s) => (s.id ? `${s.id} ${s.target.toFixed(2)}` : '-')),
        loaded: [...bank].filter(([, b]) => b.ready).map(([id]) => id),
        rms: +rms.toFixed(4), peak: +peak.toFixed(4),
      };
    },
    /** For tests: the spectrum's centre of weight in Hz (a slowed tape pulls it down). */
    centroid() {
      if (!meter) return 0;
      const b = new Float32Array(meter.frequencyBinCount);
      meter.getFloatFrequencyData(b);
      let a = 0;
      let w = 0;
      for (let i = 1; i < b.length; i++) {
        const p = Math.pow(10, b[i] / 10);
        a += p * i;
        w += p;
      }
      return w > 0 ? Math.round(((a / w) * ctx.sampleRate) / meter.fftSize) : 0;
    },
  };
}
