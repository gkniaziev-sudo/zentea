// The tea of the day, step by step, on a dark close-up of a wooden tea table (the first brew's style,
// js/ui/brew.js): the cat brings the tea, a pinch of leaves from its package into the player's own vessel,
// the iron kettle pours and the leaves open, the vessel tips the tea into a cup, and the last drops go
// over the clay toad, which darkens and shines. Drawn in the first brew's units (the vessel large at
// x 195), `elapsed` seconds into each step drives everything; Reduce Motion keeps things still and fades.
import * as A from '../art/art.js';
import { JAR_BOTTOM } from '../art/teaart.js';
import { ease, SPOUT, K, colors, surface, teaSurface, gaiwan, teapot, kettle } from './brew.js';

export const VIEWBOX = '0 -40 390 430';
const TOP = 330;   // where things stand on the table
const f = (v) => +(+v).toFixed(2);
const clamp = (v) => Math.max(0, Math.min(1, v));

/** Where each teapot's spout ends, in its 80×64 box. */
const SPOUT_TIP = { xishi: [75, 25], lotus: [75, 25], shipiao: [74, 30], fanggu: [76, 32], panhu: [68, 24], bamboo: [75, 23], dragon: [72, 21], celadon: [76, 19] };

const rot = ([x, y], [cx, cy], deg) => {
  const a = deg * Math.PI / 180, dx = x - cx, dy = y - cy;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
};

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
  return vessel.art.teapot ? teapot(vessel.art.teapot, vessel.art.clay) : gaiwan(vessel.art.icon === 'dragongaiwan' || vessel.id === 'dragonGaiwan');
}

/** A dry leaf: rolled for oolong, a long twist for the rest. */
function dryLeaf(tea, x, y, r, c) {
  if (tea.group === 'oolong') return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.4" ry="2.8" transform="rotate(${f(r)} ${f(x)} ${f(y)})" fill="${c}"/>`;
  return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="6" ry="1.7" transform="rotate(${f(r)} ${f(x)} ${f(y)})" fill="${c}"/>`;
}

function intro(tea) {
  const jw = 116, jh = 145;
  const jar = A.place(A.jarSVG(tea, { size: 40 }), 82, f(TOP - (JAR_BOTTOM[tea.jar.shape] || 47) / 50 * jh), jw, jh);
  const cat = A.place(A.catSVG({ size: 70 }), 214, TOP - 160, 134, 161);
  return shadow(140, 56) + shadow(281, 58) + jar + cat;
}

function leaves(tea, vessel, e, rm) {
  const v = vesselOpen(vessel);
  const [sx, sy, rx, ry] = surface(vessel);
  const c = colors(tea).leaves;
  const cake = tea.jar.shape === 'cake';
  const tilt = rm ? (cake ? -30 : -112) : (cake ? -30 : -112) * ease(Math.min(1, e / 0.8));
  const jw = 96, jh = 120, ctr = [sx + 86, sy - 92];
  const jar = `<g transform="rotate(${f(tilt)} ${f(ctr[0])} ${f(ctr[1])})">${A.place(A.jarSVG(tea, { size: 40 }), f(ctr[0] - jw / 2), f(ctr[1] - jh / 2), jw, jh)}</g>`;
  const mouth = rot([ctr[0], ctr[1] - jh * 0.42], ctr, tilt);
  // a pile of dry leaves in the opening, growing as they fall
  const n = rm ? 22 : Math.min(22, Math.floor(Math.max(0, e - 0.9) * 12));
  let pile = `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#2B1C12"/>`;
  for (let i = 0; i < n; i++) {
    const a = i * 2.4, d = Math.sqrt((i + 0.5) / 22);
    pile += dryLeaf(tea, sx + Math.cos(a) * rx * 0.8 * d, sy + Math.sin(a) * ry * 0.7 * d, i * 47, c[i % c.length]);
  }
  let fall = '';
  if (!rm && e > 0.8 && e < 3.4) {
    for (let i = 0; i < 7; i++) {
      const u = ((e - 0.8) * 1.6 + i / 7) % 1;
      const x = mouth[0] + (sx - mouth[0]) * u + Math.sin(u * 6 + i) * 3;
      const y = mouth[1] + (sy - mouth[1]) * u * u;
      fall += dryLeaf(tea, x, y, i * 50 + u * 200, c[i % c.length]);
    }
  }
  return v.body + pile + v.lid + fall + jar;
}

function water(tea, vessel, e, rm) {
  const v = vesselOpen(vessel);
  const surf = surface(vessel);
  const pouring = rm ? 0 : e < 0.3 ? e / 0.3 : e < 2.6 ? 1 : Math.max(0, 1 - (e - 2.6) / 0.5);
  const story = rm ? 10 : Math.min(10, e * 2.4);
  const [tx, ty] = SPOUT, [sx, sy] = surf;
  const d = `M${tx} ${ty + 4} C${tx + 9} ${ty + 34} ${f(sx + 3)} ${f(sy - 50)} ${f(sx)} ${f(sy)}`;
  const ring = (e % 0.9) / 0.9;
  const stream = pouring > 0 ? `<path d="${d}" fill="none" stroke="#CFE7F2" stroke-width="5" stroke-linecap="round" opacity="${f(0.85 * pouring)}"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity="${f(0.8 * pouring)}"/>
    <ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(5 + 13 * ring)}" ry="${f(1.8 + 4 * ring)}" fill="none" stroke="#fff" stroke-width="1.2" opacity="${f(0.6 * (1 - ring) * pouring)}"/>` : '';
  return kettle(pouring) + v.body + teaSurface(tea, surf, story, e, rm, 'tdLiquor') + v.lid + stream + steam([150, 240], 190, e, rm, Math.min(1, e / 1.2));
}

function steam(xs, y0, e, rm, k = 1) {
  const rise = rm ? 0 : (e * 8) % 24;
  const o = (rm ? 0.45 : 0.45 * (1 - rise / 30)) * k;
  return `<path d="${xs.map((x) => `M${x} ${f(y0 - rise)} q-8 -14 0 -26 q8 -12 0 -24`).join(' ')}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="${f(o)}"/>`;
}

/** The vessel with its lid on, tipped toward the cup; returns its art and the point the tea leaves from. */
function tipped(vessel, deg) {
  if (vessel.art.teapot) {
    const s = 2.7, w = 80 * s, h = 64 * s, x = 20, y = 120, c = [x + w * 0.48, y + h * 0.62];
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(vessel.art.clay.slice(i, i + 2), 16));
    const clay = 0.3 * r + 0.59 * g + 0.11 * b < 70 ? A.mix(vessel.art.clay, '#8E7E72', 0.32) : vessel.art.clay;   // dark clay lifted, as in the first brew
    const [lx, ly] = SPOUT_TIP[vessel.art.teapot] || [74, 25];
    const tip = rot([x + lx * s, y + ly * s], c, deg);
    return { art: `<g transform="rotate(${f(deg)} ${f(c[0])} ${f(c[1])})">${A.place(A.teapotSVG(vessel.art.teapot, clay, 80), x, y, w, h)}</g>`, tip };
  }
  // a gaiwan, its lid held a little open: the tea runs out of the gap at the right of the rim
  const g = gaiwan(vessel.art.icon === 'dragongaiwan' || vessel.id === 'dragonGaiwan');
  const s = 0.78, c = [195, 262], to = [128, 222];
  const tr = (p) => rot([to[0] + (p[0] - c[0]) * s, to[1] + (p[1] - c[1]) * s], to, deg);
  const porcelain = '#E8F0F4', line = '#5D7FA8';
  const lid = `<g transform="translate(195 206) rotate(-8)"><path d="M-80 4 q80 -46 160 0z" fill="${porcelain}" stroke="${line}" stroke-width="3"/><circle cx="0" cy="-24" r="9" fill="${line}"/></g>`;
  const body = g.body.replace(/^\s*<ellipse cx="195" cy="318"[^>]*\/>/, '');   // the saucer stays on the table
  return { art: `<g transform="rotate(${f(deg)} ${to[0]} ${to[1]}) translate(${to[0]} ${to[1]}) scale(${s}) translate(${-c[0]} ${-c[1]})">${body}${lid}</g>`, tip: tr([276, 210]) };
}

function cup(tea, vessel, cupItem, e, rm) {
  const deg = rm ? 34 : 34 * ease(Math.min(1, e / 0.7));
  const { art, tip } = tipped(vessel, deg);
  const cs = 150, cx = 232, cy = TOP - cs * 0.82;
  const mouth = [cx + cs / 2, cy + cs * 0.42];
  const liquor = A.LIQUOR[tea.group];
  const flowing = rm ? 0 : e > 0.6 && e < 3.2 ? 1 : 0;
  const filled = rm || e > 1.0;
  const d = `M${f(tip[0])} ${f(tip[1])} Q${f(tip[0] + 26)} ${f(tip[1] + 4)} ${f(mouth[0] - 6)} ${f(mouth[1])}`;
  const stream = flowing ? `<path d="${d}" fill="none" stroke="${liquor}" stroke-width="4.4" stroke-linecap="round" opacity="0.95"/><path d="${d}" fill="none" stroke="#fff" stroke-width="1" stroke-linecap="round" opacity="0.4"/>` : '';
  const cupArt = A.place(A.cupSVG(cupItem, { liquor: filled ? liquor : null }, 60), cx, cy, cs, cs);
  return shadow(cx + cs / 2, 50) + shadow(140, 70) + art + cupArt + stream + (filled ? steam([mouth[0] - 12, mouth[0] + 12], mouth[1] - 12, e, rm, clamp((e - 1) / 1)) : '');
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

function toadStep(tea, cupItem, patina, nextPatina, e, rm) {
  const liquor = A.LIQUOR[tea.group];
  const wet = rm ? 1 : clamp((e - 0.9) / 0.8);
  const tz = [178, TOP - 2];
  const deg = rm ? 118 : 118 * ease(Math.min(1, e / 0.7));
  const cs = 124, cc = [288, 140];
  const lip = rot([cc[0] - cs * 0.28, cc[1] - cs * 0.1], cc, deg);
  let drops = '';
  if (!rm && e > 0.6) {
    for (let i = 0; i < 3; i++) {
      const u = (e - 0.6 - i * 0.28) / 0.6;
      if (u < 0 || u > 1) continue;
      const x = lip[0] + (tz[0] + 14 - lip[0]) * u, y = lip[1] + (tz[1] - 104 - lip[1]) * u * u;
      drops += `<path d="M${f(x)} ${f(y - 5)} q4 6 0 8 q-4 -2 0 -8z" fill="${liquor}"/>`;
    }
  }
  const splash = !rm && e > 1.1 && e < 2 ? `<ellipse cx="${tz[0] + 12}" cy="${tz[1] - 98}" rx="${f(6 + 14 * (e - 1.1))}" ry="${f(2 + 4 * (e - 1.1))}" fill="none" stroke="${liquor}" stroke-width="1.4" opacity="${f(0.8 * (1 - (e - 1.1) / 0.9))}"/>` : '';
  const p = patina + (nextPatina - patina) * wet;
  return `<g transform="translate(${tz[0]} ${tz[1]}) scale(1.8)">${toad(p, wet)}</g>${splash}
    <g transform="rotate(${f(deg)} ${cc[0]} ${cc[1]})">${A.place(A.cupSVG(cupItem, { liquor: null }, 60), cc[0] - cs / 2, cc[1] - cs / 2, cs, cs)}</g>${drops}`;
}

/** One step's scene, `e` seconds in. */
export function teaDaySVG(step, { tea, vessel, cup: cupItem, patina, nextPatina }, e, rm) {
  let g = table();
  if (step === 'intro') g += intro(tea);
  else if (step === 'leaves') g += shadow(195, 96) + leaves(tea, vessel, e, rm);
  else if (step === 'water') g += shadow(195, 96) + water(tea, vessel, e, rm);
  else if (step === 'cup') g += cup(tea, vessel, cupItem, e, rm);
  else if (step === 'toad') g += toadStep(tea, cupItem, patina, nextPatina, e, rm);
  return `<svg viewBox="${VIEWBOX}" xmlns="http://www.w3.org/2000/svg" overflow="visible">${g}</svg>`;
}
