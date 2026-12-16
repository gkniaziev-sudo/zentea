// Zen Tea: wires the game rules (core/), the art and the platform to the page.
import * as G from './core/game.js';
import { BY_ID, LEVELS } from './core/catalog.js';
import { TapMotion, PEAK, RUSH } from './core/tapmotion.js';
import { LINES, CAT, pick } from './core/lines.js';
import * as A from './art/art.js';
import * as SC from './scene.js';
import { t, tc, lang, plural, apply as applyI18n, zen as fmtZen, rate as fmtRate } from './i18n.js';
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
import { profileSheet } from './ui/profile.js';
import { daySheet } from './ui/daily.js';
import * as DY from './core/daily.js';
import * as GU from './core/guests.js';
import * as RD from './core/road.js';
import * as GL from './core/goals.js';
import { guestSheet } from './ui/guests.js';
import * as PT from './core/pot.js';
import { potSheet, potTime } from './ui/pot.js';
import { collectionSheet } from './ui/collection.js';
import { placesSheet } from './ui/places.js';
import * as DE from './ui/decor.js';
import { greenhouseSheet } from './ui/greenhouse.js';
import { kilnSheet } from './ui/kiln.js';
import * as KL from './core/kiln.js';
import * as PR from './core/presents.js';
import * as TD from './ui/teaday.js';
import { brewHeading } from './ui/brew.js';
import * as PL from './places.js';
import * as IV from './core/invite.js';
import { deliver } from './ui/parcel.js';

registerSheet('shop', shopSheet);
registerSheet('wardrobe', wardrobeSheet);
registerSheet('altar', altarSheet);
registerSheet('journal', journalSheet);
registerSheet('profile', profileSheet);
registerSheet('day', daySheet);
registerSheet('guest', guestSheet);
registerSheet('pot', potSheet);
registerSheet('settings', settingsSheet);
registerSheet('places', placesSheet);
registerSheet('plant', DE.plantSheet);
registerSheet('greenhouse', greenhouseSheet);
registerSheet('kiln', kilnSheet);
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
const ui = { emptyCups: [false, false, false], refillAt: [0, 0, 0], lastLine: null, brewing: false, tiredLineSaid: false, peakAt: 0, touchedAt: Date.now(), idleAt: 0 };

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
  if (typeof renderScene === 'function' && $('guestLayer')?.innerHTML) renderScene();
}

/**
 * Where today's guest can sit, in scene units: feet just above the dock (which is in screen pixels, so on
 * a phone with a deep bottom inset it covers more of the deck) and head below the altar, or its label
 * while that still shows; the guest shrinks a little if the gap is short. The user saw the Shop button
 * over the frog in Telegram.
 */
function guestRoom() {
  const k = +stage.dataset.k || 1, dock = $('dock');
  const dockTop = dock ? 844 - (app.getBoundingClientRect().bottom - dock.getBoundingClientRect().top) / k : 844;
  const feet = Math.min(754, dockTop - 6);
  const top = app.classList.contains('altar-opened') ? 646 : 660;
  return { feet, top, h: Math.max(40, feet - top) };
}

function isNight() {
  if (params.has('night')) return params.get('night') === '1';
  const h = new Date().getHours();
  return h >= 22 || h < 6;
}

// ---------------------------------------------------------------- Bun's lines and toasts

let bubbleTimer = null;
const queue = [];
let held = null;   // a line Bun wanted to say while the cat was delivering: said once the cat leaves
export function say(text, ms = 3800) {
  if (!text) return;
  if (app.classList.contains('delivering')) { held = { text, ms }; return; }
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
/** The guest's own line, in a bubble over their head on the deck. */
let guestTimer = null;
function guestSay(text, ms = 3800) {
  const el = $('guestSay'), room = guestRoom(), g = guestHere();
  if (!el || !g) return;
  el.textContent = text;
  // Beside the guest's head, tail pointing back at them: above it the bubble lay on the altar's label.
  el.style.top = `${room.feet - Math.min(room.h, 80) + 4}px`;
  el.classList.add('show');
  clearTimeout(guestTimer);
  guestTimer = setTimeout(() => el.classList.remove('show'), ms);
}
function hush() { queue.length = 0; clearTimeout(bubbleTimer); bubbleTimer = null; $('bubble').classList.remove('show'); }
const line = (group) => pick(group, lang, ui.lastLine);

let toastTimer = null;
export function toast(text, ms = 2600, { top = false } = {}) {
  const el = $('toast');
  el.textContent = text;
  el.classList.toggle('top', top);   // over a sheet's buttons, say it up top instead
  el.classList.toggle('over-sheet', !top && sheetOpen());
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
  // The kiln's button at the right edge: an ember while a pot fires, gold once it has cooled.
  const firing = state.kiln?.firing;
  $('kilnBtn').classList.toggle('firing', !!firing && !KL.ready(state, now()));
  $('kilnBtn').classList.toggle('ready', !!firing && KL.ready(state, now()));
  potHUD();
  $('brewBtn').classList.toggle('pulse', !brewed && (state.taps > 0 || state.days.length > 0));
  // Until the first tea is bought, the Shop glows once Bun has said there's enough zen for one.
  $('shopBtn').classList.toggle('pulse', !!state.flags.shopHinted && state.teas.length === 0);
  dayTasks();
  guide();
}

/**
 * The day's tasks and Bun's whim (js/core/daily.js), from the first day of tea on: the scroll button
 * in the HUD row with a badge for what's ready to collect, and a word when a task is done.
 */
function dayTasks() {
  const btn = $('dayBtn');
  // From the second day of play: day one is only Bun, the shop and the tea of the day.
  btn.hidden = state.days.length === 0 || G.teaDay(state, now()) < RD.TASKS_DAY || !state.flags.introSeen;
  if (btn.hidden) return;
  guestCheck();
  const d = DY.today(state, now(), { places: PL.PLACES.filter((p) => PL.isOpen(state, p.id)).length, guestFits: GU.canAnswer(state) });
  const ready = DY.waiting(state) + RD.readyDays(state).length + GL.readyGoals(state);   // tasks, day bonuses and big tasks to collect
  btn.dataset.badge = ready ? String(ready) : '';
  // The star is gold while there's something to do or collect today, white once it's all done (the user's call).
  // Only what can be done now: a whim no tea of the player's answers, or a trip with one place, doesn't count.
  const guest = GU.present(state, now());
  const whimNow = d.whim && !d.whim.served && state.teas.some((x) => DY.fits(DY.WHIM[d.whim.id], x));
  const todo = ready || d.tasks.some((x) => !x.claimed) || (guest && guest.seen && !guest.served && GU.canAnswer(state)) || whimNow;
  btn.classList.toggle('idle', !todo);
  btn.classList.toggle('fresh', !ready && !d.seen);
  d.told = d.told || [];
  d.tasks.forEach((task, i) => {
    if (task.claimed || d.told.includes(i) || !DY.done(state, task)) return;
    d.told.push(i);
    if (!ui.brewing && !sheetOpen('day')) { toast(t('Task done: {x}', { x: t(DY.TASKS[task.id].line, { n: task.goal }) })); S.chime(0.5); P.haptic('light'); }
    saveSoon();
  });
}

/**
 * Guests (js/core/guests.js): one comes while the game is open, up to three a day; when one first shows
 * up, the deck redraws, they fade in and Bun says so. They stay an hour, then fade out with a word.
 */
let guestShown = null;
const bootAt = Date.now();   // the visit on the deck, so a leaving one is noticed
function guestCheck() {
  if (guestShown && !GU.present(state, now())) {
    const gone = guestShown; guestShown = null;
    if (!sheetOpen('guest')) {
      const layer = $('guestLayer');
      layer.classList.remove('arrive'); layer.classList.add('leave');
      setTimeout(() => { layer.classList.remove('leave'); renderScene(); }, 1200);
      if (!ui.brewing && !sheetOpen()) say(t('{name} went home. See you!', { name: tc(GU.GUEST[gone.id].name) }), 3600);
    } else renderScene();
  }
  const g = GU.guestToday(state, now());
  if (g && g.seen) guestShown = g;
  if (!g || g.seen || ui.brewing || app.classList.contains('delivering') || sheetOpen()) return;
  // Not over Bun's hello or a toast: on opening, three messages came at once (the experts' review).
  if (bubbleTimer || $('toast').classList.contains('show') || Date.now() < bootAt + 5000) return;
  guestShown = g;
  g.seen = true;
  renderScene();
  const layer = $('guestLayer');
  layer.classList.remove('arrive'); void layer.getBoundingClientRect(); layer.classList.add('arrive');
  S.chime(0.35);
  say(t('Ooh, a guest! {name}’s here. Tap to pour.', { name: tc(GU.GUEST[g.id].name) }), 5200);
  saveSoon();
}

/**
 * The pot on a timer (js/core/pot.js) in the dock's middle when the tea of the day isn't due: "Brew",
 * the time left with a bar, or gold "Pour +N" when ready, which Bun says once.
 */
function potHUD() {
  const on = state.days.length > 0 && !!state.flags.introSeen;
  app.classList.toggle('pot-on', on);
  if (!on) return;
  const n = now(), st = PT.potState(state, n), btn = $('potBtn');
  btn.classList.toggle('brewing', st === 'brewing');
  btn.classList.toggle('ready', st === 'ready');
  $('potLabel').textContent = st === 'idle' ? t('Brew') : st === 'ready' ? t('Pour +{n}', { n: fmtZen(state.pot.zen) }) : potTime(PT.potLeft(state, n));
  $('potBar').style.width = `${Math.round(100 * PT.potProgress(state, n))}%`;
  btn.setAttribute('aria-label', st === 'idle' ? t('Infusions on a timer') : $('potLabel').textContent);
  if (st === 'ready' && !state.pot.told) {
    state.pot.told = true; saveSoon();
    if (!ui.brewing && !sheetOpen()) { S.chime(0.5); say(line(LINES.potReady), 4200); }
  }
}

/** Pours a ready pot: tea into the cups, Bun sips, coins. */
function pourPot() {
  const got = PT.collectPot(state, now());
  if (!got) return;
  S.pour(1.6); setTimeout(() => S.coin(), 700); P.haptic('success');
  toast(t('+{n} zen', { n: fmtZen(got) }));
  ctx.glowTable();
  setTimeout(sip, 900);
  save(); renderHUD();
}

/** The guest on the deck, if one is here and has been seen arriving. */
function guestHere() {
  const g = GU.present(state, now());
  return g && g.seen ? g : null;
}

/** Bun sips (from the whim, or a cup). */
function sip() {
  app.classList.add('bun-sip');
  S.slurp();
  setTimeout(() => app.classList.remove('bun-sip'), 1600);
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
    setTimeout(() => { say(line(LINES.firstTea), 5200); toast(t('Every tea you own adds 2% to all zen.'), 4200); }, 600);
    saveSoon();
  } else if (!f.tasksTold && !$('dayBtn').hidden && !bubbleTimer) {
    // The day's tasks are new today: that's the one thing Bun points at, the whim is in the same scroll.
    f.tasksTold = true;
    if (state.daily) state.daily.whimSaid = true;
    $('dayBtn').classList.add('pulse');
    say(line(LINES.tasksNew), 5200);
    saveSoon();
  } else if (state.daily && state.daily.whim && !state.daily.whim.served && !state.daily.whimSaid && G.brewedToday(state, now()) && !bubbleTimer) {
    state.daily.whimSaid = true;
    say(`${t(DY.WHIM[state.daily.whim.id].line)} ${t('(tap the star)')}`, 5200);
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
  SC.drawBun(stage, state.outfit, night);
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
  const guest = guestHere();
  const room = guestRoom();
  $('guestLayer').innerHTML = SC.guestSVG(guest, guest && guest.served ? A.liquorOf(BY_ID.tea[guest.served]) : null, room, guest && PR.bowlFor(state, guest.id));
  $('guestHit').hidden = !guest;
  if (guest) Object.assign($('guestHit').style, { top: `${room.feet - room.h - 6}px`, height: `${room.h + 16}px` });
  if (guest) $('guestHit').setAttribute('aria-label', tc(GU.GUEST[guest.id].name));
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
  DY.count(state, 'trips');
  save();
  renderHUD();
  hush();
  syncPlace(isNight());
  setTimeout(() => say(t(PL.PLACE[id].line), 5000), 1300);
}

let lastBunTap = 0;
let seatOn = 'red';   // the cushion on the deck, for how high Bun sits
/** Bun's resting height for his level; a level-up eases him up over 4 s. */
function placeBun(animate) {
  const rest = SC.restingLift(state.qi);
  const el = $('bunRest');
  el.style.transition = animate ? 'transform 4s cubic-bezier(0.45, 0, 0.3, 1)' : 'none';
  // Some cushions seat him higher (iOS seatLift); the shadow still measures from the cushion.
  el.style.transform = `translateY(${-(rest + A.seatLift(seatOn))}px)`;
  app.classList.toggle('floating', rest > 0.5);
  app.style.setProperty('--bun-lift', `${Math.round(rest + A.seatLift(seatOn))}px`);   // his word rises with him
  $('lip').style.display = rest > 18 ? 'none' : '';
  updateShadow(rest);
}
function updateShadow(rest, lift = 0) {
  const h = rest + lift;
  const k = Math.max(0.5, 1 - h / 200);
  // A soft shadow on the cushion that shrinks and fades as he rises; never a dark hole (the user's note).
  $('bunShadow').style.transform = `scale(${k})`;
  $('bunShadow').style.opacity = h < 2 ? 0.45 : 0.2 + 0.4 * k;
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
  // The day's full-worth taps are used up (G.RULES.tapsFullPerDay): Bun says so once, then taps give half.
  if (!r.tired && G.tapsToday(state, now()) === G.RULES.tapsFullPerDay) say(t('Phew, the dough is tired. Taps give half now.'), 3600);
  else chatter(r);
  if (r.tired) { S.tok(0, 'tired'); P.haptic('light'); }
  else if (r.peak) { S.arpeggio(0.7); P.haptic('heavy'); setTimeout(() => P.haptic('heavy'), 200); sparks(e); DY.count(state, 'peaks'); }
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

/**
 * Bun's word while tapped (VOICE.md): the first rush tap of a climb, now and then on the way up (about
 * one tap in 25, not within 15 s of the last), and once if tapped while he's flat after the peak.
 */
function chatter(r) {
  const n = Date.now();
  if (r.peak) { ui.peakAt = n; return; }
  if (bubbleTimer) return;
  if (r.tired) {
    if (n - ui.peakAt > 4500 && (ui.tiredTapAt || 0) < ui.peakAt) { ui.tiredTapAt = n; say(line(LINES.tiredTap), 2400); }
    return;
  }
  if (r.rush) {
    if (n - (ui.rushAt || 0) > 20000) { ui.rushAt = n; say(line(LINES.rush), 1600); }
    return;
  }
  if (state.flags.tapTaught && n - (ui.tapSaidAt || 0) > 15000 && Math.random() < 0.04) { ui.tapSaidAt = n; say(line(LINES.tap), 1600); }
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
  DY.count(state, 'sips');
  saveSoon();
  if (Math.random() < 0.5) say(line(LINES.sip), 2200);
  const liquid = $('tableLayer').querySelector(`.cup-on-table[data-place="${i}"] .liquor`);
  if (liquid) {
    liquid.setAttribute('opacity', '0');
    liquid.classList.add('tea-sip');
    $('steamLayer').querySelector(`[data-steam="${i}"]`)?.remove();
  } else refreshTea(); // handmade cups have their own shapes
}

function refreshTea() {
  const look = DE.deck(state), empty = ui.emptyCups;
  $('tableLayer').innerHTML = SC.tableSVG(state, now(), { night:isNight(), empty, look });
  $('steamLayer').innerHTML = SC.steamSVG(state, { empty, look });
}

function refillCups() {
  let changed = false;
  ui.refillAt.forEach((at, i) => { if (ui.emptyCups[i] && now() >= at) { ui.emptyCups[i] = false; changed = true; } });
  if (changed) refreshTea();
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

function drawBrewStep() {
  const step = brew.steps[brew.step];
  const name = tc(brew.tea.name);
  const v = BY_ID.teaware[state.vessel];
  brew.art = { tea: brew.tea, vessel: v, cup: BY_ID.cup[state.table.find(Boolean) || 'clay'],
    patina: G.toadPatina(state), nextPatina: Math.min(1, (state.toadPours + 1) / 60) };
  // A new tap replaces the step and cancels any remaining pour.
  const stage = $('brewStage');
  stage.innerHTML = TD.teaDaySVG(step, brew.art);
  stage.classList.remove('step-in'); void stage.offsetWidth; stage.classList.add('step-in');
  stage.dataset.step = step;
  [...$('brewDots').children].forEach((d, i) => d.classList.toggle('on', i <= brew.step));
  const titles = { intro: t('Today: {tea}', { tea: name }), leaves: t('A pinch of leaves'), water: t('Pour the water'), cup: t('Into the cup'), toad: t('A drop for the toad') };
  $('brewTitle').textContent = titles[step];
  const lines = { intro: pick(CAT.brew, lang), leaves: tc(brew.tea.region || ''), water: brewHeading(brew.tea),
    cup: t('The last drops are the best.'), toad: t('The toad darkens with every pour.') };
  $('brewLine').textContent = lines[step];
  $('brewTap').textContent = step === 'intro' ? t('Tap to brew') : t('Tap');
  if (step === 'water') { S.pour(1.8); P.haptic('light'); }
  if (step === 'cup') { S.pour(1.1); }
  if (step === 'toad') {
    setTimeout(() => { S.plip(); P.haptic('light'); }, 300);
    setTimeout(() => { S.plip(); }, 600);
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
  if (r.levelAfter > r.levelBefore) lines.push(t('New level: {level}.', { level: t(LEVELS[r.levelAfter].name) }));
  if (r.gift === 'clay') lines.push(t('The cat gave you a clay cup. It earns zen.'));
  for (const e of r.earned) lines.push(t('{item} is now in the wardrobe.', { item: tc(G.item(e.kind, e.id).name) }));
  if (r.day === 1) lines.unshift(t('New tea tomorrow, and Bun flies higher again.'));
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
  // Then what's near on the road: Hong Kong after the very first tea, or whatever comes tomorrow.
  const tease = RD.teaseAfterTea(state, now());
  if (tease) {
    ui.quietUntil = Date.now() + 10000;
    setTimeout(() => { if (!ui.brewing && !sheetOpen()) say(t(tease), 4800); }, r && r.levelAfter > r.levelBefore ? 5200 : 4400);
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
  // Came through a friend's link: the cat brings their cup first (js/core/invite.js).
  if (state.flags.friendGift === 'due') setTimeout(() => {
    const id = IV.grantFriendGift(state);
    if (!id) return;
    save();
    deliver(ctx, 'cup', id, { gift: true, from: 'friend', place: state.table.indexOf(id) });
  }, 900);
}

function showAway(gain) {
  if (gain < 1) return;
  $('awayText').textContent = t('While you were away: +{n} zen', { n: fmtZen(gain) });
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
  idleLine();
}

/** After a quiet minute (no touch, nothing on screen), Bun says something small; at most every 2.5 minutes. */
function idleLine() {
  const n = Date.now();
  if (n - ui.touchedAt < 55000 || n - ui.idleAt < 150000 || bubbleTimer || document.hidden) return;
  if (!state.flags.tapped || ui.brewing || sheetOpen() || app.classList.contains('delivering') || DE.isTrying()) return;
  ui.idleAt = n;
  say(line(isNight() ? LINES.idleNight : LINES.idle), 3400);
}

/** Bun's word on something the cat just brought, once it's in its place (the first tea has its own). */
function afterDelivery(kind) {
  const later = held; held = null;
  if (kind === 'tea' && state.teas.length <= 1) { if (later) setTimeout(() => say(later.text, later.ms), 500); return; }
  setTimeout(() => { say(line(kind === 'gift' ? LINES.newGift : kind === 'tea' ? LINES.newTea : LINES.newWare), 3200); if (later) say(later.text, later.ms); }, 500);
}

function onHide() { G.tick(state, now()); save(); store.flush(); S.pause(true); }
function onShow() {
  store.check();   // another phone may have played since: its copy then replaces this one (onRemote)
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

  // A newer copy from another phone (found late, or on coming back): keep it and start again from it.
  store.onRemote(() => { resetting = true; location.reload(); });
  const saved = await store.load();
  state = G.migrate(saved, now());
  // Saves from before the road (Dec 2026) already know the day's tasks: no "new" line for them.
  if (state.daily && !('tasksTold' in state.flags)) state.flags.tasksTold = true;
  // Saves from before the day bonuses: the days already past count as collected, today's is there.
  // The first kiln's pots (a whole shop shape, painted strokes) become pots of parts.
  if (state.kiln) KL.kilnOf(state);
  if (!state.road) { state.road = {}; for (let n = 1; n < state.days.length; n++) state.road[n] = { old: true }; }
  if (params.get('debug') === 'fresh') state = G.newState(now());
  if (params.has('zen')) state.zen = Number(params.get('zen')) || 0;
  // Testing: ?teas=milk,lapsang adds teas to the collection, ?daily=new makes today's tasks and whim again.
  if (params.has('teas')) for (const id of params.get('teas').split(',')) if (BY_ID.tea[id] && !state.teas.includes(id)) state.teas.push(id);
  if (params.has('cups')) params.get('cups').split(',').filter((id) => BY_ID.cup[id]).slice(0, 3).forEach((id, i) => { if (!state.cups.includes(id)) state.cups.push(id); state.table[i] = id; });
  if (params.get('daily') === 'new') { state.daily = null; state.guest = null; state.guestDay = null; }
  if (params.has('days')) { const n = Number(params.get('days')) || 0; state.days = Array.from({ length: n }, (_, i) => G.dayKey(now() - (n - i) * 86400e3)); state.qi = Math.max(state.qi, 20 + 10 * n); }
  // ?guestLeaves=10: the guest on the deck leaves in that many seconds (to try a leaving).
  if (params.has('guestLeaves') && state.guest) state.guest.leaves = now() + 1000 * (Number(params.get('guestLeaves')) || 0);
  // ?guest=panda brings that guest today (with ?days and ?teas, since guests come from the second day of tea).
  // ?kpots=1 puts three fired pieces on the kiln's shelf, one to each guest's taste (to try presents).
  if (params.has('kpots')) {
    const samples = [
      { shape: 'round', parts: { spout: 'curve', handle: 'bamboo', lid: 'dome', knob: 'ball' }, colours: { body: 'milk', spout: 'ink', handle: 'ink', lid: 'ink', knob: 'ink' } },
      { kind: 'cup', shape: 'lotus', colours: { body: 'teal', inside: 'milk' }, bands: [{ k: 'waves', y: 0.5, s: 1, c: 'milk' }] },
      { shape: 'pear', parts: { spout: 'straight', handle: 'loop', lid: 'dome', knob: 'ball' }, colours: { body: 'sky', spout: 'sky', handle: 'sky', lid: 'cobalt', knob: 'milk' }, stamps: [{ k: 'plum', x: -6, y: 14, s: 1.2, c: 'rose' }] },
    ];
    samples.forEach((d, i) => { state.zen += KL.firePrice(); KL.fire(state, { ...KL.newDraft(d.kind), ...d }, now() - 1e7 + i * 1000); KL.takeOut(state, now()); });
  }
  if (params.has('guest') && GU.GUEST[params.get('guest')]) { state.guest = null; state.guestDay = null; const g = GU.guestToday(state, now()); if (g) { GU.entry(state, g.id).visits -= 1; g.id = params.get('guest'); g.wish = GU.GUEST[g.id].wishes[0]; GU.entry(state, g.id).visits += 1; } }
  // ?robe=dragon puts that robe on (to look at the legendary ones).
  if (params.has('robe') && BY_ID.robe[params.get('robe')]) { const r = params.get('robe'); if (!state.robes.includes(r)) state.robes.push(r); state.outfit.robe = r; }
  IV.markInvite(state, P.startParam());   // came through a friend's link (after ?debug=fresh, so it can be tried)
  const gone = saved ? now() - state.lastSeen : 0;   // how long the game was closed, for Bun's hello
  const away = saved ? G.tick(state, now()) : { away: false };
  if (state.flags.altarOpened) app.classList.add('altar-opened');
  render();
  requestAnimationFrame(() => stage.classList.add('ready'));
  checkForUpdate();
  // ?kiln=decor opens the potter's kiln on that step (to look at it while building).
  if (params.has('kiln')) {
    state.flags.introSeen = true;
    const k = KL.kilnOf(state);
    if (!k.draft) k.draft = KL.newDraft();
    // &kpot=1 a sample pot: parts on, two colours, a few strokes and stamps
    if (params.get('kpot') === '1') Object.assign(k.draft, { parts: { spout: 'swan', handle: 'ear', lid: 'flower', knob: 'flower' }, colours: { body: 'sky', spout: 'butter', handle: 'butter', lid: 'coral', knob: 'milk' },
      marks: [{ t: 'paint', c: 'milk', w: 1.6, p: [-18, -8, -10, -12, -2, -9, 6, -13, 14, -9] }], stamps: [{ k: 'plum', x: -6, y: -20, s: 0.9, c: 'rose' }, { k: 'cloud', x: 10, y: -21, s: 0.7, c: 'milk' }] });
    if (params.get('kiln')) k.draft.step = params.get('kiln');
    setTimeout(() => openSheet('kiln', ctx), 50);
  }

  if (!state.flags.introSeen) showWelcome();
  else {
    if (away.away) showAway(away.gain);
    const due = !G.brewedToday(state, now());
    setTimeout(() => {
      if (!state.flags.tapped) { say(line(LINES.tapHint), 60000); return; }
      // A day or more away, or the night, has a hello of its own; then the tea of the day if it's due.
      const back = gone >= 3 * 86400e3 ? LINES.helloLong : gone >= 86400e3 ? LINES.helloBack : null;
      if (back) say(line(back), 4200);
      if (due) say(line(LINES.teaReady), 4200);
      else if (!back) say(line(isNight() ? LINES.helloNight : LINES.hello), 4200);
    }, 900);
  }

  document.addEventListener('pointerdown', () => { ui.touchedAt = Date.now(); }, { capture: true, passive: true });
  $('bunLift').addEventListener('pointerdown', (e) => { lastBunTap = Date.now(); onBunTap(e); });
  $('cupHits').addEventListener('pointerdown', onCupTap);
  $('brewBtn').addEventListener('click', startBrew);
  $('brewTap').addEventListener('click', brewNext);
  $('rewardBtn').addEventListener('click', closeReward);
  $('welcomeBtn').addEventListener('click', closeWelcome);
  $('awayCard').addEventListener('click', () => { $('awayCard').hidden = true; });
  $('shopBtn').addEventListener('click', () => openSheet('shop', ctx));
  $('styleBtn').addEventListener('click', () => openSheet('wardrobe', ctx));
  // Like the plant: a tap within 0.9 s of tapping Bun is meant for Bun (the user kept opening the altar).
  $('altarHit').addEventListener('click', () => { if (Date.now() - lastBunTap > 900) openSheet('altar', ctx); });
  // While tapping Bun, a finger that slips onto the plant doesn't open its card.
  $('plantHit').addEventListener('click', () => { if (!DE.isTrying() && Date.now() - lastBunTap > 900) openSheet('plant', ctx); });
  // Not for a second after a delivery: its "Place it on the table" button lies over the table (iOS tableTapsFrom).
  $('potBtn').addEventListener('click', () => { if (PT.potState(state, now()) === 'ready') pourPot(); else openSheet('pot', ctx); });
  $('guestHit').addEventListener('click', () => { if (!DE.isTrying() && !app.classList.contains('delivering') && guestHere()) { P.haptic('light'); openSheet('guest', ctx); } });
  $('tableHit').addEventListener('click', () => { if (!DE.isTrying() && !app.classList.contains('delivering') && Date.now() >= +(app.dataset.tableFrom || 0)) openSheet('table', ctx); });
  $('levelCard').addEventListener('click', () => openSheet('profile', ctx));
  $('settingsBtn').addEventListener('click', () => openSheet('settings', ctx));
  $('kilnBtn').addEventListener('click', () => openSheet('kiln', ctx));
  $('houseBtn').addEventListener('click', () => openSheet('teaHouse', ctx));
  $('placeBtn').addEventListener('click', () => openSheet('places', ctx));
  $('dayBtn').addEventListener('click', () => { $('dayBtn').classList.remove('pulse'); openSheet('day', ctx); });
  $('backdrop').addEventListener('click', () => closeSheet(ctx));

  // Telegram can minimise the Mini App without hiding the document. Resume only
  // when both agree, and account for time away once, even if both send events.
  let telegramActive = true, pagePresent = true, active = true;
  function syncActivity() {
    const next = telegramActive && pagePresent && !document.hidden;
    if (active === next) return;
    active = next;
    AM.setActive(active);
    if (active) onShow();
    else onHide();
  }
  document.addEventListener('visibilitychange', syncActivity);
  addEventListener('pagehide', () => { pagePresent = false; syncActivity(); });
  addEventListener('pageshow', () => { pagePresent = true; syncActivity(); });
  P.onActiveChange(value => { telegramActive = value; syncActivity(); });
  syncActivity();
  setInterval(() => { if (active) everySecond(); }, 1000);
  setInterval(() => { if (active) save(); }, 5000);
  // A blink every 4–7 s.
  (function blink() {
    setTimeout(() => {
      if (!active) return blink();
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
  render, renderScene, renderHUD, save, say, guestSay, hush, toast, line, $, app, stage, reset, goTo, isNight, sip, pourPot, afterDelivery,
  close: () => closeSheet(ctx),
  openShop(tab) { closeSheet(ctx); openSheet('shop', ctx, { tab }); },
  openSheet(name, arg) { closeSheet(ctx); openSheet(name, ctx, arg); },
  /** A soft glow where a new cup landed, with a tiny haptic. */
  glowCup(place) { glowAt(SC.cupGlowPoint(state, place), 26); S.clink(); P.haptic('light'); },
  glowTable() { glowAt({ x: A.TABLE.vesselX, y: 680 }, 60); },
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
