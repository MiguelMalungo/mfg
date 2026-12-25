import { stonePixels } from './stone-map.js';
import { barkMaps } from './bark-map.js';

postMessage('here'); // (all its scripts have come down: maps.js)

/* Works out one of the large pictures beside the page, and hands its pixels over (see maps.js). */
onmessage = ({ data: what }) => {
  if (what === 'stone') {
    const pixels = stonePixels();
    postMessage(pixels, [pixels.buffer]);
  } else {
    const maps = barkMaps();
    postMessage(maps, [maps.bark.buffer, maps.glow.buffer]);
  }
};
