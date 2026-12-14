// The purchase flow for a new tea or piece of teaware, ported from iOS (Shop/PurchaseFlow.swift)
// in the terrace's own 390×844 units, so it scales with the scene: the railing cat leaves and
// walks onto the deck with the parcel on his head and a line; a tap unties the string; the scene
// darkens and the paper waits, sealed; a tap opens its four flaps and the item glows inside in a
// warm golden light with twinkles; a tap lifts it out; then its card in a gold frame and
// "Place it on the table": the item flies to its place and the cat walks back. Cups never come
// this way. Reduce Motion: the cat fades in and out, the flaps open at once, the item fades.
import * as A from '../art/art.js';
import * as G from '../core/game.js';
import { t, tc, lang } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { effectText } from './shop.js';
import { SUITS, bestIn, CUP_STORY, CUPS } from '../core/catalog.js';
import * as SC from '../scene.js';
import { brewSVG, brewHeading, BREW_TIME } from './brew.js';

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (u) => { const x = Math.max(0, Math.min(1, u)); return x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2; };
const lerp = (a, b, k) => a + (b - a) * k;

const WALK = 1.8, PLACE = 0.9;
const CAT_HOME = { x: 160, y: 548 }, CAT_OFF = -120;
/** How dark the terrace gets behind each part of the flow. */
const DIM = { arriving: 0.3, delivered: 0.3, untying: 0.3, paperClosed: 0.72, paperOpen: 0.72, lifting: 0.72, brewing: 0.78, card: 0.75, placing: 0, leaving: 0 };
const UNWRAP = new Set(['paperClosed', 'paperOpen', 'lifting']);

const LINES = {
  tea: ['Ding-ding! {name}, delivered by paw.', '{name}! Carried it in my paws.',
    'Here: {name}. Still warm.', 'Mrrp! {name}. I only sniffed it twice.'],
  ware: ['Delivery! {name}. No chips, I checked.', '{name}! Carried it on my head. Didn’t breathe.',
    'Here: {name}. Wrapped it twice.', 'Mrrp! {name}. Took the stairs slowly.'],
  // Something dear (100k zen and up): the cat who loves coins can't hide it.
  big: ['Ding! What a jingle. I need to sit down.', 'Mrr. {name}. Wrapped in silk. Two silks.'],
  // A gift of the day (js/core/road.js): free, and the cat makes a little show of it.
  gift: ['Mrrp! A gift. Free, don’t tell anyone.', 'For you. Wrapped it myself, with paws.',
    'A present! No coins today. Just this once.', 'Mrr. Guess what’s inside. No, don’t. Open it!'],
  // A newcomer's gift from the friend who shared the link (js/core/invite.js).
  friendGift: ['Mrrp! A friend sent you this. Wrapped it twice.', 'Mail! A friend says: welcome to the terrace.'],
};

/** What a gift is, in a word, for the card's label. */
const GIFT_LABEL = { cup: 'Cup', plant: 'Plant', pot: 'Pot', cushion: 'Cushion', tea: 'Tea' };
const SLOT_LABEL = { head: 'For the head', face: 'For the face', hand: 'For the paws' };

/** The parcel on the cat's head (iOS ParcelArt, 110×86). `string`: 1 tied … 0 gone. */
export function parcelShapes(string, seal) {
  const paper = '#C9A36A', edge = '#8E6B3A', cord = '#7E5A34';
  const s = 1 + 0.15 * (1 - string);
  return `<path d="M12 30 L55 14 L98 30 L98 74 L55 86 L12 74Z" fill="${paper}" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M12 30 L55 46 L98 30 M55 46 V86" fill="none" stroke="${edge}" stroke-width="1.6"/>
    <path d="M12 30 L55 46 L55 86 L12 74Z" fill="#B8925A"/>
    <g opacity="${string}" transform="translate(55 50) scale(${s}) translate(-55 -50)">
      <path d="M33 22 L76 38 V80 M76 22 L33 38 V80" fill="none" stroke="${cord}" stroke-width="2.4"/>
      <path d="M55 14 q-10 -14 -20 -6 q8 6 20 6 q10 -14 20 -6 q-8 6 -20 6" fill="none" stroke="${cord}" stroke-width="2.2" stroke-linejoin="round"/></g>
    <circle cx="76" cy="58" r="10" fill="#C8452E"/>
    <text x="76" y="62.5" font-size="13" text-anchor="middle" fill="#FFF4EE" font-family="${A.BRUSH}">${seal}</text>`;
}

/** Four paper flaps folded over the item, opening outward (design: TeaUnwrap), centred at 195, 420. */
function flapShapes(open) {
  const c = [195, 420];
  const L = (a, b) => [lerp(a[0], b[0], open), lerp(a[1], b[1], open) + 210];
  const flap = (c0, c1, o0, o1) => { const a = L(c0, o0), b = L(c1, o1); return `M${c[0]} ${c[1]} L${a[0]} ${a[1]} L${b[0]} ${b[1]}Z`; };
  const left = flap([125, 140], [125, 280], [60, 150], [110, 250]);
  const right = flap([265, 140], [265, 280], [330, 150], [280, 250]);
  const top = flap([125, 140], [265, 140], [120, 70], [270, 70]);
  const bottom = flap([125, 280], [265, 280], [105, 330], [285, 330]);
  return [[left, '#C9A36A'], [right, '#C9A36A'], [bottom, '#B8925A'], [top, '#D6B47E']]
    .map(([d, f]) => `<path d="${d}" fill="${f}" stroke="#8E6B3A" stroke-width="2" stroke-linejoin="round"/>`).join('')
    + `<path d="M150 310 L195 370 L240 310" fill="none" stroke="#A8834E" stroke-width="1.4" opacity="${0.7 * open}"/>`;
}

const STAR = 'l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3z';

function itemArt(kind, it) {
  if (kind === 'cup') return `<div class="pf-jar">${A.cupSVG(it, {}, 60)}</div>`;
  return otherArt(kind, it);
}

/** The cup on the card: large, on a saucer, full of the tea on the table, steaming. */
function cupCardArt(s, it) {
  const main = s.slots.find(Boolean);
  const liquor = A.liquorOf(main && G.item('tea', main));
  const wisp = (x, d) => `<path class="pf-steam" style="animation-delay:${d}s" d="M${x} 20 q-3 -5 0 -9 t0 -9" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
  return `<svg class="pf-cupart" viewBox="4 -2 52 56">
    <ellipse cx="30" cy="49.5" rx="22" ry="4.2" fill="#000" opacity="0.12"/>
    <ellipse cx="30" cy="48" rx="21" ry="4" fill="${it.glaze}" stroke="${it.line}" stroke-width="1.2"/>
    <ellipse cx="30" cy="47.4" rx="12" ry="2" fill="${it.shade}" opacity="0.5"/>
    ${A.cupShapes(it, { liquor })}${wisp(24, 0)}${wisp(30, 1.3)}${wisp(36, 2.6)}</svg>`;
}

/** All twelve cups on one shelf: owned ones in colour, the rest as shadows, this one in gold. */
function cupShelf(s, it) {
  const cups = CUPS.map((c) => {
    const have = s.cups.includes(c.id);
    return `<i class="${c.id === it.id ? 'this' : have ? 'have' : ''}">${A.cupSVG(c, {}, 24)}</i>`;
  }).join('');
  const n = CUPS.filter((c) => s.cups.includes(c.id)).length;
  return `<div class="pf-shelfrow">${cups}</div><div class="pf-shelfcap">${t('Cups in your collection: {a} of {b}', { a: n, b: CUPS.length })}</div>`;
}

function otherArt(kind, it) {
  if (kind === 'accessory') return A.itemSVG(it.id, 80);
  if (['plant', 'pot', 'cushion', 'rug'].includes(kind)) return A.decorIconSVG({ ...it, kind }, 90);
  if (kind === 'tea') return `<div class="pf-jar">${A.jarSVG(it, { size: 40 })}</div>`;
  if (it.kind === 'tray') return A.teaIconSVG('chaban', 60);
  if (it.kind === 'shelf') return `<div class="pf-shelfart"><svg viewBox="294 646 60 90">${A.shelfShapes()}</svg></div>`;
  return A.vesselSVG(it, 0, it.art.teapot ? 80 : 60);
}

/** Where the item lands on the table, and how wide it is there (scene units). */
function landing(s, kind, it, result) {
  const chaban = s.teaware.includes('chaban');
  const lift = chaban ? A.TABLE.trayLift : 0;
  if (kind === 'cup') {
    if (result.place == null || result.place < 0) return null;
    const p = SC.cupGlowPoint(s, result.place);
    return { x: p.x, y: p.y - 6, w: 34 };
  }
  if (!['tea', 'teaware'].includes(kind)) return null;   // something to wear or decor: it goes where it's kept
  if (kind === 'tea') {
    if (result.slot < 0 || result.slot == null) return null;   // into the collection: it fades
    const sp = A.jarSpot(result.slot, chaban);
    return { x: sp.x, y: sp.base - 25 * sp.scale, w: 40 * sp.scale / 0.8 };
  }
  if (it.kind === 'tray') return { x: 195, y: 697, w: 138 };
  if (it.kind === 'shelf') return { x: 324, y: 691, w: 60 };   // the art's viewBox: 294–354 × 646–736
  if (it.art.teapot) return { x: A.TABLE.vesselX, y: A.TABLE.teapotBase - lift, w: 80 * A.TABLE.teapotScale };
  return { x: A.TABLE.vesselX, y: A.TABLE.top - lift - 22, w: 60 * A.TABLE.gaiwanScale };
}

function cardInfo(kind, it, gift) {
  const from = gift === 'friend' ? t('A gift from a friend') : t('A gift from the cat');
  if (kind === 'cup') {
    return { banner: gift ? from : t('Added to your collection'), label: t('Cup no. {n}', { n: CUPS.indexOf(it) + 1 }), seal: gift ? '礼' : '杯',
      sub: tc(it.material), tags: [], story: tc(CUP_STORY[it.id] || it.fact), cup: true,
      effect: `${effectText('cup', it)}<small>${t('Earns on the table and in the cabinet.')}</small>` };
  }
  if (gift && kind !== 'tea') {
    const effect = kind === 'cup' ? effectText('cup', it) : kind === 'accessory' ? t('In the wardrobe now') : t('In the decor now');
    return { banner: from, label: t(kind === 'accessory' ? SLOT_LABEL[it.slot] || 'Gift' : GIFT_LABEL[kind] || 'Gift'), seal: '礼', sub: '', tags: [], story: tc(it.fact || it.story || ''), effect };
  }
  if (kind === 'tea') {
    return {
      banner: gift ? from : t('Added to your collection'), label: t('Tea no. {n}', { n: G.TEAS.indexOf(it) + 1 }), seal: it.glyph,
      sub: lang === 'ru' ? `${tc(it.style)} · ${tc(it.region)}` : `${it.style} from ${it.region}`,
      tags: (it.tags || []).map(tc), story: tc(it.story || it.fact), hint: tc(bestIn(it)), effect: effectText('tea', it),
    };
  }
  // No tier or clay (a player found them pointless next to the teas' tastes): a vessel says what it suits.
  const base = { banner: t('Added to your tea table'), seal: it.seal || '茶', sub: SUITS[it.id] ? t(SUITS[it.id]) : '', story: tc(it.story || it.fact) };
  if (it.kind === 'tray') return { ...base, label: t('Teaware'), tags: [], effect: effectText('teaware', it) };
  if (it.kind === 'shelf') return { ...base, label: t('Teaware'), tags: [], effect: effectText('teaware', it) };
  const label = !it.art.teapot ? t('Gaiwan') : it.art.teapot === 'celadon' ? t('Teapot') : t('Yixing teapot');
  return { ...base, label, tags: [t('Brewing vessel')], effect: `${effectText('teaware', it)}<small>${t('In full on the table, half in the cabinet.')}</small>` };
}

export function deliver(ctx, kind, id, result = {}) {
  const it = G.item(kind, id);
  const rm = reduceMotion();
  const gift = !!result.gift, fromFriend = result.from === 'friend';
  const seal = gift ? '礼' : '茶';
  const name = tc(it.name);
  const lines = fromFriend ? LINES.friendGift : gift ? LINES.gift : G.priceOf(it) >= 100000 ? LINES.big : LINES[kind === 'tea' ? 'tea' : 'ware'];
  const catLine = t(lines[Math.floor(Math.random() * lines.length)], { name });
  const land = landing(ctx.state, kind, it, result);
  const art = itemArt(kind, it);

  const box = document.createElement('section');
  box.className = 'pf';
  box.setAttribute('role', 'dialog');
  box.innerHTML = `<div class="pf-dim"></div>
    <svg class="pf-svg" viewBox="0 0 390 844" aria-hidden="true">
      <defs><radialGradient id="pfGlow" gradientUnits="userSpaceOnUse" cx="195" cy="420" r="170">
        <stop offset="0" stop-color="#FFE6A0" stop-opacity="0.7"/><stop offset="0.5" stop-color="#F2B652" stop-opacity="0.2"/><stop offset="1" stop-color="#F2B652" stop-opacity="0"/></radialGradient></defs>
      <g class="pf-delivery">
        <ellipse class="pf-shadow" cx="210" cy="666" rx="60" ry="8" fill="#000" opacity="0.3"/>
        <path class="pf-speed" d="M10 10 h40 M0 22 h50 M16 34 h34" fill="none" stroke="#F3E6CF" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="8 8" opacity="0.55"/>
      </g>
      <g class="pf-unwrap">
        <circle cx="195" cy="420" r="170" fill="url(#pfGlow)" class="pf-glow"/>
        <g class="pf-flaps"></g>
        <g class="pf-string" fill="none" stroke="#7E5A34" stroke-linecap="round">
          <path d="M40 510 q30 -40 70 -30 q30 8 40 -10 M350 500 q-30 -30 -60 -20" stroke-width="2.6"/>
          <path d="M150 470 q-8 -10 -18 -6 q6 6 18 6" stroke-width="2.2"/></g>
        <g class="pf-seal"><circle r="16" fill="#C8452E"/><text y="6" font-size="19" text-anchor="middle" fill="#FFF4EE" font-family="${A.BRUSH}">${seal}</text></g>
        <g class="pf-twinkles">${[[95, 330, 1], [300, 440, 0.8], [240, 550, 0.66]].map(([x, y, k]) =>
          `<path d="M${x} ${y - 10 * k} ${STAR}" transform="translate(${x} ${y - 10 * k}) scale(${k}) translate(${-x} ${-(y - 10 * k)})" fill="#FFE6A0"/>`).join('')}</g>
      </g>
    </svg>
    <div class="pf-cat"></div>
    <div class="pf-parcel"><svg viewBox="0 0 110 86" width="110" height="86"></svg></div>
    <div class="pf-bubble">${catLine}</div>
    <div class="pf-pill pf-hint-deliver">${t('Tap the parcel to untie it')}</div>
    <div class="pf-head"><div class="pf-kicker">${fromFriend ? t('A gift from a friend') : gift ? t('A gift from the cat') : kind === 'tea' ? t('New tea') : t('New teaware')}</div><div class="pf-title">${t('Open the paper')}</div></div>
    <svg class="pf-brew" viewBox="0 0 390 844" aria-hidden="true"></svg>
    <div class="pf-brew-head"><div class="pf-kicker">${t('First brew')}</div><div class="pf-title">${kind === 'tea' ? brewHeading(it) : ''}</div>
      <div class="pf-brew-note">${t('Bun is brewing your first cup')}</div></div>
    <div class="pf-item">${art}</div>
    <div class="pf-steps"><div class="pf-dots"><i></i><i></i><i></i></div><div class="pf-pill pf-hint"></div></div>`;
  ctx.hush();
  ctx.stage.append(box);
  ctx.app.classList.add('delivering');

  const $ = (sel) => box.querySelector(sel);
  const catEl = $('.pf-cat'), parcelEl = $('.pf-parcel'), parcelSvg = $('.pf-parcel svg');
  const flapsEl = $('.pf-flaps'), sealEl = $('.pf-seal'), itemEl = $('.pf-item');
  const tall = it.kind === 'shelf', aspect = tall ? 1.5 : 1;   // the shelf is 60 × 90, everything else about square
  let catHappy = null;
  let stage = 'arriving', start = performance.now(), raf = 0;

  function go(next) {
    stage = next; start = performance.now();
    box.dataset.stage = next;
    box.style.setProperty('--dim', DIM[next]);
    $('.pf-hint').textContent = next === 'paperClosed' ? t('Tap to open the paper') : next === 'paperOpen' ? t('Tap again to lift it out') : '';
    box.querySelectorAll('.pf-dots i').forEach((d, i) => d.classList.toggle('on', i < (next === 'paperClosed' ? 1 : next === 'paperOpen' ? 2 : 3)));
    if (next === 'brewing') { S.pour(); P.haptic('light'); }
    if (next === 'card') showCard();
    if (next === 'card') P.haptic('success');
  }

  function catX(el) {
    if (stage === 'arriving') return rm ? CAT_HOME.x : lerp(CAT_OFF, CAT_HOME.x, ease(el / WALK));
    if (stage === 'leaving') return rm ? CAT_HOME.x : lerp(CAT_HOME.x, CAT_OFF, ease(el / 1.5));
    return CAT_HOME.x;
  }

  function frame(now) {
    const el = (now - start) / 1000;
    // 1. The cat, the parcel on his head, his shadow and speed lines.
    const walking = !rm && (stage === 'arriving' || stage === 'leaving');
    const x = catX(el), dx = x - CAT_HOME.x;
    const step = walking ? Math.abs(Math.sin(el * Math.PI * 3.2)) * 4 : 0;
    const happy = stage === 'leaving';
    if (catHappy !== happy) { catEl.innerHTML = A.catSVG({ happy, size: 100 }); catHappy = happy; }
    let catOp = ['delivered', 'untying', 'placing'].includes(stage) ? 1 : 0;
    if (stage === 'arriving') catOp = rm ? Math.min(1, el / 0.6) : 1;
    if (stage === 'leaving') catOp = rm ? Math.max(0, 1 - el / 0.6) : 1;
    const deliveryOp = String(catOp);
    catEl.style.transform = `translate(${x}px, ${CAT_HOME.y - step}px)`;
    catEl.style.opacity = deliveryOp;
    $('.pf-delivery').style.opacity = deliveryOp;
    $('.pf-shadow').setAttribute('cx', 210 + dx);
    const speed = $('.pf-speed');
    speed.style.display = walking ? '' : 'none';
    speed.setAttribute('transform', `translate(${stage === 'leaving' ? x + 105 : x - 120} 600)`);
    const showParcel = ['arriving', 'delivered', 'untying'].includes(stage);
    const string = stage === 'untying' ? Math.max(0, 1 - el / 0.5) : 1;
    parcelEl.style.transform = `translate(${155 + dx}px, ${470 - step}px)`;
    parcelEl.style.opacity = showParcel ? deliveryOp : '0';
    if (showParcel) parcelSvg.innerHTML = parcelShapes(string, seal);

    // 2. Unwrap: the flaps open in 0.6 s, the glow comes up with them, the item rises out.
    if (UNWRAP.has(stage)) {
      const open = stage === 'paperClosed' ? 0 : stage === 'paperOpen' ? (rm ? 1 : ease(el / 0.6)) : 1;
      const lift = stage === 'lifting' ? ease(el / 0.4) : 0;
      flapsEl.innerHTML = flapShapes(open);
      $('.pf-glow').style.opacity = open;
      $('.pf-string').style.opacity = open;
      sealEl.setAttribute('transform', `translate(${195 + 105 * open} ${420 - 122 * open}) rotate(${14 * open})`);
      const tw = $('.pf-twinkles');
      tw.style.display = open > 0.5 ? '' : 'none';
      tw.querySelectorAll('path').forEach((p, i) => p.setAttribute('opacity', rm ? 1 : 0.6 + 0.4 * Math.sin(el * 3 + i * 2)));
      const iw = tall ? 86 : 130;
      itemEl.style.width = `${iw}px`;
      itemEl.style.transform = `translate(${195 - iw / 2}px, ${410 - 40 * lift - iw * aspect / 2}px) scale(${1 + 0.1 * lift})`;
      itemEl.style.opacity = open * (1 - lift * 0.2);
    } else if (stage === 'placing') {
      // 4. The item flies from the card to its place on the table.
      const k = ease(el / PLACE);
      const to = land || { x: 195, y: 257, w: 105 };
      const w = lerp(tall ? 79 : 105, to.w, k);
      const ix = lerp(195, to.x, k), iy = lerp(257, to.y, k) - (rm ? 0 : 60 * Math.sin(Math.PI * k));
      itemEl.style.width = `${w}px`;
      itemEl.style.transform = `translate(${ix - w / 2}px, ${iy - w * aspect / 2}px)`;
      itemEl.style.opacity = rm || !land ? 1 - k : 1;
    } else {
      itemEl.style.opacity = '0';
    }
    // 3. A new tea's first brew: 4 s, it can't be skipped (every tea gets it once, when bought).
    if (stage === 'brewing') $('.pf-brew').innerHTML = brewSVG(it, G.item('teaware', ctx.state.vessel), el, rm);

    // Timed steps.
    if (stage === 'arriving' && el >= (rm ? 0.6 : WALK)) go('delivered');
    else if (stage === 'untying' && el >= 0.5) go('paperClosed');
    else if (stage === 'lifting' && el >= 0.4) go(kind === 'tea' ? 'brewing' : 'card');
    else if (stage === 'brewing' && el >= BREW_TIME) go('card');
    else if (stage === 'placing' && el >= PLACE) {
      S.clink(); P.haptic('light');
      SC.holdTable(null);
      ctx.renderScene(); ctx.renderHUD();
      if (land) ctx.glowAt(land, Math.max(30, land.w * 0.7));
      go('leaving');
    } else if (stage === 'leaving' && el >= (rm ? 0.6 : 1.5)) return finish();
    raf = requestAnimationFrame(frame);
  }

  function showCard() {
    const c = cardInfo(kind, it, fromFriend ? 'friend' : gift);
    const where = kind === 'accessory' ? t('To the wardrobe') : ['plant', 'pot', 'cushion', 'rug'].includes(kind) ? t('To the decor')
      : (kind === 'tea' || kind === 'cup') && (result.slot ?? result.place ?? -1) < 0 ? t('Put it in the collection') : t('Place it on the table');
    box.insertAdjacentHTML('beforeend', `<div class="pf-card-wrap">
      <div class="pf-banner">${c.banner}</div>
      <div class="pf-card">
        <div class="pf-card-seal">${c.seal}</div>
        <div class="pf-card-label">${c.label}</div>
        <div class="pf-card-art${c.cup ? ' cup' : ''}">${c.cup ? cupCardArt(ctx.state, it) : itemArt(kind, it)}</div>
        <div class="pf-card-name">${name}</div>
        <div class="pf-card-sub">${c.sub}</div>
        ${c.tags.length ? `<div class="pf-card-tags">${c.tags.map((x) => `<span>${x}</span>`).join('')}</div>` : ''}
        <div class="pf-card-story">${c.story}</div>${c.hint ? `<div class="pf-card-hint">${c.hint}</div>` : ''}
        ${c.cup ? cupShelf(ctx.state, it) : ''}
        <div class="pf-card-effect">${c.effect}</div>
      </div>
      <button class="pf-place" data-place>${where}</button></div>`);
    // A long story makes the card taller: the button moves down below it.
    const card = box.querySelector('.pf-card'), btn = box.querySelector('.pf-place');
    btn.style.top = `${Math.min(780, Math.max(690, card.offsetTop + card.offsetHeight + 18))}px`;
  }

  function finish() {
    cancelAnimationFrame(raf);
    box.remove();
    ctx.app.classList.remove('delivering');
    ctx.app.dataset.tableFrom = Date.now() + 1000;
    ctx.afterDelivery?.(gift ? 'gift' : kind);
  }

  box.addEventListener('click', (e) => {
    if (e.target.closest('[data-place]')) {
      box.querySelector('.pf-card-wrap')?.remove();
      go('placing');
      return;
    }
    if (stage === 'delivered') { P.haptic('light'); S.untie(); go('untying'); }
    else if (stage === 'paperClosed') { P.haptic('medium'); S.rustle(); go('paperOpen'); }
    else if (stage === 'paperOpen') { P.haptic('light'); S.chime(0.6); go('lifting'); }
  });
  go('arriving');
  raf = requestAnimationFrame(frame);
}
