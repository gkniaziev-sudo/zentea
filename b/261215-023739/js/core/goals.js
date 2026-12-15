// Big tasks (Dec 8, 2026, the user's request: "different tasks, like make 20,000 taps, getting harder
// over time"). Beside the three tasks of the day, a few long tracks that count everything ever done:
// each track is a ladder of steps (500 taps, then 2,000, 5,000…), only the current step shows, and
// collecting it brings the next, bigger one. Each step pays more than the last, from the table's income
// so it keeps mattering. Counted from the state, like the day's tasks, so nothing can be missed; a
// player who has already gone past a few steps collects them one after another.
import { zenPerSecond, rewardIncome, comfortOf, comfortLevel, owns, friendLevel, setsDone } from './game.js';
import { ALL_DECOR_KINDS, DECOR } from './catalog.js';

const levels = (s) => Object.values(s.levels || {}).reduce((a, b) => a + b, 0);
const c = (s, k) => (s.count && s.count[k]) || 0;
/** Decor bought or earned (the free starters don't count), wearables, the best upgrade, friendship levels. */
const decorOwned = (s) => ALL_DECOR_KINDS.reduce((n, k) => n + DECOR[k].filter((it) => comfortOf(it) && owns(s, k, it.id)).length, 0);
const wearables = (s) => s.robes.length - 1 + s.accessories.length;
const topLevel = (s) => Math.max(0, ...Object.entries(s.levels || {}).filter(([k]) => k.startsWith('cup:') || k.startsWith('vessel:')).map(([, v]) => v));
const friendships = (s) => Object.keys(s.guestBook || {}).reduce((n, id) => n + friendLevel(s, id), 0);

/** The tracks, in the order they show. `line` follows VOICE.md: a verb first, the number. */
export const GOALS = [
  { id: 'taps', line: 'Tap Bun {n} times in all', steps: [500, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000], now: (s) => s.taps || 0 },
  { id: 'days', line: 'Brew the tea of the day on {n} days', steps: [3, 7, 14, 30, 60, 100, 200, 365], now: (s) => s.days.length },
  { id: 'sips', line: 'Drink {n} cups with Bun in all', steps: [10, 30, 100, 250, 500, 1000, 2500], now: (s) => c(s, 'sips') },
  { id: 'peaks', line: 'Tap Bun all the way up {n} times', steps: [3, 10, 30, 75, 150, 300, 600], now: (s) => c(s, 'peaks') },
  { id: 'teas', line: 'Collect {n} teas', steps: [3, 6, 10, 15, 19], now: (s) => s.teas.length },
  { id: 'upgrades', line: 'Upgrade cups and teapots {n} times', steps: [5, 15, 30, 60, 100, 200, 350, 550], now: levels },
  { id: 'guests', line: 'Treat guests to tea {n} times', steps: [3, 10, 25, 50, 100, 200, 400], now: (s) => c(s, 'guests') },
  { id: 'pots', line: 'Run infusions on a timer {n} times', steps: [3, 10, 30, 60, 120, 250], now: (s) => c(s, 'pots') },
  // More ladders (Dec 9, 2026, the user's call: "more big tasks, and more reason to buy new things").
  { id: 'decor', line: 'Collect {n} pieces of decor', steps: [3, 8, 15, 25, 40, 60], now: decorOwned },
  { id: 'comfort', line: 'Reach comfort level {n}', steps: [1, 2, 3, 4, 5, 7, 9, 11, 13], now: (s) => comfortLevel(s) },
  { id: 'wardrobe', line: 'Collect {n} things to wear', steps: [3, 6, 10, 15, 20, 25, 30], now: wearables },
  { id: 'level', line: 'Upgrade a cup or teapot to Lv {n}', steps: [5, 10, 25], now: topLevel },
  { id: 'friends', line: 'Make friends with guests: {n} {u}', steps: [1, 2, 3, 5, 7, 9], now: friendships },
  { id: 'earned', line: 'Earn {n} zen in all', steps: [100000, 1000000, 10000000, 100000000, 1000000000], now: (s) => s.earned || 0 },
  { id: 'sets', line: 'Complete {n} {u}', steps: [1, 2, 3], now: setsDone },
];
export const GOAL = Object.fromEntries(GOALS.map((g) => [g.id, g]));

/** How many steps of a track are collected. */
export const stepOf = (s, id) => (s.goals && s.goals[id]) || 0;

/** A track as it stands: { goal, step (0-based), of, target, have, ready, finished }. */
export function track(s, id) {
  const goal = GOAL[id], step = stepOf(s, id);
  const finished = step >= goal.steps.length;
  const target = finished ? goal.steps[goal.steps.length - 1] : goal.steps[step];
  const have = goal.now(s);
  return { goal, step, of: goal.steps.length, target, have, ready: !finished && have >= target, finished };
}

/** The zen for step `step` (0-based): a bag that grows with every step. */
export const goalZen = (s, now, step) => Math.round((400 + rewardIncome(s, now, 900)) * (1 + step));

/** How many steps wait to be collected, for the badge. */
export const readyGoals = (s) => GOALS.filter((g) => track(s, g.id).ready).length;

/** Collects a track's current step. Returns the zen, or 0. */
export function claimGoal(s, id, now) {
  const tr = GOAL[id] && track(s, id);
  if (!tr || !tr.ready) return 0;
  const z = goalZen(s, now, tr.step);
  s.goals = s.goals || {};
  s.goals[id] = tr.step + 1;
  s.zen += z; s.earned += z;
  return z;
}

/** The tracks to show: ready ones first, then the closest to done, finished ones last. */
export function shownGoals(s) {
  return GOALS.map((g) => track(s, g.id)).sort((a, b) =>
    (b.ready - a.ready) || (a.finished - b.finished) || (b.have / b.target) - (a.have / a.target));
}
