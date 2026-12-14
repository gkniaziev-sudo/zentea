// The potter's kiln screen. Third version (Dec 10, 2026): the user found the Yixing parts ugly ("less realism,
// more colour") and asked for a pot built in turn: a body in bare clay picked from eight shapes, pulled with a
// finger, then a spout, a handle, a lid and a knob in clay, then a colour per part, then painting up close
// ("nothing draws but scribbles": a lazy brush that follows the finger smoothly, four sizes, zoom by pinch or
// the ＋ button) and stamps of any size. Full screen: the pot large on a table before a brick wall, Bun and
// the cat looking on. A strip of steps (shape, pull, spout, handle, lid, colour, decorate, seal, kiln), open
// in any order, with "Next" under each; a swipe across the pot changes the step's part, a tap on a part opens
// its step (in Colour, picks it to paint); the die builds one at random. The seal is pressed into the base by
// holding. The kiln fires for a minute; one tap takes the pot out, darker if bare and a tenth smaller, and its
// passport opens, where the player names it. Rules in js/core/kiln.js, art in js/art/kiln.js and craftpot.js.
import * as K from '../core/kiln.js';
import * as A from '../art/art.js';
import { kilnPot, kilnPotSVG, baseShapes, baseSVG, markShapes, stampMark, bandMark, pressed, sealShapes } from '../art/kiln.js';
import { CLAYS as CLAY, COLOURS, BODIES, CUP_BODIES, pullBody, cleanBody, cleanCupBody, rawGlaze } from '../art/craftpot.js';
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
const SHELF = ico('M3 20 H21 M7.5 17 C5.5 17 5 12 8 11.5 H15 C17.5 12 17 17 15 17Z M10.5 11.5 V10 h2 v1.5 M16.5 13.5 L19 11 M8 12.6 C5.6 12.4 5.4 15.6 7.6 15.6');
const PLUS = ico('M12 5 V19 M5 12 H19', 2.2);
const MINUS = ico('M5 12 H19', 2.2);
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const n1 = (v) => Math.round(v * 10) / 10;
const n2 = (v) => Math.round(v * 100) / 100;

/** The steps, in the order a potter works. */
const STEPS = [
  { id: 'shape', name: 'Shape', icon: ico('M7 18 C4 15 5 9 12 9 C19 9 20 15 17 18Z M9 9 C9 7 15 7 15 9') },
  { id: 'spout', name: 'Spout', icon: ico('M5 18 C10 18 12 14 14 10 L18 6 M17 5 L19 7') },
  { id: 'handle', name: 'Handle', icon: ico('M14 7 C6 6 5 17 13 17') },
  { id: 'lid', name: 'Lid', icon: ico('M5 15 C6 10 18 10 19 15Z M12 10 V7 M10.5 6.5 h3') },
  { id: 'colour', name: 'Colour', icon: ico('M12 4 C7 4 4 8 4 12 C4 16 7 19 10 19 C12 19 12 17 11.4 16 C10.6 14.6 11.6 13.4 13 13.4 H16 C18.4 13.4 20 11.8 20 9.6 C20 6.4 16.4 4 12 4Z M8 10.5 h.1 M11 7.5 h.1 M15 8.5 h.1', 2) },
  { id: 'decor', name: 'Patterns', icon: ico('M5 19 C9 15 13 11 19 5 M15 5 L19 9') },
  { id: 'fire', name: 'Kiln', icon: ico('M12 20 C7 20 6 16 8 13 C9 15 10 15 10 13 C10 10 12 8 13 5 C15 9 18 11 17 15 C16.6 18 15 20 12 20Z') },
];
/** Names under the cards; English keys are unique, so the Russian can differ by part. */
const PART_NAMES = {
  body: { round: 'Ball', squat: 'Squat', pear: 'Pear', drum: 'Drum', bell: 'Bell', tall: 'Tower', gourd: 'Gourd', egg: 'Egg', xishi: 'Xi Shi', shipiao: 'Shi Piao', fanggu: 'Fang Gu', panhu: 'Pan Hu', bamboo: 'Bamboo', lotus: 'Lotus', duoqiu: 'Three balls' },
  spout: { curve: 'Xi Shi', straight: 'Shi Piao', long: 'Fang Gu', stubby: 'Pan Hu', bamboo: 'Bamboo', swan: 'Swan neck', trumpet: 'Trumpet' },
  handle: { loop: 'Loop', ear: 'Ear', round: 'Hoop', square: 'Angular', stick: 'Side handle', crescent: 'Crescent', inverted: 'Inverted ear', triangle: 'Triangle', bamboo: 'Bamboo' },
  cup: { tulip: 'Tulip', bowl: 'Wide bowl', bell: 'Bluebell', cylinder: 'Cylinder', cone: 'Hat', round: 'Round', tall: 'Aroma cup', lotus: 'Lotus', barrel: 'Barrel' },
  lid: { dome: 'Dome', flat: 'Flat', tall: 'High dome', hat: 'Hat', flower: 'Petals' },
  knob: { ball: 'Pearl', button: 'Button', bud: 'Lotus bud', flower: 'Daisy', ring: 'Ring', bun: 'Bun', frog: 'Little frog', cat: 'Sleepy cat', bird: 'Little bird', panda: 'Little panda', koi: 'Koi carp', mushroom: 'Mushroom' },
};
const PART_TITLE = { body: 'Pot body', inside: 'Inside', texture: 'Texture', spout: 'Spout', handle: 'Handle', lid: 'Lid', knob: 'Knob' };
const TEXTURE_NAMES = { none: 'Smooth', petals: 'Petals', segments: 'Segments', lines: 'Lines', bamboo: 'Bamboo', flutes: 'Fluting', twist: 'Twist', dimples: 'Hammered', waves: 'Waves' };
const COLOUR_NAMES = {
  milk: 'Milk', butter: 'Butter', apricot: 'Apricot', coral: 'Coral', cherry: 'Cherry', rose: 'Rose', plum: 'Plum', lilac: 'Lilac',
  sky: 'Sky', cobalt: 'Cobalt', teal: 'Teal', mint: 'Mint', leaf: 'Leaf', clay: 'Terracotta', cocoa: 'Cocoa', ink: 'Ink', gold: 'Gold',
};
const STAMP_NAMES = { cloud: 'Cloud', crane: 'Crane', bamboo: 'Bamboo', plum: 'Plum blossom', koi: 'Koi carp', wave: 'Wave', mountain: 'Mountain', moon: 'Moon and star', leaf: 'Tea leaf', lotus: 'Lotus', cat: 'Cat', bun: 'Bun', tea: 'Tea', zen: 'Zen' };
const BAND_NAMES = { dots: 'Dots', zigzag: 'Zigzag', waves: 'Waves', scales: 'Scales', flowers: 'Flowers', stripes: 'Stripes' };
const SEAL_NAMES = { square: 'Square', round: 'Round', gourd: 'Gourd' };
const SURPRISE_NAMES = { pear: 'Pear skin: fine dark specks', fire: 'A fire mark on the shoulder', sweat: 'Kiln sweat: a glossy patch',
  crackle: 'Crackle: a fine net in the glaze', tear: 'A glaze tear by the foot', change: 'Kiln change: a sheen of another colour' };
const RING_NAMES = { high: 'High and clear', mid: 'Bright', low: 'Soft and low' };

/** Words the cat (c) and Bun (b) have for some picks; each is said once a visit (VOICE.md: a reaction first). */
const LINES = {
  'clay:first': ['b', 'Phew, like dough. I get it.'],
  'clay:zhuni': ['b', 'Ooh, ginger. Like my crust.'],
  pull: ['b', 'Stretch it! Like dough in the morning.'],
  'body:gourd': ['b', 'Two balls. Me after lunch.'],
  'body:pear': ['c', 'Mrr. A pear. Looks pricey.'],
  'spout:bamboo': ['b', 'A bamboo spout! It pours like rain off a leaf.'],
  'spout:trumpet': ['b', 'A trumpet! Does it toot?'],
  'spout:straight': ['c', 'Straight, like my tail near coins.'],
  'spout:stubby': ['c', 'Mrr. Short and proud. Like me.'],
  'handle:stick': ['b', 'A side handle! Pour with one hand.'],
  'knob:flower': ['b', 'A daisy on top! Pretty.'],
  'knob:bun': ['b', 'That’s me! A tiny me.'],
  'lid:flower': ['c', 'Mrr. Petals. Fancy work.'],
  'colour:first': ['c', 'Mrr, bright! Bright sells.'],
  'kind:cup': ['c', 'Mrr, a bowl. For tea, or for coins?'],
  'kind:pot': ['b', 'A teapot again! I’ll hold the lid.'],
  'cup:cone': ['b', 'A little hat! For tea, not for me.'],
  dice: ['c', 'Mrr! The paw chose. Don’t like it? The arrow takes it back.'],
  sealed: ['c', 'Mrr. Now everyone knows whose.'],
  fired: ['c', 'In it goes! Now my paws are warm.'],
  shrank: ['b', 'It got smaller! I shrink too.'],
  surprise: ['c', 'Mrr! The kiln played a joke. Pretty, right?'],
};

/** A name the game suggests; the player gives their own (the user's call). Adjective by clay, noun by shape. */
const ADJ = {
  zhuni: [['Rusty', 'Рыжий', 'Рыжая'], ['Sunset', 'Закатный', 'Закатная'], ['Copper', 'Медный', 'Медная']],
  zisha: [['Lilac', 'Лиловый', 'Лиловая'], ['Plum', 'Сливовый', 'Сливовая'], ['Evening', 'Вечерний', 'Вечерняя']],
  duanni: [['Sandy', 'Песочный', 'Песочная'], ['Honey', 'Медовый', 'Медовая'], ['Wheat', 'Пшеничный', 'Пшеничная']],
  heini: [['Night', 'Ночной', 'Ночная'], ['Coal', 'Угольный', 'Угольная'], ['Quiet', 'Тихий', 'Тихая']],
  lvni: [['Moss', 'Моховой', 'Моховая'], ['Spring', 'Весенний', 'Весенняя'], ['Green', 'Зелёный', 'Зелёная']],
};
/** When the body has a colour of its own, the name follows it instead of the clay. */
const COLOUR_ADJ = {
  milk: ['Milky', 'Молочный', 'Молочная'], butter: ['Butter', 'Сливочный', 'Сливочная'], apricot: ['Apricot', 'Абрикосовый', 'Абрикосовая'],
  coral: ['Coral', 'Коралловый', 'Коралловая'], cherry: ['Cherry', 'Вишнёвый', 'Вишнёвая'], rose: ['Rosy', 'Розовый', 'Розовая'],
  plum: ['Plum', 'Сливовый', 'Сливовая'], lilac: ['Lilac', 'Сиреневый', 'Сиреневая'], sky: ['Sky', 'Небесный', 'Небесная'],
  cobalt: ['Cobalt', 'Кобальтовый', 'Кобальтовая'], teal: ['Turquoise', 'Бирюзовый', 'Бирюзовая'], mint: ['Mint', 'Мятный', 'Мятная'],
  leaf: ['Grassy', 'Травяной', 'Травяная'], clay: ['Terracotta', 'Терракотовый', 'Терракотовая'], cocoa: ['Cocoa', 'Шоколадный', 'Шоколадная'],
  ink: ['Inky', 'Чернильный', 'Чернильная'], gold: ['Golden', 'Золотой', 'Золотая'],
};
const NOUN = { round: ['Moon', 'луна', 'f'], squat: ['Pumpkin', 'тыква', 'f'], pear: ['Pear', 'груша', 'f'], drum: ['Drum', 'барабан', 'm'], bell: ['Bell', 'колокол', 'm'], tall: ['Tower', 'башня', 'f'], gourd: ['Gourd', 'горлянка', 'f'], egg: ['Pebble', 'камушек', 'm'],
  xishi: ['Beauty', 'красавица', 'f'], shipiao: ['Ladle', 'ковшик', 'm'], fanggu: ['Lantern', 'фонарик', 'm'], panhu: ['Dome', 'купол', 'm'], bamboo: ['Bamboo', 'бамбук', 'm'], lotus: ['Lotus', 'лотос', 'm'], duoqiu: ['Bead', 'бусина', 'f'] };
const CUP_NOUN = { tulip: ['Tulip', 'тюльпан', 'm'], bowl: ['Bowl', 'пиала', 'f'], bell: ['Bluebell', 'колокольчик', 'm'], cylinder: ['Cup', 'стаканчик', 'm'], cone: ['Hat', 'шляпка', 'f'],
  round: ['Berry', 'ягодка', 'f'], tall: ['Candle', 'свечка', 'f'], lotus: ['Lotus', 'лотос', 'm'], barrel: ['Barrel', 'бочонок', 'm'] };
export function suggestName(pot) {
  const a = ADJ[pot.clay] || ADJ.zhuni, [en, ru, g] = K.isCup(pot) ? CUP_NOUN[pot.shape] || CUP_NOUN.tulip : NOUN[pot.shape] || NOUN.round;
  const [ae, am, af] = COLOUR_ADJ[pot.colours?.body] || a[(pot.seed || pot.no || 0) % a.length];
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
 * bricks, each a slightly different warm tone, lit on its top edge and shaded under it, set in recessed mortar.
 * Given depth and a light of its own (Dec 10, 2026, the user: the kiln looked unlike the greenhouse): late sun
 * comes in from a window up on the right, off the screen, in a soft shaft with dust drifting in it, and lays the
 * window's round lattice on the bricks to the left, above the handle; the wall darkens toward the far side and where it meets
 * the table; the kiln's glow still breathes behind the pot.
 */
let wallMarkup;
function backdrop() {
  if (wallMarkup) return wallMarkup;
  // The wall never changes. Batch its disjoint rounded bricks by paint so
  // rebuilding the bench does not mount 450 individual SVG rectangles.
  const byColor = new Map();
  let chips = '';
  for (let r = 0; r < 30; r++) {
    for (let c = -1; c < 14; c++) {
      const i = r * 20 + c + 40;
      const x = c * 30 + (r % 2) * 15, y = r * 14;
      const v = rnd(i, 1);
      const col = v < 0.2 ? '#93533A' : v < 0.45 ? '#98563B' : v < 0.7 ? '#9C5A3E' : v < 0.88 ? '#A05D40' : '#955439';
      const brick = `M${x + 2.6} ${y + 1}h24.8a1.6 1.6 0 0 1 1.6 1.6v8.8a1.6 1.6 0 0 1 -1.6 1.6h-24.8a1.6 1.6 0 0 1 -1.6 -1.6v-8.8a1.6 1.6 0 0 1 1.6 -1.6Z`;
      byColor.set(col, (byColor.get(col) || '') + brick);
      if (rnd(i, 2) < 0.35) chips += `<rect x="${x + 3 + rnd(i, 3) * 14}" y="${y + 3 + rnd(i, 4) * 6}" width="${3 + rnd(i, 5) * 6}" height="1.4" rx="0.7"/>`;
      if (rnd(i, 6) < 0.08) chips += `<path d="M${x + 1} ${y + 1 + rnd(i, 7) * 4} l${2 + rnd(i, 8) * 3} -0.6 l0.6 ${2 + rnd(i, 9) * 2}Z"/>`;   // a chipped corner
    }
  }
  const bricks = Array.from(byColor, ([color, d]) => `<path fill="${color}" d="${d}"/>`).join('');
  // dust in the sun, drifting slowly
  let dust = '';
  for (let i = 0; i < 14; i++) {
    const t = rnd(i, 21), x = 330 - t * 250 + rnd(i, 22) * 50, y = 20 + t * 260 + rnd(i, 23) * 40;
    dust += `<circle class="kl-mote" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.6 + rnd(i, 24) * 0.9).toFixed(2)}" fill="#FFE6B8" style="--d:${(9 + rnd(i, 25) * 8).toFixed(1)}s;--dl:${(-rnd(i, 26) * 12).toFixed(1)}s;--dx:${(rnd(i, 27) * 14 - 4).toFixed(1)}px;--dy:${(-6 - rnd(i, 28) * 10).toFixed(1)}px" opacity="${(0.35 + rnd(i, 29) * 0.45).toFixed(2)}"/>`;
  }
  wallMarkup = `<svg class="kl-back" viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs>
      <radialGradient id="klVig" cx="0.55" cy="0.58" r="0.8"><stop offset="0.5" stop-color="#140804" stop-opacity="0"/><stop offset="1" stop-color="#140804" stop-opacity="0.85"/></radialGradient>
      <linearGradient id="klTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140804" stop-opacity="0.8"/><stop offset="0.3" stop-color="#140804" stop-opacity="0"/></linearGradient>
      <linearGradient id="klSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#140804" stop-opacity="0"/><stop offset="0.55" stop-color="#140804" stop-opacity="0"/><stop offset="1" stop-color="#140804" stop-opacity="0.32"/></linearGradient>
      <linearGradient id="klFoot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140804" stop-opacity="0"/><stop offset="1" stop-color="#140804" stop-opacity="0.55"/></linearGradient>
      <linearGradient id="klLit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE2C0" stop-opacity="0.16"/><stop offset="0.22" stop-color="#fff" stop-opacity="0"/><stop offset="0.75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.16"/></linearGradient>
      <pattern id="klLitP" width="30" height="28" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="28" height="12" rx="1.6" fill="url(#klLit)"/><rect x="16" y="15" width="28" height="12" rx="1.6" fill="url(#klLit)"/><rect x="-14" y="15" width="28" height="12" rx="1.6" fill="url(#klLit)"/></pattern>
      <linearGradient id="klShaft" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFB45A" stop-opacity="0.5"/><stop offset="0.6" stop-color="#F09A40" stop-opacity="0.2"/><stop offset="1" stop-color="#FFC070" stop-opacity="0"/></linearGradient>
      <radialGradient id="klSun"><stop offset="0" stop-color="#FFB45A"/><stop offset="0.75" stop-color="#F09A40"/><stop offset="1" stop-color="#E08830" stop-opacity="0.5"/></radialGradient>
      <filter id="klSoft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="0.9"/></filter>
      <filter id="klSofter" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>
      <mask id="klLattice" maskUnits="userSpaceOnUse" x="0" y="0" width="390" height="420">
        <ellipse cx="78" cy="246" rx="50" ry="44" fill="#fff"/>
        <g stroke="#000" stroke-width="4.5"><path d="M53 190 V305 M78 190 V305 M103 190 V305 M20 231 H140 M20 262 H140"/></g>
      </mask>
    </defs>
    <rect width="390" height="420" fill="#5E3020"/>
    ${bricks}
    <g fill="#000" opacity="0.08">${chips}</g>
    <rect width="390" height="420" fill="url(#klLitP)"/>
    <g style="mix-blend-mode:screen">
      <path d="M330 -10 H420 L150 310 L20 290Z" fill="url(#klShaft)" filter="url(#klSofter)"/>
      <g filter="url(#klSoft)"><g transform="translate(78 246) skewX(14) translate(-78 -246)"><rect x="20" y="196" width="118" height="100" fill="url(#klSun)" mask="url(#klLattice)" opacity="0.75"/></g></g>
    </g>
    <rect width="390" height="420" fill="url(#klSide)" transform="translate(390 0) scale(-1 1)"/>
    <rect y="292" width="390" height="56" fill="url(#klFoot)"/>
    <rect width="390" height="420" fill="url(#klVig)"/>
    <rect width="390" height="420" fill="url(#klTop)"/>
  </svg>
  <svg class="kl-back kl-air" viewBox="0 0 390 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><radialGradient id="klWarm" cx="0.5" cy="0.62" r="0.62"><stop offset="0" stop-color="#FFB060" stop-opacity="0.45"/><stop offset="0.45" stop-color="#FF8A40" stop-opacity="0.18"/><stop offset="1" stop-color="#FF8A40" stop-opacity="0"/></radialGradient></defs>
    <rect class="kl-warm" width="390" height="420" fill="url(#klWarm)" style="mix-blend-mode:screen"/>
    <g>${dust}</g>
  </svg>`;
  return wallMarkup;
}

/** The table the pot stands on, across the bottom of the box (390×320): a top in perspective of three long
 *  planks with grain and knots, darker at the back where the wall shades it, the sun from the window lying on
 *  it in a soft patch, a thick front edge with a lit lip, and the pot's soft shadow cast to the right. */
const tableSVG = () => `<svg class="kl-table" viewBox="0 0 390 320" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="klTopW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5E3822"/><stop offset="0.35" stop-color="#86553A"/><stop offset="1" stop-color="#B07A4E"/></linearGradient>
    <linearGradient id="klFrontW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E4228"/><stop offset="1" stop-color="#3A2214"/></linearGradient>
    <radialGradient id="klShadow"><stop offset="0" stop-color="#000" stop-opacity="0.5"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    <radialGradient id="klPatch"><stop offset="0" stop-color="#FFD9A0" stop-opacity="0.38"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient>
    <linearGradient id="klSideT" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity="0.18"/><stop offset="0.25" stop-color="#000" stop-opacity="0"/><stop offset="0.7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.3"/></linearGradient>
  </defs>
  <path d="M-10 246 H400 V284 H-10Z" fill="url(#klTopW)"/>
  <g fill="none" stroke="#3E2414" stroke-width="0.9" opacity="0.55"><path d="M-10 258 C100 257 260 259 400 257.5"/><path d="M-10 271 C120 270 270 272.5 400 270.5"/></g>
  <g fill="none" stroke="#5A3420" stroke-width="0.6" opacity="0.4"><path d="M-10 251 C60 250 150 252.5 230 251 S350 250.5 400 251.5"/><path d="M-10 254.5 C90 254 180 255.5 260 254 S370 254.5 400 255"/><path d="M-10 263.5 C70 262.5 160 265 250 263.5 S360 263 400 264"/><path d="M-10 266.5 C110 266 200 267.5 290 266.5 S380 266 400 267"/><path d="M-10 276 C80 275 190 277.5 280 276 S370 275.5 400 276.5"/><path d="M-10 280 C120 279.5 230 281 330 280 S390 280 400 280.5"/></g>
  <g fill="none" stroke="#4A2A18" stroke-width="0.7" opacity="0.5"><ellipse cx="72" cy="264.5" rx="5" ry="1.6"/><ellipse cx="72" cy="264.5" rx="2.4" ry="0.8"/><ellipse cx="318" cy="276" rx="4" ry="1.3"/></g>
  <g stroke="#3E2414" stroke-width="0.8" opacity="0.5"><path d="M148 258.5 V271 M262 246 V258"/></g>
  <ellipse cx="120" cy="268" rx="110" ry="15" fill="url(#klPatch)" style="mix-blend-mode:screen"/>
  <path d="M-10 246 H400 V284 H-10Z" fill="url(#klSideT)"/>
  <path d="M-10 246 H400" stroke="#2A160C" stroke-width="1.6" opacity="0.7"/>
  <path d="M-10 248 H400" stroke="#000" stroke-width="3" opacity="0.12"/>
  <ellipse cx="190" cy="266" rx="150" ry="11" fill="url(#klShadow)"/>
  <path d="M-10 284 H400 V330 H-10Z" fill="url(#klFrontW)"/>
  <path d="M-10 284 H400" stroke="#D9A070" stroke-width="2"/>
  <path d="M-10 285.6 H400" stroke="#FFE2B8" stroke-width="0.6" opacity="0.35"/>
  <g fill="none" stroke="#2A160C" stroke-width="0.7" opacity="0.35"><path d="M-10 292 C90 291 200 293 400 291.5"/><path d="M-10 308 C120 307 260 309.5 400 307.5"/></g>
  <path d="M-10 300 C100 298 280 302 400 299" stroke="#2A160C" stroke-width="1" opacity="0.5" fill="none"/>
  <path d="M-10 284 H400 V330 H-10Z" fill="url(#klSideT)"/>
</svg>`;

// ------------------------------------------------------------------ the screen

export function kilnSheet(el, ctx) {
  const s = ctx.state;
  const k = K.kilnOf(s);
  if (!k.draft || k.draft.v !== 2) k.draft = K.newDraft();
  if (!k.cupDraft || k.cupDraft.v !== 2) k.cupDraft = K.newDraft('cup');
  let d = k.making === 'cup' ? k.cupDraft : k.draft;
  // a teapot or a cup on the bench: each has a draft of its own, so switching loses nothing
  const cupNow = () => K.isCup(d);
  const SH = () => (cupNow() ? CUP_BODIES : BODIES);
  const shapeIds = () => (cupNow() ? K.CUP_SHAPES : K.SHAPES);
  const clean = (b) => (cupNow() ? cleanCupBody(b) : cleanBody(b));
  const stepsNow = () => STEPS.filter((x) => !cupNow() || !K.NEEDED.includes(x.id));
  const bodyName = (p, v) => (K.isCup(p) ? PART_NAMES.cup : PART_NAMES.body)[v] || 'Ball';
  const tidy = () => {
    d.body = clean(d.body); d.parts = cupNow() ? {} : K.cleanParts(d.parts); d.colours = K.cleanColours(d.colours, cupNow() ? 'cup' : 'pot');
    d.marks = d.marks || []; d.stamps = d.stamps || []; d.bands = d.bands || [];
    d.seal = d.seal || { shape: 'square', ch: null };
    if (!d.seal.ch) d.seal.ch = sealInitial(s);
    if (!SH()[d.shape]) d.shape = cupNow() ? 'tulip' : 'round';
    d.texture = K.textureOf(d);
    if (d.step === 'pull') d.step = 'shape';
    if (d.step === 'seal') d.step = 'fire';
    if (!stepsNow().some((x) => x.id === d.step)) d.step = 'shape';
  };
  tidy();
  let brush = 1, ink = 'cherry', carve = false, stamp = null, band = null, stampSize = 0.8, sel = null; let lastStamp = K.STAMPS[0], lastBand = K.BANDS[0];
  let part = 'body';          // the part the Colour step paints
  let zoom = { z: 1, x: 0, y: 0 };   // the Decorate step's view: zoom and the viewBox's corner
  let order = [];             // what was added while decorating, in turn ('m' a mark, 's' a stamp), so Undo takes the last
  let view = 'bench';         // bench | open | passport | shelf
  let pot = null;             // the pot open in the passport
  let flipped = false;
  let bubbleTimer = 0;
  let diceBack = null;        // what the pot was before the die, for its undo arrow
  let geo = null;             // where the body lies in the 80×64 box, for a finger on it
  const spoke = {};
  const robe = BY_ID.robe[s.outfit.robe] || BY_ID.robe.saffron;

  el.innerHTML = `<div class="kl-room">
    <div class="kl-head"><div class="cl-title">${t('Potter’s kiln')}</div>
      <button class="kl-shelfb" data-shelf aria-label="${t('Your teapots and bowls')}">${SHELF}</button>
      <div class="kl-zen">${COIN}<span class="zen-n"></span></div>
      <button class="cl-close" data-close aria-label="${t('Close')}">${X}</button></div>
    <div class="kl-main"></div>
  </div>`;
  const main = el.querySelector('.kl-main');
  const zenEl = el.querySelector('.zen-n');
  const save = () => ctx.save();
  const kilnState = () => (k.firing ? (K.ready(s, Date.now()) ? 'ready' : 'firing') : 'idle');
  const draftPot = () => ({ kind: d.kind, shape: d.shape, texture: d.texture, body: d.body, clay: d.clay, parts: d.parts, colours: d.colours, marks: d.marks, stamps: d.stamps, bands: d.bands, seal: d.seal });
  const bodyHex = () => (d.colours.body ? rawGlaze(d.colours.body) : CLAY[d.clay].raw);
  const has = (p) => p === 'body' || (p === 'inside' ? cupNow() : p === 'knob' ? !!d.parts.lid : !!d.parts[p]);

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

  const steps = () => `<div class="kl-steps${cupNow() ? ' cup' : ''}" role="tablist">${stepsNow().map((x) => {
    const need = K.NEEDED.includes(x.id) && !d.parts[x.id];
    return `<button role="tab" class="kl-stepb${d.step === x.id ? ' on' : ''}${need ? ' need' : ''}" data-step="${x.id}" aria-selected="${d.step === x.id}">${x.icon}<span>${t(x.name)}</span></button>`;
  }).join('')}</div>`;

  /** A card: the pot as it would be with this choice. A spout's or a handle's card shows the whole pot with
   *  that part in full and the rest faded (coming in close cut arches and rings off, the experts' review);
   *  a lid's and a knob's come in close on it, so they can be told apart; a body's shows the whole pot. */
  function card(attr, on, p, label, which) {
    const r = kilnPot({ ...draftPot(), marks: [], stamps: [], bands: [], ...p }, { raw: true, fit: 'tight' });
    let vb = '0 0 80 64';
    if (which === 'spout' || which === 'handle') {
      const shapes = r.shapes.replace(`<g class="kp-${which}">`, `<g class="kp-${which} kp-focus">`);
      return `<button class="kl-opt${on ? ' on' : ''}" ${attr} aria-pressed="${on}"><svg class="fx" viewBox="${vb}" aria-hidden="true">${shapes}</svg><span>${t(label)}</span></button>`;
    }
    const box = which && which !== 'body' ? r.partBox[which === 'knob' ? 'lid' : which] : null;
    if (box) {
      const [x0, y0, x1, y1] = box;
      let w = Math.max(x1 - x0, (y1 - y0) * 1.25) * 1.3, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      if (which === 'knob') { w = Math.max(18, (x1 - x0) * 0.9); cy = y0 + w * 0.32; }
      w = Math.max(which === 'knob' ? 18 : 30, Math.min(80, w));
      if (which === 'spout') cx += w * 0.06;
      if (which === 'handle') cx -= w * 0.06;
      vb = `${n2(cx - w / 2)} ${n2(cy - w * 0.4)} ${n2(w)} ${n2(w * 0.8)}`;
    }
    return `<button class="kl-opt${on ? ' on' : ''}" ${attr} aria-pressed="${on}"><svg viewBox="${vb}" aria-hidden="true">${r.shapes}</svg><span>${t(label)}</span></button>`;
  }
  function carousel(which) {
    const list = which === 'body' ? shapeIds() : which === 'texture' ? K.TEXTURES : K.PARTS[which];
    const cards = list.map((v) => {
      if (which === 'texture') return card(`data-texture="${v}"`, d.texture === v, { texture: v, colours: {}, parts: { ...d.parts, spout: null, handle: null } }, TEXTURE_NAMES[v], 'body');
      if (which === 'body') return card(`data-shape="${v}"`, d.shape === v, { shape: v, body: { ...SH()[v] } }, bodyName(d, v), 'body');
      return card(`data-part="${which}" data-v="${v}"`, d.parts[which] === v, { parts: { ...d.parts, [which]: v } }, PART_NAMES[which][v], which);
    }).join('');
    return `<div class="kl-label">${t(which === 'body' && cupNow() ? 'Cup shape' : PART_TITLE[which])}</div><div class="kl-cards${which === 'body' || which === 'texture' ? ' four' : ''}" data-for="${which}">${cards}</div>`;
  }
  const reshaped = () => JSON.stringify(d.body) !== JSON.stringify({ r: SH()[d.shape].r, h: SH()[d.shape].h });
  const nextStep = () => { const l = stepsNow(), i = l.findIndex((x) => x.id === d.step); return l[i + 1]; };
  const next = () => { const n = nextStep(); return n ? `<button class="kl-next" data-step="${n.id}">${t('Next: {s}', { s: t(n.name) })} ›</button>` : ''; };

  function panel() {
    switch (d.step) {
      case 'shape':
        return `<div class="kl-kind" role="tablist"><button class="${cupNow() ? '' : 'on'}" data-kind="pot" aria-selected="${!cupNow()}">${t('Teapot')}</button><button class="${cupNow() ? 'on' : ''}" data-kind="cup" aria-selected="${cupNow()}">${t('Tea bowl')}</button></div>
          <div class="kl-label">${t('Pick a lump of clay')}</div><div class="kl-lumps">${Object.entries(K.CLAYS).map(([id, c]) => `<button class="kl-lump${d.clay === id ? ' on' : ''}" data-clay="${id}"><i style="--c:${CLAY[id].raw}"></i><span>${t(c.name)}</span></button>`).join('')}</div>
          ${carousel('body')}${carousel('texture')}<p class="kl-tip">${t('Drag a side of the pot out or in. Drag the top up to make it taller.')}</p>
          ${reshaped() ? `<button class="kl-small wide" data-reshape>${t('Back to the {s} shape', { s: t(bodyName(d, d.shape)).toLowerCase() })}</button>` : ''}
          <p class="kl-note">${t('Raw clay is pale. The kiln darkens it.')}</p>${next()}`;
      case 'spout': return carousel('spout') + next();
      case 'handle': return carousel('handle') + next();
      case 'lid': return carousel('lid') + (d.parts.lid ? carousel('knob') + `<div class="kl-twin"><button class="kl-small" data-paint="lid">${t('Lid colour ›')}</button><button class="kl-small" data-paint="knob">${t('Knob colour ›')}</button></div>` : '') + next();
      case 'colour': return colourTools() + next();
      case 'decor': return decorTools() + next();
      case 'fire': return firePanel();
    }
    return '';
  }

  const sq = (c, cls = '') => `<span class="kl-sw${cls}" style="--c:${c}"></span>`;
  const swatch = (id) => (id === 'gold' ? sq(COLOURS.gold, ' gold') : sq(COLOURS[id]));

  function colourTools() {
    if (!has(part)) part = 'body';
    const parts = K.colourParts(d).filter(has);
    const cur = d.colours[part] || null;
    const chips = parts.map((p) => `<button class="kl-chip${part === p ? ' on' : ''}" data-cpart="${p}">${d.colours[p] ? swatch(d.colours[p]) : `<span class="kl-sw clay" style="--c:${CLAY[d.clay].raw}"></span>`}<span>${t(cupNow() && p === 'body' ? 'Outside' : PART_TITLE[p])}</span></button>`).join('');
    const clay = `<button class="kl-tool${!cur ? ' on' : ''}" data-colour="" aria-label="${t('Bare clay')}"><span class="kl-sw clay" style="--c:${CLAY[d.clay].raw}"></span></button>`;
    const cols = K.COLOUR_IDS.map((id) => `<button class="kl-tool${cur === id ? ' on' : ''}" data-colour="${id}" aria-label="${t(COLOUR_NAMES[id])}">${swatch(id)}</button>`).join('');
    return `<div class="kl-label">${t(cupNow() ? 'What to paint: tap outside or inside, here or on the bowl' : 'What to paint: tap a part here or on the pot')}</div><div class="kl-chips">${chips}</div>
      <div class="kl-label">${t('Its colour')}</div><div class="kl-grid">${clay}${cols}</div>
      ${parts.length > 1 ? `<button class="kl-small wide" data-allcolour>${t(cupNow() ? 'This colour inside and out' : 'This colour on the whole pot')}</button>` : ''}
      <p class="kl-note">${cupNow() ? `${t('A light inside shows the tea’s colour.')} ` : ''}${t('Raw glaze is soft and pale. The kiln makes it bright and glossy.')}</p>`;
  }

  function decorTools() {
    const base = bodyHex();
    const sizes = K.BRUSHES.map((w, i) => `<button class="kl-tool${!stamp && !band && !carve && brush === i ? ' on' : ''}" data-brush="${i}" aria-label="${t('Brush')} ${i + 1}"><i class="kl-dot" style="width:${4 + i * 4}px;height:${4 + i * 4}px;background:${ink === 'gold' ? '#E9B53A' : COLOURS[ink]}"></i></button>`).join('');
    const carveB = `<button class="kl-tool${carve ? ' on' : ''}" data-carve aria-label="${t('Carving')}"><svg viewBox="0 0 30 30" width="30" height="30"><rect width="30" height="30" rx="7" fill="${base}"/><path d="M8 20 C12 16 16 13 22 10" stroke="#00000055" stroke-width="2.6" fill="none" stroke-linecap="round" transform="translate(-0.5 -0.5)"/><path d="M8 20 C12 16 16 13 22 10" stroke="#ffffff99" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>`;
    const cols = K.COLOUR_IDS.map((id) => `<button class="kl-tool${!carve && ink === id ? ' on' : ''}" data-ink="${id}" aria-label="${t(COLOUR_NAMES[id])}">${swatch(id)}</button>`).join('');
    const stampC = carve ? null : ink;
    const bands = K.BANDS.map((id) => `<button class="kl-tool${band === id ? ' on' : ''}" data-band="${id}" aria-label="${t(BAND_NAMES[id])}"><svg viewBox="-9 -9 18 18" width="30" height="30"><defs><clipPath id="kbc${id}"><rect x="-9" y="-9" width="18" height="18" rx="4"/></clipPath></defs><rect x="-9" y="-9" width="18" height="18" rx="4" fill="${base}"/><g clip-path="url(#kbc${id})">${bandMark({ k: id, y: 0, s: 1.4, c: stampC }, base)}</g></svg></button>`).join('');
    const stamps = K.STAMPS.map((id) => `<button class="kl-tool${stamp === id ? ' on' : ''}" data-stamp="${id}" aria-label="${t(STAMP_NAMES[id])}"><svg viewBox="-9 -9 18 18" width="30" height="30"><rect x="-9" y="-9" width="18" height="18" rx="4" fill="${base}"/>${stampMark({ k: id, x: 0, y: 0, s: 1, c: stampC }, base)}</svg></button>`).join('');
    // three tools, one at a time (all of them in one long list read as a wall, the experts' review);
    // the colours (and carving) are shared above them
    const tool = band ? 'band' : stamp ? 'stamp' : 'brush';
    const tab = (id, label) => `<button class="${tool === id ? 'on' : ''}" data-tool="${id}" aria-selected="${tool === id}">${t(label)}</button>`;
    const thing = cupNow() ? 'bowl' : 'pot';
    const size = `<div class="kl-size"><span>${t('Size')}</span><input type="range" min="${K.STAMP_SIZE[0]}" max="${K.STAMP_SIZE[1]}" step="0.1" value="${stampSize}" data-stampsize aria-label="${t('Stamp size')}"><svg class="kl-sizeprev" viewBox="-14 -14 28 28" width="44" height="44"><defs><clipPath id="klszc"><circle r="13"/></clipPath></defs><circle r="13" fill="${base}"/><g class="kl-sizeg" clip-path="url(#klszc)">${band ? bandMark({ k: band, y: 0, s: stampSize, c: stampC }, base) : stampMark({ k: stamp || 'plum', x: 0, y: 0, s: stampSize, c: stampC }, base)}</g></svg></div>`;
    const body = tool === 'brush'
      ? `<div class="kl-row">${sizes}</div><p class="kl-hint">${t('Draw with a finger. Spread two fingers or tap ＋ to zoom in.')}</p>`
      : tool === 'stamp'
        ? `<div class="kl-stamps">${stamps}</div>${size}<p class="kl-hint">${t(`Pick a stamp. Drag it on the ${thing}, pull its gold corner to turn or resize it.`)}</p>`
        : `<div class="kl-stamps six">${bands}</div>${size}<p class="kl-hint">${t(`Tap the ${thing} where the band goes round.`)}</p>`;
    return `<div class="kl-kind" role="tablist">${tab('brush', 'Brush')}${tab('stamp', 'Stamps')}${tab('band', 'Bands')}</div>
      <div class="kl-grid">${cols}${carveB}</div>${body}`;
  }

  function sealTools() {
    const raw = bodyHex();
    const nick = [...displayName(s)][0]?.toUpperCase() || '';
    const chars = [...new Set([...(nick ? [nick] : []), ...K.SEAL_CHARS])];
    return `<div class="kl-label">${t('Its outline')}</div><div class="kl-row">${K.SEAL_SHAPES.map((sh) => `<button class="kl-tool${d.seal.shape === sh ? ' on' : ''}" data-sealshape="${sh}" aria-label="${t(SEAL_NAMES[sh])}"><svg viewBox="-11 -11 22 22" width="32" height="32"><rect x="-11" y="-11" width="22" height="22" rx="5" fill="${raw}"/>${sealShapes({ shape: sh, ch: '' }, raw)}</svg></button>`).join('')}</div>
      <div class="kl-label">${t('What’s in it')}</div><div class="kl-row">${chars.map((c) => `<button class="kl-char${d.seal.ch === c ? ' on' : ''}" data-sealch="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <button class="kl-press${d.sealed ? ' done' : ''}" data-press><svg viewBox="0 0 44 44" width="44" height="44"><circle cx="22" cy="22" r="19" fill="none" stroke="#ffffff22" stroke-width="4"/><circle class="kl-ring" cx="22" cy="22" r="19" fill="none" stroke="#F3C878" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${d.sealed ? 0 : 100}" transform="rotate(-90 22 22)"/></svg><span>${d.sealed ? t('Pressed. Change it to press again.') : t('Hold to press the seal')}</span></button>`;
  }

  function firePanel() {
    const lack = K.missing(d);
    if (lack.length) {
      return `<p class="kl-tip">${t('A teapot needs a spout, a handle and a lid.')}</p>${lack.map((p) => `<button class="kl-nudge" data-step="${p}">${t({ spout: 'Add a spout ›', handle: 'Add a handle ›', lid: 'Add a lid ›' }[p])}</button>`).join('')}`;
    }
    const why = K.cantFire(s, Date.now());
    const price = zen(K.firePrice());
    const btn = why === 'busy' ? `<div class="kl-firebtn static">${t('The kiln is busy. This one waits its turn.')}</div>`
      : why === 'full' ? `<div class="kl-firebtn static">${t('Your shelf is full. Let a teapot go first.')}</div>`
        : why === 'zen' ? `<div class="kl-firebtn static">${LOCK} ${t('Not enough zen yet')} · ${price}</div>`
          : `<button class="kl-firebtn" data-fire>${t('Into the kiln · {n}', { n: price })}</button>`;
    return `<div class="kl-label">${t('Your seal on the base')}</div>${sealTools()}
      ${btn}<p class="kl-note">${t('It fires for a minute. Bare clay comes out darker, and sometimes the kiln plays a joke.')}</p>`;
  }

  // ---------------------------------------------------------- the pot on the bench

  // ---------------------------------------------------------- a stamp held like a sticker
  // (Dec 10, 2026, the user: "pick one, then move it like a sticker and set its size"): picking a stamp puts it
  // on the pot in a frame; a finger drags it, its gold corner (or two fingers, or the slider) sizes it, its red
  // corner takes it off, a colour recolours it; a tap away lets it go, a tap on another stamp holds that one.
  const held = () => (d.step === 'decor' && stamp && sel != null && d.stamps[sel] ? d.stamps[sel] : null);
  const STAMP_R = 7.6;   // a stamp's half-width at size 1, in the body's units
  /** Where the held stamp's frame, corner and cross lie, in the box's units. */
  const WORDS = ['tea', 'zen'];   // characters: never mirrored
  function selGeo() {
    const m = held();
    if (!m || !geo) return null;
    const cx = geo.ox + m.x * geo.k, cy = geo.oy + m.y * geo.k, R = STAMP_R * m.s * geo.k, u = 1 / zoom.z;
    const a = ((m.r || 0) * Math.PI) / 180, at = (dx, dy) => [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)];
    return { cx, cy, R, u, r: m.r || 0, size: at(R, R), del: at(R, -R), flip: WORDS.includes(m.k) ? null : at(-R, -R) };
  }
  function selShapes() {
    const g = selGeo();
    if (!g) return '';
    const { cx, cy, R, u } = g, [hx, hy] = [cx + R, cy + R], [dx, dy] = [cx + R, cy - R], [fx, fy] = [cx - R, cy - R];
    const N = (v) => n2(v);
    const flip = g.flip ? `<circle cx="${N(fx)}" cy="${N(fy)}" r="${N(2.3 * u)}" fill="#5E9C82" stroke="#FFF6E4" stroke-width="${N(0.35 * u)}"/>
      <path d="M${N(fx)} ${N(fy - 1.2 * u)} V${N(fy + 1.2 * u)} M${N(fx - 0.4 * u)} ${N(fy - 0.7 * u)} L${N(fx - 1.3 * u)} ${N(fy)} L${N(fx - 0.4 * u)} ${N(fy + 0.7 * u)}Z M${N(fx + 0.4 * u)} ${N(fy - 0.7 * u)} L${N(fx + 1.3 * u)} ${N(fy)} L${N(fx + 0.4 * u)} ${N(fy + 0.7 * u)}" fill="#FFF6E4" stroke="#FFF6E4" stroke-width="${N(0.3 * u)}" stroke-linejoin="round" stroke-linecap="round"/>` : '';
    return `<g class="kl-sel" pointer-events="none"${g.r ? ` transform="rotate(${n1(g.r)} ${N(cx)} ${N(cy)})"` : ''}>${flip}
      <rect x="${N(cx - R)}" y="${N(cy - R)}" width="${N(2 * R)}" height="${N(2 * R)}" rx="${N(1.2 * u)}" fill="none" stroke="#2B2420" stroke-opacity="0.35" stroke-width="${N(0.9 * u)}"/>
      <rect x="${N(cx - R)}" y="${N(cy - R)}" width="${N(2 * R)}" height="${N(2 * R)}" rx="${N(1.2 * u)}" fill="none" stroke="#FFF6E4" stroke-width="${N(0.45 * u)}" stroke-dasharray="${N(1.6 * u)} ${N(1.1 * u)}"/>
      <circle cx="${N(hx)}" cy="${N(hy)}" r="${N(2.5 * u)}" fill="#F2B652" stroke="#4A2E1E" stroke-width="${N(0.35 * u)}"/>
      <path d="M${N(hx - 1.1 * u)} ${N(hy - 1.1 * u)} L${N(hx + 1.1 * u)} ${N(hy + 1.1 * u)} M${N(hx + 1.1 * u)} ${N(hy + 0.1 * u)} V${N(hy + 1.1 * u)} H${N(hx + 0.1 * u)} M${N(hx - 1.1 * u)} ${N(hy - 0.1 * u)} V${N(hy - 1.1 * u)} H${N(hx - 0.1 * u)}" fill="none" stroke="#4A2E1E" stroke-width="${N(0.35 * u)}" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${N(dx)}" cy="${N(dy)}" r="${N(2.3 * u)}" fill="#C8452E" stroke="#FFF6E4" stroke-width="${N(0.35 * u)}"/>
      <path d="M${N(dx - 0.85 * u)} ${N(dy - 0.85 * u)} L${N(dx + 0.85 * u)} ${N(dy + 0.85 * u)} M${N(dx + 0.85 * u)} ${N(dy - 0.85 * u)} L${N(dx - 0.85 * u)} ${N(dy + 0.85 * u)}" stroke="#FFF6E4" stroke-width="${N(0.4 * u)}" stroke-linecap="round"/>
    </g>`;
  }
  /** A turn in whole degrees, 0–359, caught at upright and the quarters when within 6°. */
  function snapTurn(r) {
    let v = ((Math.round(r) % 360) + 360) % 360;
    for (const q of [0, 90, 180, 270, 360]) if (Math.abs(v - q) < 6) v = q % 360;
    return v || undefined;
  }
  /** The stamp under a point in the body's units, the topmost first. */
  function stampAt(x, y) {
    for (let i = d.stamps.length - 1; i >= 0; i--) {
      const m = d.stamps[i];
      if (Math.abs(x - m.x) < Math.max(4, STAMP_R * m.s) && Math.abs(y - m.y) < Math.max(4, STAMP_R * m.s)) return i;
    }
    return null;
  }
  /** A new stamp in the middle of what's in view, held. */
  function addStamp(kind, at) {
    if (K.points(d) >= K.MAX_POINTS) { ctx.toast(t(cupNow() ? 'This bowl is full of patterns.' : 'This teapot is full of patterns.')); return; }
    let [x, y] = at || [0, -d.body.h * 0.5];
    if (!at && zoom.z > 1 && geo) { x = (zoom.x + 40 / zoom.z - geo.ox) / geo.k; y = (zoom.y + 32 / zoom.z - geo.oy) / geo.k; }
    d.stamps.push({ k: kind, x: n1(x), y: n1(y), s: stampSize, c: carve ? null : ink }); order.push('s');
    sel = d.stamps.length - 1;
    S.play('lidTok', 0.8); P.haptic('light'); setPot(); save();
  }
  function dropStamp(i) {
    d.stamps.splice(i, 1);
    const j = order.lastIndexOf('s'); if (j >= 0) order.splice(j, 1);
    sel = null; S.play('plop', 0.45); P.haptic('light'); setPot(); save();
  }

  /** The pot's shapes; keeps where the body lies, for the finger. */
  function potShapes() {
    const r = kilnPot(draftPot(), { raw: true, fit: 'fixed', pick: d.step === 'colour' ? part : null });
    geo = r;
    return r.shapes;
  }
  const showBase = () => d.step === 'fire' && !d.sealed && !K.missing(d).length;
  const viewBox = () => (d.step === 'decor' && zoom.z > 1 ? `${n2(zoom.x)} ${n2(zoom.y)} ${n2(80 / zoom.z)} ${n2(64 / zoom.z)}` : '0 0 80 64');
  function stageInner() {
    if (showBase()) return `<div class="kl-stage base"><svg class="kl-pot" viewBox="0 0 80 64">${sealedBase()}</svg></div>`;
    const deco = d.step === 'decor';
    return `<div class="kl-stage${deco ? ' paint' : ''}${deco && zoom.z > 1 ? ' zoomed' : ''}"><svg class="kl-pot" viewBox="${viewBox()}">${potShapes()}${selShapes()}</svg>
</div>
      ${deco ? `<div class="kl-corner"><button class="kl-icon" data-undo aria-label="${t('Undo')}">${UNDO}</button><button class="kl-icon" data-clear aria-label="${t('Clear')}">${TRASH}</button></div>
        <div class="kl-zoom"><button class="kl-icon" data-zoom="1" aria-label="${t('Closer')}">${PLUS}</button><button class="kl-icon" data-zoom="-1" aria-label="${t('Further')}">${MINUS}</button></div>`
        : d.step !== 'fire' ? `<button class="kl-die" data-dice aria-label="${t('Surprise me')}">${DIE}</button><button class="kl-icon kl-dieback" data-dieback aria-label="${t('Undo')}">${UNDO}</button>` : ''}`;
  }
  /** The base, turned up: the seal pressed, or a faint outline of where it'll go. */
  const sealedBase = () => baseShapes(draftPot(), { raw: true, sealed: d.sealed })
    ;

  function bench() {
    view = 'bench';
    main.innerHTML = scene(stageInner()) + steps() + `<div class="kl-panel">${panel()}</div>`;
    hookStage();
    if (d.step === 'fire') hookPress();
    hookSize();
    const on = main.querySelector('.kl-stepb.on');
    if (on) on.parentNode.scrollLeft = on.offsetLeft - on.parentNode.clientWidth / 2 + on.clientWidth / 2;
    main.querySelectorAll('.kl-carousel').forEach((c) => { const o = c.querySelector('.kl-opt.on'); if (o) c.scrollLeft = o.offsetLeft - c.clientWidth / 2 + o.clientWidth / 2; });
  }

  /** Redraws the pot after a change, with the part's own landing. */
  function setPot(anim) {
    const svg = main.querySelector('.kl-pot');
    if (!svg) return;
    if (!!main.querySelector('.kl-stage.base') !== showBase()) { const st = main.querySelector('.kl-stage'); st.outerHTML = stageInner().replace(/<button class="kl-die"[\s\S]*$/, ''); hookStage(); return; }
    svg.innerHTML = showBase() ? sealedBase() : potShapes() + selShapes();
    svg.setAttribute('viewBox', showBase() ? '0 0 80 64' : viewBox());
    main.querySelector('.kl-stage')?.classList.toggle('zoomed', d.step === 'decor' && zoom.z > 1);
    if (!anim || still()) return;
    svg.classList.remove('a-body', 'a-spout', 'a-handle', 'a-lid', 'a-knob', 'a-slap', 'a-paint');
    void svg.getBoundingClientRect();
    svg.classList.add(`a-${anim}`);
    if (anim === 'spout' || anim === 'handle') crumbs(anim);
  }
  /** Three crumbs of clay fly off where a part sticks on. */
  function crumbs(which) {
    const st = main.querySelector('.kl-stage');
    if (!st) return;
    for (let i = 0; i < 3; i++) {
      const c = document.createElement('i');
      c.className = 'kl-crumb';
      c.style.left = which === 'spout' ? '72%' : '24%';
      c.style.top = `${46 + i * 7}%`;
      c.style.setProperty('--dx', `${(which === 'spout' ? 1 : -1) * (10 + i * 8)}px`);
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
    if (d.step === 'fire') hookPress();
    hookSize();
    const strip = main.querySelector('.kl-steps');
    if (strip) strip.querySelectorAll('.kl-stepb').forEach((b) => b.classList.toggle('need', K.NEEDED.includes(b.dataset.step) && !d.parts[b.dataset.step]));
  }

  function pickShape(v, { quiet = false } = {}) {
    // a shape with a texture of its own brings it; leaving one drops it; any other texture stays
    const B = SH();
    if (B[v].tex) d.texture = B[v].tex;
    else if (d.texture === B[d.shape]?.tex) d.texture = 'none';
    d.shape = v; d.body = { r: [...B[v].r], h: B[v].h };
    setPot('body');
    if (!quiet) { S.play('plop', 0.7); P.haptic('medium'); say(`${cupNow() ? 'cup' : 'body'}:${v}`); }
    save();
  }
  function pickPart(which, v, { quiet = false } = {}) {
    if (d.parts[which] === v) return;
    const fresh = !d.parts[which];
    d.parts[which] = v;
    // a new part on a coloured pot takes the body's colour, not bare clay (it read as unfinished)
    if (fresh && d.colours.body) {
      if (!d.colours[which] && which !== 'knob') d.colours[which] = d.colours.body;
      if (which === 'lid' && !d.colours.knob) d.colours.knob = d.colours.body;
    }
    setPot(which);
    if (!quiet) {
      S.play(which === 'lid' ? 'lidTok' : 'pop', 1);
      P.haptic('light');
      say(`${which}:${v}`);
    }
    save();
  }

  function goStep(id) {
    if (d.step === id) return;
    d.step = id; zoom = { z: 1, x: 0, y: 0 }; diceBack = null; sel = null; P.haptic('light'); save(); bench();
  }

  // ---------------------------------------------------------- touches on the pot

  /** A point on the screen in the box's units (through the zoom), and in the body's own. */
  const toBox = (svg, e) => { const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); };
  const toBody = (q) => [(q.x - geo.ox) / geo.k, (q.y - geo.oy) / geo.k];

  function hookStage() {
    const st = main.querySelector('.kl-stage');
    if (!st) return;
    const svg = st.querySelector('svg');
    const ptrs = new Map();
    let down = null, cur = null, sm = null, pull = null, pinch = null, raf = 0, drag = null;
    const drawLive = () => { const g = svg.querySelector('.kp-live'); if (g) g.innerHTML = cur ? markShapes(cur, bodyHex(), true) : ''; };
    const redraw = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; setPot(); }); };
    const mid = () => { const [a, b] = [...ptrs.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, dist: Math.hypot(a.x - b.x, a.y - b.y) }; };

    st.onpointerdown = (e) => {
      if (d.step === 'fire') return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { st.setPointerCapture(e.pointerId); } catch { /* a synthetic or ended pointer */ }
      if (d.step === 'decor' && ptrs.size === 2 && held()) {
        // two fingers on a held stamp: they size it
        drag = null; down = null;
        const [a, b] = [...ptrs.values()];
        pinch = { sticker: true, d0: Math.max(20, mid().dist), s0: held().s, a0: Math.atan2(b.y - a.y, b.x - a.x), r0: held().r || 0 };
        return;
      }
      if (d.step === 'decor' && ptrs.size === 2) {
        // two fingers: no stroke, a pinch and a pan
        cur = null; drawLive();
        const m = mid(), q = toBox(svg, { clientX: m.x, clientY: m.y });
        pinch = { d0: Math.max(20, m.dist), z0: zoom.z, q };
        return;
      }
      if (ptrs.size > 1) return;
      down = { x: e.clientX, y: e.clientY, t: performance.now(), target: e.target };
      if (d.step === 'shape') {
        const [bx, by] = toBody(toBox(svg, e));
        pull = { bx, by, side: bx < 0 ? -1 : 1, body: { r: [...d.body.r], h: d.body.h }, heard: false };
        e.preventDefault(); return;
      }
      if (d.step === 'decor' && stamp) {
        e.preventDefault();
        const q = toBox(svg, e), [x, y] = toBody(q), g = selGeo();
        const near = (p, r) => g && Math.hypot(q.x - p[0], q.y - p[1]) < r * g.u;
        if (near(g?.del, 4.2)) { dropStamp(sel); down = null; return; }
        if (g?.flip && near(g.flip, 4.2)) { held().f = !held().f || undefined; S.play('pop', 0.5); P.haptic('light'); setPot(); save(); down = null; return; }
        const sizing = near(g?.size, 4.6);
        const i = sizing ? sel : stampAt(x, y);
        if (i != null) {
          const m = d.stamps[i];
          if (sel !== i) { sel = i; stamp = lastStamp = m.k; stampSize = m.s; setPot(); }
          drag = { i, sizing, x0: x, y0: y, mx: m.x, my: m.y, s0: m.s, d0: Math.max(1, Math.hypot(x - m.x, y - m.y)), a0: Math.atan2(y - m.y, x - m.x), r0: m.r || 0 };
        }
        return;
      }
      if (d.step !== 'decor' || band) return;
      e.preventDefault();
      if (K.points(d) >= K.MAX_POINTS) { ctx.toast(t(cupNow() ? 'This bowl is full of patterns.' : 'This teapot is full of patterns.')); down = null; return; }
      const [x, y] = toBody(toBox(svg, e));
      sm = [x, y];
      cur = { t: carve ? 'carve' : 'paint', c: carve ? null : ink, w: K.BRUSHES[brush], p: [n1(x), n1(y)] };
      drawLive();
    };
    st.onpointermove = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch?.sticker && ptrs.size === 2) {
        const m = held();
        if (m) {
          const [a, b] = [...ptrs.values()];
          m.s = n1(Math.max(K.STAMP_SIZE[0], Math.min(K.STAMP_SIZE[1], pinch.s0 * mid().dist / pinch.d0))); stampSize = m.s;
          m.r = snapTurn(pinch.r0 + (Math.atan2(b.y - a.y, b.x - a.x) - pinch.a0) * 180 / Math.PI);
          redraw();
        }
        return;
      }
      if (drag) {
        const [x, y] = toBody(toBox(svg, e)), m = d.stamps[drag.i];
        if (!m) return;
        if (drag.sizing) {
          // the gold corner turns it and sizes it at once, as a sticker's does
          m.s = n1(Math.max(K.STAMP_SIZE[0], Math.min(K.STAMP_SIZE[1], drag.s0 * Math.hypot(x - m.x, y - m.y) / drag.d0))); stampSize = m.s;
          m.r = snapTurn(drag.r0 + (Math.atan2(y - m.y, x - m.x) - drag.a0) * 180 / Math.PI);
        } else {
          m.x = n1(Math.max(-geo.maxR, Math.min(geo.maxR, drag.mx + x - drag.x0)));
          m.y = n1(Math.max(-geo.h, Math.min(0, drag.my + y - drag.y0)));
        }
        drag.moved = true; redraw(); return;
      }
      if (pinch && ptrs.size === 2) {
        const m = mid(), r = svg.getBoundingClientRect();
        zoom.z = Math.max(1, Math.min(4, pinch.z0 * m.dist / pinch.d0));
        const w = 80 / zoom.z, h = 64 / zoom.z;
        zoom.x = pinch.q.x - ((m.x - r.left) / r.width) * w;
        zoom.y = pinch.q.y - ((m.y - r.top) / r.height) * h;
        clampZoom(); setPot(); return;
      }
      if (pull) {
        const [bx, by] = toBody(toBox(svg, e));
        d.body = pullBody(pull.body, pull.by, (bx - pull.bx) * pull.side, by - pull.by, clean);
        if (!pull.heard && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) { pull.heard = true; S.play('plop', 0.35); P.haptic('light'); }
        redraw(); return;
      }
      if (!cur) return;
      const [x, y] = toBody(toBox(svg, e));
      // a lazy brush: the line follows the finger a little behind, so a shaky hand still draws smooth
      sm = [sm[0] + (x - sm[0]) * 0.4, sm[1] + (y - sm[1]) * 0.4];
      const n = cur.p.length;
      if (Math.hypot(sm[0] - cur.p[n - 2], sm[1] - cur.p[n - 1]) < 0.9 / zoom.z) return;
      if (K.points(d) + n / 2 >= K.MAX_POINTS) return;
      cur.p.push(n1(sm[0]), n1(sm[1]));
      drawLive();
    };
    st.onpointerup = st.onpointercancel = (e) => {
      if (!ptrs.has(e.pointerId)) return;
      ptrs.delete(e.pointerId);
      if (pinch) { if (ptrs.size === 0) { if (pinch.sticker) { save(); refreshPanel(); } pinch = null; down = null; } return; }
      if (drag) { const moved = drag.moved; drag = null; down = null; if (moved) { save(); refreshPanel(); } return; }
      if (pull) {
        const moved = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8;
        if (moved) { pull = null; save(); S.play('plop', 0.4); P.haptic('light'); say('pull'); refreshPanel(); down = null; return; }
        d.body = pull.body; pull = null;   // only a tap: the body as it was, and the tap below
      }
      if (cur) {
        const [x, y] = toBody(toBox(svg, e));
        const n = cur.p.length;
        if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) > 0.3) cur.p.push(n1(x), n1(y));
        d.marks.push(cur); order.push('m'); cur = null;
        setPot(); save(); down = null; return;
      }
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      const target = down.target; down = null;
      if (d.step === 'decor') {
        if (band && Math.hypot(dx, dy) < 10) {
          if (d.bands.length >= K.MAX_BANDS) { ctx.toast(t('Eight bands is plenty.')); return; }
          const [, y] = toBody(toBox(svg, e));
          d.bands.push({ k: band, y: n1(y), s: stampSize, c: carve ? null : ink }); order.push('b');
          S.play('pop', 0.7); P.haptic('light'); setPot(); save(); return;
        }
        if (stamp && Math.hypot(dx, dy) < 10) {
          // a tap away lets the held stamp go; with none held, it presses a new one there
          if (sel != null) { sel = null; setPot(); return; }
          addStamp(stamp, toBody(toBox(svg, e)));
        }
        return;
      }
      if (Math.hypot(dx, dy) > 10) return;
      const hit = target.closest?.('.kp-mouth') ? (d.step === 'colour' ? 'inside' : 'body') : target.closest?.('.kp-knob') ? 'knob' : target.closest?.('.kp-spout') ? 'spout' : target.closest?.('.kp-handle') ? 'handle' : target.closest?.('.kp-lid') ? 'lid' : target.closest?.('.kp-body') ? 'body' : null;
      if (d.step === 'colour') { if (hit) { part = hit; setPot(); refreshPanel(); P.haptic('light'); } return; }
      if (hit && hit !== 'body' && hit !== 'knob' && hit !== d.step) { goStep(hit); return; }
      if (hit === 'knob' && d.step !== 'lid') { goStep('lid'); return; }
      if (hit === 'body') slap();
    };
  }
  function clampZoom() {
    const w = 80 / zoom.z, h = 64 / zoom.z;
    zoom.x = Math.max(0, Math.min(80 - w, zoom.x));
    zoom.y = Math.max(0, Math.min(64 - h, zoom.y));
  }
  /** The +/− buttons zoom about the middle of the body. */
  function zoomBy(dir) {
    const z = Math.max(1, Math.min(4, dir > 0 ? zoom.z * 1.6 : zoom.z / 1.6));
    const cx = zoom.z > 1 ? zoom.x + 40 / zoom.z : geo.ox;
    const cy = zoom.z > 1 ? zoom.y + 32 / zoom.z : geo.oy - geo.k * geo.h / 2;
    zoom = { z: z < 1.05 ? 1 : z, x: cx - 40 / z, y: cy - 32 / z };
    clampZoom(); setPot(); P.haptic('light');
  }
  function centreOn(which) {
    const c = main.querySelector(`.kl-carousel[data-for="${which}"]`), o = c?.querySelector('.kl-opt.on');
    if (o) c.scrollTo({ left: o.offsetLeft - c.clientWidth / 2 + o.clientWidth / 2, behavior: 'smooth' });
  }
  /** A pat of the paddle: the body squashes and springs back. */
  function slap() { setPot('slap'); S.play('plop', 0.6); P.haptic('medium'); }
  /** The stamp size slider: its preview follows as it moves. */
  function hookSize() {
    const r = main.querySelector('[data-stampsize]');
    if (!r) return;
    r.onchange = () => { if (held()) save(); };
    r.oninput = () => {
      stampSize = +r.value;
      if (held()) { held().s = stampSize; setPot(); }
      const g = main.querySelector('.kl-sizeg');
      if (g) g.innerHTML = band ? bandMark({ k: band, y: 0, s: stampSize, c: carve ? null : ink }, bodyHex()) : stampMark({ k: stamp || 'plum', x: 0, y: 0, s: stampSize, c: carve ? null : ink }, bodyHex());
    };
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
      // the glaze turns glossy: a few glints catch the light on it
      if (!still() && (p.colours && Object.keys(p.colours).length)) {
        [[34, 48, 0.5], [58, 40, 0.75], [46, 66, 1], [64, 60, 1.25], [40, 34, 1.5]].forEach(([x, y, dl]) => {
          const g = document.createElement('i');
          g.className = 'kl-glint'; g.style.left = `${x}%`; g.style.top = `${y}%`; g.style.animationDelay = `${dl}s`;
          out.append(g); setTimeout(() => g.remove(), (dl + 1.2) * 1000);
        });
      }
      S.play({ high: 'ringHigh', mid: 'ringMid', low: 'ringLow' }[K.CLAYS[p.clay].ring]); P.haptic('success');
      say('shrank', true);
      if (p.surprise) setTimeout(() => say('surprise', true), 3000);
    }, 900);
    // the moment out of the kiln: its name, what it is, and the next step at hand (half the panel stood empty)
    const cup = K.isCup(p);
    main.querySelector('.kl-panel').innerHTML = `<p class="kl-big">${t(cup ? 'Tea bowl no. {n} is fired!' : 'Teapot no. {n} is fired!', { n: p.no })}</p>
      <p class="kl-outname">${esc(potName(p))}</p>
      <p class="kl-outsub">${t(bodyName(p, p.shape))} · ${t(K.CLAYS[p.clay].name).toLowerCase()} · ${t('≈ {n} ml', { n: K.volume(p) })}</p>
      ${p.surprise ? `<p class="kl-surprise">${t(SURPRISE_NAMES[p.surprise])}</p>` : ''}
      ${cup ? `<button class="kl-firebtn jade" data-passport>${t('Put it on the table ›')}</button>`
        : `<button class="kl-firebtn jade" data-look="${p.id}">${t('Put it on the table')}</button>`}
      <div class="kl-twin"><button class="kl-small" data-passport>${t('Its passport ›')}</button><button class="kl-small" data-back>${t(cup ? 'Make another bowl' : 'Make another')}</button></div>`;
  }

  // ---------------------------------------------------------- the passport and the shelf

  function passport(p) {
    view = 'passport'; pot = p;
    const cup = K.isCup(p), place = K.cupPlaceOf(s, p.id);
    const onTable = cup ? place >= 0 : k.look === p.id;
    const vessel = tc(BY_ID.teaware[s.vessel].name);
    const date = new Date(p.at || Date.now()).toLocaleDateString(isRu ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    const row = (a, b) => `<div class="kl-prow"><span>${a}</span><b>${b}</b></div>`;
    main.innerHTML = `<div class="kl-passport">
      <button class="kl-return" data-back>‹ ${t('Back to the bench')}</button>
      <div class="kl-kicker">${t(cup ? 'Tea bowl no. {n}' : 'Teapot no. {n}', { n: p.no })}</div>
      <input class="kl-name" maxlength="${K.NAME_MAX}" value="${esc(p.name || '')}" placeholder="${esc(suggestName(p))}" aria-label="${t('Its name')}" autocomplete="off" spellcheck="false">
      <p class="kl-namehint">${t('Give it a name. Ours is only a hint.')}</p>
      <button class="kl-show" data-flip aria-label="${t('Turn it over')}">${flipped ? baseSVG(p, 260) : kilnPotSVG(p, 260)}</button>
      <p class="kl-note">${flipped ? t('Tap to turn it back.') : t('Tap to turn it over and see the seal.')}</p>
      <div class="kl-rows">
        ${row(t('Shape'), `${t(bodyName(p, p.shape))} · ${t(K.CLAYS[p.clay].name).toLowerCase()}`)}
        ${Object.keys(p.colours || {}).length ? row(t('Colours'), `<span class="kl-pcols">${[...new Set(K.colourParts(p).map((q) => p.colours[q]).filter(Boolean))].map((c) => `<span><i style="--c:${c === 'gold' ? '#E9B53A' : COLOURS[c]}"></i>${t(COLOUR_NAMES[c]).toLowerCase()}</span>`).join('')}</span>`) : ''}
        ${row(t('Potter'), esc(displayName(s)))}
        ${row(t('Holds'), t('≈ {n} ml', { n: K.volume(p) }))}
        ${cup ? '' : row(t('Three tops level'), K.threeMountains(p) ? t('Yes: spout, mouth and handle stand level. The cat checked.') : t('Not quite level. It still pours.'))}
        ${row(t('Rings'), t(RING_NAMES[K.CLAYS[p.clay].ring]))}
        ${p.surprise ? row(t('The kiln’s joke'), t(SURPRISE_NAMES[p.surprise])) : ''}
        ${row(t('Fired'), date)}
      </div>
      ${cup ? cupPlaces(p, place) : `<div class="kl-actions">${onTable
        ? `<span class="kl-here">${t('On the table')}</span><button class="kl-small" data-unlook>${t('Put {v} back', { v: vessel })}</button>`
        : `<button class="kl-firebtn jade" data-look="${p.id}">${t('Put it on the table')}</button>`}</div>
      <p class="kl-note">${t('Only the looks change: the zen still comes from {v}.', { v: vessel })}</p>`}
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

  /** Where a cup of one's own can stand: in place of one of the three cups on the table (looks only). */
  function cupPlaces(p, place) {
    const liquor = A.liquorOf(BY_ID.tea[s.slots.find(Boolean)]);
    const slots = [0, 1, 2].map((i) => {
      const id = s.table[i];
      if (!id) return `<div class="kl-place empty"><span>${t('No cup here yet')}</span></div>`;
      const mine = place === i;
      const art = mine ? kilnPotSVG(p, 64, { tea: liquor }) : `<svg viewBox="12 10 36 40" width="44" height="48" aria-hidden="true">${A.cupShapes(BY_ID.cup[id], { liquor })}</svg>`;
      return `<button class="kl-place${mine ? ' on' : ''}" data-cupplace="${i}" aria-pressed="${mine}">${art}<span>${mine ? t('Here') : tc(BY_ID.cup[id].name)}</span></button>`;
    }).join('');
    return `<div class="kl-label">${t('Put it on the table in place of a cup')}</div><div class="kl-places">${slots}</div>
      ${place >= 0 ? `<button class="kl-small wide" data-uncup="${place}">${t('Take it off the table')}</button>` : ''}
      <p class="kl-note">${t('Only the looks change: the cup it stands in for still earns.')}</p>`;
  }

  function shelf() {
    view = 'shelf';
    main.innerHTML = `<div class="kl-passport"><button class="kl-return" data-back>‹ ${t('Back to the bench')}</button>
      <div class="kl-kicker">${t('Your teapots and bowls · {n}', { n: k.pots.length })}</div>
      <div class="kl-shelf">${k.pots.map((p) => `<button class="kl-mine${k.look === p.id || K.cupPlaceOf(s, p.id) >= 0 ? ' on' : ''}" data-pot="${p.id}">${kilnPotSVG(p, 90)}<span>${esc(potName(p))}</span></button>`).join('')}${
        Array.from({ length: Math.max(9, Math.ceil((k.pots.length + 1) / 3) * 3) - k.pots.length }, () => '<div class="kl-mine empty"><i></i></div>').join('')}</div>
      <p class="kl-note">${k.pots.length ? t('Room for {n} on the shelf. Tap one for its passport.', { n: K.MAX_POTS }) : t('Nothing fired yet. The bench is waiting.')}</p></div>`;
  }

  function head() {
    zenEl.textContent = zen(s.zen);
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
    if (ds.kind) {
      if ((ds.kind === 'cup') === cupNow()) return;
      k.making = ds.kind; d = ds.kind === 'cup' ? k.cupDraft : k.draft;
      order = []; zoom = { z: 1, x: 0, y: 0 }; part = 'body'; diceBack = null; stamp = null; band = null; sel = null;
      tidy(); d.step = 'shape'; save(); bench(); S.play('plop', 0.6); P.haptic('medium'); say(`kind:${ds.kind}`); return;
    }
    if (ds.shape) { pickShape(ds.shape); refreshPanel(); centreOn('body'); return; }
    if (ds.texture) { if (d.texture !== ds.texture) { d.texture = ds.texture; setPot('body'); S.play('plop', 0.6); P.haptic('light'); save(); } refreshPanel(); return; }
    if (ds.reshape != null) { pickShape(d.shape, { quiet: true }); S.play('plop', 0.6); P.haptic('medium'); refreshPanel(); return; }
    if (ds.part) { pickPart(ds.part, ds.v); refreshPanel(); centreOn(ds.part); if (ds.part === 'lid' && !main.querySelector('.kl-cards[data-for="knob"]')) refreshPanel(); return; }
    if (ds.paint) { part = ds.paint; goStep('colour'); return; }
    if (ds.cpart) { part = ds.cpart; setPot(); refreshPanel(); P.haptic('light'); return; }
    if (ds.colour != null) {
      if (ds.colour) d.colours[part] = ds.colour; else delete d.colours[part];
      if (ds.colour) say('colour:first');
      setPot('paint'); S.play('pop', 0.5); P.haptic('light'); save(); refreshPanel(); return;
    }
    if (ds.allcolour != null) {
      const c = d.colours[part];
      K.colourParts(d).filter(has).forEach((p) => { if (c) d.colours[p] = c; else delete d.colours[p]; });
      setPot('paint'); S.play('pop', 0.6); P.haptic('light'); save(); refreshPanel(); return;
    }
    if (ds.dice != null) {
      // the die tries something for the step you're on; the arrow beside it takes the try back
      const any = (list, not) => { const l = list.filter((v) => v !== not); return l[Math.floor(Math.random() * l.length)]; };
      diceBack = JSON.stringify({ shape: d.shape, texture: d.texture, body: d.body, parts: d.parts, colours: d.colours });
      if (d.step === 'shape') {
        pickShape(any(shapeIds(), d.shape), { quiet: true });
        if (!SH()[d.shape].tex) d.texture = Math.random() < 0.5 ? 'none' : any(K.TEXTURES, 'none');
        d.body = clean({ r: d.body.r.map((r) => r * (0.9 + Math.random() * 0.2)), h: d.body.h * (0.92 + Math.random() * 0.16) });
        setPot('body'); S.play('plop', 0.7);
      } else if (d.step === 'spout' || d.step === 'handle') {
        pickPart(d.step, any(K.PARTS[d.step], d.parts[d.step]), { quiet: true }); S.play('pop', 0.8);
      } else if (d.step === 'lid') {
        pickPart('lid', any(K.PARTS.lid, d.parts.lid), { quiet: true }); pickPart('knob', any(K.PARTS.knob, d.parts.knob), { quiet: true }); S.play('lidTok', 0.8);
      } else if (d.step === 'colour') {
        const pal = [any(K.COLOUR_IDS), any(K.COLOUR_IDS), any(K.COLOUR_IDS)];
        d.colours = {};
        K.colourParts(d).filter(has).forEach((p, i) => { d.colours[p] = pal[i === 0 ? 0 : i === 4 ? 2 : 1 + (i % 2)]; });
        setPot('paint'); S.play('pop', 0.6);
      }
      P.haptic('light'); save(); refreshPanel(); say('dice');
      main.querySelector('.kl-dieback')?.classList.add('on');
      return;
    }
    if (ds.dieback != null) {
      if (!diceBack) return;
      Object.assign(d, JSON.parse(diceBack)); diceBack = null;
      setPot('body'); S.play('pop', 0.5); P.haptic('light'); save(); refreshPanel();
      b.classList.remove('on'); return;
    }
    if (ds.brush) { brush = +ds.brush; carve = false; stamp = null; band = null; sel = null; setPot(); refreshPanel(); return; }
    if (ds.tool) {
      if (sel != null) { sel = null; setPot(); }
      if (ds.tool === 'brush') { stamp = null; band = null; }
      if (ds.tool === 'stamp') { stamp = stamp || lastStamp; band = null; }
      if (ds.tool === 'band') { band = band || lastBand; stamp = null; }
      refreshPanel(); return;
    }
    if (ds.carve != null) { carve = !carve; if (held()) { held().c = carve ? null : ink; setPot(); save(); } refreshPanel(); return; }
    if (ds.ink) { ink = ds.ink; carve = false; if (held()) { held().c = ink; setPot(); save(); } refreshPanel(); return; }
    if (ds.stamp) { stamp = lastStamp = ds.stamp; band = null; addStamp(ds.stamp); refreshPanel(); return; }
    if (ds.band) { band = lastBand = ds.band; stamp = null; refreshPanel(); return; }
    if (ds.zoom) { zoomBy(+ds.zoom); return; }
    if (ds.undo != null) {
      const last = order.pop() || (d.marks.length ? 'm' : d.stamps.length ? 's' : 'b');
      ({ s: d.stamps, m: d.marks, b: d.bands }[last]).pop();
      if (sel != null && sel >= d.stamps.length) sel = null;
      setPot(); save(); return;
    }
    if (ds.clear != null) {
      if (!d.marks.length && !d.stamps.length && !d.bands.length) return;
      if (!b.classList.contains('arm')) {
        b.classList.add('arm'); ctx.toast(t('Tap the bin again to clear the pot.'), { top: true }); P.haptic('light');
        setTimeout(() => b.classList.remove('arm'), 3000); return;
      }
      b.classList.remove('arm'); d.marks = []; d.stamps = []; d.bands = []; order = []; sel = null; setPot(); save(); S.play('plop', 0.5); return;
    }
    if (ds.sealshape) { d.seal.shape = ds.sealshape; resetSeal(); return; }
    if (ds.sealch) { d.seal.ch = ds.sealch; resetSeal(); return; }
    if (ds.fire != null) {
      const r = K.fire(s, d, Date.now());
      if (!r.ok) { P.haptic('warning'); return; }
      S.coin(); P.haptic('success');
      main.querySelector('.kl-pot')?.classList.add('a-tokiln');
      setTimeout(() => {
        if (cupNow()) d = k.cupDraft = K.newDraft('cup'); else d = k.draft = K.newDraft();
        order = []; zoom = { z: 1, x: 0, y: 0 }; part = 'body';
        tidy();
        save(); ctx.renderHUD?.(); head(); bench(); say('fired', true);
      }, 700);
      return;
    }
    if (ds.open != null) { openKiln(); return; }
    if (ds.passport != null) { flipped = false; passport(pot); return; }
    if (ds.flip != null) { flipped = !flipped; P.haptic('light'); if (flipped) S.play('lidTok', 0.6); passport(pot); return; }
    if (ds.pot) { flipped = false; passport(k.pots.find((p) => p.id === ds.pot)); return; }
    if (ds.look) { K.setLook(s, ds.look); S.clink(); P.haptic('light'); save(); ctx.renderScene(); passport(pot); return; }
    if (ds.cupplace != null) { K.setCupLook(s, pot.id, +ds.cupplace); S.clink(); P.haptic('light'); save(); ctx.renderScene(); passport(pot); return; }
    if (ds.uncup != null) { K.setCupLook(s, null, +ds.uncup); save(); ctx.renderScene(); passport(pot); return; }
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
