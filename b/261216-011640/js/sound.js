// Synthesised gameplay effects and the shared mixer for location tracks. Audio starts only after a tap.
// Two buses, as in iOS: sounds (effects and ambience) and music, each switched in Settings.
import * as B from './soundbank.js';
let ctx = null;
let sfx = null, music = null;
let soundVol = 1, musicVol = 1;
let muted = false;
let paused = false;
export const isPaused = () => paused || document.hidden;
const listeners = [];

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // Like the iOS game outside a sit: follow the silent switch and mix with the player's own music.
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (_) {}
    ctx = new AC();
    sfx = ctx.createGain(); sfx.gain.value = soundVol * soundVol; sfx.connect(ctx.destination);
    music = ctx.createGain(); music.gain.value = musicVol * musicVol; music.connect(ctx.destination);
    listeners.forEach((fn) => fn());
  }
  if (ctx.state === 'suspended' && !isPaused()) ctx.resume();
}

/** Called once the audio context exists (the soundscape starts then). */
export function onReady(fn) { listeners.push(fn); if (ctx) fn(); }
export const audio = () => ({ ctx, sfx, music });

// Sliders, 0…1, as in the iOS settings: squared, so the slider feels even. At 0 that part is off.
export function setSoundVolume(v) {
  soundVol = v; muted = v <= 0;
  if (sfx) sfx.gain.setTargetAtTime(v * v, ctx.currentTime, 0.05);
}
export function setMusicVolume(v) {
  musicVol = v;
  if (music) music.gain.setTargetAtTime(v * v, ctx.currentTime, 0.1);
}
export const volumes = () => ({ sound: soundVol, music: musicVol });

/** Stored volumes, 0…100. Old saves with the on/off switches move over. */
export function loadVolumes() {
  const read = (key, oldKey) => {
    const v = localStorage.getItem(key);
    if (v != null && Number.isFinite(Number(v))) return Math.min(100, Math.max(0, Number(v))) / 100;
    return localStorage.getItem(oldKey) === '1' ? 0 : 1;
  };
  setSoundVolume(read('zentea.soundVol', 'zentea.muted'));
  setMusicVolume(read('zentea.musicVol', 'zentea.musicOff'));
}
export function saveVolume(which, v) {
  localStorage.setItem(which === 'music' ? 'zentea.musicVol' : 'zentea.soundVol', String(Math.round(v * 100)));
  (which === 'music' ? setMusicVolume : setSoundVolume)(v);
}

/** The page went to the background or came back: nothing plays while it's hidden. */
export function pause(hidden) {
  paused = hidden;
  if (!ctx) return;
  if (hidden) ctx.suspend();
  else ctx.resume();
}

function tone(freq, start, dur, gain, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(sfx);
  o.start(start); o.stop(start + dur + 0.05);
}

/** A soft gong: a few inharmonic partials with a long tail. */
export function gong() {
  if (!ctx || muted) return;
  const t = ctx.currentTime + 0.02;
  [[110, 0.22, 5], [220.5, 0.1, 4], [297, 0.07, 3.2], [411, 0.05, 2.4], [553, 0.03, 1.6]].forEach(([f, g, d]) => tone(f, t, d, g));
}

/** Water on clay: a short, damp "plip". */
export function plip() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(900 + Math.random() * 200, t);
  o.frequency.exponentialRampToValueAtTime(380, t + 0.09);
  g.gain.setValueAtTime(0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  o.connect(g).connect(sfx);
  o.start(t); o.stop(t + 0.15);
}

export function coin() { play('coin'); }

export function chime(volume = 1) { play('chime', volume); }

/** The soft wooden "tok" on each tap, climbing the scale as Bun rises (iOS: step = lift / peak × 8); a brighter one in the rush, a dull one when tired. */
export function tok(height = 0, mode = 'plain') {
  if (mode === 'tired') return play('tiredTap', 0.8);
  if (mode === 'rush') return play('rushTap');
  play(`tap${Math.floor(Math.min(1, Math.max(0, height / 100)) * 8)}`, 0.8);
}

/** A soft, funny landing. */
export function plop() { play('plop'); }

/** The rising arpeggio, for a level (and at the tap peak, a little softer). */
export function arpeggio(volume = 1) { play('levelUp', volume); }

/** Water poured (iOS pour, 2.3 s, or the small pour, 1.3 s). */
export function pour(seconds = 1.6) { play(seconds >= 1.6 ? 'pour' : 'smallPour'); }

/** A tiny slurp for Bun's sip. */
export function slurp() { play('slurp'); }

// ---- Effects from the iOS sound bank (js/soundbank.js) ----

/** One effect at `volume` (as iOS node.volume), on the sounds bus. */
export function play(name, volume = 1) {
  if (!ctx || muted) return;
  const buf = B.effect(ctx, name);
  if (!buf) return;
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf; g.gain.value = volume;
  src.connect(g).connect(sfx);
  src.start();
}
export const rustle = () => play('rustle');
export const untie = () => play('untie');
export const clink = () => play('clink');
export const upgrade = () => play('upgrade');
