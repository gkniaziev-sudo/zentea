// The potter's kiln (Dec 9, 2026, the user's call: "more fun and creativity than grind"): make a teapot of
// your own. Pick one of the eight shapes and a clay, paint it with a brush and stamps, put your seal on it
// and fire it. Firing costs a fixed price in zen and takes a few real hours; the kiln changes the colours a
// little (the clay deepens and gains a sheen, gold shines) and now and then gives a surprise glaze (窑变,
// "kiln change"). The pot is yours to put on the tea table, where it shows in place of the vessel in use:
// it's looks only, and the zen still comes from the vessel bought in the shop. No materials, no levels.
import { RULES } from './game.js';

export const SHAPES = ['xishi', 'shipiao', 'fanggu', 'panhu', 'bamboo', 'lotus', 'dragon', 'celadon'];
/** The clays, as Yixing has them: red zhuni, purple zisha, yellow duanni, black and green. */
export const CLAYS = {
  zhuni: { hex: '#A04C30', name: 'Red clay' },
  zisha: { hex: '#6E4048', name: 'Purple clay' },
  duanni: { hex: '#C9A268', name: 'Yellow clay' },
  heini: { hex: '#3E3430', name: 'Black clay' },
  lvni: { hex: '#7F8C5A', name: 'Green clay' },
};
/** The brush's colours: ink, gold, cobalt, cinnabar and a white slip that shows on dark clay. */
export const INKS = { ink: '#211B19', gold: '#D9A441', cobalt: '#2E4C9C', cinnabar: '#B83A2A', slip: '#F1E6D2' };
export const STAMPS = ['cloud', 'crane', 'bamboo', 'plum', 'tea', 'zen'];
export const BRUSHES = { thin: 1.1, thick: 2.6 };

/** A firing, in zen as shown (the catalogue price times RULES.priceScale, like everything else). */
export const firePrice = () => Math.round(100000 * RULES.priceScale);
export const FIRE_HOURS = 3;
/** Kiln changes: about one firing in six comes out with a surprise glaze. */
export const SURPRISE = 1 / 6;
/** Limits that keep the save small (it goes to Telegram's CloudStorage): points per pot, pots kept. */
export const MAX_POINTS = 2400;
export const MAX_POTS = 24;

const H = 3600e3;
export const kilnOf = (s) => (s.kiln = s.kiln || { pots: [], firing: null, look: null, made: 0 });
export const newDraft = () => ({ shape: 'xishi', clay: 'zhuni', strokes: [], stamps: [] });
export const points = (d) => d.strokes.reduce((n, k) => n + k.p.length / 2, 0) + d.stamps.length * 4;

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
  const pot = {
    id: `k${now.toString(36)}`, no: k.made, shape: SHAPES.includes(draft.shape) ? draft.shape : 'xishi',
    clay: CLAYS[draft.clay] ? draft.clay : 'zhuni',
    strokes: draft.strokes.map((x) => ({ c: x.c, w: x.w, p: x.p.slice() })), stamps: draft.stamps.map((x) => ({ ...x })),
    seal: String(draft.seal || '').slice(0, 1), seed: Math.floor(rand() * 1e9), surprise: rand() < SURPRISE, at: now,
  };
  k.firing = { pot, readyAt: now + FIRE_HOURS * H };
  return { ok: true, pot };
}

export const firingLeft = (s, now) => { const f = kilnOf(s).firing; return f ? Math.max(0, f.readyAt - now) : 0; };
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

/** Shows a pot of one's own on the tea table in place of the vessel (null: the vessel itself). */
export function setLook(s, id) {
  const k = kilnOf(s);
  if (id != null && !k.pots.some((p) => p.id === id)) return false;
  k.look = id;
  return true;
}
export const lookPot = (s) => { const k = s.kiln; return k && k.look ? k.pots.find((p) => p.id === k.look) || null : null; };

/** Lets a pot go (the player's own choice, from its card). */
export function breakPot(s, id) {
  const k = kilnOf(s);
  const n = k.pots.length;
  k.pots = k.pots.filter((p) => p.id !== id);
  if (k.look === id) k.look = null;
  return k.pots.length < n;
}
