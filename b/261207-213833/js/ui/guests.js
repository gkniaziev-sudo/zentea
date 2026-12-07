// Today's guest and the guest book (js/core/guests.js), from a tap on the guest on the deck or the
// "Guests" row in Today. The guest says hello and what they'd like; the player offers a tea from the
// collection, as for Bun's whim: a wrong one is answered with its tastes, the right one is drunk at
// once, pays zen and leaves a gift. Below, the book: every guest, how often they came, what they
// like and drank most, their gifts, and how close they are to being a friend.
import * as GU from '../core/guests.js';
import * as DY from '../core/daily.js';
import { BY_ID } from '../core/catalog.js';
import { dayKey } from '../core/game.js';
import * as A from '../art/art.js';
import { t, tc, zen } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { COIN } from './shop.js';

const CHECK = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10.5 L8.2 14.5 L16 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const HEART = '<svg viewBox="0 0 20 18" width="13" height="12" aria-hidden="true"><path d="M10 17 C2 11 0 7 3 3.5 C5.5 1 8.5 2 10 4.5 C11.5 2 14.5 1 17 3.5 C20 7 18 11 10 17Z" fill="#E86A7A"/></svg>';

export function guestSheet(el, ctx) {
  let answer = null;   // the last wrong tea offered

  function today(s) {
    const g = s.guest;
    if (!g || g.day !== dayKey(Date.now())) return `<section class="dy-card"><div class="gu-none">${t('No guest yet today. Someone comes every day.')}</div></section>`;
    const who = GU.GUEST[g.id], w = DY.WHIM[g.wish];
    const friend = GU.isFriend(s, g.id);
    let body;
    if (g.served) {
      body = `<div class="dy-done">${CHECK}<span>${t(who.thanks)}</span></div>
        <div class="gu-gift">${t('Left you a gift: {gift}.', { gift: t(who.gift) })} ${t('Stays till the day ends.')}</div>`;
    } else {
      const mine = s.teas.map((id) => BY_ID.tea[id]);
      const reply = answer ? `<div class="dy-reply">${t('Not that one. {tea} tastes {tags}.', { tea: tc(answer.name), tags: answer.tags.map((x) => tc(x).toLowerCase()).join(', ') })}</div>` : '';
      const shop = !GU.canAnswer(s) && GU.shopTeaFor(s);
      body = `${reply}<div class="dy-label">${t('Offer a tea from your collection')}</div>
        <div class="dy-teas">${mine.map((tea) => `<button class="dy-tea" data-offer="${tea.id}" aria-label="${tc(tea.name)}"><span class="dy-jar">${A.jarSVG(tea, { size: 36 })}</span><span>${tc(tea.name)}</span></button>`).join('')}</div>
        ${shop ? `<div class="dy-cat">${t('None of yours fits. The cat has {tea}.', { tea: tc(shop.name) })} <button class="dy-shop" data-shop>${t('To the shop')} ›</button></div>` : ''}`;
    }
    return `<section class="dy-card gu-today">
      <div class="gu-head"><div class="gu-art">${A.guestSVG(g.id, g.id === 'panda' ? 62 : 74)}</div>
        <div><div class="dy-kicker">${t('Guest of the day')}${friend ? ` · ${HEART} ${t('Friend')}` : ''}</div><div class="gu-name">${tc(who.name)}</div>
          <div class="gu-hello">${t(who.hello)}</div>
          ${g.served ? '' : `<div class="dy-say">${t(w.line)}</div><div class="dy-prize">${COIN}<span>+${zen(GU.guestZen(s, g.id, Date.now()))}</span></div>`}</div></div>
      ${body}</section>`;
  }

  function guestBook(s) {
    const rows = GU.GUESTS.map((who) => {
      const e = GU.book(s)[who.id];
      const met = !!(e && e.visits);
      const fav = GU.favourite(s, who.id);
      const friend = GU.isFriend(s, who.id);
      const stats = met
        ? [t('Visits: {n}', { n: e.visits }), t('Teas: {n}', { n: e.served }), e.gifts ? `${t(who.gift)} ×${e.gifts}` : ''].filter(Boolean).join(' · ')
        : t('Not met yet');
      const status = friend ? `<span class="gu-friend">${HEART} ${t('Friend')}</span>`
        : met ? `<span class="gu-to-friend">${t('Friend after {n} more teas', { n: GU.FRIEND_AT - e.served })}</span>` : '';
      return `<div class="gu-row${met ? '' : ' unmet'}"><div class="gu-row-art">${A.guestSVG(who.id, 44)}</div>
        <div class="gu-row-text"><div class="gu-row-name">${met ? tc(who.name) : '?'} ${status}</div><div class="gu-row-likes">${t(who.likes)}</div>
          <div class="gu-row-stats">${stats}${fav ? ` · ${t('Favourite: {tea}', { tea: tc(fav.name) })}` : ''}</div></div></div>`;
    }).join('');
    return `<section class="dy-card"><div class="dy-kicker">${t('Guest book')}</div>${rows}
      <div class="gu-note">${t('A friend pays half as much again.')}</div></section>`;
  }

  function draw() {
    const s = ctx.state;
    el.innerHTML = `<div class="a-head"><div class="a-title">${t('Guests')}</div><button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
      <div class="dy-scroll">${today(s)}${guestBook(s)}</div>`;
  }

  draw();
  el.onclick = (e) => {
    const s = ctx.state, now = Date.now();
    if (e.target.closest('[data-close]')) { ctx.close(); return; }
    if (e.target.closest('[data-shop]')) { ctx.openShop('tea'); return; }
    const offer = e.target.closest('[data-offer]');
    if (!offer) return;
    const r = GU.serveGuest(s, offer.dataset.offer, now);
    if (r.ok) {
      answer = null;
      S.pour(1); setTimeout(() => S.coin(), 600); P.haptic('success');
      ctx.toast(t('+{n} zen', { n: zen(r.zen) }));
      ctx.save(); ctx.render(); draw();
      const who = GU.GUEST[s.guest.id];
      setTimeout(() => {
        ctx.close();
        if (r.friend) { S.arpeggio(); ctx.say(t('{name} is our friend now!', { name: tc(who.name) }), 4200); }
        else ctx.say(t('{name} liked it. Good tea, good company.', { name: tc(who.name) }), 4200);
      }, 1500);
      return;
    }
    if (r.wrong) { answer = BY_ID.tea[offer.dataset.offer]; P.haptic('light'); draw(); }
  };
  return () => { el.onclick = null; };
}
