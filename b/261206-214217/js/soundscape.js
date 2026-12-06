// What plays in the background, ported from the iOS game (Sound/Soundscape.swift) with the sounds
// of its sound bank (js/soundbank.js): always far away, felt more than heard.
// - Music: the drone (a low open fifth on D that breathes, at 0.45) with plucked notes wandering
//   the D major pentatonic, 0.35–0.6, now and then an echo two steps up, a note every 2.4–6 s or a
//   rest of 8–14 s. It plays whenever its slider is up, whatever the hour (the user's call).
// - Ambience: by day the wind loop (a dark breath of air, at 0.28), birds every 7–20 s (sometimes
//   a quick answer), a wind chime every 40–90 s and the cranes' call as each flock passes; on the
//   night terrace the night air (0.35) and, rarely, a single cricket. Loops crossfade over 2 s.
// - Places: Hong Kong and Bangkok have the city's hum (quieter and lower at night) and on the Peak
//   a distant ferry horn every 100–200 s; the tea house only the rain on the roof, day and night.
import { audio, onReady } from './sound.js';
import * as B from './soundbank.js';
import { nextFlock } from './ambient.js';

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (n) => Math.floor(Math.random() * n);

let night = false;
let place = 'terrace';
const city = () => place === 'hongKong' || place === 'bangkok';
let started = false;
let ambience = null;   // { name, src, gain }
let events = null;     // a cancel flag for the current event loop
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));

function play(buf, volume, bus) {
  const { ctx } = audio();
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = buf; g.gain.value = volume;
  src.connect(g).connect(bus);
  src.start();
}
const effect = (name, volume) => { const { ctx, sfx } = audio(); play(B.effect(ctx, name), volume, sfx); };

/** A long loop faded in over `fade` seconds; returns its gain to fade out later. */
function startLoop(name, volume, bus, fade) {
  const { ctx } = audio();
  const src = ctx.createBufferSource(), g = ctx.createGain();
  src.buffer = B.loop(ctx, name); src.loop = true;
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(volume, ctx.currentTime + fade);
  src.connect(g).connect(bus);
  src.start();
  return { name, src, gain: g };
}
function stopLoop(l, fade) {
  if (!l) return;
  const { ctx } = audio();
  l.gain.gain.cancelScheduledValues(ctx.currentTime);
  l.gain.gain.setValueAtTime(l.gain.gain.value, ctx.currentTime);
  l.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + fade);
  l.src.stop(ctx.currentTime + fade + 0.1);
}

/** Day: the wind (the city, the rain); night: the night air. Crossfaded over 2 s. */
function setAmbience() {
  const { sfx } = audio();
  const name = place === 'teaHouse' ? 'rain' : city() ? (night ? 'cityNight' : 'city') : night ? 'nightAir' : 'wind';
  if (ambience && ambience.name === name) return;
  stopLoop(ambience, 2);
  ambience = startLoop(name, night ? 0.35 : 0.28, sfx, 2);
}

const hidden = () => document.hidden;

/** Plucked notes, few and far apart, wandering the pentatonic scale over the drone. */
async function playPlucks() {
  const { ctx, music } = audio();
  let index = 5;
  await sleep(3);
  for (;;) {
    if (!hidden()) {
      index = Math.min(9, Math.max(2, index + pick(5) - 2));
      play(B.note(ctx, index), rand(0.35, 0.6), music);
      if (Math.random() < 0.25) {
        await sleep(rand(0.3, 0.5));
        play(B.note(ctx, Math.min(10, index + 2)), rand(0.2, 0.35), music);
      }
    }
    await sleep(Math.random() < 0.15 ? rand(8, 14) : rand(2.4, 6));
  }
}

/** Birds, a wind chime and the cranes' call by day; at night now and then a single cricket. */
async function playEvents(token) {
  const now = () => Date.now() / 1000;
  if (place !== 'terrace') {
    // Indoors only the rain; in Bangkok only the city; on the Peak the ferry now and then.
    if (place !== 'hongKong' || night) return;
    let nextHorn = now() + rand(40, 90);
    while (!token.cancelled) {
      if (now() >= nextHorn) {
        if (!hidden()) effect('horn', 0.6);
        nextHorn = now() + rand(100, 200);
      }
      await sleep(Math.max(0.2, nextHorn - now()));
    }
    return;
  }
  if (night) {
    await sleep(rand(6, 12));
    while (!token.cancelled) {
      if (!hidden()) {
        effect(`cricket${pick(6)}`, rand(0.7, 1));
        if (Math.random() < 0.2) {
          await sleep(rand(0.7, 1.4));
          if (token.cancelled) return;
          effect(`cricket${pick(6)}`, rand(0.35, 0.5));
        }
      }
      await sleep(rand(12, 25));
    }
    return;
  }
  let nextChirp = now() + rand(4, 12), nextChime = now() + rand(25, 60);
  let nextCrane = nextFlock(now()) + 4;   // a flock is high in the arch about 4 s after it sets off
  while (!token.cancelled) {
    const t = now();
    if (t >= nextChirp) {
      if (!hidden()) effect(`chirp${pick(6)}`, rand(0.35, 0.7));
      nextChirp = t + (Math.random() < 0.3 ? rand(1.2, 2.5) : rand(7, 20));
    }
    if (t >= nextChime) {
      if (!hidden()) { const { ctx, sfx } = audio(); play(B.windChimeBuffer(ctx), 0.6, sfx); }
      nextChime = t + rand(40, 90);
    }
    if (t >= nextCrane) {
      if (!hidden()) effect('crane', 0.55);
      nextCrane = nextFlock(t) + 4;
    }
    await sleep(Math.max(0.2, Math.min(nextChirp, nextChime, nextCrane) - now()));
  }
}

function restartEvents() {
  if (events) events.cancelled = true;
  events = { cancelled: false };
  playEvents(events);
}

/** Day or night: the app calls this whenever the scene changes. */
export function setNight(n) {
  if (night === n) return;
  night = n;
  if (!started) return;
  setAmbience();
  restartEvents();
}

/** The place shown: its own ambience and events. */
export function setPlace(p) {
  if (place === p) return;
  place = p;
  if (!started) return;
  setAmbience();
  restartEvents();
}

/** Starts with the first tap (browsers allow audio only then). */
export function start(isNight) {
  night = isNight;
  onReady(() => {
    if (started) return;
    started = true;
    // Synthesising the loops takes a moment, so it waits for the tap's own sound to go first.
    setTimeout(() => {
      const { music } = audio();
      setAmbience();
      startLoop('drone', 0.45, music, 4);
      restartEvents();
      playPlucks();
    }, 60);
  });
}
