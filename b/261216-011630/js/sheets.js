import { setCovered } from './ambient.js';

const fullScreen = new Set(['wardrobe', 'altar', 'collection', 'greenhouse', 'kiln']);
function coverStage(ctx, name) {
  const hidden = fullScreen.has(name);
  ctx.app.classList.toggle('stage-covered', hidden);
  setCovered(hidden);
}
// Bottom sheets over the terrace: shop, wardrobe, altar, journal, settings.
const builders = {};
let current = null;

export function registerSheet(name, build) { builders[name] = build; }
export const sheetOpen = (name) => (name ? !!current && current.name === name : !!current);

export function openSheet(name, ctx, arg) {
  const build = builders[name];
  if (!build) { console.warn('No sheet', name); return; }
  const el = ctx.$('sheet');
  current = { name, cleanup: null };
  el.className = `sheet sheet-${name}`;
  el.hidden = false;
  ctx.$('backdrop').hidden = false;
  ctx.app.classList.add('sheet-up');
  coverStage(ctx, name);
  current.cleanup = build(el, ctx, arg) || null;
}

export function closeSheet(ctx) {
  if (!current) return;
  if (current.cleanup) current.cleanup();
  current = null;
  coverStage(ctx, null);
  ctx.$('sheet').hidden = true;
  ctx.$('backdrop').hidden = true;
  ctx.app.classList.remove('sheet-up');
}
