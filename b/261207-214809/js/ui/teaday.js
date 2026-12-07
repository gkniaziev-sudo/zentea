// The tea of the day as still pictures, one per step, on a dark close-up of a wooden tea table (the first
// brew's style and parts, js/ui/brew.js). Nothing moves (the user's call: the animated version looked
// clumsy); each picture fades in over the last: the tea on its wooden board, a pinch of leaves in the
// player's own vessel, the water poured and the leaves open, the tea in the first cup, the clay toad
// wet and shining.
import * as A from '../art/art.js';
import { JAR_BOTTOM } from '../art/teaart.js';
import { colors, surface, teaSurface, gaiwan, teapot } from './brew.js';

export const VIEWBOX = '0 -40 390 430';
const TOP = 330;   // where things stand on the table
const f = (v) => +(+v).toFixed(2);

/** The table: a dark warm top with grain, a lit pool where things stand, its front edge. */
function table() {
  const grain = [342, 352, 362, 374].map((y, i) => `M${-10 + i * 14} ${y} Q195 ${y - 3 + (i % 2) * 5} ${400 - i * 10} ${y + 1}`).join(' ');
  return `<defs><radialGradient id="tdPool" cx="0.5" cy="0.4"><stop offset="0" stop-color="#F2B652" stop-opacity="0.3"/><stop offset="1" stop-color="#F2B652" stop-opacity="0"/></radialGradient>
      <linearGradient id="tdWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A2E1E"/><stop offset="0.45" stop-color="#2E1C12"/><stop offset="1" stop-color="#140D09" stop-opacity="0"/></linearGradient>
      <radialGradient id="tdGlow"><stop offset="0" stop-color="#F2B652" stop-opacity="0.22"/><stop offset="1" stop-color="#F2B652" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="195" cy="190" rx="210" ry="190" fill="url(#tdGlow)"/>
    <path d="M-60 ${TOP - 8} H450 V640 H-60Z" fill="url(#tdWood)"/>
    <path d="M-30 ${TOP - 8} H420 V${TOP - 4} H-30Z" fill="#7A5236"/>
    <path d="${grain}" fill="none" stroke="#6A4228" stroke-width="1.4" opacity="0.7"/>
    <ellipse cx="195" cy="${TOP + 14}" rx="190" ry="34" fill="url(#tdPool)"/>`;
}

const shadow = (cx, rx) => `<ellipse cx="${cx}" cy="${TOP + 2}" rx="${rx}" ry="${f(rx * 0.12)}" fill="#000" opacity="0.32"/>`;

/** The vessel in use, open and standing on the table, as the first brew draws it. */
function vesselOpen(vessel) {
  if (!vessel.art.teapot) return gaiwan(vessel.art.icon === 'dragongaiwan' || vessel.id === 'dragonGaiwan');
  // A teapot's lid lies on the table at the left, clear of the spout, not tipped against it as in the first brew.
  const v = teapot(vessel.art.teapot, vessel.art.clay);
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(vessel.art.clay.slice(i, i + 2), 16));
  const clay = 0.3 * r + 0.59 * g + 0.11 * b < 70 ? A.mix(vessel.art.clay, '#8E7E72', 0.32) : vessel.art.clay;
  const c = A.shade(clay, 0.75);
  v.lid = `<ellipse cx="40" cy="${TOP + 8}" rx="30" ry="6" fill="#000" opacity="0.3"/><g transform="translate(40 ${TOP - 2}) scale(2.6)"><ellipse cx="0" cy="0" rx="11" ry="3.6" fill="${c}"/><ellipse cx="0" cy="-1" rx="8" ry="2.2" fill="${A.shade(clay, 0.9)}"/><circle cx="0" cy="-5" r="3.8" fill="${c}"/></g>`;
  return v;
}

/** A dry leaf: rolled for oolong, a long twist for the rest. */
function dryLeaf(tea, x, y, r, c) {
  if (tea.group === 'oolong') return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.4" ry="2.8" transform="rotate(${f(r)} ${f(x)} ${f(y)})" fill="${c}"/>`;
  return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="6" ry="1.7" transform="rotate(${f(r)} ${f(x)} ${f(y)})" fill="${c}"/>`;
}

/** A tea board (chahe): a long curved scoop of bamboo with a heap of dry leaves on it. */
function board(tea, cx, cy, w, heap) {
  const c = colors(tea).leaves;
  const h = w * 0.2, x0 = cx - w / 2, x1 = cx + w / 2;
  let g = `<ellipse cx="${cx}" cy="${f(cy + h * 0.55)}" rx="${f(w * 0.52)}" ry="${f(h * 0.4)}" fill="#000" opacity="0.3"/>
    <path d="M${f(x0)} ${f(cy)} Q${f(x0)} ${f(cy + h * 0.6)} ${f(x0 + w * 0.12)} ${f(cy + h * 0.6)} H${f(x1 - w * 0.12)} Q${f(x1)} ${f(cy + h * 0.6)} ${f(x1)} ${f(cy)} Z" fill="#A9814A"/>
    <path d="M${f(x0)} ${f(cy)} Q${f(cx)} ${f(cy - h * 0.55)} ${f(x1)} ${f(cy)} Q${f(cx)} ${f(cy + h * 0.5)} ${f(x0)} ${f(cy)}Z" fill="#D8B878"/>
    <path d="M${f(x0 + w * 0.06)} ${f(cy)} Q${f(cx)} ${f(cy + h * 0.36)} ${f(x1 - w * 0.06)} ${f(cy)}" fill="none" stroke="#B8945A" stroke-width="1.2"/>
    <path d="M${f(x0 + w * 0.1)} ${f(cy - h * 0.12)} Q${f(cx)} ${f(cy - h * 0.42)} ${f(x1 - w * 0.1)} ${f(cy - h * 0.12)}" fill="none" stroke="#EFD9A4" stroke-width="1" opacity="0.8"/>`;
  for (let i = 0; i < heap; i++) {
    const a = i * 2.4, d = Math.sqrt((i + 0.5) / heap);
    const x = cx + Math.cos(a) * w * 0.3 * d, y = cy - (1 - d) * h * 0.6 + Math.sin(a) * h * 0.18 * d;
    g += dryLeaf(tea, x, y, i * 47, c[i % c.length]);
  }
  return g;
}

function steam(xs, y0, o = 0.4) {
  return `<path d="${xs.map((x) => `M${x} ${f(y0)} q-8 -14 0 -26 q8 -12 0 -24`).join(' ')}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="${o}"/>`;
}

/** The tea of the day: its package, and a heap of its dry leaves on the board in front. */
function intro(tea) {
  const jw = 116, jh = 145;
  const jar = A.place(A.jarSVG(tea, { size: 40 }), 70, f(TOP - (JAR_BOTTOM[tea.jar.shape] || 47) / 50 * jh), jw, jh);
  return shadow(128, 56) + jar + board(tea, 250, TOP + 2, 150, 34);
}

/** A pinch of leaves in the vessel, the board beside it with what's left. */
function leaves(tea, vessel) {
  const v = vesselOpen(vessel);
  const [sx, sy, rx, ry] = surface(vessel);
  const c = colors(tea).leaves;
  let pile = `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#2B1C12"/>`;
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4, d = Math.sqrt((i + 0.5) / 22);
    pile += dryLeaf(tea, sx + Math.cos(a) * rx * 0.8 * d, sy + Math.sin(a) * ry * 0.7 * d, i * 47, c[i % c.length]);
  }
  return shadow(195, 96) + v.body + pile + v.lid + board(tea, vessel.art.teapot ? 318 : 62, TOP + 34, 96, 10);
}

/** The water poured: the leaves opened on the tea, steam rising. */
function water(tea, vessel) {
  const v = vesselOpen(vessel);
  const surf = surface(vessel);
  return shadow(195, 96) + v.body + teaSurface(tea, surf, 10, 0, true, 'tdLiquor') + v.lid + steam([156, 196, 236], surf[1] - 18);
}

/** The vessel with its lid on, standing, smaller, at the left. */
function closed(vessel) {
  if (vessel.art.teapot) {
    const s = 2.3, w = 80 * s, h = 64 * s;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(vessel.art.clay.slice(i, i + 2), 16));
    const clay = 0.3 * r + 0.59 * g + 0.11 * b < 70 ? A.mix(vessel.art.clay, '#8E7E72', 0.32) : vessel.art.clay;   // dark clay lifted, as in the first brew
    return A.place(A.teapotSVG(vessel.art.teapot, clay, 80), 14, f(TOP - 60 * s), w, h);
  }
  const g = gaiwan(vessel.art.icon === 'dragongaiwan' || vessel.id === 'dragonGaiwan');
  const porcelain = '#E8F0F4', line = '#5D7FA8';
  const lid = `<g transform="translate(195 206)"><path d="M-80 4 q80 -46 160 0z" fill="${porcelain}" stroke="${line}" stroke-width="3"/><circle cx="0" cy="-24" r="9" fill="${line}"/></g>`;
  const s = 0.62;
  return `<g transform="translate(118 ${TOP}) scale(${s}) translate(-195 -318)">${g.body}${lid}</g>`;
}

/** The tea in the first cup, large, with steam; the vessel beside it. */
function cup(tea, vessel, cupItem) {
  const cs = 160, cx = 196, cy = TOP - cs * 0.82;
  const liquor = A.LIQUOR[tea.group];
  return shadow(118, 66) + closed(vessel) + shadow(cx + cs / 2, 54)
    + A.place(A.cupSVG(cupItem, { liquor }, 60), cx, cy, cs, cs) + steam([cx + cs / 2 - 14, cx + cs / 2 + 14], cy + cs * 0.36);
}

/** The clay toad, a money toad with a coin in its mouth, front on; darker and glossier with patina, shining when wet. */
export function toad(patina, wet = 0) {
  const t = Math.min(1, patina + 0.2 * wet);
  const clay = A.mix('#A0603F', '#3A2216', t), dk = A.mix('#6E3C26', '#24140C', t), lt = A.mix('#C07E58', '#6A4430', t);
  const gloss = 0.12 + 0.25 * t + 0.3 * wet;
  const bumps = [[-30, -30, 3.4], [-16, -38, 2.8], [2, -40, 3], [18, -36, 2.6], [32, -26, 3.2], [-38, -16, 2.8], [40, -12, 2.6],
    [-22, -18, 2.4], [26, -20, 2.2], [-6, -30, 2.2], [10, -28, 2.4]];
  return `<ellipse cx="0" cy="2" rx="66" ry="8" fill="#000" opacity="0.3"/>
    <ellipse cx="-46" cy="-10" rx="22" ry="14" fill="${dk}"/><ellipse cx="46" cy="-10" rx="22" ry="14" fill="${dk}"/>
    <path d="M-56 0 C-62 -34 -34 -56 0 -56 C34 -56 62 -34 56 0 Q0 8 -56 0Z" fill="${clay}"/>
    ${bumps.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dk}" opacity="0.55"/><circle cx="${x - 0.8}" cy="${y - 0.9}" r="${f(r * 0.55)}" fill="${lt}" opacity="0.7"/>`).join('')}
    <path d="M-40 -2 C-38 -22 -20 -30 0 -30 C20 -30 38 -22 40 -2Z" fill="${lt}" opacity="0.35"/>
    <path d="M-30 -24 Q0 -10 30 -24" fill="none" stroke="${dk}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="0" cy="-18" r="10" fill="#D9A04A"/><circle cx="0" cy="-18" r="10" fill="none" stroke="#A8762E" stroke-width="1.4"/>
    <rect x="-3" y="-21" width="6" height="6" fill="${dk}"/><path d="M-6 -24 l2 -1" stroke="#F6D88A" stroke-width="1.4" stroke-linecap="round"/>
    <g fill="${clay}"><ellipse cx="-30" cy="-2" rx="12" ry="6"/><ellipse cx="30" cy="-2" rx="12" ry="6"/></g>
    <g fill="${dk}">${[-38, -30, -22, 22, 30, 38].map((x) => `<circle cx="${x}" cy="1" r="3"/>`).join('')}</g>
    ${[-22, 22].map((x) => `<circle cx="${x}" cy="-52" r="13" fill="${clay}"/><circle cx="${x}" cy="-53" r="8" fill="#E0B050"/><circle cx="${x}" cy="-53" r="8" fill="none" stroke="${dk}" stroke-width="1.6"/>
      <ellipse cx="${x}" cy="-53" rx="2.6" ry="6" fill="#1E140E"/><circle cx="${x - 3}" cy="-56" r="1.8" fill="#fff" opacity="0.9"/>`).join('')}
    <path d="M-48 -18 Q-42 -40 -34 -46" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${f(gloss)}"/>
    ${wet > 0 ? `<path d="M-6 -40 q-1 6 1 11 M12 -38 q1 5 -1 10" fill="none" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity="${f(0.45 * wet)}"/>` : ''}`;
}

/** The toad wet with the last drops, shining; the empty cup beside it. */
function toadStep(tea, cupItem, nextPatina) {
  const liquor = A.LIQUOR[tea.group];
  const tz = [170, TOP - 2];
  const drops = [[-10, -44], [14, -40], [-30, -28], [30, -24]].map(([x, y]) => `<path d="M${f(tz[0] + x * 1.8)} ${f(tz[1] + y * 1.8 - 4)} q3 4.5 0 6 q-3 -1.5 0 -6z" fill="${liquor}" opacity="0.9"/><circle cx="${f(tz[0] + x * 1.8 - 0.8)}" cy="${f(tz[1] + y * 1.8)}" r="0.9" fill="#fff" opacity="0.8"/>`).join('');
  const cs = 110, cx = 282;
  return `<g transform="translate(${tz[0]} ${tz[1]}) scale(1.8)">${toad(nextPatina, 1)}</g>${drops}`
    + shadow(cx + cs / 2, 38) + A.place(A.cupSVG(cupItem, { liquor: null }, 60), cx, TOP - cs * 0.82, cs, cs);
}

/** One step's picture. */
export function teaDaySVG(step, { tea, vessel, cup: cupItem, nextPatina }) {
  let g = table();
  if (step === 'intro') g += intro(tea);
  else if (step === 'leaves') g += leaves(tea, vessel);
  else if (step === 'water') g += water(tea, vessel);
  else if (step === 'cup') g += cup(tea, vessel, cupItem);
  else if (step === 'toad') g += toadStep(tea, cupItem, nextPatina);
  return `<svg viewBox="${VIEWBOX}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${g}</svg>`;
}
