import * as THREE from 'three';
import { fetchFile } from './files.js';

/*
 * Photographs, unpacked beside the page. three.js leaves the unpacking to the moment a picture is first drawn, and
 * there the page stands still for it: some 40 ms for 2048 by 2048 points on a computer, four times that on a phone.
 * Here the browser does it on another thread, before the texture is called ready. Unpacked, a picture is thirty
 * times its file, so as soon as the graphics card has it that copy is let go, and the file itself, still packed,
 * takes its place: three.js sends it up again if a phone takes the graphics away and gives them back.
 * Used like THREE.TextureLoader.
 *
 * Where the browser cannot turn a picture over while unpacking it, it is the old way. That is tried out, once, on a
 * picture of two points: the names browsers give themselves do not tell it (inside another app on an iPhone there is
 * neither "Safari" nor "Version" in it). Of those that do say, Apple's before 17 and Firefox before 98 are left alone,
 * as in three's own GLTFLoader.
 */
const HOW = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
const RED_OVER_BLUE = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAACCAIAAAAW4yFwAAAADUlEQVR4nGP4zwAC/wEIAAH/2ZC7NQAAAABJRU5ErkJggg==';
const beside = (async () => {
  const ua = navigator.userAgent, old = (r, since) => +(ua.match(r)?.[1] ?? since) < since;
  if (typeof createImageBitmap === 'undefined' || old(/(?:iPhone|iPad|iPod).* OS (\d+)_/, 17) || old(/Version\/(\d+)[\d.]* (?:Mobile\/\w+ )?Safari/, 17) || old(/Firefox\/(\d+)/, 98)) return false;
  try {
    const small = new Blob([Uint8Array.from(atob(RED_OVER_BLUE), (c) => c.charCodeAt(0))], { type: 'image/png' });
    const pixels = await createImageBitmap(small, HOW);
    const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    c.drawImage(pixels, 0, 0);
    pixels.close();
    return c.getImageData(0, 0, 1, 1).data[2] > 128; // (blue on top: turned over)
  } catch {
    return false;
  }
})();

export class PictureLoader extends THREE.TextureLoader {
  load(url, onLoad, onProgress, onError) {
    const t = new THREE.Texture();
    const unpacked = (packed) =>
      new Promise((done, failed) => {
        const image = new Image();
        image.onload = () => done(image);
        image.onerror = () => failed(new Error('not a picture: ' + url));
        image.src = URL.createObjectURL(packed);
      });
    (async () => {
      const packed = await fetchFile(url);
      if (await beside) {
        const pixels = await createImageBitmap(packed, HOW);
        t.image = pixels;
        t.flipY = false; // (it is turned over already)
        t.onUpdate = () => {
          t.onUpdate = null;
          const again = new Image();
          again.src = URL.createObjectURL(packed);
          t.image = again;
          t.flipY = true;
          pixels.close();
        };
      } else t.image = await unpacked(packed);
      t.needsUpdate = true;
      onLoad?.(t);
    })().catch((e) => (onError ? onError(e) : console.error(e)));
    return t;
  }
}
