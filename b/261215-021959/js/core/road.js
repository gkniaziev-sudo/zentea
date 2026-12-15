// What opens day by day (Dec 2026, the user's call after the review: nothing is hidden, so a player
// sees what's ahead, but only one new thing speaks up each day). The day's tasks come on the second
// day of play, the first guest on the third, the places and earned items at their days of tea. The
// "Ahead" list in Today shows the next few; Bun teases the next one when it's a tea away.
import { teaDay, zenPerSecond, rewardIncome, isEarned, owns, teaSlots } from './game.js';
import { CUPS, TEAS, ACCESSORIES, DECOR } from './catalog.js';
import { FIRST_DAY } from './guests.js';

export const TASKS_DAY = 2;   // the day of play the day's tasks first come on

/**
 * The road: `by: 'day'` counts days of play (teaDay), `by: 'tea'` days with the tea of the day
 * brewed, as the places and earned items do. `tease` is Bun's line when it's one tea away.
 */
export const ROAD = [
  { id: 'guest', by: 'day', at: FIRST_DAY, name: 'Someone drops by', openName: 'Guests', tease: 'Hm, I smell guests. Someone comes tomorrow.' },
  { id: 'hongKong', by: 'tea', at: 7, name: 'Hong Kong', place: true, tease: 'One more tea, and we fly to Hong Kong!' },
  { id: 'teaHouse', by: 'tea', at: 14, name: 'Tea house', place: true, tease: 'One more tea, and our tea house opens!' },
  { id: 'bangkok', by: 'tea', at: 21, name: 'Bangkok', place: true, tease: 'One more tea, and Bangkok! I’m packing cups.' },
  { id: 'master', by: 'tea', at: 30, name: 'Old master: brows and beard', tease: 'One more tea, and I grow a beard!' },
  { id: 'zenith', by: 'tea', at: 90, name: 'Zenith robe', tease: 'One more tea… Something shines in me.' },
];

/** How far along a stop is: { have, at, left } (left counts days of play or teas still to come). */
export function progress(s, now, stop) {
  const have = stop.by === 'day' ? teaDay(s, now) : s.days.length;
  return { have: Math.min(have, stop.at), at: stop.at, left: Math.max(0, stop.at - have) };
}

/** The next `n` stops not reached yet, nearest first. */
export const ahead = (s, now, n = 3) => ROAD.filter((r) => progress(s, now, r).left > 0).slice(0, n);

/**
 * Bun's tease after the tea of the day: the stop that comes with the next day, or on the very first
 * tea, Hong Kong (a week away), so a new player knows there's a journey. Null if nothing is near.
 * Called after today's tea is counted, so a 'day' stop one day off and a 'tea' stop one tea off
 * both arrive tomorrow.
 */
export function teaseAfterTea(s, now) {
  if (s.days.length === 1) return 'Ooh, I dream of Hong Kong. A week of tea, and we go!';
  const next = ROAD.find((r) => progress(s, now, r).left === 1);
  return next ? next.tease : null;
}

// ---- A bonus every day (Dec 2026, the user's call: "every day a bonus, and the special ones simply
// open on their days"). Each day of tea that isn't a special stop has a bonus, collected in Today: a
// bag of zen most days, a bigger one each week, and every third day a gift from the cat, the cheapest
// thing of its kind not owned yet (a cup, something to wear, a plant, a tea, a cushion, a pot). Items
// aren't put to use: they wait in the collection, wardrobe or decor. Nothing left of a kind: zen.

const GIFT_KINDS = ['cup', 'accessory', 'plant', 'tea', 'cushion', 'pot'];

/** What day `n` of tea holds: a stop, a gift (its kind) or zen (`big` each week). */
export function dayPlan(n) {
  const stop = ROAD.find((r) => r.at === n);
  if (stop) return { n, stop };
  if (n % 3 === 2) return { n, gift: GIFT_KINDS[Math.floor(n / 3) % GIFT_KINDS.length] };
  return { n, zen: true, big: n % 7 === 0 };
}

/** A zen bonus: 200 and 15 minutes of income, a fifth more each week; ×3 for the weekly bag. */
export const bonusZen = (s, now, n) => Math.round((200 + rewardIncome(s, now, 900)) * (1 + 0.2 * Math.floor(n / 7)) * (n % 7 === 0 ? 3 : 1));

const sold = (it) => it.price > 0 && !isEarned(it);
/** The cheapest thing of `kind` not owned yet, as [kind, item], or null. */
export function giftFor(s, kind) {
  const pool = kind === 'cup' ? CUPS.filter((c) => c.id !== 'clay').map((c) => ['cup', c])
    : kind === 'tea' ? TEAS.map((x) => ['tea', x])
      : kind === 'accessory' ? ACCESSORIES.map((x) => ['accessory', x])
        : DECOR[kind].map((x) => [kind, x]);
  return pool.filter(([k, it]) => sold(it) && !owns(s, k, it.id)).sort((a, b) => a[1].price - b[1].price)[0] || null;
}

export const claimed = (s) => (s.road = s.road || {});
/** Days whose bonus is there to collect: reached, not a stop, not taken. */
export const readyDays = (s) => Array.from({ length: s.days.length }, (_, i) => i + 1).filter((n) => !dayPlan(n).stop && !claimed(s)[n]);

/**
 * Collects day `n`'s bonus: { zen } or { kind, id }, saved in `s.road[n]` (an item shows there
 * afterwards); null if it isn't ready. A gift with nothing left of its kind pays zen instead.
 */
export function claimDay(s, n, now) {
  const p = dayPlan(n);
  if (p.stop || n > s.days.length || claimed(s)[n]) return null;
  const g = p.gift && giftFor(s, p.gift);
  if (g) {
    const [kind, it] = g;
    if (kind === 'cup') { s.cups.push(it.id); const at = s.table.indexOf(null); if (at >= 0) s.table[at] = it.id; }
    else if (kind === 'tea') { s.teas.push(it.id); if (it.restHours) s.unpacked[it.id] = now; const at = s.slots.findIndex((x, i) => i < teaSlots(s) && !x); if (at >= 0) s.slots[at] = it.id; }
    else if (kind === 'accessory') s.accessories.push(it.id);
    else s.decor.push(`${kind}:${it.id}`);
    return (s.road[n] = { kind, id: it.id });
  }
  const zen = bonusZen(s, now, n);
  s.zen += zen;
  return (s.road[n] = { zen });
}

/** The days the carousel shows: from just before the first one to collect to a week ahead (and the next stop within two). */
export function shownDays(s) {
  const have = s.days.length;
  const first = Math.min(readyDays(s)[0] ?? have, Math.max(1, have - 2));
  let last = have + 7;
  const stop = ROAD.find((r) => r.at > have);
  if (stop && stop.at <= have + 14) last = Math.max(last, stop.at);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}
