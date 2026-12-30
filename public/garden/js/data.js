/* ════════════════════════════════════════════════════════
   THE GARDEN — content
   Baked from content/garden/*.md (main site). Wiki-links
   become <a class="wl" data-note="slug">; external links
   keep target=_blank. Media paths are relative (assets/).
   ════════════════════════════════════════════════════════ */

window.GARDEN = {
  stages: {
    seedling: { label: "Seedling", hint: "just planted" },
    budding: { label: "Budding", hint: "growing now" },
    evergreen: { label: "Evergreen", hint: "mature, alive" },
  },

  glyphs: {
    seedling:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 21v-8"/><path d="M12 13c0-4-2.5-6-6-6 0 4 2.5 6 6 6Z"/></svg>',
    budding:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 21V10"/><circle cx="12" cy="6.5" r="3"/><path d="M12 15c-3 0-5-1.5-5.5-4 3.2 0 5 1.4 5.5 4Z"/></svg>',
    evergreen:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-3"/><path d="M6 18h12L13.5 9.8h2L12 3 8.5 9.8h2L6 18Z"/></svg>',
  },

  // The field shows the notes that have an `order` first (1, 2, 3 …), then
  // the rest by stage — evergreen, budding, seedling — in the order they are
  // written here. The previous / next arrows of an open note follow the same
  // order. The notes below are kept in that order, so the file reads like
  // the page.
  notes: [
    {
      slug: "pieces-of-eden",
      cover: "/garden/assets/cover-pieces-of-eden.webp",
      title: "Pieces of Eden",
      stage: "budding",
      topics: ["Land", "Life"],
      desc: "Land to build on — wood houses, off grid, surrounded by nature. Three of the four are done deals.",
      planted: "2026",
      tended: "2026",
      order: 1,
      media: ["/garden/assets/eden-coast-cabin.webp", "/garden/assets/eden-dome.webp"],
      body: `
        <p>I'm looking for land. Pieces of it, in different places, for a way of living that mostly takes care of itself: wood houses, off grid, solar for the electricity, biological systems for the waste, filters for the water. Nothing exotic — just the old arrangement where the house doesn't need a pipeline to stay alive.</p>
        <p>Four plots now. <strong>Three are done deals.</strong> One still to go.</p>
        <h2>One — the coast, near Porto</h2>
        <p>Close enough to town to be practical, and then you walk in, the reeds close up behind you, and you'd swear you were an hour from anywhere. That contradiction is most of why I wanted it.</p>
        <figure>
          <img src="/garden/assets/eden-coast-cabin.webp" alt="A dark timber cabin raised on stilts, with a deck and steps down to cut grass, backed by tall reeds" loading="lazy" />
          <figcaption>The cabin, standing. I already own it — flat, in pieces, waiting. This is AI's version of it in place, with the grass thoughtfully already cut.</figcaption>
        </figure>
        <figure>
          <img src="/garden/assets/eden-coast-land.webp" alt="The same ground before any work: waist-high green grass and reeds under a pale sky" loading="lazy" />
          <figcaption>And the ground as it actually is. Reeds, and then more reeds.</figcaption>
        </figure>
        <figure>
          <img src="/garden/assets/eden-coast-plot.webp" alt="Satellite view of the plot with three drawn outlines marking the boundary, the clearing and the cabin footprint" loading="lazy" />
          <figcaption>Blue is the plot. Red is what gets cleared. Yellow is where the cabin lands.</figcaption>
        </figure>
        <figure>
          <img src="/garden/assets/eden-coast-map.webp" alt="Map showing the plot sitting at the edge of a coastal town, a short walk from the beach" loading="lazy" />
          <figcaption>And where all of that sits — the sand is a walk away, not a drive.</figcaption>
        </figure>
        <h2>Two — behind the pines</h2>
        <p>Protected area: miles and miles of pine, and a path out to a beach that stands empty for miles in both directions, with a line of waves in front of it that breaks so evenly it looks like a wave pool. Almost unfair. It asks to be a surf camp, and a few other sustainable things besides.</p>
        <p>The walk in through the dunes, and what's waiting at the end of it:</p>
        <div class="vids">
          <video class="vid" src="/garden/assets/eden-dunes.mp4" poster="/garden/assets/eden-dunes-poster.webp" muted loop playsinline preload="none"></video>
          <video class="vid" src="/garden/assets/eden-beach.mp4" poster="/garden/assets/eden-beach-poster.webp" muted loop playsinline preload="none"></video>
        </div>
        <h3>A dome-building workshop, this spring</h3>
        <p>The first structure going up there is a dome — and it's going up as a workshop. A few days of actually building one: cutting, jointing, raising it, sleeping next to it. Not a demonstration you watch from a chair.</p>
        <figure>
          <img src="/garden/assets/eden-dome.webp" alt="A timber geodesic dome standing in a mown clearing at the edge of a eucalyptus wood" loading="lazy" />
          <figcaption>The kind of thing we'll raise, and the kind of clearing we'll raise it in.</figcaption>
        </figure>
        <p>Places are few, because a dome only needs so many hands. If you want one, <a class="ext" href="/contact">get in touch</a> and tell me a little about yourself.</p>
        <h2>Three — O Caminho, at Praia do Marreco</h2>
        <p>Four thousand square metres at Lavra, in Matosinhos, with electricity already on it and a well for the water. The sea is on one side. On the other, a few steps away, runs the Caminho Português da Costa — the coastal route to Santiago, and the fastest-growing one: 89,509 pilgrims finished it in 2025, against 22,291 in 2019. Most of them start in Porto and walk this exact stretch of boardwalk north.</p>
        <div class="vids">
          <video class="vid" src="/garden/assets/caminho-boardwalk.mp4" poster="/garden/assets/caminho-boardwalk-poster.webp" muted loop playsinline preload="none"></video>
        </div>
        <figure>
          <img src="/garden/assets/caminho-pilgrim.webp" alt="A pilgrim with a backpack walking the coastal path past the plot on a clear day" loading="lazy" />
          <figcaption>One going past. That's the whole premise.</figcaption>
        </figure>
        <figure>
          <img src="/garden/assets/caminho-track.webp" alt="The plot's grass track running up towards the raised boardwalk of the coastal Camino" loading="lazy" />
          <figcaption>The land, and the Caminho running along the top of it.</figcaption>
        </figure>
        <figure>
          <img src="/garden/assets/caminho-plot.webp" alt="The wide grassy plot with the village rooftops beyond it" loading="lazy" />
          <figcaption>Four thousand square metres of it.</figcaption>
        </figure>
        <figure>
          <img src="/garden/assets/caminho-sea.webp" alt="Looking through the grass and fence posts to rocks and open ocean" loading="lazy" />
          <figcaption>And what's on the other side.</figcaption>
        </figure>
        <p>Two things will live here. <strong>O Caminho</strong> is the glamping and rest stop — somewhere to sleep, wash, eat and carry on walking. <strong>O Caminho Vivo</strong> is the part I care about most: a cultural association, in formation, that turns a rest stop into a meeting place.</p>
        <figure>
          <img src="/garden/assets/caminho-glamping.webp" alt="A render of the finished camp: rows of bell tents, a timber reception shelter and a sign reading Campamento de Glamping para Peregrinos" loading="lazy" />
          <figcaption>O Caminho as the AI pictures it — and it got so carried away it pitched tents on the far side of the wall, on land that isn't mine.</figcaption>
        </figure>
        <h3>O Caminho Vivo — three afternoons, 2027</h3>
        <p>Pilgrims cross Matosinhos every day and almost never meet the place they're walking through. The locals meet them as people passing. So: three free afternoons in 2027, in the last weeks of June, August and October. A pilgrim group walking the coast shows something of its own — a song, a dance, a craft, a dish — and a local rancho folclórico answers with the local version. Everyone learns a step or a chorus, and it ends with a shared tasting. Alongside it, local painters, photographers and ceramicists show work on site, rotating through the season.</p>
        <p>Entry is free. 2027 is a pilot: three events to find out whether the format holds, and to learn enough to repeat it.</p>
        <p>If you're a local artist who'd like to show, a rancho, or a walking group who'd want an afternoon of this on the way north — <a class="ext" href="/contact">get in touch</a>.</p>
        <h2>Four — the one with the river</h2>
        <p>Fourteen thousand square metres, in the Porto area. That's as precise as I'll be until it's signed — but the location is the part that doesn't quite add up. Land like this is normally two hours inland. This one sits inside the orbit of a city with an international airport, a coastline, and a steady year-round stream of people already walking through for the Camino. You can be properly in the trees without having gone anywhere.</p>
        <figure class="fig--narrow">
          <img src="/garden/assets/river-plot.webp" alt="Satellite view with the plot outlined in blue among neighbouring parcels, parts of the image scribbled out in red" loading="lazy" />
          <figcaption>Blue is the plot. Red is me keeping my mouth shut.</figcaption>
        </figure>
        <div class="vids">
          <video class="vid" src="/garden/assets/river-walk.mp4" poster="/garden/assets/river-walk-poster.webp" muted loop playsinline preload="none"></video>
        </div>
        <p>A river runs the whole of one side. Not a winter stream — a river, and a boundary, which is the kind of edge that tends to stay an edge. It also means water, shade, cooler air in August, and the particular quiet that only moving water makes.</p>
        <p>The other side is forest, and it belongs to the plot rather than merely facing it. Someone has been looking after it for years: worked and well kept, not scrub. Standing trees, shade, and a screen thick enough that whatever goes up in the middle won't be seen from outside it.</p>
        <p>The size is what changes the arithmetic. The other three plots each do one thing well. Fourteen thousand metres could hold several at once — cabins, a workshop, something growing, and still leave the forest as forest. Which is also precisely why it's the hardest of the four to carry alone, and I'd rather say that plainly than dress it up.</p>
        <p>So: I'm open to partnership on this one. If not capital, then a pair of hands with a trade, or someone who'd run the thing that happens on it afterwards. If you've read this far and some part of it sounds like yours, <a class="ext" href="/contact">tell me what you'd bring</a> and I'll tell you the rest, location included.</p>
        <h2>Where it stands</h2>
        <p>I've found the right partner for it, which is usually the hardest part and this time was the easy one. My head is boiling with ideas — camps, workshops, small builds, things to grow — and the discipline is going to be doing one at a time. Three plots is already enough to be getting on with: the cabin goes up first, then the dome, then the rest when the rest is ready.</p>
        <p>It follows the same thread as <a class="wl" data-note="life-on-the-road">the truck</a> and <a class="wl" data-note="bus">the bus</a> — small, well-made, self-sufficient — except this one stays put. And with the second plot, <a class="wl" data-note="surfing">surfing</a> stops being a drive and starts being a walk.</p>
        <p>Three down. This page grows as the plots do.</p>`,
    },
    {
      slug: "games",
      aliases: ["nfts-ai"],
      cover: "/garden/assets/cover-nfts-ai.webp",
      title: "Games & Virtual Worlds",
      stage: "budding",
      topics: ["Games", "Art", "AI"],
      desc: "Soul Spiral Studio: seven games for the browser, from dreams and soul alchemy to one good wave. Plus the museum that came first.",
      planted: "2024",
      tended: "2026",
      order: 2,
      href: "/soulspiralstudio",
      hrefLabel: "Visit Soul Spiral Studio",
      media: ["/garden/assets/games-peek-reefbreak.webp", "/garden/assets/games-peek-angels-demons.webp", "/garden/assets/games-peek-labirinto.webp", "/garden/assets/games-peek-1.webp", "/garden/assets/games-peek-2.webp"],
      body: `
        <p>Worlds you move through rather than scroll past — that's the thread here. I built a museum like that, and learned some game development on a course along the way. Then, like a lot of my projects, it went on the shelf. Not abandoned. Shelved. Everything has its timing, and some ideas are seeds that need their own season. The funny part is that the season nearly always comes.</p>
        <p>This one came, and it has a name now: Soul Spiral Studio.</p>
        <h2>Soul Spiral Studio</h2>
        <p>The studio I make games under. It began with first-person games about the first person: games about being one person, each handing you a light and a dark place to carry it through. Then came a prince, a wave, a hunt in the dark and a maze. Seven so far: six playable now, in the browser, and one coming soon.</p>
        <figure>
          <a class="fig__link" href="/soulspiralstudio" target="_blank" rel="noopener"><img src="/soulspiralstudio/assets/img/share.jpg" width="1200" height="630" alt="The Soul Spiral Studio website. Its headline reads: Seven games, one road. The games stand as small models along a painted road that winds into a spiral." loading="lazy" /></a>
          <figcaption>The studio has its own site, where each game has its trailer and its way in. <a class="ext" href="/soulspiralstudio" target="_blank" rel="noopener">Visit Soul Spiral Studio ↗&#xFE0E;</a></figcaption>
        </figure>
        <p>With the latest AI it's become wildly easier to make a game, and the season for these came. They're made for the browser first, so anyone can step inside with a click: the worlds are modelled in Blender and drawn with three.js. For bigger worlds there's still Unreal Engine. Real-time world generation is moving so fast that our weirdest dream visions are becoming things you can build, and play.</p>
        <p>The first four are about the same thing: recreating your own dreams and inner life, playing them, and learning about yourself on the way. In each of them the thing in your hand is a light, not a weapon, and what you do with it is look. And there's nothing to fail: hurry, and you lose time and distance, nothing else.</p>
        <p>The three new ones are less gentle. A wave can throw you, a demon can reach you, the Queen's guards can catch you. Still no weapons, though: the only thing you ever shoot is a picture. And all seven follow a source I studied first — an old poem, a breaking wave, the old books of angels and demons, Alice, Bentov, Gurdjieff, Jung.</p>
        <h3>The Pearl</h3>
        <p>The one to start with, after an old poem, the Hymn of the Pearl. A king's son goes down into Egypt for one pearl. He eats their food, and forgets who he is. Then a letter comes.</p>
        <p>It's the first of the games where you see who you are. You guide the prince through paintings in ink and wash, from his father's palace down to the sea, where a serpent lies around the pearl. On the dark roads the sleepers come after him and take his strength; he runs, jumps, and drinks from bottles that say &ldquo;know yourself&rdquo;. Nobody fights, nobody dies, and the serpent is put to sleep with three names. Seven chapters, following the poem.</p>
        <div class="vids">
          <a class="play-card" href="/the_pearl" target="_blank" rel="noopener">
            <video class="play-card__bg" src="/garden/assets/games-pearl.mp4" poster="/garden/assets/games-pearl-poster.webp" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
            <span class="play-card__studio"><img src="/garden/assets/soul-spiral-logo-light.svg" alt="" />Soul Spiral Studio</span>
            <span class="play-card__title">The Pearl</span>
            <span class="play-card__btn">Play the game ↗&#xFE0E;</span>
            <span class="play-card__note">In the browser · on a computer or a phone</span>
          </a>
        </div>
        <h3>Reefbreak</h3>
        <p>The newest, and the only one with no book behind it, just the sea. It comes from <a class="wl" data-note="surfing">surfing</a>: a practice in patience, and being humbled, often.</p>
        <p>Surf, and the whole ride is one wave: drop in, carve its face, and hold on inside the tube. Windsurf, and the wind carries you from wave to wave, four metres into the air. Every wave, cloud and splash is computed while you ride. Nothing in it was filmed, painted or recorded.</p>
        <div class="vids">
          <a class="play-card" href="/reefbreak" target="_blank" rel="noopener">
            <video class="play-card__bg" src="/garden/assets/games-reefbreak.mp4" poster="/garden/assets/games-reefbreak-poster.webp" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
            <span class="play-card__studio"><img src="/garden/assets/soul-spiral-logo-light.svg" alt="" />Soul Spiral Studio</span>
            <span class="play-card__title">Reefbreak</span>
            <span class="play-card__btn">Play the game ↗&#xFE0E;</span>
            <span class="play-card__note">In the browser · on a computer or a phone</span>
          </a>
        </div>
        <h3>Angels &amp; Demons</h3>
        <p>After the old books of angels and demons, where every demon has an angel set above it. It's made for the phone, because the phone is the game: held up in the dark, it's your eye, your torch and your camera.</p>
        <p>Ten demons wait in ten dark places. While your light is on one, it stands still. In the dark, it moves. Take a clear picture of it and it is bound. Between them are ten angels, too bright to look at for long. You never fight an angel. You ask it three questions.</p>
        <div class="vids">
          <a class="play-card" href="/angels_n_demons" target="_blank" rel="noopener">
            <video class="play-card__bg" src="/garden/assets/games-angels-demons.mp4" poster="/garden/assets/games-angels-demons-poster.webp" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
            <span class="play-card__studio"><img src="/garden/assets/soul-spiral-logo-light.svg" alt="" />Soul Spiral Studio</span>
            <span class="play-card__title">Angels &amp; Demons</span>
            <span class="play-card__btn">Play the game ↗&#xFE0E;</span>
            <span class="play-card__note">In the browser · on a phone, held upright</span>
          </a>
        </div>
        <h3>O Labirinto da Rainha</h3>
        <p>The Queen's Maze, made for Alice in Brewland, a café in Porto. It isn't open yet.</p>
        <p>Down the rabbit hole there is a maze. You run through the Queen's garden on your phone, with her card guards after you, and behind its doors are real treats. Open the right one, and what you win is waiting at the counter.</p>
        <div class="vids">
          <div class="play-card play-card--soon">
            <video class="play-card__bg" src="/garden/assets/games-labirinto.mp4" poster="/garden/assets/games-labirinto-poster.webp" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
            <span class="play-card__studio"><img src="/garden/assets/soul-spiral-logo-light.svg" alt="" />Soul Spiral Studio</span>
            <span class="play-card__title">O Labirinto da Rainha</span>
            <span class="play-card__btn">Coming soon</span>
            <span class="play-card__note">On a phone · for Alice in Brewland, Porto</span>
          </div>
        </div>
        <h3>The Wild Pendulum</h3>
        <p>Inspired by the ideas of Itzhak Bentov: watch a pendulum at the end of its swing, and for one instant it stops. Bentov asked where it is in that instant.</p>
        <p>The game hangs that pendulum in a teal chamber. Nine pieces on its ledges each open a world — a plain where sound draws in sand, a pond where every shard holds the whole, a watch that stops. You do two things: tune a note, and rest. Each world closes on a field note that says what is physics and what is Bentov's leap.</p>
        <div class="vids">
          <a class="play-card" href="/thewildpendulum" target="_blank" rel="noopener">
            <video class="play-card__bg" src="/garden/assets/games-wild-pendulum.mp4" poster="/garden/assets/games-wild-pendulum-poster.webp" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
            <span class="play-card__studio"><img src="/garden/assets/soul-spiral-logo-light.svg" alt="" />Soul Spiral Studio</span>
            <span class="play-card__title">The Wild Pendulum</span>
            <span class="play-card__btn">Play the game ↗&#xFE0E;</span>
            <span class="play-card__note">In the browser · best with a trackpad or mouse, and sound</span>
          </a>
        </div>
        <h3>The 4th Way</h3>
        <p>After Gurdjieff's Fourth Way: the work of observing yourself while you live, rather than leaving life to do it. <a class="ext" href="https://www.instagram.com/reel/DfDi_2aIItg/" target="_blank" rel="noopener noreferrer">The series on Instagram ↗&#xFE0E;</a></p>
        <p>It's playable now, in the browser: the plain, the forest, the tower, the lotus and the ending, each with its own song. Here is its trailer, and the way in.</p>
        <div class="vids">
          <a class="play-card play-card--trailer" href="https://www.instagram.com/reel/DfnC9JfI8V9/" target="_blank" rel="noopener noreferrer">
            <img class="play-card__bg" src="/garden/assets/games-fourth-way-trailer.webp" alt="" loading="lazy" />
            <span class="play-card__play" aria-hidden="true"></span>
            <span class="play-card__title">The trailer</span>
            <span class="play-card__btn">Watch on Instagram ↗&#xFE0E;</span>
          </a>
          <a class="play-card" href="/the4thway" target="_blank" rel="noopener">
            <video class="play-card__bg" src="/garden/assets/games-fourth-way.mp4" poster="/garden/assets/games-fourth-way-poster.webp" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
            <span class="play-card__studio"><img src="/garden/assets/soul-spiral-logo-light.svg" alt="" />Soul Spiral Studio</span>
            <span class="play-card__title">The Fourth Way</span>
            <span class="play-card__btn">Play the game ↗&#xFE0E;</span>
            <span class="play-card__note">In the browser · best with a mouse and sound</span>
          </a>
        </div>
        <p>From it, the bonus episode on the Diamond Body — three foods, four bodies; fuel, light, fire.</p>
        <div class="vids">
          <video class="vid" src="/garden/assets/games-diamond-body.mp4" poster="/garden/assets/games-diamond-body-poster.webp" muted loop playsinline preload="none"></video>
        </div>
        <figure>
          <a href="/garden/assets/games-fourth-way-map.webp" target="_blank" rel="noopener noreferrer" class="fig__zoom"><img src="/garden/assets/games-fourth-way-map.webp" alt="Infographic: The Fourth Way, Gurdjieff's alchemy of conscious evolution — the four bodies of man, the three forms of nourishment, and the three laws of transformation" loading="lazy" /></a>
          <figcaption>The philosophy behind the game: Gurdjieff's four bodies, three foods and three laws, on one page. <a class="ext" href="/garden/assets/games-fourth-way-map.webp" target="_blank" rel="noopener noreferrer">Full size ↗&#xFE0E;</a></figcaption>
        </figure>
        <h3>Shadow to Gold</h3>
        <p>The old alchemical idea that Jung read as psychology — that the darkest material in you is where the gold is. Dreams, the shadow, and soul alchemy. <a class="ext" href="https://www.instagram.com/reel/DfZT3HqIL7U/" target="_blank" rel="noopener noreferrer">The series on Instagram ↗&#xFE0E;</a></p>
        <p>In the game you wake at night in the house you've always lived in, and notice a door that was never there. Something follows you through the house, and it has your shape. You can't fight it and you can't outrun it: the only thing that works is to turn around and look. Your only light is a sealed glass vessel in your hand, and what moves inside it turns from black to white to red to gold. Each floor down is older than the one above it, the way Jung dreamed his own house, and going down is going in.</p>
        <p>All three levels are playable now, in the browser: the house, the water under it, and the fire below that. You start in the corridor, at its wall of masks. Take the black ones, one at a time, and face what each becomes. Here is the way in; the trailer is on <a class="ext" href="https://www.instagram.com/reel/DfpUWdFI_yB/" target="_blank" rel="noopener noreferrer">Instagram ↗&#xFE0E;</a></p>
        <div class="vids">
          <a class="play-card" href="/shadow2gold" target="_blank" rel="noopener">
            <video class="play-card__bg" src="/garden/assets/games-shadow-to-gold.mp4" poster="/garden/assets/games-shadow-to-gold-poster.webp" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
            <span class="play-card__studio"><img src="/garden/assets/soul-spiral-logo-light.svg" alt="" />Soul Spiral Studio</span>
            <span class="play-card__title">Shadow to Gold</span>
            <span class="play-card__btn">Play the game ↗&#xFE0E;</span>
            <span class="play-card__note">In the browser · best with a mouse and sound</span>
          </a>
        </div>
        <p>And its last episode, the alchemy itself — nigredo, albedo, rubedo.</p>
        <div class="vids">
          <video class="vid" src="/garden/assets/games-alchemy.mp4" poster="/garden/assets/games-alchemy-poster.webp" muted loop playsinline preload="none"></video>
        </div>
        <figure>
          <a href="/garden/assets/games-shadow-map.webp" target="_blank" rel="noopener noreferrer" class="fig__zoom"><img src="/garden/assets/games-shadow-map.webp" alt="Infographic: the mechanics of shadow integration — personal and archetypal shadow, three integration techniques, and the alchemical stages nigredo, albedo and rubedo" loading="lazy" /></a>
          <figcaption>The philosophy behind the game: the shadow, projection, dreams, and the alchemy that turns them to gold. <a class="ext" href="/garden/assets/games-shadow-map.webp" target="_blank" rel="noopener noreferrer">Full size ↗&#xFE0E;</a></figcaption>
        </figure>
        <h2>A museum to walk through</h2>
        <p>Before the studio, there was this. An interactive, gamified museum app for digital art and NFTs. The idea: collectors and artists should be able to walk through their own work, not scroll past it. I built it alongside <a class="wl" data-note="blend">Serenity</a> — both came out of the same period of playing with AI as a collaborator rather than as a tool. <a class="ext" href="https://influc.my.canva.site/mfg" target="_blank" rel="noopener noreferrer">Open the museum ↗&#xFE0E;</a></p>
        <p>The same instinct on a phone: a gallery you walk through in first person.</p>
        <div class="vids">
          <video class="vid vid--wide" style="--ar: 960 / 444" src="/garden/assets/games-walk.mp4" poster="/garden/assets/games-walk-poster.webp" muted loop playsinline preload="none"></video>
        </div>
        <p>If you'd like your own version — your collection, your space — <a class="ext" href="/contact">get in touch</a>.</p>
        <h2>A game in the gallery</h2>
        <p>An art game, set in a gallery. Each round a clue describes an artist — the Spaniard who co-founded Cubism and painted <em>Guernica</em>; the Russian who wrote <em>Concerning the Spiritual in Art</em> — and you play against the clock to get it right. When you do, the screen shouts <em>Right on!!!</em></p>
        <div class="vids">
          <video class="vid" style="--ar: 540 / 1124" src="/garden/assets/games-play.mp4" poster="/garden/assets/games-play-poster.webp" muted loop playsinline preload="none"></video>
        </div>
        <h2>Why games</h2>
        <p>Because I think life and reality already are one. We build the game engine in our first two years, and then we spend the rest of it playing this character — one that can feel things, through different levels. A museum you walk through and a dream you play are the same move: stepping inside worlds instead of just looking at. These games are that, played on purpose.</p>
        <p>Six up out of the ground so far, and a seventh on its way. Stay tuned.</p>`,
    },
    {
      slug: "digisol",
      cover: "/garden/assets/cover-digisol.webp",
      title: "DigiSol",
      stage: "evergreen",
      topics: ["Code", "AI"],
      desc: "My digital studio in Porto — websites, WebGL, apps and AI.",
      tended: "2026",
      order: 3,
      href: "https://www.digisol.pt",
      hrefLabel: "digisol.pt",
      body: `
        <p>DigiSol is my digital studio, in Porto. It designs and builds websites, apps and platforms where the technology serves the people using it, and every detail counts. If you need something on the web that feels considered, this is the door: <a class="ext" href="https://www.digisol.pt" target="_blank" rel="noopener noreferrer">digisol.pt ↗&#xFE0E;</a></p>
        <figure>
          <a class="fig__link" href="https://www.digisol.pt" target="_blank" rel="noopener noreferrer"><img src="/garden/assets/digisol.webp" alt="The DigiSol home page: the words Soluções digitais inovadoras beside a round yellow drawing of birds over a hillside city, ringed like a sun" loading="lazy" /></a>
          <figcaption>The front door, as it opens today. It speaks Portuguese: <em>soluções digitais inovadoras</em>, innovative digital solutions.</figcaption>
        </figure>
        <h2>What it does</h2>
        <ul>
          <li><strong>Websites &amp; WebGL</strong> — sites that tell a story, from the sober institutional page to the immersive one in 3D</li>
          <li><strong>Mobile apps</strong> — for iOS and Android, made for whoever uses them every day</li>
          <li><strong>Platforms &amp; product</strong> — marketplaces, back offices and management systems</li>
          <li><strong>Applied AI</strong> — assistants and interfaces that answer in plain language, always for a real problem</li>
        </ul>
        <p>From concept to launch, under the same roof — for brands, artists, cities, and ideas that didn't exist yet. There's also a page for artists and small businesses who just need a site made to measure, without complications.</p>
        <p>It's the companion to the more experimental things in this garden: DigiSol is craft for clients, those are craft for themselves. Some of them sit in its portfolio all the same — <a class="wl" data-note="blocks">BLOCKS</a>, <a class="wl" data-note="blend">Serenity</a> and <a class="wl" data-note="miks">MiKS</a>.</p>`,
    },
    {
      slug: "life-on-the-road",
      cover: "/garden/assets/cover-life-on-the-road.webp",
      title: "Life on the Road",
      stage: "budding",
      topics: ["Travel", "Life"],
      desc: "Converting a truck into a home on wheels — the moving project.",
      planted: "2026",
      tended: "2026",
      order: 4,
      body: `
        <p>The current chapter: I'm converting a truck into a home on wheels. Bed, kitchen, a place to work from, water and electricity that behave. The plan is to live in it for a while, move slowly, and let the road decide the rest.</p>
        <p>This isn't the first time — the <a class="wl" data-note="bus">bus</a> came before, and I lived in it. That one is done; this one is in motion.</p>
        <h2>What's in this plot</h2>
        <ul>
          <li>The truck build — sketches, decisions, the bits that broke, the bits that worked</li>
          <li>Routes and places — added as they happen</li>
          <li>What I'm learning about living small, again</li>
        </ul>
        <p>I'll update this as the build progresses. Frame and insulation first.</p>
        <h2>From the road</h2>
        <div class="tiktoks">
          <iframe class="tiktok-player" src="https://www.tiktok.com/player/v1/7647083445293763862?autoplay=0&music_info=1&description=1" allow="fullscreen" title="TikTok — @1gato100vidas"></iframe>
          <iframe class="tiktok-player" src="https://www.tiktok.com/player/v1/7649322248792198422?autoplay=0&music_info=1&description=1" allow="fullscreen" title="TikTok — @1gato100vidas"></iframe>
        </div>`,
    },
    {
      slug: "blend",
      cover: "/garden/assets/cover-blend.webp",
      title: "Serenity by KaleidoKonscious",
      shortTitle: "Serenity",
      stage: "budding",
      topics: ["Words", "AI"],
      desc: "An interactive book of poems with AI-generated art and media. A book that listens back.",
      tended: "2024",
      order: 5,
      href: "https://miguelmalungo.github.io/kept/",
      hrefLabel: "Open the book",
      body: `
        <p>An interactive book of poems with AI-generated art and media. A book that listens back.</p>
        <p>Serenity sits in the same neighbourhood as <a class="wl" data-note="blocks">BLOCKS</a> — small typographic worlds you can move through. It's the most direct piece I've made about using AI as a co-author rather than a tool.</p>
        <p>Still tending. Pages still get rewritten when I find a new one I like.</p>`,
    },
    {
      slug: "blocks",
      cover: "/garden/assets/cover-blocks.webp",
      title: "BLOCKS",
      stage: "evergreen",
      topics: ["Words", "Code"],
      desc: "An interactive poetry book — small typographic worlds you can move through.",
      tended: "2024",
      href: "/blocks",
      hrefLabel: "Open BLOCKS",
      links: [
        { href: "https://miguelmalungo.github.io/BlocksExpanded/", label: "Open BLOCKS Expanded" },
      ],
      body: `
        <p>An interactive poetry book — small typographic worlds you can move through. Each block is a fragment; the navigation is part of the poem.</p>
        <p>Made in the same season as <a class="wl" data-note="blend">Serenity</a>, with a more mechanical, code-first attitude. Type as architecture.</p>
        <p>There is also <a class="ext" href="https://miguelmalungo.github.io/BlocksExpanded/" target="_blank" rel="noopener noreferrer">BLOCKS Expanded ↗&#xFE0E;</a> — sixty-seven poems, each distilled to a single sentence and set in grains of ink that are cut, scattered and gathered into a face.</p>`,
    },
    {
      slug: "bus",
      cover: "/garden/assets/bus10.webp",
      title: "The Bus",
      stage: "evergreen",
      topics: ["Travel", "Life"],
      desc: "The first home on wheels — converted, lived in, finished.",
      tended: "2024",
      media: ["/garden/assets/bus9.webp", "/garden/assets/bus14.webp"],
      gallery: [
        "/garden/assets/bus1.webp", "/garden/assets/bus2.webp", "/garden/assets/bus3.webp",
        "/garden/assets/bus4.webp", "/garden/assets/bus5.webp", "/garden/assets/bus6.webp",
        "/garden/assets/bus7.webp", "/garden/assets/bus8.webp", "/garden/assets/bus9.webp",
        "/garden/assets/bus10.webp", "/garden/assets/bus11.webp", "/garden/assets/bus12.webp",
        "/garden/assets/bus13.webp", "/garden/assets/bus14.webp", "/garden/assets/bus15.webp",
      ],
      body: `
        <p>Before the truck there was a bus. I converted it and lived in it for a stretch. It's where the taste for this came from — the discovery that a small, well-made space is more than enough, and that the view changing is a kind of furniture.</p>
        <p>The bus is done. The next chapter is <a class="wl" data-note="life-on-the-road">the truck</a>.</p>
        <h2>What lived here</h2>
        <ul>
          <li>The build — from empty shell to home</li>
          <li>Routes the bus took</li>
          <li>What I learned, what I'd do differently</li>
        </ul>
        <p>This page will fill in slowly as I sort the archive.</p>`,
    },
    {
      slug: "capoeira",
      cover: "/garden/assets/cover-capoeira.webp",
      title: "Capoeira",
      stage: "budding",
      topics: ["Movement", "Practice"],
      desc: "Used to be the job. Now the practice — ginga, rhythm, the long memory of the body.",
      tended: "2026",
      body: `
        <p>Used to be the job. Now it's the practice — ginga, rhythm, the long memory of the body.</p>
        <p>It's the same kind of attention I bring to <a class="wl" data-note="surfing">surfing</a>: listening, responding, not forcing. Both teach the same lesson in different weather.</p>
        <p>When I have photos of rodas worth showing, they'll land in <a class="wl" data-note="photography">photography</a>.</p>`,
    },
    {
      slug: "films",
      cover: "/garden/assets/cover-films.webp",
      title: "Films",
      stage: "budding",
      topics: ["Film"],
      desc: "Shorts I've made and I'm making. My small theater.",
      planted: "2026",
      body: `
        <p>Shorts I've made and I'm making. My small theater.</p>
        <p>The one in motion right now is Plato's Cat — an AI-assisted film, still being built. The older work lives on my YouTube channel.</p>
        <h2>From the channel</h2>
        <p><a class="ext" href="https://www.youtube.com/@dreampiecefool/videos" target="_blank" rel="noopener noreferrer">@dreampiecefool on YouTube ↗&#xFE0E;</a></p>
        <h2>In the making</h2>
        <p><strong>Plato's Cat</strong> — an AI-assisted short film. I'm building it the way you build a cave painting: slowly, with what is at hand. The most recent piece of working with AI as a co-author; updates will land here as the cuts come together.</p>
        <p>This is also where I think out loud about working with AI in moving image.</p>`,
    },
    {
      slug: "photography",
      cover: "/garden/assets/cover-photography.webp",
      title: "Photography",
      stage: "budding",
      topics: ["Photography"],
      desc: "Frames I haven't yet sorted. A gallery, slowly being tended.",
      tended: "2026",
      body: `
        <p>Frames I haven't yet sorted. A gallery is being tended — for now, this plot is the placeholder.</p>
        <p>A lot of these come from the road, so expect overlap with <a class="wl" data-note="life-on-the-road">the truck</a> and <a class="wl" data-note="bus">the bus</a>. Some are from <a class="wl" data-note="capoeira">capoeira</a> rodas. The rest are just things that caught the eye.</p>
        <p>This page will grow once I pick the first set.</p>`,
    },
    {
      slug: "surfing",
      cover: "/garden/assets/cover-surfing.webp",
      title: "Surfing",
      stage: "budding",
      topics: ["Movement", "Practice"],
      desc: "Listening to the ocean and being humbled, often. A practice in patience.",
      tended: "2026",
      body: `
        <p>Listening to the ocean and being humbled, often. A practice in patience.</p>
        <p>The same listening I bring to <a class="wl" data-note="capoeira">capoeira</a> — the body knows before the mind catches up.</p>
        <p>Living closer to water is part of why <a class="wl" data-note="life-on-the-road">the truck</a> matters: it puts the practice within walking distance of wherever I am.</p>`,
    },
    {
      slug: "miks",
      cover: "/garden/assets/cover-miks.webp",
      title: "MiKS",
      stage: "budding",
      topics: ["Music", "Art", "AI"],
      desc: "A fictional Afro House artist, built out in full — tracks, tour dates, press photos, a booking page.",
      tended: "2025",
      href: "/miks",
      hrefLabel: "Enter the site",
      body: `
        <p>MiKS is an artist who does not exist. The tracks, the tour dates, the press shots, the booking address — all of it is made, and all of it is presented straight, the way a real artist's site would present it.</p>
        <p>The interesting part was never the music on its own. It was how little it takes to make a world feel real: a consistent palette, a tour that runs in the right season, a contact page with three different email addresses. Convention does most of the work.</p>
        <p>It comes out of the same run of experiments as <a class="wl" data-note="blend">Serenity</a> and <a class="wl" data-note="blocks">BLOCKS</a> — AI as a collaborator rather than a tool — but pointed at a persona instead of a page.</p>`,
    },
  ],

  // Horizontal shelves at the foot of the garden. Each item:
  //   { title, by, note?, img? }   img → /garden/assets/<file>.webp (poster, ~2:3)
  // Items without an img show a placeholder poster.
  shelves: [
    {
      title: "<em>Some of the</em> Films of my Life",
      kind: "film",
      items: [
        { title: "2001: A Space Odyssey", by: "Stanley Kubrick · 1968", img: "/garden/assets/film-2001.webp" },
        { title: "A Clockwork Orange", by: "Stanley Kubrick · 1971", img: "/garden/assets/film-clockwork-orange.webp" },
        { title: "Mulholland Drive", by: "David Lynch · 2001", img: "/garden/assets/film-mulholland-drive.webp" },
        { title: "Lost Highway", by: "David Lynch · 1997", img: "/garden/assets/film-lost-highway.webp" },
        { title: "Pulp Fiction", by: "Quentin Tarantino · 1994", img: "/garden/assets/film-pulp-fiction.webp" },
        { title: "Stalker", by: "Andrei Tarkovsky · 1979", img: "/garden/assets/film-stalker.webp" },
        { title: "Blade Runner", by: "Ridley Scott · 1982", img: "/garden/assets/film-blade-runner.webp" },
        { title: "Eternal Sunshine of the Spotless Mind", by: "Michel Gondry · 2004", img: "/garden/assets/film-eternal-sunshine.webp" },
        { title: "Brazil", by: "Terry Gilliam · 1985", img: "/garden/assets/film-brazil.webp" },
        { title: "The Matrix", by: "The Wachowskis · 1999", img: "/garden/assets/film-matrix.webp" },
      ],
    },
    {
      title: "<em>Some of the</em> Books of my Life",
      kind: "book",
      items: [
        { title: "The Brothers Karamazov", by: "Fyodor Dostoevsky", img: "/garden/assets/book-karamazov.webp" },
        { title: "The Master and Margarita", by: "Mikhail Bulgakov", img: "/garden/assets/book-master-margarita.webp" },
        { title: "War and Peace", by: "Leo Tolstoy", img: "/garden/assets/book-war-and-peace.webp" },
        { title: "The Grapes of Wrath", by: "John Steinbeck", img: "/garden/assets/book-grapes-of-wrath.webp" },
        { title: "East of Eden", by: "John Steinbeck", img: "/garden/assets/book-east-of-eden.webp" },
        { title: "Man's Search for Meaning", by: "Viktor E. Frankl", img: "/garden/assets/book-mans-search.webp" },
        { title: "Brave New World", by: "Aldous Huxley", img: "/garden/assets/book-brave-new-world.webp" },
        { title: "1984", by: "George Orwell", img: "/garden/assets/book-1984.webp" },
        { title: "Animal Farm", by: "George Orwell", img: "/garden/assets/book-animal-farm.webp" },
        { title: "One Hundred Years of Solitude", by: "Gabriel García Márquez", img: "/garden/assets/book-solitude.webp" },
      ],
    },
    {
      title: "<em>Some of the</em> Music of my Life",
      kind: "album",
      items: [
        { title: "The Downward Spiral", by: "Nine Inch Nails · 1994", img: "/garden/assets/album-downward-spiral.webp" },
        { title: "The Velvet Underground & Nico", by: "The Velvet Underground · 1967", img: "/garden/assets/album-velvet-underground.webp" },
        { title: "Rio", by: "Duran Duran · 1982", img: "/garden/assets/album-rio.webp" },
        { title: "Rage Against the Machine", by: "Rage Against the Machine · 1992", img: "/garden/assets/album-ratm.webp" },
        { title: "Purple Rain", by: "Prince · 1984", img: "/garden/assets/album-purple-rain.webp" },
        { title: "It Takes a Nation of Millions to Hold Us Back", by: "Public Enemy · 1988", img: "/garden/assets/album-nation-of-millions.webp" },
        { title: "OK Computer", by: "Radiohead · 1997", img: "/garden/assets/album-ok-computer.webp" },
        { title: "The Rise and Fall of Ziggy Stardust", by: "David Bowie · 1972", img: "/garden/assets/album-ziggy-stardust.webp" },
        { title: "The Queen Is Dead", by: "The Smiths · 1986", img: "/garden/assets/album-queen-is-dead.webp" },
        { title: "The Dark Side of the Moon", by: "Pink Floyd · 1973", img: "/garden/assets/album-dark-side.webp" },
      ],
    },
  ],
};
