// The potter's kiln (Dec 9, 2026, the user's call: "more fun and creativity than grind"). Third version the
// same day, after the user found the Yixing parts' handles and spouts ugly ("less realism, more colour"): a
// teapot of one's own in bright cartoon colours (art in js/art/craftpot.js). First a body in bare clay, picked
// from eight shapes and pulled with a finger (six radii and a height, so a pull is only numbers); then a
// spout, a handle, a lid and a knob, all clay; then colour, part by part (the user: "the shapes in clay as
// now, then add colour"); then painting up close and stamps of any size; the seal; the kiln. Firing costs a
// fixed price in zen and takes a minute. Out of the kiln bare clay is darker, and now and then the kiln
// leaves a joke. The player names it. It can stand on the tea table in place of the vessel in use: looks
// only, the zen still comes from the vessel bought in the shop. No materials, no levels.
import { RULES } from './game.js';
import { BODIES, SPOUTS, HANDLES, LIDS, KNOBS, COLOURS, TEXTURES as TEX, cleanBody, bodyOf } from '../art/craftpot.js';

/** The body shapes and every part's options, in the order the carousels show them. */
export const SHAPES = Object.keys(BODIES);
/** Textures pressed into the body; a body shape may come with one of its own. */
export const TEXTURES = Object.keys(TEX);
export const textureOf = (pot) => (TEXTURES.includes(pot?.texture) ? pot.texture : BODIES[pot?.shape]?.tex || 'none');
export const PARTS = { spout: Object.keys(SPOUTS), handle: Object.keys(HANDLES), lid: Object.keys(LIDS), knob: Object.keys(KNOBS) };
/** The parts a teapot needs before it goes in the kiln (a knob comes with the lid). */
export const NEEDED = ['spout', 'handle', 'lid'];
/** Parts that take a colour of their own. */
export const COLOUR_PARTS = ['body', 'spout', 'handle', 'lid', 'knob'];
export const COLOUR_IDS = Object.keys(COLOURS);
/** The clays: `ring`, how it sounds when the lid taps the rim (Dima: zhuni high and clear, zisha soft). */
export const CLAYS = {
  zhuni: { hex: '#A04C30', name: 'Red clay', ring: 'high' },
  zisha: { hex: '#6E4048', name: 'Purple clay', ring: 'low' },
  duanni: { hex: '#C9A268', name: 'Yellow clay', ring: 'mid' },
  heini: { hex: '#3E3430', name: 'Black clay', ring: 'low' },
  lvni: { hex: '#7F8C5A', name: 'Green clay', ring: 'mid' },
};
/** Painting: a brush in any colour, or carving into the clay. Stamps take the brush's colour or are pressed. */
export const TOOLS = ['paint', 'carve'];
export const BRUSHES = [0.8, 1.6, 2.8, 4.4];
export const STAMP_SIZE = [0.4, 1.8];
export const STAMPS = ['cloud', 'crane', 'bamboo', 'plum', 'koi', 'wave', 'mountain', 'moon', 'leaf', 'lotus', 'cat', 'bun', 'tea', 'zen'];
/** Patterns that wrap round the body as a band; a pot takes up to eight. */
export const BANDS = ['dots', 'zigzag', 'waves', 'scales', 'flowers', 'stripes'];
export const MAX_BANDS = 8;
const colourOk = (c) => c == null || COLOURS[c] != null;
/** The seal pressed into the base: its outline and what's in it (the nick's first letter or a character). */
export const SEAL_SHAPES = ['square', 'round', 'gourd'];
export const SEAL_CHARS = ['茶', '禅', '福', '静', '月', '心'];
export const SURPRISES = ['pear', 'fire', 'sweat'];

/** A firing, in zen as shown (the catalogue price times RULES.priceScale, like everything else). */
// 1,000 shown (the user's call, Dec 10, 2026: "a simple price, 1000 coins, not 200k").
export const firePrice = () => Math.round(500 * RULES.priceScale);
/** A firing takes a minute (the user's call: "no longer than a minute"; it was 3 hours). */
export const FIRE_MS = 60e3;
/** About one firing in six comes out with a surprise. */
export const SURPRISE = 1 / 6;
/** Limits that keep the save small (it goes to Telegram's CloudStorage): painted points per pot, pots kept. */
export const MAX_POINTS = 2400;
export const MAX_POTS = 24;
export const NAME_MAX = 24;


const pick = (list, v, d = list[0]) => (list.includes(v) ? v : d);
const pickOrNull = (list, v) => (list.includes(v) ? v : null);

export const newDraft = () => ({
  v: 2, step: 'shape', clay: 'zhuni', shape: 'round', texture: 'none', body: bodyOf('round'),
  parts: { spout: null, handle: null, lid: null, knob: 'ball' }, colours: {},
  marks: [], stamps: [], bands: [], seal: { shape: 'square', ch: null }, sealed: false,
});
export const points = (d) => d.marks.reduce((n, k) => n + k.p.length / 2, 0) + d.stamps.length * 4 + (d.bands || []).length * 6;
/** The parts still to add before firing. */
export const missing = (d) => NEEDED.filter((p) => !d.parts?.[p]);

/** Valid parts from whatever was saved (a part not chosen yet stays null; the knob defaults to a ball). */
export function cleanParts(p = {}) {
  const out = Object.fromEntries(Object.entries(PARTS).map(([k, list]) => [k, pickOrNull(list, p[k])]));
  out.knob = out.knob || 'ball';
  return out;
}
export function cleanColours(c = {}) {
  return Object.fromEntries(COLOUR_PARTS.filter((k) => c[k] && COLOURS[c[k]]).map((k) => [k, c[k]]));
}

/** About what the pot holds, in ml, from its body: 80 to 320. */
export function volume(pot) {
  const b = cleanBody(pot.body);
  const v = b.r.reduce((a, r) => a + r * r, 0) / 6 * b.h;
  return Math.round(Math.max(80, Math.min(320, v / 95)) / 10) * 10;
}

// Older saves. The first kiln kept whole shop pots and painted strokes (v0); the second, Yixing parts with
// slip, carving, gold and enamel in the box's units (v1). Both become pots of the new kind: the nearest body
// shape and parts, in bare clay, their strokes moved into the body's units.
const OLD_SHAPES = {
  xishi: ['xishi', 'curve', 'inverted', 'inset', 'ball'], shipiao: ['shipiao', 'straight', 'triangle', 'pressed', 'bridge'],
  fanggu: ['fanggu', 'curve', 'ear', 'pressed', 'button'], panhu: ['panhu', 'straight', 'ear', 'inset', 'flat'],
  bamboo: ['bamboo', 'bamboo', 'bamboo', 'pressed', 'bamboo'], lotus: ['lotus', 'curve', 'ear', 'pressed', 'bud'],
  dragon: ['xishi', 'curve', 'ear', 'pressed', 'ball'], celadon: ['panhu', 'curve', 'ear', 'pressed', 'ball'],
};
const V1 = {
  body: { xishi: 'xishi', shipiao: 'shipiao', fanggu: 'fanggu', panhu: 'panhu', bamboo: 'bamboo', lotus: 'lotus', duoqiu: 'duoqiu', pear: 'pear' },
  spout: { straight: 'straight', curve: 'curve', swan: 'swan', three: 'long', duck: 'stubby', bamboo: 'straight' },
  handle: { ear: 'ear', inverted: 'inverted', triangle: 'triangle', bamboo: 'bamboo', overhead: 'over' },
  lid: { pressed: 'dome', inset: 'flat', cut: 'dome' },
  knob: { ball: 'ball', button: 'button', flat: 'button', bridge: 'ring', bud: 'bud', bamboo: 'bud', toad: 'ball', bun: 'bun' },
};
const V1_INK = { cream: 'milk', yellow: 'butter', green: 'leaf', red: 'clay', lilac: 'plum', dark: 'ink', blue: 'cobalt', turquoise: 'teal', pink: 'rose' };
const toBody = ([x, y]) => [Math.round((x - 40) * 12) / 10, Math.round((y - 59.5) * 12) / 10];
function upgrade(o, draft = false) {
  if (!o || o.v === 2) return o;
  let p = o;
  if (p.shape && !p.parts) {
    const [body, spout, handle, lid, knob] = OLD_SHAPES[p.shape] || OLD_SHAPES.xishi;
    p = { ...p, parts: { body, spout, handle, lid, knob }, marks: (p.strokes || []).map((k) => ({ t: 'paint', c: k.c === 'gold' ? 'gold' : 'ink', w: k.w, p: k.p })) };
  }
  const shape = V1.body[p.parts?.body] || 'round';
  const pts = (arr) => { const out = []; for (let i = 0; i + 1 < arr.length; i += 2) out.push(...toBody([arr[i], arr[i + 1]])); return out; };
  const marks = (p.marks || []).map((m) => ({
    t: m.t === 'carve' ? 'carve' : 'paint',
    c: m.t === 'carve' ? null : m.t === 'gold' || m.c === 'gold' ? 'gold' : V1_INK[m.c] || (COLOURS[m.c] ? m.c : 'milk'),
    w: Math.round((m.w || 1.6) * 12) / 10, p: pts(m.p || []),
  }));
  const { shape: _s, strokes, feet, ...rest } = p;
  return {
    ...rest, v: 2, shape, body: bodyOf(shape),
    parts: { spout: V1.spout[p.parts?.spout] || (draft ? null : 'curve'), handle: V1.handle[p.parts?.handle] || (draft ? null : 'loop'), lid: V1.lid[p.parts?.lid] || (draft ? null : 'dome'), knob: V1.knob[p.parts?.knob] || 'ball' },
    colours: {}, marks,
    stamps: (p.stamps || []).map(({ k, x, y, s: sc }) => { const [bx, by] = toBody([x, y]); return { k, x: bx, y: by, s: Math.round((sc || 0.7) * 12) / 10, c: null }; }),
    seal: typeof p.seal === 'string' || p.seal == null ? { shape: 'square', ch: p.seal || null } : p.seal,
    surprise: p.surprise === true ? 'pear' : p.surprise || null,
  };
}

export function kilnOf(s) {
  const k = (s.kiln = s.kiln || { pots: [], firing: null, look: null, made: 0 });
  if (k.pots.some((p) => p.v !== 2) || (k.firing && k.firing.pot.v !== 2) || (k.draft && k.draft.v !== 2)) {
    k.pots = k.pots.map((p) => upgrade(p));
    if (k.firing) k.firing.pot = upgrade(k.firing.pot);
    if (k.draft) k.draft = { ...newDraft(), ...upgrade(k.draft, true), step: 'shape', sealed: !!k.draft.sealed };
  }
  return k;
}

/** Why the draft can't go in now, or null. */
export function cantFire(s, now) {
  const k = kilnOf(s);
  if (k.firing) return 'busy';
  if (k.pots.length >= MAX_POTS) return 'full';
  if (k.draft && missing(k.draft).length) return 'parts';
  if (s.zen < firePrice()) return 'zen';
  return null;
}

/** Puts a draft in the kiln: pays, and fixes what the kiln will do to it (a seeded surprise). */
export function fire(s, draft, now, rand = Math.random) {
  const why = cantFire(s, now) || (missing(draft).length ? 'parts' : null);
  if (why) return { ok: false, reason: why };
  const k = kilnOf(s);
  s.zen -= firePrice();
  k.made = (k.made || 0) + 1;
  const parts = cleanParts(draft.parts);
  const seal = draft.seal || {};
  const pot = {
    v: 2, id: `k${now.toString(36)}`, no: k.made, clay: CLAYS[draft.clay] ? draft.clay : 'zhuni',
    shape: pick(SHAPES, draft.shape, 'round'), texture: textureOf(draft), body: cleanBody(draft.body), parts, colours: cleanColours(draft.colours),
    marks: (draft.marks || []).filter((x) => TOOLS.includes(x.t) && colourOk(x.c) && x.p?.length >= 2)
      .map((x) => ({ t: x.t, c: x.t === 'carve' ? null : x.c, w: x.w, p: x.p.slice() })),
    stamps: (draft.stamps || []).map(({ k: kind, x, y, s: sc, c }) => ({ k: pick(STAMPS, kind), x, y, s: sc, c: colourOk(c) ? c || null : null })),
    bands: (draft.bands || []).filter((b) => BANDS.includes(b.k)).slice(0, MAX_BANDS).map(({ k: kind, y, s: sc, c }) => ({ k: kind, y, s: sc, c: colourOk(c) ? c || null : null })),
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
export const threeMountains = (pot) => ['ear', 'loop'].includes(pot.parts?.handle);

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
