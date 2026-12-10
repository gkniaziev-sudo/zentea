// A teapot of the player's own, in bright colours (Dec 9, 2026, the user: "less realism, more colour"; the
// first Yixing parts read as ugly handles and spouts). Cartoon in the manner of Bun: clean shapes
// with a soft dark outline, a glossy round shading lit from the upper left and a crisp highlight. The body is
// a lump of clay the finger shapes: six radii at fixed heights and a height (`body: { r, h }`), so any pull
// is just new numbers; the spout, handle, lid and knob fit any body and each has a colour of its own.
// Units: the body's base at y 0, its axis at x 0; `craftPotShapes` fits it into the vessel's 80×64 box.

const num = (v) => +(+v).toFixed(2);
const op = (o) => (o == null || o === 1 ? '' : ` opacity="${o}"`);
const P = (d, fill, o) => `<path d="${d}" fill="${fill}"${op(o)}/>`;
const S = (d, stroke, w, o, cap = 'round') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${num(w)}" stroke-linecap="${cap}" stroke-linejoin="round"${op(o)}/>`;
const E = (cx, cy, rx, ry, fill, o, rot) => `<ellipse cx="${num(cx)}" cy="${num(cy)}" rx="${num(rx)}" ry="${num(ry)}" fill="${fill}"${op(o)}${rot ? ` transform="rotate(${num(rot)} ${num(cx)} ${num(cy)})"` : ''}/>`;
const C = (cx, cy, r, fill, o) => `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${fill}"${op(o)}/>`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (p) => '#' + p.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const pa = rgb(a), pb = rgb(b); return toHex(pa.map((v, i) => v + (pb[i] - v) * t)); };
const shade = (h, f) => toHex(rgb(h).map((v) => v * f));
const pt = (q) => `${num(q[0])} ${num(q[1])}`;
let uid = 0;

// ------------------------------------------------------------------ colours and parts

/** The colours, bright glazes and two clays. Gold has a metal gradient of its own. */
// a little calmer than the first bright set (Dec 10, 2026: the experts' review, and the user found them too cartoonish)
export const COLOURS = {
  // glazes of the tea world, not a paint box (Dec 10, 2026, the user: the kiln's pottery looked like another
  // game): ivory, rice yellow, persimmon, peach bloom, oxblood, Jun rose and purple, lavender, Ru sky, cobalt,
  // peacock green, celadon, plum green, iron rust, tenmoku, black and gold. The ids stay, so saves keep theirs.
  milk: '#EFE6D2', butter: '#D8B65A', apricot: '#C97A3C', coral: '#D48876', cherry: '#A3302B', rose: '#C07A90',
  plum: '#7E4C77', lilac: '#9A8DBE', sky: '#8FBCC2', cobalt: '#2E4C8E', teal: '#2F8680', mint: '#A9C8A2',
  leaf: '#6B9757', clay: '#9C5233', cocoa: '#5B3A2A', ink: '#25212B', gold: '#D9A441',
}
const hex = (c) => COLOURS[c] || (/^#[0-9a-f]{6}$/i.test(c || '') ? c : COLOURS.clay);

/** The six heights the radii stand at, base to neck, as shares of the body's height. */
export const RING_AT = [0.08, 0.26, 0.45, 0.64, 0.83, 1];
export const LIMITS = { r: [5, 30], h: [16, 44], neck: [6, 16] };

/** The lumps to start from: the finger shapes them after. */
export const BODIES = {
  round: { name: 'Round', r: [15, 21.5, 24, 23, 19, 11], h: 31 },
  squat: { name: 'Squat', r: [18, 25, 27.5, 26, 19.5, 12], h: 24, tex: 'segments' },
  pear: { name: 'Pear', r: [14, 19.5, 20, 16.5, 11.5, 8], h: 36 },
  drum: { name: 'Drum', r: [22, 23.4, 23.6, 23.4, 22, 13], h: 29 },
  bell: { name: 'Bell', r: [24.5, 23.5, 19.5, 15.5, 12, 9.5], h: 32 },
  tall: { name: 'Tall', r: [15, 17.5, 18.5, 18.5, 16.5, 10.5], h: 41 },
  gourd: { name: 'Gourd', r: [15, 21, 18, 11, 13.5, 8.5], h: 39 },
  egg: { name: 'Egg', r: [12, 18.5, 21, 21, 17, 9.5], h: 37 },
  // the shop's Yixing shapes, from the first kilns (the user liked them; added, not swapped)
  xishi: { name: 'Xi Shi', r: [19, 22.8, 23.3, 21.9, 18.5, 11], h: 33 },
  shipiao: { name: 'Shi Piao', r: [25, 22.1, 18.7, 15.1, 11.8, 8.6], h: 31.6 },
  fanggu: { name: 'Fang Gu', r: [22.4, 26.4, 27.9, 27.3, 23.9, 14.6], h: 26.4 },
  panhu: { name: 'Pan Hu', r: [16.2, 19.8, 21.3, 20.3, 18.2, 12.4], h: 35.4 },
  bamboo: { name: 'Bamboo', r: [21.6, 21.7, 21.8, 21.7, 21.6, 13.4], h: 34, tex: 'bamboo' },
  lotus: { name: 'Lotus', r: [19.3, 22.6, 23.4, 22.5, 19.8, 11.4], h: 28.8, tex: 'petals' },
  duoqiu: { name: 'Three balls', r: [14.2, 18.5, 20.5, 19.8, 17.2, 10], h: 30.6 },
};

/** Spouts. The main five are the shop teapots' own spouts, one to one (Dec 10, 2026, the user's call), copied
 *  from js/art/teapots.js in its 80×64 units: `path` the outline, `tip` its mouth [cx, cy, rx, ry, rotation],
 *  `at` where it meets the body [x, y] and `R` that pot's body radius, `share` the height it grows from. The
 *  kiln sets `at` on its own body's outline at that height and scales the spout by the body's width against
 *  `R` (within a quarter either way), so on its own body each is the shop pot's spout exactly. The ids stay,
 *  so saves keep theirs. Swan and Trumpet are drawn as tubes, as before: `root`, the share of the height it
 *  grows from; `reach`, how far out; `w` the widths [bulb, neck, tip]; `bulb`, how far along the bulb runs;
 *  `line` from the root R (on the body's outline) to the tip T. */
export const SPOUTS = {
  curve: { name: 'Xi Shi', share: 0.51, at: [61, 41.2], R: 23,
    path: 'M56.6 36 C61.6 35.2 65.4 31.8 68.4 26.6 L73 29.2 C70.6 35.4 66 41.6 58.2 46.4Z', tip: [70.7, 27.9, 2.6, 1, 29.5] },
  straight: { name: 'Shi Piao', share: 0.46, at: [57.4, 43], R: 23,
    path: 'M51.6 38.6 L64.4 31 C65.8 30.2 67.4 29.8 68.4 30.2 L70 33.2 C68.4 34.4 62.4 40.6 56.6 47.4Z', tip: [69.2, 31.7, 1.8, 0.9, 62] },
  long: { name: 'Fang Gu', share: 0.54, at: [65.8, 44.2], R: 28,
    path: 'M61.6 40 C66 39 69 36.2 71 32 L75.2 34.2 C73.2 40.4 69 45.4 63 48.4Z', tip: [73.1, 33.1, 2.4, 1, 27.6] },
  stubby: { name: 'Pan Hu', share: 0.59, at: [58.8, 37.6], R: 21,
    path: 'M55 33.6 L66 24.8 C67 24 68.6 24 69.4 24.8 L70.8 27.6 C70.2 28.4 66.6 31.4 58.4 41.6Z', tip: [70.1, 26.2, 1.6, 0.8, 63] },
  bamboo: { name: 'Bamboo', share: 0.35, at: [59.4, 47.2], R: 21.6, nodes: 'M62.6 37.6 L65.2 39.8 M67.8 31.6 L70.2 33.6',
    path: 'M55 44.4 L69.4 27.4 C70.2 26.4 71.8 26.4 72.6 27.2 L74 28.8 C74.4 29.6 74.2 30.6 73.4 31.2 L59.6 50Z', tip: [71.9, 28.4, 2.5, 1, 40] },
  swan: { name: 'Swan', root: 0.32, reach: 12.5, w: [14.5, 6.2, 5.4], bulb: 0.48, line: (R, T) => [R, [R[0] + 7, R[1] - 0.4], [R[0] + 10.4, (R[1] + T[1]) / 2 + 1.4], [T[0] - 3.6, T[1] + 2.2], T] },
  trumpet: { name: 'Trumpet', root: 0.4, reach: 12, w: [14.5, 6.2, 5.2], bulb: 0.5, flare: 2.4, line: (R, T) => [R, [R[0] + 7, R[1] - 1.4], [T[0] - 3.4, T[1] + 3.6], T] },
};

/** Handles, on the left, thin and finished at their ends like the ChatGPT sheet: a loop with a ball at its
 *  foot, an ear ending in a curl, a ring, an angular one, a side handle. (A bamboo arch over the top was
 *  taken out, the user's call: it doesn't suit pots this small.)
 *  `at`: the shares of the height they join at; `w`: the stroke's width. */
export const HANDLES = {
  loop: { name: 'Loop', at: [0.8, 0.26], w: 3 },
  ear: { name: 'Ear', at: [0.84, 0.3], w: 3 },
  round: { name: 'Ring', at: [0.55], w: 2.8 },
  square: { name: 'Square', at: [0.76, 0.3], w: 2.9 },
  stick: { name: 'Stick', at: [0.56], w: [6.2, 7.4] },
  // the earlier ones, back by the user's wish
  crescent: { name: 'Crescent', at: [0.78, 0.3], w: 3.2 },
  inverted: { name: 'Inverted ear', at: [0.84, 0.36], w: 3 },
  triangle: { name: 'Triangle', at: [0.7, 0.14], w: 3 },
  bamboo: { name: 'Bamboo', at: [0.78, 0.28], w: 3.4, nodes: true },
};

/** Cups of one's own (Dec 10, 2026, the user's idea: "then cups can be made too"): Chinese tea bowls, so no
 *  handles (the user's call; a loop, a ring and two ears were drawn and dropped). The same lump of clay with
 *  six radii, the last one the rim, open at the top with the tea inside. Smaller than a teapot, and a rim as
 *  wide as the cup's widest. After the real shapes of Chinese tea cups. */
export const CUP_LIMITS = { r: [4, 26], h: [10, 32], rim: [8, 26] };
export const CUP_BODIES = {
  tulip: { name: 'Tulip', r: [8.5, 12.5, 15, 16.5, 17.6, 19.2], h: 21 },
  bowl: { name: 'Bowl', r: [9.5, 16.5, 19.5, 21, 21.8, 22.2], h: 13.5 },
  bell: { name: 'Bell', r: [8.5, 10.6, 12, 13.6, 16.4, 20.6], h: 21 },
  cylinder: { name: 'Cylinder', r: [14.4, 15, 15.1, 15.1, 15.1, 15.4], h: 21 },
  cone: { name: 'Hat', r: [5.6, 9.6, 13.6, 17.4, 20.6, 22.6], h: 16 },
  round: { name: 'Round', r: [10.6, 15.6, 17.8, 18.2, 17.4, 15.6], h: 19 },
  tall: { name: 'Aroma cup', r: [8.4, 9.6, 10.4, 10.8, 11.2, 11.8], h: 27 },
  lotus: { name: 'Lotus', r: [9, 14.6, 17.6, 19.2, 20.2, 21.2], h: 16.5, tex: 'petals' },
  barrel: { name: 'Barrel', r: [12.4, 15.4, 16.4, 16.4, 15.4, 13.4], h: 20, tex: 'bamboo' },
};
export function cleanCupBody(b) {
  const base = CUP_BODIES[b?.preset] || CUP_BODIES.tulip;
  const r = Array.from({ length: 6 }, (_, i) => {
    const v = +(b?.r?.[i] ?? base.r[i]);
    const [lo, hi] = i === 5 ? CUP_LIMITS.rim : CUP_LIMITS.r;
    return Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : base.r[i]));
  });
  const h = Math.max(CUP_LIMITS.h[0], Math.min(CUP_LIMITS.h[1], +(b?.h ?? base.h) || base.h));
  return { r, h };
}
export const cupBodyOf = (id) => ({ r: [...(CUP_BODIES[id] || CUP_BODIES.tulip).r], h: (CUP_BODIES[id] || CUP_BODIES.tulip).h });
/** Tea in a cup, by kind; a cup on the bench is empty. */
export const CUP_TEA = { green: '#C9C25A', oolong: '#D9A441', black: '#A8481E', puer: '#5A2A14', white: '#E8D48A' };

/** Textures pressed or carved into the body while it's shaped (the user, Dec 10, 2026: "pick a texture when
 *  shaping: petals like our lotus pot, segments like a tangerine, lines, and so on"). Any body takes any; the
 *  squat, bamboo and lotus shapes come with their own. Relief only: a shadow and a lit edge, in the body's
 *  own colour, so a glaze or paint goes over it. */
export const TEXTURES = {
  none: { name: 'Smooth' }, petals: { name: 'Petals' }, segments: { name: 'Segments' }, lines: { name: 'Lines' },
  bamboo: { name: 'Bamboo' }, flutes: { name: 'Fluting' }, twist: { name: 'Twist' }, dimples: { name: 'Hammered' },
  waves: { name: 'Waves' },
};
function textureArt(kind, { h, rAt, maxR, r, pb }) {
  if (!kind || kind === 'none') return '';
  const g = Math.max(0.5, pb.g), D = pb.deep, W = '#fff';
  const relief = (dk, lt, w = 0.9, od = 0.5, ol = 0.35) => S(dk, D, w, od) + S(lt, W, w * 0.75, ol * g);
  // a line up the body at an angle round it (0 faces us), following the outline; `turn` twists it with height
  const meridian = (th0, turn = 0, dx = 0) => {
    let d = '', on = false;
    for (let i = 0; i <= 14; i++) {
      const sh = 0.02 + 0.96 * i / 14, y = -h * sh, th = th0 + turn * sh;
      if (Math.abs(th) > 1.5) { on = false; continue; }
      d += `${on ? 'L' : 'M'}${num(Math.sin(th) * rAt(y) + dx)} ${num(y)} `; on = true;
    }
    return d;
  };
  // a ring round the body at a share of its height, as the front of an ellipse
  const ring = (sh, dy = 0) => { const y = -h * sh, R = rAt(y) + 0.2; return `M${num(-R)} ${num(y + dy)} A${num(R)} ${num(R * 0.22)} 0 0 0 ${num(R)} ${num(y + dy)}`; };
  let dk = '', lt = '';
  switch (kind) {
    case 'segments': {
      // a tangerine's segments: deep grooves, each segment lit along its left
      let soft = '';
      for (let k = -3; k <= 3; k++) { const th = (k + 0.5) * Math.PI / 4; if (Math.abs(th) < 1.5) { dk += meridian(th); lt += meridian(th - 0.2); soft += meridian(th + 0.1); } }
      return S(soft, D, 3.2, 0.16) + relief(dk, lt, 1.2, 0.6, 0.45);
    }
    case 'flutes': {
      for (let k = -5; k <= 5; k++) { const th = (k + 0.5) * Math.PI / 10; dk += meridian(th); lt += meridian(th - 0.07); }
      return relief(dk, lt, 0.55, 0.42, 0.32);
    }
    case 'twist': {
      for (let k = -6; k <= 6; k++) { const th = k * Math.PI / 6 - 0.6; dk += meridian(th, 1.3); lt += meridian(th - 0.1, 1.3); }
      return relief(dk, lt, 0.75, 0.48, 0.34);
    }
    case 'lines': {
      for (let sh = 0.14; sh < 0.92; sh += 0.11) { dk += ring(sh); lt += ring(sh, 0.55); }
      return relief(dk, lt, 0.5, 0.45, 0.3);
    }
    case 'bamboo': {
      for (const sh of [0.32, 0.7]) { dk += ring(sh); lt += ring(sh, -0.9); }
      return S(dk, D, 2.6, 0.55) + S(lt, W, 0.8, 0.4 * g);
    }
    case 'waves': {
      for (const sh of [0.26, 0.5, 0.74]) {
        const y0 = -h * sh, R = rAt(y0);
        let a = '', b = '';
        for (let i = 0; i <= 36; i++) { const th = -1.5 + 3 * i / 36, x = Math.sin(th) * R, y = y0 + R * 0.22 * Math.cos(th) + 1.3 * Math.sin(th * 7); a += `${i ? 'L' : 'M'}${num(x)} ${num(y)} `; b += `${i ? 'L' : 'M'}${num(x)} ${num(y - 0.8)} `; }
        dk += a; lt += b;
      }
      return relief(dk, lt, 0.8, 0.5, 0.35);
    }
    case 'dimples': {
      // hammered: a dimple catches light on its lower right, shadow on its upper left
      let o = '';
      for (let row = 0; row < 7; row++) {
        const sh = 0.1 + row * 0.13, y = -h * sh, R = rAt(y);
        for (let k = -4; k <= 4; k++) {
          const th = (k + (row % 2) * 0.5) * 0.36;
          if (Math.abs(th) > 1.3) continue;
          const x = Math.sin(th) * R, c = Math.cos(th), rr = Math.min(2, R * 0.09);
          o += E(x - 0.25, y - 0.25, rr * c, rr * 0.8, D, 0.26) + E(x + 0.35 * c, y + 0.4, rr * 0.55 * c, rr * 0.35, W, 0.32 * g);
        }
      }
      return o;
    }
    case 'petals': {
      const N = 7, top = -h * 0.5;
      for (let i = 0; i <= N; i++) {
        const f = -1 + 2 * i / N, x = f * maxR * 0.98, w = maxR / N * 1.05 * Math.cos(f * 1.1);
        dk += `M${num(x - w)} -0.5 Q${num(x - w * 0.9)} ${num(top * 0.7)} ${num(x)} ${num(top)} Q${num(x + w * 0.9)} ${num(top * 0.7)} ${num(x + w)} -0.5`;
        lt += `M${num(x - w * 0.5)} -1.5 Q${num(x - w * 0.45)} ${num(top * 0.6)} ${num(x - 0.3)} ${num(top + 1.5)}`;
      }
      return S(dk, D, 0.9, 0.6) + S(lt, W, 0.6, 0.35 * g);
    }
  }
  return '';
}

/** Lids, on the neck: how high the dome rises, and the brim. */
export const LIDS = {
  dome: { name: 'Dome', dome: 5 },
  flat: { name: 'Flat', dome: 2.4 },
  tall: { name: 'Tall', dome: 9.5 },
  hat: { name: 'Hat', dome: 5.6, brim: 3.6 },
  flower: { name: 'Flower', dome: 4.6, brim: 2.6, petals: 9 },
};

/** Knobs on the lid, and their heights. */
export const KNOBS = {
  ball: { name: 'Ball', h: 7.2 }, button: { name: 'Button', h: 3 }, bud: { name: 'Bud', h: 8.6 },
  flower: { name: 'Flower', h: 9 }, ring: { name: 'Ring', h: 6.6 }, bun: { name: 'Bun', h: 10.4 },
  // little figures, after the ChatGPT sheet (Dec 10, 2026): clay like any knob until given a colour
  frog: { name: 'Frog', h: 10 }, cat: { name: 'Sleeping cat', h: 8 }, bird: { name: 'Bird', h: 10 },
  panda: { name: 'Panda', h: 11.6 }, koi: { name: 'Koi', h: 9 }, mushroom: { name: 'Mushroom', h: 11.4 },
};

// ------------------------------------------------------------------ geometry

/** Catmull–Rom through points, as cubic Béziers (open). */
function smooth(pts, move = true, first = null, last = null) {
  let d = move ? `M${pt(pts[0])}` : '';
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = i === 0 && first ? first : pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1];
    const p3 = i === pts.length - 2 && last ? last : pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${num(p1[0] + (p2[0] - p0[0]) / 6)} ${num(p1[1] + (p2[1] - p0[1]) / 6)} ${num(p2[0] - (p3[0] - p1[0]) / 6)} ${num(p2[1] - (p3[1] - p1[1]) / 6)} ${pt(p2)}`;
  }
  return d;
}
/** Points along a Catmull–Rom line, `n` per stretch. */
function sample(pts, n = 10, first = null) {
  if (pts.length === 2) return Array.from({ length: n + 1 }, (_, j) => [0, 1].map((k) => pts[0][k] + (pts[1][k] - pts[0][k]) * j / n));
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = i === 0 && first ? first : pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const cubic = (a, b, c, d, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });

/** A body's numbers, kept in bounds (a save or a finger can't break it). */
export function cleanBody(b) {
  const base = BODIES[b?.preset] || BODIES.round;
  const r = Array.from({ length: 6 }, (_, i) => {
    const v = +(b?.r?.[i] ?? base.r[i]);
    const [lo, hi] = i === 5 ? LIMITS.neck : LIMITS.r;
    return Math.max(lo, Math.min(hi, Number.isFinite(v) ? v : base.r[i]));
  });
  const h = Math.max(LIMITS.h[0], Math.min(LIMITS.h[1], +(b?.h ?? base.h) || base.h));
  return { r, h };
}
export const bodyOf = (id) => ({ r: [...(BODIES[id] || BODIES.round).r], h: (BODIES[id] || BODIES.round).h });

/** The right side of the body as points, base to neck. */
function sideOf({ r, h }) {
  const ctrl = [[r[0] * 0.86, 0], ...r.map((x, i) => [x, -h * RING_AT[i]])];
  // a point before the base, inward and below, so the bottom rounds out like a bowl instead of pinching
  const lead = [r[0] * 0.86 - 9, 2.4];
  return { ctrl, lead, pts: sample(ctrl, 8, lead) };
}
/** The body's radius at a height y (negative, up). */
function radiusAt(pts, y) {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
    if ((y <= y0 && y >= y1) || (y >= y0 && y <= y1)) return x0 + (x1 - x0) * ((y - y0) / ((y1 - y0) || 1));
  }
  return pts[pts.length - 1][0];
}

/** A tube along a line, its width from w0 at the root to w1 at the tip (a trumpet flares at the end); with a
 *  third width, w0 is a flared root that narrows over the first third into a neck of w1 and a tip of w2. */
function tube(line, ws, flare = 0, bulb = 0.4, inside = 0) {
  const [w0, w1, w2] = ws;
  const pts = sample(line, 10);
  // lengths along the line, so a bulb is measured from where the spout leaves the body
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = acc[acc.length - 1] || 1, out = Math.max(1, total - inside);
  const L = [], R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, t = i / (pts.length - 1);
    let w;
    if (w2 == null) w = w0 + (w1 - w0) * Math.pow(t, 0.75);
    else {
      // a round bulb: full width up to the body and a little past it, easing into the neck like a gourd's
      const u = Math.max(0, acc[i] - inside) / out, b = Math.max(0, 1 - u / bulb);
      w = w1 + (w2 - w1) * u + (w0 - w1) * b * b * (3 - 2 * b);
    }
    if (flare && t > 0.72) w *= 1 + flare * ((t - 0.72) / 0.28) ** 2 * 0.6;
    L.push([p[0] - dy / len * w / 2, p[1] + dx / len * w / 2]); R.push([p[0] + dy / len * w / 2, p[1] - dx / len * w / 2]);
  });
  const end = pts[pts.length - 1], pre = pts[pts.length - 2];
  const tipW = Math.hypot(L[L.length - 1][0] - R[R.length - 1][0], L[L.length - 1][1] - R[R.length - 1][1]);
  return { d: `M${L.map(pt).join(' L')} L${[...R].reverse().map(pt).join(' L')}Z`, pts, tip: end, tipW, angle: Math.atan2(end[1] - pre[1], end[0] - pre[0]) * 180 / Math.PI };
}

// ------------------------------------------------------------------ paint

/** The clays a pot is shaped from, raw (pale, as on the bench) and fired. The shapes are clay first; colour
 *  comes after, part by part (the user: "the shapes in clay as now, then you can add colour"). */
export const CLAYS = {
  zhuni: { raw: '#D7A07C', fired: '#A85434' },
  zisha: { raw: '#A8939A', fired: '#6E4048' },
  duanni: { raw: '#E6D9BC', fired: '#C9A268' },
  heini: { raw: '#8E8580', fired: '#3E3430' },
  lvni: { raw: '#B9C2A0', fired: '#7F8C5A' },
};

/** A part's paint: the colour, its outline, a light side and a shade side. With no colour the part is bare
 *  clay: matte, its highlights faint (`g`, the gloss, scales every white highlight). A colour before the kiln
 *  is raw glaze, as real glaze looks: soft, chalky and paler, and gold a dull brown lustre; the kiln makes it
 *  bright and glossy (the user: "a firing effect even on the coloured parts"). */
export const rawGlaze = (c) => (c === 'gold' ? '#A88A5C' : mix(mix(hex(c), '#9A9490', 0.16), '#F6F0E6', 0.3));
function paint(c, clayHex, raw = false) {
  if (c && raw) {
    const base = rawGlaze(c);
    return { c: base, gold: false, matte: true, glaze: true, g: 0,
      out: shade(base, 0.5), hi: mix(base, '#ffffff', 0.12), lo: shade(base, 0.88), deep: shade(base, 0.76) };
  }
  if (!c) {
    return { c: clayHex, gold: false, matte: true, g: raw ? 0 : 0.3,
      out: shade(clayHex, 0.48), hi: mix(clayHex, '#ffffff', raw ? 0.1 : 0.2), lo: shade(clayHex, 0.86), deep: shade(clayHex, 0.72) };
  }
  const base = hex(c);
  const gold = c === 'gold';
  return {
    c: base, gold, g: 1,
    out: c === 'ink' ? '#0E0C12' : shade(base, 0.5),
    hi: mix(base, '#ffffff', gold ? 0.5 : 0.28),
    lo: shade(base, gold ? 0.7 : 0.72),
    deep: shade(base, 0.52),
  };
}
/** A round glossy fill for a part, lit from the upper left. */
function roundFill(id, p) {
  return p.gold
    ? `<linearGradient id="${id}" x1="0" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#FFF2B0"/><stop offset="0.3" stop-color="#F5C84A"/><stop offset="0.62" stop-color="#C98E1E"/><stop offset="0.8" stop-color="#F2C24C"/><stop offset="1" stop-color="#9A6612"/></linearGradient>`
    : `<radialGradient id="${id}" cx="0.36" cy="0.3" r="0.85" fx="0.28" fy="0.22"><stop offset="0" stop-color="${p.hi}"/><stop offset="0.42" stop-color="${p.c}"/><stop offset="0.86" stop-color="${p.lo}"/><stop offset="1" stop-color="${p.deep}"/></radialGradient>`;
}
/** A tube's fill: light along its top. */
function tubeFill(id, p) {
  return p.gold ? roundFill(id, p)
    : `<linearGradient id="${id}" x1="0" y1="0" x2="0.25" y2="1"><stop offset="0" stop-color="${p.hi}"/><stop offset="0.45" stop-color="${p.c}"/><stop offset="1" stop-color="${p.lo}"/></linearGradient>`;
}

// ------------------------------------------------------------------ knobs

function knobArt(kind, y, p, fill) {
  const o = p.out, w = 0.8;
  switch (kind) {
    case 'ball':
      return `<rect x="-1.5" y="${num(y - 2.6)}" width="3" height="2.8" fill="${fill}" stroke="${o}" stroke-width="${w}"/>`
        + `<circle cx="0" cy="${num(y - 4.6)}" r="3.1" fill="${fill}" stroke="${o}" stroke-width="${w}"/>` + C(-1.1, y - 5.6, 0.9, '#fff', 0.75 * p.g);
    case 'button':
      return `<rect x="-3.6" y="${num(y - 3)}" width="7.2" height="3.2" rx="1" fill="${fill}" stroke="${o}" stroke-width="${w}"/>`
        + E(0, y - 3, 3.6, 1.1, p.hi, 1) + S(`M-3.6 ${num(y - 3)} A3.6 1.1 0 0 0 3.6 ${num(y - 3)}`, o, w, 0.7) + E(-1.6, y - 1.6, 0.8, 0.5, '#fff', 0.6 * p.g);
    case 'bud': {
      const d = `M0 ${num(y - 8.6)} C-3.6 ${num(y - 5.4)} -3.8 ${num(y - 1.6)} -1.6 ${num(y + 0.2)} H1.6 C3.8 ${num(y - 1.6)} 3.6 ${num(y - 5.4)} 0 ${num(y - 8.6)}Z`;
      return `<path d="${d}" fill="${fill}" stroke="${o}" stroke-width="${w}" stroke-linejoin="round"/>`
        + S(`M0 ${num(y - 8)} C-1.4 ${num(y - 5)} -1.2 ${num(y - 2)} -0.4 ${num(y - 0.2)}`, o, 0.5, 0.55) + E(-1.5, y - 5, 0.7, 1.5, '#fff', 0.6 * p.g, 15);
    }
    case 'flower': {
      const cy = y - 4.6;
      let g = `<rect x="-0.9" y="${num(y - 2.6)}" width="1.8" height="2.8" fill="${p.lo}" stroke="${o}" stroke-width="0.6"/>`;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 - Math.PI / 2, x = Math.cos(a) * 2.5, yy = cy + Math.sin(a) * 2.5;
        g += `<ellipse cx="${num(x)}" cy="${num(yy)}" rx="1.9" ry="1.5" fill="${fill}" stroke="${o}" stroke-width="0.7" transform="rotate(${num(a * 180 / Math.PI)} ${num(x)} ${num(yy)})"/>`;
      }
      return g + `<circle cx="0" cy="${num(cy)}" r="1.6" fill="#FFD35C" stroke="${o}" stroke-width="0.6"/>` + C(-0.5, cy - 0.5, 0.5, '#fff', 0.85 * p.g);
    }
    case 'ring':
      return S(`M-3.2 ${num(y + 0.2)} C-3.4 ${num(y - 8.4)} 3.4 ${num(y - 8.4)} 3.2 ${num(y + 0.2)}`, o, 3.4)
        + S(`M-3.2 ${num(y + 0.2)} C-3.4 ${num(y - 8.4)} 3.4 ${num(y - 8.4)} 3.2 ${num(y + 0.2)}`, fill, 1.9)
        + S(`M-2.4 ${num(y - 3)} C-2 ${num(y - 5.6)} -0.6 ${num(y - 6.1)} 0.6 ${num(y - 6.1)}`, '#fff', 0.6, 0.6 * p.g);
    case 'frog': case 'cat': case 'bird': case 'panda': case 'koi': case 'mushroom':
      return `<g transform="translate(0 ${num(y + 0.2)}) scale(1.35)">${figure(kind, p, fill)}</g>`;
    case 'bun': {
      // a tiny Bun, larger than the other knobs, so his face reads on the table
      const art = `<path d="M-4.4 ${num(y + 0.2)} C-4.8 ${num(y - 7.2)} 4.8 ${num(y - 7.2)} 4.4 ${num(y + 0.2)}Z" fill="#F7E7CB" stroke="${o}" stroke-width="0.6"/>`
        + S(`M0 ${num(y - 5.2)} L-1.6 ${num(y - 3.6)} M0 ${num(y - 5.2)} L1.6 ${num(y - 3.6)} M0 ${num(y - 5.2)} V${num(y - 3.4)}`, '#C9A77C', 0.45)
        + C(-1.6, y - 1.8, 0.45, '#2B2420') + C(1.6, y - 1.8, 0.45, '#2B2420')
        + E(-2.8, y - 1.1, 0.7, 0.4, '#FF9EBB', 0.75) + E(2.8, y - 1.1, 0.7, 0.4, '#FF9EBB', 0.75) + E(-2, y - 4.4, 1, 0.5, '#fff', 0.7);
      return `<g transform="translate(0 ${num(y)}) scale(1.45) translate(0 ${num(-y)})">${art}</g>`;
    }
  }
  return '';
}

/** The figurine knobs, standing on y 0 and about 7 tall before their scale. Their main colour is the knob's;
 *  eyes, beaks, patches and spots keep their own. */
function figure(kind, p, fill) {
  const o = p.out, w = 0.55, ink = '#2B2420';
  const f = (d, c = fill) => `<path d="${d}" fill="${c}" stroke="${o}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const shine = (x, y, rx, ry) => (p.g ? E(x, y, rx, ry, '#fff', 0.6 * Math.max(0.5, p.g)) : '');
  const eye = (x, y, r = 0.42) => C(x, y, r, ink) + C(x - r * 0.35, y - r * 0.35, r * 0.35, '#fff', 0.9);
  const shut = (x, y) => S(`M${num(x - 0.7)} ${num(y)} Q${num(x)} ${num(y + 0.55)} ${num(x + 0.7)} ${num(y)}`, ink, 0.4);
  switch (kind) {
    case 'frog':
      return E(-2.6, -0.3, 1.4, 0.7, p.lo) + E(2.6, -0.3, 1.4, 0.7, p.lo)
        + f('M-3.6 0 C-4.4 -3.8 -2.4 -5.2 0 -5.2 C2.4 -5.2 4.4 -3.8 3.6 0Z')
        + E(0, -1.8, 2, 1.4, p.hi, 0.9)
        + f('M-3.4 -4.6 a1.5 1.5 0 1 1 2.6 0') + f('M0.8 -4.6 a1.5 1.5 0 1 1 2.6 0')
        + shut(-2.1, -5.3) + shut(2.1, -5.3)
        + S('M-1.1 -3.4 Q0 -2.6 1.1 -3.4', ink, 0.4) + E(-2.6, -3.2, 0.6, 0.35, '#FF9EBB', 0.8) + E(2.6, -3.2, 0.6, 0.35, '#FF9EBB', 0.8) + shine(-2, -4.4, 0.7, 0.4);
    case 'cat':
      return f('M-4.2 0 C-4.8 -3.4 -1.6 -4.6 1 -4.4 C3.6 -4.2 5 -2.6 4.4 0Z')
        + E(1.8, -2.8, 1.3, 0.9, '#F2A65A', 0.85) + E(3.4, -1.2, 0.9, 0.6, '#F2A65A', 0.85)
        + f('M-4.8 -2.6 C-5 -5 -3.6 -5.8 -2 -5.6 C-0.4 -5.4 0.6 -4.4 0.2 -2.6 C-0.4 -1.4 -4.2 -1.2 -4.8 -2.6Z')
        + f('M-4.4 -4.4 L-4.4 -6.6 L-3 -5.4Z') + f('M-1.4 -5.4 L0 -6.6 L0 -4.2Z')
        + shut(-3.4, -3.8) + shut(-1.2, -3.8) + C(-2.3, -3.1, 0.25, '#E08A8A')
        + S('M4.2 -0.6 C5.6 -0.2 5.2 1 3 0.7 C1.4 0.5 -1 0.7 -2.4 0.4', o, 1.3) + S('M4.2 -0.6 C5.6 -0.2 5.2 1 3 0.7 C1.4 0.5 -1 0.7 -2.4 0.4', fill, 0.7)
        + shine(1, -3.8, 1, 0.35);
    case 'bird':
      return S('M-2.6 -2.6 L-4.8 -1.4', o, 1.4) + S('M-2.6 -2.6 L-4.8 -1.4', fill, 0.7)
        + f('M-3 -1.4 C-3.6 -5 -1 -6.6 1.2 -6.2 C3.4 -5.8 4 -3.6 3.4 -1.6 C2.6 0.2 -2 0.4 -3 -1.4Z')
        + E(0.6, -1.6, 2, 1.1, p.hi, 0.9)
        + f('M-2.2 -3.2 C-1 -4.4 1 -4 1.4 -2.6 C0 -1.8 -1.4 -2 -2.2 -3.2Z', p.lo)
        + f('M3.2 -4.6 L5 -4 L3.2 -3.4Z', '#F2A33A')
        + eye(2.1, -4.6) + E(2.6, -3.6, 0.5, 0.3, '#FF9EBB', 0.8)
        + S('M-0.6 0 V0.6 M0.8 0 V0.6', '#F2A33A', 0.45) + shine(-0.6, -5.4, 0.9, 0.4);
    case 'panda':
      return f('M-3.6 0 C-4.2 -3 -2.4 -4.4 0 -4.4 C2.4 -4.4 4.2 -3 3.6 0Z')
        + f('M-3.4 -0.2 a1.3 1.1 0 1 1 2.2 0.4Z', ink) + f('M1.2 0.2 a1.3 1.1 0 1 1 2.2 -0.4Z', ink)
        + f('M-3.2 -3.4 C-3.8 -2 -2.6 -1.4 -1.8 -2.2Z', ink) + f('M3.2 -3.4 C3.8 -2 2.6 -1.4 1.8 -2.2Z', ink)
        + `<circle cx="-2.3" cy="-7.9" r="1" fill="${ink}" stroke="${o}" stroke-width="${w}"/><circle cx="2.3" cy="-7.9" r="1" fill="${ink}" stroke="${o}" stroke-width="${w}"/>`
        + `<circle cx="0" cy="-6" r="3" fill="${fill}" stroke="${o}" stroke-width="${w}"/>`
        + E(-1.2, -6, 0.8, 1, ink, 1, 25) + E(1.2, -6, 0.8, 1, ink, 1, -25) + C(-1.1, -6.1, 0.28, '#fff') + C(1.1, -6.1, 0.28, '#fff')
        + E(0, -4.8, 0.45, 0.3, ink) + f('M-0.6 -2.8 C0.4 -4 2 -3.6 2 -2.4 C1 -2 0 -2.2 -0.6 -2.8Z', '#58B04F') + shine(-1, -7.8, 1, 0.4);
    case 'koi':
      return f('M-2.8 -2.4 L-5 -5.6 L-4.2 -2.2 L-5.2 -0.4Z', p.lo)
        + f('M-3.4 -1.4 C-3 -4.6 1.2 -5.6 3.6 -3.6 C4.8 -2.6 4.6 -0.8 3.2 -0.2 C1 0.6 -2.6 0.4 -3.4 -1.4Z')
        + C(-0.8, -3.4, 0.9, '#FF7A3A', 0.9) + C(1.4, -1.6, 0.7, '#FF7A3A', 0.9) + C(-2, -1.4, 0.55, '#FF7A3A', 0.9)
        + f('M0 -4.6 L-0.8 -6.4 L1.6 -4.8Z', p.lo) + shut(2.6, -2.8) + S('M3.8 -1.6 Q3.4 -1.2 3.8 -1', ink, 0.35) + shine(0.6, -4.2, 1.2, 0.4);
    case 'mushroom':
      return f('M-1.6 0 C-1.8 -2 -1.6 -3.6 -1.4 -4.4 H1.4 C1.6 -3.6 1.8 -2 1.6 0Z', '#F4E6CC')
        + f('M-4.8 -4 C-5 -8.6 4.8 -8.6 4.8 -4 Q0 -3 -4.8 -4Z')
        + C(-2.4, -6, 0.8, '#FFF8EC', 0.95) + C(0.6, -7, 0.65, '#FFF8EC', 0.95) + C(2.8, -5.2, 0.7, '#FFF8EC', 0.95) + C(-0.4, -5, 0.5, '#FFF8EC', 0.95)
        + shine(-2.6, -7, 1, 0.4);
  }
  return '';
}

// ------------------------------------------------------------------ the pot

/**
 * A pot of the player's own in the 80×64 box (no <svg>). `pot`: { body: { r, h }, spout, handle, lid, knob,
 * colours: { body, spout, handle, lid, knob } }; a part left out is not drawn (a bare body first). `fit`:
 * 'tight' fills the box with this pot, 'fixed' keeps one scale for every body so a pull doesn't zoom it.
 * `decor` is drawn on the body under the gloss, in the body's own units. Returns { shapes, T, body } where T
 * is the transform from body units into the box (for a finger on the body). `raw`: bare clay as on the bench
 * (pale), else fired (darker); `lid: false` leaves the mouth open; `surprise` is the kiln's joke; `pick` marks
 * the part being coloured with a glow.
 */
export function craftPot(pot, { fit = 'tight', decor = '', shadow = true, raw = true, lid: withLid = true, surprise = null, seed = 1, pick = null, tea = null, line = 1 } = {}) {
  const cup = pot.kind === 'cup';
  const SHAPES = cup ? CUP_BODIES : BODIES;
  const body = cup ? cleanCupBody(pot.body) : cleanBody(pot.body);
  const col = pot.colours || {};
  const clayHex = (CLAYS[pot.clay] || CLAYS.zhuni)[raw ? 'raw' : 'fired'];
  const pb = paint(col.body, clayHex, raw);
  const pS = paint(col.spout, clayHex, raw), pH = paint(col.handle, clayHex, raw);
  const pL = paint(col.lid, clayHex, raw), pK = paint(col.knob, clayHex, raw), pI = paint(col.inside, clayHex, raw);
  const n = ++uid, id = (k) => `cp${k}${n}`;
  const { r, h } = body;
  const side = sideOf(body);
  const at = (share) => -h * share;
  const rAt = (y) => radiusAt(side.pts, y);
  const maxR = Math.max(...side.pts.map((q) => q[0]));
  const neck = { y: -h, rx: r[5], ry: r[5] * (cup ? 0.3 : 0.27) };
  const L = side.ctrl.map(([x, y]) => [-x, y]).reverse();
  const bodyD = `${smooth(side.ctrl, true, side.lead)} L${pt(L[0])}${smooth(L, false, null, [-side.lead[0], side.lead[1]])} Q0 0.8 ${pt(side.ctrl[0])}Z`;
  const bx = { minX: -maxR, maxX: maxR, minY: -h - 2 };
  let defs = `<clipPath id="${id('c')}"><path d="${bodyD}"/></clipPath>` + roundFill(id('b'), pb);
  let back = '', front = '';
  const parts = {};   // each part's points, for a card that shows it close

  // the lid's numbers first: the knob's top decides the arch of an overhead handle
  const ld = withLid && !cup ? LIDS[pot.lid] : null;
  const COL = 1.6;   // the neck's collar, a short lip the lid sits on
  const lr = neck.rx + 1.1, lry = lr * 0.27, ly = neck.y - 1.1 - COL;
  const domeH = ld ? ld.dome : 0;
  const knobTop = ld ? ly - domeH - (KNOBS[pot.knob]?.h || 0) : neck.y - 1;
  bx.minY = Math.min(bx.minY, knobTop - 0.6);

  // the handle, behind the body: its ends go into the body, with a soft pad where it joins
  const hd = cup ? null : HANDLES[pot.handle];
  if (hd) {
    defs += tubeFill(id('h'), pH);
    const pad = (y) => E(-(rAt(y) - 0.4), y, 2.3, 1.7, pH.lo) + S(`M${num(-(rAt(y) + 1.8))} ${num(y - 1.2)} Q${num(-(rAt(y) + 2.4))} ${num(y)} ${num(-(rAt(y) + 1.8))} ${num(y + 1.2)}`, pH.out, 0.6, 0.6);
    const ball = (x, y, rr) => `<circle cx="${num(x)}" cy="${num(y)}" r="${num(rr)}" fill="url(#${id('h')})" stroke="${pH.out}" stroke-width="0.75"/>` + C(x - rr * 0.35, y - rr * 0.35, rr * 0.32, '#fff', 0.7 * pH.g);
    const stroke = (d, w) => `${S(d, pH.out, w + 0.9)}${S(d, pH.gold ? `url(#${id('h')})` : pH.c, w)}<g transform="translate(-0.35 -0.45)">${S(d, pH.hi, w * 0.3, Math.min(0.5, pH.g))}</g>`;
    let art = '', pts = [];
    if (pot.handle === 'stick') {
      // a side handle (侧把), as on a kyusu: short, thick and nearly straight, a clay collar where it leaves the
      // body, two grip grooves and a flat open end (the first, thin with a ball on the end, read badly)
      const y = at(hd.at[0]), x = -(rAt(y) - 3.2);
      const tb = tube([[x, y], [x - 6.2, y - 2.6], [x - 12.4, y - 5.6]], hd.w);
      const [ex, ey] = tb.tip, ang = tb.angle, rad = ang * Math.PI / 180;
      const ux = Math.cos(rad), uy = Math.sin(rad), nx = -uy, ny = ux;
      const across = (f, ww, col, w, o) => {
        const cx = x + (ex - x) * f, cy = y + (ey - y) * f, hw = ww / 2;
        return S(`M${num(cx + nx * hw)} ${num(cy + ny * hw)} L${num(cx - nx * hw)} ${num(cy - ny * hw)}`, col, w, o, 'butt');
      };
      const end = `<ellipse cx="${num(ex)}" cy="${num(ey)}" rx="${num(tb.tipW * 0.24)}" ry="${num(tb.tipW / 2)}" fill="${pH.lo}" stroke="${pH.out}" stroke-width="0.75" transform="rotate(${num(ang)} ${num(ex)} ${num(ey)})"/>`
        + `<ellipse cx="${num(ex + ux * 0.2)}" cy="${num(ey + uy * 0.2)}" rx="${num(tb.tipW * 0.13)}" ry="${num(tb.tipW * 0.3)}" fill="${pH.out}" opacity="0.55" transform="rotate(${num(ang)} ${num(ex)} ${num(ey)})"/>`;
      art = P(tb.d, `url(#${id('h')})`) + S(tb.d, pH.out, 0.75)
        + across(0.14, hd.w[0] + 0.6, pH.out, 0.7, 0.55) + across(0.6, hd.w[1] * 0.86, pH.out, 0.5, 0.4) + across(0.74, hd.w[1] * 0.9, pH.out, 0.5, 0.4)
        + S(`M${num(x - 1 + nx * 1.6)} ${num(y - 1 + ny * 1.6)} L${num(ex - ux * 1.2 + nx * 1.7)} ${num(ey - uy * 1.2 + ny * 1.7)}`, '#fff', 0.8, 0.35 * pH.g)
        + end + pad(y);
      pts = [...tb.pts, [ex - 2, ey - 3]];
    } else if (pot.handle === 'round') {
      // a ring, hung from one point on the side
      const y = at(hd.at[0]), x0 = -(rAt(y) - 1), R = 6.8, cx = x0 - R + 0.6;
      art = stroke(`M${num(cx)} ${num(y)} m${R} 0 a${R} ${R} 0 1 0 ${-2 * R} 0 a${R} ${R} 0 1 0 ${2 * R} 0`, hd.w) + pad(y);
      pts = [[cx - R, y - R], [cx - R, y + R]];
    } else if (pot.handle === 'triangle') {
      const yt = at(hd.at[0]), yb = at(hd.at[1]);
      const t = [-(rAt(yt) - 2), yt], b = [-(rAt(yb) - 2), yb], ox = Math.min(t[0], b[0]) - 12;
      const line = [t, [ox, yt + 1.6], b];
      art = stroke(`M${pt(t)} L${pt(line[1])} L${pt(b)}`, hd.w) + pad(yt) + pad(yb); pts = line;
    } else if (pot.handle === 'square') {
      const yt = at(hd.at[0]), yb = at(hd.at[1]);
      const t = [-(rAt(yt) - 2), yt], b = [-(rAt(yb) - 2), yb], ox = Math.min(t[0], b[0]) - 11;
      const line = [t, [ox + 3, yt], [ox, yt + 3], [ox, yb - 3], [ox + 3, yb], b];
      const d = `M${pt(t)} L${pt(line[1])} Q${num(ox)} ${num(yt)} ${pt(line[2])} L${pt(line[3])} Q${num(ox)} ${num(yb)} ${pt(line[4])} L${pt(b)}`;
      art = stroke(d, hd.w) + pad(yt) + pad(yb); pts = line;
    } else {
      // a loop with a ball at its foot, or an ear that ends in an inward curl
      const yt = at(hd.at[0]), yb = at(hd.at[1]);
      const t = [-(rAt(yt) - 2), yt], ox = Math.min(t[0], -(rAt(yb) - 2));
      if (pot.handle === 'crescent' || pot.handle === 'inverted' || pot.handle === 'bamboo') {
        const b = [-(rAt(yb) - 2), yb];
        const [c1, c2] = pot.handle === 'crescent' ? [[ox - 19.5, yt - 6], [ox - 19.5, yb + 6]]
          : pot.handle === 'inverted' ? [[ox - 16, yt - 6], [ox - 7, yb + 2]] : [[ox - 15, yt - 2.6], [ox - 14, yb + 3]];
        const d = `M${pt(t)} C${pt(c1)} ${pt(c2)} ${pt(b)}`;
        pts = cubic(t, c1, c2, b, 24);
        art = stroke(d, hd.w) + pad(yt) + pad(yb);
        if (hd.nodes) {
          for (const ti of [6, 12, 18]) {
            const p0 = pts[ti - 1], p1 = pts[ti + 1], q = pts[ti], ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) * 180 / Math.PI;
            art += `<rect x="${num(q[0] - 0.75)}" y="${num(q[1] - hd.w / 2 - 0.6)}" width="1.5" height="${num(hd.w + 1.2)}" rx="0.6" fill="${pH.lo}" stroke="${pH.out}" stroke-width="0.5" transform="rotate(${num(ang)} ${num(q[0])} ${num(q[1])})"/>`;
          }
        }
      } else if (pot.handle === 'ear') {
        const e = [-(rAt(yb) + 4.2), yb - 1.4];
        const c1 = [ox - 17, yt - 5], c2 = [ox - 12, yb + 4];
        const d = `M${pt(t)} C${pt(c1)} ${pt(c2)} ${pt([e[0] - 1, e[1] + 2.4])} C${num(e[0] + 1.6)} ${num(e[1] + 3)} ${num(e[0] + 2.4)} ${num(e[1] + 0.4)} ${pt(e)}`;
        art = stroke(d, hd.w) + ball(e[0] - 0.2, e[1] - 0.6, 1.7) + pad(yt);
        pts = cubic(t, c1, c2, e);
      } else {
        const b = [-(rAt(yb) + 1.2), yb];
        const c1 = [ox - 15.5, yt - 4], c2 = [ox - 13, yb + 3.4];
        const d = `M${pt(t)} C${pt(c1)} ${pt(c2)} ${pt(b)}`;
        art = stroke(d, hd.w) + ball(b[0] - 0.4, b[1] + 0.2, 2.1) + pad(yt);
        pts = cubic(t, c1, c2, b);
      }
    }
    back += `<g class="kp-handle">${art}</g>`;
    const hw = Array.isArray(hd.w) ? hd.w[0] : hd.w;
    for (const q of pts) { bx.minX = Math.min(bx.minX, q[0] - hw); bx.minY = Math.min(bx.minY, q[1] - hw); }
    parts.handle = pts;
  }

  // the spout, behind the body: its root starts inside the body, so it always touches, and flares out of it
  const sp = cup ? null : SPOUTS[pot.spout];
  if (sp && sp.path) {
    // a shop teapot's spout, moved onto this body's outline and scaled with its width
    defs += tubeFill(id('s'), pS);
    const ry = at(sp.share), rx = rAt(ry) - 0.8, q = Math.max(0.78, Math.min(1.22, maxR / sp.R));
    const [ax, ay] = sp.at, X = (x) => rx + (x - ax) * q, Y = (y) => ry + (y - ay) * q;
    const move = (d) => d.replace(/(-?[\d.]+)[ ,](-?[\d.]+)/g, (m, x, y) => `${num(X(+x))} ${num(Y(+y))}`);
    const d = move(sp.path), [tx0, ty0, trx, try_, rot] = sp.tip, tx = X(tx0), ty = Y(ty0);
    let art = P(d, `url(#${id('s')})`) + S(d, pS.out, 0.8);
    if (sp.nodes) art += S(move(sp.nodes), pS.deep, 1.1 * q) + S(move(sp.nodes.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, y) => `${+x - 0.2} ${+y - 0.6}`)), pS.hi, 0.45 * q, 0.6);
    art += `<g transform="rotate(${rot} ${num(tx)} ${num(ty)})"><ellipse cx="${num(tx)}" cy="${num(ty)}" rx="${num(trx * q)}" ry="${num(try_ * q)}" fill="${pS.lo}" stroke="${pS.out}" stroke-width="0.6"/>`
      + E(tx, ty + 0.15 * q, trx * q * 0.66, try_ * q * 0.6, '#1A120E', 0.85) + '</g>';
    back += `<g class="kp-spout">${art}</g>`;
    const pts = (sp.path.match(/-?[\d.]+[ ,]-?[\d.]+/g) || []).map((m) => { const [x, y] = m.split(/[ ,]/).map(Number); return [X(x), Y(y)]; });
    for (const qq of pts) { bx.maxX = Math.max(bx.maxX, qq[0] + 2); bx.minY = Math.min(bx.minY, qq[1] - 2); }
    parts.spout = pts.filter((qq) => qq[0] > rx);
  } else if (sp) {
    defs += tubeFill(id('s'), pS);
    const ry = at(sp.root), rx = rAt(ry) - 0.6;
    const tipY = neck.y - 0.8;
    const line = sp.line([rx, ry], [rx + 3 + Math.min(sp.reach, maxR * 0.7), tipY]);
    const tb = tube([[rx - 5, ry + 0.6], ...line], sp.w, sp.flare, sp.bulb, 5);
    const [tx, ty] = tb.tip, tw = tb.tipW / 2 + 0.3;
    back += `<g class="kp-spout">${P(tb.d, `url(#${id('s')})`)}${S(tb.d, pS.out, 0.8)}`
      + S(smooth(tb.pts.slice(4, -2).filter((_, i) => i % 3 === 0).map(([x, y]) => [x - 0.3, y - 0.9])), '#fff', 0.6, 0.22 * pS.g)
      + `<ellipse cx="${num(tx)}" cy="${num(ty)}" rx="${num(tw)}" ry="${num(Math.max(0.9, tw * 0.38))}" fill="${pS.hi}" stroke="${pS.out}" stroke-width="0.75" transform="rotate(${num(tb.angle + 90)} ${num(tx)} ${num(ty)})"/>`
      + E(tx, ty, tw * 0.55, Math.max(0.5, tw * 0.2), '#1A1218', 0.8, tb.angle + 90) + '</g>';
    for (const q of tb.pts) { bx.maxX = Math.max(bx.maxX, q[0] + 4); bx.minY = Math.min(bx.minY, q[1] - 3); }
    parts.spout = tb.pts.slice(2);
  }

  // the body: glossy fill, the decor, a shade along its right, the outline and a crisp highlight
  let inside = '';
  if (pb.matte) {
    // the clay's sand: dark and pale specks, the same for the same shape
    let x = 7 + Math.round(h * 13 + r[2] * 7), dk = '', lt = '';
    const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < 70; i++) { const px = (rnd() * 2 - 1) * maxR, py = -rnd() * h, l = 0.2 + rnd() * 0.3; (rnd() < 0.6 ? (dk += `M${num(px)} ${num(py)}h${num(l)}`) : (lt += `M${num(px)} ${num(py)}h${num(l)}`)); }
    inside += pb.glaze ? S(dk, pb.deep, 0.45, 0.35) + S(lt, '#fff', 0.5, 0.45) : S(dk, pb.deep, 0.5, 0.5) + S(lt, '#fff', 0.45, 0.3);
  }
  // fired glaze: it ran down a little and pooled darker at the foot, and the gloss shows a window
  const glazed = !raw && col.body && !pb.gold;
  const texture = TEXTURES[pot.texture] ? pot.texture : SHAPES[pot.shape]?.tex || 'none';
  inside += textureArt(texture, { h, rAt, maxR, r, pb });
  inside += decor;
  if (surprise) inside += surpriseArt(surprise, seed, maxR, h);
  inside += P(`M${num(maxR * 0.2)} 2 C${num(maxR * 1.05)} 1 ${num(maxR * 1.25)} ${num(-h * 0.5)} ${num(maxR * 0.9)} ${num(-h * 1.05)} L${num(maxR * 1.6)} ${num(-h * 1.2)} L${num(maxR * 1.6)} 4Z`, pb.deep, pb.gold ? 0 : 0.22);
  // the light from the upper left: a soft sheen (as on the shop's teapots), a small soft glint, no hard edges
  defs += `<radialGradient id="${id('sh')}"><stop offset="0" stop-color="#fff" stop-opacity="${num(Math.min(0.42, 0.12 + 0.3 * pb.g))}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
  inside += E(-maxR * 0.36, -h * 0.64, maxR * 0.5, h * 0.3, `url(#${id('sh')})`);
  inside += E(-maxR * 0.45, -h * 0.7, maxR * 0.1, h * 0.05, '#fff', 0.38 * pb.g, -24);
  inside += S(`M${num(maxR * 0.62)} ${num(-h * 0.2)} Q${num(maxR * 0.86)} ${num(-h * 0.42)} ${num(maxR * 0.74)} ${num(-h * 0.66)}`, '#fff', 0.8, 0.1 * pb.g);
  if (glazed) {
    inside += E(0, 0.5, maxR * 1.05, h * 0.14, pb.deep, 0.4) + E(0, -h * 0.1, maxR, h * 0.06, pb.deep, 0.18);
    const wx = -maxR * 0.3, wy = -h * 0.8;
    inside += `<rect x="${num(wx - 2.6)}" y="${num(wy - 2)}" width="2.3" height="3.6" rx="0.8" fill="#fff" opacity="0.2" transform="rotate(-14 ${num(wx)} ${num(wy)})"/>`
      + `<rect x="${num(wx + 0.2)}" y="${num(wy - 2)}" width="1.5" height="3.6" rx="0.6" fill="#fff" opacity="0.14" transform="rotate(-14 ${num(wx)} ${num(wy)})"/>`;
  }
  let bodyArt = P(bodyD, `url(#${id('b')})`) + `<g clip-path="url(#${id('c')})">${inside}</g>` + S(bodyD, pb.out, 1);

  // the neck: an open mouth, or a gallery and the lid
  // the collar: a short lip round the mouth, lit on its top
  const cr = neck.rx + 0.9, cy0 = neck.y + 0.4, cy1 = neck.y - COL;
  const gallery = `<path d="M${num(-cr)} ${num(cy1)} L${num(-cr)} ${num(cy0)} A${num(cr)} ${num(neck.ry + 0.5)} 0 0 0 ${num(cr)} ${num(cy0)} L${num(cr)} ${num(cy1)}Z" fill="${pb.c}" stroke="${pb.out}" stroke-width="0.8"/>`
    + `<ellipse cx="0" cy="${num(cy1)}" rx="${num(cr)}" ry="${num(neck.ry + 0.5)}" fill="${pb.hi}" stroke="${pb.out}" stroke-width="0.8"/>`
    + S(`M${num(-cr + 0.8)} ${num(cy0 - 0.2)} L${num(-cr + 0.8)} ${num(cy1 + 0.6)}`, '#fff', 0.5, 0.25 * pb.g);
  if (!cup) bx.minY = Math.min(bx.minY, cy1 - 2);
  if (cup && !withLid) {
    // turned over for its base: the rim lies on the table, nothing of the inside shows
  } else if (cup) {
    // an open cup: the rim's thickness, the glazed inside, the tea (or the empty well) and a lit back edge
    const mr = neck.rx, mry = neck.ry, my = neck.y;
    defs += `<clipPath id="${id('m')}"><ellipse cx="0" cy="${num(my)}" rx="${num(mr - 0.7)}" ry="${num(mry - 0.5)}"/></clipPath>`;
    let well = E(0, my, mr - 0.7, mry - 0.5, pI.lo) + E(0, my + mry * 0.7, mr * 0.9, mry * 1.1, pI.c) + E(-mr * 0.3, my - mry * 0.1, mr * 0.4, mry * 0.4, '#fff', 0.25 * pI.g);
    if (tea) {
      const tc = CUP_TEA[tea] || tea, ty = my + mry * 0.42;
      well += E(0, ty, mr * 0.9, mry * 0.78, shade(tc, 0.82)) + E(0, ty + 0.3, mr * 0.84, mry * 0.66, tc)
        + E(-mr * 0.34, ty - mry * 0.14, mr * 0.22, mry * 0.15, '#fff', 0.55);
    }
    front += `<g class="kp-mouth"><ellipse cx="0" cy="${num(my)}" rx="${num(mr)}" ry="${num(mry)}" fill="${pb.hi}" stroke="${pb.out}" stroke-width="0.9"/>`
      + `<g clip-path="url(#${id('m')})">${well}</g>`
      + `<ellipse cx="0" cy="${num(my)}" rx="${num(mr - 0.7)}" ry="${num(mry - 0.5)}" fill="none" stroke="${pb.out}" stroke-width="0.5" opacity="0.6"/>`
      + '</g>';   // (a white glint along the back of the rim was drawn and dropped: it read as a stray line)
    bx.minY = Math.min(bx.minY, my - mry - 1);
  } else if (!ld) {
    front += gallery + E(0, cy1, neck.rx - 0.4, neck.ry - 0.2, '#2A1C18', 0.92);
  } else {
    defs += roundFill(id('l'), pL);
    const LF = `url(#${id('l')})`;
    let lid = gallery;
    const brimR = lr + (ld.brim || 0), brimRy = brimR * 0.27;
    if (ld.petals) {
      // the back half of the brim plain, the front a row of round scallops like petals
      const N = ld.petals, ptsF = Array.from({ length: N + 1 }, (_, i) => { const t = Math.PI - i * Math.PI / N; return [brimR * Math.cos(t), ly + brimRy * Math.sin(t)]; });
      let d = `M${num(brimR)} ${num(ly)} A${num(brimR)} ${num(brimRy)} 0 0 0 ${num(-brimR)} ${num(ly)}`;
      for (let i = 0; i < N; i++) {
        const a0 = ptsF[i], a1 = ptsF[i + 1], m = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2];
        const c = [m[0] * 1.05, m[1] + 1.5];
        d += ` Q${pt(c)} ${pt(a1)}`;
      }
      d += 'Z';
      lid += P(d, pL.lo) + `<path d="${d}" fill="${pL.c}" stroke="${pL.out}" stroke-width="0.8" transform="translate(0 -0.7)"/>`;
    } else if (ld.brim) {
      lid += `<ellipse cx="0" cy="${num(ly + 0.4)}" rx="${num(brimR)}" ry="${num(brimRy + 0.6)}" fill="${pL.lo}" stroke="${pL.out}" stroke-width="0.8"/>`
        + E(0, ly - 0.2, brimR - 0.4, brimRy, pL.c);
    }
    if (!ld.brim) {
      // a flange: the lid's thin rim, a little wider than the dome
      lid += `<ellipse cx="0" cy="${num(ly + 0.3)}" rx="${num(lr + 0.9)}" ry="${num(lry + 0.7)}" fill="${pL.lo}" stroke="${pL.out}" stroke-width="0.8"/>` + E(0, ly - 0.3, lr + 0.5, lry + 0.3, pL.c);
    }
    const dr = ld.brim ? lr - 0.6 : lr - 0.4;
    const top = ly - domeH;
    const dome = `M${num(-dr)} ${num(ly)} C${num(-dr * 0.96)} ${num(ly - domeH * 1.33)} ${num(dr * 0.96)} ${num(ly - domeH * 1.33)} ${num(dr)} ${num(ly)} A${num(dr)} ${num(dr * 0.27)} 0 0 1 ${num(-dr)} ${num(ly)}Z`;
    lid += `<path d="${dome}" fill="${LF}" stroke="${pL.out}" stroke-width="0.85"/>`;
    lid += S(`M${num(-dr * 0.66)} ${num(ly - domeH * 0.42)} Q${num(-dr * 0.4)} ${num(top + domeH * 0.12)} ${num(-dr * 0.04)} ${num(top + 0.5)}`, '#fff', 0.7, 0.26 * pL.g);
    lid += C(dr * 0.52, ly - domeH * 0.4, 0.5, pL.out, 0.85);   // the air hole
    if (KNOBS[pot.knob]) { defs += roundFill(id('k'), pK); lid += `<g class="kp-knob">${knobArt(pot.knob, top + 0.3, pK, `url(#${id('k')})`)}</g>`; }
    front += `<g class="kp-lid">${lid}</g>`;
    parts.lid = [[-(lr + (ld.brim || 0) + 1), ly + lry + 1], [lr + (ld.brim || 0) + 1, knobTop - 1]];
  }

  const shadowArt = shadow ? E(0, 0.6, maxR + 8, 2.2, '#000', 0.16) + E(0, 0.4, r[0] + 1, 1.3, '#000', 0.2) : '';

  // fit into the 80×64 box, base on y 59.5
  let k, ox;
  if (fit === 'fixed') { k = FIXED.k * (cup ? 1.45 : 1); ox = cup ? 40 : FIXED.ox; }   // a bowl is small: the bench shows it larger
  else {
    k = Math.min(75 / (bx.maxX - bx.minX), 57 / (2 - bx.minY), 1.3);
    ox = 40 - k * (bx.minX + bx.maxX) / 2;
  }
  const T = `translate(${num(ox)} 59.5) scale(${num(k)})`;
  let all = `${back}<g class="kp-body">${bodyArt}</g>${front}`;
  if (pick) all = all.replace(`<g class="kp-${pick}">`, `<g class="kp-${pick} kp-pick">`);
  let shapes = `<defs>${defs}</defs><g class="kp-pot"><g transform="${T}">${shadowArt}${all}</g></g>`;
  {
    // outlines in each part's own darker tone, thin and a little soft, as on the rest of the game's teaware
    const outs = new Set([pb.out, pS.out, pH.out, pL.out, pK.out, pI.out, '#2B2420']), lw = line * OUTLINE;
    shapes = shapes.replace(/stroke="(#[0-9A-Fa-f]{6})" stroke-width="([\d.]+)"/g, (m, c, w) => (outs.has(c) ? `stroke="${c}" stroke-width="${num(+w * lw)}" stroke-opacity="0.85"` : m));
  }
  const boxOf = (pts) => {
    if (!pts) return null;
    const xs = pts.map((q) => ox + q[0] * k), ys = pts.map((q) => 59.5 + q[1] * k);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  };
  const partBox = { spout: boxOf(parts.spout), handle: boxOf(parts.handle), lid: boxOf(parts.lid) };
  return { shapes, k, ox, oy: 59.5, bodyD, side, maxR, h, partBox };
}

/** Every outline's width against the first drawing's (they read as a sticker's). */
const OUTLINE = 0.6;
/** The bench's one scale for every pot, so a pull never zooms it. */
export const FIXED = { k: 0.72, ox: 41 };

/** The kiln's jokes, drawn on the body: pear-skin specks, a warm fire blush on a shoulder, a glossy sweat. */
function surpriseArt(kind, seed, R, H) {
  let x = (seed || 7) >>> 0;
  const r = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
  if (kind === 'pear') {
    let d = '';
    for (let i = 0; i < 80; i++) d += `M${num(-R + r() * 2 * R)} ${num(-r() * H)}h${num(0.3 + r() * 0.4)}`;
    return S(d, '#1A0F0A', 0.7, 0.4);
  }
  if (kind === 'crackle') {
    // 开片: a fine net of cracks in the glaze, darker where tea will one day seep in
    let d = '';
    for (let i = 0; i < 22; i++) {
      let x = -R * 0.9 + r() * R * 1.8, y = -H * (0.1 + r() * 0.8);
      d += `M${num(x)} ${num(y)}`;
      for (let j = 0; j < 3; j++) { x += (r() - 0.5) * 7; y += (r() - 0.5) * 6; d += `L${num(x)} ${num(y)}`; }
    }
    return S(d, '#2B1A10', 0.32, 0.42);
  }
  if (kind === 'tear') {
    // 泪痕: the glaze ran and pooled in a drop or two just above the foot
    let g = '';
    for (let i = 0; i < 3; i++) {
      const x = -R * 0.55 + r() * R * 1.1, len = 2.4 + r() * 3;
      g += P(`M${num(x - 0.9)} ${num(-len - 2)} C${num(x - 1)} ${num(-2.6)} ${num(x - 1.5)} -1.2 ${num(x)} -1.2 C${num(x + 1.5)} -1.2 ${num(x + 1)} ${num(-2.6)} ${num(x + 0.9)} ${num(-len - 2)}Z`, '#1A0F0A', 0.2)
        + E(x - 0.3, -2.2, 0.35, 0.7, '#fff', 0.45);
    }
    return g;
  }
  if (kind === 'change') {
    // 窑变: the fire turned part of the glaze another colour, a sheen running into it
    const side = r() < 0.5 ? -1 : 1;
    return E(side * R * 0.35, -H * 0.55, R * 0.75, H * 0.42, '#6A3FA8', 0.34, side * 25)
      + E(side * R * 0.15, -H * 0.4, R * 0.5, H * 0.26, '#2FA3A0', 0.3, side * -20)
      + E(side * R * 0.42, -H * 0.66, R * 0.3, H * 0.14, '#F2C14E', 0.3, side * 25);
  }
  if (kind === 'fire') return E((r() < 0.5 ? -1 : 1) * R * 0.45, -H * 0.72, R * 0.5, H * 0.3, '#5A1C08', 0.32, r() * 40 - 20);
  return E(R * 0.25, -H * 0.4, R * 0.3, H * 0.14, '#fff', 0.35, -15) + E(R * 0.22, -H * 0.42, 1.8, 0.7, '#fff', 0.6, -15);
}

export const craftPotShapes = (pot, opts) => craftPot(pot, opts).shapes;
export const craftPotSVG = (pot, size = 80, opts = {}) =>
  `<svg viewBox="0 0 80 64" width="${size}" height="${Math.round(size * 64 / 80)}" aria-hidden="true">${craftPotShapes(pot, opts)}</svg>`;

/**
 * Pulls the body with a finger: at height `y` (body units, negative up) the side moves out by `dx` (or in),
 * most at that ring and less at its neighbours; pulling the top up (`dy` < 0 near the neck) makes it taller.
 */
export function pullBody(b, y, dx, dy = 0, clean = cleanBody) {
  const body = clean(b);
  const share = Math.max(0, Math.min(1, -y / body.h));
  const r = body.r.map((v, i) => v + dx * Math.exp(-(((RING_AT[i] - share) / 0.2) ** 2)));
  const h = share > 0.75 ? body.h - dy * (share - 0.75) * 4 : body.h;
  return clean({ r, h });
}
