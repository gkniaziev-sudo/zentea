// The potter's kiln screen, built from Dima's and an art developer's joint plan (Dec 9, 2026; the user found
// the first one "not worked out" and asked for it fun, "different spouts, shapes"). Full screen: a workbench
// with a banding wheel, the kiln at the right with the cat on it, Bun peeking over the bench's edge. Under the
// scene a strip of steps (clay, body and feet, spout, handle, lid and knob, decorate, seal, kiln), any of them
// open in any order, and under that the step's options. A part changes from its carousel, by swiping across
// the pot, or by tapping the part on the pot (which opens its step); the die builds a pot at random. Every part
// lands with a sound and a bounce, and the cat and Bun have a word for some. Decorating is carving, slip, gold
// and pressed stamps, with the camera close on the belly. The seal is pressed into the base by holding. The
// kiln fires for a minute; once it has cooled one tap takes the pot out, darker and a
// tenth smaller (bricking up and knocking out were built and dropped, the user: "no fuss with the kiln's process") and rings in its clay's tone, and its passport opens, where the player names it (a test pour,
// a finger on the lid's air hole stopping the stream, was built and taken out: "too much by now", the user). Rules in js/core/kiln.js, art in js/art/kiln.js.
import * as K from '../core/kiln.js';
import * as A from '../art/art.js';
import { kilnPotShapes, kilnPotSVG, baseShapes, baseSVG, markShapes, pressed, sealShapes } from '../art/kiln.js';
import { CLAY, CLASSICS } from '../art/kilnparts.js';
import { BY_ID } from '../core/catalog.js';
import { isRude } from '../core/nick.js';
import { t, tc, zen, isRu } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { displayName } from './profile.js';
import { LOCK, COIN } from './shop.js';

const X = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 3.5 L12.5 12.5 M12.5 3.5 L3.5 12.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const ico = (d, w = 1.8) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const UNDO = ico('M8 6 L4 10 L8 14 M4.6 10 H14 a5 5 0 0 1 0 10 H11');
const TRASH = ico('M5 7 H19 M10 7 V5 H14 V7 M7 7 L8 20 H16 L17 7');
const DIE = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4" fill="#F4E6CC" stroke="#4A2E1E" stroke-width="1.4"/><g fill="#4A2E1E"><circle cx="8.2" cy="8.2" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="15.8" cy="15.8" r="1.6"/></g></svg>';
const SHELF = ico('M4 9 H20 M4 17 H20 M6 9 V6 h3 v3 M13 17 v-4 h4 v4');
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The steps, in the order a potter works. */
const STEPS = [
  { id: 'clay', name: 'Clay', icon: ico('M6 16 C4 12 7 7 12 7 C17 7 20 11 18 15 C16.6 18 8 19 6 16Z') },
  { id: 'body', name: 'Body', icon: ico('M7 18 C4 15 5 9 12 9 C19 9 20 15 17 18Z M9 9 C9 7 15 7 15 9') },
  { id: 'spout', name: 'Spout', icon: ico('M5 18 C10 18 12 14 14 10 L18 6 M17 5 L19 7') },
  { id: 'handle', name: 'Handle', icon: ico('M14 7 C6 6 5 17 13 17') },
  { id: 'lid', name: 'Lid', icon: ico('M5 15 C6 10 18 10 19 15Z M12 10 V7 M10.5 6.5 h3') },
  { id: 'decor', name: 'Decorate', icon: ico('M5 19 C9 15 13 11 19 5 M15 5 L19 9') },
  { id: 'seal', name: 'Seal', icon: ico('M6 6 H18 V18 H6Z M9.5 10 H14.5 M12 10 V15') },
  { id: 'fire', name: 'Kiln', icon: ico('M12 20 C7 20 6 16 8 13 C9 15 10 15 10 13 C10 10 12 8 13 5 C15 9 18 11 17 15 C16.6 18 15 20 12 20Z') },
];
const PART_NAMES = {
  body: { xishi: 'Xi Shi', shipiao: 'Shi Piao', fanggu: 'Fang Gu', panhu: 'Pan Hu', bamboo: 'Bamboo', lotus: 'Lotus', duoqiu: 'Three balls', pear: 'Pear' },
  feet: { flat: 'Flat base', ring: 'Foot ring', beads: 'Three beads' },
  spout: { straight: 'Straight', curve: 'Short curve', swan: 'Swan neck', three: 'Three bends', duck: 'Duck beak', bamboo: 'Bamboo' },
  handle: { ear: 'Ear', inverted: 'Inverted ear', triangle: 'Triangle', bamboo: 'Bamboo', overhead: 'Overhead' },
  lid: { pressed: 'Pressed', inset: 'Inset', cut: 'Cut' },
  knob: { ball: 'Pearl', button: 'Button', flat: 'Flat', bridge: 'Bridge', bud: 'Lotus bud', bamboo: 'Bamboo', toad: 'Toad', bun: 'Bun' },
};
const PART_TITLE = { body: 'Body', feet: 'Feet', spout: 'Spout', handle: 'Handle', lid: 'Lid', knob: 'Knob' };
const STAMP_NAMES = { cloud: 'Cloud', crane: 'Crane', bamboo: 'Bamboo', plum: 'Plum blossom', tea: 'Tea', zen: 'Zen' };
const SLIP_NAMES = { cream: 'White slip', yellow: 'Yellow slip', green: 'Green slip', red: 'Red slip', lilac: 'Lilac slip', dark: 'Black slip' };
const ENAMEL_NAMES = { blue: 'Blue enamel', turquoise: 'Turquoise enamel', pink: 'Pink enamel', yellow: 'Yellow enamel', green: 'Green enamel' };
const SEAL_NAMES = { square: 'Square', round: 'Round', gourd: 'Gourd' };
const SURPRISE_NAMES = { pear: 'Pear skin: fine dark specks', fire: 'A fire mark on the shoulder', sweat: 'Kiln sweat: a glossy patch' };
const RING_NAMES = { high: 'High and clear', mid: 'Bright', low: 'Soft and low' };

/** Words the cat (c) and Bun (b) have for some picks; each is said once a visit (VOICE.md: a reaction first). */
const LINES = {
  'clay:first': ['b', 'Phew, like dough. I get it.'],
  'clay:zhuni': ['b', 'Ooh, ginger. Like my crust.'],
  slap: ['b', 'Pat, pat. Like my mornings.'],
  'body:duoqiu': ['b', 'Three balls. Me after lunch.'],
  'body:pear': ['c', 'Mrr. A pear. Looks pricey.'],
  'spout:three': ['c', 'Mrr, long. Pours to the neighbours.'],
  'spout:duck': ['b', 'Quack? It quacks!'],
  'spout:straight': ['c', 'Straight, like my tail near coins.'],
  'handle:overhead': ['c', 'A basket for coins. Approved.'],
  'handle:triangle': ['b', 'A triangle! Comfy to hold?'],
  'knob:toad': ['b', 'A frog on top! Does it drink first?'],
  'knob:bun': ['b', 'That’s me! A tiny me.'],
  'lid:cut': ['c', 'Mrr. Cut from the body. Fancy work.'],
  dice: ['c', 'Mrr! The paw chose. No refunds.'],
  sealed: ['c', 'Mrr. Now everyone knows whose.'],
  fired: ['c', 'In it goes! Now my paws are warm.'],
  shrank: ['b', 'It got smaller! I shrink too.'],
  surprise: ['c', 'Mrr! The kiln played a joke. Pretty, right?'],
};

/** A name the game suggests; the player gives their own (the user's call). Adjective by clay, noun by body. */
const ADJ = {
  zhuni: [['Rusty', 'Рыжий', 'Рыжая'], ['Sunset', 'Закатный', 'Закатная'], ['Copper', 'Медный', 'Медная']],
  zisha: [['Lilac', 'Лиловый', 'Лиловая'], ['Plum', 'Сливовый', 'Сливовая'], ['Evening', 'Вечерний', 'Вечерняя']],
  duanni: [['Sandy', 'Песочный', 'Песочная'], ['Honey', 'Медовый', 'Медовая'], ['Wheat', 'Пшеничный', 'Пшеничная']],
  heini: [['Night', 'Ночной', 'Ночная'], ['Coal', 'Угольный', 'Угольная'], ['Quiet', 'Тихий', 'Тихая']],
  lvni: [['Moss', 'Моховой', 'Моховая'], ['Spring', 'Весенний', 'Весенняя'], ['Green', 'Зелёный', 'Зелёная']],
};
const NOUN = { xishi: ['Beauty', 'красавица', 'f'], shipiao: ['Ladle', 'ковш', 'm'], fanggu: ['Drum', 'барабан', 'm'], panhu: ['Pot', 'горшок', 'm'], bamboo: ['Bamboo', 'бамбук', 'm'], lotus: ['Lotus', 'лотос', 'm'], duoqiu: ['Ball', 'шар', 'm'], pear: ['Pear', 'груша', 'f'] };
export function suggestName(pot) {
  const a = ADJ[pot.clay] || ADJ.zhuni, [en, ru, g] = NOUN[pot.parts?.body] || NOUN.xishi;
  const [ae, am, af] = a[(pot.seed || pot.no || 0) % a.length];
  return isRu ? `${g === 'f' ? af : am} ${ru}` : `${ae} ${en}`;
}
export const potName = (pot) => pot.name || suggestName(pot);

/** Time left in the kiln, as 0:42. */
function timeLeft(ms) {
  const sec = Math.ceil(ms / 1000);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}
const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sealInitial = (s) => [...displayName(s)][0]?.toUpperCase() || '茶';

// ------------------------------------------------------------------ the backdrop

/** A small seeded random, so the wall is the same every time. */
const rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };

/**
 * The background, behind the header and the pot (the user: "just the teapot on a table and a warm brick wall,
 * so it's seen large"; a room with a kiln, a window and a shelf was drawn first and dropped): a wall of old
 * bricks, each a slightly different warm tone with a lit top edge, a soft warm light behind the pot that
 * breathes like a fire nearby, darker toward the edges and the top so the header reads.
 */
function backdrop() {
  let bricks = '';
  for (let r = 0; r < 30; r++) {
    for (let c = -1; c < 14; c++) {
      const i = r * 20 + c + 40;
      const x = c * 30 + (r % 2) * 15, y = r * 14;
      const v = rnd(i, 1);
      const col = v < 0.12 ? '#7A3220' : v < 0.3 ? '#9A4A2C' : v < 0.55 ? '#A8552F' : v < 0.8 ? '#B25E36' : '#A04E30';
      bricks += `<rect x="${x + 1}" y="${y + 1}" width="28" height="12" rx="1.6" fill="${col}"/>`;
      if (rnd(i, 2) < 0.35) bricks += `<rect x="${x + 3 + rnd(i, 3) * 14}" y="${y + 3 + rnd(i, 4) * 6}" width="${3 + rnd(i, 5) * 6}" height="1.4" rx="0.7" fill="#000" opacity="0.12"/>`;
    }
  }
  return `<svg class="kl-back" viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <radialGradient id="klWarm" cx="0.5" cy="0.62" r="0.62"><stop offset="0" stop-color="#FFB060" stop-opacity="0.55"/><stop offset="0.45" stop-color="#FF8A40" stop-opacity="0.22"/><stop offset="1" stop-color="#FF8A40" stop-opacity="0"/></radialGradient>
      <radialGradient id="klVig" cx="0.5" cy="0.6" r="0.75"><stop offset="0.5" stop-color="#140804" stop-opacity="0"/><stop offset="1" stop-color="#140804" stop-opacity="0.75"/></radialGradient>
      <linearGradient id="klTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140804" stop-opacity="0.8"/><stop offset="0.3" stop-color="#140804" stop-opacity="0"/></linearGradient>
      <linearGradient id="klLit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.13"/><stop offset="0.25" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <pattern id="klLitP" width="30" height="14" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="28" height="12" fill="url(#klLit)"/></pattern>
    </defs>
    <rect width="390" height="420" fill="#4A2A1C"/>
    ${bricks}
    <rect width="390" height="420" fill="url(#klLitP)"/>
    <rect class="kl-warm" width="390" height="420" fill="url(#klWarm)" style="mix-blend-mode:screen"/>
    <rect width="390" height="420" fill="url(#klVig)"/>
    <rect width="390" height="420" fill="url(#klTop)"/>
  </svg>`;
}

/** The table the pot stands on, across the bottom of the box (390×320): a warm top in perspective with long
 *  grain and a lit band, a thick front edge with a lit lip, and the pot's soft shadow. */
const tableSVG = () => `<svg class="kl-table" viewBox="0 0 390 320" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="klTopW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A4C2E"/><stop offset="1" stop-color="#B07A4E"/></linearGradient>
    <linearGradient id="klFrontW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E4228"/><stop offset="1" stop-color="#3A2214"/></linearGradient>
    <radialGradient id="klShadow"><stop offset="0" stop-color="#000" stop-opacity="0.45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  </defs>
  <path d="M-10 246 H400 V284 H-10Z" fill="url(#klTopW)"/>
  <g fill="none" stroke="#5A3420" stroke-width="0.8" opacity="0.4"><path d="M-10 254 C80 252 200 256 400 253"/><path d="M-10 263 C120 261 260 265 400 262"/><path d="M-10 273 C90 271 230 275 400 272"/></g>
  <path d="M-10 266 C100 264 300 268 400 265" stroke="#FFD9A8" stroke-width="5" opacity="0.08" fill="none"/>
  <path d="M-10 246 H400" stroke="#3A2214" stroke-width="1.4" opacity="0.6"/>
  <ellipse cx="195" cy="266" rx="150" ry="11" fill="url(#klShadow)"/>
  <path d="M-10 284 H400 V330 H-10Z" fill="url(#klFrontW)"/>
  <path d="M-10 284 H400" stroke="#D9A070" stroke-width="2"/>
  <path d="M-10 300 C100 298 280 302 400 299" stroke="#2A160C" stroke-width="1" opacity="0.5" fill="none"/>
</svg>`;

// ------------------------------------------------------------------ the screen

export function kilnSheet(el, ctx) {
  const s = ctx.state;
  const k = K.kilnOf(s);
  if (!k.draft || !k.draft.parts) k.draft = K.newDraft();
  let d = k.draft;
  d.parts = K.cleanParts(d.parts);
  d.marks = d.marks || []; d.stamps = d.stamps || [];
  d.seal = d.seal || { shape: 'square', ch: null };
  if (!d.seal.ch) d.seal.ch = sealInitial(s);
  if (!STEPS.some((x) => x.id === d.step)) d.step = 'clay';
  let tool = 'carve', slip = 'cream', enamel = 'blue', stamp = null;
  let order = [];             // what was added on the bench, in turn ('m' a mark, 's' a stamp), so Undo takes the last
  let view = 'bench';         // bench | open | passport | shelf
  let pot = null;             // the pot open in the passport
  let flipped = false;
  let bubbleTimer = 0;
  const spoke = {};
  const robe = BY_ID.robe[s.outfit.robe] || BY_ID.robe.saffron;

  el.innerHTML = `<div class="kl-room">
    <div class="kl-head"><div class="cl-title">${t('Potter’s kiln')}</div>
      <button class="kl-shelfb" data-shelf aria-label="${t('Your teapots')}">${SHELF}<span class="kl-shelfn"></span></button>
      <div class="kl-zen">${COIN}<span class="zen-n"></span></div>
      <button class="cl-close" data-close aria-label="${t('Close')}">${X}</button></div>
    <div class="kl-main"></div>
  </div>`;
  const main = el.querySelector('.kl-main');
  const zenEl = el.querySelector('.zen-n');
  const save = () => ctx.save();
  const kilnState = () => (k.firing ? (K.ready(s, Date.now()) ? 'ready' : 'firing') : 'idle');
  const draftPot = () => ({ parts: d.parts, clay: d.clay, marks: d.marks, stamps: d.stamps, seal: d.seal });

  // ---------------------------------------------------------- speech

  function say(key, force) {
    const line = LINES[key];
    if (!line || (!force && spoke[key])) return;
    spoke[key] = true;
    const b = main.querySelector('.kl-bubble');
    if (!b) return;
    b.textContent = t(line[1]);
    b.className = `kl-bubble ${line[0] === 'c' ? 'cat' : 'bun'} on`;
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => b.classList.remove('on'), 2800);
  }

  // ---------------------------------------------------------- the bench

  function scene(inner) {
    const st = kilnState();
    const pill = st === 'idle' ? '' : st === 'ready'
      ? `<button class="kl-pill ready" data-open>${t('Ready! Open it')}</button>`
      : `<div class="kl-pill">${t('Firing · {t}', { t: timeLeft(K.firingLeft(s, Date.now())) })}</div>`;
    return `<div class="kl-scene${d.step === 'decor' ? ' decor' : ''}">${backdrop()}<div class="kl-box">${tableSVG()}
      <div class="kl-cat">${A.catSVG({ size: 64 })}</div>
      ${pill}${inner}
      <div class="kl-bun">${A.bunSVG(robe, s.outfit, { size: 120 })}</div>
      <div class="kl-bubble"></div>
    </div></div>`;
  }

  const steps = () => `<div class="kl-steps" role="tablist">${STEPS.map((x) => `<button role="tab" class="kl-stepb${d.step === x.id ? ' on' : ''}" data-step="${x.id}" aria-selected="${d.step === x.id}">${x.icon}<span>${t(x.name)}</span></button>`).join('')}</div>`;

  /** A carousel of one part's options, each the pot as it would be with it. */
  function carousel(part, { withClassic = false } = {}) {
    const cards = K.PARTS[part].map((v) => {
      const on = d.parts[part] === v;
      const p = { parts: { ...d.parts, [part]: v }, clay: d.clay, marks: [], stamps: [] };
      return `<button class="kl-opt${on ? ' on' : ''}" data-part="${part}" data-v="${v}" aria-pressed="${on}">${kilnPotSVG(p, 76, { raw: true })}<span>${t(PART_NAMES[part][v])}</span></button>`;
    }).join('');
    const classic = withClassic ? `<div class="kl-label">${t('Classic: a shop teapot in one tap')}</div><div class="kl-carousel">${Object.entries(CLASSICS).map(([id, c]) => `<button class="kl-opt small" data-classic="${id}">${kilnPotSVG({ parts: c, clay: d.clay, marks: [], stamps: [] }, 60, { raw: true })}<span>${tc(BY_ID.teaware[id]?.name || id)}</span></button>`).join('')}</div>` : '';
    return `${classic}<div class="kl-label">${t(PART_TITLE[part])}</div><div class="kl-carousel" data-for="${part}">${cards}</div>`;
  }

  function panel() {
    switch (d.step) {
      case 'clay':
        return `<div class="kl-label">${t('Pick a lump of clay')}</div><div class="kl-lumps">${Object.entries(K.CLAYS).map(([id, c]) => `<button class="kl-lump${d.clay === id ? ' on' : ''}" data-clay="${id}"><i style="--c:${CLAY[id].raw};--f:${CLAY[id].fired}"></i><span>${t(c.name)}</span></button>`).join('')}</div>
          <p class="kl-note">${t('Raw clay is pale. The kiln darkens it.')}</p>`;
      case 'body': return carousel('body', { withClassic: true }) + carousel('feet');
      case 'spout': return carousel('spout') + `<p class="kl-note">${t('Every spout is level with the rim, so the pot fills to the top.')}</p>`;
      case 'handle': return carousel('handle');
      case 'lid': return carousel('lid') + carousel('knob');
      case 'decor': return decorTools();
      case 'seal': return sealTools();
      case 'fire': return firePanel();
    }
    return '';
  }

  function decorTools() {
    const raw = CLAY[d.clay].raw;
    const chip = (attr, label, art, on) => `<button class="kl-tool${on ? ' on' : ''}" ${attr} aria-label="${label}">${art}</button>`;
    const sw = (inner) => `<svg viewBox="0 0 30 30" width="30" height="30"><rect width="30" height="30" rx="7" fill="${raw}"/>${inner}</svg>`;
    const line = 'M8 20 C12 16 16 13 22 10';
    const carve = chip('data-tool="carve"', t('Carving'), sw(`<path d="${line}" stroke="#00000055" stroke-width="2.6" fill="none" stroke-linecap="round" transform="translate(-0.5 -0.5)"/><path d="${line}" stroke="#ffffff99" stroke-width="2" fill="none" stroke-linecap="round"/>`), tool === 'carve' && !stamp);
    // Colours are plain squares of the colour (the user's call); enamel and gold get a gleam.
    const sq = (c, cls = '') => `<span class="kl-sw${cls}" style="--c:${c}"></span>`;
    const slips = Object.entries(K.SLIPS).map(([id, c]) => chip(`data-slip="${id}"`, t(SLIP_NAMES[id]), sq(c), tool === 'slip' && slip === id && !stamp)).join('');
    const gold = chip('data-tool="gold"', t('Gold'), sq('#D9A441', ' gold'), tool === 'gold' && !stamp);
    const stamps = K.STAMPS.map((id) => chip(`data-stamp="${id}"`, t(STAMP_NAMES[id]), `<svg viewBox="-9 -9 18 18" width="30" height="30"><rect x="-9" y="-9" width="18" height="18" rx="4" fill="${raw}"/>${pressed(id, raw)}</svg>`, stamp === id)).join('');
    const lockDay = K.enamelDay(s);
    const enamels = lockDay
      ? `<div class="kl-locked">${LOCK}<span>${t('Enamels open after {n} days of tea · {d} / {n}', { n: lockDay, d: s.days.length })}</span><i>${Object.values(K.ENAMELS).map((c) => `<b style="background:${c}"></b>`).join('')}</i></div>`
      : `<div class="kl-row">${Object.entries(K.ENAMELS).map(([id, c]) => chip(`data-enamel="${id}"`, t(ENAMEL_NAMES[id]), sq(c, ' gloss'), tool === 'enamel' && enamel === id && !stamp)).join('')}</div>`;
    return `<div class="kl-label">${t('Slip: coloured clay, drawn with your finger')}</div><div class="kl-row">${slips}</div>
      <div class="kl-label">${t('Carving and gold')}</div><div class="kl-row">${carve}${gold}</div>
      <div class="kl-label">${t('Enamel: bright and glossy after the kiln')}</div>${enamels}
      <div class="kl-label">${t('Stamps: tap the pot to press one')}</div><div class="kl-row">${stamps}</div>`;
  }

  function sealTools() {
    const raw = CLAY[d.clay].raw;
    const nick = [...displayName(s)][0]?.toUpperCase() || '';
    const chars = [...new Set([...(nick ? [nick] : []), ...K.SEAL_CHARS])];
    return `<div class="kl-label">${t('Its outline')}</div><div class="kl-row">${K.SEAL_SHAPES.map((sh) => `<button class="kl-tool${d.seal.shape === sh ? ' on' : ''}" data-sealshape="${sh}" aria-label="${t(SEAL_NAMES[sh])}"><svg viewBox="-11 -11 22 22" width="32" height="32"><rect x="-11" y="-11" width="22" height="22" rx="5" fill="${raw}"/>${sealShapes({ shape: sh, ch: '' }, raw)}</svg></button>`).join('')}</div>
      <div class="kl-label">${t('What’s in it')}</div><div class="kl-row">${chars.map((c) => `<button class="kl-char${d.seal.ch === c ? ' on' : ''}" data-sealch="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <button class="kl-press${d.sealed ? ' done' : ''}" data-press><svg viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="19" fill="none" stroke="#ffffff22" stroke-width="4"/><circle class="kl-ring" cx="22" cy="22" r="19" fill="none" stroke="#F3C878" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${d.sealed ? 0 : 100}" transform="rotate(-90 22 22)"/></svg><span>${d.sealed ? t('Pressed. Change it to press again.') : t('Hold to press the seal')}</span></button>`;
  }

  function firePanel() {
    const why = K.cantFire(s, Date.now());
    const price = zen(K.firePrice());
    const btn = why === 'busy' ? `<div class="kl-firebtn static">${t('The kiln is busy. This one waits its turn.')}</div>`
      : why === 'full' ? `<div class="kl-firebtn static">${t('Your shelf is full. Let a teapot go first.')}</div>`
        : why === 'zen' ? `<div class="kl-firebtn static">${LOCK} ${t('Not enough zen yet')} · ${price}</div>`
          : `<button class="kl-firebtn" data-fire>${t('Into the kiln · {n}', { n: price })}</button>`;
    return `${d.sealed ? '' : `<button class="kl-nudge" data-step="seal">${t('No seal on the base yet. Press it first? ›')}</button>`}
      ${btn}<p class="kl-note">${t('It fires for a minute. It comes out darker and a little smaller, and sometimes the kiln plays a joke.')}</p>`;
  }

  function stageInner() {
    if (d.step === 'seal') return `<div class="kl-stage base"><svg class="kl-pot" viewBox="0 0 80 64">${sealedBase()}</svg></div>`;
    const zoom = d.step === 'decor';
    // Decorating shows the whole pot larger, the room dimmed behind it (a crop onto the belly cut the handle
    // and spout into stubs, the user's note).
    return `<div class="kl-stage${zoom ? ' zoom' : ''}"><svg class="kl-pot" viewBox="0 0 80 64">${kilnPotShapes(draftPot(), { raw: true })}</svg></div>
      ${['body', 'spout', 'handle', 'lid'].includes(d.step) ? '<div class="kl-swipe" aria-hidden="true">‹ ›</div>' : ''}
      ${d.step === 'decor' ? `<div class="kl-corner"><button class="kl-icon" data-undo aria-label="${t('Undo')}">${UNDO}</button><button class="kl-icon" data-clear aria-label="${t('Clear')}">${TRASH}</button></div>`
        : d.step !== 'fire' ? `<button class="kl-die" data-dice aria-label="${t('Surprise me')}">${DIE}</button>` : ''}`;
  }
  /** The base, turned up: the seal pressed, or a faint outline of where it'll go. */
  const sealedBase = () => baseShapes(draftPot(), { raw: true, sealed: d.sealed })
    + (d.sealed ? '' : `<g opacity="0.22" transform="translate(40 33) scale(1.15)">${sealShapes(d.seal, '#ffffff')}</g>`);

  function bench() {
    view = 'bench';
    main.innerHTML = scene(stageInner()) + steps() + `<div class="kl-panel">${panel()}</div>`;
    hookStage();
    if (d.step === 'seal') hookPress();
    const on = main.querySelector('.kl-stepb.on');
    if (on) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.clientWidth / 2 + on.clientWidth / 2;
    main.querySelectorAll('.kl-carousel').forEach((c) => { const o = c.querySelector('.kl-opt.on'); if (o) c.scrollLeft = o.offsetLeft - c.clientWidth / 2 + o.clientWidth / 2; });
  }

  /** Redraws the pot after a change, with the part's own landing. */
  function setPot(anim) {
    const svg = main.querySelector('.kl-pot');
    if (!svg) return;
    svg.innerHTML = d.step === 'seal' ? sealedBase() : kilnPotShapes(draftPot(), { raw: true });
    if (!anim || still()) return;
    svg.classList.remove('a-body', 'a-spout', 'a-handle', 'a-lid', 'a-knob', 'a-feet', 'a-slap', 'a-spin');
    void svg.getBoundingClientRect();
    svg.classList.add(`a-${anim}`);
    if (anim === 'spout' || anim === 'handle') crumbs(anim);
  }
  /** Three crumbs of clay fly off where a part sticks on. */
  function crumbs(part) {
    const st = main.querySelector('.kl-stage');
    if (!st) return;
    for (let i = 0; i < 3; i++) {
      const c = document.createElement('i');
      c.className = 'kl-crumb';
      c.style.left = part === 'spout' ? '72%' : '24%';
      c.style.top = `${46 + i * 7}%`;
      c.style.setProperty('--dx', `${(part === 'spout' ? 1 : -1) * (10 + i * 8)}px`);
      c.style.setProperty('--dy', `${-14 + i * 10}px`);
      c.style.background = CLAY[d.clay].raw;
      st.append(c);
      setTimeout(() => c.remove(), 600);
    }
  }
  function refreshPanel() {
    const pnl = main.querySelector('.kl-panel');
    if (!pnl) return;
    const top = pnl.scrollTop;
    const keep = [...pnl.querySelectorAll('.kl-carousel')].map((c) => c.scrollLeft);
    pnl.innerHTML = panel();
    pnl.scrollTop = top;
    pnl.querySelectorAll('.kl-carousel').forEach((c, i) => { c.scrollLeft = keep[i] || 0; });
    if (d.step === 'seal') hookPress();
  }

  function pickPart(part, v, { quiet = false } = {}) {
    if (d.parts[part] === v) return;
    d.parts[part] = v;
    // The three-bend spout and an overhead handle cross each other: the spout turns into a swan neck.
    if (d.parts.handle === 'overhead' && d.parts.spout === 'three') d.parts.spout = 'swan';
    setPot(part);
    if (!quiet) {
      S.play(part === 'lid' ? 'lidTok' : part === 'body' ? 'plop' : 'pop', part === 'body' ? 0.7 : 1);
      P.haptic(part === 'body' ? 'medium' : 'light');
      say(`${part}:${v}`);
    }
    save();
  }

  function goStep(id) {
    if (d.step === id) return;
    d.step = id; P.haptic('light'); save(); bench();
  }

  // ---------------------------------------------------------- touches on the pot

  function hookStage() {
    const st = main.querySelector('.kl-stage');
    if (!st) return;
    const svg = st.querySelector('svg');
    const at = (e) => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      return [Math.round(q.x * 10) / 10, Math.round(q.y * 10) / 10];
    };
    let down = null, cur = null;
    const drawLive = () => { const g = svg.querySelector('.kp-live'); if (g) g.innerHTML = markShapes(cur, CLAY[d.clay].raw, true); };
    st.onpointerdown = (e) => {
      if (d.step === 'fire') return;
      down = { x: e.clientX, y: e.clientY, t: performance.now(), target: e.target };
      if (d.step !== 'decor') return;
      e.preventDefault();
      if (K.points(d) >= K.MAX_POINTS) { ctx.toast(t('This teapot is full of patterns.')); down = null; return; }
      const [x, y] = at(e);
      if (stamp) {
        d.stamps.push({ k: stamp, x, y, s: 0.7 }); order.push('s');
        S.play('lidTok', 0.8); P.haptic('light');
        setPot(); save(); down = null; return;
      }
      try { st.setPointerCapture(e.pointerId); } catch { /* a synthetic or ended pointer */ }
      cur = { t: tool, c: tool === 'slip' ? slip : tool === 'enamel' ? enamel : undefined, w: 1.6, p: [x, y], len: 0, t0: performance.now() };
      drawLive();
    };
    st.onpointermove = (e) => {
      if (!cur) return;
      const [x, y] = at(e), n = cur.p.length;
      const step = Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]);
      if (step < 0.4 || K.points(d) + n / 2 >= K.MAX_POINTS) return;
      cur.p.push(x, y); cur.len += step;
      // the faster the finger, the thinner the line, as with a brush
      const v = cur.len / Math.max(60, performance.now() - cur.t0);
      cur.w = Math.round(Math.max(0.7, Math.min(2.2, 2.3 - v * 30)) * 10) / 10;
      drawLive();
    };
    st.onpointerup = st.onpointercancel = (e) => {
      if (cur) {
        const { len, t0, ...m } = cur;
        d.marks.push(m); order.push('m'); cur = null;
        setPot(); save(); return;
      }
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y, quick = performance.now() - down.t < 600;
      const target = down.target; down = null;
      if (d.step === 'seal' || d.step === 'decor') return;
      const r = st.getBoundingClientRect(), low = (e.clientY - r.top) / r.height > 0.8;
      if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy) && quick) {
        if (low) { spin(dx); return; }
        const part = { body: 'body', spout: 'spout', handle: 'handle', lid: 'lid' }[d.step];
        if (!part) return;
        const list = K.PARTS[part], i = list.indexOf(d.parts[part]);
        pickPart(part, list[(i + (dx < 0 ? 1 : -1) + list.length) % list.length]);
        refreshPanel(); centreOn(part);
        return;
      }
      if (Math.hypot(dx, dy) > 10) return;
      const hit = target.closest?.('.kp-spout') ? 'spout' : target.closest?.('.kp-handle') ? 'handle' : target.closest?.('.kp-lid') ? 'lid' : null;
      if (hit && hit !== d.step) { goStep(hit); return; }
      if (target.closest?.('.kp-under')) slap();
    };
  }
  function centreOn(part) {
    const c = main.querySelector(`.kl-carousel[data-for="${part}"]`), o = c?.querySelector('.kl-opt.on');
    if (o) c.scrollTo({ left: o.offsetLeft - c.clientWidth / 2 + o.clientWidth / 2, behavior: 'smooth' });
  }
  /** A pat of the paddle: the body squashes and springs back. */
  function slap() { setPot('slap'); S.play('plop', 0.6); P.haptic('medium'); say('slap'); }
  /** A swipe low across the pot turns it about. */
  function spin(dx) {
    setPot('spin'); S.play('rustle', 0.5); P.haptic('light');
  }

  // ---------------------------------------------------------- the seal: hold to press

  function hookPress() {
    const b = main.querySelector('[data-press]');
    if (!b) return;
    const ring = b.querySelector('.kl-ring');
    let hold = 0;
    b.onpointerdown = (e) => {
      e.preventDefault();
      if (d.sealed) return;
      ring.style.transition = 'stroke-dashoffset 0.9s linear'; ring.style.strokeDashoffset = '0';
      P.haptic('light');
      hold = setTimeout(() => {
        d.sealed = true; save();
        S.play('brick', 0.7); P.haptic('heavy');
        const stg = main.querySelector('.kl-stage');
        stg?.classList.remove('thud'); void stg?.getBoundingClientRect(); stg?.classList.add('thud');
        setPot(); refreshPanel(); say('sealed');
      }, 900);
    };
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => {
      clearTimeout(hold);
      if (!d.sealed) { ring.style.transition = 'stroke-dashoffset 0.25s'; ring.style.strokeDashoffset = '100'; }
    };
  }
  function resetSeal() { d.sealed = false; setPot(); refreshPanel(); save(); }

  // ---------------------------------------------------------- the kiln opens

  function openKiln() {
    view = 'open';
    const f = k.firing;
    main.innerHTML = `<div class="kl-scene kl-opening">${backdrop()}<div class="kl-box">${tableSVG()}
        <div class="kl-outpot"><div class="raw">${kilnPotSVG(f.pot, 240, { raw: true })}</div><div class="fired">${kilnPotSVG(f.pot, 240)}</div></div>
        <div class="kl-cat">${A.catSVG({ size: 64 })}</div>
        <div class="kl-bun">${A.bunSVG(robe, s.outfit, { size: 120 })}</div>
        <div class="kl-bubble"></div>
      </div></div>
      <div class="kl-panel open"><p class="kl-big">${t('Out it comes!')}</p></div>`;
    setTimeout(reveal, 60);
  }

  function reveal() {
    const p = K.takeOut(s, Date.now());
    if (!p) return;
    pot = p; save(); ctx.renderHUD?.();
    const out = main.querySelector('.kl-outpot');
    out.classList.add('on');
    setTimeout(() => {
      out.classList.add('fired');
      S.play({ high: 'ringHigh', mid: 'ringMid', low: 'ringLow' }[K.CLAYS[p.clay].ring]); P.haptic('success');
      say('shrank', true);
      if (p.surprise) setTimeout(() => say('surprise', true), 3000);
    }, 900);
    main.querySelector('.kl-panel').innerHTML = `<p class="kl-big">${t('Teapot no. {n} is fired!', { n: p.no })}</p>
      ${p.surprise ? `<p class="kl-surprise">${t(SURPRISE_NAMES[p.surprise])}</p>` : ''}
      <button class="kl-firebtn jade" data-passport>${t('Its passport ›')}</button>`;
  }

  // ---------------------------------------------------------- the passport and the shelf

  function passport(p) {
    view = 'passport'; pot = p;
    const onTable = k.look === p.id;
    const vessel = tc(BY_ID.teaware[s.vessel].name);
    const date = new Date(p.at || Date.now()).toLocaleDateString(isRu ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const row = (a, b) => `<div class="kl-prow"><span>${a}</span><b>${b}</b></div>`;
    main.innerHTML = `<div class="kl-passport">
      <button class="kl-return" data-back>‹ ${t('Back to the bench')}</button>
      <div class="kl-kicker">${t('Teapot no. {n}', { n: p.no })}</div>
      <input class="kl-name" maxlength="${K.NAME_MAX}" value="${esc(p.name || '')}" placeholder="${esc(suggestName(p))}" aria-label="${t('Its name')}" autocomplete="off" spellcheck="false">
      <p class="kl-namehint">${t('Give it a name. Ours is only a hint.')}</p>
      <button class="kl-show" data-flip aria-label="${t('Turn it over')}">${flipped ? baseSVG(p, 260) : kilnPotSVG(p, 260)}</button>
      <p class="kl-note">${flipped ? t('Tap to turn it back.') : t('Tap to turn it over and see the seal.')}</p>
      <div class="kl-rows">
        ${row(t('Shape'), `${t(PART_NAMES.body[p.parts.body])} · ${t(K.CLAYS[p.clay].name).toLowerCase()}`)}
        ${row(t('Potter'), esc(displayName(s)))}
        ${row(t('Holds'), t('≈ {n} ml', { n: K.VOLUME[p.parts.body] || 150 }))}
        ${row(t('Three mountains in a row'), K.threeMountains(p) ? t('Yes. The cat checked.') : t('Not quite. Still pours.'))}
        ${row(t('Rings'), t(RING_NAMES[K.CLAYS[p.clay].ring]))}
        ${p.surprise ? row(t('The kiln’s joke'), t(SURPRISE_NAMES[p.surprise])) : ''}
        ${row(t('Fired'), date)}
      </div>
      <div class="kl-actions">${onTable
        ? `<span class="kl-here">${t('On the table')}</span><button class="kl-small" data-unlook>${t('Put {v} back', { v: vessel })}</button>`
        : `<button class="kl-firebtn jade" data-look="${p.id}">${t('Put it on the table')}</button>`}</div>
      <p class="kl-note">${t('Only the looks change: the zen still comes from {v}.', { v: vessel })}</p>
      <button class="kl-break" data-break="${p.id}">${t('Let it go')}</button>
    </div>`;
    const input = main.querySelector('.kl-name');
    input.onchange = () => {
      const v = input.value.trim();
      if (v && isRude(v)) { ctx.toast(t('Let’s pick another name.')); input.value = p.name || ''; return; }
      K.setName(s, p.id, v); save();
    };
    input.onkeydown = (e) => { if (e.key === 'Enter') input.blur(); };
  }

  function shelf() {
    view = 'shelf';
    main.innerHTML = `<div class="kl-passport"><button class="kl-return" data-back>‹ ${t('Back to the bench')}</button>
      <div class="kl-kicker">${t('Your teapots · {n}', { n: k.pots.length })}</div>
      ${k.pots.length ? `<div class="kl-shelf">${k.pots.map((p) => `<button class="kl-mine${k.look === p.id ? ' on' : ''}" data-pot="${p.id}">${kilnPotSVG(p, 90)}<span>${esc(potName(p))}</span></button>`).join('')}</div>`
        : `<p class="kl-note">${t('Nothing fired yet. The bench is waiting.')}</p>`}</div>`;
  }

  function head() {
    zenEl.textContent = zen(s.zen);
    el.querySelector('.kl-shelfn').textContent = k.pots.length || '';
  }

  // ---------------------------------------------------------- buttons

  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const ds = b.dataset;
    if (ds.close != null) { ctx.close(); return; }
    if (ds.shelf != null) { flipped = false; shelf(); return; }
    if (ds.back != null) { flipped = false; bench(); return; }
    if (ds.step) { goStep(ds.step); return; }
    if (ds.clay) {
      const first = !spoke['clay:first'];
      d.clay = ds.clay; save();
      setPot('body'); S.play('plop'); P.haptic('medium');
      say(first ? 'clay:first' : `clay:${ds.clay}`);
      refreshPanel(); return;
    }
    if (ds.part) { pickPart(ds.part, ds.v); refreshPanel(); centreOn(ds.part); return; }
    if (ds.classic) {
      d.parts = K.cleanParts(CLASSICS[ds.classic]);
      setPot('body'); S.play('plop', 0.7); P.haptic('medium'); save(); refreshPanel(); return;
    }
    if (ds.dice != null) {
      const parts = ['body', 'feet', 'spout', 'handle', 'lid', 'knob'];
      parts.forEach((part, i) => setTimeout(() => {
        const list = K.PARTS[part].filter((v) => v !== d.parts[part]);
        pickPart(part, list[Math.floor(Math.random() * list.length)], { quiet: true });
        S.play(i === 0 ? 'plop' : 'pop', 0.7); P.haptic('light');
        if (i === parts.length - 1) { refreshPanel(); say('dice', true); }
      }, i * 170));
      return;
    }
    if (ds.tool) { tool = ds.tool; stamp = null; refreshPanel(); return; }
    if (ds.slip) { tool = 'slip'; slip = ds.slip; stamp = null; refreshPanel(); return; }
    if (ds.enamel) { tool = 'enamel'; enamel = ds.enamel; stamp = null; refreshPanel(); return; }
    if (ds.stamp) { stamp = stamp === ds.stamp ? null : ds.stamp; refreshPanel(); return; }
    if (ds.undo != null) {
      const last = order.pop() || (d.marks.length ? 'm' : 's');
      (last === 's' ? d.stamps : d.marks).pop();
      setPot(); save(); return;
    }
    if (ds.clear != null) { d.marks = []; d.stamps = []; order = []; setPot(); save(); return; }
    if (ds.sealshape) { d.seal.shape = ds.sealshape; resetSeal(); return; }
    if (ds.sealch) { d.seal.ch = ds.sealch; resetSeal(); return; }
    if (ds.fire != null) {
      const r = K.fire(s, d, Date.now());
      if (!r.ok) { P.haptic('warning'); return; }
      S.coin(); P.haptic('success');
      main.querySelector('.kl-pot')?.classList.add('a-tokiln');
      setTimeout(() => {
        d = k.draft = K.newDraft(); order = [];
        d.seal.ch = sealInitial(s);
        save(); ctx.renderHUD?.(); head(); bench(); say('fired', true);
      }, 700);
      return;
    }
    if (ds.open != null) { openKiln(); return; }
    if (ds.passport != null) { flipped = false; passport(pot); return; }
    if (ds.flip != null) { flipped = !flipped; P.haptic('light'); if (flipped) S.play('lidTok', 0.6); passport(pot); return; }
    if (ds.pot) { flipped = false; passport(k.pots.find((p) => p.id === ds.pot)); return; }
    if (ds.look) { K.setLook(s, ds.look); S.clink(); P.haptic('light'); save(); ctx.renderScene(); passport(pot); return; }
    if (ds.unlook != null) { K.setLook(s, null); save(); ctx.renderScene(); passport(pot); return; }
    if (ds.break) {
      if (b.dataset.sure == null) { b.dataset.sure = ''; b.textContent = t('Tap again to let it go'); return; }
      K.breakPot(s, ds.break); save(); ctx.renderScene(); shelf(); head(); return;
    }
  };

  head();
  bench();
  // The kiln's pill counts down while the screen is open.
  const timer = setInterval(() => {
    zenEl.textContent = zen(s.zen);
    if (view !== 'bench') return;
    const pill = main.querySelector('.kl-pill');
    const st = kilnState();
    if ((st === 'ready') !== !!pill?.matches('.ready') || (st === 'idle') !== !pill) bench();
    else if (pill && st === 'firing') pill.textContent = t('Firing · {t}', { t: timeLeft(K.firingLeft(s, Date.now())) });
  }, 1000);
  return () => { clearInterval(timer); clearTimeout(bubbleTimer); el.onclick = null; };
}
