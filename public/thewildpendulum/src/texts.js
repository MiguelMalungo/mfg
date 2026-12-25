/*
 * Every word the game shows. English; one file, so another language can sit beside it later.
 *
 * The wording is that of the series script (bentov-shorts/SCRIPT.md), part by part: change the script first,
 * then this file. `*word*` marks the accent word and `\n` a line break. k = small kicker, t = the line, p = a
 * plainer line under it. Field notes keep the series' honesty card: what is science, what is Bentov's model.
 *
 * NOT FROM THE SCRIPT: everything under `block.own`. The owner added the block universe to the game on
 * 2026-11-27; the series has no part on it. Asked on 2026-11-28 whether to keep these two lines, the owner
 * answered "Keep them" (the other choice offered was to be shown them first; they were then shown in the
 * reply). Settled: change them only on the owner's word.
 */
export const TX = {
  title: { t: 'The Wild Pendulum', p: 'Inspired by the ideas of Itzhak Bentov' },

  // Part 1: You Are the Wild Pendulum
  chamber: {
    pendulum: { t: 'Watch a pendulum\nat the end of its *swing.*', p: 'For one instant, it stops.' },
    where: { t: 'In that instant,\nwhere *is* it?' },
    spreads: { t: 'It spreads *everywhere,*\nand snaps back.', p: 'In no time at all. Then it swings on as if nothing happened.' },
    note: { k: 'Field note', t: 'A leap,\nnot physics.', p: "Physicists don't apply the uncertainty principle to a clock. Bentov called this a model, and asked to be tested." },
    you: { t: '*You* are the\nwild pendulum.' },
  },

  // Part 2: You Are Made of Sound
  plain: {
    arrive: { t: 'Play a note on a plate\ncovered in *sand.*' },
    draws: { t: 'The sand *draws itself.*', p: 'It flees what vibrates and gathers where the plate is still: the nodes.' },
    change: { t: 'Change the note,\nchange the *shape.*' },
    standing: { k: "Bentov's question", t: 'Is solid matter a kind of\n*standing sound?*' },
    note: { k: 'Field note', t: 'The sand is real.\nThe leap is his.', p: "Physics describes matter as fields and waves. Calling it sound is Bentov's metaphor, and his bet." },
    vibratory: { t: 'A *vibratory* reality.', p: 'If matter is vibration, mind may not be a different kind of thing at all.' },
  },

  // Part 3: Every Piece Holds the Whole
  pond: {
    pebbles: { t: 'Drop three pebbles\ninto *still water.*' },
    record: { t: 'Chaos?\nOr a *record?*', p: 'Every ripple still belongs to its pebble. You could trace each one home.' },
    freeze: { k: 'Thought experiment', t: 'Freeze it.\nShine light *through* it.', p: "Bentov's picture: the three pebbles reappear, floating in midair." },
    shard: { t: 'Break it.\nEvery shard holds *the whole.*' },
    hologram: { t: "That's a *hologram.*", p: "Real ones use laser light and film. Bentov called it nature's way of storing information." },
    cell: { t: 'Every cell in you carries\nthe plan for *all* of you.', p: "The part contains the whole. Bentov's book hangs on that idea." },
    differences: { t: 'We only ever feel\n*differences.*', p: 'Warmer, colder, louder. Our senses have no fixed reference. Bentov went looking for one.' },
    note: { k: 'Field note', t: 'The ice is a story.\nThe hologram is real.', p: "Frozen water wouldn't work, and Bentov said so. The principle, each part holding the whole, is genuine optics." },
    // the word at the foot of the view for what you can do: each is a word of the lines above
    ui: { drop: 'drop', freeze: 'freeze', shine: 'shine light through', sound: 'break', hold: 'hold' },
  },

  // Part 4: Where Did the Bone Go?
  descent: {
    microscope: { t: 'Put a piece of *you* under\na perfect microscope.' },
    fibers: { t: 'Turn up the power.\nGoo becomes *fibers.*' },
    crystal: { t: 'Almost a *crystal.*', p: "Bentov's image: the atoms sway like a field of ripe wheat in the wind." },
    nothing: { t: 'Inside an atom:\nmostly *nothing.*', p: 'If the nucleus were a grain of sand, the atom would be the size of a stadium.' },
    pulse: { t: 'Zoom into the nucleus:\na *pulse.*', p: 'No little ball. A field, vibrating.' },
    fields: { t: 'Under the solid:\ninterlocking *fields.*', p: "Bentov's picture: a web of fields, each pulsing at its own rate, so a disturbance in one spills into the others." },
    bone: { t: 'So where did\nthe *bone* go?' },
    note: { k: 'Field note', t: 'The emptiness\nis real.', p: 'His next step, that disease could be an organ vibrating out of tune, is his speculation, not medicine.' },
    // the word at the foot of the view: "Turn up the power" is the script's; "nudge" is its word for the web of fields
    ui: { power: 'turn up the power', nudge: 'nudge', step: 'in step' },
  },

  // Part 9: The Universe Is an Egg
  egg: {
    inside: { t: 'What if the universe turns itself\n*inside out?*' },
    rises: { t: 'Matter rises,\nand *falls back.*', p: "Bentov's twist on the Big Bang: not an even blast, but a fountain." },
    time: { t: 'Time is distance\n*traveled.*', p: "In his model, time doesn't flow. It measures how far matter has come around the ring." },
    swallows: { t: 'One end swallows.\nThe other *pours out.*', p: 'A black hole and a white hole back to back: the end of one cycle and the start of the next.' },
    seed: { t: 'A seed is a tree for which\n*time has stopped.*', p: 'He saw the same egg-shaped field around seeds and eggs. The small holds the plan of the large.' },
    note: { k: 'Field note', t: 'A 1977 model.', p: "White holes are still hypothetical, and today's cosmology tells a different story. Enjoy it as an idea." },
    above: { t: 'As above,\n*so below.*' },
  },

  // Part 6: The Watch That Stops
  block: {
    watch: { t: 'This experiment needs\nonly a *watch.*' },
    follow: { k: 'Step 1–2', t: 'Relax. Follow the\n*second hand.*', p: 'Absorb its rhythm.' },
    hover: { t: 'The hand may *hover.*', p: "And the moment you're surprised, it jumps back to speed." },
    beach: { k: 'Step 3', t: 'Close your eyes.\n*Be* at the beach.', p: 'Not thinking about it. Feel the warmth, hear the waves.' },
    kept: { t: 'The watch kept time.\n*You* didn\'t.', p: "Bentov's reading: your sense of time stretched. The part of you that watches went to the beach and left the eyes unattended." },
    index: { t: 'Subjective ÷ objective\n= your *index.*', p: 'Four seconds lived in one is an index of 4. Deep meditation, he said, pushes it toward infinity.' },
    note: { k: 'Field note', t: 'Not everyone\nsees it.', p: 'Bentov never said the watch slows, only your experience of it. Try it and judge for yourself.' },
    // not from the script: see the head of this file
    own: {
      block: { t: 'Every moment,\nalready *there.*', p: 'Seen from outside, time does not pass. It stands, like a block.' },
      note2: { k: 'Field note', t: 'A reading of\nrelativity.', p: "Physicists call it the block universe: one way to read Einstein's relativity, still argued. It is not from Bentov's book." },
    },
  },

  // Part 7: A Rock, a Dog, You
  ladder: {
    four: { t: 'A rock. A plant.\nA dog. *You.*', p: "What's the difference?" },
    respond: { t: 'Consciousness:\nthe capacity\nto *respond.*', p: "Bentov's definition, deliberately plain." },
    more: { t: 'More responses,\nmore *consciousness.*', p: 'An atom has a few. A bacterium, more. You, an enormous number.' },
    climbing: { t: 'Everything is\n*climbing.*', p: 'He drew a curve rising toward a line he called the Absolute: all the consciousness there is.' },
    sea: { t: "A sea so calm\nit can't be *seen.*", p: "Ripple it and the surface appears. That's his picture of how the world arises." },
    waves: { t: 'Matter: slow waves.\nMind: *fast ripples.*', p: 'Same water, like ice and steam.' },
    note: { k: 'Field note', t: 'An old idea,\nstill argued.', p: "Philosophers call it panpsychism: mind in all matter. Bentov's version is one model among many." },
    rock: { t: 'Even a *rock*\nis on its way.', p: "In Bentov's model, all matter evolves toward more consciousness." },
  },

  // Part 8: Your Brain Is a Radio
  receiver: {
    make: { t: 'Your brain may\nnot *make* your\nthoughts.' },
    still: { k: 'Try this', t: 'Sit still. Try\nto *stop thinking.*', p: 'Thoughts arrive anyway.' },
    follow: { t: 'Follow one back\nto where it *starts.*', p: 'Bentov said a thought begins as a tiny impulse, then grows.' },
    amplifier: { t: 'Not the source.\nThe *amplifier.*', p: 'In his model, the brain boosts a faint signal from subtler levels of you.' },
    stations: { t: 'One loud station.\nSeveral *faint* ones.', p: 'Like your phone listing Wi-Fi: one with full bars, others barely there.' },
    loud: { t: 'Turn down\nthe *loud* one.', p: 'Sleep, meditation, deep quiet. Then come the hunches, the sudden insights, the small voice of conscience.' },
    note: { k: 'Field note', t: 'Most scientists\ndisagree.', p: 'Neuroscience mostly holds that the brain does generate thought. Bentov took the other side, openly.' },
    comes: { t: 'Where does a\nthought *come from?*', p: 'Watch the next one arrive.' },
    // the word at the foot of the view for what you can do: each is from the lines above
    ui: { still: 'sit still', follow: 'follow one back', faint: 'several faint ones', loud: 'turn down the loud one', watch: 'watch the next one arrive' },
  },

  // Part 5: The Peach in the Syrup
  tide: {
    beat: { t: 'Every heartbeat\nmoves your *brain.*', p: 'Up and down, by a few thousandths of a millimeter.' },
    peach: { t: 'Like a *peach*\nin a can of syrup.', p: "Bentov's image. The brain floats in fluid, and each beat jostles it." },
    lab: { k: 'In his lab', t: "He measured the\nbody's tiny motion.", p: 'Normally, the trace is ragged.' },
    smooth: { t: 'Stop breathing,\nit turns *smooth.*' },
    step: { t: 'Heartbeat and\necho fall *in step.*', p: 'The pulse runs down the aorta, bounces off its fork, and returns. When the two line up, the body resonates.' },
    hz: { t: 'Body: about *7 Hz.*\nEarth: about *7.8 Hz.*', p: 'The planet itself rings at a low frequency, the Schumann resonance. Bentov thought the two could lock together.' },
    note: { k: 'Field note', t: "The planet's hum\nis real.", p: "A link between your body and it is Bentov's proposal, not established science." },
    try: { k: 'Try this', t: 'Breathe so softly\nyou barely *breathe.*', p: 'Bentov believed meditation holds the body in that smooth rhythm. Notice how still it gets.' },
  },

  // Part 10: The Creator's Joke
  joke: {
    why: { t: 'Why would anything\nmake a *universe?*' },
    stirs: { t: 'In the stillness,\nsomething *stirs.*', p: 'Bentov told this part as a story, with a twinkle in his eye.' },
    know: { t: 'It wants to\n*know itself.*', p: 'For that it needs a consciousness equal to its own, so it invents evolution to grow one.' },
    good: { t: 'Good: knowing\nthe laws.\nEvil: *not* knowing.', p: "Bentov's definitions. Their friction, he said, speeds the whole process up." },
    pendulum: { t: 'The creator is a\n*pendulum* too.', p: 'Swinging out into creation, and back to rest.' },
    book: { t: 'How does\nthe book end?', p: 'The creator heads to the cosmic coffee shop and thinks: after this round, I might get a *promotion.*' },
    joke: { t: 'A cosmology\nthat ends on\na *joke.*', p: 'Hold it lightly. As a model. With a smile.' },
    bentov: { k: 'Itzhak Bentov · 1923–1979', t: '', p: 'He died two years after the book came out, on American Airlines Flight 191 in Chicago. He never called his ideas more than a model.' },
    read: { t: 'Read the book.', p: 'Stalking the Wild Pendulum' },
  },

  /*
   * THE GUIDE: what each place asks of you, in plain words. NOT FROM THE SCRIPT: written on 2026-12-24, when the owner
   * asked for it: "It should more clear if there is a puzzle to complete besides learning about the concepts".
   *
   * For each place: name; aim, the whole puzzle in a line or two (read in the dark before the place opens, and on the
   * list of places); uses, the controls it asks for; then a line for each step (goals.js says which one is shown when)
   * and, under the same name with "Tip" after it, a little more help for someone who has been at that step a while.
   */
  guide: {
    ui: {
      puzzle: 'The puzzle', place: 'Place', of: 'of', complete: 'Complete', all: 'All nine places complete', next: 'Next', again: 'complete',
      goOn: ['Click to go on', 'Tap to go on'], menu: 'puzzles', places: 'The nine places', placesP: 'Each one is a puzzle. Do them in any order.',
      placesFirst: 'They open once you have caught the jewel in the room.', controls: 'Controls', settings: 'Settings', said: 'Said here', back: 'Go on', home: 'Back to the room',
      music: 'Music', sound: 'Sounds', look: 'Look speed', bright: 'Brightness', calm: 'Less motion', slow: 'Lines stay longer', goals: 'Goals on screen',
      fresh: 'Begin again', freshAsk: 'This clears all nine. Once more', done: 'done', here: 'you are here', on: 'on', off: 'off',
    },
    // how a thing is done: with a mouse or trackpad, in a window that cannot hold the pointer (pane), on glass, with a gamepad
    by: {
      tune: { mouse: 'two-finger scroll, or Z and X', pane: 'two-finger scroll, or drag the dial', touch: 'drag the dial, or two fingers up and down', pad: 'the two triggers' },
      power: { mouse: 'hold W, or two-finger scroll', touch: 'left thumb up', pad: 'left stick up' },
      rest: { mouse: 'hands off, for a few seconds', touch: 'let go, and wait', pad: 'let go, and wait' },
      walk: { mouse: 'W A S D', touch: 'left thumb', pad: 'left stick' },
      ride: { mouse: 'W to go, A and D to steer', touch: 'left thumb', pad: 'left stick' },
      look: { mouse: 'move the mouse', pane: 'click and drag', touch: 'drag', pad: 'right stick' },
      act: { mouse: 'click', touch: 'tap', pad: 'A' },
    },
    verbs: { tune: 'Tune', power: 'Fall', rest: 'Be still', walk: 'Walk', ride: 'Ride', look: 'Look', act: 'Act' },

    chamber: {
      name: 'The room', aim: 'Catch the jewel at the end of its swing.', uses: ['walk', 'look', 'act'],
      hold: 'Catch the jewel at the end of its swing', holdTip: 'Walk up to it, and press when it hangs still for an instant.',
      next: 'Next: ', nextTip: 'Or walk up to any piece in the room and enter it.', all: 'All nine places complete',
      last: 'Catch the jewel once more', lastTip: 'All nine places are done. Take hold of it at the end of its swing.',
    },
    plain: {
      name: 'The Sounding Plain', aim: 'Two notes are hidden in this plate.\nFind each one, and the sand draws its figure.', uses: ['tune', 'walk'],
      first: 'Find a note that makes the sand draw', firstTip: 'Close to it, two tones beat slowly against each other.',
      hold: 'That is the note. Let it draw', second: 'Now find the other note', secondTip: 'Stand still, and its figure shows faintly in the sand.',
      both: 'Both figures found', out: 'Walk in under the sphere', lo: 'lower', hi: 'higher',
    },
    pond: {
      name: 'The Still Pond', aim: 'Make a hologram out of a pond:\nrings, ice, light, and one broken piece.', uses: ['act', 'rest', 'tune', 'walk'],
      pebbles: 'Drop three pebbles into the water', pebblesTip: 'Look at open water, then throw.',
      freeze: 'Stand still until the pond freezes', freezeTip: 'Take your hands off everything for a few seconds.', rise: 'Frozen. A sheet of it is rising',
      light: 'Turn the glass until light shines through', lightTip: 'The three pebbles come back as three lights.',
      note: 'Find the note that breaks the glass', noteTip: 'The glass hums it. Come close, and the beating slows.',
      shard: 'Pick up one of the pieces', shardTip: 'Walk up to a piece, and take it.', whole: 'Look into it. The whole picture is there',
      out: 'The pond has gone dark. Find the ring of light', outTip: 'Throw pebbles, or wade: each ring shows a little of it.', lo: 'lower', hi: 'higher', turn: 'turn',
    },
    descent: {
      name: 'The Descent', aim: 'Fall through your own bone to the last thing in it.\nThen bring three fields into step with one heart.', uses: ['power', 'look', 'tune'],
      fall: 'Turn up the power, and fall in', fallTip: 'Keep on: skin, cells, atom, and then almost nothing.', deeper: 'Deeper',
      find: 'Look at a field that is out of step', findTip: 'There are three, round the heart in the middle.',
      match: 'Tune this field until it beats with the heart', matchTip: 'Listen: the heart is the low beat.', back: 'All three in step', lo: 'slower', hi: 'faster',
    },
    tide: {
      name: 'The Tide', aim: 'Each heartbeat sends out a ring, and its echo comes home.\nMake the beat and the echo fall together.', uses: ['tune', 'rest', 'walk'],
      ring: 'Watch a ring run from the heart to the tree', beat: 'Slow the heart until its beat meets the echo', beatTip: 'Two knocks become one.',
      still: 'In step. Now stand still', stillTip: 'Hands off, until the water is smooth.', earth: 'Look over the tree: the Earth is rising', lo: 'quicker', hi: 'slower',
    },
    block: {
      name: 'The Watch That Stops', aim: 'At one moment in time these plates stand as a stair.\nFind that moment, stop time there, and climb.', uses: ['tune', 'rest', 'walk'],
      find: 'Turn time until the plates line up as a stair', findTip: 'Stand still: fine lines show where each plate must go.',
      stay: 'This is the moment. Stay calm and time stops', climb: 'Climb the stair, gently', climbTip: 'Run, or turn sharply, and time starts again.',
      ember: 'Walk to the ember. It is you', lo: 'earlier', hi: 'later',
    },
    ladder: {
      name: 'The Ladder', aim: 'Five lives, one after another:\na rock, a plant, a dog, you, and the sea they came from.', uses: ['act', 'look', 'walk', 'tune'],
      life: 'Life', lives: ['A rock', 'A plant', 'A dog', 'You', 'The calm sea'],
      rockAim: 'You cannot move. You can be warm, or cold.', rockUses: ['act'],
      plantAim: 'You cannot walk. You can turn to the light.', plantUses: ['look'],
      dogAim: 'Your pack is far ahead. You can smell the way.', dogUses: ['walk', 'act'],
      youAim: 'Somewhere on a curve, between the dog and the line.', youUses: ['look', 'tune'],
      seaAim: 'So calm that it cannot be seen, until you move.', seaUses: ['walk', 'tune'],
      warm: 'Let the sun warm you', wait: 'It is night. Someone will come to you', give: 'Someone is cold. Give your warmth', ages: 'The years go by. Go on giving', 
      spirit: 'You are the spirit of this place now', trick: 'Play a trick on the traveller', gathered: 'They have come to be near you',
      grow: 'Turn to face the sun, and grow', growTip: 'It crosses the sky. Keep turning with it.', bloom: 'You are in flower. Someone is coming',
      seek: 'Follow the golden scent to your pack', seekTip: 'Call, and they answer.', run: 'Run with them',
      sky: 'Night is falling. Watch the sky', climb: 'Climb the curve to the line at its top', climbTip: 'Keep tuning up, and stay there.',
      walk: 'Walk, and the sea begins to show', low: 'Tune low: slow waves', high: 'Tune high: fast ripples', top: 'Tune to the very top, and stay', lo: 'slow', hi: 'fast',
    },
    receiver: {
      name: 'The Receiver', aim: 'One loud station, and three faint ones behind it.\nTurn the loud one down, and hear the others.', uses: ['rest', 'act', 'tune'],
      arrive: 'A tree of horns, listening', thoughts: 'Stand still until two thoughts reach you', follow: 'Look at a spark, and follow it back', followTip: 'Stand still first: they come to you.', riding: 'Back to where it began',
      quiet: 'Stand still, and the loud one goes down', faint: 'Tune to each faint station, and listen', faintTip: 'Stay a few seconds on each of the three.',
      heard: 'All three heard', dark: 'Stay in the dark. Watch one thought arrive', lo: 'loud', hi: 'faint',
    },
    egg: {
      name: 'The Cosmic Egg', aim: 'Time here is distance.\nRide the stream once around, and ring the hours on your way.', uses: ['ride', 'look'],
      ride: 'Ride the stream, and steer through the hours', rideTip: 'Hold forward. Each gold hour rings as you pass through it.', all: 'Every hour has rung. Ride on', ember: 'Into the ember', above: 'This is the way you came',
    },
    joke: {
      name: 'The Joke', aim: 'Grow a universe from one seed, ride its pendulum,\nand find out how the book ends.', uses: ['walk', 'act', 'tune', 'rest'],
      walk: 'Walk', dark: 'Something is stirring', seed: 'Go to the seed, and plant it', grow: 'It is growing', currents: 'Bring the two currents together at the tree', currentsTip: 'Where they rub, it grows fastest.',
      hold: 'Take hold of the pendulum as it passes', holdTip: 'Press when it is at the bottom of its swing.', ride: 'Hold on', still: 'The top of the swing. Be still',
      cup: 'Walk to the cup between the two faces', drink: 'Drink', end: 'That is how it ends', lo: 'lower', hi: 'higher',
    },
  },
};
