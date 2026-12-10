// A teapot of the player's own (js/core/kiln.js), drawn by js/art/craftpot.js: a body the finger pulled, its
// parts and colours, and what was painted on it, in the body's own units: brush strokes in any colour (glossy,
// a thin highlight along each), carving (a pale groove with a shadowed edge), and stamps, in the brush's colour
// or pressed into the clay (dark in the hollow, lit on the lower edge). The seal is pressed into the base and
// shows only when the pot is turned over (`baseSVG`). Raw it's pale bare clay; fired, the clay is darker.
import { craftPot, CLAYS as CLAY, COLOURS, rawGlaze } from './craftpot.js';
import { BRUSH_STAMPS } from './stamps.js';

const n1 = (v) => Math.round(v * 10) / 10;
const n2 = (v) => Math.round(v * 100) / 100;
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
  // after the ChatGPT sheet (Dec 10, 2026): one-colour silhouettes, their holes cut with evenodd
  koi: (c) => `<path fill-rule="evenodd" d="M6.4 0 C4.6 -3.8 -1 -4 -3.6 -0.9 L-6.8 -3.6 L-5.7 0 L-6.8 3.6 L-3.6 0.9 C-1 4 4.6 3.8 6.4 0Z M3.9 -0.9 a0.7 0.7 0 1 0 0.01 0Z M-1.6 -0.6 C0 -1.6 1.4 -1.6 2.4 -0.4 C1 -0.8 -0.2 -0.4 -1.6 -0.6Z" fill="${c}"/><path d="M0.4 -2.9 L-1.6 -5.4 L2.2 -3.4Z M0.4 2.9 L-1 4.8 L2 3.2Z" fill="${c}"/>`,
  wave: (c) => `<path fill-rule="evenodd" d="M-7 5.6 C-7.6 0 -3.6 -5.8 2 -5.8 C5.4 -5.8 7.4 -3.6 6.8 -1.2 C5.8 -3 3.4 -3 2.6 -1.4 C4.2 -1.6 5.2 -0.2 4.6 1.2 C2.2 0.2 -0.6 2.2 -0.8 5.6Z M-4.4 3.8 C-4.4 0.6 -2 -2.6 1 -3.4 C-1.6 -1.8 -3 1 -2.8 3.8Z" fill="${c}"/><circle cx="6.4" cy="2.2" r="0.8" fill="${c}"/><circle cx="5.2" cy="4" r="0.6" fill="${c}"/>`,
  mountain: (c) => `<path fill-rule="evenodd" d="M-7.4 4.6 L-2.2 -4.2 C-1.2 -5.4 1.2 -5.4 2.2 -4.2 L7.4 4.6Z M-2.2 -4.2 L-3.6 -1.6 L-2 -2.2 L-0.7 -0.9 L0.6 -2.2 L1.9 -1 L3.4 -1.8 L2.2 -4.2 C1.2 -5.4 -1.2 -5.4 -2.2 -4.2Z" fill="${c}"/><path d="M-6.4 6.2 H-1.6 M1 6.2 H6" stroke="${c}" stroke-width="0.9" stroke-linecap="round"/>`,
  moon: (c) => `<path d="M0.6 -5.6 A5.6 5.6 0 1 0 4.6 3.6 A4.4 4.4 0 1 1 0.6 -5.6Z M4.6 -6.2 L5.2 -4.2 L7.2 -3.6 L5.2 -3 L4.6 -1 L4 -3 L2 -3.6 L4 -4.2Z" fill="${c}"/>`,
  leaf: (c) => `<path fill-rule="evenodd" d="M-4.6 5.6 C-5 -0.6 0 -5.4 6.4 -6.4 C5.6 0 1.2 4.6 -4.6 5.6Z M-3.6 4.4 C-1.4 1.2 1.4 -1.8 4.6 -4.6 C1.6 -2.8 -1.4 0.4 -3.6 4.4Z" fill="${c}"/><path d="M-4.8 5.4 C-7.2 1.8 -6.6 -2.6 -3.4 -5.2 C-2.8 -1.4 -3 2 -4.8 5.4Z" fill="${c}"/>`,
  lotus: (c) => `<path d="M0 -6.4 C2.2 -3.4 2.2 1 0 3.4 C-2.2 1 -2.2 -3.4 0 -6.4Z M-0.9 3.6 C-4.8 2.6 -6.2 -1.4 -5.8 -3.8 C-3.2 -3 -1.2 -0.4 -0.9 3.6Z M0.9 3.6 C4.8 2.6 6.2 -1.4 5.8 -3.8 C3.2 -3 1.2 -0.4 0.9 3.6Z M-0.6 4 C-4.2 4.6 -7.2 3 -7.6 0.8 C-4.8 0.4 -2 1.8 -0.6 4Z M0.6 4 C4.2 4.6 7.2 3 7.6 0.8 C4.8 0.4 2 1.8 0.6 4Z M-3 4.8 H3 L2.2 6.2 H-2.2Z" fill="${c}"/>`,
  cat: (c) => `<path fill-rule="evenodd" d="M-6 5.4 C-7.2 0.6 -6.6 -2.6 -5.6 -3.8 L-5.2 -7 L-2 -4.6 C-0.7 -5 0.7 -5 2 -4.6 L5.2 -7 L5.6 -3.8 C6.6 -2.6 7.2 0.6 6 5.4 C3 6.8 -3 6.8 -6 5.4Z M-4 0.2 Q-2.7 -1.2 -1.4 0.2 Q-2.7 -0.5 -4 0.2Z M1.4 0.2 Q2.7 -1.2 4 0.2 Q2.7 -0.5 1.4 0.2Z M-0.7 1.6 H0.7 L0 2.4Z M-1.8 3.2 Q-0.9 4.2 0 3.2 Q0.9 4.2 1.8 3.2 Q0.9 3.8 0 3 Q-0.9 3.8 -1.8 3.2Z" fill="${c}"/>`,
  bun: (c) => `<path fill-rule="evenodd" d="M-6.6 5 C-7.6 -1 -3.8 -5.2 0 -5.6 C3.8 -5.2 7.6 -1 6.6 5 C3.2 6.4 -3.2 6.4 -6.6 5Z M0 -5 L-1.8 -2.4 L0 -3.4 L1.8 -2.4Z M-2.4 0.6 a0.8 0.8 0 1 0 0.01 0Z M2.4 0.6 a0.8 0.8 0 1 0 0.01 0Z M-1.2 2.4 Q0 3.6 1.2 2.4 Q0 3 -1.2 2.4Z" fill="${c}"/>`,
  // painted with a brush since Dec 10, 2026 (js/art/stamps.js); the silhouettes above stay for reference
  ...BRUSH_STAMPS,
  tea: (c) => `<text y="4.8" font-size="14" text-anchor="middle" font-family="${BRUSH_FONT}" fill="${c}">茶</text>`,
  zen: (c) => `<text y="4.8" font-size="14" text-anchor="middle" font-family="${BRUSH_FONT}" fill="${c}">禅</text>`,
};
export const stampShapes = (k, c) => (STAMP[k] || STAMP.cloud)(c);
/** A stamp pressed into clay of colour `clay`: lit on its lower right edge, dark in the hollow. */
export const pressed = (k, clay) => `<g transform="translate(0.45 0.5)" opacity="0.7">${stampShapes(k, mix(clay, '#ffffff', 0.35))}</g>${stampShapes(k, shade(clay, 0.6))}`;

const bodyColour = (pot, raw) => (pot.colours?.body ? (raw ? rawGlaze(pot.colours.body) : COLOURS[pot.colours.body]) : (CLAY[pot.clay] || CLAY.zhuni)[raw ? 'raw' : 'fired']);

/** One stroke on the body: a brush in its colour, or carving into whatever the body is. */
export function markShapes(m, base, raw = false) {
  const d = strokePath(m.p), w = m.w || 2.6;
  if (!d) return '';
  const line = (col, width, o = 1, t = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n1(width)}" stroke-linecap="round" stroke-linejoin="round"${o < 1 ? ` opacity="${o}"` : ''}${t ? ` transform="${t}"` : ''}/>`;
  if (m.t === 'carve') return line(shade(base, 0.5), w, 0.75, 'translate(-0.4 -0.4)') + line(mix(base, '#ffffff', 0.32), w * 0.8);
  if (raw && m.t !== 'carve') {
    // raw glaze on the bench: soft and matte; the kiln brings out the colour and the shine
    const c = rawGlaze(m.c in COLOURS ? m.c : 'milk');
    return line(shade(c, 0.7), w + 0.4, 0.4, 'translate(0.25 0.3)') + line(c, w);
  }
  if (m.c === 'gold') return line('#7A5418', w, 0.4, 'translate(0.35 0.45)') + line('#E2AE3E', w) + line('#FFF0B8', w * 0.32, 0.8, 'translate(-0.3 -0.35)');
  const c = COLOURS[m.c] || COLOURS.milk;
  return line(shade(c, 0.55), w + 0.6, 0.55, 'translate(0.3 0.4)') + line(c, w) + line('#ffffff', w * 0.28, 0.5, 'translate(-0.35 -0.4)');
}
/** Six patterns that wrap round the body as a band (after the ChatGPT sheet): one colour, curving a little
 *  with the body, as wide as the body (the body clips them). `s` sets the band's height. */
export const BAND_KINDS = ['dots', 'zigzag', 'waves', 'scales', 'flowers', 'stripes'];
function bandShapes(kind, y, s, c) {
  const hh = 1.4 + s * 2.2, cv = (x) => y + x * x * 0.006;   // half its height; the curve round the belly
  const edge = (yy) => { let d = ''; for (let x = -32; x <= 32; x += 4) d += `${x === -32 ? 'M' : 'L'}${x} ${n1(cv(x) + yy)} `; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(0.5 + s * 0.25)}"/>`; };
  let g = edge(-hh) + edge(hh), step = Math.max(2.4, hh * 1.3);
  const xs = []; for (let x = -32; x <= 32; x += step) xs.push(x);
  if (kind === 'dots') g += xs.map((x, i) => `<circle cx="${n1(x)}" cy="${n1(cv(x) + (i % 2 ? hh * 0.3 : -hh * 0.3))}" r="${n1(hh * 0.3)}" fill="${c}"/>`).join('');
  if (kind === 'zigzag') g += `<path d="${xs.map((x, i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(cv(x) + (i % 2 ? hh * 0.6 : -hh * 0.6))}`).join(' ')}" fill="none" stroke="${c}" stroke-width="${n1(hh * 0.32)}" stroke-linejoin="round"/>`;
  if (kind === 'waves') g += xs.map((x) => [1, 0.62, 0.28].map((f) => `<path d="M${n1(x - step * 0.5 * f)} ${n1(cv(x) + hh * 0.85)} a${n1(step * 0.5 * f)} ${n1(step * 0.5 * f)} 0 0 1 ${n1(step * f)} 0" fill="none" stroke="${c}" stroke-width="${n1(0.35 + s * 0.2)}"/>`).join('')).join('');
  if (kind === 'scales') g += [0, 1].map((row) => xs.map((x) => { const xx = x + (row ? step / 2 : 0), yy = cv(xx) + (row ? hh * 0.25 : -hh * 0.45); return `<path d="M${n1(xx - step / 2)} ${n1(yy)} a${n1(step / 2)} ${n1(hh * 0.55)} 0 0 0 ${n1(step)} 0" fill="none" stroke="${c}" stroke-width="${n1(0.35 + s * 0.2)}"/>`; }).join('')).join('');
  if (kind === 'flowers') g += xs.filter((_, i) => i % 2 === 0).map((x) => { let f = ''; const yy = cv(x), r = hh * 0.36; for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180; f += `<circle cx="${n1(x + Math.cos(a) * r)}" cy="${n1(yy + Math.sin(a) * r)}" r="${n1(r * 0.62)}" fill="${c}"/>`; } return f; }).join('');
  if (kind === 'stripes') g += xs.map((x) => `<path d="M${n1(x)} ${n1(cv(x) - hh * 0.85)} V${n1(cv(x) + hh * 0.85)}" stroke="${c}" stroke-width="${n1(step * 0.34)}"/>`).join('');
  return g;
}
/** Draws `art(colour)` raised in a glaze colour, raw or fired, or pressed into the body with no colour. */
function coloured(art, c, base, raw) {
  if (c && raw) return `<g transform="translate(0.35 0.4)" opacity="0.35">${art(shade(rawGlaze(c), 0.6))}</g>${art(rawGlaze(c))}`;
  if (c) return `<g transform="translate(0.45 0.5)" opacity="0.45">${art(shade(COLOURS[c] || COLOURS.milk, 0.5))}</g>${art(c === 'gold' ? '#E2AE3E' : COLOURS[c] || COLOURS.milk)}`;
  return `<g transform="translate(0.45 0.5)" opacity="0.7">${art(mix(base, '#ffffff', 0.35))}</g>${art(shade(base, 0.6))}`;
}
export const bandMark = (b, base, raw = false) => coloured((col) => bandShapes(b.k, b.y, b.s || 1, col), b.c, base, raw);
/** A band's swatch for its button: the pattern across a small square. */
export const bandSwatch = (kind, c) => `<g transform="translate(0 0)">${bandShapes(kind, 0, 1.6, c)}</g>`;
/** A stamp: in a colour, raised a little; or with no colour, pressed into the body. Turned by `r` degrees and
 *  mirrored when `f` (since the stamps became stickers, Dec 10, 2026); its shadow keeps falling down-right. */
export function stampMark(m, base, raw = false) {
  const s = m.s || 1;
  const T = (dx, dy) => `translate(${n2(m.x + dx * s)} ${n2(m.y + dy * s)})${m.r ? ` rotate(${n1(m.r)})` : ''} scale(${m.f ? -s : s} ${s})`;
  const lay = (dx, dy, o, c) => `<g transform="${T(dx, dy)}"${o < 1 ? ` opacity="${o}"` : ''}>${stampShapes(m.k, c)}</g>`;
  if (m.c && raw) return lay(0.35, 0.4, 0.35, shade(rawGlaze(m.c), 0.6)) + lay(0, 0, 1, rawGlaze(m.c));
  if (m.c) return lay(0.45, 0.5, 0.45, shade(COLOURS[m.c] || COLOURS.milk, 0.5)) + lay(0, 0, 1, m.c === 'gold' ? '#E2AE3E' : COLOURS[m.c] || COLOURS.milk);
  return lay(0.45, 0.5, 0.7, mix(base, '#ffffff', 0.35)) + lay(0, 0, 1, shade(base, 0.6));
}

/** Everything painted on the body, in its units. */
export function paintShapes(pot, { raw = false } = {}) {
  const base = bodyColour(pot, raw);
  let g = '';
  for (const m of pot.marks || []) g += markShapes(m, base, raw);
  for (const b of pot.bands || []) g += bandMark(b, base, raw);
  for (const m of pot.stamps || []) g += stampMark(m, base, raw);
  return g;
}

/** A pot of one's own: its numbers (where it lies in the 80×64 box) and shapes. */
export function kilnPot(pot, { raw = false, lid = true, fit = 'tight', pick = null, live = '', tea = null, shadow = true, line = 1 } = {}) {
  return craftPot({ ...pot.parts, kind: pot.kind, shape: pot.shape, texture: pot.texture, body: pot.body, clay: pot.clay, colours: pot.colours },
    { raw, lid, fit, pick, tea, shadow, line, decor: paintShapes(pot, { raw }) + (live ? `<g class="kp-live">${live}</g>` : '<g class="kp-live"></g>'), surprise: raw ? null : pot.surprise, seed: pot.seed });
}
export const kilnPotShapes = (pot, opts = {}) => kilnPot(pot, opts).shapes;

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
  return `<g transform="translate(0.45 0.5)" opacity="0.7">${one(mix(clay, '#ffffff', 0.34))}</g>${one(shade(clay, 0.4))}`;
}

/** The base, large, seen from below: always bare clay (glaze is wiped off the foot, or it would stick to the
 *  kiln shelf), a thin line where the glaze stops, a foot ring, sand, and the seal pressed in. Nothing else of the
 *  pot shows: turning the whole pot over read as broken (the experts' review, Dec 10, 2026). */
export function baseShapes(pot, { raw = false, sealed = true } = {}) {
  const c = CLAY[pot.clay] || CLAY.zhuni, clay = raw ? c.raw : c.fired;
  const glaze = pot.colours?.body ? (raw ? rawGlaze(pot.colours.body) : COLOURS[pot.colours.body]) : null;
  const cx = 40, cy = 32, R = 27, ry = R * 0.86;
  const id = `kb${++uid}`;
  const hi = mix(clay, '#ffffff', 0.3), lo = shade(clay, 0.72), deep = shade(clay, 0.5);
  let g = `<defs><radialGradient id="${id}" cx="0.4" cy="0.36" r="0.75"><stop offset="0" stop-color="${hi}"/><stop offset="0.6" stop-color="${clay}"/><stop offset="1" stop-color="${lo}"/></radialGradient></defs>`;
  g += `<ellipse cx="${cx}" cy="${cy + 3}" rx="${R + 3}" ry="${n1(ry + 2.4)}" fill="#000" opacity="0.28"/>`;
  // the lowest bit of the body round the foot: its glaze, ending in a line, or the same clay a shade darker
  g += `<ellipse cx="${cx}" cy="${cy}" rx="${R + 2.6}" ry="${n1(ry + 2.4)}" fill="${glaze || lo}" stroke="#2B2420" stroke-width="0.9"/>`;
  if (glaze) g += `<ellipse cx="${cx}" cy="${cy}" rx="${R + 0.9}" ry="${n1(ry + 0.8)}" fill="none" stroke="${shade(glaze, 0.7)}" stroke-width="0.6"/>`;
  // the foot ring and the flat inside it
  g += `<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="${n1(ry)}" fill="url(#${id})" stroke="${deep}" stroke-width="0.8"/>`
    + `<ellipse cx="${cx}" cy="${n1(cy + 0.5)}" rx="${R - 3.2}" ry="${n1(ry - 2.8)}" fill="none" stroke="${deep}" stroke-width="0.9" opacity="0.55"/>`
    + `<ellipse cx="${cx}" cy="${n1(cy - 0.6)}" rx="${R - 3.6}" ry="${n1(ry - 3.3)}" fill="none" stroke="${hi}" stroke-width="0.6" opacity="0.5"/>`;
  let sand = '';
  for (let i = 0; i < 70; i++) { const a = (i * 137.5) * Math.PI / 180, q = Math.sqrt((i + 0.5) / 70) * (R - 4.5); sand += `M${n1(cx + Math.cos(a) * q)} ${n1(cy + Math.sin(a) * q * 0.86)}h0.45`; }
  g += `<path d="${sand}" stroke="${deep}" stroke-width="0.55" stroke-linecap="round" opacity="0.32"/>`;
  const ss = 1.55;
  if (sealed) g += `<g transform="translate(${cx} ${cy}) scale(${ss} ${n2(ss * 0.86)})">${sealShapes(pot.seal, clay)}</g>`;
  else if (pot.seal) g += `<g opacity="0.3" transform="translate(${cx} ${cy}) scale(${ss} ${n2(ss * 0.86)})">${sealShapes(pot.seal, '#ffffff')}</g>`;
  return g;
}
export const baseSVG = (pot, size = 80, opts = {}) =>
  `<svg viewBox="0 0 80 64" width="${size}" height="${Math.round(size * 64 / 80)}" aria-hidden="true">${baseShapes(pot, opts)}</svg>`;
