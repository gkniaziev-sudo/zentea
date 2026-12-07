// The first brew of a new tea, from iOS Shop/BrewScene.swift (design/TeaBrew.dc.html), 4 s: the
// iron kettle pours into the vessel on the table, drawn large with its lid set aside, the leaves
// open on the tea, steam rises and a ring counts down. In the terrace's 390×844 units; `elapsed`
// drives everything. The beats are written for a 10 s story that scales to the real length, as in
// iOS; steam and drifting leaves keep real time. Reduce Motion: no pouring or unfurling, the leaves
// simply fade in open.
import * as A from '../art/art.js';
import { TEAPOT_OPENING } from '../art/teaart.js';
import { t } from '../i18n.js';

export const BREW_TIME = 4;

export const ease = (u) => { const x = Math.max(0, Math.min(1, u)); return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2; };
const f = (v) => +v.toFixed(2);
export const SPOUT = [197, 84];
export const K = 3.4;   // a teapot drawn large

/** A word on how this kind of tea is brewed. */
export function brewHeading(tea) {
  if (!tea) return t('Let the leaves open');
  if (tea.group === 'puer') return t('Rinse it first: the first pour goes over the toad');
  if (tea.group === 'greenWhite') return t('Not too hot: let the leaves open');
  if (tea.group === 'oolong') return t('Boiling water: let the leaves unfurl');
  return t('Let the leaves open');
}

const GREENS = ['#6A9858', '#5E8A4E', '#7DA866', '#4E7A42', '#8BB874'];
export function colors(tea) {
  if (!tea) return { top: '#EDBE6A', bottom: '#C8893A', leaves: GREENS };
  if (tea.group === 'oolong' && ['dahongpao', 'dongding'].includes(tea.id)) return { top: '#D89A48', bottom: '#9A5622', leaves: ['#5A4630', '#4A3A26', '#6A5236', '#3E3020', '#766040'] };
  if (tea.group === 'oolong') return { top: '#EDBE6A', bottom: '#C8893A', leaves: GREENS };
  if (tea.group === 'greenWhite') return { top: '#F0E6A8', bottom: '#D2BE62', leaves: ['#9CC48A', '#8AB878', '#B4D49C', '#7AA868', '#C2DCA8'] };
  if (tea.group === 'black') return { top: '#D2783E', bottom: '#9A3A1E', leaves: ['#6E4630', '#5A3A2A', '#7E5238', '#4A2E22', '#8A5E40'] };
  if (tea.restHours > 0) return { top: '#E0B060', bottom: '#B07A2E', leaves: ['#7A6A3A', '#6A5A30', '#8A7A48', '#5A4A28', '#9A8A58'] };
  return { top: '#8A4E2A', bottom: '#4A2412', leaves: ['#5A3A26', '#4A2E22', '#6A4630', '#3E2418', '#7A5234'] };
}

/** Leaves on the tea surface: x, y, rx, ry, rotation, colour index (from the design). */
const LEAVES = [
  [183.5, 217.1, 9.3, 3.5, -34, 0], [236.8, 217.8, 10.5, 4.0, -23, 1], [179.1, 215.0, 6.5, 2.5, -6, 0],
  [217.2, 217.0, 9.1, 3.5, 36, 0], [182.4, 213.0, 7.1, 2.7, 5, 2], [188.8, 217.3, 6.6, 2.5, -15, 2],
  [234.8, 218.1, 6.9, 2.6, -32, 1], [147.3, 211.2, 8.5, 3.2, 3, 3], [133.1, 215.9, 7.8, 3.0, -20, 2],
  [184.7, 209.8, 8.9, 3.4, 2, 3], [190.4, 209.2, 10.9, 4.1, -31, 4], [214.7, 218.5, 10.7, 4.1, -6, 1],
  [199.6, 207.2, 10.4, 3.9, -15, 3], [153.3, 210.2, 8.3, 3.1, 27, 3], [141.9, 215.2, 6.3, 2.4, 16, 0],
  [254.8, 213.6, 7.4, 2.8, -9, 3], [239.4, 214.9, 6.8, 2.6, -31, 1], [202.0, 218.7, 9.7, 3.7, -8, 4],
  [233.7, 216.9, 8.7, 3.3, 31, 4], [217.9, 210.4, 8.1, 3.1, -11, 4], [219.7, 213.1, 6.9, 2.6, -21, 2],
  [255.0, 214.6, 6.9, 2.6, -17, 2], [160.0, 216.7, 8.8, 3.4, 36, 0], [245.8, 211.8, 9.7, 3.7, -3, 0],
  [162.5, 217.6, 6.5, 2.5, 11, 1], [218.9, 222.3, 8.2, 3.1, -31, 0],
];
/** Whole leaves floating up as they unfurl: x, y, rotation. */
const SPRIGS = [[170, 212, -35], [188, 209, -10], [206, 213, 20], [226, 211, 35], [160, 216, -55], [240, 215, 50]];

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const dark = (h) => { const [r, g, b] = rgb(h); return 0.3 * r + 0.59 * g + 0.11 * b < 70; };

/** The middle of the tea's surface in the vessel in use. */
export function surface(vessel) {
  if (!vessel.art.teapot) return [195, 214, 72, 11];
  const [ox, oy, rx] = TEAPOT_OPENING[vessel.art.teapot] || [38, 24, 11];
  const r = rx * K;
  return [195 - 38 * K + ox * K, 262 - 40 * K + oy * K, r, r * 0.3];
}

/** The tea with its leaves opening, fitted to the vessel's surface. */
export function teaSurface(tea, [cx, cy, rx, ry], story, elapsed, rm, id) {
  const c = colors(tea);
  const open = rm ? 1 : ease(Math.min(1, story / 7));
  const grow = 0.35 + 0.65 * open;
  let g = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.top}"/><stop offset="1" stop-color="${c.bottom}"/></linearGradient></defs>`
    + `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="url(#${id})"/>`;
  g += `<g transform="translate(${f(cx)} ${f(cy)}) scale(${f(rx / 72)} ${f(ry / 11)}) translate(-195 -214)">`;
  LEAVES.forEach(([x, y, lrx, lry, rot, ci], i) => {
    const drift = rm ? 0 : Math.sin(elapsed * 0.6 + i) * 1.2;
    const lx = x + drift;
    g += `<ellipse cx="${f(lx)}" cy="${y}" rx="${f(lrx * grow)}" ry="${f(lry * grow)}" transform="rotate(${f(rot + 12 * (1 - open))} ${f(lx)} ${y})" fill="${c.leaves[ci % c.leaves.length]}"/>`;
  });
  const k = 0.4 + 0.6 * open;
  for (const [x, y, rot] of SPRIGS) {
    g += `<path d="M${x} ${y} c-4 -6 -2 -14 4 -18 c2 6 2 12 -4 18z" transform="rotate(${rot} ${x} ${y}) translate(${x} ${y}) scale(${f(k)}) translate(${-x} ${-y})" fill="${c.leaves[2]}" stroke="${c.leaves[3]}" stroke-width="0.8"/>`;
  }
  return `<g opacity="${rm ? f(Math.min(1, story / 1.5)) : 1}">${g}</g></g>`;
}

export function gaiwan(dragon) {
  const porcelain = '#E8F0F4', rim = '#D7E4EA', line = '#5D7FA8', blue = '#2F5A9A';
  let g = `<ellipse cx="195" cy="318" rx="104" ry="16" fill="${rim}" stroke="${line}" stroke-width="2"/>
    <path d="M113 212 h164 q-12 96 -82 96 t-82 -96z" fill="${porcelain}" stroke="${line}" stroke-width="3"/>`;
  if (dragon) {
    g += `<path d="M120 226 Q195 246 270 226" fill="none" stroke="${blue}" stroke-width="2.2" stroke-dasharray="6 4"/>
      <path d="M138 266 C152 242 172 288 196 262 C214 242 232 282 250 258" fill="none" stroke="${blue}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M138 266 C152 242 172 288 196 262 C214 242 232 282 250 258" fill="none" stroke="#7FA4D6" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="3 4"/>
      <path d="M156 252 l-4 -7 M178 274 l2 8 M206 250 l-3 -7 M228 272 l2 8" fill="none" stroke="${blue}" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M248 252 q12 -10 20 0 q-3 11 -18 10z" fill="${blue}"/>
      <path d="M258 247 l5 -9 M263 250 l9 -5 M268 256 q10 2 14 -4 M266 259 q8 6 14 2" fill="none" stroke="${blue}" stroke-width="1.6" stroke-linecap="round"/>
      <circle cx="261" cy="252" r="1.6" fill="${porcelain}"/>
      <path d="M160 292 q6 -6 12 0 q6 -6 12 0 M212 294 q6 -6 12 0 q6 -6 12 0" fill="none" stroke="${blue}" stroke-width="2" stroke-linecap="round"/>
      <circle cx="128" cy="250" r="5.5" fill="${porcelain}" stroke="${blue}" stroke-width="2"/>
      <path d="M124 245 q-2 -7 3 -10 q1 4 4 5" fill="none" stroke="#C8452E" stroke-width="1.6" stroke-linecap="round"/>`;
  } else {
    g += `<path d="M146 250 q49 18 98 0 M162 272 q33 10 66 0" fill="none" stroke="${line}" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  g += `<ellipse cx="195" cy="212" rx="82" ry="15" fill="${rim}" stroke="${line}" stroke-width="2.6"/>`;
  // The lid, set aside.
  const lid = `<g transform="translate(318 296) rotate(-62)"><path d="M-34 0 q34 -22 68 0z" fill="${porcelain}" stroke="${line}" stroke-width="2.4"/><circle cx="0" cy="-14" r="5" fill="${line}"/></g>`;
  return { body: g, lid };
}

export function teapot(shape, clay) {
  const lifted = dark(clay) ? A.mix(clay, '#8E7E72', 0.32) : clay;
  const [ox, oy, orx] = TEAPOT_OPENING[shape] || [38, 24, 11];
  const cx = 195 - 38 * K + ox * K, cy = 262 - 40 * K + oy * K, rx = orx * K;
  let g = dark(clay)
    ? '<defs><radialGradient id="brewClayGlow"><stop offset="0.3" stop-color="#F7E3B8" stop-opacity="0.5"/><stop offset="1" stop-color="#F7E3B8" stop-opacity="0"/></radialGradient></defs><ellipse cx="195" cy="262" rx="150" ry="120" fill="url(#brewClayGlow)"/>'
    : '';
  g += A.place(A.teapotSVG(shape, lifted, 80, { lid: false }), f(195 - 38 * K), f(262 - 40 * K), 80 * K, 64 * K);
  g += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(rx * 0.3)}" fill="${A.shade(clay, 0.6)}"/>`;
  const lid = `<g transform="translate(318 300) rotate(-20) scale(2.4)"><ellipse cx="0" cy="0" rx="11" ry="3.6" fill="${A.shade(clay, 0.75)}"/><circle cx="0" cy="-5" r="3.8" fill="${A.shade(clay, 0.75)}"/></g>`;
  return { body: g, lid };
}

/** The iron kettle, tipping further as it pours, pivoting on its spout so the water stays attached. */
export function kettle(pouring) {
  const tilt = 18 + 10 * ease(pouring);
  const iron = '#5C5450', handle = '#3E3734', edge = '#CFC5BC';
  const spout = 'M160 70 q22 -6 30 -24 l5 3 q-6 24 -32 30z';
  return `<defs><radialGradient id="brewKettleGlow"><stop offset="0" stop-color="#F2D9A8" stop-opacity="0.28"/><stop offset="1" stop-color="#F2D9A8" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="112" cy="72" rx="110" ry="90" fill="url(#brewKettleGlow)"/>
    <g transform="translate(${SPOUT[0]} ${SPOUT[1]}) rotate(${f(tilt - 28)}) scale(1.3) translate(${-SPOUT[0]} ${-SPOUT[1]})"><g transform="rotate(28 120 70)">
      <path d="M88 36 q32 -34 64 0" fill="none" stroke="${edge}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>
      <path d="M88 36 q32 -34 64 0" fill="none" stroke="${handle}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="120" cy="72" rx="44" ry="34" fill="none" stroke="${edge}" stroke-width="2.2" opacity="0.8"/>
      <path d="${spout}" fill="none" stroke="${edge}" stroke-width="2.2" stroke-linejoin="round" opacity="0.8"/>
      <ellipse cx="120" cy="72" rx="44" ry="34" fill="${iron}"/>
      <ellipse cx="104" cy="60" rx="14" ry="8" fill="#8A807A" opacity="0.7"/>
      <path d="${spout}" fill="${iron}"/>
      <rect x="108" y="36" width="24" height="7" rx="3" fill="${handle}"/>
      ${[[96, 84], [108, 90], [122, 92], [136, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#7A706A"/>`).join('')}
    </g></g>`;
}

/** The whole scene for `elapsed` seconds into the brew, as SVG in the terrace's units. */
export function brewSVG(tea, vessel, elapsed, rm) {
  const story = elapsed * 10 / BREW_TIME;
  const progress = Math.min(1, elapsed / BREW_TIME);
  const pouring = rm ? 0 : story < 5.5 ? Math.min(1, story / 0.4) : Math.max(0, 1 - (story - 5.5) / 0.5);
  const surf = surface(vessel);
  const v = vessel.art.teapot ? teapot(vessel.art.teapot, vessel.art.clay) : gaiwan(vessel.art.icon === 'dragongaiwan' || vessel.id === 'dragonGaiwan');
  // The water from the spout to wherever this vessel's tea is, with rings where it lands.
  const [tx, ty] = SPOUT, [sx, sy] = surf;
  const d = `M${tx} ${ty + 4} C${tx + 9} ${ty + 34} ${f(sx + 3)} ${f(sy - 50)} ${f(sx)} ${f(sy)}`;
  const ring = (elapsed % 0.9) / 0.9;
  const water = pouring > 0 ? `<path d="${d}" fill="none" stroke="#CFE7F2" stroke-width="5" stroke-linecap="round" opacity="${f(0.85 * pouring)}"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity="${f(0.8 * pouring)}"/>
    <ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(5 + 13 * ring)}" ry="${f(1.8 + 4 * ring)}" fill="none" stroke="#fff" stroke-width="1.2" opacity="${f(0.6 * (1 - ring) * pouring)}"/>` : '';
  const rise = rm ? 0 : (elapsed * 8) % 24;
  const steamOp = (rm ? 0.45 : 0.45 * (1 - rise / 30)) * Math.min(1, story / 1.5);
  const steam = `<path d="M150 ${f(190 - rise)} q-8 -14 0 -26 q8 -12 0 -24 M240 ${f(188 - rise)} q-8 -14 0 -26 q8 -12 0 -24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="${f(steamOp)}"/>`;
  const scene = `<g transform="translate(0 220)">
    <defs><radialGradient id="brewGlow"><stop offset="0" stop-color="#F2B652" stop-opacity="0.35"/><stop offset="1" stop-color="#F2B652" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="195" cy="250" rx="180" ry="150" fill="url(#brewGlow)"/>
    ${kettle(pouring)}${v.body}${teaSurface(tea, surf, story, elapsed, rm, 'brewLiquor')}${v.lid}${water}${steam}</g>`;
  // The ring timer.
  const left = Math.max(0, Math.ceil(BREW_TIME - elapsed));
  const C = 2 * Math.PI * 30;
  const timer = `<g transform="translate(195 686)">
    <circle r="30" fill="none" stroke="#4A3A30" stroke-width="5"/>
    <circle r="30" fill="none" stroke="#F2B652" stroke-width="5" stroke-linecap="round" stroke-dasharray="${f(C * progress)} ${f(C)}" transform="rotate(-90)"/>
    <text y="6" text-anchor="middle" font-size="17" font-weight="600" fill="#F3E6CF" style="font-variant-numeric:tabular-nums">0:${String(left).padStart(2, '0')}</text></g>`;
  return scene + timer;
}
