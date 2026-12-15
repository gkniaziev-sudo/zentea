// "My collection", as iOS Shop/CollectionRoom.swift: a quiet room with a tea cabinet over the shop,
// from the last button of its tab row. Shelves for Cups, Teapots and gaiwans, Teas, Chaban trays and
// Tea tables, and a count of pieces. Niches with something in them are lit warmly from above, with a
// jade dot if it's on the table and a level badge if it's upgraded; vessels show their patina. What
// isn't collected yet stands as a dark shape in an unlit niche, without a name, and can't be opened.
// Tapping a piece shows it close up, large, in a pool of light that breathes over 7 s with soft rays
// turning once in 90 s, with its story, effect and status, and arrows through everything owned. Dust
// drifts up through the room. Reduce Motion: no rays, the light only fades, dust fades in place.
import * as G from '../core/game.js';
import { VESSELS, CUPS, TEAS, TRAYS, TABLES, SUITS } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, tc, rate } from '../i18n.js';
import * as P from '../platform.js';
import { effectText } from './shop.js';
import { kilnPotSVG } from '../art/kiln.js';
import { CLAYS as KCLAYS } from '../core/kiln.js';
import { potName } from './kiln.js';


/** Everything, from what's saved. Read once on opening: nothing here changes while looking. */
function shelves(s) {
  const chaban = s.teaware.includes('chaban');
  const teas = TEAS.map((tea, i) => ({
    id: `tea.${tea.id}`, art: (w) => A.jarSVG(tea, { size: w }), wide: 0.62, name: tc(tea.name),
    kicker: t('No. {n} · {style}', { n: i + 1, style: tc(tea.style) }), subtitle: tc(tea.region), story: tc(tea.story),
    effect: effectText('tea', tea), onTable: s.slots.includes(tea.id), owned: s.teas.includes(tea.id),
  }));
  const cups = CUPS.map((cup) => {
    const level = G.upgradeLevel(s, 'cup', cup.id);
    return {
      id: `cup.${cup.id}`, art: (w) => A.cupSVG(cup, { liquor: null, ms: G.milestonesReached(level) }, w), wide: 1, name: tc(cup.name),
      kicker: t('Cup'), subtitle: tc(cup.material), story: tc(cup.fact),
      effect: t('+{n} zen/sec', { n: rate(cup.zps * G.upgradeMultiplier(level)) }),
      level, onTable: s.table.includes(cup.id), owned: s.cups.includes(cup.id),
    };
  });
  const vessels = VESSELS.map((v) => {
    const level = G.upgradeLevel(s, 'vessel', v.id), k = G.upgradeMultiplier(level);
    return {
      id: `ware.${v.id}`, art: (w) => A.vesselSVG(v, G.patina(level), v.art.teapot ? w * 1.2 : w), wide: 1, name: tc(v.name),
      kicker: t('Vessel'), subtitle: t(SUITS[v.id] || ''), story: tc(v.story),
      effect: t('+{a} zen/sec, +{b} per tap', { a: rate(v.zps * k), b: rate(v.tap * k) }),
      level, onTable: s.vessel === v.id, owned: s.teaware.includes(v.id),
    };
  });
  const flat = (kind, list, kicker, subtitle) => list.map((it) => ({
    id: `${kind}.${it.id}`, art: (w) => A.furnitureSVG(kind, it.id, w), flat: true, name: tc(it.name),
    kicker: t(kicker), subtitle: t(subtitle), story: tc(it.fact || ''),
    onTable: (kind === 'table' || chaban) && s.deco[kind] === it.id,
    owned: (kind === 'table' || chaban) && G.owns(s, kind, it.id),
  }));
  const own = (s.kiln?.pots || []).map((p) => ({
    id: `kiln.${p.id}`, art: (w) => kilnPotSVG(p, w * 1.2), wide: 1, name: potName(p),
    kicker: t('Made in your kiln'), subtitle: t(KCLAYS[p.clay]?.name || ''),
    story: `${p.kind === 'cup' ? t('Tea bowl no. {n}', { n: p.no }) : t('Teapot no. {n}', { n: p.no })}. ${p.surprise ? t('The kiln played a joke on it, and it came out prettier.') : t('Built, decorated and fired on your own bench.')}`,
    onTable: s.kiln.look === p.id || (s.kiln.cupLooks || []).includes(p.id), owned: true,
  }));
  return [
    ...(own.length ? [{ title: t('Your own teapots'), columns: 3, pieces: own, own: true }] : []),
    { title: t('Cups'), columns: 3, pieces: cups, set: true },
    { title: t('Teapots and gaiwans'), columns: 3, pieces: vessels, set: true },
    { title: t('Teas'), columns: 3, pieces: teas, set: true },
    { title: t('Chaban trays'), columns: 2, pieces: flat('tray', TRAYS, 'Chaban tray', 'On the tea table') },
    { title: t('Tea tables'), columns: 2, pieces: flat('table', TABLES, 'Tea table', 'In front of Bun') },
  ];
}

const X = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 3.5 L12.5 12.5 M12.5 3.5 L3.5 12.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const CHEVRON = (d) => `<svg viewBox="0 0 16 16" width="17" height="17" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function niche(p, wide) {
  const art = p.art(p.flat ? 130 : wide ? 120 : 72 * (p.wide || 1));
  const label = p.owned ? `${p.name}${p.level > 0 ? t(', level {n}', { n: p.level }) : ''}${p.onTable ? t(', on the table') : ''}` : t('Not collected yet');
  return `<button class="cl-niche${p.owned ? ' owned' : ''}${p.flat ? ' flat' : ''}" ${p.owned ? `data-piece="${p.id}"` : 'disabled'} aria-label="${label}">
    <span class="cl-art">${art}</span>
    <span class="cl-name">${p.owned ? p.name : '&nbsp;'}</span>
    ${p.onTable ? '<span class="cl-dot"></span>' : ''}${p.level > 0 ? `<span class="cl-lv">${p.level}</span>` : ''}
  </button>`;
}

/** The room. Closing it goes back to the shop, as it opened over it. */
export function collectionSheet(el, ctx) {
  const all = shelves(ctx.state);
  const pieces = all.filter((sh) => !sh.own).flatMap((sh) => sh.pieces);
  const owned = all.flatMap((sh) => sh.pieces).filter((p) => p.owned);
  const dust = Array.from({ length: 26 }, (_, i) => {
    const r = (k) => { const x = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    return `<span style="left:${(r(53) * 100).toFixed(1)}%;--d:${(40 + 40 * r(51)).toFixed(1)}s;--o:${(-r(52) * 80).toFixed(1)}s;--g:${(5 + 4 * r(52)).toFixed(1)}s;--s:${(1.6 + 2.2 * r(52)).toFixed(1)}px;--w:${(11 + (i % 7))}s;--y:${(r(52) * 100).toFixed(1)}%"></span>`;
  }).join('');
  el.innerHTML = `<div class="cl-room">
      <div class="cl-head"><div><div class="cl-title">${t('My collection')}</div>
        <div class="cl-count">${t('{a} of {b} pieces', { a: owned.length, b: pieces.length })}</div></div>
        <button class="cl-close" data-close aria-label="${t('Close')}">${X}</button></div>
      <div class="cl-scroll">${all.map((sh) => {
        const got = sh.pieces.filter((p) => p.owned).length;
        if (sh.own) return `<section class="cl-shelf"><div class="cl-shelf-head"><span>${sh.title}</span><span class="cl-shelf-n">${got}</span></div>
          <div class="cl-grid c3">${sh.pieces.map((p) => niche(p, false)).join('')}</div></section>`;
        // A whole collection adds 5% to all zen (game.js SETS): said under the shelf's name, gold once done.
        const whole = sh.set ? `<div class="cl-set${got === sh.pieces.length ? ' done' : ''}">${got === sh.pieces.length ? t('Whole collection: all zen +{n}%', { n: Math.round(G.SET_BONUS * 100) }) : t('Collect them all: all zen +{n}%', { n: Math.round(G.SET_BONUS * 100) })}</div>` : '';
        return `<section class="cl-shelf"><div class="cl-shelf-head"><span>${sh.title}</span><span class="cl-shelf-n" aria-label="${t('{a} of {b} collected', { a: got, b: sh.pieces.length })}">${got} / ${sh.pieces.length}</span></div>${whole}
          <div class="cl-grid c${sh.columns}">${sh.pieces.map((p) => niche(p, sh.columns === 2)).join('')}</div></section>`;
      }).join('')}</div>
      <div class="cl-dust" aria-hidden="true">${dust}</div>
      <div class="cl-close-up" hidden></div>
    </div>`;
  const up = el.querySelector('.cl-close-up');

  const show = (id) => {
    const i = owned.findIndex((p) => p.id === id);
    const p = owned[i];
    const w = p.flat ? 310 : p.id.startsWith('tea.') ? 150 : p.id.startsWith('cup.') ? 220 : p.id.startsWith('kiln.') ? 250 : 210;
    up.innerHTML = `<div class="cu-top"><button class="cl-close" data-back aria-label="${t('Back to the cabinet')}">${X}</button></div>
      <div class="cu-stage${p.flat ? ' flat' : ''}"><div class="cu-light"></div><div class="cu-rays"></div><div class="cu-pool"></div><div class="cu-art">${p.art(w)}</div></div>
      <div class="cu-text"><div class="cu-kicker">${p.kicker}</div><div class="cu-name">${p.name}</div><div class="cu-sub">${p.subtitle}</div>
        <p class="cu-story">${p.story}</p>${p.effect ? `<div class="cu-effect">${p.effect}</div>` : ''}
        <div class="cu-chips">${p.level > 0 ? `<span class="chip gold">${t('Lv {n}', { n: p.level })}</span>` : ''}${p.onTable ? `<span class="chip jade">${t('On the table')}</span>` : ''}</div></div>
      <div class="cu-steps"><button data-step="-1" aria-label="${t('Previous piece')}">${CHEVRON('M10 3 L5 8 L10 13')}</button>
        <span>${i + 1} / ${owned.length}</span><button data-step="1" aria-label="${t('Next piece')}">${CHEVRON('M6 3 L11 8 L6 13')}</button></div>`;
    up.dataset.index = i;
    up.hidden = false;
    up.classList.remove('in'); void up.offsetWidth; up.classList.add('in');
  };

  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) { if (!up.hidden && e.target === up) up.hidden = true; return; }
    if (b.dataset.close != null) { ctx.openShop('teaware'); return; }
    if (b.dataset.back != null) { up.hidden = true; return; }
    if (b.dataset.piece) { P.haptic('light'); show(b.dataset.piece); return; }
    if (b.dataset.step) {
      const i = (+up.dataset.index + +b.dataset.step + owned.length) % owned.length;
      P.haptic('light');
      show(owned[i].id);
    }
  };
  return () => { el.onclick = null; };
}
