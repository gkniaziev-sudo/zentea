// Brewing on a timer (Dec 2026, the user's idea: "a Brew tea button: you start it, leave it on a timer,
// and when it's done it pays more than tapping, so tapping isn't the only way to earn between teas").
//
// The pot button stands in the middle of the dock whenever the tea of the day isn't due. Pick how long
// (15 minutes to 8 hours); the zen it will pay is fixed then, from the table's income: a share of what
// the table makes in that time, on top of it. The share grows with the length (the user's call: four
// 15-minute pots must not beat one hour), so waiting always pays a little more than coming back often.
// One pot at a time, no cancelling.
// When it's ready the button glows; a tap pours it out and pays.
import { zenPerSecond, potBonus, plantBonus } from './game.js';

const MIN = 60e3;

/** The lengths offered, and the share of the table's income over that time each one pays on top. */
export const POTS = [
  { min: 15, share: 0.4 },
  { min: 60, share: 0.5 },
  { min: 240, share: 0.6 },
  { min: 480, share: 0.7 },
];

/** What a brew of `min` minutes would pay if started now. */
export function potZen(s, min, now) {
  const p = POTS.find((x) => x.min === min) || POTS[0];
  // The teas on the table for the pot (Bai Mu Dan and the like) add their % on top.
  return Math.round((min * 4 * (1 + p.share) + zenPerSecond(s, now) * min * 60 * p.share) * (1 + potBonus(s, now) + plantBonus(s, 'pot')));
}

/** Puts the kettle on. Returns false if a pot is already brewing or waiting. */
export function startPot(s, min, now) {
  if (s.pot) return false;
  s.pot = { start: now, end: now + min * MIN, min, zen: potZen(s, min, now) };
  return true;
}

/** 'idle', 'brewing' or 'ready'. */
export const potState = (s, now) => (!s.pot ? 'idle' : now >= s.pot.end ? 'ready' : 'brewing');
export const potLeft = (s, now) => (s.pot ? Math.max(0, s.pot.end - now) : 0);
export const potProgress = (s, now) => (s.pot ? Math.min(1, (now - s.pot.start) / (s.pot.end - s.pot.start)) : 0);

/** Pours a ready pot: pays its zen and clears it. Returns the zen, or 0. */
export function collectPot(s, now) {
  if (potState(s, now) !== 'ready') return 0;
  const z = s.pot.zen;
  s.pot = null;
  s.zen += z; s.earned += z;
  s.count = s.count || {};
  s.count.pots = (s.count.pots || 0) + 1;
  return z;
}

/** "12:34" under an hour, "3 h 05" over it. */
export function clock(ms) {
  const m = Math.ceil(ms / MIN);
  if (m >= 60) return { h: Math.floor(m / 60), m: String(m % 60).padStart(2, '0') };
  const sec = Math.ceil(ms / 1000);
  return { mm: `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` };
}
