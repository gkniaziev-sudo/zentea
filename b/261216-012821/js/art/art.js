// Fills the design templates (designs.js) the way each design's renderVals does, and draws the
// few things that exist only in the iOS code: cups (TeaCup.swift CupArt), the table, the chaban,
// the bamboo shelf and the growing altar's flames and lanterns. Everything is an SVG string.
import { GUEST_ART } from './guests.js';
import * as D from './designs.js';
import { isExtra, extraArt, extraIcon } from './accessories.js';
import * as DC from './decor.js';
import { PLANTS_DETAILED } from './plants.js';
import { CUSHIONS_DETAILED } from './cushions.js';
import { FRIEND_CUSHIONS, FRIEND_PLANTS } from './friends.js';
import { furnitureSVG } from './furniture.js';
import { teapotSVG, jarSVG, JAR_BOTTOM } from './teaart.js';
import { shopCatSVG } from '../ambient.js';
export { teapotSVG, jarSVG, JAR_BOTTOM };

export const BRUSH = "'Ma Shan Zheng', 'LXGW WenKai TC', 'Kaiti SC', STKaiti, serif";

let uidN = 0;
export const uid = () => `u${(++uidN).toString(36)}`;

/** {{a.b}} → values.a.b, as the design runtime does. */
export function fill(t, values) {
  return t.replace(/\{\{\s*([^}]*?)\s*\}\}/g, (_, key) => {
    const v = key.split('.').reduce((o, k) => (o == null ? o : o[k]), values);
    return v == null ? '' : String(v);
  });
}

export function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const c = (s) => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * f)));
  return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
}

export function mix(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  t = Math.max(0, Math.min(1, t));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

/** Puts a whole <svg> at a place inside another one. */
export const place = (svg, x, y, w, h) => svg.replace(/<svg\b([^>]*)>/, (m, attrs) =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}"${attrs.replace(/\s(width|height|x|y)="[^"]*"/g, '')}>`);

const on = (v) => (v ? 'inline' : 'none');

// ------------------------------------------------------------------ Bun

/**
 * Bun in an outfit: { robe, head, face, hand } where robe is a catalogue robe.
 * `closed` draws his eyes closed; with `blink` both eye sets are there, classed for CSS.
 */
export function bunSVG(robe, outfit = {}, { closed = false, blink = false, size = 160, live = blink } = {}) {
  const p = robe.p;
  const legend = robe.tier === 'legendary';
  const a = outfit.head, f = outfit.face, h = outfit.hand;
  const mixB = [robe.bc || '#8A4B33', robe.bc2 || robe.bc || '#8A4B33', robe.bc3 || robe.bc || '#8A4B33'];
  const bf = {}; for (let i = 0; i < 6; i++) bf[`b${i}`] = mixB[i % 3];
  const tpl = D.BUN_T.replace('<g style="display: {{d.fan}}">', '<!--extra-->$&')
    .replace('</defs>', '</defs><!--bk-->').replace('<g style="display: {{d.panda}}">', '<!--/bk-->$&');
  let svg = fill(tpl, {
    uid: uid(), w: size, h: Math.round(size * 150 / 160),
    robe: robe.c, robeDark: robe.d, trim: robe.t,
    beadsDisp: on(robe.b), bowDisp: on(a === 'bow'), blossomDisp: on(a === 'blossom'), pinsDisp: on(a === 'pins'),
    charsDisp: on(p === 'chars'), cloudDisp: on(!p || p === 'none'), waveDisp: on(p === 'waves'), bigCloudDisp: on(p === 'clouds'),
    bambooDisp: on(p === 'bamboo' || p === 'inkl'), inkDisp: on(p === 'inkl'), tasselDisp: on(legend),
    bc: robe.bc || '#8A4B33', bs: robe.bs || '#5A2E1E', pc: robe.pc || '#F2B652',
    phoenixDisp: on(p === 'phoenix'), neonDisp: on(p === 'neon'), glintDisp: on(robe.glint), bf,
    dragonDisp: on(p === 'dragon'), sheenDisp: on(legend), c1: robe.c1 || '龍', c2: robe.c2 || '禅',
    d: {
      steamer: on(a === 'steamer'), straw: on(a === 'straw'), crown: on(a === 'crown'), nightcap: on(a === 'nightcap'), catears: on(a === 'catears'),
      master: on(f === 'master'), glasses: on(f === 'glasses'), mask: on(f === 'mask'),
      fan: on(h === 'fan'), scroll: on(h === 'scroll'), flute: on(h === 'flute'), cup: on(h === 'cup'),
      bird: 'none', frog: 'none', panda: 'none',
    },
    openDisp: blink ? 'inline" class="eyes-open' : on(!closed),
    closedDisp: blink ? 'none" class="eyes-closed' : on(closed),
  });
  // The Dragon's back piece comes alive where Bun is large (the terrace, the wardrobe), as iOS does.
  if (p === 'dragon' && live) svg = dragonMotion(svg);
  if (p === 'phoenix' && live) svg = phoenixMotion(svg);
  if (p === 'inkl' && live) svg = inkMotion(svg);
  if (p === 'neon' && live) svg = zenithMotion(svg);
  // On the terrace the Dragon's clouds and the Phoenix's wings barely showed past his shoulders (the
  // experts' review): where Bun is large they're drawn 1.18× about his shoulders.
  const big = live && (p === 'dragon' || p === 'phoenix' || p === 'neon');
  svg = svg.replace('<!--bk-->', big ? '<g transform="translate(80 84) scale(1.18) translate(-80 -84)">' : '').replace('<!--/bk-->', big ? '</g>' : '');
  // Face items added in iOS after the design go over his face, under the hand items.
  svg = svg.replace('<!--extra-->', (p === 'code' ? extraArt('shades') : '') + [a, f, h].filter(isExtra).map(extraArt).join(''));
  // The common robes in more detail (web version only): cloth, light, folds, a stitched hem and a motif of their own.
  if (robe.tier === 'common') svg = commonRobe(svg, robe);
  // The code robe (web version only): green glyphs running down the hem, clipped to the robe.
  // The Code skin (web version only): code falling behind him, the coat's tails, green code on the hem
  // (which, where Bun is large, shows now and then and falls), and his dark shades, part of the skin.
  if (p === 'code') svg = svg.replace('</defs>', '</defs>' + codeBack(live) + coatTails());
  if (p === 'code') svg = svg.replace('<path d="M15 104 C38 122 122 122 145 104" fill="none"', codeCoat() + '<path d="M15 104 C38 122 122 122 145 104" fill="none"');
  if (p === 'code') svg = svg.replace(/(<path d="M74 122 L80 126 L86 122"[^>]*><\/path>)/, '$1' + codeLapels());
  if (p === 'code') svg = svg.replace('<ellipse cx="68" cy="127" rx="9"', codeBeads(live) + '<ellipse cx="68" cy="127" rx="9"');
  if (p === 'code') svg = svg.replace(/(<path d="M15 104 C38 122 122 122 145 104 C144 130 117 139 80 139 C43 139 16 130 15 104Z" fill="url\(#robe[^)]*\)"><\/path>)/, '$1' + codeRain(live));
  // The Old master's long beard hangs behind his paws and whatever they hold (the user's call; the design
  // and iOS draw it over them). Brows and moustache stay where they are.
  if (f === 'master') {
    const beard = svg.match(/<path d="M66 102 Q80 110 94 102[^>]*><\/path><path d="M74 112 q2 10 0 18[^>]*><\/path>/);
    const paws = svg.indexOf('<ellipse cx="68" cy="127"');
    if (beard && paws > 0) svg = svg.replace(beard[0], '').replace('<ellipse cx="68" cy="127"', beard[0] + '<ellipse cx="68" cy="127"');
  }
  return svg.replace(/font-family="[^"]*Ma Shan Zheng[^"]*"/g, `font-family="${BRUSH}"`);
}

/**
 * The Dragon's motion, from iOS LegendaryBackPiece.swift (DragonMotion): the three ruyi clouds drift
 * on their own (3.2 across over 11 s, 1.6 up and down over 8.3 s, phases 0, 0.4, 0.7), the pearl's glow
 * breathes over 6 s, and its flame leans ±5° over 2.3 s and flickers from its base on three waves that
 * never line up. CSS animations on wrapper groups (css/app.css `.dg-*`), so nothing is redrawn.
 */
function dragonMotion(svg) {
  const wrap = (open, i) => {
    const m = svg.match(new RegExp(open.replace(/[()]/g, '\\$&') + '.*?</g>'));
    if (m) svg = svg.replace(m[0], `<g class="dg-x dg-${i}"><g class="dg-y dg-${i}">${m[0]}</g></g>`);
  };
  wrap('<g transform="translate(-4 84)">', 'a');
  wrap('<g transform="translate(-10 64) scale(0.7)">', 'b');
  wrap('<g transform="translate(164 84) scale(-1 1)">', 'c');
  const id = 'dg' + uid();
  const glow = `<radialGradient id="${id}"><stop offset="0" stop-color="#FFE9B0" stop-opacity="0.8"/><stop offset="1" stop-color="#FFC85A" stop-opacity="0"/></radialGradient>`
    + `<circle class="dg-glow" cx="152" cy="48" r="20" fill="url(#${id})"/>`;
  const flame = svg.match(/<path d="M150 44 q-4 -6[^>]*><\/path>/);
  if (flame) svg = svg.replace(flame[0], glow + `<g class="dg-lean"><g class="dg-fl1"><g class="dg-fl2"><g class="dg-fl3">${flame[0]}</g></g></g></g>`);
  return svg;
}

/** The index just past the </g> that closes the <g …> starting at `at`. */
function closeOf(svg, at) {
  const re = /<g\b|<\/g>/g;
  re.lastIndex = at;
  let depth = 0, m;
  while ((m = re.exec(svg))) {
    depth += m[0] === '</g>' ? -1 : 1;
    if (!depth) return m.index + 4;
  }
  return -1;
}

/**
 * The Phoenix's motion, from iOS PhoenixMotion: every flame on the wings leaps and leans on its own
 * rhythm from its base, the flames breathe in brightness, the two long plumes sway from their roots
 * (±6° and ±5° over 6.3 s and 7.4 s), and the wings open a few degrees from the shoulder and close
 * again over 12 s, the feathers fanning a little further (in iOS they open with the breath in a sit;
 * the web version has no sit, so it's a slow calm breath of its own). The right wing is the left one
 * mirrored, a little behind it in time. CSS on wrapper groups (css/app.css `.ph-*`).
 */
/**
 * The Ink robe's motion, from iOS LegendaryBackPiece.swift (InkMotion). The five floating characters
 * (in traditional, as iOS: 靜 道 心 空 氣) each live 16–24 s: they fade in, drift up 16 and turn from -6°
 * to +2°, and from 55% of their life spread away like ink in water (the character swells while three
 * faint ghosts drift off it), then come back at another spot outside the ensō. iOS draws the ensō with
 * the breath in a sit; here, with no sit, it's brushed again once every 32 s: it fades, the stroke runs
 * along its arc, the seal comes down and the drops fall from the flick, then it stands complete.
 * CSS animations (css/app.css `.ik-*`), so nothing is redrawn.
 */
const INK_CHARS = [['靜', 16, 0.7, 18], ['道', 15, 0.6, 22], ['心', 12, 0.45, 20], ['空', 12, 0.4, 24], ['氣', 11, 0.35, 16]];
// Spots outside the ensō, as iOS, but on the left only above the lucky cat (Bun's x -47…-5, y 36…98 on
// the terrace): the design's -14,56 / -8,118 / -22,88 lay on his face once the characters grew (the user's call).
const INK_SPOTS = [[-30, 8], [176, 62], [-6, -18], [170, 124], [30, -6], [-40, 26], [184, 94], [0, 14], [160, 14], [-18, -40], [186, 36]];
function inkMotion(svg) {
  const enso = svg.match(/<path d="M130\.1 18\.2 A78 78 0 1 1 93\.5 1\.2"[^>]*><\/path><path d="M118 8 A78[^>]*><\/path><path d="M60 2\.6[^>]*><\/path><g fill="#1E1C1A"><circle cx="137"[^]*?<\/g>/);
  const chars = svg.match(/<g fill="#1E1C1A" font-family="[^"]*" text-anchor="middle"><text x="-14"[^]*?<\/g>/);
  const seal = svg.match(/<rect x="97" y="-7" width="9" height="9"[^>]*><\/rect>/);
  if (!enso || !chars || !seal) return svg;
  const brushed = enso[0]
    .replace('<path d="M130.1 18.2', '<path class="ik-arc" pathLength="100" d="M130.1 18.2')
    .replace('<path d="M118 8', '<path class="ik-flick" d="M118 8')
    .replace('<path d="M60 2.6', '<path class="ik-streak" d="M60 2.6')
    .replace(/<circle cx="(137|142|134)"/g, (m, x) => `<circle class="ik-d ik-d${{ 137: 0, 142: 1, 134: 2 }[x]}" cx="${x}"`);
  const font = chars[0].match(/font-family="([^"]*)"/)[1];
  // On the terrace the design's characters were too small and pale to see dissolve (the user's call):
  // 1.4× larger and a third darker where Bun is large.
  const lives = INK_CHARS.map(([ch, size0, op0, life], k) => {
    const size = Math.round(size0 * 1.4), op = Math.min(0.9, +(op0 * 1.35).toFixed(2));
    // Three lives in a row at three spots (iOS picks the spot by the life's number), each life starting
    // part-way through, as iOS does (k × 0.23).
    const spots = [0, 1, 2].map((n) => INK_SPOTS[(k + n * (2 * k + 3)) % INK_SPOTS.length]);
    const delay = `animation-delay:${(-k * 0.23 * life).toFixed(2)}s`;
    const r = 0.2 * size;
    const glyph = (cls, dx, dy) => `<g class="ik-g ${cls}" style="--dx:${dx.toFixed(1)}px;--dy:${dy.toFixed(1)}px;animation-duration:${life}s;${delay}"><text font-size="${size}" opacity="${op}">${ch}</text></g>`;
    return `<g class="ik-spot" style="--x0:${spots[0][0]}px;--y0:${spots[0][1]}px;--x1:${spots[1][0]}px;--y1:${spots[1][1]}px;--x2:${spots[2][0]}px;--y2:${spots[2][1]}px;animation-duration:${3 * life}s;${delay}">`
      + `<g class="ik-life" style="animation-duration:${life}s;${delay}">${glyph('ik-main', 0, 0)}${glyph('ik-gh', -r, 0.4 * r)}${glyph('ik-gh', r, -0.3 * r)}${glyph('ik-gh', 0.3 * r, r)}</g></g>`;
  }).join('');
  return svg.replace(chars[0], '').replace(seal[0], '')
    .replace(enso[0], `<g class="ik-enso">${brushed}<g class="ik-seal">${seal[0]}</g></g><g fill="#1E1C1A" font-family="${font}" text-anchor="middle">${lives}</g>`);
}

/**
 * The Zenith robe's motion, from iOS LegendaryBackPiece.swift (ZenithMotion). The back piece is drawn
 * again from iOS's numbers rather than wrapped: a soft white band runs up each light blade from base to
 * tip about every 4 s and rests (each blade on its own rhythm), the orbit halo's inner dashes run round
 * and a bright point circles it every 14 s (brighter in front), the nine crystals bob, sway and slowly
 * turn about their long axis (11–21 s a turn), showing the violet face then the ice face and catching
 * the light, the sparks twinkle, and the aura and the rays (dashes streaming outward) breathe over 8 s.
 * As iOS, the design's blur glows become soft radial glows and wide faint strokes, so nothing is
 * blurred every frame. The wings open only with the breath of a sit in iOS, so they stay still here.
 * CSS animations (css/app.css `.zn-*`) and one SMIL path for the bright point. Reduce Motion: nothing
 * moves; the blades brighten and dim, the aura fades.
 */
const ZN_BLADES = [[26, 100, -70, 5, 40, 50, 44], [28, 98, -45, 6, 46, 57, 50], [32, 96, -20, 4.5, 36, 45, 40],
  [134, 100, 70, 5, 40, 50, 44], [132, 98, 45, 6, 46, 57, 50], [128, 96, 20, 4.5, 36, 45, 40]];
const ZN_SMALL = [[27, 99, -57, 32, 40], [30, 97, -32, 36, 44], [133, 99, 57, 32, 40], [130, 97, 32, 36, 44]];
// The side crystals sit higher and further out than the design's (-16,40 and -26,108, mirrored): there
// they lay on the lucky cat on the terrace, as the Ink's characters did, and the lower ones on the bonsai.
const ZN_CRYSTALS = [[-14, 16, -20, 1.1], [174, 16, 20, 1.1], [8, -4, -10, 0.8], [152, -4, 10, 0.8], [-40, 60, -30, 0.9],
  [200, 60, 30, 0.9], [66, -6, -8, 0.6], [80, -13, 0, 0.75], [94, -6, 8, 0.6]];
const ZN_SPARKS = [[-22, 78, 2.6], [-6, 46, 2.2], [178, 78, 2.6], [163, 46, 2.2]];
const ZN_RAYS = 'M28.0 40.0 L-10.1 18.0 M50.0 18.0 L28.0 -20.1 M80.0 10.0 L80.0 -34.0 M110.0 18.0 L132.0 -20.1 M132.0 40.0 L170.1 18.0 M140.0 70.0 L184.0 70.0 M20.0 70.0 L-24.0 70.0';
const rnd01 = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
function zenithMotion(svg) {
  const start = svg.indexOf('<circle cx="80" cy="80" r="100" fill="url(#zaura');
  if (start < 0) return svg;
  const crystalEnd = '<path d="M-5 0 H5" stroke="#FFFFFF" stroke-width="0.6" opacity="0.8"></path></g>';
  let end = start;
  for (let k = 0; k < ZN_CRYSTALS.length; k++) { end = svg.indexOf(crystalEnd, end); if (end < 0) return svg; end += crystalEnd.length; }
  const u = svg.slice(start).match(/zaura([^)"]*)/)[1];
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = (v) => +v.toFixed(2);
  const defs = `<defs><linearGradient id="znband${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
    + `<radialGradient id="znv${u}"><stop offset="0" stop-color="#9B6BFF" stop-opacity="0.35"/><stop offset="1" stop-color="#9B6BFF" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="znc${u}"><stop offset="0" stop-color="#4FE3F0" stop-opacity="0.45"/><stop offset="1" stop-color="#4FE3F0" stop-opacity="0"/></radialGradient>`
    + `<radialGradient id="znw${u}"><stop offset="0" stop-color="#fff" stop-opacity="0.9"/><stop offset="1" stop-color="#4FE3F0" stop-opacity="0"/></radialGradient>`
    + ZN_BLADES.map((b, i) => `<clipPath id="znk${u}_${i}"><path d="M0 0 L${-b[3]} ${-b[4]} L0 ${-b[5]} L${b[3]} ${-b[4]} Z"/></clipPath>`).join('')
    + ZN_SMALL.map((b, i) => `<clipPath id="znk${u}_s${i}"><path d="M0 0 L-3.5 ${-b[3]} L0 ${-b[4]} L3.5 ${-b[3]} Z"/></clipPath>`).join('') + '</defs>';
  // A blade with its band of light: the band is a soft white strip clipped to the blade, running up it.
  const band = (clip, tip, seed) => {
    const period = f(4.2 + 0.5 * rnd01(seed * 10 + 7));
    return `<g clip-path="url(#${clip})"><rect class="zn-band" x="-8" y="${f(-0.18 * tip)}" width="16" height="${f(0.36 * tip)}" fill="url(#znband${u})" style="--tip:${tip};animation-duration:${period}s;animation-delay:${f(-0.37 * seed * period)}s"/></g>`;
  };
  const blades = ZN_BLADES.map((b, i) => {
    const d = `M0 0 L${-b[3]} ${-b[4]} L0 ${-b[5]} L${b[3]} ${-b[4]} Z`;
    return `<g transform="translate(${b[0]} ${b[1]}) rotate(${b[2]})"><path d="${d}" fill="url(#blade${u})"/>${band(`znk${u}_${i}`, b[5], i)}`
      + `<path d="${d}" fill="none" stroke="#BFF8FF" stroke-width="0.9"/><path d="M0 -4 V${-b[6]}" stroke="#FFFFFF" stroke-width="0.7" opacity="0.8"/></g>`;
  }).join('');
  const small = ZN_SMALL.map((b, i) => {
    const d = `M0 0 L-3.5 ${-b[3]} L0 ${-b[4]} L3.5 ${-b[3]} Z`;
    return `<g transform="translate(${b[0]} ${b[1]}) rotate(${b[2]})"><path d="${d}" fill="none" stroke="#4FE3F0" stroke-width="3" opacity="0.18"/><path d="${d}" fill="url(#blade${u})"/>`
      + `${band(`znk${u}_s${i}`, b[4], 6.5 + i)}<path d="${d}" fill="none" stroke="#E6FBFF" stroke-width="0.8"/></g>`;
  }).join('');
  const sparks = ZN_SPARKS.map(([x, y, s], i) => {
    const cx = f(x + s / 2), cy = f(y + s / 2);
    return `<g class="zn-spark" style="animation-duration:${f(2.6 + 0.4 * i)}s;animation-delay:${f(-0.3 * i * (2.6 + 0.4 * i))}s"><circle cx="${cx}" cy="${cy}" r="${f(4 * s)}" fill="url(#znc${u})"/>`
      + `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#4FE3F0" transform="rotate(45 ${cx} ${cy})"/></g>`;
  }).join('');
  const crystals = ZN_CRYSTALS.map(([x, y, r, s], i) => {
    const turn = f(11 + 1.3 * i), delay = f(-0.17 * i * turn);
    return `<g transform="translate(${x} ${y})"><g class="zn-bob" style="animation-duration:${f(5.5 + 0.7 * i)}s;animation-delay:${f(-0.13 * i * (5.5 + 0.7 * i))}s">`
      + `<circle cy="1" r="${f(12 * s)}" fill="url(#znv${u})"/><g class="zn-sway" style="animation-duration:${9 + i}s;animation-delay:${f(-0.21 * i * (9 + i))}s">`
      + `<g transform="rotate(${r}) scale(${s})"><g class="zn-turn" style="animation-duration:${turn}s;animation-delay:${delay}s">`
      + `<path d="M0 -9 L5 0 L0 11 Z" fill="#9B6BFF"/><path d="M0 -9 L-5 0 L0 11 Z" fill="#BFF8FF"/>`
      + `<path class="zn-catch" d="M0 -9 L-5 0 L0 11 Z" fill="#fff" style="animation-duration:${turn}s;animation-delay:${delay}s"/>`
      + `<path d="M0 -9 L5 0 L0 11 L-5 0 Z" fill="none" stroke="#FFFFFF" stroke-width="0.8"/><path d="M-5 0 H5" stroke="#FFFFFF" stroke-width="0.6" opacity="0.8"/></g></g></g></g></g>`;
  }).join('');
  // The bright point circling the halo, brighter and larger as it passes in front (SMIL, so it follows the ellipse).
  const orbit = 'M116 13 A36 9 0 1 1 44 13 A36 9 0 1 1 116 13';
  const point = still ? '' : `<g><animateMotion dur="14s" repeatCount="indefinite" path="${orbit}"/>`
    + `<circle r="5" fill="url(#znw${u})"><animate attributeName="opacity" dur="14s" repeatCount="indefinite" values="0.6;1;0.6;0.15;0.6"/></circle>`
    + `<circle r="1.3" fill="#fff"><animate attributeName="opacity" dur="14s" repeatCount="indefinite" values="0.6;1;0.6;0.2;0.6"/><animate attributeName="r" dur="14s" repeatCount="indefinite" values="1.1;1.5;1.1;0.7;1.1"/></circle></g>`;
  const piece = defs
    + `<g class="zn-aura"><circle cx="80" cy="80" r="92" fill="url(#zaura${u})"/></g>`
    + `<path class="zn-rays" d="${ZN_RAYS}" fill="none" stroke="#E6FBFF" stroke-width="1.2" stroke-linecap="round" stroke-dasharray="10 6"/>`
    + `<ellipse cx="80" cy="13" rx="36" ry="9" fill="none" stroke="#4FE3F0" stroke-width="4.5" opacity="0.18"/><ellipse cx="80" cy="13" rx="36" ry="9" fill="none" stroke="#4FE3F0" stroke-width="1.6"/>`
    + `<ellipse class="zn-dash" cx="80" cy="13" rx="27" ry="6.5" fill="none" stroke="#9B6BFF" stroke-width="1" stroke-dasharray="3 3"/>${point}`
    + `<g class="zn-blades">${blades}${small}</g>${sparks}${crystals}`;
  return svg.slice(0, start) + piece + svg.slice(end);
}

function phoenixMotion(svg) {
  svg = svg.replace(/<g><path transform="translate\(-10 64\)/g, '<g class="ph-flames"><path transform="translate(-10 64)');
  let i = 0;
  svg = svg.replace(/<path transform="translate\((-?[\d.]+) (-?[\d.]+)\)[^"]*" d="M0 0 C-6 -8 -4 -18 2 -26[^>]*><\/path>/g, (m, x, y) => {
    const n = i++;
    return `<g class="ph-fl" style="transform-origin:${x}px ${y}px;animation-duration:${(1.1 + ((n * 0.37) % 0.9)).toFixed(2)}s;animation-delay:-${((n * 0.61) % 2).toFixed(2)}s">${m}</g>`;
  });
  [0, 1, 2].forEach((k) => {
    const open = ['<g transform="translate(27 97) rotate(-64) scale(1)">', '<g transform="translate(27 97) rotate(-42) scale(1.12)">', '<g transform="translate(27 97) rotate(-20) scale(0.92)">'][k];
    svg = svg.split(open).map((part, j) => (j ? `<g class="ph-fan ph-fan${k}">${open}${part.replace('</g>', '</g></g>')}` : part)).join('');
  });
  let w = 0;
  svg = svg.replace(/<path d="M31 100 C14 99[^>]*><\/path><path d="M31 100 C14 99[^>]*><\/path><circle cx="-13" cy="74"[^>]*><\/circle>/g, (m) => `<g class="ph-low${w++ ? ' ph-w2' : ''}">${m}</g>`);
  w = 0;
  svg = svg.replace(/<path d="M30 96 C22 80 30 64[^>]*><\/path><path d="M30 96 C22 80 30 64[^>]*><\/path><circle cx="20.5" cy="38.5"[^>]*><\/circle>/g, (m) => `<g class="ph-high${w++ ? ' ph-w2' : ''}">${m}</g>`);
  // The wings: the left one has a wrapper group of its own; the right one is wrapped inside its mirror.
  svg = svg.replace('<g><g class="ph-flames">', '<g class="ph-wing"><g class="ph-flames">');
  const mirror = '<g transform="translate(160 0) scale(-1 1)"><g class="ph-flames">';
  const at = svg.indexOf(mirror);
  if (at >= 0) {
    const end = closeOf(svg, at);
    const inner = at + mirror.indexOf('<g class="ph-flames">');
    svg = svg.slice(0, inner) + '<g class="ph-wing ph-w2">' + svg.slice(inner, end - 4) + '</g>' + svg.slice(end - 4);
  }
  return svg;
}

// ------------------------------------------------------------------ the common robes, in detail

const ROBE_D = 'M15 104 C38 122 122 122 145 104 C144 130 117 139 80 139 C43 139 16 130 15 104Z';
const mirror = (g) => `${g}<g transform="translate(160 0) scale(-1 1)">${g}</g>`;
/** Each common robe's own small motif at its sides, in its trim colour, where the design has two little waves. */
const COMMON_MOTIF = {
  // Saffron, the monk's robe: a lotus of three petals on a line of water.
  saffron: (t) => mirror(`<g fill="none" stroke="${t}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M30 124 c-3 -3 -3 -7 0 -10 c3 3 3 7 0 10z"/><path d="M30 124 c-4 -1 -7 -4 -7 -7 c3 0 6 3 7 7z M30 124 c4 -1 7 -4 7 -7 c-3 0 -6 3 -7 7z"/>
    <path d="M23 126.5 q3.5 -1.6 7 0 q3.5 1.6 7 0" opacity="0.8"/></g>`),
  // Jade: a round medallion of four petals, as on old jade discs.
  jade: (t) => mirror(`<g fill="none" stroke="${t}" stroke-width="1.1"><circle cx="30" cy="120.5" r="5.4"/>
    <path d="M30 116.6 q2 3.9 0 7.8 q-2 -3.9 0 -7.8z M26.1 120.5 q3.9 -2 7.8 0 q-3.9 2 -7.8 0z" stroke-width="0.9"/></g><circle cx="30" cy="120.5" r="1" fill="${t}"/>`),
  // Midnight: three little stars, the brightest with four points.
  midnight: (t) => mirror(`<g fill="${t}"><path d="M30 115 l1.1 3.9 l3.9 1.1 l-3.9 1.1 l-1.1 3.9 l-1.1 -3.9 l-3.9 -1.1 l3.9 -1.1z"/>
    <circle cx="23.6" cy="124.6" r="1"/><circle cx="36.4" cy="125.8" r="0.8"/><circle cx="25" cy="116.4" r="0.6" opacity="0.8"/></g>`),
  // Lantern: a small round lantern with its cap, ribs and tassel.
  lantern: (t) => mirror(`<g stroke="${t}" stroke-linecap="round"><path d="M30 112.4 v2" stroke-width="1"/>
    <rect x="27.4" y="114.2" width="5.2" height="1.6" rx="0.5" fill="${t}" stroke="none"/>
    <ellipse cx="30" cy="120" rx="4.6" ry="4.4" fill="none" stroke-width="1.2"/><path d="M30 115.8 v8.4 M27.4 116.6 q-1.4 3.4 0 6.8 M32.6 116.6 q1.4 3.4 0 6.8" fill="none" stroke-width="0.7"/>
    <rect x="27.4" y="124.2" width="5.2" height="1.4" rx="0.5" fill="${t}" stroke="none"/><path d="M30 125.6 v3.6 M29 127.4 v2.2 M31 127.4 v2.2" stroke-width="0.7"/></g>`),
  // Peach: a plum blossom of five round petals and a bud.
  peach: (t) => mirror(`<g fill="${t}" opacity="0.95">${[0, 72, 144, 216, 288].map((a) => `<circle cx="${(30 + 2.7 * Math.sin(a * Math.PI / 180)).toFixed(2)}" cy="${(120.5 - 2.7 * Math.cos(a * Math.PI / 180)).toFixed(2)}" r="1.9"/>`).join('')}</g>
    <circle cx="30" cy="120.5" r="1.1" fill="#E8A13C"/><path d="M33.6 123.8 q2.2 1.6 3.2 3.6" fill="none" stroke="${t}" stroke-width="0.8" stroke-linecap="round"/><circle cx="37.2" cy="127.6" r="1.1" fill="${t}"/>`),
  // Cloud: a ruyi cloud curl.
  cloud: (t) => mirror(`<g fill="none" stroke="${t}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M23 124 c-2.4 0 -2.4 -4.4 0.6 -4.4 c0 -3.6 5.2 -4.4 6.6 -1.4 c1.6 -3 6.6 -2.2 6 1.6 c3 0 3 4.2 0 4.2z"/>
    <path d="M27 121.6 q2 -1.6 4 0 q1.2 1.2 0 2"/></g>`),
};

/**
 * A common robe in detail (the user's request, Dec 9, 2026): a fine weave, light from the upper left and the
 * right side in shade, soft folds with a lit edge, stitching along the hem band and a motif of its own in
 * place of the design's two little waves. Same shape and colours.
 */
function commonRobe(svg, robe) {
  const id = 'cr' + uid(), t = robe.t, d = robe.d;
  const cloth = `<defs><clipPath id="${id}c"><path d="${ROBE_D}"/></clipPath>
      <pattern id="${id}w" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 1.2 H2.4" stroke="${d}" stroke-width="0.5" opacity="0.35"/></pattern>
      <radialGradient id="${id}l" cx="0.3" cy="0.2" r="0.75"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.24"/><stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.06"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0.55" stop-color="${d}" stop-opacity="0"/><stop offset="1" stop-color="${d}" stop-opacity="0.55"/></linearGradient></defs>
    <g clip-path="url(#${id}c)">
      <rect x="10" y="100" width="140" height="42" fill="url(#${id}w)" opacity="0.5"/>
      <rect x="10" y="100" width="140" height="42" fill="url(#${id}s)"/>
      <ellipse cx="40" cy="112" rx="40" ry="18" fill="url(#${id}l)"/>
      <path d="M26 112 q5 10 3 24 M58 121 q3 8 1 17 M102 121 q-3 8 -1 17 M134 112 q-5 10 -3 24" fill="none" stroke="${d}" stroke-width="1.6" stroke-linecap="round" opacity="0.4"/>
      <path d="M27.6 113 q4.6 9.6 2.8 22 M59.6 122 q2.6 7.4 1 15" fill="none" stroke="#FFFFFF" stroke-width="0.8" stroke-linecap="round" opacity="0.22"/>
      <ellipse cx="80" cy="138" rx="34" ry="5" fill="${d}" opacity="0.35"/>
    </g>`;
  const motif = COMMON_MOTIF[robe.id];
  svg = svg.replace(/(<path d="M15 104 C38 122 122 122 145 104 C144 130 117 139 80 139 C43 139 16 130 15 104Z" fill="url\(#robe[^)]*\)"><\/path>)/, '$1' + cloth);
  if (motif) svg = svg.replace(/<path d="M24 120 q3 -4 6 0[^>]*><\/path>/, motif(t));
  // Stitching along the hem band, and a lit line on its upper edge.
  return svg.replace(/(<path d="M20 129 Q80 145 140 129" fill="none" stroke="[^"]*" stroke-width="5" stroke-linecap="round"><\/path>)/,
    `$1<path d="M21 127.4 Q80 143.4 139 127.4" fill="none" stroke="#FFFFFF" stroke-width="0.7" opacity="0.18"/><path d="M22 129.6 Q80 145.6 138 129.6" fill="none" stroke="${t}" stroke-width="0.7" stroke-dasharray="1.8 1.6" opacity="0.7"/>`);
}

/**
 * The long coat flaring out behind him at the sides. It ends above the cushion's rim (y 128), so a
 * cushion never cuts it off (the first tails reached the floor and slid under the cushion, the user's note).
 */
function coatTails() {
  const tail = 'M28 92 C15 101 6 113 4 127 C13 129 25 128 35 124 C29 114 28 103 32 94Z';
  // Black leather: a lit outer edge, stitching inside it, a fold and a sheen (detail, not colour: the user's call).
  const one = `<path d="${tail}" fill="#141615" stroke="#2E3430" stroke-width="1"/>
    <path d="M27 93.6 C15.4 102 7.4 113 5.4 125.6" fill="none" stroke="#6A726D" stroke-width="0.9" stroke-linecap="round" opacity="0.75"/>
    <path d="M26.4 96.4 C16.6 104 9.6 114 8 124.6 M9 126.6 C17 126.6 25 125.6 32 122.8" fill="none" stroke="#454C48" stroke-width="0.55" stroke-dasharray="1.6 1.3"/>
    <path d="M22 101 C14 109 10 117 9 125" fill="none" stroke="#2A302C" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M24.6 99.4 C18.6 105 15.4 111 14.4 117" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.08"/>`;
  return one + `<g transform="translate(160 0) scale(-1 1)">${one}</g>`;
}

/**
 * The Code's coat in detail, under its lapels: black leather with a soft sheen, pocket flaps with a button,
 * a seam and stitching along the hem band; and the bun's brown outline hidden where the coat meets it.
 */
function codeCoat() {
  const id = 'cgl' + uid();
  const flap = `<path d="M23.4 120.6 L40.6 124.4 L39.8 128 L22.8 124.2Z" fill="#0E100F" stroke="#2A302C" stroke-width="0.6"/>
    <path d="M24 122.2 L39.6 125.7" fill="none" stroke="#4A524D" stroke-width="0.45" stroke-dasharray="1.2 1"/>
    <circle cx="31.6" cy="125.6" r="1.25" fill="#0B0C0B" stroke="#5A625D" stroke-width="0.5"/><circle cx="31.2" cy="125.2" r="0.35" fill="#9AA29D"/>`;
  return `<clipPath id="${id}"><path d="${ROBE_D}"/></clipPath><g clip-path="url(#${id})">`
    + `<path d="M20 109 q12 13 34 18" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.07"/>`
    + `<path d="M21 110.4 q12 12.4 32 17" fill="none" stroke="#FFFFFF" stroke-width="0.7" stroke-linecap="round" opacity="0.16"/>`
    + `<path d="M140 113 q-4 9 -14 17" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.05"/>`
    + flap + `<g transform="translate(160 0) scale(-1 1)">${flap}</g>`
    + `<path d="M21.6 127 Q80 143 138.4 127" fill="none" stroke="#5A625D" stroke-width="0.6" opacity="0.7"/>`
    + `<path d="M22.6 131.6 Q80 147.4 137.4 131.6" fill="none" stroke="#4A524D" stroke-width="0.55" stroke-dasharray="1.6 1.3"/></g>`
    // The dough's outline and its shaded rim ran brown along the coat's lower edge: covered in black there.
    + `<clipPath id="${id}o"><rect x="0" y="103.6" width="160" height="50"/></clipPath>`
    + `<path d="M13 100 C16 131 43 139 80 139 C117 139 144 131 147 100" fill="none" stroke="#0C0D0C" stroke-width="4.8" clip-path="url(#${id}o)"/>`;
}

/**
 * Over the lapels: a tall leather collar standing up round his neck, popped at the sides and flaring out
 * past his outline, its underside showing at the top (the user: "make the collar more interesting"), then
 * stitching along the lapels and a sheen, all in the coat's greys. The beads hang in front of it.
 */
function codeLapels() {
  const side = `<path d="M14.6 104.4 C13.2 99.4 11.4 94 8.6 88.6 C17.4 91.4 25.4 97.6 32 103.4 C39.4 109 47.6 113.2 57 116.4 C45 116.2 29.4 111.2 14.6 104.4Z" fill="#0E100F" stroke="#262B28" stroke-width="0.7" stroke-linejoin="round"/>
    <path d="M8.6 88.6 C17.4 91.4 25.4 97.6 32 103.4 C39.4 109 47.6 113.2 57 116.4 C46.4 112.4 38 108 31 103 C24.6 98.2 17 93 8.6 88.6Z" fill="#1A1E1C"/>
    <path d="M8.6 88.6 C17.4 91.4 25.4 97.6 32 103.4 C39.4 109 47.6 113.2 57 116.4" fill="none" stroke="#5E6662" stroke-width="0.6" stroke-linecap="round" opacity="0.8"/>
    <path d="M12.6 94.6 C20 98 26.4 103 31.6 106.6 C38 110.8 45 113.6 51.4 115.4" fill="none" stroke="#3A413D" stroke-width="0.5" stroke-dasharray="1.4 1.1"/>
    <path d="M13.4 100.6 C17 103 21 105 25.6 107" fill="none" stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity="0.1"/>`;
  return side + `<g transform="translate(160 0) scale(-1 1)">${side}</g>` + `<path d="M126.6 112.6 Q104.4 119.4 83.8 128.6 M33.4 112.6 Q55.6 119.4 78.4 130.6" fill="none" stroke="#454D49" stroke-width="0.5" stroke-dasharray="1.5 1.2"/>`
    + `<path d="M126 109.2 Q106 115 88 123" fill="none" stroke="#FFFFFF" stroke-width="0.8" stroke-linecap="round" opacity="0.18"/>`;
}

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺ01ﾊﾋﾌﾍﾎ7ﾘﾙｻｼｽｾｿ9ﾀﾁﾂﾃﾄ';
/** A tiny seeded random for the code's layout, so every Bun draws the same code. */
const seeded = (i, salt) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };

/**
 * One column of glyphs. Still (cards): faint, brightest at its foot. Live: the column shows now and
 * then, a bright head falling down it with a fading green trail, then it goes dark till its next turn
 * (css `.cd-g`: each glyph's own delay down the column; `--cd` the column's cycle).
 */
// Words hidden in the code, an easter egg (the user's call): ゼン zen, チャ tea, パン bun.
const CODE_WORDS = ['ゼン', 'チャ', 'パン'];

function codeColumn(x, y0, n, step, i, live, cycle, delay, word = null) {
  let out = '';
  const at = word ? 1 + Math.floor(seeded(i, 10) * (n - word.length - 1)) : -1;
  for (let j = 0; j < n; j++) {
    const inWord = word && j >= at && j < at + word.length;
    const ch = inWord ? word[j - at] : GLYPHS[Math.floor(seeded(i * 31 + j, 3) * GLYPHS.length)], last = j === n - 1;
    out += live
      ? `<text class="cd-g" x="${x}" y="${(y0 + j * step).toFixed(1)}" style="animation-delay:${(delay + j * 0.11).toFixed(2)}s">${ch}</text>`
      : `<text x="${x}" y="${(y0 + j * step).toFixed(1)}" fill="${last ? '#C8FFD8' : '#3BE07A'}" opacity="${last ? 0.85 : (0.2 + 0.5 * j / n).toFixed(2)}">${ch}</text>`;
  }
  return live ? `<g style="--cd:${cycle.toFixed(1)}s">${out}</g>` : out;
}

/** Columns of green glyphs on the hem, clipped to the robe. */
function codeRain(live = false) {
  const id = 'cr' + uid();
  let cols = '';
  for (let i = 0; i < 13; i++) {
    const x = 22 + i * 9.6, n = 3 + ((i * 7) % 4), y0 = 104 + ((i * 5) % 9);
    cols += codeColumn(x, y0, n, 7, i, live, 7 + 6 * seeded(i, 5), 1 + 9 * seeded(i, 6));
  }
  return `<clipPath id="${id}"><path d="M15 104 C38 122 122 122 145 104 C144 130 117 139 80 139 C43 139 16 130 15 104Z"/></clipPath>`
    + `<g clip-path="url(#${id})" font-size="6.4" font-family="Menlo, monospace" text-anchor="middle" class="${live ? 'cd-live' : ''}">${cols}</g>`;
}

/** The Code's green beads and pendant glow (the user's request); live, each breathes on its own. */
function codeBeads(live) {
  const id = 'cg' + uid();
  const at = [[54, 114.5, 7.4], [75, 120, 7.4], [85, 120, 7.4], [106, 114.5, 7.4], [80, 123, 11]];
  return `<radialGradient id="${id}"><stop offset="0" stop-color="#E8FFF0" stop-opacity="1"/><stop offset="0.3" stop-color="#6BF59C" stop-opacity="0.75"/><stop offset="0.6" stop-color="#3BE07A" stop-opacity="0.25"/><stop offset="1" stop-color="#3BE07A" stop-opacity="0"/></radialGradient>`
    + at.map(([x, y, r], i) => `<circle${live ? ` class="cd-bead" style="animation-delay:${(-0.7 * i).toFixed(1)}s"` : ''} cx="${x}" cy="${y}" r="${r}" fill="url(#${id})"/>`).join('');
}

/**
 * The Code skin's back piece: a curtain of green code behind him, seen past his sides and over his head,
 * with a soft green haze. Still on cards; live, the columns fall one after another and go dark between.
 */
function codeBack(live) {
  const id = 'cb' + uid();
  let cols = '';
  for (let i = 0; i < 15; i++) {
    const x = -26 + i * 15 + 6 * (seeded(i, 1) - 0.5);
    const y0 = -44 + 30 * seeded(i, 2), n = 10 + Math.floor(6 * seeded(i, 4));
    const word = i % 5 === 2 ? CODE_WORDS[(i / 5) | 0] : null;   // columns 2, 7 and 12 carry a word each
    cols += codeColumn(x.toFixed(1), y0, n, 9, i + 40, live, 6 + 7 * seeded(i, 7), 9 * seeded(i, 8), word);
  }
  return `<radialGradient id="${id}"><stop offset="0" stop-color="#3BE07A" stop-opacity="0.22"/><stop offset="1" stop-color="#3BE07A" stop-opacity="0"/></radialGradient>`
    + `<ellipse cx="80" cy="70" rx="104" ry="86" fill="url(#${id})"/>`
    + `<g font-size="8" font-family="Menlo, monospace" text-anchor="middle" class="${live ? 'cd-live' : ''}" opacity="0.9">${cols}</g>`;
}

// ------------------------------------------------------------------ guests

/** The guests who come for tea (js/core/guests.js), drawn in js/art/guests.js in a 100×100 box, feet on y 98. */
/** A guest's shapes scaled to height h with its feet at (x, y), centred. */
export function guestShapes(id, x, y, h) {
  const k = h / 100;
  return `<g transform="translate(${x - 50 * k} ${y - 98 * k}) scale(${k})">${GUEST_ART[id] || ''}</g>`;
}
export const guestSVG = (id, size = 64) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" style="overflow:visible">${GUEST_ART[id] || ''}</svg>`;

// ------------------------------------------------------------------ teaware and tea

export function teaIconSVG(id, size = 60) {
  if (id === 'gaiwan' || id === 'dragongaiwan')
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="${size}" height="${size}" aria-hidden="true" style="display: block; overflow: visible">${gaiwanShapes(id === 'dragongaiwan')}</svg>`;
  const o = {};
  for (const k of ['cup', 'gaiwan', 'dragongaiwan', 'oolong', 'yixing', 'puer', 'chaban']) o[k] = on(k === id);
  return fill(D.TEAICON_T, { uid: uid(), w: size, on: o });
}

/** The shop's cat, in detail as the railing cat (js/ambient.js); the design's Cat.dc.html is no longer drawn. */
export const catSVG = shopCatSVG;

const ITEM_VB = { bow: '76 0 40 30', blossom: '48 0 32 32', pins: '52 0 58 38', steamer: '34 -20 92 66', straw: '26 -12 108 46', crown: '34 14 92 36', nightcap: '36 -6 110 76', catears: '40 4 80 40', master: '44 66 72 80', glasses: '30 72 100 26', mask: '14 64 132 36', fan: '46 86 68 46', scroll: '42 112 76 28', flute: '30 100 104 42', cup: '66 88 28 42' };
/** An accessory alone, cropped as in design/Item.dc.html. */
export function itemSVG(id, size = 44) {
  if (isExtra(id)) return extraIcon(id, size);
  const o = { none: on(id === 'none') };
  for (const k of Object.keys(ITEM_VB).concat(['bird', 'frog', 'panda'])) o[k] = on(k === id);
  const svg = fill(D.ITEM_T, { uid: uid(), w: size, vb: ITEM_VB[id] || '50 45 60 60', on: o });
  // The glasses' dark frames vanish on a dark card: a patch of dough behind them, as the dark face extras.
  return id === 'glasses' ? svg.replace(/(<svg\b[^>]*>)/, '$1<rect x="33" y="71" width="94" height="28" rx="12" fill="#F4DFC0"/>') : svg;
}

/** Tea colour in a cup, by kind of tea. */
export const LIQUOR = { greenWhite: '#D8C46A', oolong: '#C8893A', black: '#A8452C', puer: '#6E3A1E' };
/** A tea's colour in the cup: by its group, but raw pu’er brews golden, not dark like shou (the tea expert's note). */
export const liquorOf = (tea) => (!tea ? LIQUOR.greenWhite : tea.id === 'sheng' || tea.id === 'oldtree' ? '#CDA444' : LIQUOR[tea.group]);

// ------------------------------------------------------------------ cups (TeaCup.swift CupArt)

// Drawn in detail in porcelain.js (web version only).
export { cupShapes, CUP_OUTLINE } from './porcelain.js';
import { cupShapes, gaiwanShapes } from './porcelain.js';

export const cupSVG = (cup, opts = {}, size = 60) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60" width="${size}" height="${size}">${cupShapes(cup, opts)}</svg>`;

// ------------------------------------------------------------------ the brewing vessel, seasoned

/** The vessel in use, darkened and glossed by its level: patina = level / (level + 20). */
export function vesselSVG(vessel, patina = 0, size) {
  const svg = vessel.art.teapot ? teapotSVG(vessel.art.teapot, vessel.art.clay, size || 80) : teaIconSVG(vessel.art.icon, size || 60);
  if (patina <= 0.01) return svg;
  const id = uid();
  const k = 1 - 0.38 * patina, warm = 0.06 * patina;
  const filter = `<defs><filter id="pt${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${k + warm} 0 0 0 0  0 ${k} 0 0 0  0 0 ${k - warm} 0 0  0 0 0 1 0"/></filter></defs>`;
  return svg.replace(/(<svg[^>]*>)/, `$1${filter}<g filter="url(#pt${id})">`).replace(/<\/svg>\s*$/, '</g></svg>');
}

// ------------------------------------------------------------------ the table and what stands on it

export const TABLE = {
  // Things stand 2 behind the table's front edge (y 700), on its top; on the tray, 7.5 higher (js/art/furniture.js).
  top: 698, cupCenters: [133, 157, 286], vesselX: 239, trayLift: 7.5,
  toad: { x: 106, y: 692 }, gaiwanScale: 0.8, teapotScale: 0.85, teapotBase: 686,
  shelf: { left: 303, right: 345, top: 655, board: 699, low: 718, floor: 732 },
};

export function jarSpot(slot, chaban) {
  const lift = chaban ? TABLE.trayLift : 0;
  if (slot === 1) return { x: 201, base: TABLE.top - lift - 3.5, scale: 0.55 };
  if (slot === 2) return { x: (TABLE.shelf.left + TABLE.shelf.right) / 2, base: TABLE.shelf.board, scale: 0.62 };
  return { x: 184, base: TABLE.top - lift, scale: 0.62 };
}
export const cupPoint = (place, chaban) => ({ x: TABLE.cupCenters[place], y: TABLE.top - (place < 2 && chaban ? TABLE.trayLift : 0) - 8 });

// Tables, trays and shelves, every look (js/art/furniture.js).
export { tableShapes, trayShapes, shelfShapes, furnitureSVG } from './furniture.js';

/** The clay tea pet around (119, 694). Pours darken it and build a shine. */
export function toadShapes(patina, wet = 0) {
  const t = Math.min(1, patina + 0.25 * wet);
  const clay = mix('#8A4B33', '#3E2418', t), bump = mix('#A8664A', '#6A3A28', t);
  const id = uid(), shine = Math.min(1,.22+.44*patina+.42*wet);
  return `<defs><radialGradient id="frog${id}" cx=".34" cy=".21" r=".82">
    <stop stop-color="${mix(bump,'#ffd18d',.32)}"/><stop offset=".58" stop-color="${clay}"/><stop offset="1" stop-color="#43201a"/></radialGradient></defs>
    <ellipse cx="119" cy="700" rx="11" ry="2" fill="#241111" opacity=".5"/>
    <path d="M108 698Q108 686 119 687T130 698Q119 703 108 698" fill="url(#frog${id})" stroke="#43211a" stroke-width=".7"/>
    <path d="M112 694Q119 697 126 694" fill="none" stroke="#411f17" stroke-width=".9"/>
    ${[114,124].map(x=>`<circle cx="${x}" cy="688" r="3.45" fill="url(#frog${id})" stroke="#59291f" stroke-width=".5"/>
    <circle cx="${x}" cy="687.9" r="2" fill="#ecb558"/><ellipse cx="${x}" cy="688" rx="1.15" ry="1.65" fill="#27180e"/>
    <circle cx="${x-.53}" cy="687.3" r=".61" fill="white"/>
    <ellipse cx="${x}" cy="699" rx="3" ry="1.65" fill="url(#frog${id})"/>`).join('')}
    <circle cx="119" cy="696.6" r="2.9" fill="#fac154" stroke="#8c4822" stroke-width=".67"/><path d="M118 695.6h2v2h-2Z" fill="#77371b"/>
    <path d="M110 695q.3 -2 2 -3M117.8 691q1 -.7 2 -.3M117 695.6l1 -1" stroke="#fff5c8" stroke-linecap="round" fill="none" opacity="${shine}"/>`;
}

/**
 * The tea pet on the table (js/core/catalog.js TEA_PETS): the toad, or a best friend's guest made in
 * purple clay, the guest's own art through a filter that turns it to clay, darker with patina.
 */
const PET_H = { panda: 23, frog: 20, bird: 20 };
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
export function petShapes(id, patina, wet = 0) {
  if (!id || id === 'toad' || !PET_H[id]) return toadShapes(patina, wet);
  const t = Math.min(1, patina + 0.25 * wet), f = 'clay' + uid();
  const lo = hex('#2E1B1E'), hi = hex(mix('#A87468', '#6E4440', t));
  const fn = (c, i) => `<feFunc${c} type="linear" slope="${(hi[i] - lo[i]).toFixed(3)}" intercept="${lo[i].toFixed(3)}"/>`;
  const shine = Math.min(1, 0.12 + 0.5 * patina + 0.35 * wet);
  return `<filter id="${f}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/>`
    + `<feComponentTransfer>${['R', 'G', 'B'].map(fn).join('')}</feComponentTransfer></filter>`
    + `<ellipse cx="119" cy="700" rx="10" ry="2.4" fill="#2B2420" opacity="0.25"/>`
    + `<g filter="url(#${f})">${guestShapes(id, 119, 700, PET_H[id])}</g>`
    + `<ellipse cx="115" cy="${700 - PET_H[id] * 0.62}" rx="2.6" ry="1.3" transform="rotate(-20 115 ${700 - PET_H[id] * 0.62})" fill="#fff" opacity="${shine}"/>
      <path d="M111 696q-1 -2 0 -4M125 697l1.5 -1" stroke="#ffc98a" fill="none" opacity="${shine}" stroke-linecap="round"/>`;
}
/** A tea pet alone, for its card. */
export function petSVG(id, patina, size = 44) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="105 674 28 30" width="${size}" height="${size}" aria-hidden="true" style="display:block">${petShapes(id, patina)}</svg>`;
}

// ------------------------------------------------------------------ the altar

const ALTAR_DEFS = '<radialGradient id="lgL"><stop offset="0" stop-color="#FFD98A" stop-opacity="0.7"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>';
const SHRINE_STEPS = '<rect x="52" y="198" width="136" height="8" rx="1.5" fill="#7A2A1A"/><rect x="52" y="198" width="136" height="1.6" fill="#D9A04A"/><rect x="42" y="206" width="156" height="9" rx="1.5" fill="#5A1E12"/><rect x="42" y="206" width="156" height="1.6" fill="#D9A04A"/>';
const miniPosts = (day) => day >= 30
  ? '<rect x="40" y="94" width="5" height="80" fill="#5A1E12"/><rect x="195" y="94" width="5" height="80" fill="#5A1E12"/>'
  : day >= 14 ? '<rect x="40" y="134" width="5" height="40" fill="#5A1E12"/><rect x="195" y="134" width="5" height="40" fill="#5A1E12"/>' : '';
// The altar's table, redrawn for the web version (Dec 8, 2026, after the tea table, the user's request):
// the plain wood one of the first week and the red lacquer one from day 7, each with a top face, a thick
// lit edge, a carved apron and legs turned in at the foot. The things on the altar stand between y 172 and
// 182, so the top runs from 164 at the back to its front edge at 183 and they stand on it (the first try
// kept the edge at 172 and they hung in the air in front of it, the user's note); the legs still reach
// the floor at 204. The day-30 gold apron hangs from the new edge. In the altar's 240×260 units; the deck
// shows it at about half size, so the carving is kept bold.
const AT = { back: 164, edge: 183, foot: 204 };
function altarTableFeet(l, r, top, bottom, wood, lit) {
  const leg = (x, dir) => `M${x} ${top} H${x + 7 * dir} V${bottom - 5} Q${x + 7 * dir} ${bottom - 1.6} ${x + 9.5 * dir} ${bottom} H${x - 0.5 * dir} Q${x + 0.6 * dir} ${bottom - 2.6} ${x} ${bottom - 5}Z`;
  return `<path d="${leg(l, 1)}${leg(r, -1)}" fill="${wood}"/><path d="M${l + 1.1} ${top + 1} V${bottom - 5} M${r - 5.9} ${top + 1} V${bottom - 5}" stroke="${lit}" stroke-width="1.1" opacity="0.7"/>`;
}
const ALTAR_TABLE_WOOD = (() => {
  const wood = '#7A4626', lit = '#C08050', dark = '#4A2814', deep = '#2A140A';
  const { back: b, edge: e, foot } = AT;
  let s = `<path d="M38 ${e} L45 ${b} H195 L202 ${e}Z" fill="#8A5634"/><path d="M45 ${b} H195 L196 ${b + 2} H44Z" fill="${deep}" opacity="0.35"/>`
    + `<path d="M50 167.4 C90 166.6 120 168.2 160 167.2 C175 166.8 185 167.6 193 167.2 M46 172.6 C100 171.8 140 173.2 196 172.4 M44 178 C80 177.2 150 178.8 198 178" fill="none" stroke="${dark}" stroke-width="0.6" opacity="0.45"/>`;
  s += altarTableFeet(46, 194, e + 13, foot, wood, lit);
  s += `<rect x="44" y="${e + 7}" width="152" height="7" fill="${dark}"/>`;
  for (let x = 54; x < 186; x += 13) if (Math.abs(x + 4 - 120) > 14) s += `<rect x="${x}" y="${e + 8.6}" width="8" height="3.6" rx="0.8" fill="${deep}"/>`;
  s += `<path d="M108 ${e + 7.4} H132 C132 ${e + 11} 128 ${e + 13} 124.6 ${e + 12} C123 ${e + 13.6} 121 ${e + 14.2} 120 ${e + 14.2} C119 ${e + 14.2} 117 ${e + 13.6} 115.4 ${e + 12} C112 ${e + 13} 108 ${e + 11} 108 ${e + 7.4}Z" fill="${wood}"/><path d="M112 ${e + 9} c0 1.6 2.2 2.2 3.4 1 M128 ${e + 9} c0 1.6 -2.2 2.2 -3.4 1" fill="none" stroke="${lit}" stroke-width="0.7" stroke-linecap="round"/>`;
  s += `<path d="M52 ${e + 14} H59 Q53 ${e + 15} 52 ${e + 19}Z M188 ${e + 14} H181 Q187 ${e + 15} 188 ${e + 19}Z" fill="${wood}"/>`;
  s += `<rect x="38" y="${e}" width="164" height="7.4" rx="2" fill="${wood}"/><rect x="39" y="${e + 0.3}" width="162" height="1.5" rx="0.8" fill="${lit}" opacity="0.9"/><path d="M46 ${e + 4} C90 ${e + 3.2} 130 ${e + 4.8} 196 ${e + 3.8}" fill="none" stroke="${dark}" stroke-width="0.6" opacity="0.6"/><rect x="38" y="${e + 6.6}" width="164" height="0.9" fill="${deep}" opacity="0.7"/>`;
  return s;
})();
const ALTAR_TABLE_LACQUER = (() => {
  const red = '#A82E1E', redLit = '#D8604A', deepRed = '#7A2418', shade = '#5A1A10', gold = '#D9A04A', goldLit = '#F2C46E';
  const { back: b, edge: e, foot } = AT;
  let s = `<path d="M30 ${e} L38 ${b} H202 L210 ${e}Z" fill="#94291B"/><path d="M38 ${b} H202 L203 ${b + 2} H37Z" fill="#3A0E08" opacity="0.4"/>`
    + `<path d="M38 ${e - 1.6} L44 ${b + 2.4} H196 L202 ${e - 1.6}Z" fill="none" stroke="${gold}" stroke-width="0.7" opacity="0.85"/>`
    + `<path d="M56 ${e - 3} L60 ${b + 5} H104 L100 ${e - 3}Z" fill="#E07A60" opacity="0.22"/>`;
  s += altarTableFeet(36, 204, e + 15, foot, shade, '#8E3424');
  s += `<rect x="35" y="${foot - 2.2}" width="10" height="2.2" rx="0.8" fill="${gold}"/><rect x="195" y="${foot - 2.2}" width="10" height="2.2" rx="0.8" fill="${gold}"/>`;
  s += `<rect x="34" y="${e + 8}" width="172" height="8" fill="${deepRed}"/><rect x="40" y="${e + 9.4}" width="160" height="5.2" rx="1.2" fill="none" stroke="${gold}" stroke-width="0.8"/>`;
  s += `<path d="M46 ${e + 13.6} c0 -2.6 4.4 -3.2 5.2 -0.8 c0.6 -2.4 5 -2.2 4.6 0.6 M194 ${e + 13.6} c0 -2.6 -4.4 -3.2 -5.2 -0.8 c-0.6 -2.4 -5 -2.2 -4.6 0.6" fill="none" stroke="${gold}" stroke-width="0.9" stroke-linecap="round"/>`;
  s += `<path d="M106 ${e + 8} H134 C134 ${e + 12} 129.4 ${e + 14.4} 125.4 ${e + 13.3} C123.6 ${e + 15.1} 121.2 ${e + 15.8} 120 ${e + 15.8} C118.8 ${e + 15.8} 116.4 ${e + 15.1} 114.6 ${e + 13.3} C110.6 ${e + 14.4} 106 ${e + 12} 106 ${e + 8}Z" fill="${red}" stroke="${gold}" stroke-width="0.8"/><path d="M110.6 ${e + 9.8} c0 1.6 2.4 2.2 3.8 1 M129.4 ${e + 9.8} c0 1.6 -2.4 2.2 -3.8 1" fill="none" stroke="${goldLit}" stroke-width="0.7" stroke-linecap="round"/>`;
  s += `<path d="M43 ${e + 16} H51 Q44 ${e + 17} 43 ${e + 21}Z M197 ${e + 16} H189 Q196 ${e + 17} 197 ${e + 21}Z" fill="${shade}" stroke="${gold}" stroke-width="0.6"/>`;
  s += `<rect x="30" y="${e}" width="180" height="8.4" rx="2" fill="${red}"/><rect x="30" y="${e}" width="180" height="2" rx="1" fill="${gold}"/><rect x="31" y="${e + 2}" width="178" height="0.8" fill="${goldLit}" opacity="0.5"/><path d="M40 ${e + 5.4} H120" stroke="${redLit}" stroke-width="1.4" stroke-linecap="round" opacity="0.4"/><rect x="30" y="${e + 7.2}" width="180" height="1.2" fill="${gold}" opacity="0.85"/>`;
  return s;
})();
const altarTable = (svg) => svg.startsWith('<rect x="38" y="172" width="164" height="7"') ? ALTAR_TABLE_WOOD
  : svg.startsWith('<rect x="30" y="172" width="180" height="8"') ? ALTAR_TABLE_LACQUER
  // The day-30 gold apron hangs from the table's new front edge.
  // (Its gold foot caps are left out: the lacquer table has its own at the floor.)
  : svg.startsWith('<path d="M40 182 q8 6') ? `<g transform="translate(0 ${AT.edge + 8.4 - 180})">${svg.replace(/<path d="M36 204[^>]*>(<\/path>)?/, '')}</g>` : svg;

export const altarGlowRadius = (day) => Math.round(66 + 1.5 * Math.min(day, 90));

function lanternShapes(x, top, i) {
  return `<g class="lantern" style="transform-origin:${x}px ${top - 30}px;animation-delay:${-i * 1.7}s">
    <path d="M${x} ${top - 30} V${top}" stroke="#2B1A10" stroke-width="0.8"/>
    <rect x="${x - 4}" y="${top}" width="8" height="2.4" rx="0.8" fill="#D9A04A"/>
    <ellipse cx="${x}" cy="${top + 12}" rx="9" ry="10.5" fill="#C8452E"/>
    <ellipse class="lantern-light" cx="${x}" cy="${top + 12}" rx="5.5" ry="8" fill="#FFB347" opacity="0.45"/>
    <path d="M${x - 9} ${top + 12} H${x + 9} M${x} ${top + 1.5} V${top + 22.5}" stroke="#8E2C1C" stroke-width="0.7" opacity="0.7"/>
    <rect x="${x - 4}" y="${top + 21.6}" width="8" height="2.4" rx="0.8" fill="#D9A04A"/>
    <path d="M${x-4} ${top+3}q-6 8 0 18M${x+4} ${top+3}q6 8 0 18" fill="none" stroke="#ffcf75" stroke-width=".8"/>
    <circle cx="${x}" cy="${top+26}" r="2" fill="#659d7b" stroke="#ffe098" stroke-width=".7"/>
    <path d="M${x} ${top + 28} v6" stroke="#C8452E" stroke-width="1.6" stroke-linecap="round"/></g>`;
}

/**
 * The altar on day `day` (0: the table and one candle) in its 240×260 units. `mini` is the small
 * version on the deck (no wall, no scroll, shelves on posts, lanterns only with the canopy).
 */
export function altarShapes(day, { mini = false, night = false } = {}) {
  const A = D.ALTAR;
  const id = uid();
  let s = `<defs>${ALTAR_DEFS.replace('id="lgL"', `id="lgL${id}"`)}<radialGradient id="ag${id}" cy="0.6"><stop offset="0" stop-color="#F2B652" stop-opacity="${night ? 0.6 : 0.45}"/><stop offset="1" stop-color="#F2B652" stop-opacity="0"/></radialGradient>
    <radialGradient id="fg${id}"><stop offset="0" stop-color="#FFE7A8" stop-opacity="0.55"/><stop offset="0.5" stop-color="#FFB347" stop-opacity="0.22"/><stop offset="1" stop-color="#FFB347" stop-opacity="0"/></radialGradient></defs>`;
  if (!mini) s += A.room;
  if (day < 0) return s;
  const rx = altarGlowRadius(day), ry = rx - 20;
  s += `<ellipse cx="120" cy="155" rx="${rx}" ry="${ry}" fill="url(#ag${id})"/>`;
  if (mini) s += miniPosts(day);
  for (const e of A.entries) {
    if (e.from > day || (e.until != null && day > e.until)) continue;
    if (mini && e.svg.includes('静')) continue;
    s += altarTable(e.svg).replace(/url\(#lgL\)/g, `url(#lgL${id})`);
  }
  const brass = day>=30?'#ffcd6d':'#cc8743';
  const edge = day>=7?33:41;
  s+=`<g fill="none" stroke="${brass}" stroke-width="1.2">
    <path d="M${edge} 185h10v3h-5m${235 - 2 * edge} -3h-10v3h5"/>
    <path d="M111 186l9 -2.2 9 2.2 -9 2.2Z" fill="${brass}" opacity=".79"/></g>`;
  if (day >= 90) s += SHRINE_STEPS;
  // Flames: every one flickers on its own (CSS), small ones in four groups.
  A.flames.forEach((f, i) => {
    if (f.from > day) return;
    const k = f.k;
    const group = k < 0.7 ? ` g${i % 4}` : '';
    s += `<g transform="translate(${f.x} ${f.y})"><circle cx="0" cy="${-4 * k}" r="${13 * k * (night ? 1.32 : 1)}" fill="url(#fg${id})" class="flame-glow${group}" style="animation-delay:${-(i * 0.37) % 3}s"/>
      <g transform="scale(${k})"><g class="flame${group}" style="animation-delay:${-(i * 0.53) % 2}s"><path d="M0 0C-4 -1 -2 -5 .7 -9Q.2 -6 1.8 -4Q3 0 0 0Z" fill="#FFC85A"/><path d="M0 0 q-1.1 -2.4 0 -4.4 q1.1 2.4 0 4.4Z" fill="#FFF3C8"/></g></g></g>`;
  });
  A.lanterns.forEach((l, i) => {
    if (l.from > day || (mini && day < 90)) return;
    s += lanternShapes(l.x, l.top, i);
  });
  return s.replace(/font-family="[^"]*"/g, `font-family="${BRUSH}"`);
}

export function altarSVG(day, opts = {}) {
  const vb = opts.mini ? '20 40 200 168' : '0 0 240 260';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" overflow="visible">${altarShapes(day, opts)}</svg>`;
}

// ------------------------------------------------------------------ plants and pots (iOS PlantArt)

/** The pot with its shadow and soil (water under the lotus), in the plant's 100×120 box. */
export function potShapes(potId, plantId = 'pine') {
  if (potId === 'none') return '';
  const body = DC.POTS[potId] || DC.POTS.cobalt;
  const glaze = uid(), matte = ['stone','terracotta','yixing'].includes(potId);
  const surface = `<defs><linearGradient id="gl${glaze}">
    <stop stop-color="#1f1019" stop-opacity=".38"/><stop offset=".18" stop-color="#fffadf" stop-opacity="${matte?.17:.46}"/>
    <stop offset=".39" stop-color="#ffc372" stop-opacity=".06"/><stop offset=".86" stop-color="#231020" stop-opacity=".42"/>
    <stop offset="1" stop-color="#f6bd79" stop-opacity=".22"/></linearGradient></defs>`;
  const glazed = body.replace(/<path d="([^"]+)"[^>]*><\/path>/, (path,d) =>
    path + `<path d="${d}" fill="url(#gl${glaze})" stroke="#351725" stroke-opacity=".35" stroke-width="1.1"/>`);
  const gleam = matte ? 'M20 97l5 1m-2 2l2 .4M73 105l4 -1' : 'M19 96q.5 4 3 7m1 1.8l1 1M71 107l3 -2';
  return DC.PLANT_SHADOW + surface + glazed + `<path d="${gleam}" stroke="#fff4d0" stroke-linecap="round" fill="none" stroke-width="1.6" opacity=".58"/>`
    + (plantId === 'lotus' ? '' : DC.SOIL + '<path d="M25 89l4 -.6M35 90l2 -.3M66 89l2 .5" stroke="#be9566" stroke-width="1.2" stroke-linecap="round"/>');
}

// Use the existing leaf and bark paths. Bake the palette once per species.
const foliage = new Map();
export function plantShapes(plantId) {
  if (plantId === 'none') return '';
  if (foliage.has(plantId)) return foliage.get(plantId);
  const source = PLANTS_DETAILED[plantId] || FRIEND_PLANTS[plantId] || DC.PLANTS[plantId] || DC.PLANTS.pine;
  const art = source.replace(/#[0-9a-f]{6}\b/gi, c => {
    const [r,g,b] = [1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
    if (g > r && g > b) return g > 137 ? mix(c,'#f8e988',.21) : mix(c,'#003b3c',.34);
    if (r > b && r > g) return r > 165 ? mix(c,'#ffb261',.12) : mix(c,'#40151a',.19);
    return c;
  });
  const base = plantId === 'lotus' ? '<path d="M18 89q6 -1.6 12 0m29 1q7 -2 17 0" stroke="#bcece3" fill="none"/>' :
    '<path d="M23 90q3 -4 5 -2q3 -4 6 0q1 -2 5 1l-4 1.5ZM59 90q4 -3 7 -2q3 -3 5 .4l3 1Z" fill="#6c8c42"/><path d="M26 88l4 -1m34 1l3 -.5" stroke="#cdd783"/>';
  foliage.set(plantId,base+art);
  return foliage.get(plantId);
}

/** At night it dims like the tea table's things, and to 90% (iOS PlantArt). */
const PLANT_NIGHT = '<filter id="plantNight" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.68 0 0 0 0  0 0.66 0 0 0  0 0 0.66 0 0  0 0 0 0.9 0"/></filter>';

/**
 * Any plant in any pot. On the deck the plant sways on its own above the still pot (`sway`):
 * a shear about the soil line, two slow waves (CSS .plant-sway). Leaves reach outside the box.
 */
export function plantSVG(plantId, potId, { night = false, sway = false, size = 100, viewBox = '-14 -14 128 148' } = {}) {
  const [, , w, h] = viewBox.split(' ').map(Number);
  let plant = plantShapes(plantId);
  if (sway) plant = `<g class="plant-sway"><g class="plant-sway2">${plant}</g></g>`;
  const body = potShapes(potId, plantId) + plant;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${size}" height="${Math.round(size * h / w)}" aria-hidden="true" style="display:block;overflow:visible">`
    + (night ? `<defs>${PLANT_NIGHT}</defs><g filter="url(#plantNight)">${body}</g>` : body) + '</svg>';
}

/** A card's art, as on the decor board: a plant in its board pot, or a pot alone with its soil. */
// ------------------------------------------------------------------ cushions and rugs (iOS CushionArt, RugArt)

/** A cushion in its 140×56 box, with its shadow. Night dims it (iOS colorMultiply). */
export function cushionShapes(id, {shadow=true}={}) {
  const shape = CUSHIONS_DETAILED[id] || FRIEND_CUSHIONS[id] || DC.CUSHIONS[id] || DC.CUSHIONS.red;
  const edge = id === 'imperial' ? 'M14 39H126' : id === 'lotus' || id === 'cloud' || id === 'lily'
    ? 'M36 42Q70 51 104 42' : 'M10 35C15 49 125 49 130 35';
  return (shadow ? DC.CUSHION_SHADOW : '') + shape + `<g fill="none" stroke-linecap="round">
    <path d="${edge}" stroke="#381831" stroke-width="2.4" opacity=".34"/>
    <path d="${edge}" stroke="#ffe0a2" stroke-dasharray="2.4 2.2" stroke-width="1.15" opacity=".88"/>
    <path d="M29 27Q44 23 62 23M21 29l4 -.9" stroke="#fff1d2" stroke-width="1.7" opacity=".28"/></g>`;
}
export const CUSHION_NIGHT = '<filter id="cushNight" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.78 0 0 0 0  0 0.76 0 0 0  0 0 0.77 0 0  0 0 0 1 0"/></filter>';
/** On the deck its top ellipse (r 62 at y 30 in its box) is r 68 at (195, 640) (iOS terraceCushionScale). */
export const CUSHION_K = 68 / 62;
export const cushionOnDeck = (id) => `translate(${195 - 70 * CUSHION_K} ${640 - 30 * CUSHION_K}) scale(${CUSHION_K})`;
/** How far up Bun sits, in design points: the imperial cushion is a tall box. */
export const seatLift = (id) => (id === 'imperial' ? 7 : 0);
/** The part of the cushion in front of Bun's base, in the scene's units: his robe sinks behind it. */
export function seatLip(id) {
  switch (id) {
    case 'lotus': return 'M138 642 C165 645 225 645 252 642 A57 13 0 0 1 138 642 Z';
    case 'imperial': return 'M130 635.5 H260 V662 H130 Z';
    case 'cloud': return 'M127 642 C160 646 230 646 263 642 A68 13 0 0 1 127 642 Z';
    default: return 'M127 640 C160 643.5 230 643.5 263 640 A68 14 0 0 1 127 640 Z';
  }
}

// The rugs' colours (iOS RugStyle): red and gold is the design's rug; these are drawn on its pattern.
const RUG_COLOURS = {
  ivory: { edge: '#BFAF92', field: '#EFE6D2', ring: '#C9A24A', centre: '#F8F2E4', motif: '#B8893A' },
  ink: { edge: '#0B0A09', field: '#1E1A18', ring: '#D9A04A', centre: '#2B2522', motif: '#F2C94C' },
  twilight: { edge: '#3A1A32', field: '#6E3A5E', ring: '#E8C2A8', centre: '#844A70', motif: '#F6DCE6' },
};
/** A rug in the scene's units (box 25, 626, 340×124), or '' for none. */
export function rugShapes(id) {
  const base = wovenRug(id);
  if (!base) return '';
  const rx = id==='goldenCloud'?132:148;
  return `<ellipse cx="195" cy="692" rx="151" ry="52" fill="#280e14" opacity=".42"/>` + base +
    `<g fill="none" stroke="#ffe0a3" opacity=".72">
      <ellipse cx="195" cy="688" rx="${rx}" ry="${rx*.32}" stroke-dasharray="1 3" stroke-width="1.4"/>
      <path d="M66 688l9 -4 9 4 -9 4ZM306 688l9 -4 9 4 -9 4ZM177 724l18 5 18 -5M189 724l6 -3 6 3 -6 3Z" stroke-linejoin="round"/></g>`;
}
function wovenRug(id) {
  if (!id || id === 'none') return '';
  if (DC.RUGS_SHAPED[id]) return DC.RUGS_SHAPED[id];
  const c = RUG_COLOURS[id];
  if (!c) return DC.RUG_RED;
  const e = (rx, ry, rest) => `<ellipse cx="195" cy="688" rx="${rx}" ry="${ry}" ${rest}/>`;
  return e(156, 54, `fill="${c.edge}"`) + e(150, 50, `fill="${c.field}"`)
    + e(136, 44, `fill="none" stroke="${c.ring}" stroke-width="3"`) + e(126, 40, `fill="none" stroke="${c.ring}" stroke-width="1.2" stroke-dasharray="6 5"`)
    + e(100, 31, `fill="${c.centre}"`)
    + `<path d="M120 688 q12 -10 24 0 q12 -10 24 0 M222 688 q12 -10 24 0 q12 -10 24 0" fill="none" stroke="${c.motif}" stroke-width="1.6" stroke-linecap="round"/>`
    + `<path d="M42 690 l-6 3 M44 700 l-6 4 M348 690 l6 3 M346 700 l6 4 M48 680 l-6 1 M342 680 l6 1" stroke="${c.ring}" stroke-width="1.4" stroke-linecap="round"/>`;
}
export const RUG_NIGHT = '<filter id="rugNight" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0.72 0 0 0 0  0 0.68 0 0 0  0 0 0.72 0 0  0 0 0 1 0"/></filter>';

const NO_RUG = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" style="display:block"><circle cx="12" cy="12" r="9" fill="none" stroke="#D8C8AE" stroke-width="1.8"/><path d="M5.6 18.4 L18.4 5.6" stroke="#D8C8AE" stroke-width="1.8"/></svg>';

/** A card's art, as on the board (iOS DecorThumbnail). `size` is the plant's width; flat things are wider. */
export function decorIconSVG(item, size = 64) {
  if (item.kind === 'plant') return item.id === 'none' ? NO_RUG : plantSVG(item.id, item.board, { size, viewBox: '-6 -8 112 130' });
  const wide = Math.round(size * 1.1);
  if (item.kind === 'cushion') return `<svg viewBox="0 0 140 56" width="${wide}" height="${Math.round(wide * 56 / 140)}" aria-hidden="true" style="display:block;overflow:visible">${cushionShapes(item.id)}</svg>`;
  if (item.kind === 'rug') return item.id === 'none' ? NO_RUG : `<svg viewBox="25 626 340 124" width="${wide}" height="${Math.round(wide * 124 / 340)}" aria-hidden="true" style="display:block">${rugShapes(item.id)}</svg>`;
  if (item.kind === 'table' || item.kind === 'tray') return furnitureSVG(item.kind, item.id, wide);
  if (item.kind === 'shelf') return furnitureSVG('shelf', item.id, Math.round(size * 0.62));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 76 96 46" width="${size}" height="${Math.round(size * 46 / 96)}" aria-hidden="true" style="display:block">${potShapes(item.id)}</svg>`;
}

/** Every brush character the art and catalogue use, for the font request. */
export function brushText(extra = '') {
  const all = [D.BUN_T, D.ITEM_T, D.TERRACE_DAY_FRONT, D.TERRACE_NIGHT_FRONT, JSON.stringify(D.ALTAR), extra, '茶禅禪龍鳳福墨天光静道心空氣'].join('');
  return [...new Set(all.match(/[㐀-鿿]/g) || [])].join('');
}
