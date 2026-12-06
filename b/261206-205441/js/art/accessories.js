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

const ART = { sesame, moustache, goatee, hearts, monocle, butterfly };

/** Icon crops, as `iconViewBox` in iOS. */
export const EXTRA_VB = {
  sesame: [60, 49, 40, 26], moustache: [56, 88, 48, 16], goatee: [62, 90, 36, 30],
  hearts: [30, 70, 100, 30], monocle: [82, 70, 44, 56], butterfly: [104, 46, 32, 32],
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
