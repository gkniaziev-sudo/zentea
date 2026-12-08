// "Today": Bun's tea whim and the day's three tasks (js/core/daily.js), from the star button in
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
import * as GL from '../core/goals.js';
import { cardPreview as placePreview } from './places.js';
import { deliver, parcelShapes } from './parcel.js';
import * as SC from '../scene.js';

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
    const here = GU.present(s, now), g = here && here.seen ? here : null;
    const guest = g ? `<button class="dy-card dy-guest" data-guests>
        <span class="dy-guest-art">${A.guestSVG(g.id, 40)}</span>
        <span class="dy-guest-text"><span class="dy-kicker">${t('Guest on the terrace')}</span><b>${tc(GU.GUEST[g.id].name)}</b>
          <span>${g.served ? (GU.minutesLeft(s, now) ? t('Had tea. Stays another {n} min.', { n: GU.minutesLeft(s, now) }) : t('Had tea.')) : t(GU.GUEST[g.id].wish[g.wish])}</span></span><span class="dy-guest-go">›</span></button>`
      : Object.keys(GU.book(s)).length ? `<button class="dy-card dy-guest" data-guests><span class="dy-guest-text"><b>${t('Guest book')}</b></span><span class="dy-guest-go">›</span></button>` : '';
    // Day by day (js/core/road.js), a carousel of same-sized cards, one per day of tea with its number:
    // most days a bonus to collect (a bag of zen, or a parcel from the cat every third day), and the
    // special days their stop (a guest, a place, what Bun earns). What's past is in colour with a
    // check, today's bonus framed in gold with Collect, what's ahead dimmed with a lock.
    let next = true;
    const road = RD.shownDays(s).map((n) => {
      const plan = RD.dayPlan(n), got = RD.claimed(s)[n];
      const r = plan.stop;
      const open = r ? RD.progress(s, now, r).left === 0 : n <= s.days.length;
      const ready = !r && open && !got;
      const soon = !open && next;
      if (soon) next = false;
      const state = ready ? 'ready' : open ? 'open' : 'locked';
      const badge = ready ? '' : `<span class="dy-road-badge">${open ? CHECK : LOCK}</span>`;
      let pic, name;
      if (r) { pic = roadPicture(r, open); name = tc(open && r.openName ? r.openName : r.name); }
      else if (got && got.kind) { const it = BY_ID[got.kind][got.id]; pic = giftPicture(got.kind, it); name = tc(it.name); }
      else if (plan.gift) { pic = PARCEL; name = t('A gift from the cat'); }
      else { const z = got && got.zen ? got.zen : RD.bonusZen(s, now, n); pic = bagPicture(plan.big, z); name = plan.big ? t('A big bag of zen') : t('A bag of zen'); }
      const tag = ready || (r && r.place) ? 'button' : 'div';
      const data = ready ? ` data-day="${n}"` : r && r.place ? ' data-places' : '';
      // Each kind of day has its colour: zen amber, the cat's gift lantern red, guests jade, what Bun
      // earns dusk violet; places are wider, framed in gold with a ribbon (the user's call).
      const kind = r ? (r.place ? 'place' : r.id) : plan.gift ? 'gift' : plan.big ? 'zen big' : 'zen';
      return `<${tag} class="dy-road-card ${state}${soon ? ' soon' : ''} kind-${kind.split(' ')[0]}"${data}>
        <span class="dy-road-pic pic-${r ? r.id : plan.gift ? 'gift' : 'zen'} ${kind}">${pic}${badge}${ready ? `<span class="dy-road-take">${t('Collect')}</span>` : ''}${r && r.place ? `<span class="dy-road-ribbon">${t('New place')}</span>` : ''}</span>
        <span class="dy-road-day">${t('Day {n}', { n })}</span>
        <span class="dy-road-name">${name}</span></${tag}>`;
    }).join('');
    // Big tasks (js/core/goals.js): long ladders over all time, the current step of each.
    const goals = GL.shownGoals(s).map((tr) => {
      const z = GL.goalZen(s, now, tr.step), n = Math.min(tr.have, tr.target);
      const btn = tr.finished ? `<span class="dy-claimed">${CHECK}</span>`
        : tr.ready ? `<button class="dy-claim" data-goal="${tr.goal.id}">${t('Collect')} +${zen(z)}</button>`
          : `<span class="dy-reward">${COIN}+${zen(z)}</span>`;
      return `<div class="dy-task${tr.finished ? ' claimed' : ''}">
        <div class="dy-task-main"><div class="dy-task-line">${t(tr.goal.line, { n: zen(tr.target) })}</div>
          <div class="dy-bar"><i style="width:${Math.round((100 * n) / tr.target)}%"></i></div>
          <div class="dy-count">${zen(n)} / ${zen(tr.target)} · ${tr.finished ? t('All steps done') : t('Step {a} of {b}', { a: tr.step + 1, b: tr.of })}</div></div>${btn}</div>`;
    }).join('');
    const big = `<section class="dy-card dy-goals"><div class="dy-kicker">${t('Big tasks')}</div><div class="dy-goals-lead">${t('Each step done opens a bigger one.')}</div>${goals}</section>`;
    const ahead = road ? `<section class="dy-card dy-road"><div class="dy-kicker">${t('Day by day')}</div><div class="dy-road-row">${road}</div></section>` : '';
    const keep = el.querySelector('.dy-road-row')?.scrollLeft;
    el.innerHTML = `<div class="a-head"><div class="a-title">${t('Today')}</div><button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
      <div class="dy-scroll">${ahead}${whim}${guest}<section class="dy-card"><div class="dy-kicker">${t('Tasks of the day')}</div>${rows}${bonus}</section>${big}</div>`;
    fillRoad(el);
    // Kept where the player left it; the first time, the last open stop is at the left edge.
    const row = el.querySelector('.dy-road-row');
    if (row) {
      const first = row.querySelector('.ready') || row.querySelector('.soon');
      row.scrollLeft = keep ?? (first ? Math.max(0, first.offsetLeft - first.offsetWidth - 24) : row.scrollWidth);
    }
  }

  // Redrawn only when something on it changes: replacing the buttons under a finger loses the tap.
  const key = () => { const s = ctx.state, d = s.daily; return d ? JSON.stringify([d.tasks.map((x) => [DY.progress(s, x), x.claimed]), d.bonus, d.whim, s.guest, s.road, s.days.length, Math.round(DY.taskZen(s, Date.now())), GL.shownGoals(s).map((x) => [x.have, x.step])]) : ''; };
  let shown = key();
  draw();
  const timer = setInterval(() => { const k = key(); if (k !== shown) { shown = k; draw(); } }, 1000);
  el.onclick = (e) => {
    const s = ctx.state, now = Date.now();
    if (e.target.closest('[data-close]')) { ctx.close(); return; }
    if (e.target.closest('[data-shop]')) { ctx.openShop('tea'); return; }
    if (e.target.closest('[data-guests]')) { ctx.openSheet('guest'); return; }
    if (e.target.closest('[data-places]')) { ctx.openSheet('places'); return; }
    const day = e.target.closest('[data-day]');
    if (day) {
      // A gift comes the way a purchase does: the cat brings the parcel, the table waits for it.
      const before = { slots: [...s.slots], table: [...s.table], cups: [...s.cups], teas: [...s.teas] };
      const got = RD.claimDay(s, Number(day.dataset.day), now);
      if (!got) return;
      ctx.save();
      if (got.zen) { S.coin(); P.haptic('success'); ctx.toast(t('+{n} zen', { n: zen(got.zen) })); ctx.renderHUD(); draw(); shown = key(); return; }
      SC.holdTable(before);
      ctx.close(); ctx.renderHUD();
      deliver(ctx, got.kind, got.id, { gift: true, slot: got.kind === 'tea' ? s.slots.indexOf(got.id) : undefined, place: got.kind === 'cup' ? s.table.indexOf(got.id) : undefined });
      return;
    }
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
    const goal = e.target.closest('[data-goal]');
    if (goal) {
      const got = GL.claimGoal(s, goal.dataset.goal, now);
      if (got) { S.chime(0.6); P.haptic('success'); ctx.toast(t('+{n} zen', { n: zen(got) })); ctx.save(); ctx.renderHUD(); draw(); shown = key(); }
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
  if (r.id === 'guest') return `<span class="dy-road-who${open ? ' seen' : ''}">${['panda', 'frog', 'bird'].map((id) => A.guestSVG(id, 34)).join('')}</span>${open ? '' : '<span class="dy-road-q">?</span>'}`;
  if (r.id === 'master') return A.bunSVG(BY_ID.robe.saffron, { face: 'master' }, { size: 84 });   // plain, so the beard shows
  if (r.id === 'zenith') return A.bunSVG(BY_ID.robe.zenith, {}, { size: 84 });
  return '';
}

// The cat's parcel as it comes in the delivery (parcel.js), sealed 礼 for a gift.
const PARCEL = `<svg viewBox="4 0 102 92" width="60" height="54" aria-hidden="true"><ellipse cx="55" cy="86" rx="40" ry="4.5" fill="#000" opacity="0.28"/>${parcelShapes(1, '礼')}</svg>`;

/** A bag of zen: a cloth pouch tied at the neck with a gold coin on it, coins at its foot, the amount under it. */
function bagPicture(big, z) {
  const k = big ? 1.1 : 1;
  return `<span class="dy-road-bag"><svg viewBox="0 0 80 66" width="${Math.round(60 * k)}" height="${Math.round(50 * k)}" aria-hidden="true">
    <ellipse cx="40" cy="62" rx="27" ry="3.6" fill="#000" opacity="0.28"/>
    <path d="M31 20 C16 27 10 40 13 50 C16 59 27 62 40 62 C53 62 64 59 67 50 C70 40 64 27 49 20 Z" fill="#B06A38"/>
    <path d="M31 20 C16 27 10 40 13 50 C16 59 27 62 40 62 C30 58 24 49 25 38 C26 30 29 24 35 20 Z" fill="#C9834C"/>
    <path d="M49 20 C60 26 66 36 65 46" fill="none" stroke="#8C4F28" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    <path d="M29 9 C33 13 36 15 40 15 C44 15 47 13 51 9 C53 13 51 18 48 20 L32 20 C29 18 27 13 29 9 Z" fill="#C9834C"/>
    <path d="M32 20 C36 22 44 22 48 20" fill="none" stroke="#7A4322" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M44 21 q6 4 4 9 M44 21 q1 6 -3 9" fill="none" stroke="#E2B04A" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="40" cy="42" r="9.5" fill="#F2B652" stroke="#C98E2C" stroke-width="1.6"/><circle cx="40" cy="42" r="6" fill="none" stroke="#C98E2C" stroke-width="1"/>
    <rect x="37.6" y="39.6" width="4.8" height="4.8" fill="#C98E2C" transform="rotate(45 40 42)"/>
    <g fill="#F2B652" stroke="#C98E2C" stroke-width="1.1"><ellipse cx="15" cy="61" rx="6.5" ry="2.6"/><ellipse cx="17" cy="58" rx="6.5" ry="2.6"/><ellipse cx="65" cy="61" rx="6.5" ry="2.6"/></g></svg>
    <span class="dy-road-zen">+${zen(z)}</span></span>`;
}

/** What the cat brought, once it's collected. */
function giftPicture(kind, it) {
  if (kind === 'cup') return A.cupSVG(it, {}, 64);
  if (kind === 'tea') return A.jarSVG(it, { size: 52 });
  if (kind === 'accessory') return A.itemSVG(it.id, 66);
  return A.decorIconSVG({ ...it, kind }, 70);
}

/** Puts each place's still view into its card (made once, then cached by the Places sheet). */
function fillRoad(el) {
  for (const img of el.querySelectorAll('[data-road-img]')) placePreview(img.dataset.roadImg).then((url) => { img.src = url; });
}
