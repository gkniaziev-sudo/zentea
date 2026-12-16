import * as graphics from '../graphics.js';
// The altar view, the journal (from the level card) and settings.
import * as G from '../core/game.js';
import { LEVELS } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, lang, zen, plural, isRu } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { LOCK } from './shop.js';
import { BUILD } from '../build.js';
import * as AM from '../ambient.js';

const days = (n) => plural(n, ['day', 'days'], ['день', 'дня', 'дней']);
const MILESTONES = [7, 14, 19, 23, 30, 36, 38, 48, 62, 76, 89, 90];

export function altarLine(day) {
  if (day <= 0) return t('Brew the tea of the day, and the altar starts to grow.');
  const more = (until, what) => t('Day {d}. {m} more {days} until {what}.', { d: day, m: until - day, days: days(until - day), what: t(what) });
  if (day < 7) return more(7, 'the golden statue');
  if (day < 30) return more(30, 'the carved altar');
  if (day < 90) return more(90, 'the grand shrine');
  return t('Day {d}. The grand shrine is complete.', { d: day });
}
export function altarCaption(day) {
  if (day <= 0) return t('A simple wooden table and one candle.');
  if (day < 7) return t('A simple wooden table, already set: a candle, a small incense burner, a cup of tea.');
  if (day < 30) return t('The cat delivered a golden Bun statue and the table became red lacquer with gold trim.');
  if (day < 90) return t('Carved gold apron, a second shelf and the scroll 静 on the wall.');
  return t('Gold canopy on red posts, a halo behind the statue, light on every shelf.');
}

/**
 * The full altar, as iOS AltarView: full screen, the altar large, what it is, and under it a row of
 * small day panels to scroll through: every day reached, the next three, then only the days where
 * it visibly changes, dimmed with a small lock. Tapping a panel shows that day in the big view;
 * the row itself is never redrawn, so it stays where it was scrolled.
 */
export function altarSheet(el, ctx) {
  const today = ctx.state.days.length;
  let shown = today;
  if (!ctx.state.flags.altarOpened) { ctx.state.flags.altarOpened = true; ctx.save(); ctx.app.classList.add('altar-opened'); }
  const near = Array.from({ length: Math.min(Math.max(today, 0) + 3, 90) }, (_, i) => i + 1);
  const stripDays = [...near, ...MILESTONES.filter((d) => d > near[near.length - 1])];
  const named = { 7: 'Statue', 30: 'Carved', 90: 'Shrine' };
  const lock = `<span class="a-lock">${LOCK}</span>`;

  el.innerHTML = `<button class="a-close" data-close aria-label="${t('Close')}">×</button>
    <div class="a-scroll">
      <div class="a-view"><div class="a-art"></div><span class="a-badge">${LOCK}${t('Locked')}</span></div>
      <div class="a-text"><div class="a-title"></div><div class="a-line"></div><p class="a-caption"></p></div>
      <div class="a-strip-head">${t('Each day of tea adds a piece')}</div>
      <div class="a-days">${stripDays.map((d) => `<button class="a-day${d > today ? ' ahead' : ''}${d === today ? ' today' : ''}${named[d] ? ' named' : ''}" data-day="${d}">
        <span class="a-mini">${A.altarSVG(d)}${d > today ? lock : ''}</span><span class="a-dl">${d === today ? t('Today') : named[d] ? t(named[d]) : t('Day {n}', { n: d })}</span></button>`).join('')}</div>
    </div>`;
  const view = el.querySelector('.a-view'), art = el.querySelector('.a-art');

  function show(first = false) {
    const ahead = shown > today, picked = shown !== today;
    // The new day fades in over the old one (iOS: 0.25 s).
    const layer = document.createElement('div');
    layer.className = 'a-layer';
    // From day 90 the cat guards the shrine from its steps, as on the deck.
    layer.innerHTML = A.altarSVG(shown) + (shown >= 90 ? AM.guardianSVG() : '');
    if (shown >= 90) AM.watch(layer);
    art.append(layer);
    if (first) layer.classList.add('in');
    else requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('in')));
    setTimeout(() => { while (art.children.length > 1) art.firstChild.remove(); }, first ? 0 : 300);
    view.classList.toggle('ahead', ahead);
    el.querySelector('.a-title').textContent = !picked ? t('Your altar') : ahead ? t('Day {d}, still to come', { d: shown }) : t('Day {n}', { n: shown });
    el.querySelector('.a-line').textContent = !picked ? altarLine(today)
      : ahead ? t('{m} more {days} of tea with Bun to get here.', { m: shown - today, days: days(shown - today) })
      : t('How it looked on day {d}.', { d: shown });
    el.querySelector('.a-caption').textContent = altarCaption(shown);
    el.querySelectorAll('.a-day').forEach((b) => b.classList.toggle('on', Number(b.dataset.day) === shown));
  }
  show(true);
  // Opens centred on today, without a scroll animation.
  const row = el.querySelector('.a-days');
  const centre = row.querySelector(`[data-day="${Math.min(Math.max(today, 1), 90)}"]`);
  requestAnimationFrame(() => { if (centre) row.scrollLeft = centre.offsetLeft - (row.clientWidth - centre.offsetWidth) / 2; });

  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.close != null) { ctx.close(); return; }
    if (b.dataset.day) {
      const d = Number(b.dataset.day);
      if (d === shown) return;
      shown = d; P.haptic('light'); show();
    }
  };
  return () => { el.onclick = null; };
}

// ------------------------------------------------------------------ journal

export function streaks(dayKeys) {
  const set = new Set(dayKeys);
  const key = (d) => G.dayKey(d.getTime());
  let current = 0;
  const d = new Date();
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  while (set.has(key(d))) { current++; d.setDate(d.getDate() - 1); }
  let longest = 0, run = 0, prev = null;
  for (const k of [...set].sort()) {
    const day = new Date(k + 'T12:00:00');
    run = prev && (day - prev) / 86400e3 < 1.5 ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = day;
  }
  return { current, longest };
}

export function journalSheet(el, ctx) {
  const s = ctx.state;
  const lv = G.level(s.qi);
  const { current, longest } = streaks(s.days);
  const tile = (n, label) => `<div class="j-tile"><b>${n}</b><span>${label}</span></div>`;
  el.innerHTML = `
    <div class="a-head"><div><div class="a-title">${t(LEVELS[lv].name)}</div><div class="a-line">${lv + 1 < LEVELS.length ? t('{a} of {b} qi to the next level. Qi comes from the tea of the day.', { a: s.qi, b: LEVELS[lv + 1].qi }) : t('The highest level. Bun floats among the clouds.')}</div></div>
      <button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
    <div class="j-grid">
      ${tile(s.days.length, plural(s.days.length, ['day of tea', 'days of tea'], ['день чая', 'дня чая', 'дней чая']))}
      ${tile(current, plural(current, ['day in a row', 'days in a row'], ['день подряд', 'дня подряд', 'дней подряд']))}
      ${tile(longest, t('longest streak'))}
      ${tile(zen(s.taps), t('taps on Bun'))}
      ${tile(zen(s.earned), t('zen earned'))}
      ${tile(s.teas.length, t('teas collected'))}
    </div>
    <p class="a-caption">${t('Miss a day, lose nothing.')}</p>`;
  el.onclick = (e) => { if (e.target.closest('[data-close]')) ctx.close(); };
  return () => { el.onclick = null; };
}

// ------------------------------------------------------------------ settings

const SPEAKER_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const SPEAKER_ON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

export function settingsSheet(el, ctx) {
  // As the iOS Settings sheet: one card each for the language and the two volumes, then the note
  // about the silent switch and the version with the font credits. No "Reset all progress": a player
  // feared pressing it by accident (Dec 2026); testing starts over with ?debug=fresh.
  const vol = S.volumes();
  const forced = localStorage.getItem('zentea.lang');
  const choice = forced === 'ru' || forced === 'en' ? forced : 'system';
  const pct = (v) => (Math.round(v * 100) === 0 ? t('Off') : `${Math.round(v * 100)}%`);
  const volumeCard = (which, label, note, v) => `<div class="set-card">
      <div class="set-card-head"><span>${t(label)}</span><span class="set-value" data-vol-value="${which}">${pct(v)}</span></div>
      <div class="vol-row"><button class="vol-end" data-vol="${which}" data-to="0" aria-label="${t('Turn {x} off', { x: t(label) })}">${SPEAKER_OFF}</button>
      <input type="range" min="0" max="100" step="1" value="${Math.round(v * 100)}" data-vol-slider="${which}" aria-label="${t(label)}">
      <button class="vol-end" data-vol="${which}" data-to="100" aria-label="${t('Turn {x} all the way up', { x: t(label) })}">${SPEAKER_ON}</button></div>
      <div class="set-note">${t(note)}</div></div>`;
  const modes = isRu
    ? { auto: 'Авто', eco: 'Экономный', standard: 'Стандартный', high: 'Высокий' }
    : { auto: 'Auto', eco: 'Eco', standard: 'Standard', high: 'High' };
  const hint = () => graphics.preference === 'auto'
    ? (isRu ? 'Эффекты подстраиваются под плавность игры.' : 'Effects adjust automatically to keep the game smooth.')
    : (isRu ? 'Анимация фона до ' + graphics.rates[graphics.level] + ' кадров/с.' : 'Background animation up to ' + graphics.rates[graphics.level] + ' fps.');
  const langs = [['system', t('As the phone')], ['en', 'English'], ['ru', 'Русский']];
  el.innerHTML = `
    <div class="a-head"><div class="a-title">${t('Settings')}</div><button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
    <div class="set-cards">
    <div class="set-card">
      <div class="set-card-head"><span>${t('Language')}</span><span class="set-value">${isRu ? 'Русский' : 'English'}</span></div>
      <div class="lang-seg">${langs.map(([k, label]) => `<button data-lang="${k}" aria-pressed="${k === choice}">${label}</button>`).join('')}</div>
    </div>
    <div class="set-card" role="group" aria-labelledby="graphicsTitle">
      <div class="set-card-head" id="graphicsTitle">${isRu ? 'Графика' : 'Graphics'}</div>
      <div class="lang-seg graphics-seg">${Object.entries(modes).map(([k, label]) => `<button data-graphics-mode="${k}" aria-pressed="${k === graphics.preference}">${label}</button>`).join('')}</div>
      <div class="set-note" data-graphics-note aria-live="polite">${hint()}</div>
    </div>
    ${volumeCard('sound', 'Sounds', 'Birds, wind, tea and the little things', vol.sound)}
    ${volumeCard('music', 'Music', 'A quiet plucked string over a soft drone', vol.music)}
    <p class="set-note">${t('Sound follows the silent switch, like other games.')}</p>
    <div class="set-about">Zen Tea ${BUILD === 'dev' ? '' : BUILD}<br>${t('Fonts: Fredoka and Ma Shan Zheng, under the SIL Open Font License.')}</div>
    </div>`;
  const showValue = (which, v) => { const n = el.querySelector(`[data-vol-value="${which}"]`); if (n) n.textContent = pct(v); };
  el.oninput = (e) => {
    const r = e.target.closest('[data-vol-slider]');
    if (r) { S.saveVolume(r.dataset.volSlider, Number(r.value) / 100); showValue(r.dataset.volSlider, Number(r.value) / 100); }
  };
  el.onchange = (e) => { if (e.target.closest('[data-vol-slider="sound"]')) S.chime(); };
  el.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.close != null) { ctx.close(); return; }
    if (b.dataset.graphicsMode) {
      if (graphics.preference !== b.dataset.graphicsMode) graphics.select(b.dataset.graphicsMode);
      for (const option of el.querySelectorAll('[data-graphics-mode]')) {
        option.setAttribute('aria-pressed', String(option === b));
      }
      el.querySelector('[data-graphics-note]').textContent = hint();
      return;
    }
    if (b.dataset.lang) {
      if (b.dataset.lang === choice) return;
      if (b.dataset.lang === 'system') localStorage.removeItem('zentea.lang'); else localStorage.setItem('zentea.lang', b.dataset.lang);
      ctx.save(); location.reload(); return;
    }
    if (b.dataset.vol) {
      const v = Number(b.dataset.to);
      S.saveVolume(b.dataset.vol, v / 100);
      el.querySelector(`[data-vol-slider="${b.dataset.vol}"]`).value = v;
      showValue(b.dataset.vol, v / 100);
      if (b.dataset.vol === 'sound' && v > 0) S.chime();
      return;
    }
  };
  return () => { el.onclick = null; el.oninput = null; el.onchange = null; };
}
