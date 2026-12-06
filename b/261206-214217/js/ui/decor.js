// Decor, as in iOS (Decor/DecorViews.swift, Decor/PlantCard.swift): the shop's Decor tab with its
// cards, trying things on the real terrace with a short bar at the bottom, and the plant's card.
// Everything can be tried; the three cheapest out of reach show with a lock, the rest blurred.
// Tapping a card closes the shop and tries it on: the rest of its section in a strip, a back button
// to the shop, and "Buy X for N zen" (owned: Use, then In use; or Not enough zen yet). Leaving
// without buying drops the try-on. Decor is only looks, bought at once with no parcel.
import * as G from '../core/game.js';
import { DECOR, DECOR_KINDS, DECOR_NAMES, DECOR_NOTES, BY_ID } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, tc, zen } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { LOCK, COIN, cap } from './shop.js';

let trying = null;   // { plant, pot, kind, id } while something is tried on the terrace
let bar = null;

/** What stands on the deck right now: what's tried on, or what the player has. */
export function deck(s) { return trying ? { plant: trying.plant, pot: trying.pot } : { plant: s.plant, pot: s.pot }; }
export const isTrying = () => !!trying;

const label = (s, it) => {
  if (s[it.kind] === it.id) return t('In use');
  if (G.owns(s, it.kind, it.id)) return t('Use');
  return t('{n} zen', { n: zen(G.priceOf(it)) });
};

/** One card: the art as on the board, name, tier, and where it stands. */
export function decorCard(s, it, { small = false, selected = false } = {}) {
  const look = selected ? 'normal' : G.decorLook(s, it.kind, it.id);
  const inUse = s[it.kind] === it.id;
  const art = A.decorIconSVG(it, small ? (it.kind === 'plant' ? 30 : 40) : (it.kind === 'plant' ? 64 : 76));
  return `<button class="dc-card ${it.tier}${small ? ' small' : ''}${selected ? ' selected' : ''}${look !== 'normal' ? ` ${look}` : ''}" data-try="${it.kind}:${it.id}" aria-label="${tc(it.name)}, ${t(cap(it.tier)).toLowerCase()}, ${label(s, it)}">
    <span class="dc-art">${art}</span>
    <span class="dc-name">${tc(it.name)}</span>
    ${small ? '' : `<span class="dc-tier">${t(cap(it.tier))}</span>`}
    <span class="dc-state${inUse ? ' in-use' : ''}">${look === 'locked' ? LOCK : ''}${label(s, it)}</span>
  </button>`;
}

/** The shop's Decor tab: Plants, then Pots, three cards to a row. */
export function decorList(s) {
  return DECOR_KINDS.map((kind) => `<div class="dc-head"><span>${t(DECOR_NAMES[kind])}</span><small>${t(DECOR_NOTES[kind])}</small></div>
    <div class="dc-grid">${DECOR[kind].map((it) => decorCard(s, it)).join('')}</div>`).join('');
}

// ---------------------------------------------------------------- trying it on the terrace

/** Closes whatever is open and shows the item on the terrace, everything else as it is. */
export function tryOn(ctx, kind, id) {
  const s = ctx.state;
  trying = { ...deck(s), kind, id, [kind]: id };
  ctx.close();
  ctx.app.classList.add('trying');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'tryon';
    ctx.app.append(bar);
    bar.addEventListener('click', (e) => onBar(ctx, e));
  }
  drawBar(ctx, true);
  ctx.renderScene();
}

function drawBar(ctx, scrollToPick = false) {
  const s = ctx.state;
  const it = BY_ID[trying.kind][trying.id];
  let action;
  if (G.owns(s, it.kind, it.id)) {
    action = s[it.kind] === it.id ? `<span class="tryon-label">${t('In use')}</span>`
      : `<button class="tryon-use" data-use>${t('Use')}</button>`;
  } else if (G.priceOf(it) <= s.zen) {
    action = `<button class="tryon-buy" data-buy>${t('Buy {name} for {n} zen', { name: tc(it.name), n: zen(G.priceOf(it)) })}</button>`;
  } else action = `<span class="tryon-label">${t('Not enough zen yet')}</span>`;
  const strip = bar.querySelector('.tryon-strip');
  const keep = strip ? strip.scrollLeft : 0;
  bar.innerHTML = `<div class="tryon-zen">${COIN}<span>${zen(s.zen)}</span></div>
    <div class="tryon-panel">
      <div class="tryon-strip">${DECOR[trying.kind].map((x) => decorCard(s, x, { small: true, selected: x.id === trying.id })).join('')}</div>
      <div class="tryon-row"><button class="tryon-back" data-back aria-label="${t('Back to the shop')}">‹</button>${action}</div>
    </div>`;
  const next = bar.querySelector('.tryon-strip');
  if (scrollToPick) {
    const sel = next.querySelector('.selected');
    if (sel) next.scrollLeft = sel.offsetLeft - (next.clientWidth - sel.offsetWidth) / 2;
  } else next.scrollLeft = keep;
}

function onBar(ctx, e) {
  const b = e.target.closest('button');
  if (!b) return;
  const s = ctx.state;
  if (b.dataset.try) {
    const [kind, id] = b.dataset.try.split(':');
    trying = { ...trying, kind, id, [kind]: id };
    P.haptic('light');
    drawBar(ctx);
    ctx.renderScene();
  } else if (b.dataset.buy != null) {
    const r = G.buy(s, trying.kind, trying.id, Date.now());
    if (!r.ok) { P.haptic('warning'); return; }
    S.coin(); P.haptic('success');
    ctx.save(); ctx.renderHUD();
    drawBar(ctx);
  } else if (b.dataset.use != null) {
    G.useDecor(s, trying.kind, trying.id);
    P.haptic('light');
    ctx.save();
    drawBar(ctx);
  } else if (b.dataset.back != null) {
    leave(ctx);
    ctx.openShop('decor');
  }
}

/** Drops the try-on: what the player really has stands on the deck again. */
export function leave(ctx) {
  if (!trying) return;
  trying = null;
  ctx.app.classList.remove('trying');
  if (bar) { bar.remove(); bar = null; }
  ctx.renderScene();
}

/** Keeps the balance on the bar current. */
export function tickBar(s) {
  const z = bar && bar.querySelector('.tryon-zen span');
  if (z) z.textContent = zen(s.zen);
}

// ---------------------------------------------------------------- the plant's card

/** Tapping the plant on the deck: the plant in its pot, large, what each is, and ways to change them. */
export function plantSheet(el, ctx) {
  const s = ctx.state;
  const plant = BY_ID.plant[s.plant], pot = BY_ID.pot[s.pot];
  const part = (it, what) => `<div class="pc-part"><div class="pc-kind ${it.tier}">${t(what)}</div><div class="pc-name">${tc(it.name)}</div><p>${tc(it.fact)}</p></div>`;
  el.innerHTML = `<div class="pc-top"><div class="pc-art">${A.plantSVG(s.plant, s.pot, { size: 112 })}</div>
      <div class="pc-text">${part(plant, 'Plant')}${part(pot, 'Pot')}</div></div>
    <div class="pc-buttons"><button class="pc-change filled" data-change="plant">${t('Change plant')}</button><button class="pc-change" data-change="pot">${t('Change pot')}</button></div>
    <button class="pc-shop" data-shop>${t('All decor in the shop')}</button>`;
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.change) tryOn(ctx, b.dataset.change, s[b.dataset.change]);
    else if (b.dataset.shop != null) ctx.openShop('decor');
  };
  return () => { el.onclick = null; };
}
