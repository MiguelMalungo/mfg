import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './textures.js';
import { applyStone } from './stone.js';

/*
 * The standing stones: menhirs of grey granite in the water, each broken in its own way, with a symbol
 * and a few words cut into both their faces (so that nobody has to walk round one to read it).
 *
 * The cut is real to the light: a V-shaped groove whose depth lies in a small map of its own, which bends
 * the surface's normal and darkens as it goes down. What lights it is the lantern in the player's hand
 * (`lampLight`, kept current by lantern.js). `light(k)` pours gold into the cut, from the top line down.
 *
 * All the stones share one shader; what differs lies in uniforms and in the map.
 */

/** The lantern's flame as the standing stones feel it: where it hangs in the world, and its light. */
export const lampLight = { at: { value: new THREE.Vector3(0, -50, 0) }, col: { value: new THREE.Color(0, 0, 0) } };

// the carved field, in the stone's own space (metres); 0 is the group's height, a hand under the water
const PANEL = { w: 1.42, h: 1.9, y: 1.95 };
const PX = 768, PY = 1024; // its map, in pixels
const GOLD = new THREE.Color(1.0, 0.6, 0.2);

/* ───────────────────────── the cut ───────────────────────── */

/** The symbols: white on nothing, 768 × 330. Strokes as thick as a chisel leaves, so they read from four metres. */
const drawSymbol = (g, kind) => {
  const cx = PX / 2, cy = 165;
  g.save();
  g.strokeStyle = g.fillStyle = '#fff';
  g.lineCap = g.lineJoin = 'round';
  g.lineWidth = 17;
  const path = (fn, fill) => {
    g.beginPath();
    fn();
    fill ? g.fill() : g.stroke();
  };
  const disc = (x, y, r) => path(() => g.arc(x, y, r, 0, 7), true);
  const ring = (x, y, r, w = 17) => {
    g.lineWidth = w;
    path(() => g.arc(x, y, r, 0, 7));
    g.lineWidth = 17;
  };
  /** Someone standing in a long robe, seen from the front: h tall, their feet at y. */
  const robed = (x, y, h) => {
    disc(x, y - h * 0.86, h * 0.125);
    path(() => {
      g.moveTo(x, y - h * 0.71);
      g.bezierCurveTo(x + h * 0.17, y - h * 0.7, x + h * 0.15, y - h * 0.4, x + h * 0.21, y);
      g.quadraticCurveTo(x, y + h * 0.05, x - h * 0.21, y);
      g.bezierCurveTo(x - h * 0.15, y - h * 0.4, x - h * 0.17, y - h * 0.7, x, y - h * 0.71);
    }, true);
  };
  const flame = (x, y, s) => {
    // the outer tongue as an outline, the core whole
    path(() => {
      g.moveTo(x + 6 * s, y - 108 * s);
      g.bezierCurveTo(x + 22 * s, y - 50 * s, x + 66 * s, y - 20 * s, x + 50 * s, y + 34 * s);
      g.bezierCurveTo(x + 36 * s, y + 74 * s, x - 36 * s, y + 74 * s, x - 50 * s, y + 34 * s);
      g.bezierCurveTo(x - 64 * s, y - 14 * s, x - 14 * s, y - 36 * s, x + 6 * s, y - 108 * s);
    });
    path(() => {
      g.moveTo(x, y - 26 * s);
      g.bezierCurveTo(x + 26 * s, y + 6 * s, x + 22 * s, y + 38 * s, x, y + 38 * s);
      g.bezierCurveTo(x - 22 * s, y + 38 * s, x - 26 * s, y + 6 * s, x, y - 26 * s);
    }, true);
  };
  /** A line from thick to thin and back, as a chisel swells it. */
  const arrow = (x, y, a, s = 1) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    path(() => {
      g.moveTo(26 * s, 0);
      g.lineTo(-20 * s, -25 * s);
      g.lineTo(-9 * s, 0);
      g.lineTo(-20 * s, 25 * s);
      g.closePath();
    }, true);
    g.restore();
  };
  switch (kind) {
    case 'hourglass': {
      // time runs through, and is still all there
      g.lineWidth = 20;
      path(() => {
        g.moveTo(cx - 92, 22), g.lineTo(cx + 92, 22);
        g.moveTo(cx - 92, 308), g.lineTo(cx + 92, 308);
      });
      g.lineWidth = 14;
      for (const s of [-1, 1])
        path(() => {
          g.moveTo(cx + s * 70, 30);
          g.bezierCurveTo(cx + s * 74, 104, cx + s * 12, 128, cx + s * 10, 165);
          g.bezierCurveTo(cx + s * 12, 202, cx + s * 74, 226, cx + s * 70, 300);
        });
      path(() => {
        g.moveTo(cx - 45, 84);
        g.quadraticCurveTo(cx, 102, cx + 45, 84);
        g.bezierCurveTo(cx + 30, 116, cx + 6, 128, cx, 156);
        g.bezierCurveTo(cx - 6, 128, cx - 30, 116, cx - 45, 84);
      }, true);
      path(() => {
        g.moveTo(cx - 54, 292);
        g.bezierCurveTo(cx - 40, 262, cx - 14, 244, cx, 224);
        g.bezierCurveTo(cx + 14, 244, cx + 40, 262, cx + 54, 292);
        g.closePath();
      }, true);
      disc(cx, 180, 5);
      disc(cx, 200, 5);
      break;
    }
    case 'observe': {
      // the eye, and in it the one who is seen: oneself
      path(() => {
        g.moveTo(cx - 290, cy + 6);
        g.bezierCurveTo(cx - 170, cy - 152, cx + 170, cy - 152, cx + 290, cy + 6);
        g.bezierCurveTo(cx + 170, cy + 142, cx - 170, cy + 142, cx - 290, cy + 6);
      });
      ring(cx, cy, 92, 14);
      robed(cx, cy + 66, 132);
      g.lineWidth = 14;
      path(() => {
        g.moveTo(cx - 236, cy - 76);
        g.bezierCurveTo(cx - 130, cy - 176, cx + 130, cy - 176, cx + 236, cy - 76);
      });
      break;
    }
    case 'sleep': {
      // a closed eye, and the flame that can light it
      const x = cx - 135;
      path(() => {
        g.moveTo(x - 165, cy + 4);
        g.bezierCurveTo(x - 90, cy + 92, x + 90, cy + 92, x + 165, cy + 4);
      });
      g.lineWidth = 13;
      for (const [k, l] of [[-2, 50], [-1, 60], [0, 62], [1, 60], [2, 50]])
        path(() => {
          const px = x + k * 58, py = cy + 72 - k * k * 8;
          g.moveTo(px + k * 3, py + 20);
          g.lineTo(px + k * 15, py + l);
        });
      path(() => {
        g.moveTo(x - 140, cy - 52);
        g.bezierCurveTo(x - 80, cy - 100, x + 80, cy - 100, x + 140, cy - 52);
      });
      flame(cx + 210, cy + 28, 1.28);
      break;
    }
    case 'attention': {
      // Ouspensky's arrow with two heads: out to what is seen, and back to the one who sees
      robed(cx - 262, cy + 128, 262);
      flame(cx + 262, cy + 34, 1.18);
      const x0 = cx - 180, x1 = cx + 168;
      path(() => {
        g.moveTo(x0, cy - 26);
        g.quadraticCurveTo(cx, cy - 104, x1 - 14, cy - 34);
      });
      arrow(x1 + 4, cy - 22, 0.42, 1.15);
      path(() => {
        g.moveTo(x1, cy + 50);
        g.quadraticCurveTo(cx, cy + 128, x0 + 14, cy + 58);
      });
      arrow(x0 - 4, cy + 46, Math.PI + 0.42, 1.15);
      break;
    }
    case 'brains': {
      // three brains in one body: head, heart, belly
      g.lineWidth = 15;
      path(() => {
        g.moveTo(cx, 8);
        g.bezierCurveTo(cx + 70, 8, cx + 70, 92, cx + 34, 104);
        g.bezierCurveTo(cx + 128, 112, cx + 126, 220, cx + 158, 322);
        g.lineTo(cx - 158, 322);
        g.bezierCurveTo(cx - 126, 220, cx - 128, 112, cx - 34, 104);
        g.bezierCurveTo(cx - 70, 92, cx - 70, 8, cx, 8);
      });
      disc(cx, 58, 24);
      disc(cx, 164, 31);
      disc(cx, 266, 37);
      for (const [y, r, n] of [[58, 24, 0], [164, 31, 1], [266, 37, 2]]) {
        g.lineWidth = 11;
        for (const s of [-1, 1]) path(() => (g.moveTo(cx + s * (r + 92 + n * 32), y), g.lineTo(cx + s * (r + 150 + n * 32), y)));
      }
      break;
    }
    case 'seven': {
      // five centres in a row, and over them the two that never sleep
      for (let k = 0; k < 5; k++) ring(cx - 272 + k * 136, 262 - 26 * Math.sin((k / 4) * Math.PI), 44, 16);
      for (const s of [-1, 1]) {
        const x = cx + s * 112, y = 90;
        disc(x, y, 34);
        g.lineWidth = 12;
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * Math.PI * 2;
          path(() => (g.moveTo(x + Math.cos(a) * 52, y + Math.sin(a) * 52), g.lineTo(x + Math.cos(a) * (k % 2 ? 68 : 82), y + Math.sin(a) * (k % 2 ? 68 : 82))));
        }
      }
      break;
    }
    case 'moving': {
      // a walker, and the wave that carries the step
      g.lineWidth = 27;
      disc(cx + 14, 36, 27);
      path(() => {
        g.moveTo(cx + 6, 82), g.lineTo(cx - 8, 158);
        g.moveTo(cx - 8, 158), g.quadraticCurveTo(cx + 42, 176, cx + 46, 238);
        g.moveTo(cx - 8, 158), g.quadraticCurveTo(cx - 22, 200, cx - 78, 232);
      });
      g.lineWidth = 18;
      path(() => {
        g.moveTo(cx + 6, 92), g.quadraticCurveTo(cx + 34, 124, cx + 74, 128);
        g.moveTo(cx + 2, 92), g.quadraticCurveTo(cx - 40, 112, cx - 54, 154);
      });
      for (const [y, a] of [[272, 20], [310, 13]]) {
        g.lineWidth = 14;
        path(() => {
          for (let x = 70; x <= PX - 70; x += 6) {
            const q = y + Math.cos(((x - cx) / 104) * Math.PI) * a;
            x === 70 ? g.moveTo(x, q) : g.lineTo(x, q);
          }
        });
      }
      break;
    }
    case 'essence': {
      // the small thing one was born as; round it, one over the other, what was put on
      disc(cx, cy, 28);
      g.lineWidth = 15;
      for (const [r, gap] of [[62, 0.35], [104, 0.55], [148, 0.8]]) {
        path(() => g.ellipse(cx, cy, r * 1.16, r, 0, gap, Math.PI - gap));
        path(() => g.ellipse(cx, cy, r * 1.16, r, 0, Math.PI + gap, Math.PI * 2 - gap));
      }
      break;
    }
    case 'rhythm': {
      // a lotus on the line of a pulse
      g.lineWidth = 14;
      for (const [a, l, w] of [[-1.12, 128, 30], [1.12, 128, 30], [-0.6, 158, 36], [0.6, 158, 36], [0, 172, 40]]) {
        g.save();
        g.translate(cx, 208);
        g.rotate(a);
        path(() => {
          g.moveTo(0, -18);
          g.bezierCurveTo(w * 1.5, -l * 0.45, w * 0.8, -l * 0.8, 0, -l - 18);
          g.bezierCurveTo(-w * 0.8, -l * 0.8, -w * 1.5, -l * 0.45, 0, -18);
        });
        g.restore();
      }
      path(() => {
        const y = 276;
        for (const [k, p] of [[60, 0], [cx - 118, 0], [cx - 78, -44], [cx - 34, 44], [cx + 6, -62], [cx + 44, 30], [cx + 70, 0], [PX - 60, 0]].entries()) (k ? g.lineTo : g.moveTo).call(g, p[0], y + p[1]);
      });
      break;
    }
    case 'octave': {
      // eight notes; after the third and the seventh the line sags, and needs a shock to go on straight
      const pts = [];
      for (let k = 0, x = 62; k < 8; k++) pts.push([x, 290 - (k / 7) * 236]), (x += 74 + (k === 2 || k === 6 ? 66 : 0));
      g.lineWidth = 14;
      path(() => {
        g.moveTo(...pts[0]);
        for (let k = 1; k < 8; k++) {
          const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
          if (k === 3 || k === 7) g.quadraticCurveTo((x0 + x1) / 2, y0 + 62, x1, y1);
          else g.lineTo(x1, y1);
        }
      });
      for (const [x, y] of pts) disc(x, y, 21);
      break;
    }
    case 'ways': {
      // three roads that begin apart, and the fourth, which is all of them at once
      for (const s of [-1, 0, 1]) {
        disc(cx + s * 178, 296, 25);
        path(() => {
          g.moveTo(cx + s * 178, 262);
          g.bezierCurveTo(cx + s * 172, 214, cx, 224, cx, 168);
        });
      }
      g.lineWidth = 25;
      path(() => (g.moveTo(cx, 180), g.lineTo(cx, 62)));
      arrow(cx, 40, -Math.PI / 2, 1.7);
      break;
    }
    case 'tree': {
      // the root tree and its hollow
      path(() => {
        g.moveTo(cx - 46, 214);
        g.bezierCurveTo(cx - 30, 160, cx - 40, 120, cx - 116, 60);
        g.moveTo(cx + 46, 214);
        g.bezierCurveTo(cx + 30, 160, cx + 40, 120, cx + 116, 60);
        g.moveTo(cx, 130);
        g.quadraticCurveTo(cx - 6, 74, cx - 34, 22);
        g.moveTo(cx, 130);
        g.quadraticCurveTo(cx + 6, 74, cx + 34, 22);
        for (const s of [-1, 1]) {
          g.moveTo(cx + s * 46, 214);
          g.bezierCurveTo(cx + s * 60, 262, cx + s * 130, 262, cx + s * 196, 300);
          g.moveTo(cx + s * 40, 226);
          g.quadraticCurveTo(cx + s * 52, 284, cx + s * 100, 318);
          g.moveTo(cx + s * 82, 88);
          g.quadraticCurveTo(cx + s * 130, 86, cx + s * 168, 104);
        }
      });
      path(() => g.ellipse(cx, 226, 17, 36, 0, 0, 7), true);
      break;
    }
  }
  g.restore();
};

/** The depth of the cut (r) and the soft shine round it (g), for one stone's symbol and words, written into `out`. */
const cutInto = (kind, lines, out) => {
  const c = document.createElement('canvas');
  c.width = PX;
  c.height = PY;
  const g = c.getContext('2d', { willReadFrequently: true });
  const symH = kind ? 330 : 0, gap = kind ? 46 : 0;
  // the words as large as the field lets them be
  const font = (px) => `600 ${px}px "Cormorant Garamond", Georgia, "Times New Roman", serif`;
  let size = 128;
  for (; size > 60; size -= 2) {
    g.font = font(size);
    if (lines.every((l) => g.measureText(l).width < PX * 0.93) && symH + gap + lines.length * size * 0.99 < PY - 12) break;
  }
  const lh = size * 0.99, top = (PY - symH - gap - lines.length * lh) / 2;
  g.save();
  g.translate(0, top);
  if (kind) drawSymbol(g, kind);
  g.restore();
  g.fillStyle = g.strokeStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  g.lineWidth = size * 0.028; // a chisel leaves no hairlines
  lines.forEach((l, i) => {
    const y = top + symH + gap + (i + 0.74) * lh;
    g.fillText(l, PX / 2, y);
    g.strokeText(l, PX / 2, y);
  });

  // how far each point lies from the edge of the cut: a V-shaped groove is that deep
  const px = g.getImageData(0, 0, PX, PY).data;
  const d = new Float32Array(PX * PY);
  for (let i = 0; i < d.length; i++) d[i] = px[i * 4 + 3] > 127 ? 1e3 : 0;
  const S2 = Math.SQRT2;
  for (let y = 1; y < PY; y++)
    for (let x = 1, i = y * PX + 1; x < PX - 1; x++, i++) if (d[i]) d[i] = Math.min(d[i], d[i - 1] + 1, d[i - PX] + 1, d[i - PX - 1] + S2, d[i - PX + 1] + S2);
  for (let y = PY - 2; y >= 0; y--)
    for (let x = PX - 2, i = y * PX + x; x > 0; x--, i--) if (d[i]) d[i] = Math.min(d[i], d[i + 1] + 1, d[i + PX] + 1, d[i + PX + 1] + S2, d[i + PX - 1] + S2);
  // the shine: the same drawing, small and blurred
  const s = document.createElement('canvas');
  const W = (s.width = PX / 8), H = (s.height = PY / 8);
  const sg = s.getContext('2d', { willReadFrequently: true });
  sg.imageSmoothingQuality = 'high';
  sg.drawImage(c, 0, 0, W, H);
  const sp = sg.getImageData(0, 0, W, H).data;
  let a = new Float32Array(W * H), b = new Float32Array(W * H);
  for (let i = 0; i < a.length; i++) a[i] = sp[i * 4 + 3] / 255;
  for (let n = 0; n < 3; n++) {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) b[y * W + x] = (a[y * W + Math.max(0, x - 2)] + a[y * W + Math.max(0, x - 1)] + a[y * W + x] + a[y * W + Math.min(W - 1, x + 1)] + a[y * W + Math.min(W - 1, x + 2)]) / 5;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) a[y * W + x] = (b[Math.max(0, y - 2) * W + x] + b[Math.max(0, y - 1) * W + x] + b[y * W + x] + b[Math.min(H - 1, y + 1) * W + x] + b[Math.min(H - 1, y + 2) * W + x]) / 5;
  }
  for (let y = 0; y < PY; y++) {
    const Y = Math.min(H - 1.001, Math.max(0, (y + 0.5) / 8 - 0.5)), j = Y | 0, fy = Y - j;
    for (let x = 0; x < PX; x++) {
      const X = Math.min(W - 1.001, Math.max(0, (x + 0.5) / 8 - 0.5)), i = X | 0, fx = X - i, k = j * W + i;
      const o = (PY - 1 - y) * PX + x, q = y * PX + x; // (the map's rows run upward)
      out[o * 2] = Math.min(1, (d[q] ? d[q] - 1 + px[q * 4 + 3] / 255 : (px[q * 4 + 3] / 255) * 0.5) / (y < top + symH + gap / 2 ? 7.5 : 4.6)) * 255;
      out[o * 2 + 1] = Math.min(1, ((a[k] * (1 - fx) + a[k + 1] * fx) * (1 - fy) + (a[k + W] * (1 - fx) + a[k + W + 1] * fx) * fy) * 1.6) * 255;
    }
  }
};

/** The map of one stone's words, still empty: the graphics card is given nothing (and reads 0, uncut) until they are cut. */
const uncut = () => {
  const t = new THREE.DataTexture(new Uint8Array(PX * PY * 2), PX, PY, THREE.RGFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  return t;
};

/** How deep the words are cut, for all the stones: 0 while the title stands over the plain (they lay under it as a smudge), 1 in the game. */
export const carved = { value: 1 };

const material = (cut, glow) => {
  const m = new THREE.MeshStandardMaterial({ color: 0x64645f, roughness: 0.93, metalness: 0 });
  m.onBeforeCompile = (sh) => {
    applyStone(sh, { scale: 0.42, bump: 0.075, contrast: 1, wet: 1, lichen: 0.85 });
    Object.assign(sh.uniforms, { cutMap: { value: cut }, cutGlow: glow, carved, lampAt: lampLight.at, lampCol: lampLight.col });
    const put = (k, from, to) => {
      if (!sh[k].includes(from)) throw new Error('menhir: not in the shader: ' + from);
      sh[k] = sh[k].replace(from, to);
    };
    put('vertexShader', '#include <common>', '#include <common>\nvarying vec3 vCutP; varying float vCutN;');
    put('vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\n vCutP = position; vCutN = normal.z;');
    put('fragmentShader', '#include <common>', `#include <common>
      varying vec3 vCutP; varying float vCutN;
      uniform mat3 normalMatrix; uniform sampler2D cutMap; uniform float cutGlow; uniform float carved; uniform vec3 lampAt; uniform vec3 lampCol;
      const vec2 CUT = vec2(${PANEL.w.toFixed(3)}, ${PANEL.h.toFixed(3)});
      vec2 cutUv; float cutD = 0.0, cutS = 0.0, cutF = 0.0;`);
    put('fragmentShader', '// STONE_COLOUR', `{
        // the words read the right way round on both faces
        cutF = vCutN > 0.0 ? 1.0 : -1.0;
        cutUv = vec2(vCutP.x * cutF, vCutP.y - ${PANEL.y.toFixed(3)}) / CUT + 0.5;
        vec2 e = min(cutUv, 1.0 - cutUv);
        float on = step(0.0, min(e.x, e.y)) * smoothstep(0.45, 0.7, abs(vCutN));
        vec2 c = texture2D(cutMap, cutUv).rg * on * carved;
        cutD = c.r;
        cutS = c.g;
        // down in the cut: no lichen, old dirt, little light
        diffuseColor.rgb *= 1.0 - 0.72 * smoothstep(0.0, 0.55, cutD);
        // the field round the words is darker than the rest (hands, soot); more so to an eye held by their light
        diffuseColor.rgb *= 1.0 - (0.12 + 0.36 * cutGlow) * smoothstep(0.0, 0.4, cutS);
      }`);
    put('fragmentShader', '// STONE_NORMAL', `if (cutS > 0.004) {
        // the walls of the cut lean inward
        vec2 t = vec2(${(1.6 / PX).toFixed(6)}, ${(1.6 / PY).toFixed(6)});
        vec2 s = vec2(texture2D(cutMap, cutUv + vec2(t.x, 0.0)).r - texture2D(cutMap, cutUv - vec2(t.x, 0.0)).r, texture2D(cutMap, cutUv + vec2(0.0, t.y)).r - texture2D(cutMap, cutUv - vec2(0.0, t.y)).r);
        s *= carved * 0.013 / (2.0 * t * CUT);
        normal = normalize(normal + normalize(normalMatrix * vec3(s.x * cutF, s.y, 0.0) + vec3(0.0, 0.0, 1e-5)) * length(s));
      }`);
    put('fragmentShader', '#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        // the flame in the player's lantern
        vec3 toL = lampAt - vStoneP;
        float d2 = dot(toL, toL);
        float nl = clamp(dot(normal, (viewMatrix * vec4(toL * inversesqrt(d2 + 1e-4), 0.0)).xyz) * 0.92 + 0.08, 0.0, 1.0);
        reflectedLight.directDiffuse += material.diffuseColor * lampCol * nl / (0.95 + d2 * 0.1);
      }`);
    put('fragmentShader', '#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        // light poured into the cut, line after line
        float top = 1.0 - cutUv.y;
        float k = smoothstep(top * 0.86, top * 0.86 + 0.14, cutGlow);
        vec3 gold = vec3(${GOLD.r.toFixed(3)}, ${GOLD.g.toFixed(3)}, ${GOLD.b.toFixed(3)});
        // molten at the bottom of the groove, darker up its walls; a little of it spills on the stone's lip
        float deep = smoothstep(0.05, 1.0, cutD);
        float wall = 0.75 + 0.25 * normalize((vec4(normal, 0.0) * viewMatrix).xyz).y;
        totalEmissiveRadiance += k * (gold * (0.3 + 0.95 * deep) * wall * smoothstep(0.0, 0.25, cutD) + vec3(0.32, 0.27, 0.13) * deep * deep + diffuseColor.rgb * gold * cutS * 1.1 * (1.0 - smoothstep(0.0, 0.3, cutD)));
      }`);
  };
  m.customProgramCacheKey = () => 'menhir-v2';
  return m;
};

/* ───────────────────────── the stone ───────────────────────── */

/** Smooth noise in space, -1..1 about, with a lattice of its own for each stone. */
const noise3 = (seed) => {
  const h = (x, y, z) => {
    let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440662683) ^ seed;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };
  const one = (x, y, z) => {
    const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z);
    let fx = x - ix, fy = y - iy, fz = z - iz;
    (fx *= fx * (3 - 2 * fx)), (fy *= fy * (3 - 2 * fy)), (fz *= fz * (3 - 2 * fz));
    const l = (a, b, t) => a + (b - a) * t;
    return l(
      l(l(h(ix, iy, iz), h(ix + 1, iy, iz), fx), l(h(ix, iy + 1, iz), h(ix + 1, iy + 1, iz), fx), fy),
      l(l(h(ix, iy, iz + 1), h(ix + 1, iy, iz + 1), fx), l(h(ix, iy + 1, iz + 1), h(ix + 1, iy + 1, iz + 1), fx), fy),
      fz,
    ) * 2 - 1;
  };
  return (x, y, z, o = 3) => {
    let v = 0;
    for (let i = 0, a = 0.55, f = 1; i < o; i++, a *= 0.5, f *= 2.1) v += a * one(x * f + i * 7.3, y * f, z * f);
    return v;
  };
};

// each stone's own build: how tall, how wide at the foot and at the crown, how thick, how it leans, and how
// its crown broke (planes: [slope along x, slope along z, height over the middle])
const BUILDS = {
  hourglass: { H: 4.3, foot: 1.04, crown: 0.8, thick: 0.4, lean: 0.035, tops: [[0.55, 0.1, 0.1], [-0.18, 0.05, -0.05]] },
  observe: { H: 4.35, foot: 1.06, crown: 0.74, thick: 0.42, lean: -0.05, tops: [[-0.85, 0, 0.05], [0.5, 0.2, 0.2]] },
  sleep: { H: 3.75, foot: 1.18, crown: 0.94, thick: 0.46, lean: 0.06, tops: [[0.24, 0.1, 0], [-0.5, 0, 0.18]] },
  attention: { H: 4.5, foot: 1.02, crown: 0.88, thick: 0.38, lean: -0.02, tops: [[0.95, 0.1, 0.02], [-0.12, 0, -0.12]] },
  brains: { H: 5.2, foot: 1.1, crown: 0.66, thick: 0.44, lean: 0.045, tops: [[-0.4, 0.2, 0], [0.7, -0.1, 0.1]] },
  seven: { H: 4.1, foot: 1.2, crown: 1.0, thick: 0.4, lean: -0.035, tops: [[-0.3, 0.1, 0], [0.9, 0, 0.42]] },
  moving: { H: 4.4, foot: 1.06, crown: 0.84, thick: 0.44, lean: 0.07, tops: [[-0.7, 0, 0.04], [0.2, 0.2, 0]] },
  essence: { H: 4.7, foot: 1.08, crown: 0.78, thick: 0.4, lean: -0.03, tops: [[0.42, 0, 0], [-0.8, 0.1, 0.22]] },
  rhythm: { H: 4.0, foot: 1.16, crown: 0.92, thick: 0.42, lean: 0.03, tops: [[-0.55, 0.1, 0.08], [0.16, 0, -0.04]] },
  octave: { H: 4.6, foot: 1.04, crown: 0.82, thick: 0.42, lean: -0.06, tops: [[0.8, 0.1, 0.06], [-0.3, 0, 0.02]] },
  ways: { H: 4.4, foot: 1.12, crown: 0.86, thick: 0.4, lean: 0.04, tops: [[-0.62, 0, 0.1], [0.44, 0.1, 0.12]] },
  tree: { H: 3.8, foot: 1.12, crown: 0.88, thick: 0.44, lean: -0.04, tops: [[0.5, 0, 0.06], [-0.36, 0.1, 0.06]] },
};

const FOOT = -0.62; // how far below the group it goes on: the water closes over it
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** One broken stone: { fine, coarse } geometries over the same points. */
const menhirGeometry = (b, seed) => {
  const r = rng(seed), noise = noise3(seed);
  const NA = 96, NS = 60, NT = 9;
  // the sides: planes [nx, nz, distance, slope with height]. Two broad faces, two edges, and four to six
  // breaks across the corners, none of them alike
  const taper = (b.foot - b.crown) / b.H;
  const planes = [[0, 1, b.thick, 0.012], [0, -1, b.thick, 0.012], [1, 0.05, b.foot, taper], [-1, 0.08, b.foot * (0.95 + r() * 0.08), taper * (0.7 + r() * 0.5)]];
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const a = 0.55 + r() * 0.65, nx = sx * Math.cos(a), nz = sz * Math.sin(a);
    planes.push([nx, nz, (b.foot * Math.cos(a) + b.thick * Math.sin(a)) * (0.88 + r() * 0.08), taper * Math.cos(a) * (0.4 + r() * 1.1)]);
    if (r() < 0.6) {
      const a2 = a * 0.5, y0 = 1.2 + r() * 2;
      const k = (r() - 0.3) * 0.11;
      planes.push([sx * Math.cos(a2), sz * Math.sin(a2), (b.foot * Math.cos(a2) + b.thick * Math.sin(a2)) * 0.96 + k * y0, taper + k]);
    }
  }
  const side = (cx, cz, y) => {
    let m = 9;
    for (const [nx, nz, d, k] of planes) {
      const q = nx * cx + nz * cz;
      if (q > 1e-3) m = Math.min(m, (d - k * (y - FOOT)) / q);
    }
    return Math.max(0.05, m);
  };
  const crownAt = (x, z) => {
    let y = 99;
    for (const [sx, sz, up] of b.tops) y = Math.min(y, b.H + up + sx * x + sz * z);
    return y + 0.09 * noise(x * 2.1, 3.3, z * 2.1);
  };
  // pieces struck off its edges, each leaving a hollow
  const chips = [];
  for (let i = 0; i < 11; i++) {
    const s = r() < 0.5 ? -1 : 1, y = 0.1 + r() * (b.H - 0.2);
    const x = s * side(s, 0, y) * (1.02 + r() * 0.1), rad = 0.14 + r() * r() * 0.32;
    chips.push([x, y, (r() - 0.5) * b.thick * 2.4, rad]);
  }
  // directions round the stone, evenly along its outline (a flat thing seen by angle alone would crowd its ends)
  const ring = [];
  {
    const fine = [];
    let len = 0;
    for (let i = 0; i <= 720; i++) {
      const a = (i / 720) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = side(c, s, 1.5);
      const p = [c * q, s * q];
      if (i) len += Math.hypot(p[0] - fine[i - 1][0], p[1] - fine[i - 1][1]);
      fine.push([...p, len]);
    }
    for (let k = 0, i = 0; k < NA; k++) {
      while (fine[i + 1][2] < (k / NA) * len) i++;
      const [x, z] = fine[i], h = Math.hypot(x, z);
      ring.push([x / h, z / h]);
    }
  }
  const pos = new Float32Array((NA * (NS + NT) + 1) * 3);
  const put = (i, x, y, z) => ((pos[i * 3] = x), (pos[i * 3 + 1] = y), (pos[i * 3 + 2] = z));
  // the carved faces stay nearly flat; everywhere else the rock is rough
  const roughAt = (x, y, z) => 1 - 0.72 * smooth(0.92, 0.74, Math.abs(x)) * smooth(0.6, 0.8, y) * smooth(3.2, 2.95, y) * smooth(b.thick * 0.55, b.thick * 0.8, Math.abs(z));
  const weather = (x, y, z) => {
    const k = roughAt(x, y, z);
    // ledges and hollows, longer across than up, then the grain of the break
    const big = noise(x * 1.5, y * 0.75, z * 1.5, 2), ledge = 1 - Math.abs(noise(x * 1.9 + 9, y * 1.5, z * 1.9, 2)) * 2.2, small = noise(x * 6.5, y * 6.5, z * 6.5, 3);
    const n = (big * 0.11 + Math.max(-0.4, ledge) * 0.05 + small * 0.034) * k;
    const l = Math.hypot(x, z) || 1;
    let X = x + (x / l) * n, Y = y + small * 0.02 * k, Z = z + (z / l) * n * 0.8;
    for (const [cx, cy, cz, rad] of chips) {
      const dx = X - cx, dy = (Y - cy) * 0.8, dz = Z - cz, d = Math.hypot(dx, dy, dz);
      if (d < rad && d > 1e-4) {
        // pushed out to the ball's far side, toward the stone's middle: a hollow with a sharp lip
        const pull = (Math.sqrt(rad * rad - dy * dy - dz * dz * 0.5 || 0) || 0) - Math.abs(dx);
        X -= Math.sign(cx) * Math.max(0, Math.min(0.3, pull)) * (0.65 * (1 - d / rad) + 0.35) * k;
      }
    }
    return [X, Y, Z];
  };
  for (let k = 0; k < NA; k++) {
    const [cx, cz] = ring[k];
    let top = b.H;
    for (let q = 0; q < 6; q++) {
      const e = side(cx, cz, top);
      top += (crownAt(cx * e, cz * e) - top) * 0.7;
    }
    for (let j = 0; j < NS; j++) {
      const y = FOOT + (top - FOOT) * (j / (NS - 1));
      // the upper edge is worn round
      const worn = 0.1 + 0.05 * noise(cx * 2, 5.1, cz * 2), q = Math.max(0, 1 - (top - y) / worn);
      const e = side(cx, cz, y) - worn * 0.6 * (1 - Math.sqrt(Math.max(0, 1 - q * q)));
      put(j * NA + k, ...weather(cx * e, y - q * q * 0.02, cz * e));
    }
    const e = side(cx, cz, top) - (0.1 + 0.05 * noise(cx * 2, 5.1, cz * 2)) * 0.6;
    for (let j = 0; j < NT; j++) {
      const q = e * (1 - (j + 1) / (NT + 1)), x = cx * q, z = cz * q;
      put((NS + j) * NA + k, ...weather(x, crownAt(x, z) + 0.02 * smooth(0, 3, j), z));
    }
  }
  put(NA * (NS + NT), 0, crownAt(0, 0) + 0.02, 0);
  const index = (sa, sj) => {
    const idx = [], rows = [];
    for (let j = 0; j < NS + NT; j += sj) rows.push(j);
    if (rows[rows.length - 1] !== NS + NT - 1) rows.push(NS + NT - 1);
    for (let q = 0; q < rows.length - 1; q++)
      for (let k = 0; k < NA; k += sa) {
        const a = rows[q] * NA + k, c = rows[q + 1] * NA + k, a1 = rows[q] * NA + ((k + sa) % NA), c1 = rows[q + 1] * NA + ((k + sa) % NA);
        idx.push(a, c, a1, a1, c, c1);
      }
    const last = rows[rows.length - 1] * NA;
    for (let k = 0; k < NA; k += sa) idx.push(last + k, NA * (NS + NT), last + ((k + sa) % NA));
    return idx;
  };
  return { pos, fine: index(1, 1), coarse: index(3, 3) };
};

/** A block that fell from it, lying in the water: a ball of rock cut by a few planes. */
const boulder = (r, noise, x, z, s) => {
  const ball = new THREE.IcosahedronGeometry(1, 4), cuts = [];
  ball.deleteAttribute('uv');
  ball.deleteAttribute('normal');
  const g = mergeVertices(ball, 1e-4), p = g.attributes.position; // (one skin, so its light runs smoothly over it)
  // (broken rock, not a pebble: a dozen flat breaks, two of them deep)
  for (let i = 0; i < 9; i++) cuts.push([new THREE.Vector3(r() - 0.5, (r() - 0.35) * 0.9, r() - 0.5).normalize(), 0.5 + r() * 0.24]);
  const v = new THREE.Vector3(), turn = r() * 6;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let q = 1;
    for (const [n, d] of cuts) {
      const c = v.dot(n);
      if (c > 0) q = Math.min(q, d / c);
    }
    v.multiplyScalar(q * (1.16 + 0.1 * noise(v.x * 2.2 + x, v.y * 2.2, v.z * 2.2 + z, 3)));
    v.set(v.x * 1.2, v.y * 0.85, v.z).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn).multiplyScalar(s);
    p.setXYZ(i, v.x + x, v.y - s * 0.12, v.z + z);
  }
  g.computeVertexNormals();
  return g;
};

/**
 * One standing stone. kind: its symbol; lines: its words.
 * Gives { group, light(k), update(distance) }: light 0..1 pours the gold in, from the symbol down; update draws
 * the stone from fewer triangles far away.
 */
export const buildMenhir = (kind, lines, seed) => {
  const b = BUILDS[kind] || BUILDS.hourglass, r = rng(seed * 7 + 5), noise = noise3(seed + 91);
  const S = menhirGeometry(b, seed);
  const n0 = S.pos.length / 3;
  const rocks = [];
  // (they lie at the ends and the corners, clear of the words and of where you stand to read them)
  for (const [x, z, s] of [[1.16, 0.22, 0.42], [-1.1, -0.42, 0.5], [0.8, -0.66, 0.34], [-1.32, 0.2, 0.26], [1.62, -0.1, 0.22]]) rocks.push(boulder(r, noise, x + (r() - 0.5) * 0.3, z + (r() - 0.5) * 0.3, s * (0.8 + r() * 0.5)));
  const nr = rocks.reduce((n, g) => n + g.attributes.position.count, 0);
  const pos = new Float32Array((n0 + nr) * 3), nor = new Float32Array((n0 + nr) * 3), extra = [];
  pos.set(S.pos);
  {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(S.pos, 3));
    g.setIndex(S.fine);
    g.computeVertexNormals();
    nor.set(g.attributes.normal.array);
  }
  let o = n0;
  for (const g of rocks) {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    for (const i of g.index.array) extra.push(o + i);
    o += g.attributes.position.count;
    g.dispose();
  }
  const P = new THREE.BufferAttribute(pos, 3), N = new THREE.BufferAttribute(nor, 3);
  const glow = { value: 0 };
  const words = uncut(), mat = material(words, glow);
  const group = new THREE.Group();
  const [near, far] = [S.fine, S.coarse].map((idx) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', P);
    g.setAttribute('normal', N);
    g.setIndex(idx.concat(extra));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat);
    m.rotation.set(-0.025, 0, b.lean); // leaning a little, as old stones do
    m.castShadow = m.receiveShadow = true;
    group.add(m);
    return m;
  });
  near.visible = false;
  return {
    group,
    light(k) {
      glow.value = k;
    },
    /** Cuts the symbol and the words in, once their typeface is here (world.js). */
    cut() {
      cutInto(kind, lines, words.image.data);
      words.needsUpdate = true;
    },
    update(d) {
      near.visible = d < 24;
      far.visible = !near.visible;
    },
  };
};
