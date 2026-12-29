import type { NextConfig } from "next";

// Old /garden/<slug> pages now live as hash deep-links in the static
// garden experience (public/garden). The list is explicit so that
// /garden/assets, /garden/css and /garden/js still resolve as files.
const GARDEN_SLUGS = [
  "life-on-the-road",
  "pieces-of-eden",
  "games",
  "blend",
  "blocks",
  "bus",
  "digisol",
  "capoeira",
  "films",
  "photography",
  "surfing",
  "miks",
].join("|");

// Short vanity URLs that go straight to the project itself, e.g.
// miguelfguedes.pt/serenity.
//
// Every one points at the project's own live host rather than a copy
// kept here. A copy is a copy: /miks used to be vendored into this repo
// and silently went stale the moment the real site moved on. Redirecting
// means each project has exactly one source of truth and updates the
// instant it is deployed, at the cost of the address bar changing.
const VANITY_PROJECTS: Record<string, string> = {
  serenity: "https://miguelmalungo.github.io/kept/",
  miks: "https://miguelmalungo.github.io/miks/",
};

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/projects", destination: "/garden", permanent: true },
      {
        source: `/garden/:slug(${GARDEN_SLUGS})`,
        destination: "/garden#:slug",
        permanent: true,
      },
      // The NFT museum was folded into Games & Virtual Worlds.
      { source: "/garden/nfts-ai", destination: "/garden#games", permanent: true },
      // Angels & Demons, the phone game (a test version). Copied in from its own
      // project by its tools/publish.mjs (public/angels_n_demons). It keeps itself
      // on the phone and installs to the home screen, and for both its page has to
      // lie inside its own folder: so the short address is sent on to the page
      // itself instead of being rewritten like the browser games below.
      {
        source: "/angels_n_demons",
        destination: "/angels_n_demons/index.html",
        permanent: false,
      },
      ...Object.entries(VANITY_PROJECTS).map(([vanity, url]) => ({
        source: `/${vanity}`,
        destination: url,
        permanent: false,
      })),
    ];
  },
  async rewrites() {
    return [
      { source: "/garden", destination: "/garden/index.html" },
      { source: "/cv", destination: "/cv/index.html" },
      // The book is built from blocks-book/ into public/blocks at deploy
      // time, so this serves it from our own domain rather than bouncing
      // to another host — and there is still only one copy of the source.
      { source: "/blocks", destination: "/blocks/index.html" },
      // The Fourth Way, the browser game. Copied in from its own project by
      // its publish.sh (it lives outside any repo, so there is no live host
      // to redirect to); the page pins <base href="/the4thway/">.
      { source: "/the4thway", destination: "/the4thway/index.html" },
      // Shadow to Gold, the second browser game, published the same way by its
      // own publish.sh (public/shadow2gold, base href pinned in the page).
      { source: "/shadow2gold", destination: "/shadow2gold/index.html" },
      // The Wild Pendulum, the third browser game, published the same way by its
      // own publish.sh (public/thewildpendulum, base href pinned in the page).
      { source: "/thewildpendulum", destination: "/thewildpendulum/index.html" },
      // The Pearl, the fourth browser game, published the same way by its own
      // publish.sh with NAME=the_pearl (public/the_pearl, base href pinned in the page).
      { source: "/the_pearl", destination: "/the_pearl/index.html" },
      // Reefbreak, the surf and windsurf game: the release build of its own
      // project, copied in by publish-reefbreak.sh (public/reefbreak, base href
      // pinned in the page).
      { source: "/reefbreak", destination: "/reefbreak/index.html" },
      // Soul Spiral Studio, the studio's own page, published the same way by
      // its publish.sh (public/soulspiralstudio, base href pinned in the page).
      { source: "/soulspiralstudio", destination: "/soulspiralstudio/index.html" },
      // Its second page, "Other projects" (the museum and the art game).
      {
        source: "/soulspiralstudio/other-projects",
        destination: "/soulspiralstudio/other-projects.html",
      },
    ];
  },
  async headers() {
    return [
      // Angels & Demons is a test version and not announced yet: every file of
      // it asks search engines to leave it out. Take this out when it is released.
      {
        source: "/angels_n_demons/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      // belt-and-braces: keep the unlisted CV out of search indexes
      {
        source: "/cv/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/cv",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
