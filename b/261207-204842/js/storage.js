// Where progress lives. One small async interface, so the game never knows the backend:
// localStorage always (fast, works offline and in a plain browser), and inside Telegram also the
// bot's CloudStorage, so progress follows the player to another phone. Whichever copy was saved
// later wins on load. A Telegram Serverless endpoint could implement the same methods later.

const KEY = 'zentea.state.v1';

export function localStore(key = KEY) {
  return {
    async load() {
      try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        // Unreadable save: keep it aside instead of overwriting it.
        try { localStorage.setItem(key + '.broken.' + Date.now(), localStorage.getItem(key) || ''); } catch (_) {}
        return null;
      }
    },
    async save(state) {
      try {
        if (state == null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(state));
      } catch (_) { /* private mode or full */ }
    },
  };
}

/*
 * Telegram CloudStorage (Bot API 6.9+): up to 1024 keys per user and bot, 4096 characters per value.
 * The save is cut into chunks under 'zt_a0', 'zt_a1'… or 'zt_b0'… and 'zt_meta' says which bank
 * holds the latest and how many chunks it has. Each save writes the other bank first and the meta
 * last, so a save cut short (the app closed mid-write) leaves the previous one whole.
 * Telegram limits how often a bot may write, so the cloud copy is written at most every 20 s, and
 * at once when the app goes to the background (flush).
 */
const CHUNK = 4000;
const META = 'zt_meta';
const CLOUD_EVERY = 20e3;

function tgCloud() {
  const tg = typeof window !== 'undefined' && window.Telegram && window.Telegram.WebApp;
  if (!tg || !tg.initData || !tg.CloudStorage || !(tg.isVersionAtLeast && tg.isVersionAtLeast('6.9'))) return null;
  const cs = tg.CloudStorage;
  const call = (fn, ...args) => new Promise((ok, fail) => {
    try { cs[fn](...args, (err, out) => (err ? fail(err) : ok(out))); } catch (e) { fail(e); }
  });
  return {
    get: (keys) => call('getItems', keys),
    set: (key, value) => call('setItem', key, value),
    remove: (keys) => call('removeItems', keys),
  };
}

export function cloudStore(cloud) {
  let meta = null;   // what the cloud holds now: { bank, n, at }
  let known = false;
  return {
    async load() {
      const m = await cloud.get([META]);
      meta = m && m[META] ? JSON.parse(m[META]) : null;
      known = true;
      if (!meta || !meta.n) return null;
      const keys = Array.from({ length: meta.n }, (_, i) => `zt_${meta.bank}${i}`);
      const parts = await cloud.get(keys);
      return JSON.parse(keys.map((k) => parts[k] || '').join(''));
    },
    async save(state) {
      if (!known) { const m = await cloud.get([META]); meta = m && m[META] ? JSON.parse(m[META]) : null; known = true; }
      const at = Date.now();
      const raw = JSON.stringify(state);
      const bank = meta && meta.bank === 'a' ? 'b' : 'a';
      const n = Math.ceil(raw.length / CHUNK);
      for (let i = 0; i < n; i++) await cloud.set(`zt_${bank}${i}`, raw.slice(i * CHUNK, (i + 1) * CHUNK));
      const next = { bank, n, at };
      await cloud.set(META, JSON.stringify(next));
      const old = meta;
      meta = next;
      // Chunks the old bank had beyond the new length are left over: tidy them, quietly.
      if (old && old.bank === bank && old.n > n) cloud.remove(Array.from({ length: old.n - n }, (_, i) => `zt_${bank}${n + i}`)).catch(() => {});
    },
  };
}

/**
 * localStorage first, the cloud behind it. Each saved state carries `savedAt`; load takes the newer.
 * Starting over saves a small marker ({ reset: true }) rather than nothing, so an older copy in the
 * cloud can't bring the old progress back.
 */
export function syncedStore(local, cloud) {
  let pending, running = null, lastCloud = 0, timer = null;

  function pushCloud() {
    clearTimeout(timer); timer = null;
    if (!cloud) return Promise.resolve();
    if (!running) {
      running = (async () => {
        while (pending !== undefined) {
          const s = pending;
          pending = undefined;
          try { await cloud.save(s); lastCloud = Date.now(); } catch (_) { if (pending === undefined) pending = s; break; }
        }
        running = null;
        if (pending !== undefined) schedule();
      })();
    }
    return running;
  }
  function schedule() {
    if (timer || !cloud) return;
    timer = setTimeout(pushCloud, Math.max(0, lastCloud + CLOUD_EVERY - Date.now()));
  }

  return {
    async load() {
      const mine = await local.load();
      let pick = mine;
      if (cloud) {
        let theirs;
        try {
          theirs = await Promise.race([cloud.load(), new Promise((ok) => setTimeout(() => ok(undefined), 3000))]);
        } catch (_) { theirs = undefined; }
        // No answer in time: play on with this phone's copy.
        if (theirs && (!mine || (theirs.savedAt || 0) > (mine.savedAt || 0))) pick = theirs;
      }
      return pick && !pick.reset ? pick : null;
    },
    async save(state) {
      const s = { ...(state == null ? { reset: true } : state), savedAt: Date.now() };
      await local.save(s);
      pending = s;
      if (state == null) { await pushCloud(); if (running) await running; return; }
      schedule();
    },
    /** Write the cloud copy now (the app is going to the background). */
    flush() { return pending !== undefined ? pushCloud() : Promise.resolve(); },
  };
}

const cloud = tgCloud();
export const store = syncedStore(localStore(), cloud && cloudStore(cloud));
export const cloudOn = !!cloud;
