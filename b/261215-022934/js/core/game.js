// The game's rules: income, taps, the tea of the day, buying, using and upgrading.
// Plain data in, plain data out: no DOM, no Telegram, no clock of its own (every call takes `now`
// in ms), so the same file can run on a server later and check what the client did.
// Functions change the state they are given and return what happened.

import {
  VESSELS, CHABAN, SHELF, CUPS, TEAS, PLANTS, ROBES, ACCESSORIES, LEVELS, BY_ID, TEA_PETS, DECOR, ALL_DECOR_KINDS, DECOR_START, COLLECTION_BONUS, CUP_PLACES, MAX_TEA_SLOTS,
} from './catalog.js';

export const VERSION = 2;

// ---- Tunable numbers -------------------------------------------------------------------------

export const RULES = {
  /// Income while away: full speed for this long, then `awaySlowRate` of it, up to `awayMaxHours`.
  awayFullHours: 2,
  awayFullHoursPlus: 4,
  awaySlowRate: 0.1,
  awayMaxHours: 24,
  /// A gap longer than this counts as being away (shown as "while you were away").
  awayAfterSeconds: 60,
  /// The tea of the day: zen = (base + this many seconds of the table's income) × its bonus.
  dailyBaseZen: 150,
  dailyIdleSeconds: 1800,
  /// Qi from each day's tea. The very first one lifts Bun a whole level.
  dailyQi: 10,
  /// Upgrades (called seasoning in the iOS code): each level adds this share of the item's output.
  seasonStep: 0.25,
  seasonGrowthVessel: 1.15,
  seasonGrowthCup: 1.3,
  seasonPriceFactor: 3,
  seasonFloor: 400,   // the free gaiwan and clay cup: 200 in iOS, doubled like every price here
  /// Tapping: taps to the top, the last few are worth double, and he rests this long after.
  tapsToPeak: 100,
  /// Every zen price is the iOS price times this (the web game has no meditation to pace it).
  priceScale: 2,
  /// Each tap also gives this many seconds of the table's income, so tapping keeps mattering.
  tapSeconds: 3,
  /// The softer economy (Dec 9, 2026, the user's call after the committee: "as they proposed, but softer, or
  /// I'd never have got hooked"). Day 1–3 stay as generous; the later climb slows. Simulated (tools/sim2.js):
  /// a 2-hours-a-day player had everything on day 9 and now on about day 17; 5 minutes a day, day 30 → 36.
  /// Taps a day at full worth; after them each tap gives `tapLateShare` of it.
  tapsFullPerDay: 500,
  tapLateShare: 0.5,
  /// Rewards paid as "N minutes of the table's income" (tasks, whims, guests, infusions, the road, big tasks)
  /// pay this share of those minutes. The tea of the day, the pot and income while away pay in full.
  rewardShare: 0.5,
  /// Teas owned add their +2% to the same pool as comfort and the rest, instead of multiplying it.
  teasAdditive: true,
  /// Legendary pieces (teaware, cups, robes, decor) can be bought after this many days of tea.
  legendaryDay: 7,
  rushTaps: 5,
  tiredSeconds: 10,
};

const HOUR = 3600e3, DAY = 86400e3;

// ---- Days ------------------------------------------------------------------------------------

/** Local calendar day, "2026-12-06". */
export function dayKey(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---- State -----------------------------------------------------------------------------------

export function newState(now) {
  return {
    v: VERSION,
    createdAt: now,
    lastSeen: now,
    zen: 0,
    earned: 0,          // all zen ever earned, for stats
    taps: 0,
    qi: 0,
    days: [],           // day keys with the tea of the day
    toadPours: 0,
    teaPet: 'toad',
    plus: false,
    // Teaware
    teaware: ['gaiwan'],
    vessel: 'gaiwan',
    levels: {},         // "vessel:gaiwan" / "cup:clay" -> upgrade level
    cups: [],
    table: [null, null, null],  // cup ids on the table
    // Teas
    teas: [],
    slots: [null, null, null],
    unpacked: {},       // tea id -> ms, for raw pu'er's rest
    // Wardrobe
    robes: ['saffron'],
    accessories: [],
    outfit: { robe: 'saffron', head: null, face: null, hand: null },
    // Decor: what stands on the deck, kind by kind, and what's been bought ('plant:maple', 'rug:ink')
    deco: { ...DECOR_START },
    decor: [],
    // Where Bun sits: 'terrace', 'hongKong' (7 days), 'teaHouse' (14), 'bangkok' (21)
    place: 'terrace',
    // Story flags
    flags: { codeLegendary: true, plantsForSale: true },   // a new game never had the old rare Code, nor a free pine
  };
}

/** Brings an older or partial save up to date. Unknown ids are dropped, never crash the game. */
export function migrate(s, now) {
  const base = newState(now);
  if (!s || typeof s !== 'object' || s.v !== VERSION) return base;   // the pomodoro save (v1) is not carried over
  const out = { ...base, ...s, outfit: { ...base.outfit, ...(s.outfit || {}) }, flags: { ...(s.flags || {}) } };
  out.teaware = (out.teaware || []).filter((id) => BY_ID.teaware[id]);
  if (!out.teaware.includes('gaiwan')) out.teaware.unshift('gaiwan');
  if (!out.teaware.includes(out.vessel) || BY_ID.teaware[out.vessel].kind !== 'vessel') out.vessel = 'gaiwan';
  out.cups = (out.cups || []).filter((id) => BY_ID.cup[id]);
  out.table = [0, 1, 2].map((i) => (out.cups.includes(out.table?.[i]) ? out.table[i] : null));
  out.teas = (out.teas || []).filter((id) => BY_ID.tea[id]);
  out.slots = [0, 1, 2].map((i) => (out.teas.includes(out.slots?.[i]) && i < teaSlots(out) ? out.slots[i] : null));
  out.robes = (out.robes || []).filter((id) => BY_ID.robe[id]);
  // The old rare Code (60,000 in the catalogue) is gone: the legendary skin took its id (Dec 9, 2026, the user's
  // call). A save from before that owns it gets what it paid back and loses it, once.
  if (!out.flags.codeLegendary) {
    if (out.robes.includes('code')) { out.zen = (out.zen || 0) + 60000 * RULES.priceScale; out.robes = out.robes.filter((id) => id !== 'code'); }
    out.flags.codeLegendary = true;
  }
  // The pine was the free starting plant until the first plant had to be bought (Dec 9, 2026): saves from
  // before keep it, bought.
  const hadFreePine = !out.flags.plantsForSale;
  if (hadFreePine) {
    out.decor = Array.isArray(out.decor) ? out.decor : [];
    if (!out.decor.includes('plant:pine')) out.decor.push('plant:pine');
    if (!out.decor.includes('pot:cobalt')) out.decor.push('pot:cobalt');
    out.flags.plantsForSale = true;
  }
  if (!out.robes.includes('saffron')) out.robes.unshift('saffron');
  // The dark shades are part of the Code skin now, never sold alone: a save that bought them gets the zen back.
  if ((out.accessories || []).includes('shades')) { out.zen = (out.zen || 0) + 700 * RULES.priceScale; out.accessories = out.accessories.filter((id) => id !== 'shades'); }
  out.accessories = (out.accessories || []).filter((id) => BY_ID.accessory[id]);
  // Levels stop at MAX_LEVEL (Dec 9, 2026): a save above it comes down to the top and gets back what the
  // levels over it cost, once.
  out.levels = { ...(out.levels || {}) };
  for (const [key, lvl] of Object.entries(out.levels)) {
    if (!(lvl > MAX_LEVEL)) continue;
    const [kind, id] = key.split(':');
    if ((kind === 'vessel' && BY_ID.teaware[id]) || (kind === 'cup' && BY_ID.cup[id])) {
      for (let l = MAX_LEVEL; l < lvl; l++) { out.levels[key] = l; out.zen = (out.zen || 0) + upgradeCost(out, kind, id); }
    }
    out.levels[key] = MAX_LEVEL;
  }
  grantGiftItems(out);
  if (!ownsPet(out, out.teaPet)) out.teaPet = 'toad';
  if (!out.robes.includes(out.outfit.robe)) out.outfit.robe = 'saffron';
  for (const slot of ['head', 'face', 'hand']) if (out.outfit[slot] && !out.accessories.includes(out.outfit[slot])) out.outfit[slot] = null;
  out.decor = (Array.isArray(out.decor) ? out.decor : []).filter((k) => { const [kind, id] = k.split(':'); return DECOR[kind] && BY_ID[kind][id]; });
  // The first web saves with decor kept the plant and pot at the top.
  out.deco = { ...base.deco, ...(s.deco || {}), ...(s.plant && !s.deco ? { plant: s.plant } : {}), ...(typeof s.pot === 'string' && !s.deco ? { pot: s.pot } : {}) };
  delete out.plant;
  if (hadFreePine && !(s.deco && s.deco.plant) && !s.plant) out.deco.plant = 'pine';
  if (hadFreePine && !(s.deco && s.deco.pot) && typeof s.pot !== 'string') out.deco.pot = 'cobalt';
  if (typeof out.pot === 'string') delete out.pot; // the decor pot's old place; s.pot is now the timer pot
  if (out.pot && !(Number.isFinite(out.pot.end) && Number.isFinite(out.pot.zen))) delete out.pot;
  for (const kind of ALL_DECOR_KINDS) if (!owns(out, kind, out.deco[kind])) out.deco[kind] = base.deco[kind];
  potForPlant(out);
  const need = { terrace: 0, hongKong: 7, teaHouse: 14, bangkok: 21 };
  if (!(out.place in need) || (out.days || []).length < need[out.place]) out.place = 'terrace';
  for (const k of ['zen', 'earned', 'qi', 'taps', 'toadPours']) if (!Number.isFinite(out[k]) || out[k] < 0) out[k] = 0;
  if (!Number.isFinite(out.lastSeen) || out.lastSeen > now) out.lastSeen = now;
  return out;
}

// ---- Levels ----------------------------------------------------------------------------------

export function level(qi) {
  let i = 0;
  while (i + 1 < LEVELS.length && qi >= LEVELS[i + 1].qi) i++;
  return i;
}

/** 0…1 through the current level (1 at the top level). */
export function levelProgress(qi) {
  const i = level(qi);
  if (i + 1 >= LEVELS.length) return 1;
  return (qi - LEVELS[i].qi) / (LEVELS[i + 1].qi - LEVELS[i].qi);
}

// ---- What the table makes ----------------------------------------------------------------------

export const owns = (s, kind, id) =>
  kind === 'teaware' ? s.teaware.includes(id)
    : kind === 'cup' ? s.cups.includes(id)
      : kind === 'tea' ? s.teas.includes(id)
        : kind === 'robe' ? s.robes.includes(id)
          : DECOR[kind] ? ownsDecor(s, kind, id)
            : s.accessories.includes(id);

// ---- Friends (the guests, js/core/guests.js) --------------------------------------------------
/** Teas served for each level of friendship: friend, close friend, best friend. */
export const FRIEND_LEVELS = [5, 15, 30];
export const FRIEND_PAY = [1, 1.5, 1.75, 2];
export const GIFTS_FOR_ITEM = 10;
/** Friendship points: teas together, and the warmth of Bun's presents (js/core/presents.js). */
export const friendPoints = (s, id) => (s.guestBook?.[id]?.served || 0) + (s.guestBook?.[id]?.warmth || 0);
export const friendLevel = (s, id) => FRIEND_LEVELS.filter((n) => friendPoints(s, id) >= n).length;
export const giftsOf = (s, id) => s.guestBook?.[id]?.gifts || 0;
/** Never sold: earned by days, Bun's level, a friendship or a guest's gifts. */
export const isEarned = (it) => !!(it && (it.earnedDays || it.earnedLevel != null || it.earnedGuest || it.earnedGifts));
export const ownsPet = (s, id) => { const p = TEA_PETS.find((x) => x.id === id); return !!p && (!p.earnedGuest || friendLevel(s, p.earnedGuest[0]) >= p.earnedGuest[1]); };
/** Adds the accessories made from enough gifts. Returns the ids just added. */
export function grantGiftItems(s) {
  const added = [];
  for (const a of ACCESSORIES) if (a.earnedGifts && giftsOf(s, a.earnedGifts[0]) >= a.earnedGifts[1] && !s.accessories.includes(a.id)) { s.accessories.push(a.id); added.push(a.id); }
  return added;
}

/** Starters are always yours, the Cloud seat from Cloud Bun on, a friend's gift from that friendship, the rest once bought. */
function ownsDecor(s, kind, id) {
  const it = BY_ID[kind][id];
  if (!it) return false;
  if (it.earnedLevel != null) return level(s.qi) >= it.earnedLevel;
  if (it.earnedGuest) return friendLevel(s, it.earnedGuest[0]) >= it.earnedGuest[1];
  if (it.withFirstPlant) return s.decor.includes(`${kind}:${id}`);
  return it.price === 0 || s.decor.includes(`${kind}:${id}`);
}

/** A plant needs a pot: with none in use, the first plant brings the cobalt one (and it stays owned). */
function potForPlant(s) {
  if (s.deco.plant === 'none' || s.deco.pot !== 'none') return;
  if (!s.decor.includes('pot:cobalt')) s.decor.push('pot:cobalt');
  s.deco.pot = 'cobalt';
}

export const teaSlots = (s) => 1 + (s.teaware.includes('chaban') ? 1 : 0) + (s.teaware.includes('shelf') ? 1 : 0);

export const upgradeLevel = (s, kind, id) => s.levels[`${kind}:${id}`] || 0;
/**
 * Milestone levels, as idle games have them (the user's call, Dec 2026): each level adds a little (+25% of the
 * item's own output), and at each of these the whole output doubles, so the climb has steps you feel.
 * Levels stop at 25 (the user's call, Dec 9, 2026: an endless climb read as "Hamster Kombat in a robe"),
 * which is itself the last ×2. Web version only; iOS keeps its plain +25% a level with no cap.
 */
export const MAX_LEVEL = 25;
export const MILESTONES = [5, 10, 25];
export const atMaxLevel = (lvl) => lvl >= MAX_LEVEL;
export const milestonesReached = (lvl) => MILESTONES.filter((m) => lvl >= m).length;
/** The next ×2 above `lvl`, or null at the top. */
export const nextMilestone = (lvl) => MILESTONES.find((m) => m > lvl) ?? null;
export const prevMilestone = (lvl) => [...MILESTONES].reverse().find((m) => m <= lvl) ?? 0;
export const isMilestone = (lvl) => lvl > 0 && prevMilestone(lvl) === lvl;
/** How many milestones a cup has passed, for its looks. */
export const cupMilestones = (s, id) => milestonesReached(upgradeLevel(s, 'cup', id));
export const upgradeMultiplier = (lvl) => { lvl = Math.min(lvl, MAX_LEVEL); return (1 + RULES.seasonStep * lvl) * 2 ** milestonesReached(lvl); };

/** Hours a raw pu'er still rests before its effect starts (0 when ready). */
export function restLeftHours(s, teaId, now) {
  const t = BY_ID.tea[teaId];
  if (!t || !t.restHours) return 0;
  const at = s.unpacked[teaId];
  if (at == null) return t.restHours;
  return Math.max(0, t.restHours - (now - at) / HOUR);
}

/** Effects of the teas on the table that are ready. */
export function activeEffects(s, now) {
  return s.slots.filter(Boolean).filter((id) => restLeftHours(s, id, now) === 0).map((id) => BY_ID.tea[id].effect);
}

export const collectionMultiplier = (s) => 1 + COLLECTION_BONUS * s.teas.length;

// ---- Comfort (уют) ----------------------------------------------------------------------------
// Comfort (Dec 9, 2026, the user's call: "more reason to buy new things"), web version only. Every piece
// of decor owned brings comfort points by its tier, starters none; what stands in the room now counts
// twice. Comfort climbs levels, and each level adds 5% to all zen, as teas owned add 2% each.
export const COMFORT_POINTS = { common: 1, rare: 5, legendary: 25 };
export const COMFORT_LEVELS = [3, 8, 15, 30, 50, 80, 120, 180, 260, 360, 480, 620, 800];   // all of it, the best in use: about 930
export const COMFORT_STEP = 0.05;
/** A piece's own comfort: its tier's points, none for the free starters ('No rug', the red zafu…). */
export const comfortOf = (it) => (it && (it.price > 0 || isEarned(it)) ? COMFORT_POINTS[it.tier] || 0 : 0);
export function comfortPoints(s) {
  let n = 0;
  for (const kind of ALL_DECOR_KINDS) for (const it of DECOR[kind]) {
    const c = comfortOf(it);
    if (c && ownsDecor(s, kind, it.id)) n += s.deco?.[kind] === it.id ? 2 * c : c;
  }
  return n;
}
export const comfortLevel = (s, pts = comfortPoints(s)) => COMFORT_LEVELS.filter((n) => pts >= n).length;
/** { points, level, bonus, from, to }: where comfort stands, for the shop's header and the profile. */
export function comfort(s) {
  const points = comfortPoints(s), lvl = comfortLevel(s, points);
  return { points, level: lvl, bonus: COMFORT_STEP * lvl, from: COMFORT_LEVELS[lvl - 1] || 0, to: COMFORT_LEVELS[lvl] ?? null };
}

// Whole collections (Dec 9, 2026, with comfort): every cup, every tea or every teapot and gaiwan owned adds
// 5% more to all zen, so collecting to the end pays.
export const SET_BONUS = 0.05;
export const SETS = [
  { id: 'cups', name: 'All cups', have: (s) => s.cups.length, of: CUPS.length },
  { id: 'teas', name: 'All teas', have: (s) => s.teas.length, of: TEAS.length },
  { id: 'vessels', name: 'All teapots and gaiwans', have: (s) => s.teaware.filter((id) => BY_ID.teaware[id]?.kind === 'vessel').length, of: VESSELS.length },
];
export const setsDone = (s) => SETS.filter((x) => x.have(s) >= x.of).length;
// Watering and bloom were taken out (Dec 9, 2026, the user's call: "even the plants are complicated"): the plant
// in Bun's room gives its bonus, and that's all. Old saves' `bloom` and `watered` are simply ignored.
/** Every plant owned, in catalogue order (never the "No plant"). */
export const plantsOwned = (s) => PLANTS.filter((p) => p.id !== 'none' && ownsDecor(s, 'plant', p.id));

/** The plants' bonus of one kind, as a fraction (catalog.js PLANTS `bonus`): only the one in Bun's room gives it. */
export function plantBonus(s, what) {
  let b = 0;
  for (const p of PLANTS) {
    if (!p.bonus || p.bonus[0] !== what || !ownsDecor(s, 'plant', p.id)) continue;
    if (p.id === s.deco?.plant) b += p.bonus[1] / 100;
  }
  return b;
}
/** Everything that multiplies all zen: teas owned, comfort, whole collections and the lotus. */
export const zenMultiplier = (s) => {
  const pool = comfort(s).bonus + SET_BONUS * setsDone(s) + plantBonus(s, 'all');
  return RULES.teasAdditive ? collectionMultiplier(s) + pool : collectionMultiplier(s) * (1 + pool);
};
/** `seconds` of the table's income, at the share rewards pay. */
export const rewardIncome = (s, now, seconds) => seconds * RULES.rewardShare * zenPerSecond(s, now);

// Teapots and gaiwans off the table, in the cabinet, earn half their zen/sec (Dec 9, 2026, the user's call:
// owned teapots should earn while away too; half, so the one on the table still matters in numbers).
export const CABINET_SHARE = 0.5;
/** What one vessel earns a second, at its level: in full on the table, half in the cabinet. */
export function vesselZps(s, id) {
  const v = BY_ID.teaware[id];
  return v.zps * upgradeMultiplier(upgradeLevel(s, 'vessel', id)) * (id === s.vessel ? 1 : CABINET_SHARE);
}

export function zenPerSecond(s, now) {
  let zps = 0;
  for (const id of s.teaware) if (BY_ID.teaware[id]?.kind === 'vessel') zps += vesselZps(s, id);
  if (!s.teaware.includes(s.vessel)) zps += vesselZps(s, s.vessel);
  for (const id of s.cups) zps += BY_ID.cup[id].zps * upgradeMultiplier(upgradeLevel(s, 'cup', id));
  if (s.teaware.includes('chaban')) zps += CHABAN.zps;
  for (const e of activeEffects(s, now)) if (e.zps) zps += e.zps;
  return zps * zenMultiplier(s) * (1 + plantBonus(s, 'zps'));
}

export function tapPower(s, now) {
  const v = BY_ID.teaware[s.vessel];
  let p = 1 + v.tap * upgradeMultiplier(upgradeLevel(s, 'vessel', v.id));
  if (s.teaware.includes('chaban')) p += CHABAN.tap;
  for (const e of activeEffects(s, now)) if (e.tap) p += e.tap;
  return Math.round((p * zenMultiplier(s) + RULES.tapSeconds * zenPerSecond(s, now)) * (1 + plantBonus(s, 'tap')));
}

const bonus = (s, now, key) => activeEffects(s, now).reduce((sum, e) => sum + (e[key] || 0) / 100, 0);
export const potBonus = (s, now) => bonus(s, now, 'pot');
export const awayBonus = (s, now) => bonus(s, now, 'away');

// ---- Time --------------------------------------------------------------------------------------

/** What `ms` away earns: full speed at first, then slower, never past the cap. */
export function awayIncome(s, ms, now) {
  const full = (s.plus ? RULES.awayFullHoursPlus : RULES.awayFullHours) * HOUR;
  const capped = Math.min(ms, RULES.awayMaxHours * HOUR);
  const seconds = (Math.min(capped, full) + Math.max(0, capped - full) * RULES.awaySlowRate) / 1000;
  return seconds * zenPerSecond(s, now) * (1 + awayBonus(s, now) + plantBonus(s, 'away'));
}

/**
 * Brings the state up to `now`. A short gap pays the table's income as it ran; a long one
 * (the app was closed) pays income while away. Returns { away, gain }.
 */
export function tick(s, now) {
  const dt = now - s.lastSeen;
  s.lastSeen = Math.max(s.lastSeen, now);
  if (dt <= 0) return { away: false, gain: 0 };
  const gain = dt > RULES.awayAfterSeconds * 1000 ? awayIncome(s, dt, now) : (dt / 1000) * zenPerSecond(s, now);
  add(s, gain);
  return { away: dt > RULES.awayAfterSeconds * 1000, gain, ms: dt };
}

function add(s, zen) {
  s.zen += zen;
  s.earned += zen;
}

// ---- Tapping -----------------------------------------------------------------------------------

/** One tap on Bun. `rush`: one of the last taps before his peak (double). `tired`: he's resting (1 zen). */
export function tap(s, now, { rush = false, tired = false } = {}) {
  const day = dayKey(now);
  if (s.tapDay?.day !== day) s.tapDay = { day, n: 0 };
  const late = s.tapDay.n >= RULES.tapsFullPerDay;
  const gain = tired ? 1 : Math.max(1, Math.round(tapPower(s, now) * (rush ? 2 : 1) * (late ? RULES.tapLateShare : 1)));
  add(s, gain);
  s.taps += 1;
  if (!tired) s.tapDay.n += 1;
  return gain;
}

// ---- The tea of the day ------------------------------------------------------------------------

export const brewedToday = (s, now) => s.days.includes(dayKey(now));
/** Which day of play this is, counted in days of tea: 1 until a second day's tea is due, and so on. */
export const teaDay = (s, now) => s.days.length + (brewedToday(s, now) ? 0 : 1);

/** Which tea Bun brews today: one from the table or the collection, else the cat's house Long Jing. */
export function teaOfTheDay(s, now) {
  const pool = s.teas.length ? s.teas : ['longjing'];
  const day = Math.floor((now - new Date(now).getTimezoneOffset() * 60e3) / DAY);
  return pool[((day % pool.length) + pool.length) % pool.length];
}

/**
 * Brews the tea of the day: once a day it gives qi and zen, counts the day for the altar
 * and earned items, and pours over the toad. Returns what happened, or null if already done.
 */
export function brewDaily(s, now) {
  if (brewedToday(s, now)) return null;
  const levelBefore = level(s.qi);
  const first = s.days.length === 0;
  let qi = RULES.dailyQi;
  if (first && levelBefore + 1 < LEVELS.length) qi = Math.max(qi, LEVELS[levelBefore + 1].qi - s.qi);
  const zen = (RULES.dailyBaseZen + RULES.dailyIdleSeconds * zenPerSecond(s, now)) * (1 + plantBonus(s, 'daily'));
  s.qi += qi;
  add(s, zen);
  s.days.push(dayKey(now));
  s.toadPours += 1;
  const tea = teaOfTheDay(s, now);
  // The cat's first gift: the clay cup, on the table.
  let gift = null;
  if (first && !s.cups.includes('clay')) { placeNewCup(s, 'clay'); gift = 'clay'; }
  const earned = [];
  for (const r of ROBES) if (r.earnedDays && s.days.length >= r.earnedDays && !s.robes.includes(r.id)) { s.robes.push(r.id); earned.push({ kind: 'robe', id: r.id }); }
  for (const a of ACCESSORIES) if (a.earnedDays && s.days.length >= a.earnedDays && !s.accessories.includes(a.id)) { s.accessories.push(a.id); earned.push({ kind: 'accessory', id: a.id }); }
  return { tea, qi, zen, day: s.days.length, levelBefore, levelAfter: level(s.qi), gift, earned };
}

/** The toad: lighter clay, darker and glossier with every pour (full after 60). */
export const toadPatina = (s) => Math.min(1, s.toadPours / 60);

// ---- Prices ------------------------------------------------------------------------------------

export function item(kind, id) {
  return kind === 'teaware' ? BY_ID.teaware[id] : kind === 'cup' ? BY_ID.cup[id] : kind === 'tea' ? BY_ID.tea[id]
    : kind === 'robe' ? BY_ID.robe[id] : DECOR[kind] ? BY_ID[kind][id] : BY_ID.accessory[id];
}

/** What it costs here: the catalogue (iOS) price, scaled. */
export const priceOf = (it) => Math.round(it.price * RULES.priceScale);

/** Why it can't be bought, or null. */
/** The days of tea a legendary piece needs before it's sold, or 0 once it's open (RULES.legendaryDay). */
export const opensOnDay = (s, it) => (it?.tier === 'legendary' && !isEarned(it) && RULES.legendaryDay && s.days.length < RULES.legendaryDay ? RULES.legendaryDay : 0);
/** Taps today so far, and whether they're past the day's full-worth ones. */
export const tapsToday = (s, now) => (s.tapDay?.day === dayKey(now) ? s.tapDay.n : 0);

export function cantBuy(s, kind, id) {
  const it = item(kind, id);
  if (!it) return 'unknown';
  if (owns(s, kind, id)) return 'owned';
  if (isEarned(it)) return 'earned';
  if (kind === 'cup' && id === 'clay') return 'gift';
  if (it.withFirstPlant) return 'withPlant';
  if (opensOnDay(s, it)) return 'days';
  // Tray and shelf looks are for the chaban and the shelf bought in Teaware.
  if (kind === 'tray' && !s.teaware.includes('chaban')) return 'chaban';
  if (kind === 'shelf' && !s.teaware.includes('shelf')) return 'shelf';
  if (s.zen < priceOf(it)) return 'zen';
  return null;
}

/**
 * Buys something. Teaware goes on the table (a new vessel replaces the one in use), a cup takes
 * an empty place (or waits in the collection: `needsPlace`), a tea goes into the first empty slot
 * (or the picked one). Returns { ok, reason?, needsPlace? }.
 */
export function buy(s, kind, id, now, { slot = null } = {}) {
  const why = cantBuy(s, kind, id);
  if (why) return { ok: false, reason: why };
  const it = item(kind, id);
  s.zen -= priceOf(it);
  if (kind === 'teaware') {
    s.teaware.push(id);
    if (it.kind === 'vessel') s.vessel = id;
    return { ok: true };
  }
  if (kind === 'cup') return { ok: true, needsPlace: !placeNewCup(s, id) };
  if (kind === 'tea') {
    s.teas.push(id);
    if (it.restHours) s.unpacked[id] = now;
    const n = teaSlots(s);
    const empty = s.slots.findIndex((x, i) => i < n && !x);
    const at = empty >= 0 ? empty : slot != null && slot < n ? slot : -1;
    if (at >= 0) s.slots[at] = id;
    return { ok: true, slot: at };
  }
  if (kind === 'robe') { s.robes.push(id); s.outfit.robe = id; return { ok: true }; }
  if (DECOR[kind]) { s.decor.push(`${kind}:${id}`); s.deco[kind] = id; potForPlant(s); return { ok: true }; }
  s.accessories.push(id);
  s.outfit[it.slot] = id;
  return { ok: true };
}

function placeNewCup(s, id) {
  if (!s.cups.includes(id)) s.cups.push(id);
  const empty = s.table.indexOf(null);
  if (empty < 0) return false;
  s.table[empty] = id;
  return true;
}

// ---- Using what you own ------------------------------------------------------------------------

export function useVessel(s, id) {
  if (!s.teaware.includes(id) || BY_ID.teaware[id].kind !== 'vessel') return false;
  s.vessel = id;
  return true;
}

/** Puts an owned piece of decor on the deck. */
export function useDecor(s, kind, id) {
  if (!DECOR[kind] || !owns(s, kind, id)) return false;
  if (kind === 'pot' && id === 'none' && s.deco.plant !== 'none') return false;   // a plant never stands without its pot
  s.deco[kind] = id;
  potForPlant(s);
  return true;
}

/** Puts an owned cup on the table at `place` (0–2). The cup there goes back to the collection, still earning. */
export function placeCup(s, id, place) {
  if (!s.cups.includes(id) || place < 0 || place >= CUP_PLACES) return false;
  const from = s.table.indexOf(id);
  if (from >= 0) s.table[from] = s.table[place];
  s.table[place] = id;
  return true;
}

/** Puts an owned tea in a slot; a tea already in another slot swaps over. `null` takes it off. */
export function setTeaSlot(s, slot, id) {
  if (slot < 0 || slot >= teaSlots(s)) return false;
  if (id == null) { s.slots[slot] = null; return true; }
  if (!s.teas.includes(id)) return false;
  const from = s.slots.indexOf(id);
  if (from >= 0) s.slots[from] = s.slots[slot];
  s.slots[slot] = id;
  return true;
}

export function wear(s, kind, id) {
  if (kind === 'robe') {
    if (!s.robes.includes(id)) return false;
    s.outfit.robe = id;
    return true;
  }
  if (id == null) { s.outfit[kind] = null; return true; }
  const a = BY_ID.accessory[id];
  if (!a || a.slot !== kind || !s.accessories.includes(id)) return false;
  s.outfit[kind] = id;
  return true;
}

// ---- Upgrades ----------------------------------------------------------------------------------

/** What the next level of an owned vessel or cup costs. */
export function upgradeCost(s, kind, id) {
  const it = kind === 'vessel' ? BY_ID.teaware[id] : BY_ID.cup[id];
  const growth = kind === 'vessel' ? RULES.seasonGrowthVessel : RULES.seasonGrowthCup;
  const base = Math.max(RULES.seasonFloor, priceOf(it) * RULES.seasonPriceFactor);
  return Math.round(base * growth ** upgradeLevel(s, kind, id));
}

export function upgrade(s, kind, id) {
  const ok = kind === 'vessel' ? s.teaware.includes(id) && BY_ID.teaware[id].kind === 'vessel' : s.cups.includes(id);
  if (!ok) return { ok: false, reason: 'owned' };
  if (atMaxLevel(upgradeLevel(s, kind, id))) return { ok: false, reason: 'max' };
  const cost = upgradeCost(s, kind, id);
  if (s.zen < cost) return { ok: false, reason: 'zen' };
  s.zen -= cost;
  const lvl = upgradeLevel(s, kind, id) + 1;
  s.levels[`${kind}:${id}`] = lvl;
  return { ok: true, cost, lvl, milestone: isMilestone(lvl) };
}

/**
 * Several levels at once (the user's call: "to the next ×2, or all in"): what raising an owned vessel or
 * cup to level `to` costs, level by level as `upgrade` charges it.
 */
export function upgradeCostTo(s, kind, id, to) {
  const key = `${kind}:${id}`, was = s.levels[key];
  let cost = 0;
  for (let l = upgradeLevel(s, kind, id); l < Math.min(to, MAX_LEVEL); l++) { s.levels[key] = l; cost += upgradeCost(s, kind, id); }
  if (was === undefined) delete s.levels[key]; else s.levels[key] = was;
  return cost;
}
/** The highest level the zen in hand reaches, and its cost (`to` is the current level if not even one). */
export function maxUpgrade(s, kind, id) {
  const key = `${kind}:${id}`, was = s.levels[key];
  let l = upgradeLevel(s, kind, id), cost = 0;
  for (;;) { s.levels[key] = l; const c = upgradeCost(s, kind, id); if (l >= MAX_LEVEL || cost + c > s.zen) break; cost += c; l++; }
  if (was === undefined) delete s.levels[key]; else s.levels[key] = was;
  return { to: l, cost };
}
/** Raises an item to level `to` in one go if the zen covers it; `milestone` is the last ×2 crossed, or 0. */
export function upgradeTo(s, kind, id, to) {
  const from = upgradeLevel(s, kind, id);
  if (atMaxLevel(from)) return { ok: false, reason: 'max' };
  to = Math.min(to, MAX_LEVEL);
  if (to <= from) return { ok: false, reason: 'level' };
  const cost = upgradeCostTo(s, kind, id, to);
  if (s.zen < cost) return { ok: false, reason: 'zen' };
  let milestone = 0;
  for (let l = from + 1; l <= to; l++) {
    const r = upgrade(s, kind, id);
    if (!r.ok) return { ok: l > from + 1, reason: r.reason, lvl: l - 1, from, milestone };
    if (r.milestone) milestone = r.lvl;
  }
  return { ok: true, cost, lvl: to, from, milestone };
}

/** A vessel's patina from its level: half way at level 20, never quite full. */
export const patina = (lvl) => lvl / (lvl + 20);

// ---- Goals -------------------------------------------------------------------------------------

/**
 * The goal rule shared with the iOS shop: of the items not owned and not affordable, the three
 * cheapest show in full (dimmed, with a lock); the rest are blurred. Returns a Set of ids to blur.
 */
export function blurred(s, kind, items) {
  const waiting = items.filter((it) => !owns(s, kind, it.id) && !isEarned(it) && priceOf(it) > s.zen)
    .sort((a, b) => a.price - b.price);
  return new Set(waiting.slice(3).map((it) => it.id));
}

/**
 * Decor's goals (iOS DecorGoals): of all decor not owned and out of reach, the three cheapest show
 * with a lock ('locked'); the rest are blurred ('far'). Everything else is 'normal'.
 */
export function decorLook(s, kind, id) {
  const it = BY_ID[kind][id];
  if (owns(s, kind, id) || isEarned(it) || priceOf(it) <= s.zen) return 'normal';
  // The tea house's room has goals of its own, as it's sold from its own button (iOS).
  const room = kind.startsWith('th');
  const waiting = ALL_DECOR_KINDS.filter((k) => k.startsWith('th') === room).flatMap((k) => DECOR[k]).filter((x) => !isEarned(x) && !owns(s, x.kind, x.id) && priceOf(x) > s.zen).sort((a, b) => a.price - b.price);
  return waiting.slice(0, 3).includes(it) ? 'locked' : 'far';
}

export { VESSELS, CHABAN, SHELF, CUPS, TEAS, ROBES, ACCESSORIES, LEVELS, MAX_TEA_SLOTS };
