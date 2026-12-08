// What opens day by day (Dec 2026, the user's call after the review: nothing is hidden, so a player
// sees what's ahead, but only one new thing speaks up each day). The day's tasks come on the second
// day of play, the first guest on the third, the places and earned items at their days of tea. The
// "Ahead" list in Today shows the next few; Bun teases the next one when it's a tea away.
import { teaDay } from './game.js';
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
