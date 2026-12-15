/*
 * The sleepers, his energy, the jump and the bottles: every number that sets how it feels, in one place
 * (SCRIPT.md, "The sleepers, his energy and the bottles"). Metres, seconds, and energy from 0 (asleep) to 1 (awake).
 * Change a number here and reload; nothing else needs touching.
 */
export const TUNE = {
  jump: {
    key: 'KeyF', // (Space is Speak; the script asks for a key of its own)
    height: 0.8, // how high his feet rise, metres (the test place's ledge is 0.6 m)
    gravity: 13, // m/s² (more than the world's 9.8: a game jump that does not float; 0.7 s in the air)
    fallMax: 14, // the fastest he falls, m/s
    takeoffLock: 0.12, // after landing, this long before he can jump again
    shakeOff: 0.7, // a jump frees him from a sleeper's hold, and none may take hold again for this long
    runFrom: 1.8, // taking off at this speed or more (m/s), the running jump's move; slower, the standing jump's
    ledge: 0.4, // coming down, he lands on an edge up to this far above his feet (metres)
    carry: 2.6, // a jump on the move goes at least this fast the way he faces (m/s), tired or not: 1.8 m in the air
  },

  energy: {
    touch: 0.06, // taken at once when a sleeper first takes hold
    drain: 0.16, // taken each second while one holds on (two holding take twice as much)
    heavyBelow: 0.6, // under this his step begins to grow heavy and the picture's edges darken
    heaviest: 0.5, // his speed at the very bottom, as a share of his own
    held: 0.55, // his speed while a sleeper holds on, as a share
    holdMax: 2.0, // a sleeper lets go by itself after this long, dazed (proof r09: one clung on and drained him to sleep)
    restInLight: 0.05, // a light gives back this much a second...
    restUpTo: 0.6, // ...up to here (only a bottle fills him to the top)
    wake: 0.3, // what he has when he wakes at a light
    wakeGrace: 2.5, // once awake, none may take hold of him for this long (he could not take a step before; play 12-14)
    drainMost: 2, // two holding take twice as much; more than two take no more (a crowd took 0.37 in under a second)
    sink: 1.4, // seconds to sink down asleep
    closed: 1.0, // the picture stays closed this long
    open: 1.3, // and opens again over this long
  },

  bottle: {
    gives: 0.7, // energy a bottle gives back (never more than full)
    drink: 2.6, // seconds he stands drinking, and the words are on the screen
    reach: 1.8, // how near he must be to take it (metres, from his middle), whichever way he faces (proof r09: on a phone
    // only standing almost on one took it; the camera turning each step left it behind him, out of the facing cone)
    glintBelow: 0.75, // under this energy every bottle catches the light (the lead, 12-10: hard to miss when he needs it)
  },

  light: {
    radius: 3.2, // a torch's light on the ground, metres
    carried: 1.8, // a lantern someone carries (the kinsman's): a little less than a torch's
    edge: 0.25, // a sleeper stops this far outside it
    bore: 3.0, // seconds one waits at the edge of his light before it gives up and goes home
    circle: 0.45, // kept off, it paces round the light's edge at this share of its speed
  },

  // the letter as his lamp, on the road home (SCRIPT.md, chapter 6): a ring of light the sleepers will not enter
  letter: {
    reach: 3.0, // its ring on the ground, metres
    leaveAt: 0.75, // it flies on to the next point of its road when he is this far into its ring (a share of reach)
    speed: 2.6, // how fast it flies, m/s (his run is 3.0, hero.js SPEED: keep running and you keep up)
    height: 1.5, // how high it flies over the ground
    // the road home is the biggest chase (the lead, 12-09): it stops twice where he must hold out in its ring
    holds: { 1: 9, 3: 9 }, // road point -> seconds it waits there once he is in its ring, while they circle it
    rally: 11, // while it waits, sleepers this near (and in the picture) come for him
    wakes: true, // he falls asleep on its road: it comes back to him and he wakes in its light where he fell
    wakeRest: 3, // and it waits so long before it flies on (seconds)
    row: 4, // in a painting it keeps to the depth he walks at, moving there at this many m/s (depth hardly shows there)
    pace: true, // it sets the pace (the lead, 12-09): between its start and its stops it does not wait for him
  },

  // each chase scene's own light (the places' files say where the lamps are; how far each keeps the sleepers off is
  // set here, with the feel). use: which of the file's lights give safe light (by their order; all if left out);
  // reach: metres, one for all or one each; ebb: the light on the ground swells and shrinks, each lamp in its own time
  // ({ min, max, period: [shortest, longest] seconds }), so lit islands come and go with dark between and he goes
  // lamp to lamp as they open; lanterns: draw a lantern on a post at each (where the painting has none)
  scenes: {
    // six of the painting's fourteen torches keep them off, 1.6 m each, 7 to 9.5 m apart (the places file, as asked):
    // torch to torch with dark between. (ebb is kept for a scene that wants its light to come and go)
    // the way down is the gentle one: "walkers on the road and crawlers in the gateways" (the lead, 12-10), so the
    // place's runner and fast crawler wake as a walker and a crawler there; on the road home (6b) they stay as placed
    sarbug: {
      down: { runner: 'walker', fastcrawler: 'crawler' },
      // the road home (6b) is the hardest (the lead, 12-09: about half his energy, a bottle or two, a careless player
      // sleeps once): five more on the road between the letter's stops, all a little quicker
      quickFor: { sleeper6b: 1.15 },
      // (a bottle at the letter's first stop, where they circle it: he stands within a step of it, in its light)
      moreBottles: { bottle6b: [{ x: 7.0, z: -29.6 }] },
      extra: {
        sleeper6b: [
          { kind: 'runner', x: 11.5, z: -27.0 },
          { kind: 'fastcrawler', x: 5.5, z: -31.0 },
          { kind: 'walker', x: 3.5, z: -27.0 },
          { kind: 'runner', x: -11.5, z: -31.5 },
          { kind: 'walker', x: -12.5, z: -26.8 },
        ],
      },
    },
    // the shore has no painted lamps: two lanterns of ours, one where he comes in and one by the way into the town, the long dark shore between
    egypt: {
      use: [0, 3],
      reach: [2.7, 1.8], // (lamp_1's reaches the lookout: he looks out from safety, then must choose his moment back)
      // there and back (the lead, 12-09: "the hardest chase of the way down"): from the lamp by the town down the
      // sand to the lookout, to see whether the serpent sleeps, and home again by the same sand, where more lie
      start: 'lamp_4', // (where the test chapter starts him; the story starts the chase where it will)
      hides: true, // (the lantern hides him from those not yet hunting: the way back's wave waits across the sand)
      quick: 1.15, // their speed here by night, as a share of their kind's (the hardest chase of the way down)
      // (play's chapter 3: he puts on their raiment at strip_robe on the way back, and from there they pass him by:
      // so the way back that bites is the 9 m from the lookout to the raiment, and the second wave lies there)
      // (at the lookout he stands watch 12 s, "to see whether the serpent sleeps", in lamp_1's light, while the way
      // back's sleepers rise and circle it: then he must choose his moment)
      // (the raiment, strip_robe, at the town edge since 12-10: "their dress is found where their houses are")
      // (and the kinsman, awake too, met on the way back: his lantern is a safe stop halfway, lit as he appears)
      company: { mark: 'kinsman', reach: 1.8, from: 'watch' },
      // (a bottle in the kinsman's light: where the way back presses hardest, a step from where they speak)
      // (fewer and placed where he must pass, the lead 12-10: four on the way out, five on the way back)
      // (the lead 12-10: the one bottle he cannot miss, set down by the kinsman's lantern at his feet, on the side he
      // comes from, glinting and its word showing as he arrives: "I had him for a companion, and made him my friend
      // and partaker in my journey", J 27)
      // (in sight from the start, in reach only when the kinsman shares it: play's ch3 calls C.offer('kinsman') then)
      moreBottles: { bottle: [{ x: 4.15, z: -18.0, set: true, offer: 'kinsman' }] },
      // (talk: the seconds play's chapter has him stand with the kinsman, "speak" and "share", for the test bots)
      route: ['lamp_4', { mark: 'lookout', turn: 2, watch: 12 }, { mark: 'kinsman', talk: 15 }, 'strip_robe'],
      // the way out's sleepers: the place's own, in places B's three loose groups (the cast's ask; the lead 12-10: "the
      // groups are what make them read as people of the place"), thinned to five: sleeper_7 stood on the raiment's
      // spot, where the chase ends, and sleeper_6 was the runner of the third group
      outDrop: ['sleeper_6', 'sleeper_7'],
      comeOut: { z: -20.7 }, // (the way back's five come up from the water's edge as he watches at the lookout)
      // the way back's own sleepers (until places B marks `sleeperback_N`): they lie deep asleep until he turns
      // (the lead, 12-10: the raiment at the town edge, so the way back is the whole dark shore, 15 m from the lookout
      // to lamp_4's light. Its sleepers rise as he watches and keep a watch of their own, pacing across the sand
      // (pace: the far end of their beat); two crawlers lie still to be jumped. He waits in the lookout's light for
      // a gap, runs, and stops for the bottle halfway if he is low)
      // (none starts within 2.5 m of the kinsman (3.66, -18.33), where play's chapter has him stop and talk)
      back: [
        { kind: 'walker', x: 6.8, z: -17.4, pace: { x: 6.8, z: -20.4 } },
        { kind: 'runner', x: 0.6, z: -20.3, pace: { x: 0.6, z: -17.2 } },
        { kind: 'fastcrawler', x: -2.2, z: -19.9 },
        { kind: 'walker', x: -3.6, z: -17.3, pace: { x: -3.6, z: -20.2 } },
        { kind: 'walker', x: -5.0, z: -19.8, pace: { x: -5.0, z: -17.2 } },
      ],
    }, // (the lead, 12-09: its lamps are painted ones, placed by places B; lanterns: true draws a stand-in)
  },

  // the four kinds, by how they move (SCRIPT.md). speed m/s; sight: how near before it notices him; lose: how far
  // before it gives up; reach: how near (from his middle to its middle) a touch is; tall: anything lower than his
  // feet's height above the floor here passes over it (so a crawler can be jumped and a walker cannot); rate: how fast
  // its move plays when it goes at `speed` (1 = the move's own pace)
  kinds: {
    walker: { clip: 'Walk', speed: 0.85, sight: 7, lose: 12, reach: 0.65, tall: 1.6, notice: 0.6, home: 0.6 },
    runner: { clip: 'Run', speed: 3.6, burst: 2.6, tired: 3.5, tiredSpeed: 0.6, sight: 9, lose: 14, reach: 0.65, tall: 1.6, notice: 0.4, home: 0.8 },
    crawler: { clip: 'Crawl', speed: 0.55, sight: 4.5, lose: 8, reach: 0.5, tall: 0.35, notice: 0.8, home: 0.4 },
    fastcrawler: { clip: 'FastCrawl', speed: 2.5, sight: 7, lose: 11, reach: 0.5, tall: 0.35, notice: 0.35, home: 0.8 },
  },
  sleeper: {
    height: 1.62, // a grown person beside a child of 1.1 to 1.35 m (Mixamo's figures are about 1.8 m; scaled to this)
    daze: 1.0, // after he shakes one off, it stands dazed this long
    turn: 6, // how quickly it turns toward where it goes
    apart: 0.7, // sleepers keep this far from each other
    stuck: 0.7, // making less than a third of its way for this long, it tries going round
    seenFirst: true, // a sleeper notices him only while it is itself in the picture: every chase starts where it is seen
    pace: 0.45, // a pacing one's step, as a share of its kind's speed
    sated: 20, // seconds those that hunted him to sleep leave him be after he wakes (from when he fell asleep)
    inFrame: 0.9, // in the picture: its chest within this share of the frame from the middle to each edge
  },
};
