/*
 * ?look=wash: ink and wash on paper (the owner's pointer of 2026-12-08: refs/owner/2026-12-08-painted-ink/), in the
 * Japanese ink manner (PLAN.md section 4). We take the way of painting only; what is painted is ours.
 *
 * Third approach (2026-12-08 night): painted with paint, not made of noise. Every surface reads a painter's washes from
 * web/assets/paint/ (made by web/tools/paintkit.py from the Midjourney paint kit, stand-ins where a sheet is missing),
 * and the darks are planned, not left to chance:
 *   values     tops pale, walls a middle wash, undersides and crevices near black (from the baked cavity, B of the
 *              vertex colour `ink`), the ground paler than the rocks' shadow sides, tree masses dark
 *   world      (ground, rock, stone, stair, wood, bark) a wash laid on by world position, projected on the face's own
 *              plane, two scales of the same sheet mixed by a third so nothing repeats; each stone (elsewhere each
 *              facet) a little deeper or lighter (A of `ink`). Rock is planes of clean tone, the sheet only breathing
 *              in them, and its middle tones turn cool (ink with a little indigo) on the warm paper. Ink drips only
 *              under a real overhang (G of `ink`, R = metres below it / 8), in patches, and only on natural rock and
 *              ground, never on built stone. The far ground is left bare: past about 10 m from the eye its wash thins
 *              to the mist's paper, so the ground has no far edge
 *   pines      bark from its sheet along the trunk's UVs; needle masses of cards, each a painted cluster (alpha) with
 *              its own depth of ink, round a near-black core
 *   light      two steps; the shade side a light wash; cast shadows a dark wash whose edge bleeds: the shadow map is
 *              blurred (variance map) and cut at a level that wanders with a blot texture. The figure is too thin for
 *              that map, so his shadow is laid by hand: a blot on the ground at his feet, lying away from the sun
 *   distance   the paper sky with one soft bloom of the accent; the far ranges, a band of mist, the near peaks (a veil
 *              of mist at their foot) and a nearer mist, painted sheets on rings that stand still in the world, laid on
 *              the paper as ink is (multiplied); each sheet joins itself round its ring (paintkit.py wrap_x) and
 *              repeats as often as keeps the painting at its own shape; all rings inside the camera's 300 m
 *   figure     his own painted texture as his pigment (else a wash by name); `sash` the accent; `bundle` kept the
 *              lightest thing on him. His materials write 0.5 into the picture's alpha, which tells the brush line
 *              (picture.js) to draw him whole: a hair's width round his pale cloth, heavy round his darks
 *   accent     `sash`, `accent` or a name ending in `_accent` (the yard's posts): the accent colour, kept red through
 *              the picture's low saturation. On things it is old paint: worn through to the grey timber in patches
 *   gold       the only thing that shines (a material named gold or ending in _gold), in its own colour
 *   ink_water  black, from its sheet, with broken rings from the feet as he wades and slow rings of its own, his dark
 *              reflection under him, and an uneven shore where the ink thins to a wash
 *   picture    (picture.js, grade.wash) the brush line, heavy and changing weight along its length, breaking on the lit
 *              side, thinning with distance and gone from the far; distance to paper; a low mist; the paper's tooth
 *              granulating the washes over the whole frame; no glow
 * One accent colour (a red by default) is a setting: look.setAccent(0xRRGGBB), and null puts the look's own back (a
 * place's file may name its own: chapters/place.js).
 *
 * PAINTED places and materials (2026-12-09; chapters/place.js says how a place tells us). Where the paint is already
 * on the thing (a painting projected onto the model and baked), none of the above is done to it: the material is
 * drawn unlit, exactly its own base-colour texture, and writes 0.75 into the picture's alpha, which tells the picture
 * (picture.js) to leave its values alone (no contrast, no saturation, no vignette) and to draw no brush line on it.
 * Laid over it, only: the figure's shadow, a dark wash with a blot's edge lying away from the place's light; mist with
 * distance, toward the place's own bright tone; the paper's grain over the frame. A material named `sky` is the
 * place's own distance (behind everything, never misted); the look's painted peaks are left out.
 * A material named `cloud` (cloud_bank, painted_cloud: any place) is the place's own sculpted cloud: its paint, laid
 * over what is behind it as a sheet of mist is, into no depth. It is mist to walk into and never a wall: gone near
 * the eye and whole from a way off (CLOUD.clear, or the place's "cloud"), and its outline is no cut edge: it thins
 * where its form turns away from the eye (CLOUD.edge). He casts no shadow on it and it is nothing he stands on.
 * Seen from outside, only the faces turned to the eye are laid (the far side of a closed bank is the bake's fill,
 * and showed as a dark line wherever the near side thinned); with the eye inside the bank's own box both sides are,
 * so that there is cloud round him at a distance (update, CLOUDS).
 * The figure in a painted place keeps his brush line and his own washes, but he is lit by the place, not by a sun:
 * his lit side faces the place's brightness, and the side away from it goes dark (the place's `shade`), so against a
 * bright opening he is a dark shape with a rim of the place's light, never a lit doll. On dark paint he goes darker
 * still: his unlit side is held at about two thirds of the paint round his feet (underfoot.js reads it; FIG.under),
 * as the figure in the hall's painting is of its floor, so he is never paler than his own ground with the light
 * behind him. And his shadow is drawn only as long as the picture has room for (FIG.inside): a wash that runs off
 * the bottom of the frame reads as cut.
 */
import * as THREE from 'three/webgpu';
import { makeUnderfoot } from './underfoot.js';
import {
  float, vec2, vec3, uniform, normalView, normalWorld, positionWorld, positionLocal, diffuseColor, smoothstep,
  luminance, normalize, dot, mix, attribute, reflectView, exp, exp2, length, abs, max, pow, mod, step,
  positionViewDirection, texture, uv, output, vec4, cameraPosition,
} from 'three/tsl';

/* ───────── which part is which ───────── */
const ROLE = {
  skin: 'skin', lid: 'skin', hair: 'hair', brow: 'hair', tunic: 'tunic', robe: 'tunic', trousers: 'trousers', boots: 'boots',
  // (Egypt's dress is what he wears in place of his tunic: it keeps its own paint as the tunic does, the character
  // session's ask of 2026-12-10. As plain cloth it was a flat dark wash at half the light of the townsfolk it is cut
  // to match: 0.094 at its middle against their 0.15 to 0.18; as a tunic 0.167)
  dress: 'tunic',
  belt: 'strap', strap: 'strap', sash: 'accent', bundle: 'bundle', accent: 'accent',
  eye_white: 'eyeWhite', iris: 'iris', pupil: 'pupil', mouth: 'mouth', standin_grey: 'clay', standin_joint: 'joint',
  test_ground: 'ground', test_block: 'stone', test_box: 'wood',
  ground: 'ground', rock: 'rock', stone: 'stone', stair: 'stair', wall: 'stone', bark: 'bark', leaves: 'leaves',
  needles: 'needles', wood: 'wood', rope: 'rope', ink_water: 'water', gold: 'gold', sky: 'sky', cloud: 'cloud',
};
/** A material that carries its own paint whatever the place: its name begins painted_ (chapters/place.js). */
export const paintedName = (name = '') => /^painted_/i.test(name);
export function washRole(name = '') {
  const n = name.toLowerCase().split('.')[0].replace(/^painted_/, '');
  // (the prince's own things: his robe and its trim keep their own colour; the gold at his heart and the pearl are lights)
  if (n.startsWith('heart_gold')) return 'heartGold';
  if (n.startsWith('pearl')) return 'pearl';
  if (n.startsWith('robe_trim')) return 'trim';
  if (n.startsWith('robe')) return 'robe';
  if (/(^|_)gold$/.test(n)) return 'gold';
  if (/(^|_)accent$/.test(n)) return 'accent';
  if (ROLE[n]) return ROLE[n];
  for (const k of Object.keys(ROLE)) if (n.startsWith(k)) return ROLE[k];
  return 'cloth';
}
/**
 * The floor a figure's material keeps against the light, by its name: 'pale' (a tunic, a robe, Egypt's dress:
 * FIG.pale), 'mid' (a load, anything named mid_*: FIG.mid), 'boot' (boots: FIG.boot, on the prince only), or ''
 * (none: the place's shade whole, as his trousers and hair take it).
 */
const MID_NAME = /^(load|mid_)/;
export function floorOf(name = '') {
  const role = washRole(name);
  if (role === 'tunic') return 'pale';
  if (role === 'boots') return 'boot';
  return MID_NAME.test(name.toLowerCase().split('.')[0].replace(/^painted_/, '')) ? 'mid' : '';
}
const WORLD = new Set(['ground', 'rock', 'stone', 'stair', 'wood', 'bark', 'rope', 'leaves']);

// the planned values: ink density (0 paper .. 1 black) of a top and of a wall (undersides go near black), how much the
// sheet's wash moves it, and the sheet each paints with
const VAL = {
  ground: { top: 0.06, wall: 0.36, sheet: 'ground', k: 0.4 },
  rock: { top: 0.1, wall: 0.47, sheet: 'rock', k: 0.5 }, // (planes of clean tone: the sheet only breathes in them)
  stone: { top: 0.12, wall: 0.3, sheet: 'rock', k: 0.55 },
  stair: { top: 0.15, wall: 0.38, sheet: 'ground', k: 0.6 }, // (risers a wash, not black bars)
  wood: { top: 0.5, wall: 0.55, sheet: 'bark', k: 0.5 },
  bark: { top: 0.55, wall: 0.55, sheet: 'bark', k: 0.6 },
  rope: { top: 0.7, wall: 0.7, sheet: 'blots', k: 0.3 },
  leaves: { top: 0.66, wall: 0.8, sheet: 'blots', k: 0.3 },
};
// the figure's washes by name (sRGB), and light / form shade / cast shade (multipliers of the base)
const PAL = {
  skin: { c: 0xe6d5bd, form: 0.84, cast: 0.7, edge: -0.15 }, hair: { c: 0x2c2826, form: 0.85, cast: 0.8 },
  tunic: { c: 0x4d5468, form: 0.72, cast: 0.6 }, trousers: { c: 0xd8d1c1, form: 0.76, cast: 0.62 },
  boots: { c: 0x2f2b28, form: 0.85, cast: 0.8 }, cloth: { c: 0x8c8478 }, eyeWhite: { c: 0xebe6dc, form: 0.9, cast: 0.85, edge: -0.3 },
  iris: { c: 0x3a2e25, form: 0.9, cast: 0.85, edge: -0.3 }, pupil: { c: 0x141210, form: 1, cast: 1 },
  mouth: { c: 0x93655a, form: 0.85, cast: 0.8 }, clay: { c: 0xd6d0c4, form: 0.7, cast: 0.55 }, joint: { c: 0x6f6a64, form: 0.8, cast: 0.7 },
  gold: { c: 0xb08a40, form: 0.62, cast: 0.5 }, strap: { c: 0x4a3f36, form: 0.8, cast: 0.7 },
  accent: { c: 0xa8362a, form: 0.72, cast: 0.55 }, bundle: { c: 0xf0e9da, form: 0.9, cast: 0.8, edge: -0.2 },
  needles: { form: 0.85, cast: 0.75 },
  // (`own`: the material's own colour where it has no painted texture; `glint`: how much the light catches on it)
  robe: { c: 0xb9a886, form: 0.74, cast: 0.6, own: true, glint: 0.45 }, trim: { c: 0xb08a40, form: 0.62, cast: 0.5, own: true, glint: 1.3 },
  // (`light`: it shines of itself, by glow(): from `rest` of its colour to `full` of it)
  heartGold: { c: 0xc79b45, form: 0.6, cast: 0.5, own: true, light: 'heart_gold', rest: 0.22, full: 2.4 },
  pearl: { c: 0xf2efe6, form: 0.9, cast: 0.85, own: true, light: 'pearl', rest: 0.3, full: 2.0 },
};
const SHADE = { form: 0.62, cast: 0.42 }; // the world: the shade side a light wash over its own value, a cast shadow a darker one
const ACCENT = 0xb23a2c; // a cinnabar red, as in the owner's reference
const PAINTED = 0.75; // what a painted material writes into the picture's alpha (the figure writes 0.5): picture.js
// The figure in a painted place, where the place's file does not say: how dark his unlit side goes (`shade`, 1 = as in
// daylight) and how far it is one flat wash (`flat`); his line's weight against daylight's (`line`), how far the
// half of his outline that lies on the ground is lost (`lost`: his line stays on him), how much of the brightness
// beyond his outline spills over it (`spill`), and how far his lit side comes round his edge (`rim`; less than 0:
// it stops short of it); his shadow on the paint: half its width (`wide`, metres), the longest it is drawn
// (`most`), how much of it is gone by its far end (`thin`), how deep it is at his feet (`deep`).
// And what the ground under him does to both (2026-12-09). `under`: his unlit side is held at this share of the paint
// round his feet, as light as the screen shows them (0.66: the robe of the figure in the hall's painting is 0.13 on a
// floor of 0.19 to 0.21); it only ever takes him down from `shade`, never up, so in the open he is as before; 0
// switches it off. `body` and `veil` turn that share into a shade: measured in the hall at seven shades from 0.018 to
// 0.14, the prince's robe reads, on the screen, sRGB(body x shade) + veil to within 0.002 (`veil`: what the picture
// lays over him whatever his shade, its grain and the place's air). `least`: the darkest shade it may give; `slow`:
// the seconds over which he follows the ground as he walks (set down somewhere else, he has it at once). `inside`:
// the share of the picture's height and width that his shadow's far end keeps clear at the frame's edge (0: drawn
// its whole length whatever the picture cuts).
// `soft` (2026-12-09 afternoon): how far his outline is a wash's soft edge and not a cut one (picture.js, figure()).
// Two of these were set again after round 5 (2026-12-09 evening), beside the figure in the hall's painting: as a
// patch of paint that figure is 0.122 light (a tenth of it darker than 0.100, a tenth lighter than 0.136, spread
// 0.017) and its edge goes from a fifth to four fifths of the way in 2 pixels. `flat` 0.6 left the parts of his dress
// standing (spread 0.031, "finished smooth and crisp, in a different manner from everything around it"); at 0.9 he is
// one wash, spread 0.020. `soft` 1 spread his edge over 3 pixels ("a blurred cut-out with fuzzy edges"); at 0.5 it is
// 2. `least` stays a guard against plain black and no more (0.02): for round 6 it was 0.08, so that his robe was
// never under the painting's figure's own dark, and on the hall's near floor (0.058 under him, where the painting's
// near floor is 0.130) that made him lighter than the ground he stood on: "a grey cut-out with pale legs and no
// shadow". What grounds him is being darker than his ground (`under`), whatever the ground is; on a floor as light
// as the painting's that rule gives the painting's figure by itself (0.10 on 0.13).
// Four were set after round 7 (2026-12-09, 17:50), whose judge of ten metres on took him for "a hard-outlined,
// flat-filled cut-out that the haze does not touch ... in a different technique from everything around it", beside
// "a soft dark silhouette made of the same ink as the hall". `ink` (new; picture.js, figure()): where his line lies
// on his own dark wash it goes only this far to the ink (1 in daylight, and still 1 on his pale, lit cloth). At his
// lightest in the hall his robe was 0.144 and the line round it 0.099: an outline; the painting's figure has none.
// `close` (new): a pin-hole in him is closed with his own tone (the floor seen between his fingers and beside his
// wrists: specks of light in a dark shape). `rim` -0.25 (was 0): his lit side stops short of his edge. Seen from
// behind against the light, the sides of his hands caught it: specks of lit skin, 0.43 light. `shade` 0.1 (was 0.14):
// as a whole patch the painting's figure is 0.122, and at 0.14 he was 0.152 wherever the floor under him is lighter
// than the painting's (ten metres on it is 0.230). Where the floor is the painting's own (0.169 at the place of
// the painting's figure) the ground already holds him at 0.095, so there nothing changes.
// `back` (new, 18:01 the same evening; WashLightingModel): where the eye looks into the place's light, his lit side is
// not drawn. The hall's light comes from ahead of him and 12 degrees up, so what faces up and forward on him, the
// tops of his hands, caught it and showed from behind as specks of lit skin in his dark wash (ten metres on, 33 of
// his own points well inside him were lighter than his wash by 0.10 or more as round 7 judged him, 14 after the
// four changes above, 4 with this one). It fades in as the eye comes round behind him, from 84 degrees off the
// light's line to 53; from the side and from where the light is he is as he was.
const FIG = {
  // `backlit` (look.backlit, a moment's own: the room's tone on him where the light is behind him): how far his dark
  // side goes down (dim) and the light on his lit side goes (key), whole at backlit 1. His tunic and his load go down
  // with him and stay his lightest parts: the least of their own paint they are given goes from what the place and
  // the hour leave them (FIG.pale.least, FIG.mid.least) to `pale` and `mid`, never under his dark side, and their
  // own strokes stay, so the order of his colours and his line hold at every strength. The same two are the least an
  // hour may leave them (the court by night). Until 2026-12-14 his pale cloth went all the way to his dark side's
  // ink and to one flat wash (`flat` 0.6): chapter 1's ninth round read him so as "a pure black cut-out with a few
  // white specks, nothing like the chosen design", and the lead's word was "his colours' order kept at every strength
  // (the tunic still his lightest part, his ink line still there)". The numbers are the strength one fresh judge
  // chose from a strip of five at the hall's end beside 03-3 (web/shots/looks/backlit-strip/strip.jpg; with none of
  // it "a cut-out laid on top of the room", with the whole of it "a dark smudge"; "D, perhaps a hair toward C": 0.7
  // of the way, where the whole way was dim 0.45, key 0.85, pale 0.05, mid 0.03).
  // (the same night, after a judge of the promise's plate still read him "front-lit, a bright cut-out" beside the
  // moment's target, whose boy is a dark figure with a faint pale edge: a moment may ask for more than the rule, to
  // `most` (1.43 is the old whole: dim 0.45, key 0.85), his tunic and load then going on down to `paleLeast` and
  // `midLeast`, still his lightest parts; and with any backlit the light behind him lies on his edges, `rim` of the
  // painting's own light where a face has turned `rimTo` of the way from facing the eye to edge on (none before
  // `rimFrom`), `rimSide` of that on edges that do not face up: the "pale rim on his shoulders or hair" the strip's
  // judge missed at every strength)
  // (`rim` is 0, the edge light off, since the same night's end: on the prince's rebuilt model (hero.glb and
  // load.glb of 23:11 to 23:18) it drew a ring of pale dots round his bundle and specks round his hair, which
  // reads as shine and not as paint (web/shots/looks/backlit-strip/edge-light-off.jpg; it was 0.35). An edge
  // taken from the faces' turn follows every bump of a sculpted mesh; a painted edge wants his outline in the
  // picture's own layers instead. Not done. The stronger range, `most`, stays.)
  backlit: { dim: 0.315, key: 0.595, pale: 0.155, mid: 0.096, most: 1.43, paleLeast: 0.05, midLeast: 0.03, rim: 0, rimFrom: 0.62, rimTo: 0.9, rimSide: 0.12 },
  // His boots (2026-12-15; four fresh eyes could not see him walk: on the hall's dark floor "his legs dissolve into
  // the floor", the walk "one unchanging dark stub", "although his boots in 03-3 are pale"; the lead: "his boots hold
  // their own value against a dark floor"). They took the place's shade whole and its one flat wash, as his trousers
  // do: on a phone, boots 0.12 and trousers 0.12 on a floor of 0.15 to 0.19 in the hall, 0.08 and 0.07 on steps of
  // 0.07 on the stair. Now they keep their own paint as his tunic does: `least` of it where his tunic keeps
  // FIG.pale.least of its own, and less by the same share by night and in a backlit room, so the order of his
  // colours holds: tunic, boots, trousers. `flat`, `hue`: as FIG.pale's. The prince's only.
  boot: { least: 0.6, flat: 0.2, hue: 0.5 },
  // A moment's warm light on him (look.tint; the special scenes' waking of the letter, where a judge wanted him
  // "warm, from the scroll and the candles", and the lead's yes of 2026-12-14: "a moment may give him a tint (a
  // colour and a strength) beside the backlit strength"). `gain`: how much of his own paint, times the colour, the
  // side of him that faces the light takes at strength 1 (`most`: the highest strength); `from`: where the light is
  // when the caller does not say, in the eye's frame (x right, y up, z toward the eye): low and in front of him;
  // `edge`, `soft`: where the lit side ends, as a face turns from the light, and how softly.
  tint: { gain: 0.25, most: 2, from: [0, -0.7, 0.7], edge: 0.3, soft: 0.25 },
  // His feet's own pool (a scene, 2026-12-14; the lead: "give him a soft contact shadow on the hall's floor"): a soft
  // dark round on the painting right under him, whichever way the light falls, under the long wash that his shadow
  // is. That wash alone (`deep` 0.55, drawn out up to `most` metres) takes three tenths of a floor's light at its
  // heart: on the hall's floor of 0.06 to 0.13 a step of 0.02 to 0.04, and chapter 1's judges of round r08 saw a
  // figure with nothing under it. `wide`: where it ends, metres from him; `robe`: how much further out with the
  // robe on, whose hem is wider than he is (under it a pool of his own width does not show); `deep`: how much of the
  // painting's light it takes at its heart (0: none). A place's file may say its own: "paint": { "foot": 0 } leaves
  // it out, a number is its depth.
  foot: { wide: 0.5, robe: 0.25, deep: 0.75 },
  // What a worn thing is given that the look does not draw itself (figureTone: the special scenes' robe of glory,
  // drawn from its own paint, which is painted as on paper in plain light). `keep`: how much of that paint it shows
  // on the place's plain ground, before the ground under him takes it down as it takes the rest of him. `hue`: how
  // much of the painting's warmth it takes (1: all of it, as the rest of his dark side takes it; 0.5: half, as his
  // pale cloth does, FIG.pale: the robe's gold stays gold. With all of it the robe's lightest patches at the hall's
  // end read 0.30 0.19 0.11, an orange; with half 0.31 0.22 0.15).
  worn: { keep: 0.5, hue: 0.5 },
  shade: 0.1, flat: 0.9, line: 0.3, lost: 1, spill: 0.32, rim: -0.25, wide: 0.2, most: 2.6, thin: 0.8, deep: 0.55,
  under: 0.66, body: 0.115, veil: 0.006, least: 0.02, slow: 0.3, inside: 0.04, soft: 0.5, ink: 0.3, close: 1, back: 1,
  // By a lit lamp, by night (a scene's `lights`): `lamp`, his unlit side right by it; `lampKey`, how much light its
  // flame puts on the side of him that faces it (1: the day's). First written as 0.42 and the day's whole light: by
  // the harbour's lantern he was a pale cream cut-out, lighter than anything in the night painting, whose lightest
  // paper is 0.5. A night figure by a lamp is a dark shape with one warm side.
  // (0.15 lifted his dark side to a pale grey ghost in the pool; at 0.085 he is the night's own dark shape on lit ground)
  lamp: 0.085, lampKey: 0.26,
  // Dark on dark (a scene, 2026-12-09 night). His dark side comes from the ground he stands on, so on a near-black
  // floor he was a near-black shape: at the hall's end 0.040 on a floor of 0.041, at the stair's foot 0.067 on steps
  // of 0.086; he could not be found. A painter leaves such a figure the lighter of the two. So his dark side is read
  // against the painting BEHIND his body (nine points of it, in the ink of the hour): as the ground gives it, where
  // that keeps more of him apart from what is behind him; else lifted to `lift` (times what is behind him, plus a
  // little). `apart`: how many times lighter or darker than him a point behind him must be to count as apart;
  // `swap`: how many more of the nine must be apart the other way before he changes (he does not flicker between);
  // `shown`: what the screen shows of his dark side for a shade of 1 (measured: 0.1 -> 0.122, 0.14 -> 0.152).
  // `own`: lifted, he is no longer one flat wash (a lighter flat shape was a grey paper cut-out on the stair, an
  // olive one at the hall's end): his dark side shows this much of his own colours and form again (the place's `flat`
  // is taken down to it), and only this much of the ground's hue stays in him.
  // Set again the same night, beside the first pictures of all thirteen scenes. The rule lifted him wherever a paler
  // shape stood apart from more of the nine points than his dark one, and a pale shape stands apart from nearly
  // anything: he was a cream doll in the east hall and on the court's steps, a white one in front of the road's cloud
  // (a shade of 1.75), and by night in the court a paper cut-out pasted on a night painting (0.57 on a floor of 0.02).
  // And lifted he was far too light: on the palace stair his jacket showed 0.20 to 0.29 on steps of 0.10, where the
  // painter's own figure on those steps (refs/gallery/06-palace-stair-2) is 0.11 to 0.13 with lights of 0.19: hardly
  // lighter than the stone, warmer, and found by her form. An ink figure is a dark shape first. So now:
  // - his dark shape as the ground gives it, or a blacker one (what is behind him over `darker`, never under
  //   `deepest` on the screen) where that stands apart from more of what is behind him;
  // - lifted only where that dark shape is lost: `few` or fewer of the nine points stand apart from it, which can
  //   only be where the painting behind him is itself dark. Lifted, the screen shows him `lift` (times what is behind
  //   him, plus a little): the painter's measure, a step above the stone and no more;
  // - `gap`: a point must also be lighter than him by this much on the screen to count as apart (0.045 on 0.086 is
  //   a ratio of 1.9 and cannot be seen). Only lighter points count: by night in the court, on the floor a fire
  //   lights, his shade came out lighter than the dark hall behind him and stood "apart" from it as a grey ghost;
  //   there he is lifted instead, which is to say shown in his own colours a step above that dark;
  // - `shown`: the wash's own tone. The screen shows a shade k as that times k, encoded (measured: 0.1 -> 0.122,
  //   0.14 -> 0.152). First taken as k x 1.12, which holds only near 0.1: a shade of 0.3 shows 0.22, not 0.34;
  // - `own`: lifted, he shows his own colours and form again (the place's `flat` taken down to this), dim. Tried
  //   side by side on the stair and at the hall's end: 1.3 times and 0.02 at 0.6 flat was a pale grey ghost, at 0.9
  //   flat a grey paper cut-out, 1.6 times a cream one; 1.15 times and 0.015 at 0.35 flat is his own jacket, dim and
  //   warm, hardly lighter than the stone: her figure. Never lifted, he is a shape a little darker than the steps,
  //   and at the hall's end an olive one lost in the floor.
  apart: 1.5, gap: 0.045, darker: 1.9, deepest: 0.06, few: 3, lift: [1.15, 0.015], swap: 2, shown: 0.14, own: { flat: 0.35, hue: 0.3, gain: 1 },
  // In a scene his dark side is this much one flat wash, the rest his own tones (a scene's file may say its own:
  // "paint": { "flat" }). At 0.9 he was one near-black shape from shoulder to knee in the hall (0.10, RGB 28 25 19),
  // squat, his trousers gone into the floor, where the painter's own boy on that spot (refs/gallery/07-hall-2) has a
  // warm robe of 0.12 to 0.14 over thin dark legs, a step lighter than the floor he stands on. The lead's word,
  // 2026-12-09: "let his tunic keep its paleness by about that step (less of the flat wash on him, his own tones
  // showing a third or so) ... found by the pale tunic over the dark trousers even with the light ahead of him".
  // (At 0.67 his tunic showed 0.10 to 0.12 over trousers of 0.075 to 0.085 on that spot; 0.6, with the hall's own air
  // on him, brings the tunic to the painter's 0.13.)
  scene: { flat: 0.6 },
  // Against the light he keeps two tones, as the painter's own boys do (refs/gallery/03-prince-road-3: a pale tunic
  // over dark trousers and dark hair; 06-palace-stair-2: a robe of 0.14 to 0.22 on steps of 0.07 to 0.13, hair 0.02).
  // Round r01's judges read him at the hall's end as "a flat black cut-out" and on the stair as a "ghost"; the lead's
  // word, 2026-12-10: "against the light he keeps two tones ...: the tunic never darker than about mid-grey, the
  // trousers and hair dark". `least`: the least of its own paint his tunic's unlit side is given (where the rest of
  // him is given the place's shade, 0.04 to 0.1 in a dark painting), by day; an hour takes it down as it takes the
  // painting. `flat`: the most his tunic's unlit side is the one flat wash (the cloth's own strokes show). `hue`: how
  // much of the painting's warmth it takes (the rest of his unlit side takes it whole; his lit side half): with all of
  // it the tunic was an orange shirt at the hall's end, whose floor is a deep brown; with half it is the peach of
  // that painting's sky. Tried side by side at the hall's end, on the palace stair and in the hall (2026-12-10):
  // 0.18 shows his tunic at 0.13, 0.23 and 0.17 there (the painter's own boy on that stair: 0.14 to 0.22), 0.3 at
  // 0.18, 0.30 and 0.21, 0.5 at 0.24, 0.39 and 0.27, where the rest of him is 0.02 to 0.12.
  pale: { least: 0.4, flat: 0.2, hue: 0.5 },
  // What a figure carries between the two (a material named load* or mid_*: the load on his back): the step between
  // his pale tunic and his dark trousers and hair. The lead, 2026-12-10: "on the road and after, on his back, it
  // keeps the step between his pale tunic and his dark trousers (a mid warm cloth, lighter than the trousers, darker
  // than the tunic), so that it reads as a bundle on him and not as part of his back". Until then it took the
  // place's shade whole, as his trousers do: against the road's pale cloud it was a near-black mass. `least`, `flat`
  // and `hue` as for `pale`: the least of its own paint its unlit side is given, the most that side is the one flat
  // wash (less: its own folds show), and how much of the painting's warmth it takes. `least` was 0.2 for an hour on
  // 2026-12-14; at 0.25 the load is a step further from his trousers on the road (0.155 on the screen, from 0.137;
  // trousers 0.113, tunic 0.310) and its lightest tenth in the hall is 0.162 to 0.170, still under the lead's "no
  // lighter than about 0.20" there (0.3: 0.171 on the road, 0.181 to 0.185 in the hall).
  mid: { least: 0.25, flat: 0.3, hue: 1 },
  // The gold he carries, a small light on his chest (picture.js, CARRIED): how far before his heart it sits and how
  // far its bloom reaches (shares of his height), and the ground it warms: how far ahead of his feet and how wide.
  gold: { out: 0.1, reach: 0.26, ahead: 0.5, pool: 0.42 },
};
// The sheet's grain over a painted place (picture.js, grain()). The look's own grain granulates a wash: it is strongest
// in the mid tones and all but absent in the darks and the lights. A painting on paper has one even grain over the
// whole sheet. Measured in the hall's painting (07-2, at the game's size, the finest detail of flat patches): 0.0063
// in the near-black roof, 0.0054 in the mid mist, 0.0061 in the bright sky; the game with the look's own grain had
// 0.0019, 0.0079 and 0.0032 there. So over paint: none of the look's own law (`wet`), and an even grain (`even`:
// a pixel's deviation, as shown, is a sixth of it). At 0.068 the hall reads 0.0052 in its roof and its sky and 0.0072
// in its bank of cloud, whose paint brings the painting's own grain with it; more would overdo the bank.
// `fine` (2026-12-09 evening, after round 5: "the same coarse speckle ... like grain laid over a render"): that even
// grain was the paper's tooth, which has nearly as much in its blotches of 3 to 6 pixels as from pixel to pixel; the
// painting's grain halves at each coarser size. Measured in flat tiles of the judged pair, by size (finer than 1
// pixel | 1 to 1.5 | 1.5 to 3 | 3 to 6), the painting's roof has 0.0061 | 0.0036 | 0.0016 | 0.0007; the tooth at 0.068
// gave the hall's roof 0.0044 | 0.0033 | 0.0028 | 0.0022 (0.7, 0.9, 1.7 and 2.9 times the painting's; the sky, the
// bank and the walls the same way). The fine grain (picture.js, FINE) at 0.076 gives 0.0052 | 0.0028 | 0.0016 |
// 0.0009, and every flat part of the hall is within a quarter of the painting's at every size but the near floor's
// finest (1.5 times: the painting's floor is smoother than its roof).
// `wobble` (2026-12-09 evening, a trial the owner asked for: "Yes, try it"): how far painted edges wander as a hand's
// do, CSS pixels (picture.js, WOBBLE). 0: as drawn. Left at 0 here until the trial is judged.
const SHEET = { wet: 0, even: 0.076, fine: 1, wobble: 0 };
// A scene (a painting seen from its painter's eye: picture.js, buildShot). `sheet`: how much of the sheet's own grain
// is laid on the painting itself (the figures always take it whole: the painting has its own, and they have none);
// `wobble`: how far the solid layer's edges wander, CSS pixels (where a hidden thing's ruled edge cuts a figure).
const SHOT = { sheet: 0, wobble: 1.2 };
// the place's own cloud (a material named cloud): how near the eye it is gone and how far off it is whole (metres:
// the same as the hall's low mist keeps clear of the eye), and how far in from its outline it is soft (the share of
// the way from edge-on to face-on over which it comes to its whole strength; 0: a cut edge). 1 since the first real
// bank (the hall's, 2026-12-09): at 0.5 its crests stood as lines against the lobes behind, at 1 they are lost
const CLOUD = { clear: [4, 16], edge: 1 };
const GOLD = 0xc79b45;
// (sRGB, as the picture uses them; materials take them through lin())
const PAPER = [0.85, 0.785, 0.64];
const MIST = [0.93, 0.9, 0.82]; // (a warm cream: the mist is the paper left nearly bare)
const INK = [0.06, 0.055, 0.05];
const lin = (c) => c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
const under = (lo, hi, x) => float(1).sub(smoothstep(lo, hi, x));
// ink laid on paper: what is left of the paper's light under a density d (0..1), as pigment does (multiplying)
// (a light wash keeps most of the light; heavy ink goes to black: exp2 of -(4d + 4d^4))
const inked = (paper, d) => {
  const c = d.clamp(0, 1);
  return mix(vec3(...lin(INK)), paper, exp2(c.mul(4.0).add(c.mul(c).mul(c).mul(c).mul(4.0)).negate()));
};
// a wash darkens toward a form's turning edge, where the pigment gathers as it dries
const edgeDark = (amount) => mix(float(1 - amount), float(1), smoothstep(0.05, 0.7, dot(normalView, positionViewDirection)));

/* ───────── the paint ───────── */
const loader = new THREE.TextureLoader();
const sheets = new Map();
function sheet(name, opt = {}) {
  const key = name + (opt.mirror ? ':m' : '');
  if (sheets.has(key)) return sheets.get(key);
  const t = loader.load(`assets/paint/${name}`, () => t.userData.onLoad?.forEach((f) => f(t)));
  t.userData.onLoad = [];
  t.colorSpace = THREE.NoColorSpace; // (ink density, not colour)
  t.wrapS = opt.mirror ? THREE.MirroredRepeatWrapping : THREE.RepeatWrapping;
  t.wrapT = opt.clampT ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  t.anisotropy = 4;
  sheets.set(key, t);
  return t;
}
const S = (name) => sheet(`${name}.${name === 'needles' ? 'png' : 'jpg'}`);
// a world-fixed blot, for the edges of shadows and the mottle of a wash (one sample)
const blotAt = (p, scale) => texture(S('blots'), p.mul(scale)).r;

// the face's own plane: its two world coordinates, chosen by the normal's largest part (a facet takes one projection)
function planeUV(P, N) {
  const ax = abs(N);
  const onX = step(ax.z, ax.x); // (x the larger of x and z)
  const side = mix(vec2(P.x, P.y), vec2(P.z, P.y), onX);
  const top = step(max(ax.x, ax.z), ax.y);
  return mix(side, vec2(P.x, P.z), top);
}

/* ───────── light and shade in two steps; cast shadows bleed ───────── */
const FLAT = 0.3; // (the one wash of an unlit side, before the place darkens it: a middle grey, as light)
class WashLightingModel extends THREE.LightingModel {
  direct({ lightDirection, lightColor, reflectedLight }, builder) {
    const m = builder.material;
    const b = m.wBlot; // 0..1, fixed to the thing
    const dotNL = normalView.dot(lightDirection).add(m.wWrap);
    // (wBack: where the eye looks into the light, his lit side is not drawn. Against a bright opening he is a dark
    // shape: what faces up and forward on him, the tops of his hands and shoulders, caught the light as specks of
    // lit skin in a dark wash. From the side and from where the light is, nothing changes; 0 in daylight)
    const into = smoothstep(0.1, 0.6, positionViewDirection.dot(lightDirection).negate());
    const facing = smoothstep(m.wEdge.sub(m.wSoft), m.wEdge.add(m.wSoft), dotNL.add(b.sub(0.5).mul(0.3))).mul(float(1).sub(into.mul(m.wBack)));
    // (the blurred shadow, cut at a level that wanders with the blot: a wet edge, never a ruled one)
    const t = float(0.22).add(b.mul(0.56));
    const unshadowed = smoothstep(t.sub(0.07), t.add(0.07), luminance(lightColor).div(m.wKeyLum));
    // (wGrey: a figure with tones of its own may be greyer than its paint: figure(root, { grey }))
    const base = m.wGrey ? mix(diffuseColor.rgb, vec3(luminance(diffuseColor.rgb)), m.wGrey) : diffuseColor.rgb;
    // (wHero: the figure's own shadow, a blot under him that the blurred map is too soft to keep)
    const lit = facing.mul(unshadowed).mul(float(1).sub(m.wHero.mul(0.92)));
    // (wDim: how dark the unlit side goes; 1 in daylight, less where the place itself is dark: a painted place.
    // wFlat: how far the unlit side is one wash, whatever his own colours: 0 in daylight; in a painted place most of
    // the way, so that against the light he is a dark shape and not pale cloth with a dark edge)
    const form = m.wForm.mul(m.wDim);
    const cast = m.wCast.mul(m.wDim);
    const shaded = mix(base, vec3(FLAT), m.wFlat);
    reflectedLight.directDiffuse.addAssign(base.mul(m.wKey.sub(cast)).mul(lit).add(shaded.mul(form.sub(cast)).mul(float(1).sub(facing))));
    // (wLamp: a figure with tones of its own, near a lit lamp: the side of it that faces the lamp takes the lamp's
    // light, whichever way the place's own light falls and wherever the eye is)
    if (m.wLamp) {
      const toLamp = smoothstep(m.wEdge.sub(m.wSoft), m.wEdge.add(m.wSoft), normalView.dot(m.wLampDir).add(b.sub(0.5).mul(0.3)));
      reflectedLight.directDiffuse.addAssign(base.mul(m.wLamp).mul(toLamp));
    }
  }
  indirect(builder) {
    const m = builder.material;
    const base = m.wGrey ? mix(diffuseColor.rgb, vec3(luminance(diffuseColor.rgb)), m.wGrey) : diffuseColor.rgb;
    builder.context.reflectedLight.indirectDiffuse.addAssign(mix(base, vec3(FLAT), m.wFlat).mul(m.wCast.mul(m.wDim)));
    // (wRim: the prince backlit (look.backlit). The light behind him catches the edges of him that turn away from
    // the eye, most where they face up: a thin pale line on his hair, his shoulders and his arms, nothing where he
    // faces the eye. wRim is the light, 0 with no backlit; wRimEdge: how far a face must turn from facing the eye
    // for it to begin and to be whole (0 facing the eye .. 1 edge on), and what the edges that do not face up take)
    if (m.wRim) {
      const graze = float(1).sub(abs(normalView.dot(positionViewDirection)));
      const up = mix(m.wRimEdge.z, float(1), smoothstep(0, 0.7, normalView.y));
      builder.context.reflectedLight.indirectDiffuse.addAssign(m.wRim.mul(smoothstep(m.wRimEdge.x, m.wRimEdge.y, graze)).mul(up));
    }
    // (wTint: a moment's warm light on the prince (look.tint): his own paint times the light's colour on the side of
    // him that faces it, with the wash's wandering edge; wTint is the colour times the strength, 0 with none)
    if (m.wTint) {
      const toward = smoothstep(m.wTintEdge.x, m.wTintEdge.y, normalView.dot(m.wTintDir).add(m.wBlot.sub(0.5).mul(0.3)));
      builder.context.reflectedLight.indirectDiffuse.addAssign(base.mul(m.wTint).mul(toward));
    }
  }
}
class WashMaterial extends THREE.MeshStandardNodeMaterial {
  setupLightingModel() {
    return new WashLightingModel();
  }
}

/* ───────── the world: planned values, painted washes ───────── */
function worldColor(role) {
  const P = positionWorld;
  const N = normalWorld;
  const v = VAL[role];
  const ink = attribute('color', 'vec4');
  const below = ink.x.mul(8); // (metres below an overhang's edge)
  const over = ink.y; // (1 under a real overhang)
  const cav = ink.z; // (how shut in)
  const tone = ink.w; // (this facet's own depth)
  let wash;
  if (role === 'bark') {
    wash = texture(S('bark'), uv()).r; // (along the trunk: u round, v along in 2 m units)
  } else {
    const q = planeUV(P, N);
    const tex = S(v.sheet);
    // (broad: a wash is laid in shapes metres across; at a small scale the sheet reads as an even grain)
    const a = texture(tex, q.mul(1 / 5.5)).r;
    const b = texture(tex, vec2(q.y.negate(), q.x).mul(1 / 11.0).add(0.37)).r;
    const mixer = smoothstep(0.35, 0.65, texture(S('blots'), q.mul(1 / 17.0).add(0.11)).r);
    wash = mix(a, b, mixer);
  }
  // the plan: a top pale, a wall a middle wash, an underside near black
  const up = smoothstep(0.45, 0.8, N.y);
  const down = under(-0.55, -0.2, N.y);
  let d = mix(float(v.wall), float(v.top), up);
  d = d.add(wash.sub(0.35).mul(v.k)).add(tone.sub(0.5).mul(role === 'rock' ? 0.26 : 0.12)); // (rock: each stone its own depth)
  d = mix(d, float(0.9), down.mul(0.85));
  // the wash pools toward shut-in corners (a gradient inside a facet), and crevices go near black; the stair's own
  // corners, which are all corners, stay a wash
  d = d.add(cav.mul(role === 'rock' ? 0.42 : 0.22));
  d = role === 'stair' ? max(d, smoothstep(0.3, 0.85, cav).mul(0.7)) : max(d, smoothstep(0.1, 0.42, cav).mul(0.94));
  // drips: only under a real overhang, the cliff's sheet of running ink, strongest just under the edge
  if (role === 'rock' || role === 'ground') { // (natural rock only; built stone does not run)
    const q = planeUV(P, N);
    const run = texture(S('cliff'), vec2(q.x.mul(1 / 2.6), P.y.mul(1 / 6.0))).r;
    const reach = under(0.2, 2.8, below.sub(run.mul(1.5)));
    // (in patches, where the water found its way: never an even row of streaks)
    const where = smoothstep(0.42, 0.7, texture(S('blots'), vec2(q.x, P.y).mul(1 / 6.5).add(0.53)).r);
    d = d.add(smoothstep(0.35, 0.9, run).mul(0.4).mul(reach).mul(over).mul(where)); // (a darker run inside the wash, never a bar laid on it)
  }
  // the far ground is left bare: a painter does not wash the ground out to its far edge, the paper there is the mist
  let bare = float(0);
  if (role === 'ground') {
    const away = length(cameraPosition.sub(P));
    const lift = texture(S('blots'), P.xz.mul(1 / 9.0).add(0.29)).r.sub(0.5).mul(5.0);
    bare = smoothstep(9.0, 19.0, away.add(lift)).mul(up);
    d = d.mul(float(1).sub(bare.mul(0.85)));
  }
  // (all of it on the warm paper, the ground and the stair on the warmest: the greys are ink, never a cool grey paint)
  const paper = vec3(...lin(role === 'ground' || role === 'stair' ? [0.87, 0.82, 0.7] : [0.84, 0.8, 0.71]));
  let col = inked(mix(paper, vec3(...lin(MIST)), bare), d);
  // (stone is washed with ink that has a little indigo in it: its middle tones turn cool on the warm paper)
  if (role === 'rock' || role === 'stone') col = col.mul(mix(vec3(1), vec3(0.9, 0.97, 1.08), smoothstep(0.08, 0.4, d).mul(under(0.6, 0.95, d))));
  return col;
}

/* ───────── the look ───────── */
export function makeWashLook({ renderer, camera, picture }) {
  const keyLum = uniform(1);
  const keyDirView = uniform(new THREE.Vector3(0, 1, 0));
  const accent = uniform(new THREE.Color(ACCENT));
  const time = uniform(0);
  // the figure's own shadow: a blot on whatever lies near his feet, drawn out away from the sun (the blurred shadow
  // map, which gives every other shadow its bleeding edge, is too soft to keep a thing as thin as he is)
  const heroAt = uniform(new THREE.Vector3(0, -1000, 0));
  const shadeDir = uniform(new THREE.Vector2(0, 1));
  const shadeLen = uniform(0.9);
  const shadeWide = uniform(0.3); // (half its width, metres)
  const shadeThin = uniform(0); // (how much of its depth is gone by its far end: 0 an even blot, 1 a streak that dies away)
  const heroShade = (blot, at = positionWorld) => {
    const positionWorld = at; // (a material's own point, or the world point under a pixel of the picture: a scene)
    const rel = positionWorld.xz.sub(heroAt.xz);
    const along = dot(rel, shadeDir);
    const across = dot(rel, vec2(shadeDir.y.negate(), shadeDir.x));
    const a = along.sub(shadeLen.mul(0.5)).div(shadeLen.mul(0.5).add(0.2));
    const b = across.div(shadeWide);
    const level = under(0.3, 0.8, abs(positionWorld.y.sub(heroAt.y)));
    const away = float(1).sub(shadeThin.mul(smoothstep(0.1, 1.0, along.div(shadeLen))));
    return under(0.5, 1.2, a.mul(a).add(b.mul(b)).add(blot.sub(0.5).mul(0.6))).mul(level).mul(away);
  };
  // his feet's own pool (a scene; FIG.foot): a soft round right under him, with the wash's own wandering edge. The
  // picture lays his shadow shadeDeep deep, so this is given over that: at its heart footDeep of the painting's light
  const footWide = uniform(0.55);
  const footDeep = uniform(0);
  const heroFoot = (blot, at) => {
    const rel = at.xz.sub(heroAt.xz);
    const level = under(0.3, 0.8, abs(at.y.sub(heroAt.y)));
    return under(0.1, 1.0, dot(rel, rel).div(footWide.mul(footWide)).add(blot.sub(0.5).mul(0.4))).mul(level).mul(footDeep.div(paintShade));
  };
  const made = new Map();
  let hero = null;
  const wornSeen = new WeakSet(); // (what he has on that the look has dressed: update())
  let water = []; // { x, z, r } of each pool of the chapter being staged (its water material is built from them)
  // what each staged chapter needs set when it is the one on screen: { painted, paint, sun, backdrop, water, air }
  const staged = new Map();
  let cur = null;
  // the figure as a place lights him: how dark his unlit side goes (1 in daylight), how far the light wraps round him
  // (a rim), and the colour of his lit side; and how deep his shadow is laid on a painted place
  const figDim = uniform(new THREE.Vector3(1, 1, 1));
  const figWrap = uniform(0);
  const figKey = uniform(new THREE.Vector3(1.0, 0.99, 0.96));
  const figFlat = uniform(0);
  const figBack = uniform(0);
  const figRim = uniform(new THREE.Vector3(0, 0, 0)); // (backlit: the light behind him on his edges, FIG.backlit.rim)
  const figRimEdge = uniform(new THREE.Vector3(0.62, 0.9, 0.12)); // (FIG.backlit.rimFrom, rimTo, rimSide)
  // (his tunic's own: FIG.pale)
  const figDimPale = uniform(new THREE.Vector3(1, 1, 1));
  const figFlatPale = uniform(0);
  // (and what he carries between his tunic and his trousers: FIG.mid)
  const figDimMid = uniform(new THREE.Vector3(1, 1, 1));
  const figFlatMid = uniform(0);
  // (his boots' own: FIG.boot)
  const figDimBoot = uniform(new THREE.Vector3(1, 1, 1));
  const figFlatBoot = uniform(0);
  // (a moment's warm light on him, look.tint: its colour times its strength, where it is, where its lit side ends)
  const figTint = uniform(new THREE.Vector3(0, 0, 0));
  const figTintDir = uniform(new THREE.Vector3(0, -0.707, 0.707));
  const figTintEdge = uniform(new THREE.Vector2(0.05, 0.55));
  // Every other figure has tones of its own (figure(root, opts)): what the place does to it where IT stands, worked
  // out for each in update() (figuresUpdate). A figure's meshes share their materials with its like (one sleeper's
  // clothes are every sleeper's), so its tones are not the material's but the mesh's: these uniforms are set for each
  // object as it is drawn, from the record its mesh has (figOf). A mesh with none takes the prince's.
  const FIGS = new Set(); // the records: figure()
  const figOf = new WeakMap(); // a figure's root, each of its meshes and the wash under it -> its record
  const SCENES = new Set(); // (every staged chapter's scene: a figure in one that is not on screen is left alone)
  // (a record is listed while its figure stands in some scene; one taken out of every scene and left out is let go,
  // so the figure itself can be, and listed again the moment it is drawn: recOf)
  const relist = (r) => {
    FIGS.add(r);
    r.listed = true;
    r.gone = 0;
    r.fresh = true;
  };
  const recOf = (object) => {
    const r = figOf.get(object);
    if (r && !r.listed) relist(r);
    return r;
  };
  const ownDim = uniform(new THREE.Vector3(1, 1, 1)).onObjectUpdate(({ object }) => recOf(object)?.dim ?? figDim.value);
  const ownDimPale = uniform(new THREE.Vector3(1, 1, 1)).onObjectUpdate(({ object }) => recOf(object)?.dimPale ?? figDimPale.value);
  const ownKey = uniform(new THREE.Vector3(1.0, 0.99, 0.96)).onObjectUpdate(({ object }) => figOf.get(object)?.key ?? figKey.value);
  const ownFlat = uniform(0).onObjectUpdate(({ object }) => figOf.get(object)?.flat ?? figFlat.value);
  const ownFlatPale = uniform(0).onObjectUpdate(({ object }) => figOf.get(object)?.flatPale ?? figFlatPale.value);
  const ownDimMid = uniform(new THREE.Vector3(1, 1, 1)).onObjectUpdate(({ object }) => recOf(object)?.dimMid ?? figDimMid.value);
  const ownFlatMid = uniform(0).onObjectUpdate(({ object }) => figOf.get(object)?.flatMid ?? figFlatMid.value);
  const ownGrey = uniform(0).onObjectUpdate(({ object }) => figOf.get(object)?.grey ?? 0);
  const NO_LAMP = new THREE.Vector3(0, 0, 0), LAMP_UP = new THREE.Vector3(0, 1, 0);
  const ownLamp = uniform(new THREE.Vector3(0, 0, 0)).onObjectUpdate(({ object }) => figOf.get(object)?.lamp ?? NO_LAMP);
  const ownLampDir = uniform(new THREE.Vector3(0, 1, 0)).onObjectUpdate(({ object }) => figOf.get(object)?.lampDir ?? LAMP_UP);
  const figsFresh = () => {
    for (const r of FIGS) r.fresh = true;
  };
  const paintShade = uniform(0.62);
  let shadeMost = 1.7; // (the longest his shadow is drawn, metres)
  // the place's own cloud: gone this near the eye and whole from that far (metres), and how soft its outline is
  const cloudClear = uniform(new THREE.Vector2(...CLOUD.clear));
  const cloudEdge = uniform(CLOUD.edge);
  // a painted place: the shade its file (or FIG) gives him, the place's hue, the shade he has now (taken down by the
  // paint under him), that paint as last read, and where he last was
  let figK0 = 1;
  let figHue = [1, 1, 1];
  let figHue0 = [1, 1, 1]; // (the place's own, before the ground under a figure has its say)
  let figK = 1;
  let figSet = true; // (just staged or set down: no easing from where he was)
  let figLifted = false; // (a scene: his dark side is lifted off a dark ground, FIG.apart)
  let figBacklit = 0; // (a moment's own: he stands dark against a light behind him, look.backlit)
  let figBehind = null; // (the middle lightness of the painting behind him, as last read)
  let figApart = null; // (how many of the nine points behind him his dark shape stands apart from, as last read)
  const figRight = new THREE.Vector3();
  let footPaint = null;
  const lastAt = new THREE.Vector3(0, -1000, 0);
  const lastEye = new THREE.Vector3(0, -1000, 0);
  const clip = new THREE.Vector4();
  const viewProj = new THREE.Matrix4();
  const lin1 = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  const enc1 = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
  // (what the screen shows of his dark side for a shade k, and the shade that shows a lightness: FIG.shown)
  const shownOf = (k) => enc1(FIG.shown * Math.max(0, k));
  const shadeFor = (v) => lin1(Math.max(0, v)) / FIG.shown;
  // The longest his shadow can be drawn, up to `len`, with its far end still inside the picture. With the camera
  // close behind him and the light ahead it would run off the bottom of the frame. Never shorter than the pool at
  // his feet. (0.2: the blot's soft end lies that far beyond its length.)
  function insidePicture(len) {
    const p = heroAt.value;
    const s = shadeDir.value;
    const m = 1 - 2 * FIG.inside;
    const fits = (l) => {
      clip.set(p.x + s.x * (l + 0.2), p.y, p.z + s.y * (l + 0.2), 1).applyMatrix4(viewProj);
      return clip.w > 0.05 && Math.abs(clip.x) < m * clip.w && Math.abs(clip.y) < m * clip.w;
    };
    camera.updateMatrixWorld(); // (the camera has moved this frame already, and is drawn from only after this)
    viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const least = Math.min(0.45, len);
    if (fits(len) || !fits(least)) return fits(len) ? len : least;
    let lo = least;
    let hi = len;
    for (let i = 0; i < 7; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) lo = mid;
      else hi = mid;
    }
    return lo;
  }
  const UP = new THREE.Vector3(0.12, 1, 0.08).normalize(); // (a painted place that names no light: from above)
  const tmp = new THREE.Vector3();
  const tmp2 = new THREE.Vector3();
  const toneOut = new THREE.Color(); // (toneAt's answer)
  const figToneOut = new THREE.Color(); // (figureTone's answer)
  const ONE = [1, 1, 1];
  const LAMP = [1.0, 0.74, 0.42]; // (a flame's light, where a lamp names no tone of its own)
  let figHour = 1; // how much of the day's light the hour leaves on his lit side (a scene)
  // lights the figure carries (glow()): how far each shines, 0..1
  const GLOW = { heart_gold: uniform(0), pearl: uniform(0) };
  // (the gold's light is a little warmer than the gold itself, 0.78 0.61 0.27: laid thin on a near-black floor that
  // gold read as olive)
  const GLOW_TONE = { heart_gold: [0.84, 0.58, 0.24], pearl: [0.95, 0.94, 0.9] };
  // (the meshes that wear a shining material, and which of the two lights shows in the picture now)
  const CARRY = { heart_gold: new Set(), pearl: new Set() };
  let glowTop = null;
  const inScene = (o) => {
    for (; o; o = o.parent) {
      if (!o.visible) return false;
      if (o.isScene) return true;
    }
    return false;
  };
  const isUnder = (o, root) => {
    for (; o; o = o.parent) if (o === root) return true;
    return false;
  };
  const RIP = 10;
  const rip = Array.from({ length: RIP }, () => uniform(new THREE.Vector4(0, 0, -100, 0)));
  let ripNext = 0;
  let ripWait = 0;
  // cast shadows from a blurred (variance) map, so the blot can cut a wet edge out of the blur
  renderer.shadowMap.type = THREE.VSMShadowMap;

  function addRipple(x, z, s) {
    rip[ripNext].value.set(x, z, time.value, s);
    ripNext = (ripNext + 1) % RIP;
  }

  function waterMaterial() {
    const P = positionWorld.xz;
    const sheetD = texture(S('water'), P.mul(1 / 5.5)).r;
    const blot = texture(S('blots'), P.mul(1 / 2.6)).r;
    const wob = blot.sub(0.5).mul(0.1);
    const brk = smoothstep(0.25, 0.7, texture(S('blots'), P.mul(1 / 3.1).add(0.5)).r); // (whole arcs of a ring lost)
    const ring = (cx, cz, t0, s, speed, life) => {
      const age = time.sub(t0);
      const r = length(P.sub(vec2(cx, cz))).add(wob);
      const R = age.mul(speed);
      const w = float(0.09).add(age.mul(0.04)).mul(blot.mul(1.3).add(0.4)); // (a brushed ring: thick and thin round it)
      const band = under(w.mul(0.2), w, abs(r.sub(R))).add(under(w.mul(0.2), w, abs(r.sub(R.mul(0.62)))).mul(0.6));
      return band.mul(s).mul(exp(age.div(life).negate())).mul(step(0.0, age));
    };
    let rings = float(0);
    for (const u of rip) rings = rings.add(ring(u.x, u.y, u.z, u.w, 0.7, 3.2));
    for (const [k, w] of water.entries()) {
      for (let j = 0; j < 3; j++) {
        const a = j * 2.1 + k;
        const cx = w.x + Math.cos(a) * w.r * 0.45, cz = w.z + Math.sin(a) * w.r * 0.45;
        const period = 5.5 + j * 1.3;
        const t0 = time.sub(mod(time.add(j * 1.9), period));
        rings = rings.add(ring(cx, cz, t0, 0.7, 0.35, 3.4));
      }
    }
    rings = rings.mul(mix(0.1, 1.0, brk));
    // lighter toward the rim, where the ink thins on the paper
    let bloom = float(0);
    for (const w of water) bloom = bloom.max(smoothstep(w.r * 0.6, w.r * 1.02, length(P.sub(vec2(w.x, w.z))).add(blot.sub(0.5).mul(w.r * 0.25))));
    // (black water: the sheet only moves it; the rings and the rim are where the ink thins)
    let d = sheetD.mul(0.45).add(0.5).sub(bloom.mul(0.3)).sub(rings.clamp(0, 1).mul(0.5));
    // his dark reflection under him
    d = d.add(under(0.4, 1.15, length(P.sub(heroAt.xz)).div(0.55).add(blot.sub(0.5).mul(0.5))).mul(0.25));
    // the shore: the water gives out unevenly before the basin's round rim, never along a ruled circle
    const slow = texture(S('blots'), P.mul(1 / 6.3).add(0.23)).r;
    let off = float(10);
    for (const w of water) off = off.min(length(P.sub(vec2(w.x, w.z))).div(w.R));
    const shore = smoothstep(0.8, 0.97, off.add(slow.sub(0.5).mul(0.24)));
    d = mix(d, sheetD.mul(0.18).add(0.08), shore.mul(0.92));
    const m = new THREE.MeshBasicNodeMaterial({ fog: false });
    m.colorNode = inked(vec3(...lin(PAPER)), d);
    m.name = 'ink_water';
    return m;
  }

  function washMaterial(src, role) {
    const p = PAL[role] || PAL.cloth;
    const m = new WashMaterial();
    m.name = src.name;
    m.side = src.side;
    m.roughness = 1;
    m.metalness = 0;
    const world = WORLD.has(role);
    const onThing = role === 'needles' || /(^|_)accent$/.test(src.name.toLowerCase().split('.')[0]);
    const anchor = world || onThing ? positionWorld : positionLocal.mul(6.0);
    m.wBlot = blotAt(anchor.xz.add(anchor.y.mul(0.7)), world || onThing ? 1 / 2.2 : 1 / 1.6);
    m.wEdge = float(p.edge ?? (world ? 0.04 : 0.0));
    m.wSoft = float(world ? 0.08 : 0.16);
    m.wKey = vec3(1.0, 0.99, 0.96);
    m.wForm = vec3(p.form ?? SHADE.form).mul(vec3(0.97, 0.98, 1.03));
    m.wCast = vec3(p.cast ?? SHADE.cast).mul(vec3(0.95, 0.97, 1.05));
    m.wKeyLum = keyLum;
    m.wDim = float(1); // (the figure's own are set in decorate: figDim, figWrap, figKey, figFlat, figBack)
    m.wWrap = float(0);
    m.wFlat = float(0);
    m.wBack = float(0);
    m.wHero = world ? heroShade(m.wBlot) : float(0);
    if (world) {
      m.colorNode = worldColor(role);
    } else if (role === 'needles') {
      // a painted cluster of needles on each card: its ink is its alpha
      const a = texture(S('needles'), uv()).a;
      // (each card its own load of ink, from a pale grey dab to black: the baked tone of its face)
      m.colorNode = inked(vec3(...lin(PAPER)), attribute('color', 'vec4').w.mul(0.5).add(0.4).add(a.mul(0.2)));
      m.opacityNode = a;
      m.alphaTest = 0.32;
      m.side = THREE.DoubleSide;
    } else if (role === 'gold') {
      const gold = vec3(...new THREE.Color(GOLD).toArray());
      m.colorNode = mix(vec3(0.3, 0.24, 0.15), gold, 0.75);
      const r = dot(reflectView, keyDirView).clamp(0, 1);
      m.emissiveNode = gold.mul(pow(r, 28).mul(1.6).add(pow(r, 5).mul(0.25)));
    } else {
      // the figure (and the accent on things): a flat wash, mottled by a blot, darker toward its turning edges. The
      // pigment: the accent for the accent; else the material's own painted texture; else the wash for the name. The
      // bundle is pale whatever its texture says (his lightest thing).
      let c = vec3(...new THREE.Color(p.c).toArray());
      if (p.own && !src.map && src.color) c = vec3(src.color.r, src.color.g, src.color.b);
      if (role === 'accent') {
        c = mix(vec3(luminance(accent)), accent, onThing ? 0.8 : 1.0).max(0).mul(onThing ? 0.6 : 0.78);
      } else if (src.map) {
        const tex = texture(src.map, uv()).rgb;
        c = role === 'bundle' ? mix(tex, c, 0.75) : tex;
      }
      // (the figure: a broad, soft mottle, a wash's own unevenness over a hand's breadth; a fine one reads as speckle)
      const mot = onThing ? m.wBlot.sub(0.5) : blotAt(anchor.xz.add(anchor.y.mul(0.7)), 1 / 5.5).sub(0.5);
      const mottle = role === 'bundle' ? 0.08 : src.map && !onThing && role !== 'accent' ? 0.14 : 0.22;
      let col = c.mul(float(1).add(mot.mul(mottle))).mul(edgeDark(role === 'bundle' ? 0.12 : onThing ? 0.3 : 0.42));
      if (onThing) {
        // (a thing's accent is old paint on timber: worn through in patches to the grey wood, the grain dark through
        // what is left, its crevices dark; never a flat sign colour)
        const ink = attribute('color', 'vec4');
        const q = planeUV(positionWorld, normalWorld);
        const grain = texture(S('bark'), q.mul(vec2(1 / 1.5, 1 / 0.6))).r;
        const worn = texture(S('blots'), q.mul(1 / 1.7).add(0.4)).r;
        const paint = smoothstep(0.14, 0.42, worn.sub(grain.mul(0.18))).mul(0.94);
        const timber = inked(vec3(...lin([0.84, 0.8, 0.71])), grain.mul(0.4).add(0.3));
        col = mix(timber, col.mul(float(1).sub(grain.mul(0.5))), paint).mul(float(1).sub(smoothstep(0.1, 0.45, ink.z).mul(0.8)));
      }
      m.colorNode = col;
      // (the light catching on his robe; and what shines of itself: the gold at his heart, the pearl)
      if (p.glint) m.emissiveNode = c.mul(pow(dot(reflectView, keyDirView).clamp(0, 1), 22).mul(p.glint));
      if (p.light) {
        m.colorNode = col.mul(p.rest);
        m.emissiveNode = c.mul(GLOW[p.light].mul(p.full).add(p.rest * 0.4));
      }
    }
    if (role === 'eyeWhite' || role === 'iris' || role === 'pupil') {
      const catchDir = normalize(vec3(-0.32, 0.42, 0.85));
      m.emissiveNode = vec3(0.86, 0.84, 0.8).mul(smoothstep(0.95, 0.965, dot(normalView, catchDir)));
    }
    return m;
  }

  // a painted thing: its own paint and nothing else (unlit, no vertex colour, no fog), the figure's shadow laid on it
  // as a dark wash whose edge is a blot's. It tells the picture it is painted (alpha 0.75). `sky` is the place's own
  // distance: behind everything, written into no depth, so nothing mists it and nothing is hidden by it.
  function paintedMaterial(src, role) {
    const m = new THREE.MeshBasicNodeMaterial({ fog: false });
    m.name = src.name;
    m.side = src.side;
    m.vertexColors = false;
    const sky = role === 'sky';
    const cloud = role === 'cloud';
    let col = vec3(...src.color.toArray());
    let a = null;
    if (src.map) {
      src.map.anisotropy = 8; // (a floor seen along its length)
      const t = texture(src.map, uv());
      col = t.rgb.mul(col);
      a = t.a;
    }
    if (!sky && !cloud) {
      const blot = blotAt(positionWorld.xz.add(positionWorld.y.mul(0.7)), 1 / 2.2);
      col = col.mul(float(1).sub(heroShade(blot).mul(paintShade)));
    }
    m.colorNode = col;
    if (src.transparent || cloud) {
      // a see-through card (a sheet of mist, a brush stroke, a cut-out tree): laid over what is behind it, whose mark
      // it leaves as it is (the mark lives in the alpha, so the card's own alpha is kept out of it); into no depth
      m.transparent = true;
      m.depthWrite = false;
      let op = (a ?? float(1)).mul(src.opacity);
      if (cloud) {
        // the place's own cloud, sculpted (a bank the thrones stand in): see-through in the same way whatever its file
        // says, and mist to walk into: nothing of it near the eye, all of it from a way off; and soft at its outline,
        // where its form turns away from the eye (a sculpted bank with a cut edge is a white rock)
        const near = smoothstep(cloudClear.x, cloudClear.y, length(positionWorld.sub(cameraPosition)));
        const facing = abs(dot(normalize(normalView), positionViewDirection));
        const soft = mix(float(1), smoothstep(0, cloudEdge.max(1e-3), facing), step(1e-3, cloudEdge));
        op = op.mul(near).mul(soft);
      }
      m.opacityNode = op;
      m.blending = THREE.CustomBlending;
      m.blendSrc = THREE.SrcAlphaFactor;
      m.blendDst = THREE.OneMinusSrcAlphaFactor;
      m.blendSrcAlpha = THREE.ZeroFactor;
      m.blendDstAlpha = THREE.OneFactor;
    } else {
      // (paint with holes cut in it keeps them, and carries the mark where it is kept)
      if (src.alphaTest > 0) (m.alphaTest = src.alphaTest), (m.opacityNode = a ?? float(1));
      m.outputNode = vec4(output.rgb, PAINTED);
    }
    if (sky) m.depthWrite = false;
    m.userData.painted = true;
    // (what its paint is, for whoever asks what he stands on: underfoot.js. `solid`: nothing seen through it, no
    // holes cut in it, and not the sky)
    m.userData.paint = { map: src.map ?? null, color: src.color.clone(), solid: !sky && !cloud && !src.transparent && !(src.alphaTest > 0) };
    if (cloud) {
      m.userData.cloud = true;
      m.userData.sides = src.side; // (as its file has it: both sides are laid only where the file's material has two)
    }
    return m;
  }
  // A cloud's far side: laid only while the eye is inside the cloud's own box (a little room added). From outside,
  // the faces turned to the eye are all there is to see of a cloud, and the far side of a closed bank, which a bake
  // can only fill, showed through wherever the near side thinned.
  const CLOUDS = new Set();
  const cloudRoom = new THREE.Vector3(0.5, 0.5, 0.5);
  function cloudSides() {
    for (const o of CLOUDS) {
      const m = o.material;
      if (m.userData.sides !== THREE.DoubleSide) continue;
      let box = o.userData.cloudBox;
      if (!box) {
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        o.updateWorldMatrix(true, false);
        box = o.userData.cloudBox = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld).expandByVector(cloudRoom);
      }
      const want = box.containsPoint(camera.position) ? THREE.DoubleSide : THREE.FrontSide;
      if (m.side !== want) {
        m.side = want;
        m.needsUpdate = true;
      }
    }
  }

  // a mesh with no baked vertex colour gets one: no overhang, open, a middle tone
  function inkFallback(o) {
    const g = o.geometry;
    if (g.attributes.color?.itemSize === 4) return;
    const n = g.attributes.position.count;
    const c = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) c.set([1, 0, 0, 0.5], i * 4);
    g.setAttribute('color', new THREE.BufferAttribute(c, 4));
  }

  function dressMesh(o, paintAll = false) {
    const one = (src) => {
      if (!src || !(src.isMeshStandardMaterial || src.isMeshPhysicalMaterial) || src.wireframe) return src;
      const role = washRole(src.name);
      if (PAL[role]?.light) CARRY[PAL[role].light].add(o);
      if (paintAll || paintedName(src.name) || role === 'cloud') {
        o.castShadow = false;
        o.receiveShadow = false;
        if (role === 'cloud') {
          // (each cloud its own material: which of its sides are laid depends on where the eye is to it)
          CLOUDS.add(o);
          return paintedMaterial(src, role);
        }
        if (!made.has(src)) made.set(src, paintedMaterial(src, role));
        if (role === 'sky') (o.renderOrder = -5), (o.frustumCulled = false);
        return made.get(src);
      }
      if (WORLD.has(role) || /(^|_)accent$/.test(src.name.toLowerCase().split('.')[0])) inkFallback(o);
      if (made.has(src)) return made.get(src);
      const m = role === 'water' ? null : washMaterial(src, role);
      if (m) made.set(src, m);
      return m || src;
    };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
  }

  /* the paper sky, and the painted distance */
  // (in a painted place it is only what shows where the place's own sky does not reach: its bright tone, plain)
  function paperSky(tone = null) {
    const geo = new THREE.SphereGeometry(250, 32, 16);
    if (tone) {
      const plain = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false, fog: false });
      plain.colorNode = vec3(...lin(tone));
      plain.outputNode = vec4(output.rgb, PAINTED);
      const mesh = new THREE.Mesh(geo, plain);
      mesh.name = 'backdrop_paper';
      mesh.renderOrder = -10;
      mesh.frustumCulled = false;
      return mesh;
    }
    const dir = normalize(positionLocal);
    const paper = vec3(...lin(PAPER));
    // (the blots read from their blurred levels: soft blooms in wet paper, never grit)
    const big = texture(S('blots'), dir.xz.mul(0.9).add(dir.y.mul(0.4))).level(4).r;
    let col = paper.mul(float(1).sub(smoothstep(0.05, 0.55, dir.y).mul(0.05)).add(big.sub(0.5).mul(0.04)));
    // the blush: one wet bloom of the accent, high and to one side, feathered wide (no bands, no cut edges)
    const toBloom = dot(dir, normalize(vec3(0.9, 0.45, -0.35)));
    const soft = texture(S('blots'), dir.xz.mul(0.6).add(dir.y.mul(0.5))).level(5).r;
    const blush = smoothstep(0.74, 1.02, toBloom.add(soft.sub(0.5).mul(0.3))).mul(smoothstep(0.02, 0.3, dir.y));
    col = mix(col, mix(paper, accent, 0.7).mul(0.97), blush.mul(0.55));
    col = mix(vec3(...lin(MIST)), col, smoothstep(-0.03, 0.05, dir.y));
    const mat = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false, fog: false });
    mat.colorNode = col;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'backdrop';
    mesh.renderOrder = -10;
    mesh.frustumCulled = false;
    return mesh;
  }
  const EYE = 1.6;
  const deg = Math.PI / 180;
  // a painted sheet round the place at R metres, from loDeg to hiDeg above the eye (at the place's centre), repeated
  // `rep` times round (mirrored, so no seam), laid on as ink (density times `ink`)
  function layer(name, R, loDeg, hiDeg, rep, ink, order, mist = false) {
    const lo = R * Math.tan(loDeg * deg) + EYE;
    const hi = R * Math.tan(hiDeg * deg) + EYE;
    const geo = new THREE.CylinderGeometry(R, R, hi - lo, 96, 1, true);
    geo.translate(0, (hi + lo) / 2, 0);
    const mat = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, fog: false });
    const t = sheet(name, { clampT: true }); // (the sheets are made to join round the ring: paintkit.py wrap_x)
    // repeats round the ring: as many as keep the painting at its own shape (read from the sheet once it has loaded),
    // never fewer than `rep`
    const repU = uniform(rep);
    t.userData.onLoad.push((tx) => {
      const asp = tx.image.width / tx.image.height;
      repU.value = Math.max(rep, Math.round((2 * Math.PI * R) / ((hi - lo) * asp)));
    });
    const q = uv().mul(vec2(repU, 1));
    if (mist) {
      const s = texture(t, q);
      // (LA: grey = the cloud's own shading, alpha = where the cloud is)
      // its shading thins to plain mist at the foot (where the picture's own low mist takes over) and the sheet
      // itself thins out at its top edge: no ruled line at either end
      const v = uv().y;
      mat.colorNode = inked(vec3(...lin(MIST)), s.r.mul(0.5).mul(smoothstep(0.0, 0.4, v)));
      mat.opacityNode = s.a.mul(float(1).sub(smoothstep(0.86, 1.0, v)));
    } else {
      // (a straight law keeps the painting's own gradients, where a saturating one made even grey cut-outs; a cool
      // grey, so the distance sits back from the warm blacks of the yard)
      const d = texture(t, q).r;
      const a = d.mul(ink).clamp(0, 1);
      // its foot stands in cloud: a veil of mist that thickens downward, its top edge a blot's (so the peaks rise out
      // of a sea of cloud and nothing behind shows under them)
      const v = uv().y;
      const edge = texture(S('blots'), q.mul(vec2(0.5, 0.35))).level(3).r.sub(0.5).mul(0.22);
      const veil = under(0.16, 0.5, v.add(edge)).mul(0.9);
      const inkC = vec3(...lin([0.2, 0.215, 0.235]));
      const both = a.add(veil).sub(a.mul(veil));
      mat.colorNode = mix(vec3(...lin(MIST)), inkC, a.mul(float(1).sub(veil.mul(0.75))).div(both.max(0.001)).clamp(0, 1));
      mat.opacityNode = both;
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = `distance_${name}`;
    mesh.renderOrder = order;
    mesh.frustumCulled = false;
    return mesh;
  }
  const distance = () => [
    // (all inside the camera's 300 m: a ring at 300 was cut by the far plane into a pale false peak)
    layer('far.jpg', 235, -4, 9, 3, 0.62, -9),
    layer('mist.png', 200, -14, 3, 2, 1, -8, true),
    layer('near.jpg', 150, -15, 17, 3, 0.82, -7),
    layer('mist.png', 95, -22, 1, 3, 1, -6, true),
  ];

  // the bright part of a painting, as one tone (sRGB): the mean of its brightest eighth (its unpainted corners are black)
  function brightTone(tex) {
    try {
      const img = tex?.image;
      if (!img?.width) return null;
      const n = 48;
      const c = document.createElement('canvas');
      c.width = c.height = n;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0, n, n);
      const d = g.getImageData(0, 0, n, n).data;
      const px = [];
      for (let k = 0; k < d.length; k += 4) px.push([d[k] / 255, d[k + 1] / 255, d[k + 2] / 255]);
      const lum = (c3) => 0.2126 * c3[0] + 0.7152 * c3[1] + 0.0722 * c3[2];
      px.sort((a, b) => lum(b) - lum(a));
      const top = px.slice(0, px.length >> 3);
      const tone = [0, 1, 2].map((k) => top.reduce((sum, c3) => sum + c3[k], 0) / top.length);
      return lum(tone) > 0.08 ? tone : null;
    } catch {
      return null;
    }
  }

  // sets what belongs to the chapter on screen: the figure's light, and the air
  function apply(st) {
    cur = st;
    const painted = !!st?.painted;
    // (the place's own colour of light: its bright tone, brought to full strength)
    const t = painted && st.air?.tone ? lin(st.air.tone) : null;
    const top = t ? Math.max(...t, 1e-3) : 1;
    const hue = t ? t.map((v) => v / top) : [1, 1, 1];
    // his unlit side goes as dark as the place says, and takes the place's warmth whole (a grey doll in a brown
    // painting reads pasted on; the figure in the hall's painting is the hue of its haze, only dark); his lit side
    // takes half of it
    const k = painted ? st.paint.shade ?? FIG.shade : 1;
    figDim.value.set(...hue.map((v) => k * v));
    // (update() takes him down from there by the paint he stands on)
    figK0 = figK = k;
    figHue = hue;
    figHue0 = hue;
    figSet = true;
    figsFresh();
    figHour = 1;
    footPaint = null;
    figLifted = false;
    figBehind = figApart = null;
    figWrap.value = painted ? FIG.rim : 0;
    figKey.value.set(...(t ? hue.map((v) => 0.5 + 0.5 * v) : [1.0, 0.99, 0.96]));
    figFlat.value = painted ? st.paint.flat ?? FIG.flat : 0;
    const kPale = painted ? Math.max(k, FIG.pale.least) : 1;
    figDimPale.value.set(...hue.map((v) => kPale * (1 + (v - 1) * FIG.pale.hue)));
    figFlatPale.value = Math.min(figFlat.value, FIG.pale.flat);
    const kMid = painted ? Math.max(k, FIG.mid.least) : 1;
    figDimMid.value.set(...hue.map((v) => kMid * (1 + (v - 1) * FIG.mid.hue)));
    figFlatMid.value = Math.min(figFlat.value, FIG.mid.flat);
    const kBoot = painted ? Math.min(1, Math.max(k, (kPale * FIG.boot.least) / FIG.pale.least)) : 1;
    figDimBoot.value.set(...hue.map((v) => kBoot * (1 + (v - 1) * FIG.boot.hue)));
    figFlatBoot.value = Math.min(figFlat.value, FIG.boot.flat);
    figBack.value = painted ? FIG.back : 0;
    // his shadow on paint: a narrower, longer wash that dies away from his feet (in daylight: the blot it was)
    shadeWide.value = painted ? FIG.wide : 0.3;
    shadeThin.value = painted ? FIG.thin : 0;
    shadeMost = painted ? FIG.most : 1.7;
    paintShade.value = FIG.deep;
    // (the place's own cloud: its file's distances and softness, or the look's)
    const cl = painted ? st.paint.cloud : null;
    cloudClear.value.set(...(cl?.clear ?? CLOUD.clear));
    cloudEdge.value = cl?.edge ?? CLOUD.edge;
    picture.shot?.(st?.shot ? { tex: st.shot.tex, size: st.shot.size, win: st.shot.win, sheet: SHOT.sheet, paper: st.shot.paper ?? null, airTone: !!st.airTone, live: st.live, living: st.shot.living ?? null, lights: st.lamps, tone: st.toneA, toneTo: st.toneB, toneMix: st.toneMix } : null);
    lampsNow(st);
    // (the ink layer the washes under the figures lie in is made now, behind the fade, not at their first frame)
    if (st?.shot && inkTo?.ready) {
      for (const r of FIGS) {
        if (!r.skinned || r.opts.under === false || sceneOf(r.root) !== st.scene) continue;
        inkTo.ready(['under']);
        break;
      }
    }
    picture.air?.(painted ? st.air : null);
    // (and a finer line round him: in a painted place he is a dark shape, and a heavy line round a dark shape is a halo;
    // his outline a wash's soft edge: beside paint, a cut edge is the one stair-stepped thing in the picture)
    picture.figure?.(painted ? { line: FIG.line, lost: FIG.lost, spill: FIG.spill, soft: FIG.soft, ink: FIG.ink, close: FIG.close } : null);
    // (the sheet over a painted place: an even grain, as the paper under a painting has)
    picture.grain?.(painted ? (st.shot ? { ...SHEET, wobble: SHOT.wobble } : SHEET) : null);
  }

  // What a scene's figure stands on, read from the painting itself: the painting's pixels under nine points of the
  // ground round his feet (his own, four at 0.35 m and four at 0.8 m, as underfoot.js takes them), each seen from the
  // painter's eye. `round`: the middle lightness of those that fall inside the painting, as the screen shows it, or
  // null; `hue`: their mean colour, brought to full strength (the warmth of the ground he stands on), or null.
  // A scene's hours. A tone as the picture takes it, by its name in the scene's file; null: as painted.
  const AS_PAINTED = { name: null, tex: null, at: null, lut: null, tint: null, sat: null, lamps: 0 };
  function toneOf(st, name) {
    const t = name ? st.tones?.[name] : null;
    return t && (t.tex || t.lut || t.tint || t.sat !== null || t.lamps > 0) ? t : null;
  }
  // a colour of the painting (sRGB 0..1) in a tone's ink: what the picture's chain does (picture.js, gradeBy)
  function inTone(c, t) {
    if (!c || !t) return c;
    let v = c;
    if (t.sat !== null && t.sat !== undefined) {
      const l = 0.299 * v[0] + 0.587 * v[1] + 0.114 * v[2];
      v = v.map((x) => l + (x - l) * t.sat);
    }
    if (t.lut) v = v.map((x, k) => t.lut[Math.round(Math.min(1, Math.max(0, x)) * 255) * 4 + k] / 255);
    if (t.tint) v = v.map((x, k) => x * t.tint[k]);
    return v;
  }
  // how far a scene's lamps are lit: by the hour in force (the picture draws them then), or as painted
  const litOf = (st) => {
    const a = st.toneA ? st.toneA.lamps ?? 0 : st.litPainted ?? 0;
    const b = !st.toneB ? a : st.toneB === AS_PAINTED ? st.litPainted ?? 0 : st.toneB.lamps ?? 0;
    return a + (b - a) * (st.toneB ? st.toneMix : 0);
  };
  // What the picture is told of a scene's lamps, each time the hour changes or moves: how far they are lit (its
  // painted flames flicker by it); how far it lights the painted flames itself (only in an hour that is the day's
  // painting in other ink: a night with a painting of its own shows its lamps lit already); and, lamp by lamp, how
  // far it draws a pool of light and a flame. A lamp is drawn only where its entry asks for it (`draw`): one the
  // painting shows needs nothing, and one it does not show is a flame in the air until something stands under it.
  function lampsNow(st) {
    if (!st?.shot) return;
    const k = st.toneB ? st.toneMix : 0;
    const hourOf = (t) => (t && t !== AS_PAINTED ? t : null);
    const mixed = (f) => {
      const a = f(hourOf(st.toneA));
      return st.toneB ? a + (f(hourOf(st.toneB)) - a) * k : a;
    };
    const lit = (t) => (t ? t.lamps ?? 0 : st.litPainted ?? 0);
    picture.lamps?.(
      mixed(lit),
      mixed((t) => (t && !t.tex ? t.lamps ?? 0 : 0)),
      st.lamps.map((L) => [mixed((t) => (L.draw === 'both' || L.draw === 'pool' ? lit(t) : 0)), mixed((t) => (L.draw === 'both' || L.draw === 'flame' ? lit(t) : 0))]),
    );
  }

  // What a scene's figure stands on, read from the painting itself: the painting's pixels under nine points of the
  // ground round his feet (his own, four at 0.35 m and four at 0.8 m, as underfoot.js takes them), each seen from the
  // painter's eye and in the ink of the hour. `round`: the middle lightness of those that fall inside the painting, as
  // the screen shows it, or null; `hue`: their mean colour, brought to full strength (the warmth of the ground he
  // stands on), or null; `hour`: how much of the painting's own light the hour leaves there (1 by day).
  function paintingGround(ch, st) {
    const D = 0.8 * Math.SQRT1_2;
    const RING = [0, 0, 0.35, 0, -0.35, 0, 0, 0.35, 0, -0.35, D, D, -D, D, D, -D, -D, -D];
    const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    const plain = (x, y, z) => {
      const q = ch.toPixel(x, y, z);
      return q && q[2] > 0.1 ? ch.shot.at(q[0], q[1]) : null;
    };
    const at = (x, y, z) => {
      const q = ch.toPixel(x, y, z);
      if (!q || q[2] <= 0.1) return null;
      const a = inTone((st.toneA?.at ?? ch.shot.at)(q[0], q[1]), st.toneA);
      if (!st.toneB || !a) return a;
      const b = inTone((st.toneB.at ?? ch.shot.at)(q[0], q[1]), st.toneB);
      return b ? a.map((v, k) => v + (b[k] - v) * st.toneMix) : a;
    };
    const ring = (x, y, z, read = at) => {
      const got = [];
      for (let k = 0; k < RING.length; k += 2) {
        const c = read(x + RING[k], y, z + RING[k + 1]);
        if (c) got.push(c);
      }
      return got;
    };
    const mid = (v) => (v.length ? v.sort((a, b) => a - b)[v.length >> 1] : null);
    // (an hour's ink on the whole painting: see `ratio`. Worked out once for each tone)
    const wholeOf = (t) => {
      if (!t || t === AS_PAINTED) return ONE;
      if (t.whole) return t.whole;
      const [W, H] = ch.shot.size, per = [[], [], []];
      for (let j = 0; j < 7; j++) {
        for (let i = 0; i < 12; i++) {
          const a = [0, 0, 0], b = [0, 0, 0];
          for (let v = 0; v < 3; v++) {
            for (let u = 0; u < 3; u++) {
              const px = ((i + (u + 0.5) / 3) / 12) * W, py = ((j + (v + 0.5) / 3) / 7) * H;
              const day = ch.shot.at(px, py), now = inTone((t.at ?? ch.shot.at)(px, py), t);
              if (!day || !now) continue;
              for (let k = 0; k < 3; k++) (a[k] += lin1(now[k])), (b[k] += lin1(day[k]));
            }
          }
          for (let k = 0; k < 3; k++) if (b[k] > 1e-4) per[k].push(a[k] / b[k]);
        }
      }
      return (t.whole = per.map((v) => (v.length ? Math.min(1.2, Math.max(0.04, v.sort((p, q) => p - q)[v.length >> 1])) : 1)));
    };
    return {
      faces: 0, sheets: 1, cell: 0, grid: [0, 0], painting: true,
      at: (x, y, z) => {
        const c = at(x, y, z);
        return c ? lum(c) : null;
      },
      round: (x, y, z) => mid(ring(x, y, z).map(lum)),
      hue: (x, y, z) => {
        const got = ring(x, y, z);
        if (!got.length) return null;
        const m = [0, 1, 2].map((k) => got.reduce((sum, c) => sum + lin1(c[k]), 0) / got.length);
        const top = Math.max(...m, 1e-3);
        return m.map((v) => v / top);
      },
      // (the painting behind his body: nine points of it, from his ankles to his head and a hand to each side, as the
      // screen shows them in the ink of the hour)
      behind: (x, y, z, tall, right) => {
        const got = [];
        for (const [up, side] of [[0.12, 0], [0.35, 0], [0.35, -0.16], [0.35, 0.16], [0.6, 0], [0.8, 0], [0.8, -0.16], [0.8, 0.16], [0.97, 0]]) {
          const c = at(x + right.x * side, y + up * tall, z + right.z * side);
          if (c) got.push(lum(c));
        }
        return got;
      },
      // (the colour of the painting's own light: its lightest part, in the ink of the hour, brought to full strength)
      warm: () => {
        const b = ch.shot.at.bright;
        const inHour = (t) => (b ? inTone((t?.at ?? ch.shot.at)(b.px, b.py), t) : null);
        let c = inHour(st.toneA);
        if (!c) return null;
        const to = st.toneB ? inHour(st.toneB) : null;
        if (to) c = c.map((v, k) => v + (to[k] - v) * st.toneMix);
        const m = c.map((v) => lin1(Math.min(1, Math.max(0, v))));
        const top = Math.max(...m, 1e-3);
        return m.map((v) => v / top);
      },
      // (what the hour leaves of the painting, channel by channel, as light: 1, 1, 1 as painted. Of the painting as
      // a whole, the middle one of a grid of patches: a night with a painting of its own is not the day's painting
      // patch for patch (the harbour's night has pale sand where the day has dark shore: 1.6 times LIGHTER there),
      // but most of its patches are the day's, darker)
      ratio: () => {
        const a = wholeOf(st.toneA);
        if (!st.toneB) return a;
        const b = st.toneB === AS_PAINTED ? ONE : wholeOf(st.toneB);
        return a.map((v, k) => v + (b[k] - v) * st.toneMix);
      },
      hour: (x, y, z) => {
        if (!st.toneA && !st.toneB) return 1;
        const now = mid(ring(x, y, z).map(lum)), day = mid(ring(x, y, z, plain).map(lum));
        return now === null || day === null ? 1 : Math.min(1, Math.max(0.08, lin1(now) / Math.max(1e-3, lin1(day))));
      },
    };
  }

  // (a figure's materials write alpha 0.5: the picture pass knows a figure by it, and always draws its line; and they
  // take the place's light: the prince's (figDim, figWrap, figKey), or, for a figure with a record (figure()), its
  // own, set for each of its meshes as it is drawn)
  function asFigure(root, rec = null) {
    const flag = (m) => {
      if (!m || !m.isNodeMaterial) return;
      m.outputNode = vec4(output.rgb, 0.5);
      if (!m.wDim) return;
      // (a tunic keeps its paleness against the light, FIG.pale; a load the step under it, FIG.mid)
      const floor = floorOf(m.name);
      const pale = floor === 'pale', mid = floor === 'mid', boot = floor === 'boot';
      const own = m.wDim === ownDim || m.wDim === ownDimPale || m.wDim === ownDimMid;
      if (rec && !own) {
        // (one already built with the prince's tones is built again with its own)
        if (m.wDim === figDim || m.wDim === figDimPale || m.wDim === figDimMid) m.needsUpdate = true;
        (m.wDim = pale ? ownDimPale : mid ? ownDimMid : ownDim), (m.wWrap = figWrap), (m.wKey = ownKey), (m.wFlat = pale ? ownFlatPale : mid ? ownFlatMid : ownFlat), (m.wBack = figBack), (m.wGrey = ownGrey);
        (m.wLamp = ownLamp), (m.wLampDir = ownLampDir);
      } else if (!rec && !own) {
        // (his boots keep their own paint too, FIG.boot; a material built with another tone is built again)
        const dim = pale ? figDimPale : mid ? figDimMid : boot ? figDimBoot : figDim;
        if (m.wDim !== dim && (m.wDim === figDim || m.wDim === figDimPale || m.wDim === figDimMid || m.wDim === figDimBoot)) m.needsUpdate = true;
        (m.wDim = dim), (m.wWrap = figWrap), (m.wKey = figKey), (m.wFlat = pale ? figFlatPale : mid ? figFlatMid : boot ? figFlatBoot : figFlat), (m.wBack = figBack);
        // (his edges take the light behind him when he is backlit: figRim; a material built before this is built again)
        if (m.wRim !== figRim) (m.wRim = figRim), (m.wRimEdge = figRimEdge), (m.needsUpdate = true);
        // (and a moment's warm light, look.tint)
        if (m.wTint !== figTint) (m.wTint = figTint), (m.wTintDir = figTintDir), (m.wTintEdge = figTintEdge), (m.needsUpdate = true);
      }
    };
    root?.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      if (rec && !figOf.has(o)) figOf.set(o, rec);
      if (Array.isArray(o.material)) o.material.forEach(flag);
      else flag(o.material);
    });
  }

  /* ───────── every other figure: its own tones, the lamps, the wash under it ───────── */
  // `near`, `far`: how much a lamp given to lamps() has of such a figure: all of it within `near` of the lamp's
  // reach, none beyond `far` of it (the reach given there is the ring a sleeper stops at: the lamp's light lies past
  // the ring it keeps safe, or no sleeper would ever stand in it). A scene's own lamp has of it what it would have
  // of the prince there: two figures side by side take the same light. `wait`: a figure standing still reads the painting
  // again this often, seconds; one that has moved `moved` metres reads it at once. `lit`: how much of the day's
  // light a lamp that has all of a figure puts on the side of it that faces the lamp (the prince's FIG.lampKey).
  // `gone`: a figure out of every scene this long, seconds, is let go.
  const OTHERS = { near: 0.5, far: 1.8, wait: 0.25, moved: 0.1, lit: 0.26, gone: 2 };
  let lampsMore = []; // (lamps lit now beyond the scene's own: look.lamps)
  let inkTo = null; // (E.ink, from the engine: useInk)
  const figFeet = new THREE.Vector3();
  const figBox = new THREE.Box3();
  const figLight = new THREE.Vector3();
  const figSun = new THREE.Vector3();
  const figV = new THREE.Vector3();
  const NO_FEET = new THREE.Vector3(0, -1000, 0);
  const NO_SHADE = new THREE.Vector4(0, 1, 1, 0.2);
  const sceneOf = (o) => {
    for (; o; o = o.parent) if (o.isScene) return o;
    return null;
  };
  // (a figure that stands in the chapter on screen: in a scene, shown, and not in another chapter's)
  const figOn = (r, st) => {
    const sc = sceneOf(r.root);
    return !!st && !!sc && inScene(r.root) && !(sc !== st.scene && SCENES.has(sc));
  };
  const lampTone = (L) => (Array.isArray(L.tone) ? L.tone : Array.isArray(L.color) ? L.color : LAMP);
  // the lamp that has most of a figure whose chest is at (x, y, z), and how much of it: the scene's own where the
  // hour lights them, and the ones given to lamps()
  function lampFor(st, x, y, z) {
    let w = 0, lamp = null, given = false;
    const take = (L, lit, ring) => {
      const r = L?.r ?? L?.reach;
      if (!(r > 0) || !(lit > 0) || L.off) return;
      // (a lamp given to lamps(): its reach is a ring on the ground, so its distance is on the ground too)
      const d = !ring && Number.isFinite(L.y) ? Math.hypot(x - L.x, y - L.y, z - L.z) : Math.hypot(x - L.x, z - L.z);
      const k = Math.min(1, Math.max(0, ring ? (OTHERS.far * r - d) / ((OTHERS.far - OTHERS.near) * r) : (r - d) / (0.65 * r)));
      const wgt = k * k * (3 - 2 * k) * Math.min(1, lit);
      if (wgt > w) (w = wgt), (lamp = L), (given = ring);
    };
    if (st.shot && st.lights?.length) {
      const lit = litOf(st);
      if (lit > 0) for (const L of st.lights) take(L, lit, false);
    }
    for (const L of lampsMore) take(L, L?.lit ?? 1, true);
    return { w, lamp, given };
  }
  // What the place does to a figure where it stands: what update() works out for the prince, for this one (its
  // record's `to`: the shade of its unlit side, its hue, how much of the day's light the hour leaves on its lit
  // side, how far its dark side is one flat wash, and the lamp that has it). The same rules and the same numbers
  // (FIG): its dark side from the paint round its feet, a blacker shape or a lifted one against what is behind it.
  function figureRead(r, st) {
    const p = r.at, G = st.ground;
    const underK = st.paint.under ?? FIG.under;
    const { w: lampW, lamp, given } = r.opts.lamps === false ? { w: 0, lamp: null, given: false } : lampFor(st, p.x, p.y + 0.6 * r.tall, p.z);
    const foot = underK > 0 ? G?.round(p.x, p.y, p.z) ?? null : null;
    let k = figK0;
    if (foot !== null) k = Math.min(figK0, Math.max(Math.min(FIG.least, figK0), lin1(Math.max(0, underK * foot - FIG.veil)) / FIG.body));
    let flat = st.paint.flat ?? FIG.flat;
    if (st.shot && G?.behind) {
      figRight.setFromMatrixColumn(camera.matrixWorld, 0);
      const got = G.behind(p.x, p.y, p.z, r.tall, figRight);
      if (got.length) {
        const mid = [...got].sort((a, b) => a - b)[got.length >> 1];
        const dark = shownOf(k), pale = mid * FIG.lift[0] + FIG.lift[1];
        const apartFrom = (own) => got.filter((v) => v - own >= FIG.gap && v / Math.max(1e-3, own) >= FIG.apart).length;
        const deep = Math.min(dark, mid / FIG.darker);
        const down = deep >= FIG.deepest && apartFrom(deep) > apartFrom(dark) ? deep : dark;
        const asDown = apartFrom(down);
        if (r.fresh) r.lifted = asDown <= FIG.few;
        else if (r.lifted ? asDown >= FIG.few + FIG.swap : asDown < FIG.few) r.lifted = !r.lifted;
        k = r.lifted ? shadeFor(pale) * FIG.own.gain : down < dark ? shadeFor(down) : k;
      }
      if (r.lifted) flat = Math.min(flat, FIG.own.flat);
    } else r.lifted = false;
    // (by a lit lamp its unlit side is lifted into the glow, and it takes a third of the lamp's colour)
    k += (Math.max(k, FIG.lamp) - k) * lampW;
    let hue = st.shot && underK > 0 ? G?.hue?.(p.x, p.y, p.z) ?? null : null;
    let hour = 1;
    const tone = lamp ? lampTone(lamp) : null;
    if (st.shot) {
      if (lamp) hue = (hue ?? r.hue).map((v, i) => v + (tone[i] - v) * lampW * 0.35);
      hour = G?.hour?.(p.x, p.y, p.z) ?? 1;
      hour += (Math.max(hour, FIG.lampKey) - hour) * lampW;
    }
    if (st.shot && r.lifted) hue = G?.warm?.() ?? (hue ? hue.map((v) => 1 + (v - 1) * FIG.own.hue) : null);
    r.to = { k, hue: hue ?? r.to?.hue ?? figHue0, hour, flat, lampW, lampHue: lamp && st.shot ? tone.map((v) => v * lampW) : [0, 0, 0], foot, lamp, given };
  }
  // The wash under a figure: one flat card at its feet, laid in the ink under the figures (E.ink.under), which the
  // picture lays on the painting before his shadow. The same blot as his shadow (heroShade), drawn out from its feet
  // away from the light, with the same wandering edge, and as deep; each card's own place, direction and size are
  // set as it is drawn. Black, with the alpha that leaves of the painting what his shadow leaves of it.
  const UNDER_GEO = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  let underMat = null;
  function underMaterial() {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false });
    m.name = 'figure_wash_under';
    const at = uniform(new THREE.Vector3(0, -1000, 0)).onObjectUpdate(({ object }) => figOf.get(object)?.feet ?? NO_FEET);
    // (its direction on the ground, x and z; its length; half its width)
    const shade = uniform(new THREE.Vector4(0, 1, 1, 0.2)).onObjectUpdate(({ object }) => figOf.get(object)?.shade ?? NO_SHADE);
    const deep = uniform(0).onObjectUpdate(({ object }) => figOf.get(object)?.deep ?? 0);
    const rel = positionWorld.xz.sub(at.xz);
    const along = dot(rel, shade.xy);
    const across = dot(rel, vec2(shade.y.negate(), shade.x));
    const a = along.sub(shade.z.mul(0.5)).div(shade.z.mul(0.5).add(0.2));
    const b = across.div(shade.w);
    const blot = blotAt(positionWorld.xz.add(positionWorld.y.mul(0.7)), 1 / 2.2);
    const away = float(1).sub(shadeThin.mul(smoothstep(0.1, 1.0, along.div(shade.z))));
    const sh = under(0.5, 1.2, a.mul(a).add(b.mul(b)).add(blot.sub(0.5).mul(0.6))).mul(away).mul(deep);
    m.colorNode = vec3(0, 0, 0);
    m.opacityNode = float(1).sub(pow(float(1).sub(sh.mul(paintShade)).max(0), 1 / 2.2));
    return m;
  }
  // each frame, for every figure that stands in the chapter on screen
  function figuresUpdate(st, dt) {
    if (!FIGS.size) return;
    const shot = !!st?.shot, painted = !!st?.painted;
    // (where the place's light is: what lays the prince's own shadow, before any lamp)
    const d0 = painted ? st.paint.light ?? UP : st?.sun ? figSun.copy(st.sun.position).sub(st.sun.target.position).normalize() : UP;
    for (const r of FIGS) {
      if (!figOn(r, st)) {
        if (r.card) r.card.visible = false;
        r.fresh = true;
        if (sceneOf(r.root)) r.gone = 0;
        else if ((r.gone += dt) > OTHERS.gone) {
          FIGS.delete(r);
          r.listed = false;
          r.card?.removeFromParent();
        }
        continue;
      }
      r.gone = 0;
      const T = r.opts.tone ?? 1, tone = Array.isArray(T) ? T : [T, T, T];
      r.grey = Math.min(1, Math.max(0, +r.opts.grey || 0));
      r.root.getWorldPosition(figFeet);
      r.feet.copy(figFeet);
      if (!(r.tall > 0)) {
        r.root.updateWorldMatrix(true, true);
        const t = +r.opts.tall || +r.root.userData?.tall || figBox.setFromObject(r.root).getSize(figV).y;
        r.tall = t > 0.2 && t < 6 ? t : 1.5;
      }
      if (!painted || (hero && isUnder(r.root, hero.root))) {
        // (daylight: the one light every figure stands in. And a thing that has since been put on the prince, or in
        // his hand: his tones wherever he is, and no wash of its own)
        figV.set(tone[0], tone[1], tone[2]);
        r.dim.copy(figDim.value).multiply(figV);
        r.dimPale.copy(figDimPale.value).multiply(figV);
        r.dimMid.copy(figDimMid.value).multiply(figV);
        r.key.copy(figKey.value).multiply(figV);
        r.flat = figFlat.value;
        r.flatPale = figFlatPale.value;
        r.flatMid = figFlatMid.value;
        r.lamp.set(0, 0, 0);
        if (r.card) r.card.visible = false;
        r.fresh = true;
        continue;
      }
      r.wait -= dt;
      const far2 = figFeet.distanceToSquared(r.at);
      if (r.fresh || !r.to || far2 > OTHERS.moved * OTHERS.moved || r.wait <= 0) {
        if (far2 > 1) r.fresh = true; // (set down somewhere else: at once)
        r.at.copy(figFeet);
        figureRead(r, st);
        r.wait = OTHERS.wait * (0.7 + 0.6 * Math.random());
      }
      const to = r.to, e = r.fresh ? 1 : 1 - Math.exp(-dt / FIG.slow);
      r.fresh = false;
      r.k += (to.k - r.k) * e;
      r.hour += (to.hour - r.hour) * e;
      r.flatNow += (to.flat - r.flatNow) * e;
      r.lampW += (to.lampW - r.lampW) * e;
      for (let i = 0; i < 3; i++) {
        r.hue[i] += (to.hue[i] - r.hue[i]) * e;
        r.lampHue[i] += (to.lampHue[i] - r.lampHue[i]) * e;
      }
      // (a tunic on it: never less of its own paint than FIG.pale.least, as far as the hour leaves the day's light)
      const kPale = Math.max(r.k, FIG.pale.least * (shot ? r.hour : 1));
      r.dim.set(r.hue[0] * r.k * tone[0], r.hue[1] * r.k * tone[1], r.hue[2] * r.k * tone[2]);
      r.dimPale.set(kPale * (1 + (r.hue[0] - 1) * FIG.pale.hue) * tone[0], kPale * (1 + (r.hue[1] - 1) * FIG.pale.hue) * tone[1], kPale * (1 + (r.hue[2] - 1) * FIG.pale.hue) * tone[2]);
      if (shot) r.key.set(((0.5 + 0.5 * r.hue[0]) * (1 - r.lampW) + r.lampHue[0]) * r.hour * tone[0], ((0.5 + 0.5 * r.hue[1]) * (1 - r.lampW) + r.lampHue[1]) * r.hour * tone[1], ((0.5 + 0.5 * r.hue[2]) * (1 - r.lampW) + r.lampHue[2]) * r.hour * tone[2]);
      else r.key.copy(figKey.value).multiply(figV.set(tone[0], tone[1], tone[2]));
      r.flat = r.flatNow;
      r.flatPale = Math.min(r.flatNow, FIG.pale.flat);
      // (and a load on it: the step under the tunic's, FIG.mid)
      const kMid = Math.max(r.k, FIG.mid.least * (shot ? r.hour : 1));
      r.dimMid.set(kMid * (1 + (r.hue[0] - 1) * FIG.mid.hue) * tone[0], kMid * (1 + (r.hue[1] - 1) * FIG.mid.hue) * tone[1], kMid * (1 + (r.hue[2] - 1) * FIG.mid.hue) * tone[2]);
      r.flatMid = Math.min(r.flatNow, FIG.mid.flat);
      // (the lamp that has it: where it is from the figure's chest, as the eye sees it, and its light)
      // (where that lamp's light comes from: where it hangs. One given to lamps() never from lower than a hand would
      // hold it: there its `y` is often not said, or 0)
      const cy = figFeet.y + 0.6 * r.tall;
      const lampY = !to.lamp ? cy : to.given ? Math.max(Number.isFinite(to.lamp.y) ? to.lamp.y : -Infinity, figFeet.y + 1) : Number.isFinite(to.lamp.y) ? to.lamp.y : cy + 0.4;
      if (to.lamp && to.lampW > 0) {
        figV.set(to.lamp.x - figFeet.x, lampY - cy, to.lamp.z - figFeet.z);
        if (figV.lengthSq() < 1e-6) figV.set(0, 1, 0);
        r.lampDir.copy(figV.normalize()).transformDirection(camera.matrixWorldInverse);
      }
      r.lamp.set(r.lampHue[0] * OTHERS.lit * tone[0], r.lampHue[1] * OTHERS.lit * tone[1], r.lampHue[2] * OTHERS.lit * tone[2]);
      // the wash under it: under anything with a skeleton, unless its caller says otherwise
      const wants = shot && !!inkTo && r.opts.under !== false && r.opts.under !== 0 && (r.skinned || !!r.opts.under);
      if (!wants) {
        if (r.card) r.card.visible = false;
        continue;
      }
      if (!r.card) {
        r.card = new THREE.Mesh(UNDER_GEO, (underMat ??= underMaterial()));
        r.card.name = 'figure_wash_under';
        r.card.frustumCulled = false;
        figOf.set(r.card, r);
      }
      if (r.cardScene !== st.scene || !r.card.parent) {
        inkTo.under(r.card, st.scene);
        r.cardScene = st.scene;
      }
      // (drawn out away from the place's light, or from the lamp that has it)
      figLight.copy(d0);
      if (to.lamp && r.lampW > 0) {
        figV.set(to.lamp.x - figFeet.x, Math.max(0.3, lampY - cy), to.lamp.z - figFeet.z).normalize();
        figLight.lerp(figV, r.lampW).normalize();
      }
      const flatD = Math.hypot(figLight.x, figLight.z), size = r.tall / (hero?.height || 1.35); // (as long for its height as his)
      const dx = flatD > 1e-4 ? -figLight.x / flatD : 0, dz = flatD > 1e-4 ? -figLight.z / flatD : 1;
      const len = Math.min(shadeMost, Math.max(0.45, (1.1 * flatD) / Math.max(0.2, figLight.y))) * size;
      const wide = shadeWide.value * Math.min(1.6, Math.max(0.8, size));
      r.shade.set(dx, dz, len, wide);
      r.deep = (st.sink > 0 ? 0.4 : 1) * (typeof r.opts.under === 'number' ? r.opts.under : 1);
      r.card.visible = true;
      r.card.position.set(figFeet.x + dx * len * 0.5, figFeet.y + 0.01, figFeet.z + dz * len * 0.5);
      r.card.rotation.y = Math.atan2(dx, dz);
      r.card.scale.set(2.6 * wide, 1, 1.3 * len + 0.6);
    }
  }

  const look = {
    name: 'wash',
    roleOf: washRole,
    accent,
    setAccent(hex) {
      accent.value.setHex(hex ?? ACCENT); // (null: back to the look's own)
    },
    accentHex: () => accent.value.getHex(),
    /** New materials for every mesh under root; { painted: true }: each as its own paint (a painted place). */
    dress(root, opt = {}) {
      root.traverse((o) => o.isMesh && dressMesh(o, !!opt.painted));
    },
    stage(ch) {
      const scene = ch.scene;
      const painted = !!ch.painted;
      const st = { painted, scene, paint: null, sun: null, backdrop: null, water: [], air: null, ground: null };
      SCENES.add(scene);
      water = st.water;
      if (ch.shot?.tex) {
        // a scene: its painting is the picture, drawn by the picture itself (picture.js, buildShot). Nothing of the
        // place is dressed: what it has is in depth only. The figure is lit as in any painted place, and what he
        // stands on is read from the painting's own pixels round his feet
        const p = ch.paint || {};
        st.shot = ch.shot;
        st.paint = { light: p.light ?? null, shade: p.shade, flat: p.flat ?? FIG.scene.flat, under: p.under, foot: p.foot, cloud: null };
        st.air = { near: p.mist?.near ?? 6, far: p.mist?.far ?? 60, most: p.mist?.most ?? 0, tone: p.mist?.tone ?? MIST, high: null, low: null };
        st.airTone = !!p.mist?.tone; // (no tone of its own: the figure goes toward the painting's colour round him)
        st.live = ch.live || [];
        st.lights = ch.lights || [];
        st.tones = ch.tones || {};
        // (lamps as the picture draws them where an hour lights them: where each flame shows in the painting, and
        // how large, a flame's glow being about a hand across)
        st.lamps = st.lights.map((L) => {
          const q = ch.toPixel(L.x, L.y, L.z);
          return q && q[2] > 0.1 && L.draw ? { x: L.x, y: L.y, z: L.z, r: L.r, tone: L.tone ?? LAMP, draw: L.draw, flame: [q[0], q[1]], size: Math.max(2.5, (ch.shot.focal * 0.09) / q[2]) } : null;
        }).filter(Boolean);
        // (and how far they are lit in the painting as painted: what its file says; else lit, in a scene with lamps
        // and no other hour, whose painting can only show them so)
        st.litPainted = ch.lamps ?? (st.lights.length && !Object.keys(st.tones).length ? 1 : 0);
        st.toneA = toneOf(st, ch.tone); // (the hour in force; toneB: the one coming, toneMix of the way there)
        st.toneB = null;
        st.toneMix = 0;
        st.toneDur = 0;
        st.ground = paintingGround(ch, st);
        st.pixel = ch.toPixel;
        st.sink = ch.sink || 0; // (his feet in mist that lies on the ground, metres)
        st.hourly = (ch.solid || []).filter((o) => o.userData?.hour); // (an hour's own things he passes behind)
        st.hourlyNow = undefined;
        // (whatever else its chapter has put in it stands in it as a figure; the scene's own model is in depth only)
        for (const c of scene.children) if (c !== ch.root && c !== hero?.root && !c.isLight && !c.isCamera) look.figure(c);
        scene.background = null; // (cleared to nothing: the painting shows wherever no figure is)
        scene.fog = null;
        const L = ch.light;
        if (L?.sun) {
          const sun = (st.sun = L.sun);
          sun.color.setHex(0xffffff);
          sun.intensity = 1;
          sun.castShadow = false;
          const to = st.paint.light ?? UP;
          L.follow = (pos) => {
            sun.target.position.copy(pos);
            sun.position.copy(pos).addScaledVector(to, 40);
            sun.target.updateMatrixWorld();
          };
          keyLum.value = sun.intensity * 0.999;
          L.sky.intensity = 0;
        }
        staged.set(ch, st);
        apply(st);
        return;
      }
      if (painted) {
        // the place carries its paint: its own distance (`sky`), its own water; only the light and the air are ours
        const p = ch.paint || {};
        let tone = p.mist?.tone ?? null;
        if (!tone) scene.traverse((o) => !tone && o.isMesh && washRole(o.material?.name) === 'sky' && (tone = brightTone(o.material.map)));
        st.paint = { light: p.light ?? null, shade: p.shade, flat: p.flat, under: p.under, cloud: p.cloud ?? null }; // (shade, flat, under, cloud: the look's own where the file is silent)
        st.air = { near: p.mist?.near ?? 6, far: p.mist?.far ?? 60, most: p.mist?.most ?? 0.4, tone: tone ?? MIST, high: p.mist?.high ?? null, low: p.mist?.low ?? null };
        look.dress(scene, { painted: true });
        st.ground = makeUnderfoot(scene); // (the paint he will stand on, read once: his unlit side follows it)
        st.backdrop = paperSky(st.air.tone);
        scene.add(st.backdrop);
      } else {
        const pools = [];
        scene.traverse((o) => o.isMesh && washRole(o.material?.name) === 'water' && !paintedName(o.material.name) && pools.push(o));
        for (const o of pools) {
          o.geometry.computeBoundingSphere();
          const c = o.geometry.boundingSphere.center.clone().applyMatrix4(o.matrixWorld);
          water.push({ x: c.x, z: c.z, r: o.geometry.boundingSphere.radius * 0.94, R: o.geometry.boundingSphere.radius, y: c.y });
        }
        if (pools.length) {
          const wm = waterMaterial();
          for (const o of pools) (o.material = wm), (o.receiveShadow = false), (o.castShadow = false);
        }
        look.dress(scene);
        st.backdrop = paperSky();
        scene.add(st.backdrop);
        for (const m of distance()) scene.add(m);
      }
      scene.background = new THREE.Color(...PAPER);
      scene.traverse((o) => {
        if (o.isLineSegments && !o.isMesh) {
          o.material.depthWrite = false;
          o.material.color = new THREE.Color(0x8d8473);
          o.material.opacity = 0.16;
        }
      });
      scene.fog = null; // (the picture does the distance: picture.js, grade.wash)
      const L = ch.light;
      if (L?.sun) {
        const sun = (st.sun = L.sun);
        sun.color.setHex(0xffffff);
        sun.intensity = 1;
        if (painted) {
          // no shade is worked out on a painted place; the one light left is the figure's, and it comes from where
          // the place is bright
          sun.castShadow = false;
          const to = st.paint.light ?? UP;
          L.follow = (pos) => {
            sun.target.position.copy(pos);
            sun.position.copy(pos).addScaledVector(to, 40);
            sun.target.updateMatrixWorld();
          };
        } else {
          // (a blurred map: 1024 texels, blurred wide, so the blot has a gradient to cut its edge from)
          sun.shadow.mapSize.set(1024, 1024);
          sun.shadow.radius = 18;
          sun.shadow.blurSamples = 12;
          sun.shadow.bias = -0.0012;
          sun.shadow.normalBias = 0.05;
        }
        keyLum.value = sun.intensity * 0.999;
        L.sky.intensity = 0;
      }
      staged.set(ch, st);
      apply(st);
    },
    /** The chapter now on screen (the engine says so on every arrival): its own light and air are set again. */
    enter(ch) {
      figBacklit = 0; // (a new scene starts with none)
      figRim.value.set(0, 0, 0);
      figTint.value.set(0, 0, 0);
      if (staged.has(ch)) apply(staged.get(ch));
    },
    decorate(h) {
      hero = h;
      asFigure(h.model);
    },
    /**
     * Any other figure, or a thing a figure wears or carries: dressed in the look's materials and marked as a figure
     * (the picture knows a figure by its mark, draws its soft edge and its line, and in a scene lays it over the
     * painting). Call it once for whatever is added to a chapter's scene after the chapter was staged (what is in it
     * when it is staged is done then); a second call with `opts` changes what it was given. What the prince himself
     * has on (hero.worn, wear.js) needs no call: update() dresses it the frame it is put on him, all but the robe.
     *
     * Since 2026-12-10 each has tones of its own, as the prince has: its dark side from the painting round ITS feet
     * and against the painting behind it, its warmth from that ground, its lit side from the hour there; a lit lamp
     * near it lifts and warms it (the scene's own lamps, and any given to lamps()); and under one with a skeleton
     * lies a wash on the painting, drawn out away from the light, as his shadow lies. Until then every figure took
     * the light the prince stood in, wherever it stood, and had nothing under it.
     *   opts.tone   a number, or [r, g, b]: its tones times this (0.85: a little darker than the prince would be there)
     *   opts.grey   0..1: how far its own colours are taken to grey
     *   opts.under  false: no wash under it; true: one, skeleton or not; a number: how deep (1: as his)
     *   opts.lamps  false: no lamp warms it
     *   opts.tall   its height, metres (else its root's userData.tall, else its bounds as it first stands there)
     *   opts.his    true: a part of the prince (his mirror image, a thing in his hand): his tones, and no wash
     * A thing under the prince's own root is his without saying, and a thing under another figure's root is that
     * figure's. A thing none of whose materials is the look's (the
     * special scenes' robes) is only marked. look.figures lists them as the place has them now.
     */
    figure(root, opts = null) {
      if (!root) return;
      look.dress(root);
      if (opts?.his || (hero && isUnder(root, hero.root))) return void asFigure(root);
      let r = figOf.get(root);
      if (!r || r.root !== root) {
        // (a thing that stands on another figure, a lantern in its hand: that figure's tones)
        for (let p = root.parent; p; p = p.parent) {
          const up = figOf.get(p);
          if (up && up.root === p) return void asFigure(root, up);
        }
        let washed = false, skinned = false;
        root.traverse((o) => {
          if (!o.isMesh) return;
          if (o.isSkinnedMesh) skinned = true;
          for (const m of [].concat(o.material)) if (m?.wDim) washed = true;
        });
        if (!washed) return void asFigure(root);
        r = {
          root, opts: {}, skinned, tall: 0, fresh: true, wait: 0, lifted: false, to: null, listed: false, gone: 0,
          at: new THREE.Vector3(0, -1000, 0), feet: new THREE.Vector3(0, -1000, 0),
          k: figK0, hue: figHue0.slice(), hour: 1, flatNow: figFlat.value, lampW: 0, lampHue: [0, 0, 0],
          dim: figDim.value.clone(), dimPale: figDimPale.value.clone(), key: figKey.value.clone(), flat: figFlat.value, flatPale: figFlatPale.value, grey: 0,
          dimMid: figDimMid.value.clone(), flatMid: figFlatMid.value,
          lamp: new THREE.Vector3(0, 0, 0), lampDir: new THREE.Vector3(0, 1, 0),
          shade: new THREE.Vector4(0, 1, 1, 0.2), deep: 0, card: null, cardScene: null,
        };
        figOf.set(root, r);
      }
      if (!r.listed) relist(r);
      if (opts) {
        Object.assign(r.opts, opts);
        if (opts.tall) r.tall = 0; // (measured again)
      }
      asFigure(root, r);
    },
    /**
     * Lamps lit now beyond the scene's own (its file's `lights`, which every figure near them takes already where the
     * hour lights them): the list its caller keeps, read every frame, so a lamp in it may move or go out:
     * [{ x, z, y?, reach (or r), tone?: [r, g, b], lit?: 0..1, off?: true }]; reach is a distance on the ground, and
     * the light comes from y, never from lower than a metre up. Every figure but the prince that stands
     * near one is lifted into its glow and warmed by it, and the wash under it runs away from it. Its light lies past
     * its reach (OTHERS: whole within half of it, gone at 1.8 times it). null, or an empty list: none; the caller
     * takes its lamps away when its scene is left. The prince takes the scene's own lamps only, as before.
     */
    lamps(list) {
      lampsMore = Array.isArray(list) ? list : [];
      return lampsMore.length;
    },
    /** The engine's ink layers (E.ink): where the wash under a figure is laid. */
    useInk(ink) {
      inkTo = ink || null;
    },
    /**
     * Where a figure's brush line is not drawn and its edge is a wash's soft edge (a robe lifted off him into the
     * air, a figure that dissolves): the list its caller keeps, read every frame, so a patch in it may move or fade:
     * [{ x, y, z, r, k?: 0..1 }], a point of the world and a reach round it in metres, taken as the eye sees it: a
     * round patch of the screen, whole within three quarters of its reach and gone a little past it. Whatever figure
     * shows inside it is softened, the prince too where he stands in it. The first two count. null, or an empty
     * list: none; the caller takes its patches away when its moment is over. (A figure is known to the picture only
     * as a figure, not as which: so this is a place on the screen and not a mark on one model.)
     */
    soften(list) {
      return picture.soften?.(Array.isArray(list) ? list : null) ?? 0;
    },
    /** Every other figure that stands in the chapter on screen, as the place has it now (for tests and the debug handle). */
    get figures() {
      const out = [];
      for (const r of FIGS) {
        if (!figOn(r, cur)) continue;
        out.push({
          name: r.root.name, at: r.feet.toArray(), tall: r.tall, paint: r.to?.foot ?? null, shade: r.k, shown: shownOf(r.k), lifted: r.lifted, hour: r.hour,
          lamp: r.lampW, lampLight: r.lamp.toArray(), flat: r.flat, grey: r.grey, dim: r.dim.toArray(), pale: r.dimPale.toArray(), key: r.key.toArray(),
          under: r.card?.visible ? { length: r.shade.z, wide: r.shade.w, deep: r.deep, dir: [r.shade.x, r.shade.y] } : null,
        });
      }
      return out;
    },
    /**
     * A light the figure carries: 'heart_gold' or 'pearl', 0..1. The material of that name shines by it, and in a scene
     * a soft light of its colour lies round the thing itself: the gold a small light on his chest (FIG.gold: on the
     * painting before him and on the ground a step ahead, on him only as far as his chest is turned to the eye, and
     * no edge of his catches it); the pearl where the scene has it (a mesh that wears a `pearl*` material), or at his
     * breast when it has none. It was a line round his whole body until 2026-12-09 night, which read as a game's
     * selection mark, and a rim on his edges near the light until 2026-12-10, which read as a gold outline.
     */
    glow(name, v) {
      if (!GLOW[name]) return false;
      GLOW[name].value = Math.min(1, Math.max(0, +v || 0));
      const top = Object.keys(GLOW).reduce((a, b) => (GLOW[b].value > GLOW[a].value ? b : a));
      glowTop = GLOW[top].value > 0 ? top : null;
      picture.glow?.(GLOW[top].value * 0.32, GLOW_TONE[top]);
      return true;
    },
    /**
     * The hour's ink at a point of a scene (E.toneAt): a colour to multiply an unlit thing's own by, so that a paper
     * figure is in the night the painting is in. null where the chapter is no scene. The same object every call.
     * (Today the same at every point of a scene: the hour's ink on the painting as a whole.)
     */
    toneAt(p) {
      const st = cur;
      if (!st?.shot || !st.ground?.ratio || !p) return null;
      const r = st.ground.ratio();
      return toneOut.setRGB(r[0], r[1], r[2]);
    },
    /**
     * What the place does to a figure where the prince stands (today the same whatever the point), on E.toneAt's
     * scale: a colour to multiply a worn thing's own paint by when a material that is not the look's draws it (the
     * special scenes' robe of glory, scenes/robe.js). It is his dark side's own shade against the place's plain one,
     * times FIG.worn.keep: `keep` where he stands on the place's lightest ground, less as the ground under him is
     * darker (the hall's near floor 0.74 of it, its end 0.58), a little more where he is lifted off a dark one or a
     * lamp lifts him; less as an hour takes the painting down, or a moment has him backlit; with FIG.worn.hue of the
     * warmth of the painting round his feet. So the robe goes down with the rest of him, and its own paint says
     * what is dark in it and what is gold.
     * Until 2026-12-14 it was his tunic's tone (FIG.pale: never under 0.4 of its paint, so 1 in every dark place):
     * round r08's judges of chapter 1 read the robe in the hall as "a flat saturated-yellow cut-out with no ink",
     * and the lead's word was that it takes the place's tone like the rest of him and blazes only in the mirror.
     * null where there is no place or no prince. The same object every call.
     */
    figureTone(p) {
      if (!cur || !hero) return null;
      const a = figDim.value, k = FIG.worn.keep / Math.max(1e-3, figK0), h = FIG.worn.hue;
      const m = Math.max(a.x, a.y, a.z);
      return figToneOut.setRGB(k * (m + (a.x - m) * h), k * (m + (a.y - m) * h), k * (m + (a.z - m) * h));
    },
    /**
     * The prince backlit, a moment's own (the promise at the hall's end: he stands at the foot of the steps against the
     * bright cloud): the room's tone on him, 0 none, 1 the rule for a backlit room, and on to FIG.backlit.most (1.43)
     * for a moment whose own target has him darker still. (The edge light that came with it, a pale line on his hair
     * and shoulders, is off: FIG.backlit.rim is 0, see there.) At every strength he is his own picture:
     * his tunic his lightest part, his trousers and hair dark, his line there. The caller eases it, keeps it while its
     * moment lasts, and gives 0 back when it is over; a new scene starts with none. FIG.backlit is reached as
     * look.backlitSet (for trials).
     */
    get backlitSet() {
      return FIG.backlit;
    },
    backlit(v) {
      figBacklit = Math.min(FIG.backlit.most, Math.max(0, +v || 0));
      return figBacklit;
    },
    /**
     * A moment's warm light on him (the letter's waking: the scroll on the floor and the candles), a moment's own as
     * backlit is: `rgb` its colour, `k` its strength, 0 none and 1 the rule (FIG.tint.gain of his own paint, times
     * the colour, on the side of him that faces the light), added over the place's light, with the wash's own
     * wandering edge. Each part takes it by its own paint, so his tunic stays his lightest part and his trousers and
     * hair stay dark; his line is not touched. `from`: where the light is, in the eye's frame (x right, y up, z
     * toward the eye); left out, low and in front of him (FIG.tint.from). The caller eases k, keeps it while its
     * moment lasts, and gives 0 back when it is over; a new scene starts with none. FIG.tint is reached as
     * look.tintSet (for trials). Returns the strength in force.
     */
    get tintSet() {
      return FIG.tint;
    },
    tint(rgb, k = 1, from = null) {
      const T = FIG.tint, s = Math.min(T.most, Math.max(0, +k || 0)), c = Array.isArray(rgb) && rgb.length >= 3 ? rgb : ONE;
      figTint.value.set(...[0, 1, 2].map((i) => Math.max(0, +c[i] || 0) * s * T.gain));
      figTintDir.value.set(...(Array.isArray(from) && from.length >= 3 ? from : T.from)).normalize();
      figTintEdge.value.set(T.edge - T.soft, T.edge + T.soft);
      return s;
    },
    get glowing() {
      return Object.fromEntries(Object.entries(GLOW).map(([k, v]) => [k, v.value]));
    },
    grade: {
      toneMapping: THREE.NoToneMapping,
      exposure: 1,
      tint: [1, 1, 1],
      contrast: 0.16,
      sat: 0.8,
      vignette: 0.14,
      outline: { color: INK, cssPx: 6.0, k0: 0.007, k1: 0.02 },
      wash: {
        paper: PAPER, mist: MIST, near: 6, far: 26, fade: 0.84, low: [-0.6, -7.5], grain: 0.6,
        // (the kit's sheets the picture paints with: the paper and the blots; a bank of mist and the water, for a scene's living ink)
        sheets: { paper: S('paper'), blots: S('blots'), mist: sheet('mist.png', { clampT: true }), water: S('water'), edge: sheet('edge-clean.png', { clampT: true }) },
        time, // (the look's clock: what moves in the picture moves by it)
        // (a scene lays his shadow on its painting in the picture itself: the blot for the world point under a pixel,
        // and how deep it is: picture.js, buildShot)
        // (the long wash away from the light, and his feet's own pool, FIG.foot: whichever is the deeper)
        shadeAt: (wp) => {
          const blot = blotAt(wp.xz.add(wp.y.mul(0.7)), 1 / 2.2);
          return heroShade(blot, wp).max(heroFoot(blot, wp));
        },
        shadeDeep: paintShade,
      },
    },
    /** What the chapter on screen was staged as (for tests and the debug handle). */
    get staged() {
      if (!cur) return null;
      const p = cur.paint;
      return {
        painted: cur.painted, shot: !!cur.shot, air: cur.air, shade: p ? p.shade ?? FIG.shade : null, flat: p ? p.flat ?? FIG.flat : null,
        under: p ? p.under ?? FIG.under : null, light: p?.light?.toArray() ?? null,
        cloud: { clear: cloudClear.value.toArray(), edge: cloudEdge.value },
        ground: cur.ground ? { faces: cur.ground.faces, sheets: cur.ground.sheets, cell: cur.ground.cell, grid: cur.ground.grid } : null,
      };
    },
    /**
     * What the ground does to him now (for tests and the debug handle): the paint round his feet as the screen shows
     * it (null: none read, or not a painted place), the shade his unlit side has and the most the place gives it, and
     * how long his shadow is drawn.
     */
    get footing() {
      return { paint: footPaint, shade: figK, most: figK0, shadow: shadeLen.value, behind: figBehind, lifted: figLifted, apart: figApart, shown: shownOf(figK), pale: figDimPale.value.toArray(), hour: figHour };
    },
    /** His tunic against the light (FIG.pale: { least, flat }), and the gold he carries (FIG.gold): for tests and trials. */
    get pale() {
      return FIG.pale;
    },
    /** His feet's own pool (FIG.foot: { wide, robe, deep }; change them here in a trial). */
    get foot() {
      return FIG.foot;
    },
    /** What a worn thing takes of the place that the look does not draw (FIG.worn: { keep, hue }; figureTone). */
    get worn() {
      return FIG.worn;
    },
    /** What he carries between his tunic and his trousers (FIG.mid: { least, flat, hue }; change them here in a trial), and what it has now. */
    get mid() {
      return FIG.mid;
    },
    get midNow() {
      return { dim: figDimMid.value.toArray(), flat: figFlatMid.value };
    },
    get gold() {
      return FIG.gold;
    },
    /** The paint under a point of the place on screen (underfoot.js), or null where there is none. */
    paintAt: (x, y, z) => cur?.ground?.at(x, y, z) ?? null,
    /** The figure in a painted place, as the look sets him (for trying values: change one, then look.enter(chapter)). */
    /**
     * The hour of the scene on screen: its tone of that name (its file's `tones`), reached over `seconds` (0: at
     * once); a name it has no tone for, or null: as painted. Returns whether the scene has such a tone.
     */
    tone(name, seconds = 0) {
      const st = cur;
      if (!st?.shot) return false;
      const to = toneOf(st, name);
      if (st.toneB) st.toneA = st.toneMix >= 0.5 ? (st.toneB === AS_PAINTED ? null : st.toneB) : st.toneA; // (cut short: from the nearer one)
      if (!(seconds > 0) || to === st.toneA) {
        st.toneA = to;
        st.toneB = null;
        st.toneMix = 0;
        picture.tone?.(st.toneA);
      } else {
        st.toneB = to ?? AS_PAINTED;
        st.toneMix = 0;
        st.toneDur = seconds;
        picture.tone?.(st.toneA, st.toneB, 0);
      }
      lampsNow(st);
      figSet = true; // (the figure takes the hour with the painting, not after it)
      figsFresh();
      return !!to;
    },
    /** The hour in force, by name (null: as painted), and the one coming. */
    get hour() {
      return cur?.shot ? { now: cur.toneA?.name ?? null, to: cur.toneB ? cur.toneB.name ?? null : undefined, mix: cur.toneMix, lit: litOf(cur) } : null;
    },
    fig: FIG,
    sheet: SHEET,
    /** A scene's own settings ({ sheet, wobble }): change one, then look.enter(chapter). */
    scene: SHOT,
    /** The place's own cloud (materials named cloud): { clear: [gone, whole] metres from the eye, edge }. Change a value, then look.enter(chapter). */
    cloud: CLOUD,
    update(dt) {
      time.value += dt;
      const st = cur;
      if (CLOUDS.size) cloudSides();
      if (st?.backdrop) st.backdrop.position.copy(camera.position);
      if (hero) heroAt.value.copy(hero.pos);
      // (his feet's own pool, a scene: FIG.foot, or the place's own "paint": { "foot" })
      footWide.value = FIG.foot.wide + (hero?.worn?.robe ? FIG.foot.robe : 0);
      footDeep.value = st?.shot && hero ? Math.min(0.9, Math.max(0, +(st.paint.foot ?? FIG.foot.deep) || 0)) : 0;
      // (what he has on, wear.js: bound beside his model. It is dressed and marked as a figure here, the frame it is
      // put on him, so that it is of his ink and takes his light. Until 2026-12-10 it kept its file's own material:
      // the load on his back was a black mass, and the gold on his chest shone whatever glow() said. The robe is
      // left as it comes: the special scenes gild it from its own material, scenes/robe.js, gildRobe)
      if (hero?.worn) {
        for (const w of Object.values(hero.worn)) {
          if (!w?.group || wornSeen.has(w.group)) continue;
          wornSeen.add(w.group);
          if (w.name !== 'robe') look.figure(w.group, { his: true });
        }
      }
      // a scene's hour on its way to another
      if (st?.toneB) {
        st.toneMix = st.toneDur > 0 ? Math.min(1, st.toneMix + dt / st.toneDur) : 1;
        if (st.toneMix >= 1) {
          st.toneA = st.toneB === AS_PAINTED ? null : st.toneB;
          st.toneB = null;
          st.toneMix = 0;
          picture.tone?.(st.toneA);
        } else picture.toneMix?.(st.toneMix);
        lampsNow(st);
      }
      // (a lit lamp he stands near: how much it has of him, and which)
      let lampW = 0, lamp = null, lampHue = null;
      if (st?.shot && hero && st.lights.length) {
        const lit = litOf(st);
        if (lit > 0) {
          for (const L of st.lights) {
            const d = Math.hypot(hero.pos.x - L.x, hero.pos.y + 0.9 - L.y, hero.pos.z - L.z);
            const k = Math.min(1, Math.max(0, (L.r - d) / (0.65 * L.r)));
            const wgt = k * k * (3 - 2 * k) * lit;
            if (wgt > lampW) (lampW = wgt), (lamp = L);
          }
        }
      }
      // where the light is: the sun, or a painted place's own brightness
      let d = null;
      if (st?.painted) d = tmp.copy(st.paint.light ?? UP);
      else if (st?.sun) d = tmp.copy(st.sun.position).sub(st.sun.target.position).normalize();
      // (near a lit lamp the light is the lamp's)
      if (d && lamp) d.lerp(tmp2.set(lamp.x - hero.pos.x, Math.max(0.3, lamp.y - hero.pos.y - 0.9), lamp.z - hero.pos.z).normalize(), lampW).normalize();
      // (a painted place: he follows the ground he walks over in `slow` seconds; set down somewhere else, at once)
      const onPaint = !!(st?.painted && hero);
      let ease = 1;
      if (onPaint) {
        // (the same when the eye is: a held view, a cut)
        if (!figSet && lastAt.distanceToSquared(hero.pos) <= 1 && lastEye.distanceToSquared(camera.position) <= 1) ease = 1 - Math.exp(-dt / FIG.slow);
        lastAt.copy(hero.pos);
        lastEye.copy(camera.position);
        figSet = false;
      }
      if (d) {
        const flat = Math.hypot(d.x, d.z);
        if (flat > 1e-4) shadeDir.value.set(-d.x / flat, -d.z / flat);
        let len = Math.min(shadeMost, Math.max(0.45, (1.1 * flat) / Math.max(0.2, d.y))); // (a figure about 1.1 m tall)
        // (on paint, no longer than the picture has room for)
        if (onPaint && FIG.inside > 0) len = insidePicture(len);
        shadeLen.value += (len - shadeLen.value) * ease;
        keyDirView.value.copy(d).transformDirection(camera.matrixWorldInverse);
      }
      if (onPaint) {
        // his unlit side from the paint he stands on: never lighter than the place's shade, darker on dark ground
        const under = st.paint.under ?? FIG.under;
        const p = hero.pos;
        footPaint = under > 0 ? st.ground?.round(p.x, p.y, p.z) ?? null : null;
        let k = figK0;
        if (footPaint !== null) k = Math.min(figK0, Math.max(Math.min(FIG.least, figK0), lin1(Math.max(0, under * footPaint - FIG.veil)) / FIG.body));
        // (a scene: dark on dark, he is the lighter of the two: FIG.apart)
        if (st.shot && st.ground?.behind) {
          figRight.setFromMatrixColumn(camera.matrixWorld, 0);
          const got = st.ground.behind(p.x, p.y, p.z, hero.height || 1.3, figRight);
          if (got.length) {
            const mid = [...got].sort((a, b) => a - b)[got.length >> 1];
            figBehind = mid;
            const dark = shownOf(k), pale = mid * FIG.lift[0] + FIG.lift[1];
            // (a dark shape reads only against what is lighter than it: a point darker than him does not count)
            const apartFrom = (own) => got.filter((v) => v - own >= FIG.gap && v / Math.max(1e-3, own) >= FIG.apart).length;
            // (a dark shape first: as the ground gives it, or darker still where what is behind him leaves room below it)
            const deep = Math.min(dark, mid / FIG.darker);
            const down = deep >= FIG.deepest && apartFrom(deep) > apartFrom(dark) ? deep : dark;
            const asDown = apartFrom(down);
            // (lifted only where his dark shape is lost against what is behind him; he does not flicker between)
            if (ease === 1) figLifted = asDown <= FIG.few; // (just staged or set down: decided afresh)
            else if (figLifted ? asDown >= FIG.few + FIG.swap : asDown < FIG.few) figLifted = !figLifted;
            figApart = asDown;
            k = figLifted ? shadeFor(pale) * FIG.own.gain : down < dark ? shadeFor(down) : k;
          }
          const flat = st.paint.flat ?? FIG.flat;
          figFlat.value += ((figLifted ? Math.min(flat, FIG.own.flat) : flat) - figFlat.value) * ease;
        }
        // (by a lit lamp his unlit side is lifted into its glow)
        k += (Math.max(k, FIG.lamp) - k) * lampW;
        figK += (k - figK) * ease;
        // (a scene: his warmth is the painting's own, round his feet, or the lamp's; and his lit side has only as much
        // of the day's light as the hour leaves where he stands, or the lamp gives)
        let hue = st.shot && under > 0 ? st.ground?.hue?.(p.x, p.y, p.z) : null;
        if (st.shot) {
          // (the lamp's colour: whole on the side of him it lights, a third of it in his dark side, which stays the
          // night's. With most of it in both he was one flat ochre shape)
          if (lamp) hue = (hue ?? figHue).map((v, i) => v + ((lamp.tone ?? LAMP)[i] - v) * lampW * 0.35);
          lampHue = lamp ? (lamp.tone ?? LAMP).map((v) => v * lampW) : null;
          let hourK = st.ground?.hour?.(p.x, p.y, p.z) ?? 1;
          hourK += (Math.max(hourK, FIG.lampKey) - hourK) * lampW;
          figHour += (hourK - figHour) * ease;
        }
        // (lifted, he is in the painting's own light: its colour, not the dark ground's)
        if (st.shot && figLifted) hue = st.ground?.warm?.() ?? (hue ? hue.map((v) => 1 + (v - 1) * FIG.own.hue) : null);
        if (hue) figHue = figHue.map((v, i) => v + (hue[i] - v) * ease);
        if (st.shot) figKey.value.set(...figHue.map((v, i) => (lampHue ? (0.5 + 0.5 * v) * (1 - lampW) + lampHue[i] : 0.5 + 0.5 * v) * figHour));
        figDim.value.set(figHue[0] * figK, figHue[1] * figK, figHue[2] * figK);
        // (his tunic: never less of its own paint than FIG.pale.least, as far as the hour leaves the day's light; and
        // never less than a backlit room leaves it (FIG.backlit.pale), however dark the hour. In the court by night the
        // hour left his tunic 0.09 on the screen on a floor of 0.08, a black shape with nothing of his picture in it;
        // the lead, 2026-12-14: "his own pale tunic and dark trousers and his ink line, tinted a little by the place
        // and never repainted by it")
        const kPale = Math.max(figK, FIG.pale.least * (st.shot ? figHour : 1), FIG.backlit.pale);
        figDimPale.value.set(...figHue.map((v) => kPale * (1 + (v - 1) * FIG.pale.hue)));
        figFlatPale.value = Math.min(figFlat.value, FIG.pale.flat);
        // (his load: the step between the two, FIG.mid; by night held as his tunic is)
        const kMid = Math.max(figK, FIG.mid.least * (st.shot ? figHour : 1), FIG.backlit.mid);
        figDimMid.value.set(...figHue.map((v) => kMid * (1 + (v - 1) * FIG.mid.hue)));
        figFlatMid.value = Math.min(figFlat.value, FIG.mid.flat);
        // (his boots: FIG.boot, held as his tunic is, by the same share of their own floor)
        const kBoot = Math.min(1, Math.max(figK, (kPale * FIG.boot.least) / FIG.pale.least));
        figDimBoot.value.set(...figHue.map((v) => kBoot * (1 + (v - 1) * FIG.boot.hue)));
        figFlatBoot.value = Math.min(figFlat.value, FIG.boot.flat);
        // (backlit, a moment's own (look.backlit): the room's tone on him, the light behind him. His dark side goes
        // down and the light on his lit side goes; his tunic and his load go down with him, from what the place and
        // the hour leave them to the room's own least, and stay his lightest parts, their own strokes left as they
        // are: FIG.backlit)
        figRim.value.set(0, 0, 0);
        if (figBacklit > 0) {
          const b = figBacklit, B = FIG.backlit, kB = figK * (1 - B.dim * b);
          figDim.value.multiplyScalar(1 - B.dim * b);
          const kP = Math.max(kB, B.paleLeast, kPale + (Math.min(kPale, B.pale) - kPale) * b);
          figDimPale.value.set(...figHue.map((v) => kP * (1 + (v - 1) * FIG.pale.hue)));
          const kM = Math.max(kB, B.midLeast, kMid + (Math.min(kMid, B.mid) - kMid) * b);
          figDimMid.value.set(...figHue.map((v) => kM * (1 + (v - 1) * FIG.mid.hue)));
          const kBt = Math.min(1, Math.max(kB, (kP * FIG.boot.least) / FIG.pale.least));
          figDimBoot.value.set(...figHue.map((v) => kBt * (1 + (v - 1) * FIG.boot.hue)));
          if (st.shot) {
            figKey.value.multiplyScalar(Math.max(0, 1 - B.key * b));
            // (the light behind him on his edges: the colour of the painting's own light, whole from backlit 1)
            const w = st.ground?.warm?.() ?? ONE, k = B.rim * Math.min(1, b);
            figRim.value.set(w[0] * k, w[1] * k, w[2] * k);
            figRimEdge.value.set(B.rimFrom, B.rimTo, B.rimSide);
          }
        }
      }
      // (every other figure: its own tones, and the wash under it)
      figuresUpdate(st, dt);
      // a light he carries, in a scene: where it shows in the painting, and how wide its glow lies there
      // (an hour's own things: in depth only while that hour is more than half in force)
      if (st?.hourly?.length) {
        const now = st.toneB && st.toneMix >= 0.5 ? (st.toneB === AS_PAINTED ? null : st.toneB.name ?? null) : st.toneA?.name ?? null;
        if (now !== st.hourlyNow) {
          st.hourlyNow = now;
          for (const o of st.hourly) o.visible = o.userData.hour === now;
        }
      }
      // (his feet in mist: the row of the painting his sink line shows at, the depth of the mist, the level he stands on)
      if (picture.sink) {
        const a = st?.shot && st.pixel && hero && st.sink > 0 ? st.pixel(hero.pos.x, hero.pos.y + st.sink, hero.pos.z) : null;
        if (a && a[2] > 0.1) picture.sink(a[1] / st.shot.size[1], st.sink, hero.pos.y);
        else picture.sink(0, 0, 0);
      }
      if (st?.shot && st.pixel && hero && glowTop && picture.glowAt) {
        const tall = hero.height || 1.3;
        let reach = 0.5 * tall;
        let see = 1;
        let low = null;
        tmp2.set(hero.pos.x, hero.pos.y + 0.72 * tall, hero.pos.z); // (his heart)
        if (glowTop === 'heart_gold') {
          // (the gold is on his chest, and its light is small and lies before him: how far his chest is turned to the
          // eye, 0 from behind, where his body hides it and only its spill past his side shows; and the ground a step
          // ahead of him, which takes a little of it)
          const G = FIG.gold;
          const fx = Math.sin(hero.facing ?? 0), fz = Math.cos(hero.facing ?? 0);
          const ex = camera.position.x - hero.pos.x, ez = camera.position.z - hero.pos.z, el = Math.hypot(ex, ez) || 1;
          see = Math.min(1, Math.max(0, 0.5 + (fx * ex + fz * ez) / el));
          tmp2.x += fx * G.out * tall;
          tmp2.z += fz * G.out * tall;
          reach = G.reach * tall;
          low = [hero.pos.x + fx * G.ahead * tall, hero.pos.y, hero.pos.z + fz * G.ahead * tall, G.pool * tall, ex / el, ez / el];
        }
        if (glowTop === 'pearl') {
          for (const o of CARRY.pearl) {
            if (!o.geometry || !inScene(o)) continue;
            if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
            const bs = o.geometry.boundingSphere, rad = bs.radius * o.matrixWorld.getMaxScaleOnAxis();
            if (isUnder(o, hero.model) && (o.isSkinnedMesh || rad > 0.2 * tall)) continue; // (a part of his own body's mesh has no place of its own)
            // (one he wears is skinned to his hand: where its first point is now, not where its file has it)
            if (o.isSkinnedMesh && o.geometry.attributes.position?.count) o.getVertexPosition(0, tmp2).applyMatrix4(o.matrixWorld);
            else tmp2.copy(bs.center).applyMatrix4(o.matrixWorld);
            reach = Math.max(0.3 * tall, rad * 2.5);
            break;
          }
        }
        const a = st.pixel(tmp2.x, tmp2.y, tmp2.z), b = st.pixel(tmp2.x, tmp2.y + reach, tmp2.z);
        if (a && b && a[2] > 0.1) picture.glowAt(a[0] / st.shot.size[0], a[1] / st.shot.size[1], Math.max(6, Math.abs(a[1] - b[1])), see);
        // (the ground ahead of him: a round pool on the floor, as the painter's eye sees it)
        let pool = null;
        if (low) {
          const [x, y, z, r, ux, uz] = low;
          const g = st.pixel(x, y, z), side = st.pixel(x - uz * r, y, z + ux * r), deep = st.pixel(x - ux * r, y, z - uz * r);
          if (g && side && deep && g[2] > 0.1) pool = [g[0] / st.shot.size[0], g[1] / st.shot.size[1], Math.max(3, Math.hypot(side[0] - g[0], side[1] - g[1])), Math.max(1.5, Math.hypot(deep[0] - g[0], deep[1] - g[1]))];
        }
        picture.glowLow?.(...(pool ?? [0.5, 0.5, 0, 0]));
      }
      if (hero && st?.water.length) {
        const p = hero.pos;
        const w = st.water.find((w) => Math.hypot(p.x - w.x, p.z - w.z) < w.r && p.y < w.y + 0.05);
        ripWait -= dt;
        if (w && ripWait <= 0) {
          const moving = hero.speed > 0.3;
          addRipple(p.x, p.z, moving ? 1 : 0.85);
          ripWait = moving ? Math.max(0.22, 0.5 - hero.speed * 0.08) : 1.1; // (standing: three slow rings at a time)
        }
      }
    },
  };
  picture.setLook(look.grade);
  return look;
}
