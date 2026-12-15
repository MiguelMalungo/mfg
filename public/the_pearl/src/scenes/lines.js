/*
 * The poem's lines the five moments put on screen, copied letter for letter from ../../../sources/
 * (J: M. R. James 1924, hymn-james-1924.txt; W: William Wright 1871, hymn-wright-1871.txt, checked against the
 * scan; since 2026-12-09 evening the authority is hymn-wright-1871-checked.txt, with its curly apostrophes). Where the clean web copy and the scan differ, the scan's words are used:
 * 'alighted' (web: 'alight'), 'loud-breathing', 'hushed him to sleep' (web: 'asleep'), 'and of my mother, the queen
 * of the East;' (web: 'and the name of my mother ... East.'). Never stitched from the two; no bracketed James text (the web copy scrambles it:
 * J 47 is taken from after its brackets only). Shown with E.ui.card(line, sec) (ui.js: kind 'poem' or 'own').
 *
 * Our own words (kind 'own') are the few instructions a stranger needs; they are not the poem and look different.
 */
const J = (v, t) => ({ kind: 'poem', src: `J ${v}`, t });
const W = (t) => ({ kind: 'poem', src: 'W', t });
const own = (t) => ({ kind: 'own', t });

export const LINES = {
  // the promise at the hall's end (chapter 1; the same runs as web/src/texts.js J9 ... J15c, split where the source
  // has an aside or a supplement inside the verse)
  garment: J(9, 'the garment set with gems, spangled with gold,\nwhich they had made for me because they loved me'),
  yellowRobe: J(10, 'and the robe that was yellow in hue, made for my stature.'),
  ifThouGo: J(12, 'If thou go down into Egypt,\nand bring back thence the one pearl'),
  sea: W('which is in the midst of the sea\naround the loud-breathing serpent'),
  // (12-14 night, the lead: a verse shows as a whole clause or not at all; J 14 and J 15 whole, as texts.js has them)
  putOn: J(14, 'thou shalt put on the garment set with gems,\nand that robe whereupon it resteth'), // (SOURCES.md 6: no supplements)
  heir: J(15, 'and become with thy brother that is next unto us\nan heir in our kingdom.'),

  // the flight
  eagle: W('It flew in the likeness of an eagle,\nthe king of all birds;'),
  sarbug: W('(to keep it) from the wicked ones, the children of Babel,\nand from the savage demons of Sarbūg.'),
  alight: W('it flew and alighted beside me,\nand became all speech.'),

  // the three names (the bay)
  charm: W('and I began to charm him,\nthe terrible loud-breathing serpent.'),
  father: W('for my father’s name I named over him,'),
  second: W('and the name of our second (in power),'),
  mother: W('and of my mother, the queen of the East;'),
  hushed: W('I hushed him to sleep and lulled him into slumber,'),

  // the spiral
  pearl: J(61, 'And I caught away the pearl and turned back to bear it unto my fathers.'),

  // the mirror
  mirror: W('the garment seemed to me to become like a mirror of myself.'),
  divided: J(78, 'that we were divided asunder, being of one; and again were one in one shape.'),
  yearning: J(95, 'and me also did yearning arouse to start forth and meet it and receive it.'),
  poured: W('And in its kingly movements it poured itself entirely over me'), // (hymn-wright-1871-checked.txt, as there: no stop)
  arrayed: J(97, 'and in my royal robe excelling in beauty I arrayed myself wholly.'),

  // the feast, the service, the sleep
  guile: J(32, 'And with guile they mingled for me a deceit, and I tasted of their food.'),
  servant: J(33, "And I knew no more that I was a king's son, and I became a servant unto their king."),
  forgat: J(34, 'And I forgat also the pearl for which my fathers had sent me,'),
  sleep: J(35, 'and by means of the heaviness of their food I fell into a deep sleep.'),

  // the undoing: the letter's five lines
  rise: J(43, 'Rise up and awake out of sleep, and hearken unto the words of the letter'),
  sonOfKings: J(44, 'and remember that thou art a son of kings; lo, thou hast come under the yoke of bondage.'),
  rememberPearl: J(45, 'Remember the pearl for the which thou wast sent into Egypt'),
  rememberGarment: J(46, 'Remember thy garment spangled with gold,'),
  book: J(47, 'Thy name is named in the book of life,'),
};

/** Our own few words: how to do each thing, said once. */
export const OWN = {
  flightKeys: own('W and S, or the arrows, to climb and dive'),
  flightTouch: own('hold and drag to climb and dive'),
  flightKeysBeat: own('W and S to climb and dive; space to beat your wings'),
  flightTouchBeat: own('drag to climb and dive; tap to beat your wings'),
  mirrorHowWalk: own('walk, and it walks with you'),
  namesHow: own('Speak as it breathes out'),
  namesAgain: own('It stirred. Wait for the out-breath.'),
  spiralHow: own('Walk the coils inward to the pearl'),
  mirrorHow: own('Move, and see'),
  mirrorRun: own('Run to it'),
  feastHow: own('Taste each dish'),
  serviceDay: (n) => own(['The first day', 'The second day', 'The third day'][n]),
  undoingHow: own('Read the letter'),
  // the court: the word brushed over each place to act while it waits, and what each dish takes, rising from it
  courtDo: { taste: own('taste'), carry: own('carry'), setDown: own('set down'), sweep: own('sweep'), take: own('take'), serve: own('serve'), read: own('read') },
  courtLost: [own('the pearl'), own('the bay'), own('son of kings'), own('his robe'), own('the gold writing')],
};
