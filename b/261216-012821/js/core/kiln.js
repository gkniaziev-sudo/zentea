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
import { BODIES, CUP_BODIES, SPOUTS, HANDLES, LIDS, KNOBS, COLOURS, TEXTURES as TEX, cleanBody, cleanCupBody, bodyOf, cupBodyOf, craftPot } from '../art/craftpot.js';

/** The body shapes and every part's options, in the order the carousels show them. */
export const SHAPES = Object.keys(BODIES);
export const BODIES_OF = (shape) => BODIES[shape];
/** Textures pressed into the body; a body shape may come with one of its own. */
export const TEXTURES = Object.keys(TEX);
export const textureOf = (pot) => (TEXTURES.includes(pot?.texture) ? pot.texture : (pot?.kind === 'cup' ? CUP_BODIES : BODIES)[pot?.shape]?.tex || 'none');
/** Cups (bowls for Chinese tea, no handles; Dec 10, 2026): their own shapes, and an inside of their own colour. */
export const CUP_SHAPES = Object.keys(CUP_BODIES);
export const CUP_COLOUR_PARTS = ['body', 'inside'];
export const isCup = (p) => p?.kind === 'cup';
export const colourParts = (p) => (isCup(p) ? CUP_COLOUR_PARTS : COLOUR_PARTS);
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
export const STAMP_SIZE = [0.4, 2.4];
export const STAMPS = ['cloud', 'crane', 'bamboo', 'plum', 'koi', 'wave', 'mountain', 'moon', 'leaf', 'lotus', 'cat', 'bun', 'tea', 'zen'];
/** Patterns that wrap round the body as a band; a pot takes up to eight. */
export const BANDS = ['dots', 'zigzag', 'waves', 'scales', 'flowers', 'stripes'];
export const MAX_BANDS = 8;
const colourOk = (c) => c == null || COLOURS[c] != null;
/** The seal pressed into the base: its outline and what's in it (the nick's first letter or a character). */
export const SEAL_SHAPES = ['square', 'round', 'gourd'];
export const SEAL_CHARS = ['茶', '禅', '福', '静', '月', '心'];
export const SURPRISES = ['pear', 'fire', 'sweat'];
/** A glazed pot's surprises are the glaze's own: crackle (开片), a tear by the foot (泪痕), a kiln change (窑变). */
export const GLAZE_SURPRISES = ['crackle', 'tear', 'change'];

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

export const newCupDraft = () => ({
  v: 2, kind: 'cup', step: 'shape', clay: 'duanni', shape: 'tulip', texture: 'none', body: cupBodyOf('tulip'),
  parts: {}, colours: { inside: 'milk' }, marks: [], stamps: [], bands: [], seal: { shape: 'round', ch: null }, sealed: false,
});
export const newDraft = (kind) => (kind === 'cup' ? newCupDraft() : {
  v: 2, step: 'shape', clay: 'zhuni', shape: 'round', texture: 'none', body: bodyOf('round'),
  parts: { spout: null, handle: null, lid: null, knob: 'ball' }, colours: {},
  marks: [], stamps: [], bands: [], seal: { shape: 'square', ch: null }, sealed: false,
});
export const points = (d) => d.marks.reduce((n, k) => n + k.p.length / 2, 0) + d.stamps.length * 4 + (d.bands || []).length * 6;
/** The parts still to add before firing. */
export const missing = (d) => (isCup(d) ? [] : NEEDED.filter((p) => !d.parts?.[p]));

/** Valid parts from whatever was saved (a part not chosen yet stays null; the knob defaults to a ball). */
export function cleanParts(p = {}) {
  if (p.handle === 'over') p = { ...p, handle: 'loop' };   // the arch over the top was taken out
  const out = Object.fromEntries(Object.entries(PARTS).map(([k, list]) => [k, pickOrNull(list, p[k])]));
  out.knob = out.knob || 'ball';
  return out;
}
export function cleanColours(c = {}, kind = 'pot') {
  return Object.fromEntries((kind === 'cup' ? CUP_COLOUR_PARTS : COLOUR_PARTS).filter((k) => c[k] && COLOURS[c[k]]).map((k) => [k, c[k]]));
}

/** About what the pot holds, in ml, from its body: a teapot 100 to 300, a bowl 15 to 60 (the aroma cup about
 *  25), so a teapot fills three or four bowls, as gongfu tea goes (the tea expert's review, Dec 10, 2026). */
export function volume(pot) {
  const b = isCup(pot) ? cleanCupBody(pot.body) : cleanBody(pot.body);
  const v = b.r.reduce((a, r) => a + r * r, 0) / 6 * b.h;
  if (isCup(pot)) return Math.round(Math.max(15, Math.min(60, v / 110)) / 5) * 5;
  return Math.round(Math.max(100, Math.min(300, v / 55)) / 10) * 10;
}

// Older saves. The first kiln kept whole shop pots and painted strokes (v0); the second, Yixing parts with
// slip, carving, gold and enamel in the box's units (v1). Both become pots of the new kind: the nearest body
// shape and parts, in bare clay, their strokes moved into the body's units.
const OLD_SHAPES = {
  xishi: ['xishi', 'curve', 'inverted', 'inset', 'ball'], shipiao: ['shipiao', 'straight', 'triangle', 'pressed', 'bridge'],
  fanggu: ['fanggu', 'long', 'ear', 'pressed', 'button'], panhu: ['panhu', 'stubby', 'ear', 'inset', 'flat'],
  bamboo: ['bamboo', 'bamboo', 'bamboo', 'pressed', 'bamboo'], lotus: ['lotus', 'curve', 'ear', 'pressed', 'bud'],
  dragon: ['xishi', 'curve', 'ear', 'pressed', 'ball'], celadon: ['panhu', 'curve', 'ear', 'pressed', 'ball'],
};
const V1 = {
  body: { xishi: 'xishi', shipiao: 'shipiao', fanggu: 'fanggu', panhu: 'panhu', bamboo: 'bamboo', lotus: 'lotus', duoqiu: 'duoqiu', pear: 'pear' },
  spout: { straight: 'straight', curve: 'curve', swan: 'swan', three: 'long', duck: 'stubby', bamboo: 'bamboo' },
  handle: { ear: 'ear', inverted: 'inverted', triangle: 'triangle', bamboo: 'bamboo', overhead: 'loop' },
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
  if (!Array.isArray(k.cupLooks)) k.cupLooks = [null, null, null];
  // the arch handle over the top was taken out (Dec 10, 2026): pots and drafts that had it get the loop
  for (const p of [...k.pots, k.firing?.pot, k.draft].filter(Boolean)) if (p.parts?.handle === 'over') p.parts = { ...p.parts, handle: 'loop' };
  if (k.pots.some((p) => p.v !== 2) || (k.firing && k.firing.pot.v !== 2) || (k.draft && k.draft.v !== 2)) {
    k.pots = k.pots.map((p) => upgrade(p));
    if (k.firing) k.firing.pot = upgrade(k.firing.pot);
    if (k.draft) k.draft = { ...newDraft(), ...upgrade(k.draft, true), step: 'shape', sealed: !!k.draft.sealed };
  }
  return k;
}

/** Why the draft can't go in now, or null. */
export function cantFire(s, now, draft = kilnOf(s).draft) {
  const k = kilnOf(s);
  if (k.firing) return 'busy';
  if (k.pots.length >= MAX_POTS) return 'full';
  if (draft && missing(draft).length) return 'parts';
  if (s.zen < firePrice()) return 'zen';
  return null;
}

/** Puts a draft in the kiln: pays, and fixes what the kiln will do to it (a seeded surprise). */
export function fire(s, draft, now, rand = Math.random) {
  const why = cantFire(s, now, draft);
  if (why) return { ok: false, reason: why };
  const k = kilnOf(s);
  s.zen -= firePrice();
  k.made = (k.made || 0) + 1;
  const cup = isCup(draft);
  const parts = cup ? {} : cleanParts(draft.parts);
  const seal = draft.seal || {};
  const pot = {
    v: 2, id: `k${now.toString(36)}`, no: k.made, clay: CLAYS[draft.clay] ? draft.clay : 'zhuni',
    ...(cup ? { kind: 'cup', shape: pick(CUP_SHAPES, draft.shape, 'tulip'), body: cleanCupBody(draft.body) } : { shape: pick(SHAPES, draft.shape, 'round'), body: cleanBody(draft.body) }),
    texture: textureOf(draft), parts, colours: cleanColours(draft.colours, cup ? 'cup' : 'pot'),
    marks: (draft.marks || []).filter((x) => TOOLS.includes(x.t) && colourOk(x.c) && x.p?.length >= 2)
      .map((x) => ({ t: x.t, c: x.t === 'carve' ? null : x.c, w: x.w, p: x.p.slice() })),
    stamps: (draft.stamps || []).map(({ k: kind, x, y, s: sc, c, r, f }) => ({ k: pick(STAMPS, kind), x, y, s: sc, c: colourOk(c) ? c || null : null,
      ...(Number.isFinite(r) && Math.round(r) % 360 ? { r: ((Math.round(r) % 360) + 360) % 360 } : {}), ...(f ? { f: true } : {}) })),
    bands: (draft.bands || []).filter((b) => BANDS.includes(b.k)).slice(0, MAX_BANDS).map(({ k: kind, y, s: sc, c }) => ({ k: kind, y, s: sc, c: colourOk(c) ? c || null : null })),
    seal: { shape: pick(SEAL_SHAPES, seal.shape), ch: String(seal.ch || '').slice(0, 2) || null },
    name: null, seed: Math.floor(rand() * 1e9), at: now,
  };
  const jokes = pot.colours.body ? GLAZE_SURPRISES : SURPRISES;
  pot.surprise = rand() < SURPRISE ? jokes[Math.floor(rand() * jokes.length)] : null;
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
/** "Three mountains in a row" (三山齐), measured, not guessed from the handle's kind: the spout's tip, the mouth
 *  and the top of the handle stand level, within about a sixth of the body's height. A handle over the top
 *  never counts. */
export function threeMountains(pot) {
  if (isCup(pot) || !pot.parts?.spout || !pot.parts?.handle) return false;
  const body = cleanBody(pot.body);
  const r = craftPot({ ...pot.parts, shape: pot.shape, body, clay: pot.clay, colours: {} }, { fit: 'fixed', lid: false, shadow: false });
  const sp = r.partBox.spout, hd = r.partBox.handle;
  if (!sp || !hd) return false;
  const rim = r.oy - body.h * r.k, tol = Math.max(2, body.h * r.k * 0.16);
  return Math.abs(sp[1] - rim) <= tol && Math.abs(hd[1] - rim) <= tol;
}

/** Shows a pot of one's own on the tea table in place of the vessel (null: the vessel itself). */
export function setLook(s, id) {
  const k = kilnOf(s);
  if (id != null && !k.pots.some((p) => p.id === id && !isCup(p))) return false;
  k.look = id;
  return true;
}
/** A cup of one's own on the table in place of the cup at a place (0–2): looks only, that cup still earns. */
export function setCupLook(s, id, place) {
  const k = kilnOf(s);
  if (id != null && !k.pots.some((p) => p.id === id && isCup(p))) return false;
  if (id != null) k.cupLooks = k.cupLooks.map((x) => (x === id ? null : x));
  if (place >= 0 && place < 3) k.cupLooks[place] = id;
  return true;
}
export const cupLookAt = (s, i) => { const k = s.kiln; const id = k?.cupLooks?.[i]; return id ? k.pots.find((p) => p.id === id) || null : null; };
export const cupPlaceOf = (s, id) => (s.kiln?.cupLooks || []).indexOf(id);
export const lookPot = (s) => { const k = s.kiln; return k && k.look ? kilnOf(s).pots.find((p) => p.id === k.look) || null : null; };

/** Lets a pot go (the player's own choice, from its card). */
export function breakPot(s, id) {
  const k = kilnOf(s);
  const n = k.pots.length;
  k.pots = k.pots.filter((p) => p.id !== id);
  if (k.look === id) k.look = null;
  k.cupLooks = k.cupLooks.map((x) => (x === id ? null : x));
  return k.pots.length < n;
}
