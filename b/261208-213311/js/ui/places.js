// The places sheet, as iOS PlacesSheet: a card per place with a small still preview of its scene,
// its name and a line about it, and Here, Go, or Locked with the days so far ("5 / 7 days").
import * as PL from '../places.js';
import { t } from '../i18n.js';
import { TERRACE_DAY_BACK, TERRACE_DAY_FRONT, LANTERNS_DAY, TERRACE_NIGHT_BACK, TERRACE_NIGHT_FRONT, LANTERNS_NIGHT, VINE_DAY, VINE_NIGHT } from '../art/designs.js';

const LOCK_ICON = '<svg viewBox="0 0 12 14" width="20" height="23" aria-hidden="true"><rect x="1.5" y="6" width="9" height="7" rx="1.6" fill="#F3E6CF"/><path d="M3.5 6 V4.2 a2.5 2.5 0 0 1 5 0 V6" fill="none" stroke="#F3E6CF" stroke-width="1.6"/></svg>';

// Each preview is the place's still layers in one SVG, drawn once as an image (the big ones would
// otherwise sit in the page twice). The view: the scene at 0.27, 110 points tall, from where each place's view is.
const previews = new Map();
const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

/** A place's still layers as SVG strings in scene units, by day or night; the tea house in `look`. */
export async function sceneParts(id, { night = false, look = PL.TH_START } = {}) {
  if (id === 'terrace') {
    // The flowering vines down the walls sway on the terrace in their own layer (js/scene.js), so the still
    // picture gets them here at their place: 60 by 200 at (20, 186), the right one mirrored.
    const vine = inner(night ? VINE_NIGHT : VINE_DAY);
    const vines = `<svg><svg x="20" y="186" width="60" height="200" viewBox="0 0 60 200">${vine}</svg><g transform="translate(370 0) scale(-1 1)"><svg x="0" y="186" width="60" height="200" viewBox="0 0 60 200">${vine}</svg></g></svg>`;
    return night ? [TERRACE_NIGHT_BACK, PL.terraceFront(true), vines, LANTERNS_NIGHT] : [TERRACE_DAY_BACK, PL.terraceFront(false), vines, LANTERNS_DAY];
  }
  const art = await import(`../art/places/${PL.PLACE[id].module}-${night ? 'night' : 'day'}.js`);
  return [art.BACK, ...art.FRONT.map((l) => (typeof l === 'string' ? l : l.svg || roomPiece(art.DATA, l.slot, look)))];
}

/** The layers in one SVG, cropped to `viewBox`, as an image URL (big scenes would otherwise sit in the page twice). */
export function sceneImage(parts, viewBox) {
  const [, , w, h] = viewBox.split(' ');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${w}" height="${h}">${parts.filter(Boolean).map(inner).join('')}</svg>`;
  return URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
}

export async function preview(id) {
  if (previews.has(id)) return previews.get(id);
  // Each card shows the place's view, not its floor (a player found Bangkok all floorboards).
  const top = { terrace: 120, hongKong: 90, teaHouse: 80, bangkok: 30 }[id] ?? 120;
  const url = sceneImage(await sceneParts(id), `0 ${top} 390 407`);
  previews.set(id, url);
  return url;
}

/**
 * The day-by-day cards (Today, js/ui/daily.js) are wider than tall, so each place gets a tight crop of
 * what it's known for: Hong Kong's skyline, the tea house's window, Bangkok's towers (the Places
 * sheet's crop showed Hong Kong as sky, the user's note).
 */
const CARD = { hongKong: '20 296 350 274', teaHouse: '20 150 350 274', bangkok: '10 140 370 289', terrace: '40 200 310 242' };
const cards = new Map();
export async function cardPreview(id) {
  if (cards.has(id)) return cards.get(id);
  const url = sceneImage(await sceneParts(id), CARD[id] || CARD.terrace);
  cards.set(id, url);
  return url;
}

/**
 * The tea house is drawn into slots by style (js/places.js drawRoom), so its preview builds the room
 * from the same pieces, in the starting look or the player's; without this its card was a black square
 * (a player's bug report).
 */
function roomPiece(D, slot, look = PL.TH_START) {
  if (!D || !D.styles) return '';
  const st = D.styles, r = { ...PL.TH_START, ...look };
  const [x, y, w, h] = D.window;
  const svg = (inner) => `<svg viewBox="0 0 390 844">${inner}</svg>`;
  if (slot === 'thWall') return svg(`<defs><clipPath id="plThWin"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>${st.walls[r.thWall] || ''}<g clip-path="url(#plThWin)">${st.gardens[r.thWindow] || ''}</g>`);
  if (slot === 'thFrame') return svg((st.frames[`${r.thFrame}.${r.thShelves}`] || '') + (st.toppers[r.thTopper] || '') + (st.ceilings[r.thShelves] || '') + (st.shelves[r.thShelves] || ''));
  if (slot === 'thLower') return svg(D.keepsakes + D.glow + (st.floors[r.thFloor] || '') + (st.cabinets[r.thShelves] || '') + (st.plants[r.thPlants] || ''));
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
    return `<div class="pl-card${here ? ' here' : ''}">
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
