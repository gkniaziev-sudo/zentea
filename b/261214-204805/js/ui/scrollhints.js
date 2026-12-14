// Showing that a long sheet goes on (Dec 2026, the user's note: "in Decor and the teas you have to scroll
// down and nothing says so"). Two helpers for a scrolling body inside a sheet:
// - sectionNav: a row of chips pinned at the top of the body, one per section heading; a tap scrolls
//   to that section, and the chip of the section in view is lit as the list scrolls.
// - moreHint: a soft fade at the bottom while there's more below, with a small "More below" pill and
//   a bobbing chevron until the player first scrolls.
import { t } from '../i18n.js';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function sectionNav(body, sel = '.group, .dc-head', before = null) {
  const heads = [...body.querySelectorAll(sel)];
  if (heads.length < 2) return;
  const nav = document.createElement('div');
  nav.className = 'sh-jump';
  nav.innerHTML = heads.map((h, i) => `<button type="button" data-jump="${i}">${(h.querySelector('span') || h).textContent.trim()}</button>`).join('');
  if (before) before.before(nav); else body.prepend(nav);
  const chips = [...nav.children];
  const topOf = (h) => h.offsetTop - nav.offsetHeight - 4;
  let lit = -1;
  const light = (i) => {
    if (i === lit) return;
    lit = i;
    chips.forEach((c, k) => c.classList.toggle('on', k === i));
    const c = chips[i];
    nav.scrollTo({ left: c.offsetLeft - (nav.clientWidth - c.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' });
  };
  const spy = () => {
    let i = 0;
    if (body.scrollTop + body.clientHeight >= body.scrollHeight - 4) i = heads.length - 1;
    else heads.forEach((h, k) => { if (topOf(h) <= body.scrollTop + 8) i = k; });
    light(i);
  };
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('[data-jump]');
    if (!b) return;
    e.stopPropagation();
    body.scrollTo({ top: Math.max(0, topOf(heads[+b.dataset.jump])), behavior: reduced() ? 'auto' : 'smooth' });
  });
  body.addEventListener('scroll', spy, { passive: true });
  spy();
}

export function moreHint(sheet, body, sticky = false) {
  sheet.querySelector('.sh-more')?.remove();
  const m = document.createElement('div');
  m.className = sticky ? 'sh-more sticky' : 'sh-more';
  m.setAttribute('aria-hidden', 'true');
  m.innerHTML = `<span>${t('More below')}<svg viewBox="0 0 12 8" width="12" height="8"><path d="M1.5 1.5 L6 6 L10.5 1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
  sheet.append(m);
  const start = body.scrollTop;
  const update = () => {
    m.classList.toggle('on', body.scrollTop + body.clientHeight < body.scrollHeight - 24);
    if (Math.abs(body.scrollTop - start) > 40) m.classList.add('seen');
  };
  body.addEventListener('scroll', update, { passive: true });
  update();
  setTimeout(update, 400);   // art that draws late can make the list longer
  setTimeout(() => m.classList.add('seen'), 3500);   // the pill says it once; the soft fade stays
}
