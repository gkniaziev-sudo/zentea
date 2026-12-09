// The potter's kiln (Dec 9, 2026, the user's call: "more fun and creativity than grind"), reworked the same
// day after the user found the first screen "not worked out": a teapot is built from parts, as a Yixing
// potter builds one (Dima and an art developer's joint plan). Pick a clay, a body and its feet, a spout, a
// handle, a lid and its knob; decorate it by carving, slip and gold and press stamps into it; press your seal
// into its base; fire it. Firing costs a fixed price in zen and takes a few real hours. Out of the kiln the clay
// is darker and the pot about a tenth smaller, and now and then the kiln leaves a surprise of Yixing's own:
// pear-skin specks, a fire mark, kiln sweat. The player names it (the user's call; the game only suggests a
// name). It can stand on the tea table in place of the vessel in use: looks only, the zen still comes from
// the vessel bought in the shop. No materials, no levels.
import { RULES } from './game.js';

/** Every part's options, in the order the carousel shows them (art in js/art/kilnparts.js). */
export const PARTS = {
  body: ['xishi', 'shipiao', 'fanggu', 'panhu', 'bamboo', 'lotus', 'duoqiu', 'pear'],
  feet: ['flat', 'ring', 'beads'],
  spout: ['straight', 'curve', 'swan', 'three', 'duck', 'bamboo'],
  handle: ['ear', 'inverted', 'triangle', 'bamboo', 'overhead'],
  lid: ['pressed', 'inset', 'cut'],
  knob: ['ball', 'button', 'flat', 'bridge', 'bud', 'bamboo', 'toad', 'bun'],
};
/** The clays, as Yixing has them: red zhuni, purple zisha, yellow duanni, black and green. `ring`: how it
 *  sounds when the lid taps the rim (Dima: zhuni high and clear, zisha soft and lower). */
export const CLAYS = {
  zhuni: { hex: '#A04C30', name: 'Red clay', ring: 'high' },
  zisha: { hex: '#6E4048', name: 'Purple clay', ring: 'low' },
  duanni: { hex: '#C9A268', name: 'Yellow clay', ring: 'mid' },
  heini: { hex: '#3E3430', name: 'Black clay', ring: 'low' },
  lvni: { hex: '#7F8C5A', name: 'Green clay', ring: 'mid' },
};
/** Decorating, as Yixing does it: carving (a pale groove), slip of the natural clays in light relief (泥绘, six
 *  of them: the user asked for more colour), gold, and bright enamels, as the Kangxi court had Yixing pots
 *  painted (珐琅彩); enamels open after RULES.legendaryDay days of tea, like the legendary pieces. */
export const TOOLS = ['carve', 'slip', 'gold', 'enamel'];
export const SLIPS = { cream: '#F1E6CC', yellow: '#DDB463', green: '#8FA066', red: '#B5532F', lilac: '#86566E', dark: '#2E2420' };
export const ENAMELS = { blue: '#2E6CC8', turquoise: '#22AFAE', pink: '#E8869F', yellow: '#F4C640', green: '#3FA45C' };
/** Days of tea before enamels can be used, or 0 once they're open. */
/** Enamels are open to everyone for now (the user's call, Dec 9, 2026); set to true to lock them again until
 *  the days a legendary needs. */
const ENAMELS_LOCKED = false;
export const enamelDay = (s) => (ENAMELS_LOCKED && RULES.legendaryDay && (s.days?.length || 0) < RULES.legendaryDay ? RULES.legendaryDay : 0);
const colourOk = (m) => (m.t === 'slip' ? m.c in SLIPS : m.t === 'enamel' ? m.c in ENAMELS : true);
export const STAMPS = ['cloud', 'crane', 'bamboo', 'plum', 'tea', 'zen'];
/** The seal pressed into the base: its outline and what's in it (the nick's first letter or a character). */
export const SEAL_SHAPES = ['square', 'round', 'gourd'];
export const SEAL_CHARS = ['茶', '禅', '福', '静', '月', '心'];
export const SURPRISES = ['pear', 'fire', 'sweat'];
/** About what each body holds, in ml: Yixing pots are measured so, 80 to 250. */
export const VOLUME = { xishi: 150, shipiao: 180, fanggu: 200, panhu: 130, bamboo: 170, lotus: 160, duoqiu: 120, pear: 110 };

/** A firing, in zen as shown (the catalogue price times RULES.priceScale, like everything else). */
export const firePrice = () => Math.round(100000 * RULES.priceScale);
/** A firing takes a minute (the user's call: "no longer than a minute"; it was 3 hours). */
export const FIRE_MS = 60e3;
/** About one firing in six comes out with a surprise. */
export const SURPRISE = 1 / 6;
/** Limits that keep the save small (it goes to Telegram's CloudStorage): painted points per pot, pots kept. */
export const MAX_POINTS = 2400;
export const MAX_POTS = 24;
export const NAME_MAX = 24;


const pick = (list, v, d = list[0]) => (list.includes(v) ? v : d);

export const newDraft = () => ({
  step: 'clay', clay: 'zhuni',
  parts: { body: 'xishi', feet: 'flat', spout: 'curve', handle: 'inverted', lid: 'inset', knob: 'ball' },
  marks: [], stamps: [], seal: { shape: 'square', ch: null }, sealed: false,
});
export const points = (d) => d.marks.reduce((n, k) => n + k.p.length / 2, 0) + d.stamps.length * 4;

/** Valid parts from whatever was saved. */
export function cleanParts(p = {}) {
  return Object.fromEntries(Object.entries(PARTS).map(([k, list]) => [k, pick(list, p[k])]));
}

// The first kiln (the same day) kept whole shop pots and painted strokes in ink, gold, cobalt, cinnabar or
// slip; those pots become sets of parts, and their strokes slip or gold (cobalt isn't Yixing).
const OLD_SHAPES = {
  xishi: ['xishi', 'curve', 'inverted', 'inset', 'ball', 'flat'], shipiao: ['shipiao', 'straight', 'triangle', 'pressed', 'bridge', 'beads'],
  fanggu: ['fanggu', 'curve', 'ear', 'pressed', 'button', 'ring'], panhu: ['panhu', 'straight', 'ear', 'inset', 'flat', 'flat'],
  bamboo: ['bamboo', 'bamboo', 'bamboo', 'pressed', 'bamboo', 'flat'], lotus: ['lotus', 'curve', 'ear', 'pressed', 'bud', 'ring'],
  dragon: ['xishi', 'curve', 'ear', 'pressed', 'ball', 'flat'], celadon: ['panhu', 'curve', 'ear', 'pressed', 'ball', 'flat'],
};
const OLD_INK = { gold: ['gold'], slip: ['slip', 'cream'], cinnabar: ['slip', 'red'], ink: ['slip', 'dark'], cobalt: ['slip', 'dark'] };
function fromOld(o) {
  if (!o || !o.shape) return o;
  const [body, spout, handle, lid, knob, feet] = OLD_SHAPES[o.shape] || OLD_SHAPES.xishi;
  const { shape, strokes, ...rest } = o;
  return {
    ...rest, parts: { body, spout, handle, lid, knob, feet },
    marks: (strokes || []).map((k) => { const [t, c] = OLD_INK[k.c] || OLD_INK.ink; return { t, c, w: k.w, p: k.p }; }),
    stamps: (o.stamps || []).map(({ k, x, y, s }) => ({ k, x, y, s })),
    seal: typeof o.seal === 'string' || o.seal == null ? { shape: 'square', ch: o.seal || null } : o.seal,
    surprise: o.surprise === true ? 'pear' : o.surprise || null,
  };
}

export function kilnOf(s) {
  const k = (s.kiln = s.kiln || { pots: [], firing: null, look: null, made: 0 });
  if (k.pots.some((p) => p.shape) || k.firing?.pot?.shape || k.draft?.shape) {
    k.pots = k.pots.map(fromOld);
    if (k.firing) k.firing.pot = fromOld(k.firing.pot);
    if (k.draft?.shape) k.draft = { ...newDraft(), ...fromOld(k.draft), step: 'body' };
  }
  return k;
}

/** Why the draft can't go in now, or null. */
export function cantFire(s, now) {
  const k = kilnOf(s);
  if (k.firing) return 'busy';
  if (k.pots.length >= MAX_POTS) return 'full';
  if (s.zen < firePrice()) return 'zen';
  return null;
}

/** Puts a draft in the kiln: pays, and fixes what the kiln will do to it (a seeded surprise). */
export function fire(s, draft, now, rand = Math.random) {
  const why = cantFire(s, now);
  if (why) return { ok: false, reason: why };
  const k = kilnOf(s);
  s.zen -= firePrice();
  k.made = (k.made || 0) + 1;
  const parts = cleanParts(draft.parts);
  const seal = draft.seal || {};
  const pot = {
    id: `k${now.toString(36)}`, no: k.made, parts, clay: CLAYS[draft.clay] ? draft.clay : 'zhuni',
    marks: (draft.marks || []).filter((x) => TOOLS.includes(x.t) && colourOk(x) && (x.t !== 'enamel' || !enamelDay(s)))
      .map((x) => ({ t: x.t, c: x.c, w: x.w, p: x.p.slice() })),
    stamps: (draft.stamps || []).map(({ k: kind, x, y, s: sc }) => ({ k: pick(STAMPS, kind), x, y, s: sc })),
    seal: { shape: pick(SEAL_SHAPES, seal.shape), ch: String(seal.ch || '').slice(0, 2) || null },
    name: null, seed: Math.floor(rand() * 1e9), at: now,
  };
  pot.surprise = rand() < SURPRISE ? SURPRISES[Math.floor(rand() * SURPRISES.length)] : null;
  k.firing = { pot, readyAt: now + FIRE_MS };
  return { ok: true, pot };
}

// A pot put in when firing took hours is ready within a minute too.
export const firingLeft = (s, now) => { const f = kilnOf(s).firing; return f ? Math.min(FIRE_MS, Math.max(0, f.readyAt - now)) : 0; };
export const ready = (s, now) => !!kilnOf(s).firing && firingLeft(s, now) === 0;

/** Takes the fired pot out into the player's own collection. */
export function takeOut(s, now) {
  const k = kilnOf(s);
  if (!ready(s, now)) return null;
  const pot = k.firing.pot;
  k.pots.push(pot);
  k.firing = null;
  return pot;
}

/** The player's own name for a pot; an empty one gives the suggested name back. */
export function setName(s, id, name) {
  const p = kilnOf(s).pots.find((q) => q.id === id);
  if (!p) return false;
  const n = String(name || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  p.name = n || null;
  return true;
}

/** "Three mountains in a row" (三山齐): upside down, the spout's tip, the rim and the handle's top touch the
 *  table together. Spouts here are always level with the rim; a handle that rises to it is the third. */
export const threeMountains = (pot) => ['ear', 'inverted', 'bamboo'].includes(pot.parts.handle);

/** Shows a pot of one's own on the tea table in place of the vessel (null: the vessel itself). */
export function setLook(s, id) {
  const k = kilnOf(s);
  if (id != null && !k.pots.some((p) => p.id === id)) return false;
  k.look = id;
  return true;
}
export const lookPot = (s) => { const k = s.kiln; return k && k.look ? kilnOf(s).pots.find((p) => p.id === k.look) || null : null; };

/** Lets a pot go (the player's own choice, from its card). */
export function breakPot(s, id) {
  const k = kilnOf(s);
  const n = k.pots.length;
  k.pots = k.pots.filter((p) => p.id !== id);
  if (k.look === id) k.look = null;
  return k.pots.length < n;
}
