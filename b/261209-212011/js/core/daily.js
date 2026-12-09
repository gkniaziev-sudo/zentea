// The day's tasks and Bun's tea whim (Dec 2026, the user's ideas from a brainstorm with friends:
// "Чайные капризы" and "tasks of the day: tap so many times, drink so many cups").
//
// Every day brings three tasks, picked from a pool by the date (the same all day, whatever reloads),
// each worth some zen, and a bonus for all three. Progress is counted from the state, not from
// hooks: what a counter was when the day began, against what it is now (taps, owned pieces, upgrade
// levels, days of tea, and `s.count` for sips, peaks, try-ons and trips, which the UI bumps).
//
// Bun's whim: once a day he wants a taste ("Something creamy"). Any tea in the collection with that
// taste in its tags satisfies him, for a reward; a wrong one gets a kind "not that one". When no tea
// owned fits, the card names the cheapest one in the shop that does, so the whim is also a goal.
import { TEAS, BY_ID } from './catalog.js';
import { dayKey, zenPerSecond, canWater, MAX_LEVEL } from './game.js';
/** Some owned cup or teapot is still below the top level. */
const canStillUpgrade = (s) => [...s.cups.map((id) => `cup:${id}`), ...s.teaware.filter((id) => BY_ID.teaware[id].kind === 'vessel').map((id) => `vessel:${id}`)].some((k) => (s.levels[k] || 0) < MAX_LEVEL);

/** Bun's cravings: a short line and the tea tags that answer it. */
export const WHIMS = [
  { id: 'creamy', line: 'Something creamy, like milk foam.', tags: ['Creamy', 'Buttery'] },
  { id: 'floral', line: 'Something that smells of flowers.', tags: ['Floral', 'Orchid', 'Jasmine'] },
  { id: 'honey', line: 'Something honeyed. Bees should be jealous.', tags: ['Honey'] },
  { id: 'fresh', line: 'Something fresh, like morning air.', tags: ['Fresh', 'Light'] },
  { id: 'sweet', line: 'Something sweet. I’m a bun, after all.', tags: ['Sweet', 'Sweet finish', 'Sweet potato'] },
  { id: 'fruity', line: 'Something fruity, like a ripe peach.', tags: ['Fruity', 'Melon', 'Ripe fruit', 'Apricot', 'Muscat', 'Longan'] },
  { id: 'nutty', line: 'Something nutty, like roasted chestnuts.', tags: ['Nutty', 'Chestnut', 'Toasty'] },
  { id: 'warm', line: 'Something roasty, warm as a crust.', tags: ['Roasted', 'Warming', 'Toasty', 'Malty', 'Cocoa'] },
  { id: 'smoky', line: 'Something smoky, like a campfire.', tags: ['Smoky', 'Hint of smoke', 'Pine'] },
  { id: 'deep', line: 'Something earthy, like woods after rain.', tags: ['Earthy', 'Woody', 'Deep', 'Mineral'] },
  { id: 'soft', line: 'Something soft. Like a pillow, but tea.', tags: ['Mellow', 'Smooth', 'Delicate'] },
  { id: 'herbal', line: 'Something herbal, like a summer meadow.', tags: ['Herbal', 'Licorice', 'Hay'] },
];
export const WHIM = Object.fromEntries(WHIMS.map((w) => [w.id, w]));
export const fits = (whim, teaId) => BY_ID.tea[teaId].tags.some((t) => whim.tags.includes(t));
export const teasFor = (whim) => TEAS.filter((t) => fits(whim, t.id));

// ---- Counters --------------------------------------------------------------------------------

/** Bumps a counter the UI keeps: 'sips', 'peaks', 'tryons', 'trips'. */
export function count(s, key, n = 1) {
  s.count = s.count || {};
  s.count[key] = (s.count[key] || 0) + n;
}

/** Everything the tasks measure, as it stands now. */
function counters(s) {
  const c = s.count || {};
  return {
    taps: s.taps,
    peaks: c.peaks || 0,
    sips: c.sips || 0,
    tryons: c.tryons || 0,
    trips: c.trips || 0,
    whims: c.whims || 0,
    guests: c.guests || 0,
    pots: c.pots || 0,
    waters: c.waters || 0,
    days: s.days.length,
    bought: s.teaware.length + s.cups.length + s.teas.length + s.robes.length + s.accessories.length + s.decor.length,
    upgrades: Object.values(s.levels).reduce((a, b) => a + b, 0),
  };
}

// ---- Tasks -----------------------------------------------------------------------------------

/**
 * The pool. `goal(s)` is how many; `when(s, ctx)` says whether it can be asked today. Lines follow
 * VOICE.md: a verb first, a number, nothing more.
 */
export const TASKS = {
  tap: { counter: 'taps', line: 'Tap Bun {n} times', goal: (s) => { const n = s.days.length; return n < 3 ? 60 : n < 10 ? 120 : n < 30 ? 200 : n < 60 ? 300 : 400; } },
  peak: { counter: 'peaks', line: 'Tap Bun all the way up', goal: () => 1 },
  sip: { counter: 'sips', line: 'Drink {n} cups with Bun', goal: (s) => (s.table.filter(Boolean).length > 1 ? 3 : 2), when: (s) => s.table.some(Boolean) },
  brew: { counter: 'days', line: 'Brew the tea of the day', goal: () => 1, when: (s, c) => !c.brewed },
  buy: { counter: 'bought', line: 'Buy something new', goal: () => 1 },
  tryon: { counter: 'tryons', line: 'Try something on in the wardrobe', goal: () => 1 },
  upgrade: { counter: 'upgrades', line: 'Upgrade a cup or a teapot', goal: () => 1, when: (s) => s.cups.length > 0 && s.days.length >= 3 && canStillUpgrade(s) },
  trip: { counter: 'trips', line: 'Go to another place', goal: () => 1, when: (s, c) => c.places > 1 },
  whim: { counter: 'whims', line: 'Give Bun the tea he wants', goal: () => 1, when: (s, c) => c.whimFits },
  pot: { counter: 'pots', line: 'Start infusions on a timer', goal: () => 1 },
  guest: { counter: 'guests', line: 'Treat the guest to tea', goal: () => 1, when: (s, c) => c.guestFits },
  water: { counter: 'waters', line: 'Water the plants', goal: () => 1, when: (s, c) => c.canWater },
};

/** A small seeded random for the day, so the same day always gives the same picks. */
function rng(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
const pick = (r, list) => list[Math.floor(r() * list.length)];

/** Rewards, from the table's income so they keep mattering (the tea of the day pays 150 + 30 minutes). */
export const taskZen = (s, now) => Math.round(100 + 600 * zenPerSecond(s, now));
export const bonusZen = (s, now) => Math.round(300 + 1800 * zenPerSecond(s, now));
export const whimZen = (s, now) => Math.round(200 + 1800 * zenPerSecond(s, now));

/** Bun's whim for a day: usually one a tea he owns answers, sometimes one that points to the shop. */
function chooseWhim(s, r) {
  if (!s.teas.length) return null;
  const owned = WHIMS.filter((w) => s.teas.some((id) => fits(w, id)));
  const cheapestNew = (w) => Math.min(...teasFor(w).filter((t) => !s.teas.includes(t.id)).map((t) => t.price), Infinity);
  const goals = WHIMS.filter((w) => !owned.includes(w) && cheapestNew(w) < Infinity).sort((a, b) => cheapestNew(a) - cheapestNew(b)).slice(0, 3);
  if (owned.length && (r() < 0.7 || !goals.length)) return pick(r, owned).id;
  return goals.length ? pick(r, goals).id : null;
}

/**
 * Today's tasks and whim, made when the day is first seen. `ctx`: { places (how many are open), guestFits
 * (a tea owned answers today's guest, js/core/guests.js) }.
 * Returns s.daily: { day, base, tasks: [{ id, goal, claimed }], bonus, whim: { id, served } }.
 */
export function today(s, now, ctx = {}) {
  const day = dayKey(now);
  if (s.daily && s.daily.day === day) {
    // A first tea bought later in the day brings the whim then.
    if (!s.daily.whim && s.teas.length) { const w = chooseWhim(s, rng(`zentea/${day}/later`)); if (w) s.daily.whim = { id: w, served: null }; }
    return s.daily;
  }
  const r = rng(`zentea/${day}`);
  const brewed = s.days.includes(day);
  const whim = chooseWhim(s, r);
  const c = { places: ctx.places || 1, brewed, guestFits: !!ctx.guestFits, whimFits: !!whim && s.teas.some((id) => fits(WHIM[whim], id)), canWater: canWater(s, now) };
  const able = Object.keys(TASKS).filter((k) => !TASKS[k].when || TASKS[k].when(s, c));
  // One about tapping Bun, then two others.
  const first = pick(r, able.filter((k) => k === 'tap' || k === 'peak'));
  const rest = able.filter((k) => k !== 'tap' && k !== 'peak');
  const chosen = [first];
  while (chosen.length < 3 && rest.length) chosen.push(rest.splice(Math.floor(r() * rest.length), 1)[0]);
  s.daily = {
    day, base: counters(s), bonus: false,
    tasks: chosen.map((id) => ({ id, goal: TASKS[id].goal(s), claimed: false })),
    whim: whim ? { id: whim, served: null } : null,
  };
  return s.daily;
}

/** How far a task has come today (capped at its goal). */
export function progress(s, task) {
  const key = TASKS[task.id].counter;
  return Math.min(task.goal, Math.max(0, counters(s)[key] - (s.daily.base[key] || 0)));
}
export const done = (s, task) => progress(s, task) >= task.goal;

/** Collects a finished task's zen. Returns the zen, or 0. */
export function claim(s, i, now) {
  const task = s.daily && s.daily.tasks[i];
  if (!task || task.claimed || !done(s, task)) return 0;
  task.claimed = true;
  const z = taskZen(s, now);
  s.zen += z; s.earned += z;
  return z;
}

/** The bonus once all three are collected. Returns the zen, or 0. */
export function claimBonus(s, now) {
  const d = s.daily;
  if (!d || d.bonus || !d.tasks.every((t) => t.claimed)) return 0;
  d.bonus = true;
  const z = bonusZen(s, now);
  s.zen += z; s.earned += z;
  return z;
}

/** Offers Bun a tea for his whim. Returns { ok, zen } or { ok: false }. */
export function serve(s, teaId, now) {
  const w = s.daily && s.daily.whim;
  if (!w || w.served || !s.teas.includes(teaId)) return { ok: false };
  if (!fits(WHIM[w.id], teaId)) return { ok: false, wrong: true };
  w.served = teaId;
  count(s, 'whims');
  const z = whimZen(s, now);
  s.zen += z; s.earned += z;
  return { ok: true, zen: z };
}

/** How many things wait to be collected or done today, for the badge. */
export function waiting(s) {
  const d = s.daily;
  if (!d) return 0;
  const ready = d.tasks.filter((t) => !t.claimed && done(s, t)).length + (!d.bonus && d.tasks.every((t) => t.claimed) ? 1 : 0);
  return ready;
}

/** The cheapest tea in the shop that would answer the whim, for the cat's hint. */
export function shopTeaFor(s, whimId) {
  return teasFor(WHIM[whimId]).filter((t) => !s.teas.includes(t.id)).sort((a, b) => a.price - b.price)[0] || null;
}

