/*
 * The words. Poem lines carry their translator and verse (J: M. R. James 1924; W: William Wright 1871) and are copied
 * exactly from ../sources/ (SOURCES.md section 6; SCRIPT.md "The seven chapters"). Our own lines are kind 'own' and
 * are drawn in a plainly different style (ui.js, index.html #card.own).
 *
 * Rules kept here, and checked by `node web/tools/words.mjs`:
 * - every `t` is, letter for letter, one contiguous run of its source: J lines of sources/hymn-james-1924.txt (verse
 *   numbers at the start of a line are not part of the text), W lines of sources/hymn-wright-1871-scan.txt. A `\n` is
 *   only a break for reading and counts as a space.
 * - never stitched from the two translations, and never an ellipsis inside a quote: where SCRIPT.md trims a word out
 *   of the middle, the source's runs are separate ids (J54a/b, J58/J58_59/J59, J64/J65).
 * - James's asides in round brackets ("(or ...)", "(Gr. ...)", "(Maishan)", "(Sarbug)", "(sahltation)") and his
 *   <angle-bracket> supplements are never shown (SOURCES.md section 6). Since 12-14 (the lead, after r09) a line
 *   is a whole clause or nothing, and may run on over a note or a supplement as if it were not there (words.mjs
 *   reads the source so).
 * - where the script's line begins with a capital the source does not have (e.g. "Forasmuch", "There I saw", "A road"),
 *   the line either starts one word earlier at the source's own word ("And forasmuch") or keeps the source's small letter.
 * - "son of kings" is in the poem too (J44, J56), but as the heart-line label it is ours: OWN.sonOfKings.
 */
export const POEM = {
  // ── 1. The House of the East ──
  J1: { kind: 'poem', src: 'J 1', t: 'When I was an infant child\nin the palace of my Father' },
  J1_2: { kind: 'poem', src: 'J 1-2', t: 'When I was an infant child\nin the palace of my Father\nand resting in the wealth and luxury of my nurturers,' },
  J5: { kind: 'poem', src: 'J 5', t: 'both great and light, that I might carry it alone.' },
  J4_5: { kind: 'poem', src: 'J 4-5', t: 'And of the wealth of those their treasures they put together a load\nboth great and light, that I might carry it alone.' },
  // starts after the aside "(Gr. put on me)", which stands just before it in verse 9
  J9: { kind: 'poem', src: 'J 9', t: 'the garment set with gems, spangled with gold,\nwhich they had made for me because they loved me' },
  // the script names J 10 without quoting it ("the second robe made to your size"); here is the verse
  J10: { kind: 'poem', src: 'J 10', t: 'and the robe that was yellow in hue, made for my stature.' },
  J12: { kind: 'poem', src: 'J 12', t: 'If thou go down into Egypt,\nand bring back thence the one pearl' },
  W_sea: { kind: 'poem', src: 'W', t: 'which is in the midst of the sea\naround the loud-breathing serpent' },
  // (SOURCES.md section 6, the lead after r09: a verse is shown as a whole clause or not at all; James's notes in
  // round brackets are left out, and so are the words he supplies in angle brackets (what the Greek lacks; our copy
  // scrambles them). So verse 14 reads "put on the garment", and verse 15 runs on over its two asides)
  J14: { kind: 'poem', src: 'J 14', t: 'thou shalt put on the garment set with gems,\nand that robe whereupon it resteth' },
  J15: { kind: 'poem', src: 'J 15', t: 'and become with thy brother that is next unto us\nan heir in our kingdom.' },

  // ── 2. The Road Down ──
  // chapter heading: one sentence across verses 16 and 17 (the source has no comma after "guides"); the script's
  // capital "A road" is the source's small "a road" (the sentence begins "And I came out of the East by a road")
  J16_17: { kind: 'poem', src: 'J 16-17', t: 'a road difficult and fearful, with two guides\nand I was untried in travelling by it.' },
  // starts after the aside "(Maishan)": "...the Mosani (Maishan) where is the resort of..."
  J18: { kind: 'poem', src: 'J 18', t: 'the resort of the merchants of the East' },
  J20: { kind: 'poem', src: 'J 20', t: 'when I entered into Egypt,\nthe guides left me which had journeyed with me.' },

  // ── 3. Egypt ──
  // one sentence across verses 21 and 22 (the source has no comma after "abode")
  J21_22: { kind: 'poem', src: 'J 21-22', t: 'I set forth by the quickest way to the serpent, and by his hole I abode\nwatching for him to slumber and sleep, that I might take my pearl from him.' },
  // the script's "Forasmuch" is "And forasmuch" in the source
  J23: { kind: 'poem', src: 'J 23', t: 'And forasmuch as I was alone I made mine aspect strange,\nand appeared as an alien to my people.' },
  // the script's "There I saw ..., the free-born, a lad" is "And there I saw ..., the free-born / a lad" (no comma);
  // stops at "beauty", before "a son of princes (or an anointed one)"
  J24_25: { kind: 'poem', src: 'J 24-25', t: 'And there I saw my kinsman from the East, the free-born\na lad of grace and beauty' },
  // stops before the aside "(or consorting with those unclean men)"
  J28: { kind: 'poem', src: 'J 28', t: 'I charged him to beware of the Egyptians,\nand of partaking of those unclean things' },
  J29: { kind: 'poem', src: 'J 29', t: 'And I put on their raiment, lest I should seem strange,\nas one that had come from without' },
  J31: { kind: 'poem', src: 'J 31', t: 'I know not by what occasion,\nthey learned that I was not of their country.' },
  J32: { kind: 'poem', src: 'J 32', t: 'with guile they mingled for me a deceit,\nand I tasted of their food.' },
  J33: { kind: 'poem', src: 'J 33', t: "I knew no more that I was a king's son,\nand I became a servant unto their king." },
  J34: { kind: 'poem', src: 'J 34', t: 'And I forgat also the pearl' },
  J35: { kind: 'poem', src: 'J 35', t: 'and by means of the heaviness of their food\nI fell into a deep sleep.' },

  // ── 4. The Letter ──
  // the script's capital "A proclamation" is the source's "and a proclamation"
  J37: { kind: 'poem', src: 'J 37', t: 'a proclamation was published in our kingdom,\nthat all should meet at our doors.' },
  J39: { kind: 'poem', src: 'J 39', t: 'that I should not be left in Egypt' },
  // The script names J 49-50 (the seal). Verse 49 is all <angle-bracket> supplement (scrambled in the web copy) and
  // "[as ambassador]", so it has no showable run and is left out. Verse 50 stops before the aside "(Sarbug, Syr.)"
  J50: { kind: 'poem', src: 'J 50', t: 'because of the evil ones, even the children of the Babylonians\nand the tyrannous demons of Labyrinthus' },
  // James's verse 51 is a bracketed supplement, so the eagle is Wright's. The scan reads "the king 0 311 birds", a
  // machine slip its own header names; the checker reads it as "the king of all birds" (the clean copy agrees)
  W_eagle: { kind: 'poem', src: 'W', t: 'It flew in the likeness of an eagle,\nthe king of all birds' },
  // the source's small "it": in Wright this follows the eagle line after a semicolon
  W_alight: { kind: 'poem', src: 'W', t: 'it flew and alighted beside me,\nand became all speech.' },
  // the script's "At the voice of it" is "And I at the voice of it" in the source
  J53: { kind: 'poem', src: 'J 53', t: 'And I at the voice of it and the feeling of it\nstarted up out of sleep' },
  // the script names J 54 without quoting it. In the source "and kissed it <AND the seal brake>and read it.":
  // split around the supplement
  J54a: { kind: 'poem', src: 'J 54', t: 'and I took it up and kissed it' },
  J54b: { kind: 'poem', src: 'J 54', t: 'and read it.' },
  J43: { kind: 'poem', src: 'J 43', t: 'Rise up and awake out of sleep,\nand hearken unto the words of the letter' },
  J44: { kind: 'poem', src: 'J 44', t: 'and remember that thou art a son of kings;\nlo, thou hast come under the yoke of bondage.' },
  // stops before the aside "(Gr. puts this after 46)", so it has no full stop
  J45: { kind: 'poem', src: 'J 45', t: 'Remember the pearl for the which thou wast sent into Egypt' },
  J46: { kind: 'poem', src: 'J 46', t: 'Remember thy garment spangled with gold' },
  // starts after the <angle-bracket> supplement that opens verse 47
  J47: { kind: 'poem', src: 'J 47', t: 'Thy name is named in the book of life' },
  J55: { kind: 'poem', src: 'J 55', t: 'And it was written concerning that which was recorded in mine heart.' },
  J56: { kind: 'poem', src: 'J 56', t: 'I remembered forthwith that I was a son of kings' },

  // ── 5. The Serpent and the Pearl ──
  // The script's "I began with charms ..., and I overcame him by naming ..." has two asides inside it in the source:
  // "and I began (or came) with charms ... serpent, / and I overcame him (or put him to sleep) by naming ...".
  // Split around both into three runs
  J58: { kind: 'poem', src: 'J 58', t: 'and I began' },
  J58_59: { kind: 'poem', src: 'J 58-59', t: 'with charms against the terrible serpent,\nand I overcame him' },
  J59: { kind: 'poem', src: 'J 59', t: 'by naming the name of my Father upon him' },
  // James's verse 60 is all <angle-bracket> supplement, so the other two names are Wright's.
  // "(in power)" is Wright's own supplied words, as printed in his text, not an aside; kept as SOURCES.md checked it
  W_names: { kind: 'poem', src: 'W', t: 'and the name of our second (in power),\nand of my mother, the queen of the East' },
  J61: { kind: 'poem', src: 'J 61', t: 'And I caught away the pearl\nand turned back to bear it unto my fathers.' },

  // ── 6. The Way Home and the Robe ──
  J62: { kind: 'poem', src: 'J 62', t: 'I stripped off the filthy garment and left it in their land' },
  // the script's capital "And directed" is the source's "and directed"
  J63: { kind: 'poem', src: 'J 63', t: 'and directed my way forthwith\nto the light of my fatherland in the East.' },
  // The script's "On the way I found my letter ..., and it ... guided me with the light": the source's two verses whole,
  // as two ids (no ellipsis). "On the way" is "And on the way" in the source
  J64: { kind: 'poem', src: 'J 64', t: 'And on the way I found my letter that had awakened me' },
  J65: { kind: 'poem', src: 'J 65', t: 'and it, like as it had taken a voice and raised me when I slept,\nso also guided me with the light that came from it.' },
  // starts after "I passed by Labyrinthus (Sarbug), and "
  J69: { kind: 'poem', src: 'J 69', t: 'I left Babylon upon my left hand' },
  // the script names J 70-71; verse 70 stops before the aside "(Mesene; Maishan) the great,"
  J70: { kind: 'poem', src: 'J 70', t: 'and I came unto Meson' },
  J71: { kind: 'poem', src: 'J 71', t: 'that lieth on the shore of the sea' },
  // stops before "in the palace ot my Father" (the web copy's slip "ot" is never reached)
  J75: { kind: 'poem', src: 'J 75', t: 'I remembered not the brightness of it;\nfor I was yet a child and very young when I had left it' },
  // starts after "but suddenly, [when] "
  J76: { kind: 'poem', src: 'J 76', t: 'I saw the garment made like unto me\nas it had been in a mirror.' },
  // the script's capital "We were" is the source's "that we were": the small "we" kept
  J78: { kind: 'poem', src: 'J 78', t: 'we were divided asunder, being of one;\nand again were one in one shape.' },
  J80: { kind: 'poem', src: 'J 80', t: 'they were two, yet one shape was upon both' },
  // the script's "The likeness" is "And the likeness" in the source
  J86: { kind: 'poem', src: 'J 86', t: 'And the likeness of the King of kings was all in all of it.' },
  // the script's "Throughout it motions ..." is "And again I saw that throughout it motions ..."; one sentence across
  // verses 88 and 89
  J88_89: { kind: 'poem', src: 'J 88-89', t: 'And again I saw that throughout it motions of knowledge were being sent forth,\nand it was ready to utter speech.' },
  J91: { kind: 'poem', src: 'J 91', t: 'I am of him that is more valiant than all men,\nfor whose sake I was reared up with the Father himself.' },
  // the script's "My stature grew" is "that my stature grew" in Wright; taken from his clause's own start
  W_grew: { kind: 'poem', src: 'W', t: 'I perceived myself,\nthat my stature grew according to his labours.' },
  // the script's "Me also" is the source's "and me also"
  J95: { kind: 'poem', src: 'J 95', t: 'and me also did yearning arouse\nto start forth and meet it and receive it.' },
  // the script's "In my royal robe" is the source's "and in my royal robe"
  J97: { kind: 'poem', src: 'J 97', t: 'and in my royal robe excelling in beauty\nI arrayed myself wholly.' },

  // ── 7. The Gate ──
  // the script's "When I had" is "And when I had" in the source; stops before the aside "(sahltation)" in "the place
  // of peace (sahltation) and homage", so "and homage" is not shown
  J98: { kind: 'poem', src: 'J 98', t: 'And when I had put it on,\nI was lifted up unto the place of peace' },
  J99: { kind: 'poem', src: 'J 99', t: 'I bowed my head and worshipped the brightness of the Father\nwhich had sent it unto me.' },
  J100: { kind: 'poem', src: 'J 100', t: 'for I had performed his commandments,\nand he likewise that which he had promised' },
  // the script's capital "He rejoiced" is the source's "and he rejoiced"
  J102: { kind: 'poem', src: 'J 102', t: 'and he rejoiced over me\nand received me with him into his palace' },
  // stops before "vvith sweet voices": the web copy's slip "vvith" cannot be shown letter for letter, and is not
  // mended here. Check a scan of James 1924 before adding "with sweet voices" back
  J103: { kind: 'poem', src: 'J 103', t: 'and all his servants do praise him' },
  J105: { kind: 'poem', src: 'J 105', t: 'that with my gifts and my pearl\nwe may appear together before the king.' },
};

// The ids each chapter uses, in the order SCRIPT.md uses them.
export const CHAPTER_LINES = {
  1: ['J1_2', 'J4_5', 'J9', 'J10', 'J12', 'W_sea', 'J14', 'J15'],
  2: ['J16_17', 'J18', 'J20'],
  3: ['J21_22', 'J23', 'J24_25', 'J28', 'J29', 'J31', 'J32', 'J33', 'J34', 'J35'],
  4: ['J37', 'J39', 'W_eagle', 'J50', 'W_alight', 'J53', 'J54a', 'J54b', 'J43', 'J44', 'J45', 'J46', 'J47', 'J55', 'J56'],
  5: ['J58', 'J58_59', 'J59', 'W_names', 'J61'],
  6: ['J62', 'J63', 'J64', 'J65', 'J69', 'J70', 'J71', 'J75', 'J76', 'J78', 'J80', 'J86', 'J88_89', 'J91', 'W_grew',
    'J95', 'J97'],
  7: ['J98', 'J99', 'J100', 'J102', 'J103', 'J105'],
};

export const OWN = {
  // (M0 test yard only: plumbing lines, not the game's words)
  yardHello: { kind: 'own', t: 'Test yard. Walk, run, look round; act on the dark box.' },
  yardBox: { kind: 'own', t: 'The box answered. (An own line: this style is ours, not the poem’s.)' },
  title: { kind: 'own', t: 'The Pearl' },
  // the bottles' words: the old saying of the temple at Delphi, not a line of the poem
  knowYourself: { kind: 'own', t: 'know yourself' },
  // the heart-line's labels (the poem has "son of kings" too, but here it is ours)
  sonOfKings: { kind: 'own', t: 'son of kings' },
  servant: { kind: 'own', t: 'servant' },
  endCard: { kind: 'own', t: 'The Hymn of the Pearl, from the Acts of Thomas. English: M. R. James (1924) and William Wright (1871).' },
};

// The words shown on the act button.
export const ACT_WORDS = ['speak', 'take', 'carry', 'put on', 'take off', 'share', 'seal', 'hold', 'drink', 'bow', 'read', 'jump'];
