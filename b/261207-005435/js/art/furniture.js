// The tea tables, chaban trays and tea shelves, ported by hand from the iOS game (Tea/TableArt.swift,
// Tea/ShelfArt.swift; they exist only in its code). In the 390×844 scene: every table's top is flat at
// y 700 from x 108 to 282, every tray fills TABLE.tray, every shelf keeps the same footprint, so
// nothing standing on them moves. SVG strings.

const TRAY = { x: 126, y: 693, w: 138, h: 7.5 };
const SH = { l: 287, r: 329, top: 655, board: 699, low: 718, floor: 732 };

const fill = (shape, c, op) => shape.replace('/>', ` fill="${c}"${op != null ? ` opacity="${op}"` : ''}/>`);
const rect = (x, y, w, h, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''}/>`;
const path = (d) => `<path d="${d}"/>`;
const ell = (cx, cy, rx, ry) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
const circ = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}"/>`;
const R = (x, y, w, h, c, rx = 0, op) => fill(rect(x, y, w, h, rx), c, op);
const P = (d, c, op) => fill(path(d), c, op);
/** A stroke; `o`: { cap, join, dash, op }. Caps and joins default to SVG's (butt, miter), as SwiftUI's. */
const S = (d, c, w, o = {}) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${o.cap ? ` stroke-linecap="${o.cap}"` : ''}${o.join ? ` stroke-linejoin="${o.join}"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.op != null ? ` opacity="${o.op}"` : ''}/>`;
const range = (from, to, by) => { const a = []; for (let x = from; x <= to + 1e-9; x += by) a.push(x); return a; };

// ---------------------------------------------------------------- tables

/** `night`: the first table has night colours of its own; the others dim like what stands on them. */
export function tableShapes(id, night = false) {
  switch (id) {
    case 'bamboo': {
      const cane = '#C9A45E', joint = '#9A7A3C', deep = '#8A6A34';
      return S('M125 714 V734 M265 714 V734', cane, 7, { cap: 'round' }) + S('M121.5 725 h7 M261.5 725 h7', joint, 1.4)
        + S('M128 725 H262', deep, 3) + R(112, 711, 166, 5, deep) + R(108, 700, 174, 11, cane, 3)
        + R(109, 700.4, 172, 2.2, '#E4C888', 1) + S(range(120, 270, 12).map((x) => `M${x} 702 v9`).join(' '), joint, 1.1);
    }
    case 'rosewood': {
      const wood = '#5E2A1C', shade = '#46201A';
      return P('M122 712 C116 722 118 730 113 735 h9 C124 730 126 722 131 712Z', shade)
        + P('M268 712 C274 722 272 730 277 735 h-9 C266 730 264 722 259 712Z', shade)
        + P('M114 708 H276 V714 q-12 6 -24 0 q-14 7 -28 0 q-14 7 -29 0 q-15 7 -29 0 q-14 7 -28 0 q-12 6 -24 0Z', shade)
        + S('M138 714 q-12 -4 -18 -2 M252 714 q12 -4 18 -2 M180 714 q15 -5 30 0', '#8A4A30', 1, { cap: 'round' })
        + R(108, 700, 174, 9, wood, 3) + R(110, 700.5, 170, 1.6, '#8E5038', 0.8);
    }
    case 'lacquer': {
      const red = '#A82A1C', gold = '#D9A04A';
      return R(122, 716, 7, 19, '#7A1E14') + R(261, 716, 7, 19, '#7A1E14') + R(120.5, 732, 10, 3, gold, 1) + R(259.5, 732, 10, 3, gold, 1)
        + R(112, 710, 166, 7, '#1E1410') + S('M116 713.5 H274', gold, 1.2, { dash: '4 3' })
        + R(108, 700, 174, 10, red, 3) + R(110, 700.6, 170, 1.4, '#D8604A', 0.7, 0.8) + R(108, 708.6, 174, 1.4, gold);
    }
    case 'stone': {
      const block = '#6E6A74';
      return P('M126 711 H148 L151 735 H122Z', block) + P('M242 711 H264 L268 735 H239Z', block)
        + S('M126 722 h24 M242 722 h24', '#5E5A64', 1.2)
        + P('M108 703 Q108 700 112 700 H278 Q282 700 282 703 L280 710 Q270 714 250 712 Q220 715 195 712 Q160 715 135 712 Q118 714 110 710Z', '#8E8C94')
        + R(112, 700.4, 166, 2, '#B8B6BE', 1) + S('M128 707 l9 -1 M168 708 l7 1 M214 706 l10 1 M252 708 l8 -1', '#74727A', 1, { cap: 'round' });
    }
    case 'root': {
      const wood = '#6B3F22', shade = '#4A2A16';
      return P('M124 712 C118 722 126 726 117 735 L129 735 C133 728 131 722 137 714Z', shade)
        + P('M266 712 C272 722 264 726 273 735 L261 735 C257 728 259 722 253 714Z', shade)
        + P('M108 704 Q107 700 113 700 H277 Q283 700 282 704 C284 712 270 716 258 713 C240 718 220 713 200 716 C176 719 160 713 140 716 C124 718 106 714 108 704Z', wood)
        + S('M118 706 C150 703 180 709 210 705 C235 702 255 708 274 705 M124 711 C150 708 165 713 190 710 M214 712 C235 709 250 713 268 710', shade, 1, { cap: 'round' })
        + R(112, 700.4, 166, 1.6, '#94603A', 0.8) + S('M196 700 C198 705 192 708 196 716', '#F2C94C', 1.4, { cap: 'round' });
    }
    default: {
      const top = night ? '#3A2416' : '#4A2E1E', dark = night ? '#24160E' : '#2E1C12';
      return R(108, 700, 174, 11, top, 4) + R(112, 711, 166, 6, dark) + R(122, 717, 7, 18, dark) + R(261, 717, 7, 18, dark);
    }
  }
}

// ---------------------------------------------------------------- chaban trays

const slats = (every) => {
  const r = TRAY; let d = '';
  for (let x = r.x + 7; x < r.x + r.w - 3; x += every) d += `M${x} ${r.y + 1.5} v${r.h - 3.5} `;
  return d;
};

export function trayShapes(id) {
  const r = TRAY, bottom = r.y + r.h - 2;
  switch (id) {
    case 'bamboo':
      return R(r.x, r.y, r.w, r.h, '#C9A45E', 2) + S(slats(7), '#9A7A3C', 1.2) + R(r.x, bottom, r.w, 2, '#8A6A34');
    case 'stone':
      return R(r.x, r.y, r.w, r.h, '#2E2E34', 2) + R(r.x + 1, r.y + 0.4, r.w - 2, 1.2, '#5A5A64', 0.6)
        + S('M134 697.5 q5 -2.4 10 0 t10 0 t10 0 M226 697.5 q5 -2.4 10 0 t10 0 t10 0', '#6E6E78', 1, { cap: 'round' }) + R(r.x, bottom, r.w, 2, '#17171B');
    case 'celadon':
      return R(r.x, r.y, r.w, r.h, '#A9CDB4', 3) + R(r.x + 1, r.y + 0.4, r.w - 2, 1.4, '#D4E8DA', 0.7)
        + S('M138 695 l6 3 l-3 2 M160 694 l-4 4 l5 2 M196 695 l7 2 l-2 3 M232 694 l4 4 l-5 2 M250 695 l-5 3', '#5E8C74', 0.8, { join: 'round' })
        + R(r.x, bottom, r.w, 2, '#7FA98E', 1);
    case 'goldLacquer':
      return R(r.x, r.y, r.w, r.h, '#1E1410', 2)
        + S('M134 698 q3 -3 6 0 q3 -3 6 0 M172 697 q3 -3 6 0 q3 -3 6 0 M210 698 q3 -3 6 0 q3 -3 6 0 M246 697 q3 -3 6 0 q3 -3 6 0', '#F2C94C', 1, { cap: 'round' })
        + R(r.x, r.y, r.w, 1, '#F2C94C', 0.5) + R(r.x, bottom, r.w, 2, '#C99A2E');
    default:
      return R(r.x, r.y, r.w, r.h, '#6B4A2E', 2) + S(slats(9), '#4E341F', 1.6) + R(r.x, bottom, r.w, 2, '#4E341F');
  }
}

// ---------------------------------------------------------------- tea shelves

const { l, r } = SH, w = r - l;

function bambooShelf() {
  const pole = '#7E9A46', poleHi = '#A8C068', node = '#5A7230', slat = '#D4B272', slatDark = '#A8864A', twine = '#8A6A3E';
  const xs = [l + 2.6, r - 2.6];
  let s = '';
  for (const x of xs) {
    s += R(x - 2.4, SH.top - 4, 4.8, SH.floor - SH.top + 4, pole, 2.2) + R(x - 1.6, SH.top - 3, 1.2, SH.floor - SH.top + 2, poleHi, 0.6, 0.8);
    for (const y of [SH.top + 14, SH.top + 34, SH.low + 7]) s += R(x - 2.7, y, 5.4, 1.4, node, 0.7);
  }
  s += R(l - 2, SH.top - 4.6, w + 4, 3.6, pole, 1.8) + R(l, SH.top - 4, w, 1, poleHi, 0.5, 0.8);
  s += P(`M${l + 13} ${SH.top - 4.8} h1.2 v4 h-1.2z M${r - 14} ${SH.top - 4.8} h1.2 v4 h-1.2z`, node);
  for (const y of [SH.board, SH.low]) {
    s += R(l - 2.6, y, w + 5.2, 4.4, slat, 1.2);
    s += S([0, 1, 2, 3, 4, 5, 6].map((i) => `M${l + i * w / 6} ${y + 0.6} v3.2`).join(' '), slatDark, 0.6);
    s += R(l - 2.6, y + 3.2, w + 5.2, 1.2, slatDark);
  }
  for (const x of xs) for (const y of [SH.top - 3, SH.board + 1, SH.low + 1]) s += S(`M${x - 3} ${y - 1} l6 4 M${x - 3} ${y + 3} l6 -4`, twine, 0.9, { cap: 'round' });
  return s;
}

function teakShelf() {
  const wood = '#A8703E', dark = '#7A4E2A', hi = '#C8905A';
  let s = R(l - 0.4, SH.top - 2, 4, SH.floor - SH.top + 2, wood, 1) + R(r - 3.6, SH.top - 2, 4, SH.floor - SH.top + 2, dark, 1)
    + P(`M${l - 3} ${SH.top - 1} Q${l + w / 2} ${SH.top - 7} ${r + 3} ${SH.top - 1} V${SH.top + 2} H${l - 3}Z`, wood)
    + R(l - 3, SH.top - 1.4, w + 6, 1, hi, 0.5, 0.8);
  for (const y of [SH.board, SH.low]) s += R(l - 2.6, y, w + 5.2, 4.4, wood, 1) + R(l - 2.6, y, w + 5.2, 1, hi, 0.5) + R(l - 2.6, y + 3.2, w + 5.2, 1.2, dark);
  return s;
}

function rosewoodShelf() {
  const wood = '#5E2A1E', dark = '#3E1A12', hi = '#8A4A34';
  let s = R(l, SH.top, w, SH.low - SH.top, dark, 0.6, 0.55)
    + R(l - 1.6, SH.top - 2, 3.6, SH.floor - SH.top + 2, wood) + R(r - 2, SH.top - 2, 3.6, SH.floor - SH.top + 2, wood)
    + R(l - 4, SH.top - 5.4, w + 8, 3.6, wood, 0.6) + R(l - 4, SH.top - 5.4, w + 8, 1, hi, 0.5)
    + P(`M${l - 4} ${SH.top - 1.8} h3 l1 2 h${w} l1 -2 h3`, dark)
    + R(l + 2, SH.top + 14, 12, 2.4, wood) + R(l + 12.4, SH.top + 2, 2.4, 14.4, wood);
  for (const y of [SH.board, SH.low]) s += R(l - 2, y, w + 4, 4.2, wood) + R(l - 2, y, w + 4, 0.9, hi);
  const h = w / 2 - 9;
  s += P(`M${l + 2} ${SH.low + 4} h${w - 4} q-3 4 -7 2 q-4 4 -${h} 1 q-${h} 3 -${h} -1 q-4 2 -7 -2z`, wood);
  s += R(l - 2, SH.floor - 2, 4.6, 2.4, dark, 0.6) + R(r - 2.6, SH.floor - 2, 4.6, 2.4, dark, 0.6);
  return s;
}

function redLacquerShelf() {
  const red = '#A8321E', dark = '#7A2214', gold = '#E2B04A';
  return R(l - 1.6, SH.top - 2, 3.6, SH.floor - SH.top, red) + R(r - 2, SH.top - 2, 3.6, SH.floor - SH.top, dark)
    + R(l - 3.4, SH.top - 5, w + 6.8, 3.6, red, 1.4) + R(l - 3.4, SH.top - 2.4, w + 6.8, 0.8, gold)
    + R(l - 2, SH.board, w + 4, 4, red, 0.6) + R(l - 2, SH.board + 3.2, w + 4, 0.8, gold)
    + R(l + 1, SH.board + 4, w - 2, SH.low - SH.board - 4, dark)
    + `<rect x="${l + 3}" y="${SH.board + 6}" width="${w - 6}" height="${SH.low - SH.board - 8}" rx="0.6" fill="none" stroke="${gold}" stroke-width="0.6"/>`
    + fill(ell(l + w / 2, (SH.board + SH.low) / 2 + 2, 2.2, 1.4), gold)
    + R(l - 2, SH.low, w + 4, 4.2, red, 0.6) + R(l - 2, SH.low + 3.4, w + 4, 0.8, gold)
    + P(`M${l - 1.6} ${SH.floor - 2} h4 l-0.6 2.4 h-2.8z M${r - 2.4} ${SH.floor - 2} h4 l-0.6 2.4 h-2.8z`, dark);
}

function blackGoldShelf() {
  const black = '#1E1A1C', sheen = '#4A4248', gold = '#E2B04A', goldDark = '#B8862B';
  const roof = `M${l - 6} ${SH.top - 6} Q${l - 2} ${SH.top - 3} ${l + 2} ${SH.top - 3} H${r - 2} Q${r + 2} ${SH.top - 3} ${r + 6} ${SH.top - 6}`;
  let s = R(l - 1.4, SH.top - 2, 3.4, SH.floor - SH.top, black) + R(r - 2, SH.top - 2, 3.4, SH.floor - SH.top, black)
    + R(l - 0.6, SH.top, 1, SH.floor - SH.top - 4, sheen)
    + P(`${roof} L${r + 3} ${SH.top} H${l - 3}Z`, black) + S(roof, gold, 0.8) + fill(circ(l + w / 2, SH.top - 6, 1.4), gold);
  for (const y of [SH.board, SH.low]) s += R(l - 2.4, y, w + 4.8, 4.2, black, 0.6) + R(l - 2.4, y + 0.4, w + 4.8, 0.7, gold);
  s += S(`M${l + 6} ${SH.low + 9} q2 -2.4 4 0 q2 -2.4 4 0 M${r - 14} ${SH.low + 9} q2 -2.4 4 0 q2 -2.4 4 0`, gold, 0.7, { cap: 'round' });
  s += R(l - 2, SH.floor - 2.4, 4.4, 2.4, goldDark, 0.6) + R(r - 2.4, SH.floor - 2.4, 4.4, 2.4, goldDark, 0.6);
  return s;
}

// Keepsakes on the low board, one set per look, so a shelf never stands bare (the jar's niche stays clear).
const books = (x, y, colors) => colors.map((c, i) => {
  const bx = x + (i % 2) * 1.2, by = y - (i + 1) * 2.8;
  return R(bx, by, 13, 2.8, c, 0.5) + R(bx + 0.6, by + 0.5, 11.6, 0.6, '#F4EAD4', 0, 0.55);
}).join('');
const cup = (x, y, body, line) => P(`M${x - 4} ${y - 6} h8 q-0.4 4.4 -2.6 5.4 h-2.8 q-2.2 -1 -2.6 -5.4z`, body)
  + R(x - 1.6, y - 0.8, 3.2, 0.8, body) + S(`M${x - 3.6} ${y - 4.6} h7.2`, line, 0.6) + fill(ell(x, y - 6, 4, 0.8), '#000', 0.18);
const vase = (x, y, body, paint) => P(`M${x - 1.4} ${y - 13} h2.8 v1.2 q4.2 1 4.2 4.8 q0 3.6 -2.6 6.2 l0.4 0.8 h-6.4 l0.4 -0.8 q-2.6 -2.6 -2.6 -6.2 q0 -3.8 4.2 -4.8z`, body)
  + S(`M${x - 3.6} ${y - 8.6} q1.8 -1.6 3.6 0 q1.8 1.6 3.6 0 M${x - 3.2} ${y - 4.4} q1.6 1.4 3.2 0 q1.6 -1.4 3.2 0`, paint, 0.7, { cap: 'round' })
  + R(x - 1.4, y - 13, 0.8, 1.2, '#fff', 0, 0.5);
const stone = (x, y) => R(x - 5, y - 1.6, 10, 1.6, '#3E1A12', 0.4)
  + P(`M${x - 3.6} ${y - 1.6} q-1 -3 0.4 -5 q-1 -2.6 1.4 -3.6 q1.6 -1.6 3 0.2 q2.4 0.6 1.4 3 q1.6 2.6 0.2 5.4z`, '#8A8C86')
  + fill(circ(x - 0.6, y - 7, 0.9), '#5E605A') + fill(circ(x + 1.4, y - 4.2, 0.7), '#5E605A') + P(`M${x - 2.6} ${y - 8.4} q0.8 -1.6 2.4 -1.4`, '#B8BAB2');
const burner = (x, y) => {
  const bronze = '#B0884A', gold = '#F0C860';
  return P(`M${x - 3.6} ${y} l0.8 -2.4 M${x + 3.6} ${y} l-0.8 -2.4`, bronze)
    + S(`M${x - 3.4} ${y} l0.8 -2.6 M${x + 3.4} ${y} l-0.8 -2.6 M${x} ${y} v-2.4`, bronze, 0.9, { cap: 'round' })
    + P(`M${x - 5} ${y - 7} h10 q-0.4 4.4 -5 4.8 q-4.6 -0.4 -5 -4.8z`, bronze) + R(x - 5.4, y - 7.6, 10.8, 1, gold, 0.5)
    + S(`M${x - 4.6} ${y - 7} q-1.4 -2.4 0 -2.8 M${x + 4.6} ${y - 7} q1.4 -2.4 0 -2.8`, gold, 0.6, { cap: 'round' })
    + S(`M${x} ${y - 8} q-1.4 -2.4 0.4 -4.2 q1.4 -1.6 -0.2 -3.4`, '#E8E2D6', 0.5, { cap: 'round', op: 0.6 });
};
const mat = (x, y) => R(x, y - 4.4, 15, 4.4, '#C8A464', 2.2)
  + S([1, 2, 3, 4, 5, 6, 7].map((i) => `M${x + i * 1.9} ${y - 4.2} v4`).join(' '), '#9A7A42', 0.4)
  + fill(ell(x + 15, y - 2.2, 1.4, 2.2), '#A8864A') + R(x + 6.6, y - 4.6, 1.2, 4.8, '#C8452E');
const sprig = (x, y) => S(`M${x} ${y - 5} q-0.6 -4 -3 -7 M${x} ${y - 5} q0.8 -3.6 3.4 -6 M${x} ${y - 5} v-8`, '#5A7A3A', 0.7, { cap: 'round' })
  + P(`M${x - 3} ${y - 12} q-2 0.4 -2.4 -1.4 q1.8 -0.6 2.4 1.4z M${x + 3.4} ${y - 11} q2 0 2.2 -1.8 q-2 -0.2 -2.2 1.8z M${x} ${y - 13} q-1.2 -1.6 0 -3 q1.2 1.4 0 3z`, '#7E9A46')
  + P(`M${x - 4.4} ${y - 5.4} h8.8 l-1 5.4 h-6.8z`, '#A8603E') + R(x - 4.8, y - 6, 9.6, 1.4, '#B87048', 0.6) + fill(ell(x, y - 6, 4, 0.7), '#5E7A3A');

function keepsakes(id) {
  const y = SH.low;
  switch (id) {
    case 'teak': return books(l + 3, y, ['#5E7A6A', '#B8862B', '#8A3A2A']) + cup(r - 9, y, '#F2EDE2', '#3E6EA8');
    case 'rosewood': return vase(l + 9, y, '#F0EEE6', '#2E5AA0') + stone(r - 11, y);
    case 'redLacquer': return '';   // its drawer fills the niche
    case 'blackGold': return burner(l + 10, y) + cup(r - 10, y, '#E2B04A', '#8A5A1A');
    default: return mat(l + 4, y) + sprig(r - 10, y);
  }
}

export function shelfShapes(id) {
  const body = { teak: teakShelf, rosewood: rosewoodShelf, redLacquer: redLacquerShelf, blackGold: blackGoldShelf }[id] || bambooShelf;
  return fill(ell((l + r) / 2, SH.floor, 27, 3.6), '#000', 0.25) + body() + keepsakes(id);
}

/** Card art: a table, tray or shelf alone, as iOS TableItemView / ShelfItemView. */
export function furnitureSVG(kind, id, width) {
  const [vb, h, shapes] = kind === 'tray' ? ['122 691 146 12', 12 / 146, trayShapes(id)]
    : kind === 'shelf' ? ['278 646 60 90', 90 / 60, shelfShapes(id)]
      : ['104 698 182 39', 39 / 182, tableShapes(id)];
  return `<svg viewBox="${vb}" width="${width}" height="${Math.round(width * h * 10) / 10}" aria-hidden="true" style="display:block;overflow:visible">${shapes}</svg>`;
}
