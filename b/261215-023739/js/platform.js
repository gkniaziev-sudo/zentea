// Telegram Mini App when it's there, a plain browser when it isn't. Nothing else touches window.Telegram.

const tg = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initData ? window.Telegram.WebApp : null;
const has = (v) => tg && tg.isVersionAtLeast && tg.isVersionAtLeast(v);

export const inTelegram = !!tg;

export function setup() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  try { if (has('6.1')) { tg.setHeaderColor('#2B2420'); tg.setBackgroundColor('#2B2420'); } } catch (_) {}
  try { if (has('7.7')) tg.disableVerticalSwipes(); } catch (_) {}   // tapping the toad must not close the app
  try { if (has('7.10')) tg.setBottomBarColor('#2B2420'); } catch (_) {}
  // Fullscreen, without Telegram's header (Bot API 8.0): the terrace reaches the top of the phone;
  // Telegram's close and menu buttons float over it, and the HUD sits below them
  // (--tg-content-safe-area-inset-top in css/app.css). Phones only: on a computer it would cover the screen.
  try {
    if (has('8.0') && ['ios', 'android'].includes(tg.platform)) {
      tg.requestFullscreen();
      tg.lockOrientation();
    }
  } catch (_) {}
}

/** Telegram's own "the Mini App went to the background / came back" (Bot API 8.0). */
export function onActiveChange(fn) {
  if (!tg || !has('8.0')) return;
  if (tg.isActive === false) fn(false);
  tg.onEvent('activated', () => fn(true));
  tg.onEvent('deactivated', () => fn(false));
}

export function haptic(kind = 'light') {
  try {
    if (tg && tg.HapticFeedback) {
      if (kind === 'success' || kind === 'warning' || kind === 'error') tg.HapticFeedback.notificationOccurred(kind);
      else tg.HapticFeedback.impactOccurred(kind);
      return;
    }
  } catch (_) {}
  if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) navigator.vibrate(kind === 'heavy' ? 25 : 10);
}

/** Ask before closing the Mini App by accident while a focus runs. */
export function guardClosing(on) {
  try { if (tg && has('6.2')) on ? tg.enableClosingConfirmation() : tg.disableClosingConfirmation(); } catch (_) {}
}

/** Keeps the screen on during a focus, where the platform allows it. Returns true if it worked. */
let wakeLock = null;
export async function keepAwake(on) {
  try {
    if (!on) { if (wakeLock) await wakeLock.release(); wakeLock = null; return false; }
    if (!('wakeLock' in navigator)) return false;
    wakeLock = await navigator.wakeLock.request('screen');
    return true;
  } catch (_) { return false; }
}

/** A link that opens this Mini App: the bot's direct link if configured, else this page. */
export function appLink(config) {
  return config.miniAppLink || location.href.split('#')[0].split('?')[0];
}

/** Share text and a link through Telegram's own share sheet, or the system one. */
export async function shareText(text, url) {
  if (tg) {
    tg.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`);
    return 'telegram';
  }
  if (navigator.share) {
    try { await navigator.share({ text, url }); return 'system'; } catch (_) { return 'cancelled'; }
  }
  try { await navigator.clipboard.writeText(`${text}\n${url}`); return 'copied'; } catch (_) { return 'failed'; }
}

/** Share a picture file where the system allows it (browsers, not the Telegram WebView). */
export async function shareImage(blob, text) {
  const file = new File([blob], 'zen-tea.png', { type: 'image/png' });
  if (!tg && navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], text }); return 'system'; } catch (e) { return e && e.name === 'AbortError' ? 'cancelled' : 'failed'; }
  }
  return 'unsupported';
}

/** A yes/no question: Telegram's own popup inside Telegram, the browser's elsewhere. */
export function ask(text) {
  if (tg && has('6.2')) return new Promise((ok) => tg.showConfirm(text, (yes) => ok(!!yes)));
  return Promise.resolve(window.confirm(text));
}

/** The Mini App's start parameter (`startapp` in its link), or `?startapp=` on a plain page. */
export const startParam = () => (tg && tg.initDataUnsafe && tg.initDataUnsafe.start_param) || new URLSearchParams(location.search).get('startapp') || null;

export const userName =() => (tg && tg.initDataUnsafe && tg.initDataUnsafe.user && tg.initDataUnsafe.user.first_name) || null;
