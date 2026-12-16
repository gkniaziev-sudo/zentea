// Cups and gaiwans in detail (web version only; iOS keeps TeaCup.swift's simpler CupArt).
// Same 60×60 box and the same silhouettes as before, so nothing on the table moves: light from the
// upper left, a glaze highlight, the inner wall and the tea's surface, a foot ring, and each cup's
// own decoration drawn the way the real ware is made (cobalt under the glaze, carved petals with
// the glaze pooling darker, hare's fur streaks and the glaze bead above a bare iron foot, crackle,
// gold wire, kintsugi seams, doucai, a russet patch on a jade pebble).

let n = 0;
const uid = () => `p${(++n).toString(36)}`;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export function mix(a, b, t) {
  const A = hex(a), B = hex(b);
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}
const st = (d, color, w, extra = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const fl = (d, color, extra = '') => `<path d="${d}" fill="${color}" ${extra}/>`;
const f = (v) => +v.toFixed(2);
function rng(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// body, rim y, rim rx, rim ry, foot top (null: no foot), highlight stroke on the lit side
export const CUP_OUTLINE = {
  round: ['M13 24 h34 q-3 24 -17 24 t-17 -24z', 25.5, 15.5, 3.2, null, 'M16.2 29 q1 8 5.5 13'],
  tulip: ['M16 20 H44 C44 30 41 39 36 43 L37 48 H23 L24 43 C19 39 16 30 16 20Z', 21.2, 13.6, 2.8, 43, 'M18.6 25 q0.6 8 4.4 13'],
  flared: ['M12 23 H48 C46 34 39 42 34.5 44 L36.5 48 H23.5 L25.5 44 C21 42 14 34 12 23Z', 24.5, 17.4, 3.2, 44, 'M15.6 28 q2 7 7 11'],
  cylinder: ['M17 22 H43 V44 Q43 48 39 48 H21 Q17 48 17 44Z', 23.2, 12.6, 2.6, null, 'M19.6 27 v15'],
  bell: ['M14 22 H46 C46 33 43 41 38 44 L39 48 H21 L22 44 C17 41 14 33 14 22Z', 23.5, 15.6, 3.2, 44, 'M16.8 27 q0.6 8 4.6 12'],
  conical: ['M12 22 H48 C44 32 38 41 34.5 44 L36 48 H24 L25.5 44 C22 41 16 32 12 22Z', 23.5, 17.4, 3.2, 44, 'M16 27 q3 6 7 10'],
  lowBowl: ['M12 29 H48 C47 39 41 45 35 46 L36 48 H24 L25 46 C19 45 13 39 12 29Z', 30.5, 17.4, 3.4, 46, 'M15.4 33 q2 6 6.6 9'],
  eared: ['M15 24 H45 C45 36 39 44 34 45 L35.5 48 H24.5 L26 45 C21 44 15 36 15 24Z', 25.4, 14.6, 3, 45, 'M17.8 29 q1 8 5 12'],
};

/** A line that follows the front of the rim, `d` units lower, `w` units narrower at each end. */
const band = (rimY, rimX, ry, d, w = 0) =>
  `M${f(30 - rimX + w)} ${f(rimY + d)} Q30 ${f(rimY + d + 2 * ry + d * 0.12)} ${f(30 + rimX - w)} ${f(rimY + d)}`;

// ------------------------------------------------------------------ each cup's decoration

const BLUE = '#2B5596', WASH = '#7E9DCC';

function ruyi(x, y, k, stroke, fill, sw = 0.7) {
  const d = `M${x - 3 * k} ${y} q${-1.2 * k} ${-2.6 * k} ${1.4 * k} ${-3.2 * k} q${0.8 * k} ${-2.4 * k} ${3.2 * k} ${-1.2 * k} q${2.4 * k} ${-1 * k} ${3 * k} ${1.6 * k} q${2 * k} ${0.6 * k} ${0.8 * k} ${2.8 * k}z`;
  return fl(d, fill, `stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"`)
    + st(`M${x - 1.4 * k} ${y - 1.4 * k} q${1.2 * k} ${-1.2 * k} ${2.4 * k} 0 M${x + 3.6 * k} ${y} q${1.6 * k} ${0.4 * k} ${2.6 * k} ${1.8 * k}`, stroke, sw * 0.8);
}

function peony(x, y, r, light, mid, deep) {
  let s = '';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 - Math.PI / 2;
    s += `<ellipse cx="${f(x + Math.cos(a) * r * 0.55)}" cy="${f(y + Math.sin(a) * r * 0.45)}" rx="${f(r * 0.5)}" ry="${f(r * 0.4)}" transform="rotate(${f(a * 57.3)} ${f(x + Math.cos(a) * r * 0.55)} ${f(y + Math.sin(a) * r * 0.45)})" fill="${light}"/>`;
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    s += `<circle cx="${f(x + Math.cos(a) * r * 0.3)}" cy="${f(y + Math.sin(a) * r * 0.25)}" r="${f(r * 0.36)}" fill="${mid}"/>`;
  }
  s += `<ellipse cx="${x}" cy="${f(y - r * 0.05)}" rx="${f(r * 0.3)}" ry="${f(r * 0.24)}" fill="${deep}"/>`;
  return s + `<circle cx="${f(x - r * 0.1)}" cy="${f(y - r * 0.12)}" r="${f(r * 0.09)}" fill="#F2C94C"/><circle cx="${f(x + r * 0.14)}" cy="${f(y - r * 0.02)}" r="${f(r * 0.08)}" fill="#F2C94C"/>`;
}

function leaf(x, y, len, ang, c1, c2) {
  const a = ang / 57.3, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
  const nx = -Math.sin(a) * len * 0.32, ny = Math.cos(a) * len * 0.32;
  return fl(`M${f(x)} ${f(y)} Q${f((x + ex) / 2 + nx)} ${f((y + ey) / 2 + ny)} ${f(ex)} ${f(ey)} Q${f((x + ex) / 2 - nx)} ${f((y + ey) / 2 - ny)} ${f(x)} ${f(y)}z`, c1)
    + fl(`M${f(x)} ${f(y)} Q${f((x + ex) / 2 - nx)} ${f((y + ey) / 2 - ny)} ${f(ex)} ${f(ey)} L${f(x)} ${f(y)}z`, c2)
    + st(`M${f(x)} ${f(y)} L${f(ex - (ex - x) * 0.15)} ${f(ey - (ey - y) * 0.15)}`, c2, 0.35);
}

function pattern(cup, o) {
  const [, rimY, rimX, ry] = o;
  const R = rng(cup.id.length * 977 + cup.id.charCodeAt(0) * 31);
  switch (cup.pattern) {
    case 'clay': {
      let s = st('M15 30.5 q15 3.4 30 0 M16.6 36 q13.4 3 26.8 0 M19.4 41 q10.6 2.4 21.2 0', '#7E4A30', 0.55, 'opacity="0.35"')
        + st('M15.6 31.6 q14.4 3.2 28.8 0', '#F7E6CC', 0.4, 'opacity="0.35"')
        + st('M18 34 q12 5 24 0', '#C8452E', 1.3, 'opacity="0.8"') + st('M18.4 33.6 q11.6 4.6 23.2 0', '#E9A08A', 0.4, 'opacity="0.6"');
      for (let i = 0; i < 26; i++) s += `<circle cx="${f(15 + R() * 30)}" cy="${f(27 + R() * 17)}" r="${f(0.22 + R() * 0.25)}" fill="${R() < 0.6 ? '#7E4A30' : '#E9C7A2'}" opacity="0.55"/>`;
      return s;
    }
    case 'plain': {   // blanc de Chine: incised lotus petals, the tea glowing through the thin wall
      let s = '';
      if (o.liquor && !o.empty) s += `<defs><linearGradient id="dg${o.id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${o.liquor}" stop-opacity="0.22"/><stop offset="1" stop-color="${o.liquor}" stop-opacity="0"/></linearGradient></defs><rect x="10" y="${rimY}" width="40" height="7" fill="url(#dg${o.id})"/>`;
      s += st('M20.5 30 q1 6 5 11 M25.2 31 q0.6 6 3 11 M34.8 31 q-0.6 6 -3 11 M39.5 30 q-1 6 -5 11 M30 31.5 v10', '#C9C2AC', 0.55, 'opacity="0.7"');
      s += st('M20.9 30 q1 6 5 11 M25.6 31 q0.6 6 3 11', '#fff', 0.4, 'opacity="0.9"');
      return s;
    }
    case 'blueClouds': {
      let s = st(band(rimY, rimX, ry, 1.6, 0.4), BLUE, 0.9) + st(band(rimY, rimX, ry, 2.8, 0.9), BLUE, 0.5);
      s += ruyi(19.5, 36.5, 0.8, BLUE, WASH) + ruyi(30, 39, 1, BLUE, WASH) + ruyi(40.5, 35.6, 0.78, BLUE, WASH);
      s += st('M16.5 31.5 q2 -1.5 4 0 M37 32.2 q2.4 -1.6 4.8 0 M25 34.2 q1.4 -1 2.8 0', BLUE, 0.5, 'opacity="0.8"');
      for (let i = 0; i < 6; i++) { const x = 24.2 + i * 2.3; s += fl(`M${f(x)} 44 l1.15 -2.6 l1.15 2.6z`, WASH, `stroke="${BLUE}" stroke-width="0.4"`); }
      return s + st('M24 45.6 H36', BLUE, 0.6) + st('M23.8 47 H36.2', BLUE, 0.9);
    }
    case 'lotusPetals': {
      let s = '';
      const xs = [-67.5, 67.5, -45, 45, -22.5, 22.5, 0];
      for (const deg of xs) {
        const a = deg / 57.3, x = 30 + 14.2 * Math.sin(a), w = 4.6 * Math.cos(a) + 0.6, bx = 30 + (x - 30) * 0.22;
        const d = `M${f(bx)} 47.4 Q${f(x - w - (x - 30) * 0.1)} 38 ${f(x)} 28.6 Q${f(x + w - (x - 30) * 0.1)} 38 ${f(bx)} 47.4z`;
        s += fl(d, mix(cup.glaze, '#ffffff', 0.12), `stroke="${cup.line}" stroke-width="0.75" opacity="0.95"`);
        s += st(`M${f(x - w * 0.55)} 34 Q${f(x - w * 0.4)} 41 ${f(bx)} 46.6`, cup.line, 0.9, 'opacity="0.35"');
        s += st(`M${f(x)} 30.4 Q${f(x + 0.2)} 38 ${f(bx)} 45.6`, '#ffffff', 0.4, 'opacity="0.45"');
      }
      return s;
    }
    case 'seal': {
      let s = st('M17 25.6 H43', '#3E2017', 0.6, 'opacity="0.7"') + st('M17 26.3 H43', '#9A6150', 0.4, 'opacity="0.6"')
        + st('M17 44.2 H43', '#3E2017', 0.6, 'opacity="0.7"') + st('M17 44.9 H43', '#9A6150', 0.4, 'opacity="0.6"');
      for (let i = 0; i < 70; i++) s += `<circle cx="${f(17.5 + R() * 25)}" cy="${f(24 + R() * 23)}" r="${f(0.16 + R() * 0.22)}" fill="${R() < 0.55 ? '#A86E5A' : '#3E2017'}" opacity="0.6"/>`;
      s += `<rect x="26" y="30.5" width="8.4" height="8.4" rx="1" fill="#B23C28"/><rect x="26.8" y="31.3" width="6.8" height="6.8" fill="none" stroke="#F3D9C8" stroke-width="0.4"/>`;
      return s + `<text x="30.2" y="37.1" font-size="5.8" text-anchor="middle" fill="#FFF4EE" font-family="'Ma Shan Zheng', 'LXGW WenKai TC', serif">茶</text>`;
    }
    case 'peonies': {
      let s = st(band(rimY, rimX, ry, 0.9, 0.3), '#D4A44A', 0.7);
      s += st('M17.5 43 q4 -2 7 -6 q3 -4 7 -5 q4 -1 7.5 -4.5', '#7A5A3A', 0.8) + st('M31.5 32 q2 2 4.5 5.5', '#7A5A3A', 0.6);
      s += leaf(21, 40.4, 5, 160, '#7FB27A', '#3F7A4E') + leaf(27.6, 35.4, 4.6, 70, '#7FB27A', '#3F7A4E') + leaf(36, 37, 4.4, 20, '#7FB27A', '#3F7A4E') + leaf(39, 28.6, 3.6, -40, '#7FB27A', '#3F7A4E');
      s += peony(25.4, 32.6, 4.6, '#F5C3CE', '#E88BA0', '#C8506E') + peony(38.2, 31.8, 3.2, '#F5C3CE', '#E88BA0', '#C8506E');
      s += `<ellipse cx="36.4" cy="38.6" rx="1.4" ry="1.8" fill="#E88BA0"/><path d="M35.2 39.4 q1.2 1.4 2.4 0" fill="#5E9C82"/>`;
      return s + `<rect x="21" y="45.3" width="18" height="1.5" fill="#E7B7BF"/>` + st('M21.4 47 H38.6', '#D4A44A', 0.7);
    }
    case 'haresFur': {
      let s = `<rect x="10" y="${rimY - 3}" width="40" height="7" fill="url(#ji${o.id})"/>`;
      for (let i = 0; i < 70; i++) {
        const x = 12.6 + R() * 34.8, y0 = 25.4 + R() * 2.2, len = 3 + R() * R() * 13;
        const dx = (30 - x) * 0.2 * (len / 14), bend = (R() - 0.5) * 1.2;
        const c = R() < 0.22 ? '#D9D0BE' : R() < 0.55 ? '#D8A060' : '#A8693A';
        s += st(`M${f(x)} ${f(y0)} q${f(dx * 0.4 + bend)} ${f(len * 0.5)} ${f(dx)} ${f(len)}`, c, f(0.18 + R() * 0.3), `opacity="${f(0.35 + R() * 0.5)}"`);
      }
      // The glaze stops above the foot in a thick bead; below it the bare iron-rich clay.
      s += `<rect x="10" y="41.4" width="40" height="8" fill="#4E3123"/>`;
      s += fl('M10 40.6 Q19 41 22.4 41.2 q1.3 2.6 2.6 0.3 q2.2 0.5 3.4 0.2 q1.4 3 2.8 0.1 q2.3 0.1 3.4 -0.3 q1 1.8 2 -0.1 Q44 41 50 40.6 V38 H10z', '#140C09');
      s += st('M23.2 41.2 q1 1.4 1.8 0 M30.2 41.5 q0.9 1.6 1.8 0', '#5A4438', 0.45);
      return s + st('M24.4 44.5 H35.6', '#2E1C14', 0.5, 'opacity="0.6"');
    }
    case 'crackle': {
      const cols = 8, rows = 4, P = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) P.push([12 + (c + 0.2 + R() * 0.6) * (36 / cols), 30 + (r + 0.15 + R() * 0.7) * (17 / rows)]);
      const seg = (a, b) => { const [x1, y1] = P[a], [x2, y2] = P[b], mx = (x1 + x2) / 2 + (R() - 0.5) * 1.6, my = (y1 + y2) / 2 + (R() - 0.5) * 1.2; return `M${f(x1)} ${f(y1)} L${f(mx)} ${f(my)} L${f(x2)} ${f(y2)}`; };
      let d = '';
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (c < cols - 1 && R() < 0.85) d += seg(i, i + 1);
        if (r < rows - 1 && R() < 0.75) d += seg(i, i + cols);
        if (r < rows - 1 && c < cols - 1 && R() < 0.25) d += seg(i, i + cols + 1);
      }
      let fine = '';
      for (let i = 0; i < 30; i++) { const x = 13 + R() * 34, y = 30 + R() * 16; fine += `M${f(x)} ${f(y)} l${f((R() - 0.5) * 3)} ${f((R() - 0.5) * 2.4)}`; }
      return st(d, '#6E9498', 0.42, 'opacity="0.75"') + st(fine, '#7C9EA2', 0.25, 'opacity="0.6"') + st(d, '#E8F2F1', 0.22, 'opacity="0.55" transform="translate(0.3 0.3)"')
        + `<ellipse cx="24" cy="36" rx="9" ry="5" fill="#ffffff" opacity="0.12"/>` + st('M24.6 47.6 H35.4', '#D8B8A8', 0.8);
    }
    case 'cloisonne': {
      const G = '#E6B84A';
      let s = `<rect x="10" y="18" width="40" height="${f(rimY - 15.4)}" fill="url(#cg${o.id})"/>` + st(band(rimY, rimX, ry, 2.4, 0.2), '#A8782A', 0.4);
      for (let i = 0; i < 7; i++) { const x = 18.4 + i * 3.9; s += fl(`M${f(x)} 24.8 q1.95 2.6 3.9 0`, '#1E4E8C', `stroke="${G}" stroke-width="0.45"`); }
      for (let i = 0; i < 24; i++) {
        const x = 18 + (i % 6) * 4.6 + (Math.floor(i / 6) % 2) * 2.3, y = 29 + Math.floor(i / 6) * 3.6;
        s += st(`M${f(x)} ${f(y)} q1.6 -1.6 2.6 0 q0.2 1.6 -1.2 1.2`, G, 0.4, 'opacity="0.9"');
      }
      const lotus = (x, y, k) => {
        let p = '';
        for (const [a, c] of [[-50, '#E86E5A'], [50, '#E86E5A'], [-22, '#F4A08E'], [22, '#F4A08E'], [0, '#FBE4D8']]) {
          p += `<ellipse cx="${x}" cy="${f(y - 1.6 * k)}" rx="${f(1.1 * k)}" ry="${f(2.4 * k)}" transform="rotate(${a} ${x} ${f(y)})" fill="${c}" stroke="${G}" stroke-width="0.4"/>`;
        }
        return p + `<ellipse cx="${x}" cy="${f(y + 0.3)}" rx="${f(1.6 * k)}" ry="${f(0.7 * k)}" fill="#F2C94C" stroke="${G}" stroke-width="0.35"/>`;
      };
      s += leaf(22.5, 37.5, 3.6, 150, '#4FA06A', '#2F7A4A') + leaf(37.5, 37.5, 3.6, 30, '#4FA06A', '#2F7A4A');
      s += lotus(30, 35.4, 1.35) + lotus(21, 33, 0.9) + lotus(39, 33, 0.9);
      s += `<rect x="20" y="42.6" width="20" height="6" fill="url(#cg${o.id})"/>` + st('M23.6 43 H36.4', '#A8782A', 0.45) + st('M23.4 45.4 H36.6', '#FFF0B8', 0.4, 'opacity="0.8"');
      return s;
    }
    case 'goldCracks': {
      let s = '';
      for (let i = 0; i < 9; i++) s += `<ellipse cx="${f(16 + R() * 28)}" cy="${f(28 + R() * 14)}" rx="${f(2 + R() * 3)}" ry="${f(1.2 + R() * 1.6)}" fill="#5B6B7E" opacity="${f(0.25 + R() * 0.25)}"/>`;
      const seams = 'M16 25L19 28 22 29 21 34 23 37 28 38 29 41 33 46M22 29L27 31 29 30 34 33 38 31 40 27M34 33L33 36 36 39 36 45M27 38L24 40 22 44M38 31L42 32 44 35';
      s += st(seams, '#8E6A1E', 1.27) + st(seams, '#ffbe37', .9) + st(seams, '#FFE9A8', 0.35, 'opacity="0.9"');
      s += fl('M38.4 24 l4.6 0 l-0.8 2.4 l-2.6 1 l-1.6 -1.4z', '#E9B949', 'stroke="#8E6A1E" stroke-width="0.4"') + st('M39 24.6 l2.8 0', '#FFE9A8', 0.4);
      return s;
    }
    case 'chicken': {
      const B = '#3A5A9A', ow = 0.45;
      let s = st(band(rimY, rimX, ry, 1.2, 0.3), B, 0.7) + st(band(rimY, rimX, ry, 2.2, 0.8), B, 0.4);
      s += st('M15 43.2 q3 -1 6 0 q4 -1.2 8 0 q4 -0.8 8 0 q4 -1 7 0', '#6FA06A', 0.6);
      s += st('M16.4 43 l-0.4 -2 M22.6 43 l0.3 -1.8 M41 43 l0.6 -2', '#6FA06A', 0.45);
      s += fl('M26 43.2 q-1.2 -2.6 0.4 -4.4 q-0.6 -2 1.4 -2.8 q1.8 -0.6 2.6 0.8 q1.8 0.4 1.4 2.4 q1.4 1.8 0.2 4z', '#9A7AA8', `stroke="${B}" stroke-width="${ow}"`)
        + `<ellipse cx="28.4" cy="39.6" rx="0.8" ry="0.6" fill="#6A4A7A"/><ellipse cx="30.4" cy="41.6" rx="0.6" ry="0.5" fill="#6A4A7A"/>` + st('M27 41.6 q1 -1 1.6 0.2 M29.4 37.8 q0.8 0.4 1.2 1.2', B, 0.3);
      s += st('M29.6 36.6 q-0.4 -2.4 0.6 -4', '#5E9C82', 0.5) + peony(30.4, 32, 1.8, '#F2A089', '#D8553C', '#A8352A');
      // The rooster, left: tail sweeping up behind.
      s += st('M17.4 38.4 q-3 -3 -1.6 -6.4 M17.8 38.6 q-1.8 -3.8 0.4 -6', '#2F7A5A', 0.7) + st('M17.2 38.8 q-3.6 -1.6 -3.6 -4.8', '#7A3E6A', 0.7);
      s += `<ellipse cx="20" cy="39.4" rx="3.2" ry="2.2" fill="#E8B040" stroke="${B}" stroke-width="${ow}"/>` + st('M18.6 39.4 q1.4 0.8 2.8 0', '#C8452E', 0.5);
      s += `<circle cx="22.6" cy="36.6" r="1.25" fill="#E36A3A" stroke="${B}" stroke-width="${ow}"/>` + fl('M22 35.4 l0.4 -1 l0.5 0.6 l0.5 -0.7 l0.3 1.1z', '#C8452E') + fl('M23.8 36.6 l1.1 0.3 l-1.1 0.4z', '#E8B040');
      s += st('M19.6 41.4 v1.6 M21 41.4 v1.6', B, 0.4);
      // The hen and her chicks, right.
      s += `<ellipse cx="37.4" cy="39.8" rx="3.4" ry="2.2" fill="#E3A63A" stroke="${B}" stroke-width="${ow}"/>` + st('M35.4 39.6 q1.6 1 3.4 0', '#A8742A', 0.45);
      s += `<circle cx="40.6" cy="37.8" r="1.15" fill="#E8B040" stroke="${B}" stroke-width="${ow}"/>` + fl('M40.2 36.7 l0.4 -0.6 l0.4 0.5z', '#C8452E') + fl('M41.7 37.8 l0.9 0.2 l-0.9 0.4z', '#C8452E');
      for (const [x, y] of [[33.4, 42.4], [43.2, 42.6], [35.8, 43]]) s += `<ellipse cx="${x}" cy="${y}" rx="0.95" ry="0.7" fill="#F2C94C" stroke="${B}" stroke-width="0.35"/><circle cx="${f(x + 0.8)}" cy="${f(y - 0.6)}" r="0.45" fill="#F2C94C"/>`;
      return s + st('M24.6 46.6 H35.4', B, 0.5) + st('M24.2 47.6 H35.8', B, 0.6);
    }
    case 'jadeClouds': {
      let s = `<ellipse cx="38" cy="42" rx="5.6" ry="3.4" fill="#C9A070" opacity="0.32"/><ellipse cx="38.6" cy="42.4" rx="3" ry="1.8" fill="#B98A58" opacity="0.28"/>`;
      s += st('M18 30 q5 3 9 1 q3 -1 6 2 M23 40 q4 -2 8 0', '#D8D2BC', 0.5, 'opacity="0.8"');
      const cloud = 'M19.6 33 q2.2 -3 4.6 -1 q1.6 2 -0.6 3 q-1.6 0.4 -1.6 -1 M32 37.4 q2.4 -3 5 -1.2 q1.8 2 -0.6 3.2 q-1.6 0.4 -1.8 -1 M26 42 q2 -2 4.4 -0.8';
      return s + st(cloud, '#B8B096', 1.1, 'opacity="0.55" transform="translate(0.4 0.5)"') + st(cloud, '#FFFFFF', 1, 'opacity="0.95"');
    }
    default: return '';
  }
}

/**
 * A cup in the 60×60 box. `liquor` null: no tea. `ms`: upgrade milestones passed (web only):
 * 1 (Lv 5) a gold rim, 2 (Lv 10) a gold line round its foot and a tea stain inside, 3 (Lv 25) a soft
 * gold glow behind it, 4 (Lv 50) two small glints, 5 (Lv 100) a brighter glow and a third glint.
 */
export function cupShapes(cup, { liquor = null, empty = false, steam = false, ms = 0 } = {}) {
  const tones={longquan:['#77be9d','#24665d'],clay:['#cd7147','#7c3d2c'],jian:['#422627','#1c1117'],mended:['#203659','#0d192e'],jade:['#e7ebc7','#90ae93'],ru:['#a4d5dd','#547989'],cloisonne:['#11a69f','#115766'],zisha:['#824532','#462327']};
  const hue=tones[cup.id];
  if(hue) cup={...cup,glaze:hue[0],shade:hue[1]};
  const O = CUP_OUTLINE[cup.shape];
  const [body, rimY, rimX, rimRy, footY, hi] = O;
  const id = uid();
  const gold = ms >= 1 || cup.pattern === 'cloisonne' || cup.pattern === 'goldCracks';
  const jade = cup.pattern === 'jadeClouds', dark = cup.pattern === 'haresFur' || cup.pattern === 'goldCracks' || cup.pattern === 'seal';
  const light = mix(cup.glaze, '#ffffff', jade ? 0.4 : 0.32), deep = mix(cup.shade, '#000000', dark ? 0.25 : 0.06);
  let s = `<defs><linearGradient id="cb${id}" x1="0" x2="1"><stop offset="0.04" stop-color="${light}"/><stop offset="0.3" stop-color="${cup.glaze}"/><stop offset="0.66" stop-color="${cup.glaze}"/><stop offset="1" stop-color="${deep}"/></linearGradient>`
    + `<linearGradient id="ci${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${mix(cup.inside, '#000000', dark ? 0.35 : 0.16)}"/><stop offset="0.6" stop-color="${cup.inside}"/></linearGradient>`
    + `<clipPath id="cc${id}"><path d="${body}"/></clipPath>`;
  s+=`<linearGradient id="wash${id}" x1=".42" y1="0" x2=".55" y2="1">
    <stop stop-color="#422337" stop-opacity=".21"/><stop offset=".32" stop-color="#fce9b2" stop-opacity=".09"/>
    <stop offset=".8" stop-color="#251632" stop-opacity=".23"/><stop offset="1" stop-color="#ffd383" stop-opacity=".32"/></linearGradient>
    <radialGradient id="cl${id}" cx=".48" cy=".72" r=".76"><stop stop-color="#ffdd70"/><stop offset=".56" stop-color="${liquor||'#dd8125'}"/><stop offset="1" stop-color="#8d3917"/></radialGradient>`;
  if (cup.pattern === 'haresFur') s += `<linearGradient id="ji${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0.3" stop-color="#7A4424"/><stop offset="1" stop-color="#7A4424" stop-opacity="0"/></linearGradient>`;
  if (cup.pattern === 'cloisonne') s += `<linearGradient id="cg${id}" x1="0" x2="1"><stop offset="0" stop-color="#FFE7A0"/><stop offset="0.35" stop-color="#E6B84A"/><stop offset="1" stop-color="#9A6A1E"/></linearGradient>`;
  s += '</defs>';
  if (steam && liquor && !empty) s += st(`M24 ${rimY - 6} q-3 -5 0 -10 M34 ${rimY - 6} q-3 -5 0 -10`, '#fff', 1.8, 'opacity="0.6"');
  if (cup.shape === 'eared') {
    const ears = 'M15.5 29 q-4.4 -0.4 -4 3.6 q0.2 2 2 1.2 q-0.6 2.6 3.4 1.8 M44.5 29 q4.4 -0.4 4 3.6 q-0.2 2 -2 1.2 q0.6 2.6 -3.4 1.8';
    s += st(ears, cup.line, 3.4) + st(ears, cup.shade, 2) + st('M12.2 31.4 q0.4 -1.4 2 -1.6 M45.6 30 q1.6 0.2 1.8 1.6', '#fff', 0.6, 'opacity="0.8"');
  }
  if (ms >= 3) s += `<defs><radialGradient id="cg${id}m"><stop offset="0" stop-color="#F2C94C" stop-opacity="${ms >= 5 ? 0.85 : 0.55}"/><stop offset="1" stop-color="#F2C94C" stop-opacity="0"/></radialGradient></defs><ellipse cx="30" cy="${rimY + 8}" rx="27" ry="22" fill="url(#cg${id}m)"/>`;
  s += `<path d="${body}" fill="url(#cb${id})"/>`;
  s += `<g clip-path="url(#cc${id})">${pattern(cup, Object.assign([...O], { id, liquor, empty }))}`;
  // The shadow under the bowl where it meets the foot, and the bare edge the cup stands on.
  if (footY) s += `<rect x="10" y="${footY}" width="40" height="0.9" fill="${deep}" opacity="0.45"/>`;
  if (!['haresFur', 'cloisonne'].includes(cup.pattern)) s += `<rect x="10" y="47.3" width="40" height="0.8" fill="${dark ? '#2A1A12' : mix(cup.glaze, '#C8B48E', 0.5)}" opacity="0.8"/>`;
  s+=`<path d="${body}" fill="url(#wash${id})"/>
    <path d="M${30-rimX+1} ${rimY+1} Q30 ${rimY+2*rimRy+3} ${30+rimX-1} ${rimY+1}" fill="none" stroke="#57313c" stroke-width="1" opacity=".23"/>
    <path d="${body}" stroke="#fff1b1" fill="none" stroke-width="2.1" opacity=".42"/>`;
  if(footY) s+=st(`M22 ${footY+1} Q29 ${footY+2.6} 38 ${footY+1}`,'#ffdea6',.55,'opacity=".72"');
  if(!['clay','seal'].includes(cup.pattern)) s+=st(`M${30+rimX-2} ${rimY+4}q-.45 2.4 -1.5 4`,'#fff4c4',1.1,'opacity=".52"');
  // Glaze highlight on the lit side, and a soft reflected light on the shaded side.
  s += st(hi, '#ffffff', jade ? 2.6 : 1.8, `opacity="${jade ? 0.29 : dark ? 0.22 : 0.34}"`) + st(hi, '#ffffff', 0.6, `opacity="${jade ? 0.32 : 0.57}"`);
  s += `<path d="${body}" fill="none" stroke="${mix(cup.glaze, '#ffffff', 0.4)}" stroke-width="0.8" opacity="0.25" transform="translate(-0.6 0)"/></g>`;
  if (ms >= 2) s += `<rect x="0" y="45.6" width="60" height="1.5" fill="#F2C94C" clip-path="url(#cc${id})"/>`;
  s += `<path d="${body}" fill="none" stroke="${mix(cup.line,deep,.45)}" stroke-width="1.05" stroke-linejoin="round"/>`;
  // The opening: the inner wall darker at the back, then the tea.
  s += `<ellipse cx="30" cy="${rimY}" rx="${rimX}" ry="${rimRy}" fill="url(#ci${id})"/>`;
  if (ms >= 2) s += `<ellipse cx="30" cy="${rimY + 0.6}" rx="${rimX - 1.2}" ry="${Math.max(0.6, rimRy - 0.9)}" fill="#B9823F" opacity="0.32"/>`;
  if (liquor) {
    s += `<g class="liquor" opacity="${empty ? 0 : 1}"><ellipse cx="30" cy="${rimY + 0.5}" rx="${rimX - 1.6}" ry="${rimRy - 0.75}" fill="url(#cl${id})"/>`
      + `<ellipse cx="${f(30 - rimX * 0.35)}" cy="${f(rimY + 0.1)}" rx="${f(rimX * 0.3)}" ry="${f(Math.max(0.4, rimRy * 0.22))}" fill="#fff" opacity="0.31"/>
      <path d="M${30-rimX*.69} ${rimY+.45}q1.4 -.84 5.2 -.89m1.3 0h1.1" stroke="#fff5c3" stroke-width=".58" stroke-linecap="round" fill="none"/>
      <circle cx="${30+rimX*.55}" cy="${rimY+.24}" r=".47" fill="#ffe89a"/></g>`;
  }
  if(cup.pattern==='peonies') s+=st('M22.8 32q1 -2 2.4 -.8q1 -1.6 2.2 .1M24.2 34q1.5 1 2.4 -.4M36.9 31q1 -.8 1.7 .1','#fff1d2',.45);
  s += `<ellipse cx="30" cy="${rimY}" rx="${rimX}" ry="${rimRy}" fill="none"  stroke="${gold ? '#F2B652' : cup.line}" stroke-width="${ms >= 1 ? 1.5 : 1.05}"/>`;
  s += st(`M${f(30 - rimX * 0.8)} ${f(rimY + rimRy * 0.62)} Q30 ${f(rimY + rimRy * 1.35)} ${f(30 + rimX * 0.3)} ${f(rimY + rimRy * 0.98)}`, gold ? '#FFF0B8' : '#ffffff', 0.5, `opacity="${dark && !gold ? 0.35 : 0.7}"`);
  if (cup.pattern === 'clay') s += fl(`M${f(30 + rimX * 0.62)} ${f(rimY + rimRy * 0.75)} l1 0.9 l1.1 -0.5z`, '#E9C7A2');
  if (ms >= 4) for (const [x, y, r] of [[30 - rimX + 3, rimY - 1, 1.6], [30 + rimX - 6, rimY + 9, 1.2], ...(ms >= 5 ? [[30 + rimX + 1, rimY - 5, 1.3]] : [])])
    s += `<path d="M${x} ${y - r * 2}L${x + r * 0.4} ${y - r * 0.4}L${x + r * 2} ${y}L${x + r * 0.4} ${y + r * 0.4}L${x} ${y + r * 2}L${x - r * 0.4} ${y + r * 0.4}L${x - r * 2} ${y}L${x - r * 0.4} ${y - r * 0.4}Z" fill="#FFF6D8"/>`;
  return s;
}

// ------------------------------------------------------------------ gaiwans

const PORC = '#EAF1F4', PORC_LIGHT = '#FBFDFE', PORC_SHADE = '#B9CAD4';

/**
 * A gaiwan in the 60×60 box: saucer, bowl and lid. `dragon`: the blue and white one with a dragon
 * chasing its flaming pearl; otherwise plain white porcelain with blue rim lines and an orchid.
 * Parts so the brewing screen can set the lid aside: { saucer, bowl, rim, lid }.
 */
export function gaiwanParts(dragon) {
  const id = uid(), line = dragon ? '#2B5596' : '#5D7FA8', blue = dragon ? BLUE : '#5D7FA8';
  const defs = `<defs><linearGradient id="gb${id}" x1="0" x2="1"><stop offset="0.05" stop-color="#fff5dd"/><stop offset="0.35" stop-color="${PORC}"/><stop offset="0.65" stop-color="#e4edfa"/><stop offset="1" stop-color="${PORC_SHADE}"/></linearGradient>`
    + `<radialGradient id="gl${id}" cx="0.36" cy="0.3" r="0.8"><stop offset="0" stop-color="#ffffff"/><stop offset="0.45" stop-color="${PORC}"/><stop offset="1" stop-color="${PORC_SHADE}"/></radialGradient>`
    + `<linearGradient id="gk${id}" x1="0" x2="1"><stop offset="0" stop-color="${mix(blue, '#ffffff', 0.45)}"/><stop offset="0.5" stop-color="${blue}"/><stop offset="1" stop-color="${mix(blue, '#000000', 0.3)}"/></linearGradient>`
    + `<clipPath id="gc${id}"><path d="M10 27 h40 q-3 22 -20 22 t-20 -22z"/></clipPath>`
    + `<clipPath id="gd${id}"><path d="M7 27 q23 -17 46 0z"/></clipPath></defs>`;

  // The saucer sits up under the bowl, so the bowl's foot stands in its well (it used to hover over it).
  const saucer = `<ellipse cx="30" cy="50.2" rx="24" ry="4.4" fill="${PORC_SHADE}"/>`
    + `<ellipse cx="30" cy="48.6" rx="25" ry="4.8" fill="url(#gb${id})" stroke="${line}" stroke-width="1.3"/>`
    + `<ellipse cx="30" cy="48.8" rx="17.5" ry="3" fill="${mix(PORC, PORC_SHADE, 0.45)}"/>`
    + `<ellipse cx="30" cy="49.2" rx="23" ry="4.1" fill="none" stroke="${blue}" stroke-width="0.55"/>`
    + st('M8 50 q22 5.6 44 0', '#ffffff', 0.6, 'opacity="0.8"')
    + `<ellipse cx="30" cy="49.6" rx="9" ry="1.6" fill="${PORC_SHADE}" opacity="0.8"/>`;   // the bowl's shadow in the well
  const foot = `<path d="M24.4 47.4 L24.8 49.6 Q30 50.8 35.2 49.6 L35.6 47.4Z" fill="${PORC_SHADE}" stroke="${line}" stroke-width="0.8" stroke-linejoin="round"/>`;   // its foot

  let deco = st('M11 29.2 Q30 34.4 49 29.2', blue, 0.9) + st('M11.6 30.6 Q30 35.6 48.4 30.6', blue, 0.45) + st('M18.6 45.6 Q30 48.4 41.4 45.6', blue, 0.6);
  if (dragon) deco += dragonArt(blue) + ruyi(28, 45, 0.5, blue, WASH, 0.45) + ruyi(14.6, 44.2, 0.42, blue, WASH, 0.45) + ruyi(44.6, 43.8, 0.42, blue, WASH, 0.45);
  else deco += orchidSprig(blue);
  const bowl = foot + `<path d="M10 27 h40 q-3 22 -20 22 t-20 -22z" fill="url(#gb${id})"/>`
    + `<g clip-path="url(#gc${id})">${deco}<path d="M9 29Q30 34 51 29V25H9Z" fill="#203d6e" opacity=".22"/><path d="M15 38Q30 51 45 38L43 50H18Z" fill="#8f7591" opacity=".16"/>${st('M13.6 31 q1.4 8 6.4 12.4', '#ffffff', 1.6, 'opacity="0.6"')}</g>`
    + `<path d="M10 27 h40 q-3 22 -20 22 t-20 -22z" fill="none" stroke="${line}" stroke-width="1.02" stroke-linejoin="round"/>`;
  // The open bowl seen from above, for the brewing screen.
  const rim = `<ellipse cx="30" cy="27" rx="20" ry="3.6" fill="${mix(PORC, PORC_SHADE, 0.55)}" stroke="${line}" stroke-width="1.2"/>`;

  let lidDeco = st('M9.4 25.6 Q30 12.6 50.6 25.6', blue, 0.8) + st('M11.6 24.2 Q30 12.4 48.4 24.2', blue, 0.4);
  if (dragon) {
    for (let i = 0; i < 8; i++) {   // a collar of ruyi clouds round the knob, the front half
      const t = Math.PI * (0.06 + 0.88 * (i / 7)), x = 30 - Math.cos(t) * 12.6, y = 19.8 + Math.sin(t) * 2.6;
      lidDeco += fl(`M${f(x - 1.5)} ${f(y)} q0 -1.6 1.5 -1.6 q1.5 0 1.5 1.6 q-0.7 1.4 -1.5 2.4 q-0.8 -1 -1.5 -2.4z`, WASH, `stroke="${blue}" stroke-width="0.4"`);
    }
  } else {
    lidDeco += fl('M21 22.6 Q24.6 18.6 30 18.2 Q25 19.6 21.6 23z', blue, 'opacity="0.75"') + orchid(31, 19.4, 0.7, blue);
  }
  const lid = `<path d="M7 27 q23 -17 46 0z" fill="url(#gl${id})"/>`
    + `<g clip-path="url(#gd${id})">${lidDeco}${st('M12.6 22.8 q6 -5.4 13 -6.8', '#ffffff', 1.4, 'opacity="0.75"')}</g>`
    + `<path d="M7 27 q23 -17 46 0z" fill="none" stroke="${line}" stroke-width="1.02" stroke-linejoin="round"/>`
    + `<path d="M7 27 q23 3.4 46 0 q-23 1.6 -46 0z" fill="${PORC_SHADE}" stroke="${line}" stroke-width="0.9"/>`
    + `<ellipse cx="30" cy="18.6" rx="5.6" ry="1.5" fill="${PORC_SHADE}" stroke="${line}" stroke-width="0.8"/>`
    + `<path d="M26.4 18.4 q-0.6 -6.4 3.6 -6.6 q4.2 0.2 3.6 6.6 q-3.6 1.2 -7.2 0z" fill="url(#gk${id})" stroke="${mix(blue, '#000000', 0.2)}" stroke-width="0.6"/>`
    + `<ellipse cx="28.6" cy="14.4" rx="1" ry="1.6" fill="#ffffff" opacity="0.55"/>`;
  return { defs, saucer, bowl, rim, lid };
}

/** A small cymbidium flower: five narrow petals round a lip. */
function orchid(x, y, k, blue) {
  let o = '';
  for (const a of [-90, -22, 46, 140, 208]) o += `<ellipse cx="${x}" cy="${f(y - 1.5 * k)}" rx="${f(0.55 * k)}" ry="${f(1.6 * k)}" transform="rotate(${a} ${x} ${y})" fill="${WASH}" stroke="${blue}" stroke-width="0.35"/>`;
  return o + `<circle cx="${x}" cy="${y}" r="${f(0.6 * k)}" fill="${blue}"/>`;
}

function orchidSprig(blue) {
  return fl('M18.6 45 Q23 37.4 34.4 35 Q24.2 38.6 19.6 45.2z', blue, 'opacity="0.85"')
    + fl('M19.2 45 Q19.6 38 22.6 32.2 Q21.2 38.4 20.2 45.2z', blue, 'opacity="0.85"')
    + fl('M19.8 45 Q26.6 41.6 34.2 43.4 Q26.6 42.6 20.4 45.4z', blue, 'opacity="0.75"')
    + st('M24.4 40.6 Q28.4 36.6 31.4 34.2 M28 38 Q33 37.4 36.6 38.4', blue, 0.4)
    + orchid(32.2, 33.4, 1, blue) + orchid(37.4, 38.2, 0.85, blue) + `<ellipse cx="30" cy="35.2" rx="0.6" ry="0.9" fill="${WASH}" stroke="${blue}" stroke-width="0.3"/>`;
}

/** The dragon round the bowl, head right, chasing the flaming pearl at the right edge. */
function dragonArt(blue) {
  const pts = [[38.8, 35.4], [35.8, 39], [31.8, 39.6], [28.6, 35.6], [25, 32.8], [21.4, 34.8], [19.8, 39], [16.8, 40.2], [14.4, 37.8], [15.4, 35.2]];
  const cr = (p0, p1, p2, p3, t) => [0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
  const S = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < 6; j++) S.push(cr(p0, p1, p2, p3, j / 6));
  }
  S.push(pts[pts.length - 1]);
  const L = [], Rt = [];
  S.forEach((p, i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const w = 1.5 * (1 - i / S.length) + 0.25;
    L.push([p[0] - dy / len * w, p[1] + dx / len * w]); Rt.push([p[0] + dy / len * w, p[1] - dx / len * w]);
  });
  const outline = `M${L.map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')} L${Rt.reverse().map((p) => `${f(p[0])} ${f(p[1])}`).join(' L')}z`;
  Rt.reverse();
  let g = '';
  // Legs with three claws, behind the body.
  g += st('M35.4 38.8 q-0.8 2 0.2 3.6 M35.6 42.4 l-1.2 0.5 M35.6 42.4 l-0.1 1.2 M35.6 42.4 l1 0.6 M21 38.6 q-1 1.8 -0.4 3.4 M20.6 42 l-1.1 0.3 M20.6 42 l0 1.1 M20.6 42 l1 0.5 M27.6 34.6 q-1.6 -1 -1.6 -2.8 M26 31.8 l-1 -0.4 M26 31.8 l-0.2 -1 M26 31.8 l0.8 -0.6', blue, 0.55);
  // The spine's fins along one side.
  for (let i = 3; i < S.length - 4; i += 3) {
    const [x, y] = Rt[i], [x2, y2] = Rt[i + 1];
    g += fl(`M${f(x)} ${f(y)} L${f((x + x2) / 2 + (y - y2) * 0.9)} ${f((y + y2) / 2 + (x2 - x) * 0.9)} L${f(x2)} ${f(y2)}z`, blue);
  }
  g += fl(outline, WASH, `stroke="${blue}" stroke-width="0.6"`);
  for (let i = 2; i < S.length - 3; i += 2) {   // scales across the body
    const [x1, y1] = L[i], [x2, y2] = Rt[i], [mx, my] = S[i + 1];
    g += st(`M${f(x1)} ${f(y1)} Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}`, blue, 0.35);
  }
  // Mane, head, horns and whiskers.
  g += st('M38 34.2 q-1.8 -0.8 -2.2 -2.6 M37.6 35.6 q-2 -0.2 -2.8 -1.6 M38.2 36.6 q-1.6 0.6 -2.8 0', blue, 0.55);
  g += fl('M37.4 34.2 q1.6 -1.6 4.2 -1 q1.4 0.4 2.4 0.2 q0.4 0.8 -0.6 1.2 q0.8 0.6 0 1.4 q-1.2 0 -2 -0.4 q-0.8 1.4 -2.6 1.2 q-1.6 -0.2 -1.4 -2.6z', WASH, `stroke="${blue}" stroke-width="0.55"`);
  g += st('M42 35.2 q-0.8 0.4 -1.6 0.2', blue, 0.4) + `<circle cx="40.2" cy="34" r="0.5" fill="${blue}"/>`;
  g += st('M38.8 33.6 q-0.6 -1.8 -2 -2.6 M39.8 33.2 q0 -2 -1 -3.2 M43.6 34.6 q1.4 -0.8 1.4 -2.4 M43.2 36 q1.2 0.8 2.6 0.4', blue, 0.45);
  // The flaming pearl.
  g += fl('M45.6 33.6 q-1.6 -1.8 -0.6 -3.8 q0.4 1.2 1.2 1.4 q-0.2 -1.8 1.2 -2.8 q0 1.6 0.8 2.4 q0.8 -0.6 0.8 -1.6 q1.2 1.8 0 4.4z', '#D9543A', 'opacity="0.9"');
  return g + `<circle cx="46.6" cy="34" r="1.5" fill="${WASH}" stroke="${blue}" stroke-width="0.55"/>` + st('M46 33.6 q0.6 -0.6 1.2 0', '#fff', 0.35);
}

export function gaiwanShapes(dragon) {
  const p = gaiwanParts(dragon);
  return p.defs + p.saucer + p.bowl + p.lid;
}
