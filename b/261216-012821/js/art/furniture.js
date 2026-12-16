// The tea tables, chaban trays and tea shelves, ported by hand from the iOS game (Tea/TableArt.swift,
// Tea/ShelfArt.swift; they exist only in its code). In the 390×844 scene. The web version's table is
// longer than iOS's and shows its top in perspective (the user's note: things seemed to stand on the
// rug behind a thin edge): the front edge runs at y 700 from x 92 to 298 and the top goes back to
// TOP_BACK; the iOS front art is stretched to that length. The tray is wider and stands on the top,
// its own top face back to TRAY_BACK. Every look keeps that footprint, so nothing on them moves. SVG strings.

const TRAY = { x: 126, y: 693, w: 138, h: 7.5 };   // the iOS tray, before it's stretched and set back
const SH = { l: 303, r: 345, top: 655, board: 699, low: 718, floor: 732 };
export const TABLE_EDGE = { l: 92, r: 298, y: 700, back: 683, inset: 6 };
export const TRAY_EDGE = { l: 115, r: 275, y: 691, back: 685.5, inset: 2, dy: -2 };
const stretch = (k, art, dy = 0) => `<g transform="translate(195 ${dy}) scale(${k} 1) translate(-195 0)">${art}</g>`;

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

/** The table's top in perspective, from its front edge back to TABLE_EDGE.back. */
function tableTop(id) {
  const E = TABLE_EDGE, b = E.back, d = E.y - b;
  const quad = `M${E.l} ${E.y} L${E.l + E.inset} ${b} H${E.r - E.inset} L${E.r} ${E.y}Z`;
  // lines running along the top, at a few depths
  const along = (n, c, w, op) => S(Array.from({ length: n }, (_, i) => {
    const y = b + d * (i + 1) / (n + 1), dx = E.inset * (E.y - y) / d;
    return `M${E.l + dx + 3} ${y.toFixed(1)} H${E.r - dx - 3}`;
  }).join(' '), c, w, { op });
  // lines running back, converging a little
  const back = (xs, c, w, op) => S(xs.map((x) => `M${x} ${E.y} L${(195 + (x - 195) * (1 - E.inset / (E.r - 195))).toFixed(1)} ${b}`).join(' '), c, w, { op });
  const shade = (c) => P(`M${E.l + E.inset} ${b} H${E.r - E.inset} L${E.r - E.inset + 1} ${b + 3} H${E.l + E.inset - 1}Z`, c, 0.35);
  switch (id) {
    case 'bamboo':
      return P(quad, '#D4B272') + back(range(104, 290, 12), '#A8864A', 0.8, 0.8) + shade('#8A6A34');
    case 'rosewood':
      return P(quad, '#6E3422') + along(4, '#5A2A1A', 0.7, 0.8) + shade('#3E1A12')
        + S(`M120 ${E.y - 5} q30 -2 60 0 M214 ${E.y - 9} q30 -2 58 0`, '#8A4A30', 0.6, { op: 0.6 });
    case 'lacquer':
      return P(quad, '#B3301F') + S(`M${E.l + 6} ${E.y - 2} L${E.l + E.inset + 4} ${b + 2.5} H${E.r - E.inset - 4} L${E.r - 6} ${E.y - 2}Z`, '#D9A04A', 0.8)
        + P(`M${E.l + 40} ${E.y - 4} H${E.r - 60} L${E.r - 64} ${E.y - 6} H${E.l + 44}Z`, '#E07A60', 0.35) + shade('#5A140C');
    case 'stone':
      return P(`M${E.l} ${E.y} L${E.l + 4} ${b + 3} Q${E.l + 8} ${b} ${E.l + 16} ${b + 0.5} Q160 ${b - 1} 195 ${b} Q240 ${b + 1} ${E.r - 14} ${b} Q${E.r - 6} ${b + 0.5} ${E.r - 4} ${b + 3} L${E.r} ${E.y}Z`, '#A3A1A9')
        + S(`M118 ${E.y - 6} l10 -1 l6 2 M170 ${E.y - 11} l12 1 M224 ${E.y - 5} l9 -2 M262 ${E.y - 10} l8 1`, '#85838C', 0.9, { cap: 'round' }) + shade('#5E5A64');
    case 'root':
      return P(`M${E.l + 2} ${E.y} C${E.l - 2} ${E.y - 8} ${E.l + 6} ${b + 1} ${E.l + 20} ${b + 1} C150 ${b - 2} 180 ${b + 2} 200 ${b} C230 ${b - 2} 260 ${b + 2} ${E.r - 14} ${b + 1} C${E.r - 4} ${b + 2} ${E.r + 2} ${E.y - 8} ${E.r - 2} ${E.y}Z`, '#7E4C2A')
        + S(`M150 ${E.y - 8} c10 -5 34 -5 44 0 c-10 4 -34 4 -44 0z M140 ${E.y - 8} c14 -8 50 -8 64 0 c-14 7 -50 7 -64 0z M128 ${E.y - 8} c20 -11 68 -11 88 0 c-20 10 -68 10 -88 0z`, '#5E3418', 0.6, { op: 0.7 })
        + shade('#4A2A16');
    default: {
      // The starting table (home-screen step 3, web only): warm old wood, darker toward the back, with
      // long wavy grain, a soft lit band where the low sun falls and a shaded back edge.
      const g = `<linearGradient id="tblTop" x1="0" y1="${b}" x2="0" y2="${E.y}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#55301A"/><stop offset="1" stop-color="#7E4A2A"/></linearGradient>`;
      const wave = (y, x0, x1, a) => `M${x0} ${y} C${x0 + (x1 - x0) * 0.3} ${y - a} ${x0 + (x1 - x0) * 0.6} ${y + a} ${x1} ${y}`;
      const grain = [wave(b + 3.2, 104, 200, 0.6), wave(b + 5.5, 150, 290, 0.7), wave(b + 8.4, 98, 236, 0.8), wave(b + 11.6, 180, 294, 0.6), wave(b + 14.4, 95, 170, 0.7), wave(b + 13.5, 232, 296, 0.5)].join(' ');
      return `<defs>${g}</defs>` + P(quad, 'url(#tblTop)') + S(grain, '#3A2012', 0.7, { op: 0.55, cap: 'round' })
        + S('M130 691.5 c4 -1.6 9 -1.6 12 0 c-3 1.4 -8 1.4 -12 0z', '#3A2012', 0.6, { op: 0.6 })
        + P(`M${E.l + 34} ${E.y - 2.6} H${E.r - 62} L${E.r - 70} ${E.y - 8} H${E.l + 46}Z`, '#B07A4E', 0.22)
        + P(`M${E.l + 60} ${E.y - 3.2} H${E.r - 96} L${E.r - 100} ${E.y - 5.4} H${E.l + 66}Z`, '#E0A870', 0.16)
        + shade('#24120A') + S(`M${E.l + 1} ${E.y - 0.5} H${E.r - 1}`, '#B88050', 0.9, { op: 0.8 });
    }
  }
}

/** A table: its top in perspective, then the iOS front (edge, apron, legs) stretched to the web length. */
export function tableShapes(id, night = false) {
  const special = ['bamboo','rosewood','lacquer','stone','root'].includes(id);
  const front = special ? stretch((TABLE_EDGE.r - 195) / 87, tableFront(id, night)) : lowWoodFront();
  const rim = id === 'stone' ? '#fff1cb' : id === 'lacquer' ? '#ffe095' : '#ffc784';
  const bevel = S('M98 684L93 699H297L292 684',rim,1.15,{op:.64,join:'round'})
    + S('M96 701H294','#ffcc89',.55,{op:.6}) + S('M98 702H292','#2e120c',.85,{op:.53});
  const grain = ['stone','bamboo','lacquer'].includes(id) ? '' :
    S('M103 689q19 -2 38 0t59 -.3M179 695q29 -2 54 0t48 -.6M201 687q17 -1 30 0t32 -.3M115 696q12 -1 24 0',rim,.55,{op:.38});
  const ends = ['root','stone'].includes(id) ? '' : [0,1].map(side=>`<g transform="translate(${side?390:0} 0) scale(${side?-1:1} 1)">
    ${R(97,700,7,5,'#8e552b',1)}${R(97,700,7,1.6,rim,.6)}${fill(circ(100.5,703,1),'#edb75d')}
    ${S('M105 699l4 -14h9',rim,.8,{op:.62})}</g>`).join('');
  return tableTop(id) + grain + front + bevel + ends;
}

/** The starting table's front, drawn at the web length (home-screen step 3, after the ChatGPT picture;
 *  web only): a thick lit edge, an apron with a carved fret of small panels and a ruyi cloud in the
 *  middle, curved brackets into the legs, and legs that turn in at the foot. Lit from the left. */
function lowWoodFront() {
  const wood = '#6E3C20', lit = '#B8784A', dark = '#42200F', deep = '#261208';
  let s = '';
  // Legs, with the foot turned in (a horse-hoof foot), lit on the left.
  const leg = (x, dir) => `M${x} 711 H${x + 9 * dir} V729 Q${x + 9 * dir} 733 ${x + 12 * dir} 735 H${x - 1 * dir} Q${x + 1 * dir} 732 ${x} 728Z`;
  s += P(leg(106, 1) + leg(284, -1), wood);
  s += S('M107.2 712 V729 M276.2 712 V729', lit, 1.2, { op: 0.7 }) + S('M114 712 V729 M283 712 V729', dark, 1.2, { op: 0.7 });
  // The apron: a dark band with a row of small carved panels, a cloud in the middle.
  s += R(112, 710, 166, 9, dark);
  for (let x = 121; x < 270; x += 12.4) {
    if (Math.abs(x + 4 - 195) < 18) continue;
    s += R(x, 712.2, 8, 4.6, deep, 0.8) + S(`M${x} 716.8 H${x + 8}`, lit, 0.5, { op: 0.45 });
  }
  // A ruyi cloud carved in the middle: two curls meeting in a point.
  s += P('M181 711 H209 C209 715 205 717.6 201 716.4 C199 718.4 196.5 719 195 719 C193.5 719 191 718.4 189 716.4 C185 717.6 181 715 181 711Z', wood)
    + S('M186 712.6 c0 2 2.6 2.8 4 1.2 M204 712.6 c0 2 -2.6 2.8 -4 1.2 M192.4 715.6 Q195 717.4 197.6 715.6', lit, 0.7, { op: 0.75, cap: 'round' })
    + R(112, 718.2, 166, 1.2, deep, 0, 0.8);
  // Curved brackets between the apron and the legs.
  s += P('M115 719 H124 Q117 720 115 727Z M275 719 H266 Q273 720 275 727Z', wood) + S('M116 720 Q118 723 115.6 725', lit, 0.6, { op: 0.6 });
  // The thick front edge of the top, lit along its upper lip, grain along it.
  s += R(92, 700, 206, 10.6, wood, 2.4)
    + R(93, 700.4, 204, 1.6, lit, 1, 0.9)
    + S('M100 704.6 C140 703.6 170 705.6 210 704.4 C240 703.6 270 705.2 292 704.4 M108 707.4 C150 706.6 190 708.4 230 707.2', dark, 0.6, { op: 0.6, cap: 'round' })
    + R(92, 709.4, 206, 1.2, deep, 0, 0.7);
  return s;
}

/** `night`: the first table has night colours of its own; the others dim like what stands on them. */
function tableFront(id, night = false) {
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

/** The tray's top face, from its front edge back to TRAY_EDGE.back, with the gaps between its slats. */
function trayTop(id) {
  const E = TRAY_EDGE, b = E.back, d = E.y - b;
  const quad = `M${E.l} ${E.y} L${E.l + E.inset} ${b} H${E.r - E.inset} L${E.r} ${E.y}Z`;
  const gaps = (n) => Array.from({ length: n }, (_, i) => {
    const y = b + d * (i + 1) / (n + 1), dx = E.inset * (E.y - y) / d;
    return `M${E.l + dx + 2} ${y.toFixed(2)} H${E.r - dx - 2}`;
  }).join(' ');
  const rim = (c) => S(quad, c, 0.8);
  switch (id) {
    case 'bamboo': return P(quad, '#D8B66E') + S(gaps(3), '#9A7A3C', 0.7) + rim('#B8944E');
    case 'stone': return P(quad, '#3A3A42') + S('M140 689 q8 -2 16 0 t16 0 M226 688.5 q8 -2 16 0 t16 0', '#5E5E68', 0.7, { cap: 'round' }) + rim('#24242A');
    case 'celadon': return P(quad, '#B8D8C2') + S('M140 688 l6 2 l-3 1.5 M196 687.5 l7 1.5 l-2 2 M244 688 l-5 2', '#5E8C74', 0.6, { join: 'round' }) + rim('#8FB79C');
    case 'goldLacquer': return P(quad, '#2A1C16') + S(`M${E.l + 4} ${E.y - 1} L${E.l + E.inset + 3} ${b + 1} H${E.r - E.inset - 3} L${E.r - 4} ${E.y - 1}Z`, '#F2C94C', 0.6) + rim('#C99A2E');
    default: return P(quad, '#7A5636') + S(gaps(3), '#3E2816', 0.9) + rim('#5E3E24');
  }
}

/** A tray: its top face, then the iOS front stretched and set back on the table. */
export function trayShapes(id) {
  const trim = id === 'celadon' ? '#eaffde' : id === 'stone' ? '#cdcad4' : '#ffda80';
  return R(114,692,162,7,'#261315',3,.52) + trayTop(id)
    + stretch((TRAY_EDGE.r - 195) / 69, trayFront(id), TRAY_EDGE.dy)
    + S('M116 691H274M120 693v2h10m130 0h10v-2',trim,.82,{op:.78})
    + S('M118 697H272','#220f0c',.8,{op:.63})
    + P('M195 692l5 2 -5 2 -5 -2Z',trim,.88);
}

function trayFront(id) {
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
  const [vb, h, shapes] = kind === 'tray' ? ['111 683 168 17', 17 / 168, trayShapes(id)]
    : kind === 'shelf' ? ['294 646 60 90', 90 / 60, shelfShapes(id)]
      : ['86 681 218 56', 56 / 218, tableShapes(id)];
  return `<svg viewBox="${vb}" width="${width}" height="${Math.round(width * h * 10) / 10}" aria-hidden="true" style="display:block;overflow:visible">${shapes}</svg>`;
}
