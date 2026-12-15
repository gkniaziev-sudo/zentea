// The approved 48 s mixes are split into music and environment. The quieter
// environmental balance is already in the recordings. Keep the two sliders,
// and use the original synthesis if a file is unavailable in the WebView.
import { audio, onReady, isPaused } from './sound.js';
import * as B from './soundbank.js';
import { nextFlock } from './ambient.js';

const AMBIENCE_GAIN = 10 ** (-3 / 20);
const FADE = 1.2;
let place = 'terrace', night = false, started = false;
let current = null, loading = null, eventTimer = null;
let decoder;

// Decode at the masters' native rate. Otherwise decodeAudioData upsamples
// every 48 s layer to the phone's output rate and keeps that larger buffer.
async function recording(id, layer, signal) {
  // A stalled connection should not leave the previous place playing forever.
  const download = new AbortController();
  const cancel = () => download.abort();
  signal.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(cancel, 12000);
  try {
    return await decode(id, layer, download.signal);
  } finally {
    clearTimeout(timeout);
    signal.removeEventListener('abort', cancel);
  }
}

async function decode(id, layer, signal) {
  const url = new URL(`./audio/${id}-${layer}.m4a`, import.meta.url);
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Audio ${response.status}`);
  const data = await response.arrayBuffer();
  if (signal.aborted) throw new Error('Audio download cancelled');
  decoder ??= typeof OfflineAudioContext === 'function'
    ? new OfflineAudioContext(2, 1, 32000) : audio().ctx;
  return decoder.decodeAudioData(data);
}

async function prepare(id, layer, signal) {
  const { ctx } = audio();
  // Keep the terrace quiet at night, without daytime birds.
  if (layer === 'nightAir') {
    return { buffer: await B.loop(ctx, 'nightAir'), volume: .35 * AMBIENCE_GAIN };
  }
  try {
    return { buffer: await recording(id, layer, signal), volume: 1 };
  } catch (error) {
    if (signal.aborted) return null;
    console.warn('Using synthesised audio for', id, layer, error);
    const music = layer === 'music';
    const name = music ? 'drone' : id === 'teaHouse' ? 'rain' : id === 'terrace' ? 'wind' : 'city';
    return { buffer: await B.loop(ctx, name), volume: music ? .45 : .28 * AMBIENCE_GAIN };
  }
}

function play({ buffer, volume }, bus, when) {
  const { ctx } = audio();
  const src = ctx.createBufferSource(), gain = ctx.createGain();
  src.buffer = buffer;
  src.loop = true;
  gain.gain.setValueAtTime(0, when);
  gain.gain.linearRampToValueAtTime(volume, when + FADE);
  src.connect(gain).connect(bus);
  src.start(when);
  return { src, gain };
}

function fadeOut(track, when) {
  if (!track) return;
  const { src, gain } = track;
  const level = gain.gain.value;
  gain.gain.cancelScheduledValues(when);
  gain.gain.setValueAtTime(level, when);
  gain.gain.linearRampToValueAtTime(0, when + FADE);
  src.stop(when + FADE + .05);
  src.onended = () => { src.disconnect(); gain.disconnect(); };
}

// Both files start on one audio clock. Keep only the current pair after the
// fade, and never let a slow download take over a more recent selection.
async function switchMix() {
  const id = place;
  const layer = night && id === 'terrace' ? 'nightAir' : 'air';
  const key = id + '/' + layer;
  if (loading?.key === key) return;
  loading?.controller.abort();
  loading = null;
  if (current?.key === key) return;
  const controller = new AbortController();
  const { signal } = controller;
  loading = { key, controller };
  const keepMusic = current?.id === id;
  try {
    const [score, surroundings] = await Promise.all([
      keepMusic ? null : prepare(id, 'music', signal),
      prepare(id, layer, signal),
    ]);
    if (signal.aborted) return;
    const { ctx, music, sfx } = audio();
    const when = ctx.currentTime;
    const song = keepMusic ? current.song : play(score, music, when);
    const air = play(surroundings, sfx, when);
    if (!keepMusic) fadeOut(current?.song, when);
    fadeOut(current?.air, when);
    current = { key, id, song, air };
  } catch (error) {
    if (!signal.aborted) console.warn('Could not start location audio', error);
  } finally {
    if (loading?.controller === controller) loading = null;
  }
}

// Chimes, chirps and the distant ferry are in the recordings. Only the
// calls timed to the visible cranes and occasional night crickets are live.
function scheduleCall() {
  clearTimeout(eventTimer);
  if (place !== 'terrace') return;
  const now = Date.now() / 1000;
  const wait = night ? 12 + Math.random() * 13 : nextFlock(now) + 4 - now;
  eventTimer = setTimeout(() => {
    if (!isPaused() && current?.id === 'terrace') {
      const { ctx, sfx } = audio();
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = B.effect(ctx, night ? `cricket${Math.floor(Math.random() * 6)}` : 'crane');
      gain.gain.value = (night ? .8 : .55) * AMBIENCE_GAIN;
      src.connect(gain).connect(sfx);
      src.start();
    }
    scheduleCall();
  }, wait * 1000);
}

function update() {
  if (!started) return;
  switchMix();
  scheduleCall();
}

export function setNight(value) {
  if (night === value) return;
  night = value;
  update();
}

export function setPlace(id) {
  if (place === id) return;
  place = id;
  update();
}

export function start(isNight) {
  night = isNight;
  onReady(() => {
    if (started) return;
    started = true;
    update();
  });
}
