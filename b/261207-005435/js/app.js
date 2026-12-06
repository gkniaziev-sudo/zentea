// Zen Tea: wires the game rules (core/), the art and the platform to the page.
import * as G from './core/game.js';
import { BY_ID, LEVELS } from './core/catalog.js';
import { TapMotion, PEAK, RUSH } from './core/tapmotion.js';
import { LINES, CAT, pick } from './core/lines.js';
import * as A from './art/art.js';
import * as SC from './scene.js';
import { t, tc, lang, apply as applyI18n, zen as fmtZen, rate as fmtRate } from './i18n.js';
import { store } from './storage.js';
import { BUILD } from './build.js';
import * as P from './platform.js';
import * as S from './sound.js';
import * as SS from './soundscape.js';
import * as AM from './ambient.js';
import { openSheet, closeSheet, sheetOpen, registerSheet } from './sheets.js';
import { shopSheet } from './ui/shop.js';
import { wardrobeSheet } from './ui/wardrobe.js';
import { altarSheet, journalSheet, settingsSheet } from './ui/misc.js';
import { collectionSheet } from './ui/collection.js';
import { placesSheet } from './ui/places.js';
import * as DE from './ui/decor.js';
import * as PL from './places.js';

registerSheet('shop', shopSheet);
registerSheet('wardrobe', wardrobeSheet);
registerSheet('altar', altarSheet);
registerSheet('journal', journalSheet);
registerSheet('settings', settingsSheet);
registerSheet('places', placesSheet);
registerSheet('plant', DE.plantSheet);
registerSheet('table', DE.tableSheet);
registerSheet('teaHouse', DE.teaHouseSheet);
registerSheet('collection', collectionSheet);

const params = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const app = $('app');
const stage = $('stage');
const now = () => Date.now();
const secs = () => performance.now() / 1000;

let state = G.newState(now());
const motion = new TapMotion();
const ui = { emptyCups: [false, false, false], refillAt: [0, 0, 0], lastLine: null, brewing: false, tiredLineSaid: false };

// ---------------------------------------------------------------- saving

let saveTimer = null, resetting = false;
function save() { clearTimeout(saveTimer); saveTimer = null; if (!resetting) store.save(state); }
async function reset() { resetting = true; await store.save(null); location.reload(); }
function saveSoon() { if (!saveTimer) saveTimer = setTimeout(save, 1500); }

// ---------------------------------------------------------------- layout

function scaleStage() {
  const w = app.clientWidth, h = app.clientHeight;
  const k = Math.max(w / 390, h / 844);
  stage.style.transform = `translateX(-50%) scale(${k})`;
  stage.dataset.k = k;
}

function isNight() {
  if (params.has('night')) return params.get('night') === '1';
  const h = new Date().getHours();
  return h >= 22 || h < 6;
}

// ---------------------------------------------------------------- Bun's lines and toasts

let bubbleTimer = null;
const queue = [];
export function say(text, ms = 3800) {
  if (!text) return;
  queue.push({ text, ms });
  if (!bubbleTimer) nextLine();
}
function nextLine() {
  const item = queue.shift();
  const el = $('bubble');
  if (!item) { el.classList.remove('show'); bubbleTimer = null; return; }
  el.textContent = item.text;
  el.classList.add('show');
  ui.lastLine = item.text;
  bubbleTimer = setTimeout(() => { el.classList.remove('show'); bubbleTimer = setTimeout(nextLine, 350); }, item.ms);
}
function hush() { queue.length = 0; clearTimeout(bubbleTimer); bubbleTimer = null; $('bubble').classList.remove('show'); }
const line = (group) => pick(group, lang, ui.lastLine);

let toastTimer = null;
export function toast(text, ms = 2600) {
  const el = $('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

// ---------------------------------------------------------------- rendering

function renderHUD() {
  const lv = G.level(state.qi);
  $('levelName').textContent = t(LEVELS[lv].name);
  $('qiFill').style.width = `${Math.round(G.levelProgress(state.qi) * 100)}%`;
  $('qiText').textContent = lv + 1 < LEVELS.length ? `${state.qi} / ${LEVELS[lv + 1].qi} ${t('qi')}` : `${state.qi} ${t('qi')}`;
  $('zen').textContent = fmtZen(state.zen);
  $('zenRate').textContent = t('{n} zen/sec', { n: fmtRate(G.zenPerSecond(state, now())) });
  const brewed = G.brewedToday(state, now());
  // The tea of the day stands in the dock only while it's due (the user's call): it comes when the
  // game opens or the new day starts, and leaves once it's brewed.
  $('brewLabel').textContent = t('Tea of the day');
  if (ui.teaDue === false && !brewed && state.flags.introSeen && !ui.brewing) teaArrived();
  ui.teaDue = !brewed;
  app.classList.toggle('tea-due', !brewed);
  $('placeName').textContent = t(PL.PLACE[state.place].name);
  // The tea house's own decor is sold only there, from a small house button (iOS).
  $('houseBtn').hidden = state.place !== 'teaHouse';
  $('brewBtn').classList.toggle('pulse', !brewed && (state.taps > 0 || state.days.length > 0));
  // Until the first tea is bought, the Shop glows once Bun has said there's enough zen for one.
  $('shopBtn').classList.toggle('pulse', !!state.flags.shopHinted && state.teas.length === 0);
  guide();
}

/** A new day while the game is open: the tea of the day comes back to the dock with a word. */
function teaArrived() {
  S.chime(0.4);
  if (!sheetOpen()) say(line(LINES.teaReady), 4200);
}

/**
 * The first steps, taught by doing (each line once): what the numbers are, the tea of the day,
 * the shop once there's enough zen for a first tea, and why collecting teas pays.
 */
function guide() {
  const f = state.flags;
  if (!f.introSeen || ui.brewing || sheetOpen() || app.classList.contains('delivering') || DE.isTrying() || Date.now() < (ui.quietUntil || 0)) return;
  if (!f.shopHinted && f.tapped && state.teas.length === 0 && state.zen >= G.priceOf(G.TEAS[0]) && G.brewedToday(state, now())) {
    f.shopHinted = true;
    say(line(LINES.shopHint), 6500);
    saveSoon();
  } else if (!f.firstTeaTaught && state.teas.length > 0) {
    f.firstTeaTaught = true;
    setTimeout(() => say(line(LINES.firstTea), 5200), 600);
    saveSoon();
  }
}

export function renderScene() {
  const n = now();
  const night = isNight();
  SS.setNight(night);
  AM.setNight(night);
  syncPlace(night);
  app.classList.toggle('is-night', night);
  app.classList.toggle('is-day', !night);
  SC.drawBun(stage, state.outfit);
  SC.drawAltar(stage, state.days.length, night);
  AM.setAltarDay(state.days.length);
  const d = DE.deck(state);
  SC.drawPlant(stage, d.plant, d.pot, night);
  SC.drawSeat(stage, d.cushion, d.rug, night);
  PL.setTeaHouseStyle(DE.roomStyle(state));
  if (d.cushion !== seatOn) { seatOn = d.cushion; placeBun(false); }
  $('tableLayer').innerHTML = SC.tableSVG(state, n, { night, empty: ui.emptyCups, look: d });
  $('steamLayer').innerHTML = SC.steamSVG(state, { empty: ui.emptyCups, look: d });
  $('cupHits').innerHTML = SC.cupHits(state);
  placeBun(false);
}

export function render() { renderHUD(); renderScene(); }

// ---------------------------------------------------------------- places

let placeShown = null;   // what the stage shows: 'terrace', or a place and the time of day
/** Puts the place in the stage; any change after the first crossfades from the old scene over 1.2 s. */
function syncPlace(night) {
  const id = state.place;
  const key = id === 'terrace' ? id : `${id}/${night}`;
  if (key === placeShown) { if (id === 'teaHouse') PL.drawShelves(state); return; }
  const ghost = placeShown === null ? null : ghostOf($('placeBox'));
  placeShown = key;
  PL.mount(stage, id, night, state).then((ok) => {
    if (!ok) { if (ghost) ghost.remove(); return; }
    AM.setPlace(id, PL.tick);
    SS.setPlace(id);
    if (!ghost) return;
    requestAnimationFrame(() => requestAnimationFrame(() => ghost.classList.add('gone')));
    setTimeout(() => ghost.remove(), 1400);
  });
}
/** The old scene, laid over the new one while it fades away (iOS draws the place just left on top). */
function ghostOf(box) {
  const g = box.cloneNode(true);
  g.removeAttribute('id');
  g.classList.add('place-ghost');
  for (const el of g.querySelectorAll('#placeBack, #placeFront, #placeLanterns, #skyLife')) el.removeAttribute('id');
  box.after(g);
  return g;
}
/** Goes to an open place: the crossfade, then a short line from Bun. */
function goTo(id) {
  if (id === state.place || !PL.isOpen(state, id)) return;
  state.place = id;
  save();
  renderHUD();
  hush();
  syncPlace(isNight());
  setTimeout(() => say(t(PL.PLACE[id].line), 5000), 1300);
}

let seatOn = 'red';   // the cushion on the deck, for how high Bun sits
/** Bun's resting height for his level; a level-up eases him up over 4 s. */
function placeBun(animate) {
  const rest = SC.restingLift(state.qi);
  const el = $('bunRest');
  el.style.transition = animate ? 'transform 4s cubic-bezier(0.45, 0, 0.3, 1)' : 'none';
  // Some cushions seat him higher (iOS seatLift); the shadow still measures from the cushion.
  el.style.transform = `translateY(${-(rest + A.seatLift(seatOn))}px)`;
  app.classList.toggle('floating', rest > 0.5);
  $('lip').style.display = rest > 18 ? 'none' : '';
  updateShadow(rest);
}
function updateShadow(rest, lift = 0) {
  const h = rest + lift;
  const k = Math.max(0.35, 1 - h / 140);
  $('bunShadow').style.transform = `scale(${k})`;
  $('bunShadow').style.opacity = h < 2 ? 0 : 0.45 * k;
}

// ---------------------------------------------------------------- taps

let raf = 0;
function loop() {
  const tNow = secs();
  const lift = motion.lift(tNow);
  const sq = motion.squash(tNow);
  $('bunLift').style.transform = `translateY(${-lift}px) scale(${2 - sq}, ${sq})`;
  updateShadow(SC.restingLift(state.qi), lift);
  const tired = motion.tired(tNow);
  app.classList.toggle('bun-tired', tired);
  $('sweat').style.transform = `scale(${0.4 + 0.6 * motion.restLeft(tNow)})`;
  if (motion.moving(tNow)) raf = requestAnimationFrame(loop);
  else { raf = 0; app.classList.remove('bun-tired'); }
}
const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

function onBunTap(e) {
  e.preventDefault();
  S.unlock();
  if (ui.brewing || sheetOpen()) return;
  const tNow = secs();
  const r = motion.tap(tNow);
  const gain = G.tap(state, now(), { rush: r.rush, tired: r.tired });
  if (!state.flags.tapped) { state.flags.tapped = true; hush(); }
  if (!state.flags.tapTaught && state.taps >= 12) { state.flags.tapTaught = true; say(line(LINES.tapTaught), 4200); }
  // The hop: a tiny squash on touch, then he lifts.
  const body = $('bunBody');
  body.classList.remove('hop'); void body.offsetWidth; body.classList.add('hop');
  floatGain(e, gain, r);
  if (r.tired) { S.tok(0, 'tired'); P.haptic('light'); }
  else if (r.peak) { S.arpeggio(0.7); P.haptic('heavy'); setTimeout(() => P.haptic('heavy'), 200); sparks(e); }
  else if (r.rush) { S.tok(motion.n, 'rush'); P.haptic('heavy'); }
  else { S.tok(motion.n); P.haptic('medium'); }
  if (r.peak) {
    setTimeout(() => { S.plop(); P.haptic('medium'); }, 800);
    if (!ui.tiredLineSaid) {
      ui.tiredLineSaid = true;
      setTimeout(() => say(G.brewedToday(state, now()) ? line(LINES.tired) : line(LINES.brewHint), 3000), 850);
    }
  }
  renderHUD();
  saveSoon();
  kick();
}

/** "+N" rising from the tap: big and neon in the rush, small and grey when he's tired. */
function floatGain(e, gain, r) {
  const el = document.createElement('div');
  el.className = 'float' + (r.tired ? ' tired' : r.rush || r.peak ? ' rush' : '');
  el.textContent = `+${fmtZen(gain)}`;
  const box = app.getBoundingClientRect();
  el.style.left = `${(e.clientX ?? box.width / 2) - box.left}px`;
  el.style.top = `${(e.clientY ?? box.height / 2) - box.top - 24}px`;
  $('floats').append(el);
  setTimeout(() => el.remove(), 1000);
  return el;
}

/** The peak tap's burst, as iOS: ten sparks fly out from its "+N", sparkles and dots in neon pink, violet and white. */
function sparks(e) {
  const box = app.getBoundingClientRect();
  const x = (e.clientX ?? box.width / 2) - box.left, y = (e.clientY ?? box.height / 2) - box.top - 24;
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('div');
    s.className = 'spark' + (i % 2 === 0 ? ' star' : '');
    const a = (i / 10) * Math.PI * 2 + 0.3, reach = 46 + (i % 3) * 8;
    s.style.left = `${x}px`; s.style.top = `${y}px`;
    s.style.background = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? '#FF4FD8' : '#9B6BFF';
    s.style.setProperty('--x0', `${Math.cos(a) * 8}px`);
    s.style.setProperty('--y0', `${Math.sin(a) * 8}px`);
    s.style.setProperty('--dx', `${Math.cos(a) * reach}px`);
    s.style.setProperty('--dy', `${Math.sin(a) * reach}px`);
    $('floats').append(s);
    setTimeout(() => s.remove(), 1000);
  }
}

// ---------------------------------------------------------------- tea for Bun from a cup

function onCupTap(e) {
  const b = e.target.closest('.cup-hit');
  if (!b || ui.brewing) return;
  S.unlock();
  const i = Number(b.dataset.place);
  if (ui.emptyCups[i]) { toast(t('The cup refills in a minute or two.')); return; }
  ui.emptyCups[i] = true;
  ui.refillAt[i] = now() + 120e3;
  app.classList.add('bun-sip');
  $('bunLift').closest('.bun-spot').style.setProperty('--lean', i === 2 ? '1' : '-1');
  S.slurp(); P.haptic('light');
  setTimeout(() => app.classList.remove('bun-sip'), 1600);
  if (Math.random() < 0.5) say(line(LINES.sip), 2200);
  renderScene();
}

function refillCups() {
  let changed = false;
  ui.refillAt.forEach((at, i) => { if (ui.emptyCups[i] && now() >= at) { ui.emptyCups[i] = false; changed = true; } });
  if (changed) renderScene();
}

// ---------------------------------------------------------------- the tea of the day

const brew = { step: 0, steps: [], tea: null, result: null };

function startBrew() {
  S.unlock();
  if (G.brewedToday(state, now())) {
    const next = new Date(); next.setHours(24, 0, 0, 0);
    const mins = Math.max(1, Math.round((next - now()) / 60000));
    const h = Math.floor(mins / 60), m = mins % 60;
    toast(t('Next tea in {h}', { h: h ? t('{h} h {m} min', { h, m }) : t('{m} min', { m }) }));
    return;
  }
  ui.brewing = true;
  hush();
  brew.tea = BY_ID.tea[G.teaOfTheDay(state, now())];
  brew.step = 0;
  brew.steps = ['intro', 'leaves', 'water', 'cup', 'toad'];
  app.classList.add('brewing');
  $('brew').hidden = false;
  $('brewDots').innerHTML = brew.steps.map(() => '<i></i>').join('');
  drawBrewStep();
}

function brewScene(step) {
  const tea = brew.tea;
  const v = BY_ID.teaware[state.vessel];
  const vessel = A.vesselSVG(v, G.patina(G.upgradeLevel(state, 'vessel', v.id)), v.art.teapot ? 80 : 60);
  const vw = v.art.teapot ? 150 : 130, vh = v.art.teapot ? 120 : 130;
  const cupId = state.table.find(Boolean) || 'clay';
  const liquor = A.LIQUOR[tea.group];
  const vesselAt = (x, y) => A.place(vessel, x - vw / 2, y - vh, vw, vh);
  const jar = A.place(A.jarSVG(tea, { size: 40 }), 0, 0, 72, 90);
  const steam = (x, y) => `<g class="brew-steam" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path class="wisp" d="M${x - 10} ${y} q-6 -10 0 -20 q6 -10 0 -20"/><path class="wisp" style="animation-delay:-1.2s" d="M${x} ${y - 4} q6 -10 0 -20 q-6 -10 0 -20"/><path class="wisp" style="animation-delay:-2.3s" d="M${x + 10} ${y} q-6 -10 0 -20 q6 -10 0 -20"/></g>`;
  const glow = '<defs><radialGradient id="brewGlow"><stop offset="0" stop-color="#F2B652" stop-opacity="0.35"/><stop offset="1" stop-color="#F2B652" stop-opacity="0"/></radialGradient></defs><ellipse cx="150" cy="170" rx="150" ry="120" fill="url(#brewGlow)"/>';
  let g = glow;
  if (step === 'intro') {
    g += `<g class="cat-in">${A.place(A.catSVG({ size: 70 }), 150, 96, 112, 134)}</g><g class="jar-in"><g transform="translate(64 120)">${jar}</g></g>`;
  } else if (step === 'leaves') {
    let leaves = '';
    for (let i = 0; i < 9; i++) leaves += `<ellipse class="leaf" style="animation-delay:${i * 0.12}s" cx="${136 + (i % 3) * 9}" cy="60" rx="4.5" ry="1.8" transform="rotate(${i * 37} ${136 + (i % 3) * 9} 60)" fill="${tea.group === 'black' || tea.group === 'puer' ? '#4A2E1E' : '#6E8A3A'}"/>`;
    g += vesselAt(150, 236) + `<g class="jar-tip"><g transform="translate(160 20) rotate(-35)">${A.place(A.jarSVG(tea, { size: 40 }), 0, 0, 56, 70)}</g></g>${leaves}`;
  } else if (step === 'water') {
    g += vesselAt(150, 236) + `<g class="kettle"><ellipse cx="224" cy="86" rx="34" ry="26" fill="#5A5E62"/><ellipse cx="216" cy="78" rx="12" ry="6" fill="#8A9096" opacity="0.6"/><path d="M192 90 q-22 -4 -34 -22" fill="none" stroke="#5A5E62" stroke-width="7" stroke-linecap="round"/><path d="M200 66 q24 -34 48 0" fill="none" stroke="#3A3E42" stroke-width="4"/><rect x="216" y="56" width="16" height="7" rx="3" fill="#3A3E42"/></g>
      <path class="stream" d="M158 70 Q150 110 150 150" fill="none" stroke="#CFE6F2" stroke-width="3" stroke-linecap="round" opacity="0.85"/>${steam(150, 140)}`;
  } else if (step === 'cup') {
    g += `<g class="vessel-tip">${vesselAt(118, 200)}</g>${A.place(A.cupSVG(BY_ID.cup[cupId], { liquor }, 60), 168, 150, 96, 96)}
      <path class="stream" d="M150 150 Q200 150 214 196" fill="none" stroke="${liquor}" stroke-width="3" stroke-linecap="round"/>${steam(216, 186)}`;
  } else if (step === 'toad') {
    g += `<g transform="translate(150 196) scale(4.2) translate(-119 -694)"><ellipse cx="119" cy="701.5" rx="14" ry="2.2" fill="#000" opacity="0.25"/><g id="bigToad">${A.toadShapes(G.toadPatina(state))}</g></g>
      <g class="cup-tip">${A.place(A.cupSVG(BY_ID.cup[cupId], { liquor }, 60), 168, 50, 80, 80)}</g>
      <g class="drops" fill="${liquor}"><circle cx="186" cy="118" r="3"/><circle class="d2" cx="186" cy="118" r="2.6"/><circle class="d3" cx="186" cy="118" r="2.2"/></g>`;
  }
  return `<svg viewBox="0 0 300 260" xmlns="http://www.w3.org/2000/svg">${g}</svg>`;
}

function drawBrewStep() {
  const step = brew.steps[brew.step];
  const name = tc(brew.tea.name);
  $('brewStage').innerHTML = brewScene(step);
  $('brewStage').dataset.step = step;
  [...$('brewDots').children].forEach((d, i) => d.classList.toggle('on', i <= brew.step));
  const titles = { intro: t('Today: {tea}', { tea: name }), leaves: t('A pinch of leaves'), water: t('Pour the water'), cup: t('Into the cup'), toad: t('The last drops for the toad') };
  $('brewTitle').textContent = titles[step];
  $('brewLine').textContent = step === 'intro' ? pick(CAT.brew, lang) : tc(brew.tea.region || '');
  $('brewTap').textContent = step === 'intro' ? t('Tap to brew') : t('Tap');
  if (step === 'water') { S.pour(1.8); P.haptic('light'); }
  if (step === 'cup') { S.pour(1.1); }
  if (step === 'toad') {
    setTimeout(() => { S.plip(); P.haptic('light'); }, 500);
    setTimeout(() => { S.plip(); }, 800);
    setTimeout(() => { const el = document.getElementById('bigToad'); if (el) el.innerHTML = A.toadShapes(Math.min(1, (state.toadPours + 1) / 60), 1); }, 1000);
  }
}

function brewNext() {
  if (!ui.brewing) return;
  P.haptic('light');
  brew.step += 1;
  if (brew.step < brew.steps.length) { drawBrewStep(); return; }
  finishBrew();
}

function finishBrew() {
  const r = G.brewDaily(state, now());
  save();
  $('brew').hidden = true;
  if (!r) { ui.brewing = false; app.classList.remove('brewing'); return; }
  brew.result = r;
  S.chime();
  $('rewardTitle').textContent = `${t('Tea of the day')} · ${tc(BY_ID.tea[r.tea].name)}`;
  $('rewardSub').textContent = t('Day {n}', { n: r.day });
  $('rewardGains').innerHTML = `<div class="gain qi">${t('+{n} qi', { n: r.qi })}</div><div class="gain zen">${t('+{n} zen', { n: fmtZen(r.zen) })}</div>`;
  const lines = [];
  if (r.levelAfter > r.levelBefore) lines.push(t('Bun rises: {level}.', { level: t(LEVELS[r.levelAfter].name) }));
  if (r.gift === 'clay') lines.push(t('The cat left you a clay cup. It earns on the table.'));
  for (const e of r.earned) lines.push(t('{item} is now in the wardrobe.', { item: tc(G.item(e.kind, e.id).name) }));
  if (r.day === 1) lines.unshift(t('Each tea of the day lifts Bun a little higher, and the altar gets a new piece.'));
  if (!lines.length) lines.push(t('Come back tomorrow for the next tea.'));
  $('rewardLine').textContent = lines.join(' ');
  $('rewardBtn').textContent = t('Thank you, Bun');
  $('reward').hidden = false;
  renderHUD();
}

function closeReward() {
  const r = brew.result;
  ui.quietUntil = Date.now() + 6000;   // Bun's own words after the tea first, then any hint
  $('reward').hidden = true;
  app.classList.remove('brewing');
  ui.brewing = false;
  renderScene();
  // Bun drinks, the altar takes its new item, a new level lifts him.
  app.classList.add('bun-sip');
  S.slurp();
  setTimeout(() => app.classList.remove('bun-sip'), 1600);
  $('altarMini').classList.remove('grow'); void $('altarMini').offsetWidth; $('altarMini').classList.add('grow');
  if (r && r.levelAfter > r.levelBefore) {
    placeBun(true);
    setTimeout(() => { S.arpeggio(); P.haptic('success'); say(line(LINES.levelUp)); }, 600);
  } else {
    placeBun(true);
    say(line(LINES.afterTea));
  }
  renderHUD();
}

// ---------------------------------------------------------------- welcome and away

function showWelcome() {
  $('welcome').hidden = false;
  app.classList.add('welcoming');
}
function closeWelcome() {
  S.unlock();
  state.flags.introSeen = true;
  save();
  $('welcome').hidden = true;
  app.classList.remove('welcoming');
  setTimeout(() => { if (!state.flags.tapped) say(line(LINES.tapHint), 60000); }, 500);
}

function showAway(gain) {
  if (gain < 1) return;
  $('awayText').textContent = t('While you were away, Bun brewed +{n} zen', { n: fmtZen(gain) });
  $('awayCard').hidden = false;
  $('awayCard').classList.add('show');
  setTimeout(() => S.coin(), 300);
  setTimeout(() => { $('awayCard').classList.remove('show'); setTimeout(() => { $('awayCard').hidden = true; }, 500); }, 4200);
}

// ---------------------------------------------------------------- time

function everySecond() {
  const r = G.tick(state, now());
  if (r.away) { showAway(r.gain); renderScene(); }
  refillCups();
  renderHUD();
  DE.tickBar(state);
}

function onHide() { G.tick(state, now()); save(); store.flush(); S.pause(true); }
function onShow() {
  S.pause(false);
  checkForUpdate();
  const r = G.tick(state, now());
  if (r.away) showAway(r.gain);
  render();
}

// ---------------------------------------------------------------- new versions

// Telegram keeps the page's files for a while. version.txt (never cached) names the newest
// published version; if this page is older it reloads itself once onto that version.
async function checkForUpdate() {
  if (BUILD === 'dev') return;
  try {
    const v = (await (await fetch(`version.txt?t=${Date.now()}`, { cache: 'no-store' })).text()).trim();
    if (!/^[0-9-]+$/.test(v) || v === BUILD || sessionStorage.getItem('zentea.reloadedFor') === v) return;
    sessionStorage.setItem('zentea.reloadedFor', v);
    save(); await store.flush();
    const q = new URLSearchParams(location.search);
    q.set('v', v);
    location.replace(`${location.pathname}?${q}${location.hash}`);
  } catch (_) { /* offline: play on */ }
}

// ---------------------------------------------------------------- boot

// The brush font (Ma Shan Zheng), cut to the characters the art and the teas use.
function loadBrushFont() {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=Ma+Shan+Zheng&text=${encodeURIComponent(A.brushText(G.TEAS.map((x) => x.glyph).join('')))}&display=swap`;
  document.head.append(link);
}

async function boot() {
  P.setup();
  loadBrushFont();
  S.loadVolumes();
  // Browsers start audio only from a tap: the first touch anywhere starts the soundscape.
  SS.start(isNight());
  document.addEventListener('pointerdown', () => S.unlock(), { capture: true });
  applyI18n();
  SC.buildStage(stage);
  AM.setAltarDay(state.days.length);
  AM.start($('skyLife'), $('catLayer'), $('guardLayer'), isNight());
  scaleStage();
  addEventListener('resize', scaleStage);
  for (const ev of ['viewportChanged', 'fullscreenChanged', 'safeAreaChanged', 'contentSafeAreaChanged']) window.Telegram?.WebApp?.onEvent?.(ev, scaleStage);

  const saved = await store.load();
  state = G.migrate(saved, now());
  if (params.get('debug') === 'fresh') state = G.newState(now());
  if (params.has('zen')) state.zen = Number(params.get('zen')) || 0;
  if (params.has('days')) { const n = Number(params.get('days')) || 0; state.days = Array.from({ length: n }, (_, i) => G.dayKey(now() - (n - i) * 86400e3)); state.qi = Math.max(state.qi, 20 + 10 * n); }
  const away = saved ? G.tick(state, now()) : { away: false };
  if (state.flags.altarOpened) app.classList.add('altar-opened');
  render();
  requestAnimationFrame(() => stage.classList.add('ready'));
  checkForUpdate();

  if (!state.flags.introSeen) showWelcome();
  else {
    if (away.away) showAway(away.gain);
    const due = !G.brewedToday(state, now());
    setTimeout(() => say(!state.flags.tapped ? line(LINES.tapHint) : due ? line(LINES.teaReady) : line(LINES.hello), state.flags.tapped ? 4200 : 60000), 900);
  }

  $('bunLift').addEventListener('pointerdown', onBunTap);
  $('cupHits').addEventListener('pointerdown', onCupTap);
  $('brewBtn').addEventListener('click', startBrew);
  $('brewTap').addEventListener('click', brewNext);
  $('rewardBtn').addEventListener('click', closeReward);
  $('welcomeBtn').addEventListener('click', closeWelcome);
  $('awayCard').addEventListener('click', () => { $('awayCard').hidden = true; });
  $('shopBtn').addEventListener('click', () => openSheet('shop', ctx));
  $('styleBtn').addEventListener('click', () => openSheet('wardrobe', ctx));
  $('altarHit').addEventListener('click', () => openSheet('altar', ctx));
  $('plantHit').addEventListener('click', () => { if (!DE.isTrying()) openSheet('plant', ctx); });
  // Not for a second after a delivery: its "Place it on the table" button lies over the table (iOS tableTapsFrom).
  $('tableHit').addEventListener('click', () => { if (!DE.isTrying() && !app.classList.contains('delivering') && Date.now() >= +(app.dataset.tableFrom || 0)) openSheet('table', ctx); });
  $('levelCard').addEventListener('click', () => openSheet('journal', ctx));
  $('settingsBtn').addEventListener('click', () => openSheet('settings', ctx));
  $('houseBtn').addEventListener('click', () => openSheet('teaHouse', ctx));
  $('placeBtn').addEventListener('click', () => openSheet('places', ctx));
  $('backdrop').addEventListener('click', () => closeSheet(ctx));

  setInterval(everySecond, 1000);
  setInterval(save, 5000);
  document.addEventListener('visibilitychange', () => (document.hidden ? onHide() : onShow()));
  addEventListener('pagehide', onHide);
  P.onActiveChange((active) => (active ? onShow() : onHide()));
  // A blink every 4–7 s.
  (function blink() {
    setTimeout(() => {
      const b = $('bunBody');
      b.classList.add('blink');
      setTimeout(() => b.classList.remove('blink'), 150);
      blink();
    }, 4000 + Math.random() * 3000);
  })();
}

/** What the sheets need from the app. */
export const ctx = {
  get state() { return state; },
  render, renderScene, renderHUD, save, say, hush, toast, line, $, app, stage, reset, goTo,
  close: () => closeSheet(ctx),
  openShop(tab) { closeSheet(ctx); openSheet('shop', ctx, { tab }); },
  openSheet(name, arg) { closeSheet(ctx); openSheet(name, ctx, arg); },
  /** A soft glow where a new cup landed, with a tiny haptic. */
  glowCup(place) { glowAt(SC.cupGlowPoint(state, place), 26); S.clink(); P.haptic('light'); },
  glowTable() { glowAt({ x: 232, y: 680 }, 60); },
  glowAt,
};

function glowAt(p, r) {
  if (!p) return;
  const g = document.createElement('div');
  g.className = 'table-glow';
  g.style.left = `${p.x - r}px`; g.style.top = `${p.y - r}px`; g.style.width = g.style.height = `${2 * r}px`;
  stage.append(g);
  setTimeout(() => g.remove(), 2200);
}

boot();
