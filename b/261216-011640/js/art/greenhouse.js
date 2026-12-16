// The greenhouse screen's backdrop (Dec 9, 2026). Web version only, drawn by hand in the game's flat vector
// manner. The greenhouse was a place first (the experts' call), then the user's call after a second panel: a
// full-screen room of its own, without Bun, where the plants stand large one at a time (js/ui/greenhouse.js).
// The painted ChatGPT view tried behind the glass was dropped for this one, the user's call: "make a beautiful
// one yourself, at least with the landscape's edges closed by trees or mountains, it's cosier".
//
// In a 390×420 box, kept at the bottom (xMidYMax slice), back to front: the garden through the glass (sky, sun
// or moon, far peaks in mist, a hill with a waterfall and a pagoda, a pond with lotuses and a moon bridge, closed
// at the edges by an old pine on the left, a flowering cherry and bamboo on the right, rocks and ferns at the
// foot), then the glass house's arch and ribs, two paper lanterns, ivy from the roof, a long teak bench and a
// two-board rosewood étagère behind it, where the plants stand (SPOTS).

const f1 = (v) => (Math.round(v * 10) / 10).toString();
const rnd = (i, salt = 0) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };

/** The box: 390 wide, from y -90 (more glass and sky over the arch) to 420. */
export const BOX = [390, 510];
export const VIEWBOX = '0 -90 390 510';
/**
 * Where the plants stand (the user's call: all of them at once, not one at a time): five along the bench, four on
 * the étagère's low board, three on its top one, each row smaller with distance and set between the row in front,
 * so every pot shows. In the order they're filled: the middle of the front row first, so one plant sits centre.
 * x, y: the foot of the plant's 100×120 box (x 50, y 118 in it); k: its scale.
 */
export const SPOTS = [
  [195, 366, 0.8], [117, 366, 0.8], [273, 366, 0.8], [39, 366, 0.8], [351, 366, 0.8],
  [156, 288, 0.7], [234, 288, 0.7], [78, 288, 0.7], [312, 288, 0.7],
  [195, 222, 0.6], [117, 222, 0.6], [273, 222, 0.6],
].map(([x, y, k]) => ({ x, y, k }));
const TIERS = [[38, 352, 288], [80, 310, 222]];   // the étagère's boards: from x, to x, top at y

const DAY = {
  sky: ['#A9CFCB', '#E6E2C0', '#F7D3A4'], sun: '#FFF4D4', sunGlow: '#FFE7B0', cloud: '#FFFFFF', cloudO: 0.75,
  far: ['#B7C6CF', '#A7B9C4'], farLit: '#CDD8DC', snow: '#F4F1EA', mist: '#FBF3E2',
  mid: '#93B29A', midLit: '#AFC9A6', midDark: '#7B9C86', pagoda: '#7D8F84', pagodaRoof: '#5C6F66', falls: '#F2F7F4',
  near: ['#6E9A72', '#5E8B66', '#82AC7E'], blossomFar: '#EFBCC8',
  water: ['#CFE0D6', '#A9C8BE', '#8DB5AA'], waterLine: '#FFFFFF', pad: '#6FA060', padDark: '#52834E', lotus: '#F4A8BE', lotusLit: '#FCE0E6',
  bridge: '#C8452E', bridgeDark: '#933222', bridgeLit: '#E0694C',
  pine: ['#2F5A44', '#3F7354', '#5E9268'], pineBark: '#6A4A36', pineBarkLit: '#937058', pineBarkDark: '#45301F',
  cherry: ['#E890AA', '#F3B3C6', '#FCDCE5'], cherryDeep: '#C96E8E', cherryWhite: '#FFF5F8', cherryEye: '#D24E78', cherryBark: '#5E3E36', cherryBarkLit: '#83594C',
  bamboo: '#7FA65A', bambooLit: '#A6C77A', bambooDark: '#5E844A', bambooLeaf: '#6E9A52',
  rock: '#8E9A94', rockLit: '#B3BDB6', rockDark: '#66726C', moss: '#7FA460', fern: ['#4F8450', '#6C9E60', '#8DBA74'],
  azalea: '#E5708E', azaleaLit: '#F6A3B8',
  glass: '#FFFFFF', glassO: 0.06, iron: '#4A3B31', teak: '#94603E', teakLit: '#C08A5C', teakDark: '#5C3A24', gold: '#D2A75C',
  rose: '#7A3E2C', roseLit: '#A35A40', roseDark: '#4E2416',
  leaf: '#5E9A58', leafDark: '#3F7442', leafLit: '#8FC47C',
  lantern: '#F3A43E', lanternLit: '#FFD98A', rib: '#C8711F', cap: '#3A2618', tassel: '#C8452E', lanternGlow: 0.3,
  shade: 0,
};
const NIGHT = {
  sky: ['#0F1733', '#1C2850', '#363B68'], sun: '#F2EED8', sunGlow: '#C8D2FF', cloud: '#B8C4E8', cloudO: 0.14,
  far: ['#2C3858', '#27324F'], farLit: '#3A4668', snow: '#8E9AC0', mist: '#5A6690',
  mid: '#233349', midLit: '#2C3E54', midDark: '#1B2A3E', pagoda: '#1E2A3C', pagodaRoof: '#141E2E', falls: '#A8B8DC',
  near: ['#1B2C34', '#16252E', '#24383E'], blossomFar: '#5E4E72',
  water: ['#2A3560', '#1E2A4C', '#18223E'], waterLine: '#C8D4FF', pad: '#2A4A3E', padDark: '#1E3A32', lotus: '#B87C98', lotusLit: '#E0B8CC',
  bridge: '#8A3426', bridgeDark: '#5A2018', bridgeLit: '#A84A34',
  pine: ['#14261E', '#1C3428', '#2A4A38'], pineBark: '#2E2420', pineBarkLit: '#463830', pineBarkDark: '#1C1512',
  cherry: ['#6E4A6A', '#86607E', '#A88AA4'], cherryDeep: '#4E3450', cherryWhite: '#C6AEC6', cherryEye: '#6A3A5E', cherryBark: '#2A1E22', cherryBarkLit: '#3E2E32',
  bamboo: '#2E4A30', bambooLit: '#3E5E3C', bambooDark: '#1F3624', bambooLeaf: '#284430',
  rock: '#3A424A', rockLit: '#4C5660', rockDark: '#272E36', moss: '#2E4A34', fern: ['#1A3024', '#24402E', '#30523A'],
  azalea: '#7A4460', azaleaLit: '#9A6280',
  glass: '#C8D4FF', glassO: 0.04, iron: '#2A211C', teak: '#5E3C28', teakLit: '#86593A', teakDark: '#36210F', gold: '#B08A48',
  rose: '#4A2418', roseLit: '#6A3A28', roseDark: '#2E140C',
  leaf: '#3C6644', leafDark: '#284A32', leafLit: '#5C8A5C',
  lantern: '#FFB24A', lanternLit: '#FFE6A8', rib: '#D07A24', cap: '#2A1A10', tassel: '#B83A26', lanternGlow: 0.55,
  shade: 0.12,
};

// ---------------------------------------------------------------- shapes

const blob = (x, y, rx, ry) => `M${f1(x - rx)} ${f1(y)}a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(2 * rx)} 0a${f1(rx)} ${f1(ry)} 0 1 0 ${f1(-2 * rx)} 0Z`;

/** A smooth ridge through points, closed down to `base`. */
function ridge(pts, base) {
  let d = `M${pts[0][0]} ${base} L${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const mx = (x0 + x1) / 2;
    d += ` C${f1(mx)} ${y0} ${f1(mx)} ${y1} ${x1} ${y1}`;
  }
  return `${d} L${pts[pts.length - 1][0]} ${base}Z`;
}

/** A flat pad of pine needles: a dark underside, the body, and a scalloped lit top, as on the ink pines. */
function pinePad(x, y, w, h, c, seed) {
  const dark = blob(x, y + h * 0.28, w * 0.5, h * 0.42);
  let body = '', lit = '';
  const n = Math.max(4, Math.round(w / 13));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, bx = x - w / 2 + u * w;
    const lift = Math.sin(u * Math.PI) * h * 0.55;
    const r = w / n * (0.75 + rnd(i, seed) * 0.35);
    body += blob(bx, y - lift * 0.55, r, r * 0.78);
    lit += blob(bx - r * 0.2, y - lift * 0.55 - r * 0.32, r * 0.62, r * 0.42);
  }
  return `<path d="${dark}" fill="${c.pine[0]}"/><path d="${body}" fill="${c.pine[1]}"/><path d="${lit}" fill="${c.pine[2]}"/>`;
}

/** A cloud of blossom, built like a cumulus (the user's call: "fuller and more detailed"): round clumps with a
 *  deep pink shade underneath, a mid body and a lit cap toward the sun on the upper left; small flowers
 *  scalloping the edge, twigs poking through, and open five-petalled flowers with a dark eye on top. */
function blossom(x, y, rx, ry, c, seed, n = 46) {
  const clumps = Math.max(4, Math.round(rx / 8));
  let deep = '', body = '', lit = '', edge = ['', ''], twigs = '', flowers = ['', ''], eyes = '', buds = '';
  for (let i = 0; i < clumps; i++) {
    const a = rnd(i, seed + 7) * Math.PI * 2, d = Math.sqrt(rnd(i, seed + 8)) * 0.72;
    const cx = x + Math.cos(a) * rx * d, cy = y + Math.sin(a) * ry * d;
    const R = Math.min(rx, ry) * (0.42 + rnd(i, seed + 9) * 0.3);
    deep += blob(cx + R * 0.08, cy + R * 0.22, R, R * 0.9);
    body += blob(cx, cy, R * 0.92, R * 0.82);
    lit += blob(cx - R * 0.26, cy - R * 0.3, R * 0.58, R * 0.46);
  }
  // Small flowers scalloping the cloud's edge, deeper below, lighter above.
  for (let i = 0; i < n; i++) {
    const a = rnd(i, seed) * Math.PI * 2, d = 0.78 + rnd(i, seed + 1) * 0.28;
    const px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d, r = 2.4 + rnd(i, seed + 2) * 2.4;
    edge[Math.sin(a) > 0.15 ? 0 : 1] += blob(px, py, r, r * 0.9);
  }
  // Twigs poking out of the blossom.
  for (let i = 0; i < Math.max(3, Math.round(rx / 14)); i++) {
    const a = rnd(i, seed + 20) * Math.PI * 2, x0 = x + Math.cos(a) * rx * 0.55, y0 = y + Math.sin(a) * ry * 0.55;
    const x1 = x + Math.cos(a) * rx * 1.12, y1 = y + Math.sin(a) * ry * 1.12;
    twigs += `M${f1(x0)} ${f1(y0)} Q${f1((x0 + x1) / 2 + 4)} ${f1((y0 + y1) / 2 - 3)} ${f1(x1)} ${f1(y1)}`;
    buds += blob(x1, y1, 1.6, 1.4);
  }
  // Open flowers: five round petals round a dark eye, most on the lit upper side.
  const m = Math.round(n * 0.5);
  for (let i = 0; i < m; i++) {
    const a = rnd(i, seed + 30) * Math.PI * 2, d = Math.sqrt(rnd(i, seed + 31)) * 0.95;
    let px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d;
    if (py > y + ry * 0.35 && rnd(i, seed + 32) > 0.3) py = y - (py - y) * 0.6;
    const r = 2.2 + rnd(i, seed + 33) * 1.6, turn = rnd(i, seed + 34) * 1.26, tone = py < y - ry * 0.1 ? 1 : 0;
    for (let k = 0; k < 5; k++) {
      const t = turn + k * 1.2566;
      flowers[tone] += blob(px + Math.cos(t) * r * 0.62, py + Math.sin(t) * r * 0.62, r * 0.55, r * 0.5);
    }
    eyes += blob(px, py, r * 0.26, r * 0.26);
  }
  return `<path d="${deep}" fill="${c.cherryDeep}"/><path d="${edge[0]}" fill="${c.cherryDeep}"/><path d="${body}" fill="${c.cherry[0]}"/>`
    + `<path d="${edge[1]}" fill="${c.cherry[1]}"/><path d="${twigs}" fill="none" stroke="${c.cherryBark}" stroke-width="1.3" stroke-linecap="round"/>`
    + `<path d="${buds}" fill="${c.cherryEye}"/><path d="${lit}" fill="${c.cherry[1]}"/>`
    + `<path d="${flowers[0]}" fill="${c.cherry[2]}"/><path d="${flowers[1]}" fill="${c.cherryWhite}"/><path d="${eyes}" fill="${c.cherryEye}"/>`;
}

function sky(c, night) {
  let s = `<defs><linearGradient id="gvSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.sky[0]}"/><stop offset="0.55" stop-color="${c.sky[1]}"/><stop offset="1" stop-color="${c.sky[2]}"/></linearGradient>
    <radialGradient id="gvSun"><stop offset="0" stop-color="${c.sunGlow}" stop-opacity="${night ? 0.45 : 0.75}"/><stop offset="1" stop-color="${c.sunGlow}" stop-opacity="0"/></radialGradient></defs>`;
  s += '<rect x="0" y="-200" width="390" height="500" fill="url(#gvSky)"/>';
  if (night) {
    let stars = '';
    for (let i = 0; i < 46; i++) {
      const x = rnd(i, 61) * 390, y = rnd(i, 62) * 190, r = 0.5 + rnd(i, 63) * 0.9;
      stars += `<circle class="tw" cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#FFF8E0" style="animation-duration:${f1(3 + rnd(i, 64) * 4)}s;animation-delay:-${f1(rnd(i, 65) * 6)}s"/>`;
    }
    s += stars;
    s += `<circle cx="250" cy="104" r="62" fill="url(#gvSun)"/><circle cx="250" cy="104" r="15" fill="${c.sun}"/><circle cx="245" cy="100" r="3" fill="#DAD4BC" opacity="0.5"/><circle cx="255" cy="109" r="2.2" fill="#DAD4BC" opacity="0.45"/>`;
  } else {
    s += `<circle cx="132" cy="176" r="110" fill="url(#gvSun)"/><circle cx="132" cy="176" r="24" fill="${c.sun}"/>`;
  }
  // Long soft clouds.
  for (const [x, y, w] of [[118, 96, 64], [262, 150, 52], [330, 64, 40]]) {
    s += `<path d="${blob(x, y, w, 7)}${blob(x - w * 0.3, y - 5, w * 0.42, 7)}${blob(x + w * 0.25, y - 4, w * 0.35, 6)}" fill="${c.cloud}" opacity="${c.cloudO}"/>`;
  }
  return s;
}

function hills(c, night) {
  let s = '';
  // Far peaks, each lit on its left with a little snow, fading into mist at their foot.
  s += `<path d="${ridge([[-20, 196], [40, 160], [96, 196], [168, 132], [236, 186], [300, 146], [356, 182], [410, 160]], 250)}" fill="${c.far[0]}"/>`;
  for (const [x, y, w] of [[40, 160, 30], [168, 132, 40], [300, 146, 34]]) {
    s += `<path d="M${x} ${y} C${x - w * 0.3} ${y + 14} ${x - w * 0.55} ${y + 30} ${x - w} ${y + 46} L${x - w * 0.3} ${y + 46} C${x - 6} ${y + 30} ${x - 2} ${y + 14} ${x} ${y}Z" fill="${c.farLit}" opacity="0.8"/>`;
    s += `<path d="M${x} ${y} C${x - 5} ${y + 5} ${x - 9} ${y + 8} ${x - 13} ${y + 12} L${x - 8} ${y + 10} L${x - 4} ${y + 13} L${x} ${y + 9} L${x + 4} ${y + 12} L${x + 9} ${y + 9} C${x + 5} ${y + 6} ${x + 3} ${y + 3} ${x} ${y}Z" fill="${c.snow}" opacity="${night ? 0.5 : 0.85}"/>`;
  }
  s += `<path d="${ridge([[-20, 220], [60, 200], [130, 214], [210, 196], [280, 210], [350, 198], [410, 212]], 260)}" fill="${c.far[1]}"/>`;
  s += `<defs><linearGradient id="gvMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.mist}" stop-opacity="0"/><stop offset="0.6" stop-color="${c.mist}" stop-opacity="${night ? 0.35 : 0.8}"/><stop offset="1" stop-color="${c.mist}" stop-opacity="0"/></linearGradient></defs>`;
  s += '<rect x="0" y="196" width="390" height="70" fill="url(#gvMist)"/>';
  // The middle hills: a wooded one on the left with a waterfall, one on the right with a small pagoda.
  s += `<path d="${ridge([[-20, 236], [30, 206], [92, 192], [150, 222], [196, 250]], 290)}" fill="${c.mid}"/>`;
  s += `<path d="${ridge([[190, 252], [250, 222], [300, 196], [352, 210], [410, 226]], 290)}" fill="${c.mid}"/>`;
  s += `<path d="M30 206 C50 200 70 194 92 192 C80 204 66 222 60 250 L30 250Z" fill="${c.midLit}" opacity="0.7"/>`;
  s += `<path d="M300 196 C286 204 272 214 262 232 L300 232Z" fill="${c.midLit}" opacity="0.6"/>`;
  // Little round trees on the hills.
  let trees = '', treesDark = '';
  for (let i = 0; i < 16; i++) {
    const left = i < 8, x = left ? 8 + i * 17 + rnd(i, 71) * 8 : 214 + (i - 8) * 22 + rnd(i, 71) * 8;
    const top = left ? 236 - Math.sin((x + 20) / 216 * Math.PI) * 34 : 252 - Math.sin((x - 190) / 220 * Math.PI) * 46;
    const r = 6 + rnd(i, 72) * 4;
    trees += blob(x, top + r * 0.6, r, r * 0.8);
    treesDark += blob(x + r * 0.3, top + r * 1.1, r * 0.8, r * 0.5);
  }
  s += `<path d="${treesDark}" fill="${c.midDark}"/><path d="${trees}" fill="${c.midLit}" opacity="0.85"/>`;
  // The waterfall: a thin white ribbon down the left hill, with spray at its foot.
  s += `<path d="M86 200 C84 214 88 226 84 240 C82 250 86 258 84 268 L92 268 C92 258 90 250 92 240 C96 226 92 214 94 200Z" fill="${c.falls}" opacity="0.9"/>`;
  s += `<path d="M88 206 V232 M90 240 V262" stroke="#FFFFFF" stroke-width="0.8" opacity="${night ? 0.3 : 0.7}"/>`;
  s += `<path d="${blob(88, 270, 14, 4)}${blob(80, 268, 7, 3)}${blob(97, 268, 7, 3)}" fill="${c.falls}" opacity="0.7"/>`;
  // The pagoda on the right hill: three roofs with upturned eaves, lit windows at night.
  const px = 300, py = 196;
  let p = `<rect x="${px - 4}" y="${py - 32}" width="8" height="32" fill="${c.pagoda}"/>`;
  [[py - 4, 15], [py - 15, 12], [py - 25, 9]].forEach(([y, w]) => {
    p += `<path d="M${px - w - 3} ${y - 1} Q${px - w} ${y - 3} ${px - w + 2} ${y - 4} L${px - 3} ${y - 8} L${px + 3} ${y - 8} L${px + w - 2} ${y - 4} Q${px + w} ${y - 3} ${px + w + 3} ${y - 1} Q${px} ${y - 3} ${px - w - 3} ${y - 1}Z" fill="${c.pagodaRoof}"/>`;
  });
  p += `<path d="M${px} ${py - 33} V${py - 40}" stroke="${c.pagodaRoof}" stroke-width="1.2"/>`;
  if (night) p += `<rect x="${px - 1.6}" y="${py - 12}" width="3.2" height="4" fill="#FFD27A"/><rect x="${px - 1.4}" y="${py - 22}" width="2.8" height="3" fill="#FFD27A" opacity="0.8"/>`;
  s += p;
  s += '<rect x="0" y="246" width="390" height="34" fill="url(#gvMist)" opacity="0.8"/>';
  return s;
}

function pond(c, night) {
  let s = `<defs><linearGradient id="gvWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.water[0]}"/><stop offset="0.5" stop-color="${c.water[1]}"/><stop offset="1" stop-color="${c.water[2]}"/></linearGradient></defs>`;
  // The far shore: a band of shrubs with two far blossom trees.
  let near0 = '', near1 = '', near2 = '';
  for (let i = 0; i < 26; i++) {
    const x = -6 + i * 16 + rnd(i, 81) * 8, r = 9 + rnd(i, 82) * 8, y = 280 - r * 0.4;
    near0 += blob(x, y + 4, r * 1.1, r * 0.55);
    if (i % 2) near1 += blob(x + 3, y, r * 0.8, r * 0.55); else near2 += blob(x - 2, y - 2, r * 0.6, r * 0.4);
  }
  s += `<path d="${near0}" fill="${c.near[1]}"/><path d="${near1}" fill="${c.near[0]}"/><path d="${near2}" fill="${c.near[2]}" opacity="0.8"/>`;
  for (const [x, r] of [[150, 14], [232, 12]]) s += `<path d="${blob(x, 266, r, r * 0.7)}${blob(x + r * 0.6, 262, r * 0.6, r * 0.5)}" fill="${c.blossomFar}" opacity="${night ? 0.7 : 0.9}"/>`;
  // The water, with the sky's light in it and soft lines.
  s += '<rect x="0" y="284" width="390" height="80" fill="url(#gvWater)"/>';
  if (!night) s += `<ellipse cx="132" cy="296" rx="70" ry="5" fill="${c.sunGlow}" opacity="0.55"/>`;
  else s += `<path d="M244 290 h12 M242 298 h16 M246 306 h8" stroke="${c.sun}" stroke-width="1.6" opacity="0.5"/>`;
  let lines = '';
  for (let i = 0; i < 14; i++) { const x = rnd(i, 91) * 380, y = 292 + rnd(i, 92) * 62, w = 10 + rnd(i, 93) * 26; lines += `M${f1(x)} ${f1(y)} h${f1(w)}`; }
  s += `<path d="${lines}" stroke="${c.waterLine}" stroke-width="1" opacity="${night ? 0.18 : 0.45}"/>`;
  // The moon bridge on the right: a red arch over a narrow inlet, its feet on two grassy banks that come down
  // from the far shore (it stood in open water: the user's note), with railing posts and its reflection.
  const bx = 300, by = 296, br = 34;
  {
    const L = bx - br - 14, R = bx + br + 14;
    const left = `M${L - 38} 282 C${L - 34} 302 ${L - 12} 314 ${L + 12} 313 C${L + 28} 312 ${L + 32} 296 ${L + 26} 282Z`;
    const right = `M${R - 26} 282 C${R - 32} 298 ${R - 24} 312 ${R - 6} 314 C${R + 18} 316 ${R + 38} 321 394 328 L394 282Z`;
    s += `<path d="M${L - 34} 314 Q${L - 10} 318 ${L + 14} 315 M${R - 8} 316 Q${R + 30} 322 394 330" stroke="${c.waterLine}" stroke-width="1.2" opacity="${night ? 0.15 : 0.4}" fill="none"/>`;
    s += `<path d="${left}${right}" fill="${c.rockDark}"/>`;
    s += `<path d="${left}${right}" fill="${c.near[1]}" transform="translate(0 -3)"/>`;
    s += `<path d="${blob(L - 16, 290, 15, 5)}${blob(L + 12, 296, 11, 4)}${blob(R - 12, 294, 12, 4.4)}${blob(R + 16, 298, 15, 5)}${blob(R + 38, 304, 12, 4.4)}" fill="${c.near[2]}"/>`;
    s += `<path d="${blob(L + 20, 302, 3.6, 2.2)}${blob(R - 18, 303, 4, 2.4)}${blob(R + 22, 306, 3.4, 2)}" fill="${c.moss}"/>`;
    s += `<path d="${blob(L + 4, 306, 6, 3.6)}${blob(L - 8, 309, 4, 2.4)}${blob(L + 16, 309, 3.4, 2.2)}${blob(R - 4, 307, 6.4, 3.8)}${blob(R - 18, 309, 4, 2.4)}${blob(R + 10, 311, 4.2, 2.6)}" fill="${c.rock}"/>`;
    s += `<path d="${blob(L + 3, 304, 3.4, 1.5)}${blob(R - 5, 305, 3.6, 1.5)}" fill="${c.rockLit}"/>`;
  }
  s += `<path d="M${bx - br} ${by + 1} A${br} ${br * 0.7} 0 0 0 ${bx + br} ${by + 1}" fill="none" stroke="${c.bridge}" stroke-width="4" opacity="${night ? 0.12 : 0.16}"/>`;
  s += `<path d="M${bx - br - 14} ${by} Q${bx} ${by - br * 1.55} ${bx + br + 14} ${by} L${bx + br} ${by} A${br} ${br * 0.95} 0 0 0 ${bx - br} ${by}Z" fill="${c.bridge}"/>`;
  s += `<path d="M${bx - br - 14} ${by} Q${bx} ${by - br * 1.55} ${bx + br + 14} ${by}" fill="none" stroke="${c.bridgeLit}" stroke-width="2"/>`;
  s += `<path d="M${bx - br + 4} ${by} A${br - 4} ${(br - 4) * 0.95} 0 0 1 ${bx + br - 4} ${by}" fill="none" stroke="${c.bridgeDark}" stroke-width="1.4"/>`;
  for (let i = -4; i <= 4; i++) { const x = bx + i * 9.5, y = by - br * 0.77 * (1 - (i / 5.2) ** 2) - 4; s += `<path d="M${f1(x)} ${f1(y)} v-7" stroke="${c.bridgeDark}" stroke-width="1.4"/>`; }
  s += `<path d="M${bx - br - 10} ${by - 12} Q${bx} ${by - br * 1.5 - 13} ${bx + br + 10} ${by - 12}" fill="none" stroke="${c.bridge}" stroke-width="1.6"/>`;
  // Lily pads and lotuses, larger toward us.
  let pads = '', padsDark = '', lotus = '';
  [[40, 322, 10], [70, 336, 13], [112, 316, 8], [178, 330, 11], [236, 318, 9], [262, 342, 14], [350, 326, 11], [20, 348, 15], [372, 350, 13]].forEach(([x, y, r], i) => {
    pads += `M${x} ${y}L${f1(x + r)} ${f1(y - r * 0.14)}A${r} ${f1(r * 0.36)} 0 1 1 ${f1(x + r * 0.9)} ${f1(y + r * 0.12)}Z`;
    padsDark += blob(x + 1, y + r * 0.12, r * 0.95, r * 0.3);
    if (i % 3 === 1) {
      const lx = x - r * 0.3, ly = y - r * 0.2;
      lotus += `<path d="M${f1(lx - 5)} ${f1(ly)} Q${f1(lx - 6)} ${f1(ly - 8)} ${f1(lx)} ${f1(ly - 11)} Q${f1(lx + 6)} ${f1(ly - 8)} ${f1(lx + 5)} ${f1(ly)}Z" fill="${c.lotus}"/><path d="M${f1(lx - 2)} ${f1(ly)} Q${f1(lx - 9)} ${f1(ly - 4)} ${f1(lx - 9)} ${f1(ly - 7)} Q${f1(lx - 3)} ${f1(ly - 5)} ${f1(lx)} ${f1(ly)}Z M${f1(lx + 2)} ${f1(ly)} Q${f1(lx + 9)} ${f1(ly - 4)} ${f1(lx + 9)} ${f1(ly - 7)} Q${f1(lx + 3)} ${f1(ly - 5)} ${f1(lx)} ${f1(ly)}Z" fill="${c.lotusLit}"/>`;
    }
  });
  s += `<path d="${padsDark}" fill="${c.padDark}" opacity="0.7"/><path d="${pads}" fill="${c.pad}"/>${lotus}`;
  return s;
}

/** The frame of the view: an old pine on the left, a cherry in flower and bamboo on the right, rocks and ferns. */
function edges(c) {
  let s = '';
  // The pine: a thick trunk leaning in from the left edge, with bark plates, then flat pads of needles
  // reaching over the top left of the view.
  s += `<path d="M-14 420 C-4 360 8 300 20 250 C30 206 22 168 40 130 C54 100 72 82 98 64 L106 74 C84 92 70 110 60 138 C46 176 52 214 42 258 C32 304 26 362 22 420Z" fill="${c.pineBark}"/>`;
  s += `<path d="M-6 420 C2 362 14 302 24 254 C32 214 28 176 42 140 C50 120 62 104 76 92" fill="none" stroke="${c.pineBarkLit}" stroke-width="4" opacity="0.6"/>`;
  s += `<path d="M10 360 l8 -4 M18 300 l9 -3 M28 240 l8 -4 M34 190 l8 -2 M46 150 l7 -4" stroke="${c.pineBarkDark}" stroke-width="1.6"/>`;
  s += `<path d="M44 150 C30 130 14 120 -10 116" fill="none" stroke="${c.pineBark}" stroke-width="7" stroke-linecap="round"/>`;
  s += `<path d="M72 96 C100 92 128 84 150 70" fill="none" stroke="${c.pineBark}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M36 214 C52 212 66 206 76 196" fill="none" stroke="${c.pineBark}" stroke-width="4" stroke-linecap="round"/>`;
  s += `<path d="M40 130 C30 60 20 0 10 -60" fill="none" stroke="${c.pineBark}" stroke-width="6" stroke-linecap="round"/>`;
  s += pinePad(30, -50, 96, 22, c, 6) + pinePad(-6, 30, 70, 24, c, 5) + pinePad(64, 52, 120, 26, c, 1) + pinePad(136, 66, 72, 18, c, 2) + pinePad(8, 108, 74, 22, c, 3) + pinePad(84, 192, 50, 14, c, 4);
  // The cherry: a dark trunk rising from the right edge, branches over the top right, clouds of blossom.
  s += `<path d="M404 420 C392 360 386 300 372 250 C362 214 360 180 342 150 L352 144 C370 172 376 210 386 248 C398 296 404 352 412 420Z" fill="${c.cherryBark}"/>`;
  s += `<path d="M346 150 C326 120 300 100 262 86 M360 184 C376 160 392 150 404 146 M350 162 C330 150 300 150 282 140" fill="none" stroke="${c.cherryBark}" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M300 98 C292 80 290 60 296 40 M262 86 C248 84 236 88 226 96" fill="none" stroke="${c.cherryBark}" stroke-width="3" stroke-linecap="round"/>`;
  s += `<path d="M396 420 C386 362 380 302 368 254" fill="none" stroke="${c.cherryBarkLit}" stroke-width="2" opacity="0.6"/>`;
  s += `<path d="M320 40 C330 10 350 -20 380 -50 M300 40 C290 0 270 -30 240 -46" fill="none" stroke="${c.cherryBark}" stroke-width="4" stroke-linecap="round"/>`;
  s += blossom(372, -36, 54, 42, c, 16, 60) + blossom(252, -42, 48, 28, c, 17, 44) + blossom(312, -8, 40, 26, c, 18, 36);
  s += blossom(342, 42, 76, 50, c, 11, 90) + blossom(266, 82, 52, 30, c, 12, 56) + blossom(384, 126, 40, 36, c, 13, 46) + blossom(304, 144, 36, 20, c, 14, 32) + blossom(228, 100, 28, 16, c, 15, 22) + blossom(388, 196, 24, 22, c, 19, 20);
  let petals = '';
  for (let i = 0; i < 18; i++) { const x = 200 + rnd(i, 101) * 185, y = 110 + rnd(i, 102) * 200; petals += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="2.2" ry="1.3" transform="rotate(${f1(rnd(i, 103) * 180)} ${f1(x)} ${f1(y)})"/>`; }
  s += `<g fill="${c.cherry[1]}" opacity="0.85">${petals}</g>`;
  // Bamboo at the right edge, in front of the cherry's trunk.
  for (const [x, w, lean] of [[364, 6, -6], [378, 7, -2], [390, 6, 3]]) {
    s += `<path d="M${x} 420 L${x + lean} 150" stroke="${c.bamboo}" stroke-width="${w}"/><path d="M${x - w * 0.25} 420 L${x + lean - w * 0.25} 150" stroke="${c.bambooLit}" stroke-width="1.4" opacity="0.7"/>`;
    for (let y = 176; y < 420; y += 38) { const xx = x + lean * (420 - y) / 270; s += `<path d="M${f1(xx - w / 2 - 0.5)} ${y} h${w + 1}" stroke="${c.bambooDark}" stroke-width="1.6"/>`; }
  }
  let bl = '';
  for (let i = 0; i < 16; i++) {
    const x = 360 + rnd(i, 111) * 30, y = 150 + rnd(i, 112) * 200, len = 14 + rnd(i, 113) * 10, dir = rnd(i, 114) > 0.5 ? 1 : -1;
    bl += `M${f1(x)} ${f1(y)} q${f1(dir * len * 0.5)} -4 ${f1(dir * len)} 3 q${f1(-dir * len * 0.5)} 2 ${f1(-dir * len)} -3Z`;
  }
  s += `<path d="${bl}" fill="${c.bambooLeaf}"/>`;
  // Rocks with moss, ferns and azaleas at the foot of both sides.
  const rock = (x, y, w, h) => `<path d="M${x - w / 2} ${y} C${x - w / 2} ${y - h * 0.7} ${x - w * 0.2} ${y - h} ${x + w * 0.05} ${y - h} C${x + w * 0.35} ${y - h} ${x + w / 2} ${y - h * 0.6} ${x + w / 2} ${y}Z" fill="${c.rock}"/><path d="M${x - w * 0.4} ${y - h * 0.4} C${x - w * 0.36} ${y - h * 0.8} ${x - w * 0.1} ${y - h * 0.96} ${x + w * 0.1} ${y - h * 0.94} C${x - w * 0.12} ${y - h * 0.72} ${x - w * 0.26} ${y - h * 0.5} ${x - w * 0.4} ${y - h * 0.4}Z" fill="${c.rockLit}"/><path d="M${x + w * 0.1} ${y} C${x + w * 0.3} ${y - h * 0.3} ${x + w * 0.46} ${y - h * 0.4} ${x + w / 2} ${y}Z" fill="${c.rockDark}" opacity="0.7"/><path d="M${x - w * 0.18} ${y - h * 0.97} C${x} ${y - h * 1.04} ${x + w * 0.2} ${y - h * 1.02} ${x + w * 0.3} ${y - h * 0.9} C${x + w * 0.1} ${y - h * 0.9} ${x} ${y - h * 0.86} ${x - w * 0.18} ${y - h * 0.97}Z" fill="${c.moss}"/>`;
  s += rock(46, 352, 70, 44) + rock(104, 356, 40, 22) + rock(346, 354, 64, 38) + rock(292, 358, 34, 18);
  const fern = (x, y, len, ang, k) => {
    let d = '';
    for (let i = 0; i < 9; i++) {
      const u = i / 9, px = x + Math.cos(ang) * len * u, py = y + Math.sin(ang) * len * u + u * u * 10, r = (1 - u) * 7 + 2;
      d += blob(px + 2, py - 2, r, r * 0.32) + blob(px - 2, py + 2, r, r * 0.32);
    }
    return `<path d="${d}" fill="${c.fern[k]}"/>`;
  };
  s += fern(8, 362, 46, -1.1, 0) + fern(18, 364, 50, -0.6, 1) + fern(70, 362, 34, -2.2, 2) + fern(382, 362, 44, -2.0, 1) + fern(368, 364, 40, -2.6, 0) + fern(320, 362, 30, -0.9, 2);
  let az = '', azLit = '';
  for (let i = 0; i < 18; i++) {
    const left = i < 9, x = left ? 120 + rnd(i, 121) * 40 : 250 + rnd(i, 121) * 40, y = 340 + rnd(i, 122) * 18, r = 3 + rnd(i, 123) * 2.5;
    az += blob(x, y, r, r * 0.85);
    azLit += blob(x - r * 0.3, y - r * 0.3, r * 0.45, r * 0.4);
  }
  s += `<path d="${blob(140, 352, 30, 12)}${blob(270, 352, 30, 12)}" fill="${c.fern[0]}"/><path d="${az}" fill="${c.azalea}"/><path d="${azLit}" fill="${c.azaleaLit}"/>`;
  if (c.shade) s += `<rect x="0" y="-200" width="390" height="620" fill="#0A0E24" opacity="${c.shade}"/>`;
  return s;
}

// ---------------------------------------------------------------- the glass house

/** A trailing strand of heart-shaped ivy leaves along a curve, in one path per colour. */
function ivy(points, c, seed, len = 1) {
  let stem = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) stem += ` L${points[i][0]} ${points[i][1]}`;
  let dark = '', lit = '';
  const n = Math.round(14 * len);
  for (let i = 0; i <= n; i++) {
    const u = i / n * (points.length - 1), k = Math.min(points.length - 2, Math.floor(u)), f = u - k;
    const x = points[k][0] + (points[k + 1][0] - points[k][0]) * f, y = points[k][1] + (points[k + 1][1] - points[k][1]) * f;
    const side = i % 2 ? 1 : -1, r = 3.4 + rnd(i, seed) * 1.8;
    const lx = x + side * (r + 0.6), ly = y + 1;
    const leaf = `M${f1(lx)} ${f1(ly - r)} C${f1(lx + r)} ${f1(ly - r * 1.3)} ${f1(lx + r * 1.2)} ${f1(ly + r * 0.2)} ${f1(lx)} ${f1(ly + r)} C${f1(lx - r * 1.2)} ${f1(ly + r * 0.2)} ${f1(lx - r)} ${f1(ly - r * 1.3)} ${f1(lx)} ${f1(ly - r)}Z`;
    if (rnd(i, seed + 1) > 0.45) lit += leaf; else dark += leaf;
  }
  return `<path d="${stem}" fill="none" stroke="${c.leafDark}" stroke-width="1"/><path d="${dark}" fill="${c.leafDark}"/><path d="${lit}" fill="${c.leaf}"/>`;
}

/** A round paper lantern on a cord from the roof, warm orange with ribs, caps and a red tassel. */
function lantern(x, y, c) {
  return `<defs><radialGradient id="gvLamp${x}"><stop offset="0" stop-color="${c.lanternLit}" stop-opacity="${c.lanternGlow}"/><stop offset="1" stop-color="${c.lanternLit}" stop-opacity="0"/></radialGradient></defs><circle cx="${x}" cy="${y}" r="52" fill="url(#gvLamp${x})"/>
    <path d="M${x} -200 V${y - 22}" stroke="${c.cap}" stroke-width="1.3"/>
    <rect x="${x - 7}" y="${y - 24}" width="14" height="5" rx="2" fill="${c.cap}"/>
    <ellipse cx="${x}" cy="${y}" rx="18" ry="20" fill="${c.lantern}"/>
    <ellipse cx="${x - 4}" cy="${y - 3}" rx="10" ry="13" fill="${c.lanternLit}" opacity="0.55"/>
    <path d="M${x} ${y - 19} V${y + 19} M${x - 9} ${y - 17} Q${x - 15} ${y} ${x - 9} ${y + 17} M${x + 9} ${y - 17} Q${x + 15} ${y} ${x + 9} ${y + 17} M${x - 17} ${y - 5} H${x + 17} M${x - 17} ${y + 6} H${x + 17}" stroke="${c.rib}" stroke-width="0.9" fill="none" opacity="0.7"/>
    <rect x="${x - 7}" y="${y + 18}" width="14" height="4" rx="2" fill="${c.cap}"/>
    <path d="M${x} ${y + 22} V${y + 30}" stroke="${c.tassel}" stroke-width="1.4"/>
    <path d="M${x - 2.6} ${y + 30} L${x + 2.6} ${y + 30} L${x + 3.4} ${y + 42} L${x - 3.4} ${y + 42}Z" fill="${c.tassel}"/>`;
}

const AX = 195, AY = 196, AR = 168;   // the great arch: inner edge from x 27 to 363, top at y 28

function frame(c, night) {
  let s = `<defs><linearGradient id="gvPost" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.teakLit}"/><stop offset="0.35" stop-color="${c.teak}"/><stop offset="1" stop-color="${c.teakDark}"/></linearGradient>
    <linearGradient id="gvBeam" x1="0" y1="0" x2="0.5" y2="1"><stop offset="0" stop-color="${night ? '#BFD0FF' : '#FFF3D0'}" stop-opacity="${night ? 0.07 : 0.22}"/><stop offset="1" stop-color="${night ? '#BFD0FF' : '#FFF3D0'}" stop-opacity="0"/></linearGradient>
    <clipPath id="gvArch"><path d="M${AX - AR} 360 V${AY} A${AR} ${AR} 0 0 1 ${AX + AR} ${AY} V360Z"/></clipPath></defs>`;
  s += `<rect x="0" y="-200" width="390" height="560" fill="${c.glass}" opacity="${c.glassO}"/>`;
  // Roof ribs in the corners, outside the arch, and a ring of iron over it.
  for (let i = 1; i < 6; i++) {
    const a = Math.PI + (i * Math.PI) / 6;
    const x0 = AX + (AR + 6) * Math.cos(a), y0 = AY + (AR + 6) * Math.sin(a), x1 = AX + 520 * Math.cos(a), y1 = AY + 520 * Math.sin(a);
    s += `<path d="M${f1(x0)} ${f1(y0)} L${f1(x1)} ${f1(y1)}" stroke="${c.iron}" stroke-width="3"/>`;
  }
  s += `<path d="M${AX - 236} ${AY} A236 236 0 0 1 ${AX + 236} ${AY}" fill="none" stroke="${c.iron}" stroke-width="3"/>`;
  // Inside the arch: fine glazing bars and a small arch over the middle, kept thin so the garden reads.
  s += `<g clip-path="url(#gvArch)" stroke="${c.teak}" fill="none" opacity="0.9">`
    + '<path d="M111 20 V360 M279 20 V360" stroke-width="2.4"/><path d="M195 20 V120 M27 120 H363" stroke-width="2.4"/><path d="M135 120 A60 60 0 0 1 255 120" stroke-width="2.4"/></g>';
  // The great arch's ring, its posts, and long soft light from the upper left.
  s += `<path d="M${AX - AR} ${AY} A${AR} ${AR} 0 0 1 ${AX + AR} ${AY}" fill="none" stroke="${c.teakDark}" stroke-width="14"/>`;
  s += `<path d="M${AX - AR} ${AY} A${AR} ${AR} 0 0 1 ${AX + AR} ${AY}" fill="none" stroke="${c.teak}" stroke-width="10"/>`;
  s += `<path d="M${AX - AR + 4} ${AY} A${AR - 4} ${AR - 4} 0 0 1 ${AX + AR - 4} ${AY}" fill="none" stroke="${c.teakLit}" stroke-width="1.6" opacity="0.8"/>`;
  s += `<path d="M${AX - AR + 7} ${AY} A${AR - 7} ${AR - 7} 0 0 1 ${AX + AR - 7} ${AY}" fill="none" stroke="${c.gold}" stroke-width="0.9" opacity="0.75"/>`;
  for (const x of [AX - AR - 7, AX + AR - 7]) s += `<rect x="${x}" y="${AY}" width="14" height="170" fill="url(#gvPost)"/><rect x="${x - 2}" y="${AY - 6}" width="18" height="8" rx="2" fill="${c.teakDark}"/>`;
  [[40, 40], [110, 26]].forEach(([x, w]) => { s += `<path d="M${x} -40 L${x + w} -40 L${x + w + 186} 420 L${x + 186} 420Z" fill="url(#gvBeam)"/>`; });
  // Ivy hanging from the roof in both corners.
  s += ivy([[6, -92], [12, -30], [8, 20], [14, 90]], c, 41, 2) + ivy([[28, -92], [34, -20], [30, 40]], c, 43, 1.3);
  s += ivy([[384, -92], [378, -20], [384, 40], [378, 100]], c, 45, 2.1) + ivy([[360, -92], [354, -30], [358, 38]], c, 47, 1.3);
  return s;
}

/** A long teak bench across the front and a round rosewood stand on it, where the plant stands. */
function bench(c) {
  let s = `<defs><linearGradient id="gvBench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c.teakLit}"/><stop offset="0.16" stop-color="${c.teak}"/><stop offset="1" stop-color="${c.teakDark}"/></linearGradient>
    <linearGradient id="gvStand" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${c.roseLit}"/><stop offset="0.4" stop-color="${c.rose}"/><stop offset="1" stop-color="${c.roseDark}"/></linearGradient>
    <radialGradient id="gvPool"><stop offset="0" stop-color="#FFE8B4" stop-opacity="0.5"/><stop offset="1" stop-color="#FFE8B4" stop-opacity="0"/></radialGradient></defs>`;
  // The bench's top, its grain, and a front of panels with a gold ruyi each.
  s += `<path d="M-4 358 L394 358 L394 372 L-4 372Z" fill="${c.teakLit}"/><path d="M-4 358 H394" stroke="${c.teakDark}" stroke-width="1" opacity="0.5"/>`;
  let grain = '';
  for (let i = 0; i < 9; i++) { const y = 360 + i * 1.4, x = rnd(i, 131) * 300; grain += `M${f1(x)} ${f1(y)} h${f1(40 + rnd(i, 132) * 60)}`; }
  s += `<path d="${grain}" stroke="${c.teak}" stroke-width="0.6" opacity="0.6"/>`;
  s += `<rect x="-4" y="372" width="398" height="60" fill="url(#gvBench)"/><rect x="-4" y="372" width="398" height="2" fill="${c.teakDark}" opacity="0.7"/>`;
  for (const [x, w] of [[10, 110], [140, 110], [270, 110]]) {
    s += `<rect x="${x}" y="380" width="${w}" height="30" rx="3" fill="${c.teakDark}" opacity="0.4"/><rect x="${x + 1}" y="381" width="${w - 2}" height="1.6" fill="${c.teakLit}" opacity="0.4"/>`;
    const cx = x + w / 2;
    s += `<path d="M${cx - 32} 395 H${cx - 12} C${cx - 12} 387 ${cx - 4} 385 ${cx} 389 C${cx + 4} 385 ${cx + 12} 387 ${cx + 12} 395 H${cx + 32} M${cx - 12} 395 C${cx - 12} 403 ${cx - 4} 405 ${cx} 401 C${cx + 4} 405 ${cx + 12} 403 ${cx + 12} 395" fill="none" stroke="${c.gold}" stroke-width="1.2" opacity="0.85"/>`;
  }
  // A warm pool of light along the bench, where the front row stands.
  s += '<ellipse cx="195" cy="366" rx="190" ry="16" fill="url(#gvPool)"/>';
  return s;
}

/** A rosewood étagère behind the bench, two boards stepping back, on slim posts down to the bench. */
function etagere(c) {
  let s = '';
  for (const [x0, x1, y] of TIERS) {
    for (const x of [x0 + 4, x1 - 10]) s += `<rect x="${x}" y="${y}" width="6" height="${358 - y}" fill="url(#gvStand)"/><rect x="${x}" y="${y}" width="1.4" height="${358 - y}" fill="${c.roseLit}" opacity="0.6"/>`;
    // A cloud bracket under each end of the board.
    s += `<path d="M${x0 + 10} ${y + 7} q10 0 12 8 q-6 -3 -12 2Z M${x1 - 10} ${y + 7} q-10 0 -12 8 q6 -3 12 2Z" fill="${c.rose}"/>`;
  }
  for (const [x0, x1, y] of TIERS) {
    s += `<rect x="${x0 + 3}" y="${y + 7}" width="${x1 - x0 - 6}" height="5" fill="#2A1408" opacity="0.25"/>`;
    s += `<path d="M${x0 + 5} ${y - 6} H${x1 - 5} L${x1} ${y} H${x0}Z" fill="${c.roseLit}"/>`;
    s += `<path d="M${x0 + 5} ${y - 6} H${x1 - 5}" stroke="${c.roseDark}" stroke-width="0.8" opacity="0.5"/>`;
    s += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="8" rx="1.5" fill="url(#gvStand)"/>`;
    s += `<path d="M${x0 + 2} ${y + 2} H${x1 - 2}" stroke="${c.gold}" stroke-width="0.8" opacity="0.7"/>`;
  }
  return s;
}

/** The whole backdrop, as one SVG; the lanterns sway (CSS .sway-lantern), the stars twinkle (.tw). */
export function greenhouseBackdrop(night) {
  const c = night ? NIGHT : DAY;
  const lamp = (x, y, dur, delay) => `<g class="sway-lantern" style="transform-origin:${x}px -200px;animation-duration:${dur}s;animation-delay:-${delay}s">${lantern(x, y, c)}</g>`;
  return `<svg viewBox="${VIEWBOX}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${sky(c, night)}${hills(c, night)}${pond(c, night)}${edges(c)}${frame(c, night)}${lamp(70, 130, 6.4, 1.2)}${lamp(320, 122, 7.1, 3.4)}${bench(c)}${etagere(c)}</svg>`;
}
