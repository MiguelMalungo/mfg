/*
 * What the page shows over the picture. index.html holds #card, #prompt, #hint, #heart, #banner and their first
 * styles; this module lays its own look over them (an injected <style>, as sleepers/hud.js does) and adds the rest.
 * The look: words on strips of pale paper, as if pasted onto the painted scroll. Two letterings, never mixed
 * (SOURCES.md section 6): the poem's lines in a small dark serif, and our own words in spaced lower-case sans, in a
 * cooler ink on a cooler paper, never in quotation marks.
 *
 *   card(line, sec)    a line on a strip of paper: a poem line { kind: 'poem', src: 'J 12', t } or one of ours
 *                      { kind: 'own', t }. Lines wait their turn. Times are game time (they run under __g.step too).
 *                      It sits at the foot, and goes to the top band while the figure (figure()) would be under it.
 *   figure(rect)       the hero's box on screen { x, y, w, h } in CSS px, or null (every frame)
 *   heart(v)           the writing on the heart: a thin gold line at the very foot, brightness 0..1
 *   prompt(text)       something near can be acted on ("<b>E</b>touch"); null hides it. Under wordMode(true) the
 *                      text is still kept (promptShowing) but nothing is shown: word() is used instead.
 *   word(text, x, y, key?)  the small action word beside a thing at CSS px (x, y), with the key on a keyboard
 *                      ('E' unless key is given; none on touch); null fades it out
 *   wordMode(on)
 *   hint(text)         the one instruction on how to look; null hides it
 *   toast(text, sec)   a short line of ours in the top band ("chapter 1 · the house of the east")
 *   touch({ onActDown, onActUp, onJump }) -> { dispose(), hide(on) }   the thumb buttons, bottom right
 *   touchWord(text)    the word on the act button ("take"); null leaves it blank and quiet
 *   lids(k), ink(k)    the picture closes like eyelids / goes to ink black (0..1); both under the words
 *   banner(text)       a plain warning at the top (the test yard's); null hides it
 *   debug(text), error(e)
 *   update(now)        once a frame, with game time
 */
const $ = (id) => document.getElementById(id);
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>');

/* ───────── the shared look (title.js uses it too) ───────── */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .25 0 0 0 0 .16 .9 0 0 0 -.36'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
/** An ensō: one brush circle, left a little open (for the thumb buttons). */
export const ENSO = `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" filter="url(#pp-rough-s)"><path d="M58 7 A43 43 0 1 0 92 44" stroke-width="5.5"/><path d="M84 23 A43 43 0 0 1 92 44" stroke-width="3"/><path d="M60 9 A41 41 0 0 1 76 15" stroke-width="2.4" opacity=".7"/></g></svg>`;

const LOOK_CSS = `
:root {
  --pp-paper: 241, 233, 214; --pp-paper-own: 230, 229, 222;
  --pp-ink: #1e1712; --pp-ink-own: #25303a; --pp-ink-soft: #5d5247; --pp-seal: #a4432a;
  --pp-serif: "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, "Times New Roman", serif;
  --pp-sans: "Avenir Next", Avenir, "Gill Sans", "Gill Sans MT", "Trebuchet MS", system-ui, sans-serif;
  --pp-grain: ${GRAIN};
}
.pp-strip { --pp-sp: var(--pp-paper); isolation: isolate; }
.pp-strip.pp-own { --pp-sp: var(--pp-paper-own); }
.pp-strip::before, .pp-sheet { content: none; } /* (no pill: the words' own bleed of the paper, below) */
.pp-strip { text-shadow: 0 0 1px rgba(var(--pp-sp), 1), 0 0 3px rgba(var(--pp-sp), .9), 0 0 7px rgba(var(--pp-sp), .55) !important; }
/* (our own words: no strip, no edge; a soft breath of the paper behind them so they read on any ground) */
.pp-own { font-family: var(--pp-sans); font-weight: 500; letter-spacing: .18em; text-transform: lowercase; color: var(--pp-ink-own); }
.pp-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
`;

/** Adds the shared look once: the paper and ink variables, and the two rough-edge filters. */
export function ensureLook() {
  if ($('pp-look')) return;
  const style = document.createElement('style');
  style.id = 'pp-look';
  style.textContent = LOOK_CSS;
  document.head.append(style);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'pp-filters';
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  // (pp-rough: torn paper edges; pp-rough-s: a brush's ragged edge on small strokes)
  svg.innerHTML = `<filter id="pp-rough" x="-4%" y="-40%" width="108%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.04 0.13" numOctaves="3" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="10" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="pp-rough-s" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.12" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  document.body.append(svg);
}

/** The safe-area insets in px (the notch and the home bar), read from a probe. */
let probe = null;
export function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    document.body.append(probe);
  }
  const s = getComputedStyle(probe);
  return { t: parseFloat(s.paddingTop) || 0, r: parseFloat(s.paddingRight) || 0, b: parseFloat(s.paddingBottom) || 0, l: parseFloat(s.paddingLeft) || 0 };
}

/** Thumb buttons are shown on touch, and in narrow windows (the owner's pane is 341 px wide). */
export const thumbs = () => document.body.classList.contains('touch') || innerWidth < 700;

const UI_CSS = `
/* the card: the line in ink on the picture itself (no strip, no box, nothing with an edge): a soft glow of the paper
   behind the words so they read on any ground; dark ink on pale, or (.light, a night scene) pale ink on dark. It
   soaks in and out by game time (ui.update), so a held or captured frame is never caught half-way in a CSS fade. */
#card { top: 0; bottom: auto; box-sizing: border-box; width: max-content; max-width: min(calc(100vw - 32px), 640px); padding: .7em 1.6em .75em;
  isolation: isolate; transition: none !important; opacity: 0; display: flex; flex-direction: column; background: none !important; border: 0 !important; box-shadow: none !important;
  --pp-halo: 241, 233, 214; --pp-word: var(--pp-ink); }
#card.light { --pp-halo: 22, 18, 14; --pp-word: #f1e8d4; }
#card.light.mixed .t { background: radial-gradient(ellipse closest-side at 50% 50%, rgba(22, 18, 14, .62), rgba(22, 18, 14, .42) 55%, rgba(22, 18, 14, 0) 100%); padding: .5em 1.4em; margin: -.5em -1.4em; }
#card:not(.light).mixed .t { background: radial-gradient(ellipse closest-side at 50% 50%, rgba(241, 233, 214, .6), rgba(241, 233, 214, .4) 55%, rgba(241, 233, 214, 0) 100%); padding: .5em 1.4em; margin: -.5em -1.4em; }
#card::before { content: none; } /* (no ground behind the words: the judges read any glow as a pasted-on pill) */
#card .pp-paper { display: none !important; }
#card .t { order: 1; font-family: var(--pp-serif); font-size: clamp(17px, calc(11px + .95vw), 23.5px); line-height: 1.42; color: var(--pp-word); letter-spacing: .005em; text-wrap: balance;
  text-shadow: 0 0 1px rgba(var(--pp-halo), 1), 0 0 3px rgba(var(--pp-halo), calc(.55 + var(--pp-halo-a, .42) * .5)), 0 0 7px rgba(var(--pp-halo), calc(var(--pp-halo-a, .42) * .8)); opacity: 1 !important; transition: none !important; overflow-wrap: break-word; text-align: center; }
#card .src { order: 2; margin: .5em 0 -.1em; text-align: right; font: italic 400 10px/1 var(--pp-serif); letter-spacing: .06em; color: var(--pp-word); opacity: .45 !important; transition: none !important; text-shadow: none !important; filter: none; }
/* (while a painting holds (E.momentHold, story.js sets body.pp-plate): the heart's line, the stick, the jump, the way's strokes and our toasts go, and come back with play; the moment's press word stays: the lead, after proof's plate look) */
#stick, .pp-way { transition: opacity .45s ease; }
/* (the stick drawn as the act button is: a brushed ink ring on a breath of paper, the nub a soft ink dot; it had been a thin ruled circle with a grey disc, r09 quick look 3: "They do not match") */
body.touch #stick { border: 0; background: radial-gradient(circle at 50% 45%, rgba(var(--pp-paper), .42), rgba(var(--pp-paper), .22) 66%, rgba(var(--pp-paper), 0) 72%); color: var(--pp-ink); }
#stick > svg { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .82; pointer-events: none; }
body.touch #nub { background: radial-gradient(circle at 50% 45%, rgba(var(--pp-ink-rgb, 42, 33, 24), .55), rgba(var(--pp-ink-rgb, 42, 33, 24), .35) 60%, rgba(var(--pp-ink-rgb, 42, 33, 24), 0) 72%); }
body.pp-plate #pl-heart, body.pp-plate #stick, body.pp-plate #pp-jump, body.pp-plate .pp-way, body.pp-plate #pp-toast { opacity: 0 !important; pointer-events: none; }
/* (while a painting holds, the act button is unseen and is the whole picture: a tap or a hold anywhere is the press) */
body.touch.pp-plate #pp-act.show { opacity: 0 !important; left: 0 !important; top: 0 !important; right: 0 !important; bottom: 0 !important; width: auto !important; height: auto !important; margin: 0 !important; border-radius: 0 !important; transform: none !important; z-index: 4; }
body:not(.touch).pp-plate #pp-act { opacity: 0 !important; pointer-events: none; }
/* (a word on the painting sits in it as ink, not over it as a label: dark ink multiplies into pale paper, pale ink lifts
   from dark; proof's plate look 2, "read as a label, not ink") */
.pp-mark { mix-blend-mode: multiply; } .pp-mark.light { mix-blend-mode: screen; }
body:not(.pp-debug) #card .src { display: none; }
/* (our own words in the verse's serif family but its italic, smaller, lower case, muted umber on paper and warm grey on
   dark, with a soft ink bleed and no glow; the key hint the same italic, smaller still. The poem stays the light roman,
   so its lines are told from ours at a glance: SOURCES.md 6, the lead after r09 quick look 3, "a modern slate sans-serif
   with a glow that clashes with the serif verse") */
body { --pp-ink-own: #5a4632; --pp-own-dark: #c4b49a; }
body .pp-own, body #card.own .t, body .pp-mark .w, body #pp-word span, body #prompt, body #hint, body .pp-thumb span {
  font-family: var(--pp-serif) !important; font-style: italic !important; font-weight: 400 !important; letter-spacing: .05em !important; text-transform: lowercase; }
body .pp-mark .k, body #pp-word b, body #prompt b, body #hint b { font-family: var(--pp-serif) !important; font-style: italic !important; font-weight: 400 !important; font-size: 11px !important; letter-spacing: .04em !important; }
body #card.own .t { font-size: clamp(14px, calc(10px + .7vw), 18px) !important; }
body .pp-mark .w { font-size: clamp(14px, calc(10.5px + .55vw), 17px) !important; }
body #pp-word span { font-size: clamp(16px, calc(11px + .75vw), 20px) !important; }
body .pp-thumb span { font-size: 12px !important; letter-spacing: .03em !important; }
body .pp-mark.light, body #pp-word.light, body #card.own.light .t { color: var(--pp-own-dark); }
body.pp-top-pale:not(.banded) #pl-heart { color: #6a4f1c !important; text-shadow: 0 0 2px rgba(246, 238, 220, 0.95), 0 0 8px rgba(246, 238, 220, 0.6) !important; }
body.pp-top-pale:not(.banded) #pl-heart .name.servant { color: #5d5247 !important; }
body.pp-top-pale #heart svg path:first-child { fill: #8a6420; }
/* (the chapter's name at the top read against the same ground as the top line: on dark ink it is pale with a dark
   bleed; umber on paper had faded "to an unreadable ghost", r09 quick look 4) */
body:not(.pp-top-pale) #pp-toast { color: var(--pp-own-dark); --pp-sp: 22, 18, 14; }
body #pp-toast { font-family: var(--pp-serif); font-style: italic; letter-spacing: .08em; font-size: 13px; text-transform: lowercase; }
/* (the phone's thumbs as bare brush rings in a warm umber (the lead): no paper disc, no grey gradient, "a phone's plastic button laid on the paper";
   the stick a faint ring low in the corner, a little firmer only under the thumb; r09 quick look 4) */
body.touch #stick, body.touch #stick.held { background: transparent !important; }
body.touch #stick:not(.held) { left: 58px; bottom: calc(40px + env(safe-area-inset-bottom)); width: 84px; height: 84px; margin: 0 0 -42px -42px; opacity: .2; }
body.touch #stick.held { opacity: .5; }
body.touch #nub { width: 30px; height: 30px; margin: -15px 0 0 -15px; background: radial-gradient(circle, rgba(42, 33, 24, .5), rgba(42, 33, 24, 0) 70%) !important; }
.pp-thumb { background: transparent !important; color: #b89466 !important; }
body.touch #stick { color: #b89466; }
.pp-thumb svg, #stick > svg { filter: drop-shadow(0 0 1.2px rgba(22, 18, 14, .85)) drop-shadow(0 0 4px rgba(22, 18, 14, .4)); }
.pp-thumb span { color: #b89466; text-shadow: 0 0 2px rgba(22, 18, 14, .95), 0 0 6px rgba(22, 18, 14, .6); }
body.touch #nub { background: radial-gradient(circle, rgba(184, 148, 102, .5), rgba(184, 148, 102, 0) 70%) !important; } /* (each verse's source only with ?debug; one line for all in the pause and on the end card: the lead after the r09 phone stranger, "verse numbers ... look like scholar's notes") */
#card:has(.t:empty), #card .src:empty { visibility: hidden; } /* (a card with no words shows nothing, not a bleed or a lone mark) */

#card.own .t { font-family: var(--pp-sans); font-style: normal; font-weight: 500; font-size: clamp(14px, calc(11px + .45vw), 17px); line-height: 1.6; letter-spacing: .17em; text-transform: lowercase;
  color: var(--pp-word); display: block; padding: 0; border: 0; text-align: center; }
#card.light .t { font-weight: 500; text-shadow: 0 0 1px rgba(var(--pp-halo), 1), 0 0 2px rgba(var(--pp-halo), .95), 0 0 5px rgba(var(--pp-halo), calc(.45 + var(--pp-halo-a, .42) * .6)), 0 0 10px rgba(var(--pp-halo), calc(var(--pp-halo-a, .42) * .7)), 0 0 18px rgba(var(--pp-halo), calc(var(--pp-halo-a, .42) * .45)) !important; } /* (pale ink over a mixed ground: a firmer dark bleed round each letter, still no pad) */
/* words laid at a point of the picture (ui.mark): ours (a task, with its key under it) or who he is (rising) */
.pp-mark { position: fixed; left: 0; top: 0; z-index: 3; pointer-events: none; box-sizing: border-box; max-width: min(62vw, 280px); width: max-content; text-align: center;
  padding: .35em .9em .45em; transition: none; will-change: transform, opacity; --pp-sp: 241, 233, 214; color: var(--pp-ink-own); }
.pp-mark.light { --pp-sp: 22, 18, 14; color: #f1e8d4; }
.pp-mark .w { display: block; font: 500 clamp(15px, calc(11px + .7vw), 19px)/1.3 var(--pp-sans); letter-spacing: .16em; text-transform: lowercase; overflow-wrap: break-word; }
.pp-mark.rise .w { font: italic 400 clamp(20px, calc(14px + 1.2vw), 28px)/1.25 var(--pp-serif); letter-spacing: .02em; text-transform: none; }
.pp-mark .k { display: block; margin-top: .35em; font: 600 10px/1 var(--pp-sans); letter-spacing: .14em; color: var(--pp-seal); text-transform: none; }
.pp-mark.light .k { color: #e0a982; }
.pp-mark .w s { text-decoration-thickness: 2px; }
/* (a call: the first-time words for the keys, walk and jump; proof's stranger read the plain mark as tiny and faint) */
.pp-mark.call .w { font-size: clamp(21px, calc(14px + 1.1vw), 27px); font-weight: 600; letter-spacing: .2em; }
.pp-mark.call .k { font-size: 13px; font-weight: 700; margin-top: .45em; letter-spacing: .2em; color: inherit; opacity: .92; }
#card.pp-step .t { font-size: 14.5px; line-height: 1.38; } #card.own.pp-step .t { font-size: 12.5px; }
@media (max-width: 480px) { #card { padding: .6em 1.1em .65em; max-width: calc(100vw - 28px); } #card::before { inset: -10px 0; } }

/* the action word: a small chip of paper beside the thing; the key on a keyboard */
#pp-word { position: fixed; left: 0; top: 0; z-index: 3; pointer-events: none; white-space: nowrap; opacity: 0; transition: opacity .3s ease; will-change: transform, opacity;
  font-size: 12.5px; line-height: 1; padding: .55em 1.25em .6em; }
#pp-word.on { opacity: 1; }
#pp-word b { display: inline-block; font: 600 9.5px/1 var(--pp-sans); letter-spacing: .08em; text-transform: none; color: var(--pp-seal); border: 0; padding: 2px 0; margin-right: .9em; vertical-align: 1px; }
#pp-word b:empty { display: none; }
/* (the act word as large as the first-time calls, walk and jump: proof's strangers missed the small one; the word,
   then its key under it in the same ink) */
#pp-word { display: flex; flex-direction: column-reverse; align-items: center; padding: .35em .9em .45em; --pp-sp: 241, 233, 214; color: var(--pp-ink-own); }
#pp-word.light { --pp-sp: 22, 18, 14; color: #f1e8d4; }
#pp-word span { font: 600 clamp(21px, calc(14px + 1.1vw), 27px)/1.3 var(--pp-sans); letter-spacing: .2em; text-transform: lowercase; }
#pp-word b { font: 700 13px/1 var(--pp-sans); letter-spacing: .2em; color: inherit; opacity: .92; margin: .45em 0 0; padding: 0; vertical-align: 0; }

/* the foot's old prompt and the hint, in our lettering */
#prompt, #hint { font-family: var(--pp-sans); font-weight: 500; text-transform: lowercase; letter-spacing: .18em; color: var(--pp-ink-own); text-shadow: none; padding: .48em 1.6em .54em; overflow: visible; }
#prompt { font-size: 12px; }
#prompt b { font: 600 9.5px/1 var(--pp-sans); letter-spacing: .08em; color: var(--pp-seal); border: 0 !important; padding: 2px 0; margin-right: .9em; vertical-align: 1px; }
#hint { font-size: 10.5px; color: var(--pp-ink-soft); }
#hint.on { opacity: .82; }
#prompt.hide { opacity: 0 !important; }
/* (with the thumb buttons up, the foot's words move to the left, clear of them) */
#prompt.pp-aside, #hint.pp-aside { left: calc(10px + env(safe-area-inset-left)); transform: none; max-width: calc(100vw - 120px); }

/* a short line of ours in the top band */
#pp-toast { position: fixed; left: 50%; top: 0; transform: translateX(-50%); z-index: 3; pointer-events: none; max-width: min(calc(100vw - 40px), 560px); box-sizing: border-box; text-align: center;
  font-size: 11.5px; line-height: 1.5; letter-spacing: .26em; padding: .5em 1.6em .55em; opacity: 0; transition: opacity .8s ease; }
#pp-toast.on { opacity: 1; }
@media (max-width: 480px) { #pp-toast { letter-spacing: .19em; padding: .5em 1.2em .55em; font-size: 11px; text-wrap: balance; } }

/* eyelids and ink: over the picture, under the words */
#pp-ink { position: fixed; inset: 0; z-index: 2; pointer-events: none; opacity: 0; background: #120f0c; display: none; }
#pp-lids { position: fixed; inset: 0; z-index: 2; pointer-events: none; display: none; }
#pp-lids div { position: absolute; left: -5%; right: -5%; height: 0; background: #14110d; }
#pp-lids .top { top: 0; border-radius: 0 0 50% 50% / 0 0 30% 30%; box-shadow: 0 8px 30px 18px #14110d; }
#pp-lids .bot { bottom: 0; border-radius: 50% 50% 0 0 / 30% 30% 0 0; box-shadow: 0 -8px 30px 18px #14110d; }

/* the thumb buttons: paper discs in a brush circle, bottom right (clear of the chasers' #sl-jump spot above) */
.pp-thumb { position: fixed; z-index: 5; padding: 0; margin: 0; border: 0; border-radius: 50%; display: none; touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none;
  background: radial-gradient(circle at 50% 45%, rgba(var(--pp-paper), .74), rgba(var(--pp-paper), .5) 68%, rgba(var(--pp-paper), 0) 72%); color: var(--pp-ink); cursor: pointer; outline: none;
  transition: transform .12s ease, opacity .3s ease; -webkit-tap-highlight-color: transparent; }
.pp-thumb.show { display: block; }
.pp-thumb svg { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .82; pointer-events: none; }
.pp-thumb span { position: relative; display: block; font-family: var(--pp-sans); font-weight: 600; font-size: 11px; letter-spacing: .16em; text-transform: lowercase; line-height: 1.15; padding: 0 6px 0 calc(6px + .16em); pointer-events: none; }
.pp-thumb.down { transform: scale(.93); background: radial-gradient(circle at 50% 45%, rgba(214, 201, 174, .9), rgba(214, 201, 174, .7) 68%, rgba(214, 201, 174, 0) 72%); }
#pp-act { right: calc(16px + env(safe-area-inset-right)); bottom: calc(20px + env(safe-area-inset-bottom)); width: 76px; height: 76px; }
@media (max-width: 600px) { #banner { top: calc(62px + env(safe-area-inset-top)); font-size: 9px; } } /* (a place's sign under the gold line on a phone, not over it) */
/* (the gold line is at the top on every screen since 12-10: on a wide one the place's sign goes to the top-left corner,
   clear of it; between a phone and that, under it) */
@media (min-width: 601px) and (max-width: 999px) { #banner { top: calc(40px + env(safe-area-inset-top)); } }
@media (min-width: 1000px) { #banner { left: 14px; transform: none; } }
@media (max-width: 999px) { body:has(#card.on) #banner { opacity: 0; } } /* (the verse stands where the sign is: the sign steps out while it shows) */
#pp-act.quiet { opacity: 0 !important; pointer-events: none; } /* (nothing near: gone. Faint, it still read as broken: the owner on a phone, 12-15, "a button in bottom right that does nothing") */
#pp-jump { right: calc(100px + env(safe-area-inset-right)); bottom: calc(80px + env(safe-area-inset-bottom)); width: 60px; height: 60px; }
#pp-jump span { font-size: 10px; }
body.pp-held #stick { opacity: 0 !important; transition: opacity .3s ease; }
#stick { transition: opacity .3s ease; } #stick.pp-shy:not(.held) { opacity: .1; }
/* (untouched, the stick is a faint ring low in the corner; a thumb anywhere on the left half still takes it: the lead after the r09 quick look) */
body.touch #stick:not(.held) { bottom: calc(66px + env(safe-area-inset-bottom)); opacity: .22; background: transparent; }
body.touch #stick.pp-shy:not(.held) { opacity: .08; }
.pp-thumb { transition: opacity .3s ease; } .pp-thumb.pp-shy:not(.down) { opacity: .28; } /* (his hands off: no stick over him; special scenes' judges) */
#pp-jump { transition: opacity .3s ease; } body:not(.pp-jumps) #pp-jump { opacity: 0 !important; pointer-events: none; } /* (wherever it is drawn (glass, or a narrow window with a mouse, as the owner's Browser pane), the jump button only while a jump has a use: E.ui.jumpNear / jumps; the lead, 12-14) */
#pp-jump.pp-call { animation: pp-call 1.4s ease-in-out infinite; } /* (the first time a jump is wanted: the button breathes) */
body:has(#card.on) #pp-jump:not(.pp-call) { opacity: .38; } /* (under a verse, with nothing to jump, the button goes faint: its word read as a call under J 4-5; cast-r22) */
@keyframes pp-call { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.14); } }
/* (the way's stroke that stays by him beckons along its own way; the ring where the story waits breathes: story.js) */
@keyframes pp-way-go { 0%, 100% { transform: translateX(-3px); } 50% { transform: translateX(6px); } }
@keyframes pp-goal { 0%, 100% { opacity: .5; } 50% { opacity: 1; } }
`;

export function makeUI() {
  ensureLook();
  if (!$('pp-ui-style')) {
    const style = document.createElement('style');
    style.id = 'pp-ui-style';
    style.textContent = UI_CSS;
    document.head.append(style);
  }
  const make = (id, cls = '', html = '') => {
    let e = $(id);
    if (!e) {
      e = document.createElement('div');
      e.id = id;
      document.body.append(e);
    }
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  };

  const cardEl = $('card');
  const heartEl = $('heart');
  const promptEl = $('prompt');
  const hintEl = $('hint');
  const bannerEl = $('banner');
  const dbgEl = $('dbg');
  const errEl = $('err');
  const srcEl = cardEl.querySelector('.src');
  const textEl = cardEl.querySelector('.t');
  if (!cardEl.querySelector('.pp-paper')) {
    const paper = document.createElement('div');
    paper.className = 'pp-paper pp-sheet';
    cardEl.prepend(paper);
  }
  promptEl.classList.add('pp-strip', 'pp-own');
  hintEl.classList.add('pp-strip', 'pp-own');
  const inkEl = make('pp-ink');
  const lidsEl = make('pp-lids', '', '<div class="top"></div><div class="bot"></div>');
  const wordEl = make('pp-word', 'pp-strip pp-own', '<b></b><span></span>');
  const toastEl = make('pp-toast', 'pp-strip pp-own');
  if (/[?&]debug\b/.test(location.search)) document.body.classList.add('pp-debug'); // (builders' marks: each verse's source)
  const lidTop = lidsEl.querySelector('.top'), lidBot = lidsEl.querySelector('.bot');

  let queue = [];
  let showing = null; // { until, line }
  let t = 0;
  let heartV = 0;
  let fig = null;
  let figs = []; // (the other figures' boxes on screen, from the story: figures())
  let stickEl = null; // (input.js's resting stick, kept off the figures: figure())
  // (a word or mark is never drawn over him or another figure (the lead after r09, D1-D3: "walk" printed over him):
  // lifted over the figure's head, or, with no room above, set beside it)
  const offFigures = (x, y, w, h, anchor = null) => {
    // (a figure the word's own point lies on is what it names (the nurse's bale: "take" over the load she holds out):
    // the word may lie on her, by the thing; lifted over her head it "floats far above the group", r09 quick look 2)
    const on = (b) => anchor && anchor[0] >= b.x && anchor[0] <= b.x + b.w && anchor[1] >= b.y && anchor[1] <= b.y + b.h;
    // (but never on that figure's head and face, its top third: "take / E sits right on the front attendant's head",
    // r09 quick look 3)
    const heads = figs.filter(on).map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h * 0.36 }));
    const boxes = [...(fig ? [fig] : []), ...figs.filter((b) => !on(b)), ...heads];
    // (nor over the verse: a word never shares a place with it (film-robe 3-7, "let go" under J 9))
    if (card.a > 0.02) {
      const cr = cardEl.getBoundingClientRect();
      if (cr.width) boxes.push({ x: cr.left, y: cr.top, w: cr.width, h: cr.height });
    }
    // (the nearest free place of three, over the figure's head or at either side of it, so the word stays by what it
    // names: lifted over a tall figure's head it "floats above the empty middle", r09 quick look)
    const hitOf = (ax, ay) => boxes.find((b) => !(ax + w <= b.x - 4 || ax >= b.x + b.w + 4 || ay + h <= b.y - 4 || ay >= b.y + b.h + 4));
    const fits = (ax, ay) => ax >= 8 + ins.l && ax + w <= innerWidth - 8 - ins.r && ay >= 8 + ins.t && ay + h <= innerHeight - 8 - ins.b;
    for (let pass = 0; pass < 3; pass++) {
      const b = hitOf(x, y);
      if (!b) break;
      const at = [[x, b.y - h - 8], [b.x - 10 - w, y], [b.x + b.w + 10, y]].filter(([ax, ay]) => fits(ax, ay));
      if (!at.length) {
        x = b.x + b.w / 2 < innerWidth / 2 ? Math.min(innerWidth - 8 - w, b.x + b.w + 10) : Math.max(8, b.x - 10 - w);
        continue;
      }
      at.sort((p, q) => Math.hypot(p[0] - x, p[1] - y) - Math.hypot(q[0] - x, q[1] - y));
      [x, y] = at.find(([ax, ay]) => !hitOf(ax, ay)) || at[0];
    }
    return [x, y];
  };
  let wordMode = false;
  let actWord = null;
  let thumbsUp = null; // the live touch() handle, if any
  const last = { prompt: null, hint: null, banner: null, word: null, wordKey: null, ink: -1, lids: -1 };
  const card = { band: 'foot', clearSince: 0, shiftAt: -1, w: 0, h: 0, top: null, at: 0, a: -1, light: false };
  // the card's ink, by game time: in over 0.9 s, out over 0.7 s, a dip through nothing when it moves band
  const IN = 0.9, OUT = 0.7, SHIFT = 0.24;
  // what lies behind the card: the picture read back (small) where the card stands; pale ink over dark, dark over light
  const probe = document.createElement('canvas');
  probe.width = 64;
  probe.height = 36;
  const pg = probe.getContext('2d', { willReadFrequently: true });
  // (the picture is read just after it is drawn (ui.grab, called after each draw): read at ui.update, before the draw,
  // the canvas has already been shown and reads blank, so the ground under the words was never really read in play)
  let grabbed = false, wantGrab = true, grabAt = -9, topAt = -9;
  const toneBehind = (r = null) => {
    try {
      const src = document.getElementById('view'); // (the game's canvas)
      if (!src || !src.width) return null;
      if (!grabbed) return null;
      const sx = 64 / innerWidth, sy = 36 / innerHeight;
      const R = r ?? { x: (innerWidth - card.w) / 2 + (card.dx || 0), y: card.top ?? 0, w: card.w, h: card.h };
      const x0 = Math.max(0, Math.floor(R.x * sx)), x1 = Math.min(64, Math.ceil((R.x + R.w) * sx));
      const y0 = Math.max(0, Math.floor(R.y * sy)), y1 = Math.min(36, Math.ceil((R.y + R.h) * sy));
      if (x1 <= x0 || y1 <= y0) return null;
      const d = pg.getImageData(x0, y0, x1 - x0, y1 - y0).data;
      let L = 0, n = 0, dark = 0, bright = 0, pale = 0;
      for (let i = 0; i < d.length; i += 4) {
        const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        (L += l), n++, l < 100 && dark++, l > 185 && bright++, l > 150 && pale++;
      }
      // (a card across a dark band and a pale sky both (the promise on a phone: its last lines on the bright sky "can't
      // be read"): a soft smoke of ink behind the words, no edge, so every line reads on either ground; proof plate look 3)
      if (!r) cardEl.classList.toggle('mixed', dark / n > 0.12 && pale / n > 0.15);
      if (!n || L === 0) return null; // (a blank read: keep the scene's own)
      const mean = L / n;
      let V = 0;
      for (let i = 0; i < d.length; i += 4) V += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2] - mean) ** 2;
      // (a ground of light and dark both, as a beam across a bright opening, gets a fuller breath of paper behind)
      // (firmer still over hanging drips on a bright sky: "hard to read there", r09 quick look, the promise)
      if (!r) cardEl.style.setProperty('--pp-halo-a', Math.min(0.92, 0.42 + Math.sqrt(V / n) / 115).toFixed(2));
      // (pale ink when the ground is dark, or mixed with a good share of dark: grey-on-dark-cloud could not be read,
      // pale with its dark bleed reads over both)
      // (but not over a ground mostly of bright fog: pale words vanished there, proof r04)
      if (r?.share) return { dark: dark / n, mean }; // (asked for the ground's make only)
      if (bright / n > 0.45) return 'dark';
      return mean < 118 || dark / n > 0.15 ? 'light' : 'dark';
    } catch {
      return null;
    }
  };
  // the last frame of a scene, held over the next while it comes, then dissolved (no black between scenes)
  const held = document.createElement('canvas');
  held.id = 'pp-held';
  held.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2;display:none;';
  document.body.append(held);
  // (and from room to room a short fade through the paper's tone, never two pictures ghosted over each other: the
  // held frame goes under a sheet of paper, the sheet lifts off the new one; the lead, 12-14, after D38 and P39-40)
  const veil = document.createElement('div');
  veil.id = 'pp-veil';
  veil.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2;display:none;opacity:0;background:#d6cab0 radial-gradient(ellipse at 50% 45%, #e2d7bf 0%, #d3c6aa 70%, #c8b99b 100%);';
  document.body.append(veil);
  const hold = { from: -1, sec: 1.2 };
  const VEIL_IN = 0.35, VEIL_OUT = 0.6;
  let veilIn = -1, veilOut = -1; // (the paper between rooms: when it began to come, when it began to lift)
  let veilWait = []; // (veil()'s promises: { on, res }, settled in update(), by game time)
  let jumpForce = false, jumpOff = 0; // (the jump button on glass: ui.jumps, ui.jumpNear)
  const marks = new Set(); // words laid at points of the picture (ui.mark)
  const grab = () => ui._grab();
  const fitTone = () => {
    const t2 = toneBehind() ?? (card.light ? 'light' : 'dark');
    cardEl.classList.toggle('light', t2 === 'light');
  };
  const ease = (k) => k * k * (3 - 2 * k);
  const inkCard = (a) => {
    a = Math.max(0, Math.min(1, a));
    if (Math.abs(a - card.a) < 0.004) return;
    card.a = a;
    cardEl.style.opacity = a.toFixed(3);
    cardEl.style.filter = a > 0.995 ? '' : `blur(${((1 - a) * 2.2).toFixed(2)}px)`; // (ink soaking in: soft, then sharp)
  };
  const toast = { until: -1, on: false, h: 0, offAt: -9 };
  const chip = { w: 0, h: 0 };
  let ins = insets();
  addEventListener('resize', () => {
    ins = insets();
    card.w = cardEl.offsetWidth;
    card.h = cardEl.offsetHeight;
  });

  // where the card would stand at the foot and in the top band (px from the top of the window)
  // (on a touch screen the stick rests low left, its top 202 px up: the card stands above it whether or not the act
  // and jump buttons are up, as in a special moment's own test chapter)
  const footGap = () => (document.body.classList.contains('touch') ? 214 : thumbsUp && thumbsUp.shown() ? 160 : 76);
  const footY = () => innerHeight - ins.b - footGap() - card.h;
  // (a line that comes while a chapter's title stands is set under it, and keeps that place until it has gone itself
  // (card.under). It used to be given the title's place the moment the title began to fade, and jumped up onto it: for
  // most of a second the two lay over each other; 12-24)
  const titleUp = () => toast.on || (t >= toast.offAt && t - toast.offAt < 0.9); // (it takes 0.8 s to fade)
  const topY = () => ins.t + 54 + (card.under ? toast.h + 10 : 0) + (card.topShift || 0);
  // (on a narrow screen the top band may lie on a painting's dark ink (Maishan's drips): the words go a little lower,
  // onto plain paper, when there is some clear of him; cast-r18's judges)
  const pickTop = () => {
    card.topShift = 0;
    card.dx = 0;
    if (ui.arriving) return; // (living.js: the place is still painting itself: half-inked paper is no ground to choose by; the words wait at the top)
    if (!card.h) return; // (on every screen: Maishan's ink blot lies under the top band on a desk too; cast-r20)
    // (on down to 0.4: at the hall's end the band lies across two dark pillars and bright sky, half and half, and the
    // words faded where they crossed; the plain cloud below the pillars holds them on one ground. A wider glow is not
    // the answer: the judges read it as a blurred pill; the lead and special scenes' judges, 12-14)
    for (const k of [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4]) {
      const y = topY() + innerHeight * k - (card.topShift || 0);
      const g = toneBehind({ x: (innerWidth - card.w) / 2 + (card.dx || 0), y, w: card.w, h: card.h, share: true });
      (card.dbg ??= {})[k] = g && [+g.dark.toFixed(2), Math.round(g.mean)];
      // (plain paper: little dark ink and a pale ground overall)
      // (a mid-grey cloud counts too: the hall's end's lit cloud reads 128, and dark ink with its pale bleed holds there)
      if (g && g.dark < (k >= 0.25 ? 0.12 : 0.1) && g.mean > (k >= 0.25 ? 110 : 150) && overlap(y) === 0) return void (card.topShift = innerHeight * k);
    }
    // (no plain ground down the middle, and the top band itself half dark, half bright (the hall's end: two dark
    // pillars across a lit sky): on a wide screen the words go aside, onto the plain sky to one side, so each line lies
    // on one ground. A wider glow is not the answer (the judges' "blurred pill"); the lead, 12-14)
    const g0 = card.dbg?.[0];
    const room = (innerWidth - card.w) / 2 - 24;
    if (g0 && g0[0] > 0.2 && g0[0] < 0.8 && room > 60) {
      for (const k of [0, 0.05, 0.1])
        for (const dx of [-room, room, -room / 2, room / 2]) {
          card.dx = dx;
          const y = topY() + innerHeight * k;
          const g = toneBehind({ x: (innerWidth - card.w) / 2 + dx, y, w: card.w, h: card.h, share: true });
          (card.dbg ??= {})[`side${k}:${Math.round(dx)}`] = g && [+g.dark.toFixed(2), Math.round(g.mean)];
          // (plain sky, dark ink; or the dark roof or wall to the side, pale ink: one ground either way)
          if (g && ((g.dark < 0.1 && g.mean > 150) || (g.dark > 0.7 && g.mean < 70)) && overlap(y) === 0) return void (card.topShift = innerHeight * k);
        }
      card.dx = 0;
    }
  };
  const overlap = (y) => {
    // (him and the other figures: the verse is never drawn over anyone (the lead after r09))
    const x0 = (innerWidth - card.w) / 2 + (card.dx || 0), pad = 10;
    let sum = 0;
    for (const f of fig ? [fig, ...figs] : figs) {
      const ox = Math.min(x0 + card.w, f.x + f.w + pad) - Math.max(x0, f.x - pad);
      const oy = Math.min(y + card.h, f.y + f.h + pad) - Math.max(y, f.y - pad);
      if (ox > 0 && oy > 0) sum += ox * oy;
    }
    return sum;
  };
  // a moment that shows the painting as a band across a tall screen (camera.js, E.shotCam.band): the words on the
  // plain paper above it, their foot at --band-top
  const bandTop = () => {
    if (!document.body.classList.contains('banded')) return null;
    const v = parseFloat(getComputedStyle(document.body).getPropertyValue('--band-top'));
    return Number.isFinite(v) ? v : null;
  };
  // (the phone page: the verse on the plain paper under the band, centred, 16 px below it; camera.js keeps a foot of
  // at least 300 px there. A verse taller than the room down to the controls is set a font step smaller)
  const bandBottom = () => {
    if (!document.body.classList.contains('banded')) return null;
    const v = parseFloat(getComputedStyle(document.body).getPropertyValue('--band-bottom'));
    return Number.isFinite(v) ? v : null;
  };
  const setTop = () => {
    const bb = bandBottom(), bt = bandTop();
    let y;
    if (bb != null) {
      y = bb + 16;
      const small = (card.hFull ?? card.h) > innerHeight - 202 - y;
      if (cardEl.classList.contains('pp-step') !== small) {
        cardEl.classList.toggle('pp-step', small);
        card.w = cardEl.offsetWidth;
        card.h = cardEl.offsetHeight;
      }
    } else {
      if (cardEl.classList.contains('pp-step')) {
        cardEl.classList.remove('pp-step');
        card.w = cardEl.offsetWidth;
        card.h = cardEl.offsetHeight;
      }
      y = bt != null ? Math.max(ins.t + 44, bt - card.h - 10) : card.band === 'top' ? topY() : Math.max(topY(), footY());
    }
    y = Math.round(y);
    if (y !== card.top) {
      card.top = y;
      cardEl.style.top = `${y}px`;
    }
    // (a side spot, kept wholly inside a 16 px margin by the card's width as it is now, not as first measured: the
    // judges, r08, read "...go down into Egypt" cut at the left edge)
    const lim = Math.max(0, (innerWidth - cardEl.offsetWidth) / 2 - 16);
    const dx = bb == null && card.band === 'top' && card.dx ? Math.max(-lim, Math.min(lim, card.dx)) : 0;
    const mx = dx ? `${Math.round(dx)}px` : '';
    if (cardEl.style.marginLeft !== mx) cardEl.style.marginLeft = mx;
  };
  const showPrompt = () => {
    promptEl.classList.toggle('on', !!last.prompt);
    promptEl.classList.toggle('hide', wordMode);
  };

  const ui = {
    arriving: false, // (engine.js: the place is painting itself, living.js)
    card(line, sec = 6) {
      if (line) queue.push({ line, sec });
    },
    /**
     * Words laid at a point of the picture, ink on its paper (no chip, no box), wrapped and kept inside the screen
     * with a margin; pale or dark from what lies behind. kind 'task' (ours: lowercase, with the act's key under it,
     * E or tap) or 'rise' (who he is: a larger serif, rising and held). x, y: CSS px from the top left (the word's
     * middle foot). Returns a handle (game time drives every move, so a held frame never catches a fade):
     *   at(x, y)                     moves it
     *   text(t)                      new words
     *   rise({ dy = 70, sec = 1.2, hold = 1.0, to = null, toSec = 0.9 })  up by dy over sec, held, then (to: {x, y})
     *                                drifted there and thinned; resolves when done
     *   strike(on = true)            struck through
     *   fade(sec = 0.6)              thins out and is removed; resolves when gone
     *   remove()
     */
    mark(text, { x = innerWidth / 2, y = innerHeight / 2, kind = 'task', key = kind === 'task', inSec = 0.5, call = false } = {}) {
      const el = document.createElement('div');
      el.className = `pp-mark pp-strip ${kind === 'rise' ? 'rise' : 'pp-own'}${call ? ' call' : ''}`;
      el.innerHTML = '<span class="w"></span><span class="k"></span>';
      const wEl = el.firstChild, kEl = el.lastChild;
      document.body.append(el);
      const M = { el, x, y, a: 0, from: t, inSec, moves: [], gone: false };
      // (key: true is E, or tap on glass; a string is that key; { desk, touch } names each)
      const keyWord = () => {
        if (!key) return '';
        const touch = document.body.classList.contains('touch');
        if (typeof key === 'object') return (touch ? key.touch : key.desk) ?? '';
        return touch ? 'tap' : key === true ? 'E' : key;
      };
      const place = () => {
        const w = el.offsetWidth, h = el.offsetHeight, m = 10;
        const [px, py] = offFigures(Math.max(m + ins.l, Math.min(innerWidth - ins.r - m - w, M.x - w / 2)), Math.max(m + ins.t, Math.min(innerHeight - ins.b - m - h, M.y - h)), w, h);
        el.style.transform = `translate(${Math.round(px)}px, ${Math.round(py)}px)`;
        M.px = px; M.py = py; M.w = w; M.h = h;
      };
      const tone = () => {
        // (what lies behind: the same read as the cards')
        const tb = toneBehind({ x: M.px, y: M.py, w: M.w, h: M.h });
        if (tb) el.classList.toggle('light', tb === 'light');
      };
      const h = {
        el,
        at(nx, ny) {
          M.x = nx;
          M.y = ny;
          place();
          return h;
        },
        text(tt) {
          wEl.textContent = tt;
          kEl.textContent = keyWord();
          kEl.style.display = key ? '' : 'none';
          place();
          tone();
          return h;
        },
        rise({ dy = 70, sec = 1.2, hold: held2 = 1.0, to = null, toSec = 0.9 } = {}) {
          return new Promise((done) => M.moves.push({ kind: 'rise', t0: t, y0: M.y, dy, sec, hold: held2, to, toSec, done }));
        },
        strike(on = true) {
          wEl.innerHTML = on ? `<s>${esc(wEl.textContent)}</s>` : esc(wEl.textContent);
          return h;
        },
        fade(sec = 0.6) {
          return new Promise((done) => M.moves.push({ kind: 'fade', t0: t, sec, done }));
        },
        remove() {
          M.gone = true;
          el.remove();
          marks.delete(M);
        },
      };
      M.h0 = h;
      el.style.opacity = '0';
      h.text(text);
      marks.add(M);
      return h;
    },
    clearMarks() {
      for (const M of [...marks]) M.h0.remove();
    },
    clearCards() {
      queue = [];
      showing = null;
      cardEl.classList.remove('on');
      inkCard(0);
    },
    /** Holds the picture on screen (over the game) until releaseFrame(); resolves false if it cannot be read. It is
     * read just after the engine draws a frame (a GPU canvas is blank between frames). */
    holdFrame() {
      return new Promise((resolve) => {
        let done = false;
        const fin = (v) => !done && ((done = true), resolve(v));
        requestAnimationFrame(() => fin(grab())); // (after the engine's own frame callback, which was asked first)
        setTimeout(() => fin(false), 250); // (no frames: a hidden page, or the game held by a test)
      });
    },
    _grab() {
      try {
        const src = document.getElementById('view');
        if (!src?.width) return false;
        held.width = src.width;
        held.height = src.height;
        const g = held.getContext('2d');
        g.drawImage(src, 0, 0);
        pg.drawImage(held, 0, 0, 64, 36);
        const d = pg.getImageData(0, 0, 64, 36).data;
        let sum = 0;
        for (let i = 0; i < d.length; i += 16) sum += d[i] + d[i + 1] + d[i + 2];
        if (sum < 64) return false; // (a blank read: WebGL gives nothing once its frame is shown)
        hold.from = -1;
        held.style.opacity = '1';
        held.style.display = 'block';
        // (the paper comes over the old room at once and stays while the next one loads: r09's judge saw the last
        // frame of the promise room held, with him frozen mid-run under the stair's words, for seconds)
        veilIn = t;
        veilOut = -1;
        return true;
      } catch {
        return false;
      }
    },
    /** Dissolves the held frame into the new scene over sec seconds of game time. */
    releaseFrame(sec = 1.2) {
      if (veilIn < 0 && held.style.display === 'none') return;
      if (sec < 0.1) return void ((veilIn = veilOut = -1), (held.style.display = 'none'), (veil.style.display = 'none'));
      veilOut = Math.max(t, veilIn + VEIL_IN); // (the paper lifts off the new room once it has wholly covered the old)
    },
    /** The paper alone over the picture (on) or lifting off it, no frame held; resolves when it is wholly over / wholly
     *  off, by game time (so a held test page settles it too). Shares the room change's clock: a room change begun
     *  while a moment's paper is up keeps it. For the special scenes' plates (scenes/veil.js). */
    veil(on = true) {
      if (on) {
        if (veilIn < 0) veilIn = t;
        else if (veilOut >= 0) veilIn = t - VEIL_IN * (1 - Math.min(1, (t - veilOut) / VEIL_OUT)); // (lifting: comes back from where it is)
        veilOut = -1;
      } else if (veilIn >= 0 && veilOut < 0) veilOut = Math.max(t, veilIn + VEIL_IN);
      return new Promise((res) => veilWait.push({ on: !!on, res }));
    },
    /** True from the old room's last frame until the paper has lifted off the new one. */
    get veiled() {
      return veilIn >= 0;
    },
    /** True while the paper between rooms hides the picture whole, or is still coming (living.js waits for it to lift). */
    get veilWhole() {
      return veilIn >= 0 && (veilOut < 0 || t < veilOut);
    },
    get frameHeld() {
      return held.style.display !== 'none';
    },
    /** The card's ink for what lies behind it: 'dark' (dark ink on a pale glow, the default) or 'light' (night). */
    cardTone(tone) {
      card.light = tone === 'light'; // (the scene's own, when the picture behind cannot be read)
      cardEl.classList.toggle('light', card.light);
    },
    figure(rect) {
      fig = rect && Number.isFinite(rect.x) && Number.isFinite(rect.y) ? rect : null;
      // (the stick's resting ring is only a hint, since a thumb anywhere on the left half is the stick: where it
      // would lie on him or on another figure it all but goes, r09 quick look: "the joystick's grey thumb disc sits
      // right on top of the prince's body")
      // (and the same for the act and jump buttons while untouched: on a phone neither he nor anyone with him is drawn
      // under a control, the lead after the r09 quick look)
      if (document.body.classList.contains('touch')) {
        stickEl ||= document.getElementById('stick');
        for (const st of [stickEl, document.getElementById('pp-act'), document.getElementById('pp-jump')]) {
          if (!st || st.classList.contains('held') || st.classList.contains('down')) continue;
          const r = st.getBoundingClientRect(), hit = (b) => b && r.width && r.right > b.x && r.left < b.x + b.w && r.bottom > b.y && r.top < b.y + b.h;
          const shy = hit(fig) || figs.some(hit);
          if (st.classList.contains('pp-shy') !== shy) st.classList.toggle('pp-shy', shy);
        }
      }
    },
    /** The other figures' boxes on screen [{ x, y, w, h }] (CSS px): words and marks keep off them too. */
    figures(list) {
      figs = Array.isArray(list) ? list.filter((b) => b && Number.isFinite(b.x) && Number.isFinite(b.y)) : [];
    },
    heart(v) {
      if (v === undefined) return heartV;
      heartV = Math.max(0, Math.min(1, v));
      heartEl.style.opacity = String(heartV);
      // (brighter is also a wider glow)
      heartEl.style.boxShadow = `0 0 ${4 + 14 * heartV}px rgba(217, 180, 90, ${0.35 + 0.6 * heartV})`;
      return heartV;
    },
    prompt(text) {
      if (text === last.prompt) return;
      last.prompt = text;
      if (text) promptEl.innerHTML = text;
      showPrompt();
    },
    wordMode(on) {
      wordMode = !!on;
      showPrompt();
    },
    word(text, x, y, key) {
      const touch = document.body.classList.contains('touch');
      const k = touch ? '' : key || 'E';
      // (a verse fades out wholly before the next thing shows: no word while its ink is going (r09 D4, D6, D27))
      if (text && card.a > 0.02 && !(showing && t <= showing.until)) text = null;
      if (!text) {
        if (last.word !== null) wordEl.classList.remove('on');
        last.word = null;
        return;
      }
      if (text !== last.word || k !== last.wordKey) {
        last.word = text;
        last.wordKey = k;
        wordEl.firstChild.textContent = k;
        wordEl.lastChild.textContent = text;
        chip.w = wordEl.offsetWidth;
        chip.h = wordEl.offsetHeight;
        wordEl.classList.add('on');
      }
      // (centred over the point, a little above it, and kept inside the window)
      const m = 8;
      const [cx, cy] = offFigures(Math.max(m + ins.l, Math.min(innerWidth - m - ins.r - chip.w, x - chip.w / 2)), Math.max(m + ins.t, Math.min(innerHeight - m - ins.b - chip.h, y - chip.h - 12)), chip.w, chip.h, [x, y]);
      wordEl.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      // (pale or dark ink by what lies behind, as the marks: read now and then, not every frame)
      const now = performance.now();
      if (!(now - (chip.toneAt || 0) < 400)) {
        chip.toneAt = now;
        const tb = toneBehind({ x: cx, y: cy, w: chip.w, h: chip.h });
        if (tb) wordEl.classList.toggle('light', tb === 'light');
      }
    },
    hint(text) {
      // the one instruction on how to look goes for good once it has been read (about 7 s shown): players and the
      // judges' robot who never drag should not have it on every frame
      const now = performance.now();
      if (last.hint && last.hintFrom) last.hintSeen = (last.hintSeen || 0) + (now - last.hintFrom);
      last.hintFrom = text ? now : 0;
      if ((last.hintSeen || 0) > 7000) text = null;
      if (text === last.hint) return;
      last.hint = text;
      if (text) hintEl.textContent = text;
      hintEl.classList.toggle('on', !!text);
    },
    toast(text, sec = 4) {
      if (!text) {
        toast.until = -1;
        return;
      }
      toastEl.textContent = text;
      toast.until = t + sec;
      toast.on = true;
      toastEl.style.top = `${ins.t + 54}px`;
      toast.h = toastEl.offsetHeight;
      toastEl.classList.add('on');
    },
    lids(k) {
      k = Math.max(0, Math.min(1, k));
      if (Math.abs(k - last.lids) < 0.002) return;
      last.lids = k;
      lidsEl.style.display = k > 0 ? 'block' : 'none';
      const h = `${(k * 52).toFixed(2)}%`;
      lidTop.style.height = h;
      lidBot.style.height = h;
    },
    ink(k) {
      k = Math.max(0, Math.min(1, k));
      if (Math.abs(k - last.ink) < 0.002) return;
      last.ink = k;
      inkEl.style.display = k > 0 ? 'block' : 'none';
      inkEl.style.opacity = k.toFixed(3);
    },
    touch({ onActDown = () => {}, onActUp = () => {}, onJump = () => {} } = {}) {
      thumbsUp?.dispose();
      thumbsUp = makeThumbs({ onActDown, onActUp, onJump, word: actWord, onCall: (on) => ui.jumps(on) });
      const h = thumbsUp;
      return {
        dispose() {
          h.dispose();
          if (thumbsUp === h) thumbsUp = null;
        },
        hide: (on) => h.hide(on),
      };
    },
    touchWord(text) {
      actWord = text || null;
      thumbsUp?.word(actWord);
    },
    banner(text) {
      // (no builder's label on a player's screen: a place's "FIRST PASS" sign and the test yard's warnings show only
      // with ?debug; the lead, 12-14: the owner plays the whole story in the preview)
      if (!/[?&]debug\b/.test(location.search)) text = null;
      if (text === last.banner) return;
      last.banner = text;
      if (text) bannerEl.textContent = text;
      bannerEl.classList.toggle('on', !!text);
    },
    debug(text) {
      dbgEl.textContent = text;
    },
    /** The jump button on glass, shown by force (a jump call, the bot); false lets it follow jumpNear again. */
    jumps(on = true) {
      jumpForce = !!on;
      document.body.classList.toggle('pp-jumps', jumpForce || jumpOff > 0);
    },
    /** Shown while a jump has a use (the story's J.near); gone half a second after it has none. */
    jumpNear(near, dt = 0) {
      jumpOff = near ? 0.5 : Math.max(0, jumpOff - dt);
      const on = jumpForce || jumpOff > 0;
      if (document.body.classList.contains('pp-jumps') !== on) document.body.classList.toggle('pp-jumps', on);
    },
    error(e) {
      errEl.style.display = 'block';
      errEl.textContent += (e?.stack || e?.message || e?.reason?.message || String(e)) + '\n';
    },
    /** Once a frame, with game time. */
    /** Called just after the picture is drawn (main.js): a small copy of it, for what lies behind the words. */
    grab() {
      if (!wantGrab) return;
      wantGrab = false;
      const src = document.getElementById('view');
      if (!src || !src.width) return;
      try {
        pg.drawImage(src, 0, 0, 64, 36);
        grabbed = true;
      } catch {}
    },
    update(now) {
      if (now - grabAt > 0.25 || now < grabAt) (grabAt = now), (wantGrab = true);
      t = now;
      // (the top line read against its own ground: pale over dark ink, umber over pale sky, as the cards are; muted gold
      // on Egypt's pale sky could not be read)
      if (grabbed && (now - topAt > 0.5 || now < topAt)) {
        topAt = now;
        const top = document.getElementById('pl-heart');
        const r = top && top.getBoundingClientRect();
        const tone = r && r.width ? toneBehind({ x: r.x, y: r.y, w: r.width, h: r.height + 12 }) : null;
        if (tone) document.body.classList.toggle('pp-top-pale', tone === 'dark');
      }
      const verseGoing = card.a > 0.02 && !(showing && t <= showing.until);
      for (const M of [...marks]) {
        if (verseGoing && !M.inDone) M.from = t; // (a mark not yet in waits until the verse has wholly gone)
        let a = ease(Math.min(1, (t - M.from) / M.inSec)) * (M.dim ?? 1);
        if (a >= (M.dim ?? 1) - 1e-3) M.inDone = true;
        let blur = (1 - a) * 2;
        for (const mv of [...M.moves]) {
          const k = (t - mv.t0) / mv.sec;
          if (mv.kind === 'rise') {
            if (k <= 1) M.y = mv.y0 - mv.dy * ease(Math.min(1, k));
            else if (mv.to && t - mv.t0 > mv.sec + mv.hold) {
              const k2 = Math.min(1, (t - mv.t0 - mv.sec - mv.hold) / mv.toSec);
              if (mv.x0 == null) (mv.x0 = M.x), (mv.y1 = M.y);
              M.x = mv.x0 + (mv.to.x - mv.x0) * ease(k2);
              M.y = mv.y1 + (mv.to.y - mv.y1) * ease(k2);
              a *= 1 - 0.65 * ease(k2);
              if (k2 >= 1) (M.moves.splice(M.moves.indexOf(mv), 1), (M.dim = 0.35), mv.done()); // (thinned where it lands)
            } else if (!mv.to && t - mv.t0 > mv.sec + mv.hold) (M.moves.splice(M.moves.indexOf(mv), 1), mv.done());
          } else if (mv.kind === 'fade') {
            a *= 1 - ease(Math.min(1, k));
            blur = Math.max(blur, Math.min(1, k) * 2);
            if (k >= 1) {
              M.h0.remove();
              mv.done();
            }
          }
        }
        if (M.gone) continue;
        M.h0.at(M.x, M.y);
        M.el.style.opacity = a.toFixed(3);
        M.el.style.filter = blur > 0.02 ? `blur(${blur.toFixed(2)}px)` : '';
      }
      if (veilIn >= 0) {
        // (the paper over the old room in VEIL_IN s; it stays while the new one loads; then it lifts in VEIL_OUT s)
        const a = Math.min(1, (t - veilIn) / VEIL_IN);
        const b = veilOut >= 0 && t >= veilOut ? Math.min(1, (t - veilOut) / VEIL_OUT) : 0;
        veil.style.display = 'block';
        veil.style.opacity = (b > 0 ? 1 - ease(b) : ease(a)).toFixed(3);
        if (a >= 1 && held.style.display !== 'none') held.style.display = 'none';
        if (b >= 1) {
          veilIn = veilOut = -1;
          held.style.display = 'none';
          veil.style.display = 'none';
        }
      }
      if (veilWait.length) {
        const over = veilIn >= 0 && veilOut < 0 && t - veilIn >= VEIL_IN, off = veilIn < 0;
        veilWait = veilWait.filter((w) => ((w.on ? over : off) ? (w.res(true), false) : true));
      }
      if (toast.on && t > toast.until) {
        toast.on = false;
        toast.offAt = t;
        toastEl.classList.remove('on');
      }
      if (showing && t > showing.until) {
        inkCard(ease(1 - (t - showing.until) / OUT));
        if (t > showing.until + OUT) {
          cardEl.classList.remove('on');
          showing = null;
        }
        return;
      }
      if (!showing && queue.length) {
        const { line, sec } = queue.shift();
        const own = line.kind === 'own';
        inkCard(0);
        cardEl.classList.toggle('own', own);
        srcEl.innerHTML = own ? '' : esc(line.src || '');
        srcEl.style.display = own || !line.src ? 'none' : '';
        textEl.innerHTML = esc(line.t || '');
        cardEl.classList.remove('pp-step');
        card.w = cardEl.offsetWidth;
        card.h = cardEl.offsetHeight;
        card.hFull = card.h; // (its height at the full size: the phone page's step down is judged on this)
        card.under = titleUp();
        pickTop();
        // (the poem's words stand in the upper part, under the gold line (the lead, 12-10: the ground and the figures
        // are at the foot of these paintings); to the foot only while he is under the top band)
        card.band = overlap(topY()) > 0 && overlap(footY()) < overlap(topY()) ? 'foot' : 'top';
        card.clearSince = t;
        card.shiftAt = -1;
        card.top = null;
        card.at = t;
        setTop();
        fitTone();
        cardEl.classList.add('on');
        showing = { until: t + sec, line };
        return;
      }
      if (!showing) return;
      if (toast.on) card.under = true; // (a title that comes while a line is up takes its room)
      // the figure under the card: to the foot band at once; back to the top once he has been clear of it a while
      const atTop = overlap(topY());
      if (atTop > 0) card.clearSince = t;
      const want = atTop > 0 && overlap(footY()) < atTop ? 'foot' : card.band === 'foot' && t - card.clearSince < 0.8 ? 'foot' : 'top';
      let dip = 1;
      if (card.shiftAt >= 0) {
        const k = (t - card.shiftAt) / SHIFT;
        if (k >= 0.5 && card.top !== null && card.movedAt !== card.shiftAt) (card.movedAt = card.shiftAt), setTop(), fitTone(); // (moved while unseen)
        if (k >= 1) card.shiftAt = -1;
        else dip = Math.abs(1 - 2 * k);
      } else if (want !== card.band) {
        card.under = titleUp(); // (it moves unseen: the title's room is given back once the title has gone)
        if (want === 'top') pickTop();
        else (card.topShift = 0), (card.dx = 0);
        card.band = want;
        card.shiftAt = t;
        dip = 1;
      } else setTop();
      inkCard(ease(Math.min(1, (t - card.at) / IN)) * dip);
      // the ground behind it changes as he walks (pale fog coming over a dark hall): read it again now and then, and
      // change the ink when two reads running agree (proof r04: pale words on pale fog)
      if (t - (card.toneAt ?? -9) > (ui.arriving ? 0.25 : 0.6)) {
        card.toneAt = t;
        // (the ground under the top band read again too: at a scene's first frames the picture is not drawn yet, so
        // the first read found nothing and the words stayed on the ink; cast-r20, Maishan's J 18)
        if (card.band === 'top' && card.shiftAt < 0) {
          const was = card.topShift || 0, wasX = card.dx || 0;
          pickTop();
          if ((card.topShift || 0) !== was || (card.dx || 0) !== wasX) (card.shiftAt = t);
        }
        const now = toneBehind();
        const cur = cardEl.classList.contains('light') ? 'light' : 'dark';
        if (now && now !== cur) {
          if (card.toneWant === now || ui.arriving) (cardEl.classList.toggle('light', now === 'light'), (card.toneWant = null));
          else card.toneWant = now;
        } else card.toneWant = null;
      }
    },
    /** Any press hastens the poem's card (the lead, 12-10: a line never waits on a key; it goes by itself, and a key
        may hasten it): once it has been up a moment, it goes now. */
    hasten() {
      if (showing && t <= showing.until && t - card.at > 1.0) showing.until = t;
    },
    get cardShowing() {
      return showing && t <= showing.until ? showing.line : null;
    },
    get cardBand() {
      return showing ? card.band : null;
    },
    get cardGround() {
      return { shift: card.topShift || 0, reads: card.dbg || null }; // (for the tools: what the top band read)
    },
    get hintShowing() {
      return last.hint;
    },
    get promptShowing() {
      return last.prompt;
    },
    get wordShowing() {
      return last.word;
    },
  };
  return ui;
}

/* ───────── the thumb buttons ───────── */
function makeThumbs({ onActDown, onActUp, onJump, word, onCall }) {
  const btn = (id, label) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.id = id;
    b.className = 'pp-thumb';
    b.innerHTML = `${ENSO}<span></span>`;
    const stickRing = document.getElementById('stick');
    if (stickRing && !stickRing.querySelector('svg')) stickRing.insertAdjacentHTML('afterbegin', ENSO);
    b.lastChild.textContent = label;
    b.setAttribute('aria-label', label || 'act');
    document.body.append(b);
    return b;
  };
  $('pp-act')?.remove();
  $('pp-jump')?.remove();
  const act = btn('pp-act', '');
  const jump = btn('pp-jump', 'jump');
  // (shown on glass from the first call for a jump on: ch1's channel, a chase's gateway; ui.jumps(true) does the same)
  let calling = false;
  new MutationObserver(() => calling !== jump.classList.contains('pp-call') && onCall?.((calling = !calling))).observe(jump, { attributes: true, attributeFilter: ['class'] });
  // (the jump button's circle turned, so the two are not stamped from one block)
  jump.firstChild.style.transform = 'rotate(140deg)';
  let hidden = false;

  // a press acts at once (not on release); a hold is held until the finger lifts or slides away; nothing reaches the
  // picture behind (no stray tap-act, no look drag)
  let actId = null;
  const actDown = (e) => {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    if (actId !== null) return;
    actId = e.pointerId;
    try {
      act.setPointerCapture(e.pointerId);
    } catch {}
    act.classList.add('down');
    onActDown();
  };
  const actUp = (e) => {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation?.();
    if (actId === null || (e.pointerId !== undefined && e.pointerId !== actId)) return;
    actId = null;
    act.classList.remove('down');
    onActUp();
  };
  const jumpDown = (e) => {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    jump.classList.add('down');
    onJump();
  };
  const jumpUp = (e) => {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    jump.classList.remove('down');
  };
  const swallow = (e) => {
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
  };
  act.addEventListener('pointerdown', actDown);
  act.addEventListener('pointerup', actUp);
  act.addEventListener('pointercancel', actUp);
  act.addEventListener('lostpointercapture', actUp);
  jump.addEventListener('pointerdown', jumpDown);
  jump.addEventListener('pointerup', jumpUp);
  jump.addEventListener('pointercancel', jumpUp);
  jump.addEventListener('pointerleave', jumpUp);
  for (const b of [act, jump]) {
    for (const ev of ['click', 'contextmenu', 'touchstart', 'touchend', 'pointermove', 'dblclick']) b.addEventListener(ev, swallow, { passive: false });
  }

  const setWord = (w) => {
    act.lastChild.textContent = w || '';
    act.setAttribute('aria-label', w || 'act');
    act.classList.toggle('quiet', !w);
  };
  setWord(word);
  const show = () => {
    const on = !hidden && thumbs();
    act.classList.toggle('show', on);
    jump.classList.toggle('show', on);
    for (const id of ['hint', 'prompt']) $(id)?.classList.toggle('pp-aside', on);
    if (!on && actId !== null) actUp({ pointerId: actId });
  };
  show();
  addEventListener('resize', show);
  const watch = new MutationObserver(show);
  watch.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  return {
    word: setWord,
    hide(on) {
      hidden = !!on;
      show();
    },
    shown: () => act.classList.contains('show'),
    dispose() {
      if (actId !== null) actUp({ pointerId: actId });
      removeEventListener('resize', show);
      watch.disconnect();
      for (const id of ['hint', 'prompt']) $(id)?.classList.remove('pp-aside');
      act.remove();
      jump.remove();
    },
  };
}
