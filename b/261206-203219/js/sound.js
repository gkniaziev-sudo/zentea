// Small synthesised sounds, like the iOS game: no audio files. Audio starts only after a tap.
// Two buses, as in iOS: sounds (effects and ambience) and music, each switched in Settings.
let ctx = null;
let sfx = null, music = null;
let soundVol = 1, musicVol = 1;
let muted = false;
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
  if (ctx.state === 'suspended' && !document.hidden) ctx.resume();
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

export function coin() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  tone(1568, t, 0.25, 0.08, 'triangle');
  tone(2093, t + 0.07, 0.35, 0.07, 'triangle');
}

export function chime() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  [587, 740, 880].forEach((f, i) => tone(f, t + i * 0.12, 1.4, 0.06, 'triangle'));
}

// D major pentatonic, as the iOS plucks.
const PENTA = [293.66, 329.63, 369.99, 440, 493.88];
/** The soft wooden "tok" on each tap, climbing the scale as Bun rises; brighter in the rush, dull when tired. */
export function tok(height = 0, mode = 'plain') {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const step = Math.min(14, Math.floor(height / 7));
  const f = PENTA[step % 5] * 2 ** Math.floor(step / 5) * (mode === 'tired' ? 0.5 : 1);
  const o = ctx.createOscillator(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  o.type = 'triangle'; o.frequency.value = f;
  lp.type = 'lowpass'; lp.frequency.value = mode === 'rush' ? 4200 : mode === 'tired' ? 700 : 1800;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(mode === 'rush' ? 0.12 : 0.08, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + (mode === 'tired' ? 0.08 : 0.16));
  o.connect(lp).connect(g).connect(sfx);
  o.start(t); o.stop(t + 0.2);
}

/** A soft, funny landing. */
export function plop() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(220, t);
  o.frequency.exponentialRampToValueAtTime(70, t + 0.18);
  g.gain.setValueAtTime(0.18, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(g).connect(sfx);
  o.start(t); o.stop(t + 0.25);
}

/** A rising arpeggio, for a level and the tap peak. */
export function arpeggio() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  [293.66, 369.99, 440, 587.33, 739.99].forEach((f, i) => tone(f, t + i * 0.09, 0.9, 0.06, 'triangle'));
}

/** Water poured: filtered noise that swells and fades. */
export function pour(seconds = 1.6) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = buf; bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.8;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.07, t + 0.25);
  g.gain.linearRampToValueAtTime(0.05, t + seconds - 0.4);
  g.gain.linearRampToValueAtTime(0, t + seconds);
  src.connect(bp).connect(g).connect(sfx);
  src.start(t);
}

/** A tiny slurp for Bun's sip. */
export function slurp() {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(500, t);
  o.frequency.linearRampToValueAtTime(900, t + 0.14);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(0.05, t + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
  o.connect(g).connect(sfx);
  o.start(t); o.stop(t + 0.2);
}
