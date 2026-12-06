// The purchase flow for a new tea or piece of teaware, after the design's four frames: the cat
// walks onto the deck with the parcel on his head and a line; a tap unties the string, a tap opens
// the paper into four flaps with the item glowing inside, a tap lifts it out; then its card and
// "Place it on the table". Cups never come this way.
import * as A from '../art/art.js';
import * as G from '../core/game.js';
import { BY_ID } from '../core/catalog.js';
import { t, tc, lang } from '../i18n.js';
import * as S from '../sound.js';
import * as P from '../platform.js';
import { effectText, cap } from './shop.js';

const LINES = {
  en: ['Special delivery!', 'Carried up in my own little paws.', 'Wrapped twice, just in case.', 'I walked slowly on the stairs. Mostly.'],
  ru: ['Особая доставка!', 'Нёс в собственных лапках.', 'Завернул дважды, на всякий случай.', 'По лестнице шёл медленно. Почти всё время.'],
};

function parcelShapes(stage, itemArt, seal = '茶') {
  // stage 0: wrapped and tied; 1: untied; 2: open flaps and glow; 3: lifted out
  const paper = '#E9D6B4', fold = '#CDB48A', string = '#C8452E';
  let g = '<defs><radialGradient id="pGlow"><stop offset="0" stop-color="#FFE6A0" stop-opacity="0.95"/><stop offset="1" stop-color="#F2B652" stop-opacity="0"/></radialGradient></defs>';
  if (stage >= 2) {
    g += '<ellipse class="p-glow" cx="150" cy="150" rx="120" ry="100" fill="url(#pGlow)"/>';
    g += `<path d="M60 170 L150 196 L240 170 L150 144Z" fill="${fold}"/>`;
    g += `<path d="M60 170 L20 196 L110 222 L150 196Z M240 170 L280 196 L190 222 L150 196Z" fill="${paper}"/>`;
    g += `<path d="M60 170 L40 132 L130 112 L150 144Z M240 170 L260 132 L170 112 L150 144Z" fill="${paper}" opacity="0.9"/>`;
    g += `<g class="${stage === 3 ? 'p-lift' : 'p-in'}">${A.place(itemArt, 95, stage === 3 ? 40 : 90, 110, 110)}</g>`;
  } else {
    g += `<rect x="85" y="110" width="130" height="100" rx="8" fill="${paper}"/><path d="M85 140 H215" stroke="${fold}" stroke-width="2"/>`;
    g += `<rect x="134" y="146" width="32" height="32" rx="4" fill="#C8452E"/><text x="150" y="171" font-size="22" text-anchor="middle" fill="#FFF4EE" font-family="${A.BRUSH}">${seal}</text>`;
    if (stage === 0) g += `<path d="M150 110 V210 M85 160 H215" stroke="${string}" stroke-width="3"/><path d="M150 110 q-14 -18 -24 -6 q10 8 24 6 q14 -18 24 -6 q-10 8 -24 6" fill="none" stroke="${string}" stroke-width="3"/>`;
    else g += `<path class="p-string" d="M150 110 q-30 30 -60 20 M150 110 q30 30 64 14" fill="none" stroke="${string}" stroke-width="3" stroke-linecap="round"/>`;
  }
  return `<svg viewBox="0 0 300 240" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}

export function deliver(ctx, kind, id, result = {}) {
  const it = G.item(kind, id);
  const art = kind === 'tea' ? A.jarSVG(it, { size: 40 }) : it.kind === 'tray' ? A.teaIconSVG('chaban', 60)
    : it.kind === 'shelf' ? `<svg viewBox="282 648 52 90">${A.shelfShapes()}</svg>` : A.vesselSVG(it, 0, it.art.teapot ? 80 : 60);
  const box = document.createElement('section');
  box.className = 'parcel';
  box.setAttribute('role', 'dialog');
  ctx.hush();
  ctx.app.append(box);
  ctx.app.classList.add('brewing');
  const say = (LINES[lang] || LINES.en)[Math.floor(Math.random() * 4)];
  let stage = -1;

  function next() {
    stage += 1;
    P.haptic('light');
    if (stage === 0) {
      box.innerHTML = `<div class="brew-dim"></div>
        <div class="parcel-cat">${A.catSVG({ size: 90 })}<div class="parcel-bubble">${say}</div></div>
        <div class="brew-stage parcel-art">${parcelShapes(0, art)}</div>
        <div class="brew-text"><div class="brew-line">${t('Tap the parcel to untie it')}</div><div class="brew-dots"><i class="on"></i><i></i><i></i></div></div>`;
      return;
    }
    if (stage <= 3) {
      if (stage === 1) S.plip();
      if (stage === 2) S.coin();
      if (stage === 3) S.chime();
      box.querySelector('.parcel-art').innerHTML = parcelShapes(stage, art);
      box.querySelector('.brew-line').textContent = stage === 1 ? t('Tap to open the paper') : stage === 2 ? t('Tap to lift it out') : '';
      box.querySelectorAll('.brew-dots i').forEach((d, i) => d.classList.toggle('on', i < Math.min(3, stage + 1)));
      if (stage === 3) setTimeout(showCard, 900);
    }
  }

  function showCard() {
    stage = 9;
    const tier = it.tier ? t(cap(it.tier)) : '';
    const sub = kind === 'tea' ? `№ ${G.TEAS.indexOf(it) + 1} · ${tc(it.style)} · ${tc(it.region)}` : [tier, tc(it.material)].filter(Boolean).join(' · ');
    const tags = kind === 'tea' && it.tags ? `<div class="tags">${it.tags.map((x) => `<span>${tc(x)}</span>`).join('')}</div>` : '';
    const where = kind === 'tea' && result.slot < 0 ? t('Put it in the collection') : t('Place it on the table');
    box.querySelector('.parcel-cat')?.remove();
    box.querySelector('.brew-text').innerHTML = '';
    box.insertAdjacentHTML('beforeend', `<div class="reward parcel-card">
      <div class="reward-head"><div><div class="reward-title">${tc(it.name)}</div><div class="reward-sub">${sub}</div></div>
      ${kind === 'tea' ? `<div class="seal-big small">${it.glyph}</div>` : ''}</div>
      ${tags}
      <div class="reward-line">${tc(it.story || it.fact)}<div class="card-effect">${effectText(kind === 'tea' ? 'tea' : 'teaware', it)}</div></div>
      <button class="primary" data-place>${where}</button></div>`);
  }

  box.addEventListener('click', (e) => {
    if (e.target.closest('[data-place]')) {
      box.remove();
      ctx.app.classList.remove('brewing');
      ctx.renderScene(); ctx.renderHUD();
      S.chime(); P.haptic('light');
      ctx.glowTable();
      return;
    }
    if (stage < 3) next();
  });
  next();
}

void BY_ID;
