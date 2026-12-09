// The potter's kiln screen (Dec 9, 2026, the user's call: "fun and creativity, not grind"). Full screen like
// the greenhouse: a workbench with the pot large in raw clay, and three tabs under it, Shape, Clay and Paint.
// Painting is with a finger: a brush in five colours, thin or thick, and six stamps, with Undo and Clear;
// the player's seal (their name's first letter) goes on by itself. "Into the kiln" pays the firing and the
// pot fires for a few real hours; the kiln card says how long, and when it's done the pot comes out fired,
// with a chime and, now and then, a surprise glaze. Pots of one's own stand on a shelf below; any of them
// can go on the tea table in place of the vessel (looks only). Rules in js/core/kiln.js, art in js/art/kiln.js.
import * as K from '../core/kiln.js';
import { kilnPotSVG, kilnPotShapes, strokePath, stampShapes } from '../art/kiln.js';
import { TEAPOT_BODY } from '../art/teapots.js';
import { BY_ID } from '../core/catalog.js';
import { t, tc, zen } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { displayName } from './profile.js';
import { LOCK, COIN } from './shop.js';

const X = '<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M3.5 3.5 L12.5 12.5 M12.5 3.5 L3.5 12.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const UNDO = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M7 5 L3 9 L7 13 M3.6 9 H12 a4.5 4.5 0 0 1 0 9 H9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const BRUSH = (w) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 19 C9 15 13 11 19 5" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round"/></svg>`;
const SHAPE_NAMES = { xishi: 'Xi Shi', shipiao: 'Shi Piao', fanggu: 'Fang Gu', panhu: 'Pan Hu', bamboo: 'Bamboo', lotus: 'Lotus', dragon: 'Dragon', celadon: 'Moon' };
const STAMP_NAMES = { cloud: 'Cloud', crane: 'Crane', bamboo: 'Bamboo', plum: 'Plum blossom', tea: 'Tea', zen: 'Zen' };
const n1 = (v) => Math.round(v * 10) / 10;

function hoursLeft(ms) {
  const m = Math.ceil(ms / 60e3);
  return m >= 60 ? t('{h} h {m} min', { h: Math.floor(m / 60), m: m % 60 }) : t('{m} min', { m });
}

export function kilnSheet(el, ctx) {
  const s = ctx.state;
  const k = K.kilnOf(s);
  k.draft = k.draft || K.newDraft();
  let d = k.draft;
  let order = [];             // what was added, in turn ('s' a stroke, 'm' a stamp), so Undo takes back the last
  const seal = () => [...displayName(s)][0] || '';
  let tab = 'paint';          // shape | clay | paint
  let ink = 'gold', size = 'thin', stamp = null;
  let view = null;            // null: the bench; { pot } a pot of one's own; { reveal: pot } just out of the kiln
  let timer = 0;

  el.innerHTML = `<div class="kl-room">
    <div class="kl-head"><div><div class="cl-title">${t('Potter’s kiln')}</div><div class="kl-sub">${t('Make a teapot of your own')}</div></div>
      <div class="kl-zen">${COIN}<span class="zen-n"></span></div>
      <button class="cl-close" data-close aria-label="${t('Close')}">${X}</button></div>
    <div class="kl-body"></div>
  </div>`;
  const body = el.querySelector('.kl-body');
  const zenEl = el.querySelector('.zen-n');

  // ------------------------------------------------------------ the bench

  function kilnCard() {
    const f = k.firing;
    if (!f) return '';
    const left = K.firingLeft(s, Date.now());
    const pot = `<span class="kl-fire-pot">${kilnPotSVG(f.pot, 54, { raw: left > 0 })}</span>`;
    return left > 0
      ? `<div class="kl-fire">${pot}<div><b>${t('In the kiln: teapot no. {n}', { n: f.pot.no })}</b><small>${t('Ready in {t}', { t: hoursLeft(left) })}</small></div></div>`
      : `<button class="kl-fire ready" data-takeout>${pot}<div><b>${t('The kiln has cooled!')}</b><small>${t('Take out teapot no. {n}', { n: f.pot.no })}</small></div><span class="kl-go">›</span></button>`;
  }

  function tools() {
    if (tab === 'shape') {
      return `<div class="kl-shapes">${K.SHAPES.map((id) => `<button class="kl-shape${d.shape === id ? ' on' : ''}" data-shape="${id}">${kilnPotSVG({ ...d, shape: id, strokes: [], stamps: [] }, 70, { raw: true, seal: '' })}<span>${t(SHAPE_NAMES[id])}</span></button>`).join('')}</div>`;
    }
    if (tab === 'clay') {
      return `<div class="kl-clays">${Object.entries(K.CLAYS).map(([id, c]) => `<button class="kl-clay${d.clay === id ? ' on' : ''}" data-clay="${id}"><i style="background:${c.hex}"></i><span>${t(c.name)}</span></button>`).join('')}</div>
        <p class="kl-note">${t('Raw clay is paler. The kiln deepens it.')}</p>`;
    }
    const inks = Object.entries(K.INKS).map(([id, c]) => `<button class="kl-ink${ink === id ? ' on' : ''}" data-ink="${id}" aria-label="${t(id)}"><i style="background:${c}"></i></button>`).join('');
    const sizes = Object.keys(K.BRUSHES).map((id) => `<button class="kl-tool${!stamp && size === id ? ' on' : ''}" data-size="${id}" aria-label="${t(id === 'thin' ? 'Thin brush' : 'Thick brush')}">${BRUSH(id === 'thin' ? 1.6 : 3.6)}</button>`).join('');
    const stamps = K.STAMPS.map((id) => `<button class="kl-tool kl-stampb${stamp === id ? ' on' : ''}" data-stamp="${id}" aria-label="${t(STAMP_NAMES[id])}"><svg viewBox="-8 -8 16 16" width="26" height="26" style="background:${K.CLAYS[d.clay].hex}">${stampShapes(id, K.INKS[ink])}</svg></button>`).join('');
    const empty = !d.strokes.length && !d.stamps.length;
    return `<div class="kl-row">${inks}</div>
      <div class="kl-row">${sizes}<span class="kl-sep"></span>${stamps}</div>
      <div class="kl-row kl-edit"><button class="kl-small" data-undo${empty ? ' disabled' : ''}>${UNDO}${t('Undo')}</button><button class="kl-small" data-clear${empty ? ' disabled' : ''}>${t('Clear')}</button></div>`;
  }

  function fireButton() {
    const why = K.cantFire(s, Date.now());
    const price = zen(K.firePrice());
    if (why === 'busy') return `<div class="kl-firebtn static">${t('The kiln is busy. Paint the next one meanwhile.')}</div>`;
    if (why === 'full') return `<div class="kl-firebtn static">${t('Your shelf is full. Let a teapot go first.')}</div>`;
    if (why === 'zen') return `<div class="kl-firebtn static">${LOCK} ${t('Not enough zen yet')} · ${price}</div>`;
    return `<button class="kl-firebtn" data-fire>${t('Into the kiln for {n}', { n: price })}</button>`;
  }

  function shelf() {
    if (!k.pots.length) return '';
    return `<div class="kl-shelf-title">${t('Your teapots · {n}', { n: k.pots.length })}</div>
      <div class="kl-shelf">${k.pots.map((p) => `<button class="kl-mine${k.look === p.id ? ' on' : ''}" data-pot="${p.id}">${kilnPotSVG(p, 64)}${k.look === p.id ? '<span class="kl-dot"></span>' : ''}</button>`).join('')}</div>`;
  }

  function bench() {
    const clip = `klc${Date.now() % 1e6}`;
    body.innerHTML = `${kilnCard()}
      <div class="kl-bench">
        <div class="kl-canvas${tab === 'paint' ? ' painting' : ''}">
          <svg class="kl-pot" viewBox="0 0 80 64">${kilnPotShapes(d, { raw: true, seal: seal() })}</svg>
          <svg class="kl-live" viewBox="0 0 80 64"><defs><clipPath id="${clip}"><path d="${TEAPOT_BODY[d.shape]}"/></clipPath></defs><g clip-path="url(#${clip})"><path class="kl-stroke" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></svg>
        </div>
        ${tab === 'paint' ? `<p class="kl-hint">${t(stamp ? 'Tap the teapot to stamp.' : 'Paint on the teapot with your finger.')}</p>` : ''}
      </div>
      <div class="kl-tabs">${['shape', 'clay', 'paint'].map((id) => `<button class="kl-tab${tab === id ? ' on' : ''}" data-tab="${id}">${t({ shape: 'Shape', clay: 'Clay', paint: 'Paint' }[id])}</button>`).join('')}</div>
      <div class="kl-tools">${tools()}</div>
      ${fireButton()}
      <p class="kl-note">${t('Firing takes {n} hours. The kiln changes the colours a little, and sometimes gives a glaze of its own.', { n: K.FIRE_HOURS })}</p>
      ${shelf()}`;
    hookCanvas();
  }

  // ------------------------------------------------------------ a pot of one's own, and one just out

  function potView(p, fresh) {
    const onTable = k.look === p.id;
    const vessel = tc(BY_ID.teaware[s.vessel].name);
    body.innerHTML = `<button class="kl-back" data-back>‹ ${t('Back to the bench')}</button>
      <div class="kl-show${fresh ? ' fresh' : ''}">${kilnPotSVG(p, 300)}</div>
      <div class="kl-name">${t('Teapot no. {n}', { n: p.no })}</div>
      <div class="kl-meta">${t(K.CLAYS[p.clay].name)} · ${t(SHAPE_NAMES[p.shape])}</div>
      ${p.surprise ? `<div class="kl-surprise">${t('A kiln change! The kiln gave it a glaze of its own.')}</div>` : ''}
      <div class="kl-actions">${onTable
        ? `<span class="kl-here">${t('On the table')}</span><button class="kl-small" data-unlook>${t('Put {v} back', { v: vessel })}</button>`
        : `<button class="kl-firebtn jade" data-look="${p.id}">${t('Put it on the table')}</button>`}</div>
      <p class="kl-note">${t('Only the looks change: the zen still comes from {v}.', { v: vessel })}</p>
      <button class="kl-break" data-break="${p.id}">${t('Let it go')}</button>`;
  }

  function draw() {
    zenEl.textContent = zen(s.zen);
    if (view && view.pot) potView(view.pot, view.fresh);
    else bench();
  }

  // ------------------------------------------------------------ painting with a finger

  function hookCanvas() {
    const box = body.querySelector('.kl-canvas');
    const svg = box.querySelector('.kl-live');
    const live = svg.querySelector('.kl-stroke');
    let cur = null;
    const at = (e) => {
      const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const q = pt.matrixTransform(svg.getScreenCTM().inverse());
      return [n1(q.x), n1(q.y)];
    };
    box.onpointerdown = (e) => {
      if (tab !== 'paint') return;
      e.preventDefault();
      const [x, y] = at(e);
      if (K.points(d) >= K.MAX_POINTS) { ctx.toast(t('This teapot is full of paint.')); return; }
      if (stamp) {
        d.stamps.push({ k: stamp, c: ink, x, y, s: size === 'thin' ? 0.7 : 1.1 }); order.push('m');
        P.haptic('light'); S.clink();
        commit();
        return;
      }
      try { box.setPointerCapture(e.pointerId); } catch { /* a synthetic or ended pointer */ }
      cur = { c: ink, w: K.BRUSHES[size], p: [x, y] };
      live.setAttribute('stroke', K.INKS[ink]); live.setAttribute('stroke-width', cur.w);
      live.setAttribute('d', strokePath(cur.p));
    };
    box.onpointermove = (e) => {
      if (!cur) return;
      const [x, y] = at(e), n = cur.p.length;
      if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) < 0.6) return;
      if (K.points(d) + cur.p.length / 2 >= K.MAX_POINTS) return;
      cur.p.push(x, y);
      live.setAttribute('d', strokePath(cur.p));
    };
    box.onpointerup = box.onpointercancel = () => {
      if (!cur) return;
      d.strokes.push(cur); order.push('s'); cur = null;
      commit();
    };
  }

  /** After a stroke or a stamp: redraw the pot with it, keep the tools, save. */
  function commit() {
    const pot = body.querySelector('.kl-pot');
    pot.innerHTML = kilnPotShapes(d, { raw: true, seal: seal() });
    body.querySelector('.kl-stroke').setAttribute('d', '');
    body.querySelector('.kl-tools').innerHTML = tools();
    ctx.save();
  }

  // ------------------------------------------------------------ buttons

  el.onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const ds = b.dataset;
    if (ds.close != null) { ctx.close(); return; }
    if (ds.tab) { tab = ds.tab; P.haptic('light'); draw(); return; }
    if (ds.shape) { d.shape = ds.shape; P.haptic('light'); ctx.save(); draw(); return; }
    if (ds.clay) { d.clay = ds.clay; P.haptic('light'); ctx.save(); draw(); return; }
    if (ds.ink) { ink = ds.ink; body.querySelector('.kl-tools').innerHTML = tools(); return; }
    if (ds.size) { size = ds.size; stamp = null; draw(); return; }
    if (ds.stamp) { stamp = stamp === ds.stamp ? null : ds.stamp; draw(); return; }
    if (ds.undo != null) {
      const last = order.pop() || (d.strokes.length ? 's' : 'm');
      (last === 'm' ? d.stamps : d.strokes).pop();
      commit(); return;
    }
    if (ds.clear != null) { d.strokes = []; d.stamps = []; order = []; commit(); return; }
    if (ds.fire != null) {
      const r = K.fire(s, { ...d, seal: seal() }, Date.now());
      if (!r.ok) { P.haptic('warning'); return; }
      S.coin(); P.haptic('success');
      d = k.draft = K.newDraft(); order = [];
      ctx.save(); ctx.renderHUD();
      ctx.toast(t('Into the kiln! Ready in {n} hours.', { n: K.FIRE_HOURS }), 3000, { top: true });
      draw();
      return;
    }
    if (ds.takeout != null) {
      const pot = K.takeOut(s, Date.now());
      if (!pot) return;
      S.chime(0.8); P.haptic('success');
      ctx.save();
      view = { pot, fresh: true }; draw(); return;
    }
    if (ds.pot) { view = { pot: k.pots.find((p) => p.id === ds.pot) }; P.haptic('light'); draw(); return; }
    if (ds.back != null) { view = null; draw(); return; }
    if (ds.look) { K.setLook(s, ds.look); S.clink(); P.haptic('light'); ctx.save(); ctx.renderScene(); draw(); return; }
    if (ds.unlook != null) { K.setLook(s, null); ctx.save(); ctx.renderScene(); draw(); return; }
    if (ds.break) {
      if (b.dataset.sure == null) { b.dataset.sure = ''; b.textContent = t('Tap again to let it go'); return; }
      K.breakPot(s, ds.break); ctx.save(); ctx.renderScene(); view = null; draw(); return;
    }
  };

  draw();
  // The kiln card counts down while the screen is open.
  timer = setInterval(() => { if (k.firing && !view) { const c = body.querySelector('.kl-fire'); if (c) c.outerHTML = kilnCard(); } zenEl.textContent = zen(s.zen); }, 20000);
  return () => { clearInterval(timer); el.onclick = null; };
}
