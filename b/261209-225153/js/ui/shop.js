// The tea shop, as design/TeaShop.dc.html: the cat with a line, the zen balance, tabs Teaware and
// Tea collection, rows with art, name, origin, a short fact and the effect. Buttons: Buy (gold
// outline), the cat's pick (filled gold), Use (green outline), On the table (filled green). Goals
// are never hidden: the three cheapest out of reach show dimmed with a lock, the rest are blurred.
// Cups and vessels open a card with their upgrade.
import * as G from '../core/game.js';
import { VESSELS, CHABAN, SHELF, CUPS, TEAS, TEA_GROUPS, TEA_GROUP_NAMES, BY_ID, SUITS } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, tc, zen, rate, isRu, lang } from '../i18n.js';
import { CAT, pick as pickLine } from '../core/lines.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { deliver } from './parcel.js';
import * as SC from '../scene.js';
import { decorList, tryOn } from './decor.js';
import { sectionNav, moreHint } from './scrollhints.js';
import * as KL from '../core/kiln.js';
import { kilnPotSVG } from '../art/kiln.js';

const LOCK = '<svg class="lock" viewBox="0 0 12 14" aria-hidden="true"><rect x="1.5" y="6" width="9" height="7" rx="1.6" fill="currentColor"/><path d="M3.5 6 V4.2 a2.5 2.5 0 0 1 5 0 V6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
const COIN = '<span class="coin-dot" aria-hidden="true"></span>';

const CAT_LINES = {
  teaware: ['One pot fits the table. Choose, I’ll wait. Mrr.', 'Mrr. I sniffed every cup here. Gently.', 'Cups earn even off the table. I checked.'],
  decor: ['Just for looks. Trying on is free!', 'Try it. If it’s wrong, I won’t sulk. Much.'],
  tea: ['Each new tea, plus two percent. Mrr, I counted.', 'Three teas beat one. Ask my whiskers.', 'Smell it. Go on, smell it!'],
};

const n1 = (v) => rate(v);
export function effectText(kind, it, lvl = 0) {
  const m = G.upgradeMultiplier(lvl);
  if (kind === 'cup') return t('+{n} zen/sec, always', { n: n1(it.zps * m) });
  if (kind === 'teaware') {
    if (it.kind === 'tray') return t('+{a} zen/sec, +{b} per tap, a second tea slot', { a: n1(it.zps), b: it.tap });
    if (it.kind === 'shelf') return t('Opens a third tea slot');
    return it.tap ? t('+{a} zen/sec, +{b} per tap', { a: n1(it.zps * m), b: n1(it.tap * m) }) : t('+{a} zen/sec', { a: n1(it.zps * m) });
  }
  const e = it.effect;
  let s = e.zps ? t('+{n} zen/sec', { n: n1(e.zps) }) : e.tap ? t('+{n} per tap', { n: e.tap })
    : e.pot ? t('+{n}% zen from infusions on a timer', { n: e.pot }) : t('+{n}% income while away', { n: e.away });
  s = t('{effect} while on the table', { effect: s });
  if (it.restHours) s += t(' · after a day of rest');
  return s;
}

export function artFor(kind, it, size = 52, ms = 0) {
  if (kind === 'cup') return A.cupSVG(it, { liquor: null, ms }, size);
  if (kind === 'tea') return A.jarSVG(it, { size: size * 0.8 });
  if (it.kind === 'tray') return A.teaIconSVG('chaban', size);
  if (it.kind === 'shelf') return `<svg viewBox="294 646 60 90" width="${size}" height="${size}">${A.shelfShapes()}</svg>`;
  return A.vesselSVG(it, 0, it.art.teapot ? size * 1.25 : size);
}

export function shopSheet(el, ctx, arg = {}) {
  const st = () => ctx.state;
  let tab = arg.tab || (st().teas.length ? 'teaware' : 'tea');
  let pickedSlot = 0;
  let view = null;   // null: the list; { card: [kind, id] } or { place: cupId }
  const catLine = { teaware: t(pickFrom(CAT_LINES.teaware)), tea: t(pickFrom(CAT_LINES.tea)), decor: t(pickFrom(CAT_LINES.decor)) };
  if (!st().flags.upgradesExplained && tab === 'teaware') catLine.teaware = t('Tap a pot or a cup. I polish them for coins, and they earn more.');
  const scroll = {};

  function draw() {
    const s = st();
    el.innerHTML = `
      <div class="sh-head">
        <div class="sh-cat">${A.catSVG({ size: 46 })}</div>
        <div class="sh-line">${catLine[tab]}</div>
        <div class="sh-zen">${COIN}<span class="zen-n">${zen(s.zen)}</span></div>
        <button class="sh-close" data-close aria-label="${t('Close')}">×</button>
      </div>
      <div class="tabs" role="tablist">
        <button role="tab" data-tab="teaware" aria-selected="${tab === 'teaware'}">${t('Teaware')}</button>
        <button role="tab" data-tab="tea" aria-selected="${tab === 'tea'}">${t('Tea collection')}</button>
        <button role="tab" data-tab="decor" aria-selected="${tab === 'decor'}">${t('Decor')}</button>
        <button class="tab-room" data-room aria-label="${t('My collection')}. ${t('Opens your tea cabinet')}">${t('My collection')}</button>
      </div>
      ${tab === 'tea' && !view ? slotPicker(s) : ''}
      <div class="sh-body" id="shBody">${view ? (view.card ? card(s, ...view.card) : placeChoice(s, view.place)) : tab === 'teaware' ? teawareList(s) : tab === 'decor' ? decorList(s) : teaList(s)}</div>`;
    const body = el.querySelector('#shBody');
    if (!view) sectionNav(body);
    if (!view) body.scrollTop = scroll[tab] || 0;
    moreHint(el, body);
    body.addEventListener('scroll', () => { if (!view) scroll[tab] = body.scrollTop; });
    if (tab === 'teaware' && !s.flags.upgradesExplained) { s.flags.upgradesExplained = true; ctx.save(); }
  }

  // ------------------------------------------------------------ rows

  function button(s, kind, it, blurredSet, pick) {
    const price = G.priceOf(it);
    if (kind === 'cup' && it.id === 'clay' && !s.cups.includes('clay')) return `<span class="btn static">${t('Free')}</span>`;
    if (G.owns(s, kind, it.id)) {
      if (kind === 'teaware' && it.kind !== 'vessel') return `<span class="btn on">${t('Owned')}</span>`;
      const onTable = kind === 'teaware' ? s.vessel === it.id : kind === 'cup' ? s.table.includes(it.id) : s.slots.includes(it.id);
      return onTable ? `<span class="btn on">${t('On the table')}</span>` : `<button class="btn use" data-use="${kind}:${it.id}">${t('Use')}</button>`;
    }
    const lock = G.opensOnDay(s, it);
    if (lock) return `<span class="btn static">${LOCK}${t('{a} / {b} days', { a: s.days.length, b: lock })}</span>`;
    const can = s.zen >= price;
    const cls = can ? (pick === it.id ? 'buy pick' : 'buy') : 'buy locked';
    return `<button class="btn ${cls}" data-buy="${kind}:${it.id}" ${can ? '' : 'aria-disabled="true"'}>${can ? '' : LOCK}${zen(price)}</button>`;
  }

  function row(s, kind, it, blurredSet, pick) {
    const owned = G.owns(s, kind, it.id);
    const blur = blurredSet.has(it.id);
    const dim = !owned && !blur && (G.priceOf(it) > s.zen || !!G.opensOnDay(s, it)) && !(kind === 'cup' && it.id === 'clay');
    const lvlKind = kind === 'cup' ? 'cup' : it.kind === 'vessel' ? 'vessel' : null;
    const lvl = lvlKind ? G.upgradeLevel(s, lvlKind, it.id) : 0;
    const canUp = owned && lvlKind && !G.atMaxLevel(G.upgradeLevel(s, lvlKind, it.id)) && s.zen >= G.upgradeCost(s, lvlKind, it.id);
    // Teas say their style and region; vessels what they suit. No tier or clay: a player found "Common, clay" pointless.
    const sub = kind === 'tea' ? `${tc(it.style)} · ${tc(it.region)}` : SUITS[it.id] ? t(SUITS[it.id]) : '';
    const opens = owned && lvlKind ? `data-card="${lvlKind}:${it.id}"` : (lvlKind && !blur ? `data-card="${lvlKind}:${it.id}"` : '');
    let fact = tc(it.fact);
    if (kind === 'cup' && it.id === 'clay' && !owned) fact = t('The cat brings it with your first tea of the day.');
    const rest = kind === 'tea' && owned ? G.restLeftHours(s, it.id, Date.now()) : 0;
    return `<div class="row${dim ? ' dim' : ''}${blur ? ' blur' : ''}" data-row="${it.id}">
      <div class="row-main" ${opens}>
        <div class="row-art">${artFor(kind, it, 52, kind === 'cup' && owned ? G.milestonesReached(lvl) : 0)}${lvl ? `<span class="lv">${t('Lv {n}', { n: lvl })}</span>` : ''}${canUp ? '<span class="up" aria-label="upgrade">▲</span>' : ''}</div>
        <div class="row-text">
          <div class="row-name${it.tier && it.tier !== 'common' ? ` t-${it.tier}` : ''}">${kind === 'tea' ? `<span class="row-no">${TEAS.indexOf(it) + 1}</span>` : ''}${tc(it.name)}</div>
          ${sub ? `<div class="row-sub">${sub}</div>` : ''}
          <div class="row-fact">${fact}</div>
          <div class="row-effect">${rest > 0 ? t('Resting {n}h', { n: Math.ceil(rest) }) : effectText(kind === 'teaware' ? 'teaware' : kind, it, lvl)}</div>
          ${owned && lvlKind ? (G.atMaxLevel(lvl) ? `<div class="row-up top">${t('Top level')}</div>` : `<div class="row-up${canUp ? ' can' : ''}">${t('Upgrade')} · ${t('×2 at Lv {m}', { m: G.nextMilestone(lvl) })} ›</div>`) : ''}
        </div>
      </div>
      ${button(s, kind, it, blurredSet, pick)}
    </div>`;
  }

  /** The cat's pick: the cheapest affordable new item on the tab. */
  function catPick(s, list) {
    const can = list.filter(([k, it]) => !G.owns(s, k, it.id) && !(k === 'cup' && it.id === 'clay') && G.priceOf(it) <= s.zen).sort((a, b) => a[1].price - b[1].price);
    return can.length ? can[0][1].id : null;
  }

  function teawareList(s) {
    const cups = CUPS.map((c) => ['cup', c]);
    const vessels = VESSELS.map((v) => ['teaware', v]);
    const rest = [['teaware', CHABAN], ['teaware', SHELF]];
    const all = [...cups, ...vessels, ...rest];
    const blurCups = G.blurred(s, 'cup', CUPS.filter((c) => c.id !== 'clay'));
    const blurWare = G.blurred(s, 'teaware', [...VESSELS, CHABAN, SHELF]);
    const pick = catPick(s, all);
    const section = (title, items, set) => `<div class="group">${title}</div>` + items.map(([k, it]) => row(s, k, it, set, pick)).join('');
    return section(t('Cups'), cups, blurCups)
      + kilnCard(s)
      + section(t('Teapots and gaiwans'), vessels.filter(([, v]) => v.tier === 'common'), blurWare)
      + section(t('Rare teapots'), vessels.filter(([, v]) => v.tier === 'rare'), blurWare)
      + section(t('Legendary teapots'), vessels.filter(([, v]) => v.tier === 'legendary'), blurWare)
      + section(t('For the table'), rest, blurWare);
  }

  /** The potter's kiln: a teapot of one's own (js/ui/kiln.js), from the Teaware tab. */
  function kilnCard(s) {
    const k = s.kiln, now = Date.now();
    const sub = k?.firing ? (KL.ready(s, now) ? t('The kiln has cooled! Take your teapot out.') : t('A teapot is firing.'))
      : t('Shape, clay and your own painting. Looks only.');
    const pot = k?.firing ? k.firing.pot : k?.pots?.length ? k.pots[k.pots.length - 1] : { shape: 'xishi', clay: 'zhuni', strokes: [], stamps: [] };
    return `<button class="kiln-card${k?.firing && KL.ready(s, now) ? ' ready' : ''}" data-kiln><span class="kiln-art">${kilnPotSVG(pot, 64, { raw: !!k?.firing && !KL.ready(s, now) })}</span>
      <span class="kiln-text"><b>${t('Potter’s kiln')}</b><small>${sub}</small></span><span class="kiln-go">›</span></button>`;
  }

  function teaList(s) {
    const blur = G.blurred(s, 'tea', TEAS);
    const pick = catPick(s, TEAS.map((x) => ['tea', x]));
    return TEA_GROUPS.map((g) => `<div class="group">${tc(TEA_GROUP_NAMES[g])}</div>` + TEAS.filter((x) => x.group === g).map((x) => row(s, 'tea', x, blur, pick)).join('')).join('')
      + `<p class="sh-note">${t('Every tea you own adds 2% to all zen.')}</p>`;
  }

  function slotPicker(s) {
    const n = G.teaSlots(s);
    if (pickedSlot >= n) pickedSlot = 0;
    return `<p class="slots-note">${t('Tap a slot, then Use on a tea.')}</p><div class="slots" role="radiogroup" aria-label="${t('Tea slots')}">${[0, 1, 2].map((i) => {
      const id = s.slots[i];
      // As iOS: three tiles, the jar large over its name; a locked one says what opens it.
      // A locked one says what opens it and takes you there, on the Teaware tab.
      if (i >= n) return `<button class="slot locked" data-need="${i === 1 ? 'chaban' : 'shelf'}"><span class="slot-art">${LOCK}</span><span class="slot-name">${i === 1 ? t('Needs the chaban') : t('Needs the shelf')} ›</span></button>`;
      const tea = id && BY_ID.tea[id];
      return `<button class="slot${i === pickedSlot ? ' picked' : ''}${tea ? '' : ' empty'}" data-slot="${i}" role="radio" aria-checked="${i === pickedSlot}" aria-label="${t('Slot {n}', { n: i + 1 })}${tea ? `, ${tc(tea.name)}` : ''}">
        <span class="slot-art">${tea ? A.jarSVG(tea, { size: 40 }) : '<span class="slot-plus">+</span>'}</span><span class="slot-name">${tea ? tc(tea.name) : t('Empty')}</span></button>`;
    }).join('')}</div>`;
  }

  // ------------------------------------------------------------ the item card with its upgrade

  function card(s, kind, id) {
    const it = kind === 'vessel' ? BY_ID.teaware[id] : BY_ID.cup[id];
    const owned = kind === 'vessel' ? s.teaware.includes(id) : s.cups.includes(id);
    const lvl = G.upgradeLevel(s, kind, id);
    const big = kind === 'cup' ? A.cupSVG(it, { liquor: A.LIQUOR.oolong, steam: true, ms: G.milestonesReached(lvl) }, 170) : A.vesselSVG(it, G.patina(lvl), it.art.teapot ? 200 : 170);
    // What it earns now: a teapot off the table earns half (G.CABINET_SHARE), so its upgrade shows that.
    const share = kind === 'vessel' && id !== s.vessel ? G.CABINET_SHARE : 1;
    const out = (l) => it.zps * G.upgradeMultiplier(l) * share;
    let up = '';
    if (owned && G.atMaxLevel(lvl)) {
      up = `<div class="ms top">
          <div class="ms-head"><span>${t('Top level')}</span><b>${lvl} / ${G.MAX_LEVEL}</b></div>
          <div class="ms-bar"><i style="width:100%"></i></div>
          <div class="ms-note">${t('Lv {n} is the top. It earns {x} times what it did at first.', { n: G.MAX_LEVEL, x: Math.round(G.upgradeMultiplier(lvl)) })}</div>
        </div>`;
    } else if (owned) {
      const cost = G.upgradeCost(s, kind, id);
      const can = s.zen >= cost;
      const gain = G.upgradeMultiplier(lvl + 1) - G.upgradeMultiplier(lvl);
      const tapPart = kind === 'vessel' && it.tap ? t(', +{n} per tap', { n: n1(it.tap * gain) }) : '';
      const x2 = G.isMilestone(lvl + 1) ? '<span class="x2">×2</span>' : '';
      // The climb to the next ×2: a bar from the last milestone to the next, and how many levels are left.
      const from = G.prevMilestone(lvl), to = G.nextMilestone(lvl);
      const ms = `<div class="ms">
          <div class="ms-head"><span>${t('Next ×2 at Lv {m}', { m: to })}</span><b>${lvl} / ${to}</b></div>
          <div class="ms-bar"><i style="width:${Math.round(100 * (lvl - from) / (to - from))}%"></i></div>
          <div class="ms-note">${t('Every level adds a little. At Lv 5, 10 and 25 it earns twice as much. Lv 25 is the top.')}</div>
        </div>`;
      up = `${ms}<button class="btn-wide ${can ? 'gold' : 'locked'}" data-upgrade="${kind}:${id}">${can ? '' : LOCK}${t('Upgrade')} <b>+${n1(out(lvl + 1) - out(lvl))} ${t('zen/sec')}${tapPart}</b>${x2} ${t('for {n}', { n: zen(cost) })}</button>
        <div class="card-small">${t('Now {a} zen/sec, next {b}', { a: n1(out(lvl)), b: n1(out(lvl + 1)) })}</div>`;
      // Several levels at once: up to the next ×2, and as far as the zen in hand goes.
      const toMs = G.upgradeCostTo(s, kind, id, to), max = G.maxUpgrade(s, kind, id);
      const multi = [];
      if (to > lvl + 1) multi.push(`<button class="btn-up ${s.zen >= toMs ? 'gold' : 'locked'}" data-upto="${kind}:${id}:${to}">${s.zen >= toMs ? '' : LOCK}${t('To Lv {n}', { n: to })} <span class="x2">×2</span><small>${zen(toMs)}</small></button>`);
      if (max.to > lvl + 1 && max.to !== to) multi.push(`<button class="btn-up gold" data-upto="${kind}:${id}:${max.to}">${t('All in: Lv {n}', { n: max.to })}<small>${zen(max.cost)}</small></button>`);
      if (multi.length) up += `<div class="up-multi">${multi.join('')}</div>`;
    }
    const k = kind === 'vessel' ? 'teaware' : 'cup';
    return `<div class="card">
      <button class="back" data-back>‹ ${t('Back')}</button>
      <div class="card-art">${big}</div>
      <div class="card-name">${tc(it.name)}${lvl ? ` <span class="lv">${t('Lv {n}', { n: lvl })}</span>` : ''}</div>
      ${SUITS[id] ? `<div class="card-sub">${t(SUITS[id])}</div>` : ''}
      <p class="card-story">${tc(it.story || it.fact)}</p>
      <div class="card-effect">${effectText(k, it, lvl)}</div>
      <div class="card-small">${kind === 'vessel' ? t('Earns in full on the table, half in the cabinet. Darker with each level.') : t('Earns all the time, on the table or not.')}</div>
      ${up}
      <div class="card-buy">${button(s, k, it, new Set(), null)}</div>
    </div>`;
  }

  // ------------------------------------------------------------ which cup makes way

  function placeChoice(s, cupId) {
    const c = BY_ID.cup[cupId];
    return `<div class="card">
      <div class="card-name">${t('Where does {cup} go?', { cup: tc(c.name) })}</div>
      <p class="card-story">${t('No room on the table. Which cup goes?')}</p>
      <div class="places">${s.table.map((id, i) => {
        const o = BY_ID.cup[id];
        return `<button class="place" data-place="${i}">${A.cupSVG(o, { liquor: null, ms: G.cupMilestones(s, id) }, 64)}<b>${tc(o.name)}</b><span>${t('{n} zen/sec', { n: n1(o.zps * G.upgradeMultiplier(G.upgradeLevel(s, 'cup', id))) })}</span></button>`;
      }).join('')}</div>
      <p class="card-small">${t('It stays in your collection and keeps earning.')}</p>
      <button class="secondary" data-back>${t('Not now')}</button>
    </div>`;
  }

  // ------------------------------------------------------------ actions

  /** The cat's bubble at the top of the sheet says something else for a few seconds. */
  let catTimer = null;
  function catSays(text) {
    const b = el.querySelector('.sh-line');
    if (!b) return;
    const was = b.textContent;
    b.textContent = text; b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
    clearTimeout(catTimer);
    catTimer = setTimeout(() => { if (b.isConnected) b.textContent = was; }, 3200);
  }

  function buy(kind, id) {
    const s = st();
    const it = G.item(kind, id);
    if (s.zen < G.priceOf(it)) { P.haptic('warning'); catSays(pickLine(CAT.notYet, lang)); return; }
    const before = { slots: [...s.slots], vessel: s.vessel, teaware: [...s.teaware] };
    const r = G.buy(s, kind, id, Date.now(), { slot: kind === 'tea' ? pickedSlot : null });
    if (!r.ok) return;
    S.coin(); P.haptic('success');
    ctx.save();
    if (kind === 'cup') {
      if (r.needsPlace) { view = { place: id }; draw(); return; }
      ctx.close();
      ctx.renderScene(); ctx.renderHUD();
      ctx.glowCup(s.table.indexOf(id));
      return;
    }
    // Tea and teaware come by parcel, carried up by the cat; the table waits for it.
    SC.holdTable(before);
    ctx.close();
    deliver(ctx, kind, id, r);
  }

  function use(kind, id) {
    const s = st();
    if (kind === 'teaware') G.useVessel(s, id);
    else if (kind === 'tea') G.setTeaSlot(s, Math.min(pickedSlot, G.teaSlots(s) - 1), id);
    else if (kind === 'cup') {
      const empty = s.table.indexOf(null);
      if (empty >= 0) G.placeCup(s, id, empty);
      else { view = { place: id }; draw(); return; }
    }
    P.haptic('light');
    ctx.save(); ctx.renderScene(); ctx.renderHUD();
    draw();
  }

  el.onclick = (e) => {
    const b = e.target.closest('button, [data-card]');
    if (!b) return;
    if (b.dataset.close != null) { ctx.close(); return; }
    if (b.dataset.greenhouse != null) { ctx.openSheet('greenhouse'); return; }
    if (b.dataset.kiln != null) { ctx.openSheet('kiln'); return; }
    if (b.dataset.try) { const [k, id] = b.dataset.try.split(':'); tryOn(ctx, k, id); return; }
    if (b.dataset.tab) { tab = b.dataset.tab; view = null; draw(); return; }
    if (b.dataset.need) {
      tab = 'teaware'; view = null; draw();
      const r = el.querySelector(`[data-row="${b.dataset.need}"]`), body = el.querySelector('#shBody');
      if (r && body) { body.scrollTop = r.offsetTop - body.offsetTop - 60; r.classList.add('flash'); }
      return;
    }
    if (b.dataset.room != null) { ctx.openSheet('collection'); return; }
    if (b.dataset.back != null) { view = null; draw(); return; }
    if (b.dataset.slot) { pickedSlot = Number(b.dataset.slot); P.haptic('light'); draw(); return; }
    if (b.dataset.buy) { const [k, id] = b.dataset.buy.split(':'); buy(k, id); return; }
    if (b.dataset.use) { const [k, id] = b.dataset.use.split(':'); use(k, id); return; }
    if (b.dataset.upgrade || b.dataset.upto) {
      const [k, id, to] = (b.dataset.upgrade || b.dataset.upto).split(':');
      const r = to ? G.upgradeTo(st(), k, id, Number(to)) : G.upgrade(st(), k, id);
      if (!r.ok) { P.haptic('warning'); ctx.toast(r.reason === 'max' ? t('Top level') : t('Not enough zen yet')); return; }
      ctx.save(); ctx.renderScene(); ctx.renderHUD(); draw();
      if (r.milestone) {
        // A milestone: the chime that rises, a stronger haptic, the art flares and a line says what changed.
        S.arpeggio(); P.haptic('heavy');
        el.querySelector('.card-art')?.classList.add('ms-flare');
        const it = k === 'vessel' ? BY_ID.teaware[id] : BY_ID.cup[id];
        ctx.toast(t('{name}, Lv {n}: earns twice as much!', { name: tc(it.name), n: r.lvl }), 3200, { top: true });
      } else if (to) {
        S.upgrade(); P.haptic('success');
        const it = k === 'vessel' ? BY_ID.teaware[id] : BY_ID.cup[id];
        ctx.toast(t('{name}: Lv {a} → {b}', { name: tc(it.name), a: r.from, b: r.lvl }), 2600, { top: true });
      } else { S.upgrade(); P.haptic('success'); }
      return;
    }
    if (b.dataset.place) {
      G.placeCup(st(), view.place, Number(b.dataset.place));
      const place = Number(b.dataset.place);
      view = null; ctx.save(); ctx.close(); ctx.renderScene(); ctx.renderHUD(); ctx.glowCup(place);
      return;
    }
    if (b.dataset.card) { const [k, id] = b.dataset.card.split(':'); view = { card: [k, id] }; draw(); el.querySelector('#shBody').scrollTop = 0; }
  };

  // Long-press a slot to take its tea off the table.
  let press = null;
  el.onpointerdown = (e) => {
    const b = e.target.closest('[data-slot]');
    if (!b) return;
    press = setTimeout(() => {
      const i = Number(b.dataset.slot);
      if (st().slots[i]) { G.setTeaSlot(st(), i, null); P.haptic('medium'); ctx.save(); ctx.renderScene(); ctx.renderHUD(); draw(); }
    }, 600);
  };
  el.onpointerup = el.onpointercancel = () => clearTimeout(press);

  draw();
  const tick = setInterval(() => { const z = el.querySelector('.sh-zen .zen-n'); if (z) z.textContent = zen(st().zen); }, 1000);
  return () => { clearInterval(tick); el.onclick = el.onpointerdown = el.onpointerup = el.onpointercancel = null; };
}

function pickFrom(list) { return list[Math.floor(Math.random() * list.length)]; }
const cap = (s) => s[0].toUpperCase() + s.slice(1);
export { cap, LOCK, COIN };
void isRu;
