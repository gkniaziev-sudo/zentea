import { level as graphicsLevel } from './graphics.js';
import { harbour } from './harbour.js';
import { lanterns as templeLamps, pavilion, vine } from './pavilion.js';
import { VINE_DAY, VINE_NIGHT } from './art/designs.js';
// Places, as in the iOS game (Places/HongKongScene.swift, TeaHouseScene.swift, BangkokScene.swift):
// the Temple terrace, Hong Kong after 7 days with the tea of the day, the Tea house after 14,
// Bangkok after 21. The scene behind Bun changes; Bun, his cushion, the altar, the plant, the tea
// table and the cat come along. Once open a place stays open. Going somewhere is a 1.2 s crossfade,
// then a short line from Bun.
// The art is generated into js/art/places/<place>-<day|night>.js by tools/gen_places.py and loaded
// only when shown. What moves is a pure function of the clock, drawn from js/ambient.js's frame.
import { nightSky, fireflies } from './night.js';
import { terraceSky, ridge, cloudMotion, cityArt, garden, lampLight } from './scenery.js';
import { sceneLight } from './light.js';
import { valleyFront } from './valley.js';
import { woodFront } from './wood.js';
import { wallsFront } from './walls.js';
import * as A from './art/art.js';
import * as G from './core/game.js';
import { TEAS, VESSELS, CUPS, BY_ID } from './core/catalog.js';
import { TERRACE_DAY_BACK, TERRACE_DAY_FRONT, TERRACE_NIGHT_BACK, TERRACE_NIGHT_FRONT } from './art/designs.js';

export const PLACES = [
  { id: 'terrace', name: 'Temple terrace', note: "Mountains and a valley. Bun's home.", days: 0, line: 'Home. My cushion remembers me.' },
  { id: 'hongKong', name: 'Hong Kong', note: 'The harbour from Victoria Peak.', days: 7, line: 'So many lights! Can I count them?', module: 'hongkong' },
  { id: 'teaHouse', name: 'Tea house', note: 'Your tea on the shelves, rain at the window.', days: 14, line: 'All our tea is here. And rain.', module: 'teahouse' },
  { id: 'bangkok', name: 'Bangkok', note: 'A roof garden over the city lights.', days: 21, line: 'So high! The city blinks, we sip tea.', module: 'bangkok' },
];
export const PLACE = Object.fromEntries(PLACES.map((p) => [p.id, p]));

// The terrace's front art with the valley redrawn (js/valley.js) wood on the deck, railing and beams (js/wood.js) and the arch's carved band (js/walls.js), made once.
const fronts = {};
export function terraceBack(night) {
  const sky = terraceSky(night ? TERRACE_NIGHT_BACK : TERRACE_DAY_BACK, night);
  return night ? sky.replace('</svg>', nightSky + '</svg>') : sky;
}
export function terraceFront(night) {
  const key = night ? 'n' : 'd';
  if (!fronts[key]) {
    const art = ridge(night ? TERRACE_NIGHT_FRONT : TERRACE_DAY_FRONT, night);
    const front = wallsFront(woodFront(valleyFront(art, night), night), night);
    fronts[key] = front.replace(/<\/svg>$/, (night ? fireflies : '') + pavilion(night) + '</svg>');
  }
  return fronts[key];
}
export const isOpen = (s, id) => s.days.length >= (PLACE[id] || PLACES[0]).days;

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const wave = (t, period, phase = 0) => Math.sin(2 * Math.PI * (t / period + phase));
const random = (i, salt = 0) => { const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };
const NS = 'http://www.w3.org/2000/svg';

let shown = null;     // { id, night, art, slots: {name: element} }
let mounting = 0;

// Retain the last two processed SVGs, including concurrent preload requests.
const recent = new Map();
export function load(id, night) {
  const key = id + '/' + !!night;
  const value = recent.get(key) || prepare(id, night).catch(error => {
    if (recent.get(key) === value) recent.delete(key);
    throw error;
  });
  recent.delete(key);
  recent.set(key, value);
  if (recent.size > 2) recent.delete(recent.keys().next().value);
  return value;
}
async function prepare(id, night) {
  const p = PLACE[id];
  const art = await import(`./art/places/${p.module}-${night ? 'night' : 'day'}.js`);
  const city = cityArt(art, id, night);
  return id === 'hongKong' ? harbour(city,night) : city;
}

/** Starts loading a place's art early (the places sheet calls it for open places). */
export function preload(id, night) { if (PLACE[id] && PLACE[id].module) load(id, night).catch(() => {}); }

const svgLayer = (inner, cls = '') => `<div class="layer${cls ? ` ${cls}` : ''}">${inner}</div>`;
const slotSVG = (name, inner = '') => `<svg class="layer place-slot" data-slot="${name}" viewBox="0 0 390 844" aria-hidden="true">${inner}</svg>`;

/**
 * Puts a place's scene into the stage: #placeBack (the sky, behind #skyLife's shooting stars),
 * #placeFront (the rest) and #placeLanterns. `state` fills the tea house's shelves.
 */
/**
 * Two lamps' light on the floor (the user's request, Dec 2026): a soft warm pool under each, wide enough that
 * they meet and cross behind Bun, as the Moon terrace's palace lanterns do in iOS. Faint by day, warmer at
 * night when the lamps are lit; it breathes with their flicker. Clipped to the floor, below the railing or
 * cabinet. Bangkok has no hanging lamps: its pools come from the two brass lamps on the flower bed.
 */
const FLOOR = {
  terrace: { xs: [108, 282], top: 598, cy: 650 },
  hongKong: { xs: [92, 298], top: 590, cy: 648 },   // its lanterns hang further out
  teaHouse: { xs: [108, 282], top: 598, cy: 650 },
  bangkok: { xs: [96, 294], top: 552, cy: 622, k: 1.25 },   // a dark deck: a little more, so it reads as much as the others
};
function floorGlow(id, times) {
  const { xs, top, cy, k = 1 } = FLOOR[id];
  const pool = (gid, a) => `<radialGradient id="${gid}"><stop offset="0" stop-color="#FFC56E" stop-opacity="${(a * k).toFixed(2)}"/><stop offset="0.45" stop-color="#FFB45A" stop-opacity="${(a * k * 0.55).toFixed(2)}"/><stop offset="1" stop-color="#FFB45A" stop-opacity="0"/></radialGradient>`;
  const draw = (gid) => `<g clip-path="url(#floorGlowClip-${id})">${xs.map((x) => `<ellipse cx="${x}" cy="${cy}" rx="138" ry="58" fill="url(#${gid})"/>`).join('')}</g>`;
  const defs = times.map((t) => pool(`floorGlow-${id}-${t}`, t === 'day' ? 0.22 : 0.4)).join('');
  const body = times.length > 1 ? times.map((t) => `<g class="scene ${t}">${draw(`floorGlow-${id}-${t}`)}</g>`).join('') : draw(`floorGlow-${id}-${times[0]}`);
  return `<svg class="layer floor-glow" viewBox="0 0 390 844" aria-hidden="true"><defs>${defs}<clipPath id="floorGlowClip-${id}"><rect x="0" y="${top}" width="390" height="${844 - top}"/></clipPath></defs>${body}</svg>`;
}

export async function mount(stage, id, night, state) {
  if (!PLACE[id]) id = 'terrace';
  const ticket = ++mounting;
  const back = stage.querySelector('#placeBack'), front = stage.querySelector('#placeFront'), lanterns = stage.querySelector('#placeLanterns');
  let art = null;
  // At launch there's nothing to fade from: the vines and lanterns settle at once.
  if (!shown) for (const p of PLACES) stage.classList.toggle(`place-${p.id}`, p.id === id);
  if (id !== 'terrace') {
    try { art = await load(id, night); } catch (e) { console.warn('place art', e); id = 'terrace'; }
  }
  if (ticket !== mounting) return false;
  for (const p of PLACES) stage.classList.toggle(`place-${p.id}`, p.id === id);
  if (shown?.id !== id) {
    for (const el of stage.querySelectorAll('.prop.vine')) {
      const right = el.classList.contains('right');
      el.querySelector('.day').innerHTML = id === 'terrace' || id === 'hongKong' ? vine(false,right) : VINE_DAY;
      el.querySelector('.night').innerHTML = id === 'terrace' || id === 'hongKong' ? vine(true,right) : VINE_NIGHT;
    }
  }
  if (id === 'terrace') {
    // Both times of day stay in the page, as before places: CSS shows the one in use.
    back.innerHTML = `<div class="layer scene day">${terraceBack(false)}</div><div class="layer scene night">${terraceBack(true)}</div>`;
    front.innerHTML = `<div class="layer scene day">${terraceFront(false)}</div><div class="layer scene night">${terraceFront(true)}</div>`;
    lanterns.innerHTML = `${floorGlow('terrace', ['day', 'night'])}<div class="layer scene day lanterns">${templeLamps(false)}</div><div class="layer scene night lanterns">${templeLamps(true)}</div>`;
  } else {
    back.innerHTML = art.BACK ? svgLayer(art.BACK) : '';
    front.innerHTML = art.FRONT.map((l) => (typeof l === 'string' ? svgLayer(l) : l.svg ? svgLayer(l.svg, `place-slot" data-slot="${l.slot}`) : slotSVG(l.slot))).join('');
    lanterns.innerHTML = floorGlow(id, [night ? 'night' : 'day']) + (id === 'hongKong' ? `<div class="layer lanterns">${templeLamps(night)}</div>` : '');
    if (id === 'hongKong') shiftLanterns(lanterns);
  }
  const light = sceneLight(id);
  const lu = stage.querySelector('#lightUnder'), lo = stage.querySelector('#lightOver');
  if (lu) lu.innerHTML = light.under;
  if (lo) lo.innerHTML = light.over;
  const slots = {};
  for (const el of front.querySelectorAll('.place-slot')) slots[el.dataset.slot] = el;
  shown = { id, night, art, slots, drift: cloudMotion(back), data: art ? art.DATA : null };
  build(state);
  return true;
}

export const current = () => (shown ? shown.id : 'terrace');
export const shownNight = () => (shown ? shown.night : null);

/** Hong Kong's two lanterns hang further out, at the pavilion's corners (iOS lanternSpots). */
function shiftLanterns(el) {
  const shifts = [[-34, -8], [34, -8]];
  el.querySelectorAll('.sway-lantern').forEach((g, i) => {
    const wrap = document.createElementNS(NS, 'g');
    wrap.setAttribute('transform', `translate(${shifts[i % 2][0]} ${shifts[i % 2][1]})`);
    g.parentNode.insertBefore(wrap, g);
    wrap.appendChild(g);
  });
}

// ---------------------------------------------------------------- building the moving parts

function build(state) {
  const { id, slots, data, night } = shown;
  if (id === 'hongKong') {
    slots.boats.innerHTML = `<g class="hk-junk">${data.junk}</g><g class="hk-ferry">${data.ferry}</g>`;
    slots.wheel.innerHTML = `<path d="M300 536L318 498L336 536Z" fill="none" stroke="#92b9e8" stroke-width="2"/>
      <g transform="translate(318 498) scale(.96) translate(-330 -498)">
        <g class="hk-wheel">${data.wheel}<path d="M330 498H356" stroke="#ffb365" stroke-width="1.7"/></g>
        <path class="hk-cabins" fill="#ecf8ff" stroke="#3165ac" stroke-width=".6"/>
        <rect class="hk-gold" x="-3" y="-2.5" width="6" height="5" rx="1" fill="#ffb04e" stroke="#fff1b1"/>
        ${data.hub}</g>`;
  } else if (id === 'teaHouse') {
    drawRoom();
    drawShelves(state);
  } else if (id === 'bangkok') {
    slots.traffic.innerHTML = `<g class="bk-barges"></g><g class="bk-boat"></g><path class="bk-tail" fill="#FF5A4A" opacity="0.85"/><path class="bk-head" fill="#FFF2D0" opacity="0.85"/>`;
    slots.train.innerHTML = [0, 1, 2].map(() => `<g class="bk-car" opacity="0"><rect x="-7" y="-2.6" width="14" height="5" rx="1.4" fill="#E2E4EC"/><rect x="-7" y="0.6" width="14" height="0.9" fill="#7CBF3A"/><rect x="-5.5" y="-1.8" width="11" height="1.4" fill="#FFF0C8" opacity="0.9"/></g>`).join('');
    slots.masts.innerHTML = data.beacons.map(([bx, by]) => `<circle class="bk-beacon-glow" cx="${bx}" cy="${by}" r="4.5" fill="#FF4A4A"/><circle class="bk-beacon" cx="${bx}" cy="${by}" r="1.6" fill="#FF5A5A"/>`).join('');
    slots.traffic.querySelector('.bk-barges').innerHTML = barges(night);
    slots.traffic.querySelector('.bk-boat').innerHTML = night ? cruise() : expressBoat();
  }
  tick(Date.now() / 1000, true);
}

// ---------------------------------------------------------------- the tea house's room

/** The room as dressed (iOS TeaHouseStyle): an id per piece, the starters by default. */
export const TH_START = { thWall: 'plaster', thFloor: 'wood', thShelves: 'walnut', thFrame: 'plain', thTopper: 'none', thWindow: 'rain', thLamps: 'paper', thPlants: 'none' };
let room = { ...TH_START };

/** Dresses the tea house in `style` (the player's own, or what's being tried); redraws only if it changed. */
export function setTeaHouseStyle(style) {
  const next = { ...TH_START, ...style };
  if (Object.keys(next).every((k) => next[k] === room[k])) return;
  room = next;
  if (shown && shown.id === 'teaHouse') { drawRoom(); tick(Date.now() / 1000, true); }
}

function drawRoom() {
  const { slots, data, night } = shown;
  const st = data.styles, r = room;
  const [x, y, w, h] = data.window;
  const clip = `<defs><clipPath id="thWin"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>`;
  slots.thWall.innerHTML = clip + (st.walls[r.thWall] || '') + `<g clip-path="url(#thWin)">${garden(st.gardens[r.thWindow] || '', r.thWindow, night)}</g>`;
  slots.thFrame.innerHTML = (st.frames[`${r.thFrame}.${r.thShelves}`] || '') + (st.toppers[r.thTopper] || '') + (st.ceilings[r.thShelves] || '') + (st.shelves[r.thShelves] || '');
  slots.thLower.innerHTML = data.keepsakes + data.glow + (st.floors[r.thFloor] || '') + (st.cabinets[r.thShelves] || '') + (st.plants[r.thPlants] || '');
  // The two lamps sway on their cords like the Moon terrace's lanterns (iOS PalaceLantern).
  data.lampTies.forEach(([tx, ty], i) => {
    slots[`lamp${i}`].innerHTML = `<g class="sway-lantern" style="transform-origin:${tx}px ${ty}px;animation-duration:${(5.8 + 1.4 * i).toFixed(1)}s;animation-delay:-${(2.3 * i).toFixed(1)}s">${st[`lamps${i}`][r.thLamps] || ''}${lampLight(i, night)}</g>`;
  });
  // What falls past the window: rain, snow or petals (iOS FallingPastWindow), clipped to the glass.
  const kind = r.thWindow;
  const fall = kind === 'snow' ? `<g class="th-snow">${Array.from({ length: 40 }, (_, i) => `<circle r="${(0.9 + 1.1 * random(i, 2)).toFixed(2)}" fill="#FFFFFF" opacity="0.85"/>`).join('')}</g>`
    : kind === 'sakura' ? `<g class="th-petals">${Array.from({ length: 18 }, () => `<ellipse rx="2.4" ry="1.4" fill="${night ? '#F4C8DA' : '#F6C4D2'}"/>`).join('')}</g>`
      : `<path class="th-rain" fill="none" stroke="${night ? '#CFE0F4' : '#FFFFFF'}" stroke-width="0.9" stroke-linecap="round" opacity="${night ? 0.3 : 0.38}"/>`;
  slots.rain.innerHTML = `<defs><clipPath id="thRainClip"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs><g clip-path="url(#thRainClip)">${fall}</g>`;
}

let dayRoom = null;
/** The day set of the tea house's art, for the decor cards' swatches (loaded on first use). */
export async function teaHouseArt() {
  if (!dayRoom) dayRoom = (await load('teaHouse', false)).DATA;
  return dayRoom;
}

/** A piece of the room cut out for a decor card (iOS TeaHouseSwatch), from the day set. */
export function swatchSVG(D, kind, id, width) {
  const st = D.styles;
  const [crop, parts] = {
    thWall: [[100, 430, 190, 95], [st.walls[id]]],
    thFloor: [[100, 640, 190, 95], [st.floors[id]]],
    thShelves: [[0, 330, 190, 95], [st.walls.plaster, st.ceilings[id], st.shelves[id]]],
    thFrame: [[95, 170, 200, 100], [st.walls.plaster, st.gardens.rain, st.frames[`${id}.walnut`]]],
    thTopper: [[100, 128, 190, 95], [st.walls.plaster, st.gardens.rain, st.frames['plain.walnut'], st.toppers[id]]],
    thWindow: [[122, 300, 146, 73], [st.gardens[id]]],
    thLamps: [[44, 104, 120, 60], [st.walls.plaster, st.lamps0[id]]],
    thPlants: [[0, 96, 200, 100], [st.walls.plaster, st.ceilings.walnut, st.plants[id]]],
  }[kind];
  const [cx, cy, cw, ch] = crop;
  return `<svg viewBox="${cx} ${cy} ${cw} ${ch}" width="${width}" height="${Math.round(width * ch / cw)}" aria-hidden="true" style="display:block;border-radius:6px">${parts.filter(Boolean).join('')}</svg>`;
}

// The tea house's shelves hold the whole collection, each piece in its own place: the 19 teas,
// then the 10 brewing vessels, the 12 cups on two low boards. What isn't collected yet is a dark
// shape; what's on the tea table leaves a small mat where it stands (TeaHouseShelves).
const matrix = (r, g, b, a = 1) => `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 ${a} 0`;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);

export function drawShelves(state) {
  if (!shown || shown.id !== 'teaHouse' || !state) return;
  const { slots, data, night } = shown;
  const nk = night ? [0.74, 0.72, 0.78] : [1, 1, 1];
  const dark = hex(night ? '#1A100A' : '#2E1E14');
  const defs = `<defs><filter id="thLit" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${matrix(...nk)}"/></filter>
    <filter id="thMissing" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${matrix(dark[0] * nk[0], dark[1] * nk[1], dark[2] * nk[2], 0.9)}"/></filter></defs>`;
  const inUse = new Set(state.slots.filter(Boolean));
  const onTable = new Set(state.table.filter(Boolean));
  const mat = ([x, y]) => `<ellipse cx="${x}" cy="${y - 1}" rx="9" ry="1.8" fill="#2A1A10" opacity="0.45"/>`;
  const put = (owned, here, art, spot) => {
    if (owned && !here) return mat(spot);
    const f = owned ? (night ? ' filter="url(#thLit)"' : '') : ' filter="url(#thMissing)"';
    return `<g${f}>${art}</g>`;
  };
  let g = '';
  TEAS.forEach((tea, i) => {
    const [x, y] = data.shelfSpots[i], k = 0.6;
    const owned = state.teas.includes(tea.id);
    const aged = owned && state.unpacked[tea.id] && G.restLeftHours(state, tea.id, Date.now()) <= 0 ? Math.min(1, (Date.now() - state.unpacked[tea.id]) / (56 * 86400e3)) : 0;
    const art = A.place(A.jarSVG(tea, { size: 40, aged }), x - 20 * k, y - A.JAR_BOTTOM[tea.jar.shape] * k, 40 * k, 50 * k);
    g += put(owned, !inUse.has(tea.id), art, [x, y]);
  });
  VESSELS.forEach((v, i) => {
    const [x, y] = data.shelfSpots[TEAS.length + i];
    const owned = state.teaware.includes(v.id);
    const p = G.patina(G.upgradeLevel(state, 'vessel', v.id));
    let art;
    if (v.art.teapot) { const k = 0.36; art = A.place(A.vesselSVG(v, p, 80), x - 40 * k, y - 54 * k, 80 * k, 64 * k); }
    else { const k = 0.42; art = A.place(A.vesselSVG(v, p, 60), x - 30 * k, y - 53.4 * k, 60 * k, 60 * k); }
    g += put(owned, v.id !== state.vessel, art, [x, y]);
  });
  CUPS.forEach((cup, i) => {
    const [x, y] = data.cupSpots[i], k = 18 / 34;
    const owned = state.cups.includes(cup.id);
    const art = `<g transform="translate(${x - 30 * k} ${y - 48 * k}) scale(${k})">${A.cupShapes(BY_ID.cup[cup.id], { empty: true, ms: owned ? G.cupMilestones(state, cup.id) : 0 })}</g>`;
    g += put(owned, !onTable.has(cup.id), art, [x, y]);
  });
  slots.shelves.innerHTML = defs + g;
}

// ---------------------------------------------------------------- Bangkok's boats (BangkokTraffic)

function barges(night) {
  let s = '';
  for (let i = 0; i < 3; i++) {
    const x = -30 + i * 13;
    s += `<rect x="${x}" y="-2" width="11" height="3.2" rx="1.4" fill="#4A2E1E"/><ellipse cx="${x + 5.5}" cy="-2.1" rx="3.5" ry="1.5" fill="#6E4A30"/>`;
  }
  s += '<rect x="10" y="-3" width="8" height="3.6" rx="1" fill="#E8E2D6"/><rect x="12" y="-5.2" width="3" height="2.4" fill="#C8452E"/>';
  if (night) s += '<circle cx="17" cy="-3" r="0.9" fill="#FFE6A0"/>';
  return s;
}
const expressBoat = () => '<rect x="-11" y="-2" width="22" height="3.6" rx="1.2" fill="#F4F0E8"/><rect x="-8" y="-5" width="14" height="3.2" fill="#E8E4DA"/><path d="M9 -6 v-5 l4 1.6 l-4 1.6z" fill="#F2902A"/>';
function cruise() {
  let s = '<rect x="-16" y="-2" width="32" height="4" rx="1.4" fill="#E8E4EC"/><rect x="-12" y="-5.4" width="24" height="3.4" fill="#D8D2E0"/>';
  for (let i = 0; i < 7; i++) s += `<circle cx="${-12 + i * 4}" cy="-3.8" r="0.8" fill="#FFD27A"/>`;
  return s + '<rect x="-14" y="3" width="28" height="1" fill="#FFD27A" opacity="0.35"/>';
}

function bezier(p, t) {
  const u = 1 - t;
  const x = u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0];
  const y = u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1];
  const dx = 3 * u * u * (p[1][0] - p[0][0]) + 6 * u * t * (p[2][0] - p[1][0]) + 3 * t * t * (p[3][0] - p[2][0]);
  const dy = 3 * u * u * (p[1][1] - p[0][1]) + 6 * u * t * (p[2][1] - p[1][1]) + 3 * t * t * (p[3][1] - p[2][1]);
  return { x, y, a: Math.atan2(dy, dx) };
}
const mod1 = (v) => ((v % 1) + 1) % 1;
const f1 = (v) => v.toFixed(1), f2 = (v) => v.toFixed(2);

// ---------------------------------------------------------------- the clock

/** Draws what moves for the time `t` (seconds). Called at 30 fps by js/ambient.js. */
export function tick(t, force = false) {
  if (!shown) return;
  const still = reduce.matches;
  if (force || still !== shown.still || (!still && t - shown.cloudTime >= .09) || t < shown.cloudTime) {
    shown.drift(t, still);
    shown.cloudTime = t;
    shown.still = still;
  }
  if (!shown.art) return;
  const { id, slots, data } = shown;
  const density = graphicsLevel === 'eco' ? .4 : graphicsLevel === 'standard' ? .7 : 1;
  if (id === 'hongKong') {
    // HarbourBoats: the junk and the Star Ferry cross the harbour in opposite directions.
    const boat = (el, home, speed, seed) => {
      let [x, y] = home;
      if (!still) {
        const along = (((home[0] - 12) + speed * t) % 366 + 366) % 366;
        x = 12 + along;
        y += 0.6 * wave(t, 4.6, seed);
      }
      el.setAttribute('transform', `translate(${f1(x)} ${f2(y)})`);
    };
    boat(slots.boats.querySelector('.hk-junk'), [151, 515], 3.2, 0.1);
    boat(slots.boats.querySelector('.hk-ferry'), [201, 490], -4.6, 0.6);
    // The observation wheel turns once in one minute with its cabins upright.
    const turn = still ? 0 : (t / 60 % 1) * 360;
    slots.wheel.querySelector('.hk-wheel').setAttribute('transform', `rotate(${f2(turn)} 330 498)`);
    let d = '';
    for (let n = 0; n < 16; n++) {
      const a = (turn + n * 22.5) * Math.PI / 180;
      const x = 330 + 28 * Math.cos(a), y = 498 + 28 * Math.sin(a);
      if (!n) slots.wheel.querySelector('.hk-gold').setAttribute('transform', `translate(${f2(x)} ${f2(y)})`);
      else d += `M${f2(x - 2.3)} ${f2(y - 2)}h4.6v4h-4.6z`;
    }
    slots.wheel.querySelector('.hk-cabins').setAttribute('d', d);
  } else if (id === 'teaHouse') {
    // FallingPastWindow: rain streaks slanting, or snow drifting, or petals turning, clipped to the glass.
    const [wx, wy, ww, wh] = data.window;
    if (room.thWindow === 'snow') {
      slots.rain.querySelectorAll('.th-snow circle').forEach((c, i) => {
        if (i >= Math.round(40 * density)) {
          if (c.style.display !== 'none') c.style.display = 'none';
          return;
        }
        if (c.style.display) c.style.display = '';
        const fall = still ? random(i, 3) : mod1(t * (10 + 10 * random(i, 1)) / wh + random(i, 3));
        const x = wx + random(i, 4) * ww + (still ? 0 : 6 * wave(t, 5 + 4 * random(i, 5), random(i, 6)));
        c.setAttribute('cx', f1(x)); c.setAttribute('cy', f1(wy + fall * wh));
      });
      return;
    }
    if (room.thWindow === 'sakura') {
      slots.rain.querySelectorAll('.th-petals ellipse').forEach((e, i) => {
        if (i >= Math.round(18 * density)) {
          if (e.style.display !== 'none') e.style.display = 'none';
          return;
        }
        if (e.style.display) e.style.display = '';
        const fall = still ? random(i, 3) : mod1(t * (8 + 8 * random(i, 1)) / wh + random(i, 3));
        const x = wx + random(i, 4) * ww + (still ? 0 : 10 * wave(t, 6 + 4 * random(i, 5), random(i, 6)));
        const y = wy + fall * wh, turn = still ? random(i, 7) * 180 : t * (40 + 40 * random(i, 7));
        e.setAttribute('cx', f1(x)); e.setAttribute('cy', f1(y)); e.setAttribute('transform', `rotate(${f1(turn % 360)} ${f1(x)} ${f1(y)})`);
      });
      return;
    }
    let d = '';
    const drops = Math.round(46 * density);
    for (let i = 0; i < drops; i++) {
      const speed = 150 + 90 * random(i, 1), len = 10 + 9 * random(i, 2);
      const fall = still ? random(i, 3) : mod1(t * speed / (wh + 40) + random(i, 3));
      const y = wy - 20 + fall * (wh + 40);
      const x = wx + random(i, 4) * (ww + 30) - 0.18 * (y - wy);
      d += `M${f1(x)} ${f1(y)}l${f2(-0.2 * len)} ${f1(len)}`;
    }
    const rain = slots.rain.querySelector('.th-rain');
    rain.setAttribute('d', d);
    if (still) rain.setAttribute('opacity', f2(0.25 + 0.15 * wave(t, 6)));
  } else if (id === 'bangkok') {
    const tr = slots.traffic;
    const boat = (el, s) => {
      s = Math.max(0, Math.min(1, s));
      const p = bezier(data.river, s), k = 1 - 0.65 * s;
      el.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y)}) scale(${f2(k)})`);
    };
    boat(tr.querySelector('.bk-barges'), 0.04 + (still ? 0.3 : (t / 240) % 1) * 0.8);
    boat(tr.querySelector('.bk-boat'), 0.86 - (still ? 0.6 : (t / 150 + 0.4) % 1) * 0.8);
    // Tail lights one way, headlights the other, along the expressway.
    const flow = still ? 0 : t;
    let tail = '', head = '';
    for (let i = 0; i < 14; i++) {
      const a = mod1(i / 14 + flow / 40), b = mod1(i / 14 + 0.035 - flow / 46);
      const pa = bezier(data.expressway, a), pb = bezier(data.expressway, b);
      tail += `M${f1(pa.x - 0.8)} ${f1(pa.y - 0.7)}a0.8 0.8 0 1 0 1.6 0a0.8 0.8 0 1 0 -1.6 0`;
      head += `M${f1(pb.x - 0.8)} ${f1(pb.y + 0.3)}a0.8 0.8 0 1 0 1.6 0a0.8 0.8 0 1 0 -1.6 0`;
    }
    tr.querySelector('.bk-tail').setAttribute('d', tail);
    tr.querySelector('.bk-head').setAttribute('d', head);
    // The BTS: every 50 s a train runs the curving viaduct, 25 s across, either way in turn.
    const cars = slots.train.querySelectorAll('.bk-car');
    let u = 0.3, leftward = false, on = true;
    if (!still) {
      const k = Math.floor(t / 50);
      const start = k * 50 + ((k * 7919) % 20 + 20) % 20;
      const v = (t - start) / 25;
      on = v >= 0 && v <= 1;
      leftward = k % 2 === 1;
      u = v;
    }
    const lead = leftward ? 2.15 - u * 2.3 : -0.15 + u * 2.3;
    cars.forEach((car, n) => {
      const s = lead + n * (leftward ? 0.06 : -0.06);
      if (!on || s < 0 || s > 2) { car.setAttribute('opacity', 0); return; }
      const p = s <= 1 ? bezier(data.bts, s) : bezier(data.bts2, s - 1);
      car.setAttribute('opacity', 1);
      car.setAttribute('transform', `translate(${f1(p.x)} ${f1(p.y - 2.6)}) rotate(${f1(p.a * 180 / Math.PI)})`);
    });
    // The masts' red lights pulse slowly.
    const glows = slots.masts.querySelectorAll('.bk-beacon-glow'), lights = slots.masts.querySelectorAll('.bk-beacon');
    data.beacons.forEach((_, i) => {
      const lit = 0.55 + 0.45 * Math.sin(t * 2 * Math.PI / 3.2 + i * 1.7);
      glows[i].setAttribute('opacity', f2(0.2 * lit));
      lights[i].setAttribute('opacity', f2(lit));
    });
    // The garland sways a point or so.
    if (!still || force) {
      const dy = still ? 0 : 1.2 * Math.sin(t * 2 * Math.PI / 7.4) + 0.4 * Math.sin(t * 2 * Math.PI / 3.1);
      const dx = still ? 0 : 0.5 * Math.sin(t * 2 * Math.PI / 9.3);
      slots.garland.style.transform = `translate(${f2(dx)}px, ${f2(dy)}px)`;
    }
  }
}
