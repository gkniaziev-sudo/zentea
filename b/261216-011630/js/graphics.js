// Device-local preference. Never sync a slow phone's choice to other devices.
export const rates = { eco: 15, standard: 24, high: 30 };
const levels = Object.keys(rates);
const key = 'zentea.graphics';
export let preference = 'auto';
export let level = 'high';
let start, previous, count, slow, fast;

export function resetSample() {
  start = previous = null;
  count = slow = fast = 0;
}
function apply(next) {
  level = next;
  if (typeof document !== 'undefined') document.documentElement.dataset.graphics = level;
  resetSample();
}
export function select(mode, persist = true) {
  preference = levels.includes(mode) ? mode : 'auto';
  apply(preference === 'auto' ? 'high' : preference);
  if (persist) {
    try { localStorage.setItem(key, preference); } catch { /* session only */ }
  }
}
export function init() {
  let saved;
  try { saved = localStorage.getItem(key); } catch { /* restricted storage */ }
  select(saved, false);
}

// Sample the browser's frame clock before throttling scenery. Ignore long
// suspensions and require sustained headroom before restoring more effects.
export function sample(ms) {
  if (preference !== 'auto') return;
  if (previous === null || ms - previous > 1000) {
    resetSample();
    start = previous = ms;
    return;
  }
  previous = ms;
  count++;
  if (ms - start < 3000) return;
  const fps = 1000 * count / (ms - start);
  start = ms;
  count = 0;
  slow = fps < (level === 'high' ? 28 : 22) ? slow + 1 : 0;
  fast = fps > (level === 'eco' ? 32 : 46) ? fast + 1 : 0;
  const i = levels.indexOf(level);
  if (slow >= 2 && i > 0) apply(levels[i - 1]);
  else if (fast >= 6 && i < 2) apply(levels[i + 1]);
}
resetSample();
