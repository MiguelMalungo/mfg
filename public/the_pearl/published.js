// Written by publish.sh; not part of web/. The website lists no folders, and the game reads folder listings to
// find its places, cast and scene files. Each folder of this copy holds files.html, the listing the dev server
// would give; a fetch of a folder is answered from it.
(() => {
  const real = window.fetch.bind(window);
  const home = new URL(document.baseURI).pathname;
  window.fetch = async (input, init) => {
    try {
      const href = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
      const u = new URL(href, document.baseURI);
      if (u.origin === location.origin && u.pathname.endsWith('/') && u.pathname !== home) {
        const r = await real(u.pathname + 'files.html');
        if (r.ok) {
          return new Response(await r.text(), { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }
      }
    } catch {
      /* fall through to the plain fetch */
    }
    return real(input, init);
  };
})();
