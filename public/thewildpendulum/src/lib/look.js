/*
 * What every place shares: the measured colours (PLAN.md 6.3) and the fine gold line.
 */
import * as THREE from 'three/webgpu';
import { uniform, float, abs, max, min, mix, smoothstep, fract, fwidth, vec4, output, MRTNode } from 'three/tsl';

export const PI = Math.PI;
/** A colour given as it looks on the screen; THREE.Color stores it linear. */
export const C = (hex) => uniform(new THREE.Color(hex));
export const COL = {
  black: C('#100E04'),
  blackLit: C('#1E1909'),
  teal: C('#0A3F40'),
  tealLit: C('#336668'),
  line: C('#9A8455'),
  lineHi: C('#A18E61'),
  lit: C('#E7C896'),
  glow: C('#F0D48C'),
  ember: C('#75290A'),
  emberLit: C('#A85211'),
  emberShade: C('#5C1F02'),
};

/**
 * A fine antialiased line on the whole numbers of q. Returns how much line there is, and how much to dim it for
 * having been widened to stay visible. Where lines crowd closer than the pixels they melt into an even sheen
 * instead of shimmering.
 */
export const fineLine = (q, width) => {
  const fw = fwidth(q);
  const dl = abs(fract(q.add(0.5)).sub(0.5));
  const hw = max(float(width * 0.5), fw.mul(0.62));
  const line = float(1).sub(smoothstep(hw.sub(fw.mul(0.5)), hw.add(fw.mul(0.5)), dl));
  const melt = smoothstep(0.55, 1.4, fw);
  return { line: mix(line, float(width), melt), dim: min(float(1), float(width * 0.5).div(hw)) };
};

/** A line about a pixel and a half wide where f is zero. */
export const zeroLine = (f) => float(1).sub(smoothstep(0.6, 1.6, abs(f).div(fwidth(f).max(1e-6))));

/**
 * For a thing of light or of glass (additive, or see-through). Behind its colour the picture keeps two more layers:
 * which way each surface faces (the contact shadows are made from it) and how each point moved (the smoothing over
 * time). The engine draws those two with each material's own blending, so a material that gives them nothing leaves
 * them as they were: the wall behind a shaft of light keeps its own facing. Without this a full-screen shaft wiped
 * that layer and the whole picture went grainy and dull. Use it when the engine draws with those layers (E.Q.full).
 *
 * (three.js matches a material's layers to a picture's by name, and a plain picture, such as the water's mirror or
 * a picture taken for a shard to hold, has no names: a bare `mrt({ normal, velocity })` then leaves the material
 * with nothing to draw at all, and three.js reports a broken shader. Hence the small class: in a plain picture it
 * gives the colour and nothing else.)
 */
class KeepLayers extends MRTNode {
  setup(builder) {
    const target = builder.renderer.getRenderTarget();
    if (target && target.textures.some((t) => t.name === 'normal' || t.name === 'velocity')) return super.setup(builder);
    this.members = [this.outputNodes.output.convert(builder.getOutputType(0))];
    return Object.getPrototypeOf(MRTNode.prototype).setup.call(this, builder);
  }
}
export const leaveLayers = (material) => {
  material.mrtNode = new KeepLayers({ output, normal: vec4(0, 0, 0, 0), velocity: vec4(0, 0, 0, 0) });
  return material;
};

/**
 * For a solid thing that has no facing of its own to give (a fine line): it is drawn as facing the eye. In a plain
 * picture (a mirror) it gives its colour and nothing else, as above.
 */
export const faceTheEye = (material) => {
  material.mrtNode = new KeepLayers({ output, normal: vec4(0.5, 0.5, 1, 1), velocity: vec4(0, 0, 0, 0) });
  return material;
};

/**
 * Ordinary numbers written as the half-size floats a picture can hold and still be read smoothly between its
 * points. `bits` is the numbers' own memory seen as whole numbers (new Uint32Array(floats.buffer)); `out` takes
 * one in every `stride`, from `offset`. (The usual table method, written out because the pond does this 260,000
 * times a frame.)
 */
const HALF = (() => {
  const base = new Uint16Array(512), shift = new Uint8Array(512);
  for (let i = 0; i < 256; i++) {
    const e = i - 127;
    if (e < -27) { base[i] = 0; base[i | 256] = 0x8000; shift[i] = shift[i | 256] = 24; }
    else if (e < -14) { base[i] = 0x0400 >> (-e - 14); base[i | 256] = (0x0400 >> (-e - 14)) | 0x8000; shift[i] = shift[i | 256] = -e - 1; }
    else if (e <= 15) { base[i] = (e + 15) << 10; base[i | 256] = ((e + 15) << 10) | 0x8000; shift[i] = shift[i | 256] = 13; }
    else { base[i] = 0x7c00; base[i | 256] = 0xfc00; shift[i] = shift[i | 256] = 24; }
  }
  return { base, shift };
})();
export const toHalf = (bits, out, offset = 0, stride = 1) => {
  const { base, shift } = HALF;
  for (let k = 0, o = offset; k < bits.length; k++, o += stride) {
    const x = bits[k], e = (x >> 23) & 0x1ff;
    out[o] = base[e] + ((x & 0x007fffff) >> shift[e]);
  }
  return out;
};

export const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
