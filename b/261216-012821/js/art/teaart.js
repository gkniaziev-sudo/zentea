// Yixing teapots and tea packages, redrawn from the iOS code (ZenBun/Tea/TeaArt.swift, read only):
// TeapotArt (80×64, after Dima's notes: round Pan Hu, button-knob Fang Gu, muted Bamboo, a clay Lotus
// bud, one Ru tone) and JarArt (40×50, Nov 2026: tins with a gold seam for green and white teas,
// round-bellied jars for oolongs, tall jars for black teas, pu'er cakes in printed cotton paper, one
// gold-lined cartouche label, and a small mark of its own on each tea). Hand-written: keep it in step
// with TeaArt.swift by hand. Everything is an SVG string.

import { teapotShapes } from './teapots.js';

const BRUSH = "'Ma Shan Zheng', 'LXGW WenKai TC', 'Kaiti SC', STKaiti, serif";

const num = (v) => +(+v).toFixed(2);
const op = (o) => (o == null || o === 1 ? '' : ` opacity="${o}"`);
const P = (d, fill, o) => `<path d="${d}" fill="${fill}"${op(o)}/>`;
const S = (d, stroke, w, { cap, join, o, dash } = {}) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}"${cap ? ` stroke-linecap="${cap}"` : ''}${join ? ` stroke-linejoin="${join}"` : ''}${dash ? ` stroke-dasharray="${dash}"` : ''}${op(o)}/>`;
const R = (x, y, w, h, rx, fill, o) => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"${rx ? ` rx="${rx}"` : ''} fill="${fill}"${op(o)}/>`;
const RS = (x, y, w, h, rx, stroke, sw, o) => `<rect x="${num(x)}" y="${num(y)}" width="${num(w)}" height="${num(h)}"${rx ? ` rx="${rx}"` : ''} fill="none" stroke="${stroke}" stroke-width="${sw}"${op(o)}/>`;
const E = (cx, cy, rx, ry, fill, o, rot) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''} fill="${fill}"${op(o)}/>`;
const ES = (cx, cy, rx, ry, stroke, w) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${stroke}" stroke-width="${w}"/>`;
const C = (cx, cy, r, fill, o) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${op(o)}/>`;
const CS = (cx, cy, r, stroke, w, o) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${stroke}" stroke-width="${w}"${op(o)}/>`;
/** Swift's brushText: x is the centre, y the baseline. */
const T = (glyph, x, y, size, fill) =>
  `<text x="${x}" y="${num(y)}" text-anchor="middle" font-size="${size}" font-family="${BRUSH}" fill="${fill}">${glyph}</text>`;

/** `hex` scaled by `f`, like the design's shade(). */
function shade(hex, f) {
  const v = parseInt(hex.slice(1), 16);
  const c = (s) => Math.max(0, Math.min(255, Math.round(((v >> s) & 255) * f)));
  return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1);
}
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (p) => '#' + p.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const mixHex = (a, b, t) => { const pa = rgb(a), pb = rgb(b); return hex(pa.map((v, i) => v + (pb[i] - v) * t)); };

// ------------------------------------------------------------------ teapots

const INK = '#2B2420';

/** A teapot in its 80×64 box (js/art/teapots.js). `lid: false` leaves it open, for brewing. */
export function teapotSVG(shape, clay, size = 80, { lid = true } = {}) {
  return `<svg viewBox="0 0 80 64" width="${size}" height="${Math.round(size * 64 / 80)}" aria-hidden="true">${teapotShapes(shape, clay, { lid })}</svg>`;
}
export { TEAPOT_OPENING, TEAPOT_GLINT, teapotLidShapes } from './teapots.js';

// ------------------------------------------------------------------ tea packages

const GOLD = '#E2B04A', CREAM = '#F3EEE4', PAPER = '#EFE7D2';
export const JAR_BOTTOM = { tall: 47, round: 48.5, tin: 47, cake: 46 };

/** The label: a cartouche with notched corners and a fine gold line inside, the character in it. */
function label(x, y, w, h, glyph, ink, size) {
  const r = 1.8;
  const d = `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 0 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 0 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 0 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 0 ${x + r} ${y}Z`;
  return P(d, '#fff0cc') + S(d, '#69361d', .55, {o:.5})
    + R(x+w-4,y+h-4,2.4,2.6,.24,'#b53820') + S(`M${x+w-3.5} ${y+h-3}h1.3v.8`,'#fff0c1',.33)
    + RS(x + 1.3, y + 1.3, w - 2.6, h - 2.6, 0.8, GOLD, 0.45, 0.9) + T(glyph, x + w / 2, y + h * 0.78, size, ink);
}

/** A five-pointed jasmine star of radius r. */
function star(cx, cy, r) {
  let d = '';
  for (let k = 0; k < 10; k++) {
    const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 === 0 ? r : r * 0.42;
    d += (k === 0 ? 'M' : 'L') + `${num(cx + Math.cos(a) * rr)} ${num(cy + Math.sin(a) * rr)}`;
  }
  return d + 'Z';
}

function tinMotif(mark, c) {
  switch (mark) {
    case 'westLake': return S('M12 41 q8 -5 16 0', c, 0.9) + P('M27.5 40 v-3.4 l1.2 -1 l1.2 1 v3.4z M27 36.8 h3.4 M27.3 38.4 h2.8', c) + S('M9.5 42.2 h21', c, 0.6, { o: 0.8 });
    case 'peony': return P('M20 41 m-3 0 q3 -5 6 0 q-3 2 -6 0z M15 41 q2 -3 5 -1 M25 41 q-2 -3 -5 -1', c) + S('M20 41 v2.6', c, 0.6);
    case 'jasmine': return [[12.5, 40], [20, 41], [27.5, 40], [16, 15.6], [24, 15.6]].map(([x, y]) => P(star(x, y, 1.6), c)).join('');
    case 'ginseng': return S('M14 39 q3 -2 6 0 q2 2 5 0 M20 39 q-1 3 -3 4 M20 39 q1 3 3 4 M25 39 q2 1 2 3', GOLD, 0.8, { cap: 'round' });
    case 'needles': return P('M13 42 l1 -4 l1 4z M19.5 42.4 l1 -4.6 l1 4.6z M26 42 l1 -4 l1 4z', '#F4F2EC', 0.9);
    case 'spiral': return S('M20 40.5 m-0.6 0 a0.6 0.6 0 1 1 1.2 0 a1.6 1.6 0 1 1 -3 0 a2.6 2.6 0 1 1 5.2 0', c, 0.7) + S('M10 43 q2 -1.2 4 0 t4 0 t4 0 t4 0 t4 0', c, 0.6);
    case 'mountainPine': return P('M10.5 43 L14 37 L16 39.5 L18.5 35.8 L22.5 43Z', c) + S('M24.5 43 v-4 M22.6 40 h3.8 M23 38.6 h3 M23.4 37.3 h2.2', c, 0.8, { cap: 'round' });
    case 'goldEyebrows': return S('M11 40 q2 -2 4 0 M17 42 q2 -2 4 0 M23 40 q2 -2 4 0 M14 15.6 q2 -1.6 4 0 M22 15.6 q2 -1.6 4 0', GOLD, 0.9, { cap: 'round' })
      + S('M14 42.6 q2 -2 4 0 M20 39.4 q2 -2 4 0 M26 42.6 q2 -1.6 3 0', INK, 0.8, { cap: 'round' });
    default: return P('M11 41 q3 -5 7 -3 q-3 4 -7 3z M22 42 q3 -5 7 -3 q-3 4 -7 3z', c);
  }
}

function tin(s, glyph) {
  const motif = mixHex(s.body, s.ink, 0.22);
  return R(7.5, 12, 25, 35, 2, s.body) + R(27, 12, 5.5, 35, 2, s.ink, 0.1) + tinMotif(s.mark, motif)
    + R(7.5, 43.6, 25, 3.4, 1.2, s.lid) + R(6.4, 5.4, 27.2, 7.8, 2, s.lid) + R(7.6, 5.4, 24.8, 1.5, 0.75, '#fff', 0.32)
    + R(6.9, 12.4, 26.2, 1.1, 0, GOLD) + label(11, 18, 18, 19, glyph, s.ink, 12)
    + S('M10 15 V41', '#fff', 1.6, { cap: 'round', o: 0.3 });
}

function roundMark(mark) {
  switch (mark) {
    case 'redSeal': return R(18.3, 12, 3.4, 9.6, 0.4, '#C8452E') + R(18.3, 12, 3.4, 1.2, 0, '#E8826A', 0.6);
    case 'clothTie': return P('M11 18.4 Q20 3.6 29 18.4 L30.6 21.6 Q20 19.4 9.4 21.6 Z', '#3C4E7E') + P('M14 12 Q20 7 26 12 Q20 9.6 14 12Z', '#fff', 0.18)
      + S('M10 19.6 Q20 17.6 30 19.6', '#C8452E', 0.9) + S('M29.6 19.8 q1.4 2 0.4 4 M29.6 19.8 q2.4 1 2.6 3', '#C8452E', 0.7, { cap: 'round' });
    case 'bambooTag': return S('M26.4 19.6 Q30.6 21 31.4 25', '#8A6A3A', 0.6) + R(29.6, 24.8, 4, 7.4, 0.8, '#D8B870') + S('M30.4 27 h2.4 M30.4 29 h2.4', '#9A7A3A', 0.5);
    case 'leafBalls': return P('M8.4 40 a1.5 1.5 0 1 0 3 0 a1.5 1.5 0 1 0 -3 0Z M30 40.6 a1.4 1.4 0 1 0 2.8 0 a1.4 1.4 0 1 0 -2.8 0Z M29.4 37 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0Z', '#4E7A4E', 0.7);
    case 'cicada': return E(27.6, 26.6, 2.2, 1.1, '#5E9C5A', 1, -25) + E(27.2, 25.6, 1.8, 0.7, '#BFE0B0', 0.8, -40);
    default: return '';
  }
}

function round(s, glyph) {
  const belly = 'M10 46.6 C3.6 41 3.2 27.4 9.6 22.2 C11.6 20.8 13 20.1 14 19.7 H26 C27 20.1 28.4 20.8 30.4 22.2 C36.8 27.4 36.4 41 30 46.6 Z';
  let g = R(10.5, 45.8, 19, 2.7, 1, s.lid) + P(belly, s.body)
    + P('M24 20.2 C31 22 36 30 33.4 43.6 C32 45.6 30.6 46.4 29.4 46.6 C33.6 38 31.4 26 24 20.2Z', '#000', 0.12)
    + R(13, 16.4, 14, 3.8, 1.2, s.lid);
  if (s.mark === 'redSeal') g += R(11.6, 12.4, 16.8, 4.6, 1.5, s.lid) + R(12.6, 12.4, 14.8, 1.2, 0.6, '#fff', 0.25);
  else g += P('M12.4 17.2 Q20 6.4 27.6 17.2 Z', s.lid) + C(20, 9.6, 2.4, s.lid) + C(19.2, 8.9, 0.8, '#fff', 0.3);
  return g + roundMark(s.mark) + label(12, 25.5, 16, 16.5, glyph, s.ink, 11)
    + S('M8.6 31 C8.6 27 10 24.6 12.4 23', '#fff', 1.6, { cap: 'round', o: 0.26 });
}

function tallMark(mark) {
  switch (mark) {
    case 'goldBand': return R(8, 17, 24, 1.8, 0, GOLD) + P('M11 18.9 l1 1.6 l1 -1.6z M19 18.9 l1 1.6 l1 -1.6z M27 18.9 l1 1.6 l1 -1.6z', GOLD);
    case 'smoked': return E(20, 15.6, 11, 3.6, '#000', 0.22) + P('M18 46 v-2 h-2.6 l4.6 -4 l4.6 4 h-2.6 v2z', '#1E1612', 0.5);
    case 'orchid': return S('M12 44.6 q4 -3 8 -1', '#6E8A50', 0.6) + P('M20.6 43.2 l1.4 -1.4 l1.4 1.4 l-1.4 1.2z', '#C8A8E0');
    default: return '';
  }
}

function tall(s, glyph) {
  const ink = s.ink === s.body ? s.lid : s.ink;
  return P('M8 20.4 C8 15.4 11 13.8 14 13.2 H26 C29 13.8 32 15.4 32 20.4 V44.6 Q32 47 29.6 47 H10.4 Q8 47 8 44.6 Z', s.body)
    + P('M26 13.4 C29 14 32 15.6 32 20.4 V44.6 Q32 47 29.6 47 H27.4 Q29.4 46 29.4 43 V20 C29.4 16 28 14.4 26 13.4Z', '#000', 0.14)
    + R(13, 9.4, 14, 4.6, 1, s.lid) + R(11.4, 4.6, 17.2, 6, 2, s.lid) + R(17.4, 2.6, 5.2, 2.6, 1, s.lid)
    + R(12.4, 4.6, 15.2, 1.3, 0.65, '#fff', 0.25) + tallMark(s.mark) + label(11, 22, 18, 19, glyph, ink, 12)
    + S('M10.4 20 V43', '#fff', 1.6, { cap: 'round', o: 0.22 });
}

function cake(s, glyph) {
  let g = '';
  if (s.mark === 'bambooLeaf') {
    g += P('M1 44 Q20 36 39 44 Q20 50 1 44Z', '#C9A86A') + S('M3 44 Q20 39 37 44 M5 45.4 Q20 42 35 45.4', '#9A7A44', 0.4) + R(2, 40.6, 36, 1.2, 0.6, '#B89A58');
  }
  g += C(20, 27, 19, PAPER) + C(20, 27, 17.2, s.body, 0.42)
    + S('M8 24 q3 -1.6 5 0.6 M27 36 q3 1 5 -1.4 M26 14 q2.6 1.6 4.6 0 M10 33 q2 1.4 4 0 M22 41 q2 -1 4 0 M14 13.6 q2 -1 3.6 0.4', s.lid, 1, { cap: 'round', o: 0.5 });
  const [r, gr] = rgb(s.ink);
  if (gr > r) g += S('M9 29 l2.2 -0.8 M30 20 l1.8 1 M12 17.6 l1.4 1.6 M31 31 l1 2 M15.6 39.6 l2.2 0.4', '#fff', 0.9, { cap: 'round', o: 0.6 });
  return g + C(20, 27, 17.2, PAPER, 0.35) + CS(20, 27, 18.1, PAPER, 1.8)
    + S('M2.6 22 l2.4 0.8 M3.4 33.4 l2.4 -0.6 M10.8 44 l1.4 -2 M29 44.2 l-1.4 -2 M37 33.8 l-2.4 -0.8 M37.4 21.6 l-2.4 0.8 M28.6 9.6 l-1.4 2 M11.4 9.6 l1.4 2', '#D8CDB2', 0.6)
    + CS(20, 27, 14.6, s.ink, 1) + CS(20, 27, 13.4, s.ink, 0.45, 0.8)
    + R(13.4, 20.4, 13.2, 13.4, 1, PAPER) + RS(13.4, 20.4, 13.2, 13.4, 1, s.ink, 0.8) + T(glyph, 20, 31.4, 10.5, s.ink);
}

/**
 * A tea's package in its 40×50 box. `aged` (0…1) is a raw pu’er cake over the weeks: only the leaf
 * showing through the paper darkens, a third of the way towards deep brown (JarStyle.aged).
 */
export function jarSVG(tea, { size = 40, aged = 0 } = {}) {
  let s = tea.jar;
  if (aged > 0) {
    const t = 0.35 * Math.min(1, aged);
    s = { ...s, body: mixHex(s.body, '#2E1E14', t), lid: mixHex(s.lid, '#2E1E14', t) };
  }
  const edges = {
    tin: 'M8 7H31M8 11H32M9 45H31M29 16V41',
    round: 'M14 18H26M11 45Q20 48 29 45M28 23Q35 29 32 39',
    tall: 'M13 6H27M14 12H26M11 45H29M29 19V41',
    cake: 'M6 22Q9 12 20 11M32 36Q29 41 21 43'
  };
  const art = { tin, round, tall, cake }[s.shape](s, tea.glyph)
    + S(edges[s.shape], '#ffdda0', .72, {cap:'round',o:.75})
    + S({tin:'M8 14H32M8 46H31',round:'M14 20Q20 21 26 20',tall:'M13 13H27M11 46H29',cake:'M6 32Q8 38 13 40'}[s.shape],'#39181b',1.25,{o:.34});
  return `<svg viewBox="0 0 40 50" width="${size}" height="${Math.round(size * 50 / 40)}" aria-hidden="true">${art}</svg>`;
}
