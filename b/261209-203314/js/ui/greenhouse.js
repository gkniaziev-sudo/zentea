// The greenhouse (Dec 9, 2026; the user's call after the experts' second panel: a screen of its own, not a
// place, "a collection of plants, but larger", with room to grow into plant upgrades). Full screen over the
// game, like "My collection": the garden through the glass (js/art/greenhouse.js) and one plant at a time
// standing large on a rosewood stand, swiped through or picked from the row of twelve below. Owned plants in
// colour, the room's one in its own pot; the rest dim on the stand, and as an empty pot in the row (a dark
// shape read as a reproach, the playtester's note). Under the row: its tier, bonus, how far from bloom (one drop
// per watering), its fact and one thing to do. The watering can on the bench waters every plant not yet in
// bloom, once a day, as the drop on the deck does. Opened by tapping the plant on the deck.
import * as G from '../core/game.js';
import { PLANTS, BY_ID } from '../core/catalog.js';
import * as A from '../art/art.js';
import { greenhouseBackdrop, VIEWBOX, STAND } from '../art/greenhouse.js';
import { t, tc, zen } from '../i18n.js';
import * as P from '../platform.js';
import * as S from '../sound.js';
import { plantEffect, tryOn, friendGift, comfortUp } from './decor.js';
import { cap } from './shop.js';

const LIST = PLANTS.filter((p) => p.id !== 'none');
const X = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 3.5 L12.5 12.5 M12.5 3.5 L3.5 12.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const CHEVRON = (d) => `<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const DROP = (on) => `<svg viewBox="0 0 12 14" width="11" height="13" aria-hidden="true"><path d="M6 1 C6 1 1.5 6.4 1.5 9 a4.5 4.5 0 0 0 9 0 C10.5 6.4 6 1 6 1Z" fill="${on ? '#7CC4E8' : 'none'}" stroke="${on ? '#7CC4E8' : 'rgba(244,223,192,0.35)'}" stroke-width="1.3"/></svg>`;
// A copper watering can, its spout to the right.
const CAN = `<svg viewBox="0 0 64 48" width="58" height="44" aria-hidden="true">
  <path d="M14 18 C14 14 18 12 30 12 C42 12 46 14 46 18 L44 40 C44 43 40 44 30 44 C20 44 16 43 16 40Z" fill="#B8703E"/>
  <path d="M18 18 C18 15 22 14 26 14 L24 42 C20 42 18 41 18 40Z" fill="#E0A06A" opacity="0.7"/>
  <path d="M44 22 L58 12 L60 14 L46 28Z" fill="#A0602E"/><ellipse cx="59" cy="12.6" rx="3.4" ry="2.2" fill="#C8804A" transform="rotate(-36 59 12.6)"/>
  <path d="M14 20 C4 20 4 34 15 34" fill="none" stroke="#8E5226" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M22 12 C22 4 38 4 38 12" fill="none" stroke="#8E5226" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="30" cy="18" rx="16" ry="3" fill="#7A4420" opacity="0.5"/></svg>`;

const spark = (x, y, r) => `<path d="M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r}Z" fill="#FFF4C8"/>`;

/** One plant on the stand, in the backdrop's box, so it lines up with the stand at any screen size. */
/** A beam of warm light from the glass roof onto the stand (the user's call: "light from above on the plants, so
 *  they glow at night too"): a soft cone behind the plant, a pool on the stand, and a soft-light wash over the
 *  plant's crown, brighter at night. Static, blurred once. */
function beam(night, front) {
  const a = night ? 1 : 0.85, x = STAND.x, top = -90, y = STAND.y;
  if (front) {
    return `<defs><radialGradient id="ghsWash" cx="0.5" cy="0.15" r="0.75"><stop offset="0" stop-color="#FFE9B8" stop-opacity="${0.75 * a}"/><stop offset="0.6" stop-color="#FFE0A0" stop-opacity="${0.25 * a}"/><stop offset="1" stop-color="#FFE0A0" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="${x}" cy="${y - 150}" rx="118" ry="165" fill="url(#ghsWash)" style="mix-blend-mode:soft-light"/>`;
  }
  return `<defs><linearGradient id="ghsCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF1CC" stop-opacity="${0.55 * a}"/><stop offset="0.7" stop-color="#FFE3A6" stop-opacity="${0.22 * a}"/><stop offset="1" stop-color="#FFE3A6" stop-opacity="${0.1 * a}"/></linearGradient>
      <radialGradient id="ghsPool"><stop offset="0" stop-color="#FFE7B0" stop-opacity="${0.85 * a}"/><stop offset="1" stop-color="#FFE7B0" stop-opacity="0"/></radialGradient>
      <filter id="ghsSoft" x="-30%" y="-10%" width="160%" height="120%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="9"/></filter></defs>
    <path d="M${x - 34} ${top} L${x + 34} ${top} L${x + 104} ${y + 4} L${x - 104} ${y + 4}Z" fill="url(#ghsCone)" filter="url(#ghsSoft)" style="mix-blend-mode:screen"/>
    <ellipse cx="${x}" cy="${y + 2}" rx="120" ry="16" fill="url(#ghsPool)" style="mix-blend-mode:screen"/>`;
}

function stagePlant(s, p, night) {
  const owned = G.owns(s, 'plant', p.id), here = s.deco.plant === p.id, bloom = owned && G.blooming(s, p.id);
  const pot = here ? s.deco.pot : p.board, k = STAND.k;
  const x = STAND.x - 50 * k, y = STAND.y - 118 * k;
  let g = beam(night, false);
  if (bloom) {
    g += `<defs><radialGradient id="ghsBloom${p.id}"><stop offset="0" stop-color="#FFE29A" stop-opacity="0.7"/><stop offset="0.55" stop-color="#FFE29A" stop-opacity="0.25"/><stop offset="1" stop-color="#FFE6A0" stop-opacity="0"/></radialGradient></defs>`;
    g += `<ellipse cx="${STAND.x}" cy="${STAND.y - 62 * k}" rx="${62 * k}" ry="${66 * k}" fill="url(#ghsBloom${p.id})"/>`;
  }
  g += `<svg class="gh-plantbox${owned ? '' : ' missing'}" x="${x}" y="${y}" width="${100 * k}" height="${120 * k}" viewBox="0 0 100 120" overflow="visible">${A.potShapes(pot, p.id)}<g class="plant-sway"><g class="plant-sway2">${A.plantShapes(p.id)}</g></g></svg>`;
  g += beam(night, true);
  if (bloom) g += [[-44, -150, 7, 3.4], [40, -176, 6, 4.6], [52, -96, 5, 2.8], [-38, -70, 4.4, 5.2], [8, -210, 5, 3.9]].map(([dx, dy, r, d]) => `<g class="tw" style="animation-duration:${d}s">${spark(STAND.x + dx, STAND.y + dy, r)}</g>`).join('');
  return `<svg viewBox="${VIEWBOX}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${g}</svg>`;
}

/** A plant in the row: owned in colour, else its empty board pot. */
function thumb(s, p, i) {
  const owned = G.owns(s, 'plant', p.id);
  const art = owned ? A.plantSVG(p.id, s.deco.plant === p.id ? s.deco.pot : p.board, { size: 40, viewBox: '-6 -8 112 130' })
    : `<svg viewBox="2 76 96 46" width="40" height="19" aria-hidden="true">${A.potShapes(p.board)}</svg>`;
  const marks = (s.deco.plant === p.id ? '<span class="gh-home"></span>' : '') + (owned && G.blooming(s, p.id) ? '<span class="gh-star">✦</span>' : '');
  return `<button class="gh-thumb${owned ? ' owned' : ''}" data-i="${i}" aria-label="${tc(p.name)}${owned ? '' : `, ${t('Not in the collection yet')}`}">${art}${marks}</button>`;
}

/** Half the plant's bonus, as its line reads: what it gives in bloom when it's not in the room. */
const halfEffect = (p) => plantEffect({ bonus: [p.bonus[0], Math.round(p.bonus[1] * G.BLOOM_SHARE * 10) / 10] });

function panel(s, p) {
  const owned = G.owns(s, 'plant', p.id), here = s.deco.plant === p.id, bloom = owned && G.blooming(s, p.id);
  const need = G.bloomAt(p), got = Math.min(need, G.waterings(s, p.id));
  let bloomRow = '';
  if (p.bonus) {
    const drops = Array.from({ length: need }, (_, i) => DROP(owned && i < got)).join('');
    const line = bloom ? t('In bloom: {x} off the deck too', { x: halfEffect(p) })
      : owned ? t('Watered {n} / {m}. In bloom: {x} off the deck too', { n: got, m: need, x: halfEffect(p) })
      : t('Blooms after {n} days of watering', { n: need });
    bloomRow = `<div class="gh-bloom${bloom ? ' on' : ''}"><span class="gh-drops">${bloom ? '✦' : drops}</span><span>${line}</span></div>`;
  }
  let action;
  if (here) action = `<div class="pc-here">${t('In Bun’s room')}</div><button class="pc-change" data-pot>${t('Change pot')}</button>`;
  else if (owned) action = `<button class="pc-change filled" data-room>${t('Put in Bun’s room')}</button>`;
  else if (p.earnedGuest) action = `<p class="pc-gift">${friendGift(s, p.earnedGuest)}</p>`;
  else action = `<button class="pc-change gold" data-try>${t('Try it in the room')} · ${zen(G.priceOf(p))}</button>`;
  return `<div class="gh-kicker ${p.tier}">${t(cap(p.tier))}${owned ? '' : ` · ${t('Not in the collection yet')}`}</div>
    <div class="gh-name">${tc(p.name)}</div>
    ${p.bonus ? `<div class="gh-effect">${plantEffect(p)}${here ? '' : ` <small>${t('in Bun’s room')}</small>`}</div>` : ''}
    ${bloomRow}
    <p class="gh-fact">${tc(p.fact)}</p>
    <div class="pc-buttons">${action}</div>`;
}

export function greenhouseSheet(el, ctx, arg = {}) {
  const s = ctx.state;
  const night = ctx.isNight();
  const start = Math.max(0, LIST.findIndex((p) => p.id === (arg.id || s.deco.plant)));
  let index = start;
  const have = () => LIST.filter((p) => G.owns(s, 'plant', p.id)).length;
  el.innerHTML = `<div class="gh-room${night ? ' night' : ''}">
    <div class="gh-stage">
      <div class="gh-back">${greenhouseBackdrop(night)}</div>
      <div class="gh-track">${LIST.map((p) => `<div class="gh-slide">${stagePlant(s, p, night)}</div>`).join('')}</div>
      <div class="gh-head"><div><div class="cl-title">${t('Greenhouse')}</div><div class="cl-count gh-count"></div></div>
        <button class="cl-close" data-close aria-label="${t('Close')}">${X}</button></div>
      <button class="gh-step prev" data-step="-1" aria-label="${t('Previous plant')}">${CHEVRON('M10 3 L5 8 L10 13')}</button>
      <button class="gh-step next" data-step="1" aria-label="${t('Next plant')}">${CHEVRON('M6 3 L11 8 L6 13')}</button>
      <button class="gh-can" data-water>${CAN}<span class="gh-can-label"></span></button>
    </div>
    <div class="gh-thumbs"></div>
    <div class="gh-panel"></div>
  </div>`;
  const track = el.querySelector('.gh-track'), thumbs = el.querySelector('.gh-thumbs'), info = el.querySelector('.gh-panel');
  const can = el.querySelector('.gh-can');

  const draw = () => {
    const p = LIST[index];
    el.querySelector('.gh-count').textContent = t('{a} of {b} plants', { a: have(), b: LIST.length });
    thumbs.innerHTML = LIST.map((q, i) => thumb(s, q, i)).join('');
    thumbs.children[index].classList.add('on');
    thumbs.children[index].scrollIntoView({ block: 'nearest', inline: 'center' });
    info.innerHTML = panel(s, p);
    const can0 = G.canWater(s, Date.now()), thirsty = G.thirsty(s).length;
    can.hidden = !thirsty && !can0;
    can.classList.toggle('ready', can0);
    can.disabled = !can0;
    can.querySelector('.gh-can-label').textContent = can0 ? t('Water') : t('Tomorrow');
    can.setAttribute('aria-label', can0 ? t('Water the plants') : t('Watered today. Again tomorrow.'));
  };
  const redrawSlide = (i) => { track.children[i].innerHTML = stagePlant(s, LIST[i], night); };
  const go = (i, smooth = true) => {
    index = (i + LIST.length) % LIST.length;
    track.scrollTo({ left: index * track.clientWidth, behavior: smooth ? 'smooth' : 'instant' });
    draw();
  };
  // Swiping moves the index once the track settles on a slide.
  let settle;
  track.addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      const i = Math.round(track.scrollLeft / track.clientWidth);
      if (i !== index) { index = i; P.haptic('light'); draw(); }
    }, 90);
  });

  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.close != null) { ctx.close(); return; }
    if (b.dataset.step) { P.haptic('light'); go(index + +b.dataset.step); return; }
    if (b.dataset.i != null) { P.haptic('light'); go(+b.dataset.i); return; }
    const p = LIST[index];
    if (b.dataset.water != null) {
      const watered = G.thirsty(s).map((q) => q.id);
      if (!ctx.water()) return;
      // Drops from the can's rose onto the plant on the stand, if it was one of those watered.
      if (watered.includes(p.id)) {
        const stage = el.querySelector('.gh-stage');
        for (let i = 0; i < 9; i++) {
          const d = document.createElement('div');
          d.className = 'water-fall gh-fall';
          d.style.left = `${38 + Math.random() * 24}%`; d.style.bottom = `${150 + Math.random() * 90}px`; d.style.animationDelay = `${i * 0.08}s`;
          stage.append(d);
          setTimeout(() => d.remove(), 1800);
        }
      }
      watered.forEach((id) => redrawSlide(LIST.findIndex((q) => q.id === id)));
      draw();
      return;
    }
    if (b.dataset.room != null) {
      const before = G.comfort(s).level;
      G.useDecor(s, 'plant', p.id);
      P.haptic('light'); S.clink();
      ctx.save(); ctx.render();
      comfortUp(ctx, before);
      LIST.forEach((_, i) => redrawSlide(i)); draw();
      return;
    }
    if (b.dataset.pot != null) { tryOn(ctx, 'pot', s.deco.pot); return; }
    if (b.dataset.try != null) tryOn(ctx, 'plant', p.id);
  };
  requestAnimationFrame(() => go(start, false));
  return () => { el.onclick = null; clearTimeout(settle); };
}
