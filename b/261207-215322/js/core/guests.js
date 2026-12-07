// Guests (Dec 2026, the user's idea: "not only Bun's whims: guests come, a panda, that kind of thing").
//
// From the second day of tea, one guest a day comes up to the terrace and sits on the deck by the tea
// table: the panda, the frog or the bluebird, the little friends from the design's old Pets tab. Each
// has a taste of their own (the panda sweet and soft, the frog fresh and green, the bird flowers and
// fruit) and asks for one of Bun's whims within it. A tea from the collection that answers it is
// drunk at once: the guest pays some zen, leaves a small gift and stays on the deck till the day
// ends. A wrong one is answered with what it tastes of, as Bun does. The guest book keeps who came,
// how often, what they drank and their gifts; five teas served and a guest is a friend, who pays
// half again. Like the day's tasks, everything is picked from the date, so reloads change nothing.
import { BY_ID, TEAS } from './catalog.js';
import { dayKey, zenPerSecond } from './game.js';
import { WHIM, fits, count } from './daily.js';

export const GUESTS = [
  { id: 'panda', name: 'Panda', likes: 'Likes sweet, soft tea.', wishes: ['sweet', 'creamy', 'honey', 'soft'],
    hello: 'Hello. I smelled tea from the bamboo grove.', thanks: 'Mmm. I could nap here.', gift: 'Bamboo shoot' },
  { id: 'frog', name: 'Frog', likes: 'Likes fresh, green tea.', wishes: ['fresh', 'herbal', 'nutty'],
    hello: 'Ribbit. It rained all night. Is the kettle on?', thanks: 'Ribbit! Like a pond in spring.', gift: 'Lotus seed' },
  { id: 'bird', name: 'Bluebird', likes: 'Likes flowers and fruit.', wishes: ['floral', 'fruity'],
    hello: 'Tweet! I flew over three mountains for this.', thanks: 'Tweet tweet! I’ll sing about it.', gift: 'Blue feather' },
];
export const GUEST = Object.fromEntries(GUESTS.map((g) => [g.id, g]));

/** Five teas served and a guest is a friend, who pays half again. */
export const FRIEND_AT = 5;
export const FIRST_DAY = 2;    // days of tea before the first guest comes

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

export const book = (s) => (s.guestBook = s.guestBook || {});
export const entry = (s, id) => (book(s)[id] = book(s)[id] || { visits: 0, served: 0, teas: {}, gifts: 0 });
export const isFriend = (s, id) => (book(s)[id]?.served || 0) >= FRIEND_AT;

/** What a guest pays: a little more than Bun's whim, half again from a friend. */
export function guestZen(s, id, now) {
  const z = 300 + 2400 * zenPerSecond(s, now);
  return Math.round(isFriend(s, id) ? z * 1.5 : z);
}

/**
 * Today's guest, made the first time the day is seen: { day, id, wish, served, seen }, or null
 * before the second day of tea or with no tea at all. Usually one whose wish a tea owned answers.
 */
export function guestToday(s, now) {
  const day = dayKey(now);
  if (s.guest && s.guest.day === day) return s.guest;
  if (s.days.length < FIRST_DAY || !s.teas.length) return null;
  const r = rng(`zentea/guest/${day}`);
  const options = GUESTS.flatMap((g) => g.wishes.map((w) => ({ id: g.id, wish: w })));
  const answered = options.filter((o) => s.teas.some((t) => fits(WHIM[o.wish], t)));
  const o = answered.length && (r() < 0.75 || answered.length === options.length) ? pick(r, answered) : pick(r, options);
  s.guest = { day, id: o.id, wish: o.wish, served: null, seen: false };
  entry(s, o.id).visits += 1;
  return s.guest;
}

/** Whether a tea the player owns answers today's guest. */
export const canAnswer = (s) => !!s.guest && s.teas.some((t) => fits(WHIM[s.guest.wish], t));

/** The cheapest tea in the shop that would answer, for the cat's hint. */
export const shopTeaFor = (s) => TEAS.filter((t) => !s.teas.includes(t.id) && fits(WHIM[s.guest.wish], t.id)).sort((a, b) => a.price - b.price)[0] || null;

/** Offers today's guest a tea. Returns { ok, zen, friend (just became one) } or { ok: false, wrong }. */
export function serveGuest(s, teaId, now) {
  const g = s.guest;
  if (!g || g.day !== dayKey(now) || g.served || !s.teas.includes(teaId)) return { ok: false };
  if (!fits(WHIM[g.wish], teaId)) return { ok: false, wrong: true };
  const z = guestZen(s, g.id, now);
  g.served = teaId;
  const e = entry(s, g.id);
  e.served += 1; e.gifts += 1;
  e.teas[teaId] = (e.teas[teaId] || 0) + 1;
  count(s, 'guests');
  s.zen += z; s.earned += z;
  return { ok: true, zen: z, friend: e.served === FRIEND_AT };
}

/** The tea a guest has had most often, or null. */
export function favourite(s, id) {
  const teas = Object.entries(book(s)[id]?.teas || {}).sort((a, b) => b[1] - a[1]);
  return teas.length ? BY_ID.tea[teas[0][0]] : null;
}
