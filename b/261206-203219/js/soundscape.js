// What plays in the background, after the iOS game's Soundscape: always far away, felt more
// than heard. The music (a soft drone with sparse plucked notes on a D major pentatonic scale)
// plays whenever its slider is up, whatever the time (the user's call: no silence by the clock).
// The ambience follows the scene: by day a dark, soft breath of air, birds now and then and a
// wind chime; on the night terrace the still night air and, rarely, a single cricket.
// Everything is synthesised, no files.
import { audio, onReady } from './sound.js';

const rand = (a, b) => a + Math.random() * (b - a);
const LEVEL = { air: 0.1, nightAir: 0.12, bird: 0.05, chime: 0.035, cricket: 0.03, drone: 0.03, pluck: 0.11 };

let night = false;
let started = false;
let airNode = null, airGain = null;
let droneGain = null;
const timers = {};

// ---------------------------------------------------------------- buffers

function brownLoop(ctx, seconds, seed) {
  const n = Math.floor(seconds * ctx.sampleRate);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b = 0, x = seed;
  const white = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 2147483648 - 1; };
  for (let i = 0; i < n; i++) { b = 0.992 * b + 0.08 * white(); d[i] = b; }
  // Crossfade the last half second into the start, so the loop has no seam.
  const fade = Math.floor(0.5 * ctx.sampleRate);
  for (let i = 0; i < fade; i++) {
    const k = i / fade;
    d[i] = d[i] * k + d[n - fade + i] * (1 - k);
  }
  let peak = 0;
  for (let i = 0; i < n - fade; i++) peak = Math.max(peak, Math.abs(d[i]));
  const out = ctx.createBuffer(1, n - fade, ctx.sampleRate);
  const o = out.getChannelData(0);
  for (let i = 0; i < n - fade; i++) o[i] = d[i] / (peak || 1);
  return out;
}

const plucks = {};
/** A plucked string, like a guzheng heard from the next room (Karplus–Strong, as in iOS). */
function pluckBuffer(ctx, f) {
  const key = f.toFixed(2);
  if (plucks[key]) return plucks[key];
  const rate = ctx.sampleRate, n = Math.floor(3.4 * rate), period = Math.round(rate / f);
  const line = new Float32Array(period);
  let x = Math.floor(f * 1000);
  for (let i = 0; i < period; i++) { x = (x * 1664525 + 1013904223) >>> 0; line[i] = x / 2147483648 - 1; }
  const buf = ctx.createBuffer(1, n, rate);
  const out = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < n; i++) {
    const j = i % period, v = line[j];
    line[j] = 0.4985 * (v + last);
    last = v;
    out[i] = v * Math.min(1, i / 40);
  }
  return (plucks[key] = buf);
}

// ---------------------------------------------------------------- layers

/** The air: brown noise through a low filter, swelling very slowly. Day and night differ in colour. */
function startAir(ctx, bus) {
  airGain = ctx.createGain();
  airGain.gain.value = 0;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass'; lp.Q.value = 0.6;
  airNode = { lp };
  const src = ctx.createBufferSource();
  src.buffer = brownLoop(ctx, 12, 71);
  src.loop = true;
  // A slow swell: two LFOs on the level, about 10 s and 4.4 s, as the iOS night air.
  const swell = ctx.createGain(); swell.gain.value = 0.75;
  [[10, 0.2], [4.4, 0.08]].forEach(([period, depth]) => {
    const lfo = ctx.createOscillator(), g = ctx.createGain();
    lfo.frequency.value = 1 / period; g.gain.value = depth;
    lfo.connect(g).connect(swell.gain); lfo.start();
  });
  src.connect(lp).connect(swell).connect(airGain).connect(bus);
  src.start();
}

/** The drone under the music: four quiet sines, each breathing on its own slow period. */
function startDrone(ctx, bus) {
  droneGain = ctx.createGain();
  droneGain.gain.value = 0;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
  [[73.42, 0.5, 9], [110, 0.4, 13], [146.83, 0.3, 17], [220, 0.12, 11]].forEach(([f, a, period]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f; g.gain.value = a * 0.6;
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 1 / period; lg.gain.value = a * 0.4;
    lfo.connect(lg).connect(g.gain);
    o.connect(g).connect(lp);
    o.start(); lfo.start();
  });
  lp.connect(droneGain).connect(bus);
}

// ---------------------------------------------------------------- events

function chirp(ctx, bus, volume) {
  const t = ctx.currentTime + 0.05;
  const syllables = 3 + Math.floor(Math.random() * 4);
  const base = rand(2600, 4400);
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  const g = ctx.createGain(); g.gain.value = volume;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
  if (pan) { pan.pan.value = rand(-0.7, 0.7); g.connect(lp).connect(pan).connect(bus); } else g.connect(lp).connect(bus);
  let at = t;
  for (let s = 0; s < syllables; s++) {
    const len = rand(0.04, 0.1);
    const o = ctx.createOscillator(), e = ctx.createGain();
    o.frequency.setValueAtTime(base * rand(0.8, 1.3), at);
    o.frequency.exponentialRampToValueAtTime(base * rand(0.8, 1.4), at + len);
    e.gain.setValueAtTime(0, at);
    e.gain.linearRampToValueAtTime(1, at + len / 2);
    e.gain.linearRampToValueAtTime(0, at + len);
    o.connect(e).connect(g);
    o.start(at); o.stop(at + len + 0.02);
    at += len + rand(0.025, 0.085);
  }
}

/** A wind chime: a few small bells, struck one after another by a breath of wind. */
function chime(ctx, bus) {
  const bells = [1046.5, 1174.66, 1396.91, 1567.98, 1760];
  let at = ctx.currentTime + 0.05;
  const strikes = 3 + Math.floor(Math.random() * 4);
  for (let i = 0; i < strikes; i++) {
    const f = bells[Math.floor(Math.random() * bells.length)];
    const v = LEVEL.chime * rand(0.5, 1);
    [[1, 1, 2.6], [2.76, 0.35, 1.2], [5.4, 0.12, 0.6]].forEach(([k, a, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f * k;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(v * a, at + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g).connect(bus);
      o.start(at); o.stop(at + d + 0.05);
    });
    at += rand(0.15, 0.5);
  }
}

/** One cricket, somewhere off in the dark: a short soft trill of two to four pulses, with an echo. */
function cricket(ctx, bus, volume) {
  const f = rand(3500, 4000), pulses = 2 + Math.floor(Math.random() * 3), gap = Math.random() < 0.5 ? 0.05 : 0.062;
  const t = ctx.currentTime + 0.05;
  const out = ctx.createGain(); out.gain.value = volume;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 4200;
  const echo = ctx.createDelay(); echo.delayTime.value = 0.11;
  const eg = ctx.createGain(); eg.gain.value = 0.25;
  out.connect(lp); lp.connect(bus); lp.connect(echo).connect(eg).connect(bus);
  for (let p = 0; p < pulses; p++) {
    const at = t + p * gap, o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(1 - 0.15 * p, at + 0.015);
    g.gain.linearRampToValueAtTime(0, at + 0.03);
    o.connect(g).connect(out);
    o.start(at); o.stop(at + 0.04);
  }
}

// D major pentatonic from D4, as the iOS plucks.
const SCALE = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880, 987.77, 1174.66];
function pluck(ctx, bus, index, volume) {
  const src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
  src.buffer = pluckBuffer(ctx, SCALE[index]);
  lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 0.7;
  g.gain.value = LEVEL.pluck * volume;
  src.connect(lp).connect(g).connect(bus);
  src.start();
}

// ---------------------------------------------------------------- scheduling

function every(name, first, fn) {
  clearTimeout(timers[name]);
  const run = () => {
    const next = document.hidden ? 1 : fn();   // nothing is played while the page is hidden
    timers[name] = setTimeout(run, (next ?? 1) * 1000);
  };
  timers[name] = setTimeout(run, first * 1000);
}

function startEvents() {
  const { ctx, sfx, music } = audio();
  every('birds', rand(4, 12), () => {
    if (night) return 5;
    chirp(ctx, sfx, LEVEL.bird * rand(0.5, 1));
    return Math.random() < 0.3 ? rand(1.2, 2.5) : rand(7, 20);
  });
  every('chime', rand(25, 60), () => {
    if (night) return 10;
    chime(ctx, sfx);
    return rand(40, 90);
  });
  every('cricket', rand(6, 12), () => {
    if (!night) return 5;
    cricket(ctx, sfx, LEVEL.cricket * rand(0.7, 1));
    if (Math.random() < 0.2) setTimeout(() => cricket(ctx, sfx, LEVEL.cricket * rand(0.35, 0.5)), rand(700, 1400));
    return rand(12, 25);
  });
  // Plucked notes, few and far apart, wandering the scale over the drone.
  let index = 4;
  every('music', 3, () => {
    index = Math.min(9, Math.max(2, index + Math.floor(rand(-2, 3))));
    pluck(ctx, music, index, rand(0.35, 0.6));
    if (Math.random() < 0.25) setTimeout(() => pluck(ctx, music, Math.min(10, index + 2), rand(0.2, 0.35)), rand(300, 500));
    return Math.random() < 0.15 ? rand(8, 14) : rand(2.4, 6);
  });
}

function applyTime(fade = 3) {
  const { ctx } = audio();
  if (!ctx || !started) return;
  const now = ctx.currentTime;
  // Day air is a little brighter than the night's low hush.
  airNode.lp.frequency.setTargetAtTime(night ? 320 : 420, now, fade / 3);
  airGain.gain.setTargetAtTime(night ? LEVEL.nightAir : LEVEL.air, now, fade / 3);
  droneGain.gain.setTargetAtTime(LEVEL.drone, now, fade / 3);
}

/** Day or night: the app calls this whenever the scene changes. */
export function setNight(n) {
  if (night === n) return;
  night = n;
  applyTime();
}

/** Starts with the first tap (browsers allow audio only then). */
export function start(isNight) {
  night = isNight;
  onReady(() => {
    if (started) return;
    const { ctx, sfx, music } = audio();
    started = true;
    startAir(ctx, sfx);
    startDrone(ctx, music);
    startEvents();
    applyTime(4);
  });
}
