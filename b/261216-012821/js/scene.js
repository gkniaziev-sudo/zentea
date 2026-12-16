// The terrace in the design's 390×844 space: the place's scene by day or night (js/places.js), the growing
// altar, Bun, the tea table with what the player owns, steam. Built once, then parts are redrawn
// when the state they show changes.
import * as A from './art/art.js';
import { VINE_DAY, VINE_NIGHT } from './art/designs.js';
import * as G from './core/game.js';
import { BY_ID } from './core/catalog.js';
import { lookPot, cupLookAt } from './core/kiln.js';
import { kilnPotSVG, kilnPot } from './art/kiln.js';
const n2 = (v) => Math.round(v * 100) / 100;
import { t } from './i18n.js';

/**
 * Resting heights by level, in design points. Web version only, higher than iOS (0, 14, 22, 34, 52, 80):
 * the game designer found the promise "Bun will fly" hard to see, with him still looking seated at level 3.
 */
export const REST = [0, 24, 44, 66, 92, 124];
export function restingLift(qi) {
  const i = G.level(qi);
  if (i + 1 >= REST.length) return REST[REST.length - 1];
  return REST[i] + (REST[i + 1] - REST[i]) * G.levelProgress(qi);
}


export function buildStage(stage) {
  stage.innerHTML = `
    <div class="place-box" id="placeBox">
      <div class="layer" id="placeBack"></div>
      <svg class="layer sky-life" id="skyLife" viewBox="0 0 390 844" aria-hidden="true"></svg>
      <div class="layer" id="placeFront"></div>
      <div class="layer" id="placeLanterns"></div>
    </div>
    <div class="layer" id="lightUnder"></div>
    <svg class="layer cat-layer" id="catLayer" viewBox="0 0 390 844" aria-hidden="true"></svg>
    <div class="prop vine left"><div class="day">${VINE_DAY}</div><div class="night">${VINE_NIGHT}</div></div>
    <div class="prop vine right"><div class="day">${VINE_DAY}</div><div class="night">${VINE_NIGHT}</div></div>
    <div class="altar-mini" id="altarMini"></div>
    <svg class="layer seat-layer" id="seatLayer" viewBox="0 0 390 844" aria-hidden="true"></svg>
    <div class="prop plant" id="plantSpot"></div>
    <svg class="layer cat-layer" id="guardLayer" viewBox="0 0 390 844" aria-hidden="true"></svg>
    <button class="plant-hit" id="plantHit" data-label="Plant"></button>
    <button class="altar-hit" id="altarHit"><span class="altar-label" id="altarLabel"></span></button>
    <div class="bun-spot" id="bunSpot">
      <div class="bun-shadow" id="bunShadow"></div>
      <div class="bun-rest" id="bunRest"><div class="bun-bob" id="bunBob"><div class="bun-lift" id="bunLift">
        <div class="bun-body" id="bunBody"></div>
        <svg class="sweat" id="sweat" viewBox="0 0 10 14" aria-hidden="true"><path d="M5 1 C7 5 9 7 9 9.5 A4 4 0 0 1 1 9.5 C1 7 3 5 5 1Z" fill="#BFE3F2" stroke="#6FA9C4" stroke-width="0.8"/><ellipse cx="3.6" cy="9" rx="1" ry="1.6" fill="#fff" opacity="0.8"/></svg>
        <svg class="heart" id="heart" viewBox="0 0 20 18" aria-hidden="true"><path d="M10 17 C2 11 0 7 3 3.5 C5.5 1 8.5 2 10 4.5 C11.5 2 14.5 1 17 3.5 C20 7 18 11 10 17Z" fill="#E86A7A"/></svg>
      </div></div></div>
    </div>
    <svg class="layer lip" id="lip" viewBox="0 0 390 844" aria-hidden="true"></svg>
    <svg class="layer table-layer" viewBox="0 0 390 844" id="tableLayer" aria-hidden="true"></svg>
    <svg class="layer steam-layer" viewBox="0 0 390 844" id="steamLayer" aria-hidden="true"></svg>
    <svg class="layer guest-layer" viewBox="0 0 390 844" id="guestLayer" aria-hidden="true"></svg>
    <button class="guest-hit" id="guestHit" hidden></button>
    <button class="table-hit" id="tableHit" data-label="Tea table"></button>
    <div id="cupHits"></div>
    <div class="layer light-over-box" id="lightOver"></div>
    <div class="warm-light" aria-hidden="true"></div><div class="vignette" aria-hidden="true"></div>
    <div class="bubble" id="bubble" role="status" aria-live="polite"></div>
    <div class="bubble guest-say" id="guestSay" role="status" aria-live="polite"></div>`;
}

// ------------------------------------------------------------------ Bun

let bunKey = '';
/** Redraws Bun when his outfit changes. Eyes blink by CSS; `closed` keeps them shut. */
export function drawBun(stage, outfit, night = false) {
  const key = JSON.stringify([outfit,night]);
  if (key === bunKey) return;
  bunKey = key;
  const robe = BY_ID.robe[outfit.robe] || BY_ID.robe.saffron;
  stage.querySelector('#bunBody').innerHTML = A.bunSVG(robe, outfit, { blink: true, size: 160 });
 const gradient=stage.querySelector('#bunBody svg').querySelector('radialGradient[id^="dough"]')
 gradient.setAttribute('cx','43%')
 gradient.setAttribute('cy','34%')
 gradient.setAttribute('r','70%')
 const colors=night ? ['#fff2dc','#f3d9b2','#dbab79','#ffce83']:['#fff8e9','#f7e3c2','#e1b481','#ffe1a3']
 gradient.innerHTML=colors.map((c,i)=>`<stop offset="${[0,.55,.9,1][i]}" stop-color="${c}"/>`).join('')
 stage.querySelector('#bunBody path[d^="M30 72"]').setAttribute('opacity',night ? '.34':'.52')
}

// ------------------------------------------------------------------ the plant

let plantKey = '';
/** The plant in its pot on the deck (or what's being tried on), swaying gently by day and night. */
export function drawPlant(stage, plant, pot, night) {
  const key = `${plant}/${pot}/${night}`;
  if (key === plantKey) return;
  plantKey = key;
  stage.querySelector('#plantSpot').innerHTML = A.plantSVG(plant, pot, { night, sway: true });
}

// ------------------------------------------------------------------ the rug and the cushion

let seatKey = '';
/**
 * The rug under Bun and the cushion he sits on (iOS TerraceScene: rug, then cushion). The cushion's
 * front lip is drawn again over Bun, clipped to `A.seatLip`, so his robe sinks into it.
 */
export function drawSeat(stage, cushion, rug, night) {
  const key = `${cushion}/${rug}/${night}`;
  if (key === seatKey) return;
  seatKey = key;
  // No shadow under the cushion on the deck (it lies on the floor, the user's note); Bun casts his own.
  const cush = `<g transform="${A.cushionOnDeck(cushion)}">${A.cushionShapes(cushion, { shadow: false })}</g>`;
  const rugArt = A.rugShapes(rug);
  stage.querySelector('#seatLayer').innerHTML = `<defs>${A.RUG_NIGHT}${A.CUSHION_NIGHT}</defs>`
    + (rugArt ? (night ? `<g filter="url(#rugNight)">${rugArt}</g>` : rugArt) : '')
    + (night ? `<g filter="url(#cushNight)">${cush}</g>` : cush);
  stage.querySelector('#lip').innerHTML = `<defs><clipPath id="lipClip"><path d="${A.seatLip(cushion)}"/></clipPath></defs>`
    + `<g clip-path="url(#lipClip)"${night ? ' filter="url(#cushNight)"' : ''}>${cush}</g>`;
}

// ------------------------------------------------------------------ the altar

let altarKey = '';
export function drawAltar(stage, day, night, { glow = false } = {}) {
  const key = `${day}/${night}`;
  if (key === altarKey && !glow) return;
  altarKey = key;
  stage.querySelector('#altarMini').innerHTML = A.altarSVG(day, { mini: true, night });
  stage.querySelector('#altarLabel').textContent = day <= 0 ? t('Your altar. Tap to open') : t('Day {n} · open', { n: day });
}

// ------------------------------------------------------------------ the tea table

// While the cat brings a parcel the table keeps what it had until the new piece lands (as iOS).
let held = null;
/** `h`: the table's fields from before the purchase ({ slots, vessel, teaware }), or null to let go. */
export function holdTable(h) { held = h; }

/**
 * What stands on the table, in scene coordinates. `empty[i]`: cup place i was just drunk from.
 * `look`: the table, tray and shelf looks on the deck (js/ui/decor.js deck()); a tray or shelf being
 * tried shows even before the chaban or the shelf is bought (iOS deckTable).
 */
export function tableSVG(s, now, { night = false, empty = [], look = null } = {}) {
  if (held) s = { ...s, ...held };
  const T = A.TABLE;
  const L = look || { ...s.deco };
  const chaban = s.teaware.includes('chaban') || !!L.showTray, shelf = s.teaware.includes('shelf') || !!L.showShelf;
  const lift = chaban ? T.trayLift : 0;
  const main = s.slots.find(Boolean);
  const liquor = A.liquorOf(main && BY_ID.tea[main]);
  // At night only the place behind dims: the table, the tea set and the guest in front of Bun stay
  // lit (the user's call), as if by the lamps.
  const contact = (x,y,w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="2.15" fill="#210d12" opacity=".44"/>`;
  let g = A.tableShapes(L.table, false);
  if (shelf) g += A.shelfShapes(L.shelf);
  if (chaban) g += A.trayShapes(L.tray);
  g += `<g id="toadArt" transform="translate(${T.toad.x - 119} ${T.top - 700})">${A.petShapes(s.teaPet, G.toadPatina(s))}</g>`;
  const k = 22 / 34;
  s.table.forEach((id, i) => {
    if (!id) return;
    const x = T.cupCenters[i], y = T.top - (i < 2 ? lift : 0) - 48 * k;
    // a cup of one's own from the kiln, in place of this one's looks: on the kiln bench's scale, its base on the table
    g += contact(x,T.top - (i < 2 ? lift : 0),9);
    const own = cupLookAt(s, i);
    if (own) {
      // no wider than a bought cup (the first two stand 24 apart), and no taller than 22
      const r = kilnPot(own, { fit: 'fixed', shadow: false, line: 0.5, tea: empty[i] ? null : liquor });
      const q = Math.min(0.62, 11 / r.maxR, 22 / r.h) / r.k, base = T.top - (i < 2 ? lift : 0);
      g += `<g class="cup-on-table own" data-place="${i}" transform="translate(${n2(x - r.ox * q)} ${n2(base - r.oy * q + 0.6)}) scale(${n2(q)})">${r.shapes}</g>`;
      return;
    }
    g += `<g class="cup-on-table" data-place="${i}" transform="translate(${x - 30 * k} ${y}) scale(${k})">${A.cupShapes(BY_ID.cup[id], { liquor, empty: !!empty[i], ms: G.cupMilestones(s, id) })}</g>`;
  });
  const slots = G.teaSlots(s);
  for (const slot of [1, 0, 2]) {
    const id = s.slots[slot];
    if (slot >= slots || !id) continue;
    const tea = BY_ID.tea[id];
    const sp = A.jarSpot(slot, chaban);
    const rest = G.restLeftHours(s, id, now);
    const aged = rest > 0 || !s.unpacked[id] ? 0 : Math.min(1, (now - s.unpacked[id]) / (56 * 86400e3));
    const top = sp.base - A.JAR_BOTTOM[tea.jar.shape] * sp.scale;
    g += contact(sp.x,sp.base,10);
    g += A.place(A.jarSVG(tea, { size: 40, aged }), sp.x - 20 * sp.scale, top, 40 * sp.scale, 50 * sp.scale);
    if (rest > 0) {
      const label = t('Resting {n}h', { n: Math.ceil(rest) });
      const w = 6 + label.length * 4.6;
      g += `<g class="rest-pill"><rect x="${sp.x - w / 2}" y="${top - 13}" width="${w}" height="11" rx="5.5" fill="#241A14" opacity="0.85"/><text x="${sp.x}" y="${top - 5}" font-size="8" text-anchor="middle" fill="#F3E6CF">${label}</text></g>`;
    }
  }
  const v = BY_ID.teaware[s.vessel];
  const p = G.patina(G.upgradeLevel(s, 'vessel', v.id));
  g += contact(T.vesselX,T.top - lift,22);
  const own = lookPot(s);
  if (own) {
    const kk = T.teapotScale;
    g += A.place(kilnPotSVG(own, 80, { line: 0.55 }), T.vesselX - 38 * kk, T.teapotBase - lift - 40 * kk, 80 * kk, 64 * kk);
  } else if (v.art.teapot) {
    const kk = T.teapotScale;
    g += A.place(A.vesselSVG(v, p, 80), T.vesselX - 38 * kk, T.teapotBase - lift - 40 * kk, 80 * kk, 64 * kk);
  } else {
    const kk = T.gaiwanScale;
    g += A.place(A.vesselSVG(v, p, 60), T.vesselX - 30 * kk, T.top + 1 - lift - 53.4 * kk, 60 * kk, 60 * kk);
  }
  return g;
}

/** Steam rises only from what holds fresh tea: the vessel when a tea is in use, and full cups. */
export function steamSVG(s, { empty = [], look = null } = {}) {
  if (held) s = { ...s, ...held };
  const T = A.TABLE;
  const lift = s.teaware.includes('chaban') || (look && look.showTray) ? T.trayLift : 0;
  let g = '';
  const wisp = (x, y, i, h = 14) => `<path class="wisp" style="animation-delay:${-i * 1.37}s;animation-duration:${3.6 + ((i * 0.83) % 2.6)}s" d="M${x} ${y} q-${h / 3} -${h / 2} 0 -${h} q${h / 3} -${h / 2} 0 -${h}"/>`;
  let n = 0;
  if (s.slots.some(Boolean) || s.days.length) {
    const top = BY_ID.teaware[s.vessel].art.teapot || lookPot(s) ? T.teapotBase - lift - 30 : T.top - lift - 40;
    for (const dx of [-7, 0, 7]) g += wisp(T.vesselX + dx, top, n++);
  }
  s.table.forEach((id, i) => {
    if (!id || empty[i]) return;
    const x = T.cupCenters[i], y = T.top - (i < 2 ? lift : 0) - 18;
    g += `<g data-steam="${i}">${wisp(x - 2.5, y, n++, 9)}${wisp(x + 2.5, y, n++, 8)}</g>`;
  });
  return `<g fill="none" stroke="#fff0d6" stroke-width="1.3" stroke-linecap="round">${g}</g>`;
}

// ------------------------------------------------------------------ today's guest

/** Each guest's height on the deck: the panda sits tall, the frog and the bird are small. */
const GUEST_H = { panda: 80, frog: 66, bird: 64 };
const ASK_AT = { panda: [24, -4], frog: [24, -6], bird: [30, -14] };   // the bubble beside the head, clear of the altar's label
const GUEST_AT = [50, 754];   // the deck's free front corner, left of the table, below the altar's label

/** Each guest's cushion: base, top, trim. The panda's is pink (the user's call), the frog's jade, the bird's indigo. */
const GUEST_CUSHION = { panda: ['#C9707F', '#EBA3B1', '#FFF1D6'], frog: ['#4F8A6E', '#79B092', '#F2B652'], bird: ['#4F5E96', '#6676B0', '#F2B652'] };

/** The guest's wish: a speech bubble with a porcelain cup on its saucer, steaming. */
function askBubble(x0, y0) {
  const w = 34, h = 26, cx = x0 + 17, ln = 'stroke-linecap="round" stroke-linejoin="round"';
  return `<rect x="${x0 + 0.8}" y="${y0 + 1.4}" width="${w}" height="${h}" rx="11" fill="#2B2420" opacity="0.18"/>
    <path d="M${x0 + 8} ${y0 + h - 1} l-4.5 7.5 l11 -7.5z" fill="#FFF8EC" stroke="#E2C9A0" stroke-width="0.8" ${ln}/>
    <rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="11" fill="#FFF8EC" stroke="#E2C9A0" stroke-width="0.8"/>
    <path d="M${x0 + 7} ${y0 + h - 1.4} h10 v1.2 h-10z" fill="#FFF8EC"/>
    <ellipse cx="${cx}" cy="${y0 + 20.2}" rx="9.6" ry="2.1" fill="#EDE5D8" stroke="#BBA98C" stroke-width="0.6"/>
    <path d="M${cx - 7.4} ${y0 + 11.4} C${cx - 7.4} ${y0 + 17.4} ${cx - 4.2} ${y0 + 19.8} ${cx} ${y0 + 19.8} C${cx + 4.2} ${y0 + 19.8} ${cx + 7.4} ${y0 + 17.4} ${cx + 7.4} ${y0 + 11.4}Z" fill="#FFFFFF" stroke="#BBA98C" stroke-width="0.6"/>
    <path d="M${cx - 6.9} ${y0 + 14} q6.9 2 13.8 0" fill="none" stroke="#5D7FA8" stroke-width="0.9"/>
    <path d="M${cx - 2.2} ${y0 + 16.6} q2.2 -1.6 4.4 0" fill="none" stroke="#5D7FA8" stroke-width="0.6" opacity="0.8"/>
    <ellipse cx="${cx}" cy="${y0 + 11.4}" rx="7.4" ry="1.7" fill="#C98A3A" stroke="#BBA98C" stroke-width="0.5"/>
    <ellipse cx="${cx - 2}" cy="${y0 + 11.1}" rx="2.4" ry="0.5" fill="#F2C48A" opacity="0.8"/>
    <path d="M${cx - 2.4} ${y0 + 9.2} q-1.6 -1.6 0 -3.2 q1.6 -1.6 0 -3.2 M${cx + 2.4} ${y0 + 9.2} q-1.6 -1.6 0 -3.2 q1.6 -1.6 0 -3.2" fill="none" stroke="#B9A88C" stroke-width="0.9" ${ln} opacity="0.85"/>`;
}

/**
 * Today's guest (js/core/guests.js) on a little cushion: before tea, a bubble with a cup asks for one;
 * after it, a full cup stands beside them. `liquor` is the served tea's colour.
 */
export function guestSVG(g, liquor, room = { feet: GUEST_AT[1], top: 0, h: 99 }, bowl = null) {
  if (!g) return '';
  const x = GUEST_AT[0], y = room.feet, h = Math.min(GUEST_H[g.id] || 40, room.h);
  const [c1, c2, trim] = GUEST_CUSHION[g.id] || GUEST_CUSHION.bird;
  let out = `<ellipse cx="${x}" cy="${y + 3}" rx="38" ry="8.5" fill="#2B2420" opacity="0.22"/>
    <ellipse cx="${x}" cy="${y}" rx="36" ry="8" fill="${c1}"/><ellipse cx="${x}" cy="${y - 1.6}" rx="31" ry="5.6" fill="${c2}"/>
    <path d="M${x - 31} ${y - 1.6} a31 5.6 0 0 0 62 0" fill="none" stroke="${trim}" stroke-width="0.9" opacity="0.85"/>
    <ellipse cx="${x - 9}" cy="${y - 3}" rx="12" ry="1.6" fill="#FFFFFF" opacity="0.22"/>`;
  out += `<g class="guest-bob visitor-${g.id}${g.served ? ' contented' : ''}">${A.guestShapes(g.id, x, y - 1, h)}</g>`;
  // A bowl Bun made for this guest (js/core/presents.js) stands beside them in place of the clay cup (the
  // user's idea), from the moment it's given; it fills when they have tea.
  const own = bowl;
  if (own) {
    const r = kilnPot(own, { fit: 'fixed', shadow: false, line: 0.5, tea: g.served ? liquor : null });
    const q = Math.min(0.66, 12.5 / r.maxR, 24 / r.h) / r.k, cx = x + 24, base = y + 2;
    out += `<g transform="translate(${n2(cx - r.ox * q)} ${n2(base - r.oy * q + 0.6)}) scale(${n2(q)})">${r.shapes}</g>`;
    if (g.served) { const top = base - r.h * r.k * q; out += `<path d="M${n2(cx - 4)} ${n2(top - 3)} q-1.3 -2.1 0 -4.2 M${n2(cx + 1)} ${n2(top - 3)} q-1.3 -2.1 0 -4.2" fill="none" stroke="#fff" stroke-width="0.8" stroke-linecap="round" opacity="0.6"/>`; }
  }
  if (g.served) {
    const k = 0.42;
    if (!own) out += `<g transform="translate(${x + 24 - 30 * k} ${y + 2 - 48 * k}) scale(${k})">${A.cupShapes(BY_ID.cup.clay, { liquor, steam: true })}</g>`;
  } else {
    const [ax, ay] = ASK_AT[g.id] || [24, -4], bx = x + ax, by = Math.max(y - h + ay, (room.top || 0) + 2);
    out += `<g class="guest-ask">${askBubble(bx - 4, by - 4)}</g>`;
  }
  return out;
}

/** Tap targets over the cups, so a cup gives Bun a sip. */
export function cupHits(s) {
  const T = A.TABLE;
  const lift = s.teaware.includes('chaban') ? T.trayLift : 0;
  return s.table.map((id, i) => {
    if (!id) return '';
    const x = T.cupCenters[i], y = T.top - (i < 2 ? lift : 0) - 30;
    const w = i < 2 ? 23 : 34;
    return `<button class="cup-hit" data-place="${i}" style="left:${x - w / 2}px;top:${y}px;width:${w}px" aria-label="${BY_ID.cup[id].name}"></button>`;
  }).join('');
}

/** Where a cup place is on the table, for its glow. */
export function cupGlowPoint(s, place) {
  if (place < 0) return null;
  const p = A.cupPoint(place, s.teaware.includes('chaban'));
  return { x: p.x, y: p.y - 4 };
}
