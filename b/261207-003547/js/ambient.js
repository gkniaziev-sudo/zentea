// The terrace's slow life, ported from the iOS game (Home/SkyLife.swift, Home/AmbientLayers.swift):
// the design's three clouds drift sideways, each at its own speed, wrapping round behind the arch;
// a flock of 2–4 cranes crosses the sky every 20–60 s, three slow wing beats then a glide; at night
// a star falls every 1–3 minutes. The railing cat is awake by day (blinks every 4–7 s, an ear
// twitch about every 11 s, a small head turn about every 17 s, two slow dips of the paw every 7 s
// with a wobble of the bell) and curled up asleep at night, his side rising and falling.
// Everything is a pure function of the clock, redrawn at 30 fps while the page is visible.
// Reduce Motion: clouds stay put, a flock fades in at the design's cranes, the cat only blinks.

const NS = 'http://www.w3.org/2000/svg';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const random = (i, salt = 0) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };
const wave = (t, period, phase = 0) => Math.sin(2 * Math.PI * (t / period + phase));

let sky = null, catLayer = null, guardLayer = null, night = false, running = false, last = 0;
// Which place is shown: the terrace's clouds and cranes stay on the terrace; Hong Kong keeps the
// night's shooting stars (iOS). `placeTick` draws the place's own moving parts (js/places.js).
let place = 'terrace', placeTick = null;
const SKY_CLIP = {
  terrace: 'M62 604 V296 C62 254 88 234 118 232 C136 210 164 200 195 200 C226 200 254 210 272 232 C302 234 328 254 328 296 V604Z',
  hongKong: 'M34 108 H356 V448 H34Z',
};

// ---------------------------------------------------------------- the sky

const CLOUDS = [[122, 292, 42, 6, 0.6, 1.8], [300, 262, 32, 5, 0.5, 1.2], [180, 246, 24, 4, 0.4, 0.8]];
const CRANE = { slot: 40, jitter: 10, from: 20, to: 370, still: [[122, 262, 1], [146, 252, 0.85], [164, 266, 0.7]], stillTime: 10 };

function cloudsAt(t) {
  return CLOUDS.map(([x, y, rx, ry, op, speed]) => {
    if (!reduce.matches) {
      const left = 58 - rx, span = 332 + rx - left;
      x = left + (((x - left) + speed * t) % span);
    }
    return { x, y, rx, ry, op };
  });
}

/** How high the wing arcs stand (negative is up): three slow beats, then a glide. */
function wing(t) {
  const into = t % 5.5;
  return into < 3 ? -1.5 + 4.5 * Math.sin((2 * Math.PI * into) / 1.2) : -1.5;
}

/** The design's crane, `M0 0 q6 -5 12 0 q6 -5 12 0 M12 0 l5 -5`, with moving wings, as path data. */
function bird(x, y, k, facing, w, tip) {
  const P = (px, py) => `${(x + (px - 12) * k * facing).toFixed(1)} ${(y + py * k).toFixed(1)}`;
  return `M${P(0, tip)} Q${P(6, w)} ${P(12, 0)} Q${P(18, w)} ${P(24, tip)} M${P(12, 0)} L${P(17, -5)}`;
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

function cranesAt(t) {
  let d = '', opacity = 1;
  const n = Math.floor(t / CRANE.slot);
  for (const k of [n - 1, n, n + 1]) {
    const seed = k % 9973;
    const since = t - (k * CRANE.slot + CRANE.jitter * (2 * random(seed, 11) - 1));
    if (since < 0) continue;
    if (reduce.matches) {
      if (since >= CRANE.stillTime) continue;
      opacity = Math.sin((Math.PI * since) / CRANE.stillTime);
      for (const [x, y, s] of CRANE.still) d += bird(x, y, s, 1, -5, 0);
      continue;
    }
    const count = 2 + Math.floor(3 * random(seed, 12));
    const facing = random(seed, 13) < 0.5 ? 1 : -1;
    const height = 226 + 90 * random(seed, 14);
    const speed = 20 + 10 * random(seed, 15);
    for (let i = 0; i < count; i++) {
      const r = (salt) => random(seed * 7 + i, salt);
      const along = speed * (0.9 + 0.2 * r(16)) * since - i * (16 + 16 * r(17));
      if (along < 0 || along > CRANE.to - CRANE.from) continue;
      const x = facing > 0 ? CRANE.from + along : CRANE.to - along;
      const y = height + 26 * (r(18) - 0.5) + 2 * Math.sin(since * 0.5 + 6 * r(19));
      const w = wing(since + 5.5 * r(20));
      d += bird(x, y, 0.6 + 0.4 * r(21), facing, w, 0.6 * w);
    }
  }
  return { d, opacity };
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
      ${CLOUDS.map(() => '<ellipse class="sky-cloud"/>').join('')}
      <path class="sky-cranes" fill="none" stroke="#5E4E6E" stroke-width="1.6" stroke-linecap="round"/>
      <line class="sky-star" stroke="url(#shootG)" stroke-width="1.4" stroke-linecap="round" opacity="0"/>
    </g>`;
}

function drawSky(t) {
  const terrace = place === 'terrace';
  const shows = terrace || (place === 'hongKong' && night);
  sky.style.display = shows ? '' : 'none';
  if (!shows) return;
  const clouds = sky.querySelectorAll('.sky-cloud');
  cloudsAt(t).forEach((c, i) => {
    const e = clouds[i];
    e.setAttribute('cx', c.x.toFixed(1)); e.setAttribute('cy', c.y);
    e.setAttribute('rx', c.rx); e.setAttribute('ry', c.ry);
    e.setAttribute('opacity', terrace ? c.op : 0);
    e.setAttribute('fill', night ? '#6E66A0' : '#FFD2C4');
  });
  const cranes = sky.querySelector('.sky-cranes');
  const c = night || !terrace ? { d: '', opacity: 0 } : cranesAt(t);
  cranes.setAttribute('d', c.d || 'M0 0');
  cranes.setAttribute('opacity', c.d ? c.opacity : 0);
  const star = sky.querySelector('.sky-star');
  const s = night ? shootingStarAt(t) : null;
  if (s) {
    star.setAttribute('x1', s.x1); star.setAttribute('y1', s.y1); star.setAttribute('x2', s.x2); star.setAttribute('y2', s.y2);
    star.setAttribute('opacity', s.opacity.toFixed(2));
  } else star.setAttribute('opacity', 0);
}

// ---------------------------------------------------------------- the railing cat

const DAY = { fur: '#FBF6EE', line: '#8E6B4A', patch: '#EBA640', collar: '#C8452E', gold: '#F2B652', coinLine: '#B8862B' };
const NIGHT = { fur: '#E9E1D4', line: '#6E5038', patch: '#C98A36', collar: '#A8382A', gold: '#D9A04A', coinLine: '#9C7428' };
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

// The head, collar and bell, shared by both awake poses (iOS RailingCat.drawHead).
const head = (c) => `<path d="M50 520 q12 6 24 0" fill="none" stroke="${c.collar}" stroke-width="3" stroke-linecap="round"/>
      <g class="cat-bell"><circle cx="62" cy="524" r="3" fill="${c.gold}"/></g>
      <g class="cat-head">
        <g class="cat-ear"><path d="M50 502 l2 -14 l9 8z" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6" stroke-linejoin="round"/><path d="M53 499 l1 -7 l4 4z" fill="#F0A096"/></g>
        <path d="M74 502 l-2 -14 l-9 8z" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6" stroke-linejoin="round"/><path d="M71 499 l-1 -7 l-4 4z" fill="#F0A096"/>
        <circle cx="62" cy="508" r="14" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6"/>
        <ellipse cx="68" cy="499" rx="6" ry="4" fill="${c.patch}"/>
        <g class="cat-eyes"><ellipse class="eye-l" cx="56.2" cy="508" rx="1.9" ry="2.4" fill="${INK}"/><ellipse class="eye-r" cx="67.8" cy="508" rx="1.9" ry="2.4" fill="${INK}"/>
          <path class="eyes-shut" d="M53.8 508 q2.4 1.6 4.8 0 M65.4 508 q2.4 1.6 4.8 0" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" opacity="0"/></g>
        <path d="M60 513 q2 2 4 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      </g>`;

// On the railing: round body, the raised paw, the coin in front.
const railing = (c) => `<g class="cat-awake">
      <ellipse cx="62" cy="532" rx="16" ry="15" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6"/>
      <g class="cat-arm" data-pivot="74 522"><path d="M74 522 q8 -8 6 -22" fill="none" stroke="${c.line}" stroke-width="9" stroke-linecap="round"/><path d="M74 522 q8 -8 6 -22" fill="none" stroke="${c.fur}" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="497" r="5" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6"/></g>
      ${head(c)}
      <ellipse cx="55" cy="538" rx="8" ry="5" fill="${c.gold}" stroke="${c.coinLine}" stroke-width="1.2"/>
    </g>`;

// From day 90, on the shrine's steps (iOS drawGuardian): sitting upright, tail around his side,
// front paws together with the lucky coin between them, one paw raised.
const guardian = (c) => `<g class="cat-awake">
      <path d="M74 544 q17 1 15 -14 q-1 -6 -7 -4" fill="none" stroke="${c.line}" stroke-width="7" stroke-linecap="round"/>
      <path d="M74 544 q17 1 15 -14 q-1 -6 -7 -4" fill="none" stroke="${c.fur}" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M62 518 C75 518 81 532 79 543 Q77 548 62 548 Q47 548 45 543 C43 532 49 518 62 518Z" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6" stroke-linejoin="round"/>
      <ellipse cx="72" cy="534" rx="5" ry="7" fill="${c.patch}" opacity="0.9"/>
      <g class="cat-arm" data-pivot="74 524"><path d="M74 524 q8 -7 6 -20" fill="none" stroke="${c.line}" stroke-width="8.4" stroke-linecap="round"/><path d="M74 524 q8 -7 6 -20" fill="none" stroke="${c.fur}" stroke-width="5.6" stroke-linecap="round"/><circle cx="80" cy="502" r="4.8" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6"/></g>
      ${head(c)}
      <ellipse cx="54" cy="545.25" rx="5.5" ry="3.25" fill="${c.fur}" stroke="${c.line}" stroke-width="1.4"/>
      <ellipse cx="66" cy="545.25" rx="5.5" ry="3.25" fill="${c.fur}" stroke="${c.line}" stroke-width="1.4"/>
      <ellipse cx="60" cy="538" rx="6.5" ry="4" fill="${c.gold}" stroke="${c.coinLine}" stroke-width="1.1"/>
    </g>`;

// Curled up, nose tucked into his tail: on the railing, or on the shrine steps.
const asleep = (c) => `<g class="cat-asleep">
      <g class="cat-side"><ellipse cx="66" cy="533.5" rx="24" ry="12.5" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6"/><ellipse cx="72" cy="528" rx="9" ry="5.5" fill="${c.patch}"/></g>
      <path d="M88 538 q4 9 -10 9 q-16 1 -30 -2" fill="none" stroke="${c.line}" stroke-width="7" stroke-linecap="round"/>
      <path d="M88 538 q4 9 -10 9 q-16 1 -30 -2" fill="none" stroke="${c.fur}" stroke-width="4.4" stroke-linecap="round"/>
      <path d="M36 528 l1 -11 l7 6z" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6" stroke-linejoin="round"/>
      <g class="cat-near-ear"><path d="M47 524 l5 -9 l4 9z" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6" stroke-linejoin="round"/></g>
      <circle cx="46" cy="534" r="11" fill="${c.fur}" stroke="${c.line}" stroke-width="1.6"/>
      <path d="M39 534 q2.6 2.4 5 0 M47 533 q2.6 2.4 5 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>
      <path d="M44.5 538 q1.5 1.4 3 0" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>
      <path d="M37 541 q9 4 18 0" fill="none" stroke="${c.collar}" stroke-width="2.2" stroke-linecap="round"/>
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
const watched = new Set();
/** Moves the cat inside `el` with the deck's clock until `el` leaves the page. */
export function watch(el) { watched.add(el); drawCat(el, Date.now() / 1000, false); }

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
    q('.cat-near-ear').setAttribute('transform', rot(-14 * twitch, 51, 524));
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
    const e = q(cls);
    e.setAttribute('cx', (x + look).toFixed(2));
    e.setAttribute('ry', (2.4 * (1 - 0.8 * shut)).toFixed(2));
    e.style.display = shutNow ? 'none' : '';
  }
  const lid = q('.eyes-shut');
  lid.setAttribute('opacity', shutNow ? 1 : 0);
  lid.setAttribute('transform', `translate(${look.toFixed(2)} 0)`);
}

function drawCats(t) {
  drawCat(altarDay >= 90 ? guardLayer : catLayer, t, night);
  for (const el of watched) {
    if (!el.isConnected) { watched.delete(el); continue; }
    drawCat(el, t, false);
  }
}

// ---------------------------------------------------------------- the loop

function frame(ms) {
  if (!running) return;
  requestAnimationFrame(frame);
  if (ms - last < 33) return;   // 30 fps, as the iOS ambient layers
  last = ms;
  const t = Date.now() / 1000;
  drawSky(t);
  drawCats(t);
  if (placeTick) placeTick(t);
}

/** Builds the sky and cat layers into the stage (once) and starts the clock. */
export function start(skyEl, catEl, guardEl, isNight) {
  sky = skyEl; catLayer = catEl; guardLayer = guardEl; night = isNight;
  buildSky(sky);
  buildCat();
  running = true;
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });
}

export function setNight(n) {
  if (n === night || !catLayer) return;
  night = n;
  buildCat();
}

/** The place shown (js/places.js), and what draws its moving parts each frame. */
export function setPlace(id, tick) {
  place = id;
  placeTick = tick || null;
  const clip = sky && sky.querySelector('.sky-clip');
  if (clip) clip.setAttribute('d', SKY_CLIP[id] || SKY_CLIP.terrace);
}
