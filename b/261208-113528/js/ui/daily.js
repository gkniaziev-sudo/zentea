// "Today": Bun's tea whim and the day's three tasks (js/core/daily.js), from the scroll button in
// the HUD row. The whim comes first: Bun says what he wants, the player offers a tea from the
// collection; a wrong one is answered kindly with what that tea tastes of, so it teaches. If no tea
// owned fits, the cat names one in the shop. Then the tasks with their progress and "Collect".
import * as DY from '../core/daily.js';
import { BY_ID } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, tc, zen, lang } from '../i18n.js';
import { LINES, pick } from '../core/lines.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { COIN } from './shop.js';
import * as GU from '../core/guests.js';
import * as RD from '../core/road.js';
import { preview as placePreview } from './places.js';
import { dayKey } from '../core/game.js';

const LOCK = '<svg viewBox="0 0 12 14" width="11" height="13" aria-hidden="true"><rect x="1.5" y="6" width="9" height="7" rx="1.6" fill="currentColor"/><path d="M3.5 6 V4.2 a2.5 2.5 0 0 1 5 0 V6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const CHECK = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10.5 L8.2 14.5 L16 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function daySheet(el, ctx) {
  let answer = null;   // Bun's reply to the last tea offered: { ok, tea }
  const s0 = ctx.state;
  if (s0.daily) { s0.daily.seen = true; ctx.save(); }

  function draw() {
    const s = ctx.state, now = Date.now();
    const d = s.daily;
    if (!d) { el.innerHTML = ''; return; }
    const robe = BY_ID.robe[s.outfit.robe] || BY_ID.robe.saffron;
    let whim = '';
    if (d.whim) {
      const w = DY.WHIM[d.whim.id];
      const served = d.whim.served;
      const face = `<div class="dy-bun">${A.bunSVG(robe, s.outfit, { closed: !!served, size: 64 })}</div>`;
      let body;
      if (served) {
        body = `<div class="dy-done">${CHECK}<span>${t('Bun is happy: {tea}.', { tea: tc(BY_ID.tea[served].name) })}</span></div>`;
      } else {
        const mine = s.teas.map((id) => BY_ID.tea[id]);
        const fitsAny = mine.some((tea) => DY.fits(w, tea.id));
        const reply = answer && !answer.ok
          ? `<div class="dy-reply"><span class="dy-reply-say">${answer.say}</span><span class="dy-reply-tags">${tc(answer.tea.name)}: ${answer.tea.tags.map((x) => tc(x).toLowerCase()).join(', ')}.</span></div>` : '';
        const shop = !fitsAny && DY.shopTeaFor(s, w.id);
        body = `${reply}<div class="dy-label">${t('Offer a tea from your collection')}</div>
          <div class="dy-teas">${mine.map((tea) => `<button class="dy-tea" data-offer="${tea.id}" aria-label="${tc(tea.name)}"><span class="dy-jar">${A.jarSVG(tea, { size: 36 })}</span><span>${tc(tea.name)}</span></button>`).join('')}</div>
          ${shop ? `<div class="dy-cat">${t('None of yours fits. The cat has {tea}.', { tea: tc(shop.name) })} <button class="dy-shop" data-shop>${t('To the shop')} ›</button></div>` : ''}`;
      }
      whim = `<section class="dy-card dy-whim">
        <div class="dy-whim-head">${face}<div><div class="dy-kicker">${t('Bun’s whim')}</div><div class="dy-say">${t(w.line)}</div>
          <div class="dy-prize">${served ? '' : `${COIN}<span>+${zen(DY.whimZen(s, now))}</span>`}</div></div></div>
        ${body}</section>`;
    }
    const z = DY.taskZen(s, now);
    const rows = d.tasks.map((task, i) => {
      const n = DY.progress(s, task), ok = n >= task.goal;
      const btn = task.claimed ? `<span class="dy-claimed">${CHECK}</span>`
        : ok ? `<button class="dy-claim" data-claim="${i}">${t('Collect')} +${zen(z)}</button>`
          : `<span class="dy-reward">${COIN}+${zen(z)}</span>`;
      return `<div class="dy-task${task.claimed ? ' claimed' : ''}">
        <div class="dy-task-main"><div class="dy-task-line">${t(DY.TASKS[task.id].line, { n: task.goal })}</div>
          <div class="dy-bar"><i style="width:${Math.round((100 * n) / task.goal)}%"></i></div><div class="dy-count">${n} / ${task.goal}</div></div>${btn}</div>`;
    }).join('');
    const all = d.tasks.every((x) => x.claimed);
    const bonus = d.bonus ? `<div class="dy-bonus done">${CHECK}<span>${t('All done for today. New tasks tomorrow.')}</span></div>`
      : `<div class="dy-bonus"><span>${t('All three')}: ${COIN}+${zen(DY.bonusZen(s, now))}</span>${all ? `<button class="dy-claim gold" data-bonus>${t('Collect')}</button>` : ''}</div>`;
    // Today's guest, a row into the guests sheet (with the guest book).
    const g = s.guest && s.guest.day === dayKey(now) && s.guest.seen ? s.guest : null;
    const guest = g ? `<button class="dy-card dy-guest" data-guests>
        <span class="dy-guest-art">${A.guestSVG(g.id, 40)}</span>
        <span class="dy-guest-text"><span class="dy-kicker">${t('Guest of the day')}</span><b>${tc(GU.GUEST[g.id].name)}</b>
          <span>${g.served ? t('Had tea. Stays till the day ends.') : t(GU.GUEST[g.id].wish[g.wish])}</span></span><span class="dy-guest-go">›</span></button>`
      : Object.keys(GU.book(s)).length ? `<button class="dy-card dy-guest" data-guests><span class="dy-guest-text"><b>${t('Guest book')}</b></span><span class="dy-guest-go">›</span></button>` : '';
    // The road (js/core/road.js), a carousel of same-sized picture cards, one per stop with the day it
    // opens on: what's open in colour with a check, what's ahead dimmed with a lock, the next one framed
    // in gold. The guest is a mystery until then (three silhouettes and a question mark), each place
    // shows its own view (Places opens on a tap), and Bun wears what he'll earn.
    let next = true;
    const road = RD.ROAD.map((r) => {
      const open = RD.progress(s, now, r).left === 0;
      const soon = !open && next;
      if (soon) next = false;
      const tag = r.place ? 'button' : 'div';
      const name = open && r.openName ? r.openName : r.name;
      return `<${tag} class="dy-road-card${open ? ' open' : ' locked'}${soon ? ' soon' : ''}"${r.place ? ' data-places' : ''}>
        <span class="dy-road-pic pic-${r.id}">${roadPicture(r, open)}${open ? `<span class="dy-road-badge">${CHECK}</span>` : `<span class="dy-road-badge">${LOCK}</span>`}</span>
        <span class="dy-road-day">${t('Day {n}', { n: r.at })}</span>
        <span class="dy-road-name">${tc(name)}</span></${tag}>`;
    }).join('');
    const ahead = road ? `<section class="dy-card dy-road"><div class="dy-kicker">${t('Ahead')}</div><div class="dy-road-row">${road}</div></section>` : '';
    const keep = el.querySelector('.dy-road-row')?.scrollLeft;
    el.innerHTML = `<div class="a-head"><div class="a-title">${t('Today')}</div><button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
      <div class="dy-scroll">${whim}${guest}<section class="dy-card"><div class="dy-kicker">${t('Tasks of the day')}</div>${rows}${bonus}</section>${ahead}</div>`;
    fillRoad(el);
    // Kept where the player left it; the first time, the last open stop is at the left edge.
    const row = el.querySelector('.dy-road-row');
    if (row) {
      const first = row.querySelector('.soon');
      row.scrollLeft = keep ?? (first ? Math.max(0, first.offsetLeft - first.offsetWidth - 24) : row.scrollWidth);
    }
  }

  // Redrawn only when something on it changes: replacing the buttons under a finger loses the tap.
  const key = () => { const s = ctx.state, d = s.daily; return d ? JSON.stringify([d.tasks.map((x) => [DY.progress(s, x), x.claimed]), d.bonus, d.whim, s.guest, Math.round(DY.taskZen(s, Date.now()))]) : ''; };
  let shown = key();
  draw();
  const timer = setInterval(() => { const k = key(); if (k !== shown) { shown = k; draw(); } }, 1000);
  el.onclick = (e) => {
    const s = ctx.state, now = Date.now();
    if (e.target.closest('[data-close]')) { ctx.close(); return; }
    if (e.target.closest('[data-shop]')) { ctx.openShop('tea'); return; }
    if (e.target.closest('[data-guests]')) { ctx.openSheet('guest'); return; }
    if (e.target.closest('[data-places]')) { ctx.openSheet('places'); return; }
    const offer = e.target.closest('[data-offer]');
    if (offer) {
      const r = DY.serve(s, offer.dataset.offer, now);
      if (r.ok) {
        answer = null; S.slurp(); setTimeout(() => S.coin(), 500); P.haptic('success');
        ctx.toast(t('+{n} zen', { n: zen(r.zen) }));
        ctx.save(); ctx.render(); ctx.close();
        setTimeout(() => { ctx.sip(); ctx.say(pick(LINES.whimRight, lang), 4000); }, 400);
        return;
      }
      if (r.wrong) { answer = { ok: false, tea: BY_ID.tea[offer.dataset.offer], say: pick(LINES.whimWrong, lang) }; P.haptic('light'); draw(); shown = key(); }
      return;
    }
    const c = e.target.closest('[data-claim]');
    if (c) {
      const got = DY.claim(s, Number(c.dataset.claim), now);
      if (got) { S.coin(); P.haptic('light'); ctx.save(); ctx.renderHUD(); draw(); shown = key(); }
      return;
    }
    if (e.target.closest('[data-bonus]')) {
      const got = DY.claimBonus(s, now);
      if (got) { S.chime(); P.haptic('success'); ctx.toast(t('+{n} zen', { n: zen(got) })); ctx.save(); ctx.renderHUD(); draw(); shown = key(); }
    }
  };
  return () => { clearInterval(timer); el.onclick = null; };
}

/** The road card's picture, as markup; places get an <img> filled in by fillRoad (their views load). */
function roadPicture(r, open) {
  if (r.place) return `<img data-road-img="${r.id}" alt="">`;
  if (r.id === 'guest') return `<span class="dy-road-who${open ? ' seen' : ''}">${['panda', 'frog', 'bird'].map((id) => A.guestSVG(id, 40)).join('')}</span>${open ? '' : '<span class="dy-road-q">?</span>'}`;
  if (r.id === 'master') return A.bunSVG(BY_ID.robe.saffron, { face: 'master' }, { size: 84 });   // plain, so the beard shows
  if (r.id === 'zenith') return A.bunSVG(BY_ID.robe.zenith, {}, { size: 84 });
  return '';
}

/** Puts each place's still view into its card (made once, then cached by the Places sheet). */
function fillRoad(el) {
  for (const img of el.querySelectorAll('[data-road-img]')) placePreview(img.dataset.roadImg).then((url) => { img.src = url; });
}
