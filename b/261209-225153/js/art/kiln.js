// A teapot of the player's own (js/core/kiln.js), drawn on the bought pots' shapes (teapots.js) in the
// chosen clay with the painting on its body: brush strokes, stamps and the seal. Unfired it's raw clay,
// paler and matte; fired, the clay deepens and shines, gold gets a glint, and a kiln change (窑变) lays
// a shifting glaze over it.
import { teapotShapes } from './teapots.js';
import { CLAYS, INKS } from '../core/kiln.js';

const n1 = (v) => Math.round(v * 10) / 10;
let uid = 0;

/** A stroke's points as a smooth line (midpoint quadratics), in the pot's 80×64 box. */
export function strokePath(p) {
  if (p.length < 4) return p.length === 2 ? `M${p[0]} ${p[1]} l0.01 0` : '';
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) d += ` Q${p[i]} ${p[i + 1]} ${n1((p[i] + p[i + 2]) / 2)} ${n1((p[i + 1] + p[i + 3]) / 2)}`;
  return d + ` L${p[p.length - 2]} ${p[p.length - 1]}`;
}

const BRUSH_FONT = 'Ma Shan Zheng, LXGW WenKai TC, Kaiti SC, serif';
/** The stamps, each about 12 across, centred on 0 0, in one colour. */
const STAMP = {
  cloud: (c) => `<path d="M-6 2 c0.4-3 3.6-3.6 5-1.6 c0.8-2.6 4.8-2.4 5 0.4 c2.4-0.2 2.8 3 0.6 3.6 h-9.8 c-1.8-0.4-1.8-2.4-0.8-2.4z" fill="${c}"/><path d="M-3.6 1.2 q1.2-1.2 2.4 0 M1.4 0.8 q1.2-1.4 2.6-0.2" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="0.5" stroke-linecap="round"/>`,
  crane: (c) => `<path d="M-6.5 -1 C-3 -5 0 -4.6 1 -1 C2 -5 5 -6 7 -4 C4.6 -3.4 3 -1 1.6 1.2 L-0.6 1.4 C-2.4 -0.6 -4.4 -1.2 -6.5 -1Z" fill="${c}"/><path d="M1.6 1 C3.4 1.4 4.2 2.6 6.4 2.2 M-0.4 1.4 l-2.6 3.6 M0.4 1.4 l-1.6 4" fill="none" stroke="${c}" stroke-width="0.6" stroke-linecap="round"/><circle cx="6.6" cy="2.1" r="0.7" fill="#C8452E"/>`,
  bamboo: (c) => `<path d="M-1 6 V-6.5" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/><path d="M-2 2.4 h2 M-2 -2 h2" stroke="#000" stroke-opacity="0.25" stroke-width="0.5"/><path d="M-0.4 -2.2 C2 -4 4.6 -4.2 6 -3.6 C4.4 -2 2 -1.6 -0.4 -2.2Z M-0.4 0.4 C2.4 -0.4 4.4 0.6 5.4 1.6 C3.6 2.2 1.4 1.8 -0.4 0.4Z M-1.6 -4.6 C-3.6 -6 -5.6 -6 -6.4 -5.2 C-5 -4 -3 -3.8 -1.6 -4.6Z" fill="${c}"/>`,
  plum: (c) => {
    let g = '';
    for (let i = 0; i < 5; i++) { const a = (i * 72 - 90) * Math.PI / 180; g += `<circle cx="${n1(Math.cos(a) * 2.9)}" cy="${n1(Math.sin(a) * 2.9)}" r="2.3" fill="${c}"/>`; }
    return g + `<circle r="1.3" fill="#F2D27A"/><circle r="0.5" fill="#B8382A"/>`;
  },
  tea: (c) => `<text y="4.6" font-size="13" text-anchor="middle" font-family="${BRUSH_FONT}" fill="${c}">茶</text>`,
  zen: (c) => `<text y="4.6" font-size="13" text-anchor="middle" font-family="${BRUSH_FONT}" fill="${c}">禅</text>`,
};
export const stampShapes = (k, c) => (STAMP[k] || STAMP.cloud)(c);

/** The player's painting on the body: strokes, then stamps, then the seal; fired gold gets a glint. */
export function paintShapes(pot, { raw = false, seal = '' } = {}) {
  let g = '';
  for (const st of pot.strokes || []) {
    const d = strokePath(st.p), col = INKS[st.c] || INKS.ink;
    if (!d) continue;
    g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${st.w}" stroke-linecap="round" stroke-linejoin="round"${raw ? ' opacity="0.85"' : ''}/>`;
    if (!raw && st.c === 'gold') g += `<path d="${d}" fill="none" stroke="#FFF0B8" stroke-width="${n1(st.w * 0.3)}" stroke-linecap="round" opacity="0.7" transform="translate(-0.25 -0.25)"/>`;
  }
  for (const m of pot.stamps || []) {
    g += `<g transform="translate(${m.x} ${m.y}) scale(${m.s || 1})"${raw ? ' opacity="0.85"' : ''}>${stampShapes(m.k, INKS[m.c] || INKS.ink)}</g>`;
  }
  if (seal) {
    g += `<g transform="translate(52.5 51) rotate(-6)"><rect x="-3.2" y="-3.2" width="6.4" height="6.4" rx="0.8" fill="#B83A2A"${raw ? ' opacity="0.8"' : ''}/>`
      + `<text y="2.3" font-size="5.4" text-anchor="middle" font-family="${BRUSH_FONT}" fill="#F7E8D6">${seal}</text></g>`;
  }
  if (!raw && pot.surprise) {
    // 窑变: a glaze the kiln chose, shifting from violet to sea blue to gold across the body
    const id = `kz${++uid}`;
    const r = ((pot.seed || 0) % 60) - 30;
    g += `<defs><linearGradient id="${id}" gradientTransform="rotate(${r} 0.5 0.5)"><stop offset="0" stop-color="#7A5CC8"/><stop offset="0.45" stop-color="#3A8FA8"/><stop offset="1" stop-color="#E8C060"/></linearGradient></defs>`
      + `<rect x="0" y="0" width="80" height="64" fill="url(#${id})" opacity="0.42" style="mix-blend-mode:soft-light"/>`
      + `<path d="M22 30 Q30 24 40 26" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity="0.35"/>`;
  }
  return g;
}

/** A pot of one's own, in the 80×64 box (no <svg>). */
export function kilnPotShapes(pot, { raw = false, seal = pot.seal || '', lid = true } = {}) {
  const clay = (CLAYS[pot.clay] || CLAYS.zhuni).hex;
  return teapotShapes(pot.shape, clay, { clay, plain: true, raw, lid, paint: paintShapes(pot, { raw, seal }) });
}

export const kilnPotSVG = (pot, size = 80, opts = {}) =>
  `<svg viewBox="0 0 80 64" width="${size}" height="${Math.round(size * 64 / 80)}" aria-hidden="true">${kilnPotShapes(pot, opts)}</svg>`;
