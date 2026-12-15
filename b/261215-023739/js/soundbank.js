// Every sound of the iOS game, synthesised the same way: a port of ZenBun/Sound/SoundBank.swift
// (and the plop and slurp from Meditation/Sounds.swift), sample by sample, with the same seeded
// noise, the same two-pole filters, the same lengths and the same peak levels. Buffers are made
// once, on first use, at the iOS rates (44.1 kHz effects, 22.05 kHz loops); Web Audio resamples.

export const EFFECT_RATE = 44100;
export const LOOP_RATE = 22050;

/** D major pentatonic from A3 up: the notes the music picks from. */
export const SCALE = [220.0, 246.94, 293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.26, 739.99, 880.0];

// ---------------------------------------------------------------- helpers (SoundBank's own)

/** A small, repeatable white noise (UInt32 arithmetic, as in Swift). */
function Noise(seed) {
  let state = (Math.imul(seed >>> 0, 2654435761) + 1) >>> 0;
  const unit = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return (state >>> 8) / 16777216; };
  return { unit, next: () => 2 * unit() - 1 };
}

/** RBJ cookbook two-pole filter; `keep` carries the state over when the coefficients change. */
function biquad(b, a, keep) {
  const f = { b0: b[0] / a[0], b1: b[1] / a[0], b2: b[2] / a[0], a1: a[1] / a[0], a2: a[2] / a[0], z1: keep ? keep.z1 : 0, z2: keep ? keep.z2 : 0 };
  f.process = (x) => { const y = f.b0 * x + f.z1; f.z1 = f.b1 * x - f.a1 * y + f.z2; f.z2 = f.b2 * x - f.a2 * y; return y; };
  return f;
}
const coeffs = (freq, q, rate) => { const w = 2 * Math.PI * freq / rate; return { alpha: Math.sin(w) / (2 * q), c: Math.cos(w) }; };
const lowpass = (freq, q, rate, keep) => { const { alpha, c } = coeffs(freq, q, rate); return biquad([(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + alpha, -2 * c, 1 - alpha], keep); };
const highpass = (freq, q, rate, keep) => { const { alpha, c } = coeffs(freq, q, rate); return biquad([(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + alpha, -2 * c, 1 - alpha], keep); };
const bandpass = (freq, q, rate, keep) => { const { alpha, c } = coeffs(freq, q, rate); return biquad([alpha, 0, -alpha], [1 + alpha, -2 * c, 1 - alpha], keep); };

const zeros = (n) => new Float32Array(n);
function mix(into, other, at, gain) {
  const start = Math.floor(at * EFFECT_RATE);
  for (let j = 0; j < other.length && start + j < into.length; j++) into[start + j] += other[j] * gain;
}
/** The last two seconds fade into the first two, so the loop has no seam. */
function seamless(x) {
  const fade = Math.floor(2 * LOOP_RATE), n = x.length - fade, out = x.slice(0, n);
  for (let i = 0; i < fade; i++) { const k = i / fade; out[i] = x[i] * k + x[n + i] * (1 - k); }
  return out;
}
function normalise(x, peak) {
  let top = 0;
  for (let i = 0; i < x.length; i++) top = Math.max(top, Math.abs(x[i]));
  const g = peak / Math.max(top, 0.0001);
  for (let i = 0; i < x.length; i++) x[i] *= g;
  return x;
}

function bell(partials, seconds, click = 0) {
  const n = Math.floor(seconds * EFFECT_RATE), out = zeros(n), noise = Noise(17);
  for (let i = 0; i < n; i++) {
    const t = i / EFFECT_RATE;
    let v = 0;
    for (const [f, a, d] of partials) v += a * Math.exp(-t / d) * Math.sin(2 * Math.PI * f * t);
    if (click > 0 && t < 0.004) v += click * noise.next() * (1 - t / 0.004);
    out[i] = v * Math.min(1, t / 0.002);
  }
  return out;
}
const tone = (f) => [[f, 1, 1.4], [2.76 * f, 0.38, 0.6], [5.4 * f, 0.16, 0.3], [2 * f, 0.12, 0.9]];

// ---------------------------------------------------------------- effects

function pour(seconds, seed) {
  const n = Math.floor(seconds * EFFECT_RATE), out = zeros(n), noise = Noise(seed);
  let band = bandpass(500, 1.1, EFFECT_RATE);
  const air = lowpass(4200, 0.7, EFFECT_RATE);
  const bubbles = [];
  let next = 0;
  while (next < n) { next += Math.floor(EFFECT_RATE * (0.015 + 0.05 * noise.unit())); bubbles.push([next, 380 + 520 * noise.unit()]); }
  for (let i = 0; i < n; i++) {
    const k = i / EFFECT_RATE / seconds;
    if (i % 256 === 0) band = bandpass(480 + 700 * k, 1.1, EFFECT_RATE, band);
    out[i] = 0.7 * band.process(noise.next());
  }
  const length = Math.floor(0.03 * EFFECT_RATE);
  for (const [start, bf] of bubbles) {
    if (start >= n) continue;
    for (let j = 0; j < length && start + j < n; j++) {
      const t = j / EFFECT_RATE;
      out[start + j] += 0.35 * Math.exp(-t / 0.009) * Math.sin(2 * Math.PI * bf * (1 + 0.5 * t / 0.03) * t);
    }
  }
  for (let i = 0; i < n; i++) {
    const t = i / EFFECT_RATE;
    out[i] = air.process(out[i]) * Math.min(1, t / 0.12) * Math.min(1, (seconds - t) / 0.4);
  }
  return out;
}

function rustle(seconds, seed) {
  const n = Math.floor(seconds * EFFECT_RATE), out = zeros(n), noise = Noise(seed), high = highpass(1800, 0.7, EFFECT_RATE);
  let crackle = 0;
  for (let i = 0; i < n; i++) {
    const t = i / EFFECT_RATE;
    if (noise.unit() < 0.0016) crackle = 1;
    crackle *= 0.993;
    out[i] = high.process(noise.next()) * (0.25 + crackle) * Math.min(1, t / 0.03) * Math.min(1, (seconds - t) / 0.15);
  }
  return out;
}

function zip(seconds) {
  const n = Math.floor(seconds * EFFECT_RATE), out = zeros(n), noise = Noise(21);
  let band = bandpass(1500, 3, EFFECT_RATE);
  for (let i = 0; i < n; i++) {
    const k = i / EFFECT_RATE / seconds;
    if (i % 128 === 0) band = bandpass(1500 + 3000 * k, 3, EFFECT_RATE, band);
    out[i] = band.process(noise.next()) * Math.sin(Math.PI * k);
  }
  return out;
}

function wood(f, seconds) {
  const n = Math.floor(seconds * EFFECT_RATE), out = zeros(n);
  for (let i = 0; i < n; i++) {
    const t = i / EFFECT_RATE;
    out[i] = (Math.exp(-t / 0.035) * Math.sin(2 * Math.PI * f * t) + 0.35 * Math.exp(-t / 0.015) * Math.sin(2 * Math.PI * 2.42 * f * t)) * Math.min(1, t / 0.0015);
  }
  return out;
}

function chirp(seed) {
  const noise = Noise(101 + seed * 7);
  const syllables = 3 + Math.floor(4 * noise.unit());
  const out = zeros(Math.floor(1.2 * EFFECT_RATE));
  let at = 0;
  const base = 2600 + 1800 * noise.unit();
  for (let s = 0; s < syllables; s++) {
    const length = 0.04 + 0.06 * noise.unit();
    const from = base * (0.8 + 0.5 * noise.unit()), to = base * (0.8 + 0.6 * noise.unit());
    const n = Math.floor(length * EFFECT_RATE);
    let phase = 0;
    for (let j = 0; j < n; j++) {
      const k = j / n;
      phase += 2 * Math.PI * (from + (to - from) * k * k) / EFFECT_RATE;
      const idx = Math.floor(at * EFFECT_RATE) + j;
      if (idx < out.length) out[idx] += Math.sin(Math.PI * k) * Math.sin(phase);
    }
    at += length + 0.025 + 0.06 * noise.unit();
  }
  return out;
}

function crane() {
  const out = zeros(Math.floor(2.6 * EFFECT_RATE)), low = lowpass(2400, 0.7, EFFECT_RATE);
  for (const [start, f0] of [[0, 560], [0.62, 600]]) {
    const length = 0.5, n = Math.floor(length * EFFECT_RATE);
    let phase = 0;
    for (let j = 0; j < n; j++) {
      const t = j / EFFECT_RATE, k = t / length;
      phase += 2 * Math.PI * f0 * (1.04 - 0.1 * k) / EFFECT_RATE;
      const rattle = 0.65 + 0.35 * Math.sin(2 * Math.PI * 27 * t);
      let v = 0;
      for (const [h, a] of [[1, 1], [2, 0.6], [3, 0.4], [4, 0.22], [5, 0.12]]) v += a * Math.sin(h * phase);
      out[Math.floor(start * EFFECT_RATE) + j] += v * rattle * Math.min(1, t / 0.04) * Math.pow(1 - k, 0.6);
    }
  }
  const echo = Math.floor(0.14 * EFFECT_RATE);
  for (let i = out.length - 1; i >= echo; i--) out[i] += 0.3 * out[i - echo];
  for (let i = 0; i < out.length; i++) out[i] = low.process(out[i]);
  return out;
}

function windChime(seed) {
  const noise = Noise(seed + 1), out = zeros(Math.floor(4.4 * EFFECT_RATE));
  const notes = [1174.66, 1318.51, 1479.98, 1760.0, 1975.53, 2349.32];
  const count = 3 + Math.floor(3 * noise.unit());
  let at = 0;
  for (let c = 0; c < count; c++) {
    const f = notes[Math.floor(noise.unit() * notes.length) % notes.length];
    mix(out, bell([[f, 1, 1.1], [2.76 * f, 0.3, 0.4]], 2), at, 0.5 + 0.5 * noise.unit());
    at += 0.18 + 0.5 * noise.unit();
  }
  return out;
}

function cricket(seed) {
  const rng = Noise(300 + seed);
  const f = 3500 + 500 * (rng.next() * 0.5 + 0.5);
  const pulses = 2 + (seed % 3), gap = 0.05 + 0.012 * (seed % 2);
  const n = Math.floor((pulses * gap + 0.25) * EFFECT_RATE), soft = lowpass(4200, 0.5, EFFECT_RATE), out = zeros(n);
  for (let i = 0; i < n; i++) {
    const t = i / EFFECT_RATE;
    let v = 0;
    for (let p = 0; p < pulses; p++) {
      const s = t - p * gap;
      if (s >= 0 && s < 0.03) v += (1 - 0.15 * p) * Math.sin(Math.PI * s / 0.03) ** 2 * Math.sin(2 * Math.PI * f * t);
    }
    out[i] = soft.process(v);
  }
  const echo = Math.floor(0.11 * EFFECT_RATE);
  for (let i = n - 1; i >= echo; i--) out[i] += 0.25 * out[i - echo];
  return out;
}

/** A soft, round "plop" (Sounds.makePlop): doughy, with a little thud. */
function plop() {
  const seconds = 0.22, n = Math.floor(seconds * EFFECT_RATE), out = zeros(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / EFFECT_RATE;
    phase += 2 * Math.PI * (120 + 260 * Math.exp(-t / 0.03)) / EFFECT_RATE;
    const env = Math.min(1, t / 0.004) * Math.exp(-t / 0.055) * Math.min(1, (seconds - t) / 0.03);
    out[i] = (Math.sin(phase) + 0.5 * Math.exp(-t / 0.04) * Math.sin(2 * Math.PI * 70 * t)) * env;
  }
  return out;
}

/** A tiny "slurp" (Sounds.makeSlurp): breathy noise through a narrow filter sliding upward. */
function slurp() {
  const seconds = 0.36, n = Math.floor(seconds * EFFECT_RATE), out = zeros(n);
  let low = 0, band = 0;
  for (let i = 0; i < n; i++) {
    const t = i / EFFECT_RATE;
    const f = 2 * Math.sin(Math.PI * (450 + 1500 * Math.pow(t / seconds, 1.5)) / EFFECT_RATE);
    const high = Math.random() * 2 - 1 - low - 0.16 * band;
    band += f * high; low += f * band;
    out[i] = band * (0.65 + 0.35 * Math.sin(2 * Math.PI * 19 * t)) * Math.min(1, t / 0.04) * Math.min(1, (seconds - t) / 0.1);
  }
  return out;
}

const EFFECTS = {
  pour: () => normalise(pour(2.3, 3), 0.42),
  smallPour: () => normalise(pour(1.3, 9), 0.3),
  clink: () => normalise(bell([[2630, 1, 0.22], [4110, 0.55, 0.12], [5870, 0.3, 0.07], [7240, 0.15, 0.04]], 0.6, 0.15), 0.32),
  coin: () => {
    const a = bell([[3150, 1, 0.16], [4720, 0.5, 0.09], [6300, 0.25, 0.05]], 0.55, 0.2);
    mix(a, bell([[3340, 1, 0.2], [5000, 0.5, 0.1], [6680, 0.25, 0.05]], 0.5, 0.2), 0.075, 0.8);
    return normalise(a, 0.3);
  },
  chime: () => normalise(bell(tone(880), 2.2), 0.28),
  upgrade: () => { const a = bell(tone(659.26), 1.8); mix(a, bell(tone(987.77), 1.8), 0.13, 0.9); return normalise(a, 0.3); },
  levelUp: () => {
    const a = zeros(Math.floor(3.2 * EFFECT_RATE));
    [587.33, 739.99, 880.0, 1174.66].forEach((f, i) => mix(a, bell(tone(f), 2.4), 0.12 * i, 0.8 + 0.06 * i));
    return normalise(a, 0.34);
  },
  rustle: () => normalise(rustle(0.5, 5), 0.3),
  untie: () => normalise(zip(0.28), 0.22),
  rushTap: () => { const a = wood(1174.66, 0.16); mix(a, bell([[2349, 0.5, 0.25], [3520, 0.25, 0.15]], 0.4), 0, 0.5); return normalise(a, 0.26); },
  tiredTap: () => normalise(wood(196, 0.14), 0.14),
  crane: () => normalise(crane(), 0.2),
  plop: () => normalise(plop(), 0.45),
  // The kiln (js/ui/kiln.js): a part sticking on, the lid set down, a brick knocked out, and the ring of fired
  // clay when tapped, high and clear for zhuni, soft and low for zisha (Dima).
  pop: () => normalise(wood(740, 0.09), 0.3),
  lidTok: () => normalise(wood(392, 0.14), 0.28),
  brick: () => { const a = wood(150, 0.22); mix(a, rustle(0.35, 11), 0.01, 0.5); return normalise(a, 0.38); },
  ringHigh: () => normalise(bell(tone(1318.5), 1.6, 0.1), 0.24),
  ringMid: () => normalise(bell(tone(1046.5), 1.6, 0.1), 0.24),
  ringLow: () => normalise(bell(tone(784), 1.4, 0.08), 0.22),
  slurp: () => normalise(slurp(), 0.22),
  horn: () => normalise(horn(), 0.16),
};
for (let s = 0; s < SCALE.length; s++) EFFECTS[`tap${s}`] = () => normalise(wood(SCALE[s] * 2, 0.16), 0.22);
for (let s = 0; s < 6; s++) {
  EFFECTS[`chirp${s}`] = () => normalise(chirp(s), 0.2);
  EFFECTS[`cricket${s}`] = () => normalise(cricket(s), 0.11);
}

/** The Star Ferry, far off: a low horn with a slow swell. */
function horn() {
  const seconds = 2.8, n = Math.floor(seconds * EFFECT_RATE), out = zeros(n), low = lowpass(800, 0.7, EFFECT_RATE);
  for (let i = 0; i < n; i++) {
    const t = i / EFFECT_RATE, f = 116 * (1 + 0.004 * Math.sin(2 * Math.PI * 5 * t));
    let v = 0;
    for (const [h, a] of [[1, 1], [2, 0.7], [3, 0.45], [4, 0.25], [5, 0.12]]) v += a * Math.sin(2 * Math.PI * h * f * t);
    out[i] = v * Math.min(1, t / 0.35) * Math.min(1, (seconds - t) / 0.9);
  }
  const echo = Math.floor(0.31 * EFFECT_RATE);
  for (let i = n - 1; i >= echo; i--) out[i] += 0.35 * out[i - echo];
  for (let i = 0; i < n; i++) out[i] = low.process(out[i]);
  return out;
}

// ---------------------------------------------------------------- loops

/** A city far below: a low steady hum with slow traffic swells. Quieter and lower at night. */
function city(seconds, night) {
  const n = Math.floor((seconds + 2) * LOOP_RATE), out = zeros(n), noise = Noise(night ? 52 : 51);
  let brown = 0;
  const low = lowpass(night ? 160 : 200, 0.6, LOOP_RATE), traffic = bandpass(500, 1.0, LOOP_RATE);
  for (let i = 0; i < n; i++) {
    const t = i / LOOP_RATE, white = noise.next();
    brown = 0.99 * brown + 0.1 * white;
    const swell = 0.5 + 0.5 * Math.sin(2 * Math.PI * t / 6.1) * Math.sin(2 * Math.PI * t / 3.7);
    out[i] = low.process(brown) * 1.2 + traffic.process(white) * (night ? 0.03 : 0.06) * swell;
  }
  return out;
}

/** Soft steady rain, a hiss with now and then a nearer drop. No thunder. */
function rain(seconds) {
  const n = Math.floor((seconds + 2) * LOOP_RATE), out = zeros(n), noise = Noise(81);
  const band = bandpass(2200, 0.5, LOOP_RATE), low = lowpass(5200, 0.6, LOOP_RATE);
  for (let i = 0; i < n; i++) {
    const t = i / LOOP_RATE;
    const swell = 0.85 + 0.1 * Math.sin(2 * Math.PI * t / 11) + 0.05 * Math.sin(2 * Math.PI * t / 4.3);
    out[i] = low.process(band.process(noise.next())) * swell;
  }
  // Nearer drops: tiny ticks on leaves and stone.
  const drops = Noise(82), tick = bandpass(3400, 3, LOOP_RATE);
  for (let t = 0.05; t < seconds + 1.9; t += 0.04 + 0.22 * drops.unit()) {
    const start = Math.floor(t * LOOP_RATE), gain = 0.25 + 0.35 * drops.unit();
    for (let k = 0; k < Math.floor(0.02 * LOOP_RATE) && start + k < n; k++) {
      out[start + k] += tick.process(drops.next()) * gain * Math.exp(-k / (0.004 * LOOP_RATE));
    }
  }
  return out;
}

function wind(seconds) {
  const n = Math.floor((seconds + 2) * LOOP_RATE), out = zeros(n), noise = Noise(41);
  let brown = 0;
  const low = lowpass(260, 0.5, LOOP_RATE);
  let air = lowpass(260, 0.5, LOOP_RATE);
  for (let i = 0; i < n; i++) {
    const t = i / LOOP_RATE;
    brown = 0.992 * brown + 0.08 * noise.next();
    if (i % 256 === 0) air = lowpass(300 + 120 * Math.sin(2 * Math.PI * t / 12), 0.5, LOOP_RATE, air);
    const swell = 0.82 + 0.12 * Math.sin(2 * Math.PI * t / 12) + 0.06 * Math.sin(2 * Math.PI * t / 5.3);
    out[i] = (low.process(brown) * 0.7 + air.process(brown) * 0.3) * swell;
  }
  return out;
}

function nightAir(seconds) {
  const n = Math.floor((seconds + 2) * LOOP_RATE), out = zeros(n), noise = Noise(71);
  let brown = 0;
  const low = lowpass(320, 0.6, LOOP_RATE), hush = bandpass(700, 0.5, LOOP_RATE);
  for (let i = 0; i < n; i++) {
    const t = i / LOOP_RATE, white = noise.next();
    brown = 0.992 * brown + 0.08 * white;
    const swell = 0.7 + 0.2 * Math.sin(2 * Math.PI * t / 10) + 0.1 * Math.sin(2 * Math.PI * t / 4.4);
    out[i] = (low.process(brown) + hush.process(white) * 0.02) * swell;
  }
  return out;
}

function drone(seconds) {
  const n = Math.floor((seconds + 2) * LOOP_RATE), out = zeros(n), noise = Noise(61), air = bandpass(900, 0.6, LOOP_RATE);
  const parts = [[73.42, 0.5, 9], [110, 0.4, 13], [146.83, 0.3, 17], [220, 0.12, 11]];
  for (let i = 0; i < n; i++) {
    const t = i / LOOP_RATE;
    let v = 0;
    for (const [f, a, period] of parts) v += a * (0.6 + 0.4 * Math.sin(2 * Math.PI * t / period)) * Math.sin(2 * Math.PI * f * t);
    out[i] = v + air.process(noise.next()) * 0.03;
  }
  return out;
}

const LOOPS = {
  wind: () => normalise(seamless(wind(24)), 0.3),
  nightAir: () => normalise(seamless(nightAir(20)), 0.22),
  drone: () => normalise(seamless(drone(24)), 0.5),
  city: () => normalise(seamless(city(18, false)), 0.3),
  cityNight: () => normalise(seamless(city(18, true)), 0.3),
  rain: () => normalise(seamless(rain(20)), 0.28),
};

/** A plucked string, like a guzheng heard from the next room (Karplus–Strong). */
function pluck(f) {
  const n = Math.floor(3.4 * EFFECT_RATE), period = Math.round(EFFECT_RATE / f);
  const noise = Noise(Math.floor(f));
  const line = new Float32Array(period);
  for (let i = 0; i < period; i++) line[i] = noise.next();
  const soft = lowpass(2600, 0.7, EFFECT_RATE), out = zeros(n);
  let last = 0;
  for (let i = 0; i < n; i++) {
    const j = i % period, v = line[j];
    line[j] = 0.4985 * (v + last);
    last = v;
    out[i] = soft.process(v) * Math.min(1, i / 40);
  }
  return normalise(out, 0.4);
}

// ---------------------------------------------------------------- buffers

const cache = new Map();
function toBuffer(ctx, key, make, rate) {
  if (cache.has(key)) return cache.get(key);
  const data = make();
  const buf = ctx.createBuffer(1, data.length, rate);
  buf.copyToChannel(data, 0);
  cache.set(key, buf);
  return buf;
}
export const effect = (ctx, name) => (EFFECTS[name] ? toBuffer(ctx, `e:${name}`, EFFECTS[name], EFFECT_RATE) : null);
export const loopSamples = name => LOOPS[name]();

// Keep at most one worker alive, even when the first tap requests both wind and
// music. Reuse an in-flight job when switching back to a place during synthesis.
const loops = new Map();
let queue = Promise.resolve();
let workerUnavailable = false;

function prepareLoop(name) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./loop-worker.js', import.meta.url), { type: 'module' });
    const timer = setTimeout(fail, 10000);
    function finish() {
      clearTimeout(timer);
      worker.terminate();
    }
    function fail() {
      finish();
      reject(new Error('Audio worker unavailable'));
    }
    worker.onerror = event => { event.preventDefault(); fail(); };
    worker.onmessageerror = fail;
    worker.onmessage = event => { finish(); resolve(event.data); };
    worker.postMessage(name);
  });
}

export function loop(ctx, name) {
  if (!loops.has(name)) {
    const job = queue.then(async () => {
      let samples;
      if (!workerUnavailable) {
        try { samples = await prepareLoop(name); }
        catch { workerUnavailable = true; }
      }
      // Older WebViews may block module workers. Yield between fallback loops.
      if (!samples) await new Promise(resolve => setTimeout(resolve, 50));
      return toBuffer(ctx, `l:${name}`, () => samples ?? loopSamples(name), LOOP_RATE);
    });
    loops.set(name, job);
    queue = job.catch(() => loops.delete(name));
  }
  return loops.get(name);
}
export const note = (ctx, index) => {
  const i = Math.min(Math.max(index, 0), SCALE.length - 1);
  return toBuffer(ctx, `n:${i}`, () => pluck(SCALE[i]), EFFECT_RATE);
};
/** A fresh wind chime each time, as iOS seeds it at random. */
export const windChimeBuffer = (ctx) => {
  const data = normalise(windChime(Math.floor(Math.random() * 1000)), 0.16);
  const buf = ctx.createBuffer(1, data.length, EFFECT_RATE);
  buf.copyToChannel(data, 0);
  return buf;
};
