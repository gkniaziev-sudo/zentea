import * as graphics from './graphics.js';
import { dressCat } from './pavilion.js';
// The terrace's slow life, ported from the iOS game (Home/SkyLife.swift, Home/AmbientLayers.swift):
// clouds drift in the background layers via places.tick;
// a flock of 2–4 cranes crosses the sky every 20–60 s, three slow wing beats then a glide; at night
// a star falls every 19–32 seconds. The railing cat is awake by day (blinks every 4–7 s, an ear
// twitch about every 11 s, a small head turn about every 17 s, two slow dips of the paw every 7 s
// with a wobble of the bell) and curled up asleep at night, his side rising and falling.
// Everything is a pure function of the clock, redrawn at up to 30 fps while the page is visible.
// Reduce Motion: clouds stay put, a flock fades in at the design's cranes, the cat only blinks.

import { meteor } from './night.js';

const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const random = (i, salt = 0) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };
const wave = (t, period, phase = 0) => Math.sin(2 * Math.PI * (t / period + phase));

let sky = null, catLayer = null, guardLayer = null, night = false, pendingFrame = null, last = 0;
// Which place is shown: the terrace's cranes stay on the terrace; Hong Kong keeps the
// night's shooting stars (iOS). `placeTick` draws the place's own moving parts (js/places.js).
let place = 'terrace', placeTick = null;
const SKY_CLIP = {
  terrace: 'M62 604 V296 C62 254 88 234 118 232 C136 210 164 200 195 200 C226 200 254 210 272 232 C302 234 328 254 328 296 V604Z',
  hongKong: 'M34 108 H356 V448 H34Z',
};

// ---------------------------------------------------------------- the sky

const CRANE = { slot: 40, jitter: 10 };
const craneArt = `<g stroke-linejoin="round" opacity="0">
 <path class="far" fill="#80607a"/>
 <path d="M-5 0L-16 1.5M-5 0L-15 2.8" fill="none" stroke="#4b354e" stroke-linecap="round" stroke-width=".85"/>
 <path d="M-9 .7Q-5 -3 1 -2Q5 -1 10 -2Q12 -4 13 -2L17 -1.5L12 -1Q6 -.3 2 1Q-3 3 -9 .7" fill="#50394c"/>
 <path d="M-8 0Q-5 -3 1 -2Q4 -1 10 -2Q7 -.7 2 .3Q-3 1 -8 0" fill="#fff1cd"/>
 <circle cx="11.6" cy="-2.7" r=".92" fill="#c8452e"/>
 <path class="wing" fill="#4a3451"/>
 <path class="cover" fill="#ffefce" stroke="#80516a" stroke-width=".45"/></g>`;
let birds = [];

function poseBird(g, x, y, scale, facing, a) {
  const h = -3 - 9 * a, k = -2 - 5 * a;
  g.setAttribute('transform', `translate(${x.toFixed(2)} ${(y-a*.65).toFixed(2)}) scale(${scale*facing} ${scale})`);
 g.querySelector('.far').setAttribute('d',`M-4 0Q1 ${k} 11 ${h*.86}L8 ${h*.46}Q6 ${k*.45} 1 1Z`)
 g.querySelector('.wing').setAttribute('d',`M2 0 Q0 ${k*1.5} -6 ${k*1.42}L-13 ${h}L-11 ${h*.7}L-14 ${h*.73}L-11 ${h*.45}L-13 ${h*.48}Q-8 ${k*.18} -4 1Z`)
 g.querySelector('.cover').setAttribute('d',`M2 0Q0 ${k*1.5} -6 ${k*1.42}L-8 ${k*.85}Q-6 ${k*.2} -4 1Z`)
}

/** When the next flock sets off after `t` (seconds of Date.now), for the cranes' call (iOS SkyCranes.nextFlock). */
export function nextFlock(t) {
  let k = Math.floor(t / CRANE.slot) - 1;
  for (;;) {
    const start = k * CRANE.slot + CRANE.jitter * (2 * random(k % 9973, 11) - 1);
    if (start > t) return start;
    k += 1;
  }
}

function drawCranes(t, visible) {
  // Keep the call and flight on the same schedule. At least 20 s separate flights.
  const since = t - nextFlock(t - 19);
  const seed = Math.floor((t - since + 20) / CRANE.slot) % 9973;
  const still = reduce.matches;
  const count = visible && since >= 0 && since < (still ? 10 : 18)
    ? 2 + Math.floor(3 * random(seed, 12)) : 0;
  const facing = random(seed, 13) < .5 ? 1 : -1;
  const height = 250 + 44 * random(seed, 14);
  birds.forEach((g, i) => {
    if (i >= count) {
      if (g.getAttribute('opacity') !== '0') g.setAttribute('opacity', 0);
      return;
    }
    const progress = still ? 6.6 : since;
    const x = 30 + progress * 26 - i * 36;
    const y = height + [0, -13, 10, -5][i] - (progress - 6.6) * 2 + 2 * Math.sin(progress * 1.3 + i);
    const beat = (progress + i * .42) % 5;
    const wing = beat < 3.6 ? Math.sin(beat * 2 * Math.PI / 1.2) : 0;
    g.setAttribute('opacity', still ? Math.sin(Math.PI * since / 10) : 1);
    poseBird(g, facing > 0 ? x : 390 - x, y, [1, .82, .7, .64][i], facing, wing);
  });
}

const trajectories = [[208,217,149], [126,248,32], [257,223,156], [212,241,151]];
let nextMeteor = 0, trajectory = 0;
function drawMeteor(t, visible) {
  const el = sky.querySelector('.valley-meteor');
  if (!visible) nextMeteor = 0;
  else if (!nextMeteor || t > nextMeteor + 1.75) {
    nextMeteor = t + (nextMeteor ? 17.25 + 13 * Math.random() : 2.2);
    trajectory = (trajectory + 1) % trajectories.length;
  }
  if (!visible || t < nextMeteor) {
    if (el.getAttribute('opacity') !== '0') el.setAttribute('opacity', 0);
    return;
  }
  const p = (t - nextMeteor) / 1.75;
  const [x,y,angle] = trajectories[trajectory];
  el.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) translate(${reduce.matches ? 54 : p * 115} 0)`);
  el.setAttribute('opacity', Math.sin(Math.PI * p));
}

/** Every 1 to 3 minutes a star falls, slowly for a shooting star, behind the valley. 1.6 s. */
function shootingStarAt(t) {
  const slot = 120, n = Math.floor(t / slot);
  for (const k of [n - 1, n]) {
    const seed = k % 9973;
    const at = k * slot + 30 * (2 * random(seed, 31) - 1);
    const into = t - at;
    if (into < 0 || into > 1.6) continue;
    const x0 = 110 + 150 * random(seed, 32), y0 = 214 + 40 * random(seed, 33);
    const dir = random(seed, 34) < 0.5 ? -1 : 1;
    const p = into / 1.6, fade = Math.sin(Math.PI * p);
    const head = reduce.matches ? 0.5 : p;
    const hx = x0 + dir * 70 * head, hy = y0 + 34 * head;
    return { x1: hx - dir * 26, y1: hy - 12.6, x2: hx, y2: hy, opacity: fade };
  }
  return null;
}

function buildSky(el) {
  el.innerHTML = `<defs><linearGradient id="shootG" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0.95"/></linearGradient>
    <clipPath id="archClip"><path class="sky-clip" d="${SKY_CLIP.terrace}"/></clipPath></defs>
    <g clip-path="url(#archClip)">
      <g class="sky-cranes">${craneArt.repeat(4)}</g>
      ${meteor}
      <line class="sky-star" stroke="url(#shootG)" stroke-width="1.4" stroke-linecap="round" opacity="0"/>
    </g>`;
  birds = Array.from(el.querySelectorAll(".sky-cranes > g"));
}

function drawSky(t) {
  const terrace = place === 'terrace';
  const shows = terrace || (place === 'hongKong' && night);
  sky.style.display = shows ? '' : 'none';
  if (!shows) return;
  drawCranes(t, !night && terrace);
  drawMeteor(t, night && terrace);
  const star = sky.querySelector('.sky-star');
  const s = night && !terrace ? shootingStarAt(t) : null;
  if (s) {
    star.setAttribute('x1', s.x1); star.setAttribute('y1', s.y1); star.setAttribute('x2', s.x2); star.setAttribute('y2', s.y2);
    star.setAttribute('opacity', s.opacity.toFixed(2));
  } else star.setAttribute('opacity', 0);
}

// ---------------------------------------------------------------- the railing cat

// The cat, drawn in more detail for the web version (Dec 8, 2026, the user's request): a calico lucky cat
// lit from the upper left like the rest of the terrace, with a shaded side, a pale belly, orange and dark
// patches, pink inner ears, a nose, a "w" mouth, whiskers and blushing cheeks, eyes with a highlight,
// pink beans on the raised paw, a collar with a lit bell, a tail with an orange tip and a koban coin
// with its stripes. Same places and pivots as before, so the blinks, beckoning and sleep are unchanged.
const DAY = { fur: '#FBF6EE', shade: '#E8DAC6', belly: '#FFFDF8', line: '#8E6B4A', patch: '#EBA640', patchDeep: '#C98530', spot: '#5E4A3A', pink: '#F2A69A', pad: '#E58A84', collar: '#C8452E', collarDeep: '#94301F', gold: '#F2B652', goldLit: '#FFE4A6', coinLine: '#B8862B' };
const NIGHT = { fur: '#E9E1D4', shade: '#D2C4B0', belly: '#F0E9DE', line: '#6E5038', patch: '#C98A36', patchDeep: '#A46C26', spot: '#4A3A2E', pink: '#D8908A', pad: '#C47672', collar: '#A8382A', collarDeep: '#7A2618', gold: '#D9A04A', goldLit: '#F0CE88', coinLine: '#9C7428' };
const INK = '#2B2420';

/** 0 open, 1 shut. One blink in each 5.5 s stretch, up to 0.75 s early or late. */
function blink(t) {
  const slot = 5.5, length = 0.2, n = Math.floor(t / slot);
  for (const k of [n, n + 1]) {
    const into = t - (k * slot + 1.5 * random(k % 9973, 3) - 0.75);
    if (into >= 0 && into < length) return Math.sin((Math.PI * into) / length);
  }
  return 0;
}
/** A small idle move at a random moment of each stretch: 0 outside it, 0…1…0 in it. */
function idleMove(t, every, length, salt) {
  const n = Math.floor(t / every);
  const into = t - (n * every + (every - length) * random(n % 9973, salt));
  return into >= 0 && into < length ? Math.sin((Math.PI * into) / length) : 0;
}

const rot = (deg, x, y) => `rotate(${deg.toFixed(2)} ${x} ${y})`;
const stroke = (c, w = 1.6) => `stroke="${c.line}" stroke-width="${w}" stroke-linejoin="round"`;

// The tail: an outlined stroke with an orange tip.
const tail = (c, d, tip) => `<path d="${d}" fill="none" stroke="${c.line}" stroke-width="7" stroke-linecap="round"/>
      <path d="${d}" fill="none" stroke="${c.fur}" stroke-width="4.4" stroke-linecap="round"/>
      <path d="${tip}" fill="none" stroke="${c.patch}" stroke-width="4.4" stroke-linecap="round"/>`;

// The raised, beckoning paw with its pink beans; `y` is the paw's centre.
const arm = (c, px, py, d, y) => `<g class="cat-arm" data-pivot="${px} ${py}">
        <path d="${d}" fill="none" stroke="${c.line}" stroke-width="9" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="${c.fur}" stroke-width="6" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="${c.shade}" stroke-width="2" stroke-linecap="round" transform="translate(1.6 0.6)" opacity="0.8"/>
        <ellipse cx="80" cy="${y}" rx="5.4" ry="5.6" fill="${c.fur}" ${stroke(c)}/>
        <ellipse cx="80" cy="${y + 1.7}" rx="2.3" ry="1.8" fill="${c.pad}"/>
        <circle cx="77.5" cy="${y - 1.6}" r="1" fill="${c.pad}"/><circle cx="80" cy="${y - 2.6}" r="1" fill="${c.pad}"/><circle cx="82.5" cy="${y - 1.6}" r="1" fill="${c.pad}"/>
      </g>`;

// The lucky coin: round (the user's call; it was an oval koban), a rim, a square hole and a glint.
const coin = (c, cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c.gold}" stroke="${c.coinLine}" stroke-width="1.1"/>
      <circle cx="${cx}" cy="${cy}" r="${r - 1.5}" fill="none" stroke="${c.coinLine}" stroke-width="0.6" opacity="0.8"/>
      <rect x="${cx - r * 0.24}" y="${cy - r * 0.24}" width="${r * 0.48}" height="${r * 0.48}" fill="${c.coinLine}" opacity="0.85"/>
      <path d="M${cx - r * 0.72} ${cy - r * 0.2} a${r * 0.75} ${r * 0.75} 0 0 1 ${r * 0.55} ${-r * 0.52}" fill="none" stroke="${c.goldLit}" stroke-width="1" stroke-linecap="round" opacity="0.9"/>`;

// The collar and bell, then the head, shared by both awake poses (iOS RailingCat.drawHead).
const eye = (cls, x) => `<g class="${cls}"><ellipse cx="${x}" cy="508" rx="2.1" ry="2.6" fill="${INK}"/><circle cx="${x + 0.75}" cy="507" r="0.8" fill="#fff"/></g>`;
const collar = (c) => `<path d="M49.5 519 Q62 525.6 74.5 519 L75 522.4 Q62 529.6 49 522.4Z" fill="${c.collar}"/>
      <path d="M49 522.4 Q62 529.6 75 522.4" fill="none" stroke="${c.collarDeep}" stroke-width="0.9"/>
      <g class="cat-bell"><circle cx="62" cy="525" r="3.2" fill="${c.gold}" stroke="${c.coinLine}" stroke-width="0.7"/>
        <path d="M59 524.2 h6" stroke="${c.coinLine}" stroke-width="0.6"/><path d="M62 526 v1.8" stroke="${c.coinLine}" stroke-width="0.8" stroke-linecap="round"/>
        <circle cx="60.9" cy="523.8" r="0.9" fill="${c.goldLit}"/></g>`;
// The collar goes under the raised paw and the head over it (the collar's end lay on the paw, the user's note).
const head = (c) => `<g class="cat-head">
        <g class="cat-ear"><path d="M49.4 503 C49 497 50 491 52.2 487.6 C55.5 489.5 58.5 492.5 60.5 495.5Z" fill="${c.fur}" ${stroke(c)}/>
          <path d="M51.4 499.5 C51.4 496 52 493 53.2 491 C55 492.4 56.6 494 57.6 495.8Z" fill="${c.pink}"/>
          <path d="M52.4 497.6 l1.8 0.9 M53 495.4 l1.6 1.3" stroke="${c.fur}" stroke-width="0.7" stroke-linecap="round"/></g>
        <path d="M74.6 503 C75 497 74 491 71.8 487.6 C68.5 489.5 65.5 492.5 63.5 495.5Z" fill="${c.patch}" ${stroke(c)}/>
        <path d="M72.6 499.5 C72.6 496 72 493 70.8 491 C69 492.4 67.4 494 66.4 495.8Z" fill="${c.pink}"/>
        <path d="M62 494.4 C71 494.4 77 500 77 507.5 C77 513.2 73.4 520.6 62 520.8 C50.6 520.6 47 513.2 47 507.5 C47 500 53 494.4 62 494.4Z" fill="${c.fur}" ${stroke(c)}/>
        <path d="M75.8 503.5 C77.8 511 74 519.8 62 520.2 C69 518.4 74 513 75.8 503.5Z" fill="${c.shade}"/>
        <path d="M60.5 495.2 C65 494.2 72.4 495.8 75.2 501.4 C72.4 503.4 67.6 502.6 65 500.2 C63 499.4 61 497.6 60.5 495.2Z" fill="${c.patch}"/>
        <path d="M70 497 C72.6 497.8 74.4 499.4 75.2 501.4 C73.8 502 72.2 502 70.8 501.4Z" fill="${c.patchDeep}" opacity="0.6"/>
        <path d="M48.6 501.4 C49.6 498.2 52.8 496.4 55.4 496.8 C54.6 499.6 51.6 501.8 48.6 501.4Z" fill="${c.spot}"/>
        <ellipse cx="52.6" cy="513.2" rx="2.7" ry="1.6" fill="${c.pink}" opacity="0.45"/><ellipse cx="71.4" cy="513.2" rx="2.7" ry="1.6" fill="${c.pink}" opacity="0.45"/>
        <path d="M50.6 511.2 l-7 -1.4 M50.6 513 l-7.4 0.4 M51 514.8 l-6.6 1.8 M73.4 511.2 l7 -1.4 M73.4 513 l7.4 0.4 M73 514.8 l6.6 1.8" stroke="${c.line}" stroke-width="0.55" stroke-linecap="round" opacity="0.7"/>
        <g class="cat-eyes">${eye('eye-l', 56.2)}${eye('eye-r', 67.8)}
          <path class="eyes-shut" d="M53.8 508 q2.4 1.6 4.8 0 M65.4 508 q2.4 1.6 4.8 0" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity="0"/></g>
        <path d="M60.6 511.6 h2.8 l-1.4 1.5z" fill="${c.pad}" stroke="${c.pad}" stroke-width="0.6" stroke-linejoin="round"/>
        <path d="M62 513.1 v0.9 M59.4 513.8 q1.3 1.4 2.6 0.2 q1.3 1.2 2.6 -0.2" fill="none" stroke="${INK}" stroke-width="1.05" stroke-linecap="round"/>
      </g>`;

// On the railing: a round body with a pale belly, the tail curled round his right side, the raised paw,
// the coin held in front by his left paw.
const railing = (c) => `<g class="cat-awake">
      <ellipse cx="63" cy="547.4" rx="17" ry="2.2" fill="#000" opacity="0.16"/>
      ${tail(c, 'M70 545 C82 547 88.5 538 84.5 530.5', 'M86.6 535 C86.4 532.6 85.8 531.6 84.5 530.5')}
      <path d="M62 516 C72 516 78.5 524 78.5 533 C78.5 541.5 72.5 547 62 547 C51.5 547 45.5 541.5 45.5 533 C45.5 524 52 516 62 516Z" fill="${c.fur}" ${stroke(c)}/>
      <path d="M77.2 526.5 C80 537 75 546.4 62 546.4 C70.5 544.6 76.4 538 77.2 526.5Z" fill="${c.shade}"/>
      <path d="M69.6 518.4 C75 520 78.2 525.4 78.4 530.6 C75 530.8 71 528 69.4 523.6Z" fill="${c.patch}"/>
      <ellipse cx="59" cy="536.5" rx="9" ry="8.4" fill="${c.belly}" opacity="0.9"/>
      <ellipse cx="53" cy="545.6" rx="4.6" ry="2.4" fill="${c.fur}" ${stroke(c, 1.3)}/><ellipse cx="70" cy="545.6" rx="4.6" ry="2.4" fill="${c.fur}" ${stroke(c, 1.3)}/>
      <path d="M52 545.2 v1.6 M54 545.2 v1.6 M69 545.2 v1.6 M71 545.2 v1.6" stroke="${c.line}" stroke-width="0.6" stroke-linecap="round" opacity="0.7"/>
      ${collar(c)}
      ${arm(c, 74, 522, 'M74 522 q8 -8 6 -22', 497)}
      ${head(c)}
      ${coin(c, 55, 537.6, 6.6)}
      <ellipse cx="48.6" cy="535.2" rx="3.6" ry="3.1" fill="${c.fur}" ${stroke(c, 1.3)}/>
      <path d="M46.8 536.6 v1.2 M48.6 537 v1.2" stroke="${c.line}" stroke-width="0.6" stroke-linecap="round" opacity="0.7"/>
    </g>`;

// From day 90, on the shrine's steps (iOS drawGuardian): sitting upright, tail around his side,
// front paws together with the lucky coin between them, one paw raised.
const guardian = (c) => `<g class="cat-awake">
      ${tail(c, 'M74 544 q17 1 15 -14 q-1 -6 -7 -4', 'M85.6 527.6 q-1.8 -2 -3.6 -1.6')}
      <path d="M62 518 C75 518 81 532 79 543 Q77 548 62 548 Q47 548 45 543 C43 532 49 518 62 518Z" fill="${c.fur}" ${stroke(c)}/>
      <path d="M76.4 528 C80.4 535 80.4 543 78 545.6 Q76 547.6 66 547.8 C73 545 77.6 538 76.4 528Z" fill="${c.shade}"/>
      <ellipse cx="72" cy="534" rx="5" ry="7" fill="${c.patch}" opacity="0.9"/>
      <ellipse cx="59" cy="537" rx="8.4" ry="8" fill="${c.belly}" opacity="0.9"/>
      ${collar(c)}
      ${arm(c, 74, 524, 'M74 524 q8 -7 6 -20', 502)}
      ${head(c)}
      <ellipse cx="54" cy="545.25" rx="5.5" ry="3.25" fill="${c.fur}" ${stroke(c, 1.4)}/>
      <ellipse cx="66" cy="545.25" rx="5.5" ry="3.25" fill="${c.fur}" ${stroke(c, 1.4)}/>
      <path d="M52.6 545.4 v1.6 M55.2 545.4 v1.6 M64.8 545.4 v1.6 M67.4 545.4 v1.6" stroke="${c.line}" stroke-width="0.6" stroke-linecap="round" opacity="0.7"/>
      ${coin(c, 60, 537.6, 5.2)}
    </g>`;

// Curled up, nose tucked into his tail: on the railing, or on the shrine steps.
const asleep = (c) => `<g class="cat-asleep">
      <ellipse cx="62" cy="546.6" rx="27" ry="2" fill="#000" opacity="0.14"/>
      <g class="cat-side"><ellipse cx="66" cy="533.5" rx="24" ry="12.5" fill="${c.fur}" ${stroke(c)}/>
        <path d="M87.6 529 C92 538 84 546 66 546 C80 543.6 87.8 538 87.6 529Z" fill="${c.shade}"/>
        <path d="M63 522 C70 520 79 522 83.4 527.6 C78 531 70 531.4 64.6 527.6 C63.2 526.4 62.6 524 63 522Z" fill="${c.patch}"/>
        <path d="M76 523.6 C79.6 524.4 82 525.8 83.4 527.6 C81.6 528.6 79.6 529 77.6 528.8Z" fill="${c.patchDeep}" opacity="0.6"/></g>
      ${tail(c, 'M88 538 q4 9 -10 9 q-16 1 -30 -2', 'M52.6 545.8 q-2.6 -0.3 -4.6 -0.8')}
      <path d="M36 528 l1 -11 l7 6z" fill="${c.spot}" ${stroke(c)}/>
      <g class="cat-near-ear"><path d="M47 524 l5 -9 l4 9z" fill="${c.fur}" ${stroke(c)}/><path d="M49.2 522.6 l2.8 -5 l2.2 5z" fill="${c.pink}"/></g>
      <circle cx="46" cy="534" r="11" fill="${c.fur}" ${stroke(c)}/>
      <path d="M55.4 531 C58 537 54 544.4 46 545 C51.4 542.6 55 538 55.4 531Z" fill="${c.shade}"/>
      <path d="M36.4 529.6 C37.6 526 41 524 44 524.4 C43 527.6 39.6 530 36.4 529.6Z" fill="${c.spot}"/>
      <ellipse cx="40" cy="537.6" rx="2.2" ry="1.3" fill="${c.pink}" opacity="0.45"/><ellipse cx="51.6" cy="537.4" rx="2.2" ry="1.3" fill="${c.pink}" opacity="0.45"/>
      <path d="M39 534 q2.6 2.4 5 0 M47 533 q2.6 2.4 5 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M44.6 536.4 h2.2 l-1.1 1.1z" fill="${c.pad}"/>
      <path d="M44.5 538 q1.5 1.4 3 0" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M38 538 l-5.4 -0.6 M38.2 539.4 l-5 1.2 M53.4 537.6 l4.6 -0.8" stroke="${c.line}" stroke-width="0.5" stroke-linecap="round" opacity="0.6"/>
      <path d="M37 541 q9 4 18 0" fill="none" stroke="${c.collar}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="46" cy="543.4" r="1.7" fill="${c.gold}" stroke="${c.coinLine}" stroke-width="0.5"/>
      <ellipse cx="55.4" cy="543.6" rx="4.2" ry="2.4" fill="${c.fur}" ${stroke(c, 1.3)}/>
    </g>`;

// His base on the shrine's upper step, to the right of the statue, in the altar's own units (iOS).
const ON_STEPS = 'translate(163 206) scale(0.85) translate(-62 -548)';
// The small altar on the deck: its 200-wide box from (20, 40) drawn 118 wide at (8, 540) (iOS Altar.miniTransform).
const MINI = `translate(${8 - 20 * 0.59} ${540 - 40 * 0.59}) scale(0.59)`;

/**
 * The cat for the full altar view from day 90, in the altar's 240×260 units, awake (the view is
 * always by day). Put it in the page and `watch` it, so it blinks and beckons like the deck's.
 */
export function guardianSVG() {
  return `<svg class="cat-guard" viewBox="0 0 240 260" aria-hidden="true"><g class="cat-pose" transform="${ON_STEPS}">${guardian(DAY)}</g></svg>`;
}
/** Every pose large, for tools/preview/cat.html: on the railing, asleep, on the shrine steps. */
export function catPreviewSVG(atNight) {
  const c = atNight ? NIGHT : DAY;
  const box = (inner) => `<svg viewBox="30 482 64 70" width="300" height="328" style="background:${atNight ? '#2a2438' : '#c9704a'}">${inner}</svg>`;
  return box(railing(c)) + box(asleep(c).replace('class="cat-asleep"', '')) + box(guardian(c));
}
/**
 * The shop's and the parcel's cat (design/Cat.dc.html's 70×84 box), drawn as the railing cat in detail
 * (the user's request, Dec 9, 2026): same calico, raised paw and round coin, without his shadow
 * (the parcel draws its own). `happy` closes his eyes in two smiling arcs.
 */
export function shopCatSVG({ happy = false, size = 70 } = {}) {
  let art = railing(DAY).replace(/<ellipse cx="63" cy="547.4"[^>]*\/>/, '');
  if (happy) art = art.replace(/<g class="eye-[lr]">/g, '<g class="eye" style="display:none">').replace('opacity="0"/></g>', 'opacity="1"/></g>');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="33 482 58 69.6" width="${size}" height="${Math.round(size * 84 / 70)}" aria-hidden="true" style="display: block; overflow: visible">${art}</svg>`;
}
const watched = new Set();
/** Moves the cat inside `el` with the deck's clock until `el` leaves the page. */
export function watch(el) { watched.add(el); syncLoop(); drawCat(el, Date.now() / 1000, false); }

let altarDay = 0;
/** From day 90 he leaves the railing and sits on the shrine's steps (iOS TerraceScenery). */
export function setAltarDay(day) {
  const was = altarDay >= 90;
  altarDay = day;
  if (catLayer && was !== day >= 90) buildCat();
}

function buildCat() {
  const c = night ? NIGHT : DAY, steps = altarDay >= 90;
  const pose = (awake) => `${awake}${asleep(c)}`;
  catLayer.innerHTML = steps ? '' : `<g class="cat-pose" transform="translate(30 0)">${pose(railing(c))}</g>`;
  guardLayer.innerHTML = steps ? `<g transform="${MINI}"><g class="cat-pose" transform="${ON_STEPS}">${pose(guardian(c))}</g></g>` : '';
  if (!steps && (place === 'terrace' || place === 'hongKong')) dressCat(catLayer, night);
  drawCats(Date.now() / 1000);   // at once, so both poses never show together for a frame
}

function drawCat(root, t, asleepNow) {
  const q = (s) => root.querySelector(s);
  const awakeG = q('.cat-awake'), asleepG = q('.cat-asleep');
  if (!awakeG) return;
  awakeG.style.display = asleepNow ? 'none' : '';
  if (asleepG) asleepG.style.display = asleepNow ? '' : 'none';
  const still = reduce.matches;
  if (asleepNow) {
    const rise = still ? 0 : 0.5 + 0.5 * wave(t, 6);
    q('.cat-side').setAttribute('transform', `translate(66 546) scale(${1 + 0.015 * rise} ${1 + 0.05 * rise}) translate(-66 -546)`);
    const into = t % 9.5, twitch = still || into >= 0.5 ? 0 : Math.sin((Math.PI * into) / 0.5);
    q('.cat-near-ear').setAttribute('transform', rot(-14 * twitch, 51, q('.nap') ? 500 : 524));
    return;
  }
  const into = t % 7, beckon = !still && into < 2.8 ? into / 2.8 : null;
  const dip = beckon == null ? 0 : 0.5 - 0.5 * Math.cos(2 * Math.PI * 2 * beckon);
  const arm = q('.cat-arm'), [px, py] = arm.dataset.pivot.split(' ').map(Number);
  arm.setAttribute('transform', rot(18 * dip, px, py));
  const jingle = beckon == null ? 0 : Math.sin(2 * Math.PI * beckon * 7) * Math.sin(Math.PI * beckon);
  q('.cat-bell').setAttribute('transform', rot(16 * jingle, 62, 522));
  const side = random(Math.floor(t / 17) % 9973, 6) < 0.5 ? -1 : 1;
  const turn = still ? 0 : idleMove(t, 17, 1.8, 5) * side;
  const twitch = still ? 0 : idleMove(t, 11, 0.45, 7);
  q('.cat-head').setAttribute('transform', `translate(${(1.6 * turn).toFixed(2)} 0)`);
  q('.cat-ear').setAttribute('transform', rot(-10 * twitch, 51, 500));
  const shut = blink(t), look = 1.1 * turn;
  const shutNow = shut > 0.8;
  for (const [cls, x] of [['.eye-l', 56.2], ['.eye-r', 67.8]]) {
    const e = q(cls);   // the pupil and its highlight together
    e.setAttribute('transform', `translate(${(x + look).toFixed(2)} 508) scale(1 ${(1 - 0.8 * shut).toFixed(2)}) translate(${-x} -508)`);
    e.style.display = shutNow ? 'none' : '';
  }
  const lid = q('.eyes-shut');
  lid.setAttribute('opacity', shutNow ? 1 : 0);
  lid.setAttribute('transform', `translate(${look.toFixed(2)} 0)`);
}

let covered = false, foreground = false;
export function setCovered(value) {
  covered = value;
  syncLoop();
  graphics.resetSample();
}

function drawCats(t) {
  if (!covered) drawCat(altarDay >= 90 ? guardLayer : catLayer, t, night);
  for (const el of watched) {
    if (!el.isConnected) { watched.delete(el); continue; }
    drawCat(el, t, false);
  }
}

// ---------------------------------------------------------------- the loop

function frame(ms) {
  pendingFrame = null;
  syncLoop();
  if (!foreground || (covered && !watched.size)) return;
  if (!covered) graphics.sample(ms);
  const interval = 1000 / graphics.rates[graphics.level];
  if (ms - last < interval - 0.5) return;
  // Carry fractional time across frames so 24 updates fit a 60 Hz display.
  last = ms - last > interval * 2 ? ms : last + interval;
  const t = Date.now() / 1000;
  drawCats(t);
  if (covered) return;
  drawSky(t);
  if (placeTick) placeTick(t);
}

/** Builds the sky and cat layers into the stage (once) and starts the clock. */
export function start(skyEl, catEl, guardEl, isNight) {
  graphics.init();
  sky = skyEl; catLayer = catEl; guardLayer = guardEl; night = isNight;
  buildSky(sky);
  buildCat();
  setActive(!document.hidden);
}

// A suspended WebView may keep an already scheduled callback until the next foreground frame.
export function setActive(active) {
  graphics.resetSample();
  foreground = active;
  syncLoop();
}
function syncLoop() {
  const active = foreground && (!covered || watched.size > 0);
  if (!active && pendingFrame !== null) {
    cancelAnimationFrame(pendingFrame);
    pendingFrame = null;
  } else if (active && pendingFrame === null) {
    pendingFrame = requestAnimationFrame(frame);
  }
}

export function setNight(n) {
  if (n === night || !catLayer) return;
  night = n;
  buildCat();
}

/** The place shown (js/places.js), and what draws its moving parts each frame. */
export function setPlace(id, tick) {
  const changed = place !== id;
  place = id;
  if (changed && catLayer) buildCat();
  placeTick = tick || null;
  const clip = sky && sky.querySelector('.sky-clip');
  if (clip) clip.setAttribute('d', SKY_CLIP[id] || SKY_CLIP.terrace);
}
