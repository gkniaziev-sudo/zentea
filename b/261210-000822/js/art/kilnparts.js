// A teapot built from parts, for the potter's kiln (Dec 9, 2026; the joint plan of Dima and an art developer,
// after the user found the first kiln "not worked out": "different spouts, shapes"). Every body is a profile
// (its right half, from the base up to the neck), so the places where a spout, a handle and a lid join it are
// worked out from the profile itself, and any spout, handle, lid, knob and feet fit any body. The spout's tip
// is always level with the rim (a pot that can't be filled to the top is no pot, Dima's rule). Drawn in the
// manner of teapots.js: light from the upper left, a body shaded round, the clay's sand, a sheen; raw clay is
// pale and matte. The whole pot is fitted into the vessel's 80×64 box, base on y 59.5, so the table never moves.
import { knobArt } from './teapots.js';

const num = (v) => +(+v).toFixed(2);
const op = (o) => (o == null || o === 1 ? '' : ` opacity="${o}"`);
const P = (d, fill, o) => `<path d="${d}" fill="${fill}"${op(o)}/>`;
const S = (d, stroke, w, o) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${num(w)}" stroke-linecap="round" stroke-linejoin="round"${op(o)}/>`;
const E = (cx, cy, rx, ry, fill, o, rot) => `<ellipse cx="${num(cx)}" cy="${num(cy)}" rx="${num(rx)}" ry="${num(ry)}" fill="${fill}"${op(o)}${rot ? ` transform="rotate(${num(rot)} ${num(cx)} ${num(cy)})"` : ''}/>`;
const C = (cx, cy, r, fill, o) => `<circle cx="${num(cx)}" cy="${num(cy)}" r="${num(r)}" fill="${fill}"${op(o)}/>`;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const toHex = (p) => '#' + p.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const pa = rgb(a), pb = rgb(b); return toHex(pa.map((v, i) => v + (pb[i] - v) * t)); };
const shade = (h, f) => toHex(rgb(h).map((v) => v * f));
const luma = (h) => { const [r, g, b] = rgb(h); return 0.3 * r + 0.59 * g + 0.11 * b; };
function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
let uid = 0;

// ------------------------------------------------------------------ the parts

/** The clays: raw (pale, matte, as it sits on the bench) and fired. Raw zhuni is orange, zisha grey-lilac,
 *  duanni nearly white (Dima). */
export const CLAY = {
  zhuni: { raw: '#D7A07C', fired: '#A04C30' },
  zisha: { raw: '#A8939A', fired: '#6E4048' },
  duanni: { raw: '#E6D9BC', fired: '#C9A268' },
  heini: { raw: '#8E8580', fired: '#3E3430' },
  lvni: { raw: '#B9C2A0', fired: '#7F8C5A' },
};

/** Bodies (身筒): the right half from the base (y 0) up to the neck, x the radius. Names as Yixing has them. */
export const BODIES = {
  xishi: { name: 'Xi Shi', profile: [[13, 0], [19, -2.6], [23, -9], [23.4, -17], [20.4, -25.4], [15, -31.4], [11, -33.2]] },
  shipiao: { name: 'Shi Piao', profile: [[24.6, 0], [25.2, -2.2], [20.6, -11], [14.6, -21], [10.6, -28.6], [8.6, -31.6]], lid: 1.25 },
  fanggu: { name: 'Fang Gu', profile: [[19, 0], [25.4, -4], [28, -11.4], [27, -19], [21, -24.6], [14.6, -26.4]] },
  panhu: { name: 'Pan Hu', profile: [[12, 0], [18.6, -4.4], [21.4, -15.6], [19.6, -27.4], [15, -34], [12.4, -35.4]] },
  bamboo: { name: 'Bamboo', profile: [[20.6, 0], [21.6, -2.4], [21.8, -16], [21.6, -29], [19.6, -32.6], [13.4, -34]], rings: [0.32, 0.7] },
  lotus: { name: 'Lotus', profile: [[14, 0], [20, -2.6], [23.4, -9], [23.4, -16.6], [19.6, -24.4], [11.4, -28.8]], petals: true },
  duoqiu: { name: 'Three balls', profile: [[9, 0], [16.6, -3.6], [20.6, -13], [19.4, -23], [13.4, -29.4], [10, -30.6]], lid: 1.9 },
  pear: { name: 'Pear', profile: [[11, 0], [16.6, -3.6], [18.6, -11.4], [16.4, -21], [11.6, -30], [8.2, -35.6]] },
};
const radiusAt = (b, y) => {
  const p = b.profile;
  for (let i = 0; i < p.length - 1; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[i + 1];
    if (y <= y0 && y >= y1) return x0 + (x1 - x0) * ((y - y0) / (y1 - y0 || 1));
  }
  return p[p.length - 1][0];
};
const heightOf = (b) => -b.profile[b.profile.length - 1][1];
const neckOf = (b) => { const [rx, y] = b.profile[b.profile.length - 1]; return { y, rx, ry: rx * 0.26 }; };

/** Spouts (嘴): where on the body they grow (a share of its height), how far they reach, their widths, and
 *  their line as points from root to tip (Catmull–Rom through them). The tip is always level with the rim. */
export const SPOUTS = {
  straight: { name: 'Straight', root: 0.5, reach: 14, w: [8, 3.6], line: (R, T) => [R, T] },
  curve: { name: 'Short curve', root: 0.36, reach: 15, w: [8.4, 3.6], line: (R, T) => [R, [R[0] + 8.5, R[1] - 1.4], T] },
  swan: { name: 'Swan neck', root: 0.28, reach: 18, w: [8.4, 3.4], line: (R, T) => [R, [R[0] + 7, R[1] + 0.2], [R[0] + 11.4, (R[1] + T[1]) / 2 + 1], [T[0] - 3.4, T[1] + 3], T] },
  three: { name: 'Three bends', root: 0.2, reach: 22, w: [8, 3.2], tipUp: 1.5, line: (R, T) => [R, [R[0] + 6.4, R[1] - 0.6], [R[0] + 9.6, R[1] - 5], [R[0] + 14.6, T[1] + 7], [T[0] - 3, T[1] + 2.4], T] },
  duck: { name: 'Duck beak', root: 0.74, reach: 9.5, w: [9.6, 7.6], tipUp: -0.4, flat: true, line: (R, T) => [R, [R[0] + 5, R[1] - 0.8], T] },
  bamboo: { name: 'Bamboo', root: 0.46, reach: 15, w: [7.6, 4.4], nodes: true, line: (R, T) => [R, T] },
};

/** Handles (把): from a top to a bottom anchor on the left side (shares of the body's height). */
export const HANDLES = {
  ear: { name: 'Ear', at: [0.78, 0.3], w: 4.4 },
  inverted: { name: 'Inverted ear', at: [0.84, 0.36], w: 4.4 },
  triangle: { name: 'Triangle', at: [0.7, 0.12], w: 4 },
  bamboo: { name: 'Bamboo', at: [0.78, 0.28], w: 4.6, nodes: true },
  overhead: { name: 'Overhead', at: [0.86, 0.86], w: 3.6, over: true },
};

/** Lids (盖): pressed on the neck, inset flush with it, or cut from the body and continuing its line. */
export const LIDS = {
  pressed: { name: 'Pressed', dome: 3.8 },
  inset: { name: 'Inset', dome: 2 },
  cut: { name: 'Cut', dome: 0 },
};

/** Knobs (钮): the shop pots' own six, a toad and a tiny Bun. Their heights, for fitting the box. */
export const KNOBS = {
  ball: { name: 'Pearl', h: 8.6 }, button: { name: 'Button', h: 3.6 }, flat: { name: 'Flat', h: 3 },
  bridge: { name: 'Bridge', h: 5.2 }, bud: { name: 'Lotus bud', h: 9.2 }, bamboo: { name: 'Bamboo', h: 8.2 },
  toad: { name: 'Toad', h: 7.8 }, bun: { name: 'Bun', h: 9.2 },
};

/** Feet (足): a flat base, a foot ring, three bead feet. */
export const FEET = { flat: { name: 'Flat base', h: 0 }, ring: { name: 'Foot ring', h: 1.8 }, beads: { name: 'Three beads', h: 2.4 } };

// ------------------------------------------------------------------ drawing

/** Catmull–Rom through points, as cubic Béziers; `closed` false. */
function smooth(pts) {
  if (pts.length === 2) return `M${num(pts[0][0])} ${num(pts[0][1])} L${num(pts[1][0])} ${num(pts[1][1])}`;
  let d = `M${num(pts[0][0])} ${num(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${num(p1[0] + (p2[0] - p0[0]) / 6)} ${num(p1[1] + (p2[1] - p0[1]) / 6)} ${num(p2[0] - (p3[0] - p1[0]) / 6)} ${num(p2[1] - (p3[1] - p1[1]) / 6)} ${num(p2[0])} ${num(p2[1])}`;
  }
  return d;
}
/** Points along a Catmull–Rom line, `n` per stretch. */
function sample(pts, n = 10) {
  if (pts.length === 2) return Array.from({ length: n + 1 }, (_, j) => [pts[0][0] + (pts[1][0] - pts[0][0]) * j / n, pts[0][1] + (pts[1][1] - pts[0][1]) * j / n]);
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** The body's outline: up the right side, across the neck, down the left, and a softly rounded base. */
function bodyPath(b, lift) {
  const R = b.profile.map(([x, y]) => [x, y - lift]);
  const L = R.map(([x, y]) => [-x, y]).reverse();
  const right = smooth(R), left = smooth(L).replace(/^M\S+ \S+/, '');
  const [bx, by] = R[0];
  return `${right} L${num(-R[R.length - 1][0])} ${num(R[R.length - 1][1])}${left} Q0 ${num(by + 1.6)} ${num(bx)} ${num(by)}Z`;
}

/** A tube of clay along a line, wider at its root: the spout. */
function tube(line, [w0, w1]) {
  const pts = sample(line, 10);
  const L = [], Rt = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1, t = i / (pts.length - 1);
    const w = (w0 + (w1 - w0) * Math.pow(t, 0.8)) / 2;
    L.push([p[0] - dy / len * w, p[1] + dx / len * w]); Rt.push([p[0] + dy / len * w, p[1] - dx / len * w]);
  });
  const pt = (q) => `${num(q[0])} ${num(q[1])}`;
  const end = pts[pts.length - 1], pre = pts[pts.length - 2];
  return { d: `M${L.map(pt).join(' L')} L${[...Rt].reverse().map(pt).join(' L')}Z`, tip: end, angle: Math.atan2(end[1] - pre[1], end[0] - pre[0]) * 180 / Math.PI, pts };
}

/** Bamboo nodes across a cubic handle: two short rings at a third and two thirds of its length. */
function nodesOn(d, w) {
  const v = d.match(/-?[\d.]+/g).map(Number);
  if (v.length < 8) return '';
  const [x0, y0, x1, y1, x2, y2, x3, y3] = v;
  const at = (t, a, b, c, e) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * e;
  let g = '';
  for (const t of [0.33, 0.67]) {
    const x = at(t, x0, x1, x2, x3), y = at(t, y0, y1, y2, y3);
    const dx = at(t + 0.01, x0, x1, x2, x3) - x, dy = at(t + 0.01, y0, y1, y2, y3) - y, l = Math.hypot(dx, dy) || 1;
    const nx = -dy / l * (w / 2 + 0.5), ny = dx / l * (w / 2 + 0.5);
    g += `<path d="M${num(x - nx)} ${num(y - ny)} L${num(x + nx)} ${num(y + ny)}" stroke="#000" stroke-opacity="0.35" stroke-width="1.1" stroke-linecap="round"/>`;
  }
  return g;
}

/** The kiln's own surprises (Yixing has no glaze): pear-skin specks (梨皮), a fire mark on one shoulder (火痕),
 *  kiln sweat (窑汗), a glossy patch. Drawn on the body, in its local units. */
function surpriseArt(kind, seed, R, H, lift, deep) {
  const r = rng(seed || 7);
  if (kind === 'pear') {
    let d = '';
    for (let i = 0; i < 90; i++) { const x = -R + r() * 2 * R, y = -lift - r() * H, rr = 0.25 + r() * 0.35; d += `M${num(x)} ${num(y)}h${num(rr)}`; }
    return S(d, '#1A0F0A', 0.6, 0.35);
  }
  const id = `kpz${++uid}`;
  if (kind === 'fire') {
    const x = (r() < 0.5 ? -1 : 1) * R * 0.45;
    return `<radialGradient id="${id}"><stop offset="0" stop-color="#3A1408" stop-opacity="0.55"/><stop offset="0.55" stop-color="#8A2E10" stop-opacity="0.3"/><stop offset="1" stop-color="#8A2E10" stop-opacity="0"/></radialGradient>`
      + E(x, -lift - H * 0.7, R * 0.55, H * 0.32, `url(#${id})`, 1, r() * 40 - 20);
  }
  const x = R * (0.1 + r() * 0.3), y = -lift - H * (0.3 + r() * 0.25);
  return `<radialGradient id="${id}"><stop offset="0" stop-color="#fff" stop-opacity="0.55"/><stop offset="0.5" stop-color="#FFE9C8" stop-opacity="0.18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
    + E(x, y, R * 0.32, H * 0.16, `url(#${id})`, 1, -15) + E(x - 1, y - 0.6, 1.6, 0.6, '#fff', 0.55, -15) + S(`M${num(x - 3)} ${num(y + 2)} q1 2.4 0.4 4.4`, deep, 0.6, 0.35);
}

function toadKnob(y, grad, lo, hi) {
  return E(-3.4, y - 0.6, 1.4, 0.8, lo) + E(3.4, y - 0.6, 1.4, 0.8, lo)
    + E(0, y - 2.2, 4.2, 2.4, grad) + C(-2, y - 4.2, 1.2, grad) + C(2, y - 4.2, 1.2, grad)
    + C(-2.1, y - 4.4, 0.5, '#1A120E', 0.8) + C(1.9, y - 4.4, 0.5, '#1A120E', 0.8)
    + S(`M-1.6 ${num(y - 2.4)} Q0 ${num(y - 1.6)} 1.6 ${num(y - 2.4)}`, lo, 0.4) + E(-1.4, y - 3, 1.2, 0.5, hi, 0.5);
}
function bunKnob(y, grad, lo, hi) {
  return P(`M-4.2 ${num(y)} C-4.4 ${num(y - 5.2)} 4.4 ${num(y - 5.2)} 4.2 ${num(y)}Z`, grad)
    + C(0, y - 4.6, 1.3, grad) + C(-1.4, y - 2.2, 0.38, '#1A120E', 0.75) + C(1.4, y - 2.2, 0.38, '#1A120E', 0.75)
    + S(`M-0.6 ${num(y - 1.5)} Q0 ${num(y - 1.1)} 0.6 ${num(y - 1.5)}`, lo, 0.35) + E(-1.8, y - 3.6, 1.2, 0.6, hi, 0.5);
}

/**
 * A pot of parts in the 80×64 box (no <svg>). `pot`: { body, spout, handle, lid, knob, feet, clay }; `raw`
 * shows it on the bench, pale and matte; `paint` is drawn on the body under the sheen. Returns the shapes.
 */
export function partsPotShapes(pot, { raw = false, paint = '', lid: withLid = true, surprise = null, seed = 1 } = {}) {
  const b = BODIES[pot.body] || BODIES.xishi;
  let sp = SPOUTS[pot.spout] || SPOUTS.straight;
  const hd = HANDLES[pot.handle] || HANDLES.ear;
  if (hd.over && pot.spout === 'three') sp = SPOUTS.swan;   // a long spout would run into the arch (Dima)
  const ld = LIDS[pot.lid] || LIDS.pressed, kn = KNOBS[pot.knob] ? pot.knob : 'ball', ft = FEET[pot.feet] || FEET.flat;
  const clayHex = (CLAY[pot.clay] || CLAY.zhuni)[raw ? 'raw' : 'fired'];
  const dark = luma(clayHex) < 70;
  const hi = mix(clayHex, '#ffffff', dark ? 0.28 : 0.3), lo = shade(clayHex, dark ? 0.55 : 0.64), deep = shade(clayHex, 0.46);
  const n = ++uid, gB = `kpb${n}`, gS = `kps${n}`, gH = `kph${n}`, clip = `kpc${n}`;
  const lift = ft.h, H = heightOf(b);
  const at = (share) => -lift - share * H;
  const neck = neckOf(b), ny = neck.y - lift;
  const bodyD = bodyPath(b, lift);

  // the spout's root on the right side, its tip level with the rim
  const ry = at(sp.root), rx = radiusAt(b, ry + lift) - 4;
  const tipY = ny - 0.6 - (sp.tipUp || 0);
  const spout = tube(sp.line([rx, ry], [rx + 3 + sp.reach, tipY]), sp.w);

  // the lid: its dome over the neck, then the knob on top
  const lrx = ld === LIDS.inset ? neck.rx - 0.6 : neck.rx + 0.4;
  const domeH = (ld === LIDS.cut ? neck.rx * 0.42 : ld.dome) * (b.lid || 1);
  const fl = ny - 0.6, top = fl - domeH;
  const knobTop = top - KNOBS[kn].h;

  // the handle: a tube from top to bottom anchor, or an arch over the lid
  let handleD;
  if (hd.over) {
    const y = at(hd.at[0]), x = radiusAt(b, y + lift) - 1.4, peak = knobTop - 7;
    handleD = `M${num(-x)} ${num(y)} C${num(-x - 5)} ${num(peak)} ${num(x + 5)} ${num(peak)} ${num(x)} ${num(y)}`;
  } else {
    const yt = at(hd.at[0]), yb = at(hd.at[1]);
    const t = [-(radiusAt(b, yt + lift) - 2), yt], bo = [-(radiusAt(b, yb + lift) - 2), yb];
    const out = Math.min(t[0], bo[0]);
    handleD = pot.handle === 'triangle' ? `M${num(t[0])} ${num(t[1])} L${num(out - 12)} ${num(t[1] + 1.4)} L${num(bo[0])} ${num(bo[1])}`
      : pot.handle === 'inverted' ? `M${num(t[0])} ${num(t[1])} C${num(out - 16)} ${num(t[1] - 6)} ${num(out - 7)} ${num(bo[1] + 2)} ${num(bo[0])} ${num(bo[1])}`
        : `M${num(t[0])} ${num(t[1])} C${num(out - 13)} ${num(t[1] - 2)} ${num(out - 12)} ${num(bo[1] + 3)} ${num(bo[0])} ${num(bo[1])}`;
  }
  const handle = S(handleD, lo, hd.w + 0.9) + S(handleD, clayHex, hd.w * 0.78) + S(handleD, hi, hd.w * 0.24, raw ? 0.3 : 0.55)
    + (hd.nodes ? nodesOn(handleD, hd.w) : '');

  let defs = `<radialGradient id="${gB}" cx="0.36" cy="0.3" r="0.82" fx="0.3" fy="0.24"><stop offset="0" stop-color="${hi}"/><stop offset="0.42" stop-color="${clayHex}"/><stop offset="0.85" stop-color="${lo}"/><stop offset="1" stop-color="${deep}"/></radialGradient>`
    + `<linearGradient id="${gS}" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset="0.5" stop-color="${clayHex}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`
    + `<radialGradient id="${gH}"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? 0.3 : 0.38}"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`
    + `<clipPath id="${clip}"><path d="${bodyD}"/></clipPath>`;
  const G = `url(#${gB})`;
  const baseR = b.profile[0][0];

  let g = E(0, 0.2, baseR + 9, 1.9, '#000', 0.16) + E(0, 0.1, baseR + 1, 1.2, '#000', 0.18);   // contact shadow
  if (!hd.over) g += `<g class="kp-handle">${handle}</g>`;
  // the spout behind the body, its open tip
  g += `<g class="kp-spout">` + P(spout.d, `url(#${gS})`) + S(spout.d, deep, 0.5, 0.5);
  if (sp.nodes) for (const k of [0.35, 0.68]) {
    const p = spout.pts[Math.round(k * (spout.pts.length - 1))], q = spout.pts[Math.round(k * (spout.pts.length - 1)) + 1];
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]), w = 2.6;
    g += S(`M${num(p[0] + Math.sin(a) * w)} ${num(p[1] - Math.cos(a) * w)} L${num(p[0] - Math.sin(a) * w)} ${num(p[1] + Math.cos(a) * w)}`, lo, 1.1);
  }
  const [tx, ty] = spout.tip, tw = sp.w[1] / 2 + 0.5;
  g += E(tx, ty, tw, sp.flat ? 1.4 : 1, lo, 1, spout.angle + 90) + E(tx, ty + 0.15, tw * 0.66, sp.flat ? 0.8 : 0.6, '#1A120E', 0.85, spout.angle + 90) + '</g>';
  // feet
  if (ft === FEET.ring) { const fr = baseR * 0.78; g += P(`M${num(-fr)} ${num(-lift - 0.6)} V-0.5 A${num(fr)} 1.4 0 0 0 ${num(fr)} -0.5 V${num(-lift - 0.6)}Z`, lo); }
  if (ft === FEET.beads) for (const [x, r, o] of [[0, 1.8, 0.8], [-baseR * 0.66, 2.2, 1], [baseR * 0.66, 2.2, 1]]) g += E(x, -1.3, r, 1.5, o < 1 ? deep : G, o) + E(x - 0.5, -1.8, r * 0.4, 0.5, hi, 0.4);
  // the body
  g += P(bodyD, G);
  let inside = '';
  const r = rng((pot.body.length * 31 + pot.clay.length * 7) * 97 + 13);
  let a = '', c2 = '';
  for (let i = 0; i < 90; i++) {
    const x = -30 + r() * 60, y = -lift - r() * (H + 2), rr = 0.18 + r() * 0.28;
    (r() < 0.55 ? (a += `M${num(x)} ${num(y)}h${num(rr)}`) : (c2 += `M${num(x)} ${num(y)}h${num(rr)}`));
  }
  inside += S(a, dark ? '#000' : deep, 0.45, dark ? 0.4 : 0.3) + S(c2, '#fff', 0.4, dark ? 0.07 : 0.2);
  if (b.rings) for (const k of b.rings) { const y = at(k), w = radiusAt(b, y + lift); inside += S(`M${num(-w)} ${num(y)} Q0 ${num(y + 3.4)} ${num(w)} ${num(y)}`, lo, 1.4) + S(`M${num(-w)} ${num(y - 1)} Q0 ${num(y + 2.4)} ${num(w)} ${num(y - 1)}`, hi, 0.6, 0.55); }
  if (b.petals) {
    // a ring of lotus petals round the lower body, each lit on its left
    const y0 = -lift + 0.6, h = H * 0.46;
    for (let i = -3; i <= 3; i++) {
      const x = i * 6.6, w = 7.6 - Math.abs(i) * 0.5, hh = h * (1 - Math.abs(i) * 0.06);
      const d = `M${num(x - w / 2)} ${num(y0)} C${num(x - w / 2 - 0.6)} ${num(y0 - hh * 0.6)} ${num(x - 1.4)} ${num(y0 - hh * 0.92)} ${num(x)} ${num(y0 - hh)} C${num(x + 1.4)} ${num(y0 - hh * 0.92)} ${num(x + w / 2 + 0.6)} ${num(y0 - hh * 0.6)} ${num(x + w / 2)} ${num(y0)}Z`;
      inside += P(d, hi, 0.22) + S(d, lo, 0.6, 0.8);
    }
  }
  const R0 = Math.max(...b.profile.map((p) => p[0]));
  if (!raw && surprise) inside += surpriseArt(surprise, seed, R0, H, lift, deep);
  if (!raw) inside += E(-R0 * 0.38, -lift - H * 0.66, R0 * 0.48, H * 0.2, `url(#${gH})`) + E(-R0 * 0.46, -lift - H * 0.7, 3.2, 1.6, '#fff', dark ? 0.22 : 0.32);
  else inside += `<rect x="-40" y="${num(-lift - H - 4)}" width="80" height="${num(H + 8)}" fill="#E8DCC8" opacity="0.12"/>`;   // the matte bloom of drying clay
  inside += P(`M0 ${num(-lift + 1)} C${num(R0 * 0.8)} ${num(-lift + 1)} ${num(R0 * 1.2)} ${num(-lift - H * 0.3)} ${num(R0 * 1.1)} ${num(-lift - H * 0.62)} C${num(R0 * 0.9)} ${num(-lift - H * 0.25)} ${num(R0 * 0.6)} ${num(-lift - 1)} 0 ${num(-lift - 1)}Z`, deep, 0.18);
  g += `<g clip-path="url(#${clip})">${inside}</g>` + S(bodyD, deep, 0.6, 0.55);
  const under = g; g = '';

  // the gallery round the opening (a cut lid has none: it continues the body), then the lid and the knob
  if (ld !== LIDS.cut) g += E(0, ny + 0.4, neck.rx + 1.6, neck.ry + 0.9, lo) + E(0, ny, neck.rx + 1, neck.ry + 0.5, hi, 0.9);
  if (!withLid) return wrap(g + E(0, ny, neck.rx, neck.ry, '#1A120E', 0.9));
  const ory = neck.ry;
  g += '<g class="kp-lid">' + E(0, fl + 0.4, lrx + 0.2, ory + 0.3, deep, ld === LIDS.cut ? 0.35 : 0.7);
  const dome = `M${num(-lrx)} ${num(fl)} C${num(-lrx * 0.9)} ${num(top)} ${num(lrx * 0.9)} ${num(top)} ${num(lrx)} ${num(fl)} A${num(lrx)} ${num(ory)} 0 0 1 ${num(-lrx)} ${num(fl)}Z`;
  g += P(dome, G) + S(`M${num(-lrx)} ${num(fl)} A${num(lrx)} ${num(ory)} 0 0 0 ${num(lrx)} ${num(fl)}`, deep, 0.6, ld === LIDS.cut ? 0.35 : 0.6);
  if (!raw) g += S(`M${num(-lrx * 0.7)} ${num(fl - domeH * 0.45)} Q${num(-lrx * 0.3)} ${num(top + 0.4)} 1 ${num(top + 0.3)}`, '#fff', 0.7, 0.28);
  g += C(lrx * 0.5, fl - domeH * 0.42 - 0.2, 0.45, '#1A120E', 0.7);   // the air hole: no pot pours without it
  const ky = fl - domeH * 0.75 + 0.3;   // the dome's real crown: a cubic reaches three quarters of its controls
  const big = (art) => `<g transform="translate(0 ${num(ky)}) scale(1.45) translate(0 ${num(-ky)})">${art}</g>`;
  g += '<g class="kp-knob">' + (kn === 'toad' ? big(toadKnob(ky, G, lo, hi)) : kn === 'bun' ? big(bunKnob(ky, G, lo, hi))
    : `<g transform="translate(-38 0)">${knobArt(kn, ky, G, clayHex, lo, hi, null)}</g>`) + '</g></g>';
  if (hd.over) g += `<g class="kp-handle">${handle}</g>`;
  return wrap(g);

  /** Fits what was drawn into the 80×64 box, base on y 59.5. */
  function wrap(over) {
    const minX = Math.min(-R0, hd.over ? -R0 : -R0 - 14, spout.pts.reduce((m, p) => Math.min(m, p[0]), 0));
    const maxX = Math.max(R0, tx + 2);
    const minY = Math.min(knobTop, hd.over ? knobTop - 9 : knobTop) - 0.6;
    const k = Math.min(74 / (maxX - minX), 56 / (0.8 - minY), 1.15);
    const ox = 40 - k * (minX + maxX) / 2;
    const T = `translate(${num(ox)} 59.5) scale(${num(k)})`;
    // The painting is in the box's own units (where a finger touched), kept on the body by its outline.
    const pc = `kpp${n}`;
    return `<defs>${defs}<clipPath id="${pc}"><path d="${bodyD}" transform="${T}"/></clipPath></defs><g class="kp-pot"><g class="kp-under" transform="${T}">${under}</g>`
      + `<g class="kp-paint" clip-path="url(#${pc})">${paint}<g class="kp-live"></g></g><g transform="${T}">${over}</g></g>`;
  }
}

export const partsPotSVG = (pot, size = 80, opts = {}) =>
  `<svg viewBox="0 0 80 64" width="${size}" height="${Math.round(size * 64 / 80)}" aria-hidden="true">${partsPotShapes(pot, opts)}</svg>`;

/** A random pot: any part with any other (the kiln's "Surprise me"). */
export function randomPot(rand = Math.random) {
  const one = (o) => { const k = Object.keys(o); return k[Math.floor(rand() * k.length)]; };
  return { body: one(BODIES), spout: one(SPOUTS), handle: one(HANDLES), lid: one(LIDS), knob: one(KNOBS), feet: one(FEET), clay: one(CLAY) };
}

/** The shop's eight pots as sets of parts: the "Classic" row. Dragon and Moon Ru are painting, not shape. */
export const CLASSICS = {
  xishi: { body: 'xishi', spout: 'curve', handle: 'inverted', lid: 'inset', knob: 'ball', feet: 'flat', clay: 'zisha' },
  shipiao: { body: 'shipiao', spout: 'straight', handle: 'triangle', lid: 'pressed', knob: 'bridge', feet: 'beads', clay: 'zhuni' },
  fanggu: { body: 'fanggu', spout: 'curve', handle: 'ear', lid: 'pressed', knob: 'button', feet: 'ring', clay: 'duanni' },
  panhu: { body: 'panhu', spout: 'straight', handle: 'ear', lid: 'inset', knob: 'flat', feet: 'flat', clay: 'heini' },
  bamboo: { body: 'bamboo', spout: 'bamboo', handle: 'bamboo', lid: 'pressed', knob: 'bamboo', feet: 'flat', clay: 'lvni' },
  lotus: { body: 'lotus', spout: 'curve', handle: 'ear', lid: 'pressed', knob: 'bud', feet: 'ring', clay: 'zhuni' },
  duoqiu: { body: 'duoqiu', spout: 'curve', handle: 'ear', lid: 'cut', knob: 'ball', feet: 'flat', clay: 'zisha' },
  pear: { body: 'pear', spout: 'swan', handle: 'ear', lid: 'pressed', knob: 'ball', feet: 'ring', clay: 'zhuni' },
};
