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
export function bunSVG(robe, outfit = {}, { closed = false, blink = false, size = 160 } = {}) {
  const p = robe.p;
  const legend = robe.tier === 'legendary';
  const a = outfit.head, f = outfit.face, h = outfit.hand;
  const mixB = [robe.bc || '#8A4B33', robe.bc2 || robe.bc || '#8A4B33', robe.bc3 || robe.bc || '#8A4B33'];
  const bf = {}; for (let i = 0; i < 6; i++) bf[`b${i}`] = mixB[i % 3];
  const tpl = D.BUN_T.replace('<g style="display: {{d.fan}}">', '<!--extra-->$&');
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
  // Face items added in iOS after the design go over his face, under the hand items.
  svg = svg.replace('<!--extra-->', [a, f, h].filter(isExtra).map(extraArt).join(''));
  // The code robe (web version only): green glyphs running down the hem, clipped to the robe.
  if (p === 'code') svg = svg.replace('</defs>', '</defs>' + coatTails());
  if (p === 'code') svg = svg.replace(/(<path d="M15 104 C38 122 122 122 145 104 C144 130 117 139 80 139 C43 139 16 130 15 104Z" fill="url\(#robe[^)]*\)"><\/path>)/, '$1' + codeRain());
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
 * The long coat flaring out behind him at the sides. It ends above the cushion's rim (y 128), so a
 * cushion never cuts it off (the first tails reached the floor and slid under the cushion, the user's note).
 */
function coatTails() {
  const tail = 'M28 92 C15 101 6 113 4 127 C13 129 25 128 35 124 C29 114 28 103 32 94Z';
  const one = `<path d="${tail}" fill="#141615" stroke="#2E3430" stroke-width="1"/><path d="M22 101 C14 109 10 117 9 125" fill="none" stroke="#3A423D" stroke-width="1.2" stroke-linecap="round"/>`;
  return one + `<g transform="translate(160 0) scale(-1 1)">${one}</g>`;
}

/** Columns of faint green glyphs on the hem, brightest at each column's foot. */
function codeRain() {
  const id = 'cr' + uid();
  const G = 'ｱｲｳｴｵｶｷｸｹｺ01ﾊﾋﾌﾍﾎ7ﾘﾙ';
  let cols = '';
  for (let i = 0; i < 13; i++) {
    const x = 22 + i * 9.6, n = 3 + ((i * 7) % 4), y0 = 104 + ((i * 5) % 9);
    for (let j = 0; j < n; j++) {
      const ch = G[(i * 3 + j * 5) % G.length], last = j === n - 1;
      cols += `<text x="${x}" y="${y0 + j * 7}" fill="${last ? '#C8FFD8' : '#3BE07A'}" opacity="${last ? 0.85 : 0.25 + 0.12 * j}">${ch}</text>`;
    }
  }
  return `<clipPath id="${id}"><path d="M15 104 C38 122 122 122 145 104 C144 130 117 139 80 139 C43 139 16 130 15 104Z"/></clipPath>`
    + `<g clip-path="url(#${id})" font-size="6.4" font-family="Menlo, monospace" text-anchor="middle">${cols}</g>`;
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
  const o = {};
  for (const k of ['cup', 'gaiwan', 'dragongaiwan', 'oolong', 'yixing', 'puer', 'chaban']) o[k] = on(k === id);
  return fill(D.TEAICON_T, { uid: uid(), w: size, on: o });
}

export function catSVG({ happy = false, size = 70 } = {}) {
  return fill(D.CAT_T, { uid: uid(), w: size, h: Math.round(size * 84 / 70), openDisp: on(!happy), closedDisp: on(happy) });
}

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

// ------------------------------------------------------------------ cups (TeaCup.swift CupArt)

const CUP_OUTLINE = {
  round: ['M13 24 h34 q-3 24 -17 24 t-17 -24z', 25.5, 15.5, 3.2],
  tulip: ['M16 20 H44 C44 30 41 39 36 43 L37 48 H23 L24 43 C19 39 16 30 16 20Z', 21.2, 13.6, 2.8],
  flared: ['M12 23 H48 C46 34 39 42 34.5 44 L36.5 48 H23.5 L25.5 44 C21 42 14 34 12 23Z', 24.5, 17.4, 3.2],
  cylinder: ['M17 22 H43 V44 Q43 48 39 48 H21 Q17 48 17 44Z', 23.2, 12.6, 2.6],
  bell: ['M14 22 H46 C46 33 43 41 38 44 L39 48 H21 L22 44 C17 41 14 33 14 22Z', 23.5, 15.6, 3.2],
  conical: ['M12 22 H48 C44 32 38 41 34.5 44 L36 48 H24 L25.5 44 C22 41 16 32 12 22Z', 23.5, 17.4, 3.2],
  lowBowl: ['M12 29 H48 C47 39 41 45 35 46 L36 48 H24 L25 46 C19 45 13 39 12 29Z', 30.5, 17.4, 3.4],
  eared: ['M15 24 H45 C45 36 39 44 34 45 L35.5 48 H24.5 L26 45 C21 44 15 36 15 24Z', 25.4, 14.6, 3],
};
const st = (d, color, w, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${extra}/>`;
const round = 'stroke-linecap="round"';

function cupPattern(cup) {
  switch (cup.pattern) {
    case 'clay': return st('M18 34 q12 5 24 0', '#F2DFC2', 1.4, 'opacity="0.75"');
    case 'plain': return st('M21 26 q1 9 5 14', '#fff', 2, `${round} opacity="0.9"`);
    case 'blueClouds': return st('M15.5 30 Q30 34 44.5 30', '#2F5A9A', 1.6) + st('M21 36 q2 -3 4 -1 q1 2 -1 2 M29 38 q2 -3 4 -1 q1 2 -1 2 M36 35 q1.5 -2.5 3 -1', '#2F5A9A', 1.5, round) + st('M24.5 46.5 H35.5', '#2F5A9A', 1.6);
    case 'lotusPetals': return st('M20 28 q-1 9 6 17 M26 29 q-1 9 2 18 M34 29 q1 9 -2 18 M40 28 q1 9 -6 17 M23 28 q3 3 3 1 M29 29 q1 2 2 0 M36 28 q1 3 2 0', '#6FA085', 1.3, round);
    case 'seal': return `<rect x="25" y="31" width="10" height="10" rx="1.5" fill="#C8452E"/><text x="30" y="39.2" font-size="8" text-anchor="middle" fill="#FFF4EE" font-family="${BRUSH}">茶</text>`;
    case 'peonies': {
      let s = st('M21 40 q5 -5 9 -4 q5 1 10 -4', '#5E9C82', 1.2, round)
        + '<ellipse cx="22" cy="37" rx="2.6" ry="1.3" transform="rotate(-30 22 37)" fill="#5E9C82"/><ellipse cx="37" cy="37" rx="2.6" ry="1.3" transform="rotate(30 37 37)" fill="#5E9C82"/>';
      for (const [x, y, r] of [[25, 32, 3.6], [36, 31, 3.0]]) {
        for (const [dx, dy] of [[-1.6, 0], [1.6, 0], [0, -1.5], [0, 1.5]]) s += `<circle cx="${x + dx}" cy="${y + dy}" r="${r * 0.6}" fill="#E88BA0"/>`;
        s += `<circle cx="${x}" cy="${y}" r="${r * 0.42}" fill="#C8506E"/>`;
      }
      return s + st('M21.5 46.5 H38.5', '#D9A04A', 1.2);
    }
    case 'haresFur': return st('M16 27 l2.5 5 M20 27 l2.5 8 M24 27 l1.5 11 M28 27 l1 14 M32 27 l-0.6 14 M36 27 l-1.5 11 M40 27 l-2.5 8 M44 27 l-2.5 5', '#C98A4A', 1, `${round} opacity="0.85"`)
      + st('M18 27 l2 6 M22 27 l1.8 9 M26 27 l1.2 12 M30 27 v13 M34 27 l-1.2 12 M38 27 l-1.8 9 M42 27 l-2 6', '#8E5A2E', 0.8, `${round} opacity="0.8"`);
    case 'crackle': return st('M17 34 l5 3 l-2 5 M22 37 l6 -2 l3 5 l-3 4 M28 35 l1 -3 M31 40 l6 -1 l3 -5 M37 39 l1 4 M40 34 l3 1 M24 33 l-1 -2', '#7C9EA2', 0.8, 'stroke-linejoin="round" opacity="0.9"');
    case 'cloisonne': return st('M17 27 Q30 31 43 27 M22 41 Q30 44 38 41', '#F2B652', 1.2) + st('M19 33 q3 -3 5 0 q-3 3 -5 0z M36 33 q3 -3 5 0 q-3 3 -5 0z M24 36 q6 3 12 0', '#F2B652', 0.9)
      + '<circle cx="30" cy="33.5" r="3.2" fill="#C8452E" stroke="#F2B652" stroke-width="0.9"/><circle cx="30" cy="33.5" r="1.2" fill="#FBF2E0"/>' + st('M23 47 H37', '#F2B652', 1.8);
    case 'goldCracks': return st('M16 29 l6 4 l-1 6 l7 3 l3 5 M22 33 l8 -3 l5 3 l7 -2 M35 33 l-1 6 l5 1', '#F2C94C', 1.4, `${round} stroke-linejoin="round"`);
    case 'chicken': return st('M15 35 q2 -1 3 1 M42 35 q2 -1 3 1 M19 43 q3 -2 6 0 M36 43 q3 -2 5 0', '#5E9C82', 1.1, round)
      + '<ellipse cx="30" cy="38.5" rx="5" ry="3.2" fill="#E3A63A"/><circle cx="35" cy="36" r="2" fill="#E3A63A"/><path d="M34 34.4 l0.8 -1.6 l0.8 1 l0.8 -1 l0.3 1.8z M36.8 36 l2 0.5 l-2 0.6z" fill="#C8452E"/>'
      + st('M25.5 38 q-3 -3 -3 -5 M26 39 q-4 -1 -5 -3', '#5E9C82', 1.2, round) + st('M29 41.6 v2 M31.5 41.6 v2', '#2F5A9A', 0.8);
    case 'jadeClouds': return st('M19 32 q4 -3 7 0 q2 2 -1 3 M32 36 q4 -3 7 -1 q2 2 -1 3 M24 41 q3 -2 6 -1', '#fff', 1.4, `${round} opacity="0.85"`) + st('M20 28 q5 3 10 1', '#A9A38C', 1, `${round} opacity="0.6"`);
    default: return '';
  }
}

/** The inside of a cup (viewBox 0 0 60 60), without the <svg>. `liquor` null: no tea. */
/**
 * `ms`: how many upgrade milestones the cup has passed (web only), so a well-loved cup shows it:
 * 1 (Lv 5) a gold rim, 2 (Lv 10) a gold line round its foot and a tea stain inside (seen when it's empty),
 * 3 (Lv 25) a soft gold glow behind it, 4 (Lv 50) two small glints, 5 (Lv 100) a brighter glow and a third glint.
 */
export function cupShapes(cup, { liquor = null, empty = false, steam = false, ms = 0 } = {}) {
  const [body, rimY, rimX, rimRy] = CUP_OUTLINE[cup.shape];
  const id = uid();
  const gold = ms >= 1 || cup.pattern === 'cloisonne' || cup.pattern === 'goldCracks';
  let s = `<defs><linearGradient id="cs${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0.45" stop-color="${cup.shade}" stop-opacity="0"/><stop offset="0.95" stop-color="${cup.shade}"/></linearGradient></defs>`;
  if (steam && liquor && !empty) s += st(`M24 ${rimY - 6} q-3 -5 0 -10 M34 ${rimY - 6} q-3 -5 0 -10`, '#fff', 1.8, `${round} opacity="0.6"`);
  if (cup.shape === 'eared') {
    const ears = 'M15.5 29 q-4 0 -3.6 4 q0.4 3.2 5 2.6 M44.5 29 q4 0 3.6 4 q-0.4 3.2 -5 2.6';
    s += st(ears, cup.line, 3.4, round) + st(ears, cup.shade, 1.8, round);
  }
  if (ms >= 3) s += `<defs><radialGradient id="cg${id}"><stop offset="0" stop-color="#F2C94C" stop-opacity="${ms >= 5 ? 0.85 : 0.55}"/><stop offset="1" stop-color="#F2C94C" stop-opacity="0"/></radialGradient></defs><ellipse cx="30" cy="${rimY + 8}" rx="27" ry="22" fill="url(#cg${id})"/>`;
  s += `<path d="${body}" fill="${cup.glaze}"/><path d="${body}" fill="url(#cs${id})"/>${cupPattern(cup)}`;
  if (ms >= 2) s += `<clipPath id="cf${id}"><path d="${body}"/></clipPath><rect x="0" y="45.6" width="60" height="1.5" fill="#F2C94C" clip-path="url(#cf${id})"/>`;
  s += `<path d="${body}" fill="none" stroke="${cup.line}" stroke-width="2" stroke-linejoin="round"/>`;
  s += `<ellipse cx="30" cy="${rimY}" rx="${rimX}" ry="${rimRy}" fill="${cup.inside}"/>`;
  if (ms >= 2) s += `<ellipse cx="30" cy="${rimY + 0.6}" rx="${rimX - 1.2}" ry="${Math.max(0.6, rimRy - 0.9)}" fill="#B9823F" opacity="0.32"/>`;
  if (liquor) s += `<ellipse class="liquor" cx="30" cy="${rimY + 0.4}" rx="${rimX - 1.6}" ry="${rimRy - 0.7}" fill="${liquor}" opacity="${empty ? 0 : 1}"/>`;
  s += `<ellipse cx="30" cy="${rimY}" rx="${rimX}" ry="${rimRy}" fill="none" stroke="${gold ? '#F2B652' : cup.line}" stroke-width="${ms >= 1 ? 1.9 : 1.5}"/>`;
  if (ms >= 4) for (const [x, y, r] of [[30 - rimX + 3, rimY - 1, 1.6], [30 + rimX - 6, rimY + 9, 1.2], ...(ms >= 5 ? [[30 + rimX + 1, rimY - 5, 1.3]] : [])])
    s += `<path d="M${x} ${y - r * 2}L${x + r * 0.4} ${y - r * 0.4}L${x + r * 2} ${y}L${x + r * 0.4} ${y + r * 0.4}L${x} ${y + r * 2}L${x - r * 0.4} ${y + r * 0.4}L${x - r * 2} ${y}L${x - r * 0.4} ${y - r * 0.4}Z" fill="#FFF6D8"/>`;
  return s;
}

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
  top: 700, cupCenters: [141, 164, 274], vesselX: 232, trayLift: 6.5, tray: { x: 126, y: 693, w: 138, h: 7.5 },
  toad: { x: 119, y: 694 }, gaiwanScale: 0.8, teapotScale: 0.85,
  shelf: { left: 287, right: 329, top: 655, board: 699, low: 718, floor: 732 },
};

export function jarSpot(slot, chaban) {
  const lift = chaban ? TABLE.trayLift : 0;
  if (slot === 1) return { x: 201, base: TABLE.top - lift - 4, scale: 0.55 };
  if (slot === 2) return { x: (TABLE.shelf.left + TABLE.shelf.right) / 2, base: TABLE.shelf.board, scale: 0.62 };
  return { x: 188, base: TABLE.top - lift, scale: 0.62 };
}
export const cupPoint = (place, chaban) => ({ x: TABLE.cupCenters[place], y: TABLE.top - (place < 2 && chaban ? TABLE.trayLift : 0) - 8 });

// Tables, trays and shelves, every look (js/art/furniture.js).
export { tableShapes, trayShapes, shelfShapes, furnitureSVG } from './furniture.js';

/** The clay tea pet around (119, 694). Pours darken it and build a shine. */
export function toadShapes(patina, wet = 0) {
  const t = Math.min(1, patina + 0.25 * wet);
  const clay = mix('#8A4B33', '#3E2418', t), bump = mix('#A8664A', '#6A3A28', t);
  return `<ellipse cx="119" cy="694" rx="10" ry="6.5" fill="${clay}"/>
    <circle cx="114" cy="688" r="3" fill="${clay}"/><circle cx="124" cy="688" r="3" fill="${clay}"/>
    <circle cx="114" cy="687.5" r="1.1" fill="#2B2420"/><circle cx="124" cy="687.5" r="1.1" fill="#2B2420"/>
    <ellipse cx="116" cy="691" rx="4" ry="2" fill="${bump}" opacity="0.8"/><circle cx="119" cy="696" r="2.4" fill="#D9A04A"/>
    <ellipse cx="115.5" cy="690" rx="2.6" ry="1.2" transform="rotate(-15 115.5 690)" fill="#fff" opacity="${Math.min(1, 0.08 + 0.55 * patina + 0.35 * wet)}"/>
    <circle cx="113.4" cy="686.8" r="0.7" fill="#fff" opacity="${Math.min(1, 0.2 + 0.6 * patina + 0.4 * wet)}"/>`;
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
    + `<ellipse cx="115" cy="${700 - PET_H[id] * 0.62}" rx="2.6" ry="1.3" transform="rotate(-20 115 ${700 - PET_H[id] * 0.62})" fill="#fff" opacity="${shine}"/>`;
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
export const altarGlowRadius = (day) => Math.round(66 + 1.5 * Math.min(day, 90));

function lanternShapes(x, top, i) {
  return `<g class="lantern" style="transform-origin:${x}px ${top - 30}px;animation-delay:${-i * 1.7}s">
    <path d="M${x} ${top - 30} V${top}" stroke="#2B1A10" stroke-width="0.8"/>
    <rect x="${x - 4}" y="${top}" width="8" height="2.4" rx="0.8" fill="#D9A04A"/>
    <ellipse cx="${x}" cy="${top + 12}" rx="9" ry="10.5" fill="#C8452E"/>
    <ellipse class="lantern-light" cx="${x}" cy="${top + 12}" rx="5.5" ry="8" fill="#FFB347" opacity="0.45"/>
    <path d="M${x - 9} ${top + 12} H${x + 9} M${x} ${top + 1.5} V${top + 22.5}" stroke="#8E2C1C" stroke-width="0.7" opacity="0.7"/>
    <rect x="${x - 4}" y="${top + 21.6}" width="8" height="2.4" rx="0.8" fill="#D9A04A"/>
    <path d="M${x} ${top + 24} v8" stroke="#C8452E" stroke-width="1.6" stroke-linecap="round"/></g>`;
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
    s += e.svg.replace(/url\(#lgL\)/g, `url(#lgL${id})`);
  }
  if (day >= 90) s += SHRINE_STEPS;
  // Flames: every one flickers on its own (CSS), small ones in four groups.
  A.flames.forEach((f, i) => {
    if (f.from > day) return;
    const k = f.k;
    const group = k < 0.7 ? ` g${i % 4}` : '';
    s += `<g transform="translate(${f.x} ${f.y})"><circle cx="0" cy="${-4 * k}" r="${9 * k * (night ? 1.3 : 1)}" fill="url(#fg${id})" class="flame-glow${group}" style="animation-delay:${-(i * 0.37) % 3}s"/>
      <g transform="scale(${k})"><g class="flame${group}" style="animation-delay:${-(i * 0.53) % 2}s"><path d="M0 0 q-2.4 -4 0 -8 q2.4 4 0 8Z" fill="#FFC85A"/><path d="M0 0 q-1.1 -2.4 0 -4.4 q1.1 2.4 0 4.4Z" fill="#FFF3C8"/></g></g></g>`;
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
export const potShapes = (potId, plantId = 'pine') =>
  DC.PLANT_SHADOW + (DC.POTS[potId] || DC.POTS.cobalt) + (plantId === 'lotus' ? '' : DC.SOIL);
export const plantShapes = (plantId) => PLANTS_DETAILED[plantId] || FRIEND_PLANTS[plantId] || DC.PLANTS[plantId] || DC.PLANTS.pine;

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
export const cushionShapes = (id, { shadow = true } = {}) => (shadow ? DC.CUSHION_SHADOW : '') + (CUSHIONS_DETAILED[id] || FRIEND_CUSHIONS[id] || DC.CUSHIONS[id] || DC.CUSHIONS.red);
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
  if (item.kind === 'plant') return plantSVG(item.id, item.board, { size, viewBox: '-6 -8 112 130' });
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
