// Face items added in iOS after the design (Bun/Accessory.swift, AccessoryArt): sesame seeds, a
// curly moustache, a goatee, heart shades, a gold monocle and a blue butterfly. Same paths, same
// colours, in Bun's 160×150 viewBox. They are drawn over his face, under the hand items.

const ell = (cx, cy, rx, ry, rot, fill, extra = '') =>
  `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''} fill="${fill}"${extra}/>`;
const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}"${extra}/>`;
const line = (d, color, w, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"${extra}/>`;
const ring = (cx, cy, r, color, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${color}" stroke-width="${w}"/>`;

function sesame() {
  const seeds = [[67, 63, -30], [75, 57, 15], [84, 62, -10], [92, 56, 35], [90, 68, 60], [73, 69, -55]];
  return seeds.map(([x, y, r]) => ell(x, y, 1.6, 2.8, r, '#2B2420') + ell(x - 0.4, y - 0.9, 0.5, 0.9, r, '#fff', ' opacity="0.45"')).join('');
}

function moustache() {
  return path('M80 96.5 C77 94.5 72 95.5 68.5 97.5 C65 99.5 61 99 61 96 C61 93.8 63.5 93.2 65 94.6 C63.6 95.2 64 96.8 65.6 96.4 C69 95 73 92.4 77 93 C78.6 93.2 79.4 94 80 94.8 C80.6 94 81.4 93.2 83 93 C87 92.4 91 95 94.4 96.4 C96 96.8 96.4 95.2 95 94.6 C96.5 93.2 99 93.8 99 96 C99 99 95 99.5 91.5 97.5 C88 95.5 83 94.5 80 96.5Z', '#3A2A22')
    + line('M72 95.2 q3.5 -1 6.5 0.4 M81.5 95.6 q3 -1.4 6.5 -0.4', '#6A4A3A', 0.8);
}

function goatee() {
  return path('M69 97 C72 94.2 77 94.4 80 95.8 C83 94.4 88 94.2 91 97 C87.5 96.4 83.5 97.2 80 97.8 C76.5 97.2 72.5 96.4 69 97Z', '#3A2A22')
    + path('M74.5 106 C77 104.6 83 104.6 85.5 106 C86 110.5 83.5 114.5 80 116.5 C76.5 114.5 74 110.5 74.5 106Z', '#3A2A22')
    + line('M78 107.5 q0.6 4 1.6 6.5 M82 107.5 q-0.4 3.5 -1.2 6', '#6A4A3A', 0.8);
}

function hearts() {
  const lens = '#E8557A', rim = '#9C2747';
  const heart = (x) => `M${x} 97 C${x - 4} 94 ${x - 13} 89 ${x - 13} 82 C${x - 13} 77 ${x - 9} 74 ${x - 5.5} 74 C${x - 3} 74 ${x - 1} 75.5 ${x} 78 C${x + 1} 75.5 ${x + 3} 74 ${x + 5.5} 74 C${x + 9} 74 ${x + 13} 77 ${x + 13} 82 C${x + 13} 89 ${x + 4} 94 ${x} 97Z`;
  return line('M67 80 Q80 76 93 80 M47 80 L34 77 M113 80 L126 77', rim, 2)
    + [60, 100].map((x) => path(heart(x), lens, ' fill-opacity="0.88"') + path(heart(x), 'none', ` stroke="${rim}" stroke-width="1.8"`)).join('')
    + line('M51 81 q1.5 -4 5 -4.5 M91 81 q1.5 -4 5 -4.5', '#fff', 1.4, ' opacity="0.85"');
}

function monocle() {
  const gold = '#D9A04A', deep = '#A8732A';
  return line('M108 93 Q118 108 112 122', gold, 1.3, ' stroke-dasharray="2.2 1.6"')
    + '<circle cx="100" cy="85" r="11.5" fill="#fff" opacity="0.16"/>'
    + ring(100, 85, 11.5, deep, 3.4) + ring(100, 85, 11.5, gold, 2.2)
    + line('M93 79 q3 -3.5 7 -3.5', '#fff', 1.5, ' opacity="0.85"')
    + `<circle cx="112" cy="122" r="1.8" fill="${gold}"/>`;
}

function butterfly() {
  const fore = '#3E7BC8', hind = '#8DC0F0', edge = ` stroke="#1F3F73" stroke-width="1"`;
  return ell(113, 58, 6.5, 8.5, -35, fore, edge) + ell(127, 58, 6.5, 8.5, 35, fore, edge)
    + ell(114, 69, 4.5, 5, 30, hind, edge) + ell(126, 69, 4.5, 5, -30, hind, edge)
    + '<circle cx="112" cy="57" r="1.8" fill="#fff" opacity="0.9"/><circle cx="128" cy="57" r="1.8" fill="#fff" opacity="0.9"/>'
    + line('M110 62 q3 -1 5 -4 M130 62 q-3 -1 -5 -4', '#8DC0F0', 0.9, ' opacity="0.9"')
    + ell(120, 63, 1.6, 7.5, 0, '#2B2420')
    + line('M119.5 56 q-2 -4 -4.5 -5 M120.5 56 q2 -4 4.5 -5', '#2B2420', 0.9);
}

// Made from a guest's gifts (js/core/guests.js), web version only: ten bamboo shoots make a bamboo
// sprig to hold, ten lotus seeds a lotus leaf hat, ten blue feathers a feather for his top knot.
function sprig() {
  const g = '#6FA35A', dk = '#3F6E34', lt = '#A9D38A';
  const leaf = (x, y, a, l) => `<path d="M0 0 C${l * 0.3} -${l * 0.16} ${l * 0.7} -${l * 0.14} ${l} 0 C${l * 0.7} ${l * 0.12} ${l * 0.3} ${l * 0.14} 0 0Z" transform="translate(${x} ${y}) rotate(${a})" fill="${g}" stroke="${dk}" stroke-width="0.7"/>`
    + `<path d="M1 0 L${l * 0.9} 0" transform="translate(${x} ${y}) rotate(${a})" stroke="${dk}" stroke-width="0.5" opacity="0.7"/>`;
  return line('M62 140 L101 90', dk, 5.2) + line('M62 140 L101 90', g, 3.8) + line('M63.5 137 L99.5 91', lt, 1, ' opacity="0.7"')
    + [[71, 128], [81, 115], [91, 102]].map(([x, y]) => line(`M${x - 3} ${y - 2.4} L${x + 3} ${y + 2.4}`, dk, 1.6)).join('')
    + line('M91 102 Q100 100 108 104', dk, 1.4)
    + leaf(101, 90, -62, 16) + leaf(100, 92, -20, 18) + leaf(108, 104, 12, 15) + leaf(98, 94, -100, 13) + leaf(84, 113, -150, 12);
}

function lotushat() {
  const g = '#5E9C6A', dk = '#3C6E48', lt = '#8CC08F';
  const veins = [-58, -38, -18, 0, 18, 38, 58].map((a) => {
    const r = Math.PI * a / 180, x = 80 + Math.sin(r) * 44, y = 27 - Math.cos(r) * 4;
    return `M80 3 Q${(80 + x) / 2 + Math.sin(r) * 6} ${12} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  return '<g transform="translate(0 9)">' + ell(80, 27, 47, 8.5, 0, dk) + ell(80, 26, 46, 7.6, 0, g)
    + path('M38 25 C42 10 60 2 80 2 C100 2 118 10 122 25 C110 30 50 30 38 25Z', g, ` stroke="${dk}" stroke-width="1"`)
    + path('M46 20 C52 9 66 5 78 5 C66 8 54 14 50 22Z', lt, ' opacity="0.6"')
    + line(veins, dk, 0.8, ' opacity="0.55"')
    + path('M124 24 l4 3 l-5 1Z', dk)
    + ell(80, 2.5, 3, 1.6, 0, dk)
    + `<path d="M98 14 q2 -4 4 0 q0 2.4 -2 2.4 q-2 0 -2 -2.4Z" fill="#E8F4F8" opacity="0.85"/>`
    + `<path d="M64 0 C60 -6 61 -12 66 -14 C70 -12 71 -6 67 0Z" fill="#F4A6BE" stroke="#D9728F" stroke-width="0.7"/>`
    + line('M66 0 L68 3', dk, 1.2) + '</g>';
}

function feather() {
  const b = '#3E7BC8', lt = '#8DC0F0', dk = '#1F3F73';
  return path('M88 26 C92 12 100 0 114 -12 C118 -8 116 2 110 10 C104 18 96 22 88 26Z', b, ` stroke="${dk}" stroke-width="0.9"`)
    + path('M94 18 C100 8 106 0 113 -8 C112 -2 108 6 102 12Z', lt, ' opacity="0.7"')
    + path('M107 -6 C110 -9 113 -11 114 -12 C115 -9 114 -6 112 -3Z', dk)
    + line('M88 27 C95 14 104 2 114 -12', '#F4EFE6', 1.1)
    + line('M97 15 l-4 -4 M101 9 l-4 -5 M105 3 l-3 -5 M96 16 l5 1 M100 10 l6 1 M104 4 l6 0', dk, 0.6, ' opacity="0.6"')
    + `<circle cx="103" cy="6" r="1.6" fill="#fff" opacity="0.8"/>`;
}

// Dark oval shades on no arms, as a certain film's hero wears with his long black coat (the user's idea).
function shades() {
  // Big enough and low enough to hide his eyes (cy 85, ry 6.4) whole: they peeked out below (the user's note).
  const lens = (x) => ell(x, 86.4, 11.6, 7.4, 0, '#0F1110', ' stroke="#2C302D" stroke-width="1.3"')
    + `<path d="M${x - 7.4} 83.2 q4 -2.6 9 -1.6" fill="none" stroke="#7DFFB0" stroke-width="1" opacity="0.55" stroke-linecap="round"/>`;
  return lens(60) + lens(100) + line('M71.4 85.4 Q80 82.6 88.6 85.4', '#2C302D', 1.6);
}

const ART = { sesame, moustache, goatee, hearts, monocle, butterfly, sprig, lotushat, feather, shades };

/** Icon crops, as `iconViewBox` in iOS. */
export const EXTRA_VB = {
  sesame: [60, 49, 40, 26], moustache: [56, 88, 48, 16], goatee: [62, 90, 36, 30],
  hearts: [30, 70, 100, 30], monocle: [82, 70, 44, 56], butterfly: [104, 46, 32, 32],
  sprig: [56, 82, 58, 62], lotushat: [30, -7, 100, 48], feather: [82, -16, 38, 46], shades: [44, 76, 72, 20],
};

/** Dark things that sit on his dough get a patch of dough behind them on a card (`showsOnDough`). */
const ON_DOUGH = new Set(['sesame', 'moustache', 'goatee']);

export const isExtra = (id) => id in ART;

/** The item's shapes in Bun's viewBox, or '' if it isn't one of these. */
export const extraArt = (id) => (ART[id] ? ART[id]() : '');

/** The item alone on its card, fitted and centred in a size×size square. */
export function extraIcon(id, size) {
  const [x, y, w, h] = EXTRA_VB[id];
  const m = Math.max(w, h);
  let patch = '';
  if (ON_DOUGH.has(id)) {
    const pw = w + 0.12 * m, ph = h + 0.12 * m;
    patch = `<rect x="${x + w / 2 - pw / 2}" y="${y + h / 2 - ph / 2}" width="${pw}" height="${ph}" rx="${0.16 * m}" fill="#F4DFC0"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${size}" height="${size}" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style="display: block; overflow: hidden">${patch}${extraArt(id)}</svg>`;
}
