// Today's guest and the guest book (js/core/guests.js), from a tap on the guest on the deck or the
// "Guests" row in Today. The guest says hello and what they'd like; the player offers a tea from the
// collection, as for Bun's whim: a wrong one is answered with its tastes, the right one is drunk at
// once, pays zen and leaves a gift. Below, the book: every guest, how often they came, what they
// like and drank most, their gifts, and how close they are to being a friend.
import * as GU from '../core/guests.js';
import * as DY from '../core/daily.js';
import { BY_ID } from '../core/catalog.js';
import { FRIEND_LEVELS, friendLevel, friendPoints, giftsOf, ownsPet } from '../core/game.js';
import * as PR from '../core/presents.js';
import * as K from '../core/kiln.js';
import { kilnPotSVG } from '../art/kiln.js';
import { potName } from './kiln.js';
import { TEA_PETS } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, tc, zen, lang, plural } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { COIN } from './shop.js';

/** "3 more teas to Friend", or the friendship reached: shown with a guest, so treating them leads somewhere. */
export function friendLine(s, id) {
  const left = GU.toNextLevel(s, id), lv = friendLevel(s, id);
  if (!left) return t(GU.FRIEND_NAMES[lv]);
  return t(`{n} more {teas} to ${GU.FRIEND_NAMES[lv + 1]}`, { n: left, teas: plural(left, ['tea', 'teas'], ['чай', 'чая', 'чаёв']) });
}

const CHECK = '<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M4 10.5 L8.2 14.5 L16 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LOCK_S = '<svg viewBox="0 0 12 14" width="10" height="12" aria-hidden="true"><rect x="1.5" y="6" width="9" height="7" rx="1.6" fill="currentColor"/><path d="M3.5 6 V4.2 a2.5 2.5 0 0 1 5 0 V6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const GIFT = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3.5" y="9" width="17" height="11.5" rx="1.6" fill="#E9B53A"/><rect x="2.5" y="6.5" width="19" height="4" rx="1.2" fill="#F3C878"/><rect x="10.8" y="6.5" width="2.4" height="14" fill="#C8452E"/><path d="M12 6.5 C9 2 5 3.5 7 6.5 Z M12 6.5 C15 2 19 3.5 17 6.5 Z" fill="none" stroke="#C8452E" stroke-width="1.8" stroke-linejoin="round"/></svg>';
const HEART = '<svg viewBox="0 0 20 18" width="13" height="12" aria-hidden="true"><path d="M10 17 C2 11 0 7 3 3.5 C5.5 1 8.5 2 10 4.5 C11.5 2 14.5 1 17 3.5 C20 7 18 11 10 17Z" fill="#E86A7A"/></svg>';

/**
 * Each guest's home behind their card (Dec 8, 2026, the user's call: the guests tab "more colourful,
 * more expressive, a background colour"): the panda's bamboo grove, the frog's lotus pond, the bluebird's
 * sky over the mountains. Soft shapes in the guest's own colours, under the text; the whole sheet takes
 * the colour of the guest on the terrace, or of the one whose card is open.
 */
function guestScene(id) {
  const svg = (body) => `<svg class="gu-scene" viewBox="0 0 360 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
  if (id === 'panda') {
    const stalk = (x, w, o, lean = 0) => {
      let g = `<path d="M${x} 250 L${x + lean} -10" stroke="#8FC27A" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
      for (let y = 30; y < 240; y += 46 + (x % 7)) g += `<path d="M${x + lean * (1 - y / 250) - w / 2 - 1} ${y} h${w + 2}" stroke="#2E5A32" stroke-width="2" opacity="${o}"/>`;
      return g;
    };
    const leaf = (x, y, r, o) => `<path d="M${x} ${y} q18 -6 34 4 q-18 8 -34 -4Z" fill="#A6D68C" opacity="${o}" transform="rotate(${r} ${x} ${y})"/>`;
    return svg(`<rect width="360" height="240" fill="url(#guPandaSky)"/>
      <defs><linearGradient id="guPandaSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4E8A58"/><stop offset="1" stop-color="#2A4A30"/></linearGradient>
        <radialGradient id="guPandaGlow" cx="0.2" cy="0.45" r="0.45"><stop offset="0" stop-color="#F6B8C6" stop-opacity="0.5"/><stop offset="1" stop-color="#F6B8C6" stop-opacity="0"/></radialGradient></defs>
      ${stalk(196, 10, 0.18, -6)}${stalk(232, 14, 0.22, 4)}${stalk(282, 12, 0.3, -3)}${stalk(318, 18, 0.35, 6)}${stalk(350, 11, 0.25, -4)}${stalk(14, 9, 0.16, 3)}
      ${leaf(250, 40, -20, 0.35)}${leaf(296, 92, 20, 0.3)}${leaf(330, 30, 160, 0.3)}${leaf(220, 150, -30, 0.22)}${leaf(310, 180, 10, 0.25)}
      <rect width="360" height="240" fill="url(#guPandaGlow)"/>`);
  }
  if (id === 'frog') {
    const pad = (x, y, r, o) => `<path d="M${x} ${y} m${r} 0 a${r} ${r * 0.42} 0 1 1 -2 -${r * 0.16} L${x} ${y}Z" fill="#7FC28A" opacity="${o}"/>`;
    const ring = (x, y, r, o) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.3}" fill="none" stroke="#BFEAE0" stroke-width="1.4" opacity="${o}"/>`;
    return svg(`<defs><linearGradient id="guFrogWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3C8A84"/><stop offset="1" stop-color="#1C4A4C"/></linearGradient>
        <radialGradient id="guFrogGlow" cx="0.2" cy="0.45" r="0.45"><stop offset="0" stop-color="#D8F0A0" stop-opacity="0.45"/><stop offset="1" stop-color="#D8F0A0" stop-opacity="0"/></radialGradient></defs>
      <rect width="360" height="240" fill="url(#guFrogWater)"/>
      ${ring(260, 70, 40, 0.25)}${ring(260, 70, 62, 0.15)}${ring(320, 190, 30, 0.22)}${ring(200, 200, 22, 0.18)}
      ${pad(250, 140, 34, 0.35)}${pad(320, 96, 24, 0.3)}${pad(300, 30, 18, 0.25)}${pad(208, 60, 16, 0.2)}
      <g opacity="0.55" transform="translate(320 92)"><path d="M0 0 q-6 -14 0 -22 q6 8 0 22Z M0 0 q-14 -8 -14 -18 q10 2 14 18Z M0 0 q14 -8 14 -18 q-10 2 -14 18Z" fill="#F6B8CC"/></g>
      <rect width="360" height="240" fill="url(#guFrogGlow)"/>`);
  }
  const cloud = (x, y, k, o) => `<path d="M${x} ${y} q${4 * k} ${-14 * k} ${18 * k} ${-8 * k} q${8 * k} ${-14 * k} ${24 * k} ${-4 * k} q${16 * k} ${-4 * k} ${18 * k} ${12 * k}Z" fill="#E6F0FF" opacity="${o}"/>`;
  return svg(`<defs><linearGradient id="guBirdSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5D86C8"/><stop offset="0.7" stop-color="#3A5A96"/><stop offset="1" stop-color="#2E4676"/></linearGradient>
      <radialGradient id="guBirdGlow" cx="0.2" cy="0.45" r="0.45"><stop offset="0" stop-color="#FFE0A8" stop-opacity="0.45"/><stop offset="1" stop-color="#FFE0A8" stop-opacity="0"/></radialGradient></defs>
    <rect width="360" height="240" fill="url(#guBirdSky)"/>
    <circle cx="300" cy="46" r="20" fill="#FFE8B8" opacity="0.35"/>
    ${cloud(196, 60, 1.6, 0.25)}${cloud(270, 120, 1.2, 0.2)}${cloud(220, 180, 1, 0.16)}${cloud(300, 210, 1.4, 0.18)}
    <path d="M150 240 L210 170 L240 196 L290 140 L340 190 L360 176 V240Z" fill="#2A3F6A" opacity="0.5"/>
    <path d="M170 240 L250 200 L300 222 L360 206 V240Z" fill="#22355C" opacity="0.6"/>
    <rect width="360" height="240" fill="url(#guBirdGlow)"/>`);
}

export function guestSheet(el, ctx) {
  let answer = null;   // the last wrong tea offered
  let wrongs = 0;      // how many, so the guest's answer changes
  let open = null;     // the guest whose card is open
  let more = null;     // the guest's word after another cup
  let giving = false;  // the shelf of pots open to pick a present
  let said = null;     // what the guest said to the present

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
      // After the tea together come the infusions, one every five minutes, up to seven, each with a little zen.
      const left = GU.minutesLeft(s, now), wait = GU.nextCupIn(s, now), pours = g.pours || 1;
      const ORD = ['', '', 'Second infusion', 'Third infusion', 'Fourth infusion', 'Fifth infusion', 'Sixth infusion', 'Seventh infusion'];
      const ring = (p) => `<svg class="gu-ring" viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="9.5" fill="none" stroke="rgba(243,230,207,.2)" stroke-width="2.5"/><circle cx="12" cy="12" r="9.5" fill="none" stroke="#F3C878" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="${(59.7 * p).toFixed(1)} 60" transform="rotate(-90 12 12)"/></svg>`;
      const jar = A.jarSVG(BY_ID.tea[g.served], { size: 22 });
      const pourBtn = GU.leafSpent(s, now)
        ? `<div class="gu-spent">${t('The leaf has given all it had.')}</div>`
        : wait
          ? `<button class="btn-wide gu-more wait" data-more>${ring(GU.pourProgress(s, now))}<span>${t(ORD[pours + 1])} · ${t('in {n} min', { n: wait })}</span></button>`
          : `<button class="btn-wide jade gu-more" data-more>${jar}<span>${t(ORD[pours + 1])} · +${zen(GU.pourZen(s, now))}</span></button>`;
      body = `<div class="dy-done">${CHECK}<span>${more || t(GU.lineOf(who.thanks, GU.entry(s, g.id).served))}</span></div>
        <div class="gu-gift">${t('Left you a gift: {gift}.', { gift: t(who.gift) })}${left ? ` ${t('Stays another {n} min.', { n: left })}` : ''}</div>
        <div class="gu-pours"><span>${t('Infusion {a} of {b}', { a: pours, b: GU.MAX_POURS })}</span>${pourBtn}</div>`;
    } else {
      const mine = s.teas.map((id) => BY_ID.tea[id]).filter(Boolean);
      // A wrong tea: the guest answers in their own voice, with what the tea tastes of under it.
      const reply = answer ? `<div class="dy-reply"><span class="dy-reply-say">${t(GU.wrongLine(who.id, answer, wrongs))}</span><span class="dy-reply-tags">${tc(answer.name)}: ${answer.tags.map((x) => tc(x).toLowerCase()).join(', ')}.</span></div>` : '';
      const shop = !GU.canAnswer(s) && GU.shopTeaFor(s);
      body = `${reply}<div class="dy-label">${t('Offer a tea from your collection')}</div>
        <div class="dy-teas">${mine.map((tea) => `<button class="dy-tea" data-offer="${tea.id}" aria-label="${tc(tea.name)}"><span class="dy-jar">${A.jarSVG(tea, { size: 36 })}</span><span>${tc(tea.name)}</span></button>`).join('')}</div>
        ${shop ? `<div class="dy-cat">${t('None of yours fits. The cat has {tea}.', { tea: tc(shop.name) })} <button class="dy-shop" data-shop>${t('To the shop')} ›</button></div>` : ''}`;
    }
    return `<section class="dy-card gu-today gu-tint" data-g="${g.id}">${guestScene(g.id)}
      <div class="gu-head"><div class="gu-art">${A.guestSVG(g.id, 84)}</div>
        <div><div class="dy-kicker">${t('Guest on the terrace')}${level ? ` · ${HEART} ${t(GU.FRIEND_NAMES[level])}` : ''}</div><div class="gu-name">${tc(who.name)}</div>
          <div class="gu-hello">${t(GU.lineOf(who.hello, GU.entry(s, g.id).visits))}</div>
          ${GU.toNextLevel(s, g.id) ? `<div class="gu-to-friend">${HEART} ${friendLine(s, g.id)}</div>` : ''}
          ${g.served ? '' : `<div class="dy-say">${t(who.wish[g.wish])}</div><div class="dy-prize"><span class="gu-together">${t('Tea together')}</span>${COIN}<span>+${zen(GU.guestZen(s, g.id, Date.now()))}</span></div>`}</div></div>
      ${body}${present(s, g)}</section>`;
  }

  /**
   * A present from Bun's kiln (js/core/presents.js): once a visit, a teapot or bowl from the shelf. The guest's
   * taste in pottery is the hint; after it, the pot given and what the guest said.
   */
  function present(s, g) {
    const T = PR.TASTES[g.id];
    if (g.present) {
      const pot = PR.homeOf(s, g.id).find((p) => p.id === g.present);
      return `<div class="gu-present given">${pot ? `<span class="gu-present-pot">${kilnPotSVG(pot, 44)}</span>` : ''}<span>${said || t('Bun gave a present: {name}.', { name: pot ? potName(pot) : '' })}</span></div>`;
    }
    const pots = K.kilnOf(s).pots;
    const head = `<div class="dy-label">${t('A present from the kiln')}</div><div class="gu-present-taste">${t(T.taste)}</div>`;
    if (!pots.length) return `<div class="gu-present">${head}<div class="dy-cat">${t('Make a teapot or a bowl in the kiln to give it.')} <button class="dy-shop" data-kiln>${t('To the kiln')} ›</button></div></div>`;
    if (!giving) return `<div class="gu-present">${head}<button class="btn-wide gu-give" data-giving>${GIFT}<span>${t('Give a present')}</span></button></div>`;
    return `<div class="gu-present">${head}<div class="gu-pots">${pots.slice().reverse().map((p) => `<button class="gu-pot" data-give="${p.id}" aria-label="${potName(p)}"><span>${kilnPotSVG(p, 64)}</span><span class="gu-pot-name">${potName(p)}</span></button>`).join('')}</div>
      <div class="gu-present-note">${t('The pot goes to the guest’s home. A present they like brings more friendship.')}</div></div>`;
  }

  /** The presents a guest keeps at home, on their own card. */
  function home(s, id) {
    const pots = PR.homeOf(s, id);
    if (!pots.length) return '';
    return `<div class="dy-kicker gu-gifts-head">${t('Presents from Bun')}</div>
      <div class="gu-home">${pots.map((p) => `<div class="gu-home-pot"><span class="gu-home-art">${kilnPotSVG(p, 64)}</span><span>${potName(p)}</span></div>`).join('')}</div>`;
  }

  /** What a guest's friendship gives, as picture tiles: the cushion, the plant, the clay figure and the
   *  thing made from ten gifts. Not yet earned: dimmed, with a lock and how far along it is. */
  function rewards(s, id) {
    const R = GU.REWARDS[id], lvl = friendLevel(s, id), served = friendPoints(s, id);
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
      return met ? `<button class="gu-row" data-g="${who.id}" data-who="${who.id}">${inner}<span class="gu-row-go">›</span></button>` : `<div class="gu-row unmet">${inner}</div>`;
    }).join('');
    return `<section class="dy-card"><div class="dy-kicker">${t('Guest book')}</div>${rows}</section>`;
  }

  /** A guest's own card: who they are, how you get on, and what their friendship gives. */
  function card(s, id) {
    const who = GU.GUEST[id], e = GU.book(s)[id] || {};
    const level = friendLevel(s, id), left = GU.toNextLevel(s, id), fav = GU.favourite(s, id);
    const stat = (label, value) => `<div class="gu-stat"><b>${value}</b><span>${label}</span></div>`;
    return `<section class="dy-card gu-card gu-tint" data-g="${id}">${guestScene(id)}
      <div class="gu-card-art">${A.guestSVG(id, 128)}</div>
      <div class="gu-name">${tc(who.name)}</div>
      ${level ? `<div class="gu-friend">${HEART} ${t(GU.FRIEND_NAMES[level])}</div>` : ''}
      <div class="gu-about">${t(who.about)}</div>
      <div class="gu-row-likes">${t(who.likes)} ${t(PR.TASTES[id].taste)}</div>
      <div class="gu-stats">${stat(t('visits'), e.visits || 0)}${stat(t('teas together'), e.served || 0)}${stat(t(who.gift), e.gifts || 0)}</div>
      ${fav ? `<div class="gu-row-stats">${t('Favourite: {tea}', { tea: tc(fav.name) })}</div>` : ''}
      ${left ? `<div class="gu-to-friend">${t('“{level}” after {n} more teas', { level: t(GU.FRIEND_NAMES[level + 1]), n: left })}</div>` : ''}
      ${home(s, id)}
      <div class="dy-kicker gu-gifts-head">${t('Gifts of friendship')}</div>
      ${rewards(s, id)}
      <div class="gu-note">${t('The closer the friend, the more zen tea together brings. Friends bring gifts, and ten gifts make something for Bun.')} ${t('Presents from the kiln bring friendship too.')}</div></section>`;
  }

  function draw() {
    const s = ctx.state;
    el.dataset.guest = open || GU.present(s, Date.now())?.id || '';   // the sheet takes that guest's colour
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
    if (e.target.closest('[data-kiln]')) { ctx.openSheet('kiln'); return; }
    if (e.target.closest('[data-giving]')) { giving = true; P.haptic('light'); draw(); return; }
    const give = e.target.closest('[data-give]');
    if (give) {
      const g = GU.present(s, now), name = g && tc(GU.GUEST[g.id].name);
      const r = PR.give(s, g, give.dataset.give);
      if (!r.ok) { draw(); return; }
      giving = false; said = t(r.line);
      S.chime(); P.haptic(r.score === 2 ? 'success' : 'medium');
      ctx.toast(r.score === 2 ? t('{name} loves it! Friendship +{n}', { name, n: r.warmth }) : t('Friendship +{n}', { n: r.warmth }), 3600, { top: true });
      ctx.save(); ctx.render(); draw();
      setTimeout(() => {
        ctx.guestSay(said, 3800);
        if (r.level) {
          const R = GU.REWARDS[g.id];
          const gave = r.level === 1 ? tc(BY_ID.cushion[R.cushion].name) : r.level === 2 ? tc(BY_ID.plant[R.plant].name) : tc(TEA_PETS.find((p) => p.id === R.pet).name);
          S.arpeggio(); P.haptic('success');
          setTimeout(() => ctx.say(t('{name} is our “{level}” now!', { name, level: t(GU.FRIEND_NAMES[r.level]) }), 4200), 1200);
          setTimeout(() => ctx.toast(t('{name} gave Bun: {thing}', { name, thing: gave }), 4200, { top: true }), 3800);
        }
      }, 900);
      return;
    }
    if (e.target.closest('[data-more]')) {
      const z = GU.pourZen(s, now), n = GU.pourMore(s, now);
      if (!n) { draw(); return; }
      setTimeout(() => S.coin(), 500); ctx.toast(t('+{n} zen', { n: zen(z) }));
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
