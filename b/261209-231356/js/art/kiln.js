// A teapot of the player's own (js/core/kiln.js), built from parts (kilnparts.js) in its clay, with what was
// done to it on the bench: carving (a pale groove with a shadowed edge), slip in light relief, gold with a
// glint once fired, and stamps pressed into the clay (dark in the hollow, lit on the lower edge). The seal is
// pressed into the base and shows only when the pot is turned over (`baseSVG`). Unfired it's raw clay, pale
// and matte; fired, the clay is darker and may carry the kiln's own surprise.
import { partsPotShapes, CLAY } from './kilnparts.js';
import { SLIPS, ENAMELS } from '../core/kiln.js';

const n1 = (v) => Math.round(v * 10) / 10;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (p) => '#' + p.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const pa = rgb(a), pb = rgb(b); return toHex(pa.map((v, i) => v + (pb[i] - v) * t)); };
const shade = (h, f) => toHex(rgb(h).map((v) => v * f));
let uid = 0;

/** A stroke's points as a smooth line (midpoint quadratics), in the pot's 80×64 box. */
export function strokePath(p) {
  if (p.length < 4) return p.length === 2 ? `M${p[0]} ${p[1]} l0.01 0` : '';
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) d += ` Q${p[i]} ${p[i + 1]} ${n1((p[i] + p[i + 2]) / 2)} ${n1((p[i + 1] + p[i + 3]) / 2)}`;
  return d + ` L${p[p.length - 2]} ${p[p.length - 1]}`;
}

const BRUSH_FONT = 'Ma Shan Zheng, LXGW WenKai TC, Kaiti SC, serif';
/** The stamps, each about 12 across, centred on 0 0, in one colour (they're pressed, not painted). */
const STAMP = {
  cloud: (c) => `<path d="M-6.4 2.4 c0.4-3.2 3.8-3.8 5.2-1.6 c0.8-2.8 5-2.6 5.2 0.4 c2.6-0.2 3 3.2 0.6 3.8 h-10.2 c-1.8-0.4-1.8-2.6-0.8-2.6z M-3.4 -3.4 c1.6-2.4 5-1.6 4.8 0.8" fill="${c}"/>`,
  crane: (c) => `<path d="M-6.8 -1 C-3 -5.4 0 -5 1 -1.2 C2 -5.4 5.2 -6.4 7.2 -4.2 C4.8 -3.6 3.2 -1 1.8 1.4 L-0.6 1.6 C-2.4 -0.6 -4.6 -1.2 -6.8 -1Z" fill="${c}"/><path d="M1.6 1.2 C3.4 1.6 4.4 2.8 6.6 2.4 M-0.4 1.6 l-2.6 3.8 M0.4 1.6 l-1.6 4.2" fill="none" stroke="${c}" stroke-width="0.8" stroke-linecap="round"/><circle cx="6.8" cy="2.3" r="0.9" fill="${c}"/>`,
  bamboo: (c) => `<path d="M-1 6.4 V-6.6" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/><path d="M-0.4 -2.2 C2 -4.2 4.8 -4.4 6.2 -3.8 C4.6 -2 2 -1.6 -0.4 -2.2Z M-0.4 0.6 C2.4 -0.4 4.6 0.6 5.6 1.8 C3.8 2.4 1.4 2 -0.4 0.6Z M-1.6 -4.6 C-3.8 -6.2 -5.8 -6.2 -6.6 -5.2 C-5.2 -4 -3 -3.8 -1.6 -4.6Z" fill="${c}"/>`,
  plum: (c) => {
    let g = '';
    for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180; g += `<circle cx="${n1(Math.cos(a) * 3)}" cy="${n1(Math.sin(a) * 3)}" r="2.4" fill="${c}"/>`; }
    return g;
  },
  tea: (c) => `<text y="4.8" font-size="14" text-anchor="middle" font-family="${BRUSH_FONT}" fill="${c}">茶</text>`,
  zen: (c) => `<text y="4.8" font-size="14" text-anchor="middle" font-family="${BRUSH_FONT}" fill="${c}">禅</text>`,
};
export const stampShapes = (k, c) => (STAMP[k] || STAMP.cloud)(c);
/** A stamp pressed into clay of colour `clay`: lit on its lower right edge, dark in the hollow. */
export const pressed = (k, clay) => `<g transform="translate(0.45 0.5)" opacity="0.7">${stampShapes(k, mix(clay, '#ffffff', 0.35))}</g>${stampShapes(k, shade(clay, 0.6))}`;

/** One mark of the bench: carving, slip or gold, as it looks raw or fired, on clay of colour `clay`. */
export function markShapes(m, clay, raw) {
  const d = strokePath(m.p), w = m.w || 1.6;
  if (!d) return '';
  const line = (col, width, o = 1, t = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n1(width)}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}${t ? ` transform="${t}"` : ''}/>`;
  if (m.t === 'carve') return line(shade(clay, 0.45), w, 0.7, 'translate(-0.3 -0.3)') + line(mix(clay, '#ffffff', raw ? 0.22 : 0.34), w * 0.8);
  if (m.t === 'gold') return line('#7A5418', w, 0.4, 'translate(0.3 0.35)') + line(raw ? '#C9A060' : '#D9A441', w)
    + (raw ? '' : line('#FFF0B8', w * 0.3, 0.75, 'translate(-0.25 -0.25)'));
  if (m.t === 'enamel') {
    // Enamel is chalky before firing and comes out bright and glassy, a little raised, with a dark edge.
    const e = ENAMELS[m.c] || ENAMELS.blue;
    if (raw) return line(mix(e, '#ECE6DE', 0.5), w, 0.9);
    return line(shade(e, 0.55), w + 0.5, 0.6, 'translate(0.25 0.35)') + line(e, w) + line('#ffffff', w * 0.3, 0.55, 'translate(-0.3 -0.3)');
  }
  const c = SLIPS[m.c] || SLIPS.cream;
  return line('#000', w, 0.25, 'translate(0.35 0.45)') + line(raw ? mix(c, '#E8DCC8', 0.25) : c, w) + line('#fff', w * 0.32, raw ? 0.15 : 0.35, 'translate(-0.3 -0.3)');
}

/** Everything done on the bench, in the box's units. */
export function paintShapes(pot, { raw = false } = {}) {
  const clay = (CLAY[pot.clay] || CLAY.zhuni)[raw ? 'raw' : 'fired'];
  let g = '';
  for (const m of pot.marks || []) g += markShapes(m, clay, raw);
  for (const m of pot.stamps || []) g += `<g transform="translate(${m.x} ${m.y}) scale(${m.s || 1})">${pressed(m.k, clay)}</g>`;
  return g;
}

/** A pot of one's own, in the 80×64 box (no <svg>). */
export function kilnPotShapes(pot, { raw = false, lid = true } = {}) {
  return partsPotShapes({ ...pot.parts, clay: pot.clay }, { raw, lid, paint: paintShapes(pot, { raw }), surprise: pot.surprise, seed: pot.seed });
}

export const kilnPotSVG = (pot, size = 80, opts = {}) =>
  `<svg viewBox="0 0 80 64" width="${size}" height="${Math.round(size * 64 / 80)}" aria-hidden="true">${kilnPotShapes(pot, opts)}</svg>`;

/** The seal's outline: square, round or a gourd (two circles), centred on 0 0, about 16 across. */
function sealOutline(shape) {
  if (shape === 'round') return 'M0 -8 A8 8 0 1 1 0 8 A8 8 0 1 1 0 -8Z M0 -6.4 A6.4 6.4 0 1 0 0 6.4 A6.4 6.4 0 1 0 0 -6.4Z';
  if (shape === 'gourd') return 'M0 -9.6 C3 -9.6 4.4 -7 3.4 -4.6 C7 -3.6 8 0.4 7 3.4 C5.8 7.4 2.6 9 0 9 C-2.6 9 -5.8 7.4 -7 3.4 C-8 0.4 -7 -3.6 -3.4 -4.6 C-4.4 -7 -3 -9.6 0 -9.6Z M0 -8 C-1.8 -8 -2.6 -6.2 -1.6 -4.2 C-5.4 -3.2 -6.2 0.4 -5.4 2.8 C-4.4 6 -2 7.4 0 7.4 C2 7.4 4.4 6 5.4 2.8 C6.2 0.4 5.4 -3.2 1.6 -4.2 C2.6 -6.2 1.8 -8 0 -8Z';
  return 'M-7.6 -7.6 H7.6 V7.6 H-7.6Z M-6 -6 V6 H6 V-6Z';
}
/** The seal, pressed into clay of colour `clay`. */
export function sealShapes(seal, clay) {
  const ch = seal?.ch || '';
  const big = ch.length > 1 ? 7 : 10.5;
  const one = (c) => `<path d="${sealOutline(seal?.shape)}" fill="${c}" fill-rule="evenodd"/>`
    + (ch ? `<text y="${n1(big * 0.36)}" font-size="${big}" text-anchor="middle" font-family="${BRUSH_FONT}, system-ui" font-weight="600" fill="${c}">${ch}</text>` : '');
  return `<g transform="translate(0.5 0.55)" opacity="0.65">${one(mix(clay, '#ffffff', 0.32))}</g>${one(shade(clay, 0.48))}`;
}

/** The pot turned over: its base seen from below, the foot ring or bead feet, and the seal in the middle. */
export function baseShapes(pot, { raw = false, sealed = true } = {}) {
  const clay = (CLAY[pot.clay] || CLAY.zhuni)[raw ? 'raw' : 'fired'];
  const id = `kb${++uid}`;
  const hi = mix(clay, '#ffffff', 0.3), lo = shade(clay, 0.62), deep = shade(clay, 0.45);
  let g = `<defs><radialGradient id="${id}" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stop-color="${hi}"/><stop offset="0.5" stop-color="${clay}"/><stop offset="1" stop-color="${lo}"/></radialGradient></defs>`;
  g += `<ellipse cx="40" cy="36" rx="34" ry="24" fill="${deep}"/><ellipse cx="40" cy="33" rx="33" ry="23" fill="url(#${id})"/>`;
  const feet = pot.parts?.feet;
  if (feet === 'ring') g += `<ellipse cx="40" cy="33" rx="25" ry="17.5" fill="none" stroke="${lo}" stroke-width="3"/><ellipse cx="40" cy="32.4" rx="25" ry="17.5" fill="none" stroke="${hi}" stroke-width="1" opacity="0.6"/>`;
  if (feet === 'beads') for (const a of [-90, 30, 150]) { const r = a * Math.PI / 180; g += `<circle cx="${n1(40 + Math.cos(r) * 24)}" cy="${n1(33 + Math.sin(r) * 16)}" r="3.4" fill="${lo}"/><circle cx="${n1(39.2 + Math.cos(r) * 24)}" cy="${n1(32.2 + Math.sin(r) * 16)}" r="1.4" fill="${hi}" opacity="0.6"/>`; }
  let sand = '';
  for (let i = 0; i < 70; i++) { const a = (i * 137.5) * Math.PI / 180, r = Math.sqrt(i / 70) * 28; sand += `M${n1(40 + Math.cos(a) * r)} ${n1(33 + Math.sin(a) * r * 0.68)}h0.4`; }
  g += `<path d="${sand}" stroke="${deep}" stroke-width="0.5" opacity="0.3"/>`;
  if (sealed) g += `<g transform="translate(40 33) scale(1.15)">${sealShapes(pot.seal, clay)}</g>`;
  return g;
}
export const baseSVG = (pot, size = 80, opts = {}) =>
  `<svg viewBox="0 0 80 64" width="${size}" height="${Math.round(size * 64 / 80)}" aria-hidden="true">${baseShapes(pot, opts)}</svg>`;
