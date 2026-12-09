// The greenhouse (Dec 9, 2026; the user's call after the experts' second panel: a screen of its own, not a
// place). Full screen over the game, like "My collection": the garden through the glass (js/art/greenhouse.js),
// and every plant the player has, standing at once on the bench and a two-board étagère (the user's second call:
// one plant at a time in a swiped track lagged and flew through every plant between; plants not owned aren't
// shown at all, not even as shadows). Tapping a plant brings the camera in on it (a CSS transform on the whole
// view, so nothing is redrawn) and its card comes up underneath: tier, bonus, drops to bloom, fact, one thing to
// do; arrows go round the plants, a tap on the glass goes back. Below the view: the watering can, which waters
// every plant not yet in bloom once a day as the drop on the deck does, and how many plants are still in the shop.
import * as G from '../core/game.js';
import { PLANTS } from '../core/catalog.js';
import * as A from '../art/art.js';
import { greenhouseBackdrop, VIEWBOX, SPOTS } from '../art/greenhouse.js';
import { t, tc, plural, isRu } from '../i18n.js';
import * as P from '../platform.js';
import * as S from '../sound.js';
import { plantEffect, tryOn, comfortUp } from './decor.js';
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

/** The plants on view, each in its spot: the player's own, in catalogue order, filling SPOTS in turn. */
const placed = (s) => LIST.filter((p) => G.owns(s, 'plant', p.id)).slice(0, SPOTS.length).map((p, i) => ({ p, spot: SPOTS[i] }));

/**
 * Every plant on view, back row first, as one SVG over the backdrop in the same box. Each stands in a warm pool
 * of light on its board (brighter at night, the user's call: "light from above, so they glow at night too"), with
 * a golden glow and two sparks in bloom, and a soft-light wash over the whole étagère. Nothing moves but the
 * plant the camera is on (.live), so twelve detailed plants cost nothing while still.
 */
function plantsLayer(s, night, list) {
  const a = night ? 1 : 0.8;
  let g = `<defs><radialGradient id="ghPool"><stop offset="0" stop-color="#FFE7B0" stop-opacity="${0.8 * a}"/><stop offset="1" stop-color="#FFE7B0" stop-opacity="0"/></radialGradient>
    <radialGradient id="ghGlow"><stop offset="0" stop-color="#FFE29A" stop-opacity="0.6"/><stop offset="0.55" stop-color="#FFE29A" stop-opacity="0.2"/><stop offset="1" stop-color="#FFE29A" stop-opacity="0"/></radialGradient>
    <radialGradient id="ghWash" cx="0.5" cy="0.35" r="0.65"><stop offset="0" stop-color="#FFE9B8" stop-opacity="${0.55 * a}"/><stop offset="1" stop-color="#FFE0A0" stop-opacity="0"/></radialGradient></defs>`;
  for (const { p, spot: { x, y, k } } of [...list].sort((m, n) => m.spot.y - n.spot.y)) {
    const here = s.deco.plant === p.id, bloom = G.blooming(s, p.id);
    const pot = here ? s.deco.pot : p.board;
    g += `<g class="gh-p" data-id="${p.id}" role="button" tabindex="0" aria-label="${tc(p.name)}">`;
    g += `<ellipse cx="${x}" cy="${y - 1}" rx="${52 * k}" ry="${8 * k}" fill="url(#ghPool)" style="mix-blend-mode:screen"/>`;
    if (bloom) g += `<ellipse cx="${x}" cy="${y - 62 * k}" rx="${60 * k}" ry="${64 * k}" fill="url(#ghGlow)"/>`;
    g += `<svg x="${x - 50 * k}" y="${y - 118 * k}" width="${100 * k}" height="${120 * k}" viewBox="0 0 100 120" overflow="visible">${A.potShapes(pot, p.id)}<g class="gh-sway"><g class="gh-sway2">${A.plantShapes(p.id)}</g></g></svg>`;
    if (bloom) g += spark(x - 30 * k, y - 96 * k, 5 * k) + spark(x + 28 * k, y - 76 * k, 4 * k);
    g += `<rect x="${x - 44 * k}" y="${y - 114 * k}" width="${88 * k}" height="${114 * k}" fill="transparent"/></g>`;
  }
  if (list.length) g += '<ellipse cx="195" cy="250" rx="215" ry="150" fill="url(#ghWash)" style="mix-blend-mode:soft-light" pointer-events="none"/>';
  return `<svg viewBox="${VIEWBOX}" preserveAspectRatio="xMidYMax slice">${g}</svg>`;
}

/** Half the plant's bonus, as its line reads: what it gives in bloom when it's not in the room. */
const halfEffect = (p) => plantEffect({ bonus: [p.bonus[0], String(Math.round(p.bonus[1] * G.BLOOM_SHARE * 10) / 10).replace('.', isRu ? ',' : '.')] });

/** The card under the view for the plant the camera is on. */
function panel(s, p) {
  const here = s.deco.plant === p.id, bloom = G.blooming(s, p.id);
  const need = G.bloomAt(p), got = Math.min(need, G.waterings(s, p.id));
  let bloomRow = '';
  if (p.bonus) {
    const drops = Array.from({ length: need }, (_, i) => DROP(i < got)).join('');
    const line = bloom ? t('In bloom: {x} off the deck too', { x: halfEffect(p) })
      : t('Watered {n} / {m}. In bloom: {x} off the deck too', { n: got, m: need, x: halfEffect(p) });
    bloomRow = `<div class="gh-bloom${bloom ? ' on' : ''}"><span class="gh-drops">${bloom ? '✦' : drops}</span><span>${line}</span></div>`;
  }
  const action = here ? `<div class="pc-here">${t('In Bun’s room')}</div><button class="pc-change" data-pot>${t('Change pot')}</button>`
    : `<button class="pc-change filled" data-room>${t('Put in Bun’s room')}</button>`;
  return `<div class="gh-kicker ${p.tier}">${t(cap(p.tier))}</div>
    <div class="gh-name">${tc(p.name)}</div>
    ${p.bonus ? `<div class="gh-effect">${plantEffect(p)}${here ? '' : ` <small>${t('in Bun’s room')}</small>`}</div>` : ''}
    ${bloomRow}
    <p class="gh-fact">${tc(p.fact)}</p>
    <div class="pc-buttons">${action}</div>`;
}

/** Under the view with no plant picked: the watering can and how many plants are still to find. */
function overview(s, list) {
  const now = Date.now(), can0 = G.canWater(s, now), thirsty = G.thirsty(s).length;
  const missing = LIST.length - list.length;
  const water = thirsty || can0 ? `<button class="gh-water${can0 ? ' ready' : ''}" data-water${can0 ? '' : ' disabled'}>${CAN}
      <span><b>${can0 ? t('Water the plants') : t('Watered today. Again tomorrow.')}</b><small>${t('Once a day, every plant not in bloom yet')}</small></span></button>` : '';
  const more = missing ? `<button class="gh-more" data-more>${t('{n} more {u} in the shop', { n: missing, u: plural(missing, ['plant', 'plants'], ['растение', 'растения', 'растений']) })} ›</button>`
    : `<div class="gh-all">${t('Every plant is here.')}</div>`;
  return `<p class="gh-hint">${list.length ? t('Tap a plant to see it up close.') : t('No plants here yet.')}</p>${water}${more}`;
}

export function greenhouseSheet(el, ctx, arg = {}) {
  const s = ctx.state;
  const night = ctx.isNight();
  let list = placed(s);
  let focus = null;   // index in list of the plant the camera is on
  el.innerHTML = `<div class="gh-room${night ? ' night' : ''}">
    <div class="gh-stage">
      <div class="gh-world"><div class="gh-back">${greenhouseBackdrop(night)}</div><div class="gh-plants"></div></div>
      <div class="gh-head"><div><div class="cl-title">${t('Greenhouse')}</div><div class="cl-count gh-count"></div></div>
        <button class="cl-close" data-close aria-label="${t('Close')}">${X}</button></div>
      <button class="gh-step prev" data-step="-1" aria-label="${t('Previous plant')}">${CHEVRON('M10 3 L5 8 L10 13')}</button>
      <button class="gh-step next" data-step="1" aria-label="${t('Next plant')}">${CHEVRON('M6 3 L11 8 L6 13')}</button>
    </div>
    <div class="gh-floor"></div>
  </div>`;
  const stage = el.querySelector('.gh-stage'), world = el.querySelector('.gh-world');
  const layer = el.querySelector('.gh-plants'), floor = el.querySelector('.gh-floor');

  const drawPlants = () => {
    list = placed(s);
    layer.innerHTML = plantsLayer(s, night, list);
    el.querySelector('.gh-count').textContent = t('{a} of {b} plants', { a: list.length, b: LIST.length });
  };
  const drawFloor = () => {
    const p = focus != null && list[focus].p;
    floor.innerHTML = p ? `<button class="gh-out" data-out>‹ ${t('All plants')}</button>${panel(s, p)}` : overview(s, list);
    floor.scrollTop = 0;
    stage.classList.toggle('zoomed', !!p);
    // The plant the camera is on moves; the ones standing in front of it step back, so it shows whole.
    const y = p && list[focus].spot.y;
    layer.querySelectorAll('.gh-p').forEach((g) => {
      const q = list.find((m) => m.p.id === g.dataset.id);
      g.classList.toggle('live', !!p && q.p.id === p.id);
      g.classList.toggle('veil', !!p && q.spot.y > y);
    });
  };
  /** The camera: the whole view scaled about the plant, kept inside the stage so no edge shows. */
  const aim = () => {
    if (focus == null) { world.style.transform = ''; return; }
    const { x, y, k } = list[focus].spot;
    const W = stage.clientWidth, H = stage.clientHeight;
    const u = Math.max(W / 390, H / 510), ox = (W - 390 * u) / 2, oy = H - 510 * u;
    const px = ox + x * u, py = oy + (y - 58 * k + 90) * u;
    const Z = Math.min(3, Math.max(1.5, (H * 0.56) / (120 * k * u)));
    const tx = Math.min(0, Math.max(W - Z * W, W / 2 - Z * px));
    const ty = Math.min(0, Math.max(H - Z * H, H * 0.54 - Z * py));
    world.style.transform = `translate(${tx}px, ${ty}px) scale(${Z})`;
  };
  const look = (i) => {
    focus = i == null || !list.length ? null : (i + list.length) % list.length;
    aim(); drawFloor();
  };

  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) {
      const g = e.target.closest('.gh-p');
      if (g) { const i = list.findIndex((q) => q.p.id === g.dataset.id); if (i !== focus) { P.haptic('light'); look(i); } return; }
      if (focus != null && e.target.closest('.gh-world')) look(null);
      return;
    }
    if (b.dataset.close != null) { ctx.close(); return; }
    if (b.dataset.out != null) { look(null); return; }
    if (b.dataset.step) { P.haptic('light'); look(focus + +b.dataset.step); return; }
    if (b.dataset.more != null) { ctx.openShop('decor'); return; }
    if (b.dataset.water != null) {
      const watered = G.thirsty(s).map((q) => q.id);
      if (!ctx.water()) return;
      // Drops onto each plant that was watered, wherever it stands on screen.
      const box = stage.getBoundingClientRect();
      layer.querySelectorAll('.gh-p').forEach((g) => {
        if (!watered.includes(g.dataset.id)) return;
        const r = g.getBoundingClientRect();
        for (let i = 0; i < 4; i++) {
          const d = document.createElement('div');
          d.className = 'water-fall';
          d.style.left = `${r.left - box.left + r.width * (0.3 + Math.random() * 0.4)}px`;
          d.style.top = `${r.top - box.top + r.height * (0.1 + Math.random() * 0.2)}px`;
          d.style.animationDelay = `${i * 0.08}s`;
          stage.append(d);
          setTimeout(() => d.remove(), 1800);
        }
      });
      drawPlants(); drawFloor();
      return;
    }
    const p = focus != null && list[focus].p;
    if (!p) return;
    if (b.dataset.room != null) {
      const before = G.comfort(s).level;
      G.useDecor(s, 'plant', p.id);
      P.haptic('light'); S.clink();
      ctx.save(); ctx.render();
      comfortUp(ctx, before);
      drawPlants(); drawFloor();
      return;
    }
    if (b.dataset.pot != null) tryOn(ctx, 'pot', s.deco.pot);
  };
  el.onkeydown = (e) => {
    const g = e.target.closest?.('.gh-p');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); look(list.findIndex((q) => q.p.id === g.dataset.id)); }
  };
  const onResize = () => aim();
  addEventListener('resize', onResize);

  drawPlants();
  // Opened for a plant (from its card): straight in on it, with no flight.
  const start = arg.id ? list.findIndex((q) => q.p.id === arg.id) : -1;
  if (start >= 0) {
    world.style.transition = 'none';
    requestAnimationFrame(() => { look(start); requestAnimationFrame(() => { world.style.transition = ''; }); });
  } else drawFloor();
  return () => { el.onclick = null; el.onkeydown = null; removeEventListener('resize', onResize); };
}
