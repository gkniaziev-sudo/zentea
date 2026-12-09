// The player's profile, from the level card (it replaced the journal, whose tiles it keeps): Bun in
// his outfit on his own cushion, rug and tea table, the player's nickname (filtered), the level, the
// stats the player picks (up to six) and a shelf of three pieces they're proud of, with "All" into
// the collection. Ролан's sketch, approved by the user (Dec 2026): "the table, the skin and the
// nick, plus stats", "and you choose what to show". Saved in `s.profile`.
import * as G from '../core/game.js';
import { LEVELS, BY_ID, VESSELS, CUPS, TEAS, ROBES } from '../core/catalog.js';
import * as A from '../art/art.js';
import * as SC from '../scene.js';
import * as PL from '../places.js';
import * as P from '../platform.js';
import { t, tc, zen, plural } from '../i18n.js';
import { nickProblem, tidyNick, NICK_MAX } from '../core/nick.js';
import { streaks } from './misc.js';
import { artFor } from './shop.js';
import { config } from '../config.js';
import { INVITE_PARAM } from '../core/invite.js';
import { kilnPotSVG } from '../art/kiln.js';

export const STAT_MAX = 6;
const DEFAULT_STATS = ['days', 'streak', 'longest', 'taps', 'earned', 'teas'];
const SHELF_MAX = 3;

/** Every stat the player can show: its number and its label. */
function stats(s) {
  const { current, longest } = streaks(s.days);
  const vessels = s.teaware.filter((id) => BY_ID.teaware[id].kind === 'vessel').length;
  return {
    days: [s.days.length, plural(s.days.length, ['day of tea', 'days of tea'], ['день чая', 'дня чая', 'дней чая'])],
    streak: [current, plural(current, ['day in a row', 'days in a row'], ['день подряд', 'дня подряд', 'дней подряд'])],
    longest: [longest, t('longest streak')],
    taps: [zen(s.taps), t('taps on Bun')],
    earned: [zen(s.earned), t('zen earned')],
    teas: [`${s.teas.length}/${TEAS.length}`, t('teas collected')],
    cups: [`${s.cups.length}/${CUPS.length}`, t('cups collected')],
    vessels: [`${vessels}/${VESSELS.length}`, t('teapots and gaiwans')],
    robes: [`${s.robes.length}/${ROBES.length}`, t('robes in the wardrobe')],
    places: [`${PL.PLACES.filter((p) => PL.isOpen(s, p.id)).length}/${PL.PLACES.length}`, t('places open')],
    toad: [s.toadPours, t('cups for the toad')],
    qi: [zen(s.qi), t('qi')],
    comfort: [G.comfort(s).level, t('comfort level')],
  };
}

/** What can stand on the shelf: owned vessels, cups and teas, dearest first. */
function shelfChoices(s) {
  const vessels = s.teaware.map((id) => BY_ID.teaware[id]).filter((v) => v.kind === 'vessel').map((it) => ['vessel', it]);
  const cups = s.cups.map((id) => ['cup', BY_ID.cup[id]]);
  const teas = s.teas.map((id) => ['tea', BY_ID.tea[id]]);
  // Teapots of one's own (the kiln) come first: nothing is dearer than one's own.
  const own = (s.kiln?.pots || []).map((p) => ['kiln', { ...p, name: t('Teapot no. {n}', { n: p.no }), price: Infinity }]);
  return [...own, ...[...vessels, ...cups, ...teas].sort((a, b) => (b[1].price || 0) - (a[1].price || 0))];
}
const keyOf = ([kind, it]) => `${kind}:${it.id}`;

function profileOf(s) {
  const p = s.profile || {};
  const choices = shelfChoices(s).map(keyOf);
  return {
    name: typeof p.name === 'string' && !nickProblem(p.name) ? p.name : null,
    stats: Array.isArray(p.stats) ? p.stats.filter((k) => k in stats(s)).slice(0, STAT_MAX) : DEFAULT_STATS,
    // Until the player picks, the shelf shows the three dearest pieces.
    shelf: Array.isArray(p.shelf) ? p.shelf.filter((k) => choices.includes(k)).slice(0, SHELF_MAX) : choices.slice(0, SHELF_MAX),
  };
}

/** The name to show: the player's own, else their Telegram first name if it passes, else "Bun's friend". */
export function displayName(s) {
  const p = profileOf(s);
  if (p.name) return p.name;
  const tg = tidyNick(P.userName() || '').slice(0, NICK_MAX);
  return tg && !nickProblem(tg) ? tg : t('Bun’s friend');
}

/** Bun on his cushion and rug with his tea table, cropped round him (higher levels zoom out). */
function portrait(s) {
  const robe = BY_ID.robe[s.outfit.robe] || BY_ID.robe.saffron;
  const rest = SC.restingLift(s.qi), up = rest + A.seatLift(s.deco.cushion);
  const cush = `<g transform="${A.cushionOnDeck(s.deco.cushion)}">${A.cushionShapes(s.deco.cushion)}</g>`;
  const bun = A.place(A.bunSVG(robe, s.outfit, { size: 160 }), 120, 514 - up, 150, 140);
  const lip = rest > 18 ? '' : `<defs><clipPath id="pfLip"><path d="${A.seatLip(s.deco.cushion)}"/></clipPath></defs><g clip-path="url(#pfLip)">${cush}</g>`;
  const shadow = rest > 0.5 ? `<ellipse cx="195" cy="646" rx="${Math.max(22, 46 - rest * 0.3)}" ry="6" fill="#1A0F0A" opacity="${Math.max(0.12, 0.3 - rest * 0.002)}"/>` : '';
  const bottom = 756, top = Math.min(484, 490 - up);
  const h = bottom - top, w = h * 320 / 270;
  return `<svg viewBox="${195 - w / 2} ${top} ${w} ${h}" aria-hidden="true">
    <defs><radialGradient id="pfGlow" cx="50%" cy="42%" r="55%"><stop offset="0" stop-color="#F2B652" stop-opacity="0.38"/><stop offset="1" stop-color="#F2B652" stop-opacity="0"/></radialGradient>
      <linearGradient id="pfFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5A3824" stop-opacity="0"/><stop offset="0.35" stop-color="#5A3824" stop-opacity="0.55"/><stop offset="1" stop-color="#3A2417" stop-opacity="0.8"/></linearGradient></defs>
    <rect x="${195 - w / 2}" y="610" width="${w}" height="${bottom - 610}" fill="url(#pfFloor)"/><ellipse cx="195" cy="${600 - up / 2}" rx="${w * 0.48}" ry="${h * 0.46}" fill="url(#pfGlow)"/>
    ${A.rugShapes(s.deco.rug)}${cush}${shadow}${bun}${lip}${SC.tableSVG(s, Date.now(), { look: { ...s.deco } }).replace(' id="toadArt"', '')}</svg>`;
}

const PENCIL = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

export function profileSheet(el, ctx) {
  let editing = false;
  let draft = null;   // while editing: { name, stats, shelf }

  function draw() {
    const s = ctx.state;
    const p = editing ? draft : profileOf(s);
    const lv = G.level(s.qi);
    const all = stats(s);
    const tile = (k) => `<div class="j-tile"><b>${all[k][0]}</b><span>${all[k][1]}</span></div>`;
    const choices = shelfChoices(s);
    const piece = (key) => {
      const [kind, id] = key.split(':');
      if (kind === 'kiln') { const p = s.kiln.pots.find((q) => q.id === id); return `<div class="pf-piece"><div class="pf-piece-art">${kilnPotSVG(p, 54)}</div><span>${t('Teapot no. {n}', { n: p.no })}</span></div>`; }
      const it = kind === 'vessel' ? BY_ID.teaware[id] : BY_ID[kind][id];
      return `<div class="pf-piece"><div class="pf-piece-art">${artFor(kind === 'vessel' ? 'teaware' : kind, it, 54, kind === 'cup' ? G.cupMilestones(s, id) : 0)}</div><span>${tc(it.name)}</span></div>`;
    };
    const head = `<div class="a-head"><div class="a-title">${t('Profile')}</div><button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>`;
    if (!editing) {
      el.innerHTML = `${head}
      <div class="pf-scroll">
        <div class="pf-portrait">${portrait(s)}</div>
        <div class="pf-name"><b>${esc(displayName(s))}</b></div>
        <div class="pf-level"><span>${t(LEVELS[lv].name)}</span> · ${lv + 1 < LEVELS.length ? t('{a} of {b} qi', { a: s.qi, b: LEVELS[lv + 1].qi }) : t('the highest level')}</div>
        <div class="j-grid">${p.stats.map(tile).join('')}</div>
        <div class="pf-shelf-head"><span>${t('My shelf')}</span><button class="pf-all" data-all>${t('All')} ›</button></div>
        <div class="pf-shelf">${p.shelf.length ? p.shelf.map(piece).join('') : `<p class="pf-empty">${t('Buy tea or teaware to put it here.')}</p>`}</div>
        <button class="btn-wide jade pf-invite" data-invite>${t('Invite a friend')}</button>
        <p class="a-caption pf-invite-note">${t('Your friend gets a cup from you when they open the game.')}</p>
        <button class="pf-edit" data-edit>${PENCIL}<span>${t('Edit profile')}</span></button>
        <p class="a-caption">${t('Miss a day, lose nothing.')}</p>
      </div>`;
      return;
    }
    const problem = draft.name ? nickProblem(draft.name) : null;
    const why = { short: 'At least 2 letters.', long: 'Up to 20 characters.', chars: 'Letters, digits, spaces and _ . - only.', rude: 'Pick a kinder name.' }[problem];
    el.innerHTML = `${head}
      <div class="pf-scroll">
        <label class="pf-label" for="pfName">${t('Your name')}</label>
        <input id="pfName" class="pf-input${problem ? ' bad' : ''}" maxlength="${NICK_MAX + 4}" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(draft.name || '')}" placeholder="${esc(displayName({ ...s, profile: {} }))}">
        <div class="pf-hint" id="pfHint">${why ? t(why) : t('Up to 20 characters.')}</div>
        <div class="pf-label">${t('Stats to show')} <span class="pf-count">${draft.stats.length}/${STAT_MAX}</span></div>
        <div class="pf-chips">${Object.keys(all).map((k) => `<button class="pf-chip" data-stat="${k}" aria-pressed="${draft.stats.includes(k)}">${all[k][1]}</button>`).join('')}</div>
        <div class="pf-label">${t('On the shelf')} <span class="pf-count">${draft.shelf.length}/${SHELF_MAX}</span></div>
        <div class="pf-pick">${choices.length ? choices.map((c) => { const k = keyOf(c); const on = draft.shelf.includes(k);
          return `<button class="pf-pick-item" data-piece="${k}" aria-pressed="${on}" aria-label="${esc(c[0] === 'kiln' ? c[1].name : tc(c[1].name))}">${c[0] === 'kiln' ? kilnPotSVG(c[1], 40) : artFor(c[0] === 'vessel' ? 'teaware' : c[0], c[1], 40)}${on ? `<i>${draft.shelf.indexOf(k) + 1}</i>` : ''}</button>`; }).join('') : `<p class="pf-empty">${t('Buy tea or teaware to put it here.')}</p>`}</div>
        <button class="pf-done" data-done ${problem ? 'disabled' : ''}>${t('Done')}</button>
      </div>`;
  }

  function save() {
    const s = ctx.state;
    const name = tidyNick(draft.name);
    s.profile = { name: name && !nickProblem(name) ? name : null, stats: draft.stats, shelf: draft.shelf };
    ctx.save();
  }

  draw();
  el.oninput = (e) => {
    if (e.target.id !== 'pfName') return;
    draft.name = e.target.value;
    const problem = tidyNick(draft.name) ? nickProblem(draft.name) : null;
    const why = { short: 'At least 2 letters.', long: 'Up to 20 characters.', chars: 'Letters, digits, spaces and _ . - only.', rude: 'Pick a kinder name.' }[problem];
    e.target.classList.toggle('bad', !!problem);
    el.querySelector('#pfHint').textContent = why ? t(why) : t('Up to 20 characters.');
    el.querySelector('[data-done]').disabled = !!problem;
  };
  el.onclick = (e) => {
    if (e.target.closest('[data-close]')) { if (editing && !el.querySelector('[data-done]').disabled) save(); ctx.close(); return; }
    if (e.target.closest('[data-all]')) { ctx.openSheet('collection'); return; }
    if (e.target.closest('[data-invite]')) {
      // The Mini App's link with startapp=friend (js/core/invite.js): no name or id in it.
      P.haptic('light');
      const link = `${P.appLink(config)}?startapp=${INVITE_PARAM}`;
      P.shareText(t('Brew tea with Bun and me! There’s a gift waiting for you.'), link).then((how) => { if (how === 'copied') ctx.toast(t('Link copied')); });
      return;
    }
    if (e.target.closest('[data-edit]')) { draft = { ...profileOf(ctx.state), stats: [...profileOf(ctx.state).stats], shelf: [...profileOf(ctx.state).shelf] }; draft.name = draft.name || ''; editing = true; draw(); return; }
    const stat = e.target.closest('[data-stat]');
    if (stat) {
      const k = stat.dataset.stat;
      if (draft.stats.includes(k)) draft.stats = draft.stats.filter((x) => x !== k);
      else if (draft.stats.length < STAT_MAX) draft.stats.push(k);
      else { P.haptic('warning'); return; }
      P.haptic('light'); keepScroll(draw); return;
    }
    const pc = e.target.closest('[data-piece]');
    if (pc) {
      const k = pc.dataset.piece;
      if (draft.shelf.includes(k)) draft.shelf = draft.shelf.filter((x) => x !== k);
      else if (draft.shelf.length < SHELF_MAX) draft.shelf.push(k);
      else { P.haptic('warning'); return; }
      P.haptic('light'); keepScroll(draw); return;
    }
    if (e.target.closest('[data-done]')) { save(); editing = false; P.haptic('success'); draw(); }
  };
  function keepScroll(fn) {
    const sc = el.querySelector('.pf-scroll'), y = sc ? sc.scrollTop : 0;
    fn();
    const sc2 = el.querySelector('.pf-scroll'); if (sc2) sc2.scrollTop = y;
  }
  return () => { el.onclick = null; el.oninput = null; };
}

const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
