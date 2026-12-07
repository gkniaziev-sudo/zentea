// The places sheet, as iOS PlacesSheet: a card per place with a small still preview of its scene,
// its name and a line about it, and Here, Go, or Locked with the days so far ("5 / 7 days").
import * as PL from '../places.js';
import { t } from '../i18n.js';
import { TERRACE_DAY_BACK, TERRACE_DAY_FRONT, LANTERNS_DAY } from '../art/designs.js';

const LOCK_ICON = '<svg viewBox="0 0 12 14" width="20" height="23" aria-hidden="true"><rect x="1.5" y="6" width="9" height="7" rx="1.6" fill="#F3E6CF"/><path d="M3.5 6 V4.2 a2.5 2.5 0 0 1 5 0 V6" fill="none" stroke="#F3E6CF" stroke-width="1.6"/></svg>';

// Each preview is the place's still layers in one SVG, drawn once as an image (the big ones would
// otherwise sit in the page twice). The view: the scene at 0.27, from y 300 down, 110 points tall.
const previews = new Map();
const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

async function preview(id) {
  if (previews.has(id)) return previews.get(id);
  let parts;
  if (id === 'terrace') parts = [TERRACE_DAY_BACK, TERRACE_DAY_FRONT, LANTERNS_DAY];
  else {
    const art = await import(`../art/places/${PL.PLACE[id].module}-day.js`);
    parts = [art.BACK, ...art.FRONT.map((l) => (typeof l === 'string' ? l : l.svg || roomPiece(art.DATA, l.slot)))];
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 300 390 407" width="390" height="407">${parts.filter(Boolean).map(inner).join('')}</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  previews.set(id, url);
  return url;
}

/**
 * The tea house is drawn into slots by style (js/places.js drawRoom), so its preview builds the starting
 * room from the same pieces; without this its card was a black square (a player's bug report).
 */
function roomPiece(D, slot) {
  if (!D || !D.styles) return '';
  const st = D.styles, r = PL.TH_START;
  const [x, y, w, h] = D.window;
  const svg = (inner) => `<svg viewBox="0 0 390 844">${inner}</svg>`;
  if (slot === 'thWall') return svg(`<defs><clipPath id="plThWin"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>${st.walls[r.thWall] || ''}<g clip-path="url(#plThWin)">${st.gardens[r.thWindow] || ''}</g>`);
  if (slot === 'thFrame') return svg((st.frames[`${r.thFrame}.${r.thShelves}`] || '') + (st.ceilings[r.thShelves] || '') + (st.shelves[r.thShelves] || ''));
  if (slot === 'thLower') return svg(D.keepsakes + D.glow + (st.floors[r.thFloor] || '') + (st.cabinets[r.thShelves] || ''));
  if (slot === 'lamp0' || slot === 'lamp1') return svg(st[`lamps${slot.slice(-1)}`][r.thLamps] || '');
  return '';
}

export function placesSheet(el, ctx) {
  const s = ctx.state;
  const have = s.days.length;
  el.innerHTML = `<div class="pl-title">${t('Places')}</div><div class="pl-list">${PL.PLACES.map((p) => {
    const open = PL.isOpen(s, p.id), here = s.place === p.id;
    const button = here ? `<span class="pl-status here">${t('Here')}</span>`
      : open ? `<button class="pl-go" data-go="${p.id}" aria-label="${t('Go to {name}', { name: t(p.name) })}">${t('Go')}</button>`
      : `<span class="pl-status">${t('Locked')}</span>`;
    return `<div class="pl-card">
      <div class="pl-preview${open ? '' : ' locked'}" data-preview="${p.id}">${open ? '' : `<span class="pl-lock">${LOCK_ICON}</span>`}</div>
      <div class="pl-text"><div class="pl-name">${t(p.name)}</div><div class="pl-note">${t(p.note)}</div>
        ${open ? '' : `<div class="pl-days">${t('{n} / {m} days', { n: Math.min(have, p.days), m: p.days })}</div>`}</div>
      ${button}</div>`;
  }).join('')}</div>`;
  for (const box of el.querySelectorAll('[data-preview]')) {
    preview(box.dataset.preview).then((url) => {
      const img = new Image();
      img.alt = ''; img.src = url; img.className = 'pl-img';
      box.prepend(img);
    }).catch(() => {});
  }
  el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => {
    ctx.close();
    ctx.goTo(b.dataset.go);
  }));
}
