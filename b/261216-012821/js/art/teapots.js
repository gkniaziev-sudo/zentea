// The eight Yixing (and Ru) teapots, redrawn for the web version in the manner of porcelain.js
// (Dec 8, 2026, the user's call, after a ChatGPT reference sheet): light from the upper left, a body
// shaded round with a soft sheen, the clay's sand, a gallery under the lid, a lid with its own flange
// and dome, each pot's own knob, a handle and spout with volume and an open tip, a foot ring and a tight
// contact shadow. Same 80×64 box as before, spout to the right, handle to the left, base on y 59.5, so
// nothing on the table moves. Each pot keeps its silhouette from the iOS art (Dima's notes): Xi Shi
// round with a flush lid and a ball knob, Shi Piao a cone with a bridge knob, Fang Gu wide-shouldered
// with a button, Pan Hu nearly a sphere with a short straight spout and a flat lid, Bamboo a green clay
// stalk, Lotus a bud of petals, Dragon black clay with a gold dragon, Moon Ru sky-after-rain celadon.

const num = (v) => +(+v).toFixed(2);
const op = (o) => (o == null || o === 1 ? '' : ` opacity="${o}"`);
const P = (d, fill, o) => `<path d="${d}" fill="${fill}"${op(o)}/>`;
const S = (d, stroke, w, { cap = 'round', join = 'round', o } = {}) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="${join}"${op(o)}/>`;
const E = (cx, cy, rx, ry, fill, o) => `<ellipse cx="${num(cx)}" cy="${num(cy)}" rx="${num(rx)}" ry="${num(ry)}" fill="${fill}"${op(o)}/>`;
const C = (cx, cy, r, fill, o) => `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${fill}"${op(o)}/>`;

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (p) => '#' + p.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const pa = rgb(a), pb = rgb(b); return toHex(pa.map((v, i) => v + (pb[i] - v) * t)); };
const shade = (h, f) => toHex(rgb(h).map((v) => v * f));
const luma = (h) => { const [r, g, b] = rgb(h); return 0.3 * r + 0.59 * g + 0.11 * b; };
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

let uid = 0;

// ------------------------------------------------------------------ the pots

const GOLD = '#D9A441', GOLD_HI = '#F6D27A', GOLD_LO = '#9A6A1E';
const RU_RIM = '#8A5A3A';

/** A lotus petal from its base (x, y) up to its tip, `w` wide, leaning by `lean`. */
function petal(x, y, w, h, lean = 0) {
  const tx = x + lean, ty = y - h;
  return `M${num(x - w / 2)} ${num(y)} C${num(x - w / 2 - 1)} ${num(y - h * 0.55)} ${num(tx - w * 0.28)} ${num(ty + h * 0.12)} ${num(tx)} ${num(ty)} C${num(tx + w * 0.28)} ${num(ty + h * 0.12)} ${num(x + w / 2 + 1)} ${num(y - h * 0.55)} ${num(x + w / 2)} ${num(y)}Z`;
}

/** A small gold ruyi cloud. */
const cloud = (x, y, k = 1) => `M${num(x)} ${num(y)} c${num(1.2 * k)} ${num(-2.2 * k)} ${num(3.6 * k)} ${num(-2.2 * k)} ${num(4.2 * k)} 0 c${num(0.8 * k)} ${num(-1.6 * k)} ${num(3.4 * k)} ${num(-1.4 * k)} ${num(3.2 * k)} ${num(0.6 * k)} c${num(1.4 * k)} 0 ${num(1.8 * k)} ${num(1.6 * k)} ${num(0.6 * k)} ${num(2 * k)} h${num(-7.6 * k)} c${num(-1.4 * k)} ${num(-0.2 * k)} ${num(-1.2 * k)} ${num(-1.6 * k)} 0 ${num(-2.6 * k)}z`;

function dragonDeco() {
  // a tapered gold dragon in relief across the belly, as on the gaiwan (porcelain.js): head to the right,
  // scales, fins along the back, three legs with claws, a mane and horns; a flaming pearl to the left
  const pts = [[51.4, 37.4], [47.4, 41.6], [42.2, 42.8], [38, 39.6], [33.6, 36.8], [28.6, 38.6], [25.2, 44], [20.6, 47.2], [16.8, 45.4], [16.4, 41.8]];
  const cr = (p0, p1, p2, p3, t) => [0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
  const Sp = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < 6; j++) Sp.push(cr(p0, p1, p2, p3, j / 6));
  }
  Sp.push(pts[pts.length - 1]);
  const L = [], Rt = [];
  Sp.forEach((p, i) => {
    const a = Sp[Math.max(0, i - 1)], b = Sp[Math.min(Sp.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, w = 2.3 * (1 - i / Sp.length) + 0.35;
    L.push([p[0] - dy / len * w, p[1] + dx / len * w]); Rt.push([p[0] + dy / len * w, p[1] - dx / len * w]);
  });
  const pt = (q) => `${num(q[0])} ${num(q[1])}`;
  const outline = `M${L.map(pt).join(' L')} L${[...Rt].reverse().map(pt).join(' L')}Z`;
  let g = '';
  // legs with three claws, behind the body
  g += S('M45.6 42.4 q-0.6 2.6 0.6 4.4 M46.2 46.8 l-1.5 0.6 M46.2 46.8 l-0.1 1.5 M46.2 46.8 l1.3 0.7 M27 42.2 q-1.4 2.4 -0.6 4.4 M26.4 46.6 l-1.4 0.4 M26.4 46.6 l0 1.4 M26.4 46.6 l1.3 0.6 M35.4 37.4 q-1.8 -1.4 -1.8 -3.6 M33.6 33.8 l-1.3 -0.5 M33.6 33.8 l-0.2 -1.3 M33.6 33.8 l1 -0.8', GOLD, 0.8);
  for (let i = 3; i < Sp.length - 4; i += 3) {   // fins along the back
    const [x, y] = Rt[i], [x2, y2] = Rt[i + 1];
    g += P(`M${num(x)} ${num(y)} L${num((x + x2) / 2 + (y - y2) * 1.1)} ${num((y + y2) / 2 + (x2 - x) * 1.1)} L${num(x2)} ${num(y2)}Z`, GOLD_LO);
  }
  g += P(outline, GOLD) + S(outline, GOLD_LO, 0.5);
  for (let i = 2; i < Sp.length - 3; i += 2) {   // scales across the body
    const [x1, y1] = L[i], [x2, y2] = Rt[i], [mx, my] = Sp[i + 1];
    g += S(`M${num(x1)} ${num(y1)} Q${num(mx)} ${num(my)} ${num(x2)} ${num(y2)}`, GOLD_LO, 0.4);
  }
  g += S(`M${Sp.slice(2, -4).map((q, i) => pt([q[0] - (Rt[i + 2][0] - q[0]) * 0.35, q[1] - (Rt[i + 2][1] - q[1]) * 0.35])).join(' L')}`, GOLD_HI, 0.45, { o: 0.7 });
  // mane, head, horns and whiskers (the gaiwan's head, larger)
  let h = S('M38 34.2 q-1.8 -0.8 -2.2 -2.6 M37.6 35.6 q-2 -0.2 -2.8 -1.6 M38.2 36.6 q-1.6 0.6 -2.8 0', GOLD, 0.6)
    + P('M37.4 34.2 q1.6 -1.6 4.2 -1 q1.4 0.4 2.4 0.2 q0.4 0.8 -0.6 1.2 q0.8 0.6 0 1.4 q-1.2 0 -2 -0.4 q-0.8 1.4 -2.6 1.2 q-1.6 -0.2 -1.4 -2.6z', GOLD)
    + S('M37.4 34.2 q1.6 -1.6 4.2 -1 q1.4 0.4 2.4 0.2 q0.4 0.8 -0.6 1.2 q0.8 0.6 0 1.4 q-1.2 0 -2 -0.4 q-0.8 1.4 -2.6 1.2 q-1.6 -0.2 -1.4 -2.6z', GOLD_LO, 0.45)
    + S('M42 35.2 q-0.8 0.4 -1.6 0.2', GOLD_LO, 0.4) + C(40.2, 34, 0.5, '#1A1210')
    + S('M38.8 33.6 q-0.6 -1.8 -2 -2.6 M39.8 33.2 q0 -2 -1 -3.2 M43.6 34.6 q1.4 -0.8 1.4 -2.4 M43.2 36 q1.2 0.8 2.6 0.4', GOLD, 0.45);
  g += `<g transform="translate(51.4 37.4) scale(1.35) translate(-38.8 -35.4)">${h}</g>`;
  // the flaming pearl, and clouds
  g += P('M20.2 33 q-2 -2.2 -0.8 -4.8 q0.5 1.5 1.5 1.8 q-0.3 -2.2 1.5 -3.5 q0 2 1 3 q1 -0.8 1 -2 q1.5 2.2 0 5.5z', '#D9543A', 0.9)
    + C(21.6, 33.4, 2, GOLD) + C(21, 32.8, 0.7, GOLD_HI);
  g += P(cloud(29, 30.6, 0.85), GOLD, 0.85) + P(cloud(36, 53, 0.8), GOLD, 0.8) + P(cloud(50.4, 49.6, 0.7), GOLD, 0.75);
  return g;
}

function bambooDeco(clay, dk, hi) {
  // carved in low relief: a stalk with nodes and three leaf sprays, each shape a dark cut with a lit edge
  let g = '';
  const stalk = 'M27 58 C26.4 50 27.4 40 29.6 30';
  g += S(stalk, dk, 2.4, { o: 0.55 }) + S('M27.8 58 C27.2 50 28.2 40 30.4 30', hi, 0.6, { o: 0.45 })
    + S('M26.2 50 h2.8 M26.6 42 h2.8 M28 34.6 h2.6', dk, 0.7, { o: 0.7 });
  const leaf = (x, y, a, l) => {
    const r = (a * Math.PI) / 180, ex = x + Math.cos(r) * l, ey = y + Math.sin(r) * l, nx = -Math.sin(r) * l * 0.16, ny = Math.cos(r) * l * 0.16;
    return `M${num(x)} ${num(y)} Q${num((x + ex) / 2 + nx)} ${num((y + ey) / 2 + ny)} ${num(ex)} ${num(ey)} Q${num((x + ex) / 2 - nx * 0.4)} ${num((y + ey) / 2 - ny * 0.4)} ${num(x)} ${num(y)}Z`;
  };
  const leaves = [[29.6, 33, -20, 12], [29.6, 33, -48, 10], [29.6, 33, 10, 11], [28, 43, -8, 13], [28, 43, 22, 11], [28.8, 37, -150, 9], [27.4, 47, 160, 9]];
  for (const [x, y, a, l] of leaves) g += P(leaf(x, y, a, l), dk, 0.5);
  for (const [x, y, a, l] of leaves) g += P(leaf(x - 0.4, y - 0.5, a, l * 0.92), hi, 0.22);
  return g;
}

function lotusDeco(clay, dk, hi) {
  // two rows of petals rising round the belly, each with its own light, edge and veins
  let g = '';
  const row = (y, h, w, xs, lightK) => {
    for (const x of xs) {
      const lean = (x - 38) * 0.06, d = petal(x, y, w, h, lean);
      g += P(d, mix(clay, '#ffffff', lightK)) + S(d, dk, 0.55, { o: 0.75 })
        + S(`M${num(x)} ${num(y - 1)} Q${num(x + lean * 0.5)} ${num(y - h * 0.5)} ${num(x + lean)} ${num(y - h + 2)}`, dk, 0.4, { o: 0.45 })
        + S(`M${num(x - w * 0.22)} ${num(y - 2)} Q${num(x - w * 0.2 + lean * 0.4)} ${num(y - h * 0.5)} ${num(x + lean - 1.2)} ${num(y - h + 4)}`, hi, 0.5, { o: 0.4 });
    }
  };
  row(57, 26, 13, [17, 59], 0);
  row(58, 30, 14, [26, 50], 0.04);
  row(59.5, 32, 15, [38], 0.1);
  return g;
}

function crackle(seed) {
  // a fine jittered net, as on Ru ware, in two tones
  const r = rng(seed); let d = '', d2 = '';
  for (let y = 26; y < 60; y += 4.2) {
    let x = 14 + r() * 3;
    d += `M${num(x)} ${num(y + r() * 2)}`;
    while (x < 62) { x += 3 + r() * 4; d += ` L${num(x)} ${num(y + (r() - 0.5) * 3)}`; }
  }
  for (let x = 16; x < 62; x += 4.6) {
    let y = 24 + r() * 3;
    while (y < 60) {
      const y2 = y + 2.5 + r() * 3.5;
      (r() < 0.6 ? (d2 += `M${num(x + (r() - 0.5) * 2)} ${num(y)} L${num(x + (r() - 0.5) * 3)} ${num(y2)} `) : 0);
      y = y2;
    }
  }
  return S(d, '#6E8E92', 0.35, { o: 0.55 }) + S(d2, '#6E8E92', 0.3, { o: 0.5 }) + S(d, '#F4FBFB', 0.25, { o: 0.35 });
}

/**
 * Each pot: `body` its outline; `open` the opening [cx, cy, rx, ry]; `lid` the dome's height over its
 * flange; `knob`; `spout` and its `tip` [cx, cy, rx, ry, rotation]; `handle` a stroke and its width;
 * `foot` [rx, height]; `clay` overrides the catalogue's (Bamboo is green clay); `deco` drawn on the body.
 */
const POTS = {
  xishi: {
    body: 'M15 42 C15 28.4 25 23.2 38 23.2 C51 23.2 61 28.4 61 42 C61 53 52.4 59.2 38 59.2 C23.6 59.2 15 53 15 42Z',
    open: [38, 25.4, 11.6, 2.9], lid: 3.6, knob: 'ball', clay: '#764450',   // purple zisha, a touch more purple than the catalogue's
    spout: 'M56.6 36 C61.6 35.2 65.4 31.8 68.4 26.6 L73 29.2 C70.6 35.4 66 41.6 58.2 46.4Z', tip: [70.7, 27.9, 2.6, 1, 29.5],
    handle: ['M18.4 30.4 C7 28.6 4.6 47 16.8 50.4', 4.6], foot: [13, 1.3],
  },
  shipiao: {
    body: 'M13 55.4 C13.6 51.6 20.4 40 27.6 28 C29.4 25.2 31.6 24 38 24 C44.4 24 46.6 25.2 48.4 28 C55.6 40 62.4 51.6 63 55.4 C63.4 58.2 55 59.6 38 59.6 C21 59.6 12.6 58.2 13 55.4Z',
    open: [38, 25.2, 8.6, 2.2], lid: 4.4, knob: 'bridge', lidCone: true,
    spout: 'M51.6 38.6 L64.4 31 C65.8 30.2 67.4 29.8 68.4 30.2 L70 33.2 C68.4 34.4 62.4 40.6 56.6 47.4Z', tip: [69.2, 31.7, 1.8, 0.9, 62],
    handle: ['M24.4 32.4 C12.4 29.6 9 48.6 19.4 51.4', 4.2], foot: [20, 1],
  },
  fanggu: {
    body: 'M10 47 C10 36.4 15 31.2 24 30.8 L52 30.8 C61 31.2 66 36.4 66 47 C66 55 58 59.2 38 59.2 C18 59.2 10 55 10 47Z',
    open: [38, 31, 14.6, 3.2], lid: 2.8, knob: 'button',
    spout: 'M61.6 40 C66 39 69 36.2 71 32 L75.2 34.2 C73.2 40.4 69 45.4 63 48.4Z', tip: [73.1, 33.1, 2.4, 1, 27.6],
    handle: ['M13.6 35.6 C2.8 34.2 2.6 50.6 13 52.6', 4.6], foot: [18, 1.2],
  },
  panhu: {
    body: 'M17 40.6 C17 28.4 26 22.4 38 22.4 C50 22.4 59 28.4 59 40.6 C59 52.4 50 59.4 38 59.4 C26 59.4 17 52.4 17 40.6Z',
    open: [38, 24, 12.4, 2.9], lid: 1.4, knob: 'flat',
    spout: 'M55 33.6 L66 24.8 C67 24 68.6 24 69.4 24.8 L70.8 27.6 C70.2 28.4 66.6 31.4 58.4 41.6Z', tip: [70.1, 26.2, 1.6, 0.8, 63],
    handle: ['M20 30 C8.2 28.4 7.2 47 19.2 48.6', 4.4], foot: [12, 1.2],
  },
  bamboo: {
    body: 'M17 27.6 C16.2 36 16.2 50 17.2 56.6 C17.6 58.6 24.4 59.6 38 59.6 C51.6 59.6 58.4 58.6 58.8 56.6 C59.8 50 59.8 36 59 27.6 C59 25.6 50 24.6 38 24.6 C26 24.6 17 25.6 17 27.6Z',
    open: [38, 26.6, 13, 2.8], lid: 1.6, knob: 'bamboo', clay: '#8C9460', topFace: [38, 27.2, 21, 3],
    spout: 'M55 44.4 L69.4 27.4 C70.2 26.4 71.8 26.4 72.6 27.2 L74 28.8 C74.4 29.6 74.2 30.6 73.4 31.2 L59.6 50Z', tip: [71.9, 28.4, 2.5, 1, 40], spoutNodes: true,
    handle: ['M18 31 C6.4 31 6 50.6 18 51.4', 4.6], handleNodes: true, foot: [19.6, 0.8], rings: [41.6, 53],
    deco: bambooDeco,
  },
  lotus: {
    body: 'M15 43 C15 29.6 25 24.2 38 24.2 C51 24.2 61 29.6 61 43 C61 54 52.4 59.6 38 59.6 C23.6 59.6 15 54 15 43Z',
    open: [38, 26, 11, 2.8], lid: 3.8, knob: 'bud', scallop: true,
    spout: 'M56.6 37.4 C61.6 36.6 65.4 33 68.2 27.8 L72.8 30.4 C70.4 36.6 66 42.6 58.2 47.6Z', tip: [70.5, 29.1, 2.6, 1, 29.5],
    handle: ['M18.4 31.6 C7 29.8 4.8 48.4 16.8 51.6', 4.6], foot: [13, 1.2],
    deco: (clay, dk, hi) => lotusDeco(clay, dk, hi),
  },
  dragon: {
    body: 'M14 42 C14 28.2 25 22.6 38 22.6 C51 22.6 62 28.2 62 42 C62 54 52 59.4 38 59.4 C24 59.4 14 54 14 42Z',
    open: [38, 24.8, 12, 3], lid: 4, knob: 'ball', lidDeco: true,
    spout: 'M57.6 35.4 C62.6 34.6 66.4 31 69.4 25.8 L74 28.4 C71.6 34.6 67 41 59 46Z', tip: [71.7, 27.1, 2.6, 1, 29.5],
    handle: ['M17.6 30 C5.6 28 3.4 47.4 16 50.8', 4.8], foot: [13.6, 1.3],
    deco: dragonDeco,
  },
  celadon: {
    body: 'M17 44 C16.4 31 26 25 38 25 C50 25 59.6 31 59 44 C58.6 54 49.6 59.6 38 59.6 C26.4 59.6 17.4 54 17 44Z',
    open: [38, 26.6, 10.6, 2.6], lid: 3.6, knob: 'ball', glaze: true,
    spout: 'M56 36.6 C61.2 35.2 64.8 31.2 67.6 25.2 L72.2 27.6 C70 34.6 65.6 41 57.6 46.6Z', tip: [69.9, 26.4, 2.6, 1, 27.5],
    handle: ['M19.6 32.6 C8.4 30.4 6.6 49 18.4 52', 4.4], foot: [13, 1.4],
    deco: () => crackle(7),
  },
};

/** The handle as a tube: dark under, the clay, a lit stripe; nodes for bamboo. */
function handleArt([d, w], col, lo, hi, nodes) {
  let g = S(d, lo, w + 0.9) + S(d, col, w * 0.78) + S(d, hi, w * 0.24, { o: 0.55 });
  g+=`<g transform="translate(-.45 -.83)">${S(d,'#ffe0ab',.55,{o:.37})}</g>`;
  if (nodes) g += S('M7.4 37.6 h3.6 M7.2 45 h3.6', lo, 1.1) + S('M7.6 37 h3.2 M7.4 44.4 h3.2', hi, 0.5, { o: 0.6 });
  return g;
}

/** The knob of each kind, centred on x 38, standing on y. */
export function knobArt(kind, y, grad, col, lo, hi, gold) {
  switch (kind) {
    case 'ball':
      return E(38, y - 0.4, 2.6, 0.9, lo) + `<rect x="36.4" y="${num(y - 2.4)}" width="3.2" height="2.2" fill="${lo}"/>`
        + C(38, y - 5, 3.5, gold ? 'url(#' + gold + ')' : grad) + C(36.8, y - 6.2, 1.1, '#fff', 0.45);
    case 'button':
      return `<rect x="34.4" y="${num(y - 3.4)}" width="7.2" height="3.4" rx="0.6" fill="${grad}"/>` + E(38, y - 3.4, 3.6, 1.2, hi)
        + E(38, y - 3.5, 2.4, 0.7, '#fff', 0.25);
    case 'flat':
      return `<rect x="33.6" y="${num(y - 2.8)}" width="8.8" height="2.8" rx="0.5" fill="${grad}"/>` + E(38, y - 2.8, 4.4, 1.2, hi)
        + `<rect x="34.4" y="${num(y - 2.4)}" width="1.6" height="2" fill="#fff" opacity="0.18"/>`;
    case 'bridge':
      return S(`M33.6 ${num(y + 0.2)} C33.6 ${num(y - 6.6)} 42.4 ${num(y - 6.6)} 42.4 ${num(y + 0.2)}`, lo, 3.4)
        + S(`M33.6 ${num(y + 0.2)} C33.6 ${num(y - 6.6)} 42.4 ${num(y - 6.6)} 42.4 ${num(y + 0.2)}`, col, 2.4)
        + S(`M34.4 ${num(y - 2)} C35 ${num(y - 5.2)} 38 ${num(y - 5.4)} 39.6 ${num(y - 5)}`, hi, 0.8, { o: 0.6 });
    case 'bud':
      return P(`M38 ${num(y - 9)} C35 ${num(y - 6)} 34.6 ${num(y - 2.4)} 36 ${num(y - 0.6)} H40 C41.4 ${num(y - 2.4)} 41 ${num(y - 6)} 38 ${num(y - 9)}Z`, grad)
        + S(`M38 ${num(y - 8.6)} C36.6 ${num(y - 6)} 36.4 ${num(y - 3)} 37.2 ${num(y - 0.8)} M38 ${num(y - 8.6)} C39.4 ${num(y - 6)} 39.6 ${num(y - 3)} 38.8 ${num(y - 0.8)}`, lo, 0.5, { o: 0.7 })
        + E(36.8, y - 5.6, 0.8, 1.6, '#fff', 0.3);
    case 'bamboo':
      return `<rect x="35.6" y="${num(y - 8)}" width="4.8" height="8" rx="0.6" fill="${grad}"/>` + E(38, y - 8, 2.4, 0.8, hi)
        + E(38, y - 8, 1.4, 0.4, lo) + `<rect x="35.3" y="${num(y - 4.4)}" width="5.4" height="1.1" rx="0.5" fill="${lo}"/>`
        + `<rect x="36.2" y="${num(y - 7.4)}" width="0.9" height="6.6" fill="#fff" opacity="0.25"/>`;
  }
  return '';
}

/**
 * A teapot's shapes in its 80×64 box (no <svg>). `lid: false` leaves it open, for brewing.
 * For the kiln (js/ui/kiln.js): `clay` forces the clay's colour, `plain` drops the bought pot's decoration
 * (the dragon, the Ru glaze and crackle; lotus petals and bamboo nodes are its shape and stay), `paint` is the
 * player's own painting, drawn on the body under the sheen, and `raw` shows it unfired: paler and matte.
 */
export function teapotShapes(shape, catalogueClay, { lid = true, lidOnly = false, clay: forced = null, plain = false, paint = '', raw = false } = {}) {
  const base = POTS[shape] || POTS.xishi;
  const pot = plain ? { ...base, glaze: false, lidDeco: false, deco: shape === 'lotus' || shape === 'bamboo' ? base.deco : null } : base;
  const palette={xishi:'#894354',shipiao:'#bc4d2d',fanggu:'#cf9652',panhu:'#433336',bamboo:'#739554',lotus:'#bc5e47',dragon:'#36232b',celadon:'#91c3c4'};
  const tint = forced || palette[shape] || base.clay || catalogueClay;
  const clay = raw ? mix(tint, '#E8DCC8', 0.22) : tint;
  const dark = luma(clay) < 70;
  const hi = mix(clay, pot.glaze?'#f9fffa':'#ffce94', dark ? .36 : .52), lo = mix(clay,'#251422',.56), deep = mix(clay,'#1c0c14',.74);
  const n = ++uid, body = `tpb${n}`, spout = `tps${n}`, sheen = `tph${n}`, clip = `tpc${n}`, goldG = `tpg${n}`;
  const [ox, oy, orx, ory] = pot.open;
  let defs = `<radialGradient id="${body}" cx="0.36" cy="0.3" r="0.82" fx="0.3" fy="0.24"><stop offset="0" stop-color="${hi}"/><stop offset="0.42" stop-color="${clay}"/><stop offset="0.85" stop-color="${lo}"/><stop offset="1" stop-color="${deep}"/></radialGradient>`
    + `<linearGradient id="${spout}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset="0.5" stop-color="${clay}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`
    + `<radialGradient id="${sheen}"><stop offset="0" stop-color="#fff" stop-opacity="${pot.glaze ? 0.65 : dark ? 0.3 : 0.38}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
    + `<clipPath id="${clip}"><path d="${pot.body}"/></clipPath>`;
  if (pot.knobGold) defs += `<radialGradient id="${goldG}" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="${GOLD_HI}"/><stop offset="0.6" stop-color="${GOLD}"/><stop offset="1" stop-color="${GOLD_LO}"/></radialGradient>`;
  defs += `<linearGradient id="edge${n}" x2="0.14" y2="1">
    <stop stop-color="#ffdeb1" stop-opacity=".24"/><stop offset=".43" stop-color="#fadfb8" stop-opacity="0"/>
    <stop offset=".83" stop-color="#311026" stop-opacity=".22"/><stop offset="1" stop-color="#ffae55" stop-opacity=".43"/></linearGradient>
    <linearGradient id="lip${n}"><stop stop-color="#ffd18c"/><stop offset=".52" stop-color="#f8a972" stop-opacity=".12"/><stop offset="1" stop-color="#faaf5f"/></linearGradient>`;
  const G = `url(#${body})`;

  const head = `<defs>${defs}</defs>`;
  let g = head;
  g += `<g class="pot-contact">${E(39, 59.8, 22, 1.9, '#000', 0.16)}${E(38.5, 59.6, 15, 1.2, '#000', 0.18)}</g>`;   // contact shadow
  // handle and spout behind the body, so the body's edge joins them
  g += handleArt(pot.handle, clay, lo, hi, pot.handleNodes);
  g += P(pot.spout, `url(#${spout})`) + S(pot.spout, deep, 0.5, { o: 0.5 });
  const reflection = {xishi:'M60 36Q66 34 69 28',shipiao:'M54 38.6L66.9 31.4',fanggu:'M65 40Q69 38 71.4 33.6',panhu:'M59 32L67 25.8',bamboo:'M60 40L70 28',lotus:'M60 37Q65 35 68.5 29',dragon:'M61 35.6Q67 33 70 27',celadon:'M59 36.7Q65 34 68 27'};
  g+=S(reflection[shape] || reflection.xishi,'#ffda9d',1.45,{o:.28})+S(reflection[shape] || reflection.xishi,'#ffefd0',.46,{o:.67});
  if (pot.spoutNodes) g += S('M62.6 37.6 l2.6 2.2 M67.8 31.6 l2.4 2', lo, 1.1) + S('M62.4 37 l2.4 2 M67.6 31 l2.2 1.8', hi, 0.45, { o: 0.6 });
  const [tx, ty, trx, try_, tr] = pot.tip;
  g += `<g transform="rotate(${tr} ${tx} ${ty})">${E(tx, ty, trx, try_, hi)}${E(tx, ty + 0.15, trx * 0.66, try_ * 0.6, '#1A120E', 0.85)}</g>`;
  // the foot ring
  const [frx, fh] = pot.foot, fy = 59.4 - fh;
  g += P(`M${38 - frx} ${num(fy - 1)} V${num(fy + fh - 0.6)} A${frx} 1.6 0 0 0 ${38 + frx} ${num(fy + fh - 0.6)} V${num(fy - 1)}Z`, lo);
  // the body: shaded round, the clay's sand, its decoration, a sheen and a fine edge
  g += P(pot.body, G);
  let inside = '';
  if (pot.topFace) { const [cx, cy, rx, ry] = pot.topFace; inside += E(cx, cy, rx, ry, hi, 0.55); }
  if (pot.rings) for (const y of pot.rings) inside += S(`M15 ${y} Q38 ${y + 3.6} 61 ${y}`, lo, 1.4) + S(`M15 ${y - 1} Q38 ${y + 2.6} 61 ${y - 1}`, hi, 0.6, { o: 0.55 });
  if (!pot.glaze) {
    const r = rng(shape.length * 97 + 13);
    let a = '', b = '';
    for (let i = 0; i < 125; i++) {
      const x = 12 + r() * 54, y = 22 + r() * 38, rr = 0.18 + r() * 0.28;
      (r() < 0.55 ? (a += `M${num(x)} ${num(y)}h${num(rr)}`) : (b += `M${num(x)} ${num(y)}h${num(rr)}`));
    }
    inside += S(a, dark ? '#000' : deep, 0.45, { o: dark ? 0.4 : 0.3 }) + S(b, '#fff', 0.4, { o: dark ? 0.16 : 0.29 });
  }
  if (pot.deco) inside += pot.deco(clay, lo, hi);
  inside += paint;
  inside += P(pot.body,`url(#edge${n})`);
  inside += E(ox,oy+1,orx+1,ory+2,deep,.27);
  const gleam = {shipiao:'M27 30L22 39',fanggu:'M24 33Q17 35 15 42',bamboo:'M22 32L22 39',panhu:'M30 27Q23 30 21 37',celadon:'M31 29Q23 31 21 39'}[shape] || 'M29 29Q22 31 20 38';
  inside += S(gleam,'#fff2c6',3.8,{o:pot.glaze?.28:.12})+S(gleam,'#fff8df',1.25,{o:pot.glaze?.72:.29});
  inside += S(pot.body,`url(#lip${n})`,1.4,{o:.51});
  if(shape==='celadon') inside+=S('M26 30Q21 34 21 37M20 40v1','#fff',1.05)+E(53,42,1.1,4,'#e1fff6',.4);
  if(shape==='bamboo') inside+=S('M26 32v9m0 5v9M45 32v6m4 8v9M51 34v5','#c1cc74',.5,{o:.52});
  if(shape==='dragon') inside+=S('M32 30Q38 31.5 44 30M29 54Q40 57 48 53','#f5b647',.55,{o:.85});
  // the lower right in shadow, under the light
  inside += P(`M${38} 60 C55 60 64 52 62 38 C60 50 52 57 38 58Z`, deep, 0.18);
  g += `<g clip-path="url(#${clip})">${inside}</g>`;
  g += S(pot.body, deep, 0.6, { o: 0.55 });
  if (pot.glaze) g += S(`M${38 - pot.foot[0]} 58.6 Q38 60.2 ${38 + pot.foot[0]} 58.6`, RU_RIM, 0.8, { o: 0.7 });   // the iron foot

  // the gallery round the opening
  g += E(ox, oy + 0.4, orx + 1.6, ory + 0.9, lo) + E(ox, oy, orx + 1, ory + 0.5, pot.glaze ? '#C8DEDF' : hi, 0.9);
  if (pot.glaze) g += `<ellipse cx="${ox}" cy="${oy}" rx="${orx + 1}" ry="${ory + 0.5}" fill="none" stroke="${RU_RIM}" stroke-width="0.7"/>`;
  if (!lid) return g + E(ox, oy, orx, ory, '#1A120E', 0.9);

  // the lid: its flange, a dome (a cone for Shi Piao), its edge, then the knob
  if (lidOnly) g = head;
  const fl = oy - 0.6, lrx = orx + 0.4;
  g += E(ox, fl + 0.4, lrx + 0.2, ory + 0.3, deep, 0.7);
  const top = fl - pot.lid;
  const dome = pot.lidCone
    ? `M${ox - lrx} ${num(fl)} L${num(ox - 4.4)} ${num(top)} H${num(ox + 4.4)} L${ox + lrx} ${num(fl)} A${lrx} ${ory} 0 0 1 ${ox - lrx} ${num(fl)}Z`
    : `M${ox - lrx} ${num(fl)} C${num(ox - lrx * 0.9)} ${num(top)} ${num(ox + lrx * 0.9)} ${num(top)} ${ox + lrx} ${num(fl)} A${lrx} ${ory} 0 0 1 ${ox - lrx} ${num(fl)}Z`;
  g += P(dome, G) + S(`M${ox - lrx} ${num(fl)} A${lrx} ${ory} 0 0 0 ${ox + lrx} ${num(fl)}`, deep, 0.6, { o: 0.6 });
  g+=S(`M${ox-lrx} ${fl}Q${ox} ${fl+ory*1.95} ${ox+lrx} ${fl}`,`url(#lip${n})`,.68,{o:.89});
  if (pot.glaze) g += S(`M${ox - lrx} ${num(fl)} A${lrx} ${ory} 0 0 0 ${ox + lrx} ${num(fl)}`, RU_RIM, 0.7, { o: 0.9 });
  g += S(`M${num(ox - lrx * 0.7)} ${num(fl - pot.lid * 0.45)} Q${num(ox - lrx * 0.3)} ${num(top + 0.4)} ${num(ox + 1)} ${num(top + 0.3)}`, '#fff', 0.7, { o: pot.glaze ? 0.5 : 0.28 });
  if (pot.scallop) {
    let d = '';
    for (let i = -4; i <= 4; i++) { const x = ox + i * lrx / 4.6; d += `M${num(x)} ${num(fl + ory * 0.8 * Math.cos((i / 4.6) * Math.PI / 2))} q${num(lrx / 9.2)} -2.2 ${num(lrx / 4.6)} 0 `; }
    g += S(d, deep, 0.5, { o: 0.6 });
  }
  if (pot.lidDeco) g += P(cloud(29.4, fl - 0.6, 0.7), GOLD, 0.9) + P(cloud(41.6, fl - 0.4, 0.7), GOLD, 0.9);
  g += knobArt(pot.knob, top + 0.3, G, clay, lo, hi, pot.knobGold ? goldG : null);
  return g;
}

/** Each pot's body outline, for the kiln: painting is kept on it. */
export const TEAPOT_BODY = Object.fromEntries(Object.entries(POTS).map(([id, p]) => [id, p.body]));

/** Where each pot's opening is, for the brewing screen's tea surface. */
export const TEAPOT_TIPS = Object.fromEntries(Object.entries(POTS).map(([id,p])=>[id,p.tip.slice(0,2)]));
export const TEAPOT_OPENING = Object.fromEntries(Object.entries(POTS).map(([id, p]) => [id, [p.open[0], p.open[1], p.open[2]]]));
/** Where light catches the body. */
export const TEAPOT_GLINT = Object.fromEntries(Object.keys(POTS).map((id) => [id, [27.2, 31.4]]));

/** The lid alone, centred on its flange, for the brewing screen where it's set aside. */
export function teapotLidShapes(shape, clay) {
  const pot = POTS[shape] || POTS.xishi, [ox, oy] = pot.open;
  return `<g transform="translate(${-ox} ${-oy})">${teapotShapes(shape, clay, { lidOnly: true })}</g>`;
}
