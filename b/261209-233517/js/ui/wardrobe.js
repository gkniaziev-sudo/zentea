// The wardrobe: Bun large at the top, tabs Robes, Head, Face, Hands. Tapping an item tries it on at
// once; buying is a separate button after ("Buy X for N zen"). Owned items say "Wear it". Robes are
// grouped Common / Rare / Legendary; accessory tabs start with a None card. Same goal rule as the
// shop. Earned items (Old master, Zenith) show days of tea instead of a price. Closing drops
// anything only tried on.
import * as G from '../core/game.js';
import { ROBES, ACCESSORIES, BY_ID } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, tc, zen } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { cap, LOCK, COIN } from './shop.js';
import { sceneParts, sceneImage } from './places.js';
import * as DY from '../core/daily.js';
import * as GU from '../core/guests.js';

// The backdrop is the player's own place, closer, as iOS WardrobeScene: the place's still layers as
// one image, then their rug, cushion and plant, and Bun on the cushion in what's being tried.
const CROP = '40 444 310 228';
const backs = new Map();
async function backdrop(place, night, look) {
  const key = `${place}/${night}/${place === 'teaHouse' ? JSON.stringify(look) : ''}`;
  if (!backs.has(key)) backs.set(key, sceneParts(place, { night, look }).then((parts) => sceneImage(parts, CROP)));
  return backs.get(key);
}

const TABS = ['robe', 'head', 'face', 'hand'];
const TAB_NAMES = { robe: 'Robes', head: 'Head', face: 'Face', hand: 'Hands' };

export function wardrobeSheet(el, ctx) {
  const st = () => ctx.state;
  let tab = 'robe';
  const trying = { ...st().outfit };
  const scroll = {};

  const kindOf = (slot) => (slot === 'robe' ? 'robe' : 'accessory');
  const items = (slot) => (slot === 'robe' ? ROBES : ACCESSORIES.filter((a) => a.slot === slot));
  const owned = (slot, id) => id == null || G.owns(st(), kindOf(slot), id);

  function cardArt(slot, it) {
    if (slot !== 'robe') return it ? A.itemSVG(it.id, 54) : '<span class="none-mark"></span>';
    const legend = it.tier === 'legendary';
    if (it.p === 'code') return `<svg viewBox="0 0 60 60" width="54" height="54"><circle cx="30" cy="30" r="24" fill="${it.c}" stroke="${it.t}" stroke-width="5"/><g font-family="Menlo, monospace" font-size="9" text-anchor="middle"><text x="22" y="24" fill="#3BE07A" opacity="0.5">ｱ</text><text x="22" y="34" fill="#3BE07A" opacity="0.8">1</text><text x="30" y="30" fill="#3BE07A" opacity="0.6">ﾊ</text><text x="30" y="40" fill="#C8FFD8">0</text><text x="38" y="27" fill="#3BE07A" opacity="0.7">ｷ</text><text x="38" y="37" fill="#3BE07A">7</text></g><g fill="#0F1110" stroke="#2C302D" stroke-width="0.8"><ellipse cx="23.5" cy="46" rx="5" ry="2.8"/><ellipse cx="36.5" cy="46" rx="5" ry="2.8"/></g><path d="M28.5 45.6 q1.5 -0.8 3 0" fill="none" stroke="#2C302D" stroke-width="0.9"/></svg>`;
    return `<svg viewBox="0 0 60 60" width="54" height="54"><circle cx="30" cy="30" r="24" fill="${it.c}" stroke="${it.t}" stroke-width="5"/>${legend || it.c1 ? `<text x="30" y="38" font-size="20" text-anchor="middle" fill="${it.t}" font-family="${A.BRUSH}">${it.c1 || ''}</text>` : ''}</svg>`;
  }

  function cardState(slot, it) {
    const s = st();
    const id = it ? it.id : null;
    const worn = s.outfit[slot] === id;
    if (worn) return `<span class="w-state on">${t('Wearing')}</span>`;
    if (owned(slot, id)) return `<span class="w-state">${t('Owned')}</span>`;
    if (it.earnedDays) return `<span class="w-state">${t('{a} / {b} days', { a: s.days.length, b: it.earnedDays })}</span>`;
    if (it.earnedGifts) return `<span class="w-state">${G.giftsOf(s, it.earnedGifts[0])} / ${it.earnedGifts[1]}</span>`;
    const lock = G.opensOnDay(s, it);
    if (lock) return `<span class="w-state">${LOCK}${t('{a} / {b} days', { a: s.days.length, b: lock })}</span>`;
    return `<span class="w-state price">${G.priceOf(it) > s.zen ? LOCK : ''}${zen(G.priceOf(it))}</span>`;
  }

  function grid(slot) {
    const s = st();
    const list = items(slot);
    const blur = G.blurred(s, kindOf(slot), list);
    const cardFor = (it) => {
      const id = it ? it.id : 'none';
      const isTrying = (trying[slot] ?? null) === (it ? it.id : null);
      const dim = it && !owned(slot, it.id) && !G.isEarned(it) && !blur.has(it.id) && (G.priceOf(it) > s.zen || !!G.opensOnDay(s, it));
      return `<button class="w-card${isTrying ? ' trying' : ''}${blur.has(id) ? ' blur' : ''}${dim ? ' dim' : ''}${it && it.rarest ? ' rarest' : ''}" data-try="${id}">
        <span class="w-art">${cardArt(slot, it)}</span><span class="w-name">${it ? (slot === 'robe' ? it.name : tc(it.name)) : t('None')}</span>${cardState(slot, it)}</button>`;
    };
    if (slot !== 'robe') return `<div class="w-grid">${cardFor(null)}${list.map(cardFor).join('')}</div>`;
    return ['common', 'rare', 'legendary'].map((tier) => `<div class="group">${t(cap(tier))}</div><div class="w-grid">${list.filter((r) => r.tier === tier).map(cardFor).join('')}</div>`).join('');
  }

  function action() {
    const s = st();
    const id = trying[tab] ?? null;
    const it = id && (tab === 'robe' ? BY_ID.robe[id] : BY_ID.accessory[id]);
    if (s.outfit[tab] === id) return `<span class="btn-wide static">${t('Wearing now')}</span>`;
    if (owned(tab, id)) return `<button class="btn-wide jade" data-wear>${t('Wear it')}</button>`;
    if (it.earnedDays) return `<span class="btn-wide static">${t('Brew tea on {n} days · {a} / {n}', { n: it.earnedDays, a: s.days.length })}</span>`;
    if (it.earnedGifts) return `<span class="btn-wide static">${t('{gift}: {a} / {n}', { gift: t(GU.GUEST[it.earnedGifts[0]].gift), a: G.giftsOf(s, it.earnedGifts[0]), n: it.earnedGifts[1] })}</span>`;
    const name = tab === 'robe' ? it.name : tc(it.name);
    const lock = G.opensOnDay(s, it);
    if (lock) return `<span class="btn-wide static">${LOCK} ${t('Legendary: after {n} days of tea · {a} / {n}', { n: lock, a: s.days.length })}</span>`;
    if (G.priceOf(it) > s.zen) return `<span class="btn-wide static">${LOCK} ${t('Not enough zen yet')} · ${zen(G.priceOf(it))}</span>`;
    return `<button class="btn-wide gold" data-buy>${t('Buy {name} for {n} zen', { name, n: zen(G.priceOf(it)) })}</button>`;
  }

  function hint() {
    const id = trying[tab] ?? null;
    const it = id && (tab === 'robe' ? BY_ID.robe[id] : BY_ID.accessory[id]);
    if (it && it.earnedDays && !owned(tab, id)) return t('Not for sale. Brew the tea of the day: {a} of {n} days.', { n: it.earnedDays, a: st().days.length });
    if (it && it.earnedGifts && !owned(tab, id)) return t('Not for sale. Made from {n} gifts from {name}. Treat them to tea.', { n: it.earnedGifts[1], name: tc(GU.GUEST[it.earnedGifts[0]].name) });
    return '';
  }

  const night = ctx.isNight ? ctx.isNight() : false;
  function bun() {
    const s = st(), d = s.deco;
    const robe = BY_ID.robe[trying.robe] || BY_ID.robe.saffron;
    const cush = `<g transform="${A.cushionOnDeck(d.cushion)}">${A.cushionShapes(d.cushion)}</g>`;
    const rug = A.rugShapes(d.rug);
    const dim = (art, f) => (night ? `<g filter="url(#${f})">${art}</g>` : art);
    return `<defs>${A.RUG_NIGHT}${A.CUSHION_NIGHT}<clipPath id="wLip"><path d="${A.seatLip(d.cushion)}"/></clipPath></defs>`
      + (rug ? dim(rug, 'rugNight') : '') + dim(cush, 'cushNight')
      + A.place(A.plantSVG(d.plant, d.pot, { night }), 262, 506, 128, 148)
      + A.place(A.bunSVG(robe, trying, { blink: true, size: 160 }), 120, 514 - A.seatLift(d.cushion), 150, 140)
      + `<g clip-path="url(#wLip)">${dim(cush, 'cushNight')}</g>`;
  }

  function draw(full = true) {
    const s = st();
    if (full) {
      el.innerHTML = `
        <div class="w-top">
          <img class="w-back" id="wBack" alt="">
          <svg class="w-front" id="wBun" viewBox="${CROP}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${bun()}</svg>
          <div class="w-zen">${COIN}<span class="zen-n">${zen(s.zen)}</span></div>
          <button class="sh-close" data-close aria-label="${t('Close')}">×</button>
        </div>
        <div class="tabs" role="tablist">${TABS.map((k) => `<button role="tab" data-tab="${k}" aria-selected="${k === tab}">${t(TAB_NAMES[k])}</button>`).join('')}</div>
        <div class="sh-body" id="wBody">${grid(tab)}</div>
        <div class="w-action"><div class="w-hint" id="wHint">${hint()}</div><div id="wAct">${action()}</div></div>`;
      const img = el.querySelector('#wBack');
      backdrop(st().place, night, st().deco).then((url) => { img.src = url; }).catch(() => {});
      const body = el.querySelector('#wBody');
      body.scrollTop = scroll[tab] || 0;
      body.addEventListener('scroll', () => { scroll[tab] = body.scrollTop; });
    } else {
      el.querySelector('#wBun').innerHTML = bun();
      const body = el.querySelector('#wBody');
      const top = body.scrollTop;
      body.innerHTML = grid(tab);
      body.scrollTop = top;
      el.querySelector('#wAct').innerHTML = action();
      el.querySelector('#wHint').textContent = hint();
      el.querySelector('.w-zen .zen-n').textContent = zen(s.zen);
    }
  }

  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.close != null) { ctx.close(); return; }
    if (b.dataset.tab) { tab = b.dataset.tab; draw(); return; }
    if (b.dataset.try) {
      trying[tab] = b.dataset.try === 'none' ? null : b.dataset.try;
      if (trying[tab] && !owned(tab, trying[tab])) { DY.count(st(), 'tryons'); ctx.save(); }
      P.haptic('light');
      draw(false);
      return;
    }
    if (b.dataset.wear != null) {
      G.wear(st(), tab === 'robe' ? 'robe' : tab, trying[tab] ?? null);
      S.chime(); P.haptic('light'); ctx.save(); ctx.renderScene();
      draw(false);
      return;
    }
    if (b.dataset.buy != null) {
      const r = G.buy(st(), kindOf(tab), trying[tab], Date.now());
      if (!r.ok) { P.haptic('warning'); ctx.toast(t('Not enough zen yet')); return; }
      S.coin(); P.haptic('success'); ctx.save(); ctx.renderScene(); ctx.renderHUD();
      draw(false);
    }
  };

  draw();
  return () => { el.onclick = null; ctx.renderScene(); };
}
