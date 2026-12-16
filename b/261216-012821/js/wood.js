// Wood on the terrace (Dec 8, 2026, home-screen step 2 toward the picture ChatGPT drew; vector only).
// Rewrites the terrace's front art as it is mounted, like js/valley.js: the deck becomes narrow boards
// in the design's perspective (they meet at 195, 508, as the design's lines do), each a slightly
// different shade, with staggered end joints, fine grain and now and then a knot, a lit edge on every
// board; the red railing gets a lit top and shaded undersides, its balusters a lit side; the ceiling's
// beams a lit lower edge, a shadow above and grain. Coordinates are the scene's 390×844. Seeded.

const C = {
  day: {
    boards: ['#74492D', '#82573A', '#6C4329', '#8A6242', '#7A4F32'], gap: '#4E301C', lit: '#C8925E', grain: '#5E3A22', knot: '#4E2E1A',
    rail: '#7E2A1A', railLit: '#C4533A', railDark: '#4E160C', post: '#8E321F', postLit: '#B8472E',
    beam: '#3A2416', beamLit: '#5E3C26', beamDark: '#1E120A', beamGrain: '#2E1C10',
  },
  night: {
    boards: ['#673b19', '#754a25', '#603717', '#825629', '#73421c'], gap: '#3A2414', lit: '#8A6244', grain: '#44291A', knot: '#3A2214',
    rail: '#4E1A10', railLit: '#7A2C1C', railDark: '#2E0C06', post: '#5A1E12', postLit: '#74301E',
    beam: '#241510', beamLit: '#3A2418', beamDark: '#100806', beamGrain: '#1C100A',
  },
};

const f = (v) => +v.toFixed(1);

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The deck: from the railing's foot (y 604) to the bottom (844), lines meeting at the design's
// vanishing point. A board line is named by its x at the back edge.
const VX = 195, VY = 508, TOP = 604, BOT = 844, W = 11;
const xAt = (x0, y) => VX + (x0 - VX) * (y - VY) / (TOP - VY);
/** Depth (1 at the back edge, smaller toward you) to y, and back. */
const yOf = (z) => VY + (TOP - VY) / z;

function deck(c, r, k) {
  const quad = (a, b, y0, y1) => `M${f(xAt(a, y0))} ${f(y0)} L${f(xAt(b, y0))} ${f(y0)} L${f(xAt(b, y1))} ${f(y1)} L${f(xAt(a, y1))} ${f(y1)}Z`;
  const tone = c.boards.map(() => '');
  let gaps = '', lits = '', grain = '', knots = '', joints = '';
  const zFront = (TOP - VY) / (BOT - VY);
  for (let i = -19; i <= 18; i++) {
    const a = VX + i * W, b = a + W;
    // The board in pieces between end joints, each piece its own shade.
    let z = 1 + r() * 0.3;
    let y0 = TOP;
    while (y0 < BOT) {
      z -= 0.32 + r() * 0.12;
      const y1 = Math.min(BOT, z <= zFront ? BOT : yOf(z));
      tone[Math.floor(r() * tone.length)] += quad(a, b, y0, y1);
      if (y1 < BOT) joints += `M${f(xAt(a, y1))} ${f(y1)} L${f(xAt(b, y1))} ${f(y1)}`;
      // A knot now and then, sized by depth.
      if (r() < 0.16) {
        const ky = y0 + (y1 - y0) * (0.3 + r() * 0.4), s = (ky - VY) / (TOP - VY);
        const kx = xAt(a + W * (0.3 + r() * 0.4), ky);
        knots += `<ellipse cx="${f(kx)}" cy="${f(ky)}" rx="${f(1.1 * s)}" ry="${f(0.5 * s)}"/>`;
        grain += `M${f(kx - 2.4 * s)} ${f(ky - 0.4 * s)} Q${f(kx)} ${f(ky - 1.6 * s)} ${f(kx + 2.4 * s)} ${f(ky - 0.4 * s)}`;
      }
      y0 = y1;
    }
    gaps += `M${f(a)} ${TOP} L${f(xAt(a, BOT))} ${BOT}`;
    // The lit edge just inside the board's left side.
    lits += `M${f(a + 0.5)} ${TOP} L${f(xAt(a + 0.5, BOT) + 0.6)} ${BOT}`;
    // Grain: two or three long thin lines along the board, broken.
    const n = 2 + (r() < 0.5 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const g = a + W * (0.22 + 0.56 * (k + r() * 0.6) / n);
      grain += `M${f(g)} ${TOP} L${f(xAt(g, BOT))} ${BOT}`;
    }
  }
  // Darker far off, a little lighter toward you, as the design's gradient.
  return `<defs><clipPath id="${k}Deck"><rect y="${TOP}" width="390" height="${BOT - TOP}"/></clipPath>
      <linearGradient id="${k}Depth" x1="0" y1="${TOP}" x2="0" y2="${BOT}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#2A160A" stop-opacity="0.28"/><stop offset="0.45" stop-color="#2A160A" stop-opacity="0"/><stop offset="1" stop-color="#E0A46A" stop-opacity="0.14"/></linearGradient></defs>
    <g clip-path="url(#${k}Deck)">
      ${tone.map((d, i) => `<path d="${d}" fill="${c.boards[i]}"/>`).join('')}
      <rect y="${TOP}" width="390" height="${BOT - TOP}" fill="url(#${k}Depth)"/>
      <path d="${grain}" fill="none" stroke="${c.grain}" stroke-width="0.6" stroke-dasharray="26 7 14 5" opacity="0.32"/>
      <g fill="${c.knot}" opacity="0.5">${knots}</g>
      <path d="${lits}" fill="none" stroke="${c.lit}" stroke-width="0.8" opacity="0.32"/>
      <path d="${joints}" fill="none" stroke="${c.gap}" stroke-width="1" opacity="0.75"/>
      <path d="${gaps}" fill="none" stroke="${c.gap}" stroke-width="1.3"/>
    </g>`;
}

function railing(c) {
  const xs = [78, 104, 130, 156, 182, 208, 234, 260, 286, 312];
  const lit = xs.map((x) => `M${x - 2.2} 555 v31`).join(' '), dark = xs.map((x) => `M${x + 2.2} 555 v31`).join(' ');
  return `<path d="${xs.map((x) => `M${x} 555 v31`).join(' ')}" stroke="${c.post}" stroke-width="6"/>`
    + `<path d="${lit}" stroke="${c.postLit}" stroke-width="1.2" opacity="0.8"/><path d="${dark}" stroke="${c.railDark}" stroke-width="1.2" opacity="0.6"/>`
    + `<path d="${xs.map((x) => `M${x - 3} 556.5 h6`).join(' ')}" stroke="${c.railDark}" stroke-width="2" opacity="0.5"/>`
    + `<rect x="62" y="546" width="266" height="9" rx="2" fill="${c.rail}"/>`
    + `<path d="M64 547.4 H326" stroke="${c.railLit}" stroke-width="1.4" stroke-linecap="round" opacity="0.85"/>`
    + `<path d="M63 554.4 H327" stroke="${c.railDark}" stroke-width="1.2" opacity="0.7"/>`
    + `<rect x="62" y="584" width="266" height="7" fill="${c.rail}"/>`
    + `<path d="M62 584.7 H328" stroke="${c.railLit}" stroke-width="1.1" opacity="0.7"/><path d="M62 590.4 H328" stroke="${c.railDark}" stroke-width="1.1" opacity="0.7"/>`;
}

function beams(c, r) {
  let grain = '';
  for (const y of [36, 78, 120]) {
    for (let k = 0; k < 3; k++) {
      const gy = y - 4 + k * 3.6 + r() * 1.2;
      let x = -10 + r() * 30;
      while (x < 390) { const len = 40 + r() * 90; grain += `M${f(x)} ${f(gy)} h${f(len)}`; x += len + 8 + r() * 30; }
    }
  }
  return `<path d="M0 36 H390 M0 78 H390 M0 120 H390" stroke="${c.beam}" stroke-width="12"/>`
    + `<path d="${grain}" stroke="${c.beamGrain}" stroke-width="0.7" opacity="0.8"/>`
    + `<path d="M0 41.4 H390 M0 83.4 H390 M0 125.4 H390" stroke="${c.beamLit}" stroke-width="1.2" opacity="0.9"/>`
    + `<path d="M0 29 H390 M0 71 H390 M0 113 H390" stroke="${c.beamDark}" stroke-width="2.4" opacity="0.8"/>`;
}

/** The terrace's front art with wood on the deck, railing and beams. `night` picks the colours. */
export function woodFront(svg, night) {
  const c = night ? C.night : C.day, r = rng(11);
  let s = svg;
  s = s.replace(/<path d="M0 36 H390 M0 78 H390 M0 120 H390" stroke="#[0-9A-F]+" stroke-width="12" \/>/, beams(c, r));
  s = s.replace(/<path d="M78 555 v31[^>]*\/><rect x="62" y="546"[^>]*\/><rect x="62" y="584"[^>]*\/>/, railing(c));
  s = s.replace(/<rect y="604" width="390" height="240"[^>]*\/><path d="M128 604 L-40 844[^>]*\/>/, deck(c, r, night ? 'wn' : 'wd'));
  return s;
}

// A darker, redder walnut on Victoria Peak.
export function walnut(night) {
  const boards = night ? ['#543020','#603923','#4e291c','#693c24','#583120']
    : ['#81452e','#955535','#733e2c','#965b40','#844a33'];
  return deck({ ...(night ? C.night : C.day), boards }, rng(13), night ? 'hkN' : 'hkD');
}
