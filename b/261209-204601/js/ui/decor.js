// Decor, as in iOS (Decor/DecorViews.swift, Decor/PlantCard.swift): the shop's Decor tab with its
// cards, trying things on the real terrace with a short bar at the bottom, and the plant's card.
// Everything can be tried; the three cheapest out of reach show with a lock, the rest blurred.
// Tapping a card closes the shop and tries it on: the rest of its section in a strip, a back button
// to the shop, and "Buy X for N zen" (owned: Use, then In use; or Not enough zen yet). Leaving
// without buying drops the try-on. Decor is only looks, bought at once with no parcel.
import { sectionNav, moreHint } from './scrollhints.js';
import * as G from '../core/game.js';
import { DECOR, DECOR_KINDS, TH_KINDS, DECOR_NAMES, DECOR_NOTES, BY_ID, LEVELS, CUPS, TEA_PETS } from '../core/catalog.js';
import * as GU from '../core/guests.js';
import * as PL from '../places.js';
import * as A from '../art/art.js';
import { t, tc, zen, isRu } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { LOCK, COIN, cap } from './shop.js';

let trying = null;   // { kind, id } while something is tried on the terrace
let bar = null;

/**
 * What stands on the deck right now, kind by kind: the player's own, with what's being tried in its
 * place. A tray or shelf being tried shows even before the chaban or the shelf is bought (iOS deckTable).
 */
export function deck(s) {
  const d = { ...s.deco };
  if (trying) {
    d[trying.kind] = trying.id;
    if (d.plant !== 'none' && d.pot === 'none') d.pot = 'cobalt';
    d.showTray = trying.kind === 'tray';
    d.showShelf = trying.kind === 'shelf';
  }
  return d;
}
export const isTrying = () => !!trying;

const hasBase = (s, kind) => (kind === 'tray' ? s.teaware.includes('chaban') : kind === 'shelf' ? s.teaware.includes('shelf') : true);
/** What a card says (iOS DecorGoals.stateLabel). */
const label = (s, it) => {
  if (!hasBase(s, it.kind)) return it.price === 0 ? t(it.kind === 'tray' ? 'Comes with the chaban' : 'Comes with the shelf') : t('{n} zen', { n: zen(G.priceOf(it)) });
  if (s.deco[it.kind] === it.id) return t('In use');
  if (G.owns(s, it.kind, it.id)) return t('Use');
  if (it.withFirstPlant) return t('With the first plant');
  if (it.earnedLevel != null) return t('At {level}', { level: t(LEVELS[it.earnedLevel].name) });
  if (it.earnedGuest) return t('From {name}', { name: tc(GU.GUEST[it.earnedGuest[0]].name) });
  return t('{n} zen', { n: zen(G.priceOf(it)) });
};
// Flat things get a wider card picture (iOS DecorShopList).
const FLAT = new Set(['cushion', 'rug', 'table', 'tray']);
const isRoom = (kind) => kind.startsWith('th');
let roomArt = null;   // the tea house's day art, for its cards' swatches (loaded by the sheet)

/** One card: the art as on the board, name, and where it stands. The tier shows only in the frame's colour (a player found the words pointless). */
export function decorCard(s, it, { small = false, selected = false } = {}) {
  const look = selected ? 'normal' : G.decorLook(s, it.kind, it.id);
  const inUse = hasBase(s, it.kind) && s.deco[it.kind] === it.id;
  const flat = FLAT.has(it.kind);
  const art = isRoom(it.kind) ? (roomArt ? PL.swatchSVG(roomArt, it.kind, it.id, small ? 52 : 92) : '')
    : A.decorIconSVG(it, small ? (it.kind === 'plant' ? 30 : flat ? 48 : 40) : (it.kind === 'plant' ? 64 : flat ? 76 : 76));
  return `<button class="dc-card ${it.tier} k-${it.kind}${small ? ' small' : ''}${selected ? ' selected' : ''}${look !== 'normal' ? ` ${look}` : ''}" data-try="${it.kind}:${it.id}" aria-label="${tc(it.name)}, ${t(cap(it.tier)).toLowerCase()}, ${label(s, it)}">
    <span class="dc-art">${art}</span>
    <span class="dc-name">${tc(it.name)}</span>
    ${it.kind === 'plant' && !small ? `<span class="dc-effect">${plantEffect(it)}</span>` : ''}
    <span class="dc-state${inUse ? ' in-use' : ''}">${look === 'locked' ? LOCK : ''}${label(s, it)}</span>
    ${G.comfortOf(it) ? `<span class="dc-comfort" aria-label="${t('+{n} comfort', { n: G.comfortOf(it) })}">${HEART}${G.comfortOf(it)}</span>` : ''}
  </button>`;
}

// What the plant in the room gives (catalog.js PLANTS `bonus`), in a few words.
const BONUS_LINE = {
  zps: '+{n}% zen/sec', tap: '+{n}% per tap', away: '+{n}% income while away', pot: '+{n}% from infusions',
  guest: '+{n}% from tea with guests', daily: '+{n}% from the tea of the day', all: '+{n}% to all zen',
};
export const plantEffect = (it) => (it && it.bonus ? t(BONUS_LINE[it.bonus[0]], { n: it.bonus[1] }) : '');

// Comfort (game.js): a small house with a heart, the sign for it on cards and in the header.
export const HEART = '<svg class="cf-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3 L18 10 H15.5 V17 H4.5 V10 H2Z" fill="currentColor" opacity="0.35"/><path d="M10 15.2 C6.8 13 6.2 11.6 6.2 10.6 a1.9 1.9 0 0 1 3.8 -0.6 a1.9 1.9 0 0 1 3.8 0.6 c0 1 -0.6 2.4 -3.8 4.6Z" fill="currentColor"/></svg>';

/** The comfort header over the decor: the level, a bar to the next, what it adds, and how it's earned. */
export function comfortHead(s) {
  const c = G.comfort(s);
  const pct = c.to ? Math.round((100 * (c.points - c.from)) / (c.to - c.from)) : 100;
  return `<div class="cf-head"><span class="cf-badge">${HEART}<b>${c.level}</b></span>
    <div class="cf-main"><div class="cf-title">${t('Comfort, level {n}', { n: c.level })}<span class="cf-bonus">${c.bonus ? t('All zen +{n}%', { n: Math.round(c.bonus * 100) }) : ''}</span></div>
      <div class="cf-bar"><i style="width:${pct}%"></i></div>
      <div class="cf-note">${c.to ? `${c.points} / ${c.to} · ${t('next level: all zen +{n}%', { n: Math.round((c.bonus + G.COMFORT_STEP) * 100) })}` : t('The highest comfort')}</div></div></div>
    <p class="cf-hint">${t('Every piece of decor adds comfort. What stands in the room counts twice.')}</p>`;
}

/** The cards of a kind: 'No pot' is only the starting state, never a card. */
const shown = (kind) => DECOR[kind].filter((it) => !(kind === 'pot' && it.id === 'none'));
/** Plants the player has come first, then the rest, each in catalogue order (the user's call). */
const ordered = (s, kind) => {
  const all = shown(kind);
  return kind === 'plant' ? [...all.filter((it) => G.owns(s, kind, it.id)), ...all.filter((it) => !G.owns(s, kind, it.id))] : all;
};

/** The shop's Decor tab: a section per kind (plants, pots, cushions, rugs, tables, trays, shelves), three cards to a row. */
export function decorList(s, kinds = DECOR_KINDS) {
  return comfortHead(s) + kinds.map((kind) => `<div class="dc-head"><span>${t(DECOR_NAMES[kind])}</span><small>${t(DECOR_NOTES[kind])}</small>${kind === 'plant' ? `<button class="dc-link" data-greenhouse>${t('Greenhouse')} ›</button>` : ''}</div>
    <div class="dc-grid">${ordered(s, kind).map((it) => decorCard(s, it)).join('')}</div>`).join('');
}

// ---------------------------------------------------------------- trying it on the terrace

/** Closes whatever is open and shows the item on the terrace, everything else as it is. */
export function tryOn(ctx, kind, id) {
  trying = { kind, id };
  ctx.close();
  ctx.app.classList.add('trying');
  liftFor(ctx, kind);
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'tryon';
    ctx.app.append(bar);
    bar.addEventListener('click', (e) => onBar(ctx, e));
  }
  drawBar(ctx, true);
  ctx.renderScene();
}

/** "A gift from Panda, as a close friend: 6 more teas." */
export function friendGift(s, [id, level]) {
  const left = Math.max(1, G.FRIEND_LEVELS[level - 1] - (s.guestBook?.[id]?.served || 0));
  return t('A gift from {name} at “{level}”. Teas to go: {n}.', { name: tc(GU.GUEST[id].name), level: t(GU.FRIEND_NAMES[level]), n: left });
}

function drawBar(ctx, scrollToPick = false) {
  const s = ctx.state;
  const it = BY_ID[trying.kind][trying.id];
  let action;
  if (it.kind === 'tray' && !hasBase(s, 'tray')) action = `<span class="tryon-label">${t('Buy the Chaban tray first, in Teaware')}</span>`;
  else if (it.kind === 'shelf' && !hasBase(s, 'shelf')) action = `<span class="tryon-label">${t('Buy the Bamboo tea shelf first, in Teaware')}</span>`;
  else if (it.withFirstPlant && !G.owns(s, it.kind, it.id)) action = `<span class="tryon-label">${t('Comes with your first plant')}</span>`;
  else if (G.owns(s, it.kind, it.id)) {
    action = s.deco[it.kind] === it.id ? `<span class="tryon-label">${t('In use')}</span>`
      : `<button class="tryon-use" data-use>${t('Use')}</button>`;
  } else if (it.earnedLevel != null) {
    action = `<span class="tryon-label">${t('Unlocks when Bun reaches {level}', { level: t(LEVELS[it.earnedLevel].name) })}</span>`;
  } else if (it.earnedGuest) {
    action = `<span class="tryon-label">${friendGift(s, it.earnedGuest)}</span>`;
  } else if (G.priceOf(it) <= s.zen) {
    action = `<button class="tryon-buy" data-buy>${t('Buy {name} for {n} zen', { name: tc(it.name), n: zen(G.priceOf(it)) })}</button>`;
  } else action = `<span class="tryon-label">${t('Not enough zen yet')}</span>`;
  const strip = bar.querySelector('.tryon-strip');
  const keep = strip ? strip.scrollLeft : 0;
  bar.innerHTML = `<div class="tryon-zen">${COIN}<span class="zen-n">${zen(s.zen)}</span></div>
    <div class="tryon-panel">
      <div class="tryon-strip">${ordered(s, trying.kind).map((x) => decorCard(s, x, { small: true, selected: x.id === trying.id })).join('')}</div>
      ${it.kind === 'plant' ? `<div class="tryon-effect">${t('In the room: {x}', { x: plantEffect(it) })}</div>` : ''}
      <div class="tryon-row"><button class="tryon-back" data-back aria-label="${t('Back to the shop')}">‹</button>${action}${G.comfortOf(it) ? `<span class="tryon-comfort">${HEART}+${G.comfortOf(it)}</span>` : ''}</div>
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
    trying = { kind, id };
    P.haptic('light');
    drawBar(ctx);
    ctx.renderScene();
  } else if (b.dataset.buy != null) {
    const before = G.comfort(s).level;
    const r = G.buy(s, trying.kind, trying.id, Date.now());
    if (!r.ok) { P.haptic('warning'); return; }
    S.coin(); P.haptic('success');
    ctx.save(); ctx.renderHUD();
    drawBar(ctx);
    comfortUp(ctx, before);
  } else if (b.dataset.use != null) {
    const before = G.comfort(s).level;
    G.useDecor(s, trying.kind, trying.id);
    P.haptic('light');
    ctx.save(); ctx.renderHUD();
    drawBar(ctx);
    comfortUp(ctx, before);
  } else if (b.dataset.back != null) {
    const room = isRoom(trying.kind);
    leave(ctx);
    // The tea house's pieces go back to its own sheet, the rest to the shop's Decor tab.
    if (room) ctx.openSheet('teaHouse'); else ctx.openShop('decor');
  }
}

/** A new comfort level says so at the top, with a chime. */
export function comfortUp(ctx, before) {
  const c = G.comfort(ctx.state);
  if (c.level <= before) return;
  S.chime(0.7); P.haptic('success');
  ctx.toast(t('Comfort, level {n}! All zen +{p}%', { n: c.level, p: Math.round(c.bonus * 100) }), 3200, { top: true });
}

/** Drops the try-on: what the player really has stands on the deck again. */
export function leave(ctx) {
  if (!trying) return;
  trying = null;
  ctx.app.classList.remove('trying');
  liftFor(ctx, null);
  if (bar) { bar.remove(); bar = null; }
  ctx.renderScene();
}

/** The bar would cover the tea table, so the scene lifts while a table, tray or shelf is tried (iOS: 96 points). */
function liftFor(ctx, kind) {
  ctx.app.classList.toggle('trying-table', kind === 'table' || kind === 'tray' || kind === 'shelf');
}

/** Keeps the balance on the bar current (the number's own span: the coin is a span too, and once got the number). */
export function tickBar(s) {
  const z = bar && bar.querySelector('.tryon-zen .zen-n');
  if (z) z.textContent = zen(s.zen);
}

// ---------------------------------------------------------------- the tea house's own decor

/**
 * "Your tea house", from the little house button in its HUD row (iOS TeaHouseDecorSheet): walls,
 * floors, shelves, frames, above the window, the season outside, lamps and plants, with the shop's
 * cards and rules and goals of its own. Tapping a card tries it in the room.
 */
export function teaHouseSheet(el, ctx) {
  const draw = () => {
    const s = ctx.state;
    el.innerHTML = `<div class="th-head"><div class="th-title">${t('Your tea house')}</div><span class="th-zen">${COIN}${zen(s.zen)}</span>
        <button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
      <p class="th-note">${t('Only for this room. Tap to try it.')}</p>
      <div class="th-list">${roomArt ? decorList(s, TH_KINDS) : ''}</div>`;
    if (roomArt) { const list = el.querySelector('.th-list'); sectionNav(el, '.dc-head', list); moreHint(el, el, true); }
  };
  draw();
  if (!roomArt) PL.teaHouseArt().then((d) => { roomArt = d; if (el.isConnected && !el.hidden) draw(); }).catch(() => {});
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.close != null) ctx.close();
    else if (b.dataset.try) { const [k, id] = b.dataset.try.split(':'); tryOn(ctx, k, id); }
  };
  return () => { el.onclick = null; };
}

/** The tea house as dressed: the player's own room, with what's being tried in its place. */
export function roomStyle(s) {
  const d = deck(s);
  return Object.fromEntries(TH_KINDS.map((k) => [k, d[k]]));
}

// ---------------------------------------------------------------- the plant's card

/** Tapping the plant on the deck: the plant in its pot, large, what each is, and ways to change them. */
/** Where a plant stands on its way to bloom: "In bloom" in gold, or "Watered 2 / 5 · bloom gives half the bonus off the deck". */
function bloomLine(s, it) {
  if (!G.owns(s, 'plant', it.id)) return '';
  if (G.blooming(s, it.id)) return `<div class="pc-bloom on">${t('In bloom')}</div>`;
  return `<div class="pc-bloom">${t('Watered {n} / {m}', { n: G.waterings(s, it.id), m: G.bloomAt(it) })} · ${t('in bloom it helps off the deck too')}</div>`;
}

export function plantSheet(el, ctx) {
  const s = ctx.state;
  const plant = BY_ID.plant[s.deco.plant], pot = BY_ID.pot[s.deco.pot];
  const part = (it, what) => `<div class="pc-part"><div class="pc-kind ${it.tier}">${t(what)}</div><div class="pc-name">${tc(it.name)}</div>${it.kind === 'plant' && it.bonus ? `<div class="pc-effect">${plantEffect(it)}</div>${bloomLine(s, it)}` : ''}<p>${tc(it.fact)}</p></div>`;
  // Nothing here yet: the pine in its cobalt pot, faint, as a promise; only "Choose a plant".
  const bare = s.deco.pot === 'none';
  el.innerHTML = `<div class="pc-top"><div class="pc-art${bare ? ' pc-ghost' : ''}">${bare ? A.plantSVG('pine', 'cobalt', { size: 112 }) : A.plantSVG(s.deco.plant, s.deco.pot, { size: 112 })}</div>
      <div class="pc-text">${part(plant, 'Plant')}${part(pot, 'Pot')}</div></div>
    <div class="pc-buttons"><button class="pc-change filled" data-change="plant">${t(s.deco.plant === 'none' ? 'Choose a plant' : 'Change plant')}</button>${bare ? '' : `<button class="pc-change" data-change="pot">${t('Change pot')}</button>`}</div>
    ${G.plantsOwned(s).length ? `<button class="pc-change pc-wide" data-greenhouse>${t('Greenhouse · {n}', { n: G.plantsOwned(s).length })} ›</button>` : ''}
    <button class="pc-shop" data-shop>${t('All decor in the shop')}</button>`;
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    // With nothing in the pot, choosing starts on the pine, the cheapest.
    if (b.dataset.change) tryOn(ctx, b.dataset.change, b.dataset.change === 'plant' && s.deco.plant === 'none' ? 'pine' : s.deco[b.dataset.change]);
    else if (b.dataset.greenhouse != null) ctx.openSheet('greenhouse');
    else if (b.dataset.shop != null) ctx.openShop('decor');
  };
  return () => { el.onclick = null; };
}

// ---------------------------------------------------------------- the tea table's card

const SWAP = '<svg viewBox="0 0 14 12" width="13" height="11" aria-hidden="true"><path d="M1 3.5 H12 M9 1 L12 3.5 L9 6 M13 8.5 H2 M5 6 L2 8.5 L5 11" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/**
 * Tapping the tea table on the deck (iOS Decor/TableCard.swift): the table and its tray (and shelf),
 * with ways to change their looks, then what stands on the table, with the way to the shop's
 * Teaware and Teas tabs. The cups' own buttons lie over the table, so a cup still gives Bun tea.
 */
export function tableSheet(el, ctx) {
  const s = ctx.state;
  const chaban = s.teaware.includes('chaban'), shelf = s.teaware.includes('shelf');
  const table = BY_ID.table[s.deco.table];
  const part = (label, it) => `<div class="pc-part"><div class="pc-kind ${it.tier}">${t(label)}</div><div class="pc-name">${tc(it.name)}</div>${it.fact ? `<p>${tc(it.fact)}</p>` : ''}</div>`;
  // With all three the buttons say only what they change, after a swap icon, so the Russian fits.
  const short = chaban && shelf;
  const change = (kind, long, brief, filled) => `<button class="pc-change${filled ? ' filled' : ''}" data-change="${kind}" aria-label="${t(long)}">${short ? `${SWAP} ${t(brief)}` : t(long)}</button>`;
  const vessel = BY_ID.teaware[s.vessel];
  const level = G.upgradeLevel(s, 'vessel', s.vessel);
  const teas = s.slots.filter(Boolean).map((id) => BY_ID.tea[id]);
  const cups = s.table.filter(Boolean).map((id) => CUPS.find((c) => c.id === id)).filter(Boolean);
  const vName = tc(vessel.name);
  const line = (level > 0 ? t('{name}, level {n}.', { name: vName, n: level }) : `${vName}.`) + ' '
    + (teas.length ? t('Brewing {teas}.', { teas: teas.map((x) => tc(x.name)).join(', ') }) : t('No tea in use yet.'));
  el.innerHTML = `<div class="pc-top"><div class="pc-art tc-art">${A.furnitureSVG('table', table.id, 120)}</div>${part('Tea table', table)}</div>
    ${chaban ? part('Chaban tray', BY_ID.tray[s.deco.tray]) : ''}
    ${shelf ? part('Tea shelf', BY_ID.shelf[s.deco.shelf]) : ''}
    <div class="pc-buttons">${change('table', 'Change table', 'Table', true)}${chaban ? change('tray', 'Change tray', 'Chaban') : ''}${shelf ? change('shelf', 'Change shelf', 'Shelf') : ''}</div>
    <div class="tc-rule"></div>
    <div class="pc-kind">${t('On the table')}</div>
    <div class="tc-things" aria-hidden="true"><span class="tc-vessel">${A.vesselSVG(vessel, G.patina(level), vessel.art.teapot ? 58 : 46)}${level > 0 ? `<span class="lv">${level}</span>` : ''}</span>${teas.map((x) => A.jarSVG(x, { size: 34 })).join('')}${cups.map((c) => A.cupSVG(c, { liquor: null, ms: G.cupMilestones(s, c.id) }, 30)).join('')}</div>
    <p class="tc-line">${line}</p>
    <div class="pc-buttons"><button class="pc-change gold" data-shop="teaware">${t('Teaware')}</button><button class="pc-change gold" data-shop="tea">${t('Teas')}</button></div>
    <div class="tc-rule"></div>
    <div class="pc-kind">${t('Tea pet')}</div>
    <div class="tc-pets"></div><p class="tc-line tc-pet-line"></p>`;
  const pets = () => {
    const cur = s.teaPet || 'toad', patina = G.toadPatina(s);
    el.querySelector('.tc-pets').innerHTML = TEA_PETS.map((p) => {
      const mine = G.ownsPet(s, p.id);
      return `<button class="tc-pet${p.id === cur ? ' on' : ''}${mine ? '' : ' locked'}" data-pet="${p.id}" aria-label="${tc(p.name)}">${A.petSVG(p.id, mine ? patina : 0, 44)}${mine ? '' : `<span class="tc-pet-lock">${LOCK}</span>`}</button>`;
    }).join('');
    const p = TEA_PETS.find((x) => x.id === cur);
    el.querySelector('.tc-pet-line').textContent = `${tc(p.name)}. ${tc(p.fact)}`;
  };
  pets();
  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.pet) {
      const p = TEA_PETS.find((x) => x.id === b.dataset.pet);
      if (G.ownsPet(s, p.id)) { s.teaPet = p.id; P.haptic('light'); ctx.save(); ctx.render(); pets(); }
      else { P.haptic('light'); el.querySelector('.tc-pet-line').textContent = `${tc(p.name)}. ${friendGift(s, p.earnedGuest)}`; }
      return;
    }
    if (b.dataset.change) tryOn(ctx, b.dataset.change, s.deco[b.dataset.change]);
    else if (b.dataset.shop) ctx.openShop(b.dataset.shop);
  };
  return () => { el.onclick = null; };
}
