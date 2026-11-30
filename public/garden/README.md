# The Garden — standalone experience

An interactive, self-contained version of the digital garden from
miguelfguedes.pt. Cream paper, ink, lime. A three.js spore field drifts
behind everything; GSAP drives the loader, the hero, the filters, the
note overlay and every micro-interaction.

## Run it

It's a fully static site — no build step, no install.

```
npx serve .
```

…or drop the folder on Netlify / Vercel / GitHub Pages / any static host.
Opening `index.html` directly in a browser also works (dependencies load
from CDN, fonts from Google Fonts — it needs an internet connection).

## Structure

```
index.html        markup: loader, hero, marquee, manifesto, field, overlay
css/style.css     all styling (CSS variables at the top)
js/data.js        the 12 notes, baked from the main site's markdown
js/scene.js       three.js spore field (ES module)
js/app.js         GSAP interactions, filters, overlay, gallery drag
assets/           optimized webp images and mp4 clips (bus archive,
                  the digisol.pt screenshot, the Eden plots)
```

## Updating content

Edit `js/data.js`. Each note has `slug`, `title`, `stage`
(seedling / budding / evergreen), `topics`, `desc`, dates, optional
`order` (its place in the field, see below), optional `href` with
`hrefLabel` (external link button), optional `links` (more buttons
beside it: `[{ href, label }]`), optional `media` (hover peek images),
optional `gallery` (drag strip), and `body` (HTML; use
`<a class="wl" data-note="slug">` for internal wiki-links — backlinks
are computed automatically).

The field shows the notes that have an `order` first (1, 2, 3 …), then
the rest grouped by stage (evergreen, budding, seedling) in the order
they are written in the file. The previous / next arrows of an open
note follow the same order. Don't rename a `slug`: deep links and the
`/garden/<slug>` redirects in `next.config.ts` depend on it.

## Notes

- Respects `prefers-reduced-motion` (static scene, no animations).
- Deep links work: `#bus`, `#digisol`, etc. open the note directly.
- Keyboard: `Esc` closes a note, `←`/`→` move between notes.
