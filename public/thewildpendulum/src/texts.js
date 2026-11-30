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
};
