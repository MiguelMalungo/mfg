/*
 * The songs: the owner's own, from The Wild Pendulum, one for each of the five places (SONGS). tools/songs.py makes
 * their files: a song is a loop of about a minute, in three parts that stay together: the ground (its long tones), the
 * voice (its melody) and the beat. They are opened and closed as the game goes on, and what the game answers with, its
 * bells and single notes, is heard above them (sound.js).
 *
 * The songs hold the notes of one scale, and the game's do is that scale's (sound.js: DO). On the lake the song goes
 * with the heart: two of its beats are one of the heart's, so that a ring lands on the beat of the music.
 *
 * Nothing is asked for before the title is up; then the song of the place you are in, and later on the next one's.
 * One song is unpacked at a time (37 MB): the old one fades and is let go first. Without its files a place is played
 * as it was before there were songs.
 */
import { fetchFile } from './files.js';

/** Which song each place has, and how much of [ground, voice, beat] is heard: as you come there, and when all is done. */
export const SONGS = {
  plain: { song: 'sounding-plain', from: [1, 0.35, 0], to: [1, 1, 0.45] }, // it opens with every stone
  forest: { song: 'the-tide', from: [1, 0.55, 0.3], to: [1, 1, 0.7] },
  tower: { song: 'the-watch-that-stops', from: [0.9, 0.6, 0.9], to: [1, 1, 0] }, // its ticking stops as the masks fall
  lotus: { song: 'the-still-pond', from: [0.8, 0.25, 0], to: [1, 1, 0] }, // each lamp lets more of it in
  ending: { song: 'the-ladder', from: [1, 0.5, 0], to: [1, 1, 0.6] }, // whole only when everything is given back
};
export const ORDER = ['plain', 'forest', 'tower', 'lotus', 'ending'];

/* over the minutes the melody and the beat come and go by themselves, so that a loop of a minute is not heard as one:
   a number for each quarter of the loop, round and round */
const TURNS = {
  ground: [1],
  voice: [1, 1, 1, 1, 0.45, 0.45, 0.8, 1, 1, 1, 1, 1, 0.8, 0.5, 0.35, 0.6],
  beat: [1, 1, 1, 1, 1, 1, 0.6, 0.3, 0.3, 0.6, 1, 1, 1, 1, 1, 0.6],
};
const PARTS = ['ground', 'voice', 'beat'];
const DIR = new URL('../assets/music/', import.meta.url).href;
const RATE = 24000; // the files' own (tools/songs.py): unpacked at it, a song takes half the memory
const VOL = 0.62; // the songs beside the bells (measured by tools/listen.mjs: about -21 LUFS when all of a song is open)
const BRIGHT = 9000; // Hz: they hold nothing above it
const HEART = 1.15; // sound.js: BEAT
const SCALE = [0, 2, 4, 5, 7, 9, 11];
const mod = (x, m) => ((x % m) + m) % m;

/** Unpacked at the files' own rate, not at the machine's. */
const unpack = async (bytes, ctx) => {
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const by = (c, b) => new Promise((ok, no) => c.decodeAudioData(b, ok, no)?.then?.(ok, no));
  try {
    return await by(new Off(2, 1, RATE), bytes.slice(0));
  } catch {
    return by(ctx, bytes.slice(0)); // (a browser that will not)
  }
};

export class Songs {
  constructor() {
    this.files = new Map(); // a song's name → what is known of it, and its files as they came
    this.ready = new Map(); // and unpacked, about to be heard
    this.on = null; // the song that plays
    this.want = null;
    this.level = 0; // how much of its loudness it has now (0 to 1)
    this.darkness = BRIGHT;
    this.again = 0; // a song that would not come is asked for again then
    this.wait = 15;
  }

  /** ctx: the sound's; to: where the songs go in (sound.js: they fall asleep with everything else). */
  start(ctx, to) {
    this.ctx = ctx;
    const gain = (v, next) => {
      const g = ctx.createGain();
      g.gain.value = v;
      g.connect(next);
      return g;
    };
    this.dark = ctx.createBiquadFilter();
    this.dark.type = 'lowpass';
    this.dark.Q.value = 0.5;
    this.dark.frequency.value = BRIGHT;
    this.dark.connect(to);
    this.dips = gain(1, this.dark);
    this.out = gain(0, this.dips);
  }

  /** The files of a song; asked for once, and kept while they may be wanted again. */
  fetch(name) {
    if (this.files.has(name)) return this.files.get(name);
    const file = (url) => fetchFile(DIR + url, { priority: 'low' });
    this.index ||= file('index.json').then((b) => b.text()).then(JSON.parse);
    const got = this.index.then(async ({ pre, songs }) => {
      const known = { pre, ...songs[name] };
      const parts = await Promise.all(known.parts.map((p) => file(`${name}/${p}.m4a`).then((b) => b.arrayBuffer()).catch(() => null)));
      if (!parts[0]) throw new Error(`no song: ${name}`);
      return { name, known, parts };
    });
    this.files.set(name, got);
    got.catch(() => this.files.delete(name)); // (asked for again at the next place)
    this.index.catch(() => (this.index = null));
    // (three songs' files at most: the one that plays, the one before it, the one to come)
    for (const k of this.files.keys()) if (this.files.size > 3 && k !== name && k !== this.want) this.files.delete(k);
    return got;
  }

  /** Unpacks a song, one part after another, so that it can begin. */
  async open(name) {
    const { known, parts } = await this.fetch(name);
    if (name !== this.want && !this.ctx.startRendering) return;
    const parted = {};
    for (const [i, p] of known.parts.entries()) if (parts[i]) parted[p] = await unpack(parts[i], this.ctx).catch(() => null);
    if (!parted.ground) throw new Error(`cannot be unpacked: ${name}`);
    if (name === this.want || this.ctx.startRendering) this.ready.set(name, { name, known, parted }); // (or the player is elsewhere by now)
  }

  /** For a file (tools/listen.mjs, film.mjs), where nothing can be waited for: all of them, beforehand. */
  all() {
    return Promise.all(ORDER.map((p) => this.open(SONGS[p].song)));
  }

  /** Where in its loop the song is at the time t. */
  at(t, S = this.on) {
    return mod(S.pos + (t - S.from) * S.rate, S.known.loop);
  }

  /** The parts of the song begin, all at one time, at `pos` of the loop. */
  sources(S, t, pos) {
    const { ctx } = this;
    const parts = {};
    for (const p of S.known.parts) {
      const buffer = S.parted[p];
      if (!buffer) continue;
      const src = ctx.createBufferSource(), g = ctx.createGain();
      src.buffer = buffer;
      src.loop = true;
      // (some browsers leave the format's own delay at the start of what they unpack: it is seen by the length)
      const pre = S.known.pre + (buffer.length > (S.known.loop + 2 * S.known.pre) * buffer.sampleRate + 1500 ? 2112 / RATE : 0);
      src.loopStart = pre;
      src.loopEnd = pre + S.known.loop;
      src.playbackRate.value = S.rate;
      g.gain.value = 0;
      src.connect(g);
      g.connect(this.out);
      src.start(t, pre + pos);
      parts[p] = { src, g, v: 0 };
    }
    S.pos = pos;
    S.from = t;
    return parts;
  }
  stop(parts, t) {
    for (const { src } of Object.values(parts)) src.stop(t), (src.onended = () => src.disconnect());
  }

  /**
   * Every frame. s: { song: the place whose song it is, done: how far things are there (0..1), rest: how much of the
   * song there is just now (0..1, 0 for silence), breath (0..1, remembering), heart: seconds since the lotus's heart has
   * beaten, or null, lean: how far that heart has drifted (0..1) }. forget: 0..1. loud: is there any sound at all.
   */
  update(s, forget = 0, loud = true) {
    const t = this.ctx.currentTime, P = SONGS[s.song], name = P.song;
    if (name !== this.want) {
      this.want = name;
      this.again = 0;
      if (this.on && loud) this.fetch(name).catch(() => {});
    }
    // another place's song goes, and is let go
    if (this.on && this.on.name !== name) {
      const S = this.on;
      if (!S.gone) {
        S.gone = t + 3.2;
        for (const G of Object.values(S.parts)) G.g.gain.setTargetAtTime(0, t, 0.8);
      } else if (t > S.gone) {
        this.stop(S.parts, t);
        this.on = null;
      }
    }
    if (!this.on) {
      const S = this.ready.get(name);
      if (S) {
        S.rate = 1;
        S.parts = this.sources(S, t + 0.05, s.heart ?? 0);
        S.began = t;
        S.off = 0;
        this.on = { ...S };
        if (!this.ctx.startRendering) this.ready.delete(name); // (startRendering: a file, listen.mjs)
      } else if (!this.busy && loud && t >= this.again) {
        this.busy = true;
        this.open(name)
          .then(
            () => (this.wait = 15),
            (e) => {
              // (played without it meanwhile, and asked for once more now and then: the line may be back)
              this.wait = Math.min(240, this.wait * 2);
              this.again = this.ctx.currentTime + this.wait;
              console.warn('without its song for now:', e.message);
            },
          )
          .finally(() => (this.busy = false));
      }
    }
    const S = this.on;
    if (!S || S.gone) return;

    // the next place's files, once this one's song has been going for a while
    if (!S.next && t - S.began > 25 && loud) {
      S.next = ORDER[ORDER.indexOf(s.song) + 1] ?? s.song;
      this.fetch(SONGS[S.next].song).catch(() => {});
    }

    this.keep(S, s, t);

    // the parts: opened by what is done here; forgetting takes the melody first; a heart that drifts loses it too
    const turn = Math.floor((t - S.began) / (S.known.loop / 4));
    for (let i = 0; i < PARTS.length; i++) {
      const p = PARTS[i], G = S.parts[p];
      if (!G) continue;
      let v = (P.from[i] + (P.to[i] - P.from[i]) * s.done) * TURNS[p][turn % TURNS[p].length];
      if (p !== 'ground') v *= (1 - (p === 'voice' ? 0.85 : 0.6) * forget) * (1 - s.lean);
      if (Math.abs(v - G.v) > 0.02 || (v === 0 && G.v)) G.g.gain.setTargetAtTime(v, t, v > G.v ? 1.6 : 0.9), (G.v = v);
    }
    // the whole: it draws back while you remember yourself, and is silent where silence is part of the game
    const level = s.rest * (1 - 0.5 * s.breath);
    if (Math.abs(level - this.level) > 0.02 || (level === 0 && this.level)) {
      this.out.gain.setTargetAtTime(level * VOL, t, level > this.level ? 1.3 : 0.35);
      this.level = level;
    }
    const dark = Math.round(BRIGHT * Math.pow(0.16, Math.max(forget, 0.6 * s.lean)));
    if (Math.abs(dark - this.darkness) > 60) this.dark.frequency.setTargetAtTime((this.darkness = dark), t, 0.4);
  }

  /** The song kept to the heart: a hair faster or slower; where the heart begins anew, so does the song's beat. */
  keep(S, s, t) {
    let rate = 1 - 0.02 * s.lean * s.lean; // (a heart that drifts lets it sink a little, as a watch runs down)
    if (s.heart != null && s.lean < 0.02) {
      // how late the song is, in seconds; what one frame says of it is not quite to be trusted
      const off = mod(s.heart - this.at(t) + HEART / 2, HEART) - HEART / 2;
      S.off = Math.abs(off - S.off) > 0.25 ? off : S.off + (off - S.off) * 0.08;
      S.astray = Math.abs(S.off) > 0.07 ? (S.astray ?? t) : null;
      if (S.astray !== null && t - S.astray > 0.3) {
        const old = S.parts;
        S.parts = this.sources(S, t + 0.05, mod(this.at(t + 0.05) + S.off, S.known.loop));
        for (const p in old) {
          old[p].g.gain.setTargetAtTime(0, t + 0.05, 0.12);
          S.parts[p].g.gain.setTargetAtTime((S.parts[p].v = old[p].v), t + 0.05, 0.2);
        }
        this.stop(old, t + 1.2);
        S.off = 0;
        S.astray = null;
      } else if (Math.abs(S.off) > 0.006) rate += Math.max(-0.004, Math.min(0.004, S.off * 0.15));
    }
    if (Math.abs(rate - S.rate) < 0.0004 && !(rate === 1 && S.rate !== 1)) return;
    S.pos = this.at(t, S);
    S.from = t;
    S.rate = rate;
    for (const { src } of Object.values(S.parts)) src.playbackRate.setValueAtTime(rate, t);
  }

  /** The song makes room for a bell: k of it goes (0..1), and comes back over some seconds. */
  dip(k) {
    if (!this.on) return;
    const t = this.ctx.currentTime, g = this.dips.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(1 - k, t, 0.05);
    g.setTargetAtTime(1, t + 0.9, 1.1);
  }

  /**
   * For the game's own phrases: when the song's next step comes, how long a step is, how much of its melody is heard,
   * and fit(semitones from do, when, the note before): the note, or the nearest that belongs to the chord then.
   * Until the ending the third is left out (sound.js). Null while no song is heard.
   */
  grid(t, third = false) {
    const S = this.on;
    if (!S || S.gone || this.level < 0.15) return null;
    const { step, fits } = S.known;
    const from = t + 0.1, pos = this.at(from);
    return {
      next: from + (Math.ceil(pos / step) * step - pos) / S.rate,
      step: step / S.rate,
      voice: S.parts.voice?.v ?? 0,
      fit: (semi, at, last) => {
        const bar = Math.floor(this.at(at + 0.02) / (step * 4)) % (fits.length / 2);
        const here = parseInt(fits.slice(bar * 2, bar * 2 + 2), 16) & (third ? 127 : 123);
        const o = Math.floor(semi / 12), d = SCALE.indexOf(semi - o * 12);
        if (d < 0) return semi;
        const near = [0, -1, 1, -2, 2].filter((k) => (here >> mod(d + k, 7)) & 1).map((k) => 12 * (o + Math.floor((d + k) / 7)) + SCALE[mod(d + k, 7)]);
        return near.find((n) => n !== last) ?? near[0] ?? semi;
      },
    };
  }

  /** What plays now, for the tests: nobody who builds this can hear it. */
  status() {
    const S = this.on, r = (x) => Math.round(x * 1000) / 1000;
    if (!S) return { want: this.want, on: null, busy: !!this.busy, again: this.again };
    const t = this.ctx.currentTime;
    return { want: this.want, on: S.name, going: !!S.gone, at: r(this.at(t)), rate: S.rate, off: r(S.off), level: r(this.out.gain.value / VOL), dip: r(this.dips.gain.value), dark: Math.round(this.dark.frequency.value), parts: Object.fromEntries(Object.entries(S.parts).map(([p, G]) => [p, r(G.g.gain.value)])), files: [...this.files.keys()] };
  }
}
