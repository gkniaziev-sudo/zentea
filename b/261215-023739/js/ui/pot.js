// The pot's sheet (js/core/pot.js): pick how long to brew, see what each pays; while it brews, how
// long is left and what it will pay.
import { LINES } from '../core/lines.js';
import * as G from '../core/game.js';
import * as PT from '../core/pot.js';
import { BY_ID } from '../core/catalog.js';
import * as A from '../art/art.js';
import { t, tc, zen } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { COIN } from './shop.js';

export const potTime = (ms) => {
  const c = PT.clock(ms);
  return c.mm || t('{h} h {m} min', { h: c.h, m: c.m });
};
const length = (min) => (min < 60 ? t('{m} min', { m: min }) : t('{h} h', { h: min / 60 }));

export function potSheet(el, ctx) {
  function draw() {
    const s = ctx.state, now = Date.now();
    const vessel = BY_ID.teaware[s.vessel];
    const teas = s.slots.filter(Boolean).map((id) => tc(BY_ID.tea[id].name));
    const what = teas.length ? t('In the pot: {teas}.', { teas: teas.join(', ') }) : t('Brewing a pot of water and hope.');
    const st = PT.potState(s, now);
    // Teas like Bai Mu Dan add to the pot: say how much, or which tea would.
    const pct = Math.round(100 * G.potBonus(s, now));
    const boost = pct ? `<div class="pt-boost">${t('Teas on the table: +{n}% to the infusions', { n: pct })}</div>` : st === 'idle' ? `<div class="pt-boost dim">${t('Bai Mu Dan and some other teas add to the infusions.')}</div>` : '';
    let body;
    if (st === 'idle') {
      body = `<p class="pt-lead">${t('Bun pours infusion after infusion while you’re away. The longer the session, the more zen.')}</p>
        <div class="pt-grid">${PT.POTS.map((p) => `<button class="pt-opt" data-min="${p.min}"><b>${length(p.min)}</b><span>${COIN}+${zen(PT.potZen(s, p.min, now))}</span></button>`).join('')}</div>`;
    } else {
      const ready = st === 'ready';
      body = `<div class="pt-progress"><div class="pt-left">${ready ? t('Ready!') : potTime(PT.potLeft(s, now))}</div>
          <div class="ms-bar"><i style="width:${Math.round(100 * PT.potProgress(s, now))}%"></i></div>
          <div class="pt-pays">${COIN}+${zen(s.pot.zen)}</div></div>
        ${ready ? `<button class="btn-wide gold" data-pour>${t('Pour it out')}</button>` : `<div class="card-small">${t('One pot at a time. Come back when it’s ready.')}</div>`}`;
    }
    el.innerHTML = `<div class="a-head"><div class="a-title">${t('Infusions on a timer')}</div><button class="sh-close" data-close aria-label="${t('Close')}">×</button></div>
      <div class="pt-body"><div class="pt-art">${A.vesselSVG(vessel, 0, vessel.art.teapot ? 120 : 100)}</div>
        <div class="pt-what">${what}</div>${boost}${body}</div>`;
  }
  let shown = '';
  const key = () => { const s = ctx.state, n = Date.now(); return `${PT.potState(s, n)}/${Math.ceil(PT.potLeft(s, n) / 1000)}`; };
  const tick = () => { const k = key(); if (k !== shown) { shown = k; draw(); } };
  tick();
  const timer = setInterval(tick, 500);
  el.onclick = (e) => {
    const s = ctx.state, now = Date.now();
    if (e.target.closest('[data-close]')) { ctx.close(); return; }
    const opt = e.target.closest('[data-min]');
    if (opt && PT.startPot(s, Number(opt.dataset.min), now)) {
      S.pour(1.6); P.haptic('success'); ctx.save(); ctx.renderHUD(); ctx.close();
      setTimeout(() => ctx.say(ctx.line(LINES.potStart), 3600), 500);
      return;
    }
    if (e.target.closest('[data-pour]')) { ctx.close(); ctx.pourPot(); }
  };
  return () => { clearInterval(timer); el.onclick = null; };
}
