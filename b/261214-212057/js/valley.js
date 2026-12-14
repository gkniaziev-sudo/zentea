// The valley through the terrace's arch, in more depth (Dec 8, 2026, home-screen step 1 toward the picture
// ChatGPT drew; vector only). The design's ridges stay where they are; this rewrites the valley group of
// the terrace's front art as it is mounted: the snow peaks get a shaded side, the near slopes real pines with flat cloud pads
// lit from the sun's side instead of stacked ellipses, the pagoda three roofs with turned-up eaves and a
// lit window, the mist soft bands with no edge, and the air round the sun a warm haze over the far ridges.
// Coordinates are the scene's 390×844. Seeded, so the same pines grow every time.

const C = {
  day: {
    peakShade: '#B796B8', pine: '#34284C', pineLit: '#7A6290',
    mist: '#FBE7EE', mistO: 0.62, haze: '#FFCF9E', hazeO: 0.34, pagoda: '#866C9E', roof: '#5E4A7A', lamp: '#FFD36A',
  },
  night: {
    peakShade: '#433D74', pine: '#141229', pineLit: '#3C3768',
    mist: '#C8C2EC', mistO: 0.22, haze: '#B8B0E8', hazeO: 0.14, pagoda: '#363060', roof: '#221E44', lamp: '#FFD36A',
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

/** Points along an "M x y C … C …" path, `n` per curve. */
function along(d, n = 14) {
  const v = d.match(/-?\d+(\.\d+)?/g).map(Number);
  let x = v[0], y = v[1];
  const pts = [];
  for (let i = 2; i + 5 < v.length; i += 6) {
    const [x1, y1, x2, y2, x3, y3] = v.slice(i, i + 6);
    for (let k = 0; k < n; k++) {
      const t = k / n, u = 1 - t;
      pts.push([u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3]);
    }
    x = x3; y = y3;
  }
  pts.push([x, y]);
  return pts;
}

/** A pad of pine needles: flat underneath, a soft bumpy top. */
function pad(cx, by, w, h) {
  const l = cx - w / 2, r = cx + w / 2;
  return `M${f(l)} ${f(by)} C${f(l - w * 0.04)} ${f(by - h * 0.7)} ${f(cx - w * 0.36)} ${f(by - h * 1.05)} ${f(cx - w * 0.16)} ${f(by - h * 0.86)}`
    + ` C${f(cx - w * 0.06)} ${f(by - h * 1.22)} ${f(cx + w * 0.2)} ${f(by - h * 1.16)} ${f(cx + w * 0.24)} ${f(by - h * 0.84)}`
    + ` C${f(cx + w * 0.42)} ${f(by - h * 0.96)} ${f(r + w * 0.04)} ${f(by - h * 0.56)} ${f(r)} ${f(by)}`
    + ` Q${f(cx)} ${f(by + h * 0.3)} ${f(l)} ${f(by)}Z`;
}

/** A pine as in an ink painting: a leaning trunk, branches out to the sides, flat pads of needles lit
 *  from the sun's side (`lit`, +1 from the right). Returns [lit parts, dark parts] so a whole slope's pines
 *  draw as two paths. */
function pine(x, y, h, lean, r, lit) {
  const top = [x + lean * h * 0.16, y - h * 0.86];
  const on = (t) => [x + (top[0] - x) * t + Math.sin(t * Math.PI) * lean * h * 0.06, y + (top[1] - y) * t];
  const wb = h * 0.055, wt = h * 0.018;
  // The trunk as a tapering band.
  const L = [], R = [];
  for (let k = 0; k <= 6; k++) {
    const t = k / 6, [px, py] = on(t), w = wb + (wt - wb) * t;
    L.push(`${f(px - w)} ${f(py)}`); R.unshift(`${f(px + w)} ${f(py)}`);
  }
  let dark = `M${L.join(' L')} L${R.join(' L')}Z`;
  // A root flare.
  dark += `M${f(x - wb * 2.4)} ${f(y + 0.6)} Q${f(x - wb)} ${f(y - h * 0.05)} ${f(x)} ${f(y - h * 0.08)} Q${f(x + wb)} ${f(y - h * 0.05)} ${f(x + wb * 2.4)} ${f(y + 0.6)}Z`;
  let light = '';
  const tiers = [[0.4, -1, 0.62], [0.55, 1, 0.58], [0.69, -1, 0.5], [0.82, 1, 0.42]];
  const pads = [];
  for (const [t, side0, wf] of tiers) {
    const side = side0 * (lean >= 0 ? 1 : -1);
    const [bx, by] = on(t + (r() - 0.5) * 0.05);
    const reach = h * (0.16 + r() * 0.08) * (1.1 - t * 0.5);
    const cx = bx + side * reach, cy = by - h * 0.03;
    // The branch out to the pad.
    dark += `M${f(bx)} ${f(by + h * 0.012)} Q${f(bx + side * reach * 0.5)} ${f(by + h * 0.03)} ${f(cx)} ${f(cy + h * 0.012)} L${f(cx)} ${f(cy - h * 0.012)} Q${f(bx + side * reach * 0.5)} ${f(by + h * 0.005)} ${f(bx)} ${f(by - h * 0.014)}Z`;
    pads.push([cx, cy, h * wf * (0.9 + r() * 0.2), h * 0.15]);
    // A smaller pad tucked under the branch, nearer the trunk.
    pads.push([bx + side * reach * 0.45, cy + h * 0.06, h * wf * 0.55, h * 0.1]);
  }
  pads.push([top[0], top[1] + h * 0.04, h * 0.34, h * 0.16]);
  // Lit pad, then the same pad dark and a little down toward the shade: a rim of light on its sun side.
  const s = h * 0.035;
  for (const [cx, cy, w, ph] of pads) {
    light += pad(cx, cy, w, ph);
    dark += pad(cx - lit * s, cy + s * 0.7, w * 0.97, ph * 0.92);
  }
  return [light, dark];
}

function defs(k, c) {
  return `<defs>
    <radialGradient id="${k}vMist"><stop offset="0" stop-color="${c.mist}" stop-opacity="${c.mistO}"/><stop offset="0.55" stop-color="${c.mist}" stop-opacity="${f(c.mistO * 0.45)}"/><stop offset="1" stop-color="${c.mist}" stop-opacity="0"/></radialGradient>
    <radialGradient id="${k}vHaze" cx="238" cy="300" r="210" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.haze}" stop-opacity="${c.hazeO}"/><stop offset="0.5" stop-color="${c.haze}" stop-opacity="${f(c.hazeO * 0.4)}"/><stop offset="1" stop-color="${c.haze}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${k}vShade" x1="0" y1="356" x2="0" y2="492" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${c.peakShade}" stop-opacity="0.75"/><stop offset="0.7" stop-color="${c.peakShade}" stop-opacity="0.3"/><stop offset="1" stop-color="${c.peakShade}" stop-opacity="0"/></linearGradient>
  </defs>`;
}

const mist = (k, cx, cy, rx, ry, o = 1) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${k}vMist)" opacity="${o}"/>`;

// The near slopes' inner edges, from the design (the same in both times of day).
const SLOPE_L = 'M44 284 C58 290 72 330 84 400 C96 450 120 506 160 528';
const SLOPE_R = 'M346 288 C332 300 316 352 304 410 C292 460 270 508 232 528';

// Keep the temple small against the ridge. The fog moves independently of the rocks.
function temple(n,k){
 const roof=n?'#292348':'#765579',wood=n?'#51405e':'#986f83',trim=n?'#b39280':'#f9b779'
 let s=`<defs><radialGradient id="${k}lan"><stop stop-color="#ffb344" stop-opacity=".78"/><stop offset="1" stop-color="#ffab42" stop-opacity="0"/></radialGradient></defs>
 <g transform="translate(216 344) scale(.51)"><path d="M-21 7L-10 -2H9L19 6Z" fill="${roof}"/><path d="M-13 0H13V2H-13ZM-10 -1V-2H10V-1Z" fill="${trim}"/>
 <path d="M0 -29V-40" stroke="${roof}" stroke-width="1"/><circle cy="-38" r="1.25" fill="${trim}"/>`
 for(let i=0;i<3;i++){
 const w=10-i*1.9,h=w+6,y=-i*9
 s+=`<g transform="translate(0 ${y})"><rect x="${-w}" y="-8" width="${w*2}" height="8" fill="${wood}"/><path d="M0 0H${-w}V-8H0Z" fill="${roof}" opacity=".57"/>`
 for(let j=-1;j<=1;j++){
 const x=j*w*.67
 s+=`<rect x="${x-1.25}" y="-5.6" width="2.5" height="${!i&&!j?5.7:3.7}" rx=".45" fill="${n?'#edb975':'#ecb888'}"/>`
 }
 const d=`M${-h} -9Q${-h+4} -7 ${-w+1} -10L${i===2?0:-w*.5} ${i===2?-16:-12}H${i===2?0:w*.5}L${w-1} -10Q${h-4} -7 ${h} -9`
 s+=`<path d="${d}Q${h-3} -5 0 -6Q${-h+3} -5 ${-h} -9Z" fill="${roof}"/><path d="${d}" stroke="${trim}" stroke-width=".66" fill="none"/><path d="M${-w-2} -.6h${w*2+4}" stroke="${roof}" stroke-width="1.3"/></g>`
 }
 return s+(n?`<ellipse cy="-11" rx="25" ry="26" fill="url(#${k}lan)" opacity=".21"/>`:'')+'</g>'
}
function mountains(k,n){
 const dark=n?'#242343':'#664e89',warm=n?'#969ad2':'#ffce99',mid=n?'#33325a':'#9174a4'
 const face=`<defs><linearGradient id="${k}stone" x2="0" y2="1"><stop stop-color="${dark}"/><stop offset="1" stop-color="${mid}" stop-opacity="0"/></linearGradient></defs>
 <path d="M200 351L192 375L193 380L184 403L192 399L188 414L157 438L155 422L176 391L177 375L182 386Z M212 353L201 399L212 383L211 395L223 369Z M273 369L260 420L283 401Z" fill="url(#${k}stone)" opacity=".66"/>
 <path d="M216 353L229 380L225 377L238 401L218 383L220 371Z M177 377L167 413L177 396Z M273 370L290 405L278 394Z" fill="${warm}" opacity=".37"/>
 <path d="M219 347q-8 5 -5 8t-9 5q-7 2 0 4t-4 5l-8 5" fill="none" stroke="${warm}" stroke-width=".64" opacity=".46"/>
 <g class="valley-mist">${mist(k,207,387,90,9,.86)+mist(k,158,395,76,6,.83)}</g>`
 const valley=`<path d="M196 415L191 439L179 454L182 442L157 480L106 495L105 420Q131 466 166 440C180 430 188 418 196 415Z M198 416L205 430L209 449L215 454L228 483L182 499L199 460L196 449Z" fill="url(#${k}stone)" opacity=".88"/>
 <path d="M199 414L221 438L212 433L231 465L206 441Z M163 443L153 468L123 481Z" fill="${warm}" opacity=".32"/>
 <g class="valley-mist slow">${mist(k,161,461,128,14,.91)+mist(k,242,454,84,8,.95)+mist(k,227,474,128,18,.98)}</g>
 <path d="M64 424Q101 420 133 461T200 498Q241 479 256 457T323 418V540H62Z" fill="${dark}" opacity=".77"/>
 <path d="M72 432Q111 428 126 470T184 506L112 544Z M321 434Q279 445 262 478L214 514L309 511Z" fill="${n?'#181834':'#48365f'}" opacity=".51"/>
 <g class="valley-mist">${mist(k,188,491,105,14,1)+mist(k,236,485,84,7,.96)}</g>`
 return {face,valley}
}

/** The terrace's front art with the valley redrawn. `night` picks the colours. */
export function valleyFront(svg, night) {
  const k = night ? 'vn-' : 'vd-', c = night ? C.night : C.day;
  const start = svg.indexOf('<g>'), end = svg.indexOf('</g><rect width="390" height="186"');
  if (start < 0 || end < 0) return svg;
  let v = svg.slice(start, end);
  const r = rng(night ? 7 : 7); // the same trees by day and night

  // The design's stacked-ellipse pines go; real ones come below.
  v = v.replace(/<g transform="translate\([\d. ]+\) scale\([\d.]+\)" fill="#(3A2E52|17152E)">.*?<\/g>/g, '');

  // A shaded side on each snow massif, away from the sun (it stands between them, a little right).
  const shade = `<path d="M144 362 L141 371 L135 384 L129 381 L122 386 L114 382 L108 393 L100 388 L88 400 C66 424 38 462 6 492 L112 492 C118 446 132 400 144 362Z M301 356 L313 375 L324 371 C348 396 372 432 398 470 L398 492 L324 492 C318 446 310 398 301 356Z" fill="url(#${k}vShade)"/>`;
  v = v.replace('<path d="M114 382 L120 372', `${shade}<path d="M114 382 L120 372`);

  const extra = mountains(k, night);
  // The pagoda redrawn. (Groves of firs along the crests were tried and taken out, the user's call.)
  v = v.replace(/<g fill="#(9A82B0|3E3866)"><rect x="207" y="333".*?<\/g><circle cx="210" cy="339" r="1.2" fill="#FFD36A" \/>/, extra.face + temple(night, k));

  // Mist at the foot of the far peaks, and the warm air round the sun over everything far.
  v = v.replace(/<ellipse cx="195" cy="462"[^>]*\/>/,
    mist(k, 195, 466, 230, 24) + mist(k, 96, 452, 110, 12, 0.8) + mist(k, 300, 456, 120, 13, 0.8) + `<rect x="0" y="90" width="390" height="470" fill="url(#${k}vHaze)"/>`);

  // The near ridge's mist.
  v = v.replace(/<ellipse cx="195" cy="508"[^>]*\/>/,
    extra.valley + mist(k, 195, 510, 190, 22) + mist(k, 120, 498, 90, 10, 0.7) + mist(k, 276, 500, 96, 10, 0.7));

  // Pines down the near slopes' inner edges, big at the top, smaller toward the valley floor.
  let lit = '', dark = '';
  const grow = (edge, side, list) => {
    const pts = along(edge, 40);
    for (const [frac, h, dx] of list) {
      const [px, py] = pts[Math.round(frac * (pts.length - 1))];
      const [l, d] = pine(px - side * dx, py + h * 0.08, h, side * (0.25 + r() * 0.5), r, 1);
      lit += l; dark += d;
    }
  };
  // [where along the edge, height, how far in from it toward the slope]
  grow(SLOPE_L, 1, [[0.3, 40, 6], [0.38, 30, 14], [0.5, 34, 4], [0.62, 26, 9], [0.74, 22, 4], [0.84, 17, 6]]);
  grow(SLOPE_R, -1, [[0.3, 42, 6], [0.4, 30, 15], [0.5, 33, 4], [0.62, 26, 9], [0.74, 21, 4], [0.84, 17, 6]]);
  v = v.replace(/<ellipse cx="195" cy="536"[^>]*\/>/,
    `<path d="${lit}" fill="${c.pineLit}"/><path d="${dark}" fill="${c.pine}"/>` + mist(k, 195, 540, 150, 18) + mist(k, 195, 528, 80, 8, 0.8));

  return svg.slice(0, start) + defs(k, c) + v + svg.slice(end);
}
