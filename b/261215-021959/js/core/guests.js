// Guests (Dec 2026, the user's idea: "not only Bun's whims: guests come, a panda, that kind of thing").
//
// From the third day of play, guests come up to the terrace and sit on the deck by the tea table for an
// hour (the user's call, Dec 8, 2026: a whole day was too long), up to three a day, the next about three
// hours after one leaves, arriving while the game is open: the panda, the frog or the bluebird, the little friends from the design's old Pets tab. Each
// has a taste of their own (the panda sweet and soft, the frog fresh and green, the bird flowers and
// fruit) and asks for one of Bun's whims within it. A tea from the collection that answers it is
// drunk at once: the guest pays some zen and leaves a small gift, once a visit; after that more cups can be
// poured as long as they stay, for the company (the reward is for the tea together, not the pours). A wrong one is answered with what it tastes of, as Bun does. The guest book keeps who came,
// how often, what they drank and their gifts. Friendship grows with teas served (the user's pick of
// the ideas, Dec 2026): 5 a friend (pays ×1.5, gives Bun its cushion), 15 a close friend (×1.75, a
// plant for the terrace), 30 a best friend (×2, a clay figure of itself for the tea table); and every
// ten gifts make something for Bun to wear (bamboo shoots a sprig, lotus seeds a leaf hat, blue
// feathers a feather). Like the day's tasks, everything is picked from the date, so reloads change nothing.
import { BY_ID, TEAS } from './catalog.js';
import { dayKey, teaDay, zenPerSecond, rewardIncome, FRIEND_LEVELS, FRIEND_PAY, friendLevel, friendPoints, grantGiftItems, plantBonus } from './game.js';
import { WHIM, fits, count } from './daily.js';

// Each guest speaks in a voice of their own (VOICE.md, Dec 8, 2026): the panda slow and sleepy, all
// "mmm…", honey and naps; the frog a chatty weather forecaster, puddles and ponds, never glum; the
// bluebird quick and excited, news from far places. Their wishes are their own words for Bun's whims.
export const GUESTS = [
  { id: 'panda', about: 'Lives in the bamboo grove below the temple. Sleeps most of the day and wakes up for tea and honey.', name: 'Panda', likes: 'Likes sweet, soft tea.', wishes: ['sweet', 'creamy', 'honey', 'soft'],
    hello: ['Mmm… hi. I smelled tea in my sleep.', 'Hi… I walked slowly. Very slowly.', 'Mmm… I followed my nose. It knows the way.', 'Hi… I brought a yawn. Want half?'],
    wish: { sweet: 'Mmm… something sweet, like honey cake.', creamy: 'Mmm… something creamy. Like warm milk.',
      honey: 'Honey… is there a tea that tastes of honey?', soft: 'Something soft… like a blanket.' },
    wrong: { bold: ['Mmm… too strong. I wanted a nap.'], fresh: ['Mmm… too fresh. I’m still sleepy.'], other: ['Mmm… no. Something sweeter?'] },
    thanks: ['Mmm… sweet. May I nap here a little?', 'Mmm… like honey on bamboo. Thank you, Bun.', 'Mmm… so cosy. My eyes are closing by themselves.'],
    more: ['Mmm… one more. The second is sweeter.', 'Mmm… another? I won’t say no.', 'Mmm… slowly. Like this.'], gift: 'Bamboo shoot' },
  { id: 'frog', about: 'Lives in the lotus pond by the temple stairs. Forecasts the rain for the whole valley, and is usually right.', name: 'Frog', likes: 'Likes fresh, green tea.', wishes: ['fresh', 'herbal', 'nutty'],
    hello: ['Ribbit. It rained all night. Is the kettle on?', 'Ribbit! Puddles everywhere today. Lovely!', 'Ribbit! Forecast: sunny, chance of tea.', 'Ribbit! I hopped all the way. Ninety-nine hops!'],
    wish: { fresh: 'Ribbit! Something green and fresh, like me.', herbal: 'Ribbit. Something that smells of a wet meadow.',
      nutty: 'Ribbit! Something nutty. Frogs like nuts. Probably.' },
    wrong: { bold: ['Ribbit. Too dark for my pond. Something greener?'], other: ['Ribbit! Tasty, but my pond says no.', 'Ribbit. Not that. Something greener?'] },
    thanks: ['Ribbit! Like jumping into a spring pond!', 'Ribbit! Now I’ll croak all evening. Thank you!', 'Ribbit! Tomorrow’s forecast: more tea!'],
    more: ['Ribbit! Another pour! Like a second rain.', 'Ribbit! The leaves are just waking up.', 'Ribbit! Fill it up to the brim!'], gift: 'Lotus seed' },
  { id: 'bird', about: 'Carries news and letters between the mountain villages. Knows where the plums bloom first.', name: 'Bluebird', likes: 'Likes flowers and fruit.', wishes: ['floral', 'fruity'],
    hello: ['Tweet-tweet! Flew over three mountains. Any tea?', 'Tweet! News from the valley: the plums are out!', 'Tweet! The goat on the hill has a new bell!', 'Tweet-tweet! Fresh gossip, hot tea, deal?'],
    wish: { floral: 'Tweet! Something with flowers, like plums in bloom!', fruity: 'Tweet! Something fruity! I love berries!' },
    wrong: { bold: ['Tweet? Too heavy! I can’t fly on that!'], other: ['Tweet? No-no, not that one!', 'Tweet! Not that! Another one?'] },
    thanks: ['Tweet! I’ll tell every mountain!', 'Tweet-tweet! Best tea in the valley!', 'Tweet! I’m so light I could fly backwards!'],
    more: ['Tweet-tweet! One more, then I fly!', 'Tweet! More! The third is the best!', 'Tweet! A drop more, please!'], gift: 'Blue feather' },
];
/** Tastes that read as strong, and as fresh: a wrong tea is answered by what it is (the tea expert's note). */
const BOLD = ['Roasted', 'Smoky', 'Hint of smoke', 'Malty', 'Cocoa', 'Mineral', 'Earthy', 'Woody', 'Deep', 'Warming', 'Pine', 'Toasty', 'Bittersweet'];
const FRESH = ['Fresh', 'Light', 'Delicate', 'Hay'];
/** What a guest says to a tea that isn't their wish: by its taste, then by turn (`n`). */
export function wrongLine(id, tea, n = 0) {
  const w = GUEST[id].wrong;
  const kind = tea.tags.some((x) => BOLD.includes(x)) && w.bold ? 'bold' : tea.tags.some((x) => FRESH.includes(x)) && w.fresh ? 'fresh' : 'other';
  return lineOf(w[kind], n);
}
/** A guest's line from one of their lists, steady for the day (`n`: visits, or teas offered). */
export const lineOf = (list, n = 0) => list[Math.abs(n) % list.length];
export const GUEST = Object.fromEntries(GUESTS.map((g) => [g.id, g]));

/** Teas served for the first level of friendship. */
export const FRIEND_AT = FRIEND_LEVELS[0];
export const FRIEND_NAMES = ['', 'Friend', 'Close friend', 'Best friend'];
/** What each level gives, by guest: [kind, id] in the catalogue. */
export const REWARDS = {
  panda: { cushion: 'panda', plant: 'grove', pet: 'panda', wear: 'sprig' },
  frog: { cushion: 'lily', plant: 'iris', pet: 'frog', wear: 'lotushat' },
  bird: { cushion: 'sky', plant: 'camellia', pet: 'bird', wear: 'feather' },
};
export const FIRST_DAY = 3;    // the day of play the first guest comes on (teaDay)
export const STAY = 3600e3;     // a guest stays an hour
export const POUR_GAP = 5 * 60e3;   // at least five minutes between cups for a guest (the user's call: no cups non-stop)
export const GAP = 3 * 3600e3;  // the next comes about three hours after one leaves
export const VISITS = 3;        // up to three a day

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
export const isFriend = (s, id) => friendLevel(s, id) >= 1;
/** Teas still to serve for the next level, or 0 at best friend. */
export const toNextLevel = (s, id) => { const n = FRIEND_LEVELS[friendLevel(s, id)]; return n ? n - friendPoints(s, id) : 0; };

/** What a guest pays: a little more than Bun's whim, more from a friend (×1.5, ×1.75, ×2). */
export function guestZen(s, id, now) {
  return Math.round((300 + rewardIncome(s, now, 2400)) * FRIEND_PAY[friendLevel(s, id)] * (1 + plantBonus(s, 'guest')));
}

/** The guest on the deck now, or null. Saves from before visits had an hour keep theirs till the day ends. */
export function present(s, now) {
  const g = s.guest;
  return g && (g.leaves ? now < g.leaves : g.day === dayKey(now)) ? g : null;
}

/** Visits made today. */
export const visitsToday = (s, now) => (s.guestDay && s.guestDay.day === dayKey(now) ? s.guestDay.n : 0);

/** When the next guest may come (they come once the game is open after it), or null when none comes today. */
export function nextGuestAt(s, now) {
  if (teaDay(s, now) < FIRST_DAY || !s.teas.length || visitsToday(s, now) >= VISITS) return null;
  const g = s.guest;
  return g && g.leaves ? Math.max(now, g.leaves + GAP) : now;
}

/**
 * The guest on the deck, bringing a new one if one is due: { day, visit, id, wish, arrived, leaves,
 * served, pours, seen }, or null. Up to three a day from the third day of play, each staying an hour,
 * the next about three hours after the last left. Usually one whose wish a tea owned answers, and not the
 * same guest twice in a row when another fits.
 */
export function guestToday(s, now) {
  const here = present(s, now);
  if (here) return here;
  const at = nextGuestAt(s, now);
  if (at === null || now < at) return null;
  const day = dayKey(now), visit = visitsToday(s, now) + 1, last = s.guest && s.guest.id;
  const r = rng(`zentea/guest/${day}/${visit}`);
  const all = GUESTS.flatMap((g) => g.wishes.map((w) => ({ id: g.id, wish: w })));
  const options = all.filter((o) => o.id !== last);
  const answered = options.filter((o) => s.teas.some((t) => fits(WHIM[o.wish], t)));
  const o = answered.length && (r() < 0.75 || answered.length === options.length) ? pick(r, answered) : pick(r, options);
  s.guest = { day, visit, id: o.id, wish: o.wish, arrived: now, leaves: now + STAY, served: null, pours: 0, seen: false };
  s.guestDay = { day, n: visit };
  entry(s, o.id).visits += 1;
  return s.guest;
}

/** Minutes the guest on the deck stays (at least 1), or 0. */
export function minutesLeft(s, now) {
  const g = present(s, now);
  if (!g) return 0;
  return g.leaves ? Math.max(1, Math.ceil((g.leaves - now) / 60e3)) : 0;
}

/** Whether a tea the player owns answers today's guest. */
export const canAnswer = (s) => !!s.guest && s.teas.some((t) => fits(WHIM[s.guest.wish], t));

/** The cheapest tea in the shop that would answer, for the cat's hint. */
export const shopTeaFor = (s) => TEAS.filter((t) => !s.teas.includes(t.id) && fits(WHIM[s.guest.wish], t.id)).sort((a, b) => a.price - b.price)[0] || null;

/**
 * Offers today's guest a tea. Returns { ok, zen, level (the friendship level just reached, or 0),
 * made (accessories just made from gifts) } or { ok: false, wrong }.
 */
export function serveGuest(s, teaId, now) {
  const g = s.guest;
  if (!g || !present(s, now) || g.served || !s.teas.includes(teaId)) return { ok: false };
  if (!fits(WHIM[g.wish], teaId)) return { ok: false, wrong: true };
  const z = guestZen(s, g.id, now);
  g.served = teaId; g.pours = 1; g.pouredAt = now;
  const e = entry(s, g.id);
  const before = friendLevel(s, g.id);
  e.served += 1; e.gifts += 1;
  const after = friendLevel(s, g.id);
  const made = grantGiftItems(s);
  e.teas[teaId] = (e.teas[teaId] || 0) + 1;
  count(s, 'guests');
  s.zen += z; s.earned += z;
  return { ok: true, zen: z, level: after > before ? after : 0, friend: after === 1 && before === 0, made };
}

/** Minutes until the guest can have another cup (at least 1), or 0 when one can be poured now. */
export function nextCupIn(s, now) {
  const g = present(s, now);
  if (!g || !g.served || !g.pouredAt) return 0;
  const wait = g.pouredAt + POUR_GAP - now;
  return wait > 0 ? Math.ceil(wait / 60e3) : 0;
}

/**
 * Infusions, as in gongfu tea: the tea together is the first, then up to seven in all, one every five
 * minutes, each with a little zen (two minutes of income); after that the leaf is spent (the experts' review:
 * a cup that gave nothing read as pointless). Returns the infusions so far, or 0.
 */
export const MAX_POURS = 7;
export const pourZen = (s, now) => Math.round((30 + rewardIncome(s, now, 120)) * (1 + plantBonus(s, 'guest')));
export const leafSpent = (s, now) => { const g = present(s, now); return !!g && (g.pours || 1) >= MAX_POURS; };
export function pourMore(s, now) {
  const g = present(s, now);
  if (!g || !g.served || nextCupIn(s, now) || (g.pours || 1) >= MAX_POURS) return 0;
  const z = pourZen(s, now);
  g.pours = (g.pours || 1) + 1; g.pouredAt = now;
  s.zen += z; s.earned += z;
  return g.pours;
}
/** How far the five minutes to the next infusion have gone, 0…1. */
export function pourProgress(s, now) {
  const g = present(s, now);
  if (!g || !g.pouredAt) return 1;
  return Math.max(0, Math.min(1, (now - g.pouredAt) / POUR_GAP));
}

/** The tea a guest has had most often, or null. */
export function favourite(s, id) {
  const teas = Object.entries(book(s)[id]?.teas || {}).sort((a, b) => b[1] - a[1]);
  return teas.length ? BY_ID.tea[teas[0][0]] : null;
}
