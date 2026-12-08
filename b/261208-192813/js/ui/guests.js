// Today's guest and the guest book (js/core/guests.js), from a tap on the guest on the deck or the
// "Guests" row in Today. The guest says hello and what they'd like; the player offers a tea from the
// collection, as for Bun's whim: a wrong one is answered with its tastes, the right one is drunk at
// once, pays zen and leaves a gift. Below, the book: every guest, how often they came, what they
// like and drank most, their gifts, and how close they are to being a friend.
import * as GU from '../core/guests.js';
import * as DY from '../core/daily.js';
import { BY_ID } from '../core/catalog.js';
import { FRIEND_LEVELS, friendLevel, giftsOf, ownsPet } from '../core/game.js';
import { TEA_PETS } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, tc, zen, lang } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { COIN } from './shop.js';

const CHECK = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10.5 L8.2 14.5 L16 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LOCK_S = '<svg viewBox="0 0 12 14" width="10" height="12" aria-hidden="true"><rect x="1.5" y="6" width="9" height="7" rx="1.6" fill="currentColor"/><path d="M3.5 6 V4.2 a2.5 2.5 0 0 1 5 0 V6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const HEART = '<svg viewBox="0 0 20 18" width="13" height="12" aria-hidden="true"><path d="M10 17 C2 11 0 7 3 3.5 C5.5 1 8.5 2 10 4.5 C11.5 2 14.5 1 17 3.5 C20 7 18 11 10 17Z" fill="#E86A7A"/></svg>';

export function guestSheet(el, ctx) {
  let answer = null;   // the last wrong tea offered
  let wrongs = 0;      // how many, so the guest's answer changes
  let open = null;     // the guest whose card is open
  let more = null;     // the guest's word after another cup

  function today(s) {
    const now = Date.now(), g = GU.present(s, now);
    if (!g) {
      const at = GU.nextGuestAt(s, now);
      const time = at && new Date(at).toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
      const msg = at ? t('The next guest comes after {time}.', { time })
        : GU.visitsToday(s, now) >= GU.VISITS ? t('Three guests today. More come tomorrow.') : t('No guests yet.');
      return `<section class="dy-card"><div class="gu-none">${msg}</div></section>`;
    }
    const who = GU.GUEST[g.id], w = DY.WHIM[g.wish];
    const level = friendLevel(s, g.id);
    let body;
    if (g.served) {
      // After the tea together more cups can be poured while the guest stays: no zen, only the company.
      const left = GU.minutesLeft(s, now);
      body = `<div class="dy-done">${CHECK}<span>${more || t(GU.lineOf(who.thanks, GU.entry(s, g.id).served))}</span></div>
        <div class="gu-gift">${t('Left you a gift: {gift}.', { gift: t(who.gift) })}${left ? ` ${t('Stays another {n} min.', { n: left })}` : ''}</div>
        <div class="gu-pours"><span>${t('Cups poured: {n}', { n: g.pours || 1 })}</span>
          <button class="btn-wide jade gu-more" data-more>${A.jarSVG(BY_ID.tea[g.served], { size: 22 })}<span>${t('Pour another cup')}</span></button></div>`;
    } else {
      const mine = s.teas.map((id) => BY_ID.tea[id]).filter(Boolean);
      // A wrong tea: the guest answers in their own voice, with what the tea tastes of under it.
      const reply = answer ? `<div class="dy-reply"><span class="dy-reply-say">${t(GU.lineOf(who.wrong, wrongs))}</span><span class="dy-reply-tags">${tc(answer.name)}: ${answer.tags.map((x) => tc(x).toLowerCase()).join(', ')}.</span></div>` : '';
      const shop = !GU.canAnswer(s) && GU.shopTeaFor(s);
      body = `${reply}<div class="dy-label">${t('Offer a tea from your collection')}</div>
        <div class="dy-teas">${mine.map((tea) => `<button class="dy-tea" data-offer="${tea.id}" aria-label="${tc(tea.name)}"><span class="dy-jar">${A.jarSVG(tea, { size: 36 })}</span><span>${tc(tea.name)}</span></button>`).join('')}</div>
        ${shop ? `<div class="dy-cat">${t('None of yours fits. The cat has {tea}.', { tea: tc(shop.name) })} <button class="dy-shop" data-shop>${t('To the shop')} ›</button></div>` : ''}`;
    }
    return `<section class="dy-card gu-today">
      <div class="gu-head"><div class="gu-art">${A.guestSVG(g.id, 84)}</div>
        <div><div class="dy-kicker">${t('Guest on the terrace')}${level ? ` · ${HEART} ${t(GU.FRIEND_NAMES[level])}` : ''}</div><div class="gu-name">${tc(who.name)}</div>
          <div class="gu-hello">${t(GU.lineOf(who.hello, GU.entry(s, g.id).visits))}</div>
          ${g.served ? '' : `<div class="dy-say">${t(who.wish[g.wish])}</div><div class="dy-prize"><span class="gu-together">${t('Tea together')}</span>${COIN}<span>+${zen(GU.guestZen(s, g.id, Date.now()))}</span></div>`}</div></div>
      ${body}</section>`;
  }

  /** What a guest's friendship gives, as picture tiles: the cushion, the plant, the clay figure and the
   *  thing made from ten gifts. Not yet earned: dimmed, with a lock and how far along it is. */
  function rewards(s, id) {
    const R = GU.REWARDS[id], lvl = friendLevel(s, id), served = GU.book(s)[id]?.served || 0;
    const teas = (lv) => `${Math.min(served, FRIEND_LEVELS[lv - 1])} / ${FRIEND_LEVELS[lv - 1]}`;
    const cushion = BY_ID.cushion[R.cushion], plant = BY_ID.plant[R.plant], wear = BY_ID.accessory[R.wear];
    const pet = TEA_PETS.find((p) => p.id === R.pet), gifts = giftsOf(s, id);
    const tile = (got, art, name, how, need) => `<div class="gu-tile${got ? ' got' : ''}">
        <div class="gu-tile-art">${art}</div>${got ? `<span class="gu-tile-badge">${CHECK}</span>` : `<span class="gu-tile-badge lock">${LOCK_S}</span>`}
        <div class="gu-tile-name">${name}</div><div class="gu-tile-how">${got ? how : need}</div></div>`;
    const lvName = (lv) => t(GU.FRIEND_NAMES[lv]);
    return `<div class="gu-tiles">
      ${tile(lvl >= 1, A.decorIconSVG({ ...cushion, kind: 'cushion' }, 120), tc(cushion.name), lvName(1), `${lvName(1)} · ${teas(1)}`)}
      ${tile(lvl >= 2, A.decorIconSVG({ ...plant, kind: 'plant' }, 64), tc(plant.name), lvName(2), `${lvName(2)} · ${teas(2)}`)}
      ${tile(ownsPet(s, R.pet), A.petSVG(R.pet, 0.3, 60), tc(pet.name), lvName(3), `${lvName(3)} · ${teas(3)}`)}
      ${tile(s.accessories.includes(R.wear), A.itemSVG(R.wear, 60), tc(wear.name), t('From gifts'), `${t(GU.GUEST[id].gift)} · ${Math.min(gifts, wear.earnedGifts[1])} / ${wear.earnedGifts[1]}`)}</div>`;
  }

  // The book lists only who and how many teas together; a tap opens the guest's own card.
  function guestBook(s) {
    const rows = GU.GUESTS.map((who) => {
      const e = GU.book(s)[who.id];
      const met = !!(e && e.visits);
      const level = friendLevel(s, who.id);
      const status = level ? `<span class="gu-friend">${HEART} ${t(GU.FRIEND_NAMES[level])}</span>` : '';
      const stats = met ? t('Teas together: {n}', { n: e.served }) : t('Not met yet');
      const inner = `<div class="gu-row-art">${A.guestSVG(who.id, 48)}</div>
        <div class="gu-row-text"><div class="gu-row-name">${met ? tc(who.name) : '?'} ${status}</div><div class="gu-row-stats">${stats}</div></div>`;
      return met ? `<button class="gu-row" data-who="${who.id}">${inner}<span class="gu-row-go">›</span></button>` : `<div class="gu-row unmet">${inner}</div>`;
    }).join('');
    return `<section class="dy-card"><div class="dy-kicker">${t('Guest book')}</div>${rows}</section>`;
  }

  /** A guest's own card: who they are, how you get on, and what their friendship gives. */
  function card(s, id) {
    const who = GU.GUEST[id], e = GU.book(s)[id] || {};
    const level = friendLevel(s, id), left = GU.toNextLevel(s, id), fav = GU.favourite(s, id);
    const stat = (label, value) => `<div class="gu-stat"><b>${value}</b><span>${label}</span></div>`;
    return `<section class="dy-card gu-card">
      <div class="gu-card-art">${A.guestSVG(id, 128)}</div>
      <div class="gu-name">${tc(who.name)}</div>
      ${level ? `<div class="gu-friend">${HEART} ${t(GU.FRIEND_NAMES[level])}</div>` : ''}
      <div class="gu-about">${t(who.about)}</div>
      <div class="gu-row-likes">${t(who.likes)}</div>
      <div class="gu-stats">${stat(t('visits'), e.visits || 0)}${stat(t('teas together'), e.served || 0)}${stat(t(who.gift), e.gifts || 0)}</div>
      ${fav ? `<div class="gu-row-stats">${t('Favourite: {tea}', { tea: tc(fav.name) })}</div>` : ''}
      ${left ? `<div class="gu-to-friend">${t('“{level}” after {n} more teas', { level: t(GU.FRIEND_NAMES[level + 1]), n: left })}</div>` : ''}
      <div class="dy-kicker gu-gifts-head">${t('Gifts of friendship')}</div>
      ${rewards(s, id)}
      <div class="gu-note">${t('The closer the friend, the more zen tea together brings. Friends bring gifts, and ten gifts make something for Bun.')}</div></section>`;
  }

  function draw() {
    const s = ctx.state;
    el.innerHTML = open
      ? `<div class="a-head"><button class="gu-back" data-back>‹ ${t('Guests')}</button><button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
      <div class="dy-scroll">${card(s, open)}</div>`
      : `<div class="a-head"><div class="a-title">${t('Guests')}</div><button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
      <div class="dy-scroll">${today(s)}${guestBook(s)}</div>`;
  }

  draw();
  el.onclick = (e) => {
    const s = ctx.state, now = Date.now();
    if (e.target.closest('[data-close]')) { ctx.close(); return; }
    if (e.target.closest('[data-shop]')) { ctx.openShop('tea'); return; }
    const who = e.target.closest('[data-who]');
    if (who) { open = who.dataset.who; P.haptic('light'); draw(); el.querySelector('.dy-scroll').scrollTop = 0; return; }
    if (e.target.closest('[data-back]')) { open = null; draw(); return; }
    if (e.target.closest('[data-more]')) {
      const n = GU.pourMore(s, now);
      if (!n) { draw(); return; }
      const who = GU.GUEST[s.guest.id];
      more = t(GU.lineOf(who.more, n - 2));   // the second cup speaks first
      S.pour(0.9); P.haptic('light');
      ctx.save(); ctx.render(); draw();
      return;
    }
    const offer = e.target.closest('[data-offer]');
    if (!offer) return;
    const r = GU.serveGuest(s, offer.dataset.offer, now);
    if (r.ok) {
      answer = null;
      S.pour(1); setTimeout(() => S.coin(), 600); P.haptic('success');
      ctx.toast(t('+{n} zen', { n: zen(r.zen) }));
      ctx.save(); ctx.render(); draw();
      const who = GU.GUEST[s.guest.id], name = tc(who.name);
      // The sheet stays open, so more cups can follow; the thanks also shows on the deck behind it.
      setTimeout(() => {
        ctx.guestSay(t(GU.lineOf(who.thanks, GU.entry(s, s.guest.id).served)), 3800);
        const R = GU.REWARDS[s.guest.id];
        const gave = r.level === 1 ? tc(BY_ID.cushion[R.cushion].name) : r.level === 2 ? tc(BY_ID.plant[R.plant].name) : r.level === 3 ? tc(TEA_PETS.find((p) => p.id === R.pet).name) : '';
        if (r.level) {
          S.arpeggio(); P.haptic('success');
          setTimeout(() => ctx.say(t('{name} is our “{level}” now!', { name, level: t(GU.FRIEND_NAMES[r.level]) }), 4200), 1200);
          ctx.toast(t('{name} gave Bun: {thing}', { name, thing: gave }), 4200, { top: true });
        }
        for (const id of r.made || []) setTimeout(() => ctx.toast(t('Ten gifts made: {thing}. In the wardrobe.', { thing: tc(BY_ID.accessory[id].name) }), 4200, { top: true }), r.level ? 4600 : 400);
      }, 1500);
      return;
    }
    if (r.wrong) { answer = BY_ID.tea[offer.dataset.offer]; wrongs += 1; P.haptic('light'); draw(); }
  };
  return () => { el.onclick = null; };
}
