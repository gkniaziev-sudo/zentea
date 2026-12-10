// "Today": Bun's tea whim and the day's three tasks (js/core/daily.js), from the star button in
// the HUD row. The whim comes first: Bun says what he wants, the player offers a tea from the
// collection; a wrong one is answered kindly with what that tea tastes of, so it teaches. If no tea
// owned fits, the cat names one in the shop. Then the tasks with their progress and "Collect".
import * as DY from '../core/daily.js';
import { BY_ID } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, tc, zen, lang, plural } from '../i18n.js';
import { LINES, pick } from '../core/lines.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { COIN } from './shop.js';
import * as GU from '../core/guests.js';
import * as RD from '../core/road.js';
import * as GL from '../core/goals.js';
import { cardPreview as placePreview } from './places.js';
import { friendLine } from './guests.js';
import { deliver, parcelShapes } from './parcel.js';
import * as SC from '../scene.js';

const LOCK = '<svg viewBox="0 0 12 14" width="11" height="13" aria-hidden="true"><rect x="1.5" y="6" width="9" height="7" rx="1.6" fill="currentColor"/><path d="M3.5 6 V4.2 a2.5 2.5 0 0 1 5 0 V6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const CHECK = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10.5 L8.2 14.5 L16 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function daySheet(el, ctx) {
  let answer = null;   // Bun's reply to the last tea offered: { ok, tea }
  const s0 = ctx.state;
  if (s0.daily) { s0.daily.seen = true; ctx.save(); }

  // Two pages side by side (the user's call, laid out with the experts): "Today" with what's for
  // today, and a swipe or the switch to "Big tasks" with everything long: day by day and the ladders.
  const ready1 = (s) => DY.waiting(s) + RD.readyDays(s).length;
  const ready2 = (s) => GL.readyGoals(s);
  let page = !ready1(s0) && ready2(s0) ? 1 : 0;
  let whimOpen = false;

  function draw() {
    const s = ctx.state, now = Date.now();
    const d = s.daily;
    if (!d) { el.innerHTML = ''; return; }
    const robe = BY_ID.robe[s.outfit.robe] || BY_ID.robe.saffron;

    // ---- page 1: the gift of the day, the tasks of the day, Bun's whim
    const readyDays = RD.readyDays(s);
    let gift;
    if (readyDays.length) {
      const n = readyDays[0], plan = RD.dayPlan(n);
      const pic = plan.gift ? PARCEL : bagPicture(plan.big, RD.bonusZen(s, now, n), n);
      const name = plan.gift ? t('A gift from the cat') : plan.big ? t('A big bag of zen') : t('A bag of zen');
      gift = `<section class="dy-card dy-gift kind-${plan.gift ? 'gift' : 'zen'}"><span class="dy-road-pic ${plan.gift ? 'gift pic-gift' : 'zen pic-zen'}${plan.big ? ' big' : ''}">${pic}</span>
        <span class="dy-gift-text"><span class="dy-kicker">${t('Day {n}', { n })}</span><b>${name}</b>${readyDays.length > 1 ? `<span class="dy-gift-more">${t('And {n} more', { n: readyDays.length - 1 })}</span>` : ''}</span>
        <button class="dy-claim" data-day="${n}">${t('Collect')}</button></section>`;
    } else {
      const next = RD.ahead(s, now, 1)[0];
      let soon = '';
      if (next) {
        const left = RD.progress(s, now, next).left;
        const unit = next.by === 'tea' ? plural(left, ['tea', 'teas'], ['чай', 'чая', 'чаёв']) : plural(left, ['day', 'days'], ['день', 'дня', 'дней']);
        soon = `<button class="dy-gift-next" data-page="1">${tc(next.name)} · ${t('in {n} {unit}', { n: left, unit })} ›</button>`;
      }
      gift = `<section class="dy-card dy-gift done"><span class="dy-done">${CHECK}<span>${t('Day {n}', { n: s.days.length })}</span></span>${soon}</section>`;
    }

    const z = DY.taskZen(s, now);
    const rows = d.tasks.map((task, i) => {
      const n = DY.progress(s, task), ok = n >= task.goal;
      const btn = task.claimed ? `<span class="dy-claimed">${CHECK}</span>`
        : ok ? `<button class="dy-claim" data-claim="${i}">${t('Collect')} +${zen(z)}</button>`
          : `<span class="dy-reward">${COIN}+${zen(z)}</span>`;
      // A task done once has a box to tick, not a bar "0 / 1" (the experts' review).
      const box = task.goal === 1 ? `<span class="dy-box${ok || task.claimed ? ' on' : ''}">${ok || task.claimed ? CHECK : ''}</span>` : '';
      return `<div class="dy-task${task.claimed ? ' claimed' : ''}${box ? ' once' : ''}">${box}
        <div class="dy-task-main"><div class="dy-task-line">${t(DY.TASKS[task.id].line, { n: task.goal })}</div>
          ${task.goal > 1 ? `<div class="dy-bar"><i style="width:${Math.round((100 * n) / task.goal)}%"></i></div><div class="dy-count">${n} / ${task.goal}</div>` : ''}</div>${btn}</div>`;
    }).join('');
    const all = d.tasks.every((x) => x.claimed);
    const bonus = d.bonus ? `<div class="dy-bonus done">${CHECK}<span>${t('All done for today. New tasks tomorrow.')}</span></div>`
      : `<div class="dy-bonus"><span>${t('All three')}: ${COIN}+${zen(DY.bonusZen(s, now))}</span>${all ? `<button class="dy-claim" data-bonus>${t('Collect')}</button>` : ''}</div>`;
    const tasks = `<section class="dy-card"><div class="dy-kicker">${t('Tasks of the day')}</div>${rows}${bonus}</section>`;

    // Bun's whim, folded: the teas open only on "Treat" (with 19 teas the grid filled the screen).
    let whim = '';
    if (d.whim) {
      const w = DY.WHIM[d.whim.id];
      const served = d.whim.served;
      const face = `<div class="dy-bun">${A.bunSVG(robe, s.outfit, { closed: !!served, size: 64 })}</div>`;
      let body = '';
      if (served) {
        body = `<div class="dy-done">${CHECK}<span>${t('Bun is happy: {tea}.', { tea: tc(BY_ID.tea[served].name) })}</span></div>`;
      } else if (whimOpen || answer) {
        const mine = s.teas.map((id) => BY_ID.tea[id]).filter(Boolean);
        const fitsAny = mine.some((tea) => DY.fits(w, tea.id));
        const reply = answer && !answer.ok
          ? `<div class="dy-reply"><span class="dy-reply-say">${answer.say}</span><span class="dy-reply-tags">${tc(answer.tea.name)}: ${answer.tea.tags.map((x) => tc(x).toLowerCase()).join(', ')}.</span></div>` : '';
        const shop = !fitsAny && DY.shopTeaFor(s, w.id);
        body = `${reply}<div class="dy-label">${t('Offer a tea from your collection')}</div>
          <div class="dy-teas">${mine.map((tea) => `<button class="dy-tea" data-offer="${tea.id}" aria-label="${tc(tea.name)}"><span class="dy-jar">${A.jarSVG(tea, { size: 36 })}</span><span>${tc(tea.name)}</span></button>`).join('')}</div>
          ${shop ? `<div class="dy-cat">${t('None of yours fits. The cat has {tea}.', { tea: tc(shop.name) })} <button class="dy-shop" data-shop>${t('To the shop')} ›</button></div>` : ''}`;
      }
      const treat = !served && !whimOpen && !answer ? `<button class="dy-claim" data-whim>${t('Treat')}</button>` : '';
      whim = `<section class="dy-card dy-whim">
        <div class="dy-whim-head">${face}<div><div class="dy-kicker">${t('Bun’s whim')}</div><div class="dy-say">${t(w.line)}</div>
          <div class="dy-whim-foot"><span class="dy-prize">${served ? '' : `${COIN}<span>+${zen(DY.whimZen(s, now))}</span>`}</span>${treat}</div></div></div>
        ${body}</section>`;
    }
    // The guest on the terrace, under the gift: the day's biggest prize and the friendship (the experts' review).
    const here = GU.present(s, now), gh = here && here.seen ? here : null;
    let guestRow = '';
    if (gh) {
      const friend = friendLine(s, gh.id);
      guestRow = `<button class="dy-card dy-guest${gh.served ? '' : ' wants'}" data-guests>
        <span class="dy-guest-art">${A.guestSVG(gh.id, 44)}</span>
        <span class="dy-guest-text"><span class="dy-kicker">${t('Guest on the terrace')}</span><b>${tc(GU.GUEST[gh.id].name)}</b>
          <span>${gh.served ? (GU.minutesLeft(s, now) ? t('Had tea. Stays another {n} min.', { n: GU.minutesLeft(s, now) }) : t('Had tea.')) : t(GU.GUEST[gh.id].wish[gh.wish])}</span>
          <span class="dy-guest-friend">${friend}</span></span>
        ${gh.served ? '<span class="dy-guest-go">›</span>' : `<span class="dy-claim">${t('Treat')}</span>`}</button>`;
    }
    const goalsReady = ready2(s);
    const toBig = goalsReady ? `<button class="dy-card dy-to-big" data-page="1"><span>${t('Big tasks: {n} ready', { n: goalsReady })}</span><span class="dy-guest-go">›</span></button>` : '';

    // ---- page 2: day by day, then the ladders, then the guest book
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
      else { const zz = got && got.zen ? got.zen : RD.bonusZen(s, now, n); pic = bagPicture(plan.big, zz, n); name = plan.big ? t('A big bag of zen') : t('A bag of zen'); }
      const tag = ready || (r && r.place) ? 'button' : 'div';
      const data = ready ? ` data-day="${n}"` : r && r.place ? ' data-places' : '';
      // Each kind of day has its colour: zen amber, the cat's gift lantern red, guests jade, what Bun
      // earns dusk violet; places are wider, framed in gold with a ribbon (the user's call).
      const kind = r ? (r.place ? 'place' : r.id) : plan.gift ? 'gift' : plan.big ? 'zen big' : 'zen';
      return `<${tag} class="dy-road-card ${state}${soon ? ' soon' : ''} kind-${kind.split(' ')[0]}"${data}>
        <span class="dy-road-pic pic-${r ? r.id : plan.gift ? 'gift' : 'zen'} ${kind}">${pic}${badge}${ready ? `<span class="dy-road-take">${t('Collect')}</span>` : ''}${r && r.place && !open ? `<span class="dy-road-ribbon">${t('New place')}</span>` : ''}</span>
        <span class="dy-road-day">${t('Day {n}', { n })}</span>
        <span class="dy-road-name">${name}</span></${tag}>`;
    }).join('');
    const ahead = road ? `<section class="dy-card dy-road"><div class="dy-kicker">${t('Day by day')}</div><div class="dy-road-row">${road}</div></section>` : '';

    // The ladders (js/core/goals.js): only those whose part of the game is open; ready first, then the
    // nearest; finished ones fold into one line. Steps show as dots.
    const shown = GL.shownGoals(s).filter((tr) => goalOpen(s, now, tr.goal.id));
    const live = shown.filter((tr) => !tr.finished), finished = shown.length - live.length;
    let allZen = 0;
    for (const tr of live) if (tr.ready) allZen += GL.goalZen(s, now, tr.step);   // one step a ladder, as shown
    // Whole numbers with a word that agrees: "40 000 тапов", "14 дней", "20 раз".
    const whole = (v) => String(Math.floor(v)).replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'ru' ? '\u00A0' : ',');
    const UNIT = { taps: [['tap', 'taps'], ['тап', 'тапа', 'тапов']], days: [['day', 'days'], ['день', 'дня', 'дней']],
      sips: [['cup', 'cups'], ['чашку', 'чашки', 'чашек']], teas: [['tea', 'teas'], ['чай', 'чая', 'чаёв']],
      decor: [['piece', 'pieces'], ['предмет', 'предмета', 'предметов']], wardrobe: [['thing', 'things'], ['вещь', 'вещи', 'вещей']],
      friends: [['level', 'levels'], ['уровень', 'уровня', 'уровней']], sets: [['collection', 'collections'], ['коллекцию', 'коллекции', 'коллекций']] };
    const unit = (id, v) => { const u = UNIT[id] || [['time', 'times'], ['раз', 'раза', 'раз']]; return plural(v, u[0], u[1]); };
    const ladders = live.map((tr) => {
      const z2 = GL.goalZen(s, now, tr.step), n = Math.min(tr.have, tr.target);
      const btn = tr.ready ? `<button class="dy-claim" data-goal="${tr.goal.id}">${t('Collect')} +${zen(z2)}</button>` : `<span class="dy-reward">${COIN}+${zen(z2)}</span>`;
      const dots = Array.from({ length: tr.of }, (_, k) => `<i class="${k < tr.step ? 'on' : k === tr.step ? 'now' : ''}"></i>`).join('');
      return `<div class="dy-task dy-ladder${tr.ready ? ' ready' : ''}"><span class="dy-ladder-icon">${GOAL_ICON[tr.goal.id] || ''}</span>
        <div class="dy-task-main"><div class="dy-task-line">${t(tr.goal.line, { n: whole(tr.target), u: unit(tr.goal.id, tr.target) })}</div>
          <div class="dy-bar"><i style="width:${Math.round((100 * n) / tr.target)}%"></i></div>
          <div class="dy-count"><span>${whole(n)} / ${whole(tr.target)}</span><span class="dy-steps" aria-label="${t('Step {a} of {b}', { a: tr.step + 1, b: tr.of })}">${dots}</span></div></div>${btn}</div>`;
    }).join('');
    const several = goalsReady > 1 ? `<button class="dy-claim dy-all" data-goals-all>${t('Collect all')} +${zen(allZen)}</button>` : '';
    const big = `<section class="dy-card dy-goals"><div class="dy-goals-head"><div class="dy-kicker">${t('Big tasks')}</div>${several}</div>${ladders}
      ${finished ? `<div class="dy-bonus done">${CHECK}<span>${t('Done to the end: {n}', { n: finished })}</span></div>` : ''}</section>`;
    const book = Object.keys(GU.book(s)).length ? `<button class="dy-card dy-guest" data-guests><span class="dy-guest-text"><b>${t('Guest book')}</b></span><span class="dy-guest-go">›</span></button>` : '';

    // Keep where the player was: the page, each page's scroll and the day-by-day row.
    const old = el.querySelectorAll('.dy-page');
    const tops = [...old].map((x) => x.scrollTop);
    const keep = el.querySelector('.dy-road-row')?.scrollLeft;
    const b1 = ready1(s), b2 = goalsReady;
    el.innerHTML = `<div class="a-head"><div class="a-title">${t('To do')}</div><button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
      <div class="dy-seg" role="tablist"><button role="tab" data-page="0"${page === 0 ? ' class="on"' : ''}>${t('Today')}${b1 ? `<b>${b1}</b>` : ''}</button><button role="tab" data-page="1"${page === 1 ? ' class="on"' : ''}>${t('Big tasks')}${b2 ? `<b>${b2}</b>` : ''}</button></div>
      <div class="dy-pages"><div class="dy-page">${gift}${guestRow}${tasks}${whim}${toBig}</div><div class="dy-page">${ahead}${big}${book}</div></div>`;
    fillRoad(el);
    const pages = el.querySelector('.dy-pages');
    pages.scrollLeft = page * pages.clientWidth;
    el.querySelectorAll('.dy-page').forEach((x, i) => { if (tops[i]) x.scrollTop = tops[i]; });
    pages.onscroll = () => {
      const p = Math.round(pages.scrollLeft / Math.max(1, pages.clientWidth));
      if (p === page) return;
      page = p;
      el.querySelectorAll('.dy-seg button').forEach((b, i) => b.classList.toggle('on', i === page));
    };
    // Kept where the player left it; the first time, the last open stop is at the left edge.
    const row = el.querySelector('.dy-road-row');
    if (row) {
      const first = row.querySelector('.ready') || row.querySelector('.soon');
      row.scrollLeft = keep ?? (first ? Math.max(0, first.offsetLeft - first.offsetWidth - 24) : row.scrollWidth);
    }
  }
  function goTo(p) {
    page = p;
    const pages = el.querySelector('.dy-pages');
    pages.scrollTo({ left: p * pages.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.querySelectorAll('.dy-seg button').forEach((b, i) => b.classList.toggle('on', i === page));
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
    const pg = e.target.closest('[data-page]');
    if (pg) { goTo(Number(pg.dataset.page)); return; }
    if (e.target.closest('[data-whim]')) { whimOpen = true; draw(); shown = key(); return; }
    if (e.target.closest('[data-goals-all]')) {
      let got = 0;
      for (const g of GL.GOALS) if (GL.track(s, g.id).ready) got += GL.claimGoal(s, g.id, now);
      if (got) { S.chime(); P.haptic('success'); ctx.toast(t('+{n} zen', { n: zen(got) })); ctx.save(); ctx.renderHUD(); draw(); shown = key(); }
      return;
    }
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

/** A ladder shows once its part of the game is open: guests from their first day, infusions after the first pot. */
function goalOpen(s, now, id) {
  if (id === 'guests') return Object.keys(GU.book(s)).length > 0 || RD.progress(s, now, RD.ROAD[0]).left === 0;
  if (id === 'pots') return !!(s.count && s.count.pots) || !!s.pot;
  if (id === 'upgrades' || id === 'level') return s.cups.length > 0;
  if (id === 'friends') return goalOpen(s, now, 'guests');
  return true;
}

/** A small icon per ladder, 20×20, in currentColor. */
const ic = (d) => `<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const GOAL_ICON = {
  taps: ic('<path d="M8 11 V4.5 a1.5 1.5 0 0 1 3 0 V10 M11 9 a1.5 1.5 0 0 1 3 0 v1 M14 10 a1.5 1.5 0 0 1 3 0 v2.5 c0 3 -2 5 -5 5 h-1.5 c-2 0 -3 -1 -4 -2.5 L3.8 12 a1.4 1.4 0 0 1 2.2 -1.6 L8 12.5"/>'),
  days: ic('<path d="M4 16 C4 8 9 4 16 4 C16 11 12 16 4 16Z M4 16 L11 9"/>'),
  sips: ic('<path d="M4 8 H14 V11 a5 5 0 0 1 -10 0Z M14 9 h1.5 a2 2 0 0 1 0 4 H13.5 M7 5 q-1 -1.5 0 -3 M10.5 5 q-1 -1.5 0 -3"/>'),
  peaks: ic('<path d="M10 16 V4 M5 9 L10 4 L15 9"/>'),
  teas: ic('<path d="M6 6 H14 V15 a2 2 0 0 1 -2 2 H8 a2 2 0 0 1 -2 -2Z M7 3.5 H13 V6 H7Z"/>'),
  upgrades: ic('<path d="M10 3 L12 8 L17 8.4 L13 11.6 L14.4 16.6 L10 13.8 L5.6 16.6 L7 11.6 L3 8.4 L8 8Z"/>'),
  guests: ic('<path d="M10 16.5 C4 12.5 3 9.5 3 7.5 a3.5 3.5 0 0 1 7 -1 a3.5 3.5 0 0 1 7 1 c0 2 -1 5 -7 9Z"/>'),
  pots: ic('<path d="M5 9 H14 V12 a4.5 4.5 0 0 1 -9 0Z M14 10 l3 -2 M8 9 V7.5 h3 V9 M9.5 7.5 V6"/>'),
  decor: ic('<path d="M6 17 H14 L13 12 H7Z M10 12 V7 M10 9 C7 9 5 7 5 4 C8 4 10 6 10 9 C10 6 12 4 15 4 C15 7 13 9 10 9"/>'),
  comfort: ic('<path d="M3 10 L10 4 L17 10 M5 8.5 V16 H15 V8.5 M10 15 C7.5 13 7 12 7 11 a1.5 1.5 0 0 1 3 -0.5 a1.5 1.5 0 0 1 3 0.5 c0 1 -0.5 2 -3 4Z"/>'),
  wardrobe: ic('<path d="M10 5 a1.6 1.6 0 1 1 1.6 1.6 C10.6 6.6 10 7.3 10 8 L3.5 13 C2.8 13.6 3.2 14.5 4 14.5 H16 C16.8 14.5 17.2 13.6 16.5 13 L10 8"/>'),
  level: ic('<path d="M10 3 V12 M6 7 L10 3 L14 7 M5 16 H15"/>'),
  friends: ic('<circle cx="7" cy="8" r="2.6"/><circle cx="13" cy="8" r="2.6"/><path d="M2.5 16 c0 -3 2 -4.5 4.5 -4.5 s4.5 1.5 4.5 4.5 M10.5 12 c0.8 -0.4 1.6 -0.5 2.5 -0.5 c2.5 0 4.5 1.5 4.5 4.5"/>'),
  earned: ic('<circle cx="10" cy="10" r="6.5"/><rect x="8" y="8" width="4" height="4" transform="rotate(45 10 10)"/>'),
  sets: ic('<path d="M3 16 H17 M4 16 V9 H8 V16 M8.5 16 V6 H12 V16 M12.5 16 V11 H16 V16"/>'),
};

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
// Each week's bags are sewn of another cloth, the big one of red silk (the experts' review: a row of
// identical bags read as one card repeated): [cloth, lit side, crease, neck].
const CLOTH = [['#B06A38', '#C9834C', '#8C4F28', '#7A4322'], ['#3F5C8C', '#5676A8', '#2E4570', '#23365A'], ['#4E8A6E', '#66A386', '#3A6E56', '#2B5644'],
  ['#8A4B76', '#A3638F', '#6E3A5E', '#552C48'], ['#C98A2A', '#DCA445', '#A06C1E', '#7E5416']];
const SILK = ['#C8452E', '#DA6248', '#A3361F', '#7E2716'];
function bagPicture(big, z, n = 1) {
  const k = big ? 1.1 : 1;
  const [c, l, d, tie] = big ? SILK : CLOTH[Math.floor((n - 1) / 7) % CLOTH.length];
  return `<span class="dy-road-bag"><svg viewBox="0 0 80 66" width="${Math.round(60 * k)}" height="${Math.round(50 * k)}" aria-hidden="true">
    <ellipse cx="40" cy="62" rx="27" ry="3.6" fill="#000" opacity="0.28"/>
    <path d="M31 20 C16 27 10 40 13 50 C16 59 27 62 40 62 C53 62 64 59 67 50 C70 40 64 27 49 20 Z" fill="${c}"/>
    <path d="M31 20 C16 27 10 40 13 50 C16 59 27 62 40 62 C30 58 24 49 25 38 C26 30 29 24 35 20 Z" fill="${l}"/>
    <path d="M49 20 C60 26 66 36 65 46" fill="none" stroke="${d}" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    <path d="M29 9 C33 13 36 15 40 15 C44 15 47 13 51 9 C53 13 51 18 48 20 L32 20 C29 18 27 13 29 9 Z" fill="${l}"/>
    <path d="M32 20 C36 22 44 22 48 20" fill="none" stroke="${tie}" stroke-width="2.6" stroke-linecap="round"/>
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
