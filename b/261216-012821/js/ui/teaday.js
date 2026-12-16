// One illustration per tap. Only the liquid and vessel move during the short pour.
import { TEAPOT_TIPS } from '../art/teapots.js';
import * as A from '../art/art.js';
import { JAR_BOTTOM } from '../art/teaart.js';
import { kettle, SPOUT, colors, surface, teaSurface, gaiwan, teapot } from './brew.js';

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

// ---- Dry leaves ---------------------------------------------------------------------------------
// A dense heap of the tea's own dry leaf, shaped as tea people know it (the user found the first one
// "sparse peas"): oolong rolled into dark balls (jasmine pearls pale), Da Hong Pao long twisted strips,
// Oriental Beauty open crinkled leaves with white tips, Long Jing flat blades, Mao Feng curved downy buds, white tea silvery buds, Bi Luo Chun tight curls, black tea dark twists with golden tips,
// pu'er broken chunks of cake. Seeded, so a picture never changes between taps.

const DRY = {
  ball: ['#33502A', '#3E5E30', '#2A4422', '#4A6A38', '#56763E'],
  roast: ['#4A3422', '#3A2818', '#5A4028', '#2E2014', '#664A2E'],
  beauty: ['#6A4A2A', '#8A6436', '#C8B49A', '#4A3220', '#A07A44'],
  pearl: ['#D8D4B0', '#C4C29A', '#E6E2C6', '#B0B088', '#EEEAD4'],
  flat: ['#8E9448', '#7C8640', '#A2A65A', '#6C7638', '#B4B26A'],
  silver: ['#D6D8CC', '#BEC2B0', '#E8E8DE', '#A8AE98', '#9AA488'],
  peony: ['#8A8E64', '#B4B496', '#6E7450', '#D2D2BE', '#9C9870'],
  curl: ['#4E6A3A', '#5E7A44', '#3E5A30', '#B8C0A0', '#6E8A4E'],
  black: ['#2E1E16', '#3A261A', '#241712', '#46301F', '#C8913A'],
  smoke: ['#241812', '#2E1F16', '#1C130E', '#382619', '#42301F'],
  strip: ['#3A2618', '#4A3020', '#2E1E12', '#56381F', '#62442A'],
  open: ['#7A4E2A', '#9A6434', '#5E3C22', '#B08048', '#D8CCB4'],
  sparrow: ['#6E7A3A', '#7E8A44', '#5E6A32', '#8E984E', '#D6DCC0'],
  shou: ['#3E2618', '#4A2E1E', '#33200F', '#5A3826', '#2A1A10'],
  sheng: ['#6E6C3E', '#7E7A48', '#5C5C34', '#8E8A5A', '#C8C8B0'],
};
function dryKind(tea) {
  if (!tea) return 'ball';
  if (tea.id === 'jasmine') return 'pearl';
  if (tea.id === 'yinzhen') return 'silver';
  if (tea.id === 'baimudan') return 'peony';
  if (tea.id === 'biluochun') return 'curl';
  if (tea.id === 'longjing') return 'flat';
  if (tea.id === 'maofeng') return 'sparrow';      // a curved bud-and-leaf with down, not flat like Long Jing
  if (tea.id === 'dahongpao') return 'strip';      // long dark twisted strips, as rock oolong is rolled
  if (tea.id === 'dongding') return 'roast';
  if (tea.id === 'beauty') return 'open';          // open, crinkled leaves in many colours, white tips
  if (tea.id === 'lapsang') return 'smoke';        // smoked black tea: no golden tips
  if (tea.group === 'black') return 'black';
  if (tea.group === 'puer') return tea.id === 'shou' ? 'shou' : 'sheng';
  return 'ball';
}
function seeded(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
}

/** One dry leaf at (x, y), size k (1 = on the board), of a kind; `lit` 0..1 from the heap's top light. */
function dryLeaf(kind, x, y, k, r, rnd, lit) {
  const pal = DRY[kind], c0 = pal[Math.floor(rnd() * (pal.length - 1))];
  const c = lit > 0 ? A.mix(c0, '#FFF4D8', 0.18 * lit) : A.shade(c0, 1 + 0.25 * lit);
  const dk = A.shade(c0, 0.6), at = `transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${f(k)})"`;
  switch (kind) {
    case 'ball': case 'roast': case 'pearl': case 'beauty': {
      const s = (kind === 'pearl' ? 3.3 : 3) * (0.75 + 0.5 * rnd());
      const tip = kind === 'beauty' && rnd() < 0.35 ? `<ellipse cx="${f(s * 0.6)}" cy="${f(-s * 0.4)}" rx="${f(s * 0.45)}" ry="${f(s * 0.3)}" fill="#E2D4BC"/>` : '';
      return `<g ${at}><ellipse rx="${f(s)}" ry="${f(s * 0.86)}" fill="${c}"/><path d="M${f(-s * 0.9)} ${f(s * 0.1)} A${f(s)} ${f(s * 0.86)} 0 0 0 ${f(s * 0.9)} ${f(s * 0.1)} Q0 ${f(s * 0.45)} ${f(-s * 0.9)} ${f(s * 0.1)}Z" fill="${dk}" opacity="0.7"/>`
        + `<path d="M${f(-s * 0.5)} ${f(-s * 0.1)} q${f(s * 0.5)} ${f(-s * 0.6)} ${f(s)} 0" fill="none" stroke="${dk}" stroke-width="0.5" opacity="0.8"/>${tip}`
        + `<circle cx="${f(-s * 0.35)}" cy="${f(-s * 0.4)}" r="${f(s * 0.28)}" fill="#fff" opacity="${f(0.12 + 0.18 * Math.max(0, lit))}"/></g>`;
    }
    case 'flat': case 'silver': case 'peony': {
      const L = (kind === 'silver' ? 9 : 11) * (0.75 + 0.5 * rnd()), W = kind === 'silver' ? 1.9 : kind === 'peony' ? 2.6 : 1.7;
      const fuzz = kind === 'silver' ? `<path d="M${f(-L / 2)} 0 Q0 ${f(-W)} ${f(L / 2)} 0" fill="none" stroke="#fff" stroke-width="0.7" opacity="0.65"/>` : '';
      return `<g ${at}><path d="M${f(-L / 2)} 0 Q0 ${f(-W)} ${f(L / 2)} 0 Q0 ${f(W)} ${f(-L / 2)} 0Z" fill="${c}"/><path d="M${f(-L / 2 + 0.8)} 0 L${f(L / 2 - 0.8)} 0" stroke="${dk}" stroke-width="0.45" opacity="0.8"/>${fuzz}</g>`;
    }
    case 'curl': {
      const s = 2.4 * (0.8 + 0.4 * rnd());
      return `<g ${at}><path d="M${f(-s)} 0 a${f(s)} ${f(s * 0.8)} 0 1 1 ${f(s * 1.6)} ${f(s * 0.5)} q${f(-s * 0.9)} ${f(s * 0.5)} ${f(-s * 1.3)} ${f(-s * 0.2)}" fill="none" stroke="${c}" stroke-width="${f(s * 0.75)}" stroke-linecap="round"/>`
        + (rnd() < 0.4 ? `<circle cx="${f(s * 0.3)}" cy="${f(-s * 0.3)}" r="${f(s * 0.35)}" fill="#E4E8D4" opacity="0.7"/>` : '') + '</g>';
    }
    case 'strip': {   // rock oolong: a long, twisted, roasted strip with a lit ridge
      const L = 13 * (0.75 + 0.5 * rnd()), W = 1.9;
      return `<g ${at}><path d="M${f(-L / 2)} 0 C${f(-L / 5)} ${f(-W * 1.6)} ${f(L / 5)} ${f(W * 1.4)} ${f(L / 2)} ${f(-W * 0.2)} C${f(L / 5)} ${f(W * 2.4)} ${f(-L / 5)} ${f(W * 0.6)} ${f(-L / 2)} 0Z" fill="${c}"/>`
        + `<path d="M${f(-L / 2 + 1)} ${f(-W * 0.2)} C${f(-L / 6)} ${f(-W * 1.1)} ${f(L / 6)} ${f(W * 0.5)} ${f(L / 2 - 1)} ${f(-W * 0.4)}" fill="none" stroke="#B08A5A" stroke-width="0.5" opacity="${f(0.3 + 0.3 * Math.max(0, lit))}"/></g>`;
    }
    case 'open': {    // Oriental Beauty: an open, crinkled leaf, brown to red, now and then a white-downed tip
      const L = 9 * (0.75 + 0.5 * rnd()), W = 2.6;
      const tip = rnd() < 0.4 ? `<path d="M${f(L * 0.2)} ${f(-W * 0.2)} Q${f(L * 0.45)} ${f(-W * 0.9)} ${f(L * 0.62)} ${f(-W * 0.1)}" fill="none" stroke="#EDE6D6" stroke-width="1.5" stroke-linecap="round"/>` : '';
      return `<g ${at}><path d="M${f(-L / 2)} 0 Q${f(-L / 4)} ${f(-W * 1.2)} 0 ${f(-W * 0.6)} Q${f(L / 4)} ${f(-W * 1.3)} ${f(L / 2)} 0 Q${f(L / 4)} ${f(W * 0.9)} 0 ${f(W * 0.5)} Q${f(-L / 4)} ${f(W * 1.1)} ${f(-L / 2)} 0Z" fill="${c}"/>`
        + `<path d="M${f(-L / 2 + 0.6)} 0 Q0 ${f(-W * 0.3)} ${f(L / 2 - 0.6)} 0" fill="none" stroke="${dk}" stroke-width="0.5" opacity="0.8"/>${tip}</g>`;
    }
    case 'sparrow': { // Mao Feng: a small curved bud with one leaf, slightly twisted, the bud downy
      const L = 8 * (0.75 + 0.5 * rnd()), W = 1.6;
      return `<g ${at}><path d="M${f(-L / 2)} ${f(W * 0.4)} Q${f(-L / 6)} ${f(-W * 1.6)} ${f(L / 2)} ${f(-W * 0.8)} Q${f(L / 8)} ${f(W * 0.6)} ${f(-L / 2)} ${f(W * 0.4)}Z" fill="${c}"/>`
        + `<path d="M${f(L * 0.18)} ${f(-W * 0.7)} Q${f(L * 0.36)} ${f(-W * 1.15)} ${f(L / 2)} ${f(-W * 0.8)}" fill="none" stroke="#E8ECD8" stroke-width="1.2" stroke-linecap="round" opacity="0.85"/>`
        + `<path d="M${f(-L / 2)} ${f(W * 0.4)} q${f(-1.2)} ${f(0.6)} ${f(-2)} ${f(0.2)}" fill="none" stroke="${dk}" stroke-width="0.6"/></g>`;
    }
    case 'black': case 'smoke': {
      const L = 9 * (0.75 + 0.5 * rnd()), W = 1.5;
      const gold = kind === 'black' && rnd() < 0.3 ? `<path d="M${f(L * 0.15)} ${f(-W * 0.2)} C${f(L * 0.3)} ${f(-W)} ${f(L * 0.4)} ${f(-W * 0.3)} ${f(L / 2)} ${f(-W * 0.3)}" fill="none" stroke="#D9A04A" stroke-width="1.4" stroke-linecap="round"/>` : '';
      return `<g ${at}><path d="M${f(-L / 2)} 0 C${f(-L / 6)} ${f(-W * 1.7)} ${f(L / 6)} ${f(W * 1.3)} ${f(L / 2)} ${f(-W * 0.3)} C${f(L / 6)} ${f(W * 2.3)} ${f(-L / 6)} ${f(W * 0.5)} ${f(-L / 2)} 0Z" fill="${c}"/>${gold}</g>`;
    }
    default: {   // pu'er: a broken chunk of pressed cake, leaves showing on it
      const s = 3.6 * (0.7 + 0.6 * rnd()), pts = [];
      for (let a = 0; a < 6; a++) { const ang = a * Math.PI / 3 + rnd() * 0.5, rr = s * (0.7 + 0.5 * rnd()); pts.push(`${f(Math.cos(ang) * rr)} ${f(Math.sin(ang) * rr * 0.7)}`); }
      const silver = kind === 'sheng' && rnd() < 0.4 ? `<path d="M${f(-s * 0.4)} ${f(-s * 0.1)} l${f(s * 0.8)} ${f(-s * 0.2)}" stroke="#E4E4D2" stroke-width="0.9" stroke-linecap="round"/>` : '';
      return `<g ${at}><path d="M${pts.join(' L')}Z" fill="${c}"/><path d="M${f(-s * 0.5)} ${f(s * 0.1)} q${f(s * 0.4)} ${f(-s * 0.3)} ${f(s * 0.9)} ${f(-s * 0.1)} M${f(-s * 0.3)} ${f(s * 0.35)} q${f(s * 0.3)} ${f(-s * 0.2)} ${f(s * 0.7)} 0" fill="none" stroke="${dk}" stroke-width="0.5" opacity="0.9"/>${silver}</g>`;
    }
  }
}
const flatKinds = new Set(['flat', 'silver', 'peony', 'black', 'smoke', 'strip', 'open', 'sparrow']);

/** A heap of dry leaves: a dark mound, then leaves over it from back to front, lit from above. */
function heap(tea, cx, cy, w, h, n, seed) {
  const kind = dryKind(tea), rnd = seeded(`${seed}/${kind}`), k = 1;
  const pal = DRY[kind];
  let g = `<path d="M${f(cx - w / 2)} ${f(cy)} C${f(cx - w * 0.34)} ${f(cy - h * 0.9)} ${f(cx + w * 0.34)} ${f(cy - h * 0.9)} ${f(cx + w / 2)} ${f(cy)} Q${f(cx)} ${f(cy + h * 0.14)} ${f(cx - w / 2)} ${f(cy)}Z" fill="${A.shade(pal[2], 0.55)}"/>`;
  const leaves = [];
  for (let i = 0; i < n; i++) {
    const u = rnd() * 2 - 1, x = cx + u * w * 0.47;
    const top = cy - h * 0.68 * (1 - u * u);
    const y = top + rnd() * (cy - top) * 0.92 + 1;
    const lit = 1 - 2 * (y - top) / Math.max(1, cy - top + 2);
    const r = flatKinds.has(kind) ? (rnd() * 2 - 1) * 35 + (rnd() < 0.5 ? 0 : 180) : rnd() * 360;
    leaves.push([y, x, r, lit]);
  }
  leaves.sort((a, b) => a[0] - b[0]);
  for (const [y, x, r, lit] of leaves) g += dryLeaf(kind, x, y, k, r, rnd, lit * 0.6);
  return g;
}

/** Dry leaves lying in the open vessel, filling its mouth, back to front. */
function spread(tea, sx, sy, rx, ry, n) {
  const kind = dryKind(tea), rnd = seeded(`vessel/${kind}`), list = [];
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 0.86;
    list.push([sy + Math.sin(a) * ry * d * 0.8, sx + Math.cos(a) * rx * d, flatKinds.has(kind) ? (rnd() * 2 - 1) * 30 : rnd() * 360]);
  }
  list.sort((p, q) => p[0] - q[0]);
  return list.map(([y, x, r]) => dryLeaf(kind, x, y, 1, r, rnd, 0.4 - 0.8 * (y - sy + ry) / (2 * ry))).join('');
}

/** A tea board (chahe): a long curved scoop of bamboo with a heap of dry leaves on it. */
function board(tea, cx, cy, w, heapN) {
  const h = w * 0.2, x0 = cx - w / 2, x1 = cx + w / 2;
  let g = `<ellipse cx="${cx}" cy="${f(cy + h * 0.55)}" rx="${f(w * 0.52)}" ry="${f(h * 0.4)}" fill="#000" opacity="0.3"/>
    <path d="M${f(x0)} ${f(cy)} Q${f(x0)} ${f(cy + h * 0.6)} ${f(x0 + w * 0.12)} ${f(cy + h * 0.6)} H${f(x1 - w * 0.12)} Q${f(x1)} ${f(cy + h * 0.6)} ${f(x1)} ${f(cy)} Z" fill="#A9814A"/>
    <path d="M${f(x0)} ${f(cy)} Q${f(cx)} ${f(cy - h * 0.55)} ${f(x1)} ${f(cy)} Q${f(cx)} ${f(cy + h * 0.5)} ${f(x0)} ${f(cy)}Z" fill="#D8B878"/>
    <path d="M${f(x0 + w * 0.06)} ${f(cy)} Q${f(cx)} ${f(cy + h * 0.36)} ${f(x1 - w * 0.06)} ${f(cy)}" fill="none" stroke="#B8945A" stroke-width="1.2"/>
    <path d="M${f(x0 + w * 0.1)} ${f(cy - h * 0.12)} Q${f(cx)} ${f(cy - h * 0.42)} ${f(x1 - w * 0.1)} ${f(cy - h * 0.12)}" fill="none" stroke="#EFD9A4" stroke-width="1" opacity="0.8"/>`;
  if (heapN) g += heap(tea, cx, cy + h * 0.05, w * 0.7, h * (heapN > 40 ? 1.5 : 0.9), heapN, `board${w}`);
  return g;
}

function steam(xs, y0, o = 0.4) {
  return `<path class="infusion-steam" d="${xs.map((x) => `M${x} ${f(y0)} q-8 -14 0 -26 q8 -12 0 -24`).join(' ')}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="${o}"/>`;
}

/** The tea of the day: its package, and a heap of its dry leaves on the board in front. */
function intro(tea) {
  const jw = 116, jh = 145;
  const jar = A.place(A.jarSVG(tea, { size: 40 }), 70, f(TOP - (JAR_BOTTOM[tea.jar.shape] || 47) / 50 * jh), jw, jh);
  return shadow(128, 56) + jar + board(tea, 250, TOP + 2, 150, 210);
}

/** A pinch of leaves in the vessel, the board beside it with what's left. */
function leaves(tea, vessel) {
  const v = vesselOpen(vessel);
  const [sx, sy, rx, ry] = surface(vessel);
  let pile = `<ellipse cx="${f(sx)}" cy="${f(sy)}" rx="${f(rx)}" ry="${f(ry)}" fill="#2B1C12"/>`;
  pile += spread(tea, sx, sy, rx, ry, 110);
  return shadow(195, 96) + v.body + pile + v.lid + board(tea, vessel.art.teapot ? 318 : 62, TOP + 34, 96, 30);
}

// Two expanding rings, drawn once. The CSS clock also handles interrupted pours.
function stream([x,y], [cx,cy], color, radius) {
  const bend = x < cx-10 ? 22 : 6;
  const d = `M${x} ${y} Q${cx+bend} ${y+22} ${cx} ${cy}`;
  return `<g class="tea-stream" fill="none" stroke-linecap="round">
    <path d="${d}" stroke="${color}" stroke-width="5.2" opacity=".92"/>
    <path d="${d}" stroke="#fff9cd" stroke-width="1.45" stroke-dasharray="16 7 28 9" class="flow-light"/>
    <g transform="translate(${cx} ${cy})">
      <ellipse class="tea-wave" rx="${radius}" ry="${radius*.195}" stroke="#fff6cd" stroke-width="1.45"/>
      <ellipse class="tea-wave echo" rx="${radius*.83}" ry="${radius*.17}" stroke="#fff9df" stroke-width="1.2"/>
    </g></g>`;
}
function water(tea, vessel) {
  const v = vesselOpen(vessel);
  const surf = surface(vessel);
  return shadow(195,96) + `<g class="tea-kettle">${kettle(1)}</g>` + v.body
    + teaSurface(tea,surf,10,0,true,'tdLiquor') + v.lid
    + steam([156,196,236],surf[1]-18)
    + stream(SPOUT,surf,'#a8e0f6',surf[2]*.73);
}

/** The vessel with its lid on, standing, smaller, at the left. */
function closed(vessel, origin) {
  const lift = art => `<g class="tea-tilt" style="${origin}">${art}</g>`;
  if (vessel.art.teapot) {
    const s = 2.3, w = 80 * s, h = 64 * s;
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(vessel.art.clay.slice(i, i + 2), 16));
    const clay = 0.3 * r + 0.59 * g + 0.11 * b < 70 ? A.mix(vessel.art.clay, '#8E7E72', 0.32) : vessel.art.clay;   // dark clay lifted, as in the first brew
    return lift(A.place(A.teapotSVG(vessel.art.teapot, clay, 80), 14, f(TOP - 60 * s), w, h));
  }
  const g = gaiwan(vessel.art.icon === 'dragongaiwan' || vessel.id === 'dragonGaiwan');
  const s = 0.62;
  const group = art => `<g transform="translate(118 ${TOP}) scale(${s}) translate(-195 -318)">${art}</g>`;
  return group(g.saucer) + lift(group(g.bowl + g.closedLid));
}

/** The tea in the first cup, large, with steam; the vessel beside it. */
function cup(tea, vessel, cupItem) {
  const cs = 160, cx = 196, cy = TOP - cs * 0.82;
  const liquor = A.liquorOf(tea);
  const tip = TEAPOT_TIPS[vessel.art.teapot];
  const px = tip ? 14 + tip[0]*2.3 : 118 + (53-30)*4.1*.62;
  const py = tip ? TOP + (tip[1]-60)*2.3 : TOP + (101 + 27*4.1 - 318)*.62;
  const [,rim,rx] = A.CUP_OUTLINE[cupItem.shape];
  const surfaceY = cy + (rim+.5)*cs/60;
  const origin = `transform-origin:${px}px ${py}px;--lift-x:${236-px}px;--lift-y:${149-py}px`;
  return shadow(118,66) + closed(vessel,origin) + shadow(276,54)
    + A.place(A.cupSVG(cupItem,{liquor},60),cx,cy,cs,cs)
    + steam([262,290],surfaceY-6) + stream([236,149],[276,surfaceY],liquor,rx*1.95);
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
  const liquor = A.liquorOf(tea);
  const tz = [170, TOP - 2];
  const drops = [[-10, -44], [14, -40], [-30, -28], [30, -24]].map(([x, y]) => `<g class="last-drop"><path d="M${f(tz[0] + x * 1.8)} ${f(tz[1] + y * 1.8 - 4)} q3 4.5 0 6 q-3 -1.5 0 -6z" fill="${liquor}" opacity="0.9"/><circle cx="${f(tz[0] + x * 1.8 - 0.8)}" cy="${f(tz[1] + y * 1.8)}" r="0.9" fill="#fff" opacity="0.8"/></g>`).join('');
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
